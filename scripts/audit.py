"""Check identified plan features on the original PDF. Output stays outside dist."""
import csv
import json
import math
from pathlib import Path

import pymupdf as pdf

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
# Drawing indices in the supplied bid extract (PyMuPDF 2.2). Each points
# to a reviewed arm outline or housing, independent of the modeled coordinates.
FEATURES = {
    24: (1, 'existing', (0, 0), {'C': [445, 423], 'E': [467]},
         dict(P=469, N=470, M=471, L=472, K=473, J=474, H=475)),
    25: (2, 'existing', (594.7, 0), {'K': [652], 'H': [696, 674]},
         dict(A=698, B=704, C=703, D=699, E=700, F=701, G=702)),
    27: (4, 'proposed', (453.9, -33.2), {'K': [1415], 'L': [1830], 'M': [1847]},
         dict(J=4828, I=4836, H=4831, E=4992, F=4989, G=4922,
              C=4995, B=4839, A=4998, D=5001)),
    26: (3, 'proposed', (-9.8, -25.8), {'A': [939], 'B': [1218], 'C': [1224]},
         dict(T=4165, S=4354, R=4168, Q=4351, P=4348, O=4176,
              M=4173, L=4357, K=4360, N=4345)),
}


def mean(points):
    return [sum(axis)/len(axis) for axis in zip(*points)]


def head_symbol(drawings, index, sheet):
    items = drawings[index]['items']
    if sheet in (24,25):
        # Filled compound shape. Four outer housing corners, then arrow tip.
        assert len(items) == 11
        housing = [items[k][1] for k in (0, 1, 9, 10)]
        tip = items[5][1]
    else:
        assert items[0][0] == 'qu'
        housing = list(items[0][1])
        triangle = drawings[index+1]['items']
        assert len(triangle) == 3
        tip = triangle[0][2]
    x, y = mean(housing)
    return (x, y), math.degrees(math.atan2(y-tip.y, tip.x-x))


def station(base, end, xy):
    u, v = (a-b for a, b in zip(end, base))
    t = min(1, max(0, ((xy[0]-base[0])*u + (xy[1]-base[1])*v)/(u*u+v*v)))
    return base[0]+t*u, base[1]+t*v


def markings(doc, out, rows):
    plan = json.loads((DATA/'southbound.json').read_text())
    paint = json.loads((DATA/'paint.json').read_text())
    pads = json.loads((DATA/'source/p5b_pads.json').read_text())

    def point(xy):
        return 888.5+xy[0]*1.8, 447.6-xy[1]*1.8

    def path(nodes):
        prev = point(nodes[0])
        for row in nodes[1:] + nodes[:1]:
            end = point(row[-2:])
            if len(row) == 6:
                ink.draw_bezier(prev, point(row), point(row[2:]), end)
            else:
                ink.draw_line(prev, end)
            prev = end
        ink.finish(width=.42, color=(.92, .13, .45))

    # Compare current runtime rings with identified plan polygons.
    for sheet, i in [(38, 12), (40, 14)]:
        page = doc[i]
        d = page.get_drawings()
        ink = page.new_shape()
        path(plan['return38Ft'])
        if sheet == 38:
            for k, j in [(2, 672), (3, 671), (4, 415), (5, 654)]:
                items = d[j]['items']
                vertex = items[0][-1] if j != 654 else items[0][1]
                distance = math.dist(point(plan['return38Ft'][k][-2:]), vertex)/1.8
                assert distance < .02, (j, distance)
                rows.writerow([38, f'shared/return/NW/{k}', round(distance, 3)])
        else:
            for nodes in plan['island']['raisedFt']+[plan['island']['walkFt']]:
                path(nodes)
            for pad in pads:
                if pad['id'] in plan['island']['pads']:
                    ink.draw_circle(point([pad['x'], pad['y']]), 1.1)
            ink.finish(width=.65, color=(1, .5, 0))
            for name, j in [('southbound', 80), ('westbound', 127)]:
                edge = d[j]['items'][0][1:]
                for xy, p in zip(plan['stopBarsFt'][name], edge):
                    assert math.dist(point(xy), p)/1.8 < .02
            for j in [57, 60, 63, 66, 68, 70, 72, 74, 76, 78, 80, 83, 86, 89, 92, 127]:
                vertices = [point(v) for v in paint[f'proposed/paint/40/{j}']['polygonsFt'][0][0]]
                items = d[j]['items']
                polygon = [items[0][1]] + [item[2] for item in items[:3]]
                corners = [min(vertices, key=lambda v: math.dist(p, v)) for p in polygon]
                distance = max(math.dist(p, v)/1.8 for p, v in zip(polygon, corners))
                assert distance < .02, (j, distance)
                rows.writerow([40, f'proposed/paint/{j}', round(distance, 3)])
                ink.draw_polyline(corners)
                ink.finish(width=.65, color=(0, .68, .92))
        ink.commit()
        page.get_pixmap(matrix=pdf.Matrix(4, 4), clip=pdf.Rect(
            *point((-372, 119)), *point((-122, -15)))).save(out/f'{sheet}.png')


def crossings(doc, out):
    plan = json.loads((DATA/'curbs.json').read_text())
    pads = json.loads((DATA/'source/p5b_pads.json').read_text())
    for sheet, ox, oy, x0, x1 in [(40, 888.5, 447.6, -325, -55), (41, 112.7, 359.4, 100, 352)]:
        page = doc[sheet-26]
        ink = page.new_shape()

        def point(xy):
            return ox+1.8*xy[0], oy-1.8*xy[1]

        def outline(row, color):
            ink.draw_polyline([point(p) for p in row])
            ink.finish(width=.45, color=color)

        for kind, color in [('proposed', (.95, .1, .46)), ('walks', (0, .57, .75))]:
            for poly in plan[kind]:
                for ring in poly:
                    outline(ring, color)
        for run in plan['slopes']:
            outline(run['cornersFt'], (.15, .65, .25))
        for pad in pads:
            if int(pad['s']) == sheet:
                ink.draw_circle(point((pad['x'],pad['y'])), 1.6)
                ink.finish(width=.7, color=(1, .5, 0))
        ink.commit()
        page.get_pixmap(matrix=pdf.Matrix(3, 3), clip=pdf.Rect(
            *point((x0, 128)), *point((x1, -119)))).save(out/f'curbs-{sheet}.png')


def utilities(doc, out, rows):
    plan = json.loads((DATA/'utilities.json').read_text())
    supports = {p['id']: p['xyFt'] for p in plan['poles'] + plan['inferredSupports']}
    # The other sheets repeat only part of the run. On 26 and 27
    # the generic PP circle supplies a centre, not transformer evidence.
    repeats = {
        24: {'sb-west': 316, 'sb-corner': 236, 'sb-south': 237},
        26: {'sb-west': 299, 'sb-corner': 259, 'sb-south': 260},
        40: {'sb-west': 291, 'sb-corner': 256, 'sb-south': 257},
        25: {'nb-corner': 228, 'nb-verge': 221},
        27: {'nb-corner': 408, 'nb-verge': 402},
        41: {'nb-corner': 266, 'nb-verge': 259, 'nb-west-drive': 621,
             'nb-east-drive': 619, 'nb-east': 624},
    }
    for sheet, (i, dx, dy) in {
        **{s: (f[0], *f[2]) for s, f in FEATURES.items()},
        38: (12, -51.6, -142.1), 39: (13, 724.8, -53.9),
        40: (14, -51.6, -142.1), 41: (15, 724.2, -53.9),
    }.items():
        page = doc[i]
        drawings = page.get_drawings()

        def point(xy):
            return 836.9-dx+xy[0]*1.8, 305.5-dy-xy[1]*1.8

        circles = repeats.get(sheet, {p['id']: p['drawing'] for p in plan['poles']
                                      if p['sheet'] == sheet})
        for name, index in circles.items():
            circle = drawings[index]
            assert [item[0] for item in circle['items']] == ['c']*4
            r = circle['rect']
            error = math.dist(point(supports[name]), mean([r.tl, r.br]))/1.8
            rows.writerow([sheet, f'shared/power-pole/{name}', round(error, 3)])
            assert error < (.1 if sheet in repeats else .01), (sheet, name, error)
        if sheet in repeats:
            continue
        ink = page.new_shape()
        for route in plan['routes']:
            if route['sheet'] != sheet:
                continue
            ends = []
            for index in route['drawings']:
                line = drawings[index]
                assert line['dashes'] == '[ 4.8 4.8 ] 0'
                for kind, a, b in line['items']:
                    assert kind == 'l'
                    ends.extend([a, b])
            path = [point(supports[name]) for name in route['supports']]
            # Off-sheet scenery continues past clipped dashed ends.
            for name, xy in zip(route['supports'], path):
                if not name.endswith('-extension'):
                    assert min(math.dist(xy, p) for p in ends)/1.8 < .06, name
            ink.draw_polyline(path)
            ink.finish(closePath=False, width=.65, color=(.05, .49, .87))
            for name, xy in zip(route['supports'], path):
                ink.draw_circle(xy, 4)
                ink.finish(width=.85, color=(.9, .1, .45) if name in circles else (1, .55, 0))
        ink.commit()
        a, b = ((-390, 160), (-120, -135)) if sheet == 38 else ((150, 182), (455, 45))
        page.get_pixmap(matrix=pdf.Matrix(2, 2), clip=pdf.Rect(
            *point(a), *point(b))).save(out/f'utilities-{sheet}.png')


def audit():
    signals = json.loads((DATA/'signals.json').read_text())
    out = ROOT/'test-results'/'plans'
    out.mkdir(parents=True, exist_ok=True)
    with pdf.open(DATA/'reference/SH249_Select_Sheets.pdf') as doc, \
            (out/'residuals.csv').open('w', newline='') as stream:
        rows = csv.writer(stream)
        rows.writerow(['sheet', 'feature', 'position_error_ft', 'angle_error_deg',
                       'mount_offset_ft'])
        for sheet, (i, mode, (dx, dy), arms, heads) in FEATURES.items():
            page = doc[i]
            d = page.get_drawings()

            def point(xy):
                return 836.9-dx+xy[0]*1.8, 305.5-dy-xy[1]*1.8

            ink = page.new_shape()
            for pole in signals[mode]:
                if pole['sheet'] != sheet:
                    continue
                base = pole['xy']
                for n, end in enumerate(pole['arms']):
                    tip = d[arms[pole['id']][n]]['items'][0][1]
                    distance = math.dist(point(end), tip)/1.8
                    assert distance < .02
                    rows.writerow([sheet, f"{mode}/arm/{pole['id']}/{n}", round(distance, 3)])
                    ink.draw_line(point(base), point(end))
                ink.finish(width=.6, color=(.92, .13, .45))
                for h in pole['heads']:
                    xy, angle = head_symbol(d, heads[h['id']], sheet)
                    p = point(h['xy'])
                    distance = math.dist(p, xy)/1.8
                    delta = abs((h['facing']-angle+180) % 360-180)
                    mount = base if h['arm'] is None else station(
                        base, pole['arms'][h['arm']], h['xy'])
                    offset = math.dist(h['xy'], mount)
                    rows.writerow([sheet, f"{mode}/head/{h['id']}", round(distance, 3),
                                   round(delta, 2), round(offset, 3)])
                    assert distance < .02 and delta < .1, (h['id'], distance, delta)
                    a = math.radians(h['facing'])
                    ink.draw_circle(p, 1.5)
                    ink.draw_line(p, (p[0]+16*math.cos(a), p[1]-16*math.sin(a)))
                    ink.finish(width=.62, color=(0, .56, .82))
                    ink.draw_line(point(mount), p)
                    ink.finish(width=.7, color=(1, .56, 0))
            if mode == 'proposed':
                layout = 'southbound' if sheet == 26 else 'northbound'
                for r in json.loads((DATA/f'{layout}.json').read_text())['radar']:
                    ink.draw_circle(point(r['symbolFt']), 3.5)
                    ink.finish(width=.65, color=(.05, .68, .18))
            ink.commit()
            page.get_pixmap(matrix=pdf.Matrix(4, 4), clip=pdf.Rect(
                *point((-287, 80) if sheet%2==0 else (106,112)), *point((-55, -115) if sheet%2==0 else (316,-90)))).save(out/f'{sheet}.png')
        crossings(doc, out)
        with pdf.open(DATA/'reference/SH249_Select_Sheets.pdf') as paint_doc:
            utilities(paint_doc, out, rows)
            markings(paint_doc, out, rows)
    print('12 arm tips and 34 head symbols checked. See', out)


if __name__ == '__main__':
    audit()

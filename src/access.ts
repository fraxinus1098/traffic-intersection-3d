import * as T from "three";
import blocks from "../data/buildings.json";
import data from "../data/access.json";
import { parking } from "./parking";
import { asphaltMap } from "./finishes";

const ft = 0.3048;
const courts = new Path2D();
function shape(ring: number[][]) {
  return new T.Shape(ring.map(([x, y]) => new T.Vector2(x, y)));
}
const lots = data.lots.map(({ boundaryFt }) => {
  courts.moveTo(boundaryFt[0][0], boundaryFt[0][1]);
  for (const [x, y] of boundaryFt.slice(1)) courts.lineTo(x, y);
  courts.closePath();
  return shape(boundaryFt);
});
const ctx = document.createElement("canvas").getContext("2d")!;
export function inLot(xFt: number, yFt: number) {
  return ctx.isPointInPath(courts, xFt, yFt);
}

// Court surfaces continue through the same polygons cut out of the raised
// ground by scripts/curbs.py. They belong to the backdrop in both layouts.
export function access() {
  const group = new T.Group();
  group.name = "illustrative/access";
  group.scale.setScalar(ft);
  const cars = parking();
  // One projection in plan feet for the whole block. The street pack
  // adds finer vegetation and utility shadows on the other surfaces.
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const shade = canvas.getContext("2d")!;
  const occlusion = new T.CanvasTexture(canvas);
  occlusion.channel = 1;
  const paving = new T.MeshLambertMaterial({
    map: asphaltMap(),
    color: 0x969694,
    aoMap: occlusion,
  });
  function update(sun: T.Vector3, night: boolean) {
    const dx = -sun.x / sun.y,
      dy = sun.z / sun.y;
    shade.setTransform(1, 0, 0, -1, 1024, 512);
    shade.fillStyle = "white";
    shade.fillRect(-1024, -512, 2048, 1024);
    occlusion.needsUpdate = true;
    if (night) return;
    shade.fillStyle = "#666";
    for (const { ringFt: ring, heightFt: h } of blocks.buildings) {
      for (const [i, [x, y]] of ring.entries()) {
        const [a, b] = ring[(i + 1) % ring.length];
        shade.beginPath();
        shade.moveTo(x, y);
        shade.lineTo(a, b);
        shade.lineTo(a + dx * h, b + dy * h);
        shade.lineTo(x + dx * h, y + dy * h);
        shade.fill();
      }
    }
    cars.shade(shade, dx, dy);
  }
  const ground = new T.ShapeGeometry(lots).rotateX(-Math.PI / 2);
  const uv = ground.getAttribute("uv");
  const plan = uv.clone();
  for (let i = 0; i < uv.count; i++) {
    const x = uv.getX(i),
      y = uv.getY(i);
    plan.setXY(i, 0.5 + x / 2048, 0.5 + y / 1024);
    uv.setXY(i, x * ft, y * ft);
  }
  ground.setAttribute("uv1", plan);
  const court = new T.Mesh(ground, paving);
  court.position.y = 0.02;
  court.name = group.name + "/courts";
  court.receiveShadow = true;
  group.add(court);

  const [nose, divider] = data.medianFt.map(shape);
  for (const [outline, color, name] of [
    [nose, 0xbab5a8, "turn"],
    [divider, 0x6f884d, "grass"],
  ] as const) {
    const median = new T.Mesh(
      new T.ExtrudeGeometry(outline, {
        bevelEnabled: false,
        depth: 0.5,
      }).rotateX(-Math.PI / 2),
      new T.MeshLambertMaterial({ color }),
    );
    median.name = group.name + "/median/" + name;
    group.add(median);
  }
  group.add(cars.group);
  return { group, update, occlusion, parking: cars };
}

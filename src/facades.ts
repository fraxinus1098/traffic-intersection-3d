import * as T from "three";

// Coordinates in feet along a clockwise wall, up, and into the building.
type Panel = (
  s: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  color: T.Color,
  shade?: number,
  offset?: number,
) => void;

// Cap the existing flat canopy. The section runs out from the wall in feet,
// then extrudes along the fascia. Keep the soffit and supports in place.
export function standingSeamCap(
  width: number,
  run: number,
  finish: string,
  add: (geo: T.BufferGeometry, color: T.Color) => void,
) {
  const rise = 2.7;
  const lip = 0.32;
  const section = new T.Shape();
  section.moveTo(0, 0);
  section.lineTo(run, 0);
  section.lineTo(run, lip);
  section.lineTo(0, lip + rise);
  const metal = new T.Color(finish);
  add(
    new T.ExtrudeGeometry(section, { depth: width, bevelEnabled: false })
      .rotateY(Math.PI / 2)
      .translate(-width / 2, 0, 0),
    metal,
  );
  const seam = metal.clone().multiplyScalar(0.48);
  // Roughly 2 ft between seams. Straddle the ends to cover the side edges.
  const count = Math.max(1, Math.round(width / 2));
  for (let i = 0; i <= count; i++) {
    const x = width * (i / count - 0.5);
    add(
      new T.BoxGeometry(0.15, 0.22, Math.hypot(run, rise))
        .rotateX(-Math.atan2(rise, run))
        .translate(x, lip + rise / 2 + 0.06, -run / 2),
      seam,
    );
  }
}

// Break the long tilt-up walls into panel runs, service bays and high vents.
export function serviceWall(
  face: Panel,
  length: number,
  roof: number,
  stone: T.Color,
  trim: T.Color,
) {
  const n = Math.max(1, Math.round(length / 18));
  const step = length / n;
  const mid = length / 2;
  const brick = new T.Color("#947662");
  face(mid, 2.6, length, 3, 0.8, brick);
  face(mid, 4.18, length, 0.28, 1, stone, 1.25);
  face(mid, roof - 3.6, length, 0.58, 0.9, brick);
  for (let i = 1; i < n; i++) {
    face(step * i, roof / 2, 0.34, roof - 2, 0.67, stone, 0.57);
    if (i % 3 === 0) {
      face(step * i, roof / 2, 2.8, roof - 1, 1.65, stone);
      face(step * i, 2.4, 3.05, 4.8, 1.9, brick);
    }
  }
  if (n < 3) return;
  for (let i = 0; i < n; i += 3) {
    const s = (i + 0.5) * step;
    face(s, roof - 6.4, 5, 3.2, 0.4, trim, 0.52, -0.22);
    for (let j = -2; j <= 2; j++)
      face(s, roof - 6.4 + j * 0.55, 5, 0.23, 0.57, trim, 1.7, -0.27);
  }
  const s = step * (n - 1.5);
  const width = length > 97 ? 10 : 4;
  const height = width + 3;
  face(s, height / 2, width + 0.9, height, 1.3, trim, 0.51);
  face(s, height / 2, width, height - 0.6, 1.4, stone, 0.55);
  if (width > 4)
    for (let z = 1; z < height; z += 1.6) face(s, z, width, 0.13, 1.5, trim);
  face(s, height + 0.4, width + 2, 0.8, 2.7, trim, 1, -0.85);
}

// The roof outline stays continuous across the inset. Cap the recess and
// return the jambs to the door. Leave headroom within the original parapet.
export function portal(
  face: Panel,
  s: number,
  width: number,
  lintel: number,
  top: number,
  depth: number,
  stone: T.Color,
  accent: T.Color,
  warm: boolean,
) {
  const reveal = new T.Color(warm ? "#d3b48c" : "#a18268");
  const cap = top - lintel - 0.5;
  face(s, lintel + cap / 2, width + 2, cap, depth + 1.8, reveal, 1, depth / 2);
  face(s, top - 0.35, width + 2.5, 0.7, 2.4, accent, 1, -0.55);
  face(s, top - 1.05, width + 2.1, 0.31, 2, stone, 1.35, -0.45);
  face(s, 0.13, width, 0.26, depth + 0.8, stone, 0.68, depth / 2);
  for (const side of [-1, 1]) {
    const x = s + side * (width / 2 + 0.42);
    face(x, lintel / 2, 0.96, lintel, depth + 1.4, reveal, 0.86, depth / 2);
    face(x, 1.1, 1.18, 2.2, 1.72, accent, 1, -0.19);
    face(x, 2.27, 1.3, 0.18, 1.86, stone, 1.1, -0.19);
  }
}

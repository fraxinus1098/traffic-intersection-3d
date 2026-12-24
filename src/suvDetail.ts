import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Fit the Luxury SUV clone in source metres (+Z forward). Keep all fixed
// additions together so they cost one draw and share the moving shadow.
export function suvDetail() {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, color: number) {
    g.deleteAttribute("uv");
    const tint = new T.Color(color);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i);
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(g);
  }

  // Clamp both crossbars to the rails, clear of the curved glass roof.
  const black = 0x20232a;
  for (const z of [-1.28, -0.42]) {
    for (const x of [-0.585, 0.585]) {
      add(new T.BoxGeometry(0.077, 0.11, 0.125).translate(x, 1.818, z), black);
    }
    add(new T.BoxGeometry(1.31, 0.038, 0.086).translate(0, 1.868, z), 0x777f84);
  }

  // Rounded horizontal sections of the tray and the sloping lid.
  // Each row gives elevation, half width, rear and front.
  function shell(rows: number[][], color: number) {
    const points: number[] = [],
      faces: number[] = [];
    const round = (x: number) => Math.sign(x) * Math.sqrt(Math.abs(x));
    const n = 32;
    for (const [y, w, rear, front] of rows) {
      const start = points.length / 3;
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n;
        points.push(
          w * round(Math.cos(a)),
          y,
          T.MathUtils.lerp(rear, front, (1 + round(Math.sin(a))) / 2),
        );
        if (start) {
          const k = start + j,
            next = start + ((j + 1) % n);
          faces.push(k - n, k, next, k - n, next, next - n);
        }
      }
    }
    const top = points.length / 3 - n;
    // Fan from the centre so a long edge never distorts the rim normals.
    const bottomCentre = top + n;
    const topCentre = bottomCentre + 1;
    for (const [y, , rear, front] of [rows[0], rows[rows.length - 1]])
      points.push(0, y, (rear + front) / 2);
    for (let j = 0; j < n; j++) {
      const next = (j + 1) % n;
      faces.push(bottomCentre, j, next, topCentre, top + next, top + j);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    add(g, color);
  }
  shell(
    [
      [1.885, 0.33, -1.61, -0.16],
      [1.908, 0.4, -1.75, -0.06],
      [2.002, 0.438, -1.91, 0.18],
      [2.034, 0.433, -1.92, 0.2],
    ],
    black,
  );
  shell(
    [
      [2.027, 0.45, -1.94, 0.215],
      [2.057, 0.45, -1.94, 0.21],
      [2.12, 0.441, -1.925, 0.1],
      [2.221, 0.403, -1.86, -0.28],
      [2.26, 0.33, -1.75, -0.59],
      [2.275, 0.21, -1.57, -0.9],
    ],
    0x555e69,
  );

  const mesh = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }),
  );
  mesh.name = "illustrative/suv/roof-box";
  mesh.receiveShadow = true;
  return mesh;
}

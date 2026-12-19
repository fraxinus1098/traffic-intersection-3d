import * as T from "three";
import { clearOfRoads, corridors } from "./corridors";
import { randomSequence } from "./finishes";

const ft = 0.3048;

// Distant masses only, outside the footprint collection. Plan feet.
// The aerial suggests where low roofs break through the trees. None of
// these silhouettes supplies a building record or a collision boundary.
export function rooflines() {
  const rows = [
    // east, north, width, depth, height, wall colour
    [-1110, 243, 140, 70, 24, 0xb7ab95],
    [-973, 290, 122, 65, 19, 0x967563],
    [67, 957, 114, 90, 27, 0xb3aca0],
    [398, 815, 84, 236, 23, 0xb8a388],
    [28, -710, 76, 97, 21, 0xb69a83],
    [-99, -867, 157, 128, 31, 0xabaaa3],
    [-42, -1030, 165, 124, 26, 0x938479],
  ];
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial(),
    rows.length * 5,
  );
  mesh.name = "illustrative/approaches/rooflines";
  mesh.scale.setScalar(ft);
  const matrix = new T.Matrix4();
  let count = 0;
  for (const [x, y, w, d, h, color] of rows) {
    function box(
      a: number,
      b: number,
      z: number,
      width: number,
      depth: number,
      height: number,
      tint: number,
    ) {
      mesh.setMatrixAt(
        count,
        matrix
          .makeScale(width, height, depth)
          .setPosition(x + a, z + height / 2, -y - b),
      );
      mesh.setColorAt(count++, new T.Color(tint));
    }
    box(0, 0, -0.4, w, d, h + 0.4, color);
    box(0, 0, h - 2, w + 1.5, d + 1.5, 2, 0x5b5751);
    box(0, 0, 3, w + 1, d + 1, 7, 0x4b5255);
    box(w * 0.26, 0, h, 17, 23, 4, 0x827f78);
    box(-w * 0.17, d * 0.24, h, 12, 16, 2.5, 0x696762);
  }
  return mesh;
}

// Reuse the existing cutout and instance budget for distant treelines.
// Keep the closer gaps open along the full length of each road strip.
export function frontageTrees(horizon: T.InstancedMesh) {
  const random = randomSequence(541);
  const tree = new T.Object3D();
  const nearby = [];
  for (const road of corridors.filter(
    (r) => r.id === "north-nb" || r.id === "south-sb",
  )) {
    for (let i = 0; i < 104; i++) {
      const beyond = i >= 60;
      const d = beyond
        ? road.length + 65 + random() * 117
        : 255 + random() * (road.length - 280);
      const { x, y, radius } = road.section(d);
      const h = 11 + random() ** 1.25 * 32;
      const width = h * (0.82 + random() * 0.38);
      // At the far end bias the trees away from the mainlane axis.
      const offset = beyond
        ? road.sign * (random() * 151 - 38)
        : (i % 2 ? 1 : -1) * (radius + width * 0.65 + 4 + random() * 55);
      if (!beyond && !clearOfRoads(x + offset, y, width / 2 + 2)) continue;
      // Keep real branches at the nearer stations. The NB approach
      // already has a stand here in eastGroves.
      if (d < 635) {
        if (road.id === "south-sb")
          nearby.push({ x: x + offset, y, h, r: width / 2 });
        continue;
      }
      if (horizon.count >= horizon.instanceMatrix.count) break;
      tree.position.set(
        (x + offset) * ft,
        h * ft * 0.5 - (beyond ? 0.28 : 0.15),
        -y * ft,
      );
      tree.rotation.y =
        (road.sign > 0 ? -0.52 : Math.PI - 0.52) + (random() - 0.5) * 0.57;
      tree.scale.set(width * ft, h * ft, 1);
      tree.updateMatrix();
      horizon.setMatrixAt(horizon.count, tree.matrix);
      horizon.setColorAt(
        horizon.count++,
        new T.Color().setHSL(
          0.21 + random() * 0.09,
          0.26,
          0.13 + random() * 0.1,
        ),
      );
    }
  }
  horizon.boundingSphere = null;
  return nearby;
}

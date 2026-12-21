import { inLot } from "./access";
import * as T from "three";
import { corridors } from "./corridors";
import curbs from "../data/curbs.json";
import { randomSequence } from "./finishes";

// Test the whole clump, including the lean of its outer blades, against
// the shared turf in plan feet. A centre check alone misses ramp corners.
function onTurf(x: number, y: number, r: number) {
  return curbs.grass.some((polygon) => {
    let inside = false;
    for (const ring of polygon) {
      let [a, b] = ring[ring.length - 1];
      for (const [c, d] of ring) {
        if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b))
          inside = !inside;
        const u = c - a,
          v = d - b;
        const t = Math.max(
          0,
          Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v)),
        );
        if ((x - a - t * u) ** 2 + (y - b - t * v) ** 2 < r * r) return false;
        a = c;
        b = d;
      }
    }
    return inside;
  });
}

// Scatter loose groups along the walk and at the base of each bank.
// Check the envelope once per group, not once per blade.
function vergeTufts(toesFt: number[][]) {
  const random = randomSequence(421);
  const tufts: number[][] = [];
  const edges = new Path2D();
  function scatter(
    a: number,
    b: number,
    c: number,
    d: number,
    spacing: number,
  ) {
    const length = Math.hypot(c - a, d - b);
    for (
      let t = random() * spacing;
      t < length;
      t += spacing * (0.45 + random())
    ) {
      const offset = (random() - 0.5) * 6;
      const x = a + ((c - a) * t - (d - b) * offset) / length;
      const y = b + ((d - b) * t + (c - a) * offset) / length;
      // Allow 0.62 ft of scatter and 0.53 ft for the blade template.
      if (!onTurf(x, y, 1.15)) continue;
      for (let i = 0; i < 10; i++) {
        const theta = random() * Math.PI * 2,
          r = 0.62 * Math.sqrt(random());
        tufts.push([x + r * Math.cos(theta), y + r * Math.sin(theta)]);
      }
    }
  }
  for (const [ring] of curbs.grass)
    for (const [i, [a, b]] of ring.entries()) {
      const [c, d] = ring[(i + 1) % ring.length];
      edges.moveTo(a, b);
      edges.lineTo(c, d);
      scatter(a, b, c, d, 0.95);
    }
  for (const [a, b, c, d] of toesFt) scatter(a, b, c, d, 0.52);
  return { tufts, edges };
}

export function grasses(street: T.Group, toesFt: number[][]) {
  const ft = 0.3048,
    fadeM = 27;
  const random = randomSequence(8234);
  const west = corridors.find((r) => r.id === "west")!;
  const verts: number[] = [],
    colors: number[] = [];
  // Short, narrow blades with independent lean. Light the stand as a
  // surface rather than turning every back-facing blade into a black edge.
  const normals: number[] = [];
  for (let i = 0; i < 8; i++) {
    const x = random() - 0.5,
      z = random() - 0.5;
    const lean = random() - 0.5;
    verts.push(
      x - 0.014,
      0,
      z,
      x + 0.014,
      0,
      z + 0.01,
      x + lean * 0.38,
      0.4 + random() * 0.6,
      z + random() * 0.21,
    );
    colors.push(0.32, 0.34, 0.24, 0.48, 0.5, 0.34, 1, 0.96, 0.76);
    for (let j = 0; j < 3; j++) normals.push(lean, 1, 0.18);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  const blades = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  blades.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
      #include <begin_vertex>
      // Collapse each stand about its fixed root before it becomes subpixel.
      float rangeM=distance(cameraPosition,instanceMatrix[3].xyz);
      transformed*=1.-smoothstep(10.,${fadeM}.,rangeM);
    `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\n normal *= faceDirection;",
    );
  };
  const { tufts, edges } = vergeTufts(toesFt);
  const patches = new Map<string, number[][]>();
  function plant(x: number, y: number, base: number, width = 0.34) {
    // The smaller clumps were already checked by vergeTufts.
    if (width === .34 && (x < -400 ? inLot(x, y) : !onTurf(x, y, 1.15))) return;
    const key = Math.floor((x * ft) / 16) + "," + Math.floor((y * ft) / 16);
    if (!patches.has(key)) patches.set(key, []);
    const growth =
      0.5 +
      0.25 * Math.sin(x * 0.27 + y * 0.19) +
      0.25 * Math.cos(x * 0.12 - y * 0.43);
    patches
      .get(key)!
      .push([
        x * ft,
        base,
        -y * ft,
        width,
        random() * Math.PI * 2,
        (0.11 + growth * 0.24) * (0.4 + random() * 0.6) * ft,
        0.16 + growth * 0.066,
        0.115 + random() * 0.1,
      ]);
  }
  // Disperse individual instances over shared turf. Keep the south run
  // inside the diagonal grass boundary and away from the café entrance.
  for (let i = 0; i < 2000; i++) {
    plant(-391 + random() * 55, 41 + random() * 42, 0.154);
    const x = -391 + random() * 158;
    const span = Math.min(34, -0.68 * x - 130);
    plant(x, -94 - random() * span, 0.154);
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 400; i++) {
      const { x, y, radius } = west.section(15 + random() * 325);
      plant(x, y + side * (radius + 4 + random() * 7), 0.085);
    }
  for (let i = 0; i < 1600; i++) {
    plant(229 + random() * 66, 95 + random() * 28, 0.154);
    const x = 344 + random() * 113;
    plant(x, -76 - random() * Math.min(90, 39 + (x - 344) * 1.5), 0.154);
  }
  for (const [x, y] of tufts) plant(x, y, 0.154, 0.16);

  const obj = new T.Object3D(),
    tint = new T.Color();
  const batches: T.InstancedMesh[] = [];
  for (const [key, patch] of patches) {
    const batch = new T.InstancedMesh(geometry, blades, patch.length);
    batch.name = "illustrative/lots/grass/" + key;
    for (const [
      i,
      [x, y, z, width, angle, height, hue, lightness],
    ] of patch.entries()) {
      obj.position.set(x, y, z);
      obj.rotation.y = angle;
      obj.scale.set(width, height, width);
      obj.updateMatrix();
      batch.setMatrixAt(i, obj.matrix);
      batch.setColorAt(i, tint.setHSL(hue, 0.32, lightness));
    }
    batch.computeBoundingSphere();
    batches.push(batch);
    street.add(batch);
  }
  // Cull a whole patch only after its nearest tuft has faded out.
  function focus(eye: T.Vector3) {
    for (const batch of batches)
      batch.visible = batch.boundingSphere!.distanceToPoint(eye) < fadeM;
  }
  return { edges, focus };
}

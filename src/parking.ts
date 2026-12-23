import access from "../data/access.json";
import { randomSequence } from "./finishes";
import { bodyShell } from "./coachwork";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Shared proportions in lot-local feet. Allow for the bumper trim and
// roof cap on the generated shells when matching the close models.
const dimensions = [
  { length: 5.009 / 0.3048, height: 1.498 / 0.3048 },
  { length: 4.965 / 0.3048, height: 1.848 / 0.3048 },
];

export type Stall = { id: string; matrix: T.Matrix4; color: T.Color };
function car(tall: boolean) {
  const parts: T.BufferGeometry[] = [];
  const paint = 0xffffff;
  const glass = 0x405569,
    tire = 0x222226,
    alloy = 0x727982;

  const { length, height } = dimensions[Number(tall)];
  const half = length / 2 - 0.12;
  const belt = tall ? 3.6 : 3.05;
  const roof = height - 0.115;
  const r = tall ? 1.28 : 1.13;
  function add(geo: T.BufferGeometry, color: number) {
    const colors = new T.BufferAttribute(
      new Float32Array(geo.attributes.position.count * 3),
      3,
    );
    const c = new T.Color(color);
    // Sky at the top of the glazing, shaded sill and lower body.
    for (let i = 0; i < colors.count; i++) {
      const h = geo.attributes.position.getY(i);
      const shade =
        color === glass
          ? 0.26 + 1.05 * T.MathUtils.smoothstep(h, belt - 0.2, roof)
          : 0.57 + 0.43 * T.MathUtils.smoothstep(h, 0.9, belt);
      colors.setXYZ(i, c.r * shade, c.g * shade, c.b * shade);
    }
    geo.setAttribute("color", colors);
    geo.setAttribute(
      "painted",
      new T.BufferAttribute(
        new Uint8Array(colors.count).fill(Number(color === paint)),
        1,
      ),
    );
    parts.push(geo);
  }
  // Taper the cabin above the belt line. Nose along -Z.
  function panel(
    color: number,
    w: number,
    h: number,
    d: number,
    a: number,
    b: number,
    c: number,
    taper = 1,
    rake = 0,
  ) {
    const geo = new T.BoxGeometry(w, h, d);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0)
        p.setXYZ(
          i,
          p.getX(i) * taper,
          p.getY(i),
          p.getZ(i) * (1 - (2 * rake) / d) + (tall ? rake * 0.5 : 0),
        );
    }
    geo.computeVertexNormals();
    add(geo.translate(a, b, c), color);
  }
  const cab = tall ? 11 : 9.4,
    rake = tall ? 1.35 : 1.72;
  const center = tall ? 1.65 : 0.55;
  // Reuse the procedural demo shell with coarser wheel arches.
  const ft = 0.3048;
  const shell = bodyShell(6.2 * ft, half * 2 * ft, belt * ft, r * ft, 5);
  for (const skin of shell.panels)
    add(skin.scale(1 / ft, 1 / ft, 1 / ft), paint);
  add(shell.wells.scale(1 / ft, 1 / ft, 1 / ft), tire);
  panel(tire, 4.6, belt - 1, 2 * half - 0.48, 0, belt / 2 + 0.28, 0);
  panel(
    glass,
    5.65,
    roof - belt + 0.22,
    cab,
    0,
    (roof + belt) / 2 - 0.11,
    center,
    0.82,
    rake,
  );
  panel(
    paint,
    4.78,
    0.23,
    cab - 2 * rake + 0.18,
    0,
    roof,
    center + (tall ? rake * 0.5 : 0),
  );
  panel(tire, 3.1, 0.84, 0.12, 0, belt - 1.12, -half);
  panel(alloy, 2.9, 0.13, 0.13, 0, belt - 0.79, -half);
  panel(tire, 4.8, 0.29, 0.13, 0, 1.34, half);
  panel(alloy, 1.1, 0.54, 0.23, 0, belt - 1.3, half);
  for (const side of [-1, 1]) {
    for (const end of [-1, 0, 1]) {
      const lower = new T.Vector3(
        side * 2.79,
        belt - 0.08,
        center + end * (cab / 2 - 0.16),
      );
      const upper = new T.Vector3(
        side * 2.3,
        roof,
        center + end * (cab / 2 - rake - 0.16) + (tall ? rake * 0.5 : 0),
      );
      const mid = lower.clone().lerp(upper, 0.5);
      const pillar = new T.BoxGeometry(
        0.24,
        upper.distanceTo(lower),
        end === 1 ? 0.57 : 0.29,
      );
      pillar.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(
          T.Object3D.DEFAULT_UP,
          upper.sub(lower).normalize(),
        ),
      );
      add(pillar.translate(mid.x, mid.y, mid.z), end === 0 ? tire : paint);
    }
    panel(tire, 0.18, 0.14, half * 1.02, side * 3.1, 1.04, 0);
    panel(
      paint,
      0.52,
      0.26,
      0.47,
      side * 3.05,
      belt + 0.21,
      center - cab * 0.33,
    );
    panel(alloy, 0.12, 0.1, half * 1.04, side * 3.1, 1.25, 0);
    panel(0xe6e2cd, 1.23, 0.52, 0.31, side * 2.05, belt - 0.98, -half + 0.04);
    panel(0x882620, 1.05, 0.65, 0.31, side * 2.17, belt - 0.69, half - 0.08);
    for (const end of [-1, 1]) {
      const z = end * half * 0.63;
      add(
        new T.CylinderGeometry(r, r, 0.75, 12)
          .rotateZ(Math.PI / 2)
          .translate(side * 2.68, r, z),
        tire,
      );
      add(
        new T.CircleGeometry(r * 0.56, 8)
          .rotateY((side * Math.PI) / 2)
          .translate(side * 3.07, r, z),
        alloy,
      );
    }
  }
  return mergeGeometries(parts);
}

// Share two body meshes across all lots. Parking and its shadow pass use
// the same stall centres, including the oblique rows beside the returns.
export function parking() {
  const group = new T.Group();
  group.name = "illustrative/parking";
  const random = randomSequence(249);
  const paints = [
    0x536578, 0xc2beb2, 0x903a31, 0xabb4b7, 0x354d67, 0x453e40, 0x646967,
    0xeee9de, 0x343434, 0xd5d4d3, 0x9f9e9a,
  ];
  const total = access.rows.reduce((n, row) => n + row.occupied.length, 0);
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  // Only the body takes the instance tint. Keep neutral glass, lamps and
  // alloy wheels even on the darkest distant and offline cars.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "attribute float painted;\n" +
      shader.vertexShader.replace(
        "#include <color_vertex>",
        "vColor = vec4(color * mix(vec3(1.), instanceColor, painted), 1.);",
      );
  };
  const cars = [false, true].map((tall) => {
    const mesh = new T.InstancedMesh(car(tall), material, total);
    mesh.name = group.name + (tall ? "/suv" : "/sedan");
    mesh.count = 0;
    group.add(mesh);
    return {
      mesh,
      stalls: [] as Stall[],
      model: tall ? "parked-luxury-suv" : "parked-executive-sedan",
    };
  });
  const dividers = new T.InstancedMesh(
    new T.PlaneGeometry(0.32, 18).rotateX(-Math.PI / 2),
    new T.MeshLambertMaterial({ color: 0xaaa89e }),
    access.rows.reduce((n, row) => n + row.spaces + 1, 0),
  );
  dividers.name = group.name + "/bays";
  group.add(dividers);
  const matrix = new T.Matrix4();
  const shadows: number[][] = [];
  let divider = 0;
  for (const {
    id,
    firstFt: [x, y],
    angleDeg,
    spaces,
    occupied,
  } of access.rows) {
    const angle = T.MathUtils.degToRad(angleDeg);
    const dx = Math.cos(angle) * access.spacingFt,
      dy = Math.sin(angle) * access.spacingFt;
    for (let i = 0; i <= spaces; i++) {
      matrix
        .makeRotationY(angle)
        .setPosition(x + (i - 0.5) * dx, 0.046, -y - (i - 0.5) * dy);
      dividers.setMatrixAt(divider++, matrix);
    }
    for (const i of occupied) {
      const tall = random() < 0.45;
      const { mesh, stalls } = cars[Number(tall)];
      const a = x + i * dx,
        b = y + i * dy;
      matrix
        .makeRotationY(angle + (random() < 0.5 ? Math.PI : 0))
        .setPosition(a, 0.02, -b);
      mesh.setMatrixAt(mesh.count, matrix);
      const color = new T.Color(paints[Math.floor(random() * paints.length)]);
      mesh.setColorAt(mesh.count++, color);
      if (import.meta.env.MODE !== "procedural")
        stalls.push({ id: id + "/" + i, matrix: matrix.clone(), color });
      const { length, height } = dimensions[Number(tall)];
      shadows.push([a, b, angle, length / 2, height]);
    }
  }
  function shade(ctx: CanvasRenderingContext2D, dx: number, dy: number) {
    for (const [x, y, angle, half, roof] of shadows) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const u = dx * Math.cos(angle) + dy * Math.sin(angle);
      const v = dy * Math.cos(angle) - dx * Math.sin(angle);
      ctx.fillRect(-3.3, -half, 6.6, half * 2);
      const steps = Math.ceil(Math.hypot(dx, dy) * roof);
      for (let i = 1; i <= steps; i++) {
        const z = (roof * i) / steps;
        const length = half - 3 * Math.max(0, z / roof - 0.55) * 2;
        ctx.fillRect(u * z - 3, v * z - length, 6, 2 * length);
      }
      ctx.restore();
    }
  }
  return { group, shade, cars };
}

import { bodyShell } from "./coachwork";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Static street context in lot-local feet. Keep this independent of the
// optional traffic models, their loaders and their animation clock.
export function parking() {
  const parts: T.BufferGeometry[] = [];
  const shadows: number[][] = [];
  const paints = [
    0x536578, 0xc2beb2, 0x803a31, 0xabb4b7, 0x354d67, 0x453e40, 0x646967,
    0xddd9ce, 0x343434, 0x834039, 0x9f9e9a,
  ];
  const glass = 0x405569,
    tire = 0x222226,
    alloy = 0x727982;

  function park(x: number, front: number, index: number) {
    const tall = index % 3 !== 1;
    const paint = paints[index % paints.length];
    const half = tall ? 8.1 : 7.45;
    const belt = tall ? 3.6 : 3.05;
    const roof = tall ? 5.8 : 4.65;
    const r = tall ? 1.13 : 1;
    const y = front + Math.sign(front) * (half + 2.85);
    const facing = Math.sign(front) * (index % 4 === 0 ? 1 : -1);
    shadows.push([x, y, half, roof]);

    function add(geo: T.BufferGeometry, color: number) {
      if (facing < 0) geo.rotateY(Math.PI);
      geo.translate(x, -0.04, -y);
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
  }

  // Occupy a subset of the existing stops. Leave both driveways and
  // the spaces beside the lamp bases open.
  function stop(x: number, front: number, slot: number) {
    const occupied =
      front > 0
        ? [2, 3, 7, 9, 17, 18, 21, 22]
        : [2, 4, 9, 10, 13, 15, 17, 24, 25, 28];
    if (occupied.includes(slot)) park(x, front, shadows.length);
  }
  function finish(group: T.Group) {
    const mesh = new T.Mesh(
      mergeGeometries(parts),
      new T.MeshLambertMaterial({ vertexColors: true }),
    );
    mesh.name = "illustrative/west/parked";
    group.add(mesh);
  }
  function shade(ctx: CanvasRenderingContext2D, dx: number, dy: number) {
    for (const [x, y, half, roof] of shadows) {
      ctx.fillRect(x - 3.3, y - half, 6.6, half * 2);
      // Sweep the roof projection out from the body, including at Low sun.
      const steps = Math.ceil(Math.hypot(dx, dy) * roof);
      for (let i = 1; i <= steps; i++) {
        const z = (roof * i) / steps;
        const length = half - 3 * Math.max(0, z / roof - 0.55) * 2;
        ctx.fillRect(x + dx * z - 3, y + dy * z - length, 6, 2 * length);
      }
    }
  }
  return { stop, finish, shade };
}

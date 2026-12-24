import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import plan from "../data/utilities.json";
import { corridors } from "./corridors";

// Geometry is built in feet, with Y up. The sheets
// locate the poles and runs. Heights, hardware and individual wires are scenic.
export function utilities() {
  const group = new T.Group();
  group.name = "illustrative/utilities";
  group.scale.setScalar(0.3048);
  const parts: T.BufferGeometry[] = [];
  const wire: number[] = [];
  const contacts = new Map<string, T.Vector3[]>();
  const wood = 0x70513a,
    steel = 0x858984,
    iron = 0x414644,
    ceramic = 0x455553;

  function support(
    id: string,
    [east, north]: number[],
    yaw: number,
    symbol?: string,
    distant = false,
  ) {
    const anchor = new T.Object3D();
    anchor.position.set(east, 0, -north);
    anchor.rotation.y = yaw;
    anchor.updateMatrix();
    anchor.name =
      (symbol ? "shared/power-pole/" : "illustrative/shared/support/") + id;
    group.add(anchor);

    function add(geo: T.BufferGeometry, color: number) {
      const rgb = new T.Color(color);
      const pos = geo.getAttribute("position");
      const colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        // A little lengthwise variation also keeps the shaded timber readable.
        const shade =
          color === wood
            ? 0.82 + 0.12 * Math.sin(17 * pos.getX(i) + 9 * pos.getZ(i))
            : 1;
        colors[i * 3] = rgb.r * shade;
        colors[i * 3 + 1] = rgb.g * shade;
        colors[i * 3 + 2] = rgb.b * shade;
      }
      geo.setAttribute("color", new T.BufferAttribute(colors, 3));
      parts.push(geo.applyMatrix4(anchor.matrix));
    }
    function cylinder(
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      color: number,
    ) {
      add(
        new T.CylinderGeometry(r, r, h, r > 0.8 ? 20 : 8).translate(x, y, z),
        color,
      );
    }
    function bar(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: number,
      angle = 0,
    ) {
      add(new T.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z), color);
    }

    add(
      new T.CylinderGeometry(0.38, 0.67, 42.5, 12).translate(0, 20.95, 0),
      wood,
    );
    bar(0, 38.5, 0.46, 6.8, 0.39, 0.32, wood);
    const pins = [
      [-2.95, 39.5, 0.46],
      [0, 43, 0],
      [2.95, 39.5, 0.46],
      [0, 30, 0.74],
    ];
    contacts.set(
      id,
      pins.map((p) => new T.Vector3().fromArray(p).applyMatrix4(anchor.matrix)),
    );
    bar(0, 29.7, 0.52, 0.24, 0.12, 0.72, steel);
    for (const [x, y, z] of pins) {
      const lower = y === 30;
      cylinder(
        x,
        y - (lower ? 0.14 : 0.4),
        z,
        0.084,
        lower ? 0.35 : 0.84,
        steel,
      );
      if (!distant)
        for (const drop of [0.06, 0.21, 0.36])
          cylinder(x, y - drop, z, 0.22, 0.1, ceramic);
    }
    if (distant) return;
    for (const side of [-1, 1]) {
      bar(side * 1.18, 37.55, 0.42, 2.96, 0.095, 0.095, steel, side * 0.64);
      bar(side * 0.39, 38.5, 0, 0.06, 0.59, 1.01, iron);
    }
    for (const h of [1, 36.7, 41.85])
      cylinder(0, h, 0, h === 1 ? 0.69 : 0.44, 0.16, iron);

    if (symbol !== "PP/T") return;
    const can = new T.Object3D();
    can.name = "shared/transformer/" + id;
    can.position.set(0, 33.3, 1.72);
    anchor.add(can);
    for (const y of [32.1, 34.5]) {
      cylinder(0, y, 0, 0.49, 0.18, iron);
      bar(0, y, 0.61, 0.64, 0.21, 0.82, steel);
    }
    cylinder(0, 33.3, 1.72, 1.05, 3.4, 0xb6bab4);
    for (const h of [31.64, 34.94, 35.06])
      cylinder(0, h, 1.72, 1.12, 0.105, steel);
    bar(0, 33.15, 2.77, 0.53, 0.37, 0.035, iron);
    bar(0, 33.28, 2.8, 0.46, 0.065, 0.025, 0xe4b450);
    for (const side of [-1, 1]) {
      bar(side * 1.05, 34.65, 1.72, 0.21, 0.35, 0.16, steel);
      const x = side * 0.56;
      cylinder(x, 35.47, 1.74, 0.12, 0.82, ceramic);
      for (const y of [35.28, 35.44, 35.6])
        cylinder(x, y, 1.74, 0.21, 0.085, ceramic);
      const lead = new T.CatmullRomCurve3([
        new T.Vector3(x, 35.86, 1.74),
        new T.Vector3(side * 1.35, 36.55, 1.67),
        new T.Vector3(side * 2.86, 37.03, 1.27),
        new T.Vector3(side * 3.45, 38.96, 0.88),
        new T.Vector3(side * 2.95, 39.5, 0.46),
      ]);
      add(new T.TubeGeometry(lead, 16, 0.039, 5, false), 0x28292a);
    }
  }

  // Approximate the direction of each run, splitting the angle at bends.
  // Local +Z follows the line. The crossing shares the west corner pins.
  const yawDegrees: Record<string, number> = {
    "sb-north": 18,
    "sb-west": 90,
    "sb-corner": 55,
    "sb-south": 63,
    "sb-extension": 61,
    "nb-extension": 31,
    "nb-corner": 38,
    "nb-verge": 62,
    "nb-bend": 88,
    "nb-west-drive": 97,
    "nb-east-drive": 97,
    "nb-east": 95,
  };
  const supports: { id: string; xyFt: number[]; symbol?: string }[] = [
    ...plan.poles,
    ...plan.inferredSupports,
  ];
  for (const p of supports)
    support(p.id, p.xyFt, T.MathUtils.degToRad(yawDegrees[p.id]), p.symbol);

  function span(from: string, to: string) {
    const ends = contacts.get(to)!;
    for (const [i, a] of contacts.get(from)!.entries()) {
      const b = ends[i];
      const length = a.distanceTo(b);
      const sag = Math.min(6, length * length * 0.00015);
      const steps = Math.max(6, Math.ceil(length / 10));
      for (let j = 0; j < steps; j++)
        for (const t of [j / steps, (j + 1) / steps]) {
          wire.push(
            T.MathUtils.lerp(a.x, b.x, t),
            a.y - 4 * sag * t * (1 - t),
            T.MathUtils.lerp(a.z, b.z, t),
          );
        }
    }
  }
  for (const { supports } of plan.routes)
    for (let i = 1; i < supports.length; i++)
      span(supports[i - 1], supports[i]);

  // Retain distant silhouettes beyond the sheets, terminating the western
  // and eastern runs on the same hardware instead of leaving loose ends.
  for (const road of corridors.filter((r) => r.horizontal)) {
    let previous = road.id === "west" ? "sb-west" : "nb-east";
    for (let i = 0; i < 6; i++) {
      const { x, y, radius } = road.section(75 + 165 * i);
      const id = road.id + "-" + i;
      support(
        id,
        [x, y + road.sign * (radius + 10)],
        T.MathUtils.degToRad(road.sign < 0 ? 93 : 112),
        undefined,
        true,
      );
      span(previous, id);
      previous = id;
    }
  }

  const hardware = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  );
  hardware.name = "illustrative/shared/utility-hardware";
  hardware.castShadow = hardware.receiveShadow = true;
  const lines = new T.BufferGeometry();
  lines.setAttribute("position", new T.Float32BufferAttribute(wire, 3));
  const wires = new T.LineSegments(
    lines,
    new T.LineBasicMaterial({
      color: 0x272a2b,
      transparent: true,
      opacity: 0.59,
      depthWrite: false,
    }),
  );
  wires.name = "illustrative/shared/overhead-lines";
  group.add(hardware, wires);
  return group;
}

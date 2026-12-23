import {
  joinPrimitives,
  simplifyPrimitive,
  weld,
} from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";

// The parked models keep glazing, paint, plates, mirrors and grille masks.
// Bake seat, tire and trim tints into two opaque finishes per mesh.
export function batchParked(doc, mesh) {
  const colors = {
    Plastic: 0x27282b,
    Trim: 0x242627,
    Skin: 0x292a2c,
    Tyre: 0x18191b,
    Sidewall: 0x1d1d20,
    Tread_Car: 0x161617,
    Wood: 0x543f32,
    Screens: 0x161b1f,
  };
  const groups = new Map();
  for (const part of mesh.listPrimitives()) {
    const mat = part.getMaterial(),
      name = mat.getName();
    if (mat.getAlphaMode() !== "OPAQUE" || /^(Paint_|Plate|Mirror)/.test(name))
      continue;
    const pos = part.getAttribute("POSITION");
    const tint = name.startsWith("Seat")
      ? name.includes("Cream")
        ? 0x736858
        : 0x342f2d
      : colors[name];
    const color =
      tint !== undefined
        ? [16, 8, 0].map((shift) =>
            Math.pow(((tint >> shift) & 255) / 255, 2.2),
          )
        : mat.getBaseColorFactor().slice(0, 3);
    part.setAttribute("TEXCOORD_0", null).setAttribute("TANGENT", null);
    const rgb = new Float32Array(pos.getCount() * 3);
    for (let i = 0; i < rgb.length; i += 3) rgb.set(color, i);
    part.setAttribute(
      "COLOR_0",
      doc
        .createAccessor()
        .setBuffer(pos.getBuffer())
        .setType("VEC3")
        .setArray(rgb),
    );
    const finish = mat.getMetallicFactor() > 0.45 ? "metal" : "matte";
    if (!groups.has(finish)) groups.set(finish, []);
    groups.get(finish).push(part);
  }
  for (const [finish, parts] of groups) {
    const m = doc
      .createMaterial(finish)
      .setMetallicFactor(finish === "metal" ? 0.8 : 0.02)
      .setRoughnessFactor(finish === "metal" ? 0.26 : 0.72);
    for (const p of parts) p.setMaterial(m);
    if (parts.length > 1) {
      mesh.addPrimitive(joinPrimitives(parts));
      for (const p of parts) p.dispose();
    }
  }
}

export async function simplifyParked(doc) {
  await MeshoptSimplifier.ready;
  await doc.transform(weld());
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const part of mesh.listPrimitives()) {
      const name = part.getMaterial().getName();
      // Aggressive decimation opens gaps along door seams and the hood.
      const panel = name.startsWith("Paint_") || name.startsWith("Glass");
      simplifyPrimitive(part, {
        simplifier: MeshoptSimplifier,
        ratio: panel ? 0.5 : 0.22,
        error: panel ? 0.0003 : 0.0009,
        lockBorder: panel,
      });
    }
  }
}

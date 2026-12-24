import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { backpack } from "./backpack";

// Edit the decoded bind pose once. Both jacket instances share these vertices.
export function prepareWalkerSkin(source: T.Group) {
  let zip: T.SkinnedMesh | undefined;
  source.traverse((o) => {
    if (!(o instanceof T.SkinnedMesh)) return;
    const g = o.geometry;
    const { position, skinIndex, skinWeight } = g.attributes;
    const name = o.material.name;
    if (name === "Jacket_Denim" || name === "Stripe_Navy") {
      // Leave room for the thigh to swing under the hem.
      const jacket = name === "Jacket_Denim";
      for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        const hem = 1 - T.MathUtils.smoothstep(y, jacket ? 0.89 : 0.98, 1.08);
        if (Math.abs(position.getX(i)) > 0.24 || !hem) continue;
        position.setXYZ(
          i,
          position.getX(i) * (1 + 0.045 * hem),
          y + (jacket ? 0.055 : 0.018) * hem,
          position.getZ(i) * (1 + 0.25 * hem),
        );
      }
      g.computeVertexNormals();
    }
    if (name === "Tee_White") {
      // Use the inset panel's skin weights for a narrow zip down the jacket.
      zip = o.clone(false);
      zip.geometry = g.clone().scale(0.11, 1, 1).translate(0, 0, 0.008);
      zip.material = fabric(0x454044);
      zip.material.name = "Zip";
    }
    if (name === "Skin_3") {
      // Replace only the mitten faces. Keep the source forearms and wrists.
      const hand = o.skeleton.bones.map((b: T.Bone) =>
        b.name.startsWith("Hand_"),
      );
      const remove = new Uint8Array(position.count);
      for (let i = 0; i < position.count; i++)
        for (let k = 0; k < 4; k++)
          if (
            skinWeight.getComponent(i, k) &&
            hand[skinIndex.getComponent(i, k)]
          )
            remove[i] = 1;
      const indices = g.index!.array,
        kept: number[] = [];
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i],
          b = indices[i + 1],
          c = indices[i + 2];
        if (!remove[a] && !remove[b] && !remove[c]) kept.push(a, b, c);
      }
      g.setIndex(kept);
    }
    if (o.material.name.startsWith("Face_")) {
      // Broaden the tapered jaw and soften the transition to the neck.
      const man = o.material.name === "Face_I";
      const chin = man ? 1.523 : 1.454;
      const colors = [];
      for (let i = 0; i < position.count; i++) {
        const h = position.getY(i) - chin;
        const x = position.getX(i);
        position.setX(
          i,
          x *
            (1 +
              (man ? 0.32 : 0.18) * (1 - T.MathUtils.smoothstep(h, 0.02, 0.1))),
        );
        const edge = 0.036 + Math.abs(x) * 0.62;
        const shade = man
          ? T.MathUtils.smoothstep(h, edge - 0.021, edge)
          : T.MathUtils.smoothstep(h, 0, 0.065);
        const value = T.MathUtils.lerp(man ? 0.19 : 0.68, 1, shade);
        colors.push(value, value, value);
      }
      g.computeVertexNormals();
      g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      o.material.vertexColors = true;
    }
  });
  if (zip) source.add(zip);
}

function attach(
  parent: T.Object3D,
  material: T.Material,
  ...parts: T.BufferGeometry[]
) {
  const mesh = new T.Mesh(
    mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))),
    material,
  );
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const fabric = (color: number) =>
  new T.MeshStandardMaterial({ color, roughness: 0.84 });
const oval = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => new T.SphereGeometry(1, 16, 10).scale(w, h, d).translate(x, y, z);

// The hand bones inherit the 40 degree angle of the rest arms. Curl the
// fingertips toward the thigh and leave the thumb forward of the palm.
function hand(
  wrist: T.Object3D,
  side: number,
  skin: T.Material,
  scale: number,
) {
  const pieces: T.BufferGeometry[] = [
    new T.CylinderGeometry(0.034, 0.024, 0.117, 12).translate(0, 0.032, 0),
    oval(0, -0.052, 0, 0.023, 0.055, 0.04),
    new T.CapsuleGeometry(0.012, 0.048, 3, 8)
      .rotateX(-0.65)
      .translate(-side * 0.009, -0.055, 0.041),
  ];
  for (const [i, length] of [0.042, 0.058, 0.063, 0.057].entries()) {
    const finger = new T.CapsuleGeometry(0.0095, length, 3, 8);
    pieces.push(
      finger
        .rotateZ(-side * 0.36)
        .translate(-side * 0.009, -0.082 - length / 2, (i - 1.5) * 0.018),
    );
  }
  const palm = attach(wrist, skin, ...pieces);
  palm.rotation.z = (side * Math.PI * 40) / 180;
  palm.scale.setScalar(scale);
}

function cap(head: T.Object3D) {
  const cloth = fabric(0x344254);
  const crown = new T.LatheGeometry(
    [
      [0.101, 0.094],
      [0.101, 0.14],
      [0.094, 0.174],
      [0.078, 0.199],
      [0.047, 0.215],
      [0, 0.22],
    ].map(([x, y]) => new T.Vector2(x, y)),
    32,
  )
    .scale(1, 1, 1.16)
    .translate(0, 0, 0.015);
  const brim = new T.SphereGeometry(1, 32, 8).scale(0.094, 0.006, 0.078);
  const p = brim.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(i, p.getY(i) - 2.4 * p.getX(i) ** 2 - 0.11 * p.getZ(i));
  brim.computeVertexNormals();
  attach(
    head,
    cloth,
    crown,
    brim.translate(0, 0.11, 0.122),
    oval(0, 0.221, 0, 0.01, 0.006, 0.01),
  );
  const band = new T.TorusGeometry(0.1, 0.003, 6, 32)
    .rotateX(Math.PI / 2)
    .scale(1, 1, 1.16)
    .translate(0, 0, 0.015);
  attach(
    head,
    fabric(0x1a2533),
    band.translate(0, 0.096, 0),
    new RoundedBoxGeometry(0.075, 0.017, 0.008, 1, 0.003).translate(
      0,
      0.107,
      -0.102,
    ),
  );
}

function glasses(head: T.Object3D, scale: number) {
  const parts: T.BufferGeometry[] = [
    new T.BoxGeometry(0.035, 0.005, 0.006).translate(0, 0.081, 0.132),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      new RoundedBoxGeometry(0.063, 0.041, 0.032, 3, 0.015)
        .scale(1, 1, 0.28)
        .rotateY(side * 0.29)
        .translate(side * 0.04, 0.075, 0.125),
      new T.BoxGeometry(0.005, 0.007, 0.146)
        .rotateY(-side * 0.085)
        .translate(side * 0.078, 0.085, 0.043),
    );
  }
  const pair = attach(
    head,
    new T.MeshStandardMaterial({
      color: 0x344353,
      roughness: 0.16,
      metalness: 0.35,
    }),
    ...parts,
  );
  pair.scale.setScalar(scale);
}

export function dressWalker(body: T.Group, index: number) {
  const man = index === 0,
    companion = index === 2;
  const bone = (name: string) => body.getObjectByName(name)!;
  const head = bone("Head"),
    chest = bone("Chest");
  head.position.y -= man ? 0.037 : 0.019;
  head.position.z += 0.012;
  const materials = new Map<string, T.MeshStandardMaterial>();
  body.traverse((o) => {
    if (!(o instanceof T.SkinnedMesh)) return;
    const m = (o.material = o.material.clone());
    materials.set(m.name, m);
  });
  const skin = materials.get("Skin_3")!;
  for (const side of [-1, 1]) {
    hand(bone(side === 1 ? "Hand_L" : "Hand_R"), side, skin, man ? 1 : 0.92);
  }
  const denim = materials.get(man ? "Denim_Dark" : "Jeans_Black")!;
  attach(bone("Hips"), denim, oval(0, -0.035, -0.012, 0.176, 0.117, 0.104));
  const canvas = materials.get("Sneaker_White")!.map;
  if (man) {
    const shirt = materials.get("Stripe_Navy")!;
    shirt.map = canvas;
    shirt.color.set(0x427c78);
    denim.color.set(0xb6b0a2);
    materials.get("Backpack_Orange")!.color.set(0xb87138);
    backpack(body);
    cap(head);
    glasses(head, 1);
    attach(
      chest,
      fabric(0x28504c),
      new T.TorusGeometry(0.081, 0.012, 8, 32)
        .rotateX(Math.PI / 2)
        .translate(0, 0.242, 0.002),
    );
  } else {
    const jacket = materials.get("Jacket_Denim")!;

    jacket.map = canvas;
    jacket.color.set(companion ? 0xd97135 : 0x4c6b86);
    const inset = materials.get("Tee_White")!;
    inset.color.copy(jacket.color);
    inset.map = canvas;
    denim.color.set(companion ? 0x6e767f : 0x87898b);
    const hair = materials.get("Hair_Brown")!;
    hair.color.set(companion ? 0x432a20 : 0x895633);
    attach(head, hair, oval(0, 0.023, -0.053, 0.076, 0.105, 0.055));
    if (companion) {
      // Folded hood below the nape, with a darker lining inside the roll.
      attach(
        chest,
        jacket,
        oval(0, 0.106, -0.114, 0.15, 0.098, 0.054),
        new T.TorusGeometry(0.119, 0.024, 8, 32)
          .scale(1.12, 0.72, 1)
          .rotateX(0.78)
          .translate(0, 0.171, -0.137),
      );
      attach(
        chest,
        fabric(0x963e1e),
        oval(0, 0, 0, 0.114, 0.078, 0.021)
          .rotateX(0.78)
          .translate(0, 0.185, -0.151),
      );
      attach(head, hair, oval(0, 0.113, -0.094, 0.056, 0.055, 0.06));
      glasses(head, 0.95);
    }
    attach(
      chest,
      jacket,
      new T.TorusGeometry(0.089, 0.026, 8, 32)
        .rotateX(Math.PI / 2)
        .scale(1, 1, 0.83)
        .translate(0, 0.225, -0.017),
    );
  }
}

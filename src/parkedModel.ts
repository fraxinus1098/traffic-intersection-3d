import * as T from "three";
import { fetchActor } from "./trafficDetail";
import type { Stall } from "./parking";

// A single soft footprint per body style, including all four tire patches.
// The court already carries the longer directional shadow.
function contact(source: T.Group, width: number, length: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const w = width * 1.5,
    l = length * 1.25;
  ctx.scale(canvas.width / w, canvas.height / l);
  ctx.translate(w / 2, l / 2);
  ctx.fillStyle = "#fff";
  ctx.filter = "blur(8px)";
  ctx.globalAlpha = 0.7;
  ctx.fillRect(-width * 0.39, -length * 0.46, width * 0.78, length * 0.92);
  ctx.globalAlpha = 0.94;
  ctx.filter = "blur(2px)";
  for (const name of ["FL", "FR", "RL", "RR"]) {
    const { x, z } = source.getObjectByName("Wheel_" + name)!.position;
    ctx.beginPath();
    ctx.ellipse(x, z, 0.23, 0.34, 0, 0, 2 * Math.PI);
    ctx.fill();
  }
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      color: 0x0d141b,
      transparent: true,
      depthWrite: false,
    }),
  );
  mesh.name = "contact";
  mesh.position.y = 0.004;
  return mesh;
}

export async function parkedModel(id: string, capacity: number) {
  const decode = await fetchActor(id);
  if (!decode) return;
  const source = await decode();
  // Centre the original +Z-facing body on the stall. Keep the source scale
  // in metres and convert once to the court's local feet.
  const box = new T.Box3().setFromObject(source, true);
  const size = box.getSize(new T.Vector3());
  const mid = box.getCenter(new T.Vector3());
  source.add(contact(source, size.x, size.z));
  const ft = 0.3048;
  source.rotation.y = Math.PI;
  source.scale.setScalar(1 / ft);
  source.position.set(mid.x, -box.min.y, mid.z).divideScalar(ft);
  source.updateMatrixWorld(true);
  const group = new T.Group();
  group.name = "illustrative/parking/" + id;
  group.visible = false;
  const parts: { mesh: T.InstancedMesh; local: T.Matrix4 }[] = [];
  source.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const mesh = new T.InstancedMesh(o.geometry, o.material, capacity);
    mesh.name = o.name;
    mesh.receiveShadow = o.receiveShadow;
    // Per-car culling happens before packing the instance buffers.
    mesh.frustumCulled = false;
    mesh.count = 0;
    if (o.material.name.startsWith("Paint_")) {
      o.material.color.set(0xffffff);
      // Compile the per-instance paint variant even before the first swap.
      mesh.setColorAt(0, o.material.color);
    }
    group.add(mesh);
    parts.push({ mesh, local: o.matrixWorld });
  });
  const matrix = new T.Matrix4();
  return {
    group,
    title: source.userData.title as string,
    update(near: Stall[]) {
      group.visible = near.length > 0;
      group.userData.stalls = near.map((s) => s.id);
      for (const { mesh, local } of parts) {
        mesh.count = near.length;
        for (let i = 0; i < near.length; i++) {
          mesh.setMatrixAt(i, matrix.multiplyMatrices(near[i].matrix, local));
          if (mesh.instanceColor) mesh.setColorAt(i, near[i].color);
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}

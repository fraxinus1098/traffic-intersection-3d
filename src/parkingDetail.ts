import * as T from "three";
import type { parking } from "./parking";
import type { parkedModel } from "./parkedModel";

type Parking = ReturnType<typeof parking>;
type Model = Awaited<ReturnType<typeof parkedModel>>;

// Both conditions and both sides of Compare use the same selection. Keep
// the parking loader independent of the demo clock and moving vehicle rigs.
export function parkingDetail(
  lot: Parking,
  warm: (group: T.Group) => Promise<void>,
  draw: () => void,
) {
  const frustum = new T.Frustum();
  const projection = new T.Matrix4();
  const bounds = new T.Sphere(new T.Vector3(), 3.1);
  const batches = lot.cars.map(({ stalls, mesh, model }) => ({
    stalls,
    mesh,
    model,
    requested: false,
    detail: undefined as Model,
    positions: stalls.map((s) =>
      new T.Vector3().setFromMatrixPosition(s.matrix).multiplyScalar(0.3048),
    ),
    active: new Set<number>(),
  }));
  let disposed = false,
    busy = false;

  async function prepare(batch: (typeof batches)[number]) {
    batch.requested = busy = true;
    try {
      const { parkedModel } = await import("./parkedModel");
      if (disposed) return;
      const detail = await parkedModel(batch.model, batch.stalls.length);
      if (!detail || disposed) return;
      lot.group.add(detail.group);
      await warm(detail.group);
      batch.detail = detail;
    } catch (error) {
      console.warn("Using generated parking for", batch.model, error);
    } finally {
      busy = false;
      if (!disposed) draw();
    }
  }

  return {
    focus(camera: T.PerspectiveCamera | undefined) {
      if (camera) {
        camera.updateMatrixWorld();
        frustum.setFromProjectionMatrix(
          projection.multiplyMatrices(
            camera.projectionMatrix,
            camera.matrixWorldInverse,
          ),
        );
      }
      for (const batch of batches) {
        const { mesh, stalls, positions, detail, active } = batch;
        if (!camera && !active.size) continue;
        let changed = false;
        for (let i = 0; i < stalls.length; i++) {
          bounds.center.copy(positions[i]);
          bounds.center.y += 0.9;
          const near =
            !!camera &&
            camera.position.distanceToSquared(bounds.center) < 90 * 90 &&
            frustum.intersectsSphere(bounds);
          if (near && !busy && !batch.requested) void prepare(batch);
          if (!detail || near === active.has(i)) continue;
          if (near) active.add(i);
          else active.delete(i);
          changed = true;
        }
        if (!changed || !detail) continue;
        // Compact the original buffers only when a stall changes detail.
        // Restore from immutable transforms so no instance can be lost.
        mesh.count = 0;
        const close = [];
        for (const [i, stall] of stalls.entries()) {
          if (active.has(i)) close.push(stall);
          else {
            mesh.setMatrixAt(mesh.count, stall.matrix);
            mesh.setColorAt(mesh.count++, stall.color);
          }
        }
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;
        mesh.boundingSphere = null;
        detail.update(close);
      }
    },
    credits: () =>
      batches.flatMap((b) =>
        b.detail && b.active.size ? [b.detail.title] : [],
      ),
    dispose() {
      disposed = true;
    },
  };
}

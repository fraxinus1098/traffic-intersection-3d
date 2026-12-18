import * as T from "three";
import type { loadSite } from "./site";

type Site = Awaited<ReturnType<typeof loadSite>>;

// The four banks meet the approach strips at duplicated vertices. Average
// only the slope normals, keeping the vertical abutment returns out of the
// blend. The two sides have opposite winding and both render double-sided.
export function embankments(site: Site) {
  const banks = [
    site.mainlanes.getObjectByName("shared/bridge/bank"),
    site.backdrop.getObjectByName("illustrative/approaches/banks"),
  ] as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial | T.MeshLambertMaterial
  >[];
  const toesFt: number[][] = [];
  const toes = new Path2D();
  const ft = 0.3048;
  const sums = new Map<string, T.Vector3>();
  const key = (p: T.Vector3) => p.toArray().join(",");
  for (const { geometry } of banks) {
    const index = geometry.index!,
      pos = geometry.getAttribute("position");
    const point = (i: number) =>
      new T.Vector3().fromBufferAttribute(pos, index.getX(i));
    for (let i = 0; i < index.count; i += 3) {
      const a = point(i),
        b = point(i + 1),
        c = point(i + 2);
      const n = T.Triangle.getNormal(a, b, c, new T.Vector3());
      if (Math.abs(n.y) < 0.01) continue;
      // Trace the low edge of each sloping triangle in plan feet.
      const low = [a, b, c].filter((p) => p.y < 0.5 * ft);
      if (low.length === 2) {
        if (geometry === banks[0].geometry)
          toesFt.push([
            low[0].x / ft,
            -low[0].z / ft,
            low[1].x / ft,
            -low[1].z / ft,
          ]);
        toes.moveTo(low[0].x / ft, -low[0].z / ft);
        toes.lineTo(low[1].x / ft, -low[1].z / ft);
      }
      if (n.y < 0) n.negate();
      for (const p of [a, b, c]) {
        const id = key(p);
        if (!sums.has(id)) sums.set(id, new T.Vector3());
        sums.get(id)!.add(n);
      }
    }
  }
  for (const { geometry, material } of banks) {
    const pos = geometry.getAttribute("position"),
      normals = geometry.getAttribute("normal");
    const uv = geometry.getAttribute("uv");
    // Match the plan projection of shared grass. Switching projection
    // according to the face angle leaves a seam even with smooth normals.
    const c = Math.cos(0.058),
      s = Math.sin(0.058);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = -pos.getZ(i);
      uv.setXY(i, c * x - s * y, s * x + c * y);
      const n = sums.get(key(new T.Vector3().fromBufferAttribute(pos, i)));
      if (!n) continue;
      const sign = Math.sign(normals.getY(i));
      n.normalize();
      normals.setXYZ(i, sign * n.x, sign * n.y, sign * n.z);
    }
    uv.needsUpdate = true;
    normals.needsUpdate = true;
    material.flatShading = false;
    material.needsUpdate = true;
  }
  return { banks, toes, toesFt };
}

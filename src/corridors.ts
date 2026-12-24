import * as T from "three";
import data from "../data/approaches.json";
import profile from "../data/bridge.json";

// Interpolate perpendicular sections along the dominant plan axis in feet.
// Use the same widths for the visible verge and the background clearances.
export const corridors = data.roads.map(({ id, axis, sectionsFt }) => {
  const horizontal = axis === "x";
  const along = horizontal ? 0 : 1;
  const [x, y, span] = sectionsFt[0];
  const sign = Math.sign(sectionsFt[1][along] - sectionsFt[0][along]);
  const stations = sectionsFt.map(
    (row) => (row[along] - sectionsFt[0][along]) * sign,
  );
  const length = stations.at(-1)!;
  function section(d: number) {
    let i = 1;
    while (i < stations.length - 1 && stations[i] < d) i++;
    const t = (d - stations[i - 1]) / (stations[i] - stations[i - 1]);
    const [x, y, w] = sectionsFt[i - 1].map((a, j) =>
      T.MathUtils.lerp(a, sectionsFt[i][j], t),
    );
    return { x, y, radius: w / 2 };
  }
  function clearance(a: number, b: number) {
    const d = sign * (horizontal ? a - x : b - y);
    const s = section(d);
    return Math.max(-d, Math.abs(horizontal ? b - s.y : a - s.x) - s.radius);
  }
  return {
    id,
    horizontal,
    x,
    y,
    span,
    sign,
    section,
    stations,
    length,
    clearance,
  };
});

export function clearOfRoads(xFt: number, yFt: number, radiusFt: number) {
  const [nx, ny] = profile.normal,
    [cx, cy] = profile.originFt;
  const q = (xFt - cx) * nx + (yFt - cy) * ny;
  return (
    Math.abs(q) > profile.widthFt / 2 + radiusFt &&
    corridors.every((r) => r.clearance(xFt, yFt) > radiusFt * 1.2)
  );
}

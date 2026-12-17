import * as T from "three";
import survey from "../data/trees.json";
import type { loadSite } from "./site";

// Capture only shared silhouettes. Transparent black leaves the existing
// filtered HDR sky and ground visible between buildings and through the span.
// Mip levels average both reflected colour and the fraction of sky blocked.
function capture(
  renderer: T.WebGLRenderer,
  site: Awaited<ReturnType<typeof loadSite>>,
) {
  const group = new T.Group();
  for (const [root, name, color] of [
    [site.mainlanes, "bridge/fascia", 0x97948e],
    [site.mainlanes, "bridge/column", 0x57585a],
    [site.mainlanes, "bridge/bank", 0x516236],
    [site.backdrop, "buildings/shells", 0xaaa49a],
  ] as const) {
    const source = root.getObjectByName("shared/" + name) as T.Mesh;
    source.updateWorldMatrix(true, false);
    const proxy = new T.Mesh(
      source.geometry,
      new T.MeshBasicMaterial({
        color,
        side: T.DoubleSide,
        vertexColors: name === "buildings/shells",
      }),
    );
    proxy.applyMatrix4(source.matrixWorld);
    group.add(proxy);
  }
  // Crown envelopes avoid rendering the full alpha-tested branch atlas
  // twelve times. The reflected shapes are already blurred at this scale.
  const crowns = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ color: 0x414e31 }),
    survey.trees.length,
  );
  for (const [i, { x, y, r, h }] of survey.trees.entries()) {
    crowns.setMatrixAt(
      i,
      new T.Matrix4().makeScale(r, h * 0.39, r).setPosition(x, h * 0.61, -y),
    );
  }
  crowns.scale.setScalar(0.3048);
  group.add(crowns);
  const clear = renderer.getClearColor(new T.Color());
  const alpha = renderer.getClearAlpha();
  const shadows = renderer.shadowMap.enabled;
  try {
    renderer.setClearColor(0, 0);
    renderer.shadowMap.enabled = false;
    return [-55, 55].map((x) => {
      const target = new T.WebGLCubeRenderTarget(128, {
        minFilter: T.LinearMipmapLinearFilter,
        generateMipmaps: true,
      });
      const camera = new T.CubeCamera(1, 450, target);
      camera.position.set(x, 3, 0);
      camera.update(renderer, group);
      return target;
    });
  } finally {
    renderer.setClearColor(clear, alpha);
    renderer.shadowMap.enabled = shadows;
    crowns.dispose();
    crowns.geometry.dispose();
    for (const proxy of group.children)
      (proxy as T.Mesh<T.BufferGeometry, T.Material>).material.dispose();
  }
}

// Bind the same pair to the steel and all traffic materials, including
// actors loaded after the first daylight frame.
export function streetReflections(
  renderer: T.WebGLRenderer,
  site: Awaited<ReturnType<typeof loadSite>>,
) {
  if (!renderer.extensions.has("EXT_color_buffer_float")) return;
  const localWest: T.IUniform<T.CubeTexture | null> = { value: null };
  const localEast: T.IUniform<T.CubeTexture | null> = { value: null };
  const localActive = { value: false };
  let maps: T.WebGLCubeRenderTarget[] | undefined;
  return {
    uniforms: { localWest, localEast, localActive },
    use(on: boolean) {
      localActive.value = on;
      if (!on || maps) return;
      maps = capture(renderer, site);
      localWest.value = maps[0].texture;
      localEast.value = maps[1].texture;
    },
    dispose() {
      maps?.forEach((map) => map.dispose());
    },
  };
}

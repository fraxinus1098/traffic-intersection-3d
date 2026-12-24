import { existsSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import utilities from "../data/utilities.json" with { type: "json" };
import access from "../data/access.json" with { type: "json" };
import curbs from "../data/curbs.json" with { type: "json" };
import survey from "../data/trees.json" with { type: "json" };
import type { Scene, Camera, InstancedMesh, Mesh, WebGLRenderer } from "three";

declare global {
  interface Window {
    __THREE_DEVTOOLS__: EventTarget;
    frame: {
      scene: Scene;
      camera: Camera;
      renderer: WebGLRenderer;
      viewport: number[];
    };
  }
}

const failures = new WeakMap<object, string[]>();
test.afterEach(async ({ page }) => {
  expect(failures.get(page)).toEqual([]);
});
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  failures.set(page, errors);
  // Observe actual rendered objects without shipping a test API.
  await page.addInitScript(() => {
    const tools = (window.__THREE_DEVTOOLS__ = new EventTarget());
    tools.addEventListener("observe", (event) => {
      const scene = (event as CustomEvent).detail;
      if (scene.isScene)
        scene.onAfterRender = (
          renderer: WebGLRenderer,
          scene: Scene,
          camera: Camera,
        ) => {
          const gl = renderer.getContext();
          const viewport = Array.from(
            gl.getParameter(gl.VIEWPORT) as Int32Array,
          );
          window.frame = { renderer, scene, camera, viewport };
        };
    });
  });
});

async function openPoleA(page: Page) {
  await page.goto("/?view=Pole+A");
  await expect(page.getByRole("button", { name: "Pole A" })).toBeEnabled({
    timeout: 20000,
  });
}

test("NAIP pixels register to the plan origin and both junctions", async ({
  page,
}) => {
  await openPoleA(page);
  const points = await page.evaluate(() => {
    const plane = window.frame.scene.getObjectByName(
      "shared/aerial/NAIP2022",
    ) as Mesh<import("three").PlaneGeometry, import("three").MeshBasicMaterial>;
    const { width, height } = plane.material.map!.image;
    const position = plane.geometry.getAttribute("position");
    const corner = (i: number) =>
      plane.localToWorld(
        plane.position.clone().fromBufferAttribute(position, i),
      );
    const origin = corner(0);
    const right = corner(1).sub(origin);
    const down = corner(2).sub(origin);
    // Upper-left pixel coordinates from the UTM transform in SOURCE_DATA.md.
    return [
      [990.472, 673.433],
      [869.013, 646.625],
      [1130.526, 702.287],
    ].map(([u, v]) => {
      const p = origin
        .clone()
        .addScaledVector(right, u / width)
        .addScaledVector(down, v / height);
      return [p.x / 0.3048, -p.z / 0.3048];
    });
  });
  // Plan feet at the origin, sheet 26 pole A and sheet 27 pole K.
  for (const [i, [x, y]] of [
    [0, 0],
    [-248.3, 41.46],
    [286.1, -43.65],
  ].entries()) {
    expect(points[i][0]).toBeCloseTo(x, 2);
    expect(points[i][1]).toBeCloseTo(y, 2);
  }
});

test("tree dimensions follow the survey and the margin uses registered aerial pixels", async ({
  page,
}) => {
  await openPoleA(page);
  if (existsSync("data/foliage/branches.webp"))
    await page.waitForFunction(
      () => !!window.frame?.scene.getObjectByName("shared/trees/crowns/pine"),
    );
  const { trees, maxDriftM } = await page.evaluate(() => {
    const { scene } = window.frame;
    const trees: number[][] = [];
    scene.traverseVisible((obj) => {
      if (!obj.name.startsWith("shared/trees/crowns/")) return;
      const mesh = obj as InstancedMesh;
      const matrix = obj.matrix.clone(),
        p = obj.position.clone();
      const vertices = mesh.geometry.getAttribute("position");
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        const { x, z } = p.setFromMatrixPosition(matrix);
        let r = 0,
          h = 0;
        for (let j = 0; j < vertices.count; j++) {
          p.fromBufferAttribute(vertices, j).applyMatrix4(matrix);
          h = Math.max(h, p.y);
          r = Math.max(r, Math.hypot(p.x - x, p.z - z));
        }
        trees.push([x, -z, r, h].map((n) => n / 0.3048));
      }
    });
    const aerial = scene.getObjectByName("shared/aerial/NAIP2022") as Mesh;
    const edges = scene.getObjectByName(
      "illustrative/approaches/aerial",
    ) as Mesh;
    const corner = (i: number) =>
      aerial.position
        .clone()
        .fromBufferAttribute(aerial.geometry.attributes.position, i);
    const origin = corner(0),
      right = corner(1).sub(origin),
      down = corner(2).sub(origin);
    const { position, uv } = edges.geometry.attributes;
    let maxDriftM = 0;
    for (let i = 0; i < position.count; i++) {
      const p = origin
        .clone()
        .addScaledVector(right, uv.getX(i))
        .addScaledVector(down, 1 - uv.getY(i));
      maxDriftM = Math.max(
        maxDriftM,
        Math.hypot(p.x - position.getX(i), p.z - position.getZ(i)),
      );
    }
    return { trees, maxDriftM };
  });
  expect(maxDriftM).toBeLessThan(0.001);
  expect(trees).toHaveLength(80);
  for (const { x, y, r, h } of survey.trees)
    expect(
      trees.some((row) =>
        [x, y, r, h].every((v, i) => Math.abs(row[i] - v) < 0.001),
      ),
    ).toBe(true);
});

test("concrete and paint share metre-scale relief with transverse ramp grain", async ({
  page,
}) => {
  await openPoleA(page);
  const result = await page.evaluate(() => {
    const { scene } = window.frame;
    type Finish = Mesh<
      import("three").BufferGeometry,
      import("three").MeshStandardMaterial
    >;
    const surface = (id: string) => scene.getObjectByName(id) as Finish;
    const road = surface("shared/road").material;
    const ramp = scene.getObjectByName("proposed/ramp/0") as Finish;
    const surfaces = [
      "existing/curb",
      "proposed/curb",
      "proposed/walk",
      "existing/paint/white",
      "proposed/paint/white",
      "proposed/paint/contrast",
    ].map(surface);
    const ramps: number[] = [];
    scene.traverse((object) => {
      if (!object.name.startsWith("proposed/ramp/")) return;
      const mesh = object as Finish;
      surfaces.push(mesh);
      const uv = mesh.geometry.getAttribute("uv");
      ramps.push(Math.abs(uv.getY(0) - uv.getY(1)));
    });
    return {
      shared: surfaces.every(
        ({ material }) =>
          material.normalMap === road.normalMap &&
          material.aoMap === road.aoMap,
      ),
      repeat: road.normalMap!.repeat.toArray(),
      colorSpace: road.normalMap!.colorSpace,
      siteChannel: road.aoMap!.channel,
      ramps,
      paint: surface("proposed/paint/white").material.roughness,
      concrete: ramp.material.roughness,
    };
  });
  expect(result.shared).toBe(true);
  expect(result.repeat).toEqual([1, 1]);
  expect(result.colorSpace).toBe("");
  expect(result.siteChannel).toBe(1);
  expect(result.ramps).toHaveLength(9);
  expect(Math.max(...result.ramps)).toBeLessThan(0.00001);
  expect(result.paint).toBeLessThan(result.concrete);
});

test("curb texture follows height and shared pavement stays fixed in Compare", async ({
  page,
}) => {
  test.setTimeout(90000);
  await openPoleA(page);
  const spans = await page.evaluate(() =>
    ["existing", "proposed"].map((mode) => {
      const curb = window.frame.scene.getObjectByName(mode + "/curb") as Mesh;
      const { normal, uv } = curb.geometry.attributes;
      const heights = [];
      for (let i = 0; i < normal.count; i++)
        if (Math.abs(normal.getY(i)) < 0.01) heights.push(uv.getY(i));
      return Math.max(...heights) - Math.min(...heights);
    }),
  );
  for (const span of spans) expect(span).toBeCloseTo(0.5 * 0.3048, 5);

  await page.setViewportSize({ width: 1480, height: 860 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const select = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await select("Driver");
  // The optional images settle together before street shadows are installed.
  // Compare the same treatment even when the first decode is slow.
  await page.waitForFunction(() => {
    const road = window.frame.scene.getObjectByName("shared/road") as Mesh;
    return (road.material as import("three").Material)
      .customProgramCacheKey()
      .includes("/streetSun");
  });
  async function checkPatch(
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    const pavement = () => page.screenshot({ clip: { x, y, width, height } });
    const proposed = await pavement();
    await select("existing");
    expect((await pavement()).equals(proposed)).toBe(true);
    await select("Compare");
    for (const position of ["35", "65"]) {
      await page.getByLabel("Comparison divider").fill(position);
      expect((await pavement()).equals(proposed)).toBe(true);
    }
  }
  // WB joint, then the shared gutter and bars just below the changed island.
  await checkPatch(620, 680, 160, 60);
  await select("proposed");
  await select("More ▴");
  await select("Turn lane");
  await checkPatch(560, 600, 360, 120);
});

function cameraButton(page: Page) {
  return (name: string) =>
    page.getByRole("button", {
      name:
        (
          {
            "WB stop": "Driver",
            "SB stop": "Southbound stop",
            "EB stop": "Eastbound stop",
            "NB stop": "Northbound stop",
            "NB walk": "East crossing",
            Channel: "Turn lane",
            Crosswalk: "Pedestrian",
            Plan: "Site plan",
          } as Record<string, string>
        )[name] ?? name,
      exact: true,
    });
}

test("Aerial keeps the bridge, parking and drives visible in both layouts", async ({
  page,
}) => {
  await page.goto("/?labels=off");
  await page.getByRole("button", { name: "More ▴" }).click();
  await page.getByRole("button", { name: "Aerial view", exact: true }).click();
  await expect(page).toHaveURL(/view=Aerial/);
  for (const condition of ["existing", "proposed"]) {
    await cameraButton(page)(condition).click();
    const result = await page.evaluate((access) => {
      const { scene, camera } = window.frame;
      const names = new Set();
      scene.traverseVisible((obj) => names.add(obj.name));
      const parking = new Set();
      for (const type of ["sedan", "suv"]) {
        const mesh = scene.getObjectByName(
          "illustrative/parking/" + type,
        ) as InstancedMesh;
        const matrix = mesh.matrix.clone();
        const p = mesh.geometry.getAttribute("position");
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, matrix);
          const x = matrix.elements[12],
            y = -matrix.elements[14];
          const row = access.rows.find(
            ({ firstFt: [a, b], angleDeg, occupied }) =>
              occupied.some((j) => {
                const rad = (angleDeg * Math.PI) / 180;
                return (
                  Math.hypot(
                    x - a - j * access.spacingFt * Math.cos(rad),
                    y - b - j * access.spacingFt * Math.sin(rad),
                  ) < 0.001
                );
              }),
          );
          if (!row) throw Error("Unexpected car at " + [x, y]);
          const rad = (row.angleDeg * Math.PI) / 180;
          const vertex = mesh.position.clone();
          let base = Infinity;
          for (let v = 0; v < p.count; v++) {
            vertex.fromBufferAttribute(p, v).applyMatrix4(matrix);
            const dx = vertex.x - x,
              dy = -vertex.z - y;
            if (
              Math.abs(dx * Math.cos(rad) + dy * Math.sin(rad)) >
                access.spacingFt / 2 ||
              Math.abs(dy * Math.cos(rad) - dx * Math.sin(rad)) > 9
            )
              throw Error("Outside bay " + row.id);
            base = Math.min(base, vertex.y);
          }
          if (Math.abs(base - 0.02) > 0.001)
            throw Error("Ungrounded car " + row.id);
          parking.add([x, y].join(","));
        }
      }
      return {
        vertical: camera.getWorldDirection(camera.position.clone()).y,
        bridge: names.has("shared/bridge/SH249"),
        courts: names.has("illustrative/access/courts"),
        count: parking.size,
      };
    }, access);
    expect(result.vertical).toBeCloseTo(-1, 5);
    expect(result).toMatchObject({ bridge: true, courts: true, count: 92 });
  }
  const compare = page.getByRole("button", { name: /Hold for USDA aerial/ });
  const visible = () =>
    page.evaluate(
      () => window.frame.scene.getObjectByName("review/NAIP2022")!.visible,
    );
  await compare.hover();
  await page.mouse.down();
  expect(await visible()).toBe(true);
  await page.mouse.move(450, 400);
  await page.mouse.up();
  await expect.poll(visible).toBe(false);
  await compare.focus();
  await page.keyboard.down("Space");
  expect(await visible()).toBe(true);
  await page.keyboard.up("Space");
  await expect.poll(visible).toBe(false);
});

// Pole A and WB stop both see cars of each type. A model can be in the
// scene but still hidden while its shaders compile.
async function waitForParkedCars(page: Page) {
  await page.waitForFunction(
    (ids) =>
      ids.every(
        (id) =>
          window.frame.scene.getObjectByName(
            "illustrative/parking/parked-" + id,
          )?.visible,
      ),
    ["executive-sedan", "luxury-suv"].filter((id) =>
      existsSync("data/parking/parked-" + id + ".gltf"),
    ),
    { timeout: 60000 },
  );
}

test("parked detail keeps all 92 bays, paint, headings and tires across the four lots", async ({
  page,
}) => {
  test.setTimeout(150000);
  test.skip(
    !["executive-sedan", "luxury-suv"].every((id) =>
      existsSync("data/parking/parked-" + id + ".gltf"),
    ),
    "Optional parking pack absent",
  );
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".gltf")) requests.push(r.url());
  });
  await page.goto("/?view=Overview&labels=off");
  const button = cameraButton(page);
  await expect(button("Pole A")).toBeEnabled({ timeout: 30000 });
  expect(requests).toHaveLength(0);
  const original = await page.evaluate((access) => {
    const root = window.frame.scene.getObjectByName("illustrative/parking")!;
    const result: Record<
      string,
      { type: string; transform: number[]; color: number[] }
    > = {};
    const m = root.matrix.clone();
    for (const type of ["sedan", "suv"]) {
      const mesh = root.getObjectByName(
        root.name + "/" + type,
      ) as InstancedMesh;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m);
        const p = m.elements;
        for (const row of access.rows) {
          const a = (row.angleDeg * Math.PI) / 180;
          const j = row.occupied.find(
            (k) =>
              Math.hypot(
                p[12] - row.firstFt[0] - k * access.spacingFt * Math.cos(a),
                -p[14] - row.firstFt[1] - k * access.spacingFt * Math.sin(a),
              ) < 0.001,
          );
          if (j === undefined) continue;
          result[row.id + "/" + j] = {
            type,
            transform: m.toArray(),
            color: Array.from(
              mesh.instanceColor!.array.slice(3 * i, 3 * i + 3),
            ),
          };
        }
      }
    }
    return result;
  }, access);
  expect(Object.keys(original)).toHaveLength(92);
  await button("Pole A").click();
  await waitForParkedCars(page);
  const seen = new Set<string>();
  // Survey from above each lot with the perspective camera. Switching
  // conditions runs the normal culling and repacking code at each pose.
  for (const [x, z] of [
    [-149, -41],
    [-166, 58],
    [-97, 49],
    [129, -50],
    [163, 52],
  ]) {
    await page.evaluate(
      ([x, z]) => {
        const camera = window.frame.camera as import("three").PerspectiveCamera;
        camera.position.set(x, 57, z);
        camera.lookAt(x, 0, z - 0.01);
        camera.zoom = 0.45;
        camera.updateProjectionMatrix();
      },
      [x, z],
    );
    await button("Compare").click();
    const detailed = await page.evaluate(
      ({ original, spacing }) => {
        const root = window.frame.scene.getObjectByName(
          "illustrative/parking",
        )!;
        const place = root.matrix.clone(),
          m = place.clone(),
          v = root.position.clone();
        const remaining = new Set(Object.keys(original));
        const close: string[] = [];
        for (const [type, id] of [
          ["sedan", "executive-sedan"],
          ["suv", "luxury-suv"],
        ]) {
          const base = root.getObjectByName(
            root.name + "/" + type,
          ) as InstancedMesh;
          for (let j = 0; j < base.count; j++) {
            base.getMatrixAt(j, m);
            const key = [...remaining].find(
              (k) =>
                original[k].type === type &&
                place.fromArray(original[k].transform).equals(m),
            );
            if (!key) throw Error("Unexpected fallback");
            remaining.delete(key);
          }
          const group = root.getObjectByName(root.name + "/parked-" + id)!;
          if (!group.visible) continue;
          const ids = group.userData.stalls as string[];
          for (const [j, key] of ids.entries()) {
            const ref = original[key];
            if (!remaining.delete(key) || ref.type !== type)
              throw Error("Duplicate or misplaced " + key);
            close.push(key);
            place.fromArray(ref.transform).invert();
            const low = [Infinity, Infinity, Infinity, Infinity];
            let painted = false;
            for (const part of group.children as InstancedMesh[]) {
              if (part.count !== ids.length) throw Error("Missing part " + key);
              if (part.name === "contact") continue;
              part.getMatrixAt(j, m);
              m.premultiply(place);
              if (part.instanceColor) {
                if (
                  !ref.color.every(
                    (c, k) => part.instanceColor!.array[3 * j + k] === c,
                  ) ||
                  m.elements[10] >= 0
                )
                  throw Error("Paint or heading " + key);
                painted = true;
              }
              const p = part.geometry.getAttribute("position");
              for (let i = 0; i < p.count; i++) {
                v.fromBufferAttribute(p, i).applyMatrix4(m);
                if (Math.abs(v.x) > spacing / 2 || Math.abs(v.z) > 9)
                  throw Error("Outside bay " + key);
                const corner = Number(v.x > 0) + 2 * Number(v.z > 0);
                low[corner] = Math.min(low[corner], v.y);
              }
            }
            if (!painted || low.some((y) => Math.abs(y) > 0.001))
              throw Error("Incomplete car or floating tire " + key);
          }
        }
        if (remaining.size) throw Error("Empty bays " + [...remaining]);
        return close;
      },
      { original, spacing: access.spacingFt },
    );
    for (const id of detailed) seen.add(id);
    await button("proposed").click();
  }
  expect([...seen].sort()).toEqual(Object.keys(original).sort());
  await button("Overview").click();
  await page.waitForFunction(
    () =>
      ["suv", "sedan"].reduce(
        (n, type) =>
          n +
          (
            window.frame.scene.getObjectByName(
              "illustrative/parking/" + type,
            ) as InstancedMesh
          ).count,
        0,
      ) === 92,
  );
  await button("Pole A").click();
  expect(requests).toHaveLength(2);
  expect(new Set(requests).size).toBe(2);
});

test("parked detail holds the generated cars during loading and on a broken model", async ({
  page,
}) => {
  test.setTimeout(90000);
  test.skip(
    !["executive-sedan", "luxury-suv"].every((id) =>
      existsSync("data/parking/parked-" + id + ".gltf"),
    ),
    "Optional parking pack absent",
  );
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let failed = 0;
  await page.route("**/parked-executive-sedan*.gltf", async (route) => {
    failed++;
    await gate;
    await route.fulfill({ body: "{}" });
  });
  await openPoleA(page);
  const counts = () =>
    page.evaluate(() =>
      ["sedan", "suv"].map(
        (type) =>
          (
            window.frame.scene.getObjectByName(
              "illustrative/parking/" + type,
            ) as InstancedMesh
          ).count,
      ),
    );
  try {
    await expect.poll(() => failed, { timeout: 30000 }).toBe(1);
    expect(await counts()).toEqual([49, 43]);
  } finally {
    release();
  }
  await page.waitForFunction(
    () =>
      window.frame.scene.getObjectByName(
        "illustrative/parking/parked-luxury-suv",
      )?.visible,
    undefined,
    { timeout: 45000 },
  );
  const [sedans, suvs] = await counts();
  expect(sedans).toBe(49);
  expect(suvs).toBeLessThan(43);
  await cameraButton(page)("Compare").click();
  expect(await counts()).toEqual([sedans, suvs]);
  expect(failed).toBe(1);
});

test("inspect layouts, view presets and labels", async ({ page }) => {
  test.setTimeout(90000);
  await openPoleA(page);
  const button = cameraButton(page);
  const pins = page.locator(".pin:visible");
  await expect(pins).toHaveCount(0);
  await button("Island").click();
  const padCount = () =>
    page.evaluate(() => {
      let count = 0;
      window.frame.scene.traverseVisible((obj) => {
        if (obj.name.startsWith("proposed/pad/")) count++;
      });
      return count;
    });
  expect(await padCount()).toBe(19);
  await button("existing").click();
  expect(await padCount()).toBe(0);
  await button("proposed").click();
  for (const name of [
    "WB stop",
    "SB stop",
    "Crosswalk",
    "Island",
    "Southbound",
    "Plan",
    "Northbound",
    "Overview",
  ]) {
    if (name === "SB stop") await button("More ▴").click();
    await button(name).click();
    await expect(button(name === "SB stop" ? "More ▴" : name)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(new URL(page.url()).searchParams.get("view")).toBe(name);
    const { heightFt, calls, visible, probes } = await page.evaluate(() => {
      const { scene, camera, renderer } = window.frame;
      const visible: string[] = [];
      scene.traverseVisible((obj) => {
        if (
          obj.name.startsWith("illustrative/") ||
          obj.name.startsWith("shared/shading/")
        )
          visible.push(obj.name);
      });
      return {
        heightFt: camera.position.y / 0.3048,
        calls: renderer.info.render.calls,
        probes: (
          scene.getObjectByName("shared/bridge/beam") as Mesh<
            import("three").BufferGeometry,
            import("three").Material
          >
        ).material
          .customProgramCacheKey()
          .includes("/daylight/"),
        visible,
      };
    });
    const street = ["WB stop", "SB stop", "Crosswalk"].includes(name);
    expect(visible.includes("illustrative/trees/horizon")).toBe(street);
    for (const part of [
      "utilities",
      "shared/overhead-lines",
      "shared/utility-hardware",
    ])
      expect(visible.includes("illustrative/" + part)).toBe(street);
    expect(visible.includes("illustrative/approaches")).toBe(
      street || name === "Overview",
    );
    expect(visible.includes("shared/shading/columns")).toBe(
      name !== "Plan" && !(street && probes),
    );
    expect(
      await page.evaluate(
        () =>
          window.frame.scene.getObjectByName("shared/bridge/SH249")!.visible,
      ),
    ).toBe(name !== "Plan");
    expect(calls).toBeGreaterThan(0);
    expect(calls).toBeLessThan(145);
    if (name.endsWith("stop")) expect(heightFt).toBeCloseTo(3.5, 4);
  }
  await expect(pins).toHaveCount(6);
  await button("Labels").click();
  await expect(pins).toHaveCount(0);
  await button("Labels").click();
  await button("existing").click();
  await expect(pins).toHaveCount(4);
});

test("scale, offsets and camera framing on desktop and mobile", async ({
  page,
}) => {
  test.setTimeout(60000);
  await openPoleA(page);
  const measurements = await page.evaluate(() => {
    const { scene } = window.frame;
    function pos(name: string) {
      const obj = scene.getObjectByName("proposed/" + name)!;
      return obj
        .getWorldPosition(obj.position.clone())
        .multiplyScalar(1 / 0.3048);
    }
    return ["R", "S", "T"].map((id) => {
      const h = pos("head/" + id),
        mount = pos("mount/" + id);
      return {
        x: h.x,
        y: -h.z,
        z: h.y,
        offset: Math.hypot(h.x - mount.x, h.z - mount.z),
      };
    });
  });
  for (const [i, [x, y, offset]] of [
    [-228.72, -6.53, 0.714],
    [-232.86, 4.93, 1.043],
    [-236.79, 16.24, 1.511],
  ].entries()) {
    const h = measurements[i];
    expect(h.x).toBeCloseTo(x, 3);
    expect(h.y).toBeCloseTo(y, 3);
    expect(h.z - 0.575).toBeCloseTo(17.5, 3);
    expect(h.offset).toBeCloseTo(offset, 2);
  }
  for (const [width, height] of [
    [1280, 800],
    [844, 390],
    [390, 844],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByRole("button", { name: "Pole A" }).click();
    const bounds = await page.evaluate(() => {
      const { scene, camera } = window.frame;
      const p = camera.position.clone();
      let extent = 0;
      scene.getObjectByName("proposed/pole/A")!.traverse((child) => {
        if (!(child as Mesh).isMesh) return;
        const positions = (child as Mesh).geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          p.fromBufferAttribute(positions, i)
            .applyMatrix4(child.matrixWorld)
            .project(camera);
          extent = Math.max(extent, Math.abs(p.x), Math.abs(p.y));
          if (Math.abs(p.z) > 1) throw Error("Camera clipped equipment");
        }
      });
      return {
        extent,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(bounds.overflow).toBe(0);
    expect(bounds.extent).toBeLessThan(0.98);
  }
});

test("compare pole callouts, follow shared views and inspect approach cameras", async ({
  page,
}) => {
  test.setTimeout(90000);
  await openPoleA(page);
  const button = cameraButton(page);
  await button("Overview").click();
  await button("changes").click();
  const pins = page.locator(".pin:visible");
  await expect(pins).toHaveCount(10);
  const visibleEquipment = () =>
    page.evaluate(() => {
      const ids: string[] = [];
      window.frame.scene.traverseVisible((obj) => {
        if (
          /^(existing|proposed)\/(curb|pole\/C|head\/C|pedestal\/D|radar\/PR1)$/.test(
            obj.name,
          )
        )
          ids.push(obj.name);
      });
      return ids.sort();
    });
  expect(await visibleEquipment()).toEqual([
    "existing/head/C",
    "existing/pedestal/D",
    "existing/pole/C",
    "proposed/curb",
    "proposed/head/C",
    "proposed/pedestal/D",
    "proposed/pole/C",
    "proposed/radar/PR1",
  ]);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(async () =>
        pins.evaluateAll((tags) => {
          const boxes = tags.map((tag) => tag.getBoundingClientRect());
          return boxes.every((a, i) =>
            boxes
              .slice(i + 1)
              .every(
                (b) =>
                  a.right <= b.left ||
                  b.right <= a.left ||
                  a.bottom <= b.top ||
                  b.bottom <= a.top,
              ),
          );
        }),
      )
      .toBe(true);
  }
  for (const [condition, sheet] of [
    ["existing", "24"],
    ["proposed", "26"],
  ]) {
    await button("Inspect " + condition + " pole C").click();
    await expect(page.locator("aside")).toContainText(
      condition + " · Sheet " + sheet,
    );
    await button("Close details").click();
  }
  await page.reload();
  await expect(button("changes")).toHaveAttribute("aria-pressed", "true");
  await expect(pins).toHaveCount(10);
  await button("existing").click();
  expect(await visibleEquipment()).toEqual([
    "existing/curb",
    "existing/head/C",
    "existing/pedestal/D",
    "existing/pole/C",
  ]);
  await button("proposed").click();
  expect(await visibleEquipment()).toEqual([
    "proposed/curb",
    "proposed/head/C",
    "proposed/pedestal/D",
    "proposed/pole/C",
    "proposed/radar/PR1",
  ]);
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const name of ["EB stop", "Channel", "NB stop", "NB walk"]) {
    await button("More ▴").click();
    await button(name).click();
    const eye = await page.evaluate(() =>
      window.frame.camera.position.toArray(),
    );
    expect(eye[1]).toBeCloseTo(
      name.endsWith("stop") ? 1.0668 : name === "Channel" ? 1.524 : 1.6764,
      4,
    );
    expect(new URL(page.url()).searchParams.get("view")).toBe(name);
  }
});

test("public tour, comparison, offline-friendly photos and share links", async ({
  page,
  context,
}) => {
  test.setTimeout(180000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Overview")).toHaveAttribute("aria-pressed", "true");
  await expect(button("Tools")).toBeEnabled({ timeout: 30000 });
  expect(await page.evaluate(() => window.frame.scene.fog)).toBeNull();
  await page.setViewportSize({ width: 390, height: 844 });
  await button("▷ Tour").click();
  await button("Next").click();
  await expect(page.locator("aside")).toContainText("2 / 7");
  await button("Exit").click();
  await button("Compare").click();
  await page.getByLabel("Comparison divider").fill("68");
  await button("Tools").click();
  await page.getByLabel("Street photo").selectOption("1503912631573961");
  await expect(page.locator("aside")).toContainText("Street photo");
  await button("Exit photo").click();
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await button("Share").click();
  const shared = new URL(
    await page.evaluate(() => navigator.clipboard.readText()),
  );
  expect(shared.searchParams.get("pose")?.split(",")).toHaveLength(7);
  expect(shared.searchParams.get("divider")).toBe("0.68");
  await page.goto(shared.href);
  await expect(page.getByLabel("Comparison divider")).toHaveValue("68");
  await expect(button("Tools")).toBeEnabled({ timeout: 30000 });
});

test("street photos preserve the crop and register to visible pole landmarks", async ({
  page,
}) => {
  test.setTimeout(90000);
  // Picks from the lens-corrected photos, expressed in the bundled image pixels.
  const photos = [
    {
      id: "28581715364843976",
      xyFt: [252.45, 7.15],
      landmarks: [
        { heightFt: 30, pixel: [125, 247.5] },
        { heightFt: 0.5, pixel: [120, 767.5] },
      ],
    },
    {
      id: "1503912631573961",
      xyFt: [-210.95, -10.3],
      landmarks: [
        { heightFt: 30, pixel: [650, 475] },
        { heightFt: 19.5, pixel: [655, 557.5] },
      ],
    },
  ];
  for (const { width, height } of [
    { width: 1480, height: 860 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width, height });
    for (const { id, xyFt, landmarks } of photos) {
      await page.goto("/?layout=changes&photo=" + id);
      await expect(page.getByRole("button", { name: "Tools" })).toBeEnabled({
        timeout: 20000,
      });
      await expect
        .poll(() =>
          page.evaluate(() => {
            const background = window.frame?.scene.background;
            return background && "isTexture" in background
              ? [background.image?.width, background.image?.height]
              : [];
          }),
        )
        .toEqual([1920, 960]);
      const frame = await page.evaluate(
        ({ xyFt, landmarks }) => {
          const { camera, viewport } = window.frame;
          return {
            viewport,
            pixels: landmarks.map(({ heightFt }) => {
              const projected = camera.position
                .clone()
                .set(xyFt[0], heightFt, -xyFt[1])
                .multiplyScalar(0.3048)
                .project(camera);
              return [(projected.x + 1) * 960, (1 - projected.y) * 480];
            }),
          };
        },
        { xyFt, landmarks },
      );
      expect(
        Math.abs(frame.viewport[2] - 2 * frame.viewport[3]),
      ).toBeLessThanOrEqual(1);
      for (const [i, [x, y]] of frame.pixels.entries()) {
        const [u, v] = landmarks[i].pixel;
        expect(Math.hypot(x - u, y - v)).toBeLessThan(14);
      }
    }
  }
});

test("plan overlay follows the existing and proposed layouts", async ({
  page,
}) => {
  test.setTimeout(180000);
  const layout = (name: string) =>
    page
      .getByRole("navigation", { name: "Condition" })
      .getByRole("button", { name, exact: true });
  const tools = page.getByRole("button", { name: "Tools", exact: true });
  const overlay = page.getByLabel("Plan overlay");
  await page.goto("/?view=Plan&layout=existing&labels=off");
  await expect(tools).toBeEnabled({ timeout: 60000 });
  for (const [existing, proposed] of [
    ["24", "26"],
    ["25", "27"],
    ["38", "40"],
    ["39", "41"],
  ]) {
    await tools.click();
    await overlay.selectOption(existing);
    await page.getByLabel(/Opacity/).fill("0.46");
    for (const [name, id] of [
      ["proposed", proposed],
      ["existing", existing],
    ]) {
      await layout(name).click();
      await expect(layout(name)).toHaveAttribute("aria-pressed", "true");
      await expect(page).toHaveURL(new RegExp("sheet=" + id + "&opacity=0.46"));
      await expect(page.locator("aside")).toContainText("Sheet " + id);
    }
  }
  await cameraButton(page)("Southbound").click();
  await expect(page).toHaveURL(/sheet=38&opacity=0.46/);
  await cameraButton(page)("Northbound").click();
  await expect(page).toHaveURL(/sheet=39&opacity=0.46/);
  // Compare shows both layouts, so a single sheet would mislabel one side.
  await layout("Compare").click();
  await expect(page).not.toHaveURL(/sheet=/);
});

test("sheet, measurements, equipment, visibility and demo isolation", async ({
  page,
}) => {
  test.setTimeout(180000);
  await openPoleA(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const tools = button("Tools");
  await tools.click();
  await page.getByLabel("Plan overlay").selectOption("40");
  await page.getByLabel(/Opacity/).fill("0.46");
  await button("Measure distance").click();
  await page.mouse.click(470, 310);
  await page.mouse.click(670, 310);
  await expect(page.locator("aside")).toContainText(/ft · [\d.]+ m/);
  await button("End measurement").click();
  await tools.click();
  await page
    .getByLabel("Inspect equipment")
    .selectOption("proposed/pedestal/F");
  await expect(page.locator("aside")).toContainText("Faces G");
  await tools.click();
  await page.getByLabel("Inspect equipment").selectOption("proposed/head/R");
  await expect(page.locator("aside")).toContainText("Pole A");
  await tools.click();
  for (const direction of ["EB", "NB", "SB", "WB"]) {
    await page
      .getByLabel("Driver sight lines")
      .selectOption(direction + " stop");
    await expect(page.locator(".results")).toContainText(/ft · \d+°/);
  }
  await button("Close tools").click();
  await button("Pedestrian").click();
  await tools.click();
  const faces = () =>
    page.evaluate(() => {
      const faces: string[] = [];
      window.frame.scene.traverse((obj) => {
        if (
          obj.name.startsWith("proposed/lenses/") ||
          obj.name === "proposed/pedestrian/demo-crossings"
        )
          faces.push(
            (
              obj as Mesh<
                import("three").BufferGeometry,
                import("three").Material
              >
            ).material.uuid,
          );
      });
      return faces;
    });
  const before = await faces();
  expect(before).toHaveLength(19);
  await page.evaluate(() => {
    performance.now = () => 0;
  });
  await button("Traffic demo").click();
  const running = () =>
    page.evaluate(
      () => window.frame.scene.getObjectByName("illustrative/traffic")!.visible,
    );
  expect(await running()).toBe(true);
  await expect(page.locator("aside")).toContainText("H/R held red");
  const kinds = await page.evaluate(() => {
    const ids = new Set<string>();
    window.frame.scene.traverseVisible((obj) => {
      if (obj.name.startsWith("illustrative/body/"))
        ids.add(obj.name.split("/").pop()!);
    });
    return Array.from(ids).sort();
  });
  expect(kinds).toEqual(["pickup", "sedan", "suv"]);
  const playing = await faces();
  expect(playing).not.toEqual(before);
  const step = async (seconds: number) => {
    await page.evaluate(async (seconds) => {
      performance.now = () => seconds * 1000;
      await new Promise(requestAnimationFrame);
    }, seconds);
    return faces();
  };
  expect((await step(41)).filter((id, i) => id !== before[i])).toHaveLength(1);
  expect(await step(52)).toEqual(playing);
  await button("Stop demo").click();
  expect(await faces()).toEqual(before);
  expect(await running()).toBe(false);
  await button("existing").click();
  expect(await running()).toBe(false);
});

test("keyboard camera, preview, fullscreen and credited image", async ({
  page,
  context,
}) => {
  test.setTimeout(150000);
  await openPoleA(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const marker = page.locator(".inset g[transform]");
  const initial = await marker.getAttribute("transform");
  const pose = () =>
    page.evaluate(() => [
      ...window.frame.camera.position.toArray(),
      ...window.frame.camera.quaternion.toArray(),
      window.frame.camera.zoom,
    ]);
  const reset = await pose();
  await page.keyboard.press("ArrowRight");
  await expect(marker).not.toHaveAttribute("transform", initial!);
  await page.keyboard.press("=");
  const moved = await pose();
  expect(moved.at(-1)).toBeGreaterThan(1);
  for (const i of [0, 1, 2]) expect(moved[i]).toBeCloseTo(reset[i], 10);
  await button("Location map").click();
  await expect(button("Location map")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await button("Compare").click();
  const divider = page.getByLabel("Comparison divider");
  await divider.fill("76");
  await expect(page.locator(".inset")).toHaveClass(/left/);
  const url = page.url();
  await page.keyboard.down("v");
  await expect(button("existing")).toHaveAttribute("aria-pressed", "true");
  await expect(divider).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(divider).toHaveValue("76");
  await page.keyboard.up("v");
  expect(page.url()).toBe(url);
  expect(await pose()).toEqual(moved);
  await button("Tools").click();
  await button("Hold for Existing").hover();
  await page.mouse.down();
  await expect(divider).toHaveCount(0);
  await page.mouse.move(100, 100);
  await page.mouse.up();
  await expect(divider).toHaveValue("76");
  await button("Close tools").click();
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await button("Share").click();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto(shared);
  await expect(button("Tools")).toBeEnabled({ timeout: 30000 });
  for (const [i, n] of (await pose()).entries())
    expect(n).toBeCloseTo(moved[i], 4);
  await button("Pole A").click();
  expect(await pose()).toEqual(reset);
  await button("Fullscreen").click();
  await expect(page.locator("header")).toHaveCSS("opacity", "0", {
    timeout: 12000,
  });
  await expect(divider).toBeVisible();
  await expect(page.locator(".credits")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator("header")).toHaveCSS("opacity", "1");
  await button("Exit fullscreen").click();
  await button("Tools").click();
  await page.getByLabel("Street photo").selectOption("28581715364843976");
  await page.waitForLoadState("networkidle");
  await button("Tools").click();
  const download = page.waitForEvent("download");
  await button("Save PNG").click();
  const png = await download;
  expect(png.suggestedFilename()).toBe("SH249-split.png");
  expect(await png.failure()).toBeNull();
});

test("walk ends at the crossing and pole details survive a lighting change", async ({
  page,
}) => {
  test.setTimeout(120000);
  await openPoleA(page);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const eye = () => page.evaluate(() => window.frame.camera.position.toArray());
  await button("Pedestrian").click();
  const end = await eye();
  await button("Tools").click();
  // Hold the clock so a slow machine still samples the start of the walk.
  await page.evaluate(() => {
    const now = performance.now();
    performance.now = () => now;
  });
  await button("Walk to island").click();
  await expect(page.locator("aside")).toContainText("Illustrative walk");
  await expect.poll(async () => (await eye())[0]).toBeLessThan(end[0] - 10);
  await page.evaluate(() => {
    delete (performance as Partial<Performance>).now;
  });
  await expect(button("Stop walk")).toHaveCount(0, { timeout: 30000 });
  for (const [i, n] of (await eye()).entries())
    expect(n).toBeCloseTo(end[i], 4);
  await button("Southbound").click();
  await button("Inspect proposed pole A").click();
  await button("Labels").click();
  await button("Tools").click();
  await button("Night").click();
  await button("Close tools").click();
  await expect(page.locator("aside")).toContainText("Mast pole A");
});

test("low sun uses the same sky and cached shadows across Compare", async ({
  page,
}) => {
  test.setTimeout(120000);
  await openPoleA(page);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("Compare");
  await page.evaluate(() => {
    const { scene } = window.frame;
    const deck = scene.getObjectByName("shared/bridge/deck") as Mesh;
    deck.userData.passes = 0;
    deck.onBeforeShadow = () => deck.userData.passes++;
  });
  const inspect = () =>
    page.evaluate(() => {
      const { scene } = window.frame;
      const sun = scene.children.find(
        (o) => o.type === "DirectionalLight",
      ) as import("three").DirectionalLight;
      const column = scene.getObjectByName("shared/bridge/column") as Mesh;
      const beam = scene.getObjectByName("shared/bridge/beam") as Mesh;
      const finish = (mesh: Mesh) =>
        mesh.material as import("three").MeshStandardMaterial;
      const sky = scene.children.find(
        (o) =>
          ((o as Mesh).material as import("three").ShaderMaterial)?.uniforms
            ?.sunDir,
      ) as Mesh;
      const dir = (sky.material as import("three").ShaderMaterial).uniforms
        .sunDir.value;
      return {
        span: sun.shadow.camera.right * 2,
        passes: scene.getObjectByName("shared/bridge/deck")!.userData.passes,
        aligned: dir.dot(
          sun.position.clone().sub(sun.target.position).normalize(),
        ),
        elevation: dir.y,
        formwork:
          !!finish(column).normalMap &&
          finish(column).normalMap === finish(beam).normalMap &&
          finish(column).map !==
            finish(scene.getObjectByName("proposed/curb") as Mesh).map,
        fittings: scene.getObjectByName("proposed/fittings/A")!.visible,
      };
    });
  const day = await inspect();
  expect(day.formwork).toBe(true);
  expect(day.fittings).toBe(true);
  expect(day.aligned).toBeCloseTo(1);
  await click("Tools");
  await click("Low sun");
  await expect(page).toHaveURL(/low=1/);
  await click("Close tools");
  const low = await inspect();
  expect(low.aligned).toBeCloseTo(1);
  expect(low.elevation).toBeLessThan(day.elevation);
  expect(low.passes).toBe(2);
  for (const position of ["28", "64"])
    await page.getByLabel("Comparison divider").fill(position);
  expect((await inspect()).passes).toBe(low.passes);
  await click("Overview");
  const wide = await inspect();
  expect(wide.span).toBeGreaterThan(day.span);
  expect(wide.fittings).toBe(false);
  expect(wide.passes).toBe(4);
  await click("Tools");
  await click("Night");
  await expect(page).toHaveURL(/night=1/);
  expect(new URL(page.url()).searchParams.has("low")).toBe(false);
});

test("column lightmap covers each face only in matching daylight", async ({
  page,
}) => {
  test.setTimeout(90000);
  await openPoleA(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const baked = () =>
    page.evaluate(() => {
      const { scene } = window.frame;
      const column = scene.getObjectByName("shared/bridge/column") as Mesh<
        import("three").BufferGeometry,
        import("three").MeshStandardMaterial
      >;
      return [!!column.material.lightMap, column.material.vertexColors];
    });
  await click("Compare");
  await expect.poll(baked).toEqual([true, false]);
  const layout = await page.evaluate(() => {
    const { scene } = window.frame;
    const column = scene.getObjectByName("shared/bridge/column") as Mesh<
      import("three").BufferGeometry,
      import("three").MeshStandardMaterial
    >;
    const map = column.material.lightMap!;
    const { uv2, position } = column.geometry.attributes;
    const patches = new Set<number>();
    // Check horizontal winding, padding and height at every quad seam.
    for (let i = 0; i < position.count; i++) {
      const patch = Math.floor(i / 24);
      const u = uv2.getX(i) * 240 - 12 * (patch % 20);
      const v = uv2.getY(i) * 240 - 30 * Math.floor(patch / 20);
      if (
        Math.abs(u - (i % 4 === 0 || i % 4 === 3 ? 3 : 9)) > 0.001 ||
        Math.abs(
          v - 3 - (24 * position.getY(i)) / position.getY(patch * 24 + 23),
        ) > 0.001
      )
        throw Error("Column UV " + i);
      patches.add(patch);
    }
    // The first PNG row lies at the foot. All borders extend their own
    // face, including faces spanning the two capture batch boundaries.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 240;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(map.image as HTMLImageElement, 0, 0);
    const pixels = new Uint32Array(
      ctx.getImageData(0, 0, 240, 240).data.buffer,
    );
    for (const face of patches) {
      const start = 30 * Math.floor(face / 20) * 240 + 12 * (face % 20);
      const values = new Set<number>();
      for (let y = 0; y < 30; y++)
        for (let x = 0; x < 12; x++) {
          const pixel = pixels[start + y * 240 + x];
          const edge =
            start +
            240 * Math.max(3, Math.min(y, 26)) +
            Math.max(3, Math.min(x, 8));
          if (!pixel || pixel !== pixels[edge])
            throw Error("Invalid shaft chart " + face);
          values.add(pixel);
        }
      if (values.size < 2) throw Error("Flat shaft chart " + face);
    }
    return [
      patches.size,
      map.channel,
      map.image.width,
      map.image.height,
      map.flipY,
      map.generateMipmaps,
    ];
  });
  expect(layout).toEqual([37 * 4, 2, 240, 240, false, false]);
  await click("Site plan");
  expect(await baked()).toEqual([false, true]);
  await click("Driver");
  expect(await baked()).toEqual([true, false]);
  await click("Tools");
  await click("Night");
  expect(await baked()).toEqual([false, true]);
  await click("Low sun");
  expect(await baked()).toEqual([false, true]);
  await click("Low sun");
  expect(await baked()).toEqual([true, false]);
});

test("the crossing shares one scan and falls back if its relief is missing", async ({
  page,
}) => {
  test.setTimeout(120000);
  await openPoleA(page);
  test.skip(
    !["aggregate.webp", "relief.png", "kloofendal.webp"].every((file) =>
      existsSync("data/crossing/" + file),
    ),
    "Optional crossing pack absent",
  );
  const inspect = () =>
    page.evaluate(() => {
      if (!window.frame) return;
      const { scene } = window.frame;
      const sky = scene.children.find(
        (o) =>
          (
            o as Mesh<
              import("three").BufferGeometry,
              import("three").ShaderMaterial
            >
          ).material?.uniforms?.sunDir,
      ) as Mesh<import("three").BufferGeometry, import("three").ShaderMaterial>;
      const surface = (id: string) =>
        (
          scene.getObjectByName(id) as Mesh<
            import("three").BufferGeometry,
            import("three").MeshStandardMaterial
          >
        ).material;
      const scan = [
        "shared/road",
        "existing/curb",
        "proposed/curb",
        "existing/paint/white",
        "proposed/paint/white",
      ].map((id) =>
        surface(id).customProgramCacheKey().includes("/aggregate/"),
      );
      return {
        sky: sky.material.fragmentShader.includes("sampler2D radiance"),
        width: sky.material.uniforms.radiance?.value.image.width,
        scan,
        shared:
          surface("proposed/curb") === surface("existing/curb") &&
          surface("proposed/paint/white") === surface("existing/paint/white"),
        atlas: !!surface("shared/bridge/column").lightMap,
      };
    });
  const full = {
    sky: true,
    width: 4096,
    scan: Array(5).fill(true),
    shared: true,
    atlas: true,
  };
  await expect.poll(inspect, { timeout: 25000 }).toEqual(full);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Tools");
  await click("Low sun");
  const sunrise = existsSync("data/presentation/rocky-ridge.webp");
  await expect.poll(inspect, { timeout: 25000 }).toEqual({
    ...full,
    sky: sunrise,
    width: sunrise ? 4096 : undefined,
    atlas: false,
  });
  await click("Low sun");
  expect(await inspect()).toEqual(full);
  await page.route(/\/relief(?:-[\w-]+)?\.png$/, (route) =>
    route.fulfill({ body: "" }),
  );
  await page.goto("/?view=Channel&layout=split");
  await expect
    .poll(inspect, { timeout: 30000 })
    .toEqual({ ...full, scan: Array(5).fill(false) });
});

test("the northbound median shows aggregate and tactile contacts only in street review", async ({
  page,
}) => {
  test.setTimeout(90000);
  test.skip(
    !["aggregate.webp", "relief.png"].every((name) =>
      existsSync("data/crossing/" + name),
    ),
    "Optional scan absent",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Look down the sheet 41 walk at pad 18. Sample the shadowed interior
  // separately from the surrounding ramp so a missing stud pattern fails.
  await page.goto("/?view=NB+walk&pose=76,1.65,-6,76.7,0,-4.14,1&labels=off");
  await page.waitForFunction(() =>
    window.frame?.scene.getObjectByName("illustrative/shared/trim"),
  );
  const sample = await page.evaluate(() => {
    const { scene, camera, renderer } = window.frame;
    const road = scene.getObjectByName("shared/road") as Mesh;
    const uniforms = (
      renderer.properties.get(road.material as import("three").Material) as {
        uniforms: Record<string, import("three").IUniform>;
      }
    ).uniforms;
    const active = uniforms.streetFinish;
    const centre = scene
      .getObjectByName("proposed/pad/18")!
      .position.clone()
      .project(camera);
    const gl = renderer.getContext();
    const read = (x: number, y: number) => {
      const data = new Uint8Array(64 * 24 * 4);
      gl.readPixels(
        Math.round(((1 + x) * gl.drawingBufferWidth) / 2) - 32,
        Math.round(((1 + y) * gl.drawingBufferHeight) / 2) - 12,
        64,
        24,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        data,
      );
      return data;
    };
    const render = () => {
      renderer.render(scene, camera);
      return [read(centre.x, centre.y), read(0, 0.48)];
    };
    const enabled = active.value;
    active.value = 0;
    const before = render();
    active.value = enabled;
    const change = render().map(
      (pixels, i) =>
        pixels.reduce((sum, v, j) => sum + Math.abs(v - before[i][j]), 0) /
        (64 * 24 * 3),
    );
    return { enabled, change };
  });
  expect(sample.enabled).toBe(1);
  for (const delta of sample.change) expect(delta).toBeGreaterThan(1);
  for (const name of ["changes", "Overview"]) {
    await page.getByRole("button", { name, exact: true }).click();
    expect(
      await page.evaluate(() => {
        const { scene, renderer } = window.frame;
        const road = scene.getObjectByName("shared/road") as Mesh;
        return (
          renderer.properties.get(
            road.material as import("three").Material,
          ) as { uniforms: Record<string, import("three").IUniform> }
        ).uniforms.streetFinish.value;
      }),
    ).toBe(0);
  }
});

test("street utilities follow the shared power-pole symbols and spans", async ({
  page,
}) => {
  for (const layout of ["existing", "proposed"]) {
    await page.goto("/?view=Channel&layout=" + layout);
    await page.waitForFunction(() =>
      window.frame?.scene.getObjectByName("illustrative/shared/overhead-lines"),
    );
    const { poles, transformers, spans, lowest } = await page.evaluate(
      (lots) => {
        const { scene, camera } = window.frame;
        // Include the distant scenery. The first east extension passes a driveway.
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.lineWidth = 1.38; // pole foot ring diameter in feet
        for (const { boundaryFt } of lots) {
          ctx.moveTo(boundaryFt[0][0], boundaryFt[0][1]);
          for (const [x, y] of boundaryFt.slice(1)) ctx.lineTo(x, y);
          ctx.closePath();
        }
        const poles: Record<string, number[]> = {};
        const transformers: string[] = [];
        const wires = scene.getObjectByName(
          "illustrative/shared/overhead-lines",
        ) as import("three").LineSegments;
        const pos = wires.geometry.getAttribute("position");
        const top = new Set<string>();
        const xy = (x: number, z: number) =>
          [x, -z].map((n) => Number(n.toFixed(2)));
        let spans = 0,
          lowest = Infinity;
        for (let i = 0; i < pos.count; i++) {
          const h = pos.getY(i);
          lowest = Math.min(lowest, h);
          if (h === 43) {
            if (i % 2 === 0) spans++;
            top.add(xy(pos.getX(i), pos.getZ(i)).join());
          }
        }
        scene.traverseVisible((o) => {
          const labeled = o.name.startsWith("shared/power-pole/");
          if (labeled || o.name.startsWith("illustrative/shared/support/")) {
            const p = o
              .getWorldPosition(camera.position.clone())
              .divideScalar(0.3048);
            const center = xy(p.x, p.z);
            if (!top.has(center.join()))
              throw Error("Missing conductor at " + o.name);
            if (
              ctx.isPointInPath(center[0], center[1]) ||
              ctx.isPointInStroke(center[0], center[1])
            )
              throw Error("Pole enters parking or driveway at " + o.name);
            if (labeled) poles[o.name.split("/")[2]] = center;
          }
          if (o.name.startsWith("shared/transformer/")) {
            const id = o.name.split("/")[2];
            if (
              o.parent?.name !== "shared/power-pole/" + id ||
              o.position.y <= 30
            )
              throw Error("Unmounted " + id);
            transformers.push(id);
          }
        });
        return { poles, transformers, spans, lowest };
      },
      access.lots,
    );
    expect(poles).toEqual(
      Object.fromEntries(utilities.poles.map((p) => [p.id, p.xyFt])),
    );
    expect(transformers.sort()).toEqual(["nb-corner", "sb-corner"]);
    expect(spans).toBe(
      12 + utilities.routes.reduce((n, r) => n + r.supports.length - 1, 0),
    );
    expect(lowest).toBeCloseTo(24, 1);
  }
});

test("street banks share normals and shrubs and blades stay on shared turf", async ({
  page,
}) => {
  test.skip(
    !existsSync("data/foliage/branches.webp"),
    "Optional foliage absent",
  );
  await page.goto("/?view=NB+walk");
  await page.waitForFunction(() =>
    window.frame?.scene.getObjectByName("shared/trees/crowns/pine"),
  );
  const result = await page.evaluate((grass) => {
    const { scene, camera } = window.frame;
    const normals = new Map<string, number[]>();
    let joins = 0;
    for (const name of [
      "shared/bridge/bank",
      "illustrative/approaches/banks",
    ]) {
      const mesh = scene.getObjectByName(name) as Mesh;
      const { position, normal } = mesh.geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const key = camera.position
          .clone()
          .fromBufferAttribute(position, i)
          .toArray()
          .join(",");
        const n = camera.position.clone().fromBufferAttribute(normal, i);
        if (n.y < 0) n.negate();
        const previous = normals.get(key);
        if (previous) {
          if (n.distanceTo(n.clone().fromArray(previous)) > 1e-5)
            throw Error("Split bank normal at " + key);
          joins++;
        }
        normals.set(key, n.toArray());
      }
    }
    // Check the rendered footprint against the sheet-derived outlines,
    // independently of the generator's point and segment tests.
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.lineJoin = "round";
    for (const polygon of grass)
      for (const ring of polygon) {
        ctx.moveTo(ring[0][0], ring[0][1]);
        for (const [x, y] of ring.slice(1)) ctx.lineTo(x, y);
        ctx.closePath();
      }
    const shrubs = scene.getObjectByName(
      "illustrative/trees/bank/crowns/broadleaf",
    ) as InstancedMesh;
    const matrix = shrubs.matrix.clone();
    for (let i = 0; i < shrubs.count; i++) {
      shrubs.getMatrixAt(i, matrix);
      const e = matrix.elements;
      const x = e[12] / 0.3048,
        y = -e[14] / 0.3048;
      // The unit crown includes the card corners. Allow another 1% for wind.
      ctx.lineWidth = (2.02 * Math.hypot(e[0], e[2])) / 0.3048;
      if (!ctx.isPointInPath(x, y, "evenodd") || ctx.isPointInStroke(x, y))
        throw Error("Bank shrub outside shared grass at " + [x, y]);
    }
    let total = 0,
      visible = 0;
    scene.traverse((obj) => {
      if (!obj.name.startsWith("illustrative/lots/grass/")) return;
      const patch = obj as InstancedMesh;
      const matrix = patch.matrix.clone();
      const blade = patch.geometry.getAttribute("position");
      let radius = 0;
      for (let i = 0; i < blade.count; i++)
        radius = Math.max(radius, Math.hypot(blade.getX(i), blade.getZ(i)));
      for (let i = 0; i < patch.count; i++) {
        patch.getMatrixAt(i, matrix);
        const root = patch.position.clone().setFromMatrixPosition(matrix);
        const x = root.x / 0.3048,
          y = -root.z / 0.3048;
        if (x < -400) continue; // Original planting on the west extension.
        const width = Math.hypot(matrix.elements[0], matrix.elements[2]);
        ctx.lineWidth = (2 * radius * width) / 0.3048;
        if (!ctx.isPointInPath(x, y, "evenodd") || ctx.isPointInStroke(x, y))
          throw Error("Blade outside shared grass at " + [x, y]);
        if (!patch.visible && root.distanceTo(camera.position) < 27)
          throw Error("Near tuft culled");
        if (patch.visible) visible++;
        total++;
      }
    });
    return { joins, total, visible, shrubs: shrubs.count };
  }, curbs.grass);
  expect(result.shrubs).toBe(7);
  expect(result.joins).toBeGreaterThanOrEqual(16);
  expect(result.total).toBeGreaterThan(7200);
  expect(result.visible).toBeGreaterThan(0);
  expect(result.visible).toBeLessThan(result.total);
});

test("both approaches share one branch atlas and tolerate a missing pack", async ({
  page,
}) => {
  test.setTimeout(90000);
  await openPoleA(page);
  test.skip(
    !existsSync("data/foliage/branches.webp"),
    "Optional foliage absent",
  );
  const inspect = () =>
    page.evaluate(() => {
      const { scene } = window.frame;
      const names: string[] = [];
      const maps = new Set();
      let count = 0;
      scene.traverseVisible((obj) => {
        if (obj.name.startsWith("shared/trees/crowns/")) {
          count += (obj as InstancedMesh).count;
          names.push(obj.name.split("/").at(-1)!);
        }
        if (obj.name.includes("/crowns/")) {
          maps.add(
            (
              obj as Mesh<
                import("three").BufferGeometry,
                import("three").MeshLambertMaterial
              >
            ).material.map,
          );
        }
      });
      return {
        names: names.sort(),
        maps: maps.size,
        count,
        lots: !!scene.getObjectByName("illustrative/west/lots"),
        parked: !!scene.getObjectByName("illustrative/parking"),
        skyline: !!scene.getObjectByName("illustrative/approaches/rooflines"),
        east: !!scene.getObjectByName(
          "illustrative/trees/east/crowns/broadleaf",
        ),
        bank: !!scene.getObjectByName(
          "illustrative/trees/bank/crowns/broadleaf",
        ),
        reflections: (
          (scene.getObjectByName("shared/buildings/glass") as Mesh)
            .material as import("three").Material
        )
          .customProgramCacheKey()
          .includes("west/storefront/"),
        edges: !!scene.getObjectByName("illustrative/west/lot-edges"),
      };
    });
  const detail = {
    names: ["broadleaf", "pine"],
    maps: 1,
    count: 80,
    lots: true,
    parked: true,
    skyline: true,
    east: true,
    bank: true,
    reflections: true,
    edges: true,
  };
  await expect.poll(inspect, { timeout: 25000 }).toEqual(detail);
  // Overhead restores the complete pair of generated instance buffers.
  await cameraButton(page)("Overview").click();
  // Stops and light bases must leave the driveway throats open. In the
  // west lots the north drive is farther west than the south drive.
  const front = await page.evaluate(() => {
    const { scene } = window.frame;
    const edges = scene.getObjectByName(
      "illustrative/west/lot-edges",
    ) as InstancedMesh;
    const matrix = edges.matrix.clone();
    const stops: number[][] = [];
    for (let i = 0; i < edges.count; i++) {
      edges.getMatrixAt(i, matrix);
      const x = matrix.elements[12],
        y = -matrix.elements[14],
        w = matrix.elements[0];
      const openings =
        y > 0
          ? [[-682, -655]]
          : [
              [-539, -513],
              [-339, -309],
            ];
      if (openings.some(([a, b]) => x + w / 2 > a && x - w / 2 < b))
        throw Error("Obstructed drive at " + [x, y]);
      if (w === 6) stops.push([x, y]);
    }
    const occupied = new Set();
    for (const type of ["sedan", "suv"]) {
      const cars = scene.getObjectByName(
        "illustrative/parking/" + type,
      ) as InstancedMesh;
      for (let i = 0; i < cars.count; i++) {
        cars.getMatrixAt(i, matrix);
        const x = matrix.elements[12],
          y = -matrix.elements[14];
        if (x > -355 || (y !== 62 && y !== -112)) continue;
        const stop = stops.find(
          ([a, b]) => Math.abs(a - x) < 0.01 && Math.abs(b - y) < 7,
        );
        if (!stop) throw Error("Missing wheel stop at " + [x, y]);
        occupied.add(stop);
      }
    }
    return {
      occupied: occupied.size,
      capacity: edges.count <= edges.instanceMatrix.count,
    };
  });
  expect(front).toEqual({ occupied: 18, capacity: true });
  await cameraButton(page)("Pole A").click();
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  expect(await inspect()).toEqual(detail);
  await page.route(/\/branches(?:-[\w-]+)?\.webp$/, (route) =>
    route.fulfill({ body: "" }),
  );
  await page.goto("/?view=WB+stop&layout=split");
  // The street pack adds trim after decoding, even if branches are absent.
  await page.waitForFunction(() =>
    window.frame?.scene.getObjectByName("illustrative/shared/trim"),
  );
  expect(await inspect()).toEqual({
    names: ["0", "1", "2"],
    maps: 1,
    count: 80,
    lots: false,
    parked: true,
    skyline: false,
    east: false,
    bank: false,
    reflections: false,
    edges: false,
  });
});

test("bridge daylight is shared in Compare and falls back without the field", async ({
  page,
}) => {
  test.setTimeout(120000);
  await openPoleA(page);
  test.skip(
    !["data/daylight/indirect.png", "data/crossing/kloofendal.webp"].every(
      (name) => existsSync(name),
    ),
    "Optional daylight pack absent",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const inspect = () =>
    page.evaluate(() => {
      if (!window.frame) return;
      const { scene, renderer } = window.frame;
      if (!scene.getObjectByName("shared/bridge/beam")) return;
      const material = (name: string) =>
        (
          scene.getObjectByName(name) as Mesh<
            import("three").BufferGeometry,
            import("three").MeshStandardMaterial
          >
        ).material;
      const uniforms = (name: string) =>
        (
          renderer.properties.get(material(name)) as {
            uniforms?: Record<string, import("three").IUniform>;
          }
        ).uniforms;
      const road = uniforms("shared/road");
      const field = road?.bridgeLight?.value;
      return {
        installed: material("shared/bridge/beam")
          .customProgramCacheKey()
          .includes("/daylight/"),
        shared:
          !!field &&
          field === uniforms("shared/bridge/beam")?.bridgeLight?.value &&
          material("existing/curb") === material("proposed/curb"),
        dimensions: field && [
          field.image.width,
          field.image.height,
          field.image.depth,
        ],
        active: road?.bridgeActive?.value,
        decal: scene.getObjectByName("shared/shading/columns")!.visible,
        column: !!material("shared/bridge/column").lightMap,
        crossing: material("shared/road")
          .customProgramCacheKey()
          .includes("/aggregate/"),
      };
    });
  await click("More ▴");
  await click("Eastbound stop");
  await click("Compare");
  const full = {
    installed: true,
    shared: true,
    dimensions: [56, 48, 18],
    active: true,
    decal: false,
    column: true,
    crossing:
      existsSync("data/crossing/relief.png") &&
      existsSync("data/crossing/aggregate.webp"),
  };
  await expect.poll(inspect, { timeout: 30000 }).toEqual(full);
  await click("Tools");
  await click("Low sun");
  expect(await inspect()).toMatchObject({
    active: false,
    decal: true,
    column: false,
  });
  await click("Night");
  expect(await inspect()).toMatchObject({
    active: false,
    decal: true,
    column: false,
  });
  await click("Night");
  await click("Close tools");
  await expect.poll(inspect).toEqual(full);
  await click("Overview");
  expect(await inspect()).toMatchObject({
    active: false,
    decal: true,
    column: true,
  });
  await page.route(/\/indirect(?:-[\w-]+)?\.png$/, (route) =>
    route.fulfill({ body: "" }),
  );
  await page.goto("/?view=EB+stop&layout=split");
  await expect.poll(inspect, { timeout: 30000 }).toMatchObject({
    installed: false,
    shared: false,
    column: true,
    decal: true,
    crossing: full.crossing,
  });
});

test("contact shadows follow the individual bases in each layout", async ({
  page,
}) => {
  await openPoleA(page);
  const footprints = await page.evaluate(() => {
    const { scene } = window.frame;
    return ["existing", "proposed"].map((mode) => {
      const mesh = scene.getObjectByName(
        mode + "/shading/bases",
      ) as InstancedMesh;
      const shape = mesh.geometry.getAttribute("footprint");
      const matrix = mesh.matrix.clone();
      const result = [];
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        const width = 2 * shape.getX(i);
        result.push({
          widthFt: +(width / 0.3048).toFixed(2),
          round: !!shape.getY(i),
          margin: +(matrix.elements[0] - width).toFixed(2),
        });
      }
      let pedestals = 0;
      scene.traverse((o) => {
        if (o.name.startsWith(mode + "/pedestal/")) pedestals++;
      });
      return { result, pedestals };
    });
  });
  for (const [index, { result, pedestals }] of footprints.entries()) {
    expect(result.filter((f) => f.round)).toEqual(
      Array(index ? 6 : 4).fill({ widthFt: 4, round: true, margin: 0.56 }),
    );
    // Each side includes its controller and the shared hub. The battery
    // backup sits on the controller slab and must not add a second shadow.
    expect(result.filter((f) => !f.round)).toEqual([
      ...Array(pedestals).fill({ widthFt: 1.45, round: false, margin: 0.56 }),
      ...Array(2).fill({ widthFt: 6, round: false, margin: 0.56 }),
    ]);
  }
});

test("daylight reuses both local reflections and bypasses them without float targets", async ({
  page,
}) => {
  test.setTimeout(120000);
  test.skip(
    !["data/daylight/indirect.png", "data/crossing/kloofendal.webp"].every(
      (name) => existsSync(name),
    ),
    "Optional daylight pack absent",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=Channel&layout=split");
  const inspect = () =>
    page.evaluate(() => {
      if (!window.frame) return;
      const { renderer, scene } = window.frame;
      if (!scene.getObjectByName("illustrative/shared/trim")) return;
      const pole = scene.getObjectByName("proposed/pole/A")!;
      const steel = pole.children
        .map(
          (o) => (o as Mesh).material as import("three").MeshStandardMaterial,
        )
        .find((m) => m?.customProgramCacheKey().includes("/daylight/OBJECT"));
      if (!steel) return;
      const { uniforms } = renderer.properties.get(steel) as {
        uniforms?: Record<string, import("three").IUniform>;
      };
      if (!uniforms?.bridgeLight) return;
      return {
        sky: !!steel.envMap,
        active: !!uniforms.localActive?.value,
        ids: [uniforms.localWest, uniforms.localEast].map(
          (u) => u?.value?.uuid ?? null,
        ),
        exposure: renderer.toneMappingExposure,
      };
    });
  await expect
    .poll(inspect, { timeout: 30000 })
    .toMatchObject({ active: true, sky: true, exposure: 0.98 });
  const first = (await inspect())!;
  expect(first.ids.every(Boolean)).toBe(true);
  expect(first.ids[0]).not.toEqual(first.ids[1]);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.getByLabel("Comparison divider").fill("65");
  await click("More ▴");
  await click("East crossing");
  expect(await inspect()).toEqual(first);
  await click("Tools");
  await click("Low sun");
  expect(await inspect()).toMatchObject({ active: false, ids: first.ids });
  await click("Low sun");
  expect(await inspect()).toEqual(first);
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (name: string) {
      return name === "EXT_color_buffer_float"
        ? null
        : original.call(this, name);
    };
  });
  await page.goto("/?view=Channel&layout=split");
  await expect
    .poll(inspect, { timeout: 30000 })
    .toEqual({ sky: false, active: false, ids: [null, null], exposure: 0.98 });
});

test("near shadows cache each layout and isolate moving traffic", async ({
  page,
}) => {
  test.setTimeout(120000);
  await openPoleA(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const state = () =>
    page.evaluate(() => {
      const { renderer, scene } = window.frame;
      const road = scene.getObjectByName("shared/road") as Mesh;
      const u = (
        renderer.properties.get(road.material as import("three").Material) as {
          uniforms?: Record<string, import("three").IUniform>;
        }
      ).uniforms;
      if (!u?.streetDepth) return;
      const parts: string[] = [];
      scene.traverseVisible((o) => {
        if (o.name.endsWith("/trim")) parts.push(o.name);
      });
      return {
        active: u.streetEnabled.value,
        moving: u.trafficEnabled.value,
        sun: u.streetDepth.value.uuid,
        actors: u.trafficDepth.value.uuid,
        resolution: u.streetDepth.value.image.width,
        trafficResolution: u.trafficDepth.value.image.width,
        matrix: u.streetMatrix.value.toArray(),
        parts: parts.sort(),
        draws: scene.userData.nearDraws,
      };
    });
  await click("Pedestrian");
  await expect.poll(state, { timeout: 30000 }).toMatchObject({
    active: true,
    moving: false,
    resolution: 2048,
    parts: ["illustrative/proposed/trim", "illustrative/shared/trim"],
  });
  const proposed = (await state())!;
  await click("existing");
  const existing = (await state())!;
  expect(existing.sun).not.toBe(proposed.sun);
  expect(existing.matrix).toEqual(proposed.matrix);
  expect(existing.parts).toEqual([
    "illustrative/existing/trim",
    "illustrative/shared/trim",
  ]);
  await page.evaluate(() => {
    const { renderer, scene } = window.frame;
    const set = renderer.setRenderTarget.bind(renderer);
    scene.userData.nearDraws = {};
    renderer.setRenderTarget = (target, ...args) => {
      const id = target?.depthTexture?.uuid;
      if (id)
        scene.userData.nearDraws[id] = (scene.userData.nearDraws[id] ?? 0) + 1;
      set(target, ...args);
    };
  });
  await click("Compare");
  await page.getByLabel("Comparison divider").fill("65");
  await click("proposed");
  expect(await state()).toMatchObject({ sun: proposed.sun, draws: {} });
  expect(Object.keys((await state())!.draws)).not.toContain(proposed.sun);
  expect(Object.keys((await state())!.draws)).not.toContain(existing.sun);
  await click("Tools");
  await click("Traffic demo");
  const demo = (await state())!;
  expect(demo.moving).toBe(true);
  expect(demo.trafficResolution).toBe(1024);
  expect(demo.actors).not.toBe(proposed.sun);
  expect(demo.draws[demo.actors]).toBeGreaterThan(0);
  expect(demo.draws[proposed.sun]).toBeUndefined();
  await click("Stop demo");
  expect(await state()).toMatchObject({
    sun: proposed.sun,
    moving: false,
    actors: proposed.sun,
  });
  await click("changes");
  expect(await state()).toMatchObject({ active: false, parts: [] });
  await click("Overview");
  expect(await state()).toMatchObject({ active: false, parts: [] });
});

test("traffic loads nearby types once and keeps the procedural car on a failed download", async ({
  page,
}) => {
  test.setTimeout(180000);
  await openPoleA(page);
  test.skip(
    ![
      "man-with-backpack",
      "woman-in-denim-jacket",
      "crew-cab-pickup",
      "executive-sedan",
    ].every((id) => existsSync("data/traffic/" + id + ".gltf")),
    "Optional traffic pack absent",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Pedestrian");
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((r) => r.name.endsWith(".gltf") && !r.name.includes("/parked-")),
    ),
  ).toBe(false);
  let jacketRequests = 0;
  page.on("request", (request) => {
    if (request.url().includes("/woman-in-denim-jacket")) jacketRequests++;
  });
  let failed = 0;
  await page.route("**/executive-sedan*.gltf", (route) => {
    failed++;
    return route.fulfill({ body: "{}" });
  });
  await page.evaluate(() => {
    performance.now = () => 0;
  });
  const actors = () =>
    page.evaluate(() => {
      const ids: string[] = [];
      window.frame.scene
        .getObjectByName("illustrative/traffic")!
        .traverseVisible((o) => {
          if (o.name.startsWith("illustrative/detail/")) ids.push(o.name);
          if (o.name === "illustrative/procedural") ids.push(o.parent!.name);
        });
      return ids;
    });
  for (let i = 0; i < 2; i++) {
    await click("Tools");
    await click("Traffic demo");
    // Software rendering can take several seconds per frame. The first
    // run prepares one actor at a time, while replay reuses loaded models.
    await expect
      .poll(actors, { timeout: i === 0 ? 90000 : 30000 })
      .toEqual(
        expect.arrayContaining([
          "illustrative/detail/man-with-backpack",
          "illustrative/detail/woman-in-denim-jacket",
          "illustrative/detail/crew-cab-pickup",
          "illustrative/body/sedan",
        ]),
      );
    await click("Stop demo");
    expect(await actors()).toEqual([]);
  }
  expect(failed).toBe(1);
  expect(jacketRequests).toBe(1);
});

test("presentation reflections are isolated across Compare and reset in daylight", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const click = (name: string) => button(name).click();
  // Exercise the same controls with an unavailable sunset panorama.
  await page.route(/\/rocky-ridge(?:-[\w-]+)?\.webp$/, (r) =>
    r.fulfill({ body: "" }),
  );
  await page.goto("/?view=WB+stop&layout=split&low=1&damp=1&labels=off");
  const state = () =>
    page.evaluate(() => {
      if (!window.frame) return;
      const { scene, renderer } = window.frame;
      const road = scene.getObjectByName("shared/road") as Mesh;
      if (!road) return;
      const u = (
        renderer.properties.get(road.material as import("three").Material) as {
          uniforms?: Record<string, import("three").IUniform>;
        }
      ).uniforms;
      if (!u?.streetDepth) return;
      return {
        damp: u.damp.value,
        map: !!u.roadImage.value,
        near: u.streetEnabled.value,
        shaft: u.shaftStrength?.value,
        lamp: u.streetBias.value === 0,
        lightmap: !!(
          scene.getObjectByName("shared/bridge/column") as Mesh<
            import("three").BufferGeometry,
            import("three").MeshStandardMaterial
          >
        ).material.lightMap,
      };
    });
  await expect.poll(state, { timeout: 45000 }).toMatchObject({
    damp: true,
    map: true,
    near: true,
    shaft: 0,
    lamp: false,
    lightmap: false,
  });
  // Each parking model triggers a redraw of both halves. Let those finish
  // before counting the two reflection passes caused by a divider drag.
  await waitForParkedCars(page);
  // Read fixed road patches on opposite sides of both divider positions.
  // Each half must match its own untouched pixels after a divider drag.
  await page.evaluate(() => {
    const { scene, renderer } = window.frame;
    const after = scene.onAfterRender;
    scene.userData.passes = [];
    scene.onAfterRender = function (...args) {
      after.apply(this, args);
      const gl = renderer.getContext();
      const target = renderer.getRenderTarget();
      if (target) {
        scene.userData.passes.push([
          target.width,
          gl.isEnabled(gl.SCISSOR_TEST),
        ]);
      } else {
        scene.userData.patches = [0.2, 0.8].map((x) => {
          const bytes = new Uint8Array(64 * 24 * 4);
          gl.readPixels(
            Math.floor(gl.drawingBufferWidth * x),
            42,
            64,
            24,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            bytes,
          );
          return bytes.reduce(
            (hash, byte) => Math.imul(hash ^ byte, 16777619),
            2166136261,
          );
        });
      }
    };
  });
  const move = async (position: string) => {
    await page.getByLabel("Comparison divider").fill(position);
    return page.evaluate(() => {
      const data = window.frame.scene.userData;
      return { passes: data.passes.splice(0), patches: data.patches };
    });
  };
  const first = await move("35"),
    second = await move("65");
  expect(first.patches).toHaveLength(2);
  expect(first.patches[0]).not.toBe(first.patches[1]);
  expect(second.patches).toEqual(first.patches);
  expect(second.passes).toEqual([
    [640, false],
    [640, false],
  ]);
  await click("Tools");
  await expect(button("Damp pavement")).toHaveAttribute("aria-pressed", "true");
  await click("Night");
  await expect(page).toHaveURL(/damp=1/);
  expect(await state()).toMatchObject({
    damp: true,
    map: true,
    lamp: true,
    lightmap: false,
  });
  await click("Night");
  expect(await state()).toMatchObject({
    damp: false,
    map: false,
    lamp: false,
    lightmap: true,
  });
  await expect(button("Damp pavement")).toHaveCount(0);
  await expect(page).not.toHaveURL(/damp=/);
});

test("only the westbound lead SUV carries a roof box and clears an elevated eye", async ({
  page,
}) => {
  test.skip(!existsSync("data/traffic/luxury-suv.gltf"), "Optional SUV absent");
  test.setTimeout(150000);
  await page.goto("/?view=WB+stop&labels=off");
  await page.getByRole("button", { name: "Tools", exact: true }).click();
  await page.evaluate(() => {
    performance.now = () => 0;
  });
  await page.getByRole("button", { name: "Traffic demo", exact: true }).click();
  // Both queues are in detail range here and share the decoded SUV.
  await page.waitForFunction(
    () =>
      ["west/1/0", "south/0/0"].every(
        (id) =>
          window.frame.scene
            .getObjectByName("illustrative/car/" + id)
            ?.getObjectByName("illustrative/detail/luxury-suv")?.visible,
      ),
    null,
    { timeout: 90000 },
  );
  const sample = await page.evaluate(async () => {
    const { scene, camera } = window.frame;
    const group = scene.getObjectByName("illustrative/traffic")!;
    const lead = group.getObjectByName("illustrative/car/west/1/0")!;
    const equipped = group.children
      .filter((car) => car.getObjectByName("illustrative/suv/roof-box"))
      .map((car) => car.name);
    const visible = [lead.visible];
    for (const height of [2.2, 2.6]) {
      camera.position.copy(lead.position).setY(height);
      await new Promise(requestAnimationFrame);
      visible.push(lead.visible);
    }
    return { equipped, visible };
  });
  expect(sample.equipped).toEqual(["illustrative/car/west/1/0"]);
  expect(sample.visible).toEqual([true, false, true]);
});

test("traffic leaves the driver's lane clear and Stop restores a shared comparison", async ({
  page,
}) => {
  test.setTimeout(120000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto(
    "/?view=EB+stop&layout=split&divider=0.35&pose=-67,1.2,10.4,-37,4,9,1.3&labels=off",
  );
  await expect(button("Tools")).toBeEnabled({ timeout: 30000 });
  const pose = () =>
    page.evaluate(() => {
      const { camera } = window.frame;
      return [
        ...camera.position.toArray(),
        ...camera.quaternion.toArray(),
        camera.zoom,
      ];
    });
  const before = await pose();
  await page.evaluate(() => {
    performance.now = () => 0;
  });
  await button("Tools").click();
  await button("Traffic demo").click();
  await expect(page.locator("aside")).toContainText("52-second example");
  expect(await pose()).toEqual(before);
  const step = (seconds: number) =>
    page.evaluate(async (time) => {
      performance.now = () => time * 1000;
      await new Promise(requestAnimationFrame);
      const { scene, renderer } = window.frame;
      const cars: string[] = [];
      scene.traverseVisible((o) => {
        if (o.name.startsWith("illustrative/car/")) cars.push(o.name);
      });
      const tree = scene.getObjectByName("shared/trees/crowns/pine") as Mesh;
      const props =
        tree &&
        (renderer.properties.get(tree.material as import("three").Material) as {
          uniforms?: Record<string, import("three").IUniform>;
        });
      return { cars, wind: props?.uniforms?.breeze?.value };
    }, seconds);
  const first = await step(2);
  expect(first.cars.length).toBeGreaterThan(0);
  expect(
    first.cars.some((name) => name.startsWith("illustrative/car/east/0/")),
  ).toBe(false);
  if (existsSync("data/foliage/branches.webp")) {
    await expect.poll(async () => (await step(13)).wind).toBe(0.25);
    expect((await step(52)).wind).toBe(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await step(15)).wind).toBe(-1);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    expect((await step(26)).wind).toBe(0.5);
  }
  await page.keyboard.press("-");
  expect(await pose()).not.toEqual(before);
  await button("Stop demo").click();
  await expect(page.getByLabel("Comparison divider")).toHaveValue("35");
  expect(await pose()).toEqual(before);
  const stopped = await step(35);
  expect(stopped.cars).toEqual([]);
  if (existsSync("data/foliage/branches.webp")) expect(stopped.wind).toBe(-1);
});

test("cinematic holds the driver comparison, replays and yields to review", async ({
  page,
}) => {
  test.setTimeout(150000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto(
    "/?view=EB+stop&layout=split&divider=0.35&pose=-67,1.2,10.4,-37,4,9,1.3&low=1&labels=off",
  );
  await expect(button("Tools")).toBeEnabled({ timeout: 30000 });
  const at = (seconds: number) =>
    page.evaluate(async (time) => {
      performance.now = () => time * 1000;
      await new Promise(requestAnimationFrame);
      const { camera } = window.frame;
      return [
        ...camera.position.toArray(),
        ...camera.quaternion.toArray(),
        ...camera.projectionMatrix.elements,
      ];
    }, seconds);
  const original = await at(0);
  async function start() {
    await button("▷ Tour").click();
    await button("Cinematic tour · 30 s").click();
  }
  await start();
  const aerial = await at(0);
  expect(await at(3)).not.toEqual(aerial);
  const approach = await at(6);
  const stop = await at(10);
  expect(stop).not.toEqual(approach);
  expect(await at(12.9)).toEqual(stop);
  await expect(button("existing")).toHaveAttribute("aria-pressed", "true");
  expect(await at(13)).toEqual(stop);
  await expect(button("proposed")).toHaveAttribute("aria-pressed", "true");
  expect(await at(15.9)).toEqual(stop);
  const crossing = await at(17);
  await button("Pause").click();
  expect(await at(32)).toEqual(crossing);
  await button("Resume").click();
  expect(await at(33)).not.toEqual(crossing);
  await at(38);
  await expect(page.locator("aside")).toContainText("Under SH 249");
  // Simulate six seconds of synchronous setup on the first Night draw.
  // The full four-second zoom must still be available afterwards.
  await page.evaluate(() => {
    const { scene } = window.frame;
    const observe = scene.onAfterRender;
    scene.onAfterRender = function (...args) {
      observe.apply(this, args);
      if (!args[0].getRenderTarget()) {
        scene.onAfterRender = observe;
        performance.now = () => 47_000;
      }
    };
  });
  const night = await at(41);
  await expect(page.locator(".night-note")).toContainText("night");
  expect(await at(47)).toEqual(night);
  const middle = await at(49);
  expect(middle).not.toEqual(night);
  expect(await at(51)).not.toEqual(middle);
  await expect(button("Pause")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button("Replay").click();
  expect(await at(55)).toEqual(aerial);
  expect(await at(56)).toEqual(stop);
  expect(await at(65)).toEqual(stop);
  await button("Exit").click();
  expect(await at(80)).toEqual(original);
  await expect(page.getByLabel("Comparison divider")).toHaveValue("35");
  await expect(page).toHaveURL(/low=1/);
  await start();
  await at(87);
  await page.mouse.move(650, 340);
  await page.mouse.down();
  await page.mouse.move(710, 340);
  await page.mouse.up();
  await expect(button("Replay")).toHaveCount(0);
  const manual = await at(88);
  expect(manual).not.toEqual(stop);
  expect(await at(115)).toEqual(manual);
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((e) => e.name.endsWith(".gltf") && !e.name.includes("/parked-")),
    ),
  ).toBe(false);
});

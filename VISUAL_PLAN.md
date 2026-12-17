# Visual realism plan for SH 249 at Spring Cypress Road

**Next up is Phase 0, the desktop baseline.** No rendering work has started. This document is the shared record for future chats on the `visual-realism` branch. The starting viewer is commit `cd93e40`.

Our goal is a convincing view of this Harris County intersection from a driver's seat or a sidewalk. Someone comparing the TxDOT layouts should be able to attribute each difference to the project. Start with dry daylight. A good result should hold up when the camera moves, the divider slides and the traffic demo is off.

## Start a new chat

> Read AGENTS.md, README.md, PROJECT_BRIEF.md, SOURCE_DATA.md and VISUAL_PLAN.md. Check the branch and working tree. Continue the active phase in VISUAL_PLAN.md, or start the next ready phase. Complete that phase only, run its checks, update the plan and handoff, then stop. Keep the work local.

1. Read the latest [handoff](#phase-log) and relevant sections of [ASSUMPTIONS.md](ASSUMPTIONS.md). Inspect the current code and tests before relying on the original baseline.
2. Mark one phase **Active**. If it spans chats, record the last verified step and the smallest remaining task. Preserve unrelated work.
3. Compare the result with the previous accepted phase at the same poses. Run the [checks](#desktop-review). Decide what to keep based on the images, motion, correctness and measured cost. A documented decision to drop an experiment can complete its phase.
4. Update **Next up**, the table and the log in this file. Record pending checks explicitly. Keep incomplete work Active or Blocked. Update source notes, assumptions, tests and affected gallery views with any changes. Leave enough information to resume without this conversation or ignored local files.

| Phase | Deliverable | Status |
|---|---|---|
| 0 | Reproducible desktop baseline | Ready |
| 1 | Daylight contact shadows, reflections and color | Planned |
| 2 | Concrete, markings and hardware finishes | Planned |
| 3 | Grass, embankments and tree depth | Planned |
| 4 | Roadside buildings, lots and distant approaches | Planned |
| 5 | Decision on real-time indirect light and quality settings | Planned |
| 6 | Optional environmental motion and traffic | Planned |
| 7 | Cinematic tour and final comparison | Planned |

## Why these priorities

The [Staubbach Falls walk](https://github.com/bhavani2-c/staubbach-falls/blob/main/docs/staubbach.md#rendering-notes) achieves depth in the same Three.js and WebGL 2 stack. Its [lighting code](https://github.com/bhavani2-c/staubbach-falls/blob/main/src/optics.js) captures the surrounding scene for reflections, estimates nearby shadow and bounced light at half resolution, then adjusts exposure and color. Its [trail](https://github.com/bhavani2-c/staubbach-falls/blob/main/src/trail.js) blends scanned materials across irregular boundaries. Its [meadow](https://github.com/bhavani2-c/staubbach-falls/blob/main/src/meadow.js) concentrates geometry near the walker and uses simpler distant plants.

Apply those techniques selectively. Our signal hardware is already detailed. The [crossing](docs/images/walk.jpg) has large uniform areas of pavement, the [northbound bank](docs/images/northbound.jpg) shows broad flat faces and the [view from Pole A](docs/images/proposed.jpg) opens onto a sparse commercial corridor. The [street photo](docs/images/photo.jpg) shows the depth created by overlapping roadside objects. Use both local photos in [data/reference](data/reference/) for visual character. Their alignment is approximate. Keep the photo evidence separate from assumed details.

### What to protect

- Keep one viewer, both junctions and the existing tools. Dry daylight stays the default. Existing and Proposed share camera, exposure, sky, bridge, surface treatment and illustrative surroundings. Keep Changes colors, plans, photos, labels, measurements and sight lines legible. Avoid lens distortion, color fringing, grain and heavy haze. Any adaptive exposure belongs in optional exploration.
- Keep plan records in `data/` with plan feet, explicit units, sheets and stable IDs scoped by condition and equipment type. Use metres in Three.js. Preserve the four existing poles with 14 vehicle heads and six proposed poles with 20. Keep decorative objects out of measurement, visibility and collision logic. Avoid inferred striping beyond plan coverage.
- Use [site.ts](src/site.ts) for assembly, [viewer.ts](src/viewer.ts) for rendering and [main.tsx](src/main.tsx) for controls. Extract focused modules. Keep all runtime assets local and static-host friendly. Document provenance, license, processing and credits in [SOURCE_DATA.md](SOURCE_DATA.md). Keep raw LiDAR, binary scenes, downloaded originals, builds and review output out of Git. Use existing street photos only and keep businesses generic.
- Preserve fast initial loading, on-demand street detail and generated fallbacks. The standalone HTML currently uses generated assets and the shared shaft map. Track initial web transfer, total high-detail assets and standalone size separately. The [brief](PROJECT_BRIEF.md) allows roughly 200 MB for the full experience. No minimum GPU or frame-rate target has been established. Keep offline use independent of publishing and external tools such as Blender or Unreal.

## Phase work

### Phase 0 — Establish the baseline

Capture the current production build before touching the renderer. Follow [Desktop review](#desktop-review) with a fresh label such as `p0-base`. Record the commit, browser, CPU, GPU or software renderer, viewport, cold start and detail readiness, motion timings, initial transfer, full asset size and offline bytes. Use the existing gallery and photos to identify the most obvious mismatch per view.

**Finish when** the log contains the baseline numbers available, exact capture commands, representative views and a short list of visual issues. Separate software results from hardware measurements. If hardware is unavailable, record that gap and proceed with visual comparisons. Reserve performance claims and quality defaults for measured hardware.

### Phase 1 — Ground objects in daylight

Start in [lighting.ts](src/lighting.ts), [streetShadows.ts](src/streetShadows.ts) and [viewer.ts](src/viewer.ts). We already have ACES tone mapping, filtered sky reflections, near and wide sun shadows, contact shading and baked bridge daylight.

1. Prototype subtle screen-space ambient occlusion (short-range contact shading) around curbs, pole bases, cabinets and vehicles. Check existing contact decals for double darkening.
2. Separately test filtered reflections from local surroundings on steel and glass. Prefer a cached capture of shared static context. Check the existing bridge reflection approximation and damp pavement path.
3. Compare a restrained daylight color adjustment with current ACES output. Keep exposure fixed across layouts. Isolate any screen-space pass by layout so pixels across the divider cannot influence one another. Preserve the direct render path for unsupported hardware and review overlays.

**Finish when** Channel, Pole A and EB stop show better contact or reflections without halos, crushed underpass detail, illegible signs, changes to signal colors or a moving divider seam. Record the benefit and cost of each experiment separately. Check [bridge lighting](#regenerate-bridge-lighting) before accepting changes.

### Phase 2 — Make pavement and hardware read at street scale

Inspect [finishes.ts](src/finishes.ts), [crossing-concrete.glsl](src/crossing-concrete.glsl), [crossing.ts](src/crossing.ts) and [streetDetails.ts](src/streetDetails.ts). Existing work includes a scanned aggregate layer fading between 14 and 34 m, broom grooves, soft tire tracks, shared curb grit and shaded tactile domes.

Vary concrete by slab and joint, then add localized sealant, subtle repair tones, gutter buildup and variation in reflectivity. Test additional local scans only where the current treatment repeats. Refine zinc and foundation weathering where visible. Keep patterns deterministic in world coordinates. Preserve exact paint coverage, curb profiles, ramp geometry and warning pads. Document all wear as illustrative.

**Finish when** WB stop, Channel and both crossings show convincing close detail and less repetition in the middle distance. Check that the same pavement patch stays fixed through Compare, including where an island changes. Inspect low sun and damp pavement for glare and exaggerated relief.

### Phase 3 — Soften grass and embankment transitions

Inspect [bridge.ts](src/bridge.ts), [foliage.ts](src/foliage.ts), [trees.ts](src/trees.ts) and [roadside.ts](src/roadside.ts). Preserve the 80 recorded crowns, existing branch atlas, shrubs and roadside grass. Start with the broad green bank at NB walk. Try smoother lighting on the bank, patchy mowing tones, exposed soil at the toe and clustered blades near the viewer. Vary canopy depth and light through leaves. Simplify distant vegetation and keep roadside planting plausible for Harris County.

**Finish when** NB walk and Crosswalk show grounded banks and irregular edges, with no floating roots, abrupt detail switches or vegetation on pavement, ramps or sight lines. Review the island walk and overhead transition. Keep grass shading separate from changes to surveyed or plan geometry.

### Phase 4 — Give the commercial corridor depth

Inspect [context.ts](src/context.ts), [storefronts.ts](src/storefronts.ts), [roadsideLots.ts](src/roadsideLots.ts) and [approaches.ts](src/approaches.ts). Build on the 18 existing footprints, storefront trim, glass, parking pads and tree lines. Prioritize the empty stretches visible from Pole A and the driver cameras. Layer recessed entrances, roof and wall details, parked vehicles, landscaping and distant silhouettes. Use utility or drainage details only where supported by the references. Keep illustrative additions shared, generic and clear of engineering features.

**Finish when** both junctions have recognizable foreground, middle distance and horizon detail from all four stops. Check for repeated facades, empty gaps, aerial seams and objects obscuring signal heads. Preserve building footprints, recorded heights, road limits and attribution.

### Phase 5 — Evaluate indirect light and quality settings

Compare Phase 1 with a half-resolution screen-space global illumination (SSGI) experiment. Inspect [daylight.ts](src/daylight.ts), [daylight.glsl](src/daylight.glsl) and [bounce.ts](src/bounce.ts). Avoid counting baked light twice. Test edge artifacts, camera turns, moving traffic, side-by-side rendering, resizing and fallback without floating-point targets. Drop the pass if the visible improvement is small or unstable.

Use the measurements to decide whether separate settings help. **Standard** would retain the fast fallback, **High** would use accepted street enhancements and **Cinematic** would opt into costlier presentation effects. High is a candidate desktop default pending evidence. Keep quality independent of layout and time of day. Avoid adding switches that produce no useful difference.

**Finish when** the log records the keep or drop decision, comparative images and timing evidence, supported settings and fallback behavior. Verify both layouts, exports and saved views still work. Record any hardware decision still pending.

### Phase 6 — Add optional motion

Build on [demonstration.ts](src/demonstration.ts), [trafficModels.ts](src/trafficModels.ts) and [foliage.ts](src/foliage.ts). First inspect the initial traffic load pause. Try restrained wind, slow cloud movement, more vehicle variety, brake lights or distant mainlane traffic in separate increments. Keep animation optional and the existing illustrative 52-second example clearly labeled. Consider sound only as a separate opt-in enhancement.

**Finish when** the static review remains still, motion stops cleanly and the 16-second walk and full traffic cycle run without visible clipping or distractions. Verify that disabling the demo restores the original review view. Record any remaining load pause.

### Phase 7 — Present and review the result

Use the [Staubbach film](https://github.com/bhavani2-c/staubbach-falls/blob/main/film/README.md) as a reference for shot composition. Extend the existing tour with an optional sequence from Overview to a southbound driver approach, matched Existing and Proposed views, a pedestrian crossing, the bridge opening and a night finish. Preserve manual takeover and the neutral review experience. A local high-quality video export is optional.

**Finish when** the sequence can be interrupted and replayed, the comparison stays aligned and the gallery reflects the accepted viewer. Repeat Phase 0 captures and summarize visual improvements, performance, download sizes, fallbacks and unresolved limitations. Verify the download set locally.

## Desktop review

Follow [developer setup](README.md#for-developers). After changes run the full local suite, including movement and existing automated mobile coverage. Keep visual design and screenshot review desktop-only.

```sh
npm run check
npm run build
npm test
```

For geometry changes run `python3 scripts/check.py --pdf` after Playwright, which clears `test-results/`. Compare sheets 24–27 for signals, 38–41 for surfaces and 23, 28 and 67 for equipment. Verify curb outlines, ramp runs and pad centers on both crossings. Update tests for deliberate data changes.

For visual comparisons use **1480 × 860, device scale 1**, reset cameras, labels off, static traffic and identical lighting. Wait for optional packs. Capture both junctions, the 16-second walk and the WB stop pavement patch at 35% and 65% divider positions. For the bridge include EB stop and Opening at `?view=EB+stop&pose=-6,1.6,-6,-37,4,-9,1&labels=off`. Check the affected low sun, damp, Night, Changes, sheet and photo views.

After building, export before benchmarking. Use a fresh label per comparison. The [review runner](scripts/visual-review.mjs) writes to ignored `visual-review/` folders. Without a task it records benchmarks, frames and motion.

```sh
npm run export
node scripts/visual-review.mjs p0-base
node scripts/visual-review.mjs p0-base traffic
```

Other tasks include `bench`, `frames`, `motion`, `details`, `approach`, `lighting`, `presentation` and `cycle`. The scripts default to Playwright Chromium. For hardware measurements serve the build with `npm run preview -- --host 127.0.0.1 --port 5188 --strictPort` and set `REVIEW_CHANNEL=chrome REVIEW_PORT=5188` when running the review or gallery script. Verify the reported renderer. Compare results only on the same hardware and browser.

When visuals change, refresh affected screenshots with `npm run gallery -- northbound sunset traffic` using the relevant names, or `npm run gallery` for all. Commit gallery images and credited source assets. When packaging changes, verify street packs, missing-asset fallback, offline operation, both GLBs, KMZ, saved PNGs and credits. Leave build products untracked.

## Regenerate bridge lighting

The [manifest checks](scripts/daylight-manifest.mjs) disable stale bakes. Recheck both maps after changing the bridge, lighting, capture, sky, shader inputs or Three.js version. Both layouts use the 240 × 240 shaft map across all 148 vertical faces. The web viewer also uses the 56 × 864 daylight field. Keep the local Kloofendal sky installed. Capture requires float render targets, linear float filtering and textures at least 8,064 rows tall.

```sh
npx vite build --config scripts/probe.config.mjs
node scripts/visual-review.mjs daylight-review bake
```

Review the three passes, shaft map and hashes under `visual-review/daylight-review/`. To compare passes in a build with valid maps, run `npm run build` and `node scripts/visual-review.mjs daylight-review daylight`, then open the generated comparison page. For hardware capture serve the probe build with `npx vite preview --config scripts/probe.config.mjs` and set the matching review port. Switch back to the regular build for comparison.

Accept each reviewed output separately. The current field uses two extra bounces. The acceptance script checks the captured input and output hashes. Rebuild and repeat the desktop checks after acceptance.

```sh
node scripts/accept-daylight.mjs visual-review/daylight-review 2
node scripts/accept-daylight.mjs visual-review/daylight-review shafts
```

## Known limits at the start

- The first traffic playback can pause briefly while models load.
- Mapped night shadows disappear briefly when the eye is midway between two lamps.
- The southbound photo camera sits about 3.24 ft outside the modeled deck edge. Keep plan geometry fixed when investigating this.
- Software rendering is slow. No minimum GPU has been established.

## Phase log

Add the newest entry first. Summarize findings here so a new checkout can reproduce them even without local captures.

```md
### Phase N — Title · date · status
- Starting revision and changes made, including important files
- Views compared, capture commands, observations and decisions
- Hardware, browser, timings and size changes, or what remains unmeasured
- Checks passed, failures, unresolved risks and any deferred work
- Next concrete action and phase
```

### Planning — Ready for Phase 0

The starting point is the viewer at `cd93e40`. The initial review used the repository gallery, local source and Staubbach rendering code. No new visual benchmarks or scene changes were made. Begin with a fresh local build and export for Phase 0. Keep the baseline independent of any lighting experiment.

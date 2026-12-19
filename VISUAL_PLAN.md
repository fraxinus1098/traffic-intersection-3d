# Visual realism plan for SH 249 at Spring Cypress Road

**Phases 0–7 are complete.** Try **Tour → Cinematic tour** for the 30-second sequence. The [final review](#phase-log) covers the comparison, desktop measurements and local downloads. **Next up, if work continues,** measure cold tour and traffic playback on a second desktop. See the [recommended follow-up](#recommended-follow-up-after-phase-7). No further phase is active.

This is the shared record for the `visual-realism` branch. The starting viewer was commit `cd93e40`.

Our goal is a convincing view of this Harris County intersection from a driver's seat or a sidewalk. Someone comparing the TxDOT layouts should be able to attribute each difference to the project. Start with dry daylight. A good result should hold up when the camera moves, the divider slides and the traffic demo is off.

## Start a new chat

> Read AGENTS.md, README.md, PROJECT_BRIEF.md, SOURCE_DATA.md and VISUAL_PLAN.md. Check the branch and working tree. Follow the latest handoff in VISUAL_PLAN.md. When all planned phases are complete, use the requested follow-up to scope a new phase. Complete that phase only, run its checks, update the plan and handoff, then stop. Keep the work local.

1. Read the latest [handoff](#phase-log) and relevant sections of [ASSUMPTIONS.md](ASSUMPTIONS.md). Inspect the current code and tests before relying on the original baseline.
2. Mark one phase **Active**. If it spans chats, record the last verified step and the smallest remaining task. Preserve unrelated work.
3. Compare the result with the previous accepted phase at the same poses. Run the [checks](#desktop-review). Decide what to keep based on the images, motion, correctness and measured cost. A documented decision to drop an experiment can complete its phase.
4. Update **Next up**, the table and the log in this file. Record pending checks explicitly. Keep incomplete work Active or Blocked. Update source notes, assumptions, tests and affected gallery views with any changes. Leave enough information to resume without this conversation or ignored local files.

| Phase | Deliverable | Status |
|---|---|---|
| 0 | Reproducible desktop baseline | Complete |
| 1 | Daylight contact shadows, reflections and color | Complete |
| 2 | Concrete, markings and hardware finishes | Complete |
| 3 | Grass, embankments and tree depth | Complete |
| 4 | Roadside buildings, lots and distant approaches | Complete |
| 5 | Decision on real-time indirect light and quality settings | Complete |
| 6 | Optional environmental motion and traffic | Complete |
| 7 | Cinematic tour and final comparison | Complete |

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

For visual comparisons use **1480 × 860, device scale 1**, reset cameras, labels off, static traffic and identical lighting. Wait for optional packs. Capture both junctions, the 16-second walk and the WB stop and Channel pavement patches at 35% and 65% divider positions. For the bridge include EB stop and Opening at `?view=EB+stop&pose=-6,1.6,-6,-37,4,-9,1&labels=off`. Check the affected low sun, damp, Night, Changes, sheet and photo views.

After building, export before benchmarking. Use a fresh label per comparison. The [review runner](scripts/visual-review.mjs) writes to ignored `visual-review/` folders. Without a task it records benchmarks, frames and motion.

```sh
npm run export
node scripts/visual-review.mjs p0-base
node scripts/visual-review.mjs p0-base traffic
```

Other tasks include `bench`, `frames`, `motion`, `details`, `approach`, `terrain`, `lighting`, `indirect`, `presentation`, `cycle` and `cinematic`. Use `cinematic` to capture the six shots and their camera poses at half-second intervals, plus Replay and Exit. Use `indirect` with the local traffic models for daylight comparisons through turns, divider changes, resizing and two passing vehicles. The scripts default to Playwright Chromium. For hardware measurements serve the build with `npm run preview -- --host 127.0.0.1 --port 5188 --strictPort` and set `REVIEW_CHANNEL=chrome REVIEW_PORT=5188` when running the review or gallery script. Verify the reported renderer. Compare results only on the same hardware and browser.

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

### Phase 7 — Cinematic tour and final comparison · 2026-12-19 · Complete

Started at `bcc866e` on `visual-realism`. **Keep the optional 30-second sequence.** Choose **Tour → Cinematic tour** or open `?tour=cinematic` on the local preview. The existing seven stops, `?tour=1`, manual controls and dry daylight start remain available. [Camera moves](src/cinematic.ts) reuse the viewer's presets and the [Opening pose](#desktop-review). All [offsets](ASSUMPTIONS.md#navigation-and-motion-details) are illustrative.

#### Findings and decisions

The [Staubbach film notes](https://github.com/bhavani2-c/staubbach-falls/blob/main/film/README.md) suggested a short sequence with one subject per move. Cut between the aerial and street lenses. Keep a longer pause at the driver comparison. The bridge on the left and red frontage on the right give fixed references as the mast arms and crossing bars change.

| Time | Shot and review finding |
|---|---|
| 0–5 s | Overview moves west toward the southbound junction. Request the local street pack here after opt-in. The ordinary Overview still opens with generated finishes. |
| 5–13 s | Approach on Existing, covering 16 m in five seconds. Hold the **SB stop** preset from 10 s. |
| 13–16 s | Switch to Proposed at the same eye, heading, lens and daylight exposure. The uninterrupted three seconds on either side make the arm positions easy to compare. |
| 16–21 s | Start at Crosswalk. The camera moves along the bars toward the median with the yellow pad and pedestrian display in frame. |
| 21–26 s | Move under the bridge toward the exit. The first trial reached Opening only at the cut. Finish the move at 25 s and hold for one second to show the dark beam edges against the sky. |
| 26–30 s | Cut to Pole A at Night. A 12% zoom keeps the arrow, street sign, pedestrian hand and lamp in frame. Leave the last frame up for Replay or Exit. |

[Controls](src/main.tsx) offer Pause, Resume, Replay and Exit. Hiding the tab pauses playback. Reduced motion cuts between fixed views. Dragging, zooming or navigating gives the user control at the shot. Exit or Escape restores the starting camera, layout and lighting. The cinematic card replaces the map and shortcut list during playback. Keep traffic separate so the camera can move without actor loading, lane changes or a reset. Defer video export. The interactive and offline viewers already play the same sequence and allow a reviewer to take over at any point.

#### Reproduce the final review

Use the [Phase 0 setup](#reproduce-the-captures) with a fresh build and export. For this run the preview used port 5188. Run the following with native Windows Node and `REVIEW_CHANNEL=chrome REVIEW_PORT=5188`. Run the timing tasks separately from other browser work.

```sh
for task in cinematic frames motion bench traffic; do
  node scripts/visual-review.mjs p7-final "$task" || break
done
node scripts/gallery.mjs cinematic
```

The [cinematic task](scripts/visual-review.mjs) warms the packs at Channel, steps the clock at half-second intervals and saves 61 desktop frames, eye coordinates, quaternions and zoom, then captures Replay and Exit. The twelve poses at 10–15.5 s were identical. Repeating the task after the clock correction reproduced all 61 poses exactly. The largest RGB difference between runs was five levels out of 255. The [browser test](tests/preview.spec.ts) also compares the projection matrix across the cut, pauses mid-crossing, replays with reduced motion, restores a custom Low sun comparison at 35% and checks drag takeover. The new [gallery shot](docs/images/cinematic.jpg) shows Opening at 25 s.

**Cold start correction.** The stepped captures hid a first-use pause. On a fresh `?tour=cinematic` visit the Night caption appeared 30.8 s after the Overview caption, beyond the scheduled end of the zoom. The [clock](src/cinematic.ts) now excludes the synchronous setup and first draw at each cut. This preserves 30 s of shots, with extra wall time on a cold visit. A second fresh visit showed the complete zoom from 1× to 1.12× over 242 observed Night draws. The first street and night changes still paused. The second visit overlapped other verification, so use them as functional checks only.

To repeat, open the link in a fresh desktop browser, observe the six titles, check the held SB stop before and after the switch, then follow the lamp during the last four seconds. Check Replay, Escape and arrow-key takeover. Neither visit requested traffic models. The browser test also advances the clock by six seconds during the first Night draw to reproduce the stall.

#### Final visual comparison

- **Phase 0 to final.** Compare walk frame 020 for the shadow tight to the square pedestal, WB for the varied pours and joint edges, NB walk for the softened bank and broken soil edge, and Pole A for parked cars in front of the recessed doors. At SB, tree groups and low roofs now break up the pale gap beyond the signals. At Opening, the beam undersides stay distinct. The road patch used in Phase 1 went from 31.86 to 30.63 mean RGB on the 0–255 scale. Low sun still washes out some guide paint. The Phase 2 glare count went from 2,483 to 2,171 dry and 82 to 81 damp. Keep dry daylight for plan comparisons.
- **Phase 6 to final.** Reviewed 27 stills, 33 frames of the 16-second island walk and 13 WB pan frames. The 25 desktop stills matched within one RGB level. Changes, sheet 40 and both street-photo overlays matched exactly. The two model renders at photo resolution differed by at most two levels. No visible clipping on the island or moving seam in Compare. The WB and Channel patches from Phase 2 were identical across Existing, Proposed and both divider positions. No other gallery views needed replacement.
- **Repeatability.** Compare the centre 850 × 440 px at (330, 160) of cinematic frames 026, 050 and 052 against SB, Opening and Night in `frames`. Each matched within one RGB level. At frame 032, 103 pixels in the Crosswalk crop differed by more than one level, concentrated around distant equipment. Use the same camera history for fine detail checks. Replay returned to Overview and Exit returned to the starting Channel view within one level.

#### Desktop cost and downloads

Intel Core i7-9700K, GeForce GTX 1060 6 GB, ANGLE Direct3D 11, headless Chrome 159.0.8154.112 at 1480 × 860 and scale 1. The first `bench` process stopped after the cold loads. The timings below come from the complete repeat before the cinematic clock correction. These benchmark paths do not run the cinematic clock. Sizes and transfer use the final build. The three fresh Overview transfers matched. Phase 0 used the same desktop and an earlier Chrome patch. Times vary substantially across runs.

| Bytes | Phase 0 | Phase 6 | Phase 7 |
|---|---:|---:|---:|
| Fresh Overview transfer | 726,782 | 736,023 | 737,219 |
| Web build, index and all assets | 21,095,597 | 21,118,102 | 21,121,847 |
| Standalone HTML | 5,659,760 | 5,663,019 | 5,666,739 |

The other downloads are Existing GLB (15,556,256 bytes), Proposed GLB (18,091,304) and KMZ (108,445). The separate credits file is 9,112 bytes. The tour adds no runtime assets.

Median controls / detail across three fresh contexts were 1,413 / 1,463 ms for Overview and 1,416 / 2,011 ms for WB. Phase 0 measured 2,878 / 2,940 ms and 3,132 / 4,100 ms. In the complete benchmark the first WB load alone took 5,044 ms to show detail. All three WB visits loaded foliage and bridge daylight.

| Ten-second sample | Phase 0 median / p95 ms | Final samples | Final median / p95 ms | Final max ms |
|---|---:|---:|---:|---:|
| WB pan | 19.2 / 52.6 | 600 | 16.7 / 16.9 | 19.1 |
| WB divider | 17.4 / 46.2 | 600 | 16.7 / 16.8 | 17.7 |
| Island walk | 21.0 / 47.8 | 601 | 16.7 / 16.9 | 18.1 |
| WB demo | 22.4 / 49.3 | 585 | 16.6 / 17.3 | 225.7 |
| Opening demo | 21.5 / 54.7 | 599 | 16.7 / 17.2 | 50.3 |

Navigation clustered near the display refresh interval in this run. These are historical comparisons, with too much variation to infer a speedup. The timing samples exclude the first demo submission, which took 347 ms at WB and 80 ms at Opening.

The separate `traffic` run reused the loaded actors for the repeat. Times below are milliseconds.

| View | First draw, cold / repeat | Median interval | p95 interval | Longest interval |
|---|---:|---:|---:|---:|
| WB | 348.0 / 5.7 | 16.6 / 16.7 | 17.3 / 17.0 | 226.3 / 17.3 |
| Opening | 80.7 / 6.2 | 16.7 / 16.7 | 17.2 / 17.0 | 52.0 / 17.5 |

#### Verification and limitations

`npm run check`, `npm run build`, `npm run export` and `npm test -- --workers=2` passed. All 38 tests ran against native Chrome over a local Playwright connection, including movement, mobile coverage, credited PNGs, sharing and missing-pack fallbacks. Vite repeated its main chunk size warning. Both lighting manifests validated. No plan data, equipment, surface geometry, preset definitions or lightmaps changed, so a new PDF vector audit was unnecessary.

The [export check](scripts/export.mjs) opened the standalone HTML over `file://` with the network disabled, ran the generated traffic demo, opened a photo and sheet 40, stepped through the cinematic tour to Night and returned to the sheet. It checked both GLBs and the KMZ. The HTML keeps the shaft atlas and generated finishes, with simpler surroundings, shadows and actors. The web build retains generated fallbacks for missing street packs and the direct lighting path without floating-point targets.

The clock correction preserves viewing time but cannot remove shader compilation stalls. The street pack may arrive during a shot on a slow connection. The traffic example can still pause, and the night shadow can fade between lamps. At the southbound photo pose the modeled sky still occupies part of the photographed soffit. The alignment uncertainty remains. Keep plan positions fixed.

#### Recommended follow-up after Phase 7

This closes the eight planned phases. For a **new performance review**, start with the 30-second link on a second desktop with integrated graphics. Compare three cold starts and three replays at the same viewport, recording the street pack completion time, first SB and Night draws and longest frame around each cut. Try preparing the street and Night shaders during the opening only after opt-in, and check that the opening itself stays smooth. Repeat with the optional images unavailable. If a late pack visibly changes the two driver holds, test holding the opening until detail is ready with a bounded wait and the generated fallback. Keep manual takeover available during that wait.

Run `traffic` separately at WB and Opening on both machines. Distinguish the initial procedural draw from the first detailed vehicle and walker frames before revisiting the queue, a quality switch or moving traffic in the tour. Keep the current automatic detail until those measurements justify a change. No minimum GPU has been established.

### Phase 6 — Optional motion and traffic · 2026-12-19 · Complete

Started at `f52c45a` on `visual-realism`. Kept the 52-second Proposed example, routes, lamp schedule, three vehicle types and two walkers. The [demo](src/demonstration.ts) now leaves a clear lane for a low eye, and street foliage moves slightly during playback. No changes to recorded geometry, plans, preset poses or lighting.

#### Where the pause occurs

The old ten-second samples began **after** the click returned. The [review runner](scripts/visual-review.mjs) now also measures from the click event to the end of the first onscreen scene submission. This includes setup and the first draw of generated actors. It excludes display presentation. For the older Opening build, that draw was at the reset EB preset. The ten-second Opening samples use the shared bridge pose and a 25 s clock offset in both builds.

For diagnosis, use Resource Timing for the lazy module and glTF files. In a local profiling build, mark creation of the demo, return from the loader, start of each instance, entry to warm-up, submission and resolution of `compileAsync`, first mesh `onBeforeRender` and end of each draw. The following WB results are elapsed times from that run. Async ranges include other work and overlap. The profiling hooks are outside production.

- **Baseline.** First procedural draw took 408 ms. All four local model requests started at 481–483 ms and ended at 527–572 ms. The first decoded SUV returned at 1,020 ms. Instance preparation typically took under 1 ms. Rebuilding the backpack after parsing took another 76 ms. The first SUV shader submission took 25 ms and resolved about 290 ms later. Six detailed cars became ready together. Their first visible frame took 207 ms and the walker frame took 249 ms.
- **Keep staggered preparation.** [Fetch](src/trafficDetail.ts) each nearby file once. Its embedded resources let us postpone parsing. [Choose the nearest eligible actor](src/trafficModels.ts) each tick and let one instance at a time decode, prepare and compile while generated actors keep moving. Reuse the decoded source. Stop suspends the queue. For the trial, the first walker took 153 ms from starting decode to loader return, under 1 ms for rig setup after the bag and 260 ms from warm-up to readiness. Its first visible frame still took 263 ms. The first SUV then took 62 ms to draw. Later models can appear further into playback. Keep the route clock at the start during the initial procedural draw.
- **Drop separate texture uploads.** Initializing four textures per animation frame after shader warm-up spread the ten walker and twenty SUV uploads across several frames. The first walker frame still took 243 ms. The extra delay and second scheduling mechanism did little for the largest remaining hitch. No traffic assets load on a normal site visit.

#### Motion and review

- **Keep a light breeze during the demo.** [Leaf tips](src/foliage.ts) follow two waves of the same example clock. Anchor the stems, limit movement to 35 mm and leave the cached shadows alone. [Reduced motion](src/crossing.ts), overhead and generated trees stay still. No independent timer, texture, sound or additional control. Keep the sky fixed and the existing brake lamps. Additional traffic and sound would draw attention away from the crossings.
- **Reserve the camera lane.** The EB and SB driver eyes are only about 0.09 and 0.37 m from the respective example axes. The NB eye is 1.26 m away. Omit the affected vehicle run at these cameras so the eye never looks through a passing cabin. WB has about 2.56 m of lateral clearance and keeps its queue. [Thresholds and limitations](ASSUMPTIONS.md#traffic-detail) apply only to illustrative traffic. Free movement across a threshold can change which cars are visible. Short route endpoints and the walker reset remain visible from some angles.
- **Return to review.** [Traffic demo](src/main.tsx) preserves a custom street pose and labels the example duration. Explicit Stop restores the starting camera, travel mode, layout, divider and any sheet or photo. Choosing another preset or layout exits straight to that selection. The [camera bookmark](src/viewer.ts) preserves rotation directly. Reconstructing the eye with orbit controls in the first trial introduced a tiny rounding difference on the shared EB view.

#### Desktop evidence

Follow the [Phase 0 setup](#reproduce-the-captures) with the production preview and Windows Node. Use a separate label against the starting build for comparison. Run timing tasks separately from other browser work.

```sh
for task in traffic cycle indirect motion frames; do
  node scripts/visual-review.mjs p6-final "$task" || break
done
node scripts/gallery.mjs traffic
```

The original stepped capture advanced through the first vehicles before their detailed models were ready. The updated `cycle` waits at time zero for local models in range. Compare the 59 Crosswalk frames including quarter-second samples near the walker. The SUV and sedan pass at 5–8 s. The walker enters from the right at 35.5 s and clears the eye with the bag intact. At 41 s the vehicles wait behind the crossing. The endpoint JPEGs at 0 and 52 s differed by at most six levels. The full desktop PNG before playback and after Stop differed at just 13 pixels by one level on a 0–255 scale. No redraw in the following 500 ms. In `indirect`, the same two westbound cars passed the bridge eye from 28.5–31.5 s without intersecting it.

For the breeze use `?view=NB+stop&pose=38,1.6,-46,20,4,-61,1&labels=off`. Hold the demo at 0, 0.5, 1, 1.5, 2 and 52 s. The edges moved against the sky and the row stayed rooted. Enabling reduced motion at zero changed 2,924 of 1,087,800 canvas pixels by more than eight levels in at least one channel. The static before and after images matched within one level. At the four driver cameras, check EB and WB at 2 s, SB and NB at 18 s. All four sight lines stayed outside moving car interiors.

Reviewed 33 frames of the island walk, 13 WB pan frames and 27 stills including Night, Low sun and damp. The walk passed the island mast and pedestrian bases without clipping. WB and Channel patches matched exactly across both conditions and the 35% and 65% splits. Changes, both photo overlays and sheet 40 matched the Phase 5 captures exactly. A local preview run stopped during the stills. Repeated the full `frames` task and refreshed the [traffic gallery image](docs/images/traffic.jpg).

#### Desktop cost

Intel Core i7-9700K, GeForce GTX 1060 6 GB, ANGLE D3D11, headless Chrome 159.0.8154.112 at 1480 × 860, scale 1. Each row shows a ten-second sample in milliseconds. The repeat reuses the same page and models. The first WB run before instrumentation had a 451 ms maximum and a 61 ms repeat maximum. The table uses the updated runner against both builds.

| View | First draw, Phase 5 → 6 | Median interval | p95 interval | Longest interval |
|---|---:|---:|---:|---:|
| WB first | 468 → 463 | 18.2 → 39.3 | 47.9 → 123.6 | 328 → 369 |
| WB repeat | 19 → 6 | 17.3 → 41.5 | 44.1 → 121.1 | 80 → 200 |
| Opening first | 147 → 97 | 17.0 → 61.2 | 36.8 → 160.5 | 180 → 224 |
| Opening repeat | 49 → 7 | 16.5 → 17.8 | 22.8 → 96.6 | 30 → 163 |

**A first-play pause remains.** Staging separates the first draws, but the revised run had longer intervals, including on replay with no pending models. Timings varied considerably even within a build. Keep the queue for its bounded preparation work and ability to suspend it. These measurements do not establish a speedup.

To isolate drawing from loading and animation, serve the earlier build on port 5190 and this build on 5188. In two pages of one browser, hold WB at 0 s, wait for every actor within 54 m to switch to detail and suspend the animation callbacks. Alternate nine batches per build. After one untimed render and readback, time 12 main scene renders and one pixel readback per batch. Median time per render rose from **28.46 to 35.06 ms**. Ranges overlapped at 6.31–38.83 and 7.44–41.44 ms respectively. Each drew 310 calls and 1,439,674 triangles. This comparison excludes updates to moving shadows. Recheck sustained playback before using traffic during a moving tour shot.

Across the three fresh contexts per view from the load portion of `bench`, median controls / detail were 3,038 / 3,101 ms at Overview and 3,119 / 4,861 ms at WB. Overview transferred 736,023 bytes (+755). The full web build was 21,118,102 bytes (+1,852) and standalone HTML 5,663,019 bytes (+874). No new assets.

#### Verification

`npm run check`, `npm run build` and `npm run export` passed. Vite repeated the existing main chunk size warning. Both lighting manifests validated. The standalone HTML played and stopped the generated demo without networking. Both GLBs and the KMZ passed export checks. The only vertex movement added is illustrative foliage during playback. No plan placement, equipment or surface geometry changed.

All 37 tests passed across two runs of `npm test` with native Chrome over a local Playwright connection. The full two-worker run passed 36, including movement, automated mobile coverage and failed model loading. The [new test](tests/preview.spec.ts) initially supplied 35 as the URL divider, which the viewer correctly limited to 99%. Corrected the fixture to `divider=0.35` and reran that test successfully. It checks the shared eye and orientation, zoom, EB lane, breeze phase and reduced motion, Stop and the restored split. After Playwright, `python3 scripts/check.py --pdf` verified 12 arm tips and 34 heads. Reviewed the equipment and surface overlays for sheets 24–27, 38 and 40–41.

#### Phase 7 handoff

Start with the seven stops in [main.tsx](src/main.tsx) and camera transitions in [viewer.ts](src/viewer.ts). Keep the manual review and current guided tour available. Prototype a separate opt-in sequence from Overview to SB stop, hold one driver pose through the layout switch, then use Crosswalk, Opening and a night finish. Use the [Opening pose](#desktop-review) under the bridge. Check interruption, replay and reduced motion before adding traffic. If a shot needs the walker or passing cars, warm only after opt-in and cue the shot after the actors are ready. Avoid cutting across the demo reset or the camera lane threshold. Repeat the [baseline review](#desktop-review), refresh affected gallery images and verify all four downloads locally before deciding on video export.

### Phase 5 — Indirect light and quality settings · 2026-12-19 · Complete

Started at `23b2eae` on `visual-realism`. **Drop the half-resolution screen-space global illumination (SSGI) pass. Keep the current automatic street detail and fallbacks.** The trial darkened already shaded beams and curbs and broke the exact pavement match at Channel. The viewer, gallery, plan records, assets and downloads stay as in Phase 4.

#### Experiment and image comparisons

Rebuilt Phase 4 as the control. The saved [Phase 1](#phase-1--ground-objects-in-daylight--2026-12-17--complete) EB and Opening views already separated the beams from the exit. Phase 4 retained that lighting and changed the pavement and surroundings. The road sample at Opening averaged 31.86 in Phase 1 and 30.63 in Phase 4. The fresh Opening matched Phase 4 exactly. EB differed by at most one RGB level.

The local prototype captured each daylight street layout across the full field of view before applying the divider. It reused two 740 × 368 RGBA16F targets and one depth texture for the 1480 × 735 canvas. The shader reconstructed positions and normals from depth, gathered linear scene colour at 24 spiral offsets out to 4.8 m and rejected distant or offscreen samples. Four depth-weighted taps brought the result back to full resolution.

To avoid counting baked light twice, the shader replaced up to 42% of the indirect diffuse term according to sample coverage, after the [bridge field](src/daylight.glsl) and [shaft lighting](src/bounce.ts). Direct sun, glossy reflections and ACES exposure 0.98 stayed fixed. Each frame used only current samples. The trial added a scene draw and a gather pass per layout, with about 5.2 MiB of shared target storage at this size. The rejected shader and timing hooks remain outside the viewer.

These matched crops use 8-bit RGB. Positions are upper-left pixels. The first two rows use desktop screenshots. The others use the canvas alone.

| Image and crop | Phase 4 → trial mean | Visual finding |
|---|---:|---|
| Opening, beams at (360, 145), 560 × 160 | 39.86 → 37.35 | The lower edges darkened. The treatment added little separation between girders. |
| Opening, road at (350, 640), 600 × 90 | 30.63 → 30.60 | The exit and lane lines remained visible. Little light reached the road. |
| North lot, white car at (375, 272), 450 × 260 | 133.62 → 133.58 | The car stayed bright. Most differences were in the glass beside it. |
| North lot, entrance at (780, 230), 450 × 260 | 117.91 → 117.70 | Faint bands in the recessed panes were clearest in an amplified difference image. |
| Opening, SUV at 28.5 s, (670, 454), 450 × 260 | 41.86 → 41.38 | Small changes around the mirror and through the rear window. No persistent trail as the sedan followed. |

At EB stop and [NB walk](docs/images/northbound.jpg) the change concentrated under the deck. The exposed grass stayed similar. During turns and the island walk, the extra dark outlines were easier to see than any colour returning from adjacent surfaces. No clear improvement in moving reflections.

The [WB patch](tests/preview.spec.ts) matched exactly across layouts and both splits. In the 360 × 120 Channel sample from (560, 600), the trial changed **670 of 43,200 pixels** by up to two levels between layouts. The 35% split matched Proposed there and the 65% split matched Existing. Each side sampled its own island, so the nearby layout affected a shared surface without leaking through the divider. The accepted viewer keeps all four samples identical.

#### Desktop review

Follow the [Phase 0 setup](#reproduce-the-captures) with the web build and export on port 5188. Use a fresh label for each build.

```sh
for task in bench frames motion approach indirect; do
  node scripts/visual-review.mjs p5-base "$task" || break
done
```

The new [indirect task](scripts/visual-review.mjs) captures Opening and the north lot without the interface. Compare each layout with the matching side of the 32%, 55% and 65% splits across the car and entrance. Resize to 1279 × 801 and back, turn right four times by 0.065 rad and return. Inspect seven frames from 28.5 to 31.5 s with both westbound models loaded. The first resize capture sometimes kept the previous canvas bounds. The runner now waits for the drawing buffer width and counts only onscreen draws. Both builds returned within one level of the starting images after the resize and turn sequences.

The trial alone left a one-pixel strip of background at the far right at 32% and 55%. Three.js rounds scissor coordinates when set directly but floors them on return from a render target. The extra pass exposed the difference at fractional dividers. If testing another offscreen pass, restore the scissor explicitly and check both outer edges.

Also compared the 27 regular stills, 33 frames of the 16-second walk, 13 WB pan frames and seven Save PNG views. Changes, sheet 40, photos, Night, Low sun and damp retained their review paths. Changes, both photo overlays and sheet 40 matched exactly. With `EXT_color_buffer_float` suppressed, both builds skipped the filtered environment and local reflections, kept the shaft atlas and rendered Channel in Compare before and after resizing.

#### Cost and quality decision

Intel Core i7-9700K, GeForce GTX 1060 6 GB, ANGLE D3D11, headless Chrome 159.0.8154.112, 1480 × 860, scale 1. In one browser, rotate the order of three local builds across nine batches of 12 warm draws per view, traffic off. Use WebGL 2 disjoint timer queries around each batch and read back one pixel afterwards. These medians are GPU milliseconds per render, excluding readback, presentation and cold shader compilation. The fallback build used an empty optional image list in [crossing.ts](src/crossing.ts) with the shaft map still installed.

| View | Generated fallback | Phase 4 | SSGI trial |
|---|---:|---:|---:|
| Opening | 17.81 | 27.67 | 39.73 |
| EB stop | 22.15 | 17.46 | 31.66 |
| NB walk | 11.75 | 13.12 | 28.75 |
| WB stop | 12.55 | 15.62 | 20.79 |
| Channel | 23.59 | 27.91 | 40.81 |
| North lot | 8.17 | 14.00 | 26.16 |

Timing varied widely. An earlier run stopped after WB because the local timing script looked for “Channel” under its internal name. The table uses the complete repeat with “Turn lane”. In the first run, Phase 4 → trial medians were 1.82 → 3.13 ms at Opening, 1.38 → 2.84 at EB, 1.22 → 2.24 at NB walk and 1.01 → 1.97 at WB. The repeat even ranged from 4.01 to 49.63 ms within the Opening trial. Both runs showed higher medians with SSGI. The size of the penalty is uncertain.

**Defer Standard, High and Cinematic controls.** The generated fallback removes the scanned pavement, HDR sky, bridge volume and detailed planting. The lighter bridge opening and empty north lot make it a poor visual match for the web view. It saved time in five views but was slower at EB in the repeat. The accepted street packs still load on demand. The trial supplied no convincing Cinematic option. Keep layout and lighting independent of quality. Reconsider a lower-cost option if a slower desktop shows sustained frame drops during navigation. No minimum GPU or new default follows from this machine.

| Median of three fresh contexts | Control | SSGI trial |
|---|---:|---:|
| Overview controls / detail, ms | 1,444 / 1,493 | 1,451 / 1,506 |
| WB controls / detail, ms | 1,432 / 2,078 | 1,430 / 2,408 |
| Overview transfer, bytes | 735,268 | 736,473 |
| Web build, bytes | 21,116,250 | 21,119,917 |

The standalone HTML stayed at 5,662,145 bytes. Ten-second WB pan, divider and walk runs had 16.7 ms median intervals in both builds. First WB demo maxima were 255 ms in the control and 2,684 ms in the trial. Opening rose from 80 to 730 ms. The prototype installed receiver hooks on visible materials, which could trigger additional compilation after actor warm-up. Treat those stalls as first-use observations. They do not isolate the cost of the shader.

#### Verification

`npm run check`, `npm run build` and `npm run export` passed. Vite repeated its main chunk warning. Both lighting manifests validated. The offline HTML opened with networking disabled. Both GLBs and the KMZ passed export checks. Geometry and data did not change, so no PDF audit or gallery refresh was needed.

All 36 tests passed across two runs of `npm test` using native Chrome through a local Playwright connection, including movement, mobile coverage, shared views, credited PNGs and fallback paths. The first process received SIGTERM after 23 passes. The remaining 13 ran from `tests/preview.spec.ts:858` onwards. The interrupted trial capture also passed on repeat.

#### Phase 6 handoff

Start with `node scripts/visual-review.mjs p6-start traffic` on the accepted build. Repeat WB and Opening with the same cached actors and clock offsets. In [trafficModels.ts](src/trafficModels.ts) time the first request, decode, instance preparation and shader warm-up separately from the first visible draw in [viewer.ts](src/viewer.ts). Check for simultaneous requests as several cars come within 68 m. Try staggering preparation while the procedural models stay visible. Keep the initial page load free of traffic downloads.

Use `indirect` for the two passing vehicles and `cycle` for the whole illustrative 52-second example. Verify the static view returns when stopped and repeat the 16-second walk. Try one optional motion change at a time after resolving or measuring the pause. Keep the current daylight as the control.

### Phase 4 — Roadside buildings, lots and distant approaches · 2026-12-19 · Complete

Started at `98b0891` on `visual-realism`. Rebuilt Phase 3 for the control. At [Pole A](docs/images/proposed.jpg), the two lots were empty in the model. The southbound street photo shows parked vehicles between the storefronts and Spring Cypress. The northbound photo shows trees and roadside objects layered beyond the junction. The photos support that general character. The additions are [illustrative](ASSUMPTIONS.md#commercial-surroundings), shared by both layouts and independent of signal records.

#### Findings and decisions

- **Recess the doors within the existing shells.** [Context](src/context.ts) steps the glass back 2–3 ft at the ten existing entrances. [Facade details](src/facades.ts) add jambs, contrasting coping and canopy ribs. Service doors, vents and masonry bands divide the long wall on the left at [WB stop](docs/images/driver.jpg). In the first close view the recessed glass caught more sky than adjacent panes. The [storefront shader](src/storefronts.ts) now reduces light behind the wall plane under each canopy. The red entrance remains distinct in the last four seconds of the walk. Kept the two existing shell and glass batches, all 18 roof outlines and recorded heights.
- **Populate the two western lots selectively.** The first north lot close-up showed why the cars needed curved wheel openings. [Parked cars](src/parking.ts) now reuse the procedural body with five steps around each arch. A ten-sided tyre left a small gap above the pad. Twelve sides put a vertex at ground level. The 18 cars share one draw and the existing lot shadow mask. Five new shrub runs break up the rows. Both 46 ft driveway gaps stay open. No additional utility runs, inferred striping, moving traffic or external assets.
- **Keep distant trees below the signals.** The first tree cards reached the SB mast arm and looked flat against the NB branch models. The [revised skyline](src/skyline.ts) limits the new cutouts to 43 ft high and starts them at least 635 ft beyond the drawing edges. [Nearer trees](src/foliage.ts) use the branch atlas. Low roof groups interrupt the open horizon beside the storefronts. At EB the bridge still dominates and the new detail appears in small gaps between columns. The distant cards can look thin from the side. Keep these groups confined to street views.

#### Desktop review

Use the [Phase 0 setup](#reproduce-the-captures) with Node 22.17.0 in WSL and Windows Node 23.5.0 for native Chrome. Serve each production build on 5188 with `REVIEW_PORT=5188 REVIEW_CHANNEL=chrome`. Repeat the captures against `98b0891` with a separate label for the control.

```sh
node scripts/visual-review.mjs p4-accepted bench
node scripts/visual-review.mjs p4-accepted frames
node scripts/visual-review.mjs p4-accepted motion
node scripts/visual-review.mjs p4-accepted approach
node scripts/gallery.mjs overview existing proposed walk night driver channel northbound sunset traffic
```

Reviewed 27 stills, seven saved PNGs, 33 frames of the 16-second walk and 13 WB pan frames. The new context stayed behind the signals at all four driver presets. The [fresh Overview](docs/images/overview.jpg) and the return from street level retained their aerial blend. The loaded crowns and shell trim remain visible overhead. The additional planting, parking and distant silhouettes disappear with the street group.

The Phase 2 WB and Channel pavement samples matched exactly across both layouts and the 35% and 65% splits. Changes, sheet 40 and both photo overlays matched the control pixel for pixel. The larger WB glare sample from Phase 2 retained 2,171 bright pixels in dry Low sun and 81 in damp Low sun. The dark underpass, crossing bars and Night indications remained legible. The `approach` task exercises Save PNG. Compare `north-lot` for the two recessed doors and parked cars, `south-lot` for the red frontage and `compare-low` for shaded glass. Refreshed ten [gallery views](README.md).

#### Desktop cost

Intel Core i7-9700K, NVIDIA GeForce GTX 1060 6 GB, ANGLE D3D11, headless Chrome 159.0.8154.112 at 1480 × 860, scale 1. A preview server stopped during the first benchmark. These results use a complete repeat. Median controls / detail across three fresh contexts were 1,416 / 1,468 ms at Overview and 1,434 / 2,034 ms at WB. Initial Overview transfer was 735,268 bytes (+2,846 from the Phase 3 log). The web build was 21,116,250 bytes (+6,218). Standalone HTML was 5,662,145 bytes (+1,214).

For a paired comparison, serve the Phase 3 build on 5190 and this build on 5188. Open both in one browser with the street packs loaded and traffic off. As in Phase 3, alternate pages for nine batches at each pose. Time 12 warm renders and a one-pixel readback per batch, then divide by 12. The table shows the median. The ranges overlapped at every pose. The extra call in all five views draws the skyline. The parking batch also draws when the western lots are in view.

| View | Phase 3 → 4 ms per render | Draw calls | Triangles |
|---|---:|---:|---:|
| Channel | 1.78 → 1.77 | 126 → 127 | 759,951 → 779,813 |
| WB stop | 1.08 → 1.13 | 78 → 80 | 674,354 → 714,268 |
| Pole A | 1.30 → 1.33 | 74 → 76 | 671,112 → 711,026 |
| Crosswalk | 1.28 → 1.31 | 91 → 92 | 690,766 → 710,628 |
| NB walk | 1.13 → 1.15 | 69 → 70 | 553,310 → 564,436 |

| Ten-second sample | Frames | Median ms | p95 ms | Max ms |
|---|---:|---:|---:|---:|
| WB pan | 601 | 16.7 | 16.9 | 17.3 |
| WB divider | 601 | 16.7 | 16.8 | 17.3 |
| Island walk | 601 | 16.7 | 16.9 | 17.1 |
| WB demo | 570 | 16.7 | 17.2 | 310.3 |
| Opening demo | 591 | 16.7 | 17.2 | 64.2 |

The pan, divider and walk clustered around the display refresh period. The first demo still paused at WB. Historical Phase 3 timings differ even for the same build, so compare the paired runs within this session. This machine alone cannot establish a minimum GPU or a quality default.

#### Verification

`npm run check`, `npm run build` and `npm run export` passed. Vite repeated its main chunk size warning. Both lighting manifests validated with their existing maps. The standalone HTML opened with networking disabled. Both GLBs and the KMZ passed export checks.

All 36 tests passed with `npm test -- --workers=2` using native Chrome over a local Playwright connection, including movement and existing mobile coverage. The [approach test](tests/preview.spec.ts) checks the two occupied rows against the wheel stops, both driveway gaps, tyre contact, Compare and fallback without the branch atlas. A separate local check against the [approach sections](data/approaches.json) found the 35 roof components and 24 nearer trees clear of the road strips. Of 137 extra cutouts, 88 stand beyond the ends. The rest clear the unmarked pavement.

After Playwright, `python3 scripts/check.py --pdf` verified 12 arm tips and 34 head symbols. Reviewed the equipment and surface overlays for sheets 24–27, 38 and 40–41, including the ramps and pad centres at both crossings. Also checked the existing paint on sheet 39 and the equipment references on sheets 23, 28 and 67. No plan records, road limits, engineering geometry, cameras or lighting presets changed.

#### Phase 5 handoff

Use this build as the current control. Begin with [EB stop and Opening](#desktop-review) at fixed daylight exposure. Compare those with the [Phase 1 treatment](#phase-1--ground-objects-in-daylight--2026-12-17--complete) and a half-resolution indirect-light trial. In [daylight.glsl](src/daylight.glsl) the bridge field already replaces irradiance near the deck and shades shaft contacts. Mask or blend that contribution before judging a second bounce. Check the right bank at [NB walk](docs/images/northbound.jpg) and the white parked car and recessed glass in the north lot as exposed controls.

Turn the camera, move the divider across a bright car and dark doorway, resize the window and run the demo. Look for trails, clipped reflections and light crossing between layouts. Compare warm GPU times and fresh loads with the new pass off and on. Verify the direct path without floating-point targets, saved views, review overlays and offline exports. Drop the pass if the gain disappears in motion. Defer a quality selector until the alternatives show a useful visual and timing difference. Keep the initial demo pause for Phase 6.

### Phase 3 — Grass, embankments and tree depth · 2026-12-17 · Complete

Started at `1b18c04` on `visual-realism`. Used the Phase 2 production build and its accepted frames as the control. The northbound photo shows short grass between the curb and the roadside signs. The two photos do not establish the shape, planting or condition of each bank. The [new finishes](ASSUMPTIONS.md#roadside-detail) are illustrative and shared by both layouts.

#### Findings and decisions

- **Smooth only the outer banks.** At [NB walk](docs/images/northbound.jpg) the right slope had a sharp diagonal. Averaging the normals alone softened the line but left a change in texture scale. The [bank finish](src/embankments.ts) matches coincident slope vertices across the bridge and approach strips, accounts for opposite face winding and projects the grass tile in the same coordinates as the level turf. The vertical returns stay out of the average. [Crosswalk](docs/images/walk.jpg) retains a shaded face under the deck. The bank vertices and collision surfaces stayed fixed.
- **Keep the irregular soil edge and mowing tones.** The first broad stain looked like a continuous stripe. A narrower band with coverage varying by grass grain broke up the stripe. A second trial projected the flat turf boundary up a slope in the northbound tree row. [Roadside shading](src/roadsideLots.ts) now keeps the bank toe in the green channel and the turf outline in blue, separate from red lot shadows. Only level grass needs both edge signals. No new textures or requests.
- **Keep clusters of blades near the viewer.** [Verge planting](src/verge.ts) retains the 8,000 original tufts and scatters another 20,060 in groups along shared grass edges and near the four bank toes. The first single batch submitted 160,480 extra blade triangles at every street pose. Grouping by 16 m squares skips entire patches after their last blades shrink away over 10–27 m. The roots stay fixed. The slope itself uses texture detail.
- **Keep layered crowns.** [Foliage](src/foliage.ts) turns lower sprays down, shades the interior and lets the active sun through backlit tips. The NB tree row now has lighter outer leaves over darker branches. The 80 recorded crowns keep their centres, radii and heights. Illustrative groves and shrubs use four wider sprays per branch instead of five. Both densities stay fixed during navigation. The simplified banks still hide part of a few lower trunks. Keep the recorded positions.

#### Desktop review

Build and export as in [Phase 0](#reproduce-the-captures). Serve the accepted web build on port 5188. Use Windows Node 23.5.0 with `REVIEW_CHANNEL=chrome REVIEW_PORT=5188` and the WSL preview. To reproduce the control, run the current [review script](scripts/visual-review.mjs) against a build of `1b18c04` under a different label.

```sh
node scripts/visual-review.mjs p3-accepted frames
node scripts/visual-review.mjs p3-accepted terrain
node scripts/visual-review.mjs p3-accepted motion
node scripts/visual-review.mjs p3-accepted bench
node scripts/gallery.mjs existing proposed walk night driver channel northbound sunset traffic
```

The new `terrain` task adds seven stills. Check `toe` for the bank contact, `verge` for grass at the walk and `trees` for the northbound row. Go from there to Overview, return to NB walk and compare Low sun and Night. The returned dry crossing and overhead views were within one RGB code value of the same views in `frames`. Street planting disappears in Overview as intended. The loaded crowns and smooth bank normals remain. A fresh Overview and the standalone HTML retain the generated fallback.

Reviewed the 27 regular stills, the terrain views, all 33 island walk frames and 13 WB pan frames at 1480 × 860, scale 1. No floating roots, vegetation on the ramps or visible detail jumps during the walk. The WB and Channel samples from Phase 2 matched pixel for pixel across layouts and the 35% and 65% splits. The photo overlays and sheet 40 matched Phase 2 exactly. Changes showed the smoother bank with the equipment colours intact. Low sun and damp WB retained the broad highlight. Night left the pedestrian hand and yellow pads visible. Refreshed the nine affected street images.

#### Desktop cost

Intel Core i7-9700K, GeForce GTX 1060 6 GB, ANGLE D3D11 and headless Chrome 159.0.8154.59. Across three fresh contexts median controls / detail were 2,716 / 2,775 ms at Overview and 2,540 / 3,719 ms at WB. Initial transfer was 732,422 bytes (+1,710), web files 21,110,032 bytes (+4,423) and standalone HTML 5,660,931 bytes (byte-identical).

| Ten-second sample | Frames | Median ms | p95 ms | Max ms |
|---|---:|---:|---:|---:|
| WB pan | 349 | 25.8 | 47.4 | 69.0 |
| WB divider | 424 | 21.3 | 42.1 | 59.8 |
| Island walk | 406 | 24.4 | 46.3 | 79.5 |
| WB demo | 366 | 21.6 | 51.4 | 300.4 |
| Opening demo | 505 | 16.9 | 42.3 | 155.6 |

Frame intervals and load times were longer than in the historical Phase 2 run. For a comparison under the same conditions, I repeated the Phase 2 paired method with `1b18c04` on 5190 and this build on 5188. Alternate two pages in one browser with traffic off and street packs loaded. Take the median of nine batches per view, each timing 12 warm renders plus a one-pixel readback, divided by 12.

| View | Phase 2 → 3 ms per render | Draw calls | Triangles |
|---|---:|---:|---:|
| Channel | 17.12 → 14.96 | 125 → 126 | 840,949 → 759,951 |
| WB stop | 15.04 → 14.27 | 79 → 78 | 772,500 → 674,354 |
| Crosswalk | 17.11 → 16.59 | 92 → 91 | 783,788 → 690,766 |
| NB walk | 14.32 → 13.27 | 69 → 69 | 625,244 → 553,310 |

The patch culling and simpler illustrative crowns reduced submitted triangles at all four poses. Timing ranges overlapped at each pose. The paired runs exclude presentation and initial loading. The spread across runs precludes a speed claim or a quality default.

#### Verification

`npm run check`, `npm run build` and `npm run export` passed. Vite repeated its main chunk size warning. Both existing lighting manifests validated. The optional finish leaves the pinned bridge and capture inputs unchanged. The standalone viewer opened with networking disabled. Both GLBs and the KMZ passed the export checks.

All 36 tests passed across runs of `npm test` with native Chrome over local Playwright connections. The browser server stopped twice. The first run passed 24 tests with two workers. Two runs with one worker covered the remaining 12, restarting at the interrupted test each time. This included movement and automated mobile coverage. The new [browser test](tests/preview.spec.ts) checks continuous normals, the footprint of each in-plan tuft against the grass rings and near-patch visibility. The existing tests check all 80 crown envelopes and fallback without the branch atlas.

After Playwright, `python3 scripts/check.py --pdf` checked 12 arm tips and 34 head symbols. Reviewed the equipment and surface overlays for sheets 24–27 and 38–41, including both sets of ramps and pad centres. No plan records, engineering geometry, cameras or lighting presets changed.

#### Phase 4 handoff

Start with [Pole A](docs/images/proposed.jpg) and [WB stop](docs/images/driver.jpg). The long blank wall on the left and the open foreground in front of the right storefront read most clearly between the signs and the tree rows. Use the last four seconds of the island walk to check the red storefront at the southbound junction. Try recessed entrances and roof trim on the existing [shells](src/context.ts) first. Check the [glass and shade](src/storefronts.ts) at Low sun before adding parked vehicles to the two existing [lots](src/roadsideLots.ts). Keep driveway gaps, the turf mask and the new blade clearance check intact.

Then check the sparse gap between tree rows at NB stop and the low horizon beyond the lone storefront at SB stop. Try staggered background silhouettes along the [approaches](src/approaches.ts), using the two credited photos for general character. Recheck EB under the bridge, all four signal sight lines and both fresh and post-street Overview for aerial seams. Preserve the 18 footprints, recorded heights, road limits and attributions. Leave the first traffic pause for Phase 6.

### Phase 2 — Pavement and hardware finishes · 2026-12-17 · Complete

Started at `7d6b599` on `visual-realism`. Compared the accepted Phase 1 captures with fresh desktop renders. The generated tile repeated the same four pour tones even where the finer aggregate was convincing. The local photos show joints and uneven tone but cannot establish individual repair locations. All new wear is [illustrative](ASSUMPTIONS.md#crossing-materials).

#### Findings and decisions

- **Keep the existing scan.** The [street shader](src/crossing-concrete.glsl) uses unwrapped panel coordinates to vary tone and warmth beyond the repeating tile. At WB stop and both crossings, adjoining pours remain distinct between the bars and into the middle distance. The finish fades over 20–46 m. The finer scan still fades over 14–34 m. Another texture would add download cost without addressing the repeated pour pattern.
- **Keep narrow seals and sparse repairs.** The first trial made a conspicuous dark grid at Channel. Reduced the stain width and contrast, filtered the seal to the pixel footprint and broke up its edges with the existing aggregate. The cooler repair tones sit beside selected road joints. Deposits follow only the overlap of both layouts' curb masks. Paint roughness increases slightly along the example wheel paths. No additional relief, paint polygons or decals.
- **Keep the subtler zinc treatment.** The first version made the cabinet doors too mottled. Reduced the contrast of the second zinc sample by 28%. Inspect the pole at 8.5 s and pedestal at 10 s on the island walk. A short splash stain varies the foot of the concrete without extending the contact shadow. The [hardware shader](src/streetDetails.ts) uses one additional sample of the generated map on steel and one of the existing scan on low concrete. The [loader](src/crossing.ts) enables both with the optional concrete pack. No new textures, passes or asset requests.

#### Desktop comparisons

Use the [Phase 0 setup](#reproduce-the-captures) and a fresh production build and export. The updated [runner](scripts/visual-review.mjs) adds Channel in Existing and both split positions to `frames`, plus the cabinet close-up to `details`. The latter also checks the collar and both head types through Save PNG. Run in Windows Node with `REVIEW_CHANNEL=chrome` and `REVIEW_PORT=5188` against the WSL preview.

```sh
node scripts/visual-review.mjs p2-accepted bench
node scripts/visual-review.mjs p2-accepted frames
node scripts/visual-review.mjs p2-accepted motion
node scripts/visual-review.mjs p2-final details
node scripts/gallery.mjs existing proposed walk night driver channel northbound sunset traffic
```

Reviewed the hardware close-ups before the last road roughness adjustment. Reviewed 27 stills, 33 walk frames and 13 pan frames after it. Joints stayed fixed as the eye moved. The [WB foreground](docs/images/driver.jpg) (160 × 60 px from 620, 680) and [Channel below the island](docs/images/channel.jpg) (360 × 120 px from 560, 600) matched pixel for pixel across both conditions and both split positions. The first [Channel test](tests/preview.spec.ts) included six columns of the divider's CSS shadow at 65%. Centring the sample clear of the control kept the exact equality check. The ramp and pad change at the island without a second curb stain.

Both photo overlays, Changes and sheet 40 matched Phase 1 exactly. The dark road sample at Opening (600 × 90 from 350, 640) averaged 30.6 across RGB, down from 31.9 on the 0–255 scale. The beam edges and road markings remained visible.

For glare, count pixels with any RGB channel at least 250 in the WB road rectangle starting at (70, 585), 1,110 × 155 px. The first dry Low sun trial increased the count from 2,483 to 4,129. Narrowing the slab roughness range and biasing it slightly toward matte brought it to 2,171. Damp went from 82 to 81. The broad solar highlight can still wash out part of a dashed guide. Keep dry daylight for comparing markings.

#### Cost on the Phase 1 desktop

Intel Core i7-9700K, GeForce GTX 1060 6 GB, ANGLE D3D11, headless Chrome 159.0.8154.59 at 1480 × 860 and scale 1. The local preview stopped during earlier timing attempts. These results use a complete repeat after the tests finished. Median controls / detail across three fresh loads were 1,518 / 1,570 ms at Overview and 1,566 / 2,109 ms at WB. Overview transferred 730,712 bytes (+1,527). The full web build used 21,105,609 bytes (+3,893). Standalone HTML stayed at 5,660,931 bytes.

For a separate local comparison, serve the production build of `7d6b599` on port 5190 and the revised build on 5188. Use the runner's scene observation with both street packs loaded and traffic off. Alternate the two pages for nine batches per view, timing 12 warm renders and a one-pixel readback per batch. The median time per render went from 1.94 to 2.02 ms at Channel, 1.21 to 1.38 ms at WB, 1.50 to 1.43 ms at Crosswalk and 1.27 to 1.24 ms at NB walk. Draw calls and triangle counts matched at each pose. The timing ranges overlapped.

| Ten-second sample | Frames | Median ms | p95 ms | Max ms |
|---|---:|---:|---:|---:|
| WB pan | 601 | 16.7 | 17.7 | 19.2 |
| WB divider | 601 | 16.7 | 16.9 | 17.9 |
| Island walk | 601 | 16.7 | 17.8 | 19.0 |
| WB demo | 562 | 16.6 | 18.5 | 314.3 |
| Opening demo | 589 | 16.6 | 18.4 | 86.8 |

The first traffic pause remains for Phase 6. These samples do not establish a minimum GPU.

#### Verification

`npm run check`, `npm run build` and `npm run export` passed. Vite repeated its main chunk warning. Both lighting manifests validated without regeneration. The offline HTML opened with networking disabled. Both GLBs and the KMZ passed export checks. Without the optional concrete pack, the viewer keeps its generated finishes.

All 35 tests passed on native Chrome through a local Playwright connection, including movement, mobile coverage, the new Channel sample and the missing relief fallback. The process running `npm test -- --workers=2` received SIGTERM after 23 passes. Ran the remaining 12 from `tests/preview.spec.ts` starting at the island walk test with one worker. The follow-up `python3 scripts/check.py --pdf` checked 12 arm tips and 34 heads. Reviewed the equipment, markings, curb, ramp and pad overlays. No plan data, geometry, paint coverage or camera changes. Refreshed nine street images in the gallery.

#### Phase 3 handoff

Start with the right bank at [NB walk](docs/images/northbound.jpg). The diagonal across the slope and the straight green toe are especially clear beside the crossing. [Bridge construction](src/bridge.ts) uses flat-shaded faces with the grass map. Test smoother normals on the bank alone before adding colour variation. If changing that file, recheck both [lighting manifests](#regenerate-bridge-lighting). Keep the deck, abutment and collision profile fixed. Compare with Crosswalk and the island walk looking back toward the bridge.

Use the existing grass boundaries and [roadside planting](src/roadsideLots.ts) to confine soil and blade clusters to the verge. Check the new gutter samples and yellow pads before extending planting. Then test canopy depth on the NB approach, keeping the 80 recorded crowns. Include a street-to-Overview transition to catch abrupt detail changes.

### Phase 1 — Ground objects in daylight · 2026-12-17 · Complete

Started at `d33bd8e` on `visual-realism` and compared with the Phase 0 production captures. The clearest change is on the island walk at 8 and 10 seconds. The new shading follows the corners of the pedestrian bases and stays tight to the circular mast foot. No plan positions, dimensions, paint, camera poses or lighting presets changed.

#### Experiments and decisions

| Trial | Visual finding and decision | Cost on the review GPU |
|---|---|---|
| Short-range screen-space ambient occlusion | **Drop.** A separate full-frame depth render per layout and 16 spiral samples out to about 0.32 m picked up the cabinet plinth. It also traced the already shaded Channel curb, ramp edges and raised paint. It did little to correct the round shadows under square bases or improve tyre contact. | Channel 2.4 → 2.7 ms per draw, Pole A 1.8 → 2.1 ms. One extra depth render per visible layout plus ground shader reads. |
| Shaped equipment shadows | **Keep.** [Lighting](src/lighting.ts) measures distance to the modeled edge. [Roadside](src/roadside.ts) shares the slab sizes with the shader. A 0.28 m falloff replaces the broad patches. Each cabinet slab gets one shadow, including the shared hub. The backup shares the controller slab. | Still one instanced draw per layout. Two extra instances per layout, two floats per footprint, no screen buffer. Works in the standalone viewer. |
| Filtered surroundings | **Keep.** [Two cached cubes](src/streetReflections.ts) break up the blue sky return on galvanized poles and vehicle glazing. Strongest on the walk and the sides of passing vehicles, subtle on the Pole A arm and distant EB hardware. The [receiver](src/daylight.glsl) keeps the existing underside reflection and fades the local component near the bridge centre. | Channel 2.0 → 2.0 ms, Pole A 1.4 → 1.5 ms. Two 128² × 6 RGBA8 captures with mipmaps use about 1 MiB of colour storage plus depth. Twelve face renders once on first eligible use. |
| Warmer colour after ACES | **Drop.** Tested 5.5% more saturation, mild contrast and a warm RGB bias at fixed exposure. The shadowed road at Opening lost another 1–2 code values in blue and the sign whites warmed. Keep ACES at 0.98 in both daylight layouts. | Channel 2.4 → 2.5 ms, Pole A 1.8 → 1.7 ms. Within run variation. No additional render target. |

For each variant, time 12 warm draws and a one-pixel readback, then divide by 12. The table reports the median of seven batches for ambient occlusion and colour and nine for reflections. The order alternated between batches. Compare within a row only. These local experiments used the same camera for each pair. They exclude presentation and initial capture. The rejected variants and timing hooks were removed. In three fresh contexts the 12 cube face submissions took 14.3, 9.3 and 6.1 ms total on the CPU, excluding setup and GPU completion. Switching layouts, moving the divider, visiting NB walk and toggling Night reused the pair.

No screen-space pass ships. Both layouts see the same shared structures and tree envelopes. The cubes omit equipment and traffic. They approximate distance and can misplace reflections close to an object. The web viewer skips them in Changes, overhead, photos, Low sun and Night, or without the HDR sky, daylight field or float target support. The existing damp road cameras remain separate. See [shading assumptions](ASSUMPTIONS.md#bridge-daylight-volume).

#### Desktop evidence

Use the [Phase 0 setup](#reproduce-the-captures) with a fresh label. Build the probe first if regenerating the maps. For this run the probe preview used port 5189 and the production preview used 5188. With the matching `REVIEW_PORT` and `REVIEW_CHANNEL=chrome` in Windows Node, the review commands were as follows.

```sh
node scripts/visual-review.mjs p1-maps bake
# After checking and accepting pass 2 and shafts, rebuild and export in WSL.
node scripts/visual-review.mjs p1-final bench
node scripts/visual-review.mjs p1-final frames
node scripts/visual-review.mjs p1-final motion
node scripts/gallery.mjs overview existing proposed changes walk night plan driver channel northbound sunset traffic
```

Reviewed all 24 stills, 33 walk frames and 13 pan frames at the Phase 0 desktop settings. Compare walk frames 016 and 020 for the reduced spread. For a close cabinet check use `?view=EB+stop&pose=12,1.6,-13,7,1.1,-18,1&labels=off`. At [Pole A](docs/images/proposed.jpg) the legends remained readable. Red indication samples at Pole A and EB stop matched Phase 0. The 600 × 90 px road sample at (350, 640) in Opening also matched. No visible halo or moving seam appeared in Channel at 35% and 65%. The WB patch matched exactly across both layouts and both divider positions. The two photo overlays matched Phase 0 pixel for pixel. Changes, sheet 40 and Night retained legible equipment. Low sun and damp WB differences were confined to the band around the bases.

Same i7-9700K, GTX 1060 6 GB, ANGLE D3D11 and Chrome 159.0.8154.59 as Phase 0, 1480 × 860 at scale 1. Median controls / detail over three fresh loads were 1,445 / 1,501 ms for Overview and 1,473 / 2,043 ms for WB. Overview transferred 729,185 bytes (+2,403). The full web build occupied 21,101,716 bytes (+6,119) and the standalone HTML 5,660,931 bytes (+1,171). No added asset requests.

| Ten-second sample | Frames | Median ms | p95 ms | Max ms |
|---|---:|---:|---:|---:|
| WB pan | 601 | 16.7 | 17.1 | 17.7 |
| WB divider | 601 | 16.7 | 16.8 | 18.1 |
| Island walk | 601 | 16.7 | 17.2 | 18.2 |
| WB demo | 566 | 16.7 | 17.3 | 313.6 |
| Opening demo | 590 | 16.7 | 17.2 | 107.9 |

Frame intervals clustered around the display refresh period. Cold loads and the timing spread differed substantially from Phase 0. These runs cannot establish a speedup or a minimum GPU. The first traffic pause remains for Phase 6.

#### Verification and Phase 2 handoff

`npm run check`, `npm run build` and `npm run export` passed. Vite repeated its main chunk size warning. All 35 tests passed via native Chrome and a local Playwright connection, including movement, automated mobile coverage and two new tests for contact dimensions, reflection reuse and the no-float fallback. The process running `npm test -- --workers=1` received SIGTERM after 28 passes. A second run of the seven remaining tests passed. The follow-up `python3 scripts/check.py --pdf` verified 12 arm tips and 34 heads. Reviewed the generated equipment, curb, ramp and pad overlays. The shadow widths reuse the existing model dimensions and add no plan measurements.

Regenerated both maps because [lighting.ts](src/lighting.ts) is a pinned input. Reviewed all three passes and the shaft atlas. The two-bounce field and shaft PNGs matched the accepted SHA-256 hashes exactly. Only the input manifests changed. The offline network check, both GLBs and KMZ passed. The gallery now shows the accepted treatment. The unchanged street-photo screenshot retains its credits.

Start Phase 2 with WB stop and both crossings in dry daylight. The fine grain still gives way to broad uniform areas between bars. Try small deterministic differences between pours and narrow sealant along existing joints in [finishes.ts](src/finishes.ts) and [crossing-concrete.glsl](src/crossing-concrete.glsl). Check the same WB patch and the island through Compare before adding repairs. Keep the new contact edges as the control when testing zinc and foundation wear. Inspect Low sun and damp for glare before considering another scan. Keep wear illustrative and preserve paint, ramps, pads and curb geometry.

### Phase 0 — Desktop baseline · 2026-12-17 · Complete

The production baseline is `visual-realism` at `1cd4741`. Only this plan differed from viewer revision `cd93e40`. The renderer, plan data, lighting maps, tests and gallery remain unchanged. The updated [review runner](scripts/visual-review.mjs) now captures both WB layouts, the 35% and 65% splits, Existing at Pole A, both photo overlays, Opening, dry and damp Low sun, Changes and sheet 40. Use the updated runner with that baseline build to recreate these views.

#### Reproduce the captures

Build and export in WSL with Node 22.17.0 and Python 3.11.13 (pyproj 3.7.2). Serve locally and run the four tasks in order from a second WSL shell in the same checkout. Use a fresh label in place of `p0-base` for a new comparison. Windows Node 23.5.0 ran Playwright 1.66.0 against native Chrome. For other setups see [Desktop review](#desktop-review).

```sh
npm run check
npm run build
npm run export
wc -c dist/index.html dist/assets/*
npm run preview -- --host 127.0.0.1 --port 5188 --strictPort
```

```sh
export WSLENV="${WSLENV:+$WSLENV:}REVIEW_CHANNEL:REVIEW_PORT"
export REVIEW_CHANNEL=chrome REVIEW_PORT=5188
for task in bench traffic frames motion; do
  "/mnt/c/Program Files/nodejs/node.exe" scripts/visual-review.mjs p0-base "$task" || break
done
```

#### Hardware measurements

Intel Core i7-9700K at 3.60 GHz, NVIDIA GeForce GTX 1060 6 GB via ANGLE Direct3D 11, headless Chrome 159.0.8154.59, 1480 × 860 at scale 1. All timings below used the GPU. Each load used a fresh browser context in the same browser process against the local preview server. The first load of each view was the slowest.

| Cold load | Controls enabled, ms | Detail observed, ms | Median controls / detail, ms |
|---|---|---|---|
| Overview | 5,823 / 2,878 / 2,820 | 5,818 / 2,940 / 2,897 | 2,878 / 2,940 |
| WB stop | 4,630 / 2,759 / 3,132 | 8,309 / 3,724 / 4,100 | 3,132 / 4,100 |

Both clocks start at navigation. The runner observes the enabled buttons and a render with the shaft map and reflections independently. WB also waits for the sky and aggregate. All three WB samples showed foliage and bridge daylight. Overview transferred **726,782 bytes** each time by browser Resource Timing. The complete web build was **21,095,597 bytes** on disk for `index.html` and all 25 assets, including optional layers and traffic. The standalone `SH249.html` was **5,659,760 bytes**. The web total excludes separate downloads and credits.

Each motion run samples about ten seconds of intervals between animation callbacks that drew the scene. A split frame counts once. The walk timing covers only the first ten seconds. The separate `motion` capture steps through all 16 seconds at half-second intervals and saves 13 WB pan frames.

| Run | Samples | Median ms | p95 ms | Max ms |
|---|---:|---:|---:|---:|
| WB pan | 394 | 19.2 | 52.6 | 81.4 |
| WB divider | 461 | 17.4 | 46.2 | 76.3 |
| Island walk | 424 | 21.0 | 47.8 | 75.3 |
| WB demo | 368 | 22.4 | 49.3 | 353.5 |
| Opening demo | 350 | 21.5 | 54.7 | 119.7 |
| Traffic task, WB first / repeat | 445 / 574 | 17.5 / 16.7 | 45.8 / 24.5 | 279.0 / 65.4 |
| Traffic task, Opening first / repeat | 428 / 318 | 18.1 / 29.5 | 47.3 / 49.5 | 105.6 / 93.7 |

The paired runs reuse loaded actors at the same clock offset per view. Opening starts 25 s into the example. WB showed a pronounced first-play pause. Opening's repeat median was slower despite a smaller maximum. Repeat paired runs before attributing differences to a rendering change. One machine does not establish a minimum GPU or a quality default.

#### Visual findings

The review covered the [gallery](README.md), [both local photos](SOURCE_DATA.md#inputs) and all 70 frames in the ignored `visual-review/p0-base/` directory. The 24 PNGs include 22 full desktop views and two model renders at the calibrated 1920 × 960 photo size. The 33 walk and 13 pan frames show the 1480 × 735 canvas. Traffic stayed off throughout these captures.

| View | What stands out |
|---|---|
| [Channel](docs/images/channel.jpg) and walk at 8–10 s | The curb edge and mast foot already have dark bands. Soft patches extend past the square pedestal bases, especially on the left. |
| [Crosswalk](docs/images/walk.jpg) and [NB walk](docs/images/northbound.jpg) | Fine grain gives way to broad, even pavement between the crossing bars. At NB walk the bank on the right has a straight toe and a sharply divided green face. |
| [Pole A](docs/images/proposed.jpg) and [WB stop](docs/images/driver.jpg) | The arm has a smooth sky highlight with little local variation. Blank wall panels and the sparse frontage make the road feel unusually open in both layouts. |
| NB and SB stops | The NB tree rows frame a pale gap. At SB the isolated storefront and low horizon leave little depth beyond the signals. |
| EB stop and Opening | The beams are distinct against the exit. The shaded road at Opening is already very dark, with little margin for extra contact shading. |
| Existing at both photo poses | The southbound photo includes the soffit where the model shows sky. The known camera offset limits this comparison. The northbound photo has overlapping poles, wires and roadside objects along the right verge. Keep the plan geometry fixed. |

The 160 × 60 px WB patch starting at (620, 680) matched pixel for pixel across Existing, Proposed and both split positions. Preserve this check from [the browser suite](tests/preview.spec.ts). Low sun already produces a broad pavement highlight. Damp adds distinct reflections. Night retains the red indications, and Changes, sheet 40 and the photo overlays remain readable.

#### Verification

`npm run check`, `npm run build` and `npm run export` passed, including the network-disabled HTML check, both GLBs and the KMZ. Vite warned about the existing main chunk size. A second production build after the runner edits matched the original web files byte for byte.

All 33 tests passed with `npm test -- --workers=1` using native Chrome through a local Playwright connection, including movement and automated mobile coverage. After resolving a local connection issue, the full run stopped after 21 passes. The remaining 12 passed in a separate run. No test or viewer settings changed in the repository. No geometry changed, so the PDF audit was unnecessary.

#### Phase 1 handoff

Keep dry daylight and fixed exposure as the control. Start with short-range contact shading on Channel's pedestal feet and compare walk frames 016 and 020 against the existing mast and curb shadows. Check EB stop and Opening for loss of shadow detail and both divider positions for bleed before tuning strength. Test local reflections separately on Pole A, then assess color with the signal lenses and signs in view. Leave the traffic pause for Phase 6.

### Planning — Ready for Phase 0

The starting point is the viewer at `cd93e40`. The initial review used the repository gallery, local source and Staubbach rendering code. No new visual benchmarks or scene changes were made. Begin with a fresh local build and export for Phase 0. Keep the baseline independent of any lighting experiment.

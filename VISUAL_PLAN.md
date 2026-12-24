# Visual maintenance guide for SH 249 at Spring Cypress Road

**Phases 0–7 are complete.** The December 19, 2026 review covered both junctions, the [30-second cinematic tour](README.md#watch-the-30-second-tour) and the downloadable models. The December 21 access revision follows that review.

Use [Desktop review](#desktop-review) to check a change and [Regenerate bridge lighting](#regenerate-bridge-lighting) when a lighting input changes. The [project brief](PROJECT_BRIEF.md) explains the design goals. The full experiment log is available in Git at `2e764da` in `VISUAL_PLAN.md`.

## What to preserve

- Compare Existing and Proposed in dry daylight with the same camera, exposure, sky, bridge and surroundings. Keep Changes, labels, plans, photos, measurements and sight lines legible.
- Preserve four existing poles with 14 vehicle heads and six proposed poles with 20. Keep sheet references, plan feet and stable IDs scoped by condition and equipment type in `data/`. Three.js uses metres.
- Keep illustrative scenery separate from measurements, collision and visibility checks. Use the two existing street photos for context. Their alignment is approximate. Keep businesses generic and striping within plan coverage.
- Assemble the site in [site.ts](src/site.ts), render it in [viewer.ts](src/viewer.ts) and handle controls in [main.tsx](src/main.tsx). Keep specialist work in focused modules.
- Load runtime assets locally. Preserve the fast initial view, optional street detail and generated fallbacks. Keep the standalone HTML usable without a network connection.
- Record sources, processing and credits in [SOURCE_DATA.md](SOURCE_DATA.md). Document illustrative decisions in [ASSUMPTIONS.md](ASSUMPTIONS.md). Update this guide and the affected gallery images when visual changes land.

## What changed

The baseline viewer was `cd93e40`. The [Staubbach Falls rendering notes](https://github.com/bhavani2-c/staubbach-falls/blob/main/docs/staubbach.md#rendering-notes) and [film notes](https://github.com/bhavani2-c/staubbach-falls/blob/main/film/README.md) informed the lighting experiments and camera composition.

| Phase | Result | Where to check |
|---|---|---|
| 0 · Baseline | Recorded fixed desktop views, motion, load times and sizes for comparison. | [Review runner](scripts/visual-review.mjs) |
| 1 · Daylight | Contact shadows follow equipment bases. Two cached views of the surroundings supply street reflections. | [Channel](docs/images/channel.jpg) and [Pole A](docs/images/proposed.jpg) |
| 2 · Surfaces | Concrete pours, sealed joints, galvanized hardware and foundations vary at street scale. Paint and curb geometry stayed fixed. | [WB stop](docs/images/driver.jpg) and [Crosswalk](docs/images/walk.jpg) |
| 3 · Vegetation | Smoother bank shading, irregular soil edges, nearby grass and layered foliage retain the 80 recorded tree crowns. | [NB walk](docs/images/northbound.jpg) |
| 4 · Roadside | Recessed entrances, 18 parked cars, shrubs and distant roofs add depth. Both layouts share the same surroundings. | [Pole A](docs/images/proposed.jpg) and the southbound approach |
| 5 · Indirect light | Retained baked lighting and automatic detail. Screen-space lighting darkened beams and broke the pavement match in Compare. | [Bridge daylight](ASSUMPTIONS.md#bridge-daylight-volume) |
| 6 · Traffic | Nearby actors load in stages. Vehicles leave room for the driver camera. Leaf tips move during the example. Stop restores the starting view. | [Traffic demo](docs/images/traffic.jpg) and [traffic assumptions](ASSUMPTIONS.md#traffic-detail) |
| 7 · Presentation | Six cinematic shots include a matched driver comparison, manual takeover, replay and reduced motion. | [Tour code](src/cinematic.ts) and [bridge shot](docs/images/cinematic.jpg) |

## Road and driveway review · December 21, 2026

Use **More → Aerial view** with Existing and labels off. Press and hold the USDA aerial button with the pointer, Space or Enter. The photo uses the original registration at the same zoom and angle. Release to see the model. Start from the preset for plan north up. The photo and project plans represent different dates.

1. Check the opening in the west median opposite the southern parking aisle. Follow the next driveway east into the angled lot. Look for turf or a curb closing the entrance in either layout.
2. Check both frontage roads at the north and south ends of the study. The road edges should continue through the sheet limits. Follow the two driveways on the north side of the east bend and both outer entrances farther east.
3. Compare the returns in Site plan with sheets 38–41. Rebuild with `python3 scripts/curbs.py` after editing [the lot boundaries](data/access.json). Run `npm run check` for the seven openings and four connections beyond the study. See the [placement assumptions](ASSUMPTIONS.md#commercial-surroundings).
4. Check [Aerial view](docs/images/aerial.jpg), [Overview](docs/images/overview.jpg), both crosswalks and the westbound stop. Keep parked vehicles, lot shading and the aerial reference separate from the signal comparison.

## Parked vehicles · December 23, 2026

[Environmental Phase 1](docs/TRIPO_PLAN.md#phase-1-rollout) covers all 92 occupied spaces in the four lots. The 18 cars in the original roadside review predate the December 21 access revision. The [source notes](SOURCE_DATA.md#commercial-surroundings) cover regeneration. Local comparisons live in `visual-review/parking-fleet/`. Earlier trials in `visual-review/tripo/` and `visual-review/tripo/phase1/` cover the van and two-space pilot.

1. Open [Pole A](docs/images/proposed.jpg) with traffic off. Compare both layouts, low sun and night. Look west on the southbound approach, then check the end of the cinematic tour. Look for changes in wheel contact, missing door panels or body paint on the glass and tires.
2. For a repeatable street view, append `?view=Pole+A&labels=off&pose=` and one of the values below to the local viewer URL. Coordinates give eye and target in Three.js metres followed by zoom. Inspect the empty spaces between the two original pilot cars in the northwest. The approximate right-of-way line on sheets 38 and 40 crosses illustrative space 3 in `nw-bend`.
3. Return to Overview or Aerial and then to the same lot. Check that cars stay in place and the browser reuses both models. Block one parking glTF and reload to verify the generated cars remain in its spaces. Run `npm run test:parking` for all four lots.

| View | Pose |
| --- | --- |
| Northwest curb | `-100,1.58,-11,-106.5,1.04,-22.77,1` |
| Southwest rows | `-146,1.58,-1,-146,1.1,52,1` |
| Northeast | `102,1.6,-37,130,1,-46,1` |
| Southeast | `112,1.6,32,155,1,39,1` |

## Roadside utilities · December 23, 2026

[Environmental Phase 2](docs/TRIPO_PLAN.md#phase-2-roadside-utilities) follows nine labeled power poles including two transformer poles. Check [Channel](docs/images/channel.jpg), [Crosswalk](docs/images/walk.jpg) and [WB stop](docs/images/driver.jpg). Switch between Existing, Proposed and Compare. Only the condition-specific equipment should change. Look for loose wires, blocked signals and any trace of the retired green ground cabinet. Check low sun and night, then follow the **Walk to island** turn at 8–10 seconds.

For close inspection append `?view=Crosswalk&labels=off&pose=` and a pose below to the local URL. Use `NB+walk` for the east side and `Channel` for the controller. The local [comparison](docs/TRIPO_PLAN.md#phase-2-roadside-utilities) covers the walk every two seconds and ten tour frames.

| Detail | Pose in metres and zoom |
| --- | --- |
| Southbound transformer | `-65,1.7,18,-68.37,8,24.27,1` |
| Northbound transformer | `65,1.7,-29.8,60.27,8,-34.43,1` |
| Northbound wire route | `99,1.7,-16,80,7,-25,1` |
| Proposed service | `60,1.7,-29,59.65,1.6,-32.52,1` |
| Existing meter, add `&layout=existing` | `62,1.7,-27,61.89,1.6,-30.04,1` |
| Controller and battery | `10,1.7,-14.8,7.5,1.37,-18.2,1` |

See the [plan references](SOURCE_DATA.md#roadside-utilities) and [placement assumptions](ASSUMPTIONS.md#roadside-detail).

## Commercial surroundings · December 23, 2026

[Environmental Phase 3](docs/TRIPO_PLAN.md#phase-3-commercial-surroundings) adds a sloping metal cap to the southwest café canopy. From [Crosswalk](docs/images/walk.jpg) look right of the far pedestrian signal. The seams should run down toward the windows, with the doorway clear below. Check Existing, Proposed and Compare, then low sun and night. At [Channel](docs/images/channel.jpg) only the left end of the canopy enters the frame.

Follow the southbound approach at 5–10 s, the layout change at 13 s and the west crossing at 16–21 s. The canopy should stay behind the poles and signals. For an end view use `?view=Crosswalk&labels=off&pose=-47,1.62,37,-62,2.4,49,1`. Check that the seams meet the metal edge without flicker. The [design assumptions](ASSUMPTIONS.md#commercial-surroundings) apply to both layouts. Matched desktop captures are in `visual-review/commercial/` on the review machine.

## Landscaping · December 23, 2026

For the [environmental Phase 4 trial](docs/TRIPO_PLAN.md#phase-4-landscaping), open [NB walk](docs/images/northbound.jpg) in dry daylight with labels and traffic off. Look just left of the grey sign on the right bank. Follow the seven shrubs for 5 m toward the crossing. The gaps and stepped outline should hold as the sign moves toward the right edge. Check Existing, Proposed and Compare, then low sun and night. At NB stop check the signals in both layouts.

For the branch edges use `?view=NB+walk&labels=off&pose=68,1.7,42,62,1,47,1`. Change the eye to `68,9,42` for the shadows. The [street tests](tests/preview.spec.ts) check the full shrub radii against shared turf, atlas reuse and fallback. Matched desktop captures are in `visual-review/landscaping/` on the review machine.

## Traffic and pedestrians · December 23, 2026

For [environmental Phase 5](docs/TRIPO_PLAN.md#phase-5-traffic-and-pedestrians), start **Tools → Traffic demo** from [WB stop](docs/images/driver.jpg) with Compare at 35%. The demo switches to Proposed. At 2–4 s the nearer red SUV pulls away with a grey roof box. The southbound SUV should have bare rails. At night check the rear running lights as the SUV pulls away. Use **Stop demo** to verify the camera and divider return.

At [Crosswalk](docs/images/walk.jpg) check the two bars below the box at 5–6 s. The view through the side window should show an empty seat. Keep all vehicle cabins unoccupied. Check the moving shadow, wheels and the [walking phase](docs/images/traffic.jpg) at 32–49 s. Repeat in low sun and night. The box appears with the nearby detailed vehicle. The generated version stays available if the SUV fails to load.

At **Pedestrian** (Crosswalk), watch the backpack walker start at 32 s. The walker in the rust hooded jacket starts on the left at 33.25 s. They pass either side of the camera. At 38–43 s check the arm swing, shoe contacts, backpack and hood. Both stop on the far side by 49 s. The loop resets at 52 s. Repeat at **East crossing** (NB walk) to check that the east walker still wears blue and crosses alone. The web version adds clothing and hand detail as each nearby model loads. The offline version uses simpler shapes.

See the [vehicle assumptions](ASSUMPTIONS.md#traffic-detail). Run `npm test -- tests/motion.spec.ts` for wheel and shoe contact, walker spacing, independent poses and lamps, then `npm test -- --grep "roof box|traffic loads|traffic leaves"` for placement, camera clearance, fallback and Stop.

## Desktop review

Follow the [developer setup](README.md#for-developers) and [choose checks by change](README.md#choosing-checks). Keep visual review on desktop. For a local material or vehicle trial, compare the affected views. Run `npm run test:parking` when parking behavior changes. Use `npm run export` after packaging changes.

If plan geometry changes, run `python3 scripts/check.py --pdf` with PyMuPDF. When also running Playwright, run the PDF check last because Playwright clears `test-results/`. Compare signals on sheets 24–27, surfaces on 38–41 and equipment on 23, 28 and 67. Inspect curb outlines, ramp runs and pad centres at both crossings. Update tests for deliberate data revisions. See the [vector audit](SOURCE_DATA.md#signal-and-surface-vector-audit).

### Capture a comparison

Use the production build and a fresh label for each revision. The [runner](scripts/visual-review.mjs) starts a local preview and writes captures and measurements to the ignored `visual-review/<label>/` directory. Run timing tasks separately from other browser work.

```sh
for task in bench traffic frames motion cinematic; do
  node scripts/visual-review.mjs review-01 "$task" || break
done
```

The default browser is Playwright Chromium. To use an installed Chrome and a separate server, run `npm run preview -- --host 127.0.0.1 --port 5188 --strictPort` in one terminal. Set `REVIEW_CHANNEL=chrome` and `REVIEW_PORT=5188` in the terminal running the review or gallery scripts. Verify the reported GPU and browser before comparing timings.

| Task | What to inspect |
|---|---|
| `bench` | Three fresh loads each at Overview and WB stop, then pan, divider, walk and demo frame intervals |
| `traffic` | First draw and repeat at WB stop and the bridge opening with loaded actors |
| `frames` | Both junctions and layouts, split positions, low sun, damp, night, Changes, sheet 40 and both photo overlays |
| `motion` | The full 16-second island walk at half-second intervals and 13 WB pan frames |
| `cinematic` | 61 frames with camera poses at half-second intervals, followed by Replay and Exit |
| `details`, `approach`, `terrain` | Equipment close-ups, roadside depth, banks and planting |
| `lighting`, `indirect`, `presentation`, `cycle` | Bridge lighting, moving reflections, lighting presets and the illustrative traffic cycle |

### Check the views

1. Use **1480 × 860 at device scale 1**. Reset cameras, hide labels, turn traffic off and wait for optional assets. Keep lighting identical across the comparison.
2. At WB stop and Channel, compare shared pavement in Existing, Proposed and Compare with the divider at 35% and 65%. The [browser tests](tests/preview.spec.ts) check exact matches away from the divider shadow.
3. Follow the island walk at 8–10 seconds. Look for shadows that extend beyond the pedestal bases, moving joints or planting over yellow pads. Check the right bank at NB walk and the lane markings in low sun.
4. Check EB stop and the bridge opening at `?view=EB+stop&pose=-6,1.6,-6,-37,4,-9,1&labels=off`. Keep the beam edges visible against the exit. Inspect both street-photo overlays and the original sheet at the same poses.
5. Start **Tools → Traffic demo**. Check the driver's lane, pedestrian crossings and the return to the original camera, layout and divider on Stop. The example uses an illustrative 52-second cycle on Proposed.
6. Open `?tour=cinematic` in a fresh browser as well as running the stepped capture. The capture preloads street detail and can miss pauses on a first visit. Check Pause, Replay, Escape, manual takeover and reduced motion. The seven-stop walkthrough remains available at `?tour=1`.

| Tour time | Expected shot |
|---|---|
| 0–5 s | Overview moves toward the southbound junction while street detail loads. |
| 5–13 s | Approach on Existing, then hold the southbound stop from 10 s. |
| 13–16 s | Switch to Proposed at the same eye, heading, lens and exposure. |
| 16–21 s | Move from Crosswalk toward the median. |
| 21–26 s | Reach the bridge opening at 25 s and hold for one second. |
| 26–30 s | Zoom in on Pole A at night. Keep the final shot available for Replay or Exit. |

### Gallery and downloads

Run `npm run gallery -- northbound sunset traffic` with the affected names, or `npm run gallery` for all 15 images. Review the [README gallery](README.md) and retain the street-photo attribution. Commit the selected images and any credited runtime assets. Keep builds, downloaded originals, raw LiDAR and review captures out of Git.

After packaging changes, check missing street assets, the fallback without floating-point render targets, Save PNG and credits. The [export script](scripts/export.mjs) opens the standalone HTML over `file://` with networking disabled and exercises traffic, a photo, sheet 40 and the cinematic tour through Night. It also checks both static GLBs. The [KMZ exporter](scripts/earth.py) verifies ten pole locations and the pavement polygon count.

## Regenerate bridge lighting

The [manifest checks](scripts/daylight-manifest.mjs) disable stale maps. Recheck both maps after changes to the bridge, lighting, capture code, sky, shader inputs or Three.js version.

Both layouts use a 240 × 240 shaft map across 148 vertical faces. The web viewer also uses a 56 × 864 daylight field. Capture needs the local [Kloofendal sky](SOURCE_DATA.md#crossing-textures), floating-point render targets, linear float filtering and support for textures at least 8,064 rows tall.

1. Build the capture tools and generate three daylight passes and the shaft map. Use a fresh review directory.

   ```sh
   npx vite build --config scripts/probe.config.mjs
   node scripts/visual-review.mjs daylight-review bake
   ```

   For hardware capture with a separate server, use `npx vite preview --config scripts/probe.config.mjs` and set the matching review port. Switch back to the regular preview for comparison.

2. Inspect the PNGs and hashes in `visual-review/daylight-review/`. With valid maps in the regular build, run the following to compare passes, then open `visual-review/daylight-review/index.html`.

   ```sh
   npm run build
   node scripts/visual-review.mjs daylight-review daylight
   ```

3. Accept each reviewed output separately. The current field uses two extra bounces. The [acceptance script](scripts/accept-daylight.mjs) verifies both the input and output hashes before updating the maps and manifests.

   ```sh
   node scripts/accept-daylight.mjs visual-review/daylight-review 2
   node scripts/accept-daylight.mjs visual-review/daylight-review shafts
   ```

4. Rebuild and repeat the [desktop review](#desktop-review). Check the bridge in both layouts and the standalone viewer.

## December 19 desktop measurements

The December 19, 2026 review used an Intel Core i7-9700K and NVIDIA GeForce GTX 1060 6 GB with ANGLE Direct3D 11, headless Chrome 159.0.8154.112 and a local production preview at 1480 × 860. These measurements describe one desktop. They do not establish a minimum GPU.

| Size in bytes | Baseline | Final |
|---|---:|---:|
| Fresh Overview transfer | 726,782 | 737,219 |
| Web build with all optional assets | 21,095,597 | 21,121,847 |
| Standalone HTML | 5,659,760 | 5,666,739 |

The web total counts `index.html` and its assets. Separate downloads include Existing GLB (15,556,256 bytes), Proposed GLB (18,091,304), KMZ (108,445) and credits (9,112). See [Downloads](README.md#downloads) for the differences between editions.

The complete benchmark preceded the final cinematic clock adjustment. Its tests do not use the tour clock. Sizes and transfer reflect the final build. Across three fresh loads, median times to controls and detail were 1,413 and 1,463 ms at Overview and 1,416 and 2,011 ms at WB stop. The first WB load took 5,044 ms to show detail.

| Ten-second sample | Median interval (ms) | 95th percentile (ms) | Longest interval (ms) |
|---|---:|---:|---:|
| WB pan | 16.7 | 16.9 | 19.1 |
| WB divider | 16.7 | 16.8 | 19.1 |
| Island walk | 16.7 | 16.9 | 18.1 |
| WB traffic | 16.6 | 17.3 | 225.7 |
| Bridge opening traffic | 16.7 | 17.2 | 50.3 |

These intervals exclude the first demo draw. In the separate traffic test, the first draw took 348 ms at WB and 80.7 ms at the bridge opening. Replaying with loaded actors reduced those times to 5.7 and 6.2 ms.

## Known limits and follow-up

- First use of street and night shaders can pause playback. The tour preserves 30 seconds of viewing time, so a cold visit can take longer. Street detail may arrive during a shot.
- Traffic can pause as models first appear. A free-moving camera may reveal the ends of the short routes or the walker reset.
- Night shadows can fade between lamps. Low sun can obscure dashed guides. Use dry daylight for plan comparisons.
- The southbound photo camera falls about 3.24 ft outside the modeled deck edge. Part of the photographed soffit appears as sky in the model. Preserve plan positions when investigating the alignment.
- For a future performance review, compare three cold visits and three replays on a second desktop with integrated graphics. Record street asset completion, the first southbound and night draws and the longest interval at each cut. Repeat without optional images and measure traffic separately before changing loading or quality settings.

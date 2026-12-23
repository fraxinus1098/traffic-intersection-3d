# SH 249 environmental realism plan

**Handoff · 23 December 2026 · branch `tripo-environment-plan` · baseline `1c7aef1`**

**Phase 0 is ready for review.** The local trial compares one parked SUV with the traffic pickup and one Tripo Free van. The published viewer remains unchanged. See the [experiment log](#experiment-log) for measurements. Construction staging is out of scope.

## Start the next session

Review `visual-review/tripo/comparison.png` and open `visual-review/tripo/index.html` on the trial machine. The local page has a draggable comparison and full-resolution captures. These files are intentionally ignored. Wait for review before starting Phase 1 or submitting another generation.

## Free plan and first month's budget

Checked 23 December 2026. Recheck the account's remaining credits, storage and downloads in Studio when starting. MCP cannot report the balance or enforce a spending cap.

- [Free plan](https://www.tripo3d.ai/help/billing/free-plan-features-and-trial-information) gives 200 credits per month, one active job, storage for 10 models, one day of edit history and up to 15 H2.5 downloads per month. Select H2.5 explicitly. Newer models may be previewable without being downloadable.
- [Studio MCP](https://www.tripo3d.ai/blog/tripo-studio-mcp) shares Studio credits. Web trials and free retries do not carry over. Submit one job at a time and recover interrupted submissions by their original key before retrying.
- [Pricing reference](https://www.tripo3d.ai/product-doc/studio/getting-started/pricing-credits) lists 15 credits for H2.5 base geometry. [Tripo's text example](https://www.tripo3d.ai/blog/free-ai-stl-export-tripo-free-plan) quotes 20 for a standard H2.5 text request. The installed MCP skill's credit rules estimate another 10 for standard 2K texture and 5 for PBR when applicable. Verify the selected options in Studio. These are estimates, and the actual MCP charge may differ.

| Scenario with a full 200 credits | Estimated credits per attempt | Whole attempts by credits alone |
| --- | ---: | ---: |
| Base geometry at the listed rate | 15 | 13 |
| Standard text at the example rate | 20 | 10 |
| Text with 2K texture if charged separately | 30 | 6 |
| Same with PBR if charged separately | 35 | 5 |

Plan for **three distinct textured tests** at roughly 30 each, then at most two targeted revisions at the same estimate. That uses about 150 and leaves 50 for price variation or a fourth category. Recalculate from actual charges after each job. These are attempts, with no guarantee of usable output. Skip paid processing, part splitting, rigging and multiview in the pilot. A rejected model is useful evidence.

**Distribution matters.** Tripo describes Free outputs as public and noncommercial. Use generic text prompts without uploading site photos or plans. Keep experiments in ignored `visual-review/tripo/` and save exports promptly while links work. Before committing any derivative, confirm the license at creation covers the intended public viewer, downloadable assets, redistribution and forks. Record terms separately from the project's MIT license. If rights are unclear, use our existing licensed assets or procedural geometry for release. Check rights again before generating on a paid tier.

## Phase 0 · Establish the comparison and test one export

1. Review [Pole A](images/proposed.jpg) and [Crosswalk](images/traffic.jpg). Capture fresh daylight views at 1480 × 860 with labels and traffic off. Pick one visible parking space near Pole A, record its position, orientation and available footprint, and keep the camera fixed.
2. Compare the current procedural car with a static instance of the existing CC BY 4.0 crew cab from `data/traffic/`. Preserve attribution. Use a local test harness so normal parking stays independent of the traffic loader. This shows how much improvement is possible at zero generation cost.
3. Try **one white cargo van**. It adds a silhouette missing from the sedan, SUV and pickup library. A parked van tests tires, glazing, panel seams and proportions without wheel animation. Use text to model with family `hd`, version `v2.5-20250123`, triangles, requested face limit 20000, standard 2K texture and PBR off. Check the live schema first.

   > One unbranded white American high-roof cargo van, realistic proportions, short wheelbase, two front doors, passenger-side sliding cargo door, solid cargo side panels, twin rear doors, dark windows, black plastic bumpers and mirrors, four black tires with steel wheels, level parked stance, clean neutral finish. Isolated vehicle, no lettering, logos, scenery, pavement or cast shadow.

4. Export the owned model as GLB locally. Inspect all sides, tire contact, panel alignment, baked shadows and invented text. Measure dimensions in metres, correct scale and pivot, then compare in the same space if it fits. Do not stretch the van to fit. Check the actual mesh and texture sizes.
5. Keep the van only if it adds visible variety at normal viewing distance, looks credible from both sides and fits the lot. If export fails, resolve eligibility before further generations. If the mesh is poor, use the licensed fleet and spend the next trial on a different category.

## Phases 1–5 · Expand only where the comparison shows a gain

| Phase | First action | Review and decision |
| --- | --- | --- |
| 1 · Parked vehicles | Start with one visible row and the existing fleet. See the [proposed pilot](#phase-1-pilot). | Compare Pole A, the southbound approach and curbside before expanding. |
| 2 · Roadside utilities | Use existing photos for context. Compare a green pad-mounted transformer with a procedural box and trim. Spend the second generation on a detailed hydrant if the box is already convincing. | Inspect Channel and the island walk. Keep illustrative props off ramps and pads, clear of signals and outside measurement, visibility and collision logic. |
| 3 · Commercial surroundings | Spend the third generation on a weathered dumpster with ribbed lids near a visible service area. Consider rooftop HVAC only if visible from a reviewed camera. | Check Pole A, the approach and Aerial. Preserve generic storefronts and building footprints in `src/context.ts`. Skip details too small to see. |
| 4 · Landscaping | Compare one shrub cluster against current foliage at NB walk before attempting a mature live oak. Reuse existing foliage textures where practical. | Preserve the 80 recorded crowns. Inspect hard edges, opaque leaf clumps, shadows, motion and frame times. Keep the existing planting if it reads better. |
| 5 · Traffic and pedestrians | Choose a rigged vehicle with separate wheels and lamps. The Phase 0 van has a single fixed mesh. Later candidates include a box truck, cyclist or additional walker. | Check wheel rotation, lamp states, route clearance, pedestrian foot contact, the driver camera, first draw and Stop restoration. Keep the illustrative cycle unchanged. |

Landscaping precedes animated traffic because a static planting trial has fewer dependencies. Defer long vehicles until route lengths and clearance are checked. Do not assume Free MCP can segment a vehicle into moving parts.

### Phase 1 pilot

1. Start with the two occupied spaces in `nw-bend`. Compare the current row with the existing sedan and SUV in their respective spaces. Keep the centres, headings and paint fixed for the first comparison. The 5.718 m crew cab exceeds the 5.486 m bay length. Reserve it for a longer space. Keep the other 90 cars simple.
2. Try the Phase 0 van once as a background alternative in the local comparison. Its roofline stands out at Pole A, but the painted glass, uneven door seams and tire patches show at the curb. Spend no further credits on vehicles in this pilot.
3. Keep the procedural cars visible while nearby detail loads and shaders compile. Check the first approach, a repeat and a missing asset. Measure the first draw separately from subsequent frames. Preserve the existing bay and wheel-contact checks for every visible replacement. The current tests inspect the procedural meshes, so extend them when a new representation lands.
4. Show the row at normal viewing distance and close up. Expand only if the row looks better while moving, with no visible pause, overlapping cars or blocked drives. If the full meshes still cause a hitch, try simplified static versions before adding more cars.

## Integration and review for each accepted phase

- Use [the visual guide](../VISUAL_PLAN.md) for matched desktop captures, including Existing, Proposed, Compare, low sun, night and the cinematic tour. Share identical scenery across layouts. Preserve plan geometry, stable IDs, units and sheet references. Check altered geometry against the relevant sheets.
- Keep raw binaries and experiments out of Git. Follow `scripts/prepare-traffic.mjs` for local optimization and self-contained text glTF. Load detail near street level, reuse instances, retain generated fallbacks and avoid extra initial downloads. Preserve the standalone offline viewer.
- Record before and after bytes, triangles, draw calls, first visible load, frame intervals and hardware. Compare cold and repeat views. Investigate any new hitch before expanding. The project brief allows roughly 200 MB for the full experience.
- Update SOURCE_DATA.md, ASSUMPTIONS.md, VISUAL_PLAN.md, credits, affected gallery views and tests as appropriate. [Choose checks by change](../README.md#choosing-checks). Use matched screenshots for local trials and `npm run test:parking` for parking behavior. Run `npm run export` for packaging changes and verify offline behavior.

## Experiment log

Record one row per attempt. Save prompts, settings and comparison images in the ignored review directory. Keep credentials and temporary download URLs out of the log.

| Date and candidate | Settings | Actual credits and downloads | Rights | Mesh and transfer size | Desktop comparison | Decision and next action |
| --- | --- | --- | --- | --- | --- | --- |
| 23 Dec 2026 · Crew Cab Pickup | Local static instance, matching red paint, lamps off | 0 credits, 0 Tripo downloads | [vinish.dev, CC BY 4.0](../SOURCE_DATA.md#close-traffic-and-walkers) | 160,479 triangles, 2,577,663 B glTF | Detailed tires, glazing and interior at the curb. The truck bed remains visible at Pole A. | Keep for close views with enough room. Limit simultaneous instances. |
| 23 Dec 2026 · White cargo van | Phase 0 prompt above, HD v2.5-20250123, 20,000 requested triangles, standard 2K, PBR off | 25 credits, 1 GLB download | Free, local trial | 19,934 triangles, 1,317,328 B GLB including one 1,108,427 B JPEG at 2048 × 2048 | Distinct roofline at Pole A. Wavy door seams, painted windshield glare and pale tire patches up close. | Keep for background review only. Reject for close views and animation. No second attempt. |

Studio showed 200 credits before generation and 175 afterward, as reported by the account holder. The generation took 92.7 s and the export 26.4 s. Seven more identical generations would fit by credits alone at the observed rate. The four remaining attempts in the original five-attempt budget would leave 75 credits at that rate. No upgrade is needed for that trial budget.

### Placement and inspection

The [access rows](../data/access.json) contain 92 occupied spaces across four lots. Only `nw-bend`, zero-based space 0, changed in the local harness. Its centre is (−362, 68) plan ft. The row angle is 28° and the nose points 298° counterclockwise from plan east. The painted dividers are 18 ft long and 9.5 ft apart, giving a nominal 5.486 × 2.896 m bay. On sheets 38 and 40 the space falls on the lot side of the approximate right-of-way line, away from the ramp geometry. The stall and vehicles are illustrative.

Both candidates use the original centre and heading, with the lowest tire point on the lot surface. A soft contact shadow supplements the lot shading. Dimensions below are length × mirror-inclusive width × height.

- **Pickup** measures 5.718 × 2.294 × 1.943 m at source scale. It extends 0.116 m past each end of the painted dividers. Its bounding rectangle remains 0.72 m inside the modeled lot.
- **Van** measures 5.250 × 2.542 × 2.624 m after uniformly scaling the 0.9998-unit export to an assumed short-wheelbase length of 5.25 m. It leaves 0.118 m at each end and 0.177 m on either side to the stripe centres. The four tire low points are within 1.6 mm of the surface. The single mesh has no separate wheels or lamps. The grille has a badge-like ring. No readable lettering or baked ground plane was visible.

### Desktop comparison

The local production-mode harness used Proposed in dry daylight at 1480 × 860, device scale 1, with labels and traffic off. Pole A is 58.1 m from the space. Crosswalk faces away from this lot and serves as a control. The local review also includes both sides, front, rear, two oblique views and overhead. The harness, settings, original GLB and captures stay under `visual-review/tripo/`. Normal parking has no new loader dependency or transfer cost.

One sample per vehicle on an Intel Core i7-9700K, NVIDIA GeForce GTX 1060 6 GB, Chrome 159.0.8154.113 with ANGLE Direct3D 11. Transfer includes the local page, model and supporting code. Draw counts and scene triangles include the extra contact plane for each candidate. The harness changes how the decoder is bundled, so compare within this table only.

| Pole A | Total transfer (B) | Scene triangles | Draw calls | First / repeat (ms) | Frame p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Procedural SUV | 6,410,823 | 780,755 | 79 | 19.2 / 16.7 | 16.7 / 16.8 / 16.8 |
| Crew cab | 9,012,344 | 940,122 | 121 | 648.2 / 16.8 | 16.7 / 16.8 / 16.8 |
| Cargo van | 7,749,802 | 799,577 | 81 | 97.1 / 16.6 | 16.7 / 16.8 / 16.8 |

First and repeat measure from a settled street view through the next animation frame after drawing. The SUV is already present. Each first swap includes fetch and preparation. Each repeat reuses the decoded asset. Frame intervals cover 120 subsequent fixed-camera redraws. They exclude the first-use pause.

The pickup took 151.8 ms to prepare and 496.2 ms to submit its first draw. The same draw took 3.7 ms on repeat. Before using it in the viewer, test the existing asynchronous shader warm-up with a visible procedural fallback. The van took 75.4 ms to prepare and 21.6 ms to submit. No change to production loading was made.

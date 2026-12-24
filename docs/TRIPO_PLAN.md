# SH 249 environmental realism plan

**Handoff · 23 December 2026 · branch `tripo-environment-plan` · Phase 5 starting point `306ff33` · original baseline `1c7aef1`**

**Phases 0–5 are complete locally.** [Phase 5](#phase-5-traffic-and-pedestrians) adds a roof box to one SUV. All vehicle cabins are empty. The pedestrian update adds a second walker at Crosswalk and revises the appearance and motion of all three walkers. Phases 2–5 used no Tripo credits or downloads. The public viewer remains unchanged. Construction staging is out of scope.

## Review Phase 5

1. Start the [local viewer](../README.md#for-developers), choose **Pedestrian**, then **Tools → Traffic demo**. The two walkers pass either side of the camera. Check both together at 38–43 s. Use **East crossing** for the walker in blue.
2. For the vehicle comparison, open WB stop at 3 s and Crosswalk at 5.5–6 s. Watch the roofline pass the pedestrian signal. See the [desktop review steps](../VISUAL_PLAN.md#traffic-and-pedestrians--december-23-2026).
3. The [52-second cycle](../data/demo.json) and both crossing axes are unchanged. A cyclist or longer vehicle would need a separate route and clearance review. Follow the [integration checks](#integration-and-review-for-each-accepted-phase) and recheck [budget and distribution terms](#free-plan-and-first-months-budget) before any Tripo generation.

## Phase 3 work plan · Commercial surroundings

**First decision.** Which commercial detail would improve a view people already use? Start with a local visibility check at commit `1a55920`. Save matched captures in `visual-review/commercial/`. No Tripo job is needed for this step.

1. Capture [Pole A](images/proposed.jpg), [Channel](images/channel.jpg), [Crosswalk](images/walk.jpg) and [WB stop](images/driver.jpg) in daylight with labels and traffic off. Check the moving approaches in the tour. Use [Aerial](images/aerial.jpg) and the [four lot poses](../VISUAL_PLAN.md#parked-vehicles--december-23-2026) to identify the building, check access and diagnose occlusion.
2. Record the best candidate's OSM ID from [buildings.json](../data/buildings.json), camera pose, approximate size on screen and what hides it. The [eight detailed shells](../ASSUMPTIONS.md#commercial-surroundings) already have recessed entries, service doors, vents and masonry bands. Inspect [context.ts](../src/context.ts), [facades.ts](../src/facades.ts) and [storefronts.ts](../src/storefronts.ts) before adding detail.
3. Try one simple procedural mock-up. If a service wall and paved area are visible together, try a generic dumpster with ribbed lids. If storefronts dominate, refine one visible entrance or canopy instead. Consider rooftop HVAC only where a roof is clearly visible. Skip the prop if the improvement disappears at normal viewing distance or in motion.
4. Check placement against [lot access](../data/access.json), all 92 parked vehicles and the Phase 2 utilities. Preserve building footprints, collision outlines, entrances, drive aisles and signal visibility in both layouts. Keep branding generic. Document inferred details separately from reference data.
5. Compare the same views and follow the [integration checks](#integration-and-review-for-each-accepted-phase) before expanding. Consider Tripo only if a visible shape or finish warrants a generated model. Recheck the [budget and distribution terms](#free-plan-and-first-months-budget) before generating. Record the decision even if the current scenery wins.

## Phase 2 work plan

1. Register PP and PP/T centres and trace the overhead routes on sheets 38–41. Check the signal plans on sheets 24–27. Preserve the distinction between equipment symbols, connecting linework and inferred supports.
2. Remove the illustrative ground transformer. Build shared street scenery with tapered timber poles, brackets, insulators, pole-mounted transformers and sagging wires. Keep dimensions and unrecorded extensions separate from sheet facts.
3. Refine the existing cabinet, battery and electrical service models at their recorded anchors. Keep all decorative detail out of measurement, collision and sight-line checks. Include hydrants only where a location can be verified.
4. Check the two junctions in daylight, Compare, low sun, night and motion. Review overlays, wire connections, equipment clearance and offline operation. Use local geometry throughout. No Tripo job is planned.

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
| 1 · Parked vehicles · complete | Adapted the existing sedan and SUV after a [two-space trial](#phase-1-pilot). | [All 92 cars](#phase-1-rollout) share two static models at close range. |
| 2 · Roadside utilities · complete | Registered PP and PP/T symbols and traced the runs at both junctions. | Keep the [procedural hardware](#phase-2-roadside-utilities). Revisit hydrants only with a location reference. |
| 3 · Commercial surroundings · complete | [Compared the street views](#phase-3-work-plan--commercial-surroundings) and tried one canopy treatment. | Keep the [southwest café cap](#phase-3-commercial-surroundings). Leave the other seven detailed shells alone. |
| 4 · Landscaping · complete | [Compared one shrub cluster](#phase-4-landscaping) with the original right bank at NB walk. | Keep the finer branches at this bed only. Defer the optional live oak. |
| 5 · Traffic and pedestrians · complete locally | Compared one [westbound SUV](#phase-5-traffic-and-pedestrians), then revised both walkers and added a third. | Keep the roof box, three walkers and existing signal cycle. Leave all vehicle cabins empty. |

Landscaping precedes animated traffic because a static planting trial has fewer dependencies. Defer long vehicles until route lengths and clearance are checked. Do not assume Free MCP can segment a vehicle into moving parts.

### Phase 1 pilot

The following steps describe the original two-space test. The [rollout](#phase-1-rollout) supersedes its scope and distance limit.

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
| 23 Dec 2026 · Full SUV and sedan | Static local instances, original bay colours, lamps off, sequential shader warm-up | 0 credits, 0 downloads | [vinish.dev, CC BY 4.0](../SOURCE_DATA.md#close-traffic-and-walkers) | 294,971 triangles, 4,695,596 B glTF | Clear glazing, rims and trim. First pass missed frames in all three runs. | Try lighter geometry and materials. |
| 23 Dec 2026 · First simplification | Vertex-colour trim, fewer textures, meshoptimizer target ratio 0.22 and error limit 0.006 | 0 credits, 0 downloads | Same CC BY 4.0 originals | 78,690 triangles, 1,356,450 B glTF | Smooth motion. A visible gap opens in the lower rear door of the sedan. | Reject. Preserve panel borders. |
| 23 Dec 2026 · Refined static pair | Lock paint and glazing borders, ratio 0.50 and error 0.0003 there, 0.22 and 0.0009 elsewhere | 0 credits, 0 downloads | Same CC BY 4.0 originals | 157,780 triangles, 1,912,841 B glTF | Intact doors and stable wheel contact. The longest first-pass interval was 18.0 ms. | Recommend for local review in spaces 0 and 3 only. |
| 23 Dec 2026 · Background alternative | Phase 0 van in space 0, full sedan in 3 | 0 credits, 0 downloads | Local Free van and CC BY 4.0 sedan | 157,746 triangles, 3,510,229 B combined | Taller roof at Pole A and on the approach. | Keep the van out of the viewer. |
| 23 Dec 2026 · Pad-mounted transformer | Procedural boxes, vertex colours, one shared mesh | 0 credits, 0 downloads | Original project geometry | 384 triangles, 568 B additional Channel transfer | Tested three positions on the southwest verge. | Retire the trial. The drawings show pole-mounted transformers. |
| 23 Dec 2026 · Power poles and services | Shared mesh and line segments, trim on existing anchors | 0 credits, 0 downloads | Original project geometry | 13,200 pole hardware triangles, 1,485 B additional Channel transfer over the trial | Checked both junctions, the island walk and the tour. | Keep. Document inferred supports and heights. |
| 23 Dec 2026 · Southwest café canopy | Sloped cap with raised seams in the shared shell mesh | 0 credits, 0 downloads | Original geometry on the [credited footprint](../SOURCE_DATA.md#commercial-surroundings) | 396 triangles, 213 B additional Crosswalk transfer | Visible on the southbound approach and from the west crossing. | Keep this one canopy. No generated model needed. |
| 23 Dec 2026 · Bank shrubs, distant form | Seven instances in the east stand, 84 sprays each | 0 credits, 0 downloads | [Local CC0 foliage](../SOURCE_DATA.md#roadside-foliage) | +1,568 triangles, +128 B at NB walk | Visible silhouette, broad flat layers and exposed stems up close. | Reject this form for the bed. |
| 23 Dec 2026 · Bank shrubs, close form | Same centres and dimensions, 350 sprays each, shade from exposed height | 0 credits, 0 downloads | Same CC0 foliage | +8,428 triangles, +151 B at NB walk | Finer edges, but neighbouring shrubs merge into a dark strip. | Narrow the crowns to open gaps. |
| 23 Dec 2026 · Bank shrubs, final spacing | Same centres and close form, smaller radii and varied heights | 0 credits, 0 downloads | Same CC0 foliage | +8,428 triangles, +152 B at NB walk | Broken outline remains visible during a 5 m approach. | Keep this cluster only. |
| 23 Dec 2026 · Westbound SUV | Local Luxury SUV with crossbars, roof box and seated driver | 0 credits, 0 downloads | [vinish.dev, CC BY 4.0](../SOURCE_DATA.md#close-traffic-and-walkers) and original additions | +2,328 triangles, +961 B at WB stop | Distinct roofline at WB stop. The driver is visible through the side glass at Crosswalk. | Refine the head profile and lid highlights for comparison. |
| 23 Dec 2026 · Pedestrians | Two local rigs, independent poses, revised clothing and an additional west walker | 0 credits, 0 downloads | [vinish.dev, CC BY 4.0](../SOURCE_DATA.md#close-traffic-and-walkers) and original additions | +23,554 visible triangles, +597,549 B at Crosswalk in the demo | The two west walkers pass on opposite sides of the camera and are distinct in all three light settings. | Review the pair at 41 s. Keep the simpler offline versions. |
| 23 Dec 2026 · Refined SUV | Same rig and roof height, revised cap normals and driver silhouette | 0 credits, 0 downloads | Same CC BY 4.0 model and original additions | +2,840 triangles, +1,031 B at WB stop | One extra draw when in view. The box briefly hides the red hand as it passes. | Retain the roof box. Remove the figure after close review. |
| 23 Dec 2026 · Final SUV | Retain the crossbars and roof box only | 0 credits, 0 downloads | Same CC BY 4.0 model and original additions | 712 added triangles, one draw | At Crosswalk the side glass shows the empty front seat. | Keep all cabins unoccupied. |

For the Phase 0 van, Studio showed 200 credits before generation and 175 afterward, as reported by the account holder. The generation took 92.7 s and the export 26.4 s. Seven more identical generations would fit by credits alone at the observed rate. The four remaining attempts in the original five-attempt budget would leave 75 credits at that rate. No upgrade is needed for that trial budget.

### Placement and inspection

The [access rows](../data/access.json) contain 92 occupied spaces across four lots. Only `nw-bend`, zero-based space 0, changed in the local harness. Its centre is (−362, 68) plan ft. The row angle is 28° and the nose points 298° counterclockwise from plan east. The painted dividers are 18 ft long and 9.5 ft apart, giving a nominal 5.486 × 2.896 m bay. On sheets 38 and 40 the space falls on the lot side of the approximate right-of-way line, away from the ramp geometry. The stall and vehicles are illustrative.

Both candidates use the original centre and heading, with the lowest tire point on the lot surface. A soft contact shadow supplements the lot shading. Dimensions below are length × mirror-inclusive width × height.

- **Pickup** measures 5.718 × 2.294 × 1.943 m at source scale. It extends 0.116 m past each end of the painted dividers. Its bounding rectangle remains 0.72 m inside the modeled lot.
- **Van** measures 5.250 × 2.542 × 2.624 m after uniformly scaling the 0.9998-unit export to an assumed short-wheelbase length of 5.25 m. It leaves 0.118 m at each end and 0.177 m on either side to the stripe centres. The four tire low points are within 1.6 mm of the surface. The single mesh has no separate wheels or lamps. The grille has a badge-like ring. No readable lettering or baked ground plane was visible.

### Desktop comparison

The local production-mode harness used Proposed in dry daylight at 1480 × 860, device scale 1, with labels and traffic off. Pole A is 58.1 m from the space. Crosswalk faces away from this lot and serves as a control. The local review also includes both sides, front, rear, two oblique views and overhead. The harness, settings, original GLB and captures stay under `visual-review/tripo/`. This first trial ran separately from the viewer.

One sample per vehicle on an Intel Core i7-9700K, NVIDIA GeForce GTX 1060 6 GB, Chrome 159.0.8154.113 with ANGLE Direct3D 11. Transfer includes the local page, model and supporting code. Draw counts and scene triangles include the extra contact plane for each candidate. The harness changes how the decoder is bundled, so compare within this table only.

| Pole A | Total transfer (B) | Scene triangles | Draw calls | First / repeat (ms) | Frame p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Procedural SUV | 6,410,823 | 780,755 | 79 | 19.2 / 16.7 | 16.7 / 16.8 / 16.8 |
| Crew cab | 9,012,344 | 940,122 | 121 | 648.2 / 16.8 | 16.7 / 16.8 / 16.8 |
| Cargo van | 7,749,802 | 799,577 | 81 | 97.1 / 16.6 | 16.7 / 16.8 / 16.8 |

First and repeat measure from a settled street view through the next animation frame after drawing. The SUV is already present. Each first swap includes fetch and preparation. Each repeat reuses the decoded asset. Frame intervals cover 120 subsequent fixed-camera redraws. They exclude the first-use pause.

The pickup took 151.8 ms to prepare and 496.2 ms to submit its first draw. The same draw took 3.7 ms on repeat. Before using it in the viewer, test the existing asynchronous shader warm-up with a visible procedural fallback. The van took 75.4 ms to prepare and 21.6 ms to submit. Phase 0 made no change to production loading.

### Phase 1 results

**Two-space pilot.** The review machine retains the original and candidate views in `visual-review/tripo/phase1/index.html`.

The refined pair preserves the silhouettes, glazing and wheel detail visible at Pole A while cutting the full pair's additional transfer by 59%. The curb view shows simpler tire and seat surfaces. The original models remain visible while each replacement loads and compiles. The cars switch individually, so the row can briefly show two levels of detail. No other row, traffic route, plan record or release asset changed.

Both cars point 298° counterclockwise from plan east. The local harness reuses the original transforms and colours, centres the bumper extents, seats the tires on the court and adds soft contact shadows. Clearances use the divider centre lines. The lot margin is the shortest distance from the vehicle's bounding rectangle to the modeled lot edge.

| Space | Centre in plan ft | Paint | Length × width × height (m) | Each side / end (m) | Lot margin (m) |
| --- | --- | --- | --- | --- | --- |
| `nw-bend` 0 · SUV | −362, 68 | `#903a31` | 4.965 × 2.354 × 1.848 | 0.271 / 0.261 | 1.087 |
| `nw-bend` 3 · sedan | −336.836, 81.380 | `#d5d4d3` | 5.009 × 2.165 × 1.498 | 0.365 / 0.239 | 0.521 |

The approximate right-of-way line on sheets 38 and 40 crosses the illustrative space 3. The stalls do not establish legal parking or a surveyed boundary. Both vehicles clear the modeled ramps, drives and neighbouring spaces. The local checks tested every replacement vertex against the bay, all eight fleet wheel bottoms against the surface, and the van's four low points. A forced sedan 404 kept the original sedan and the detailed SUV. The count stayed at 92 across layouts, Aerial and return, with no second model request.

**Desktop measurements.** The instrumented production build ran at 1480 × 860, scale 1, in Chrome 159.0.8154.113 on an i7-9700K and GeForce GTX 1060 6 GB with ANGLE Direct3D 11. Each pass started at settled Pole A in dry daylight, Proposed, labels and traffic off. The trial requested models only for a street camera within 68 m with the row in view. Total transfer includes the local page, decoder and supporting modules. Scene counts include contact planes. Compare within this trial.

| Row | Total transfer (B) | Scene triangles | Calls | First frame / both cars ready / repeat (ms) | First-pass p50 / p95 / max (ms) | Repeat max (ms) |
| --- | ---: | ---: | ---: | --- | --- | ---: |
| Original | 6,412,741 | 780,755 | 79 | 16.5 / 16.5 / 16.7 | 16.7 / 16.8 / 16.8 | 16.8 |
| Full pair | 11,132,495 | 1,073,502 | 165 | 16.9 / 502.2 / 16.4 | 16.7 / 16.8 / 50.1 | 17.7 |
| First simplification | 7,793,349 | 857,221 | 125 | 18.0 / 185.5 / 16.6 | 16.7 / 16.8 / 16.9 | 16.8 |
| Refined pair | 8,349,740 | 936,311 | 125 | 16.7 / 219.5 / 16.5 | 16.7 / 16.8 / 18.0 | 16.9 |
| Van and full sedan | 9,947,596 | 936,277 | 123 | 19.2 / 392.1 / 16.7 | 16.7 / 16.8 / 33.3 | 16.8 |

Each fleet pair had three fresh pages and three repeats. Original and van had one each. Times are medians except maxima, which report the worst sample. First frame measures to the next animation callback with the originals still available. Ready measures through the callback after both replacements draw, including fetch, decode and shader preparation. Repeat turns the loaded row back on. Frame intervals include first use and 120 moving redraws over a 5 m excursion and return. Browser or driver caches can persist between pages. The refined row took 219–337 ms to finish appearing on this desktop.

The normal southbound tour faces away from the lot. The separate 73-frame comparison follows the final 16 m toward the stop looking west. The review includes Existing, Proposed, Compare, low sun, night, both sides of the row, overhead, the forward stop and Crosswalk. The refined and original forward stop and Crosswalk captures differ by at most one level per RGB channel in the scene. A stepped tour restored the loaded pair at the final Pole A shot. A fresh tour requested each parked model once and showed both at Pole A after dark. Timing measurements cover one desktop. A second machine would provide a useful cross-check.

### Phase 1 rollout

The four lots now share two [static adaptations](../SOURCE_DATA.md#commercial-surroundings) of the existing vinish.dev cars. All 49 sedans and 43 SUVs retain their centres, headings and paint. The two self-contained files total 1,912,851 bytes after updating embedded change notes. Phase 1 used no Tripo credits or downloads. Moving vehicles retain their separate rigs. No access, signal or plan records changed.

[Parking detail](../src/parkingDetail.ts) selects cars in the street camera's field of view within 90 m, up from 68 m in the pilot to cover more of each row. The viewer prepares one model at a time. Each part is drawn once for all nearby cars of its type. Generated bodies have updated proportions, trim and untinted glazing. They remain visible at a distance, overhead, offline, while loading and if a model fails. The switch can be visible. Review [matched poses](../VISUAL_PLAN.md#parked-vehicles--december-23-2026) or open `visual-review/parking-fleet/index.html` on the review machine.

**Desktop comparison.** These are matched production builds on the same desktop and Chrome configuration as the pilot, with traffic and labels off. Bytes include the page and all requested resources. The web build's index and asset directory grew from 21,133,407 to 23,050,702 bytes. Overview and Aerial requested neither model.

| View | Detailed cars | Transfer before → after (B) | Scene triangles before → after | Calls before → after |
| --- | ---: | ---: | ---: | ---: |
| Overview | 0 | 739,987 → 740,804 | 678,944 → 681,152 | 117 → 117 |
| Pole A | 8 | 6,377,951 → 8,316,801 | 780,755 → 1,398,711 | 79 → 125 |
| Northwest curb | 9 | 6,377,951 → 8,316,801 | 492,542 → 1,189,823 | 40 → 86 |
| Southwest entrance | 32 | 6,377,951 → 8,316,801 | 451,887 → 2,945,365 | 36 → 82 |

After loading, 120 redraws at each of the three street positions measured 16.7 ms median and 16.8 ms at the 95th percentile. The busiest view used the same 46 extra draw calls as Pole A. Triangle count still increases with each visible car.

**First approach.** Three fresh pages per build switched from a settled Channel view to Pole A, panned for 120 frames and repeated the move. Browser and driver caches may persist across pages. The median time to the next animation callback went from 21.5 to 22.5 ms on first use and from 14.6 to 14.0 ms on repeat. The first frame with both detailed types took 215–435 ms from the click, with generated cars visible during loading. One first pass had two longer frame intervals of 33.4 and 33.2 ms before both models were ready. The other two first passes, all repeats and the original runs stayed at or below 16.8 ms during the pan. These measurements cover one desktop GPU.

**Checks.** The browser tests inspected every detailed car for bay fit, heading, colour and ground contact across the four lots. A separate footprint check found no overlaps between cars, buildings or lot edges. Delaying and breaking the sedan download preserved all 49 generated sedans. A fresh cinematic tour requested each model once and finished with both visible at Pole A after dark. A saved PNG credited both adaptations. The standalone export opened without network access.

### Phase 2 roadside utilities

The [utility records](../data/utilities.json) locate the southbound transformer at (−224.31, −79.64) ft and the northbound transformer at (197.75, 112.97) ft. Both are mounted on power poles. The [PDF audit](../SOURCE_DATA.md#roadside-utilities) checks all nine pole centres to within 0.01 ft of sheets 38–39. The largest difference across 18 repeated symbols was 0.059 ft. Those numbers describe agreement with the drawings. Field positions and heights remain unverified.

The [street model](../src/utilities.ts) follows the dashed connections across Spring Cypress and along the northbound corner. It adds an inferred bend support, two extensions beyond clipped lines and six distant poles on each Spring Cypress approach. The first distant poles sit 75 ft beyond the approach starts to clear the east driveway. All 24 pole bases clear the modeled parking and access polygons. The 22 spans meet their mounting pins at all 176 wire ends. The four wires per span, sag, timber, insulators, crossarms and transformer details are [visual assumptions](../ASSUMPTIONS.md#roadside-detail). The [equipment trim](../src/streetDetails.ts) adds latches, tags and conduit at the recorded cabinets, plus meters and disconnects on two existing services and one proposed service. The plans and local photos did not establish an extra ground cabinet or hydrant. Google Maps returned no usable Street View panorama at the two points checked, so hydrants are omitted.

**Desktop review.** [Channel](images/channel.jpg) shows the crossing span above the right side of the street. [WB stop](images/driver.jpg) shows the line rounding the northbound corner. The walk keeps the buttons and signals visible as the foreground mast passes. Review [close-up camera positions](../VISUAL_PLAN.md#roadside-utilities--december-23-2026) or open `visual-review/utility-lines/index.html` locally for the two layouts, Compare, low sun, night, the walk and the tour.

| Channel at 1480 × 860 | Transfer (B) | Scene triangles | Calls | First draw range (ms) | Repeat (ms) | Frame p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Green cabinet trial | 6,379,336 | 874,682 | 132 | 1,589–3,605 | 14.8 | 16.7 / 16.8 / 18.5 |
| Plan-based utilities | 6,380,821 | 887,850 | 131 | 1,661–3,331 | 14.1 | 16.7 / 16.8 / 16.8 |

Both builds used the [trial settings](#phase-2-green-cabinet-trial) on the same desktop with three fresh pages each. The similar frame intervals and overlapping startup ranges give no clear evidence of a speed change. Overview stayed at 681,152 triangles and 117 calls. The web build totals 23,055,220 bytes and standalone HTML totals 5,685,930 bytes.

### Phase 2 green cabinet trial

**Superseded.** This record describes the earlier local comparison only. The generated cabinet and captures remain under ignored `visual-review/` on the review machine.

The trial transformer shares the street backdrop with the utility poles. Both photos show lines and poles along the corridor. Neither establishes a cabinet or hydrant here. The slab and cabinet are illustrative. No plan data changed.

**Placement.** From Crosswalk the first position put the cabinet behind the far pedestrian post. A second position put it behind the nearer push button. At (−185, −92) plan ft, it sits between the posts. The mast briefly hides it about nine seconds into the walk. The 7 × 6 ft footprint lies 4.2 ft inside the shared grass boundary at its nearest point. The nearest modeled ramp and warning pad are 6.5 and 11.5 ft away. The nearest pedestal anchor is 8.2 ft away and Pole B is 15.4 ft away. These are horizontal distances from the slab edge checked against modeled geometry, with sheets 24, 26, 38 and 40 as visual references.

**Initial visual assessment.** The green silhouette, light slab and small plate read from Channel. The latch, hinges and cooling fins show up close. A hypothetical 0.9 m hydrant at the same location projects to just 15–20 pixels in height along the walk, before occlusion. Defer a detailed hydrant. No Tripo job, download or credit use was needed. The account balance was not rechecked. The local comparison is in `visual-review/tripo/phase2/`.

**Desktop comparison.** Chrome 159.0.8154.113, ANGLE Direct3D 11, i7-9700K and GTX 1060 6 GB. Both production builds used Proposed at Channel, dry daylight, 1480 × 860, scale 1, traffic and labels off.

| Channel | Transfer (B) | Scene triangles | Calls | First draw range (ms) | Repeat (ms) | Frame p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Before | 6,378,768 | 874,298 | 131 | 1,606–3,625 | 15.2 | 16.7 / 16.8 / 16.8 |
| With transformer | 6,379,336 | 874,682 | 132 | 1,615–3,342 | 14.7 | 16.7 / 16.8 / 16.9 |

Three fresh pages per build measured navigation through first scene submission. The transformer is present on the first street draw. Browser and driver caches can persist. The spread in startup times makes small differences inconclusive. Repeat is the median time from a settled redraw to the next animation callback. Frame intervals cover 120 fixed-camera redraws per page, with the worst maximum reported.

The web build grew from 23,050,702 to 23,051,754 bytes and the offline HTML from 5,682,354 to 5,683,409 bytes. No extra resource requests were needed. Overview retained 681,152 triangles and 117 calls.

### Phase 3 commercial surroundings

**Keep one canopy.** At `1a55920`, the southwest café (OSM `254607807`, edge 0) faced both the southbound approach and [Crosswalk](images/walk.jpg). The [sloping cap](../src/facades.ts) breaks up the flat brown band above the windows. The seam pattern stays visible in daylight as the camera moves and recedes at night. The storefronts at Pole A and WB stop face the viewer, but the southwest service door and paving are clearest from the custom lot view. Parked cars and the controls obscure much of that area from the road. No dumpster, rooftop unit or Tripo generation was warranted.

**Visibility.** At 1480 × 860, the [Crosswalk preset](../data/cameras.json) has eye (−71.2714, 1.5362, −11.1161) m and direction (0.4268, −0.0349, 0.9037). The front wall projects to about 279 × 71 px. The cap covers about 283 × 15 px before occlusion. A signpost and timber pole interrupt narrow strips. [Channel](images/channel.jpg) shows about 132 px at the right edge. The cap grows from 224 to 286 px wide on the southbound approach from 5 to 10 s and reaches 300 px at 20 s on the crossing. The pedestrian signal passes in front during the approach. The two layouts keep the same storefront at the 13 s cut.

**Placement.** The [illustrative cap](../ASSUMPTIONS.md#commercial-surroundings) spans 10.06–13.23 ft above grade within the original coping outline. The projected mesh lies 12.2 ft inside the [southwest lot](../data/access.json) at its nearest point. Of 92 occupied bays, the closest is `sw-corner` space 4, 40.2 ft away. Of 24 supports, the nearest is `sb-south` at 43.4 ft. The closest projected wire segment is 30.9 ft away. These are model distances in plan feet. Comparing the shell buffers with the baseline found every original vertex, pane and canopy frame unchanged. No ground geometry, collision outline, access, utility or signal record changed.

**Matched desktop review.** Open `visual-review/commercial/index.html` locally or use the [review poses](../VISUAL_PLAN.md#commercial-surroundings--december-23-2026). Production builds ran at scale 1 on an i7-9700K and GTX 1060 6 GB, Chrome 159.0.8154.113 with ANGLE Direct3D 11. Both used Proposed, dry daylight, labels and traffic off.

The review includes 50 matched pairs across the presets, four lot poses, lighting, island walk and cinematic tour. At Pole A and WB stop the captures differed by at most one level per RGB channel. At Crosswalk, the canopy strip in Compare matched the corresponding Existing and Proposed pixels at 35% and 65%, excluding 24 px on either side of the divider.

| Crosswalk | Transfer (B) | Scene triangles | Calls | First draw range (ms) | Repeat (ms) | Frame p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 8,318,854 | 1,127,617 | 142 | 1,599–3,621 | 13.6 | 16.7 / 16.8 / 16.9 |
| Standing-seam cap | 8,319,067 | 1,128,013 | 142 | 1,641–3,596 | 13.2 | 16.7 / 16.8 / 17.0 |

Three fresh pages per build measured navigation through first scene submission, including the canopy. Repeat is the median time from a settled redraw to the next animation callback. Each page sampled 120 fixed-camera intervals with both parking models loaded. The table reports median percentiles and the worst maximum. The startup ranges overlap. The web build grew from 23,055,220 to 23,055,721 bytes and offline HTML from 5,685,930 to 5,686,431 bytes. Both reuse the existing shell material.

### Phase 4 landscaping

**Keep one bed.** From [NB walk](images/northbound.jpg), the original grass extended uninterrupted to the road. The [seven shrubs](../src/foliage.ts) break up the foot of the slope just left of the grey sign. The first trial showed broad, flat sprays from the side. The finer broadleaf mesh softened the edges. Reducing the radii opened small gaps and kept the tallest shrub distinct. The group and its shade occupy about 158 × 27 px in dry daylight. The stepped outline holds through 13 views over 5 m. Low sun picks out the tips and night leaves a faint silhouette. The flat leaf cards are still visible up close.

**Placement.** The [illustrative bed](../ASSUMPTIONS.md#roadside-detail) runs from (194, −147) to (215, −173) plan ft. Including 1% extra radius for wind, the nearest edges are 0.6 ft from the modeled slope, 20.0 ft inside shared turf, 90.4 ft from a ramp and 128.3 ft from [lot access](../data/access.json). The nearest demo walking segment is 165 ft away. These are horizontal model distances. All original tree instance transforms and colours matched the baseline, including the 59 broadleaf and 21 pine crowns from the USGS records.

**Desktop review.** Open `visual-review/landscaping/index.html` on the review machine or use the [review poses](../VISUAL_PLAN.md#landscaping--december-23-2026). The planting area matched pixel for pixel in Existing, Proposed and Compare at NB walk. The NB stop captures differed from the baseline by at most one level per RGB channel in either layout. The seven tour samples showed no visible change.

| NB walk | Transfer (B) | Triangles | Calls | First scene / street detail ranges (ms) | Repeat (ms) | Fixed p50 / p95 / max (ms) | Moving p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Phase 3 | 8,319,067 | 1,084,112 | 120 | 1,604–3,387 / 2,323–6,353 | 13.2 | 16.7 / 16.8 / 17.7 | 16.7 / 16.8 / 16.9 |
| Final bed | 8,319,219 | 1,092,540 | 122 | 1,611–3,332 / 2,351–6,520 | 14.1 | 16.7 / 16.8 / 16.8 | 16.7 / 16.8 / 17.0 |

Production builds ran on an i7-9700K and GTX 1060 6 GB, Chrome 159.0.8154.113 with ANGLE Direct3D 11. Three fresh pages per build used Proposed at 1480 × 860, scale 1, dry daylight, labels and traffic off. Times start at navigation and end at the first scene submission and first draw with street detail respectively. Browser and driver caches may persist. Each page sampled 120 fixed intervals and 120 moving intervals over 5 m out and back with parking loaded. Repeat measures a settled redraw through the next animation callback. The table gives median repeat and percentiles with worst maxima. The startup ranges overlap. The web build grew from 23,055,721 to 23,056,038 bytes. Both builds use the same local atlas. The standalone viewer stayed at 5,686,431 bytes and opened with networking disabled.

### Phase 5 traffic and pedestrians

**One vehicle.** At WB stop two red SUVs were visible together as the first westbound car pulled away. At Crosswalk the same car passed close enough to see the empty cabin. The [roof box and crossbars](../src/suvDetail.ts) fit the rails on just that [moving instance](../src/vehicleRig.ts). The other SUV retains its bare roof. No extra requests, route changes or signal edits were needed. The [assumptions](../ASSUMPTIONS.md#traffic-detail) cover camera height, unoccupied cabins and the simpler fallback.

**SUV pilot clearance.** The 4.965 × 2.354 m mirror-inclusive rectangle swept 58 m each way from the stop centre at (−40.202, 0, −5.996) m in Three.js. Its nearest edges stayed 1.38 m from the WB stop eye in plan, 3.16 m from proposed curb polygons and 5.69 m from bridge columns. Applying the lowest deck sample along the run and the [bridge cap allowance](../src/bridge.ts) left over 2.38 m above the 2.275 m roof load. Sampling the cycle every 0.01 s gave minimum gaps of 1.21 m to the following sedan and 7.40 m to the nearer walker's centre. These distances describe the illustrative model only.

**Desktop comparison.** At WB stop the two bars and box are clearest at 2–4 s. At Crosswalk the box passes in front of the red hand at 5.75 s. It clears the crossing long before the walk at 32–49 s. The [gallery frame](images/traffic.jpg) at 41 s shows the other queue. The two layouts, Compare and the cinematic tour have no moving traffic outside the demo.

| View and build | Transfer (B) | Scene triangles | Calls | First / replay draw (ms) | First p50 / p95 / max (ms) | Replay p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| WB stop · Phase 4 | 16,260,918 | 2,176,296 | 384 | 392.7 / 6.2 | 16.8 / 32.4 / 241.4 | 16.7 / 18.3 / 19.8 |
| WB stop · pilot | 16,261,949 | 2,179,136 | 385 | 374.1 / 6.4 | 16.6 / 38.5 / 234.8 | 16.9 / 18.2 / 19.4 |
| Crosswalk · Phase 4 | 16,260,918 | 1,591,939 | 293 | 84.4 / 5.8 | 16.6 / 24.4 / 60.0 | 16.7 / 18.5 / 33.0 |
| Crosswalk · pilot | 16,261,949 | 1,594,779 | 294 | 83.7 / 8.6 | 16.7 / 25.5 / 65.0 | 16.9 / 18.2 / 19.3 |

Each production build used one fresh page and one replay per view in dry daylight, 1480 × 860 at scale 1, labels off, Chrome 159.0.8154.113, i7-9700K and GTX 1060 6 GB with ANGLE Direct3D 11. WB stop ran first. Shader and driver caches can persist. Transfer includes the page, street detail and nearby actors. Counts sample the main scene at 3 s and 5.5 s respectively. Draw times run from the demo click through the first scene submission. Intervals between submissions include the wait at zero for nearby detail and 120 frames stepped by 0.05 s. Both builds paused on first use. The sample is too small to infer a speed change.

**SUV pilot checks.** The [review guide](../VISUAL_PLAN.md#traffic-and-pedestrians--december-23-2026) covers the 150 matched pairs, including low sun, night and seven tour frames. The SUV's east coordinate, front left wheel rotation and lamp intensities matched the baseline in all 93 instrumented samples. Stop restored the camera and 35% divider at both presets. The [motion tests](../tests/motion.spec.ts) checked each wheel and both walkers' foot contact. The [browser tests](../tests/preview.spec.ts) checked that the box stays on one vehicle and clears the camera at 2.2 m. The web build grew from 23,056,038 to 23,058,230 bytes. The standalone HTML grew from 5,686,431 to 5,686,544 bytes and passed offline verification with generated traffic.

**Pedestrian changes.** The [backpack walker](../src/walkerDetail.ts) now wears a teal shirt, cap and sunglasses. Changes to both source models include reshaped jaws, shorter exposed necks, hands with separate fingers, adjusted hems, lower foot lift and revised arm swing. The new west walker wears a rust hooded jacket and shares the east walker's source geometry. [Independent skeletons](../src/walkerRig.ts) allow different poses even after visiting both crossings. The east walker retains the blue jacket. All three have simpler offline versions.

**Walking paths.** The [two west trajectories](../data/demo.json) cross the same five bars shown on [sheet 40](../data/sheets/40.png). The backpack walker starts at 32 s and the companion at 33.25 s. They reach about 1.01 and 1.10 m/s respectively and finish by 49 s. At 0.01 s intervals the two centres stayed at least 0.81 m apart, 0.61 m from the Crosswalk eye in plan, 0.26 m from proposed curb polygons and 7.15 m from active vehicle rectangles. The nearest west walker came within 7.44 m of the roof-box SUV. These measurements use the illustrative path centres and exclude body width. No curb, marking or signal position changed.

**Pedestrian comparison.** At 41 s in the [gallery view](images/traffic.jpg), the two walkers are visible together. With labels off, the Crosswalk scene went from 1,433,834 triangles and 241 calls in the SUV pilot to 1,457,388 and 269. NB walk went from 1,380,100 and 204 to 1,382,240 and 210. The pedestrian trial build totalled 23,062,863 bytes before the final cabin change. Opening Crosswalk transferred 8,322,101 bytes, up 1,851 bytes. Nearby west views request the existing 595,398-byte jacket asset when the demo starts. A second visit reuses the decoded geometry.

| Crosswalk build | Transfer with demo (B) | First scene (ms) | First / replay demo draw (ms) | First p50 / p95 / max (ms) | Replay p50 / p95 / max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| SUV pilot | 16,261,949 | 3,497.6 | 319.7 / 6.8 | 16.6 / 20.0 / 134.3 | 16.7 / 17.6 / 18.6 |
| Updated walkers | 16,859,498 | 4,009.0 | 305.3 / 7.1 | 16.6 / 19.5 / 178.5 | 16.7 / 17.6 / 18.4 |

One fresh Chrome session per build used the desktop setup above. The updated build ran first. The first scene time starts at navigation. Each demo sample includes the wait for nearby detail at 0 s and 340 frames stepped through 32–49 s. Nearby detail took 1.46 s in the pilot and 1.65 s with the new walkers. Both had a first-use pause. The longest interval dropped below 19 ms on both replays. These single runs cannot isolate the cost of the extra walker.

**Pedestrian verification.** All 47 tests passed, including movement and mobile coverage. The production build, data checks and offline export passed. The pedestrian trial standalone file was 5,687,044 bytes. Blocking both pedestrian glTF requests in a separate desktop run preserved three generated walkers, their staggered start and the 52 s reset. Stop restored the camera and 35% comparison divider. Desktop captures in `visual-review/walkers/` include Crosswalk, WB stop, the east crossing and the west pair in low sun and night.

**Final cabin review.** The fixed figure in the SUV looked too simple through the side glass at Crosswalk. Removing it left the seats, glazing and roof load intact. The [motion test](../tests/motion.spec.ts) checks that all added geometry stays above the cabin. The lowest clamp sits at 1.763 m. The final web build totals 23,062,131 bytes. The 5,687,047-byte standalone viewer passed the offline check. All 13 focused motion and traffic tests passed after removal. The earlier timing comparisons describe the trial builds.

# SH 249 environmental realism plan

**Handoff · 23 December 2026 · branch `tripo-environment-plan` · baseline `1c7aef1`**

Planning only. No Tripo jobs submitted, credits spent or viewer changes made. Start with Phase 0. The goal is more believable street views of both junctions while keeping the signal upgrade easy to compare. Construction staging is out of scope.

## Start the next session

> Read AGENTS.md, README.md, PROJECT_BRIEF.md, SOURCE_DATA.md, VISUAL_PLAN.md and docs/TRIPO_PLAN.md. Start Phase 0 on tripo-environment-plan. Compare our existing parked cars with a local parked version of the traffic pickup. For the first Tripo experiment, evaluate one unbranded H2.5 delivery van locally. Show matched desktop screenshots, measured costs and a keep or reject recommendation before expanding the trial. Keep experiments out of published builds.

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
| 1 · Parked vehicles | Upgrade the closest of the 18 parked vehicles first. Reuse meshes and vary paint where the material permits. Preserve lot placements in `src/parking.ts`. | At Pole A and on the southbound approach, check wheel contact, driveway clearance, repetition and loading transitions. Retain simple distant cars. |
| 2 · Roadside utilities | Use existing photos for context. Compare a green pad-mounted transformer with a procedural box and trim. Spend the second generation on a detailed hydrant if the box is already convincing. | Inspect Channel and the island walk. Keep illustrative props off ramps and pads, clear of signals and outside measurement, visibility and collision logic. |
| 3 · Commercial surroundings | Spend the third generation on a weathered dumpster with ribbed lids near a visible service area. Consider rooftop HVAC only if visible from a reviewed camera. | Check Pole A, the approach and Aerial. Preserve generic storefronts and building footprints in `src/context.ts`. Skip details too small to see. |
| 4 · Landscaping | Compare one shrub cluster against current foliage at NB walk before attempting a mature live oak. Reuse existing foliage textures where practical. | Preserve the 80 recorded crowns. Inspect hard edges, opaque leaf clumps, shadows, motion and frame times. Keep the existing planting if it reads better. |
| 5 · Traffic and pedestrians | Try the parked van in motion only if wheels and lamps can be controlled. Otherwise test a licensed rigged vehicle. Later candidates include a box truck, cyclist or additional walker. | Check wheel rotation, lamp states, route clearance, pedestrian foot contact, the driver camera, first draw and Stop restoration. Keep the illustrative cycle unchanged. |

Landscaping precedes animated traffic because a static planting trial has fewer dependencies. Defer long vehicles until route lengths and clearance are checked. Do not assume Free MCP can segment a vehicle into moving parts.

## Integration and review for each accepted phase

- Use [the visual guide](../VISUAL_PLAN.md) for matched desktop captures, including Existing, Proposed, Compare, low sun, night and the cinematic tour. Share identical scenery across layouts. Preserve plan geometry, stable IDs, units and sheet references. Check altered geometry against the relevant sheets.
- Keep raw binaries and experiments out of Git. Follow `scripts/prepare-traffic.mjs` for local optimization and self-contained text glTF. Load detail near street level, reuse instances, retain generated fallbacks and avoid extra initial downloads. Preserve the standalone offline viewer.
- Record before and after bytes, triangles, draw calls, first visible load, frame intervals and hardware. Compare cold and repeat views. Investigate any new hitch before expanding. The project brief allows roughly 200 MB for the full experience.
- Update SOURCE_DATA.md, ASSUMPTIONS.md, VISUAL_PLAN.md, credits, affected gallery views and tests as appropriate. Run `npm run check`, `npm run build` and `npm test` including existing mobile coverage. For geometry changes run `python3 scripts/check.py --pdf` after browser tests. Run `npm run export` for packaging changes and verify offline behavior.

## Experiment log

Record one row per attempt. Save prompts, settings and comparison images in the ignored review directory. Keep credentials and temporary download URLs out of the log.

| Date and candidate | Settings | Actual credits and downloads | Rights | Mesh and transfer size | Desktop comparison | Decision and next action |
| --- | --- | --- | --- | --- | --- | --- |
| Pending | — | — | — | — | — | Start Phase 0 |

# Data provenance and audit

The [MIT notice](data/reference/LICENSE) covers material adapted from fraxinus1098’s source data at revision `2c5a9122d4db33e074a9e921721e6710ae46e96e`. Third-party data retains separate terms. The top-level [MIT license](LICENSE) covers this project’s own code and documentation.

## Inputs

- data/reference/SH249_Select_Sheets.pdf is the 22-page TxDOT bid extract. SH 249, Harris County, CSJ 0720-03-153. Plans and seals belong to TxDOT and the engineer of record. This is an independent visualization.
- data/signals.json records poles and heads for sheets 24–27. Coordinates and arm endpoints are plan feet. Facing is degrees counterclockwise from plan east. A null arm means pole-mounted. Lp is proposed nominal arm length in feet. The luminaire angle and head type codes are retained for later detail work.
- data/source/ contains the source extracts used for validation. p3_ext_38_39 holds extracted markings-sheet vectors. p3_rd_mesh and p3_mk_mesh supply roadway and existing paint. p5b_mk and p5b_pads contain proposed linework and warning pad records. The data checks validate mesh coordinates and indices. The viewer uses the sheet-derived rings below and the marker locations from p5b_mk. p4_existing_signals and p5_proposed_signals retain equipment metadata and base locations for comparison.
- naip-2022.webp is a quality 86 WebP conversion of SH249_SpringCypress_NAIP2022_60cm.tif, USDA FSA NAIP 2022 via TxGIO, public domain. The WebP lacks GeoTIFF metadata. UTM 15N, EPSG 32615, upper left (249515.695, 3323477.014) m, 1233.771728515625 m across 2000 pixels. The 1340 rows cover 826.627 m at the same scale. The plan origin falls at (990.472, 673.433) pixels from the upper-left image edge. Plan origin (250126.703, 3323061.583) m with plan-to-UTM rotation −2.9668° as used in `scripts/earth.py`.
- [28581715364843976](https://www.mapillary.com/app/?pKey=28581715364843976) and [1503912631573961](https://www.mapillary.com/app/?pKey=1503912631573961) by Mapillary contributor graharg, November 1, 2026, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The copies in `data/reference/` have been lens-corrected, resized and cropped.

## Registration

Add the following PDF point offsets to each sheet's top-left coordinates. Then subtract (836.9, 305.5), invert Y and multiply by 40/72 to obtain plan feet east and north of the Spring Cypress midline origin.

| Sheet | dx | dy |
|---|---:|---:|
|24|0|0|
|25|594.7|0|
|26|-9.8|-25.8|
|27|453.9|-33.2|
|38, 40|-51.6|-142.1|
|39|724.8|-53.9|
|41|724.2|-53.9|

Three.js uses metres with (east, elevation, −north). Surface meshes already use metres in (east, north, elevation) order.

## Foundation checks

The baseline has 4 existing poles with 14 vehicle heads and 6 proposed poles with 20 heads. All ten bases agree with the equipment records in `data/source/` within 1 mm after conversion. The optional PDF check compares each base to the nearest small, roughly square vector bounding-box center on sheets 24–27. Offsets range from 0.108 to 0.260 ft. This proximity test cannot identify a symbol or prove field accuracy.

Photo comparisons showed 4–16 ft discrepancies for some existing heads and signs. Field positions remain uncertain.

## Signal and surface vector audit

The viewer reads housing coordinates and directions from `data/signals.json`. Each ID is local to a condition and equipment type. Sign types recur on multiple poles, so sign instance IDs also include the pole. The same audit covers both frontage roads.

Run `python3 scripts/check.py --pdf` with PyMuPDF (tested with 2.2). The reviewed drawing indices in scripts/audit.py refer to this PDF extract and the drawing order returned by that library. Recheck those indices if the PDF or parser changes. The script leaves the source PDF untouched.

- On sheets 24 and 25, average the four housing corners in each filled head symbol. On sheets 26 and 27, average the four corners of the outlined rectangle. Derive facing from the housing center to the symbol arrow tip. Compare each arm endpoint to the tip of its wedge.
- The viewer preserves the housing center and computes the bracket attachment separately. Centers round to 0.01 ft, angles to 0.1°. Pole A has a 54.85 ft drawn span and a 55 ft nominal callout.
- The overlays 24.png through 27.png show arm axes in magenta, housing centers and directions in blue, connections in orange and proposed radar symbols in green. For 38.png and 40.png, magenta traces the modeled return and island edges, cyan outlines selected paint and orange marks warning pad centers. On curbs-40.png and curbs-41.png, magenta shows the proposed raised concrete boundaries, blue the walks, green the ramp runs and orange the pad centers. Inspect these alongside the browser views.
- The CSV lists position and angle residuals plus the horizontal distance from the housing to its support. For pole-mounted heads this is distance to the pole. Horizontal distance is a model output. It is separate from transcription error.

| Check | Count | Largest observed residual, rounded |
|---|---:|---:|
| Arm tips on sheets 24–27 | 12 | 0.006 ft |
| Housing centers on sheets 24–27 | 34 | 0.006 ft |
| Head directions on sheets 24–27 | 34 | 0.05° |
| Selected curb points on sheet 38 | 4 | 0.005 ft |
| Selected paint polygons on sheet 40, maximum nearest vertex error | 16 | 0.001 ft |

These small residuals test transcription against the same plan vectors used to build the records. They do not measure field accuracy. The curb and paint samples do not validate all edges, colors, widths or connectivity.

## Additional inputs

- data/southbound.json uses plan feet for XY pairs, plan degrees for directions and explicit inch or foot suffixes for dimensions. Sheet 23 gives the horizontal signal height and 2 in yellow border. Sheets 26 and 28 locate and describe proposed equipment. Sheet 67 gives the Type IV arm and pole schedule. Sheet 26 locates the signs and radar symbols. Pedestal positions come from data/source/p5_proposed_signals.json. See [modeling assumptions](ASSUMPTIONS.md) for the inferred dimensions and camera settings.
- Sheet 38 supplies the northwest curb return. Sheet 40 supplies the stop-bar edges, Type 22 channel island outlines and warning locations via p5b_pads records 1, 4 and 5. For paths in data/southbound.json, a pair is a line endpoint and a six-number row contains two cubic Bézier control points and the endpoint.
- data/trees.json contains compact crown locations, radii and heights in feet for 80 trees from the `p9_lidar.json` summary. Building heights use the same summary. Source is USGS 3DEP TX_Houston_B24, 2024 flight, tiles 15RTP249322, 249323, 250322 and 250323, public domain.
- data/buildings.json adapts 18 footprints from `p6_osm_buildings.json`, rounded to 0.01 ft. © OpenStreetMap contributors, [Open Database License 1.0](https://www.openstreetmap.org/copyright). The footprint data remains available here under ODbL. The runtime uses the local NAIP WebP as ground in Overview, Aerial and perspective views. The full PDF remains outside the build. Registered sheet excerpts and two credited street photos are optional runtime layers.

## Comparison inputs

- data/northbound.json extends the southbound equipment records to sheet 27. The viewer uses the same proposed equipment schedule for both junctions. Sheets 26–28 and the proposed signal records supply sign and radar locations, pedestrian pairings and push-button sign variants. The `symbolFt` values locate the radar symbols for visual checks. The modeled mounting points are calculated separately.
- data/existing.json records the arm signs, pedestrian attachments and retained signs for sheets 24–25. The local p4 and p5 signal extracts supply the existing and proposed cabinet, service, ground-box and pedestal anchors. The project checks separate pedestal and mast-mounted XY positions against those records.
- data/curbs.json contains existing and proposed concrete, grass, walks and ramp corners in plan feet. Each polygon starts with its outer ring followed by any holes. Run `python3 scripts/curbs.py` with Shapely 2.2 to rebuild it from the local pavement triangles, southbound traces, warning pads and [illustrative access boundaries](data/access.json). The script simplifies the stepped boundaries, preserves curb openings and tests all 19 pad footprints and nine ramp runs for interference after rounding. The plan overlays provide a visual check of the resulting paths.
- `src/finishes.ts` generates the ground textures locally from seeded noise and the shared edges of the two curb layouts in `data/curbs.json`. The GLBs embed the same maps, including the 512² normal tile, and include tangents. The viewer also combines the shared edge mask with fine color variation in its road shader. The web viewer can add the [optional crossing materials](#crossing-textures) to these base finishes. See [modeling assumptions](ASSUMPTIONS.md) for the illustrative finishes.
- data/markings.json uses zero-based indices into p5b_mk.json lines for selected 8 in white strokes and 6 in black contrast strokes. The lists are interpretations of the symbols on sheets 40–41. The source mesh excludes segments shorter than 0.05 ft. The S5 and S6 records identify their source sheets and positions in plan feet.
- data/bridge.json stores the USGS-derived longitudinal profile and dimensions used by `src/bridge.ts`. Plan feet use longitudinal station s, transverse offset q, and the skew coordinate v = y − 0.045x. Heights are sampled every 10 ft relative to Spring Cypress pavement. The center sample is 23.69 ft. The modeled width is 143.4 ft. Abutment records are intercept and slope for v as a function of q. Girders, bents, caps and banks are illustrative.
- data/cameras.json stores four driver and three pedestrian presets. The source field preserves each camera ID. Positions use Three.js metres, directions use the same axes, and sensor and lens dimensions are in millimetres. The same presets work in all four comparison modes.

## Paint, sheets, photos and exports

- Run `python3 scripts/paint.py` from the repository root with PyMuPDF 2.2 and Shapely 2.2. The reviewed PDF drawing ranges in the script refer to this exact extract. Inspect them again after any parser or PDF change. The output `data/paint.json` keys each feature by condition, equipment type, sheet and drawing number. Each polygon uses an outer ring followed by holes, in plan feet.
- Cubic curves are sampled in 16 steps. Strokes use flat caps and the selected plan widths. Dashed guides use the drawing dash lengths converted to feet. The script keeps separate subpaths in compound fills and records 128 letters for ONLY, 34 letters for the two LEFT TURN LANE AHEAD sequences and 58 arrow symbols. The optional audit checks the current sheet 40 ring coordinates. The 129 marker instances use the centers in `data/source/p5b_mk.json`. See [assumptions](ASSUMPTIONS.md) for line color interpretations.
- The same script renders grayscale excerpts from sheets 24–27 and 38–41 at three pixels per PDF point. `data/layers.json` records left, top, width and height in plan feet after pixel rounding. The eight images in `data/sheets/` retain TxDOT drawing content and are for independent review.
- `data/photos.json` adapts the two pinhole camera poses and fixed lens calibration from the source project's `work/p9_photos/p9_cams.json`. Positions are plan feet. Basis columns give right, down and forward in plan space. The undistorted 3840 × 2160 frames were resized by 0.5 and cropped to their top 960 rows after resizing. The viewer fits the 1920 × 960 assets at 2:1 with a 778.649 px focal length and optical center at (960, 540), measured from the top-left image edge. The same fixed lens puts the modeled northbound pole H top and base and southbound pole C top and arm root within 14 image pixels of the saved photo picks. The photos and derived photo screenshot retain the Mapillary credits and CC BY-SA 4.0 terms given above.
- `data/demo.json` contains illustrative lane endpoints, stop stations expressed as plan X in feet, pole groups, cycle length in seconds and two walking segments in plan feet. Each walker references a segment by zero-based index. Start and end offsets to the right of travel and target step lengths are in metres. Delays are in seconds from the walk indication. The schedule is a demonstration choice. The signal positions remain those in signals.json.
- `scripts/earth.py` uses the plan origin and rotation listed above, then converts UTM 15N to longitude and latitude with pyproj. `scripts/model.ts` uses the same local site builder as the viewer. The downloadable models contain geometry from this project and its credited sources. The browser build and HTML file include software credits.

## Daylight and surrounding terrain

- The project generates zinc mottling, lens and foliage patterns and contact shading locally from canvas graphics and deterministic noise. The browser filters its own sky and ground shader into a local environment map for daylight reflections. The web edition can substitute a locally prepared HDR sky in daylight. Its [two street reflection captures](src/streetReflections.ts) reuse the modeled bridge, the ODbL building shells and the 80 USGS crown records described above. These temporary textures use [illustrative colours and positions](ASSUMPTIONS.md#bridge-daylight-volume) and contain no street-photo pixels. The contact shader uses the modeled foundation diameter and the pedestal and cabinet slab widths at the equipment anchors. All assets load locally. The GLBs carry the material maps, including the seeded formwork colour and relief in `src/finishes.ts`, and the bridge vertex shading. Reflections, contact decals and the reduction in pavement fill beneath the bridge are viewer effects.
- Sheet 23 calls for articulating signal brackets, black housings and a 2 in yellow border on the vehicle backplates. Sheet 28 shows the H and R arrows and the S1–S4 panels. Sheet 67 lists pole connection hardware. The additional collars, rails, fasteners and glazing in `src/equipment.ts` illustrate those connections. Their shapes and finish are assumptions.
- `src/trees.ts` places the three crown forms using the same 80 records in `data/trees.json`. `src/context.ts` builds shells from the 18 credited building records. `src/approaches.ts` derives its aerial coordinates from the registered NAIP plane and continues the roads outside the drawing limits. See [modeling assumptions](ASSUMPTIONS.md) for these visual choices.
- `data/approaches.json` records six illustrative extensions in plan feet. Each row gives east, north and width along the cross axis. They use the registered aerial as a visual guide, including the eastward curve, and avoid the recorded trunk centers. These are independent of the TxDOT pavement and markings on sheets 38–41.

## Roadside utilities

[Utility plan data](data/utilities.json) records the centres of four power-pole circles on sheet 38 and five on 39, in registered east and north feet. The PP and PP/T legend on sheets 24–25 distinguishes power poles from poles with transformers. The two PP/T centres are (−224.31, −79.64) ft at the southbound junction and (197.75, 112.97) ft at the northbound junction. Sheets 40–41 repeat those symbols. Sheets 26–27 show generic PP at those points. The electrical services, controllers and battery use the separate [equipment records](data/existing.json).

Each drawing index refers to PyMuPDF 2.2 `get_drawings()` on the specified sheet of the [bid extract](data/reference/SH249_Select_Sheets.pdf). Pole centres use the bounding boxes of four-curve circles. Route references identify thin dashed segments meeting the circles. Interpreting them as overhead runs is an inference. The two local photos show the general character of the lines. See [assumptions](ASSUMPTIONS.md#roadside-detail) for the sheet break, inferred supports and unrecorded hardware.

`python3 scripts/check.py --pdf` compares the nine source centres and 18 repeated circles on 24–27 and 40–41. It checks the dashed endpoints and writes `utilities-38.png` and `utilities-39.png` under `test-results/plans/`. Pink marks labeled poles, orange marks inferred supports and blue traces modeled connections. The [street geometry](src/utilities.ts) uses original procedural meshes and lines.

## Crossing textures

The [street shader](src/crossing-concrete.glsl) derives slab variation, joint sealant and repair tones from the generated concrete tile coordinates and the aggregate below. Gutter deposits use the intersection of the existing and proposed curb masks. [Hardware finishes](src/streetDetails.ts) reuse the generated zinc map and the same aggregate for weathering. All of these finishes are [illustrative](ASSUMPTIONS.md#crossing-materials). They use no additional imagery or field records.

The web edition uses [Kloofendal 38d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) by Greg Zaal, with sky edits by Jarod Guest, and [Concrete Floor 01](https://polyhaven.com/a/concrete_floor_01) by Rob Tuytel. Both are [Poly Haven CC0 assets](https://polyhaven.com/license). These are illustrative materials, unrelated to site measurements. The sky appears in daylight and filtered reflections. The night preset uses its cloud pattern. The pavement treatment follows the eye across both junctions and the connecting road. The four example paths in `data/demo.json` supply illustrative wear directions. [Street detail](src/streetDetails.ts) also uses the same colour image on mast foundations, pedestal bases and cabinet slabs at both junctions. Cabinet trims, cable loops and joint bands are generated locally from the existing anchors and bridge profile. See [modeling assumptions](ASSUMPTIONS.md#street-shadows-and-equipment-detail). PNGs saved with the pack credit the artists. The standalone HTML, both GLBs and KMZ exclude the pack.

| Original input | Download bytes | Local derivative in [data/crossing/](data/crossing/) | Bytes |
| --- | ---: | --- | ---: |
| [4096 × 2048 Radiance HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/kloofendal_38d_partly_cloudy_puresky_4k.hdr) | 20,462,635 | `kloofendal.webp` · 4096 × 1024 upper hemisphere, solar peak compressed and cube-root encoded, lossless WebP | 2,062,542 |
| [2048² diffuse JPEG](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/concrete_floor_01/concrete_floor_01_diff_2k.jpg) | 2,967,720 | `aggregate.webp` · 1024² sRGB, quality 0.94 | 564,800 |
| [2048² OpenGL normal JPEG](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/concrete_floor_01/concrete_floor_01_nor_gl_2k.jpg) and [2048² roughness JPEG](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/concrete_floor_01/concrete_floor_01_rough_2k.jpg) | 3,261,423 and 1,488,360 | `relief.png` · 1024², tangent X/Y in red and green, roughness in blue, linear data | 2,707,832 |

[Preparation script](scripts/prepare-crossing.mjs) pins all four source SHA-256 hashes. To regenerate, save the linked files with their original names in the ignored `visual-review/crossing-inputs/` directory. With the project dependencies and Playwright Chromium installed, run `node scripts/prepare-crossing.mjs visual-review/crossing-inputs`. It checks the inputs before writing the derivatives and prints output hashes. No original downloads are required for normal builds. See [shading assumptions](ASSUMPTIONS.md#crossing-materials).

## Presentation sky

[Rocky Ridge (Pure Sky)](https://polyhaven.com/a/rocky_ridge_puresky) by Greg Zaal, with sky edits by Jarod Guest, [Poly Haven CC0](https://polyhaven.com/license). The [4096 × 2048 Radiance HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/rocky_ridge_puresky_4k.hdr) is 18,336,135 bytes with SHA-256 `82efe60eea01151530c16f841270bfbdb5dd5eafdc3f285fb3cc368d8c0a7501`. Save it under its original name in the ignored `visual-review/presentation6/` directory and run `node scripts/prepare-sunrise.mjs visual-review/presentation6` with Playwright Chromium installed.

The [shared encoder](scripts/upper-sky.mjs) isolates the upper hemisphere, compresses the bright solar core and cube-root encodes linear radiance. The [lossless 4096 × 1024 WebP](data/presentation/rocky-ridge.webp) is 2,185,176 bytes with SHA-256 `42a31cb42c11fd04c118b1a8e89e033e4939dda8ed8b5ecd095b963920185865`. The web viewer loads it once on first Low sun street use for the sky and filtered reflections. Night reuses the [Kloofendal](#crossing-textures) cloud pattern. Both skies use [illustrative lighting](ASSUMPTIONS.md#presentation-lighting). Saved PNGs credit the artists. The standalone HTML, GLBs and KMZ omit these textures.

## Roadside foliage

The web edition uses two [Poly Haven CC0 assets](https://polyhaven.com/license). [Tree Small 02](https://polyhaven.com/a/tree_small_02) is by Rico Cilliers. [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) is by Rob Tuytel (photography) and Rico Cilliers (modeling). We use only the following RGBA textures. Tree forms and dimensions are separate from the source meshes.

| Input, 1024² PNG | Download bytes | SHA-256 |
| --- | ---: | --- |
| [Tree Small 02 leaves](https://dl.polyhaven.org/file/ph-assets/Models/png/1k/tree_small_02/tree_small_02_leaves_diff_1k.png) | 2,338,424 | `d3fc48522c76aa1f91076c6b86f302669822ebe4e2acabd67d42c4d57eaa5ba0` |
| [Pine Tree 01 twig](https://dl.polyhaven.org/file/ph-assets/Models/png/1k/pine_tree_01/pine_tree_01_twig_diff_1k.png) | 3,208,228 | `d02c031de64b8ad671f3dd0da19870fa4783d912ae6674aeab0702871deeaeaa` |

Save both originals under their linked names in the ignored `visual-review/tree-inputs/` folder. Run `node scripts/prepare-foliage.mjs visual-review/tree-inputs` with Playwright Chromium to check the hashes, isolate a leafy stem and a pine twig, and assemble two branching sprays. The [1024 × 512 WebP atlas](data/foliage/branches.webp) uses quality 0.95 and occupies 216,804 bytes. Its SHA-256 is `d93887ceca4eb2e9766ddd80da2e430488b260a83a86e2350285f9b791c52d86`.

The [bank finish](src/embankments.ts) uses the existing generated grass map, the low edges of the modeled banks and the shared grass rings in `data/curbs.json` from sheets 38–41. The [blade clusters](src/verge.ts) use the same rings. Their placement, soil colours, mowing pattern and the shading through the branch atlas are [illustrative](ASSUMPTIONS.md#roadside-detail). No new image or elevation inputs are required.

The [northbound shrub bed](src/foliage.ts) reuses the Tree Small 02 half of the atlas. The shared turf outlines provide a clearance check for the [illustrative planting](ASSUMPTIONS.md#roadside-detail). The seven shrubs are separate from the 80 USGS crown records.

During the traffic demo, [leaf motion](src/foliage.ts) uses the existing atlas coordinates and the cycle in `data/demo.json`. See [traffic assumptions](ASSUMPTIONS.md#traffic-detail). The atlas loads on first street use. Both layouts and subsequent Overview views share it. The original generated trees remain available without the atlas. The standalone HTML includes the shared parking. The atlas, extra planting, wheel stops and lot lighting remain exclusive to web street views. The GLBs and KMZ omit parking and planting. Saved PNGs with the new trees credit both artists. A locally generated 1024 × 128 strip of sky, tree silhouettes and ground colours supplies a moving reflection in the glass. It uses no additional image source. The eight detailed storefronts keep the ODbL footprints and USGS heights. See [placement and shading assumptions](ASSUMPTIONS.md#roadside-detail).

## Commercial surroundings

[Access geometry](data/access.json) uses plan feet. The adjoining returns on sheets 38 and 39 and the corresponding proposed sheets 40 and 41 provide the road-side context. For example, sheet 38 drawings 434 and 439 bound the west driveway near X −324 ft. Sheet 39 drawings 796–801 and 899 bound the raised strip between two openings east of the bridge. The sheet field identifies the adjacent existing drawing. It does not establish a private property boundary or surveyed driveway width.

The [USDA 2022 aerial](#inputs) provided the visual guide for all four private lot polygons, their frontage connections, the west median continuation and the road tapers. The [generator](scripts/curbs.py) cuts the polygons out of the raised ground before applying either layout and checks each stall against the building footprints and recorded trunk centres. [Approach rendering](src/approaches.ts) samples the same outlines for verge clearances. [Aerial view](src/viewer.ts) reuses the local image and its plane geometry with the backdrop tint removed while the reference button is held. No Google imagery is packaged or requested.

The [frontages](src/context.ts) reuse the eight selected rings and their existing edge indices from the 18 ODbL footprints credited above. The roof heights still come from the USGS summary. The registered USDA NAIP image guided the general distribution of distant roof silhouettes. The two credited street photos show parked vehicles, low storefronts and planting along the corridor. No business names, pixels, door measurements or vehicle locations were taken from them.

The [canopy cap](src/facades.ts) uses the first edge of OSM `254607807` for orientation and the existing canopy for its width and projection. The [profile and finish](ASSUMPTIONS.md#commercial-surroundings) are original procedural geometry and vertex colours. No additional imagery or third-party model is used.

[Generated parking](src/parking.ts) uses this project's [procedural body shape](src/coachwork.ts) with simpler wheel arches, separate body paint and trim. These cars remain available offline and while detailed models load. The additional trees use existing local foliage, including the generated horizon cutout. No new image assets or building records are required. See [commercial surroundings assumptions](ASSUMPTIONS.md#commercial-surroundings).

[Nearby parked cars](src/parkedModel.ts) adapt the **Luxury SUV** and **Executive Sedan** by vinish.dev under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [originals, dimensions and hashes](#close-traffic-and-walkers). With those two original GLBs in `visual-review/actors/`, run `node scripts/prepare-traffic.mjs --parking`. The [parking pass](scripts/parked-mesh.mjs) bakes trim colours, reduces triangles with meshoptimizer and protects paint and window borders. The viewer centres each car over its original stall, adjusts glass and paint, and adds a generated contact shadow. Both files embed their source credits.

| Static adaptation in [data/parking/](data/parking/) | Bytes | Triangles per car |
| --- | ---: | ---: |
| `parked-executive-sedan.gltf` | 922,783 | 77,319 |
| `parked-luxury-suv.gltf` | 990,068 | 80,461 |

## Bridge daylight volume

[Indirect daylight](data/daylight/indirect.png) is a locally generated 56 × 864 PNG of 84,486 bytes. It uses Three.js, the site's bridge geometry and the [Kloofendal sky derivative](#crossing-textures) by Greg Zaal and Jarod Guest, Poly Haven CC0. Each RGB channel stores the square root of irradiance divided by four, computed as `sqrt(max(E, 0) / 4)`. Each direction has three horizontal slices. The directions are −X, +X, −Y, +Y, −Z and +Z in Three.js coordinates. The [manifest](data/daylight/manifest.json) pins the PNG and its inputs. Vite checks these independently of the shaft map. See [preparation and review](#regenerate-bridge-lighting) and [assumptions](ASSUMPTIONS.md#bridge-daylight-volume).

The web viewer requests this asset on first street use. Its effects appear under and near the bridge in daylight. The sky credit accompanies saved PNGs. The standalone HTML, both GLBs and KMZ omit the volume. The [shaft map](#column-lightmap) supplies the directional shaft lighting in the viewer.

## Navigation and movement

The Staubbach Falls [rendering notes](https://github.com/bhavani2-c/staubbach-falls/blob/main/docs/staubbach.md#rendering-notes) and [film notes](https://github.com/bhavani2-c/staubbach-falls/blob/main/film/README.md) informed the lighting and camera composition.

- The location map draws the shared grass boundaries from `data/curbs.json` and the deck axis and width from `data/bridge.json`. The camera marker converts Three.js X and Z metres to east and downward screen feet with plan north up. The equipment summaries use `data/signals.json`, grouped by sheets 24–27.
- The [cinematic tour](src/cinematic.ts) reuses the southbound driver and west crosswalk cameras from `data/cameras.json`, the Overview and Pole A presets and the [bridge review pose](README.md#desktop-review). Both driver holds use the same stop position. The [camera moves and timing](ASSUMPTIONS.md#navigation-and-motion-details) are presentation choices. The tour adds no imagery, sound or traffic assets.
- The island walk connects the Channel and Crosswalk positions and directions in `data/cameras.json`. Two intermediate points use midpoints of the island sidewalk edges from `data/southbound.json` on sheet 40. See [assumptions](ASSUMPTIONS.md) for the interpolated route and example movement.
- The project generates the fallback vehicles and pedestrians, soft shadows, light patterns and location graphic locally. See [close traffic and walkers](#close-traffic-and-walkers) for the web models. Saved PNGs include the applicable source credits. Street-photo exports and the gallery photo retain graharg’s Mapillary attribution, source link, modifications and CC BY-SA 4.0 license.

## Column lightmap

- The [shaft irradiance map](data/shaft-light.png) is an original Three.js bake, 240 × 240 pixels, 45,958 bytes. The [manifest](data/shaft-light.json) pins its SHA-256, the receiver, chart layout and capture inputs. The [baker](scripts/prepare-shafts.ts) samples the fixed structure in the [daylight capture](#bridge-daylight-volume), including the Kloofendal sky by Greg Zaal and Jarod Guest, Poly Haven CC0. It includes no photo pixels, aerial, markings or equipment. Each RGB channel stores `sqrt(max(E,0) / π)`. [Chart coordinates](src/shaftCharts.ts) start at the bottom of each face in the first PNG rows. See [regeneration and acceptance](#regenerate-bridge-lighting).
- Both layouts share this map, embedded in the web and standalone viewers. A missing optional sky pack leaves this precomputed result available. Changing a present sky, geometry, capture or chart input disables the affected bake until regenerated. The GLBs and KMZ omit the map.

### Regenerate bridge lighting

The [manifest checks](scripts/daylight-manifest.mjs) disable stale lightmaps when the bridge, sky, lighting, capture inputs or Three.js version changes. Capture requires the local [Kloofendal sky](#crossing-textures), floating-point render targets, linear float filtering and support for textures at least 8,064 rows tall.

1. Choose a fresh review label in place of `daylight-review`. Build the capture tools and generate three daylight passes and the shaft map.

   ```sh
   npx vite build --config scripts/probe.config.mjs
   node scripts/visual-review.mjs daylight-review bake
   ```

2. Inspect the PNGs and hashes in `visual-review/daylight-review/`. With valid maps in the regular build, run `npm run build` followed by `node scripts/visual-review.mjs daylight-review daylight`. Open the resulting comparison in `visual-review/daylight-review/index.html`.
3. Accept each reviewed output separately. The [acceptance script](scripts/accept-daylight.mjs) checks the inputs and output hashes before replacing the maps and manifests. The current daylight field uses two extra bounces.

   ```sh
   node scripts/accept-daylight.mjs visual-review/daylight-review 2
   node scripts/accept-daylight.mjs visual-review/daylight-review shafts
   ```

4. Rebuild, repeat the [desktop review](README.md#desktop-review) in both layouts and check the standalone export.

## Close traffic and walkers

The optional demo uses original, unbranded models by **vinish.dev** under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [realistic cars](https://vinish.dev/free-3d-models/realistic-cars), [pickup trucks](https://vinish.dev/free-3d-models/pickups-and-suvs) and [casual people](https://vinish.dev/free-3d-models/casual-people) listings and the five GLB credit records agree. We use the supplied meshes, rigs and embedded material textures. The viewer supplies its own animation. These models do not identify actual traffic or pedestrians at this location.

| Original by vinish.dev | Source bytes | Local text glTF in [data/traffic/](data/traffic/) | Bytes | Dimensions in metres |
| --- | ---: | --- | ---: | --- |
| [Luxury SUV](https://models.vinish.dev/realistic-cars/luxury-suv.glb) | 4,459,420 | `luxury-suv.gltf` | 2,502,695 | 4.965 × 2.354 × 1.848, wheel radius 0.390 |
| [Executive Sedan](https://models.vinish.dev/realistic-cars/executive-sedan.glb) | 3,810,216 | `executive-sedan.gltf` | 2,192,901 | 5.009 × 2.165 × 1.498, wheel radius 0.345 |
| [Crew Cab Pickup](https://vinish-models.pages.dev/pickups-and-suvs/crew-cab-pickup.glb) | 4,724,232 | `crew-cab-pickup.gltf` | 2,577,663 | 5.718 × 2.294 × 1.943, wheel radius 0.405 |
| [Man with Backpack](https://vinish-models.pages.dev/casual-people/man-with-backpack.glb) | 984,476 | `man-with-backpack.gltf` | 667,240 | 1.774 rest height including hair |
| [Woman in Denim Jacket](https://vinish-models.pages.dev/casual-people/woman-in-denim-jacket.glb) | 895,952 | `woman-in-denim-jacket.gltf` | 595,398 | 1.689 rest height including hair |

Vehicle dimensions are length, mirror-inclusive width and overall height. The [preparation script](scripts/prepare-traffic.mjs) pins the five original SHA-256 hashes. To regenerate, save the linked GLBs under their original names in the ignored `visual-review/actors/` directory. Run `npm ci` and `node scripts/prepare-traffic.mjs`. glTF Transform batches plain trim by finish with vertex colours, removes animation clips, rounds positions to a common 1/8192 m grid, quantizes attributes and compresses the geometry with meshoptimizer. Each file embeds its textures, geometry and credit. The web viewer bundles Three.js's local meshopt decoder in the lazy traffic module.

The [westbound SUV](src/suvDetail.ts) adds original geometry for two crossbars and a roof box to one moving instance of the Luxury SUV. The local model's roof rails guide the fit. It reuses the same glTF, wheel pivots and lamp materials. The additions use vertex colours and require no further image or model files.

The [detailed walkers](src/walkerDetail.ts) adapt the supplied heads and hand geometry, change clothing colours and reuse the embedded sneaker fabric for the shirt and jackets. The cap, sunglasses, hood, fingers and other accessories use local geometry. Two instances of Woman in Denim Jacket share a single local file, with [independent poses](src/walkerRig.ts). The west crossing now requests that 595,398-byte file when the demo runs nearby.

[Runtime changes](ASSUMPTIONS.md#traffic-detail) include vehicle centring, wheel motion, glazing, paint, seat and lamp changes, hair roughness, a rebuilt backpack and new joint motion. The optional example requests moving models by proximity. Street views can request the two static parking adaptations independently. [Actor loading](src/trafficDetail.ts) relies on each local glTF being self-contained so decoding can wait for a turn in the [preparation queue](src/trafficModels.ts). Saved PNGs identify the active models. The standalone HTML, static GLBs and KMZ exclude these assets and decoder. Exported credits include the changes, author, licence and sources.

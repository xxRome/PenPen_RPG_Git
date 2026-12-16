# PenPen RPG — Master Map Revamp Specification

Baseline: **v30.12.0-preview.1** (historical details below; latest Sector 1 addendum supersedes prior statuses), all four active CCL sectors installed. See `docs/PenPen_RPG_v30.10_Handover.md` for visual limitations.

37 active maps, 36 in revamp scope; Hougang Village excluded. All 36 have template geometry and panoramas installed (13 NEL, 23 CCL); Sector 4 art is provisional. Installation is not a claim of visual approval or exact landmark fidelity.

## Templates

| Type | Description | Background width × height | Elevated levels | Landmarks |
|---|---|---:|---:|---:|
| A | Long / medium | 4000 × 1800 | 3 | 3 |
| B | Medium / medium | 3200 × 1800 | 3 | 3 |
| C | Long / tall | 4000 × 2400 | 4 | 3 |
| D | Short / medium | 2400 × 1800 | 2–3 (default 3) | 2 |

Map dimensions below are world-unit length × height of highest platform above street (not maximum jump height or art height). Standard hunting maps use 156-unit platform spacing; town/interchange maps use 164. Preserve three levels on short NEL towns to retain transfer/stamp access. Target tallest main landmark ≈ highest platform + 1.5 × spacing. 3-level hunting/town targets 702/738; 4-level hunting/town targets 858/902. Punggol Coast's approved composition is ~740; retain it. Current → planned values are shown explicitly.


## NEL

| Area (ID, entry Lv) | Current map L × upper | Current layout → target | Target map L × upper | Current art px → target art px | Landmarks/buildings (revamp) | Area notes |
|---|---:|---|---:|---|---|---|
| Punggol Coast (9, Lv1) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 → 3,200 × 1,800 | Punggol Digital District; SIT Campus; Punggol Coast Mall | Early combat/tutorial. Modern green campus; approved final-style pilot; no redraw, Q88 runtime re-encode only. |
| Punggol (3, Lv3) | 4,000 × 468 | A (applied) | 4,000 × 468 | 4,000 × 1,800 → 4,000 × 1,800 | Waterway Point; Punggol Waterway Park; SAFRA Punggol | Waterfront combat; residential skyline, landscaped paths and waterways. v30.5 artwork installed; visual review pending. |
| Sengkang (2, Lv5) | 4,000 × 468 | A (applied) | 4,000 × 468 | 4,000 × 1,800 → 4,000 × 1,800 | Compass One; Sengkang Riverside Park; Sengkang Sculpture Park | Residential combat; town centre, parkland and distant HDB. v30.5 artwork installed; visual review pending. |
| Buangkok (8, Lv7) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 → 3,200 × 1,800 | Kampong Lorong Buangkok; Sengkang Grand Mall; Buangkok MRT | Combat; transition from traditional kampong to modern estate. v30.5 artwork installed; visual review pending. |
| Hougang Village (0, Lv10) | 4,005 × 492 | Protected custom | 4,005 × 492 | 4,860 × 850 → 4,860 × 850 | Unchanged | Safe family home. Preserve original art, dimensions, services and geometry exactly. |
| Hougang Central (1, Lv12) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 → 3,200 × 1,800 | Hougang Mall; Hougang Central Bus Interchange; Hougang Central HDB blocks | Heartland commercial combat; retain bus link to home. v30.5 artwork installed; visual review pending. |
| Serangoon NEL (4, Lv16) | 2,400 × 492 | D (applied) | 2,400 × 492 | 2,400 × 1,800 → 2,400 × 1,800 | NEX; Serangoon MRT interchange | Mob-free NEL interchange; compact mall and station scene. v30.5 artwork installed; visual review pending. |
| Boon Keng (10, Lv19) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 | Bendemeer Market and Food Centre; Kallang River; Boon Keng HDB blocks | Heartland combat; older residential blocks and riverside. Batch 2 art installed; awaiting visual approval. |
| Little India (5, Lv24) | 2,400 × 492 | D (applied) | 2,400 × 492 | 2,400 × 1,800 | Tekka Centre; Sri Veeramakaliamman Temple | Heritage market with optional patrols; retain third platform for transfers and stamps. Batch 2 art installed; awaiting visual approval. |
| Dhoby Ghaut NEL (6, Lv28) | 3,200 × 492 | B (applied) | 3,200 × 492 | 3,200 × 1,800 | Plaza Singapura; The Cathay; Istana Park | Mob-free NEL interchange; revised signages and approved composition installed. |
| Clarke Quay (7, Lv32) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 | Riverside shophouses; Read Bridge; Clarke Quay waterfront | Riverside combat; warm dusk lighting and heritage façades. Batch 2 art installed; awaiting visual approval. |
| Chinatown (11, Lv38) | 2,400 × 492 | D (applied) | 2,400 × 492 | 2,400 × 1,800 | Buddha Tooth Relic Temple; People’s Park Complex | Heritage exploration with optional patrols; retain stamps and transfer landings. Batch 2 art installed; awaiting visual approval. |
| Outram Park (12, Lv42) | 3,200 × 492 | B (applied) | 3,200 × 492 | 3,200 × 1,800 | Singapore General Hospital; Police Cantonment Complex; Pearl’s Hill City Park | Medical-themed combat/interchange; hillside greenery; retain shops and stamps. |
| HarbourFront NEL (13, Lv50) | 2,400 × 492 | D (applied) | 2,400 × 492 | 2,400 × 1,800 | VivoCity; HarbourFront Centre | Safe NEL endpoint; preserve elevated entrance into CCL. |

## CCL Sector 1 — Southern Coast

| Area (ID, entry Lv) | Current map L × upper | Current layout → target | Target map L × upper | Current art px → target art px | Landmarks/buildings (revamp) | Area notes |
|---|---:|---|---:|---|---|---|
| HarbourFront CCL (33, Lv50) | 4,000 × 624 | C (applied) | 4,000 × 624 | 4,000 × 2,400 → 4,000 × 2,400 | VivoCity; HarbourFront Centre; Singapore Cable Car | Tourism and harbour combat; cable cars above waterfront; separate NEL map. New blue-hour scene installed; dry foreground and estimated height 899 (target 858). |
| Keppel (34, Lv52) | 4,000 × 468 | A (applied) | 4,000 × 468 | 4,000 × 1,800 → 4,000 × 1,800 | Keppel Distripark; Singapore Art Museum at Tanjong Pagar Distripark; Church of St Teresa | Port and freight combat; cranes, warehouses and heritage architecture. Source composition reframed in v30.10.1; visual approval pending. |
| Telok Blangah (35, Lv54) | 4,000 × 624 | C (applied) | 4,000 × 624 | 4,000 × 2,400 → 4,000 × 2,400 | Henderson Waves; Alkaff Mansion; Telok Blangah Hill Park | Latest user-supplied named WebP installed in v30.11.2; geometry unchanged. |
| Labrador Park (29, Lv56) | 4,000 × 468 | A (applied) | 4,000 × 468 | 4,000 × 1,800 → 4,000 × 1,800 | Dragon's Teeth Gate; Berlayer Creek; Fort Labrador | Latest user-supplied named WebP installed in v30.11.2; geometry unchanged. |
| Pasir Panjang (36, Lv58) | 4,000 × 468 | A (applied) | 4,000 × 468 | 4,000 × 1,800 → 4,000 × 1,800 | Pasir Panjang Food Centre; Reflections at Bukit Chandu; Pasir Panjang Wholesale Centre | Latest user-supplied named WebP installed in v30.11.2; geometry unchanged. |

## CCL Sector 2 — Heritage, Research and Education

| Area (ID, entry Lv) | Current map L × upper | Current layout → target | Target map L × upper | Current art px → target art px | Landmarks/buildings (revamp) | Area notes |
|---|---:|---|---:|---|---|---|
| Haw Par Villa (28, Lv60) | 4,000 × 468 | A (applied) | 4,000 × 468 | 4,000 × 1,800 → 4,000 × 1,800 | Entrance arch; Ten Courts of Hell complex; Mythological statue gardens |Mythology combat; ornate entrance, statues and temple-like structures. Provisional art: arch, cave and statues present; arch height above target. |
| Kent Ridge (27, Lv62) | 4,000 × 624 | C (applied) | 4,000 × 624 | 4,000 × 2,400 → 4,000 × 2,400 | NUS campus; National University Hospital; Kent Ridge Park |University and medical research combat; hillside campus. Provisional art: wooded campus scene, NUH not recognisable. |
| one-north (26, Lv64) | 4,000 × 624 | C (applied) | 4,000 × 624 | 4,000 × 2,400 → 4,000 × 2,400 | Fusionopolis; Biopolis; Mediapolis |Science/technology combat; tall research buildings. Pilot geometry done; art refresh pending. Provisional art: twin towers/skybridge are illustrative, Biopolis and Mediapolis not distinct. |
| Buona Vista (25, Lv66) | 4,000 × 656 | C (applied) | 4,000 × 656 | 4,000 × 2,400 → 4,000 × 2,400 | The Star Vista; Ministry of Education; Buona Vista MRT interchange |Interchange combat; protected shops. Correct old Rochester Park imagery to requested MRT scene. Provisional art: transit-like scene; Star Vista, MOE and station likeness not met. |
| Holland Village (24, Lv68) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 → 3,200 × 1,800 | Lorong Mambong shophouses; Holland Village Market and Food Centre; Holland Village windmill motif |Cafe and shophouse combat; add windmill as decorative motif, not literal landmark. Provisional art: shophouses; identifiable market and windmill motif missing. |
| Botanic Gardens (23, Lv70) | 4,000 × 492 | A (applied) | 4,000 × 492 | 4,000 × 1,800 → 4,000 × 1,800 | National Orchid Garden; Bandstand; Swan Lake |Garden combat/interchange; protected shops, orchids, gazebo and lake. Provisional art: gazebo and garden pavilion; Swan Lake missing. |

## CCL Sector 3 — Residential and Industrial Heartlands

| Area (ID, entry Lv) | Current map L × upper | Current layout → target | Target map L × upper | Current art px → target art px | Landmarks/buildings (revamp) | Area notes |
|---|---:|---|---:|---|---|---|
| Bishan (21, Lv72) | 4,000 × 492 | A (applied) | 4,000 × 492 | 4,000 × 1,800 → 4,000 × 1,800 | Junction 8; Bishan Stadium; Bishan–Ang Mo Kio Park | Sports and park combat/interchange; protected shops. Previously generated artwork installed; visual approval pending. |
| Lorong Chuan (37, Lv74) | 3,200 × 468 | B (applied) | 3,200 × 468 | 3,200 × 1,800 → 3,200 × 1,800 | New Tech Park / NTP+; Australian International School; St Gabriel's Primary School | School/business park combat; replace low-resolution first-pass art. Previously generated artwork installed; visual approval pending. |
| Serangoon CCL (38, Lv76) | 4,000 × 656 | C (applied) | 4,000 × 656 | 4,000 × 2,400 → 4,000 × 2,400 | NEX; Serangoon MRT interchange; Serangoon Central HDB estate | Separate CCL shopping combat district; protected shops; clearly depict MRT entrance. Previously generated artwork installed; visual approval pending. |
| Tai Seng (39, Lv78) | 4,000 × 624 | C (applied) | 4,000 × 624 | 4,000 × 2,400 → 4,000 × 2,400 | 18 Tai Seng; BreadTalk IHQ building; Paya Lebar iPark | Industrial combat; office/warehouse façades; replace low-resolution first-pass art. Previously generated artwork installed; visual approval pending. |
| MacPherson (20, Lv80) | 3,200 × 492 | B (applied) | 3,200 × 492 | 3,200 × 1,800 → 3,200 × 1,800 | Circuit Road HDB estate; Circuit Road Food Centre; MacPherson industrial workshops | Older HDB/industrial combat; protected shops, market and workshops. Previously generated artwork installed; visual approval pending. |
| Paya Lebar (19, Lv82) | 4,000 × 656 | C (applied) | 4,000 × 656 | 4,000 × 2,400 → 4,000 × 2,400 | Paya Lebar Quarter; Paya Lebar Square; SingPost Centre | Commercial/logistics combat; protected shops; make all three complexes recognisable. Previously generated artwork installed; visual approval pending. |

## Rollout status

Geometry and new-style panoramas installed: all thirty in-scope maps (13 NEL and 17 CCL). Hougang Village unchanged. Sector 2 retains provisional art; Sector 3 uses the six supplied generations and remains pending visual review. Sector 4 is now playable in v30.12 preview. Sector 5 remains inactive.

## Reusable map background generation and implementation prompt

Use PenPen RPG v30.7.1 (or the latest verified version supplied) and the attached master map revamp specification as the authoritative design brief. Apply changes ONLY to the map(s) I explicitly name.

Visual reference: use the original approved Punggol Coast image (`docs/art-reference/punggol-coast-approved.png`) as the primary art-style reference. Generate a single standalone semi-realistic, painterly anime environment illustration per map. Maintain natural daylight or appropriate area-specific lighting, realistic shadows, refined architectural materials, detailed natural vegetation, subtle atmospheric depth and crisp fine detail. Avoid thick cartoon outlines, overly saturated toy-like buildings, generic architecture with labels, photographic collages and promotional boards.

Research real-world architectural reference photos for each designated landmark. Reproduce recognisable building silhouettes, façade features, roof forms, materials, colours and distinctive structures. Artistic compression of distances is allowed to fit the map; do not invent major structures as if they are real. Respect explicit artistic motifs such as the Holland Village windmill.

Use the assigned template: A 4000×1800, B 3200×1800, C 4000×2400, D 2400×1800. Three major landmarks for A/B/C, two for D, evenly distributed across a continuous scene. Use exact runtime length and background height, not the old 0.75 design-length conversion. Check actual platform spacing/height; aim for tallest main attraction ≈ highest platform + 1.5 platform spacings, with natural proportions and no forced stretching. Provide interesting upper scenery and sky/clouds, with no blank canvas. Align the street/curb at the ground edge. Use strict side-scrolling composition, not aerial or extreme perspective; no repeating landmarks, tiled backgrounds, visible panel seams, baked-in platforms, characters, monsters, NPCs, UI, captions, damage numbers, promotional text or borders. Real-world building signage is allowed.

Generate at the highest available native resolution and matching aspect ratio, preferably individually rather than in a multi-map sheet. Preserve the original source. Use proportional high-quality resampling only if needed, mild sharpening where beneficial and visually validated WebP lossy quality 88, method 6 for panoramas (thumbnails Q85). Upscaling does not create native detail. Keep the panorama world-anchored with the same camera transform as terrain; no independent horizontal or vertical parallax. Keep normal camera scrolling. Update the thumbnail and any map-specific loading artwork where used.

For implementation, preserve stable map IDs, route and campaign levels, all mobs/bosses and stats, quotas, shop/portal/stamp reachability, loot/collectible slot counts and save compatibility. If changing dimensions, use the new exact-size framework and a one-time compatible position migration with backup; never reset previous progression or access. Preserve unique layouts and protected safe zones. Do not modify Hougang Village or unrequested maps. Keep existing optimizations, cache limits and Windows BAT launcher. Before packaging, compare full panorama and street/upper-platform camera-scale crops at left, centre and right, check landmark height/likeness, ground alignment, image quality, map edges and jump/mobility headroom; verify reachability and existing/new regression tests, manifest hashes and patch overlay if applicable. Provide actual results, disclose deviations or untested behavior, and include updated documentation and the launcher in every ZIP. No public deployment unless requested.

## Future generation composition instruction
Explicitly state final canvas dimensions and aspect ratio. For three-tier combat A/B, principal landmark top about 39% of canvas height from street; upper sky/scenery about 61%. For four-tier combat C, principal landmark top about 35.75%, upper sky/scenery about 64.25%. For towns use 41% or 37.6% respectively. These are vertical height bands, not a requirement for pure sky coverage. Specify the continuous street at the bottom, no foreground water below the intended walking line, no gameplay ledges, and preserve natural scale.

## v30.10.1 Sector 1 artwork refresh preview

| harbour-cc | new generation | 4000 × 2400 | 858 | 899 | 176 |
| keppel | reframed v30.8 original | 4000 × 1800 | 702 | 1119 | 187 |
| telok | new generation | 4000 × 2400 | 858 | 1004 | 796 |
| labrador | reframed v30.8 original | 4000 × 1800 | 702 | 1018 | 202 |
| pasir | reframed v30.8 original | 4000 × 1800 | 702 | 806 | 181 |

Two new illustrations; three prior source PNGs reframed. The upper-sky joins and height deviations are not accepted as final. Use explicit dimensions and target landscape:sky ratios in future individual art generation. See the v30.10.1 handover.


## v30.11.1 approved Sector 1 artwork

# PenPen RPG v30.11.1 — Keppel final artwork update

Baseline: v30.11. User approved Telok Blangah, Labrador Park and Pasir Panjang and requested the latest Keppel illustration. No new image generation or gameplay changes.

- Keppel: latest approved port/shipyard image; final 4000×1800, proportional crop at curb. Approximate 35:65 built landscape to sky (excluding edge trees); tallest crane about 630 world units above curb. The approved source features Keppel Offshore & Marine, Keppel Shipyard and Keppel Distripark, not SAM or Church of St Teresa. This is an intentional source-specific exception to the earlier landmark list, not a change to other maps.
- Telok Blangah, Labrador Park, Pasir Panjang: exact v30.11 panoramas and thumbnails retained.
- HarbourFront CCL: restored exact approved v30.10.1 panorama and thumbnail, because v30.11 unintentionally re-encoded both. No new visual changes intended.
- All other runtime files, geometry, migration logic and launcher unchanged. No additional save migration.
- Original source archived separately; conversion script included. Historical metadata restored and historical live-art test redirected to current metadata. Native Windows/live browser tests not run.

## v30.11.2 — Latest Sector 1 approval

For the three supplied images, the user-approved composition overrides earlier iterations and height targets. Future generations use the 35:65 landmark/landscape-to-sky guideline unless otherwise specified.

# PenPen RPG v30.11.2 — Sector 1 supplied artwork update

Baseline: v30.11.1. Only Labrador Park, Telok Blangah and Pasir Panjang panoramas/thumbnails replaced with the explicitly supplied WebP images. No image generation, no geometry changes, no new save migration. Keppel and HarbourFront CCL remain byte-identical.

| Map | Stable ID | Geometry | Background | Source |
|---|---:|---:|---:|---|
| Labrador Park | 29 | 4000 × 468 | 4000 × 1800 | Labrador Park MapBackground.webp |
| Telok Blangah | 35 | 4000 × 624 | 4000 × 2400 | Telok Blangah MapBackground.webp |
| Pasir Panjang | 36 | 4000 × 468 | 4000 × 1800 | Pasir Panjang MapBackground.webp |

The uploaded images are the authoritative compositions; approximately matching the requested 35:65 vertical rule, not a measured exact ratio. Preserve their framing and road foreground; proportional Lanczos fit with negligible edge cropping only. Source WebP images are already compressed, so resizing and Q88 re-encoding cannot recover native detail. Thumbnails Q85, both method 6. No sky extension or architecture edits. See ART_METADATA_v30.11.2.json for source and output hashes.

Historical scope tests updated for the authorized changes; historical metadata and manifests retained. New strict scope test compares all runtime files against v30.11.1. No native Windows or live browser gameplay testing. See TEST_REPORT_v30.11.2.md for results.

Installation: close the game/local server, back up savefile, extract the patch over v30.11.1 or extract the complete game into a new folder and copy the savefile folder, then run Play PenPen RPG.bat.


## CCL Sector 4 — Sports and civic waterfront (v30.12 preview)

| Map | ID | Entry Lv | Type | Runtime length × highest platform | Background size | Planned landmarks |
|---|---:|---:|:---:|---:|---:|---|
| Mountbatten | 40 | 84 | B | 3,200 × 468 | 3,200 × 1,800 | Old Airport Road Food Centre; Goodman Arts Centre; Kallang Estate |
| Stadium | 17 | 86 | C | 4,000 × 624 | 4,000 × 2,400 | National Stadium; Indoor Stadium; Kallang Wave Mall |
| Nicoll Highway | 41 | 88 | C | 4,000 × 624 | 4,000 × 2,400 | Golden Mile Complex; The Concourse; Nicoll Highway Bridge |
| Promenade | 16 | 90 | C | 4,000 × 656 | 4,000 × 2,400 | Suntec City; Fountain of Wealth; Singapore Flyer |
| Esplanade | 15 | 92 | A | 4,000 × 468 | 4,000 × 1,800 | Esplanade Theatres; Jubilee Bridge; Merlion Park |
| Bras Basah | 14 | 94 | B | 3,200 × 468 | 3,200 × 1,800 | National Museum; CHIJMES; SMU |

The user requested a 35:65 vertical landmark-to-sky composition and sunset (stylized late-afternoon 5pm) across these six maps. The template assignments and combat tuning are new provisional choices because the historical handover does not fix those fields. See v30.12 handover for balance and visual deviations. Sector 5 stays reserved.

| Map | Estimated landmark band | Estimated height / target | Sky extension px | Visual issues |
|---|---:|---:|---:|---|
| Mountbatten | 41.6% | 748 / 630 | 104 | Three named landmarks present; Goodman and housing are approximate. |
| Stadium | 42.4% | 1018 / 840 | 734 | National Stadium and an approximate Indoor Stadium; Kallang Wave Mall is not recognisable. |
| Nicoll Highway | 37.2% | 894 / 840 | 1117 | Flyover/bridge and waterfront present; Golden Mile Complex and The Concourse missing. |
| Promenade | 42.6% | 1022 / 840 | 1183 | Singapore Flyer present; Suntec City and Fountain of Wealth missing; Esplanade and MBS substituted. |
| Esplanade | 40.8% | 734 / 630 | 121 | Twin theatre domes present; Jubilee Bridge approximate; Merlion Park missing. |
| Bras Basah | 41.5% | 747 / 630 | 789 | Museum dome and chapel spire present; SMU not recognisable. |


## v30.12.1 — Sector 4 user-supplied artwork update

The five files explicitly supplied by the user supersede the provisional illustrations from v30.12.0-preview.1. No regeneration or architectural edits. The original Sector 4 geometry, landmarks specification and combat tuning remain unchanged. Mountbatten remains provisional and byte-identical. Sector 5 remains reserved.

| Map | Background dimensions | Runtime map dimensions | Source | Prior target landmark:sky |
|---|---:|---:|---|---|
| Stadium | 4000 × 2400 | 4000 × 624 | Stadium MapBackground(1).webp | 30:70 |
| Nicoll Highway | 4000 × 2400 | 4000 × 624 | NicollHighway MapBackground(1).webp | 30:70 |
| Promenade | 4000 × 2400 | 4000 × 656 | Promenade MapBackground(1).webp | 35:65 |
| Esplanade | 4000 × 1800 | 4000 × 468 | Esplanade MapBackground.webp | 35:65 |
| Bras Basah | 3200 × 1800 | 3200 × 468 | BrasBasah MapBackground(1).webp | 35:65 |

User-supplied composition takes precedence over forcing exact ratios. All images scaled uniformly with bottom-aligned fit; Esplanade requires removal of 188.6 original pixels (~20% of source height) from the top sky to fit Type A. All horizontal landmark content retained. Its water foreground is intentionally preserved as supplied. No sky extensions. Previously compressed sources are archived unchanged separately, and Q88 conversion does not recover extra detail. Panoramas WebP Q88 method 6; thumbnails Q85 method 6. Exact ratio compliance and real-world architectural accuracy are not independently certified. See `ART_METADATA_v30.12.1.json` and `PenPen_RPG_v30.12.1_Handover.md`.

## v30.13.0-preview.1 — Sector 5 activation

**Baseline:** v30.12.1, verified against its 569-file manifest. Sector 5 activation authorized by the user. The six map IDs, entry levels, landmarks and enemy names follow the original v30.0 handover; the map types and dimensions follow the subsequently approved v30.13 plan. All older maps and artwork are retained except Bras Basah's new outbound portal to Dhoby Ghaut CCL. Previous references to a reserved Sector 5 above are historical and superseded by this section.

| Map | ID | Entry → exit level | Type | World width × highest platform | Panorama | Landmarks | Lighting |
|---|---:|---:|:---:|---:|---:|---|---|
| Dhoby Ghaut CCL | 42 | 96 → 98 | C | 4000 × 656 | 4000 × 2400 | Plaza Singapura; The Cathay; Istana Park | 7pm late sunset / early blue hour |
| City Hall | 43 | 98 → 100 | A | 4000 × 492 | 4000 × 1800 | National Gallery; St Andrew’s Cathedral; Raffles City | 7pm late sunset / early blue hour |
| Raffles Place | 44 | 100 → 102 | C | 4000 × 656 | 4000 × 2400 | UOB Plaza; One Raffles Place; Fullerton Hotel | 7pm late sunset / early blue hour |
| Marina Bay | 31 | 102 → 104 | C | 4000 × 656 | 4000 × 2400 | Marina One; Singapore Conference Hall; Marina Bay waterfront | 7pm late sunset / early blue hour |
| Bayfront | 32 | 104 → 106 | C | 4000 × 656 | 4000 × 2400 | Marina Bay Sands; ArtScience Museum; Supertree Grove | 7pm late sunset / early blue hour |
| Downtown | 45 | 106 → 108 | C | 4000 × 624 | 4000 × 2400 | Marina Bay Financial Centre; Asia Square; One Raffles Quay | 7pm late sunset / early blue hour |

Type A uses three 164-unit tiers for City Hall; Type C uses four 164-unit tiers in the five town-style maps other than Downtown (four 156-unit tiers). Dhoby Ghaut CCL is independent of the safe NEL Dhoby Ghaut. Town-style maps retain the established protected street shops and elevated patrols. Downtown is a hunting map. Each map uses three landmark entries, two regular species, one boss and 24 distinct local defeats before its first boss summon. Combat stats are new provisional tuning choices extending Sector 4's approximate 9% HP step.

| Map | Regular mobs | Boss | Population | Regular HP | Elite HP | Boss HP |
|---|---|---|---:|---:|---:|---:|
| Dhoby Ghaut CCL | Shopping Bag Mimic, Cinema Reel Sprite | Plaza Phantom | 98 | 685,000 | 1,644,000 | 6,550,000 |
| City Hall | Heritage Statue Golem, Gallery Frame Mimic | Civic Guardian | 100 | 750,000 | 1,800,000 | 7,150,000 |
| Raffles Place | Briefcase Mimic, Gold Coin Sprite | Bull Market Sovereign | 102 | 820,000 | 1,968,000 | 7,800,000 |
| Marina Bay | Waterfront Spirit, Luxury Yacht Mimic | Marina Leviathan | 104 | 900,000 | 2,160,000 | 8,550,000 |
| Bayfront | Supertree Spirit, Crystal Lotus Sprite | Skyline Empress | 106 | 985,000 | 2,364,000 | 9,350,000 |
| Downtown | Financial Terminal Bot, Stock Chart Sprite | Market Overlord | 108 | 1,080,000 | 2,592,000 | 10,200,000 |

### Artwork rules and deviations

Target composition remains 35:65 landscape/sky: 630/1170 px for City Hall; 840/1560 px for all Type C maps. Use 7pm late-sunset/early blue-hour lighting, actual architectural references, integrated signage, uninterrupted dry street, no gameplay ledges or UI, full-world anchored panorama. WebP Q88 method 6; thumbnails Q85 method 6. Artwork is **provisional**, not visually approved. Five full standalone generations are installed without nonuniform architectural scaling. Downtown uses an explicitly temporary generated panel-derived composition because repeated standalone attempts produced release posters. All six panoramas have correct file dimensions, but none meets the target landmark proportions. Estimated bands are approximate roof-to-image-bottom measurements and include the foreground path; foliage and perspective make these estimates approximate.

| Map | Estimated occupied lower band | Target | Visual limitation |
|---|---:|---:|---|
| Dhoby Ghaut CCL | 46.4% | 35% | Mall and cinema recognizable; Istana Park arch is approximate rather than its exact Festival Arch. |
| City Hall | 68.6% | 35% | Gallery, church and cylindrical Raffles City tower recognizable; no readable landmark signs; buildings too large. |
| Raffles Place | 65.0% | 35% | UOB and Fullerton identified; One Raffles Place is an approximate silhouette, oversized skyline. |
| Marina Bay | 64.7% | 35% | Marina One is illustrative rather than exact; hall and waterfront present; MBS appears in distance. |
| Bayfront | 58.8% | 35% | Three major silhouettes present; oversized hotel and incomplete landmark signage. |
| Downtown | 55.9% | 35% | No usable standalone generated; low-resolution environmental panel cropped from generated poster, title/UI excluded; upper sky and dry foreground borrowed from Raffles Place. Visible joins and approximate buildings. |

Architecture references searched before generation: CapitaLand Plaza Singapura (https://www.capitaland.com/sg/en/lease/mall-listing/plaza-singapura.html), NParks Istana Park (https://www.nparks.gov.sg/visit/parks/park-detail/istana-park), National Gallery exterior (https://traveltriangle.com/blog/national-gallery-singapore/), UOB Plaza (https://www.uob.com.sg/gallery/reachingforthesky.html), Marina One architect (https://a61.com.sg/projects/marina-one), MBFC gallery (https://www.mbfc.com.sg/gallery/), and additional Bayfront, City Hall and skyline reference image searches. These served as visual guidance, not proof of architectural accuracy. The generated images are illustrative composites rather than a single physically exact viewpoint. Original source PNGs and the reproducible conversion script are archived separately; Pillow and NumPy are used for artwork preparation only, not required at runtime. Distinct reused provisional sprites are assigned unique asset keys; no dedicated sprite generation in this release.

### Campaign, saves and Reborn

43 active maps: 14 NEL and 29 CCL campaign maps. Bras Basah → Dhoby Ghaut CCL → City Hall → Raffles Place → Marina Bay → Bayfront → Downtown; campaign completion level 108 (not a maximum character level). Reborn requires all 43 visits, all 29 CCL boss first clears and level ≥108, in the same round. Existing Reborn logic is dynamic over active map IDs and CCL boss flags, so expansion automatically updates the predicate and pause counter; the field guide was corrected to explicitly state the new requirements. New rounds keep the existing level, family builds, gear and currencies while resetting route progress. No new save migration or scaling is required. Legacy IDs 31/32 remain archived for pre-v30 saves and do not grant new campaign travel. Retired IDs 18/22/30 remain inactive. Existing save files at Bras Basah can continue to Sector 5 after the existing boss and level gates. Native Windows, live browser gameplay and timed difficulty balancing were not tested.

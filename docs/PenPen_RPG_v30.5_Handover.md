# PenPen RPG v30.5.0 — NEL map revamp batch 1

Baseline: verified v30.4.3, reconstructed from v30.4.1 complete ZIP and v30.4.2/30.4.3 patches. All 432 baseline manifest entries matched SHA-256. Scope: Punggol (3), Sengkang (2), Buangkok (8), Hougang Central (1), Serangoon NEL (4). All other 26 map configurations and district layouts are unchanged, including protected Hougang Village, Punggol Coast and Serangoon CCL. No new campaign content, combat rebalance or PWA work.

## Runtime map changes

| Map | Old length | New length | Upper platform | Template | Regular/elite spawn total | Elite slot IDs | Coins | Chests | Stamps |
|---|---:|---:|---:|---|---:|---|---:|---:|---:|
| Punggol | 3728 | 4000 | 468 | A | 55 | 51 | 78 | 2 | 0 |
| Sengkang | 4320 | 4000 | 468 | A | 63 | 55,60 | 85 | 2 | 0 |
| Buangkok | 2738 | 3200 | 468 | B | 30 | 28,29 | 54 | 4 | 0 |
| Hougang Central | 3188 | 3200 | 468 | B | 43 | 41 | 65 | 2 | 0 |
| Serangoon NEL | 2355 | 2400 | 492 | D | 0 | None | 32 | 1 | 3 |

Three elevated levels for each map. The original distinct row patterns are retained and truncated to three levels. The elite slot IDs are preserved, including the two-elite maps. Geometry changes move individual spawn/collectible positions, not their saved IDs or counts. Serangoon is safe and retains four shops, three stamps and both street exits. Hougang bus link unchanged. Exact lengths bypass the legacy 0.75 multiplier. All other gameplay, save fields, equipment and optimization settings retained.

## Artwork

Five separate, standalone generated semi-realistic anime panoramas. No promotional-board crops were used. Real-world reference research informed the art; all landmark lists from the supplied brief are configured in network.js. Sources archived separately, approved Punggol Coast reference remains unchanged. Crop below pavement, proportional Lanczos resample, mild unsharp mask, local mirrored upper-edge extension (no tiled landmarks), lossless WebP. Existing thumbnail dimensions preserved. Camera rendering uses the established world-anchored path; no independent horizontal or vertical parallax.

| Map | Native source | Runtime image | Target tallest height | Estimated tallest main feature |
|---|---|---|---:|---:|
| Punggol | 1870 × 841 | 4000 × 1800 | 702 | 826 |
| Sengkang | 1870 × 841 | 4000 × 1800 | 702 | 888 |
| Buangkok | 1672 × 941 | 3200 × 1800 | 702 | 880 |
| Hougang Central | 1672 × 941 | 3200 × 1800 | 702 | 1240 |
| Serangoon NEL | 1448 × 1086 | 2400 × 1800 | 738 | 1031 |

**Visual deviations:** The buildings are taller than the requested approximate 1.5-spacing target. These estimates are manually selected source-image features relative to the curb, not surveyed physical heights. The Hougang figure includes the designated HDB blocks, while Punggol's taller residential towers are additional background skyline. The original proportional buildings were preserved rather than vertically squashed. Sengkang Sculpture Park uses stylized metal sculptures rather than an accurate reproduction of its characteristic whale; Hougang Mall's tapered dark-glass atrium is not faithfully reproduced. Buangkok and Serangoon MRT structures, retail façades and skyline details are illustrative approximations, not accurate as-built replicas. Some mirrored canopy detail may be visible near the very top. All five maps need user visual approval; the existing approved Coast image remains the art authority. No claim of native 3200/4000-pixel generation: original sizes are listed above, then resampled. See ART_METADATA_v30.5.json and the separate art source ZIP; `tools/prepare_nel_batch1.py` rebuilds the five panoramas and thumbnails.

Reference research: https://rsp.design/project/watertown-waterway-point/ ; https://www.safra.sg/clubs/punggol ; https://www.nparks.gov.sg/visit/parks/park-detail/punggol-waterway-park ; https://compass-one.com/media ; https://www.nparks.gov.sg/visit/parks/park-detail/sengkang-riverside-park/ ; https://www.littledayout.com/sengkang-sculpture-park-whale-art-compassvale/ ; https://www.capitaland.com/sg/en/lease/mall-listing/sengkang-grand-mall.html ; https://www.frasersproperty.com/reits/fct/our-portfolio/hougang-mall ; https://landtransportguru.net/hougang-central-bus-interchange/ . Reference research did not guarantee exact rendering of architectural features.

## Save migration

No new main save schema. A separate `nelRevampVersion:1` marker is used so a v30.4.3 save can migrate independently of the earlier pilot geometry marker. On first load in one of the five maps, horizontal position is scaled from old to exact length, clamped and player resumes at street level. Old pre-pilot saves do not undergo double-scaling. Active and inactive stop records are retained. The server creates permanent `savefile/penpen-save.pre-v30.5.json` on the first migrated write, retaining all existing backup behavior. New games start with both geometry markers. Existing personal save was not supplied or tested.

## Verification

86 JavaScript tests and 18 Python tests passed, 45 runtime JS syntax checks passed, all 292 WebP decoded. New tests compare all 26 unaffected map+layout hashes to the actual v30.4.3 snapshot, enforce exact authorized runtime file changes, preserve populations/elite slots/collectibles/boss data and supporting platform invariants, check consecutive ledge overlap and camera bounds at standard viewport sizes, test older and current migration/reload, and verify permanent backup creation. Five new JS tests and one new Python test. Historical release-scope tests were extended only for authorized later-map changes; the new immediate-baseline scope test independently enforces all other files. The camera contact sheet uses actual runtime art and calculated viewport crops with schematic platforms; live browser, native Windows and performance were not tested. All art reviewed as first-pass; no gameplay visual acceptance implied.

## Next work

Master Map Revamp Spec updated to v30.5. Nine of 30 geometry templates are implemented. Punggol Coast is still the only explicitly user-approved final-style background; five more implemented pending review, three other pilot backgrounds still need refresh and 21 maps need geometry+art revamp. Hougang Village excluded. Sectors 4 and 5 not started. Follow the attached master specification for subsequent batches and preserve the approved Coast reference.

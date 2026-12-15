# v30.6 — NEL revamp batch 2

Baseline: verified v30.5 complete archive, 442 manifest hashes matched, baseline 86 JS + 18 Python tests passed. Batch scope: IDs 10,5,6,7,11. Geometry changes only for 10,6,7,11; Little India is art-only. Stable IDs, route, level gates, mob counts, elite slots, boss quotas, reward formulas, coins/chests/stamps, shops and NEL transfers retained. All CCL geometry/art and Hougang Village remain unchanged. One-time `nelRevampBatch2Version` position migration scales old x once and returns to street level; it does not reset progression. Disk backup `savefile/penpen-save.pre-v30.6.json` on first migrated write. Existing original migration flags remain independent. Windows launcher unchanged.

## Artwork
Five individually generated scenes follow the approved painterly semi-realistic anime reference. Main assets are scaled proportionally, ground-aligned and anchored to terrain; upper sky is extended using a sky crop and feathered transition, not architectural stretching. All new panoramas and six previous lossless new-style panoramas are WebP Q88/method 6. New thumbnails Q85; existing thumbnails untouched. Source PNGs are archived separately; previous complete release retains prior lossless assets. The approved Punggol Coast reference PNG is unchanged.

| Map | Art dimensions | Height target | Estimated height | Panorama bytes |
|---|---:|---:|---:|---:|
| Boon Keng | 3200 × 1800 | 702 | 717 | 760,954 |
| Little India | 2400 × 1800 | 738 | 810 | 719,506 |
| Dhoby Ghaut NEL | 3200 × 1800 | 738 | 1190 | 951,866 |
| Clarke Quay | 3200 × 1800 | 702 | 1158 | 1,000,426 |
| Chinatown | 2400 × 1800 | 738 | 996 | 738,972 |

The height guideline is not achieved for Dhoby Ghaut, Clarke Quay or Chinatown. Boon Keng and Little India are closer. Upper sky extension may show a visible transition at high camera positions. Landmark likeness is approximate; in particular People's Park Complex, Tekka Centre, Istana Park, and Read Bridge are not exact reproductions. All five are first-pass installed assets awaiting visual approval. Source resolution is below runtime resolution. No claim of native target-resolution generation or identical Q88 pixels. See actual camera composites; no live gameplay/browser or native Windows testing. No new areas or other features. CCL sectors 4–5 remain deferred.

## Verification
91 JS and 19 Python regression tests passed, 45 JS syntax checks, 292 WebP decoded successfully. Historical scope tests updated only to recognize subsequent authorized map changes; exact v30.5 baseline comparison asserts four changed geometries, five new panorama/thumbnail pairs, six recompressions and three runtime/server code changes. Earlier assets retained unchanged except the listed recompressions. Original launcher hash retained.

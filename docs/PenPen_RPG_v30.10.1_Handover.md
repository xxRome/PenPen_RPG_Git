# PenPen RPG v30.10.1 — Sector 1 artwork refresh preview

Baseline: verified v30.10.0 complete game, 496 ZIP entries, 495 manifest hashes verified. Artwork-only revision; no game logic, layout, routes, saves, migrations, launcher or other runtime files changed. This is a partial visual revision: two newly generated scenes and three previously generated original PNGs reframed. Not final approval.

| Map key | Source | Runtime px | Target landmark height | Estimated actual | Upper extension px |
|---|---|---:|---:|---:|---:|
| harbour-cc | new generation | 4000 × 2400 | 858 | 899 | 176 |
| keppel | reframed v30.8 original | 4000 × 1800 | 702 | 1119 | 187 |
| telok | new generation | 4000 × 2400 | 858 | 1004 | 796 |
| labrador | reframed v30.8 original | 4000 × 1800 | 702 | 1018 | 202 |
| pasir | reframed v30.8 original | 4000 × 1800 | 702 | 806 | 181 |

All panoramas use WebP lossy Q88 method 6, thumbnails Q85 method 6 at 430 × 235. The full source width is preserved, bottom crop aligns the curb with the floor, and upper sky is extended with a single proportional sky crop and blend. No buildings stretched, no collage panels used. Visual inspection shows visible joins in the sky, particularly Telok Blangah; Keppel and Labrador remain materially oversized, and Pasir Panjang remains above target. HarbourFront's new blue-hour art has dry foreground rather than water below the promenade. Telok Blangah's bridge and mansion are approximate, with an added MRT entrance and no explicit hill park signage. Keppel, Labrador and Pasir Panjang retain the prior compositions because the generation attempts returned collages or less recognisable landmarks. Their source architecture limitations remain. No claim of fresh generation for these three or exact photo fidelity. Reference image search retrieved usable exterior images for VivoCity, older HarbourFront Centre, Keppel Distripark, Church of St Teresa, Henderson Waves, Alkaff Mansion, Telok Blangah Hill Park and the Dragon’s Teeth Gate; other searches returned interior/partial/unusable results. These are illustrative scenes, not verified faithful renderings of every real landmark.

## Verification
- 114/114 JavaScript tests, 23/23 Python tests passed. The two new tests enforce exact runtime asset change scope against v30.10 and preserve geometry/art metadata. Historical Sector 2/3 asset comparison tests allow only the five authorized Sector 1 panorama/thumbnail pairs as subsequent changes; geometry and other assertions retained.
- 45 JavaScript module syntax checks; 292 WebP decodes. Five panorama sizes and thumbnails verified.
- No new save migration marker; old v30.10 migration and permanent backup continue to apply when needed. No personal saves included.
- Static full panorama and camera previews created from installed assets; no live browser or Windows playtest.

## Installation
Patch requires v30.10 complete game (not v30.8 or v30.9). Close tabs and stop server, back up savefile, extract patch over v30.10, overwrite files, run Play PenPen RPG.bat. A complete clean-install package is also supplied. Preserve all prior user saves.

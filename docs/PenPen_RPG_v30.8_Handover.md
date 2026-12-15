# PenPen RPG v30.8 — Sector 1 artwork implementation

All five requested latest source images installed. Runtime geometry, save migration, routes, gameplay and performance settings are identical to v30.8.0-preview.1. This is an artwork follow-up, not an assertion that the compositions meet all visual guidelines. The cumulative patch overlays either original v30.7.1 or v30.8.0-preview.1; from v30.7.1 it also installs the previously tested four geometry conversions and migration. No save files included. Back up savefile/ and stop the game/server before extracting over the game root. Existing first-migration backup remains `savefile/penpen-save.pre-v30.8.json`.

## Artwork

All source images were inspected, proportionally resampled with Lanczos, lightly sharpened and encoded WebP Q88 method 6. Thumbnails 430 × 235, Q85 method 6. No generated UI or fake gameplay ledges. The original images are preserved separately. No architectural photo research was repeated during this install. Likeness remains illustrative.

| Map key | Source dimensions | Runtime dimensions | Target landmark | Approx. height from image bottom |
|---|---|---|---:|---:|
| harbour-cc | 1619 × 971 | 4000 × 2400 | 858 | 1305 |
| keppel | 1870 × 841 | 4000 × 1800 | 702 | 1306 |
| telok | 1619 × 971 | 4000 × 2400 | 858 | 1542 |
| labrador | 1870 × 841 | 4000 × 1800 | 702 | 1220 |
| pasir | 1870 × 841 | 4000 × 1800 | 702 | 987 |

Heights are approximate visual estimates, not exact architectural measurements. Source compositions still exceed the height target when measured from the runtime floor, notably Telok and Keppel. HarbourFront has foreground water below its promenade (approx. 410 runtime units); some other images have road or grass margins. The original latest compositions were preserved rather than stretched, cropped to remove landmarks or filled with synthetic sky. Ground alignment and landmark scale still need visual refinement if requested. No new art generation was requested for this step.

Future prompts must explicitly specify exact final dimensions and aspect ratio, landmark/landscape vertical band and upper sky/scenery band: A/B combat 39%/61%, C combat 35.75%/64.25%; town 41%/59% and 37.6%/62.4%. Keep natural proportions, street at bottom, no baked gameplay geometry. Use the approved Punggol Coast reference and exact landmark reference search workflow.

## Verification

102 JavaScript and 21 Python tests passed. All 45 runtime JS modules syntax-checked and 292 WebP assets decoded. New test asserts exactly ten runtime art files changed from preview, all other runtime files and launcher unchanged. Historical scope tests extended only to allow the newly authorized Labrador Park art replacement. Preview renderer and migration tests remain. Panorama and camera preview images are static, not live screenshots. Windows launcher and live browser playtesting were not performed.

Remaining scope: twelve CCL panoramas and eleven geometry conversions in sectors 2–3. No expansion or unrelated work authorized.

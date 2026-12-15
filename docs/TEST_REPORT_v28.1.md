# v28.1 structural optimization — verification

Baseline: clean reconstructed v28, 22/22 tests passed before change.

## Executed checks
- 26/26 Node regression tests pass after reorganization (22 previous assertions, 4 new asset/path tests).
- 42 runtime JS modules pass `node --check`.
- All 278 retained WebP assets match original v28 SHA-256 hashes and decode in Pillow.
- All 278 WebP paths accounted for by static HTML/CSS and expanded runtime asset registries; no missing or extra images.
- Mocked startup `loadArt()` requests 164 WebP and 25 inline SVG images; no missing paths. Two unused scenery assets removed from preload and zone tint initialization.
- Generated route menus across all 33 maps, both line tabs, and all 72 skill icons checked for valid paths; tested generated skills, inventory, gear, and bindings menus across nine heroes.
- Font: WOFF2 loaded by fontTools; cmap, horizontal metrics and all glyph coordinates match original TTF. OFL license unchanged. Browser visual rendering not verified.
- Local HTTP server: index, JS entry, font, panorama, field guide, and save endpoint returned 200 and correct content types.
- Local save: actual HTTP POST/GET of v28 fixture, load with v28.1 Adventure and rewrite; preserved level 25 and depleted supplies (17 Kaya Toast, 23 Teh O), previous-save backup created. Test used isolated temporary folder.
- Local server and BAT launcher byte-identical to v28.
- Existing progression, map and character IDs, AP/SP, starter stock, boss mechanics, save schema and hosted storage fallback code unchanged apart from import paths and asset references.

## Limitations
- Chromium launch succeeded but page navigation was blocked: net::ERR_BLOCKED_BY_ADMINISTRATOR. No live canvas gameplay, FPS, screenshot, real device, Windows BAT execution or hosted deployment verification.
- Original historical development archive truncated; available runtime and 22 original available tests reconstructed from earlier local packages. No full original Work-mode test suite.
- No performance timing claims. Startup loading remains eager, except two unnecessary props.
- Actual Windows user save was not provided; tested representative fixture.

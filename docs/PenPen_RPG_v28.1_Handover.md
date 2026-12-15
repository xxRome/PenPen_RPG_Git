# PenPen RPG v28.1 — structural optimization handover

This is a clean player/runtime and editable JavaScript release based on v28.0.0, not an overlay update. All active WebP artwork is unchanged. No gameplay/balance changes. Keep v28's existing save schema (5), local endpoint, map IDs and shared builds. The new package version is 28.1.0.

## Changes
- Removed 165 retired or unused images from `dist/` (2,553,664 bytes); archived separately with original paths.
- Reorganized 278 active WebPs into `dist/assets/` (characters, maps, enemies, scenery, effects, icons).
- Reorganized all 41 original modules into `dist/js/{core,world,progression,combat,render,ui,audio,save}` and added `core/asset-paths.js` for centralized page-relative paths.
- Moved CSS into `dist/css/`; kept `index.html` and `field-guide.html` at dist root. Updated static asset, module, and test paths.
- Converted Nunito TTF to WOFF2, preserved OFL license and original glyph outlines/metrics.
- Moved old handovers and manifests into `docs/`, added asset inventory and path migration manifest.
- Removed unused `awning` and `boardwalk` from renderer preload and scenery tint lists.
- Launcher and local server unchanged; no shipped savefile directory. Existing savefile must be copied to the clean install.

## Deploy
Use `dist/` as static root with a clean replacement so old files are not retained. Do not publish `savefile/` or retired assets. Preserve the existing site origin and paths. Run `npm test` (Node 22+) and browser verification before publishing. See README and test report.

## Deferred
v28.2 map-aware loading, neighboring-map prefetch, bounded cache and static HTTP caching. v28.3 optional visual panorama recompression and profiling-based HUD optimization. Actual browser validation blocked; no public deployment.

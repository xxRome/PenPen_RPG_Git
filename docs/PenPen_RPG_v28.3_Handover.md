# PenPen RPG v28.3 — handover

Baseline: exact v28.2 Complete Game ZIP. Gameplay balance, controls, save schema, character IDs, map IDs, equipment and progression unchanged. No hosted deployment.

## Asset optimization
- All 33 panoramas and all 278 WebP assets remain present.
- 32 non-Hougang panoramas recompressed with Pillow/libwebp method 6, attempting quality 85, 90, 93; accepted only if original dimensions, at least 5% byte savings, full-resolution RGB PSNR >= 34 dB, full-resolution luma SSIM >= 0.98, and minimum of three representative central crop luma SSIM >= 0.975. Actual accepted qualities 85 and 90.
- Original and compressed images decoded; representative landscape crops of Coast, Dhoby Ghaut, Stadium and Dakota visually compared. Minor lossy detail differences are possible; not a live rendered gameplay comparison.
- Panoramas: 11,785,490 -> 9,325,512 bytes, saving 2,459,978 bytes (20.87%). Worst accepted PSNR 34.0053 dB, full luma SSIM 0.988937, crop SSIM 0.988000.
- Hougang panorama and every other asset (248 of 280 asset files, including font/licence) byte-identical to the v28.2 ZIP. No image dimensions altered, so theoretical decoded RAM is unchanged.
- New-game startup WebP payload: 3,343,342 -> 3,202,822 bytes; with first neighboring map: 3,861,288 -> 3,626,852 bytes; home startup unchanged 3,805,228 bytes.
- Full per-image measurements and hashes in PANORAMA_COMPRESSION_v28.3.csv. ASSET_MANIFEST_v28.3.csv replaces v28.1 manifest for current checksums; historical files remain as records.
- Original images remain in v28.2 package; no lossy recompression of the new files in future versions without a new visual review.

## HUD
- `dist/js/ui/hud-refresh.js`: 50ms deadlines (20Hz target), no accumulated catch-up work. Forced refresh on existing direct `ui()` calls and identity, level, map or line changes.
- `dist/js/core/app.js`: frame loop calls `ui(false,now)` after rendering; gate visibility and spatial positioning run every frame and on resize. Nonspatial text, meters, hotbar counters, route status and prompts follow the deadline. Ordinary data changes may appear on the next scheduled refresh; actual input/simulation timing unchanged.
- Route indicator also refreshes if line changes at same station.
- Deterministic 10-second simulated 60/90/120/144 Hz frame sequences each yield 200 full HUD refreshes, excluding explicit actions and state changes. This measures update cadence, not actual CPU savings.
- `dist/js/render/renderer.js`: culls unopened chest shadows/glows/sparkles outside visible viewport plus 160-unit margin. Existing terrain cache, enemy culling, reduced-resolution dense FX, frame rate, DPR, animations and camera are unchanged.

## Upgrade and tests
- Extract patch over v28.2 only, or use clean complete ZIP and copy savefile. BAT unchanged. Keep backup.
- 40 Node tests, four Python HTTP/save tests passed. Node syntax on all 44 modules passed. Asset paths and checksums checked; all 33 maps and 72 previews exercised with mock canvas.
- Browser smoke test blocked by Chromium net::ERR_BLOCKED_BY_ADMINISTRATOR; no measured load times, FPS, CPU, RAM or live touch/keyboard verification. No Windows execution. No live user save accessed.
- Do not claim measured FPS gain. Further render changes deferred until actual profiling.

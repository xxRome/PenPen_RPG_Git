# PenPen RPG v34.4 — Test report

Baseline v34.3; authoritative source `Kujipen_ST_MT2_Ultimate_Implementation(1).zip` (README read, SHA256 manifest checked). The approved ST replaces its v34.3 renderer; MT2 and Ultimate use the supplied area controller. No additional balancing performed.

## Results

- `node --test tests/*.test.js`: 197 passed, 0 failed, 46 historical skips (243 total). Four new area-specific tests; existing Chaos Execution tests retained and pass. Six historical test files updated for the intended MT2/Ultimate timings, new material assets, canvas test doubles and preview routing. No new skips.
- `PYTHONPATH=. pytest -q tests/test_*.py`: 31 passed.
- `node --check`: all 57 production JavaScript modules passed.
- Targeted area checks: 64 level/direction/HP cases (MT2 and Ultimate combined), checking hit timing within one 120 Hz simulation step, per-line power weights, total native damage budget, target caps, cooldown, MP, cleanup and complete visual-only sequences after lethal hits. Additional coverage: elevated targets, bilateral Ultimate, forward MT2, out-of-range targets, empty casts, level and MP guards, hero swap/map reload, skill panel metadata.
- Supplied reference smoke tests: 182 area assertions and 48 ST assertions passed in Chromium, no page errors.
- Controlled production/reference Chromium comparison: 32 level/direction cases; ST and MT2 at Lv20/30/60/100/150/200 and Ultimate at Lv60/100/150/200. 180 paired frame samples; 120 area timing/beat/cut-state comparisons matched exactly, 60 ST samples met the one-simulation-tick tolerance for stage, effect age and beat count. All ten materials decoded at exact original dimensions; no page errors. Compared reference and production renderer screenshots, not pixel equality. Reference damage calls disabled in comparison only, to separate choreography from reference equipment and labels. Manual ST casts at matching simulation ticks sampled each step and tail. Supplied hold-ST smoke test and production regression test also pass.
- Production full `Renderer.frame()` isolated runtime test: 660 frames (110 per skill per viewport, 390×700 and 1280×720), all completed; map, actual sprites, damage labels and camera included. JS wall-clock rendering calls in this harness averaged 5.7–17.2 ms depending on skill/viewport, with individual maxima 126.7–230.4 ms. These are not measured device FPS; frame spikes remain a mobile performance concern. See `COMPARISON_v34.4.json` and `RENDER_TIMING_v34.4.json`.
- All ten source WebPs match byte-for-byte. Existing banana atlas is reused; all visible RGBA pixels in the required 224×224 cell match the reference, despite different full-file bytes. No duplicate textures or atlas.

## Limitations

Direct full-app HTTP navigation was blocked by Chromium environment policy (`ERR_BLOCKED_BY_ADMINISTRATOR`); comparison used production ES modules loaded through an inline import map and original image bytes decoded by the production art cache via a test URL adapter. Renderer and combat runtime tests were successful; actual full-app startup, touchscreen input on hardware, sustained GPU performance and native Windows remain unverified. Reference uses geometric dummies and a fixed arena; production uses real sprites, hit centers, world bounds/camera, skill-lock handling and the current damage stack renderer. Production preserves landed-cast post-death visual lines and cancels stale events on hero/map lifecycle changes. The renderer source is retained with import, material binding, geometry and lifecycle adapters; no pixel-identical claim.

## Release integrity

- All 434 pre-existing asset files byte-identical to v34.3; ten new texture files only. No deleted files. Launcher, save server, input app, map modules, Z/X/C controllers and damage animation module byte-identical.
- Complete manifest generated and checked against every file; complete and overlay ZIPs checked for integrity, overlay reproduces complete build exactly.

# PenPen RPG v35.0 — Verification report

Baseline: v34.7 Complete Game ZIP. Source: Scoopen_Skills_Implementation(1).zip, README read before integration.
Release scope: all eight Scoopen skills only. No additional balance exercise.

## Automated and browser verification
- Final production JavaScript suite: 210 passed, 0 failed, 46 historical skips unchanged (256 tests total). Six new Scoopen-specific tests; five historical test files updated to assert the approved controller and combo metrics.
- Python suite: 32 passed (no Python production changes).
- Node syntax checks: 61/61 passed.
- Supplied offline HTML Playwright reference tests: 235 checks passed, 0 runtime errors.
- Controlled Chromium production comparison: 144 paired level/direction/skill-stage cases, 144 paired screenshots; 0 browser page errors. Levels 1, 10, 20, 30, 60, 80, 100, 150, 200, both directions, all unlocked skills, all active Z stages. Native power, line count, target count, range, recovery, cooldown, hit cadence, MP, buff values/durations and mobility distance/rise matched the reference. Compared initial effect states (seed, tier, beat, position, direction, range, lifetime, stage, speaker model and timing, scheduled hit times); representative rendered frames are included in the separate comparison archive. This is not a pixel-identical comparison or full animation video.
- Actual production Renderer.frame ran on the real starting map with camera scrolling at 844 × 390 CSS px after resize, including the Lv150 ultimate. Not a physical phone performance benchmark.
- 704 other-class skill configurations across 11 levels and all eight skills per hero matched v34.7 byte-for-byte as JSON. Kujipen-specific controller/config source files unchanged.
- The three supplied 384 × 384 PNG textures verified byte-for-byte against package checksums; all 444 previous asset files preserved. No duplicate reference body sprite or atlas added. The approved source draws its speakers, notes and venues procedurally; actual resident cast atlas is retained for existing game use.
- Node tests include projectile ricochet target caps and shared damage stack ownership, two quaver launches, speaker delay/direction, single-target boss priority, hit schedule, lethal-hit cosmetic completion, native MP and cooldown, Presto cap, Bass Boost physics, and cleanup on hero/map transitions. Existing all-class damage-line regression remains active.
- Save schema, hosting files and Windows BAT launcher unchanged. Explicit empty root savefile/ directory included; no personal JSON/backups.
- All supplied source-package SHA256 entries checked. Complete ZIP and overlay checked against the final manifest and original ZIP.

## Adaptation and limitations
The extracted `src/scoopen-skills.mjs` is the basis of `dist/js/combat/scoopen-skills.js`. Production-only changes inject native engine functions, use actual mob center geometry (`m.w*.46`), capture current map length for concert positioning, preload the original PNGs once, initialize canvas patterns lazily, attach native damage-cast IDs, preserve cosmetic post-lethal hits, tag/clean scheduled callbacks, restore save/audio events, and retain mobility palette at cast level. Existing sprites, HUD, controls, camera transforms and native damage numbers replace reference arena placeholders and testing overlays. No standalone arena, reference gear setup, dummy UI or duplicate art imported.

The native buff activation and regeneration tick behavior is preserved, including Presto's approved doubling formula. The native game may queue a keypress during recovery; the standalone reference rejects it until recovery ends. This is an intentional production-input adaptation. The eight-beat accent is cosmetic; no extra damage is applied.

The environment blocked real and intercepted HTTP navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`). Chromium comparisons ran using a test-only wrapper around production module bodies, with local asset bytes embedded for offline decoding. Normal-speed simulation used fixed 1/120s steps. Full live-hosted game startup, physical touchscreen, native Windows execution, and sustained mobile FPS are not verified. No explicit slow-motion UI was added; reference 0.25× UI speed was not separately exercised.

## Exact modified paths (before release documentation/manifest)
- `README.md`
- `dist/assets/skills/scoopen/aurora.png`
- `dist/assets/skills/scoopen/ice.png`
- `dist/assets/skills/scoopen/rose.png`
- `dist/js/combat/combat.js`
- `dist/js/combat/motion.js`
- `dist/js/combat/rehearsal.js`
- `dist/js/combat/scoopen-adapter.js`
- `dist/js/combat/scoopen-config.js`
- `dist/js/combat/scoopen-skills.js`
- `dist/js/combat/skill-effects.js`
- `dist/js/core/app.js`
- `dist/js/core/data.js`
- `dist/js/core/game.js`
- `dist/js/progression/classes.js`
- `dist/js/progression/progression.js`
- `dist/js/progression/techniques.js`
- `dist/js/render/art-cache.js`
- `dist/js/render/fx-support.js`
- `dist/js/render/renderer.js`
- `dist/js/render/skill-art.js`
- `dist/js/ui/hotbar.js`
- `dist/js/ui/panels.js`
- `package.json`
- `tests/v27.2.test.js`
- `tests/v32-effects.test.js`
- `tests/v32.1-class-speed.test.js`
- `tests/v32.2-st-balance.test.js`
- `tests/v34.2-skills.test.js`
- `tests/v35.0-scoopen.test.js`
- `tools/check_scoopen_v35.py`

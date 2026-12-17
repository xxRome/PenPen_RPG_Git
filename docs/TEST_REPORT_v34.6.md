# Test report — v34.6

Baseline: v34.5 Complete Game ZIP extracted into a fresh directory.

- `node --test tests/*.test.js`: 204 passed, 0 failed, 46 historical skips (250 total). Two new structural HUD tests; no changed prior tests.
- `PYTHONPATH=. pytest -q tests/test_*.py`: 32 passed.
- `node --check` on 58 production JS modules: all passed.
- Isolated Chromium (actual production HTML, CSS and imported app modules, game instance, storage shim and stub view/cache): 12 distinct viewport dimensions plus return to 1280×800. Tested 1280×800, 1091×651, 1090×651, 1100×650, 844×390, 932×430, 740×360, 667×375, 568×320, 480×320, 390×844, 320×568. Breakpoint, visibility, 14 hotbar buttons, compact bounding boxes and non-overlap between control groups passed. Family button opened actual dialog, nine choices present, selected Kujipen successfully; desktop roster returned after resize. Additional long-name, long-quest, large-currency and 29-stop stress tests at four sizes passed. Zero page errors. Three captures produced with real UI art but a neutral background instead of live game rendering. No full-game HTTP startup or physical touchscreen/Windows testing was performed in this release.
- Production changes restricted to index HTML, CSS and two small app UI changes. All gameplay modules, map data, assets, save server and BAT are byte-identical to baseline. No migration.
- Full/overlay ZIP integrity, manifest and overlay equivalence verified by release script. Explicit empty `savefile/` directory entry in both; no personal saves or backups.

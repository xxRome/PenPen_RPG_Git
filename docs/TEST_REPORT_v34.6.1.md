# Test report — v34.6.1

Baseline: v34.6 Complete Game ZIP.

- `node --test tests/*.test.js`: 204 passed, 0 failed, 46 historical skips (250 total). Existing compact HUD test updated for the intentionally changed label and visibility.
- `PYTHONPATH=. pytest -q tests/test_*.py`: 32 passed.
- `node --check` on all 58 production JS files: passed.
- Isolated Chromium check (`tools/check_hud_v34_6.py`): all 12 distinct viewport sizes plus return to desktop, 4 long-text stress sizes, visible and contained Change PenPen label, family selection (nine entries, select Kujipen), and unchanged compact controls passed. No page errors. Captures use actual UI and a neutral background; not full game gameplay.
- Existing game simulation, maps, assets, save code, server and launcher unchanged. No save migration.
- Full ZIP integrity, overlay equivalence and manifest verification performed during packaging. Empty root savefile directory in both archives; no save data included.

Limitations: no native Windows or physical touchscreen test; full-game browser startup not tested. Compact phone layout retains the existing policy of hiding class title to save space; desktop displays it separately below the name.

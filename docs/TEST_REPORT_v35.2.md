# PenPen RPG v35.2 — Verification report

## Automated results

| Check | Result |
|---|---|
| Original supplied preview (`docs/penman-reference/tests/test_preview.py`) | 619 checks passed, zero page errors |
| `node --test tests/*.test.js` | 226 passed (215 existing + 11 new), 46 historical skips, zero failures |
| `PYTHONPATH=. pytest -q tests/test_*.py` | 32 passed |
| `node --check` all runtime JS | 64 files passed |
| Chromium native renderer (`tools/check_penman_v35_2.py`) | 119 skill/combo cases, levels 1/10/20/30/40/50/60/80/100/150/200, zero page errors; three real-map viewport captures: 390×844, 844×390 and 1280×720 |
| Asset byte comparison | All 447 original runtime assets unchanged; all 16 supplied effect/sprite WebPs match hashes; existing Penman body matches supplied reference; shared production cast atlas differs and is retained unchanged to preserve other classes |

New tests cover unlocks/evolution, Z/X/V combos and native budgets, target caps, boss priority, projectiles and captured damage stacks, B/D sleep and fixed timing, Rested cap/expiry/mitigation and active-class gating, 3s HP/MP regen, Drowsiness, warp bounds/obstruction/airborne momentum, lifecycle, lethal line continuation, held controls, MP and CDR. Existing tests that asserted legacy Penman cooldown/recovery/renderer or inventory of old assets were updated only for the new Penman behavior; other class expectations retained. The old 46 historical skips were not changed.

## Browser methodology

The supplied HTML ran unchanged except disabling automatic animation frames so simulation could be stepped deterministically. The production renderer and native game modules were loaded in a test-only isolated Chromium bundle with original resident images; direct file navigation is blocked by the environment. `docs/PENMAN_RENDER_CHECK_v35.2.json` records 119 cases. Captures compare representative phases across all visual tiers and combo stages; inspected Lv150 sheet and mobile landscape rendering. Native actor artwork, damage numbers, and terrain account for expected differences. This is a renderer smoke/comparison test, not a pixel-perfect equivalence test or a full live-hosted end-to-end session.

## Limits and decisions

- Full hosted networking and native Windows launcher execution not exercised; BAT and local server retained byte-for-byte. Existing server tests pass.
- Real phone touchscreen and sustained low-end device FPS not verified. Shared keyboard/pointer routing and three viewport renders tested; no new UI control system.
- v35.1 contains no service worker; no service worker added. Runtime textures are resident and decoded through the startup gate.
- Preserve v35.1 damage numbers and mitigation/regen behavior. Restorative Dreams uses 3s accrual, not per-frame HP/MP changes. Full-HP potion refusal retained; partial excess healing contributes to Rested. Dreamfall fixed 3s minimum cooldown and Eternal Slumber fixed 1.62s choreography override the old Penman clocks as specified; all other native budgets and buffs retained.
- Original arena-specific scene extents and mob dimensions adapted to camera/world; no permanent map art changes. Existing skill icon artwork retained.

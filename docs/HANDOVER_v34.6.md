# PenPen RPG v34.6 — Handover

Baseline: verified v34.5 Complete Game ZIP. Changes are UI-only.

- `dist/index.html`: label the existing identity button as Family in compact layouts and add accessible dialog semantics. No duplicate roster or new control binding.
- `dist/css/style.css`: compact mode at width ≤1090 CSS px OR height ≤650 CSS px. Hide the left roster with CSS; reveal Family label. Automatic resize/orientation switching. Large viewport layout unchanged. Landscape: compact status, shortcuts, quest/map/Tuna row, left movement, central 7×2 hotbar with HP/MP/EXP, right action controls. Portrait: compact identity and separate map/currency row. Long quest text truncates; route detail remains available through the map button. Very narrow landscape (≤520 px) omits the three direct Inventory/Gear/Controls icons; all remain in Pause and keyboard shortcuts work. Existing 14 hotbar slots, supplies, mobility, jump, attack and interaction controls remain. Family window uses side-by-side roster and detail/confirm on short landscape screens.
- `dist/js/core/app.js`: Family tooltip reflects custom key binding. Skip scrolling the hidden quick-switch rail. Existing identity -> classes navigation and selection remain.
- `package.json`: version 34.6.
- `tests/v34.6-compact-hud.test.js`: two structural regression tests. `tools/check_hud_v34_6.py`: optional isolated Chromium checks (requires Playwright and Chromium at /usr/bin/chromium; outputs screenshots to PENPEN_HUD_OUTPUT or /tmp).

Packaging: explicit empty root `savefile/` directory in both archives. Do not include save files or backups. Overlay on v34.5 without deleting existing saves. Windows BAT, server, game simulation, skill values, map geometry, assets, save schema and hosting unchanged. No migration required.

Controlled browser tests passed, not full gameplay or physical touchscreen testing. Small landscape screens have smaller hotbar touch targets; very small screens below the tested 480×320 landscape/320×568 portrait may need additional tuning. See test report.

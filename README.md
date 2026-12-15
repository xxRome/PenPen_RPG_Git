# PenPen RPG v30.0 — CCL Sector 1

## Play / upgrade (Windows)
1. Close game tabs and stop the existing server before updating. Back up `savefile/`.
2. Extract the complete v30.0 ZIP into a new folder and copy your existing `savefile/` from v29.1.0 (older supported saves also migrate). Do not downgrade a migrated save without restoring its backup.
3. Double-click `Play PenPen RPG.bat`. Python 3.9+ is required. The worker CMD requests minimized startup.
4. The default browser opens http://localhost:8000/. Running the launcher again while this installation is serving reuses the server and opens the browser instead of binding a second server.
5. Press Esc / Pause and select Save Game or Save & Quit. Save & Quit waits for successful saving, then stops the game and attempts to close the tab. If the browser disallows closing, the game shows a saved screen with Play again / Close tab.
6. The local server remains running after Save & Quit. Reopen localhost:8000 or run the BAT again to play.

Keep only one active game tab. Opening a new game page obtains the latest disk-save session; older tabs cannot write. If port 8000 belongs to another game installation or unrelated server, the launcher reports an error instead of opening it. Restore the minimized command window to read errors or Ctrl+C to stop the server. Disk saves remain in `savefile/penpen-save.json`, with the existing backup behavior and schema.

## Development
- `local_server.py`: same-install identity endpoint, safe reuse, exclusive Windows socket bind.
- `dist/js/save/save-actions.js`: exclusive manual save/quit coordination.
- `dist/js/save/disk-save.js`: positive save acknowledgement, stale manual-save rejection and 15-second manual request timeout.
- `dist/js/core/app.js`: pause and defeat-menu save buttons and locked quit screen.
- Existing autosaves, NEL combat/EXP balance, controls, map cache and HUD retained; CCL rebuilt as a staged campaign. Weapon Attack is now unified; existing typed scrolls and Potential are migrated.
- `I`: grid inventory, Equipment/Potions, shared item details and confirmed quick sell. `U`: equipped items only. All weapons are universal.
- First migrated local write retains `savefile/penpen-save.pre-v29.json`; browser backup is best-effort.
- `npm test` (Node 22+); `python -m unittest discover -s tests -p "test_*.py"`.
- v29.1 updates Potential values and pools, one-point scrolls, and progressively stronger weapon stars. Old bonuses and occupied scroll points persist; old Hat MP lines are grandfathered. First migrated disk write retains `savefile/penpen-save.pre-v29.1.json`.
- v30.0: five CCL combat maps, Lv50–60; remaining sectors inactive. Removed and inactive old CCL maps are archived by save ID, and the first migrated local write creates `savefile/penpen-save.pre-v30.json`. Use a clean extraction, not an overlay.
- See `docs/PenPen_RPG_v30.0_Handover.md` and `docs/TEST_REPORT_v30.0.md`; see also `docs/PenPen_RPG_v29.1_Handover.md` and `docs/TEST_REPORT_v29.1.md`, plus previous handovers.
- Native Windows CMD/Terminal and real browser tab closing were not tested in this Linux environment; mocked UI and real loopback HTTP tests passed.

# PenPen RPG v29 — inventory, universal weapons and quick sell

## Play / upgrade (Windows)
1. Close game tabs and stop the existing server before updating. Back up `savefile/`.
2. Extract the complete v29 ZIP into a new folder and copy your existing `savefile/` from v28.4. Do not downgrade a migrated save without restoring its backup.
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
- Existing autosaves, map content, EXP/HP balance, assets, controls, map cache and HUD unchanged. Weapon Attack is now unified; existing typed scrolls and Potential are migrated.
- `I`: grid inventory, Equipment/Potions, shared item details and confirmed quick sell. `U`: equipped items only. All weapons are universal.
- First migrated local write retains `savefile/penpen-save.pre-v29.json`; browser backup is best-effort.
- `npm test` (Node 22+); `python -m unittest discover -s tests -p "test_*.py"`.
- See `docs/PenPen_RPG_v29_Handover.md` and `docs/TEST_REPORT_v29.md`.
- Native Windows CMD/Terminal and real browser tab closing were not tested in this Linux environment; mocked UI and real loopback HTTP tests passed.

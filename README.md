# PenPen RPG v30.10.0 — CCL Sector 3

All 30 in-scope maps now have template geometry and new-style artwork installed. Sector 3 reuses six previously generated backgrounds; visual approval remains pending. Earlier map revisions are preserved. See `docs/PenPen_RPG_v30.10_Handover.md` for limitations. First migrated disk write creates `savefile/penpen-save.pre-v30.10.json`.

## Play / upgrade (Windows)
1. Close game tabs and stop the existing server before updating. Back up `savefile/`.
2. Extract the v30.10 complete installation into a new folder and copy your backed-up `savefile/` (older supported saves also migrate). Do not downgrade a migrated save without restoring its backup.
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

- v30.1: Sector 2 Lv60–72, six reactivated maps with reserved IDs, new combat configurations and four generated enemy sprites. Sector 1 saves require no schema change. At that release, Sectors 3–5 were inactive. See `docs/PenPen_RPG_v30.1_Handover.md` and `docs/TEST_REPORT_v30.1.md`.

- v30.2: Sector 3 Lv72–84, six combat districts with reserved IDs; separate safe NEL and combat CCL Serangoon. Existing v30.1 progress continues without a schema change. Sectors 4–5 remain inactive. See `docs/PenPen_RPG_v30.2_Handover.md` and `docs/TEST_REPORT_v30.2.md`.

- v30.3: all 17 active CCL panoramas cover the actual runtime map width and 1,800 world units of height; no independent parallax. NEL art and renderer unchanged. See `docs/CCL_BACKGROUND_STANDARD.md`.

- v30.4: Labrador Park, Punggol Coast, one-north and Little India use the new A/B/C/D size templates, new backgrounds and world-anchored rendering. Other 27 maps unchanged. First migrated disk write creates `savefile/penpen-save.pre-v30.4.json`. See `docs/PenPen_RPG_v30.4_Handover.md`, `docs/CCL_BACKGROUND_STANDARD.md` and `docs/TEST_REPORT_v30.4.md`.

- v30.4.1: Punggol Coast panorama and thumbnail only, using approved zoomed-out architectural artwork. No new migration or gameplay changes. See `docs/PenPen_RPG_v30.4.1_Handover.md`.

- v30.4.2: Punggol Coast-only art patch, smaller landmarks and lossless WebP with mild edge enhancement. Requires v30.4.1. No geometry or save changes. See `docs/PenPen_RPG_v30.4.2_Handover.md`.

- v30.4.3: approved semi-realistic anime Coast panorama and thumbnail only. The original approved PNG is preserved in `docs/art-reference/punggol-coast-approved.png` as the visual reference for all subsequent background generation. See `docs/PenPen_RPG_v30.4.3_Handover.md`. No new save migration.

- v30.5: Punggol, Sengkang, Buangkok, Hougang Central and Serangoon NEL revamp. Exact map templates, world-anchored full-height backgrounds and one-time geometry migration with `savefile/penpen-save.pre-v30.5.json`. See `docs/PenPen_RPG_v30.5_Handover.md` for visual limitations.

- v30.6: Boon Keng, Little India, Dhoby Ghaut NEL, Clarke Quay and Chinatown art/geometry revamp; four maps resized, Little India geometry unchanged. All eleven new-style panoramas use WebP Q88. First migrated disk write creates `savefile/penpen-save.pre-v30.6.json`. See `docs/PenPen_RPG_v30.6_Handover.md` and `docs/TEST_REPORT_v30.6.md`.

- v30.7.1: final NEL batch and corrected v30.7 runtime dimensions. Outram Park and HarbourFront NEL standardised; Dhoby Ghaut artwork replaced. First migrated disk write creates `savefile/penpen-save.pre-v30.7.1.json`. See `docs/PenPen_RPG_v30.7.1_Handover.md`.

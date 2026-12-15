# PenPen RPG v28 — consolidated local build

Baseline: v27.2 complete local game plus v27.3 shared-build update.
Apply the v28 update archive over the existing v27.2 or v27.3 game directory. Close the local server and back up `savefile` before updating. Run `Play PenPen RPG.bat`.

## Verified starting supplies

New adventures (including the confirmed New Game action) use `dist/supplies.js`:
- Kaya Toast (`f0`): 50; Shift; 20% HP.
- Teh O (`d0`): 50; Ctrl; 8% MP.
- Big Pau (`f1`): 10; Q; 28% HP.
- Kopi O (`d1`): 10; E; 12% MP.
- Teh C Kosong Peng (`d15`): 0.

The quantities were already correct in v27.3. No gameplay change was needed. Existing saves preserve their remaining stock, including depleted stacks. Reborn does not grant a new starter bag.

## Consolidation

Retains v27.2 NEL progression, local savefile storage, boss respawns, v27.3 shared AP/SP and HUD changes. Release metadata is now v28; save schema remains 5. No new save migration or balancing changes. The field guide footer and package version identify v28.

This cumulative update contains all v27.3 changes, the BAT launcher and local save server, plus v28 verification tests. Existing base runtime assets are required. No files deleted. The public ChatGPT Sites deployment was not modified.

## Testing

22/22 available Node regression tests passed, including fresh and depleted-save inventory checks. Runtime JavaScript syntax and Python launcher-server syntax passed. Live browser gameplay and the unavailable original upstream test suite were not independently verified.

See `TEST_REPORT_v28.md` for actual test output.

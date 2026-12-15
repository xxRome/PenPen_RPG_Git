# PenPen RPG v27.3 — Shared family build, starter supplies and HUD
Baseline: v27.2 local game. Install by extracting the update into the original game root with matching files overwritten. Close the server first and back up the savefile folder. Run Play PenPen RPG.bat.

## Gameplay changes
- One family AP budget (5 per level gained) and SP budget (3 per level gained), with one set of allocations. Character switches retain both allocations. Equipment, class damage types, skill identities and custom touch skill shortcuts remain individual.
- Five AP attributes: Max HP, Max MP, Defense, Attack, Evasion. Attack AP contributes equally to the base physical and magic attack stats; item bonuses still apply to their respective damage types. SP is shared by existing ability slot (MT1, ST, MT2, Buff 1, Buff 2, Ultimate and Basic), not by individual skill name. Mobility remains untrained as before.
- Existing saves: migrate the active character's previous allocation into the shared build, combining physical and magic AP into Attack. Other characters' allocations are not summed; remaining points are available in the shared budget. Keep equipment IDs, gear, progress, inventory, bindings and preferences. Existing consumable slot assignments and stock are preserved. The local server makes a one-time `savefile/penpen-save.pre-v27.3.json` backup when saving a migrated disk save. Hosted saves use a localStorage migration backup. Save schema stays 5; `sharedBuildVersion:1` indicates migration completed.
- New games only: 50 Kaya Toast (Shift), 50 Teh O (Ctrl), 10 Big Pau (Q), 10 Kopi O (E); zero Teh C Kosong Peng. Existing stocks are not topped up on reload. No changes to chest rewards or shops.
- Shift/Ctrl consumables above the right-side action controls; Q/E first two main hotbar slots. Existing custom keybinds remain supported.
- HP / MP / EXP meters are three equal columns, one row directly above the main hotbar. Identity panel still shows character, title and level. Layout responsive, including narrow landscape.
- No changes to map/EXP/boss formulas, skill mechanics, enemy art, equipment, or public deployment.

## Verification
20/20 available Node tests passed (16 previous + 4 new). JS syntax checks passed. Python SaveStore migration backup test passed. Chromium static layout measurement using actual HTML/CSS and generated hotbar markup passed at 1366×768, 844×390, 390×844, 320×568, 600×400 and 500×300. Navigation to the runtime site is blocked by the environment (ERR_BLOCKED_BY_ADMINISTRATOR); live gameplay, keyboard/touch events and device performance were not independently verified. Original pre-v27.2 development suite remains unavailable.

## Handover
Patch is based on the checksum-valid v27.2 Local Game ZIP. Source changes are incremental; no files deleted. Preserve the launcher and server when integrating, and preserve the same hosted origin. Back up saves before updating. Full old individual allocations are available in the migration backup, not active game state. 

# PenPen RPG v27.2 — NEL overhaul
Baseline: v27 (recovered source) + v27.1 local save patch.  
Development status: implemented locally; NOT published. This revision does not restructure the CCL campaign.

## Installation
1. Stop the previous local server and close the game.
2. Make a copy of the entire existing game folder, including `savefile/`.
3. For the incremental update, extract directly into that folder and overwrite matching files. Do not delete other files or your savefile folder.
4. Double-click `Play PenPen RPG.bat`; use the same localhost:8000 origin to import any previous browser progress if a disk save does not yet exist.
5. The full local runtime ZIP is an alternative for a fresh folder; copy the existing `savefile` folder into it before launch if retaining progress.
6. Do not run the old `python -m http.server` launcher. The custom Python server is required for disk writes.

## Implemented
- New Game/Reborn begin at Punggol Coast. Preserve all 33 numeric map IDs, the 14-area NEL route, all existing backgrounds, all nine characters, skills and gear systems.
- Main NEL progression is rightward; home no longer requires a return journey. The home-to-central bus remains.
- New destinations require their listed level; an unvisited onward combat route also requires the current map's first boss clear. Previous visited stops remain accessible. Express travel to visited stops unlocks at home. The first CCL-only area must be Cantonment via HarbourFront after Level 50 and all three harbour stamps. Previously visited CCL content is grandfathered for older saves.
- Hougang Village is mob-free. Existing background stays unchanged. Free recovery, four original shop types, home service menu, enhancement workshop (existing gear panel), isolated configurable stationary DPS benchmark with skill previews, and a repeatable Adventure Board (one hunt or boss contract; claim at home). Other gear menus remain usable outside home to preserve existing functionality. No rewards from training.
- Outram Park has 76 patrol positions, existing protected market/stamp layout and Pearl's Hill Guardian. Uses existing `cart`, `patch`, and `medic` sprites as placeholders for Rogue Supply Cart, Bandage Slime and the boss. Original village mob and boss art files are retained; optional Backstreets map deferred. The previously suggested separate Medical Mech art/elite species is not newly created; elites use normal roster art and elite HP.
- Existing supplies, classes, combat skills, upgrade probabilities, Pien pity, Tuna and equipment reward tables remain. Bosses grant 1 Pien and guaranteed Rare/Epic equipment on every defeat.
- Regular/elite respawn: 4/30 seconds. NEL/CCL boss respawn: 300/480 seconds. Active-play countdown advances across maps, pauses when game is closed or paused, persists in save, and does not revoke first-clear access. The first boss summon needs unique spawn defeats and any tutorial; subsequent summons require only timer expiry.
- Navigation UI and field guide updated; NEL all hubs now gated by level. CCL levels/layouts remain as before, but global EXP/HP formula, first-clear flag, respawn system and level checks apply. CCL hub stamp calculations use the new EXP curve; old automatic boss level floors removed. Full CCL balancing is pending.

## Scaling formulas (Round 1)
- Player EXP to next level = 200 + 30 × (L − 1).
- Base regular mob EXP = 20 + 2 × (L − 1). Boss EXP = 4 × regular EXP. Elites give regular EXP as before.
- Regular HP = round(90 + 22 × (L − 1) + 1.2 × (L − 1)^2). Elite HP = round(2.4 × regular HP). Boss HP = 8 × regular HP.
- Existing Reborn HP/XP multipliers are applied separately. Damage threat now uses a modest 1 + 0.035 × (map level − 1) factor in addition to existing round threat, rather than the old CCL-only threat adjustment. HP values are deterministic base values rather than randomized regular HP.
- Cumulative EXP to Lv. 50 is 45,080. To Lv. 60 is 63,130. Level 60 → 61 costs 1,970.
- XP floors/top-ups removed from campaign combat; fixed one-time map objectives provide the hub XP. `ensureLevel` remains only for isolated preview/test construction.

## NEL balance table
Target time is a design objective, not measured gameplay duration. The simulated path starts with a clean save, collects all stamps, satisfies tutorials, first boss clear and the exact next-level gate, then travels. Non-boss defeats include elites. XP carry-over explains lower counts than standalone gap calculations.

| Map | Entry level | Mob HP | Mob EXP | Boss HP | Boss EXP | Quota | Objective EXP | Simulated non-boss defeats | Exit level | Target |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Punggol Coast | 1 | 90 | 20 | 720 | 80 | 10 | 0 | 18 | 3 | 2m |
| Punggol | 3 | 139 | 24 | 1112 | 96 | 12 | 0 | 19 | 5 | 2m |
| Sengkang | 5 | 197 | 28 | 1576 | 112 | 15 | 0 | 20 | 7 | 2m |
| Buangkok | 7 | 265 | 32 | 2120 | 128 | 15 | 0 | 34 | 10 | 2m |
| Hougang Village | 10 | — | — | — | — | — | 970 | 0 | 12 | 2m |
| Hougang Central | 12 | 477 | 42 | 3816 | 168 | 20 | 0 | 51 | 16 | 3m |
| Serangoon | 16 | — | — | — | — | — | 2,040 | 0 | 19 | 3m15s |
| Boon Keng | 19 | 875 | 56 | 7000 | 224 | 25 | 0 | 68 | 24 | 3m30s |
| Little India | 24 | 1231 | 66 | — | — | — | 3,740 | 0 | 28 | 3m45s |
| Dhoby Ghaut | 28 | — | — | — | — | — | 4,220 | 0 | 32 | 4m |
| Clarke Quay | 32 | 1925 | 82 | 15400 | 328 | 30 | 0 | 84 | 38 | 4m15s |
| Chinatown | 38 | 2547 | 94 | — | — | — | 5,420 | 0 | 42 | 4m30s |
| Outram Park | 42 | 3009 | 102 | 24072 | 408 | 30 | 600 | 111 | 50 | 4m45s |
| HarbourFront | 50 | — | — | — | — | — | 300 | 0 | 50 | 5m |

Total: 405 non-boss defeats + eight boss defeats; final Level 50, 378/1,670 EXP. The HarbourFront stamp reward (300) is earned after reaching Level 50; Outram Park stamps add 600 EXP, reducing mandatory hunting. The five non-final hub objectives total 16,390 EXP; all objectives total 17,290. The target journey duration remains 46 minutes.

## Saves and migration
- Keep save format 5 and key `penpen.starfall.v1`; add `nelVersion: 1`, `balanceVersion: 3`, `bossCleared`, `bossRespawn`, and optional `contract`.
- Preserve existing levels, proportional XP-bar progress, AP/SP allocations, gear, currencies, inventory, visited map IDs, pickup/stamp records and first-clears. Existing active v27 boss HP migrates proportionally to its new maximum; old defeated bosses gain their full respawn countdown. New journey starts at the coast. A migrated low-level home save without a coast visit is moved to Punggol Coast to avoid being stranded, retaining its home visit.
- Disk saves remain at `savefile/penpen-save.json`; the server keeps `penpen-save.previous.json` plus a permanent `penpen-save.pre-v27.2.json` when an old physical save is first converted. Hosted/browser saves retain a best-effort pre-v27.2 backup. Nothing in the update archive writes to or includes a user's actual savefile directory.
- If a legacy save lacks enough EXP for a new destination, it can revisit old combat areas and complete newly added hub objectives; existing visits are preserved. No promise of downgrade compatibility: use the backed-up old save if reverting the game.

## Verification
- All 16 new focused Node regression tests passed. Includes full route simulation, gates, all 33 map layouts/required local sprites, boss timers, guaranteed repeat Pien, CCL lock/respawn, idempotent save migration, home services, no duplicate stamps, Reborn and construction of all 72 skill previews.
- All runtime JS modules pass `node --check`.
- Python SaveStore checks passed for atomic writing/reloading, permanent migration backup and stale-session rejection.
- Controlled nine-character damage benchmark used the real Adventure simulation: half AP invested in attack, common weapon at the character's level bracket, no enhancements or SP, 10s regular test (one target before Lv. 10; five grouped targets afterwards) and 30s single boss target, rotation after skills unlock. Results are damage throughput, not measured map clear times. See TEST_REPORT_v27.2.md.
- Original repository upload was truncated during `references/generated_images/`; 703 complete entries were recovered with CRC/length validation, including the entire alphabetical `dist/` section (487 original runtime files). The old test directory was after the truncated section and unavailable. No full original regression suite claim.
- Browser navigation was blocked (`net::ERR_BLOCKED_BY_ADMINISTRATOR`). Visual rendering, live keyboard/touch play, local server browser integration and exact 2–5 minute pacing are not certified. Test on your PC before deploying.
- Late-NEL boss HP looks too low in the synthetic benchmark. The agreed HP formula is retained; consider targeted boss HP or encounter tuning after real play. No hard elapsed-time gate added. CCL Level 50–100 redesign, new bespoke Outram art, physical/manual training arena, additional home storage/gallery and the Backstreets map remain deferred.

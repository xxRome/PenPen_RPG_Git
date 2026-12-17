# PenPen RPG v34.5 — Early progression, portable saves and pause menu

Baseline: v34.4. This release changes early XP thresholds, four boss kill quotas, Kaya Toast, pause navigation, JSON save portability and local launch/quit. No skill, combat, art, map geometry, enemy population, reward, equipment or hosting configuration changes.

## Progression
- Lv1–10 inclusive: `Math.round(previousXpCost(level)/2)`; Lv11+ unchanged. XP thresholds at Lv1–10: 100, 105, 111, 116, 122, 128, 134, 141, 148, 155.
- Reward budgets use the previous XP curve so mob, first-clear, stamp and quest rewards do not shrink. The original estimated grind duration is retained as a historical calibration reference, not a new measured duration.
- Boss quotas (round up): Punggol Coast 21→11, Punggol 28→14, Sengkang 34→17, Buangkok 41→21. Spawn layout and `spawnQuota` remain unchanged.
- `earlyXPVersion=1` is independent of `balanceVersion=4` (boss HP migration). Older saves preserve the fraction of progress at Lv1–10; higher levels remain unchanged. An already-satisfied quota remains satisfied; prior clears and spawn IDs remain intact. Disk backup `savefile/penpen-save.pre-v34.5.json`; browser backup `penpen.starfall.v1.backup-v34.4`.
- Kaya Toast (f0) now heals 150 HP, capped to missing HP. Shared `recoveryLabel()` updates inventory, shop, hotbar and shortcuts. Other supplies unchanged.

## Menu and portable saves
- `dist/js/core/app.js` groups Resume, six game tabs, optional home/Reborn controls, settings, Save Game/Save & Quit, Export/Import JSON, field guide and small New Game button. Existing reset confirmation retained.
- `dist/js/save/portable-save.js` exports the existing `{format:1,game,preferences:{keys,quick,sound}}` envelope, with no session token. Version 5 saves in this envelope or raw version 5 saves for active maps can be imported. Raw saves retain current preferences. Import validates size (16 MiB), JSON and essential structure, constructs a detached Adventure, requests confirmation, confirms the current save, persists the candidate, then swaps the live game and refreshes controls/map assets. It does not support raw versions 1–4 or retired-map records outside the current active campaign. Existing automatic old-save migration remains unchanged.
- Local server persists `penpen-save.pre-import.json` before replacement (latest previous import only); browser uses `penpen.starfall.v1.backup-import`. Backups are separate from rolling previous-save backups. Browser storage quotas can prevent import; the current game is retained on failed writes. Browser preference rollback is best effort. Disk server sequence/session checks remain in effect.
- `dist/launch.html` opens a named script-created game tab via a user click. BAT unchanged; Python `--open` now opens the launch page on the same localhost port. Save & Quit only attempts `window.close()` after a confirmed save. A manually opened tab may not be closable by script; locked saved screen remains. Launcher page stays open and local server keeps running. Hosted index and hosting configuration unchanged.
- When applying the overlay, close the game tab, stop the old local server and restart via `Play PenPen RPG.bat`; otherwise the previously running Python server will not load the updated launcher/backup logic.

## Verification
See `docs/TEST_REPORT_v34.5.md`. Complete archive and overlay patch provided separately. No original user save is included in either ZIP. Physical Windows/mobile testing and unrestricted full-game browser startup remain outstanding.

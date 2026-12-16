# PenPen RPG v32.3 — Dynamic skill level cap

Baseline: exact v32.2 Complete Game, all 742 manifest hashes verified. No hosting changes.

## Rules
- Every unlocked trainable skill (Basic, MT1, ST, MT2, Buff 1, Buff 2, Ultimate) has a skill level cap equal to character level. Locked skills have a cap of zero. Mobility remains automatic and does not consume SP.
- 3 shared SP per character level after Lv1. No fixed endgame cap: the skill cap continues rising beyond Lv150. Character level and existing skill evolution stages are independent of allocated skill points.
- Skills panel shows `Skill Lv. current / cap`, marks MAX, and disables + and Max when there is no remaining capacity or SP. Max spends the smaller of remaining SP and available capacity. Negative allocations continue to refund points.
- Existing diminishing-return SP damage/duration formula remains unchanged. No nominal skill damage, enemy HP, EXP, timing, attack line/target limits, equipment, map geometry or artwork changes.
- Old allocations are capped upon restoration; excess is returned to the available SP pool, not lost or automatically reassigned. Valid allocations are retained. Save format 5 remains; `skillCapVersion: 1` records the migration. Disk backup: `savefile/penpen-save.pre-v32.3.json`; browser fallback backup uses `.backup-v32.2` suffix.
- The cap equals character level by design, rather than a separate unlock-relative progression. Thus a Lv60 character can spend up to 60 SP on an unlocked skill, including the newly unlocked Ultimate, subject to remaining SP.

## Runtime scope
`dist/js/progression/progression.js`, `dist/js/ui/panels.js`, `dist/js/core/app.js`, `dist/field-guide.html`, `local_server.py`. Launcher unchanged. Tests: 116 JS passed, 46 inherited skips, 30 Python passed. All 46 JS modules passed syntax checks. Native Windows and interactive browser gameplay not tested.

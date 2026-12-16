# PenPen RPG v31.3 handover
Baseline: v31.2. New version: 31.3.0. Run Play PenPen RPG.bat, localhost:8000. Overlay patch requires v31.2.
## Combat
Attack level anchors use reference HP, with AP/weapon/equipment modifiers. Separate calibrated regular and boss HP. Class-specific percentage/lines/targets, progression capped at Lv150, normalized per-line budgets, independent critical rolls. SP diminishing returns 0.5*S/(S+60), recovery floor 0.18s, crit damage cap 300%, CDR 50%, damage reduction 85%, dodge 60%. Existing equipment, skills' visual identities and map assets retained.
## Progression
EXP cost round(200*1.05^(level-1)); per-map rewards calibrated to reference rates, 2 minutes below Lv50 and rising to 7 minutes at Lv150. Elite EXP 2.4x, boss 8x, first clear bonus <=5% map budget, Round 1 only. Respawn kills count towards first summon. Downtown preparation patrols pay special EXP during Lv108–119 after first clear. Safe-town stamps retain non-combat progression. Reborn HP/EXP x1.8 per round, damage x1.3. All 59 visits, 44 campaign boss clears, Lv152 retained.
## Saves
balanceVersion 4 preserves partial level EXP fraction, existing level, equipment and clears. Partial boss HP migrated proportionally. Permanent disk backup penpen-save.pre-v31.3.json. New quota counts legacy distinct kills as starting progress.
## Files
docs/COMBAT_BALANCE_v31.3.json contains all live map stats and grinding plans. docs/MAP_LAYOUT_HASHES_v31.2.json protects layouts. tools/benchmark_combat_v31_3.mjs reproduces headless samples. Historical tests asserting obsolete balance or historical file scopes are explicitly skipped; see docs/SUPERSEDED_TESTS_v31.3.md. See TEST_REPORT_v31.3.md.
## Limitations
Pacing is calibrated, not live-tested. Large boss HP increases reflect proposed higher sustained DPS. No artwork or geometry change. No deployment.

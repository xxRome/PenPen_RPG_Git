# PenPen RPG v32.1 — Class attack clocks

Baseline v32.0. Apply patch over v32.0 or extract complete game, preserve `savefile/`, launch `Play PenPen RPG.bat`. No migration required. No hosting change.

## Class balance
- Base basic/MT1 intervals (seconds, in stable save order): Ah Pen .62, Pen Ah 1.00, Kujipen .48, Scoopen .76, Penman .96, Pendy .86, Pengu 1.12, Pengy .70, Pinkypen .82.
- Skill casting interval = max(.18, class base × slot factor / (1 + total speed bonus/100)). Slot factors: Z and X 1, V 1.15, B .85, A/S .60, D 1.35. Existing training, gear and speed buffs included up to +300%. Fixed cooldowns still use CDR, not haste. Mobility C unchanged.
- Wind-up fraction is skill-specific, scaled to effective recovery; scheduled non-projectile damage finishes within 94% of recovery. Basic shots still use actual projectile travel. Buffs activate immediately but use class-scaled recovery. Buff stats/duration remain unchanged. Non-Ultimate tails retain .14s; Ultimates >=.68s, Pen Ah longer cinematic. Blink lock and slam landing scale with the cast clock.
- Damage budgets normalized per evolution stage to v32 nominal average throughput: repeatable skills use effective unbuffed interval (including training), cooldown skills use unchanged cooldown; ST incorporates existing boss multipliers and Pendy's sustained 1.5× binding effect. Area skills use sqrt(target count) and measured role corrections; melee and healer role factors remain modest. Equipment haste does not dynamically reduce per-cast damage. Exact values in CLASS_BALANCE_v32.1.json. All line caps, counts, reach, SP, cost, map data, HP/XP and artwork retained.
- Test results in TEST_REPORT_v32.1.md. Short headless samples show improved balance, not proof of equal live DPS. Buffed/optimized combat and visual timing still need live playtesting.

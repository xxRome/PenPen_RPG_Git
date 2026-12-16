# v32.1 verification

- All 731 v32 baseline manifest entries verified; benchmark baseline directory independently matched the manifest.
- JavaScript: 109 passed, 46 inherited historical skips, 0 failed (155 tests). Four new tests cover all nine class clocks, 7 cast types, gear haste and speed buffs, nominal throughput conservation across 9 level stages and 5 offensive slots, 45 real attack cast configurations and 18 buff activations. Historical v32 fixture retains line/target/cooldown assertions; its old timing and per-cast damage expectations are intentionally replaced by the new balance assertions. v31.3 skill-table assertion now tolerates floating-point rounding.
- Python: 29 passed; JS syntax: 46/46. All original asset hashes, map definitions, server and launcher match v32. No save schema change.
- Benchmark: 72 moving-map samples per release, 30 seconds each, regular-equivalent kills/min. Script is `tools/benchmark_combat_v31_3.mjs`. Results are estimates, not timed campaign runs.

| Level | v32 median | v32.1 median | v32 max/min | v32.1 max/min |
|---:|---:|---:|---:|---:|
| 1 | 18 | 22 | 2.29 | 1.20 |
| 12 | 50 | 52 | 1.63 | 1.53 |
| 32 | 82 | 78 | 2.48 | 1.30 |
| 50 | 56 | 50 | 2.57 | 1.58 |
| 80 | 76 | 78 | 2.81 | 1.48 |
| 106 | 130 | 130 | 2.52 | 1.42 |
| 120 | 134 | 134 | 2.74 | 1.47 |
| 150 | 224 | 214 | 2.36 | 1.44 |

- 30-second ST-only boss dummy benchmark (`tools/benchmark_boss_v32_1.mjs`): normalized sustained DPS range 2344–2745 (% of Attack/s), fastest/slowest 1.17×, including binding and existing boss bonuses. No active buffs, critical hits or resource scarcity; no claim of equal fully optimized DPS.
- Benchmark results and exact level-150 skill values: `docs/CLASS_BALANCE_v32.1.json`.
- No live browser rendering or native Windows testing performed. Haste and visual scheduling tested headlessly; projectile travel time and mobility remain independent of attack speed. Actual buff uptime, crit variance, range and map navigation still affect realized performance. No changes to HP, EXP or boss quotas.

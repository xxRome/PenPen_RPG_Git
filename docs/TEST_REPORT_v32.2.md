# v32.2 verification

- All 737 v32.1 baseline manifest entries verified prior to editing.
- JavaScript: 112 passed, 46 inherited historical skips, 0 failed (158 tests). Three added tests cover actual displayed attack intervals across nine classes with gear haste and native speed buffs, nominal ST damage/DPS dominance at every integer level 20–200 and six haste values, and actual single-target locking against three overlapping enemies. Prior throughput test updated to enforce unchanged Basic and Ultimate means, 10% higher ST mean, and limited MT reductions; no new tests skipped.
- Python: 29/29 passed. JavaScript syntax: 46/46 passed.
- Nine 30-second ST boss dummy benchmarks: 2678–3006 normalized % of Attack/s; fastest/slowest ratio 1.1225 (previously approximately 1.17). No criticals, active buffs or MP scarcity. This is a simulated estimate.
- 72 moving-map samples, 30 seconds per class/map, compared with v32.1 results from the same benchmark script. Regular-equivalent kills/min:

| Level | v32.1 median | v32.2 median | v32.2 max/min |
|---:|---:|---:|---:|
| 1 | 22 | 22 | 1.20 |
| 12 | 52 | 52 | 1.43 |
| 32 | 78 | 74 | 1.50 |
| 50 | 50 | 54 | 1.68 |
| 80 | 78 | 78 | 1.77 |
| 106 | 130 | 126 | 1.48 |
| 120 | 134 | 134 | 1.38 |
| 150 | 214 | 220 | 1.55 |

Some class-specific mobbing spreads widen despite broadly stable median rates. No enemy HP/EXP tuning performed. Live browser layout, native Windows and actual gameplay times remain unverified. The earlier skipped checks concern superseded historical balance and file scopes, not new failures.

- Strict baseline comparison: only three runtime files changed (progression.js, panels.js, style.css). All map and asset hashes, launcher, server and save schema unchanged.

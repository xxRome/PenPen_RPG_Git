# v32.4 regression and balance verification

- JavaScript: `node --test tests/*.test.js` — 122 passed, 0 failed, 46 previously skipped historical checks. Four historical test files updated to reflect new enhancement units/values and preserve their functional checks; no new skips.
- Python: `PYTHONPATH=. pytest -q tests/test_*.py` — 31 passed, including permanent pre-v32.4 save backup.
- Six new JS regression tests cover 2% success at star 31+, 100 consecutive failures without pity, exact bonus boundaries, caps through level 10000, all native slots, percentage rounding, paid Potential caps and regeneration, 30000 deterministic rarity rolls, and legacy migration/idempotence.
- All runtime JS syntax checks pass.
- Deterministic 30-second moving-map runs: 72 old vs 72 new (nine classes × eight levels), identical results using the same layout seed (`Math.random=()=>.5`) and simulation RNG. Common unenhanced gear, no SP, balanced AP, plentiful potions. This is not a live playtest.
- 225 theoretical basic-DPS snapshots (9 classes × 5 levels × 5 equipment builds), with expected critical damage and casting recovery. Lv150 median ratios 1.00/1.33/1.76/2.29/2.97. Optimized example above initial target; no combat formulas changed to force target. Not actual boss/rotation DPS. Full economy and future high-level mobs not simulated.
- Existing maps/assets unchanged; launcher retained. Native Windows and interactive browser testing not performed.

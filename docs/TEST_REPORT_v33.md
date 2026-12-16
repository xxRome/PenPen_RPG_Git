# v33 verification

- JavaScript full regression: 147 passed, 0 failed, 46 historical skips unchanged (193 total).
- Python: 31 passed, 0 failed.
- JavaScript runtime syntax: 48 files passed node --check.
- Eleven new mob tests: hit-only regular aggro; no zero-damage aggro; persistent pursuit outside spawn bounds; convergence without spacing; stun/bind/reservation/confusion; valid territory for all 4,677 spawn slots across 59 maps; ledge and displacement limits; real projectile/reflection aggro; respawn/load reset; boss arena/proximity; ranged activation; overlapping melee targets and independent damage stacks.
- Existing map-layout, asset, combat progression, damage text, save and launcher tests pass unchanged.
- No new skipped tests. No browser/Windows live testing performed; actual movement feel and grind-time effects require playtesting.
- Complete ZIP integrity, per-file SHA-256 manifest and patch overlay verified during packaging.

# v32.4.5 verification

- JavaScript: 133 passed, 0 failed, 46 historical skips (unchanged). Six new tests; two historical test files updated for intentional stack semantics.
- Python: 31 passed, 0 failed.
- Runtime JavaScript syntax: 46 files passed node --check.
- 45 real offensive class/skill combinations verified at Lv150 (9 classes × Basic, MT1, ST, MT2, Ultimate), including exact per-target line counts.
- Two overlapping 12-line attacks retain all 24 live labels and apply all damage. Newer stack paints after older at multiple viewport scales. Older anchors, lifetimes and indices unaffected by new casts. Tests also cover delayed hits, mixed expiration and enemy respawn identity.
- 54 deterministic baseline combat traces matched v32.4.4 (9 classes × six attack/mobility slots, three seconds each), including hit damage/crit sequence, enemy HP, player HP/MP and cooldowns.
- Reward renderer and reward gain tests passed unchanged.
- No new cap on active stacks per enemy; existing 900-effect admission guard retained. No live browser or native Windows test. Long stacks and dense overlaps still need in-game visual/performance checks.
- Full ZIP integrity, manifest hashes and overlay equivalence verified during packaging.

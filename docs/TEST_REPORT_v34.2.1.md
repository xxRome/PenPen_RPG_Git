# Test report — v34.2.1

- Node regression suite: 186 passed, 0 failed, 46 historical skips (232 tests). Seven new targeted tests; no historical test edits or additional skips.
- New tests compare lethal vs durable targets for every class and all five damaging skill slots at Lv150 in both directions (90 paired cases, 180 simulations); hit counts and emission timestamps match. All 50 Kujipen combo step/tier/direction cases verified on lethal targets. Immediate melee, projectile basic hits, AoE and scheduled skills are covered. Additional tests cover death by another cast before or after first contact, single reward payout for ordinary mobs and bosses, equipment and currency state, leech/status preservation, respawn identity, crowded effect pool and original damage animation lifetime/order. Cosmetic critical rolls use an independent seeded per-cast PRNG; neither injected nor global gameplay RNG is consumed after death.
- Python: 31 passed, 0 failed (`PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=. pytest -q -p no:cacheprovider tests/test_*.py`).
- Runtime JS syntax: 51/51 passed (`node --check`).
- Damage renderer and animation module byte-identical to v34.2. Skills, damage coefficients, stats, cooldowns, assets, maps, save format, server and Windows BAT launcher unchanged.
- Existing 900-effect suppression no longer truncates successful cast damage labels; it remains for uncast damage labels. Existing 12-line per-target per-cast cap and 0.8s lifetime remain. This can increase peak rendering load; mobile performance and native Windows/browser gameplay not tested.
- Live enemies still obey original target selection, reservation and status rules. If an enemy dies before first contact, that cast does not create ghost hits. Map reloads still discard pending effects.
- Complete ZIP: 815 files; SHA-256 manifest records 814 payload files (excludes itself). Overlay reconstruction verified byte-for-byte against the complete archive.

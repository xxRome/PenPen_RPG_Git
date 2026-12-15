# PenPen RPG v29.1.0 — enhancement balance

Baseline: authoritative complete v29.0.0 ZIP (SHA-256 a26c00136f758b09351fdddf9ad1cda750a0b00c7d2f49a5448060fef6bdbad5). This complete update preserves v29 inventory, universal weapon eligibility, save schema 5/envelope 1, launcher, NEL/CCL, assets and optimizations. Prior handovers remain historical; this document supersedes their enhancement tables.

## Potential
Values by Rare/Epic/Unique/Legendary:
- Attack %: 3/6/9/12
- HP, MP, defense, evasion %: 4/7/10/15
- Critical rate pp: 3/6/9/12
- Critical damage pp: unavailable/unavailable/9/15
- Attack speed %: 3/5/10/20
- Cooldown reduction %: 3/6/9/12
- HP/MP regen per 5s: unavailable/5/10/20 each.

Weighted pools (weights retained for existing permitted lines where possible; new weights chosen by developer): weapon Attack 5, crit damage 2, speed 2; top HP 4, MP 2, defense 3, HP regen 2, MP regen 2; bottom HP 2, MP 2, defense 3, evasion 2, crit 3, HP regen 2, MP regen 2; hat HP 4, defense 3, evasion 2, crit 3, CDR 1. Zero-value lines excluded at each tier. Three independent rolls, duplicate lines allowed, Pien cost, tier-up odds and guarantee counters unchanged. Gloves (future): crit rate, crit damage, speed, CDR; do not add slot or assets until requested. Existing combat caps unchanged (crit 100%, crit damage 250%, speed +300%, CDR 40%).

## Scrolls
All strengths and grades cost one scroll point per attempt. Stat amount, grade odds, Tuna cost, maximum points, recovery cost unchanged. Existing spent/failed point counts and flat bonuses retained (no retroactive refund; historical scroll strengths not stored). Restore validation now permits up to 9 × scale × stat multiplier per successful point to avoid truncating new Superior bonuses. Quick sell protections unchanged.

## Star Force
For original rarity-adjusted base weapon Attack B and current stars S, next success grants max(1,ceil(0.02*B))+S Attack. Total = S*max(1,ceil(0.02*B))+S*(S-1)/2. Each successive star adds exactly one more Attack than its predecessor. Armor keeps max(S,ceil(B*S*0.02)) per base stat. Existing stars retained and recalculated automatically. Max stars, unlock, cost, success chance and no destruction/downgrade unchanged. Shared workshop displays marginal gain and next cumulative total.

## Save compatibility
`enhancementVersion:1` marks upgraded saves; permanent local `savefile/penpen-save.pre-v29.1.json` created on first migrated write. Best-effort browser backup `.backup-v29`. Previously rolled Hat MP/MP regen (including pending rolls) grandfathered, using revised tier values, identified as legacy lines in details; they cannot be newly rolled. All other current lines remain valid. Existing equipment IDs, tiers, pending choices, pity, scroll points, stars and loadouts retained. Downgrade requires restoring the previous save backup. No personal saves included.

## Scope / limitations
No gloves implementation, CCL rework, economic rebalance, cost changes, or live combat tuning. Superior is now most powerful per point but costs more. Increased damage and secondary bonuses may change campaign difficulty; real gameplay balance not measured. Native Windows and real-browser UI not verified in this run. See TEST_REPORT_v29.1.md.

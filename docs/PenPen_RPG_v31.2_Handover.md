# PenPen RPG v31.2 — Gloves, Shoes and Belt

Baseline: v31.1.0. New release: v31.2.0.

## Implementation
Seven equipment slots: Weapon (0), Top (1), Bottom (2), Hat (3), Gloves (4), Shoes (5), Belt (6). Only the weapon equip state is family-wide. The six other slots are per-PenPen, using shared inventory, just as previous armor. New and migrated saves keep the three new slots empty initially; no free accessories, currency or changes to existing equipped items. The original save schema version 5 remains valid; `accessorySlotsVersion: 1` marks restoration. First migrated disk save creates `savefile/penpen-save.pre-v31.2.json` once.

All seven types use existing rarity multipliers, levels, prices, scrolls, recovery, stars, Potential, purchase, drops and inventory/quick sell protection. New types are sold by the clothing shop; gear-drop type selection is uniform among seven types, with the prior overall drop chance and rarity distribution unchanged. No attack scrolls on Gloves, no new movement speed or jump modifiers on Shoes. Existing caps and base equipment pools remain intact.

## Potential values and weights
| Slot | Stat | Rare | Epic | Unique | Legendary | Weight |
|---|---|---:|---:|---:|---:|---:|
| Gloves | Critical Damage (pp) | — | — | 9 | 15 | 30 |
| Gloves | Critical Rate (pp) | 3 | 6 | 9 | 12 | 30 |
| Gloves | Attack Speed (%) | 3 | 5 | 10 | 20 | 25 |
| Gloves | Attack (%) | 3 | 6 | 9 | 12 | 15 |
| Shoes | Evasion (%) | 4 | 7 | 10 | 15 | 35 |
| Shoes | Attack Speed (%) | 3 | 5 | 10 | 20 | 25 |
| Shoes | Cooldown Reduction (%) | 3 | 6 | 9 | 12 | 20 |
| Shoes | Defense (%) | 4 | 7 | 10 | 15 | 20 |
| Belt | Max HP (%) | 4 | 7 | 10 | 15 | 30 |
| Belt | Max MP (%) | 4 | 7 | 10 | 15 | 20 |
| Belt | Defense (%) | 4 | 7 | 10 | 15 | 30 |
| Belt | HP regen (/5s) | — | 5 | 10 | 20 | 10 |
| Belt | MP regen (/5s) | — | 5 | 10 | 20 | 10 |

Weights normalize over eligible stats for each tier; three independent lines with duplicates permitted. Maximum 21 equipped Potential lines. Critical rate capped at 100%, critical damage 250%, attack speed bonus 300%, cooldown reduction 40%.

## Design choices made during implementation
Lv1 Common base stats: Gloves +2 Defense/+1 Evasion; Shoes +1 Defense/+3 Evasion; Belt +2 Defense/+6 HP/+5 MP. All scale with existing rarity/level formulas. These base stats were not part of the approved Potential draft. Three simple original 96×96 WebP UI icons added. No change to rendered character appearance or skill animation. No change to enemy HP or EXP to offset the extra equipment slots; live balancing remains to be done.

## Compatibility and tests
The new strict v31.2 scope test permits only six modified runtime files and three new icons. Historical tests accommodate only the intended additional assets/slot list. All 59 maps, map art, enemy art, progression, Reborn requirements, launcher and previous equipment values are unchanged. JS: 141 passed. Python: 28 passed. All 46 JS files syntax-checked, 432 WebP assets decoded. Native Windows/browser gameplay not tested.

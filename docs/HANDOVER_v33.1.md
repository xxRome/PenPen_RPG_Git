# PenPen RPG v33.1 — Early-map mob density

Baseline: v33 (package 33.0). New package version: 33.1.

| Map | Map ID | v33 non-boss spawns | Requested reduction | v33.1 non-boss spawns | Actual reduction | Elite spawns retained |
|---|---:|---:|---:|---:|---:|---:|
| Punggol Coast | 9 | 45 | 50% | 23 | 48.89% | 1 |
| Punggol | 3 | 55 | 40% | 33 | 40.00% | 1 |
| Sengkang | 2 | 63 | 30% | 44 | 30.16% | 2 |
| Buangkok | 8 | 30 | 25% | 23 | 23.33% | 2 |

Only four maps were named despite the request referring to five. All other maps are unchanged. Counts include regular and elite spawns but exclude separately activated bosses. Round the retained population to the nearest integer (half up). Preserve all elites, distribute removals proportionally over the original physical lanes, and keep every previously populated lane populated. Retained slots retain their original coordinates, patrol bounds, elite flags, IDs, seeded skin selection and random attributes. Removed slots cannot respawn. Old timers for removed IDs expire harmlessly; timers for retained IDs still refer to the same enemy. Previous kill totals, cleared records, equipment, currency, player progression and boss state remain intact; no save migration or format change.

Runtime changes: `dist/js/world/districts.js` thins the four maps' original spawn arrays; `dist/js/core/game.js` retains stable slot IDs and uses ID-based respawn lookup. Other 55 map layouts, all terrain/collectibles/artwork, zone data, mob stats, EXP/Tuna rewards, drop rates, respawn delays, boss kill quotas, v33 aggro and overlap behaviour remain unchanged. Reduced density may lengthen grinding; no progression recalibration or live gameplay testing performed.

Installation: extract complete archive into a new directory and transfer existing `savefile/`, or overlay patch onto v33. Back up saves first. Windows `Play PenPen RPG.bat` included; hosting unchanged.

# Pengu — Tidal Yokozuna | approved skill implementation handover

Approved reference: **iteration 6**, `reference/pengu_skills_preview.html`. Production design baseline: v35.1; the Dev Chat must integrate into its newest actual game build, not roll back to v35.1. This archive is a reference/source/art handover, NOT a drop-in production patch. No production files are changed. Start with `integration/ENGINE_INTEGRATION.md` and use the supplied Dev Chat prompt.

## Source priority
1. Latest explicit user requirements and the exact approved iteration 6 HTML (active controller/renderer, not obsolete notes or legacy fallback functions).
2. Exact extracted source and embedded asset manifest in this archive.
3. Latest production game source for engine APIs, geometry, formulas, lifecycle and save/hosting compatibility.

## Eight skills (preview index vs native slot)
| Key | Preview index | Native slot | Unlock | Skill | Visual evolution thresholds |
|---|---:|---:|---:|---|---|
| Z | 0 | 6 | 1 | Flipper Assault | 1,10,20,30,60,100,150 |
| X | 1 | 0 | 10 | Tidal Palm | 10,20,30,60,100,150 |
| V | 2 | 1 | 20 | Yokozuna’s Judgment | 20,30,60,100,150 |
| B | 3 | 2 | 20 | Seismic Undertow | 20,30,60,100,150 |
| A | 4 | 3 | 20 | Sumo Spirit | 20,30,60,100,150 |
| S | 5 | 4 | 30 | Unshakable Stance | 30,60,100,150 |
| D | 6 | 5 | 60 | Leviathan Sovereignty | 60,80,100,150 |
| C | 7 | 7 | 10 | Tidal Rush | 10,30,60,100,150 |

## Approved mechanics
- Z 2 stages at Lv1, 3 at Lv10, 4 at Lv20. Crushing Slap, Riptide Sweep, Body Breaker, Tidal Breaker. Compact crescent → elongated curved water blade (not a straight line) → expanding cone → curling wave. Movement peak 12/20/34/30, net 10/16/28/22 world units. Preserve `basicOffset`, `basicPose`, `basicWaterGeometry`, `drawBasicWater`, recoil, contact spray and visual-only hit-stop. Optional preview synthesized sounds are not mandatory production audio. Z push 12/20/34/55 on final line for regular mobs only.
- X 2 stages at Lv10, 3 at Lv30, 4 at Lv60: Breaking Palm, Twin Current, Tsunami Palm, Grand Tidal Breaker. 2/3/4/5 lines, wave travel and overlapping successive waves. Keep direction and cast-locked target set; scheduled arrival depends on distance. Regular mob push 85.
- V three stages at Lv20, 2/6/3 lines, boss priority; retain valid locked target across chain, reset to stage one if lost/out of range. Finisher weights 1:1:2. Regular push 8. No extra target from visual splashes.
- Z/X/V independent combos, repeat while held, expiry after recovery +1/1.2/1.5 seconds respectively. Relative damage weights Z [.75,.90,1.05,1.30], X [.90,1,1.10,1.22], V [.80,1,1.20]; recovery weights Z [.82,.94,1.04,1.2], X [.9,1,1.1,1.24], V [.82,1.12,1.06]. Normalize each over unlocked stages as exact `comboSpec` does; use live native spell power/recovery and MP per stage. Z lines 1/1/1/2.
- B slam lands at normalized time .43, damage phases .43/.58/.72/.87, weights .40/.20/.15/.25. Lines 4–8 across visual tiers. Recovery at least 1.08s. Base stun 1.3s, regular push 54. Geysers originate from ground/fractures, with falling water and runoff.
- A native power buff; every third successful eligible Momentum-generating cast adds an extra stack while active. Counter resets on activation/expiry. S native guard buff; preserve reactive water armor, native caps and proposed 75% incoming knockback reduction where production has knockback support. Do not create an absorbable shield. Verify exact production buff integration and avoid multiplying native buff twice.
- D recovery at least 1.65s, land at .57, phase times .26/.36/.57/.73/.88, weights .10/.15/.45/.20/.10; 5/7/9/12 lines. Base stun 1.6s, regular push 100. Realistic-style tuna, four supplied cinematic scenes, converging currents, descent and crown splash. Backgrounds are the approved procedural enhanced scenes, NOT ultra-photorealistic photographs. No new replacement requested after approval.
- Momentum 0–5, gain once per successful cast (B +2, Z/X/V/C +1, D none), after 6s inactivity decay 1 per 2s. At cast start with 5 stacks consume all on B, D or V stage 3, +15%/+15%/+20% damage respectively; B adds .4s and D .5s base stun. Empowered cast does not generate Momentum or advance A counter. Boss stun scaled .5 with 2.4s post-stun resistance; normal mob resistance 1s; C uses .38 boss stun scale. No boss displacement. Preview spends stacks when cast begins, including a miss.
- C grounded activation, hold up to 5s, steering left/right, release/blur/death/edge stops, no auto-repeat after cap. Speed native mobility distance ×1.55, acceleration from .46× to 1× over .38s. Native MP once (8 at design baseline), native 1s cooldown starts when movement ends. Single hit per enemy per activation even when reversing. Native damage coefficient, regular push 115, stun .35s, no added immunity. Gravity and platform step-off remain active; native obstruction handling required. Persistent surf wake only during active slide, fade .55s after end.
- All water leaves textured moving trails, gravity-driven falling streams, terrain-anchored surface water and platform runoff. Each cast owns its own visual lifetime, then cleans up. Never deal damage from residual water. Preserve all nine atlases, 76 frames total; use exact frame interpolation/mesh deformation and bounded particles rather than simple blue gradients.

## Files
- `reference/`: byte-identical approved HTML and freshly captured sample frames.
- `src/pengu-preview-exact.js`: exact active controller/art/arena portion of the HTML (including embedded art); `src/preview-native-reference.js`: exact preceding native-reference bundle. Concatenating these reproduces the complete script byte-for-byte. `src/pengu-preview-external-assets.js`: same controller with only data URLs replaced by relative asset paths; for adaptation, not a runnable module or drop-in replacement. Its paths must be resolved using the production asset loader, not assumed to be relative to a JS import.
- `assets/`: 16 original WebPs decoded directly from the approved HTML, with exact SHA-256 hashes, atlas layout, dimensions and sizes. No third-party reference images included.
- `art-source/`: optional original procedural generators; runtime assets take precedence.
- `tests/`: portable Playwright regression checks, fresh raw results, instructions.
- `integration/`: engine integration and paste-ready request.
- `VERIFICATION.md`: packaging and actual test status.

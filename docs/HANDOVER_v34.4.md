# PenPen RPG v34.4 — Development handover

Baseline v34.3. Use complete archive or apply the overlay over v34.3. No save migration or hosting changes. Windows launcher and local save server retained.

## Authoritative source and scope

`Kujipen_ST_MT2_Ultimate_Implementation(1).zip` (README, source excerpts, reference HTML, ten WebPs). Kujipen id 2: replace V Chaos Execution's previous visual implementation; replace B Entropy Rift and D Event Horizon. Preserve Z Twin Fang Combo, X Void Reaver, C Voidstep, A/S buffs, all other heroes, maps and progression. Do not apply earlier combo balancing proposals. No reference dummy management, MP refill, test arena or testing UI imported into production.

## Combat contracts

Chaos Execution V: Lv20/30/60/100/150 tiers; lines by stage 2/3/4/5, 3/4/5/6, 4/5/6/8, 5/6/8/10, 6/8/10/12. Range 220/248/280/315/348; vertical tolerance 92/98/108/120/132. Fixed locks .21/.25/.30/.38; 1.2s combo window, no independent cooldown, 14 MP per stage. Boss priority then nearest; one target, no retargeting during chain. Per-line native ST power × [.78,1,1.24,1.75][stage] × (1+.12*tierIndex) / lines. Hit offsets .022+i×[.028,.024,.021,.019][stage]. Visual lifetime .46/.52/.62/.80 + .014 per tier. ST uses shared paintST, scale 1/1.10/1.23/1.35/1.49. Metallic → dark energy → fractures → singularities.

Entropy Rift B: Lv20/30/60/100/150, range 260/310/365/420/480, height 140/175/215/260/300, max targets 5/7/9/11/12, lines 3/5/7/9/12, locks .50/.56/.62/.69/.75 plus .012s. 14 MP, fixed 3s cooldown. Forward multi-elevation target selection. Exact source nonuniform offsets centralized in areaTimes; weights 1 each except final 1.7, normalized to native total power. Dynamic 3/3/4/4/5 curved sweeps and associated fractures, final rupture. Lifetime 1.02+.065*tierIndex.

Event Horizon D: Lv60/100/150; range 350/450/550, height 220/290/360, targets 12/16/20, lines 8/10/12. Lock .95+.012s, 32 MP, fixed 45s cooldown. Both directions. Early .26+i*.15s; remaining hits .78–.95s. Weights .45 early, 1.2 late, 2.5 final, normalized to native total power. Visual life 1.65s, material accretion disks, black core, fragments, plasma eruptions, 2/3/4 pressure fronts.

## Integration

`dist/js/combat/kujipen-area-skills.js` contains exact extracted procedural rendering helpers, with shared art binding. `chaos-execution.js` delegates to shared `paintST`. `kujipen-special-config.js` defines tier data and exact hit schedules/weights, also used by `progression.js`. `combat.js` routes Kujipen-only slots; `core/game.js` instantiates, updates and resets controllers. `renderer.js` draws custom effects after sprites, before damage numbers, with existing camera. `rehearsal.js` uses actual production controllers for skill previews. `art-cache.js` loads ten shared materials once per cache. They reside at `dist/assets/effects/materials/`; reuse existing banana atlas cell (224,0,224,224), visible pixels identical. No other assets altered.

New area cooldowns and locks are fixed per source (no attack-speed/CDR scaling). Geometry adapted from arena dimensions to production world bounds and real mob dimensions; existing ST wall obstruction retained. Ultimate center anchored to caster with world-space headroom. All actual damage uses native SP, stats, crits and buffs; no independent extra damage from procedural effects. v34.2.1 landed-cast overkill behavior preserved, max 12 lines per target per stage/cast, existing reward and damage-text renderer untouched. No balance pass yet.

See test report and comparison data. Live full-game HTTP navigation blocked by environment policy; controlled production browser render and reference comparisons passed, including phone/desktop renderer frame tests. No guarantee of physical device performance; occasional rendering spikes observed. Keep source choreography and material textures intact during subsequent tuning.

# PenPen RPG v34.3 — Development handover

Baseline: v34.2.1. Apply the overlay only to that release, or use the complete archive. No save migration, deployment, hosting changes, or new asset dependencies. Retain `Play PenPen RPG.bat` and `local_server.py` (localhost:8000).

## Authoritative reference and scope

User-supplied `Kujipen_MT1_Mobility_ST_Implementation(1).zip`: README, full HTML reference, integration hooks, three source extracts and cast atlas. This release implements Kujipen (id 2) X/C/V only. Do not apply earlier proposed combo balancing without a separate instruction. Twin Fang Z damage and choreography remain unchanged; its impact/recovery hook now permits eligible Voidstep cancellation. All other characters, Kujipen B/A/S/D, existing damage text, regeneration, gear, maps, saves and hosting remain unchanged.

## Skill contracts

**Void Reaver (X):** levels 10/20/30/60/100/150; lines 2/3/4/6/9/12; targets 4/5/6/8/10/12; range 255/310/365/430/505/580; height 82/96/115/145/190/235; nominal duration .45/.48/.51/.54/.57/.60s. Multiply duration by clamp(native X recovery/.48,.78,1.20). 7 MP, no independent cooldown. Phase boundaries .16/.49/.65/.68/.89. Before Lv30 all lines outward; thereafter ceil(60%) outward and remaining on collapse (Lv30) or return crossing (Lv60+). Lv60/100/150 rupture stations 5/8/10. Return to origin, preserve vertical momentum, constrain dash against solids/world edges. C cancellation only after .89. Native MT1 total cast damage budget divided by line count.

**Voidstep (C):** Lv10/60/100; first blink 200/260/300 and second 220/286/330; targets 4/6/8, vertical tolerance 48/58/68. One line per target each blink. First per-line coefficient .45/.60/.75 of native basic budget, second 1.15 times first. 8 MP per blink. Independently directed instantaneous horizontal movement; 2-second follow-up window; .5s cooldown after second blink or expiry; visual duration .16/.22/.25s. Ground/air, preserve vertical velocity and jumps, no extra attack lock. Do not cancel an unlanded Z or unfinished X hit sequence. Reuse existing map collision.

**Chaos Execution (V):** Lv20/30/60/100/150; lines per stage [2,3,4,5]/[3,4,5,6]/[4,5,6,8]/[5,6,8,10]/[6,8,10,12]. Range 220/248/280/315/348; height 92/98/108/120/132. Locks .21/.25/.30/.38 seconds, 1.14s nominal cycle; fixed locks per reference, not accelerated by haste. Zero separate cooldown, 1.2s expiry from last cast. 14 MP per stage; native regeneration, no arena MP refill. First damage .022s after stage start, spacing .028/.024/.021/.019s. Per-line coefficient = native ST cast damage budget * [.78,1,1.24,1.75][stage] * (1+.12*tierIndex) / stage lines. Boss first then nearest; one target locked for chain, no retarget if killed until new chain. No physical ST teleport or singularity pull. Visual life .46/.52/.62/.80 + .014*tierIndex seconds, scale 1.35/1.48/1.65/1.82/2.0.

## Architecture

New modules in `dist/js/combat`: `kujipen-special-config.js`, `kujipen-special-geometry.js`, `void-reaver.js`, `voidstep.js`, `chaos-execution.js`. Controllers live on Adventure; routing through native combat, game input, action update, lifecycle reset and renderer. Actual character sprites replace arena rectangles; existing banana atlas cell reused (visible RGBA matches reference). Source procedural Canvas effects retained and adapted to world coordinates, camera, collision and real hit centers. Skill tab displays tier names, each C/V stage's per-line damage, lines, targets and timing; hotbar reflects combo state. Skill rehearsals invoke production controllers. No test arena/debug UI imported.

All three skills use the existing attack-specific damage stack API. A landed sequence retains full lines after lethal hit with visual-only continuation; rewards, healing and status effects cannot duplicate. Existing 27/30px bold italic Arial, 23px spacing, 0.8s lifetime, 0.32s opaque and 0.48s fade are retained. Max 12 lines per target per cast/stage. No new raster assets.

## Verification and follow-up

See `docs/TEST_REPORT_v34.3.md` and `docs/COMPARISON_v34.3.json`. The supplied coefficients are intentionally provisional; balance full chains against the other classes later, especially V's 56 MP full chain and damage throughput. Controlled browser reference comparison succeeded; full live-game localhost startup, native Windows and physical mobile performance have not been verified. No claim of pixel-identical frames (sprites, enemy dimensions, damage text and geometry differ). Preserve reference phase timings and visual choreography during any future tuning.

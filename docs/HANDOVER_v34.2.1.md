# PenPen RPG v34.2.1 — Complete damage-line sequences

Baseline: v34.2. Only hit processing and release metadata changed. Kujipen combo balancing remains deferred.

## Implementation
- `dist/js/core/game.js`: cast tokens own a WeakSet of previously contacted enemy objects and a separate seeded cosmetic RNG. `strike` exits early for previously untouched dead targets. For an already-hit dead target it calculates a cosmetic number and calls `damageLine` only; no HP, status, aggro, training, audio, XP, kill counter, loot, respawn or save changes. Normal living-target damage and lethal reward path retained. Respawn identity is object-based, not spawn ID.
- `dist/js/combat/combat.js`: immediate melee loops finish their lines; delayed skill callbacks continue to render on dead targets previously contacted by that cast at the original scheduled times, without final-hit leech, status or displacement after death. Living-target reservation rules unchanged.
- `dist/js/combat/projectiles.js`: each successful projectile or splash hit emits the complete line count, with contact effects only for living targets. Existing shared target limits retained.
- `dist/js/combat/kujipen-combo.js`: all damage lines of each landed step appear at the original impact frame, even if the first line kills. Combo mechanics, progression and spectral effects unchanged.
- Renderer and damage-text module unchanged: normal 27 px, crit 30 px, bold italic Arial, 23 px pitch, immediate rise, 0.8s lifetime per label, 0.32s opaque then 0.48s fade, independent attack stacks, newer cast in front, lower lines in front. Delayed lines keep existing shared cast anchor. EXP/Tuna unaffected.
- Successful cast damage labels bypass the former 900-effect admission guard to avoid truncation; uncast labels retain it. Existing per-cast line cap and expiry still apply. This may increase peak mobile rendering load.

## Verification and delivery
186 JS passed / 46 historical skipped, 31 Python passed, 51 runtime JS syntax checks passed. Seven targeted tests added. See `docs/TEST_REPORT_v34.2.1.md`. Overlay patch is for v34.2 only; use complete ZIP otherwise. Save compatible, no migration. Windows BAT retained, no hosting changes. No native Windows or live full-game browser testing performed.

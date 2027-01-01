// v37.0: 7-rung tier tables on the shared ladder (progression/tiers.js).
// Old 5-rung values anchor at tiers I / III / V / VI / VII; rungs II and IV
// are interpolated, so every ladder level brings an upgrade. Column zero
// is unused. Damage comes from nativeSpell.
import {SKILLS as PENGY_MODULES} from '../skill-numbers/pengy.js';
export const slots = [6, 0, 1, 2, 3, 4, 5, 7];
import {tierOf as sharedTierOf, ROMAN as SHARED_ROMAN, comboStepsForTier} from '../progression/tiers.js';
export const ROMAN = SHARED_ROMAN;
export const tierOf = sharedTierOf;
// v50.38 (xxRome, via Skills Edit chat): the kit tables' single home is
// the SKILLS modules in skill-numbers/pengy.js — each module carries its
// tier table as `t`, the config-layer type label as `configType` and its
// cadence as `cadence`; the views below are rebuilt from the modules in
// slots order, value-identical to the old EXTRA tables.
export const SKILLS=slots.map(s=>{const m=PENGY_MODULES[String(s)];return {key:m.key,name:m.name,type:m.configType,unlock:m.unlock,t:m.t}});
export const CADENCE=slots.map(s=>PENGY_MODULES[String(s)].cadence);
export const Z_CADENCE=PENGY_MODULES['6'].Z_CADENCE;
export const Z_STEPS=PENGY_MODULES['6'].Z_STEPS;
export const buffDur = lv => lv>=80?16:lv>=50?14:12;
export const stageCount = lv => comboStepsForTier(8, tierOf(lv), 1, 2);
export const names = SKILLS.map(s => s.name);
export const title = (i, l) => names[i] + (l < SKILLS[i].unlock ? '' : ' ' + ROMAN[tierOf(l) - 1]);
export const notes = ['Eight-step pastry chain: whisk, macaron, sponge, petit fours, tart, strawberry, entremet, royal cake. The current final step applies Sugarcoat. Resets 1200ms after recovery.', 'Staggered pastry arcs apply Sugarcoat. Hold to repeat.', 'Build, glaze and drop a layered cake. Prioritizes a boss and consumes Sugarcoat. Hold to repeat.', 'A gilded stand launches three waves of pastries and applies Sugarcoat.', 'Deal 15% more damage.', 'Sugarcoat lasts 9s and boosts marked finishers by 18%.', 'Collapse a ceremonial cake and consume Sugarcoat on marked enemies.', 'Glide over piped cream on the ground or in midair. Deals no damage.'];
export const slideDistance = l => SKILLS[7].t[tierOf(l) - 1][0];
export const slideDuration = l => SKILLS[7].t[tierOf(l) - 1][1];
export const cadence = (i, step = 0) => i === 0 ? Z_CADENCE[step] : CADENCE[i];
export function slideProgress(u) {
  u = Math.max(0, Math.min(1, u));
  const a = .14,
    b = .23,
    n = 1 - (a + b) / 2;
  if (u < a) return u * u / (2 * a * n);
  if (u > 1 - b) return 1 - (1 - u) ** 2 / (2 * b * n);
  return (u - a / 2) / n;
}
// Keep the prior native damage factors independent of animation tempo.
export function pengySkill(h, level, stage = 0) {
  const i = slots.indexOf(h.slot);
  const [, lines, targets, range, baseRecovery, cooldown, mp] = SKILLS[i].t[tierOf(level) - 1];
  // v52.03: the t tables now carry the standard cast per slot and every
  // cadence is 1, so recovery IS the standard clock; the Z chain's
  // current final step takes the standard x1.25 final-step time.
  const recovery = baseRecovery * cadence(i, stage) * (i === 0 && stage === stageCount(level) - 1 ? 1.25 : 1);
  /* Z damage (pack §15): each step's per-target total is the basic
     budget x the step's dmg%; power is set so percent (= power / row
     lines) x step lines lands exactly on that total. */
  const stepDef = i === 0 ? Z_STEPS[Math.min(stage, Z_STEPS.length - 1)] : null;
  // v52.07: Z step dmg% is a flat 100 in the numbers file and the chain's
  // final step pays x1.25 (rebalance framework finisher rule).
  const power = stepDef ? h.power * (stepDef.dmg / 100) * (lines / stepDef.lines) * (stage === stageCount(level) - 1 ? 1.25 : 1) : h.power * [0, 1.9, 2.4, 1, 1, 1, 1][i]; // v56.41: D's old x1.75 factor retired — it normalised her pre-standard low D base (238) to the common cast total; with D base standardised at 400 it would deliver 700%/line instead of the standard 400%; v57.00: B's old x1.6 factor retired the same way (B base standardised at 200)
  const duration = buffDur(level);
  // v52.03: delays are the standard absolute slot delays (were .42 /
  // recovery-.42 / .76 / 0 / 0 / recovery-.85); Z step travel is 0 in
  // the numbers file now, so Z delay is the standard 0.
  const delay = [stepDef ? stepDef.travel : 0, .2, .25, .35, .1, .1, .5][i];
  return {
    ...h,
    name: title(i, level),
    note: notes[i] + (h.move?.stat ? ' Lasts ' + duration + 's.' : ''),
    mp,
    lines,
    targets,
    range,
    baseRecovery,
    recovery,
    baseInterval: recovery,
    cooldown: i === 0 ? recovery : cooldown, // v52.03: Z has no cooldown — the field is the next-press gate, like every other class's Z
    duration,
    power,
    percent: lines ? power / lines : 0,
    weights: Array(lines).fill(1),
    weightSum: lines,
    delay,
    tick: [.07, .075, .06, .07, 0, 0, .075][i]
  };
}

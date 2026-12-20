// v37.0: 7-rung tier tables on the shared ladder (progression/tiers.js).
// Old 5-rung values anchor at tiers I / III / V / VI / VII; rungs II and IV
// are interpolated, so every ladder level brings an upgrade. Column zero
// is unused. Damage comes from nativeSpell.
export const slots = [6, 0, 1, 2, 3, 4, 5, 7];
import {tierOf as sharedTierOf, ROMAN as SHARED_ROMAN, comboStepsForTier} from '../progression/tiers.js';
export const ROMAN = SHARED_ROMAN;
export const tierOf = sharedTierOf;
export const SKILLS = [{
  key: 'Z',
  name: 'Pastry Atelier',
  type: 'Basic',
  unlock: 1,
  /* Pack §14 rows exact; col[5] is the cast-gate cooldown, also x0.4
     (0.269/0.254) so the per-step cadence, not the gate, sets the
     held-Z repeat interval (pack §17). */
  t: [[0, 1, 1, 212, .673, .269, 0], [0, 1, 1, 212, .673, .269, 0], [0, 1, 1, 224, .673, .269, 0], [0, 2, 2, 272, .636, .254, 0], [0, 2, 2, 272, .636, .254, 0], [0, 2, 2, 284, .636, .254, 0], [0, 3, 3, 296, .636, .254, 0]]
}, {
  key: 'X',
  name: 'Pâtisserie Parade',
  type: 'MT1',
  unlock: 10,
  /* Pack §14 rows exact (II = I; IV = V). */
  t: [[0, 2, 3, 335, .673, 0, 7], [0, 2, 3, 335, .673, 0, 7], [0, 2, 4, 383, .673, 0, 7], [0, 4, 6, 575, .636, 0, 7], [0, 4, 6, 575, .636, 0, 7], [0, 6, 8, 623, .636, 0, 7], [0, 8, 10, 671, .636, 0, 7]]
}, {
  key: 'V',
  name: 'Royal Entremet',
  type: 'ST',
  unlock: 20,
  /* Pack §14 rows exact (I–III share the unlock row; IV = V). */
  t: [[0, 4, 1, 410, .774, 0, 9], [0, 4, 1, 410, .774, 0, 9], [0, 4, 1, 410, .774, 0, 9], [0, 6, 1, 602, .732, 0, 9], [0, 6, 1, 602, .732, 0, 9], [0, 9, 1, 650, .732, 0, 9], [0, 12, 1, 698, .732, 0, 9]]
}, {
  key: 'B',
  name: 'Grand Dessert Carousel',
  type: 'MT2',
  unlock: 20,
  /* Pack §14 rows exact (IV = V). */
  t: [[0, 3, 5, 380, .572, 5, 14], [0, 3, 5, 380, .572, 5, 14], [0, 3, 5, 380, .572, 5, 14], [0, 5, 8, 572, .541, 5, 14], [0, 5, 8, 572, .541, 5, 14], [0, 7, 11, 620, .541, 5, 14], [0, 10, 14, 668, .541, 5, 14]]
}, {
  key: 'A',
  name: 'Sugarcraft',
  type: 'Buff 1',
  unlock: 20,
  t: [[0, 0, 0, 0, .404, 24, 15], [0, 0, 0, 0, .404, 24, 15], [0, 0, 0, 0, .404, 24, 15], [0, 0, 0, 0, .382, 24, 15], [0, 0, 0, 0, .382, 24, 15], [0, 0, 0, 0, .382, 24, 15], [0, 0, 0, 0, .382, 24, 15]]
}, {
  key: 'S',
  name: 'Royal Icing',
  type: 'Buff 2',
  unlock: 30,
  t: [[0, 0, 0, 0, .404, 28, 18], [0, 0, 0, 0, .404, 28, 18], [0, 0, 0, 0, .404, 28, 18], [0, 0, 0, 0, .382, 28, 18], [0, 0, 0, 0, .382, 28, 18], [0, 0, 0, 0, .382, 28, 18], [0, 0, 0, 0, .382, 28, 18]]
}, {
  key: 'D',
  name: 'Palace of Sweetness',
  type: 'Ultimate',
  unlock: 50, /* pack: D unlocks at Lv50 (Tier IV start), not 60 */
  t: [[0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 12, 19, 1018, .859, 40, 32], [0, 12, 24, 1066, .859, 40, 32]]
}, {
  key: 'C',
  name: 'Chantilly Glide',
  type: 'Mobility',
  unlock: 10,
  t: [[520, .56, 1], [520, .56, 1], [620, .59, 1], [720, .62, 1], [720, .62, 1], [830, .65, 1], [940, .68, 1]] /* pack §14 remap: [old I, old I, old II, old III, old III, old IV, old V] */
}];
export const CADENCE = [null, 1.9, 3.6, 2.8, 1.6, 1.6, 3.5, 1]; /* heavy-hitter tempo, from v9 (V incl. its x1.5) */
/* Pack §17: Z delay shortened 60% (x0.4) — busy per step =
   row recovery x Z_CADENCE[step] / attack speed. */
export const Z_CADENCE = [.66, .70, .78, .82, .80, .84, .88, .92];
/* Pack §15: Z's 8 UNIQUE steps, designed backwards from Tier VII.
   Steps per tier = tier + 1 (prefix). dmg is the per-target total
   multiplier (percent of the basic budget) for that step; the current
   tier's FINAL step applies Sugarcoat. Royal Cake visual only at
   step 8 / Tier VII, dropping from the sovereign sugar-gate. */
export const Z_STEPS = [
  {name: 'Whisk Flick', lines: 1, cap: 2, range: 120, dmg: 85, mat: 'cream', splat: .85, travel: .24},
  {name: 'Macaron Spin', lines: 1, cap: 2, range: 260, dmg: 95, mat: 'macaron', splat: .9, travel: .34},
  {name: 'Sponge Tumble', lines: 2, cap: 3, range: 240, dmg: 70, mat: 'sponge', splat: 1, travel: .38},
  {name: 'Petit Four Trio', lines: 3, cap: 3, range: 200, dmg: 60, mat: 'petit', splat: .8, travel: .30},
  {name: 'Tart Disc', lines: 2, cap: 4, range: 300, dmg: 95, mat: 'tart', splat: 1.05, travel: .36},
  {name: 'Strawberry Arc', lines: 3, cap: 4, range: 320, dmg: 80, mat: 'sponge', splat: 1, travel: .40},
  {name: 'Entremet Drop', lines: 3, cap: 5, range: 330, dmg: 110, mat: 'glaze', splat: 1.3, travel: .46},
  {name: 'Royal Cake Finisher', lines: 4, cap: 6, range: 340, dmg: 130, mat: 'glaze', splat: 1.55, travel: .46}
];
export const buffDur = lv => Math.min(16, 12 + Math.max(0, Math.floor((lv - 20) / 20)) * 2);
export const stageCount = lv => comboStepsForTier(8, tierOf(lv), 1, 2);
export const names = SKILLS.map(s => s.name);
export const title = (i, l) => names[i] + (l < SKILLS[i].unlock ? '' : ' ' + ROMAN[tierOf(l) - 1]);
export const notes = ['Eight-step pastry chain: whisk, macaron, sponge, petit fours, tart, strawberry, entremet, royal cake. The current final step applies Sugarcoat. Resets 600ms after recovery.', 'Staggered pastry arcs apply Sugarcoat. Hold to repeat.', 'Build, glaze and drop a layered cake. Prioritizes a boss and consumes Sugarcoat. Hold to repeat.', 'A gilded stand launches three waves of pastries and applies Sugarcoat.', 'Deal 15% more damage.', 'Sugarcoat lasts 9s and boosts marked finishers by 18%.', 'Collapse a ceremonial cake and consume Sugarcoat on marked enemies.', 'Glide over piped cream on the ground or in midair. Deals no damage.'];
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
  const recovery = baseRecovery * cadence(i, stage);
  /* Z damage (pack §15): each step's per-target total is the basic
     budget x the step's dmg%; power is set so percent (= power / row
     lines) x step lines lands exactly on that total. */
  const stepDef = i === 0 ? Z_STEPS[Math.min(stage, Z_STEPS.length - 1)] : null;
  const power = stepDef ? h.power * (stepDef.dmg / 100) * (lines / stepDef.lines) : h.power * [0, 1.9, 2.4, 1.6, 1, 1, 1.75][i];
  const duration = buffDur(level);
  const delay = [stepDef ? stepDef.travel : 0, .42, recovery - .42, .76, 0, 0, recovery - .85][i];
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
    cooldown,
    duration,
    power,
    percent: lines ? power / lines : 0,
    weights: Array(lines).fill(1),
    weightSum: lines,
    delay,
    tick: [.07, .075, .06, .07, 0, 0, .075][i]
  };
}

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
  t: [[0, 1, 1, 212, .673, .673, 0], [0, 1, 1, 218, .673, .673, 0], [0, 1, 1, 224, .673, .673, 0], [0, 2, 2, 248, .655, .655, 0], [0, 2, 2, 272, .636, .636, 0], [0, 2, 2, 284, .636, .636, 0], [0, 3, 3, 296, .636, .636, 0]]
}, {
  key: 'X',
  name: 'Pâtisserie Parade',
  type: 'MT1',
  unlock: 10,
  t: [[0, 2, 3, 335, .673, 0, 7], [0, 2, 4, 359, .673, 0, 7], [0, 2, 4, 383, .673, 0, 7], [0, 3, 5, 479, .655, 0, 7], [0, 4, 6, 575, .636, 0, 7], [0, 6, 8, 623, .636, 0, 7], [0, 8, 10, 671, .636, 0, 7]]
}, {
  key: 'V',
  name: 'Royal Entremet',
  type: 'ST',
  unlock: 20,
  t: [[0, 4, 1, 410, .774, 0, 9], [0, 4, 1, 410, .774, 0, 9], [0, 4, 1, 410, .774, 0, 9], [0, 5, 1, 506, .753, 0, 9], [0, 6, 1, 602, .732, 0, 9], [0, 9, 1, 650, .732, 0, 9], [0, 12, 1, 698, .732, 0, 9]]
}, {
  key: 'B',
  name: 'Grand Dessert Carousel',
  type: 'MT2',
  unlock: 20,
  t: [[0, 3, 5, 380, .572, 5, 14], [0, 3, 5, 380, .572, 5, 14], [0, 3, 5, 380, .572, 5, 14], [0, 4, 7, 476, .557, 5, 14], [0, 5, 8, 572, .541, 5, 14], [0, 7, 11, 620, .541, 5, 14], [0, 10, 14, 668, .541, 5, 14]]
}, {
  key: 'A',
  name: 'Sugarcraft',
  type: 'Buff 1',
  unlock: 20,
  t: [[0, 0, 0, 0, .404, 24, 15], [0, 0, 0, 0, .404, 24, 15], [0, 0, 0, 0, .404, 24, 15], [0, 0, 0, 0, .393, 24, 15], [0, 0, 0, 0, .382, 24, 15], [0, 0, 0, 0, .382, 24, 15], [0, 0, 0, 0, .382, 24, 15]]
}, {
  key: 'S',
  name: 'Royal Icing',
  type: 'Buff 2',
  unlock: 30,
  t: [[0, 0, 0, 0, .404, 28, 18], [0, 0, 0, 0, .404, 28, 18], [0, 0, 0, 0, .404, 28, 18], [0, 0, 0, 0, .393, 28, 18], [0, 0, 0, 0, .382, 28, 18], [0, 0, 0, 0, .382, 28, 18], [0, 0, 0, 0, .382, 28, 18]]
}, {
  key: 'D',
  name: 'Palace of Sweetness',
  type: 'Ultimate',
  unlock: 60,
  t: [[0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 8, 15, 970, .859, 40, 32], [0, 12, 19, 1018, .859, 40, 32], [0, 12, 24, 1066, .859, 40, 32]]
}, {
  key: 'C',
  name: 'Chantilly Glide',
  type: 'Mobility',
  unlock: 10,
  t: [[520, .56, 1], [570, .575, 1], [620, .59, 1], [670, .605, 1], [720, .62, 1], [830, .65, 1], [940, .68, 1]]
}];
export const CADENCE = [null, 1.9, 3.6, 2.8, 1.6, 1.6, 3.5, 1]; /* heavy-hitter tempo, from v9 (V incl. its x1.5) */
export const Z_CADENCE = [1.65, 1.75, 1.95, 2.10];
export const buffDur = lv => Math.min(16, 12 + Math.max(0, Math.floor((lv - 20) / 20)) * 2);
export const stageCount = lv => comboStepsForTier(4, tierOf(lv), 1, 2);
export const names = SKILLS.map(s => s.name);
export const title = (i, l) => names[i] + (l < SKILLS[i].unlock ? '' : ' ' + ROMAN[tierOf(l) - 1]);
export const notes = ['Whisk, macaron, layered sponge and royal cake. The last unlocked step applies Sugarcoat. Resets 600ms after recovery.', 'Staggered pastry arcs apply Sugarcoat. Hold to repeat.', 'Build, glaze and drop a layered cake. Prioritizes a boss and consumes Sugarcoat. Hold to repeat.', 'A gilded stand launches three waves of pastries and applies Sugarcoat.', 'Deal 15% more damage.', 'Sugarcoat lasts 9s and boosts marked finishers by 18%.', 'Collapse a ceremonial cake and consume Sugarcoat on marked enemies.', 'Glide over piped cream on the ground or in midair. Deals no damage.'];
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
  const power = h.power * [Z_CADENCE[stage], 1.9, 2.4, 1.6, 1, 1, 1.75][i];
  const duration = buffDur(level);
  const delay = [[.24, .34, .38, .46][stage], .42, recovery - .42, .76, 0, 0, recovery - .85][i];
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

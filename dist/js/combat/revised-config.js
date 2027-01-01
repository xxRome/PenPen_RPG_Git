import {tierOf, comboStepsForTier} from '../progression/tiers.js';
import {SKILLS as PENGU_SKILLS} from '../skill-numbers/pengu.js';
import {SKILLS as PENDY_SKILLS} from '../skill-numbers/pendy.js';
// v52.03: Pendy B's lock floor is the B module's LOCK_FLOOR field
// (skill-numbers/pendy.js), now equal to the standard 1.00s MT2 cast.
const PENDY_B_LOCK_FLOOR = PENDY_SKILLS['2'].LOCK_FLOOR;
// v50.38 (xxRome, via Skills Edit chat): this pipeline's Pengu tables are
// derived from the SKILLS modules in skill-numbers/pengu.js (single
// home) — keys/slots/names/unlocks from the modules' own fields, the
// per-skill tier thresholds from each module's tierThresholds field.
const PENGU_ORDER = [6, 0, 1, 2, 3, 4, 5, 7].map(s => PENGU_SKILLS[String(s)]);
export const keys = PENGU_ORDER.map(m => m.key),
  slots = PENGU_ORDER.map(m => m.slot),
  names = PENGU_ORDER.map(m => m.name),
  unlocks = PENGU_ORDER.map(m => m.unlock),
  // v37.1: per-skill tier thresholds re-levelled onto the shared ladder
  // (progression/tiers.js): the old 30s fold into the 50 rung.
  tiers = PENGU_ORDER.map(m => m.tierThresholds);
const X_LINES = PENGU_SKILLS['0'].X_LINES;
export function comboSpec(i, stage, q, level) {
  const n = count(i, level),
    // v52.07 (rebalance): Z/X step weights are flat 1s — every press pays
    // the same share and the chain's FINAL press pays x1.25 (applied in
    // power below); V keeps its [u, u, 1.25u] finisher shape as weights
    // [.80, .80, 1] (mean-normalized to [1, 1, 1.25] shares at 3 stages);
    // at 2 stages the finisher share sits on stage 2 instead: [.80, 1]
    // mean-normalizes to [1, 1.25].
    w = [[1, 1, 1, 1], [1, 1, 1, 1], n === 2 ? [.80, 1] : [.80, .80, 1]][i].slice(0, n),
    r = [[1, 1, 1, 1.25], [1, 1, 1, 1], [1, 1, 1]][i].slice(0, n); // v52.03: step timing ratios — flat standard cast per step, Z final step x1.25 (the power weights w above are damage and unchanged)
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  return {
    // v50.31 (xxRome, via skill-names chat): Pengu X (i===1) step power
    // x4 alongside its x4 lines (below), so the literal per-line percent
    // (power / lines) is unchanged and the cast total rises ~x4.
    // v52.07: Z and X pay x1.25 on the chain's final press (rebalance
    // framework finisher rule); V's finisher rides its weights instead.
    power: q.power * w[stage] / mean(w) * (i === 1 ? 4 : 1) * (i < 2 && stage === n - 1 ? 1.25 : 1),
    // v52.03: step recovery is NOT mean-normalized any more — each step
    // runs at the standard cast x its r ratio (Z final step x1.25), so
    // the chain total grows by the final step's extra quarter, exactly
    // as the standard's Z row prescribes. Power keeps its mean(w)
    // normalization (damage totals unchanged).
    recovery: q.recovery * r[stage],
    // v38.27 (Pengu pack): Z's line table is tier-aware (water shock at VII,
    // trailing blade from IV, water burst from VI) per pengu-config Z_LINES.
    // v38.28 (Pengu pack): X's line table is tier-aware too (X_LINES in
    // pengu-config: chain totals 5/9/14/15/16/17 at tiers II..VII).
    // v50.31: X_LINES x4 — chain totals 20/36/56/60/64/68 at tiers II..VII.
    // v50.38: read from the X module in skill-numbers/pengu.js (the old
    // inline copy of the table is deleted).
    lines: i === 0 ? [tierOf(level) >= 7 ? 2 : 1, tierOf(level) >= 4 ? 2 : 1, 1, tierOf(level) >= 6 ? 3 : 2][stage] : i === 1 ? X_LINES[stage][Math.max(2, tierOf(level)) - 1] : stage === 0 ? 2 : tierOf(level) < 4 ? (tierOf(level) >= 6 ? 3 : 2) : stage === 1 ? (tierOf(level) >= 5 ? 6 : 4) : (tierOf(level) >= 6 ? 3 : 2) // v38.29: V lines by chain step (step 1 is the Judgment finisher below Tier IV)
  };
}
export function splitPhases(n, weights, times) {
  // Allocate at least one actual line per phase, then divide each phase's budget.
  const counts = weights.map(() => 1);
  for (let j = weights.length; j < n; j++) {
    let best = 0;
    for (let k = 1; k < weights.length; k++) if (weights[k] / counts[k] > weights[best] / counts[best]) best = k;
    counts[best]++;
  }
  let arr = [];
  counts.forEach((v, i) => {
    for (let j = 0; j < v; j++) arr.push({
      u: times[i] + j * (i < times.length - 1 ? Math.min(.05, (times[i + 1] - times[i]) / (v + 1)) : .025),
      w: weights[i] / v
    });
  });
  return arr;
}
export const getTier = (i, level) => Math.max(0, tiers[i].filter(v => v <= level).length - 1),
  // Combo steps follow the shared backwards rule: base steps at the
  // unlock tier, +1 per tier, capped at the full list (4 / 4 / 3).
  count = (i, level) => i === 0 ? comboStepsForTier(4, tierOf(level), 1, 2) : i === 1 ? comboStepsForTier(4, tierOf(level), 2, 2) : i === 2 ? (tierOf(level) >= 4 ? 3 : 2) : 1; // v38.28: X stage ladder per the pack — II:2, III:3, IV+:4 stages // v38.29: V stage sequence per the pack — [0,2] at Tier III, [0,1,2] from IV
export function revisedSkill(h, s, stage) {
  const i = slots.indexOf(h.slot),
    level = s.level;
  if (i === 4 || i === 5) return {
    ...h,
    note: (h.move.note || '') + ' ' + h.note
  };
  const steps = s.id === 6 ? count(i, level) : [3, 1, 3, 1, 1, 1, 1][i];
  function spec(j) {
    let {
      power,
      recovery,
      lines,
      weights,
      weightSum,
      baseInterval,
      cooldown
    } = h;
    if (s.id === 6) {
      if (i < 3) {
        const q = comboSpec(i, j, h, level);
        baseInterval *= q.recovery / recovery;
        ({
          power,
          recovery,
          lines
        } = q);
        weights = Array(lines).fill(1);
        if (i === 2 && j === count(i, level) - 1) weights[lines - 1] = 2; // v38.29: the Judgment step's final line is double-weighted wherever the step sits in the chain (step 2 from Tier IV, step 1 at Tier III)
      } else {
        lines = i === 3 ? (PENGU_SKILLS['2'].stages.filter(r => level >= r.level).at(-1) || PENGU_SKILLS['2'].stages[0]).lines : PENGU_SKILLS['5'].stages[getTier(i, level) + 1].lines; // v56.41: D lines read from the numbers file stage rows (getTier 0..3 = stages 1..4), no hard-coded ladder; v57.00: B lines likewise (the standard MT2 ladder in skill-numbers/pengu.js "2")
        // v52.03: the old B/D cast floors (1.08 / 1.65) are retired —
        // h already carries the standard cast clock (1.00 / 1.50).
        weights = splitPhases(lines, i === 3 ? [.4, .2, .15, .25] : [.1, .15, .45, .2, .1], Array(lines).fill(0)).map(q => q.w);
      }
      weightSum = weights.reduce((a, b) => a + b, 0);
    } else {
      const factor = i === 0 ? [1, 1, 1.25][j] : i === 2 ? [1, 1, 1.25][j] : 1;
      // v52.07: Z/V per-step damage factors are the framework's flat
      // [1, 1, 1.25] finisher shape (were [.79,.96,1.25] / [.78,.98,1.24]).
      // v52.03: power keeps the tuned per-step factors (damage), but
      // step TIMING is the flat standard — Z steps x[1, 1, 1.25]
      // (final step x1.25), V steps and singles x1.
      const timeFactor = i === 0 ? [1, 1, 1.25][j] : 1;
      power *= factor;
      recovery *= timeFactor;
      baseInterval *= timeFactor;
      if (i === 3) {
        cooldown = 8; // v57.00: MT2 standard CD (was 4)
        recovery = Math.max(PENDY_B_LOCK_FLOOR, recovery);
        baseInterval = Math.max(PENDY_B_LOCK_FLOOR, baseInterval);
      }
      // v52.03: D no longer hard-sets 2.35 — h carries the standard
      // 1.50s cast clock (the numbers file's CAST_LOCK agrees).
    }
    // For distance-dependent waves the latest possible line is at 96%.
    const first = s.id === 5 ? lines === 1 ? .82 : i === 0 ? .28 : i === 2 && j === 2 ? .43 : i === 3 ? .33 : i === 6 ? .24 : .21 : i === 1 ? .16 : i === 3 ? .43 : i === 6 ? .26 : lines === 1 ? .43 : .29;
    const last = s.id === 5 ? .94 : i === 1 ? .96 : i === 3 ? .87 : i === 6 ? .88 : .84;
    // v52.03: single (non-combo) skills take the standard absolute slot
    // delay; combo steps keep their recovery-fraction phase delays
    // (wave/ribbon impact geometry — the steps' cast clocks are the
    // standard, read from baseDelay/recovery).
    const delay = (s.id === 6 ? i >= 3 : i === 1 || i === 3 || i === 6) ? {0: .2, 2: .35, 5: .5}[slots[i]] : first * recovery,
      tick = lines > 1 ? (last - first) * recovery / (lines - 1) : 0;
    const minPercent = power * Math.min(...weights) / weightSum,
      maxPercent = power * Math.max(...weights) / weightSum;
    return {
      ...h,
      delay,
      tick,
      minPercent,
      maxPercent,
      power,
      recovery,
      lines,
      weights,
      weightSum,
      baseInterval,
      baseDelay: baseInterval,
      step: j + 1,
      cooldown: i === 0 ? recovery : cooldown,
      percent: power / lines
    };
  }
  const comboSteps = Array.from({
      length: steps
    }, (_, j) => spec(j)),
    out = comboSteps[stage] || comboSteps[0];
  return steps > 1 ? {
    ...out,
    combo: {
      steps,
      range: h.range
    },
    comboSteps
  } : out;
}

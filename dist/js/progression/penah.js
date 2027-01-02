// Pen Ah (hero 1) spell data. v37.0: all tables are 7-rung, indexed by
// the shared ladder tier (progression/tiers.js) minus 1. Old 5-rung
// values anchor at tiers I / III / V / VI / VII; rungs II and IV are
// interpolated so every ladder level (10/20/50/80/100/150) upgrades.
import {tierOf, tierRoman, comboStepsForTier} from './tiers.js'
import {SKILLS as PENAH_MODULES} from '../skill-numbers/penah.js'
// v50.38 (xxRome, via Skills Edit chat): Pen Ah's tables live on the
// SKILLS modules in skill-numbers/penah.js — DIRECT_AIM_PROFILES +
// DIRECT_STATS on Z (slot 6), X's DIRECT_STATS slice + its
// DIRECT_AIM_PROFILE row on X (slot 0), ROCKET_HOP on C (slot 7).
// v50.43: V's V_AIM_PROFILE row (slot 1) appends as row 5 — Pew
// Banana's trapezium. Rows 0-4 keep their indices and values.
// v58.03 (xxRome, via Bug Fixes 1): V_AIM_PROFILE is now a per-tier
// table, so row 5 IS that table (7 rows of [range, near, far] indexed
// by tierOf(level)-1); directTargets reads it through its tier-aware
// profile-5 branch. Rows 0-4 are untouched.
const PENAH_Z = PENAH_MODULES['6'], PENAH_X = PENAH_MODULES['0'], PENAH_V = PENAH_MODULES['1'], PENAH_C = PENAH_MODULES['7']
export const DIRECT_AIM_PROFILES = Object.freeze([...PENAH_Z.DIRECT_AIM_PROFILES, PENAH_X.DIRECT_AIM_PROFILE, Object.freeze(PENAH_V.V_AIM_PROFILE.map(row => Object.freeze([...row])))].map(Object.freeze))
export const penAhModelTier = lv => [0,0,1,2,2,3,4][tierOf(lv)-1]
// Model-indexed projectile counts and per-projectile penetration. Keep the
// existing damage-budget rows separate: changing those would rebalance combat.
export function penAhDirectStats(slot,step,level,model=penAhModelTier(level)){
  const m=model
  if(slot===6&&step===3)return {projectileCount:1,blastRadius:[90,90,115,140,170][m]*120/114}
  const row=(slot===0?PENAH_X.DIRECT_STATS:slot===6?PENAH_Z.DIRECT_STATS:undefined)[step][m]
  return {projectileCount:row.projectileCount,penetration:row.penetration}
}
export const arsenalTier = lv => tierOf(lv) - 1
export function rocketHop(level, role) {
  const T = tierOf(level), ready = level >= 10
  const model = ['Rocket Boots', 'Rocket Boots', 'Jetpack', 'Jetpack', 'Twin-Thruster Jetpack', 'VTOL Flight Pack', 'Exo Thruster Wings'][T - 1]
  return {name: 'Rocket Hop' + (ready ? ' ' + tierRoman(T) : ''), role, ready, cost: 8, damage: PENAH_C.ROCKET_HOP.damage, targets: null,
    distance: Math.round(PENAH_C.ROCKET_HOP.distance[T - 1] * 120 / 114 * 100) / 100, cooldown: PENAH_C.ROCKET_HOP.cooldown[T - 1], // v52.03: derived distance rounded to 2dp (was repeating fractions like 273.684211); cooldown is the 0.8s standard at every tier
    baseInterval: PENAH_C.ROCKET_HOP.baseInterval[T - 1], note: model + ' · Launch forward or in the held direction, even in midair.' + (T >= 4 ? ' Steer in flight.' : '') + (T >= 6 ? ' Restores one air jump.' : '') + (T === 7 ? ' Glide for 0.45s.' : '')}
}
export function arsenal(h, level, stage) {
  const T = tierOf(level), t = T - 1, slot = h.slot
  const name = h.name + (h.rank ? ' ' + tierRoman(T) : '')
  function stats(lines, targets, recovery, step = 1) {
    return {...h, name, lines, weights: Array(lines).fill(1), weightSum: lines, targets, step, percent: h.power / lines, baseDelay: recovery, baseInterval: recovery, recovery, cooldown: 0}
  }
  if (slot === 6 || slot === 0) {
    const steps = slot === 6 ? [
      stats([1, 1, 1, 2, 2, 2, 3][t], [2, 2, 3, 3, 3, 4, 5][t], .45),
      stats([3, 3, 4, 5, 5, 6, 9][t], [3, 3, 3, 4, 4, 4, 5][t], .45, 2), // v52.07: press 2 at tier VII pays 9 lines (was 8) — the rebalance sheet's one line change
      stats([3, 3, 3, 4, 4, 5, 6][t], [3, 3, 3, 5, 5, 6, 8][t], .45, 3), stats(1, 'AoE', .5625, 4)
    ].slice(0, comboStepsForTier(4, T, 1, 2)) : [ // v52.03: standard Z press clock .45, final step x1.25 (were .34/.46/.52/.55)
      stats([6, 7, 7, 8, 8, 9, 12][t], [1, 2, 2, 2, 2, 3, 3][t], .40),
      stats([8, 10, 12, 14, 16, 19, 28][t], [2, 2, 2, 3, 3, 3, 4][t], 2.2, 2)]
    if (slot === 6 && steps.length) { const last = steps[steps.length - 1]; last.percent *= 1.25; last.power *= 1.25 } // v52.07: the final Z press pays x1.25 (rebalance framework; every other press pays the flat budget)
    const rows=steps.map((row,i)=>({...row,...penAhDirectStats(slot,i,level),range:(slot===6?DIRECT_AIM_PROFILES[i][0]:i===0?DIRECT_AIM_PROFILES[4][0]:1050)*120/114}))
    return {...(rows[stage] || rows[0]), comboSteps: rows, combo: {steps: rows.length, range: rows[0].range}}
  }
  if (slot === 1) return {...stats([2, 2, 2, 4, 5, 6, 7][t], 1, .8), range: 1050} // v52.03: flat standard ST clock (was the non-monotonic 1.2/1.2/1.2/1.18/1.05/.95/1.1 ladder)
  if (slot === 2) return {...stats(h.lines, h.targets, 1), range: h.range} // v57.00: B joins the universal MT2 standard — lines/targets/range read from the numbers rows (was a bespoke [3,3,3,7,10,16,10] / 'AoE' / 1050 set)
  if (slot === 5) return {...stats([6, 6, 6, 6, 8, 10, 12][t], [8, 8, 8, 8, 12, 16, 20][t], 4.6), range: 1150, cooldown: 40} // v52.04 (ulti band): D cast = the fleet show's top-tier length 4.6 (the kit lock stays tiered [3.9, 4.3, 4.6] = FLEET_DUR); v52.03's flat 1.5 superseded for D by the band; v56.41: lines/targets = the universal ulti standard ladder (mirrors skill-numbers/penah.js "5")
  const duration = slot === 3 ? [20, 20, 20, 23, 25, 30, 40][t] : [25, 25, 25, 28, 30, 35, 45][t]
  const note = slot === 3 ? 'Ah Pen follows and throws bananas every ' + [2, 2, 2, 1.85, 1.7, 1.4, 1.1][t] + 's.' : 'Restore ' + h.value + '% of max HP and MP per supply crate and lob a grenade every ' + [8, 8, 8, 7, 7, 6, 5][t] + 's.'
  // MP costs travel with the skills in the 2026-12-22 A/S swap (Assist
  // 18, Hehe Boxes 15); the generic slot table in progression.js would
  // otherwise charge the slot's cost (15/18) instead of the skill's.
  return {...h, name, duration, mp: slot === 3 ? 18 : 15, note: note + ' Lasts ' + duration + 's. Recast to refresh.', baseInterval: .4, recovery: .4, cooldown: 0}
}

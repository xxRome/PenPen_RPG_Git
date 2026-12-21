// Pen Ah (hero 1) spell data. v37.0: all tables are 7-rung, indexed by
// the shared ladder tier (progression/tiers.js) minus 1. Old 5-rung
// values anchor at tiers I / III / V / VI / VII; rungs II and IV are
// interpolated so every ladder level (10/20/50/80/100/150) upgrades.
import {tierOf, tierRoman, comboStepsForTier} from './tiers.js'
export const DIRECT_AIM_PROFILES = Object.freeze([[980,1.5],[784,2.2],[1470,1.3],[1274,1.8],[588,2.2]].map(Object.freeze))
export const penAhModelTier = lv => [0,0,1,2,2,3,4][tierOf(lv)-1]
// Model-indexed projectile counts and per-projectile penetration. Keep the
// existing damage-budget rows separate: changing those would rebalance combat.
const Z_DIRECT = [[[1,2],[1,3],[2,3],[2,4],[3,5]],[[3,3],[4,3],[5,4],[6,4],[8,5]],[[3,3],[3,3],[4,5],[5,6],[6,8]]]
const X_DIRECT = [[[6,1],[7,2],[8,2],[9,3],[12,3]],[[8,2],[10,2],[12,3],[14,3],[18,4]]]
export function penAhDirectStats(slot,step,level,model=penAhModelTier(level)){
  const m=model
  if(slot===6&&step===3)return {projectileCount:1,blastRadius:[90,90,115,140,170][m]*120/114}
  const row=(slot===6?Z_DIRECT:X_DIRECT)[step][m]
  return {projectileCount:row[0],penetration:row[1]}
}
export const arsenalTier = lv => tierOf(lv) - 1
export function rocketHop(level, role) {
  const T = tierOf(level), ready = level >= 10
  const model = ['Rocket Boots', 'Rocket Boots', 'Jetpack', 'Jetpack', 'Twin-Thruster Jetpack', 'VTOL Flight Pack', 'Exo Thruster Wings'][T - 1]
  return {name: 'Rocket Hop' + (ready ? ' ' + tierRoman(T) : ''), role, ready, cost: 8, damage: 0, targets: 0,
    distance: [260, 300, 340, 385, 430, 520, 620][T - 1] * 120 / 114, cooldown: [2, 1.9, 1.8, 1.7, 1.6, 1.4, 1.2][T - 1],
    baseInterval: [.55, .585, .62, .65, .68, .74, .82][T - 1], note: model + ' · Launch forward or in the held direction, even in midair.' + (T >= 4 ? ' Steer in flight.' : '') + (T >= 6 ? ' Restores one air jump.' : '') + (T === 7 ? ' Glide for 0.45s.' : '')}
}
export function arsenal(h, level, stage) {
  const T = tierOf(level), t = T - 1, slot = h.slot
  const name = h.name + (h.rank ? ' ' + tierRoman(T) : '')
  function stats(lines, targets, recovery, step = 1) {
    return {...h, name, lines, weights: Array(lines).fill(1), weightSum: lines, targets, step, percent: h.power / lines, baseDelay: recovery, baseInterval: recovery, recovery, cooldown: 0}
  }
  if (slot === 6 || slot === 0) {
    const steps = slot === 6 ? [
      stats([1, 1, 1, 2, 2, 2, 3][t], [2, 2, 3, 3, 3, 4, 5][t], .34),
      stats([3, 3, 4, 5, 5, 6, 8][t], [3, 3, 3, 4, 4, 4, 5][t], .46, 2),
      stats([3, 3, 3, 4, 4, 5, 6][t], [3, 3, 3, 5, 5, 6, 8][t], .52, 3), stats(1, 'AoE', .55, 4)
    ].slice(0, comboStepsForTier(4, T, 1, 2)) : [
      stats([6, 7, 7, 8, 8, 9, 12][t], [1, 2, 2, 2, 2, 3, 3][t], .40),
      stats([8, 10, 12, 14, 16, 19, 28][t], [2, 2, 2, 3, 3, 3, 4][t], 2.2, 2)]
    const rows=steps.map((row,i)=>({...row,...penAhDirectStats(slot,i,level),range:(slot===6?DIRECT_AIM_PROFILES[i][0]:i===0?DIRECT_AIM_PROFILES[4][0]:1050)*120/114}))
    return {...(rows[stage] || rows[0]), comboSteps: rows, combo: {steps: rows.length, range: rows[0].range}}
  }
  if (slot === 1) return {...stats([2, 2, 2, 4, 5, 6, 7][t], 1, [1.2, 1.2, 1.2, 1.18, 1.05, .95, 1.1][t]), range: 1050}
  if (slot === 2) return {...stats([3, 3, 3, 7, 10, 16, 10][t], 'AoE', [3.3, 3.3, 3.3, 3.3, 3.4, 3.5, 3.8][t]), range: 1050}
  if (slot === 5) return {...stats([14, 14, 14, 14, 12, 10, 41][t], 'AoE', [3.9, 3.9, 3.9, 3.9, 4.1, 4.3, 4.6][t]), range: 1150, cooldown: 30}
  const duration = slot === 3 ? [25, 25, 25, 28, 30, 35, 45][t] : [20, 20, 20, 23, 25, 30, 40][t]
  const note = slot === 3 ? 'Restore ' + h.value + '% of max HP and MP per supply crate and lob a grenade every ' + [8, 8, 8, 7, 7, 6, 5][t] + 's.' : 'Ah Pen follows and throws bananas every ' + [2, 2, 2, 1.85, 1.7, 1.4, 1.1][t] + 's.'
  return {...h, name, duration, note: note + ' Lasts ' + duration + 's. Recast to refresh.', baseInterval: .4, recovery: .4, cooldown: 0}
}

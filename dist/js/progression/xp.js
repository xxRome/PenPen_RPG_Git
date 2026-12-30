// XP NUMBERS — the ONE place XP formulas live (xxRome's rule: one file
// per system; v41.00). Mob XP, the XP-to-level curve and the boss/elite
// XP multiples: change them here and nowhere else. balance.js
// re-exports xpCost/mobXP for existing importers; its restoreBalance
// migration reads the current curve from here.
//
// XP system (xxRome, 2026-12-23): kills-per-level is the design knob.
// Mob XP is a direct function of the MOB's level: 2L^2 + 10 (monotone).
// Boss XP = 10x mob XP (absorbs the deleted first-clear bonus); elite
// XP = 2.5x mob XP. Round scaling (x1.8 per round, in mob-hp.js)
// applies on top of gains.
//
// v41.09 (xxRome, 2026-12-23): gentler early game. For Lv1-40 the
// XP-to-level cost is a checkpoint table of exact kills-per-level —
// xpCost(L) = K(L) x mobXP(L) — so kills-per-level is a whole number
// by construction: 20-30 across Lv1-10, 33-60 across Lv11-20, then
// 61-80 (+1 per level) across Lv21-40. From Lv41 the formula below
// resumes UNCHANGED: coeff(L) x L^2 + 100, coeff 160 up to Lv50 and
// +2 per level past Lv50, reaching 360 at Lv150 and 444 at Lv192
// (~180 kills), because AoE multi-kills make raw kills cheaper in
// time/effort at high level even as TTK rises. The seam is smooth by
// design: Lv40 costs exactly 80.0 kills and the Lv41 formula costs
// ~79.8 kills, so there is no cliff where the table hands over.
export const MOB_XP={quad:2,flat:10}
export const mobXP=level=>{const l=Math.max(1,level);return MOB_XP.quad*l*l+MOB_XP.flat}
// [level, kills-per-level] for Lv1-40 (v41.09). xpCost at these levels
// is kills x mobXP(level) exactly — whole-number kills by construction.
export const XP_KILLS_CHECKPOINTS=[[1,20],[2,21],[3,22],[4,23],[5,24],[6,26],[7,27],[8,28],[9,29],[10,30],[11,33],[12,36],[13,39],[14,42],[15,45],[16,48],[17,51],[18,54],[19,57],[20,60],[21,61],[22,62],[23,63],[24,64],[25,65],[26,66],[27,67],[28,68],[29,69],[30,70],[31,71],[32,72],[33,73],[34,74],[35,75],[36,76],[37,77],[38,78],[39,79],[40,80]]
export const XP_COST={coeffBase:160,rampStart:50,rampPerLevel:2,flat:100}
export const xpCoeff=level=>level<=XP_COST.rampStart?XP_COST.coeffBase:XP_COST.coeffBase+XP_COST.rampPerLevel*(level-XP_COST.rampStart)
// v55.06 early-game tuning (xxRome, 2026-12-30): advancing FROM any of
// levels 1-20 costs 40% less XP (x0.6, rounded to whole XP, min 1).
// Levels 21+ return the pre-v55.06 values exactly — the cut lives only
// in this wrapper, so the checkpoint table and the Lv41+ formula (and
// every retained migration curve in balance.js) are untouched. Mob XP
// payouts do not change; only the requirement does.
export const EARLY_XP_LEVEL_CAP=20
export const EARLY_XP_COST_MULTIPLIER=0.6
export const xpCost=level=>{
  const l=Math.max(1,level)
  const base=l<=XP_KILLS_CHECKPOINTS.length?XP_KILLS_CHECKPOINTS[l-1][1]*mobXP(l):xpCoeff(l)*l*l+XP_COST.flat
  return l<=EARLY_XP_LEVEL_CAP?Math.max(1,Math.round(base*EARLY_XP_COST_MULTIPLIER)):base
}
export const BOSS_XP_MULTIPLE=10
export const ELITE_XP_MULTIPLE=2.5

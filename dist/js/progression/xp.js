// XP NUMBERS — the ONE place XP formulas live (xxRome's rule: one file
// per system; v41.00). Mob XP, the XP-to-level curve and the boss/elite
// XP multiples: change them here and nowhere else. balance.js
// re-exports xpCost/mobXP for existing importers; its restoreBalance
// migration reads the current curve from here.
//
// XP system (xxRome, 2026-12-23): kills-per-level is the design knob.
// Mob XP is a direct function of the MOB's level: 2L^2 + 10 (monotone).
// XP to level = coeff(L) x L^2 + 100, where coeff is 160 up to Lv50
// (~80 kills per level — the grindier pace) and grows +2 per level past
// Lv50, reaching 360 at Lv150 and 444 at Lv192 (~180 kills), because
// AoE multi-kills make raw kills cheaper in time/effort at high level
// even as TTK rises. Boss XP = 10x mob XP (absorbs the deleted
// first-clear bonus); elite XP = 2.5x mob XP. Round scaling (x1.8 per
// round, in mob-hp.js) applies on top of gains.
export const MOB_XP={quad:2,flat:10}
export const mobXP=level=>{const l=Math.max(1,level);return MOB_XP.quad*l*l+MOB_XP.flat}
export const XP_COST={coeffBase:160,rampStart:50,rampPerLevel:2,flat:100}
export const xpCoeff=level=>level<=XP_COST.rampStart?XP_COST.coeffBase:XP_COST.coeffBase+XP_COST.rampPerLevel*(level-XP_COST.rampStart)
export const xpCost=level=>{const l=Math.max(1,level);return xpCoeff(l)*l*l+XP_COST.flat}
export const BOSS_XP_MULTIPLE=10
export const ELITE_XP_MULTIPLE=2.5

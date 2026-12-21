// v37.0: THE shared skill-tier standard (Jerome, 2026-12-19).
// One ladder for every class: effects, models and skill tiers upgrade at
// levels 10 / 20 / 50 / 80 / 100 / 150 — tiers I..VII. No class may keep a
// private tier function or per-skill tier table; per-skill data is a
// 7-row table indexed by tierOf(level) - 1 (or [tier] where noted).
export const TIER_BOUNDS = [10, 20, 50, 80, 100, 150]
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
export const MAX_TIER = 7
export const COMBO_RESET_SECONDS = 1.2
export const tierOf = level => 1 + TIER_BOUNDS.filter(b => level >= b).length
export const tierRoman = tier => ROMAN[tier - 1]
// Combo steps are developed backwards (Jerome's rule): the full step list
// is designed at the top tier; going down, the skill uses a shorter prefix
// of that list — its base step count at its unlock tier, +1 step per tier
// above unlock, capped when the full list is complete.
export const comboStepsForTier = (full, tier, unlockTier, base) =>
  Math.min(full, base + Math.max(0, tier - unlockTier))

// Display the global tier, even when a kit uses a shorter local artwork table.
export function skillTitle(name,level,ready){
  const base=name.replace(/ [IV]+$/, '')
  return ready?base+' '+tierRoman(tierOf(level)):base
}

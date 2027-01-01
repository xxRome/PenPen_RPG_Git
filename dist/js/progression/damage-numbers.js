// DAMAGE NUMBERS — the ONE place character/damage-system numbers live
// (xxRome's rule: one file per system; v41.00). The Attack stat
// coefficients, the Base Damage formula, crit defaults, the per-line
// damage floor and the ulti burst budget: change them here and nowhere
// else. progression.js and core/game.js read from this file.
// Clean-numbers rescale (v41.00, xxRome 2026-12-23): the Attack stat is
// a plain count and no longer equals Base Damage.
//   Attack = base + perLevel x (Lv - 1) + perAP x Attack AP
//            + perCharm x Attack Charms (s.power) + flat gear Attack
// Flat gear Attack excludes the weapon slot's base — the weapon enters
// Base Damage through the formula below. Attack % Potential multiplies
// the weapon subtotal (base + scrolls + stars) only, never the Attack
// stat (gear-numbers.js / gear.js attackDetail).
export const ATTACK_STAT={base:10,perLevel:1,perAP:1,perCharm:1}
// Base Damage = (attackFactor x Attack) x Weapon / divisor + flat,
// where Weapon is the equipped weapon's total Attack (gear §2 subtotal
// incl. its Attack % Potential multiplier). Per line = Base x Skill %
// / 100. The flat term (v41.03, xxRome) is part of Base Damage itself,
// at every level — buffs apply on top of it exactly as they do to the
// rest of Base Damage. Intent: a slightly faster early game (Lv1 Base
// ~5 -> ~15 on the reference build at the original flat 10); negligible
// past Lv50. v50.09 (xxRome): flat raised 10 -> 50 (Lv1 reference Base
// ~55); nothing else in the formula moves.
export const BASE_DAMAGE={attackFactor:4,divisor:100,flat:50}
// Crit defaults: chance starts at CRIT.basePct and caps at capPct;
// a crit line multiplies by the crit-damage total, which starts at
// damageBasePct and caps at damageCapPct.
export const CRIT={basePct:5,capPct:100,damageBasePct:150,damageCapPct:300}
// Minimum damage per player-dealt line, applied after every multiplier
// at the strike() finalisation point. It is a floor, not a rounding
// change: a line computing to 0.4 deals 1; a line computing to exactly
// 0 (a zero-amount touch) stays 0 — it is not a damage line and must
// not aggro (v33 contract).
export const DAMAGE_FLOOR=1
// Ulti burst budget (v41.00 spec §6): one full ulti cast is worth
// ULTI_ST_SECONDS seconds of the class's ST (V) DPS. The D rows of the
// skill-numbers table were derived as factor x ST_DPM_ANCHOR x
// ULTI_ST_SECONDS at the Lv100 anchor (ST factors from the v38.37
// Rebalanced-35pct sheet; the anchor is the nine-class mean Z DPM in
// %/s at the Lv100/max-SP reference, on the v41 x10 % scale).
export const ULTI_ST_SECONDS=5
export const ST_DPM_ANCHOR=2535.93
// Shared build economy: Ability Points (AP) and skill points per level
// after the first (one allocation shared by all nine PenPens).
// v57.02 (xxRome): SP per level 3 -> 4. SP is DERIVED, never stored —
// progression.js computes available SP as SP_PER_LEVEL*(level-1) minus
// SP spent (sharedBuild.learned), and restore() clamps learned to the
// same budget, so this one constant raises every existing save's pool
// by (level-1) on its next load with no migration and nothing removed.
export const AP_PER_LEVEL=5
export const SP_PER_LEVEL=4

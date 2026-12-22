// Class universal damage multipliers (xxRome, 2026-12-22) — edit ONE
// number to tune a whole class. 1.00 = unchanged. Applied as
// Effective % = Skill % x Class Multiplier in the damage path AND the
// skills panel (both read spell()). Default 1.00 for every class:
// at 1.00 this file changes nothing.
export const CLASS_DAMAGE_MULTIPLIER={0:1.00,1:1.00,2:1.00,3:1.00,4:1.00,5:1.00,6:1.00,7:1.00,8:1.00};
export const classMultiplier=id=>CLASS_DAMAGE_MULTIPLIER[id]??1;

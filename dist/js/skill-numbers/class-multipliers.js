// Class universal damage multipliers (xxRome, 2026-12-22) — edit ONE
// number to tune a whole class. 1.00 = unchanged. Applied as
// Effective % = Skill % x Class Multiplier in the damage path AND the
// skills panel (both read spell()). Default 1.00 for every class:
// at 1.00 this file changes nothing.
import {PACK_CLASSES} from '../classes/packs.js'
// v54: pack-class entries are DERIVED from their manifests
// (damageMultiplier, default 1) — a new class adds no entry here.
export const CLASS_DAMAGE_MULTIPLIER={0:1.00,1:1.00,2:1.00,3:1.00,4:1.00,5:1.00,6:1.00,7:1.00,8:1.00,...Object.fromEntries(PACK_CLASSES.map(c=>[c.id,c.damageMultiplier??1]))};
export const classMultiplier=id=>CLASS_DAMAGE_MULTIPLIER[id]??1;

// Spell-layer cast-clock factors per slot [X,V,B,A,S,D,Z]: the native
// cast interval is hero rate x factor (the two ranged classes override
// whole slots via RANGED_CLOCKS in their own class files). v52.02:
// moved here from progression.js so every timing constant lives under
// skill-numbers/; progression.js re-exports it as castFactors.
export const CAST_FACTORS=Object.freeze([1,1.15,.85,.60,.60,1.35,1]);

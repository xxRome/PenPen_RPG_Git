// Skill numbers folder index (xxRome, 2026-12-22). One file per class;
// every skill's numbers live in its class's file in this folder.
// v50.38 (xxRome, via Skills Edit chat): the per-class EXTRA tables are
// gone — every table was folded into its owning skill's SKILLS module,
// so SKILL_NUMBERS is the single structure per class now.
import {SKILLS as AHPEN} from './ahpen.js'
import {SKILLS as PENAH} from './penah.js'
import {SKILLS as KUJIPEN} from './kujipen.js'
import {SKILLS as SCOOPEN} from './scoopen.js'
import {SKILLS as PENMAN} from './penman.js'
import {SKILLS as PENDY} from './pendy.js'
import {SKILLS as PENGU} from './pengu.js'
import {SKILLS as PENGY} from './pengy.js'
import {SKILLS as PINKYPEN} from './pinkypen.js'
// v54: pack classes' numbers live inside their class packs; their
// SKILLS objects are DERIVED here from the pack manifests (packs.js).
import {PACK_CLASSES} from '../classes/packs.js'
export {CLASS_DAMAGE_MULTIPLIER,classMultiplier} from './class-multipliers.js'
export const SKILL_NUMBERS=[AHPEN,PENAH,KUJIPEN,SCOOPEN,PENMAN,PENDY,PENGU,PENGY,PINKYPEN,...PACK_CLASSES.map(c=>c.numbers)]
export const skillModule=(id,slot)=>SKILL_NUMBERS[id]?.[slot]
export const stageRow=(id,slot,stage)=>{const m=skillModule(id,slot);if(!m?.stages)return undefined;return m.stages.find(r=>r.stage===stage)??m.stages[Math.max(0,Math.min(m.stages.length-1,stage-1))]}

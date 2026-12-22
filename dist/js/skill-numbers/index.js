// Skill numbers folder index (xxRome, 2026-12-22). One file per class;
// every skill's numbers live in its class's file in this folder.
import {SKILLS as AHPEN,EXTRA as AHPEN_X} from './ahpen.js'
import {SKILLS as PENAH,EXTRA as PENAH_X} from './penah.js'
import {SKILLS as KUJIPEN,EXTRA as KUJIPEN_X} from './kujipen.js'
import {SKILLS as SCOOPEN,EXTRA as SCOOPEN_X} from './scoopen.js'
import {SKILLS as PENMAN,EXTRA as PENMAN_X} from './penman.js'
import {SKILLS as PENDY,EXTRA as PENDY_X} from './pendy.js'
import {SKILLS as PENGU,EXTRA as PENGU_X} from './pengu.js'
import {SKILLS as PENGY,EXTRA as PENGY_X} from './pengy.js'
import {SKILLS as PINKYPEN,EXTRA as PINKYPEN_X} from './pinkypen.js'
export {CLASS_DAMAGE_MULTIPLIER,classMultiplier} from './class-multipliers.js'
export const SKILL_NUMBERS=[AHPEN,PENAH,KUJIPEN,SCOOPEN,PENMAN,PENDY,PENGU,PENGY,PINKYPEN]
export const SKILL_EXTRA=[AHPEN_X,PENAH_X,KUJIPEN_X,SCOOPEN_X,PENMAN_X,PENDY_X,PENGU_X,PENGY_X,PINKYPEN_X]
export const skillModule=(id,slot)=>SKILL_NUMBERS[id]?.[slot]
export const stageRow=(id,slot,stage)=>{const m=skillModule(id,slot);if(!m?.stages)return undefined;return m.stages.find(r=>r.stage===stage)??m.stages[Math.max(0,Math.min(m.stages.length-1,stage-1))]}

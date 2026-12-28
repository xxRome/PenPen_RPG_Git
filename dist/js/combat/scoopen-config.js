import {tierOf, comboStepsForTier} from '../progression/tiers.js';
// v37.1: acoustic tier thresholds re-levelled onto the shared ladder.
const ROMANS=['I','II','III','IV','V','VI','VII']
import {SKILLS as SCOOPEN_MODULES} from '../skill-numbers/scoopen.js';
// v50.38 (xxRome, via Skills Edit chat): SCOOP_SKILLS' single home is
// the SKILLS modules in skill-numbers/scoopen.js — each module carries
// its acoustic `levels` ladder and `desc`; the table below is rebuilt
// from the modules, value-identical to the old EXTRA table.
export const SCOOP_SKILLS=Object.fromEntries(['0','1','2','5','6'].map(s=>{const m=SCOOPEN_MODULES[s];return [s,{name:m.name,levels:m.levels,desc:m.desc}]}));
export const acousticTier=(level,slot)=>SCOOP_SKILLS[slot].levels.findLastIndex(v=>level>=v);
export const acousticName=(level,slot)=>SCOOP_SKILLS[slot].name+(acousticTier(level,slot)>=0?' '+ROMANS[tierOf(level)-1]:'');

export function acousticBasicSteps(level,h){
 const tier=acousticTier(level,6),count=comboStepsForTier(3,tierOf(level),1,2)
 const norm=(weights,i)=>weights[i]*count/weights.slice(0,count).reduce((a,b)=>a+b,0)
 // v52.07: the finisher weight rides the ACTIVE final press (count is 2
 // at tier I, 3 above), not a fixed third slot.
 const zw=Array.from({length:count},(_,j)=>j===count-1?1.25:1)
 // v52.03: step TIMING is the flat standard press clock x[1, 1, 1.25]
 // (final step x1.25), applied directly — the old mean-normalized
 // [.72,.88,1.08,1.32] tempo ladder is retired. The percent weights
 // (damage) keep their normalization, unchanged.
 const timeF=[1,1,1.25]
 return Array.from({length:count},(_,i)=>{
  const lines=i+1,targets=i===0?Math.max(2,Math.min(h.targets,3+tier)):i===1?Math.max(4,Math.min(h.targets+1,5+tier)):Math.min(Math.max(5,Math.min(h.targets+2,7+tier)),Math.max(2,Math.min(h.targets,5)))
  return {step:i+1,lines,targets,percent:h.power*norm(zw,i)/lines,baseDelay:h.baseInterval*timeF[i],recovery:h.recovery*timeF[i]} // v52.07: percent weights are the framework's finisher shape (zw above; were [.82,1,1.28]); norm() rescales over the active steps
 })
}

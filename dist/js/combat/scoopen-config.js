import {tierOf, comboStepsForTier} from '../progression/tiers.js';
// v37.1: acoustic tier thresholds re-levelled onto the shared ladder.
const ROMANS=['I','II','III','IV','V','VI','VII']
import {EXTRA} from '../skill-numbers/scoopen.js';
export const SCOOP_SKILLS=EXTRA.SCOOP_SKILLS;
export const acousticTier=(level,slot)=>SCOOP_SKILLS[slot].levels.findLastIndex(v=>level>=v);
export const acousticName=(level,slot)=>SCOOP_SKILLS[slot].name+(acousticTier(level,slot)>=0?' '+ROMANS[tierOf(level)-1]:'');

export function acousticBasicSteps(level,h){
 const tier=acousticTier(level,6),count=comboStepsForTier(3,tierOf(level),1,2)
 const norm=(weights,i)=>weights[i]*count/weights.slice(0,count).reduce((a,b)=>a+b,0)
 return Array.from({length:count},(_,i)=>{
  const lines=i+1,targets=i===0?Math.max(2,Math.min(h.targets,3+tier)):i===1?Math.max(4,Math.min(h.targets+1,5+tier)):Math.min(Math.max(5,Math.min(h.targets+2,7+tier)),Math.max(2,Math.min(h.targets,5)))
  return {step:i+1,lines,targets,percent:h.power*norm([.82,1,1.28],i)/lines,baseDelay:h.baseInterval*norm([.72,.88,1.08,1.32],i),recovery:h.recovery*norm([.72,.88,1.08,1.32],i)}
 })
}

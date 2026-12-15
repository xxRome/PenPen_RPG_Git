export {compact as shortXP} from '../core/numbers.js'
// Station rewards stay on their original schedule. Only one-time stamps
// and first-clear milestones bridge gaps in the main route.
export const patrolScale=level=>60+22*(level-1)
const previous=level=>Math.min(Number.MAX_SAFE_INTEGER,
  Math.round(56+20*Math.expm1((level-1)*Math.log1p(.008))/.008))
const costs=Array.from({length:21},(_,i)=>previous(i))
export function oldXpCost(level){
  // Round each actual requirement before applying the next increase.
  // Stop expanding the cache at the finite limit of a JS number.
  while(costs.length<=level&&costs.at(-1)<Number.MAX_VALUE)
    costs.push(Math.min(Number.MAX_VALUE,Math.round(costs.at(-1)*1.3)))
  return costs[level]??Number.MAX_VALUE
}
export const xpCost=level=>Math.min(Number.MAX_SAFE_INTEGER,200+30*(Math.max(1,level)-1))
export const mobXP=level=>20+2*(Math.max(1,level)-1)
export const mobHP=level=>Math.round(90+22*(Math.max(1,level)-1)+1.2*(Math.max(1,level)-1)**2)
export const bossHP=level=>8*mobHP(level)
export const xpGap=(from,to)=>{
  const n=Math.max(0,to-from)
  return n*xpCost(from)+15*n*(n-1)
}
export const bossDelay=zone=>zone.circle?480:300
export const stampXP=(zone,i)=>zone.objectiveXP==null?zone.stampXP:Math.floor(zone.objectiveXP/3)+(i<zone.objectiveXP%3?1:0)
export function stampReward(level,milestone){
  let total=0
  for(let i=level;i<milestone;i++)total+=xpCost(i)
  return Math.ceil(total/3)
}
export const bossMultiplier=3
export function restoreBalance(s){
  const cost=xpCost(s.level)
  if(s.balanceVersion!==3){
    const was=s.balanceVersion===2?oldXpCost(s.level):s.balanceVersion?previous(s.level):patrolScale(s.level)
    s.xp=Math.floor(Math.max(0,s.xp)/was*cost)
    s.balanceVersion=3
  }
  s.xp=Math.max(0,Math.min(s.xp,cost-1))
}

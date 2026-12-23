export {compact as shortXP} from '../core/numbers.js'
// Legacy curves retained solely for old-save migration.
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
// v41.00 (one file per system): the mob/boss HP numbers and formulas
// live in mob-hp.js and the XP formulas in xp.js — re-exported here so
// existing importers keep working. This file keeps only the legacy
// migration curves, pacing/quota estimates and restoreBalance.
export {ttkTarget,mobHP,bossHP} from './mob-hp.js'
export {xpCost,mobXP} from './xp.js'
import {BOSS_RESPAWN_SECONDS,ROUND_HP_GROWTH,ROUND_DAMAGE_GROWTH} from './mob-hp.js'
import {xpCost as currentXpCost} from './xp.js'
export const previousXpCost=level=>Math.min(1e100,Math.round(200*Math.pow(1.05,Math.max(0,level-1))))
// The v38.37 live curve (the 1.05 curve, halved at Lv<=10), retained solely
// so restoreBalance can rescale pre-v5 saves onto the current curve.
const priorXpCost=level=>level<=10?Math.round(previousXpCost(level)/2):previousXpCost(level)
export const legacyXpCost=level=>Math.min(Number.MAX_SAFE_INTEGER,200+30*(Math.max(1,level)-1))

export const roundHP=round=>Math.min(1e100,ROUND_HP_GROWTH**Math.max(0,round-1))
export const roundDamage=round=>Math.min(1e100,ROUND_DAMAGE_GROWTH**Math.max(0,round-1))
// Calibrated from nine-class moving-map tests. These are estimates, not timers.
// Use the observed median as the initial reference rate.
const rateAnchors=[[1,19],[12,52],[32,84],[50,54],[80,91],[106,159],[120,149],[150,232]]
// v40.00: anchors extended to Lv192 (DTL East) on the 120->150 slope
// (~2.77/min per level), so quotas keep growing past 150 instead of
// flattening at the Lv150 values.
const rateAnchorsExtended=[...rateAnchors,[170,287],[192,348]]
export function pacing(level){
  const anchors=level>150?rateAnchorsExtended:rateAnchors
  let rate=anchors.at(-1)[1]
  for(let i=1;i<anchors.length;i++){
    const [b,h]=anchors[i],[a,prev]=anchors[i-1]
    if(level<=b){rate=prev+(h-prev)*Math.max(0,(level-a)/(b-a));break}
  }
  rate=Math.max(15,Math.round(rate))
  let minutes=2,bossSeconds=level<20?18:25,minimum=level<20?20:25
  if(level>=50){
    const i=Math.max(0,Math.floor((level-50)/10)-(level>=110?1:0))
    // Past the Lv150 table (i>9) the three series keep their last steps:
    // +0.5 min, +30 minimum, +5 boss seconds per 10 levels.
    minutes=i<=9?[2.5,3,3.5,4,4.5,5,5.5,6,6.5,7][i]:7+.5*(i-9)
    minimum=i<=9?[40,55,70,90,110,135,160,190,220,250][i]:250+30*(i-9)
    bossSeconds=i<=9?[35,40,45,52,57,67,72,77,82,90][i]:90+5*(i-9)
  }
  // Count actual defeats (not weighted EXP equivalents); elite kills count once.
  const quota=Math.max(minimum,Math.round(minutes*rate*.55))
  return {minutes,rate,quota,bossSeconds}
}
const sumXP=(from,to,cost)=>{
  if(to<=from)return 0
  let total=0
  for(let l=from;l<to;l++)total+=cost(l)
  return total
}
export const xpGap=(from,to)=>sumXP(from,to,currentXpCost)
// Boss respawn cooldown: flat BOSS_RESPAWN_SECONDS for every zone
// (mob-hp.js; xxRome, 2026-12-23 — was 480s campaign/circle, 300s
// elsewhere; the special case is deleted).
export const bossDelay=zone=>BOSS_RESPAWN_SECONDS
export function restoreBalance(s){
  if(s.balanceVersion!==6){
    if(s.balanceVersion!==5){
      // Bring xp onto the previous live curve first, using the exact
      // pre-existing conversions (older curves -> priorXpCost; the Lv<=10
      // early-XP fix for v4 saves still on the unhalved curve), then rescale
      // once, proportionally, into the current curve: the player keeps their
      // level and their fraction of progress toward the next one.
      if(s.balanceVersion!==4){
        const was=s.balanceVersion===3?legacyXpCost(s.level):s.balanceVersion===2?oldXpCost(s.level):s.balanceVersion?previous(s.level):patrolScale(s.level)
        s.xp=Math.floor(Math.max(0,s.xp)/was*priorXpCost(s.level))
      }else if(s.earlyXPVersion!==1&&s.level<=10){
        s.xp=Math.floor(Math.max(0,s.xp)/previousXpCost(s.level)*priorXpCost(s.level))
      }
      s.xp=Math.floor(Math.max(0,s.xp)/priorXpCost(s.level)*currentXpCost(s.level))
    }
    // v41.00: balanceVersion 5 -> 6 (spec §9). The XP curve is unchanged
    // in v41, so a v5 save's xp is already on the current curve and only
    // the stamp moves; AP/SP allocations carry over unchanged (only the
    // value of an Attack AP point changed) and gear re-derives from its
    // stored level/quality/scrolls/stars under the new formulas.
    s.balanceVersion=6
  }
  s.earlyXPVersion=1
  const cost=currentXpCost(s.level)
  s.xp=Math.max(0,Math.min(s.xp,cost-1))
}

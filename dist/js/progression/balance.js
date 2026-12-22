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
// Mob HP / TTK (xxRome, 2026-12-23): HP is tied to the MOB's level, with a
// target time-to-kill that ramps from 3.0s at Lv1 to ~8.0s at Lv150.
// Player DPM grows ~quadratically (Attack linear in level x Skill % linear
// in Skill Lv), so mob HP is quadratic in L with the TTK ramp on top. The
// coefficient 8 was verified against measured reference-build rotation
// kill times (headless casts, 2026-12-23): implied coefficients 6.5 / 5.8 /
// 8.4 at Lv10/20/50 — on target. At Lv80+ measured DPS grows super-
// quadratically (ulti unlock at 60 + tier line growth; implied coefficient
// 31-42), so flat 8 left late-game TTK at ~1.5s instead of 5.6-8.0s.
// GENTLE BEND (xxRome, 2026-12-23, chosen over a full bend, with Boss x60
// kept): the coefficient stays 8 up to Lv50, then grows +0.12 per level,
// reaching 20 at Lv150. This keeps boss TTK on its ~87s design (~80s
// measured at Lv150) while accepting mob TTK ~3.8s at Lv150 — short of
// the 8s ramp top, deliberately: a full bend to the ramp would push
// boss TTK to ~170s. Lv <= 50 values are unchanged from flat 8.
export const ttkTarget=level=>3+(Math.max(1,level)-1)/30
const mobHpCoeff=level=>level<=50?8:8+0.12*(level-50)
export const mobHP=level=>{const l=Math.max(1,level);return Math.max(10,Math.round(mobHpCoeff(l)*l*l*ttkTarget(l)/3))}
// Boss HP is a FIXED x60 of the same-level mob HP at every level (replaces
// the old sliding 8-155 boss factor). Boss TTK ~ 60 x mob TTK / ~5.5 (ST
// skills deal ~5.5x basic DPM): ~33s at Lv1 rising to ~87s at Lv150.
export const bossHP=level=>mobHP(level)*60
export const previousXpCost=level=>Math.min(1e100,Math.round(200*Math.pow(1.05,Math.max(0,level-1))))
// The v38.37 live curve (the 1.05 curve, halved at Lv<=10), retained solely
// so restoreBalance can rescale pre-v5 saves onto the current curve.
const priorXpCost=level=>level<=10?Math.round(previousXpCost(level)/2):previousXpCost(level)
// XP system (xxRome, 2026-12-23): kills-per-level is the design knob.
// XP to level = coeff(L) x L^2 + 100, where coeff is 160 up to Lv50
// (~80 kills per level — the grindier pace) and grows +2 per level past
// Lv50, reaching 360 at Lv150 (~180 kills), because AoE multi-kills make
// raw kills cheaper in time/effort at high level even as TTK rises.
// Mob XP is a direct function of the MOB's level: 2L^2 + 10 (monotone —
// the old pacing-derived 9 -> 7 dip is gone). Boss XP = 10x mob XP, which
// absorbs the deleted first-clear bonus; elite XP = 2.5x mob XP.
const xpCoeff=level=>level<=50?160:160+2*(level-50)
export const xpCost=level=>{const l=Math.max(1,level);return xpCoeff(l)*l*l+100}
export const mobXP=level=>{const l=Math.max(1,level);return 2*l*l+10}
export const legacyXpCost=level=>Math.min(Number.MAX_SAFE_INTEGER,200+30*(Math.max(1,level)-1))

export const roundHP=round=>Math.min(1e100,1.8**Math.max(0,round-1))
export const roundDamage=round=>Math.min(1e100,1.3**Math.max(0,round-1))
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
export const xpGap=(from,to)=>sumXP(from,to,xpCost)
// Boss respawn cooldown: flat 120s for every zone (xxRome, 2026-12-23 —
// was 480s campaign/circle, 300s elsewhere; the special case is deleted).
export const bossDelay=zone=>120
export function restoreBalance(s){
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
    s.xp=Math.floor(Math.max(0,s.xp)/priorXpCost(s.level)*xpCost(s.level))
    s.balanceVersion=5
  }
  s.earlyXPVersion=1
  const cost=xpCost(s.level)
  s.xp=Math.max(0,Math.min(s.xp,cost-1))
}

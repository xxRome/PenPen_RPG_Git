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
// v31.3 balancing. HP anchors are level based, not tied to the active map.
const hpAnchors=[[1,90],[3,139],[5,197],[7,265],[12,477],[19,875],[24,1231],[32,1925],[38,3800],[42,6500],[50,25000],[52,35000],[54,45000],[56,55000],[58,67000],[60,85000],[62,115000],[64,133000],[66,150000],[68,170000],[70,195000],[72,220000],[74,240000],[76,270000],[78,300000],[80,340000],[82,365000],[84,400000],[86,440000],[88,480000],[90,525000],[92,575000],[94,625000],[96,685000],[98,750000],[100,820000],[102,900000],[104,985000],[106,1080000],[120,2000000],[122,2180000],[124,2380000],[126,2590000],[128,2820000],[130,3080000],[132,3350000],[134,3660000],[136,3990000],[138,4340000],[140,4730000],[142,5160000],[144,5630000],[148,6680000],[150,7280000]]
export const previousXpCost=level=>Math.min(1e100,Math.round(200*Math.pow(1.05,Math.max(0,level-1))))
export const xpCost=level=>level<=10?Math.round(previousXpCost(level)/2):previousXpCost(level)
export const legacyXpCost=level=>Math.min(Number.MAX_SAFE_INTEGER,200+30*(Math.max(1,level)-1))
export function referenceHP(level){
  const l=Math.max(1,level)
  for(let i=1;i<hpAnchors.length;i++){
    const [b,h]=hpAnchors[i],[a,prev]=hpAnchors[i-1]
    if(l<=b)return Math.round(prev*Math.pow(h/prev,(l-a)/(b-a)))
  }
  return Math.min(1e100,Math.round(hpAnchors.at(-1)[1]*Math.pow(1.045,l-150)))
}
// Durable patrols temper the much larger multi-target budgets. Reference Attack
// continues to use the original curve so increasing HP actually changes pacing.
const hpFactor=level=>level<12?1+.5*(level-1)/11:level<50?1.5+.5*(level-12)/38:Math.min(2.6,2+.6*(level-50)/100)
export const mobHP=level=>Math.round(referenceHP(level)*hpFactor(level))
// More durable bosses than regular patrols, based on increasing skill throughput.
const bossFactors=[[1,8],[12,10.5],[32,27],[50,26],[80,56],[106,90],[120,98],[150,155]]
export const bossHP=level=>{
  let factor=bossFactors.at(-1)[1]
  for(let i=1;i<bossFactors.length;i++){
    const [b,h]=bossFactors[i],[a,prev]=bossFactors[i-1]
    if(level<=b){factor=prev+(h-prev)*Math.max(0,(level-a)/(b-a));break}
  }
  return Math.round(referenceHP(level)*factor)
}
export const referenceAttack=level=>Math.max(1,referenceHP(level)*(level<50?.20-.15*(level-1)/49:.05))
export const roundHP=round=>Math.min(1e100,1.8**Math.max(0,round-1))
export const roundDamage=round=>Math.min(1e100,1.3**Math.max(0,round-1))
// Calibrated from nine-class moving-map tests. These are estimates, not timers.
// Use the observed median as the initial reference rate.
const rateAnchors=[[1,19],[12,52],[32,84],[50,54],[80,91],[106,159],[120,149],[150,232]]
export function pacing(level){
  let rate=rateAnchors.at(-1)[1]
  for(let i=1;i<rateAnchors.length;i++){
    const [b,h]=rateAnchors[i],[a,prev]=rateAnchors[i-1]
    if(level<=b){rate=prev+(h-prev)*Math.max(0,(level-a)/(b-a));break}
  }
  rate=Math.max(15,Math.round(rate))
  let minutes=2,bossSeconds=level<20?18:25,minimum=level<20?20:25
  if(level>=50){
    const i=Math.min(9,Math.max(0,Math.floor((level-50)/10)-(level>=110?1:0)))
    minutes=[2.5,3,3.5,4,4.5,5,5.5,6,6.5,7][i]
    minimum=[40,55,70,90,110,135,160,190,220,250][i]
    bossSeconds=[35,40,45,52,57,67,72,77,82,90][i]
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
// Reward amounts remain calibrated to the original curve. Lowering an XP threshold
// must not silently lower the reward earned for the same enemy or objective.
export const rewardXpGap=(from,to)=>sumXP(from,to,previousXpCost)
export function mapRewards(level,next,hasBoss=true,stampShare=0){
  const p=pacing(level),budget=rewardXpGap(level,next),kills=Math.round(p.minutes*p.rate)
  const stamps=Math.floor(budget*stampShare)
  const firstBonus=hasBoss?Math.floor(budget*.05):0
  const xp=Math.max(1,Math.ceil((budget-stamps-firstBonus)/(kills+(hasBoss?8:0))))
  return {...p,budget,kills,xp,firstBonus,stamps}
}
export const mobXP=level=>mapRewards(level,level+2).xp
export const preparationXP=Math.ceil(xpGap(108,120)/(13*pacing(106).rate))
export const bossDelay=zone=>zone.campaign||zone.circle?480:300
export const stampXP=(zone,i)=>zone.objectiveXP==null?zone.stampXP:Math.floor(zone.objectiveXP/3)+(i<zone.objectiveXP%3?1:0)
export const stampReward=(level,milestone)=>Math.ceil(xpGap(level,milestone)/3)
export const bossMultiplier=8
export function restoreBalance(s){
  const cost=xpCost(s.level)
  if(s.balanceVersion!==4){
    const was=s.balanceVersion===3?legacyXpCost(s.level):s.balanceVersion===2?oldXpCost(s.level):s.balanceVersion?previous(s.level):patrolScale(s.level)
    s.xp=Math.floor(Math.max(0,s.xp)/was*cost)
    s.balanceVersion=4
  }else if(s.earlyXPVersion!==1&&s.level<=10){
    s.xp=Math.floor(Math.max(0,s.xp)/previousXpCost(s.level)*cost)
  }
  s.earlyXPVersion=1
  s.xp=Math.max(0,Math.min(s.xp,cost-1))
}

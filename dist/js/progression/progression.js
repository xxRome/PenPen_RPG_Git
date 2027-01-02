import {restoreDungeon,souvenirAttackTotal,stampBonuses} from './dungeons.js'
import {arsenal} from './penah.js'
import {revisedSkill} from '../combat/revised-config.js'
import {pinkypenSkill} from '../combat/pinkypen-config.js'
import {pengySkill,stageCount as pengyStages,Z_STEPS} from '../combat/pengy-config.js'
import {nameOf as dreamName,comboFactors,dreamNotes,PENMAN_B_WAVES,PENMAN_D_LINES,PENMAN_BUFF_DURATION,PENMAN_X_ROSTER} from '../combat/penman-config.js'
import {A_TABLE as PENGU_A_TABLE,S_TABLE as PENGU_S_TABLE} from '../combat/pengu-config.js'
import {SCOOP_SKILLS,acousticTier,acousticName,acousticBasicSteps} from '../combat/scoopen-config.js'
import {areaTier,areaWeights,areaTimes,PURSUIT_TIERS,pursuitTier,pursuitDuration,chaosTier,LOCKS,POWER,SPACING,ROMAN} from '../combat/kujipen-special-config.js'
import {compact} from '../core/numbers.js'
import {restoreBalance} from './balance.js'
import {restoreBag} from './supplies.js'
import {BASIC_COMBO_CONFIGS,basicEvolution,comboTiming} from '../combat/kujipen-combo-config.js'
import {techniques,basics,buffLabels,stageAt,types,unlock} from './techniques.js'
import {heroes,clamp} from '../core/data.js'
import {tierOf,TIER_BOUNDS,skillTitle} from './tiers.js'
import {skillModule,stageRow as numbersStageRow,classMultiplier} from '../skill-numbers/index.js'
import {CAST_FACTORS} from '../skill-numbers/class-multipliers.js'
import {RANGED_CLOCKS as AHPEN_RANGED_CLOCKS} from '../skill-numbers/ahpen.js'
import {RANGED_CLOCKS as PENAH_RANGED_CLOCKS} from '../skill-numbers/penah.js'

export const attributes=['Max HP','Max MP','Defense','Attack','Evasion']
import {kitStats,restoreGear,attackDetail,weaponPotentialBonus} from './gear.js'
import {ATTACK_STAT,BASE_DAMAGE,CRIT,AP_PER_LEVEL,SP_PER_LEVEL} from './damage-numbers.js'
import {magic,tier} from './classes.js'
import {packClass} from '../classes/packs.js'
import {dutyFreeCritPct,dutyFreeCdrPct} from '../world/t3.js'
export {magic}
export const typeOf=id=>magic[id]?'Magic':'Physical'
export const sum=values=>values.reduce((a,b)=>a+b,0)
// One AP/SP allocation, independent of the active PenPen's equipment.
export const profile=s=>s.sharedBuild
// Ability Points retain the original sharedBuild.stats save key.
export const allocatedAP=s=>profile(s).stats
export const ap=s=>AP_PER_LEVEL*(s.level-1)-sum(allocatedAP(s))
export const sp=s=>SP_PER_LEVEL*(s.level-1)-sum(Object.values(profile(s).learned))
export {unlock}
export const rank=(s,slot)=>stageAt(s.level,slot)
// Each unlocked trainable slot gains one additional skill level per character level.
export const skillLevelCap=(s,slot)=>Number.isInteger(slot)&&rank(s,slot)?s.level:0
export const skillSpendable=(s,slot)=>Math.max(0,Math.min(sp(s),skillLevelCap(s,slot)-(profile(s).learned[slot]||0)))
export const saveVersion=5
export function restore(s){
  const count=(v,max)=>Number.isSafeInteger(v)?clamp(v,0,max):0
  const legacy=s.version<4
  const newKit=s.version<saveVersion
  s.level=Math.max(1,Math.floor(s.level))
  s.round=Math.max(1,Math.floor(s.round))
  s.hp=Math.max(0,s.hp);s.power=count(s.power,1e7);s.vitality=count(s.vitality,1e7)
  restoreBalance(s)
  // Migrate the active PenPen's previous allocation, not the sum of nine
  // independent budgets. The server retains the full pre-migration save.
  const shared=s.sharedBuildVersion===1&&s.sharedBuild
  const old=shared|| (legacy?s:s.profiles?.[s.id])
  const raw=old?.stats
  let budget=AP_PER_LEVEL*(s.level-1)
  const attackPoints=shared?raw?.[3]:count(raw?.[3],budget)+count(raw?.[4],budget)
  const requested=[raw?.[0],raw?.[1],raw?.[2],attackPoints,raw?.[shared?4:5]]
  const stats=requested.map(value=>{
    const n=count(value,budget);budget-=n;return n
  })
  budget=SP_PER_LEVEL*(s.level-1)
  const learned={}
  // Pre-v5 skill slots were replaced; preserve the existing refund rule.
  if(!newKit)for(const [key,value] of Object.entries(old?.learned||{})){
    const slot=Number(key)
    if(String(slot)!==key||!stageAt(s.level,slot))continue
    const n=count(value,Math.min(budget,skillLevelCap(s,slot)))
    if(n){learned[slot]=n;budget-=n}
  }
  s.sharedBuild={stats,learned}
  s.sharedBuildVersion=1
  s.skillCapVersion=1
  s.profiles=heroes.map((_,id)=>({kit:s.profiles?.[id]?.kit}))
  delete s.stats;delete s.learned
  // Gear restoration converts legacy typed attack bonuses and potential lines.
  s.psychicVersion=1
  restoreGear(s,legacy)
  s.unifiedAttackVersion=1
  s.enhancementVersion=1
  restoreBag(s)
  const timer=v=>Number.isFinite(v)?clamp(v,0,60):0
  for(const key of ['cooldowns','skillCD'])s[key]=heroes.map((_,i)=>newKit?0:timer(s[key]?.[i]))
  // Preserve the active skillCD array for older saves and the existing UI.
  const bank=s.inactiveSkillCD
  s.inactiveSkillCD=heroes.map((_,id)=>id===s.id||newKit||!Array.isArray(bank?.[id])
    ?null:heroes.map((_,i)=>i>0&&i<6?timer(bank[id][i]):0))
  s.boosts=[3,4].map((slot,i)=>newKit||!rank(s,slot)?0:timer(s.boosts?.[i]))
  // v55.02: Ah Nine's v55.01 A-cast wrote a session-clock timestamp onto
  // the save (s.phaseT). On the next boot the fresh session clock made
  // the Tier VII pulse-wave radius hugely negative and crashed the first
  // frame before any save could rewrite it. The value is meaningless
  // across sessions — strip it so poisoned saves boot clean.
  delete s.phaseT
  // v43.11: Changi Airport T3 drink/lounge buff timers (seconds).
  // v56.29: the three Duty Free alcohol buff timers join the same
  // record (beer/soju/sake — duration-seconds, never timestamps).
  const buffTimer=v=>Number.isFinite(v)?clamp(v,0,3600):0
  s.airportBuffs={matcha:buffTimer(s.airportBuffs?.matcha),latte:buffTimer(s.airportBuffs?.latte),well:buffTimer(s.airportBuffs?.well),
    beer:buffTimer(s.airportBuffs?.beer),soju:buffTimer(s.airportBuffs?.soju),sake:buffTimer(s.airportBuffs?.sake),moutai:buffTimer(s.airportBuffs?.moutai)} // v58.01: + moutai timer
  // v45.00: Koo Jii route tickets owned — strict booleans only, so a
  // tampered or legacy save can never invent a route.
  s.routes={pen:!!s.routes?.pen,hnd:!!s.routes?.hnd,icn:!!s.routes?.icn,tpe:!!s.routes?.tpe,pvg:!!s.routes?.pvg} // v57.04: + TPE route key // v58.00: + PVG route key
  // v56.27: airport souvenirs owned — strict booleans only, the
  // routes pattern, so a tampered or legacy save can never invent
  // one (and a legacy save simply owns none).
  s.airportSouvenirs={pen:!!s.airportSouvenirs?.pen,icn:!!s.airportSouvenirs?.icn,hnd:!!s.airportSouvenirs?.hnd,tpe:!!s.airportSouvenirs?.tpe,pvg:!!s.airportSouvenirs?.pvg} // v57.04: + TPE souvenir key // v58.00: + PVG souvenir key
  restoreDungeon(s)
  s.motionCD=timer(s.motionCD);s.attackCD=timer(s.attackCD)
  const v=values(s)
  s.mp=clamp(Number.isFinite(s.mp)?s.mp:v.mp,0,v.mp)
  s.hp=Math.min(s.hp,v.hp)
  s.version=saveVersion
}
export function values(s){
  const n=s.level-1,[hp,mp,def,atk,eva]=allocatedAP(s)
  const {flat,lines}=kitStats(s),t=tier(s.level)
  const stat=(k,base)=>Math.round((base+(flat[k]||0))*(1+(lines[k]||0)/100))
  // Clean-numbers rescale (v41.00 spec §3/§4; constants in
  // damage-numbers.js): the Attack stat is a plain count a player can
  // verify — 10 + 1 per level after the first + 1 per Attack AP + 1 per
  // legacy charm (s.power) + Souvenir Attack + Passport stamp Attack +
  // flat gear Attack. The weapon slot's BASE is
  // excluded from the Attack stat: the weapon enters Base Damage through
  // the formula Base = (4 x Attack) x Weapon / 100 + 50 (the flat term
  // is BASE_DAMAGE.flat in damage-numbers.js, v41.03; 50 since v50.09), where Weapon is
  // the weapon subtotal (base + scrolls + stars) x (1 + Attack % Potential).
  // Attack % Potential lines are summed across the kit and applied once
  // to the weapon subtotal — never to the Attack stat.
  const atkD=attackDetail(s)
  const weaponTotal=atkD.weapon+weaponPotentialBonus(atkD.weapon,atkD.pct)
  const flatGearAttack=atkD.flat-atkD.weapon
  // v43.11: Bag contributions (T3 pack §5). A bag's flat Attack base
  // already lands in flatGearAttack through attackDetail; the bag
  // Potential lines add attackFlat (flat) and allStats (flat, spread
  // over Attack / Defense / Evasion). The rare bag Attack % line sums
  // into atkD.pct like every other Attack % line. All zero bag-less.
  const allStats=lines.allStats||0
  // v56.25: Passport stamp bonuses (derived in dungeons.js from
  // dungeonClears — no save fields) fold into the same grand totals
  // as gear/potentials/training: stamp Attack joins the Attack count,
  // and the specialty stats join crit / critDamage / speed / cdr /
  // hpRegen / mpRegen before their caps, exactly like Potential lines.
  const stamp=stampBonuses(s)
  // v56.27: the Souvenir term is souvenirAttackTotal — dungeon
  // first clears PLUS the buyable airport souvenirs (dungeons.js),
  // one total every surface reconciles against.
  const totalAttack=Math.max(1,ATTACK_STAT.base+ATTACK_STAT.perLevel*n+ATTACK_STAT.perAP*atk+ATTACK_STAT.perCharm*s.power+souvenirAttackTotal(s)+stamp.attack+flatGearAttack+((flat.attackFlat||0)+(lines.attackFlat||0))+allStats)
  const baseDamage=BASE_DAMAGE.attackFactor*totalAttack*weaponTotal/BASE_DAMAGE.divisor+BASE_DAMAGE.flat // v41.03: + flat (damage-numbers.js) at every level
  const defense=stat('defense',2*n+5*def)+allStats,evasion=stat('evasion',n+4*eva)+allStats
  const hpTotal=stat('hp',100+14*n+.22*n*n+20*s.vitality+hp*(18+.35*n))+(lines.hpFlat||0)
  return {
    hp:hpTotal,
    mp:stat('mp',80+6*n+.035*n*n+mp*(10+.10*n)),defense,evasion,attack:totalAttack,physical:totalAttack,magicAttack:totalAttack,
    weapon:weaponTotal,baseDamage,
    // v56.29: the Duty Free Soju buff adds +15pp crit while its
    // timer runs (world/t3.js), inside the same cap as every source.
    crit:Math.min(CRIT.capPct,CRIT.basePct+(lines.crit||0)+stamp.crit+(t>=2?5:0)+dutyFreeCritPct(s)),
    critDamage:Math.min(CRIT.damageCapPct,CRIT.damageBasePct+(lines.critDamage||0)+stamp.critDamage+(t>=3?8:0)),
    speed:Math.min(300,(lines.speed||0)+stamp.speed+(t>=1?4:0)+(t>=3?6:0)),
    // v56.29: the Duty Free Sake buff adds +10pp CDR while its
    // timer runs, inside the same 50 cap.
    cdr:Math.min(50,(lines.cdr||0)+stamp.cdr+dutyFreeCdrPct(s)),
    // hpRegen stays a per-5s amount; the bag's flat HP/s Potential
    // line converts at x5 so passiveRegenRates (/5) yields it per second.
    hpRegen:hpTotal*((lines.hpRegen||0)+stamp.hpRegen)/100+((flat.hpRegenFlat||0)+(lines.hpRegenFlat||0))*5,mpRegen:stat('mp',80+6*n+.035*n*n+mp*(10+.10*n))*((lines.mpRegen||0)+stamp.mpRegen)/100,
    // v43.11: mobility + farming stats from an equipped Bag (percent
    // points; 0 without one). moveSpeed/jump fold base + lines through
    // stat(); xpGain exists only as a Potential line.
    // v58.05 authorized 2027-01-02 (xxRome): bags no longer grant a
    // Jump BASE, so jump's flat term is 0 for every bag and only a
    // legacy Jump line's percent remains in lines (applied to 0).
    moveSpeed:stat('moveSpeed',0),jump:stat('jump',0),dropRate:stat('dropRate',0),tunaGain:stat('tunaGain',0),xpGain:lines.xpGain||0,
    reduction:Math.min(.85,1-(1-.8*defense/(100+3*n+defense))*(s.id===7?.8:1)),
    dodge:.6*evasion/(95+3*n+evasion),
    bossFactor:bossFactor(s.id,s.level),
    multiplier:baseDamage/100
  }
}
// The player-verifiable Attack build-up and Base Damage derivation, in
// the panel's terms. total is exactly values(s).attack and baseDamage is
// exactly values(s).baseDamage, so the breakdown always reconciles with
// the displayed stats.
export function attackBreakdown(s){
  const atkD=attackDetail(s),weaponBonus=weaponPotentialBonus(atkD.weapon,atkD.pct)
  const v=values(s),signature=souvenirAttackTotal(s),stamps=stampBonuses(s).attack
  return {base:ATTACK_STAT.base,level:ATTACK_STAT.perLevel*(s.level-1),ap:ATTACK_STAT.perAP*allocatedAP(s)[3],
    charms:ATTACK_STAT.perCharm*s.power,...(signature?{signature}:{}),...(stamps?{stamps}:{}),flat:atkD.flat-atkD.weapon,total:v.attack,
    weaponFlat:atkD.weapon,weaponPct:atkD.pct,weaponBonus,weapon:v.weapon,baseDamageFlat:BASE_DAMAGE.flat,baseDamage:v.baseDamage}
}
// A reversible change of maxima must round-trip without refilling either bar.
export function rebase(s,old,next){
  const f=Math.round(s.hpFraction*old.hp)===s.hp?s.hpFraction:s.hp/old.hp
  const m=Math.abs(s.mpFraction*old.mp-s.mp)<.00001?s.mpFraction:s.mp/old.mp
  s.hpFraction=f;s.mpFraction=m
  s.hp=Math.max(s.hp>0?1:0,Math.round(f*next.hp));s.mp=m*next.mp
}
export function distribute(s,i,delta){
  if(!Number.isInteger(delta)||!Number.isInteger(i)||!attributes[i])return false
  const invested=allocatedAP(s),change=clamp(delta,-invested[i],ap(s))
  if(!change)return false
  const old=values(s)
  invested[i]+=change
  rebase(s,old,values(s))
  return true
}
export function learn(s,slot,delta){
  if(!Number.isInteger(slot)||slot<0||!Number.isInteger(delta))return false
  if(!rank(s,slot))return false
  const {learned}=profile(s),now=learned[slot]||0
  const change=clamp(delta,-now,skillSpendable(s,slot))
  if(!change)return false
  if(now+change)learned[slot]=now+change
  else delete learned[slot]
  return true
}
// SP is optional specialisation. A skill's stage, reach, lines and target
// count always come from level alone. Each unlocked slot is capped at character level.
const ranges=[
  [480,570,435],[455,705,510],[270,355,330],[485,550,425],[405,510,435],
  [460,530,410],[310,360,370],[335,410,380],[495,575,440]
]
// [percentage per line, maximum lines, maximum targets, base interval/cooldown]
const originalSkillTable=[[[75,10,12,0.65],[95,16,1,0.65],[100,12,15,5],[200,16,25,40],[110,4,3,0.65]],[[160,5,15,0.9],[270,6,1,0.95],[240,6,18,6],[400,9,28,45],[230,2,5,0.95]],[[55,12,8,0.5],[90,18,1,0.5],[90,14,12,5],[190,18,20,35],[70,5,2,0.45]],[[65,12,14,0.8],[100,14,1,0.75],[90,14,18,5],[180,18,28,40],[100,4,4,0.75]],[[80,8,12,0.85],[115,10,1,0.9],[135,8,16,6],[230,12,25,40],[120,3,3,0.9]],[[80,10,14,0.8],[105,14,1,0.8],[110,12,18,6],[200,16,28,40],[105,4,4,0.8]],[[280,3,10,0.95],[400,4,1,1.1],[350,4,14,6],[900,4,22,45],[550,1,4,1.1]],[[95,8,10,0.65],[135,12,1,0.7],[130,10,14,5],[220,16,24,40],[155,3,3,0.7]],[[75,10,16,0.85],[150,10,1,0.8],[115,12,20,6],[250,14,30,45],[100,4,5,0.8]]]
export const MAX_DAMAGE_LINES=12
const slots={0:0,1:1,2:2,5:3,6:4}
const attackSlots=[0,1,2,5,6]
const stageLevels=[1,...TIER_BOUNDS]
const budgetLevel=(slot,level)=>Math.max(level>=unlock(slot)?unlock(slot):1,stageLevels.findLast(l=>l<=level)??1)
const interpolate=(level,start)=>Math.max(0,Math.min(1,(level-start)/(150-start)))
export const spBonus=points=>.5*points/(points+60)
export const recoveryInterval=(base,speed)=>Math.max(.18,base/(1+speed/100))
// All combat and buff casts use the same class clock. Cooldown and mobility
// are deliberately independent of attack speed; CDR affects fixed cooldowns.
// v52.02: the definition lives in skill-numbers/class-multipliers.js
// (CAST_FACTORS) so every timing constant sits in the numbers files;
// this re-export keeps existing importers (and tests) working unchanged.
export const castFactors=CAST_FACTORS
const legacyCastInterval=(id,slot)=>heroes[id].rate*castFactors[slot]
// v34.2: explicit ranged attack clocks; buff and basic clocks stay unchanged.
// v52.02: the two tables moved into the ranged classes' own numbers files
// (RANGED_CLOCKS in skill-numbers/ahpen.js and skill-numbers/penah.js).
const rangedClocks=[AHPEN_RANGED_CLOCKS,PENAH_RANGED_CLOCKS]
// v52.03: the numbers stage rows ARE the cast clock (flat standard per
// slot since the v52.03 flattening); RANGED_CLOCKS / CAST_FACTORS stay
// as fallbacks for any module without stage rows. Slot 7 keeps the
// legacy path (mobility owns its own clocks).
export const baseCastInterval=(id,slot)=>(slot<7?skillModule(id,slot)?.stages?.[0]?.baseInterval:undefined)??rangedClocks[id]?.[slot]??legacyCastInterval(id,slot)
// v54: pack-class boss factors are DERIVED from their manifests
// (bossFactor, default 0 = neutral — tune it in the pack to flavour a
// class's boss damage). The `?? 0` guard is systemic: a class missing
// an entry must degrade to neutral, never to NaN (NaN silently zeroed
// every boss line Ah Nine dealt, since strike() multiplies by bossFactor).
const LEGACY_BOSS_FACTORS=[-.05,.45,-.20,0,.60,0,.25,0,0]
const bossFactor=(id,level)=>1+(((packClass(id)?.bossFactor??LEGACY_BOSS_FACTORS[id]??0))*Math.max(0,Math.min(1,(level-20)/30)))
function originalBudget(id,slot,level){
  const [percent,maxLines,maxTargets,interval]=originalSkillTable[id][slots[slot]]
  const t=interpolate(level,unlock(slot)),basic=slot===6,single=slot===1,area=slot===5
  const startLines=basic?1:single?Math.min(4,maxLines):area?Math.min(8,maxLines):Math.min(slot===0?2:3,maxLines)
  const startTargets=basic?1:single?1:area?Math.min(15,maxTargets):Math.min(slot===0?3:5,maxTargets)
  const lines=Math.min(MAX_DAMAGE_LINES,Math.max(1,Math.round(startLines+(maxLines-startLines)*t)))
  const targets=Math.max(1,Math.round(startTargets+(maxTargets-startTargets)*t))
  const final=percent*maxLines
  const initial=basic?Math.min(final,160):single?final*.30:area?final*.55:final*.34
  return {lines,targets,interval,budget:initial+(final-initial)*t}
}
// Normalize nominal throughput to the previous nine-class mean at each
// evolution stage. ST includes the existing boss modifiers; multi-target
// casts use sqrt(targets), a compromise between one and all targets in reach.
// Use the class's unbuffed clock so speed equipment/buffs still increase DPS.
// A mild role factor compensates melee reach and healer utility.
const role=[1,1,1.06,1,.92,1,1.08,1.04,1]
const areaRole=[1,1.14,.88,.95,1.22,1.06,1.04,1.16,.82]
// A dedicated single-target skill must win on damage per enemy. These
// comparisons are for equal skill investment; SP still rewards specialization.
export const ST_BALANCE=Object.freeze({boost:1.10,mt1DpsLead:1.20,mt2CastLead:1.15})
const budgetCache=new Map()
function balancedBudgets(slot,level){
  const stage=budgetLevel(slot,level)
  // Only ST varies with actual level between 20 and 50 (boss modifier ramp).
  const bossLevel=slot===1?Math.min(50,Math.max(20,level)):stage
  const key=slot+':'+stage+':'+bossLevel
  if(budgetCache.has(key))return budgetCache.get(key)
  const fixed=slot===2||slot===5,training=stage>=60?10:stage>=10?4:0
  const rows=heroes.slice(0,9).map((_,id)=>{
    const row=originalBudget(id,slot,stage)
    // Preserve the historical Pendy calibration weight in the shared budget.
    const weight=slot===1?bossFactor(id,bossLevel)*(techniques[id][slot].boss||1)*(id===5||techniques[id][slot].bind?1.5:1):slot===6?1:Math.sqrt(row.targets)
    const oldPeriod=fixed?row.interval:recoveryInterval(row.interval,training)
    const newPeriod=fixed?row.interval:recoveryInterval(legacyCastInterval(id,slot),training)
    return {...row,weight,oldPeriod,newPeriod}
  })
  const average=rows.reduce((v,r)=>v+r.budget*r.weight/r.oldPeriod,0)/rows.length
  const weights=(slot===1?role.map((w,id)=>id===4?.96:w):slot===6?role:areaRole).slice(0,rows.length)
  const meanRole=weights.reduce((a,b)=>a+b,0)/weights.length
  const result=rows.map((r,id)=>({...r,budget:average*(weights[id]/meanRole)*r.newPeriod/r.weight}))
  if(slot===1)for(const r of result)r.budget*=ST_BALANCE.boost
  // v36.9 per-hit rule: classes with slower base clocks hit harder per line.
  // Budgets scale with (rate / mean rate)^0.35, renormalised among the
  // weighted classes so their average — and overall pacing — is unchanged.
  // The ranged pair (ids 0/1) is exempt: their shared split already orders
  // per-hit weight by clock (Pen Ah's heavier, slower shots vs Ah Pen's).
  const meanRate=heroes.slice(0,9).reduce((a,h)=>a+h.rate,0)/9
  const rateW=heroes.slice(0,9).map(h=>Math.pow(h.rate/meanRate,.35)),meanW=rateW.slice(2).reduce((a,b)=>a+b,0)/7
  for(let id=2;id<result.length;id++)result[id].budget*=rateW[id]/meanW
  // Preserve MT budgets whenever possible. Check both ends of a skill stage
  // because the boss modifier ramps between Lv20 and 50, while MT is constant
  // within a stage. Never let the ST bonus require nerfing an earlier stage.
  if((slot===0||slot===2)&&stage>=20){
    const first=balancedBudgets(1,stage),last=balancedBudgets(1,stage===20?49:stage)
    for(let id=0;id<result.length;id++){
      const st=Math.min(first[id].budget,last[id].budget)
      // At any shared haste, ST recovery / MT1 recovery <= 1.15.
      const divisor=slot===0?ST_BALANCE.mt1DpsLead*castFactors[1]/castFactors[0]:ST_BALANCE.mt2CastLead
      result[id].budget=Math.min(result[id].budget,st/divisor)
    }
  }
  budgetCache.set(key,result)
  return result
}
// Preserve the original nine-class calibration for every other hero. Only
// redistribute the ranged pair's former combined throughput, at each stage.
// ST uses boss-adjusted DPS; MT uses sqrt(targets) as in v32.2.
// Repeatable skills include Golden Focus uptime at zero SP/CDR.
const rangedCaps=[{0:[8,12],1:[12,1],2:[12,15],5:[12,25],6:[5,4]},
  {0:[5,14],1:[6,1],2:[6,18],5:[9,28],6:[2,5]}]
const rangedCooldowns=[{2:5,5:40},{2:5.5,5:44}]
const rangedBudgetCache=new Map()
function rangedBudget(id,slot,level){
  const old=balancedBudgets(slot,level)
  if(id>1)return old[id]
  const stage=budgetLevel(slot,level)
  const key=[id,slot,stage,slot===1?Math.min(50,Math.max(20,level)):stage].join(':')
  if(rangedBudgetCache.has(key))return rangedBudgetCache.get(key)
  const t=interpolate(stage,unlock(slot)),training=stage>=60?10:stage>=10?4:0
  const fixed=slot===2||slot===5
  const weight=(i,targets)=>slot===1?bossFactor(i,Math.min(50,Math.max(20,level)))*(techniques[i][slot].boss||1):slot===6?1:Math.sqrt(targets)
  // Preserve the original ranged budget calibration at the matching tier anchors.
  const buffRank=stage>=50?3:stage>=20?1:0,buff=techniques[0][3]
  const uptime=buffRank?(12+2*(buffRank-1))/24:0
  const haste=buffRank?buff.base+buff.step*(buffRank-1):0
  const hasteFactor=clock=>fixed?1:1+uptime*(recoveryInterval(clock,training)/recoveryInterval(clock,Math.min(300,training+haste))-1)
  const total=[0,1].reduce((n,i)=>n+old[i].budget*weight(i,old[i].targets)/(fixed?old[i].interval:old[i].newPeriod)*(i===0?hasteFactor(legacyCastInterval(i,slot)):1),0)
  const [maxLines,maxTargets]=rangedCaps[id][slot]
  const startLines=slot===6?1:slot===1?Math.min(4,maxLines):slot===5?Math.min(8,maxLines):Math.min(slot===0?2:3,maxLines)
  const startTargets=slot===6||slot===1?1:slot===5?Math.min(15,maxTargets):Math.min(slot===0?3:5,maxTargets)
  const lines=Math.round(startLines+(maxLines-startLines)*t),targets=Math.round(startTargets+(maxTargets-startTargets)*t)
  const interval=rangedCooldowns[id][slot]??old[id].interval
  const period=fixed?interval:recoveryInterval(baseCastInterval(id,slot),training)
  const ratio=slot===1||slot===6?1:.95
  let budget=total*(id===0?ratio:1)/(1+ratio)*period/weight(id,targets)/(id===0?hasteFactor(baseCastInterval(id,slot)):1)
  if((slot===0||slot===2)&&stage>=20){
    const st=Math.min(rangedBudget(id,1,stage).budget,rangedBudget(id,1,stage===20?49:stage).budget)
    const divisor=slot===0?ST_BALANCE.mt1DpsLead*baseCastInterval(id,1)/baseCastInterval(id,0):ST_BALANCE.mt2CastLead
    budget=Math.min(budget,st/divisor)
  }
  const result={lines,targets,interval,budget}
  rangedBudgetCache.set(key,result)
  return result
}
// v36.9 slot hierarchy, per target per cast: Ulti >= ST x1.25, ST >= MT2
// (the solver already caps MT2 at ST/1.15), MT2 >= MT1 x1.15, MT1 >= Basic
// x1.2. Applied as a clamp layer over rangedBudget in dependency order
// (MT2 reads raw MT1/ST, MT1 reads clamped MT2, Basic reads clamped MT1,
// Ulti reads raw ST), so there are no cycles.
const hierCache=new Map()
// v41.00: hierBudget is the legacy solver — its budgets are pre-v41 %
// units. The clean-numbers rescale multiplied every live % by 10, so
// the one live consumer of a legacy budget (the ByeBye Void stage
// cap: no stage may out-damage the ulti benchmark / 1.25) reads it
// through this factor. The shipped cap ratio (~5x a stage total,
// non-binding at reference builds) is unchanged.
export const LEGACY_BUDGET_RESCALE=10
export const chaosStageCap=level=>hierBudget(2,5,level).budget*LEGACY_BUDGET_RESCALE/1.25
export function hierBudget(id,slot,level){
  const stage=budgetLevel(slot,level)
  const bossLevel=slot===1?Math.min(50,Math.max(20,level)):stage
  const key=id+':'+slot+':'+stage+':'+bossLevel
  if(hierCache.has(key))return hierCache.get(key)
  const row={...rangedBudget(id,slot,level)}
  if(slot===2)row.budget=Math.min(Math.max(row.budget,rangedBudget(id,0,level).budget*1.15),rangedBudget(id,1,level).budget/1.15)
  else if(slot===0)row.budget=Math.min(row.budget,hierBudget(id,2,level).budget/1.15)
  else if(slot===6)row.budget=Math.min(row.budget,hierBudget(id,0,level).budget/1.2)
  else if(slot===5)row.budget=Math.max(row.budget,rangedBudget(id,1,level).budget*1.25)
  hierCache.set(key,row)
  return row
}
// Wind-up fractions preserve the class-specific delivery feel, but every
// scheduled non-projectile hit finishes within its speed-adjusted cast clock.
function windFraction(id,slot,move){
  let old=slot===5?.32:slot===2?.19:.095
  if(slot===0&&[0,4,7,8].includes(id))old=.16
  if(slot===1&&[4,8].includes(id))old=.18
  if(slot===2&&id===4)old=.24
  if(move.channel)old=.12
  if(id===1)old=[.16,.28,.49,0,0,.72][slot]
  if(move.rain)old=.65
  if(move.blink)old=.11
  if(move.slam)old=.55
  return Math.min(.72,old/.8)
}
// Historical reference for pre-rescale comparisons only.
function spellTotal(sp){return sp.comboSteps?.length?sp.comboSteps.reduce((a,x)=>a+(x.lines||0)*(x.percent||0),0):(sp.percent||0)*(sp.lines||0)}
export function hierarchyFactor(s,slot){
  if(s.id===7||s.id===8||![6,0,1,2,5].includes(slot))return 1
  const s0={...s,sharedBuild:{...s.sharedBuild,learned:{}}}
  const ref=sl=>{const sp=dispatchSpell(s0,sl,0,true);return {t:spellTotal(sp),p:sp.power||0,rank:sp.rank}}
  const out=ref(slot)
  if(!out.rank)return 1
  if(slot===1)return 1
  if(slot===5){const r1=ref(1);return r1.rank?Math.max(1,r1.t*1.25/Math.max(1,out.t)):1}
  const r0=ref(0),r1=ref(1),r2=ref(2)
  const f2=r2.rank?Math.min(Math.max(1,r0.t*1.15/Math.max(1,r2.t)),(r1.t/1.15)/Math.max(1,r2.t),(r1.p/1.15)/Math.max(1,r2.p)):1
  if(slot===2)return f2
  const f0=r2.rank?Math.min(1,(r2.t*f2)/(1.15*Math.max(1,r0.t))):1
  if(slot===0)return f0
  if(slot===6)return r0.rank?Math.min(1,(r0.t*f0)/(1.2*Math.max(1,out.t))):1
  return 1
}
// v52.03: with absolute standard delays, a multi-line tick train must
// still finish inside the (attack-speed-scaled) recovery — cap the tick
// span at recovery - delay. Delay and cast keep the standard absolutes;
// only the inter-hit spacing compresses at high attack speed. Kit zone
// schedules that live in their own fields (hitTimes, CHAIN, STREAM) are
// untouched — this caps the headline spell tick only.
function capTickSpan(h){
  if(!h||!(h.lines>1)||!(h.tick>0))return h
  const maxTick=Math.max(0,(h.recovery-h.delay)/(h.lines-1))
  return h.tick>maxTick?{...h,tick:maxTick}:h
}
export function nativeSpell(s,slot){return capTickSpan(nativeSpellRaw(s,slot))}
function nativeSpellRaw(s,slot){
  // Skill-numbers rework: the v36.9 hierarchy clamp no longer rescales
  // spells — the Rate % formula in rawNativeSpell IS the damage rule now
  // (hierarchyFactor remains exported for legacy tests/reference only).
  const h=rawNativeSpell(s,slot)
  // Pen Ah's native solver profile predates the playable arsenal.
  return s.id===1?h:fixedCooldown(s,h)
}
function rawNativeSpell(s,slot){
  const id=s.id,h=heroes[id],r=rank(s,slot),basic=slot===6,move=basic?null:techniques[id][slot]
  const cap=skillLevelCap(s,slot),points=Math.min(cap,profile(s).learned[slot]||0),bonus=spBonus(points),step=move?.stat&&id!==2?Math.min(2,Math.max(0,r-1)):Math.max(0,r-1)
  const stats=values(s),baseInterval=baseCastInterval(id,slot)
  const recovery=recoveryInterval(baseInterval,attackSpeed(s,stats))
  const skillLv=r?1+points:0
  // v56.39: slot 8 is the Lv400 capstone (F) — a universal module in each
  // class's skill-numbers file (Base 300 / Rate 1.50). Stage rows carry
  // lines + the rectangular range (rangeH/rangeV); Mastery (the rank)
  // never touches the % — SP does, through the same house formula.
  if(slot===8){
    const mod=skillModule(id,8),row=numbersStageRow(id,8,Math.max(1,r))||{lines:5,rangeH:500,rangeV:350,range:500}
    const percent=((mod?.base??300)+((skillLv||1)-1)*(mod?.rate??1.5))*classMultiplier(id)
    const lines=row.lines??5
    return {cdr:stats.cdr,slot,rank:r,points,skillLv,cap,bonus,type:'AOE',name:mod?.name??'Capstone',move:null,icon:h.icon,
      note:'Lv. 400 capstone: plant a 20-second zone where you stand. Every enemy inside the area takes '+lines+' lines each second for 20 ticks, whatever platform or lane it is on. Mastery (Lv. 400/440/480/520/560) adds lines and range; SP raises the % per line.',
      mp:mod?.mp??32,baseInterval:1,recovery:1,lines,targets:99,range:row.rangeH??row.range??500,rangeH:row.rangeH??500,rangeV:row.rangeV??350,
      power:percent*lines,percent,weights:Array.from({length:lines},()=>1),weightSum:lines,cooldown:60,delay:0,tick:0}
  }
  const info={cdr:stats.cdr,slot,rank:r,points,skillLv,cap,bonus,type:types[slot],name:id===4?dreamName(s.level,slot):basic?basics[id]:move.name,
    move,icon:h.icon,note:id===4?dreamNotes[slot]:basic?h.basic:move.note,mp:[7,9,14,15,18,32,0][slot],baseInterval,recovery}
  if(move?.stat){
    const value=move.base+move.step*step,duration=Math.round((12+Math.min(step,2)*2)*(1+bonus)*10)/10
    const cooldown=Math.round([0,0,0,24,28][slot]*(1-stats.cdr/100)*100)/100
    // v58.09 (xxRome, via Edit game mechanics chat): Ah Pen's A carries
    // a real damage module (skill-numbers/ahpen.js "3": per-line Base
    // 1500 / Rate 7.5, lines 2) for its summons — the surface exposes
    // percent/power/lines so the skills window's damage-per-line field
    // and the follower controller both read the module, and summon
    // damage scales with A's own SP (the v50.45 x20-of-Z anchoring is
    // superseded). Every other buff keeps power 0 / lines 1.
    const aDmg=(id===0&&slot===3)?(()=>{const mod=skillModule(0,3),pct=((mod?.base??1500)+((skillLv||1)-1)*(mod?.rate??7.5))*classMultiplier(0),lns=numbersStageRow(0,3,Math.max(1,r))?.lines??2;return {percent:pct,lines:lns,power:pct*lns}})():null
    // v38.30 (Pengu pack): Cold Cold / Hehe Cold use the five-rung
    // tier ladders in pengu-config (A +29/33/37/41/45, S 45/49/53/57/61;
    // both 12/13/14/15/16s), not the generic rank ladder capped at rung 3.
    const penguBuff=id===6&&(slot===3||slot===4)?(slot===3?PENGU_A_TABLE[tierOf(s.level)]:PENGU_S_TABLE[tierOf(s.level)]):null
    const penguValue=penguBuff?(slot===3?penguBuff.pct:penguBuff.dr):value
    const penguDuration=penguBuff?Math.round(penguBuff.dur*(1+bonus)*10)/10:duration
    return {...info,...(id===3&&slot===3&&r?{name:'Double Time '+['I','II','III'][step]}:{}),value,duration,cooldown,delay:.1,note:'+'+value+'% '+buffLabels[move.stat]+' for '+compact(duration)+'s.'+(id===3&&slot===3?' Multiplies the total pre-buff speed multiplier by '+(1+prestoSpeedPct()/100).toFixed(2)+', capped at +300%.':'')+(['regen','mana'].includes(move.stat)?' Recovery is applied every 3s.':'')+(id===4&&slot===3?' Also restores '+(value/2)+'% max MP per second; excess HP healing feeds Rested.':''),range:148,lines:1,targets:0,power:0,
    ...(penguBuff?{value:penguValue,duration:penguDuration,note:slot===3?`+${penguValue}% damage for ${compact(penguDuration)}s. Every third successful Z, X or V builder hit grants +1 Momentum.`:`${penguValue}% damage reduction and 75% less knockback for ${compact(penguDuration)}s.`}:{}),
    // v38.17 (Penman pack §1.1): A/S durations follow the tier ladder
    // (12/14/16/18/20 s at tiers III-VII), not the SP-rank ladder.
    ...(id===4&&(slot===3||slot===4)?{duration:Math.round((PENMAN_BUFF_DURATION[tierOf(s.level)-1]||12)*(1+bonus)*10)/10}:{}),
    // v38.20 (Penman pack §7/§8): A regen and S guard follow the tier
    // ladder too — A 4/5/6/7/8 %/s, S 50/57/64/71/78 % at tiers III-VII
    // (the generic rank ladder caps both at rank 3).
    ...(id===4&&slot===3?{value:4+(tierOf(s.level)-3)}:{}),
    ...(id===4&&slot===4?{value:50+7*(tierOf(s.level)-3)}:{}),
    // Pendy ladder cleanup: S values and A/S durations follow the
    // tier ladder too — S guard 38/47/56/65/74%, durations 12/14/16/18/20 s
    // at tiers III-VII (the generic rank ladder caps both at rank 3 / Lv50).
    // S evasion (+5/8/11/14/17 pp) is applied by the Pendy controller from
    // the same tier rung. A speed is NOT laddered any more: Dance of
    // Spring rebalance (Balancing, xxRome 2026-12-22, LOCAL ONLY) — flat
    // +30% attack speed at every tier, percent stored in
    // skill-numbers/pendy.js (A module buff.base), applied as a x1.30
    // multiplier on the cast clock (see buffValue / springSpeed).
    ...(id===5&&slot===3?{value:skillModule(5,3).buff.base,duration:Math.round(([0,0,12,14,16,18,20][tierOf(s.level)-1]||12)*(1+bonus)*10)/10,note:'+'+skillModule(5,3).buff.base+'% attack speed for '+compact(Math.round(([0,0,12,14,16,18,20][tierOf(s.level)-1]||12)*(1+bonus)*10)/10)+'s. While active, Flow gains are doubled.'}:{}),
    ...(id===5&&slot===4?{value:38+9*Math.max(0,tierOf(s.level)-3),duration:Math.round(([0,0,12,14,16,18,20][tierOf(s.level)-1]||12)*(1+bonus)*10)/10,note:'Gain '+(38+9*Math.max(0,tierOf(s.level)-3))+'% guard and '+(5+3*Math.max(0,tierOf(s.level)-3))+' percentage points of evasion for '+compact(Math.round(([0,0,12,14,16,18,20][tierOf(s.level)-1]||12)*(1+bonus)*10)/10)+'s.'}:{}),
    // v37.12 (Ah Pen pack §7/§8): A summons xxRome (30s); S is the
    // gold empowerment (30s). Pack base values, still scaled by
    // the repo's SP duration bonus and CDR like every other buff.
    // v52.03: both cooldowns are the buff standard 30s (were 35/40).
    ...(id===0&&slot===3?{name:'Kuji Help',duration:Math.round(30*(1+bonus)*10)/10,cooldown:Math.round(30*(1-stats.cdr/100)*100)/100,note:'Summon xxRome for 30s: he follows Ah Pen and smacks enemies with a gaming keyboard (Baygon spray from tier V). While he is here: 25% faster attacks, 15% shorter recovery.',percent:aDmg.percent,lines:aDmg.lines,power:aDmg.power}:{}),
    ...(id===0&&slot===4?{name:'Hehe Bananas',duration:Math.round(30*(1+bonus)*10)/10,cooldown:Math.round(30*(1-stats.cdr/100)*100)/100,note:'Golden empowerment for 30s: Z, V and X deal 15% more damage with 25% larger bananas, and Z targets one extra enemy.'}:{})}
  }
  // Skill-numbers rework (xxRome, 2026-12-22, LOCAL ONLY): lines, targets,
  // range, interval and the delay/tick fractions come from the class's
  // numbers file (dist/js/skill-numbers/) at the current stage row; the
  // per-line % is (Base % + (Skill Lv - 1) x Rate %) x class multiplier,
  // where Skill Lv is the in-game Skill Lv (1 on unlock + SP points
  // spent) and Base % is the 40% base offset stored per module in the
  // numbers files (Balancing, xxRome 2026-12-23). This replaces
  // the solver interpolation (originalBudget/balancedBudgets/hierBudget)
  // and the SP spBonus damage curve for damaging skills; spBonus still
  // scales buff durations above. The old solver functions remain below
  // only as legacy exports (hierarchyFactor / skillTable reference).
  const nRow=numbersStageRow(id,slot,r)||{lines:1,targets:1,range:0,cooldown:0}
  // The RAW spell's lines/targets/range are the numbers file's raw*
  // values (the pre-rework generic spell values); the stage row's
  // lines/targets/range are the final dispatched spell's, which the
  // dispatch layers (arsenal / revisedSkill / pengySkill / pinkypenSkill)
  // re-derive from their own tables in the numbers files, as before.
  const lines=nRow.rawLines??nRow.lines,targets=nRow.rawTargets??nRow.targets,interval=nRow.rawCooldown??nRow.cooldown
  const mod=skillModule(id,slot)
  // A locked slot has no Skill Lv (info.skillLv = 0); its spell preview
  // is computed at the Skill Lv it will have on unlock, 1.
  // v52.07 (xxRome, via Skills Edit chat): a stage row may carry its own
  // fitted base/rate (the rebalance's per-tier values); rows without them
  // fall back to the module base/rate exactly as before.
  const rowBase=nRow.base??mod?.base,rowRate=nRow.rate??mod?.rate
  const newPercent=(rowRate!=null)?((rowBase??0)+((skillLv||1)-1)*rowRate)*classMultiplier(id):0
  const budget=newPercent*lines,area=slot===5
  const range=nRow.rawRange??nRow.range
  const cooldown=basic?recovery:slot===2||area?Math.round(interval*(1-stats.cdr/100)*100)/100:0
  const weights=Array.from({length:lines},(_,i)=>(1+i*(move?.ramp||0))*(i===lines-1?(move?.final||1):1))
  const weightSum=weights.reduce((a,b)=>a+b,0)
  // v52.03: delay is the stage row's absolute standard delay for the
  // slot (the pre-v52.03 rawDelayFrac x recovery wind-up is retired;
  // rawDelayFrac stays in the rows as the raw profile's record). Tick
  // still comes from rawTickFrac x recovery, so line spacing keeps
  // scaling with attack speed. Dispatch layers (arsenal, revisedSkill,
  // pengySkill, pinkypenSkill, Ah Pen's absolute schedules) override
  // delay/tick for the final spell() exactly as they did pre-rework.
  const delay=nRow.delay??recovery*(nRow.rawDelayFrac??windFraction(id,slot,move))
  const tick=recovery*(nRow.rawTickFrac??0)
  if(id===2&&slot===0&&r){const t=pursuitTier(s.level),duration=pursuitDuration(t,recovery),base=pursuitDuration(t,baseInterval);return {...info,name:'Very Fast '+ROMAN.concat('VI')[PURSUIT_TIERS.indexOf(t)],note:'Dash through enemies and return to the starting point. Higher tiers split hits between the outward and return passes.',lines:t.lines,targets:t.targets,range:t.range,power:budget,percent:budget/t.lines,weights:Array(t.lines).fill(1),weightSum:t.lines,baseInterval:base,recovery:duration,cooldown:0,delay:.2,tick:(duration*.89-.2)/Math.max(1,t.lines-1)}}
  if(id===2&&slot===1&&r){const t=chaosTier(s.level),f=chaosSpeedFactor(s),stageCap=chaosStageCap(s.level),comboSteps=t.lines.map((lines,i)=>{const total=budget*POWER[i]*(1+t.index*.12),scale=Math.min(1,stageCap/Math.max(1,total));return {step:i+1,lines,targets:1,range:t.range,percent:total*scale/lines,baseDelay:LOCKS[i],recovery:LOCKS[i]*f,delay:.25,tick:SPACING[i]*f}});return {...info,name:'ByeBye Void '+t.roman,note:'Four-stage execution chain against one locked enemy; hold V to repeat. Resets after 1.2s. 14 MP per stage.',mp:14,combo:{...t,steps:4,targets:1},comboSteps,lines:t.lines[0],targets:1,range:t.range,power:budget,percent:comboSteps[0].percent,baseInterval:LOCKS[0],recovery:LOCKS[0]*f,cooldown:0,delay:.25,tick:SPACING[0]*f,weights:Array(t.lines[0]).fill(1),weightSum:t.lines[0]}}
  if(id===2&&r&&(slot===2||slot===5)){const t=areaTier(s.level,slot),weights=slot===2?Array(t.lines).fill(1):areaWeights(slot,t.lines),weightSum=weights.reduce((a,b)=>a+b,0),hitTimes=areaTimes(slot,t);return {...info,name:slot===2?'Hehe Big Bang '+ROMAN[t.i+2]:'Everything ByeBye '+ROMAN[t.i+3],note:slot===2?'Void stars rain on a rectangle centred on you, in every direction, while you keep fighting — you never leave your spot. Auto-casts while you attack. 8s cooldown.':'A singularity tears open, drags enemies to its core while tick lines land, then collapses — survivors are Void Marked for 6s, taking +20% from all your strikes.',lines:t.lines,targets:t.targets,range:slot===2?t.height:t.range,power:budget,percent:budget/t.lines,weights,weightSum,baseInterval:t.lock+.012,recovery:t.lock+.012,cooldown:slot===2?8:40,delay:slot===2?.35:.5,tick:(hitTimes.at(-1)-hitTimes[0])/(t.lines-1),hitTimes}} // v52.03: cooldown literals converge to the standard (ulti 40s; were 1.5 / 45); v57.00: MT2 cooldown is 8s and its range is the standard range (MT_AREA height column), not the rectangle width
  // v37.10 (Ah Pen pack §3): X is the BananaRain cloud rain — one
  // damage dive per rain column (lines = columns by tier), cycling over
  // up to 6 targets. The cast's total power stays the MT1 budget (the
  // v36.9 hierarchy factors read this slot's total to cap the basic, so
  // inflating it would leak into BananaPew's budget); the dives split
  // it equally and carry the stun.
  if(id===0&&slot===0&&r){const t=tierOf(s.level),cols=[4,4,5,6,7,8,9][t-1],power=budget;return {...info,name:'BananaRain '+ROMAN[t-1],note:'Raise a golden cloud that rains bananas over a wide field. Each dive stuns for 1.2s (0.6s on bosses).',lines:cols,targets:[3,3,4,6,6,6,6][t-1],range:900,power,percent:power/cols,weights:Array(cols).fill(1),weightSum:cols,cooldown:0,delay:.2,tick:0}} // targets keeps the baseline 3->6 growth (the kit cycles dives over up to 6 field targets at every tier)
  // v37.11 (Ah Pen pack §6): B is the Laundry Cyclone — 3 wash ticks over
  // the pull cap for its tier, 4.0s cooldown from cast start.
  if(id===0&&slot===2&&r){const t=tierOf(s.level),bl=[5,5,5,6,7,8,9][t-1];return {...info,name:'Wash Hehe '+ROMAN[t-1],note:'Deploy a washing machine that vacuums enemies into the drum and washes them — every mob inside takes the full lines at once. Auto-casts while you attack. 8s cooldown.',lines:bl,targets:[5,5,5,7,9,11,13][t-1],range:[450,450,450,520,590,660,730][t-1],power:budget,percent:budget/bl,weights:Array(bl).fill(1),weightSum:bl,cooldown:8,delay:.35,tick:0}} // v57.00: B joins the universal MT2 standard (lines/targets/range ladder, 8s CD, auto-cast); the wash tick times (0.87/1.04/1.21) stay kit behaviour, beyond any cast clock
  // v37.13 (Ah Pen pack §9): D is the Bedroom Barrage.
  // v52.03: cooldown is the ulti standard 40s (was the pack's 30s).
  if(id===0&&slot===5&&r){const t=tierOf(s.level);return {...info,name:'Bananana ByeBye '+ROMAN[t-1],note:'The whole family barrages the field with bedroom items from a giant bed, then Ah Pen’s own giant banana crashes down: heavy damage and a 1.8s stun (0.9s on bosses). 40s cooldown.',lines,targets,range,power:budget,percent:budget/lines,weights,weightSum,cooldown:40,delay:.5,tick:0}}
  if(id===3&&SCOOP_SKILLS[slot]){
    const info2={...info,name:acousticName(s.level,slot),note:SCOOP_SKILLS[slot].desc,lines,targets,range,power:budget,percent:budget/lines,weights,weightSum,cooldown,tick,delay}
    if(basic){const comboSteps=acousticBasicSteps(s.level,info2);return {...info2,combo:{steps:comboSteps.length,range},comboSteps}}
    return info2
  }
  if(id===4){
    const factors=comboFactors(s.level,slot),cd=slot===2?8:cooldown; // v57.00: B cooldown is the MT2 standard 8s flat (was 4s at v52.03)
    // v38.17 (Penman pack §1.1/§6/§9): B is waves (2-6 by tier, not a
    // combo); D's line count follows the tier ladder (4/6/8/10).
    const penTier=tierOf(s.level);
    const penLines=slot===2?lines:slot===5?(PENMAN_D_LINES[penTier]??lines):lines; // v57.00: B lines are the standard ladder from the numbers rows (PENMAN_B_WAVES retired)
    const result={...info,lines:penLines,targets,range,power:budget,percent:budget/Math.max(1,penLines),weights,weightSum,cooldown:cd,tick,delay};
    if(slot===5)return {...result,delay:.5,tick:4.5/Math.max(1,result.lines-1)}; // v52.04 (ulti band): D cast is the band-clamped 5.0, delay .5; tick spans delay->cast end (4.5s over the lines; was 1s at the v52.03 1.5 cast). The epic show stays decoupled from the lock (runs to 6.0s at realm 3 — flagged)
    if(factors){const comboSteps=factors.map((factor,i)=>{const n=slot===6?1:slot===0?(PENMAN_X_ROSTER[i]??lines):slot===1?i+1:basic?Math.min(12,lines+i):lines;const tf=slot===6&&i===factors.length-1?1.25:1;return {step:i+1,lines:n,targets,range,percent:budget*factor/n,...(!basic?{minPercent:budget*factor*Math.min(...weights)/weightSum,maxPercent:budget*factor*Math.max(...weights)/weightSum}:{}),baseDelay:baseInterval*tf,recovery:recovery*tf,delay:delay*tf,tick:tick*tf}});return {...result,combo:{steps:factors.length,range},comboSteps}} // v52.07: factor is DAMAGE-only now (Z's final-press 1.25 lives in comboFactors); step timing keeps the tf term only, exactly as when every factor was 1
    return result;
  }
  const combo=id===2&&basic?basicEvolution(s.level):null
  // Legacy budget/clock fields are the approved preview's reference inputs,
  // not a claim about a single combo step. UI and actual Z use combo metadata.
  const comboSteps=combo?Array.from({length:combo.steps},(_,i)=>{
    const c=BASIC_COMBO_CONFIGS[i+1];return {step:i+1,lines:c.lines,percent:budget*c.linePower,range:combo.range*c.reach,targets:combo.targets,baseDelay:comboTiming(i+1,.45).recovery,...comboTiming(i+1,recovery)}
  }):null
  return {...info,lines,targets,range,rawRange:nRow.rawRange??range,power:budget,percent:budget/lines,weights,weightSum,cooldown,tick,delay,...(combo?{combo,comboSteps}:{})}
}
// Pengy retains the underlying native budget and rank calculations.
function dispatchSpell(s,slot,stage=0,raw=false){
  const h=raw?rawNativeSpell(s,slot):nativeSpell(s,slot);
  if(slot===8)return h // v56.39: the capstone is universal — no class adapter transforms it
  if(s.id===1)return arsenal(h,s.level,stage)
  if(s.id===0){
    const haste=s.boosts[0]>0?.85:1,gold=s.boosts[1]>0
    if(slot===3||slot===4)return {...h,value:15,note:(slot===3?'xxRome fights beside you. While active: 25% faster attacks, 15% shorter recovery':'15% more projectile damage, 25% larger projectiles and one extra basic or MT1 target')+' for '+h.duration+'s.',recovery:h.recovery*haste}
    if(slot===6){
      const steps=[.45,.45,.45,.5625].slice(0,s.level>=20?4:s.level>=10?3:2).map((baseDelay,j,arr)=>{ // v52.03: standard Z press clock, final step x1.25
        // v50.37 (xxRome Rule 1, display side): the kit's Z impact lands
        // as 2 stacked lines per step (3 at stage 4) — the window shows
        // exactly that instead of the numbers-file 5 lines the kit never
        // used. v52.07: the old [.85,1,1,1.5] stage factors are retired —
        // every press pays the flat basic budget and the FINAL press of
        // the chain pays x1.25, per the rebalance framework.
        const power=h.power*(j===arr.length-1?1.25:1)*(gold?1.15:1),stepLines=[2,2,2,3][j]
        const recovery=Math.max(.12,baseDelay*h.recovery/h.baseInterval*haste)
        return {...h,step:j+1,power,lines:stepLines,percent:power/stepLines,targets:[1,2,3,5][j]+Number(gold),baseDelay,baseInterval:baseDelay,recovery,cooldown:recovery,delay:0,tick:0}
      })
      return {...(steps[stage]||steps[0]),comboSteps:steps,combo:{steps:steps.length,range:h.range}}
    }
    const recovery=Math.max(.12,h.recovery*haste),power=h.power*(gold?1.15:1) // v52.03: D recovery is the standard cast clock (the 1.45s floor is retired)
    const tick=slot===1?recovery/h.lines:slot===5?2.23/(h.lines-1):slot===2?.65/(h.lines-1):h.tick // v52.03: B tick span rescaled to the 1.00s cast (delay .35 + span .65)
    const delay=slot===1?.25:slot===5?.5:slot===2?.35:h.delay // v52.03: standard slot delays (were .07/.98/1.546)
    return {...h,delay,tick,power,percent:power/h.lines,recovery,targets:h.targets+Number(slot===0&&gold)}
  }
  if(s.id===5||s.id===6)return revisedSkill(h,s,stage);if(s.id===8)return pinkypenSkill(h,s,stage,slot===1?nativeSpell({...s,sharedBuild:{...s.sharedBuild,learned:{...profile(s).learned,5:skillLevelCap(s,5)}}},5):null,slot===2?kitSpeedFactor(s,2):1);if(s.id!==7)return h;
  const out=pengySkill(h,s.level,stage);
  if(slot===6){const steps=Array.from({length:pengyStages(s.level)},(_,i)=>{const a=pengySkill(h,s.level,i),d=Z_STEPS[i];return {...a,step:i+1,baseDelay:a.baseInterval,lines:d.lines,targets:d.cap,range:d.range,power:a.percent*d.lines}});return {...out,combo:{steps:steps.length,range:out.range},comboSteps:steps}}
  return out;
}
// Stage rows own fixed cooldowns. Always derive from the unmodified row,
// even when a class adapter has already transformed the native spell.
function fixedCooldown(s,h){
  if(!h.rank||h.slot===6)return h
  const seconds=numbersStageRow(s.id,h.slot,h.rank)?.cooldown
  if(!(seconds>0))return h
  return {...h,cooldown:Math.round(seconds*(100-h.cdr))/100}
}
export function spell(s,slot,stage=0){
  const h=capTickSpan(fixedCooldown(s,dispatchSpell(s,slot,stage)))
  return {...h,name:skillTitle(h.name,s.level,s.level>=unlock(slot))}
}
// Kujipen has five buff strengths. Other native buffs cap at three.
export function buffValue(s,stat){
  if(s.id===0||s.id===1||s.id===7)return 0;
  for(let i=0;i<2;i++){
    if(s.boosts[i]<=0)continue
    const move=techniques[s.id][i+3]
    if(move.stat===stat){
      // v38.20 (Penman pack §7/§8): the live buff values follow the
      // tier ladder, matching spell() — A regen 4-8 %/s, S guard
      // 50-78 % at tiers III-VII (rank ladder would cap at 6 / 64).
      if(s.id===4&&stat==='regen')return 4+(tierOf(s.level)-3)
      if(s.id===4&&stat==='guard')return 50+7*(tierOf(s.level)-3)
      // v38.30 (Pengu pack): live Cold Cold / Hehe Cold values follow
      // the same tier ladders as spell(), not the rank-3 cap.
      if(s.id===6){const penguLive=stat==='power'?PENGU_A_TABLE[tierOf(s.level)]?.pct:stat==='guard'?PENGU_S_TABLE[tierOf(s.level)]?.dr:null;if(penguLive!=null)return penguLive}
      // Pendy ladder cleanup: live Hehe Missed values follow the tier
      // ladder, matching spell() — S guard 38-74% at tiers III-VII.
      // Spin Fast rebalance (Balancing, xxRome 2026-12-22, LOCAL
      // ONLY): flat +30% attack speed at every tier as a MULTIPLIER
      // (x1.30 on the cast clock), percent stored in
      // skill-numbers/pendy.js (A module buff.base). buffValue feeds
      // the ADDITIVE attackSpeed() total, so return the pp-equivalent
      // of x1.30 against the unbuffed speed stat: with total S and
      // contribution C = pct*(1+S/100), 1+(S+C)/100 = (1+pct/100)(1+S/100).
      if(s.id===5&&stat==='speed'){const pct=skillModule(5,3).buff.base;return pct+pct*values(s).speed/100}
      if(s.id===5&&stat==='guard')return 38+9*Math.max(0,tierOf(s.level)-3)
      const r=Math.min(s.id===2?5:3,rank(s,i+3))
      return move.base+move.step*(r-1)
    }
  }
  return 0
}
// Scoopen Double Time rebalance (xxRome, 2026-12-22): while buff-1 is active,
// Double Time multiplies Scoopen's total pre-buff speed multiplier
// (1 + speed/100) by 1 + pct/100 — a flat +% attack speed, nothing more.
// The pct is the single source of the effect and lives in the A module of
// dist/js/skill-numbers/scoopen.js (buff.base, currently 30). The generic
// buffValue('speed') path is NOT used for Scoopen while Double Time is active,
// so the effect can never double-apply.
function prestoSpeedPct(){return skillModule(3,3)?.buff?.base??30}
export const attackSpeed=(s,stats)=>{
  if(s.id===3&&s.boosts[0]>0){const pct=prestoSpeedPct();return Math.min(300,stats.speed+pct*(100+stats.speed)/100)}
  return Math.min(300,stats.speed+buffValue(s,'speed'))
}
// v36.9: ByeBye Void's stage locks/spacing scale with attack speed like
// every other skill's recovery/tick. Factor is the speed-adjusted recovery
// over the raw base interval for Kujipen's ST clock, floored at 0.45.
export const chaosSpeedFactor=s=>{const base=baseCastInterval(2,1);return Math.max(.45,Math.min(1,recoveryInterval(base,attackSpeed(s,values(s)))/base))}
// Same factor for any class/slot clock — used to keep Pinkypen's reported
// Big Chess schedule in step with her attack-speed-scaled controller.
export const kitSpeedFactor=(s,slot)=>{const base=baseCastInterval(s.id,slot);return Math.max(.45,Math.min(1,recoveryInterval(base,attackSpeed(s,values(s)))/base))}
// The Lv150 reference table reflects final (hierarchy-factored) powers, so
// it agrees with the spells players actually cast.
const tableSave=id=>({id,level:150,boosts:[0,0],power:0,vitality:0,sharedBuild:{stats:[0,0,0,0,0],learned:{}},profiles:heroes.map(()=>({kit:[]})),gear:[]})
export const skillTable=heroes.map((_,id)=>attackSlots.map(slot=>{
  const sv=tableSave(id);sv.sharedBuild={stats:[0,0,0,0,0],learned:{[slot]:150}}
  const sp=nativeSpell(sv,slot)
  return [sp.percent,sp.lines,sp.targets,baseCastInterval(id,slot)]
}))

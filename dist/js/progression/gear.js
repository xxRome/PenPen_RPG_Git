import {SHOP_CAP} from './dungeon-numbers.js'
import {compact} from '../core/numbers.js'
// v41.00: every equipment number lives in gear-numbers.js (one file per
// system); the names below are re-exports so existing importers keep
// working, but the literals exist only in that file.
import {QUALITY_BUDGETS as budgets,POTENTIAL_TIERS as potentialTiers,POTENTIAL_VALUES as potentials,
  POTENTIAL_ADVANCES as advances,STAR_TIERS as starTiers,STAR_PITY as starPityTiers,SCROLL_STRENGTHS,SCROLL_POINTS,STAR_CAP,
  POTENTIAL_TIER_GATES,ENHANCE_MIN_GAIN,STAR_FLAT_PER_STAR,weaponBaseAttack,BAGS,bagByLevel,BAG_POTENTIAL_VALUES,
  POTENTIAL_REROLL_COSTS,TARGETED_REROLL_MULTIPLIERS,targetedRerollCost} from './gear-numbers.js'
export {budgets,potentialTiers,potentials,advances,starTiers,starPityTiers,BAGS,BAG_POTENTIAL_VALUES,
  POTENTIAL_REROLL_COSTS,TARGETED_REROLL_MULTIPLIERS,targetedRerollCost}

// v43.11: 'Bag' is the eighth slot — the airport-exclusive mobility +
// farming equip type (T3 pack §5). It is appended, never inserted, so
// every existing slot index, kit position and save key is unchanged.
export const slots=['Weapon','Top','Bottom','Hat','Gloves','Shoes','Belt','Bag']
export const BAG_SLOT=7
export const qualities=['Common','Uncommon','Rare','Epic','Legendary','Mythic']
export const labels={attack:'Attack',hp:'Max HP',mp:'Max MP',defense:'Defense',evasion:'Evasion',
  crit:'Critical rate',critDamage:'Critical damage',speed:'Attack speed',cdr:'Cooldown reduction',hpRegen:'HP regen',mpRegen:'MP regen',
  // v43.11: Bag stat keys (base stats and Bag Potential lines).
  moveSpeed:'Movement speed',jump:'Jump',dropRate:'Item drop rate',tunaGain:'Tuna obtained',xpGain:'EXP obtained',
  hpFlat:'Max HP',attackFlat:'Attack',hpRegenFlat:'HP regen',allStats:'All stats'}
export const core=['hp','mp','defense','attack','evasion']
export const secondary=['crit','critDamage','speed','cdr','hpRegen','mpRegen']
const PERCENT_KEYS=['moveSpeed','jump','dropRate','tunaGain','xpGain']
export const unit=k=>PERCENT_KEYS.includes(k)?'%':k==='hpRegenFlat'?'/s':['hpFlat','attackFlat','allStats'].includes(k)?'':core.includes(k)||k==='speed'||k==='cdr'?'%':k.endsWith('Regen')?'% max / 5s':' pp'
export const levels=[1,10,20,30,40,50,60,80,100,120,140,150,160,180,200]
export const bracket=level=>level<200?levels.filter(l=>l<=level).at(-1):20*Math.floor(level/20)
const sets=['Kampong','Orchard','Waterway','Skyline','Riverside','Festival','Sunrise','Harbour','Marina','Midnight','Dawn','Celestial']
export const attackKey=()=> 'attack'
export function itemName(o){
  // v43.11: bags carry their pack names, not set names.
  if(o.slot===BAG_SLOT)return bagByLevel(o.level)?.name??'Bag'
  const i=levels.indexOf(o.level)
  return (sets[i]||'Eternal')+' '+(o.slot===0?'Weapon':['','Jacket','Shorts','Cap','Gloves','Shoes','Belt'][o.slot])
}
// v56.02 (xxRome, Loadout chat): one icon per equipment TYPE — the
// weapon slot's icon is the banana + avocado pair ('weapon'), replacing
// the old w8 crystal that every weapon used to show.
export const artKey=o=>o.slot===BAG_SLOT?(bagByLevel(o.level)?.icon??'bag'):o.slot?slots[o.slot].toLowerCase():'weapon'
export const maxPoints=o=>Math.min(SCROLL_POINTS.cap,SCROLL_POINTS.base+Math.floor(o.level/SCROLL_POINTS.perLevels))
export const maxStars=o=>STAR_CAP.base+Math.floor(o.level*STAR_CAP.per/STAR_CAP.levels)
export const available=o=>Math.max(0,maxPoints(o)-o.spent-o.failed)
// Monotone reference income (regular-equivalent Tuna/min); estimates, not live income.
const incomeAnchors=[[1,114],[12,1196],[32,4452],[50,4452],[80,11375],[106,26076],[120,27565],[150,53360]]
export function referenceIncome(level){
  if(level>=150)return 53360*(level/150)**2
  const i=incomeAnchors.findIndex(([l])=>l>=level)
  if(i<=0)return incomeAnchors[0][1]
  const [a,x]=incomeAnchors[i-1],[b,y]=incomeAnchors[i]
  return x+(y-x)*(level-a)/(b-a)
}
const tunaFor=(o,seconds)=>Math.max(1,Math.round(referenceIncome(o.level)*seconds/60))
export const price=o=>o.slot===BAG_SLOT?(bagByLevel(o.level)?.price??1):Math.max(1,Math.round(referenceIncome(o.level)*(o.slot?12:21)/60*budgets[o.quality]))
// v56.24: ONE sell rate for the whole game — gear's sellPrice below
// and supplySellPrice (progression/supplies.js) both read this
// constant, so the 35% can never drift between the two sell paths.
export const SELL_RATE=.35
export const sellPrice=o=>Math.floor(price(o)*SELL_RATE)
export function template(slot,owner,level,quality=0){
  // Keep the historical argument position for callers and old saves.
  return {slot,owner:null,level,quality,templateId:[slot,'all',level,quality].join('-')}
}
export function createGear(s,t){
  const item={...template(t.slot,t.owner,t.level,t.quality),id:++s.serial,spent:0,failed:0,scrollTouched:false,scrollBps:{},stars:0,starPity:0,potential:-1,lines:[],pity:0,pending:null}
  s.gear.push(item)
  return item
}
export const eligible=(s,o)=>!!o&&s.level>=o.level
// v56.02 (xxRome, Loadout chat): the starter weapon is the lowest-serial
// Lv1 weapon in the bag — the starter set is created before anything
// else a save can own, so it always carries the smallest weapon serial.
export const starterWeapon=s=>(Array.isArray(s?.gear)?s.gear:[]).filter(o=>o.slot===0&&o.level===1).sort((a,b)=>a.id-b.id)[0]??null
export const references=(s,o)=>s.profiles.flatMap((p,i)=>p.kit[o.slot]===o.id?[i]:[])
export const findGear=(s,id)=>s.gear.find(o=>o.id===id)
export function baseStats(o){
  // v43.11: a bag's base stats are the pack §5 table verbatim for its
  // level — no quality budget or growth scale (bags are fixed shop
  // items, bought at Common quality; scrolls/stars still enhance
  // against these bases through the normal components below).
  if(o.slot===BAG_SLOT){
    const b=bagByLevel(o.level)
    // v58.05 authorized 2027-01-02 (xxRome): no 'jump' key — bags
    // grant no Jump base stat any more, so stat('jump',0) reads 0
    // flat for every bag (legacy Jump LINES are a separate path,
    // kept readable in BAG_POTENTIAL_VALUES / restoreGear below).
    if(b)return {attack:b.attack,hp:b.hp,moveSpeed:b.moveSpeed,dropRate:b.dropRate,tunaGain:b.tunaGain}
  }
  const l=o.level,scale=budgets[o.quality]*(1+.055*(l-1)+.0009*(l-1)**2)
  const base=[{[attackKey(o.owner)]:5},{defense:3,hp:8},{defense:2,hp:5,mp:4},{defense:2,hp:4,mp:6},{defense:2,evasion:1},{defense:1,evasion:3},{defense:2,hp:6,mp:5}][o.slot]
  // Clean-numbers rescale (v41.00 spec §2): the WEAPON's base Attack is
  // (10 + item level) x quality budget (gear-numbers.js) — it does not
  // ride the shared growth scale. Every other slot/stat keeps the
  // existing baseStats scale, and scroll/star percentages are taken
  // against this base as before.
  return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,o.slot===0&&k==='attack'?weaponBaseAttack(l,o.quality):Math.max(1,Math.round(v*scale))]))
}
// All enhancement percentages are additive against original rarity-adjusted base.
// Store scrolls in integer basis points. Scroll and star gains are separate
// components, each rounded by the shared enhancement floor below.
export function starPercent(n){
  let total=0,previous=0
  for(const [end,percent] of starTiers){total+=Math.max(0,Math.min(n,end)-previous)*percent;previous=end;if(n<=end)break}
  return total
}
const scrollBasis=(o,k)=>o.scrollBps?.[k]||0
// Enhancement floor (v41.00 spec §7, generalising the v38.33 Attack rule):
// scroll/star gains for EVERY stat round UP (ceil) with a minimum of
// ENHANCE_MIN_GAIN whenever the percentage is above 0 — no enhancement
// can grant +0. Examples: 3% of 30 = 0.9 -> 1; 10% of 35 = 3.5 -> 4.
export const enhanceBonus=(base,bps)=>bps>0?Math.max(ENHANCE_MIN_GAIN,Math.ceil(base*bps/10000)):0
// Back-compat name (the rule was Attack-only in v38.33-v40; same function).
export const enhanceAttackBonus=enhanceBonus
export const scrollBonus=o=>Object.fromEntries(Object.entries(baseStats(o)).map(([k,v])=>[k,enhanceBonus(v,scrollBasis(o,k))]))
// v56.06 (xxRome): stars grant the % gain PLUS a flat +STAR_FLAT_PER_STAR
// per star per stat (0 stars = 0: both terms are 0). Scrolls above keep
// enhanceBonus alone — the flat term is stars-only.
export const starBonus=(o,n=o.stars)=>Object.fromEntries(Object.entries(baseStats(o)).map(([k,v])=>[k,enhanceBonus(v,starPercent(n)*100)+n*STAR_FLAT_PER_STAR]))
function add(to,key,value){to[key]=(to[key]||0)+value}
// v43.11: the Potential value of one line on one item — bags read
// their own value table (gear-numbers.js BAG_POTENTIAL_VALUES) before
// falling back to the shared table (a bag's 'crit'/'attack' lines use
// the bag values; shared-table keys a bag somehow holds stay readable).
export const potentialValueOf=(o,k)=>o.slot===BAG_SLOT?(BAG_POTENTIAL_VALUES[k]?.[o.potential]??potentials[k]?.[o.potential]??0):(potentials[k]?.[o.potential]??0)
export function itemStats(o){
  const flat=baseStats(o),lines={}
  for(const source of [scrollBonus(o),starBonus(o)])for(const [k,v] of Object.entries(source))add(flat,k,v)
  for(const k of o.lines)add(lines,k,potentialValueOf(o,k))
  return {flat,lines}
}
// Flat bonuses and potential percentages have different units. Keep both
// in the breakdown so the display never adds unlike quantities.
export function statBreakdown(o){
  const base=baseStats(o),scrolled=scrollBonus(o),starred=starBonus(o),{flat,lines}=itemStats(o)
  return [...new Set([...Object.keys(flat),...Object.keys(lines)])].map(key=>({key,
    total:flat[key]||0,base:base[key]||0,scrolled:scrolled[key]||0,starred:starred[key]||0,potential:lines[key]||0}))
    .filter(r=>r.total||r.potential)
}
export const quickSellProtected=(s,o)=>!o||references(s,o).length>0||!!o.scrollTouched||o.spent>0||o.failed>0||
  Object.values(o.scrollBps||{}).some(Boolean)||o.stars>0||o.potential>=0||!!o.pending
export function quickSellQuote(s,filters){
  if(!filters)return null
  const {type,rarity,min,max}=filters
  if(!(type==='all'||Number.isInteger(type)&&!!slots[type])||
     !(rarity==='all'||Number.isInteger(rarity)&&!!qualities[rarity])||
     !Number.isSafeInteger(min)||min<1||!Number.isSafeInteger(max)||max<min)return null
  const matching=s.gear.filter(o=>(type==='all'||o.slot===type)&&(rarity==='all'||o.quality===rarity)&&o.level>=min&&o.level<=max)
  const items=matching.filter(o=>!quickSellProtected(s,o))
  return {ids:items.map(o=>o.id),count:items.length,total:items.reduce((n,o)=>n+sellPrice(o),0),protected:matching.length-items.length}
}
export function kitStats(s){
  const flat={},lines={}
  for(const id of s.profiles[s.id].kit){
    if(!id)continue
    const o=findGear(s,id)
    if(!eligible(s,o))continue
    const stats=itemStats(o)
    for(const [k,v] of Object.entries(stats.flat))add(flat,k,v)
    for(const [k,v] of Object.entries(stats.lines))add(lines,k,v)
  }
  return {flat,lines}
}
// v38.33 (xxRome formula): the Attack build-up split values() needs —
// flat = every equipped item's flat Attack (base + scroll + star), weapon =
// the weapon item's flat Attack subtotal alone (base + scroll + star),
// pct = the kit's Attack % Potential lines summed.
export function attackDetail(s){
  let flat=0,weapon=0,pct=0
  for(const id of s.profiles[s.id].kit){
    if(!id)continue
    const o=findGear(s,id)
    if(!eligible(s,o))continue
    const stats=itemStats(o)
    flat+=stats.flat.attack||0
    if(o.slot===0)weapon+=stats.flat.attack||0
    pct+=stats.lines.attack||0
  }
  return {flat,weapon,pct}
}
// Attack % Potential multiplies TOTAL WEAPON ATTACK only (weapon base +
// scroll Attack + star Attack) — never character or armour Attack.
export const weaponPotentialBonus=(weaponFlat,pct)=>weaponFlat*pct/100
export const strengths=['Minor','Major','Superior']
export const grades=['Risky','Standard','Guaranteed']
export const scrollKeys=o=>Object.keys(baseStats(o))
export function scrollQuote(o,key,strength,grade){
  if(!scrollKeys(o).includes(key)||!Number.isInteger(strength)||!Number.isInteger(grade)||!grades[grade]||!strengths[strength])return null
  const percent=SCROLL_STRENGTHS[strength],bps=percent*100,base=baseStats(o)[key]
  // v41.00: every stat's quoted scroll gain is the scroll component's own
  // ceil/min-+1 delta (stars are a separate additive component).
  const amount=enhanceBonus(base,scrollBasis(o,key)+bps)-enhanceBonus(base,scrollBasis(o,key))
  return {key,percent,bps,amount,points:1,
    cost:tunaFor(o,(16/2.2)*(strength+1)/3*[.35,1,2.2][grade]),chance:[.3,.6,1][grade]}
}
export const recoveryCost=o=>tunaFor(o,6)
// v56.36: the hard-pity threshold for attempting star `next` (1-based),
// read from the STAR_PITY table derived in gear-numbers.js.
export const starPityThreshold=next=>starPityTiers.find(([end])=>next<=end)[1]
export function starQuote(o){
  const next=o.stars+1, [,percent,chance]=starTiers.find(([end])=>next<=end)
  // Up to 15 stars, expected cost per success is 6/12/24 seconds of reference income.
  // Beyond 15, attempt prices rise as odds fall, creating an endgame currency sink.
  const seconds=next<=5?6*chance:next<=10?12*chance:next<=15?24*chance:next<=20?12:next<=25?16:next<=30?20:24+(next-31)*.5
  return {chance,percent,cost:tunaFor(o,seconds),pity:starPityThreshold(next)}
}
export const maxPotential=o=>POTENTIAL_TIER_GATES.find(([min])=>o.level>=min)?.[1]??0
export const potentialCost=(o,action)=>action==='reveal'?1:action==='tier'?[2,3,5][o.potential]:POTENTIAL_REROLL_COSTS[o.potential]
// v56.37 (xxRome): targeted reroll quote — validate 1-3 picked stats
// against the item's eligible pool at its CURRENT tier (the same pool
// roll() draws from) and price them via gear-numbers.js. The picks are
// panel state passed in as args; nothing is persisted. Fails closed
// (null, no charge) on an unrevealed item, an open pending roll, an
// out-of-pool pick, or a bag Attack % double pick (the max-1-per-roll
// cap applies to the picks too).
export function targetedRerollQuote(o,picks){
  if(!o||o.potential<0||o.pending||!Array.isArray(picks)||picks.length<1||picks.length>3)return null
  const eligible=new Set(pool(o))
  if(!eligible.size||picks.some(k=>!eligible.has(k)))return null
  if(o.slot===BAG_SLOT&&picks.filter(k=>k==='attack').length>1)return null
  const cost=targetedRerollCost(o.potential,o.level,picks.length)
  return cost?{picks:[...picks],cost}:null
}
export function pool(o,t=o.potential){
  if(!potentialTiers[t])return []
  // v43.11: the Bag pool (pack §5) — signature lines heavy, standard
  // lines light, the Attack % line rare. Damage % / Boss Damage %
  // have no weight and no bag values: they can never roll on a bag.
  if(o.slot===BAG_SLOT){
    // v58.05 authorized 2027-01-02 (xxRome): 'jump' weight REMOVED —
    // a fresh bag roll can never produce a Jump line again. Jump
    // lines already on bags survive as Legacy lines (restoreGear).
    const weight={dropRate:30,tunaGain:30,xpGain:20,moveSpeed:20,hpFlat:25,
      attackFlat:10,crit:10,hpRegenFlat:8,allStats:8,attack:3}
    return Object.keys(weight).flatMap(k=>Array(BAG_POTENTIAL_VALUES[k]?.[t]?weight[k]:0).fill(k))
  }
  const weights=[
    {[attackKey(o.owner)]:5,critDamage:2,speed:2},
    // v58.05 authorized 2027-01-02 (xxRome): Top gains tunaGain
    // (Tuna Obtained, weight 2, values in POTENTIAL_VALUES) and
    // critDamage (Crit Damage, weight 2, existing 3/5/8/12pp).
    {hp:4,mp:2,defense:3,hpRegen:2,mpRegen:2,tunaGain:2,critDamage:2},
    {hp:2,mp:2,defense:3,evasion:2,crit:3,hpRegen:2,mpRegen:2},
    {hp:4,defense:3,evasion:2,crit:3,cdr:1},
    {critDamage:30,crit:30,speed:25,attack:15},
    {evasion:35,speed:25,cdr:20,defense:20},
    // v58.05 authorized 2027-01-02 (xxRome): Belt gains cdr
    // (Cooldown Reduction, weight 20 — same as Shoes) and attack
    // (Attack %, weight 15 — same as Gloves).
    {hp:30,mp:20,defense:30,hpRegen:10,mpRegen:10,cdr:20,attack:15}
  ]
  const weight=weights[o.slot]
  return Object.keys(weight).flatMap(k=>Array(potentials[k][t]?weight[k]:0).fill(k))
}
function roll(o,rng,guaranteed=[]){
  const options=pool(o)
  // v56.37: a targeted reroll seeds the lines with the player's
  // guaranteed picks (already validated by targetedRerollQuote); the
  // remaining slots draw from the pool exactly as a normal roll.
  const lines=[...guaranteed]
  while(lines.length<3)lines.push(options[Math.floor(rng()*options.length)])
  // v43.11 (pack §5): the bag Attack % line is capped at ONE per roll —
  // extra copies are re-drawn from the non-Attack pool.
  if(o.slot===BAG_SLOT){
    const rest=options.filter(k=>k!=='attack')
    let seen=false
    for(let i=0;i<lines.length;i++){
      if(lines[i]!=='attack')continue
      if(seen)lines[i]=rest[Math.floor(rng()*rest.length)]
      seen=true
    }
  }
  return lines
}
export function shop(s){
  const l=Math.min(SHOP_CAP,bracket(s.level))
  // v43.11: bags never appear in the town gear shops — they are sold
  // only at Travel PenPen in Changi Airport T3 (bagShop below).
  return [...new Set([l,1])].flatMap(level=>slots.map((_,slot)=>template(slot,null,level))).filter(t=>t.slot!==BAG_SLOT)
}
// v43.11: the Travel PenPen stock — exactly the four pack bags.
export const bagShop=()=>BAGS.map(b=>template(BAG_SLOT,null,b.level,0))
// v56.27 (xxRome, airport shop cleanup): the three airport Craft
// PenPens (PEN Heritage / ICN Traditional Craft / HND Sweets) stock
// Level 300 gear — the shop cap (SHOP_CAP), standard templates at
// standard prices (source chat proposal), the same at all three.
// Bags stay Travel-only, and Lv300+ gear stays dungeon-only: the
// craft stock is pinned at exactly 300, never the player's bracket.
export const craftShop=()=>slots.map((_,slot)=>template(slot,null,SHOP_CAP,0)).filter(t=>t.slot!==BAG_SLOT)
export const sellsGear=(vendor,t)=>!!t&&(vendor==='bags'?t.slot===BAG_SLOT:vendor==='craft'?t.slot!==BAG_SLOT:vendor==='weapon'?t.slot===0:vendor==='clothing'&&(t.slot>0&&t.slot!==BAG_SLOT))
// One paid action per transaction. Return null for a rejected action.
export function operate(s,action,id,args=[],rng=Math.random,vendor=null){
  const kit=s.profiles[s.id].kit
  if(action==='buy'){
    const t=(vendor==='bags'?bagShop():vendor==='craft'?craftShop():shop(s))[id]
    if(!Number.isInteger(id)||!sellsGear(vendor,t)||s.tuna<price(t))return null
    s.tuna-=price(t)
    const item=createGear(s,t)
    return {item,message:'Bought '+itemName(item)}
  }
  if(action==='quickSell'){
    const [filters,expected]=args,quote=quickSellQuote(s,filters)
    // Recompute at execution, fail closed on stale/forged previews. All or nothing.
    if(!quote?.count||!expected||!Array.isArray(expected.ids)||quote.total!==expected.total||
       quote.ids.length!==expected.ids.length||quote.ids.some((id,i)=>id!==expected.ids[i]))return null
    const ids=new Set(quote.ids)
    s.gear=s.gear.filter(o=>!ids.has(o.id));s.tuna+=quote.total
    return {message:'Sold '+quote.count+' item'+(quote.count===1?'':'s')+' for '+compact(quote.total)+' Tuna'}
  }
  const o=findGear(s,id)
  if(!o)return null
  const result=message=>({item:o,message})
  if(action==='equip'&&eligible(s,o)){
    const removing=kit[o.slot]===id
    // v38.10: universal loadouts — every slot is shared like the weapon:
    // one kit entry, mirrored into all profiles.
    for(const p of s.profiles)p.kit[o.slot]=removing?null:id
    return result((removing?'Unequipped ':'Equipped ')+itemName(o)+' for all PenPens')
  }
  if(action==='sell'&&!references(s,o).length&&!o.pending){
    s.tuna+=sellPrice(o);s.gear.splice(s.gear.indexOf(o),1)
    return {message:'Sold for '+compact(sellPrice(o))+' Tuna'}
  }
  if(action==='scroll'){
    const q=scrollQuote(o,...args)
    if(!q||q.points>available(o)||s.tuna<q.cost)return null
    s.tuna-=q.cost
    o.scrollTouched=true
    if(rng()<q.chance){
      o.spent+=q.points
      add(o.scrollBps,q.key,q.bps)
      return result('Success · +'+q.percent+'% base '+labels[q.key]+' ('+compact(q.amount)+' stat)')
    }
    o.failed+=q.points
    return result('Failed · '+q.points+' recoverable points')
  }
  if(action==='recover'&&o.failed>0&&s.tuna>=recoveryCost(o)){
    s.tuna-=recoveryCost(o);o.failed--
    return result('Recovered 1 Scroll Point')
  }
  if(action==='star'&&!available(o)&&o.stars<maxStars(o)){
    const q=starQuote(o)
    if(s.tuna<q.cost)return null
    s.tuna-=q.cost
    // v56.36 (xxRome): hard pity, tracked on o.starPity (separate from
    // the Potential o.pity). Every paid attempt counts; the attempt
    // that reaches the threshold succeeds WITHOUT rolling, and any
    // success — rolled or pitied — resets the count to 0.
    const pitied=++o.starPity>=q.pity
    if(!pitied&&rng()>=q.chance)return result('Failed · All stars retained · Pity '+o.starPity+' of '+q.pity)
    o.starPity=0;o.stars++
    return result('Success · '+o.stars+' stars'+(pitied&&q.chance<1?' · Pity guarantee':''))
  }
  if(o.pending){
    if(!['keep','accept'].includes(action))return null
    if(action==='accept')o.lines=o.pending
    o.pending=null
    return result('Potential saved')
  }
  if(s.pien<1)return null
  if(action==='reveal'&&o.potential===-1){
    s.pien--;o.potential=0;o.lines=roll(o,rng)
    return result('Rare Potential revealed')
  }
  if(action==='tier'&&advances[o.potential]&&o.potential<maxPotential(o)&&s.pien>=potentialCost(o,'tier')){
    const [rate,pity]=advances[o.potential]
    s.pien-=potentialCost(o,'tier')
    if(++o.pity<pity&&rng()>=rate)return result('Tier unchanged · '+o.pity+' of '+pity+' attempts')
    o.pity=0;o.potential++;o.lines=roll(o,rng)
    return result('Advanced to '+potentialTiers[o.potential])
  }
  if(action==='reroll'&&o.potential>=0&&s.pien>=potentialCost(o,'reroll')){
    s.pien-=potentialCost(o,'reroll');o.pending=roll(o,rng)
    return result('Choose one complete set')
  }
  // v56.37: targeted reroll — same pending keep/take flow as a normal
  // reroll, tier and o.pity untouched. The quote re-validates the
  // picks here (never trust panel state); any failure returns null
  // BEFORE any Pien moves. An open pending roll already returned null
  // above, so a targeted roll can never stack on one.
  if(action==='targeted'&&o.potential>=0){
    const q=targetedRerollQuote(o,args[0])
    if(!q||s.pien<q.cost)return null
    s.pien-=q.cost;o.pending=roll(o,rng,q.picks)
    return result('Choose one complete set')
  }
  return null
}
const count=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>0?Math.min(v,max):0
export function restoreGear(s,legacy){
  const source=s.gear,modern=s.gearBalanceVersion===1
  s.gearBalanceVersion=1
  s.gear=[];s.serial=count(s.serial)
  s.tuna=count(legacy?s.coins??s.tuna:s.tuna);delete s.coins
  s.pien=count(s.pien)
  s.pienPity=count(s.pienPity)
  if(legacy||!Array.isArray(source)){
    const armor=[1,2,3].map(slot=>createGear(s,template(slot,null,1)).id)
    // v56.02 (xxRome, Loadout chat): the starter weapon is special —
    // a Lv1 MYTHIC (quality 5), not Common. Armour stays Common.
    const weapon=createGear(s,template(0,null,1,5)).id
    s.profiles.forEach(p=>{p.kit=[weapon,...armor,...Array(slots.length-4).fill(null)]})
    s.sharedWeaponVersion=1
    s.accessorySlotsVersion=1
    s.universalLoadoutVersion=1
    s.starterMythicVersion=1
    return
  }
  const registry=new Map()
  for(const raw of source){
    if(!raw||!count(raw.id)||registry.has(raw.id)||!Number.isInteger(raw.slot)||!slots[raw.slot]||
       !count(raw.level)||raw.level>s.level||!Number.isInteger(raw.quality)||!qualities[raw.quality])continue
    const o={...template(raw.slot,raw.owner,raw.level,raw.quality),id:raw.id}
    // Grandfather already paid slots/stars above the new limit, but do not
    // allow further investment until the new cap permits it.
    const oldPoints=5+2*Math.floor(o.level/20),limit=Math.max(oldPoints,maxPoints(o))
    o.spent=count(raw.spent,limit);o.failed=count(raw.failed,limit-o.spent)
    o.scrollBps={}
    o.scrollTouched=raw.scrollTouched===true||o.spent>0||o.failed>0||Object.values(raw.bonus||{}).some(Boolean)||Object.values(raw.scrollBps||{}).some(Boolean)
    const attackLine=k=>k==='physical'||k==='magicAttack'?'attack':k
    const lines=Array.isArray(raw.lines)?raw.lines.map(attackLine):raw.lines
    const pending=Array.isArray(raw.pending)?raw.pending.map(attackLine):raw.pending
    if(modern){
      let remaining=o.spent*600
      for(const k of scrollKeys(o)){
        const n=count(raw.scrollBps?.[k],remaining)
        if(n)o.scrollBps[k]=n
        remaining-=n
      }
    }else if(o.spent){
      // Historical saves record only aggregate flat gains, not individual
      // scroll strengths. Estimate equivalent strength from weighted average;
      // redirect non-native legacy scrolls to the item's first native stat.
      const keys=scrollKeys(o),weights={},oldScale=1+Math.floor(o.level/20)
      for(const [rawKey,value] of Object.entries(raw.bonus||{})){
        const k=attackLine(rawKey)
        if(!core.includes(k)||!Number.isSafeInteger(value)||value<=0)continue
        add(weights,keys.includes(k)?k:keys[0],value/(oldScale*({hp:5,mp:4}[k]||1)))
      }
      const total=Object.values(weights).reduce((a,b)=>a+b,0),avg=total/o.spent
      if(total){
        const per=avg<=5?200+(Math.max(2,avg)-2)*200/3:400+(Math.min(9,avg)-5)*50
        let remaining=Math.round(o.spent*per),weightLeft=total
        for(const [k,w] of Object.entries(weights)){
          const n=Math.min(remaining,Math.round(remaining*w/weightLeft));if(n)o.scrollBps[k]=n
          remaining-=n;weightLeft-=w
        }
      }
    }
    o.stars=count(raw.stars,Math.max(maxStars(o),oldPoints-2))
    o.potential=Number.isInteger(raw.potential)&&potentialTiers[raw.potential]?raw.potential:-1
    const options=pool(o)
    // Hat MP and MP regen are legacy-only: keep already acquired and paid
    // pending rolls on reload, but never generate them in the new pool.
    const legacyHat=k=>o.slot===3&&(k==='mp'||k==='mpRegen'&&o.potential>=1)
    // v58.05 authorized 2027-01-02 (xxRome): Bag Jump is legacy-only
    // the same way — a bag that already rolled Jump lines keeps them
    // (value retained via BAG_POTENTIAL_VALUES.jump, never
    // rerollable: pool() no longer contains 'jump' for bags), instead
    // of valid() invalidating the item's whole potential on load.
    const legacyBagJump=k=>o.slot===BAG_SLOT&&k==='jump'
    const valid=lines=>Array.isArray(lines)&&lines.length===3&&lines.every(k=>options.includes(k)||legacyHat(k)||legacyBagJump(k))
    if(!valid(lines))o.potential=-1
    o.lines=o.potential>=0?[...lines]:[]
    o.pending=o.potential>=0&&valid(pending)?[...pending]:null
    o.pity=advances[o.potential]?count(raw.pity,advances[o.potential][1]-1):0
    // v56.36: star pity restores capped at (next star's threshold - 1);
    // old saves without the field default to 0, no migration. An item
    // already at (or grandfathered above) its star cap holds no count.
    o.starPity=o.stars<maxStars(o)?count(raw.starPity,starPityThreshold(o.stars+1)-1):0
    registry.set(o.id,o);s.gear.push(o);s.serial=Math.max(s.serial,o.id)
  }
  s.profiles.forEach((p,i)=>{
    const kit=p.kit
    p.kit=slots.map((_,slot)=>{
      const o=registry.get(kit?.[slot])
      return o?.slot===slot?o.id:null
    })
  })
  // v38.10: universal loadouts (xxRome's call) — the selected PenPen's
  // whole kit is the shared kit, mirrored to every profile (this was
  // weapon-only before). Other previously equipped items remain in
  // inventory, with upgrades intact.
  const sharedKit=s.profiles[s.id]?.kit??[]
  for(const p of s.profiles)p.kit=slots.map((_,slot)=>sharedKit[slot]??null)
  s.sharedWeaponVersion=1
  s.accessorySlotsVersion=1
  s.universalLoadoutVersion=1
  // v56.02 (xxRome, Loadout chat): existing saves get the Mythic
  // starter too — ONE-TIME migration (marker-guarded): the starter
  // weapon (lowest-serial Lv1 weapon) becomes quality 5 (Mythic).
  // Only its quality changes: scrolls, stars, potential and every
  // other field are preserved. If the starter was sold, the oldest
  // remaining Lv1 weapon is upgraded instead (accepted edge, spec'd
  // in the Loadout chat); no Lv1 weapon means no change.
  if(s.starterMythicVersion!==1){
    s.starterMythicVersion=1
    const w=starterWeapon(s)
    if(w&&w.quality!==5){w.quality=5;w.templateId=[w.slot,'all',w.level,5].join('-')}
  }
}

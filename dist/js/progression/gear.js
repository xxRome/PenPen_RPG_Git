import {compact} from '../core/numbers.js'

export const slots=['Weapon','Top','Bottom','Hat','Gloves','Shoes','Belt']
export const qualities=['Common','Uncommon','Rare','Epic','Legendary','Mythic']
export const budgets=[1,1.1,1.2,1.35,1.5,1.7]
export const potentialTiers=['Rare','Epic','Unique','Legendary']
export const labels={attack:'Attack',hp:'Max HP',mp:'Max MP',defense:'Defense',evasion:'Evasion',
  crit:'Critical rate',critDamage:'Critical damage',speed:'Attack speed',cdr:'Cooldown reduction',hpRegen:'HP regen',mpRegen:'MP regen'}
export const core=['hp','mp','defense','attack','evasion']
export const secondary=['crit','critDamage','speed','cdr','hpRegen','mpRegen']
export const unit=k=>core.includes(k)||k==='speed'||k==='cdr'?'%':k.endsWith('Regen')?'% max / 5s':' pp'
export const potentials={
  attack:[3,5,7,9],hp:[4,6,9,12],mp:[4,6,9,12],
  defense:[4,6,9,12],evasion:[4,6,9,12],crit:[2,4,6,8],critDamage:[3,5,8,12],
  speed:[3,5,8,12],cdr:[2,4,6,8],hpRegen:[.25,.5,.75,1],mpRegen:[.25,.5,.75,1]
}
export const advances=[[.25,4],[.15,7],[.08,12]]
export const levels=[1,10,20,30,40,50,60,80,100,120,140,150,160,180,200]
export const bracket=level=>level<200?levels.filter(l=>l<=level).at(-1):20*Math.floor(level/20)
const sets=['Kampong','Orchard','Waterway','Skyline','Riverside','Festival','Sunrise','Harbour','Marina','Midnight','Dawn','Celestial']
export const attackKey=()=> 'attack'
export function itemName(o){
  const i=levels.indexOf(o.level)
  return (sets[i]||'Eternal')+' '+(o.slot===0?'Weapon':['','Jacket','Shorts','Cap','Gloves','Shoes','Belt'][o.slot])
}
export const artKey=o=>o.slot?slots[o.slot].toLowerCase():'w8'
export const maxPoints=o=>Math.min(10,5+Math.floor(o.level/30))
export const maxStars=o=>3+Math.floor(o.level*2/25)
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
export const price=o=>Math.max(1,Math.round(referenceIncome(o.level)*(o.slot?12:21)/60*budgets[o.quality]))
export const sellPrice=o=>Math.floor(price(o)*.35)
export function template(slot,owner,level,quality=0){
  // Keep the historical argument position for callers and old saves.
  return {slot,owner:null,level,quality,templateId:[slot,'all',level,quality].join('-')}
}
export function createGear(s,t){
  const item={...template(t.slot,t.owner,t.level,t.quality),id:++s.serial,spent:0,failed:0,scrollTouched:false,scrollBps:{},stars:0,potential:-1,lines:[],pity:0,pending:null}
  s.gear.push(item)
  return item
}
export const eligible=(s,o)=>!!o&&s.level>=o.level
export const references=(s,o)=>s.profiles.flatMap((p,i)=>p.kit[o.slot]===o.id?[i]:[])
export const findGear=(s,id)=>s.gear.find(o=>o.id===id)
export function baseStats(o){
  const l=o.level,scale=budgets[o.quality]*(1+.055*(l-1)+.0009*(l-1)**2)
  const base=[{[attackKey(o.owner)]:5},{defense:3,hp:8},{defense:2,hp:5,mp:4},{defense:2,hp:4,mp:6},{defense:2,evasion:1},{defense:1,evasion:3},{defense:2,hp:6,mp:5}][o.slot]
  // Attack simplification (xxRome, 2026-12-23): the WEAPON's base Attack is
  // 75 x item level x quality budget — it no longer rides the shared growth
  // scale. Every other slot/stat keeps the existing baseStats scale, and
  // scroll/star percentages are taken against this base as before.
  return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,o.slot===0&&k==='attack'?Math.max(1,Math.round(75*l*budgets[o.quality])):Math.max(1,Math.round(v*scale))]))
}
// All enhancement percentages are additive against original rarity-adjusted base.
// Store scrolls in integer basis points; round the combined bonus only once.
export const starTiers=Object.freeze([[3,1,1],[5,2,.8],[10,3,.6],[15,4,.4],[20,5,.2],[25,6,.1],[30,8,.05],[Infinity,10,.02]].map(Object.freeze))
export function starPercent(n){
  let total=0,previous=0
  for(const [end,percent] of starTiers){total+=Math.max(0,Math.min(n,end)-previous)*percent;previous=end;if(n<=end)break}
  return total
}
const scrollBasis=(o,k)=>o.scrollBps?.[k]||0
const roundedBonus=(base,bps)=>Math.round(base*bps/10000)
// v38.33 (xxRome formula): scroll/star ATTACK gains round UP (ceil) with a
// minimum of +1 — an enhancement can never give 0 Attack. Other stats keep
// the combined round-once rule. Examples: 3% of 30 = 0.9 -> 1; 10% of 35 =
// 3.5 -> 4.
export const enhanceAttackBonus=(base,bps)=>bps>0?Math.max(1,Math.ceil(base*bps/10000)):0
export const scrollBonus=o=>Object.fromEntries(Object.entries(baseStats(o)).map(([k,v])=>[k,k==='attack'?enhanceAttackBonus(v,scrollBasis(o,k)):roundedBonus(v,scrollBasis(o,k))]))
export const starBonus=(o,n=o.stars)=>Object.fromEntries(Object.entries(baseStats(o)).map(([k,v])=>[k,k==='attack'?enhanceAttackBonus(v,starPercent(n)*100):
  roundedBonus(v,scrollBasis(o,k)+starPercent(n)*100)-roundedBonus(v,scrollBasis(o,k))]))
function add(to,key,value){to[key]=(to[key]||0)+value}
export function itemStats(o){
  const flat=baseStats(o),lines={}
  for(const source of [scrollBonus(o),starBonus(o)])for(const [k,v] of Object.entries(source))add(flat,k,v)
  for(const k of o.lines)add(lines,k,potentials[k][o.potential])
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
  const percent=[2,4,6][strength],bps=percent*100,base=baseStats(o)[key]
  const before=scrollBasis(o,key)+starPercent(o.stars||0)*100
  // v38.33: an Attack scroll's quoted gain is the scroll component's own
  // ceil/min-+1 delta (stars are a separate additive component now).
  const amount=key==='attack'?enhanceAttackBonus(base,scrollBasis(o,key)+bps)-enhanceAttackBonus(base,scrollBasis(o,key)):roundedBonus(base,before+bps)-roundedBonus(base,before)
  return {key,percent,bps,amount,points:1,
    cost:tunaFor(o,(16/2.2)*(strength+1)/3*[.35,1,2.2][grade]),chance:[.3,.6,1][grade]}
}
export const recoveryCost=o=>tunaFor(o,6)
export function starQuote(o){
  const next=o.stars+1, [,percent,chance]=starTiers.find(([end])=>next<=end)
  // Up to 15 stars, expected cost per success is 6/12/24 seconds of reference income.
  // Beyond 15, attempt prices rise as odds fall, creating an endgame currency sink.
  const seconds=next<=5?6*chance:next<=10?12*chance:next<=15?24*chance:next<=20?12:next<=25?16:next<=30?20:24+(next-31)*.5
  return {chance,percent,cost:tunaFor(o,seconds)}
}
export const maxPotential=o=>o.level>=100?3:o.level>=60?2:o.level>=30?1:0
export const potentialCost=(o,action)=>action==='reveal'?1:action==='tier'?[2,3,5][o.potential]:[1,2,3,5][o.potential]
export function pool(o,t=o.potential){
  if(!potentialTiers[t])return []
  const weights=[
    {[attackKey(o.owner)]:5,critDamage:2,speed:2},
    {hp:4,mp:2,defense:3,hpRegen:2,mpRegen:2},
    {hp:2,mp:2,defense:3,evasion:2,crit:3,hpRegen:2,mpRegen:2},
    {hp:4,defense:3,evasion:2,crit:3,cdr:1},
    {critDamage:30,crit:30,speed:25,attack:15},
    {evasion:35,speed:25,cdr:20,defense:20},
    {hp:30,mp:20,defense:30,hpRegen:10,mpRegen:10}
  ]
  const weight=weights[o.slot]
  return Object.keys(weight).flatMap(k=>Array(potentials[k][t]?weight[k]:0).fill(k))
}
function roll(o,rng){
  const options=pool(o)
  return Array.from({length:3},()=>options[Math.floor(rng()*options.length)])
}
export function shop(s){
  const l=bracket(s.level)
  return [...new Set([l,1])].flatMap(level=>slots.map((_,slot)=>template(slot,null,level)))
}
export const sellsGear=(vendor,t)=>!!t&&(vendor==='weapon'?t.slot===0:vendor==='clothing'&&t.slot>0)
// One paid action per transaction. Return null for a rejected action.
export function operate(s,action,id,args=[],rng=Math.random,vendor=null){
  const kit=s.profiles[s.id].kit
  if(action==='buy'){
    const t=shop(s)[id]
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
    if(rng()>=q.chance)return result('Failed · All stars retained')
    o.stars++
    return result('Success · '+o.stars+' stars')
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
    const weapon=createGear(s,template(0,null,1)).id
    s.profiles.forEach(p=>{p.kit=[weapon,...armor,...Array(slots.length-4).fill(null)]})
    s.sharedWeaponVersion=1
    s.accessorySlotsVersion=1
    s.universalLoadoutVersion=1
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
    const valid=lines=>Array.isArray(lines)&&lines.length===3&&lines.every(k=>options.includes(k)||legacyHat(k))
    if(!valid(lines))o.potential=-1
    o.lines=o.potential>=0?[...lines]:[]
    o.pending=o.potential>=0&&valid(pending)?[...pending]:null
    o.pity=advances[o.potential]?count(raw.pity,advances[o.potential][1]-1):0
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
}

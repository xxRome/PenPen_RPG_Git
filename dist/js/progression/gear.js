import {compact} from '../core/numbers.js'
import {classes} from './classes.js'

export const slots=['Weapon','Top','Bottom','Hat']
export const qualities=['Common','Uncommon','Rare','Epic','Legendary','Mythic']
export const budgets=[1,1.1,1.2,1.35,1.5,1.7]
export const potentialTiers=['Rare','Epic','Unique','Legendary']
export const labels={attack:'Attack',hp:'Max HP',mp:'Max MP',defense:'Defense',evasion:'Evasion',
  crit:'Critical rate',critDamage:'Critical damage',speed:'Attack speed',cdr:'Cooldown reduction',hpRegen:'HP regen',mpRegen:'MP regen'}
export const core=['hp','mp','defense','attack','evasion']
export const secondary=['crit','critDamage','speed','cdr','hpRegen','mpRegen']
export const unit=k=>core.includes(k)||k==='speed'||k==='cdr'?'%':k.endsWith('Regen')?' / 5s':' pp'
export const potentials={
  attack:[3,6,9,12],hp:[4,7,10,15],mp:[4,7,10,15],
  defense:[4,7,10,15],evasion:[4,7,10,15],crit:[3,6,9,12],critDamage:[0,0,9,15],
  speed:[3,5,10,20],cdr:[3,6,9,12],hpRegen:[0,5,10,20],mpRegen:[0,5,10,20]
}
export const advances=[[.25,4],[.15,7],[.08,12]]
export const levels=[1,10,20,30,40,50,60,80,100,120,140,150,160,180,200]
export const bracket=level=>level<200?levels.filter(l=>l<=level).at(-1):20*Math.floor(level/20)
const bedding=['Small Pillow','Fluffy Cushion','Comfy Bolster','Memory Foam Pillow','Quilted Pillow','Enchanted Bolster','Dreamweaver Cushion','Heavenly Pillow','Royal Mattress','Celestial Bedding','Cloud Quilt','Eternal Bed of Dreams','Starlight Bolster','Moonlit Mattress','Ultimate Sleeping Sanctuary']
const sets=['Kampong','Orchard','Waterway','Skyline','Riverside','Festival','Sunrise','Harbour','Marina','Midnight','Dawn','Celestial']
export const attackKey=()=> 'attack'
export function itemName(o){
  const i=levels.indexOf(o.level)
  if(o.owner===4)return bedding[i]||'Celestial Duvet'
  return (sets[i]||'Eternal')+' '+(o.slot===0?classes[o.owner].weapon:['','Jacket','Shorts','Cap'][o.slot])
}
export const artKey=o=>o.slot?slots[o.slot].toLowerCase():'w'+o.owner
export const maxPoints=o=>5+2*Math.floor(o.level/20)
export const maxStars=o=>maxPoints(o)-2
export const available=o=>maxPoints(o)-o.spent-o.failed
export const price=o=>Math.round((38+o.level*4)*budgets[o.quality]*(o.slot?1:1.5))
export const sellPrice=o=>Math.floor(price(o)*.35)
export function template(slot,owner,level,quality=0){
  return {slot,owner:slot?null:owner,level,quality,templateId:[slot,slot?'all':owner,level,quality].join('-')}
}
export function createGear(s,t){
  const item={...template(t.slot,t.owner,t.level,t.quality),id:++s.serial,spent:0,failed:0,scrollTouched:false,bonus:{},stars:0,potential:-1,lines:[],pity:0,pending:null}
  s.gear.push(item)
  return item
}
export const eligible=(s,o)=>!!o&&s.level>=o.level
export const references=(s,o)=>s.profiles.flatMap((p,i)=>p.kit[o.slot]===o.id?[i]:[])
export const findGear=(s,id)=>s.gear.find(o=>o.id===id)
export function baseStats(o){
  const l=o.level,scale=budgets[o.quality]*(1+.055*(l-1)+.0009*(l-1)**2)
  const base=[{[attackKey(o.owner)]:5},{defense:3,hp:8},{defense:2,hp:5,mp:4},{defense:2,hp:4,mp:6}][o.slot]
  return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,Math.max(1,Math.round(v*scale))]))
}
// Each weapon star grants ceil(2% of base Attack), plus one for each
// preceding star. Armor retains the original cumulative 2% formula.
export const starBonus=(o,n=o.stars)=>Object.fromEntries(Object.entries(baseStats(o)).map(([k,v])=>[k,
  k==='attack'?n*Math.max(1,Math.ceil(v*.02))+n*(n-1)/2:Math.max(n,Math.ceil(v*n*.02))]))
function add(to,key,value){to[key]=(to[key]||0)+value}
export function itemStats(o){
  const flat=baseStats(o),lines={}
  for(const source of [o.bonus,starBonus(o)])for(const [k,v] of Object.entries(source))add(flat,k,v)
  for(const k of o.lines)add(lines,k,potentials[k][o.potential])
  return {flat,lines}
}
// Flat bonuses and potential percentages have different units. Keep both
// in the breakdown so the display never adds unlike quantities.
export function statBreakdown(o){
  const base=baseStats(o),scrolled=o.bonus,starred=starBonus(o),{flat,lines}=itemStats(o)
  return [...new Set([...Object.keys(flat),...Object.keys(lines)])].map(key=>({key,
    total:flat[key]||0,base:base[key]||0,scrolled:scrolled[key]||0,starred:starred[key]||0,potential:lines[key]||0}))
    .filter(r=>r.total||r.potential)
}
export const quickSellProtected=(s,o)=>!o||references(s,o).length>0||!!o.scrollTouched||o.spent>0||o.failed>0||
  Object.values(o.bonus||{}).some(Boolean)||o.stars>0||o.potential>=0||!!o.pending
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
export const strengths=['Minor','Major','Superior']
export const grades=['Risky','Standard','Guaranteed']
export const scrollKeys=o=>o.slot?['hp','mp','defense','evasion']:[attackKey(o.owner)]
export function scrollQuote(o,key,strength,grade){
  if(!scrollKeys(o).includes(key)||!Number.isInteger(strength)||!Number.isInteger(grade)||!grades[grade]||!strengths[strength])return null
  const scale=1+Math.floor(o.level/20)
  const amount=[2,5,9][strength]*scale*({hp:5,mp:4}[key]||1)
  return {key,amount,points:1,cost:[40,100,180][strength]*scale*[1,4,16][grade],chance:[.3,.6,1][grade]}
}
export const recoveryCost=o=>500*(1+Math.floor(o.level/20))
export function starQuote(o){
  const n=o.stars
  const chance=[1,.95,.90,.85,.80,.70,.60,.50,.45,.40][n]??(n<15?.30:n<20?.20:n<25?.10:.05)
  return {chance,cost:Math.round((50+o.level**1.5/2)*(1+n*.25)**2)}
}
export function pool(o,t=o.potential){
  if(!potentialTiers[t])return []
  const weights=[
    {[attackKey(o.owner)]:5,critDamage:2,speed:2},
    {hp:4,mp:2,defense:3,hpRegen:2,mpRegen:2},
    {hp:2,mp:2,defense:3,evasion:2,crit:3,hpRegen:2,mpRegen:2},
    {hp:4,defense:3,evasion:2,crit:3,cdr:1}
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
  return [...new Set([l,1])].flatMap(level=>slots.map((_,slot)=>template(slot,s.id,level)))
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
    kit[o.slot]=removing?null:id
    return result((removing?'Unequipped ':'Equipped ')+itemName(o))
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
      add(o.bonus,q.key,q.amount)
      return result('Success · +'+compact(q.amount)+' '+labels[q.key])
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
  if(action==='tier'&&advances[o.potential]){
    const [rate,pity]=advances[o.potential]
    s.pien--
    if(++o.pity<pity&&rng()>=rate)return result('Tier unchanged · '+o.pity+' of '+pity+' attempts')
    o.pity=0;o.potential++;o.lines=roll(o,rng)
    return result('Advanced to '+potentialTiers[o.potential])
  }
  if(action==='reroll'&&o.potential>=0){
    s.pien--;o.pending=roll(o,rng)
    return result('Choose one complete set')
  }
  return null
}
const count=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>0?Math.min(v,max):0
export function restoreGear(s,legacy){
  const source=s.gear
  s.gear=[];s.serial=count(s.serial)
  s.tuna=count(legacy?s.coins??s.tuna:s.tuna);delete s.coins
  s.pien=count(s.pien)
  s.pienPity=count(s.pienPity)
  if(legacy||!Array.isArray(source)){
    const armor=[1,2,3].map(slot=>createGear(s,template(slot,null,1)).id)
    s.profiles.forEach((p,id)=>{p.kit=[createGear(s,template(0,id,1)).id,...armor]})
    return
  }
  const registry=new Map()
  for(const raw of source){
    if(!raw||!count(raw.id)||registry.has(raw.id)||!Number.isInteger(raw.slot)||!slots[raw.slot]||
       !count(raw.level)||raw.level>s.level||!Number.isInteger(raw.quality)||!qualities[raw.quality]||
       (!raw.slot&&(!Number.isInteger(raw.owner)||!classes[raw.owner])))continue
    const o={...template(raw.slot,raw.owner,raw.level,raw.quality),id:raw.id}
    o.spent=count(raw.spent,maxPoints(o));o.failed=count(raw.failed,maxPoints(o)-o.spent)
    o.bonus={}
    o.scrollTouched=raw.scrollTouched===true||o.spent>0||o.failed>0||Object.values(raw.bonus||{}).some(Boolean)
    // Legacy weapons retain their original visual owner and stable identity.
    // Map both old attack keys to a single stat before validating enhancements.
    const attackLine=k=>k==='physical'||k==='magicAttack'?'attack':k
    const bonus={...raw.bonus,attack:(raw.bonus?.attack||0)+(raw.bonus?.physical||0)+(raw.bonus?.magicAttack||0)}
    const lines=Array.isArray(raw.lines)?raw.lines.map(attackLine):raw.lines
    const pending=Array.isArray(raw.pending)?raw.pending.map(attackLine):raw.pending
    for(const k of scrollKeys(o)){
      const value=count(bonus[k],o.spent*9*({hp:5,mp:4}[k]||1)*(1+Math.floor(o.level/20)))
      if(value)o.bonus[k]=value
    }
    o.stars=count(raw.stars,maxStars(o))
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
}

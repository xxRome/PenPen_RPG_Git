import {dungeons,hubs,countries} from '../world/international.js'
import {RULES,RANK,FIRST_XP,SIGNATURE_ATTACK,tunaReward,countryBags,FEATURED,grindBoxes,grindNextBox} from './dungeon-numbers.js'
import {createGear,template,BAG_SLOT,qualities} from './gear.js'
import {xpCost} from './xp.js'

// The progression chain. Grind (v49.17) is a mode outside it: it has
// a RULES row but is never part of difficulties, so signature charms,
// stamp completion and the difficulty loops never see it.
export const difficulties=['normal','hard','chaos']
export const modes=[...difficulties,'grind']
const ranks=['C','B','A','S']
export const byId=id=>dungeons.find(d=>d.id===id)
export function entryLock(level,records,d,key){
  if(!d||!modes.includes(key))return 'Unknown dungeon or mode'
  if(level<d.level)return 'Requires Lv. '+d.level
  if(!records[d.id]?.normal){
    if(d.previous&&!records[d.previous]?.normal)return 'Clear '+byId(d.previous).name+' on Normal'
    if(d.previousHub){
      const hub=hubs.find(h=>h.hub===d.previousHub)
      if(!hub.dungeons.every(v=>records[v.id]?.normal))return 'Clear all of '+hub.city+' on Normal'
    }
  }
  const prior=key==='grind'?'chaos':difficulties[difficulties.indexOf(key)-1]
  return prior&&!records[d.id]?.[prior]?'Clear '+prior+' first':''
}
export function clearRank(seconds,damage,key='normal'){
  const {par}=RULES[key]
  if(seconds<=par&&damage<RANK.maxDamage)return 'S'
  if(seconds<=par*RANK.aTime&&damage<RANK.aDamage)return 'A'
  return seconds>par*RANK.cTime?'C':'B'
}
export const firstXP=level=>xpCost(level)*FIRST_XP
export const signature=d=>d.name+' Charm'
// Each validated clear flag owns exactly one charm, including v46 clears.
// Loading or retrying a run cannot duplicate a charm or change legacy power.
export function signatureAttack(s){
  let total=0
  for(const record of Object.values(s.dungeonClears??{})){
    for(const key of difficulties)if(record[key]===true)total+=SIGNATURE_ATTACK
  }
  return total
}
export const daySG=(now=Date.now())=>new Date(Number(now)+8*3600000).toISOString().slice(0,10)
export function featured(now=Date.now()){
  const day=Math.floor(Date.parse(daySG(now))/86400000)
  return dungeons[day%dungeons.length]
}
export const stampComplete=(s,field,id,mode='normal')=>dungeons.filter(d=>d[field]===id).every(d=>s.dungeonClears[d.id]?.[mode])
function stamp(s){
  const prior=s.passport?.bags
  s.passport={
    hubs:Object.fromEntries(hubs.filter(d=>s.passport?.hubs?.[d.hub]===true||d.dungeons.some(v=>s.dungeonClears[v.id]?.normal)).map(d=>[d.hub,true])),
    countries:Object.fromEntries(countries.filter(c=>stampComplete(s,'country',c.id)).map(c=>[c.id,true]))
  }
  // v46 gave the country stamp before the optional Bag exchange. Backfill
  // an unclaimed Bag once. Selling an award must not trigger a new one.
  for(const bag of countryBags){
    if(!s.passport.countries[bag.country]||s.level<bag.level||!Array.isArray(s.gear))continue
    const owned=s.gear.some(item=>item.slot===BAG_SLOT&&item.level===bag.level)
    if(prior?.[bag.country]!==true&&!owned)createGear(s,template(BAG_SLOT,null,bag.level))
    s.passport.bags??={}
    s.passport.bags[bag.country]=true
  }
}
export function restoreDungeon(s){
  const grindInput=s.grindClears
  s.grindClears={}
  for(const {id} of dungeons){
    const n=grindInput?.[id]
    if(Number.isSafeInteger(n)&&n>0)s.grindClears[id]=n
  }
  const input=s.dungeonClears
  s.dungeonClears={}
  for(const {id} of dungeons){
    const r=input?.[id]
    if(r?.normal!==true)continue
    s.dungeonClears[id]={normal:true,hard:r.hard===true,chaos:r.hard===true&&r.chaos===true,
      bestRank:ranks.includes(r.bestRank)?r.bestRank:'B'}
  }
  const claims=s.featuredClaimed
  s.featuredClaimed={}
  for(const [day,id] of Object.entries(claims??{})){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!byId(id))continue
    const time=Date.parse(day)
    if(Number.isFinite(time)&&daySG(time)===day&&featured(time).id===id)s.featuredClaimed[day]=id
  }
  stamp(s)
}
function quality(weights,random){
  let roll=random()*weights.reduce((a,b)=>a+b,0)
  for(let i=0;i<weights.length;i++)if((roll-=weights[i])<0)return i
  return weights.length-1
}
function upgrade(key){
  if(key!=='chaos')return RULES[difficulties[difficulties.indexOf(key)+1]].weights
  const weights=[...RULES.chaos.weights]
  weights[weights.length-1]*=RANK.chaosTop
  return weights
}
export function packageFor(s,d,key,rank,random=Math.random,featuredBonus=false,chests=null){
  const rule=RULES[key]
  const gear=Array.from({length:(chests??rule.chests)+(featuredBonus?FEATURED.chests:0)},(_,i)=>{
    const odds=rank==='S'&&i===0?upgrade(key):rule.weights
    const rarity=quality(odds,random)+Number(key==='chaos'&&i===2)
    return createGear(s,template(Math.floor(random()*BAG_SLOT),null,d.level,Math.min(qualities.length-1,rarity)))
  })
  return {gear,tuna:tunaReward(d.level,rule),pien:rule.pien}
}
export function settle(g,now=Date.now()){
  const {run,s}=g
  if(!run||run.result)return
  // v56.19: the campaign kill handler plays the 'level' fanfare on a
  // boss kill; dungeon boss kills reach here instead and used to get
  // only save + facility results — silent. settle() is called ONLY
  // from dungeon boss kills (Grind + Normal/Hard/Chaos), so the
  // fanfare belongs here, at the kill moment, before the results.
  g.emit('level')
  const d=byId(run.id),key=g.runDifficulty
  if(key==='grind'){
    // v49.17 Grind clear: no rank, no featured bonus, no first-clear
    // chunk, no stamp/charm, and the progression record and bestRank
    // are never touched. EXP/Tuna were already paid per kill;
    // run.xp stays 0.
    // v56.20 (xxRome): the Grind chest count comes from the bonus-box
    // ladder on TOTAL run kills (GRIND_BOX_LADDER in dungeon-numbers),
    // replacing the flat 1 chest — each box rolls exactly like the old
    // Grind chest (Normal weights, same package path). The pien/tuna
    // parts of the package are unchanged. As written, a clear under
    // 200 total kills earns 0 boxes — no clear-guarantee.
    const boxes=grindBoxes(run.kills)
    const loot=packageFor(s,d,'normal','B',g.random,false,boxes)
    run.result={...loot,grind:true,first:false,rank:null,bonus:0,featuredBonus:false,
      kills:run.kills,boxes,nextBox:grindNextBox(run.kills),xpEarned:run.xpEarned||0,tunaEarned:run.tunaEarned||0}
    s.grindClears??={}
    s.grindClears[d.id]=(s.grindClears[d.id]||0)+1
    s.tuna+=loot.tuna;s.pien+=loot.pien
    s.total+=run.kills
    g.emit('save')
    g.emit('facility','results')
    return
  }
  const rank=clearRank(run.time,run.damage/run.maxHP,key)
  const r=s.dungeonClears[d.id]??={normal:false,hard:false,chaos:false,bestRank:'C'}
  const first=!r[key],day=daySG(now)
  const featuredBonus=featured(now).id===d.id&&!s.featuredClaimed[day]
  const loot=packageFor(s,d,key,rank,g.random,featuredBonus)
  if(featuredBonus)s.featuredClaimed[day]=d.id
  const bonus=first?firstXP(d.level):0
  // v49.17 (Tweak 1): the escrowed kill-EXP total rides the result so
  // the clear panel can show it — it was always paid, just invisible.
  run.result={...loot,first,rank,bonus,featuredBonus,xpKills:run.xp}
  r[key]=true
  if(ranks.indexOf(rank)>ranks.indexOf(r.bestRank))r.bestRank=rank
  if(first){
    const earned=s.passport.countries[d.country]
    stamp(s)
    g.recalculate()
    if(!earned&&s.passport.countries[d.country]){
      const bag=countryBags.find(b=>b.country===d.country)
      run.result.bag=bag.name
    }
  }
  s.tuna+=loot.tuna;s.pien+=loot.pien
  s.total+=run.kills
  g.xp(run.xp)
  if(bonus)g.xp(bonus,false)
  g.emit('save')
  g.emit('facility','results')
}

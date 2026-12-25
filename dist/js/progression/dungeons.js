import {dungeons,hubs,countries} from '../world/international.js'
import {RULES,RANK,FIRST_XP,tunaReward,countryBags} from './dungeon-numbers.js'
import {createGear,template,BAG_SLOT,qualities} from './gear.js'
import {xpCost} from './xp.js'

export const difficulties=Object.keys(RULES)
const ranks=['B','A','S']
export const byId=id=>dungeons.find(d=>d.id===id)
export function entryLock(level,records,d,key){
  if(!d||!difficulties.includes(key))return 'Unknown dungeon or mode'
  if(level<d.level)return 'Requires Lv. '+d.level
  if(d.previous&&!records[d.previous]?.normal)return 'Clear '+byId(d.previous).name+' on Normal'
  const prior=difficulties[difficulties.indexOf(key)-1]
  return prior&&!records[d.id]?.[prior]?'Clear '+prior+' first':''
}
export const clearRank=(seconds,damageRatio)=>Object.keys(RANK).find(rank=>{
  const [limit,damage]=RANK[rank]
  return seconds<=limit&&damageRatio<=damage
})??'B'
export const firstXP=level=>xpCost(level)*FIRST_XP
export const signature=d=>d.name+' Charm'
export const featured=(now=Date.now())=>dungeons[Math.floor(now/86400000)%dungeons.length]
export const stampComplete=(s,field,id)=>dungeons.filter(d=>d[field]===id).every(d=>s.dungeonClears[d.id]?.normal)
export function stamp(s){
  s.passport={
    hubs:Object.fromEntries(hubs.filter(d=>stampComplete(s,'hub',d.hub)).map(d=>[d.hub,true])),
    countries:Object.fromEntries(countries.filter(c=>stampComplete(s,'country',c.id)).map(c=>[c.id,true]))
  }
}
export function restoreDungeon(s){
  const input=s.dungeonClears
  s.dungeonClears={}
  for(const {id} of dungeons){
    const r=input?.[id]
    if(r?.normal!==true)continue
    s.dungeonClears[id]={normal:true,hard:r.hard===true,chaos:r.hard===true&&r.chaos===true,
      bestRank:ranks.includes(r.bestRank)?r.bestRank:'B'}
  }
  // Stamps and signature charms are derived from validated records.
  stamp(s)
}
function quality(weights,random){
  let roll=random()*100
  for(let i=0;i<weights.length;i++)if((roll-=weights[i])<0)return i
  return weights.length-1
}
export function packageFor(s,d,key,rank,random){
  const rule=RULES[key]
  const gear=Array.from({length:rule.chests},(_,i)=>{
    const rarity=quality(rule.weights,random)+(rank==='S'&&!i?1:0)
    return createGear(s,template(Math.floor(random()*BAG_SLOT),null,d.level,Math.min(qualities.length-1,rarity)))
  })
  return {gear,tuna:tunaReward(d.level,rule),pien:rule.pien}
}
export function settle(g){
  const {run,s}=g
  if(!run||run.result)return
  const d=byId(run.id),key=g.runDifficulty,rank=clearRank(run.time,run.damage/run.maxHP)
  const r=s.dungeonClears[d.id]??={normal:false,hard:false,chaos:false,bestRank:'B'}
  const first=!r[key]
  const loot=packageFor(s,d,key,rank,g.random)
  const bonus=first?firstXP(d.level):0
  run.result={...loot,first,rank,bonus}
  r[key]=true
  if(ranks.indexOf(rank)>ranks.indexOf(r.bestRank))r.bestRank=rank
  if(first)stamp(s)
  s.tuna+=loot.tuna;s.pien+=loot.pien
  s.total+=run.kills
  g.xp(run.xp)
  if(bonus)g.xp(bonus,false)
  g.emit('save')
  g.emit('facility','results')
}
export function exchangeBag(g){
  const s=g.s,b=countryBags.find(b=>b.country===g.zone.country)
  if(!b||g.node?.service!=='travel'||!s.passport.countries[b.country]||s.level<b.level||s.pien<b.cost)return false
  s.pien-=b.cost
  createGear(s,template(BAG_SLOT,null,b.level))
  g.emit('save');g.cue(b.name+' added to inventory')
  return true
}

import {bracket,createGear,itemName,template,qualities} from './gear.js'

// Each level adds one chance per thousand. Two expected drops' worth
// of unsuccessful rolls guarantees a Pien even when changing districts.
export const pityLimit=2000
const weight=level=>Math.min(100,Math.max(1,Math.floor(level)))
export const pienRate=level=>weight(level)/1000
export function rollPien(s,level,rng){
  s.pienPity+=weight(level)
  if(s.pienPity<pityLimit&&rng()>=pienRate(level))return false
  s.pienPity=0
  return true
}
export const lootTables={
  regular:{chance:.04,quality:0},elite:{chance:.18,quality:1},boss:{chance:1,quality:2}
}
export function reward(g,m){
  const s=g.s,rng=g.random
  const level=g.zone.level+7*(s.round-1)
  const tuna=(5+Math.floor(level*1.5))*(m.boss?20:m.elite?5:1)
  const record=lootTables[m.boss?'boss':m.elite?'elite':'regular']
  s.tuna+=tuna
  // Every boss defeat, including a respawn, grants one Pien without changing patrol pity.
  const pien=m.boss||rollPien(s,level,rng)
  if(pien)s.pien++
  let drop=''
  if(rng()<record.chance){
    const slot=Math.floor(rng()*4),quality=record.quality+(rng()<.25?1:0)
    const item=createGear(s,template(slot,s.id,bracket(Math.min(s.level,level)),quality))
    drop=qualities[quality]+' '+itemName(item)
  }
  return {tuna,pien,drop}
}

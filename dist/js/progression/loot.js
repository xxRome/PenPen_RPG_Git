import {bracket,createGear,itemName,template,qualities,slots} from './gear.js'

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
  regular:{chance:.04,weights:[70,25,4,1,0,0]},elite:{chance:.18,weights:[20,45,25,8,2,0]},boss:{chance:1,weights:[0,0,45,35,15,5]}
}
export function rollQuality(kind,level,rng){
  const weights=lootTables[kind].weights.map((w,i)=>i===5&&level<100||i===4&&level<60?0:w)
  let n=rng()*weights.reduce((a,b)=>a+b,0)
  for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i}
  return weights.findLastIndex(w=>w>0)
}
export function reward(g,m){
  const s=g.s,rng=g.random
  const level=g.zone.level+7*(s.round-1)
  const tuna=(5+Math.floor(level*1.5))*(m.boss?20:m.elite?5:1)
  const kind=m.boss?'boss':m.elite?'elite':'regular',record=lootTables[kind]
  s.tuna+=tuna
  // Every boss defeat, including a respawn, grants one Pien without changing patrol pity.
  const pien=m.boss||rollPien(s,level,rng)
  if(pien)s.pien++
  let drop=''
  if(rng()<record.chance){
    const slot=Math.floor(rng()*slots.length),quality=rollQuality(kind,Math.min(s.level,level),rng)
    const item=createGear(s,template(slot,null,bracket(Math.min(s.level,level)),quality))
    drop=qualities[quality]+' '+itemName(item)
  }
  return {tuna,pien,drop}
}

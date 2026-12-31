import {district} from '../world/districts.js'
import {PACK_CLASSES} from '../classes/packs.js'
import {mergeSpawnOps} from '../world/mob-spawns.js'
import {stages,mobNames,streetMobs} from '../world/network.js'
export {stages}
// Keep this order stable. Existing saves and keyboard shortcuts refer to these slots.
export const heroes = [
  {name:'Banana Loaf', role:'Golden Gale Archer', color:'#ffd34c', icon:'fruit', width:126, speed:355, power:32, rate:0.62, reach:515,
   basic:'Fire 1, 2, 5 and 1 bananas. Stages II and III lose 10% per successive target.'},
  {name:'Avocado Loaf', role:'Gunner', color:'#9eec68', icon:'avo', width:120, speed:318, power:47, rate:1.0, reach:470,
   basic:'Chain handgun, SMG, rifle and rocket attacks. Rifle unlocks at Lv20 and rocket at Lv40. Resets 600ms after recovery.'},
  {name:"Ah Pen & Pen Ah's Son", role:'Bandit', color:'#c498ff', icon:'bolt', width:68, speed:415, power:27, rate:0.48, reach:192,
   basic:'Chain banana stabs, downward and rising slashes, and an overhead cleave. Pause 0.55 seconds after recovery to reset.'},
  {name:'Headphone Penpen', role:'Acoustic', color:'#fd9ac6', icon:'phones', width:89, speed:330, power:49, rate:0.76, reach:410,
   basic:'Ricochet a minim, launch paired quavers, and from Lv30 fire a speaker soundwave.'},
  {name:'Sleepy Penpen', role:'Dream Mage', color:'#ade1ff', icon:'bed', width:132, speed:304, power:50, rate:0.96, reach:410,
   basic:'Piercing pillow, mattress, then falling furniture. Final combo heals 2% HP on hit.'},
  {name:'Ribbon Penpen', role:'Ribbon Dancer', color:'#ff8db0', icon:'bow', width:122, speed:335, power:48, rate:0.86, reach:430,
   basic:'Step, sweep and whip in a three-part ribbon dance. Hits grant Flow and Seals.'},
  {name:'Big blue Penpen', role:'Glacier Brawler', color:'#79cdff', icon:'wave', width:151, speed:300, power:57, rate:1.12, reach:178,
   basic:'Water slap, sweeping jet, somersault and a breaking wave. Hits build Momentum.'},
  {name:'Big pink Penpen', role:'Confectionery Sovereign', color:'#ff81bc', icon:'katana', width:151, speed:350, power:50, rate:0.7, reach:200,
   basic:'Whisk, macaron, sponge and royal cake combo; the last step applies Sugarcoat.'},
  {name:'Mini Penpen, Pink Suit', role:'Psychic', color:'#d8a2ff', icon:'core', width:70, speed:380, power:35, rate:0.82, reach:480,
   basic:'Lift and fling debris. Every third throw launches a psychic sphere that confuses.'},
]
// v54: pack-class roster rows are DERIVED from their pack manifests
// (dist/js/classes/packs.js) — a new class adds no row here.
for(const c of PACK_CLASSES)heroes.push({name:c.name, role:c.heroRole, color:c.accent, icon:c.icon, width:c.bodyWidth, speed:c.speed, power:c.power, rate:c.rate, reach:c.reach, basic:c.basicText})
export {streetMobs}
export const locals=mobNames
export function roster(seed,stage,count){
  const pool=stages[stage].mobs
  if(!pool.length)return []
  const r=dice(seed^(stage?0x6351d+stage:0x3aa1))
  const cards=[...pool]
  for(let j=cards.length-1;j>1;j--){
    const k=1+Math.floor(r()*j)
    ;[cards[j],cards[k]]=[cards[k],cards[j]]
  }
  return Array.from({length:count},(_,i)=>cards[i%cards.length])
}
export const layout=index=>{const L=district(stages[index],index);const ops=globalThis.__editorSpawnOps?.[index];if(ops?.length&&Array.isArray(L.spawns))L.spawns=mergeSpawnOps(L.spawns,ops);return L}
export const clamp = (x,low,high)=>Math.max(low,Math.min(high,x))
export function dice(seed) {
  let v=seed>>>0
  return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0; return v/4294967296}
}

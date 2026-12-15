import {district} from '../world/districts.js'
import {stages,mobNames,streetMobs} from '../world/network.js'
export {stages}
// Keep this order stable. Existing saves and keyboard shortcuts refer to these slots.
export const heroes = [
  {name:'Ah Pen', role:'Archer', color:'#ffd34c', icon:'fruit', width:126, speed:355, power:32, rate:0.8, reach:515,
   basic:'Fire piercing banana arrows. Every third shot splits into three.'},
  {name:'Pen Ah', role:'Gunner', color:'#9eec68', icon:'avo', width:120, speed:318, power:47, rate:1, reach:470,
   basic:'Fire explosive avocados from a little pit pistol. Every third one briefly roots enemies.'},
  {name:'Kujipen', role:'Bandit', color:'#c498ff', icon:'bolt', width:68, speed:415, power:27, rate:.65/3, reach:192,
   basic:'Swing a banana in swift alternating arcs of blue and yellow. Every third swing calls a shadow to strike again.'},
  {name:'Scoopen', role:'Acoustic', color:'#fd9ac6', icon:'phones', width:89, speed:330, power:49, rate:0.9, reach:410,
   basic:'Play piercing notes from your music lesson. Every third beat erases incoming shots.'},
  {name:'Penman', role:'Healer', color:'#ade1ff', icon:'bed', width:132, speed:304, power:50, rate:1.2, reach:410,
   basic:'Throw a cushion, a pillow, then a double-damage bed that heals 2% HP on hit.'},
  {name:'Pendy', role:'Ribbon Mage', color:'#ff8db0', icon:'bow', width:122, speed:335, power:48, rate:1.05, reach:430,
   basic:'Lash a line with fiery silk. Every third bow pulls enemies closer.'},
  {name:'Pengu', role:'Sumo', color:'#79cdff', icon:'wave', width:151, speed:300, power:57, rate:1.4, reach:178,
   basic:'Stand up and slap. Every third slap sends a tremor behind you.'},
  {name:'Pengy', role:'Samurai', color:'#ff81bc', icon:'katana', width:151, speed:350, power:50, rate:1.1, reach:200,
   basic:'Draw and sheathe a katana. Take 20% less damage and reflect 50% of HP lost.'},
  {name:'Pinkypen', role:'Psychic', color:'#d8a2ff', icon:'core', width:70, speed:380, power:35, rate:0.7, reach:480,
   basic:'Lift and fling debris. Every third throw launches a psychic sphere that confuses.'}
]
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
export const layout=index=>district(stages[index])
export const clamp = (x,low,high)=>Math.max(low,Math.min(high,x))
export function dice(seed) {
  let v=seed>>>0
  return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0; return v/4294967296}
}

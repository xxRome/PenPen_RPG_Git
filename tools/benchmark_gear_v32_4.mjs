// Deterministic theoretical basic-attack DPS, not a full combat rotation or live playtest.
// Equal AP/SP, current-level equipment, no buffs. Critical expectation and cast recovery included.
import {Adventure} from '../dist/js/core/game.js'
import {values,spell} from '../dist/js/progression/progression.js'
import {createGear,template,bracket,maxStars,maxPoints,maxPotential,scrollKeys} from '../dist/js/progression/gear.js'
const rows=[]
const builds=[
 ['Common',0,0,0,-1],['Casual',1,.4,.4,0],['Well-enhanced',3,.8,.8,1],['Legendary',4,1,1,2],['Mythic',5,1,1,3]
]
// Fixed damage-oriented legal Potential selections, no claim of mathematically optimal builds.
const rolls=[['attack','speed','critDamage'],['hp','defense','hpRegen'],['crit','crit','defense'],['crit','cdr','crit'],['attack','speed','critDamage'],['speed','speed','cdr'],['hp','defense','mpRegen']]
for(const level of [1,30,60,100,150])for(let id=0;id<9;id++){
 let baseline
 for(const [name,quality,scroll,stars,potential] of builds){
  const g=new Adventure(null);g.ensureLevel(level);g.select(id);const s=g.s;s.sharedBuild.stats=Array(5).fill(level-1)
  const equipLevel=bracket(level),q=Math.min(quality,level<60?3:level<100?4:5)
  for(let slot=0;slot<7;slot++){
   const o=createGear(s,template(slot,null,equipLevel,q))
   o.spent=Math.round(maxPoints(o)*scroll);o.scrollTouched=!!o.spent;o.scrollBps={[scrollKeys(o)[0]]:600*o.spent};o.stars=Math.round(maxStars(o)*stars)
   if(potential>=0){o.potential=Math.min(potential,maxPotential(o));o.lines=[...rolls[slot]]}
   s.profiles[id].kit[slot]=o.id
   if(!slot)for(const p of s.profiles)p.kit[0]=o.id
  }
  const v=values(s),h=spell(s,6),dps=v.attack*h.power/100*(1+v.crit/100*(v.critDamage/100-1))/h.recovery
  if(!baseline)baseline=dps
  rows.push({level,id,build:name,ratio:dps/baseline,dps,attack:v.attack,speed:v.speed,hp:v.hp,mp:v.mp})
 }
}
console.log(JSON.stringify(rows))

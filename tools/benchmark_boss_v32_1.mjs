// Thirty seconds of uninterrupted ST casts on an invulnerably durable target.
// No gear haste, active buffs, critical hits or MP scarcity. Preserve binding,
// per-class boss bonuses, final-line weights and the actual scheduled hits.
import {rehearsal} from '../dist/js/combat/rehearsal.js'
import {heroes} from '../dist/js/core/data.js'
import {spell} from '../dist/js/progression/progression.js'
const result=[]
for(let id=0;id<9;id++){
 const g=rehearsal(id,1,150),m=g.enemies[0];m.boss=true;m.hp=m.max=1e12;m.speed=0;m.cool=1e9;g.player.immune=1e9;g.random=()=>.5;const hp=m.hp
 for(let n=0;n<3600;n++){if(g.player.attack<=0){g.s.mp=g.maxMP;g.special(1)}g.step(1/120,{})}
 const h=spell(g.s,1);result.push({id,name:heroes[id].name,castDamage:h.power,interval:h.recovery,normalizedDPS:(hp-m.hp)/30/g.multiplier})
}
console.log(JSON.stringify(result,null,2))

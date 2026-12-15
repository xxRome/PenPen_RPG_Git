import {Adventure} from '../dist/js/core/game.js'
import {route,stages} from '../dist/js/world/network.js'
import {runTraining} from '../dist/js/world/home.js'
import {createGear,template,bracket} from '../dist/js/progression/gear.js'
import {mobHP,bossHP} from '../dist/js/progression/balance.js'
const rows=[]
for(const id of route){
 const z=stages[id];if(!z.boss)continue
 const dps=[],bossDps=[]
 for(let h=0;h<9;h++){
   const g=new Adventure(null);g.ensureLevel(z.level);g.select(h)
   g.allocate(3,Math.floor(5*(z.level-1)*.5))
   const w=createGear(g.s,template(0,h,bracket(z.level),0));g.s.profiles[h].kit[0]=w.id
   const a=runTraining(g.s,{level:z.level,count:z.level<10?1:5,type:'regular',duration:10,mode:'rotation'})
   const b=runTraining(g.s,{level:z.level,count:1,type:'boss',duration:30,mode:'rotation'})
   dps.push(Math.round(a.dps));bossDps.push(Math.round(b.dps))
 }
 rows.push({map:z.name,level:z.level,hp:mobHP(z.level),bossHP:bossHP(z.level),dps,bossDps,
  mobHPSeconds:dps.map(v=>+(mobHP(z.level)/v).toFixed(2)),
  bossHPSeconds:bossDps.map(v=>+(bossHP(z.level)/v).toFixed(2))})
}
console.log(JSON.stringify(rows))

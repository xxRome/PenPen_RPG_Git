// Deterministic 48s sustained single-target measurements (no crits, unlimited
// MP, stationary targets). Run with a source root to compare older releases.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root=resolve(process.argv[2]||'.')
const {Adventure}=await import(pathToFileURL(resolve(root,'dist/js/core/game.js')))
const result=[]
for(const level of [20,60,150])for(const slot of [6,0,1])for(const id of [0,1])for(const buffs of [false,true]){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(id);g.map={...g.map,platforms:[],coins:[],chests:[],stamps:[],solids:[]}
 Object.assign(g.player,{x:1400,y:0,dir:1,immune:1e6,attack:0,grounded:true,vy:0})
 const m={...g.enemies[0],id:100,x:1520,y:0,base:0,w:80,hp:1e14,max:1e14,speed:0,stun:0,bound:0,confused:0,cool:1e6,boss:slot===1};g.enemies=[m];g.patrol=()=>{};g.effects=[];g.s.mp=g.maxMP
 const initial=m.hp;let casts=0,buffCasts=0
 for(let i=0;i<48*120;i++){
  g.s.mp=g.maxMP; m.x=1520; m.y=0 // fixed test target; ignore knockback displacement
  if(g.player.attack<=0){
   if(buffs&&g.skillCD[3]<=0){g.special(3);buffCasts++}
   else{if(slot===6)g.attack();else g.special(slot);casts++}
  }
  g.step(1/120,{})
 }
 result.push({level,slot,id,buffs,casts,buffCasts,normalizedDPS:(initial-m.hp)/48/g.stats.multiplier})
}
console.log(JSON.stringify(result,null,2))

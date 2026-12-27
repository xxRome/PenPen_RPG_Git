import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {SKILLS, tierOf} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+dir*x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const trace=g=>{let out=[];const native=g.strike.bind(g);g.strike=(m,amount,...args)=>{out.push({m,amount,t:g.time});native(m,amount,...args)};return out}

test('pack §14 X config rows exact',()=>{
 assert.deepEqual(SKILLS[1].t,[[0,2,3,335,.6,0,7],[0,2,3,335,.6,0,7],[0,2,4,383,.6,0,7],[0,4,6,575,.6,0,7],[0,4,6,575,.6,0,7],[0,6,8,623,.6,0,7],[0,8,10,671,.6,0,7]]) // v52.03: X rows carry the standard .60s clock at every tier
})

test('X volley count = 4 + tier pastries; damage lands on the .5s parade beat, capped by row targets',()=>{
 for(const [lv,projs,lines,cap] of [[10,6,2,3],[50,8,4,6],[150,11,8,10]]){
  const {g,add}=arena(lv);g.enemies=Array.from({length:14},(_,k)=>add(80+k*30));
  const log=trace(g),t0=g.time;
  assert.equal(g.pengy.cast(0),true);
  const fx=g.pengy.fx.find(f=>f.kind==='x');assert.equal(fx.projs.length,projs,`Lv${lv} volley`);
  advance(g,.48);assert.equal(log.length,0,'no damage before the parade beat');
  advance(g,1.6);
  const hitMobs=new Set(log.map(x=>x.m));assert.equal(hitMobs.size,cap,`Lv${lv} target cap`);
  for(const m of hitMobs)assert.equal(log.filter(x=>x.m===m).length,lines,`Lv${lv} lines per target`);
  assert.ok(Math.abs(log[0].t-(t0+.5))<=dt+1e-7,`first hit at ${log[0].t-t0}`);
 }
})

test('X applies Sugarcoat on hit',()=>{
 const {g}=arena(150),m=g.enemies[0];
 assert.equal(g.pengy.cast(0),true);advance(g,1.2);
 assert.equal(g.pengy.marked(m),true);
})

test('X pastries launch from her CURRENT position at their stagger tick (live origins)',()=>{
 const {g}=arena(150);g.enemies=[];
 assert.equal(g.pengy.cast(0),true);
 const fx=g.pengy.fx.find(f=>f.kind==='x');
 advance(g,.3);
 assert.ok(Math.abs(fx.projs[0].sx-1430)<1e-6,`early proj sx ${fx.projs[0].sx}`);
 assert.equal(fx.projs[8].sx,undefined,'late proj not yet launched');
 g.player.x=1750;
 advance(g,.5);
 assert.ok(Math.abs(fx.projs[8].sx-1780)<1e-6,`late proj sx ${fx.projs[8].sx} follows the moved player`);
})

test('X cast does not lock movement',()=>{
 const {g}=arena(150);const x0=g.player.x;
 assert.equal(g.pengy.cast(0),true);
 advance(g,.4,{right:true});
 assert.ok(g.player.x>x0+40,`moved to ${g.player.x}`);
 assert.equal(tierOf(150),7)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {SKILLS} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+dir*x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const trace=g=>{let out=[];const native=g.strike.bind(g);g.strike=(m,amount,...args)=>{out.push({m,amount,t:g.time});native(m,amount,...args)};return out}
const castB=g=>{g.s.mp=g.maxMP;assert.equal(g.pengy.cast(2),true);return g.pengy.fx.find(f=>f.kind==='b')}

test('pack §14 B config rows exact',()=>{
 assert.deepEqual(SKILLS[3].t,[[0,5,5,450,1,8,14],[0,5,5,450,1,8,14],[0,5,5,450,1,8,14],[0,6,7,520,1,8,14],[0,7,9,590,1,8,14],[0,8,11,660,1,8,14],[0,9,13,730,1,8,14]]) // v57.00: B rows are the MT2 standard (lines/targets/range 5/5/450 .. 9/13/730, CD 8s) at every tier
})

test('B waves = max(3, tier); every wave pastry has a real launch origin (stand tier heights cycle)',()=>{
 for(const [lv,waves] of [[20,3],[50,4],[100,6],[150,7]]){
  const {g}=arena(lv);g.enemies=[];
  const fx=castB(g);
  assert.equal(fx.projs.length,waves*3,`Lv${lv} projs`);
  for(const pr of fx.projs)assert.ok(Number.isFinite(pr.sx)&&Number.isFinite(pr.sy),`wave origin finite: ${pr.sy}`);
 }
})

test('B damage lines land as the last wave launches (+0.42s), and B applies Sugarcoat',()=>{
 const {g}=arena(150),m=g.enemies[0],log=trace(g),t0=g.time;
 castB(g);
 const expect=.34+6*.34+.42;
 advance(g,expect-.03);assert.equal(log.length,0,'no B damage before the last wave lands');
 advance(g,1.2);
 assert.equal(log.filter(x=>x.m===m).length,9,'VII B = 9 lines on the target (v57.00 standard; was 10)');
 assert.ok(Math.abs(log[0].t-(t0+expect))<=dt+1e-7,`first line at ${log[0].t-t0} vs ${expect}`);
 assert.equal(g.pengy.marked(m),true,'Sugarcoat applied');
})

test('B stand stays planted at the cast point while Pengy walks away; B has an 8s cooldown',()=>{ // v57.00: the MT2 standard cooldown (was 4s)
 const {g}=arena(150);
 const fx=castB(g),plant=fx.plantX;
 advance(g,1.2,{right:true});
 assert.ok(g.player.x>1500,'she walked away');
 assert.equal(fx.x,plant,'stand did not follow');
 assert.equal(fx.plantX,plant);
 assert.ok(Math.abs(g.skillCD[2]-6.8)<.05,'CD 8s running (6.8s left after 1.2s)'); // v57.00: standard 8s cooldown (was 4s, 2.8s left at this read)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {SKILLS} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+dir*x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const castV=g=>{g.s.mp=g.maxMP;assert.equal(g.pengy.cast(1),true);return g.pengy.fx.find(f=>f.kind==='v')}

test('pack §14 V config rows exact',()=>{
 assert.deepEqual(SKILLS[2].t,[[0,4,1,410,.8,0,9],[0,4,1,410,.8,0,9],[0,4,1,410,.8,0,9],[0,6,1,602,.8,0,9],[0,6,1,602,.8,0,9],[0,9,1,650,.8,0,9],[0,12,1,698,.8,0,9]]) // v52.03: V rows carry the standard .80s clock at every tier
})

test('V layers = 2 + tier, fx life = the sped-up collapse window (v52.04)',()=>{
 for(const [lv,layers] of [[20,5],[50,6],[80,7],[100,8],[150,9]]){
  const {g}=arena(lv),fx=castV(g);
  assert.equal(fx.layers,layers,`Lv${lv}`);
  assert.equal(fx._vcol.bodies.length,layers);
  const busy=SKILLS[2].t[Math.min(6,Math.floor(lv/1)&& (lv<10?0:lv<20?1:lv<50?2:lv<80?3:lv<100?4:lv<150?5:6))][4]*1; // v52.03: cadence is 1 — busy is the standard .80s clock itself (was col4 x the 3.6 cadence)
  // v52.04: the collapse clock runs at V_RATE x3.29, so the fx life is
  // impact + .30 + (clearAt + .9)/3.29 + .25 (was busy + 3.0 at the
  // authored collapse rate)
  assert.ok(Math.abs(fx.dur-((busy-.42)+.30+(fx._vcol.clearAt+.9)/3.29+.25))<1e-9,`dur ${fx.dur} vs sped-up collapse window`);
 }
})

test('V collapse plan is deterministic and every body rests on the ground or a valid support',()=>{
 const plans=[];
 for(let r=0;r<2;r++){
  const {g}=arena(150),fx=castV(g);
  plans.push(fx._vcol.bodies.map(b=>[b.restX,b.restBottom,b.support,b.detach]));
  const groundY=fx.ty+4;
  for(const b of fx._vcol.bodies){
   assert.ok(Number.isFinite(b.restX)&&Number.isFinite(b.restBottom));
   assert.ok(b.squashY>=.56&&b.squashY<=.69,`squash ${b.squashY}`);
   if(b.support<0)assert.ok(Math.abs(b.restBottom-groundY)<1e-9,'unsupported body rests on the ground line');
   else{
    const sup=fx._vcol.bodies[b.support];
    assert.ok(Math.abs(b.restBottom-(sup.restBottom-sup.h*sup.squashY))<1.5,'supported body rests on its support top');
    assert.ok(Math.abs(b.restX-sup.restX)<=sup.w*.22+1e-9,'rider centre inside support middle ~44%');
   }
  }
  /* bottom layer detaches first, stagger climbs */
  for(let k=1;k<fx._vcol.bodies.length;k++)assert.ok(fx._vcol.bodies[k].detach>fx._vcol.bodies[k-1].detach);
 }
 assert.deepEqual(plans[0],plans[1],'same cast, same plan — no RNG in the collapse');
})

test('V damage still lands at impact on the locked target; collapse adds no damage',()=>{
 const {g}=arena(150),m=g.enemies[0];let hits=0;const native=g.strike.bind(g);g.strike=(...a)=>{hits++;native(...a)};
 castV(g);advance(g,6);
 assert.equal(hits,12,'VII V = 12 lines, all from the intact drop');
})

test('no spirit hands anywhere in the game code (pack §24 — crystals only)',()=>{
 const files=['dist/js/combat/pengy-skills.js','dist/js/combat/pengy-art.js','dist/js/combat/pengy-config.js'];
 for(const f of files)assert.ok(!/spiritHand/i.test(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8')),f);
})

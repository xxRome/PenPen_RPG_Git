import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell, nativeSpell} from '../dist/js/progression/progression.js'
import {SKILLS, Z_CADENCE, Z_STEPS, stageCount, tierOf} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+dir*x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const trace=g=>{let out=[];const native=g.strike.bind(g);g.strike=(m,amount,...args)=>{out.push({m,amount,t:g.time});native(m,amount,...args)};return out}
const castZ=g=>{g.s.mp=g.maxMP;const ok=g.pengy.cast(6);assert.equal(ok,true);return g.pengy.effects.at(-1)}
const finish=g=>advance(g,g.player.attack+.03)

test('pack §14/§17 Z config: rows exact, cadence table, stage counts',()=>{
 assert.deepEqual(SKILLS[0].t,[[0,1,1,212,.45,0,0],[0,1,1,212,.45,0,0],[0,1,1,224,.45,0,0],[0,2,2,272,.45,0,0],[0,2,2,272,.45,0,0],[0,2,2,284,.45,0,0],[0,3,3,296,.45,0,0]]) // v52.03: Z rows carry the standard .45s clock (col4) and no cooldown (col5 — the spell's cooldown field is the recovery gate); the x0.4 cast-gate table is retired
 assert.deepEqual(Z_CADENCE,[1,1,1,1,1,1,1,1]) // v52.03: cadence is 1 — step recovery IS the standard clock (final step x1.25 applied separately)
 for(const [lv,n] of [[1,2],[9,2],[10,3],[19,3],[20,4],[49,4],[50,5],[79,5],[80,6],[99,6],[100,7],[149,7],[150,8]])assert.equal(stageCount(lv),n,`Lv${lv}`)
 assert.equal(Z_STEPS.length,8)
})

test('Z chain: steps advance in order, wrap, per-step caps/lines/totals follow Z_STEPS',()=>{
 for(const lv of [1,20,150]){
  const {g,add}=arena(lv);g.enemies=[add(90),add(130),add(170),add(210),add(260),add(310)];
  const n=stageCount(lv),log=trace(g);
  for(let s=0;s<n;s++){
   const before=log.length,f=castZ(g);assert.equal(f.step,s);
   advance(g,.85);
   const hits=log.slice(before),def=Z_STEPS[s];
   const perMob=new Map();for(const h of hits)perMob.set(h.m,(perMob.get(h.m)||0)+1);
   assert.ok(perMob.size<=def.cap,`Lv${lv} step ${s+1} cap ${def.cap}, hit ${perMob.size}`);
   for(const [m,c] of perMob){
    assert.equal(c,def.lines,`Lv${lv} step ${s+1} lines`);
    const total=log.slice(before).filter(h=>h.m===m).reduce((a,h)=>a+h.amount,0);
    const budget=nativeSpell(g.s,6).power;
    assert.ok(Math.abs(total-budget*def.dmg/100*(s===n-1?1.25:1))<budget*.02,`Lv${lv} step ${s+1} total ${total} vs budget x ${def.dmg}%${s===n-1?' x1.25 finisher':''} = ${budget*def.dmg/100*(s===n-1?1.25:1)}`); // v52.07: the chain's final step carries the framework's x1.25 finisher
   }
   finish(g);
  }
  assert.equal(g.pengy.combo,0)
 }
})

test('Z per-line amount equals the stage spell percent (dmg% totals)',()=>{
 const {g,add}=arena(150);g.enemies=[add(100)];
 const log=trace(g);
 for(let s=0;s<8;s++){
  const before=log.length;castZ(g);advance(g,.85);
  const hits=log.slice(before),def=Z_STEPS[s],h=spell(g.s,6,s);
  assert.equal(hits.length,def.lines,`step ${s+1}`);
  for(const x of hits)assert.ok(Math.abs(x.amount-h.percent)<1e-6,`step ${s+1} amount ${x.amount} vs percent ${h.percent}`);
  finish(g);
 }
})

test('Sugarcoat lands only on the current tier final step (Lv20: step 4 of 4)',()=>{
 const {g}=arena(20),m=g.enemies[0];
 for(let s=0;s<4;s++){castZ(g);advance(g,.6);assert.equal(g.pengy.marked(m),s===3,`step ${s+1}`);finish(g)}
})

test('held-Z step gaps at Tier VII sit in the pack 0.425-0.592s band',()=>{
 const {g}=arena(150);const times=[];
 const native=g.pengy.cast.bind(g.pengy);g.pengy.cast=(...a)=>{const ok=native(...a);if(ok&&a[0]===6)times.push(g.time);return ok};
 advance(g,4.5,{attack:true});
 const gaps=[];for(let i=1;i<times.length;i++)gaps.push(times[i]-times[i-1]);
 assert.ok(gaps.length>=6,`casts ${times.length}`);
 for(const gap of gaps)assert.ok(gap>=.40&&gap<=.62,`gap ${gap}`);
})

test('rear bleed: mob 8px behind is hit by Whisk Flick, mob 120px behind is not',()=>{
 const {g,add}=arena(1);g.enemies=[add(-8),add(-120)];
 const log=trace(g);castZ(g);advance(g,.6);
 const hit=new Set(log.map(x=>x.m));
 assert.ok(hit.has(g.enemies[0]),'bleed mob hit');
 assert.ok(!hit.has(g.enemies[1]),'far-behind mob not hit');
 assert.equal(tierOf(1),1)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {SKILLS, CADENCE} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const trace=g=>{let out=[];const native=g.strike.bind(g);g.strike=(m,amount,...args)=>{out.push({m,amount,t:g.time});native(m,amount,...args)};return out}
const castD=g=>{g.s.mp=g.maxMP;assert.equal(g.pengy.cast(5),true);return g.pengy.fx.find(f=>f.kind==='d')}

test('pack §14 D rows exact and unlock is the shared Lv60',()=>{
 assert.equal(SKILLS[6].unlock,60);
 const rows=SKILLS[6].t;
 for(let k=0;k<4;k++)assert.deepEqual(rows[k].slice(1),[6,8,970,3,40,32],`tier ${k+1}`); // v56.41: D lines/targets are the universal ulti standard ladder (tiers I-IV: 6 lines / 8 targets)
 assert.deepEqual(rows[4].slice(1),[8,12,970,3,40,32]); // v56.41: tier V: 8 / 12
 assert.deepEqual(rows[5].slice(1),[10,16,1018,3,40,32]); // v56.41: tier VI: 10 / 16
 assert.deepEqual(rows[6].slice(1),[12,20,1066,3,40,32]); // v52.04: D rows carry the ulti-band 3.0s cast at every tier (her authored busy ~3.0s; v52.03's flat 1.50 superseded for D) // v56.41: tier VII: 12 / 20
})

test('D cast is refused at Lv59 and allowed at Lv60',()=>{
 const low=arena(59);low.g.s.mp=low.g.maxMP;
 assert.equal(low.g.pengy.cast(5),false);
 const ok=arena(60);castD(ok.g);
})

test('D fx: layers = tier, dur = busy + 2.6, damage lines land together at busy - .85 (v50.37)',()=>{
 const {g}=arena(150),busy=SKILLS[6].t[6][4]*CADENCE[6];
 const hits=trace(g),t0=g.time,fx=castD(g);
 assert.equal(fx.layers,7);
 assert.ok(Math.abs(fx.dur-(busy+2.6))<1e-9,`dur ${fx.dur} vs ${busy+2.6}`);
 advance(g,busy+1);
 assert.equal(hits.length,12,`12 lines at VII, got ${hits.length}`);
 for(let j=0;j<12;j++)assert.ok(Math.abs(hits[j].t-(t0+busy-.85))<dt*2,`line ${j} at ${hits[j].t} (v50.37: one hit event, was busy - .85 + j x .075)`);
})

test('D collapse plan is deterministic and complete (layers + topper)',()=>{
 const a=castD(arena(150).g)._col.bodies.map(b=>({i:b.i,type:b.type,restX:b.restX,restBottom:b.restBottom,squashY:b.squashY,detach:b.detach}));
 const b=castD(arena(150).g)._col.bodies.map(b=>({i:b.i,type:b.type,restX:b.restX,restBottom:b.restBottom,squashY:b.squashY,detach:b.detach}));
 assert.deepEqual(a,b);
 assert.equal(a.length,8); /* 7 layers + topper */
 assert.equal(a[7].type,'topper');
 for(const body of a)assert.ok(body.squashY>=.56&&body.squashY<=.69,`squash ${body.squashY}`);
 /* detach order: topper first, bottom layer last */
 for(let k=1;k<a.length;k++)assert.ok(a[k].detach<a[k-1].detach,'top-first detach');
})

test('topper always flies away from the caster; no body rests within 95px of her on the cast side',()=>{
 for(const dir of [1,-1]){
  const {g}=arena(150,dir);g.player.face=dir;
  const fx=castD(g),bodies=fx._col.bodies,topper=bodies[bodies.length-1];
  assert.equal(Math.sign(topper.vx),dir,`dir ${dir} topper vx ${topper.vx}`);
  for(const b of bodies){
   if(dir>0)assert.ok(b.restX>=fx.x+95,`rest ${b.restX} vs caster ${fx.x}`);
   else assert.ok(b.restX<=fx.x-95,`rest ${b.restX} vs caster ${fx.x}`);
  }
 }
})

test('D damage is a both-directions cast-time snapshot',()=>{
 const {g,add}=arena(150);
 const behind=add(-500),aheadFar=add(1200);
 g.enemies=[behind,aheadFar];
 const hits=trace(g);castD(g);
 advance(g,4);
 const hitMobs=new Set(hits.map(h=>h.m));
 assert.ok(hitMobs.has(behind),'mob behind within range is hit');
 assert.ok(!hitMobs.has(aheadFar),'mob ahead beyond range is not hit');
})

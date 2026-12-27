import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {SKILLS, buffDur} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+dir*x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const trace=g=>{let out=[];const native=g.strike.bind(g);g.strike=(m,amount,...args)=>{out.push({m,amount,t:g.time});native(m,amount,...args)};return out}
const cast=(g,slot)=>{g.s.mp=g.maxMP;assert.equal(g.pengy.cast(slot),true)}

test('pack §14 A/S rows exact: recovery .40 flat, CD 30/30, MP 15/18',()=>{ // v52.03: buff rows carry the standard .40s clock and 30s cooldown (were .404/.382 and 24/28)
 for(const [i,cd,mp] of [[4,30,15],[5,30,18]]){
  assert.deepEqual(SKILLS[i].t.map(r=>r[4]),[.4,.4,.4,.4,.4,.4,.4]);
  assert.ok(SKILLS[i].t.every(r=>r[5]===cd&&r[6]===mp));
 }
})

test('buff durations step 12s / 14s / 16s at Lv20 / 50 / 80 for both buffs (shared tiers)',()=>{
 for(const [lv,dur] of [[20,12],[49,12],[50,14],[79,14],[80,16],[150,16]]){
  assert.equal(buffDur(lv),dur,`Lv${lv}`);
  const {g}=arena(lv);
  for(const slot of [3,4]){const h=spell(g.s,slot);assert.equal(h.duration,dur,`Lv${lv} slot ${slot}`);assert.equal(h.cooldown,30)} // v52.03: both buffs on the standard 30s cooldown
 }
})

test('Sugar Good (A) is a +52.5% cast-time damage snapshot while active',()=>{ // Rebalanced 35pct: 15% -> 52.5% for the A 1.35 factor
 const {g}=arena(150),m=g.enemies[0];
 const base=trace(g);cast(g,6);advance(g,.6);const plain=base[0].amount;
 advance(g,g.player.attack+.1);
 cast(g,3);advance(g,g.player.attack+1.21);
 const buffed=trace(g);cast(g,6);advance(g,.6);
 assert.ok(Math.abs(buffed[0].amount-plain*1.525)<plain*.001,`A on: ${buffed[0].amount} vs ${plain} x1.525`);
})

test('Hehe Cut Leg (S) stretches Sugarcoat to 9s while active',()=>{
 const {g}=arena(150),m=g.enemies[0];
 cast(g,4);advance(g,g.player.attack+.1);
 cast(g,0);advance(g,.55);
 assert.ok(Math.abs(g.pengy.remaining(m)-9)<.1,`remaining ${g.pengy.remaining(m)}`);
})

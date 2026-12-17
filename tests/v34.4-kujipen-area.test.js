import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell,values,recoveryInterval,baseCastInterval,attackSpeed} from '../dist/js/progression/progression.js'
import {areaTier,areaWeights,areaTimes} from '../dist/js/combat/kujipen-special-config.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'
const dt=1/120
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`)
function arena(level=150,dir=1,count=16,hp=1e15,y=0){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(2)
 const src=g.enemies[0];g.zone={...g.zone,length:4000};g.map={...g.map,platforms:y<0?[{x:100,y,w:3700}]:[],solids:[],coins:[],stamps:[],chests:[]}
 Object.assign(g.player,{x:1500,y,dir,immune:1e6,attack:0,grounded:true,vy:0,jumps:2});g.enemies=Array.from({length:count},(_,i)=>({...src,id:100+i,x:1500+dir*(45+i*8),y,base:y,w:74,hp,max:hp,speed:0,stun:0,bound:0,confused:0,aggro:false,reserved:false,boss:false}));g.patrol=()=>{};g.loot=()=>{};g.effects=[];g.s.mp=10000;return g
}
function tick(g,t,input={}){for(let i=0;i<Math.ceil(t/dt-1e-8);i++)g.step(dt,input)}
function ready(g){for(let i=0;i<300&& (g.player.attack>1e-6||g.player.action);i++)g.step(dt,{})}
function trace(g){const seen=new Map(),strike=g.strike.bind(g);g.strike=(m,amount,...args)=>{if(!seen.has(m))seen.set(m,[]);seen.get(m).push({amount,time:g.time,cast:args.at(-1)});return strike(m,amount,...args)};return seen}
const labels=g=>g.effects.filter(f=>f.kind==='damage')

test('MT2 and Ultimate all tiers, both directions, exact hit timing and weights, lethal completion and cooldowns',()=>{
 for(const [slot,levels] of [[2,[20,29,30,59,60,99,100,149,150,200]],[5,[60,99,100,149,150,200]]])for(const level of levels)for(const dir of [-1,1])for(const hp of [1,1e15]){
  const g=arena(level,dir,24,hp),t=areaTier(level,slot),s=spell(g.s,slot),seen=trace(g),mp=g.s.mp;
  const outside=g.enemies.at(-1);outside.x=1500-dir*(t.range+100);g.special(slot);const f=g.areaSkills.effects[0];assert.ok(f);assert.equal(f.group.length,t.targets);assert.ok(!f.group.includes(outside));assert.equal(s.lines,t.lines);assert.equal(s.targets,t.targets);close(g.player.attack,t.lock+.012);close(g.skillCD[slot],slot===2?3:45);close(g.s.mp,mp-s.mp);assert.equal(g.areaSkills.cast(slot),false);
  const start=g.time,times=areaTimes(slot,t),weights=areaWeights(slot,t.lines),sum=weights.reduce((a,b)=>a+b,0);tick(g,t.lock+.03);assert.equal(seen.size,t.targets);for(const hits of seen.values()){assert.equal(hits.length,t.lines);assert.equal(new Set(hits.map(h=>h.cast)).size,1);for(let i=0;i<t.lines;i++){close(hits[i].amount,s.power*weights[i]/sum);assert.ok(Math.abs(hits[i].time-start-times[i])<=dt+1e-7)}close(hits.reduce((a,h)=>a+h.amount,0),s.power)}assert.equal(g.s.total,hp===1?t.targets:0);assert.equal(g.events.length,0);tick(g,1.7);assert.equal(g.areaSkills.effects.length,0)
 }
})
test('MT2 forward elevated coverage, ultimate bilateral coverage, no target and unlock guards',()=>{
 for(const slot of [2,5]){const g=arena(150,1,4),[a,b,c,d]=g.enemies;a.x=1650;a.y=-156;b.x=1350;c.x=1600;c.y=-800;d.x=2400;g.special(slot);const f=g.areaSkills.effects[0];assert.ok(f.group.includes(a));assert.equal(f.group.includes(b),slot===5);assert.ok(!f.group.includes(c)&&!f.group.includes(d));const empty=arena(150,1,0);empty.special(slot);assert.equal(empty.areaSkills.effects[0].group.length,0);tick(empty,1.1);assert.equal(empty.events.length,0);const low=arena(slot===2?19:59);low.special(slot);assert.equal(low.areaSkills.effects.length,0);const mp=arena();mp.s.mp=spell(mp.s,slot).mp-1;mp.special(slot);assert.equal(mp.areaSkills.effects.length,0)}
})
test('Area effects and delayed hits cancel on hero switch and map reload',()=>{
 for(const slot of [2,5])for(const action of ['swap','load']){const g=arena(),seen=trace(g);g.special(slot);assert.ok(g.events.length);if(action==='swap')g.select(0);else g.load();assert.equal(g.areaSkills.effects.length,0);assert.ok(!g.events.some(e=>e.kind==='kujipenArea'));tick(g,1);assert.equal(seen.size,0)}
})
test('Area skills UI reports correct nonuniform per-line range, cooldown and evolution names',()=>{
 const g=arena(),html=skillsPanel(g,defaults);for(const name of ['Entropy Rift V','Event Horizon III'])assert.ok(html.includes(name));for(const slot of [2,5]){const s=spell(g.s,slot);assert.equal(s.hitTimes.length,s.lines);assert.ok(s.weights.at(-1)>s.weights[0]);assert.ok(html.includes(s.cooldown.toFixed(2)+'s'))}
})

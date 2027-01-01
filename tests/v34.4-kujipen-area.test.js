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

test('Ultimate all tiers, both directions, weighted lines, lethal completion and cooldowns',()=>{
 // v37.8: slot 5 (Everything ByeBye) is a self-contained module now — no
 // scheduled events; the tick lines land inside its Gravity Well beat and
 // the final line at the collapse flash. Full semantics (pull, Void Mark,
 // beat totals) live in tests/v37.8-event-horizon.test.js.
 for(const level of [60,99,100,149,150,200])for(const dir of [-1,1])for(const hp of [1,1e15]){
  const slot=5,g=arena(level,dir,24,hp),t=areaTier(level,slot),s=spell(g.s,slot),seen=trace(g),mp=g.s.mp;
  const outside=g.enemies.at(-1);outside.x=1500-dir*(t.range+100);g.special(slot);const f=g.areaSkills.horizon.effects[0];assert.ok(f);assert.equal(f.group.length,t.targets);assert.ok(!f.group.includes(outside));assert.equal(s.lines,t.lines);assert.equal(s.targets,t.targets);close(g.player.attack,t.lock+.012);close(g.skillCD[slot],40); // v52.03: ulti CD is the standard 40s (was 45)close(g.s.mp,mp-s.mp);assert.equal(g.areaSkills.cast(slot),false);assert.equal(g.events.length,0);
  const start=g.time,weights=areaWeights(slot,t.lines),sum=weights.reduce((a,b)=>a+b,0);tick(g,f.life+.3);assert.equal(seen.size,t.targets);for(const hits of seen.values()){assert.equal(hits.length,t.lines);assert.equal(new Set(hits.map(h=>h.cast)).size,1);for(let i=0;i<t.lines;i++)close(hits[i].amount,s.power*weights[i]/sum);close(hits.reduce((a,h)=>a+h.amount,0),s.power);assert.ok(Math.abs(hits.at(-1).time-start-f.times[0])<=dt,'v50.37: all lines land together at the first line moment (was: final line at the collapse flash)')}assert.equal(g.s.total,hp===1?t.targets:0);assert.equal(g.areaSkills.horizon.effects.length,0)
 }
})
test('MT2 centred-rectangle coverage, ultimate bilateral coverage, no target and unlock guards',()=>{
 // Slot 5 (v37.8 Everything ByeBye): bilateral x1.2 hitbox, module-owned group.
 {const g=arena(150,1,4),[a,b,c,d]=g.enemies;a.x=1650;a.y=-156;b.x=1350;c.x=1600;c.y=-800;d.x=2400;g.special(5);const f=g.areaSkills.horizon.effects[0];assert.ok(f.group.includes(a));assert.ok(f.group.includes(b));assert.ok(!f.group.includes(c)&&!f.group.includes(d));const empty=arena(150,1,0);empty.special(5);assert.equal(empty.areaSkills.horizon.effects[0].group.length,0);tick(empty,1.1);assert.equal(empty.events.length,0);const low=arena(59);low.special(5);assert.equal(low.areaSkills.horizon.effects.length,0);const mp=arena();mp.s.mp=spell(mp.s,5).mp-1;mp.special(5);assert.equal(mp.areaSkills.horizon.effects.length,0)}
 // Slot 2 (v37.7 Hehe Big Bang): the rectangle is CENTRED on him — the mob
 // behind (b) is eligible now, unlike the old forward-only Entropy Rift.
 // v57.00: B auto-casts — areaSkills.autoB() is the trigger's entry (the
 // press cast is gone). c's probe moved -800 -> -950: the rect now
 // reaches the standard 730 plus the kit's burst fringe (127) and the
 // mob radius, so -800 is legitimately inside the burst reach now.
 {const g=arena(150,1,4),[a,b,c,d]=g.enemies;a.x=1650;a.y=-156;b.x=1350;c.x=1600;c.y=-950;d.x=2400;g.areaSkills.autoB();const grp=g.areaSkills.starfall.effects[0].group.map(e=>e.m);assert.ok(grp.includes(a));assert.ok(grp.includes(b));assert.ok(!grp.includes(c)&&!grp.includes(d));const empty=arena(150,1,0);empty.areaSkills.autoB();assert.equal(empty.areaSkills.starfall.effects[0].group.length,0);tick(empty,1.1);assert.equal(empty.events.length,0);const low=arena(19);low.areaSkills.autoB();assert.equal(low.areaSkills.starfall.effects.length,0);const mp=arena();mp.s.mp=spell(mp.s,2).mp-1;mp.areaSkills.autoB();assert.equal(mp.areaSkills.starfall.effects.length,0)}
})
test('Area effects and delayed hits cancel on hero switch and map reload',()=>{
 // Everything ByeBye (v37.8) keeps no scheduled events either; its module state
 // clears on swap (immediate — D sets no player action) and on load.
 for(const action of ['swap','load']){const g=arena(),seen=trace(g);g.special(5);assert.equal(g.areaSkills.horizon.effects.length,1);assert.equal(g.events.length,0);if(action==='swap')g.select(0);else g.load();assert.equal(g.areaSkills.horizon.effects.length,0);tick(g,1);assert.equal(seen.size,0)}
 // Hehe Big Bang keeps no scheduled events. On LOAD its controller is
 // rebuilt empty. On SWAP the game's action rule defers the hero change
 // until the cast finishes (player.swap), then the reset clears it — and no
 // strikes land after the swap completes.
 {const g=arena(),seen=trace(g);g.areaSkills.autoB();g.load();assert.equal(g.areaSkills.starfall.effects.length,0);tick(g,1);assert.equal(seen.size,0)}
 // v57.00: B sets NO player action any more, so the swap is NOT
 // deferred — it lands immediately and the reset clears the starfall.
 {const g=arena(),seen=trace(g);g.areaSkills.autoB();g.select(0);assert.equal(g.s.id,0,'swap is immediate now that B holds no action');assert.equal(g.areaSkills.starfall.effects.length,0);const landed=[...seen.values()].reduce((n,h)=>n+h.length,0);tick(g,1);assert.equal([...seen.values()].reduce((n,h)=>n+h.length,0),landed,'no strikes after the swap')}
})
test('Area skills UI reports correct per-line range, cooldown and evolution names',()=>{
 const g=arena(),html=skillsPanel(g,defaults);for(const name of ['Hehe Big Bang VII','Everything ByeBye VII'])assert.ok(html.includes(name));for(const slot of [2,5]){const s=spell(g.s,slot);assert.equal(s.hitTimes.length,s.lines);assert.ok(html.includes(s.cooldown.toFixed(2)+'s'))}
 // v37.7: Starfall pays equal lines (power/lines each); Everything ByeBye keeps its weighted tail.
 assert.equal(spell(g.s,2).weights.at(-1),spell(g.s,2).weights[0]);assert.ok(spell(g.s,5).weights.at(-1)>spell(g.s,5).weights[0]);assert.equal(spell(g.s,2).cooldown,8) // v57.00: universal MT2 cooldown 8s (was 4)
})

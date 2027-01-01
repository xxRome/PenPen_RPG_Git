import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {BASIC_COMBO_CONFIGS,basicEvolution,comboTiming} from '../dist/js/combat/kujipen-combo-config.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`)
const tick=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(1/120,input)}
const advance=(g,t)=>tick(g,Math.ceil(t*120))
function setup(level=150,dir=1,y=0,count=8){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(2)
 const src=g.enemies[0];g.map={...g.map,platforms:y?[{x:100,y,w:g.zone.length-200}]:[],solids:[],coins:[],stamps:[],chests:[]}
 Object.assign(g.player,{x:1400,y,dir,immune:100,attack:0,cast:0,grounded:true,vy:0});g.s.mp=g.maxMP;g.effects=[];g.skillCD[2]=9999; /* v57.00: MT2 auto-casts while attacking — held on cooldown so the Z chain tests measure their own skill (B's starfall would reserve the mobs mid-chain) */g.enemies=Array.from({length:count},(_,i)=>({...src,id:100+i,x:1400+dir*(40+i*8),y,base:y,w:74,hp:1e15,max:1e15,speed:0,stun:0,bound:0,confused:0,aggro:false}));g.patrol=()=>{};g.loot=()=>{};return g
}
function hit(g){const a=g.twinFang.active;assert.ok(a);const before=g.enemies.map(m=>m.hp);advance(g,a.duration*a.impact+.002);return {a,before,damage:g.effects.filter(f=>f.kind==='damage'&&f.anchor.order===a.damageCast.order)}}
function ready(g){while(g.player.attack>1e-8)tick(g,1)}
test('approved seven evolution tiers and all combo step data',()=>{
 const rows=[[1,4,2,260,82],[10,4,3,220,94],[20,4,4,260,106],[50,4,4,305,118],[80,4,5,350,130],[100,4,5,395,144],[150,4,6,440,158]] // v41.04 (audit Item 3): Lv1 row steps 2->4 / range 180->260 and Lv10 steps 3->4 (monotonic step counts); Lv20+ rows unchanged
 for(const [level,steps,targets,range,height] of rows){const e=basicEvolution(level);assert.deepEqual([e.steps,e.targets,e.range,e.height],[steps,targets,range,height]);assert.equal(basicEvolution(level===150?200:level).steps,steps)}
 assert.deepEqual(Object.values(BASIC_COMBO_CONFIGS).map(c=>[c.duration,c.gap,c.reach,c.linePower,c.lines,c.impact]),[[450,65,.72,.235294,1,.34],[450,75,.84,.117647,2,.43],[450,85,.94,.058824,4,.44],[562.5,100,1,.058824,5,.48]]) // v52.03: step durations are the standard Z press clock (450ms, final step x1.25); gaps/reach unchanged // v52.07: linePower is the fitted PER-LINE share of the 425 budget (per-line 100/50/25/25 — the controller strikes power x linePower per line, so press totals land on the framework's 100/100/100/125)
})
test('every evolution and both facing directions produce approved steps, target caps and independent damage stacks',()=>{
 for(const level of [1,10,20,30,60,100,150,200])for(const dir of [-1,1]){
  const g=setup(level,dir);g.s.sharedBuild.learned={6:level};const evo=basicEvolution(level) // skill-numbers rework: max Skill Lv
  for(let i=1;i<=evo.steps;i++){
   g.attack();const a=g.twinFang.active;assert.equal(a.comboStep,i);assert.equal(a.dir,dir);assert.equal(g.visuals.length,0);assert.equal(g.events.length,1)
   const {damage,before}=hit(g);assert.equal(damage.length,evo.targets*BASIC_COMBO_CONFIGS[i].lines)
   assert.equal(new Set(damage.map(f=>f.anchor)).size,evo.targets)
   for(const m of g.enemies.filter((m,n)=>m.hp<before[n])){assert.ok(m.aggro);assert.equal(a.damageCast.targets.get(m).lines.length,a.lines)}
   assert.equal(g.enemies.filter((m,n)=>m.hp<before[n]).length,evo.targets)
   assert.equal(g.events.length,0);ready(g)
  }
  g.attack();assert.equal(g.twinFang.current,1)
 }
})
test('individual presses, hold-to-chain, fixed gap and reset 1200ms after recovery',()=>{
 const g=setup();g.attack();const a=g.twinFang.active;g.attack();assert.equal(g.twinFang.active,a);ready(g);advance(g,.30);g.attack();assert.equal(g.twinFang.current,2);ready(g);advance(g,1.21);assert.equal(g.twinFang.current,0);g.attack();assert.equal(g.twinFang.current,1)
 const h=setup();const seen=[];for(let i=0;i<280;i++){tick(h,1,{attack:true});const step=h.twinFang.active?.comboStep;if(step&&step!==seen.at(-1))seen.push(step)}assert.deepEqual(seen.slice(0,5),[1,2,3,4,1])
})
test('haste scales choreography only to the approved 0.76 floor; gaps never shrink',()=>{
 const g=setup();const base=spell(g.s,6);g.s.boosts[1]=30;const buffed=spell(g.s,6);assert.ok(buffed.recovery<base.recovery)
 for(const step of [1,2,3,4]){const t=comboTiming(step,buffed.recovery),c=BASIC_COMBO_CONFIGS[step];close(t.recovery-t.duration,c.gap/1000);close(t.duration,c.duration/1000*.76)}
 g.attack();close(g.player.attack,comboTiming(1,buffed.recovery).recovery)
})
test('aerial and elevated platform attacks retain world-relative ribbons and finite geometry',()=>{
 for(const dir of [-1,1]){const g=setup(150,dir,-312,2);g.attack();advance(g,.16);const f=g.twinFang.effects[0];assert.ok(f.points.length);assert.ok(f.points.every(p=>Object.values(p).every(Number.isFinite)&&p.floor===-312));assert.ok(f.points.every(p=>Math.abs(p.oy+312)<220));ready(g);g.jump();g.attack();advance(g,.16);assert.ok(g.player.y<-312);assert.ok(g.twinFang.effects.every(f=>f.points.every(p=>Number.isFinite(p.ox)&&Number.isFinite(p.oy))))}
})
test('spectral progression is visual only, with the expected rush and cleave variants',()=>{
 for(const level of [60,100,150]){const g=setup(level);for(let step=1;step<=4;step++){g.attack();const a=g.twinFang.active;if(step===4&&level>=100)assert.equal(a.smash.kind,'smash');const {damage}=hit(g);assert.equal(damage.length,a.lines*a.evolution.targets);const kinds=g.twinFang.rushes.map(r=>r.kind);if(level===60)assert.equal(kinds.length,0);if(level>=100&&step===3)assert.ok(kinds.includes('rush'));if(level===150&&step===3)assert.ok(kinds.includes('penRise'));if(level===150&&step===4)assert.ok(kinds.includes('penRush'));ready(g)}advance(g,1);assert.equal(g.twinFang.rushes.length,0);assert.equal(g.twinFang.effects.length,0)}
})
test('boss, kill, skill transition, mobility cancellation and hero switch do not duplicate damage',()=>{
 const g=setup(150,1,0,2);g.s.sharedBuild.learned={6:150,0:150}; // skill-numbers rework: max Skill Lvg.enemies[0].boss=true;g.enemies[0].w=137;g.attack();assert.equal(hit(g).damage.length,2);ready(g);g.special(0);assert.equal(g.twinFang.active,null);assert.ok(g.phantom.active);advance(g,1);g.player.attack=0;g.attack();g.jump();assert.equal(g.mobility(),false);advance(g,.2);assert.equal(g.mobility(),true);advance(g,.5);assert.equal(g.twinFang.active,null)
 const h=setup();h.attack();h.select(0);advance(h,.5);assert.equal(h.effects.filter(f=>f.kind==='damage').length,0);assert.equal(h.twinFang.current,0)
 const k=setup(1,1,0,1);k.s.sharedBuild.learned={6:1}; // skill-numbers rework: max Skill Lv (cap 1 at Lv1)k.enemies[0].hp=1;k.attack();advance(k,.2);assert.equal(k.s.total,1);assert.equal(k.effects.filter(f=>f.kind==='damage').length,1)
})
test('combo skill panel describes line counts, while shared SP still scales the provisional multiplier',()=>{
 const g=setup(150);const a=spell(g.s,6);assert.equal(a.comboSteps.length,4);g.train(6,20);const b=spell(g.s,6);assert.ok(b.comboSteps[0].percent>a.comboSteps[0].percent);assert.deepEqual(b.comboSteps.map(x=>x.lines),[1,2,4,5]);assert.equal(b.name,'Swing Swing VII')
})

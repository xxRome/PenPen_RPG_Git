import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell,spell,buffValue} from '../dist/js/progression/progression.js'

const close=(x,y,epsilon=1e-6)=>assert.ok(Math.abs(x-y)<epsilon, x+' != '+y)
function arena(id,level=150,dir=1){
  const g=new Adventure(null,()=>{},()=>.99)
  g.ensureLevel(level);g.select(id)
  Object.assign(g.player,{x:1400,y:0,immune:999,attack:0,dir,grounded:true})
  g.map={...g.map,platforms:[],solids:[]}
  g.s.mp=10000;g.loot=()=>{}
  const m={...g.enemies[0],x:1400+100*dir,y:0,base:0,id:999,w:64,boss:false,speed:0,hp:1e14,max:1e14,cool:999,territory:{left:90,right:3000}}
  g.enemies=[m]
  const hits=[],strike=g.strike.bind(g)
  g.strike=(target,power,...args)=>{hits.push({target,power,time:g.time});strike(target,power,...args)}
  return {g,m,hits}
}
function step(g,seconds,input={}){
  for(let n=Math.ceil(seconds*120-1e-8);n>0;n--)g.step(1/120,input)
}
function fire(g,slot,input={}){
  assert.ok(g.kit.cast(slot,input),'slot '+slot+' at '+g.time)
  return g.kit.effects.at(-1)
}
const finish=g=>step(g,g.player.attack+.001)
test('both kits reject locked and unaffordable casts without spending MP or adding effects',()=>{
 for(const id of [5,6]){
   const {g}=arena(id,1)
   for(const slot of [0,1,2,3,4,5,7])assert.equal(g.kit.cast(slot),false)
   assert.equal(g.kit.effects.length,0)
   g.ensureLevel(150);g.s.mp=6
   for(const slot of [0,1,2,3,4,5,7])assert.equal(g.kit.cast(slot),false)
   assert.equal(g.s.mp,6)
 }
})
test('all unlocked attack stages retain native mean budget and line weights over 200 levels',()=>{
 for(const id of [5,6]){
   const {g}=arena(id)
   for(let level=1;level<=200;level++)for(const slot of [0,1,2,5,6]){
     const s={...g.s,level},base=nativeSpell(s,slot)
     if(!base.rank)continue
     const h=spell(s,slot),steps=h.comboSteps||[h]
     // v50.31 (xxRome, via skill-names chat): Pengu's X (id 6, slot 0)
     // step powers are deliberately x4 — lines x4 with the per-line
     // percent unchanged puts the cast total ~x4 over the native mean
     // budget by design; every other stage keeps the native mean.
     close(steps.reduce((a,b)=>a+b.power,0)/steps.length,(id===6&&slot===0?base.power*4:base.power)*(steps.length>1?(id===5?[1,1,1.25].slice(0,steps.length).reduce((a,b)=>a+b,0)/steps.length:slot===1?1:(steps.length+.25)/steps.length):1)) // v52.07: chain finishers — Pendy's factor table [1, 1, 1.25] averages over the ACTIVE steps (2-step chains at low tiers carry no finisher), Pengu's Z/X carry the x1.25 on the active last step (mean x (n + .25) / n; X keeps its deliberate x4 on top), and Pengu's V stages are flat by design (no finisher)
     for(const a of steps){
       assert.equal(a.targets,base.targets);assert.equal(a.weights.length,a.lines)
       close(a.weights.reduce((x,y)=>x+y,0),a.weightSum)
       if(id===5)assert.deepEqual(a.weights,base.weights)
     }
     if(id===6&&slot===6)assert.equal(steps.length,level>=20?4:level>=10?3:2)
     if(id===6&&slot===0)assert.equal(steps.length,level>=50?4:level>=20?3:2) // v38.28: pack X ladder — II:2, III:3, IV+:4 stages
   }
 }
})
test('Pengu lunge and recoil, all stages, both directions and independent wave combo',()=>{
 for(const dir of [-1,1]){
   const {g,m,hits}=arena(6,150,dir)
   for(let i=0;i<4;i++){
     const x=g.player.x
     m.x=x+dir*100
     const f=fire(g,6);let peak=0
     while(g.player.attack>1e-6){g.step(1/120);peak=Math.max(peak,(g.player.x-x)*dir)}
     // v38.27 (Pengu pack): Z movement is now the pack's — stage 1 steps in
     // 24px, stage 2 sweeps in place, stage 3 is the 300-unit water roll,
     // stage 4 plants. The legacy lunge/recoil table is retired.
     close(peak,[24,0,300,0][i],.06)
     close((g.player.x-x)*dir,[24,0,300,0][i])
     assert.equal(f.stage,i)
   }
   // Tier VII line counts per stage on a target at +100: 2 (shock) + 2
   // (lead + trailing blade) + 1 (roll) + 3 (rise/collapse/burst) = 8.
   assert.equal(hits.length,8)
   for(let i=0;i<4;i++){
     const f=fire(g,0);assert.equal(f.lines,[12,16,16,24][i]);finish(g) // v38.28: Tier VII X line counts per stage (X_LINES) // v50.31: X_LINES x4
   }
   assert.equal(g.kit.momentum,5)
 }
})
test('Pengu ST boss lock, lost target reset and weighted empowered finisher',()=>{
 const {g,m}=arena(6)
 const boss={...m,id:1000,x:m.x+20,boss:true}
 g.enemies.push(boss)
 for(let i=0;i<3;i++){fire(g,6);finish(g)}
 m.x=g.player.x+100;boss.x=m.x+20 // v38.27: the Z roll carries Pengu 300 units forward — re-place the targets in V's lock zone
 const a=fire(g,1);assert.equal(a.target,boss);finish(g) // v38.29: V locks boss-first in its zone and keeps the lock across the chain
 g.enemies.reverse()
 const b=fire(g,1);assert.equal(b.target,boss);finish(g)
 const c=fire(g,1);assert.equal(c.emp,true);assert.deepEqual(spell(g.s,1).comboSteps[2].weights,[1,1,2]) // Judgment's final line is double-weighted
 close(c.total,spell(g.s,1,2).power*1.2);finish(g) // empowered finisher: stage power x1.2, all 5 Momentum consumed
 assert.equal(g.kit.momentum,0)
 fire(g,1);finish(g);g.enemies=[m]
 assert.equal(fire(g,1).stage,0)
})
test('Sumo Spirit, Momentum expiry, B and D phase allocation and landing',()=>{
 for(const slot of [2,5]){
   const {g,m}=arena(6)
   fire(g,3);finish(g);assert.equal(buffValue(g.s,'power'),60) // Rebalanced 35pct: Cold Cold tier-VII pct 45 -> 60
   for(let n=0;n<3;n++){m.x=g.player.x+90;fire(g,6);finish(g)}
   assert.equal(g.kit.momentum,4)
   m.x=g.player.x+90;fire(g,0);finish(g) // v38.27: keep the target in range after the Z roll
   m.x=g.player.x+90
   const f=fire(g,slot)
   assert.equal(f.emp,true);assert.equal(f.linesN,slot===2?9:12) // v38.29: B's line count lives on linesN (growth table) // v38.31: D's line count lives on linesN too (pack line table 5/7/9/12) // v57.00: B's Tier VII line count is the standard 9 (was 8)
   close(f.total,nativeSpell(g.s,slot).power*1.15)
   step(g,f.dur*(slot===2?.43:.57)+.001)
   assert.equal(g.player.grounded,true);close(g.player.y,0)
   if(slot===2)assert.ok(m.stun>1) // v38.29: B's stun lands with the eruption (1.7s empowered) — asserted mid-cast; the pack geometry hits the landing target on line 0 only, so the legacy post-drain stun window no longer applies
   if(slot===5){step(g,.3);assert.ok(m.stun>1)} // v50.37: D's stun is asserted just after the slam — the wash pulses no longer refresh it (first contact pays all lines + the stun once), so the legacy post-drain window no longer applies either
   finish(g)
   assert.equal(g.kit.momentum,0)
 }
 const {g}=arena(6);fire(g,2);finish(g);assert.equal(g.kit.momentum,2)
 step(g,6);assert.equal(g.kit.momentum,1);step(g,2);assert.equal(g.kit.momentum,0)
})
test('surf reverses without re-hitting, costs once, expires at five seconds and cleans up',()=>{
 const {g,hits}=arena(6)
 g.s.mp=g.maxMP
 const mp=g.s.mp,f=fire(g,7);assert.equal(g.s.mp,mp-8)
 step(g,1,{mobility:true,right:true});assert.ok(g.player.x>1700)
 step(g,2,{mobility:true,left:true});assert.ok(g.player.x<1300)
 assert.equal(g.s.motionCD,0)
 step(g,2.3,{mobility:true,right:true});close(f.ended,5.28,.02) // v38.30: the 280ms TIP precedes the slide — the 5s cap is on the slide phase (pack §3.2), so the activation ends at 5.28s
 assert.equal(hits.length,1);assert.equal(g.kit.surfing,false);close(g.s.motionCD,.8,.03) // v52.03: surf cooldown is the standard 0.8s (was 1)
 step(g,.56,{mobility:true});assert.equal(g.kit.effects.length,0);assert.equal(g.kit.waterCount,0)
 step(g,1,{mobility:true});assert.equal(g.kit.surfing,false)
})
test('surf ground gate, falling from ledges, obstruction, release and cooldown',()=>{
 const {g}=arena(6)
 g.player.grounded=false;assert.equal(g.mobility(),false)
 g.player.grounded=true;g.player.y=-160;g.map.platforms=[{x:1200,y:-160,w:215}]
 fire(g,7);step(g,.6,{mobility:true});assert.ok(g.player.y>-160) // v38.30: the 280ms tip precedes travel, so he slides off the ledge slightly later than the legacy instant-start surf
 g.kit.release();close(g.s.motionCD,.8);step(g,1.1) // v52.03: standard 0.8s mobility cooldown
 const x=g.player.x;g.map.solids=[{x:x+50,y:-120,w:10,h:125}]
 fire(g,7);step(g,.4,{mobility:true});assert.ok(g.player.x<x+50);assert.equal(g.kit.surfing,false)
})
test('Pendy Waltz handoff, 64-unit peak with recoil and target clearance',()=>{
 const {g,m}=arena(5)
 m.x+=250
 fire(g,6);finish(g);close(g.player.x,1424)
 const b=fire(g,6);finish(g);close(g.player.x,1466)
 const c=fire(g,6);assert.equal(c.prevZ.id,b.id);step(g,c.lock*.72);close(g.player.x,1530)
 finish(g);close(g.player.x,1517.84)
 m.x=g.player.x+67;const f=fire(g,6);close(f.zMotion.max,1)
})
test('Pendy ribbon continuity, boss Seals and one consumption per cast, bind resistance',()=>{
 const {g,m,hits}=arena(5);m.boss=true
 const a=fire(g,1);finish(g)
 const b=fire(g,1);assert.equal(b.prevV.strands[0].length,97);assert.ok(a.vReplaced);finish(g)
 assert.equal(m.seals,2)
 hits.length=0;const c=fire(g,1);finish(g)
 assert.ok(b.vReplaced);assert.equal(c.vSeed,a.id);assert.equal(m.seals,0)
 close(hits.reduce((a,x)=>a+x.power,0),c.budget*1.12)
 const end=m.bindUntil;close(m.resistUntil-end,3);assert.ok(end>g.time+.5) // v50.37: the bind lands at first contact with the merged lines (earlier in the cast), so less of it remains after the drain; its 2.5s duration from impact is unchanged
 fire(g,2);finish(g);close(m.bindUntil,end)
})
test('Tempest checks live cone membership, stops on release and repeats at native MP cost',()=>{
 const {g,m,hits}=arena(5)
 const r=spell(g.s,0).range
 m.x=g.player.x+r;m.y=m.base=-144
 const f=fire(g,0);assert.equal(f.targets.length,1)
 // v50.31 (xxRome, via skill-names chat): the cone's vertical tolerance
 // grew +70px each way, so the old outside probe (-165, centre ~171px
 // above the aim line at full reach vs the old ~152px half-height) is
 // INSIDE the widened cone now; the outside probe moves to -230
 // (centre ~235px above, beyond the new ~222px half-height).
 // v50.44 (xxRome, via Skills Edit chat): +100px further each way
 // (cumulative +170 over the original), so the -230 probe is inside
 // again; the outside probe moves to -340 (centre ~345px above,
 // beyond the new ~322px half-height at full reach).
 // v52.10 (xxRome, via Skills Edit chat): Spin Spin is now a true
 // cone/trapezium (full width 150 at Pendy -> 450 at the far end at
 // the top rank; far half-height 225 at full reach), superseding the
 // v50.31/v50.44 band. Both probes still hold unchanged: the -144
 // placement (centre ~150px above the aim line) is inside 225, and
 // -340 (centre ~345px above) is outside it.
 m.y=m.base=-340;step(g,f.lock*.45,{acousticMT1:true});assert.equal(hits.length,0)
 m.y=m.base=0;step(g,f.lock*.66,{acousticMT1:true});assert.ok(hits.length>0)
 assert.equal(g.s.mp,9986);const n=hits.length;g.kit.release()
 step(g,1,{acousticMT1:false});assert.equal(hits.length,n)
})
test('Flow, Spring, guard and evasion, three-Seal cap and natural decay',()=>{
 const {g,m}=arena(5)
 fire(g,3);finish(g);assert.equal(buffValue(g.s,'speed'),33) // Spin Fast rebalance (Balancing, 2026-12-22): flat +30% as a x1.30 multiplier — buffValue returns the pp-equivalent against the unbuffed speed stat (30 + 0.3 x 10 at Lv150 no-gear); S still follows the tier ladder to VII
 fire(g,4);finish(g);close(g.kit.evade,.17);assert.equal(buffValue(g.s,'guard'),74)
 for(let i=0;i<5;i++){fire(g,6);finish(g)}
 assert.equal(g.kit.flow,10);assert.equal(m.seals,3)
 const f=fire(g,5);close(f.budget,nativeSpell(g.s,5).power*1.1);finish(g)
 assert.equal(m.seals,0);assert.ok(m.bindUntil>g.time)
 step(g,4);assert.ok(g.kit.flow<10&&g.kit.flow>=6,'v50.37: flow gain now fires at first contact, so the 4s decay clock starts earlier in the cast and up to two extra decay ticks can elapse by the same wall-clock point (gain/cap/decay rate unchanged)'); // v52.04: Pendy D's band lock (3.0s, was 1.5s) spreads its flow-refreshing hits later, so one further decay tick elapses by this wall-clock point (measured 6; decay rate unchanged, see the next assert)
 const flowAfter4=g.kit.flow;step(g,.75);assert.ok(g.kit.flow<=flowAfter4&&g.kit.flow>=flowAfter4-1)
})
test('Petal Glide buffers airborne links, crosses the first descending platform and cancels hover',()=>{
 const {g}=arena(5)
 fire(g,7);step(g,.15);assert.ok(g.mobility({right:true}));step(g,.12)
 close(g.player.y,-118);step(g,.22);close(g.player.y,-118)
 assert.equal(g.player.grounded,false)
 g.map.platforms=[{x:g.player.x+50,w:420,y:-60}]
 g.s.motionCD=0;fire(g,7);step(g,.4);close(g.player.y,-60);assert.equal(g.player.grounded,true) // v52.03: the standard 0.8s C cooldown (was .18) is still running at this point in the choreography — the glide-link mechanics under test here are not the cooldown (pinned separately), so the test clears it, as the warp tests do
 assert.equal(g.s.mp,9976)
 g.s.motionCD=0;fire(g,7,{left:true});step(g,.27);const y=g.player.y;fire(g,6);step(g,.2);assert.ok(g.player.y>y)
})
test('kit cleanup does not persist targets, pending strikes or effects across hero changes',()=>{
 for(const id of [5,6]){
   const {g,m,hits}=arena(id)
   fire(g,5);step(g,.1);g.select(7);step(g,4)
   assert.equal(hits.length,0);assert.equal(g.kit,null);assert.equal(m.seals,undefined)
   assert.doesNotThrow(()=>JSON.stringify(g.s))
   g.select(id);assert.equal(g.kit.effects.length,0)
 }
})

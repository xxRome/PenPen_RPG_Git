import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell,values,attackSpeed,unlock} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {acousticTier} from '../dist/js/combat/scoopen-config.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'
const dt=1/120,levels=[1,10,20,30,60,80,100,150,200]
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`)
function setup(level=150,dir=1,hp=1e12){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(3);g.s.sharedBuild.learned={0:150,1:150,2:150,3:150,4:150,5:150,6:150} // skill-numbers rework: max Skill Lv (calibration anchor)
 Object.assign(g.player,{x:1400,y:0,dir,immune:1e6,attack:0,grounded:true,vy:0})
 g.map={...g.map,platforms:[],solids:[],coins:[],stamps:[],chests:[]};g.patrol=()=>{};g.loot=()=>{}
 const m=g.enemies[0];g.enemies=Array.from({length:9},(_,i)=>({...m,id:100+i,x:1400+dir*(90+i*55),y:0,base:0,w:74,hp,max:hp,speed:0,stun:0,bound:0,reserved:false}))
 g.s.mp=g.maxMP;g.effects=[];g.skillCD[2]=9999;return g // v57.00: MT2 auto-casts while attacking — held on cooldown so the other skills measure alone; the slot-2 case below resets it and drives g.acoustic.autoB()
}
function advance(g,seconds,input={}){for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
const recover=g=>advance(g,g.player.attack+dt)
const cast=(g,slot)=>slot===6?g.attack():slot===7?g.mobility():g.special(slot)
test('Do Re Mi stages, normalized budget, speaker release, projectile target caps and distinct damage stacks',()=>{
 for(const level of levels)for(const dir of [-1,1]){
  const g=setup(level,dir);const h=spell(g.s,6),t=acousticTier(level,6),count=level<10?2:3
  assert.equal(h.combo.steps,count);assert.equal(g.acoustic.basicCount,count)
  near(h.comboSteps.reduce((n,c)=>n+c.percent*c.lines,0),h.power*count)
  near(h.comboSteps.reduce((n,c)=>n+c.recovery,0),h.recovery*(count+(count===3?.25:0))) // v52.03: step time multipliers are [1, 1, 1.25] (standard final-stage x1.25, un-normalized — the old mean-1 normalized set summed to exactly count x recovery)
  for(let j=1;j<=count;j++){
   g.attack();const f=g.acoustic.effects.at(-1);assert.equal(f.stage,j);assert.equal(f.lines,j);near(g.player.attack,h.comboSteps[j-1].recovery)
   const order=g.damageCastSequence
   if(j===3){assert.equal(f.model,level<50?0:level<100?1:level<150?2:3);advance(g,.075);assert.ok(!g.shots.some(b=>b.damageCast?.order===order));advance(g,.033);const b=g.shots.find(b=>b.damageCast?.order===order);assert.ok(b?.speakerShot);assert.ok(Math.abs(b.vy)<1e-7);assert.ok(!b.assist);assert.equal(b.limit,Math.max(2,Math.min(h.targets,5)))}
   const seen=new Set()
   for(let k=0;k<Math.ceil(g.player.attack/dt)+2;k++){g.step(dt,{});for(const v of g.effects)if(v.kind==='damage'&&v.anchor.order===order)seen.add(v)}
   const counts=new Map();for(const f of seen)counts.set(f.anchor,(counts.get(f.anchor)||0)+1)
   assert.ok([...counts.values()].every(n=>n===j));assert.ok(counts.size<=h.comboSteps[j-1].targets)
   recover(g)
  }
  advance(g,1.21);assert.equal(g.acoustic.basicStage,0);g.attack();assert.equal(g.acoustic.basicStage,1)
 }
})
test('quavers share a cast set, two launches 45ms apart, no target repeats within a cast',()=>{
 const g=setup(150);g.attack();recover(g);g.attack();const order=g.damageCastSequence,first=g.shots.find(b=>b.damageCast.order===order);assert.ok(first)
 const own=()=>g.shots.filter(b=>b.damageCast.order===order)
 advance(g,.05);const second=own().find(b=>b!==first);assert.ok(second);assert.equal(first.castTargets,second.castTargets);assert.equal(first.damageCast,second.damageCast)
 const seen=new Set();for(let i=0;i<480;i++){g.step(dt,{});for(const f of g.effects)if(f.kind==='damage'&&f.anchor.order===order)seen.add(f)}
 const counts=new Map();for(const f of seen)counts.set(f.anchor,(counts.get(f.anchor)||0)+1)
 assert.ok(counts.size>0);assert.ok([...counts.values()].every(n=>n===2));assert.ok(counts.size<=first.targetLimit)
})
test('X/V/B/D preserve native damage, hit schedules, cooldown and lethal visuals at all unlocked tiers',()=>{
 for(const level of levels)for(const slot of [0,1,2,5])for(const dir of [-1,1]){
  if(level<unlock(slot))continue
  const g=setup(level,dir),h=spell(g.s,slot),m=g.enemies[0]
  if(slot===1){g.enemies[1].boss=true;g.enemies[1].x=m.x+dir*10}
  const before=g.s.mp
  if(slot===2){g.skillCD[2]=0;assert.ok(g.acoustic.autoB(),'B auto-cast fired')}else g.special(slot) // v57.00: B no longer casts on press
  const f=g.acoustic.effects.at(-1);assert.ok(f);assert.equal(f.tier,acousticTier(level,slot));assert.equal(f.lines,h.lines);assert.equal(g.s.mp,before-h.mp)
  if(slot===2)assert.equal(g.player.attack,0,'v57.00: the auto-cast imposes no attack lock');else near(g.player.attack,h.recovery)
  near((slot===0?g.cooldowns[3]:g.skillCD[slot]),h.cooldown||h.recovery)
  assert.equal(f.times.length,h.lines);f.times.forEach((v,i)=>near(v,h.delay+i*h.tick));assert.ok(f.group.length<=h.targets)
  if(slot===0)assert.equal(f.seed,1703+f.tier*31)
  if(slot===1){assert.equal(f.focus,g.enemies[1]);assert.equal(f.group.length,1)}
  const hits=[];const strike=g.strike.bind(g);g.strike=(m,amount,...rest)=>{hits.push({m,amount,time:g.time});return strike(m,amount,...rest)}
  advance(g,h.recovery+.05);assert.equal(hits.length,h.lines*f.group.length)
  for(const m of f.group){const a=hits.filter(x=>x.m===m);near(a.reduce((n,v)=>n+v.amount,0),h.power*(m.boss?h.move.boss||1:1),1e-5);a.forEach((v,i)=>near(v.time,f.times[0],dt+1e-6))} // v50.37: all lines land at the first beat (was f.times[i] per line)
  const lethal=setup(level,dir,1);if(slot===2){lethal.skillCD[2]=0;assert.ok(lethal.acoustic.autoB(),'B auto-cast fired')}else lethal.special(slot);const lf=lethal.acoustic.effects.at(-1),seen=new Set();for(let i=0;i<Math.ceil((h.recovery+.1)/dt);i++){lethal.step(dt,{});for(const q of lethal.effects)if(q.kind==='damage')seen.add(q)}
  assert.equal(seen.size,h.lines*lf.group.length);assert.equal(lethal.s.total,lf.group.length)
 }
})
test('Double Time multiplies pre-buff speed by 1.30 within 300% cap; Not Therapy and Bass Boost preserve native timers and physics',()=>{
 for(const level of levels){
  const g=setup(level)
  // xxRome rebalance 2026-12-22: Double Time is a flat +30% attack speed — the
  // pre-buff speed multiplier (1 + speed/100) x 1.30, pct stored in
  // skill-numbers/scoopen.js (A module buff.base). No more doubling.
  if(level>=20){const h=spell(g.s,3),speed=values(g.s).speed;g.special(3);assert.equal(h.value,30);near(g.s.boosts[0],h.duration);assert.equal(attackSpeed(g.s,values(g.s)),Math.min(300,speed+30*(100+speed)/100));assert.equal(attackSpeed(g.s,{speed:200}),290);assert.equal(attackSpeed(g.s,{speed:300}),300);recover(g)}
  if(level>=30){const h=spell(g.s,4);g.special(4);near(g.s.boosts[1],h.duration);assert.ok(h.value>=5);recover(g)}
  if(level>=10){const m=mobility(g.s),x=g.player.x;g.s.mp=g.maxMP;const mp=g.s.mp;assert.ok(g.mobility());near(g.s.mp,mp-8);near(g.player.vy,-m.rise);near(g.s.motionCD,.8);assert.ok(!g.mobility());advance(g,.36);near(g.player.x-x,m.distance,1e-5);assert.equal(g.visuals.find(f=>f.path).duration,.69);assert.ok(g.player.y<0);advance(g,.4);assert.ok(!g.visuals.some(f=>f.path))} // v52.03: C cooldown is the standard 0.8s (was 1)
 }
})
test('held MT1/ST, world anchoring, locked targets and reset on map/hero transitions',()=>{
 const g=setup(150);g.step(dt,{acousticMT1:true});assert.equal(g.acoustic.effects.at(-1).slot,0);advance(g,2,{acousticST:true});assert.ok(g.acoustic.effects.some(f=>f.slot===1))
 g.select(0);assert.equal(g.acoustic.effects.length,0);assert.ok(!g.events.some(e=>e.kind==='scoopen'));assert.ok(!g.shots.some(b=>b.acoustic))
 g.select(3);g.player.attack=0;g.skillCD.fill(0);g.s.mp=g.maxMP;g.special(5);const f=g.acoustic.effects.at(-1);assert.equal(f.worldWidth,g.zone.length);assert.equal(f.x,g.player.x);g.load();assert.equal(g.acoustic.effects.length,0);assert.equal(g.events.length,0)
})
test('skill names and combo metrics use approved evolution and unlocked stages',()=>{
 for(const level of levels){const g=setup(level);const ui=skillsPanel(g,defaults);assert.match(ui,/Do Re Mi/);assert.match(ui,/Loud Loud/);assert.match(ui,/Screeeee/);assert.match(ui,/Loud Boom/);assert.match(ui,/Double Time/);assert.match(ui,/Not Therapy/);assert.match(ui,/Concert ByeBYe/);assert.match(ui,/Bass Boost/);assert.equal(spell(g.s,6).comboSteps.length,level<10?2:3)}
})

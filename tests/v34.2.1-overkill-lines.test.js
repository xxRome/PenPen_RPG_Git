import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {rehearsal} from '../dist/js/combat/rehearsal.js'
import {spell} from '../dist/js/progression/progression.js'
import {DAMAGE_LIFETIME,damageOpacity} from '../dist/js/combat/damage-text.js'
import {damagePosition,orderCombatEffects} from '../dist/js/render/renderer.js'

const dt=1/120
const labels=g=>g.effects.filter(f=>f.kind==='damage')
const rewards=g=>g.effects.filter(f=>f.kind==='reward')
const step=(g,n=1)=>{for(let i=0;i<n;i++){g.step(dt,{});if(g.s?.respawns)for(const k of Object.keys(g.s.respawns))delete g.s.respawns[k]}} // v53: respawns stubbed in this harness — regular respawn dropped to 3s, inside several capture windows below (e.g. Solar Piercer's 3.6s hold-stream window); a respawned mob would re-enter the stream and add lines that are not the cast's. Kills stay dead here exactly as they did when the wait was 4s; game respawn behaviour is untouched and covered elsewhere.
const capture=(g,seconds)=>{
  const seen=new Set(labels(g)),paid=new Set(rewards(g))
  for(let i=0;i<Math.ceil(seconds/dt);i++){
    step(g)
    for(const f of labels(g))seen.add(f)
    for(const f of rewards(g))paid.add(f)
  }
  return {lines:[...seen],paid:[...paid]}
}
const snapshot=g=>structuredClone(g.s)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`)
function arena(id=0,level=150,dir=1,hp=1e12){
  const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(id);g.s.sharedBuild.learned={0:150,1:150,2:150,3:150,4:150,5:150,6:150} // skill-numbers rework: max Skill Lv (calibration anchor)
  const m={...g.enemies[0],id:100,x:1400+dir*100,y:0,base:0,w:74,hp,max:hp,stun:0,bound:0,confused:0,speed:0,aggro:false,reserved:false}
  Object.assign(g.player,{x:1400,y:0,dir,immune:100,attack:0,grounded:true,vy:0})
  g.map={...g.map,platforms:[],solids:[],coins:[],stamps:[],chests:[]}
  g.enemies=[m];g.patrol=()=>{};g.loot=()=>{};g.effects=[];g.s.mp=g.maxMP
  return {g,m}
}
const groupTrace=lines=>{
  const groups=new Map()
  for(const f of lines){if(!groups.has(f.anchor))groups.set(f.anchor,[]);groups.get(f.anchor).push(f.spawnedAt)}
  return [...groups.values()].map(a=>a.map(t=>t.toFixed(7)))
}

test('all nine classes, all five damaging slots and both directions retain hit counts and exact timing on one-hit kills',()=>{
  for(let id=0;id<9;id++)for(const slot of [6,0,1,2,5])for(const dir of [-1,1]){
    // Pengy's basic strikes synchronously on keypress; configure HP before casting.
    const create=hp=>{
      if(id===7&&slot===6){const {g}=arena(id,150,dir,hp);g.attack();return g}
      const g=rehearsal(id,slot,150,dir);for(const m of g.enemies)m.hp=hp;return g
    }
    const durable=create(1e10),fragile=create(1)
    const skill=spell(durable.s,slot),expected=skill.combo?skill.comboSteps[0].lines:skill.lines
    for(const g of [durable,fragile]){g.patrol=()=>{};g.loot=()=>{};if(slot!==2)g.skillCD[2]=9999} // v57.00: MT2 held on cooldown for the other slots — their casts pulse the auto-cast trigger and B's hits would join the trace
    const duration=id===7&&slot===5?3.6: // v52.04: Pengy D's lines land on her restored authored schedule (busy 3.0: first line 2.15s, last ~3.2s)
    id===4&&slot===5?4.7:id===6&&slot===5?3.6:id===4&&slot===2?2.2:id===8&&slot===5?3.6: // v38.21: D's finale lands at 0.74*T = 4.44s at Lv150 (pack §9) // v38.31: Pengu D's wash pulses land over (1.95+1.2)*k ≈ 2.86s at Lv150 — the window must cover the whole wave span // v52.03: Pinkypen D (Cityfall) keeps its kit timeline (first impact ~1.1s, finale ~2.78s, v38.24) — the generic spell-schedule window no longer covers it now that the headline tick is capped to the standard cast
    id===7&&slot===2?3.6: // v38.19: Bed Drop's waves land over 1.84s (pack §6)
    id===7&&slot===0?3:id===1?6:id===0?3.6:id===2&&slot===2?2.6:id===2&&slot===5?4.2:slot===6?1.6:skill.delay+(skill.lines-1)*skill.tick+.3 // v37.7: Starfall's collapse line lands .59s after the cast ends; the window must cover it in both runs. v37.8: Everything ByeBye's final line lands at 2.87s at Lv150. v37.19: Pengy B's lines land as the last carousel wave launches — the final line is at 3.43s at Lv150
    const old=durable.s.total,before=0
    const a=capture(durable,duration),b=capture(fragile,duration),name=`class ${id}, slot ${slot}, dir ${dir}`
    assert.ok(a.lines.length>0,name)
    // v36.9: Pinkypen's Big Chess schedule is attack-speed-scaled, so
    // its multi-stage bursts no longer align with this test's fixed window;
    // for it, the retained-hits invariant is that every fragile-run label
    // still lands at the same time as in the durable run (a prefix match).
    if(id===8&&slot===2){
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===0&&slot===0){
      // Round 30 (v38.16): BananaRain is a zone skill — strikes hit
      // whatever stands in their column at fall time. Once the fragile
      // target dies it leaves the field, so its landed labels are a
      // prefix of the durable run's (same treatment as the V stream).
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===4&&slot===5){
      // v38.21: Goodnight ByeBye's falls only strike standing targets —
      // once the fragile target dies it leaves the fall columns, so its
      // landed labels are a prefix of the durable run's.
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===4&&slot===2){
      // v38.19: Bed Drop falls only strike standing targets — once
      // the fragile target dies it leaves the fall columns, so its
      // landed labels are a prefix of the durable run's.
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===8&&slot===5){
      // v52.03: Cityfall's settle-chunk lines only strike standing
      // targets (same family as Bed Drop's falls) — the fragile target
      // dies at the first impact and takes no chunk line, so its trace
      // is a prefix of the durable run's. (Under the old 2.7s adapter
      // clock the chunk line still registered on the fragile run; on
      // the standard 1.50s cast it no longer does.)
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===6&&slot===0){
      // v50.31 (xxRome, via skill-names chat): Splash Splash lines x4 —
      // every line strike pushes the LIVE target, so with 4x pulses the
      // durable target is carried along the wave and its later pulse
      // timings diverge from the unpushed fragile run. The retained
      // invariant (same family as the prefix cases): every fragile-run
      // label time still occurs in the durable run.
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===6&&slot===5){
      // v38.31: Seafood ByeBye's wash pulses are distance-timed and
      // every hit pushes a LIVE target 100px away from the slam point, so a
      // durable target can be pushed out of a later pulse's reach that the
      // unpushed fragile corpse still takes: the durable trace is a subset
      // of the fragile trace (the reverse of the usual prefix family).
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&durable.every(t=>fragile.includes(t)),name)
    }else if(id===4&&slot===0){
      // v38.18: Many Penpen marchers hit on contact — once the
      // fragile target dies, later marchers land overkill strikes on
      // it only while it remains in their path; the fragile trace is
      // a prefix of the durable run's.
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===0&&slot===1){
      // v37.11: Solar Piercer is a hold-stream, not a scheduled volley —
      // once the fragile target dies the stream re-aims (here: no target),
      // so the fragile trace is a prefix of the durable trace.
      const durable=groupTrace(a.lines).flat(),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>durable.includes(t)),name)
    }else if(id===0&&slot===5){
      // v37.13: Bedroom Barrage rain lobs pick random targets, so the
      // traces diverge by design; the schedule-driven finale (3.22s)
      // lands on the same step in both runs — assert a shared label
      // time at/after the finale age.
      // v50.37: delivery is first-contact now — the fragile target's
      // full lines (overkill labels included) land at the first lob
      // contact (or the finale blast if no lob reached it), so every
      // fragile label sits at/before the finale age; the old shared
      // >3s finale label no longer exists.
      const durable=new Set(groupTrace(a.lines).flat()),fragile=groupTrace(b.lines).flat()
      assert.ok(fragile.length>0&&fragile.every(t=>parseFloat(t)<=3.3),name)
    }else assert.deepEqual(groupTrace(b.lines),groupTrace(a.lines),name)
    for(const times of groupTrace(b.lines))if(id===1&&[2,5].includes(slot))assert.ok(times.length>0&&times.length<=expected);else if(id===2&&slot===2)assert.ok(times.length>0&&times.length<=expected,name+' (Starfall: rain share per target, finisher lines single-target)');else if(id===0&&slot===6)assert.equal(times.length,2,name+' (BananaPew: hits land as 2 stacked lines, pack round 32)');else if(id===0&&slot===2)assert.equal(times.length,9,name+' (Laundry Cyclone: v50.37 — all lines land at the first wash tick; v57.00: 9 standard Tier VII lines, was 3)');else if(id===0&&slot===0)assert.ok(times.length>0&&times.length%3===0,name+' (BananaRain zone strikes: per-target lines = strikes crossed x 3 stacked lines, round 30/32)');else if(id===0&&slot===1)assert.ok(times.length>0&&times.length<=groupTrace(a.lines).flat().length,name+' (Solar Piercer stream: fragile run stops at the kill)');else if(id===0&&slot===5)assert.ok(times.length>0&&times.length<=groupTrace(a.lines).flat().length,name+' (Bedroom Barrage: random rain share per target + the finale line)');else if(id===8&&slot===2)assert.ok(times.length>0&&times.length<=groupTrace(a.lines).flat().length);else if(id===4&&slot===6)assert.equal(times.length,1,name+' (Pillows: one projectile, one line, full step amount — pack §3)');else if(id===4&&slot===0)assert.ok(times.length>=1&&times.length<=2,name+' (Many Penpen step 1: the 2 marchers each pay their split share once)');else if(id===4&&slot===1)assert.equal(times.length,1,name+' (Sweet Dreams step 1: exactly 1 arc — pack §5)');else if(id===4&&slot===2)assert.ok(times.length>=1&&times.length<=9,name+' (Bed Drop: v57.00 — the first fall pays the whole set all 9 standard lines at once)');else if(id===4&&slot===5)assert.ok(times.length>=1&&times.length<=expected+1,name+' (Goodnight ByeBye: rain falls that crossed it, plus the finale line — pack §9)');else if(id===6&&slot===0)assert.ok(times.length>=1&&times.length<=expected,name+' (Splash Splash: travelling wave — per-target lines = the pulses whose bands crossed it, v38.28)');else if(id===6&&slot===2)assert.ok(times.length>=1&&times.length<=expected,name+' (Big Splash: per-target lines = line 0 (landing) plus the lines whose eruption columns it actually overlaps — pack §2.4, v38.29)');else if(id===6&&slot===5)assert.ok(times.length>=1&&times.length<=expected,name+' (Seafood ByeBye: per-target lines = the wash pulses whose reach covered it when they fired — pack §1C, v38.31)');else assert.equal(times.length,expected,name)
    assert.equal(fragile.s.total-before,groupTrace(b.lines).length,name)
    assert.equal(b.paid.length,groupTrace(b.lines).length,name)
    assert.equal(durable.s.total,old,name)
  }
})

test('all Kujipen combo steps preserve simultaneous impact lines on lethal targets',()=>{
  for(const level of [1,10,20,30,60,100,150])for(const dir of [-1,1]){
    const {g,m}=arena(2,level,dir,1),skill=spell(g.s,6)
    for(const c of skill.comboSteps){
      // New enemy object for every step, as with a real respawn.
      const target={...m,hp:1,max:1,aggro:false};g.enemies=[target];g.effects=[]
      const before=g.s.total;g.attack();const cast=g.twinFang.active.damageCast
      step(g,Math.ceil(g.twinFang.active.duration/dt))
      const lines=labels(g).filter(f=>f.anchor.order===cast.order)
      assert.equal(lines.length,c.lines,`${level}/${dir}/${c.step}`)
      assert.equal(new Set(lines.map(f=>f.spawnedAt)).size,1)
      assert.equal(g.s.total,before+1);assert.equal(rewards(g).length,1)
      while(g.player.attack>1e-8)step(g)
    }
  }
})

test('Solar Piercer stream labels stop at an external kill (no scheduled lines to continue)',()=>{
  // v37.11: V is an open-ended hold-stream, not a scheduled volley. A
  // target killed before the first impact takes no labels; a target
  // killed after the first impact keeps only the labels of shots that
  // were already in flight — the stream re-aims instead of paying out
  // a fixed line schedule on the corpse.
  for(const hitFirst of [false,true]){
    const {g,m}=arena(0),skill=spell(g.s,1);g.special(1)
    if(hitFirst){while(!labels(g).length)step(g);assert.ok(m.hp>0)}
    const external=g.beginDamageCast(),before=g.s.total
    g.strike(m,1e15,0,1,false,{crit:0},external)
    const result=capture(g,skill.delay+(skill.lines-1)*skill.tick+1)
    const own=result.lines.filter(f=>f.anchor.order!==external.order)
    if(hitFirst)assert.ok(own.length>=1&&own.length<=2,`in-flight labels ${own.length}`)
    else assert.equal(own.length,0)
    assert.equal(g.s.total,before+1);assert.equal(result.paid.length,1)
  }
})

test('cosmetic overkill does not change gameplay state, boss rewards, equipment, critical RNG, contact or training stats',()=>{
  for(const boss of [false,true]){
    const {g,m}=arena(0,150,1,1);m.boss=boss
    let calls=0,training=0,events=0;g.random=()=>{calls++;return 0};g.onTrainingHit=()=>training++;g.emit=()=>events++
    const c=g.beginDamageCast(),stats={crit:100,critDamage:150,bossFactor:1}
    g.strike(m,100,0,1,false,stats,c)
    assert.equal(g.s.total,1);assert.equal(rewards(g).length,1);assert.equal(training,1)
    const state=snapshot(g),mob=structuredClone(m),rng=calls,emitted=events,flashes=g.flashes.length
    const originalRandom=Math.random
    try{
      Math.random=()=>{throw new Error('cosmetic lines used global RNG')}
      for(let i=1;i<12;i++)g.strike(m,100+i,8,1,false,stats,c)
    }finally{Math.random=originalRandom}
    assert.deepEqual(g.s,state);assert.deepEqual(m,mob);assert.equal(calls,rng);assert.equal(events,emitted);assert.equal(training,1);assert.equal(g.flashes.length,flashes)
    assert.equal(labels(g).length,12);assert.ok(labels(g).every(f=>f.critical));assert.equal(rewards(g).length,1)
    if(boss){assert.equal(g.s.bossHP,null);assert.equal(g.s.bossCleared,true);assert.ok(g.s.bossRespawn>0)}
    const other=g.beginDamageCast();g.strike(m,100,0,1,false,stats,other);g.strike(m,100,0,1,false,stats)
    assert.equal(labels(g).length,12);assert.deepEqual(g.s,state)
  }
})

test('post-death scheduled leech and status effects remain inactive',()=>{
  // Use all actual skills with a leech flag; first impact kills, later visual
  // hits must not restore HP or apply the final-hit effects to the corpse.
  let checked=0
  for(let id=0;id<9;id++)for(const slot of [0,1,2,5]){
    const {g,m}=arena(id,150,1,1),h=spell(g.s,slot)
    if(!h.move.leech||h.lines<2)continue
    checked++;g.s.hp=1;g.special(slot)
    while(m.hp>0)step(g)
    const hp=g.s.hp,stun=m.stun,bound=m.bound,confused=m.confused,x=m.x
    const end=h.delay+(h.lines-1)*h.tick
    while(g.time<end+.03)step(g)
    assert.equal(g.s.hp,hp);assert.equal(m.stun,stun);assert.equal(m.bound,bound);assert.equal(m.confused,confused);assert.equal(m.x,x)
  }
  assert.ok(checked>0)
})

test('damage lines keep lifetime, rise, spacing and cast order even after death and through a crowded effect pool',()=>{
  const {g,m}=arena(0,150,1,1),c=g.beginDamageCast(),stats={crit:0}
  g.effects=Array.from({length:950},()=>({kind:'spark',life:5,max:5,x:0,y:0,vx:0,vy:0}))
  g.strike(m,100,0,1,false,stats,c)
  for(let i=1;i<12;i++)g.strike(m,100,0,1,false,stats,c)
  const a=labels(g);assert.equal(a.length,12);assert.ok(a.every(f=>f.life===DAMAGE_LIFETIME&&f.max===.8&&f.anchor===a[0].anchor))
  assert.deepEqual(orderCombatEffects(a,g.time,1).map(f=>f.index),[11,10,9,8,7,6,5,4,3,2,1,0])
  const y=damagePosition(a[11],g.time,1).y
  step(g,24);close(damagePosition(a[11],g.time,1).y,y-7.5);close(damageOpacity(a[11].life),1)
  step(g,48);close(damageOpacity(a[11].life),.2/.48)
  step(g,25);assert.equal(labels(g).length,0)
})

test('respawn with same spawn ID is not treated as original target by delayed visual-only hits',()=>{
  const {g,m}=arena(0,150,1,1),cast=g.beginDamageCast(),stats={crit:0}
  g.strike(m,100,0,1,false,stats,cast)
  const replacement={...m,hp:1000,max:1000,aggro:false};g.enemies=[replacement]
  const before=snapshot(g)
  g.strike(m,100,0,1,false,stats,cast)
  assert.deepEqual(g.s,before);assert.equal(replacement.hp,1000);assert.equal(replacement.aggro,false)
  assert.equal(cast.landed.has(replacement),false)
  assert.equal(cast.targets.get(m).lines.length,2)
})

test('minimum-1 damage floor: sub-1 lines deal exactly 1, normal lines unchanged',()=>{
  // Base-offset/floor pass (Balancing, xxRome 2026-12-23): the floor sits
  // in strike() after every multiplier. A line computing to 0.4 must deal
  // exactly 1; a line computing to 17.3 must still deal exactly 17.
  const {g,m}=arena(0,1)
  const stats={...g.attackStats,crit:0}
  const hp0=m.hp
  g.strike(m,0.4,0,1,false,stats,g.beginDamageCast()) // amount x scale = 0.4 -> rounds to 0 without the floor
  assert.equal(hp0-m.hp,1)
  const hp1=m.hp
  g.strike(m,17.3,0,1,false,stats,g.beginDamageCast())
  assert.equal(hp1-m.hp,17)
  const hp2=m.hp
  g.strike(m,0.01,0,1,false,stats,g.beginDamageCast()) // fractional follower/tick-style line
  assert.equal(hp2-m.hp,1)
  const z=arena(0,1),zm=z.m,zhp=zm.hp
  z.g.strike(zm,0,0,1,false,{...z.g.attackStats,crit:0},z.g.beginDamageCast()) // zero-amount touch: not a damage line, stays 0 (v33 aggro contract)
  assert.equal(zhp-zm.hp,0); assert.equal(zm.aggro,false)
})

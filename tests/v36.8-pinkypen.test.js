import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {spell} from '../dist/js/progression/progression.js'
import {bottomOff} from '../dist/js/combat/pinkypen-skills.js'

// v36.8 Pinkypen kit (PINKYPEN_IMPLEMENTATION.md). Batch 1: Z + X.
const at=(stage,level,extra={})=>{
  const s=new Adventure(null,()=>{},dice(71)).s
  Object.assign(s,blankStop(),{stage,level,xp:0,finished:true,id:8,mp:9999},extra)
  const g=new Adventure(s,()=>{},dice(71))
  g.s.mp=9999
  return g
}
const steps=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
function nearMob(g,dx=120){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)||g.enemies[0]
  assert.ok(m,'map has a mob')
  Object.assign(g.player,{x:m.x-dx,y:m.y,dir:1,grounded:true,action:null,motion:null})
  return m
}

test('Z chain cycles the level-unlocked stages and restarts',()=>{
  for(const [level,max] of [[1,2],[10,3],[20,4],[50,5],[150,5]]){
    const g=at(1,level),seen=[]
    for(let c=0;c<max+1;c++){
      let ok=false
      for(let w=0;w<120&&!ok;w++){ok=g.kit.cast(6);if(!ok)g.step(1/60,{})}
      assert.ok(ok,'cast '+(c+1)+' Lv'+level)
      const pr=g.kit.projectiles.filter(p=>p.kind==='z').at(-1)
      seen.push(pr.stage+1)
      steps(g,4)
    }
    assert.deepEqual(seen,[...Array(max).keys()].map(i=>i+1).concat(1),'Lv'+level+' chain')
  }
})

test('Z damage lands on object arrival, not on cast, and the object rests exactly on the ground',()=>{
  const g=at(1,60),m=nearMob(g,150),hp0=m.hp
  assert.ok(g.kit.cast(6))
  steps(g,10) // still lifting (0.20s lift at stage 1)
  assert.equal(m.hp,hp0,'no hit during lift')
  let pr=null
  for(let i=0;i<200&&!pr;i++){g.step(1/60,{});const q=g.kit.projectiles.find(p=>p.kind==='z');if(q&&q.phase==='settle')pr=q}
  assert.ok(pr,'projectile settled')
  steps(g,20) // staggered damage lines resolve
  assert.ok(m.hp<hp0,'hit landed after arrival')
  const bottom=pr.y+bottomOff(pr.w,pr.h,pr.rot,pr.pad)
  assert.ok(Math.abs(bottom-pr.ground)<=0.6,'visible bottom on ground line: '+bottom+' vs '+pr.ground)
  steps(g,200)
  assert.equal(g.kit.projectiles.length,0,'projectile cleaned up')
  assert.equal(g.kit.effects.length,0,'particles drained')
})

test('X grab lifts mobs to the overhead cluster, smash lands them diagonally ahead, NO cooldown (v38.23 delta §4)',()=>{
  const g=at(1,60)
  const mobs=g.enemies.filter(e=>e.hp>0&&!e.boss).slice(0,3)
  assert.ok(mobs.length>=2,'need mobs')
  mobs.forEach((m,i)=>Object.assign(m,{x:g.player.x+140+i*70,y:g.player.y,hp:100000,max:100000}))
  g.player.dir=1
  const hp0=mobs.map(m=>m.hp),gy0=mobs.map(m=>m.y)
  assert.ok(g.kit.cast(0))
  assert.equal(g.kit.xPhase,'lift')
  steps(g,30) // 0.5s > 0.45s lift
  for(const m of mobs){
    assert.ok(Math.abs(m.x-g.player.x)<95,'mob clustered overhead: '+(m.x-g.player.x))
    assert.ok(m.y<g.player.y-200,'mob lifted high: '+m.y)
  }
  assert.equal(g.kit.xPhase,'hold')
  assert.ok(mobs.some((m,i)=>m.hp<hp0[i]),'lift hit line applied')
  const px=g.player.x
  assert.ok(g.kit.cast(0)) // manual smash
  assert.equal(g.kit.xPhase,'smash')
  steps(g,36)
  assert.equal(g.kit.xPhase,'idle')
  for(const m of mobs)assert.ok(m.x-px>=130&&m.x-px<=430,'smashed mob landed diagonally ahead: '+(m.x-px))
  steps(g,90)
  // The pack's ground rule: a smashed mob may hover/bob with its own mob
  // physics afterwards, but it must never end up BELOW the ground line.
  // (Impact-frame exactness is pinned in v38.23 on a flat map.)
  for(const m of mobs)assert.ok(m.y<=0.5,'smashed mob never below the ground line: '+m.y)
  // v38.23: the 2.5 s cooldown is gone — a fresh grab starts immediately.
  g.s.mp=g.maxMP
  assert.ok(g.kit.cast(0),'no cooldown: instant recast accepted')
  assert.equal(g.kit.xPhase,'lift')
})

test('X auto-throws at hold expiry and whiffs safely with no targets',()=>{
  const g=at(1,60)
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  Object.assign(m,{x:g.player.x+200,y:g.player.y,hp:100000,max:100000}); g.player.dir=1
  assert.ok(g.kit.cast(0))
  steps(g,30+130) // lift + full 1.2s hold + smash flight
  assert.equal(g.kit.xPhase,'idle','auto-smash completed the cycle')
  const g2=at(1,60)
  for(const e of g2.enemies)Object.assign(e,{x:g2.player.x-900,y:e.y}) // everything behind
  g2.player.dir=1
  const mp=g2.s.mp
  assert.equal(g2.kit.cast(0),false,'no targets ahead: no cast')
  assert.equal(g2.s.mp,mp,'no MP spent on whiff')
})

test('spell data carries the new kit names and combo steps',()=>{
  const g=at(1,60)
  assert.equal(spell(g.s,6).name,'Throw Throw IV')
  assert.equal(spell(g.s,6).comboSteps.length,5)
  assert.equal(spell(g.s,0).name,'Grab Throw IV')
  assert.equal(spell(g.s,1).name,'Chess IV')
  assert.equal(spell(g.s,2).name,'Big Chess IV')
  assert.equal(spell(g.s,2).cooldown,8) // v57.00: B cooldown is the MT2 standard 8s (was 4)
  assert.equal(spell(g.s,3).name,"Big Brain IV")
  assert.equal(spell(g.s,5).name,'Throw ByeBye IV')
})

// ---- Batch 2: V Chess + B Big Chess ----
function loneTarget(g,dx=300){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  for(const e of g.enemies)if(e!==m)Object.assign(e,{x:g.player.x-1500,y:e.y})
  Object.assign(m,{x:g.player.x+dx,y:g.player.y,hp:100000000,max:100000000}) // Lv60 kit damage legitimately one-shots stage mobs
  g.player.dir=1
  return m
}
test('V traps a target, cycles piece moves while held, ends after release',()=>{
  const g=at(1,60),m=loneTarget(g),hp0=m.hp
  assert.ok(g.kit.cast(1))
  assert.equal(g.kit.vSess.target,m)
  steps(g,55,{barrage:true}) // move 1 contact at ~0.64s
  assert.ok(m.hp<hp0,'knight fork hit on contact')
  assert.ok(g.kit.vSess,'session alive while held')
  steps(g,300,{barrage:true}) // ~5s: full cycle incl. book finisher
  assert.ok(m.hp<hp0-500,'multiple moves + finisher landed: '+Math.round(m.hp)) // Rebalanced 35pct: V rate cut to x0.128 of before (D-cap coupling), so the Lv60 cycle damage floor drops from 3000 to 500; behaviour assertions unchanged
  for(let i=0;i<70&&g.kit.vSess;i++)g.step(1/60,{}) // released: current move finishes, session ends
  assert.equal(g.kit.vSess,null,'session ended after release')
  // v37.28: a mid-cycle interruption leaves a grace pending, so an
  // immediate re-press resumes the sequence; only a finisher-boundary
  // end (no pending) still hits the 0.4s recast cooldown.
  if(g.kit.cast(1)){
    assert.ok(g.kit.vSess,'immediate re-press resumed inside the grace window')
  }else{
    steps(g,40,{barrage:true})
    assert.ok(g.kit.cast(1),'recast after cooldown')
  }
})
test('V needs a target and B runs strikes, collapse and finale on an 8s cooldown',()=>{ // v57.00: the MT2 standard cooldown (was 4s)
  const g=at(1,60)
  for(const e of g.enemies)Object.assign(e,{x:g.player.x-1500,y:e.y})
  assert.equal(g.kit.cast(1),false,'no target in range: no session')
  const m=loneTarget(g,180),hp0=m.hp // on a tier-III strike column (board centre +180)
  assert.ok(g.kit.cast(2))
  assert.equal(Math.round(g.skillCD[2]),8) // v57.00: 8s
  assert.ok(g.kit.bState)
  steps(g,90) // strikes land from 0.35s
  assert.ok(m.hp<hp0,'board strikes hit mobs over the board')
  assert.equal(g.kit.cast(2),false,'still on cooldown from cast') // checked here at ~3.5s — the 8s MT2 cooldown has not elapsed
  steps(g,240) // collapse + finale + fade (~5.5s total)
  assert.equal(g.kit.bState,null,'board cleaned up')
  steps(g,60)
  steps(g,150) // v57.00: the 8s cooldown needs ~2.5s more than the old 4s before this recast
  assert.ok(g.kit.cast(2),'recast once cooldown elapsed')
})

// ---- Batch 3: A/S buffs, D Throw ByeBye, C Castling Drift ----
test('A and S apply 30s buffs with timers, crit and speed hooks',()=>{
  const g=at(1,60)
  assert.ok(g.kit.cast(3))
  assert.ok(g.s.boosts[0]>29,'A timer on boosts[0]')
  assert.ok(g.kit.cast(4))
  assert.ok(g.s.boosts[1]>29,'S timer on boosts[1]')
  assert.equal(g.kit.cast(3),false,'no double-apply while active')
  steps(g,120)
  assert.ok(g.s.boosts[0]>27&&g.s.boosts[0]<29,'timers tick down')
})
test('D stages the street set, impacts on the ground line, and the HDB shatters into settling chunks',()=>{
  const g=at(1,60),m=loneTarget(g,0)
  Object.assign(m,{x:g.player.x}) // ulti centring (xxRome, 2026-12-26): D drops on the player, not player + dir*330
  const hp0=m.hp
  assert.ok(g.kit.cast(5))
  assert.equal(Math.round(g.skillCD[5]),40) // v52.03: D cooldown is the standard 40s (was 30)
  const ds=g.kit.dState
  assert.ok(ds&&ds.objs.length===3,'tier III set: tank + MRT + HDB finale')
  let sawChunks=false,maxSink=0
  for(let i=0;i<600&&(g.kit.dState||i<60);i++){
    g.step(1/60,{})
    const d=g.kit.dState
    if(d&&d.chunks.length){sawChunks=true
      for(const ch of d.chunks){const fin=d.objs.find(o=>o.finale);if(fin)maxSink=Math.max(maxSink,(ch.y+ch.h/2)-fin.ground)}}
  }
  assert.ok(sawChunks,'finale shattered into chunks')
  assert.ok(maxSink<=30.5,'chunks never sink below the ground line (pile allowance): '+maxSink)
  assert.ok(m.hp<hp0,'street set / finale damaged mobs near the fall zone')
  assert.equal(g.kit.dState,null,'ulti state fully cleaned up')
})
test('C dashes the tier distance, sets its cooldown, and works from the mobility route',()=>{
  const g=at(1,60)
  g.player.dir=1
  const x0=g.player.x
  assert.ok(g.mobility())
  steps(g,25)
  assert.ok(g.player.x>x0+300,'dashed forward: '+(g.player.x-x0))
  assert.ok(g.s.motionCD>0.3&&g.s.motionCD<0.8,'motion cooldown running (standard 0.8s minus elapsed): '+g.s.motionCD) // v52.03: C cooldown is the standard 0.8s at every tier (was the 1.0-1.76 ladder)
  assert.equal(g.mobility(),false,'blocked during cooldown')
  const g2=at(1,5)
  assert.equal(g2.mobility(),false,'locked before level 10')
})

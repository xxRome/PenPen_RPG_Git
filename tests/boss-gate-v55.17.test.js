// v55.17 — gate revisit (xxRome's follow-up ruling after the boss
// rollout; plan: boss-mechanics/BOSS_PLAN_ALL_LINES.md "Follow-up
// after the rollout").
//
// FINDING (step 1 of the pack): the 130 px vertical row band in
// game.js patrol() (`nearby` / `active`) is the legacy mob
// activation rule — in the engine since v30.10, long before the
// boss standard existed. It is the ONLY thing that stops a boss
// from running its pattern against a player who never engaged:
// the pack's gate experiment (workspace/penpen-quest/
// v55.17-gate-revisit/nogate-experiment.mjs) removed the band in a
// scratch copy and a Stadium boss ran two full cycles — 4 balls,
// 6 warnings, 4 strikes, 4 real hits — against a player who stood
// untouched on the -185 row for 30 s and never dealt any damage
// (aggro stayed false). Against the shipped code the same scene
// produced zero activity. The pattern clock inherited the band
// verbatim in v55.11/v55.12, so it also froze for ENGAGED players
// fighting from an elevated row, and a player-row Platform warning
// could never snapshot that row (the v55.13 observation).
//
// SHIPPED MECHANISM: patrol() now computes patternActive for
// BOSS_KITS bosses only — the clock runs while the boss is chasing
// and the player is inside the boss's 640 px horizontal activation
// range AND (on the boss's row band OR the boss holds damage aggro,
// m.aggro — set by strike() on any damage line > 0, cleared only on
// respawn). Only stepPatternBoss and its warnings' paint state read
// patternActive; the v55.11 Ball clock, the legacy fan and all
// other mobs keep `active` byte-identical (pinned below).
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {dice} from '../dist/js/core/data.js'
import {BOSS_KITS,platformDamage} from '../dist/js/progression/boss-attacks.js'

const DT=1/60
const near=(a,b,tol)=>Math.abs(a-b)<=tol
// Drive one boss fight headlessly (the v55.12/v55.13 pinning
// pattern): boss pinned at its spawn anchor, player placed by
// `place` each step, `observe` runs after each patrol step.
function bossFight(stageId,seconds,place,observe){
  const base=new Adventure(null,()=>{},dice(71)).s
  const zone=stages[stageId]
  Object.assign(base,{stage:stageId,x:zone.length-800,level:60,hp:999999,bossHP:zone.bossHealth,bossCleared:false,bossRespawn:0})
  const pending=[],events=[]
  const g=new Adventure(base,(kind,v)=>pending.push({kind,v}),dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,zone.name+' boss spawns')
  const anchor=boss.x
  g.enemies=[boss];g.started=true
  const hurts=[];g.hurt=(x,dmg,src)=>hurts.push({t:g.time,dmg,x,src})
  const shots=[],warns=[],strikes=[];let seen=0,lastWarn=null,lastStrike=null
  const placePlayer=place||(()=>{g.player.x=anchor-300;g.player.y=0})
  for(let i=0;i<Math.round(seconds/DT);i++){
    boss.x=anchor;placePlayer(g,boss,anchor)
    g.time+=DT;g.patrol(DT)
    for(const e of pending.splice(0))events.push({t:g.time,...e})
    while(seen<g.shots.length){const s=g.shots[seen++];shots.push({t:g.time,amount:s.amount,speed:s.speed})}
    if(boss.warn&&boss.warn!==lastWarn){lastWarn=boss.warn;warns.push({t:g.time,type:boss.warn.type,fp:JSON.parse(JSON.stringify(boss.warn))})}
    if(!boss.warn)lastWarn=null
    if(boss.strike&&boss.strike!==lastStrike){lastStrike=boss.strike;strikes.push({t:g.time,type:boss.strike.type,dmg:boss.strike.dmg,fp:JSON.parse(JSON.stringify(boss.strike))})}
    if(!boss.strike)lastStrike=null
    observe?.(g,boss,anchor)
  }
  return {g,boss,zone,shots,hurts,events,warns,strikes,anchor}
}

test('v55.17: engaged player on the -185 row gets that row snapshotted (Stadium)',()=>{
  let struck=false,warnHiddenSeen=false,patSamples=[]
  const {boss,warns,strikes,hurts}=bossFight(17,16,(g,boss,anchor)=>{
    if(!struck){g.strike(boss,100);struck=true} // real damage path: this is what sets m.aggro
    g.player.x=anchor-300;g.player.y=-185 // on the -185 segment [2640,3640], 300 px left of the boss
  },(g,boss)=>{
    if(boss.warn?.type==='platform'&&boss.warn.hidden)warnHiddenSeen=true
    if(g.time>4.2&&g.time<6.4)patSamples.push(boss.patT) // after the 4.0 s Ball wrap, before the Platform slot: patT climbs monotonically here
  })
  assert.equal(boss.aggro,true,'the player genuinely engaged (damage aggro held)')
  assert.ok(patSamples.length>10&&patSamples.at(-1)>patSamples[0],'the pattern clock runs while the player is elevated')
  const pw=warns.find(w=>w.type==='platform')
  assert.ok(pw,'a platform warning started while the player was elevated')
  assert.deepEqual([pw.fp.x0,pw.fp.x1,pw.fp.top],[2640,3640,-185],'the warning snapshotted the PLAYER\u2019s elevated row, not the boss\u2019s ground row')
  assert.equal(warnHiddenSeen,false,'the warning stayed painted while the player was elevated')
  const ps=strikes.find(s=>s.type==='platform')
  assert.ok(ps,'the platform strike executed')
  assert.deepEqual([ps.fp.x0,ps.fp.x1,ps.fp.top],[2640,3640,-185],'the strike kept the elevated footprint')
  assert.ok(near(ps.t-pw.t,.9,.04),`warning lasted exactly the locked 0.9 s CCL duration (measured ${ps.t-pw.t})`)
  assert.equal(ps.dmg,platformDamage(86))
  assert.ok(hurts.some(h=>h.dmg===192),'the player standing on the elevated row is hit there (192 at Lv86)')
})

test('v55.17: never-engaged player on the -185 row — no pattern at all (the gate\u2019s protection)',()=>{
  const {boss,shots,warns,strikes,hurts}=bossFight(17,30,(g,boss,anchor)=>{
    g.player.x=anchor-300;g.player.y=-185 // in horizontal range from t=0, never attacks, never on the boss's row
  })
  assert.equal(boss.aggro,false)
  assert.ok(boss.patT==null,'the pattern clock never started')
  assert.equal(shots.length+warns.length+strikes.length+hurts.length,0,'no balls, warnings, strikes or hits against a never-engaged player')
})

test('v55.17: never-engaged player far away on the ground row — no pattern at all',()=>{
  const {boss,shots,warns,strikes,hurts}=bossFight(17,15,(g,boss,anchor)=>{
    g.player.x=anchor-1500;g.player.y=0 // outside the 640 px horizontal activation range
  })
  assert.ok(boss.patT==null)
  assert.equal(shots.length+warns.length+strikes.length+hurts.length,0)
})

test('v55.17: aggro does not extend the horizontal range — clock freezes beyond 640 px and resumes back inside',()=>{
  let phase=0,patFrozen=null,shotsOut=null,shotsAtReturn=null,changedOut=0,changedBack=0,lastPat=null,placedOut=false
  const {boss,shots}=bossFight(17,14,(g,boss,anchor)=>{
    if(phase===0){g.strike(boss,100);g.player.x=anchor-300;g.player.y=0;phase=1;placedOut=false}
    else if(phase===1){g.player.x=anchor-300;g.player.y=0;placedOut=false
      if(g.time>=2){phase=2;patFrozen=boss.patT;shotsOut=g.shots.length}}
    else if(phase===2){g.player.x=anchor-900;g.player.y=0;placedOut=true // aggro held, but outside the horizontal range
      if(g.time>=7){phase=3;shotsAtReturn=g.shots.length}}
    else{g.player.x=anchor-300;g.player.y=0;placedOut=false}
  },(g,boss)=>{
    if(boss.patT==null)return
    if(lastPat!==null&&boss.patT!==lastPat){if(placedOut)changedOut++;else if(phase===3)changedBack++}
    lastPat=boss.patT
  })
  assert.equal(boss.aggro,true)
  assert.equal(changedOut,0,'patT never advanced while the engaged player was out of horizontal range')
  assert.equal(shotsAtReturn,shotsOut,'no ball fired while out of range')
  assert.ok(changedBack>0,'the clock resumes when the player returns inside the range')
  assert.ok(shots.length>=2,'balls fire again after the return (Twin Shot pair)')
})

test('v55.17: mid-warning climb WITH aggro — warning stays painted, strike lands on schedule on the locked ground footprint',()=>{
  let phase=0,warnStart=null,warnFp=null,hiddenSeen=false,strikeT=null
  const {hurts}=bossFight(17,11,(g,boss,anchor)=>{
    if(phase===0){g.strike(boss,100);g.player.x=anchor-300;g.player.y=0
      if(boss.warn?.type==='platform'){warnStart=g.time;warnFp={x0:boss.warn.x0,x1:boss.warn.x1,top:boss.warn.top};phase=1}}
    else{g.player.x=anchor-300;g.player.y=-185 // climb mid-warning and stay up through the strike
      if(boss.warn?.hidden)hiddenSeen=true
      if(boss.strike?.type==='platform'&&strikeT===null)strikeT=g.time}
  })
  assert.deepEqual(warnFp,{x0:0,x1:4000,top:0},'snapshot at warning start was the ground row (player stood there then)')
  assert.equal(hiddenSeen,false,'the warning never hid while the engaged player was elevated')
  assert.ok(strikeT!==null&&near(strikeT-warnStart,.9,.04),`the strike landed exactly 0.9 s after warning start despite the climb (measured ${strikeT-warnStart})`)
  assert.equal(hurts.filter(h=>h.dmg===192).length,0,'the elevated player is NOT hit by the ground-row strike — snapshot semantics unchanged')
  // Contrast pin: the same climb WITHOUT aggro stays frozen — that
  // behaviour is pinned by tests/boss-ccl-v55.13.test.js (player-row
  // Platform test), which passes unchanged.
})

test('v55.17: ground-row regression — Stadium timing and damage byte-identical to v55.16',()=>{
  const {shots,warns,strikes}=bossFight(17,20)
  assert.ok(near(shots[0].t,4.0,.04),`first ball at 4.0 s (measured ${shots[0].t})`)
  assert.ok(near(shots[1].t-shots[0].t,.6,.05),'twin gap 0.6 s')
  const pw=warns.find(w=>w.type==='platform'),ps=strikes.find(s=>s.type==='platform')
  const vw=warns.find(w=>w.type==='vertical'),vs=strikes.find(s=>s.type==='vertical')
  assert.ok(near(ps.t,7.5,.04)&&near(vs.t,10.5,.04),'platform 7.5 s / vertical 10.5 s on the 13.5 s cycle')
  assert.ok(near(ps.t-pw.t,.9,.04)&&near(vs.t-vw.t,.9,.04),'warnings exactly 0.9 s')
  assert.equal(ps.dmg,192);assert.equal(vs.dmg,288)
  assert.ok(shots.every(s=>s.amount===192&&near(s.speed,347,.5)),'ball damage/speed unchanged')
})

test('v55.17: scope — the v55.11 Ball-standard clock did NOT gain the aggro bypass (Punggol Coast)',()=>{
  let struck=false
  const {boss,g}=bossFight(9,12,(g,boss,anchor)=>{
    if(!struck){g.strike(boss,100);struck=true}
    g.player.x=anchor-300;g.player.y=-185 // aggro held, player elevated: pattern bosses would run; the Ball clock must not
  })
  assert.equal(boss.aggro,true)
  assert.ok(!BOSS_KITS.has(9),'Punggol Coast is Ball-standard only, not a pattern kit')
  assert.equal(g.shots.length,0,'no ball fired: the Ball clock keeps the shipped row gate')
  assert.ok(boss.ballT==null,'the Ball clock never started')
  const ground=bossFight(9,12) // control: same boss, player on the ground row
  assert.ok(ground.g.shots.length>=2,'the same boss fires on its 5 s cycle against a ground-row player')
})

test('v55.17: realistic save (hero 9 / Lv151 / boosts) at Stadium + fresh save boot',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  Object.assign(base,{stage:17,id:9,level:151,boosts:[5.1,14.28],hp:999999,bossHP:stages[17].bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'Stadium boss spawns for the realistic save')
  g.enemies=[boss];g.started=true;g.player.x=boss.x-300;g.player.immune=1e9
  for(let i=0;i<Math.round(14/DT);i++){g.time+=DT;g.patrol(DT)}
  assert.ok(g.shots.length>=2,'the pattern produced a Twin Shot pair')
  const fresh=new Adventure(null,()=>{},dice(71))
  assert.ok(fresh.enemies.length>=0,'fresh save boots')
})

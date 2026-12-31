// v55.11 — Ball standard for the four early NEL bosses (xxRome,
// Bosses & mechanics chat; spec boss-mechanics/BOSS_ATTACKS_STANDARD.md).
// Zones 9/3/2/8 only: ONE ball per 5 s cycle, the last 1.0 s of the
// cycle a visible wind-up (boss.ballWindup counts the warning seconds
// left; the renderer paints the charge glow from it), orb speed
// 347 px/s, orb damage = 20 + 2 x zone level (22/26/30/34). The orb's
// `amount` is the damage value — the same field the legacy fan set
// (flat 14 + 5z) — so amount is what these probes pin; the shared
// hurt() scaling downstream is unchanged code. Everything outside
// the four zones must behave byte-identically to v55.10, proven below
// against Boon Keng (a z=2 boss still on the legacy fan) and a
// ranged style-3 mob.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {dice} from '../dist/js/core/data.js'
import {BALL_STANDARD_ZONE_IDS,BOSS_KITS,BALL_CYCLE_SECONDS,BALL_WINDUP_SECONDS,BALL_VELOCITY,ballDamage} from '../dist/js/progression/boss-attacks.js'

const DT=1/60
// Build an Adventure parked in `stageId` with that zone's boss live.
// Positions are pinned every step (boss at its spawn anchor, player
// 300 px to its left, inside the 640 px activation range and outside
// contact range) so the probes isolate the shot logic — the same
// pinning the training dummy uses. Player is immune so contact/hurt
// paths can never end the probe early.
function bossFight(stageId,seconds,{moveAtWindup=false}={}){
  const base=new Adventure(null,()=>{},dice(71)).s
  const zone=stages[stageId]
  Object.assign(base,{stage:stageId,x:zone.length-800,level:60,hp:999999,bossHP:zone.bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,zone.name+' boss spawns')
  const anchor=boss.x
  g.enemies=[boss];g.started=true
  g.player.y=0;g.player.immune=1e9
  const shots=[];let seen=0,windupStart=null,moved=false,midCycleWindup=null
  for(let i=0;i<Math.round(seconds/DT);i++){
    boss.x=anchor;g.player.x=anchor+(moved?250:-300)
    g.time+=DT;g.patrol(DT)
    if(boss.ballWindup>0&&windupStart===null)windupStart=g.time
    if(moveAtWindup&&windupStart!==null&&!moved)moved=true
    if(Math.abs(g.time-2.5)<DT/2)midCycleWindup=boss.ballWindup
    while(seen<g.shots.length){
      const s=g.shots[seen++]
      shots.push({t:g.time,speed:s.speed,amount:s.amount,vx:s.vx,vy:s.vy,
        windupFor:windupStart===null?null:g.time-windupStart,
        angle:Math.atan2(s.vy,s.vx),
        expectedAngle:Math.atan2(g.player.y-35-(boss.y-boss.w*.5),g.player.x-boss.x)})
      windupStart=null
    }
  }
  return {g,boss,zone,shots,midCycleWindup}
}
const angleDiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))

test('v55.11: the standard lives in one tweakable module with the approved values',()=>{
  assert.deepEqual([...BALL_STANDARD_ZONE_IDS].sort((a,b)=>a-b),[2,3,8,9])
  assert.equal(BALL_CYCLE_SECONDS,5)
  assert.equal(BALL_WINDUP_SECONDS,1)
  assert.equal(BALL_VELOCITY,347) // old z=2 fan speed 315 x 1.1, rounded
  assert.equal(ballDamage(1),22);assert.equal(ballDamage(3),26)
  assert.equal(ballDamage(5),30);assert.equal(ballDamage(7),34)
})

test('v55.11: boss HP of the four (v55.12 regenerated: global x50, v55.06 x0.4 stacks)',()=>{
  // Was 3600/4320/5040/5760 at x60; v55.12 lowered BOSS_HP_MULTIPLE to
  // x50 (xxRome, 2026-12-31), so the four now sit at x50 x 0.4.
  assert.equal(stages[9].bossHealth,3000);assert.equal(stages[3].bossHealth,3600)
  assert.equal(stages[2].bossHealth,4200);assert.equal(stages[8].bossHealth,4800)
})

for(const [id,damage] of [[9,22],[3,26],[2,30],[8,34]]){
  test(`v55.11: ${stages[id].name} boss — 1 ball / 5 s cycle, 1.0 s wind-up, 347 px/s, damage ${damage}`,()=>{
    const {boss,zone,shots,midCycleWindup}=bossFight(id,26)
    assert.equal(boss.max,zone.bossHealth)
    assert.equal(shots.length,5,'exactly one orb per 5 s cycle over 26 s')
    for(let i=0;i<shots.length;i++){
      const s=shots[i]
      assert.ok(Math.abs(s.speed-BALL_VELOCITY)<=0.5,`orb speed ${s.speed}`)
      assert.equal(s.amount,damage,'orb damage = 20 + 2 x zone level '+zone.level)
      assert.ok(s.windupFor!==null&&s.windupFor>=0.98&&s.windupFor<=1.02,
        `wind-up state present ${s.windupFor}s before the shot (spec: 1.0 s)`)
      if(i)assert.ok(Math.abs(s.t-shots[i-1].t-BALL_CYCLE_SECONDS)<=0.04,`cycle gap ${s.t-shots[i-1].t}`)
    }
    assert.ok(!midCycleWindup,'no wind-up glow mid-cycle (t=2.5 s)')
  })
}

test('v55.11: wind-up aim is taken at the fire moment, not at wind-up start',()=>{
  const {shots}=bossFight(9,7,{moveAtWindup:true})
  assert.equal(shots.length,1)
  const s=shots[0]
  // The player crossed from the boss's left to its right DURING the
  // wind-up; the ball must chase the fire-moment position.
  assert.ok(s.vx>0,'ball fired toward the player\'s new (right) side')
  assert.ok(angleDiff(s.angle,s.expectedAngle)<0.02,'ball angle matches the fire-moment aim')
})

test('v55.11: rollout completion — the last legacy-fan boss is on the standard (v55.16: replaces the Jurong East NSL fan proof)',()=>{
  // v55.12 note: this proof originally used Boon Keng, but Boon Keng
  // joined the standard in v55.12 (Ball + Platform pattern), so the
  // non-scope proof moved to HarbourFront CCL (stage 33, z=4).
  // v55.13 note: HarbourFront CCL joined the standard in Pack 2, so
  // the proof moved again — to Downtown DTL (stage 45).
  // v55.14 note: Downtown DTL joined the standard in Pack 3, so the
  // proof moved once more — to Changi Airport EWL (stage 78).
  // v55.15 note: Changi Airport EWL joined the standard in Pack 4,
  // so the proof moved to Jurong East NSL (stage 103).
  // v55.16 note: Pack 5 put Jurong East NSL on the standard — it was
  // the LAST campaign boss on the legacy fan. The fan proof is
  // replaced by a measured on-standard check plus the completion
  // assertion over the whole registry.
  const {boss,shots}=bossFight(103,20)
  assert.ok(boss.ballWindup>=0,'the standard runs (wind-up state exists)')
  assert.ok(shots.length>=4,'ball slots observed: '+shots.length)
  for(const s of shots){
    assert.ok(Math.abs(s.speed-347)<=0.5,'standard speed 347 (the legacy 385 fan is gone)')
    assert.equal(s.amount,560,'standard formula damage (20 + 2 x 270), not the legacy flat 34')
  }
  let campaign=0
  for(const [key,z] of Object.entries(stages)){
    if(!z.boss)continue
    const id=Number(key),covered=BOSS_KITS.has(id)||BALL_STANDARD_ZONE_IDS.has(id)
    if(id<1000){campaign++;assert.ok(covered,`${z.name} (stage ${id}) is on the standard`)}
    else assert.ok(!covered&&z.dungeon!=null,`${z.name} (stage ${id}) is not in the campaign registry — it runs the v56.21 dungeon kit (bossCast)`)
  }
  assert.equal(campaign,115,'all 115 campaign bosses covered — no legacy fan remains')
})

test('v55.11: ranged style-3 mob shooting is behaviour-identical, measured',()=>{
  const g=new Adventure(null,()=>{},dice(71)) // default stage: Punggol Coast (z=2)
  const mob=g.enemies.find(e=>e.style===3&&!e.boss)
  assert.ok(mob,'a style-3 mob exists at Punggol Coast')
  g.enemies=[mob];g.started=true;mob.aggro=true;mob.hp=mob.max=1e9
  const anchor=mob.x;g.player.y=mob.base;g.player.immune=1e9
  const shots=[];let seen=0
  for(let i=0;i<Math.round(11/DT);i++){
    mob.x=anchor;g.player.x=anchor-250;g.time+=DT;g.patrol(DT)
    while(seen<g.shots.length){const s=g.shots[seen++];if(s.source===mob)shots.push({t:g.time,speed:s.speed,amount:s.amount})}
  }
  assert.ok(shots.length>=3,'style-3 volleys observed: '+shots.length)
  // Legacy mob shot: single orb (spread 0), every 3 s, 245 + z*35
  // speed, 14 + 5z damage — at z=2 that is 315 px/s and 24.
  for(const s of shots){assert.ok(Math.abs(s.speed-315)<=0.5,'mob orb speed unchanged');assert.equal(s.amount,24,'mob orb damage unchanged')}
  for(let i=1;i<shots.length;i++)assert.ok(Math.abs(shots[i].t-shots[i-1].t-3)<=0.05,`mob volley gap ${shots[i].t-shots[i-1].t} (legacy 3 s)`)
})

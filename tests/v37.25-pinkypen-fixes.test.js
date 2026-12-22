import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'

// v37.25 — Pinkypen in-game fixes.
// FIX 1: V Checkmate Sequence never advanced past move 1 in the real
// game: her controller reads input.barrage as heldV, but app.js only
// registered the barrage key for heroes 0 and 1 — Pinkypen is id 8, so
// heldV was permanently false, every session ended after move 1, and
// the heldSlot auto-recast restarted at move 0 forever. (Rehearsals
// passed because rehearsal.js synthesises barrage for id 8.)
// FIX 2: B Board Collapse strike pieces were static ~74px ground
// stamps; the preview drops a large piece (128+stage*28+tier*7 px)
// from 190px above the board mid-depth point, easeIn, landing on the
// strike tick, over a 0.7s life.
const at=(stage,level,extra={})=>{
  const s=new Adventure(null,()=>{},dice(71)).s
  Object.assign(s,blankStop(),{stage,level,xp:0,finished:true,id:8,mp:9999},extra)
  const g=new Adventure(s,()=>{},dice(71))
  g.s.mp=9999
  return g
}
function loneTarget(g,dx=300){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  for(const e of g.enemies)if(e!==m)Object.assign(e,{x:g.player.x-1500,y:e.y})
  Object.assign(m,{x:g.player.x+dx,y:g.player.y,hp:100000000,max:100000000})
  g.player.dir=1
  return m
}

test('FIX 1 source: app.js registers barrage for id 8 and releases her kit on key-up',()=>{
  const src=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.match(src,/\[0,1,8\]\.includes\(g\.s\.id\)&&slot===1&&g\.s\.level>=20\)source\?\.set\(key,'barrage'\)/,
    'pressSkill must map the V key to barrage for Pinkypen (id 8), as for heroes 0/1')
  assert.match(src,/g\.s\.id===8&&!held\.barrage/,
    'refresh() must call kit.release() for id 8 when barrage is no longer held')
})

test('FIX 1 behaviour: V cycles through all 5 moves to the finisher through the real input path',()=>{
  const g=at(1,60),m=loneTarget(g),hp0=m.hp
  // pressSkill ends in g.special(slot); refresh() then reports the held
  // key as input.barrage and the held combo slot as input.heldSlot.
  g.special(1)
  assert.ok(g.kit.vSess,'session started')
  const held={barrage:true,heldSlot:1}
  let maxMove=0,sawCycle=false
  for(let i=0;i<60*8;i++){
    g.step(1/60,held)
    const vs=g.kit.vSess
    if(vs){maxMove=Math.max(maxMove,vs.move);if(vs.cycle>0)sawCycle=true}
  }
  assert.equal(maxMove,4,'reached the Checkmate finisher (move 4), not stuck at move 1')
  assert.ok(sawCycle,'finisher completed and a new cycle began while still held')
  assert.ok(m.hp<hp0-500,'moves + finisher dealt damage: '+Math.round(hp0-m.hp)) // Rebalanced 35pct: V rate x0.128 (D-cap coupling) — Lv60 cycle damage floor 3000 -> 500
  // key released: refresh() drops barrage (and calls kit.release());
  // the current move finishes, then the session ends.
  for(let i=0;i<70&&g.kit.vSess;i++)g.step(1/60,{})
  assert.equal(g.kit.vSess,null,'session ended after release')
})

test('FIX 1 control (updated v37.28): with no re-press at all the session ends after move 1 and stays ended',()=>{
  // The original control stepped with heldSlot alone to reproduce the
  // pre-v37.25 app.js. Since v37.28 a heldSlot auto-recast inside the
  // grace window is a continuation by design, so that shape no longer
  // isolates the bug. The invariant that matters now: no press at all,
  // no continuation.
  const g=at(1,60)
  loneTarget(g)
  g.special(1)
  let maxMove=0
  for(let i=0;i<60*6;i++){
    g.step(1/60,{})
    const vs=g.kit.vSess
    if(vs)maxMove=Math.max(maxMove,vs.move)
  }
  assert.equal(maxMove,0,'only move 0 ever played: max '+maxMove)
  assert.equal(g.kit.vSess,null,'session stayed ended')
})

test('FIX 2: B strikes spawn falling pieces on the preview formula, landing on the strike tick',()=>{
  const g=at(1,60) // tier IV (tierOf(60) = 4)
  loneTarget(g,180)
  assert.ok(g.kit.cast(2))
  const falls=[]
  let landedWithDust=false
  for(let i=0;i<60*2;i++){
    g.step(1/60,{})
    for(const st of g.kit.stamps)if(st.fall&&!falls.includes(st))falls.push(st)
    // a fall stamp whose drop has completed (t >= .32*max) exists in the
    // same window the strike dust/debris fire (strikes from 0.35s)
    if(g.kit.bState&&g.kit.bState.idx>0&&falls.some(st=>st.t>=.32*st.max-.001))landedWithDust=true
  }
  assert.ok(falls.length>=4,'one falling piece per strike column: '+falls.length)
  const f0=falls[0]
  assert.equal(f0.stage,2+((0+4)%4),'stage = 2+((i+tier)%4), tier IV')
  assert.equal(f0.tier,4)
  assert.ok(Math.abs(f0.max-.7*g.kit.bState.f)<.02,'life 0.7s scaled by the B speed factor')
  assert.ok(landedWithDust,'a piece completed its drop while strikes were firing')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'

// v37.28 — Pinkypen V tap-per-step grace window. Before: the sequence was
// purely hold-driven (effective tap window 0s — any key-up armed stopAfter
// and the session died at the current move's end; even a re-press during
// the move could not revive it). After: a re-press during a move clears
// stopAfter, and an interrupted sequence leaves a 1.0s grace window in
// which the next press resumes at the next step. Tests drive the kit with
// the exact call pattern the real pressSkill/refresh path produces:
// special(1) on keydown, kit.release() on keyup, input.barrage mirroring
// the physical key.
const at=(stage,level,extra={})=>{
  const s=new Adventure(null,()=>{},dice(71)).s
  Object.assign(s,blankStop(),{stage,level,xp:0,finished:true,id:8,mp:9999},extra)
  const g=new Adventure(s,()=>{},dice(71))
  g.s.mp=9999
  g.patrol=()=>{} // freeze mob AI so the target stays in the V window
  return g
}
function loneTarget(g,dx=300,hp=100000000){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  for(const e of g.enemies)if(e!==m)Object.assign(e,{x:g.player.x-1500,y:e.y})
  Object.assign(m,{x:g.player.x+dx,y:g.player.y,hp,max:hp})
  g.player.dir=dx>0?1:-1
  return m
}
const tapDown=g=>{g.special(1)} // pressSkill on keydown
const tapUp=g=>{g.kit.release()} // refresh() on keyup
const idle=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60,{barrage:false})}
function runOutMove(g){
  let guard=0
  while(g.kit.vSess&&guard++<240)g.step(1/60,{barrage:false})
  assert.equal(g.kit.vSess,null,'session ended at the move boundary')
}

test('app.js still carries the v37.25 barrage wiring this builds on',()=>{
  const src=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.ok(src.includes('[0,1,8].includes(g.s.id)&&slot===1'),'pressSkill barrage condition for id 8 intact')
})

test('tap-pause-tap: five taps with 0.5s gaps walk the whole sequence to the finisher',()=>{
  const g=at(1,60),m=loneTarget(g),hp0=m.hp
  const seen=[]
  for(let tap=0;tap<5;tap++){
    tapDown(g); tapUp(g)
    assert.ok(g.kit.vSess,'tap '+(tap+1)+' has a live session')
    seen.push(g.kit.vSess.move)
    runOutMove(g)
    if(tap<4){
      assert.ok(g.kit.vPending,'grace pending after tap '+(tap+1))
      assert.equal(g.kit.vPending.move,tap+1,'pending is the next step')
      assert.equal(g.kit.comboNext(1),tap+2,'hotbar badge still shows the next step during grace')
      idle(g,30) // 0.5s gap — inside the 1.2s window
    }
  }
  assert.deepEqual(seen,[0,1,2,3,4],'taps advanced 1,2,3,4,5 (finisher)')
  assert.ok(m.hp<hp0,'the tapped sequence dealt damage')
  assert.equal(g.kit.vPending,null,'no pending after the finisher completes the cycle')
})

test('a gap beyond the grace window resets to step 1',()=>{
  const g=at(1,60); loneTarget(g)
  tapDown(g); tapUp(g)
  runOutMove(g)
  assert.ok(g.kit.vPending,'pending armed')
  idle(g,75) // 1.25s — beyond the 1.2s window (and past the .4s end cooldown)
  tapDown(g); tapUp(g)
  assert.ok(g.kit.vSess,'fresh session started')
  assert.equal(g.kit.vSess.move,0,'reset to step 1 after the window expired')
})

test('press-and-hold mid-move revives a sequence the key-up had doomed',()=>{
  const g=at(1,60); loneTarget(g)
  tapDown(g)
  for(let i=0;i<20;i++)g.step(1/60,{barrage:true})
  tapUp(g) // key bounce: stopAfter armed mid-move
  tapDown(g) // re-press before the move ends: clears stopAfter
  let maxMove=0
  for(let i=0;i<300;i++){g.step(1/60,{barrage:true,heldSlot:1});if(g.kit.vSess)maxMove=Math.max(maxMove,g.kit.vSess.move)}
  assert.ok(maxMove>=2,'held re-press carried the sequence past move 2: maxMove '+maxMove)
})

test('hold-to-advance still works exactly as in v37.25 (no regression)',()=>{
  const g=at(1,150),m=loneTarget(g)
  tapDown(g)
  let maxMove=0,cycles=0,prevCycle=1
  for(let i=0;i<600;i++){
    g.step(1/60,{barrage:true,heldSlot:1})
    if(g.kit.vSess){maxMove=Math.max(maxMove,g.kit.vSess.move);if(g.kit.vSess.cycle>prevCycle){cycles++;prevCycle=g.kit.vSess.cycle}}
  }
  assert.equal(maxMove,4,'held V reached the finisher')
  assert.ok(cycles>=1,'held V wrapped into a second cycle')
  tapUp(g)
  runOutMove(g)
  idle(g,75) // past any grace window
  assert.equal(g.kit.comboNext(1),1,'badge back to step 1 once the window has expired')
})

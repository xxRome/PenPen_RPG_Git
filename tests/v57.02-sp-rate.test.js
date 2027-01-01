import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {sp,learn,profile} from '../dist/js/progression/progression.js'
import {SP_PER_LEVEL} from '../dist/js/progression/damage-numbers.js'

// v57.02 (xxRome): SP per level 3 -> 4. SP is derived, never stored:
// available SP = SP_PER_LEVEL*(level-1) - spent (sharedBuild.learned).
test('SP rate is 4 per level and pools derive from level alone',()=>{
  assert.equal(SP_PER_LEVEL,4)
  const g=new Adventure(null,()=>{},()=>.5)
  assert.equal(sp(g.s),0) // Lv1: no levels gained yet
  g.ensureLevel(2);assert.equal(sp(g.s),4) // first level-up grants exactly 4
  g.ensureLevel(60);assert.equal(sp(g.s),236) // 4*59 (was 177 at 3/level)
  g.ensureLevel(150);assert.equal(sp(g.s),596) // 4*149 (was 447)
})
test('an existing save reconciles on load with no migration and nothing removed',()=>{
  // A pre-v57.02 save: Lv60 with 80 SP spent under the old 177 pool.
  const g=new Adventure(null,()=>{},()=>.5);g.ensureLevel(60)
  g.s.sharedBuild.learned={0:60,1:20}
  const oldSave=JSON.parse(JSON.stringify(g.s))
  const loaded=new Adventure(oldSave,()=>{},()=>.5)
  assert.deepEqual(profile(loaded.s).learned,{0:60,1:20}) // spent SP and learned skills untouched
  assert.equal(sp(loaded.s),236-80) // the same save reads 156 now; under the old rate it read 97
  // Spending still works and can never drive the pool negative.
  assert.equal(learn(loaded.s,2,99999),true)
  assert.equal(sp(loaded.s),236-80-60) // slot 2 caps at character level (60)
  assert.equal(learn(loaded.s,2,1),false)
  assert.ok(sp(loaded.s)>=0)
})
test('a tampered over-spent save clamps to the budget and never goes negative',()=>{
  const g=new Adventure(null,()=>{},()=>.5);g.ensureLevel(10)
  g.s.sharedBuild.learned={0:999} // more than even the new Lv10 budget (36)
  const loaded=new Adventure(JSON.parse(JSON.stringify(g.s)),()=>{},()=>.5)
  assert.equal(profile(loaded.s).learned[0],10) // restore() clamps to the per-slot cap (character level)
  assert.equal(sp(loaded.s),36-10) // Lv10 budget 36 minus the clamped 10 — positive, never negative
  assert.ok(sp(loaded.s)>=0)
})

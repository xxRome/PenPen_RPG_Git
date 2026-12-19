import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {tierOf, TIER_BOUNDS, comboStepsForTier} from '../dist/js/progression/tiers.js'
import {tierOf as pengyTierOf, stageCount} from '../dist/js/combat/pengy-config.js'
import {tierOf as pinkypenTierOf, zMaxStage} from '../dist/js/combat/pinkypen-config.js'
import {arsenalTier} from '../dist/js/progression/penah.js'

test('shared ladder: boundaries at 10/20/50/80/100/150, tiers I..VII', () => {
  assert.deepEqual(TIER_BOUNDS, [10, 20, 50, 80, 100, 150])
  const want = [[1, 1], [9, 1], [10, 2], [19, 2], [20, 3], [49, 3], [50, 4], [79, 4], [80, 5], [99, 5], [100, 6], [149, 6], [150, 7]]
  for (const [lv, t] of want) assert.equal(tierOf(lv), t, `Lv${lv}`)
})

test('converted classes all read the shared ladder (no private tier functions)', () => {
  for (const lv of [1, 10, 20, 50, 80, 100, 150]) {
    assert.equal(pengyTierOf(lv), tierOf(lv), `pengy Lv${lv}`)
    assert.equal(pinkypenTierOf(lv), tierOf(lv), `pinkypen Lv${lv}`)
    assert.equal(arsenalTier(lv), tierOf(lv) - 1, `penah Lv${lv}`)
  }
})

test('combo steps: +1 per tier above unlock, capped at the full list', () => {
  // Pengy Z: full 4 stages, base 2 at tier I.
  assert.deepEqual([1, 10, 20, 50, 150].map(lv => stageCount(lv)), [2, 3, 4, 4, 4])
  // Pinkypen Z: full 5 stages, base 2 at tier I.
  assert.deepEqual([1, 10, 20, 50, 150].map(lv => zMaxStage(lv)), [2, 3, 4, 5, 5])
  // Pen Ah basic: full 4 steps, base 2 at tier I.
  const steps = lv => { const g = new Adventure(null, () => {}, () => .5); g.ensureLevel(lv); g.select(1); return spell(g.s, 6).comboSteps.length }
  assert.deepEqual([1, 10, 20, 50, 150].map(steps), [2, 3, 4, 4, 4])
  // Helper semantics.
  assert.equal(comboStepsForTier(5, 3, 1, 2), 4)
  assert.equal(comboStepsForTier(5, 7, 1, 2), 5)
  assert.equal(comboStepsForTier(4, 1, 1, 2), 2)
})

test('combo step counts never decrease as level rises (converted classes)', () => {
  for (const id of [1, 7, 8]) {
    let prev = 0
    for (const lv of [1, 10, 20, 50, 80, 100, 150]) {
      const g = new Adventure(null, () => {}, () => .5); g.ensureLevel(lv); g.select(id)
      const n = spell(g.s, 6).comboSteps?.length || 1
      assert.ok(n >= prev, `id${id} Lv${lv}: ${n} < ${prev}`)
      prev = n
    }
  }
})

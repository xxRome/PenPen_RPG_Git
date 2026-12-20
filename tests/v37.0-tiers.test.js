import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {tierOf, TIER_BOUNDS, comboStepsForTier} from '../dist/js/progression/tiers.js'
import {tierOf as pengyTierOf, stageCount} from '../dist/js/combat/pengy-config.js'
import {tierOf as pinkypenTierOf, zMaxStage} from '../dist/js/combat/pinkypen-config.js'
import {arsenalTier} from '../dist/js/progression/penah.js'
import {tiers as revisedTiers} from '../dist/js/combat/revised-config.js'
import {DREAM} from '../dist/js/combat/penman-config.js'
import {SCOOP_SKILLS} from '../dist/js/combat/scoopen-config.js'
import {CHAOS_TIERS, MT_AREA, PURSUIT_TIERS, VOIDSTEP_TIERS} from '../dist/js/combat/kujipen-special-config.js'
import {BASIC_EVOLUTIONS} from '../dist/js/combat/kujipen-combo-config.js'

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
  // Pengy Z (pack §15): full 8 unique steps, base 2 at tier I, +1 per tier.
  assert.deepEqual([1, 10, 20, 50, 150].map(lv => stageCount(lv)), [2, 3, 4, 5, 8])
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

test('v37.1: remaining per-skill tier tables are all ladder-aligned', () => {
  // Thresholds may be 1 (tier I), an unlock level (30 for Penman's S),
  // or a ladder level — nothing else. The 60 in UL_AREA-style unlock rows
  // is a skill unlock (Lv60), also fine.
  const ok = v => v === 1 || v === 30 || v === 60 || TIER_BOUNDS.includes(v)
  for (const row of revisedTiers) for (const v of row) assert.ok(ok(v), `revised tier threshold ${v}`)
  for (const s of Object.keys(DREAM)) for (const v of DREAM[s][1]) assert.ok(ok(v), `dream tier threshold ${v}`)
  for (const s of Object.keys(SCOOP_SKILLS)) for (const v of SCOOP_SKILLS[s].levels) assert.ok(ok(v), `scoop tier threshold ${v}`)
  for (const r of CHAOS_TIERS) assert.ok(TIER_BOUNDS.includes(r.level), `chaos ${r.level}`)
  for (const r of MT_AREA) assert.ok(TIER_BOUNDS.includes(r[0]), `mt area ${r[0]}`)
  for (const r of PURSUIT_TIERS) assert.ok(TIER_BOUNDS.includes(r.level), `pursuit ${r.level}`)
  for (const r of VOIDSTEP_TIERS) assert.ok(TIER_BOUNDS.includes(r[0]), `voidstep ${r[0]}`)
  for (const r of BASIC_EVOLUTIONS) assert.ok(r.level === 1 || TIER_BOUNDS.includes(r.level), `evolution ${r.level}`)
})

test('combo step counts never decrease as level rises (all classes)', () => {
  for (let id = 0; id < 9; id++) {
    let prev = 0
    for (const lv of [1, 10, 20, 50, 80, 100, 150]) {
      const g = new Adventure(null, () => {}, () => .5); g.ensureLevel(lv); g.select(id)
      const n = spell(g.s, 6).comboSteps?.length || 1
      assert.ok(n >= prev, `id${id} Lv${lv}: ${n} < ${prev}`)
      prev = n
    }
  }
})

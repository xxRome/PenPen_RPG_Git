// v37.5 (Kujipen pack batch 1 — data alignment): Z/X/V tables audited against
// the implementation MD (they already match; locked here), and Kujipen's buff
// ladders extended past the shared Lv50 cap (parked #3) without touching the
// shared stagesBySlot table other classes read.
import test from 'node:test'
import assert from 'node:assert/strict'
import {buffValue} from '../dist/js/progression/progression.js'
import {basicEvolution} from '../dist/js/combat/kujipen-combo-config.js'
import {pursuitTier, chaosTier} from '../dist/js/combat/kujipen-special-config.js'

test('Z Twin Fang table matches the MD (steps/targets/range per tier)', () => {
  // v41.04 (audit Item 3): tier I/II rows amended — steps 2->4 (Lv1) and
  // 3->4 (Lv10, keeping step counts non-decreasing across tiers) and
  // tier-I range 180->260, so Kujipen's Lv1 boss time is within ~2x of
  // the next-slowest class. Lv20+ rows are the MD table unchanged.
  const rows = [[1, 4, 2, 260], [10, 4, 3, 220], [20, 4, 4, 260], [50, 4, 4, 305], [80, 4, 5, 350], [100, 4, 5, 395], [150, 4, 6, 440]]
  for (const [level, steps, targets, range] of rows) {
    const e = basicEvolution(level)
    assert.deepEqual([e.steps, e.targets, e.range], [steps, targets, range], `Lv${level}`)
  }
})

test('X Void Reaver table matches the MD (lines/targets/range per tier)', () => {
  const rows = [[10, 2, 4, 255], [20, 3, 5, 310], [50, 4, 6, 365], [80, 6, 8, 430], [100, 9, 10, 505], [150, 12, 12, 580]]
  for (const [level, lines, targets, range] of rows) {
    const t = pursuitTier(level)
    assert.deepEqual([t.lines, t.targets, t.range], [lines, targets, range], `Lv${level}`)
  }
})

test('V Chaos Execution table matches the MD (4 stages, lines/range per tier)', () => {
  // v42.18: range ladder x1.2 (220/248/280/315/348 -> 264/298/336/378/418,
  // rounded); lines unchanged.
  const rows = [[20, [2, 3, 4, 5], 264], [50, [3, 4, 5, 6], 298], [80, [4, 5, 6, 8], 336], [100, [5, 6, 8, 10], 378], [150, [6, 8, 10, 12], 418]]
  for (const [level, lines, range] of rows) {
    const t = chaosTier(level)
    assert.deepEqual([t.lines, t.range], [lines, range], `Lv${level}`)
  }
})

test('A Kuji Double echo runs 39/47/55/63/71 across tiers III–VII', () => {
  const rows = [[20, 39], [50, 47], [80, 55], [100, 63], [150, 71]] // Rebalanced 35pct: echo base 26 -> 39 for the A 1.55 factor
  for (const [level, want] of rows)
    assert.equal(buffValue({id: 2, level, boosts: [1, 0]}, 'echo'), want, `Lv${level}`)
})

test('S Lightning Feet speed runs 90/110/130/150/170 across tiers III–VII', () => {
  const rows = [[30, 90], [50, 110], [80, 130], [100, 150], [150, 170]]
  for (const [level, want] of rows)
    assert.equal(buffValue({id: 2, level, boosts: [0, 1]}, 'speed'), want, `Lv${level}`)
})

test('the shared buff cap is untouched for other classes (Penman guard at Lv150)', () => {
  // v38.20 (Penman pack §8): Penman's guard deliberately follows the
  // tier ladder — 50 + 7×(7−3) = 78 at tier VII — superseding the old
  // rank-3 value of 64. The shared 85% hurt() cap is unchanged.
  assert.equal(buffValue({id: 4, level: 150, boosts: [0, 1]}, 'guard'), 78)
})

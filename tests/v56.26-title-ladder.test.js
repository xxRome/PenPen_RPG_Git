// v56.26 — title ladder (xxRome ruling, 2026-12-31): the level-tier
// ladder is now just the class title (heroes[].role) + the Roman
// numeral of the class's SKILL tier at that level, highest VII.
// The old 6-rung flavour ladder ([1,10,30,60,100,150] — Banana
// Sharpshooter, Ah Nine Eventide, ...) is gone; the numeral must match
// tierOf(level) at EVERY level, so title() indexes the 7-entry ladder
// by tierOf, and the level-up cue announces the new title exactly at
// the skill-tier bounds (10/20/50/80/100/150).
import test from 'node:test'
import assert from 'node:assert/strict'
import {classes, title, tiers, tier, milestones} from '../dist/js/progression/classes.js'
import {tierOf, tierRoman, TIER_BOUNDS} from '../dist/js/progression/tiers.js'
import {heroes} from '../dist/js/core/data.js'
import {pathPanel} from '../dist/js/ui/panels.js'

test('v56.26: every class ladder is 7 entries of "<class title> <numeral>"', () => {
  assert.equal(classes.length, 10)
  for (let id = 0; id < 10; id++) {
    assert.equal(classes[id].names.length, 7, `class ${id} ladder length`)
    classes[id].names.forEach((n, i) => {
      assert.equal(n, `${heroes[id].role} ${tierRoman(i + 1)}`, `class ${id} rung ${i + 1}`)
    })
  }
})

test('v56.26: title() numeral matches the skill tier at every level 1..560', () => {
  for (let id = 0; id < 10; id++) {
    for (let level = 1; level <= 560; level++) {
      assert.equal(title({level}, id), `${heroes[id].role} ${tierRoman(tierOf(level))}`, `class ${id} Lv${level}`)
    }
  }
})

test('v56.26: boundary levels — I below 10, VII from 150, top rung is VII', () => {
  const at = (id, level) => title({level}, id)
  assert.equal(at(0, 1), 'Banana Loaf I')
  assert.equal(at(0, 9), 'Banana Loaf I')
  assert.equal(at(0, 10), 'Banana Loaf II')
  assert.equal(at(0, 20), 'Banana Loaf III')
  assert.equal(at(0, 50), 'Banana Loaf IV')
  assert.equal(at(0, 80), 'Banana Loaf V')
  assert.equal(at(0, 100), 'Banana Loaf VI')
  assert.equal(at(0, 149), 'Banana Loaf VI')
  assert.equal(at(0, 150), 'Banana Loaf VII')
  assert.equal(at(2, 150), "Ah Pen & Pen Ah's Son VII")
  assert.equal(at(9, 150), 'Staff Nurse Bing Bong VII')
  assert.equal(at(9, 20), 'Staff Nurse Bing Bong III')
})

test('v56.26: level-up cue gate is the skill-tier bounds, not the old ladder levels', () => {
  assert.deepEqual(TIER_BOUNDS, [10, 20, 50, 80, 100, 150])
  // Old ladder announced at 30 and 60 (no numeral change there) and
  // missed 20/50/80; the cue now fires exactly where the numeral moves.
  for (const l of [10, 20, 50, 80, 100, 150]) assert.ok(TIER_BOUNDS.includes(l))
  for (const l of [30, 60]) assert.ok(!TIER_BOUNDS.includes(l))
})

test('v56.26: old ladder mechanics untouched — tiers/tier()/milestones unchanged', () => {
  assert.deepEqual(tiers, [1, 10, 30, 60, 100, 150])
  assert.equal(tier(1), 0)
  assert.equal(tier(100), 4)
  assert.equal(tier(150), 5)
  assert.equal(milestones.length, 6)
})

test('v56.26: class-path panel prints the true ladder title at each row level', () => {
  const html = pathPanel({level: 120}, 0)
  for (const l of tiers) assert.ok(html.includes(`Lv. ${l} · ${title({level: l}, 0)}`), `row Lv${l}`)
  assert.ok(!html.includes('Sharpshooter'))
  const html9 = pathPanel({level: 200}, 9)
  assert.ok(html9.includes('Lv. 150 · Staff Nurse Bing Bong VII'))
  assert.ok(!html9.includes('Eventide'))
})

test('v56.26: no old flavour title survives in the ladder data', () => {
  const all = classes.flatMap(c => c.names).join('|')
  for (const old of ['Sharpshooter', 'Eventide', 'Bowmaster', 'Siege Master', 'Blade Sovereign', 'Supreme Chancellor', 'Grand Pillow Saint', 'Confectionery Sovereign', 'Singularity Master', 'Starfall Sovereign'])
    assert.ok(!all.includes(old), old)
})

// v56.16 — Ah Nine cast callouts: combo counts.
// Pins the three fixes: (1) startCast no longer clobbers castZ's
// counted showCast, so the Z callout shows "step/total"; (2) castC
// calls showCast — counted at Tier VII (blink chain), plain below it;
// (3) the kit's slot-7 combo accessors feed the hotbar mobility
// counter (next blink / chain steps at Tier VII, 0 below it).
// X/V/B/D/A/S stay count-free (total 1).
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 100; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

function arena(lv = 150) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(lv); g.select(9)
  g.s.sharedBuild.learned = {0: lv, 1: lv, 2: lv, 3: lv, 4: lv, 5: lv, 6: lv}
  g.s.mp = 5000
  Object.assign(g.player, {x: 1400, y: 0, grounded: true, dir: 1, immune: 20})
  g.patrol = g.loot = () => {}
  g.enemies = []
  return g
}
const step = (g, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) g.step(1 / 60, {}) }
const label = g => { const c = g.castLabel; return c ? {slot: c.slot, step: c.step, total: c.total} : null }

test('Z callout shows the combo count on every step (Lv150, 4 steps)', () => {
  const g = arena(150)
  for (let n = 1; n <= 4; n++) {
    g.attack()
    assert.deepEqual(label(g), {slot: 6, step: n, total: 4}, 'Z step ' + n + ' callout')
    step(g, .6)
  }
})

test('Z callout shows the combo count below Lv50 (3 steps)', () => {
  const g = arena(20)
  for (let n = 1; n <= 3; n++) {
    g.attack()
    assert.deepEqual(label(g), {slot: 6, step: n, total: 3}, 'Z step ' + n + ' callout')
    step(g, .6)
  }
})

test('X callout stays count-free', () => {
  const g = arena(150)
  g.special(0)
  assert.deepEqual(label(g), {slot: 0, step: 1, total: 1})
})

test('C callout + kit accessors run the Tier VII blink chain 1/5..5/5', () => {
  const g = arena(150)
  assert.equal(g.kit.comboSteps(7), 5)
  assert.equal(g.kit.comboNext(7), 1, 'counter starts at 1/5')
  for (let n = 1; n <= 5; n++) {
    g.mobility({right: true})
    assert.deepEqual(label(g), {slot: 7, step: n, total: 5}, 'C blink ' + n + ' callout')
    assert.equal(g.kit.comboNext(7), n < 5 ? n + 1 : 1, 'mobility counter after blink ' + n)
    step(g, .1)
  }
})

test('C callout is plain below Tier VII and the accessors report no chain', () => {
  const g = arena(100) // Tier VI
  assert.equal(g.kit.comboSteps(7), 0)
  assert.equal(g.kit.comboNext(7), 0)
  g.mobility({right: true})
  assert.deepEqual(label(g), {slot: 7, step: 1, total: 1})
})

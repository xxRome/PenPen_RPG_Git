import test from 'node:test'
import assert from 'node:assert/strict'

// v38.08 — Ah Pen's Bedroom Barrage finale meteor is anchored to his
// ground line. The old fall started at a fixed world y (-140), which sat
// BELOW the landing point whenever he cast from a platform (groundY <
// -140), so the finale banana travelled UP to reach the field. The fall
// must start above his ground line and move strictly downward at any
// casting height.
// The kit reads the banana sprite's natural size for the landing point;
// give the headless Image stub real metrics before importing the game.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 50; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

function arena(level, y) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y, dir: 1, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = []
  g.patrol = () => {}
  g.loot = () => {}
  return g
}

for (const [label, y] of [['ground', 0], ['low platform', -164], ['high platform', -492]]) {
  test(`finale meteor falls downward from ${label} (anchor y=${y})`, () => {
    const g = arena(150, y)
    g.special(5)
    const f = g.kit.effects.find(e => e.i === 6)
    assert.ok(f?.ulti, 'D cast produced an ulti record')
    assert.equal(f.ulti.groundY, y, 'field anchored to Ah Pen')
    const ys = []
    for (let i = 0; i < 120 * 4 && !f.ulti.landed; i++) {
      g.step(1 / 120, {})
      if (f.ulti.finale) ys.push(f.ulti.finale.y)
    }
    assert.ok(f.ulti.landed, 'finale landed')
    assert.ok(ys.length > 10, 'finale fall sampled')
    assert.equal(f.ulti.finale.y0, y - 660, 'fall starts 660px above his ground line')
    for (let i = 1; i < ys.length; i++)
      assert.ok(ys[i] >= ys[i - 1] - 1e-9, `meteor never rises (step ${i}: ${ys[i - 1]} -> ${ys[i]})`)
    assert.ok(ys[ys.length - 1] > ys[0] + 400, 'meteor actually fell a long way down')
  })
}

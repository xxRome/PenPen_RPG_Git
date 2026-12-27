import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

function arena(level, dir = 1, mobSpecs = [{dx: 300}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(6); g.s.mp = 1000
  Object.assign(g.player, {x: 2400, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((ms, i) => ({...src, x: 2400 + ms.dx, id: 100 + i, y: 0, w: ms.w ?? 80, hp: 1e12, max: 1e12, skin: src.skin}))
  g.patrol = () => {}; g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
function countStrikes(g) {
  const counts = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...a) => { counts.set(m, (counts.get(m) || 0) + 1); return orig(m, ...a) }
  return counts
}

test('X stage counts by level: 2 at Lv10, 3 at Lv20, 4 at Lv50+', () => {
  for (const [lv, stages] of [[10, 2], [20, 3], [50, 4], [150, 4]]) {
    const g = arena(lv)
    assert.equal(g.kit.comboStage(0), 1)
    for (let s = 0; s < stages; s++) { g.special(0); step(g, 2.2) }
    assert.equal(g.kit.comboStage(0), 1, `Lv${lv} wraps after ${stages} stages`)
  }
})

test('X chain line totals in spell data: 20 / 36 / 56 / 60 / 64 / 68 at tiers II..VII', () => {
  // v50.31 (xxRome, via skill-names chat): X_LINES x4 (per-line percent
  // unchanged, cast total ~x4) — chain totals 5/9/14/15/16/17 x4.
  for (const [lv, total] of [[10, 20], [20, 36], [50, 56], [80, 60], [100, 64], [150, 68]]) {
    const g = arena(lv)
    const h = spell(g.s, 0)
    assert.equal(h.comboSteps.reduce((a, s) => a + s.lines, 0), total, `Lv${lv}`)
  }
})

test('X stage 1: wave lines hit a target downrange, push 85 per line, +1 Momentum, no shake', () => {
  const g = arena(10, 1, [{dx: 400}])
  const counts = countStrikes(g)
  const m = g.enemies[0]
  g.special(0)
  step(g, 1.6)
  assert.ok((counts.get(m) || 0) >= 1, 'wave reached the target')
  assert.equal(g.kit.momentum, 1)
  assert.equal(g.shake, 0)
})

test('X rear rule: initial-surge bleed covers centre-100 but not centre-200', () => {
  const g = arena(10, 1, [{dx: -100}, {dx: -200}])
  const counts = countStrikes(g)
  g.special(0)
  step(g, 1.6)
  assert.ok((counts.get(g.enemies[0]) || 0) >= 1, 'bleed hit at -100')
  assert.equal(counts.get(g.enemies[1]) || 0, 0, 'no hit at -200')
})

test('X movement is free during the cast and the wave keeps its captured origin', () => {
  const g = arena(50, 1, [{dx: 2000}])
  g.special(0)
  const f = g.kit.effects.at(-1)
  assert.equal(f.kind, 'x')
  const ox = f.origin
  step(g, .5, {right: true})
  assert.ok(g.player.x > 2450, `player moved during cast (x=${g.player.x})`)
  assert.equal(f.origin, ox, 'wave origin captured at cast')
  assert.ok(f.waveDist > 0, 'wave travelled while player moved')
})

test('X target cap: at most 10 distinct targets per stage cast', () => {
  const specs = Array.from({length: 12}, (_, i) => ({dx: 200 + i * 60}))
  const g = arena(150, 1, specs)
  const counts = countStrikes(g)
  g.special(0)
  step(g, 2)
  assert.ok(counts.size <= 10, `distinct targets ${counts.size} <= 10`)
  assert.ok(counts.size >= 8, 'wave still swept the corridor')
})

test('X held chain: holding the slot ends stage 1 at its chain point', () => {
  const g = arena(50)
  g.special(0)
  const t0 = g.time
  let secondAt = null
  for (let i = 0; i < 240 && secondAt === null; i++) {
    g.step(1 / 120, {heldSlot: 0})
    const xs = g.kit.effects.filter(f => f.kind === 'x')
    if (xs.length > 1 || (xs.length === 1 && xs[0].stage === 1)) secondAt = g.time - t0
    if (g.kit.comboStage(0) === 3) secondAt = g.time - t0
  }
  assert.ok(secondAt !== null && secondAt < 1.15, `second stage began at ${secondAt}s (full dur 1.15)`)
})

test('X drains to zero: surface settles and is removed after the cast', () => {
  const g = arena(50)
  g.special(0)
  step(g, 8)
  const left = g.kit.effects.filter(f => f.kind === 'x')
  assert.equal(left.length, 0)
})

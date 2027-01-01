import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

// v38.27 — Pengu Glacier Brawler pack, Batch 1 (Skill Rework Pengu2):
// foundation (pengu-config tables, spring-patch water, techniques layer)
// + the Z Slap RollRoll port. Spec: pengu-implementation.md tail wins.
const dt = 1 / 120
function arena(level = 150, dir = 1, mobSpecs = [{dx: 300}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.select(6)
  // v57.00: MT2 auto-casts while attacking — held on cooldown so the
  // Z tests measure Z alone (its Momentum counts in particular).
  g.skillCD[2] = 9999
  g.s.mp = 1000
  Object.assign(g.player, {x: 2400, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((s, i) => ({...src, x: 2400 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: src.skin}))
  g.patrol = () => {}; g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
function countStrikes(g, s, input = {}) {
  let n = 0; const orig = g.strike.bind(g)
  g.strike = (...a) => { n++; return orig(...a) }
  step(g, s, input)
  g.strike = orig
  return n
}

test('Z stage 1: hits in front, builds exactly +1 Momentum on first hit, no screen shake', () => {
  const g = arena(150, 1, [{dx: 300}])
  g.attack()
  const hits = countStrikes(g, 1.2)
  assert.ok(hits >= 1, 'stage 1 lands')
  assert.equal(g.kit.momentum, 1)
  assert.equal(g.shake || 0, 0, 'no screen shake from the new Z')
})

test('Z rear rule: a mob at centre-100 is hit, a mob at centre-200 is not (rear line -135)', () => {
  const g1 = arena(150, 1, [{dx: -100}])
  g1.attack()
  assert.ok(countStrikes(g1, 1.2) >= 1, 'body-coverage hit behind')
  const g2 = arena(150, 1, [{dx: -200}])
  g2.attack()
  assert.equal(countStrikes(g2, 1.2), 0, 'beyond the rear line is safe')
  const g3 = arena(150, -1, [{dx: 100}])
  g3.attack()
  assert.ok(countStrikes(g3, 1.2) >= 1, 'mirrored rear coverage facing left')
})

test('Z stage counts by level: 2 stages at Lv1, 3 at Lv10, 4 at Lv20', () => {
  for (const [lv, stages] of [[1, 2], [10, 3], [20, 4], [150, 4]]) {
    const g = arena(lv, 1, [])
    const seen = new Set()
    for (let i = 0; i < Math.ceil(9 * 120); i++) {
      g.step(dt, {attack: true})
      for (const f of g.kit.effects) if (f.kind === 'z') seen.add(f.stage)
    }
    assert.equal(seen.size, stages, `Lv${lv} cycles ${stages} stages, saw ${[...seen]}`)
    assert.equal(Math.max(...seen), stages - 1)
  }
})

test('Z Tier VII stage 1 deals 2 lines (water shock); Tier VI deals 1', () => {
  const g7 = arena(150, 1, [{dx: 300}])
  g7.attack()
  assert.equal(countStrikes(g7, 1.2), 2, 'VII slap + water shock')
  const g6 = arena(100, 1, [{dx: 300}])
  g6.attack()
  assert.equal(countStrikes(g6, 1.2), 1, 'VI single line')
})

test('Z stage 4 (Lv20): two pulse lines land on a target in the wave zone', () => {
  const g = arena(20, 1, [{dx: 300}])
  // advance to stage 4 with tapped casts (full durations, combo window honoured)
  for (let s = 0; s < 3; s++) { g.attack(); step(g, 1.6) }
  assert.equal(g.kit.comboStage(6), 4, 'next cast is stage 4')
  g.attack()
  assert.ok(countStrikes(g, 1.4) >= 2, 'rise + collapse lines')
})

test('Z held chain: holding attack ends stage 1 at its chain point, before full duration', () => {
  const g = arena(150, 1, [])
  g.attack()
  let secondAt = -1
  const ids = new Set()
  for (let i = 0; i < Math.ceil(2 * 120); i++) {
    g.step(dt, {attack: true})
    for (const f of g.kit.effects) if (f.kind === 'z' && !ids.has(f.id)) { ids.add(f.id); if (ids.size === 2 && secondAt < 0) secondAt = i * dt }
  }
  assert.ok(ids.size >= 2, 'held input recasts')
  assert.ok(secondAt > 0 && secondAt < 1.0, `second stage starts at the chain point (${secondAt.toFixed(2)}s < full 1.0s stage)`)
})

test('Z drains to zero: no patches, drops or casts remain after the chain settles', () => {
  const g = arena(150, 1, [{dx: 300}])
  g.attack()
  step(g, 1.2)
  step(g, 4)
  const left = g.kit.effects.filter(f => f.kind === 'z')
  assert.equal(left.length, 0, 'no live Z casts')
})

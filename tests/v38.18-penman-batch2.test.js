import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths
// (break-apart debris) run headless, as in tests/v28.1-assets.test.js.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

// v38.18 — Penman pack Batch 2 (Z / X / C): §12 deviation acceptance,
// §3/§4 skill acceptance, §14.5 aiming gate (AIM-1/2/3), C droop.
const dt = 1 / 120
function arena(level = 150, dir = 1, mobSpecs = [{dx: 200}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(4)
  // v57.00: MT2 auto-casts while attacking — held on cooldown so this
  // file's Z/X tests measure their own skill alone.
  g.skillCD[2] = 9999
  Object.assign(g.player, {x: 1400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((s, i) => ({...src, id: 100 + i, x: 1400 + s.dx, y: s.y || 0, base: s.y || 0, w: s.w || 74, hp: 1e12, max: 1e12, boss: !!s.boss, speed: 0, stun: 0, bound: 0, reserved: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
const recover = g => step(g, g.player.attack + dt)
function recordStrikes(g) {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...r) => { hits.push({m, amount, order: r.at(-1)?.order}); return strike(m, amount, ...r) }
  return hits
}
// Cast X n times (recovering between) to reach step n of the chain.
function castXTo(g, n) {
  for (let i = 0; i < n; i++) { g.special(0); if (i < n - 1) recover(g) }
  return g.dream.effects.at(-1)
}

test('§12a: one X step-6 wave over a lone mob applies exactly 1 Drowsiness stack, mob awake, full step damage', () => {
  const g = arena(150, 1, [{dx: 90}]) // parade-close: even the slow BIG tail marchers (spawn −352) reach it inside their 2.6 s
  const m = g.enemies[0], hits = recordStrikes(g)
  for (let i = 0; i < 5; i++) { g.special(0); recover(g) }
  g.special(0) // step 6
  const order = g.damageCastSequence
  step(g, 4.4) // the BIG tail marchers spawn 352 behind and march at 273 px/s — the full wave needs ~3.9 s to cross the mob
  assert.equal(g.dream.getDrowsy(m), 1)
  assert.notEqual(m.effect, 'sleep')
  const total = hits.filter(h => h.m === m && h.order === order).reduce((a, b) => a + b.amount, 0)
  assert.ok(Math.abs(total - spell(g.s, 0).power) < 1e-6 * spell(g.s, 0).power, `lone mob took the full step amount from the final wave (${total})`)
})

test('§12b: X final wave pushes a non-boss exactly +56 once; boss 0; step-5 wave pushes nothing', () => {
  const g = arena(150, 1, [{dx: 200}, {dx: 260, boss: true}])
  const [m, boss] = g.enemies
  castXTo(g, 5)
  step(g, 3)
  assert.equal(m.x, 1600, 'step-5 wave: no push')
  const g2 = arena(150, 1, [{dx: 200}, {dx: 260, boss: true}])
  const [m2, boss2] = g2.enemies
  castXTo(g2, 6)
  step(g2, 3.2)
  assert.equal(m2.x, 1656, 'final wave: exactly +56 once (not per marcher)')
  assert.equal(boss2.x, 1660, 'boss: no displacement')
})

test('§12d: one X cast damages at most 12 distinct mobs', () => {
  const specs = Array.from({length: 16}, (_, i) => ({dx: 90 + i * 26}))
  const g = arena(150, 1, specs)
  const hits = recordStrikes(g)
  castXTo(g, 6)
  step(g, 3.2)
  assert.ok(new Set(hits.map(h => h.m)).size <= 12, `distinct mobs hit: ${new Set(hits.map(h => h.m)).size}`)
})

test('§12e: per-marcher geometry — lead reach and the rear train (preview code is ground truth)', () => {
  // DISCREPANCY (reported to xxRome): the pack MD claims lead reach
  // ≈+668 with +700 not hit, but the preview's own marcher code
  // (LEAP_NORM vx 360, life 2.6 s) travels ≈709 px — a 74 px mob at
  // +700 IS clipped. Per the pack rule "preview wins over the MD",
  // this test pins the preview's real geometry: +650 hit, +790 not.
  const g = arena(150, 1, [{dx: 650}, {dx: 790}])
  castXTo(g, 6)
  step(g, 3.2)
  assert.ok(g.enemies[0].hp < 1e12, '+650 hit by the lead marcher')
  assert.equal(g.enemies[1].hp, 1e12, '+790 beyond the lead marcher\'s front edge (~740)')
  const g2 = arena(150, 1, [{dx: -120}])
  castXTo(g2, 6)
  step(g2, 3.2)
  assert.ok(g2.enemies[0].hp < 1e12, 'tail marcher (spawns behind) hits the mob behind')
})

test('§3 Z acceptance: step counts by level, falls break apart on the impact frame, cleanup to zero', () => {
  for (const [lv, steps] of [[1, 2], [10, 3], [20, 4], [50, 5], [80, 6], [100, 7], [150, 7]]) {
    const g = arena(lv, 1, [{dx: 300}])
    let seen = 0
    for (let i = 0; i < steps + 1; i++) { g.attack(); const f = g.dream.effects.at(-1); seen = Math.max(seen, f.stage); recover(g); step(g, .4) }
    assert.equal(seen, steps, `Lv${lv}: chain caps at ${steps}`)
  }
  const g = arena(150, 1, [{dx: 306}])
  g.attack(); recover(g); g.attack(); recover(g) // steps 1, 2
  g.attack() // step 3: sofa fall onto the mob at +306
  step(g, 1.2)
  assert.ok(g.enemies[0].hp < 1e12, 'sofa fall hit')
  assert.ok(g.dream.debris.length > 0, 'fall broke apart into debris on impact')
  step(g, 4)
  assert.equal(g.dream.debris.length, 0, 'debris settled and dissolved to zero')
  assert.equal(g.dream.parts.length, 0, 'particles settled to zero')
})

test('§14.5 AIM-1/2/3: Z shots fly frozen angles inside ±4°; a mob far above the cone is never hit', () => {
  const g = arena(150, 1, [{dx: 300, y: -300}]) // mob floats far above the cone line
  g.attack()
  const b = g.shots.at(-1)
  assert.equal(b.noAim, true); assert.equal(b.turn, 0)
  const a0 = Math.atan2(b.vy, b.vx)
  assert.ok(Math.abs(a0) <= 4 * Math.PI / 180 + 1e-9, 'release angle inside the ±4° cone')
  step(g, .3)
  const a1 = Math.atan2(b.vy, b.vx)
  assert.equal(a0, a1, 'AIM-2: velocity angle identical mid-flight (frozen aim, no steering)')
  step(g, 1)
  assert.equal(g.enemies[0].hp, 1e12, 'AIM-1/3: mob outside the cone vertically takes 0 hits')
})

test('§10 C: droop 0.25s with direction locked at cast, teleport + cooldown at droop end, wake window', () => {
  const g = arena(10, 1, [])
  const x0 = g.player.x
  assert.ok(g.mobility({right: true}))
  step(g, .2)
  assert.equal(g.player.x, x0, 'still drooping at +0.2s')
  step(g, .15)
  assert.ok(g.player.x > x0 + 200, 'teleported by +0.35s')
  assert.ok(g.s.motionCD > .5, 'cooldown started at arrival')
  assert.ok(!g.mobility({right: true}), 'no recast during cooldown')
})

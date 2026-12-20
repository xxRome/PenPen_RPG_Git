// v37.9 (Kujipen pack batch 5): X return-slide debris (live blast sim,
// TK trails), the Kuji Double clone treatment (90ms trail + echo slashes),
// and the X/V/B no-lock audit.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

const dt = 1 / 120
function arena(level = 150, mobs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(2)
  const src = g.enemies[0]
  g.zone = {...g.zone, length: 4000}
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  Object.assign(g.player, {x: 1500, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0, jumps: 2})
  g.enemies = mobs.map(([x, y = 0]) => ({...src, id: 100 + x, x, y, base: y, w: 74, hp: 1e15, max: 1e15, speed: 0, stun: 0, bound: 0, confused: 0, aggro: false, reserved: false, boss: false}))
  g.patrol = () => {}; g.loot = () => {}; g.s.mp = 10000
  return g
}
function tick(g, t, input = {}) { for (let i = 0; i < Math.ceil(t / dt - 1e-8); i++) g.step(dt, input) }
function peakDebris(g, seconds) {
  let peak = 0, kinds = new Set(), sizes = []
  for (let i = 0; i < Math.ceil(seconds / dt); i++) { g.step(dt, {})
    for (const a of g.phantom.effects) for (const d of a.deb.debris) { kinds.add(d.kind); sizes.push(d.sz) }
    peak = Math.max(peak, ...g.phantom.effects.map(a => a.deb.debris.length), 0) }
  return {peak, kinds, sizes}
}

test('return debris spawns only on the return leg, on the per-rung ladder', () => {
  const low = arena(10)
  low.special(0)
  const a = low.phantom.active
  assert.ok(a)
  // Nothing spawns during the outward leg (first 60% of the dash).
  tick(low, a.duration * .6)
  assert.equal(a.deb.debris.length, 0, 'no debris before the return leg')
  const r2 = peakDebris(low, a.duration)
  assert.ok(r2.peak >= 5 && r2.peak <= 14, `tier II debris ${r2.peak} within cap 14`)
  assert.deepEqual([...r2.kinds], [0], 'tier II throws small stones only')
  assert.ok(r2.sizes.every(s => s >= 8 && s <= 13), 'tier II sizes 8-13px')
  const top = arena(150)
  top.special(0)
  const r7 = peakDebris(top, top.phantom.active.duration)
  assert.ok(r7.peak > 30 && r7.peak <= 46, `tier VII debris ${r7.peak} within cap 46`)
  assert.deepEqual([...r7.kinds], [5], 'tier VII throws comets only')
  assert.ok(r7.sizes.every(s => s >= 22 && s <= 32), 'tier VII sizes 22-32px')
})

test('debris is visual only and dissolves to zero leftovers', () => {
  const g = arena(80, [[1750]])
  const mob = g.enemies[0], hp0 = mob.hp
  g.special(0)
  tick(g, 4)
  assert.equal(g.phantom.effects.length, 0, 'effect pruned once the debris dissolved')
  assert.ok(mob.hp < hp0, 'the dash itself still hit (debris never carries damage)')
})

test('X/V never lock movement: V sets no action, X frees him the tick the dash ends', () => {
  const g = arena(150, [[1750]])
  g.special(1)
  assert.ok(!g.player.action, 'V cast sets no player action')
  assert.ok(!g.player.motion, 'V cast sets no motion lock')
  const x = arena(150)
  x.special(0)
  const a = x.phantom.active
  tick(x, a.duration + dt * 2)
  assert.equal(x.player.action, null, 'no lock tail after the dash')
  const before = x.player.x
  tick(x, .2, {right: true})
  assert.ok(x.player.x > before, 'he moves freely right after')
})

test('echo slashes: Z/X/V hits queue a delayed echo only while Kuji Double is active', () => {
  const g = arena(150, [[1560]])
  g.attack() // Z with no buff: no echo
  tick(g, .3)
  assert.ok(!(g.kujiEchoFx && g.kujiEchoFx.length), 'no echo without the buff')
  const g2 = arena(150, [[1560]])
  g2.s.boosts[0] = 30 // A (Kuji Double) active
  g2.attack()
  tick(g2, .3)
  assert.ok(g2.kujiEchoFx && g2.kujiEchoFx.length >= 1, 'echo queued per hit while A is active')
  assert.ok(Math.abs(g2.kujiEchoFx[0].x - 1560) < 1, 'echo sits at the hit point')
})

test('the 90ms position trail is recorded and stays short', () => {
  const g = arena(150)
  tick(g, .5, {right: true})
  const tr = g.playerTrail
  assert.ok(tr && tr.length > 5, 'trail samples recorded')
  assert.ok(tr.at(-1).t - tr[0].t <= .31, 'trail window is ~0.3s')
  assert.ok(tr.some(s => s.t <= g.time - .09), 'a 90ms-old sample exists for the clone')
  g.select(0)
  assert.equal(g.playerTrail.length, 0, 'trail cleared on hero swap')
})

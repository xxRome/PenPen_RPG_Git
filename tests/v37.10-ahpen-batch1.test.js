import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell} from '../dist/js/progression/progression.js'

// v37.10 — Ah Pen pack batch 1: cross-cutting (hit-stop — removed
// game-wide in v50.40, A recovery factors), Z BananaPew (tier-VII
// single portal), X BananaRain (cloud rain), C Gale Recoil (dash).
function arena(level = 150, dir = 1, mobs = 6) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = Array.from({length: mobs}, (_, i) => ({...g.enemies[0], x: 1600 + dir * (150 + i * 60), id: i, y: 0, w: 80, hp: 1e12, max: 1e12}))
  g.patrol = () => {}
  g.loot = () => {}
  g.skillCD[2] = 9999 // v57.00: MT2 auto-casts while attacking — held on cooldown so this file's tests measure their own skill alone
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }

test('v50.40: hit-stop is gone — Z stage 1 and stage 4 request no stop', () => {
  // Was: 'hit-stop merges by max and Z hits request light/heavy stops'.
  // v50.40 removed hit-stop game-wide (xxRome): the governor API is
  // deleted and Z hits (light .045, stage-4 heavy .12) request nothing.
  const g = arena()
  assert.equal(g.requestHitStop, undefined)
  assert.ok(!(g.hitStop > 0))
  const g2 = arena(20)
  g2.attack() // stage 1
  step(g2, .6)
  assert.ok(!(g2.hitStop > 0), 'stage 1 requests no stop')
  const g3 = arena(150)
  for (let i = 0; i < 3; i++) { g3.attack(); step(g3, .8) } // walk the chain to stage 4
  g3.attack()
  const f = g3.kit.effects.at(-1)
  assert.equal(f.stage, 3)
  step(g3, 1)
  assert.ok(!(g3.hitStop > 0), 'stage 4 requests no heavy stop')
})

test('Z tier VII: every banana of a step spawns at the single portal mouth', () => {
  const g = arena(150, 1)
  g.attack()
  step(g, .3)
  const shots = g.kit.shots
  assert.ok(shots.length >= 1)
  for (const a of shots) {
    assert.equal(a.from.x, 1600 + 60)
    assert.equal(a.from.y, -58)
    assert.ok(a.emerge, 'VII shots emerge from the portal before flying')
  }
  const g2 = arena(100, 1) // tier VI: bow muzzle, no portal
  g2.attack()
  // v50.43: the tier-VI banana is x3 (banana ladder) — its leading edge
  // reaches the mob almost at once (lands by ~0.07s, was ~0.14s), so
  // the shot is caught in flight by stepping finely instead of at a
  // fixed 0.1s mark. Spawn point and no-emerge pins are unchanged.
  let seen = null
  for (let i = 0; i < 24 && !seen; i++) { step(g2, 1 / 120); seen = g2.kit.shots[0] || null }
  assert.ok(seen, 'stage-1 banana observed in flight')
  assert.equal(seen.from.x, 1600 + 46)
  assert.equal(seen.from.y, -52)
  assert.equal(seen.emerge, undefined)
})

test('A active: Z recovery carries both the x0.85 and the /1.25 factors', () => {
  const plain = arena(150)
  plain.attack()
  const buffed = arena(150)
  buffed.s.boosts[0] = 30
  buffed.attack()
  assert.ok(Math.abs(buffed.player.attack - plain.player.attack * .85 / 1.25) < 1e-6,
    `${buffed.player.attack} vs ${plain.player.attack}`)
})

test('X: no cooldown (v52.03 standard — recast is gated by the rain cycle itself), no recast while held, zone strikes pay 3 lines each, strike stun 0.3/0.15', () => {
  // Round 30/31/32 (v38.16): the homing dives are deleted — the rain
  // itself is the damage. One target in the zone eats only its own
  // column's strikes; every strike-hit lands as 3 lines of
  // (cast power / 15 strikes) / 3 at tier III.
  const g = arena(20, 1, 1)
  const amounts = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...args) => { amounts.push(amount); return strike(m, amount, ...args) }
  g.special(0)
  assert.ok(Math.abs(g.cooldowns[0]) < .05, `cooldowns[0] ${g.cooldowns[0]}`) // slot 0 lives in g.cooldowns // v52.03: X cooldown is the standard NONE (was 1s); the recast block below is the kit's rain-cycle gate
  const fxCount = g.kit.effects.length
  g.special(0) // fresh-press only: still on CD, no second cloud
  assert.equal(g.kit.effects.length, fxCount)
  const f = g.kit.effects.find(e => e.i === 1)
  assert.ok(f && f.cloud, 'cloud state rides the cast fx')
  step(g, 3.2)
  // v50.37 (converted from distributed zone strikes): the first column
  // contact pays the cast's full displayed lines in one hit event.
  const perLine = nativeSpell(g.s, 0).power / nativeSpell(g.s, 0).lines
  assert.equal(amounts.length, nativeSpell(g.s, 0).lines, `full displayed lines in one hit: ${amounts.length}`)
  assert.ok(amounts.every(a => Math.abs(a - perLine) < 1e-6 * Math.max(1, perLine)), `every line pays power/lines: ${amounts.slice(0, 3)} vs ${perLine}`)
  // cloud and shots fully gone after the fx lifetime (dur + 0.95) elapses
  step(g, 1.5)
  assert.equal(g.kit.effects.filter(e => e.i === 1).length, 0)
  assert.equal(g.kit.shots.length, 0)
  const maxStun = (boss) => {
    const gx = arena(20, 1, 1)
    if (boss) gx.enemies[0].boss = true
    gx.special(0)
    let max = 0
    for (let i = 0; i < Math.ceil(3.2 * 120); i++) { gx.step(1 / 120, {}); max = Math.max(max, gx.enemies[0].stun || 0) }
    return max
  }
  const stun = maxStun(false)
  assert.ok(stun > 0 && stun <= .31, `strike stun refreshes but never stacks past 0.3: ${stun}`)
  const bossStun = maxStun(true)
  assert.ok(bossStun > 0 && bossStun <= .16, `boss strike stun capped at 0.15: ${bossStun}`)
})

test('C: dash measures exactly dist at tiers II and VII — standstill, walking, mid-air, both facings', () => {
  const measure = (level, setup, input) => {
    const g = arena(level, 1, 0)
    setup(g)
    const castX = g.player.x
    assert.ok(g.mobility(input), 'mobility cast')
    const f = g.kit.effects.find(e => e.i === 7)
    for (let i = 0; i < 400 && !f.move.phaseDone; i++) g.step(1 / 120, input)
    assert.ok(f.move.phaseDone)
    return Math.abs(g.player.x - castX)
  }
  assert.ok(Math.abs(measure(10, () => {}, {}) - 300) <= 6, 'II standstill')
  assert.ok(Math.abs(measure(150, () => {}, {}) - 720) <= 6, 'VII standstill')
  assert.ok(Math.abs(measure(10, g => { step(g, .3, {right: true}) }, {right: true}) - 300) <= 6, 'II from a walk')
  assert.ok(Math.abs(measure(150, g => { g.player.vy = -500; g.player.grounded = false }, {}) - 720) <= 6, 'VII mid-air')
  assert.ok(Math.abs(measure(150, g => { g.player.dir = -1 }, {}) - 720) <= 6, 'VII facing left (dashes backward)')
  assert.ok(Math.abs(measure(10, g => { g.player.dir = -1 }, {left: true}) - 300) <= 6, 'II held-direction dash')
})

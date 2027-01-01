import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {tierOf} from '../dist/js/progression/tiers.js'

// v37.14 — Ah Pen pack batch 5: the §10 global verification gate
// (boundary levels, movement measures, 60s stress + exact-zero cleanup).
// Asset hashes and sprite border alpha are verified in the browser pass
// (pinkypen-game-check/v37.14-assets-check.js).
function arena(level = 150, dir = 1, mobSpecs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e13, max: 1e13, boss: !!s.boss, skin: g.enemies[0].skin}))
  g.patrol = () => {}
  g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }

test('boundary levels: locked skills reject, unlocked cast, tiers exact', () => {
  const unlocks = {0: 10, 1: 20, 2: 20, 3: 20, 4: 30, 5: 60} // game slots X V B A S D
  for (const level of [9, 19, 29, 49, 59, 79, 99, 149, 151]) {
    for (const [slot, unlock] of Object.entries(unlocks)) {
      const g = arena(level, 1, [{dx: 200}, {dx: 300}])
      const before = g.kit.effects.length
      let cast
      if (+slot === 2) { // v57.00: B no longer casts on press — it auto-casts while attacking once unlocked; probe the washer effect after an attack
        g.attack(); step(g, .1)
        cast = g.kit.effects.some(e => e.i === 3)
      } else {
        g.special(+slot)
        cast = g.kit.effects.length > before || g.s.boosts.some(b => b > 0)
      }
      assert.equal(cast, level >= unlock, `Lv${level} slot ${slot}`)
    }
    // Z is always available; its cast tier must match the shared ladder.
    const g = arena(level, 1, [{dx: 200}])
    g.attack()
    const z = g.kit.effects.find(e => e.i === 0)
    assert.ok(z, `Lv${level} Z cast`)
    assert.equal(z.tier, tierOf(level) - 1, `Lv${level} tier`)
    if (level >= 60) { // D starts at tier IV (index 3)
      const gd = arena(level, 1, [])
      gd.special(5)
      assert.equal(gd.kit.effects.find(e => e.i === 6).tier, tierOf(level) - 1)
    }
  }
})

test('movement measures (repo values; the preview arena used its own constants)', () => {
  const g = arena(150, 1, [])
  const x0 = g.player.x
  step(g, 1, {right: true})
  const walk = g.player.x - x0
  assert.ok(walk > 300 && walk < 420, `walk ${walk}px in 1s (repo hero speed; preview arena walked 240)`)
  const g3 = arena(150, 1, [])
  let apex = 0,
    air = 0
  const t0 = g3.time
  g3.jump() // v42.33: vy -900 against gravity 1730 (was -824): apex ~234px theory / 230.4px measured, airtime ~1.04s — this pin encodes the jump vy values and moves with them
  for (let i = 0; i < 240; i++) {
    g3.step(1 / 120, {})
    apex = Math.max(apex, -g3.player.y)
    if (g3.player.grounded && i > 4) { air = g3.time - t0; break }
  }
  assert.ok(apex > 200 && apex < 260, `jump apex ${apex.toFixed(1)}px`)
  assert.ok(air > .95 && air < 1.15, `jump airtime ${air.toFixed(2)}s`)
})

test('stress: 60s of tier-VII mashing stays bounded and cleans up to exact zero', () => {
  const specs = Array.from({length: 12}, (_, i) => ({dx: -700 + i * 130}))
  specs.push({dx: 500, boss: true, w: 120})
  const g = arena(150, 1, specs)
  let peakFx = 0,
    peakShots = 0
  const cycle = [() => g.attack(), () => g.special(0), () => g.special(2), () => g.special(3), () => g.special(4), () => g.special(5), () => g.mobility()]
  let ci = 0
  for (let s = 0; s < 60; s++) {
    // One simulated second: hold V for part of it, mash the cycle.
    for (let i = 0; i < 120; i++) {
      const input = i < 50 ? {barrage: true} : {}
      if (i % 24 === 0) cycle[ci++ % cycle.length]()
      g.step(1 / 120, input)
      if (i % 12 === 0) {
        peakFx = Math.max(peakFx, g.kit.effects.length)
        peakShots = Math.max(peakShots, g.kit.shots.length)
      }
    }
    g.s.mp = 1000 // the mash is about state, not MP economy
  }
  assert.ok(peakFx > 0 && peakFx <= 40, `peak fx ${peakFx}`)
  assert.ok(peakShots <= 480, `peak shots ${peakShots}`)
  // Wind down: expire the buffs, let every skill finish, then verify
  // exact-zero transient state.
  g.s.boosts = [0, 0]
  step(g, 9, {barrage: false}) // explicit release: undefined barrage reads as still-held
  assert.equal(g.kit.effects.length, 0)
  assert.equal(g.kit.shots.length, 0)
  assert.ok(g.enemies.every(m => !m.hidden && !m.washHeld), 'no mob left hidden or washer-held')
})

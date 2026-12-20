import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

// v37.10 — Ah Pen pack batch 1: cross-cutting (hit-stop, A recovery
// factors), Z Golden Fang (tier-VII single portal), X Heavenly Quiver
// (cloud rain), C Gale Recoil (measured dash profile).
function arena(level = 150, dir = 1, mobs = 6) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = Array.from({length: mobs}, (_, i) => ({...g.enemies[0], x: 1600 + dir * (150 + i * 60), id: i, y: 0, w: 80, hp: 1e12, max: 1e12}))
  g.patrol = () => {}
  g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }

test('hit-stop merges by max and Z hits request light/heavy stops', () => {
  const g = arena()
  g.requestHitStop(.045)
  g.requestHitStop(.12)
  assert.equal(g.hitStop, .12)
  g.requestHitStop(.045)
  assert.equal(g.hitStop, .12) // never stacks, never shrinks
  const g2 = arena(20)
  g2.attack() // stage 1
  step(g2, .6)
  assert.ok(g2.hitStop > 0 && g2.hitStop <= .045, `stage 1 hit-stop ${g2.hitStop}`)
  const g3 = arena(150)
  for (let i = 0; i < 3; i++) { g3.attack(); step(g3, .8) } // walk the chain to stage 4
  g3.hitStop = 0
  g3.attack()
  const f = g3.kit.effects.at(-1)
  assert.equal(f.stage, 3)
  step(g3, 1)
  assert.ok(g3.hitStop > 0 && g3.hitStop <= .12, `stage 4 hit-stop ${g3.hitStop}`)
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
  step(g2, .1) // checked mid-flight (the stage-1 banana lands by ~0.14s)
  assert.ok(g2.kit.shots.length >= 1)
  for (const a of g2.kit.shots) {
    assert.equal(a.from.x, 1600 + 46)
    assert.equal(a.from.y, -52)
    assert.equal(a.emerge, undefined)
  }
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

test('X: CD 2.0s from cast start, no recast while held, dives stun, ground shots are visual only', () => {
  const g = arena(20, 1, 1) // one target: every dive cycles onto it
  let strikes = 0
  const strike = g.strike.bind(g)
  g.strike = (...args) => { strikes++; return strike(...args) }
  g.special(0)
  assert.ok(Math.abs(g.cooldowns[0] - 2) < .05, `cooldowns[0] ${g.cooldowns[0]}`) // slot 0 lives in g.cooldowns
  const fxCount = g.kit.effects.length
  g.special(0) // fresh-press only: still on CD, no second cloud
  assert.equal(g.kit.effects.length, fxCount)
  const f = g.kit.effects.find(e => e.i === 1)
  assert.ok(f && f.cloud, 'cloud state rides the cast fx')
  step(g, 3.2)
  assert.equal(strikes, 5) // tier III = 5 columns = 5 dives; ground shots pay nothing
  // cloud and shots fully gone after the fx lifetime (dur + 0.95) elapses
  step(g, 1.5)
  assert.equal(g.kit.effects.filter(e => e.i === 1).length, 0)
  assert.equal(g.kit.shots.length, 0)
  const g2 = arena(20, 1, 1)
  g2.special(0)
  step(g2, 1.8)
  assert.ok(g2.enemies[0].stun > .5, `dive stun ${g2.enemies[0].stun}`)
  const g3 = arena(20, 1, 1)
  g3.enemies[0].boss = true
  g3.special(0)
  step(g3, 1.8)
  assert.ok(g3.enemies[0].stun > 0 && g3.enemies[0].stun <= .61, `boss stun ${g3.enemies[0].stun}`)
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

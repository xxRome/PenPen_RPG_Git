import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

// v37.24 — was the hit-stop governor suite (light/heavy request windows
// on g.realTime). v50.40 (xxRome: "remove all the hit stops"): hit-stop
// is deleted game-wide — the governor, every requestHitStop call site
// (Ah Pen Z/X/V, Penman Z) and both direct finale sets (Ah Pen D 0.15s,
// Penman D 0.12s) are gone, and app.js no longer scales game time.
// This file now verifies the removal: no API remains and no cast of the
// formerly-stopping skills ever makes hitStop positive.
function arena(level = 150, dir = 1, mobs = 6, hero = 0) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  if (hero) g.select(hero)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = Array.from({length: mobs}, (_, i) => ({...g.enemies[0], x: 1600 + dir * (150 + i * 60), id: i, y: 0, w: 80, hp: 1e12, max: 1e12}))
  g.patrol = () => {}
  g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
// Step while watching hitStop: returns the largest value ever seen.
const watch = (g, s, input = {}) => {
  let max = 0
  for (let i = 0; i < Math.ceil(s * 120); i++) { g.step(1 / 120, input); max = Math.max(max, g.hitStop ?? 0) }
  return max
}

test('the governor is gone: no requestHitStop API, no hitStop field', () => {
  const g = arena()
  assert.equal(g.requestHitStop, undefined)
  assert.equal(g.hitStop, undefined)
  assert.ok(!('hitStop' in g))
})

test('Ah Pen Z: the full chain through stage 4 never requests a stop', () => {
  const g = arena(150)
  let max = 0
  for (let i = 0; i < 4; i++) { g.attack(); max = Math.max(max, watch(g, .8)) } // stages 1..4 (stage 4 was the 0.12s heavy)
  assert.equal(max, 0)
  assert.equal(g.hitStop, undefined)
})

test('Ah Pen X rain and V stream never request a stop', () => {
  const gx = arena(20, 1, 1)
  gx.special(0) // X: every projectile hit used to request the light stop
  assert.equal(watch(gx, 3.2), 0)
  const gv = arena(150)
  gv.special(1) // V: stream hits used to request the light stop per shot
  assert.equal(watch(gv, .5, {barrage: true}), 0)
  gv.kit.release()
  assert.equal(watch(gv, .5), 0)
})

test('Ah Pen D: the finale landing no longer sets the direct 0.15s stop', () => {
  const g = arena(150, 1, 1)
  g.special(5)
  assert.equal(watch(g, 6.6), 0) // full ulti life, finale lands ~3.22s
  assert.equal(g.hitStop, undefined)
})

test('Penman Z and D: no governor requests, no direct finale stop', () => {
  const g = arena(150, 1, 6, 4)
  let max = 0
  for (let i = 0; i < 7; i++) { g.attack(); max = Math.max(max, watch(g, .8)) } // Z steps requested .04/.06
  assert.equal(max, 0)
  const gd = arena(150, 1, 6, 4)
  gd.special(5) // D: the finale bed used to set hitStop .12 directly
  assert.equal(watch(gd, 12), 0)
  assert.equal(gd.hitStop, undefined)
})

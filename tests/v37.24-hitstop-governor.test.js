import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

// v37.24 — hit-stop governor (xxRome, HS-EXP preview trial approved):
// light stops (0.045s) fire at most once per 0.15s of real time; heavy
// stops (0.12s) at most once per 0.35s, downgrading to a light request
// inside the window. Requests inside a window are dropped, never
// queued. Merge-by-max unchanged. The governor clock is g.realTime
// (advanced by app.js tick with the real dt); tests drive it directly.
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

test('light stops: first fires, repeats inside 0.15s are dropped, fires again after', () => {
  const g = arena()
  g.realTime = 0
  g.requestHitStop(.045)
  assert.equal(g.hitStop, .045)
  g.hitStop = 0
  g.realTime = .10
  g.requestHitStop(.045)
  assert.equal(g.hitStop, 0) // inside the window: dropped, not queued
  g.realTime = .149
  g.requestHitStop(.045)
  assert.equal(g.hitStop, 0)
  g.realTime = .15
  g.requestHitStop(.045)
  assert.equal(g.hitStop, .045) // window elapsed: fires again
})

test('heavy stops: full 0.12 once per 0.35s; inside the window downgrades to light', () => {
  const g = arena()
  g.realTime = 0
  g.requestHitStop(.12)
  assert.equal(g.hitStop, .12) // isolated heavy: full stop
  // heavy again at +0.10s: downgrades to light — but the light clock was
  // never stamped, so the downgrade fires and stamps it.
  g.hitStop = 0
  g.realTime = .10
  g.requestHitStop(.12)
  assert.equal(g.hitStop, .045)
  assert.equal(g.hsLightAt, .10)
  // heavy at +0.20s: heavy window still closed AND light window (stamped
  // at .10) still closed -> nothing fires.
  g.hitStop = 0
  g.realTime = .20
  g.requestHitStop(.12)
  assert.equal(g.hitStop, 0)
  // heavy at +0.30s: light window (from .10) has elapsed, heavy has not
  // -> downgrade fires again.
  g.realTime = .30
  g.requestHitStop(.12)
  assert.equal(g.hitStop, .045)
  // heavy at +0.36s: heavy window elapsed -> full stop again.
  g.hitStop = 0
  g.realTime = .36
  g.requestHitStop(.12)
  assert.equal(g.hitStop, .12)
})

test('merge-by-max preserved under the governor (never shrinks an active stop)', () => {
  const g = arena()
  g.realTime = 0
  g.requestHitStop(.12)
  g.realTime = .50 // both windows open again
  g.requestHitStop(.045)
  assert.equal(g.hitStop, .12)
})

test('isolated Z stage-4 hit still receives the full 0.12s heavy stop', () => {
  const g = arena(150)
  for (let i = 0; i < 3; i++) { g.attack(); step(g, .8) } // walk the chain to stage 4
  g.hitStop = 0
  g.attack()
  const f = g.kit.effects.at(-1)
  assert.equal(f.stage, 3)
  step(g, 1)
  assert.equal(g.hitStop, .12) // first heavy on a fresh governor clock: full stop
})

test('a stage-4 pack sweep produces ONE heavy stop, not a chain', () => {
  const g = arena(150)
  for (let i = 0; i < 3; i++) { g.attack(); step(g, .8) }
  g.hitStop = 0
  g.attack() // stage 4: banana pierces the pack, hits land at different times
  let heavies = 0, prev = 0
  for (let i = 0; i < 240; i++) { // 2s of game steps; governor clock frozen (no app.js) -> any re-request is inside the window
    g.step(1 / 120, {})
    if (g.hitStop === .12 && prev !== .12) heavies++
    prev = g.hitStop
  }
  assert.equal(heavies, 1)
})

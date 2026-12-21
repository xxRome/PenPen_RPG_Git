import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

// v37.32 — Ah Pen fixes from the Skill Rework Ah Pen chat diagnoses:
// FIX A: the pack's fx-burst/fx-flash/fx-shard plates (loaded since
// v37.10) are finally drawn — a burst plate record spawns per hit for
// Z (heavy at stage 4), X and the V stream.
// FIX B1: washer boss drag runs deploy→eject at 250px/s and HOLDS the
// boss at the door (preview +8px gap) until eject — was a 0.45s drag
// (~113px) released at wash start with a 6px overlap.
// FIX B2: the game's extra ±140px vertical capture band is removed —
// platform mobs in the horizontal zone are captured and arc in.
function arena(level = 150, dir = 1, mobSpecs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: s.y || 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: g.enemies[0].skin}))
  g.patrol = () => {}
  g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const plates = g => g.kit.effects.filter(f => f.plate)

// Plates live only 0.22-0.32s, so sample them while stepping.
const watchPlates = (g, seconds, input = {}) => {
  const seen = new Set()
  for (let i = 0; i < Math.ceil(seconds * 120); i++) {
    g.step(1 / 120, input)
    for (const f of plates(g)) seen.add(f.size + '/' + f.life)
  }
  return seen
}

test('FIX A: Z hits spawn burst plates (light stages, heavy stage 4)', () => {
  const g = arena(10, 1, [{dx: 300}]) // tier II: early chain stages only — light plates
  g.attack()
  const light = watchPlates(g, 1.2)
  assert.ok(light.has('30/0.22'), 'a Z hit spawned the light 30px/0.22s burst plate')
  const g2 = arena(150, 1, [{dx: 300}])
  const seen = new Set()
  for (let i = 0; i < 4; i++) { g2.attack(); for (const s of watchPlates(g2, .8)) seen.add(s) } // walk the chain to stage 4
  assert.ok(seen.has('46/0.32'), 'stage-4 hit spawned the heavy 46px/0.32s plate')
})

test('FIX A: X strike hits and V stream hits spawn burst plates', () => {
  // Round 30 (v38.16): the homing dives are deleted — X damage now
  // comes from the zone strikes, whose line-1 hits spawn the plates.
  const gx = arena(150, 1, [{dx: 300}])
  gx.special(0)
  const seen = watchPlates(gx, 3.2)
  assert.ok([...seen].some(s => s.startsWith('30/')), 'an X strike hit spawned a burst plate')
  const gv = arena(150, 1, [{dx: 300}])
  gv.special(1)
  step(gv, .8, {barrage: true})
  assert.ok(plates(gv).length >= 1, 'V stream hits spawned burst plates')
  assert.ok(plates(gv).length <= 30, 'plate cap (30, preview parity) respected')
})

test('FIX B1: tier-VII boss at dx +700 is dragged to the door and held until eject', () => {
  // dx +700 (was +800): round 33 (v38.16) moved the machine 20% closer,
  // so the zone's front edge is now at +772 — +800 is outside it.
  const g = arena(150, 1, [{dx: 700, boss: true, w: 120}])
  const boss = g.enemies[0]
  g.special(2)
  const wash = () => g.kit.effects.find(f => f.wash)?.wash
  step(g, .1)
  const w = wash()
  assert.ok(w, 'washer deployed')
  const doorStop = w.fieldX + (w.mw / 2 + boss.w / 2 + 8) // preview stop: +8px gap at the door
  step(g, .9) // u = 1.0: wash running — boss must STILL be held (was released at wash start before the fix)
  assert.equal(boss.washHeld, true, 'boss still held during the wash')
  step(g, .25) // u = 1.25: 178px of drag at 250px/s from u=0.35 lands at u~1.06
  assert.ok(Math.abs(boss.x - doorStop) <= 2.5, `boss at the door: x=${boss.x.toFixed(1)} stop=${doorStop}`)
  assert.ok(!boss.hidden, 'boss is never hidden inside the drum')
  step(g, .5) // u = 1.5: past eject
  assert.equal(boss.washHeld, false, 'boss released at eject')
})

test('FIX B2: a mob one platform row up (dy -156) inside the zone is captured and washed', () => {
  const g = arena(150, 1, [{dx: 440, y: -156}])
  const m = g.enemies[0]
  g.special(2)
  step(g, .9) // pull window over: the mob should be inside the drum (hidden)
  assert.equal(m.hidden, true, 'platform mob was captured and pulled into the drum')
  step(g, 1.6) // eject + landing
  assert.equal(m.hidden, false)
  assert.equal(m.washHeld, false)
  assert.equal(m.y, 0, 'ejected captive lands on the ground line')
})

test('FIX B: horizontal zone edges are the round-33 edges (spec-exact, both facings)', () => {
  // Round 33 (v38.16): centre offset 352 at VII, half-width 420 — the
  // front edge sits at +772 (the pre-round-33 edge was +860).
  for (const dir of [1, -1]) {
    const inside = arena(150, dir, [{dx: dir * 772}])
    inside.special(2)
    step(inside, .9)
    assert.equal(inside.enemies[0].hidden, true, `dir ${dir}: front-edge mob captured`)
    const outside = arena(150, dir, [{dx: dir * 773}])
    outside.special(2)
    step(outside, .9)
    assert.ok(!outside.enemies[0].hidden, `dir ${dir}: 1px past the front edge not captured`)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

// v37.11 — Ah Pen pack batch 2: V Solar Piercer (hold-stream) and
// B Laundry Cyclone (scripted pull / hidden wash / eject).
function arena(level = 150, dir = 1, mobSpecs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: g.enemies[0].skin}))
  g.patrol = () => {}
  g.loot = () => {}
  g.skillCD[2] = 9999 // v57.00: MT2 auto-casts while attacking — held on cooldown so the V tests measure their own skill; B tests reset it and drive g.kit.autoB()
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const countStrikes = g => {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, ...rest) => { hits.push(m); return strike(m, ...rest) }
  return hits
}

test('V: hold-stream fires at the innate interval and stops the frame V is released', () => {
  // v50.39 (xxRome, via Skills Edit chat): the innate interval is now
  // 0.045 x (2/0.7) ~= 0.1286s — lines per hit halved (x2 shot spacing)
  // and the fire rate cut x0.7 — so a full hit lands every x(1/0.7) of
  // the old cycle (per-hit x1.3, sustained DPS x~0.91).
  const g = arena(150, 1, [{dx: 300}])
  const hits = countStrikes(g)
  g.special(1)
  step(g, 1.05, {barrage: true})
  const during = hits.length
  assert.ok(during >= 7 && during <= 13, `stream shots in 1.05s: ${during}`) // ~1 + 1.05/0.117 at this build's recovery ratio
  step(g, .6, {barrage: false}) // in-flight shots land and settle
  const settled = hits.length
  step(g, .6, {barrage: false})
  assert.equal(hits.length, settled) // release stopped the firing — nothing new is launched
  const g2 = arena(150, 1, [{dx: 300}])
  const hits2 = countStrikes(g2)
  g2.special(1)
  step(g2, .1, {barrage: true})
  step(g2, .5, {barrage: false})
  assert.ok(hits2.length <= 3, `0.10s tap fired ${hits2.length}`) // pack: a short tap fires <= ~3
})

test('V: first-contact aim (v37.39 §1 port — boss-priority superseded), rear-box limit, tier-VII portal origin, no movement lock', () => {
  const g = arena(150, 1, [{dx: 200}, {dx: 420, boss: true}])
  const hits = countStrikes(g)
  g.special(1)
  step(g, .5, {barrage: true})
  assert.ok(hits.length > 3 && hits.every(m => !m.boss), 'first-contact: the lane mob absorbs every shot; the boss behind it is never hit')
  const g2 = arena(150, 1, [{dx: -160}]) // behind, beyond the tier-VII rear box (centre 318px behind the portal mouth > 224 + w/2)
  const hits2 = countStrikes(g2)
  g2.special(1)
  step(g2, .5, {barrage: true})
  assert.equal(hits2.length, 0)
  const g3 = arena(150, 1, [{dx: 300}])
  g3.special(1)
  step(g3, .3, {barrage: true}) // v50.46: the stream's shot interval rose x1.25 (~0.146s at Lv150), so the old .12s window could end between shots with none in flight; .3s guarantees one
  assert.ok(g3.kit.shots.length > 0)
  for (const a of g3.kit.shots) { // tier VII origin is the portal point
    assert.equal(a.from.x, 1600 + 158)
    assert.equal(a.from.y, -72)
  }
  const g4 = arena(150, 1, [{dx: 300}])
  g4.special(1)
  step(g4, .5, {barrage: true, right: true})
  assert.ok(g4.player.x > 1650, `player moved while streaming: ${g4.player.x}`) // V never locks movement
})

test('B: CD 8.0s, pull cap by tier, hidden captives untargetable by everything but the wash ticks', () => {
  const g = arena(20, 1, Array.from({length: 8}, (_, i) => ({dx: 120 + i * 55}))) // tier III: standard target cap 5 (v57.00; was the pack cap 4)
  g.s.sharedBuild.learned = {2: 20} // skill-numbers rework: wash ticks are measured at max Skill Lv for the level; at Skill Lv 1 the reworked B % rounds the tick damage to 0
  g.skillCD[2] = 0; assert.ok(g.kit.autoB(), 'auto-cast fired') // v57.00: B auto-casts while attacking; driven through the kit entry here
  assert.ok(Math.abs(g.skillCD[2] - 8) < .05, `skillCD ${g.skillCD[2]}`) // v57.00: the MT2 standard 8s (was 4s)
  const f = g.kit.effects.find(e => e.i === 3)
  assert.equal(f.wash.captives.length, 5)
  step(g, .95)
  const captive = f.wash.captives[0].m
  assert.ok(captive.hidden)
  const hp = captive.hp
  const foreign = g.beginDamageCast()
  g.strike(captive, 5000, 0, 1, false, {crit: 0}, foreign) // foreign cast cannot touch it
  assert.equal(captive.hp, hp)
  g.attack() // Z cannot target it either (shared eligibility excludes hidden)
  step(g, .05) // still inside the gap before wash tick 2 (ticks at .87/1.04/1.21)
  assert.equal(captive.hp, hp)
  step(g, .35) // v50.37: the washer's full lines already landed at tick 1 — the remaining ticks are visual only, so nothing more lands
  assert.equal(captive.hp, hp)
})

test('B: boss is dragged to the door, never hidden, and takes the full standard lines at the first wash tick', () => {
  const g = arena(150, 1, [{dx: 700, boss: true, w: 120}]) // inside the v57.00 centred zone (range 730 each way) but well short of the door stop point
  const boss = g.enemies[0]
  const hits = countStrikes(g)
  const x0 = boss.x
  g.skillCD[2] = 0; assert.ok(g.kit.autoB(), 'auto-cast fired')
  let sawHidden = false
  for (let i = 0; i < Math.ceil(1.35 * 120); i++) { g.step(1 / 120, {}); if (boss.hidden) sawHidden = true }
  assert.equal(sawHidden, false)
  assert.ok(boss.x < x0 - 90, `boss dragged ${x0 - boss.x}px toward the door`)
  assert.equal(hits.filter(m => m === boss).length, 9) // v57.00: all 9 standard Tier VII lines land at the first wash tick (v50.37 one-event payment; was 3 strikes under the old B line count)
  assert.equal(boss.washHeld, false)
})

test('B: eject lands captives exactly on the ground line, flags cleared, disable ~1.74s', () => {
  const g = arena(150, 1, [{dx: 330}])
  const m = g.enemies[0]
  const t0 = g.time
  g.skillCD[2] = 0; assert.ok(g.kit.autoB(), 'auto-cast fired')
  let landAt = 0
  for (let i = 0; i < Math.ceil(2.6 * 120); i++) {
    g.step(1 / 120, {})
    if (!landAt && !m.washHeld && g.time > t0 + .5) landAt = g.time
  }
  assert.ok(landAt > 0, 'captive landed')
  // The pack measures disable from the GRAB (pull start, cast + 0.35s
  // deploy): pull .45 + wash <=.5 + flight <=.59 + stun .25 ~= 1.79 worst
  // case, at/under D's 1.8s benchmark.
  const disable = landAt - (t0 + .35) + .25
  assert.ok(disable >= 1.4 && disable <= 1.85, `per-mob disable ${disable.toFixed(2)}s (pack: ~1.74s, D benchmark 1.8s)`)
  assert.equal(m.y, 0)
  assert.equal(m.base, 0)
  assert.equal(m.hidden, false)
  step(g, .4)
  assert.equal(g.kit.effects.filter(e => e.i === 3).length, 0) // machine gone, no residue
})

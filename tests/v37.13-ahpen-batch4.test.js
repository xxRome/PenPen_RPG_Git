import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell} from '../dist/js/progression/progression.js'

// v37.13 — Ah Pen pack batch 4: D Bananana ByeBye — Bedroom Barrage.
function arena(level = 150, dir = 1, mobSpecs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, hidden: !!s.hidden, skin: g.enemies[0].skin}))
  g.patrol = () => {}
  g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const recordStrikes = g => {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...rest) => { hits.push({m, amount}); return strike(m, amount, ...rest) }
  return hits
}
const close = (a, b) => Math.abs(a - b) < Math.max(1, Math.abs(b) * 1e-6)

test('D: CD 40, cast sizes by tier (4 at IV, 15 at VII), X/V/B blocked while active but S allowed', () => {
  const g = arena(60, 1, [])
  g.special(5)
  assert.ok(Math.abs(g.skillCD[5] - 40) < .05, `D cooldown ${g.skillCD[5]}`) // v52.03: D cooldown is the standard 40s (was the pack's 30s)
  const f = g.kit.effects.find(e => e.i === 6)
  assert.equal(f.actors.length, 4)
  assert.equal(f.fieldX, 1600) // ulti centring (xxRome 2026-12-26): field centre = cast x exactly (was 1720 = cast x + dir*120)
  const g2 = arena(150, 1, [])
  g2.special(5)
  const f2 = g2.kit.effects.find(e => e.i === 6)
  assert.equal(f2.actors.length, 15)
  step(g2, .7) // ulti active (the cast lock runs to 3.25s under the v52.04 ulti band)
  g2.special(0)
  g2.special(1)
  g2.special(2)
  assert.equal(g2.kit.effects.filter(e => [1, 2, 3].includes(e.i)).length, 0) // no X/V/B casts during D
  step(g2, 2.6) // past the 3.25s cast lock, still inside the 6.2s ulti
  g2.special(4) // the preview's key handlers leave A/S available during D
  assert.ok(g2.s.boosts[1] > 0)
})

test('D: rain counts per tier and item pools (bananas only at IV, >= 5 types at VII)', () => {
  for (const [level, count] of [[60, 26], [150, 38]]) {
    const g = arena(level, 1, [])
    g.special(5)
    const f = g.kit.effects.find(e => e.i === 6)
    const seen = new Set()
    for (let i = 0; i < Math.ceil(3.4 * 120); i++) {
      g.step(1 / 120, {})
      for (const it of f.ulti.items) seen.add(it.item)
    }
    assert.equal(f.ulti.rained, count)
    if (level === 60) assert.deepEqual([...seen], ['banana'])
    else assert.ok(seen.size >= 5, `tier VII item types: ${[...seen]}`)
  }
})

test('D: rain lobs are visual only, the finale pays every target its full weighted lines in one event with the 1.8s stun, hidden mobs are skipped', () => {
  const g = arena(150, 1, [{dx: 120}, {dx: 120, hidden: true}, {dx: 900}])
  const [centre, hiddenMob, far] = g.enemies
  const hits = recordStrikes(g)
  g.s.sharedBuild.learned = {5: 150} // skill-numbers rework: rain/finale line amounts are Skill Lv x Rate %; measured at max Skill Lv (the calibration anchor) — at Skill Lv 1 the amounts fall below the close() resolution
  g.special(5)
  step(g, 2.2) // rain window: lobs fly and land, but pay nothing
  // v56.41 (ulti standardisation): the damage lobs are retired — the
  // whole target set is paid at the finale landing, so the rain window
  // produces zero strikes. (Was v50.37 first-lob-pays.)
  assert.equal(hits.length, 0, 'rain lobs are visual only — no strikes before the finale')
  assert.equal(hiddenMob.hp, 1e12)
  step(g, 1.3) // finale lands at ~3.22s
  const budget = nativeSpell(g.s, 5).power,
    weightSum = 11 + 5 / 3,
    rainLine = budget / weightSum
  // The finale sweep pays EVERY in-range target the full 12 weighted
  // lines in one event — centre and far alike, whether or not a lob
  // ever reached them (a never-lobbed mob outside the old blast radius
  // previously got zero): 11 lines of rainLine plus the
  // finale-weighted last line (rainLine x5/3), whose stun rides it.
  for (const m of [centre, far]) {
    const mine = hits.filter(h => h.m === m)
    assert.equal(mine.length, 12, 'full 12 lines at the finale')
    assert.ok(mine.every(h => close(h.amount, rainLine) || close(h.amount, rainLine * 5 / 3)), 'weighted line amounts')
  }
  assert.ok(centre.stun > 1, `finale line's 1.8s stun applied at payment (got ${centre.stun})`)
  assert.equal(hiddenMob.hp, 1e12) // the sweep skips washer-hidden mobs
  assert.ok(!(g.hitStop > 0)) // v50.40: the finale's direct .15s hit-stop is removed with hit-stop game-wide (was a vacuous legacy assert)
})

test('D: zero residue after the 6.2s life (fx, shots, items)', () => {
  const g = arena(150, 1, [{dx: 300}])
  g.special(5)
  step(g, 6.6)
  assert.equal(g.kit.effects.filter(e => e.i === 6).length, 0)
  assert.equal(g.kit.shots.length, 0)
})

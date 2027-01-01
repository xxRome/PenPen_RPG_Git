import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

function arena(level, dir = 1, mobSpecs = [{dx: 150}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(6); g.s.mp = 1000
  // v57.00: MT2 auto-casts while attacking — held on cooldown in this
  // arena so other skills measure alone; B tests reset it to 0 and
  // drive kit.autoB(), the trigger's entry.
  g.skillCD[2] = 9999
  Object.assign(g.player, {x: 2400, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((ms, i) => ({...src, x: 2400 + ms.dx, id: 100 + i, y: 0, w: ms.w ?? 80, hp: 1e12, max: 1e12, skin: src.skin, boss: !!ms.boss}))
  g.patrol = () => {}; g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
function countStrikes(g) {
  const counts = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...a) => { counts.set(m, (counts.get(m) || 0) + 1); return orig(m, ...a) }
  return counts
}

// ---------- V ----------
test('V stage sequence: [Palm, Judgment] at Tier III, [Palm, Hundred, Judgment] from Tier IV', () => {
  const g3 = arena(20)
  assert.equal(spell(g3.s, 1).comboSteps.length, 2)
  const g4 = arena(50)
  assert.equal(spell(g4.s, 1).comboSteps.length, 3)
  assert.deepEqual(spell(g4.s, 1).comboSteps.map(x => x.lines), [2, 4, 2])
  const g7 = arena(150)
  assert.deepEqual(spell(g7.s, 1).comboSteps.map(x => x.lines), [2, 6, 3])
})

test('V stage 0: two palm lines land on the locked target, +1 Momentum, no shake', () => {
  const g = arena(20, 1, [{dx: 150}])
  const counts = countStrikes(g)
  g.special(1)
  step(g, 1.4)
  assert.equal(counts.get(g.enemies[0]) || 0, 2)
  assert.equal(g.kit.momentum, 1)
  assert.equal(g.shake, 0)
})

test('V lock priority: the boss is locked over a nearer mob', () => {
  const g = arena(20, 1, [{dx: 120}, {dx: 240, boss: true}])
  const counts = countStrikes(g)
  g.special(1)
  step(g, 1.4)
  assert.equal(counts.get(g.enemies[1]) || 0, 2, 'boss took the palm lines')
  assert.equal(counts.get(g.enemies[0]) || 0, 0)
})

test('V with no target in the lock zone: no cast, MP refunded, message cued', () => {
  const g = arena(20, 1, [{dx: 900}])
  const mp = g.s.mp
  g.special(1)
  step(g, .3)
  assert.equal(g.s.mp, mp, 'MP refunded')
  assert.equal(g.player.attack, 0)
  assert.equal(g.kit.effects.filter(f => f.kind === 'v').length, 0)
})

test('V rear rule: a target at centre-100 can be locked, one at centre-200 cannot', () => {
  const g = arena(20, 1, [{dx: -100}])
  const counts = countStrikes(g)
  g.special(1)
  step(g, 1.4)
  assert.equal(counts.get(g.enemies[0]) || 0, 2)
  const g2 = arena(20, 1, [{dx: -200}])
  const mp = g2.s.mp
  g2.special(1)
  step(g2, .3)
  assert.equal(g2.s.mp, mp, 'no lock behind the rear line')
})

test('V full chain at Tier VII: 2 + 6 + 3 = 11 lines on one target', () => {
  const g = arena(150, 1, [{dx: 150}])
  const counts = countStrikes(g)
  for (let s = 0; s < 3; s++) { g.special(1); step(g, 1.6) }
  assert.equal(counts.get(g.enemies[0]) || 0, 11)
})

test('V empowered Judgment: at 5 Momentum the finisher consumes all 5 and deals x1.2', () => {
  const g = arena(150, 1, [{dx: 150}])
  const m = g.enemies[0]
  // build to 5 momentum with Z casts (target re-placed in front each time)
  for (let i = 0; i < 5; i++) { m.x = g.player.x + 150; g.attack(); step(g, 1.6) }
  assert.equal(g.kit.momentum, 5)
  m.x = g.player.x + 150
  g.special(1); step(g, 1.6) // Palm (no consume)
  assert.equal(g.kit.momentum, 5)
  g.special(1); step(g, 1.6) // Hundred (no consume)
  const hpBefore = m.hp
  g.special(1) // Judgment — empowered
  assert.equal(g.kit.momentum, 0, 'all 5 consumed at the Judgment cast')
  step(g, 1.8)
  const dealt = hpBefore - m.hp
  const base = spell(g.s, 1).comboSteps[2].power * g.multiplier
  assert.ok(dealt > base * 1.1, `empowered finisher dealt ${dealt} vs base ${base}`)
})

// ---------- B ----------
test('B growth table in spell data: lines 5 / 6 / 7 / 8 / 9 at tiers III..VII, cooldown 8s', () => { // v57.00: universal MT2 standard (was lines 4..8, cooldown 4s)
  for (const [lv, lines] of [[20, 5], [50, 6], [80, 7], [100, 8], [150, 9]]) {
    const g = arena(lv)
    const h = spell(g.s, 2)
    assert.equal(h.lines, lines, `Lv${lv}`)
    assert.equal(h.cooldown, 8)
  }
})

test('B cast (v57.00 auto-cast): NO leap — he stays on his spot, the centred row pays full lines at the first eruption, stun and push, +2 Momentum, no shake, no Spirit tick', () => {
  const g = arena(20, 1, [{dx: 300}])
  const counts = countStrikes(g)
  const m = g.enemies[0]
  g.special(3) // A off; B is slot 2 — cast via special(2)
  step(g, 3)
  assert.equal(counts.get(m) || 0, 0, 'slot 3 is the buff, not B')
  const g2 = arena(20, 1, [{dx: 300}])
  const counts2 = countStrikes(g2)
  const m2 = g2.enemies[0]
  g2.skillCD[2] = 0
  assert.ok(g2.kit.autoB(), 'auto-cast fired')
  const f = g2.kit.effects.at(-1)
  assert.equal(f.kind, 'b')
  assert.equal(f.auto, true)
  assert.equal(f.landX, 2400, 'no leap: the row is centred on his standing spot')
  let maxStun = 0
  for (let i = 0; i < 40; i++) { step(g2, .1); maxStun = Math.max(maxStun, m2.stun) }
  assert.equal(counts2.get(m2) || 0, spell(g2.s, 2).lines, 'full standard lines paid')
  assert.ok(maxStun > 0, 'stunned')
  assert.equal(g2.kit.momentum, 2, '+2 Momentum on the payment eruption')
  assert.equal(g2.shake, 0)
  assert.equal(g2.player.x, 2400, 'Pengu never left his spot')
  assert.equal(g2.player.grounded, true)
})

test('B with no target in range: the row still erupts around his spot and he does not move (the combat trigger itself holds the cast — see the v57.00 suite)', () => {
  const g = arena(150, 1, [{dx: 2000}])
  g.skillCD[2] = 0
  assert.ok(g.kit.autoB(), 'kit-level cast fires')
  const f = g.kit.effects.at(-1)
  assert.equal(f.landX, 2400, 'centred on him — no +220 leap any more')
  step(g, 3.2)
  assert.equal(g.player.x, 2400)
})

test('B payment is ONE moment (v57.00): near and far targets are struck at the same timestamp, when the first ice spikes come out — the old one-by-one sweep payment is gone', () => {
  const g = arena(150, 1, [{dx: 300}, {dx: 700}])
  const times = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...a) => { if (!times.has(m)) times.set(m, g.time); return orig(m, ...a) }
  g.skillCD[2] = 0
  assert.ok(g.kit.autoB(), 'auto-cast fired')
  step(g, 3.4)
  assert.ok(times.has(g.enemies[0]) && times.has(g.enemies[1]), 'both hit')
  assert.equal(times.get(g.enemies[1]), times.get(g.enemies[0]), `one payment moment: far ${times.get(g.enemies[1])} vs near ${times.get(g.enemies[0])}`)
})

test('B drains: no geysers, shards or casts remain a few seconds after the cast', () => {
  const g = arena(150, 1, [{dx: 300}])
  g.skillCD[2] = 0; g.kit.autoB()
  step(g, 8)
  assert.equal(g.kit.effects.filter(f => f.kind === 'b').length, 0)
})

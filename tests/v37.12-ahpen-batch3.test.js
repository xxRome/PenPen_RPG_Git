import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell} from '../dist/js/progression/progression.js'

// v37.12 — Ah Pen pack batch 3: A Kujikuji (Jerome summon) and
// S Sovereign's Quiver (gold empowerment scoped to Z/V/X).
function arena(level = 150, dir = 1, mobSpecs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: g.enemies[0].skin}))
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

test('A: CD 35 / duration 30, Jerome lunges and smacks a mob 240px away but ignores one at 270px', () => {
  // Distances are Jerome-relative: he anchors 78px behind Ah Pen, so a
  // mob at player-dx D is D + 78 from him. Tier III (Lv20) keeps Baygon
  // out of both cases.
  const g = arena(20, 1, [{dx: 162}]) // 240px from Jerome
  const hits = recordStrikes(g)
  g.special(3)
  assert.equal(g.s.boosts[0], 30)
  assert.ok(Math.abs(g.skillCD[3] - 35) < .05, `A cooldown ${g.skillCD[3]}`)
  step(g, 2.5)
  const basic = nativeSpell(g.s, 6).power
  // Round 32: the smack lands as 2 stacked lines of basic x0.20 (total
  // still exactly basic x0.40 — split, never multiplied).
  assert.ok(hits.filter(h => close(h.amount, basic * .20)).length >= 2, `smack lines (basic x0.20 x2) landed: ${hits.map(h => Math.round(h.amount))}`)
  assert.ok(!hits.some(h => close(h.amount, basic * .40)), 'no single full-size smack line')
  const g2 = arena(20, 1, [{dx: 192}]) // 270px from Jerome: outside the 250 engagement
  const hits2 = recordStrikes(g2)
  g2.special(3)
  step(g2, 1.6)
  assert.equal(hits2.length, 0)
})

test('A: Jerome follows Ah Pen and engages a distant mob only after arriving', () => {
  const g = arena(150, 1, [{dx: 1000}])
  const hits = recordStrikes(g)
  g.special(3)
  step(g, 1, {}) // still ~1000px away: no engagement yet
  assert.equal(hits.length, 0)
  step(g, 3.2, {right: true}) // Ah Pen walks right; Jerome follows at his anchor and smacks on arrival
  assert.ok(hits.length > 0, 'Jerome followed and smacked')
})

test('A: Baygon spray from tier V — 3 ticks of x0.12 + slow inside the cone, nothing at tier III', () => {
  const g = arena(80, 1, [{dx: 400}]) // 478 from Jerome: outside smack range, inside the spray cone
  const hits = recordStrikes(g)
  const m = g.enemies[0]
  g.special(3)
  step(g, 1)
  const basic = nativeSpell(g.s, 6).power
  const spray = hits.filter(h => h.m === m)
  assert.equal(spray.length, 3)
  assert.ok(spray.every(h => close(h.amount, basic * .12)))
  assert.ok((m.slowUntil || 0) > g.time, 'spray slow applied')
  const g2 = arena(20, 1, [{dx: 400}]) // tier III: no Baygon yet (and 478 > 250, so no smack either)
  const hits2 = recordStrikes(g2)
  g2.special(3)
  step(g2, 2)
  assert.equal(hits2.length, 0)
})

test('A: washer-hidden mobs are never targeted by Jerome', () => {
  const g = arena(150, 1, [{dx: 200}])
  const m = g.enemies[0]
  m.hidden = true
  m.washHeld = true
  const hits = recordStrikes(g)
  g.special(3)
  step(g, 1.5)
  assert.equal(hits.length, 0)
})

test('S: CD 40 / duration 30; gold scales Z and X by x1.15 and Z cap +1, but never B', () => {
  const g = arena(150, 1, [{dx: 200}, {dx: 260}, {dx: 320}])
  const basic = nativeSpell(g.s, 6).power
  const hits = recordStrikes(g)
  g.special(4)
  assert.equal(g.s.boosts[1], 30)
  assert.ok(Math.abs(g.skillCD[4] - 40) < .05, `S cooldown ${g.skillCD[4]}`)
  step(g, .7) // let the buff cast's own lock expire before attacking
  g.attack() // Z stage 1 with gold: power x.85 x1.15, cap 1 + 1 = 2 targets
  step(g, .8)
  // Round 32: a Z stage-1 hit lands as 2 stacked lines, so count
  // distinct mobs struck at the gold stacked-line amount.
  const zMobs = new Set(hits.filter(h => close(h.amount, basic * .85 * 1.15 / 2)).map(h => h.m))
  assert.equal(zMobs.size, 2)
  const g2 = arena(150, 1, [{dx: 300}, {dx: 380}, {dx: 460}, {dx: 540}, {dx: 620}, {dx: 700}, {dx: 780}])
  const hits2 = recordStrikes(g2)
  g2.special(4)
  step(g2, .7) // buff cast lock expires (S stays active for 30s)
  g2.special(2) // B ticks must NOT inherit gold (pack §8 scopes gold to Z/V/X)
  step(g2, 1.35)
  const budget = nativeSpell(g2.s, 2).power
  assert.ok(hits2.length >= 6)
  assert.ok(hits2.every(h => close(h.amount, budget / 6)), `B ticks at budget/3 split into 2 lines of budget/6, got ${hits2.map(h => Math.round(h.amount))} vs ${Math.round(budget / 6)}`)
})

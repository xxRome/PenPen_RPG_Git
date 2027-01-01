import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell} from '../dist/js/progression/progression.js'

// v37.12 — Ah Pen pack batch 3: A Kuji Help (xxRome summon) and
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
  g.skillCD[2] = 9999 // v57.00: MT2 auto-casts while attacking — held on cooldown so this file's tests measure their own skill alone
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
const sig = (a, b) => Math.abs(a - b) <= Math.abs(b) * 0.02 // strike-amount signature matcher: relative, because at low levels the amounts are < 1 and close()'s absolute floor of 1 swallows every signature (the A tests below were unpassable with close() for this reason)

test('A: CD 30 / duration 30; // v52.03: buff cooldown is the standard 30s (was 35) anchor discipline — no lunge: a mob 200px from Xxrome draws no smack, contact mobs are smacked from the anchor (Batch 8)', () => {
  const g = arena(20, 1, [{dx: -278}]) // 200px behind Xxrome's anchor: the dead zone
  const hits = recordStrikes(g)
  g.special(3)
  assert.equal(g.s.boosts[0], 30)
  assert.ok(Math.abs(g.skillCD[3] - 30) < .05, `A cooldown ${g.skillCD[3]}`)
  const basic = nativeSpell(g.s, 6).power
  step(g, 1) // spawn walk-in first (110px out, spec'd) — the probe is the settled anchor
  let anchorDrift = 0
  for (let i = 0; i < 180; i++) {
    g.step(1 / 120, {})
    const sm = g.kit.summon
    if (sm) {
      assert.notEqual(sm.state, 'swing', 'Xxrome never swings at a dead-zone mob')
      anchorDrift = Math.max(anchorDrift, Math.abs(sm.x - (g.player.x - 78)))
    }
  }
  assert.ok(anchorDrift <= 3.5, `Xxrome holds his anchor (drift ${anchorDrift.toFixed(1)}px)`)
  assert.ok(!hits.some(h => sig(h.amount, basic * 4.4)), 'no Xxrome smack lines (basic x4.4) on the dead-zone mob')
  // Contact probe: a mob 108px from Xxrome and 48px from the girl is
  // smacked by BOTH from their anchors (2 lines each, totals x8.8/x6.6).
  // Rebalanced 35pct (2026-12-23): follower melee mults x1.10 (0.40->0.44, 0.30->0.33) for the A 1.70 factor.
  // v50.45 (xxRome, via Skills Edit chat): summon damage x20 — melee mults 0.44->8.8, 0.33->6.6 (lines are the halves, 4.4/3.3).
  const g2 = arena(20, 1, [{dx: 30}])
  const hits2 = recordStrikes(g2)
  g2.special(3)
  step(g2, 2)
  assert.ok(hits2.filter(h => sig(h.amount, basic * 4.4)).length >= 2, 'Xxrome smack: 2 lines of basic x4.4')
  assert.ok(hits2.filter(h => sig(h.amount, basic * 3.3)).length >= 2, 'girl broom: 2 lines of basic x3.3')
  assert.ok(!hits2.some(h => sig(h.amount, basic * 8.8)), 'no single full-size smack line (split, never multiplied)')
})

test('A: the followers trail Ah Pen and engage only on arrival', () => {
  const g = arena(150, 1, [{dx: 1000}])
  const hits = recordStrikes(g)
  g.special(3)
  step(g, 1, {}) // still ~1000px away: no engagement yet
  assert.equal(hits.length, 0)
  step(g, 3.2, {right: true}) // Ah Pen walks right; the pair follows and engages on arrival
  assert.ok(hits.length > 0, 'the followers followed and engaged')
})

test('A: Baygon is the tier-V ranged answer — 3 ticks of x2.64 + slow; at tier III the band is answered by throws, never spray', () => { // v50.45: tick x0.132 -> x2.64 (summon damage x20)
  const g = arena(80, 1, [{dx: 400}]) // 478 from Xxrome: inside the 250-480 band
  const hits = recordStrikes(g)
  const m = g.enemies[0]
  g.special(3)
  step(g, 1.2)
  const basic = nativeSpell(g.s, 6).power
  const spray = hits.filter(h => h.m === m && sig(h.amount, basic * 2.64)) // Rebalanced 35pct: spray tick x0.12 -> x0.132 (follower x1.10); v50.45: x20 -> 2.64
  assert.equal(spray.length, 3)
  assert.ok((m.slowUntil || 0) > g.time, 'spray slow applied')
  const g2 = arena(20, 1, [{dx: 400}]) // tier III: iPhone / plaster throws answer the band
  const hits2 = recordStrikes(g2)
  const basic2 = nativeSpell(g2.s, 6).power
  g2.special(3)
  step(g2, 2)
  const tight = (a, b) => Math.abs(a - b) <= Math.abs(b) * 0.02 // relative: the old absolute .05 window cannot separate x2.64 ticks from x2.75 lines at this level's amounts either (v50.45: both x20)
  assert.ok(!hits2.some(h => tight(h.amount, basic2 * 2.64)), 'no spray ticks at tier III')
  assert.ok(hits2.filter(h => tight(h.amount, basic2 * 2.75)).length >= 2, 'tier III throws land (2 lines of basic x2.75)')
})

test('A: washer-hidden mobs are never targeted by xxRome', () => {
  const g = arena(150, 1, [{dx: 200}])
  const m = g.enemies[0]
  m.hidden = true
  m.washHeld = true
  const hits = recordStrikes(g)
  g.special(3)
  step(g, 1.5)
  assert.equal(hits.length, 0)
})

test('S: CD 30 / duration 30; // v52.03: buff cooldown is the standard 30s (was 40) gold scales Z and X by x1.15 and Z cap +1, but never B', () => {
  const g = arena(150, 1, [{dx: 200}, {dx: 260}, {dx: 320}])
  const basic = nativeSpell(g.s, 6).power
  const hits = recordStrikes(g)
  g.special(4)
  assert.equal(g.s.boosts[1], 30)
  assert.ok(Math.abs(g.skillCD[4] - 30) < .05, `S cooldown ${g.skillCD[4]}`)
  step(g, .7) // let the buff cast's own lock expire before attacking
  g.attack() // Z stage 1 with gold: power x1.15 (v52.07: the stage-1 factor is a flat 1 now, was x.85), cap 1 + 1 = 2 targets
  step(g, .8)
  // Round 32: a Z stage-1 hit lands as 2 stacked lines, so count
  // distinct mobs struck at the gold stacked-line amount.
  const zMobs = new Set(hits.filter(h => close(h.amount, basic * 1.15 / 2)).map(h => h.m))
  assert.equal(zMobs.size, 2)
  const g2 = arena(150, 1, [{dx: 300}, {dx: 380}, {dx: 460}, {dx: 540}, {dx: 620}, {dx: 700}, {dx: 780}])
  const hits2 = recordStrikes(g2)
  g2.special(4)
  step(g2, .7) // buff cast lock expires (S stays active for 30s)
  g2.skillCD[2] = 0; assert.ok(g2.kit.autoB(), 'auto-cast fired') // v57.00 drive — B ticks must NOT inherit gold (pack §8 scopes gold to Z/V/X)
  step(g2, 1.35)
  const budget = nativeSpell(g2.s, 2).power
  assert.ok(hits2.length >= 6)
  assert.ok(hits2.every(h => close(h.amount, budget / 9)), `B lines pay the full native line (budget/9) at the first wash tick (v50.37 one-event payment; v57.00: 9 standard Tier VII lines, was budget/3), got ${hits2.map(h => Math.round(h.amount))} vs ${Math.round(budget / 9)}`)
})

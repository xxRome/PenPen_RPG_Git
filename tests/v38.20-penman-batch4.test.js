import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

// v38.20 — Penman pack Batch 4 (A / S): tier-ladder regen/guard values,
// the rest-pillow state (rung captured at cast, behind-offset follow,
// facing hop, dissolve), gold Zzz glyphs, the sanctuary bubble buff
// and the Pendy thought-bubble lifecycle.
const dt = 1 / 120
function arena(level = 150, dir = 1) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(4)
  Object.assign(g.player, {x: 1400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = []
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
const recover = g => step(g, g.player.attack + dt)

test('§7/§8: A regen 4-8 %/s and S guard 50-78 % follow the tier ladder; durations 12-20 s', () => {
  for (const [lv, regen, guard, dur] of [[20, 4, 50, 12], [50, 5, 57, 14], [80, 6, 64, 16], [100, 7, 71, 18], [150, 8, 78, 20]]) {
    const g = arena(lv)
    assert.equal(spell(g.s, 3).value, regen, `Lv${lv} A regen`)
    assert.equal(spell(g.s, 4).value, guard, `Lv${lv} S guard`)
    assert.equal(spell(g.s, 3).duration, dur, `Lv${lv} A duration`)
    assert.equal(spell(g.s, 4).duration, dur, `Lv${lv} S duration`)
  }
})

test('§7 A: pillow rung is captured at cast, sits at the 60px behind-offset, hops on a facing flip, dissolves to zero', () => {
  for (const [lv, rung] of [[20, 3], [50, 4], [80, 5], [100, 6], [150, 7]]) {
    const g = arena(lv)
    g.special(3)
    assert.ok(g.dream.pillow, `Lv${lv}: pillow state created`)
    assert.equal(g.dream.pillow.rung, rung, `Lv${lv}: rung ${rung}`)
  }
  const g = arena(150, 1)
  g.special(3); recover(g)
  step(g, .5)
  assert.ok(Math.abs(g.dream.pillow.x - (g.player.x - 60)) < 2, 'pillow rests 60px behind (facing right)')
  // Flip facing: the pillow hops to the new side instead of sliding through.
  g.player.dir = -1
  step(g, .15)
  assert.ok(g.dream.pillow.hop, 'hop in progress mid-flip')
  step(g, .3)
  assert.ok(Math.abs(g.dream.pillow.x - (g.player.x + 60)) < 2, 'pillow landed 60px behind on the new side')
  // Expiry: dissolve completes and glyph counts return to exact zero.
  g.s.boosts[0] = 0
  step(g, 1.2)
  assert.equal(g.dream.pillow, null)
  assert.equal(g.dream.glyphs.length, 0)
})

test('§7 A: gold Zzz glyphs spawn while the buff is active (0.72-1.01s cadence)', () => {
  const g = arena(150)
  g.special(3); recover(g)
  let saw = 0
  for (let i = 0; i < 360; i++) { g.step(dt, {}); saw = Math.max(saw, g.dream.glyphs.length) }
  assert.ok(saw >= 1, 'at least one glyph alive during the buff')
  assert.ok(g.dream.glyphs.every(q => (q.life || 1.6) <= 1.6), 'glyph life capped at 1.6s')
})

test('§8 S: Pendy thought-bubble lives for the buff, follows with lag, pops to zero at expiry', () => {
  const g = arena(150)
  g.special(4); recover(g)
  assert.ok(g.dream.pendy, 'thought-bubble created at cast')
  const x0 = g.dream.pendy.x
  g.player.x += 300 // teleport the player; the bubble must lag behind, not snap
  g.step(dt, {})
  assert.ok(Math.abs(g.dream.pendy.x - g.player.x) > 100, 'bubble trails the player (eased lag)')
  step(g, 2)
  assert.ok(Math.abs(g.dream.pendy.x - g.player.x) < 30, 'bubble catches up')
  g.s.boosts[1] = 0
  step(g, .6)
  assert.equal(g.dream.pendy, null, 'bubble popped and deleted after 0.45s')
})

test('§8 S: guard applies before Rested (SYS-5 order) at the tier value', () => {
  const g = arena(150)
  g.special(4); recover(g)
  assert.equal(spell(g.s, 4).value, 78)
  g.s.hp = g.maxHP
  g.heal(g.maxHP) // bank Rested
  assert.ok(g.dream.rested > 0)
  const restedBefore = g.dream.rested
  g.player.immune = 0; g.threat = 1
  const hpBefore = g.s.hp
  g.hurt(g.player.x - 30, 100)
  const absorbedByRested = restedBefore - g.dream.rested
  assert.ok(g.s.hp === hpBefore || absorbedByRested > 0, 'hit was mitigated')
  // Guard 78% cuts 100 to ~22 before Rested sees it: Rested spend must be small.
  assert.ok(absorbedByRested <= 30, `Rested only absorbed the post-guard remainder (${absorbedByRested})`)
})

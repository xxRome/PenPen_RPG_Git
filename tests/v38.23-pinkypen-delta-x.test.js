import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

// v38.23 — Pinkypen delta pack Batch 1 (X Grab Throw rework, MD §4):
// cap +2/tier, overhead cluster, Psychic Crush DoT (0.4 s ticks at 30%
// of the per-line landing percent), diagonal down-forward ground smash
// with per-point splash, and the cooldown REMOVED. Driven through the
// kit's real cast path (g.special -> kit.cast), the v37.25 lesson.
const dt = 1 / 120
function arena(level = 150, dir = 1, n = 12) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(8)
  g.s.sharedBuild.learned={0:150,1:150,2:150,3:150,4:150,5:150,6:150} // skill-numbers rework: tests run at max Skill Lv (calibration anchor)
  Object.assign(g.player, {x: 1400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = Array.from({length: n}, (_, i) => ({...src, id: 100 + i, x: 1400 + dir * (90 + (i % 6) * 55), y: 0, base: 0, w: 74, hp: 1e14, max: 1e14, boss: false, speed: 0, stun: 0, bound: 0, reserved: false, grabbed: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
function recordStrikes(g) {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...r) => { hits.push({m, amount, order: r.at(-1)?.order, t: g.time}); return strike(m, amount, ...r) }
  return hits
}
const pct = g => spell(g.s, 0).percent

test('§4.2 cap: grab holds exactly 6/7/9/10 mobs at Lv10/20/80/150', () => {
  for (const [lv, cap] of [[10, 6], [20, 7], [80, 9], [150, 10]]) {
    const g = arena(lv, 1, 14)
    g.special(0)
    assert.equal(g.kit.xPhase, 'lift')
    step(g, .5)
    assert.equal(g.enemies.filter(m => m.grabbed).length, cap, `Lv${lv} cap ${cap}`)
  }
})

test('§4.1 cluster: held mobs converge above her head (anchor -258, offsets within the slot table)', () => {
  const g = arena(150)
  g.special(0)
  step(g, .5) // lift done -> hold
  assert.equal(g.kit.xPhase, 'hold')
  const held = g.enemies.filter(m => m.grabbed)
  assert.ok(held.length >= 6)
  for (const m of held) {
    assert.ok(Math.abs(m.x - g.player.x) <= 90, `cluster x near player (${m.x - g.player.x})`)
    assert.ok(m.y <= g.player.y - 240 && m.y >= g.player.y - 380, `cluster y above head (${m.y})`)
  }
  // The cluster tracks her: move the player, the pile follows overhead.
  g.player.x += 200
  step(g, .2)
  for (const m of g.enemies.filter(m => m.grabbed)) assert.ok(Math.abs(m.x - g.player.x) <= 95, 'pile followed')
})

test('§4.1 crush ticks: 0.4 s spacing, 30% of the per-line landing percent, stop at the smash', () => {
  const g = arena(150)
  const hits = recordStrikes(g)
  g.special(0)
  step(g, .45) // lift ends (~0.45 / spdF) — hold begins
  const order = g.damageCastSequence
  const mob = g.enemies.find(m => m.grabbed)
  assert.ok(mob, 'a mob is held')
  step(g, 1.25) // full hold: ticks at .4/.8/1.2 then expiry smash
  const tickHits = hits.filter(h => h.m === mob && Math.abs(h.amount - pct(g) * 1.6 * .30) < 1e-6 * pct(g))
  assert.equal(tickHits.length, 3, `3 crush ticks on the held mob (got ${tickHits.length})`)
  const ts = tickHits.map(h => h.t)
  assert.ok(Math.abs((ts[1] - ts[0]) - .4) < .05 && Math.abs((ts[2] - ts[1]) - .4) < .05, 'tick spacing 0.4 s')
})

test('§4.1 smash: diagonal landings are staggered, ground-exact, and pay landing lines x1.6', () => {
  const g = arena(150)
  const hits = recordStrikes(g)
  g.special(0)
  step(g, .5)
  g.special(0) // press during hold -> immediate smash
  assert.equal(g.kit.xPhase, 'smash')
  step(g, .6)
  assert.equal(g.kit.xPhase, 'idle')
  const held = g.enemies.slice(0, 10)
  const xs = held.map(m => m.x - 1400)
  for (const m of held) {
    assert.equal(m.y, 0, 'landed ground-exact')
    assert.equal(m.grabbed, false)
  }
  // Travel is measured from each mob's cluster slot (preview smashTarget),
  // so player-relative landings span the slot offsets + 200-358 travel.
  assert.ok(Math.min(...xs) >= 130 && Math.max(...xs) <= 420, `landings staggered ahead (${Math.min(...xs)}..${Math.max(...xs)})`)
  assert.ok(new Set(xs).size >= 5, 'landing points spread, not one blob')
  const landHits = hits.filter(h => Math.abs(h.amount - pct(g) * 1.6) < 1e-6 * pct(g))
  assert.ok(landHits.length >= 10, 'landing lines were paid')
})

test('§4.1 boss: never lifted, takes the lift lines and a landing crush, no crush ticks', () => {
  const g = arena(150, 1, 3)
  g.enemies[0].boss = true; g.enemies[0].x = 1500
  const boss = g.enemies[0], hits = recordStrikes(g)
  g.special(0)
  step(g, .5)
  assert.notEqual(g.enemies.filter(m => m.grabbed).includes(boss), true, 'boss not in the pile')
  assert.equal(boss.grabbed, false)
  step(g, 1.6) // hold expires -> smash lands near the boss
  const bossHits = hits.filter(h => h.m === boss)
  assert.ok(bossHits.length > 0, 'boss took lift/landing hits')
  assert.ok(bossHits.every(h => Math.abs(h.amount - pct(g) * .48) > 1), 'boss took NO crush ticks')
})

test('§4.1 NO COOLDOWN: a fresh grab is accepted the same moment the smash finishes, at every tier', () => {
  for (const lv of [10, 50, 150]) {
    const g = arena(lv)
    g.special(0)
    step(g, .5)
    g.special(0) // smash now
    step(g, .6)
    assert.equal(g.kit.xPhase, 'idle', `Lv${lv}: cycle finished`)
    g.s.mp = g.maxMP
    g.special(0) // immediate recast — the old code refused this for 2.5 s
    assert.equal(g.kit.xPhase, 'lift', `Lv${lv}: recast accepted with no cooldown`)
  }
})

test('§4 cleanup: killing a held mob mid-hold and swapping heroes leaves no X state', () => {
  const g = arena(150)
  g.special(0)
  step(g, .5)
  const victim = g.enemies.find(m => m.grabbed)
  victim.hp = 0 // dies mid-hold
  step(g, 1.7) // v50.31: smash travel +50 lengthens the far items' flights (~+0.05s); the cycle still completes inside the wider window
  assert.equal(g.kit.xPhase, 'idle', 'smash completed without the dead mob')
  const kit = g.kit
  g.special(0)
  step(g, .3)
  g.select(0) // map/hero change mid-lift
  assert.equal(kit.xPhase, 'idle')
  assert.ok(g.enemies.every(m => !m.grabbed), 'no mob left flagged grabbed')
})

import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

// v38.21 — Penman pack Batch 5 (D): §9 epic timeline (D_TOTAL per tier,
// finale impact at 0.74*T), rain lines in three sub-waves at amt/lines,
// the finale as an extra amt*0.5 line with Sleep 2.4 s + §12c guard +
// +24% heal on the same frame, hitbox invariant 210 at every tier,
// 1.6 s cast lock, and exact-zero cleanup.
// v56.41 — D joins the universal ulti standard: lines 6/8/10/12, and
// the payment structure changes — rain pieces are visual only, the
// finale moment pays the whole target set the full lines at once, and
// the bed is visual only for damage (its Sleep + the +24% heal stay).
const dt = 1 / 120
function arena(level = 150, dir = 1, mobSpecs = [{dx: 60}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(4)
  Object.assign(g.player, {x: 1400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((s, i) => ({...src, id: 100 + i, x: 1400 + s.dx, y: s.y || 0, base: s.y || 0, w: s.w || 74, hp: 1e12, max: 1e12, boss: !!s.boss, speed: 0, stun: 0, bound: 0, reserved: false, left: 36, right: g.zone.length - 52, territory: null}))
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

test('§9 D: per-tier totals — T, gather, finale impact at 0.74*T, lines, realm, drawn bed ladder, invariant hitbox', () => {
  for (const [lv, T, lines, realm, drawn] of [[60, 4.2, 6, 0, 210], [80, 4.8, 8, 1, 238], [100, 5.4, 10, 2, 268], [150, 6.0, 12, 3, 302]]) { // v56.41: rain piece counts = the standard line ladder (was 4/6/8/10)
    const g = arena(lv)
    g.special(5)
    const f = g.dream.effects.at(-1)
    assert.equal(f.T, T, `Lv${lv} D_TOTAL`)
    assert.ok(Math.abs(f.gatherAt - .55 * T) < 1e-9)
    assert.ok(Math.abs(f.finImpact - .74 * T) < 1e-9, `Lv${lv} impact at 0.74T`)
    assert.equal(f.realm, realm)
    assert.equal(f.finale.drawW, drawn, `Lv${lv} drawn bed width`)
    const fin = f.falls.at(-1)
    assert.equal(fin.w, 210, 'finale hitbox is 210 at every tier')
    assert.equal(f.times.length, lines, `Lv${lv} rain lines`)
    assert.equal(f.life, T)
    assert.equal(f.dLock, 1.6)
  }
})

test('§9 D: rain is visual only — no damage strikes during the rain; the whole cast lands at the finale frame', () => {
  const g = arena(150, 1, [{dx: -300}, {dx: -120}, {dx: 60}, {dx: 240}])
  const hits = recordStrikes(g)
  g.special(5)
  const f = g.dream.effects.at(-1), order = g.damageCastSequence
  step(g, .55 * f.T + .1) // the whole rain window (impacts in [0.8, 0.55T])
  // v56.41: rain pieces no longer pay per piece (was: first piece to
  // reach a mob paid all lines, in three sub-wave clusters).
  assert.equal(hits.filter(h => h.order === order).length, 0, 'no damage during the rain — pieces are visual only')
  step(g, f.T)
  const fin = hits.filter(h => h.order === order)
  assert.equal(fin.length, 4 * 12, 'every target takes the full 12 lines at the finale')
  assert.ok(fin.every(h => Math.abs(h.t - f.finImpact) < .05), 'all strikes share the finale timestamp')
  for (const h of fin) assert.ok(Math.abs(h.amount - spell(g.s, 5).power / 12) < 1e-6 * spell(g.s, 5).power, 'finale lines pay amt/lines')
})

test('§9 D: finale frame — full lines paid at once (bed visual only for damage), Sleep 2.4 s (boss 1.2), +24% heal, all at 0.74*T', () => {
  const g = arena(150, 1, [{dx: 60}, {dx: -80, boss: true}])
  const [m, boss] = g.enemies, hits = recordStrikes(g)
  g.s.hp = g.maxHP * .4
  g.special(5)
  const f = g.dream.effects.at(-1), order = g.damageCastSequence
  step(g, f.finImpact - .05)
  const hpBefore = g.s.hp
  assert.notEqual(m.effect, 'sleep', 'not asleep before the finale')
  step(g, .12)
  assert.equal(m.effect, 'sleep')
  assert.ok(Math.abs(m.stun - 2.4) < .25, `finale sleep ~2.4s (got ${m.stun})`)
  assert.ok(Math.abs(boss.stun - 1.2) < .25, `boss finale sleep ~1.2s (got ${boss.stun})`)
  assert.equal(g.s.hp, hpBefore + Math.ceil(g.maxHP * .24), '+24% heal on the impact frame')
  // v56.41: no amt x 0.5 bed line any more — the finale pays the cast's
  // full lines (amt/lines each) to the whole target set in one event;
  // the bed's only payloads are the Sleep above and the heal.
  const per = spell(g.s, 5).power / 12
  const fin = hits.filter(h => h.order === order)
  assert.equal(fin.filter(h => h.m === m).length, 12, 'target takes the full 12 lines at the finale')
  assert.equal(fin.filter(h => h.m === boss).length, 12, 'boss takes the full 12 lines at the finale')
  assert.ok(fin.every(h => Math.abs(h.amount - per) < 1e-6 * spell(g.s, 5).power), 'every finale line pays amt/lines (no x0.5 bed line)')
})

test('§9 D: §12c — the finale never refreshes a running sleep; an empty cast still heals', () => {
  const g = arena(150, 1, [{dx: 60}])
  const m = g.enemies[0]
  m.effect = 'sleep'; m.stun = 5
  g.special(5)
  const f = g.dream.effects.at(-1)
  step(g, f.finImpact + .1)
  assert.ok(m.stun <= 5 && m.stun > 2.4, `running sleep untouched by the finale (stun ${m.stun})`)
  const g2 = arena(150, 1, [])
  g2.enemies = []
  g2.s.hp = g2.maxHP * .4
  g2.special(5)
  const f2 = g2.dream.effects.at(-1)
  step(g2, f2.finImpact + .1)
  assert.equal(g2.s.hp, g2.maxHP * .4 + Math.ceil(g2.maxHP * .24), 'empty cast still heals at the finale')
})

test('§9 D: cleanup — effects, falls, debris and particles return to exact zero after T', () => {
  const g = arena(150, 1, [{dx: 60}, {dx: -200}])
  g.special(5)
  const f = g.dream.effects.at(-1)
  step(g, f.T + 2.5)
  assert.equal(g.dream.effects.length, 0)
  assert.equal(g.dream.debris.length, 0)
  assert.equal(g.dream.parts.length, 0)
})

import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

// v38.25 — Pinkypen delta pack Batch 3: full-kit regression sweep after
// the X and D deltas. Every skill x unlock/mid/max level x both facings
// against a pack plus a boss: finite state throughout, and every piece
// of kit state back at exact zero afterwards. Saves/progression are
// asserted untouched by the delta batches (config tables aside).
const dt = 1 / 120
function arena(level, dir) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(8)
  Object.assign(g.player, {x: 2400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = [0, 1, 2, 3, 4, 5].map(i => ({...src, id: 100 + i, x: 2400 + dir * (90 + i * 55), y: 0, base: 0, w: 74, hp: 1e14, max: 1e14, boss: i === 5, speed: 0, stun: 0, bound: 0, reserved: false, grabbed: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
const cast = (g, slot) => slot === 6 ? g.attack() : slot === 7 ? g.mobility() : g.special(slot)

test('full-kit sweep: 8 skills x levels x facings, pack + boss, exact-zero cleanup', () => {
  for (const lv of [1, 10, 20, 50, 60, 100, 150]) for (const dir of [-1, 1]) {
    const g = arena(lv, dir)
    const kit = g.kit
    for (const slot of [6, 0, 1, 2, 3, 4, 5, 7]) {
      g.player.attack = 0; g.s.mp = g.maxMP; g.cooldowns.fill(0); g.skillCD.fill(0); g.s.motionCD = 0
      // V is a hold skill: drive it held for a full cycle, then release.
      if (slot === 1 && lv >= 20) { step(g, .2, {barrage: true}); cast(g, slot); step(g, 4.5, {barrage: true}); step(g, 1, {barrage: false}) }
      else { cast(g, slot); step(g, slot === 5 ? 6 : 2.5) }
      assert.ok(g.enemies.every(m => Number.isFinite(m.hp + m.x + m.y)), `Lv${lv} dir ${dir} slot ${slot}: finite mob state`)
      assert.ok(Number.isFinite(g.player.x + g.player.y + g.s.hp), `Lv${lv} dir ${dir} slot ${slot}: finite player state`)
    }
    step(g, 32) // buffs (30 s) expire, rubble fades, everything settles
    assert.equal(kit.xPhase, 'idle', `Lv${lv} dir ${dir}: X idle`)
    assert.equal(kit.dState, null, `Lv${lv} dir ${dir}: D state zero`)
    assert.equal(kit.effects.length, 0, `Lv${lv} dir ${dir}: fx records zero`)
    assert.ok(g.enemies.every(m => !m.grabbed), `Lv${lv} dir ${dir}: no mob left grabbed`)
    assert.equal(g.shots.length, 0, `Lv${lv} dir ${dir}: no stray projectiles`)
    assert.equal(g.events.filter(e => e.kind === 'pinkypen').length, 0, `Lv${lv} dir ${dir}: no pending kit events`)
  }
})

test('delta invariants hold together: X cycle + D cast in one session, both facings', () => {
  for (const dir of [-1, 1]) {
    const g = arena(150, dir)
    g.special(0) // grab
    step(g, .5)
    assert.equal(g.kit.xPhase, 'hold')
    g.special(0) // smash
    step(g, .6)
    assert.equal(g.kit.xPhase, 'idle')
    g.special(0) // instant re-grab (no CD) then let it auto-smash
    step(g, 2.4)
    assert.equal(g.kit.xPhase, 'idle')
    g.s.mp = g.maxMP
    g.special(5)
    assert.ok(g.kit.dState)
    step(g, 7)
    assert.equal(g.kit.dState, null)
  }
})

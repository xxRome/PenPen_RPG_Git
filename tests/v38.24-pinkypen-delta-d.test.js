import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

// v38.24 — Pinkypen delta pack Batch 2 (D Cityfall staging, MD §5):
// props pulled in from off-screen, hover cascade behind her, steep
// near-straight slams, and the HDB finale rising to a high hover
// (bottom edge 430 px above the ground line) before it smashes down.
// Damage, sets, flight durations and cooldown are unchanged from live.
const dt = 1 / 120
function arena(level = 60, dir = 1, x = 3000) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(8)
  Object.assign(g.player, {x, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = [0, 1, 2].map(i => ({...src, id: 100 + i, x: x + dir * (300 + i * 40), y: 0, base: 0, w: 74, hp: 1e14, max: 1e14, boss: false, speed: 0, stun: 0, bound: 0, reserved: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, {}) }

test('§5 pull-in: props start off-screen behind her at ground level and yank into the cascade', () => {
  const g = arena(60, 1)
  g.special(5)
  const ds = g.kit.dState
  assert.ok(ds, 'D cast')
  for (const [i, pr] of ds.objs.entries()) {
    assert.equal(pr.phase, 'pull')
    assert.ok(pr.x <= g.player.x - 500 - i * 100, `prop ${i} starts off-screen behind (${pr.x - g.player.x})`)
    assert.ok(Math.abs((pr.y + pr.h / 2) - 0) < 60, `prop ${i} starts resting near ground level`)
  }
  step(g, .45)
  for (const pr of ds.objs) assert.ok(pr.x > g.player.x - 560, 'props are visibly inbound, nothing teleported or faded in')
})

test('§5 hover assembly completes before the first launch at 0.80 s', () => {
  const g = arena(100, 1)
  g.special(5)
  const ds = g.kit.dState, f = ds.f
  step(g, .79 * f)
  assert.ok(ds.objs.every(o => o.phase !== 'fly'), 'nothing launches before assembly completes')
  const street = ds.objs.filter(o => !o.finale)
  // Ulti centring (xxRome, 2026-12-26): the cascade is no longer behind
  // her — hover slots are symmetric around the player x (mean = player x,
  // each within the symmetric slot spread), still hovering high.
  const meanX = street.reduce((a, pr) => a + pr.x, 0) / street.length
  assert.ok(Math.abs(meanX - g.player.x) <= 1, `cascade centred on her (mean offset ${meanX - g.player.x})`)
  for (const pr of street) {
    assert.equal(pr.phase, 'hover')
    assert.ok(Math.abs(pr.x - g.player.x) <= (street.length - 1) / 2 * 124 + 1, 'cascade slot symmetric around her')
    assert.ok(pr.y < -180, 'cascade hovers high')
  }
  step(g, .1 * f)
  assert.ok(street.some(o => o.phase === 'fly'), 'first launch fires at 0.80 s')
})

test('§5 finale: the HDB rises to the high hover — bottom edge ~430 px above the ground line', () => {
  const g = arena(150, 1)
  g.special(5)
  const ds = g.kit.dState
  let high = null
  for (let i = 0; i < 120 * 3 && !high; i++) {
    g.step(dt, {})
    const fin = ds.objs.find(o => o.finale)
    if (fin.phase === 'hoverHigh') high = fin.ground - (fin.y + fin.h / 2) // hdb pad is 0
  }
  assert.ok(high !== null, 'finale reached the high hover')
  assert.ok(Math.abs(high - 430) <= 9, `hover bottom edge ${high.toFixed(1)} px above the ground line (bob ±5)`)
})

test('§5 slam: street impacts are ground-exact, the finale shatters on contact, state cleans up', () => {
  const g = arena(150, -1)
  const hp0 = g.enemies.map(m => m.hp)
  g.special(5)
  const ds = g.kit.dState
  let sawChunks = false, worstSink = -1e9
  for (let i = 0; i < 120 * 9 && g.kit.dState; i++) {
    g.step(dt, {})
    const d = g.kit.dState
    if (!d) break
    for (const pr of d.objs) if (pr.phase === 'done') worstSink = Math.max(worstSink, pr.y - pr.cyEnd)
    if (d.chunks.length) {
      sawChunks = true
      const fin = d.objs.find(o => o.finale)
      for (const ch of d.chunks) worstSink = Math.max(worstSink, (ch.y + ch.h / 2) - fin.ground - 31) // pile allowance 30
    }
  }
  assert.equal(worstSink <= 0.01, true, `nothing sank below its ground line (worst ${worstSink})`)
  assert.ok(sawChunks, 'HDB shattered into chunks on contact')
  assert.ok(g.enemies.some((m, i) => m.hp < hp0[i]), 'the set damaged mobs in the fall zone')
  assert.equal(g.kit.dState, null, 'ulti state fully cleaned up')
})

test('§5 near a wall: the cascade clamps into the arena and the cast still completes', () => {
  const g = arena(100, -1, 420)
  g.special(5)
  const ds = g.kit.dState
  step(g, .7)
  for (const pr of ds.objs) assert.ok(pr.x >= pr.w * .3 - 1 && pr.x <= g.zone.length - pr.w * .3 + 1, `prop clamped inside the arena (${pr.x})`)
  step(g, 8)
  assert.equal(g.kit.dState, null, 'cast completed and cleaned up near the wall')
})

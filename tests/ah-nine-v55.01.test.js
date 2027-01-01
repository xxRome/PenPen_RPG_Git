// Ah Nine v55.01 (implementation pack, Ah Nine Skills chat) — delivery
// probes for the new kit: X envelope target caps, Z trapezoid gating,
// Psychic Mark preference, D gather + Tier VII echo (visual only),
// V fleet minis (visual only), B slam-tick timing.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 100; this.complete = true } }
const {spell} = await import('../dist/js/progression/progression.js')
const {Adventure} = await import('../dist/js/core/game.js')

function arena(lv = 150, dir = 1) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(lv); g.select(9)
  // v57.00: MT2 auto-casts while attacking — isolate it (held on
  // cooldown) so this file's tests measure their own skill alone.
  g.skillCD[2] = 9999
  g.s.sharedBuild.learned = {0: lv, 1: lv, 2: lv, 3: lv, 4: lv, 5: lv, 6: lv}
  g.s.mp = 5000
  Object.assign(g.player, {x: 1400, y: 0, grounded: true, dir, immune: 20})
  g.patrol = g.loot = () => {}
  const base = g.enemies[0]
  const mob = (dx, boss = false) => ({...base, x: 1400 + dx, y: 0, base: 0, w: 52, hp: 1e12, max: 1e12, boss,
    left: 0, right: 3960, territory: null, reserved: false})
  const strikes = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...rest) => { strikes.set(m, (strikes.get(m) || 0) + 1); return orig(m, ...rest) }
  return {g, mob, strikes}
}
const step = (g, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) g.step(1 / 60, {}) }

test('X envelope cap: Lv150 pays exactly 8 of 10 in-envelope mobs, full lines each', () => {
  const {g, mob, strikes} = arena(150)
  const ms = []
  for (let i = 0; i < 10; i++) ms.push(mob(150 + i * 55))
  g.enemies = ms
  g.special(0); step(g, 2.5)
  const paid = ms.filter(m => (strikes.get(m) || 0) > 0)
  assert.equal(paid.length, 8, 'cap 8 at Tier VII')
  for (const m of paid) assert.equal(strikes.get(m), spell(g.s, 0).lines, 'full lines per paid mob')
})

test('X envelope cap: Lv20 pays exactly 6 of 8 in-envelope mobs', () => {
  const {g, mob, strikes} = arena(20)
  const ms = []
  for (let i = 0; i < 8; i++) ms.push(mob(150 + i * 60))
  g.enemies = ms
  g.special(0); step(g, 2.5)
  const paid = ms.filter(m => (strikes.get(m) || 0) > 0)
  assert.equal(paid.length, 6, 'cap 6 at Tier II')
  for (const m of paid) assert.equal(strikes.get(m), spell(g.s, 0).lines)
})

test('Z trapezoid gating: above the trap and beyond range pay nothing; pen reaches 830 at VII', () => {
  { const {g, mob, strikes} = arena(150)
    const m = mob(300); m.y = -500; g.enemies = [m] // far above the trapezoid
    g.attack(); step(g, .6)
    assert.equal(strikes.get(m) || 0, 0, 'outside the trapezoid vertically') }
  { const {g, mob, strikes} = arena(150)
    const m = mob(880); g.enemies = [m] // 850 from the trap origin — beyond the 840 range row
    for (let i = 0; i < 4; i++) { g.attack(); step(g, .6) }
    assert.equal(strikes.get(m) || 0, 0, 'beyond range for every step incl. the pen') }
  { const {g, mob, strikes} = arena(150)
    const m = mob(830); g.enemies = [m]
    g.attack(); step(g, .6); g.attack(); step(g, .6); g.attack(); step(g, .95)
    const before = strikes.get(m) || 0
    g.attack(); step(g, 1.2) // step 4: the pen's path-derived travel limit reaches 830
    assert.equal((strikes.get(m) || 0) - before, 3, 'step 4 pen pays its 3 lines at 830') }
})

test('Psychic Mark: Shakebubu zaps the marked mob over a nearer unmarked one', () => {
  const {g, mob, strikes} = arena(150)
  const near = mob(-100), far = mob(300) // near is behind her: inside S range, outside the Z trap
  g.enemies = [near, far]
  g.special(4); step(g, .3)
  assert.equal(strikes.get(near) || 0, 1, 'first zap takes the nearest (unmarked) mob')
  assert.equal(strikes.get(far) || 0, 0)
  step(g, .25)
  g.attack(); step(g, .55) // Z step 1 hits only the far mob (trap-gated) and marks it, before zap 2 fires
  assert.ok((far._markT || 0) > 0, 'far mob carries the Psychic Mark')
  assert.equal(strikes.get(near) || 0, 1, 'near mob untouched by Z')
  step(g, .4) // zap 2 fires inside this window: the mark wins over distance
  assert.ok((strikes.get(far) || 0) >= 2, 'marked far mob zapped (Z line + zap)')
  assert.equal(strikes.get(near) || 0, 1, 'near mob not zapped again while the mark lives')
})

test('D gather: mobs drift to centre and pay NOTHING before impact', () => {
  const {g, mob, strikes} = arena(150)
  const m = mob(500); g.enemies = [m]
  g.special(5); step(g, 1.5)
  assert.equal(strikes.get(m) || 0, 0, 'no payment during the fall')
  assert.ok(Math.abs(m.x - g.player.x) < 480, 'gather dragged the mob inward (' + m.x + ')')
  step(g, 1.2)
  assert.equal(strikes.get(m), spell(g.s, 5).lines, 'full lines on impact')
})

test('D echo (Tier VII): the echo chunk pays ZERO lines; no echo below VII', () => {
  const {g, mob, strikes} = arena(150)
  const m = mob(200); g.enemies = [m]
  g.special(5)
  assert.ok(g.kit.crash.echo, 'echo exists at Tier VII')
  step(g, 4.5)
  assert.equal(strikes.get(m), spell(g.s, 5).lines, 'exactly the main lines — the echo added none')
  const low = arena(100)
  const m2 = low.mob(200); low.g.enemies = [m2]
  low.g.special(5)
  assert.equal(low.g.kit.crash.echo, null, 'no echo below Tier VII')
  step(low.g, 4.5)
  assert.equal(low.strikes.get(m2), spell(low.g.s, 5).lines)
})

test('V fleet: minis are visual only — a bystander on the target point takes nothing', () => {
  const {g, mob, strikes} = arena(150)
  const target = mob(300), bystander = mob(300)
  g.enemies = [target, bystander]
  g.special(1)
  assert.ok(g.kit.minis.length > 0, 'fleet spawned at Tier VII')
  step(g, 2.2)
  assert.equal(strikes.get(target), spell(g.s, 1).lines, 'main beam pays its lines')
  assert.equal(strikes.get(bystander) || 0, 0, 'fleet fire never pays')
})

test('B timing: no lines during lift/hold — everything lands on the slam tick', () => {
  const {g, mob, strikes} = arena(150)
  const m = mob(250); g.enemies = [m]
  g.skillCD[2] = 0; g.kit.autoB(); step(g, .9) // v57.00: B auto-casts — kit.autoB() is the trigger's entry
  assert.equal(strikes.get(m) || 0, 0, 'nothing paid while the mob floats')
  step(g, .4)
  assert.equal(strikes.get(m), spell(g.s, 2).lines, 'all lines on the slam')
})

import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell, buffValue} = await import('../dist/js/progression/progression.js')

function arena(level, dir = 1, mobSpecs = [{dx: 150}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(6); g.s.mp = 1000
  // v57.00: MT2 auto-casts while attacking — held on cooldown so the
  // Spirit/Momentum builder counts stay exact.
  g.skillCD[2] = 9999
  Object.assign(g.player, {x: 2400, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((ms, i) => ({...src, x: 2400 + ms.dx, id: 100 + i, y: 0, w: ms.w ?? 80, hp: 1e12, max: 1e12, skin: src.skin, boss: !!ms.boss}))
  g.patrol = () => {}; g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const close = (a, b, e = .02) => assert.ok(Math.abs(a - b) <= e, `${a} !~= ${b}`)

// ---------- A/S progression ladders (pack tier tables, not the rank-3 cap) ----------
test('A/S buff values follow the 5-rung pack tier ladders', () => {
  const levels = [20, 50, 80, 100, 150], aVals = [39, 44, 49, 55, 60], sVals = [45, 49, 53, 57, 61], durs = [12, 13, 14, 15, 16] // Rebalanced 35pct: Cold Cold pct ladder scaled for the A 1.45 factor
  levels.forEach((lv, i) => {
    const g = arena(lv, 1, [])
    g.s.boosts = [1, 0]
    assert.equal(buffValue(g.s, 'power'), aVals[i], `A value Lv${lv}`)
    g.s.boosts = [0, 1]
    assert.equal(buffValue(g.s, 'guard'), sVals[i], `S value Lv${lv}`)
    assert.equal(spell(g.s, 3).duration, durs[i], `A duration Lv${lv}`)
    assert.equal(spell(g.s, 4).duration, durs[i], `S duration Lv${lv}`)
  })
})

// ---------- A cast ----------
test('A cast: buff activates at cast END (0.7s x k), not instantly; recast while buffed is refused', () => {
  const g = arena(20, 1, [])
  assert.equal(g.kit.cast(3), true)
  assert.ok(g.player.attack > .4, 'cast lock engaged')
  assert.equal(g.s.boosts[0], 0, 'buff not active during the cast')
  step(g, 1)
  assert.ok(g.s.boosts[0] > 0, 'buff active after cast end')
  assert.equal(g.kit.cast(3), false, 'press while buffed does nothing')
})

test('Spirit: every 3rd Z/X/V builder first-hit while A is active grants +1 Momentum', () => {
  const buffed = arena(150, 1, [{dx: 150}])
  buffed.kit.cast(3); step(buffed, 1)
  for (let n = 0; n < 3; n++) { buffed.attack(); step(buffed, 1.8) }
  assert.equal(buffed.kit.momentum, 4, '3 Z first-hits (+3) + Spirit grant (+1)')
  const plain = arena(150, 1, [{dx: 150}])
  for (let n = 0; n < 3; n++) { plain.attack(); step(plain, 1.8) }
  assert.equal(plain.kit.momentum, 3, 'unbuffed: no Spirit grant')
})

test('Spirit: B first-hit does NOT tick the Spirit counter', () => {
  const g = arena(150, 1, [{dx: 150}])
  g.kit.cast(3); step(g, 1)
  g.skillCD[2] = 0 // v57.00: arena holds B on cooldown; this test drives the kit cast itself
  g.kit.cast(2); step(g, 3.2) // B: +2 Momentum direct, no Spirit tick
  assert.equal(g.kit.momentum, 2)
  const mob = g.enemies[0]
  Object.assign(g.player, {x: mob.x - 150, attack: 0})
  for (let n = 0; n < 2; n++) { g.attack(); step(g, 1.8); Object.assign(g.player, {x: mob.x - 150, attack: 0}) }
  assert.equal(g.kit.momentum, 4, 'B(2) + 2 Z first-hits(2), Spirit counter at 2 -> no grant')
})

// ---------- S cast + reactive armour ----------
test('S cast: buff activates at cast END (0.8s x k); hit() lays shell cracks capped at 5', () => {
  const g = arena(150, 1, [])
  assert.equal(g.kit.cast(4), true)
  assert.equal(g.s.boosts[1], 0, 'buff not active during the cast')
  step(g, 1.1)
  assert.ok(g.s.boosts[1] > 0, 'buff active after cast end')
  assert.equal(g.kit.cast(4), false, 'press while buffed does nothing')
  g.kit.hit()
  assert.equal(g.kit.guardCracks.length, 1)
  for (let n = 0; n < 6; n++) g.kit.hit()
  assert.equal(g.kit.guardCracks.length, 5, 'crack cap 5, oldest dropped')
})

test('hit() without the S buff does nothing', () => {
  const g = arena(150, 1, [])
  g.kit.hit()
  assert.equal(g.kit.guardCracks.length, 0)
})

// ---------- C: Pengu Slide ----------
test('C tip phase: no travel during the 280ms tip, then the slide moves at pack speed', () => {
  const g = arena(20, 1, [])
  assert.equal(g.kit.cast(7, {right: true}), true)
  step(g, .2, {mobility: true, right: true})
  close(g.player.x, 2400, 1)
  step(g, .8, {mobility: true, right: true})
  assert.ok(g.player.x > 2650, `sliding (x=${g.player.x})`)
  assert.equal(g.s.motionCD, 0, 'no cooldown while sliding')
})

test('C cooldown (0.8s) starts at slide end; release during the tip still completes the tip first', () => { // v52.03: standard mobility cooldown (was 1s)
  const g = arena(20, 1, [])
  g.kit.cast(7, {right: true})
  step(g, .1, {mobility: true, right: true})
  step(g, .1, {}) // released mid-tip: tip completes, then pop — no travel, CD from slide end
  close(g.player.x, 2400, 1)
  step(g, .3, {})
  assert.equal(g.kit.surfing, false)
  assert.ok(g.s.motionCD > .4 && g.s.motionCD <= .8, `cooldown was set at slide end and is ticking down (${g.s.motionCD})`)
})

test('C hit geometry is two-way: a mob BEHIND centre (-150) is struck, pushed 115', () => {
  const g = arena(150, 1, [{dx: -150}])
  const mob = g.enemies[0], x0 = mob.x
  let strikes = 0
  const orig = g.strike.bind(g)
  g.strike = (m, ...a) => { if (m === mob) strikes++; return orig(m, ...a) }
  g.kit.cast(7, {right: true})
  step(g, .8, {mobility: true, right: true})
  assert.ok(strikes >= 1, 'rear mob struck by the slide body interval')
  assert.ok(mob.x - x0 >= 80, `pushed (dx=${mob.x - x0})`)
  step(g, 1, {mobility: true, right: true})
  assert.equal(strikes, 1, 'hit-once per activation')
})

test('C does NOT tick the Spirit counter', () => {
  const g = arena(150, 1, [{dx: 200}])
  g.kit.cast(3); step(g, 1) // A active
  g.kit.cast(7, {right: true})
  step(g, 1.2, {mobility: true, right: true}) // slide hit: +1 Momentum, no Spirit tick
  g.kit.release(); step(g, .3)
  assert.equal(g.kit.momentum, 1)
  const mob = g.enemies[0]
  Object.assign(g.player, {x: mob.x - 150, attack: 0})
  for (let n = 0; n < 2; n++) { g.attack(); step(g, 1.8); Object.assign(g.player, {x: mob.x - 150, attack: 0}) }
  assert.equal(g.kit.momentum, 3, 'C(1) + 2 Z first-hits(2), Spirit counter at 2 -> no grant')
})

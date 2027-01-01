import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

function arena(level, dir = 1, mobSpecs = [{dx: 150}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(6); g.s.mp = 1000
  Object.assign(g.player, {x: 2400, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((ms, i) => ({...src, x: 2400 + ms.dx, id: 100 + i, y: 0, w: ms.w ?? 80, hp: 1e12, max: 1e12, skin: src.skin, boss: !!ms.boss}))
  g.patrol = () => {}; g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const close = (a, b, e = .02) => assert.ok(Math.abs(a - b) <= e, `${a} !~= ${b}`)
function countStrikes(g) {
  const counts = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...a) => { counts.set(m, (counts.get(m) || 0) + 1); return orig(m, ...a) }
  return counts
}

// ---------- D table / cast shape ----------
test('D line counts by tier: 6 (IV) / 8 (V) / 10 (VI) / 12 (VII); cast lock is 3.4s x k, CD 40 from cast start', () => { // v52.03: D cooldown is the standard 40s (was 45); the kit's 3.4s x k timeline/lock is unchanged // v56.41: D lines are the universal ulti standard ladder (6/8/10/12; was 5/7/9/12)
  for (const [lv, lines] of [[60, 6], [80, 8], [100, 10], [150, 12]]) {
    const g = arena(lv, 1, [])
    assert.equal(g.kit.cast(5), true, `cast at Lv${lv}`)
    const f = g.kit.effects.at(-1)
    assert.equal(f.kind, 'd')
    assert.equal(f.linesN, lines, `lines at Lv${lv}`)
    assert.equal(f.slamX, 2400, 'centred on Pengu')
    close(f.dur, 3.4 * f.k, .01)
    close(g.player.attack, f.dur, .01)
    assert.equal(g.skillCD[5], 40)
  }
})

test('D: no hits before the slam (1.95s x k); line 0 lands in the slam radius', () => {
  const g = arena(150, 1, [{dx: 100}])
  const counts = countStrikes(g)
  const f = (() => { g.kit.cast(5); return g.kit.effects.at(-1) })()
  step(g, 1.9 * f.k)
  assert.equal(counts.get(g.enemies[0]) || 0, 0, 'nothing lands during leap/dome/breach/ride')
  step(g, .3 * f.k)
  assert.ok((counts.get(g.enemies[0]) || 0) >= 1, 'slam line landed')
})

test('D is two-way: a target BEHIND Pengu takes wash pulses; a point-blank target takes all 12 lines', () => {
  const g = arena(150, 1, [{dx: -600}, {dx: 60}])
  // v42.13: the arena runs on the default stage, Punggol Coast, whose
  // ground-mob territory is {left:135, right:length-180}. Unifying
  // Coast to the 4000 length (wave 9) widened that right bound from
  // 3020 to 3820, and this test's all-12-lines property silently
  // depended on the old bound: each line pushes the point-blank
  // target 100px, so unclamped it stands 1160px from the slam when
  // the last pulse fires, ~55px beyond that pulse's reach
  // (D_RANGE 1066 x out(11/12) + 40 ~= 1105) — on any long map, not
  // just this one. D's numbers are the Pengu pack's and do not move
  // in a map batch, so the target's territory is pinned to the
  // pre-v42.13 arena bound, exactly as the arena already empties the
  // host map's platforms/solids to isolate the skill.
  g.enemies[1].territory = {left: 135, right: 3020}
  const counts = countStrikes(g)
  g.kit.cast(5)
  step(g, 4.6)
  assert.ok((counts.get(g.enemies[0]) || 0) >= 4, `rear target pulsed (${counts.get(g.enemies[0])})`)
  assert.equal(counts.get(g.enemies[1]) || 0, 12, 'point-blank target takes every line')
})

test('D: a far target (1000px) takes the full lines at first pulse contact (v50.37)', () => {
  const g = arena(150, 1, [{dx: 1000}])
  const counts = countStrikes(g)
  g.kit.cast(5)
  step(g, 4.6)
  const n = counts.get(g.enemies[0]) || 0
  assert.equal(n, 12, `far target took the full 12 lines (v50.37 converted wash pulses; was a subset of later pulses)`)
})

test('D cap: at most 22 distinct targets per cast', () => {
  const specs = Array.from({length: 26}, (_, i) => ({dx: -1000 + i * 80}))
  const g = arena(150, 1, specs)
  const counts = countStrikes(g)
  g.kit.cast(5)
  step(g, 4.6)
  assert.ok(counts.size <= 22, `distinct targets hit: ${counts.size}`)
  assert.ok(counts.size >= 20, `cap actually engaged (${counts.size})`)
})

test('D empowered: consumes 5 Momentum at cast start, total x1.15, no Momentum gain from D hits', () => {
  const g = arena(150, 1, [{dx: 100}])
  // build 5 Momentum with Z first-hits on a fresh mob set
  for (let n = 0; n < 5; n++) { g.attack(); step(g, 1.8); Object.assign(g.player, {x: 2400, attack: 0}) }
  assert.equal(g.kit.momentum, 5)
  g.kit.cast(5)
  const f = g.kit.effects.at(-1)
  assert.equal(f.emp, true)
  assert.equal(g.kit.momentum, 0, 'consumed at cast start')
  close(f.total, spell(g.s, 5).power * 1.15, spell(g.s, 5).power * .02)
  step(g, 4.6)
  assert.equal(g.kit.momentum, 0, 'D grants no Momentum')
})

test('D stun: 1.6s per hit, refreshed by later lines (2.1s empowered)', () => {
  const g = arena(150, 1, [{dx: 100}])
  const f = (() => { g.kit.cast(5); return g.kit.effects.at(-1) })()
  step(g, (1.95 + .2) * f.k)
  assert.ok(g.enemies[0].stun >= 1.3, `stun after slam (${g.enemies[0].stun})`)
  step(g, 1.2 * f.k) // later pulses keep refreshing it
  assert.ok(g.enemies[0].stun >= 1, `stun refreshed near cast end (${g.enemies[0].stun})`)
})

test('D push: targets are displaced away from the slam point', () => {
  const g = arena(150, 1, [{dx: 150}, {dx: -150}])
  const [r, l] = [g.enemies[0].x, g.enemies[1].x]
  g.kit.cast(5)
  step(g, 2.6)
  assert.ok(g.enemies[0].x > r + 50, `right target pushed right (${g.enemies[0].x - r})`)
  assert.ok(g.enemies[1].x < l - 50, `left target pushed left (${l - g.enemies[1].x})`)
})

test('D movement is locked for the whole cast', () => {
  const g = arena(150, 1, [])
  g.kit.cast(5)
  step(g, 1.2, {right: true})
  close(g.player.x, 2400, 1)
  step(g, 3)
  assert.equal(g.kit.surfing, false)
})

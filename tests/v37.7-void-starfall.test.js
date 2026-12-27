// v37.7 (Kujipen pack batch 3): B Hehe Big Bang replaces Entropy Rift —
// centred rectangle, fixed per-tier star layouts, equal per-target lines
// (rain share + dive + VII collapse), CD 1.5s, free movement during rain,
// dive from the live position back to the exact cast origin.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'

const dt = 1 / 120
function arena(level = 150, mobs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(2)
  const src = g.enemies[0]
  g.zone = {...g.zone, length: 4000}
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  Object.assign(g.player, {x: 1500, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0, jumps: 2})
  g.enemies = mobs.map(([x, y = 0]) => ({...src, id: 100 + x, x, y, base: y, w: 74, hp: 1e15, max: 1e15, speed: 0, stun: 0, bound: 0, confused: 0, aggro: false, reserved: false, boss: false}))
  g.patrol = () => {}; g.loot = () => {}; g.s.mp = 10000
  return g
}
function tick(g, t, input = {}) { for (let i = 0; i < Math.ceil(t / dt - 1e-8); i++) g.step(dt, input) }
function trace(g) { const seen = new Map(), strike = g.strike.bind(g); g.strike = (m, amount, ...args) => { if (!seen.has(m)) seen.set(m, []); seen.get(m).push({amount, time: g.time}); return strike(m, amount, ...args) }; return seen }

test('a lone mob takes exactly the table lines at every tier, totalling the spell power', () => {
  const rows = [[20, 3], [50, 5], [80, 7], [100, 9], [150, 12]]
  for (const [level, lines] of rows) {
    const g = arena(level, [[1700]]), seen = trace(g), s = spell(g.s, 2), mp = g.s.mp
    g.special(2)
    const a = g.areaSkills.starfall.effects[0]
    assert.ok(a, `Lv${level}: starfall active`)
    assert.equal(a.group.length, 1)
    assert.equal(g.s.mp, mp - s.mp); assert.equal(s.mp, 14)
    assert.equal(g.skillCD[2], 4, 'CD is the standard MT2 4s, enforced by the controller') // v52.03: was 1.5s
    assert.equal(g.events.length, 0, 'B no longer delivers through scheduled area events')
    tick(g, 3)
    const hits = seen.get(g.enemies[0]) || []
    assert.equal(hits.length, lines, `Lv${level}: exactly ${lines} lines`)
    assert.ok(Math.abs(hits.reduce((x, h) => x + h.amount, 0) - s.power) < 1e-6, 'lines sum to the spell power (equal split)')
    assert.equal(a.totalStrikes, lines)
    assert.equal(g.player.action, null, 'action released after the dive')
    assert.equal(g.player.x, 1500); assert.equal(g.player.y, 0)
  }
})

test('rectangle is centred on the cast position — mobs behind him are eligible now', () => {
  const g = arena(150, [[1300], [1700], [2600]])
  g.special(2)
  const a = g.areaSkills.starfall.effects[0]
  assert.equal(a.W, 845)
  assert.deepEqual(a.group.map(e => e.m.x).sort((x, y) => x - y), [1300, 1700], 'both sides of the rectangle; the far mob at 2600 is outside')
})

test('wall compression: only the overflowing side shrinks (min 30px), width follows', () => {
  const g = arena(150, [])
  g.player.x = 3800
  g.special(2)
  const a = g.areaSkills.starfall.effects[0]
  assert.equal(a.x1, 148) // 4000 - 52 - 3800
  assert.equal(a.W, 148 + 422.5)
})

test('free movement during rain; the dive still lands exactly on the cast origin', () => {
  const g = arena(100, [[1700]])
  g.special(2)
  const a = g.areaSkills.starfall.effects[0]
  tick(g, .3) // rise (.24s) done — rain phase, he is a free airborne body
  assert.equal(a.freeMove, true)
  const hangX = g.player.x
  tick(g, .3, {right: true})
  assert.ok(g.player.x > hangX + 20, `he walked during the rain (${hangX} -> ${g.player.x})`)
  tick(g, 2.5)
  assert.equal(g.player.x, 1500, 'dive landed on the cast origin despite the walk')
  assert.equal(g.player.y, 0)
  assert.equal(a.finished, true)
})

test('target cap and nearest-to-centre selection hold at tier VII', () => {
  const mobs = Array.from({length: 16}, (_, i) => [1500 + (i - 8) * 45])
  const g = arena(150, mobs)
  g.special(2)
  const a = g.areaSkills.starfall.effects[0]
  assert.equal(a.group.length, 12, 'capped at 12 targets')
  const picked = new Set(a.group.map(e => e.m.x))
  assert.ok(picked.has(1500 + 45) && picked.has(1500 - 45), 'nearest to centre picked first')
  assert.ok(!picked.has(1500 + 8 * 45) && !picked.has(1500 - 8 * 45), 'farthest mobs dropped')
})

test('unlock and MP guards; no second cast while one is running', () => {
  const low = arena(19, [[1700]]); low.special(2)
  assert.equal(low.areaSkills.starfall.effects.length, 0)
  const g = arena(150, [[1700]]); g.special(2)
  assert.equal(g.areaSkills.cast(2), false, 'active cast blocks a recast')
  const broke = arena(150, [[1700]]); broke.s.mp = 13; broke.special(2)
  assert.equal(broke.areaSkills.starfall.effects.length, 0)
})

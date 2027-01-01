// v37.8 (Kujipen pack batch 4): D Everything ByeBye replaces the old scheduled-
// event ulti — 7-beat timeline, weighted lines (first 30% x0.45, middle
// x1.2, final x2.5), REAL pull toward the core (bosses x0.33), and Void Mark
// (6s, +20% on Kujipen strikes) applied by the final line.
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
  g.enemies = mobs.map(([x, y = 0, boss = false]) => ({...src, id: 100 + x + (boss ? 7 : 0), x, y, base: y, w: boss ? 120 : 74, hp: 1e15, max: 1e15, speed: 0, stun: 0, bound: 0, confused: 0, aggro: false, reserved: false, boss}))
  g.patrol = () => {}; g.loot = () => {}; g.s.mp = 10000
  return g
}
function tick(g, t, input = {}) { for (let i = 0; i < Math.ceil(t / dt - 1e-8); i++) g.step(dt, input) }
function trace(g) { const seen = new Map(), strike = g.strike.bind(g); g.strike = (m, amount, ...args) => { if (!seen.has(m)) seen.set(m, []); seen.get(m).push({amount, time: g.time}); return strike(m, amount, ...args) }; return seen }

test('a lone mob takes the weighted lines at every tier, summing to the spell power', () => {
  const rows = [[60, 6, 2.00], [80, 8, 2.55], [100, 10, 3.65], [150, 12, 3.80]] // v56.41: D lines are the universal ulti standard ladder (6/8/10/12; was 8/9/10/12)
  for (const [level, lines, life] of rows) {
    const g = arena(level, [[1700]]), seen = trace(g), s = spell(g.s, 5), t0 = g.time
    g.special(5)
    const a = g.areaSkills.horizon.effects[0]
    assert.ok(a, `Lv${level}: horizon active`)
    assert.ok(Math.abs(a.life - life) < 1e-9, `timeline total ${a.life} ≈ ${life}`); assert.equal(a.group.length, 1)
    assert.equal(g.skillCD[5], 40); assert.ok(Math.abs(g.player.attack - 3.812) < 1e-9, 'cast lock is the ulti-band clock (3.80 lock + the .012 convention)') // v52.04: the band gives Everything ByeBye its fullest timeline length 3.80 at every tier (v52.03: CD 45 -> standard 40s; lock .95 -> flat standard 1.50)
    assert.equal(g.events.length, 0, 'D no longer delivers through scheduled area events')
    tick(g, life + .3)
    const hits = seen.get(g.enemies[0]) || []
    assert.equal(hits.length, lines, `Lv${level}: exactly ${lines} lines`)
    assert.ok(Math.abs(hits.reduce((x, h) => x + h.amount, 0) - s.power) < 1e-6, 'weighted lines sum to the power')
    const wsum = s.weights.reduce((x, w) => x + w, 0)
    assert.ok(Math.abs(hits[0].amount - s.power * .45 / wsum) < 1e-6, 'first lines are the x0.45 band')
    assert.ok(Math.abs(hits.at(-1).amount - s.power * 2.5 / wsum) < 1e-6, 'final line is x2.5')
    assert.ok(Math.abs(hits[0].time - (t0 + a.times[0])) <= dt + 1e-6, 'first tick lands inside the Gravity Well')
    assert.ok(Math.abs(hits.at(-1).time - (t0 + a.times[0])) <= dt + 1e-6, 'v50.37: final line lands with the first (was: at the collapse flash)')
  }
})

test('hitbox is the x1.2 ladder: bilateral, tall, capped at targets', () => {
  const g = arena(150, [[1300], [1700], [1500, -800], [2400]])
  g.special(5)
  const a = g.areaSkills.horizon.effects[0]
  assert.equal(a.range, 660); assert.equal(a.height, 432); assert.equal(a.coreR, 158.4)
  assert.deepEqual(a.group.map(m => m.x).sort((x, y) => x - y), [1300, 1700])
  const crowd = arena(150, Array.from({length: 24}, (_, i) => [1500 + (i - 12) * 40]))
  crowd.special(5)
  assert.equal(crowd.areaSkills.horizon.effects[0].group.length, 20, 'capped at 20 targets')
})

test('REAL pull: an edge mob is dragged to the core zone; a boss resists at x0.33; outsiders never move', () => {
  const g = arena(150, [[1950], [1950, 0, true], [2400]])
  const [edge, boss, outside] = g.enemies
  g.special(5)
  tick(g, 3.2)
  assert.ok(Math.abs(edge.x - 1500) <= 12, `edge mob gathered at the core (${edge.x})`)
  assert.ok(boss.x > 1650 && boss.x < 1900, `boss dragged but resisted (${boss.x})`)
  assert.equal(outside.x, 2400, 'mobs outside the cast-time group are never moved')
})

test('Void Mark: the final line marks survivors 6s and Kujipen strikes gain +20%', () => {
  const g = arena(150, [[1700]])
  const m = g.enemies[0]
  g.special(5)
  tick(g, 4)
  assert.ok(m.voidMarkUntil > g.time + 4, `marked (${m.voidMarkUntil - g.time}s left)`)
  const drop = mob => { const before = mob.hp; g.strike(mob, 100000, 0, 1, false, g.attackStats, g.beginDamageCast()); return before - mob.hp; }
  const marked = drop(m)
  m.voidMarkUntil = 0
  const unmarked = drop(m)
  assert.ok(Math.abs(marked / unmarked - 1.2) < .02, `mark bonus x1.2 (${marked}/${unmarked})`)
  // The bonus is Kujipen's alone: another hero striking a marked mob gains nothing.
  const other = arena(150, [[1700]]); other.select(0)
  const om = other.enemies[0]; om.voidMarkUntil = other.time + 6
  const ob = om.hp; other.strike(om, 100000, 0, 1, false, other.attackStats, other.beginDamageCast())
  const omarked = ob - om.hp
  om.voidMarkUntil = 0; const ob2 = om.hp; other.strike(om, 100000, 0, 1, false, other.attackStats, other.beginDamageCast())
  assert.ok(Math.abs(omarked / (ob2 - om.hp) - 1) < .02, 'no mark bonus for other heroes')
})

test('he moves freely while the timeline runs; unlock and MP guards hold', () => {
  const g = arena(150, [[1700]])
  g.special(5)
  tick(g, 3.7)
  assert.equal(g.areaSkills.horizon.effects.length, 1, 'effect still running')
  assert.ok(g.player.attack > 0, 'the 3.812s band lock is still running inside the 3.80s timeline') // v52.04: lock = fullest timeline 3.80 + .012 — it now outlives the show by the .012 convention
  tick(g, .2)
  assert.ok(g.player.attack <= 0, 'the 3.812s cast lock has expired — he is free')
  const low = arena(59, [[1700]]); low.special(5)
  assert.equal(low.areaSkills.horizon.effects.length, 0)
  const broke = arena(150, [[1700]]); broke.s.mp = spell(broke.s, 5).mp - 1; broke.special(5)
  assert.equal(broke.areaSkills.horizon.effects.length, 0)
})

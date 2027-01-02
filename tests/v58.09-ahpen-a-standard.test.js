import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell} from '../dist/js/progression/progression.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'

// v58.09 (xxRome, via Edit game mechanics chat): Ah Pen A (Kuji Help)
// summon damage standardisation. The A module ("3" in
// skill-numbers/ahpen.js) carries per-line Base 1500 / Rate 7.5,
// lines 2; BOTH summons throw for exactly the A spell's power
// (3,000%/throw at Skill Lv 1, 4,485% at Skill Lv 100), melee pays
// half a throw (1,500%, 2 lines), the Baygon tick pays 10% of a throw
// (300%, 1 line) — all decoupled from the Z spell's power (the v50.45
// x20 anchoring is superseded) and scaling with A's own SP.
function arena(level = 150, dir = 1, mobSpecs = [], learned = null) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  if (learned) g.s.sharedBuild.learned = learned
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: g.enemies[0].skin}))
  g.patrol = () => {}
  g.loot = () => {}
  g.skillCD[2] = 9999 // MT2 auto-cast held off: this file measures A alone
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const recordStrikes = g => {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...rest) => { hits.push({m, amount}); return strike(m, amount, ...rest) }
  return hits
}
const sig = (a, b) => Math.abs(a - b) <= Math.abs(b) * 0.02

test('A surface: the module drives percent/lines/power (Lv 1: 1500 x 2 = 3000; Skill Lv 100: 2242.5 x 2 = 4485)', () => {
  const g = arena(20, 1, [])
  const a = nativeSpell(g.s, 3)
  assert.equal(a.percent, 1500)
  assert.equal(a.lines, 2)
  assert.equal(a.power, 3000)
  // the buff itself is unchanged
  assert.equal(a.duration, 30)
  assert.equal(a.cooldown, 30)
  const g100 = arena(100, 1, [], {3: 99})
  const a100 = nativeSpell(g100.s, 3)
  assert.equal(a100.skillLv, 100)
  assert.equal(a100.percent, 2242.5)
  assert.equal(a100.power, 4485)
})

test('A throws: BOTH summons pay the identical per-throw total in identical lines (Skill Lv 1)', () => {
  // Girl-only band: mob 540 ahead — inside her 250-480 throw band from
  // the +78 anchor (462), outside Xxrome's from the -78 anchor (618).
  const gg = arena(20, 1, [{dx: 540}])
  const girlHits = recordStrikes(gg)
  gg.special(3)
  step(gg, 3)
  assert.ok(girlHits.length >= 2, 'girl threw')
  assert.ok(girlHits.every(h => sig(h.amount, 1500)), `girl lines all 1500 (saw ${girlHits.map(h => Math.round(h.amount))})`)
  // Xxrome-only band: the mirror behind.
  const gx = arena(20, 1, [{dx: -540}])
  const xxHits = recordStrikes(gx)
  gx.special(3)
  step(gx, 3)
  assert.ok(xxHits.length >= 2, 'Xxrome threw')
  assert.ok(xxHits.every(h => sig(h.amount, 1500)), `Xxrome lines all 1500 (saw ${xxHits.map(h => Math.round(h.amount))})`)
  // Identical totals: the first throw of each pays exactly 2 x 1500.
  assert.ok(sig(girlHits.slice(0, 2).reduce((n, h) => n + h.amount, 0), 3000), 'girl throw total 3000')
  assert.ok(sig(xxHits.slice(0, 2).reduce((n, h) => n + h.amount, 0), 3000), 'Xxrome throw total 3000')
})

test('A throws scale with A SP, not Z: Skill Lv 100 lines are 2242.5 (total 4485)', () => {
  const g = arena(100, 1, [{dx: 540}], {3: 99})
  const hits = recordStrikes(g)
  g.special(3)
  step(g, 3)
  assert.ok(hits.length >= 2, 'girl threw')
  assert.ok(hits.every(h => sig(h.amount, 2242.5)), `lines all 2242.5 (saw ${hits.map(h => Math.round(h.amount))})`)
})

test('A melee: both summons pay half a throw — 2 lines of 750 at Skill Lv 1', () => {
  const g = arena(20, 1, [{dx: 30}]) // contact range of both anchors
  const hits = recordStrikes(g)
  g.special(3)
  step(g, 2)
  assert.ok(hits.length >= 4, `both summons smacked (saw ${hits.length} lines)`)
  assert.ok(hits.every(h => sig(h.amount, 750)), `melee lines all 750 (saw ${hits.map(h => Math.round(h.amount))})`)
})

test('A Baygon tick: 300% per tick (10% of a throw), 1 line, 3 ticks at Skill Lv 1', () => {
  const g = arena(80, 1, [{dx: 400}]) // tier V: Xxrome's band answer is the spray
  const hits = recordStrikes(g)
  const m = g.enemies[0]
  g.special(3)
  step(g, 1.2)
  const ticks = hits.filter(h => h.m === m && sig(h.amount, 300))
  assert.equal(ticks.length, 3)
  assert.ok((m.slowUntil || 0) > g.time, 'spray slow applied')
})

test('A window: the skills panel shows the module per-line damage for Kuji Help (DOM, not just data)', () => {
  const g = arena(20, 1, [])
  const html = skillsPanel(g, defaults)
  assert.ok(html.includes('Damage per line</dt><dd>1500.0%</dd>'), 'A damage per line reads 1500% at Skill Lv 1')
  assert.ok(html.includes('Total per throw</dt><dd>3000.0%</dd>'), 'A total per throw reads 3000%')
  const g100 = arena(100, 1, [], {3: 99})
  const html100 = skillsPanel(g100, defaults)
  assert.ok(html100.includes('Damage per line</dt><dd>2242.5%</dd>'), 'A damage per line reads 2242.5% at Skill Lv 100')
  assert.ok(html100.includes('Total per throw</dt><dd>4485.0%</dd>'), 'A total per throw reads 4485% at Skill Lv 100')
})

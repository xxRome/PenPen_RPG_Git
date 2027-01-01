import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'

// v38.16 — Ah Pen pack Batch 7 (preview rounds 30-34), gate §10 item 11:
// (a) X zone strikes, (b) stacked-line totals parity, (c) washer
// round-33 anchor, (d) soap hit FX on wash ticks.
function arena(level = 150, dir = 1, mobSpecs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.sharedBuild.learned={0:150,1:150,2:150,3:150,4:150,5:150,6:150} // skill-numbers rework: max Skill Lv (calibration anchor)
  g.s.mp = 1000
  Object.assign(g.player, {x: 1600, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobSpecs.map((s, i) => ({...g.enemies[0], x: 1600 + s.dx, id: i, y: s.y || 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: g.enemies[0].skin}))
  g.patrol = () => {}
  g.loot = () => {}
  g.skillCD[2] = 9999 // v57.00: MT2 auto-casts while attacking — held on cooldown except where a test drives g.kit.autoB()
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(1 / 120, input) }
const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b))
function recordStrikes(g) {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...args) => { hits.push({m, amount}); return strike(m, amount, ...args) }
  return hits
}
// Track every shot object an X cast launches: first-seen time + x path.
function trackShots(g, seconds) {
  const seen = new Map()
  for (let i = 0; i < Math.ceil(seconds * 120); i++) {
    g.step(1 / 120, {})
    for (const a of g.kit.shots) {
      if (!seen.has(a)) seen.set(a, {born: g.time, xs: new Set(), target: a.target})
      seen.get(a).xs.add(a.x)
    }
  }
  return seen
}

test('X zone: strike counts per tier (15 at III, 36 at VII), straight fall, no targets, no late spawns', () => {
  for (const [level, strikes] of [[20, 15], [150, 36]]) {
    const g = arena(level, 1, [])
    g.special(0)
    const f = g.kit.effects.find(e => e.i === 1)
    const seen = trackShots(g, 3.4)
    assert.equal(seen.size, strikes, `Lv${level}: ${seen.size} strike bananas launched`)
    for (const [a, rec] of seen) {
      assert.equal(rec.xs.size, 1, 'straight-fall invariant: a strike banana never changes x')
      assert.equal(rec.target, null, 'no X projectile carries a target')
      assert.ok(rec.born <= f.start + f.dur * .99 + .12, `no spawn after duration x0.99 (born ${rec.born.toFixed(2)}, deadline ${(f.start + f.dur * .99).toFixed(2)})`)
    }
  }
})

test('X zone: coverage probes — left edge / centre / right edge hit, fully-outside untouched, stacked column pays both rows', () => {
  const g = arena(150, 1, [
    {dx: 30},   // left edge of the VII zone (1620..2460 from x=1600)
    {dx: 440},  // centre
    {dx: 850},  // right edge
    {dx: 1000}, // fully outside
    {dx: 440, y: -156}, // platform row stacked over the centre mob
  ])
  const [left, centre, right, outside, upper] = g.enemies
  g.special(0)
  step(g, 3.4)
  assert.ok(left.hp < 1e12, 'left-edge mob struck')
  assert.ok(centre.hp < 1e12, 'centre mob struck')
  assert.ok(right.hp < 1e12, 'right-edge mob struck')
  assert.equal(outside.hp, 1e12, 'fully-outside mob untouched')
  assert.ok(upper.hp < 1e12, 'platform-row mob in the same column struck by the same rain')
})

test('X zone: a filled field pays out more than the carried budget (per-mob column payouts)', () => {
  const specs = []
  for (let dx = 60; dx <= 820; dx += 76) specs.push({dx})
  const g = arena(150, 1, specs)
  const hits = recordStrikes(g)
  g.special(0)
  step(g, 3.4)
  const total = hits.reduce((n, h) => n + h.amount, 0)
  const carried = nativeSpell(g.s, 0).power
  assert.ok(total > carried, `filled zone paid ${total.toFixed(1)} > carried ${carried.toFixed(1)}`)
})

test('stacked lines: per-hit totals parity — Z stage 1, B full cycle, C recoil; V stays 1 line per hit', () => {
  const gz = arena(20, 1, [{dx: 300}])
  const zHits = recordStrikes(gz)
  gz.attack()
  step(gz, 1.2)
  const zTotal = zHits.filter(h => h.m === gz.enemies[0]).reduce((n, h) => n + h.amount, 0)
  assert.ok(close(zTotal, nativeSpell(gz.s, 6).power), `Z stage-1 total ${zTotal} == power x1 (v52.07: the stage-1 factor is flat 1 now, was x0.85)`)
  assert.equal(zHits.length, 2, 'Z stage-1 hit = 2 lines')

  const gb = arena(150, 1, [{dx: 300}])
  const bHits = recordStrikes(gb)
  gb.skillCD[2] = 0; assert.ok(gb.kit.autoB(), 'auto-cast fired') // v57.00 drive
  step(gb, 2.8)
  const captive = gb.enemies[0]
  const bTotal = bHits.filter(h => h.m === captive).reduce((n, h) => n + h.amount, 0)
  assert.ok(close(bTotal, nativeSpell(gb.s, 2).power), `B cycle total ${bTotal} == spell power`)
  assert.equal(bHits.filter(h => h.m === captive).length, 9, 'B cycle = the 9 standard Tier VII lines at the first tick (v50.37 one-event payment; v57.00 line count, was 3)')

  const gc = arena(20, 1, [{dx: -200}]) // behind the player: the recoil banana's corridor
  const cHits = recordStrikes(gc)
  gc.mobility({right: true}) // dash right; the recoil banana fires backward (left) into the mob
  step(gc, 1)
  const cTotal = cHits.filter(h => h.m === gc.enemies[0]).reduce((n, h) => n + h.amount, 0)
  assert.ok(close(cTotal, mobility(gc.s).damage), `C recoil total ${cTotal} == mobility damage`)
  assert.equal(cHits.length, 2, 'C recoil hit = 2 lines')

  const gv = arena(150, 1, [{dx: 300}])
  const vHits = recordStrikes(gv)
  gv.special(1)
  step(gv, .6, {barrage: true})
  const perShot = nativeSpell(gv.s, 1).power / nativeSpell(gv.s, 1).lines
  assert.ok(vHits.length > 3, 'V streamed several shots')
  assert.ok(vHits.every(h => close(h.amount, perShot)), 'V exempt: every shot pays exactly one line')
})

test('washer anchor: deploy centre is the player at every tier (v57.00 centred zone)', () => {
  // v57.00 supersedes the round-33 forward-shift table (272..352): the
  // MT2 standard centres the area on the player, offset 0 at all tiers.
  for (const level of [20, 50, 80, 100, 150]) {
    const g = arena(level, 1, [])
    g.skillCD[2] = 0; assert.ok(g.kit.autoB(), 'auto-cast fired')
    const f = g.kit.effects.find(e => e.i === 3)
    assert.ok(f?.wash, 'washer deployed')
    assert.ok(Math.abs(f.wash.fieldX - 1600) < .01, `Lv${level}: centre offset ${f.wash.fieldX - 1600} == 0`)
  }
})

test('washer anchor: a mob at the OLD front edge is not captured; a mob just behind the player is (v57.00 centred zone)', () => {
  const old = arena(150, 1, [{dx: 800}]) // beyond the centred zone's +730 capture edge at VII
  old.skillCD[2] = 0; assert.ok(old.kit.autoB(), 'auto-cast fired')
  step(old, .9)
  assert.ok(!old.enemies[0].hidden, 'mob past the centred front edge is outside the zone')
  const behind = arena(150, 1, [{dx: -60}]) // the centred zone reaches 730 behind the player too
  behind.skillCD[2] = 0; assert.ok(behind.kit.autoB(), 'auto-cast fired')
  step(behind, .9)
  assert.equal(behind.enemies[0].hidden, true, 'mob just behind the player is captured by the centred zone')
})

test('soap audit: a full tier-VII B cycle (captive + boss) spawns zero burst plates; soap parts flow on ticks', () => {
  const g = arena(150, 1, [{dx: 300}, {dx: 700, boss: true, w: 120}])
  g.skillCD[2] = 0; assert.ok(g.kit.autoB(), 'auto-cast fired')
  const f = g.kit.effects.find(e => e.i === 3)
  const kinds = new Set()
  let plates = 0
  for (let i = 0; i < Math.ceil(2.8 * 120); i++) {
    g.step(1 / 120, {})
    plates += g.kit.effects.filter(e => e.plate).length ? 1 : 0
    for (const part of f.wash.parts) kinds.add(part.kind)
  }
  assert.equal(plates, 0, 'no fx-burst plate alive at any sampled step of the wash cycle')
  assert.ok(kinds.has('bubble') && kinds.has('suds') && kinds.has('drop'), `soap parts present: ${[...kinds]}`)
  // Control (the audit discriminates): a Z hit DOES spawn a burst plate.
  const gz = arena(150, 1, [{dx: 300}])
  gz.attack()
  let sawPlate = false
  for (let i = 0; i < Math.ceil(1 * 120); i++) { gz.step(1 / 120, {}); if (gz.kit.effects.some(e => e.plate)) sawPlate = true }
  assert.ok(sawPlate, 'control: Z hit spawns the burst plate')
})

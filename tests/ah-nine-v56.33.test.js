// Ah Nine v56.33 — V (Railgun) aiming becomes a TRAPEZOID (xxRome, via
// Skills Edit 1): 400px wide at Ah Nine widening to 700px at the far
// end at Tier VII (full widths); lower ranks scale with the range
// ladder (width x range/920, whole px) in the numbers file. ONE
// function (inVTrap) drives hit eligibility and the visual aim — the
// charge beam's aim line converges on the target it selects.
// Damage, lines, timings, cooldown unchanged — geometry only.
// The rear sliver keeps the shipped V rule verbatim (53.1px behind
// centre inside the +/-115 ground band), as Z's inTrap does.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 100; this.complete = true } }
const {spell} = await import('../dist/js/progression/progression.js')
const {skillModule} = await import('../dist/js/skill-numbers/index.js')
const {stageAt} = await import('../dist/js/progression/techniques.js')
const {vTrap, inVTrap, REAR} = await import('../dist/js/classes/ah-nine/effects.js')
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
  // off = the mob hit centre's offset from the beam axis (p.y - 64);
  // cy(m) = m.y - m.w*.46 with w = 52, so y = off - 40.08.
  const mob = (dx, off = 40.08) => {
    const m = {...base, x: 1400 + dx, y: 0, base: 0, w: 52, hp: 1e12, max: 1e12, boss: false,
      left: 0, right: 3960, territory: null, reserved: false, stun: 0, hit: 0}
    m.y = m.base = off - 40.08 + 0 // cy - oy = off when off measured from axis; ground mob off = +40.08
    return m
  }
  const strikes = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...rest) => { strikes.set(m, (strikes.get(m) || 0) + 1); return orig(m, ...rest) }
  return {g, mob, strikes}
}
const step = (g, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) g.step(1 / 60, {}) }
// NOTE on the mob() helper above: cy(m) = m.y - 23.92 and the axis is
// oy = -64, so cy - oy = m.y + 40.08. Setting m.y = off - 40.08 puts
// the centre exactly `off` from the axis (off = +40.08 is a ground mob).

test('v56.33 ladder: per-tier near/far/length measured from the shipped function', () => {
  const bm = skillModule(9, 1)
  assert.deepEqual(bm.trapNear, [330, 330, 348, 365, 383, 400])
  assert.deepEqual(bm.trapFar, [578, 578, 609, 639, 670, 700])
  const tiers = [[1, 1], [2, 10], [3, 20], [4, 50], [5, 80], [6, 100], [7, 150]]
  const p = {x: 1400, y: 0, dir: 1}
  for (const [tier, lv] of tiers) {
    const rk = stageAt(lv, 1), range = bm.stages[rk].range
    const tr = vTrap(p, range, bm.trapNear[rk], bm.trapFar[rk])
    const probe = (dx, off) => inVTrap({x: 1400 + dx, y: off - 40.08, w: 52}, off - 40.08 - 23.92, tr, p)
    // length: on-axis pays at range, not beyond
    assert.equal(probe(range, 40.08), true, 'tier ' + tier + ' far end on-axis pays')
    assert.equal(probe(range + 1, 40.08), false, 'tier ' + tier + ' past range does not pay')
    // near width: just inside / outside the near edge (dx = 0)
    assert.equal(probe(0, bm.trapNear[rk] / 2 - 2), true, 'tier ' + tier + ' near inside')
    assert.equal(probe(0, bm.trapNear[rk] / 2 + 2), false, 'tier ' + tier + ' near outside')
    // far width: just inside / outside the far edge (dx = range)
    assert.equal(probe(range, bm.trapFar[rk] / 2 - 2), true, 'tier ' + tier + ' far inside')
    assert.equal(probe(range, bm.trapFar[rk] / 2 + 2), false, 'tier ' + tier + ' far outside')
    // Tier VII is xxRome's ruled 400 -> 700 over 920
    if (tier === 7) { assert.equal(range, 920); assert.equal(bm.trapNear[rk], 400); assert.equal(bm.trapFar[rk], 700) }
  }
})

test('v56.33 boundary: inside pays / outside does not at near, mid, far — Tier IV and VII, both facings', () => {
  for (const [lv, range, near, far] of [[50, 800, 348, 609], [150, 920, 400, 700]]) {
    const half = dx => near / 2 + (far / 2 - near / 2) * (dx / range)
    for (const dir of [1, -1]) {
      for (const dx of [40, range / 2, range - 40]) {
        for (const [off, pays] of [[half(dx) - 25, true], [half(dx) + 25, false], [-(half(dx) - 25), true], [-(half(dx) + 25), false]]) {
          const {g, mob, strikes} = arena(lv, dir)
          const m = mob(dir * dx, off); g.enemies = [m]
          g.special(1); step(g, 1.2)
          assert.equal((strikes.get(m) || 0) > 0, pays,
            `Lv${lv} dir ${dir} dx ${dx} off ${off.toFixed(1)} (half ${half(dx).toFixed(1)})`)
          if (pays) assert.equal(strikes.get(m), spell(g.s, 1).lines, 'full lines when inside')
        }
      }
    }
  }
})

test('v56.33 rear: the shipped rear rule is unchanged (53.1 behind centre, +/-115 ground band)', () => {
  assert.equal(REAR, 53.1)
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(-40); g.enemies = [m]
    g.special(1); step(g, 1.6)
    assert.equal(strikes.get(m), spell(g.s, 1).lines, 'V at -40 still pays in full') }
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(-100); g.enemies = [m]
    g.special(1); step(g, 1.6)
    assert.equal(strikes.get(m) || 0, 0, 'V at -100 still does not pay') }
  // A mob behind her but high above the ground band is NOT swept into
  // the trapezoid's wide near edge — the rear sliver keeps its own band.
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(-40, 300); g.enemies = [m]
    g.special(1); step(g, 1.6)
    assert.equal(strikes.get(m) || 0, 0, 'rear mob 300 off-axis does not pay') }
})

test('v56.33 delivery: a lone in-range mob takes the same lines/damage near, mid and far', () => {
  const deltas = []
  for (const dx of [100, 460, 860]) {
    const {g, mob, strikes} = arena(150, 1)
    const m = mob(dx); g.enemies = [m]
    const prev = m.hp
    g.special(1); step(g, 1.4)
    assert.equal(strikes.get(m), spell(g.s, 1).lines, 'lines at dx ' + dx)
    deltas.push(prev - m.hp)
  }
  assert.ok(Math.abs(deltas[1] / deltas[0] - 1) < .001 && Math.abs(deltas[2] / deltas[0] - 1) < .001,
    'same total damage at near/mid/far: ' + deltas.join(', '))
})

test('v56.33 numbers untouched: V damage/lines/delay/cooldown/range rows are the pre-pack values', () => {
  const bm = skillModule(9, 1)
  assert.equal(bm.base, 100); assert.equal(bm.rate, 2); assert.equal(bm.mp, 9)
  assert.deepEqual(bm.stages.map(r => [r.lines, r.range, r.delay, r.cooldown]),
    [[5, 760, .25, 0], [5, 760, .25, 0], [5, 800, .25, 0], [6, 840, .25, 0], [6, 880, .25, 0], [7, 920, .25, 0]])
})

// Ah Nine v55.05 — geometry tuning (xxRome, gate chat): Z vertical
// reach up, X tip wider.
// Z: far-half targets by tier I-VII are [175, 185, 205, 225, 255,
// 290, 350] (±350 at Tier VII, smaller increases at lower tiers) via
// the ZHALF angle ladder; near half 84, ranges, rear branch unchanged.
// X: cone far half 200 -> 300 (tip 600px full at range 850, was 400);
// the payment coarse gate is re-aligned to the cone boundary and the
// Tier III+ envelope tube cap rises 64 -> 90 so strand weapons reach
// the near-tip band the widened cone now covers.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class {
  constructor() { this.naturalWidth = 120; this.naturalHeight = 90; this.complete = true }
  set src(v) { this._src = String(v) }
  get src() { return this._src }
}
const {Adventure} = await import('../dist/js/core/game.js')
const {zTrap, inTrap, coneHH} = await import('../dist/js/classes/ah-nine/effects.js')
const {SKILLS} = await import('../dist/js/classes/ah-nine/skill-numbers.js')

function arena(lv = 150, dir = 1) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(lv); g.select(9)
  g.s.sharedBuild.learned = {0: lv, 1: lv, 2: lv, 3: lv, 4: lv, 5: lv, 6: lv}
  g.s.mp = 5000
  Object.assign(g.player, {x: 1400, y: 0, grounded: true, dir, immune: 20})
  g.patrol = g.loot = () => {}
  const base = g.enemies[0]
  const mob = (dx, boss = false) => ({...base, x: 1400 + dx, y: 0, base: 0, w: 52, hp: 1e12, max: 1e12, boss,
    left: 0, right: 3960, territory: null, reserved: false, stun: 0, hit: 0})
  return {g, mob}
}
const step = (g, seconds, input = {}) => { for (let i = 0; i < Math.round(seconds * 60); i++) g.step(1 / 60, input) }
function strikeCounter(g) {
  const counts = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...rest) => { counts.set(m, (counts.get(m) || 0) + 1); return orig(m, ...rest) }
  return counts
}
// Place a mob by its hit-centre height (cy = y - w*.46) and dx.
const mobAt = (mob, dx, cyAbs) => { const m = mob(dx); m.y = cyAbs + m.w * .46; m.base = m.y; return m }

const Z_RANGES = SKILLS['6'].stages.map(s => s.range) // [540..840] tiers I-VII
const Z_FAR_TARGETS = [175, 185, 205, 225, 255, 290, 350]

test('Z: zTrap farHalf lands within 3px of the v55.05 target at every tier', () => {
  const p = {x: 1400, y: 0, dir: 1}
  for (let ti = 1; ti <= 7; ti++) {
    const tr = zTrap(p, Z_RANGES[ti - 1], ti)
    assert.ok(Math.abs(tr.farHalf - Z_FAR_TARGETS[ti - 1]) <= 3,
      `tier ${ti}: farHalf ${tr.farHalf.toFixed(2)} vs target ${Z_FAR_TARGETS[ti - 1]}`)
  }
})

test('Z: inTrap boundary at max range — just inside the new farHalf is eligible, just outside is not (Tier I + VII, both facings)', () => {
  for (const ti of [1, 7]) {
    const range = Z_RANGES[ti - 1], far = Z_FAR_TARGETS[ti - 1]
    for (const dir of [1, -1]) {
      const p = {x: 1400, y: 0, dir}
      const tr = zTrap(p, range, ti)
      const m = {x: tr.ox + dir * range, y: 0}
      // at dx = range the trapezoid allows |dy| = farHalf exactly
      for (const sgn of [1, -1]) {
        assert.equal(inTrap(m, tr.oy + sgn * (far - 5), tr, p), true,
          `tier ${ti} dir ${dir}: |dy| ${far - 5} (inside) must be eligible`)
        assert.equal(inTrap(m, tr.oy + sgn * (far + 5), tr, p), false,
          `tier ${ti} dir ${dir}: |dy| ${far + 5} (outside) must not be eligible`)
      }
    }
  }
})

test('Z: Tier VII cast pays a mob ~300px above the aim line near max range; one beyond the widened edge is not paid', () => {
  const {g, mob} = arena(150)
  const counts = strikeCounter(g)
  // aim line oy = -62; mob hit-centre at -362 => |dy| 300 at dx 800
  // (allowance there: 84 + (350.4-84)*(800/840) ~= 338)
  const high = mobAt(mob, 800, -362)
  g.enemies = [high]
  g.attack(); step(g, 2)
  assert.equal(counts.get(high) || 0, 1, 'step 1 pays the high mob inside the widened trapezoid')
  const {g: g2, mob: mob2} = arena(150)
  const counts2 = strikeCounter(g2)
  const beyond = mobAt(mob2, 800, -62 - 360) // |dy| 360 > ~338 allowance
  g2.enemies = [beyond]
  g2.attack(); step(g2, 2)
  assert.equal(counts2.get(beyond) || 0, 0, 'mob beyond the widened far edge is not paid')
})

test('X: coneHH tip half is 300 at range 850 and 150 at the tip of a range-425 cast', () => {
  assert.equal(coneHH(850, 850), 300)
  assert.equal(coneHH(425, 425), 150)
  assert.equal(coneHH(0, 850), 80, 'near half unchanged')
})

test('X: mob near the tip at |dy| ~270 (outside the old cone, inside the new) is paid; at ~320 is not', () => {
  for (const dir of [1, -1]) {
    const {g, mob} = arena(150, dir)
    // wave axis w.y = -58; mob hit-centre at -58-270 = -328, dx 750
    // (strand centrelines peak ~190 off-axis there; tube reach ~280)
    const inMob = mobAt(mob, dir * 750, -328)
    g.enemies = [inMob]
    g.special(0); step(g, 2.5)
    assert.ok(inMob.hp < inMob.max, `dir ${dir}: mob at |dy| 270 near the tip is paid by the widened cone`)
    const {g: g2, mob: mob2} = arena(150, dir)
    const outMob = mobAt(mob2, dir * 750, -58 - 320)
    g2.enemies = [outMob]
    g2.special(0); step(g2, 2.5)
    assert.equal(outMob.hp, outMob.max, `dir ${dir}: mob at |dy| 320 is outside the new cone and not paid`)
  }
})

test('X: the one-platform-tier mob at dx 300 is inside the widened cone now (v55.02 fixture moved by design)', () => {
  const {g, mob} = arena(150)
  const plat = mob(300); plat.y = -185; plat.base = -185 // 151px above the stream axis; coneHH(300) is now ~158
  g.enemies = [plat]
  g.special(0); step(g, 2.5)
  assert.ok(plat.hp < plat.max, 'mob one tier up at dx 300 is paid — the widened cone covers it')
})

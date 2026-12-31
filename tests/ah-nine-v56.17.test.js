// Ah Nine v56.17 — X tip payment (xxRome): "her X's horizontal range
// should be increased to match the explosion at the tip. The vertical
// range can also be increased by 70px up and 70px down at the tip at
// max tier".
// - A finale-blast payment zone (skills.js updateWave) pays mobs inside
//   the blast's measured drawn extent once the finale fires: centred on
//   finX = range+46, horizontal half-extent XFIN_HW (aura 161 / spark
//   139), vertical half-extent XFIN_HH beyond the cone tip below VII.
// - Tier VII only: the tip vertical allowance is coneHH + 70, tapering
//   in across the blast's rear half (from finDx0) to full +70 at the
//   cone tip, holding through the blast. No boost below VII.
// - Cone, envelope, rear, lines, damage and timing are unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class {
  constructor() { this.naturalWidth = 120; this.naturalHeight = 90; this.complete = true }
  set src(v) { this._src = String(v) }
  get src() { return this._src }
}
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')
const {coneHH, XFIN_HW, XFIN_HH, XTIP_BOOST} = await import('../dist/js/classes/ah-nine/effects.js')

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
// Place a mob by dx (signed, facing-relative) and vertical offset from
// the wave axis (w.y = -58): mob hit-centre cy = y - w*.46.
const AXIS = -58
const mobAt = (mob, dx, vOff) => { const m = mob(dx); m.y = AXIS + vOff + m.w * .46; m.base = m.y; return m }

test('v56.17 constants: measured blast half-extents and the +70 tip boost', () => {
  assert.equal(XFIN_HW.aura, 161); assert.equal(XFIN_HH.aura, 165)
  assert.equal(XFIN_HW.spark, 139); assert.equal(XFIN_HH.spark, 139)
  assert.equal(XTIP_BOOST, 70)
  assert.equal(coneHH(850, 850), 300, 'cone itself unchanged: far half still 300')
})

test('X Tier VII: mob inside the explosion beyond the old range cut is paid full lines; just outside the drawn front edge is not (both facings)', () => {
  for (const dir of [1, -1]) {
    const {g, mob} = arena(150, dir)
    const counts = strikeCounter(g)
    const inMob = mobAt(mob, dir * 950, 0) // finX = 896, blast front edge = 896+161 = 1057
    g.enemies = [inMob]
    g.special(0); step(g, 2.5)
    assert.equal(counts.get(inMob) || 0, spell(g.s, 0).lines,
      `dir ${dir}: mob at dx 950 (inside the blast, beyond range 850) is paid FULL lines on first contact`)
    const {g: g2, mob: mob2} = arena(150, dir)
    const outMob = mobAt(mob2, dir * 1072, 0) // 15px beyond the drawn front edge
    g2.enemies = [outMob]
    g2.special(0); step(g2, 2.5)
    assert.equal(outMob.hp, outMob.max, `dir ${dir}: mob at dx 1072 (outside the blast edge) takes nothing`)
  }
})

test('X Tier VII: tip vertical +70 — coneHH+69 pays and coneHH+71 does not, at the cone tip and at the blast centre, up and down', () => {
  const tip = coneHH(850, 850) // 300
  for (const dir of [1, -1]) {
    for (const dx of [850, 896]) { // cone tip, then finX (blast centre)
      for (const sgn of [-1, 1]) { // above and below the axis
        const {g, mob} = arena(150, dir)
        const inMob = mobAt(mob, dir * dx, sgn * (tip + 69))
        g.enemies = [inMob]
        g.special(0); step(g, 2.5)
        assert.ok(inMob.hp < inMob.max, `dir ${dir} dx ${dx} vOff ${sgn * (tip + 69)}: inside coneHH+70, paid`)
        const {g: g2, mob: mob2} = arena(150, dir)
        const outMob = mobAt(mob2, dir * dx, sgn * (tip + 71))
        g2.enemies = [outMob]
        g2.special(0); step(g2, 2.5)
        assert.equal(outMob.hp, outMob.max, `dir ${dir} dx ${dx} vOff ${sgn * (tip + 71)}: outside coneHH+70, not paid`)
      }
    }
  }
})

test('X Tier VII: the +70 tapers — deep in the taper band the v55.05 boundary still holds (dx 750, |dy| 320 not paid)', () => {
  const {g, mob} = arena(150, 1)
  const m = mobAt(mob, 750, -320) // allowance there: coneHH(750)+70*taper(750) = 274+9 = ~283
  g.enemies = [m]
  g.special(0); step(g, 2.5)
  assert.equal(m.hp, m.max, 'mob at dx 750 / |dy| 320 is outside the tapered allowance and not paid')
})

test('X Tier IV: blast pays inside its drawn extent (front edge + vertical edge), and the +70 band does not exist', () => {
  // Tier IV: range 745, finX = 791, spark blast HW = HH = 139.
  for (const dir of [1, -1]) {
    const {g, mob} = arena(50, dir)
    const counts = strikeCounter(g)
    const inMob = mobAt(mob, dir * 800, 0) // beyond range 745, inside the blast
    g.enemies = [inMob]
    g.special(0); step(g, 2.5)
    assert.equal(counts.get(inMob) || 0, spell(g.s, 0).lines,
      `dir ${dir}: Tier IV mob at dx 800 inside the blast is paid FULL lines on first contact`)
    const {g: g2, mob: mob2} = arena(50, dir)
    const outMob = mobAt(mob2, dir * 945, 0) // front edge is 791+139 = 930
    g2.enemies = [outMob]
    g2.special(0); step(g2, 2.5)
    assert.equal(outMob.hp, outMob.max, `dir ${dir}: Tier IV mob at dx 945 is outside the blast and not paid`)
  }
  { // vertical edge of the spark blast at Tier IV: HH 139
    const {g, mob} = arena(50, 1)
    const inMob = mobAt(mob, 800, -(XFIN_HH.spark - 5))
    g.enemies = [inMob]
    g.special(0); step(g, 2.5)
    assert.ok(inMob.hp < inMob.max, 'Tier IV mob at blast vertical 134 is paid')
    const {g: g2, mob: mob2} = arena(50, 1)
    const outMob = mobAt(mob2, 800, -(XFIN_HH.spark + 5))
    g2.enemies = [outMob]
    g2.special(0); step(g2, 2.5)
    assert.equal(outMob.hp, outMob.max, 'Tier IV mob at blast vertical 144 is not paid')
  }
  { // NO +70 band at Tier IV: coneHH(745)+69 must not pay, at the tip or the blast centre
    const over = coneHH(745, 745) + 69
    for (const dx of [745, 791]) {
      const {g, mob} = arena(50, 1)
      const m = mobAt(mob, dx, -over)
      g.enemies = [m]
      g.special(0); step(g, 2.5)
      assert.equal(m.hp, m.max, `Tier IV dx ${dx} vOff ${-over}: no +70 band below Tier VII, not paid`)
    }
  }
})

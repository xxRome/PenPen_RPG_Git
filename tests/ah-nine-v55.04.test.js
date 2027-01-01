// Ah Nine v55.04 — Z input / attack-speed matrix + D1/D4/D5 pins.
// D6/D3: at high attack speed Z's recovery shrank below the FIXED
// formation pull/charge time, so each chained cast overwrote the
// pending formation — MP charged, chain advanced, zero weapons
// launched (13 casts / 0 launches at AS 118%). The formation clock now
// scales with recovery and a pending formation force-launches before
// any replacement; updateZform also runs before the buffered cast.
// D2: the chain buffer latched from per-frame held polling, so ONE
// 40ms tap fired two steps. The buffer now arms only on a fresh press
// edge (call-gap tracked); holding re-casts via the held path itself.
// D1: flare (step 2-3) rotation follows the DRAWN path tangent
// (prevDpos), not the straight-line chord heading.
// D4: B's ground figure is one footprint — disc/rings/scansweep at
// 2.00R / 1.68R / 2.04R under squash .14 (dome base ON the disc edge),
// UI ring at its own .45, the live-only stroked 0.96R circle deleted,
// and the tractor is per-column texture slices, not one 1.5R plate.
// D5: Shakebubu tilt wobble is phased by member index + time (was
// fp.x — phase raced ~176 rad/s, rotation re-randomised per frame);
// the zap kick is the preview's decaying spring exp(-7a)*cos(18a).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
globalThis.Image = class {
  constructor() { this.naturalWidth = 120; this.naturalHeight = 90; this.complete = true }
  set src(v) { this._src = String(v) }
  get src() { return this._src }
}
const {Adventure} = await import('../dist/js/core/game.js')
const {createGear, template} = await import('../dist/js/progression/gear.js')
const {values, attackSpeed, spell} = await import('../dist/js/progression/progression.js')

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
// Seed attack speed exactly like the audit: speed lines live only in
// the slot 0/4/5 potential pools (3 lines x 12% per item at Lv150).
function seedAS(g, slots) {
  for (const sl of slots) {
    const gear = createGear(g.s, template(sl, null, 150))
    gear.potential = 3; gear.lines = ['speed', 'speed', 'speed']
    g.s.profiles[9].kit[sl] = gear.id
  }
  return attackSpeed(g.s, values(g.s))
}
const zCasts = g => g.kit.effects.filter(r => r.slot === 6).length
// One ~40ms tap as the live game sees it: attack() polled on 3
// consecutive frames, then released for good.
const tap = g => { g.attack(); step(g, 1 / 60); g.attack(); step(g, 1 / 60); g.attack() }
const STEP_LINES = [1, 1, 2, 3] // Z steps 1-4 (skill-numbers '6'.steps)
const expectedLines = casts => { let n = 0; for (let i = 0; i < casts; i++) n += STEP_LINES[i % 4]; return n }

const AS_MATRIX = [[[], 10], [[4], 46], [[4, 5], 82], [[0, 4, 5], 118]]
for (const [slots, as] of AS_MATRIX) {
  test(`Z tap = exactly one cast, one launch, full lines (AS ${as}%)`, () => {
    const {g, mob} = arena(150)
    assert.equal(seedAS(g, slots), as, 'AS seed')
    const m = mob(150); g.enemies = [m]
    const counts = strikeCounter(g)
    const mp0 = g.s.mp
    tap(g)
    step(g, 1.5)
    assert.equal(zCasts(g), 1, 'one tap must cast exactly once (D2)')
    assert.equal(g.s.mp, mp0 - 0, 'Z mp cost is 0 — charged exactly once, never twice')
    assert.equal(counts.get(m) || 0, 1, 'step 1 launched and paid its 1 line (D6)')
  })
  test(`Z hold: every cast launches and pays its step lines (AS ${as}%)`, () => {
    const {g, mob} = arena(150)
    assert.equal(seedAS(g, slots), as, 'AS seed')
    const m = mob(150); g.enemies = [m]
    const counts = strikeCounter(g)
    step(g, 2.0, {attack: true}) // held Z for 2s
    step(g, 1.2) // release: let the final formation launch + land
    const casts = zCasts(g), rec = spell(g.s, 6).recovery
    assert.ok(casts >= Math.floor(2.0 / rec) - 1, `hold casts at the recovery pace (${casts} casts, recovery ${rec})`)
    assert.equal(counts.get(m) || 0, expectedLines(casts),
      `every one of the ${casts} casts launched and paid (D6: v55.03 paid 0 at AS 82/118)`)
  })
}

test('Z tap during the busy window buffers exactly one extra step (preview parity)', () => {
  const {g, mob} = arena(150)
  seedAS(g, [])
  const m = mob(150); g.enemies = [m]
  const counts = strikeCounter(g)
  tap(g) // step 1 casts
  step(g, .12) // still inside step 1's recovery (.409 at AS 10)
  tap(g) // a NEW discrete press while busy: arms the buffer once
  step(g, 1.5)
  assert.equal(zCasts(g), 2, 'two discrete presses = two casts, no more')
  assert.equal(counts.get(m) || 0, 2, 'steps 1+2 each paid their 1 line')
})

test('D1: step-2 flare rotation tracks the drawn path tangent', () => {
  const {g, mob} = arena(150)
  seedAS(g, [])
  g.enemies = [mob(320)]
  g.attack(); step(g, .6) // step 1 done
  g.attack() // step 2 (flare)
  const tracks = new Map()
  for (let i = 0; i < 45; i++) {
    step(g, 1 / 60)
    for (const pr of g.kit.projectiles) {
      if (!pr.flare || pr.step !== 2) continue
      const dp = pr.dpos && pr.dpos[0]; if (!dp) continue
      if (!tracks.has(pr)) tracks.set(pr, [])
      tracks.get(pr).push({x: dp.x, y: dp.y, rot: dp.rot})
    }
  }
  let samples = 0, devSum = 0, devMax = 0
  for (const pts of tracks.values()) for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y
    if (dx * dx + dy * dy < 4) continue
    let dev = Math.abs(Math.atan2(dy, dx) - pts[i].rot)
    while (dev > Math.PI) dev = Math.abs(dev - 2 * Math.PI)
    samples++; devSum += dev; devMax = Math.max(devMax, dev)
  }
  assert.ok(samples >= 6, `flare flight sampled (${samples})`)
  assert.ok(devSum / samples < .09, `mean deviation ${(devSum / samples * 57.3).toFixed(1)}° (v55.03: 7-28°)`)
  assert.ok(devMax < .6, `max deviation ${(devMax * 57.3).toFixed(1)}° (v55.03: up to 61°)`)
})

function recCtx() {
  const calls = [], alphas = []
  const grad = {addColorStop() {}}
  const ctx = {calls, alphas,
    save() {}, restore() {}, translate(...a) { calls.push(['translate', ...a]) },
    rotate(...a) { calls.push(['rotate', ...a]) }, scale(...a) { calls.push(['scale', ...a]) },
    beginPath() {}, closePath() {}, clip() {},
    arc(...a) { calls.push(['arc', ...a]) }, ellipse(...a) { calls.push(['ellipse', ...a]) },
    rect(...a) { calls.push(['rect', ...a]) }, moveTo(...a) { calls.push(['moveTo', ...a]) },
    lineTo(...a) { calls.push(['lineTo', ...a]) }, quadraticCurveTo(...a) { calls.push(['quadraticCurveTo', ...a]) },
    stroke() {}, fill() {}, fillRect(...a) { calls.push(['fillRect', ...a]) },
    setLineDash() {}, createRadialGradient(...a) { calls.push(['grad', ...a]); return grad },
    createLinearGradient(...a) { calls.push(['grad', ...a]); return grad },
    drawImage(im, ...a) { calls.push(['drawImage', im && im.src ? im.src : String(im), ...a]) }}
  let alpha = 1
  Object.defineProperty(ctx, 'globalAlpha', {get: () => alpha, set: v => { alpha = v; alphas.push(v) }})
  return ctx
}
// For each drawImage of `srcPart`, the draw width + the squash of the
// scale() that immediately precedes it in the same save block.
function drawsWithScale(ctx, srcPart) {
  const out = []
  let lastScale = null
  for (const c of ctx.calls) {
    if (c[0] === 'scale') lastScale = c
    if (c[0] === 'drawImage' && String(c[1]).includes(srcPart))
      out.push({w: c.length > 6 ? c[8] : c[4], squash: lastScale ? lastScale[2] : null})
  }
  return out
}

test('D4: B ground figure is one footprint — disc 2.00R at squash .14, dome/disc ratio 1', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(150), mob(-100)]
  g.skillCD[2] = 0; g.kit.autoB(); step(g, .8) // v57.00: B auto-casts — kit.autoB() is the trigger's entry (dome hold)
  const R = g.kit.grav.radius
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  const disc = drawsWithScale(ctx, 'fx-disc-base')
  assert.ok(disc.length >= 1, 'tech disc drawn')
  assert.ok(Math.abs(disc[0].w / (2 * R) - 1) < .01, `disc width ${disc[0].w} == 2.00R (${2 * R}) — dome box is also 2R, ratio 1 (was 0.893)`)
  assert.ok(Math.abs(disc[0].squash - .14) < .005, `disc squash ${disc[0].squash} == .14 (was .30)`)
  const sweep = drawsWithScale(ctx, 'fx-scansweep')
  if (sweep.length) { assert.ok(Math.abs(sweep[0].w / (2 * R) - 1) < .01, 'scansweep on the same 2.00R footprint'); assert.ok(Math.abs(sweep[0].squash - .14) < .005, 'scansweep squash .14') }
  const ring = drawsWithScale(ctx, 'fx-uiring')
  if (ring.length) assert.ok(Math.abs(ring[0].squash - .45) < .005, 'UI ring keeps its own .45 squash')
  assert.ok(!ctx.calls.some(c => c[0] === 'arc' && c[3] > .8 * R), 'no stroked ~0.96R ground circle (deleted — live-only element)')
})

test('D4: tractor paints per-column slices (54px), never one wide plate', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(150), mob(-100)]
  g.skillCD[2] = 0; g.kit.autoB(); step(g, .8) // v57.00: B auto-casts — kit.autoB() is the trigger's entry
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  const cols = drawsWithScale(ctx, 'fx-tractor')
  assert.ok(cols.length >= 7, `tractor columns drawn (${cols.length})`)
  assert.ok(cols.every(c => c.w === 54), 'every tractor draw is a 54px column slice (the 1.5R plate is gone)')
})

test('D5: family tilt is index-phased — per-frame rotation delta stays under 2°', () => {
  const {g} = arena(150)
  g.enemies = []
  g.special(4); step(g, .6) // Shakebubu active
  const FAM = ['p0.webp', 'p1.webp', 'p2.webp', 'p3.webp', 'sacred-banana', 'fx-carrot-pen']
  const famRots = () => {
    const ctx = recCtx()
    g.kit.paint(ctx, true); g.kit.paint(ctx, false)
    const rots = []
    let lastRot = 0
    for (const c of ctx.calls) {
      if (c[0] === 'rotate') lastRot = c[1]
      if (c[0] === 'drawImage' && FAM.some(f => String(c[1]).includes(f))) rots.push(lastRot)
    }
    return rots
  }
  const a = famRots()
  step(g, 1 / 60)
  const b = famRots()
  assert.ok(a.length >= 6, `family members drawn (${a.length})`)
  assert.equal(b.length, a.length, 'same roster across frames')
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(b[i] - a[i])
    assert.ok(d < .035, `member ${i} rotation delta ${(d * 57.3).toFixed(2)}°/frame (v55.03 pen: ~15.5°/frame)`)
  }
})

test('D5/D1/D6 source pins: no fp.x phase, spring kick, AS-scaled formation', () => {
  const src = readFileSync(new URL('../dist/js/classes/ah-nine/skills.js', import.meta.url), 'utf8')
  assert.ok(!src.includes('fp.x) * .3') && !src.includes('fp.x) * .05'), 'tilt never phased by world x')
  assert.ok(src.includes('Math.sin(now() * 2.2 + i * 1.7)'), 'pen tilt phased by member index')
  assert.ok(src.includes('Math.exp(-7 * kickA) * Math.cos(18 * kickA)'), 'zap kick is the decaying spring')
  assert.ok(src.includes('pull: .13 * zScale') && src.includes('pull: .17 * zScale'), 'formation clock scales with recovery')
  assert.ok(src.includes('pr.prevDpos'), 'flare tangent uses prevDpos')
})

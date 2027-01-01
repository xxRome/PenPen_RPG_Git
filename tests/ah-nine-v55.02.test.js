// Ah Nine v55.02 — regression tests for the v55.01 live-audit fixes.
// The v55.01 battery was green while the visuals were broken because it
// never rendered a frame. These tests drive the REAL controller paint
// paths with a recording 2d context and assert (a) no NaN/undefined
// canvas arguments anywhere (the schema-mismatch family: paintFamily's
// e.kind/e.img, paintGravity's H.a/geo.cx, paintBoom's fireW, the X
// finale's scale fields), and (b) the specific sprites each fix must
// actually draw (family bodies, dome shell, staged boom, X finale,
// full-height main beam) — plus B's held-flag lift contract.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class {
  constructor() { this.naturalWidth = 120; this.naturalHeight = 90; this.complete = true }
  set src(v) { this._src = String(v) }
  get src() { return this._src }
}
const {spell} = await import('../dist/js/progression/progression.js')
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
  const mob = (dx, boss = false) => ({...base, x: 1400 + dx, y: 0, base: 0, w: 52, hp: 1e12, max: 1e12, boss,
    left: 0, right: 3960, territory: null, reserved: false, stun: 0, hit: 0})
  return {g, mob}
}
const step = (g, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) g.step(1 / 60, {}) }

// Recording 2d context: captures every call's arguments; drawImage
// records the image src so tests can assert WHICH sprite was painted.
function recCtx() {
  const calls = []
  const grad = {addColorStop() {}}
  const ctx = {calls,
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
  return ctx
}
function assertNoNaN(ctx, label) {
  for (const call of ctx.calls) for (const a of call.slice(1)) {
    assert.notEqual(a, undefined, label + ': undefined canvas arg in ' + call[0])
    if (typeof a === 'number') assert.ok(Number.isFinite(a), label + ': non-finite canvas arg ' + a + ' in ' + call[0])
  }
}
const drawn = ctx => ctx.calls.filter(c => c[0] === 'drawImage')
const drawnSrcs = ctx => drawn(ctx).map(c => c[1])

test('Shakebubu: every family member paints its own sprite, banana exactly once', () => {
  const {g} = arena(150)
  g.enemies = []
  g.special(4); step(g, .4)
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'S paint')
  const srcs = drawnSrcs(ctx)
  for (const want of ['bodies/p0.webp', 'bodies/p1.webp', 'bodies/p2.webp', 'bodies/p3.webp', 'fx-carrot-pen.webp'])
    assert.ok(srcs.some(s => s.includes(want)), 'family member drawn: ' + want)
  assert.equal(srcs.filter(s => s.includes('sacred-banana')).length, 1, 'exactly one banana in the orbit (the real one)')
})

test('B: lifted mobs are flagged held (grabbed+stun) and actually rise; dome shell paints', () => {
  const {g, mob} = arena(150)
  const m1 = mob(150), m2 = mob(-100), boss = mob(250, true)
  g.enemies = [m1, m2, boss]
  g.skillCD[2] = 0; g.kit.autoB(); step(g, .8) // v57.00: B auto-casts — kit.autoB() is the trigger's entry (dome hold: B = 1, lift at full height)
  assert.equal(m1.grabbed, true, 'lifted mob flagged grabbed during the hold')
  assert.ok((m1.stun || 0) > 0, 'lifted mob flagged stunned during the hold')
  assert.ok(m1.y < -150, 'mob body actually left the ground (y=' + m1.y.toFixed(0) + ')')
  assert.equal(boss.grabbed, undefined, 'bosses are never flagged held')
  assert.equal(boss.y, 0, 'bosses never lift')
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'B paint')
  const srcs = drawnSrcs(ctx)
  assert.ok(srcs.some(s => s.includes('fx-dome25d.webp')), 'dome shell drawn in the hold')
  assert.ok(srcs.some(s => s.includes('fx-disc-base.webp')), 'tech disc drawn')
  assert.ok(srcs.some(s => s.includes('fx-cone.webp')), 'tractor cone drawn during the lift')
  step(g, .8) // slam at t=1.0 releases the hold
  assert.equal(m1.grabbed, false, 'grabbed released on the slam')
  assert.equal(m1.y, 0, 'mob lands back on its ground line after the slam')
})

test('D: staged boom paints the fireball (no legacy crash-burst overlay anywhere)', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(200)]
  g.special(5); step(g, 2.3) // impact at 2.1s; boom in its bloom stage
  const ctx = recCtx()
  g.kit.background(ctx)
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'D paint')
  const srcs = drawnSrcs(ctx)
  assert.ok(srcs.some(s => s.includes('fx-fireball3a.webp')), 'staged boom fireball drawn at impact (v55.03: Pass 18 fireball3 set)')
  assert.ok(!srcs.some(s => s.includes('fx-fireball2.webp')), 'fx-fireball2 retired from boom duty (v55.03)')
  assert.ok(!srcs.some(s => s.includes('fx-crash-burst')), 'legacy crash-burst overlay is never drawn')
  step(g, .5) // smoke stage of the main boom
  const ctx2 = recCtx()
  g.kit.paint(ctx2, true); g.kit.paint(ctx2, false)
  assertNoNaN(ctx2, 'D paint (smoke stage)')
  assert.ok(drawnSrcs(ctx2).some(s => s.includes('fx-smokecloud.webp')), 'boom smoke phase drawn')
})

test('X: the convergence finale actually paints (fx-xburst2 at Tier VII)', () => {
  const {g} = arena(150)
  g.enemies = []
  g.special(0)
  let seen = false
  for (let i = 0; i < 24 && !seen; i++) {
    step(g, .1)
    const ctx = recCtx()
    g.kit.paint(ctx, true); g.kit.paint(ctx, false)
    assertNoNaN(ctx, 'X paint')
    seen = drawnSrcs(ctx).some(s => s.includes('fx-xburst2.webp'))
  }
  assert.ok(seen, 'aura finale burst drawn after the stream reaches end-of-range')
})

test('X envelope: a platform-tier mob the braid never reaches is not paid; the ground mob in the braid is', () => {
  const {g, mob} = arena(150)
  // v55.05 fixture move: this test originally used ONE platform tier
  // up (y=-185, 151px above the stream axis at dx 300). xxRome's cone
  // widening (far half 200 -> 300) puts coneHH(300) at ~158, so that
  // mob is now INSIDE the cone and legitimately paid — pinned as the
  // new truth in ah-nine-v55.05.test.js. The braid-unreached case here
  // moves to TWO tiers up (336px above the axis, outside the cone).
  const plat = mob(300); plat.y = -370; plat.base = -370 // two platform tiers up
  const ground = mob(300)
  g.enemies = [plat]
  g.special(0); step(g, 2.5)
  assert.equal(plat.hp, plat.max, 'platform mob (336px above the stream axis) takes no X damage')
  g.enemies = [ground]
  g.special(0); step(g, 2.5)
  assert.ok(ground.hp < ground.max, 'ground mob at the same dx is paid by the stream')
})

test('V: main beam paints at preview height (not the 55px squash); fleet craft paint', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(300)]
  g.special(1); step(g, .32) // main beam fired at +.25s, alive to ~.63s
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'V paint')
  const beams = drawn(ctx).filter(c => String(c[1]).includes('fx-railgun-beam.webp'))
  assert.ok(beams.length > 0, 'main beam sprite drawn')
  const heights = beams.map(c => Math.abs(c[5]))
  assert.ok(Math.max(...heights) > 100, 'main beam drawn tall (got max ' + Math.max(...heights).toFixed(0) + 'px, was 55px in v55.01)')
  const srcs = drawnSrcs(ctx)
  for (const craft of ['fx-craft-warship.webp', 'fx-craft-gunship.webp', 'fx-craft-fighter.webp'])
    assert.ok(srcs.some(s => s.includes(craft)), 'fleet craft drawn: ' + craft)
})

test('Z staging: step-4 column spans the full ±280 (v55.02 clamp fix); steps 2-3 gather 70 behind / 50 above centre', async () => {
  const fx = await import('../dist/js/classes/ah-nine/effects.js')
  const p = {x: 1400, y: 0, dir: 1}
  const col = fx.zColumn(11, p)
  assert.equal(col.slots.length, 11)
  assert.equal(col.slots[0].y, -330, 'column top = centre-280 (was clamped to +40: a 50px stack at her feet)')
  assert.equal(col.slots[col.slots.length - 1].y, -10, 'column bottom compresses at feet-10')
  assert.equal(col.penIdx, 5, 'carrot pen takes the middle slot')
  assert.equal(col.slots[col.penIdx].y, -170, 'pen slot sits at the column centre')
  assert.ok(col.slots.every(sl => sl.x === 1330), 'column stands 70px behind her')
  const slot = fx.zSlotFor(2, 0, 6, {ox: 0, oy: 0}, p)
  assert.deepEqual([slot.x, slot.y], [1330, -100], 'steps 2-3 anchor: 70 behind, 100 above feet = 50 above her centre (game body ~100 tall)')
})

test('BOOT: a poisoned v55.01 save (stale s.phaseT) restores clean and paints safely', () => {
  // v55.01 wrote the session-clock cast time onto the save (s.phaseT).
  // Next boot, g.time restarts at 0, so the Tier VII A pulse wave read
  // u = (0 - 109.756)/.5 and called arc() with radius -19736.1 — the
  // exact value from xxRome's phone crash — inside boot()'s first frame,
  // before any save() could rewrite the file: a permanent boot loop.
  const {g} = arena(150)
  const stored = JSON.parse(JSON.stringify(g.s))
  stored.boosts = [30, 0]
  stored.phaseT = 109.756
  const g2 = new Adventure(stored, () => {}, () => .99)
  assert.ok(!g2.rejectedSave, 'poisoned save is accepted, not rejected')
  assert.equal(g2.s.phaseT, undefined, 'restore() strips the stale session timestamp')
  assert.ok(g2.s.boosts[0] > 0, 'the A boost itself survives (only the timestamp was poison)')
  g2.patrol = g2.loot = () => {}
  const ctx = recCtx()
  g2.kit.paint(ctx, true); g2.kit.paint(ctx, false) // boot()'s first frame at g.time ~ 0
  assertNoNaN(ctx, 'poisoned-save first frame')
  for (const call of ctx.calls) if (call[0] === 'arc')
    assert.ok(call[3] >= 0, 'no negative arc radius on the first frame (got ' + call[3] + ')')
})

test('A pulse wave still renders in-session after a real cast (Tier VII)', () => {
  const {g} = arena(150)
  g.enemies = []
  g.special(3); step(g, .12) // A cast executes; wave lives for .5s from the cast
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'A paint')
  const arcs = ctx.calls.filter(c => c[0] === 'arc' && c[3] >= 20 && c[3] <= 110)
  assert.ok(arcs.length > 0, 'pulse wave ring drawn with an in-range radius (20..110)')
})

test('Z whiff: an empty-trapezoid cast flies to the trap edge and EXPIRES (no NaN, no frozen weapons)', () => {
  // Z audit Z-6: updateZform overwrote zform.visT (the locked-mob ref)
  // with the formation clock every frame, so a whiff's fallback target
  // became a float -> NaN headings -> weapons frozen on screen forever.
  const {g} = arena(150)
  g.enemies = []
  g.attack(); step(g, .35) // step 1 launched into an empty trap
  const ctx1 = recCtx(); g.kit.paint(ctx1, true); g.kit.paint(ctx1, false)
  assertNoNaN(ctx1, 'whiff flight paint')
  assert.ok(drawnSrcs(ctx1).some(s => s.includes('fx-wep-')), 'whiff weapons visibly fly (not silently NaN)')
  step(g, 3)
  const ctx2 = recCtx(); g.kit.paint(ctx2, true); g.kit.paint(ctx2, false)
  assertNoNaN(ctx2, 'whiff settle paint')
  assert.ok(!drawnSrcs(ctx2).some(s => s.includes('fx-wep-')), 'all step-1 whiff weapons expired')
  g.attack(); step(g, .35); step(g, 3) // step 2 (flare) whiff, same contract
  const ctx3 = recCtx(); g.kit.paint(ctx3, true); g.kit.paint(ctx3, false)
  assertNoNaN(ctx3, 'flare whiff settle paint')
  assert.ok(!drawnSrcs(ctx3).some(s => s.includes('fx-wep-')), 'all step-2 whiff weapons expired')
})

test('Z weapon sprites use the preview flight size at every tier (104 base, not the hit-effect ladder)', () => {
  // Z audit Z-1: v55.01 drew a Tier II dagger at 46px (64 x PROJ.len x
  // HSZ[tier]); the preview's flight size is tier-independent ~104.
  const {g, mob} = arena(15)
  g.enemies = [mob(300)]
  g.attack(); step(g, .35)
  const ctx = recCtx(); g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'Z paint')
  const widths = drawn(ctx).filter(c => c[1].includes('fx-wep-dagger')).map(c => Math.abs(c[4]))
  assert.ok(widths.length > 0, 'dagger drawn')
  assert.ok(Math.min(...widths) >= 90, 'Tier II dagger at preview size (got min ' + Math.min(...widths).toFixed(0) + 'px, was 46px)')
})

test('Psychic Mark sigil paints the disc-ring sprite above the marked mob', () => {
  const {g, mob} = arena(150)
  const m = mob(300)
  g.enemies = [m]
  g.attack(); step(g, 1) // Z step 1 lands and marks
  assert.ok((m._markT || 0) > 0, 'mob carries the Psychic Mark')
  const ctx = recCtx()
  g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'mark paint')
  assert.ok(drawnSrcs(ctx).some(s => s.includes('fx-disc-ring1.webp')), 'mark sigil sprite drawn')
  void spell
})

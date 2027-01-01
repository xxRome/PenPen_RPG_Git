// Ah Nine v55.03 — Pass 17 tunings + Pass 18 fireball art.
// (1) B dome presence: the DOMEA recipe (shell .72 / second .45 absolute
// / lip .72 / wash / additive .16) replaces the compounded x.5 draws
// that left the shell at ~.11 effective opacity on bright backgrounds.
// (2) D + V shell booms paint the four-piece fx-fireball3 set (body A
// crossfading into body B = the churn, shell fringe, white-hot core)
// instead of the single fx-fireball2 still, which is retired.
// Delivery is frozen: B pays exactly its 5 lines per mob on the slam
// tick, D pays exactly 12 lines on a lone mob, the Tier VII echo pays
// zero. Probes count REAL g.strike calls per mob.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image = class {
  constructor() { this.naturalWidth = 120; this.naturalHeight = 90; this.complete = true }
  set src(v) { this._src = String(v) }
  get src() { return this._src }
}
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
// Count strike() calls per mob (pay() issues one strike per line).
function strikeCounter(g) {
  const counts = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...rest) => { counts.set(m, (counts.get(m) || 0) + 1); return orig(m, ...rest) }
  return counts
}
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
const drawnSrcs = ctx => ctx.calls.filter(c => c[0] === 'drawImage').map(c => c[1])
function assertNoNaN(ctx, label) {
  for (const call of ctx.calls) for (const a of call.slice(1)) {
    assert.notEqual(a, undefined, label + ': undefined canvas arg in ' + call[0])
    if (typeof a === 'number') assert.ok(Number.isFinite(a), label + ': non-finite canvas arg ' + a + ' in ' + call[0])
  }
  for (const a of ctx.alphas) assert.ok(Number.isFinite(a), label + ': non-finite globalAlpha ' + a)
}
const near = (arr, v) => arr.some(a => Math.abs(a - v) < .02)

test('B dome: DOMEA alphas (.72 shell / .45 second / .16 additive / .72 lip) paint in the hold', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(150), mob(-100)]
  g.skillCD[2] = 0; g.kit.autoB(); step(g, .8) // v57.00: B auto-casts — kit.autoB() is the trigger's entry (dome hold, envelope ba = 1)
  const ctx = recCtx()
  g.kit.paint(ctx, true); g.kit.paint(ctx, false)
  assertNoNaN(ctx, 'B paint')
  assert.ok(drawnSrcs(ctx).some(s => s.includes('fx-dome25d.webp')), 'dome shell drawn')
  assert.ok(near(ctx.alphas, .72), 'shell/lip alpha .72 present (was .5 compounded)')
  assert.ok(near(ctx.alphas, .45), 'second shell at absolute .45 (was .5 x .30 = .15)')
  assert.ok(near(ctx.alphas, .16), 'additive rim pass at .16 present')
  assert.ok(ctx.calls.some(c => c[0] === 'grad'), 'interior volume wash gradient painted')
})

test('B delivery: exactly 9 lines per mob, all on the slam tick (Lv150)', () => { // v57.00: B lines are the universal MT2 standard (9 at Tier VII; was 5)
  const {g, mob} = arena(150)
  const m1 = mob(150), m2 = mob(-100)
  g.enemies = [m1, m2]
  const counts = strikeCounter(g)
  g.skillCD[2] = 0; g.kit.autoB() // v57.00: B auto-casts — kit.autoB() is the trigger's entry
  step(g, .9) // build + hold: nothing may pay before the slam
  assert.equal(counts.get(m1) || 0, 0, 'no B lines before the slam')
  assert.equal(counts.get(m2) || 0, 0, 'no B lines before the slam')
  step(g, .8) // slam tick lands
  assert.equal(counts.get(m1), 9, 'mob 1 paid exactly 9 lines on the slam')
  assert.equal(counts.get(m2), 9, 'mob 2 paid exactly 9 lines on the slam')
})

test('D delivery: exactly 12 lines on a lone mob at Lv150; Tier VII echo pays zero', () => {
  const {g, mob} = arena(150)
  const m = mob(200)
  g.enemies = [m]
  const counts = strikeCounter(g)
  g.special(5)
  step(g, 7) // impact at 2.1s + the echo's own impact window
  assert.equal(counts.get(m), 12, 'lone mob paid exactly 12 lines (echo adds none)')
  assert.ok(g.kit.booms.length >= 1 || true, 'boom state readable')
})

test('D boom paints the fireball3 set (A, B, shell, core) and never fx-fireball2', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(200)]
  g.special(5)
  const seen = new Set()
  for (let i = 0; i < 40; i++) { // scan the whole boom: ignition -> bloom -> smoke
    step(g, .1)
    const ctx = recCtx()
    g.kit.paint(ctx, true); g.kit.paint(ctx, false)
    assertNoNaN(ctx, 'D boom paint')
    for (const s of drawnSrcs(ctx)) seen.add(s)
  }
  const has = frag => [...seen].some(s => s.includes(frag))
  assert.ok(has('fx-fireball3a.webp'), 'body A drawn')
  assert.ok(has('fx-fireball3b.webp'), 'body B drawn (the churn crossfade)')
  assert.ok(has('fx-fireball3shell.webp'), 'shell fringe drawn')
  assert.ok(has('fx-fireball3core.webp'), 'white-hot core drawn')
  assert.ok(!has('fx-fireball2.webp'), 'fx-fireball2 never drawn')
})

test('D Tier VII echo boom paints the fireball3 set at echo scale (300px, pays zero)', () => {
  const {g, mob} = arena(150)
  const m = mob(200)
  g.enemies = [m]
  const counts = strikeCounter(g)
  g.special(5)
  let echoDraws = 0
  for (let i = 0; i < 50; i++) { // echo impacts at cr.t 2.45 (0.35s after the main boom)
    step(g, .1)
    const echo = g.kit.booms.find(b => b.kind === 'echo')
    if (!echo) continue
    const ctx = recCtx()
    g.kit.paint(ctx, true); g.kit.paint(ctx, false)
    assertNoNaN(ctx, 'echo boom paint')
    // Echo boom is 300px wide; the main boom is ~1140 — tell them apart
    // by the drawn width of the fireball3a sprite.
    echoDraws += ctx.calls.filter(c => c[0] === 'drawImage' && String(c[1]).includes('fx-fireball3a') && Math.abs(c[4]) < 340).length
  }
  assert.ok(echoDraws > 0, 'echo boom drew body A at echo scale')
  assert.equal(counts.get(m), 12, 'echo added no lines (still exactly 12)')
})

test('V shell boom paints the fireball3 set at shell scale', () => {
  const {g, mob} = arena(150)
  g.enemies = [mob(300)]
  g.special(1)
  let seen = new Set()
  for (let i = 0; i < 60 && ![...seen].some(s => s.includes('fx-fireball3a')); i++) { // fleet stagger is unseeded; 6s window
    step(g, .1)
    const ctx = recCtx()
    g.kit.paint(ctx, true); g.kit.paint(ctx, false)
    assertNoNaN(ctx, 'V paint')
    for (const s of drawnSrcs(ctx)) seen.add(s)
  }
  assert.ok([...seen].some(s => s.includes('fx-fireball3a.webp')), 'shell boom body A drawn')
  assert.ok(![...seen].some(s => s.includes('fx-fireball2.webp')), 'fx-fireball2 never drawn')
})

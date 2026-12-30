// v55.19 — low-HP hotkey glow (xxRome, HUD layouts chat; spec
// hud-mobile-audit/LOWHP_GLOW.md). On top of the v55.10 alert (chime
// + red vignette + HP-tube pulse, unchanged), the .supply buttons
// currently labelled Shift and E glow yellow while the alert state
// is on. The state is the SAME isLowHp state, toggled from the SAME
// app.js hook; the targets are marked in hotbar.js from the resolved
// key label at render/rebind time — never by fixed slot index — so
// the glow follows the labels when keys are rebound.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const {Hotbar, isLowHpGlowTarget, LOWHP_GLOW_LABELS} = await import('../dist/js/ui/hotbar.js')

test('glow targets: exactly the Shift and E labels, supplies only', () => {
  assert.deepEqual(LOWHP_GLOW_LABELS, ['Shift', 'E'])
  assert.equal(isLowHpGlowTarget(true, 'Shift'), true)
  assert.equal(isLowHpGlowTarget(true, 'E'), true)
  assert.equal(isLowHpGlowTarget(true, 'Ctrl'), false)
  assert.equal(isLowHpGlowTarget(true, 'Q'), false)
  assert.equal(isLowHpGlowTarget(true, 'W'), false)
  assert.equal(isLowHpGlowTarget(true, ''), false)
  assert.equal(isLowHpGlowTarget(false, 'Shift'), false) // a skill button labelled Shift is not a supply
  assert.equal(isLowHpGlowTarget(false, 'E'), false)
  assert.equal(isLowHpGlowTarget(undefined, 'E'), false)
})

// Minimal button double: just the surface markLowHpGlow() reads
// (classList.contains + the <kbd> label) and writes (dataset).
function fakeButton(isSupply, label) {
  const classes = new Set(isSupply ? ['supply'] : [])
  const kbd = {textContent: label}
  return {
    classes, kbd, dataset: {},
    classList: {contains: c => classes.has(c)},
    querySelector: sel => sel === 'kbd' ? kbd : null
  }
}
function fakeBar(items, skills = []) {
  const bar = Object.create(Hotbar.prototype)
  bar.items = items; bar.skills = skills
  return bar
}

test('marking: Shift + E supplies marked, Ctrl + Q supplies not, non-supplies never', () => {
  const shift = fakeButton(true, 'Shift'), ctrl = fakeButton(true, 'Ctrl')
  const q = fakeButton(true, 'Q'), e = fakeButton(true, 'E')
  const skillShift = fakeButton(false, 'Shift')
  fakeBar([shift, ctrl, q, e], [skillShift]).markLowHpGlow()
  assert.equal(shift.dataset.lowhp, '1')
  assert.equal(e.dataset.lowhp, '1')
  assert.equal(ctrl.dataset.lowhp, undefined)
  assert.equal(q.dataset.lowhp, undefined)
  assert.equal(skillShift.dataset.lowhp, undefined)
})

test('marking follows the labels on rebind: the mark moves, it is not slot-fixed', () => {
  const a = fakeButton(true, 'Shift'), b = fakeButton(true, 'Q')
  const bar = fakeBar([a, b])
  bar.markLowHpGlow()
  assert.equal(a.dataset.lowhp, '1'); assert.equal(b.dataset.lowhp, undefined)
  // player swaps the two keys in Controls: labels swap, marks follow
  a.kbd.textContent = 'Q'; b.kbd.textContent = 'Shift'
  bar.markLowHpGlow()
  assert.equal(a.dataset.lowhp, undefined)
  assert.equal(b.dataset.lowhp, '1')
  // a supply that stops being a supply (extra shortcut reassigned to
  // a skill) loses the mark even if its label still reads E
  const c = fakeButton(true, 'E')
  const bar2 = fakeBar([], [c])
  bar2.markLowHpGlow(); assert.equal(c.dataset.lowhp, '1')
  c.classes.delete('supply')
  bar2.markLowHpGlow(); assert.equal(c.dataset.lowhp, undefined)
})

test('wiring: sync() re-marks, and app.js toggles #hud.lowhp on the same state-change hook as v55.10', () => {
  const hotbar = read('dist/js/ui/hotbar.js'), app = read('dist/js/core/app.js')
  const sync = hotbar.slice(hotbar.indexOf('  sync(g,map,pair){'), hotbar.indexOf('  update(g,map,pair){'))
  assert.ok(sync.includes('this.markLowHpGlow()'), 'sync() ends by re-marking the glow targets')
  // the glow state flips in the exact statement that flips the tube
  // pulse and the vignette — one state, one hook, no second rule
  const hook = app.slice(app.indexOf('function updateHpAlert'), app.indexOf('function cue('))
  assert.match(hook, /if\(low!==hpAlertShown\)\{hpAlertShown=low;\$\('hpMeter'\)\.classList\.toggle\('lowhp',low\);\$\('lowHpVignette'\)\.classList\.toggle\('on',low\);\$\('hud'\)\.classList\.toggle\('lowhp',low\)\}/)
  assert.match(hook, /hpAlert\.update\(g\.s\.hp,g\.maxHP,/) // still driven by the v55.10 scheduler state
})

test('look: warm-yellow glow + border tint on the 1.6s cadence, marked supplies only', () => {
  const css = read('dist/css/style.css')
  // the #movement twin selector out-specifies the dock supplies'
  // own 2-ID border shorthand (#dock #movement .supply), so the
  // border tint lands on the Shift button above the pad too
  assert.match(css, /#hud\.lowhp \.supply\[data-lowhp\],#hud\.lowhp #movement \.supply\[data-lowhp\]\{border-color:rgba\(255,205,50,\.95\);animation:lowHpGlowPulse 1\.6s ease-in-out infinite\}/)
  assert.match(css, /@keyframes lowHpGlowPulse\{0%,100%\{box-shadow:0 0 7px 2px rgba\(255,205,50,\.5\)\}50%\{box-shadow:0 0 14px 4px rgba\(255,205,50,\.85\)\}\}/)
  // the v55.10 visuals are untouched
  assert.match(css, /#lowHpVignette\.on\{animation:lowHpVignettePulse 1\.6s ease-in-out infinite\}/)
  assert.match(css, /#hpMeter\.lowhp i\{animation:lowHpPulse 1\.6s ease-in-out infinite\}/)
})

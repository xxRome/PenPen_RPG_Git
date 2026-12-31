// v56.31 — iPad performance pack, items 1+2 (perf.js):
//  (1) Auto on a tablet viewport starts at DPR cap 1.5 from frame 1
//      (phones keep cap 2; desktop and Off are exactly pre-pack).
//  (2) The Auto scale ladder gains a final .55 step: engaged after
//      .7 under the existing rules (EMA > 21ms sustained 2s, >= 5s
//      hysteresis) and BEFORE the caps levers; step-up disengages
//      caps first, then walks the steps back (existing order).
// On mode is defined as the ladder floor, so it bottoms at .55 too.
// The ladder is driven here with synthetic perfFrame() calls against
// a fake clock — the deterministic half of the proof; the live half
// (real frames at an iPad viewport) is in
// ~/workspace/penpen-quest/v56.31-ipad-perf/.
import { test } from 'node:test'
import assert from 'node:assert/strict'

// Touch + clock stubs must exist before perf.js is imported: it reads
// matchMedia / performance.now at call time.
let coarse = true
globalThis.matchMedia = q => ({ matches: q === '(pointer: coarse)' ? coarse : false })
let fakeNow = 1_000_000
performance.now = () => fakeNow

const { perfRender, perfSnapshot, perfFrame, setPerfMode, isTabletViewport } =
  await import('../dist/js/core/perf.js')

const IPAD = [820, 1180], PHONE = [390, 844]
function resetToAuto() {
  setPerfMode('off'); setPerfMode('auto') // a real transition resets step/caps/EMA + warm-up
  fakeNow += 4000 // step past the 3s warm-up
}
function feed(ms, n) { for (let i = 0; i < n; i++) perfFrame(ms) }

test('v56.31 tablet detection: min dimension >= 741 + touch', () => {
  coarse = true
  assert.equal(isTabletViewport(...IPAD), true)
  assert.equal(isTabletViewport(1180, 820), true) // landscape iPad: min is still 820
  assert.equal(isTabletViewport(...PHONE), false)
  assert.equal(isTabletViewport(741, 900), true)
  assert.equal(isTabletViewport(740, 900), false)
  coarse = false
  assert.equal(isTabletViewport(...IPAD), false) // no touch -> never a tablet viewport
  coarse = true
})

test('v56.31 Auto frame-1 render decision: tablet cap 1.5, phone cap 2', () => {
  resetToAuto()
  assert.deepEqual(perfRender(...IPAD), { dprCap: 1.5, scaleMul: 1, key: 'auto0' })
  assert.deepEqual(perfRender(1180, 820), { dprCap: 1.5, scaleMul: 1, key: 'auto0' })
  assert.deepEqual(perfRender(...PHONE), { dprCap: 2, scaleMul: 1, key: 'auto0' })
})

test('v56.31 Off is exactly the pre-pack behaviour everywhere', () => {
  setPerfMode('off')
  for (const [w, h] of [IPAD, PHONE, [1280, 800]]) assert.deepEqual(perfRender(w, h), { dprCap: 2, scaleMul: 1, key: 'base' })
  const s = perfSnapshot()
  assert.deepEqual([s.stripCap, s.particles, s.flashes, s.motes, s.mapLimit, s.caps], [1.5, 1200, 384, 68, 3, false])
  feed(30, 200) // Auto adaptation must not run while Off
  assert.equal(perfSnapshot().step, 0)
})

test('v56.31 desktop (non-touch) is inert in every mode', () => {
  coarse = false
  for (const m of ['auto', 'on', 'off']) {
    setPerfMode(m)
    assert.deepEqual(perfRender(...IPAD), { dprCap: 2, scaleMul: 1, key: 'base' })
    assert.equal(perfSnapshot().caps, false)
  }
  coarse = true
})

test('v56.31 On forces the full set: tablet 1.5 cap, ladder floor .55', () => {
  setPerfMode('on')
  assert.deepEqual(perfRender(...IPAD), { dprCap: 1.5, scaleMul: .55, key: 'on' })
  assert.deepEqual(perfRender(...PHONE), { dprCap: 2, scaleMul: .55, key: 'on' })
  assert.equal(perfSnapshot().caps, true)
  feed(10, 200) // no adaptation in On
  assert.equal(perfSnapshot().step, 0)
})

test('v56.31 Auto ladder: 1 -> .85 -> .7 -> .55 -> caps, hysteresis respected', () => {
  resetToAuto()
  const scale = () => perfRender(...IPAD).scaleMul
  assert.equal(scale(), 1)
  feed(30, 66) // 66 x 30ms = 1980ms < 2s sustain: no step yet
  assert.equal(perfSnapshot().step, 0)
  feed(30, 1) // 2010ms sustained, EMA ~30 > 21 -> step 1
  assert.equal(perfSnapshot().step, 1); assert.equal(scale(), .85)
  feed(30, 100) // hysteresis: < 5s since the last step, no further step
  assert.equal(perfSnapshot().step, 1)
  fakeNow += 5000; feed(30, 67)
  assert.equal(perfSnapshot().step, 2); assert.equal(scale(), .7)
  fakeNow += 5000; feed(30, 67)
  assert.equal(perfSnapshot().step, 3); assert.equal(scale(), .55) // the new step, before caps
  assert.equal(perfSnapshot().capsOn, false)
  fakeNow += 5000; feed(30, 67)
  assert.equal(perfSnapshot().capsOn, true) // caps engage only once the ladder is exhausted
  assert.equal(scale(), .55)
  const s = perfSnapshot()
  assert.deepEqual([s.stripCap, s.particles, s.flashes, s.motes, s.mapLimit], [1, 600, 192, 24, 2])
})

test('v56.31 Auto step-up: caps disengage first, then .55 -> .7 -> .85 -> 1', () => {
  // continues from the previous test's end state (step 3 + caps, fakeNow
  // wherever the ladder left it) — fast frames walk it back in order.
  const snap = () => perfSnapshot()
  fakeNow += 5000; feed(10, 1100) // EMA < 13.5 sustained 10s
  assert.equal(snap().capsOn, false); assert.equal(snap().step, 3)
  fakeNow += 5000; feed(10, 1100)
  assert.equal(snap().step, 2)
  fakeNow += 5000; feed(10, 1100)
  assert.equal(snap().step, 1)
  fakeNow += 5000; feed(10, 1100)
  assert.equal(snap().step, 0)
  assert.equal(perfRender(...IPAD).scaleMul, 1)
  assert.equal(perfRender(...IPAD).dprCap, 1.5) // tablet Auto keeps its frame-1 cap at full quality
})

test('v56.31 Auto ignores frames on non-touch devices', () => {
  resetToAuto()
  coarse = false
  feed(30, 200)
  assert.equal(perfSnapshot().step, 0)
  coarse = true
})

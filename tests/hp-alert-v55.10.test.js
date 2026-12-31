// v55.10 — low-HP alert (xxRome, Bosses & mechanics chat; spec
// boss-mechanics/HP_ALERT.md). State-based: ON while HP <= 30% of
// max, OFF above 30%. Sound = the auditioned A2 Am9 sine chime,
// WebAudio-synthesised (no asset): 220 / 261.63 / 329.63 / 392 /
// 493.88 Hz, ~18ms stagger, ~40ms attack, ~1.9s exponential decay,
// root peak .07 descending .007 per note, repeating every 1.6s.
// No hard-cut on heal; death (hp 0) stops the alert.
import test from 'node:test'
import assert from 'node:assert/strict'
const {isLowHp, playLowHpChime, createLowHpAlert, LOW_HP_NOTES, LOW_HP_INTERVAL, CHIME_TRIM} =
  await import('../dist/js/audio/hp-alert.js')

// A recording fake AudioContext: every oscillator/gain call is kept
// so the tests inspect the actual WebAudio scheduling, not a flag.
function fakeCtx(now = 0) {
  const oscs = [], gains = []
  return {
    currentTime: now, destination: {}, oscs, gains,
    createOscillator() {
      const o = { type: '', frequency: { value: 0 }, starts: [], stops: [], connect() {},
        start(t) { this.starts.push(t) }, stop(t) { this.stops.push(t) } }
      oscs.push(o); return o
    },
    createGain() {
      const g = { calls: [], connect() {} }
      g.gain = { setValueAtTime: (v, t) => g.calls.push(['set', v, t]),
                 exponentialRampToValueAtTime: (v, t) => g.calls.push(['exp', v, t]) }
      gains.push(g); return g
    }
  }
}
const near = (a, b) => Math.abs(a - b) < 1e-9

test('boundary: exactly 30% is ON, 31% is OFF, death is OFF', () => {
  assert.equal(isLowHp(30, 100), true)
  assert.equal(isLowHp(31, 100), false)
  assert.equal(isLowHp(300, 1000), true)
  assert.equal(isLowHp(301, 1000), false)
  assert.equal(isLowHp(2121, 7070), true) // exactly 30% of an odd max
  assert.equal(isLowHp(2122, 7070), false)
  assert.equal(isLowHp(1, 100), true)
  assert.equal(isLowHp(0, 100), false) // death: death flow takes over
  assert.equal(isLowHp(0, 0), false)
  assert.equal(isLowHp(50, 0), false)
})

test('chime: five sine oscillators on the exact Am9 frequencies, staggered ~18ms', () => {
  const ctx = fakeCtx(2)
  playLowHpChime(ctx)
  assert.equal(ctx.oscs.length, 5)
  assert.deepEqual(ctx.oscs.map(o => o.frequency.value), [220, 261.63, 329.63, 392, 493.88])
  assert.deepEqual(LOW_HP_NOTES, [220, 261.63, 329.63, 392, 493.88])
  ctx.oscs.forEach((o, i) => {
    assert.equal(o.type, 'sine')
    assert.equal(o.starts.length, 1)
    assert.ok(near(o.starts[0], 2 + i * .018), `note ${i} starts at ${o.starts[0]}`)
    if (i) assert.ok(near(o.starts[0] - ctx.oscs[i - 1].starts[0], .018))
  })
})

test('chime envelope: ~40ms attack to a soft descending peak, ~1.9s exponential decay', () => {
  const ctx = fakeCtx(0)
  playLowHpChime(ctx)
  // v56.03: gains[0] is the shared normalisation trim the notes
  // route through (CHIME_TRIM, applied at the source); the five
  // note envelopes follow it, unchanged
  assert.equal(ctx.gains[0].gain.value, CHIME_TRIM)
  ctx.gains.slice(1).forEach((g, i) => {
    const start = i * .018
    assert.deepEqual(g.calls.map(c => c[0]), ['set', 'exp', 'exp'])
    assert.ok(near(g.calls[0][1], .0001) && near(g.calls[0][2], start))
    assert.ok(near(g.calls[1][1], .07 - i * .007), `note ${i} peak ${g.calls[1][1]}`)
    assert.ok(near(g.calls[1][2], start + .04))
    assert.ok(near(g.calls[2][1], .0001) && near(g.calls[2][2], start + 1.9))
    // the note is stopped only after its full decay — never cut early
    assert.ok(ctx.oscs[i].stops[0] >= start + 1.9)
  })
})

test('scheduler: chimes at 0 / 1.6 / 3.2s while low, none between', () => {
  const a = createLowHpAlert(), hits = []
  const drive = (hp, max, now) => a.update(hp, max, now, () => hits.push(now))
  assert.equal(drive(25, 100, 0), true)
  drive(25, 100, .5); drive(25, 100, 1.59)
  drive(25, 100, 1.6); drive(25, 100, 2.4)
  drive(25, 100, 3.2); drive(25, 100, 4.79)
  assert.deepEqual(hits, [0, 1.6, 3.2])
  assert.equal(LOW_HP_INTERVAL, 1.6)
})

test('heal above 30%: no new chimes, sounding chord is never hard-cut', () => {
  const ctx = fakeCtx(0), a = createLowHpAlert(), hits = []
  const emit = () => { hits.push(ctx.currentTime); playLowHpChime(ctx) }
  a.update(20, 100, 0, emit) // chime at 0
  assert.equal(a.update(80, 100, .5, emit), false) // healed
  a.update(80, 100, 1.6, emit); a.update(80, 100, 3.2, emit)
  assert.deepEqual(hits, [0]) // nothing scheduled after the crossing
  // the chord scheduled at t=0 keeps its full natural envelope
  assert.equal(ctx.oscs.length, 5)
  ctx.oscs.forEach((o, i) => assert.ok(near(o.stops[0], i * .018 + 1.95)))
  // dropping back below 30% resumes immediately, then on the 1.6s beat
  const hits2 = []
  assert.equal(a.update(10, 100, 5, () => hits2.push(5)), true)
  a.update(10, 100, 6.6, () => hits2.push(6.6))
  assert.deepEqual(hits2, [5, 6.6])
})

test('death stops the alert; long stalls collapse to a single chime', () => {
  const a = createLowHpAlert(), hits = []
  const emit = () => hits.push(1)
  a.update(10, 100, 0, emit)
  assert.equal(a.update(0, 100, .8, emit), false) // died
  a.update(0, 100, 1.6, emit); a.update(0, 100, 3.2, emit)
  assert.equal(hits.length, 1) // no chimes after death
  const b = createLowHpAlert(); let n = 0
  b.update(10, 100, 0, () => n++)
  b.update(10, 100, 20, () => n++) // tab hidden / paused for 20s
  assert.equal(n, 2) // exactly one catch-up chime, no burst
  b.update(10, 100, 21.59, () => n++)
  assert.equal(n, 2)
  b.update(10, 100, 21.6, () => n++)
  assert.equal(n, 3)
})

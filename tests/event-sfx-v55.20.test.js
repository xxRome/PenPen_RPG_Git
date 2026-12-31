// v55.20 — event SFX (xxRome, Soundtrack chat; brief soundtrack/
// SFX_IMPLEMENTATION_BRIEF.md). Kill / merged EXP+Tuna gain = the
// Cmaj13 harp ladder (L3) with the 200 ms throttle; level up = the
// Clean Electric guitar flourish; PenPen FM's music bus trimmed
// x0.75 (music only). The recording fake AudioContext pattern is the
// hp-alert / penpen-fm one: tests inspect actual WebAudio
// scheduling, not flags.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const SFX = await import('../dist/js/audio/event-sfx.js')
const {HARP_LADDER, HARP_THROTTLE, HARP_QUEUE_CAP, HARP_GAIN, HARP_PEAK_GAIN,
  HARP_HALO_GAIN, HARP_PEAK_HALO_GAIN, HARP_LP, HARP_DAMP, HARP_SMOOTH,
  FLOURISH_NOTES, FLOURISH_STAGGER, GUITAR, HARP_TRIM, FLOURISH_TRIM, KILL_VOLUME,
  playHarpNote, playFlourish, createEventSfx, mtof} = SFX
const BUSES = await import('../dist/js/audio/buses.js')
const FM = await import('../dist/js/audio/penpen-fm.js')
const HP = await import('../dist/js/audio/hp-alert.js')

function seeded(seed = 1234) {
  let a = seed >>> 0
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}
function param(v = 0) {
  const p = { value: v, calls: [],
    setValueAtTime(x, t) { p.calls.push(['set', x, t]); p.value = x },
    exponentialRampToValueAtTime(x, t) { p.calls.push(['exp', x, t]) },
    linearRampToValueAtTime(x, t) { p.calls.push(['lin', x, t]) },
    setTargetAtTime(x, t, tc) { p.calls.push(['target', x, t, tc]) } }
  return p
}
function fakeCtx() {
  const oscs = [], gains = [], filters = [], sources = [], comps = []
  const ctx = {
    currentTime: 0, sampleRate: 48000, destination: { kind: 'destination' },
    oscs, gains, filters, sources, comps,
    createOscillator() { const o = { type: '', frequency: param(0), detune: param(0), starts: [], stops: [], connect() {}, start(t) { o.starts.push(t) }, stop(t) { o.stops.push(t) } }; oscs.push(o); return o },
    createGain() { const g = { gain: param(0), connect() {} }; gains.push(g); return g },
    createBiquadFilter() { const f = { type: '', frequency: param(0), Q: param(0), gain: param(0), detune: param(0), connect() {} }; filters.push(f); return f },
    createDynamicsCompressor() { const c = { threshold: param(0), knee: param(0), ratio: param(0), attack: param(0), release: param(0), connect() {} }; comps.push(c); return c },
    createBuffer(ch, len, sr) { return { channels: ch, length: len, sampleRate: sr, getChannelData: () => new Float32Array(len) } },
    createBufferSource() { const s = { buffer: null, playbackRate: param(1), starts: [], stops: [], connect() {}, start(t) { s.starts.push(t) }, stop(t) { s.stops.push(t) } }; sources.push(s); return s },
  }
  return ctx
}
const src = p => readFileSync(new URL(p, import.meta.url), 'utf8')

test('locked recipes: ladder, throttle, harp voice, flourish, guitar; the leveller lives in buses.js now', () => {
  assert.deepEqual(HARP_LADDER, [60, 67, 71, 74, 76, 77, 81]) // C4 G4 B4 D5 E5 F5 A5
  assert.equal(HARP_THROTTLE, .2)
  assert.equal(HARP_QUEUE_CAP, HARP_LADDER.length)
  assert.equal(HARP_GAIN, .085); assert.equal(HARP_PEAK_GAIN, .10)
  assert.equal(HARP_HALO_GAIN, .009); assert.equal(HARP_PEAK_HALO_GAIN, .02)
  assert.equal(HARP_LP, 2400); assert.equal(HARP_DAMP, .9995); assert.equal(HARP_SMOOTH, 5)
  assert.deepEqual(FLOURISH_NOTES, [57, 64, 69, 72, 76]) // A3 E4 A4 C5 E5
  assert.equal(FLOURISH_STAGGER, .055)
  assert.deepEqual(GUITAR, { smooth: 14, damp: .9985, dur: 2.4, lp: 1150, shelfFreq: 320, shelfGain: 5, gain: .20, subGain: .05, subDur: .9 })
  // v56.03: event-sfx no longer builds a private leveller — the
  // ONE leveller is the master's, in the shared bus chain
  assert.equal(SFX.LEVELLER, undefined)
  assert.deepEqual(BUSES.LEVELLER, { threshold: -18, knee: 20, ratio: 3.5, attack: .012, release: .30 })
  assert.deepEqual(BUSES.BUS_GAINS, { music: .65, sfx: .60, master: .9 })
  // the flourish voice IS PenPen FM's Clean Electric (same numbers)
  assert.equal(GUITAR.smooth, FM.PLUCK_PROFILES.jazz.smooth)
  assert.equal(GUITAR.damp, FM.PLUCK_PROFILES.jazz.damp)
  assert.equal(GUITAR.lp, FM.PLUCK_PROFILES.jazz.lp)
  assert.equal(GUITAR.gain, FM.JAZZ.gain)
})

test('ladder: steps C4..A5 in order, wraps to C4 on the 8th kill', () => {
  const s = createEventSfx()
  const played = []
  for (let i = 0; i < 7; i++) played.push(s.kill(i * 1.0)) // spaced kills: every one sounds at once
  assert.deepEqual(played.map(n => n.midi), HARP_LADDER)
  assert.deepEqual(played.map(n => n.at), [0, 1, 2, 3, 4, 5, 6])
  assert.equal(played[6].peak, true) // A5 is the peak step
  assert.ok(played.slice(0, 6).every(n => !n.peak))
  const eighth = s.kill(7)
  assert.equal(eighth.midi, 60) // wrapped to C4
  assert.equal(eighth.step, 0)
  assert.equal(s.state().ladderIndex, 8)
  assert.equal(s.state().nextStep, 1)
})

test('throttle ripple: a 10-mob AoE burst queues at 200 ms spacing, ladder advances all 10', () => {
  const s = createEventSfx()
  const t = 100
  const results = []
  for (let i = 0; i < 10; i++) results.push(s.kill(t))
  const sounded = results.filter(Boolean)
  // 1 immediate + a queue capped at the ladder length (7); the last
  // two kills advance the ladder but their notes are dropped
  assert.equal(sounded.length, 1 + HARP_QUEUE_CAP)
  assert.equal(results.filter(r => !r).length, 10 - sounded.length)
  sounded.forEach((n, i) => assert.ok(Math.abs(n.at - (t + i * HARP_THROTTLE)) < 1e-9, `note ${i} at ${n.at}`))
  assert.equal(new Set(sounded.map(n => n.at)).size, sounded.length) // no two notes share a timestamp — no chords
  for (let i = 1; i < sounded.length; i++) assert.ok(Math.abs(sounded[i].at - sounded[i - 1].at - HARP_THROTTLE) < 1e-9)
  assert.deepEqual(sounded.map(n => n.midi), [...HARP_LADDER, 60]) // wraps mid-burst: ...A5 then C4
  assert.equal(s.state().ladderIndex, 10) // every kill advanced the ladder
  assert.equal(s.state().nextStep, 3)
  assert.equal(s.state().log.filter(e => e.dropped).length, 2)
  // after the ripple drains, the next kill sounds immediately again
  const after = s.kill(t + 2)
  assert.equal(after.at, t + 2)
  assert.equal(after.midi, HARP_LADDER[3])
})

test('throttle: a kill inside the window fires on the next 200 ms slot, not at once', () => {
  const s = createEventSfx()
  assert.equal(s.kill(0).at, 0)
  assert.equal(s.kill(.1).at, .2) // inside the window -> queued to the slot
  assert.equal(s.kill(.25).at, .4) // still behind the queue -> next slot
  assert.equal(s.kill(1).at, 1) // window long past -> immediate
  assert.equal(s.state().ladderIndex, 4)
})

test('persistence: no reset — the ladder carries across map change and death (nothing resets it)', () => {
  const s = createEventSfx()
  s.kill(0); s.kill(1); s.kill(2)
  // the module exposes no reset and the game never recreates the
  // instance on load/death (app.js creates it once, lazily) — the
  // ladder simply continues from wherever it was
  assert.equal(s.kill(3).midi, HARP_LADDER[3])
  assert.equal(s.state().ladderIndex, 4)
  assert.equal(typeof s.reset, 'undefined')
})

test('harp note: KS buffer through the 2400 Hz low-pass at the locked gains, halo at 2x', () => {
  const ctx = fakeCtx(), rng = seeded(5)
  playHarpNote(ctx, 60, 10, false, rng)
  assert.equal(ctx.sources.length, 1)
  const s0 = ctx.sources[0]
  assert.equal(s0.buffer.length, Math.floor(48000 * 3.2)) // ~3.2 s rendered
  assert.deepEqual(s0.starts, [10]); assert.deepEqual(s0.stops, [10 + 1.7 + .05]) // played ~1.7 s
  assert.equal(ctx.filters[0].type, 'lowpass'); assert.equal(ctx.filters[0].frequency.value, 2400)
  const noteGain = ctx.gains.find(g => g.gain.calls.some(c => c[0] === 'set' && c[1] === HARP_GAIN))
  assert.ok(noteGain, 'note gain 0.085 scheduled')
  // halo: sine at 2x C4, peak 0.009 blooming at +70 ms, ~1.0 s decay
  assert.equal(ctx.oscs.length, 1)
  assert.equal(ctx.oscs[0].type, 'sine'); assert.equal(ctx.oscs[0].frequency.value, mtof(60) * 2)
  const haloGain = ctx.gains.find(g => g.gain.calls.some(c => c[0] === 'exp' && c[1] === HARP_HALO_GAIN))
  assert.ok(haloGain, 'halo peak 0.009 scheduled')
  assert.ok(haloGain.gain.calls.some(c => c[0] === 'exp' && c[1] === .0001 && Math.abs(c[2] - 11.0) < 1e-9))
  // v56.03: NO private leveller is built here any more (the one
  // leveller is the master's, in buses.js) — and the measured
  // normalisation trim is applied at the source
  assert.equal(ctx.comps.length, 0)
  // v56.11: the effective harp trim is the measured HARP_TRIM scaled
  // exactly once by xxRome's KILL_VOLUME (-30% on mob kills); the
  // measured trim itself is unchanged
  assert.equal(HARP_TRIM, 7.817)
  assert.equal(KILL_VOLUME, .70)
  assert.ok(ctx.gains.some(g => g.gain.value === HARP_TRIM * KILL_VOLUME), 'harp trim x KILL_VOLUME gain present')
  assert.ok(!ctx.gains.some(g => g.gain.value === HARP_TRIM * KILL_VOLUME * KILL_VOLUME), 'KILL_VOLUME not applied twice')
  assert.ok(!ctx.gains.some(g => g.gain.value === HARP_TRIM), 'unscaled harp trim no longer present')
})

test('harp peak: the A5 step steps the note AND the halo up (0.10 / 0.02, 1.5 s halo)', () => {
  const ctx = fakeCtx(), rng = seeded(6)
  playHarpNote(ctx, 81, 20, true, rng)
  assert.ok(ctx.gains.some(g => g.gain.calls.some(c => c[0] === 'set' && c[1] === HARP_PEAK_GAIN)))
  const haloGain = ctx.gains.find(g => g.gain.calls.some(c => c[0] === 'exp' && c[1] === HARP_PEAK_HALO_GAIN))
  assert.ok(haloGain, 'peak halo 0.02 scheduled')
  assert.ok(haloGain.gain.calls.some(c => c[0] === 'exp' && c[1] === .0001 && Math.abs(c[2] - 21.5) < 1e-9)) // 1.5 s decay
  assert.equal(ctx.oscs[0].frequency.value, mtof(81) * 2)
  assert.equal(ctx.comps.length, 0) // v56.03: no private leveller
})

test('flourish: five Clean Electric notes at ~55 ms stagger, sub-octave layer on each', () => {
  const ctx = fakeCtx(), rng = seeded(7)
  playFlourish(ctx, 30, rng)
  assert.equal(ctx.sources.length, 5) // one KS string per note
  assert.deepEqual(ctx.sources.map(s => s.starts[0]), FLOURISH_NOTES.map((_, i) => 30 + i * FLOURISH_STAGGER))
  assert.equal(ctx.sources[0].buffer.length, Math.floor(48000 * 2.4)) // guitar dur 2.4 s
  assert.equal(ctx.oscs.length, 5) // one sub-octave sine per note
  assert.deepEqual(ctx.oscs.map(o => o.frequency.value), FLOURISH_NOTES.map(m => mtof(m) / 2))
  // guitar chain numbers: LP 1150, shelf +5 dB @ 320, gain 0.20
  assert.ok(ctx.filters.some(f => f.type === 'lowpass' && f.frequency.value === 1150))
  assert.ok(ctx.filters.some(f => f.type === 'lowshelf' && f.frequency.value === 320 && f.gain.value === 5))
  assert.ok(ctx.gains.some(g => g.gain.value === .20))
  assert.ok(ctx.gains.some(g => g.gain.calls.some(c => c[0] === 'exp' && c[1] === GUITAR.subGain)))
  // v56.11: the flourish is a different sound — its trim is NOT
  // scaled by KILL_VOLUME
  assert.equal(FLOURISH_TRIM, 1.719)
  assert.ok(ctx.gains.some(g => g.gain.value === FLOURISH_TRIM), 'flourish trim unscaled')
  assert.ok(!ctx.gains.some(g => g.gain.value === FLOURISH_TRIM * KILL_VOLUME), 'flourish trim not scaled by KILL_VOLUME')
})

test('v56.03 bus architecture: FM trim superseded, relative FM bus, recipe gains unchanged', () => {
  // the v55.20 MUSIC_BUS_TRIM is superseded and REMOVED; FM context
  // levels are relative multipliers on the shared MUSIC bus
  assert.equal(FM.MUSIC_BUS_TRIM, undefined)
  assert.equal(FM.BUS_LEVELS, undefined)
  assert.deepEqual(FM.BUS_REL, { base: 1, boss: .711, pause: .633 })
  assert.equal(FM.JAZZ.gain, .20) // FM's own instrument levels unchanged
  assert.equal(HP.LOW_HP_ROOT_VOL, .07) // low-HP chime recipe gain unchanged (its trim is separate)
  assert.equal(HARP_GAIN, .085) // harp recipe gain unchanged — normalisation is the HARP_TRIM at the source
  assert.ok(HARP_TRIM > 0 && FLOURISH_TRIM > 0)
  const fmSrc = src('../dist/js/audio/penpen-fm.js')
  assert.ok(!fmSrc.includes('MUSIC_BUS_TRIM'))
  assert.ok(!fmSrc.includes('createDynamicsCompressor')) // FM's private leveller is gone too
  assert.match(fmSrc, /busLevel=ctxMode==='boss'\?BUS_REL\.boss/)
  // no audio module builds its own leveller any more: the master's
  // in buses.js is the only one in the game
  for (const m of ['event-sfx.js', 'boss-sounds.js', 'hp-alert.js', 'cast-audio.js']) {
    assert.ok(!src('../dist/js/audio/' + m).includes('createDynamicsCompressor'), m)
  }
  assert.match(src('../dist/js/audio/buses.js'), /createDynamicsCompressor/)
})

test('wiring: kill events reach the ladder, level-up reaches the flourish, legacy kill sound gone', () => {
  const game = src('../dist/js/core/game.js')
  const app = src('../dist/js/core/app.js')
  // the campaign kill handler, the Grind pay-on-kill branch and the
  // dungeon-run branch all emit 'kill' (v56.19: the run branch was
  // the silent one — it returned without emitting); the old 'clear'
  // kill sound is fully unwired
  assert.equal(game.split("this.emit('kill')").length - 1, 3)
  assert.ok(!game.includes("this.emit('clear')"))
  assert.ok(!app.includes('clear:['))
  // xp() alone emits 'levelup'; boss clear / chest / travel keep the
  // legacy 'level' fanfare (three sites in game.js, unchanged) and
  // v56.19 adds the fourth site: settle() in dungeons.js plays the
  // same fanfare for dungeon boss kills (Grind + Normal/Hard/Chaos)
  assert.equal(game.split("this.emit('levelup')").length - 1, 1)
  assert.equal(game.split("this.emit('level')").length - 1, 3)
  assert.equal(src('../dist/js/progression/dungeons.js').split("g.emit('level')").length - 1, 1)
  // app routes both kinds to event-sfx, gated like the boss sounds;
  // the ladder advance itself is NOT gated (mute: state continues)
  assert.match(app, /import \{createEventSfx,playHarpNote,playFlourish\} from '\.\.\/audio\/event-sfx\.js'/)
  assert.match(app, /if\(kind==='kill'\)\{onKillEvent\(\);return\}/)
  assert.match(app, /if\(kind==='levelup'\)/)
  const killFn = app.slice(app.indexOf('function onKillEvent()'), app.indexOf('function cue('))
  assert.ok(killFn.indexOf('eventSfx.kill(t)') < killFn.indexOf('playHarpNote'), 'ladder advances before the audible gate')
  assert.match(killFn, /if\(n&&ctx&&sound&&ctx\.state==='running'\)playHarpNote/)
  // session state only: the module never touches the save, storage
  // or the game's event bus
  const mod = src('../dist/js/audio/event-sfx.js')
  assert.ok(!/localStorage|emit\('save'\)|snapshot/.test(mod))
  assert.ok(!/playSplash|droplet/i.test(mod)) // X6 stays out of the per-kill slot — no splash voice exists in the module
})

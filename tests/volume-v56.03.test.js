// v56.03 — volume normalisation + bus architecture (xxRome,
// Soundtrack chat; brief soundtrack/VOLUME_IMPLEMENTATION_BRIEF.md).
// xxRome calibrated in the preview: BGM bus 65, SFX bus 60, master
// 0.9, one gentle leveller, every SFX first normalised to a common
// measured loudness. This file is the measurement harness: it
// renders every effect's REAL recipe offline (tests/
// offline-render.mjs), with its shipped trim applied at the
// source, and asserts the normalised loudest-100ms RMS lands
// within +/-15% of 0.14 and the peak stays <= 0.85. Noise-based
// effects use the median of 3 seeded renders.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { OfflineRenderer, measure, seeded, median } from './offline-render.mjs'

const BOSS = await import('../dist/js/audio/boss-sounds.js')
const HP = await import('../dist/js/audio/hp-alert.js')
const CAST = await import('../dist/js/audio/cast-audio.js')
const BUSES = await import('../dist/js/audio/buses.js')
const { PACK_CLASSES } = await import('../dist/js/classes/packs.js')

const TARGET = 0.14, TOL = 0.15, PEAK_MAX = 0.851

function render3(fn, seconds) {
  const stats = []
  for (const seed of [11, 222, 3333]) {
    const r = new OfflineRenderer()
    const rng = seeded(seed)
    const realRandom = Math.random
    Math.random = rng
    try { fn(r, rng) } finally { Math.random = realRandom }
    stats.push(measure(r.render(seconds), r.sampleRate))
  }
  return { rms: median(stats.map(s => s.rms100)), peak: median(stats.map(s => s.peak)) }
}
// Noise-based effects (boss noise layers, KS excitations) vary a
// lot per draw — the KS voices swing ±30% in loudest-100ms RMS
// across seeds — so their shipped trims were computed from, and
// are asserted against, the median of NINE seeded renders (the
// brief's median-of-renders procedure, extended for stability;
// the seed scheme is identical in the measurement and here).
const SEEDS9 = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const rngFor = s => seeded(s * 31 + 7)
function render9(fn, seconds) {
  const stats = []
  for (const seed of SEEDS9) {
    const r = new OfflineRenderer()
    const realRandom = Math.random
    Math.random = rngFor(seed)
    try { fn(r, rngFor(seed)) } finally { Math.random = realRandom }
    stats.push(measure(r.render(seconds), r.sampleRate))
  }
  return { rms: median(stats.map(s => s.rms100)), peak: median(stats.map(s => s.peak)) }
}
function assertNormalised(name, m) {
  assert.ok(Math.abs(m.rms - TARGET) <= TARGET * TOL,
    `${name}: normalised loudest-100ms RMS ${m.rms.toFixed(4)} not within ±15% of ${TARGET}`)
  assert.ok(m.peak <= PEAK_MAX, `${name}: peak ${m.peak.toFixed(4)} > 0.85`)
}

// ---- Part 1: every SFX, normalised --------------------------------

// v56.30: xxRome directed skill cast/hit sound volumes −40% on top
// of their v56.03 normalisation (SKILL_VOLUME in cast-audio.js,
// applied at the cast trim and to the skill one-shot types in
// play()). Those sounds' expected level is therefore 0.60 x the
// common target — asserted here BY DESIGN, the assertKillReduced
// pattern. The skill play() types are the shared hit, slap, slam,
// rain, blink and Scoopen's note cadence; every other app type, and
// every non-cast module, keeps the original assertion unchanged.
const SKILL_TYPES = new Set(['hit', 'slap', 'slam', 'rain', 'blink', 'lowNote', 'midNote', 'highNote', 'beat'])
function assertSkillReduced(name, m) {
  const want = TARGET * 0.60
  assert.ok(Math.abs(m.rms - want) <= want * TOL,
    `${name}: skill-reduced loudest-100ms RMS ${m.rms.toFixed(4)} not within ±15% of ${want} (0.60 x target)`)
  assert.ok(m.peak <= PEAK_MAX * 0.60 * 1.01, `${name}: peak ${m.peak.toFixed(4)} > 0.60 x 0.85`)
}

test('normalisation: app.js sfx table — ALL entries', () => {
  // app.js is not an importable module: extract the sfx table +
  // SFX_TRIMS + play() verbatim from the shipped source and run
  // the real recipe against the renderer, with play()'s bus
  // routed to a capture gain on the destination. SKILL_VOLUME is
  // play()'s one imported binding (from cast-audio.js in the real
  // module); the eval supplies it the way the module system would.
  const appSrc = readFileSync(new URL('../dist/js/core/app.js', import.meta.url), 'utf8')
  const chunk = appSrc.slice(appSrc.indexOf('const sfx={'),
    appSrc.indexOf('\n}\n', appSrc.indexOf('function play(type)')) + 3)
  assert.ok(chunk.includes('const SFX_TRIMS={') && chunk.includes('function play(type)'))
  const probe = new OfflineRenderer()
  const types = Object.keys(new Function('ctx', 'sound', 'audioBus', 'SKILL_VOLUME', chunk + '; return sfx')(probe, true, () => ({ sfx: probe.destination }), CAST.SKILL_VOLUME))
  assert.ok(types.length >= 18, `sfx table entries found: ${types.length}`)
  for (const type of types) {
    const m = render3(r => {
      r.currentTime = 0.05
      const capture = r.createGain(); capture.connect(r.destination)
      const play = new Function('ctx', 'sound', 'audioBus', 'SKILL_VOLUME', chunk + '; return play')(r, true, () => ({ sfx: capture }), CAST.SKILL_VOLUME)
      play(type)
    }, 1.0)
    if (SKILL_TYPES.has(type)) assertSkillReduced('app:' + type, m)
    else assertNormalised('app:' + type, m)
  }
})

// v56.11: xxRome directed the mob kill sound (the harp ladder)
// -30% on top of its v56.03 normalisation. The harp's expected
// level is therefore 0.70 x the common target — asserted here BY
// DESIGN for the harp only (ratio 0.70 of target, ±15%: roughly
// 0.595–0.805 of target; peak scales by the same 0.70). Every
// other effect, the flourish included, keeps the original
// ±15%-of-target assertion unchanged.
function assertKillReduced(name, m) {
  const want = TARGET * 0.70
  assert.ok(Math.abs(m.rms - want) <= want * TOL,
    `${name}: kill-reduced loudest-100ms RMS ${m.rms.toFixed(4)} not within ±15% of ${want} (0.70 x target)`)
  assert.ok(m.peak <= PEAK_MAX * 0.70 * 1.01, `${name}: peak ${m.peak.toFixed(4)} > 0.70 x 0.85`)
}

test('normalisation: event-sfx harp ladder (C4 trim) + level-up flourish', async () => {
  // fresh module instance per seed: a fresh page load re-rolls the
  // KS excitation buffer, so the median is over real variation
  for (const [name, kind, secs] of [['event:harp', 'harp', 2.0], ['event:flourish', 'flourish', 2.9]]) {
    const stats = []
    for (const seed of SEEDS9) {
      const m = await import('../dist/js/audio/event-sfx.js?n9=' + seed)
      const r = new OfflineRenderer()
      if (kind === 'harp') m.playHarpNote(r, 60, 0.05, false, rngFor(seed))
      else m.playFlourish(r, 0.05, rngFor(seed))
      stats.push(measure(r.render(secs), r.sampleRate))
    }
    const m = { rms: median(stats.map(s => s.rms100)), peak: median(stats.map(s => s.peak)) }
    if (kind === 'harp') assertKillReduced(name, m)
    else assertNormalised(name, m)
  }
})

test('normalisation: all six boss sounds', () => {
  const cases = [
    ['boss:ballwarn', r => BOSS.playBallWarning(r, 0.05, 1), 1.3],
    ['boss:ballfire', r => BOSS.playBallShot(r, 0.05), 1.0],
    ['boss:platwarn', r => BOSS.playPlatformWarning(r, 0.05, 1), 1.3],
    ['boss:platfire', r => BOSS.playPlatformStrike(r, 0.05), 1.0],
    ['boss:vertwarn', r => BOSS.playVerticalWarning(r, 0.05, 1), 1.3],
    ['boss:vertfire', r => BOSS.playVerticalStrike(r, 0.05), 1.2],
  ]
  for (const [name, fn, secs] of cases) assertNormalised(name, render9(fn, secs))
})

test('normalisation: hp-alert Am9 chime', () => {
  assertNormalised('hp:chime', render3(r => HP.playLowHpChime(r, 0.05), 2.1))
})

test('normalisation: cast-audio — every voice id x slot category', () => {
  // v56.30: every cast is a skill sound, so the whole table asserts
  // at the SKILL_VOLUME-reduced level (see assertSkillReduced).
  const ids = 9 + PACK_CLASSES.length
  const catSlots = { s0: 0, buff: 3, ulti: 5, basic: 6, def: 1 }
  assert.equal(Object.keys(CAST.CAST_TRIMS).length, ids)
  for (let id = 0; id < ids; id++) {
    for (const [cat, slot] of Object.entries(catSlots)) {
      assertSkillReduced(`cast:${id}:${cat}`, render3(r => CAST.playCast(r, id, slot), 1.2))
    }
  }
})

// ---- Part 2: the bus chain ----------------------------------------

function recParam(v = 0) { return { value: v, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} } }
test('bus chain: MUSIC 0.65 / SFX 0.60 -> master 0.9 -> ONE leveller -> destination', () => {
  const made = { gains: [], comps: [] }
  const dest = { kind: 'destination', inputs: [] }
  const node = () => { const n = { inputs: [], connect(d) { if (d && d.inputs) d.inputs.push(n); n.to = d; return d } }; return n }
  const ctx = {
    destination: dest,
    createGain() { const g = node(); g.gain = recParam(0); made.gains.push(g); return g },
    createDynamicsCompressor() {
      const c = node()
      c.threshold = recParam(0); c.knee = recParam(0); c.ratio = recParam(0); c.attack = recParam(0); c.release = recParam(0)
      made.comps.push(c); return c
    },
  }
  const b = BUSES.createAudioBuses(ctx)
  assert.equal(b.music.gain.value, 0.65)
  assert.equal(b.sfx.gain.value, 0.60)
  assert.equal(b.master.gain.value, 0.9)
  assert.equal(made.comps.length, 1) // exactly one leveller in the chain
  const comp = made.comps[0]
  assert.equal(comp.threshold.value, -18); assert.equal(comp.knee.value, 20)
  assert.equal(comp.ratio.value, 3.5); assert.equal(comp.attack.value, .012); assert.equal(comp.release.value, .30)
  // wiring: music -> master, sfx -> master, master -> comp -> destination
  assert.equal(b.music.to, b.master); assert.equal(b.sfx.to, b.master)
  assert.equal(b.master.to, comp); assert.equal(comp.to, dest)
  assert.deepEqual(BUSES.BUS_GAINS, { music: .65, sfx: .60, master: .9 })
})

test('bus wiring in app.js: buses built once, every SFX call site routes through the SFX bus, FM through MUSIC', () => {
  const app = readFileSync(new URL('../dist/js/core/app.js', import.meta.url), 'utf8')
  assert.match(app, /import \{createAudioBuses\} from '\.\.\/audio\/buses\.js'/)
  assert.match(app, /audioBuses=createAudioBuses\(ctx\)/)
  assert.match(app, /trim\.connect\(audioBus\(\)\.sfx\)/) // play()
  assert.match(app, /playLowHpChime\(ctx,ctx\.currentTime,audioBus\(\)\.sfx\)/)
  assert.match(app, /playHarpNote\(ctx,n\.midi,.*audioBus\(\)\.sfx\)/)
  assert.match(app, /playBossSound\(ctx,v,.*audioBus\(\)\.sfx\)/)
  assert.match(app, /playFlourish\(ctx,ctx\.currentTime,Math\.random,audioBus\(\)\.sfx\)/)
  assert.match(app, /playCast\(ctx,g\.s\.id,.*audioBus\(\)\.sfx\)/)
  assert.match(app, /fm\.start\(ctx,.*audioBus\(\)\?\.music\)/)
  // no SFX path still connects straight to the destination in app.js
  assert.ok(!app.includes('amp.connect(ctx.destination)'))
})

test('one leveller total: no audio module builds a compressor any more', () => {
  for (const m of ['penpen-fm.js', 'event-sfx.js', 'boss-sounds.js', 'hp-alert.js', 'cast-audio.js']) {
    const s = readFileSync(new URL('../dist/js/audio/' + m, import.meta.url), 'utf8')
    assert.ok(!s.includes('createDynamicsCompressor'), m + ' must not build a leveller')
  }
})

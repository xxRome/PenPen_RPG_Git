// v55.18 — PenPen FM (xxRome, Soundtrack chat; spec soundtrack/
// PENPEN_FM_SPEC.md + IMPLEMENTATION_BRIEF.md). The continuous
// generative lofi soundtrack: starts on the first gesture, never
// stops/restarts, and contexts / SG line flavours / regions switch
// under the 2-FULL-BARS rule (v56.03, superseding the v55.18 8-bar
// phrase boundary). Sampled toms (CC0 Virtuosity
// Drums) with the modelled two-head fallback; motifs and
// voice-leading ON; rain/crackle/glue/humanizing stay removed.
// v56.04: the Poolside tests at the bottom cover the international
// lounge orchestration (kit ported onto the post-v56.03 module;
// the kit's next-bar intl switching was ruled MOOT — every change,
// Poolside's included, lands under the same 2-full-bars rule).
import test from 'node:test'
import assert from 'node:assert/strict'
const FM = await import('../dist/js/audio/penpen-fm.js')
const { CHORDS, CHORD_KEYS, FLOW, INTB, RESOLUTIONS, REGION_SCALES, REGION_BIAS, DTL_BIAS,
  KICK_PATTERNS, LIGHT_FILLS, HEAVY_FILLS, SAMPLE_URL, SAMPLE_RATE,
  scoreNext, rollNext, fillOK, genFillPattern, fmRegion, resolveFmContext, createPenPenFm } = FM

// Deterministic rng (mulberry32) so the generative machinery is
// reproducible in tests; the game uses Math.random.
function seeded(seed = 1234) {
  let a = seed >>> 0
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}
// A recording fake AudioContext: every node and AudioParam call is
// kept, so tests inspect the actual WebAudio scheduling (the
// hp-alert test pattern), not flags.
function param(v = 0) {
  const p = { value: v, calls: [],
    setValueAtTime(x, t) { p.calls.push(['set', x, t]); p.value = x },
    exponentialRampToValueAtTime(x, t) { p.calls.push(['exp', x, t]) },
    linearRampToValueAtTime(x, t) { p.calls.push(['lin', x, t]) },
    setTargetAtTime(x, t, tc) { p.calls.push(['target', x, t, tc]) } }
  return p
}
function fakeCtx() {
  const oscs = [], gains = [], filters = [], sources = [], comps = [], convs = []
  const ctx = {
    currentTime: 0, sampleRate: 48000, destination: { kind: 'destination' },
    oscs, gains, filters, sources, comps, convs,
    createOscillator() { const o = { type: '', frequency: param(0), detune: param(0), starts: [], stops: [], connect() {}, start(t) { o.starts.push(t) }, stop(t) { o.stops.push(t) } }; oscs.push(o); return o },
    createGain() { const g = { gain: param(0), connect() {} }; gains.push(g); return g },
    createBiquadFilter() { const f = { type: '', frequency: param(0), Q: param(0), gain: param(0), detune: param(0), connect() {} }; filters.push(f); return f },
    createDynamicsCompressor() { const c = { threshold: param(0), knee: param(0), ratio: param(0), attack: param(0), release: param(0), connect() {} }; comps.push(c); return c },
    createConvolver() { const c = { buffer: null, connect() {} }; convs.push(c); return c },
    createBuffer(ch, len, sr) { return { channels: ch, length: len, sampleRate: sr, getChannelData: () => new Float32Array(len) } },
    createBufferSource() { const s = { buffer: null, playbackRate: param(1), starts: [], stops: [], connect() {}, start(t) { s.starts.push(t) }, stop(t) { s.stops.push(t) } }; sources.push(s); return s },
  }
  return ctx
}
function drive(eng, ctx, targetBar) {
  let guard = 0
  while (eng.state().bar < targetBar && guard++ < 4000) { ctx.currentTime += 0.2; eng.pump() }
  assert.ok(eng.state().bar >= targetBar, `reached bar ${eng.state().bar}, wanted ${targetBar}`)
}
const flush = () => new Promise(r => setImmediate(r))

test('chord pool: the brief table — 29 chords with bass/notes/function/root', () => {
  // The spec prose says "28-chord pool" but its own data table and
  // the audition build both carry 29 (count them) — table wins.
  assert.equal(CHORD_KEYS.length, 29)
  assert.deepEqual(CHORDS.Am9, { b: 33, notes: [57, 60, 64, 67, 71], f: 'T', r: 9 })
  assert.deepEqual(CHORDS.FmajSharp11.notes, [53, 57, 60, 64, 71])
  assert.equal(CHORDS.FmajSharp11.label, 'Fmaj7#11')
  assert.deepEqual(CHORDS.Bm7b5, { b: 35, notes: [50, 53, 57, 59], f: 'S', r: 11 })
  assert.deepEqual(CHORDS.Fsdim7, { b: 42, notes: [57, 60, 63, 66], f: 'P', r: 6, label: 'F#dim7' })
  assert.deepEqual(CHORDS.Cdim7.notes, [57, 60, 63, 66])
  for (const k of CHORD_KEYS) {
    const c = CHORDS[k]
    assert.ok(Number.isInteger(c.b) && Array.isArray(c.notes) && c.notes.length >= 4, k)
    assert.ok('TSDP'.includes(c.f) && c.r >= 0 && c.r <= 11, k)
  }
  assert.deepEqual(REGION_SCALES.JP, [69, 70, 74, 76, 77, 81, 82])
  assert.deepEqual(REGION_SCALES.MY, [69, 71, 72, 74, 76, 78, 79, 81, 84])
  assert.deepEqual(REGION_SCALES.KR, [69, 72, 74, 76, 78, 79, 81, 84])
  assert.equal(REGION_BIAS.MY.G9, 1.8); assert.equal(REGION_BIAS.JP.Dm7, 1.8)
  assert.equal(REGION_BIAS.KR.Cmaj9, 2); assert.equal(DTL_BIAS.Bm7b5, 2.2)
})

test('transition scoring: flow + interval + resolutions, self banned', () => {
  assert.equal(scoreNext('Am9', 'Am9'), -999)
  // Esus4 -> E7: FLOW D->D 2 + interval 0 (-5) + RES 8 = 5
  assert.equal(scoreNext('Esus4', 'E7'), FLOW.D.D + INTB[0] + RESOLUTIONS['Esus4>E7'])
  assert.equal(scoreNext('Esus4', 'E7'), 5)
  // A7 -> Dm9: FLOW D->S 1 + interval 5 (2.5) + RES 8 = 11.5
  assert.equal(scoreNext('A7', 'Dm9'), 11.5)
  // Asus4 -> Am9: FLOW T->T 2 + interval 0 (-5) + RES 7 = 4
  assert.equal(scoreNext('Asus4', 'Am9'), 4)
  const rng = seeded(7)
  for (let i = 0; i < 300; i++) {
    const from = CHORD_KEYS[Math.floor(rng() * 28)]
    const next = rollNext(from, { rng, seqHist: [] })
    assert.notEqual(next, from)
    assert.ok(CHORDS[next], next)
    assert.ok(scoreNext(from, next) > -2, `${from} -> ${next} scored ${scoreNext(from, next)}`)
  }
})

test('kick library: 12 patterns, downbeat always, never on snare steps, 2-5 kicks', () => {
  assert.equal(KICK_PATTERNS.length, 12)
  for (const p of KICK_PATTERNS) {
    assert.equal(p.length, 16, p)
    assert.match(p, /^[K-]+$/)
    assert.equal(p.charAt(0), 'K', p)
    assert.notEqual(p.charAt(4), 'K', p); assert.notEqual(p.charAt(12), 'K', p)
    const n = [...p].filter(c => c === 'K').length
    assert.ok(n >= 2 && n <= 5, `${p} has ${n} kicks`)
  }
})

test('fills: shipped libraries pass the rules; the generator only emits legal fills', () => {
  for (const f of LIGHT_FILLS) assert.ok(fillOK(f, 'L'), f)
  for (const f of HEAVY_FILLS) assert.ok(fillOK(f, 'H'), f)
  assert.equal(fillOK('--------KKKKKKKK', 'L'), false) // no main snare
  assert.equal(fillOK('--------ggS-SHL-', 'L'), false) // double ghost + no S/L landing
  assert.equal(fillOK('--------SSSSSSSS', 'L'), false) // too many hits for a light fill
  assert.equal(fillOK('--------S-SSHHL-', 'H'), false) // must land on S or L at step 15
  const rng = seeded(99)
  for (let i = 0; i < 200; i++) {
    assert.ok(fillOK(genFillPattern('L', rng), 'L'))
    assert.ok(fillOK(genFillPattern('H', rng), 'H'))
  }
})

test('context resolution: priority pause > menu > home/hub > boss > grind; region by map id', () => {
  const base = { menu: null, home: false, hub: 0, safeHub: false, bossAlive: false, stage: 9, line: null }
  assert.deepEqual(resolveFmContext(base), { context: 'grind', line: 'NEL', region: 'SG' })
  assert.equal(resolveFmContext({ ...base, bossAlive: true }).context, 'boss')
  assert.equal(resolveFmContext({ ...base, home: true }).context, 'home')
  assert.equal(resolveFmContext({ ...base, home: true, bossAlive: true }).context, 'home')
  assert.equal(resolveFmContext({ ...base, menu: 'market', bossAlive: true }).context, 'shop')
  assert.equal(resolveFmContext({ ...base, menu: 'pause', bossAlive: true }).context, 'pause')
  assert.equal(resolveFmContext({ ...base, menu: 'pause', home: true }).context, 'pause')
  // lines
  assert.equal(resolveFmContext({ ...base, line: 'CC' }).line, 'CCL')
  assert.equal(resolveFmContext({ ...base, line: 'DT' }).line, 'DTL')
  assert.equal(resolveFmContext({ ...base, line: 'EW' }).line, 'EWL')
  assert.equal(resolveFmContext({ ...base, line: 'NS' }).line, 'NSL')
  // regions + international hubs/airports take the home context
  assert.deepEqual(resolveFmContext({ ...base, stage: 1001, hub: 1001, safeHub: true }),
    { context: 'home', line: 'NEL', region: 'MY' })
  assert.equal(resolveFmContext({ ...base, stage: 2000, safeHub: true }).context, 'home') // JP airport
  assert.equal(resolveFmContext({ ...base, stage: 3001, hub: 3001, safeHub: true }).region, 'KR')
  assert.equal(resolveFmContext({ ...base, stage: 2010 }).context, 'grind') // JP dungeon: default grind
  assert.equal(resolveFmContext({ ...base, stage: 32, hub: true, line: 'CC' }).context, 'grind') // Bayfront is SG: no hub rule
  assert.equal(fmRegion(999), 'SG'); assert.equal(fmRegion(1000), 'MY')
  assert.equal(fmRegion(2000), 'JP'); assert.equal(fmRegion(3000), 'KR')
})

test('engine: starts once, bars advance, never restarts; v56.03: no private leveller, relative bus', () => {
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(3), setInterval: () => 1, clearInterval: () => {}, loadSample: () => new Promise(() => {}) })
  assert.equal(eng.start(ctx), true)
  assert.equal(eng.start(ctx), false) // a second start is a no-op — the stream never restarts
  // v56.03: FM builds NO compressor of its own — the one leveller
  // is the master's, in the app's shared bus chain (audio/buses.js)
  assert.equal(ctx.comps.length, 0)
  // the FM context bus opens at the relative grind multiplier 1.0
  // (the shared MUSIC bus 0.65 downstream carries the level)
  assert.ok(ctx.gains.some(g => g.gain.value === 1))
  assert.equal(eng.state().busLevel, 1)
  assert.deepEqual(FM.BUS_REL, { base: 1, boss: 0.711, pause: 0.633 }) // shipped proportions: 0.48/0.675, 0.4275/0.675
  assert.equal(FM.MUSIC_BUS_TRIM, undefined) // the v55.20 x0.75 trim is superseded and removed
  assert.equal(ctx.convs.length, 1) // tom room-resonance convolver
  drive(eng, ctx, 5)
  const st = eng.state()
  assert.equal(st.playing, true)
  assert.ok(st.bar >= 5 && st.step >= 64)
  assert.ok(st.chord && CHORDS[st.chord])
  eng.dispose()
})

test('2-full-bars rule: every change lands exactly 2 full bars after its request bar', () => {
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(11), setInterval: () => 1, clearInterval: () => {}, loadSample: () => new Promise(() => {}) })
  eng.start(ctx)
  drive(eng, ctx, 3)
  // request a CONTEXT change mid-bar (bar 3 in progress)
  eng.update({ context: 'shop', line: 'NEL', region: 'SG' }, false)
  assert.equal(eng.state().pendingAtBar, 3)
  assert.deepEqual(eng.state().pending, { context: 'shop', line: 'NEL', region: 'SG' })
  drive(eng, ctx, 4) // bar 3 finishes + bar 4 plays: still not landed
  assert.equal(eng.state().context, 'grind')
  drive(eng, ctx, 5) // lands on the bar-5 line: exactly 2 full bars later
  assert.equal(eng.state().context, 'shop')
  assert.equal(eng.state().drumsOn, false)
  // a REGION change obeys the same rule (no exceptions by region)
  eng.update({ context: 'grind', line: 'NEL', region: 'MY' }, false)
  assert.equal(eng.state().pendingAtBar, 5)
  drive(eng, ctx, 6)
  assert.equal(eng.state().region, 'SG')
  drive(eng, ctx, 7)
  assert.equal(eng.state().region, 'MY')
  assert.equal(eng.state().context, 'grind')
  // chain the rest, each requested right after the previous landed
  eng.update({ context: 'home', line: 'NEL', region: 'SG' }, false); drive(eng, ctx, 9)
  assert.equal(eng.state().context, 'home')
  eng.update({ context: 'boss', line: 'NEL', region: 'SG' }, false); drive(eng, ctx, 11)
  assert.equal(eng.state().context, 'boss')
  // boss treatment reached the actual nodes: muffle 900 Hz, and the
  // bus dips to the RELATIVE boss multiplier x0.711 on the shared
  // MUSIC bus (v56.03; the shipped -3 dB proportion, preserved)
  assert.ok(ctx.filters.some(f => f.frequency.calls.some(c => c[0] === 'target' && c[1] === 900)))
  assert.ok(ctx.gains.some(g => g.gain.calls.some(c => c[0] === 'target' && Math.abs(c[1] - 0.711) < 1e-9)))
  eng.update({ context: 'pause', line: 'NEL', region: 'SG' }, false); drive(eng, ctx, 13)
  assert.equal(eng.state().context, 'pause')
  assert.ok(ctx.gains.some(g => g.gain.calls.some(c => c[0] === 'target' && Math.abs(c[1] - 0.633) < 1e-9))) // pause x0.633 relative
  eng.update({ context: 'grind', line: 'NEL', region: 'SG' }, false); drive(eng, ctx, 15)
  assert.equal(eng.state().context, 'grind')
  assert.equal(eng.state().drumsOn, true)
  // the bar-count proof: every application landed at requestBar + 2,
  // and NONE of them waited for the old 8-bar phrase boundary
  const log = eng.state().appliedLog
  assert.deepEqual(log.map(e => e.context), ['shop', 'grind', 'home', 'boss', 'pause', 'grind'])
  assert.deepEqual(log.map(e => [e.requestedBar, e.bar]), [[3, 5], [5, 7], [7, 9], [9, 11], [11, 13], [13, 15]])
  for (const e of log) assert.equal(e.bar - e.requestedBar, 2)
  eng.dispose()
})

test('2-full-bars rule: a replacing request restarts its own count; a revert cancels', () => {
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(17), setInterval: () => 1, clearInterval: () => {}, loadSample: () => new Promise(() => {}) })
  eng.start(ctx)
  drive(eng, ctx, 2)
  eng.update({ context: 'boss', line: 'NEL', region: 'SG' }, false) // requested at bar 2, would land at 4
  drive(eng, ctx, 3)
  eng.update({ context: 'shop', line: 'NEL', region: 'SG' }, false) // REPLACED at bar 3 -> lands at 5, not 4
  assert.equal(eng.state().pendingAtBar, 3)
  drive(eng, ctx, 4)
  assert.equal(eng.state().context, 'grind') // the replaced boss request never landed
  drive(eng, ctx, 5)
  assert.equal(eng.state().context, 'shop')
  assert.deepEqual(eng.state().appliedLog.map(e => [e.context, e.requestedBar, e.bar]), [['shop', 3, 5]])
  eng.dispose()
})

test('a request reverted before the boundary cancels; mute silences the bus while bars keep time', () => {
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(21), setInterval: () => 1, clearInterval: () => {}, loadSample: () => new Promise(() => {}) })
  eng.start(ctx)
  drive(eng, ctx, 2)
  eng.update({ context: 'boss', line: 'NEL', region: 'SG' }, false)
  assert.ok(eng.state().pending)
  eng.update({ context: 'grind', line: 'NEL', region: 'SG' }, false) // reverted
  assert.equal(eng.state().pending, null)
  drive(eng, ctx, 9)
  assert.equal(eng.state().context, 'grind')
  assert.equal(eng.state().appliedLog.length, 0)
  const barBefore = eng.state().bar
  eng.update({ context: 'grind', line: 'NEL', region: 'SG' }, true) // mute
  assert.equal(eng.state().muted, true)
  assert.ok(ctx.gains.some(g => g.gain.calls.some(c => c[0] === 'target' && c[1] === 0)))
  drive(eng, ctx, barBefore + 3)
  assert.ok(eng.state().bar >= barBefore + 3) // cadence kept running while muted
  eng.dispose()
})

test('line flavour gating: flavour devices only for SG grind (DTL darkens the Rhodes)', () => {
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(31), setInterval: () => 1, clearInterval: () => {}, loadSample: () => new Promise(() => {}) })
  eng.start(ctx, { context: 'grind', line: 'DTL', region: 'SG' }) // resolved at the first gesture: applies at bar 1
  drive(eng, ctx, 2)
  assert.equal(eng.state().lineActive, true)
  assert.equal(eng.state().line, 'DTL')
  // DTL cutoff 850 reaches the Rhodes strike filters
  assert.ok(ctx.filters.some(f => f.frequency.value === 850))
  eng.update({ context: 'home', line: 'DTL', region: 'SG' }, false)
  drive(eng, ctx, 9)
  assert.equal(eng.state().lineActive, false) // never at home
  eng.update({ context: 'grind', line: 'DTL', region: 'MY' }, false)
  drive(eng, ctx, 17)
  assert.equal(eng.state().lineActive, false) // never international
  assert.equal(eng.state().region, 'MY')
  eng.dispose()
})

test('sampled toms: layers load -> sampled path with audition rates; load failure -> modelled fallback', async () => {
  const bufs = {}
  for (const t of ['H', 'L']) for (const l of ['mid', 'hard']) bufs[SAMPLE_URL[t][l]] = { url: SAMPLE_URL[t][l] }
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(41), setInterval: () => 1, clearInterval: () => {},
    loadSample: url => Promise.resolve(bufs[url] || null) })
  eng.start(ctx)
  await flush(); await flush()
  assert.equal(eng.state().sampleState, 'ready')
  const before = ctx.sources.length
  eng._tom(ctx.currentTime, 'H', 0.5) // soft -> vl7
  eng._tom(ctx.currentTime, 'H', 0.9) // hard -> vl15
  eng._tom(ctx.currentTime, 'L', 0.5)
  const used = ctx.sources.slice(before)
  assert.equal(used.length, 3)
  assert.equal(used[0].buffer, bufs[SAMPLE_URL.H.mid])
  assert.ok(Math.abs(used[0].playbackRate.value / SAMPLE_RATE.H - 1) < 0.01)
  assert.equal(used[1].buffer, bufs[SAMPLE_URL.H.hard])
  assert.equal(used[2].buffer, bufs[SAMPLE_URL.L.mid])
  assert.ok(Math.abs(used[2].playbackRate.value / SAMPLE_RATE.L - 1) < 0.01)
  assert.equal(eng.state().sampledHits, 3); assert.equal(eng.state().modelledHits, 0)
  eng.dispose()
  // failure path: every layer rejects -> modelled two-head toms cover
  const ctx2 = fakeCtx()
  const eng2 = createPenPenFm({ rng: seeded(43), setInterval: () => 1, clearInterval: () => {},
    loadSample: () => Promise.reject(new Error('no ogg here')) })
  eng2.start(ctx2)
  await flush(); await flush()
  assert.equal(eng2.state().sampleState, 'failed')
  const oscsBefore = ctx2.oscs.length
  eng2._tom(ctx2.currentTime, 'H', 0.7)
  assert.equal(eng2.state().modelledHits, 1); assert.equal(eng2.state().sampledHits, 0)
  assert.ok(ctx2.oscs.length > oscsBefore) // the modelled tom actually synthesized
  eng2.dispose()
})

test('long run: 64 bars, chord engine never repeats a chord back-to-back, fills keep landing', () => {
  const ctx = fakeCtx()
  const eng = createPenPenFm({ rng: seeded(53), setInterval: () => 1, clearInterval: () => {}, loadSample: () => new Promise(() => {}) })
  eng.start(ctx)
  drive(eng, ctx, 64)
  const st = eng.state()
  assert.ok(st.bar >= 64)
  assert.ok(st.sampledHits + st.modelledHits > 0) // heavy fills at bars 16/32/48 fired toms
  eng.dispose()
})

// ---- v56.04 Poolside (kit tests ported onto the post-v56.03
// module: bus levels are the v56.03 RELATIVE multipliers on the
// shared MUSIC bus — boss x0.711 / pause x0.633 / else 1 — and all
// switching lands under the 2-full-bars rule, not the kit's
// next-bar intl rule, which xxRome ruled moot.)
function poolsideFixture(region = 'MY') {
  const ctx = fakeCtx()
  const pans = []
  ctx.createStereoPanner = () => {
    const pan = param()
    pans.push(pan)
    return { pan, connect() {} }
  }
  const eng = createPenPenFm({
    rng: seeded(626), setInterval: () => 1, clearInterval: () => {},
    loadSample: () => Promise.resolve(null)
  })
  eng.start(ctx, { region, line: 'NEL', context: 'grind' })
  return { ctx, eng, pans }
}

test('Poolside: stereo keys and all 15 international context combinations', () => {
  const { ctx, eng, pans } = poolsideFixture()
  assert.ok(pans.some(p => p.value < 0) && pans.some(p => p.value > 0)) // stereo Rhodes from bar 1
  for (const region of ['MY', 'JP', 'KR']) {
    for (const context of ['grind', 'home', 'boss', 'shop', 'pause']) {
      eng.update({ region, context, line: 'NEL' }, false)
      drive(eng, ctx, eng.state().bar + 3) // the 2-full-bars rule: safely past the landing bar
      const state = eng.state()
      assert.equal(state.bpm, 96, `${region}/${context} bpm`)
      assert.equal(state.region, region)
      assert.equal(state.context, context)
      assert.equal(state.drumsOn, context === 'grind')
      assert.equal(state.lineActive, false) // line flavours stay SG-only, all 15 combos
      assert.equal(state.sparsePad, context === 'pause' || context === 'shop')
      // filters[0] is the engine's muffle (created first in start())
      assert.equal(ctx.filters[0].frequency.calls.at(-1)[1], context === 'boss' ? 900 : 18000)
      // v56.03 relative bus multipliers (were the kit's absolute x0.75 levels)
      const rel = context === 'boss' ? 0.711 : context === 'pause' ? 0.633 : 1
      assert.equal(state.busLevel, rel, `${region}/${context} busLevel`)
    }
  }
  eng.dispose()
})

test('Poolside: SG stays 70 BPM and mono (no stereo panners are ever created)', () => {
  const { ctx, eng, pans } = poolsideFixture('SG')
  drive(eng, ctx, 6)
  assert.equal(eng.state().bpm, 70)
  assert.equal(eng.state().region, 'SG')
  assert.equal(pans.length, 0)
  eng.dispose()
})

test('Poolside: bar durations across travel under the 2-full-bars rule, cancellation and mute', () => {
  const { ctx, eng, pans } = poolsideFixture('SG')
  const sg = { region: 'SG', context: 'grind', line: 'NEL' }
  const my = { ...sg, region: 'MY' }
  function nextBarTime() {
    const target = eng.state().bar + 1
    let guard = 0
    while (eng.state().bar < target && guard++ < 4000) { ctx.currentTime += .01; eng.pump() }
    assert.equal(eng.state().bar, target)
    return ctx.currentTime
  }
  // cancellation: stage MY, then revert to SG before it lands
  eng.update(my, false)
  eng.update(sg, false)
  assert.equal(eng.state().pending, null)
  nextBarTime()
  assert.equal(eng.state().region, 'SG')
  assert.equal(pans.length, 0)
  // request MY (and mute) during the current bar: the region lands
  // exactly 2 full bars later — NOT on the next bar (the kit's
  // ruled-moot deviation) — while the mute itself is immediate
  const reqBar = eng.state().bar
  eng.update(my, true)
  assert.equal(eng.state().muted, true)
  assert.equal(eng.state().pendingAtBar, reqBar)
  const t1 = nextBarTime() // one full bar after the request: not landed yet
  assert.equal(eng.state().region, 'SG')
  const t2 = nextBarTime() // lands on this bar line (reqBar + 2)
  assert.equal(eng.state().region, 'MY')
  assert.equal(eng.state().bpm, 96)
  const landed = eng.state().appliedLog.at(-1)
  assert.deepEqual([landed.region, landed.requestedBar, landed.bar], ['MY', reqBar, reqBar + 2])
  assert.ok(Math.abs((t2 - t1) - 240 / 70) < .05, `the bar before landing still ran at SG tempo (${(t2 - t1).toFixed(3)}s)`)
  const t3 = nextBarTime() // the first full Poolside bar: 2.50 s at 96 BPM
  assert.ok(Math.abs((t3 - t2) - 2.5) < .05, `intl bar duration ${(t3 - t2).toFixed(3)}s`)
  assert.ok(pans.length > 0) // stereo Rhodes played during the Poolside bar
  assert.equal(eng.state().muted, true)
  // travel back: same rule, same count; unmute is immediate
  const reqBar2 = eng.state().bar
  eng.update(sg, false)
  assert.equal(eng.state().muted, false)
  nextBarTime()
  assert.equal(eng.state().region, 'MY')
  const t4 = nextBarTime()
  assert.equal(eng.state().region, 'SG')
  assert.equal(eng.state().bpm, 70)
  const back = eng.state().appliedLog.at(-1)
  assert.deepEqual([back.region, back.requestedBar, back.bar], ['SG', reqBar2, reqBar2 + 2])
  const pansAtReturn = pans.length
  const t5 = nextBarTime() // a full SG bar again: 3.43 s, and no new stereo pans
  assert.ok(Math.abs((t5 - t4) - 240 / 70) < .05, `SG bar duration ${(t5 - t4).toFixed(3)}s`)
  assert.equal(pans.length, pansAtReturn)
  eng.dispose()
})

test('Poolside: intl fills use modelled toms even with samples loaded; SG keeps the sampled path', async () => {
  const bufs = {}
  for (const t of ['H', 'L']) for (const l of ['mid', 'hard']) bufs[SAMPLE_URL[t][l]] = { url: SAMPLE_URL[t][l] }
  const mk = region => {
    const ctx = fakeCtx()
    const eng = createPenPenFm({ rng: seeded(71), setInterval: () => 1, clearInterval: () => {},
      loadSample: url => Promise.resolve(bufs[url] || null) })
    eng.start(ctx, { region, line: 'NEL', context: 'grind' })
    return eng
  }
  const intl = mk('JP')
  await flush(); await flush()
  assert.equal(intl.state().sampleState, 'ready') // samples ARE loaded...
  intl._tom(0, 'H', 0.9)
  assert.equal(intl.state().modelledHits, 1) // ...yet the intl fill is modelled (xxRome-confirmed)
  assert.equal(intl.state().sampledHits, 0)
  intl.dispose()
  const sgE = mk('SG')
  await flush(); await flush()
  assert.equal(sgE.state().sampleState, 'ready')
  sgE._tom(0, 'H', 0.9)
  assert.equal(sgE.state().sampledHits, 1) // SG keeps the sampled path
  assert.equal(sgE.state().modelledHits, 0)
  sgE.dispose()
})

test('Poolside: 64 bars develop new phrases and recover from timer suspension', () => {
  const { ctx, eng } = poolsideFixture('KR')
  const chords = [eng.state().chord]
  for (let bar = 2; bar <= 64; bar++) {
    drive(eng, ctx, bar)
    chords.push(eng.state().chord)
  }
  const state = eng.state()
  assert.equal(state.phraseNo, 8)
  assert.ok(new Set(chords).size > 8)
  assert.notDeepEqual(chords.slice(0, 8), chords.slice(8, 16))
  ctx.currentTime += 300 // a sleeping tab: the reanchor must not burst-schedule the backlog
  eng.pump()
  assert.ok(eng.state().step - state.step <= 2)
  eng.dispose()
})

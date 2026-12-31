// v56.03 — a small offline WebAudio renderer for the volume
// measurement harness (tests/volume-v56.03.test.js). It implements
// just enough of the WebAudio graph the game's SFX recipes use —
// oscillators, gain envelopes, biquad filters, buffer sources and a
// simple dynamics compressor — and renders the destination mix to a
// Float32Array so an effect's loudest-100ms RMS and peak can be
// MEASURED from the real recipe code, in Node, with no browser.
// It is a measurement instrument, not a player: filter coefficients
// are refreshed per 64-sample block from the parameter curve at the
// block start, and the compressor is a simple feed-forward static
// curve. That is well inside the ±15% the harness asserts.

// An AudioParam with a scheduled-event list. valueAt() evaluates the
// curve at one instant; curve() bakes the whole render for speed.
export class RenderParam {
  constructor(value = 0) { this._value = value; this.events = [] }
  get value() { return this._value }
  set value(v) { this._value = v }
  setValueAtTime(v, t) { this.events.push({ k: 'set', v, t }); return this }
  linearRampToValueAtTime(v, t) { this.events.push({ k: 'lin', v, t }); return this }
  exponentialRampToValueAtTime(v, t) { this.events.push({ k: 'exp', v: Math.max(v, 1e-7), t }); return this }
  setTargetAtTime(v, t, tc) { this.events.push({ k: 'tgt', v, t, tc: Math.max(tc, 1e-4) }); return this }
  cancelScheduledValues() { this.events = []; return this }
  valueAt(time, evs = null) {
    evs = evs || [...this.events].sort((a, b) => a.t - b.t)
    let prevT = 0, prevV = this._value // the intrinsic value anchors t=0
    for (const e of evs) {
      if (time < e.t) {
        if (e.k === 'lin' || e.k === 'exp') {
          const span = e.t - prevT
          if (span <= 0) return e.v
          const f = Math.max(0, (time - prevT) / span)
          return e.k === 'lin' ? prevV + (e.v - prevV) * f : prevV * Math.pow(e.v / Math.max(prevV, 1e-7), f)
        }
        return prevV
      }
      if (e.k === 'tgt') return e.v + (prevV - e.v) * Math.exp(-(time - e.t) / e.tc)
      prevV = e.v; prevT = e.t
    }
    return prevV
  }
  curve(n, sr) {
    // Event times snap to the sample grid: a recipe schedules its
    // envelope events and its source start/stop from the same double,
    // and a real context applies both on the same sample — without
    // the snap, float dust (0.05 + 0.17 = 0.22000000000000003) leaves
    // a one-sample hole between an oscillator's first sample and its
    // gain envelope's first event.
    const evs = this.events.map(e => ({ ...e, t: Math.round(e.t * sr) / sr })).sort((a, b) => a.t - b.t)
    const out = new Float32Array(n)
    for (let i = 0; i < n; i++) out[i] = this.valueAt(i / sr, evs)
    return out
  }
}

class RNode {
  constructor(ctx) { this.ctx = ctx; this.inputs = []; this._cache = null }
  connect(dest) { if (dest && dest.inputs) dest.inputs.push(this); return dest }
  disconnect() {}
  render(n) {
    if (this._cache) return this._cache
    const mix = new Float32Array(n)
    for (const inp of this.inputs) {
      const b = inp.render(n)
      for (let i = 0; i < n; i++) mix[i] += b[i]
    }
    const out = this.process(mix, n)
    this._cache = out
    return out
  }
  process(x) { return x }
}

// Chromium's basic oscillator types are PeriodicWaves: band-limited
// Fourier series, normalised so the period peak is 1. For sawtooth
// and square the truncated series overshoots (Gibbs, -> ~1.179), so
// the browser's waveform is the naive one scaled by 1/peak — at
// 211 Hz that is a ~0.85 RMS factor, far outside measurement
// tolerance, so the renderer reproduces it: per block, K = the
// harmonic count under Nyquist at the block's frequency, and the
// scale is 1/(series peak at K). Sine and triangle need no factor
// (their series peaks are 1; verified sample-exact vs Chromium).
const _gibbsCache = new Map()
function gibbsScale(type, freq, sr) {
  const K = Math.max(1, Math.min(2048, Math.floor((sr * 0.5) / Math.max(freq, 1))))
  const key = type + ':' + K
  let s = _gibbsCache.get(key)
  if (s !== undefined) return s
  // Series peak over the half-period u in (0, pi): a coarse pass
  // plus a dense pass zoomed into the last stretch before the
  // discontinuity at u = pi, where the Gibbs overshoot sits (its
  // width is ~pi/K — a uniform grid alone underestimates it).
  const series = u => {
    let v = 0
    if (type === 'sawtooth') { for (let k = 1; k <= K; k++) v += Math.sin(k * u) / k * (k % 2 ? 1 : -1); return v * 2 / Math.PI }
    for (let k = 1; k <= K; k += 2) v += Math.sin(k * u) / k
    return v * 4 / Math.PI
  }
  let peak = 0
  for (let j = 1; j < 512; j++) peak = Math.max(peak, Math.abs(series(j / 512 * Math.PI)))
  const zoom = Math.min(Math.PI, 8 * Math.PI / K)
  for (let j = 0; j < 512; j++) peak = Math.max(peak, Math.abs(series(Math.PI - zoom + j / 512 * zoom)))
  if (type === 'square') for (let j = 1; j < 512; j++) peak = Math.max(peak, Math.abs(series(j / 512 * zoom))) // square overshoots at u -> 0 too
  s = peak > 1 ? 1 / peak : 1
  _gibbsCache.set(key, s)
  return s
}

class ROsc extends RNode {
  constructor(ctx) { super(ctx); this.type = 'sine'; this.frequency = new RenderParam(440); this.detune = new RenderParam(0); this.frequency._intrinsic = 440; this.detune._intrinsic = 0; this._start = 0; this._stop = Infinity }
  start(t = 0) { this._start = t }
  stop(t = 0) { this._stop = t }
  process(_, n) {
    const sr = this.ctx.sampleRate, out = new Float32Array(n)
    const f = this.frequency.curve(n, sr), d = this.detune.curve(n, sr)
    const BLK = 256, harsh = this.type === 'sawtooth' || this.type === 'square'
    let phase = 0, gs = 1
    const s0 = Math.round(this._start * sr), s1 = Math.min(n, Math.ceil(this._stop * sr))
    for (let i = 0; i < n; i++) {
      const freq = f[i] * Math.pow(2, d[i] / 1200)
      phase += 2 * Math.PI * freq / sr
      if (harsh && i % BLK === 0) gs = gibbsScale(this.type, freq, sr)
      if (i < s0 || i >= s1) continue
      const p = phase / (2 * Math.PI) % 1
      let v = this.type === 'square' ? (p < 0.5 ? 1 : -1)
        : this.type === 'sawtooth' ? 2 * p - 1
        : this.type === 'triangle' ? (p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4)
        : Math.sin(phase)
      out[i] = harsh ? v * gs : v
    }
    return out
  }
}

class RGain extends RNode {
  constructor(ctx) { super(ctx); this.gain = new RenderParam(1); this.gain._intrinsic = 1 }
  process(x, n) {
    const c = this.gain.curve(n, this.ctx.sampleRate)
    const out = new Float32Array(n)
    for (let i = 0; i < n; i++) out[i] = x[i] * c[i]
    return out
  }
}

function biquadCoeffs(type, freq, q, gainDb, sr) {
  const A = Math.pow(10, gainDb / 40), w = 2 * Math.PI * Math.min(freq, sr * 0.49) / sr
  const cos = Math.cos(w), sin = Math.sin(w), alpha = sin / (2 * Math.max(q, 1e-4))
  let b0, b1, b2, a0, a1, a2
  if (type === 'lowpass') { b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = b0; a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha }
  else if (type === 'highpass') { b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = b0; a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha }
  else if (type === 'bandpass') { b0 = alpha; b1 = 0; b2 = -alpha; a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha }
  else if (type === 'lowshelf') {
    const s = 2 * Math.sqrt(A) * alpha
    b0 = A * ((A + 1) - (A - 1) * cos + s); b1 = 2 * A * ((A - 1) - (A + 1) * cos); b2 = A * ((A + 1) - (A - 1) * cos - s)
    a0 = (A + 1) + (A - 1) * cos + s; a1 = -2 * ((A - 1) + (A + 1) * cos); a2 = (A + 1) + (A - 1) * cos - s
  } else if (type === 'highshelf') {
    const s = 2 * Math.sqrt(A) * alpha
    b0 = A * ((A + 1) + (A - 1) * cos + s); b1 = -2 * A * ((A - 1) + (A + 1) * cos); b2 = A * ((A + 1) - (A - 1) * cos - s)
    a0 = (A + 1) - (A - 1) * cos + s; a1 = 2 * ((A - 1) - (A + 1) * cos); a2 = (A + 1) - (A - 1) * cos - s
  } else { b0 = 1; b1 = 0; b2 = 0; a0 = 1; a1 = 0; a2 = 0 } // allpass/peaking unused by the recipes: passthrough
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]
}

class RBiquad extends RNode {
  constructor(ctx) {
    super(ctx); this.type = 'lowpass'
    this.frequency = new RenderParam(350); this.frequency._intrinsic = 350
    this.Q = new RenderParam(1); this.Q._intrinsic = 1
    this.gain = new RenderParam(0); this.gain._intrinsic = 0
    this.detune = new RenderParam(0); this.detune._intrinsic = 0
  }
  process(x, n) {
    const sr = this.ctx.sampleRate, out = new Float32Array(n), BLOCK = 64
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0
    for (let b = 0; b < n; b += BLOCK) {
      const t = b / sr
      const [b0, b1, b2, a1, a2] = biquadCoeffs(this.type, this.frequency.valueAt(t), this.Q.valueAt(t), this.gain.valueAt(t), sr)
      const end = Math.min(n, b + BLOCK)
      for (let i = b; i < end; i++) {
        const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2 = x1; x1 = x[i]; y2 = y1; y1 = y; out[i] = y
      }
    }
    return out
  }
}

class RBufferSource extends RNode {
  constructor(ctx) { super(ctx); this.buffer = null; this.playbackRate = new RenderParam(1); this.playbackRate._intrinsic = 1; this.loop = false; this._start = 0; this._stop = Infinity }
  start(t = 0) { this._start = t }
  stop(t = 0) { this._stop = t }
  process(_, n) {
    const sr = this.ctx.sampleRate, out = new Float32Array(n)
    if (!this.buffer) return out
    const data = this.buffer.getChannelData(0), rate = this.playbackRate.value || 1
    const s0 = Math.round(this._start * sr), s1 = Math.min(n, Math.ceil(this._stop * sr))
    for (let i = s0; i < s1; i++) {
      const pos = (i - s0) * rate
      const j = Math.floor(pos)
      if (j >= data.length) break
      const fr = pos - j
      out[i] = data[j] * (1 - fr) + (j + 1 < data.length ? data[j + 1] : 0) * fr
    }
    return out
  }
}

class RCompressor extends RNode {
  constructor(ctx) {
    super(ctx)
    this.threshold = new RenderParam(-24); this.threshold._intrinsic = -24
    this.knee = new RenderParam(30); this.knee._intrinsic = 30
    this.ratio = new RenderParam(12); this.ratio._intrinsic = 12
    this.attack = new RenderParam(0.003); this.attack._intrinsic = 0.003
    this.release = new RenderParam(0.25); this.release._intrinsic = 0.25
  }
  process(x, n) {
    const sr = this.ctx.sampleRate, out = new Float32Array(n)
    const th = this.threshold.value, knee = this.knee.value, ratio = this.ratio.value
    const atk = Math.exp(-1 / (Math.max(this.attack.value, 1e-4) * sr)), rel = Math.exp(-1 / (Math.max(this.release.value, 1e-4) * sr))
    let env = 0
    for (let i = 0; i < n; i++) {
      const a = Math.abs(x[i])
      env = a > env ? atk * env + (1 - atk) * a : rel * env + (1 - rel) * a
      const db = 20 * Math.log10(Math.max(env, 1e-7))
      let over = db - th
      let gr = 0
      if (over > knee / 2) gr = (1 - 1 / ratio) * (over - knee / 2)
      else if (over > -knee / 2) gr = (1 - 1 / ratio) * Math.pow(over + knee / 2, 2) / (2 * knee)
      out[i] = x[i] * Math.pow(10, -gr / 20)
    }
    return out
  }
}

export class OfflineRenderer {
  constructor({ sampleRate = 48000 } = {}) {
    this.sampleRate = sampleRate
    this.currentTime = 0
    this.state = 'running'
    this.destination = new RNode(this)
  }
  createOscillator() { return new ROsc(this) }
  createGain() { return new RGain(this) }
  createBiquadFilter() { return new RBiquad(this) }
  createBufferSource() { return new RBufferSource(this) }
  createDynamicsCompressor() { return new RCompressor(this) }
  createConvolver() { const n = new RNode(this); n.buffer = null; return n }
  createBuffer(channels, length, sampleRate) {
    const data = Array.from({ length: channels }, () => new Float32Array(length))
    return { numberOfChannels: channels, length, sampleRate, duration: length / sampleRate, getChannelData: c => data[c] }
  }
  render(seconds) {
    const n = Math.ceil(seconds * this.sampleRate)
    return this.destination.render(n)
  }
}

// Loudest 100 ms window RMS + absolute peak of a rendered buffer.
export function measure(buf, sampleRate = 48000) {
  const win = Math.round(0.1 * sampleRate)
  let peak = 0, best = 0, run = 0
  const sq = new Float64Array(buf.length)
  for (let i = 0; i < buf.length; i++) { const a = Math.abs(buf[i]); if (a > peak) peak = a; sq[i] = buf[i] * buf[i] }
  for (let i = 0; i < buf.length; i++) {
    run += sq[i]
    if (i >= win) run -= sq[i - win]
    if (i >= win - 1) { const rms = Math.sqrt(Math.max(0, run) / win); if (rms > best) best = rms }
  }
  return { rms100: best, peak }
}

// mulberry32 — deterministic seeds so noise-based recipes render
// reproducibly; the harness takes the median of 3 seeds.
export function seeded(seed = 1234) {
  let a = seed >>> 0
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}
export const median = xs => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]

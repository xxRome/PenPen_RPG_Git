// v55.07: Performance mode (pause menu → Settings & progress: Auto / On /
// Off, default Auto, persisted like Sound). Rendering-side only — it never
// touches HUD design, fonts, menu glass, damage or timing numbers.
//
// Device split (PERF.md): phones and tablets are distinct cases, and a
// non-touch desktop is a hard invariant — every lever below is inert on
// desktop in ALL modes, so desktop rendering stays pixel-identical.
//
//   Off  — exactly the pre-v55.07 behaviour (DPR cap 2, scale 1.0, full
//          particle caps, terrain strip factor 1.5, map cache 3).
//   On   — the full Performance set immediately: render scale stepped to
//          the ladder floor (x0.7) and tablets additionally capped at
//          DPR 1.5; particle caps (Ah Nine 1200->600, flashes 384->192,
//          motes 68->24); terrain strip factor 1.0; map cache 2 with
//          idle-time neighbour preload.
//   Auto — adaptive, generalising the Pengy EMA pattern
//          (pengy-skills.js frame()): an EMA of frame time steps the
//          render scale 1.0 -> 0.85 -> 0.7 (EMA > 21ms sustained 2s,
//          hysteresis >= 5s between steps), steps back up with headroom
//          (EMA < 13.5ms sustained 10s), and only once the scale steps
//          are exhausted do the particle caps / strip factor / map
//          cache levers engage.
const KEY = 'penpen.starfall.v1.perf'
const MODES = ['auto', 'on', 'off']
const SCALES = [1, .85, .7]
let mode = 'auto'
try {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null
  if (MODES.includes(saved)) mode = saved
} catch {}
let version = 0 // bumped on any state change; the renderer polls it
let step = 0, capsOn = false, ema = 0, slowMs = 0, fastMs = 0
let warmUntil = 3000, lastStepAt = 0 // ignore the first ~3s (decode/prerender warm-up)
const nowMs = () => typeof performance !== 'undefined' ? performance.now() : 0
function touchDevice() {
  try {
    return (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches) ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)
  } catch { return false }
}
export function isTabletViewport(w, h) { return touchDevice() && Math.min(w, h) >= 741 }
export function perfMode() { return mode }
export function setPerfMode(next) {
  if (!MODES.includes(next) || next === mode) { if (MODES.includes(next)) mode = next; return }
  mode = next
  try { localStorage.setItem(KEY, next) } catch {}
  step = 0; capsOn = false; ema = 0; slowMs = 0; fastMs = 0
  warmUntil = nowMs() + 3000; lastStepAt = 0
  version++
}
// Feed one rendered frame's cost (ms) — Auto adaptation only. Called from
// the app tick while gameplay is actually rendering.
export function perfFrame(ms) {
  if (mode !== 'auto' || !touchDevice()) return
  const t = nowMs()
  if (t < warmUntil) return
  const sample = Math.min(Math.max(ms, 0), 100)
  ema = ema ? ema * .92 + sample * .08 : sample
  if (ema > 21) {
    slowMs += ms; fastMs = 0
    if (slowMs >= 2000 && t - lastStepAt >= 5000) {
      if (step < SCALES.length - 1) { step++; lastStepAt = t; slowMs = 0; version++ }
      else if (!capsOn) { capsOn = true; lastStepAt = t; slowMs = 0; version++ }
    }
  } else if (ema < 13.5) {
    fastMs += ms; slowMs = 0
    if (fastMs >= 10000 && t - lastStepAt >= 5000) {
      if (capsOn) { capsOn = false; lastStepAt = t; fastMs = 0; version++ }
      else if (step > 0) { step--; lastStepAt = t; fastMs = 0; version++ }
    }
  } else { slowMs = 0; fastMs = 0 }
}
export function perfCapsActive() {
  return touchDevice() && (mode === 'on' || (mode === 'auto' && capsOn))
}
// Render-scale decision for a canvas of the given CSS size.
export function perfRender(w, h) {
  if (!touchDevice() || mode === 'off') return { dprCap: 2, scaleMul: 1, key: 'base' }
  if (mode === 'on') return { dprCap: isTabletViewport(w, h) ? 1.5 : 2, scaleMul: .7, key: 'on' }
  return { dprCap: 2, scaleMul: SCALES[step], key: 'auto' + step }
}
export function perfSnapshot() {
  const caps = perfCapsActive()
  return {
    mode, step, capsOn, caps, version,
    stripCap: caps ? 1 : 1.5,
    particles: caps ? 600 : 1200,
    flashes: caps ? 192 : 384,
    motes: caps ? 24 : 68,
    mapLimit: caps ? 2 : 3,
    idlePreload: caps,
  }
}
if (typeof globalThis !== 'undefined') globalThis.__perf = { perfMode, setPerfMode, perfSnapshot, perfRender }

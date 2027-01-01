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
//          the ladder floor and tablets additionally capped at DPR 1.5;
//          particle caps (Ah Nine 1200->600, flashes 384->192,
//          motes 68->24); terrain strip factor 1.0; map cache 2 with
//          idle-time neighbour preload.
//   Auto — adaptive, generalising the Pengy EMA pattern
//          (pengy-skills.js frame()): an EMA of frame time steps the
//          render scale down the ladder (EMA > 21ms sustained 2s,
//          hysteresis >= 5s between steps), steps back up with headroom
//          (EMA < 13.5ms sustained 10s), and only once the scale steps
//          are exhausted do the particle caps / strip factor / map
//          cache levers engage.
//
// v56.31 (iPad pack): two ladder changes. (1) Auto on a tablet viewport
// starts at DPR cap 1.5 from frame 1, like On — the iPad canvas drops
// 3.87 -> 2.18 Mpx before any stepping; phones keep cap 2 in Auto.
// (2) The ladder gains a final 0.55 step (1 / .85 / .7 / .55), engaged
// under the same Auto rules after .7 and BEFORE the caps levers — so
// On, defined as the ladder floor, now bottoms at 0.55 too. On a
// tablet the worst case is 1.5 x .55 ~= 0.83 effective DPR. Desktop
// and Off are untouched: Off is still exactly the pre-v55.07 behaviour.
//
// v56.35 (xxRome ruling, iPad performance chat): On mode additionally
// drops the two scale-independent costs the ladder cannot reach —
// (a) HUD backdrop blur: while On is active on a touch device, perf.js
// carries a `perf-on` class on <html> and style.css keys a
// backdrop-filter:none override off it for the gameplay HUD only
// (menu/dialog glass keeps the v7 blur — it lives outside #hud);
// (b) physics: the app tick steps the simulation once per frame at
// the frame's real dt instead of Math.ceil(dt*120) substeps
// (PERF.md Lever 8, approved with its dummy/movement/combo check).
// Both are strictly On-only: Auto and Off keep blur and 120 Hz
// exactly as before, and desktop stays inert in every mode.
const KEY = 'penpen.starfall.v1.perf'
const MODES = ['auto', 'on', 'off']
const SCALES = [1, .85, .7, .55]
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
// v56.35: the On-mode gate both new levers key off — touch device AND
// mode exactly 'on' (Auto never qualifies, desktop never qualifies).
export function perfOnActive() { return touchDevice() && mode === 'on' }
// v56.35: carry the On state into the DOM so style.css can drop the
// gameplay HUD's backdrop-filter under On (and only under On). The
// class lives on <html>; the CSS override is scoped to #hud (+ the
// #mapLoading veil), so dialog/menu glass is structurally out of
// reach. Guarded: node harnesses have no document.
function syncPerfDom() {
  try {
    if (typeof document === 'undefined' || !document.documentElement) return
    document.documentElement.classList.toggle('perf-on', perfOnActive())
  } catch {}
}
export function setPerfMode(next) {
  if (!MODES.includes(next) || next === mode) { if (MODES.includes(next)) mode = next; return }
  mode = next
  try { localStorage.setItem(KEY, next) } catch {}
  step = 0; capsOn = false; ema = 0; slowMs = 0; fastMs = 0
  warmUntil = nowMs() + 3000; lastStepAt = 0
  version++
  syncPerfDom()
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
  if (mode === 'on') return { dprCap: isTabletViewport(w, h) ? 1.5 : 2, scaleMul: SCALES[SCALES.length - 1], key: 'on' }
  // v56.31: Auto tablets start at the 1.5 cap from frame 1 (phones keep 2).
  return { dprCap: isTabletViewport(w, h) ? 1.5 : 2, scaleMul: SCALES[step], key: 'auto' + step }
}
export function perfSnapshot() {
  const caps = perfCapsActive()
  const on = perfOnActive()
  return {
    mode, step, capsOn, caps, version,
    stripCap: caps ? 1 : 1.5,
    particles: caps ? 600 : 1200,
    flashes: caps ? 192 : 384,
    motes: caps ? 24 : 68,
    mapLimit: caps ? 2 : 3,
    idlePreload: caps,
    // v56.35 On-only levers (see header): HUD backdrop blur and the
    // simulation step rate the app tick uses.
    hudBlur: !on,
    physicsHz: on ? 60 : 120,
  }
}
syncPerfDom() // apply a persisted 'on' from frame 1, before first paint settles
if (typeof globalThis !== 'undefined') globalThis.__perf = { perfMode, setPerfMode, perfSnapshot, perfRender, perfOnActive }

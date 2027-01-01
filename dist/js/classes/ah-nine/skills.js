// Ah Nine (hero 9) bespoke skill controller — Psychic Daggers, Blade of
// Discipline, Railgun, Gravity Flux, Phase Amplification, Shakebubu,
// Satellite Crash, Wormhole.
// v55.01 (xxRome, via the Ah Nine Skills chat implementation pack): the
// full preview kit lands — Z trapezoid + weapon ladders + step-4 carrot
// pen + Psychic Mark, X sine-braid stream + weapon-envelope hitbox +
// convergence finales, V spacecraft fleet with staggered visual-only
// fire, B convergence + holo-dome + caster levitation, S renamed
// Shakebubu with the orbiting family, D gravity gather + huge tumbling
// satellite + staged booms + Tier VII echo, C Tier VII blink chain.
// Design notes:
// - ALL numbers come from ./skill-numbers.js via spell()/skillModule().
// - No hit-stop anywhere. No screen shake. No Bits/resource mechanic.
// - Delivery honesty: displayed lines = delivered lines; one cast pays
//   each eligible mob its full lines exactly once (cast-shared paid
//   sets), at any distance in range and in both facings. Gravity Flux
//   converts its lines to the single slam tick; D pays only on impact;
//   V's fleet and D's echo are VISUAL ONLY and pay zero, always.
// - Rear reach for her forward skills is 53.1px from centre (her narrow
//   chibi body), NOT the game-wide 135 — pack §3.1.
// - The static starburst (fx-hit-burst) is retired from ALL her hit
//   duty: every hit read is a dynamic per-skill system (§1.9).
import {spell, unlock, rank} from '../../progression/progression.js'
import {skillModule, stageRow} from '../../skill-numbers/index.js'
import {mobility} from '../../progression/classes.js'
import {contact} from '../../combat/skill-effects.js'
import {clamp} from '../../core/data.js'
import {hitY} from '../../world/plane.js'
import {perfSnapshot} from '../../core/perf.js'
import {COMBO_RESET_SECONDS} from '../../progression/tiers.js'

import {VIO, VIO2, CY, DEEP, GOLD, easeOut, easeIn, smooth, TAU, panelTop, CRASH_PANEL,
  REAR, FXT, HSZ, ZHALF, zTrap, inTrap, vTrap, inVTrap, ZTURN, zPenTurn, ZAURA, XAURA, ZSPARK, XSPARK,
  PROJ, XSZ, escortTypes, clusterTypes, zOrigins, zSlotFor, zColumn,
  coneHH, XSPD, XINT, XJIT, XWAVES, xStrands,
  domeHeightAt, domeGeom, DOMEA, boomStage, sboomStage, boomLayers, sboomLayers, FB3Y, xfinScale,
  XFIN_HW, XFIN_HH, XTIP_BOOST,
  FAMSTAGE, famRoster, famPos, MARKDUR} from './effects.js'

let bodyImg = null
if (typeof Image !== 'undefined') {
  bodyImg = new Image()
  bodyImg.src = new URL('./assets/ah-nine-body.webp', import.meta.url).href
}

// Sprite art (v55.01): every effect renders from its sprite asset —
// the §2 inventory in dist/assets/skills/ah-nine/. Weapons are the
// real-weapon lineup; family bodies are the repo's own p0-p3 sprites
// loaded as plain images (never routed through player-model paths).
const FX = {}
if (typeof Image !== 'undefined') {
  // Literal asset URLs (the asset-accounting test regex-scans this file
  // for assets/skills/ah-nine/*.webp references — keep them literal).
  const load = (key, url) => { const im = new Image(); im.src = url.href; FX[key] = im }
  load('dagger', new URL('../../../assets/skills/ah-nine/fx-wep-dagger.webp', import.meta.url))
  load('knife', new URL('../../../assets/skills/ah-nine/fx-wep-throwknife.webp', import.meta.url))
  load('kunai', new URL('../../../assets/skills/ah-nine/fx-wep-kunai.webp', import.meta.url))
  load('shuriken', new URL('../../../assets/skills/ah-nine/fx-wep-shuriken.webp', import.meta.url))
  load('scalpel', new URL('../../../assets/skills/ah-nine/fx-wep-scalpel.webp', import.meta.url))
  load('spike', new URL('../../../assets/skills/ah-nine/fx-wep-spike.webp', import.meta.url))
  load('sai', new URL('../../../assets/skills/ah-nine/fx-wep-sai.webp', import.meta.url))
  load('chakram', new URL('../../../assets/skills/ah-nine/fx-wep-chakram.webp', import.meta.url))
  load('pen', new URL('../../../assets/skills/ah-nine/fx-carrot-pen.webp', import.meta.url))
  load('slash', new URL('../../../assets/skills/ah-nine/fx-slash-arc.webp', import.meta.url))
  load('beam', new URL('../../../assets/skills/ah-nine/fx-railgun-beam.webp', import.meta.url))
  load('aura', new URL('../../../assets/skills/ah-nine/fx-phase-aura.webp', import.meta.url))
  load('sat', new URL('../../../assets/skills/ah-nine/fx-satellite.webp', import.meta.url))
  load('worm', new URL('../../../assets/skills/ah-nine/fx-wormhole.webp', import.meta.url))
  load('craftwar', new URL('../../../assets/skills/ah-nine/fx-craft-warship.webp', import.meta.url))
  load('craftgun', new URL('../../../assets/skills/ah-nine/fx-craft-gunship.webp', import.meta.url))
  load('craftfig', new URL('../../../assets/skills/ah-nine/fx-craft-fighter.webp', import.meta.url))
  load('beamtex', new URL('../../../assets/skills/ah-nine/fx-beamtex.webp', import.meta.url))
  load('beamhot', new URL('../../../assets/skills/ah-nine/fx-beamhot.webp', import.meta.url))
  load('missile', new URL('../../../assets/skills/ah-nine/fx-missiletrail.webp', import.meta.url))
  load('smoketex', new URL('../../../assets/skills/ah-nine/fx-smoketrail.webp', import.meta.url))
  load('blast', new URL('../../../assets/skills/ah-nine/fx-cannonblast.webp', import.meta.url))
  load('laserstart', new URL('../../../assets/skills/ah-nine/fx-laserstart.webp', import.meta.url))
  load('laserhit', new URL('../../../assets/skills/ah-nine/fx-laserhit.webp', import.meta.url))
  load('dome25d', new URL('../../../assets/skills/ah-nine/fx-dome25d.webp', import.meta.url))
  load('hexshock', new URL('../../../assets/skills/ah-nine/fx-hexshock.webp', import.meta.url))
  load('uiring', new URL('../../../assets/skills/ah-nine/fx-uiring.webp', import.meta.url))
  load('holoshards', new URL('../../../assets/skills/ah-nine/fx-holoshards.webp', import.meta.url))
  load('tractor', new URL('../../../assets/skills/ah-nine/fx-tractor.webp', import.meta.url))
  load('scansweep', new URL('../../../assets/skills/ah-nine/fx-scansweep.webp', import.meta.url))
  load('discBase', new URL('../../../assets/skills/ah-nine/fx-disc-base.webp', import.meta.url))
  load('discRing1', new URL('../../../assets/skills/ah-nine/fx-disc-ring1.webp', import.meta.url))
  load('discRing2', new URL('../../../assets/skills/ah-nine/fx-disc-ring2.webp', import.meta.url))
  load('cone', new URL('../../../assets/skills/ah-nine/fx-cone.webp', import.meta.url))
  load('fireball3a', new URL('../../../assets/skills/ah-nine/fx-fireball3a.webp', import.meta.url))
  load('fireball3b', new URL('../../../assets/skills/ah-nine/fx-fireball3b.webp', import.meta.url))
  load('fireball3core', new URL('../../../assets/skills/ah-nine/fx-fireball3core.webp', import.meta.url))
  load('fireball3shell', new URL('../../../assets/skills/ah-nine/fx-fireball3shell.webp', import.meta.url))
  load('smokecloud', new URL('../../../assets/skills/ah-nine/fx-smokecloud.webp', import.meta.url))
  load('fireball', new URL('../../../assets/skills/ah-nine/fx-fireball.webp', import.meta.url))
  load('space', new URL('../../../assets/skills/ah-nine/fx-d-backdrop-orbital.webp', import.meta.url))
  load('xburst2', new URL('../../../assets/skills/ah-nine/fx-xburst2.webp', import.meta.url))
  load('xaura', new URL('../../../assets/skills/ah-nine/fx-xauraburst.webp', import.meta.url))
  load('xsparkpop', new URL('../../../assets/skills/ah-nine/fx-xsparkburst.webp', import.meta.url))
  load('xsparkcone', new URL('../../../assets/skills/ah-nine/fx-xsparkcone.webp', import.meta.url))
  load('mainhit', new URL('../../../assets/skills/ah-nine/fx-mainhit.webp', import.meta.url))
  load('trail', new URL('../../../assets/skills/ah-nine/fx-trail-streak.webp', import.meta.url))
  load('frag0', new URL('../../../assets/skills/ah-nine/fx-frag-rock.webp', import.meta.url))
  load('frag1', new URL('../../../assets/skills/ah-nine/fx-frag-metal.webp', import.meta.url))
  load('frag2', new URL('../../../assets/skills/ah-nine/fx-frag-glass.webp', import.meta.url))
  load('frag3', new URL('../../../assets/skills/ah-nine/fx-frag-crystal.webp', import.meta.url))
  load('frag4', new URL('../../../assets/skills/ah-nine/fx-frag-plate.webp', import.meta.url))
  const body = (key, file) => { const im = new Image(); im.src = new URL('../../../assets/characters/bodies/' + file, import.meta.url).href; FX[key] = im }
  body('famAh', 'p0.webp'); body('famPa', 'p1.webp'); body('famKu', 'p2.webp'); body('famSc', 'p3.webp')
  const banana = new Image(); banana.src = new URL('../../../assets/skills/ahpen/sacred-banana.png', import.meta.url).href; FX.banana = banana
}
const imgReady = im => !!(im && im.complete && im.naturalWidth)
const aspK = key => { const im = FX[key]; return im && im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1 }
// Tinted ghost-afterimage caches (violet for Z, blue for aura ghosts,
// gold for X aura ghosts), built lazily off the weapon sprites.
const GHOSTC = {}
function ghostImg(key, tint) {
  const ck = key + '|' + tint
  if (GHOSTC[ck]) return GHOSTC[ck]
  const im = FX[key]
  if (!im || !im.naturalWidth || typeof document === 'undefined') return null
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight
  const g2 = c.getContext('2d'); g2.drawImage(im, 0, 0)
  g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = tint; g2.fillRect(0, 0, c.width, c.height)
  GHOSTC[ck] = c; return c
}
// Soft dust puff sprite (radial gradient), one per colour.
const PUFFC = {}
function puffFor(col) {
  if (PUFFC[col]) return PUFFC[col]
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g2 = c.getContext('2d')
  const gr = g2.createRadialGradient(32, 32, 2, 32, 32, 31)
  gr.addColorStop(0, 'rgba(' + col + ',.85)'); gr.addColorStop(.55, 'rgba(' + col + ',.36)'); gr.addColorStop(1, 'rgba(' + col + ',0)')
  g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64); PUFFC[col] = c; return c
}
const FRAGSETS = {crystalglass: [3, 2, 3, 2], rockmetal: [0, 1, 4, 0], mix: [0, 1, 2, 3, 4], crystal: [3], glass: [2]}
const SHARDRECTS = [[0, 0, .506, .496], [.570, 0, .430, .484], [.515, .504, .397, .496], [0, .540, .420, .435], [0, .383, .213, .254], [.666, .358, .334, .254], [.350, 0, .287, .375], [.281, .297, .424, .375]]
const TRACC = [.083, .249, .418, .584, .751, .918]
// v55.02 (Z audit Z-1): Z WEAPON SPRITE lengths are the preview's
// tier-independent flight sizes (104 base / 118 step 3 / 92 step-4
// escorts) x PROJ.len. v55.01 scaled them by 64 x PROJ.len x hsz() —
// the HIT-EFFECT size ladder — shrinking a Tier II dagger to 46px (44%).
const WLEN = (t, step) => (step === 3 ? 118 : step === 4 ? 92 : 104) * (PROJ[t]?.len ?? 1)
const XLEN = t => 56 * (XSZ[t] ?? 1)
const CRAFTS = ['warship', 'gunship', 'fighter']
const CRAFTIMG = {warship: () => FX.craftwar, gunship: () => FX.craftgun, fighter: () => FX.craftfig}
const CRAFTMUZ = {warship: {x: .992, y: .115}, gunship: {x: .992, y: .725}, fighter: {x: .992, y: 0}}

export function ahNineController(g) {
  const s = g.s, p = g.player
  let busyUntil = 0, chainStage = 0, chainUntil = 0, wantChain = false, zLastCall = -Infinity
  let zform = null, projs = [], pens = [], waves = [], beams = [], minis = [], bolts = []
  let particles = [], flashes = [], rings = [], slashes = [], portals = [], decals = [], scorch = [], fissures = []
  let scars = [], shards = [], hexshocks = [], smears = [], afters = [], blasts = [], lstart = [], lhit = []
  let mhits = [], booms = [], sbooms = [], xfin = []
  let grav = null, crash = null, satTimer = 0, satT = 0, zapShooter = 0, satKick = -9, prevSat = false
  let cChain = null, fxRecords = [], castSeq = 0
  // v55.02: phaseT is controller-local, NEVER on the save object. It is a
  // session-clock (g.time) timestamp for a transient .5s visual; v55.01
  // persisted it via s.phaseT, so a reloaded save compared a stale session
  // time against the new session's clock and produced a negative arc
  // radius that crashed boot permanently (radius 20 + 90*u, u unbounded
  // below). restore() also strips any legacy s.phaseT from old saves.
  let phaseT = -Infinity
  delete s.phaseT
  const now = () => g.time
  const tier = () => [10, 20, 50, 80, 100, 150].filter(b => s.level >= b).length + 1
  const fxT = () => FXT[tier()] || FXT[7]
  const hsz = () => HSZ[tier()]
  const cy = m => m.y - m.w * .46
  const newCtx = () => ({cast: g.beginDamageCast(), scale: g.multiplier, stats: {...g.attackStats}})
  const recordFx = rec => fxRecords.push({t: 0, ...rec})
  const later = (delay, fn) => g.events.push({at: now() + delay, fn})
  const fxFor = (slot, lines) => ({id: 9, rank: rank(s, slot), action: slot, basic: slot === 6,
    lines, tier: tier(), x: p.x, y: p.y - 40, dir: p.dir, combo: 0, start: now()})

  // ---- particle pool (cap 1200, preview parity; oldest recycled) ----
  // v55.07: in Performance mode the cap is 600 (perf.js). Recycling at the
  // cap overwrites the oldest slot via a ring cursor instead of the O(n)
  // Array.shift() the pool used before; the per-frame life filter still
  // compacts the array, and the cursor simply keeps rotating through the
  // oldest positions.
  let pCursor = 0
  function spawn(pt) {
    const cap = perfSnapshot().particles
    const o = {life: 0, max: .5, vx: 0, vy: 0, size: 3, col: VIO, rot: 0, vr: 0, grav: 0, ...pt}
    if (particles.length < cap) particles.push(o)
    else { particles[pCursor % cap] = o; pCursor++ }
  }
  function sparks(x, y, n, col, spd = 160, up = -40) {
    n = Math.max(1, Math.round(n * fxT().sparks))
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * spd
      spawn({kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + up, col, size: 2 + Math.random() * 3, max: .3 + Math.random() * .3}) }
  }
  let lastDirSpark = null
  function dirSparks(x, y, heading, n, col, spd = 190) {
    spd *= hsz(); let mx = 0, my = 0, cnt = 0
    for (let i = 0; i < n; i++) { const fwd = i % 4 !== 3, a = heading + (fwd ? (Math.random() - .5) * 1.0 : (Math.random() - .5) * 1.2 + Math.PI),
        v = (fwd ? .55 + Math.random() * .75 : .25 + Math.random() * .35) * spd
      const vx = Math.cos(a) * v, vy = Math.sin(a) * v
      spawn({kind: 'spark', x, y, vx, vy, col, size: 2 + Math.random() * 2.6, max: .3 + Math.random() * .25})
      if (fwd) { mx += vx; my += vy; cnt++ } }
    if (cnt) lastDirSpark = {ang: heading, mx: mx / cnt, my: my / cnt}
  }
  function frags(x, y, n, set, big) {
    const pool = FRAGSETS[set] || FRAGSETS.mix; n = Math.max(1, Math.round(n * fxT().sparks))
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 150
      spawn({kind: 'frag', frag: pool[i % pool.length], x, y, vx: Math.cos(a) * v + p.dir * 14, vy: Math.sin(a) * v - 40,
        rot: Math.random() * TAU, vr: (Math.random() - .5) * 11, size: big ? 9 + Math.random() * 9 : 5 + Math.random() * 8,
        flip: Math.random() < .5, max: big ? 1 + Math.random() * .5 : .55 + Math.random() * .35, ground: y, grav: 560, settled: 0}) }
  }
  function dust(x, y, n, spread = 60) {
    n = Math.max(1, Math.round(n * fxT().p))
    for (let i = 0; i < n; i++) spawn({kind: 'dust', x: x + (Math.random() - .5) * spread, y: y - Math.random() * 5,
      vx: (Math.random() - .5) * 80, vy: -10 - Math.random() * 28, col: '196,178,152', size: 13 + Math.random() * 22, max: .6 + Math.random() * .6})
  }
  function debris(x, y, ground, n, all) {
    n = Math.max(2, Math.round(n * fxT().p)); const pool = FRAGSETS.mix
    for (let i = 0; i < n; i++) { const a = all ? -Math.random() * Math.PI + (Math.random() < .5 ? 0 : Math.PI) : -Math.random() * Math.PI, v = 90 + Math.random() * 240
      spawn({kind: 'frag', frag: pool[i % pool.length], x, y, vx: Math.cos(a) * v * (all ? 1 : .6), vy: Math.sin(a) * v - 60,
        rot: Math.random() * TAU, vr: (Math.random() - .5) * 11, size: 8 + Math.random() * 10, max: 1.1 + Math.random() * .8,
        ground, grav: 520, flip: Math.random() < .5, settled: 0}) }
  }
  function ringFx(x, y, r, col, max = .35, flat) { rings.push({x, y, r, col, w: 2.5, life: 0, max, flat: flat ? 1 : 0}); if (rings.length > 40) rings.shift() }
  // hitPulse: light-the-world flash + expanding shockwave ring — the
  // light component of every composed hit read (never the whole read).
  function hitPulse(x, y, size, col) {
    flashes.push({x, y, r: size * .62, life: 0, max: .2, col}); if (flashes.length > 40) flashes.shift()
    ringFx(x, y, Math.max(6, size * .14), col, .3)
  }
  function slashAt(x, y, flip, rot, size) { if (slashes.length >= 28) slashes.shift(); slashes.push({x, y, flip: flip || 1, rot: rot || 0, size: size || 118, life: 0, max: .22}) }
  // v56.22: each Z star rolls its own slight tint on the cyan→yellow
  // span (pale mixes, never a saturated recolour) — the tint rides the
  // halo and the outer star in paintParticles; the hot core stays pure
  // white there. Assigned here in zglint(), so Shakebubu's zap sparkle
  // (the one S caller) is tinted too — disclosed in the v56.22 report.
  const ZTINTS = ['186,246,255', '178,255,238', '196,255,206', '232,255,178', '255,246,178']
  function zglint(x, y, big) {
    const z = ZSPARK[tier()]; if (!z) return
    const a = Math.random() * TAU, rr = Math.random() * z.spread
    spawn({kind: 'star', x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr,
      vx: z.drift ? (Math.random() - .5) * 1.4 * z.drift : 0, vy: z.drift ? (Math.random() - .5) * 1.4 * z.drift : 0,
      size: (big ? 8 : 5.5) + Math.random() * 3, col: ZTINTS[Math.floor(Math.random() * ZTINTS.length)], max: (.16 + Math.random() * .06) * z.life, z: 1})
  }
  // v56.22: Z's trail sparkles honour the halved ZSPARK mul ladder.
  // The three Z trail call sites roll through here: at tiers V–VII the
  // spawn rate is mul / full-rate = exactly .5; tiers III–IV have no
  // full-rate entry and spawn exactly as shipped. S's zap calls
  // zglint() directly, so the count halving never reaches it.
  const ZSPARK_FULL = {5: 1.7, 6: 2.3, 7: 3}
  function zTrailGlint(x, y, big) {
    const z = ZSPARK[tier()]; if (!z) return
    const full = ZSPARK_FULL[tier()]
    if (full && Math.random() >= z.mul / full) return
    zglint(x, y, big)
  }
  function xglint(x, y, big, multi) {
    const z = XSPARK[tier()]; if (!z) return
    let n = 1
    if (multi) { n = Math.floor(z.mul) + (Math.random() < (z.mul - Math.floor(z.mul)) ? 1 : 0); if (n < 1) n = Math.random() < z.mul ? 1 : 0 }
    for (let i = 0; i < n; i++) spawn({kind: 'glint', x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 12,
      vx: 0, vy: 0, size: (big ? 8 : 5.5) + Math.random() * 3, col: '255,255,255', max: .16 + Math.random() * .06})
  }
  // Staged boom spawners (D crashes + V shells share the language).
  // Pass 17: booms carry their ground line (gy) for the ground light
  // spill; the spawn flash is the white-hot ignition core (r .30 of
  // size, .20s); burning frags are more + faster (34 main, v 180-560,
  // every 7th oversized) so debris visibly ESCAPES the fireball.
  function spawnBoom(x, y, size, kind, gy) {
    booms.push({x, y, life: 0, max: 1.9 * (kind === 'main' ? 1 : kind === 'echo' ? .68 : .5), size, kind, rot: Math.random() * TAU, seed: Math.random() * 7, gy: gy !== undefined ? gy : y})
    flashes.push({x, y, r: size * .30, life: 0, max: .20, col: '255,236,200'})
    const n = kind === 'main' ? 34 : kind === 'echo' ? 10 : 8
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (kind === 'main' ? 180 : 85) + Math.random() * (kind === 'main' ? 380 : 210)
      spawn({kind: 'frag', frag: [0, 1, 4, 1][i % 4], x: x + (Math.random() - .5) * size * .26, y: y - 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75 - 70,
        rot: Math.random() * TAU, vr: (Math.random() - .5) * 10, size: (kind === 'main' ? 10 : 7) + Math.random() * 9 + (kind === 'main' && i % 7 === 0 ? 9 : 0), flip: Math.random() < .5,
        max: 1.2 + Math.random() * .9, ground: gy !== undefined ? gy : y, grav: 560, settled: 0, burn: 1}) }
  }
  function spawnSBoom(x, y, size) { sbooms.push({x, y, life: 0, max: 1.05, size, rot: Math.random() * TAU, seed: Math.random() * 7, stg: 0}) }
  function spawnSatPieces(x, y, n, scale, ground) {
    const im = FX.sat; if (!imgReady(im)) return
    const cells = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]
    // Pass 17: hull chunks blast OUT (v 240-570, up-bias -110) — at the
    // old speeds they never cleared the fireball's opaque core.
    for (let i = 0; i < n; i++) { const c9 = cells[i % cells.length], a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 240 + Math.random() * 330
      spawn({kind: 'satpiece', sx: c9[0] * im.naturalWidth / 3, sy: c9[1] * im.naturalHeight / 3, sw: im.naturalWidth / 3, sh: im.naturalHeight / 3,
        x: x + (Math.random() - .5) * 60, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 110, rot: Math.random() * TAU, vr: (Math.random() - .5) * 9,
        size: (110 + Math.random() * 55) * scale, flip: Math.random() < .5, max: 1.25 + Math.random() * .6, ground, grav: 560, settled: 0}) }
  }
  function spawnShards(x, y) {
    const im = FX.holoshards; if (!imgReady(im)) return
    for (let i = 0; i < 8; i++) { const r = SHARDRECTS[i % SHARDRECTS.length], a = -Math.PI / 2 + (i / 8 - .5) * 2.6 + (Math.random() - .5) * .4, v = 110 + Math.random() * 180
      shards.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, rot: Math.random() * TAU, vr: (Math.random() - .5) * 7,
        sx: r[0] * im.naturalWidth, sy: r[1] * im.naturalHeight, sw: r[2] * im.naturalWidth, sh: r[3] * im.naturalHeight,
        w: 46 + Math.random() * 42, life: 0, max: .85}) }
  }

  // Pay a mob its full lines for one cast: one strike call per line,
  // ONE engine contact (damage numbers/flash/reaction), and a Psychic
  // Mark refresh when the paying skill is Z.
  function pay(m, total, lines, ctx, slot) {
    if (!m || m.hp <= 0) return
    for (let i = 0; i < lines; i++) g.strike(m, total / lines, 0, ctx.scale, false, ctx.stats, ctx.cast)
    contact(g, fxFor(slot, lines), m, lines - 1)
    if (slot === 6) m._markT = MARKDUR
  }
  function gate(slot, h) {
    if (!h.rank) { g.cue('Unlocks at level ' + unlock(slot)); return false }
    if (s.mp < h.mp) { g.cue('Need ' + h.mp + ' MP'); return false }
    return true
  }
  function startCast(slot, h, step, total) {
    s.mp -= h.mp; p.attack = Math.max(p.attack, h.recovery); s.attackCD = p.attack
    busyUntil = Math.max(busyUntil, now() + h.recovery)
    // v56.16: counted casts (the Z chain) pass step/total through — the
    // bare showCast(slot) here used to run AFTER castZ's counted call
    // and clobber it back to (1,1), so Z's callout never showed a count.
    g.showCast?.(slot, step, total); g.emit('skill', slot); g.emit('save')
  }
  // v57.00: mobs held by HER OWN Gravity Flux dome stay eligible for her
  // other skills — since MT2 auto-casts, the dome would otherwise starve
  // the very cast that triggered it (its reserved flag exists to keep
  // OTHER systems off the captives, not her own kit).
  const alive = m => m.hp > 0 && (!m.reserved || (grav && grav.list.some(e => e.m === m)))

  // ---------- Z · Psychic Daggers ----------
  function zSteps() {
    const zm = skillModule(9, 6), maxS = s.level >= (zm.step4Level || 50) ? 4 : 3
    return (zm.steps || []).slice(0, maxS).map((st, i) => ({...st, factor: i === maxS - 1 ? (zm.finisherFactor || 1.25) : 1}))
  }
  function zAssign(locked, n) {
    const qs = []
    for (let i = 0; i < n; i++) qs.push(locked.length ? [locked[i % locked.length]] : [])
    return qs
  }
  function castZ() {
    const h = spell(s, 6)
    if (!gate(6, h)) return false
    // v55.04 (D2): the chain buffer arms ONLY on a fresh press edge. The
    // game polls castZ every frame the key is held, so presses are
    // tracked by call gaps — a call after >80ms of silence starts a new
    // press. v55.03 latched wantChain from the later frames of the SAME
    // press that had just cast, so one 40ms tap fired two steps (2x MP,
    // chain advanced unpressed). A press that begins while busy arms
    // the buffer once (preview pressSkill parity); holding re-casts
    // through the held polling path itself, never through the buffer.
    const freshPress = now() - zLastCall > .08
    zLastCall = now()
    if (now() < busyUntil || now() < chainUntil - COMBO_RESET_SECONDS) { if (freshPress) wantChain = true; return false }
    if (now() >= chainUntil) chainStage = 0
    const steps = zSteps(), step = steps[chainStage], ti = tier(), zm = skillModule(9, 6)
    const stepNo = chainStage + 1
    chainStage = (chainStage + 1) % steps.length
    chainUntil = now() + h.recovery + COMBO_RESET_SECONDS
    startCast(6, h, stepNo, steps.length); wantChain = false
    const ctx = newCtx()
    recordFx({slot: 6, cast: castSeq++, events: [0]})
    // v55.04 (D6/D3): the formation clock scales with the SAME factor as
    // recovery (zScale = AS-scaled recovery / .45 base), so a chained
    // cast can never arrive before the pending formation launches —
    // v55.03 kept pull/charge fixed while recovery shrank, and past
    // AS ~36% (step 4) / ~73% (steps 1-3) each new cast overwrote the
    // pending formation: MP charged, chain advanced, ZERO weapons.
    // Safety net: force-launch any still-pending formation before the
    // new one replaces it, so every paid cast launches, at any AS.
    const zScale = h.recovery / .45
    if (zform) { if (zform.kind === 'dag') launchZ(); else launchPen(zform); zform = null }
    const perLine = h.percent * step.factor, range = h.range
    const tr = zTrap(p, range, ti)
    const locked = g.enemies.filter(m => alive(m) && inTrap(m, hitY(g, m) - m.w * .46, tr, p, hitY(g, m)))
      .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, (zm.ztargets?.[step.step]?.[ti]) ?? 2)
    const nW = (zm.zweapons?.[step.step]?.[ti]) ?? step.step
    const hx = p.x + p.dir * 24, hy = p.y - 58
    if (step.step === 4) {
      // Step 4: the carrot pen leads a column of nTot weapons (pen at
      // the middle slot, nTot-1 escorts); queue 0 is the pen's own.
      const len = 235 * (ti >= 7 ? 1.15 : 1)
      const col = zColumn(nW, p), escPat = escortTypes(ti)
      const queues = zAssign(locked, nW)
      const items = col.slots.map((sp, k) => {
        // v55.02 (Z audit Z-5): the pen ALWAYS enters from high-behind
        // its slot (slot + (-face*200, -200), scaling .45 -> 1) — its
        // signature entrance. v55.01 gave it a random dispersed sector
        // like an escort. Escorts keep the dispersed zOrigins sectors.
        const o = k === col.penIdx
          ? {x: sp.x - p.dir * 200, y: sp.y - 200, delay: 0}
          : zOrigins(castSeq * 7919 + 4 * 104729 + 7 + k * 331, sp.x, sp.y, p.dir, 1)[0]
        return {x0: o.x, y0: o.y, x1: sp.x, y1: sp.y, x: o.x, y: o.y, delay: o.delay || 0,
          isPen: k === col.penIdx, type: k === col.penIdx ? 'pen' : escPat[(k < col.penIdx ? k : k - 1) % escPat.length]}
      })
      zform = {kind: 'pen', step: 4, t: 0, pull: .17 * zScale, charge: .13 * zScale, len, items, penIdx: col.penIdx,
        lines: step.lines, perLine, range, paid: new Set(), ctx, penQueue: queues[0] || [], escQueues: queues.slice(1),
        visT: locked[0] || null, dead: false}
      return true
    }
    // Steps 1-3: ZWEAPONS[step][tier] weapons, one per slot, each with
    // its ONE assigned mob from zAssign (cycling); the cast-shared paid
    // set makes pile-on weapons land without paying twice.
    const queues = zAssign(locked, nW)
    const types = step.step === 3
      ? [...clusterTypes(3, 0, Math.ceil(nW / 2), ti), ...clusterTypes(3, 1, Math.floor(nW / 2), ti)]
      : clusterTypes(step.step, 0, nW, ti)
    const slots = []
    for (let i = 0; i < nW; i++) {
      const sp = zSlotFor(step.step, i, nW, tr, p)
      const o = zOrigins(castSeq * 7919 + step.step * 104729 + i * 331, sp.x, sp.y, p.dir, 1)[0]
      slots.push({x0: o.x, y0: o.y, x1: sp.x, y1: sp.y, x: o.x, y: o.y, delay: o.delay || 0,
        queue: queues[i] || [], visT: (queues[i] && queues[i][0]) || locked[0] || null,
        type: types[i] || 'dagger', fan: nW > 1 ? (i - (nW - 1) / 2) / ((nW - 1) / 2) : 0})
    }
    zform = {kind: 'dag', step: step.step, t: 0, pull: .13 * zScale, charge: .10 * zScale, slots, count: nW,
      lines: step.lines, perLine, range, paid: new Set(), ctx, visT: locked[0] || null, dead: false,
      flare: step.step >= 2, types: slots.map(sl => sl.type)}
    return true
  }
  function flareLeg(pr) {
    const q = pr.queue || [], m = pr.qi < q.length ? q[pr.qi] : null
    pr.legMob = m; pr.target = m || null
    pr.visPt = m ? null : (pr.qi === 0 ? pr.visT : null)
    const t = m || pr.visPt
    if (t) { pr.tx = t.x; pr.ty = cy(t) }
    else { const tr = zTrap(p, pr.range, tier()); pr.tx = tr.ox + p.dir * pr.range; pr.ty = tr.oy }
    pr.fx0 = pr.x; pr.fy0 = pr.y; pr.u = 0
    pr.dist0 = Math.max(1, Math.hypot(pr.tx - pr.fx0, pr.ty - pr.fy0))
    pr.amp = (pr.step === 2 ? 110 : 190) * Math.min(1, pr.dist0 / 380) * (pr.qi > 0 ? .55 : 1)
    pr.prevDpos = null
  }
  function launchZ() {
    const zf = zform, ti = tier()
    for (const it of zf.slots) {
      const t0 = (it.queue && it.queue[0]) || it.visT || zf.visT || null
      const head = t0 ? Math.atan2(cy(t0) - it.y1, t0.x - it.x1) : (p.dir > 0 ? 0 : Math.PI)
      const pr = {kind: 'z', step: zf.step, flare: zf.flare, x: it.throwX ?? (it.x1 - p.dir * 15), y: it.y1, dir: p.dir, heading: head,
        bent: 0, turn: ZTURN[ti], cap: 35 * Math.PI / 180, spd: 1500, range: zf.range, traveled: 0, legBase: 0,
        trail: [], mtrails: [[]], spinA: 0, count: 1, types: [it.type], dpos: [{x: it.x1, y: it.y1, dep: 0, type: it.type, rot: head}],
        paid: zf.paid, noPay: !(it.queue && it.queue.length), lines: zf.lines, perLine: zf.perLine, ctx: zf.ctx,
        queue: it.queue || [], qi: 0, target: it.queue && it.queue.length ? it.queue[0] : null, visT: it.visT ?? zf.visT,
        fan: it.fan || 0, dead: false, launchT: 0,
        formDpos: {x: it.dx ?? it.x1, y: it.dy ?? it.y1, r: it.dr ?? head}}
      if (zf.flare) flareLeg(pr)
      projs.push(pr)
    }
    smears.push({type: zf.types[0], x: p.x, y: p.y - 58, dir: p.dir, life: 0, max: .22, step: zf.step, visT: zf.visT})
    flashes.push({x: p.x + p.dir * 46, y: p.y - 62, r: 26 + 10 * fxT().p, life: 0, max: .14, col: '103,232,255'})
    slashAt(p.x + p.dir * 36, p.y - 58, zf.step === 2 ? -1 : 1, (zf.step - 1) * .7 - .6, 104 * hsz())
    dust(p.x + p.dir * 16, p.y, 2, 24)
  }
  function zHitRead(pr, m, nick) {
    const hs = hsz(), step3 = pr.step === 3
    if (nick) {
      slashAt(m.x, cy(m), 1, pr.heading, 52 * hs)
      dirSparks(m.x, cy(m), pr.heading, 3, VIO, 150); return
    }
    slashAt(m.x, cy(m), 1, pr.heading, (step3 ? 118 : 96) * hs)
    hitPulse(m.x, cy(m), (step3 ? 100 : 78) * hs, '176,96,255')
    dirSparks(m.x, cy(m), pr.heading, step3 ? 10 : 7, VIO, 215)
    frags(m.x, cy(m), step3 ? 6 : 3, 'crystalglass')
  }
  const smooth01 = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q) }
  function updateProj(pr, dt) {
    if (pr.dead) return
    if (pr.flare) return updateFlare(pr, dt)
    const ti = tier()
    pr.launchT += dt
    if (pr.target && (pr.target.hp <= 0 || pr.target.reserved)) {
      if (pr.queue && pr.qi < pr.queue.length - 1) { pr.qi++; pr.target = pr.queue[pr.qi]; pr.bent = 0; pr.legBase = pr.traveled }
      else { pr.target = null; pr.noPay = true }
    }
    if (pr.target) {
      const want = Math.atan2(cy(pr.target) - pr.y, pr.target.x - pr.x)
      let dd = want - pr.heading
      while (dd > Math.PI) dd -= TAU; while (dd < -Math.PI) dd += TAU
      const capR = Math.max(0, pr.cap - Math.abs(pr.bent))
      const mx = Math.min(pr.turn * dt * Math.min(1, pr.launchT / .10), capR)
      const turn = clamp(dd, -mx, mx)
      pr.heading += turn; pr.bent += turn
    }
    const spdE = pr.spd * (.22 + .78 * smooth01(pr.launchT / .085))
    pr.x += Math.cos(pr.heading) * spdE * dt; pr.y += Math.sin(pr.heading) * spdE * dt; pr.traveled += spdE * dt
    pr.spinA += dt * 13
    // Trail records the DRAWN (formation-blended) position, as the
    // preview's mtrails do — never the raw logical point.
    const dp = blendForm(pr, {x: pr.x, y: pr.y, dep: 0, type: pr.types[0], rot: PROJ[pr.types[0]]?.spin ? pr.spinA : pr.heading})
    pr.dpos = [dp]
    pr.trail.push({x: dp.x, y: dp.y, r: dp.rot, life: 0}); if (pr.trail.length > fxT().trail + 3) pr.trail.shift()
    if (Math.random() < .65) { const g2 = pr.trail[Math.max(0, pr.trail.length - 3)]; if (g2) zTrailGlint(g2.x, g2.y, false) }
    const lockOK = !!pr.target
    for (const m of g.enemies) {
      if (pr.noPay) break
      if (lockOK && m !== pr.target) continue
      if (m.hp <= 0 || m.reserved) continue
      if (!inTrap(m, hitY(g, m) - m.w * .46, zTrap(p, pr.range, ti), p, hitY(g, m))) continue
      if (Math.abs(m.x - pr.x) <= 32 && Math.abs(cy(m) - pr.y) <= 54) {
        // A weapon LANDS on its assigned mob and dies whether or not a
        // pile-on partner already paid it — the shared paid set blocks
        // the second PAYMENT, never the landing.
        if (!pr.paid.has(m)) { pr.paid.add(m); pay(m, pr.perLine * pr.lines, pr.lines, pr.ctx, 6); zHitRead(pr, m, false) }
        else zHitRead(pr, m, true)
        if (pr.queue && pr.qi < pr.queue.length - 1) { pr.qi++; pr.target = pr.queue[pr.qi]; pr.bent = 0; pr.legBase = pr.traveled }
        else pr.dead = true
        break
      }
    }
    if (pr.traveled - (pr.legBase || 0) >= pr.range) pr.dead = true
  }
  function updateFlare(pr, dt) {
    const ti = tier()
    pr.launchT += dt
    if (pr.legMob && (pr.legMob.hp <= 0 || pr.legMob.reserved)) {
      if (pr.qi < pr.queue.length - 1) { pr.qi++; flareLeg(pr) }
      else { pr.legMob = null; pr.visPt = null; pr.dead = true }
    }
    if (pr.dead) return
    if (pr.legMob) { pr.tx = pr.legMob.x; pr.ty = cy(pr.legMob) }
    const ramp = .22 + .78 * smooth01(pr.launchT / .085)
    pr.u = Math.min(1, pr.u + dt * 1500 * ramp / Math.max(1, pr.dist0))
    const ox = pr.x, oy = pr.y
    pr.x = pr.fx0 + (pr.tx - pr.fx0) * pr.u; pr.y = pr.fy0 + (pr.ty - pr.fy0) * pr.u
    if (pr.x !== ox || pr.y !== oy) pr.heading = Math.atan2(pr.y - oy, pr.x - ox)
    pr.traveled = (pr.traveled || 0) + Math.hypot(pr.x - ox, pr.y - oy)
    pr.spinA += dt * 13
    const dT = pr.legMob ? Math.hypot(pr.legMob.x - pr.x, cy(pr.legMob) - pr.y) : Math.max(1, pr.dist0 * (1 - pr.u))
    const f = pr.legMob ? clamp(dT / 280, .18, 1) : (1 - pr.u * .45)
    const bump = pr.u < .80 ? Math.pow(Math.sin(Math.PI * pr.u / .80), 2) : 0
    const tp = pr.types[0]
    let bx = pr.x, by = pr.y + (pr.fan || 0) * pr.amp * bump
    if (by > p.y - 2) by = p.y - 2 + (by - (p.y - 2)) * .28
    const rr = PROJ[tp]?.spin ? pr.spinA : pr.heading
    // v55.02 (Z audit Z-7): the trail is recorded from the DRAWN
    // (bumped, formation-blended) position like the preview's mtrails —
    // v55.01 recorded the unbumped logical point, detaching the streak
    // from the sprite by up to the full bump amplitude (~190px step 3).
    const dp = blendForm(pr, {x: bx, y: by, dep: 0, type: tp, rot: rr})
    // v55.04 (D1): rotation follows the DRAWN path — for non-spin types
    // the tangent is recomputed from the drawn-position delta each
    // frame (the preview's prevDpos port). v55.03 painted pr.heading
    // (the straight-line chord) while the bump displaced the drawn
    // position, so step 2-3 weapons flew flat at up to 61° off their
    // actual arc. Spin types keep spinA.
    if (!PROJ[tp]?.spin) {
      if (pr.prevDpos) { const ddx = dp.x - pr.prevDpos.x, ddy = dp.y - pr.prevDpos.y
        if (ddx * ddx + ddy * ddy > .25) dp.rot = Math.atan2(ddy, ddx) }
      pr.prevDpos = {x: dp.x, y: dp.y}
    }
    pr.dpos = [dp]
    pr.trail.push({x: dp.x, y: dp.y, r: dp.rot, life: 0}); if (pr.trail.length > fxT().trail + 3) pr.trail.shift()
    pr.trails = [[...pr.trail.map(t2 => ({...t2}))]]
    if (Math.random() < .8) zTrailGlint(pr.x + Math.cos(pr.heading) * 34, pr.y + Math.sin(pr.heading) * 34, false)
    void f
    const m = pr.legMob
    if (m && inTrap(m, hitY(g, m) - m.w * .46, zTrap(p, pr.range, ti), p, hitY(g, m)) &&
        Math.abs(m.x - pr.x) <= 32 && Math.abs(cy(m) - pr.y) <= 54) {
      // v55.02 (Z audit Z-9): a pile-on flare landing on an already-paid
      // mob still shows the small directional nick, like step 1 does —
      // v55.01 skipped the hit read entirely for paid mobs.
      if (!pr.paid.has(m)) { pr.paid.add(m); pay(m, pr.perLine * pr.lines, pr.lines, pr.ctx, 6); zHitRead(pr, m, false) }
      else zHitRead(pr, m, true)
      if (pr.qi < pr.queue.length - 1) { pr.qi++; flareLeg(pr) } else pr.dead = true
    } else if (pr.u >= 1) {
      if (pr.qi < pr.queue.length - 1) { pr.qi++; flareLeg(pr) } else pr.dead = true
    }
  }
  // Step 4: the carrot pen + escort column.
  function escLeg(e) {
    const q = e.queue || [], m = e.qi < q.length ? q[e.qi] : null
    e.legMob = m; e.visPt = m ? null : (e.qi === 0 ? e.visT : null)
    const t = m || e.visPt
    if (t) { e.tx = t.x; e.ty = cy(t) }
    else { const tr = zTrap(p, e.range, tier()); e.tx = tr.ox + e.dir * e.range; e.ty = tr.oy }
    e.fx0 = e.x; e.fy0 = e.y; e.u = 0
    e.dist0 = Math.max(1, Math.hypot(e.tx - e.fx0, e.ty - e.fy0))
    e.bumpAmp = e.colOff * .9 * Math.min(1, e.dist0 / 380) * (e.qi > 0 ? .55 : 1)
  }
  function launchPen(zf) {
    const ti = tier()
    const penItem = zf.items[zf.penIdx], px = penItem.x1 - p.dir * 18, py = penItem.y1
    const q0 = zf.penQueue && zf.penQueue.length ? zf.penQueue[0] : null
    const head = q0 ? Math.atan2(cy(q0) - py, q0.x - px) : (p.dir > 0 ? 0 : Math.PI)
    // Travel limit derives from the spawn -> assigned-target path
    // (x1.05 bend allowance + 66), never below the nominal range.
    let penLimit = zf.range
    { let tot = 0, prev = {x: px, y: py}
      for (const m of (zf.penQueue || [])) { tot += Math.hypot(m.x - prev.x, cy(m) - prev.y); prev = {x: m.x, y: cy(m)} }
      if (tot > 0) penLimit = Math.max(zf.range, tot * 1.05 + 66) }
    const pn = {x: px, y: py, dir: p.dir, heading: head, bent: 0, t: 0, launchT: 0, turn: zPenTurn(ti),
      cap: 15 * Math.PI / 180, spd: 1250, range: zf.range, limit: penLimit, traveled: 0, legBase: 0, trail: [], len: zf.len,
      lines: zf.lines, perLine: zf.perLine, ctx: zf.ctx, paid: zf.paid, queue: zf.penQueue || [], qi: 0,
      target: q0, noPay: !(zf.penQueue && zf.penQueue.length), dead: false, escs: []}
    let ei = 0
    for (const it of zf.items) {
      if (it.isPen) continue
      const eq = zf.escQueues[ei] || []
      const e = {kind: 'esc', type: it.type, dir: p.dir, x: it.x1 - p.dir * 18, y: it.y1, slotX: it.x1, slotY: it.y1,
        colOff: it.y1 - py, queue: eq, qi: 0, visT: eq[0] || zf.visT || null, range: zf.range, lines: zf.lines,
        perLine: zf.perLine, ctx: zf.ctx, paid: zf.paid, u: 0, fx0: it.x1 - p.dir * 18, fy0: it.y1, tx: 0, ty: 0,
        dist0: 1, bumpAmp: 0, legMob: null, visPt: null, trail: [], dead: false, spinA: 0, launchT: 0,
        r: p.dir > 0 ? 0 : Math.PI, types: [it.type], dpos: [{x: it.x1, y: it.y1, dep: 0, type: it.type, rot: p.dir > 0 ? 0 : Math.PI}]}
      escLeg(e); pn.escs.push(e); ei++
    }
    pens.push(pn)
    smears.push({type: 'pen', x: px, y: py, dir: p.dir, life: 0, max: .3, step: 4, visT: zf.visT})
    flashes.push({x: px, y: py, r: 52, life: 0, max: .18, col: '176,96,255'})
    if (ti >= 5) ringFx(px, py, 20, '176,96,255', .35)
  }
  function updatePen(pn, dt) {
    if (pn.dead && !(pn.escs && pn.escs.some(e => !e.dead))) return
    const ti = tier(), hs = hsz()
    pn.t += dt; pn.launchT += dt
    if (pn.target && (pn.target.hp <= 0 || pn.target.reserved)) {
      if (pn.queue && pn.qi < pn.queue.length - 1) { pn.qi++; pn.target = pn.queue[pn.qi]; pn.bent = 0 }
      else pn.target = null
    }
    if (!pn.dead) {
      if (pn.target) {
        const want = Math.atan2(cy(pn.target) - pn.y, pn.target.x - pn.x)
        let dd = want - pn.heading
        while (dd > Math.PI) dd -= TAU; while (dd < -Math.PI) dd += TAU
        const capR = Math.max(0, pn.cap - Math.abs(pn.bent))
        const mx = Math.min(pn.turn * dt * Math.min(1, pn.launchT / .10), capR)
        const turn = clamp(dd, -mx, mx)
        pn.heading += turn; pn.bent += turn
      }
      const spd = 1250 * (.25 + .75 * smooth01(pn.launchT / .09))
      pn.x += Math.cos(pn.heading) * spd * dt; pn.y += Math.sin(pn.heading) * spd * dt; pn.traveled += spd * dt
      // Preview records the pen's trail from its centre (the streak and
      // the lag ghosts ride the body, not a tail-offset point).
      pn.trail.push({x: pn.x, y: pn.y, r: pn.heading, life: 0})
      if (pn.trail.length > 52) pn.trail.shift()
      const sp = ZSPARK[ti]
      if (sp && Math.random() < dt * 45 * .5) { const sa = Math.random() * TAU, sr = Math.random() * sp.spread
        spawn({kind: 'spark', x: pn.x - Math.cos(pn.heading) * pn.len * .5 + Math.cos(sa) * sr, y: pn.y - Math.sin(pn.heading) * pn.len * .5 + Math.sin(sa) * sr,
          vx: (Math.random() - .5) * 36, vy: (Math.random() - .5) * 36, col: '255,170,80', size: 2.2, max: .3 * sp.life}) }
      const qm = pn.target
      if (qm && !pn.paid.has(qm) && inTrap(qm, hitY(g, qm) - qm.w * .46, zTrap(p, pn.range, ti), p, hitY(g, qm)) && Math.hypot(qm.x - pn.x, cy(qm) - pn.y) <= 54) {
        pn.paid.add(qm); pay(qm, pn.perLine * pn.lines, pn.lines, pn.ctx, 6)
        hitPulse(qm.x, cy(qm), 170 * hs, '255,140,40')
        slashAt(qm.x, cy(qm), 1, pn.heading, 190 * hs); slashAt(qm.x, cy(qm), 1, pn.heading + .85, 150 * hs)
        dirSparks(qm.x, cy(qm), pn.heading, 14, '255,140,40', 260); frags(qm.x, cy(qm), 7, 'rockmetal', true); frags(qm.x, cy(qm), 4, 'crystalglass')
        if (fxT().echo) frags(qm.x, cy(qm), 4, 'glass')
        for (let i = 0; i < 8; i++) spawn({kind: 'mote', x: pn.x, y: pn.y, vx: (qm.x - pn.x) * 2, vy: -20, col: VIO, size: 2.4, max: .55})
        if (pn.queue && pn.qi < pn.queue.length - 1) { pn.qi++; pn.target = pn.queue[pn.qi]; pn.bent = 0;
          pn.heading = Math.atan2(cy(pn.target) - pn.y, pn.target.x - pn.x) }
        else pn.dead = true
      }
      if (pn.traveled >= (pn.limit || pn.range) && !pn.dead) pn.dead = true
    }
    if (pn.escs) for (const e of pn.escs) updateEscort(e, dt)
  }
  function updateEscort(e, dt) {
    if (e.dead) return
    const ti = tier(), hs = hsz()
    e.launchT += dt
    if (e.legMob && (e.legMob.hp <= 0 || e.legMob.reserved)) {
      if (e.qi < e.queue.length - 1) { e.qi++; escLeg(e) }
      else { e.legMob = null; e.dead = true }
    }
    if (e.dead) return
    if (e.legMob) { e.tx = e.legMob.x; e.ty = cy(e.legMob) }
    const ramp = .25 + .75 * smooth01(e.launchT / .09)
    e.u = Math.min(1, e.u + dt * 1500 * ramp / Math.max(1, e.dist0))
    const bump = e.u < .80 ? Math.pow(Math.sin(Math.PI * e.u / .80), 2) : 0
    const ox = e.x, oy = e.y
    e.x = e.fx0 + (e.tx - e.fx0) * e.u; e.y = e.fy0 + (e.ty - e.fy0) * e.u + e.bumpAmp * bump
    if (e.y > p.y - 2) e.y = p.y - 2 + (e.y - (p.y - 2)) * .28
    if (e.x !== ox || e.y !== oy) e.r = Math.atan2(e.y - oy, e.x - ox)
    e.spinA += dt * 13
    e.trail.push({x: e.x, y: e.y, r: PROJ[e.type]?.spin ? e.spinA : e.r, life: 0}); if (e.trail.length > 26) e.trail.shift()
    e.dpos = [{x: e.x, y: e.y, dep: 0, type: e.type, rot: PROJ[e.type]?.spin ? e.spinA : e.r}]
    if (Math.random() < .6) zTrailGlint(e.x - Math.cos(e.r) * 30, e.y - Math.sin(e.r) * 30, false)
    const m = e.legMob
    if (m && inTrap(m, hitY(g, m) - m.w * .46, zTrap(p, e.range, ti), p, hitY(g, m)) &&
        Math.abs(m.x - e.x) <= 30 && Math.abs(cy(m) - e.y) <= 50) {
      // Same pile-on nick rule as the flare projectiles (Z audit Z-9).
      if (!e.paid.has(m)) {
        e.paid.add(m); pay(m, e.perLine * e.lines, e.lines, e.ctx, 6)
        hitPulse(m.x, cy(m), 88 * hs, '255,140,40'); slashAt(m.x, cy(m), 1, e.r, 100 * hs)
        dirSparks(m.x, cy(m), e.r, 7, '255,140,40', 205); frags(m.x, cy(m), 3, 'crystalglass')
      } else { slashAt(m.x, cy(m), 1, e.r, 52 * hs); dirSparks(m.x, cy(m), e.r, 3, '255,140,40', 150) }
      if (e.qi < e.queue.length - 1) { e.qi++; escLeg(e) } else e.dead = true
    } else if (e.u >= 1) {
      if (e.qi < e.queue.length - 1) { e.qi++; escLeg(e) } else e.dead = true
    }
  }
  function updateZform(dt) {
    if (!zform) return
    // v55.02 (Z audit Z-6): zform.visT is the locked-mob reference set at
    // cast time — it must NEVER be overwritten here. v55.01 assigned
    // zform.visT = zform.t every frame, so launchZ's fallback target
    // became a float (~0.29): whiff casts got NaN headings and their
    // weapons froze on screen permanently.
    zform.t += dt
    const zf = zform, tt = now()
    const items = zf.kind === 'dag' ? zf.slots : zf.items
    // Preview choreography (Pass 10): PULL-IN (smoothstep, travel-aligned
    // rotation, two lag ghosts) then a distinct CHARGE hover (pull-back
    // 7 -> 15px, hover bob, glow) — v55.01 ran one combined cosine ease
    // at a fixed -0.5 rad tilt and launched ~0.25s early-feeling.
    for (let i = 0; i < items.length; i++) {
      const it = items[i], spin = PROJ[it.type]?.spin
      if (zf.t < zf.pull) {
        const lt = zf.t - (it.delay || 0), u = clamp(lt / Math.max(.01, zf.pull - (it.delay || 0)), 0, 1), e = smooth01(u)
        it.dx = it.x0 + (it.x1 - it.x0) * e; it.dy = it.y0 + (it.y1 - it.y0) * e
        it.dr = spin ? tt * 7 + i * .9 : Math.atan2(it.y1 - it.y0, it.x1 - it.x0)
        it.dsize = it.isPen ? zf.len * (.45 + .55 * e) : 96 * (PROJ[it.type]?.len ?? 1) * 1.05
        it.ghosts = []
        if (!it.isPen) for (const [lag, ga] of [[.12, .15], [.24, .07]]) {
          const uu = Math.max(0, u - lag), ee = smooth01(uu)
          it.ghosts.push({x: it.x0 + (it.x1 - it.x0) * ee, y: it.y0 + (it.y1 - it.y0) * ee, r: it.dr, a: ga})
        }
        it.throwX = it.x1 - p.dir * 15
      } else {
        const u = clamp((zf.t - zf.pull) / zf.charge, 0, 1); zf.chargeU = u
        const pb = 7 + 8 * smooth01(u)
        it.dx = it.x1 - p.dir * pb
        it.dy = it.y1 + (it.isPen ? 0 : Math.sin(tt * 22 + i * 1.7) * 1.6 * u)
        it.dr = spin ? tt * 3.5 + i * .8 : (p.dir > 0 ? 0 : Math.PI) + (it.isPen ? 0 : Math.sign(it.fan || 0) * .16)
        const zc = 1 - .07 * (u > .55 ? Math.pow((u - .55) / .45, 2) : 0)
        it.dsize = it.isPen ? zf.len : WLEN(it.type, zf.step) * (zf.kind === 'dag' ? zc : 1)
        it.ghosts = null
        it.throwX = it.x1 - p.dir * pb
      }
      it.x = it.dx; it.y = it.dy
    }
    if (zf.kind === 'dag') {
      const za = ZAURA[tier()]
      if (za && Math.random() < .35) { const sl = zf.slots[Math.floor(Math.random() * zf.slots.length)]
        spawn({kind: 'mote', x: (sl.dx ?? sl.x1) + (Math.random() - .5) * 16, y: (sl.dy ?? sl.y1) + (Math.random() - .5) * 16, vx: 0, vy: -12, col: VIO, size: 2.2, max: .5}) }
      if (zf.t >= zf.pull && Math.random() < dt * 45 * .5) { const sl = zf.slots[Math.floor(Math.random() * zf.slots.length)]
        spawn({kind: 'mote', x: sl.x1 + (Math.random() - .5) * 90, y: sl.y1 + (Math.random() - .5) * 70, vx: 0, vy: 0, col: VIO, size: 2.1, max: .22}) }
      if (zf.t >= zf.pull + zf.charge + .03) { launchZ(); zform = null }
    } else {
      if (Math.random() < .5) { const pi = zf.items[zf.penIdx]
        spawn({kind: 'mote', x: (pi.dx ?? pi.x1) + (Math.random() - .5) * 30, y: (pi.dy ?? pi.y1) + (Math.random() - .5) * 20,
          vx: 0, vy: -14, col: '255,150,40', size: 2.2, max: .5}) }
      if (zf.t >= zf.pull + zf.charge + .03) { launchPen(zf); zform = null }
    }
  }
  // Preview launch blend: a fresh projectile keeps its formation pose
  // (formDpos) and eases into its flight pose over 0.18s — v55.01 set
  // formDpos: null, so rotation snapped up to ~0.65 rad in one frame.
  function blendForm(pr, d) {
    if (pr.formDpos && pr.launchT < .18) {
      const fm = pr.formDpos, k = 1 - Math.pow(1 - Math.min(1, pr.launchT / .18), 3)
      // v55.04 (D1): the ROTATION blend completes in .06s (position
      // keeps .18s) — v55.03 eased rotation over the full .18s, so
      // short step-1 flights spent most of their life near the flat
      // formation pose. The preview's blend is formation-side only.
      const kr = 1 - Math.pow(1 - Math.min(1, pr.launchT / .06), 3)
      d.x = fm.x + (d.x - fm.x) * k; d.y = fm.y + (d.y - fm.y) * k
      let rd = d.rot - fm.r; while (rd > Math.PI) rd -= TAU; while (rd < -Math.PI) rd += TAU
      d.rot = fm.r + rd * kr
    } else if (pr.formDpos) pr.formDpos = null
    return d
  }

  // ---------- X · Blade of Discipline ----------
  // Continuous stream (pack §1.2): weapons launch one after another at
  // XINT intervals; axOff = XSPD*lag spreads them along the braid.
  // Hitbox = the weapon envelope: tubes around the nominal strand
  // paths, covering radius computed per cast from the cone sections.
  function xOrbitPos(w, d, tt) {
    const u = clamp(tt / (w.orbit + (d.lag || 0)), 0, 1)
    const a = d.phase + tt * (4 + 11 * u * u)
    const rad = (126 - 90 * u) * (1 - .09 * (u > .78 ? Math.pow((u - .78) / .22, 2) : 0))
    return {x: p.x + Math.cos(a) * rad, y: w.y + 2 + Math.sin(a) * rad * .3, a, sz: 32 + 16 * u}
  }
  function xDagGeom(w, d, tOff) {
    const to = tOff || 0, tt = w.t - to, wx = w.x - w.dir * XSPD * to
    const ax = wx - w.dir * (d.axOff || 0)
    const distA = Math.abs(ax - p.x), NS = xStrands(w.tier)
    const th = (distA / w.range) * TAU * XWAVES + (d.strand || 0) * TAU / NS + (d.jPh || 0)
    const R = coneHH(distA, w.range) * .7
    const off = Math.sin(th) * R, dep = Math.cos(th)
    let bx = ax, by = w.y + off, alpha = .95
    const vy = ((coneHH(distA + 1, w.range) - coneHH(distA, w.range)) * .7 * Math.sin(th) + R * Math.cos(th) * (TAU * XWAVES / w.range)) * XSPD
    const spin = PROJ[d.type]?.spin
    let rot = spin ? (tt * 15 + d.idx * 1.7) : Math.atan2(vy, w.dir * XSPD)
    let sz = 50 * (dep >= 0 ? 1.05 : .9)
    const lt = tt - (w.orbit + (d.lag || 0))
    if (lt < .12) {
      const op = xOrbitPos(w, d, Math.max(0, Math.min(tt, w.orbit + (d.lag || 0))))
      const k3 = lt <= 0 ? 0 : 1 - Math.pow(1 - lt / .12, 3)
      bx = op.x + (bx - op.x) * k3; by = op.y + (by - op.y) * k3; sz = op.sz + (sz - op.sz) * k3
      if (!spin) { let rd = rot - (op.a + Math.PI / 2); while (rd > Math.PI) rd -= TAU; while (rd < -Math.PI) rd += TAU; rot = (op.a + Math.PI / 2) + rd * k3 }
    }
    if (w.fin && !to) { const u = Math.min(1, w.finT / .18); bx += (w.finX - bx) * u; by += (w.y - by) * u; alpha *= (1 - u) }
    return {x: bx, y: by, rot, tan: Math.atan2(vy, w.dir * XSPD), sz, alpha: alpha * (dep >= 0 ? 1 : .78), dep}
  }
  function xEnvDist(w, s, v) {
    if (!w.envPaths) return 1e9
    let best = 1e9
    for (const ep of w.envPaths) { const pts = ep.pts
      for (let i = 0; i < pts.length - 1; i++) {
        const ax = pts[i][0], ay = pts[i][1], bx2 = pts[i + 1][0], by2 = pts[i + 1][1]
        if (bx2 < s - w.envR - 8 || ax > s + w.envR + 8) continue
        const dx = bx2 - ax, dy = by2 - ay, L2 = dx * dx + dy * dy || 1
        let t = ((s - ax) * dx + (v - ay) * dy) / L2; t = clamp(t, 0, 1)
        const dd = Math.hypot(s - (ax + dx * t), v - (ay + dy * t)); if (dd < best) best = dd
      } }
    return best
  }
  function castX() {
    const h = spell(s, 0)
    if (!gate(0, h)) return false
    if (now() < busyUntil) return false
    startCast(0, h)
    const ctx = newCtx(), ti = tier()
    recordFx({slot: 0, cast: castSeq++, events: [.4]})
    const perV = Math.max(3, Math.round((h.lines + 2) / 3) + (fxT().echo ? 1 : 0))
    const N = perV * 3, NS = xStrands(ti)
    const lags = []; let prev = 0
    for (let i = 0; i < N; i++) { const lg = i === 0 ? 0 : Math.max(prev + .02, i * XINT + (Math.random() * 2 - 1) * XJIT); lags.push(lg); prev = lg }
    const w = {x: p.x + p.dir * 26, y: p.y - 58, dir: p.dir, t: 0, orbit: .26, range: h.range, lines: h.lines,
      targets: h.targets, paid: new Set(), launched: false, fin: false, finT: 0, finX: 0, daggers: [], ctx,
      slot: 0, total: h.power, tier: ti, envPaths: null, envR: 0, envMin: 26, dissolving: false, dead: false,
      // v56.17: finale blast payment zone geometry (effects.js XFIN_*):
      // finHW/finHH = the blast's measured drawn half-extents for this
      // tier's finale kind; finDx0 = the blast's rear edge in dx.
      finHW: XFIN_HW[ti >= 5 ? 'aura' : 'spark'], finHH: XFIN_HH[ti >= 5 ? 'aura' : 'spark'],
      finDx0: h.range + 46 - XFIN_HW[ti >= 5 ? 'aura' : 'spark']}
    for (let idx = 0; idx < N; idx++) {
      w.daggers.push({idx, lag: lags[idx], axOff: Math.round(XSPD * lags[idx] + (idx === 0 ? 0 : (Math.random() * 2 - 1) * 10)),
        echo: idx >= N - 3 ? 1 : 0, phase: idx * 2.399, strand: idx % NS, jPh: (Math.random() * 2 - 1) * .22, hit: false,
        type: (ti >= 6 && idx % 11 === 5) ? 'chakram' : (ti >= 4 && idx % 9 === 7) ? 'shuriken' : (ti >= 4 && idx % 4 === 3) ? 'kunai' : (idx % 3 === 2 ? 'knife' : 'dagger')})
    }
    // Envelope: nominal strand paths + covering radius per cross-section.
    // v55.02: at Tier III+ the strands no longer cross at nodes, so the
    // tube radius tracks the visible braid (Pass 13: ~55-75) instead of
    // the wide cone-covering radius — the v55.01 envelope paid mobs a
    // full platform tier above the braid. Tiers I-II keep the wide
    // radius (their strands genuinely cross, envelope ≈ fattened cone).
    const eps = []
    for (let k = 0; k < NS; k++) {
      let s0 = 26
      for (const d of w.daggers) if ((d.strand || 0) === k) s0 = Math.min(s0, 26 - (d.axOff || 0))
      const pts = []
      for (let ss = s0; ss <= h.range + 40; ss += 6) { const dA = Math.abs(ss); pts.push([ss, Math.sin((dA / h.range) * TAU * XWAVES + k * TAU / NS) * coneHH(dA, h.range) * .7]) }
      eps.push({s0, pts})
    }
    let eR = 0
    for (let ss = 0; ss <= h.range; ss += 4) {
      const A = coneHH(ss, h.range) * .7, HH = coneHH(ss, h.range), th = (ss / h.range) * TAU * XWAVES, vals = []
      for (let k = 0; k < NS; k++) vals.push(Math.sin(th + k * TAU / NS) * A)
      vals.sort((a, b) => a - b)
      let gg = Math.max(vals[0] + HH, HH - vals[NS - 1])
      for (let i = 0; i < NS - 1; i++) gg = Math.max(gg, (vals[i + 1] - vals[i]) / 2)
      eR = Math.max(eR, gg)
    }
    // v55.05: the Tier III+ tube cap rises 64 -> 90 with the widened
    // cone (far half 200 -> 300). The braid's strand centrelines now
    // peak ~190px off-axis near the tip; a 90px weapon-contact tube
    // lets them reach the ~270px near-tip band the new cone covers,
    // while staying braid-hugging — NOT the ~149 cone-covering radius
    // eR would give (that was the v55.01 over-payment the v55.02 cap
    // removed). The cone boundary itself is the coarse gate (below).
    w.envR = ti <= 2 ? eR + 4 : Math.min(eR + 4, 90); w.envPaths = eps; w.envMin = Math.min(...eps.map(e => e.s0))
    waves.push(w)
    return true
  }
  function updateWave(w, dt) {
    const ti = tier(), hs = hsz()
    w.t += dt
    if (!w.launched) {
      if (Math.random() < .3) { const d = w.daggers[Math.floor(Math.random() * w.daggers.length)], gm = xDagGeom(w, d)
        spawn({kind: 'mote', x: gm.x + (Math.random() - .5) * 14, y: gm.y + (Math.random() - .5) * 14, vx: 0, vy: -10, col: CY, size: 2, max: .5}) }
      if (w.t >= w.orbit) { w.launched = true; flashes.push({x: w.x, y: w.y, r: 40, life: 0, max: .13, col: '120,200,255'}) }
    } else {
      w.x += w.dir * XSPD * dt
      if (Math.random() < .5) { const d = w.daggers[Math.floor(Math.random() * w.daggers.length)], gm = xDagGeom(w, d)
        spawn({kind: 'sparkle', x: gm.x + (Math.random() - .5) * 20, y: gm.y + (Math.random() - .5) * 20, vx: -w.dir * 30, vy: (Math.random() - .5) * 20, col: CY, size: 2.4, max: .4}) }
      if (Math.random() < fxT().p) { const d = w.daggers[Math.floor(Math.random() * w.daggers.length)], gm = xDagGeom(w, d)
        spawn({kind: 'streak', x: gm.x, y: gm.y, vx: -w.dir * 320, vy: 0, col: CY, size: 2, max: .3}) }
      if (Math.random() < .35) { const d = w.daggers[Math.floor(Math.random() * w.daggers.length)], gm = xDagGeom(w, d)
        spawn({kind: 'mote', x: gm.x, y: gm.y, vx: -w.dir * 20, vy: -8, col: CY, size: 2, max: .6}) }
      // Payment: envelope membership decides; a launched dagger must
      // be near the mob's x for the stream to have reached it.
      for (const m of g.enemies) {
        if (!alive(m) || w.paid.has(m) || w.paid.size >= w.targets) continue
        const dx = (m.x - p.x) * w.dir
        // v56.17: finale blast payment. Once the finale has fired, the
        // blast itself is the hitter inside its measured drawn zone
        // (dx from the blast's rear edge to its front edge, centred on
        // finX = range+46): no envelope/dagger test — the daggers have
        // converged into the blast by then. Vertical allowance beyond
        // the cone tip is the blast's own drawn half-height (finHH);
        // at Tier VII xxRome's +70 tip boost tapers in across the
        // blast's rear half, reaches coneHH+70 at the tip and holds it
        // through the blast. Below VII there is no boost anywhere and
        // the blast path is a pure forward extension (dx > range), so
        // in-cone payment below VII is exactly the pre-v56.17 braid.
        if (w.fin && dx <= w.range + 46 + w.finHW && (ti >= 7 ? dx >= w.finDx0 : dx > w.range)) {
          const vOffB = cy(m) - w.y
          const allowB = dx <= w.range
            ? coneHH(dx, w.range) + XTIP_BOOST * Math.max(0, Math.min(1, (dx - w.finDx0) / (w.range - w.finDx0)))
            : (ti >= 7 ? coneHH(w.range, w.range) + XTIP_BOOST : w.finHH)
          if (Math.abs(vOffB) <= allowB) {
            w.paid.add(m); pay(m, w.total, w.lines, w.ctx, 0)
            slashAt(m.x, cy(m), w.dir, 0, 96 * hs)
            hitPulse(m.x, cy(m), 54 * hs, ti >= 5 ? '255,200,60' : '120,200,255')
            dirSparks(m.x, cy(m), 0, 7, CY, 200)
            frags(m.x, cy(m), 2, 'glass')
            if (ti >= 3) scorch.push({x: m.x, y: m.y, life: 0, max: 2.6})
            continue
          }
        }
        if (dx < w.envMin || dx > w.range) continue
        // v55.02: payment must stay inside the visible braid's vertical
        // reach, not the full envelope radius above it.
        // v55.05: with the cone widened (+200 at the tip), the coarse
        // gate is re-aligned TO the cone — the cone boundary itself.
        // The fine gate is unchanged: the envelope distance below keeps
        // payment within weapon reach of a visible strand path, so a
        // mob inside the cone but far from every strand still isn't
        // paid. (The old 0.7x + 34 cap would have clipped the new
        // cone's near-tip band the widening was for.)
        const vOff = cy(m) - w.y
        if (Math.abs(vOff) > coneHH(dx, w.range)) continue
        if (xEnvDist(w, dx, vOff) > w.envR) continue
        let hitD = null
        for (const d of w.daggers) { if (w.t - w.orbit < (d.lag || 0)) continue
          if (Math.abs(m.x - (w.x - w.dir * (d.axOff || 0))) <= 36) { hitD = d; break } }
        if (!hitD) continue
        w.paid.add(m); pay(m, w.total, w.lines, w.ctx, 0)
        const gmH = xDagGeom(w, hitD), tangent = gmH.tan
        let cross = false
        for (const d2 of w.daggers) { if (d2 === hitD || (d2.strand || 0) === (hitD.strand || 0) || w.t - w.orbit < (d2.lag || 0)) continue
          const g2 = xDagGeom(w, d2); if (Math.hypot(g2.x - m.x, g2.y - cy(m)) <= 44) { cross = true; break } }
        slashAt(m.x, cy(m), w.dir, tangent, 96 * hs)
        if (cross) slashAt(m.x, cy(m), w.dir, -tangent, 88 * hs)
        hitPulse(m.x, cy(m), 54 * hs, ti >= 5 ? '255,200,60' : '120,200,255')
        dirSparks(m.x, cy(m), tangent, 7, CY, 200)
        if (cross) dirSparks(m.x, cy(m), -tangent, 5, CY, 190)
        frags(m.x, cy(m), 2, 'glass')
        if (ti >= 3) scorch.push({x: m.x, y: m.y, life: 0, max: 2.6})
      }
      const traveled = Math.abs(w.x - p.x)
      if (!w.fin && traveled > w.range + 30) {
        w.fin = true; w.finT = 0; w.finX = p.x + w.dir * (w.range + 46)
        xfin.push({x: w.finX, y: w.y, life: 0, max: 1.1, kind: ti >= 5 ? 'aura' : 'spark', dir: w.dir, tier: ti})
        sparks(w.finX, w.y, ti >= 5 ? 12 : 8, ti >= 5 ? GOLD : CY, 280)
        if (ti >= 6) scars.push({x: w.finX, y: p.y, w: 90, life: 0, max: 3, dir: w.dir, vortex: ti >= 7})
      }
      if (w.fin) w.finT += dt
      if (!w.dissolving && traveled > w.range + 170) { w.dissolving = true
        for (const d of w.daggers) { const gm = xDagGeom(w, d); for (let i = 0; i < 3; i++)
          spawn({kind: 'mote', x: gm.x, y: gm.y, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 20, col: CY, size: 2.2, max: .7}) } }
      if (traveled > w.range + 200) w.dead = true
    }
  }

  // ---------- V · Railgun ----------
  // v56.33 (xxRome, via Skills Edit 1): eligibility is the TRAPEZOID
  // (inVTrap) — 400px wide at Ah Nine widening to 700px at the far
  // end at Tier VII, lower ranks scaled in the numbers file. The
  // charge beam's aim line and the fleet both converge on the target
  // this one function selects, so displayed = delivered.
  function vEligible(trap) {
    return g.enemies.filter(m => alive(m) && inVTrap(m, hitY(g, m) - m.w * .46, trap, p, hitY(g, m)))
  }
  function castV() {
    const h = spell(s, 1)
    if (!gate(1, h)) return false
    if (now() < busyUntil) return false
    startCast(1, h)
    const ctx = newCtx(), ti = tier()
    recordFx({slot: 1, cast: castSeq++, events: [h.delay]})
    const cb = {kind: 'charge', x0: p.x + p.dir * 34, y0: p.y - 64, t: 0, delay: h.delay, range: h.range,
      lines: h.lines, fired: false, ctx, total: h.power, tgt: null, tx1: 0, ty1: 0, rearT: false, dead: false}
    const bm = skillModule(9, 1), rk = rank(s, 1)
    const cand = vEligible(vTrap(p, h.range, bm.trapNear[rk], bm.trapFar[rk]))
      .sort((a, b) => (b.boss - a.boss) || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
    cb.tgt = cand[0] || null
    if (cb.tgt) {
      const dx = (cb.tgt.x - p.x) * p.dir
      if (dx < 0) { cb.rearT = true; cb.tx1 = cb.tgt.x + p.dir * 24; cb.ty1 = cy(cb.tgt) }
      else { cb.tx1 = cb.tgt.x; cb.ty1 = cy(cb.tgt) }
    } else { cb.tx1 = p.x + p.dir * h.range; cb.ty1 = p.y - 64 }
    cb.x1 = cb.tx1; cb.y1 = cb.ty1
    beams.push(cb)
    // Fleet (Tier V+): staggered random visual fire, pays ZERO lines.
    if (ti >= 5) {
      const nMin = ti === 5 ? 2 : ti === 6 ? 4 : 6
      const nFire = Math.max(1, Math.ceil(nMin / 2) + Math.floor(Math.random() * (nMin - Math.ceil(nMin / 2) + 1)))
      const order = []; for (let i = 0; i < nMin; i++) order.push(i)
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
      const sizeCls = ['L', 'M', 'S']
      const models = order.map((_, i) => CRAFTS[i % 3])
      const sizes = order.map((_, i) => sizeCls[i % 3])
      const kinds = ['laser', 'rail', 'lance', 'plasma', 'shell']
      const bag = []; for (let i = 0; i < nMin; i++) bag.push(kinds[i % kinds.length])
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]] }
      const slots = []
      let prev = -1
      for (let i = 0; i < nFire; i++) {
        let t = .226 + Math.random() * .014
        if (prev >= 0 && t < prev + .015) t = prev + .015 + Math.random() * .008
        slots.push(t); prev = t
      }
      for (let i = 0; i < nMin; i++) {
        const model = models[i], szc = sizes[i]
        const base = 46 * (szc === 'L' ? 1.3 : szc === 'S' ? .7 : 1)
        let dx = (i - (nMin - 1) / 2) * 64 + (Math.random() - .5) * 22
        let dy = -196 - (i % 3) * 54 - Math.random() * 26
        dx = clamp(dx, 36 - p.x, g.zone.length - 36 - p.x)
        dy = clamp(dy, -360, -140)
        const fireIdx = order.indexOf(i)
        const willFire = fireIdx >= 0 && fireIdx < nFire
        minis.push({t0: now(), i, fireT: now() + h.delay + (willFire ? slots[fireIdx] : 9), out: 0, dead: false,
          shotT: 0, kind: bag[i], style: Math.random(), flyMax: 0, fired: false, cx: cb.x1, cy: cb.y1,
          dx, dy, ph: Math.random() * TAU, back: i % 2 === 0, model, sz: base, willFire})
        // No warp-in portal: craft scale in through their warp growth
        // (preview). v55.01 ringed every craft with the legacy galaxy
        // spiral — see the warp-out ring pop in updateMinis.
      }
    }
    return true
  }
  function miniMuzzle(mn) {
    const im = CRAFTIMG[mn.model](), W = mn.sz, H = W * (imgReady(im) ? im.naturalHeight / im.naturalWidth : .35)
    const mz = CRAFTMUZ[mn.model]
    return {x: mn.dx + (mz.x - .5) * W * (mn.model === 'fighter' ? 1 : 1), y: mn.dy + (mz.y - .5) * H, W, H}
  }
  function fireMini(mn) {
    const mz = miniMuzzle(mn), ox = p.x + mz.x, oy = p.y - 56 + mz.y
    mn.fired = true; mn.recoil = 1
    const tx = mn.cx, ty = mn.cy
    const dist = Math.hypot(tx - ox, ty - oy)
    if ((mn.kind === 'plasma' || mn.kind === 'shell') && dist / (mn.kind === 'plasma' ? 3800 : 2400) < .10) mn.kind = 'rail'
    if (mn.kind === 'plasma' || mn.kind === 'shell') {
      const spd = mn.kind === 'plasma' ? 3800 : 2400
      bolts.push({x0: ox, y0: oy, x1: tx, y1: ty, x: ox, y: oy, t: 0, fly: Math.max(.08, dist / spd), kind: mn.kind, arc: (Math.random() - .5) * 60, dead: false, trail: []})
      if (mn.kind === 'shell') blasts.push({x: ox, y: oy, life: 0, max: .3})
    } else {
      beams.push({kind: mn.kind, style: mn.style, x0: ox, y0: oy, x1: tx, y1: ty, t: 0, max: mn.kind === 'rail' ? .3 : .24, dead: false})
      lstart.push({x: ox, y: oy, life: 0, th: mn.kind === 'laser' ? 7 : mn.kind === 'rail' ? 9 : 6, ang: Math.atan2(ty - oy, tx - ox)})
      lhit.push({x: tx, y: ty, life: 0})
      flashes.push({x: ox, y: oy, r: 16, life: 0, max: .1, col: '200,230,255'})
      sparks(tx, ty, 5, CY, 130); frags(tx, ty, 2, 'glass')
      dirSparks(tx, ty, Math.atan2(ty - oy, tx - ox), 4, CY, 170)
      ringFx(tx, ty, 7, '140,210,255', .25)
    }
  }
  function updateBeams(dt) {
    for (const b of beams) {
      b.t += dt
      if (b.kind === 'charge') {
        if (Math.random() < .6) spawn({kind: 'mote', x: b.x0 + (Math.random() - .5) * 26, y: b.y0 + (Math.random() - .5) * 26,
          vx: (b.x0 - (b.x0 + (Math.random() - .5) * 26)) * 2, vy: -6, col: CY, size: 2.2, max: .4})
        if (!b.fired && b.t >= b.delay) {
          b.fired = true
          beams.push({kind: 'rail', x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, t: 0, max: .38, dead: false, main: true})
          if (fxT().echo || tier() >= 3) beams.push({kind: 'rail', x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, t: -.13, max: .38, dead: false, ghost: true})
          const hs = hsz()
          if (b.tgt && b.tgt.hp > 0 && !b.tgt.reserved) {
            pay(b.tgt, b.total, b.lines, b.ctx, 1)
            const mx = b.tgt.x, my = cy(b.tgt)
            hitPulse(mx, my, 155 * hs, '140,210,255')
            sparks(mx, my, 18, CY, 210); frags(mx, my, 6, 'crystalglass')
            flashes.push({x: mx, y: my, r: 66, life: 0, max: .18, col: '180,225,255'})
            ringFx(mx, my, 13, '140,210,255', .35)
            mhits.push({x: mx, y: my, size: 215 * hs, life: 0, max: .34, seed: Math.random() * 7})
            ringFx(mx, my, 24, '176,96,255', .4)
            for (let i = 0; i < 10; i++) spawn({kind: 'spark', x: mx + (Math.random() - .5) * 30, y: my + (Math.random() - .5) * 16,
              vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, col: '190,235,255', size: 2, max: .3})
            if (b.rearT) flashes.push({x: mx, y: my, r: 30, life: 0, max: .14, col: '255,255,255'})
          }
          if (tier() >= 7) { fissures.push({x: b.x1, y: p.y, w: 130, life: 0, max: 2.2, dir: p.dir}); if (fxT().decal) decals.push({x: b.x1, y: p.y, life: 0, max: 3.4}) }
        }
        if (b.t > b.delay + .05) b.dead = true
      } else if (b.t > b.max) b.dead = true
    }
    beams = beams.filter(b => !b.dead)
  }
  function updateMinis(dt) {
    const t = now()
    for (const mn of minis) {
      const age = t - mn.t0
      if (!mn.fired && t >= mn.fireT) fireMini(mn)
      if (!mn.out && mn.fired && t >= mn.fireT + .42) { mn.out = t; portals.push({kind: 'ring', x: p.x + mn.dx, y: p.y - 56 + mn.dy, r: 15, life: 0, max: .4}) }
      if (mn.out && t > mn.out + .14) mn.dead = true
      if (age > 3) mn.dead = true
    }
    minis = minis.filter(mn => !mn.dead)
    void dt
  }
  function updateBolts(dt) {
    for (const bo of bolts) {
      bo.t += dt
      const u = Math.min(1, bo.t / bo.fly)
      bo.x = bo.x0 + (bo.x1 - bo.x0) * u
      bo.y = bo.y0 + (bo.y1 - bo.y0) * u + Math.sin(u * Math.PI) * bo.arc
      bo.trail.push({x: bo.x, y: bo.y, life: 0}); if (bo.trail.length > 18) bo.trail.shift()
      if (u >= 1) {
        bo.dead = true
        flashes.push({x: bo.x1, y: bo.y1, r: bo.kind === 'shell' ? 40 : 26, life: 0, max: .14, col: '255,220,170'})
        sparks(bo.x1, bo.y1, bo.kind === 'shell' ? 12 : 8, '255,190,90', 200)
        if (bo.kind === 'shell') { spawnSBoom(bo.x1, bo.y1, 170 * hsz()); frags(bo.x1, bo.y1, 4, 'rockmetal') }
        else { ringFx(bo.x1, bo.y1, 10, '255,190,90', .3); beams.push({kind: 'ember', x0: bo.x1, y0: bo.y1, x1: bo.x1, y1: bo.y1, t: -.09, max: .2, dead: false}) }
        dust(bo.x1, p.y, 3)
      }
    }
    bolts = bolts.filter(b => !b.dead)
  }

  // ---------- B · Gravity Flux ----------
  function castB(auto = false) {
    const h = spell(s, 2)
    if (!gate(2, h)) return false
    // v57.00: the auto-cast skips the busyUntil gate (her Z chain keeps it
    // hot while she attacks — that is exactly when MT2 must fire) and
    // startCast's attack lock; the dome itself is unchanged.
    if ((!auto && now() < busyUntil) || grav || (s.skillCD?.[2] || 0) > 0) return false
    if (auto) { s.mp -= h.mp; g.showCast?.(2); g.emit('skill', 2); g.emit('save') } else startCast(2, h)
    s.skillCD[2] = h.cooldown
    const ctx = newCtx(), ti = tier(), bm = skillModule(9, 2), r = rank(s, 2)
    recordFx({slot: 2, cast: castSeq++, events: [1]})
    // v57.00: the field is centred on HER (was +90 forward) and reaches
    // the standard range vertically as well as horizontally.
    const cx = p.x, radius = bm.fieldRadius[r]
    const field = g.enemies.filter(m => alive(m) && Math.abs(m.x - cx) <= radius && Math.abs(hitY(g, m) - p.y) <= h.range)
      .sort((a, b) => Math.hypot(a.x - cx, hitY(g, a) - p.y) - Math.hypot(b.x - cx, hitY(g, b) - p.y)).slice(0, h.targets)
    const list = field.map(m => ({m, sy: m.y, ox: m.x, gx: cx + (m.x - cx) * .22, lifted: false}))
    // Held for the whole lift, the Pinkypen way (grabbed + stun): the
    // shared patrol/movement system must not re-anchor or roam a mob
    // while the dome owns its position. Bosses are never flagged.
    for (const e of list) if (!e.m.boss) { e.m.reserved = true; e.m.grabbed = true; e.m.stun = Math.max(e.m.stun || 0, 1.1); e.lifted = true }
    grav = {list, cx, groundY: p.y, radius, t: 0, lift: bm.liftHeight[r], hold: bm.holdSeconds, lines: h.lines,
      total: h.power, ctx, slammed: false, delay: h.delay, flexT: null, boss: list.some(e => e.m.boss), dir: p.dir, tier: ti}
    return true
  }
  function updateGrav(dt) {
    if (!grav) return
    const gv = grav; gv.t += dt
    const H = domeHeightAt(gv), hs = hsz()
    // Convergence + lift (non-bosses only; bosses never move).
    for (const e of gv.list) {
      if (e.m.boss) continue
      if (!gv.slammed) { e.m.grabbed = true; e.m.stun = Math.max(e.m.stun || 0, .25) }
      if (gv.t > .2 && !gv.slammed) {
        const dx = e.gx - e.m.x
        e.m.x += clamp(dx * Math.min(1, dt * 4.2), -400 * dt, 400 * dt)
      }
      let liftOff = gv.lift * H.B
      if (gv.t >= .65 && gv.t < .9) liftOff += Math.sin((gv.t - .65) / .25 * Math.PI * 2) * 3
      if (!gv.slammed) e.m.y = e.sy - liftOff
    }
    if (Math.random() < .4) { const a = Math.random() * TAU, rr = Math.random() * gv.radius * .8
      spawn({kind: 'mote', x: gv.cx + Math.cos(a) * rr, y: gv.groundY - 30 - Math.random() * 90, vx: 0, vy: -14, col: CY, size: 2.2, max: .6}) }
    if (gv.tier >= 6 && Math.random() < .3) { const a = Math.random() * TAU
      spawn({kind: 'orbit', cx: gv.cx, cy: gv.groundY - 60, a, r: gv.radius * .8, spd: 2.2, x: 0, y: 0, col: CY, size: 3, max: .8, ground: gv.groundY, frag: Math.floor(Math.random() * 5)}) }
    if (!gv.slammed && gv.t >= 1) {
      gv.slammed = true
      hexshocks.push({x: gv.cx, y: gv.groundY, w: gv.radius * 2.3, life: 0, max: .5, seed: Math.random() * 7})
      for (const e of gv.list) {
        e.m.y = e.sy
        if (!e.m.boss) { e.m.reserved = false; e.m.grabbed = false }
        if (e.m.hp > 0) {
          pay(e.m, gv.total, gv.lines, gv.ctx, 2)
          hitPulse(e.m.x, cy(e.m), 74 * hs, '120,200,255')
          frags(e.m.x, e.m.y - 10, 3, 'crystalglass')
        }
        dust(e.m.x, e.m.y, 4)
      }
      if (gv.tier >= 5) spawnShards(gv.cx, gv.groundY - 60)
      flashes.push({x: gv.cx, y: gv.groundY - 30, r: gv.radius * .5, life: 0, max: .2, col: '150,220,255'})
      ringFx(gv.cx, gv.groundY - 4, gv.radius * .3, '140,210,255', .45, true)
    }
    if (gv.t >= 1.45) { for (const e of gv.list) if (!e.m.boss) { e.m.reserved = false; e.m.grabbed = false } grav = null }
  }
  // ---------- D · Satellite Crash ----------
  function castD() {
    const h = spell(s, 5)
    if (!gate(5, h)) return false
    if (now() < busyUntil || crash || (s.skillCD?.[5] || 0) > 0) return false
    startCast(5, h); s.skillCD[5] = h.cooldown
    const ctx = newCtx(), ti = tier(), dm = skillModule(9, 5), row = stageRow(9, 5, rank(s, 5))
    recordFx({slot: 5, cast: castSeq++, events: [dm.fall || 2.1]})
    crash = {cx: p.x, groundY: p.y, width: row.width, t: 0, fall: dm.fall || 2.1, lines: h.lines, total: h.power,
      cap: h.targets, ctx, impacted: false, wreck: 0, tier: ti, broke: false,
      echo: ti >= 7 ? {x: clamp(p.x + (Math.random() < .5 ? -1 : 1) * (120 + Math.random() * 120), 60, g.zone.length - 60), t0: 1.65, fall: .8, impacted: false, wreck: 0} : null}
    return true
  }
  function updateCrash(dt) {
    if (!crash) return
    const cr = crash; cr.t += dt
    const hs = hsz(), u = clamp(cr.t / cr.fall, 0, 1)
    // Gravity gather: in-disc mobs drift toward the centre; bosses at
    // a third of the rate. Pays NOTHING — payment waits for impact.
    if (!cr.impacted) {
      for (const m of g.enemies) {
        if (!alive(m) || Math.abs(m.x - cr.cx) > cr.width / 2 || Math.abs(hitY(g, m) - cr.groundY) > 135) continue
        const dx = cr.cx - m.x, rate = m.boss ? 45 : 135
        m.x += clamp(dx * Math.min(1, dt * 2.2), -rate * dt, rate * dt)
      }
      if (cr.tier >= 5 && Math.random() < .5) { const fx = cr.cx + (Math.random() - .5) * cr.width * 1.4
        spawn({kind: 'frag', frag: Math.floor(Math.random() * 5), x: fx, y: cr.groundY - 420 - Math.random() * 160, vx: (Math.random() - .5) * 30,
          vy: 190 + Math.random() * 90, rot: Math.random() * TAU, vr: (Math.random() - .5) * 8, size: 6 + Math.random() * 7,
          max: 1.6, ground: cr.groundY, grav: 0, flip: Math.random() < .5, settled: 0}) }
      if (Math.random() < .4) spawn({kind: 'mote', x: cr.cx + (Math.random() - .5) * cr.width, y: cr.groundY - 20 - Math.random() * 120,
        vx: 0, vy: -16, col: '255,170,80', size: 2.4, max: .7})
      // Descent dressing: streaks, hull debris, smoke.
      const sx = cr.cx, sy = cr.groundY - 700 + 700 * Math.pow(u, 1.6)
      if (u > 0 && Math.random() < .7) spawn({kind: 'streak', x: sx + (Math.random() - .5) * 240, y: sy - 60 - Math.random() * 160,
        vx: 0, vy: 340, col: '255,180,90', size: 2.4, max: .4})
      if (u > .1 && Math.random() < .55) spawn({kind: 'frag', frag: [0, 1, 4][Math.floor(Math.random() * 3)], x: sx + (Math.random() - .5) * 200,
        y: sy + (Math.random() - .5) * 80, vx: (Math.random() - .5) * 90, vy: 120 + Math.random() * 80, rot: Math.random() * TAU,
        vr: (Math.random() - .5) * 9, size: 7 + Math.random() * 8, max: 1.1, ground: cr.groundY, grav: 300, flip: Math.random() < .5, settled: 0, burn: 1})
      if (u > .3 && Math.random() < .5) spawn({kind: 'smoke', x: sx + (Math.random() - .5) * 150, y: sy - 30, vx: (Math.random() - .5) * 26,
        vy: -26 - Math.random() * 22, col: '120,110,105', size: 20 + Math.random() * 22, max: 1 + Math.random() * .7})
    }
    if (!cr.impacted && u >= 1) {
      cr.impacted = true; cr.wreck = 0
      // Pass 17: centre lifted to gy - 13% of size — the ball erupts
      // from the impact point instead of hanging half-buried through it.
      spawnBoom(cr.cx, cr.groundY - Math.round(cr.width * .95 * .13), cr.width * .95, 'main', cr.groundY)
      spawnSatPieces(cr.cx, cr.groundY - 70, 9, 1, cr.groundY)
      const list = g.enemies.filter(m => alive(m) && Math.abs(m.x - cr.cx) <= cr.width / 2 && Math.abs(hitY(g, m) - cr.groundY) <= 135)
        .sort((a, b) => Math.abs(a.x - cr.cx) - Math.abs(b.x - cr.cx)).slice(0, cr.cap)
      list.forEach((m, mi) => {
        pay(m, cr.total, cr.lines, cr.ctx, 5)
        hitPulse(m.x, cy(m), 90 * hs, '255,170,80')
        if (mi < 6) spawnBoom(m.x, cy(m), 175 * hs, 'mob', m.y)
      })
      ringFx(cr.cx, cr.groundY - 6, cr.width * .24, '255,190,90', .5, true)
      ringFx(cr.cx, cr.groundY - 6, cr.width * .1, '255,240,200', .35, true)
      if (cr.tier >= 7) fissures.push({x: cr.cx, y: cr.groundY, w: cr.width * .8, life: 0, max: 2.6, dir: 1})
      debris(cr.cx, cr.groundY - 20, cr.groundY, 12, true)
      dust(cr.cx, cr.groundY, 12, cr.width * .7)
      frags(cr.cx, cr.groundY - 30, 8, 'rockmetal', true)
      // Pass 17: D's scorch is the crater the explosion leaves behind —
      // .80 of the hitbox width, 2.8s, drawn big (17px at .62).
      if (fxT().decal) decals.push({x: cr.cx, y: cr.groundY, w: cr.width * .8, life: 0, max: 2.8, big: 1})
    }
    if (cr.impacted) cr.wreck += dt
    if (cr.echo && !cr.echo.impacted && cr.t >= cr.echo.t0 + cr.echo.fall) {
      // Tier VII echo chunk: VISUAL ONLY — pays zero lines, spawns no
      // damage numbers, by explicit ruling.
      cr.echo.impacted = true; cr.echo.wreck = 0
      spawnBoom(cr.echo.x, cr.groundY - 39, 300, 'echo', cr.groundY) // Pass 17: centre lift matches the main boom's 13%-of-size rule
      spawnSatPieces(cr.echo.x, cr.groundY - 40, 5, .45, cr.groundY)
      ringFx(cr.echo.x, cr.groundY - 6, 70, '255,190,90', .45, true)
      frags(cr.echo.x, cr.groundY - 20, 5, 'rockmetal')
      dust(cr.echo.x, cr.groundY, 8, 160)
      flashes.push({x: cr.echo.x, y: cr.groundY - 40, r: 90, life: 0, max: .16, col: '255,220,170'})
    }
    if (cr.echo?.impacted) cr.echo.wreck += dt
    if (cr.t > cr.fall + 2.6) crash = null
  }
  // ---------- C · Wormhole ----------
  // v56.16: the Tier VII blink-chain config, shared by castC and the
  // kit's combo accessors (which feed the hotbar mobility counter).
  function cChainCfg() {
    const cm = skillModule(9, 7)
    return tier() >= (cm.chain?.minTier || 7) ? cm.chain : null
  }
  function castC(input = {}) {
    const m = mobility(s)
    if (!m.ready) { g.cue('Mobility unlocks at Lv. 10'); return false }
    if (g.status !== 'play' || p.action || (s.motionCD || 0) > 0 || p.motion) return false
    if (s.mp < m.cost) { g.cue('Need ' + m.cost + ' MP'); return false }
    const chainCfg = cChainCfg()
    let chainN = 1
    if (chainCfg) {
      if (cChain && now() <= cChain.exp) chainN = Math.min(chainCfg.steps, cChain.n + 1)
      cChain = {n: chainN, exp: now() + (chainCfg.window || .6)}
    }
    s.mp -= m.cost
    const d = input.left ? -1 : input.right ? 1 : p.dir
    const fx0 = p.x, fy0 = p.y
    const nx = clamp(p.x + d * m.distance, 36, g.zone.length - 52)
    p.x = nx; s.x = p.x; p.dir = d; g.started = true
    portals.push({x: fx0, y: fy0 - 62, r: 46 + 7 * (chainN - 1), life: 0, max: .34, chain: chainN})
    portals.push({x: nx, y: p.y - 62, r: 46 + 7 * (chainN - 1), life: 0, max: .34, chain: chainN})
    afters.push({x: fx0, y: fy0, face: p.dir, life: 0, max: .25, toX: nx})
    for (let i = 0; i < 10 + 5 * (chainN - 1); i++) { const u = Math.random()
      spawn({kind: 'streak', x: fx0 + (nx - fx0) * u, y: fy0 - 58 + (Math.random() - .5) * 44, vx: p.dir * 120, vy: 0, col: CY, size: 2.2, max: .3}) }
    hitPulse(nx, p.y - 58, 54 + 9 * (chainN - 1), '140,210,255')
    frags(nx, p.y - 40, 3, 'crystal')
    if (chainN >= 2) ringFx(nx, p.y - 58, 12 + 4 * chainN, '140,210,255', .3)
    if (chainCfg && chainN < chainCfg.steps) s.motionCD = 0
    else { s.motionCD = m.cooldown; cChain = null }
    // v56.16: Wormhole never called showCast at all, so its callout
    // stayed blank. Tier VII shows the blink-chain count; below Tier
    // VII it is a plain callout with no count.
    if (chainCfg) g.showCast?.(7, chainN, chainCfg.steps)
    else g.showCast?.(7)
    g.emit('skill', 7); g.emit('save')
    void input
    return true
  }
  // ---------- A · Phase Amplification / S · Shakebubu ----------
  function castA() {
    const h = spell(s, 3)
    if (!gate(3, h)) return false
    if ((s.skillCD?.[3] || 0) > 0) return false
    startCast(3, h); s.skillCD[3] = h.cooldown
    s.boosts[0] = h.duration; phaseT = now()
    recordFx({slot: 3, cast: castSeq++, events: [0]})
    portals.push({x: p.x, y: p.y - 58, r: 34, life: 0, max: .3})
    return true
  }
  function castS() {
    const h = spell(s, 4)
    if (!gate(4, h)) return false
    if ((s.skillCD?.[4] || 0) > 0) return false
    startCast(4, h); s.skillCD[4] = h.cooldown
    s.boosts[1] = h.duration ?? stageRow(9, 4, rank(s, 4))?.duration ?? 16; satTimer = 0; satT = 0; zapShooter = 0
    recordFx({slot: 4, cast: castSeq++, events: [0]})
    portals.push({x: p.x, y: p.y - 158, r: 40, life: 0, max: .34})
    return true
  }
  function updateSatellite(dt) {
    const active = (s.boosts?.[1] || 0) > 0
    if (active) satT += dt
    if (prevSat && !active) portals.push({x: p.x, y: p.y - 158, r: 26, life: 0, max: .3})
    prevSat = active
    if (!active) return
    const h = spell(s, 4)
    satTimer -= dt
    if (satTimer > 0) return
    satTimer = 1.1
    const roster = famRoster(tier()), n = roster.length
    const shooter = zapShooter % n, sp = famPos(p, satT, shooter, n)
    const inR = m => Math.hypot(m.x - p.x, (hitY(g, m) - m.w * .46) - (p.y - 52)) <= h.range && Math.abs(hitY(g, m) - p.y) <= 170
    const cands = g.enemies.filter(m => alive(m) && inR(m))
    if (!cands.length) return
    // Psychic Mark preference: a marked mob in range is zapped first;
    // otherwise the nearest, exactly as shipped.
    cands.sort((a, b) => (((b._markT || 0) > 0) - ((a._markT || 0) > 0)) ||
      (Math.hypot(a.x - p.x, cy(a) - p.y) - Math.hypot(b.x - p.x, cy(b) - p.y)))
    const m = cands[0], marked = (m._markT || 0) > 0
    beams.push({kind: 'zap', x0: sp.x, y0: sp.y, x1: m.x, y1: cy(m), t: 0, max: .18, seed: Math.random() * 7, dead: false})
    pay(m, h.power, h.lines, newCtx(), 4)
    hitPulse(m.x, cy(m), 60 * hsz(), '176,96,255')
    frags(m.x, cy(m), 2, 'glass')
    if (marked) { ringFx(m.x, cy(m), 16, '176,96,255', .35); flashes.push({x: m.x, y: cy(m), r: 34, life: 0, max: .16, col: '176,96,255'})
      zglint(m.x, cy(m) - 8, true); zglint(m.x, cy(m) + 6, false) }
    zapShooter++; satKick = now()
  }
  // ---------- levitation (B + D, ruled IN) ----------
  function levOffset() {
    let lev = 0
    if (grav) lev = Math.max(lev, 175 * domeHeightAt(grav).B)
    if (crash) { const cr = crash, c = Math.min(1, cr.t / .5) * (cr.impacted ? Math.max(0, 1 - cr.wreck / 2.2) : 1); lev = Math.max(lev, 185 * c) }
    return lev
  }
  // ---------- main update ----------
  function update(dt) {
    for (const rec of fxRecords) rec.t += dt
    fxRecords = fxRecords.filter(r => r.t < 6)
    for (const m of g.enemies) if (m._markT > 0) m._markT = Math.max(0, m._markT - dt)
    if (cChain && now() > cChain.exp) { cChain = null; if ((s.motionCD || 0) <= 0) s.motionCD = mobility(s).cooldown || .8 }
    // v55.04 (D6): updateZform runs BEFORE the buffered auto-cast, so a
    // formation due this frame launches before any new cast can replace it.
    updateZform(dt)
    if (wantChain && now() >= busyUntil) { wantChain = false; castZ() }
    for (const pr of projs) updateProj(pr, dt)
    projs = projs.filter(pr => !pr.dead)
    for (const pn of pens) updatePen(pn, dt)
    pens = pens.filter(pn => !pn.dead || (pn.escs && pn.escs.some(e => !e.dead)))
    if (zform?.kind === 'pen' && zform.t >= zform.pull + zform.charge) { /* launched in updateZform */ }
    for (const w of waves) updateWave(w, dt)
    waves = waves.filter(w => !w.dead)
    updateBeams(dt); updateMinis(dt); updateBolts(dt)
    updateGrav(dt); updateCrash(dt); updateSatellite(dt)
    for (const pt of particles) {
      pt.life += dt
      if (pt.kind === 'orbit') { pt.a += pt.spd * dt; pt.x = pt.cx + Math.cos(pt.a) * pt.r; pt.y = pt.cy + Math.sin(pt.a) * pt.r * .3; continue }
      pt.x += (pt.vx || 0) * dt; pt.y += (pt.vy || 0) * dt
      if (pt.grav) { if (pt.settled > 0) { pt.settled += dt; pt.vx = 0; pt.vy = 0 } else { pt.vy += pt.grav * dt
        if (pt.ground !== undefined && pt.y >= pt.ground - 2 && pt.vy > 0) { pt.y = pt.ground - 2; pt.settled = .0001; pt.rot += pt.vr * dt } } }
      if (pt.vr) pt.rot += pt.vr * dt
    }
    particles = particles.filter(pt => pt.life < pt.max)
    for (const a of [flashes, rings, slashes, portals, decals, scorch, fissures, scars, hexshocks, smears, afters, blasts, lstart, lhit, mhits, sbooms]) for (const o of a) o.life += dt
    flashes = flashes.filter(o => o.life < o.max); rings = rings.filter(o => o.life < o.max)
    slashes = slashes.filter(o => o.life < o.max); portals = portals.filter(o => o.life < o.max)
    decals = decals.filter(o => o.life < o.max); scorch = scorch.filter(o => o.life < o.max)
    fissures = fissures.filter(o => o.life < o.max); scars = scars.filter(o => o.life < o.max)
    hexshocks = hexshocks.filter(o => o.life < o.max); smears = smears.filter(o => o.life < o.max)
    afters = afters.filter(o => o.life < o.max); blasts = blasts.filter(o => o.life < o.max)
    lstart = lstart.filter(o => o.life < .2); lhit = lhit.filter(o => o.life < .3)
    mhits = mhits.filter(o => o.life < o.max); sbooms = sbooms.filter(o => o.life < o.max)
    for (const xf of xfin) xf.life += dt
    xfin = xfin.filter(o => o.life < o.max)
    for (const b of booms) b.life += dt
    booms = booms.filter(o => o.life < o.max)
    // Pass 15: embers keep spewing through the D boom's bloom + decay.
    for (const b of booms) { if (b.life > .04 && b.life < .95 * (b.kind === 'main' ? 1 : b.kind === 'echo' ? .68 : .5) && Math.random() < dt * 30) {
      const a2 = Math.random() * TAU, v = 40 + Math.random() * 130
      spawn({kind: 'spark', x: b.x + (Math.random() - .5) * b.size * .3, y: b.y + (Math.random() - .5) * b.size * .2,
        vx: Math.cos(a2) * v, vy: Math.sin(a2) * v - 30, col: Math.random() < .5 ? '255,150,60' : '255,190,90', size: 2 + Math.random() * 2, max: .35}) } }
    // Pass 16: shell-boom layer joins — as the staged explosion grows,
    // new systems switch on at stage boundaries (bloom-entry spark
    // spray, peak ring + fragments + embers, decay smoke puffs).
    for (const sb of sbooms) { const stg = sboomStage(sb).stage
      if (stg > sb.stg) { sb.stg = stg
        if (stg === 1) sparks(sb.x, sb.y, 6, '255,190,90', 205)
        if (stg === 2) { rings.push({x: sb.x, y: sb.y, r: sb.size * .13, max: .38, life: 0, col: '255,190,90', w: 2, flat: 0}); frags(sb.x, sb.y, 4, 'mix')
          for (let i = 0; i < 5; i++) spawn({kind: 'spark', x: sb.x, y: sb.y, vx: (Math.random() - .5) * 90, vy: -36 - Math.random() * 70, col: '255,170,80', size: 1.8, max: .55}) }
        if (stg === 3) { for (let i = 0; i < 5; i++) spawn({kind: 'dust', x: sb.x + (Math.random() - .5) * sb.size * .42, y: sb.y + (Math.random() - .5) * sb.size * .2,
          vx: (Math.random() - .5) * 32, vy: -16 - Math.random() * 24, col: '128,118,140', size: 11 + Math.random() * 9, max: .6 + Math.random() * .3}) } } }
    for (const sh of shards) { sh.life += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.vy += 420 * dt; sh.rot += sh.vr * dt }
    shards = shards.filter(sh => sh.life < sh.max)
  }
  function resetFx() {
    if (grav) for (const e of grav.list) { e.m.y = e.sy; e.m.x = e.ox; if (!e.m.boss) { e.m.reserved = false; e.m.grabbed = false } }
    for (const m of g.enemies) if (m._markT) m._markT = 0
    busyUntil = 0; chainStage = 0; chainUntil = 0; wantChain = false; zLastCall = -Infinity
    zform = null; projs = []; pens = []; waves = []; beams = []; minis = []; bolts = []
    particles = []; flashes = []; rings = []; slashes = []; portals = []; decals = []; scorch = []; fissures = []
    scars = []; shards = []; hexshocks = []; smears = []; afters = []; blasts = []; lstart = []; lhit = []
    mhits = []; booms = []; sbooms = []; xfin = []
    grav = null; crash = null; satTimer = 0; satT = 0; zapShooter = 0; prevSat = false; cChain = null; fxRecords = []; phaseT = -Infinity
  }
  const cast = (slot, input) => slot === 6 ? castZ() : slot === 0 ? castX() : slot === 1 ? castV() :
    slot === 2 ? castB() : slot === 3 ? castA() : slot === 4 ? castS() : slot === 5 ? castD() :
    slot === 7 ? castC(input) : false

  // ---------- paint helpers ----------
  // v56.31 (PERF.md Lever 6): bloom() runs many times per frame across
  // the kit. Its falloff is fixed — only the colour is — so the
  // gradient is built once per colour in unit space (alpha-1 stops)
  // and the per-call alpha folds into globalAlpha for the fill, which
  // composites identically (stop alpha x globalAlpha). The transform
  // positions/scales the unit gradient; the painted disc is unchanged.
  const bloomGradCache = new Map()
  const spillGradCache = new WeakMap()
  function bloom(c, x, y, r, col, a) {
    if (!(r > 0)) return
    let gr = bloomGradCache.get(col)
    if (!gr) {
      gr = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(1, 'rgba(' + col + ',0)')
      if (bloomGradCache.size >= 32) bloomGradCache.delete(bloomGradCache.keys().next().value)
      bloomGradCache.set(col, gr)
    }
    c.save(); c.translate(x, y); c.scale(r, r); c.globalAlpha *= a
    c.fillStyle = gr; c.fillRect(-1, -1, 2, 2); c.restore()
  }
  function washE(c, x, y, rx, ry, col, a) {
    c.save(); c.translate(x, y); c.scale(1, ry / rx); bloom(c, 0, 0, rx, col, a); c.restore()
  }
  // Four-point sparkle (✦) path: N/E/S/W points joined by quadratic
  // edges whose control points sit near the centre (k = .16), which
  // bows every edge inward — the concave sparkle silhouette. (v56.14:
  // traces the path only; the caller fills it.)
  function starPath(c, x, y, rx, ry) {
    const kx = .16 * rx, ky = .16 * ry
    c.beginPath()
    c.moveTo(x, y - ry)
    c.quadraticCurveTo(x + kx, y - ky, x + rx, y)
    c.quadraticCurveTo(x + kx, y + ky, x, y + ry)
    c.quadraticCurveTo(x - kx, y + ky, x - rx, y)
    c.quadraticCurveTo(x - kx, y - ky, x, y - ry)
    c.closePath()
  }
  // Textured weapon streak, preview recipe (drawTrailTex): per segment
  // the freshness f runs 0 at the oldest sample to 1 at the head; width
  // = w0 * f^.75, alpha = f^1.6 * .5 * aMul, and the streak texture is
  // drawn at 3.2x the nominal width in height so it reads as a bright
  // textured ribbon. (v55.01 drew it squashed to 1x height with a
  // linear fade — the faint hairlines of the audit.)
  function drawTrailTex(c, pts, w0, aMul, depSign, lifeMax) {
    const im = FX.trail; if (!imgReady(im) || pts.length < 2) return
    const n = pts.length
    for (let i = 1; i < n; i++) {
      const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy)
      if (len < 1) continue
      const f = i / (n - 1)
      if (f <= .04) continue
      const wdt = w0 * Math.pow(f, .75) + .5
      c.save(); c.translate(mx, my); c.rotate(Math.atan2(dy, dx)); if (depSign < 0) c.scale(1, -1)
      c.globalAlpha = Math.pow(f, 1.6) * .5 * aMul
      c.drawImage(im, -len * .4, -wdt * 1.6, len * 2, wdt * 3.2)
      c.restore()
    }
    c.globalAlpha = 1
    void lifeMax
  }
  function drawImgC(c, im, x, y, w, a, rot, flip) {
    if (!imgReady(im)) return
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (flip) c.scale(-1, 1)
    c.globalAlpha = a === undefined ? 1 : a
    c.drawImage(im, -w / 2, -w * im.naturalHeight / im.naturalWidth / 2, w, w * im.naturalHeight / im.naturalWidth)
    c.restore(); c.globalAlpha = 1
  }
  function weaponDraw(c, type, x, y, rot, len, a, ghost) {
    const im = ghost ? ghostImg(type, ghost) : FX[type]
    if (!im || (im.naturalWidth === undefined ? !im.width : !im.naturalWidth)) return
    const wdt = len, hgt = len * (im.naturalHeight ? im.naturalHeight / im.naturalWidth : im.height / im.width)
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a === undefined ? 1 : a
    // v55.02 (Z audit Z-3): CENTRE-anchored like the preview's drawWep —
    // the old -0.1 back-anchor shifted every weapon's visual centre
    // 0.4*len along its rotation, floating the whole Z formation
    // ~+31px toward facing / ~-18px up from her body at Tier VII.
    c.drawImage(im, -wdt / 2, -hgt / 2, wdt, hgt)
    c.restore(); c.globalAlpha = 1
  }
  function satDraw(c, x, y, wdt, rot, a) {
    const im = FX.sat; if (!imgReady(im)) return
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.globalAlpha = a === undefined ? 1 : a
    c.drawImage(im, -wdt / 2, -wdt * im.naturalHeight / im.naturalWidth / 2, wdt, wdt * im.naturalHeight / im.naturalWidth)
    c.restore(); c.globalAlpha = 1
  }
  // Staged booms, preview recipe (Pass 15/16 staging, Pass 17 anti-rigid
  // retune, Pass 18 four-piece fire art): body A crossfades into body B
  // (the churn), the shell fringes additively, the white-hot core blooms
  // first and dies early — all layers FB3Y-squashed — then smokecloud
  // billows over the shrinking fire in TWO layers. (v55.01 read fields
  // boomStage never returns — fireW/smokeW/coreA — so nothing painted.)
  function drawBoomLayer(c, b, im, sMul, rot, alpha, gco, wX, wY) {
    if (!imgReady(im) || alpha <= .01) return
    const w = sMul, h = w * im.naturalHeight / im.naturalWidth * FB3Y
    c.save(); if (gco) c.globalCompositeOperation = gco; c.globalAlpha = Math.min(1, alpha)
    c.translate(b.x, b.y); c.rotate(rot); c.scale(wX || 1, wY || 1)
    c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); c.globalAlpha = 1
  }
  function paintBoom(c, b) {
    const st = boomStage(b), L = boomLayers(b), imS = FX.smokecloud
    const ts = b.kind === 'main' ? 1 : b.kind === 'echo' ? .68 : .5
    if (st.fireA > .01 && imgReady(FX.fireball3a)) {
      const sz = b.size * st.fireS * (1 + .03 * Math.sin(b.life * 29 + b.seed))
      // Pass 17: slow rotation (.45 -> .14 rad/s) + turbulent bulge
      // wobble; body B pulses out of phase with A.
      const wx = 1 + .045 * Math.sin(b.life * 6.1 + b.seed * 3), wy = 1 + .06 * Math.sin(b.life * 4.7 + b.seed * 5)
      const wxB = 1 + .045 * Math.sin(b.life * 5.3 + b.seed * 3 + 2.7), wyB = 1 + .06 * Math.sin(b.life * 4.1 + b.seed * 5 + 1.9)
      // Layer stack (bottom -> top): body A -> body B -> shell -> core.
      drawBoomLayer(c, b, FX.fireball3a, sz, b.rot + b.life * .14, .97 * st.fireA * L.aA, null, wx, wy)
      drawBoomLayer(c, b, FX.fireball3b, sz * 1.04, b.rot + .5 - b.life * .11, .97 * st.fireA * L.bA, null, wxB, wyB)
      drawBoomLayer(c, b, FX.fireball3shell, sz * L.shellS, b.rot - b.life * .09, .55 * st.bright * st.fireA, 'lighter', wx, wy)
      if (L.coreA > .01 && imgReady(FX.fireball3core)) {
        const cw = b.size * L.coreAbs, ch = cw * FX.fireball3core.naturalHeight / FX.fireball3core.naturalWidth * FB3Y
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = L.coreA * Math.min(1, st.fireA + .15)
        c.translate(b.x, b.y); c.rotate(b.rot - b.life * .2)
        c.drawImage(FX.fireball3core, -cw / 2, -ch / 2, cw, ch); c.restore(); c.globalAlpha = 1 }
      // Pass 17: white-hot ignition core over the first .12 stage-s.
      if (b.life / ts < .12) bloom(c, b.x, b.y, b.size * .42, '255,244,214', .5 * (1 - (b.life / ts) / .12))
      // Pass 17: ground light spill at the base while the fire burns.
      if (st.fireA > .05) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .20 * st.fireA * (0.4 + 0.6 * st.bright)
        c.translate(b.x, (b.gy != null ? b.gy : b.y) + 3); c.scale(1, .16)
        // v56.31: the spill gradient's stops are constant and b.size
        // never changes over a boom's life — build it once per boom.
        let gg = spillGradCache.get(b)
        if (!gg) {
          gg = c.createRadialGradient(0, 0, 2, 0, 0, b.size * .52)
          gg.addColorStop(0, 'rgba(255,176,84,.85)'); gg.addColorStop(1, 'rgba(255,176,84,0)')
          spillGradCache.set(b, gg)
        }
        c.fillStyle = gg; c.beginPath(); c.arc(0, 0, b.size * .52, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1 }
    }
    if (st.smokeA > .01 && imgReady(imS)) {
      const sw = b.size * 1.06 * st.smokeS, sh = sw * imS.naturalHeight / imS.naturalWidth
      c.save(); c.globalAlpha = st.smokeA; c.translate(b.x, b.y - b.size * .16 + st.smokeY); c.rotate(Math.sin(b.seed + b.life * .3) * .05)
      c.drawImage(imS, -sw / 2, -sh / 2, sw, sh); c.restore()
      // Pass 17: second smoke layer (.68x, offset, counter-drifting,
      // .55 alpha) — a mass with parallax, not one scaling sticker.
      const sw2 = sw * .68, sh2 = sw2 * imS.naturalHeight / imS.naturalWidth
      c.save(); c.globalAlpha = st.smokeA * .55; c.translate(b.x - b.size * .09, b.y - b.size * .22 + st.smokeY * 1.25); c.rotate(-Math.sin(b.seed + b.life * .22) * .07)
      c.drawImage(imS, -sw2 / 2, -sh2 / 2, sw2, sh2); c.restore()
    }
    c.globalAlpha = 1
  }
  function paintSBoom(c, b) {
    const st = sboomStage(b), L = sboomLayers(b), imS = FX.smokecloud
    if (st.fireA > .01 && imgReady(FX.fireball3a)) {
      const sz = b.size * st.fireS * (1 + .03 * Math.sin(b.life * 31 + b.seed))
      // Pass 17: rotation .5 -> .16 rad/s + bulge wobble, as D.
      const wx = 1 + .045 * Math.sin(b.life * 6.3 + b.seed * 3), wy = 1 + .06 * Math.sin(b.life * 4.9 + b.seed * 5)
      const wxB = 1 + .045 * Math.sin(b.life * 5.5 + b.seed * 3 + 2.7), wyB = 1 + .06 * Math.sin(b.life * 4.3 + b.seed * 5 + 1.9)
      // Pass 18: shells ride the same 4-piece set as D.
      drawBoomLayer(c, b, FX.fireball3a, sz, b.rot + b.life * .16, .97 * st.fireA * L.aA, null, wx, wy)
      drawBoomLayer(c, b, FX.fireball3b, sz * 1.04, b.rot + .5 - b.life * .13, .97 * st.fireA * L.bA, null, wxB, wyB)
      drawBoomLayer(c, b, FX.fireball3shell, sz * L.shellS, b.rot - b.life * .1, .55 * st.bright * st.fireA, 'lighter', wx, wy)
      if (L.coreA > .01 && imgReady(FX.fireball3core)) {
        const cw = b.size * L.coreAbs, ch = cw * FX.fireball3core.naturalHeight / FX.fireball3core.naturalWidth * FB3Y
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = L.coreA * Math.min(1, st.fireA + .15)
        c.translate(b.x, b.y); c.rotate(b.rot - b.life * .22)
        c.drawImage(FX.fireball3core, -cw / 2, -ch / 2, cw, ch); c.restore(); c.globalAlpha = 1 }
    }
    if (st.smokeA > .01 && imgReady(imS)) {
      const sw = b.size * 1.05 * st.smokeS, sh = sw * imS.naturalHeight / imS.naturalWidth
      c.save(); c.globalAlpha = st.smokeA; c.translate(b.x, b.y - b.size * .15 + st.smokeY); c.rotate(Math.sin(b.seed + b.life * .3) * .05)
      c.drawImage(imS, -sw / 2, -sh / 2, sw, sh); c.restore()
      const sw2 = sw * .68, sh2 = sw2 * imS.naturalHeight / imS.naturalWidth
      c.save(); c.globalAlpha = st.smokeA * .55; c.translate(b.x - b.size * .09, b.y - b.size * .2 + st.smokeY * 1.25); c.rotate(-Math.sin(b.seed + b.life * .22) * .07)
      c.drawImage(imS, -sw2 / 2, -sh2 / 2, sw2, sh2); c.restore()
    }
    c.globalAlpha = 1
  }
  // X convergence finale, preview recipe (Pass 15): xf carries
  // {life, max, kind} — 'aura' (Tier V+) is the staged fx-xburst2 radial
  // burst with the fx-xauraburst glow behind it; 'spark' (I–IV) is the
  // fx-xsparkburst pop + four fx-xsparkcone sprays on the X diagonals.
  // (v55.01 stored {t} and read scale fields off a number — never drew.)
  function paintXFinale(c, xf) {
    const u = xf.life / xf.max, sc = xfinScale(xf)
    if (xf.kind === 'aura') {
      const sz = 340 * sc
      if (imgReady(FX.xaura)) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .30 * (1 - u)
        c.translate(xf.x, xf.y); const aw = sz * 1.24
        c.drawImage(FX.xaura, -aw / 2, -aw * FX.xaura.naturalHeight / FX.xaura.naturalWidth / 2, aw, aw * FX.xaura.naturalHeight / FX.xaura.naturalWidth); c.restore() }
      if (imgReady(FX.xburst2)) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .96 * (1 - Math.pow(u, 1.7))
        c.translate(xf.x, xf.y); c.rotate(.4 * u); const hh = sz * FX.xburst2.naturalHeight / FX.xburst2.naturalWidth
        c.drawImage(FX.xburst2, -sz / 2, -hh / 2, sz, hh); c.restore() }
    } else {
      if (u < .3 && imgReady(FX.xsparkpop)) { const pu = u / .3, sz = 150 * sc, hh = sz * FX.xsparkpop.naturalHeight / FX.xsparkpop.naturalWidth
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .95 * (1 - pu * .55); c.translate(xf.x, xf.y)
        c.drawImage(FX.xsparkpop, -.389 * sz, -.430 * hh, sz, hh); c.restore() }
      if (u > .08 && imgReady(FX.xsparkcone)) { const cu = Math.min(1, (u - .08) / .5), L = 300 * (1 - Math.pow(1 - cu, 2.4)), Wd = L * FX.xsparkcone.naturalHeight / FX.xsparkcone.naturalWidth
        for (let d4 = 0; d4 < 4; d4++) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .85 * Math.pow(1 - u, .8)
          c.translate(xf.x, xf.y); c.rotate(Math.PI / 4 + d4 * Math.PI / 2)
          c.drawImage(FX.xsparkcone, -.038 * L, -.877 * Wd, L, Wd); c.restore() } }
    }
    c.globalAlpha = 1
  }
  function paintWaveMember(c, w, d, front) {
    const hs = HSZ[w.tier]
    const gm = xDagGeom(w, d)
    const back = gm.dep < 0
    if (front === back) return
    if (w.launched) {
      const trailPts = []
      for (let back = .014; back <= .13; back += .014) { const g2 = xDagGeom(w, d, back); trailPts.push({x: g2.x, y: g2.y, life: (back / .13) * .3}) }
      drawTrailTex(c, trailPts.reverse(), 15 * (XSZ[d.type] || 1), .9, 1, .3)
    }
    void hs
    weaponDraw(c, d.type, gm.x, gm.y, gm.rot, gm.sz * (XLEN(d.type) / 56), gm.alpha)
  }
  function paintProjMember(c, pr, front) {
    const dps = pr.dpos || []
    for (const d of dps) {
      const back = (d.dep || 0) < 0
      if (front === back) continue
      // v55.02 (Z audit Z-1 + Z-8): preview flight recipe — weapon sprite
      // at WLEN (104/118 x PROJ.len, tier-independent), textured streak
      // at height*.66 / alphaMul .58, and TWO history-lagged ghosts at
      // alphas .10/.05 with the preview's light violet wash (the weapon's
      // own colours show through). v55.01 drew ONE ghost at alpha .38-.40
      // on a fixed -9/-10px offset, saturated violet for every weapon.
      const WL = WLEN(d.type, pr.step), asp = aspK(d.type)
      const trs = pr.flare ? (pr.trails ? (pr.trails[0] || []) : (pr.trail || [])) : (pr.trail || [])
      drawTrailTex(c, trs, Math.max(9, WL * asp * .66), .58, 1, .3)
      const hist = pr.trail || []
      for (const [lag, ga] of [[2, .10], [4, .05]]) {
        const hp = hist[hist.length - 1 - lag]; if (!hp) continue
        const gh = ghostImg(d.type, 'rgba(150,110,255,0.34)')
        if (gh) { c.save(); c.translate(hp.x, hp.y); c.rotate(hp.r ?? d.rot); c.globalAlpha = ga
          c.drawImage(gh, -WL / 2, -WL * asp / 2, WL, WL * asp); c.restore(); c.globalAlpha = 1 }
      }
      weaponDraw(c, d.type, d.x, d.y, d.rot, WL, 1)
    }
  }
  function paintPen(c, pn, front) {
    // v55.02 (Z audit Z-1 + Z-8): preview pen/escort recipe — escorts at
    // 92 x PROJ.len with streak width w*.30 / alphaMul .58 and two
    // history ghosts (lags 3/6, alphas .10/.05); the pen's streak is
    // len*.13 / .58 with two ghosts (lags 4/8, alphas .10/.05) at
    // len*.9. v55.01 used the hit-effect ladder for escorts and a single
    // alpha-.40 orange ghost for the pen.
    if (pn.escs) for (const e of pn.escs) { if (e.dead) continue
      const WL = WLEN(e.type, 4), asp = aspK(e.type)
      drawTrailTex(c, e.trail || [], Math.max(9, WL * .30), .58, 1, .3)
      for (const [lag, ga] of [[3, .10], [6, .05]]) {
        const hp = (e.trail || [])[e.trail.length - 1 - lag]; if (!hp) continue
        const gh = ghostImg(e.type, 'rgba(150,110,255,0.34)')
        if (gh) { c.save(); c.translate(hp.x, hp.y); c.rotate(hp.r ?? e.r); c.globalAlpha = ga
          c.drawImage(gh, -WL / 2, -WL * asp / 2, WL, WL * asp); c.restore(); c.globalAlpha = 1 }
      }
      weaponDraw(c, e.type, e.x, e.y, e.dpos?.[0]?.rot ?? e.r, WL, 1) }
    drawTrailTex(c, pn.trail, Math.max(9, pn.len * .13), .58, 1, .3)
    for (const [lag, ga] of [[4, .10], [8, .05]]) {
      const hp = (pn.trail || [])[pn.trail.length - 1 - lag]; if (!hp) continue
      const gh = ghostImg('pen', 'rgba(150,110,255,0.34)')
      if (gh) { c.save(); c.translate(hp.x, hp.y); c.rotate(pn.heading); c.globalAlpha = ga
        c.drawImage(gh, -pn.len * .9 / 2, -pn.len * .9 * aspK('pen') / 2, pn.len * .9, pn.len * .9 * aspK('pen')); c.restore(); c.globalAlpha = 1 }
    }
    weaponDraw(c, 'pen', pn.x, pn.y, pn.heading, pn.len, 1)
    void front
  }
  function paintMini(c, mn, front) {
    if (!!mn.back !== !!front) { /* back flag: true = behind */ }
    if ((mn.back ? !front : front) === false) return
    const t = now(), age = t - mn.t0
    let sc = mn.out ? Math.max(0, 1 - (t - mn.out) / .14) : clamp(age / .18, 0, 1)
    if (!mn.out) sc = sc * sc * (3 - 2 * sc) // warp-in growth eased (preview smoothstep)
    if (sc <= 0) return
    const im = CRAFTIMG[mn.model]()
    const bob = Math.sin(t * 3 + mn.ph) * 3, tilt = Math.sin(t * 2.2 + mn.ph) * .05
    const X = p.x + mn.dx, Y = p.y - 56 + mn.dy + bob
    c.save(); c.translate(X, Y); c.rotate(tilt)
    c.globalAlpha = sc * .96
    if (imgReady(im)) c.drawImage(im, -mn.sz / 2, -mn.sz * im.naturalHeight / im.naturalWidth / 2, mn.sz, mn.sz * im.naturalHeight / im.naturalWidth)
    c.restore(); c.globalAlpha = 1
    if (!mn.out) washE(c, X, p.y + 2, mn.sz * .5, 7, '60,40,20', .28 * sc)
  }
  function paintBeam(c, b) {
    if (b.kind === 'charge') {
      const k = clamp(b.t / b.delay, 0, 1)
      bloom(c, b.x0, b.y0, 26 + 30 * k, '140,210,255', .3 + .4 * k)
      c.strokeStyle = 'rgba(140,210,255,.5)'; c.lineWidth = 1.5; c.setLineDash([5, 6])
      c.beginPath(); c.moveTo(b.x0, b.y0); c.lineTo(b.x1, b.y1); c.stroke(); c.setLineDash([])
      c.save(); c.translate(b.x1, b.y1); c.scale(1, .38)
      c.strokeStyle = 'rgba(140,210,255,.55)'; c.lineWidth = 2
      c.beginPath(); c.arc(0, 0, 15 + 5 * Math.sin(now() * 22), 0, TAU); c.stroke(); c.restore()
      return
    }
    if (b.kind === 'ember') { if (b.t >= 0) bloom(c, b.x0, b.y0, 20 * (1 - b.t / b.max), '255,190,90', .5 * (1 - b.t / b.max)); return }
    if (b.t < 0) return
    const u = b.t / b.max, env = Math.sin(Math.min(1, u) * Math.PI)
    const dx = b.x1 - b.x0, dy = b.y1 - b.y0, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx)
    const main = !!b.main
    // Craft-beam thickness follows the preview's Hh formula (texture
    // aspect x length, capped, per-kind factor); her main beam's draw
    // height is derived in its branch below. (v55.01 squashed the
    // feathered main-beam texture to a fixed 55px — a hair-thin streak.)
    const tex0 = b.kind === 'lance' ? FX.beamhot : FX.beamtex
    const Hh = imgReady(tex0) ? Math.min(len / .855 * (tex0.naturalHeight / tex0.naturalWidth), 250) *
      (b.kind === 'laser' ? .25 : b.kind === 'rail' ? .35 : b.kind === 'lance' ? .45 : .3) : 12
    const th = main ? 13 : b.kind === 'zap' ? 5 : Math.max(3, Hh / 2)
    c.save(); c.translate(b.x0, b.y0); c.rotate(ang)
    if (b.kind === 'zap') {
      c.strokeStyle = 'rgba(216,180,255,' + (.9 * env) + ')'; c.lineWidth = 2.4; c.beginPath()
      const seg = 7
      for (let i = 0; i <= seg; i++) { const xx = len * i / seg, yy = i === 0 || i === seg ? 0 : Math.sin(i * 12.9898 + (b.seed || 0) * 78.233) * 9 * (1 - Math.abs(i / seg - .5))
        i ? c.lineTo(xx, yy) : c.moveTo(xx, yy) }
      c.stroke()
      c.strokeStyle = 'rgba(255,255,255,' + (.8 * env) + ')'; c.lineWidth = 1; c.stroke()
    } else if (main && imgReady(FX.beam)) {
      // Her main beam, preview Pass 9/10 recipe: the beam sprite is
      // stretched along the shot (Ww = len/.855, anchored -.135*Ww) and
      // its height follows the length via the art's aspect, capped at
      // 250 — plus a 1.6x additive afterglow layer at Tier III+ and the
      // white core stroke. The ghost layer rides at .32 height.
      const Ww = len / .855, pulse = 1 + .08 * Math.sin(now() * 75.4)
      const Hm = Math.min(Ww * (FX.beam.naturalHeight / FX.beam.naturalWidth), 250) * pulse
      if (b.ghost) {
        c.globalAlpha = .4 * env
        c.drawImage(FX.beam, -.135 * Ww, -.515 * Hm * .32, Ww, Hm * .32)
      } else {
        if (tier() >= 3) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .28 * env
          c.drawImage(FX.beam, -.135 * Ww, -.515 * Hm * 1.6, Ww, Hm * 1.6); c.restore() }
        c.globalAlpha = .97 * env
        c.drawImage(FX.beam, -.135 * Ww, -.515 * Hm, Ww, Hm)
        c.globalAlpha = .85 * env; c.fillStyle = '#ffffff'
        const cw2 = tier() >= 4 ? 3.4 : 2
        c.fillRect(0, -cw2 / 2, len, cw2)
      }
      c.globalAlpha = 1
    } else {
      const tex = tex0
      if (imgReady(tex)) {
        // Craft beams EXTEND muzzle -> end over .05s (preview flow
        // chain): the drawn length grows, then holds.
        const growF = Math.min(1, Math.max(0, b.t / .05)), gl = len * growF
        c.globalAlpha = (b.ghost ? .3 : .9) * env
        const rep = Math.max(1, Math.round(gl / 130))
        for (let i = 0; i < rep; i++) c.drawImage(tex, i * gl / rep, -th, gl / rep + 1, th * 2)
        c.globalAlpha = .35 * env; c.fillStyle = b.kind === 'lance' ? '#ffd9a0' : '#cfeaff'
        c.fillRect(0, -th * .28, gl, th * .56)
      }
      c.globalAlpha = 1
    }
    c.restore()
    if (main) washE(c, b.x0 + dx / 2, p.y + 4, len / 2, 10, CY, .1 * env * (b.ghost ? .5 : 1))
    if (main || b.kind !== 'zap') bloom(c, b.x0, b.y0, th * 2.4, '170,220,255', .35 * env)
  }
  // Shakebubu family (pack §1.6, preview drawFamMember): roster entries
  // are {k, h|w, name, spin?} — the sprite is FX[e.k] (the repo bodies
  // famKu/famSc/famAh/famPa + FX.pen + FX.banana), centred on famPos,
  // behind-half members dimmer/smaller in the back pass. (v55.01 branched
  // on e.kind/e.img/fp.dep, none of which exist — every member fell
  // through to the banana draw and the behind/front split never split.)
  function paintFamily(c, front) {
    if ((s.boosts?.[1] || 0) <= 0) return
    const roster = famRoster(tier()), n = roster.length
    const kickI = ((zapShooter - 1) % n + n) % n
    // v55.04 (D5): the zap kick is the preview's decaying spring
    // exp(-7a)*cos(18a), not a flat 1.10 pop held for .18s.
    const kickA = now() - satKick, kickK = Math.exp(-7 * kickA) * Math.cos(18 * kickA)
    for (let i = 0; i < n; i++) {
      const fp = famPos(p, satT, i, n), e = roster[i]
      if (front === fp.behind) continue
      if (front) { // soft ground shadow under near-half members (preview)
        c.save(); c.translate(fp.x, p.y + 4); c.scale(1, .32); c.beginPath(); c.arc(0, 0, 13, 0, TAU)
        c.fillStyle = 'rgba(40,26,14,.22)'; c.fill(); c.restore()
      }
      const im = FX[e.k]
      if (!imgReady(im)) continue
      const ks = (fp.behind ? .92 : 1) * (1 + .10 * (kickI === i ? kickK : 0))
      const w = (e.w ? e.w : e.h * im.naturalWidth / im.naturalHeight) * ks
      const h = (e.w ? e.w * im.naturalHeight / im.naturalWidth : e.h) * ks
      c.save(); c.translate(fp.x, fp.y)
      // v55.04 (D5): the tilt wobble is phased by member INDEX + time,
      // never fp.x — v55.03 phased by the member's own world x, so the
      // orbit's ±98px sweep raced the phase ~176 rad/s and rotation
      // re-randomised every frame (pen |dRot| ~15.5°/frame measured).
      c.rotate(e.spin ? Math.sin(now() * 2.2 + i * 1.7) * .3 - .4 : Math.sin(now() * 2.4 + i * 1.7) * .05)
      c.globalAlpha = fp.behind ? .85 : 1
      c.drawImage(im, -w / 2, -h / 2, w, h)
      c.restore(); c.globalAlpha = 1
    }
  }

  function paintGroundFx(c) {
    for (const d of decals) { const u = d.life / d.max
      // Pass 17: big decals (D's crater) draw at their own width, 17px
      // tall at .62 — the preview's '#241d2e' ellipse.
      if (d.big) washE(c, d.x, d.y + 5, (d.w || 240) / 2, 17, '36,29,46', .62 * (1 - u))
      else washE(c, d.x, d.y + 2, 120, 16, '30,20,16', .34 * (1 - u)) }
    for (const sc of scorch) { const u = sc.life / sc.max; washE(c, sc.x, sc.y + 2, 26, 6, '40,30,20', .3 * (1 - u)) }
    for (const f of fissures) { const u = f.life / f.max
      c.strokeStyle = 'rgba(30,22,18,' + (.6 * (1 - u)) + ')'; c.lineWidth = 2; c.beginPath()
      let x = f.x - f.w / 2; c.moveTo(x, f.y + 1)
      for (let i = 1; i <= 6; i++) { x = f.x - f.w / 2 + f.w * i / 6; c.lineTo(x, f.y + 1 + ((i * 37) % 5) - 2) }
      c.stroke()
      c.strokeStyle = 'rgba(255,170,80,' + (.35 * (1 - u)) + ')'; c.lineWidth = 1; c.stroke() }
    for (const sc of scars) { const u = sc.life / sc.max
      c.save(); c.translate(sc.x, sc.y + 2); c.scale(sc.dir, 1)
      c.strokeStyle = 'rgba(120,200,255,' + (.5 * (1 - u)) + ')'; c.lineWidth = 2
      c.beginPath(); c.moveTo(-sc.w / 2, 0); c.quadraticCurveTo(0, -7, sc.w / 2, 0); c.stroke()
      if (sc.vortex) { c.strokeStyle = 'rgba(176,96,255,' + (.4 * (1 - u)) + ')'
        c.beginPath(); c.arc(0, -3, 16 + 6 * Math.sin(now() * 4), .4, Math.PI * 1.7); c.stroke() }
      c.restore() }
  }
  function paintParticles(c, front) {
    for (const pt of particles) {
      const u = pt.life / pt.max, a = 1 - u
      if (pt.kind === 'orbit') {
        if (front) continue
        const im = FX['frag' + (pt.frag || 0)]
        if (imgReady(im)) { c.save(); c.translate(pt.x, pt.y); c.globalAlpha = .8 * a; c.drawImage(im, -pt.size, -pt.size * .5, pt.size * 2, pt.size); c.restore(); c.globalAlpha = 1 }
        continue
      }
      if (pt.kind === 'mote' || pt.kind === 'sparkle') {
        c.globalAlpha = a * .8; c.fillStyle = 'rgb(' + pt.col + ')'
        c.beginPath(); c.arc(pt.x, pt.y, pt.size * (pt.kind === 'sparkle' ? (0.5 + .5 * Math.sin(now() * 30 + pt.x)) : 1), 0, TAU); c.fill(); c.globalAlpha = 1
        continue
      }
      if (pt.kind === 'spark') {
        c.globalAlpha = a; c.strokeStyle = 'rgb(' + pt.col + ')'; c.lineWidth = pt.size * .5
        c.beginPath(); c.moveTo(pt.x, pt.y); c.lineTo(pt.x - pt.vx * .03, pt.y - pt.vy * .03); c.stroke(); c.globalAlpha = 1
        continue
      }
      if (pt.kind === 'glint') {
        const r = pt.size * (0.4 + 0.6 * Math.sin(Math.PI * u))
        c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.4
        c.beginPath(); c.moveTo(pt.x - r, pt.y); c.lineTo(pt.x + r, pt.y); c.moveTo(pt.x, pt.y - r); c.lineTo(pt.x, pt.y + r); c.stroke(); c.globalAlpha = 1
        continue
      }
      if (pt.kind === 'star') {
        // v56.14: Z's sparkles are real sparkles — a filled four-point
        // ✦ (concave sides, slightly taller than wide) over a soft
        // halo, with a hot core. Same twinkle envelope the 'glint'
        // cross used (scale pulse over life, alpha = 1-u). X keeps
        // 'glint' exactly as before; only zglint() spawns 'star'.
        const r = pt.size * (0.4 + 0.6 * Math.sin(Math.PI * u))
        bloom(c, pt.x, pt.y, r * 2.1, pt.col, .30 * a)
        c.globalAlpha = .85 * a; c.fillStyle = 'rgb(' + pt.col + ')'
        starPath(c, pt.x, pt.y, r * .82, r * 1.18); c.fill()
        c.globalAlpha = a; c.fillStyle = '#ffffff'
        starPath(c, pt.x, pt.y, r * .36, r * .52); c.fill()
        c.globalAlpha = 1
        continue
      }
      if (pt.kind === 'streak') {
        c.globalAlpha = a * .7; c.strokeStyle = 'rgb(' + pt.col + ')'; c.lineWidth = pt.size
        c.beginPath(); c.moveTo(pt.x, pt.y); c.lineTo(pt.x - pt.vx * .06, pt.y - pt.vy * .06); c.stroke(); c.globalAlpha = 1
        continue
      }
      if (pt.kind === 'dust' || pt.kind === 'smoke') {
        const im = puffFor(pt.col); if (!im) continue
        const w = pt.size * (1 + u * 1.6)
        c.globalAlpha = (pt.kind === 'smoke' ? .4 : .5) * a
        c.drawImage(im, pt.x - w / 2, pt.y - w / 2, w, w); c.globalAlpha = 1
        continue
      }
      if (pt.kind === 'frag' || pt.kind === 'satpiece') {
        const fade = pt.settled > 0 ? Math.max(0, 1 - pt.settled / .5) : 1
        c.save(); c.translate(pt.x, pt.y); c.rotate(pt.rot); if (pt.flip) c.scale(-1, 1)
        c.globalAlpha = Math.min(1, a * 2) * fade
        if (pt.kind === 'frag') { const im = FX['frag' + pt.frag]; if (imgReady(im)) c.drawImage(im, -pt.size / 2, -pt.size * im.naturalHeight / im.naturalWidth / 2, pt.size, pt.size * im.naturalHeight / im.naturalWidth) }
        else { const im = FX.sat; if (imgReady(im)) c.drawImage(im, pt.sx, pt.sy, pt.sw, pt.sh, -pt.size / 2, -pt.size * (pt.sh / pt.sw) / 2, pt.size, pt.size * (pt.sh / pt.sw)) }
        c.restore(); c.globalAlpha = 1
        if (pt.burn) { // Pass 18: the burning-debris glow rides the new
          // white-hot core art (was fx-fireball2); the orange bloom stays
          // underneath as the light spill.
          bloom(c, pt.x, pt.y, pt.size * 1.1, '255,150,60', .35 * a)
          if (imgReady(FX.fireball3core)) { const bs = pt.size * 2.7 * (0.85 + 0.3 * Math.sin(now() * 43 + pt.x * 1.7))
            c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55 * Math.min(1, a * 2); c.translate(pt.x, pt.y)
            c.drawImage(FX.fireball3core, -bs / 2, -bs / 2, bs, bs); c.restore(); c.globalAlpha = 1 } }
        continue
      }
    }
  }
  function paint(c, behind) {
    const ti = tier(), hs = hsz(), front = !behind
    if (behind) {
      paintGroundFx(c)
      // A aura (behind layer): disc + sprite + orbital ring.
      if ((s.boosts?.[0] || 0) > 0) {
        const fade = clamp((s.boosts[0]) / 1.2, 0, 1)
        const flick = s.boosts[0] < 2 ? .55 + .45 * Math.sin(now() * 26) : 1
        washE(c, p.x, p.y + 2, 64, 12, '150,90,255', .3 * fade * flick)
        if (imgReady(FX.discBase)) { c.save(); c.translate(p.x, p.y - 2); c.scale(1, .3); c.globalAlpha = .35 * fade * flick
          c.drawImage(FX.discBase, -52, -52, 104, 104); c.restore(); c.globalAlpha = 1 }
        if (imgReady(FX.aura)) { c.globalAlpha = .8 * fade * flick
          c.drawImage(FX.aura, p.x - 70, p.y - 142, 140, 140); c.globalAlpha = 1 }
        if (ti >= 5 && imgReady(FX.uiring)) { // Tier V+ orbital ring is the fx-uiring SPRITE (asset-first, pack §4.1) — not a code-drawn dashed ellipse.
          c.save(); c.translate(p.x, p.y - 56); c.scale(1, .38); c.rotate(now() * .8); c.globalAlpha = .5 * fade * flick
          const rw = 118; c.drawImage(FX.uiring, -rw / 2, -rw * FX.uiring.naturalHeight / FX.uiring.naturalWidth / 2, rw, rw * FX.uiring.naturalHeight / FX.uiring.naturalWidth)
          c.restore(); c.globalAlpha = 1 }
      }
      // B: hexshock + tech disc + dome (back half). Preview geometry
      // (Pass 13): the dome art's base rim sits at .815 of its height and
      // its apex at .02, so with Hd = H/.795 drawn from baseY-.815*Hd the
      // apex lands exactly on baseY-H and the rim on the disc ellipse.
      // Alpha envelope = form (t/.25 fade-in) x (1 - post-slam outP).
      // (v55.01 read H.a / H.k / geo.cx / geo.h — none exist on the
      // domeHeightAt()/domeGeom() returns — so every alpha went NaN and
      // the shell, cone and tractor columns never painted at all.)
      if (grav) {
        const gv = grav, H = domeHeightAt(gv), geo = domeGeom(gv)
        const form = clamp(gv.t / .25, 0, 1), outP = gv.slammed ? clamp((gv.t - 1) / .45, 0, 1) : 0
        const ba = form * (1 - outP), Hd = Math.max(1, geo.H * (1 - outP * .55)) / .795
        // Lifted mobs: ground shadow at the pickup point, shrinking and
        // fading with height, + a violet under-glow (pack §1.4.7).
        for (const e of gv.list) {
          if (e.m.boss || gv.slammed) continue
          const liftOff = Math.max(0, e.sy - e.m.y)
          if (liftOff < 4) continue
          const k = clamp(liftOff / (gv.lift + 60), 0, 1)
          c.save(); c.translate(e.m.x, e.sy + 2); c.scale(1, .3); c.globalAlpha = .3 * (1 - k * .55) * ba
          c.beginPath(); c.arc(0, 0, 26 * (1 - k * .4), 0, TAU); c.fillStyle = '#140f22'; c.fill(); c.restore(); c.globalAlpha = 1
          bloom(c, e.m.x, e.m.y - 6, 30, VIO, .16 * ba)
        }
        // v55.04 (D4): ONE ground footprint for the whole B figure —
        // the preview's disc space: discBase at exactly 2.00R wide,
        // discRing1 at 1.68R, discRing2 at 2.04R, every ground ellipse
        // at squash .14. v55.03 drew the disc/rings at 2.24R under
        // squash .30, so the disc read as a deep bowl sticking ~0.27R
        // out beyond the dome wall on each side (dome/disc = 0.893).
        if (imgReady(FX.discBase)) { c.save(); c.translate(gv.cx, gv.groundY - 2); c.scale(1, .14); c.globalAlpha = .55 * ba
          const dw = gv.radius * 2; c.drawImage(FX.discBase, -dw / 2, -dw / 2, dw, dw); c.restore(); c.globalAlpha = 1 }
        const ringIm = gv.tier >= 5 ? FX.discRing2 : FX.discRing1
        if (imgReady(ringIm)) { c.save(); c.translate(gv.cx, gv.groundY - 2); c.scale(1, .14); c.rotate(gv.t * (gv.tier >= 5 ? -.5 : .35)); c.globalAlpha = .6 * ba
          const dw = gv.radius * (gv.tier >= 5 ? 2.04 : 1.68); c.drawImage(ringIm, -dw / 2, -dw / 2, dw, dw); c.restore(); c.globalAlpha = 1 }
        if (gv.tier >= 4 && imgReady(FX.discRing2)) { c.save(); c.translate(gv.cx, gv.groundY - 2); c.scale(1, .14); c.rotate(-gv.t * .22); c.globalAlpha = .4 * ba
          const dw = gv.radius * 2.04; c.drawImage(FX.discRing2, -dw / 2, -dw / 2, dw, dw); c.restore(); c.globalAlpha = 1 }
        // Tractor cone core: the cone texture clipped to the trapezoid
        // from the dome top down to the disc (preview staging).
        if (gv.t > .2 && !gv.slammed && imgReady(FX.cone)) {
          const topY = geo.baseY - geo.H * .92
          c.save(); c.beginPath(); c.moveTo(gv.cx - geo.R * .5, topY); c.lineTo(gv.cx + geo.R * .5, topY)
          c.lineTo(gv.cx + geo.R * .92, geo.baseY + 2); c.lineTo(gv.cx - geo.R * .92, geo.baseY + 2); c.closePath(); c.clip()
          c.globalAlpha = .5 * ba; const cw = geo.R * 1.24
          c.drawImage(FX.cone, gv.cx - cw / 2, topY - 4, cw, (geo.baseY - topY) * 1.05); c.restore(); c.globalAlpha = 1
        }
        // 2.5D dome shell — Pass 17 DOMEA presence recipe (the art's
        // own silhouette alpha is faint, so the old x.5 compounding
        // left the surface at ~.11 effective): interior volume wash
        // UNDER the art, shell at .72 of the envelope, second shell an
        // absolute .45 share, additive rim pass .16. Mobs stay visible
        // through it; staging/geometry/delivery unchanged.
        if (imgReady(FX.dome25d)) { const dw = geo.R * 2, ry = Hd * .795
          c.save(); c.beginPath(); c.ellipse(gv.cx, geo.baseY, geo.R, ry, 0, Math.PI, Math.PI * 2); c.closePath(); c.clip()
          const wg = c.createRadialGradient(gv.cx, geo.baseY - ry * .45, 8, gv.cx, geo.baseY - ry * .45, geo.R * 1.02)
          wg.addColorStop(0, 'rgba(120,205,255,' + (DOMEA.wash * 1.3).toFixed(3) + ')'); wg.addColorStop(.7, 'rgba(110,190,255,' + DOMEA.wash.toFixed(3) + ')'); wg.addColorStop(1, 'rgba(110,190,255,0)')
          c.fillStyle = wg; c.fillRect(gv.cx - geo.R, geo.baseY - ry, geo.R * 2, ry); c.restore()
          c.save(); c.translate(gv.cx, geo.baseY); c.globalAlpha = DOMEA.shell * ba
          c.drawImage(FX.dome25d, -dw / 2, -.815 * Hd, dw, Hd)
          if (gv.tier >= 6) { c.globalAlpha = DOMEA.second * ba; c.drawImage(FX.dome25d, -dw * .55, -.815 * Hd * 1.14, dw * 1.1, Hd * 1.14) }
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = DOMEA.add * ba
          c.drawImage(FX.dome25d, -dw / 2, -.815 * Hd, dw, Hd)
          c.restore(); c.globalAlpha = 1 }
        if (gv.tier >= 3 && imgReady(FX.scansweep)) { c.save(); c.translate(gv.cx, gv.groundY - 4); c.scale(1, .14); c.rotate(gv.t * 1.8); c.globalAlpha = .5 * ba
          const dw = gv.radius * 2; c.drawImage(FX.scansweep, -dw / 2, -dw / 2, dw, dw); c.restore(); c.globalAlpha = 1 }
        // v55.04 (D4): tractor = the preview's per-column texture
        // slices (7 columns at tier 3, 10 at tier 4+, seeded across the
        // 1.5R span, additive, flickering) — v55.03 drew ONE wide 1.5R
        // plate at dome mid-height, which read as a blurry band.
        if (gv.tier >= 3 && gv.t > .25 && !gv.slammed && imgReady(FX.tractor)) { const imT = FX.tractor, cols = gv.tier >= 4 ? 10 : 7
          c.save(); c.globalCompositeOperation = 'lighter'
          for (let i2 = 0; i2 < cols; i2++) { const fxx = Math.sin(i2 * 12.9898) * 43758.5453, sx = gv.cx + (fxx - Math.floor(fxx) - .5) * 1.5 * geo.R
            const topY = geo.baseY - Hd * .795 + 14 + Math.sin(i2 * 7.3) * 10, cf = TRACC[i2 % TRACC.length]
            c.globalAlpha = .34 * (.6 + .4 * Math.sin(now() * 17 + i2 * 2.4)) * ba
            c.drawImage(imT, (cf - .055) * imT.naturalWidth, 0, imT.naturalWidth * .11, imT.naturalHeight, sx - 27, topY, 54, Math.max(8, (gv.groundY - 2) - topY)) }
          c.restore(); c.globalAlpha = 1 }
      }
      for (const hx of hexshocks) { const u = hx.life / hx.max
        if (imgReady(FX.hexshock)) { c.save(); c.translate(hx.x, hx.y - 2); c.scale(1, .42); c.globalAlpha = .85 * (1 - u)
          const w = hx.w * (.6 + .4 * easeOut(u)); c.drawImage(FX.hexshock, -w / 2, -w * FX.hexshock.naturalHeight / FX.hexshock.naturalWidth / 2, w, w * FX.hexshock.naturalHeight / FX.hexshock.naturalWidth)
          c.restore(); c.globalAlpha = 1 } }
      // Wave back members, Z back members, minis behind, family behind.
      for (const w of waves) for (const d of w.daggers) paintWaveMember(c, w, d, false)
      for (const pr of projs) paintProjMember(c, pr, false)
      for (const mn of minis) paintMini(c, mn, false)
      paintFamily(c, false)
      paintParticles(c, false)
      // Portals (behind pass, as shipped). 'ring' portals (the V fleet's
      // warp-out pops) are the preview's small stroked-arc rings — never
      // the galaxy-spiral sprite.
      for (const po of portals) { const u = po.life / po.max, sc = Math.sin(Math.min(1, u) * Math.PI)
        if (po.kind === 'ring') {
          const r = po.r * sc
          bloom(c, po.x, po.y, r * 1.6, CY, .14 * sc)
          c.save(); c.translate(po.x, po.y); c.scale(1, .72); c.globalAlpha = .55 * sc
          c.strokeStyle = 'rgba(' + CY + ',1)'; c.lineWidth = 1.4
          for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(0, 0, Math.max(.5, r * (.45 + .25 * k)), now() * 3 + k * 2.4, now() * 3 + k * 2.4 + 3.6); c.stroke() }
          c.restore(); c.globalAlpha = 1
          continue
        }
        if (imgReady(FX.worm)) { c.save(); c.translate(po.x, po.y); if (ti >= 5) c.scale(1, .72); c.rotate(now() * 2.4)
          c.globalAlpha = .9 * sc; const rr = po.r * 2 * (0.9 + 0.15 * sc)
          c.drawImage(FX.worm, -rr / 2, -rr * 1.4 / 2, rr, rr * 1.4); c.restore(); c.globalAlpha = 1 } }
      return
    }
    // ---- front pass ----
    for (const w of waves) for (const d of w.daggers) paintWaveMember(c, w, d, true)
    for (const xf of xfin) paintXFinale(c, xf)
    for (const pr of projs) paintProjMember(c, pr, true)
    for (const pn of pens) paintPen(c, pn, true)
    // Z formation (pre-launch) — v55.02 (Z audit Z-2): positions,
    // rotations and sizes come from updateZform's preview choreography
    // (travel-aligned pull-in with lag ghosts; charge = pull-back + bob
    // + brightening glow). v55.01 painted one fixed -0.5 rad tilt at the
    // hit-effect-ladder size for the whole formation.
    if (zform) {
      const za = ZAURA[ti]
      if (zform.kind === 'dag') {
        const charging = zform.t >= zform.pull, cu = zform.chargeU || 0
        for (const sl of zform.slots) {
          if (sl.ghosts) for (const g2 of sl.ghosts) {
            const gh = ghostImg(sl.type, 'rgba(150,110,255,0.34)')
            if (gh) { const WL = sl.dsize || 96; c.save(); c.translate(g2.x, g2.y); c.rotate(g2.r); c.globalAlpha = g2.a
              c.drawImage(gh, -WL / 2, -WL * aspK(sl.type) / 2, WL, WL * aspK(sl.type)); c.restore(); c.globalAlpha = 1 }
          }
          if (charging) {
            const zc = 1 - .07 * (cu > .55 ? Math.pow((cu - .55) / .45, 2) : 0)
            if (ti >= 3) bloom(c, sl.x1, sl.y1, (54 + 30 * cu) * zc, '103,232,255', .10 + .16 * cu)
            if (za) bloom(c, sl.x1, sl.y1, 52, '103,232,255', za.a * .45)
            if (ti >= 5) washE(c, sl.x1, p.y + 3, 86, 11, VIO, .09 * cu)
          }
          weaponDraw(c, sl.type, sl.dx ?? sl.x1, sl.dy ?? sl.y1, sl.dr ?? (p.dir > 0 ? 0 : Math.PI), sl.dsize || WLEN(sl.type, zform.step), charging ? .95 : .92)
        }
        bloom(c, p.x, p.y - 58, 34, '176,96,255', .18)
      } else {
        for (const it of zform.items) {
          if (it.ghosts) for (const g2 of it.ghosts) {
            const gh = ghostImg(it.type, 'rgba(150,110,255,0.34)')
            if (gh) { const WL = it.dsize || 92; c.save(); c.translate(g2.x, g2.y); c.rotate(g2.r); c.globalAlpha = g2.a
              c.drawImage(gh, -WL / 2, -WL * aspK(it.type) / 2, WL, WL * aspK(it.type)); c.restore(); c.globalAlpha = 1 }
          }
          if (it.isPen) weaponDraw(c, 'pen', it.dx ?? it.x1, it.dy ?? it.y1, it.dr ?? (p.dir > 0 ? 0 : Math.PI), it.dsize || zform.len, .95)
          else weaponDraw(c, it.type, it.dx ?? it.x1, it.dy ?? it.y1, it.dr ?? (p.dir > 0 ? 0 : Math.PI), it.dsize || WLEN(it.type, 4), .9)
        }
      }
    }
    for (const b of beams) paintBeam(c, b)
    for (const bo of bolts) {
      drawTrailTex(c, bo.trail, bo.kind === 'shell' ? 16 : 13, .9, 1, .3)
      const im = bo.kind === 'shell' ? FX.smoketex : FX.missile
      if (imgReady(im)) { c.save(); c.translate(bo.x, bo.y); c.rotate(Math.atan2(bo.y1 - bo.y0, bo.x1 - bo.x0)); c.globalAlpha = .95
        c.drawImage(im, -14, -5, 28, 10); c.restore(); c.globalAlpha = 1 }
      bloom(c, bo.x, bo.y, 12, '255,200,120', .5)
    }
    for (const bl of blasts) drawImgC(c, FX.blast, bl.x, bl.y, 44 * (1 + bl.life * 2), 1 - bl.life / bl.max)
    for (const ls of lstart) { const th = ls.th || 7
      c.save(); c.translate(ls.x, ls.y); c.rotate(ls.ang || 0); c.globalAlpha = 1 - ls.life / .2
      if (imgReady(FX.laserstart)) c.drawImage(FX.laserstart, -th * 1.8, -th * 1.8, th * 3.6, th * 3.6)
      c.restore(); c.globalAlpha = 1 }
    for (const lh of lhit) drawImgC(c, FX.laserhit, lh.x, lh.y, 52 * (1 + lh.life), 1 - lh.life / .3)
    for (const mh of mhits) drawImgC(c, FX.mainhit, mh.x, mh.y, mh.size * (0.7 + 0.5 * (mh.life / mh.max)), (1 - mh.life / mh.max) * .95, mh.seed)
    // B dome front lip + UI ring: the shell's front edge (the part of
    // the dome art below the rim centreline) draws OVER the mobs,
    // clipped to the rim band — preview Pass 13 front-lip recipe.
    if (grav) { const gv = grav, geo = domeGeom(gv)
      const form = clamp(gv.t / .25, 0, 1), outP = gv.slammed ? clamp((gv.t - 1) / .45, 0, 1) : 0
      const ba = form * (1 - outP), Hd = Math.max(1, geo.H * (1 - outP * .55)) / .795
      if (imgReady(FX.dome25d)) { c.save(); c.beginPath(); c.rect(gv.cx - geo.R, geo.baseY - 2, geo.R * 2, .185 * Hd + 8); c.clip()
        c.globalAlpha = DOMEA.lip * ba; c.drawImage(FX.dome25d, gv.cx - geo.R, geo.baseY - .815 * Hd, geo.R * 2, Hd); c.restore(); c.globalAlpha = 1 }
      // v55.04 (D4): the UI ring keeps its own preview squash (.45) at
      // 2.28R; the code-stroked 0.96R pulsing circle that used to draw
      // here is DELETED — it exists only live, matches neither the
      // dome nor the disc, and doubled the ring read.
      if (gv.tier >= 5 && imgReady(FX.uiring)) { c.save(); c.translate(gv.cx, gv.groundY - 6); c.scale(1, .45); c.rotate(gv.t * .8); c.globalAlpha = .55 * ba
        const dw = gv.radius * 2.28; c.drawImage(FX.uiring, -dw / 2, -dw / 2, dw, dw); c.restore(); c.globalAlpha = 1 }
    }
    // D satellite + echo + booms.
    if (crash) { const cr = crash, u = clamp(cr.t / cr.fall, 0, 1)
      if (!cr.impacted) { const sx = cr.cx, sy = cr.groundY - 700 + 700 * Math.pow(u, 1.6), rot = -0.9 + 2.3 * u
        // Engine flame rides the satellite's trailing edge (preview
        // Pass 14): anchored satH*.30 above the hull centre, rotating
        // with the tumble (rot*.55), flickering, additive. (v55.01
        // parked it at a fixed sy-240 offset, detached from the hull.)
        if (imgReady(FX.fireball)) { const satH = 470 * aspK('sat')
          const fw = 470 * .66 * (0.9 + 0.16 * Math.sin(now() * 37) + 0.1 * Math.sin(now() * 61))
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45 + .4 * u
          c.translate(sx, sy - satH * .30); c.rotate(rot * .55)
          c.drawImage(FX.fireball, -fw / 2, -fw * FX.fireball.naturalHeight / FX.fireball.naturalWidth / 2, fw, fw * FX.fireball.naturalHeight / FX.fireball.naturalWidth)
          c.restore(); c.globalAlpha = 1 }
        satDraw(c, sx, sy, 470, rot, 1)
        bloom(c, sx, sy, 130, '255,170,80', .25 + .2 * u)
      } else {
        const fade = Math.max(0, 1 - cr.wreck / 2.4)
        if (fade > 0) satDraw(c, cr.cx, cr.groundY - 26, 205, .5, fade)
      }
      if (cr.echo) { const e = cr.echo
        if (!e.impacted && cr.t >= e.t0) { const eu = clamp((cr.t - e.t0) / e.fall, 0, 1)
          const ey = cr.groundY - 380 + 380 * eu * eu
          satDraw(c, e.x, ey, 200, -.6 + 1.7 * eu, 1) }
        else if (e.impacted) { const fade = Math.max(0, 1 - e.wreck / 1.6)
          if (fade > 0) satDraw(c, e.x, cr.groundY - 16, 120, .9, fade) } }
    }
    // No legacy crash-burst overlay: the staged spawnBoom sequence is
    // the impact read (pack §1.7.4). v55.01 drew fx-crash-burst (not in
    // the 45-asset inventory) ~1,224px wide over the impact, masking it.
    for (const b of booms) paintBoom(c, b)
    for (const b of sbooms) paintSBoom(c, b)
    for (const mn of minis) paintMini(c, mn, true)
    paintFamily(c, true)
    // Psychic Mark sigil (preview Pass 13): the fx-disc-ring1 SPRITE,
    // flattened and rotating, floats above the marked mob's head with
    // the small diamond marker; steady while fresh, blinking out over
    // the last .6s. (v55.01 stroked a thin code circle at mob centre.)
    for (const m of g.enemies) { if ((m._markT || 0) <= 0) continue
      const hh = m.artHeight ?? m.w * 1.35
      const gx = m.x, gy = m.y - hh - 16 + Math.sin(now() * 2.2 + (m.id || 0) * 1.3) * 2
      const mkA = m._markT < .6 ? (.35 + .65 * (m._markT / .6)) * (.7 + .3 * Math.sin(now() * 14)) : .92
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, mkA))
      if (imgReady(FX.discRing1)) { c.save(); c.translate(gx, gy); c.scale(1, .42); c.rotate(now() * 1.6 + (m.id || 0))
        c.drawImage(FX.discRing1, -16, -16, 32, 32); c.restore() }
      c.strokeStyle = 'rgba(196,160,255,1)'; c.lineWidth = 1.4
      c.beginPath(); c.moveTo(gx, gy - 6.5); c.lineTo(gx + 4.6, gy); c.lineTo(gx, gy + 6.5); c.lineTo(gx - 4.6, gy); c.closePath(); c.stroke()
      c.fillStyle = 'rgba(235,250,255,1)'; c.beginPath(); c.arc(gx, gy, 1.7, 0, TAU); c.fill()
      c.restore(); c.globalAlpha = 1 }
    // Levitation dressing.
    const lev = levOffset()
    if (lev > 2) { washE(c, p.x, p.y + 3, 34 + lev * .12, 7, '50,36,20', .3)
      bloom(c, p.x, p.y - lev - 40, 44, grav ? '140,210,255' : '255,180,90', .16) }
    // A pulse wave (Tier VII, once per cast from phaseT).
    if (ti >= 7 && (s.boosts?.[0] || 0) > 0 && now() - phaseT >= 0 && now() - phaseT < .5) {
      const u = clamp((now() - phaseT) / .5, 0, 1)
      c.save(); c.translate(p.x, p.y - 2); c.scale(1, .3); c.strokeStyle = 'rgba(200,150,255,' + (.5 * (1 - u)) + ')'; c.lineWidth = 3
      c.beginPath(); c.arc(0, 0, 20 + 90 * u, 0, TAU); c.stroke(); c.restore() }
    // C afterimages.
    for (const af of afters) { const u = af.life / af.max
      if (bodyImg && bodyImg.complete && bodyImg.naturalWidth) { c.save(); c.translate(af.x, af.y); if (af.face < 0) c.scale(-1, 1)
        c.globalAlpha = .45 * (1 - u); const bw = 74, bh = bw * bodyImg.naturalHeight / bodyImg.naturalWidth
        c.drawImage(bodyImg, -bw / 2, -bh, bw, bh); c.restore(); c.globalAlpha = 1 } }
    // Smears (cast swing ghosts).
    for (const sm of smears) { const u = sm.life / sm.max
      const gh = ghostImg(sm.type, sm.step === 4 || sm.type === 'pen' ? 'rgba(255,150,40,.8)' : sm.step === 0 ? 'rgba(120,200,255,.8)' : 'rgba(150,80,255,.85)')
      if (gh) { c.save(); c.translate(sm.x, sm.y); c.rotate(sm.dir > 0 ? -.6 : Math.PI + .6); c.globalAlpha = .5 * (1 - u)
        const L = (PROJ[sm.type]?.len ?? 1) * 64; c.drawImage(gh, -L * .1, -L * aspK(sm.type) / 2, L, L * aspK(sm.type)); c.restore(); c.globalAlpha = 1 } }
    // Slashes.
    for (const sl of slashes) { const u = sl.life / sl.max
      if (imgReady(FX.slash)) { c.save(); c.translate(sl.x, sl.y); c.rotate(sl.rot); if (sl.flip < 0) c.scale(-1, 1)
        c.globalAlpha = .9 * (1 - u); const w = sl.size * (0.7 + 0.5 * u)
        c.drawImage(FX.slash, -w / 2, -w * FX.slash.naturalHeight / FX.slash.naturalWidth / 2, w, w * FX.slash.naturalHeight / FX.slash.naturalWidth)
        c.restore(); c.globalAlpha = 1 } }
    // Holo shards.
    for (const sh of shards) { const im = FX.holoshards; if (!imgReady(im)) continue
      const u = sh.life / sh.max
      c.save(); c.translate(sh.x, sh.y); c.rotate(sh.rot); c.globalAlpha = .9 * (1 - u)
      c.drawImage(im, sh.sx, sh.sy, sh.sw, sh.sh, -sh.w / 2, -sh.w * (sh.sh / sh.sw) / 2, sh.w, sh.w * (sh.sh / sh.sw))
      c.restore(); c.globalAlpha = 1 }
    // Flashes + rings.
    for (const f of flashes) { const u = f.life / f.max; bloom(c, f.x, f.y, f.r * (0.6 + 0.7 * u), f.col, .5 * (1 - u)) }
    for (const r of rings) { const u = r.life / r.max
      c.save(); c.translate(r.x, r.y); if (r.flat) c.scale(1, .3)
      c.strokeStyle = 'rgba(' + r.col + ',' + (.75 * (1 - u)) + ')'; c.lineWidth = r.w
      c.beginPath(); c.arc(0, 0, r.r * (0.4 + 1.5 * u), 0, TAU); c.stroke(); c.restore() }
    paintParticles(c, true)
  }
  function background(c) {
    if (!crash) return false
    const cr = crash, cx = cr.cx, gy = cr.groundY, top = panelTop(gy)
    // One fade drives EVERY backdrop layer (gradient + orbital art +
    // ring disc) so the panel leaves evenly — v55.01 faded only the
    // art, leaving the ground band space-dark ~1s after the sky cleared.
    const fade = clamp(cr.t / .5, 0, 1) * (cr.impacted ? Math.max(0, 1 - cr.wreck / 2.2) : 1)
    const grd = c.createLinearGradient(0, top, 0, top + CRASH_PANEL.height)
    grd.addColorStop(0, '#171233'); grd.addColorStop(.7, '#241a4d'); grd.addColorStop(1, '#120e26')
    c.save(); c.globalAlpha = fade; c.fillStyle = grd; c.fillRect(cx - 760, top, 1520, CRASH_PANEL.height); c.restore()
    if (imgReady(FX.space)) {
      const iw = 1500, ih = iw * FX.space.naturalHeight / FX.space.naturalWidth
      c.save(); c.globalAlpha = .95 * fade
      c.drawImage(FX.space, cx - iw / 2, gy - 700 - ih * .28, iw, ih)
      c.restore(); c.globalAlpha = 1
      // Orbital ring disc under the impact point.
      c.save(); c.translate(cx, gy - 4); c.scale(1, .3); c.globalAlpha = .5 * fade
      c.strokeStyle = 'rgba(150,200,255,.8)'; c.lineWidth = 3
      c.beginPath(); c.arc(0, 0, cr.width * .62, 0, TAU); c.stroke()
      c.strokeStyle = 'rgba(255,190,90,.6)'
      c.beginPath(); c.arc(0, 0, cr.width * .45, 0, TAU); c.stroke(); c.restore(); c.globalAlpha = 1
    }
    return true
  }
  return {
    cast, autoB: () => castB(true), update, paint, background, reset: resetFx,
    release() { resetFx() },
    before() { return false },
    after() { return false },
    pose(c2) {
      const lev = levOffset()
      if (lev > 2) { c2.translate(0, -lev); return true }
      if (grav || crash) { c2.translate(0, -5); return true }
      return false
    },
    comboNext(slot) {
      if (slot === 6) return chainStage + 1
      // v56.16: slot 7 = the Wormhole blink chain (Tier VII only) —
      // the next blink number, mirroring comboNext(6)'s convention.
      if (slot === 7) { const cfg = cChainCfg(); return cfg ? (cChain && now() <= cChain.exp ? Math.min(cChain.n + 1, cfg.steps) : 1) : 0 }
      return 0
    },
    comboSteps(slot) {
      if (slot === 6) return zSteps().length
      if (slot === 7) return cChainCfg()?.steps || 0
      return 0
    },
    get body() { return bodyImg && bodyImg.complete && bodyImg.naturalWidth ? bodyImg : undefined },
    get effects() { return fxRecords },
    get projectiles() { return projs },
    get pens() { return pens },
    get waves() { return waves },
    get booms() { return booms },
    get bursts() { return flashes },
    get slashes() { return slashes },
    get grav() { return grav },
    get crash() { return crash },
    get particles() { return particles },
    get minis() { return minis },
    get cChain() { return cChain }
  }
}

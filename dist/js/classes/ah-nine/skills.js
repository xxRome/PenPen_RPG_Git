// Ah Nine (hero 9) bespoke skill controller — Psychic Daggers, Blade of
// Discipline, Railgun, Gravity Flux, Phase Amplification, Psychic
// Satellite, Satellite Crash, Wormhole.
// Design notes (fork-local, Ah Nine pack):
// - ALL numbers come from ./skill-numbers.js via spell()/skillModule().
// - No hit-stop anywhere. No Bits/resource mechanic.
// - Delivery honesty: displayed lines = delivered lines; one cast pays
//   each in-range mob its full lines exactly once, at any distance in
//   range and in both facings. Gravity Flux is the documented exception
//   in TIMING only: its lines are converted to a single slam payment.
// - Gravity Flux fakes physics the Pinkypen-X way: a scripted state
//   machine (rise -> hold -> slam), no physics engine. Lifted mobs are
//   moved on m.y (their render/feet offset), reserved so no other cast
//   can hit them mid-flight, and restored ground-exact to the y they
//   were picked up from. Bosses are never lifted: reaction only.
// - The PenPen/Ah Nine body sprite is untouched while idle; daggers and the
//   satellite exist only during their casts/buffs.
import {spell, unlock, rank} from '../../progression/progression.js'
import {skillModule, stageRow} from '../../skill-numbers/index.js'
import {mobility} from '../../progression/classes.js'
import {contact} from '../../combat/skill-effects.js'
import {clamp} from '../../core/data.js'
import {COMBO_RESET_SECONDS} from '../../progression/tiers.js'

import {VIO, VIO2, DEEP, easeOut, easeIn, TAU, panelTop, CRASH_PANEL, satellitePos} from './effects.js'

let bodyImg = null
if (typeof Image !== 'undefined') {
  bodyImg = new Image()
  bodyImg.src = new URL('./assets/ah-nine-body.webp', import.meta.url).href
}

// Sprite-asset upgrade (fork-local): real sprite art for Ah Nine's skills,
// loaded the same module-level way as the body and the other packs' fx-*
// art (cf. penman's packArt). All live under dist/assets/skills/ah-nine/
// with the game's fx- naming: Z fx-dagger + fx-hit-burst, X fx-slash-arc
// (plus fx-dagger for the swarm), V fx-railgun-beam, B fx-gravity-well
// (slam reuses fx-hit-burst, scaled up), A fx-phase-aura, S
// fx-satellite-orb (zap impact reuses fx-hit-burst, small), D
// fx-satellite + fx-crash-burst, C fx-wormhole. If any fails to load,
// painting falls back to the procedural drawing for that piece, so
// behaviour never depends on the art arriving.
let daggerImg = null, burstImg = null, slashImg = null, beamImg = null, wellImg = null, auraImg = null
let orbImg = null, satImg = null, crashImg = null, wormImg = null
if (typeof Image !== 'undefined') {
  daggerImg = new Image()
  daggerImg.src = new URL('../../../assets/skills/ah-nine/fx-dagger.webp', import.meta.url).href
  burstImg = new Image()
  burstImg.src = new URL('../../../assets/skills/ah-nine/fx-hit-burst.webp', import.meta.url).href
  slashImg = new Image()
  slashImg.src = new URL('../../../assets/skills/ah-nine/fx-slash-arc.webp', import.meta.url).href
  beamImg = new Image()
  beamImg.src = new URL('../../../assets/skills/ah-nine/fx-railgun-beam.webp', import.meta.url).href
  wellImg = new Image()
  wellImg.src = new URL('../../../assets/skills/ah-nine/fx-gravity-well.webp', import.meta.url).href
  auraImg = new Image()
  auraImg.src = new URL('../../../assets/skills/ah-nine/fx-phase-aura.webp', import.meta.url).href
  orbImg = new Image()
  orbImg.src = new URL('../../../assets/skills/ah-nine/fx-satellite-orb.webp', import.meta.url).href
  satImg = new Image()
  satImg.src = new URL('../../../assets/skills/ah-nine/fx-satellite.webp', import.meta.url).href
  crashImg = new Image()
  crashImg.src = new URL('../../../assets/skills/ah-nine/fx-crash-burst.webp', import.meta.url).href
  wormImg = new Image()
  wormImg.src = new URL('../../../assets/skills/ah-nine/fx-wormhole.webp', import.meta.url).href
}
const imgReady = im => !!(im && im.complete && im.naturalWidth)

export function ahNineController(g) {
  const s = g.s, p = g.player
  let busyUntil = 0, chainStage = 0, chainUntil = 0, wantChain = false
  let projectiles = [], waves = [], beams = [], particles = [], decals = [], portals = [], bursts = [], slashes = [], crashFx = []
  let grav = null, crash = null, satTimer = 0, fxRecords = []
  const now = () => g.time
  const tier = () => [10, 20, 50, 80, 100, 150].filter(b => s.level >= b).length + 1
  const newCtx = () => ({cast: g.beginDamageCast(), scale: g.multiplier, stats: {...g.attackStats}})
  const recordFx = rec => fxRecords.push({t: 0, ...rec})
  const later = (delay, fn) => g.events.push({at: now() + delay, fn})
  const fxFor = (slot, lines) => ({id: 9, rank: rank(s, slot), action: slot, basic: slot === 6,
    lines, tier: tier(), x: p.x, y: p.y - 40, dir: p.dir, combo: 0, start: now()})

  // ---- particle pool (capped; oldest recycled) ----
  function spawn(pt) { if (particles.length >= 420) particles.shift(); particles.push({life: 0, max: .6, ...pt}) }
  function sparks(x, y, n, col, spd = 160, up = -40) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * spd
      spawn({kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + up, col, size: 2 + Math.random() * 3, max: .3 + Math.random() * .3}) }
  }
  function shards(x, y, n, col = VIO) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 130
      spawn({kind: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, rot: Math.random() * TAU, vr: (Math.random() - .5) * 9,
        col, size: 4 + Math.random() * 6, max: .45 + Math.random() * .4}) }
  }
  function dust(x, y, n, spread = 60) {
    for (let i = 0; i < n; i++) spawn({kind: 'dust', x: x + (Math.random() - .5) * spread, y: y - Math.random() * 5,
      vx: (Math.random() - .5) * 70, vy: -10 - Math.random() * 26, col: '196,178,152', size: 14 + Math.random() * 24, max: .6 + Math.random() * .6})
  }
  function debris(x, y, ground, n, base = 1) {
    const cols = ['#8d9299', '#6f747a', '#a49a8b', '#cfd6dd', '#b18cff']
    for (let i = 0; i < n; i++) spawn({kind: 'debris', x, y, vx: (Math.random() - .5) * 260, vy: -70 - Math.random() * 210,
      rot: Math.random() * TAU, vr: (Math.random() - .5) * 10, ground, col: cols[i % cols.length],
      size: (3 + Math.random() * 6) * base, max: 1 + Math.random() * .8})
  }
  function ringFx(x, y, r, col, max = .35) { spawn({kind: 'ring', x, y, r, col, size: 2.5, max}) }
  function hitBurst(m, slot, lines) { contact(g, fxFor(slot, lines), m, lines - 1); sparks(m.x, m.y - m.w * .46, 5, VIO)
    // Sprite hit art pops on the target at the impact moment (same hit
    // point contact() uses): Z its burst, X a slash arc per swarm hit,
    // B the burst scaled up on the slam, S the burst small on each zap.
    // Other slots keep sparks only.
    if (slot === 6) { if (bursts.length >= 24) bursts.shift()
      bursts.push({x: m.x, y: m.y - m.w * .46, rot: Math.random() * TAU, life: 0, max: .22}) }
    else if (slot === 0) { if (slashes.length >= 24) slashes.shift()
      slashes.push({x: m.x, y: m.y - m.w * .46, rot: (Math.random() - .5) * 1.1, flip: Math.random() < .5 ? -1 : 1, life: 0, max: .18}) }
    else if (slot === 2) { if (bursts.length >= 24) bursts.shift()
      bursts.push({x: m.x, y: m.y - m.w * .46, rot: Math.random() * TAU, life: 0, max: .3, size: 175}) }
    else if (slot === 4) { if (bursts.length >= 24) bursts.shift()
      bursts.push({x: m.x, y: m.y - m.w * .46, rot: Math.random() * TAU, life: 0, max: .22, size: 60}) } }

  // Pay a mob its full lines for one cast, one line per strike call.
  function pay(m, total, lines, ctx, slot) {
    if (!m) return
    for (let i = 0; i < lines; i++) g.strike(m, total / lines, 0, ctx.scale, false, ctx.stats, ctx.cast)
    hitBurst(m, slot, lines)
  }
  // Rear rule (in-game standard, same as Pendy/Pengu's REAR): forward-
  // facing attacks stay eligible until 135px behind the player's
  // centre — body half 125 + ~10px rear margin — not just the sprite's
  // half width. Ah Nine used a stricter 28px margin before this alignment.
  const REAR = 135
  const inFront = (m, range, back = REAR) => (m.x - p.x) * p.dir >= -back && Math.abs(m.y - p.y) < 110
  const targetsAhead = (range, cap, back) => g.enemies.filter(m => m.hp > 0 && !m.reserved && inFront(m, range, back) &&
    Math.abs(m.x - p.x) <= range).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, cap)

  function gate(slot, h) {
    if (!h.rank) { g.cue('Unlocks at level ' + unlock(slot)); return false }
    if (s.mp < h.mp) { g.cue('Need ' + h.mp + ' MP'); return false }
    return true
  }
  function startCast(slot, h) {
    s.mp -= h.mp; p.attack = Math.max(p.attack, h.recovery); s.attackCD = p.attack
    busyUntil = Math.max(busyUntil, now() + h.recovery)
    g.showCast?.(slot); g.emit('skill', slot); g.emit('save')
  }

  // ---------- Z: Psychic Daggers (3-step combo) ----------
  function castZ() {
    const h = spell(s, 6)
    if (!gate(6, h)) return false
    if (now() < busyUntil) { wantChain = true; return false }
    if (now() > chainUntil) chainStage = 0
    const steps = skillModule(9, 6).steps, step = steps[chainStage]
    const total = h.power * step.factor
    g.showCast?.(6, chainStage + 1, steps.length)
    chainStage = (chainStage + 1) % steps.length; chainUntil = now() + h.recovery + COMBO_RESET_SECONDS
    startCast(6, h)
    const ctx = newCtx()
    recordFx({lines: step.lines, life: 1.2, lock: h.recovery, events: [.18]})
    // Cast beat: two daggers materialise beside her hands, then streak out.
    shards(p.x + p.dir * 20, p.y - 66, 4)
    projectiles.push({kind: 'dagger', x: p.x + p.dir * 26, y: p.y - 62, vx: p.dir * 1450, dir: p.dir,
      range: h.range, travelled: 0, lines: step.lines, total, targets: h.targets, hitSet: new Set(), ctx, slot: 6, size: 30 + tier() * 2})
    if (step.step === 3) projectiles.push({kind: 'dagger', x: p.x + p.dir * 26, y: p.y - 40, vx: p.dir * 1450, dir: p.dir,
      range: h.range, travelled: 0, lines: step.lines, total: 0, targets: h.targets, hitSet: new Set(), ctx, slot: 6, size: 24 + tier() * 2, ghost: true})
    return true
  }

  // ---------- X: Blade of Discipline (dagger swarm wave) ----------
  function castX() {
    const h = spell(s, 0)
    if (!gate(0, h) || now() < busyUntil) return false
    startCast(0, h)
    const ctx = newCtx()
    recordFx({lines: h.lines, life: 1.6, lock: h.recovery, events: [h.delay]})
    // Beat 1: daggers orbit her; beat 2 (at delay): the swarm launches.
    for (let i = 0; i < 5 + tier(); i++) { const a = i / (5 + tier()) * TAU
      spawn({kind: 'orbit', x: p.x, y: p.y - 55, a, r: 44, col: VIO, size: 13, max: h.delay + .05, host: true}) }
    later(h.delay, () => {
      waves.push({x: p.x + p.dir * 30, x0: p.x + p.dir * 30, y: p.y, dir: p.dir, speed: 1550, range: h.range, travelled: 0,
        lines: h.lines, total: h.power, cap: h.targets, hitSet: new Set(), ctx, slot: 0, tier: tier()})
      g.emit('attack')
    })
    return true
  }

  // ---------- V: Railgun (ST beam) ----------
  function castV() {
    const h = spell(s, 1)
    if (!gate(1, h) || now() < busyUntil) return false
    startCast(1, h)
    const ctx = newCtx()
    recordFx({lines: h.lines, life: 1.4, lock: h.recovery, events: [h.delay]})
    // Charge beat: rails converge, rings collapse onto her hands.
    for (let i = 0; i < 3; i++) later(i * .07, () => ringFx(p.x + p.dir * 34, p.y - 58, 46 - i * 12, VIO2, .18))
    later(h.delay, () => {
      const group = targetsAhead(h.range, 99).sort((a, b) => Number(!!b.boss) - Number(!!a.boss) || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
      const m = group[0]
      const endX = m ? m.x : p.x + p.dir * h.range
      beams.push({kind: 'rail', x0: p.x + p.dir * 30, y0: p.y - 58, x1: endX, y1: m ? m.y - m.w * .46 : p.y - 58, life: 0, max: .34, tier: tier()})
      sparks(endX, m ? m.y - m.w * .46 : p.y - 58, 14, VIO2, 220)
      if (m) for (let n = 0; n < h.lines; n++) later(n * h.tick, () => { if (m.hp > 0 || ctx.cast.landed.has(m)) pay(m, h.power / h.lines, 1, ctx, 1) })
      g.emit('attack')
    })
    return true
  }

  // ---------- B: Gravity Flux (scripted lift -> hold -> slam) ----------
  function castB() {
    const h = spell(s, 2)
    if (!gate(2, h) || now() < busyUntil || g.skillCD[2] > 0 || grav) return false
    startCast(2, h); g.skillCD[2] = h.cooldown
    const mod = skillModule(9, 2), r = rank(s, 2)
    const cx = p.x + p.dir * h.range * .5, radius = h.range * .62
    const field = g.enemies.filter(m => m.hp > 0 && !m.reserved && Math.abs(m.x - cx) <= radius && Math.abs(m.y - p.y) < 130)
      .sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))
    const lifted = field.filter(m => !m.boss).slice(0, h.targets)
    const bosses = field.filter(m => m.boss)
    for (const e of lifted) { e.reserved = true }
    grav = {list: lifted.map(m => ({m, sy: m.y})), bosses, cx, groundY: p.y, radius,
      lift: mod.liftHeight[r] || 140, hold: mod.holdSeconds, t: 0, delay: h.delay, ctx: newCtx(),
      lines: h.lines, total: h.power, slammed: false}
    recordFx({lines: h.lines, life: 2, lock: h.recovery, events: [h.delay + .3 + mod.holdSeconds + .12]})
    ringFx(cx, p.y, radius * .4, VIO, .4)
    return true
  }
  function updateGrav(dt) {
    if (!grav) return
    grav.t += dt
    const rise = .3, slamT = .12, t = grav.t - grav.delay
    if (t < 0) return
    if (t < rise) { const u = easeOut(t / rise); for (const e of grav.list) e.m.y = e.sy - grav.lift * u; return }
    if (t < rise + grav.hold) { for (const e of grav.list) { e.m.y = e.sy - grav.lift; if (Math.random() < .3) sparks(e.m.x, e.m.y - 6, 1, VIO, 40, 20) } return }
    if (t < rise + grav.hold + slamT) { const u = easeIn((t - rise - grav.hold) / slamT); for (const e of grav.list) e.m.y = e.sy - grav.lift * (1 - u); return }
    if (!grav.slammed) {
      grav.slammed = true
      for (const e of grav.list) { e.m.y = e.sy; e.m.reserved = false
        pay(e.m, grav.total, grav.lines, grav.ctx, 2); dust(e.m.x, e.sy, 5, 50); debris(e.m.x, e.sy, e.sy, 3, .7) }
      for (const m of grav.bosses) { m.reaction = {start: now(), dir: Math.sign(m.x - p.x) || 1, force: .26}
        pay(m, grav.total, grav.lines, grav.ctx, 2); dust(m.x, m.y, 8, 80) }
      ringFx(grav.cx, grav.groundY, grav.radius * .8, VIO, .4); ringFx(grav.cx, grav.groundY, grav.radius * .45, VIO2, .3)
      dust(grav.cx, grav.groundY, 12, grav.radius)
    }
    if (t > rise + grav.hold + slamT + .25) grav = null
  }

  // ---------- A: Phase Amplification (damage buff) ----------
  function castA() {
    const h = spell(s, 3)
    if (!gate(3, h) || g.skillCD[3] > 0) return false
    startCast(3, h); g.skillCD[3] = 30
    s.boosts[0] = h.duration
    for (let i = 0; i < 3; i++) later(i * .09, () => ringFx(p.x, p.y - 50, 30 + i * 16, i ? VIO : VIO2, .3))
    shards(p.x, p.y - 60, 10); g.emit('save')
    recordFx({lines: 0, life: .6, lock: h.recovery, events: []})
    return true
  }

  // ---------- S: Psychic Satellite (utility buff) ----------
  function castS() {
    const h = spell(s, 4)
    if (!gate(4, h) || g.skillCD[4] > 0) return false
    startCast(4, h); g.skillCD[4] = 30
    const row = stageRow(9, 4, rank(s, 4))
    s.boosts[1] = row?.duration ?? 16; satTimer = 0
    portals.push({x: p.x, y: p.y - 120, life: 0, max: .45, r: 34, col: VIO})
    sparks(p.x, p.y - 110, 10, VIO2); g.emit('save')
    recordFx({lines: 0, life: .6, lock: h.recovery, events: []})
    return true
  }
  function updateSatellite(dt) {
    if (s.boosts[1] <= 0) return
    satTimer -= dt
    if (satTimer > 0) return
    satTimer = skillModule(9, 4).zapInterval
    const h = spell(s, 4)
    const near = g.enemies.filter(m => m.hp > 0 && !m.reserved && Math.hypot(m.x - p.x, m.y - p.y) <= h.range)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]
    if (!near) return
    const sp = satellitePos(p, now()), sx = sp.x, sy = sp.y
    beams.push({kind: 'zap', x0: sx, y0: sy, x1: near.x, y1: near.y - near.w * .46, life: 0, max: .16, tier: 1})
    pay(near, h.power, h.lines, newCtx(), 4)
  }

  // ---------- D: Satellite Crash (centred ulti) ----------
  function castD() {
    const h = spell(s, 5)
    if (!gate(5, h) || now() < busyUntil || g.skillCD[5] > 0) return false
    startCast(5, h); g.skillCD[5] = h.cooldown
    const row = stageRow(9, 5, rank(s, 5))
    crash = {cx: p.x, groundY: p.y, width: row?.width ?? h.range * 2, t: 0, fall: 1.5,
      lines: h.lines, total: h.power, cap: h.targets, ctx: newCtx(), impacted: false, tier: tier()}
    recordFx({lines: h.lines, life: 4.4, lock: h.recovery, events: [1.5]})
    ringFx(p.x, p.y, 60, VIO, .5)
    return true
  }
  function updateCrash(dt) {
    if (!crash) return
    crash.t += dt
    if (!crash.impacted && crash.t >= crash.fall) {
      crash.impacted = true
      const hit = g.enemies.filter(m => m.hp > 0 && !m.reserved && Math.abs(m.x - crash.cx) <= crash.width / 2 && Math.abs(m.y - crash.groundY) < 150)
        .sort((a, b) => Math.abs(a.x - crash.cx) - Math.abs(b.x - crash.cx)).slice(0, crash.cap)
      for (const m of hit) pay(m, crash.total, crash.lines, crash.ctx, 5)
      crashFx.push({x: crash.cx, y: crash.groundY, w: crash.width, life: 0, max: .55})
      ringFx(crash.cx, crash.groundY, crash.width * .5, VIO, .5); ringFx(crash.cx, crash.groundY, crash.width * .3, VIO2, .4)
      dust(crash.cx, crash.groundY, 22, crash.width * .7); debris(crash.cx, crash.groundY, crash.groundY, 16 + crash.tier * 2, 1.2)
      decals.push({x: crash.cx, y: crash.groundY, w: 190 + crash.tier * 14, life: 0, max: 3.2}); if (decals.length > 10) decals.shift()
      g.shake = Math.max(g.shake, 5)
    }
    if (crash.t > 3.4) crash = null
  }

  // ---------- C: Wormhole ----------
  function castC(input = {}) {
    const m = mobility(s)
    if (!m.ready) { g.cue('Mobility unlocks at Lv. 10'); return false }
    if (g.status !== 'play' || p.action || s.motionCD > 0 || p.motion) return false
    if (s.mp < m.cost) { g.cue('Need ' + m.cost + ' MP'); return false }
    const d = input.left ? -1 : input.right ? 1 : p.dir
    const from = {x: p.x, y: p.y}
    portals.push({x: from.x, y: from.y - 55, life: 0, max: .4, r: 46, col: VIO})
    p.x = clamp(p.x + d * m.distance, 36, g.zone.length - 52); s.x = p.x
    p.dir = d; portals.push({x: p.x, y: p.y - 55, life: 0, max: .4, r: 46, col: VIO2})
    for (let i = 0; i <= 6; i++) { const u = i / 6
      spawn({kind: 'spark', x: from.x + (p.x - from.x) * u, y: from.y - 55 + Math.sin(u * 9) * 8, vx: 0, vy: 0, col: VIO, size: 3, max: .3}) }
    s.mp -= m.cost; s.motionCD = m.cooldown; g.started = true
    g.showCast?.(7); g.emit('blink'); g.emit('save')
    return true
  }

  function cast(slot, input) {
    if (slot === 6) return castZ()
    if (slot === 7) return castC(input)
    if (now() < busyUntil && slot !== 3 && slot !== 4) { return false }
    return [castX, castV, castB, castA, castS, castD][slot]?.() ?? false
  }

  function update(dt) {
    for (const rec of fxRecords) rec.t += dt
    fxRecords = fxRecords.filter(r => r.t < r.life + 1)
    // projectiles (Z daggers)
    for (const pr of projectiles) {
      pr.travelled += Math.abs(pr.vx) * dt; pr.x += pr.vx * dt
      if (Math.random() < .8) spawn({kind: 'spark', x: pr.x - pr.dir * 14, y: pr.y, vx: -pr.dir * 30, vy: 0, col: VIO, size: 2.4, max: .22})
      for (const m of g.enemies) {
        if (m.hp <= 0 || m.reserved || pr.hitSet.has(m) || pr.hitSet.size >= pr.targets) continue
        if (Math.abs(m.x - pr.x) < 34 && Math.abs((m.y - m.w * .46) - pr.y) < 62) {
          pr.hitSet.add(m); if (!pr.ghost) pay(m, pr.total, pr.lines, pr.ctx, pr.slot)
        }
      }
    }
    projectiles = projectiles.filter(pr => pr.travelled < pr.range)
    for (const b of bursts) b.life += dt
    bursts = bursts.filter(b => b.life < b.max)
    for (const sl of slashes) sl.life += dt
    slashes = slashes.filter(sl => sl.life < sl.max)
    // X swarm waves
    for (const w of waves) {
      w.travelled += w.speed * dt; w.x += w.dir * w.speed * dt
      for (let i = 0; i < 3; i++) spawn({kind: 'shard', x: w.x - w.dir * Math.random() * 60, y: w.y - 30 - Math.random() * 70,
        vx: -w.dir * 60, vy: 0, rot: Math.random() * TAU, vr: 4, col: i ? VIO : VIO2, size: 9 + w.tier, max: .3})
      for (const m of g.enemies) {
        if (m.hp <= 0 || m.reserved || w.hitSet.has(m) || w.hitSet.size >= w.cap) continue
        // Forward reach is measured off the wave head (95px grab); the
        // rear rule is measured off the LAUNCH point (w.x0): a mob stays
        // eligible while it is no more than REAR behind where the swarm
        // erupted — the head-relative form would shrink the standard
        // 135px rear margin by the spawn offset + first-frame travel.
        if ((m.x - w.x) * w.dir <= 95 && (m.x - w.x0) * w.dir >= -REAR && Math.abs(m.y - w.y) < 115) { w.hitSet.add(m); pay(m, w.total, w.lines, w.ctx, 0) }
      }
    }
    waves = waves.filter(w => w.travelled < w.range)
    for (const b of beams) b.life += dt
    beams = beams.filter(b => b.life < b.max)
    for (const pt of portals) pt.life += dt
    portals = portals.filter(pt => pt.life < pt.max)
    for (const fx of crashFx) fx.life += dt
    crashFx = crashFx.filter(fx => fx.life < fx.max)
    for (const pt of particles) { pt.life += dt
      if (pt.kind === 'debris') { pt.vy += 620 * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += pt.vr * dt
        if (pt.y > pt.ground - 3) { pt.y = pt.ground - 3; pt.vy *= -.32; pt.vx *= .6; pt.vr *= .5 } }
      else if (pt.kind === 'dust' || pt.kind === 'spark' || pt.kind === 'shard') { pt.x += (pt.vx || 0) * dt; pt.y += (pt.vy || 0) * dt; if (pt.rot != null) pt.rot += (pt.vr || 0) * dt }
    }
    particles = particles.filter(pt => pt.life < pt.max)
    for (const d of decals) d.life += dt
    decals = decals.filter(d => d.life < d.max)
    updateGrav(dt); updateCrash(dt); updateSatellite(dt)
    if (wantChain && now() >= busyUntil) { wantChain = false; if (chainStage !== 0) castZ() }
  }

  // ---------- painting ----------
  function dagger(c, x, y, a, len, col) {
    c.save(); c.translate(x, y); c.rotate(a)
    c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 8
    c.beginPath(); c.moveTo(len, 0); c.lineTo(0, -len * .18); c.lineTo(-len * .55, 0); c.lineTo(0, len * .18); c.closePath(); c.fill()
    c.restore()
  }
  // Sprite version of the Z dagger: fx-dagger.webp points RIGHT at rest,
  // so travel direction is a plain rotate (0 / PI) exactly like the
  // procedural path. Drawn ~90-120px long across tiers (pr.size 32..44).
  function daggerSprite(c, pr) {
    const w = pr.size * 2.7, h = w * daggerImg.naturalHeight / daggerImg.naturalWidth
    c.save(); c.translate(pr.x, pr.y); c.rotate(pr.dir > 0 ? 0 : Math.PI)
    if (pr.ghost) c.globalAlpha = .55
    c.shadowColor = 'rgba(' + VIO + ',1)'; c.shadowBlur = 10
    c.drawImage(daggerImg, -w / 2, -h / 2, w, h)
    c.restore()
  }
  // Small unshadowed dagger sprite (X orbit beat + swarm): same art and
  // point-right-at-rest convention as daggerSprite, sized by length.
  function daggerSpriteAt(c, x, y, ang, len, alpha = 1) {
    const h = len * daggerImg.naturalHeight / daggerImg.naturalWidth
    c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = alpha
    c.drawImage(daggerImg, -len / 2, -h / 2, len, h); c.restore()
  }
  // Sprite version of the V rail beam: fx-railgun-beam.webp carries its
  // muzzle flare at the LEFT (~13.5% across, ~51.5% down) and fires
  // right, so the frame is anchored flare-on-muzzle and scaled until
  // the tip reaches the beam's true end point (x1,y1) — drawn length
  // always equals the spell's actual reach / target distance. Height
  // follows the art's aspect, capped so long whiff shots stay beam-like.
  // Sprite version of the D satellite: fx-satellite.webp's body sits at
  // ~(36%, 55%) of the frame with its dish leading toward the lower-left
  // and psychic flames trailing to the upper-right — i.e. the art falls
  // toward its lower-left. Rotating by SAT_ROT about the body centre
  // turns that fall line vertical: nose down, flames up, so the sprite
  // tracks the same straight-down fall path the procedural rect used.
  // (x, y) is the body centre; SAT_EXT is how far the rotated dish/panel
  // tips reach below that centre at draw width 300, scaled by w/300 —
  // the fall path is offset up by it so the wreck rests ON the ground.
  const SAT_ROT = -.75, SAT_AX = .36, SAT_AY = .55
  function satSprite(c, x, y, rot, alpha, w) {
    const h = w * satImg.naturalHeight / satImg.naturalWidth
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot)
    c.drawImage(satImg, -SAT_AX * w, -SAT_AY * h, w, h); c.restore()
  }
  const satExt = w => w * .28
  function railSprite(c, b, u) {
    const dx = b.x1 - b.x0, dy = b.y1 - b.y0, len = Math.max(1, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx)
    const W = len / .855, H = Math.min(W * beamImg.naturalHeight / beamImg.naturalWidth, 250)
    c.save(); c.globalAlpha = Math.max(0, u); c.translate(b.x0, b.y0); c.rotate(ang)
    c.shadowColor = 'rgba(' + VIO + ',1)'; c.shadowBlur = 14
    c.drawImage(beamImg, -.135 * W, -.515 * H, W, H)
    c.restore()
  }
  function paint(c, behind) {
    if (behind) {
      // A (Phase Amplification): sprite aura for the whole buff —
      // fx-phase-aura.webp's magic circle sits ~86% down the art, so
      // the frame is placed for the circle to land on her feet (p.y),
      // flames rising past her head. Procedural fallback: no aura
      // (the cast rings/shards still play in the front pass).
      if (s.boosts[0] > 0 && imgReady(auraImg)) { const H = 265, W = H * auraImg.naturalWidth / auraImg.naturalHeight
        c.save(); c.globalAlpha = .76 + .12 * Math.sin(now() * 7.3)
        c.drawImage(auraImg, p.x - W / 2, p.y + 2 - .86 * H, W, H); c.restore() }
      // Gravity field disc + lift columns, under the actors.
      if (grav && grav.t >= 0) { const u = Math.min(1, Math.max(0, grav.t / .3))
        c.save(); c.globalAlpha = .3 * u; c.fillStyle = 'rgba(' + DEEP + ',.55)'
        c.beginPath(); c.ellipse(grav.cx, grav.groundY + 4, grav.radius, 16, 0, 0, TAU); c.fill()
        c.globalAlpha = .55 * u; c.strokeStyle = 'rgba(' + VIO + ',1)'; c.lineWidth = 2
        c.beginPath(); c.ellipse(grav.cx, grav.groundY + 4, grav.radius * (1 - .12 * Math.sin(now() * 7)), 16, 0, 0, TAU); c.stroke()
        for (const e of grav.list) { c.globalAlpha = .16; c.fillStyle = 'rgba(' + VIO + ',1)'
          c.fillRect(e.m.x - 20, e.m.y - 4, 40, -Math.max(0, e.sy - e.m.y)) }
        c.restore()
        // B: the gravity well itself — fx-gravity-well.webp vortex
        // centred on the field, hovering mid-lift, slowly rotating
        // behind the lifted mobs; dies down once the slam lands.
        if (imgReady(wellImg)) { const d = grav.radius * 1.35, cy = grav.groundY - grav.lift * .55
          c.save(); c.globalAlpha = (.5 + .08 * Math.sin(now() * 5)) * u * (grav.slammed ? .35 : 1)
          c.translate(grav.cx, cy); c.rotate(now() * .8)
          c.drawImage(wellImg, -d / 2, -d / 2, d, d * wellImg.naturalHeight / wellImg.naturalWidth); c.restore() } }
      for (const d of decals) { const a = 1 - d.life / d.max
        c.save(); c.globalAlpha = .5 * a; c.fillStyle = '#3a3340'
        c.beginPath(); c.ellipse(d.x, d.y + 5, d.w / 2, 10, 0, 0, TAU); c.fill()
        c.strokeStyle = 'rgba(20,16,28,.8)'; c.lineWidth = 2
        for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(d.x + i * 22, d.y + 5); c.lineTo(d.x + i * 34, d.y + (i % 2 ? 11 : 1)); c.stroke() }
        c.restore() }
      return
    }
    // D impact burst: fx-crash-burst.webp's bright core sits ~79% down
    // the art, so the frame is placed for the core to land on the
    // ground line; it pops wide across the hitbox and fades fast.
    // Painted before the wreck so the satellite sits in its own crater.
    if (imgReady(crashImg)) for (const fx of crashFx) { const u = fx.life / fx.max
      const W = fx.w * (.8 + .25 * easeOut(u)), H = W * crashImg.naturalHeight / crashImg.naturalWidth
      c.save(); c.globalAlpha = .95 * (1 - u)
      c.drawImage(crashImg, fx.x - W / 2, fx.y - .79 * H, W, H); c.restore() }
    // Satellite Crash: targeting reticle + falling satellite + wreck.
    if (crash) { const gy = crash.groundY
      c.save()
      if (!crash.impacted) { const u = crash.t / crash.fall
        c.globalAlpha = .5 + .3 * Math.sin(now() * 10); c.strokeStyle = 'rgba(' + VIO + ',1)'; c.lineWidth = 2
        c.strokeRect(crash.cx - crash.width / 2, gy - 190, crash.width, 190)
        c.globalAlpha = .8; c.beginPath(); c.ellipse(crash.cx, gy + 4, 90 + 30 * u, 13, 0, 0, TAU); c.stroke()
        const sy = gy - 980 + 980 * easeIn(u), sx = crash.cx
        // Sprite satellite rides the same fall path/timing, offset up
        // by its rotated lower extent so it lands ON the cast platform
        // inside the hitbox; procedural rect is the fallback.
        if (imgReady(satImg)) satSprite(c, sx, sy - satExt(300), SAT_ROT, 1, 300)
        else { c.translate(sx, sy); c.rotate(.5)
          c.fillStyle = '#9aa3ad'; c.fillRect(-52, -16, 104, 32)
          c.fillStyle = '#5b6672'; c.fillRect(-70, -26, 26, 52); c.fillRect(44, -26, 26, 52)
          c.fillStyle = 'rgba(' + VIO2 + ',1)'; c.fillRect(-52, -4, 104, 7)
          c.rotate(-.5); c.translate(-sx, -sy) }
        if (u > .55) for (let i = 0; i < 3; i++) spawn({kind: 'spark', x: sx + (Math.random() - .5) * 70, y: sy + 26, vx: 0, vy: 90, col: '255,170,80', size: 3, max: .3})
      } else { const t = crash.t - crash.fall, sink = Math.min(1, t / 2.4)
        // Wreck: the same sprite, nose-down in the crater, tipping as
        // it settles and fading on the procedural version's envelope.
        if (imgReady(satImg)) satSprite(c, crash.cx, gy - satExt(300) + sink * 10, SAT_ROT + sink * .5, 1 - sink * .55, 300)
        else { c.globalAlpha = 1 - sink * .55; c.translate(crash.cx, gy - 8 - sink * 6); c.rotate(.22 + sink * .3)
          c.fillStyle = '#79828c'; c.fillRect(-52, -16, 104, 32)
          c.fillStyle = '#4c545e'; c.fillRect(-70, -26, 26, 52); c.fillRect(44, -26, 26, 52)
          c.fillStyle = 'rgba(' + VIO2 + ',' + (1 - sink) + ')'; c.fillRect(-52, -4, 104, 7) } }
      c.restore() }
    // Wormhole portals: fx-wormhole.webp's vertical spiral fills its
    // frame, so the sprite scales with the same sin() envelope the
    // procedural rings used (r is the portal's peak half-height) and
    // drifts a quarter-turn over its life; rings are the fallback.
    // x1.4 sprite bump (xxRome, 2026-12-28): at r=46 the C portals peaked
    // ~103px tall — shorter than Ah Nine's body, so she occluded the exit
    // portal. The sprite now peaks ~145px; the shared path means S's
    // smaller cast-in portal (r=34) scales by the same 1.4 for
    // consistency. Draw-only: envelope, life and blink are unchanged.
    for (const pt of portals) { const u = pt.life / pt.max, r = pt.r * Math.sin(Math.min(1, u) * Math.PI)
      if (imgReady(wormImg)) { const H = r * 2 * 1.12 * 1.4, W = H * wormImg.naturalWidth / wormImg.naturalHeight
        c.save(); c.globalAlpha = .92 * (1 - u); c.translate(pt.x, pt.y); c.rotate((u - .5) * .7)
        c.drawImage(wormImg, -W / 2, -H / 2, W, H); c.restore(); continue }
      c.save(); c.globalAlpha = .85 * (1 - u); c.strokeStyle = 'rgba(' + pt.col + ',1)'; c.lineWidth = 3
      c.beginPath(); c.ellipse(pt.x, pt.y, r * .42, r, 0, 0, TAU); c.stroke()
      c.lineWidth = 1.4; c.beginPath(); c.ellipse(pt.x, pt.y, r * .2, r * .62, 0, 0, TAU); c.stroke(); c.restore() }
    // X orbit beat: sprite daggers when the art is in, procedural else.
    for (const pt of particles) if (pt.kind === 'orbit') { const a = pt.a + now() * 11, ox = p.x + Math.cos(a) * pt.r, oy = p.y - 55 + Math.sin(a) * 13
      if (imgReady(daggerImg)) daggerSpriteAt(c, ox, oy, a + Math.PI / 2, 30, .9)
      else dagger(c, ox, oy, a + Math.PI / 2, 13, '#d9c6ff') }
    // Projectiles + waves.
    for (const pr of projectiles) { if (imgReady(daggerImg)) daggerSprite(c, pr)
      else dagger(c, pr.x, pr.y, pr.dir > 0 ? 0 : Math.PI, pr.size, pr.ghost ? '#8f7bd8' : '#e7dbff') }
    // Sprite hit bursts (pop on the target, quick scale-in + fade);
    // b.size is set per skill (Z 88 default, B slam 175).
    if (imgReady(burstImg)) for (const b of bursts) { const u = b.life / b.max, size = (b.size || 88) * (.55 + .6 * easeOut(u))
      c.save(); c.globalAlpha = .95 * (1 - u); c.translate(b.x, b.y); c.rotate(b.rot)
      c.drawImage(burstImg, -size / 2, -size / 2, size, size); c.restore() }
    // X hit slashes (sprite arc pops on each swarm target at the hit point).
    if (imgReady(slashImg)) for (const sl of slashes) { const u = sl.life / sl.max, size = 118 * (.7 + .45 * easeOut(u))
      c.save(); c.globalAlpha = .95 * (1 - u); c.translate(sl.x, sl.y); c.rotate(sl.rot); c.scale(sl.flip, 1)
      c.drawImage(slashImg, -size / 2, -size / 2, size * slashImg.naturalWidth / slashImg.naturalHeight, size); c.restore() }
    for (const w of waves) for (let i = 0; i < w.lines + 3; i++) { const bx = w.x - w.dir * (i % 4) * 26, by = w.y - 24 - ((i * 37) % 84), wa = w.dir > 0 ? Math.sin(now() * 13 + i) * .35 : Math.PI - Math.sin(now() * 13 + i) * .35
      if (imgReady(daggerImg)) daggerSpriteAt(c, bx, by, wa, (15 + w.tier * 1.4) * 2, i % 3 ? .95 : .8)
      else dagger(c, bx, by, wa, 15 + w.tier * 1.4, i % 3 ? '#d9c6ff' : '#9be9ff') }
    // Beams: V's rail beam is the sprite when loaded (S zaps and the
    // fallback stay procedural, exactly as before).
    for (const b of beams) { const u = 1 - b.life / b.max
      if (b.kind === 'rail' && imgReady(beamImg)) { railSprite(c, b, u); continue }
      const jag = b.kind === 'rail' ? 7 : 3
      c.save(); c.globalAlpha = Math.max(0, u)
      for (const [wdt, col, blur] of b.kind === 'rail' ? [[13, 'rgba(' + DEEP + ',.5)', 18], [6, 'rgba(' + VIO + ',.85)', 12], [2.4, '#ffffff', 8]] : [[4, 'rgba(' + VIO + ',.8)', 10], [1.6, '#fff', 6]]) {
        c.strokeStyle = col; c.lineWidth = wdt; c.shadowColor = col; c.shadowBlur = blur
        c.beginPath(); c.moveTo(b.x0, b.y0)
        for (let i = 1; i < 5; i++) { const u2 = i / 5; c.lineTo(b.x0 + (b.x1 - b.x0) * u2, b.y0 + (b.y1 - b.y0) * u2 + (Math.random() - .5) * jag) }
        c.lineTo(b.x1, b.y1); c.stroke() }
      c.restore() }
    // Psychic Satellite buff visual: the satellite itself, only while
    // S is up — fx-satellite-orb.webp (glowing orb + orbital ring)
    // centred on the same satellitePos() the zaps fire from, with the
    // procedural mini-satellite as fallback. The orb pulses gently
    // and brightens on the frame a zap leaves it.
    if (s.boosts[1] > 0) { const sp = satellitePos(p, now()), sx = sp.x, sy = sp.y
      if (imgReady(orbImg)) { const zap = beams.some(b => b.kind === 'zap' && b.life < .05)
        const W = 74 * (1 + .05 * Math.sin(now() * 3.1)) * (zap ? 1.12 : 1), H = W * orbImg.naturalHeight / orbImg.naturalWidth
        c.save(); c.translate(sx, sy); c.rotate(Math.sin(now() * 3) * .12)
        if (zap) { c.shadowColor = 'rgba(' + VIO + ',1)'; c.shadowBlur = 16 }
        c.drawImage(orbImg, -W / 2, -H / 2, W, H); c.restore() }
      else { c.save(); c.translate(sx, sy); c.rotate(Math.sin(now() * 3) * .3)
        c.fillStyle = '#aeb6bf'; c.fillRect(-11, -6, 22, 12)
        c.fillStyle = '#5b6672'; c.fillRect(-24, -8, 10, 16); c.fillRect(14, -8, 10, 16)
        c.fillStyle = 'rgba(' + VIO2 + ',1)'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore() }
      if (s.boosts[0] > 0) { c.save(); c.globalAlpha = .5; c.strokeStyle = 'rgba(' + VIO + ',1)'; c.lineWidth = 1.6
        c.beginPath(); c.ellipse(p.x, p.y - 52, 40, 52, 0, now() * 2, now() * 2 + 4.4); c.stroke(); c.restore() } }
    // Particles.
    for (const pt of particles) { const u = 1 - pt.life / pt.max
      c.save()
      if (pt.kind === 'spark') { c.globalAlpha = u; c.fillStyle = 'rgba(' + pt.col + ',1)'; c.beginPath(); c.arc(pt.x, pt.y, pt.size * u + .4, 0, TAU); c.fill() }
      else if (pt.kind === 'shard' || pt.kind === 'debris') { c.globalAlpha = Math.min(1, u * 1.6); c.translate(pt.x, pt.y); c.rotate(pt.rot || 0)
        c.fillStyle = pt.kind === 'shard' ? 'rgba(' + pt.col + ',1)' : pt.col
        c.beginPath(); c.moveTo(pt.size, 0); c.lineTo(-pt.size * .7, pt.size * .55); c.lineTo(-pt.size * .7, -pt.size * .55); c.closePath(); c.fill() }
      else if (pt.kind === 'dust') { c.globalAlpha = .34 * u; c.fillStyle = 'rgba(' + pt.col + ',1)'
        c.beginPath(); c.arc(pt.x, pt.y, pt.size * (1.6 - u * .6), 0, TAU); c.fill() }
      else if (pt.kind === 'ring') { c.globalAlpha = .7 * u; c.strokeStyle = 'rgba(' + pt.col + ',1)'; c.lineWidth = pt.size
        c.beginPath(); c.ellipse(pt.x, pt.y + 3, pt.r * (1.6 - u * .6), pt.r * .22 * (1.6 - u * .6), 0, 0, TAU); c.stroke() }
      c.restore() }
  }

  function background(c) {
    if (!crash) return
    // Ulti backdrop, centred on the cast point; the cast ground line
    // divides it 30/70 (70% above, 30% below) per the ulti rule.
    const W = crash.width + 360, H = CRASH_PANEL.height, gy = crash.groundY, top = panelTop(gy)
    const a = crash.t < .25 ? crash.t / .25 : crash.t > 3 ? Math.max(0, 1 - (crash.t - 3) / .4) : 1
    c.save(); c.globalAlpha = .88 * a
    const grad = c.createLinearGradient(0, top, 0, top + H)
    grad.addColorStop(0, '#171233'); grad.addColorStop(.7, '#241a4d'); grad.addColorStop(1, '#120e26')
    c.fillStyle = grad; c.fillRect(crash.cx - W / 2, top, W, H)
    c.globalAlpha = .5 * a; c.strokeStyle = 'rgba(' + VIO + ',1)'; c.lineWidth = 1
    for (let i = 0; i < 14; i++) { const sx = crash.cx - W / 2 + (i * 173) % W, sy = top + (i * 97) % (H * .62)
      c.beginPath(); c.arc(sx, sy, 1.6, 0, TAU); c.fillStyle = '#e9e2ff'; c.fill() }
    c.globalAlpha = .8 * a; c.strokeStyle = 'rgba(' + VIO2 + ',1)'; c.lineWidth = 2
    c.strokeRect(crash.cx - W / 2, top, W, H)
    c.restore()
  }

  function reset() {
    if (grav) for (const e of grav.list) { e.m.y = e.sy; e.m.reserved = false }
    grav = null; crash = null; projectiles = []; waves = []; beams = []; particles = []; portals = []; bursts = []; slashes = []; crashFx = []
    chainStage = 0; wantChain = false; busyUntil = 0
  }

  return {
    cast, update, paint, background, reset,
    release() { wantChain = false },
    before() { return undefined },
    after() {},
    pose(c) { if (grav || crash) { c.translate(0, -5); return true } return false },
    comboNext(slot) { if (slot === 6) return chainStage + 1; return 1 },
    comboSteps(slot) { return skillModule(9, slot)?.steps?.length || 0 },
    get body() { return bodyImg && bodyImg.complete && bodyImg.naturalWidth ? bodyImg : undefined },
    get effects() { return fxRecords },
    get projectiles() { return projectiles },
    get bursts() { return bursts },
    get slashes() { return slashes },
    get grav() { return grav },
    get crash() { return crash },
    get particles() { return particles },
  }
}

// Ah Nine pack — shared effect constants/helpers for her skills.
// Palette + easing + the v55.01 visual ladders and geometry helpers live
// here so skills.js stays about behaviour. All values are lifted from
// the approved preview code (implementation pack v55.01, ground truth).
export const VIO = '177,140,255'    // psychic violet (rgb triplet string)
export const VIO2 = '103,232,255'   // rail cyan
export const CY = VIO2
export const DEEP = '88,60,180'     // gravity deep violet
export const GOLD = '255,215,94'    // X aura gold (#ffd75e family)
export const easeOut = t => 1 - (1 - t) * (1 - t)
export const easeIn = t => t * t
export const smooth = t => t * t * (3 - 2 * t)
export const TAU = Math.PI * 2
// Satellite Crash backdrop geometry (ulti centring rule): the panel is
// centred on the cast x; the cast ground line sits 30% from its bottom.
export const CRASH_PANEL = {height: 620, bottomFrac: .3}
export const panelTop = groundY => groundY - CRASH_PANEL.height * (1 - CRASH_PANEL.bottomFrac)

// ---- Rear reach (pack §3.1): her narrow chibi body — drawn half-width
// 33.15 + 20 = 53.1px from centre, replacing the game-wide 135 for HER
// forward skills (Z trapezoid rear line, X envelope rear, V beam rear).
export const REAR = 53.1
export const rearReach = () => REAR

// ---- FXT visual-escalation table (pack §1.0.2, preview code values):
// keyed by tier 1..7 — particle factor p, trail length, burst scale,
// layers, spark multiplier, and the echo/decal/motes/shimmer gates.
export const FXT = [null,
  {p: .45, trail: 5, burst: .85, layers: 1, sparks: .40, echo: 0, decal: 0, motes: 0, shimmer: 0},
  {p: .60, trail: 6, burst: .92, layers: 1, sparks: .70, echo: 0, decal: 0, motes: 0, shimmer: 0},
  {p: 1.20, trail: 7, burst: 1.00, layers: 2, sparks: 1.50, echo: 0, decal: 1, motes: 0, shimmer: 0},
  {p: 1.50, trail: 8, burst: 1.05, layers: 2, sparks: 1.65, echo: 0, decal: 1, motes: 0, shimmer: 0},
  {p: 1.70, trail: 9, burst: 1.12, layers: 2, sparks: 1.85, echo: 1, decal: 1, motes: 0, shimmer: 0},
  {p: 1.95, trail: 10, burst: 1.18, layers: 3, sparks: 2.10, echo: 1, decal: 1, motes: 1, shimmer: 1},
  {p: 2.20, trail: 11, burst: 1.25, layers: 3, sparks: 2.40, echo: 1, decal: 1, motes: 1, shimmer: 1}]
// ---- HSZ hit-effect size ladder (pack §1.0.3), tiers 1..7.
export const HSZ = [0, .62, .72, .84, 1, 1.15, 1.32, 1.5]

// ---- Z geometry: trapezoid aim model (pack §1.1). Origin = launch
// point 30px ahead of centre, 62 up. Near half-height 84; far half =
// range*tan(halfAngle) + 100; ZHALF in degrees by tier.
// v55.05 (xxRome): vertical reach widened — far-half TARGETS by tier
// I-VII are [175, 185, 205, 225, 255, 290, 350] (±350 at Tier VII,
// smaller increases at lower tiers; pre-v55.05 far halves were
// [157, 160, 174, 180, 198, 205, 233]). The angles below land the
// computed farHalf within ~0.5px of each target at that tier's stage
// range (540/575/600/650/700/750/840) — pinned by the v55.05 test.
export const ZHALF = [0, 7.9, 8.4, 9.9, 10.9, 12.5, 14.2, 16.6]
export function zTrap(p, range, tier) {
  const half = ZHALF[tier] * Math.PI / 180
  return {ox: p.x + p.dir * 30, oy: p.y - 62, range, half, farHalf: range * Math.tan(half) + 100}
}
// cy = the mob's hit centre height (game hitPoint convention).
export function inTrap(m, cy, tr, p, hy) {
  const dx = (m.x - tr.ox) * p.dir, dy = cy - tr.oy
  if (dx < 0) return dx >= -(REAR + 30) && Math.abs((hy ?? m.y) - p.y) <= 115
  if (dx > tr.range) return false
  return Math.abs(dy) <= 84 + (tr.farHalf - 84) * (dx / tr.range)
}
// ---- V geometry: trapezoid aim model (v56.33, xxRome via Skills
// Edit 1). One function drives BOTH hit eligibility and the visual
// aim (the charge beam + fleet converge on the target this trapezoid
// selects) — displayed = delivered. The trapezoid is centred on the
// beam axis (muzzle height, p.y - 64) and tested against the mob's
// hit centre cy, exactly like Z's inTrap above. Widths are FULL
// widths from the numbers file (trapNear/trapFar by rank).
// Rear: the trapezoid starts AT Ah Nine (dx = 0); behind her the
// shipped V rear rule is kept verbatim inside the same function —
// 53.1px behind centre inside the +/-115 ground band (pack §3.1),
// so a mob just behind her is paid exactly as before v56.33.
export function vTrap(p, range, near, far) {
  return {ox: p.x, oy: p.y - 64, range, nearHalf: near / 2, farHalf: far / 2}
}
export function inVTrap(m, cy, tr, p, hy) {
  const dx = (m.x - tr.ox) * p.dir
  if (dx < 0) return dx >= -REAR && Math.abs((hy ?? m.y) - p.y) <= 115
  if (dx > tr.range) return false
  return Math.abs(cy - tr.oy) <= tr.nearHalf + (tr.farHalf - tr.nearHalf) * (dx / tr.range)
}
// Homing turn-rate ladder (rad/s), tiers 1..7; pen rides 1.2x rate/4.
export const ZTURN = [0, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5]
export const zPenTurn = tier => 1.2 * ZTURN[tier] / 4
// Weapon auras (Tier V+): Z cyan family, X a step fainter in gold.
export const ZAURA = {5: {a: .14, r: .75, tr: 1}, 6: {a: .21, r: .82, tr: .85}, 7: {a: .27, r: .92, tr: .68}}
export const XAURA = {5: {a: .12, r: .72, tr: 1}, 6: {a: .18, r: .80, tr: .85}, 7: {a: .24, r: .90, tr: .68}}
// Sparkle ladders: I-II zero; Z carries spread/drift/life, X count only.
// v56.22 (xxRome): Z's mul — the sparkle-count dial — is halved at
// tiers V–VII (1.7/2.3/3 → .85/1.15/1.5); spread/drift/life unchanged.
export const ZSPARK = {3: {mul: .5, spread: 6, drift: 0, life: 1}, 4: {mul: 1.2, spread: 12, drift: 0, life: 1},
  5: {mul: .85, spread: 18, drift: 0, life: 1.1}, 6: {mul: 1.15, spread: 26, drift: 100, life: 1.5},
  7: {mul: 1.5, spread: 36, drift: 140, life: 1.8}}
export const XSPARK = {3: {mul: .5}, 4: {mul: 1.7}, 5: {mul: 2.4}, 6: {mul: 3.2}, 7: {mul: 4.2}}
// Real-weapon lineup (visual composition only): PROJ len factors + spin
// flags; XSZ is the X draw-size factor per weapon type.
export const PROJ = {dagger: {len: 1, spin: 0}, knife: {len: 1.02, spin: 0}, kunai: {len: .98, spin: 0},
  shuriken: {len: .8, spin: 1}, scalpel: {len: .7, spin: 0}, chakram: {len: 1.05, spin: 1},
  spike: {len: .85, spin: 0}, sai: {len: 1.04, spin: 0}}
export const XSZ = {dagger: 1, knife: 1.05, kunai: 1, shuriken: .8, scalpel: .75, chakram: 1.05, spike: .9, sai: 1.08}
export function escortTypes(tier) {
  return tier >= 7 ? ['dagger', 'spike', 'kunai', 'sai'] : tier >= 6 ? ['dagger', 'knife', 'spike', 'shuriken']
    : ['dagger', 'knife', 'kunai', 'shuriken']
}
export function clusterTypes(step, item, cnt, tier) {
  if (tier <= 2) return Array.from({length: cnt}, (_, i) => i % 2 ? 'knife' : 'dagger')
  if (tier === 3) { const pat = ['dagger', 'knife', 'kunai']; return Array.from({length: cnt}, (_, i) => pat[i % 3]) }
  let pat
  if (step === 2) pat = tier >= 7 ? ['dagger', 'knife', 'kunai', 'sai'] : ['dagger', 'knife', 'kunai', 'shuriken']
  else if (step === 3) pat = item === 0 ? (tier >= 6 ? ['dagger', 'spike', 'shuriken'] : (tier >= 5 ? ['dagger', 'shuriken', 'scalpel'] : ['dagger', 'shuriken', 'knife']))
    : (tier >= 7 ? ['kunai', 'scalpel', 'sai'] : (tier >= 6 ? ['kunai', 'scalpel', 'spike'] : (tier >= 5 ? ['kunai', 'scalpel', 'shuriken'] : ['kunai', 'dagger', 'shuriken'])))
  else pat = tier >= 7 ? ['dagger', 'spike', 'spike'] : (tier >= 6 ? ['dagger', 'spike', 'knife'] : (tier >= 5 ? ['dagger', 'scalpel', 'knife'] : ['dagger', 'knife', 'shuriken']))
  return Array.from({length: cnt}, (_, i) => pat[i % pat.length])
}
// Dispersed pull-in sectors for Z formations (seeded shuffle per cast).
export const ZSECT = [[0.08, -1, 300, 470], [-0.8, -0.62, 280, 430], [1, -0.12, 340, 520], [0.88, 0.55, 240, 380],
  [-0.85, 0.5, 240, 380], [-1, -0.05, 300, 460], [0.72, -0.72, 280, 430], [0.45, 0.82, 220, 340]]
export function zOrigins(seedN, hx, hy, face, cnt) {
  let rs = (seedN >>> 0) || 1
  const rnd = () => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs / 0x7fffffff }
  const idx = ZSECT.map((_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t2 = idx[i]; idx[i] = idx[j]; idx[j] = t2 }
  return Array.from({length: cnt}, (_, j) => { const s = ZSECT[idx[j % idx.length]], d = s[2] + rnd() * (s[3] - s[2])
    return {x: hx + s[0] * d * face, y: hy + s[1] * d, delay: j * 0.010 + rnd() * 0.008, sect: idx[j % idx.length]} })
}
export const ZSLOT2 = [[0, 0], [-16, -24], [16, -24], [-28, 2], [28, 2], [-16, 26], [16, 26], [0, -48]]
export function zSlotFor(step, i, n, tr, p) {
  // v55.02 (Z audit Z-3): anchors are relative to her BODY CENTRE. The
  // preview's centre is feet-59 (118-tall body); her in-game body is
  // ~100 tall (centre = feet-50), so the ported feet-based constants
  // floated the whole formation ~9px too high relative to her body.
  // Fan centroid: preview (70,-7) rel centre; gather anchor (-70,-50).
  if (step === 1) { const off = (i - (n - 1) / 2) * 24; return {x: tr.ox + p.dir * 46 - p.dir * Math.abs(off) * .35, y: tr.oy + 5 + off} }
  const o = ZSLOT2[i % ZSLOT2.length]; return {x: p.x - p.dir * 70 + o[0], y: p.y - 100 + o[1]}
}
export function zColumn(n, p) {
  // Preview: span +-280 around body centre (cy = feet-50 in game — her
  // body is ~100 tall here vs 118 in the preview), clamped so the
  // column fits above the floor line (bottom = feet-10 when grounded).
  // v55.02 (Z staging defect): the preview's top clamp Math.max(64, ...)
  // is a CANVAS-coords margin (64px below the canvas top). Ported as
  // Math.max(40, cy-280) into world coords (feet y=0, up negative) it
  // clamped the top to +40 — 40px BELOW the ground line — collapsing
  // the +-280 column into a 50px stack at her feet. World space has no
  // canvas top to clear (zones are 1400+ tall), so the top is cy-280
  // unclamped; only the floor compression (bottom) carries over.
  const cy = p.y - 50, top = cy - 280, bot = Math.min(cy + 280, p.y - 10)
  const cnt = n || 5, penIdx = Math.floor((cnt - 1) / 2)
  return {x: p.x - p.dir * 70, penIdx, slots: Array.from({length: cnt}, (_, k) => ({x: p.x - p.dir * 70, y: top + (bot - top) * k / (cnt - 1)}))}
}

// ---- X cone + braid (pack §1.2): coneHH derives everything from the
// Tier VII anchor (near half 80 / far half 300 over range 850).
// v55.05 (xxRome): +200px at the tip — far half 200 -> 300, so the tip
// is 600px full width at range 850 (was 400), scaling with range at
// lower stages exactly as before. Near half unchanged.
export function coneHH(d, range) { const near = 80 * (range / 850), far = 300 * (range / 850); return near + (far - near) * Math.max(0, Math.min(1, d / range)) }
export const XSPD = 1120, XINT = .048, XJIT = .014, XWAVES = 0.875
export const xStrands = tier => tier <= 2 ? 2 : tier <= 5 ? 3 : 4

// ---- B dome presence (Pass 17, xxRome live v55.02 playtest: "the dome
// isn't very visible"): the fx-dome25d art is faint BY DESIGN (silhouette
// alpha median .22, dark) and the old draw compounded it — shell x.5,
// second shell x.5 then x.30 (= .15 of the envelope) — leaving the shell
// surface at ~.11 effective opacity, invisible on bright backgrounds.
// DOMEA is the retune: shell .72, second shell an ABSOLUTE .45 share of
// the envelope, front lip .72, plus an interior cyan volume wash (.13,
// clipped to the silhouette, under the art) and an additive rim pass
// (.16). Staging/geometry/delivery unchanged.
export const DOMEA = {shell: .72, second: .45, lip: .72, wash: .13, add: .16}

// ---- B dome staging (pack §1.4): build fraction B over the cast —
// well/disc 0-.20, build .20-.65, hold .65-.90, crash .90-1.00 (slam at
// t=1.0 in preview staging; the game controller's slam tick is driven by
// its own delay+rise+hold clock — see skills.js).
export function domeHeightAt(g) {
  const H1 = g.lift - 30, H0 = H1 * .15; let B
  if (g.t < .2) B = 0; else if (g.t < .65) { const u = (g.t - .2) / .45; B = u * u * (3 - 2 * u) }
  else if (g.t < .9) B = 1; else if (g.t < 1) { const u = (g.t - .9) / .1; B = 1 - u * u } else B = 0
  return {B, H: g.t < .9 ? H0 + (H1 - H0) * B : H1 * B, H1, H0}
}
export const domeGeom = g => { const st = domeHeightAt(g); return {R: g.radius, baseY: g.groundY, apexY: g.groundY - st.H, H: st.H, B: st.B} }

// ---- Staged booms (pack §1.7.4 / §1.3.8): ignition -> bloom -> smoke
// -> decay, shared by D crashes (spawnBoom) and V shells (spawnSBoom).
export const boomTS = b => b.kind === 'main' ? 1 : b.kind === 'echo' ? .68 : .5
export function boomStage(b) {
  const ts = boomTS(b), t = b.life / ts; let fireS, fireA
  if (t < .05) { fireS = .16; fireA = .95 }
  else if (t < .5) { const e = 1 - Math.pow(1 - (t - .05) / .45, 3); fireS = .16 + .84 * e; fireA = .97 }
  else { const d = Math.min(1, (t - .5) / .55); fireS = 1 - .45 * d; fireA = .97 * (1 - d) }
  const bright = t < .05 ? .5 : Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .05) / .5)))
  let smokeS = 0, smokeA = 0, smokeY = 0
  // Pass 17: smoke starts earlier (t .35 -> .30) and rises further
  // (-30 -> -44) so it reads as a rising mass over the fire, not a lid.
  if (t > .30) { const s = Math.min(1, (t - .30) / .6); smokeS = .45 + .67 * (1 - Math.pow(1 - s, 2)); smokeY = -44 * Math.min(1, (t - .30) / 1.2)
    const u = b.life / b.max; smokeA = .88 * Math.min(1, (t - .30) / .25) * Math.max(0, 1 - Math.max(0, (u - .55) / .45)) }
  return {fireS, fireA, bright, smokeS, smokeA, smokeY, stage: t < .05 ? 0 : t < .5 ? 1 : t < 1.05 ? 2 : 3}
}
// ---- Pass 18 fire layers: the boom fire is a FOUR-PIECE ART SET, not
// one still — fx-fireball3core (white-hot core) blooms first and dies
// early, fx-fireball3a (body A) crossfades into fx-fireball3b (a
// genuinely different billowed body, counter-rotated) across the bloom
// so the fire CHURNS, and fx-fireball3shell (wispy outer ring) rides
// additively at 1.06-1.15x for the ragged outer edge. FB3Y is the
// vertical squash for the square set on ALL fire layers.
export const FB3Y = .74
export function boomLayers(b) {
  const t = b.life / boomTS(b)
  const xf = t < .12 ? 0 : t >= .48 ? 1 : (() => { const u = (t - .12) / .36; return u * u * (3 - 2 * u) })()
  let coreAbs, coreA
  if (t < .05) { const e = t / .05; coreAbs = .16 + .36 * e; coreA = .98 }
  else if (t < .16) { coreAbs = .52 + .03 * (t - .05) / .11; coreA = .98 }
  else { coreAbs = .55 - .17 * Math.min(1, (t - .16) / .34); coreA = .98 * Math.max(0, 1 - (t - .14) / .26) }
  return {xf, aA: 1 - .7 * xf, bA: xf, shellS: 1.06 + .09 * xf, coreAbs, coreA}
}
export function sboomLayers(b) {
  const t = b.life
  const xf = t < .10 ? 0 : t >= .32 ? 1 : (() => { const u = (t - .10) / .22; return u * u * (3 - 2 * u) })()
  let coreAbs, coreA
  if (t < .045) { const e = t / .045; coreAbs = .16 + .36 * e; coreA = .98 }
  else if (t < .13) { coreAbs = .52 + .03 * (t - .045) / .085; coreA = .98 }
  else { coreAbs = .55 - .17 * Math.min(1, (t - .13) / .23); coreA = .98 * Math.max(0, 1 - (t - .11) / .20) }
  return {xf, aA: 1 - .7 * xf, bA: xf, shellS: 1.06 + .09 * xf, coreAbs, coreA}
}
export function sboomStage(b) {
  const t = b.life; let fireS, fireA
  if (t < .045) { fireS = .16; fireA = .95 }
  else if (t < .36) { const e = 1 - Math.pow(1 - (t - .045) / .315, 3); fireS = .16 + .84 * e; fireA = .97 }
  else { const d = Math.min(1, (t - .36) / .5); fireS = 1 - .5 * d; fireA = .97 * (1 - d) }
  const bright = t < .045 ? .5 : Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .045) / .42)))
  let smokeS = 0, smokeA = 0, smokeY = 0
  if (t > .28) { const s = Math.min(1, (t - .28) / .45); smokeS = .4 + .68 * (1 - Math.pow(1 - s, 2)); smokeY = -22 * Math.min(1, (t - .28) / .9)
    const u = b.life / b.max; smokeA = .85 * Math.min(1, (t - .28) / .2) * Math.max(0, 1 - Math.max(0, (u - .5) / .5)) }
  return {fireS, fireA, bright, smokeS, smokeA, smokeY, stage: t < .045 ? 0 : t < .36 ? 1 : t < .6 ? 2 : 3}
}
// X finale staging scale (pack §1.2.9).
export function xfinScale(xf) {
  const u = xf.life / xf.max
  if (xf.kind === 'aura') return u < .075 ? .22 + .3 * (u / .075) : u < .45 ? .52 + .48 * (1 - Math.pow(1 - (u - .075) / .375, 3)) : 1 - .18 * ((u - .45) / .55)
  return u < .3 ? .35 + .65 * (1 - Math.pow(1 - u / .3, 2)) : 1
}
// ---- X finale blast payment zone (v56.17, xxRome: "her X's horizontal
// range should be increased to match the explosion at the tip. The
// vertical range can also be increased by 70px up and 70px down at the
// tip at max tier"). Measured drawn extent of the finale at peak scale,
// from the sprites' alpha-content boxes folded through paintXFinale's
// draw transforms, centred on finX (= player.x + dir*(range+46)):
// 'aura' (Tier V+) = the fx-xburst2 core, drawn 340 wide x ~347 high at
// scale 1.0 — alpha content half-extents 161 x 165. The fx-xauraburst
// glow behind it (half 211 at alpha .30) is a halo, not the blast body.
// 'spark' (Tier I-IV) = the fx-xsparkcone sprays (length 300 on the
// diagonals): their alpha content reaches 139px along the stream and
// vertical axes from the centre; the fx-xsparkburst pop (+86/-54 x,
// +59/-45 y) sits inside that. HW = horizontal half-extent of the blast
// from finX; HH = its vertical half-extent (payment beyond the cone tip
// at tiers below VII).
export const XFIN_HW = {aura: 161, spark: 139}
export const XFIN_HH = {aura: 165, spark: 139}
// Tier VII only: the tip's vertical half-height grows +70 (cone far
// 300 -> 370 at range 850). It tapers in across the blast zone's rear
// half, reaching full +70 at the cone tip and holding it through the
// blast — the cone itself is NOT widened anywhere else.
export const XTIP_BOOST = 70

// ---- Shakebubu family (pack §1.6): roster by tier band; sprites are
// the repo bodies p2/p3/p0/p1 + the carrot pen + Ah Pen's sacred banana,
// loaded as plain images by skills.js.
export const FAMSTAGE = t => t <= 1 ? 1 : t <= 3 ? 2 : t <= 5 ? 3 : 4
export const FAMROSTER = [null,
  [{k: 'famKu', h: 46, name: 'Kujipen'}],
  [{k: 'famKu', h: 46, name: 'Kujipen'}, {k: 'famSc', h: 54, name: 'Scoopen'}],
  [{k: 'famKu', h: 46, name: 'Kujipen'}, {k: 'famSc', h: 54, name: 'Scoopen'}, {k: 'famAh', h: 50, name: 'Ah Pen'}, {k: 'famPa', h: 50, name: 'Pen Ah'}],
  [{k: 'famKu', h: 46, name: 'Kujipen'}, {k: 'famSc', h: 54, name: 'Scoopen'}, {k: 'famAh', h: 50, name: 'Ah Pen'}, {k: 'famPa', h: 50, name: 'Pen Ah'},
   {k: 'pen', w: 120, name: 'Carrot Pen', spin: 1}, {k: 'banana', h: 30, name: 'Banana'}]]
export const famRoster = tier => FAMROSTER[FAMSTAGE(tier)]
export function famPos(p, satT, i, n) {
  const a = satT * 1.9 + i * TAU / Math.max(1, n)
  return {x: p.x + Math.cos(a) * 98, y: p.y - 158 + Math.sin(a) * 36 + Math.sin(satT * 2.6 + i * 1.7) * 3, behind: Math.sin(a) < 0, a}
}
// Psychic Mark duration (pack §1.0.6): Z hits mark for 4s, refresh only.
export const MARKDUR = 4

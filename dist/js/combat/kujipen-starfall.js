// B — Hehe Big Bang (MT2, unlock III). v37.7 (Kujipen pack batch 3): the
// preview design replaces Entropy Rift wholesale. He blinks to the top-centre
// hang point of a ground rectangle centred on his cast position, generated
// objects rain on fixed per-tier layouts while he moves FREELY (the rain is
// not a lock), then he comet-dives from his live position back to the cast
// origin. CD via g.skillCD from the spell's cooldown — v52.03: the
// standard MT2 4s (the parked 1.5s is retired), MP 14 (spell table).
// Ported from the approved preview module; repo adaptations: the spell
// object is passed in by kujipen-area-skills, art comes from the art cache
// (the preview embedded data URIs), the timeline is driven from update()
// with age = g.time - start, and TK's comet tail is injected via setTail.
import {contact} from './skill-effects.js';
import {tierOf} from '../progression/tiers.js';
import {PLAYER_H, center} from './kujipen-special-geometry.js';
import {TK, setTail} from './trail-kit.js';
import {hitY} from '../world/plane.js';

export function kujipenStarfall(g) {
 const ESC = [1, 1.35, 1.65, 2, 3.1]; // explosion visual scale by ladder rung III..VII
 const VRAD = [34, 46, 68, 90, 127]; // burst visual radius by rung = hitbox fringe + star-hit delivery radius
 // [level, targets, lines] — CD 4s (v52.03 standard MT2; was 1.5s, halved from Entropy Rift's 3s, xxRome 2026-12-20), MP 14 (spell table).
 const MT = [[20, 5, 3], [50, 7, 5], [80, 9, 7], [100, 11, 9], [150, 12, 12]];
 const WIDTH = [494, 611, 728, 787, 845], HEIGHTS = [175, 216, 274, 315, 364]; // widths = old [380,470,560,605,650] x1.3 (+15% per side, xxRome 2026-12-20); heights frozen at the pre-widen values
 const WAVES = [1, 2, 2, 3, 3], STARS = [10, 18, 23, 27, 30]; // rain waves + total falling stars by rung
 const RISE = .24, FALL = .36, DIVE = .30, GAP = [0, .28, .24, .20, .20], STAG = .035; // timeline constants (s); FALL is a legacy constant — per-rung fall times are FALL_T
 const FALL_T = [.30, .36, .46, .44, .34]; // per-rung fall duration: stones fast/light, boulders slowest/heaviest, comets fast again
 const OBJ = [{kind: 'small stones', size: 13, imp: .55}, {kind: 'rocks', size: 27, imp: .85}, {kind: 'boulders', size: 50, imp: 1.35}, {kind: 'asteroids', size: 64, imp: 1.5}, {kind: 'comets', size: 30, imp: 1.3}]; // falling-object ladder III..VII: size = body diameter px, imp = impact-burst scale
 const SFKIND = [0, 1, 2, 3, 5]; // falling-object ladder -> shared trail-kit kind indices (stone/rock/boulder/asteroid/comet)
 const SFRATE = [.7, 1, 1.6, 1.2, 1.1]; // shed-rate multiplier by rung
 const SFXCAP = 220; // shed-pool cap per Starfall cast
 const TEAR_STEP = 7, TEAR_CAP = 110, TEAR_LIFE = .62, TEAR_OPEN = .07, TEAR_HOLD = .35, TEAR_HW = PLAYER_H * .25; // ONE continuous tear: samples every 7px of travel, cap 110, rip-open .07s + hold to .35s + collapse to 0 at .62s; max aperture = 1/2 his height
 const PAL = [
  ['#131c28', '#3d5a80', '#7fa6c9', '#eef6ff', '#c9a86a', '#22334d'],
  ['#0d1626', '#2b5ea8', '#57b8ff', '#fff3c4', '#ffd23e', '#14467f'],
  ['#0c1322', '#2b5ea8', '#6fc4ff', '#fff6d3', '#ffd23e', '#173f7d'],
  ['#0a1120', '#2f6bff', '#57b8ff', '#fffbe8', '#ffd23e', '#173f7d'],
  ['#05080f', '#173f7d', '#4fa8ff', '#ffffff', '#ffc93c', '#0e2a5c']];
 const roman = ['III', 'IV', 'V', 'VI', 'VII'];
 const effects = []; let active = null;
 const clamp01 = v => Math.max(0, Math.min(1, v)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
 const smooth = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
 const noise = (i, k) => { const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return n - Math.floor(n); };
 const row = () => { const i = MT.findLastIndex(v => g.s.level >= v[0]); return i < 0 ? null : {i, targets: MT[i][1], lines: MT[i][2]}; };
 const ptier = () => Math.min(4, Math.max(0, tierOf(g.s.level) - 3));
 function name() { const r = row(); return 'Hehe Big Bang' + (r ? ' ' + roman[r.i] : ''); }
 function distSeg(x, y, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
  const u = L ? clamp01(((x - ax) * vx + (y - ay) * vy) / L) : 0; return Math.hypot(x - (ax + vx * u), y - (ay + vy * u)); }
 // Fixed per-tier star landing spots (deterministic hash, tier-seeded — identical
 // every cast, irregular and different between tiers, never per-cast random).
 // Pattern space: x = forward from his start point, y = up from the ground.
 // Stars slant down-forward: each spawns 58 left / 168 above its landing spot.
 // Higher rungs mix in mid-air bursts.
 function buildStars(tier, cx, halfW, H) {
  const tot = STARS[tier], per = Math.round(tot / WAVES[tier]), stars = [];
  for (let idx = 0; idx < tot; idx++) { const wave = Math.floor(idx / per), j = idx % per;
   const fx = (noise(idx + 3, tier * 131 + 7) * 2 - 1) * .92, x = cx + fx * halfW;
   let y = 0; const r = noise(idx + 3, tier * 131 + 13);
   if (tier === 2 && r > .78) y = H * (.18 + .26 * noise(idx + 3, tier * 131 + 17));
   if (tier === 3 && r > .72) y = H * (.22 + .30 * noise(idx + 3, tier * 131 + 17));
   if (tier === 4 && r > .66) y = H * (.20 + .42 * noise(idx + 3, tier * 131 + 17));
   const start = RISE + wave * GAP[tier] + j * STAG + noise(idx + 3, tier * 131 + 29) * .02;
   stars.push({idx, wave, x, y, start, land: start + FALL_T[tier], big: noise(idx + 3, tier * 131 + 23) > .78, done: false, tr: {x: 0, h: 0, rot: 0, vx: 0, vh: 0, sz: 0, kind: SFKIND[tier], variant: idx % 4, hist: [], histT: -1, shed: 0, shedN: 0}}); }
  return stars; }
 // Uncompressed rectangle for a tier (test hook): centred on the start point, bottom on the ground.
 function buildRect(tier) {
  const Wd = WIDTH[tier], H = HEIGHTS[tier];
  return {tier, W: Wd, H, cx: 0, cy: H / 2, x0: -Wd / 2, x1: Wd / 2, fringe: VRAD[tier], stars: buildStars(tier, 0, Wd / 2, H)}; }
 // Hitbox test: the mob's centre test point (mx,my) counts as inside when its
 // radius (rm = mob width*0.3) reaches the dilated rectangle.
 function insideRect(R, mx, my, rm) { return mx >= R.x0 - R.fringe - rm && mx <= R.x1 + R.fringe + rm && my >= -R.fringe - rm && my <= R.H + R.fringe + rm; }
 // ONE continuous void tear along his actual movement path (xxRome 2026-12-20
 // correction — not separate mini-openings): samples laid every TEAR_STEP px of
 // travel from the same position sources (scripted rise/dive positions, real
 // position during the free-move rain); standing still lays nothing; a >160px
 // snap breaks the history cleanly. Aperture rips open at the head, holds,
 // then collapses to zero at TEAR_LIFE — when he stops, the tear finishes
 // collapsing tail->head and is gone.
 function tearHW(age) {
  if (age < 0 || age >= TEAR_LIFE) return 0;
  return TEAR_HW * smooth(clamp01(age / TEAR_OPEN)) * (1 - smooth(clamp01((age - TEAR_HOLD) / (TEAR_LIFE - TEAR_HOLD)))); }
 function feedTear(a, x, y) {
  const cy = y + PLAYER_H / 2, last = a.tearLast;
  if (!last) { a.tearLast = {x, y: cy}; a.tear.push({x, y: cy, t: g.time, n: ++a.tearN}); return; }
  const dx = x - last.x, dy = cy - last.y, d = Math.hypot(dx, dy);
  if (d > 160) { a.tear.length = 0; a.tearLast = {x, y: cy}; a.tear.push({x, y: cy, t: g.time, n: ++a.tearN}); return; }
  if (d < TEAR_STEP) return;
  let px = last.x, py = last.y, rem = d;
  while (rem >= TEAR_STEP) { px += dx / d * TEAR_STEP; py += dy / d * TEAR_STEP; rem -= TEAR_STEP;
   a.tear.push({x: px, y: py, t: g.time, n: ++a.tearN}); }
  a.tearLast = {x: px, y: py};
  if (a.tear.length > TEAR_CAP) a.tear.splice(0, a.tear.length - TEAR_CAP); }
 function paintTear(c, a, P, now) {
  const S = a.tear; a.tearMaxHW = 0;
  if (!S || S.length < 2) return;
  const pts = [];
  for (const s of S) { const hw = tearHW(now - s.t); if (hw > .05) pts.push({x: s.x, y: s.y, t: s.t, hw, n: s.n}); }
  if (pts.length < 2) return;
  const F = [];
  for (let i = 0; i < pts.length; i++) { const p = pts[i];
   const q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)];
   let tx = q1.x - q0.x, ty = q1.y - q0.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
   let hw = p.hw;
   if (i > 0 && i < pts.length - 1) { const ax = p.x - pts[i - 1].x, ay = p.y - pts[i - 1].y, bx = pts[i + 1].x - p.x, by = pts[i + 1].y - p.y;
    const al = Math.hypot(ax, ay) || 1, bl = Math.hypot(bx, by) || 1;
    hw *= .75 + .25 * clamp((ax * bx + ay * by) / (al * bl), -1, 1); }
   const sway = (noise(p.n, 919) - .5) * hw * .35;
   F.push({x: p.x - ty * sway, y: p.y + tx * sway, nx: -ty, ny: tx, hw, n: p.n, t: p.t});
   if (hw > a.tearMaxHW) a.tearMaxHW = hw; }
  const side = (sgn, jk, frac) => F.map(p => { const w = p.hw * frac * (.74 + .34 * noise(p.n, jk)); return [p.x + p.nx * w * sgn, p.y + p.ny * w * sgn]; });
  const L = side(1, 913, 1), R = side(-1, 917, 1), L2 = side(1, 923, .55), R2 = side(-1, 929, .55);
  const pathOf = (A, B) => { c.beginPath(); A.forEach((pt, i) => i ? c.lineTo(pt[0], -pt[1]) : c.moveTo(pt[0], -pt[1]));
   for (let i = B.length - 1; i >= 0; i--) c.lineTo(B[i][0], -B[i][1]); c.closePath(); };
  pathOf(L, R); c.globalAlpha = .97; c.fillStyle = P[0]; c.fill();
  c.save(); pathOf(L, R); c.clip();
  pathOf(L2, R2); c.globalAlpha = .55; c.fillStyle = P[5]; c.fill();
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .12; c.strokeStyle = P[2];
  c.lineWidth = Math.max(2, a.tearMaxHW * .9); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); F.forEach((p, i) => i ? c.lineTo(p.x, -p.y) : c.moveTo(p.x, -p.y)); c.stroke(); c.restore();
  c.restore();
  c.globalAlpha = .85; c.strokeStyle = P[3]; c.lineWidth = .8; c.lineJoin = 'round';
  c.beginPath(); F.forEach((p, i) => i ? c.lineTo(p.x, -p.y) : c.moveTo(p.x, -p.y)); c.stroke();
  const strokeSide = (A, col, lw, al) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round';
   c.beginPath(); A.forEach((pt, i) => i ? c.lineTo(pt[0], -pt[1]) : c.moveTo(pt[0], -pt[1])); c.stroke(); };
  strokeSide(L, P[2], 1.3, .9); strokeSide(R, P[2], 1.3, .9);
  strokeSide(L, P[3], .7, .5); strokeSide(R, P[3], .7, .5);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of F) { if (p.n % 6 !== 0 || p.hw < TEAR_HW * .4) continue;
   const sd = p.n * 131.7, ph = ((now - p.t) * (.5 + noise(1, sd + 31) * .5) + noise(2, sd + 33)) % 1;
   const ang = noise(3, sd + 35) * 6.283, mx = p.x + Math.cos(ang) * ph * p.hw * 1.6, my = p.y + Math.sin(ang) * ph * p.hw * 1.6 + 3 * ph;
   c.globalAlpha = .6 * Math.sin(Math.PI * ph); c.fillStyle = p.n % 3 ? P[3] : P[4];
   const ms = 1.1 + noise(4, sd + 37) * 1.2; c.fillRect(mx - ms / 2, -my - ms / 2, ms, ms); }
  c.restore(); }
 function cast(skill) {
  const p = g.player, r = row(); if (!r || active) return false;
  if (g.status !== 'play' || p.action || p.motion || p.attack > 1e-6 || g.events.length || g.skillCD[2] > 1e-6 || g.s.mp < skill.mp) return false;
  if (!g.twinFang.cancelRecovery()) return false;
  const tier = ptier(), dir = p.dir, sx = p.x, sy = p.y;
  const Wd = WIDTH[tier], H = HEIGHTS[tier];
  // The rectangle is centred on him: it needs room in BOTH directions. Build
  // the full width, then compress only the side that would exit the arena
  // (min 30px); heights and timing never change.
  const availF = dir > 0 ? g.zone.length - 52 - sx : sx - 36, availB = dir > 0 ? sx - 36 : g.zone.length - 52 - sx;
  const halfF = Math.min(Wd / 2, Math.max(30, availF)), halfB = Math.min(Wd / 2, Math.max(30, availB));
  const R = {tier, W: halfF + halfB, H, cx: (halfF - halfB) / 2, cy: H / 2, x0: -halfB, x1: halfF, fringe: VRAD[tier]};
  const stars = buildStars(tier, R.cx, (halfF + halfB) / 2, H);
  // v52.03: the layout's natural duration (1.21-1.72s by tier) is
  // time-scaled to the standard 1.00s MT2 cast — every star start/land,
  // the post-rain gap and the dive scale by one factor, so the rain's
  // shape is unchanged and its last hit lands at the cast end.
  const timeK = 1 / (Math.max(...stars.map(s => s.land)) + .04 + DIVE);
  for (const s of stars) { s.start *= timeK; s.land *= timeK; }
  const rainEnd = Math.max(...stars.map(s => s.land)), diveStart = rainEnd + .04 * timeK, duration = diveStart + DIVE * timeK;
  const cand = [];
  for (const m of g.enemies) { if (m.hp <= 0 || m.reserved) continue; const mx = (m.x - sx) * dir, my = sy - (hitY(g,m)-m.w*.46);
   if (!insideRect(R, mx, my, m.w * .3)) continue;
   cand.push({m, mx, my, dc: Math.hypot(mx - R.cx, my - R.cy), d0: Math.hypot(mx, my)}); }
  cand.sort((a, b) => a.dc - b.dc || a.d0 - b.d0);
  const finLines = tier >= 4 ? 2 : 1, rainLines = Math.max(0, r.lines - finLines);
  // Per-target line semantics: EVERY selected mob's rain share is rainLines
  // strikes — perfectly even by construction. Star positions and the rain-end
  // sweep decide only WHEN a mob's share lands, never WHETHER.
  const group = cand.slice(0, r.targets).map(e => ({m: e.m, mx: e.mx, my: e.my, share: rainLines, rainPaid: 0}));
  const a = {type: 'voidStarfall', duration, age: 0, sx, sy, x: sx, y: sy, dir, tier, row: r, skill, start: g.time, castToken: g.beginDamageCast(),
   W: R.W, H, x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy, fringe: R.fringe, hx: R.cx, hy: H * .94, tRise: RISE * timeK, diveStart, stars, group,
   hitLog: [], totalStrikes: 0, bursts: [], starBursts: [], embers: [], tear: [], tearLast: null, tearN: 0, tearMaxHW: 0, tfx: [], shedT: 0,
   swept: false, finished: false, finale: 0, shock: 0, collapsePaid: false, finLines, rainLines, freeMove: false, diveFrom: null,
   scale: g.multiplier, stats: g.attackStats};
  active = a; effects.push(a); if (effects.length > 3) effects.shift();
  p.action = a; p.dir = dir; p.attack = duration + .012; g.s.attackCD = duration + .012; p.cast = duration * .14; p.pendingSkill = null; p.knock = 0; p.immune = Math.max(p.immune, duration + .16); // attack clock = spell recovery (the area skills' +.012 convention); the action itself still ends at duration
  g.s.mp -= skill.mp; g.skillCD[2] = skill.cooldown; g.started = true; g.showCast?.(2); g.emit('skill', 2); return true; }
 function strikeMob(a, e, n, kind) {
  const m = e.m; if (n <= 0) return 0;
  // Repo delivery invariant (combat.js's own idiom): a mob killed mid-cast
  // still receives its remaining lines as cosmetic overkill labels — strike()
  // keeps dead mobs state-free via the cast token's landed set. Before its
  // first landed line, a mob must be present, alive and unreserved. Contact
  // (statuses, knockback) applies only to the living. All lines share ONE
  // damage-cast token, captured at cast time.
  const landed = a.castToken?.landed?.has(m);
  if (!landed && (!g.enemies.includes(m) || m.hp <= 0 || m.reserved)) return 0;
  const fx = {id: 2, rank: a.skill.rank, tier: a.tier, action: 2, dir: a.dir, x: a.sx, y: a.sy - 32, lines: a.row.lines};
  if (m.hp > 0) { contact(g, fx, m, kind === 'rain' ? 0 : kind === 'dive' ? 1 : 2); g.flashes.pop(); } // suppress contact's generic flash — the module draws its own bursts
  for (let i = 0; i < n; i++) g.strike(m, a.skill.power / a.row.lines * (m.boss ? a.skill.move?.boss || 1 : 1), 0, a.scale, false, a.stats, a.castToken);
  a.hitLog.push({kind, id: m.id, n, t: g.time}); a.totalStrikes += n;
  a.bursts.push({x: e.mx, y: e.my, t: g.time, i: a.hitLog.length + 40, hit: 1});
  return n; }
 function landStar(a, s) {
  s.done = true;
  a.starBursts.push({x: s.x, y: s.y, t: g.time, i: s.idx, life: (.34 + a.tier * .05) * (s.big ? 1.3 : 1), big: s.big});
  if (a.starBursts.length > 40) a.starBursts.shift();
  if (a.tier >= 2) { for (let j = 0; j < 4; j++) { const ang = noise(j, s.idx * 37 + 11) * 6.283, sp = 12 + noise(j, s.idx * 41 + 3) * 30;
   a.embers.push({x: s.x, y: s.y, t: g.time, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp + 8, i: j + s.idx * 7}); }
   if (a.embers.length > 80) a.embers.splice(0, a.embers.length - 80); }
  // v50.37 (xxRome Rules 1+3, converted from per-star rain shares):
  // the first star to reach a mob pays its FULL displayed lines in one
  // hit event (rain share + the dive/collapse lines, which previously
  // went only to the single nearest mob); later stars, the sweep, the
  // dive and the collapse are visual only for that mob.
  let best = null; const rr = VRAD[a.tier] + 14;
  for (const e of a.group) { if (e.paid || e.rainPaid >= e.share) continue; const d = Math.hypot(e.mx - s.x, e.my - s.y) - e.m.w * .3;
   if (d <= rr && (!best || d < best.d)) best = {e, d}; }
  if (best) { strikeMob(a, best.e, a.row.lines, 'rain'); best.e.rainPaid = best.e.share; best.e.paid = true; } }
 function rainSweep(a) { for (const e of a.group) { if (e.paid) continue;
  strikeMob(a, e, a.row.lines, 'rain'); e.rainPaid = e.share; e.paid = true; } }
 function finish(a) {
  a.finished = true; a.finale = g.time; const p = g.player; p.x = a.sx; p.y = a.sy; p.vy = 0; p.vx = 0; p.grounded = true;
  if (p.action === a) p.action = null;
  active = null;
  if (!a.swept) { a.swept = true; rainSweep(a); }
  // Dive line: the eligible mob nearest the dive path (hang point -> origin)
  // takes it at landing.
  // Target choice must not depend on hp/presence: a mob killed mid-cast is
  // chosen exactly as in a run where it lived, and strikeMob's landed gate
  // decides whether the line labels (the repo's overkill-timing invariant).
  let best = null;
  for (const e of a.group) { if (e.m.reserved) continue;
   const d = distSeg(e.mx, e.my, a.hx, a.hy, 0, 0); if (!best || d < best.d) best = {e, d}; }
  if (best && !best.e.paid) strikeMob(a, best.e, 1, 'dive'); // v50.37: dive line is inside the full-lines payment above; unpaid only if the sweep never ran
  a.bursts.push({x: 0, y: 0, t: g.time, i: 97, hit: 0});
  a.starBursts.push({x: 0, y: 0, t: g.time, i: 98, life: .42, big: a.tier >= 2});
  if (a.tier >= 2) a.shock = g.time; // ground slash shockwave (visual only)
  if (a.tier >= 4) { for (let j = 0; j < 14; j++) { const ang = noise(j, 917) * 6.283, sp = 20 + noise(j, 923) * 44;
   a.embers.push({x: a.cx, y: a.cy, t: g.time, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp + 6, i: j + 90}); }
   if (a.embers.length > 80) a.embers.splice(0, a.embers.length - 80); } }
 function payCollapse(a) {
  const cand = a.group.filter(e => !e.m.reserved && !e.paid)
   .sort((p, q) => Math.hypot(p.mx - a.cx, p.my - a.cy) - Math.hypot(q.mx - a.cx, q.my - a.cy));
  if (cand.length) strikeMob(a, cand[0], 1, 'collapse'); } // v50.37: collapse line likewise prepaid; fires only for a mob the rain never reached
 // His position (pattern space, feet) at a cast-local age: rise -> hang -> comet dive home.
 function posAtAge(a, age) {
  if (age <= 0) return {x: 0, y: 0, phase: 'rise'};
  if (age < a.tRise) { const u = smooth(age / a.tRise); return {x: a.hx * u, y: a.hy * u + Math.sin(Math.PI * u) * 12, phase: 'rise'}; }
  if (age < a.diveStart) return {x: a.hx + Math.sin(age * 2.2) * 3, y: a.hy + Math.sin(age * 3.3) * 2.5, phase: 'hang'};
  if (age < a.duration) { const v = clamp01((age - a.diveStart) / (a.duration - a.diveStart)), ve = v * v * (3 - 2 * v), iv = 1 - ve;
   const from = a.diveFrom || {x: a.hx, y: a.hy}; // dive starts from his ACTUAL position (he moves freely during the rain)
   const cxp = from.x * .42 + 34, cyp = from.y * .60;
   return {x: iv * iv * from.x + 2 * iv * ve * cxp, y: iv * iv * from.y + 2 * iv * ve * cyp, phase: 'dive'}; }
  return {x: 0, y: 0, phase: 'done'}; }
 function advance(a) {
  const p = g.player, pos = posAtAge(a, a.age);
  if (pos.phase === 'hang') {
   // FREE RAIN PHASE: on entry he becomes a normal airborne body — vy=0, one
   // air jump left (the rise was a blink, not a jump) — and the game's move()
   // drives him: walk, turn, jump and double-jump all work while the
   // rectangle, anchored at cast time, keeps raining.
   if (!a.freeMove) { a.freeMove = true; p.vy = 0; p.vx = 0; p.grounded = false; p.jumps = Math.min(p.jumps, 1); }
   a.px = (p.x - a.sx) * a.dir; a.py = a.sy - p.y;
   feedTear(a, a.px, a.py);
  } else {
   if (pos.phase === 'dive' && !a.diveFrom) { a.diveFrom = {x: (p.x - a.sx) * a.dir, y: a.sy - p.y}; a.freeMove = false; p.vx = 0; p.vy = 0; }
   const dp = posAtAge(a, a.age);
   p.x = a.sx + a.dir * dp.x; p.y = a.sy - dp.y; p.dir = a.dir;
   feedTear(a, dp.x, dp.y);
   a.px = dp.x; a.py = dp.y; }
  // Realistic trails (shared kit TK): while a star falls, drive its trail
  // proxy from the same analytic path paint() draws — sample its position
  // history (13ms cadence, depth 10) and shed material into the cast's pool.
  // Sampling and shedding stop the tick the star lands, so trails terminate
  // at the impact.
  { const sdt = Math.max(0, g.time - (a.shedT || g.time)); a.shedT = g.time;
   if (sdt > 0) for (const s of a.stars) { if (s.done || a.age < s.start || a.age >= s.land) continue;
    const q = clamp01((a.age - s.start) / FALL_T[a.tier]), e = q * q * .55 + q * .45, m = (1.1 * q + .45) / FALL_T[a.tier], sz = OBJ[a.tier].size * (s.big ? 1.35 : 1), tr = s.tr;
    tr.x = (s.x - 58) + 58 * e; tr.h = (s.y + 168) - 168 * e + sz / 2; tr.vx = 58 * m; tr.vh = -168 * m; tr.sz = sz;
    tr.rot = a.tier === 0 ? q * 3.2 + s.idx * 1.7 : a.tier === 1 ? q * 1.8 + s.idx * 1.3 : a.tier === 2 ? q * .9 + s.idx * 1.1 : a.tier === 3 ? q * 1.2 + s.idx * .9 : q * 2 + s.idx;
    TK.sample(tr, g.time, .013, 10); TK.shed(a.tfx, tr, sdt, g.time, SFXCAP, SFRATE[a.tier]); } }
  for (const s of a.stars) if (!s.done && a.age >= s.land) landStar(a, s);
  if (!a.swept && a.age >= a.diveStart) { a.swept = true; rainSweep(a); }
  if (a.age >= a.duration && !a.finished) finish(a); }
 let prevFxT = 0;
 function update() {
  // The action timeline itself (advance) is driven by combat.js's advance()
  // dispatcher, exactly like phantomPursuit — it pre-increments a.age and
  // routes here; move() only suppresses input while the action is not in
  // its freeMove phase. update() owns the post-action bookkeeping.
  const fdt = Math.min(.05, Math.max(0, g.time - prevFxT)); prevFxT = g.time;
  for (let i = effects.length - 1; i >= 0; i--) { const a = effects[i];
   // Tier VII collapse line pays at the collapse flash, after he has landed.
   if (a.tier >= 4 && a.finished && !a.collapsePaid && a.finale && g.time - a.finale >= .59) { a.collapsePaid = true; payCollapse(a); }
   // Shed-pool integration runs here so particles keep living after the
   // action ends; the effect is retained until the pool drains.
   if (a.tfx && a.tfx.length && fdt > 0) a.tfx = TK.stepFx(a.tfx, fdt, g.time);
   if (a.tear && a.tear.length) a.tear = a.tear.filter(s => g.time - s.t < TEAR_LIFE);
   if (g.time - a.start > a.duration + (a.tier >= 4 ? 1.1 : a.tier >= 2 ? .55 : .35) && !(a.tfx && a.tfx.length) && !(a.tear && a.tear.length)) effects.splice(i, 1); } }
 function reset() { effects.length = 0; if (active && g.player.action === active) g.player.action = null; active = null; }
 // ---- Art (repo art cache; the preview embedded these as data URIs) ----
 let ART = {};
 const ready = im => !!(im && im.complete && im.naturalWidth);
 const art2 = key => ART['mt2-' + key]; // burst/fire/star/ring/sing/ember
 const MT2FEATHER = {burst: .70, fire: .60, star: .72, sing: .40, ring: .90, ember: .55};
 const MT2FXC = {};
 function mt2fx(key) { const img = art2(key); if (!ready(img)) return null; let cv = MT2FXC[key]; if (cv) return cv;
  const w = img.naturalWidth, h = img.naturalHeight; cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'destination-in';
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2, s = (MT2FEATHER[key] || .7) * R;
  const gr = x.createRadialGradient(cx, cy, s, cx, cy, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, w, h); return MT2FXC[key] = cv; }
 // Cached starfield texture per tier — deep indigo sky, nebula wisps and
 // multi-scale star speckles baked once; the pre-photo fallback wash.
 const voidTexCache = {};
 function voidTex(tier, variant) { const key = tier * 4 + variant; let e = voidTexCache[key]; if (e) return e; const P = PAL[tier], S = 288, seed = variant * 101 + tier * 7, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const bg = x.createLinearGradient(0, 0, S, S); bg.addColorStop(0, '#0a1330'); bg.addColorStop(.55, P[5]); bg.addColorStop(1, '#060b20'); x.fillStyle = bg; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const px = noise(i, seed + 11) * S, py = noise(i, seed + 23) * S, r = 14 + noise(i, seed + 37) * 54, col = i % 9 === 0 ? '#5a4a9e' : (i % 4 === 0 ? P[2] : P[1]); const gr = x.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, col); gr.addColorStop(1, col + '00'); x.globalAlpha = (col === '#5a4a9e' ? .05 : .10) + noise(i, seed + 5) * .13; x.fillStyle = gr; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); }
  const starCols = ['#ffffff', '#cfe6ff', '#ffe9a8', P[3]];
  for (let i = 0; i < 620; i++) { const px = noise(i, seed + 51) * S, py = noise(i, seed + 67) * S, b = noise(i, seed + 71); x.fillStyle = starCols[i % 4]; x.globalAlpha = .25 + b * .65; const sz = b > .94 ? 2.4 : (b > .75 ? 1.7 : 1.1); x.fillRect(px, py, sz, sz); }
  for (let i = 0; i < 11; i++) { const px = noise(i, seed + 91) * S, py = noise(i, seed + 97) * S, r = 6 + noise(i, seed + 99) * 9, col = starCols[i % 4]; const gr = x.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.4, col); gr.addColorStop(1, col + '00'); x.globalAlpha = .5 + noise(i, seed + 3) * .4; x.fillStyle = gr; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); }
  x.globalAlpha = 1; return voidTexCache[key] = {cv}; }
 function voidPat(tier, c, variant) { const e = voidTex(tier, variant || 0); if (!e.pat) e.pat = c.createPattern(e.cv, 'repeat'); return e.pat; }
 function starPath(c, R, r, rot) { c.beginPath(); for (let i = 0; i < 16; i++) { const rad = i % 2 ? r : R, th = rot + i * Math.PI / 8, px = Math.cos(th) * rad, py = Math.sin(th) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }
 // Falling-object bodies: the GENERATED SFART sprites (pack assets), drawn
 // aspect-preserved; sfRock is the baked-procedural pre-load fallback only.
 const SF2KIND = ['stone', 'rock', 'boulder', 'asteroid']; // rungs 0..3 = III/IV/V/VI
 function sf2Sprite(tier, v) { const im = ART['sf-' + SF2KIND[tier] + '-' + (v % 2)]; return ready(im) ? im : null; }
 const sfRockCache = {};
 function sfRock(v, tier) { const key = v + '_' + tier; if (sfRockCache[key]) return sfRockCache[key];
  const big = tier >= 2, N = big ? 160 : 96, can = document.createElement('canvas'); can.width = can.height = N; const c = can.getContext('2d'), P = PAL[tier], cx = N / 2, cy = N / 2, R = N * .44, n = 8 + Math.floor(noise(v, tier * 31 + 901) * 3), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, rr = R * (.66 + .40 * noise(i, v * 13 + tier * 7 + 902)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  const path = () => { c.beginPath(); pts.forEach((pt, i) => i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1])); c.closePath(); };
  path(); const g0 = c.createRadialGradient(cx - R * .34, cy - R * .38, R * .08, cx, cy, R * 1.2); g0.addColorStop(0, '#414f6b'); g0.addColorStop(.55, '#232d42'); g0.addColorStop(1, '#0d1322'); c.fillStyle = g0; c.fill();
  c.save(); path(); c.clip();
  for (let i = 0; i < (big ? 12 : 8); i++) { const bx = cx + (noise(i, v * 7 + 911) - .5) * R * 1.5, by = cy + (noise(i, v * 7 + 913) - .5) * R * 1.5, br = R * (.16 + .30 * noise(i, v * 7 + 915)); const bg = c.createRadialGradient(bx, by, 0, bx, by, br); bg.addColorStop(0, i % 3 === 0 ? 'rgba(120,150,200,.20)' : 'rgba(2,4,10,.34)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = bg; c.fillRect(cx - R, cy - R, R * 2, R * 2); }
  for (let i = 0; i < (big ? 5 : 3); i++) { const bx = cx + (noise(i, v * 11 + 921) - .5) * R * 1.1, by = cy + (noise(i, v * 11 + 923) - .5) * R * 1.1, br = R * (.10 + .12 * noise(i, v * 11 + 925)); c.beginPath(); c.arc(bx, by, br, 0, 6.2832); c.fillStyle = 'rgba(3,5,12,.5)'; c.fill(); c.beginPath(); c.arc(bx - br * .25, by - br * .3, br * .8, 0, 6.2832); c.strokeStyle = 'rgba(150,180,230,.28)'; c.lineWidth = 1.1; c.stroke(); }
  if (tier === 3) { c.strokeStyle = P[2]; c.globalAlpha = .4; c.lineWidth = Math.max(1.2, N * .012); for (let j = 0; j < 3; j++) { c.beginPath(); let px = cx - R * .55 + noise(j, v * 3 + 931) * R * .3, py = cy + (noise(j, v * 3 + 933) - .5) * R * .8; c.moveTo(px, py); for (let seg = 0; seg < 3; seg++) { px += R * .36; py += (noise(seg + j * 5, v * 3 + 935) - .5) * R * .5; c.lineTo(px, py); } c.stroke(); } c.globalAlpha = 1; }
  c.restore();
  path(); const lg = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); lg.addColorStop(0, P[3]); lg.addColorStop(.32, P[2]); lg.addColorStop(.60, 'rgba(90,130,190,.18)'); lg.addColorStop(.82, P[4] + '99'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.strokeStyle = lg; c.lineWidth = big ? 3.4 : 2.4; c.stroke();
  sfRockCache[key] = can; return can; }
 // Hit bursts in the fracture material (the preview borrowed the area
 // module's shared renderer; here it is a local equivalent in B's palette).
 function fractureBurst(c, x, y, k, P, age, seed, scale = 1) { const life = .5, q = clamp01(age / life); if (age < 0 || q >= 1) return; const fade = (1 - q) ** 1.35, R = (12 + k * 5) * scale * (.45 + .55 * (1 - (1 - q) ** 3));
  c.save(); c.translate(x, y); c.globalAlpha = fade;
  for (let j = 0; j < 6; j++) { const a = seed + j * 2.39996, mx = Math.cos(a) * R * .45, my = Math.sin(a) * R * .45, ex = Math.cos(a + .3) * R, ey = Math.sin(a + .3) * R;
   c.strokeStyle = j % 3 ? P[2] : P[3]; c.lineWidth = j % 2 ? .8 : 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(mx, my); c.lineTo(ex, ey); c.stroke(); }
  c.strokeStyle = P[1]; c.lineWidth = 2.2; c.globalAlpha = fade * .7; c.beginPath(); c.arc(0, 0, R * .5, 0, 6.2832); c.stroke(); c.restore(); }
 // Nebula background panel: the real Lagoon Nebula photo (pack asset),
 // pre-rendered per tier — rounded-rect clip, cover-fit, two-pass edge melt —
 // so it melts into the arena with NO visible seam or border.
 function rrPath(x, X, Y, Wd, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + Wd, Y, X + Wd, Y + H, R); x.arcTo(X + Wd, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + Wd, Y, R); x.closePath(); }
 function meltEdges(x, Wd, H, F) {
  const dg = (x0, y0, x1, y1) => { const gr = x.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,.88)'); gr.addColorStop(.55, 'rgba(0,0,0,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, Wd, H); };
  dg(0, 0, 0, F); dg(0, H, 0, H - F); dg(0, 0, F, 0); dg(Wd, 0, Wd - F, 0);
  x.globalCompositeOperation = 'destination-out';
  const eg = (x0, y0, x1, y1) => { const gr = x.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, Wd, H); };
  eg(0, 0, 0, F); eg(0, H, 0, H - F); eg(0, 0, F, 0); eg(Wd, 0, Wd - F, 0);
  x.globalCompositeOperation = 'source-over'; }
 const sfBgCache = {};
 function bgPanel(tier) {
  const SF_BG = ART['sf-bg']; if (!ready(SF_BG)) return null;
  if (sfBgCache[tier]) return sfBgCache[tier];
  const Wd = WIDTH[tier], H = HEIGHTS[tier], R = 26, F = Math.min(96, Math.round(H * .30));
  const cv = document.createElement('canvas'); cv.width = Wd; cv.height = H; const x = cv.getContext('2d');
  const ir = SF_BG.naturalWidth / SF_BG.naturalHeight, rt = Wd / H; let sw, sh, sx, sy;
  if (ir > rt) { sh = SF_BG.naturalHeight; sw = sh * rt; sx = (SF_BG.naturalWidth - sw) / 2; sy = 0; }
  else { sw = SF_BG.naturalWidth; sh = sw / rt; sx = 0; sy = (SF_BG.naturalHeight - sh) / 2; }
  x.save(); rrPath(x, 0, 0, Wd, H, R); x.clip(); x.drawImage(SF_BG, sx, sy, sw, sh, 0, 0, Wd, H); x.restore();
  meltEdges(x, Wd, H, F);
  const wc = document.createElement('canvas'); wc.width = Wd; wc.height = H; const wx = wc.getContext('2d');
  wx.save(); rrPath(wx, 0, 0, Wd, H, R); wx.clip(); wx.fillStyle = voidPat(tier, wx, 0); wx.fillRect(0, 0, Wd, H); wx.restore();
  meltEdges(wx, Wd, H, F);
  sfBgCache[tier] = {img: cv, wash: wc}; return sfBgCache[tier]; }
 // Drawn BEFORE every actor/effect: above the arena, behind stars/player/mobs.
 // Envelope is dynamic: grows .93->1.0 + fades in over the rise, holds under
 // the rain/dive, then settles (.97) while fading out across the effect tail.
 function paintBackground(c, art) { ART = art || ART; setTail(ART['sf-tail']);
  for (const a of effects) { const age = g.time - a.start; if (age < 0) continue;
   const tail = a.tier >= 4 ? 1.1 : a.tier >= 2 ? .55 : .35, total = a.duration + tail; if (age > total) continue;
   const pc = bgPanel(a.tier); if (!pc) continue;
   const grow = smooth(age / a.tRise), out = age <= a.duration ? 1 : clamp01(1 - (age - a.duration) / tail), env = grow * out;
   if (env <= 0) continue;
   const s = (.93 + .07 * grow) * (1 - .03 * (1 - out));
   c.save(); c.translate(a.sx, a.sy); c.scale(a.dir, 1); c.globalAlpha = .72 * env;
   c.translate(a.cx, 0); c.scale(s, s); c.translate(-a.cx, 0);
   c.drawImage(pc.img, a.x0, -a.H, a.W, a.H); c.restore(); } }
 function paint(c, art) { ART = art || ART; setTail(ART['sf-tail']);
  for (const a of effects) { const P = PAL[a.tier], now = g.time, activeNow = now - a.start < a.duration;
   const fadeT = a.finished ? clamp01(1 - (now - a.finale) / .5) : 1;
   c.save(); c.translate(a.sx, a.sy); c.scale(a.dir, 1);
   if (g.__mt2Debug) { c.save(); c.fillStyle = '#ffffff';
    c.globalAlpha = .09; c.fillRect(a.x0 - a.fringe, -(a.H + a.fringe), a.W + 2 * a.fringe, a.H + 2 * a.fringe);
    c.globalAlpha = .32; c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.strokeRect(a.x0 - a.fringe, -(a.H + a.fringe), a.W + 2 * a.fringe, a.H + 2 * a.fringe);
    c.globalAlpha = .5; c.beginPath(); c.moveTo(a.cx - 7, -a.cy); c.lineTo(a.cx + 7, -a.cy); c.moveTo(a.cx, -a.cy - 7); c.lineTo(a.cx, -a.cy + 7); c.stroke(); c.restore(); }
   // Rectangle ambience: starfield wash, twinkles, corner stars, hang glow.
   if (fadeT > 0) { c.save();
    c.beginPath(); c.rect(a.x0, -a.H, a.W, a.H); c.clip();
    const pc = bgPanel(a.tier);
    if (pc) { c.globalAlpha = .13 * fadeT; c.drawImage(pc.wash, a.x0, -a.H, a.W, a.H); }
    else { c.globalAlpha = .13 * fadeT; c.fillStyle = voidPat(a.tier, c, 0); c.fillRect(a.x0, -a.H, a.W, a.H); }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 44; i++) { const px = a.x0 + noise(i, 601) * a.W, py = noise(i, 602) * a.H, tw = .3 + .7 * Math.abs(Math.sin(now * (1.9 + noise(i, 603) * 2.4) + noise(i, 604) * 6.28));
     c.globalAlpha = .4 * tw * fadeT; c.fillStyle = i % 4 ? P[2] : P[3]; const sz = noise(i, 605) > .92 ? 2.2 : 1.4; c.fillRect(px, -py, sz, sz); }
    if (activeNow && now - a.start >= a.tRise && now - a.start < a.diveStart) { const hg = c.createRadialGradient(a.hx, -a.hy, 0, a.hx, -a.hy, 44);
     hg.addColorStop(0, P[4] + '55'); hg.addColorStop(1, P[4] + '00'); c.globalAlpha = .5; c.fillStyle = hg; c.beginPath(); c.arc(a.hx, -a.hy, 44, 0, 6.2832); c.fill(); }
    c.restore();
    c.save();
    const corners = [[a.x0, 0], [a.x1, 0], [a.x0, a.H], [a.x1, a.H]];
    corners.forEach((cn, i) => { const tw = .4 + .6 * Math.abs(Math.sin(now * 3 + i * 1.7)); c.globalAlpha = .5 * tw * fadeT; c.strokeStyle = P[3]; c.lineWidth = 1.1; const r = 4.5 + 2 * Math.sin(now * 3 + i);
     c.beginPath(); c.moveTo(cn[0] - r, -cn[1]); c.lineTo(cn[0] + r, -cn[1]); c.moveTo(cn[0], -cn[1] - r); c.lineTo(cn[0], -cn[1] + r); c.stroke(); });
    c.restore(); }
   // Gathering motes spiral around the hang point while he rises and rains.
   if (activeNow && now - a.start < a.diveStart) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) { const ph = noise(i, 711), rr = 20 + ((now * 36 + i * 23) % 34), th = now * 1.4 + i * 2.4 + ph * 6.28;
     c.globalAlpha = .35 + .3 * Math.sin(now * 5 + i); c.fillStyle = i % 3 ? P[3] : P[4];
     c.fillRect(a.hx + Math.cos(th) * rr, -(a.hy + Math.sin(th) * rr * .6), 1.7, 1.7); } c.restore(); }
   // Falling objects (ladder III stones -> VII comets) with the shared TK
   // trails; bodies are bottom-anchored to the landing spot so they impact
   // exactly at the landing/ground level — no clipping below it.
   if (a.tfx && a.tfx.length) TK.paintFx(c, a.tfx, now, (x, h) => [x, -h]);
   c.save();
   for (const s of a.stars) { if (s.done || now - a.start < s.start) continue; const q = clamp01((now - a.start - s.start) / FALL_T[a.tier]), e = q * q * .55 + q * .45;
    const O = OBJ[a.tier], sz = O.size * (s.big ? 1.35 : 1), x = (s.x - 58) + 58 * e, y = (s.y + 168) - 168 * e, hx = x, hy = y + sz / 2;
    const m = (1.1 * q + .45) / FALL_T[a.tier], spd = Math.hypot(58, 168) * m, I = TK.inten(spd), tr = s.tr;
    const sfGen = a.tier < 4 ? sf2Sprite(a.tier, s.idx) : null, sfSpr = sfGen || (a.tier < 4 ? sfRock(s.idx % 4, a.tier) : null), sfDw = sz * (sfGen ? 1.05 : 1.14);
    if (tr && tr.hist.length > 1) { if (a.tier === 4) { if (ready(art2('burst'))) TK.ghosts(c, tr, mt2fx('burst') || art2('burst'), (px, ph) => [px, -ph], I, .55, sz * 1.7, 6); }
     else TK.ghosts(c, tr, sfSpr, (px, ph) => [px, -ph], I, 1, sfDw, 6); }
    if (a.tier === 4) { c.save(); c.translate(hx, -hy);
     TK.cometTail(c, Math.atan2(168, 58), Math.min(sz * 4.4, Math.max(sz * .8, spd * .16)), sz * (1.05 + .25 * I), I, 1, now, s.idx * 2.3, s.idx * 1.9);
     c.restore(); }
    if (a.tier === 4) { c.save(); c.globalCompositeOperation = 'lighter'; const hs = sz * 1.7;
     const hg = c.createRadialGradient(hx, -hy, 0, hx, -hy, sz * .85); hg.addColorStop(0, 'rgba(255,255,255,.85)'); hg.addColorStop(.35, P[4] + '66'); hg.addColorStop(1, P[4] + '00'); c.globalAlpha = .8; c.fillStyle = hg; c.beginPath(); c.arc(hx, -hy, sz * .85, 0, 6.2832); c.fill();
     if (ready(art2('burst'))) { c.globalAlpha = .95; c.save(); c.translate(hx, -hy); c.rotate(q * 2 + s.idx); c.drawImage(mt2fx('burst') || art2('burst'), -hs / 2, -hs / 2, hs, hs); c.restore(); }
     c.globalAlpha = .98; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx, -hy, Math.max(2.2, sz * .11), 0, 6.2832); c.fill(); c.restore(); }
    else { const spr = sfSpr, dw = sfDw, dh = dw * spr.height / Math.max(1, spr.width), rot = a.tier === 0 ? q * 3.2 + s.idx * 1.7 : a.tier === 1 ? q * 1.8 + s.idx * 1.3 : a.tier === 2 ? q * .9 + s.idx * 1.1 : q * 1.2 + s.idx * .9;
     c.save(); c.translate(hx, -hy); c.rotate(rot); c.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
     if (a.tier === 3) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13 + .06 * Math.sin(now * 7 + s.idx * 2.1); const gw2 = dw * 1.4, gh2 = dh * 1.4; c.drawImage(spr, -gw2 / 2, -gh2 / 2, gw2, gh2); c.restore(); }
     c.restore(); } }
   c.restore();
   paintTear(c, a, P, now);
   // Star-burst explosions where stars landed: realistic sprites, feathered.
   for (const sb of a.starBursts) { const age = now - sb.t, LF = sb.life || .34; if (age < 0 || age >= LF) continue; const q = age / LF, pop = Math.pow(Math.sin(Math.PI * Math.min(1, q * 1.12)), .7), R = (7 + a.tier * 4.5) * ESC[a.tier] * pop * (1 - q * .3) * (sb.big ? 1.55 : 1) * OBJ[a.tier].imp;
    c.save(); c.translate(sb.x, -sb.y);
    if (a.tier >= 2 && sb.y === 0) { const cq = Math.min(1, q * 2.6), cl = Math.max(4, R * 1.7 * cq); c.save(); c.globalAlpha = .20 * (1 - q); c.fillStyle = P[1]; c.beginPath(); c.ellipse(0, 1, cl, Math.max(1.2, R * .30 * cq), 0, 0, 6.2832); c.fill();
     c.globalAlpha = .55 * (1 - q * .5); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.5; c.beginPath();
     for (let j = 0; j < 4; j++) { const dirn = j % 2 ? 1 : -1, len = cl * (.45 + .5 * noise(j, sb.i * 17 + 3)), mx = dirn * len * .55, my = 1 + noise(j, sb.i * 19 + 5) * 2; c.moveTo(0, 0); c.lineTo(mx, my); c.lineTo(dirn * len, my * .4 + noise(j, sb.i * 23 + 7) * 1.6); }
     c.stroke(); c.restore(); }
    const pg = c.createRadialGradient(0, 0, 0, 0, 0, R * 2.3); pg.addColorStop(0, P[1]); pg.addColorStop(1, P[1] + '00'); c.globalAlpha = .22 * (1 - q); c.fillStyle = pg; c.beginPath(); c.arc(0, 0, R * 2.3, 0, 6.2832); c.fill();
    if (a.tier >= 3 && ready(art2('fire'))) { const fr = R * 3.4 * (0.7 + 0.5 * q); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * (1 - q); c.rotate(sb.i * .7); c.drawImage(mt2fx('fire') || art2('fire'), -fr, -fr, fr * 2, fr * 2); c.restore(); }
    if (a.tier >= 4) { c.globalAlpha = .5 * (1 - q); c.strokeStyle = P[2]; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, R * 1.25, R * .8, -.4, 0, Math.PI * 2); c.stroke(); }
    c.globalCompositeOperation = 'lighter';
    if (ready(art2('burst'))) { const br = Math.max(R * 1.9, a.tier === 0 ? 21 : 0); c.save(); c.globalAlpha = .95 * (1 - q * .45); c.rotate(q * 1.5 + sb.i * .37); c.drawImage(mt2fx('burst') || art2('burst'), -br, -br, br * 2, br * 2); c.restore();
     if (a.tier === 0) { c.globalAlpha = .8 * (1 - q * .55); c.fillStyle = P[4]; starPath(c, R, R * .30, q * 1.5); c.fill(); c.globalAlpha = .9 * (1 - q * .4); c.fillStyle = '#ffffff'; starPath(c, R * .48, R * .15, q * 1.5); c.fill(); } }
    else { c.globalAlpha = .92 * (1 - q * .55); c.fillStyle = P[4]; starPath(c, R, R * .30, q * 1.5); c.fill(); c.globalAlpha = .95 * (1 - q * .4); c.fillStyle = '#ffffff'; starPath(c, R * .48, R * .15, q * 1.5); c.fill(); }
    const ns = Math.round((6 + a.tier * 2) * (a.tier >= 2 ? 1.7 : 1.2)), embB = ready(art2('ember'));
    for (let i = 0; i < ns; i++) { const ang = noise(i, sb.i * 29 + 3) * 6.283, dist = (1 - Math.pow(1 - q, 2)) * (16 + a.tier * 7) * ESC[a.tier] * .85 * (.6 + noise(i, sb.i * 7 + 1) * .7), sx3 = Math.cos(ang) * dist, sy3 = Math.sin(ang) * dist + q * q * 26; c.globalAlpha = .8 * (1 - q);
     if (a.tier >= 3 && embB) { const es = 3.4 + noise(i, sb.i * 13 + 5) * 3; c.drawImage(mt2fx('ember') || art2('ember'), sx3 - es / 2, sy3 - es / 2, es, es); }
     else { c.fillStyle = i % 3 ? P[3] : P[4]; c.fillRect(sx3 - .8, sy3 - .8, 1.7, 1.7); } }
    c.restore(); }
   // Hit + landing bursts in the fracture material.
   for (const b of a.bursts) { const age = now - b.t; if (age < 0 || age >= .5) continue;
    fractureBurst(c, b.x, -b.y, a.tier + 1, P, age, b.i * .37 + 3, (b.hit ? .7 : 1) * ESC[a.tier]); }
   // Lingering embers (tier V+ landings + VII finale): sprite motes with gravity drift.
   for (const e of a.embers) { const age = now - e.t; if (age < 0 || age > 1.25) continue; const q = age / 1.25, ex = e.x + e.vx * age, ey = e.y + e.vy * age + 34 * age * age;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * (1 - q);
    if (ready(art2('ember'))) { const es = (e.i % 4 === 0 ? 9 : 6.5) * (1 - q * .4); c.drawImage(mt2fx('ember') || art2('ember'), ex - es / 2, -ey - es / 2, es, es); }
    else { c.fillStyle = e.i % 3 ? P[4] : P[3]; const es = e.i % 4 === 0 ? 2.4 : 1.6; c.fillRect(ex - es / 2, -ey - es / 2, es, es); } c.restore(); }
   // Tier V+ ground slash shockwave from the dive landing.
   if (a.shock) { const age = now - a.shock;
    if (age >= 0 && age < .5) { const q = age / .5, rx = 30 + q * a.W * .62;
     c.save(); c.globalCompositeOperation = 'lighter';
     c.globalAlpha = .5 * (1 - q); c.strokeStyle = P[2]; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, rx, rx * .16, 0, 0, 6.2832); c.stroke();
     c.globalAlpha = .35 * (1 - q); c.strokeStyle = P[4]; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, rx * .7, rx * .11, 0, 0, 6.2832); c.stroke();
     c.globalAlpha = .3 * (1 - q); c.strokeStyle = P[1]; c.lineWidth = 5; c.beginPath(); c.moveTo(-rx, 0); c.lineTo(rx, 0); c.stroke();
     c.restore(); } }
   // Tier VII finale: a star forms at the rectangle centre as he lands, then
   // collapses into a singularity (the collapse line pays at the flash, in update()).
   if (a.tier >= 4 && a.finished && a.finale) { const el = now - a.finale, q = clamp01(el / .95);
    if (q < 1) { const C = [a.cx, a.cy]; c.save(); c.translate(C[0], -C[1]); c.globalCompositeOperation = 'lighter';
     const starRdy = ready(art2('star')), singRdy = ready(art2('sing')), ringRdy = ready(art2('ring')), embRdy = ready(art2('ember'));
     if (el < .34) { const u = smooth(el / .34), R = 10 + 62 * u, rot = el * 1.4;
      if (singRdy) { const hr = R * 2.1; c.globalAlpha = .5 + .4 * u; c.drawImage(mt2fx('sing') || art2('sing'), -hr, -hr, hr * 2, hr * 2); }
      else { const fg = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.7); fg.addColorStop(0, '#ffffff'); fg.addColorStop(.35, P[4] + 'aa'); fg.addColorStop(1, P[4] + '00'); c.globalAlpha = .55 + .45 * u; c.fillStyle = fg; c.beginPath(); c.arc(0, 0, R * 1.7, 0, 6.2832); c.fill(); }
      if (starRdy) { c.save(); c.globalAlpha = .55 + .45 * u; c.rotate(rot); const sr = R * 1.33; c.drawImage(mt2fx('star') || art2('star'), -sr, -sr, sr * 2, sr * 2); c.restore(); }
      else { c.globalAlpha = 1; c.fillStyle = P[4]; starPath(c, R, R * .34, rot); c.fill(); c.fillStyle = P[2]; starPath(c, R * .66, R * .22, rot + .2); c.fill(); c.fillStyle = '#ffffff'; starPath(c, R * .4, R * .13, rot); c.fill(); } }
     else if (el < .62) { const u = (el - .34) / .28, R = 72 - 64 * smooth(u), rot = .42 + u * 2.2; c.globalAlpha = 1; c.strokeStyle = P[2]; c.lineWidth = 1.6; for (let i = 0; i < 8; i++) { const th = rot + i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(th) * (R + 26), Math.sin(th) * (R + 26)); c.lineTo(Math.cos(th) * R * .4, Math.sin(th) * R * .4); c.stroke(); }
      if (starRdy) { c.save(); c.rotate(rot); const sr = Math.max(5, R * 1.33); c.drawImage(mt2fx('star') || art2('star'), -sr, -sr, sr * 2, sr * 2); c.restore(); if (singRdy) { const hr = Math.max(6, R * .9); c.globalAlpha = .8; c.drawImage(mt2fx('sing') || art2('sing'), -hr, -hr, hr * 2, hr * 2); } }
      else { c.fillStyle = P[4]; starPath(c, R, R * .34, rot); c.fill(); c.fillStyle = '#ffffff'; starPath(c, Math.max(4, R * .55), Math.max(1.6, R * .2), rot); c.fill(); } }
     else { const u = (el - .62) / .33;
      if (singRdy) { const hr = 30 + u * 40; c.globalAlpha = 1 - u * .85; c.drawImage(mt2fx('sing') || art2('sing'), -hr, -hr, hr * 2, hr * 2); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, Math.max(1.2, 4.4 - u * 3.2), 0, 6.2832); c.fill(); }
      else { const fg = c.createRadialGradient(0, 0, 0, 0, 0, 34 + u * 46); fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, '#ffffff00'); c.globalAlpha = 1 - u * .85; c.fillStyle = fg; c.beginPath(); c.arc(0, 0, 34 + u * 46, 0, 6.2832); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, Math.max(1.2, 4.4 - u * 3.2), 0, 6.2832); c.fill(); }
      if (ringRdy) { const rr = (16 + u * 185) * 1.18; c.save(); c.globalAlpha = .8 * (1 - u); c.drawImage(mt2fx('ring') || art2('ring'), -rr, -rr, rr * 2, rr * 2); c.restore(); }
      else { c.globalCompositeOperation = 'source-over'; c.globalAlpha = .75 * (1 - u); c.strokeStyle = P[2]; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 16 + u * 185, 0, 6.2832); c.stroke(); c.globalAlpha = .45 * (1 - u); c.strokeStyle = P[4]; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 12 + u * 140, 0, 6.2832); c.stroke(); }
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const mx = (noise(i, 771) - .5) * 140, my = (noise(i, 772) - .5) * 64 + u * u * 60, tw = .5 + .5 * Math.sin(now * 9 + i * 2.1); c.globalAlpha = .7 * (1 - u) * tw;
       if (embRdy) { const es = 4.5; c.drawImage(mt2fx('ember') || art2('ember'), mx - es / 2, my - es / 2, es, es); } else { c.fillStyle = i % 3 ? P[4] : P[3]; c.fillRect(mx, my, 1.8, 1.8); } } }
     c.restore(); } }
   c.restore(); } }
 function paintWeapon(c, art) {
  if (!active || !art?.cast) return; const a = active, p0 = posAtAge(a, a.age), p1 = posAtAge(a, a.age + .03);
  let ang = Math.atan2(-(p1.y - p0.y), (p1.x - p0.x) * a.dir); if (!isFinite(ang)) ang = 0;
  if (Math.hypot(p1.x - p0.x, p1.y - p0.y) < .6) ang = -1.05 + Math.sin(a.age * 3) * .07; // hanging: banana aimed down at the rain
  else ang += Math.sin(a.age * 22) * .18;
  const draw = (alpha, off) => { c.save(); c.globalAlpha = alpha; c.translate(g.player.x + a.dir * 19 * Math.cos(ang + off), g.player.y - 32 + 19 * Math.sin(ang + off) * .6); c.scale(a.dir, 1); c.rotate(ang + off - Math.atan2(-131, 175)); const sc = 38 / Math.hypot(175, 131); c.scale(sc, sc); c.drawImage(art.cast, 224, 0, 224, 224, -12, -157, 224, 224); c.restore(); };
  if (a.tier >= 1 && (p0.phase === 'rise' || p0.phase === 'dive')) draw(.15, -.38); draw(1, 0); }
 return {cast, advance, update, reset, paint, paintBackground, paintWeapon, name, buildRect, cd: () => 4, get active() { return active; } /* v52.03: standard MT2 cooldown 4s (was 1.5) */, get effects() { return effects; }};
}

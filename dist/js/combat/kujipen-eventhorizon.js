// Kujipen D — Everything ByeBye (v37.8, pack batch 4): the 7-beat singularity.
// Ported from the approved preview module; geometry and timing are the
// preview's, delivery follows the repo's invariants (one damage-cast token,
// landed-gated overkill labels, contact only on the living).
//
// Beats (ulTimeline): Omen (V+) → Tear → Ignition → Gravity Well (the tick
// lines land here) → Star Feeding (VI+) → Collapse (final line at the flash,
// .12s in) → Aftermath (VI+). Cast lock is only the .95s attack clock — the
// timeline then runs independently while he moves freely.
// REAL PULL: during Ignition (ramp .08→.45), Well (1.0) and Feeding (.7),
// group mobs are dragged toward the centre x at (230 + 520·dist/range) ×
// phase, bosses resisting at ×0.33, step clamped, 6px deadzone.
// VOID MARK: the final line marks every group survivor for 6s — game.js's
// strike() pays +20% on Kujipen strikes against marked mobs, and the sigil
// is painted here so it outlives the effect. (The preview also shed mob
// knockback velocity under the mark; repo mobs have no kb velocity field —
// their knockback is the reaction system — so that half has no counterpart.)
import {contact} from './skill-effects.js';
import {ROMAN} from '../progression/tiers.js';
import {PLAYER_H, center} from './kujipen-special-geometry.js';
import {areaTier} from './kujipen-special-config.js';
import {hitY} from '../world/plane.js';

const TAU = Math.PI * 2;
const CORE_R = [69.6, 98.4, 126, 158.4]; // [58,82,105,132] x 1.2, MD table
const palette = [
 ['#26323f', '#728da5', '#b7ccd9', '#eff5f5', '#ba9067', '#4b5b68'],
 ['#1d1128', '#6e3b9d', '#b686ca', '#e6c7dd', '#b95462', '#563352'],
 ['#101020', '#6246ad', '#3ca5b5', '#c6d0ee', '#b1549d', '#283a65'],
 ['#100a1c', '#8443b5', '#40b5c6', '#e8c5ef', '#d49d62', '#3d265f'],
 ['#080712', '#6a3ec2', '#58c9d4', '#f5d7ee', '#e2b16c', '#b0438e'],
 ['#05060f', '#7a4ae0', '#6fe0e8', '#ffe9f4', '#f2c078', '#c65aa0']];
const unit = v => Math.max(0, Math.min(1, v)), ease = v => 1 - (1 - unit(v)) ** 3, smooth = v => { v = unit(v); return v * v * (3 - 2 * v); };
const rnd = (i, s = 0) => { const n = Math.sin(i * 127.1 + s * 311.7 + 1.23) * 43758.5453; return n - Math.floor(n); };
const mix = (a, b, t) => a + (b - a) * t;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

function ulTimeline(i) { const B = []; let t = 0; const add = (key, d) => { B.push({key, t0: t, t1: t + d}); t += d; };
  if (i >= 1) add('omen', .35); add('tear', i === 0 ? .22 : .25); add('ignition', i === 0 ? .38 : .45); add('well', [.95, 1.05, 1.10, 1.15][i]); if (i >= 2) add('feeding', i === 2 ? .50 : .55); add('collapse', .45); if (i >= 2) add('aftermath', i === 2 ? .55 : .60);
  return {beats: B, total: t}; }
function ulTimes(tl, lines) { const well = tl.beats.find(b => b.key === 'well'), col = tl.beats.find(b => b.key === 'collapse'), wd = well.t1 - well.t0, out = []; for (let j = 0; j < lines - 1; j++) out.push(well.t0 + (j + 1) * wd / lines); out.push(col.t0 + .12); return out; }
function phasePull(timeline, age) { if (!timeline) return 0; const b = key => timeline.find(x => x.key === key), ig = b('ignition'), wl = b('well'), fd = b('feeding'), cl = b('collapse');
  if (cl && age >= cl.t0) return 0; if (fd && age >= fd.t0) return .7; if (wl && age >= wl.t0) return 1; if (ig && age >= ig.t0) return .08 + .37 * unit((age - ig.t0) / (ig.t1 - ig.t0)); return 0; }
const ulWeights = lines => Array.from({length: lines}, (_, i) => i === lines - 1 ? 2.5 : i < Math.floor(lines * .30) ? .45 : 1.2);

export function kujipenEventHorizon(g) {
 const effects = [];
 let ART = {}, prevT = 0;
 const row = () => areaTier(g.s.level, 5);
 const name = () => { const t = row(); return 'Everything ByeBye' + (t ? ' ' + ROMAN[t.i + 3] : ''); };

 function cast(skill) {
  const p = g.player, t = row(); if (!t) return false;
  if (g.status !== 'play' || p.action || p.motion || p.attack > 1e-6 || g.events.length || g.skillCD[5] > 1e-6 || g.s.mp < skill.mp) return false;
  if (!g.twinFang.cancelRecovery()) return false;
  const dir = p.dir, sx = p.x, sy = p.y, x = sx, y = sy - PLAYER_H / 2;
  const range = t.range, height = t.height; // UL_AREA rows now hold the effective (x1.2) hitbox
  // Ulti centring (xxRome, 2026-12-26): height is the hitbox HALF-height, so
  // the total height is 2*height and the player line (y) must divide it
  // 30% below / 70% above — the box centre shifts up to y - .4*height and
  // the test becomes centre(m) - y in [-1.4*height, +.6*height] (same total
  // height, same form as before, around the shifted centre cy below).
  const cy = y - .4 * height;
  const group = g.enemies.filter(m => m.hp > 0 && !m.reserved && Math.abs((hitY(g,m)-m.w*.46) - cy) <= height + m.w * .25 && Math.abs(m.x - x) <= range + m.w / 2)
   .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, t.targets);
  const tl = ulTimeline(t.i), times = ulTimes(tl, t.lines), weights = ulWeights(t.lines);
  const fx = {slot: 5, id: 2, rank: skill.rank, tier: t.i + 2, ptier: t.i, dir, x, y, gy: sy, t, start: g.time,
   life: tl.total, group, lines: t.lines, beats: [], impacts: [], slams: [], scale: g.multiplier, stats: g.attackStats,
   range, height, coreR: CORE_R[t.i], timeline: tl.beats, drag: new Map(), skill,
   cx: x, cy, times, finalAt: times.at(-1), flashAt: times.at(-1), weights,
   weightSum: weights.reduce((a, b) => a + b, 0), castToken: g.beginDamageCast(), nextLine: 0, collapsedAt: 0};
  // INFLOW: mini asteroids + debris on fixed spiral schedules, absorbed at
  // the core before Collapse. Deterministic at cast; fx.inflowAt(age) is the
  // single source the renderer draws from — shown inflow = simulated inflow.
  const igB = tl.beats.find(b => b.key === 'ignition'), clB = tl.beats.find(b => b.key === 'collapse'), omB = tl.beats.find(b => b.key === 'omen');
  const nA = [5, 8, 11, 14][t.i], nD = [14, 20, 26, 32][t.i], inflow = [], sp0 = igB.t0, sp1 = clB.t0 - .85;
  const pushIn = (kind, j) => { const early = !!omB && j < 3;
   const t0 = early ? omB.t0 + .05 + rnd(j, kind === 'a' ? 961 : 963) * (omB.t1 - omB.t0 - .12) : sp0 + rnd(j, kind === 'a' ? 951 : 953) * Math.max(.05, sp1 - sp0);
   let dur = (kind === 'a' ? .95 + rnd(j, 955) * .7 : .6 + rnd(j, 957) * .55) * (early ? 1.5 : 1); dur = Math.min(dur, clB.t0 - .04 - t0); if (dur < .25) return;
   inflow.push({kind, t0, dur, a0: rnd(j, 973) * TAU, r0: range * (kind === 'a' ? .55 + rnd(j, 977) * .5 : .42 + rnd(j, 979) * .6), sweep: (1.4 + rnd(j, 983) * 2) * (rnd(j, 985) > .5 ? 1 : -1), size: kind === 'a' ? 5 + rnd(j, 959) * 4 + t.i * 1.8 : 1.6 + rnd(j, 971) * 2.8, variant: Math.floor(rnd(j, 987) * 4), spin: (rnd(j, 989) - .5) * 3.2, seed: j * 3 + (kind === 'a' ? 500 : 700)}); };
  for (let j = 0; j < nA; j++) pushIn('a', j); for (let j = 0; j < nD; j++) pushIn('d', j);
  fx.inflow = inflow;
  fx.inflowAt = age => { const out = []; for (const o of inflow) { const q = (age - o.t0) / o.dur; if (q < 0 || q >= 1) continue; const r = o.r0 * (1 - Math.pow(q, 2.3)), a = o.a0 + o.sweep * Math.pow(q, 1.5); out.push({o, q, r, x: fx.cx + Math.cos(a) * r, y: fx.cy + Math.sin(a) * r * .66}); } return out; };
  effects.push(fx); if (effects.length > 4) effects.shift();
  p.dir = dir; p.attack = t.lock + .012; p.cast = t.lock * .20; p.pendingSkill = null; g.s.attackCD = p.attack;
  g.s.mp -= skill.mp; g.skillCD[5] = skill.cooldown; g.started = true; g.showCast?.(5); g.emit('skill', 5);
  return true;
 }

 // v50.37 (xxRome Rule 3): every line's strikes land together at the
 // first line's moment; payLine's scheduled calls keep the beats,
 // slams, impacts and collapse bookkeeping (visuals) but skip strikes
 // once the merged payment has fired.
 function strikeAllLines(a) {
  a.paidAll = true;
  for (let j = 0; j < a.lines; j++) for (const m of a.group) {
   const landed = a.castToken?.landed?.has(m);
   if (!landed && (!g.enemies.includes(m) || m.hp <= 0 || m.reserved)) continue;
   if (m.hp > 0 && j === 0) { contact(g, {...a, action: 5}, m, 0); g.flashes.pop(); }
   g.strike(m, a.skill.power * a.weights[j] / a.weightSum, 0, a.scale, false, a.stats, a.castToken);
  }
 }
 function payLine(a, j) {
  a.beats.push({i: j, time: g.time});
  const last = j === a.lines - 1;
  for (const m of a.group) {
   const landed = a.castToken?.landed?.has(m);
   if (!landed && (!g.enemies.includes(m) || m.hp <= 0 || m.reserved)) continue;
   if (m.hp > 0) { contact(g, {...a, action: 5}, m, j); g.flashes.pop(); }
   if (!a.paidAll) g.strike(m, a.skill.power * a.weights[j] / a.weightSum, 0, a.scale, false, a.stats, a.castToken);
   if (j === 0 || last || j % 3 === 0) a.impacts.push({x: m.x, y: m.y - m.w * .55, time: g.time, i: j});
  }
  if (!last) { for (let s = 0; s < Math.min(3, a.group.length); s++) { const m = a.group[(j * 3 + s) % a.group.length]; a.slams.push({x: m.x, y: m.y - m.w * .55, t: g.time, seed: j * 3 + s}); } }
  if (last) { a.collapsedAt = g.time; for (const m of a.group) if (g.enemies.includes(m) && m.hp > 0) m.voidMarkUntil = g.time + 6; }
  if (a.impacts.length > 96) a.impacts.splice(0, a.impacts.length - 96);
 }

 function update() {
  const dt = Math.min(.05, Math.max(0, g.time - prevT)); prevT = g.time;
  for (let i = effects.length - 1; i >= 0; i--) { const a = effects[i], age = g.time - a.start;
   if (!a.paidAll && age >= a.times[0]) strikeAllLines(a); // v50.37: merged first-contact payment
   while (a.nextLine < a.lines && age >= a.times[a.nextLine]) payLine(a, a.nextLine++);
   if (dt > 0) { const pf = phasePull(a.timeline, age);
    if (pf > 0) { for (const m of a.group) { if (!g.enemies.includes(m) || m.hp <= 0) continue; const dx = a.cx - m.x, dist = Math.abs(dx);
      if (dist > 6) { const sp = (230 + 520 * Math.min(1, dist / Math.max(1, a.range))) * (m.boss ? .33 : 1) * pf; m.x += Math.sign(dx) * Math.min(dist, sp * dt); a.drag.set(m, sp); } else a.drag.set(m, 0); } }
    else if (a.drag.size) a.drag.clear(); }
   if (age >= a.life) effects.splice(i, 1);
  }
 }
 function reset() { effects.length = 0; }

 // ---- paint helpers (preview-faithful; materials come from the art cache) ----
 const textures = new Map(), rockCache = new Map();
 function rockSprite(v, k) { const key = 'rock' + v + '_' + k; if (rockCache.has(key)) return rockCache.get(key);
  const N = 72, can = document.createElement('canvas'); can.width = can.height = N; const c = can.getContext('2d'), p = palette[k], cx = N / 2, cy = N / 2, R = N * .44, n = 8 + Math.floor(rnd(v, 901) * 3), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = R * (.66 + .40 * rnd(i, v * 13 + 902)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  const path = () => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  path(); const g0 = c.createRadialGradient(cx - R * .34, cy - R * .38, R * .08, cx, cy, R * 1.2); g0.addColorStop(0, '#414f6b'); g0.addColorStop(.55, '#232d42'); g0.addColorStop(1, '#0d1322'); c.fillStyle = g0; c.fill();
  c.save(); path(); c.clip();
  for (let i = 0; i < 8; i++) { const bx = cx + (rnd(i, v * 7 + 911) - .5) * R * 1.5, by = cy + (rnd(i, v * 7 + 913) - .5) * R * 1.5, br = R * (.16 + .30 * rnd(i, v * 7 + 915)); const bg = c.createRadialGradient(bx, by, 0, bx, by, br); bg.addColorStop(0, i % 3 === 0 ? 'rgba(120,150,200,.20)' : 'rgba(2,4,10,.34)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = bg; c.fillRect(cx - R, cy - R, R * 2, R * 2); }
  for (let i = 0; i < 3; i++) { const bx = cx + (rnd(i, v * 11 + 921) - .5) * R * 1.1, by = cy + (rnd(i, v * 11 + 923) - .5) * R * 1.1, br = R * (.10 + .12 * rnd(i, v * 11 + 925)); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fillStyle = 'rgba(3,5,12,.5)'; c.fill(); c.beginPath(); c.arc(bx - br * .25, by - br * .3, br * .8, 0, TAU); c.strokeStyle = 'rgba(150,180,230,.28)'; c.lineWidth = 1.1; c.stroke(); }
  c.restore();
  path(); const lg = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); lg.addColorStop(0, p[3]); lg.addColorStop(.32, p[2]); lg.addColorStop(.60, 'rgba(90,130,190,.18)'); lg.addColorStop(.82, p[4] + '99'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.strokeStyle = lg; c.lineWidth = 2.6; c.stroke();
  rockCache.set(key, can); return can; }
 function noise2(x, y, seed) { const X = Math.floor(x), Y = Math.floor(y), u = smooth(x - X), v = smooth(y - Y), hash = (a, b) => { let n = Math.imul(a + seed * 17, 374761393) + Math.imul(b - seed * 13, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }; return mix(mix(hash(X, Y), hash(X + 1, Y), u), mix(hash(X, Y + 1), hash(X + 1, Y + 1), u), v); }
 function turbulent(x, y, k) { const wx = noise2(x * 3 + 5, y * 3, k + 7) - .5, wy = noise2(x * 3, y * 3 + 5, k + 19) - .5; let sum = 0, amp = .53, scale = 4; for (let i = 0; i < 5; i++) { sum += amp * noise2((x + .46 * wx) * scale, (y + .46 * wy) * scale, k + i * 9); amp *= .52; scale *= 2.04; } return unit(sum); }
 function texture(kind, k) { const key = kind + k; if (textures.has(key)) return textures.get(key);
  const N = kind === 'core' ? 384 : 192, can = document.createElement('canvas'); can.width = can.height = N; const c = can.getContext('2d'), im = c.createImageData(N, N), d = im.data, p = palette[k];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], cols = p.map(rgb);
  for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) {
   const x = (X + .5 - N / 2) / (N / 2), y = (Y + .5 - N / 2) / (N / 2), r = Math.hypot(x, y), a = Math.atan2(y, x);
   const noise = turbulent(x, y, k + 9);
   let col, alpha;
   if (kind === 'core') {
    const rim = .36, filament = .5 + .24 * Math.sin(a * 19 + r * 44 + 3 * Math.sin(a * 6)) + .16 * Math.sin(a * 37 - r * 73), band = Math.exp(-(((r - rim) / .055) ** 2)), cloudA = Math.max(0, 1 - r) ** 1.5 * unit((r - rim) * 9) * unit(noise);
    const arc = unit(.55 + .55 * Math.sin(a + 1.15)), h = unit(band * (.35 + .65 * filament) * (.3 + .7 * arc));
    col = cols[1].map((v, i) => mix(v, cols[2][i], unit(noise + Math.sin(a * 3) * .25))); col = col.map((v, i) => mix(v, cols[3][i], h * .82));
    if (r < rim * .90) { col = [4, 3, 9]; alpha = 1; } else alpha = unit(cloudA * .76 + band * (.63 + .36 * filament) + Math.exp(-(((r - rim * 1.4) / .13) ** 2)) * .19 * noise);
   } else {
    const cloudA = unit((1 - r) * 1.6 + (noise - .52) * 1.12), cell = unit((noise - .25) * 2.25), hot = unit((1 - r) * .63 + noise * .95 - .30);
    col = cols[0].map((v, i) => mix(v, cols[1][i], cell)); col = col.map((v, i) => mix(v, cols[2][i], hot * .82)); col = col.map((v, i) => mix(v, cols[3][i], Math.max(0, hot - .60) * 1.25)); alpha = unit(cloudA ** 1.6 * (.43 + noise * .9));
   }
   const o = (Y * N + X) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = Math.round(255 * alpha);
  } c.putImageData(im, 0, 0); textures.set(key, can); return can; }
 function cloud(c, x, y, r, k, alpha, rot = 0) { if (r <= 0 || alpha <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = unit(alpha); const im = ART['cloud' + k]; c.drawImage(im?.complete && im.naturalWidth ? im : texture('cloud', k), -r, -r, r * 2, r * 2); c.restore(); }
 function facet(c, x, y, s, a, p, alpha, seed) { if (s < .2 || alpha <= 0) return; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = unit(alpha); const h = s * (.5 + rnd(seed, 8) * .7), points = [[-s, -h * .2], [-s * .15, -h], [s * .8, -h * .42], [s, h * .5], [-s * .28, h * .7]]; const gr = c.createLinearGradient(-s, -h, s, h); gr.addColorStop(0, p[0]); gr.addColorStop(.40, p[5]); gr.addColorStop(.60, p[1]); gr.addColorStop(.84, p[0]); gr.addColorStop(1, p[2]); c.beginPath(); points.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = seed % 4 ? p[2] : p[3]; c.lineWidth = .65; c.stroke(); c.beginPath(); c.moveTo(...points[1]); c.lineTo(s * .12, h * .13); c.lineTo(...points[3]); c.lineTo(...points[2]); c.closePath(); c.fillStyle = p[3] + '25'; c.fill(); c.restore(); }
 function sparks(c, x, y, age, p, k, seed, scale = 1, life = .28) { const q = unit(age / life), fade = (1 - q) ** 1.4; if (age < 0 || q >= 1) return; c.save(); c.translate(x, y);
  for (let i = 0; i < 8 + k * 4; i++) { const a = rnd(i, seed) * TAU, v = (25 + 95 * rnd(i, seed + 2)) * scale, d = ease(q) * v, len = (5 + 18 * rnd(i, seed + 3)) * scale * (1 - q); c.globalAlpha = fade * (.45 + .5 * rnd(i, seed + 4)); c.strokeStyle = i % 5 === 0 ? p[3] : i % 2 ? p[4] : p[2]; c.lineWidth = (i % 3 === 0 ? 1.9 : .8) * scale; c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d + q * q * 14); c.lineTo(Math.cos(a) * (d + len), Math.sin(a) * (d + len) + q * q * 14); c.stroke(); } c.restore(); }
 function cutMid(cut, t) { return -Math.sin(Math.PI * t) * cut.w * (cut.bend ?? 2.1) + Math.sin(t * TAU) * cut.w * (cut.twist ?? .13); }
 function fracture(c, cut, q, k, p, alpha) { if (q <= 0 || alpha <= 0) return; c.save(); c.translate(cut.x, cut.y); c.rotate(cut.a); const r = cut.r, w = (3 + k * 3), pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * q; pts.push([-r + 2 * r * t, cutMid(cut, t) + (rnd(i, cut.seed) - .5) * 12 * Math.sin(Math.PI * t)]); } const env = i => Math.sin(Math.PI * (i / 30 * q)) ** .65;
  c.globalAlpha = alpha; c.fillStyle = p[0]; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y - w * env(i) * (.5 + rnd(i, cut.seed + 1))) : c.moveTo(x, y)); for (let i = 30; i >= 0; i--) { const [x, y] = pts[i]; c.lineTo(x, y + w * env(i) * (.5 + rnd(i, cut.seed + 2))); } c.closePath(); c.fill(); c.strokeStyle = p[1]; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = p[2]; c.lineWidth = .9; c.stroke();
  for (let i = 1; i < 30; i++) { const [x, y] = pts[i], side = i % 2 ? 1 : -1, depth = w * env(i), [nx, ny] = pts[i + 1]; c.globalAlpha = alpha * (.40 + .30 * rnd(i, cut.seed + 5)); c.fillStyle = i % 4 === 0 ? p[3] : i % 3 === 0 ? p[2] : p[5]; c.beginPath(); c.moveTo(x, y + side * depth * .55); c.lineTo(nx, ny + side * depth * .9); c.lineTo(x + (nx - x) * .36, y + side * depth * (1.5 + rnd(i, cut.seed + 6))); c.closePath(); c.fill(); } c.globalAlpha = alpha;
  for (let i = 3; i < 29; i += 3) { const [x, y] = pts[i], side = i % 2 ? 1 : -1, L = (10 + k * 9) * (.65 + rnd(i, cut.seed + 3)) * q; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + side * L * .4); c.lineTo(x - 7, y + side * L * .72); c.lineTo(x + 4, y + side * L); c.strokeStyle = i % 3 ? p[2] : p[4]; c.lineWidth = 1.1; c.stroke(); if (k >= 3) facet(c, x + 7, y + side * L * .7, 3 + k * 1.5, i, p, alpha * .8, i); }
  c.restore(); }
 function pressure(c, x, y, age, range, p, alpha, seed, life = .42) { const q = unit(age / life); if (age < 0 || q >= 1) return; const r = 5 + range * ease(q); c.save(); c.translate(x, y); c.globalAlpha = alpha * (1 - q) ** 1.35; for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = 0; i <= 100; i++) { const a = i / 100 * TAU, rr = r * (1 + .013 * Math.sin(a * 13 + seed + q * 2) + .009 * Math.cos(a * 23 + seed - q * 3)) * (1 - j * .025); const xx = Math.cos(a) * rr, yy = Math.sin(a) * rr * .66; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.strokeStyle = j === 0 ? p[1] : j === 1 ? p[2] : p[3]; c.lineWidth = (j === 0 ? 10 : j === 1 ? 2.4 : .7) * (1 - .55 * q); c.globalAlpha = alpha * (1 - q) ** 1.45 * (j === 0 ? .25 : j === 1 ? .65 : .35); c.stroke(); } c.restore(); }
 function eruption(c, x, y, age, r, k, p, seed, life = .45) { if (age < 0 || age >= life) return; const q = unit(age / life), a = (1 - q) ** 1.2, expand = ease(age / .21); c.save(); c.translate(x, y);
  for (let i = 0; i < 7 + k * 2; i++) { const ang = i * 2.39996 + seed, dist = expand * r * (.13 + .68 * rnd(i, seed)), s = r * (.25 + .22 * rnd(i, seed + 4)) * (.35 + .65 * expand); cloud(c, Math.cos(ang) * dist, Math.sin(ang) * dist * .79 - q * q * r * .13, s, k, a * .88, ang + q * .5); }
  cloud(c, 0, -q * r * .08, r * (.19 + .38 * expand), k, a * .95, seed + q);
  for (let i = 0; i < 8 + k * 3; i++) { const ang = i * 2.39996 + seed, L = r * (.5 + .75 * rnd(i, seed + 2)) * expand, w = (2.8 + k * 1.65) * (1 - q * .85); c.save(); c.rotate(ang); c.globalAlpha = a * .63; const gr = c.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, p[3]); gr.addColorStop(.18, p[4]); gr.addColorStop(.44, p[2]); gr.addColorStop(.75, p[1] + '99'); gr.addColorStop(1, p[0] + '00'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, -w * .7); c.bezierCurveTo(L * .25, -w * 2, L * .62, w, L, 0); c.bezierCurveTo(L * .67, w * 2, L * .30, w * .25, 0, w * .7); c.closePath(); c.fill(); c.restore(); }
  if (age < .095) { const rr = Math.max(1, r * .19 * ease((age + .012) / .045)), gr = c.createRadialGradient(0, 0, 0, 0, 0, rr); gr.addColorStop(0, p[3]); gr.addColorStop(.3, p[4]); gr.addColorStop(.6, p[2] + 'bb'); gr.addColorStop(1, p[1] + '00'); c.globalAlpha = (1 - age / .095) * .9; c.fillStyle = gr; c.fillRect(-rr, -rr, rr * 2, rr * 2); }
  for (let i = 0; i < 16 + k * 8; i++) { const ang = i * 2.39996 + seed, d = r * (.18 + .95 * rnd(i, seed + 1)) * ease(q); facet(c, Math.cos(ang) * d, Math.sin(ang) * d * .8 + q * q * r * .12, (2 + 7 * rnd(i, seed + 5)) * (1 - .4 * q), ang + q * (i % 2 ? 4 : -4), p, a * .8, i); }
  sparks(c, 0, 0, age, p, k, seed, r / 85, life); c.restore(); }
 function disk(c, r, age, k, p, alpha, front) { c.save(); c.rotate(-.29 + .05 * Math.sin(age * 3)); const im = ART['disk' + k];
  if (im?.complete && im.naturalWidth) { const w = r * 5.7, h = w * im.naturalHeight / im.naturalWidth, half = im.naturalHeight / 2; c.globalAlpha = alpha * .96; c.drawImage(im, 0, front ? half : 0, im.naturalWidth, half, -w / 2, front ? 0 : -h / 2, w, h / 2); }
  const n = 12 + k * 7;
  for (let j = 0; j < n; j++) { const rr = r * (1.16 + j / n * 1.35), phase = age * (3.5 + 1.5 * (1 - j / n)) + j * .13; const start = front ? 0 : Math.PI, end = front ? Math.PI : TAU; c.beginPath(); for (let i = 0; i <= 64; i++) { const a = mix(start, end, i / 64), v = rr * (1 + .035 * Math.sin(a * 8 + phase) + .018 * Math.cos(a * 17 - phase)); const xx = Math.cos(a) * v, yy = Math.sin(a) * v * .28 + Math.sin(a * 3 + phase) * r * .018; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.globalAlpha = alpha * (.07 + .18 * rnd(j, 6)) * (1 - j / n * .65); c.strokeStyle = j % 6 === 0 ? p[3] : j % 3 === 0 ? p[4] : j % 2 ? p[2] : p[1]; c.lineWidth = (1.0 + 2.1 * rnd(j, 5)) * r / 55; c.stroke(); } c.restore(); }

 function drawUL(c, f, age) { const k = f.tier, p = palette[k], cx = f.cx, cy = f.cy, R = f.coreR, tier = f.ptier;
  const B = {}; for (const b of f.timeline) B[b.key] = b;
  const bp = b => b ? unit((age - b.t0) / (b.t1 - b.t0)) : -1, on = b => !!b && age >= b.t0;
  const omenP = bp(B.omen), tearP = bp(B.tear), ignP = bp(B.ignition), wellP = bp(B.well), feedP = bp(B.feeding), colP = bp(B.collapse), aftP = bp(B.aftermath);
  const colOn = on(B.collapse), aftOn = on(B.aftermath), flashAge = age - f.flashAt;
  const feedArr = []; if (B.feeding) { const N = 9 + tier * 2, fd = B.feeding.t1 - B.feeding.t0; for (let j = 0; j < N; j++) feedArr.push(B.feeding.t0 + (j + .5) * fd / N + (rnd(j, 501) - .5) * .05); }
  const feedGrowth = () => { if (!B.feeding || age < B.feeding.t0) return 0; let n = 0; for (const a of feedArr) if (age >= a) n++; return n * .055; };
  const beatFlare = () => { let fl = 0; for (const b of f.beats) fl = Math.max(fl, Math.exp(-(age - (b.time - f.start)) * 5)); return fl; };
  const drawDisk = (form, sm, am, wa) => { if (form <= 0) return; const r = Math.max(2, R * form * sm); c.save(); c.translate(cx, cy); disk(c, r, wa, k, p, am, false); c.globalAlpha = am; const lens = ART['lens' + k], sc = r / .44; if (lens?.complete && lens.naturalWidth) c.drawImage(lens, -sc, -sc, sc * 2, sc * 2); else c.drawImage(texture('core', k), -r * 2.8, -r * 2.8, r * 5.6, r * 5.6); c.beginPath(); c.arc(0, 0, r * .97, 0, TAU); c.fillStyle = '#030207'; c.fill(); c.beginPath(); c.ellipse(0, -r * .12, r * 1.06, r * .92, -.12, Math.PI * 1.02, Math.PI * 1.98); c.strokeStyle = p[2]; c.lineWidth = 1.2 + tier * .45; c.globalAlpha = .45 * am; c.stroke(); disk(c, r, wa, k, p, am, true); c.restore(); };
  const orbit = (count, radMul, pull, alpha, spd, szMul) => { for (let j = 0; j < count; j++) { const a = j * 2.39996 + age * spd + pull * 3, dist = radMul * (1 - .85 * pull) * (.75 + .5 * rnd(j, 46)), xx = Math.cos(a) * dist, yy = Math.sin(a) * dist * .66; facet(c, cx + xx, cy + yy, (2 + 6 * rnd(j, 47)) * (1 - .6 * pull) * szMul, a + j, p, alpha, j); } };
  // backdrop: progressive dim + vignette over a generous box around the core
  // (the preview paints its fixed arena; repo maps are long, so the dim is
  // anchored to the singularity and sized past any viewport), releasing
  // through collapse/aftermath.
  let dim = 0; if (aftOn) dim = .25 * (1 - aftP); else if (colOn) dim = .5 * (1 - .5 * colP); else if (B.omen && age >= B.omen.t0) dim = .5 * ease(Math.max(0, omenP)); else if (age >= (B.tear ? B.tear.t0 : 0)) dim = .5;
  if (dim > .003) { c.save(); c.fillStyle = `rgba(2,1,9,${(dim * .5).toFixed(3)})`; c.fillRect(cx - 1500, cy - 1000, 3000, 1500); const vg = c.createRadialGradient(cx, cy, R * 1.2, cx, cy, 1500); vg.addColorStop(0, 'rgba(3,2,12,0)'); vg.addColorStop(.62, 'rgba(3,2,12,0)'); vg.addColorStop(1, `rgba(3,2,12,${(dim * 1.05).toFixed(3)})`); c.fillStyle = vg; c.fillRect(cx - 1500, cy - 1000, 3000, 1500); c.restore(); }
  // starfield: winks out star-by-star in Omen, twinkles back in Aftermath
  const starA = i => { const o = rnd(i, 301); if (aftOn) return unit((aftP * 1.25 - o) / .2) * (.5 + .5 * Math.sin(age * 6 + i * 1.3)); if (B.omen && age >= B.omen.t0) return 1 - unit((Math.max(0, omenP) * 1.15 - o) / .12); return 0; };
  for (let i = 0; i < 130; i++) { const a = starA(i); if (a <= .02) continue; const sx = cx - 1400 + rnd(i, 302) * 2800, sy = cy - 800 + rnd(i, 303) * 1150, ss = .8 + rnd(i, 304) * 1.5; c.save(); c.globalAlpha = a * (.35 + .55 * rnd(i, 305)); c.fillStyle = i % 5 === 0 ? p[4] : i % 2 ? p[3] : p[2]; c.fillRect(sx, sy, ss, ss); c.restore(); }
  // ground dust rivulets at the cast ground line
  const rivA = aftOn ? .30 * (1 - aftP) : (B.omen && age >= B.omen.t0 ? .85 : on(B.tear) ? .55 : on(B.ignition) ? .30 : 0);
  if (rivA > .01) { const out = aftOn; for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, x0 = cx + side * (36 + rnd(i, 311) * f.range), cyc = (age * (.45 + rnd(i, 312) * .5) + rnd(i, 313)) % 1, xx = out ? mix(cx + side * 10, x0, ease(cyc)) : mix(x0, cx + side * 8, ease(cyc)), yy = f.gy - 2 - rnd(i, 314) * 8; c.save(); c.globalAlpha = rivA * (1 - cyc) * .6; c.strokeStyle = p[2]; c.lineWidth = 1.1; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + (out ? side : -side) * (6 + 10 * (1 - cyc)), yy); c.stroke(); c.restore(); } }
  // TEAR
  if (on(B.tear) && !colOn) { const ta = age - B.tear.t0, glow = .30 + .18 * Math.sin(age * 26) + .22 * Math.max(0, tearP);
   c.save(); const lg = c.createRadialGradient(cx, cy, 0, cx, cy, R * 2.1); lg.addColorStop(0, p[3] + 'cc'); lg.addColorStop(.35, p[2] + '55'); lg.addColorStop(1, p[1] + '00'); c.globalAlpha = glow * .8; c.fillStyle = lg; c.fillRect(cx - R * 2.1, cy - R * 2.1, R * 4.2, R * 4.2); c.restore();
   const main = {x: cx, y: cy, a: -.06, r: R * 1.45, w: 6 + tier * 2, bend: 2.4, twist: .3, seed: 71, dynamic: false}; fracture(c, main, ease(Math.max(0, tearP)), k, p, .95);
   if (tearP > .35) fracture(c, {...main, a: .52, r: R * .85, seed: 87}, ease((tearP - .35) / .65), k, p, .8);
   if (tearP > .62) fracture(c, {...main, a: -.66, r: R * .7, seed: 103}, ease((tearP - .62) / .38), k, p, .8);
   if (ta > 0) sparks(c, cx, cy, ta % .3, p, k, Math.floor(ta / .3) + 5, 1, .3); }
  // INFLOW bodies (fx.inflowAt is the source), drawn before the disk
  if (f.inflow && !colOn) { const act = f.inflowAt(age);
   for (const it of act) { const o = it.o, fIn = unit((age - o.t0) / .18), pq = Math.max(0, it.q - .05), pr = o.r0 * (1 - Math.pow(pq, 2.3)), pa = o.a0 + o.sweep * Math.pow(pq, 1.5), px = cx + Math.cos(pa) * pr, py = cy + Math.sin(pa) * pr * .66;
    c.save(); c.globalAlpha = .20 * fIn; c.strokeStyle = p[2]; c.lineWidth = Math.max(1, o.size * .45); c.beginPath(); c.moveTo(px, py); c.lineTo(it.x, it.y); c.stroke(); c.restore();
    if (o.kind === 'a') { const s = o.size * 2.3 * (1 - .22 * it.q); c.save(); c.translate(it.x, it.y); c.rotate(o.a0 + age * o.spin); c.globalAlpha = .96 * fIn; c.drawImage(rockSprite(o.variant, k), -s / 2, -s / 2, s, s); c.restore(); }
    else facet(c, it.x, it.y, o.size * (1 - .3 * it.q), o.a0 + age * o.spin * 1.7, p, .85 * fIn, o.seed); } }
  // INFLOW mote streams
  const sEnv = colOn || aftOn ? 0 : (on(B.ignition) ? .9 : (B.omen && age >= B.omen.t0 ? .35 : 0));
  if (sEnv > .02) { const NM = 10 + tier * 8; for (let j = 0; j < NM; j++) { const cyc = 1.1 + rnd(j, 991) * 1.3, ph = ((age + rnd(j, 993) * 7) % cyc) / cyc, a0 = rnd(j, 995) * TAU, sw = (1.2 + rnd(j, 997) * 1.6) * (j % 2 ? 1 : -1), R0 = f.range * (.7 + .35 * rnd(j, 999)), rr = R0 * (1 - Math.pow(ph, 2.3)), aa = a0 + sw * Math.pow(ph, 1.5), x1 = cx + Math.cos(aa) * rr, y1 = cy + Math.sin(aa) * rr * .66, ph2 = Math.max(0, ph - .045), rr2 = R0 * (1 - Math.pow(ph2, 2.3)), aa2 = a0 + sw * Math.pow(ph2, 1.5), x2 = cx + Math.cos(aa2) * rr2, y2 = cy + Math.sin(aa2) * rr2 * .66;
   c.save(); c.globalAlpha = sEnv * (.22 + .5 * ph); c.strokeStyle = j % 4 === 0 ? p[4] : p[2]; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x1, y1); c.stroke(); c.restore(); } }
  // IGNITION
  if (on(B.ignition) && !colOn) { const form = ease(Math.max(0, ignP));
   orbit(16 + tier * 6, R * 2.3, Math.max(0, ignP) * .4, form * .55, 2.2, 1);
   drawDisk(form, 1 - .08 * Math.max(0, ignP), .95, age);
   for (const [off, sd] of [[.02, 3], [.5, 7]]) { const ra = age - (B.ignition.t0 + off * (B.ignition.t1 - B.ignition.t0)); if (ra > 0) pressure(c, cx, cy, ra, R * 2.7, p, .42 * form, sd, .55); }
   for (let j = 0; j < 22; j++) { const a = j * 2.39996 + age * 3.4, rr = R * (2.5 - 1.7 * Math.max(0, ignP)) * (.7 + .3 * rnd(j, 88)), xx = cx + Math.cos(a) * rr, yy = cy + Math.sin(a) * rr * .62; c.save(); c.globalAlpha = .5 * form; c.fillStyle = j % 3 ? p[2] : p[3]; c.fillRect(xx, yy, 1.6, 1.6); c.restore(); } }
  // GRAVITY WELL (+ FEEDING layered on top)
  if (on(B.well) && !colOn) { const growth = feedGrowth(), flare = beatFlare();
   orbit(12 + tier * 5, R * 1.9, 0, .8, 2.6 + growth * 2.2, 1);
   drawDisk(1, (1 - .10 * Math.max(0, wellP)) * (1 + growth * .5) * (1 + .10 * flare), .97, age * (1 + growth * .35));
   for (let j = 0; j < 26; j++) { const a = j * 2.39996 - age * 4.2, rr = R * (1.5 + .5 * Math.sin(j + age * 2)) * (0.8 + 0.25 * rnd(j, 66)), xx = cx + Math.cos(a) * rr, yy = cy + Math.sin(a) * rr * .6; c.save(); c.globalAlpha = .4; c.fillStyle = j % 4 ? p[4] : p[2]; c.fillRect(xx, yy, 1.4, 1.4); c.restore(); }
   const bk = Math.floor(age * 10); for (let b = 0; b < 2; b++) { if (rnd(bk * 2 + b, 401) > .5) continue; const a0 = rnd(bk + b, 402) * TAU, gx = cx + Math.cos(a0) * R * (1.7 + rnd(bk, 404) * .9), sx2 = cx + Math.cos(a0) * R * .8, sy2 = cy + Math.sin(a0) * R * .5; c.save(); c.globalAlpha = .34 + .3 * rnd(bk, 403); c.strokeStyle = b ? p[2] : p[3]; c.lineWidth = b ? 1.3 : .7; c.beginPath(); c.moveTo(sx2, sy2); for (let s = 1; s <= 5; s++) { const t = s / 5; c.lineTo(mix(sx2, gx, t) + (rnd(s, bk * 7 + b) - .5) * 16, mix(sy2, f.gy, t)); } c.stroke(); c.restore(); }
   for (const s of f.slams) { const sa = age - (s.t - f.start); if (sa < 0 || sa > .16) continue; const oa = s.seed * 2.39996 + age * 2.6, ox = cx + Math.cos(oa) * R * 1.7, oy = cy + Math.sin(oa) * R * 1.1; c.save(); c.globalAlpha = (1 - sa / .16) * .3; c.strokeStyle = p[2]; c.lineWidth = 4; c.beginPath(); c.moveTo(ox, oy); c.lineTo(s.x, s.y); c.stroke(); c.globalAlpha = (1 - sa / .16) * .85; c.strokeStyle = p[3]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ox, oy); c.lineTo(s.x, s.y); c.stroke(); c.restore(); }
   if (f.drag && f.drag.size) for (const m of f.group) { const rate = f.drag.get(m); if (!rate || rate < 12) continue; const my = center(m), dx = cx - m.x, sgn = Math.sign(dx) || 1;
    c.save(); c.globalAlpha = .16; c.strokeStyle = p[1]; c.lineWidth = m.w * .34; c.beginPath(); c.moveTo(m.x, my); c.lineTo(m.x + dx * .13, my + (cy - my) * .13); c.stroke(); c.globalAlpha = .30; c.strokeStyle = p[2]; c.lineWidth = 1.4; c.beginPath(); c.moveTo(m.x, my); c.lineTo(m.x + dx * .2, my + (cy - my) * .2); c.stroke(); c.restore();
    cloud(c, m.x - sgn * m.w * .42, m.y - 3, 9 + rate * .04, k, .30, age * 2); } }
  // STAR FEEDING
  if (on(B.feeding) && !colOn) { for (let j = 0; j < feedArr.length; j++) { const arr = feedArr[j], fly = .17, st = arr - fly; if (age < st || age > arr + .03) continue; const pr = ease((age - st) / fly), sx = cx + (j % 2 ? 1 : -1) * f.range * (0.85 + 0.3 * rnd(j, 502)), sy = cy - f.height * (0.2 + 0.5 * rnd(j, 503)), xx = mix(sx, cx, pr * pr), yy = mix(sy, cy, pr * pr), pq = Math.max(0, pr - .12), px = mix(sx, cx, pq * pq), py = mix(sy, cy, pq * pq);
    c.save(); c.strokeStyle = p[2]; c.globalAlpha = .5 * pr; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(xx, yy); c.stroke(); c.strokeStyle = p[3]; c.globalAlpha = .95; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, py); c.lineTo(xx, yy); c.stroke(); const gg = c.createRadialGradient(xx, yy, 0, xx, yy, 7); gg.addColorStop(0, p[3]); gg.addColorStop(1, p[3] + '00'); c.globalAlpha = 1; c.fillStyle = gg; c.fillRect(xx - 7, yy - 7, 14, 14); c.restore(); }
   let fl = 0; for (const a of feedArr) { const d = age - a; if (d > 0 && d < .3) { fl = Math.max(fl, Math.exp(-d * 9)); c.save(); c.globalAlpha = Math.exp(-d * 9) * .5; c.strokeStyle = p[2]; c.lineWidth = 1.6; c.beginPath(); c.arc(cx, cy, R * (1 + d * 2.6), 0, TAU); c.stroke(); c.restore(); } }
   if (fl > 0) { c.save(); const gg = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3); gg.addColorStop(0, p[3] + 'dd'); gg.addColorStop(1, p[3] + '00'); c.globalAlpha = fl * .8; c.fillStyle = gg; c.fillRect(cx - R * 1.3, cy - R * 1.3, R * 2.6, R * 2.6); c.restore(); } }
  // INFLOW ABSORPTIONS
  if (f.inflow && !colOn) for (const o of f.inflow) { const d = age - (o.t0 + o.dur); if (d < 0 || d >= .3) continue; const s = (1 - d / .3) * (o.kind === 'a' ? 1 : .42), fr = 10 + o.size * 1.7;
   c.save(); c.globalAlpha = s * .5; c.strokeStyle = p[2]; c.lineWidth = 1.4; c.beginPath(); c.arc(cx, cy, Math.max(1.5, R * (0.35 + d * 1.6) * (o.kind === 'a' ? 1 : .6)), 0, TAU); c.stroke(); const gg = c.createRadialGradient(cx, cy, 0, cx, cy, fr); gg.addColorStop(0, p[3]); gg.addColorStop(1, p[3] + '00'); c.globalAlpha = s; c.fillStyle = gg; c.fillRect(cx - fr, cy - fr, fr * 2, fr * 2); c.restore(); }
  // COLLAPSE
  if (colOn) { const ct = age - B.collapse.t0, fa = flashAge;
   if (fa < 0) { const dp = unit(ct / .12); orbit(14 + tier * 5, R * 1.8, dp * .92, .85, 7, 1); drawDisk(1, 1 - .72 * dp, 1, age * 1.7);
    for (let j = 0; j < 20; j++) { const a = j * 2.39996 - age * 7, rr = R * 1.9 * (1 - dp * .9) * (.7 + .3 * rnd(j, 77)), xx = cx + Math.cos(a) * rr, yy = cy + Math.sin(a) * rr * .6; c.save(); c.globalAlpha = .6; c.fillStyle = p[2]; c.fillRect(xx, yy, 1.6, 1.6); c.restore(); } }
   else { const Rb = 150 + tier * 68; eruption(c, cx, cy, fa, Rb, k, p, 42, .65);
    for (let j = 0; j < 3 + tier * 2; j++) { const a = j * 2.39996, d = Rb * (.55 + .48 * rnd(j, 55)), z = fa - .075 - j * .048; eruption(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * .68, z, Rb * (.27 + .10 * rnd(j, 56)), k, p, j + 13, .36); }
    for (let j = 0; j < 2 + tier; j++) pressure(c, cx, cy, fa - j * .082, f.range * (.72 + j * .10), p, .74, j, .52);
    pressure(c, cx, f.gy, fa, f.range * .9, p, .55, 9, .6);
    for (let j = 0; j < 5; j++) { const cut = {x: cx + (j - 2) * f.range * .30, y: f.gy - 2, a: (j - 2) * .05, r: f.range * .17, w: 5, bend: 1.4, twist: .2, seed: 211 + j * 13, dynamic: false}; fracture(c, cut, ease((fa - .02 - j * .03) / .10), k, p, .65 * Math.max(0, 1 - fa / .7)); }
    if (fa < .22) { const q = 1 - fa / .22; c.save(); const gg = c.createRadialGradient(cx, cy, 0, cx, cy, R * 2.3); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.4, p[3] + 'bb'); gg.addColorStop(1, p[3] + '00'); c.globalAlpha = q * .95; c.fillStyle = gg; c.fillRect(cx - R * 2.3, cy - R * 2.3, R * 4.6, R * 4.6); c.restore(); }
    sparks(c, cx, cy, fa, p, k, 42, 2.2, .6); } }
  // AFTERMATH
  if (aftOn) { for (let i = 0; i < 46; i++) { const o = rnd(i, 601), a = unit((o - aftP) / .18); if (a <= 0) continue; const ang = rnd(i, 602) * TAU, rr = R * (0.3 + 1.2 * rnd(i, 603)), xx = cx + Math.cos(ang) * rr, yy = cy + Math.sin(ang) * rr * .62, tw = .5 + .5 * Math.sin(age * 8 + i * 1.7); c.save(); c.globalAlpha = a * (.25 + .55 * tw); c.fillStyle = i % 4 ? p[3] : p[2]; const ss = 1 + rnd(i, 604) * 1.6; c.fillRect(xx, yy, ss, ss); c.restore(); }
   const rr2 = R * .16 * (1 - aftP); if (rr2 > 1) { c.save(); const gg = c.createRadialGradient(cx, cy, 0, cx, cy, rr2 * 3); gg.addColorStop(0, p[3]); gg.addColorStop(1, p[3] + '00'); c.globalAlpha = .5 * (1 - aftP); c.fillStyle = gg; c.fillRect(cx - rr2 * 3, cy - rr2 * 3, rr2 * 6, rr2 * 6); c.restore(); } }
  // embers from the collapse flash, falling with gravity to the cast ground
  if (flashAge > 0) for (let i = 0; i < 22; i++) { const t = flashAge, xx = cx + (rnd(i, 701) - .5) * R * 2.2 + Math.sin(i * 3.1 + t * 1.3) * 8, yy = cy + (rnd(i, 702) - .5) * 30 + (rnd(i, 703) * 36 - 10) * t + 150 * t * t; if (yy > f.gy + 2) continue; const a = Math.max(0, 1 - t / 1.5) * (.4 + .5 * rnd(i, 704)); if (a <= 0) continue; c.save(); c.globalAlpha = a; c.fillStyle = i % 3 ? p[4] : p[2]; c.fillRect(xx, yy, 1.8, 1.8); c.restore(); }
  for (const hit of f.impacts) { const a = g.time - hit.time; if (a >= 0 && a < .22) sparks(c, hit.x, hit.y, a, p, k, hit.i + Math.round(hit.x), 1, .22); }
 }

 function paint(c, art) { ART = art || {};
  for (const f of effects) { const a = g.time - f.start; if (a < 0 || a >= f.life) continue; c.save(); c.globalCompositeOperation = 'source-over'; drawUL(c, f, a); c.restore(); }
  // Void Mark sigils: a small violet 4-point star above marked mobs — drawn
  // here so it outlives the effect; fades in its last second.
  for (const m of g.enemies) { if (!(m.voidMarkUntil > g.time)) continue; const rem = m.voidMarkUntil - g.time, al = (rem < 1 ? rem : 1) * (.55 + .30 * Math.sin(g.time * 5 + m.id * 1.7)), x = m.x, y = m.y - m.w - 13 + Math.sin(g.time * 2.2 + m.id) * 2;
   c.save(); c.translate(x, y); c.globalAlpha = Math.max(0, al); c.fillStyle = '#b69bff'; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(1.6, -1.6, 7, 0); c.quadraticCurveTo(1.6, 1.6, 0, 7); c.quadraticCurveTo(-1.6, 1.6, -7, 0); c.quadraticCurveTo(-1.6, -1.6, 0, -7); c.closePath(); c.fill(); c.fillStyle = '#2a1650'; c.beginPath(); c.arc(0, 0, 1.7, 0, TAU); c.fill(); c.globalAlpha = Math.max(0, al) * .3; c.strokeStyle = '#b69bff'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 7); c.lineTo(0, 12); c.stroke(); c.restore(); } }
 function paintWeapon(c, art) { const f = effects.at(-1); if (!f || !art?.cast) return; const a = g.time - f.start, p = g.player; if (a < 0 || a >= f.t.lock || p.action || p.motion || g.twinFang.active) return;
  const q = unit(a / f.t.lock), ang = -1.5 + .65 * Math.sin(q * Math.PI), reach = 18 + 21 * Math.sin(Math.PI * q);
  c.save(); c.translate(p.x + p.dir * (18 + reach * Math.cos(ang)), p.y - 32 + reach * Math.sin(ang)); c.scale(p.dir, 1); c.rotate(ang - Math.atan2(-131, 175)); const scale = 39 / Math.hypot(175, 131); c.scale(scale, scale); c.drawImage(art.cast, 224, 0, 224, 224, -12, -157, 224, 224); c.restore(); }

 return {cast, update, reset, paint, paintWeapon, name, cd: () => 40, get active() { return effects.length > 0; } /* v52.03: standard ulti cooldown 40s (was 45) */, effects};
}

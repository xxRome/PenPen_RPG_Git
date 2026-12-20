// Shared realistic-trail kit (TK) — built ONCE, shared by X Void Reaver's
// return debris and B Void Starfall's falling objects (Jerome 2026-12-20:
// port the MT1 trail system to MT2 as a shared system, not a fork).
// Sprite-ghost streaks from a sampled position history (speed-gated),
// material shedding into a capped pool (dust for stone/rock/boulder,
// heat-staged embers + occasional heat-smoke for asteroids, melting ice
// crystals for comets), and the generated comet-tail texture drawn in 3
// flickering layers along the velocity vector.
// Source objects are {x, h, vx, vh, sz, kind, rot, hist, histT, shed, shedN}
// with h = height above the ground line and vh up-positive; painters take
// proj (x,h)->[lx,ly] into the caller's local frame. kind indices match
// XDEB: 0 stone, 1 rock, 2 boulder, 3 asteroid, 5 comet.
// The comet-tail sprite is the caller's art (art['sf-tail'], the pack's
// xdeb-comettail.webp) injected via setTail — the preview embedded it as a
// data URI; the repo loads it as a file like every other asset.
let TAIL = null;
export function setTail(img) { if (img && img.complete && img.naturalWidth) TAIL = img; }
const tn = (i, k) => { const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return n - Math.floor(n); };
// Baked soft sprites for the trails: multi-blob radial puffs (textured dust /
// heat-smoke, never hard-edged circles), heat-staged ember motes, ice sparkle.
function puffSpr(blobs, N = 64) { const can = document.createElement('canvas'); can.width = can.height = N; const c = can.getContext('2d');
  for (const b of blobs) { const gr = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]); gr.addColorStop(0, b[3]); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, N, N); } return can; }
function emberSpr(core, mid) { const can = document.createElement('canvas'); can.width = can.height = 24; const c = can.getContext('2d'); const gr = c.createRadialGradient(12, 12, 0, 12, 12, 12); gr.addColorStop(0, core); gr.addColorStop(.35, mid); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 24, 24); return can; }
function iceSpr() { const can = document.createElement('canvas'); can.width = can.height = 20; const c = can.getContext('2d'); c.translate(10, 10); const gr = c.createRadialGradient(0, 0, 0, 0, 0, 5); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(160,210,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 5, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(210,235,255,.85)'; c.beginPath(); c.moveTo(0, -9.5); c.lineTo(1.6, -1.6); c.lineTo(9.5, 0); c.lineTo(1.6, 1.6); c.lineTo(0, 9.5); c.lineTo(-1.6, 1.6); c.lineTo(-9.5, 0); c.lineTo(-1.6, -1.6); c.closePath(); c.fill(); return can; }
// Baked lazily on first paint — the module must stay importable headless
// (the node test harness has no document).
let SPR = null;
function sprites() { if (SPR) return SPR; return SPR = {
  DUST: [puffSpr([[32, 32, 30, 'rgba(168,190,224,.55)'], [22, 26, 17, 'rgba(120,145,190,.40)'], [42, 38, 15, 'rgba(90,110,155,.35)'], [30, 44, 13, 'rgba(200,220,250,.30)']]),
         puffSpr([[32, 32, 30, 'rgba(140,160,200,.50)'], [24, 36, 16, 'rgba(95,115,160,.40)'], [42, 26, 14, 'rgba(180,200,235,.32)']])],
  SMOKE: puffSpr([[32, 32, 31, 'rgba(52,62,92,.50)'], [23, 28, 18, 'rgba(30,36,58,.45)'], [43, 38, 16, 'rgba(80,95,135,.30)']]),
  EMBER: [emberSpr('rgba(255,246,214,1)', 'rgba(255,201,60,.55)'), emberSpr('rgba(255,210,62,.95)', 'rgba(255,138,60,.45)'), emberSpr('rgba(255,122,60,.80)', 'rgba(150,30,12,.35)')],
  ICE: iceSpr() }; }
const CAP = 240; // shed-pool cap per cast (callers may pass a lower cap)
// Material shedding by kind: dust for stone/rock/boulder, embers (+ occasional
// heat-smoke) for asteroids, ice crystals for comets. Spawn velocity inherits
// a fraction of the source's.
function spawnFx(pool, d, time) { const k = (d.shedN = (d.shedN || 0) + 1), n = (i, s) => tn(k * 3 + i, s), kind = d.kind;
  const bx = d.x + (n(1, 881) - .5) * d.sz * .5, bh = Math.max(1, d.h + (n(2, 882) - .5) * d.sz * .4);
  if (kind === 3) { if (n(4, 884) < .82) pool.push({k: 1, x: bx, h: bh, vx: d.vx * .3 + (n(5, 885) - .5) * 60, vh: d.vh * .3 + (n(6, 886) - .5) * 50, t0: time, life: .45 + n(7, 887) * .35, sz: 2.5 + n(8, 888) * 3, seed: n(3, 883)});
   else pool.push({k: 2, x: bx, h: bh, vx: d.vx * .15, vh: d.vh * .15 + 8, t0: time, life: .7 + n(7, 887) * .4, sz: 7 + n(8, 888) * 6, seed: n(3, 883)}); }
  else if (kind === 5) pool.push({k: 3, x: bx, h: bh, vx: d.vx * .28 + (n(5, 885) - .5) * 36, vh: d.vh * .28 + (n(6, 886) - .5) * 30, t0: time, life: .5 + n(7, 887) * .35, sz: 2.2 + n(8, 888) * 2.6, seed: n(3, 883), rot: n(9, 889) * 6.28, vr: (n(10, 890) - .5) * 7});
  else pool.push({k: 0, x: bx, h: bh, vx: d.vx * .22 + (n(5, 885) - .5) * 24, vh: d.vh * .22 + (n(6, 886) - .5) * 18, t0: time, life: .55 + n(7, 887) * .4, sz: (4.5 + n(8, 888) * 6) * Math.min(1.6, Math.max(.6, d.sz / 16)), seed: n(3, 883)}); }
const inten = spd => Math.min(1, Math.max(0, (spd - 70) / 480));
// Sample position/rotation history (spawns start empty, so a fresh object
// never streaks across a discontinuity). MT1 cadence/depth: 16ms / 8
// (~128ms of path); faster contexts pass a tighter cadence and deeper buffer.
function sample(d, time, cad = .016, depth = 8) { if (d.histT < 0 || time - d.histT >= cad) { d.hist.push({x: d.x, h: d.h, rot: d.rot}); if (d.hist.length > depth) d.hist.shift(); d.histT = time; } }
// Speed-scaled shedding: rate = intensity x kind rate (dust 22/s, embers 18/s,
// ice 20/s) x rateMul. Returns the intensity I (0 = no streak, no shedding).
function shed(pool, d, dt, time, cap, rateMul = 1) { const I = inten(Math.hypot(d.vx, d.vh));
  if (I > 0) { d.shed += I * (d.kind === 3 ? 18 : d.kind === 5 ? 20 : 22) * rateMul * dt; while (d.shed >= 1) { d.shed -= 1; if (pool.length < cap) spawnFx(pool, d, time); } }
  return I; }
// Integrate the shed pool one step; returns the live pool (dead removed).
// Particles clamp at h=0 — nothing ever renders below the ground line.
function stepFx(pool, dt, time) { const h = dt;
  for (const q of pool) {
   if (q.k === 0) { const dr = Math.exp(-2.2 * h); q.vx *= dr; q.vh *= dr; q.vh -= 55 * h; q.vx += Math.sin(time * 3.1 + q.seed * 40) * 16 * h; }
   else if (q.k === 1) { q.vh -= 300 * h; const dr = Math.exp(-.8 * h); q.vx *= dr; q.vh *= dr; }
   else if (q.k === 2) { const dr = Math.exp(-1.6 * h); q.vx *= dr; q.vh *= dr; q.vh += 26 * h; }
   else { const dr = Math.exp(-2.8 * h); q.vx *= dr; q.vh *= dr; q.vh -= 90 * h; q.rot += q.vr * h; }
   q.x += q.vx * h; q.h += q.vh * h; if (q.h < 0) { q.h = 0; q.vh = Math.abs(q.vh) * .3; q.vx *= .7; } }
  return pool.filter(q => time - q.t0 < q.life); }
// Paint the shed pool (callers draw it BEHIND the bodies): soft dust motes,
// heat-smoke wisps, heat-staged embers, ice crystals.
function paintFx(c, pool, now, proj) { const {DUST, SMOKE, EMBER, ICE} = sprites(); for (const q of pool) { const qa = now - q.t0; if (qa < 0 || qa > q.life) continue; const qf = qa / q.life, pp = proj(q.x, q.h), qx = pp[0], qy = pp[1];
   if (q.k === 0) { const s = q.sz * (1 + 1.1 * qf); c.save(); c.globalAlpha = .23 * (1 - qf); c.drawImage(DUST[q.seed > .5 ? 1 : 0], qx - s / 2, qy - s / 2, s, s); c.restore(); }
   else if (q.k === 2) { const s = q.sz * (1 + 1.8 * qf); c.save(); c.globalAlpha = .13 * (1 - qf); c.drawImage(SMOKE, qx - s / 2, qy - s / 2, s, s); c.restore(); }
   else if (q.k === 1) { const s = q.sz * (1 - .3 * qf); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .9 * (1 - qf * .6); c.drawImage(EMBER[qf < .35 ? 0 : qf < .7 ? 1 : 2], qx - s / 2, qy - s / 2, s, s); c.restore(); }
   else { const s = q.sz * (1 - .65 * qf); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (.55 + .45 * Math.sin(now * 20 + q.seed * 50)) * (1 - qf); c.translate(qx, qy); c.rotate(q.rot); c.drawImage(ICE, -s / 2, -s / 2, s, s); c.restore(); } } }
// Sprite-ghost motion streak: afterimages of the object's OWN sprite along its
// sampled history (decreasing alpha/scale, sampled rotation) — textured blur,
// speed-gated so a slow object carries no streak. Count grows with speed
// (1 + I*(maxG-1), capped by history). baseW = the object's drawn width.
function ghosts(c, d, spr, proj, I, alphaScale, baseW, maxG = 5) { if (I <= .02 || !spr || !d.hist || d.hist.length < 2) return;
  const grat = spr.height / Math.max(1, spr.width), nG = Math.min(d.hist.length - 1, Math.round(1 + I * (maxG - 1)));
  for (let j = d.hist.length - 2; j >= d.hist.length - 1 - nG; j--) { const hp = d.hist[j], back = d.hist.length - 1 - j, gf = 1 - back / (nG + 1), gw = baseW * (1 - .07 * back), pp = proj(hp.x, hp.h);
   c.save(); c.translate(pp[0], pp[1]); c.rotate(hp.rot); c.globalAlpha = .36 * I * gf * gf * alphaScale; c.drawImage(spr, -gw / 2, -gw * grat / 2, gw, gw * grat); c.restore(); } }
// Textured comet tail: the generated TAIL sprite (dense head at the object,
// filaments trailing) in 3 additive layers at slight angle offsets with
// flicker. Caller translates to the head position first; ang = direction of
// motion in the caller's local frame; the tail streams opposite it.
function cometTail(c, ang, TL, TW, I, al, now, seedW, seedF) { if (!TAIL || !TAIL.complete || !TAIL.naturalWidth) return;
  const wob = Math.sin(now * 11 + seedW) * .055 * (.4 + I), flick = .85 + .15 * Math.sin(now * 23 + seedF);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const lay of [[1, .50, 0], [.82, .30, -1.4], [1.08, .22, .6]]) { c.save(); c.rotate(ang + wob * lay[2]); c.globalAlpha = lay[1] * I * al * flick; const LL = TL * lay[0]; c.drawImage(TAIL, -LL, -TW * lay[0] / 2, LL, TW * lay[0]); c.restore(); }
  c.restore(); }
export const TK = {CAP, spawnFx, sample, shed, stepFx, paintFx, ghosts, cometTail, inten};

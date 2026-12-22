// v38.27 (Pengu Glacier Brawler pack): the preview's physics-water systems,
// ported from pengu_glacier_preview_techniques.html — spring patches
// (spatch), the X spring-chain surface (same patch, driven), verlet
// droplets (wdrop), the shared paintWaterBody composite with faked
// caustics, patchily-drying wet decals, droplet ripple rings and one
// shared wind per cast. Physics is VISUAL ONLY: hit tests always read the
// kits' logical geometry, never the water. No canvas is created at module
// level (the caustic tile bakes lazily on first paint, browser only).
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const hash1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));
export const SPATCH_DX = 12, SURF_DX = 14;
function newPatch(x0, x1, gy, dx = SPATCH_DX) {
  const n = Math.max(8, Math.ceil((x1 - x0) / dx) + 1), xs = [], rg = [];
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1); xs.push(x); rg.push(.86 + .28 * hash1(x * .731)); }
  return {x0, x1, gy, xs, rg, y: new Array(n).fill(0), v: new Array(n).fill(0), drives: null, damp: 2.9, acc: 0, birth: 0, max: 2.4, surf: false};
}
export function patchMaxY(p) { let m = 0; for (const y of p.y) m = Math.max(m, Math.abs(y)); return m; }
export function patchMaxV(p) { let m = 0; for (const v of p.v) m = Math.max(m, Math.abs(v)); return m; }
export function poke(p, x, power, sigma) {
  for (let i = 0; i < p.xs.length; i++) {
    const d = p.xs[i] - x, g = gauss(d, sigma), g2 = gauss(d, sigma * .42);
    p.v[i] += -power * 6.2 * g * p.rg[i] - power * 2.4 * g2 * (hash1(i * 3.7 + x) * 2 - 1);
  }
}
export function pokeServo(p, x, power, sigma, targetH) {
  let bi = 0, bd = 1e9;
  for (let i = 0; i < p.xs.length; i++) { const d = Math.abs(p.xs[i] - x); if (d < bd) { bd = d; bi = i; } }
  const f = clamp(1 - p.y[bi] / Math.max(1, targetH), .10, 1);
  poke(p, x, power * f, sigma);
}
function stepPatch(p, dt) {
  p.acc = Math.min(p.acc + dt, .025);
  const h = 1 / 120;
  while (p.acc >= h) {
    p.acc -= h;
    const {xs, y, v, rg} = p, n = xs.length, a = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const l = y[Math.max(0, i - 1)], r = y[Math.min(n - 1, i + 1)];
      a[i] += 110 * (l + r - 2 * y[i]) - 26 * y[i];
    }
    if (p.drives) for (const d of p.drives) {
      for (let i = 0; i < n; i++) {
        let dx = xs[i] - d.x;
        if (d.asym) dx *= dx * (d.f || 1) > 0 ? d.asym[0] : d.asym[1];
        const g = gauss(dx, d.sigma);
        if (g < .003) continue;
        a[i] += 42 * g * (d.h * rg[i] - y[i]) - 7 * g * v[i] + (d.rough ? (hash1(i * 91.7 + performance.now() * .001) - .5) * d.rough * g : 0);
      }
    }
    const dk = Math.exp(-p.damp * h), dkT = Math.exp(-p.damp * 1.6 * h);
    for (let i = 0; i < n; i++) { v[i] = (v[i] + a[i] * h) * (y[i] < 0 ? dkT : dk); y[i] += v[i] * h; }
  }
}
// --- lazy caustic tile (browser only; never at module top level) ---
let causticCv = null, causticTried = false;
function causticTile() {
  if (causticCv || causticTried) return causticCv;
  causticTried = true;
  if (typeof document === 'undefined') return null;
  try {
    const S = 192, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const c = cv.getContext('2d'), img = c.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let v = 0, px = x / S * Math.PI * 2, py = y / S * Math.PI * 2;
      for (let k = 1; k <= 4; k++) {
        v += Math.sin(px * k + Math.sin(py * (k + 1) + v * 1.7) * 1.3) * .25;
        const t = px; px = py + v * .6; py = t;
      }
      v = Math.pow(clamp(.5 + v, 0, 1), 2.2);
      const o = (y * S + x) * 4;
      img.data[o] = 210; img.data[o + 1] = 240; img.data[o + 2] = 255; img.data[o + 3] = Math.round(v * 255);
    }
    c.putImageData(img, 0, 0); causticCv = cv;
  } catch { causticCv = null; }
  return causticCv;
}
const ready = img => !!img && (img.naturalWidth > 0 || img.width > 0);
export function createWater(art) {
  const W = {
    patches: [], drops: [], ripples: [], wet: [], wind: 0, windSeq: 0, time: 0,
    windSet() { W.wind = (hash1(++W.windSeq * 7.131) - .5) * 110; },
    newPatch(x0, x1, gy, max = 2.4, dx) { const p = newPatch(x0, x1, gy, dx); p.max = max; p.birth = W.time; W.patches.push(p); return p; },
    removePatch(p) { const i = W.patches.indexOf(p); if (i >= 0) W.patches.splice(i, 1); },
    spawnDrop(x, y, gy, vx, vy, size, max) {
      if (W.drops.length > 440) W.drops.shift();
      W.drops.push({x, y, gy, vx, vy, size, life: 0, max: max ?? (.52 + hash1(x * 1.3 + y) * .26), seed: hash1(x * 3.1 + y * 7.7), bounced: false});
    },
    spawnRipple(x, y, size) {
      if (W.ripples.length >= 40) return;
      if (W.ripples.some(r => r.life < .18 && Math.abs(r.x - x) < 26 && Math.abs(r.y - y) < 4)) return;
      W.ripples.push({x, y, size, life: 0, maxR: 30 + size * 6, max: .54});
    },
    addWet(x0, x1, y) {
      const m = W.wet.find(w => Math.abs(w.y - y) < 3 && Math.max(x0, w.x0) - Math.min(x1, w.x1) < 34);
      if (m) { m.x0 = Math.min(m.x0, x0); m.x1 = Math.max(m.x1, x1); return; }
      if (W.wet.length >= 26) W.wet.shift();
      W.wet.push({x0, x1, y, born: W.time, dry: 2.5 + hash1(x0 * .37 + x1) * 1.5});
    },
    step(dt) {
      W.time += dt;
      for (let i = W.patches.length - 1; i >= 0; i--) {
        const p = W.patches[i];
        stepPatch(p, dt * (p.surf && !p.drives ? 1 : 1));
        if (patchMaxY(p) > 26 && hash1(W.time * 60 + i) < .12) {
          const j = 1 + Math.floor(hash1(W.time * 131 + i * 7) * (p.xs.length - 2));
          if (p.y[j] > 20) W.spawnDrop(p.xs[j], p.gy - p.y[j], p.gy, (hash1(j + W.time) - .5) * 60, -60 - hash1(j) * 80, 1.6 + hash1(j * 3) * 1.6);
        }
        const age = W.time - p.birth;
        if ((age > .3 && patchMaxY(p) < 2.5 && patchMaxV(p) < 16) || age > p.max) W.patches.splice(i, 1);
      }
      for (let i = W.drops.length - 1; i >= 0; i--) {
        const d = W.drops[i];
        d.life += dt; d.vy += 1250 * dt; d.vx += W.wind * dt;
        d.x += d.vx * dt; d.y += d.vy * dt;
        const floor = d.gy - 2;
        if (d.y >= floor) {
          if (Math.abs(d.vy) > 110 && !d.bounced) { d.y = floor; d.vy *= -.32; d.vx *= .55; d.bounced = true; }
          else {
            for (const p of W.patches) if (Math.abs(p.gy - d.gy) < 3 && d.x >= p.x0 && d.x <= p.x1 && patchMaxY(p) > 4) { poke(p, d.x, 2.0, 18); W.spawnRipple(d.x, d.gy, d.size); break; }
            W.drops.splice(i, 1); continue;
          }
        }
        if (d.life > d.max) W.drops.splice(i, 1);
      }
      for (let i = W.ripples.length - 1; i >= 0; i--) { W.ripples[i].life += dt; if (W.ripples[i].life > W.ripples[i].max) W.ripples.splice(i, 1); }
      for (let i = W.wet.length - 1; i >= 0; i--) if (W.time - W.wet[i].born > W.wet[i].dry) W.wet.splice(i, 1);
    },
    // paintWaterBody: gradient stops + world-anchored wakeTex supertile +
    // caustics + depth shade + ragged crest foam band, clipped to the
    // spring polygon. pts are the patch's live points.
    paintBody(ctx, p, alpha, stops, time) {
      const {xs, y, gy} = p, n = xs.length;
      let minX = 1e9, maxX = -1e9, maxY = 0;
      for (let i = 0; i < n; i++) { minX = Math.min(minX, xs[i]); maxX = Math.max(maxX, xs[i]); maxY = Math.max(maxY, y[i]); }
      if (maxX - minX < 4) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xs[0], gy + 2);
      for (let i = 0; i < n; i++) ctx.lineTo(xs[i], gy + 2 - Math.max(y[i], -8));
      ctx.lineTo(xs[n - 1], gy + 2); ctx.closePath(); ctx.clip();
      const top = gy - Math.max(maxY, 4);
      const gr = ctx.createLinearGradient(0, top, 0, gy + 2);
      for (const [o, col] of stops) gr.addColorStop(o, col);
      ctx.globalAlpha = alpha * .5; ctx.fillStyle = gr; ctx.fillRect(minX, top, maxX - minX, gy + 2 - top);
      const tex = art.wakeTex;
      if (ready(tex)) {
        ctx.globalAlpha = alpha * .58;
        const TW = 1120, TH = 280, y0 = gy + 2 - TH;
        for (let tx = Math.floor(minX / TW) * TW; tx < maxX; tx += TW) {
          ctx.drawImage(tex, 0, 0, tex.naturalWidth || tex.width, tex.naturalHeight || tex.height, tx, y0, TW / 2, TH);
          ctx.save(); ctx.translate(tx + TW, y0); ctx.scale(-1, 1); ctx.drawImage(tex, 0, 0, tex.naturalWidth || tex.width, tex.naturalHeight || tex.height, 0, 0, TW / 2, TH); ctx.restore();
        }
        const ct = causticTile();
        if (ct && maxX - minX >= 90) {
          const depthF = clamp((maxX - minX) / 170, .10, 1), ca = alpha * (1.05 - .80 * depthF);
          ctx.globalCompositeOperation = 'screen';
          for (const [cell, a, dx, dy] of [[210, .13, time * 6, time * 1.6], [131, .10, -time * 9.5, -time * 2.6]]) {
            if (cell === 131 && maxX - minX >= 380) continue;
            ctx.globalAlpha = ca * a * 3;
            for (let tx = Math.floor((minX - dx) / cell) * cell + dx % cell; tx < maxX; tx += cell)
              for (let ty = top; ty < gy - (gy - top) * .45; ty += cell) ctx.drawImage(ct, tx, ty, cell, cell);
          }
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      // depth shade + crest foam band
      const depthF = clamp((maxX - minX) / 170, .10, 1);
      ctx.globalAlpha = alpha * .40 * depthF; ctx.fillStyle = 'rgb(13,64,126)';
      ctx.fillRect(minX, gy - Math.min(maxY, 170) * .4, maxX - minX, Math.min(maxY, 170) * .4 + 2);
      if (maxY > 4) {
        const bd = clamp(maxY * .24, 5, 32);
        ctx.globalAlpha = alpha * .82; ctx.fillStyle = 'rgba(235,248,255,.9)';
        ctx.beginPath();
        for (let i = 0; i < n; i++) { const rag = .45 + .75 * hash1(xs[i] * .61); const yy = gy + 2 - Math.max(y[i], -8); i ? ctx.lineTo(xs[i], yy + bd * rag) : ctx.moveTo(xs[i], yy + bd * rag); }
        for (let i = n - 1; i >= 0; i--) ctx.lineTo(xs[i], gy + 2 - Math.max(y[i], -8));
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // rim
      ctx.save(); ctx.globalAlpha = alpha * .85; ctx.strokeStyle = 'rgba(228,247,255,.9)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const yy = gy + 2 - Math.max(y[i], -8); i ? ctx.lineTo(xs[i], yy) : ctx.moveTo(xs[i], yy); }
      ctx.stroke(); ctx.restore();
    },
    drawPatch(ctx, p, alpha = .95, stops) {
      W.paintBody(ctx, p, alpha, stops || [[0, 'rgba(168,216,255,.88)'], [.45, 'rgba(79,148,219,.92)'], [1, 'rgba(23,74,143,.96)']], W.time);
    },
    drawDrops(ctx) {
      const img = art.dropTex; if (!ready(img)) return;
      for (const d of W.drops) {
        const sp = Math.hypot(d.vx, d.vy), st = clamp(sp / 400, 0, 1), w = d.size * 3.2 * (0.72 + d.seed * .55), h = w * 2.2 * (1 + st * 1.1);
        ctx.save(); ctx.globalAlpha = .9 * clamp(1 - d.life / d.max * .3, 0, 1);
        ctx.translate(d.x, d.y); ctx.rotate(Math.atan2(d.vy, d.vx) + Math.PI / 2);
        ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
        if (d.life > d.max * .8 && d.size >= 1.8 && ready(art.mistTex)) {
          ctx.save(); ctx.globalAlpha = .25; const mw = w * 3;
          ctx.drawImage(art.mistTex, d.x - mw / 2, d.y - mw / 2, mw, mw); ctx.restore();
        }
      }
    },
    drawRipples(ctx) {
      for (const r of W.ripples) {
        const k = r.life / r.max, rad = 3 + (r.maxR - 3) * (1 - (1 - k) ** 3);
        ctx.save(); ctx.globalAlpha = .55 * (1 - rad / r.maxR); ctx.strokeStyle = 'rgb(235,248,255)'; ctx.lineWidth = 1.7 - 1.1 * k;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * .30, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    },
    drawWet(ctx) {
      for (const w of W.wet) {
        const p = (W.time - w.born) / w.dry, stage = Math.min(5, Math.floor(p * 5.99));
        ctx.save(); ctx.globalAlpha = .85 * (1 - p * .35);
        ctx.fillStyle = 'rgba(16,42,74,.55)';
        const seg = 32;
        for (let x = w.x0; x < w.x1; x += seg) {
          const hsh = hash1(Math.floor(x / seg) * 7.3 + w.y);
          if (hsh < stage * .14) continue; // patchy erosion: segments vanish per stage
          ctx.fillRect(x, w.y - 2, Math.min(seg, w.x1 - x), 10);
        }
        ctx.globalAlpha *= .8; ctx.fillStyle = 'rgba(220,242,255,.5)'; ctx.fillRect(w.x0, w.y - 2, w.x1 - w.x0, 2);
        ctx.restore();
      }
    },
    clear() { W.patches = []; W.drops = []; W.ripples = []; W.wet = []; },
    get count() { return W.patches.length + W.drops.length; }
  };
  return W;
}

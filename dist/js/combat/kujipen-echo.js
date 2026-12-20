// Kuji Double echo slashes (v37.9, pack batch 5): while A (Kuji Double) is
// active, every Z/X/V hit also spawns a delayed violet echo-slash at the hit
// point, appearing 90ms after the hit and living .2s. Visual only — the echo
// % itself stays inside the damage multiplier (parked #4: no separate echo
// strike instances). The list lives on the game object; the renderer paints
// it in the id2 FX layer and prunes as it draws.
export function pushEcho(g, x, y, dir) {
 if (g.s.id !== 2 || !(g.s.boosts?.[0] > 0)) return;
 const list = g.kujiEchoFx ?? (g.kujiEchoFx = []);
 list.push({x, y, dir, t: g.time});
 if (list.length > 40) list.splice(0, list.length - 40);
}
export function paintEchoes(c, g) {
 const ef = g.kujiEchoFx; if (!ef || !ef.length) return;
 for (let i = ef.length - 1; i >= 0; i--) { const f = ef[i], age = g.time - f.t;
  if (age > .3) { ef.splice(i, 1); continue; }
  if (age < .09) continue; const q = (age - .09) / .2;
  c.save(); c.translate(f.x, f.y); c.scale(f.dir, 1); c.globalAlpha = (1 - q) * .85;
  c.strokeStyle = '#2b1a4d'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -12); c.lineTo(14, 10); c.stroke();
  c.strokeStyle = '#b69bff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -12); c.lineTo(14, 10); c.moveTo(-10, 12); c.lineTo(12, -10); c.stroke(); c.restore(); }
}

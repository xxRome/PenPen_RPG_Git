import { obstructed } from './projectiles.js';

// Sweep the body against solid obstacles. One-way ledges remain permeable.
export function sweep(g, dx, dy = 0) {
  const p = g.player;
  dx = Math.min(g.zone.length - 52, Math.max(36, p.x + dx)) - p.x;
  const blocked = u => [-8, -32, -60].some(y => obstructed(g.map, p.x, p.y + y, dx * u, dy * u));
  let u = 1;
  if (blocked(1)) {
    let lo = 0,
      hi = 1;
    for (let j = 0; j < 14; j++) {
      const mid = (lo + hi) / 2;
      if (blocked(mid)) hi = mid;else lo = mid;
    }
    u = lo;
  }
  return {
    x: p.x + dx * u,
    y: p.y + dy * u,
    blocked: u < 1
  };
}
export function land(g, x, y) {
  Object.assign(g.player, {
    x,
    y,
    vy: 0,
    grounded: true,
    jumps: 2,
    airMove: false
  });
  g.s.x = Math.round(x);
  g.s.y = y;
}
export function scene(c, v, draw) {
  const scale = Math.max(v.width / 1348, v.height / 758);
  c.save();
  c.translate(v.left + (v.width - 1348 * scale) / 2, v.top + (v.height - 758 * scale) / 2);
  c.scale(scale, scale);
  draw();
  c.restore();
}

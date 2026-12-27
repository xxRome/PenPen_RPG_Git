// v37.39 — Ah Pen aiming/feel port (preview rounds 24-28, xxRome approved
// 2026-12-21): (1) §1 trapezoid + rear box + FIRST-CONTACT for Z/V
// (boss-priority superseded), (2) movement exemption — locomotion and
// the C dash run on real time during hit-stop, (3) left-facing banana
// flip-Y, (4) X cloud column lowered 25% with the hitbox top on the
// cloud underside.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Adventure} from '../dist/js/core/game.js';

const SRC = readFileSync(new URL('../dist/js/combat/ahpen-skills.js', import.meta.url), 'utf8');

function arena(level, dir = 1, mobs = [{dx: 300}]) {
  const g = new Adventure(null, () => {}, () => .99);
  g.ensureLevel(level);
  g.select(0);
  // Skill-numbers rework: casts are measured at max Skill Lv for the
  // level (SP preset, as in the other kit suites); at Skill Lv 1 the
  // reworked entry-level % rounds to 0 damage and hit geometry cannot
  // be observed through HP. The Lv1 trapezoid case still cannot reach
  // 1 damage even maxed — flagged in the rework report.
  g.s.sharedBuild.learned = {0: level, 1: level, 2: level, 5: level, 6: level};
  g.s.mp = 1e9;
  Object.assign(g.player, {x: 1600, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0});
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []};
  const proto = g.enemies[0];
  g.enemies = mobs.map((m, i) => ({...proto, x: 1600 + (m.dx || 0), y: m.y || 0, hp: 1e12, max: 1e12, boss: !!m.boss, id: 100 + i}));
  g.patrol = () => {};
  return g;
}
const step = (g, seconds, input = {}) => { for (let i = 0; i < Math.round(seconds * 120); i++) g.step(1 / 120, input); };

test('Z rear box: point-blank rear hits at both facings; far-behind and platform-row-behind excluded', () => {
  for (const dir of [1, -1]) {
    const g = arena(20, dir, [{dx: -60 * dir}]); // centre ~106px behind the muzzle: inside the rear box
    g.attack();
    step(g, .6);
    assert.ok(g.enemies[0].hp < 1e12, `dir ${dir}: rear-box mob hit by Z`);
    const g2 = arena(20, dir, [{dx: -320 * dir}]); // far behind: outside the rear box (no 180-degree leakage)
    g2.attack();
    step(g2, .6);
    assert.equal(g2.enemies[0].hp, 1e12, `dir ${dir}: far-behind mob untouched`);
    const g3 = arena(20, dir, [{dx: -60 * dir, y: -156}]); // platform row above, behind: rear band excludes it
    g3.attack();
    step(g3, .6);
    assert.equal(g3.enemies[0].hp, 1e12, `dir ${dir}: platform-row rear mob untouched`);
  }
});

test('Z trapezoid: far-edge vertical exclusion at tier I', () => {
  // Muzzle at (player + 46, -52); at dx 254 the half-height is ~57.6px.
  const inside = arena(1, 1, [{dx: 300, y: -60}]); // centre dy -34.5: inside
  inside.attack();
  step(inside, .6);
  assert.ok(inside.enemies[0].hp < 1e12, 'mob inside the trapezoid is hit');
  const outside = arena(1, 1, [{dx: 300, y: -160}]); // centre dy ~ -134: above the far edge
  outside.attack();
  step(outside, .6);
  assert.equal(outside.enemies[0].hp, 1e12, 'mob above the trapezoid far edge is not hit');
});

test('V rear box: stream fires backward and hits a rear mob (low tier)', () => {
  const g = arena(20, 1, [{dx: -60}]);
  g.special(1);
  step(g, .5, {barrage: true});
  g.kit.release();
  assert.ok(g.enemies[0].hp < 1e12, 'rear mob absorbed stream shots');
});

test('movement: run + C dash integrate on real dt even when the world dt is scaled (realDt split)', () => {
  // Was the hit-stop movement-exemption test. v50.40 removed hit-stop
  // game-wide, so no slowdown ever occurs in play; this now guards the
  // realDt locomotion split itself (combo grace and the run timer also
  // read the real clock) by driving step() with a scaled world dt.
  // Run: world dt scaled to x0.07, real dt full — the player still runs
  // at full speed while the world crawls.
  const g = arena(150, 1, []);
  g.realDt = 1 / 120;
  const x0 = g.player.x;
  for (let i = 0; i < 120; i++) g.step((1 / 120) * .07, {right: true});
  const ran = g.player.x - x0;
  assert.ok(ran > 200, `player ran ${ran.toFixed(0)}px in 1 real second at scaled world dt (full speed ~240)`);
  // Dash at tier VII: exactly 720px, timed on the real clock.
  const g2 = arena(150, 1, []);
  g2.realDt = 1 / 120;
  const dx0 = g2.player.x;
  g2.mobility({right: true});
  let steps = 0;
  while (!g2.kit.gliding && steps < 40) { g2.step((1 / 120) * .07, {}); steps++; }
  while (g2.kit.gliding && steps < 300) { g2.step((1 / 120) * .07, {}); steps++; }
  const travelled = Math.abs(g2.player.x - dx0);
  assert.ok(Math.abs(travelled - 720) <= 6, `dash travelled ${travelled.toFixed(1)}px at scaled world dt (spec 720)`);
});

test('X cloud: U anchor is the round-26 lowered column; the rain starts at the underside', () => {
  const g = arena(20, 1, [{dx: 300}]); // tier III: (330 + 1.25*14) * .75 = 260.6
  g.kit.cast(0);
  const f = g.kit.effects.find(e => e.i === 1);
  assert.ok(Math.abs(f.cloud.U - (-(330 + 1.25 * 14) * .75)) < .01, `cloud U ${f.cloud.U}`);
  const g2 = arena(20, 1, [{dx: 300, y: -312}, {dx: 380}]); // one mob on the 2nd platform row (body above U), one on the ground
  g2.kit.cast(0);
  step(g2, 3.5);
  assert.equal(g2.enemies[0].hp, 1e12, 'mob above the cloud underside is never struck — strikes fall from U down');
  assert.ok(g2.enemies[1].hp < 1e12, 'ground mob struck by the zone rain');
});

test('left-facing flip-Y lives in the shared banana painter, gated to heading projectiles', () => {
  assert.ok(SRC.includes('if (glow && Math.cos(a) < 0) ctx.scale(1, -1);'), 'flip-Y after rotate for leftward heading bananas');
});

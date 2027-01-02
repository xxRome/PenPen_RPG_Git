// v58.08 (xxRome, via Edit game mechanics and features chat) — Ah Pen V
// (BananaPewPewPew) targeting rework: V adopts Ah Nine's V trapezoid
// GEOMETRY (her v56.33 vTrap/inVTrap model) — full widths from the
// numbers file (trapNear/trapFar at 100%: 330->578 .. 400->700), stage
// lengths = her ladder x 0.75 (570/570/600/630/660/690), ONE range
// driving eligibility, aim and shot travel. Two of her rules are NOT
// ported (xxRome's rulings): rear coverage stays Ah Pen's flat 112 at
// every tier (the old Tier VII extension to 224 is superseded; her
// -53.1 rule is not adopted) and aim/hit stays CLOSEST-FIRST (her
// boss-first selection is not adopted; boss priority stays removed).
//
// Behaviour is probed through the real Adventure sim (the v37.39 arena
// recipe). Two isolation measures, both learned the hard way:
//  - arena mobs ROAM toward the player after ~0.35s, so every case
//    re-pins its mobs to their placed x/y after each step;
//  - B (Wash Hehe) AUTO-CASTS on the barrage pulse at level unlock
//    alone (v58.02) and its washer vacuums + ticks any nearby mob, so
//    MP is starved to 0 right after the channel is paid — V's channel
//    pays once at start, so this isolates V completely.
// Geometry conventions (controller trapHit): origin = muzzle
// (player + dir*46, -52); tier VII portal muzzle (player + dir*158,
// -72). Mob hit centre c = (m.x, hitY - m.w*.51); with y=0, w=74:
// c.y = -37.74, so a placed dy (centre vs muzzle height) maps to
// m.y = dy - 14.26 at non-VII tiers. Forward half width at dx from the
// muzzle: near/2 + min(dx, range) * (far/2 - near/2) / range; forward
// gate dx <= range + w/2. Rear: dx >= -(112 + w/2) = -149, |dy| <= 48.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Adventure} from '../dist/js/core/game.js';
import {nativeSpell} from '../dist/js/progression/progression.js';
import {SKILLS} from '../dist/js/skill-numbers/ahpen.js';

function arena(level, dir = 1, mobs = []) {
  const g = new Adventure(null, () => {}, () => .99);
  g.ensureLevel(level);
  g.select(0);
  g.s.sharedBuild.learned = {0: level, 1: level, 5: level, 6: level};
  g.s.mp = 1e9;
  Object.assign(g.player, {x: 1600, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0});
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []};
  const proto = g.enemies[0];
  g.enemies = mobs.map((m, i) => ({...proto, x: 1600 + (m.dx || 0), y: m.y || 0, w: 74, hp: 1e12, max: 1e12, boss: !!m.boss, id: 100 + i}));
  g.patrol = () => {};
  return g;
}
function pinStep(g, seconds, input = {}) {
  const homes = g.enemies.map(m => ({x: m.x, y: m.y}));
  for (let i = 0; i < Math.round(seconds * 120); i++) {
    g.step(1 / 120, input);
    g.s.mp = 0;
    g.enemies.forEach((m, j) => { if (m.hp > 0) { m.x = homes[j].x; m.y = homes[j].y; } });
  }
}
function vDamage(level, dir, mob, secs = 1.2) {
  const g = arena(level, dir, [mob]);
  g.special(1);
  g.s.mp = 0; // channel already paid; starve B for the whole hold
  pinStep(g, secs, {barrage: true});
  g.kit.release();
  pinStep(g, .6, {}); // settle: let shots already in flight land
  return 1e12 - g.enemies[0].hp;
}
// dx = mob centre distance from the muzzle along the facing; dy = the
// trapHit dy (centre vs muzzle height).
const M = (dx, dy = 0) => ({dx: 46 + dx, y: dy - 14.26});
const Mm = (dx, dy = 0) => ({dx: -(46 + dx), y: dy - 14.26});

test('numbers: V trapNear/trapFar are Ah Nine\u2019s widths; stage ranges are her lengths x 0.75', () => {
  assert.deepEqual(SKILLS['1'].trapNear, [330, 330, 348, 365, 383, 400]);
  assert.deepEqual(SKILLS['1'].trapFar, [578, 578, 609, 639, 670, 700]);
  assert.deepEqual(SKILLS['1'].stages.map(r => r.range), [570, 570, 600, 630, 660, 690]);
  assert.deepEqual(SKILLS['1'].stages.map(r => r.rawRange), [570, 570, 600, 630, 660, 690]);
});

test('spell ladder: nativeSpell V range follows the x0.75 ladder by stage row', () => {
  for (const [lv, want, rank] of [[20, 570, 1], [50, 600, 2], [80, 630, 3], [100, 660, 4], [150, 690, 5]]) {
    const g = arena(lv);
    const sp = nativeSpell(g.s, 1);
    assert.equal(sp.range, want, `Lv${lv} range`);
    assert.equal(sp.rank, rank, `Lv${lv} rank`);
  }
});

test('Lv20 trapezoid edges (row 1: range 570, near half 165, far half 289)', () => {
  // near edge: dx=20 -> half = 165 + 20*124/570 = 169.4
  assert.ok(vDamage(20, 1, M(20, 160)) > 0, 'near inside dy=160');
  assert.equal(vDamage(20, 1, M(20, 180)), 0, 'near outside dy=180');
  // mid: dx=285 -> half = 227
  assert.ok(vDamage(20, 1, M(285, 220)) > 0, 'mid inside dy=220');
  assert.equal(vDamage(20, 1, M(285, 240)), 0, 'mid outside dy=240');
  // far edge: dx=570 -> half = 289
  assert.ok(vDamage(20, 1, M(570, 280)) > 0, 'far inside dy=280');
  assert.equal(vDamage(20, 1, M(570, 300)), 0, 'far outside dy=300');
  // range gate: dx <= 570 + 37 = 607
  assert.ok(vDamage(20, 1, M(600, 0)) > 0, 'range inside dx=600');
  assert.equal(vDamage(20, 1, M(620, 0)), 0, 'range outside dx=620');
  // mirrored facing
  assert.ok(vDamage(20, -1, Mm(570, 280)) > 0, 'far inside dy=280 dir=-1');
  assert.equal(vDamage(20, -1, Mm(570, 300)), 0, 'far outside dy=300 dir=-1');
});

test('rear box is flat 112 at every tier (Lv20 boundary + the +-48 band)', () => {
  assert.ok(vDamage(20, 1, M(-140, 0)) > 0, 'rear inside dx=-140');
  assert.equal(vDamage(20, 1, M(-160, 0)), 0, 'rear outside dx=-160');
  assert.equal(vDamage(20, 1, M(-100, 60)), 0, 'rear band outside dy=60');
  assert.ok(vDamage(20, 1, M(-100, 40)) > 0, 'rear band inside dy=40');
});

test('tier VII: rear is 112, NOT the superseded 224 (portal origin +158/-72)', () => {
  const v7 = (dxCentreFromPortal, mY) => {
    const g = arena(150, 1, [{dx: 158 + dxCentreFromPortal, y: mY}]);
    g.special(1);
    g.s.mp = 0;
    pinStep(g, 1.2, {barrage: true});
    g.kit.release();
    pinStep(g, .6, {});
    return 1e12 - g.enemies[0].hp;
  };
  // ground mob: dy = -37.74 + 72 = 34.26, inside the +-48 band.
  assert.equal(v7(-200, 0), 0, 'dx=-200 from the portal origin is outside the flat-112 rear (the old 224 box reached it)');
  assert.ok(v7(-100, 0) > 0, 'dx=-100 still inside the rear box');
  // forward far edge: dx=690 -> half 350; dy=340 -> m.y = 305.74
  assert.ok(v7(690, 305.74) > 0, 'VII far inside dy=340');
  assert.equal(v7(690, 330.74), 0, 'VII far outside dy=365');
});

test('aim stays closest-first: boss behind is NOT preferred; per-shot re-aim after the kill', () => {
  const g = arena(20, 1, [M(200, 0), {...M(400, 0), boss: true}]);
  g.special(1);
  g.s.mp = 0;
  pinStep(g, .6, {barrage: true});
  const [a, b] = g.enemies;
  assert.ok(a.hp < 1e12, 'nearest mob paid first');
  assert.equal(b.hp, 1e12, 'boss behind untouched — no boss priority, first-contact delivery');
  a.hp = 0; // near mob dies -> the next shots must re-aim to the boss
  pinStep(g, .6, {barrage: true});
  g.kit.release();
  assert.ok(b.hp < 1e12, 'boss paid after the re-aim');
});

test('delivery honesty: a lone mob takes identical damage near and far, both facings', () => {
  const near = vDamage(20, 1, M(120, 0), 3);
  const far = vDamage(20, 1, M(540, 0), 3);
  const nearL = vDamage(20, -1, Mm(120, 0), 3);
  assert.ok(near > 0, 'near mob paid');
  assert.equal(far, near, 'far mob paid exactly the same total');
  assert.equal(nearL, near, 'left-facing pays exactly the same total');
});

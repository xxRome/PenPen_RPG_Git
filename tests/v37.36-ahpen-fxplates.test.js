// v37.36 — blocker decisions #2 + #6 (xxRome, 2026-12-21):
// #6: the five remaining fx plates (fx-streak / fx-headglow / fx-mote /
// fx-wind / fx-decal) shipped in v37.10 and were loaded but never drawn.
// They are now wired per the preview's usage: streak ribbons + head glow
// on projectile bananas, mote bursts on buff casts, a wind streak on the
// C dash, and dust decals from X ground strikes.
// #2: the D finale shock ring anchor now puts the ring CENTRE on the
// ground (preview measurement: ring centre at .37 of sprite height),
// instead of floating ~.109*s above it under the old box-centre anchor.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Adventure} from '../dist/js/core/game.js';

const SRC = readFileSync(new URL('../dist/js/combat/ahpen-skills.js', import.meta.url), 'utf8');

function arena(level, dir = 1, mobs = [{dx: 300}]) {
  const g = new Adventure(null, () => {}, () => .99);
  g.ensureLevel(level);
  g.select(0);
  g.s.mp = 1e9;
  Object.assign(g.player, {x: 1600, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0});
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []};
  const proto = g.enemies[0];
  g.enemies = mobs.map((m, i) => ({...proto, x: 1600 + (m.dx || 0), y: m.y || 0, hp: 1e12, max: 1e12, boss: !!m.boss, id: 100 + i}));
  g.patrol = () => {};
  return g;
}
const step = (g, seconds, input = {}) => { for (let i = 0; i < Math.round(seconds * 120); i++) g.step(1 / 120, input); };

test('#6 buff casts spawn fx-mote particles (A and S)', () => {
  for (const slot of [3, 4]) { // spell slots: 3 = A Kuji Help, 4 = S Sovereign's Quiver
    const g = arena(150);
    assert.equal(g.kit.cast(slot), true);
    const motes = g.kit.particles.filter(q => q.kind === 3);
    assert.equal(motes.length, 8, `slot ${slot}: 8 motes (preview castA burst)`);
    assert.ok(motes.every(q => q.life === .5 && q.sz === 3 && q.g === -40), 'mote spec: life .5, size 3, grav -40 (rising)');
  }
});

test('#6 C dash pushes one fx-wind streak with the preview spec', () => {
  const g = arena(150);
  assert.equal(g.kit.cast(7), true); // spell slot 7 = C Gale Recoil
  assert.equal(g.kit.winds.length, 1);
  const w = g.kit.winds[0];
  assert.equal(w.life, .8);
  assert.equal(w.len, 70);
  step(g, 1);
  assert.equal(g.kit.winds.length, 0, 'wind swept after its .8s life');
});

test('#6 X ground strikes leave fx-decal dust decals', () => {
  const g = arena(20, 1, []); // no mobs: every rain column is a ground strike
  assert.equal(g.kit.cast(0), true); // spell slot 0 = X BananaRain (MT1)
  step(g, 3);
  assert.ok(g.kit.dustDecals.length >= 1, 'ground strikes left dust decals');
  assert.ok(g.kit.dustDecals.every(d => d.r === 26 && d.life === 6), 'decal spec: r26, 6s life (preview)');
  step(g, 6.5);
  assert.equal(g.kit.dustDecals.length, 0, 'decals swept at end of life (no residue)');
});

test('#6 painters are wired: headglow, streak ribbon, mote, wind, decal', () => {
  assert.ok(SRC.includes("SPR['fx-headglow']"), 'headglow drawn');
  assert.ok(SRC.includes('drawStreakRibbon'), 'streak ribbon painter exists');
  assert.ok(SRC.includes("SPR['fx-streak']"), 'streak texture drawn');
  assert.ok(SRC.includes("SPR['fx-mote']"), 'mote sprite drawn');
  assert.ok(SRC.includes("SPR['fx-wind']"), 'wind sprite drawn');
  assert.ok(SRC.includes("SPR['fx-decal']"), 'decal sprite drawn');
});

test('#2 D shock ring anchor puts the ring centre on the ground', () => {
  assert.ok(SRC.includes('gy + 3 + s * .109'), 'ring translate uses the measured .37 ring-centre correction');
  assert.ok(!SRC.includes('gy - 6'), 'old floating box-centre anchor gone');
});

test('#8 D cast lock is the ulti-band 3.25s cast (v52.04 — the barrage length; the v52.03 1.50s flat standard is superseded for D)', () => {
  const g = arena(150);
  assert.equal(g.kit.cast(5), true); // spell slot 5 = D Bedroom Barrage
  assert.ok(Math.abs(g.player.attack - 3.25) < 1e-6, `player recovery after D = ${g.player.attack}, expected 3.25`);
  step(g, .3);
  assert.equal(g.kit.cast(6), false, 'Z still locked at .3s');
  step(g, 3.0);
  assert.equal(g.kit.cast(6), true, 'Z free at 3.3s (lock was the band 3.25s)');
});

// v38.02 — live training dummy at the Hougang Village training grounds
// (replaces the offline benchmark sim): configure duration (5-60s) and
// type (normal/boss) -> 5s countdown -> static unlimited-HP dummy spawns
// at the chosen placement (v41.05: ground by default, platform optional)
// -> damage captured for the window -> total damage reported.
// No XP/loot/save changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Adventure} from '../dist/js/core/game.js';
import {stages, home, coast} from '../dist/js/world/network.js';
import {blankStop} from '../dist/js/world/journey.js';
import {trainingSettings, trainingPanel} from '../dist/js/world/home.js';
import {dice} from '../dist/js/core/data.js';

function homeGame(level = 50) {
  const base = new Adventure(null, () => {}, dice(123));
  const s = structuredClone(base.s);
  Object.assign(s, blankStop(), {stage: home, level, x: 2950, stops: {[coast]: blankStop()}});
  const g = new Adventure(s, () => {}, dice(42));
  Object.assign(g.player, {x: 2950, y: 0, grounded: true, immune: 1e6, attack: 0});
  g.s.mp = 5000;
  return g;
}
const step = (g, seconds, input = {}) => { for (let i = 0; i < Math.round(seconds * 120); i++) g.step(1 / 120, input); };
const STATS = {crit: 0, critDamage: 150, bossFactor: 1};

test('settings + panel: duration/type/placement only, spawn button, no sim controls left', () => {
  // v41.08: settings gained placement:'ground' in v41.05 (ground dummy added,
  // position selectable in the panel) — assert the new intended default.
  assert.deepEqual(trainingSettings(), {duration: 30, type: 'normal', placement: 'ground'});
  const html = trainingPanel(null, trainingSettings(), null, null);
  assert.ok(html.includes('data-training="duration"') && html.includes('min="5" max="60"'));
  assert.ok(html.includes('data-training="placement"'));
  assert.ok(html.includes('data-training="type"') && html.includes('data-do="trainingSpawn"'));
  assert.ok(!html.includes('trainingRun') && !html.includes('Reference mob level'));
});

test('flow: 5s countdown, dummy spawns on the ground (default placement), static + unlimited HP', () => {
  const g = homeGame();
  assert.equal(g.startTrainingDummy({duration: 5, boss: false}), true);
  step(g, 4.5);
  assert.ok(!g.enemies.some(m => m.dummy), 'no dummy during the countdown');
  step(g, 1);
  const d = g.enemies.find(m => m.dummy);
  assert.ok(d, 'dummy spawned after the countdown');
  assert.equal(typeof d.id, 'number', 'dummy id must be numeric — kits do arithmetic on m.id (v38.05)');
  // v50.36: the dummy spawns at the Training Grounds node, which the
  // home respacing moved 2950 -> 3219.
  // v50.41: home layout v2 spread the storefronts — Training 3219 -> 3190.
  assert.equal(d.x, 3190);
  // v41.08: default placement is 'ground' since v41.05 (was the platform
  // above the grounds, base -164, before the placement setting existed).
  assert.equal(d.base, 0, 'on the ground at the training grounds (default placement)');
  assert.equal(d.boss, false);
  g.strike(d, 100000, 0, 1, false, STATS);
  step(g, 1);
  assert.equal(d.x, 3190); assert.equal(d.base, 0); // static even after taking a hit (x: v50.41 storefront spread)
  assert.ok(d.hp > 1e199, 'unlimited HP');
});

test('capture: only window damage counts; result reports the total; dummy removed after', () => {
  const g = homeGame();
  g.startTrainingDummy({duration: 5, boss: false});
  step(g, 5.2);
  const d = g.enemies.find(m => m.dummy);
  g.strike(d, 1000, 0, 1, false, STATS);
  g.strike(d, 2500, 0, 1, false, STATS);
  step(g, 5.2);
  assert.equal(g.trainingDummy, null);
  assert.ok(!g.enemies.some(m => m.dummy), 'dummy removed when the window ends');
  assert.equal(g.trainingResult.damage, 3500);
  assert.equal(g.trainingResult.seconds, 5);
  assert.equal(g.trainingResult.dps, 700);
  assert.equal(g.trainingResult.boss, false);
});

test('boss dummy: boss flag set, save boss tracker untouched, duration clamped to 5..60', () => {
  const g = homeGame();
  g.startTrainingDummy({duration: 999, boss: true});
  assert.equal(g.trainingDummy.duration, 60);
  g.endTrainingDummy(false);
  g.startTrainingDummy({duration: 1, boss: true});
  assert.equal(g.trainingDummy.duration, 5);
  step(g, 5.2);
  const d = g.enemies.find(m => m.dummy);
  assert.ok(d && d.boss && d.w > 100);
  const bossHPBefore = g.s.bossHP;
  g.strike(d, 5000, 0, 1, false, STATS);
  assert.equal(g.s.bossHP, bossHPBefore, 'boss dummy never writes the save boss HP');
  step(g, 5.2);
  assert.equal(g.trainingResult.boss, true);
  assert.ok(g.trainingResult.damage >= 5000);
});

test('starting outside the home zone is refused', () => {
  const base = new Adventure(null, () => {}, dice(123));
  const s = structuredClone(base.s);
  Object.assign(s, blankStop(), {stage: coast, level: 50, stops: {[home]: blankStop()}});
  const other = new Adventure(s, () => {}, dice(7));
  assert.equal(other.startTrainingDummy({duration: 10}), false);
  assert.equal(other.trainingDummy, null);
});

// SKILL NUMBERS — AHNINE (class id 9). The ONE place Ah Nine's skill numbers
// live, per the standing rule (xxRome, 2026-12-22): a future skill's
// numbers go in its class's numbers file, nowhere else. Ah Nine's file sits
// inside her class pack (dist/js/classes/ah-nine/) and is re-exported into
// dist/js/skill-numbers/index.js as SKILL_NUMBERS[9] — one registry line.
//
// Balance frame (rebalance framework, xxRome 2026-12-28):
//   Damage per line = Base Damage x (Base % + (Skill Lv - 1) x Rate %)
//   Rate % = 2% of Base % per SP (Base 100 -> 102 -> 104 ...).
//   Z total ~100% per press (final combo press x1.25).
//   X (MT1) per-cast total ~2.5-3x a basic press, V (ST) ~5x,
//   B (MT2) ~4.4x, D (Ulti) ~15 s of basic DPS (~3300% total).
// Timings are the v52 standard, flat per slot: Z .45/0, X .60/.20,
// V .80/.25, B 1.00/.35 + 4s CD, A/S .40/.10 + 30s CD, D 1.50/.50 + 40s
// CD, C .8s CD. Animations read delay/tick/range from these rows.
// Stage rows follow the shared ladder: stage 0 is the locked preview row
// (damaging slots), then one row per rank from stagesBySlot.
export const CLASS_ID = 9
export const CLASS_NAME = 'Ah Nine'

const row = (stage, level, o) => ({stage, level, rawLines: o.lines ?? null, rawRange: o.range ?? null,
  rawTargets: o.targets ?? null, rawCooldown: o.cooldown ?? 0, rawDelayFrac: 0, rawTickFrac: 0, ...o})
const dmg = (stage, level, o) => row(stage, level, {delayFrac: 0, tickFrac: 0, ...o})

export const SKILLS = {
  // X — MT1: Blade of Discipline. Orbiting daggers swarm forward in a cone.
  '0': {key: 'X', slot: 0, name: 'Blade of Discipline', type: 'MT1', unlock: 10, base: 50, rate: 1, mp: 7,
    stages: [
      dmg(0, 1,   {lines: 6, targets: 5, range: 560, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(1, 10,  {lines: 6, targets: 5, range: 560, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(2, 20,  {lines: 6, targets: 6, range: 590, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(3, 50,  {lines: 7, targets: 6, range: 620, baseInterval: .6, recovery: .6, delay: .2, tick: .06, cooldown: 0, mp: 7}),
      dmg(4, 80,  {lines: 7, targets: 7, range: 650, baseInterval: .6, recovery: .6, delay: .2, tick: .06, cooldown: 0, mp: 7}),
      dmg(5, 100, {lines: 8, targets: 7, range: 680, baseInterval: .6, recovery: .6, delay: .2, tick: .05, cooldown: 0, mp: 7}),
      dmg(6, 150, {lines: 8, targets: 8, range: 710, baseInterval: .6, recovery: .6, delay: .2, tick: .05, cooldown: 0, mp: 7}),
    ]},
  // V — ST: Railgun. Piercing rail beam, boss-priority single-target focus.
  '1': {key: 'V', slot: 1, name: 'Railgun', type: 'ST', unlock: 20, base: 100, rate: 2, mp: 9,
    stages: [
      dmg(0, 1,   {lines: 5, targets: 1, range: 760, baseInterval: .8, recovery: .8, delay: .25, tick: .09, cooldown: 0, mp: 9}),
      dmg(1, 20,  {lines: 5, targets: 1, range: 760, baseInterval: .8, recovery: .8, delay: .25, tick: .09, cooldown: 0, mp: 9}),
      dmg(2, 50,  {lines: 5, targets: 1, range: 800, baseInterval: .8, recovery: .8, delay: .25, tick: .09, cooldown: 0, mp: 9}),
      dmg(3, 80,  {lines: 6, targets: 1, range: 840, baseInterval: .8, recovery: .8, delay: .25, tick: .08, cooldown: 0, mp: 9}),
      dmg(4, 100, {lines: 6, targets: 1, range: 880, baseInterval: .8, recovery: .8, delay: .25, tick: .08, cooldown: 0, mp: 9}),
      dmg(5, 150, {lines: 7, targets: 1, range: 920, baseInterval: .8, recovery: .8, delay: .25, tick: .07, cooldown: 0, mp: 9}),
    ]},
  // B — MT2: Gravity Flux. Faked physics (scripted lift/hold/slam, the
  // Pinkypen-X method): non-boss mobs up to `targets` are lifted, held,
  // then slammed ground-exact where they were picked up. ALL lines land
  // on the slam — none while floating. Bosses are never lifted.
  '2': {key: 'B', slot: 2, name: 'Gravity Flux', type: 'MT2', unlock: 20, base: 110, rate: 2.2, mp: 14,
    liftHeight: [0, 120, 140, 165, 190, 215], holdSeconds: .45,
    stages: [
      dmg(0, 1,   {lines: 4, targets: 6,  range: 430, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(1, 20,  {lines: 4, targets: 6,  range: 430, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(2, 50,  {lines: 4, targets: 7,  range: 470, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(3, 80,  {lines: 4, targets: 8,  range: 510, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(4, 100, {lines: 5, targets: 9,  range: 550, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(5, 150, {lines: 5, targets: 10, range: 590, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
    ]},
  // A — Buff 1 (damage): Phase Amplification. Flat +% damage buff; the
  // value/duration ladder is the techniques buff row (power 25 + 3/rung),
  // this module carries the cast clock + cooldown standard.
  '3': {key: 'A', slot: 3, name: 'Phase Amplification', type: 'Buff', unlock: 20, mp: 15,
    buff: {stat: 'power', base: 25, step: 3},
    stages: [
      row(0, 1,   {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 25, duration: 12}),
      row(1, 20,  {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 25, duration: 12}),
      row(2, 50,  {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 28, duration: 14}),
      row(3, 80,  {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 31, duration: 16}),
      row(4, 100, {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 31, duration: 16}),
      row(5, 150, {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 31, duration: 16}),
    ]},
  // S — Buff 2 (utility): Psychic Satellite. An orbiting satellite follows
  // Ah Nine for `duration`; every `zapInterval` it strikes the nearest mob in
  // `range` for this module's per-line % (Base/Rate formula, 1 line).
  '4': {key: 'S', slot: 4, name: 'Psychic Satellite', type: 'Buff', unlock: 30, base: 45, rate: .9, mp: 18,
    zapInterval: 1.1,
    stages: [
      dmg(0, 1,   {lines: 1, targets: 1, range: 520, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 16}),
      dmg(1, 30,  {lines: 1, targets: 1, range: 520, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 16}),
      dmg(2, 50,  {lines: 1, targets: 1, range: 545, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 18}),
      dmg(3, 80,  {lines: 1, targets: 1, range: 570, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 20}),
      dmg(4, 100, {lines: 1, targets: 1, range: 595, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 22}),
      dmg(5, 150, {lines: 1, targets: 1, range: 620, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 24}),
    ]},
  // D — Ulti: Satellite Crash. Centred on the player at cast (ulti rule:
  // exactly horizontally centred, player at 30% from bottom of the
  // backdrop); the satellite falls and lands INSIDE the hitbox on the
  // cast platform. `width` is the full hitbox width.
  '5': {key: 'D', slot: 5, name: 'Satellite Crash', type: 'AOE', unlock: 60, base: 300, rate: 6, mp: 32,
    stages: [
      dmg(0, 1,   {lines: 11, targets: 12, range: 480, width: 960,  baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(1, 60,  {lines: 11, targets: 12, range: 480, width: 960,  baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(2, 100, {lines: 12, targets: 15, range: 540, width: 1080, baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .10, cooldown: 40, mp: 32}),
      dmg(3, 150, {lines: 12, targets: 18, range: 600, width: 1200, baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .09, cooldown: 40, mp: 32}),
    ]},
  // Z — Basic: Psychic Daggers. 3-step telekinetic dagger combo; the
  // final press pays x1.25 (combo standard). Steps are child modules.
  '6': {key: 'Z', slot: 6, name: 'Psychic Daggers', type: 'Basic', unlock: 1, base: 100, rate: 2, mp: 0,
    steps: [
      {step: 1, lines: 1, factor: 1},
      {step: 2, lines: 1, factor: 1},
      {step: 3, lines: 2, factor: 1.25},
    ],
    stages: [
      dmg(1, 1,   {lines: 1, targets: 1, range: 430, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(2, 10,  {lines: 1, targets: 1, range: 445, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(3, 20,  {lines: 1, targets: 2, range: 460, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(4, 50,  {lines: 1, targets: 2, range: 485, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(5, 80,  {lines: 1, targets: 3, range: 505, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(6, 100, {lines: 1, targets: 3, range: 520, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(7, 150, {lines: 1, targets: 3, range: 535, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
    ]},
  // C — Mobility: Wormhole. Forward teleport/blink, portal tear at both
  // ends. Distance follows the shared tier ladder.
  '7': {key: 'C', slot: 7, name: 'Wormhole', type: 'Mobility', unlock: 10, mp: 8,
    stages: [
      {stage: 1, level: 1,   distance: 340, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: false},
      {stage: 2, level: 10,  distance: 360, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
      {stage: 3, level: 20,  distance: 385, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
      {stage: 4, level: 50,  distance: 410, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
      {stage: 5, level: 80,  distance: 435, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
      {stage: 6, level: 100, distance: 460, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
      {stage: 7, level: 150, distance: 490, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
    ]},
}

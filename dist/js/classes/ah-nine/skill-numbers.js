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
//   v57.00: B leaves this frame — it is the universal MT2 standard now
//   (Base 200 / Rate 1.00, auto-cast, 8s CD; see the '2' module).
// Timings are the v52 standard, flat per slot: Z .45/0, X .60/.20,
// V .80/.25, B 1.00/.35 + 8s CD (v57.00), A/S .40/.10 + 30s CD, D 1.50/.50 + 40s
// CD, C .8s CD. Animations read delay/tick/range from these rows.
// Stage rows follow the shared ladder: stage 0 is the locked preview row
// (damaging slots), then one row per rank from stagesBySlot.
//
// v55.01 (xxRome, via the Ah Nine Skills chat pack): Z gains a 4th combo
// step at Tier IV (Lv50+) with the x1.25 finisher factor on the LAST
// UNLOCKED step (see the '6' module), a trapezoid aim model with the
// ZTARGETS/ZWEAPONS ladders below, and the 540-840 range row; X range row
// becomes 670-850 (envelope hitbox, controller-side); B gains the
// fieldRadius row (convergence field; centred on her since v57.00); S is renamed
// Shakebubu; D carries its 2.1s fall; C carries the Tier VII blink-chain
// config. Damage bases/rates and all cast timings are UNCHANGED.
export const CLASS_ID = 9
export const CLASS_NAME = 'Ah Nine'

const row = (stage, level, o) => ({stage, level, rawLines: o.lines ?? null, rawRange: o.range ?? null,
  rawTargets: o.targets ?? null, rawCooldown: o.cooldown ?? 0, rawDelayFrac: 0, rawTickFrac: 0, ...o})
const dmg = (stage, level, o) => row(stage, level, {delayFrac: 0, tickFrac: 0, ...o})

export const SKILLS = {
  // F — Capstone (v56.39): Falling Ouch. Universal capstone numbers
  // (NUMBERS.md): Base 300, Rate 1.50, lines/range by Mastery stage row.
  '8': {key: 'F', slot: 8, name: 'Falling Ouch', type: 'AOE', unlock: 400, base: 300, rate: 1.5, mp: 32, cooldown: 60,
    stages: [
      {stage: 1, level: 400, lines: 5, rangeH: 500, rangeV: 350, range: 500, cooldown: 60, baseInterval: 1},
      {stage: 2, level: 440, lines: 6, rangeH: 550, rangeV: 350, range: 550, cooldown: 60, baseInterval: 1},
      {stage: 3, level: 480, lines: 7, rangeH: 600, rangeV: 350, range: 600, cooldown: 60, baseInterval: 1},
      {stage: 4, level: 520, lines: 8, rangeH: 650, rangeV: 350, range: 650, cooldown: 60, baseInterval: 1},
      {stage: 5, level: 560, lines: 9, rangeH: 700, rangeV: 350, range: 700, cooldown: 60, baseInterval: 1},
    ]},
  // X — MT1: Blade of Discipline. Orbiting daggers swarm forward in a cone.
  '0': {key: 'X', slot: 0, name: 'Blade of Discipline', type: 'MT1', unlock: 10, base: 50, rate: 1, mp: 7,
    stages: [
      dmg(0, 1,   {lines: 6, targets: 5, range: 670, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(1, 10,  {lines: 6, targets: 5, range: 670, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(2, 20,  {lines: 6, targets: 6, range: 710, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(3, 50,  {lines: 7, targets: 6, range: 745, baseInterval: .6, recovery: .6, delay: .2, tick: .06, cooldown: 0, mp: 7}),
      dmg(4, 80,  {lines: 7, targets: 7, range: 780, baseInterval: .6, recovery: .6, delay: .2, tick: .06, cooldown: 0, mp: 7}),
      dmg(5, 100, {lines: 8, targets: 7, range: 815, baseInterval: .6, recovery: .6, delay: .2, tick: .05, cooldown: 0, mp: 7}),
      dmg(6, 150, {lines: 8, targets: 8, range: 850, baseInterval: .6, recovery: .6, delay: .2, tick: .05, cooldown: 0, mp: 7}),
    ]},
  // V — ST: Railgun. Piercing rail beam, boss-priority single-target focus.
  '1': {key: 'V', slot: 1, name: 'Railgun', type: 'ST', unlock: 20, base: 100, rate: 2, mp: 9,
    // v56.33 (xxRome, via Skills Edit 1): V aims on a TRAPEZOID — full
    // widths at the near edge (at Ah Nine) and the far edge (at range),
    // indexed by rank like B's fieldRadius (rank 0..5; rank 0 is the
    // locked stage-0 row). Tier VII (rank 5) is xxRome's ruled
    // 400 -> 700; lower ranks scale with the range ladder
    // (width x range/920, whole px): 760 -> 330/578, 800 -> 348/609,
    // 840 -> 365/639, 880 -> 383/670, 920 -> 400/700.
    trapNear: [330, 330, 348, 365, 383, 400],
    trapFar: [578, 578, 609, 639, 670, 700],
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
  '2': {key: 'B', slot: 2, name: 'Gravity Flux', type: 'MT2', unlock: 20, base: 200, rate: 1, mp: 14,
    liftHeight: [0, 120, 140, 165, 190, 215], holdSeconds: .45,
    // v57.00: B joins the universal MT2 standard (Base 200 / Rate 1.00,
    // lines/targets/range 5/5/450 .. 9/13/730, CD 8s, auto-cast). The
    // field radius IS the standard range row now, and the field is
    // centred on Ah Nine (was +90 ahead).
    fieldRadius: [0, 450, 520, 590, 660, 730],
    stages: [
      dmg(0, 1,   {lines: 5, targets: 5,  range: 450, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 8, mp: 14}),
      dmg(1, 20,  {lines: 5, targets: 5,  range: 450, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 8, mp: 14}),
      dmg(2, 50,  {lines: 6, targets: 7,  range: 520, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 8, mp: 14}),
      dmg(3, 80,  {lines: 7, targets: 9,  range: 590, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 8, mp: 14}),
      dmg(4, 100, {lines: 8, targets: 11, range: 660, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 8, mp: 14}),
      dmg(5, 150, {lines: 9, targets: 13, range: 730, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 8, mp: 14}),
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
  // S — Buff 2 (utility): Shakebubu (renamed from Psychic Satellite in
  // v55.01). An orbiting FAMILY follows Ah Nine for `duration`; every
  // `zapInterval` the orbiters take turns striking a mob in `range` for
  // this module's per-line % (Base/Rate formula, 1 line). Zaps prefer a
  // Psychic-Marked mob (Z hits mark for 4s — controller-side state).
  '4': {key: 'S', slot: 4, name: 'Shakebubu', type: 'Buff', unlock: 30, base: 45, rate: .9, mp: 18,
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
  '5': {key: 'D', slot: 5, name: 'Satellite Crash', type: 'AOE', unlock: 60, base: 400, rate: 2, mp: 32,
    // v55.01: the huge satellite's descent takes 2.1s (was a 1.5s fall in
    // the shipped controller); impact still pays on the impact tick only.
    // v56.41: D joins the universal ulti standard — Base 400 / Rate 2.00,
    // lines/targets 6/8, 8/12, 10/16, 12/20 by stage; the Lv80 stage row
    // is NEW (was 60 -> 100 -> 150), range/width interpolated (510/1020).
    fall: 2.1,
    stages: [
      dmg(0, 1,   {lines: 6,  targets: 8,  range: 480, width: 960,  baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(1, 60,  {lines: 6,  targets: 8,  range: 480, width: 960,  baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(2, 80,  {lines: 8,  targets: 12, range: 510, width: 1020, baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(3, 100, {lines: 10, targets: 16, range: 540, width: 1080, baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .10, cooldown: 40, mp: 32}),
      dmg(4, 150, {lines: 12, targets: 20, range: 600, width: 1200, baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .09, cooldown: 40, mp: 32}),
    ]},
  // Z — Basic: Psychic Daggers. Telekinetic weapon combo on a trapezoid
  // aim model (controller-side). v55.01: FOUR steps — step 4 (3 lines)
  // unlocks at Tier IV (Lv50); the x1.25 FINISHER factor belongs to the
  // LAST UNLOCKED step, so step 3 pays x1.25 below Tier IV and x1.0 from
  // Tier IV on (chain totals 450% over 3 presses, then 775% over 4).
  // `steps` carries base lines only; the controller resolves the
  // finisher factor from `finisherFactor` + the level, never from a
  // fixed step. Target/weapon ladders are indexed [step][tier 1..7]
  // (index 0 unused). The stage `targets` column now mirrors the step-1
  // ladder (the per-step caps live in ztargets).
  '6': {key: 'Z', slot: 6, name: 'Psychic Daggers', type: 'Basic', unlock: 1, base: 100, rate: 2, mp: 0,
    finisherFactor: 1.25, step4Level: 50,
    steps: [
      {step: 1, lines: 1},
      {step: 2, lines: 1},
      {step: 3, lines: 2},
      {step: 4, lines: 3},
    ],
    ztargets: [null,
      [0, 2, 2, 3, 3, 4, 4, 4],
      [0, 3, 4, 4, 5, 5, 6, 6],
      [0, 4, 5, 5, 6, 7, 7, 8],
      [0, 0, 0, 0, 7, 8, 9, 10]],
    zweapons: [null,
      [0, 3, 3, 3, 4, 4, 4, 4],
      [0, 4, 4, 5, 5, 6, 6, 6],
      [0, 5, 6, 6, 7, 7, 8, 8],
      [0, 0, 0, 0, 7, 8, 9, 11]],
    stages: [
      dmg(1, 1,   {lines: 1, targets: 2, range: 540, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(2, 10,  {lines: 1, targets: 2, range: 575, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(3, 20,  {lines: 1, targets: 3, range: 600, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(4, 50,  {lines: 1, targets: 3, range: 650, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(5, 80,  {lines: 1, targets: 4, range: 700, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(6, 100, {lines: 1, targets: 4, range: 750, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(7, 150, {lines: 1, targets: 4, range: 840, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
    ]},
  // C — Mobility: Wormhole. Forward teleport/blink, portal tear at both
  // ends. Distance follows the shared tier ladder.
  '7': {key: 'C', slot: 7, name: 'Wormhole', type: 'Mobility', unlock: 10, mp: 8,
    // v55.01: at Tier VII the blink becomes a chain — up to 5 presses,
    // each within a .6s window of the previous; the .8s cooldown starts
    // only when the chain ends (5th blink or window expiry). Tiers I-VI
    // keep the single blink + immediate .8s cooldown.
    chain: {steps: 5, window: .6, minTier: 7},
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

import {tierOf} from '../progression/tiers.js';
// v38.27 (Pengu Glacier Brawler pack, Skill Rework Pengu2 chat): the full
// kit's data tables, ported from pengu-implementation.md (spec wins) and
// the canonical techniques preview. Damage budgets stay in the repo's
// nativeSpell/revisedSkill pipeline; these tables carry the pack's lines,
// timings, geometry and buff ladders. Times are in seconds (preview ms/1000).
export {tierOf};
export const TS = [0, .85, .95, 1.05, 1.15, 1.25, 1.35, 1.45];
export const tsOf = level => TS[tierOf(level)]; // TS is 1-based (index 0 unused): tier VII = 1.45
export const PENGU_NAMES = ['Flipper Assault', 'Floe Rush', 'Glacial Judgment', 'Floe Breaker', 'Glacier Heart', 'Berg Stance', 'Leviathan Sovereignty', 'Pengu Slide'];
export const BODY_HALF = 125, REAR_MARGIN = 10, REAR = BODY_HALF + REAR_MARGIN; // rear line = centre - facing*135
// --- Z Flipper Assault (basic, slot 6, index 0) ---
export const Z_DUR = [1.0, 1.05, 1.35, 1.2];
export const Z_CHAIN = [0.52, 0.64, 1.01, 0.70]; // stage 4 chains at 0.84 from tier VI
export const zChainAt = (stage, tier) => stage === 3 && tier >= 6 ? 0.84 : Z_CHAIN[stage];
export const Z_LINES = (stage, tier) => stage === 0 ? (tier >= 7 ? 2 : 1) : stage === 1 ? (tier >= 4 ? 2 : 1) : stage === 2 ? 1 : (tier >= 6 ? 3 : 2);
export const Z_EXTRA_W = {trail: .6, burst: .8, shock: .5}; // extra-line proportions of the stage weight
export const Z_PUSH = [12, 20, 34, 55];
export const zCap = level => level >= 60 ? 4 : level >= 20 ? 3 : level >= 10 ? 2 : 1;
// --- X Floe Rush (MT1, slot 0, index 1) ---
export const X_DUR = [1.15, 1.2, 1.3, 1.45];
export const X_CHAIN = [0.92, 1.0, 1.08, 1.26];
export const X_LINES = [ // [stage][tier 1..7]
  [0, 2, 2, 2, 3, 3, 3],
  [0, 3, 3, 3, 3, 3, 4],
  [0, 0, 4, 4, 4, 4, 4],
  [0, 0, 0, 5, 5, 6, 6]
];
export const xLines = (stage, tier) => X_LINES[stage][tier - 1];
export const XRANGE_T = [0, 614, 614, 678, 743, 808, 872, 937];
export const XHEAD_W = [180, 210, 250, 330];
export const XCREST_H = [112, 200, 310, 400];
export const XSIGMA = [46, 60, 78, 110];
export const XDAMP = [3.4, 2.8, 2.3, 1.9];
export const XBREAK = [.55, .70, .82, .92];
export const XSPRAY = [.10, .20, .32, .45];
export const XCREST_W = [215, 265, 330, 440];
export const XCREST_HS = [.50, .75, 1.0, .88];
export const XFEED_W = [46, 60, 78, 108];
export const X_CAP = 10, X_PUSH = 85, X_WINDUP = .18;
// --- V Glacial Judgment (ST, slot 1, index 2) ---
export const V_SEQ = tier => tier >= 4 ? [0, 1, 2] : [0, 2];
export const V_DUR = [1.05, 1.15, 1.5];
export const V_LINES = (stage, tier) => stage === 0 ? 2 : stage === 1 ? (tier >= 5 ? 6 : 4) : (tier >= 6 ? 3 : 2);
export const VZONE_T = [0, 280, 280, 280, 300, 320, 340, 360];
export const V_STRIKES0 = [.33, .72];
export const vStage2Scales = tier => tier >= 6 ? [.38, .38, .76] : [.5, 1.0];
export const V_PUSH = [10, 6, 24];
// --- B Floe Breaker (MT2, slot 2, index 3) ---
export const B_DUR = 2.4, B_ANT = .35, B_LAND = .9, B_RANGE = 658, B_CAP = 14, B_PUSH = 54;
export const B_STUN = 1.3, B_STUN_EMP = 1.7, B_CD = 6, B_SWEEP_V = .76; // sweep speed px per ms
export const B_TABLE = tier => [null, null, null,
  {phases: 2, cols: 7, lines: 4, rolls: 1},
  {phases: 3, cols: 9, lines: 5, rolls: 1},
  {phases: 3, cols: 11, lines: 6, rolls: 1},
  {phases: 4, cols: 13, lines: 7, rolls: 2},
  {phases: 4, cols: 15, lines: 8, rolls: 2}][tier];
export const bFreezePhase = tier => tier >= 7 ? 0 : tier >= 6 ? 1 : tier >= 5 ? 2 : 99;
export const BFORM = [null, null, null,
  {body: 'geyser', bw: 124, bh: 232, form: 'spikes', fw: 170, fh: 155, sheet: 'sheet'},
  {body: 'geyserSlush', bw: 165, bh: 250, form: 'spikes', fw: 170, fh: 155, sheet: 'sheet'},
  {body: 'geyser', bw: 124, bh: 232, form: 'pillarCarved', fw: 120, fh: 309, sheet: 'sheetBand'},
  {body: 'geyser', bw: 124, bh: 232, form: 'spirePressure', fw: 105, fh: 313, sheet: 'sheetBand'},
  {body: 'geyser', bw: 124, bh: 232, form: 'spirePressure', fw: 105, fh: 313, sheet: 'sheetBand'}];
// --- A Glacier Heart (Buff 1, slot 3, index 4) / S Berg Stance (Buff 2, slot 4, index 5) ---
// Indexed by shared tier (1..7); rungs below the unlock tier are unused.
export const A_TABLE = [null, null, null, {pct: 29, dur: 12}, {pct: 33, dur: 13}, {pct: 37, dur: 14}, {pct: 41, dur: 15}, {pct: 45, dur: 16}];
export const S_TABLE = [null, null, null, {dr: 45, dur: 12, plates: 2}, {dr: 49, dur: 13, plates: 3}, {dr: 53, dur: 14, plates: 3}, {dr: 57, dur: 15, plates: 4}, {dr: 61, dur: 16, plates: 5}];
export const A_CAST = .7, A_CD = 24, S_CAST = .8, S_CD = 28, S_KB_MULT = .25;
export const SFORM = [null, null, null, 'berg', 'wallLashed', 'wallCarved', 'wallPressure', 'wallRampart'];
export const CRACK_SEAL = tier => tier >= 7 ? {delay: .7, dur: 1.2} : {delay: 2.6, dur: .35};
// --- D Leviathan Sovereignty (Ulti, slot 5, index 6) ---
export const D_DUR = 3.4, D_BREACH = .85, D_SLAM = 1.95, D_WAVE_SPAN = 1.2, D_SETTLE = 2.2;
export const D_RANGE = 1066, D_CAP = 22, D_PUSH = 100, D_STUN = 1.6, D_STUN_EMP = 2.1, D_CD = 45, D_SLAM_R = 210;
export const D_TABLE = tier => [null, null, null, null,
  {lines: 5, geys: 0, food: 'foodNigiri', ar: .5084, sheet: 'sheet', segW: 391, chunk: 'chunk'},
  {lines: 7, geys: 5, food: 'foodMaki', ar: .3433, sheet: 'sheetLashed', segW: 425, chunk: 'chunkCarved'},
  {lines: 9, geys: 6, food: 'foodBoat', ar: .3730, sheet: 'sheetBand', segW: 459, chunk: 'chunkCarved'},
  {lines: 12, geys: 7, food: 'foodFeast', ar: .3684, sheet: 'sheetSpirit', segW: 493, chunk: 'chunkCarved'}][tier];
export const D_RAIN_FROM = 8, D_RAIN_FALL = .38;
// --- C Pengu Slide (Mobility, slot 7, index 7) ---
export const C_TIP = .28, C_POP = .18, C_DUR_MAX = 5, C_CD = 1, C_PUSH = 115, C_STUN = .35, C_MELT = .55;
export const C_BUDGET = [0, 0, 300, 310, 320, 330, 340, 350]; // game units per activation, by tier
export const C_ICE_H = 15, C_ICE_LEAD = 210, C_ICE_FORM = .26, C_ICE_REAR = 158;

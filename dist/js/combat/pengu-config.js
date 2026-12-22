import {tierOf} from '../progression/tiers.js';
// v38.27 (Pengu Glacier Brawler pack, Skill Rework Pengu2 chat): the full
// kit's data tables, ported from pengu-implementation.md (spec wins) and
// the canonical techniques preview. Damage budgets stay in the repo's
// nativeSpell/revisedSkill pipeline; these tables carry the pack's lines,
// timings, geometry and buff ladders. Times are in seconds (preview ms/1000).
import {EXTRA} from '../skill-numbers/pengu.js';
export {tierOf};
export const TS=EXTRA.TS;
export const tsOf = level => TS[tierOf(level)]; // TS is 1-based (index 0 unused): tier VII = 1.45
export const PENGU_NAMES=EXTRA.PENGU_NAMES;
export const BODY_HALF = 125, REAR_MARGIN = 10, REAR = BODY_HALF + REAR_MARGIN; // rear line = centre - facing*135
// --- Z Flipper Assault (basic, slot 6, index 0) ---
export const Z_DUR=EXTRA.Z_DUR;
export const Z_CHAIN=EXTRA.Z_CHAIN;
export const zChainAt = (stage, tier) => stage === 3 && tier >= 6 ? 0.84 : Z_CHAIN[stage];
export const Z_LINES = (stage, tier) => stage === 0 ? (tier >= 7 ? 2 : 1) : stage === 1 ? (tier >= 4 ? 2 : 1) : stage === 2 ? 1 : (tier >= 6 ? 3 : 2);
export const Z_EXTRA_W=EXTRA.Z_EXTRA_W;
export const Z_PUSH=EXTRA.Z_PUSH;
export const zCap = level => level >= 60 ? 4 : level >= 20 ? 3 : level >= 10 ? 2 : 1;
// --- X Floe Rush (MT1, slot 0, index 1) ---
export const X_DUR=EXTRA.X_DUR;
export const X_CHAIN=EXTRA.X_CHAIN;
export const X_LINES=EXTRA.X_LINES;
export const xLines = (stage, tier) => X_LINES[stage][tier - 1];
export const XRANGE_T=EXTRA.XRANGE_T;
export const XHEAD_W=EXTRA.XHEAD_W;
export const XCREST_H=EXTRA.XCREST_H;
export const XSIGMA=EXTRA.XSIGMA;
export const XDAMP=EXTRA.XDAMP;
export const XBREAK=EXTRA.XBREAK;
export const XSPRAY=EXTRA.XSPRAY;
export const XCREST_W=EXTRA.XCREST_W;
export const XCREST_HS=EXTRA.XCREST_HS;
export const XFEED_W=EXTRA.XFEED_W;
export const X_CAP=EXTRA.X_CAP;
// --- V Glacial Judgment (ST, slot 1, index 2) ---
export const V_SEQ = tier => tier >= 4 ? [0, 1, 2] : [0, 2];
export const V_DUR=EXTRA.V_DUR;
export const V_LINES = (stage, tier) => stage === 0 ? 2 : stage === 1 ? (tier >= 5 ? 6 : 4) : (tier >= 6 ? 3 : 2);
export const VZONE_T=EXTRA.VZONE_T;
export const V_STRIKES0=EXTRA.V_STRIKES0;
export const vStage2Scales = tier => tier >= 6 ? [.38, .38, .76] : [.5, 1.0];
export const V_PUSH=EXTRA.V_PUSH;
// --- B Floe Breaker (MT2, slot 2, index 3) ---
export const B_DUR=EXTRA.B_DUR;
export const B_STUN=EXTRA.B_STUN;
export const B_TABLE=tier=>EXTRA.B_TABLE_BY_TIER[tier];
export const bFreezePhase = tier => tier >= 7 ? 0 : tier >= 6 ? 1 : tier >= 5 ? 2 : 99;
export const BFORM=EXTRA.BFORM;
// --- A Glacier Heart (Buff 1, slot 3, index 4) / S Berg Stance (Buff 2, slot 4, index 5) ---
// Indexed by shared tier (1..7); rungs below the unlock tier are unused.
export const A_TABLE=EXTRA.A_TABLE;
export const S_TABLE=EXTRA.S_TABLE;
export const A_CAST=EXTRA.A_CAST;
export const SFORM=EXTRA.SFORM;
export const CRACK_SEAL = tier => tier >= 7 ? {delay: .7, dur: 1.2} : {delay: 2.6, dur: .35};
// --- D Leviathan Sovereignty (Ulti, slot 5, index 6) ---
export const D_DUR=EXTRA.D_DUR;
export const D_RANGE=EXTRA.D_RANGE;
export const D_TABLE=tier=>EXTRA.D_TABLE_BY_TIER[tier];
export const D_RAIN_FROM=EXTRA.D_RAIN_FROM;
// --- C Pengu Slide (Mobility, slot 7, index 7) ---
export const C_TIP=EXTRA.C_TIP;
export const C_BUDGET=EXTRA.C_BUDGET;
export const C_ICE_H=EXTRA.C_ICE_H;

export const X_PUSH=EXTRA.X_PUSH;
export const X_WINDUP=EXTRA.X_WINDUP;
export const B_ANT=EXTRA.B_ANT;
export const B_LAND=EXTRA.B_LAND;
export const B_RANGE=EXTRA.B_RANGE;
export const B_CAP=EXTRA.B_CAP;
export const B_PUSH=EXTRA.B_PUSH;
export const B_STUN_EMP=EXTRA.B_STUN_EMP;
export const B_CD=EXTRA.B_CD;
export const B_SWEEP_V=EXTRA.B_SWEEP_V;
export const A_CD=EXTRA.A_CD;
export const S_CAST=EXTRA.S_CAST;
export const S_CD=EXTRA.S_CD;
export const S_KB_MULT=EXTRA.S_KB_MULT;
export const D_BREACH=EXTRA.D_BREACH;
export const D_SLAM=EXTRA.D_SLAM;
export const D_WAVE_SPAN=EXTRA.D_WAVE_SPAN;
export const D_SETTLE=EXTRA.D_SETTLE;
export const D_CAP=EXTRA.D_CAP;
export const D_PUSH=EXTRA.D_PUSH;
export const D_STUN=EXTRA.D_STUN;
export const D_STUN_EMP=EXTRA.D_STUN_EMP;
export const D_CD=EXTRA.D_CD;
export const D_SLAM_R=EXTRA.D_SLAM_R;
export const D_RAIN_FALL=EXTRA.D_RAIN_FALL;
export const C_POP=EXTRA.C_POP;
export const C_DUR_MAX=EXTRA.C_DUR_MAX;
export const C_CD=EXTRA.C_CD;
export const C_PUSH=EXTRA.C_PUSH;
export const C_STUN=EXTRA.C_STUN;
export const C_MELT=EXTRA.C_MELT;
export const C_ICE_LEAD=EXTRA.C_ICE_LEAD;
export const C_ICE_FORM=EXTRA.C_ICE_FORM;
export const C_ICE_REAR=EXTRA.C_ICE_REAR;

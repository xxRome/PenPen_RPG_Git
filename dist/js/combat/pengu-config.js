import {tierOf} from '../progression/tiers.js';
// v38.27 (Pengu Glacier Brawler pack, Skill Rework Pengu2 chat): the full
// kit's data tables, ported from pengu-implementation.md (spec wins) and
// the canonical techniques preview. Damage budgets stay in the repo's
// nativeSpell/revisedSkill pipeline; these tables carry the pack's lines,
// timings, geometry and buff ladders. Times are in seconds (preview ms/1000).
// v50.38 (xxRome, via Skills Edit chat): the tables' single home is now
// the SKILLS modules in skill-numbers/pengu.js — every alias below reads
// its owning skill's module (Z=6, X=0, V=1, B=2, A=3, S=4, D=5, C=7).
import {SKILLS} from '../skill-numbers/pengu.js';
const ZM=SKILLS['6'],XM=SKILLS['0'],VM=SKILLS['1'],BM=SKILLS['2'],AM=SKILLS['3'],SM=SKILLS['4'],DM=SKILLS['5'],CM=SKILLS['7'];
export {tierOf};
export const TS=ZM.TS;
export const tsOf = level => TS[tierOf(level)]; // TS is 1-based (index 0 unused): tier VII = 1.45
export const PENGU_NAMES=[ZM,XM,VM,BM,AM,SM,DM,CM].map(m=>m.name);
export const BODY_HALF = 125, REAR_MARGIN = 10, REAR = BODY_HALF + REAR_MARGIN; // rear line = centre - facing*135
// --- Z Slap RollRoll (basic, slot 6, index 0) ---
export const Z_DUR=ZM.Z_DUR;
export const Z_CHAIN=ZM.Z_CHAIN;
export const zChainAt = (stage, tier) => stage === 3 && tier >= 6 ? 0.84 : Z_CHAIN[stage];
export const Z_LINES = (stage, tier) => stage === 0 ? (tier >= 7 ? 2 : 1) : stage === 1 ? (tier >= 4 ? 2 : 1) : stage === 2 ? 1 : (tier >= 6 ? 3 : 2);
export const Z_EXTRA_W=ZM.Z_EXTRA_W;
export const Z_PUSH=ZM.Z_PUSH;
export const zCap = level => level >= 60 ? 4 : level >= 20 ? 3 : level >= 10 ? 2 : 1;
// --- X Splash Splash (MT1, slot 0, index 1) ---
export const X_DUR=XM.X_DUR;
export const X_CHAIN=XM.X_CHAIN;
export const X_LINES=XM.X_LINES;
export const xLines = (stage, tier) => X_LINES[stage][tier - 1];
export const XRANGE_T=XM.XRANGE_T;
export const XHEAD_W=XM.XHEAD_W;
export const XCREST_H=XM.XCREST_H;
export const XSIGMA=XM.XSIGMA;
export const XDAMP=XM.XDAMP;
export const XBREAK=XM.XBREAK;
export const XSPRAY=XM.XSPRAY;
export const XCREST_W=XM.XCREST_W;
export const XCREST_HS=XM.XCREST_HS;
export const XFEED_W=XM.XFEED_W;
export const X_CAP=XM.X_CAP;
// --- V Plop Plop (ST, slot 1, index 2) ---
export const V_SEQ = tier => tier >= 4 ? [0, 1, 2] : [0, 2];
export const V_DUR=VM.V_DUR;
export const V_LINES = (stage, tier) => stage === 0 ? 2 : stage === 1 ? (tier >= 5 ? 6 : 4) : (tier >= 6 ? 3 : 2);
export const VZONE_T=VM.VZONE_T;
export const V_STRIKES0=VM.V_STRIKES0;
export const vStage2Scales = tier => tier >= 6 ? [.38, .38, .76] : [.5, 1.0];
export const V_PUSH=VM.V_PUSH;
// --- B Big Splash (MT2, slot 2, index 3) ---
export const B_DUR=BM.B_DUR;
export const B_STUN=BM.B_STUN;
export const B_TABLE=tier=>BM.B_TABLE_BY_TIER[tier];
export const bFreezePhase = tier => tier >= 7 ? 0 : tier >= 6 ? 1 : tier >= 5 ? 2 : 99;
export const BFORM=BM.BFORM;
// --- A Cold Cold (Buff 1, slot 3, index 4) / S Hehe Cold (Buff 2, slot 4, index 5) ---
// Indexed by shared tier (1..7); rungs below the unlock tier are unused.
export const A_TABLE=AM.A_TABLE;
export const S_TABLE=SM.S_TABLE;
export const A_CAST=AM.A_CAST;
export const SFORM=SM.SFORM;
export const CRACK_SEAL = tier => tier >= 7 ? {delay: .7, dur: 1.2} : {delay: 2.6, dur: .35};
// --- D Seafood ByeBye (Ulti, slot 5, index 6) ---
export const D_DUR=DM.D_DUR;
export const D_TABLE=tier=>DM.D_TABLE_BY_TIER[tier]; // v56.41: D_RANGE/D_CAP exports retired — range/targets are read per tier from the numbers stage rows at cast time
export const D_RAIN_FROM=DM.D_RAIN_FROM;
// --- C Pengu Slide (Mobility, slot 7, index 7) ---
export const C_TIP=CM.C_TIP;
export const C_BUDGET=CM.C_BUDGET;
export const C_ICE_H=CM.C_ICE_H;

export const X_PUSH=XM.X_PUSH;
export const X_WINDUP=XM.X_WINDUP;
export const B_ANT=BM.B_ANT;
export const B_LAND=BM.B_LAND;
export const B_RANGE=BM.B_RANGE;
export const B_CAP=BM.B_CAP;
export const B_PUSH=BM.B_PUSH;
export const B_STUN_EMP=BM.B_STUN_EMP;
export const B_CD=BM.B_CD;
export const B_SWEEP_V=BM.B_SWEEP_V;
export const A_CD=AM.A_CD;
export const S_CAST=SM.S_CAST;
export const S_CD=SM.S_CD;
export const S_KB_MULT=SM.S_KB_MULT;
export const D_BREACH=DM.D_BREACH;
export const D_SLAM=DM.D_SLAM;
export const D_WAVE_SPAN=DM.D_WAVE_SPAN;
export const D_SETTLE=DM.D_SETTLE;
export const D_PUSH=DM.D_PUSH;
export const D_STUN=DM.D_STUN;
export const D_STUN_EMP=DM.D_STUN_EMP;
export const D_CD=DM.D_CD;
export const D_SLAM_R=DM.D_SLAM_R;
export const D_RAIN_FALL=DM.D_RAIN_FALL;
export const C_POP=CM.C_POP;
export const C_DUR_MAX=CM.C_DUR_MAX;
export const C_CD=CM.C_CD;
export const C_PUSH=CM.C_PUSH;
export const C_STUN=CM.C_STUN;
export const C_MELT=CM.C_MELT;
export const C_ICE_LEAD=CM.C_ICE_LEAD;
export const C_ICE_FORM=CM.C_ICE_FORM;
export const C_ICE_REAR=CM.C_ICE_REAR;

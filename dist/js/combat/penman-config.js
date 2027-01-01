import {tierOf as sharedTierOf} from '../progression/tiers.js';
const ROMANS=['I','II','III','IV','V','VI','VII'];
import {SKILLS as PENMAN_MODULES} from '../skill-numbers/penman.js';
// v50.38 (xxRome, via Skills Edit chat): the kit tables' single home is
// the SKILLS modules in skill-numbers/penman.js — each module carries
// its DREAM pair and dreamNotes string; the slot tables below are
// rebuilt from the modules, value-identical to the old EXTRA tables.
export const DREAM=Object.fromEntries(Object.entries(PENMAN_MODULES).filter(([,m])=>m.DREAM).map(([s,m])=>[s,m.DREAM])); // v56.39: slot 8 (capstone) carries no DREAM pair
// v37.1: DREAM tier thresholds re-levelled onto the shared ladder; the
// buffs' old 40/50 mini-ladders and Dream Warp's 60 rung fold into it.
export const DREAM_WARP_DIST=PENMAN_MODULES['7'].DREAM_WARP_DIST;
export const tierOf=(l,s)=>DREAM[s][1].findLastIndex(v=>l>=v),nameOf=(l,s)=>DREAM[s][0]+(tierOf(l,s)<0?'':' '+ROMANS[sharedTierOf(l)-1]),visualTier=l=>sharedTierOf(l)-1;

// v38.17 (Penman pack §1.1, Orchestrator Rev 3): the step ladders are
// prefix chains of the Tier-VII sequence, indexed by the shared tier
// (1..7). Every step deals the full step amount (preview parity), so
// per-step factors are all 1 — the old 2/3-step tuned factors are gone.
export const PENMAN_STEPS=Object.fromEntries(['0','1','6'].map(s=>[s,PENMAN_MODULES[s].PENMAN_STEPS]));
export const PENMAN_B_WAVES=PENMAN_MODULES['2'].PENMAN_B_WAVES;
export const PENMAN_D_LINES=PENMAN_MODULES['5'].PENMAN_D_LINES;
export const PENMAN_BUFF_DURATION=PENMAN_MODULES['3'].PENMAN_BUFF_DURATION;
export const penmanStepCount=(level,slot)=>PENMAN_STEPS[slot]?.[sharedTierOf(level)-1]??0;
// v50.37: X (Many Penpen) marcher roster per combo step — single source
// for the kit's delivery and the skill window's per-step line counts.
export const PENMAN_X_ROSTER=[2,4,5,6,7,9];
export const comboFactors=(level,slot)=>{const n=penmanStepCount(level,slot);if(!n)return null;const f=Array(n).fill(1);if(slot===6&&n>1)f[n-1]=1.25;return f}; // v52.07: Z's final press pays x1.25 damage (rebalance framework); progression.js applies factors to damage only, never to step timing
export const dreamNotes=Object.fromEntries(Object.entries(PENMAN_MODULES).filter(([,m])=>m.dreamNotes).map(([s,m])=>[s,m.dreamNotes])); // v56.39: slot 8 carries no dream note

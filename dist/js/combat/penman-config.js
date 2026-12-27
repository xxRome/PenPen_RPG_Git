import {tierOf as sharedTierOf} from '../progression/tiers.js';
const ROMANS=['I','II','III','IV','V','VI','VII'];
import {EXTRA} from '../skill-numbers/penman.js';
export const DREAM=EXTRA.DREAM;
// v37.1: DREAM tier thresholds re-levelled onto the shared ladder; the
// buffs' old 40/50 mini-ladders and Dream Warp's 60 rung fold into it.
export const DREAM_WARP_DIST=EXTRA.DREAM_WARP_DIST;
export const tierOf=(l,s)=>DREAM[s][1].findLastIndex(v=>l>=v),nameOf=(l,s)=>DREAM[s][0]+(tierOf(l,s)<0?'':' '+ROMANS[sharedTierOf(l)-1]),visualTier=l=>sharedTierOf(l)-1;

// v38.17 (Penman pack §1.1, Orchestrator Rev 3): the step ladders are
// prefix chains of the Tier-VII sequence, indexed by the shared tier
// (1..7). Every step deals the full step amount (preview parity), so
// per-step factors are all 1 — the old 2/3-step tuned factors are gone.
export const PENMAN_STEPS=EXTRA.PENMAN_STEPS;
export const PENMAN_B_WAVES=EXTRA.PENMAN_B_WAVES;
export const PENMAN_D_LINES=EXTRA.PENMAN_D_LINES;
export const PENMAN_BUFF_DURATION=EXTRA.PENMAN_BUFF_DURATION;
export const penmanStepCount=(level,slot)=>PENMAN_STEPS[slot]?.[sharedTierOf(level)-1]??0;
// v50.37: X (Many Penpen) marcher roster per combo step — single source
// for the kit's delivery and the skill window's per-step line counts.
export const PENMAN_X_ROSTER=[2,4,5,6,7,9];
export const comboFactors=(level,slot)=>{const n=penmanStepCount(level,slot);return n?Array(n).fill(1):null};
export const dreamNotes=EXTRA.dreamNotes;

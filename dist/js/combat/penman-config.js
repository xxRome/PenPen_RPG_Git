import {tierOf as sharedTierOf} from '../progression/tiers.js';
const ROMANS=['I','II','III','IV','V','VI','VII'];
export const DREAM={6:['Pillow Toss',[1,10,20,50,80,100,150]],0:['Counting PenPen',[10,20,50,80,100,150]],1:['Lucid Nightmare',[20,50,80,100,150]],2:['Dreamfall',[20,50,80,100,150]],3:['Restorative Dreams',[20,50,80,100,150]],4:['Dream Sanctuary',[30,50,80,100,150]],5:['Eternal Slumber',[60,80,100,150]],7:['Dream Warp',[10,20,50,80,100,150]]};
// v37.1: DREAM tier thresholds re-levelled onto the shared ladder; the
// buffs' old 40/50 mini-ladders and Dream Warp's 60 rung fold into it.
export const DREAM_WARP_DIST=[245,256,289,327,355,410];
export const tierOf=(l,s)=>DREAM[s][1].findLastIndex(v=>l>=v),nameOf=(l,s)=>DREAM[s][0]+(tierOf(l,s)<0?'':' '+ROMANS[sharedTierOf(l)-1]),visualTier=l=>sharedTierOf(l)-1;

// v38.17 (Penman pack §1.1, Orchestrator Rev 3): the step ladders are
// prefix chains of the Tier-VII sequence, indexed by the shared tier
// (1..7). Every step deals the full step amount (preview parity), so
// per-step factors are all 1 — the old 2/3-step tuned factors are gone.
export const PENMAN_STEPS={6:[2,3,4,5,6,7,7],0:[0,2,3,4,5,6,6],1:[0,0,3,4,5,6,7]};
export const PENMAN_B_WAVES=[0,0,2,3,4,5,6];
export const PENMAN_D_LINES={4:4,5:6,6:8,7:10};
export const PENMAN_BUFF_DURATION=[0,0,12,14,16,18,20];
export const penmanStepCount=(level,slot)=>PENMAN_STEPS[slot]?.[sharedTierOf(level)-1]??0;
export const comboFactors=(level,slot)=>{const n=penmanStepCount(level,slot);return n?Array(n).fill(1):null};
export const dreamNotes={6:'Piercing pillow, mattress, then falling sofa and bedframe. Final combo heals 2% HP on hit. Applies Drowsiness.',0:'Two-stage plush parade; final line pushes regular enemies and applies Drowsiness.',1:'Three-stage boss-priority nightmare; final stage heals 5% HP on hit. Applies Drowsiness.',2:'Falling furniture on both sides; final hit sleeps enemies for 2.1s (bosses 1.05s).',3:'Restores HP and half as much MP relative to each maximum. Excess healing feeds Rested.',4:'Damage reduction and a reactive dream shield.',5:'Transform the battlefield; final hit restores 24% HP and sleeps enemies for 2.4s (bosses 1.2s).',7:'Instant horizontal or directional vertical warp; no damage.'};

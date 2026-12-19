import {tierOf as sharedTierOf} from '../progression/tiers.js';
const ROMANS=['I','II','III','IV','V','VI','VII'];
export const DREAM={6:['Pillow Toss',[1,10,20,50,80,100,150]],0:['Counting PenPen',[10,20,50,80,100,150]],1:['Lucid Nightmare',[20,50,80,100,150]],2:['Dreamfall',[20,50,80,100,150]],3:['Restorative Dreams',[20,50,80,100,150]],4:['Dream Sanctuary',[30,50,80,100,150]],5:['Eternal Slumber',[60,80,100,150]],7:['Dream Warp',[10,20,50,80,100,150]]};
// v37.1: DREAM tier thresholds re-levelled onto the shared ladder; the
// buffs' old 40/50 mini-ladders and Dream Warp's 60 rung fold into it.
export const DREAM_WARP_DIST=[245,256,289,327,355,410];
export const tierOf=(l,s)=>DREAM[s][1].findLastIndex(v=>l>=v),nameOf=(l,s)=>DREAM[s][0]+(tierOf(l,s)<0?'':' '+ROMANS[sharedTierOf(l)-1]),visualTier=l=>sharedTierOf(l)-1;

export const comboFactors=(level,slot)=>slot===6?(level<10?[.83,1.17]:[.76,.94,1.30]):slot===0?[.85,1.15]:slot===1?[.77,.99,1.24]:null;
export const dreamNotes={6:'Piercing pillow, mattress, then falling sofa and bedframe. Final combo heals 2% HP on hit. Applies Drowsiness.',0:'Two-stage plush parade; final line pushes regular enemies and applies Drowsiness.',1:'Three-stage boss-priority nightmare; final stage heals 5% HP on hit. Applies Drowsiness.',2:'Falling furniture on both sides; final hit sleeps enemies for 2.1s (bosses 1.05s).',3:'Restores HP and half as much MP relative to each maximum. Excess healing feeds Rested.',4:'Damage reduction and a reactive dream shield.',5:'Transform the battlefield; final hit restores 24% HP and sleeps enemies for 2.4s (bosses 1.2s).',7:'Instant horizontal or directional vertical warp; no damage.'};

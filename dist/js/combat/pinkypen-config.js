// Pinkypen (hero 8) kit data — mechanics per PINKYPEN_IMPLEMENTATION.md
// (slim pack, 2026-12-19). v37.0: tiers on the shared ladder
// (progression/tiers.js) — I..VII, upgrading at 10/20/50/80/100/150.
// Old 5-rung values anchor at I / III / V / VI / VII; II and IV are
// interpolated or pulled from the next anchor so every rung upgrades.
// Damage bases come from the native spell budget; the tables here carry
// the MD's line counts, multipliers, sizes and timings.
import {tierOf as sharedTierOf, ROMAN as SHARED_ROMAN, comboStepsForTier} from '../progression/tiers.js'
import {SKILLS} from '../skill-numbers/pinkypen.js';
// v50.38 (xxRome, via Skills Edit chat): every table below reads its
// owning skill's SKILLS module in skill-numbers/pinkypen.js (Z=6, X=0,
// V=1, B=2, D=5, C=7; the kit-wide object tables TIER_SCALE/BOT_PAD/
// BASE_W sit on the Z module, whose Z_STAGES defines the objects).
const ZM=SKILLS['6'],XM=SKILLS['0'],VM=SKILLS['1'],BM=SKILLS['2'],DM=SKILLS['5'],CM=SKILLS['7'];
export const tierOf=sharedTierOf
export const ROMAN=SHARED_ROMAN
export const TIER_SCALE=ZM.TIER_SCALE;

// Bottom transparent-pad fraction per object (preview OBJ_PAD /
// ULTI_BOT_PAD measurements): used so a sprite's *visible* bottom is what
// touches the ground, never its transparent padding.
export const BOT_PAD=ZM.BOT_PAD;

// One base width per object everywhere it appears (MD proportional table).
export const BASE_W=ZM.BASE_W;

// Z Throw Throw stages. Stage 1's object is the tech ladder by tier.
export const Z_STAGES=ZM.Z_STAGES;
export const zMaxStage=level=>comboStepsForTier(5,tierOf(level),1,2)
export const zCaps={mrt:620,tank:560,bus:520}
export const zWidth=(stage,tier)=>{
  const st=Z_STAGES[stage],obj=st.obj||st.objs[tier]
  return Math.min(zCaps[obj]||400,BASE_W[obj]*TIER_SCALE[tier])
}
// Splash grows ~0.97 -> 1.33 across tiers, capped at 290 (MD).
export const zSplash=(stage,tier)=>Math.min(290,Z_STAGES[stage].splash*[.97,.985,1,1.04,1.08,1.19,1.33][tier-1])

// X Grab Throw. v38.23 (delta pack §4): cap +2/tier, cluster above
// the player, Psychic Crush DoT while held, diagonal ground smash,
// and NO cooldown — X is gated only by its own cycle and 7 MP.
export const X_CAP=XM.X_CAP;
export const X_LAND_LINES=XM.X_LAND_LINES;
export const GRAB_RANGE=XM.GRAB_RANGE;
export const HOLD_H=XM.HOLD_H;
export const CLUSTER_OFF=XM.CLUSTER_OFF;
export const X_TICK_EVERY=XM.X_TICK_EVERY;
// v52.05 (xxRome ruling, via Skills Edit chat): Psychic Crush pays a
// fixed per-cast total — exactly X_TICK_CAP ticks per held mob; an
// early smash pays the remaining ticks at once (see doSmash).
export const X_TICK_CAP=XM.X_TICK_CAP;
export const SMASH_TRAVEL=i=>250+(i%5)*34+Math.floor(i/5)*22 // v50.31 (xxRome, via skill-names chat): throw/smash forward reach +50 (base 200 -> 250); damage unchanged

// V Chess.
export const V_MOVES=[
  {piece:'knight',name:'Knight Fork',note:'Nf7+'},
  {piece:'bishop',name:'Bishop Cross',note:'Bb5+'},
  {piece:'rook',name:'Rook File',note:'Re8+'},
  {piece:'queen',name:"Queen's Gambit",note:'Qh5+'},
  {piece:'king',name:'Checkmate',note:'#'},
]
export const V_LINES=VM.V_LINES;
export const V_MULT=VM.V_MULT;
export const V_BOOK=VM.V_BOOK;
export const V_BOOK_H=VM.V_BOOK_H;
export const V_RANGE=VM.V_RANGE;

// B Big Chess.
export const B_COLS=BM.B_COLS;
export const B_DROP_OBJ=BM.B_DROP_OBJ;
export const B_FINALE=BM.B_FINALE;
export const B_CD=BM.B_CD;
// v52.05 (xxRome ruling, via Skills Edit chat): Big Chess pays ONE fixed
// line count (B_LINES, in the B numbers module) to every mob it hits,
// regardless of board position — the old column/drop/finale overlap
// lottery (measured 2-12 lines by position) is gone.
export const B_LINES=BM.B_LINES;

// D Throw ByeBye.
export const D_SETS=DM.D_SETS;
export const D_FLY=DM.D_FLY;
export const D_CD=DM.D_CD;
// v38.24 (delta pack §5): D staging — props are pulled in from off-screen
// behind her, assemble in a hover cascade, then slam near-straight. The
// HDB finale rises to a high hover (bottom edge 430 px above the ground
// line) before its slam. Damage/sets/durations are unchanged.
export const D_HOVER=DM.D_HOVER;
export const D_PULL_DUR=DM.D_PULL_DUR;

// C Castling Drift (distance/cooldown also live in classes.js mobility()).
export const C_DIST=CM.C_DIST;

const stepBase=(h,extra)=>({range:h.rawRange??h.range,targets:99,baseDelay:0,delay:0,tick:0,...extra})

// Spell-data override for hero 8, in the arsenal/revisedSkill pattern:
// nativeSpell supplies rank/mp/budget; this supplies the kit's names,
// notes, combo steps, line counts and cooldowns. v52.02: the fixed
// recovery/delay/tick values below are read from the numbers modules
// (ADAPTER_* fields on the V/B/D modules in skill-numbers/pinkypen.js).
export function pinkypenSkill(h,s,stage=0,ulti5=null,spdF2=1){
  const tier=tierOf(s.level),slot=h.slot,power=h.power
  if(slot===6){
    const max=zMaxStage(s.level)
    const steps=Z_STAGES.slice(0,max).map((st,i)=>{
      const lines=st.lines+(tier>=6?1:0)
      // v52.07: stage mults are flat 1 in the numbers file; the chain's
      // final stage pays x1.25 (rebalance framework finisher rule).
      const fin=i===max-1?1.25:1
      return {...h,step:i+1,name:'Throw Throw',power:power*st.mult*fin,percent:power*st.mult*fin/lines,
        lines,targets:99,range:h.range,baseDelay:st.lift,
        note:'Telekinetically throw the stage object: tech, taxi, bus, tank, then the MRT.'}
    })
    return {...(steps[stage]||steps[0]),comboSteps:steps,combo:{steps:max,range:h.range}}
  }
  if(slot===0){
    const lines=X_LAND_LINES[tier]
    const grab=stepBase(h,{step:1,lines:1,percent:power*.55})
    const thrown=stepBase(h,{step:2,lines,percent:power*1.6/lines})
    return {...h,name:'Grab Throw',lines,percent:power/lines,range:GRAB_RANGE,targets:X_CAP[tier],
      combo:{steps:2,range:GRAB_RANGE},comboSteps:[grab,thrown],
      note:'Grab: lift up to '+X_CAP[tier]+' mobs ahead into a cluster above you; Psychic Crush ticks while held — always '+X_TICK_CAP+' ticks per grab (smashing early pays the remaining ticks at once). Smash: press again (or wait) to slam the pile diagonally into the ground; '+lines+' landing lines. No cooldown.'}
  }
  if(slot===1){
    const lines=V_LINES[tier]||2
    // v52.07: the v36.9 Checkmate cap (V cycle may not exceed D's cycle
    // total) is RETIRED — the rebalance framework sets V and D
    // independently (a full held V cycle at 5x basic DPM over ~4.29s
    // legitimately out-totals one 15x D cast), and the fitted V_MULT
    // values in the numbers file are the whole multiplier now.
    const mult=V_MULT[tier-1]
    // v36.11: the cycle is 5 steps per the design MD/preview — step 5
    // (Checkmate) is the king orbit + book finisher in ONE move. The old
    // data split it into a visual-less king step plus a 6th book step,
    // which also made the hotbar show a wrong max of 6.
    const moves=V_MOVES.map((m,i)=>i===4
      ?stepBase(h,{step:5,lines:lines+2,percent:power*mult/(lines+2)})
      :stepBase(h,{step:i+1,lines,percent:power*mult/lines}))
    return {...h,name:'Chess',lines,percent:power*mult/lines,range:V_RANGE,targets:1,delay:VM.ADAPTER_DELAY,tick:VM.ADAPTER_TICK,
      combo:{steps:5,range:V_RANGE},comboSteps:moves,
      note:'Hold: trap one target while knight, bishop, rook and queen attack in pattern, ending in a book-crush Checkmate. Each cycle is 8% faster.'}
  }
  if(slot===2)return {...h,name:'Big Chess',cooldown:B_CD,lines:h.lines,delay:BM.ADAPTER_DELAY*spdF2,tick:BM.ADAPTER_TICK*spdF2,targets:h.targets,
    note:'A perspective chessboard strikes column by column, collapses into falling objects, and finishes with a heavy drop. Every mob the board catches takes the same '+h.lines+' lines, wherever it stands. Auto-casts while you attack.'} // v52.03: recovery is h's standard native clock (the ADAPTER_RECOVERY 4.6 override is retired); v57.00: lines/targets join the universal MT2 standard from the numbers rows (was the fixed B_LINES / 99)
  if(slot===3)return {...h,name:"Big Brain",value:69.4,duration:30,cooldown:30,
    note:'+69.4% critical chance for 30s. 300 IQ.'}
  if(slot===4)return {...h,name:'IQ Up',value:26,duration:30,cooldown:30,
    note:'Faster movement and Z lifts, with afterimages, for 30s. IQ UP.'}
  if(slot===5)return {...h,name:'Throw ByeBye',cooldown:D_CD,lines:[6,6,6,6,8,10,12][tier-1],delay:DM.ADAPTER_DELAY,tick:DM.ADAPTER_TICK,targets:h.targets,
    note:'The street set rains from the sky, finished by an HDB block that shatters on the ground. Every mob in range takes the full lines at once when the block lands.'} // v52.03: recovery is h's standard native clock (the ADAPTER_RECOVERY 2.7 override is retired); v56.41: lines/targets = the universal ulti standard ladder (mirrors skill-numbers/pinkypen.js "5")
  return h
}

export const GRAB_LIFT=XM.GRAB_LIFT;
export const HOLD_WINDOW=XM.HOLD_WINDOW;
export const X_TICK_FRAC=XM.X_TICK_FRAC;
export const SMASH_SPLASH=XM.SMASH_SPLASH;
export const D_PULL_STAGGER=DM.D_PULL_STAGGER;
export const D_LAUNCH0=DM.D_LAUNCH0;
export const D_LAUNCH_STEP=DM.D_LAUNCH_STEP;
export const D_RISE_DUR=DM.D_RISE_DUR;
export const D_FINALE_HOVER_LIFT=DM.D_FINALE_HOVER_LIFT;
export const C_CD=CM.C_CD;

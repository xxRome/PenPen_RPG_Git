// Pinkypen (hero 8) kit data — mechanics per PINKYPEN_IMPLEMENTATION.md
// (slim pack, 2026-12-19). v37.0: tiers on the shared ladder
// (progression/tiers.js) — I..VII, upgrading at 10/20/50/80/100/150.
// Old 5-rung values anchor at I / III / V / VI / VII; II and IV are
// interpolated or pulled from the next anchor so every rung upgrades.
// Damage bases come from the native spell budget; the tables here carry
// the MD's line counts, multipliers, sizes and timings.
import {tierOf as sharedTierOf, ROMAN as SHARED_ROMAN, comboStepsForTier} from '../progression/tiers.js'
export const tierOf=sharedTierOf
export const ROMAN=SHARED_ROMAN
export const TIER_SCALE=[0,.90,.95,1,1.04,1.08,1.16,1.26]

// Bottom transparent-pad fraction per object (preview OBJ_PAD /
// ULTI_BOT_PAD measurements): used so a sprite's *visible* bottom is what
// touches the ground, never its transparent padding.
export const BOT_PAD={iphone18:0,thinkpad:0,nzxt:0,rock:0,taxi:.007,bus:0,tank:.006,mrt:.017,hdb:0,
  pawn:0,knight:0,rook:0,queen:0,king:0,bishop:0,textbook:0,encyclopedias:0,bookshelf:0,library:0}

// One base width per object everywhere it appears (MD proportional table).
export const BASE_W={iphone18:66,thinkpad:131,nzxt:121,rock:172,taxi:300,bus:390,tank:440,mrt:510,hdb:470}

// Z Calculated Throw stages. Stage 1's object is the tech ladder by tier.
export const Z_STAGES=[
  {piece:'pawn',objs:{1:'iphone18',2:'iphone18',3:'thinkpad',4:'thinkpad',5:'nzxt',6:'nzxt',7:'nzxt'},lines:2,mult:1,splash:88,lift:.20,rec:.08,note:'e4',word:''},
  {piece:'knight',obj:'taxi',lines:3,mult:1.3,splash:114,lift:.24,rec:.10,note:'Nf3',word:''},
  {piece:'rook',obj:'bus',lines:3,mult:1.65,splash:142,lift:.28,rec:.12,note:'Re1',word:'CRASH!'},
  {piece:'queen',obj:'tank',lines:4,mult:2.15,splash:170,lift:.32,rec:.14,note:'Qh5',word:''},
  {piece:'king',obj:'mrt',lines:5,mult:2.7,splash:210,lift:.38,rec:.20,note:'Kg1',word:'SMASH!'},
]
export const zMaxStage=level=>comboStepsForTier(5,tierOf(level),1,2)
export const zCaps={mrt:620,tank:560,bus:520}
export const zWidth=(stage,tier)=>{
  const st=Z_STAGES[stage],obj=st.obj||st.objs[tier]
  return Math.min(zCaps[obj]||400,BASE_W[obj]*TIER_SCALE[tier])
}
// Splash grows ~0.97 -> 1.33 across tiers, capped at 290 (MD).
export const zSplash=(stage,tier)=>Math.min(290,Z_STAGES[stage].splash*[.97,.985,1,1.04,1.08,1.19,1.33][tier-1])

// X Psychic Grab. v38.23 (delta pack §4): cap +2/tier, cluster above
// the player, Psychic Crush DoT while held, diagonal ground smash,
// and NO cooldown — X is gated only by its own cycle and 7 MP.
export const X_CAP=[0,6,6,7,8,9,9,10]
export const X_LAND_LINES=[0,2,2,2,3,3,3,4]
export const GRAB_RANGE=580,GRAB_LIFT=.45,HOLD_WINDOW=1.2
export const HOLD_H=258
export const CLUSTER_OFF=[[0,0],[-52,-6],[52,-6],[-26,-56],[26,-56],[-80,-48],[80,-48],[0,-108],[-54,-102],[54,-102]]
export const X_TICK_EVERY=.4,X_TICK_FRAC=.30,SMASH_SPLASH=95
export const SMASH_TRAVEL=i=>200+(i%5)*34+Math.floor(i/5)*22

// V Checkmate Sequence.
export const V_MOVES=[
  {piece:'knight',name:'Knight Fork',note:'Nf7+'},
  {piece:'bishop',name:'Bishop Cross',note:'Bb5+'},
  {piece:'rook',name:'Rook File',note:'Re8+'},
  {piece:'queen',name:"Queen's Gambit",note:'Qh5+'},
  {piece:'king',name:'Checkmate',note:'#'},
]
export const V_LINES=[0,0,2,2,3,3,3,4]        // per move, by tier (unlocks at III)
export const V_MULT=[1.55,1.57,1.60,1.66,1.72,1.88,2.35]
export const V_BOOK={3:'textbook',4:'encyclopedias',5:'bookshelf',6:'library',7:'library'}
export const V_BOOK_H={3:240,4:282,5:342,6:402,7:402}
export const V_RANGE=900

// B Board Collapse.
export const B_COLS={3:[1,3,4,6],4:[0,2,5,7,3],5:[0,2,5,7,3],6:[0,2,4,6,1,5],7:[0,1,3,4,6,7,2,5]}
export const B_DROP_OBJ={3:'rock',4:'rock',5:'rock',6:'taxi',7:'tank'}
export const B_FINALE={3:{obj:'tank',lines:4,mult:2.2,scale:.85},4:{obj:'mrt',lines:4,mult:2.2,scale:.85},
  5:{obj:'mrt',lines:4,mult:2.2,scale:.85},6:{obj:'hdb',lines:5,mult:2.8,scale:1},7:{obj:'hdb',lines:5,mult:2.8,scale:1}}
export const B_CD=6

// D Cityfall Checkmate.
export const D_SETS={4:['tank','mrt'],5:['rock','taxi','tank','mrt'],6:['rock','taxi','tank','mrt'],7:['rock','taxi','bus','tank','mrt']}
export const D_FLY={rock:.40,taxi:.44,bus:.52,tank:.48,mrt:.56}
export const D_CD=30
// v38.24 (delta pack §5): D staging — props are pulled in from off-screen
// behind her, assemble in a hover cascade, then slam near-straight. The
// HDB finale rises to a high hover (bottom edge 430 px above the ground
// line) before its slam. Damage/sets/durations are unchanged.
export const D_HOVER=[[150,268],[212,312],[274,356],[336,400],[398,444],[430,330]]
export const D_PULL_DUR=.38,D_PULL_STAGGER=.05,D_LAUNCH0=.80,D_LAUNCH_STEP=.095,D_RISE_DUR=.55,D_FINALE_HOVER_LIFT=430

// C Castling Drift (distance/cooldown also live in classes.js mobility()).
export const C_DIST=[285,308,330,353,375,420,465],C_CD=[2.12,2.03,1.94,1.85,1.76,1.58,1.40]

const stepBase=(h,extra)=>({range:h.range,targets:99,baseDelay:0,delay:0,tick:0,...extra})

// Spell-data override for hero 8, in the arsenal/revisedSkill pattern:
// nativeSpell supplies rank/mp/budget; this supplies the kit's names,
// notes, combo steps, line counts and cooldowns.
export function pinkypenSkill(h,s,stage=0,ulti5=null,spdF2=1){
  const tier=tierOf(s.level),slot=h.slot,power=h.power
  if(slot===6){
    const max=zMaxStage(s.level)
    const steps=Z_STAGES.slice(0,max).map((st,i)=>{
      const lines=st.lines+(tier>=6?1:0)
      return {...h,step:i+1,name:'Calculated Throw',power:power*st.mult,percent:power*st.mult/lines,
        lines,targets:99,range:h.range,baseDelay:st.lift,
        note:'Telekinetically throw the stage object: tech, taxi, bus, tank, then the MRT.'}
    })
    return {...(steps[stage]||steps[0]),comboSteps:steps,combo:{steps:max,range:h.range}}
  }
  if(slot===0){
    const lines=X_LAND_LINES[tier]
    const grab=stepBase(h,{step:1,lines:1,percent:power*.55})
    const thrown=stepBase(h,{step:2,lines,percent:power*1.6/lines})
    return {...h,name:'Psychic Grab',lines,percent:power/lines,range:GRAB_RANGE,targets:X_CAP[tier],
      combo:{steps:2,range:GRAB_RANGE},comboSteps:[grab,thrown],
      note:'Grab: lift up to '+X_CAP[tier]+' mobs ahead into a cluster above you; Psychic Crush ticks while held. Smash: press again (or wait) to slam the pile diagonally into the ground; '+lines+' landing lines. No cooldown.'}
  }
  if(slot===1){
    const lines=V_LINES[tier]||2
    // v36.9: Checkmate is capped against Cityfall's real cycle total
    // (street objects at x2.0, HDB finale at x4.0 of the ulti percent):
    // no single move may exceed D/1.25, and a full 5-step cycle may not
    // exceed D's whole cycle total.
    const dSet=D_SETS[Math.max(4,tier)]||D_SETS[4]
    const dTotal=ulti5?dSet.reduce((a)=>a+3*ulti5.percent*2.0,0)+5*ulti5.percent*4.0:Infinity
    const mult=Math.min(V_MULT[tier-1],(dTotal/1.25)/Math.max(1,power),dTotal/(5*Math.max(1,power)))
    // v36.11: the cycle is 5 steps per the design MD/preview — step 5
    // (Checkmate) is the king orbit + book finisher in ONE move. The old
    // data split it into a visual-less king step plus a 6th book step,
    // which also made the hotbar show a wrong max of 6.
    const moves=V_MOVES.map((m,i)=>i===4
      ?stepBase(h,{step:5,lines:lines+2,percent:power*mult/(lines+2)})
      :stepBase(h,{step:i+1,lines,percent:power*mult/lines}))
    return {...h,name:'Checkmate Sequence',lines,percent:power*mult/lines,range:V_RANGE,targets:1,delay:.64,tick:.05,
      combo:{steps:5,range:V_RANGE},comboSteps:moves,
      note:'Hold: trap one target while knight, bishop, rook and queen attack in pattern, ending in a book-crush Checkmate. Each cycle is 8% faster.'}
  }
  if(slot===2)return {...h,name:'Board Collapse',cooldown:B_CD,lines:2,delay:.35*spdF2,tick:.16*spdF2,targets:99,recovery:4.6,
    note:'A perspective chessboard strikes column by column, collapses into falling objects, and finishes with a heavy drop.'}
  if(slot===3)return {...h,name:"Grandmaster's Eye",value:35,duration:30,cooldown:30,
    note:'+35% critical chance for 30s. 300 IQ.'}
  if(slot===4)return {...h,name:'Accelerated Mind',value:26,duration:30,cooldown:30,
    note:'Faster movement and Z lifts, with afterimages, for 30s. IQ UP.'}
  if(slot===5)return {...h,name:'Cityfall Checkmate',cooldown:D_CD,lines:3,delay:.93,tick:.05,targets:99,recovery:2.7,
    note:'The street set rains from the sky, finished by an HDB block that shatters on the ground.'}
  return h
}

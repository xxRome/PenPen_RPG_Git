// v37.1: all Kujipen tier tables re-levelled onto the shared ladder
// (progression/tiers.js) — old 30 rungs fold into 50, old 60 into 80.
import {tierOf} from '../progression/tiers.js';
import {SKILLS as KUJIPEN_MODULES} from '../skill-numbers/kujipen.js';
// v50.38 (xxRome, via Skills Edit chat): the special tables' single
// home is the SKILLS modules in skill-numbers/kujipen.js (X pursuit,
// V chaos set, B MT_AREA, D UL_AREA, C VOIDSTEP_TIERS).
export const PURSUIT_TIERS=KUJIPEN_MODULES['0'].PURSUIT_TIERS;
export const pursuitTier=level=>PURSUIT_TIERS.findLast(t=>level>=t.level);
export const LOCKS=KUJIPEN_MODULES['1'].LOCKS;
export const ROMAN=['I','II','III','IV','V','VI','VII'];
export const CHAOS_TIERS=KUJIPEN_MODULES['1'].CHAOS_TIERS;
export const chaosTier=level=>{const i=CHAOS_TIERS.findLastIndex(t=>level>=t.level);return i<0?null:{index:i,roman:ROMAN[tierOf(level)-1],...CHAOS_TIERS[i]}};
// v37.1: Voidstep on the shared ladder — one row per tier II..VII,
// distances interpolated between the old 10/60/100 anchors (+150 row).
export const VOIDSTEP_TIERS=KUJIPEN_MODULES['7'].VOIDSTEP_TIERS;
export const voidTier=level=>level<10?-1:tierOf(level)-2;
export const pursuitDuration=(t,clock)=>t.duration*Math.max(.78,Math.min(1.20,clock/.6)); // v52.03: clock reference is the standard .60 MT1 cast (was .48); PURSUIT_TIERS durations are flat .6 now, so the pursuit clock IS the standard at every tier

// v37.7: MT_AREA rows are now Hehe Big Bang's table — [level, rectangle width,
// rectangle height, targets, lines, nominal cast duration]. Widths are the
// pack's x1.3 ladder (494/611/728/787/845), heights the frozen table
// (175/216/274/315/364); the module itself lives in kujipen-starfall.js and
// keeps its own copies — this table feeds spell()/panels metadata only.
// The duration column is the deterministic layout's exact cast length
// (max star land time + .04 gap + .30 dive), so spell().recovery matches the
// real cast clock to float precision.
export const MT_AREA=KUJIPEN_MODULES['2'].MT_AREA;
// v37.8: UL_AREA rows now hold Everything ByeBye's EFFECTIVE hitbox — the pack's
// x1.2 ladder (range 420/480/540/660, height 264/306/348/432) — so spell()
// metadata and the module read the same numbers (the module used to multiply
// the old base rows by 1.2 at cast time in the preview).
export const UL_AREA=KUJIPEN_MODULES['5'].UL_AREA;
export const areaTier=(level,slot)=>{const a=slot===2?MT_AREA:UL_AREA,i=a.findLastIndex(v=>level>=v[0]);return i<0?null:{i,level:a[i][0],range:a[i][1],height:a[i][2],targets:a[i][3],lines:a[i][4],lock:a[i][5]}};
export const areaWeights=(slot,lines)=>Array.from({length:lines},(_,i)=>slot===5?(i===lines-1?2.5:i<Math.floor(lines*.30)?.45:1.2):i===lines-1?1.7:1);

export const areaTimes=(slot,t)=>Array.from({length:t.lines},(_,i)=>{const mix=(a,b,q)=>a+(b-a)*q;if(slot===5){const early=Math.floor(t.lines*.30);return i<early?.26+i*.15:.78+(i-early)*(.17/Math.max(1,t.lines-early-1));}const first=t.i<2?t.lines:Math.ceil(t.lines*.55);return i<first?mix(.11,Math.min(.30,t.lock-.10),i/Math.max(1,first-1)):mix(t.lock*.70,t.lock-.035,(i-first)/Math.max(1,t.lines-first-1));});

export const POWER=KUJIPEN_MODULES['1'].POWER;
export const SPACING=KUJIPEN_MODULES['1'].SPACING;
export const VISUAL_LIFE=KUJIPEN_MODULES['1'].VISUAL_LIFE;

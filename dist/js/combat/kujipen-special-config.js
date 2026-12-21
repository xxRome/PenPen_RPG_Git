// v37.1: all Kujipen tier tables re-levelled onto the shared ladder
// (progression/tiers.js) — old 30 rungs fold into 50, old 60 into 80.
import {tierOf} from '../progression/tiers.js';
export const PURSUIT_TIERS=Object.freeze([
 {level:10,lines:2,targets:4,range:255,height:82,duration:.45,color:'#a6b6c5',light:'#fffdf3'},
 {level:20,lines:3,targets:5,range:310,height:96,duration:.48,color:'#9cabbc',light:'#f7fbff'},
 {level:50,lines:4,targets:6,range:365,height:115,duration:.51,color:'#594477',light:'#e3d9f3'},
 {level:80,lines:6,targets:8,range:430,height:145,duration:.54,color:'#a475ef',light:'#f3e4ff'},
 {level:100,lines:9,targets:10,range:505,height:190,duration:.57,color:'#9176ff',light:'#e1eaff'},
 {level:150,lines:12,targets:12,range:580,height:235,duration:.60,color:'#c393ff',light:'#fff3e5'}
]);
export const pursuitTier=level=>PURSUIT_TIERS.findLast(t=>level>=t.level);
export const LOCKS=[.21,.25,.30,.38],VISUAL_LIFE=[.46,.52,.62,.80],POWER=[.78,1.0,1.24,1.75],SPACING=[.028,.024,.021,.019];
export const ROMAN=['I','II','III','IV','V','VI','VII'];
export const CHAOS_TIERS=[
   {level:20,lines:[2,3,4,5],range:220,height:92,accent:'#8a96ad',edge:'#53647e',hot:'#c6d1e2',void:'#1b1f28'},
   {level:50,lines:[3,4,5,6],range:248,height:98,accent:'#8151bd',edge:'#493477',hot:'#b895df',void:'#1f1730'},
   {level:80,lines:[4,5,6,8],range:280,height:108,accent:'#6960bb',edge:'#423385',hot:'#a5a0e5',void:'#111627'},
   {level:100,lines:[5,6,8,10],range:315,height:120,accent:'#994cbb',edge:'#53338d',hot:'#c2a0eb',void:'#170f23'},
   {level:150,lines:[6,8,10,12],range:348,height:132,accent:'#a045b2',edge:'#4f439c',hot:'#b8a4ee',void:'#120b1c'}
 ];
export const chaosTier=level=>{const i=CHAOS_TIERS.findLastIndex(t=>level>=t.level);return i<0?null:{index:i,roman:ROMAN[tierOf(level)-1],...CHAOS_TIERS[i]}};
// v37.1: Voidstep on the shared ladder — one row per tier II..VII,
// distances interpolated between the old 10/60/100 anchors (+150 row).
export const VOIDSTEP_TIERS=[[10,200,220],[20,212,233],[50,248,272],[80,284,312],[100,300,330],[150,330,363]];
export const voidTier=level=>level<10?-1:tierOf(level)-2;
export const pursuitDuration=(t,clock)=>t.duration*Math.max(.78,Math.min(1.20,clock/.48));

// v37.7: MT_AREA rows are now Void Starfall's table — [level, rectangle width,
// rectangle height, targets, lines, nominal cast duration]. Widths are the
// pack's x1.3 ladder (494/611/728/787/845), heights the frozen table
// (175/216/274/315/364); the module itself lives in kujipen-starfall.js and
// keeps its own copies — this table feeds spell()/panels metadata only.
// The duration column is the deterministic layout's exact cast length
// (max star land time + .04 gap + .30 dive), so spell().recovery matches the
// real cast clock to float precision.
export const MT_AREA=[[20,494,175,5,3,1.2141164595541343],[50,611,216,7,5,1.5102367377468182],[80,728,274,9,7,1.6376074408864953],[100,787,315,11,9,1.7180867335485892],[150,845,364,12,12,1.6443422254248437]];
// v37.8: UL_AREA rows now hold Event Horizon's EFFECTIVE hitbox — the pack's
// x1.2 ladder (range 420/480/540/660, height 264/306/348/432) — so spell()
// metadata and the module read the same numbers (the module used to multiply
// the old base rows by 1.2 at cast time in the preview).
export const UL_AREA=[[60,420,264,12,8,.95],[80,480,306,14,9,.95],[100,540,348,16,10,.95],[150,660,432,20,12,.95]];
export const areaTier=(level,slot)=>{const a=slot===2?MT_AREA:UL_AREA,i=a.findLastIndex(v=>level>=v[0]);return i<0?null:{i,level:a[i][0],range:a[i][1],height:a[i][2],targets:a[i][3],lines:a[i][4],lock:a[i][5]}};
export const areaWeights=(slot,lines)=>Array.from({length:lines},(_,i)=>slot===5?(i===lines-1?2.5:i<Math.floor(lines*.30)?.45:1.2):i===lines-1?1.7:1);

export const areaTimes=(slot,t)=>Array.from({length:t.lines},(_,i)=>{const mix=(a,b,q)=>a+(b-a)*q;if(slot===5){const early=Math.floor(t.lines*.30);return i<early?.26+i*.15:.78+(i-early)*(.17/Math.max(1,t.lines-early-1));}const first=t.i<2?t.lines:Math.ceil(t.lines*.55);return i<first?mix(.11,Math.min(.30,t.lock-.10),i/Math.max(1,first-1)):mix(t.lock*.70,t.lock-.035,(i-first)/Math.max(1,t.lines-first-1));});

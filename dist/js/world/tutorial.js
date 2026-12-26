// v50.00 (xxRome, Tutorial design chat): Singapore Icons Promenade —
// the tutorial map, placed BEFORE Punggol Coast (NE18). New saves
// spawn here. Type A footprint (4000x1500) on the INTERNATIONAL floor
// model: the painted promenade floor is the ground (floor line row
// 1274, floorTop .849, band 1274-1450) — no SG tiles. One painted
// viewing deck (the Movement lesson) was the only elevated platform
// until v50.03 added the high Skip Tutorial platform above spawn:
// platformsByMap[133] in international-platforms.js.
// Spec: ~/workspace/penpen-quest/tutorial-preview/TUTORIAL_IMPLEMENTATION_SPEC.md
// State machine: progression/tutorial.js. Dialogs: ui/tutorial-ui.js.
import {ground} from './plane.js'
// NOTE: the exits' dest is wired to Punggol Coast (NE18) by
// network.js AFTER its `coast` id is computed — this module must not
// import network.js (circular) and `coast` is defined below the
// pre-freeze registration point. dest starts as a placeholder.

export const TUT_ID=133
// Completion test that does NOT require the save to carry tutorial
// state: pre-v50 saves have no tutorial field, and a progressed one
// counts as a veteran (tutorial complete, Promenade visitable). A
// brand-new save (Lv1, nothing visited, nothing earned) does not.
export function tutorialComplete(s){
  if(!s)return false
  if(s.tutorial&&typeof s.tutorial==='object')return !!s.tutorial.done
  return s.level>1||s.total>0||s.tuna>0||Object.keys(s.stops||{}).length>0
}
// The viewing deck's top edge in world y: 110px above the painted
// floor line (row 1274 -> world -176). platformsByMap[133] matches.
export const DECK_Y=-286
// v50.03 (xxRome, Tutorial design chat): the Skip Tutorial platform's
// top edge — 1.5x the single-jump apex (~234px) above the mid-lane
// ground (-88): -439. A single jump cannot reach it; the double jump
// (combined apex ~431px above ground) can, so skipping first proves
// the player can jump. platformsByMap[133] matches.
export const SKIP_Y=-439
const mid=ground(.5)

// Station layout (preview-approved): x = the station's anchor,
// gate = the barrier x that opens when the station completes.
export const STATIONS=[
  {t:'Switching Classes',x:300,gate:460},
  {t:'Movement',x:710,gate:960},
  {t:'Basic Combat',x:1220,gate:1520},
  {t:'Consumables',x:1740,gate:1980},
  {t:'Inventory, Gearing & Selling',x:2120,gate:2320},
  {t:'AP & SP',x:2460,gate:2640},
  {t:'Enhancement Bay',x:2890,gate:3180},
  {t:'Progression & Route Map',x:3300,gate:3450},
  {t:'International & Dungeons',x:3560,gate:3680},
  {t:'Graduation',x:3850,gate:-1}
]
export const INSTRUCTOR_X=step=>step===0?400:Math.max(120,STATIONS[step].x-300)

export const SAY=[
  'Welcome to PenPen Quest! Every PenPen shares your level, gear and progress — only the kit changes. Try switching: press 1–9 or tap your portrait (top-left) to open the Family page.',
  'Arrows move, Space / ↑ jumps — jump again mid-air to double-jump. Jump onto the viewing deck and say hi to Pen Ah with W: talking to her completes this station. Getting down is up to you: ↓ + Space drops through the deck (mobile: hold the on-screen ↓ arrow and tap Jump) — or just walk off the edge. The Skip Tutorial portal sits on the high platform above spawn, if you ever want it.',
  'Face a mob and hold Z. Watch its HP bar — and yours. Training mobs bite back a little!',
  "You're hurt and low on MP — perfect timing. Buy 50 Kaya Toast and 50 Teh O with your Tutorial Allowance, equip them as Food and Drink, then Shift to eat and Ctrl to drink.",
  'Loot time. Your Practice Weapon came equipped — check the Gear page to see it sitting in its slot, then sell that Old Boot to the Tutorial Shop.',
  'Level up! Your training EXP just took you to Level 2 — for real, this one stays. Every level gives 5 AP and 3 SP: AP feeds your stats (J), SP feeds your skills (K). Spend all the AP, and put SP into your Basic skill until it caps — SP per skill is capped at your level, so 1 point banks for Lv3.',
  'Enhance in this order: scrolls first, then stars, then potentials. Important rule: Star Enhancing stays LOCKED until every scroll slot on the weapon is used up. All practice here — your weapon cannot break.',
  "Maps grow stronger line by line, and bosses open after kill quotas. The Route Map fast-travels you to places you've already visited — try it: travel back to the Promenade start, then ride the return portal back.",
  'Endgame preview: Changi Airport T3 flies you to other countries, and dungeons pay their EXP only when you clear. Read both panels at the portal.',
  'Final test: 4 training mobs and a boss. Use everything — attack, eat, drink. Then take the exit portal to Punggol Coast!'
]

// Signboard lessons (W to read at each station's board). S3 carries
// the fainting + rest-point rules, S8 the Adventure Board pointer,
// S10 (at the exit portal) the saving rule — per the spec.
export const SIGNS=[
  {title:'Signboard · Switching Classes',body:'<p>All nine PenPens share <b>one</b> level, one set of gear and one progress. Switching only changes the skill kit. Switch any time — at the Family page (tap your portrait) or with keys <b>1–9</b>.</p>'},
  {title:'Signboard · Movement',body:'<p><b>← →</b> move · <b>Space / ↑</b> jump (again mid-air to double-jump) · stand on a platform and press <b>↓ + Jump</b> to drop through it. On mobile: hold the on-screen <b>↓</b> arrow and tap <b>Jump</b>. The camera follows you — the world is wider than the screen.</p>'},
  {title:'Signboard · Fainting & Resting',body:'<p><b>Fainting:</b> if your HP hits 0 you faint — you wake up back toward the map\'s start with HP and MP fully restored. Nothing is lost, but the fight is over.</p><p><b>Rest points:</b> Family Home and rest nodes in towns restore your HP/MP. Rest before a boss, not after a faint.</p>'},
  {title:'Signboard · Consumables',body:'<p>Food and drinks <b>stack</b> — 50 Kaya Toast take a single slot. Set one as your <b>Food</b> slot (Shift to eat, restores HP) and one as your <b>Drink</b> slot (Ctrl to drink, restores MP) in the Inventory. Don\'t use them at full HP/MP — that wastes them.</p>'},
  {title:'Signboard · Gearing & Selling',body:'<p>Equipping compares stats first — <b>green is better, red is worse</b>. <b>Equipped items can\'t be sold</b>: unequip them first. Shops in towns buy your spare gear for Tuna.</p>'},
  {title:'Signboard · AP & SP',body:'<p>Every level grants <b>5 AP</b> (stats, J page) and <b>3 SP</b> (skills, K page). Skill unlock ladder: <b>Z</b> Basic Lv1 · <b>X / C</b> Lv10 · <b>V / B / A</b> Lv20 · <b>S</b> Lv30 · <b>D</b> Ulti Lv60. The AP and SP you spend in this station are <b>real</b> — they stay spent.</p>'},
  {title:'Signboard · Enhancement Order',body:'<p>Always in this order: <b>Scrolls → Stars → Potentials</b>. Scrolls add flat stats and consume upgrade slots (a failed scroll still uses its slot). <b>Star Enhancing is LOCKED until every scroll slot on the weapon is used up.</b> Potentials are random bonus lines — rerolling is luck.</p>'},
  {title:'Signboard · Progression',body:'<p>Each map has a <b>kill quota</b> — clear it and the map boss appears; bosses gate the way forward. Line order: <b>NEL → CCL → DTL → EWL → NSL</b> (ends Lv324), then <b>International</b> Lv320+. Quests live on the <b>Adventure Board</b> in towns — your objective tracker at the top of the screen works the same way.</p>'},
  {title:'Signboard · International & Dungeons',body:'<p><b>Changi Airport T3</b> is the international hub: Koo Jii sells one-time route tickets, the Passport collects country stamps, and <b>Bags</b> are an airport-only gear slot. <b>Dungeons</b> are 4-stage runs whose mob EXP is escrowed — paid only on a clear, lost if you abandon. Difficulties run Normal → Hard → Chaos; <b>Grind</b> unlocks after a Chaos clear.</p>'},
  {title:'Signboard · Saving',body:'<p><b>How saving works:</b> the game <b>auto-saves</b> as you play — every purchase, level and clear is written to your save on the spot. Progress lives on the <b>save</b>, not the session: close the game and you resume where you left off. Clearing browser data can erase saves, so use <b>Export JSON</b> in the pause menu for a backup.</p>'}
]

export function tutorialZone(){
  const nodes=[
    {x:INSTRUCTOR_X(0),service:'tut-instructor',name:'Instructor PenPen',art:'tut-instructor',label:'Instructor'},
    {x:710,service:'tut-penah',name:'Pen Ah',art:'tut-penah',label:'Pen Ah',deck:true},
    {x:1650,service:'tut-hawker',name:'Hawker Stall',label:'Hawker Stall',tint:'#b34742'},
    {x:1830,service:'tut-drinks',name:'Drinks Stall',label:'Drinks Stall',tint:'#318486'},
    {x:2120,service:'tut-shop',name:'Tutorial Shop',label:'Tutorial Shop',tint:'#996337'},
    {x:2460,service:'tut-board',name:'AP / SP Board',label:'AP / SP Board',tint:'#4c3c60'},
    {x:2740,service:'tut-scroll',name:'Scroll Booth',label:'Scroll Booth',tint:'#725450'},
    {x:2910,service:'tut-star',name:'Star Booth',label:'Star Booth',tint:'#776a93'},
    {x:3080,service:'tut-pot',name:'Potential Booth',label:'Potential Booth',tint:'#874562'},
    {x:3300,service:'tut-prog',name:'Progression Board',label:'Progression Board',tint:'#214061'},
    {x:3650,service:'tut-portal',name:'T3 Portal (Preview)',label:'T3 Portal · Locked',tint:'#172f57'}
  ]
  // One signboard per station, hand-placed clear of every prop and
  // portal (portal-audit clean). Stations 6 and 8 are taught by
  // their BOARD nodes instead (AP/SP Board, Progression Board),
  // whose panels carry the same lessons.
  for(const [i,x] of [[0,105],[1,545],[2,1030],[3,1450],[4,1970],[6,2599],[8,3445],[9,3790]])
    nodes.push({x,service:'tut-sign',name:'Signboard',label:'Signboard',sign:i})
  return {
    id:TUT_ID,name:'Singapore Icons Promenade',level:1,theme:'plaza',plane25d:true,tutorial:true,
    code:'TUT',codes:['TUT'],area:'Singapore Icons Promenade',street:'Marina Bay',
    length:4000,backgroundHeight:1500,bgGroundDrop:50,floorTop:.849,
    bg:'tut-133',tint:'none',outbound:1,difficulty:1.7,
    nodes:nodes.map(n=>({...n,y:mid})),npcs:[],target:0,
    mobs:['coast-nel-1','coast-nel-2'],boss:null,guardian:null,
    styles:[0,1,0,1],campaign:false,safeHub:true,
    exits:[
      // v50.03: the Skip portal stands ON its high platform (y =
      // SKIP_Y, deck = used from ON the platform, like Pen Ah).
      {x:250,y:SKIP_Y,step:1,dest:0,name:'Punggol Coast',tut:'skip',deck:true},
      {x:3965,y:mid,step:2,dest:0,name:'Punggol Coast',tut:'exit'}
    ],
    artAssets:[['tut-instructor','assets/characters/bodies/p4.webp'],
      ['tut-penah','assets/characters/bodies/p1.webp']]
  }
}

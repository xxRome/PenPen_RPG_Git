// v50.00 (xxRome, Tutorial design chat): Singapore Icons Promenade —
// the tutorial map, placed BEFORE Punggol Coast (NE18). New saves
// spawn here. Type A footprint (4000x1500) on the INTERNATIONAL floor
// model: the painted promenade floor is the ground (floor line row
// 1274, floorTop .849, band 1274-1450) — no SG tiles. One painted
// viewing deck (the Movement lesson) was the only elevated platform
// until v50.03 added the high Skip Tutorial platform above spawn:
// platformsByMap[133] in international-platforms.js.
// v50.12 (xxRome): TUTORIAL v2 — the 10-station tutorial is scrapped.
// Exactly THREE steps remain: switch PenPens, talk to Pen Ah, kill
// the 3 training mobs. Then Kaya Toast x50 + Teh O x50 are granted
// directly and the exit portal unlocks. No Lv2 grant any more —
// players start Punggol Coast at Lv1 with the 50/50 stock.
// Spec: ~/workspace/penpen-quest/tutorial-preview/TUTORIAL_IMPLEMENTATION_SPEC.md
// (the SUPERSEDING BOX at its top). State machine:
// progression/tutorial.js. Dialogs: ui/tutorial-ui.js.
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

// Station layout: x = the station's anchor, gate = the barrier x
// that opens when the station completes. v50.12: only the first
// three stations survive; past the combat gate the whole promenade
// is open and the exit portal waits at the far right.
export const STATIONS=[
  {t:'Switching Classes',x:250,gate:650},
  {t:'Movement',x:1020,gate:1310},
  {t:'Basic Combat',x:1760,gate:2000}
]
export const INSTRUCTOR_X=step=>step===0?370:Math.max(120,STATIONS[Math.min(step,STATIONS.length-1)].x-300)

// SAY[step] is the instructor's line for that step; SAY[3] is the
// completion line (step 3 = all three steps done, portal open).
export const SAY=[
  'Tap your portrait. Pick another PenPen.',
  'Jump onto the deck. Tap Interact.',
  'Face the training mobs. Hold Attack.',
  'Walk right for tips and the exit.'
]

export const SIGNS=[
  {title:'Signboard · Switching Classes',body:'<p>Each PenPen has different skills. Your level and gear carry over.<br>Tap your portrait → pick a PenPen → <b>Play as</b>.</p>'},
  {title:'Signboard · Movement',body:'<p>Jump again in mid-air to reach higher platforms.<br>Hold ↓ and tap Jump to drop through.</p>'},
  {title:'Signboard · Fainting & Resting',body:'<p>Food restores HP. Drinks restore MP.<br>Use supplies in <b>Inventory → Potions</b> or rest at home to recover both.</p>'}
]

export function tutorialZone(){
  // v50.12: the stalls, shop, boards and booths of the removed
  // stations are gone from the zone entirely — they existed only
  // for those stations, so nothing dead is left standing. Only the
  // instructor, Pen Ah and the three surviving signboards remain.
  const nodes=[
    {x:INSTRUCTOR_X(0),service:'tut-instructor',name:'Instructor PenPen',art:'tut-instructor',label:'Instructor'},
    {x:STATIONS[1].x,service:'tut-penah',name:'Avocado Loaf',art:'tut-penah',label:'Avocado Loaf',deck:true}
  ]
  // One signboard per surviving station, hand-placed clear of
  // every prop and portal (portal-audit clean).
  for(const [i,x] of [[0,105],[1,560],[2,1240]])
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

// Changi Airport T3 (v43.11) — the game's first Type C — Interior map
// (master spec §1/§3/§6), built from the T3 implementation pack
// (xxRome, 2026-12-25). Closers-inspired, NOT MapleStory. A SAFE HUB:
// no mobs, no boss, no quota. It gates the international arc and is
// reached through the Changi Airport EWL facade portal once Changi
// Airport EWL is first-cleared (the lock lives in network.js lock()).
//
// Floor model (measured from the shipped panorama, pack §2 — do not
// re-derive): the floor top line sits at 79.1% of the 800px-tall
// background, the floor band is 167px, the ground level (where the
// player stands on the ground) is the MIDDLE of that band, the
// background is offset -84 (bgGroundDrop), and the single shop tier
// sits with its top exactly on the floor top line (elevation 84 in
// world units, i.e. platform y = -84). The tier is one continuous
// piece, x 120 -> 4680, drawn as the background's own floor material
// at 30% opacity (rendering in streets.js), and Down/S drops through.

export const T3_ID=102
export const T3_WORLD={length:4800,height:800,tierY:84,bgDrop:84,platformX:120,platformW:4560}

// The five T3 services. Prices / durations / strengths the pack left
// to implementation are balance calls, flagged in the v43.11 report;
// the lounge fee buys a full restore plus the strongest of the three
// buffs. xxRome correction (2026-12-25, via the T3 chat): the Kopi
// drinks cost 10,000 Tuna each and last 300s (v43.11 shipped 300
// Tuna / 120s); effects unchanged.
export const T3_DRINKS=[
  {key:'matcha',name:'Iced Matcha',price:10000,seconds:300,regen:8,note:'+8 HP/s regeneration for 5 min.'},
  {key:'latte',name:'Iced Latte',price:10000,seconds:300,attack:10,note:'+10% attack for 5 min.'}
]
export const T3_LOUNGE={fee:2000,seconds:600,attack:15,regen:5}
// DFS duty-free discount on the shared consumable catalogue (pack §3
// leaves the exact % to implementation): 25% off, floored at 1 Tuna.
// (xxRome correction 2026-12-25: v43.11 shipped 20%.)
export const DFS_DISCOUNT=.25

// Koo Jii's flight menu (pack §4): all three destinations LOCKED —
// the international maps do not exist yet; unlock conditions are an
// open question for xxRome (pack §7), so nothing here unlocks.
export const T3_DESTINATIONS=[
  {code:'ICN',city:'Seoul',country:'South Korea'},
  {code:'HND',city:'Tokyo',country:'Japan'},
  {code:'PEN',city:'Penang',country:'Malaysia'}
]

// Airport buff helpers — the timers live on the save (s.airportBuffs,
// sanitised in progression restore()). Attack % from the latte and
// Well Rested stack additively; HP regen is a flat HP/s.
export const airportAttackPct=s=>(s.airportBuffs?.latte>0?10:0)+(s.airportBuffs?.well>0?T3_LOUNGE.attack:0)
export const airportRegenPerSecond=s=>(s.airportBuffs?.matcha>0?8:0)+(s.airportBuffs?.well>0?T3_LOUNGE.regen:0)
export function tickAirportBuffs(s,dt){
  if(!s.airportBuffs)return
  for(const k of['matcha','latte','well'])if(s.airportBuffs[k]>0)s.airportBuffs[k]=Math.max(0,s.airportBuffs[k]-dt)
}

// The T3 zone record. Built literally (not via network area()) because
// a Type C interior does not follow the street-map shape: one ghost
// tier instead of platform rows, ground-level signs/station/gate, and
// shop NPCs standing on the tier. districts.js district() returns the
// matching single platform for interior zones.
export function t3Zone(){
  return {
    id:T3_ID,name:'Changi Airport T3',displayName:'Changi Airport T3',code:'T3',codes:['T3'],
    area:'Changi Airport T3',street:'Changi Airport T3',theme:'airport',tint:'none',town:false,difficulty:0,
    // layoutPilot: T3 is the Type C pilot map (born converted, like
    // the EWL maps in v43.00); districts.js never reads it for an
    // interior zone — the interior branch returns first.
    layoutPilot:true,
    interior:true,bg:'changi-t3',length:T3_WORLD.length,backgroundHeight:T3_WORLD.height,bgGroundDrop:T3_WORLD.bgDrop,
    // v45.00: the measured floor model as zone fields (districts.js /
    // streets.js read them for every interior; T3's values unchanged).
    tierY:T3_WORLD.tierY,floorTop:.791,platformX:T3_WORLD.platformX,platformW:T3_WORLD.platformW,
    level:200,population:0,mobs:[],species:[[],[]],styles:[],boss:null,bossName:'',target:0,
    safeHub:true,home:false,restArea:false,restName:'Changi Airport T3',
    campaign:false,left:78,right:null,outbound:1,flavour:'Departure Hall — Entry & Check-in · Retail Street — Green Wall · Boarding Gates',
    exits:[{x:176,y:0,step:-1,name:'Changi Airport EWL'}],
    // Prop art drawn by portals.js (keys resolved through art-cache
    // artAssets): hanging/standing signs on the ground, Koo Jii's
    // check-in station (single entity, badge art reads SARA — pack
    // §7 leaves patching it to xxRome), and the Gate A1 facade.
    t3Props:{
      signs:[{x:600,art:'sign-departures'},{x:2360,art:'sign-gates'},{x:3680,art:'sign-tickets'}],
      station:{x:4404,art:'station-koo-jii'},
      gate:{x:4608,art:'gate-a1'}
    },
    artAssets:[
      ['sign-departures','assets/airport/sign-departures.webp'],
      ['sign-gates','assets/airport/sign-gates.webp'],
      ['sign-tickets','assets/airport/sign-tickets.webp'],
      ['station-koo-jii','assets/airport/station-koo-jii.webp'],
      ['gate-a1','assets/airport/gate-a1.webp'],
      ['pen-dfs','assets/airport/pen-dfs.webp'],
      ['pen-kopi','assets/airport/pen-kopi.webp'],
      ['pen-travel','assets/airport/pen-travel.webp'],
      ['pen-lounge','assets/airport/pen-lounge.webp']
    ],
    // NPC nodes: the four shop PenPens stand ON the tier (y=-84, the
    // platform top), Koo Jii stands on the ground behind his counter.
    // hintTop lifts the liquid-glass hint above each PenPen's head.
    nodes:[
      {shop:'dfs',x:1920,y:-T3_WORLD.tierY,art:'pen-dfs',name:'DFS PenPen',label:'DFS PenPen',hintTop:150},
      {service:'t3-kopi',x:2280,y:-T3_WORLD.tierY,art:'pen-kopi',name:'Kopi PenPen',label:'Kopi PenPen',hintTop:150},
      {shop:'bags',x:2640,y:-T3_WORLD.tierY,art:'pen-travel',name:'Travel PenPen',label:'Travel PenPen',hintTop:150},
      {service:'t3-lounge',x:2976,y:-T3_WORLD.tierY,art:'pen-lounge',name:'Lounge PenPen',label:'Lounge PenPen',hintTop:150},
      {service:'t3-tickets',x:4404,y:0,art:null,name:'🎫 Koo Jii · Ticket Agent',label:'🎫 Koo Jii · Ticket Agent',hintTop:230},
      // v45.00 (pack §1): Gate A1's boarding list — the same ticket
      // menu, opened at the gate itself; owned routes fly from here.
      // x 4704: on the gate facade's right half, far enough from
      // Koo Jii's node that the portal audit's node boxes stay clear.
      {service:'t3-tickets',x:4704,y:0,art:null,name:'✈ Gate A1 · Boarding',label:'✈ Gate A1 · Boarding',hintTop:230}
    ],
    npcs:[]
  }
}

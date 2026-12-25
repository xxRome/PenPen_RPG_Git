// International airports (v45.00) — Type D — Interior (Long) maps
// (master spec §1/§3), built from the v45.00 implementation pack
// (xxRome via the Changi Airport T3 Map chat, 2026-12-25; revised to
// Type D the same day). Each airport is a SAFE HUB at double the Type
// C length (9600x800, one continuous ghost tier x 120 -> 9480),
// reached only by flying from Changi Airport T3 (map 102) with a
// route ticket bought from Koo Jii — hub-and-spoke via T3, no direct
// flights between destination airports. Each airport's far-left
// entrance doors are its CITY portal (Seoul / Tokyo / George Town),
// shown LOCKED: cities are a later phase, no unlock logic here.
//
// Floor model — MEASURED from the composited panoramas (pack §2 —
// do not re-derive, and do NOT reuse T3's constants): each map's
// tier elevation and background offset come from its own floor band
// (ICN 82, HND 93, PEN 86). floorTop is the panorama's floor top
// line as a fraction of its height, used by streets.js to slice the
// ghost tier out of the map's own floor band.
import {T3_ID} from './t3.js'

export const PEN_ID=130
export const HND_ID=131
export const ICN_ID=132
export const AIRPORT_IDS=[PEN_ID,HND_ID,ICN_ID]
// Flights arrive beside the destination gate, facing left (pack §1).
export const AIRPORT_SPAWN_X=9000
// v45.03 (xxRome, via the T3 chat): the return flight lands beside
// Gate A1 (facade/node at x 9330), facing left — the same
// beside-the-gate pattern as the destination arrivals above
// (AIRPORT_SPAWN_X sits ~260 left of each destination gate; 9050
// keeps the same offset from T3's own gate, clear of the facade
// and boarding-node boxes). Before v45.03 returns landed at x 405,
// the v43.11 facade-ride arrival point by the entrance doors.
// v45.05: the Gate A1 facade/node re-centred to x 9250 and lifted
// onto the tier; the return landing keeps x 9050 (now on the tier
// beside the gate — flyTo passes the tier as the spawn height).
// v45.06: the three-area panorama re-centres Gate A1 at x 9200 and
// its painted doorway spans ~8980-9410, so the return landing moves
// to x 8900 — beside the gate, clear of the doorway and the
// boarding-node box, still on the tier.
export const T3_RETURN_X=8900

// Route tickets (pack §1): one-time purchases that permanently
// unlock the route on the save (s.routes, sanitised in progression
// restore()). The prices are the T3 chat's balance calls — xxRome
// has not set them himself; flagged in the v45.00 changelog like
// the v43.11 calls.
export const ROUTES=[
  {code:'PEN',key:'pen',id:PEN_ID,price:50000},
  {code:'HND',key:'hnd',id:HND_ID,price:120000},
  {code:'ICN',key:'icn',id:ICN_ID,price:120000}
]
export const routeByCode=code=>ROUTES.find(r=>r.code===code)
export const ROUTES_BY_ID=Object.fromEntries(ROUTES.map(r=>[r.id,r]))
export const routeOwned=(s,code)=>!!s.routes?.[routeByCode(code)?.key]

// Per-airport layout (pack §2 tables, verbatim): NPC x positions,
// gate positions and the measured floor constants. Shop vendor keys
// resolve in supplies.js (items tagged with the same `shop` key);
// 'dfs' is the shared duty-free vendor (25% off, game.js price()).
const AIRPORTS=[
  {id:PEN_ID,code:'PEN',name:'Penang International Airport',bg:'penang-airport',tier:86,floorTop:.784,
   city:'George Town',gateName:'Gate A4',gateX:9260,
   flavour:'Departure Hall — Nasi Kandar Row · Peranakan Heritage Street · Gate A4',
   // v45.05 (seam-fix pack): the city sign moves 1700 -> 1100 — in
   // the seam-fixed panorama x 1700 is the Nasi Kandar frontage; the
   // Peranakan mural's centre is ~1090, so the sign stands on the
   // mural frontage instead.
   signs:[{x:1100,art:'sign-pen-city'},{x:8400,art:'sign-pen-return'}],
   shops:[
     {shop:'pen-nasikandar',x:1755,art:'pen-pen-nasikandar',name:'Nasi Kandar PenPen'}, // v45.05: seam-pack grid 3600 -> 1755
     {shop:'dfs',x:2700,art:'pen-pen-dutyfree',name:'Duty Free PenPen'}, // v45.05: seam-pack grid 4440 -> 2700
     {shop:'pen-cendol',x:5435,art:'pen-pen-cendol',name:'Cendol PenPen'},
     {shop:'pen-heritage',x:6290,art:'pen-pen-heritage',name:'Heritage PenPen'},
     {shop:'pen-souvenir',x:7150,art:'pen-pen-souvenir',name:'Souvenir PenPen'}
   ]},
  {id:HND_ID,code:'HND',name:'Haneda Airport',bg:'haneda-airport',tier:93,floorTop:.766,
   city:'Tokyo',gateName:'Gate 108',gateX:9288,
   flavour:'Departure Hall — Edo Ko-ji Street · Tea House & Sweets · Gate 108',
   signs:[{x:1700,art:'sign-hnd-city'},{x:8400,art:'sign-hnd-return'}],
   shops:[
     {shop:'hnd-sushi',x:2880,art:'pen-hnd-sushi',name:'Sushi PenPen'},
     {shop:'hnd-ramen',x:4100,art:'pen-hnd-ramen',name:'Ramen PenPen'},
     {shop:'hnd-tea',x:5425,art:'pen-hnd-tea',name:'Tea House PenPen'},
     {shop:'hnd-sweets',x:6300,art:'pen-hnd-sweets',name:'Sweets PenPen'},
     {shop:'hnd-souvenir',x:7190,art:'pen-hnd-souvenir',name:'Souvenir PenPen'}
   ]},
  {id:ICN_ID,code:'ICN',name:'Incheon International Airport',bg:'incheon-airport',tier:82,floorTop:.794,
   city:'Seoul',gateName:'Gate 12',gateX:9240,
   flavour:'Departure Hall — K-Food Row · Traditional Craft Street · Gate 12',
   signs:[{x:1700,art:'sign-icn-city'},{x:8400,art:'sign-icn-return'}],
   shops:[
     {shop:'dfs',x:2840,art:'pen-icn-dutyfree',name:'Duty Free PenPen'}, // v45.05: seam-pack grid 2900 -> 2840
     {shop:'icn-kfood',x:4150,art:'pen-icn-kfood',name:'K-Food PenPen'}, // v45.05: seam-pack grid 3650 -> 4150
     {shop:'icn-craft',x:5375,art:'pen-icn-craft',name:'Traditional Craft PenPen'},
     {shop:'icn-bingsu',x:6200,art:'pen-icn-bingsu',name:'Bingsu Cafe PenPen'},
     {shop:'icn-souvenir',x:7070,art:'pen-icn-souvenir',name:'Souvenir PenPen'}
   ]}
]

// v45.01: the route map reads each destination's city / gate from
// these same records — no city names hardcoded in the UI layer.
export const AIRPORT_INFO=Object.fromEntries(AIRPORTS.map(a=>[a.id,{city:a.city,gateName:a.gateName}]))

// The airport zone record, built literally like t3Zone(): a Type D
// interior does not follow the street-map shape — one ghost tier,
// ground-level signs/gate/city doors, shop NPCs on the tier.
export function airportZone(cfg){
  return {
    id:cfg.id,name:cfg.name,displayName:cfg.name,code:cfg.code,codes:[cfg.code],
    area:cfg.name,street:cfg.name,theme:'airport',tint:'none',town:false,difficulty:0,
    layoutPilot:true,
    interior:true,airport:true,bg:cfg.bg,length:9600,backgroundHeight:800,bgGroundDrop:cfg.tier,
    tierY:cfg.tier,floorTop:cfg.floorTop,platformX:120,platformW:9360,
    level:200,population:0,mobs:[],species:[[],[]],styles:[],boss:null,bossName:'',target:0,
    safeHub:true,home:false,restArea:false,restName:cfg.name,
    campaign:false,left:null,right:null,outbound:-1,flavour:cfg.flavour,
    // step 2: the LOCKED city portal at the far-left entrance doors
    // (lock() answers for it via the exit's city flag — no dest, no
    // unlock logic, cities are a later phase). step 3: the return
    // gate — free, always available, dest T3 (hub-and-spoke).
    // v45.05 (xxRome): the return gate stands ON the tier (y=-tier),
    // aligned with the painted boarding gate in the panorama; the
    // city portal is not a boarding gate and stays at ground level.
    exits:[
      {x:250,y:0,step:2,city:true,name:cfg.city},
      {x:cfg.gateX,y:-cfg.tier,step:3,fly:true,dest:T3_ID,name:'Return to Singapore — Changi T3'}
    ],
    airportProps:{signs:cfg.signs,gateName:cfg.gateName},
    artAssets:[
      ...cfg.signs.map(s=>[s.art,'assets/airport/'+s.art+'.webp']),
      ...cfg.shops.map(n=>[n.art,'assets/airport/'+n.art+'.webp'])
    ],
    nodes:cfg.shops.map(n=>({shop:n.shop,x:n.x,y:-cfg.tier,art:n.art,name:n.name,label:n.name,hintTop:150})),
    npcs:[]
  }
}
export const airportZones=()=>AIRPORTS.map(airportZone)

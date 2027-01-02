// International airports (v45.00) — Type C — Interior (Long) maps
// (master spec §1/§3), built from the v45.00 implementation pack
// (xxRome via the Changi Airport T3 Map chat, 2026-12-25; renumbered
// as Type C in v47). Each airport is a SAFE HUB (9600x800, one continuous ghost tier x 120 -> 9480).
// v56.18 (xxRome): hub-and-spoke via T3 is ABOLISHED — every
// airport (Changi T3 included) flies to every airport with a route
// ticket bought at any boarding gate (Koo Jii / Gate A1 at T3, the
// gate nodes below at the destination airports); flights to
// Singapore are always free. Each airport's far-left
// entrance doors are its CITY portal (Seoul / Tokyo / George Town),
// open to the destination hub in v46.
//
// Floor model — MEASURED from the composited panoramas (pack §2 —
// do not re-derive, and do NOT reuse T3's constants): each map's
// tier elevation and background offset come from its own floor band.
// v49.08: all four airports now use the final T3 floor model
// (ceiling edge row 214, floor line row 676 -> tier 62 / floorTop
// .845), so HND (was 93 / .766) and ICN (was 82 / .794) adopt it too.
// floorTop is the panorama's floor top
// line as a fraction of its height, used by streets.js to slice the
// ghost tier out of the map's own floor band.
import {T3_ID} from './t3.js'

export const PEN_ID=1000
export const HND_ID=2000
export const ICN_ID=3000
export const TPE_ID=4000
export const PVG_ID=5000
export const AIRPORT_IDS=[PEN_ID,HND_ID,ICN_ID,TPE_ID,PVG_ID]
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
// restore()). v56.18: the prices are now xxRome's own calls
// (2026-12-31, superseding the T3 chat's 50k/120k/120k balance
// placeholders) — PEN 200,000 · ICN 1,000,000 · HND 3,000,000 Tuna.
// range is the country's recommended level span, derived from its
// hubs' ranges in the dungeons-*.js data (MY 320–400, KR 400–480,
// JP 480–560); the flight menu reads it from here, never from a
// hardcoded UI string.
export const ROUTES=[
  {code:'PEN',key:'pen',id:PEN_ID,price:200000,city:'Penang',country:'Malaysia',range:[320,400]},
  {code:'HND',key:'hnd',id:HND_ID,price:3000000,city:'Tokyo',country:'Japan',range:[480,560]},
  {code:'ICN',key:'icn',id:ICN_ID,price:1000000,city:'Seoul',country:'South Korea',range:[400,480]},
  // v57.04 (xxRome, Taiwan expansion): TPE ticket 6,000,000 Tuna is
  // xxRome's locked Step 3 price (ladder PEN 200k / ICN 1M / HND 3M
  // / TPE 6M); range is Taiwan's hub span 560-640.
  {code:'TPE',key:'tpe',id:TPE_ID,price:6000000,city:'Taipei',country:'Taiwan',range:[560,640]},
  // v58.00 (xxRome, China expansion): PVG ticket 10,000,000 Tuna is
  // xxRome's locked Step 3 price (ladder PEN 200k / ICN 1M / HND 3M
  // / TPE 6M / PVG 10M); range is China's hub span 640-720.
  {code:'PVG',key:'pvg',id:PVG_ID,price:10000000,city:'Shanghai',country:'China',range:[640,720]}
]
export const routeByCode=code=>ROUTES.find(r=>r.code===code)
export const ROUTES_BY_ID=Object.fromEntries(ROUTES.map(r=>[r.id,r]))
export const routeOwned=(s,code)=>!!s.routes?.[routeByCode(code)?.key]

// v56.18: the flight menu's full destination list — Singapore
// (home base, always free) first, then the three ticketed routes
// in level-range order. app.js renders the menu straight from
// this; SIN carries no ROUTES entry because there is no ticket.
export const FLIGHT_DESTINATIONS=[
  {code:'SIN',id:T3_ID,city:'Singapore',country:'Singapore',range:[1,320]},
  ...[...ROUTES].sort((a,b)=>a.range[0]-b.range[0]).map(r=>({code:r.code,id:r.id,city:r.city,country:r.country,range:r.range}))
]

// Per-airport layout (pack §2 tables, verbatim): NPC x positions,
// gate positions and the measured floor constants. Shop vendor keys
// resolve in supplies.js (items tagged with the same `shop` key);
// 'dfs' is the shared duty-free vendor (25% off, game.js price()).
const AIRPORTS=[
  {id:PEN_ID,code:'PEN',name:'Penang International Airport',bg:'penang-airport',tier:62,floorTop:.845,
   city:'George Town',gateName:'Gate A4',gateX:8840,
   flavour:'Departure Hall — Duty Free · Nasi Kandar Row · Peranakan Heritage Street · Gate A4',
   // v48.00 (xxRome): full panorama redo in the T3 three-area format
   // (General / Retail / Boarding, ratio-locked bands: ceiling edge
   // row 214, floor line row 676 — the T3 floor model, hence tier 62
   // / floorTop .845). Grid-measured from the new art: shops on
   // their painted frontages, Gate A4 on its doorway, city sign
   // just right of the entrance doors; Divider Glassdoors stand on
   // the two seam pillars like T3's.
   // v49.08: depth-redo panorama verified against the grid — NK and
   // Souvenir re-centred on their painted frontages (3640 / 5980),
   // Gate A4 on its painted doorway (8840); the seam pillars measure
   // on the tile strips at 3200 / 6425, so the partitions stand.
   signs:[{x:650,art:'sign-pen-city'},{x:8400,art:'sign-pen-return'}],
   // v49.09: both doors nudged 30px right on xxRome's word.
   partitions:[{x:3305,art:'divider-glassdoor'},{x:6545,art:'divider-glassdoor'}],
   // v56.27 (xxRome, airport shop cleanup): the lineup is FOUR
   // shops — Food / Drinks / Souvenir / Craft. The Duty Free
   // PenPen is REMOVED (DFS stays at T3 only); Heritage is the
   // Craft PenPen (vendor 'craft', Level 300 gear); the Souvenir
   // PenPen is a service node selling the one airport souvenir.
   // v56.29 (xxRome, Duty Free amendment): the STANDING lineup is
   // five stores — Duty Free · Food · Drinks · Heritage · Souvenir.
   // The Duty Free PenPen returns at its pre-v56.27 spot (x 4225)
   // with its retired art, now vendor 'dutyfree' (the new
   // alcohol-only shop, NOT the old 'dfs' catalogue reseller).
   shops:[
     {shop:'pen-nasikandar',x:3640,art:'pen-pen-nasikandar',name:'Nasi Kandar PenPen'},
     {shop:'dutyfree',x:4225,art:'pen-pen-dutyfree',name:'Duty Free PenPen'},
     {shop:'pen-cendol',x:4825,art:'pen-pen-cendol',name:'Cendol PenPen'},
     {shop:'craft',x:5425,art:'pen-pen-heritage',name:'Heritage PenPen'},
     {service:'airport-souvenir',x:5980,art:'pen-pen-souvenir',name:'Souvenir PenPen'}
   ]},
  {id:HND_ID,code:'HND',name:'Haneda Airport',bg:'haneda-airport',tier:62,floorTop:.845,
   city:'Tokyo',gateName:'Gate 108',gateX:9050,
   flavour:'Departure Hall — Edo Ko-ji Street · Duty Free · Tea House & Heritage · Gate 108',
   // v49.08: depth-redo panorama — adopts the T3 floor model (tier
   // 62 / floorTop .845) and the whole grid is re-measured from the
   // new art: the Edo Ko-ji shops sit compact in the retail zone
   // (Sushi 3700, Ramen 4270, Tea 4830, Sweets 5365, Souvenir 5915),
   // Gate 108 on its recessed doorway (9050), city sign just right
   // of the entrance doors (1250), Divider Glassdoors added on the
   // seam pillars (3200 / 6400).
   signs:[{x:1250,art:'sign-hnd-city'},{x:8400,art:'sign-hnd-return'}],
   partitions:[{x:3200,art:'divider-glassdoor'},{x:6400,art:'divider-glassdoor'}],
   // v56.27: FOUR shops — the Ramen PenPen is REMOVED (its
   // Tonkotsu Ramen survives on the Sushi/Food menu); Sweets is
   // the Craft PenPen (vendor 'craft'); Souvenir is a service.
   // v56.29 (xxRome, Duty Free amendment): five-store standing
   // lineup — the Duty Free PenPen stands at the old Ramen bay
   // (x 4270, now the painted DUTY FREE store in the v2 panorama)
   // as vendor 'dutyfree', wearing the T3 DFS PenPen's art; the
   // Sweets PenPen becomes the Japanese Heritage PenPen (new
   // kimono + katanas art, vendor stays 'craft') at the SWEETS
   // bay (x 5365, now the painted HERITAGE store).
   shops:[
     {shop:'hnd-sushi',x:3700,art:'pen-hnd-sushi',name:'Sushi PenPen'},
     {shop:'dutyfree',x:4270,art:'pen-dfs',name:'Duty Free PenPen'},
     {shop:'hnd-tea',x:4830,art:'pen-hnd-tea',name:'Tea House PenPen'},
     {shop:'craft',x:5365,art:'pen-hnd-heritage',name:'Japanese Heritage PenPen'},
     {service:'airport-souvenir',x:5915,art:'pen-hnd-souvenir',name:'Souvenir PenPen'}
   ]},
  {id:ICN_ID,code:'ICN',name:'Incheon International Airport',bg:'incheon-airport',tier:62,floorTop:.845,
   city:'Seoul',gateName:'Gate 12',gateX:8900,
   flavour:'Departure Hall — Duty Free · K-Food Row · Korean Heritage Street · Gate 12',
   // v49.08: depth-redo panorama — adopts the T3 floor model (tier
   // 62 / floorTop .845) and the whole grid is re-measured from the
   // new art (Duty Free 3645, K-Food 4175, Craft 4780, Bingsu 5405,
   // Souvenir 5955), Gate 12 on its painted doorway (8900), city
   // sign just right of the entrance doors (950), Divider
   // Glassdoors added on the seam pillars (3200 / 6400).
   signs:[{x:950,art:'sign-icn-city'},{x:8400,art:'sign-icn-return'}],
   partitions:[{x:3200,art:'divider-glassdoor'},{x:6400,art:'divider-glassdoor'}],
   // v56.27: FOUR shops — the Duty Free PenPen is REMOVED (DFS
   // stays at T3 only); Traditional Craft is the Craft PenPen
   // (vendor 'craft'); Souvenir is a service node.
   // v56.29 (xxRome, Duty Free amendment): five-store standing
   // lineup — the Duty Free PenPen returns at its pre-v56.27 spot
   // (x 3645) with its retired art as vendor 'dutyfree', and the
   // Traditional Craft PenPen is renamed the Korean Heritage
   // PenPen (vendor 'craft' unchanged; its celadon-and-brush art
   // already reads Korean heritage craft, so the art stands).
   shops:[
     {shop:'dutyfree',x:3645,art:'pen-icn-dutyfree',name:'Duty Free PenPen'},
     {shop:'icn-kfood',x:4175,art:'pen-icn-kfood',name:'K-Food PenPen'},
     {shop:'craft',x:4780,art:'pen-icn-craft',name:'Korean Heritage PenPen'},
     {shop:'icn-bingsu',x:5405,art:'pen-icn-bingsu',name:'Bingsu Cafe PenPen'},
     {service:'airport-souvenir',x:5955,art:'pen-icn-souvenir',name:'Souvenir PenPen'}
   ]},
  // v57.04 (xxRome, Taiwan expansion): TPE joins on the same T3
  // floor model (tier 62 / floorTop .845) with the standing
  // five-store lineup (Duty Free / Food / Drinks / Heritage /
  // Souvenir) on the PEN shop grid (v58.06: keeper positions and
  // the gate node re-measured onto the final v4 panorama — see the
  // shops list below); its shopkeepers are the pack's pen-tpe-* set. The pack supplied NO wayfinding sign art and no
  // seam-pillar measurements, so TPE declares no signs/partitions
  // (both are optional in airportZone) — flagged in the v57.04
  // ship report. Gate name is the implementation's pick on the
  // HND numeric pattern (unruled in the pack).
  {id:TPE_ID,code:'TPE',name:'Taipei Taoyuan International Airport',bg:'taipei-airport',tier:62,floorTop:.845,
   city:'Taipei',gateName:'Gate 25',gateX:9400, // v58.06 authorized 2027-01-02: gate node re-centred on the v4 art's painted GATE 25 doorway (spans ~9260-9570, centre ~9400); was 9050 on the v1 art
   flavour:'Departure Hall — Duty Free · Beef Noodle Row · Bubble Tea · Taiwan Heritage · Gate 25',
   signs:[],
   // v58.06 authorized 2027-01-02: shopkeepers moved off the shared
   // PEN grid onto positions measured from the final v4 panorama
   // (fascia edges + sign-text boxes, tolerance +/-25px), so each
   // keeper stands in front of its own painted storefront.
   shops:[
     {shop:'tpe-beefnoodle',x:3335,art:'pen-tpe-beefnoodle',name:'Beef Noodle PenPen'},
     {shop:'dutyfree',x:4235,art:'pen-tpe-dutyfree',name:'Duty Free PenPen'},
     {shop:'tpe-bubbletea',x:5125,art:'pen-tpe-bubbletea',name:'Bubble Tea PenPen'},
     {shop:'craft',x:5975,art:'pen-tpe-heritage',name:'Taiwan Heritage PenPen'},
     {service:'airport-souvenir',x:6820,art:'pen-tpe-souvenir',name:'Souvenir PenPen'}
   ]},
  // v58.00 (xxRome, China expansion): PVG joins on the same T3
  // floor model (tier 62 / floorTop .845) with the standing
  // five-store lineup (Duty Free / Food / Drinks / Heritage /
  // Souvenir) on the TPE shop grid (v58.06: keeper positions
  // re-measured onto the final v5 panorama — see the shops list
  // below); its shopkeepers are the pack's pen-pvg-* set. The pack supplied NO wayfinding sign art and no
  // seam-pillar measurements, so PVG declares no signs/partitions
  // (both are optional in airportZone) — flagged in the v58.00
  // ship report, same handling as TPE. Gate name is the
  // implementation's pick on the HND numeric pattern (unruled).
  {id:PVG_ID,code:'PVG',name:'Shanghai Pudong International Airport',bg:'shanghai-airport',tier:62,floorTop:.845,
   city:'Shanghai',gateName:'Gate 26',gateX:9050, // v58.06: gate node already dead-centre on the v5 art's painted GATE 26 doorway — unchanged
   flavour:'Departure Hall — Duty Free · Peking Duck Row · Baijiu Bar · China Heritage · Gate 26',
   signs:[],
   // v58.06 authorized 2027-01-02: shopkeepers moved off the shared
   // PEN grid onto positions measured from the final v5 panorama
   // (fascia edges + sign-text boxes, tolerance +/-25px), so each
   // keeper stands in front of its own painted storefront.
   shops:[
     {shop:'pvg-pekingduck',x:3415,art:'pen-pvg-pekingduck',name:'Peking Duck PenPen'},
     {shop:'dutyfree',x:4100,art:'pen-pvg-dutyfree',name:'Duty Free PenPen'},
     {shop:'pvg-baijiu',x:4790,art:'pen-pvg-baijiu',name:'Baijiu PenPen'},
     {shop:'craft',x:5440,art:'pen-pvg-heritage',name:'China Heritage PenPen'},
     {service:'airport-souvenir',x:6160,art:'pen-pvg-souvenir',name:'Souvenir PenPen'}
   ]}
]

// v45.01: the route map reads each destination's city / gate from
// these same records — no city names hardcoded in the UI layer.
export const AIRPORT_INFO=Object.fromEntries(AIRPORTS.map(a=>[a.id,{city:a.city,gateName:a.gateName}]))

// The airport zone record, built literally like t3Zone(): a Type C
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
    // step 2: the city portal at the far-left entrance doors —
    // unchanged by the v56.18 rework (first hub of the country
    // only, per xxRome's clarification). The city portal is not a
    // boarding gate and stays at ground level.
    // v56.18 (xxRome): the step-3 return-flight portal exit is
    // GONE. Flights now board at the gate NODE below (service
    // 't3-tickets', the same shape as T3's Gate A1 boarding node),
    // and every airport flies to every airport.
    exits:[
      {x:250,y:0,step:2,city:true,dest:cfg.id+1,name:cfg.city}
    ],
    airportProps:{signs:cfg.signs,gateName:cfg.gateName,...(cfg.partitions?{partitions:cfg.partitions}:{})},
    artAssets:[
      ...cfg.signs.map(s=>[s.art,'assets/airport/'+s.art+'.webp']),
      ...cfg.shops.map(n=>[n.art,'assets/airport/'+n.art+'.webp']),
      ...(cfg.partitions?[['divider-glassdoor','assets/airport/divider-glassdoor.webp']]:[])
    ],
    nodes:[...cfg.shops.map(n=>({...(n.shop?{shop:n.shop}:{service:n.service}),x:n.x,y:-cfg.tier,art:n.art,name:n.name,label:n.name,hintTop:150})),
      // v56.18: the boarding gate node — on the tier at the painted
      // gate, exactly where the old return-flight portal stood. It
      // opens the full flight menu (fly anywhere; unowned routes
      // buyable here too). art:null like T3's Gate A1 node — the
      // gate itself is painted in the panorama, and Koo Jii himself
      // stays at his T3 check-in row.
      {service:'t3-tickets',x:cfg.gateX,y:-cfg.tier,art:null,name:'✈ '+cfg.gateName+' · Boarding',label:'✈ '+cfg.gateName+' · Boarding',hintTop:230}],
    npcs:[]
  }
}
export const airportZones=()=>AIRPORTS.map(airportZone)

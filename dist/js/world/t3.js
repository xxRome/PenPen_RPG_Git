// Changi Airport T3 (v43.11; v45.02) — the game's first Type C —
// Interior map (master spec §1/§3/§6), built from the T3
// implementation pack (xxRome, 2026-12-25). Closers-inspired, NOT
// MapleStory. A SAFE HUB: no mobs, no boss, no quota. It gates the
// international arc and is reached through the Changi Airport EWL
// facade portal once Changi Airport EWL is first-cleared (the lock
// lives in network.js lock()).
//
// v45.02 (T3 redo pack, xxRome via the T3 chat): rebuilt as Type C —
// Interior (Long) with a new panorama modelled on the REAL Terminal
// 3 (louvred butterfly-skylight ceiling, the Green Wall with its
// sandstone waterfall, the SIA check-in row, the Butterfly Garden
// enclosure). Background + geometry + coordinates ONLY: every menu,
// price, buff, Bag, route ticket, the portal lock and the save
// format are exactly as shipped in v43.11/v44.01/v45.00.
//
// Floor model (measured from the panorama — do not re-derive):
// the floor top line is the STOREFRONT THRESHOLD line (the line the
// shopfront bottoms, counter bases and door thresholds all sit on),
// the ground level (where the player stands on the ground) is the
// MIDDLE of the floor band below it, and the single shop tier sits
// with its top exactly on that line (platform y = -tierY). The tier
// is one continuous piece, x 120 -> 9480, drawn as the background's
// own floor material at 30% opacity (rendering in streets.js), and
// Down/S drops through.
//
// v45.05 (xxRome, via the T3 chat — alignment fix on the seam-fixed
// panorama): v45.02's 79.4% reading was taken from the check-in
// KIOSK line, which sits ~20px below the true threshold line, so
// the tier floated under the shopfronts. Re-measured on the
// seam-fixed panorama: the threshold line is at row 616 of 800
// (77.0%) at every storefront (DFS/Kopi/Travel/Lounge/Gate A1 all
// agree within a few px), the floor band is 184px, ground = row 708
// (the band's middle), so tier/bgDrop = (800-616)/2 = 92. (The
// painted kiosk/counter BASES at the check-in row project to ~row
// 672 — foreground perspective, like the shop furniture; the
// threshold line is the floor model's line, as on every interior.)
//
// v45.06 (xxRome, via the T3 chat — implemented in the T3 chat):
// the panorama is regenerated FULLY INDOORS as three areas, one
// generated panel each, with the panel seams engineered onto the
// area boundaries (plain stone columns at x 3200 / 6400):
// GENERAL (0-3200: TERMINAL 3 entrance doors, the Green Wall with
// its sandstone waterfall, the SIA check-in row, ICA immigration —
// IMMIGRATION gantry, steel lane counters 11-13, e-gates),
// RETAIL (3200-6400: DFS / Kopi / Travel / Lounge under one fascia
// rhythm), BOARDING (6400-9600: Butterfly Garden, the window
// stretch with the SIA jet and seat clusters, Gate A1). The floor
// line re-measures at row 676 of 800 (floorTop .845) at every
// storefront, counter and threshold across all three areas, the
// floor band is 124px, ground = row 738, so tier/bgDrop = 62.
// Two GLASS PARTITIONS (xxRome's name call: a full-height glass
// wall with a door, drawn as a prop tile from the approved asset)
// stand on the two area seams, posts on the seam lines. All menus,
// prices, buffs, Bags, route tickets, the portal lock and the save
// format are unchanged.

export const T3_ID=102
export const T3_WORLD={length:9600,height:800,tierY:62,bgDrop:62,platformX:120,platformW:9360}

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
// v56.29 (xxRome, Duty Free amendment): the three intl Duty Free
// alcohol buffs — bag consumables (catalogue in supplies.js) whose
// timers join airportBuffs as duration-seconds, the Kopi/Lounge
// pattern (never session-clock timestamps). The three buffs are
// independent and can run together; re-drinking refreshes the
// duration instead of stacking (source chat proposal, built as
// proposed). Sake's "+10% CDR" reads as +10 percentage points,
// consistent with Soju's pp (flagged in the spec).
export const DUTY_FREE_BUFF_SECONDS=300
export const DUTY_FREE_CRIT_PP=15
export const DUTY_FREE_CDR_PP=10
export const dutyFreeCritPct=s=>s.airportBuffs?.soju>0?DUTY_FREE_CRIT_PP:0
export const dutyFreeCdrPct=s=>s.airportBuffs?.sake>0?DUTY_FREE_CDR_PP:0
// v58.01 (xxRome): Moutai — the fourth shared Duty Free drink —
// adds +5% BASE DAMAGE while its timer runs. It folds into the
// same % layer as power/echo/airportAttackPct in game.js's
// baseDamage getter (NOT the flat attack-buff term), independent
// of the other three buffs, refresh-not-stack like the rest.
export const DUTY_FREE_BASE_DAMAGE_PCT=5
export const dutyFreeBaseDamagePct=s=>s.airportBuffs?.moutai>0?DUTY_FREE_BASE_DAMAGE_PCT:0
// Tiger Beer: +40% of max HP every 3 seconds, expressed per second
// for stepRegeneration's 3s flush clock; separate from Iced
// Matcha's flat +8 HP/s (both can be up — proposal, as proposed).
export const tigerBeerRegenPerSecond=(s,maxHP)=>s.airportBuffs?.beer>0?maxHP*.4/3:0
export function tickAirportBuffs(s,dt){
  if(!s.airportBuffs)return
  for(const k of['matcha','latte','well','beer','soju','sake','moutai'])if(s.airportBuffs[k]>0)s.airportBuffs[k]=Math.max(0,s.airportBuffs[k]-dt) // v58.01: + 'moutai'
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
    // streets.js read them for every interior). v45.02: T3's values
    // are the redo pack's (floorTop .794, tier 82). v45.05: floorTop
    // .770 / tier 92 — the storefront-threshold re-measure above.
    // v45.06: floorTop .845 / tier 62 — the three-area panorama's
    // floor line (row 676), verified at every base across the areas.
    tierY:T3_WORLD.tierY,floorTop:.845,platformX:T3_WORLD.platformX,platformW:T3_WORLD.platformW,
    level:200,population:0,mobs:[],species:[[],[]],styles:[],boss:null,bossName:'',target:0,
    safeHub:true,home:false,restArea:false,restName:'Changi Airport T3',
    campaign:false,left:78,right:null,outbound:1,flavour:'General — Entrance · Green Wall · Check-in · Immigration · Retail — DFS · Kopi · Travel · Lounge · Boarding — Butterfly Garden · Gate A1',
    // v45.02: the return portal stands at the painted TERMINAL 3
    // entrance doors (x 450); spawnX pins EWL arrivals to the same
    // spot (the redo pack's arrival point), read by #arrive through
    // this reverse exit. v45.06: the regenerated panorama paints
    // the entrance doors at the far left (x ~10-320), so the portal
    // and the EWL arrival move to x 200, centred on the doors.
    // v49.09: the entrance portal centres on the depth-redo art's
    // door bank (glass spans x155-475, centre 315; was x200).
    exits:[{x:315,y:0,step:-1,spawnX:315,name:'Changi Airport EWL'}],
    // Prop art drawn by portals.js (keys resolved through art-cache
    // artAssets): hanging/standing signs on the ground, Koo Jii's
    // check-in station (single entity, badge art reads SARA — pack
    // §7 leaves patching it to xxRome), and the Gate A1 facade.
    // v45.02 positions (redo pack table): wayfinding signs respaced
    // along the doubled hall, the station in front of the painted
    // SIA check-in row, Gate A1 on the painted far-right doorway.
    // v45.05: Gate A1 re-centred on the seam-fixed panorama's painted
    // gate (fascia/doorway centre measured at x 9250, was 9330).
    // v45.06 positions (grid-measured from the three-area panorama):
    // the station in front of the painted SIA check-in row (x 2150),
    // Gate A1 on the painted gate (fascia/doorway centre x 9200),
    // signs respaced along the areas, and the two Divider Glassdoor
    // partitions standing on the area seams (x 3200 / 6400).
    // v46.02: the partition asset is xxRome's Divider_GlassDoor —
    // the Entrance-door fin (open sliding doors, panes ~30%
    // opacity, doors ~70%). Its post sits at the asset's centre at
    // full-height draw, so the centres started as the seams
    // themselves (the v45.06 fin's post sat ~151px right of
    // centre, hence the old 3050 / 6250 centres). v46.03 (xxRome):
    // shifted right so each post stands in the middle of the
    // painted stone pillar at its seam — the pillars measure
    // ~3200-3322 (DFS corner) and ~6400-6494 (Butterfly Garden
    // frame) from the seam lines, so the centres are 3260 / 6450.
    // v48.00 (xxRome, held from v46.04/v46.05): nudged right again
    // from his in-game screenshots — +15px both seams, then +10px
    // more on seam 1 only: final centres 3285 / 6465.
    t3Props:{
      signs:[{x:1550,art:'sign-departures'},{x:7600,art:'sign-gates'},{x:8500,art:'sign-tickets'}],
      station:{x:2150,art:'station-koo-jii'},
      gate:{x:9110,art:'gate-a1'},
      // v49.08: depth-redo panorama — partitions re-centred on the
      // new seam pillars (3200 / 6400, measured on the pier faces).
      // v49.09: doors lowered on xxRome's word — left +20px, right
      // +10px (dy = downward draw offset, x unchanged).
      partitions:[{x:3270,art:'divider-glassdoor',dy:50},{x:6465,art:'divider-glassdoor',dy:35}]
    },
    artAssets:[
      ['sign-departures','assets/airport/sign-departures.webp'],
      ['sign-gates','assets/airport/sign-gates.webp'],
      ['sign-tickets','assets/airport/sign-tickets.webp'],
      ['divider-glassdoor','assets/airport/divider-glassdoor.webp'],
      ['station-koo-jii','assets/airport/station-koo-jii.webp'],
      ['gate-a1','assets/airport/gate-a1.webp'],
      ['pen-dfs','assets/airport/pen-dfs.webp'],
      ['pen-kopi','assets/airport/pen-kopi.webp'],
      ['pen-travel','assets/airport/pen-travel.webp'],
      ['pen-lounge','assets/airport/pen-lounge.webp']
    ],
    // NPC nodes: the four shop PenPens stand ON the tier (y=-tierY,
    // the platform top), Koo Jii stands on the ground behind his
    // counter. hintTop lifts the liquid-glass hint above each
    // PenPen's head. v45.02 positions (redo pack table): each shop
    // PenPen in front of its painted storefront in the new panorama.
    // v45.05: each shop PenPen re-centred on its painted storefront
    // in the seam-fixed panorama (grid-measured from the art: DFS
    // fascia/opening centre 4305, Kopi 5475, Travel 6140, Lounge
    // 6670 — the seam pack's grid values for Kopi/Lounge were off
    // their painted centres; Koo Jii's 3260 already centres on the
    // SIA check-in row and stands). v45.05 (Part C, xxRome): the
    // Gate A1 boarding node moves ONTO the tier with the painted
    // gate (y=-tierY), re-centred at 9250.
    // v45.06: every node re-centred on the three-area panorama
    // (grid-measured from the art): the Retail PenPens on their
    // painted storefronts (DFS 3625, Kopi 4430, Travel 5150,
    // Lounge 5950), Koo Jii on the painted SIA check-in row (2150,
    // ground level as ever), the Gate A1 boarding node on the
    // painted gate (9200, on the tier).
    nodes:[
      // v49.08: depth-redo panorama — shop PenPens re-centred on
      // their painted storefronts (DFS 3735, Kopi 4520, Travel
      // 5240, Lounge 5925); Koo Jii's 2150 stands on the SIA row.
      {shop:'dfs',x:3735,y:-T3_WORLD.tierY,art:'pen-dfs',name:'DFS PenPen',label:'DFS PenPen',hintTop:150},
      {service:'t3-kopi',x:4520,y:-T3_WORLD.tierY,art:'pen-kopi',name:'Kopi PenPen',label:'Kopi PenPen',hintTop:150},
      {shop:'bags',x:5240,y:-T3_WORLD.tierY,art:'pen-travel',name:'Travel PenPen',label:'Travel PenPen',hintTop:150},
      {service:'t3-lounge',x:5925,y:-T3_WORLD.tierY,art:'pen-lounge',name:'Lounge PenPen',label:'Lounge PenPen',hintTop:150},
      {service:'t3-tickets',x:2150,y:0,art:null,name:'🎫 Koo Jii · Ticket Agent',label:'🎫 Koo Jii · Ticket Agent',hintTop:230},
      // v45.00 (pack §1): Gate A1's boarding list — the same ticket
      // menu, opened at the gate itself; owned routes fly from here.
      // v45.02: x 9330, centred on the Gate A1 facade/doorway at the
      // far right (Koo Jii's node is 6,000+ px away at the check-in
      // row, so the portal audit's node boxes stay clear).
      {service:'t3-tickets',x:9110,y:-T3_WORLD.tierY,art:null,name:'✈ Gate A1 · Boarding',label:'✈ Gate A1 · Boarding',hintTop:230}
    ],
    npcs:[]
  }
}

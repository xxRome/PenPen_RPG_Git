import {internationalZones} from './international.js'
import {tutorialZone,TUT_ID,tutorialComplete} from './tutorial.js'
import {DUNGEON_HP} from '../progression/dungeon-numbers.js'
import {mobHP,bossHP,mobXP,pacing,EWL_HP_MULTIPLIER,NSL_HP_MULTIPLIER,EARLY_BOSS_HP_MULTIPLIER} from '../progression/balance.js'
import {stations} from './nel.js'
import {circleAreas} from './circle.js'
import {dtlWestAreas,dtlEastAreas,dtlEndLevel} from './downtown-line.js'
import {ewlAreas,ewlEndLevel} from './east-west-line.js'
import {nslAreas,nslEndLevel} from './north-south-line.js'
import {t3Zone,T3_ID} from './t3.js'
import {airportZones} from './airports.js'

export const lines={NE:'#8829ad',CC:'#da7400',DT:'#1257a7',NS:'#cd2438',EW:'#008354',CG:'#008354'}
export const mobNames={}, streetMobs={}
export const bosses={}
const fights={
  outram:   [30,3.3,'outram-nel-boss','Chao Keng Godfather',['outram-nel-1','outram-nel-2']],
  central:  [20,.55,'central-nel-boss','Hougang Mall Tai Tai Empress',['central-nel-1','central-nel-2','chicken','bag']],
  buangkok: [15,.15,'buangkok-nel-boss','Grand Siao Emperor of Buangkok',['buangkok-nel-1','buangkok-nel-2','monitor','barrow']],
  sengkang: [15,.65,'sengkang-nel-boss','Compass One Kiasu Queen',['sengkang-nel-1','sengkang-nel-2','repairbot','train']],
  punggol:  [12,1.1,'punggol-nel-boss','Otter Godfather',['punggol-nel-1','scout','punggol-nel-2','bikebot']],
  coast:    [10,1.7,'coast-nel-boss','Lobang Networking King',['coast-nel-1','coast-nel-2','security','holo']],
  boonkeng: [25,2,'boonkeng-nel-boss','Bendemeer Market Godfather',['boonkeng-nel-1','boonkeng-nel-2','grocery','riverbird']],
  little:   [0,2.2,null,null,['little-nel-1','spices','little-nel-2','tarik']],
  chinatown:[0,2.9,null,null,['chinatown-nel-1','parasol','chinatown-nel-2','angku']],
  quay:     [30,2.6,'quay-nel-boss','Tipsy Bumboat Captain',['quay-nel-1','barrel','quay-nel-2','wisp']]
}
const tutorial={
  buangkok:['loot','Open a chest','Collect a supply chest and inspect your equipment with U. Allocate AP using J.'],
  punggol:['attack','Try basic attack','Face a monster and hold Attack. Attacks follow your facing direction.'],
  coast:['jump','Jump once','Move with Left/Right and jump. Jump again in mid-air for extra height. Hold Attack to hunt.']
}
// Standard sizes are expressed directly in world units; legacy maps retain
// their original 0.75 design-length conversion until individually revamped.
export const mapSizes=Object.freeze(Object.fromEntries(Object.entries({
  A:[4000,1800,3],B:[3200,1800,3],C:[4000,2400,4],D:[2400,1800,3]
}).map(([key,[length,height,levels]])=>[key,Object.freeze({length,height,levels})])))
// v42.00: DTL background heights locked by xxRome — Type A 1500, Type B
// 1800 (was 2250/3000). Lengths and platform levels unchanged.
// v42.05: these unified sizes are also the CCL revamp sizes — a pilot
// entry flagged `unified` resolves its size letter through this table
// instead of the legacy mapSizes, and `preUnifyLength` records the zone
// length it replaces so saves can rescale once (journey.js).
// v42.06: batch C1 unifies as wave 2 (`unifyWave` — wave 1 is the v42.05
// batch below); journey.js advances cclUnifyVersion to 2 and rescales a
// save only when its marker predates the wave that unified its map.
// v42.07: batch C4 unifies as wave 3; the marker advances to 3 under the
// same rule.
// v42.08: batch C5 unifies as wave 4; the marker advances to 4 under the
// same rule. Mountbatten, Stadium and Nicoll Highway were sector
// records, not pilots — they gain minimal pilot entries (size/unified
// fields only, no coins/elite/batch data) so they resolve through
// dtlMapSizes and join the unify migration; their record mapSize
// letters in circle.js move to the new types to match.
// v42.09: batch C2 unifies as wave 5; the marker advances to 5 under
// the same rule. Pasir Panjang and Haw Par Villa keep their 'A' letter
// (now the unified A), Kent Ridge and one-north move 'C' -> 'B'; all
// four keep length 4000. one-north has no cclRevampBatch marker, so its
// batch-marker condition is waived like Labrador's.
// v42.10: batch C6 (final CCL batch) unifies as wave 6; the marker
// advances to 6 under the same rule. Promenade CCL, Dhoby Ghaut CCL,
// Marina Bay and Bayfront move 'C' -> 'B', Bras Basah moves 'B' -> 'A'
// and Esplanade keeps its 'A' letter (now the unified A); Bras Basah
// widens from its legacy 3200 length, the other five keep length 4000.
// All six were sector records, not pilots — they gain minimal pilot
// entries (size/unified fields only, no coins/elite/batch data) so
// they resolve through dtlMapSizes and join the unify migration;
// their record mapSize letters in circle.js move to the new types to
// match, and their batch-marker condition is waived like Labrador's.
// Bayfront stays the mob-free hub — only its art and size change.
// v42.11: NEL revamp batch N4 unifies as wave 7 — the first NEL batch
// to join the unification. HarbourFront NE (harbour) moves 'D' -> 'A'
// (now the unified A) and widens from its legacy 2400 length to 4000;
// it was already a pilot (revampBatch 3, coins 34, no elite slots), so
// its entry gains the unified fields in place and its pilot data is
// untouched. Its platform rows are authored in full at the new level
// count via the NE1 area() call below (the town default pattern plus
// a fourth, progressively centred row — no [30,70] pad). Its batch
// marker is the NEL batch-3 marker, which journey.js snapshots on
// entry (the NEL batch blocks run before the unify block).
// v42.12: NEL revamp batch N2 unifies as wave 8. Hougang Central
// (central, legacy 'B' 3200), Serangoon NE (serangoon, legacy 'D'
// 2400), Boon Keng (boonkeng, legacy 'B' 3200) and Little India NE
// (little, legacy 'D' 2400) all move to the unified Type A; all four
// were already pilots, so their entries gain the unified fields in
// place and their pilot data (coins, elite slots, NEL batch markers)
// is untouched. Their platform rows are authored in full at the new
// level count via the NE area() calls below — the town default
// progression for the two towns (serangoon, little), their existing
// districts patterns pinned in full for the two combat maps (central,
// boonkeng) — no [30,70] pads. central/serangoon carry the NEL
// batch-1 marker and boonkeng the batch-2 marker, read through the
// journey.js entry snapshot like harbour's; little has no batch
// marker, so its guard condition is waived like Labrador's. Little
// India NE also gains its locked third landmark, Mustafa Centre
// (its landmarks list only two until now).
// v42.13: NEL revamp batch N1 unifies as wave 9. Punggol Coast
// (coast, legacy 'B' 3200), Punggol (punggol, legacy 'A' 4000) and
// Sengkang (sengkang, legacy 'A' 4000) move to the unified Type B;
// Buangkok (buangkok, legacy 'B' 3200) moves to the unified Type A.
// All four were already pilots, so their entries gain the unified
// fields in place and their pilot data (coins, elite slots, NEL
// batch markers) is untouched. Their platform rows are authored in
// full at the new level counts via the NE area() calls below — each
// map's districts pattern pinned in full plus a progressively
// centred continuation for the two extra Type B tiers — no [30,70]
// pads. punggol/sengkang/buangkok carry the NEL batch-1 marker,
// read through the journey.js entry snapshot like the other NEL
// waves; coast has no batch marker, so its guard condition is
// waived like Labrador's.
// v42.14: NEL revamp batch N3 unifies as wave 10 — the final revamp
// batch, completing the CCL+NEL unification (all 39 maps). Clarke
// Quay (quay, legacy 'B' 3200) moves to the unified Type B; Dhoby
// Ghaut NE (dhoby, legacy 'B' 3200), Chinatown NE (chinatown, legacy
// 'D' 2400) and Outram Park (outram, legacy 'B' 3200) move to the
// unified Type A. All four were already pilots, so their entries
// gain the unified fields in place and their pilot data (coins,
// elite slots, NEL batch markers) is untouched. Their platform rows
// are authored in full at the new level counts via the NE area()
// calls below — the town default progression for the three towns
// (dhoby, chinatown, outram), quay's districts pattern pinned in
// full plus two progressively centred continuation rows for the
// extra Type B tiers — no [30,70] pads. dhoby/quay/chinatown carry
// the NEL batch-2 marker and outram the batch-3 marker, read
// through the journey.js entry snapshot like the other NEL waves.
// Chinatown NE also gains its locked third landmark, Yue Hwa
// Chinese Products (its landmarks list only two until now).
// v42.19: Type B drops from 6 platform levels to 5 (xxRome) — height
// and length are unchanged, only the level count. Every Type B map's
// authored rows lose their top row (network.js NEL calls, circle.js
// records, downtown-line.js records), so the surviving five tiers sit
// at the same heights as before and the top tier is now the old fifth.
// Maps whose coin yield was not already pinned gain a coinCount pin
// (the six CCL sector records below via their minimal pilot entries,
// the DTL fork records via a record field) so district() preserves
// their exact coin counts across the row removal. Type A is
// untouched. Saves standing on a removed sixth tier land at street
// level via the typeBLevelsVersion migration in journey.js.
export const dtlMapSizes=Object.freeze({A:Object.freeze({length:4000,height:1500,levels:4}),B:Object.freeze({length:4000,height:1800,levels:5})})
// v42.36: platform-layout rollout Batch 2 — every remaining CCL
// pilot entry below carries a levels override at its rollout tier
// count (Type A 3 / Type B 4), the same mechanism as the v42.33
// esplanade pilot override; the maps' records in circle.js carry
// the seeded rows, spacing (185 campaign / 195 town) and the
// layoutPilot + layoutRollout:2 flags. Esplanade (levels:3, pilot)
// and Bayfront (levels:1, safe pilot) are NOT part of this batch.
const pilotMaps=Object.freeze({
  bishan:{size:'A',unified:true,preUnifyLength:4000,coins:53,eliteSlots:[56,69],cclRevampBatch:3,levels:3},
  lorong:{size:'A',unified:true,preUnifyLength:3200,unifyWave:3,coins:64,eliteSlots:[68],cclRevampBatch:3,levels:3},
  'serangoon-cc':{size:'B',unified:true,preUnifyLength:4000,unifyWave:3,coins:52,eliteSlots:[58,71],cclRevampBatch:3,levels:4},
  taiseng:{size:'B',unified:true,preUnifyLength:4000,unifyWave:3,coins:69,eliteSlots:[72],cclRevampBatch:3,levels:4},
  macpherson:{size:'A',unified:true,preUnifyLength:3200,unifyWave:3,coins:52,eliteSlots:[62,75],cclRevampBatch:3,levels:3},
  paya:{size:'B',unified:true,preUnifyLength:4000,unifyWave:4,coins:53,eliteSlots:[63,77],cclRevampBatch:3,levels:4},
  mountbatten:{size:'A',unified:true,preUnifyLength:3200,unifyWave:4,levels:3},
  stadium:{size:'B',unified:true,preUnifyLength:4000,unifyWave:4,coins:108,levels:4},
  nicoll:{size:'B',unified:true,preUnifyLength:4000,unifyWave:4,coins:111,levels:4},
  promenade:{size:'B',unified:true,preUnifyLength:4000,unifyWave:6,coins:88,levels:4},
  // v42.33: esplanade joins the platform-layout pilot — levels:3 is
  // its pilot tier count (Type A pilot spec), below the Type A default.
  esplanade:{size:'A',unified:true,preUnifyLength:4000,unifyWave:6,levels:3},
  bras:{size:'A',unified:true,preUnifyLength:3200,unifyWave:6,levels:3},
  'dhoby-cc':{size:'B',unified:true,preUnifyLength:4000,unifyWave:6,coins:88,levels:4},
  marina:{size:'B',unified:true,preUnifyLength:4000,unifyWave:6,coins:89,levels:4},
  // v42.33: bayfront joins the platform-layout pilot as a SAFE map —
  // levels:1 (one elevated tier only); its coins pin is ignored under
  // the pilot (district() empties pilot coins).
  bayfront:{size:'B',unified:true,preUnifyLength:4000,unifyWave:6,coins:84,levels:1},
  hawpar:{size:'A',unified:true,preUnifyLength:4000,unifyWave:5,coins:67,eliteSlots:[60],cclRevampBatch:2,levels:3},
  kent:{size:'B',unified:true,preUnifyLength:4000,unifyWave:5,coins:70,eliteSlots:[57,64],cclRevampBatch:2,levels:4},
  buona:{size:'B',unified:true,preUnifyLength:4000,coins:52,eliteSlots:[49,60],cclRevampBatch:2,levels:4},
  holland:{size:'A',unified:true,preUnifyLength:3200,coins:60,eliteSlots:[65],cclRevampBatch:2,levels:3},
  botanic:{size:'A',unified:true,preUnifyLength:4000,coins:52,eliteSlots:[56,68],cclRevampBatch:2,levels:3},
  'harbour-cc':{size:'B',unified:true,preUnifyLength:4000,unifyWave:2,coins:63,eliteSlots:[44, 49],cclRevampBatch:1,levels:4},
  'keppel':{size:'A',unified:true,preUnifyLength:4000,unifyWave:2,coins:64,eliteSlots:[49],cclRevampBatch:1,levels:3},
  'telok':{size:'B',unified:true,preUnifyLength:4000,unifyWave:2,coins:57,eliteSlots:[51],cclRevampBatch:1,levels:4},
  'pasir':{size:'A',unified:true,preUnifyLength:4000,unifyWave:5,coins:64,eliteSlots:[56],cclRevampBatch:1,levels:3},
  outram:{size:'A',unified:true,preUnifyLength:3200,unifyWave:10,coins:38,eliteSlots:[56,61,68,74],revampBatch:3,levels:3,landmarks:['Singapore General Hospital','Police Cantonment Complex',"Pearl’s Hill City Park"]},
  // v42.26: harbour carries a per-map levels override (2, below the
  // Type A default of 4) — see the pilot platformLevels line in area().
  // v42.35: the platform-layout rollout's safe-map rule supersedes it
  // to 1 — see the rollout note at the stages list below.
  harbour:{size:'A',unified:true,preUnifyLength:2400,unifyWave:7,coins:34,eliteSlots:[],revampBatch:3,levels:1,landmarks:['VivoCity','HarbourFront Centre']},
  boonkeng:{size:'A',unified:true,preUnifyLength:3200,unifyWave:8,coins:63,eliteSlots:[57],revampBatch:2,levels:3,landmarks:['Bendemeer Market and Food Centre','Kallang River','Boon Keng HDB blocks']},
  dhoby:{size:'A',unified:true,preUnifyLength:3200,unifyWave:10,coins:40,eliteSlots:[],revampBatch:2,levels:1,landmarks:['Plaza Singapura','The Cathay','Istana Park']},
  quay:{size:'B',unified:true,preUnifyLength:3200,unifyWave:10,coins:74,eliteSlots:[63,66],revampBatch:2,levels:4,landmarks:['Riverside shophouses','Read Bridge','Clarke Quay waterfront']},
  chinatown:{size:'A',unified:true,preUnifyLength:2400,unifyWave:10,coins:38,eliteSlots:[],revampBatch:2,levels:3,landmarks:['Buddha Tooth Relic Temple','People’s Park Complex','Yue Hwa Chinese Products']},
  punggol:{size:'B',unified:true,preUnifyLength:4000,unifyWave:9,coins:78,eliteSlots:[51],revampBatch:1,levels:4,landmarks:['Waterway Point','Punggol Waterway Park','SAFRA Punggol']},
  // v42.33: sengkang and buangkok join the platform-layout pilot —
  // levels are their pilot tier counts (Type B pilot 4, Type A pilot
  // 3); their coins pins are ignored under the pilot.
  sengkang:{size:'B',unified:true,preUnifyLength:4000,unifyWave:9,coins:85,eliteSlots:[55,60],revampBatch:1,levels:4,landmarks:['Compass One','Sengkang Riverside Park','Sengkang General Hospital']},
  buangkok:{size:'A',unified:true,preUnifyLength:3200,unifyWave:9,coins:54,eliteSlots:[28,29],revampBatch:1,levels:3,landmarks:['Institute of Mental Health','Kampong Lorong Buangkok','Sengkang Grand Mall']},
  central:{size:'A',unified:true,preUnifyLength:3200,unifyWave:8,coins:65,eliteSlots:[41],revampBatch:1,levels:3,landmarks:['Hougang Mall','Hougang Central Bus Interchange','Hougang Central HDB blocks']},
  serangoon:{size:'A',unified:true,preUnifyLength:2400,unifyWave:8,coins:32,eliteSlots:[],revampBatch:1,levels:1,landmarks:['NEX','Serangoon MRT interchange','Serangoon Central HDB estate']},
  labrador:{size:'A',unified:true,preUnifyLength:4000,unifyWave:2,coins:70,landmarks:["Dragon's Teeth Gate",'Berlayer Creek','Fort Labrador'],levels:3},
  coast:{size:'B',unified:true,preUnifyLength:3200,unifyWave:9,coins:66,levels:4,landmarks:['Punggol Digital District','SIT Campus','Punggol Coast Mall']},
  onenorth:{size:'B',unified:true,preUnifyLength:4000,unifyWave:5,coins:64,landmarks:['Fusionopolis','Biopolis','Mediapolis'],levels:4},
  little:{size:'A',unified:true,preUnifyLength:2400,unifyWave:8,coins:32,levels:3,landmarks:['Tekka Centre','Sri Veeramakaliamman Temple','Mustafa Centre']}
})
function area(code,bg,length,theme,options={}){
  // v44.03: a caller that knows its record's id (nslArea) resolves by
  // id first — code lookup alone collides at Marina Bay, where the
  // shipped CCL record (id 31) itself carries code NS27 and would
  // otherwise lend the NSL zone its name, town data and level count.
  const record=(options.recordId!=null?nslAreas.find(v=>v.id===options.recordId):null)??stations.find(v=>v.code===code)??circleAreas.find(v=>v.code===code)??dtlWestAreas.find(v=>v.code===code)??dtlEastAreas.find(v=>v.code===code)??ewlAreas.find(v=>v.code===code)??nslAreas.find(v=>v.code===code)
  const [target=0,difficulty=0,guardian,boss,mobs=[]]=fights[bg]||[]
  const previousLength=Math.round(length*.75),pilot=pilotMaps[bg],size=((options.dtl||options.ewl||options.nsl||pilot?.unified)?dtlMapSizes:mapSizes)[record.mapSize??pilot?.size]
  length=size?.length??previousLength
  const spreadOptions={...options};delete spreadOptions.recordId // the lookup key is not zone data
  const zone={...record,area:record.name,street:record.name,bg,length,theme,tint:'none',
    codes:record.codes??(code?[code]:[]),town:!!record.transfers,lesson:tutorial[bg],
    target,difficulty,guardian,boss,mobs,nodes:[],...spreadOptions}
  // Newly activated districts already use exact world units; no legacy resize.
  if(record.mapSize)Object.assign(zone,{mapSize:record.mapSize,backgroundHeight:size.height,platformLevels:size.levels})
  // v42.33: a record may pin its own platformLevels (Expo, a
  // platform-layout pilot map: Type B pilot spec is 4 tiers, below
  // the Type B default of 5). Only pilot records carry the field.
  if(record.platformLevels!=null)zone.platformLevels=record.platformLevels
  // v42.26: a pilot may override its size's level count (pilot.levels);
  // first used by HarbourFront NE (2 levels instead of Type A's 4).
  // v42.35: the platform-layout rollout gives every Batch 1 NEL pilot
  // entry a levels override at its rollout tier count (A 3 / B 4 /
  // safe 1; HarbourFront NE's v42.26 override is superseded to 1).
  if(pilot)Object.assign(zone,{mapSize:pilot.size,backgroundHeight:size.height,platformLevels:pilot.levels??size.levels,
    previousLength,coinCount:pilot.coins,landmarks:pilot.landmarks??zone.landmarks,
    ...(pilot.unified?{preUnifyLength:pilot.preUnifyLength,...(pilot.unifyWave?{unifyWave:pilot.unifyWave}:{})}:{})})
  // v50.02: Punggol Coast SG-regen pilot (xxRome, SG Map Regen chat) —
  // coast ONLY: the regenerated 4000x1700 panorama paints its own
  // ground (floor line row 1474, band 1474-1650, front strip 1650-1700);
  // backgroundHeight 1700 + bgGroundDrop 50 lands the front edge (row
  // 1650) exactly on ground level y=0, and paintedGround makes
  // paintStreet skip the code-drawn pavement tile (render-only).
  // v50.13: NEL full regen, Korea realistic grade (xxRome, SG Map
  // Regen chat) — the pilot recipe extends to all 14 NEL maps: each
  // regenerated panorama paints its own ground (floor line at H-276,
  // 226-deep band, 50px front strip; Clarke Quay's band is 276 in-art
  // on the same values), so every NEL zone takes the SG heights
  // (Type A 1400 / Type B 1700) + bgGroundDrop 50 + paintedGround.
  // Hougang Village's stages-list pin (backgroundHeight 2250) is
  // superseded here to 1400.
  const nelRegen={coast:1700,punggol:1700,sengkang:1700,quay:1700,buangkok:1400,hougang:1400,central:1400,serangoon:1400,boonkeng:1400,little:1400,dhoby:1400,chinatown:1400,outram:1400,harbour:1400}
  if(nelRegen[bg]!=null)Object.assign(zone,{backgroundHeight:nelRegen[bg],bgGroundDrop:50,paintedGround:true})
  // v50.30: SG background offset pilot (xxRome, Redo SG maps
  // background offset chat) — punggol + central ONLY: first maps
  // under the new SG spec (bottom edge = 0: floor area 0-160,
  // landmark zone 160-900, sky above), so their art is placed 60px
  // lower than the regen set: bgGroundDrop 110 instead of 50.
  // backgroundHeight + paintedGround stay as the NEL regen set
  // them; every other SG zone keeps bgGroundDrop 50.
  // v50.34: NEL offset rollout (xxRome, same chat) — the remaining
  // 13 NEL zones join the pilot under the new spec, so ALL 14 NEL
  // zones now take bgGroundDrop 110 (central's art is also swapped
  // to the deeper-floor v2r; its drop was already 110).
  // v50.36: Hougang Village's panorama is now the CLEAN v5r version
  // (no PenPens in the art) — the v50.34 v6r PenPen-baked version is
  // superseded; the 9 PenPens live in the Village as foreground NPC
  // residents instead (see the zone.home block below).
  // v50.42: CCL offset part 1 (xxRome, same chat) — 15 CCL zones
  // (bras, esplanade, promenade, stadium, paya, macpherson, bishan,
  // botanic, holland, hawpar, labrador, keppel, pasir, lorong,
  // mountbatten) join the pilot under the new spec with their
  // offset art installed; the other 11 CCL zones keep their current
  // art at bgGroundDrop 50 until part 2.
  // v50.50: CCL full-180 (xxRome, same chat) — all 26 CCL zones now
  // carry floor-180 offset art (the 15 part-1 zones fully redone
  // from their floor-160 versions, Nicoll Highway redone for
  // fidelity, the 10 part-2 finals as approved), so the remaining
  // 11 part-2 zones (buona, onenorth, kent, harbour-cc, marina,
  // bayfront, telok, serangoon-cc, taiseng, nicoll, dhoby-cc) join
  // the pilot at bgGroundDrop 110. Every CCL zone is now at 110.
  // v51.00: DTL/EWL/NSL locked-template redo (xxRome, same chat) —
  // all 84 DTL (ids 45-76), EWL (ids 77-101) and NSL (ids 103-129)
  // backgrounds redone to the locked template (floor upper edge
  // exactly 180 from the bottom edge, landmark tops <=900 target /
  // 930 hard cap, tiered landmarks, varied lighting, geography-true
  // backdrops; batch-verified + centrally template-checked 84/84),
  // so all 84 zones join the pilot at bgGroundDrop 110. With this,
  // every SG campaign zone sits at drop 110 on floor-180 art; the
  // drop stays 110 for every offset map (no 130 anywhere).
  const offsetPilot={punggol:110,central:110,coast:110,sengkang:110,quay:110,buangkok:110,hougang:110,serangoon:110,boonkeng:110,little:110,dhoby:110,chinatown:110,outram:110,harbour:110,bras:110,esplanade:110,promenade:110,stadium:110,paya:110,macpherson:110,bishan:110,botanic:110,holland:110,hawpar:110,labrador:110,keppel:110,pasir:110,lorong:110,mountbatten:110,buona:110,onenorth:110,kent:110,'harbour-cc':110,marina:110,bayfront:110,telok:110,'serangoon-cc':110,taiseng:110,nicoll:110,'dhoby-cc':110,downtown:110,'telok-ayer':110,'chinatown-dtl':110,'fort-canning':110,bencoolen:110,'jalan-besar':110,bendemeer:110,'geylang-bahru':110,mattar:110,'macpherson-dtl':110,ubi:110,'kaki-bukit':110,'bedok-north':110,'bedok-reservoir':110,tampines:110,'upper-changi':110,expo:110,'promenade-dtl':110,bugis:110,rochor:110,'little-india-dtl':110,newton:110,stevens:110,'botanic-dtl':110,'tan-kah-kee':110,'sixth-avenue':110,'king-albert-park':110,'beauty-world':110,hume:110,hillview:110,cashew:110,'bukit-panjang':110,'expo-ewl':110,'changi-airport':110,'pasir-ris':110,'tampines-ewl':110,simei:110,'tanah-merah':110,bedok:110,kembangan:110,eunos:110,'paya-lebar-ewl':110,aljunied:110,kallang:110,lavender:110,'bugis-ewl':110,'city-hall-ewl':110,'raffles-place-ewl':110,'tanjong-pagar':110,'tiong-bahru':110,redhill:110,queenstown:110,commonwealth:110,'buona-vista-ewl':110,dover:110,clementi:110,'jurong-east-ewl':110,'jurong-east-nsl':110,'bukit-batok':110,'bukit-gombak':110,'choa-chu-kang':110,'yew-tee':110,kranji:110,marsiling:110,'woodlands-nsl':110,admiralty:110,sembawang:110,canberra:110,yishun:110,khatib:110,'yio-chu-kang':110,'ang-mo-kio':110,'bishan-nsl':110,braddell:110,'toa-payoh':110,novena:110,'newton-nsl':110,orchard:110,somerset:110,'dhoby-nsl':110,'city-hall-nsl':110,'raffles-place-nsl':110,'marina-bay-nsl':110,'marina-south-pier':110}
  // NOTE: the pilot override is APPLIED after the line regen blocks
  // below (they Object.assign bgGroundDrop 50 over it) — see the
  // application line after nslRegen.
  // v50.14: CCL full regen, Korea realistic grade (xxRome, SG Map
  // Regen chat) — the same recipe extends to all 26 CCL maps: each
  // regenerated panorama paints its own ground (floor line at H-276,
  // 226-deep band, 50px front strip), so every CCL zone takes the SG
  // heights (Type A 1400 / Type B 1700) + bgGroundDrop 50 +
  // paintedGround. Bayfront (the mob-free interchange hub) takes the
  // same ground treatment; its portals/interchange are untouched.
  const cclRegen={'dhoby-cc':1700,bras:1400,esplanade:1400,promenade:1700,nicoll:1700,stadium:1700,mountbatten:1400,paya:1700,macpherson:1400,taiseng:1700,'serangoon-cc':1700,lorong:1400,bishan:1400,botanic:1400,holland:1400,buona:1700,onenorth:1700,kent:1700,hawpar:1400,pasir:1400,labrador:1400,telok:1700,'harbour-cc':1700,keppel:1400,marina:1700,bayfront:1700}
  if(cclRegen[bg]!=null)Object.assign(zone,{backgroundHeight:cclRegen[bg],bgGroundDrop:50,paintedGround:true})
  // v50.16: DTL full regen, Korea realistic grade (xxRome, SG Map
  // Regen chat) — the same recipe extends to all 32 DTL maps (West
  // fork ids 62-76 + East fork ids 45-61): each regenerated panorama
  // paints its own ground (floor line at H-276, 226-deep band, 50px
  // front strip), so every DTL zone takes the SG heights (Type A
  // 1400 / Type B 1700) + bgGroundDrop 50 + paintedGround. Downtown's
  // Bayfront-gated unlock and Tampines' safe-hub function are
  // untouched; platform slabs, portals and chests stay.
  const dtlRegen={'promenade-dtl':1700,bugis:1400,rochor:1400,'little-india-dtl':1700,newton:1400,stevens:1400,'botanic-dtl':1700,'tan-kah-kee':1400,'sixth-avenue':1400,'king-albert-park':1700,'beauty-world':1400,hume:1400,hillview:1400,cashew:1400,'bukit-panjang':1700,downtown:1400,'telok-ayer':1400,'chinatown-dtl':1700,'fort-canning':1700,bencoolen:1400,'jalan-besar':1400,bendemeer:1700,'geylang-bahru':1400,mattar:1400,'macpherson-dtl':1700,ubi:1700,'kaki-bukit':1700,'bedok-north':1400,'bedok-reservoir':1400,tampines:1700,'upper-changi':1400,expo:1700}
  if(dtlRegen[bg]!=null)Object.assign(zone,{backgroundHeight:dtlRegen[bg],bgGroundDrop:50,paintedGround:true})
  // v50.18: EWL full regen, Korea realistic grade (xxRome, SG Map
  // Regen chat) — the same recipe extends to all 25 EWL maps (ids
  // 77-101, incl. Changi Airport EWL): each regenerated panorama
  // paints its own ground (floor line at H-276, 226-deep band, 50px
  // front strip), so every EWL zone takes the SG heights (Type A
  // 1400 / Type B 1700) + bgGroundDrop 50 + paintedGround. Expo EWL's
  // safe-hub function, the Grab one-way, the line transfers and the
  // Changi T3 facade portal lock are untouched; platform slabs,
  // portals and chests stay.
  const ewlRegen={'expo-ewl':1400,'changi-airport':1700,'pasir-ris':1700,'tampines-ewl':1700,simei:1400,'tanah-merah':1400,bedok:1400,kembangan:1400,eunos:1400,'paya-lebar-ewl':1700,aljunied:1400,kallang:1700,lavender:1400,'bugis-ewl':1700,'city-hall-ewl':1700,'raffles-place-ewl':1700,'tanjong-pagar':1400,'tiong-bahru':1400,redhill:1400,queenstown:1400,commonwealth:1400,'buona-vista-ewl':1700,dover:1400,clementi:1700,'jurong-east-ewl':1700}
  if(ewlRegen[bg]!=null)Object.assign(zone,{backgroundHeight:ewlRegen[bg],bgGroundDrop:50,paintedGround:true})
  // v50.19: NSL full regen, Korea realistic grade (xxRome, SG Map
  // Regen chat) — the same recipe extends to all 27 NSL maps (ids
  // 103-129), the final SG line: each regenerated panorama paints its
  // own ground (floor line at H-276, 226-deep band, 50px front strip),
  // so every NSL zone takes the SG heights (Type A 1400 / Type B 1700)
  // + bgGroundDrop 50 + paintedGround. All NSL maps stay combat (no
  // safe hub), the centre-Tier-1 transfers/special exits, the Tier 1
  // town totems, Marina South Pier's clean terminus and the Jurong
  // East EWL transfer entry are untouched; platform slabs, portals
  // and chests stay. With this, all 124 SG campaign maps are
  // regenerated (paintedGround stages: 14+26+32+25+27).
  const nslRegen={'jurong-east-nsl':1700,'bukit-batok':1400,'bukit-gombak':1400,'choa-chu-kang':1700,'yew-tee':1400,kranji:1400,marsiling:1400,'woodlands-nsl':1700,admiralty:1400,sembawang:1400,canberra:1400,yishun:1700,khatib:1400,'yio-chu-kang':1400,'ang-mo-kio':1700,'bishan-nsl':1700,braddell:1400,'toa-payoh':1700,novena:1400,'newton-nsl':1400,orchard:1700,somerset:1400,'dhoby-nsl':1700,'city-hall-nsl':1700,'raffles-place-nsl':1700,'marina-bay-nsl':1700,'marina-south-pier':1700}
  if(nslRegen[bg]!=null)Object.assign(zone,{backgroundHeight:nslRegen[bg],bgGroundDrop:50,paintedGround:true})
  // v50.42: the offsetPilot override (table above) applies LAST, so
  // it wins over every line regen block's bgGroundDrop 50.
  if(offsetPilot[bg]!=null)zone.bgGroundDrop=offsetPilot[bg]
  if(pilot?.revampBatch)Object.assign(zone,{revampBatch:pilot.revampBatch,eliteSlots:pilot.eliteSlots})
  if(pilot?.cclRevampBatch)Object.assign(zone,{cclRevampBatch:pilot.cclRevampBatch,eliteSlots:pilot.eliteSlots})
  if(bg==='outram'){zone.species=['Chao Keng MC King',"MC King's Wheelchair Throne"];zone.styles=[0,1]}
  if(!zone.campaign&&!zone.home&&zone.mobs.length&&bg!=='outram'){
    // Preserve the first local and one contrasting movement style.
    const keep=[0,zone.circle||['little','quay','punggol','chinatown'].includes(bg)?2:1]
    zone.mobs=keep.map(i=>zone.mobs[i])
    zone.species=keep.map(i=>zone.species[i])
    zone.styles=keep.map(i=>[0,3,2,1][i])
  }
  if(zone.boss)bosses[zone.guardian]=zone.boss
  zone.mobs.forEach((k,i)=>{
    const dict=zone.home?streetMobs:mobNames
    dict[k]=zone.species[i+(zone.home?1:0)]
  })
  if(zone.town){
    const signs=[...(zone.transfers||[])]
    if(zone.terminal==='CC')signs.push({code:'CC1',name:'Terminus',terminal:true})
    // Reserve the existing transfer columns. All retail counters face the street.
    const mid=Math.floor(signs.length/2)
    zone.nodes=signs.map((n,i)=>{
      const column=i<mid?i:i+1
      return {...n,x:Math.round((column+1)*length/(signs.length+2)),y:column%2?-328:-492}
    })
    const stores=[['hp','Hawker stall'],['mp','Drinks stall']]
    if(bg!=='little')stores.push(['weapon','PenPen Armoury'],['clothing','Uniqlo'])
    stores.forEach(([shop,name],i)=>zone.nodes.push({
      shop,name,x:Math.round(length/2+(i-(stores.length-1)/2)*300),y:0
    }))
  }
  if(zone.safeHub)zone.nodes.push({service:'rest',name:'Tampines Rest Area',x:700,y:0})
  if(zone.home){
    // v50.36: home layout respacing (xxRome, Designing the home map
    // chat) — the four home services take their approved x.
    // v50.41: the storefronts spread further to near-even ~440
    // spacing (xxRome, same chat) — services and shops below.
    const services=[['rest','Family Home',550],['gear','Enhancement Workshop',990],['training','Training Grounds',3190],['board','Adventure Board',3520]]
    services.forEach(([service,name,x])=>zone.nodes.push({service,name,x,y:0}))
    // v50.36: the generic town store loop above keeps its formula
    // (every other town's nodes stay byte-identical); the home shops
    // are pinned by key to their approved x after the fact.
    const homeShopX={hp:1430,mp:1870,weapon:2310,clothing:2750}
    for(const n of zone.nodes)if(n.shop&&homeShopX[n.shop]!=null)n.x=homeShopX[n.shop]
    // v50.36: the 9 PenPens live in the Village as foreground NPC
    // residents (canonical body sprites, drawn by portals.js; the
    // clean v5r panorama has none baked in). Their talk nodes join
    // zone.nodes so the standard at()/interact() path finds them —
    // the deck pair carry deck:true, so they are used from ON the
    // platform, like the tutorial deck node. No collision, no
    // combat/shop function: talking opens a name + line panel.
    // v50.41: ALL 9 residents move up to the 1st platform tier
    // (xxRome, same chat) — every talk node is deck:true at y -195,
    // west slab: Penman/Pendy + the Ah Pen family (clear of the
    // tier chest at 1360); east slab: Pengu/Pengy + the kids
    // (unchanged). No ground talk nodes remain in the Village.
    // Gate adjustment within v50.41: the pack's Kujipen x (1735)
    // put his 68-wide sprite 20px INSIDE Pen Ah's (centres 74 apart,
    // half-widths 34+60) — the portal audit flagged a 20x56px body
    // overlap. Kujipen sits at 1703 instead: exactly the 12px gap
    // the pack's other pairs use, on both sides (Ah Pen's right edge
    // 1657, Pen Ah's left edge 1749), and the family group span is
    // unchanged (1531-1869). One number moved; xxRome's call to
    // revert if he preferred the tuck.
    zone.residents=[
      {hero:4,name:'Sleepy Penpen',x:433,y:-195,deck:true,line:"Director of Sleep Operations reporting. The bench is at full capacity: me."},
      {hero:5,name:'Ribbon Penpen',x:572,y:-195,deck:true,line:"I practised my ribbon dance here this morning. The park stone was my audience."},
      {hero:0,name:'Banana Loaf',x:1594,y:-195,deck:true,line:"Welcome home! Banana's on my head, everything's in order."},
      {hero:2,name:"Ah Pen & Pen Ah's Son",x:1703,y:-195,deck:true,line:"kuji?? …I live here too. I'm just small."},
      {hero:1,name:'Avocado Loaf',x:1809,y:-195,deck:true,line:"Home sweet home. Avocado secured, family accounted for."},
      {hero:6,name:'Big blue Penpen',x:2368,y:-195,deck:true,line:"The drinks stall knows my order. Glacier-cold, obviously."},
      {hero:7,name:'Big pink Penpen',x:2531,y:-195,deck:true,line:"I saved you a slice of cake. It's by the drinks stall. Probably."},
      {hero:3,name:'Headphone Penpen',x:3359,y:-195,deck:true,line:"We claimed the deck! Best view in the whole village."},
      {hero:8,name:'Mini Penpen, Pink Suit',x:3450,y:-195,deck:true,line:"I can see the whole park from up here. Even the stone sign."}
    ]
    for(const r of zone.residents)zone.nodes.push({talk:true,hero:r.hero,name:r.name,line:r.line,x:r.x,y:r.y,...(r.deck?{deck:true}:{})})
  }
  return zone
}
function circleArea(record,dtl=false){
  const {code,bg,length,theme,level,quota,hp,bossHP:bossHealth,species,rows,styles,landmarks}=record
  const milestone=level+2
  const clearXP=0
  return area(code,bg,length,theme,{...(dtl?{dtl:true,platformSpacing:156}:{}),
    // v42.33: platform-layout pilot records (Esplanade, Expo) pin
    // their own spacing (185 campaign) and carry the pilot flag;
    // forwarded only when the record carries them, so every other
    // campaign zone is byte-identical.
    // v42.36: rollout Batch 2 records (the 24 remaining CCL maps)
    // additionally carry layoutRollout:2, forwarded the same way so
    // the journey.js rollout migration can scope to this batch.
    // v42.37: rollout Batch 3 records (the 15 DTL West maps) carry
    // layoutRollout:3 the same way.
    // v42.38: rollout Batch 4 records (the 16 DTL East maps) carry
    // layoutRollout:4 the same way — the rollout is complete.
    ...(record.platformSpacing!=null?{platformSpacing:record.platformSpacing}:{}),
    ...(record.layoutPilot?{layoutPilot:true}:{}),
    ...(record.layoutRollout?{layoutRollout:record.layoutRollout}:{}),
    circle:!dtl,campaign:true,level,milestone,
    // v42.19: a record coinCount pin (the Type B DTL records) forwards
    // to the zone so district() preserves the exact coin count.
    ...(record.coinCount!=null?{coinCount:record.coinCount}:{}),
    target:quota,mobHealth:hp,bossHealth,clearXP,platformRows:rows,styles,landmarks,
    difficulty:2+level/10,mobs:record.skins??species.map((_,i)=>bg+(i+1)),
    // v40.00: explicit line/branch tagging on every campaign map; fork maps
    // are blankBackground (no panorama/thumbnail assets until the art pass);
    // a map with no boss (hubs) has no guardian skin to load.
    line:record.line??(dtl?'DT':'CC'),branch:record.branch??null,blankBackground:!!record.blankBackground,
    guardian:record.boss?(record.guardian??bg+'5'):null,boss:record.boss,town:!!record.town,
    ...(record.safeHub?{safeHub:true,clearXP:0}: {}),...(record.hub?{hub:true}: {})})
}
// v43.00: the East West Line builder — mirrors circleArea, but EWL zones
// are neither circle nor dtl: they carry the `ewl` flag (game.js travel
// and journey.js read it for the save's line tag) and resolve their size
// through the unified dtlMapSizes table via area()'s options.ewl branch.
// Records pin their own platformSpacing (185 combat / 195 hub),
// layoutPilot flag and platformLevels, forwarded exactly like the DTL
// rollout records.
function ewlArea(record){
  const {code,bg,length,theme,level,quota,hp,bossHP:bossHealth,species,rows,styles,landmarks}=record
  const milestone=level+2
  return area(code,bg,length,theme,{ewl:true,
    ...(record.platformSpacing!=null?{platformSpacing:record.platformSpacing}:{}),
    ...(record.layoutPilot?{layoutPilot:true}:{}),
    campaign:true,level,milestone,
    target:quota,mobHealth:hp,bossHealth,clearXP:0,platformRows:rows,styles,landmarks,
    difficulty:2+level/10,mobs:record.skins??species.map((_,i)=>bg+(i+1)),
    line:record.line??'EW',branch:record.branch??null,
    guardian:record.boss?(record.guardian??bg+'5'):null,boss:record.boss,town:!!record.town,
    ...(record.safeHub?{safeHub:true,clearXP:0}: {})})
}
// v44.00: the North South Line builder — mirrors ewlArea; NSL zones
// carry the `nsl` flag (game.js travel and journey.js read it for the
// save's line tag) and resolve their size through the unified
// dtlMapSizes table via area()'s options.nsl branch. Records pin
// their own platformSpacing (185), layoutPilot flag and
// platformLevels, forwarded exactly like the EWL records.
function nslArea(record){
  const {code,bg,length,theme,level,quota,hp,bossHP:bossHealth,species,rows,styles,landmarks}=record
  const milestone=level+2
  return area(code,bg,length,theme,{nsl:true,recordId:record.id,
    ...(record.platformSpacing!=null?{platformSpacing:record.platformSpacing}:{}),
    ...(record.layoutPilot?{layoutPilot:true}:{}),
    campaign:true,level,milestone,
    target:quota,mobHealth:hp,bossHealth,clearXP:0,platformRows:rows,styles,landmarks,
    difficulty:2+level/10,mobs:record.skins??species.map((_,i)=>bg+(i+1)),
    line:record.line??'NS',branch:record.branch??null,
    guardian:record.boss?(record.guardian??bg+'5'):null,boss:record.boss,town:!!record.town})
}
// The first fourteen IDs belong to v15 saves. Append maps without reordering them.
// v42.35 (xxRome, platform-layout rollout Batch 1 — the twelve
// remaining NEL maps): every map below joins the pilot spec —
// layoutPilot + layoutRollout:1, campaign spacing 185 / town spacing
// 195, elevated tiers Type A = 3 / Type B = 4 / safe maps = 1 (pilot
// levels overrides on their pilotMaps entries), coin pickups removed,
// chests kept. Seeded maps (central, quay, boonkeng, little,
// chinatown, outram) carry rows from mobhp-work/gen-v42.35-layouts.mjs
// (mulberry32 seeded from the stage id, validated through district());
// punggol and coast carry the PINNED Sengkang family rows verbatim;
// the safe towns and the home village keep a single town-style tier.
export const stages=[
  // v42.35: Hougang Village converts as a layout-only change — one
  // tier at the 195 town spacing (the town default's first row, via
  // platformLevels:1). Home services stay at ground; the training
  // dummy's platform placement is a dynamic lookup and still finds
  // the tier above the Training Grounds (the row covers x=2950).
  // v50.26: platformOpacity .4 (xxRome) — Hougang-only per-map
  // override, read by paintStreet; its panorama is also reverted to
  // the pre-v50.13 art (zone height/drop/paintedGround unchanged).
  // v50.36: opacity drops to .25 and the platforms take the cement
  // tile override (platformTile, read by paintStreet) — Hougang
  // only; the shared street theme is untouched.
  // v50.35: NE14 moves to Hougang Central (xxRome) — the Village is
  // the non-MRT home map, so its record lookup code is now '' (the
  // Village record in nel.js carries code ''); Central's area below
  // takes 'NE14' in exchange. Home routing is untouched: the `home`
  // export below still resolves to this stage.
  // v50.48: artAssets carries the training dummy's dedicated skin —
  // the Village has no mobs of its own, so enemyAssets(zone) would
  // never load it; mapAssets picks artAssets up for the art cache.
  area('','hougang',5333,'street',{home:true,town:true,backgroundHeight:2250,layoutPilot:true,layoutRollout:1,platformSpacing:195,platformLevels:1,platformOpacity:.25,platformTile:'cement',artAssets:[['training-dummy','assets/enemies/training-dummy.webp']]}),
  // v42.12: central's rows are authored in full at the unified Type A
  // level count — its districts pattern's four rows pinned in full
  // (the fourth is the pattern's own top row, no [30,70] pad).
  // v42.35: seeded rollout layout (seed attempt 0): 3 tiers at 185,
  // 43 mobs allocated ground 11 / tiers 13 / 11 / 8.
  // v50.35: Central takes the 'NE14' lookup code (see the Village
  // area above) — NE14 is Hougang MRT, which stands at Central.
  area('NE14','central',4250,'market',{local:true,layoutPilot:true,layoutRollout:1,platformSpacing:185,platformRows:[[4,29,35,55,62,86],[7,35,43,67],[4,44]]}),
  // v42.13: sengkang's and punggol's rows are authored in full at
  // the unified Type B level count — their districts patterns pinned
  // in full plus two progressively centred continuation rows for the
  // extra tiers (no [30,70] pads).
  // v42.19: Type B is 5 levels — both lose their top continuation row.
  // v42.33 (xxRome, platform-layout pilot): sengkang gets the PINNED
  // right-heavy layout family (the future family for Punggol and
  // Punggol Coast — in this pilot only Sengkang changes): 4 tiers at
  // the 185 campaign spacing, lengthening up the right side, the left
  // upper side empty. Authored rows (percent pairs, before the v38.15
  // stagger/split pass): tier 1 a short left segment plus a long
  // centre-right segment; tiers 2-4 right-side segments, each shorter
  // than the one below; tier 4 a shorter right-side copy of tier 3.
  // Spawns ride heaviest on the long tier 1 and taper up the right
  // side (fillLanes balances by width); the safe spot is a v38.14 gap
  // ledge on an existing tier, not a spawn platform.
  area('NE16','sengkang',5760,'walkway',{layoutPilot:true,platformSpacing:185,platformRows:[[4,22,34,94],[38,94],[48,94],[80,98]]}),
  // v42.35: punggol joins the PINNED right-heavy family — Sengkang's
  // shipped rows verbatim (validated unchanged: 33 mobs allocated
  // ground 8 / tiers 9 / 8 / 7 / 1, elite slot 51 preserved).
  area('NE17','punggol',4970,'water',{layoutPilot:true,layoutRollout:1,platformSpacing:185,platformRows:[[4,22,34,94],[38,94],[48,94],[80,98]]}),
  // v42.12: serangoon's and little's rows are authored in full at the
  // unified Type A level count — the town default's three progressively
  // centred rows plus a fourth in the same progression (no [30,70] pad).
  // v42.35: serangoon is a SAFE town — one tier at the 195 town
  // spacing (its first authored row kept verbatim). Little India is
  // town-combat: seeded town rows (seed attempt 0), 3 tiers at 195,
  // 17 patrols allocated 5 / 6 / 6 over the tiers by marketLanes.
  area('NE12','serangoon',3140,'mall',{layoutPilot:true,layoutRollout:1,platformSpacing:195,platformRows:[[6,48,52,94]]}),
  area('NE7','little',3220,'bazaar',{layoutPilot:true,layoutRollout:1,platformSpacing:195,platformRows:[[4,43,47,82],[6,42,47,89],[3,43,46,89]]}),
  // v42.14: dhoby's rows are authored in full at the unified Type A
  // level count — the town default's three progressively centred rows
  // plus a fourth in the same progression (no [30,70] pad).
  // v42.35: dhoby is a SAFE town — one tier at 195 (first row kept).
  area('NE6','dhoby',3870,'plaza',{layoutPilot:true,layoutRollout:1,platformSpacing:195,platformRows:[[6,48,52,94]]}),
  // v42.14: quay's rows are authored in full at the unified Type B
  // level count — its districts pattern pinned in full plus two
  // progressively centred continuation rows for the extra tiers
  // (no [30,70] pads).
  // v42.19: Type B is 5 levels — quay loses its top continuation row,
  // and its third row is re-spaced ([7,35,41,63,69,94] -> [10,35,41,
  // 63,69,92]) so the middle tier keeps a reachable safe gap ledge.
  // v42.35: seeded rollout layout (seed attempt 1): 4 tiers at 185,
  // 29 mobs allocated ground 7 / tiers 7 / 7 / 5 / 3, one wide
  // hunting bar per tier.
  area('NE5','quay',4700,'river',{layoutPilot:true,layoutRollout:1,platformSpacing:185,platformRows:[[4,40],[3,32],[3,26],[6,25]]}),
  // v42.13: buangkok's rows are authored in full at the unified
  // Type A level count — its districts pattern's three live rows
  // pinned in full plus an authored fourth row (the pattern's own
  // fourth row was never live at the legacy 3 levels; the authored
  // row widens its left bar so the top tier's v38.14 safe gap ledge
  // lands within jump reach of the tiers below — no [30,70] pad).
  // v42.33 (xxRome, platform-layout pilot): buangkok gets a seeded
  // layout (seed fixed from its stage id — see the v42.33 test file):
  // 3 tiers at the 185 campaign spacing, mob-count-first allocation
  // (23 mobs: ground ~25%, the rest tapering over the tiers).
  area('NE15','buangkok',3650,'kampong',{layoutPilot:true,platformSpacing:185,platformRows:[[6,21,26,44],[4,30],[4,26]]}),
  // v42.13: coast's rows are authored in full at the unified Type B
  // level count — its districts pattern pinned in full plus two
  // progressively centred continuation rows (no [30,70] pads).
  // v42.19: Type B is 5 levels — coast drops its fifth row instead and
  // keeps the old single-segment top row as the new top tier, so the
  // top tier's safe gap ledge still lands within jump reach.
  // v42.35: coast joins the PINNED right-heavy family — Sengkang's
  // shipped rows verbatim (validated unchanged: 23 mobs allocated
  // ground 6 / tiers 7 / 5 / 4 / 1, single elite kept, all 4 chests
  // including the two street-level specials preserved).
  area('NE18','coast',4480,'digital',{layoutPilot:true,layoutRollout:1,platformSpacing:185,platformRows:[[4,22,34,94],[38,94],[48,94],[80,98]]}),
  // v42.12: boonkeng's rows are authored in full at the unified Type
  // A level count — its districts pattern's four rows pinned in full.
  // v42.35: seeded rollout layout (seed attempt 0): 3 tiers at 185,
  // 30 mobs allocated ground 8 / tiers 10 / 7 / 5.
  area('NE9','boonkeng',4350,'riverside',{layoutPilot:true,layoutRollout:1,platformSpacing:185,platformRows:[[7,24,30,47,52,70],[5,24,31,49],[4,31]]}),
  // v42.14: chinatown's and outram's rows are authored in full at
  // the unified Type A level count — the town default's three
  // progressively centred rows plus a fourth in the same progression
  // (no [30,70] pad).
  // v42.35: both are town-combat — seeded town rows (seed attempt 0),
  // 3 tiers at 195; chinatown's 17 patrols allocate 5 / 6 / 6, outram's
  // 30 allocate 9 / 11 / 10 (elite slots [56,61,68,74] preserved).
  area('NE4','chinatown',3560,'heritage',{layoutPilot:true,layoutRollout:1,platformSpacing:195,platformRows:[[5,41,47,90],[2,41,47,91],[3,47,52,90]]}),
  area('NE3','outram',3640,'park',{combat:true,layoutPilot:true,layoutRollout:1,platformSpacing:195,platformRows:[[5,40,43,78],[6,43,50,88],[2,40,45,81]]}),
  // v42.11: harbour's rows are authored in full at the unified Type A
  // level count — the town default's three progressively centred rows
  // plus a fourth in the same progression (no [30,70] pad row).
  // v42.26 (xxRome): HarbourFront NE drops to 2 platform levels — the
  // street plus the two lowest authored rows, kept exactly as authored
  // (the pilot's levels:2 override caps the count; dtlMapSizes and
  // every other map are untouched).
  // v42.35: the rollout's safe-map rule supersedes v42.26's 2 levels
  // with ONE tier at the 195 town spacing (the lowest authored row
  // kept verbatim). Only the rows/levels/spacing change: the v42.26
  // terminus (terminusX=640), the HarbourFront CCL portal at street
  // level and the 'Head right for CCL' board are all at ground and
  // stay exactly as they are.
  area('NE1','harbour',3290,'harbour',{layoutPilot:true,layoutRollout:1,platformSpacing:195,platformRows:[[6,48,52,94]]}),
 ]
// Sparse IDs are deliberate: never recycle a retired station or save key.
for(const record of circleAreas)stages[record.id]=circleArea(record)
for(const record of dtlWestAreas)stages[record.id]=circleArea(record,true)
for(const record of dtlEastAreas)stages[record.id]=circleArea(record,true)
for(const record of ewlAreas)stages[record.id]=ewlArea(record)
for(const record of nslAreas)stages[record.id]=nslArea(record)
// v43.11: Changi Airport T3 (stage 102) registers HERE, before
// activeMapIds is frozen below — the zone record is built in t3.js
// and wired to Changi Airport EWL further down with the other EWL
// exit wiring.
stages[T3_ID]=t3Zone()
// v45.00: the three international airports (Type C, country block roots)
// register HERE too, before activeMapIds freezes — built in
// airports.js, reached only by flying from T3 (no chain wiring:
// they hang off Koo Jii's route tickets, hub-and-spoke via T3).
for(const z of airportZones())stages[z.id]=z
// v50.00: the Tutorial Promenade (stage 133) registers HERE too,
// before activeMapIds freezes. Its exits' dest is wired to Punggol
// Coast further down, once `coast` is computed.
stages[TUT_ID]=tutorialZone()
const abroad=internationalZones(stages)
for(const z of abroad){
  stages[z.id]=z
  if(z.boss)bosses[z.guardian]=z.boss
  for(const key of z.mobs)mobNames[key]=z.labels[key]
}
// v42.17 (xxRome): every map's DISPLAYED name carries its line —
// "<Map Name> <LINE>" — so duplicate station names across lines are
// always disambiguated for the player (Serangoon NEL vs Serangoon CCL).
// Display-layer only: zone.name/area/street stay canonical, so record
// lookups, string comparisons and save data are untouched, and no zone
// field changes (zone hashes do not move). The suffix derives from the
// chain the map belongs to: the NEL route maps (the direct area()
// stages) are NEL, campaign maps follow their line tag (CC -> CCL,
// DT -> DTL). A name that already ends with its suffix is returned
// unchanged — no double suffixes.
// v43.11: interior maps (Changi Airport T3) carry no line suffix —
// "Changi Airport T3" is the full display name.
export const lineSuffix=z=>z.plane25d||z.interior?'':z.campaign?(z.line==='DT'?'DTL':z.line==='EW'?'EWL':z.line==='NS'?'NSL':'CCL'):'NEL'
export const displayName=z=>{if(!z)return z;const s=lineSuffix(z);return !s||z.name.endsWith(' '+s)?z.name:z.name+' '+s}
export const activeMapIds=Object.freeze(Object.keys(stages).map(Number))
export const indexOf=code=>{const exact=stages.findIndex(z=>z?.code===code);return exact>=0?exact:stages.findIndex(z=>z?.codes.includes(code))}
export const route=stations.map(s=>indexOf(s.code))
// v40.00 branch-aware campaign: CCL ends at the Bayfront hub (id 32); the
// two DTL forks are separate neighbour chains entered via Bayfront portals.
// `campaign` remains the union of all three branches for completion checks
// (sectorComplete iterates every campaign boss).
export const circle=Object.freeze(circleAreas.map(z=>z.id))
export const dtlWest=Object.freeze(dtlWestAreas.map(z=>z.id))
export const dtlEast=Object.freeze(dtlEastAreas.map(z=>z.id))
// v43.00: the EWL chain arrays — the main line (Pasir Ris -> Jurong
// East) is one linear neighbour chain; the Expo EWL hub and the Changi
// Airport branch hang off it and gate through lock()'s EWL branches,
// not through branchChain.
export const ewlMain=Object.freeze(ewlAreas.filter(z=>z.branch==='main').map(z=>z.id))
export const ewlHub=ewlAreas.find(z=>z.branch==='hub').id
export const ewlChangi=ewlAreas.find(z=>z.branch==='changi').id
export const campaign=Object.freeze([...circle,...dtlWest,...dtlEast,...ewlAreas.map(z=>z.id),...nslAreas.map(z=>z.id)])
export const bayfront=circle.at(-1)
// v44.00: the NSL chain — one linear neighbour chain, Jurong East NSL
// -> Marina South Pier NSL, entered only via the Jurong East EWL
// transfer (the activated v43.00 stub). branchOf reports 'nsl' so the
// generic branch gating never mistakes NSL maps for the EWL 'main'
// chain; lock() carries a dedicated NS branch.
export const nslMain=Object.freeze(nslAreas.filter(z=>z.branch==='main').map(z=>z.id))
export const branchOf=id=>circle.includes(id)?'ccl':dtlWest.includes(id)?'west':dtlEast.includes(id)?'east':id===ewlHub?'hub':id===ewlChangi?'changi':nslMain.includes(id)?'nsl':ewlMain.includes(id)?'main':null
export const branchChain=id=>{const b=branchOf(id);return b==='west'?dtlWest:b==='east'?dtlEast:b==='ccl'?circle:b==='nsl'?nslMain:b==='main'?ewlMain:null}
// v45.04: the HUD stop-track chain for the stage the player stands on.
// branchChain covers every linear line (DTL by membership, CCL, NSL,
// EWL main); the EWL hub + Changi branch hang off branchChain, so an
// EW stage outside it shows the route map's EW strip (hub, Changi,
// then the main line). Everything else keeps the historic fallbacks:
// DT by zone branch, CC the circle, else the NEL route. (Pre-v45.04
// the HUD fell back to the NEL route for NS and EW stages too, so the
// track dots rendered NEL stops on NSL/EWL maps.)
export const hudTrack=(id,line,branch)=>stages[id]?.dungeon?[0,1,2,3].map(i=>stages[id].dungeon+i):stages[id]?.plane25d?[id]:branchChain(id)??(line==='EW'?[ewlHub,ewlChangi,...ewlMain]:line==='DT'?(branch==='east'?dtlEast:dtlWest):line==='CC'?circle:route)
// v43.00: the campaign ends at Jurong East EWL (Lv244, milestone
// 246) — fullCampaignEndLevel follows the EWL terminus.
// v44.03: the NSL completes at Marina South Pier (Lv322, milestone
// 324) — fullCampaignEndLevel follows the NSL terminus now.
export const fullCampaignEndLevel=nslEndLevel
export const ccCode=z=>z.codes.find(c=>c.startsWith('CC'))
export const circleSkips={}
// v50.35: home/local follow the NE14 move — home is the code-less
// Village (indexOf('') -> stage 0, the first stage) and local is the
// NE14 station beside it, Central (stage 1). Both exports keep their
// pre-v50.35 values, so isBus, transitStops and every home consumer
// are unchanged.
export const home=indexOf(''),local=indexOf('NE14'),coast=indexOf('NE18'),last=indexOf('NE1')
// v50.00: wire the Tutorial Promenade's exits to Punggol Coast (its
// zone record was registered before `coast` existed).
for(const e of stages[TUT_ID].exits)e.dest=coast
export const orientation=route.slice(0,route.indexOf(home))
for(const [pos,id] of route.entries()){
  const z=stages[id]
  z.left=route[pos-1];z.right=route[pos+1]
  z.outbound=1
  z.exits=[]
  if(z.left!=null)z.exits.push({x:244,y:0,step:-1,name:stages[z.left].name})
  if(z.right!=null)z.exits.push({x:z.length-176,y:0,step:1,name:stages[z.right].name})
}
// Keep existing NEL service areas safe. The only campaign entry is a distinct
// HarbourFront combat map, not the shared NEL station itself.
for(const id of route){
  const z=stages[id]
  z.nodes=z.nodes.filter(n=>!n.code?.startsWith('CC'))
}
const entrance=stages[last]
// v42.26 (xxRome): the terminus layout swaps ends. The End of line
// sign moves to the LEFT end of the station — terminusX is read by
// portals.js, which draws the terminus there instead of at the
// right-end gate; x=640 leaves the Outram Park stairwell (x=244) clear
// and puts the sign right beside the arrival spawn (x=405), with a
// "Head right for CCL" board next to it. The HarbourFront CCL portal
// moves to the RIGHT end at street level on the standard right-exit
// margin (length-176), where the terminus sign used to stand.
// Destination, code, step and lock behaviour are unchanged — only
// positions move (the portal previously sat on the second platform
// tier at x=1000, y=-328).
entrance.terminusX=640
entrance.exits.push({x:entrance.length-176,y:0,step:2,dest:circle[0],code:'CC29',name:'HarbourFront CCL'})
// Per-branch neighbour chains (v40.00): each branch chains internally; the
// CCL chain enters from NEL HarbourFront, both DTL chains enter from the
// Bayfront hub. Bayfront itself has no right exit — the forks are portals.
for(const chain of [circle,dtlWest,dtlEast]){
  for(const [pos,id] of chain.entries()){
    const z=stages[id]
    z.left=pos?chain[pos-1]:(chain===circle?last:bayfront)
    z.right=chain[pos+1]
    z.outbound=1
    z.exits=[]
    z.exits.push({x:244,y:0,step:-1,name:stages[z.left].name})
    if(z.right!=null)z.exits.push({x:z.length-176,y:0,step:1,name:stages[z.right].name})
  }
}
// Bayfront hub (v40.00): full services — the 4 town shops from area(), the
// Gardens by the Bay Conservatories rest building (unique foreground
// image asset, drawn by portals.js; the conservatories are deliberately
// NOT also a Bayfront background landmark in game terms — it is the hub's
// Family Home equivalent) — plus the two DTL fork portals, each showing
// its lock state via lock(). v42.29 (xxRome): the rest building was the
// code-drawn Marina Bay Sands through v42.28; it is now the dome asset
// (node.dome) and the player-facing name changed with it. Display only —
// the rest service keys off service:'rest', never the name.
{
  const z=stages[bayfront]
  z.restArea=true;z.restName='Gardens by the Bay Conservatories'
  z.nodes.push({service:'rest',name:'Gardens by the Bay Conservatories',dome:true,x:1250,y:0})
  // v42.33 (xxRome, platform-layout pilot): Bayfront is a SAFE pilot
  // map — one elevated tier only (pilot levels:1 on its pilot entry),
  // at the pilot campaign spacing of 185 (platformSpacing set here;
  // the hub is built by this block, not by a record field). Its tier 1
  // is the first authored row, whose right segment spans x 2200-3760.
  z.platformSpacing=185;z.layoutPilot=true
  // v42.16 (xxRome): both fork portals move to the right end, stacked —
  // Downtown stays at street level on the standard right-exit margin
  // (length-176); Promenade DTL sits on the first platform tier directly
  // above it. v42.33: the portal re-anchors to the new tier 1 at
  // y=-185 (was y=-164 at the old 164 town spacing). The tier's right
  // segment still spans x 2200-3760, so the portal centres at 3620:
  // its structure (+/-120) and +/-95 trigger box stay fully on the
  // segment, as close to the street portal below as the segment
  // allows. Destinations, codes, steps and lock behaviour are
  // unchanged — only positions move.
  // v43.08 (xxRome, portal-overlap fix): the centre slides left to
  // 3450 — at 3620 the portal's station art (420 wide) hung over the
  // Downtown street portal's destination board below (board left
  // edge x 3677); at 3450 the art's right edge (3660) clears it.
  // Structure [3330,3570] and trigger [3355,3545] stay fully on the
  // segment; arrivals land at the exit's x (no spawnX), so the
  // landing follows the portal.
  z.exits.push({x:3450,y:-185,step:2,dest:dtlWest[0],code:'DT15',name:'Promenade DTL'})
  z.exits.push({x:3824,y:0,step:3,dest:dtlEast[0],code:'DT17',name:'Downtown'})
}
// Bukit Panjang taxi stand (v42.31, xxRome): a one-way taxi portal at the
// right end of Bukit Panjang DTL (the west fork's last map) straight to
// Downtown DTL, so players who have unlocked the east fork need not ride
// back through Bayfront. The asset (an LTA-style taxi stand with a blue
// ComfortDelGro Prius, xxRome's designated default taxi portal design)
// spans x 3520-3940, so the exit centres at 3730 and portals.js draws it
// at 420x196 on the street. It is NOT a chain link: step 4 is a portal
// step (neighbor() resolves it through this exit's dest), Bukit Panjang
// keeps right=null and Downtown gains no exit back — the taxi is one-way.
// The gate is the east fork's own: lock() shares the Downtown branch
// check (Bukit Panjang quota + boss first-clear + Lv160) and merely
// accepts this exit as an entry point alongside Bayfront's east portal,
// so the taxi can never bypass the gate early.
{
  const z=stages[dtlWest.at(-1)]
  z.exits.push({x:3730,y:0,step:4,dest:dtlEast[0],code:'DT17',name:'Downtown',taxi:true})
}
// ── EWL wiring (v43.00) ──────────────────────────────────────────────
// Expo EWL hub: the Changi Airport branch hangs off its left end, the
// DTL transfer totem stands on Tier 1 at the left (v43.03, xxRome —
// moved up from centre ground, where it rendered behind the hub's
// shops; a deliberate exception to the centre-ground transfer rule,
// this portal only) and the Grab ride leaves from the right end
// (two-way since v43.06 — Pasir Ris's left end carries the return
// stand). The hub's rest node is its own (area()'s
// safeHub node carries the Tampines name/position; renamed and moved
// next to the centred storefront cluster here, Bayfront-style).
{
  const z=stages[ewlHub]
  z.left=ewlChangi;z.right=null;z.outbound=1
  const rest=z.nodes.find(n=>n.service==='rest')
  // v43.01 (xxRome): the hub rest node wears its own Expo rest-house
  // asset (node.expoRest, drawn by portals.js) whose baked sign reads
  // 'EXPO REST AREA' — the shared rest-house asset's sign reads
  // 'TAMPINES REST AREA', which is right for Tampines DTL, not here.
  // The Bayfront dome (v42.29) is the precedent. Display only — the
  // rest service keys off service:'rest', never the flag or the name.
  if(rest){rest.name='Expo Rest Area';rest.x=1250;rest.expoRest=true}
  z.restArea=true;z.restName='Expo Rest Area'
  z.exits=[
    // v43.08 (xxRome): this exit's destination board drops 76px
    // (boardDy, honoured by entrance()/positionHint() in portals.js)
    // so it clears the Tier 1 DTL totem's station art above it — the
    // two portals' boards/structures no longer overlap. The portal
    // itself (position, trigger, destination) does not move; the
    // board now sits over the top of its own station art.
    {x:244,y:0,step:-1,boardDy:76,name:stages[ewlChangi].name},
    // v43.03: the DTL totem anchors on Tier 1's left segment (built
    // span x 240-1520 at spacing 195) near its left end — centre 380
    // keeps the structure (±120) and the trigger (±95) fully on the
    // segment, the Bayfront anchoring care (v42.16). spawnX 380 pairs
    // with y:-195 so arrivals from Expo DTL land on the tier at the
    // totem, not at the old ground spot behind the shops. The Expo
    // DTL side (id 61) does not move — portal pairs aren't mirrored.
    // v43.08 (xxRome): centre nudged to the segment's left edge (360 —
    // the structure window [240,480] sits exactly on the segment
    // start) as part of the portal-overlap fix; spawnX follows.
    {x:360,y:-195,step:2,dest:61,transfer:true,spawnX:360,name:'Expo DTL'},
    // v43.06: spawnX 3595 — return-ride arrivals (Pasir Ris -> here)
    // land just left of this stand, the Expo DTL transfer pair's
    // landing pattern at this same map end (exit x 3824, spawnX
    // 3595). The outbound ride reads Pasir Ris's exits for its own
    // arrival, so its drop-off (left end, x 405) is untouched.
    {x:3824,y:0,step:3,dest:ewlMain[0],grab:true,spawnX:3595,name:'Grab to Pasir Ris EWL'},
  ]
}
// Changi Airport EWL: back to Expo EWL at the left end; the T3 facade
// portal at the right end. In v43.00 it was a locked gate with no map
// beyond it; v43.11 wires it into Changi Airport T3 (stage 102 below).
// lock() still answers for it via the exit's t3 flag: locked until
// Changi Airport EWL is first-cleared. spawnX 3595 — arrivals from T3
// land just left of the facade, the Expo/Grab landing pattern.
{
  const z=stages[ewlChangi]
  z.left=ewlHub;z.right=null;z.outbound=1
  z.exits=[
    {x:244,y:0,step:-1,name:stages[ewlHub].name},
    {x:3824,y:0,step:2,t3:true,dest:T3_ID,spawnX:3595,name:'Changi Airport T3'},
  ]
}
// Changi Airport T3 (v43.11): the first Type C — Interior map, a safe
// hub off the EWL — deliberately NOT part of the campaign array or the
// line chains: it hangs off Changi Airport EWL's facade portal only,
// and its own return portal (step -1, dest resolved by neighbor()
// through the reverse exit) leads back. The zone record itself was
// registered above (before activeMapIds froze); district() gives it
// the single ghost tier.
// The main chain: one linear neighbour chain, Pasir Ris -> Jurong
// East. Pasir Ris has NO left exit — its only way back west is the
// Grab return stand added below (v43.06).
for(const [pos,id] of ewlMain.entries()){
  const z=stages[id]
  z.left=pos?ewlMain[pos-1]:null
  z.right=ewlMain[pos+1]??null
  z.outbound=1
  z.exits=[]
  if(z.left!=null)z.exits.push({x:244,y:0,step:-1,name:stages[z.left].name})
  if(z.right!=null)z.exits.push({x:z.length-176,y:0,step:1,name:stages[z.right].name})
}
// ── NSL wiring (v44.00) ─────────────────────────────────────────────
// The NSL main chain: one linear neighbour chain, Jurong East NSL ->
// Marina South Pier NSL. Main-line portals follow the universal rule
// (left = previous / right = next, ground). Jurong East NSL has NO
// left chain exit — its only way back is the EWL transfer totem on
// Tier 1 at centre (the NSL transfer rule, below).
for(const [pos,id] of nslMain.entries()){
  const z=stages[id]
  z.left=pos?nslMain[pos-1]:null
  z.right=nslMain[pos+1]??null
  z.outbound=1
  z.exits=[]
  if(z.left!=null)z.exits.push({x:244,y:0,step:-1,name:stages[z.left].name})
  if(z.right!=null)z.exits.push({x:z.length-176,y:0,step:1,name:stages[z.right].name})
}
// NSL transfer rule (xxRome, 2026-12-25 — differs from EWL's centre-
// ground rule): on NSL maps, line transfers and special exits stand
// at CENTRE on Tier 1 (the first elevated platform, y=-185 at the
// 185 campaign spacing), never on the ground where shops and chain
// portals live. Arrivals land on Tier 1 at the totem (travel() takes
// the arrival x/y from the reverse exit).
// (1) Jurong East EWL <-> Jurong East NSL (v44.00): activates the
// locked NSL stub shipped at Jurong East EWL in v43.00. The EWL side
// stays exactly where the stub stands (right end, Tier 1, step 3 —
// see the stub block below, where the stub exit becomes this
// transfer); the NSL side stands centre Tier 1 per the NSL rule.
// lock() gates the pair as the NSL entry: the EWL side opens once
// Jurong East EWL is reached, the NSL side returns freely.
stages[nslMain[0]].exits.push({x:2000,y:-185,step:2,dest:ewlMain.at(-1),transfer:true,name:'Jurong East EWL'})
// (2) Bishan CCL <-> Bishan NSL (v44.02): the NSL side stands centre
// Tier 1 per the NSL rule. The CCL side would follow the established
// centre-ground precedent, but Bishan's centre ground is its shop
// row (stalls at 1550/1850/2150/2450) — a centre totem would overlap
// two stalls, the exact collision v43.08 banned and the EWL towns
// still carry as a flagged leftover. The CCL totem therefore stands
// on the ground at x=2850, clear of the whole shop row and of both
// chain portals (portal audit: zero collisions). lock() gates the
// pair by the standard transfer rule: the destination must have
// been reached on its own line first.
stages[118].exits.push({x:2000,y:-185,step:2,dest:21,transfer:true,name:'Bishan CCL'})
stages[21].exits.push({x:2850,y:0,step:2,dest:118,transfer:true,name:'Bishan NSL'})
// (3) Newton DTL <-> Newton NSL (v44.03): NSL side centre Tier 1,
// DTL side centre ground (the established far-side precedent).
stages[122].exits.push({x:2000,y:-185,step:2,dest:66,transfer:true,name:'Newton DTL'})
stages[66].exits.push({x:2000,y:0,step:2,dest:122,transfer:true,name:'Newton NSL'})
// (4) Dhoby Ghaut NSL <-> NEL and CCL (v44.03): the triple
// interchange. The NSL side carries TWO totems on its centre Tier 1
// segment [1840,2720] — NEL at x=2000 (step 2), CCL at x=2450
// (step 3); their 420-wide arts end/start at 2210/2240, clear of
// each other. Both far sides stand at centre ground (step 2), the
// established precedent; arrivals on the NSL side land at the
// matching totem via the reverse exit.
stages[125].exits.push({x:2000,y:-185,step:2,dest:6,transfer:true,name:'Dhoby Ghaut NEL'})
stages[125].exits.push({x:2450,y:-185,step:3,dest:42,transfer:true,name:'Dhoby Ghaut CCL'})
// Both Dhoby far sides carry the standard town shop row at centre
// (1550/1850/2150/2450), so their totems take the Bishan x=2850
// ground spot, clear of the stalls (v43.08) — see the Bishan note.
stages[6].exits.push({x:2850,y:0,step:2,dest:125,transfer:true,name:'Dhoby Ghaut NSL'})
stages[42].exits.push({x:2850,y:0,step:2,dest:125,transfer:true,name:'Dhoby Ghaut NSL'})
// (5) City Hall + Raffles Place NSL sides (v44.03): centre Tier 1
// per the NSL rule; the EWL sides are the activated stubs (see the
// stub block below).
stages[126].exits.push({x:2000,y:-185,step:2,dest:ewlMain[12],transfer:true,name:'City Hall EWL'})
stages[127].exits.push({x:2000,y:-185,step:2,dest:ewlMain[13],transfer:true,name:'Raffles Place EWL'})
// (6) Marina Bay CCL <-> Marina Bay NSL (v44.03): NSL side centre
// Tier 1; the CCL side carries the standard town shop row at
// centre, so its totem takes the Bishan x=2850 ground spot (v43.08).
stages[128].exits.push({x:2000,y:-185,step:2,dest:31,transfer:true,name:'Marina Bay CCL'})
stages[31].exits.push({x:2850,y:0,step:2,dest:128,transfer:true,name:'Marina Bay NSL'})
// Line-transfer totems (v43.00): step 2 at centre ground on BOTH sides
// of each interchange (v43.03 exception: the Expo pair's hub side
// stands on Tier 1 — see the hub block above; v44.06 exception: the
// four EWL-interchange TOWN sides stand on Tier 1 at x=3000 — see
// the Tampines block below). lock() gates them: the Expo pair is open
// whenever either side is reached (each side is gated by its own
// line's chain); every other transfer requires the destination to
// have been reached on its own line first, so a transfer can never
// bypass a line's own gates.
stages[61].exits.push({x:3824,y:0,step:2,dest:ewlHub,transfer:true,spawnX:3595,name:'Expo EWL'})
stages[ewlMain[1]].exits.push({x:2000,y:0,step:2,dest:59,transfer:true,name:'Tampines DTL'})
// v44.06 (xxRome's fix for the v43.08 flag): the four town-side
// centre transfer totems whose 420-wide station art stood ENTIRELY
// hidden behind the centre shop row (Tampines DTL 59, Paya Lebar
// CCL 19, Bugis DTL 63, Buona Vista CCL 25) move UP one platform
// onto Tier 1 — the NSL transfer rule — shifted right along the
// tier to x=3000, where each totem's structure [2880,3120] sits
// fully inside its Tier 1 segment (Tampines [2200,3720], Paya
// Lebar [1840,3320], Bugis [1760,3240], Buona Vista [2160,3640])
// and its art [2790,3210] clears the shop row (ends 2598) and both
// ground portals' boards. Arrivals land on Tier 1 beside the totem
// (the reverse-exit y rule in #arrive, the NSL/Expo pattern). The
// EWL-side twins above stay at centre ground; ride behaviour and
// the transfer lock rule are unchanged.
stages[59].exits.push({x:3000,y:-185,step:2,dest:ewlMain[1],transfer:true,name:'Tampines EWL'})
stages[ewlMain[7]].exits.push({x:2000,y:0,step:2,dest:19,transfer:true,name:'Paya Lebar CCL'})
stages[19].exits.push({x:3000,y:-195,step:2,dest:ewlMain[7],transfer:true,name:'Paya Lebar EWL'})
stages[ewlMain[11]].exits.push({x:2000,y:0,step:2,dest:63,transfer:true,name:'Bugis DTL'})
stages[63].exits.push({x:3000,y:-185,step:2,dest:ewlMain[11],transfer:true,name:'Bugis EWL'})
stages[ewlMain[19]].exits.push({x:2000,y:0,step:2,dest:25,transfer:true,name:'Buona Vista CCL'})
stages[25].exits.push({x:3000,y:-195,step:2,dest:ewlMain[19],transfer:true,name:'Buona Vista EWL'})
// Tanah Merah -> Expo EWL return (v43.00): centre ground, transfer
// family — the destination-visited rule passes because every EWL
// player entered the line through Expo EWL.
stages[ewlMain[3]].exits.push({x:2000,y:0,step:2,dest:ewlHub,transfer:true,name:'Expo EWL'})
// Grab return stand (v43.06, xxRome): Pasir Ris's left end — where
// the outbound ride drops the player off — becomes the pickup for
// the ride back to Expo EWL, so the Grab connection is two-way
// (supersedes the v43.00 one-way note). Same step 3 + grab flag as
// the hub's outbound stand, drawn by the same grabStand(); lock()
// opens it via the grab rule. No progression bypass either way: the
// outbound ride still requires reaching Expo EWL, and Pasir Ris is
// only reachable via that ride or the full chain, while the return
// only goes back to the hub every EWL player entered through.
// Arrivals land at the hub's Grab stand (spawnX on the hub exit).
stages[ewlMain[0]].exits.push({x:244,y:0,step:3,dest:ewlHub,grab:true,name:'Grab to Expo EWL'})
// Interchange stubs (v43.00): City Hall and Raffles Place carry their
// NSL transfer stubs at centre ground; Jurong East stacks its stubs
// at the right end (Tuas at street level, NSL on the first tier
// above it — the Bayfront stacking precedent). All are locked gates
// to future expansions; lock() answers via the stub flag.
// v44.03: the City Hall and Raffles Place stubs ACTIVATE in place —
// same centre-ground spot, same step 3, now live transfers to their
// NSL stations (the Jurong East v44.00 activation pattern). lock()
// gates them by the standard transfer rule: the NSL station must
// have been reached on its own line first. The Tuas stub below
// stays a stub.
stages[ewlMain[12]].exits.push({x:2000,y:0,step:3,transfer:true,dest:nslMain[23],name:'City Hall NSL'})
stages[ewlMain[13]].exits.push({x:2000,y:0,step:3,transfer:true,dest:nslMain[24],name:'Raffles Place NSL'})
{
  const z=stages[ewlMain.at(-1)]
  z.exits.push({x:3824,y:0,step:2,stub:true,stubLabel:'Tuas extension · future expansion',name:'Tuas extension'})
  // v43.08 (xxRome, portal-overlap fix): the NSL stub slides left to
  // 3560 — at 3620 its shutter panel's right edge (3701) covered the
  // Tuas board's top-left corner (board left edge 3674); at 3560 the
  // panel ends at 3641, clear of the board. Still on the extended
  // Tier 1 segment [2240,3760]; lock behaviour unchanged.
  // v44.00: the stub ACTIVATES — same step, but now a live transfer
  // exit into Jurong East NSL (the NSL wiring block above carries
  // the NSL-side totem). lock() gates it as the NSL entry. It slides
  // left to 3440 (the v43.08 portal-overlap rule): as a stub its
  // 180-wide shutter panel ended at 3641, clear of the Tuas board
  // (left edge 3674), but the live totem draws the full 420-wide
  // portal model — at 3560 its right edge (3770) would cover the
  // Tuas board; at 3440 the art ends at 3650, clear by 24px, still
  // fully on the extended Tier 1 segment [2240,3760].
  z.exits.push({x:3440,y:-185,step:3,transfer:true,dest:nslMain[0],name:'Jurong East NSL'})
}
// Missing interchange pairs (xxRome, 2026-12-28 — held unpushed for a
// later bundle): five same-name station pairs existed on two lines
// with NO transfer portal between them — Serangoon NE<->CC,
// MacPherson CC<->DT, Chinatown NE<->DT, Little India NE<->DT and
// Botanic Gardens CC<->DT. Each pair is now wired both ways with the
// standard transfer rule (transfer:true, step 2; lock() requires the
// destination to have been reached on its own line first, so no
// progression bypass). Per xxRome's placement call, every totem
// stands on the FIRST elevated platform (Tier 1: y=-195 on the
// 195-spacing NEL/CCL maps, y=-185 on the 185-spacing DTL maps) near
// the horizontal centre of the map — centred on the middle Tier 1
// segment where one exists — with the full 420-wide art contained
// in its segment (verified against layout() in
// tests/portal-interchanges-held.test.js). Arrivals land on Tier 1
// at the reverse totem (the NSL / v44.06 pattern).
stages[4].exits.push({x:2300,y:-195,step:2,dest:38,transfer:true,name:'Serangoon CCL'})
stages[38].exits.push({x:2370,y:-195,step:2,dest:4,transfer:true,name:'Serangoon'})
stages[20].exits.push({x:2100,y:-195,step:2,dest:54,transfer:true,name:'MacPherson DTL'})
stages[54].exits.push({x:2240,y:-185,step:2,dest:20,transfer:true,name:'MacPherson'})
stages[11].exits.push({x:2100,y:-195,step:2,dest:47,transfer:true,name:'Chinatown DTL'})
stages[47].exits.push({x:2320,y:-185,step:2,dest:11,transfer:true,name:'Chinatown'})
stages[5].exits.push({x:2100,y:-195,step:2,dest:65,transfer:true,name:'Little India DTL'})
stages[65].exits.push({x:2260,y:-185,step:2,dest:5,transfer:true,name:'Little India'})
stages[23].exits.push({x:2260,y:-195,step:2,dest:68,transfer:true,name:'Botanic Gardens DTL'})
stages[68].exits.push({x:2440,y:-185,step:2,dest:23,transfer:true,name:'Botanic Gardens'})
// Marina South Pier taxi (xxRome, 2026-12-28 — held unpushed with
// the interchange pairs above): the NSL terminus is a dead end whose
// only exit walks back to Marina Bay NSL, so it gains a one-way
// taxi stand to Changi Airport EWL — the Bukit Panjang pattern
// (v42.31): street level at the right end (x=3730, step 4, the
// approved taxi-stand asset), no return taxi (Changi Airport EWL is
// unchanged). No lock() change is needed: the destination sits on
// the EWL Changi branch, whose gate in lock() is level-only (plus
// the campaign-wide NEL-finished rule, long met by any player who
// has reached the end of the NSL), so the taxi can never bypass a
// gate. Arrivals land at Changi Airport EWL's left spawn (no
// reverse exit — the Bukit Panjang arrival pattern).
stages[129].exits.push({x:3730,y:0,step:4,dest:78,code:'CG2',name:'Changi Airport EWL',taxi:true})
// Marina South Pier wayfinding signs (xxRome, 2026-12-28 — held
// unpushed with the taxi above): two standalone info signs styled
// exactly like the portal signs (stdSign board on two posts, drawn
// by portals.js infoSign()), at the horizontal 1/3 and 2/3 marks of
// the 4000-wide map. The first points riders at the taxi stand on
// the right; the second carries the onward message — fly from
// Changi Airport T3 to start the international journey.
stages[129].infoSigns=[
  {x:1333,top:'Taxi on the right →',chips:[['CG2','EW']],name:'Changi Airport EWL'},
  {x:2667,top:'Fly from Changi Airport T3',chips:null,name:'Explore International Maps'}
]
// v55.06 early-game tuning (xxRome, 2026-12-30): the opening NEL
// stretch in campaign order — Punggol Coast (9) -> Punggol (3) ->
// Sengkang (2) -> Buangkok (8) -> Hougang Village (0) -> Hougang
// Central (1) -> Serangoon (4). Bosses in these zones carry 60% less
// HP (EARLY_BOSS_HP_MULTIPLIER, mob-hp.js); Hougang Village and
// Serangoon are mob-free towns with no boss, so the factor is a no-op
// there. Boon Keng (10) onward is NOT in the set and stays untouched.
export const EARLY_BOSS_ZONE_IDS=new Set([9,3,2,8,0,1,4])
// Derive the live combat economy without changing geometry or stable station records.
for(const id of [...route,...campaign,...abroad.map(z=>z.id)]){
  const z=stages[id],next=stages[z.right]?.level??(z.campaign?z.milestone:z.level)
  const end=next
  const combat=!!z.mobs.length||!!z.dungeon
  z.spawnQuota=z.target
  z.legacyMobHealth=z.mobHealth
  z.legacyBossHealth=z.bossHealth
  z.mobHealth=combat?mobHP(z.level):0
  z.bossHealth=z.boss?bossHP(z.level):0
  // v43.00: EWL mobs carry double HP — EWL_HP_MULTIPLIER (mob-hp.js)
  // applied once here, by line tag, on top of the base formula values
  // (elite x2.4 and boss x50 stack in their own derivations).
  if(z.line==='EW'){z.mobHealth*=EWL_HP_MULTIPLIER;z.bossHealth*=EWL_HP_MULTIPLIER}
  // v44.00: NSL mobs carry x2.5 HP — NSL_HP_MULTIPLIER (mob-hp.js)
  // applied once here, by line tag, on top of the base formula values
  // (elite x2.4 and boss x50 stack in their own derivations). Rounded:
  // x2.5 on an odd base HP lands on a .5, and the NSL levels sheet
  // tabulates the rounded values (e.g. Lv270: 2716723 x 2.5 = 6791808).
  if(z.line==='NS'){z.mobHealth=Math.round(z.mobHealth*NSL_HP_MULTIPLIER);z.bossHealth=Math.round(z.bossHealth*NSL_HP_MULTIPLIER)}
  // v55.06: opening-stretch bosses at x0.4 HP (see EARLY_BOSS_ZONE_IDS
  // above) — applied once here, on the derived bossHealth only; the
  // zones' mobHealth and every other zone are untouched.
  if(EARLY_BOSS_ZONE_IDS.has(id))z.bossHealth=Math.round(z.bossHealth*EARLY_BOSS_HP_MULTIPLIER)
  if(z.plane25d){
    z.mobHealth*=DUNGEON_HP;z.bossHealth*=DUNGEON_HP
    z.mobXP=combat?mobXP(z.level):0
    continue
  }
  z.completionLevel=end
  if(combat){
    // XP system (xxRome, 2026-12-23): mob XP is a direct function of the
    // zone (mob) level — no budget/pacing derivation, and no first-clear
    // bonus (boss x10 absorbs it), so clearXP is always 0. Kill quotas
    // still come from pacing(), unchanged in this pass.
    z.mobXP=mobXP(z.level);z.clearXP=0
    if(z.boss){
      const quota=pacing(z.level).quota
      // v42.34: DTL boss-gate quota cap (xxRome, 2026-12-24) — a DT
      // zone never asks for more than 700 kills before its first boss
      // spawn. The cap is applied here, at the zone-target derivation
      // only: pacing() itself (minutes/rate/bossSeconds and the raw
      // quota other readers use) is untouched, and spawnQuota was
      // snapshotted from the record quota above, before this override,
      // so district spawn allocation (districts.js reads spawnQuota)
      // and every map's spawn total are unaffected. The four halved
      // maps are NEL towns (no line tag), so the cap never reaches
      // the halving branch.
      // v43.00: the 700 cap covers the East West Line too (xxRome's
      // locked EWL rule) — every EWL boss quota (raw 1818-2201) gates
      // at exactly 700, derived at this same single point.
      // v44.00: the cap carries to the North South Line (the pack's
      // proposed default, carried from EWL) — raw NSL quotas
      // (2488-2967) all gate at exactly 700.
      const capped=(z.line==='DT'||z.line==='EW'||z.line==='NS')?Math.min(quota,700):quota
      z.target=['coast','punggol','sengkang','buangkok'].includes(z.bg)?Math.ceil(capped/2):capped
    }
  }
}
// NE14 has two playable areas. Only the link between them uses a bus.
export const isBus=(id,step)=>id===home&&step===1||id===local&&step===-1
export function neighbor(id,step){
  if(step!==1&&step!==-1)return stages[id]?.exits.find(e=>e.step===step)?.dest??-1
  return stages[id]?.[step===1?'right':'left']??-1
}
const transitStops={
  [local]:['Kovan'],
  [indexOf('NE12')]:['Woodleigh','Potong Pasir'],
  [indexOf('NE9')]:['Farrer Park']
}
export const skipped=id=>transitStops[id]||[]
export function stop(s,id){
  return id===s.stage?s:s.stops[id]
}
export const firstClear=record=>!!record&&(record.bossCleared===true||record.bossHP===0)
export const circleStarted=s=>circle.some(id=>!!stop(s,id))
export const homeDiscovered=s=>!!stop(s,home)
export const sectorComplete=s=>s.level>=fullCampaignEndLevel&&campaign.every(id=>!stages[id].boss||firstClear(stop(s,id)))
export function lock(s,step){
  const from=stages[s.stage]
  // v43.00: destination-less EWL gates answer before neighbour
  // resolution — the interchange stubs and the Changi T3 facade have
  // no destination stage in this version, only their lock messages.
  const exit=from.exits.find(e=>e.step===step)
  if(exit?.stub)return exit.stubLabel||'Coming soon'
  // v43.11: a first-cleared Changi opens the T3 facade (the map now
  // exists — stage 102); before the clear it stays a boss gate.
  if(exit?.t3)return firstClear(stop(s,s.stage))?'':'Defeat '+from.boss
  if(exit?.city||from.plane25d){
    if(from.dungeon&&step===3&&!s.bossCleared)return 'Clear this section first'
    return ''
  }
  if(exit?.fly)return ''
  const id=neighbor(s.stage,step),to=stages[id]
  if(!to)return 'End of available campaign'
  // Legacy visits are archived during migration, not travel permissions.
  if(to.campaign){
    if(!s.finished)return 'Complete NEL at HarbourFront'
    if(stop(s,id))return ''
    // v43.00 EWL special exits, ahead of the generic branch gating:
    // the Grab ride is open once Expo EWL is reached (reaching the hub
    // is itself gated by the DTL East chain / the EWL chain); transfer
    // totems follow the transfer rule documented at the wiring block.
    if(exit?.grab)return ''
    if(exit?.transfer){
      if((from.id===ewlHub&&id===61)||(from.id===61&&id===ewlHub))return ''
      // v44.00: the Jurong East pair is the NSL ENTRY (the Expo pair
      // precedent) — it opens from the EWL side once Jurong East EWL
      // is reached, subject to the NSL chain's own level rule; the
      // NSL side returns through the visited-stop rule above.
      if(from.id===ewlMain.at(-1)&&id===nslMain[0])return s.level<to.level?'Requires Lv. '+to.level:''
      return 'Reach '+displayName(to)+' on its own line first'
    }
    if(to.line==='EW'){
      const branch=branchOf(id)
      if(branch==='changi')return s.level<to.level?'Requires Lv. '+to.level:''
      if(branch==='hub')return ''
      const chain=ewlMain,pos=chain.indexOf(id)
      if(pos===0)return 'Enter EWL via the Grab ride from Expo EWL'
      const prev=stages[chain[pos-1]]
      if(s.stage!==prev.id)return 'Enter via '+displayName(prev)
      if(prev.boss&&!firstClear(s))return 'Defeat '+prev.boss
      if(!chain.slice(0,pos).every(i=>stages[i].boss?firstClear(stop(s,i)):!!stop(s,i)))return 'Complete earlier campaign maps'
      return s.level<to.level?'Requires Lv. '+to.level:''
    }
    // v44.00: the NSL chain gates like the EWL main chain — entry at
    // Jurong East NSL only via the Jurong East EWL transfer (handled
    // in the transfer branch above; pos 0 here is unreachable by
    // chain steps), then each map from its predecessor with the
    // predecessor's boss first-cleared.
    if(to.line==='NS'){
      const chain=nslMain,pos=chain.indexOf(id)
      if(pos===0)return s.level<to.level?'Requires Lv. '+to.level:''
      const prev=stages[chain[pos-1]]
      if(s.stage!==prev.id)return 'Enter via '+displayName(prev)
      if(prev.boss&&!firstClear(s))return 'Defeat '+prev.boss
      if(!chain.slice(0,pos).every(i=>stages[i].boss?firstClear(stop(s,i)):!!stop(s,i)))return 'Complete earlier campaign maps'
      return s.level<to.level?'Requires Lv. '+to.level:''
    }
    // Branch-aware gating (v40.00): each fork gates from its own entry.
    const chain=branchChain(id),pos=chain.indexOf(id),branch=branchOf(id)
    if(branch==='east'&&pos===0){
      // Downtown (DECIDED by xxRome): west fork complete (Bukit Panjang
      // quota + boss first-clear) AND Lv160, entered only via Bayfront's
      // east portal. The portal names whichever requirement is missing.
      // v42.31: Bukit Panjang's taxi stand (exit.taxi) is a second
      // sanctioned entry point — it runs through this same branch, so
      // the quota/boss/level conditions below are literally shared and
      // the taxi opens exactly when Bayfront's east portal does.
      const viaTaxi=from.exits.find(e=>e.step===step)?.taxi===true
      if(s.stage!==bayfront&&!viaTaxi)return 'Enter DTL East via Bayfront'
      const end=stages[dtlWest.at(-1)],endStop=stop(s,dtlWest.at(-1))
      if(!endStop||endStop.killCount<end.target)return 'Complete the '+displayName(end)+' quota'
      if(!firstClear(endStop))return 'Defeat '+end.boss
      return s.level<to.level?'Requires Lv. '+to.level:''
    }
    if(pos===0){
      if(branch==='west'){if(s.stage!==bayfront)return 'Enter DTL West via Bayfront'}
      else if(s.stage!==last)return 'Enter CCL via HarbourFront'
    }
    else {
      const prev=stages[chain[pos-1]]
      if(s.stage!==prev.id)return 'Enter via '+displayName(prev)
      if(prev.boss&&!firstClear(s))return 'Defeat '+prev.boss
    }
    if(pos>0&&!chain.slice(0,pos).every(i=>stages[i].boss?firstClear(stop(s,i)):!!stop(s,i)))return 'Complete earlier campaign maps'
    return s.level<to.level?'Requires Lv. '+to.level:''
  }
  if(stop(s,id))return ''
  if(from.campaign)return 'Return via HarbourFront'
  if(step===1&&from.boss&&!firstClear(s))return 'Defeat '+from.boss
  return s.level<to.level?'Requires Lv. '+to.level:''
}
export function canRide(s,id){
  const to=stages[id]
  if(stages[s.stage]?.dungeon||to?.plane25d||!homeDiscovered(s)||!to||s.stage===id)return false
  return !!stop(s,id)&&(!to.campaign||s.finished)
}
// Route map redesign (xxRome, 2026-12-26): direct fast travel from the
// route map menu. Eligibility is VISITED ONLY — a stop record unlocks
// Travel, replacing canRide's extra gates (home discovered, NEL
// campaign finished) for this menu. Targets are exactly the five MRT
// lines' stations plus Changi Airport T3 (airport destinations stay
// ticket-and-fly via T3). Safety limits stay: no travel to the
// current station, and no travel out of (or into) a dungeon /
// plane25d stage.
const FAST_TRAVEL_IDS=new Set([...route,...circle,...dtlWest,...dtlEast,ewlHub,ewlChangi,...ewlMain,...nslMain,T3_ID,TUT_ID])
export function canFastTravel(s,id){
  const to=stages[id],from=stages[s.stage]
  if(!to||s.stage===id||!FAST_TRAVEL_IDS.has(id))return false
  // v50.00: the Tutorial Promenade (133) is plane25d but IS a route
  // map stop — travel to it (revisits; pre-v50 veterans count as
  // complete) and away from it (once the tutorial is done) is
  // allowed; other plane25d stages stay barred. A player mid-
  // tutorial cannot fast-travel out (skip/exit portals are the way).
  if(from?.dungeon||to.dungeon)return false
  const tutTo=id===TUT_ID,tutFrom=s.stage===TUT_ID
  if(!tutTo&&!tutFrom&&(from?.plane25d||to.plane25d))return false
  if(tutFrom&&s.tutorial&&!s.tutorial.done)return false
  if(tutTo)return !!stop(s,id)||tutorialComplete(s)
  return !!stop(s,id)
}

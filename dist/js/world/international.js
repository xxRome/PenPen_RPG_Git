import {PLANE as P,RULES,ENCOUNTER as E} from '../progression/dungeon-numbers.js'
import {ground,ledge} from './plane.js'

export const countries=[
  {id:1000,name:'Malaysia',shop:'pen-nasikandar'},
  {id:3000,name:'South Korea',shop:'icn-kfood'},
  {id:2000,name:'Japan',shop:'hnd-sushi'}
]
// Stable dungeon key = first room ID. Stage IDs never depend on sort order.
const directory=[
  [1010, 324, 1001, "Penang", "KOMTAR Tower", "Rogue Observation Deck Core"],
  [1014, 329, 1001, "Penang", "Clan Jetties", "Jetty Smuggler Boss"],
  [1018, 334, 1001, "Penang", "Kek Lok Si Depths", "Pagoda Guardian"],
  [1022, 339, 1002, "Kedah", "Lembah Bujang — Candi Bukit Batu Pahat", "Candi Stone Guardian"],
  [1026, 345, 1002, "Kedah", "Sungai Batu — Ancient Smeltworks", "Smeltworks Furnace Golem"],
  [1030, 350, 1002, "Kedah", "Gunung Jerai", "Jerai Peak Spirit"],
  [1034, 355, 1003, "Kuala Lumpur", "Batu Caves", "Cave Temple Guardian"],
  [1038, 361, 1003, "Kuala Lumpur", "Petronas Twin Towers", "Twin Core AI"],
  [1042, 366, 1003, "Kuala Lumpur", "KL Tower", "Broadcast Tower Warden"],
  [1046, 371, 1004, "Melaka", "A Famosa Ruins", "Fortress Revenant"],
  [1050, 377, 1004, "Melaka", "Jonker Night Market", "Night Market King"],
  [1054, 382, 1004, "Melaka", "Melaka River — Straits Mosque", "River Tide Serpent"],
  [1058, 387, 1005, "Johor", "Kota Tinggi Falls", "Falls Water Elemental"],
  [1062, 393, 1005, "Johor", "Gunung Ledang", "Ledang Princess Shade"],
  [1066, 399, 1005, "Johor", "Danga Bay", "Bay Carnival Boss"],
  [3010, 403, 3001, "Seoul", "Gyeongbokgung", "Palace Gate General"],
  [3014, 409, 3001, "Seoul", "N Seoul Tower", "Namsan Signal Wraith"],
  [3018, 415, 3001, "Seoul", "DMZ Tunnels", "Tunnel Boring Machine"],
  [3022, 420, 3002, "Busan", "BIFF Square — Midnight Screening", "Phantom Projectionist"],
  [3026, 426, 3002, "Busan", "Gamcheon Culture Village", "Gamcheon Maze Keeper"],
  [3030, 432, 3002, "Busan", "Jagalchi Market", "Jagalchi Kraken"],
  [3034, 437, 3003, "Jeju", "Seongsan Ilchulbong", "Crater Sunrise Drake"],
  [3038, 443, 3003, "Jeju", "Manjanggul Lava Tube", "Lava Tube Wyrm"],
  [3042, 449, 3003, "Jeju", "Hallasan", "Hallasan Summit Spirit"],
  [2010, 453, 2001, "Tokyo", "Senso-ji Depths", "Thunder Gate Oni"],
  [2014, 459, 2001, "Tokyo", "Akihabara Arcades", "Arcade Cabinet Boss"],
  [2018, 465, 2001, "Tokyo", "Tokyo Skytree", "Skytree Antenna Core"],
  [2022, 470, 2002, "Kyoto", "Fushimi Inari", "Inari Fox Matriarch"],
  [2026, 476, 2002, "Kyoto", "Arashiyama Grove", "Grove Bamboo Golem"],
  [2030, 482, 2002, "Kyoto", "Kinkaku-ji", "Golden Phoenix"],
  [2034, 487, 2003, "Sapporo", "Sapporo Clock Tower", "Clockwork Curator"],
  [2038, 493, 2003, "Sapporo", "Mt Moiwa", "Moiwa Night Panther"],
  [2042, 499, 2003, "Sapporo", "Shiroi Koibito Park — Finale", "Grand Chocolatier (FINAL BOSS)"],
]
export const dungeons=directory.map(([id,level,hub,city,name,boss])=>({
  id,level,hub,city,name,boss,country:hub-hub%1000,
  previous:directory.find(r=>r[0]===id-4&&r[2]===hub)?.[0]
}))
export const hubs=dungeons.filter(d=>!d.previous)
// Keyed by first stage. Reuse matching licensed art pairs and guardians
// without importing source-map mechanics or making IDs depend on array order.
const encounters={
  1010:['digital',86,93,56,'Lobby','Cubicle floors','Sky lobby','Observation deck'],
  1014:['harbour',75,129,33,'Clan pier','Stilt houses','Cargo quay'],
  1018:['heritage',65,106,46,'Temple steps','Lantern hall','Pagoda'],
  1022:['park',91,104,48,'Museum path','Stone terraces','Sanctuary'],
  1026:['railway',55,73,112,'Iron pits','Bellows','Furnace'],
  1030:['garden',104,68,68,'Foothills','Orchid trail','Mist ridge'],
  1034:['kampong',65,90,65,'Stairway','Limestone hall','Cave shrine'],
  1038:['plaza',45,56,45,'Concourse','Skybridge','Twin cores'],
  1042:['digital',50,60,51,'Lift hall','Signal room','Broadcast deck'],
  1046:['heritage',48,107,29,'Ramparts','Armoury','Porta de Santiago'],
  1050:['market',85,54,40,'Night stalls','Food lane','Lantern square'],
  1054:['water',129,58,129,'Riverwalk','Boat dock','Strait'],
  1058:['river',115,79,83,'River camp','Lower falls','Cascade'],
  1062:['garden',68,104,23,'Trailhead','Forest','Summit'],
  1066:['harbour',62,79,41,'Ticket hall','Boardwalk','Ferris wheel'],
  3010:['heritage',48,91,48,'Palace gate','Courtyard','Throne hall'],
  3014:['digital',90,50,93,'Cable car','Signal floor','Lookout'],
  3018:['railway',107,55,71,'Checkpoint','Service tunnels','Bore shaft'],
  3022:['market',62,117,117,'Box office','Red carpet','Cinema'],
  3026:['heritage',49,125,49,'Mural lane','Studio','Rooftops'],
  3030:['harbour',52,75,52,'Fish market','Ice house','Harbour'],
  3034:['water',79,104,120,'Tuff shore','Crater path','Sunrise rim'],
  3038:['railway',73,50,109,'Lava tubes','Stone bridge','Magma chamber'],
  3042:['garden',104,68,104,'Forest trail','Alpine pass','Crater lake'],
  2010:['heritage',47,106,54,'Thunder gate','Market lane','Main hall'],
  2014:['digital',64,126,50,'Game centre','Circuit floor','Server vault'],
  2018:['plaza',90,56,127,'Ticket lobby','Tembo deck','Antenna'],
  2022:['heritage',91,65,28,'Shrine path','Torii gates','Inner shrine'],
  2026:['garden',68,104,68,'Bamboo trail','Grove','Mountain garden'],
  2030:['park',65,90,47,'Mirror pond','Gold pavilion','Phoenix roof'],
  2034:['railway',71,96,69,'Clock museum','Pendulum','Bell chamber'],
  2038:['park',104,90,114,'Ropeway','Forest pass','Night overlook'],
  2042:['mall',94,124,124,'Sweet shop','Chocolate factory','Grand salon']
}
const common=(id,name,level,theme)=>({
  id,name,level,theme,plane25d:true,code:'INT'+id,codes:['INT'+id],area:name,street:name,
  length:P.width,backgroundHeight:P.height,blankBackground:true,tint:'none',outbound:1,difficulty:E.tier,
  nodes:[],npcs:[],target:0,mobs:[],boss:null,styles:[0,1,0,1],campaign:false
})
export function internationalZones(stages,mobNames){
  const zones=[]
  for(const {hub:id,country,city,level} of hubs){
    const name=id===1001?'George Town · Penang':city
    const shop=countries.find(c=>c.id===country).shop
    zones.push({...common(id,name,level,'plaza'),bg:'hub-'+id,hub:id,country,safeHub:true,
      exits:[{x:175,y:ground(.5),step:2,dest:country,name:stages[country].name}],
      nodes:[
        {x:680,service:'dungeons',name:'Dungeon PenPen'},
        {x:1340,service:'rest',name:'Rest point'},
        {x:2040,shop,name:'Local kitchen'},
        {x:2800,service:'travel',name:'Travel PenPen'},
        {x:3550,service:'passport',name:'Passport office'}
      ].map(n=>({...n,y:ground(.5)}))})
  }
  for(const d of dungeons){
    const [theme,first,second,boss,...rooms]=encounters[d.id]
    for(let room=1;room<=4;room++){
      const skins=d.id===1010?['esplanade-ccl-1','paya-lebar-ewl-ewl-2','tanjong-pagar-ewl-1','tanjong-pagar-ewl-2']:[...stages[first].mobs,...stages[second].mobs]
      const names=d.id===1010?['Komtar Office Auntie','Rogue Photocopier','KPI-Obsessed Manager','Rogue Swivel Chair']:
        skins.map(k=>mobNames[k])
      const mobs=room===1?skins.slice(0,2):room===2?skins.slice(2):room===3?skins:skins.slice(3)
      const id=d.id+room-1,title=rooms[room-1]??d.boss
      zones.push({...common(id,d.name+' · '+title,d.level,theme),dungeon:d.id,hub:d.hub,room,
        bg:'room-'+id,mobs,labels:Object.fromEntries(skins.map((k,j)=>[k,names[j]])),
        boss:room===4?d.boss:null,guardian:room===4?stages[boss].guardian:null,
        exits:[{x:175,y:ground(.5),step:2,dest:d.hub,name:'Abandon run'},
          {x:3825,y:ground(.5),step:3,dest:room===4?d.hub:id+1,name:room===4?'Return to '+d.city:'Section '+(room+1)}]})
    }
  }
  return zones
}

export function planeLayout(z,difficulty='normal'){
  const platforms=z.room===4?[]:E.platforms.map(x=>({x,y:ledge,w:E.width}))
  const spawns=[]
  function add(x,lane,elite=false,upper=false){
    spawns.push({x,y:upper?ledge:ground(lane),z:lane,upper,elite,left:x-E.patrol,right:x+E.patrol})
  }
  if(z.room&&z.room!==4){
    for(const a of platforms){
      add(a.x,E.back);add(a.x+E.upperOffset,E.middle,false,true);add(a.x+E.frontOffset,E.front)
    }
  }
  if(RULES[difficulty].elite.includes(z.room))add(E.eliteX,E.middle,true)
  return {platforms,spawns,coins:[],chests:[]}
}

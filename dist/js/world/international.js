import {PLANE as P,RULES,ENCOUNTER as E,GRIND_SPAWN_BOOST} from '../progression/dungeon-numbers.js'
import {ground,ledge} from './plane.js'
import {my} from './dungeons-my.js'
import {kr} from './dungeons-kr.js'
import {jp} from './dungeons-jp.js'
import {tw} from './dungeons-tw.js'
import {cn} from './dungeons-cn.js'
import {platformsByMap} from './international-platforms.js'

export const countries=[
  {id:1000,name:'Malaysia',shop:'pen-nasikandar',kitchen:'kitchen-my',guide:'pen-heritage',clerk:'pen-souvenir'},
  {id:3000,name:'South Korea',shop:'icn-kfood',kitchen:'kitchen-kr',guide:'icn-craft',clerk:'icn-souvenir'},
  {id:2000,name:'Japan',shop:'hnd-sushi',kitchen:'kitchen-jp',guide:'hnd-tea',clerk:'hnd-souvenir'},
  // v57.04 (xxRome, Taiwan expansion): guide/clerk name the airport
  // Heritage / Souvenir shopkeeper keys' art stems — TPE's are its
  // own pen-tpe-* set, so the country row carries the full stems.
  {id:4000,name:'Taiwan',shop:'tpe-beefnoodle',kitchen:'kitchen-tw',guide:'pen-tpe-heritage',clerk:'pen-tpe-souvenir'},
  // v58.00 (xxRome, China expansion): same full-stem pattern as
  // Taiwan — PVG's shopkeepers are its own pen-pvg-* set.
  {id:5000,name:'China',shop:'pvg-pekingduck',kitchen:'kitchen-cn',guide:'pen-pvg-heritage',clerk:'pen-pvg-souvenir'}
]
export const hubs=[...my,...kr,...jp,...tw,...cn].map((h,i,list)=>({...h,
  country:h.hub-h.hub%1000,level:parseInt(h.range,10),previousHub:list[i-1]?.hub
}))
export const dungeons=hubs.flatMap(({hub,city,country,dungeons:list,previousHub})=>
  list.map((d,i)=>({...d,city,hub,country,previousHub,previous:list[i-1]?.id})))
const common=(id,name,level,theme)=>({
  id,name,level,theme,plane25d:true,code:'INT'+id,codes:['INT'+id],area:name,street:name,
  length:P.width,backgroundHeight:P.height,bgGroundDrop:P.buffer,floorTop:P.floorTop,
  bg:'int-'+id,tint:'none',outbound:1,difficulty:E.tier,
  nodes:[],npcs:[],target:0,mobs:[],boss:null,styles:[0,1,0,1],campaign:false
})
const mid=ground(E.middle)
const hubZoneName=h=>h.hub===1001?'George Town · Penang':h.hub===1002?'Sungai Petani · Kedah':h.city
export function internationalZones(stages){
  const zones=[]
  // v56.18 (xxRome): hub chains — within each country the five
  // hubs link in level order (their order in the hubs array) with
  // the airport at both ends: Airport >< H1 >< H2 >< H3 >< H4 ><
  // H5 >< Airport. Every hub therefore carries exactly TWO
  // portals (left + right below). The Traveller PenPen 'travel'
  // service is untouched and keeps working alongside the chain.
  const chains={}
  for(const h of hubs)(chains[h.country]??=[]).push(h)
  for(const {hub:id,country,city,level,dialogue} of hubs){
    const name=hubZoneName({hub:id,city})
    const chain=chains[country],ci=chain.findIndex(h=>h.hub===id)
    const prev=ci>0?chain[ci-1]:null,next=ci<chain.length-1?chain[ci+1]:null
    // v56.27 (xxRome): the Local Kitchen is its own vendor
    // ('kitchen-<cc>') selling the country's 6-item kitchen menu at
    // base prices — it no longer borrows the airport Food shop key
    // (which now carries the 1.5x airport markup in game.js).
    const {kitchen:shop}=countries.find(c=>c.id===country)
    const cc={1000:'my',3000:'kr',2000:'jp',4000:'tw',5000:'cn'}[country]
    // v52.00 (xxRome, expansion pack item C): the service order on
    // EVERY international hub is Passport Office, Rest Point,
    // Dungeon Bot, Traveller PenPen, Local Kitchen. Kedah's old
    // kitchen/traveller swap is retired — all 15 hubs share the
    // one layout.
    const nodes=[
      {x:680,service:'passport',name:'Passport office',art:'passport',asset:'assets/international/passport-office.webp'},
      {x:1340,service:'rest',name:'Rest point',art:'rest-'+cc,asset:'assets/international/rest-'+cc+'.webp'},
      {x:2040,service:'dungeons',name:'Dungeon Bot',art:'dungeon',asset:'assets/international/dungeon-entry-npc.webp'},
      {x:2800,service:'travel',name:'Traveller PenPen',art:'traveller',asset:'assets/international/traveller-penpen.webp'},
      {x:3550,shop,name:'Local kitchen',art:'kitchen-'+cc,asset:'assets/international/kitchen-'+cc+'.webp'}
    ].map(n=>({...n,y:mid}))
    zones.push({...common(id,name,level,'plaza'),hub:id,country,safeHub:true,dialogue,restName:name,
      // v49.22/v49.25 playtest (xxRome): George Town's panorama went
      // 4000x1100 (floor line row 874 -> floorTop .795) as a per-map
      // override. v50.06 (xxRome, Malaysia locked set): the same
      // 4000x1100 / floorTop .795 override is now the Malaysia-hub
      // standard — all five MY hubs (1001-1005) run it. v50.17
      // (xxRome, Korea full set): the same hub standard extends to
      // the three KR hubs (3001-3003, country===3000) with their new
      // 4000x1100 panoramas. v50.20 (xxRome, Japan full set): the
      // same hub standard extends to the three JP hubs (2001-2003,
      // country===2000) with their new 4000x1100 panoramas. v52.00:
      // the expansion hubs (2004/2005 JP, 3004/3005 KR) join the
      // same country-based standard. Every dungeon room stays
      // 1500 / .849, and no gameplay geometry (depth, tiers,
      // platforms) changes.
      // v57.04: Taiwan's five hubs (4001-4005, country===4000) join
      // the same 4000x1100 / floorTop .795 hub standard.
      // v58.00: China's five hubs (5001-5005, country===5000) join it too.
      ...(country===1000||country===3000||country===2000||country===4000||country===5000?{backgroundHeight:1100,floorTop:.795}:{}),
      // v56.18: left portal -> previous hub in the chain (the
      // airport for H1 — that record is byte-identical to the
      // pre-chain single exit); right portal -> next hub (the
      // airport for H5). The right portal stands at x3850, not the
      // dungeon rooms' 3825: the Local Kitchen node at x3550 draws
      // a 296-wide front ending at x3698, and the portal audit's
      // generic portal boxes (282 art / 294 board) at 3825 would
      // overlap it — 3850 clears both boxes and stays inside the
      // 4000-wide map. Exit names are the destinations' zone
      // names, which is how portals.js resolves the board's level.
      exits:[
        {x:175,y:mid,step:2,dest:prev?prev.hub:country,name:prev?hubZoneName(prev):stages[country].name},
        {x:3850,y:mid,step:3,dest:next?next.hub:country,name:next?hubZoneName(next):stages[country].name}
      ],nodes,
      artAssets:nodes.map(n=>['intl-'+n.art,n.asset])})
  }
  for(const d of dungeons){
    const skins=d.species.map((_,i)=>'int-'+d.id+'-'+i)
    const labels=Object.fromEntries(skins.map((k,j)=>[k,d.species[j]]))
    d.rooms.forEach(({title,packs},i)=>{
      const room=i+1,id=d.id+i,boss=room===4
      // Room 4 lists the full skin set (v49.17) so Grind's borrowed
      // room-3 adds resolve their roles; its own spawns stay boss-only.
      const mobs=[skins.slice(0,2),skins.slice(2),skins,skins][i]
      zones.push({...common(id,d.name+' · '+title,d.level,d.theme),dungeon:d.id,hub:d.hub,room,
        mobs,labels,packs,skins,boss:boss?d.boss:null,guardian:boss?'int-'+d.id+'-boss':null,
        exits:[...(room===1?[{x:175,y:mid,step:2,dest:d.hub,name:'Abandon run'}]:[]),
          {x:3825,y:mid,step:3,dest:boss?d.hub:id+1,name:boss?'Return to '+d.city:'Section '+(room+1)}]})
    })
  }
  return zones
}

export function planeLayout(zone,difficulty='normal',random=Math.random){
  const platforms=platformsByMap[zone.id].map(([x,w,y])=>({x,y:y??ledge,w}))
  const spawns=[],rule=RULES[difficulty]
  // v49.17 Grind: the boss room (packs: []) borrows room 3's first two
  // packs as respawning adds; other modes keep the empty boss room.
  const packs=zone.room===4&&difficulty==='grind'
    ?dungeons.find(d=>d.id===zone.dungeon)?.rooms[2].packs.slice(0,2):zone.packs
  if(!packs?.length)return {platforms,spawns,coins:[],chests:[]}
  function add(x,z,species,extra={}){
    const upper=!!extra.upper
    spawns.push({x,z,upper,y:upper?ledge:ground(z),skin:zone.skins[species],object:species%2===1,
      left:x-E.patrol,right:x+E.patrol,...extra})
  }
  let total=0,objects=0
  for(const [index,[centre,lane,base,species]] of packs.entries()){
    // v49.17 Grind pack size: n = min(base + 6, ceil(base x 1.6)).
    // v56.20 (xxRome): Grind scales that whole min() result by
    // GRIND_SPAWN_BOOST (x1.3, rounded) — both terms move together,
    // so the cap cannot cancel the density term or vice versa.
    // Other difficulties keep the plain formula untouched.
    const grown=Math.min(base+(difficulty==='grind'?6:E.packGrowth),Math.ceil(base*rule.density))
    const n=difficulty==='grind'?Math.round(grown*GRIND_SPAWN_BOOST):grown
    const platform=platforms[index]
    for(let i=0;i<n;i++){
      const object=Math.round(++total*rule.object)>objects
      if(object)objects++
      const role=species+Number(object)
      if(i===1&&platform){
        const {x,w}=platform
        add(x+w/2,E.middle,role,{upper:true,left:x+35,right:x+w-35})
      }else add(centre+(i-(n-1)/2)*E.spacing,lane,role)
    }
  }
  const [, , , pair]=packs[1]
  if(rule.elite.includes(zone.room))add(packs[1][0],E.middle,pair+1,{elite:true})
  if(zone.room!==4)add(600+random()*2800,random(),packs[0][3],{rare:true,left:380,right:3620})
  return {platforms,spawns,coins:[],chests:[]}
}

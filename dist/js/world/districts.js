import {planeLayout} from './international.js'
import {mobMaxFor} from './mob-spawns.js'
// Compact hunting routes. Each row contains pairs of left and right edges
// in hundredths of the map width, from street level upwards.
const routes=[
  [[7,45,54,93],[16,84],[6,39,60,94],[27,73]],
  [[5,34,40,62,68,95],[13,46,55,88],[25,76],[9,42,59,90]],
  [[9,90],[5,42,57,94],[18,50,56,82],[26,73]],
  [[6,47,53,94],[16,82],[7,35,41,63,69,94],[18,52,59,83]],
  [[7,65,73,94],[13,42,48,91],[7,53,62,86],[23,77]],
  [[8,42,49,91],[12,78],[19,52,59,92],[9,43,55,80]]
]
const patterns={
  hougang:0,central:2,sengkang:1,punggol:4,quay:3,buangkok:5,coast:2,boonkeng:0,
  bras:1,esplanade:4,stadium:0,dakota:5,holland:2,onenorth:3,kent:4,hawpar:5,labrador:1,cantonment:2
}
function fillLanes(spawns,lanes,count,eliteY=-624){
  const rows=lanes.map(p=>({...p,count:0}))
  for(let i=0;i<count;i++){
    const best=rows.reduce((a,b)=>a.w/(a.count+1)>=b.w/(b.count+1)?a:b)
    best.count++
  }
  for(const {x,y,w,count} of rows){
    for(let i=0;i<count;i++){
      const step=w/count,at=x+(i+.5)*step,span=Math.max(8,Math.min(122,step*.5-20))
      spawns.push({x:at,y,left:at-span,right:at+span,elite:y===eliteY&&i===Math.floor(count/2)})
    }
  }
}
function marketLanes(map,z,count){
  // Patrol only clear ledge segments. Keep shops, transfer landings,
  // transfer landings and both street entrances safe.
  const lanes=[]
  for(const {x,y,w} of map.platforms){
    let start=x+30
    for(const pt of [...z.nodes,...map.chests].filter(o=>o.y===y&&o.x>=x&&o.x<=x+w).sort((a,b)=>a.x-b.x)){
      if(pt.x-165>start+105)lanes.push({x:start,y,w:pt.x-165-start})
      start=Math.max(start,pt.x+165)
    }
    if(x+w-30>start+105)lanes.push({x:start,y,w:x+w-30-start})
  }
  if(lanes.length)fillLanes(map.spawns,lanes,count,z.campaign?Math.min(...lanes.map(p=>p.y)):z.combat?-492:-624)
}
// Resample a built spawn list down to the map's tuned count from
// mob-spawns.js. Each physical lane shrinks proportionally, keeping at
// least one spawn per lane and every elite in its lane, so kept spawns
// (elites included) retain their original slot IDs and saved respawn
// timers stay bound to them.
function thinSpawns(map,target){
  const groups=new Map()
  for(const [slot,spawn] of map.spawns.entries()){
    const lane=spawn.y===0?'ground':map.platforms.findIndex(p=>p.y===spawn.y&&spawn.x>=p.x&&spawn.x<=p.x+p.w)
    if(!groups.has(lane))groups.set(lane,[])
    groups.get(lane).push({...spawn,slot})
  }
  const lanes=[...groups.values()].map(spots=>{
    const minimum=Math.max(1,spots.filter(s=>s.elite).length),ideal=spots.length*target/map.spawns.length
    return {spots,minimum,ideal,count:Math.max(minimum,Math.floor(ideal))}
  })
  let remaining=target-lanes.reduce((sum,l)=>sum+l.count,0)
  while(remaining!==0){
    const candidates=lanes.filter(l=>remaining>0?l.count<l.spots.length:l.count>l.minimum)
    if(!candidates.length)throw new Error('Invalid mob density target')
    const best=candidates.reduce((a,b)=>remaining>0?(a.ideal-a.count>=b.ideal-b.count?a:b):(a.count-a.ideal>=b.count-b.ideal?a:b))
    best.count+=Math.sign(remaining);remaining-=Math.sign(remaining)
  }
  const selected=[]
  for(const {spots,count} of lanes){
    const keep=spots.filter(s=>s.elite)
    if(!keep.length)keep.push(spots[0])
    // Greedily retain the spawn furthest from any selected spawn, spreading
    // survivors over each ledge rather than deleting one end of the map.
    while(keep.length<count){
      const distance=s=>Math.min(...keep.map(k=>Math.abs(k.x-s.x)))
      const candidates=spots.filter(s=>!keep.includes(s))
      keep.push(candidates.reduce((a,b)=>distance(a)>=distance(b)?a:b))
    }
    selected.push(...keep)
  }
  map.spawns=selected.sort((a,b)=>a.slot-b.slot)
}
export function district(z,id){
  if(z.plane25d)return planeLayout(z)
  // v43.11: Type C — Interior (T3 pack §2): one continuous ghost tier
  // spanning nearly the whole hall, its top on the panorama's floor
  // top line (y=-84). No spawns, coins or chests — a safe hub.
  // v45.00: Type D airports carry their own measured tier/platform
  // on the zone (tierY/platformX/platformW); T3's values are the
  // defaults, so its platform is byte-identical.
  if(z.interior)return {platforms:[{x:z.platformX??120,y:-(z.tierY??84),w:z.platformW??4560}],spawns:[],coins:[],chests:[]}
  const {bg,length,town}=z
  const map={platforms:[],spawns:[],coins:[],chests:[]}
  // Mob counts come only from mob-spawns.js, keyed by stage ID (xxRome,
  // 2026-12-23). Elite slot IDs are authored against a denser namespace
  // than some tuned counts, so build at whichever is larger and resample
  // down to the tuned count (per-lane proportional, elites first).
  const target=mobMaxFor(id)
  const build=Math.max(target,...(z.eliteSlots??[]).map(slot=>slot+1))
  const {platforms,spawns,coins,chests}=map
  let rows=z.platformRows??(town?[[6,48,52,94],[8,47,53,92],[10,46,54,90]]:routes[patterns[bg]])
  if(z.platformLevels!=null){
    rows=rows.slice(0,z.platformLevels)
    // The tall pilot gains a centred, reachable fourth ledge. Keep all
    // other row patterns and terrain style distinct.
    while(rows.length<z.platformLevels)rows.push([30,70])
  }
  if(!town){
    // v38.15 dynamic rows (xxRome approved the spawn rematch): stagger
    // alternate tiers and split the widest bars so combat layouts stop
    // lining up in columns. Spawns are derived from these rows by
    // fillLanes below, so patrols match the new geometry; per-map mob
    // totals come from mob-spawns.js and are unchanged. Work on copies,
    // never the shared pattern/record arrays.
    rows=rows.map((row,level)=>{
      const off=level%2?4:-2,out=[]
      for(let j=0;j<row.length;j+=2){
        let s=row[j]+off,e=row[j+1]+off
        if(s<1){e+=1-s;s=1}
        if(e>99){s-=e-99;e=99}
        const w=e-s
        if(w>=62){const gap=w>=75?7:6,half=(w-gap)/2;out.push(s,Math.round(s+half),Math.round(s+half)+gap,e)}
        else out.push(s,e)
      }
      return out
    })
  }
  for(const [level,row] of rows.entries()){
    for(let j=0;j<row.length;j+=2){
      const flip=!town&&length%2===1
      const x=Math.round(length*(flip?100-row[j+1]:row[j])/100)
      const w=Math.round(length*(row[j+1]-row[j])/100)
      const y=-(level+1)*(z.platformSpacing??(town?164:156))
      platforms.push({x,y,w})
      for(let i=0;i<Math.floor(w/160);i++)coins.push({x:x+95+i*160,y:y-56})
    }
  }
  if(town){
    // A transfer always has supporting ledges directly underneath it.
    chests.push({x:Math.round(length*.34),y:-(z.platformSpacing??164)})
    if(z.mobs.length)marketLanes(map,z,build)
    if(z.layoutPilot&&z.mobs.length){
      // v42.35 (xxRome, platform-layout rollout Batch 1): combat towns
      // gain the same safe gap ledge the pilot's combat maps carry —
      // a spawn-free ledge in a gap on an existing tier, appended
      // after marketLanes so no patrol lane is ever built from it.
      // Safe towns and the home village have no mobs and need none.
      const tiers=[...new Set(platforms.map(p=>p.y))].sort((a,b)=>b-a)
      for(const y of tiers){
        const taken=platforms.filter(p=>p.y===y).map(p=>[p.x,p.x+p.w]).sort((a,b)=>a[0]-b[0])
        const gaps=[];let cur=0
        for(const [a,b] of taken){if(a>cur)gaps.push([cur,a]);cur=Math.max(cur,b)}
        if(cur<length)gaps.push([cur,length])
        const ok=gaps.filter(([a,b])=>b-a>=340)
        if(!ok.length)continue
        const [a,b]=ok[0],w=Math.min(b-a,Math.max(420,Math.round(length*.13)))
        platforms.push({x:a+Math.round((b-a-w)/2),y,w,safe:true})
        break
      }
    }
  }else{
    const count=build
    // v42.33 (xxRome, platform-layout pilot): pilot maps allocate the
    // ground lane ~25% of the build count; the taper over the tiers is
    // carried by the authored platform widths (fillLanes balances by
    // width). All other maps keep the quota-based ground count.
    const ground=z.layoutPilot?Math.round(count*.25):Math.max((z.spawnQuota??z.target)+1,Math.round(count*.23))
    fillLanes(spawns,[{x:595,y:0,w:length-1190}],ground)
    const lanes=platforms.map(p=>({...p,x:p.x+25,w:p.w-50}))
    if(bg==='coast'||bg==='buangkok')chests.push({x:length-575,y:0},{x:575,y:0})
    for(const lane of [lanes[0],lanes.at(-1)]){
      chests.push({x:lane.x+45,y:lane.y})
      lane.x+=142;lane.w-=142
    }
    fillLanes(spawns,lanes,count-ground,z.campaign||z.mapSize?Math.min(...lanes.map(p=>p.y)):-624)
    for(let x=740;x<length-500;x+=480)for(const dx of [-55,0,55])coins.push({x:x+dx,y:dx?-58:-80})
    // v38.14 safe platforms: spawn-free ledges appended after lanes, chests
    // and spawns are derived, so mob counts, elite slots, spawn positions
    // and chest placement are untouched; lanes are never built from them.
    // Sized maps (pilots/sectors) pin their platform y-levels and minimum y
    // in guard tests, so their ledges sit in horizontal gaps on existing
    // tiers. Unsized maps get the half-tier perch + above-top sanctuary.
    const spacing=z.platformSpacing??156,half=Math.round(spacing/2)
    const seed=[...bg].reduce((a,c)=>a+c.charCodeAt(0),0),lowLeft=seed%2===0
    const tiers=[...new Set(platforms.map(p=>p.y))].sort((a,b)=>b-a) // shallow -> deep
    const gapAt=(y,minW,preferLeft)=>{
      const taken=platforms.filter(p=>p.y===y).map(p=>[p.x,p.x+p.w]).sort((a,b)=>a[0]-b[0])
      const gaps=[];let cur=0
      for(const [a,b] of taken){if(a>cur)gaps.push([cur,a]);cur=Math.max(cur,b)}
      if(cur<length)gaps.push([cur,length])
      const ok=gaps.filter(([a,b])=>b-a>=minW).sort((g,h)=>preferLeft?g[0]-h[0]:h[1]-g[1])
      if(!ok.length)return null
      const [a,b]=ok[0],w=Math.min(b-a,Math.max(420,Math.round(length*.13)))
      return {x:preferLeft?a+Math.round((b-a-w)/2):a+Math.round((b-a-w)/2),y,w,safe:true}
    }
    const added=[]
    if(z.mapSize){
      // Gap ledges on existing tiers only: low (first tier), step (middle
      // tier), high (top tier) — each only where a real gap exists.
      const picks=[[tiers[0],lowLeft],[tiers[Math.floor(tiers.length/2)],!lowLeft],[tiers.at(-1),lowLeft]]
      for(const [y,side] of picks){if(y==null)continue;const g=gapAt(y,340,side);if(g){added.push(g);platforms.push(g)}}
    }else if(tiers.length){
      const lowW=Math.min(700,Math.max(420,Math.round(length*.11)))
      const highW=Math.min(780,Math.max(480,Math.round(length*.13)))
      added.push({x:lowLeft?Math.round(length*.03):length-Math.round(length*.03)-lowW,y:-half,w:lowW,safe:true})
      added.push({x:lowLeft?length-Math.round(length*.05)-highW:Math.round(length*.05),y:tiers.at(-1)-half,w:highW,safe:true})
      const step=gapAt(tiers[Math.floor(tiers.length/2)],460,!lowLeft)
      if(step)added.push(step)
    }
    if(!z.mapSize)platforms.push(...added)
    for(const p of added)for(let i=0;i<3;i++)coins.push({x:p.x+Math.round(p.w*(i+1)/4),y:p.y-56})
  }
  if(z.eliteSlots){
    // Retain elite slot identities as well as mob counts across geometry changes.
    const elites=new Set(z.eliteSlots)
    spawns.forEach((spawn,i)=>{spawn.elite=elites.has(i)})
  }else if(z.mapSize&&!town){
    // Preserve the single elite budget of the pilot hunting maps.
    let eliteSeen=false
    for(const spawn of spawns)if(spawn.elite){if(eliteSeen)spawn.elite=false;eliteSeen=true}
  }
  if(z.layoutPilot){
    // v42.33 (xxRome, platform-layout pilot): pilot maps carry NO
    // coin/tuna pickups at all — no platform coins, no ground coins, no
    // safe-ledge coins — and their coinCount pins are ignored. Chests
    // are untouched. Saved found:[] indices simply match nothing, so
    // old saves load unchanged.
    coins.length=0
  }else if(z.coinCount!=null&&coins.length!==z.coinCount){
    // Keep the saved coin-slot namespace unchanged, even when platform rows
    // change. A deterministic, evenly distributed sample of the new route
    // retains every collectible ID without granting extra rewards.
    const candidates=[...coins]
    if(candidates.length<z.coinCount){
      const extra=z.coinCount-candidates.length
      const lanes=platforms.filter(p=>p.w>160)
      for(let i=0;i<extra;i++){
        const p=lanes[i%lanes.length],fraction=(Math.floor(i/lanes.length)+1)/(Math.ceil(extra/lanes.length)+1)
        candidates.push({x:Math.round(p.x+40+(p.w-80)*fraction),y:p.y-82})
      }
    }
    coins.splice(0,coins.length,...Array.from({length:z.coinCount},(_,i)=>candidates[Math.floor(i*candidates.length/z.coinCount)]))
  }
  if(spawns.length>target)thinSpawns(map,target)
  return map
}

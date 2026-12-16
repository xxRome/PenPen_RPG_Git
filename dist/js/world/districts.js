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
// Preserve the original populations through Hougang Central. The remaining
// combat maps and the two market hubs get 40% more monsters, rounded once.
const original={hougang:60,central:43,buangkok:30,sengkang:63,punggol:55,coast:45,
  little:12,chinatown:12,outram:54,quay:48,boonkeng:43,bras:45,esplanade:48,stadium:55,dakota:53,
  holland:58,onenorth:63,kent:58,hawpar:65,labrador:65,cantonment:50}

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
function marketLanes(map,z){
  // Patrol only clear ledge segments. Keep shops, transfer landings,
  // sightseeing stamps and both street entrances safe.
  const lanes=[]
  for(const {x,y,w} of map.platforms){
    let start=x+30
    for(const pt of [...z.nodes,...map.stamps,...map.chests].filter(o=>o.y===y&&o.x>=x&&o.x<=x+w).sort((a,b)=>a.x-b.x)){
      if(pt.x-165>start+105)lanes.push({x:start,y,w:pt.x-165-start})
      start=Math.max(start,pt.x+165)
    }
    if(x+w-30>start+105)lanes.push({x:start,y,w:x+w-30-start})
  }
  if(lanes.length)fillLanes(map.spawns,lanes,z.population??Math.round(original[z.bg]*1.4),z.campaign?Math.min(...lanes.map(p=>p.y)):z.combat?-492:-624)
}
// Keep the original spawn namespace (including elite IDs and saved timers).
// Thin each physical lane proportionally, keeping at least one spawn per lane.
const densityScale=Object.freeze({coast:.5,punggol:.6,sengkang:.7,buangkok:.75})
function thinSpawns(map,scale){
  const target=Math.round(map.spawns.length*scale),groups=new Map()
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
export function district(z){
  const {bg,length,town}=z
  const map={platforms:[],stamps:[],spawns:[],coins:[],chests:[]}
  const {platforms,stamps,spawns,coins,chests}=map
  let rows=z.platformRows??(town?[[6,48,52,94],[8,47,53,92],[10,46,54,90]]:routes[patterns[bg]])
  if(z.platformLevels!=null){
    rows=rows.slice(0,z.platformLevels)
    // The tall pilot gains a centred, reachable fourth ledge. Keep all
    // other row patterns and terrain style distinct.
    while(rows.length<z.platformLevels)rows.push([30,70])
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
    if(z.trail)for(const [i,percent] of [14,57,84].entries()){
      stamps.push({x:Math.round(length*percent/100),y:(i===1?-1:-2)*(z.platformSpacing??164),name:z.trail[i]})
    }
    chests.push({x:Math.round(length*.34),y:-(z.platformSpacing??164)})
    if(z.mobs.length)marketLanes(map,z)
  }else{
    const count=z.population??Math.round(original[bg]*(z.circle||['boonkeng','quay'].includes(bg)?1.4:1))
    const ground=Math.max((z.spawnQuota??z.target)+1,Math.round(count*.23))
    fillLanes(spawns,[{x:595,y:0,w:length-1190}],ground)
    const lanes=platforms.map(p=>({...p,x:p.x+25,w:p.w-50}))
    if(bg==='coast'||bg==='buangkok')chests.push({x:length-575,y:0},{x:575,y:0})
    for(const lane of [lanes[0],lanes.at(-1)]){
      chests.push({x:lane.x+45,y:lane.y})
      lane.x+=142;lane.w-=142
    }
    fillLanes(spawns,lanes,count-ground,z.campaign||z.mapSize?Math.min(...lanes.map(p=>p.y)):-624)
    for(let x=740;x<length-500;x+=480)for(const dx of [-55,0,55])coins.push({x:x+dx,y:dx?-58:-80})
  }
  if(z.eliteSlots){
    // Retain elite slot identities as well as population across geometry changes.
    const elites=new Set(z.eliteSlots)
    spawns.forEach((spawn,i)=>{spawn.elite=elites.has(i)})
  }else if(z.mapSize&&!town){
    // Preserve the single elite budget of the pilot hunting maps.
    let eliteSeen=false
    for(const spawn of spawns)if(spawn.elite){if(eliteSeen)spawn.elite=false;eliteSeen=true}
  }
  if(z.coinCount!=null&&coins.length!==z.coinCount){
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
  if(Object.hasOwn(densityScale,bg))thinSpawns(map,densityScale[bg])
  return map
}

import {stampReward,xpGap} from '../progression/balance.js'
import {stations} from './nel.js'
import {circleAreas,spurCodes,loopCodes} from './circle.js'

export const lines={NE:'#8829ad',CC:'#da7400',DT:'#1257a7',NS:'#cd2438',EW:'#008354'}
export const mobNames={}, streetMobs={}
export const bosses={}
const fights={
  outram:   [30,3.3,'medic','Pearl\'s Hill Guardian',['cart','patch']],
  central:  [20,.55,'trouble','Trolley Trouble',['trolley','delivery','chicken','bag']],
  buangkok: [15,.15,'guardian','Kampong Guardian',['rooster','mud','monitor','barrow']],
  sengkang: [15,.65,'rail','LRT Express',['ticket','pigeon','repairbot','train']],
  punggol:  [12,1.1,'crab','Canal Crab',['crabling','scout','water','bikebot']],
  coast:    [10,1.7,'digital','Digital Overlord',['drone','circuit','security','holo']],
  boonkeng: [25,2,'dragon','Drain Dragon',['marketrat','drain','grocery','riverbird']],
  little:   [0,2.2,null,null,['prata','spices','jasmine','tarik']],
  chinatown:[0,2.9,null,null,['bao','parasol','lantern','angku']],
  quay:     [30,2.6,'captain','Bumboat Captain',['rivercrab','barrel','boatspirit','wisp']]
}
const tutorial={
  buangkok:['loot','Open a chest','Collect a supply chest and inspect your equipment with U. Allocate AP using J.'],
  sengkang:['combo','Finish a combo','Hold basic attack for three strikes. Use food and drinks when needed.'],
  punggol:['attack','Try basic attack','Face a monster and hold Attack. Attacks follow your facing direction.'],
  coast:['jump','Jump once','Move with Left/Right and jump. Jump again in mid-air for extra height. Hold Attack to hunt.']
}
function area(code,bg,length,theme,options={}){
  const record=stations.find(v=>v.code===code)??circleAreas.find(v=>v.code===code)
  const [target=0,difficulty=0,guardian,boss,mobs=[]]=fights[bg]||[]
  length=Math.round(length*.75)
  const zone={...record,area:record.name,street:record.name,bg,length,theme,tint:'none',
    codes:record.codes??(code?[code]:[]),town:!!record.transfers,lesson:tutorial[bg],
    target,difficulty,guardian,boss,mobs,nodes:[],...options}
  if(bg==='outram'){zone.species=['Rogue Supply Cart','Bandage Slime'];zone.styles=[0,1]}
  if(!zone.home&&zone.mobs.length&&bg!=='outram'){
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
    if(bg!=='little')stores.push(['weapon','Decathlon'],['clothing','Uniqlo'])
    stores.forEach(([shop,name],i)=>zone.nodes.push({
      shop,name,x:Math.round(length/2+(i-(stores.length-1)/2)*300),y:0
    }))
  }
  if(zone.home){
    const services=[['rest','Family Home',725],['gear','Enhancement Workshop',1050],['training','Training Grounds',2950],['board','Adventure Board',3300]]
    services.forEach(([service,name,x])=>zone.nodes.push({service,name,x,y:0}))
  }
  if(zone.trail&&zone.objectiveXP!=null)zone.stampXP=Math.floor(zone.objectiveXP/3)
  return zone
}
function circleArea(record){
  const {code,bg,length,theme,level,milestone,species}=record
  const options={circle:true}
  if(species){
    options.mobs=species.map((_,i)=>bg+(i+1))
    options.guardian=bg+'5'
    options.boss=record.boss
    options.target=8+Math.floor(level/12)
    options.difficulty=2+level/10
  }else{
    // Three one-time stamps cover the XP gap to the next suggested stop.
    options.stampXP=stampReward(level,milestone)
  }
  return area(code,bg,length,theme,options)
}
// The first fourteen IDs belong to v15 saves. Append maps without reordering them.
export const stages=[
  area('NE14','hougang',5340,'street',{home:true,town:true,trail:['Homecoming','Family supplies','Training courtyard'],objectiveXP:xpGap(10,12)}),
  area('','central',4250,'market',{local:true}),
  area('NE16','sengkang',5760,'walkway'),
  area('NE17','punggol',4970,'water'),
  area('NE12','serangoon',3140,'mall',{trail:['Junction shops','Station plaza','Transfer walk'],objectiveXP:xpGap(16,19)}),
  area('NE7','little',3220,'bazaar',{trail:['Market lane','Heritage walk','Jasmine terrace'],objectiveXP:xpGap(24,28)}),
  area('NE6','dhoby',3870,'plaza',{trail:['Plaza','Park walk','Transfer terrace'],objectiveXP:xpGap(28,32)}),
  area('NE5','quay',4700,'river'),
  area('NE15','buangkok',3650,'kampong'),
  area('NE18','coast',4480,'digital'),
  area('NE9','boonkeng',4350,'riverside'),
  area('NE4','chinatown',3560,'heritage',{trail:['Lantern lane','Market square','Shophouse roofs'],objectiveXP:xpGap(38,42)}),
  area('NE3','outram',3640,'park',{trail:['Heritage steps','Hill garden','College walk'],objectiveXP:600,combat:true}),
  area('NE1','harbour',3290,'harbour',{trail:['Cable cars','Cruise deck','VivoCity'],objectiveXP:300}),
  ...circleAreas.map(circleArea)
]
export const indexOf=code=>stages.findIndex(z=>z.code===code||z.codes.includes(code))
export const route=stations.map(s=>indexOf(s.code))
export const spur=spurCodes.map(indexOf),loop=loopCodes.map(indexOf)
export const circle=[...spur,...loop.slice(1,-1)]
export const ccCode=z=>z.codes.find(c=>c.startsWith('CC'))
export const circleSkips={
  CC4:['Nicoll Highway'],CC6:['Mountbatten'],CC10:['Tai Seng','Bartley'],
  CC13:['Lorong Chuan'],CC15:['Marymount'],CC19:['Farrer Road'],
  CC25:['Pasir Panjang'],CC27:['Telok Blangah'],CC29:['Keppel'],CC31:['Prince Edward Road']
}
export const home=indexOf('NE14'),local=indexOf(''),coast=indexOf('NE18'),last=indexOf('NE1')
export const orientation=route.slice(0,route.indexOf(home))
for(const [pos,id] of route.entries()){
  const z=stages[id]
  z.left=route[pos-1];z.right=route[pos+1]
  z.outbound=1
  z.exits=[]
  if(z.left!=null)z.exits.push({x:244,y:0,step:-1,name:stages[z.left].name})
  if(z.right!=null)z.exits.push({x:z.length-176,y:0,step:1,name:stages[z.right].name})
}
// Shared interchanges use their existing transfer platforms. Promenade's
// third CC arm closes the loop above its two street-level entrances.
for(const [pos,id] of circle.entries()){
  const z=stages[id]
  if(z.circle){
    z.left=circle[pos-1]
    z.right=circle[pos+1]??loop[0]
    z.outbound=1
    z.exits=[z.left,z.right].map((dest,i)=>({
      x:i?z.length-176:244,y:0,step:i?1:-1,name:stages[dest].name,code:ccCode(stages[dest])
    }))
  }
  for(const node of z.nodes){
    if(!node.code?.startsWith('CC')||node.terminal)continue
    node.dest=indexOf(node.code)
    node.step=node.dest===circle[pos-1]?-2:2
    z.exits.push(node)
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
export const circleStarted=s=>stages.some((z,i)=>z.circle&&!!stop(s,i))
export const homeDiscovered=s=>!!stop(s,home)
export function lock(s,step){
  const from=stages[s.stage],id=neighbor(s.stage,step),to=stages[id]
  if(!to)return 'End of line'
  // Previously visited maps remain accessible, including migrated saves.
  if(stop(s,id))return ''
  if(to.circle||from.circle){
    if(!s.finished&&!circleStarted(s))return 'Complete NEL at HarbourFront'
    if(!circleStarted(s)){
      if(s.level<50)return 'Requires Lv. 50'
      if(s.stage!==last||to.code!=='CC31')return 'Enter CCL via HarbourFront'
    }
    if(!to.circle)return 'Visit via North East Line'
    if(from.boss&&!firstClear(s))return 'Defeat '+from.boss
    return s.level<to.level?'Requires Lv. '+to.level:''
  }
  if(step===1&&from.boss&&!firstClear(s))return 'Defeat '+from.boss
  if(step===1&&from.trail&&from.objectiveXP!=null&&s.stamps.length<3&&from.home)return 'Complete homecoming'
  return s.level<to.level?'Requires Lv. '+to.level:''
}
export function canRide(s,id){
  const from=stages[s.stage],to=stages[id]
  if(!homeDiscovered(s)||!to||s.stage===id)return false
  if(stop(s,id))return true
  // The old CCL through-train remains available only after its entrance;
  // new hubs must satisfy the level gate. No express discovery on NEL.
  return circleStarted(s)&&from.town&&ccCode(from)&&to.circle&&to.town&&s.level>=to.level
}

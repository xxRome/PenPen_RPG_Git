import {rewardXpGap as xpGap,mobHP,bossHP,mapRewards} from '../progression/balance.js'
import {stations} from './nel.js'
import {circleAreas} from './circle.js'
import {downtownAreas,downtownEndLevel} from './downtown-line.js'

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
// Standard sizes are expressed directly in world units; legacy maps retain
// their original 0.75 design-length conversion until individually revamped.
export const mapSizes=Object.freeze(Object.fromEntries(Object.entries({
  A:[4000,1800,3],B:[3200,1800,3],C:[4000,2400,4],D:[2400,1800,3]
}).map(([key,[length,height,levels]])=>[key,Object.freeze({length,height,levels})])))
export const dtlMapSizes=Object.freeze({A:Object.freeze({length:4000,height:2250,levels:4}),B:Object.freeze({length:4000,height:3000,levels:6})})
const pilotMaps=Object.freeze({
  bishan:{size:'A',coins:53,eliteSlots:[56,69],cclRevampBatch:3},
  lorong:{size:'B',coins:64,eliteSlots:[68],cclRevampBatch:3},
  'serangoon-cc':{size:'C',coins:52,eliteSlots:[58,71],cclRevampBatch:3},
  taiseng:{size:'C',coins:69,eliteSlots:[72],cclRevampBatch:3},
  macpherson:{size:'B',coins:52,eliteSlots:[62,75],cclRevampBatch:3},
  paya:{size:'C',coins:53,eliteSlots:[63,77],cclRevampBatch:3},
  hawpar:{size:'A',coins:67,eliteSlots:[60],cclRevampBatch:2},
  kent:{size:'C',coins:70,eliteSlots:[57,64],cclRevampBatch:2},
  buona:{size:'C',coins:52,eliteSlots:[49,60],cclRevampBatch:2},
  holland:{size:'B',coins:60,eliteSlots:[65],cclRevampBatch:2},
  botanic:{size:'A',coins:52,eliteSlots:[56,68],cclRevampBatch:2},
  'harbour-cc':{size:'C',coins:63,eliteSlots:[44, 49],cclRevampBatch:1},
  'keppel':{size:'A',coins:64,eliteSlots:[49],cclRevampBatch:1},
  'telok':{size:'C',coins:57,eliteSlots:[51],cclRevampBatch:1},
  'pasir':{size:'A',coins:64,eliteSlots:[56],cclRevampBatch:1},
  outram:{size:'B',coins:38,eliteSlots:[56,61,68,74],revampBatch:3,landmarks:['Singapore General Hospital','Police Cantonment Complex',"Pearl’s Hill City Park"]},
  harbour:{size:'D',coins:34,eliteSlots:[],revampBatch:3,landmarks:['VivoCity','HarbourFront Centre']},
  boonkeng:{size:'B',coins:63,eliteSlots:[57],revampBatch:2,landmarks:['Bendemeer Market and Food Centre','Kallang River','Boon Keng HDB blocks']},
  dhoby:{size:'B',coins:40,eliteSlots:[],revampBatch:2,landmarks:['Plaza Singapura','The Cathay','Istana Park']},
  quay:{size:'B',coins:74,eliteSlots:[63,66],revampBatch:2,landmarks:['Riverside shophouses','Read Bridge','Clarke Quay waterfront']},
  chinatown:{size:'D',coins:38,eliteSlots:[],revampBatch:2,landmarks:['Buddha Tooth Relic Temple','People’s Park Complex']},
  punggol:{size:'A',coins:78,eliteSlots:[51],revampBatch:1,landmarks:['Waterway Point','Punggol Waterway Park','SAFRA Punggol']},
  sengkang:{size:'A',coins:85,eliteSlots:[55,60],revampBatch:1,landmarks:['Compass One','Sengkang Riverside Park','Sengkang Sculpture Park']},
  buangkok:{size:'B',coins:54,eliteSlots:[28,29],revampBatch:1,landmarks:['Kampong Lorong Buangkok','Sengkang Grand Mall','Buangkok MRT']},
  central:{size:'B',coins:65,eliteSlots:[41],revampBatch:1,landmarks:['Hougang Mall','Hougang Central Bus Interchange','Hougang Central HDB blocks']},
  serangoon:{size:'D',coins:32,eliteSlots:[],revampBatch:1,landmarks:['NEX','Serangoon MRT interchange']},
  labrador:{size:'A',coins:70,landmarks:["Dragon's Teeth Gate",'Berlayer Creek','Fort Labrador']},
  coast:{size:'B',coins:66,landmarks:['Punggol Digital District','SIT Campus','Punggol Coast Mall']},
  onenorth:{size:'C',coins:64,landmarks:['Fusionopolis','Biopolis','Mediapolis']},
  little:{size:'D',coins:32,landmarks:['Tekka Centre','Sri Veeramakaliamman Temple']}
})
function area(code,bg,length,theme,options={}){
  const record=stations.find(v=>v.code===code)??circleAreas.find(v=>v.code===code)??downtownAreas.find(v=>v.code===code)
  const [target=0,difficulty=0,guardian,boss,mobs=[]]=fights[bg]||[]
  const previousLength=Math.round(length*.75),pilot=pilotMaps[bg],size=(options.dtl?dtlMapSizes:mapSizes)[record.mapSize??pilot?.size]
  length=size?.length??previousLength
  const zone={...record,area:record.name,street:record.name,bg,length,theme,tint:'none',
    codes:record.codes??(code?[code]:[]),town:!!record.transfers,lesson:tutorial[bg],
    target,difficulty,guardian,boss,mobs,nodes:[],...options}
  // Newly activated districts already use exact world units; no legacy resize.
  if(record.mapSize)Object.assign(zone,{mapSize:record.mapSize,backgroundHeight:size.height,platformLevels:size.levels})
  if(pilot)Object.assign(zone,{mapSize:pilot.size,backgroundHeight:size.height,platformLevels:size.levels,
    previousLength,coinCount:pilot.coins,landmarks:pilot.landmarks??zone.landmarks})
  if(pilot?.revampBatch)Object.assign(zone,{revampBatch:pilot.revampBatch,eliteSlots:pilot.eliteSlots})
  if(pilot?.cclRevampBatch)Object.assign(zone,{cclRevampBatch:pilot.cclRevampBatch,eliteSlots:pilot.eliteSlots})
  if(bg==='outram'){zone.species=['Rogue Supply Cart','Bandage Slime'];zone.styles=[0,1]}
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
    if(bg!=='little')stores.push(['weapon','Decathlon'],['clothing','Uniqlo'])
    stores.forEach(([shop,name],i)=>zone.nodes.push({
      shop,name,x:Math.round(length/2+(i-(stores.length-1)/2)*300),y:0
    }))
  }
  if(zone.safeHub)zone.nodes.push({service:'rest',name:'Tampines Rest Area',x:700,y:0})
  if(zone.home){
    const services=[['rest','Family Home',725],['gear','Enhancement Workshop',1050],['training','Training Grounds',2950],['board','Adventure Board',3300]]
    services.forEach(([service,name,x])=>zone.nodes.push({service,name,x,y:0}))
  }
  if(zone.trail&&zone.objectiveXP!=null)zone.stampXP=Math.floor(zone.objectiveXP/3)
  return zone
}
function circleArea(record,dtl=false){
  const {code,bg,length,theme,level,quota,population,hp,bossHP:bossHealth,species,rows,styles,landmarks}=record
  const milestone=level+2
  const clearXP=0
  return area(code,bg,length,theme,{...(dtl?{dtl:true,platformSpacing:156}:{}),circle:!dtl,campaign:true,level,milestone,
    target:quota,population,mobHealth:hp,bossHealth,clearXP,platformRows:rows,styles,landmarks,
    difficulty:2+level/10,mobs:record.skins??species.map((_,i)=>bg+(i+1)),
    guardian:record.safeHub?null:record.guardian??bg+'5',boss:record.boss,town:!!record.town,
    ...(record.safeHub?{safeHub:true,trail:landmarks,objectiveXP:xpGap(level,milestone),clearXP:0}: {})})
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
 ]
// Sparse IDs are deliberate: never recycle a retired station or save key.
for(const record of circleAreas)stages[record.id]=circleArea(record)
for(const record of downtownAreas)stages[record.id]=circleArea(record,true)
export const activeMapIds=Object.freeze(Object.keys(stages).map(Number))
export const indexOf=code=>{const exact=stages.findIndex(z=>z?.code===code);return exact>=0?exact:stages.findIndex(z=>z?.codes.includes(code))}
export const route=stations.map(s=>indexOf(s.code))
export const circle=Object.freeze(circleAreas.map(z=>z.id))
export const downtown=Object.freeze(downtownAreas.map(z=>z.id))
export const campaign=Object.freeze([...circle,...downtown])
export const fullCampaignEndLevel=downtownEndLevel
export const ccCode=z=>z.codes.find(c=>c.startsWith('CC'))
export const circleSkips={}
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
// Keep existing NEL service areas safe. The only campaign entry is a distinct
// HarbourFront combat map, not the shared NEL station itself.
for(const id of route){
  const z=stages[id]
  z.nodes=z.nodes.filter(n=>!n.code?.startsWith('CC'))
}
const entrance=stages[last]
// Use the old transfer landing, supported by the existing town ledges.
entrance.exits.push({x:Math.round(entrance.length*.25),y:-328,step:2,dest:circle[0],code:'CC29',name:'HarbourFront CCL'})
for(const [pos,id] of campaign.entries()){
  const z=stages[id]
  z.left=pos?campaign[pos-1]:last
  z.right=campaign[pos+1]
  z.outbound=1
  z.exits=[]
  z.exits.push({x:244,y:0,step:-1,name:stages[z.left].name})
  if(z.right!=null)z.exits.push({x:z.length-176,y:0,step:1,name:stages[z.right].name})
}
// Derive the live combat economy without changing geometry or stable station records.
for(const id of [...route,...campaign]){
  const z=stages[id],next=stages[z.right]?.level??(z.campaign?z.milestone:z.level)
  const end=z.bg==='downtown'?108:next
  const combat=!!z.mobs.length
  z.spawnQuota=z.target
  z.legacyMobHealth=z.mobHealth
  z.legacyBossHealth=z.bossHealth
  z.mobHealth=combat?mobHP(z.level):0
  z.bossHealth=z.boss?bossHP(z.level):0
  z.completionLevel=end
  if(combat){
    const plan=mapRewards(z.level,end,!!z.boss,z.trail?0.15:0)
    z.mobXP=plan.xp;z.clearXP=plan.firstBonus;z.grindPlan=plan
    if(z.boss){
      z.target=['coast','punggol','sengkang','buangkok'].includes(z.bg)?Math.ceil(plan.quota/2):plan.quota
      if(z.target!==plan.quota)z.grindPlan={...plan,quota:z.target}
    }
    if(z.trail)z.objectiveXP=plan.stamps
  }else if(z.trail){
    z.objectiveXP=xpGap(z.level,end)
    z.clearXP=0
  }
  if(z.trail)z.stampXP=Math.floor(z.objectiveXP/3)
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
  const from=stages[s.stage],id=neighbor(s.stage,step),to=stages[id]
  if(!to)return 'End of available campaign'
  // Legacy visits are archived during migration, not travel permissions.
  if(to.campaign){
    if(!s.finished)return 'Complete NEL at HarbourFront'
    if(stop(s,id))return ''
    const pos=campaign.indexOf(id)
    if(pos===0){if(s.stage!==last)return 'Enter CCL via HarbourFront'}
    else {
      const prev=stages[campaign[pos-1]]
      if(s.stage!==prev.id)return 'Enter via '+prev.name
      if(prev.boss&&!firstClear(s))return 'Defeat '+prev.boss
      if(prev.safeHub&&s.stamps.length<3)return 'Collect all 3 Tampines stamps'
    }
    if(pos>0&&!campaign.slice(0,pos).every(i=>stages[i].boss?firstClear(stop(s,i)):!!stop(s,i)))return 'Complete earlier campaign maps'
    return s.level<to.level?'Requires Lv. '+to.level:''
  }
  if(stop(s,id))return ''
  if(from.campaign)return 'Return via HarbourFront'
  if(step===1&&from.boss&&!firstClear(s))return 'Defeat '+from.boss
  if(step===1&&from.trail&&from.objectiveXP!=null&&s.stamps.length<3&&from.home)return 'Complete homecoming'
  return s.level<to.level?'Requires Lv. '+to.level:''
}
export function canRide(s,id){
  const to=stages[id]
  if(!homeDiscovered(s)||!to||s.stage===id)return false
  return !!stop(s,id)&&(!to.campaign||s.finished)
}

import {featured} from '../progression/dungeons.js'
import {activeSector} from '../world/circle.js'
import {stages,route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,nslMain,lines,skipped,canFastTravel,stop,firstClear,circleStarted,displayName,ccCode,circleSkips} from '../world/network.js'
import {T3_ID} from '../world/t3.js'
import {tutorialComplete} from '../world/tutorial.js'
import {ROUTES,routeOwned,AIRPORT_INFO,AIRPORT_IDS} from '../world/airports.js'

const chip=code=>'<b class="lineCode" style="background:'+lines[code.slice(0,2)]+'">'+code+'</b>'
const codes=z=>z.codes.map(chip).join('')
const action=(key,label)=>'<button class="buy" data-do="'+key+'">'+label+'</button>'
const lineOf=z=>z.line??'NE'
const shortName=z=>displayName(z).replace(/ (NEL|CCL|DTL|EWL|NSL)$/,'')

// Route map redesign (xxRome, 2026-12-26, supersedes the v45.01
// stacked two-category panel): heading tabs exactly NEL / CCL / DTL /
// EWL / NSL / Airports, one tab visible at a time, the whole menu in
// liquid glass. Fast travel is direct from this menu for EVERY station
// on all five lines plus Changi Airport T3 — visited only
// (canFastTravel in network.js), replacing the old planRide
// "Set stop + find a portal + Interact" flow for this menu. Airport
// destinations (PEN/HND/ICN) keep their ticket system and no direct
// travel — flights still depart from T3. All line/station data comes
// from network.js world data — nothing hardcoded that can drift.
//
// (History: the v45.01 rework fixed the dead East West Line entry —
// app.js's old line-tab allowlist was ['NE','CC','DT'], so an 'EW'
// click fell through every branch. The tab handler below is pinned
// by tests so no tab can silently go dead again.)

export const ROUTE_TABS=[
  {code:'NE',label:'NEL'},{code:'CC',label:'CCL'},{code:'DT',label:'DTL'},
  {code:'EW',label:'EWL'},{code:'NS',label:'NSL'},{code:'AP',label:'Airports'}
]
const LINE_DEFS=[
  {code:'NE',name:'North East Line',ids:()=>[route],labels:[null]},
  {code:'CC',name:'Circle Line',ids:()=>[circle],labels:[null]},
  {code:'DT',name:'Downtown Line',ids:()=>[dtlWest,dtlEast],labels:['DTL West · Lv120–150 · via Bayfront west portal','DTL East · Lv160–192 · via Bayfront east portal (DTL West cleared + Lv. 160)']},
  {code:'EW',name:'East West Line',ids:()=>[[ewlHub,ewlChangi],ewlMain],labels:['Expo EWL hub · via the Expo DTL transfer portal','EWL main line · Lv200–244 · Grab from Expo EWL to Pasir Ris, then east to west']},
  {code:'NS',name:'North South Line',ids:()=>[nslMain],labels:[null]}
]
const lineList=def=>def.ids().flat()
const lineDef=code=>LINE_DEFS.find(d=>d.code===code)

// The tab the menu opens on: Airports at T3 / an airport, otherwise
// the line of the player's current stage.
export function routeTabForStage(s){
  if(s.stage===T3_ID||AIRPORT_IDS.includes(s.stage))return 'AP'
  const z=stages[s.stage]
  if(!z)return 'NE'
  return z.dtl?'DT':z.nsl?'NS':z.ewl?'EW':z.circle?'CC':lineOf(z)
}

function lineHelp(g,code){
  const s=g.s
  return code==='EW'?'EWL Lv200–244 from the Expo DTL transfer portal. Expo EWL is the line\'s safe hub; the Grab ride links the hub and Pasir Ris both ways, and the chain runs east to west to Jurong East. EWL mobs carry double HP and every boss gates at 700 kills.':
    code==='DT'?'DTL West Lv120–150 from Bayfront\'s west portal; DTL East Lv160–192 from its east portal once DTL West is cleared. Tampines is a safe hub.':
    code==='NS'?'NSL Lv270–322 from the Jurong East EWL transfer portal. The chain runs south through the city to the Marina South Pier terminus. NSL mobs carry 2.5× HP and every boss gates at 700 kills; transfers stand on the centre Tier 1 platform.':
    code==='CC'?(!s.finished&&!circleStarted(s)?'Complete the NEL at HarbourFront NEL (Lv. 50) to unlock the HarbourFront CCL combat district. Fast travel unlocks for each station once you have reached it.':(activeSector===1?'Sector 1':'Sectors 1–'+activeSector)+' · Lv50–'+stages[circle.at(-1)].level+'. Follow the clockwise campaign to the Bayfront interchange hub; Keppel is a campaign detour. Fast travel unlocks for each station once you have reached it.'):
    'Travel the line from Punggol Coast NEL, clearing each boss to open the next station. Fast travel unlocks for each station once you have reached it.'
}

// A station is an interchange when its own codes span another line, or
// one of its exits transfers to a station on another line (the NSL /
// EWL / CCL / DTL-side interchanges are separate stages linked by
// transfer portals, so codes alone would miss them).
function interchangeLines(z){
  const own=lineOf(z),others=[]
  const add=p=>{if(p!==own&&lines[p]&&!others.includes(p))others.push(p)}
  for(const c of z.codes??[])add(c.slice(0,2))
  for(const e of z.exits??[]){
    if(e.dest==null||e.t3)continue
    const d=stages[e.dest]
    if(d&&!d.interior)add(lineOf(d))
  }
  return others
}
function stationState(g,id){
  const s=g.s,z=stages[id],data=stop(s,id)
  if(s.stage===id)return 'here'
  if(data&&(!z.boss||firstClear(data)))return 'cleared'
  if(data)return 'visited'
  return 'locked'
}
const STATE_TEXT={here:'You are here',cleared:'Cleared',visited:'Visited — boss not cleared yet',locked:'Undiscovered'}
function stationRow(g,id,sel){
  const z=stages[id],state=stationState(g,id),others=interchangeLines(z)
  const stateLabel={here:'You are here',cleared:'Cleared',visited:'Visited',locked:'Undiscovered'}[state]
  return '<div class="stationRow2 st-'+state+(others.length?' xchg':'')+(sel===id?' sel':'')+'" style="--line:'+lines[lineOf(z)]+(others.length?';--ring:'+lines[others[0]]:'')+'">'+
    '<button class="srMain" data-do="stop:'+id+'" aria-label="'+displayName(z)+' · Lv. '+z.level+' · '+stateLabel+(others.length?' · Interchange':'')+'">'+
    '<i class="srDot"></i><span class="srName">'+shortName(z)+(state==='here'?' <em class="hereTag">You are here</em>':'')+'</span>'+codes(z)+
    '<small class="srMeta">Lv. '+z.level+' · '+stateLabel+(others.length?' · Interchange':'')+'</small></button>'+
    (canFastTravel(g.s,id)?action('fast:'+id,'Travel'):'')+'</div>'
}
function stationDetail(g,id){
  const s=g.s,z=stages[id],data=stop(s,id),state=stationState(g,id)
  const desc=z.home?'Home & services':z.boss?'Combat':z.town?(z.mobs.length?'Market patrols':'Safe hub'):'Combat'
  const via=circle.includes(id)?circleSkips[ccCode(z)]||[]:skipped(id)
  const lockInfo=state==='locked'?'<small class="lockInfo">'+(s.level<z.level?'Requires Lv. '+z.level+' · ':'')+'Undiscovered — travel the line to reach this station.</small>':''
  return '<div class="stationDetail"><div class="sdMain"><strong>'+displayName(z)+'</strong> '+codes(z)+
    '<small>Lv. '+z.level+' · '+desc+' · '+STATE_TEXT[state]+'</small>'+
    (z.boss?'<small>Boss · '+z.boss+(data&&firstClear(data)?' ✓ cleared':'')+'</small>':'')+lockInfo+
    (via.length?'<div class="transit">Via '+via.join(' · ')+'</div>':'')+'</div>'+
    (canFastTravel(s,id)?action('fast:'+id,'Travel'):state==='here'?'<small class="hereTag">You are here</small>':'')+'</div>'
}
function pickSelected(g,list,sel){
  if(sel!=null&&list.includes(sel))return sel
  if(list.includes(g.s.stage))return g.s.stage
  const reached=list.filter(id=>stop(g.s,id))
  return reached.length?reached[reached.length-1]:list[0]
}
function lineTab(g,def,sel){
  const s=g.s,list=lineList(def)
  const levels=list.map(id=>stages[id].level)
  const bosses=list.filter(id=>stages[id].boss)
  const cleared=bosses.filter(id=>firstClear(stop(s,id))).length
  const count=list.filter(id=>stop(s,id)).length
  const segments=def.ids().map((ids,i)=>'<div class="stripSeg">'+(def.labels[i]?'<div class="loopLabel">'+def.labels[i]+'</div>':'')+
    '<div class="stationList">'+ids.map(id=>stationRow(g,id,pickSelected(g,list,sel))).join('')+'</div></div>').join('')
  const chosen=pickSelected(g,list,sel)
  // v50.00: the Tutorial Promenade sits BEFORE Punggol Coast — a
  // special card at the head of the NEL tab (not a line station).
  // During Station 8's lesson its button is the hands-on travel to
  // the Promenade start; afterwards it is a normal visited-only
  // fast travel like the T3 hub card.
  let tutCard=''
  if(def.code==='NE'){
    const TUT=133,here=s.stage===TUT,visited=here||!!stop(s,TUT)||tutorialComplete(s)
    const t=s.tutorial
    const status=here?'You are here':visited?'Visited':'Not visited'
    const lesson=here&&t&&!t.done&&t.step===7&&t.routeRead&&!t.routeTravelled
    const btn=lesson?'<button class="fastBtn" data-do="tut:travelstart">Travel to Start</button>'
      :canFastTravel(s,TUT)?action('fast:'+TUT,'Travel'):''
    tutCard='<div class="airportCard hub tutCard'+(here?' sel':'')+'"><span class="acMain"><strong>Singapore Icons Promenade</strong><small>Tutorial · Marina Bay · before Punggol Coast</small></span>'+
      '<small class="acStatus st-'+status.replace(/ /g,'')+'">'+status+'</small>'+btn+'</div>'
  }
  return '<div class="lineHead">'+def.name+' · '+count+' / '+list.length+' maps visited · Lv. '+Math.min(...levels)+'–'+Math.max(...levels)+' · Bosses '+cleared+'/'+bosses.length+'</div>'+
    tutCard+segments+stationDetail(g,chosen)+'<p class="fine">'+lineHelp(g,def.code)+'</p>'
}
function airportTab(g,airport){
  const s=g.s
  const sel=airport??'T3'
  const t3Here=s.stage===T3_ID,t3Reached=t3Here||!!stop(s,T3_ID)
  const hubStatus=t3Here?'You are here':t3Reached?'Visited':'Not reached yet'
  const card=(code,name,sub,status,cls)=>'<button class="airportCard '+(cls||'')+(sel===code?' sel':'')+'" data-do="airport:'+code+'">'+
    '<b class="lineCode" style="background:#008354">'+code+'</b><span class="acMain"><strong>'+name+'</strong><small>'+sub+'</small></span>'+
    '<small class="acStatus st-'+status.replace(/ /g,'')+'">'+status+'</small></button>'
  const destStatus=r=>routeOwned(s,r.code)?'Unlocked':t3Reached?'Ticket required':'Locked'
  // The T3 hub card carries its own Travel button beside the select
  // button (visited only) — fast travel must not depend on which
  // airport card is currently selected.
  const hub='<div class="airportCard hub'+(sel==='T3'?' sel':'')+'"><button class="acBtn" data-do="airport:T3">'+
    '<b class="lineCode" style="background:#008354">T3</b><span class="acMain"><strong>Changi Airport T3</strong><small>Singapore · International hub</small></span></button>'+
    '<small class="acStatus st-'+hubStatus.replace(/ /g,'')+'">'+hubStatus+'</small>'+
    (canFastTravel(s,T3_ID)?action('fast:'+T3_ID,'Travel'):'')+'</div>'
  const cards=hub+
    ROUTES.map(r=>card(r.code,stages[r.id].name,AIRPORT_INFO[r.id].city+' · via Changi Airport T3',destStatus(r))).join('')
  let detail=''
  if(sel==='T3'){
    detail='<div class="stationDetail"><div class="sdMain"><strong>Changi Airport T3</strong> <b class="lineCode" style="background:#008354">SIN</b>'+
      '<small>International hub · '+hubStatus+'</small><small>All international flights depart from here. Buy route tickets from Koo Jii and board at Gate A1; returns to Singapore are free.</small>'+
      (!t3Reached?'<small class="lockInfo">Not reached yet — reach Changi Airport T3 via Changi EWL to unlock fast travel.</small>':'')+'</div>'+
      (canFastTravel(s,T3_ID)?action('fast:'+T3_ID,'Travel'):t3Here?'<small class="hereTag">You are here</small>':'')+'</div>'
  }else{
    const r=ROUTES.find(v=>v.code===sel)
    if(r){
      const status=destStatus(r)
      const note=status==='Unlocked'?'Route unlocked — fly from Koo Jii or Gate A1 at Changi Airport T3. No direct travel from the route map.':
        status==='Ticket required'?'Buy the '+r.code+' route ticket from Koo Jii at Changi Airport T3 · '+r.price.toLocaleString('en-US')+' Tuna · one-time purchase, permanent unlock.':
        'Reach Changi Airport T3 first (via Changi EWL) to buy route tickets from Koo Jii.'
      detail='<div class="stationDetail"><div class="sdMain"><strong>'+stages[r.id].name+'</strong> '+chip(r.code)+
        '<small>'+AIRPORT_INFO[r.id].city+' · via Changi Airport T3 · '+status+'</small><small>'+note+'</small></div></div>'
    }
  }
  return '<div class="lineHead">Airports · Flights via Changi Airport T3 only</div>'+
    '<div class="airportGrid">'+cards+'</div>'+detail+
    '<div class="menu"><button data-do="passport">Passport · ★ '+featured().name+'</button></div>'
}
export function routePanel(g,tab='NE',sel=null,airport=null){
  if(!ROUTE_TABS.some(t=>t.code===tab))tab='NE'
  const tabs='<div class="routeTabs" role="tablist">'+ROUTE_TABS.map(t=>{
    const here=t.code==='AP'?(g.s.stage===T3_ID||AIRPORT_IDS.includes(g.s.stage)):lineList(lineDef(t.code)).includes(g.s.stage)
    return '<button class="routeTab'+(tab===t.code?' on':'')+'" role="tab" aria-selected="'+(tab===t.code)+'" data-do="tab:'+t.code+'">'+
      (t.code==='AP'?'<b class="lineCode" style="background:#008354">✈</b>':'<b class="lineCode" style="background:'+lines[t.code]+'">'+t.code+'</b>')+
      '<span>'+t.label+'</span>'+(here?' <em class="hereTag">Here</em>':'')+'</button>'}).join('')+'</div>'
  const body=tab==='AP'?airportTab(g,airport):lineTab(g,lineDef(tab),sel)
  return '<div class="routeMap">'+tabs+'<div class="routeBody">'+body+'</div></div>'
}

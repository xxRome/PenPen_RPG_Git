import {featured} from '../progression/dungeons.js'
import {activeSector} from '../world/circle.js'
import {stages,route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,nslMain,lines,skipped,canRide,stop,firstClear,homeDiscovered,circleStarted,displayName,ccCode,circleSkips} from '../world/network.js'
import {T3_ID} from '../world/t3.js'
import {ROUTES,routeOwned,AIRPORT_INFO} from '../world/airports.js'

const chip=code=>'<b class="lineCode" style="background:'+lines[code.slice(0,2)]+'">'+code+'</b>'
const codes=z=>z.codes.map(chip).join('')
const action=(key,label)=>'<button class="buy" data-do="'+key+'">'+label+'</button>'
const lineOf=z=>z.line??'NE'
const shortName=z=>displayName(z).replace(/ (NEL|CCL|DTL|EWL|NSL)$/,'')

// v45.01 route map rework (xxRome-approved design, NSL Expansion chat):
// one liquid-glass panel, two categories — MRT Lines (five uniform
// expandable line rows with horizontal station strips) and Airports
// (T3 hub + ticket-gated destination cards, no direct travel).
// All line/station data comes from network.js world data — nothing is
// hardcoded here that can drift from the world records.
//
// Root cause of the dead East West Line entry (fixed in app.js): the
// sheet click handler's line-tab allowlist was ['NE','CC','DT'] — 'EW'
// was never added when the line shipped in v43.00, so a line:EW click
// fell through every branch and did nothing. NSL had no row at all.

const LINE_DEFS=[
  {code:'NE',name:'North East Line',ids:()=>[route],labels:[null]},
  {code:'CC',name:'Circle Line',ids:()=>[circle],labels:[null]},
  {code:'DT',name:'Downtown Line',ids:()=>[dtlWest,dtlEast],labels:['DTL West · Lv120–150 · via Bayfront west portal','DTL East · Lv160–192 · via Bayfront east portal (DTL West cleared + Lv. 160)']},
  {code:'EW',name:'East West Line',ids:()=>[[ewlHub,ewlChangi],ewlMain],labels:['Expo EWL hub · via the Expo DTL transfer portal','EWL main line · Lv200–244 · Grab from Expo EWL to Pasir Ris, then east to west']},
  {code:'NS',name:'North South Line',ids:()=>[nslMain],labels:[null]}
]
const lineList=def=>def.ids().flat()

function lineHelp(g,code){
  const s=g.s
  return code==='EW'?'EWL Lv200–244 from the Expo DTL transfer portal. Expo EWL is the line\'s safe hub; the Grab ride links the hub and Pasir Ris both ways, and the chain runs east to west to Jurong East. EWL mobs carry double HP and every boss gates at 700 kills.':
    code==='DT'?'DTL West Lv120–150 from Bayfront\'s west portal; DTL East Lv160–192 from its east portal once DTL West is cleared. Tampines is a safe hub.':
    code==='NS'?'NSL Lv270–322 from the Jurong East EWL transfer portal. The chain runs south through the city to the Marina South Pier terminus. NSL mobs carry 2.5× HP and every boss gates at 700 kills; transfers stand on the centre Tier 1 platform.':
    code==='CC'?(!s.finished&&!circleStarted(s)?'Complete the NEL at HarbourFront NEL (Lv. 50) to unlock the HarbourFront CCL combat district.':(activeSector===1?'Sector 1':'Sectors 1–'+activeSector)+' · Lv50–'+stages[circle.at(-1)].level+'. Follow the clockwise campaign to the Bayfront interchange hub; Keppel is a campaign detour. Clear each boss and meet the next level gate. Express travel is restricted to visited stops.'):
    (!homeDiscovered(s)?'Start at Punggol Coast NEL and travel right. Reach home to unlock express travel.':'Set a visited stop, then interact at a portal. New stops require the listed level and first boss clear.')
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
function stationDot(g,id){
  const z=stages[id],state=stationState(g,id),others=interchangeLines(z)
  const stateLabel={here:'You are here',cleared:'Cleared',visited:'Visited',locked:'Undiscovered'}[state]
  return '<button class="sdot st-'+state+(others.length?' xchg':'')+'" data-do="stop:'+id+'" '+
    (others.length?'style="--ring:'+lines[others[0]]+'" ':'')+
    'aria-label="'+displayName(z)+' · Lv. '+z.level+' · '+stateLabel+(others.length?' · Interchange':'')+'">'+
    '<i></i><span>'+shortName(z)+'</span><small>Lv. '+z.level+'</small></button>'
}
function stationDetail(g,id){
  const s=g.s,z=stages[id],data=stop(s,id),state=stationState(g,id)
  const desc=z.home?'Home & services':z.boss?'Combat':z.town?(z.mobs.length?'Market patrols':'Safe hub'):'Combat'
  const via=circle.includes(id)?circleSkips[ccCode(z)]||[]:skipped(id)
  const ride=canRide(s,id)
  const stateText={here:'You are here',cleared:'Cleared',visited:'Visited — boss not cleared yet',locked:'Undiscovered'}[state]
  const lockInfo=state==='locked'?'<small class="lockInfo">'+(s.level<z.level?'Requires Lv. '+z.level+' · ':'')+'Undiscovered — travel the line to reach this station.</small>':
    state!=='here'&&!ride?'<small class="lockInfo">'+(!homeDiscovered(s)?'Reach home to unlock express travel.':z.campaign&&!s.finished?'Express travel unlocks once the NEL journey is finished.':'')+'</small>':''
  return '<div class="stationDetail"><div class="sdMain"><strong>'+displayName(z)+'</strong> '+codes(z)+
    '<small>Lv. '+z.level+' · '+desc+' · '+stateText+'</small>'+
    (z.boss?'<small>Boss · '+z.boss+(data&&firstClear(data)?' ✓ cleared':'')+'</small>':'')+lockInfo+
    (via.length?'<div class="transit">Via '+via.join(' · ')+'</div>':'')+'</div>'+
    (ride?action('plan:'+id,g.plan===id?'Cancel':data?'Set stop':'Transit'):state==='here'?'<small class="hereTag">You are here</small>':'')+'</div>'
}
function pickSelected(g,list,sel){
  if(sel!=null&&list.includes(sel))return sel
  if(list.includes(g.s.stage))return g.s.stage
  const reached=list.filter(id=>stop(g.s,id))
  return reached.length?reached[reached.length-1]:list[0]
}
function lineCard(g,def,expanded,sel){
  const s=g.s,list=lineList(def)
  const levels=list.map(id=>stages[id].level)
  const bosses=list.filter(id=>stages[id].boss)
  const cleared=bosses.filter(id=>firstClear(stop(s,id))).length
  const here=list.includes(s.stage)
  let body=''
  if(expanded){
    const count=list.filter(id=>stop(s,id)).length
    const segments=def.ids().map((ids,i)=>'<div class="stripSeg">'+(def.labels[i]?'<div class="loopLabel">'+def.labels[i]+'</div>':'')+
      '<div class="stationStrip" style="--line:'+lines[def.code]+'">'+ids.map(id=>stationDot(g,id)).join('')+'</div></div>').join('')
    body='<div class="lineBody"><div class="lineHead">'+def.name+' · '+count+' / '+list.length+' maps</div>'+segments+
      stationDetail(g,pickSelected(g,list,sel))+'<p class="fine">'+lineHelp(g,def.code)+'</p></div>'
  }
  return '<div class="lineCard'+(expanded?' open':'')+'"><button class="lineRow" data-do="line:'+def.code+'" aria-expanded="'+expanded+'">'+
    '<b class="lineCode" style="background:'+lines[def.code]+'">'+def.code+'</b>'+
    '<span class="lineName">'+def.name+(here?' <em class="hereTag">You are here</em>':'')+'</span>'+
    '<small class="lineMeta">Lv. '+Math.min(...levels)+'–'+Math.max(...levels)+' · Bosses '+cleared+'/'+bosses.length+'</small>'+
    '<i class="chev">'+(expanded?'▾':'▸')+'</i></button>'+body+'</div>'
}
function airportSection(g,airport){
  const s=g.s
  const t3Here=s.stage===T3_ID,t3Reached=t3Here||!!stop(s,T3_ID)
  const hubStatus=t3Here?'You are here':t3Reached?'Visited':'Not reached yet'
  const card=(code,name,sub,status,cls)=>'<button class="airportCard '+(cls||'')+(airport===code?' sel':'')+'" data-do="airport:'+code+'">'+
    '<b class="lineCode" style="background:#008354">'+code+'</b><span class="acMain"><strong>'+name+'</strong><small>'+sub+'</small></span>'+
    '<small class="acStatus st-'+status.replace(/ /g,'')+'">'+status+'</small></button>'
  const destStatus=r=>routeOwned(s,r.code)?'Unlocked':t3Reached?'Ticket required':'Locked'
  const cards=card('T3','Changi Airport T3','Singapore · International hub',hubStatus,'hub')+
    ROUTES.map(r=>card(r.code,stages[r.id].name,AIRPORT_INFO[r.id].city+' · via Changi Airport T3',destStatus(r))).join('')
  let detail=''
  if(airport==='T3'){
    detail='<div class="stationDetail"><div class="sdMain"><strong>Changi Airport T3</strong> <b class="lineCode" style="background:#008354">SIN</b>'+
      '<small>International hub · '+hubStatus+'</small><small>All international flights depart from here. Buy route tickets from Koo Jii and board at Gate A1; returns to Singapore are free.</small></div></div>'
  }else if(airport){
    const r=ROUTES.find(v=>v.code===airport)
    if(r){
      const status=destStatus(r)
      const note=status==='Unlocked'?'Route unlocked — fly from Koo Jii or Gate A1 at Changi Airport T3. No direct travel from the route map.':
        status==='Ticket required'?'Buy the '+r.code+' route ticket from Koo Jii at Changi Airport T3 · '+r.price.toLocaleString('en-US')+' Tuna · one-time purchase, permanent unlock.':
        'Reach Changi Airport T3 first (via Changi EWL) to buy route tickets from Koo Jii.'
      detail='<div class="stationDetail"><div class="sdMain"><strong>'+stages[r.id].name+'</strong> '+chip(r.code)+
        '<small>'+AIRPORT_INFO[r.id].city+' · via Changi Airport T3 · '+status+'</small><small>'+note+'</small></div></div>'
    }
  }
  return '<h3 class="routeCat">Airports <small>Separate from the MRT lines · flights via Changi Airport T3 only</small></h3>'+
    '<div class="airportGrid">'+cards+'</div>'+detail+'<button data-do="passport">Passport · ★ '+featured().name+'</button>'
}
export function routePanel(g,line=g.s.line,sel=null,airport=null){
  const cards=LINE_DEFS.map(def=>lineCard(g,def,def.code===line,sel)).join('')
  return '<div class="routeMap"><h3 class="routeCat">MRT Lines <small>Tap a line to expand its stations</small></h3>'+cards+airportSection(g,airport)+'</div>'
}

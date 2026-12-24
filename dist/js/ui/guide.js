import {activeSector,nextSector} from '../world/circle.js'
import {artPath} from '../core/asset-paths.js'
import {stages,route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,ccCode,circleSkips,isBus,lines,neighbor,skipped,canRide,lock,stop,firstClear,homeDiscovered,circleStarted,displayName} from '../world/network.js'
import {directions} from '../world/journey.js'
import {streetMobs,locals} from '../core/data.js'

const chip=code=>'<b class="lineCode" style="background:'+lines[code.slice(0,2)]+'">'+code+'</b>'
const codes=z=>z.codes.map(chip).join('')
const action=(key,label)=>'<button class="buy" data-do="'+key+'">'+label+'</button>'

// Blank-background maps (the DTL forks, until the art pass) have no
// thumbnail/panorama files — render a grey placeholder instead of a
// broken image reference.
const BLANK_IMG='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64"><rect width="96" height="64" fill="#808080"/></svg>')
function stationRow(g,id,cc){
  const s=g.s,z=stages[id],data=stop(s,id),here=s.stage===id
  const done=data&&(!z.boss||firstClear(data))
  const state=here?'Here':done?'Cleared':data?'Visited':'Undiscovered'
  const via=cc?circleSkips[ccCode(z)]||[]:skipped(id)
  const ride=canRide(s,id)
  const desc=z.home?'Home & services':z.boss?'Combat':z.town?(z.mobs.length?'Market patrols':'Safe hub'):'Combat'
  const detail=''
  return '<div class="stationRow '+(here?'here':data?'visited':'')+'">'+
    '<i class="pin"></i><img src="'+(z.blankBackground?BLANK_IMG:artPath.thumbnail(z.bg))+'" alt="" loading="lazy">'+
    '<div><strong>'+displayName(z)+'</strong> '+codes(z)+'<small>Lv. '+z.level+' · '+desc+detail+'</small></div>'+
    (ride?action('plan:'+id,g.plan===id?'Cancel':data?'Set stop':'Transit'):'<small>'+state+'</small>')+'</div>'+
    (via.length?'<div class="transit">Via '+via.join(' · ')+'</div>':'')
}
function exit(g,exit){
  const {step,code}=exit
  const z=stages[neighbor(g.s.stage,step)]
  if(!z)return ''
  const reason=lock(g.s,step)
  const bus=isBus(g.s.stage,step)
  const label=(code?chip(code)+' ':'' )+(exit.y?'':(step<0?'Left':'Right')+(bus?' · Bus to ':' · '))+displayName(z)
  const at=exit.y?(exit.x<g.zone.length/2?'Left':'Right')+' · L'+(-exit.y/164):'Street level'
  return '<span>'+label+'<small>'+at+' · '+(reason||'Lv. '+z.level)+'</small></span>'
}
export function routePanel(g,line=g.s.line){
  const {zone:z,s}=g
  const cc=line==='CC',dt=line==='DT',ew=line==='EW',list=dt?[...dtlWest,...dtlEast]:cc?circle:ew?[ewlHub,ewlChangi,...ewlMain]:route
  const count=list.filter(id=>stop(s,id)).length
  const heading=(dt?'Downtown Line':cc?'Circle Line':ew?'East West Line':'North East Line')+' · '+count+' / '+list.length+' maps'
  const board=dt?'<div class="loopLabel">DTL West · Lv120–150 · via Bayfront west portal</div>'+dtlWest.map(id=>stationRow(g,id,cc)).join('')+
    '<div class="loopLabel">DTL East · Lv160–192 · via Bayfront east portal (DTL West cleared + Lv. 160)</div>'+dtlEast.map(id=>stationRow(g,id,cc)).join('')
    :ew?'<div class="loopLabel">Expo EWL hub · via the Expo DTL transfer portal</div>'+[ewlHub,ewlChangi].map(id=>stationRow(g,id,cc)).join('')+
    '<div class="loopLabel">EWL main line · Lv200–244 · Grab from Expo EWL to Pasir Ris, then east to west</div>'+ewlMain.map(id=>stationRow(g,id,cc)).join('')
    :list.map(id=>stationRow(g,id,cc)).join('')
  const tab=(id,name)=>'<button data-do="line:'+id+'" aria-pressed="'+(line===id)+'"><i></i>'+name+'</button>'
  const selector='<div class="lineTabs">'+tab('NE','North East Line')+tab('CC','Circle Line')+tab('DT','Downtown Line')+tab('EW','East West Line')+'</div>'
  const help=ew?'EWL Lv200–244 from the Expo DTL transfer portal. Expo EWL is the line\'s safe hub; the Grab ride links the hub and Pasir Ris both ways, and the chain runs east to west to Jurong East. EWL mobs carry double HP and every boss gates at 700 kills.':dt?'DTL West Lv120–150 from Bayfront\'s west portal; DTL East Lv160–192 from its east portal once DTL West is cleared. Tampines is a safe hub. Fork backgrounds arrive in a later art pass.':cc?(!s.finished&&!circleStarted(s)?'Complete the NEL at HarbourFront NEL (Lv. 50) to unlock the HarbourFront CCL combat district.':(activeSector===1?'Sector 1':'Sectors 1–'+activeSector)+' · Lv50–'+stages[circle.at(-1)].level+'. Follow the clockwise campaign to the Bayfront interchange hub; Keppel is a campaign detour. Clear each boss and meet the next level gate. Express travel is restricted to visited stops.'):
    (!homeDiscovered(s)?'Start at Punggol Coast NEL and travel right. Reach home to unlock express travel.':'Set a visited stop, then interact at a portal. New stops require the listed level and first boss clear.')
  const progress=s.finished?'NEL complete':homeDiscovered(s)?'Home unlocked · NEL journey':'Journey home · '+s.orientation+' / 4'
  const names=z.mobs.map(k=>streetMobs[k]||locals[k])
  const mobs=z.mobs.map((k,i)=>'<img src="'+artPath.enemy(k)+'" alt="'+names[i]+'" title="'+names[i]+'">').join('')
  const transfers=z.nodes.filter(n=>n.code&&!n.terminal&&n.dest==null).map(n=>'<span>'+chip(n.code)+n.name+(n.terminal?'':' · Lv. '+n.level)+'</span>').join('')
  const tabs='<div class="hubLinks">'+z.exits.map(e=>exit(g,e)).join('')+
    z.nodes.filter(n=>n.shop||n.service).map(n=>'<span>'+n.name+'<small>'+({hp:'Food',mp:'Drinks',weapon:'Weapons',clothing:'Tops, bottoms, hats, gloves, shoes and belts',rest:'Free recovery',gear:'Enhance equipment',training:'Training & DPS',board:'Optional contracts'})[n.shop||n.service]+(g.services?' · Street level':' · Lv. '+z.level)+'</small></span>').join('')+'</div>'
  const foes=!z.boss&&mobs?'<div class="locals">'+mobs+'</div><small>'+names.join(' · ')+'</small>':mobs?'<div class="locals">'+mobs+'<img src="'+artPath.enemy(z.guardian)+'" alt="'+z.boss+'"></div>'+
    '<small>'+Math.min(s.killCount,z.target)+' / '+z.target+' locals · '+z.boss+(g.unlocked?' ✓':'')+(s.bossRespawn>0?' · Returns in '+Math.ceil(s.bossRespawn)+'s':'')+'</small>':''
  return selector+'<div class="nelGrid"><div class="stationInfo">'+
    '<div class="postcard"><img src="'+(z.blankBackground?BLANK_IMG:artPath.panorama(z.bg))+'" alt=""><strong>'+codes(z)+displayName(z)+'</strong></div>'+
    '<p class="mission">'+progress+'</p><p>'+directions(g)+'</p>'+tabs+
    (z.landmarks?'<p class="fine">Landmarks · '+z.landmarks.join(' · ')+'</p>':'')+foes+
    '<p class="fine">Treasure · '+s.opened.length+' / '+g.map.chests.length+'</p>'+
    (z.terminal?'<p class="fine">'+z.terminal+' · Terminus</p>':'')+
    (transfers?'<h3>Other lines · Coming later</h3><div class="futureLines">'+transfers+'</div>':'')+
    '</div><div class="lineList"><h3>'+heading+'</h3><p class="fine">'+help+'</p>'+
    '<div class="railList'+(dt?' downtownRail':cc?' circleRail':'')+'">'+board+
    (cc&&nextSector?'<div class="loopLabel">Sector '+nextSector.sector+' · '+nextSector.maps[0].name+' onward (coming later)</div>':'')+'</div></div></div>'
}

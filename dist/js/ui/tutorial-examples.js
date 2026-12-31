// Render the same rows as the live sheets. All example progress, gear and
// travel history belong to the illustration, including when read at Lv. 1.
import {skillFace} from './hotbar.js'
import {display,defaults} from './controls.js'
import {skillRows,statRows} from './panels.js'
import {stationRow} from './guide.js'
import {gearHeader,itemActions,scrollButton,starButton} from './gear-panel.js'
import {coast,route} from '../world/network.js'
import {TUT_ID} from '../world/tutorial.js'
import {values,unlock} from '../progression/progression.js'
import {createGear,scrollKeys,scrollQuote,starQuote} from '../progression/gear.js'

function combatRows(g,map){
  return '<div class="promBar">'+[6,0].map(slot=>{
    const key=display(map[slot===6?'attack':'skill0'])
    return '<div><button type="button" data-prom-target="">'+skillFace(g.s.id,slot,key,true)+
      '</button><b>'+(slot===6?'Hold Attack':'Tap skill')+'</b></div>'
  }).join('')+'</div>'
}

function pointRows(g,map){
  const s={...g.s,level:Math.max(10,unlock(0)),sharedBuild:{stats:[0,0,0,0,0],learned:{}}}
  const sample={s,stats:values(s)}
  const skills=skillRows(sample,map,[6])
  const stats=statRows(sample,[3])
  return '<div class="skillbook">'+skills+'</div>'+stats
}

function travelRows(){
  const sample={s:{stage:TUT_ID,stops:{[coast]:{}},tutorial:{done:true}}}
  const next=route.find(id=>id!==coast && id!==TUT_ID)
  return stationRow(sample,coast,coast)+stationRow(sample,next,coast)
}

function gearRows(selling){
  const s={id:0,level:10,tuna:100000,serial:0,profiles:[{kit:[]}],gear:[]}
  const o=createGear(s,{slot:0,level:10,quality:1})
  const header=gearHeader(o,selling?'item':'scrolls')
  const actions=selling
    ? itemActions(s,o,false)+itemActions(s,o,true)
    : '<div class="gearButtons">'+scrollButton(s,o,scrollQuote(o,scrollKeys(o)[0],0,1))+
      starButton(s,o,starQuote(o))+'</div>'
  return '<div class="gearUI">'+header+actions+'</div>'
}

function dungeonRows(){
  // v56.25: inert sample for the Guide-Book-only dungeons lesson — one
  // sample dungeon row with its N/H/C souvenir pips plus the Dungeon
  // Bot footer line, in the menu's own classes. Sample data only.
  return '<div class="expedition"><div class="dlist"><button data-do="dsel:1010" class="drow sel">'+
    '<span class="dlv"><small>LV</small>324</span>'+
    '<span class="dmain"><strong>KOMTAR Tower</strong><small>N +5 ◆ · H +15 ◆ · C +20 ◇ · Rank S</small></span>'+
    '<span class="drank">Best · S</span></button></div>'+
    '<p class="dfoot">First-clear Souvenirs — Normal +5 · Hard +15 · Chaos +20 Attack · Grind: none</p></div>'
}

export function guideCard(g,lesson,map=defaults){
  let rows
  switch(lesson.id){
    case 'combat': rows=combatRows(g,map);break
    case 'points': rows=pointRows(g,map);break
    case 'travel': rows=travelRows();break
    case 'enhance': rows=gearRows(false);break
    case 'sell': rows=gearRows(true);break
    case 'dungeons': rows=dungeonRows();break
    default: throw new Error('Unknown tutorial lesson')
  }
  // Strip all delegated commands, including preview and sale, before mounting.
  // Keep the actual menu classes and skill art. The gold outline marks the target.
  const targets={
    combat:/^$/,points:/^(skill|stat):\d+:1$/,travel:/^fast:/,
    enhance:/^gear:tab:(scrolls|stars)$/,sell:/^gear:(confirm|sell)$/,
    dungeons:/^dsel:/
  }
  const example=rows.replace(/ data-do="([^"]*)"/g,(_,action)=>
    targets[lesson.id].test(action)?' data-prom-target=""':'')
  return '<section class="promCard"><p>'+lesson.note+'</p><p class="fine">'+lesson.tip+'</p>'+
    '<div class="promExample" inert><small>EXAMPLE</small>'+example+'</div></section>'
}

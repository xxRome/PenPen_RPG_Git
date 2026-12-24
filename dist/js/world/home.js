import {stages,stop,displayName} from './network.js'
import {mobXP} from '../progression/balance.js'
import {compact} from '../core/numbers.js'

// v38.02: the training grounds now spawn a LIVE dummy in Hougang Village
// (the old offline benchmark simulation is retired). Flow: set a duration
// (5-60s) and a target type (normal or boss), confirm, a 5-second
// countdown runs, the dummy appears at the chosen height,
// damage dealt to it is captured for exactly that duration, and the
// total is displayed. The dummy has unlimited HP, never moves, and
// grants no EXP or loot.
export function trainingSettings(){return {duration:30,type:'normal',placement:'ground'}}
const opt=(values,current)=>values.map(v=>'<option value="'+v+'"'+(String(v)===String(current)?' selected':'')+'>'+v+'</option>').join('')
export function trainingPanel(g,config,session,result){
  const select=(key,label,values)=>'<label>'+label+'<select data-training="'+key+'">'+opt(values,config[key])+'</select></label>'
  const status=session?'<p class="fine">'+(session.phase==='countdown'
    ?'Dummy spawning in '+Math.ceil(session.t)+'s — get ready!'
    :'Dummy is up! Damage so far: '+compact(session.damage)+' · '+Math.ceil(session.t)+'s left')+'</p>':''
  return '<p>Spawn a training dummy at ground level for ground attacks or on the upper platform. Attacks still use MP and cooldowns. The dummy awards no EXP or loot.</p>'+
    '<div class="gearOptions"><label>Duration (seconds, 5–60)<input type="number" min="5" max="60" step="5" data-training="duration" value="'+config.duration+'"></label>'+
    select('placement','Position',['ground','platform'])+select('type','Dummy type',['normal','boss'])+'</div>'+
    '<p class="fine">The dummy has unlimited HP and never moves or fights back. A 5-second countdown starts when you confirm.</p>'+status+
    '<div class="menu"><button class="primary" data-do="trainingSpawn">Spawn dummy</button><button data-do="skills">Skill previews</button></div>'+
    (result?'<div class="ledger">'+[
      ['Damage dealt',compact(result.damage)],['Average DPS',compact(Math.round(result.dps))],
      ['Highest line',compact(result.highest)],['Damage lines',compact(result.lines)],
      ['Critical hit rate',(result.lines?100*result.crits/result.lines:0).toFixed(1)+'%'],
      ['Duration',result.seconds+'s'],['Dummy type',result.boss?'Boss':'Normal']
    ].map(([k,v])=>'<strong>'+k+'</strong><span>'+v+'</span>').join('')+'</div>':'')
}
export function boardPanel(g){
  const c=g.s.contract
  if(c){
    const target=c.kind==='boss'?1:30,level=stages[c.map].level
    return '<h3>'+displayName(stages[c.map])+' · '+(c.kind==='boss'?'Boss rematch':'Hunt')+'</h3><p>'+c.count+' / '+target+' defeats</p>'+
      '<p>Reward: '+compact((stages[c.map].mobXP??mobXP(level))*(c.kind==='boss'?4:5))+' EXP + '+compact((5+Math.floor(level*1.5))*(c.kind==='boss'?5:10))+' Tuna.</p>'+
      '<div class="menu"><button class="primary" data-do="contractClaim"'+(c.count<target?' disabled':'')+'>Claim</button><button data-do="contractCancel">Abandon</button></div>'
  }
  const available=stages.map((z,i)=>({z,i})).filter(({z,i})=>z.boss&&stop(g.s,i))
  return '<p>Accept one optional repeatable contract. Return to Hougang Village to claim its reward. This is not required for campaign progression.</p>'+
    available.map(({z,i})=>'<h3>'+displayName(z)+'</h3><div class="menu"><button data-do="contract:'+i+':hunt">Defeat 30 patrols</button><button data-do="contract:'+i+':boss">Defeat '+z.boss+'</button></div>').join('')
}

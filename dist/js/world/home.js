import {Adventure} from '../core/game.js'
import {blankStop} from './journey.js'
import {coast,stages,stop} from './network.js'
import {bossHP,mobHP,mobXP} from '../progression/balance.js'
import {unlock,spell} from '../progression/progression.js'
import {dice} from '../core/data.js'
import {compact} from '../core/numbers.js'

export function trainingSettings(){return {level:10,count:1,type:'regular',duration:10,mode:'rotation'}}
export function referenceHP(config){
  return config.type==='boss'?bossHP(config.level):Math.round(mobHP(config.level)*(config.type==='elite'?2.4:1))
}
// A fresh, isolated simulation uses the current live build, not the live
// adventure. Durable dummies cannot pay loot or XP or change the saved game.
export function runTraining(save,options){
  const config={...options}
  config.level=Math.max(1,Math.min(10000,Math.floor(Number(config.level)||1)))
  config.count=[1,5,10,20].includes(+config.count)?+config.count:1
  config.duration=[10,30,60].includes(+config.duration)?+config.duration:10
  config.type=['regular','elite','boss'].includes(config.type)?config.type:'regular'
  config.mode=config.mode==='basic'?'basic':'rotation'
  const s=structuredClone(save)
  Object.assign(s,blankStop(),{stage:coast,x:1400,y:0,line:'NE',stops:{},contract:null,attackCD:0,motionCD:0})
  s.cooldowns.fill(0);s.skillCD.fill(0);s.boosts.fill(0)
  const g=new Adventure(s,()=>{},dice(92835))
  g.s.hp=g.maxHP;g.s.mp=g.maxMP
  Object.assign(g.player,{x:1400,y:0,dir:1,immune:config.duration+2,attack:0,grounded:true,vy:0})
  g.map={...g.map,platforms:[],coins:[],stamps:[],chests:[]}
  const source=g.enemies[0]
  g.enemies=Array.from({length:config.count},(_,i)=>({
    ...source,id:i,x:1495+(i%5)*25,anchor:1495+(i%5)*25,y:0,base:0,left:1450,right:1750,dir:-1,
    hp:1e200,max:1e200,style:0,speed:0,w:config.type==='boss'?100:72,
    boss:config.type==='boss',elite:config.type==='elite',cool:100,stun:0,hit:0
  }))
  g.wave=[];g.respawnTimers.clear()
  g.patrol=dt=>{
    for(const m of g.enemies){
      m.x=m.anchor;m.y=m.base
      m.hit-=dt;m.stun-=dt
      m.bound=Math.max(0,(m.bound||0)-dt);m.confused=Math.max(0,(m.confused||0)-dt)
    }
  }
  let damage=0,lines=0,crits=0,highest=0
  g.onTrainingHit=(amount,crit)=>{damage+=amount;lines++;crits+=Number(crit);highest=Math.max(highest,amount)}
  const dt=1/60
  for(let i=0;i<config.duration*60;i++){
    if(!g.player.action&&!g.player.motion){g.player.x=1400;g.player.dir=1}
    g.step(dt,{})
    if(config.mode==='rotation'&&!g.player.action&&g.player.attack<=0){
      const slots=config.count===1?[3,4,5,1,0,2]:[3,4,5,2,0,1]
      for(const slot of slots){
        if(g.s.level<unlock(slot))continue
        const cd=slot===0?g.cooldowns[g.s.id]:g.skillCD[slot]
        if(cd<=0&&g.s.mp>=spell(g.s,slot).mp){g.special(slot);break}
      }
    }
    if(g.player.attack<=0)g.attack()
  }
  return {damage,lines,crits,highest,dps:damage/config.duration,mp:Math.floor(g.s.mp),maxMP:g.maxMP,
    targetHP:referenceHP(config),seconds:config.duration,targets:config.count}
}
const opt=(values,current)=>values.map(v=>'<option value="'+v+'"'+(String(v)===String(current)?' selected':'')+'>'+v+'</option>').join('')
export function trainingPanel(g,config,result){
  const select=(key,label,values)=>'<label>'+label+'<select data-training="'+key+'">'+opt(values,config[key])+'</select></label>'
  return '<p>Compare your current equipment, AP and SP using a repeatable, stationary dummy benchmark. No live resources, EXP or loot are changed.</p>'+
    '<div class="gearOptions"><label>Reference mob level<input type="number" min="1" max="10000" data-training="level" value="'+config.level+'"></label>'+
    select('count','Targets',[1,5,10,20])+select('type','Target type',['regular','elite','boss'])+
    select('duration','Duration (seconds)',[10,30,60])+select('mode','Attack mode',['basic','rotation'])+'</div>'+
    '<p class="fine">Dummies have effectively unlimited HP. Their selected level gives a reference HP for comparison, not a live map enemy. Rotation automatically uses unlocked skills.</p>'+
    '<div class="menu"><button class="primary" data-do="trainingRun">Run benchmark</button><button data-do="skills">Skill previews</button></div>'+
    (result?'<div class="ledger">'+[
      ['Damage dealt',compact(result.damage)],['Average DPS',compact(Math.round(result.dps))],
      ['Highest line',compact(result.highest)],['Damage lines',compact(result.lines)],
      ['Critical hit rate',(result.lines?100*result.crits/result.lines:0).toFixed(1)+'%'],
      ['MP remaining',result.mp+' / '+result.maxMP],['Reference HP',compact(result.targetHP)],
      ['HP equivalents',(result.damage/result.targetHP).toFixed(1)]
    ].map(([k,v])=>'<strong>'+k+'</strong><span>'+v+'</span>').join('')+'</div>':'')
}
export function boardPanel(g){
  const c=g.s.contract
  if(c){
    const target=c.kind==='boss'?1:30,level=stages[c.map].level
    return '<h3>'+stages[c.map].name+' · '+(c.kind==='boss'?'Boss rematch':'Hunt')+'</h3><p>'+c.count+' / '+target+' defeats</p>'+
      '<p>Reward: '+compact((stages[c.map].mobXP??mobXP(level))*(c.kind==='boss'?4:5))+' EXP + '+compact((5+Math.floor(level*1.5))*(c.kind==='boss'?5:10))+' Tuna.</p>'+
      '<div class="menu"><button class="primary" data-do="contractClaim"'+(c.count<target?' disabled':'')+'>Claim</button><button data-do="contractCancel">Abandon</button></div>'
  }
  const available=stages.map((z,i)=>({z,i})).filter(({z,i})=>z.boss&&stop(g.s,i))
  return '<p>Accept one optional repeatable contract. Return to Hougang Village to claim its reward. This is not required for campaign progression.</p>'+
    available.map(({z,i})=>'<h3>'+z.name+'</h3><div class="menu"><button data-do="contract:'+i+':hunt">Defeat 30 patrols</button><button data-do="contract:'+i+':boss">Defeat '+z.boss+'</button></div>').join('')
}

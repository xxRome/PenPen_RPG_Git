import {Adventure} from '../core/game.js'
import {Renderer} from '../render/renderer.js'
import {mobility} from '../progression/classes.js'
import {spell,unlock} from '../progression/progression.js'
import {tryMT2} from './combat.js'

// Isolated practice encounter. No shared profile, storage or event handlers.
export function rehearsal(id,slot,level,dir=1){
  const g=new Adventure(null,()=>{},()=>.5)
  g.ensureLevel(Math.max(level,unlock(slot)));g.select(id)
  g.effects=[]
  const x=1400
  Object.assign(g.player,{immune:30,dir,x,y:0,grounded:true,vy:0})
  g.map={...g.map,platforms:[],chests:[],coins:[]}
  const h=slot===7?null:spell(g.s,slot)
  const r=slot===7?([3,4,7].includes(id)?mobility(g.s).distance:id===2?mobility(g.s).distance:250):h.combo?.range??h.range
  const offsets=id===1&&slot!==7?[.35,.47,.61,.73,.84]:id===3&&slot===6?[.24,.43,.63,.83]:id===2&&slot===2?[.2,.45,.7,.9]:id===6&&slot===1?[.5]:id===4&&slot===1?[.35]:[ // v52.05: Penman V's surface range is the 1120-wide eligibility BOX (half-width 560) — the dummy stands at .35 x range = 392, inside the box (the generic .71 slot-1 offset landed at 795, outside it, and the preview cast whiffed)
    [.31,.62,.91],[.71],[-.8,-.34,.36,.81],[],[],[-.8,-.46,-.2,.24,.52,.83],
    id===7?[.35]:[2,6].includes(id)?[.67]:[.48,.88], // v37.16: Pengy's step-1 Whisk Flick reaches only 120px (pack §15) — the dummy must stand inside the shortest step's range
    id===0?[.94,1.7]:id===1?[-.51,.54]:id===2?[.35,.6]:[6,7].includes(id)?[.79]:[]
  ][slot]
  const source=g.enemies
  g.enemies=offsets.map((n,i)=>{
    const y=i===1&&slot===0?-64:0
    return {...source[i%source.length],id:i,x:x+dir*r*n,left:80,right:g.zone.length-80,
      style:0,speed:0,base:y,y,w:slot===1?108:78,hp:1e10,max:1e10,cool:100}
  })
  g.s.hp=Math.floor(g.maxHP*.6)
  g.s.mp=Math.ceil(g.maxMP*.7)
  if(slot===6)g.attack()
  else if(slot===7){
    if(id===8)g.jump()
    g.mobility()
  }else if(slot===2){g.mt2Pulse=g.time;tryMT2(g)} // v57.00: MT2 no longer casts on press — prime an attack pulse and let the auto-cast trigger fire it (the dummies are in range by construction)
  else g.special(slot)
  return g
}
function stage(c){
  const sky=c.createLinearGradient(0,0,0,400)
  sky.addColorStop(0,'#121f4d');sky.addColorStop(.65,'#565092');sky.addColorStop(1,'#ffad91')
  c.fillStyle=sky;c.fillRect(0,0,920,400)
  for(let i=0;i<74;i++){
    c.fillStyle=i%3?'#fff7cb88':'#fff'
    c.fillRect(i*131%920,i*i*7%271,2+i%2,2+i%2)
  }
  for(let i=0;i<23;i++){
    const h=35+(i*37)%113
    c.fillStyle='#263064';c.fillRect(i*41,335-h,40,h)
    for(let k=1;k<h/16;k++){
      c.fillStyle=k%3?'#ffdBA488':'#9ad8ff88'
      c.fillRect(i*41+8,335-h+k*14,6,5);c.fillRect(i*41+26,335-h+k*14,6,5)
    }
  }
  c.fillStyle='#353065';c.fillRect(0,332,920,68)
  c.fillStyle='#aab6ff';c.fillRect(0,332,920,4)
  c.fillStyle='#586098';c.fillRect(0,340,920,7)
}
export function playPreview(canvas,art,id,slot,level,dir=1){
  const view=new Renderer(canvas,art)
  canvas.width=920;canvas.height=400
  let sample
  const reset=()=>{
    // v57.00: for Pen Ah's B the duration is a fixed 2.6s below — her
    // auto-cast sets no busy window, and the loadout plays out over ~2.6s.
    const g=rehearsal(id,slot,level,dir),fx=g.kit?{x:1400,range:slot===7?mobility(g.s).distance:spell(g.s,slot).range,duration:id===1?(slot===2?2.6:g.kit.state.busyUntil):g.kit.effects[0].life,stat:slot===3||slot===4}:id===7?{x:1400,range:slot===7?mobility(g.s).distance:spell(g.s,slot).range,duration:g.pengy.effects[0].life,stat:slot===3||slot===4}:id===4?{x:1400,range:slot===7?mobility(g.s).distance:spell(g.s,slot).range,duration:g.dream.effects[0].life,stat:slot===3||slot===4}:id===3&&[0,1,2,5,6].includes(slot)?{x:1400,range:spell(g.s,slot).range,duration:g.acoustic.effects[0].life}:id===2&&[0,1,2,5,6,7].includes(slot)?{x:1400,range:slot===7?330:slot===6?spell(g.s,6).combo.range:spell(g.s,slot).range,duration:slot===1?2:slot===5?1.65:slot===2?1.3:1}:g.visuals[0]
    const area=slot===2||slot===5
    const facing=dir
    const width=area?Math.max(910,fx.range*2.12):Math.max(slot===7?805:680,(fx.range||440)*1.41)
    const scale=Math.min(id===3&&slot===7?1.04:1.34,920/width)
    const focus=area||fx.stat||slot===7&&id===0?.5:.5-.265*facing
    Object.assign(view,{preview:true,w:920/scale,h:400/scale,x:fx.x-(920/scale)*focus,y:0,scale,floorY:332/scale})
    sample={g,casts:1,comboCount:id===7&&slot===6?g.pengy.comboCount:id===4&&[0,1,6].includes(slot)?g.dream.comboCount(slot):id===3&&slot===6?g.acoustic.basicCount:id===2&&slot===6?spell(g.s,6).combo.steps:3,end:g.kit?(slot===7?3:fx.stat?id===1?6:3.65:(spell(g.s,slot).comboSteps?.reduce((a,b)=>a+b.recovery,0)??fx.duration)+1.2):id===7&&slot===6?spell(g.s,6).comboSteps.reduce((n,a)=>n+a.recovery,0)+1.5:id===7?fx.duration+.55:id===4&&[0,1,6].includes(slot)?spell(g.s,slot).recovery*g.dream.comboCount(slot)+1.5:fx.stat?id===1?6:3.65:slot===6?(id===3?spell(g.s,6).recovery*g.acoustic.basicCount+1.5:id===2?spell(g.s,6).comboSteps.reduce((sum,a)=>sum+a.recovery,0)+1:2*spell(g.s,6).recovery+1.38):slot===7?1.62:
      fx.projectile==='stream'?1.85:fx.duration+.55}
  }
  const render=dt=>{
    if(sample.g.time>sample.end)reset()
    const {g}=sample,c=view.c
    const n=Math.ceil(dt*120)
    for(let i=0;i<n;i++){if(g.kit&&slot===7&&id===5&&sample.casts<3&&!g.kit.gliding&&g.mobility())sample.casts++
    if(g.kit&&slot!==7&&g.player.attack<=1e-6&&sample.casts<(spell(g.s,slot).comboSteps?.length||1)&&g.kit.cast(slot))sample.casts++
    if(id===7&&slot===6&&sample.casts<sample.comboCount&&g.player.attack<=1e-6){const prior=g.pengy.effects.at(-1);g.attack();if(g.pengy.effects.at(-1)!==prior)sample.casts++}if(id===4&&[0,1,6].includes(slot)&&sample.casts<sample.comboCount&&g.player.attack<=1e-6){const prior=g.dream.effects.at(-1);if(slot===6)g.attack();else g.special(slot);if(g.dream.effects.at(-1)!==prior)sample.casts++}if(id===2&&slot===7&&g.time>=.32&&g.voidstep.step>0&&g.voidstep.step<g.voidstep.maxSteps)g.mobility();if(id===2&&slot===1)g.s.mp=g.maxMP;g.step(dt/n,{
      mobility:id===6&&slot===7&&g.time<2,acousticMT1:[0,5].includes(id)&&slot===0&&g.time<1.55,
      attack:!g.kit&&id!==4&&id!==7&&slot===6&&g.combos[id]<sample.comboCount,
      barrage:(slot===1&&id===0&&g.time<1.05)||(slot===1&&id===8),chaos:slot===1&&id===2&&g.time<1.14
    })}
    view.cssScale=view.scale*(canvas.clientWidth||920)/920
    if(g.kit&&slot===7)view.x=g.player.x-view.w*(dir===1?.30:.70)
    stage(c)
    c.save();c.translate(-view.x*view.scale,332);c.scale(view.scale,view.scale)
    g.kit?.background(c,{left:view.x,top:-332/view.scale,width:view.w,height:view.h})
    if(id===7){g.pengy.setViewport({left:view.x,top:-332/view.scale,width:view.w,height:view.h});g.pengy.paintBackground(c)}
    if(id===4)g.dream.paintBackground(c,{left:view.x,top:-332/view.scale,width:view.w,height:view.h});view.battle(g);c.restore()
  }
  reset();render(0)
  return render
}

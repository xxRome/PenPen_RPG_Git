import {displaceMob} from './mob-movement.js'
import {beginMove,contact} from './skill-effects.js'
import {mobility} from '../progression/classes.js'
import {clamp} from '../core/data.js'
import {obstructed} from './projectiles.js'
import {hitY} from '../world/plane.js'
export function moveSkill(g,input){
  const {s,player:p}=g
  if(g.kit)return g.kit.cast(7,input)
  if(s.id===7)return g.pengy.cast(7,input)
  const m=mobility(s)
  if(!m.ready){g.cue('Mobility unlocks at Lv. 10');return false}
  if(g.status!=='play'||p.action||s.motionCD>0||p.motion||p.airMove)return false
  if(s.mp<m.cost){g.cue('Need '+m.cost+' MP');return false}
  const d=input.left?-1:input.right?1:p.dir
  const max=g.zone.length-52,x=p.x,y=p.y
  const safe=x=>clamp(x,36,max)
  if(m.role==='Mage'){
    const vertical=input.up?-1:input.down?1:0
    const dest=safe(x+d*m.distance)
    const options=[...g.map.platforms,{x:0,y:0,w:g.zone.length}].map(a=>{
      const px=clamp(vertical?x:dest,a.x+14,a.x+a.w-14)
      return {x:px,y:a.y,dy:a.y-y}
    }).filter(a=>vertical?a.dy*vertical>8&&Math.abs(a.dy)<=m.distance+95&&Math.abs(a.x-x)<110:
      Math.abs(a.x-dest)<40&&Math.abs(a.dy)<145)
      .filter(a=>!obstructed(g.map,x,y-32,a.x-x,a.dy))
    options.sort((a,b)=>Math.abs(a.dy)-Math.abs(b.dy))
    if(!options.length){g.cue('No landing in reach');return false}
    p.x=safe(options[0].x);p.y=options[0].y
    p.vy=0;p.grounded=true;p.jumps=2
    s.x=p.x;s.y=p.y
    beginMove(g,x,y).dir=d
  }else{
    const warrior=m.role==='Warrior',ranged=m.role==='Ranged'
    if((m.role==='Thief'||m.role==='Psychic')&&p.grounded){g.cue('Jump first, then use '+m.name);return false}
    if(warrior&&!p.grounded){g.cue('Land before charging');return false}
    const duration=m.baseInterval
    p.motion={remaining:duration,vx:d*(ranged?-1:1)*m.distance/duration,hit:new Set(),warrior,id:s.id,damage:m.damage}
    if(!warrior){
      p.airMove=true;p.vy=m.role==='Special'?-m.rise:ranged?-695:-430
      p.grounded=false;p.jumps=Math.min(1,p.jumps)
    }
    if(s.id===7)p.shield=Math.max(p.shield,.6)
    const fx=beginMove(g,x,y)
    fx.dir=d;p.motion.fx=fx
    const cast=p.motion.damageCast=g.beginDamageCast()
    if(s.id===0)g.shoot({fx,damageCast:cast,icon:'fruit',arrow:true,amount:m.damage,pierce:true,limit:m.targets,dir:d,vx:d*800})
    if(s.id===1){
      g.ring(x,y-38,175,g.hero.color)
      for(const e of g.enemies)if(e.hp>0&&Math.hypot(e.x-x,hitY(g,e)-y)<175){
        contact(g,fx,e);g.strike(e,m.damage,0,g.multiplier,false,g.attackStats,cast)
      }
    }
  }
  if(s.id===2)g.twinFang.interrupt()
  p.knock=0;p.dir=d
  s.mp-=m.cost;s.motionCD=m.cooldown
  g.started=true;g.showCast?.(7); g.emit('blink');g.emit('save')
  return true
}
export function dash(g,dt){
  const p=g.player,m=p.motion
  if(!m)return 0
  if(m.pengy)return g.pengy.slideStep(dt)
  const step=Math.min(dt,m.remaining)
  m.remaining-=step
  if(m.warrior){
    for(const e of g.enemies){
      if(e.hp<=0||m.hit.has(e)||Math.abs(e.x-p.x)>102||Math.abs(hitY(g,e)-p.y)>112)continue
      m.hit.add(e);contact(g,m.fx,e)
      g.strike(e,m.damage,.35,g.multiplier,false,g.attackStats,m.damageCast)
      if(!e.boss)displaceMob(e,e.x+Math.sign(m.vx)*115)
    }
  }
  if(obstructed(g.map,p.x,p.y-32,step*m.vx,0)){p.motion=null;return 0}
  if(m.remaining<=0)p.motion=null
  return step*m.vx
}

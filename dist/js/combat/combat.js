import {compact} from '../core/numbers.js'
import {beginSkill,beginBasic,contact} from './skill-effects.js'
import {spell,unlock,attackSpeed} from '../progression/progression.js'
import {clamp} from '../core/data.js'

const distance=(m,p)=>Math.hypot(m.x-p.x,m.y-p.y)
const nearby=(g,r)=>g.enemies.filter(m=>m.hp>0&&!m.reserved&&distance(m,g.player)<r+m.w/2)
  .sort((a,b)=>distance(a,g.player)-distance(b,g.player))
function ahead(g,reach){
  const p=g.player
  return nearby(g,reach).filter(m=>(m.x-p.x)*p.dir>=-32&&Math.abs(m.y-p.y)<100)
}
function later(g,time,fn){g.events.push({at:g.time+time,fn})}
function affect(g,m,type,duration){
  const seconds=duration*(m.boss?.5:1)
  if(type==='bind')m.bound=seconds
  if(type==='confuse')m.confused=seconds
  else {m.stun=Math.max(m.stun,seconds);m.effect=type}
}
export function basic(g){
  const p=g.player,i=g.s.id
  if(p.attack>0||p.action)return
  const combo=g.combos[i]++%3
  if(combo===2)g.lesson('combo')
  const base=spell(g.s,6)
  const h={...g.hero,power:base.power,reach:base.range}
  const speed=1+attackSpeed(g.s,g.stats)/100
  const fx=beginBasic(g,base,speed)
  fx.combo=combo;fx.reverse=g.combos[i]%2===0
  const stats=g.attackStats
  p.attack=h.rate/speed;p.cast=.14/speed
  g.s.attackCD=p.attack;g.emit('save')
  const shot=(icon,extra={})=>g.shoot({icon,size:42,fx,attackStats:stats,amount:h.power,range:h.reach,...extra})
  const melee=power=>{
    for(const m of ahead(g,h.reach)){contact(g,fx,m);g.strike(m,power,0,g.multiplier,false,stats)}
  }
  switch(i){
    case 0:
      shot('fruit',{arrow:true,pierce:true,limit:3})
      if(combo===2)for(const vy of [-207,207])shot('fruit',{arrow:true,vy,amount:h.power*.54,noAim:true})
      break
    case 1:
      p.pistol=.19/speed
      shot('avo',{blast:154,limit:4,stun:combo===2?.7:0,condition:'root',size:combo===2?56:42});break
    case 2:{
      // Alternate forehand and backhand, including across three-hit combos.
      p.kujiSwing={duration:p.attack,reverse:g.combos[i]%2===0}
      const victims=ahead(g,h.reach),scale=g.multiplier
      for(const m of victims){
        contact(g,fx,m)
        g.strike(m,combo===2?h.power*.5:h.power,0,scale,false,stats)
      }
      if(combo!==2)break
      later(g,.095/speed,()=>{
        for(const m of victims){
          if(m.hp<=0||m.reserved)continue
          contact(g,fx,m,1)
          g.strike(m,h.power*.5,0,scale,false,stats)
        }
      })
      break
    }
    case 3:
      if(combo===2){cancelShots(g,250);g.ring(p.x,p.y-38,250,h.color)}
      shot('tune',{pierce:true,size:combo===2?62:42})
      g.emit(['lowNote','midNote','highNote'][combo]);return
    case 4:{
      let healed=false
      shot(['cushion','pillow','bed'][combo],combo===2?{size:68,amount:h.power*2,pierce:true,
        onHit:()=>{if(!healed)g.heal(Math.ceil(.02*g.maxHP));healed=true}}:{})
      break
    }
    case 5:shot('bow',{pierce:true,push:combo===2?-65*p.dir:0});break
    case 6:
      p.slap=.5/speed;p.slapSpeed=speed
      later(g,.19/speed,()=>{
        if(g.s.id!==6||p.action)return
        fx.x=p.x;fx.y=p.y-40;fx.dir=p.dir
        melee(h.power);g.emit('slap')
        if(combo===2)g.shoot({icon:'wave',size:67,fx,x:p.x-p.dir*64,vx:-p.dir*550,life:.51,amount:h.power*.65,pierce:true})
      })
      break
    case 7:melee(h.power);break
    case 8:
      if(combo===2)shot('sphere',{onHit:m=>affect(g,m,'confuse',.8)})
      else shot('rock',{size:43})
      break
  }
  g.emit('attack')
}

function lock(g,type,duration,x,y){
  const p=g.player
  p.kujiSwing=null
  p.action={type,duration,age:0,sx:p.x,sy:p.y,x,y}
  p.immune=Math.max(p.immune,duration+.16);p.knock=0
}
export function advance(g,dt){
  const p=g.player,a=p.action
  if(a){
    a.age+=dt
    const u=clamp(a.age/a.duration,0,1)
    if(a.type==='blink'){
      const w=Math.min(1,u*5,(1-u)*5)
      p.x=a.sx+(a.x-a.sx)*w;p.y=a.sy+(a.y-a.sy)*w
      if(w<1)g.burst(p.x,p.y-23,'#ffd875',1)
    }
    if(a.type==='slam'){
      p.x=a.sx+(a.x-a.sx)*u;p.y=a.sy+(a.y-a.sy)*u-740*u*(1-u)
      if(u===1){p.vy=0;p.grounded=true;p.jumps=2}
    }
    if(u===1)p.action=null
  }
  const pending=g.events;g.events=[]
  for(const e of pending)if(e.at<=g.time+1e-7)e.fn();else g.events.push(e)
  if(!p.action&&p.swap!=null){const id=p.swap;p.swap=null;g.select(id)}
  return !!a
}

function cancelShots(g,radius,id=g.s.id){
  g.shots=g.shots.filter(b=>{
    if(!b.hostile||Math.hypot(b.x-g.player.x,b.y-g.player.y+38)>radius)return true
    g.effects.push({kind:'dispel',x:b.x,y:b.y,id,max:.28,life:.28})
    return false
  })
}
function reposition(m,x,length){
  // Ground patrols can be gathered across different patrol lanes. Keep
  // platform enemies on their ledge and bosses near their bus stop.
  const dest=m.x+(x-m.x)*(m.boss?.4:1)
  m.x=m.base===0&&!m.boss&&m.right>m.left?clamp(dest,135,length-180):clamp(dest,m.left,m.right)
}
// Lock a target set on cast. Single-target attacks prefer a boss in front
// and never spill remaining lines to another target if it dies.
function targetsFor(g,skill){
  const p=g.player,slot=skill.slot
  let group=nearby(g,skill.range).filter(m=>distance(m,p)<=skill.range)
  if(slot===0||slot===1)group=group.filter(m=>(m.x-p.x)*p.dir>=-28)
  if(slot===1)group.sort((a,b)=>Number(!!b.boss)-Number(!!a.boss))
  return group.slice(0,skill.targets)
}
export function special(g,slot=0,repeat=false){
  if(!Number.isInteger(slot)||slot<0||slot>=6||g.status!=='play')return
  const p=g.player,id=g.s.id,cd=slot?g.skillCD:g.cooldowns,key=slot||id
  if(cd[key]>0||p.action||p.motion)return
  const skill=spell(g.s,slot)
  if(!skill.rank){if(!repeat)g.cue('Unlocks at level '+unlock(slot));return}
  if(g.s.mp<skill.mp){if(!repeat)g.cue('Need '+skill.mp+' MP');return}
  const {move:q,lines,range,tick}=skill
  g.s.mp-=skill.mp;cd[key]=skill.cooldown||skill.recovery
  p.cast=.2;g.emit('skill',slot);g.emit('save')
  if(!repeat)g.cue(skill.name+' · Stage '+compact(skill.rank))
  const fx=beginSkill(g,skill)
  if(q.stat){
    g.s.boosts[slot-3]=skill.duration
    return
  }
  const scale=g.multiplier,stats=g.attackStats,dir=p.dir
  const group=targetsFor(g,skill),first=group[0]
  fx.targets=group
  const x=p.x,y=p.y
  // Preserve v25 first-hit times even when replacing projectiles with sweeps.
  let delay=slot===5?.32:slot===2?.19:.095
  if(slot===0&&[0,4,7,8].includes(id))delay=.16
  if(slot===1&&[4,8].includes(id))delay=.18
  if(slot===2&&id===4)delay=.24
  if(q.channel)delay=.12
  if(id===1)delay=[.16,.28,.49,0,0,.72][slot]
  if(q.rain){
    delay=.65
    for(const m of group)m.reserved=true
    later(g,delay,()=>{for(const m of group)m.reserved=false;g.emit('rain')})
  }
  if(q.blink){
    const far=group.at(-1),end=far?.x??x+dir*225
    delay=.11
    lock(g,'blink',.37+(lines-1)*tick,clamp(end,36,g.zone.length-52),far?.y??y)
    g.emit('blink')
  }
  if(q.slam){
    delay=.55
    // Land on this floor even when the nearest victim is on an upper ledge.
    lock(g,'slam',delay,clamp(first?.x??x+dir*154,36,g.zone.length-52),y)
  }
  if(q.heal)g.heal(Math.ceil(g.maxHP*q.heal/100))
  if(q.shield)p.shield=Math.max(p.shield,q.shield)
  if(id===6&&slot===1){p.slap=.5;p.slapSpeed=1}
  if(q.slam||q.blink)fx.destination=[(p.action.x-x)*dir,p.action.y-y]
  fx.delay=delay
  fx.duration+=delay
  if(q.channel)fx.duration=delay+.48
  if(id===1&&slot===5)fx.duration=Math.max(2.1,fx.duration)
  for(let n=0;n<lines;n++)later(g,delay+n*tick,()=>{
    const last=n===lines-1
    if(q.clear)cancelShots(g,range,id)
    if(!n&&(q.slam||q.quake)){g.shake=q.slam?9:4;g.emit('slam')}
    if(id===3&&slot!==0)g.emit(['lowNote','midNote','highNote','beat'][n%4])
    for(const m of group){
      if(m.hp<=0||m.reserved)continue
      const amount=skill.power/lines*(1+n*(q.ramp||0))*(last?q.final||1:1)*(m.boss?q.boss||1:1)
      contact(g,fx,m,n)
      g.strike(m,amount,0,scale,false,stats)
      if(!last)continue
      if(q.leech){fx.leeched=true;g.heal(Math.ceil(g.maxHP*q.leech/100))}
      if(!m.hp)continue
      if(q.bind)affect(g,m,'bind',q.bind)
      if(q.confuse)affect(g,m,'confuse',q.confuse)
      if(q.stun)affect(g,m,q.status||'daze',q.stun)
      if(q.push||q.pull){
        const shift=q.push||-Math.min(q.pull,Math.abs(m.x-x))
        reposition(m,m.x+Math.sign(m.x-x||dir)*shift,g.zone.length)
      }
    }
  })
}

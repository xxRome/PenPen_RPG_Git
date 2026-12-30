// Playback is local to a map. Never consult the current hero's profile after
// a cast: delayed strikes and projectiles may outlast a swap or an SP reset.
import {tier} from '../progression/classes.js'
import {perfSnapshot} from '../core/perf.js'

export const visualTier=level=>[10,20,30,60,100,150].filter(l=>level>=l).length
// Delivery is visual. Changing it cannot move a combat event.
const flights=[
  ['banana','stream','shower',null,null,'rain'],
  ['spread','pit','salvo',null,null,'airlift'],
  [],[],[null,'star'],[],[],[],[]
]
function capture(g){
  return {tier:visualTier(g.s.level),echo:g.s.id===2&&g.s.boosts[0]>0,targets:[]}
}
export function beginBasic(g,skill){
  const {id}=g.s,p=g.player,melee=id===2||id===6||id===7
  const fx={...capture(g),id,basic:true,melee,dir:p.dir,x:p.x,y:p.y-40,range:skill.range,
    rank:Math.min(10,skill.rank),stage:skill.rank,start:g.time,
    delay:skill.delay,duration:skill.recovery*.425,castRecovery:skill.recovery}
  g.visuals.push(fx)
  return fx
}
export function hitPoint(m){return [m.x,m.y-m.w*.46]}
export function pointAt(fx,m){
  const [x,y]=hitPoint(m)
  return [(x-fx.x)*fx.dir,y-fx.y]
}
export function jetAt(t){
  return [-700+980*t,-213-60*(t-.74)**2]
}
export function flightAt(fx,point,t,index=0,line=0){
  const {projectile:kind,delay,tick}=fx
  const [x,y]=point
  const arrival=delay+line*tick
  const release=kind==='airlift'?delay*(.24+.32*(index%7)/6)/.72+line*tick:kind==='stream'?line*tick:delay*.18+line*tick
  const u=Math.min(1,Math.max(0,(t-release)/(arrival-release)))
  let ox=0,oy=0,lift=0
  if(kind==='airlift'){
    ;[ox,oy]=jetAt(release*.72/delay)
    oy+=22
  }else if(kind==='rain'){ox=x+130;oy=y-410}
  else if(kind==='shower'||kind==='star'){ox=x;oy=y-320}
  else{
    const reach={spread:118,pit:160,salvo:88,banana:60,stream:60}[kind]??44
    const f=Math.min(.55,reach/Math.max(1,Math.hypot(x,y)))
    ox=x*f;oy=y*f
    if(kind==='salvo'){ox=12;oy=-29;lift=145+Math.min(100,Math.abs(x)*.18)}
    if(kind==='banana'||kind==='spread')lift=(index%2?-1:1)*(16+index%3*12)
    if(kind==='stream')lift=line%2?9:-9
  }
  const a=x-ox,b=y-oy
  // Falling objects retain horizontal momentum and accelerate vertically.
  // The terminal position and arrival time stay identical to combat.
  const drop=['airlift','rain','shower','star'].includes(kind)
  const fall=drop?u*(.16+.84*u):u
  const vy=drop?b*(.16+1.68*u):b+4*lift*(2*u-1)
  return {x:ox+a*u,y:oy+b*fall-4*lift*u*(1-u),angle:Math.atan2(vy,a),
    u,visible:t>=release&&t<arrival}
}

// All enhancement visuals use the level-derived stage. Optional SP never
// drives an animation unlock. Keep late-stage particle counts bounded.
export function beginSkill(g,skill){
  const {rank:stage,slot,move,lines,range,tick=.16}=skill,id=g.s.id,p=g.player
  const pattern=move.stat?'buff':move.slam?'slam':slot===5?'field':slot===2?'pulse':slot===1?'focus':'fan'
  const x=p.x,y=p.y-40,dir=p.dir
  const rank=Math.min(10,1+(stage-1)*[2,3,2,4,4,2][slot]+(slot===5?6:0))
  const fx={...capture(g),id,rank,stage,slot:move.motion,action:slot,stat:move.stat,dir,pattern,x,y,
    projectile:flights[id][slot],start:g.time,range,lines,tick,follow:pattern==='buff',
    delay:skill.delay,castRecovery:skill.recovery,
    duration:move.stat?Math.min(.48,skill.recovery):(slot===5?.68:.14)+(lines-1)*tick}
  g.visuals.push(fx)
  return fx
}

export function attackExtent(fx){
  // A single-target cast ends at its locked enemy, including after it
  // moves. An empty swing or multi-target sweep still shows full reach.
  if(fx.action===1&&fx.targets.length)return Math.hypot(...pointAt(fx,fx.targets[0]))
  return fx.range
}

// One contact per actual damage event, including the fastest channel lines.
// v55.07: the cap is 384 at full quality, 192 in Performance mode. The
// push/shift shape is kept deliberately — several callers pop() or read
// flashes.at(-1) for the flash contact() just appended.
export function contact(g,fx,m,line=0){
  if(g.flashes.length>=perfSnapshot().flashes)g.flashes.shift()
  const [x,y]=hitPoint(m)
  const dir=Math.sign(x-fx.x)||fx.dir
  const start=g.time
  m.reaction={start,dir,force:(m.boss?.26:1)*(fx.basic?.57:fx.action===5?1.2:1)}
  g.flashes.push({id:fx.id,rank:fx.rank,x,y,dir,action:fx.action,basic:fx.basic,
    start,line,last:line===fx.lines-1,tier:fx.tier,combo:fx.combo,duration:fx.action===5?.19+.008*fx.rank:.11+.004*fx.rank})
}

export function beginMove(g,x,y){
  const {id,level}=g.s,p=g.player
  const rank=[1,1,4,6,7,10][tier(level)]
  const fx={...capture(g),id,rank,slot:-1,x,y:y-36,dir:p.dir,start:g.time,
    action:7,...(id===3?{level}:{}),duration:id===3?.69:.44,path:[[x,y-36],[p.x,p.y-36]]}
  g.visuals.push(fx)
  return fx
}
export function stepEffects(g){
  if(g.visuals.length){
    for(const fx of g.visuals){
      if(!fx.path||g.time-fx.start>.37)continue
      const p=g.player,prev=fx.path.at(-1)
      if(Math.hypot(p.x-prev[0],p.y-36-prev[1])>16)fx.path.push([p.x,p.y-36])
    }
    g.visuals=g.visuals.filter(f=>g.time-f.start<f.duration)
  }
  if(g.flashes.length)g.flashes=g.flashes.filter(f=>g.time-f.start<f.duration)
}

import {displaceMob} from './mob-movement.js'
import {contact} from './skill-effects.js'
import {clamp} from '../core/data.js'
import {hitY} from '../world/plane.js'

// Movement platforms are permeable. The world perimeter and optional solid
// rectangles stop shots. Sweep the full frame segment, even on slow devices.
function sweep(x,y,dx,dy,left,top,right,bottom){
  let lo=0,hi=1
  for(const [p,v,a,b] of [[x,dx,left,right],[y,dy,top,bottom]]){
    if(!v){if(p<a||p>b)return Infinity;continue}
    const u=(a-p)/v,w=(b-p)/v
    lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w))
    if(lo>hi)return Infinity
  }
  return lo
}
export function obstructed(map,x,y,dx,dy){
  return map.solids?.some(a=>sweep(x,y,dx,dy,a.x,a.y,a.x+a.w,a.y+a.h)<=1)??false
}
export function targetInCone(g,x,y,dir,range,angle=45,ignore){
  let best=null,min=range
  const tangent=Math.tan(angle*Math.PI/180)
  for(const m of g.enemies){
    if(m.hp<=0||m.reserved||ignore?.has(m))continue
    const dx=m.x-x,dy=hitY(g,m)-35-y
    if(dx*dir<0||Math.abs(dy)>Math.abs(dx)*tangent+1e-9)continue
    const d=Math.hypot(dx,dy)
    if(d>min||d===min&&best&&best.id<m.id)continue
    if(obstructed(g.map,x,y,dx,dy))continue
    best=m;min=d
  }
  return best
}
function aim(g,b,m,turn=Math.PI){
  // v56.34: homing steers to the mob's plane-flattened height in
  // plane25d maps (hitY), so a shot homes onto the same flat box the
  // sweep tests — identity elsewhere.
  const angle=Math.atan2(b.vy,b.vx),goal=Math.atan2(hitY(g,m)-35-b.y,m.x-b.x)
  const delta=Math.atan2(Math.sin(goal-angle),Math.cos(goal-angle))
  const a=angle+clamp(delta,-turn,turn)
  b.vx=b.speed*Math.cos(a);b.vy=b.speed*Math.sin(a)
}
export function launchShot(g,o){
  const h=g.hero,p=g.player,dir=o.dir??Math.sign(o.vx||p.dir)
  const b={x:p.x+dir*22,y:p.y-36,vx:dir*705,vy:0,dir,age:0,
    icon:h.icon,color:h.color,size:h.reach<250?48:33,amount:h.power,scale:g.multiplier,
    hit:new Set(),attackStats:g.attackStats,turn:5,cone:45,...o}
  if(!b.hostile)b.damageCast??=g.beginDamageCast()
  b.speed=Math.hypot(b.vx,b.vy)||705
  b.range=o.range??(o.life?o.life*b.speed:h.reach)
  b.life=o.life??b.range/b.speed
  b.limit=o.limit??(o.pierce?4:1)
  // Scripted rain and echoes were aimed at cast time from the caster's cone.
  b.assist=!b.hostile&&!b.scripted&&!b.noAim
  if(b.assist)b.target=targetInCone(g,b.x,b.y,dir,b.range,b.cone,b.hit)
  if(b.target)aim(g,b,b.target)
  g.shots.push(b)
}
const canHit=(b,m)=>!b.hit.has(m)&&(!b.castTargets||!b.castTargets.has(m)&&b.castTargets.size<b.targetLimit)
function applyHit(g,b,m){
  if(!canHit(b,m)||m.hp<=0)return false
  b.hit.add(m);b.castTargets?.add(m)
  for(let n=0;n<(b.lines||1);n++){
    if(m.hp>0&&b.fx)contact(g,b.fx,m,n)
    g.strike(m,b.amount,b.stun||0,b.scale,false,b.attackStats,b.damageCast)
  }
  if(b.condition&&m.stun>0)m.effect=b.condition
  b.onHit?.(m)
  if(b.push&&!m.boss)displaceMob(m,m.x+b.push)
  return true
}
function hitEnemy(g,b,m){
  if(!applyHit(g,b,m))return
  if(b.blast){
    g.ring(m.x,m.y-36,b.blast,b.color)
    for(const other of g.enemies){
      if(b.hit.size>=b.limit)break
      if(other.hp<=0||!canHit(b,other)||Math.hypot(other.x-m.x,hitY(g,other)-hitY(g,m))>b.blast)continue
      applyHit(g,b,other)
    }
  }
}
export function updateShots(g,dt){
  const p=g.player
  for(const b of g.shots){
    if(b.life<=0)continue
    if(b.x<0||b.x>g.zone.length||b.y>0){b.life=0;continue}
    b.age+=dt
    if(b.target&&(b.target.hp<=0||b.hit.has(b.target)||(!b.scripted&&(b.target.x-b.x)*b.dir<0))){
      b.target=b.assist?targetInCone(g,b.x,b.y,b.dir,b.range,b.cone,b.hit):null
      if(b.onlyTarget&&!b.target){b.life=0;continue}
    }
    if(b.target&&b.age>=(b.seekAfter??0))aim(g,b,b.target,b.turn*dt)
    const distance=Math.min(b.speed*Math.min(dt,b.life),b.range)
    const dx=b.vx*distance/b.speed,dy=b.vy*distance/b.speed
    b.life-=dt;b.range-=distance
    let wall=1
    for(const a of g.map.solids||[])wall=Math.min(wall,sweep(b.x,b.y,dx,dy,a.x,a.y,a.x+a.w,a.y+a.h))
    if(b.x+dx<0||b.x+dx>g.zone.length)wall=Math.min(wall,(dx>0?g.zone.length-b.x:-b.x)/dx)
    if(b.y+dy>0&&dy>0)wall=Math.min(wall,-b.y/dy)
    if(b.hostile){
      if(sweep(b.x,b.y,dx,dy,p.x-38,p.y-75,p.x+38,p.y+5)<=wall){
        g.hurt(b.x,b.amount,b.source,b.kitPct) // v56.21: kit shots (dungeon boss Ball) carry kitPct — hurt() derives their % max HP damage; ordinary shots pass undefined and keep the flat path
        b.life=0
      }
    }else{
      const hits=[]
      for(const m of g.enemies){
        if(m.hp<=0||m.reserved||!canHit(b,m)||b.onlyTarget&&m!==b.target)continue
        const w=m.w*.48+b.size*.4,h=m.w*.5+b.size*.46,cy=m.y-m.w*.46
        // v56.34: in plane25d maps the sweep tests the mob's box in the
        // player's plane frame (hitY) — depth/ledge offsets are plane
        // separation, not a miss. Outside plane25d hitY is m.y, so the
        // box is the real one, byte-identical.
        const hcy=hitY(g,m)-m.w*.46
        const overlap=(b.acoustic||b.dream)&&b.bodyX!=null&&b.age<=dt&&Math.abs(m.x-b.bodyX)<=g.hero.width/2&&Math.abs(cy-b.y)<=h&&!obstructed(g.map,b.bodyX,b.y,m.x-b.bodyX,cy-b.y)
        const t=overlap?0:sweep(b.x,b.y,dx,dy,m.x-w,hcy-h,m.x+w,hcy+h)
        if(t<=wall)hits.push({m,t})
      }
      hits.sort((a,b)=>a.t-b.t||a.m.id-b.m.id)
      for(const {m} of hits){
        if(m.hp<=0||!canHit(b,m))continue
        hitEnemy(g,b,m)
        if(!b.pierce||b.hit.size>=b.limit||b.castTargets?.size>=b.targetLimit){b.life=0;break}
      }
    }
    b.x+=dx*wall;b.y+=dy*wall
    if(wall<1||b.range<.001||b.y< -1600)b.life=0
  }
  g.shots=g.shots.filter(b=>b.life>0)
  g.enemies=g.enemies.filter(m=>m.hp>0)
}

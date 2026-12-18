import {pointAt} from '../combat/skill-effects.js'
import {PI,TAU,unit,cos,sin,min,max,abs,colors,prop,glow,line,disc,cut,star,hoop,bolt,sparks,ribbon} from './fx-paint.js'
import {archery,orchard} from './fx-ranged.js'
import {assassin,aquatic,samurai} from './fx-melee.js'
import {music,celestial} from './fx-stage.js'
import {sorcery,psychic} from './fx-magic.js'
import {blessings,movement} from './fx-support.js'

const paint=[archery,orchard,assassin,music,celestial,sorcery,aquatic,samurai,psychic]
function palette(id,slot){
  if(id===2&&slot===6)return ['#199bff','#ffda21']
  if(id===5){
    if(slot===0)return ['#b647fc','#eba9ff']
    if(slot===2)return ['#81e625','#43c85b']
    if(slot===1||slot===6)return ['#ff5328','#ffbe2e']
  }
  return colors[id]
}
export function drawSkills(c,g,art){
  c.save();c.lineJoin='round';c.lineCap='round'
  if(!g.kit&&g.s.id!==4&&g.s.id!==7)blessings(c,g,art)
  for(const f of g.visuals){
    if(f.stat||f.action===8||(f.id===3&&f.path))continue
    const t=g.time-f.start
    if(f.path){
      c.save();c.translate(f.x,f.y);c.scale(f.dir,1)
      const [col,alt]=colors[f.id]
      c.globalAlpha*=unit((f.duration-t)/.24)
      movement({c,g,art,f,t,k:f.tier,col,alt,progress:unit(t/f.duration)})
      c.restore()
    }else if(f.action===2||f.action===5){
      const [col]=palette(f.id,f.action)
      c.save();c.translate(f.x,f.y)
      c.globalAlpha*=unit((f.duration-t)/(f.action===5?.54:.14))
      const w=f.range*unit(t/f.delay)
      disc(c,0,30,w,col+'2d',55)
      // Thin bands indicate the footprint, even between occupied platforms.
      for(const d of [-1,1])cut(c,0,35,d*w,34,-d*42,3,col)
      c.restore()
    }
  }
  c.restore()
}
export function drawFlights(c,g,art){
  for(const f of g.visuals){
    if(f.stat||f.path)continue
    const t=g.time-f.start,slot=f.basic?6:f.action,k=f.tier
    const progress=unit(t/f.duration),delay=f.delay||0
    const wind=delay?unit(t/delay):1
    const beat=(t-delay)/(f.tick||f.duration)
    const n=min((f.lines||1)-1,Math.floor(beat+1e-7)),pulse=unit(beat-n)
    const [col,alt]=palette(f.id,slot)
    const points=f.targets.map(m=>{const p=pointAt(f,m);p.push(m);return p})
    const [x,y]=points[0]||[f.range,0]
    if(slot===1&&points.length&&points[0][2].hp<=0)continue
    const r=f.range
    c.save();c.translate(f.x,f.y);c.scale(f.dir,1)
    c.lineJoin='round';c.lineCap='round'
    c.globalAlpha*=unit((f.duration-t)/(f.basic?f.duration*.32:slot===5?.48:.14))
    const v={c,g,art,f,slot,t,k,dense:g.flashes.length>18||g.effects.length>64,progress,wind,n,pulse,col,alt,points,x,y,r}
    if(!f.basic&&slot!==8&&!(f.projectile==='stream'&&f.released)){
      glow(c,23,-9,62+f.rank*2,col,.38)
      if(k>0)star(c,28,0,11+sin(t*22)*3+f.stage*.21,alt,t*3)
      if(k>1)sparks(c,21,0,57+f.stage*.8,col,t+f.stage*.03,6)
      if(slot===0&&f.id!==5&&f.id!==3&&f.id!==0&&f.id!==1)for(const [X,Y] of points)
        if(abs(Y)>47)cut(c,24,0,X*wind,Y*wind,-18,4,alt)
    }
    paint[f.id](v)
    if(f.echo&&!f.basic&&t>.075){
      // The echo stat is already in the attack multiplier. No extra hit.
      c.globalAlpha*=.42
      cut(c,-34,-32,(slot===1?x:r)*wind,slot===1?y:19,79,8,col)
    }
    c.restore()
  }
}

// Real swept projectiles supply their own position, speed, direction and
// lifetime. Their tails never extend beyond the path already travelled.
export function drawTrail(c,b,art={}){
  const f=b.fx,k=f.tier,id=f.id,t=b.age
  const [col,alt]=palette(id,6),v={c,art,f,t,k,col,alt}
  const length=min(t*b.speed,id===3?58:84)
  c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx))
  glow(c,0,0,b.size*.94,col,.46)
  if(id===0){
    cut(c,-length,0,0,0,6,6+k,k?alt:col)
    if(k)cut(c,-length,0,0,0,-14,3,col)
    prop(v,'banana',0,0,b.size,.87+sin(t*10)*.15)
  }else if(id===1){
    cut(c,-length,0,0,0,0,7,col)
    prop(v,f.combo===2?'avocado':'pit',0,0,b.size,.62)
  }else if(id===3){
    ribbon(c,-length,0,0,0,t*25,col,3,13,1)
    ribbon(c,-length,0,0,0,t*25+PI,alt,2,13,1)
    if(art.tune)c.drawImage(art.tune,-b.size*.5,-b.size*.5,b.size,b.size)
  }else if(id===4){
    cut(c,-length,6,0,0,-17,7,col)
    prop(v,f.combo===2?'bed':'pillow',0,0,b.size*1.25,sin(t*11)*.4)
    if(k)prop(v,'feather',-length*.57,-21,25,t*5)
  }else if(id===5){
    ribbon(c,-length,0,0,0,t*20,col,7,18,1.43)
    ribbon(c,-length,0,0,0,t*20+1,'#ff50a9',3,18,1.43)
    prop(v,'rose',0,0,b.size,t*9)
  }else if(id===6){
    for(let i=0;i<3;i++)cut(c,-length,i*13,0,-11,-64*i,9,alt)
  }else{
    cut(c,-length,0,0,0,0,8,col)
    if(b.icon==='sphere'){
      disc(c,0,0,21,'#2c1643');hoop(c,0,0,22,22,alt,3);hoop(c,0,0,31,9,col,3,t*7)
    }else prop(v,'rock',0,0,b.size,t*11)
  }
  if(k>=3)sparks(c,-length*.34,0,19,alt,t*2,5)
  if(k>=5)hoop(c,-length*.54,0,10,21,col,1.7)
  c.restore()
}
// In a crowded encounter reuse one luminous stamp per class and colour.
// Each line still has its own location, age, rotation and fade.
const stamps=new Map()
function stamp(id,col,alt,art){
  const key=id+col
  if(stamps.has(key))return stamps.get(key)
  const tile=document.createElement('canvas')
  tile.width=tile.height=146
  const c=tile.getContext('2d')
  c.translate(73,73)
  glow(c,0,0,66,col)
  if(id===1)prop({c,art},'blast',0,0,106)
  else if(id===3)hoop(c,0,0,41,41,alt,4)
  else if(id===8)prop({c,art},'shard',0,0,82,.7)
  else for(const d of [-1,1])cut(c,-53,-d*39,53,d*39,d*8,7,alt)
  star(c,0,0,47,col,.12)
  stamps.set(key,tile)
  return tile
}
export function drawFlashes(c,g,art={},left=-Infinity,right=Infinity){
  const busy=g.flashes.length>=18
  for(const f of g.flashes){
    const u=unit((g.time-f.start)/f.duration)
    if(u>=1||f.x<left||f.x>right||f.id===3||f.id===4)continue
    const slot=f.basic?6:f.action
    const [col,alt]=palette(f.id,slot)
    const r=(f.basic?27:slot===5?59:39)*(f.critical?1.2:1)*(f.last?1.23:1)
    const a=f.line*1.98,s=r*(.66+.65*u)
    const v={c,art,f}
    c.save();c.translate(f.x,f.y);c.scale(f.dir,1);c.globalAlpha*=(1-u)**1.4
    if(busy&&typeof document!=='undefined'){
      c.rotate(a)
      c.drawImage(stamp(f.id,col,alt,art),-1.62*s,-1.62*s,3.24*s,3.24*s)
      c.restore()
      continue
    }
    if(!busy)glow(c,0,0,s*1.67,col)
    switch(f.id){
      case 0:
        for(let d=-1;d<=1;d++)cut(c,-s,d*33,10,0,d*13,6,slot===5?'#ff6125':alt)
        if(slot===5)prop(v,'blast',0,-26,s*1.8,a)
        if(slot===2)hoop(c,0,23,s,11,col,3)
        break
      case 1:
        if(slot!==0)prop(v,'blast',0,-s*.24,s*2.16,a)
        else for(let i=0;i<5;i++)disc(c,cos(a+i)*s,sin(a+i)*s,6,col,3,i)
        break
      case 2:
      case 7:
        for(const d of [-1,1])cut(c,-s,d*s,s,-d*s,d*19,7,d>0?col:alt)
        break
      case 3:hoop(c,0,0,s,s,alt,4);hoop(c,0,0,s*.68,s*.68,col,2);break
      case 4:prop(v,'feather',s,-s,41,a);cut(c,0,-s,0,s,2,9,col);break
      case 5:
        if(slot===0)bolt(c,-s,-s,s,s,u,col,2,false)
        else prop(v,slot===2?'toxic':'rose',0,0,s*1.41,a)
        break
      case 6:
        for(let i=-1;i<=1;i++)cut(c,0,27,i*s,-s,i*24,11,alt)
        break
      case 8:
        for(let i=0;i<3;i++)prop(v,'shard',cos(a+i*2.09)*s,sin(a+i*2.09)*s,23,a+i)
    }
    star(c,0,0,s*1.32,col,a)
    if(!busy){
      sparks(c,0,0,s*1.38,alt,u,7)
      if(f.critical||f.last)hoop(c,0,0,s*1.16,s*.92,alt,2.4)
      if(f.tier>=4&&f.last)sparks(c,0,0,s*2,col,u,12)
    }
    c.restore()
  }
}
export function hitPose(c,m,t,height){
  const {start,dir,force}=m.reaction,u=(t-start)/.23
  if(u<0||u>=1)return
  const kick=sin(u*PI*1.55)*(1-u)**2*force
  c.translate(0,height/2)
  c.rotate(dir*kick*.29)
  c.scale(1-.12*kick,1+.06*kick)
  c.translate(0,-height/2)
}

// Release and recovery follow the actual cast clock, including hasted basics.
export function castPose(c,g,height=72){
  const f=g.visuals.at(-1)
  if(!f||f.id!==g.s.id||f.path||f.action===8)return
  const t=g.time-f.start
  if(f.released)return
  const ranged=f.projectile||f.basic&&!f.melee
  const release=f.stat?f.delay:f.basic?f.delay||f.duration*.14:
    ranged?f.projectile==='stream'?0:f.delay*.18:f.delay
  const recovery=Math.max(.001,(f.basic?f.duration:f.castRecovery??f.duration)-release)
  if(t<0||t>=release+recovery)return
  const wind=release?unit(t/release):1
  const q=unit((t-release)/recovery)
  const drive=sin(PI*.5*unit(q*6))*(1-q)**2
  const settle=sin(q*PI*2)*q*(1-q)
  const load=sin(PI*wind)
  const force=(f.basic?.52:1)*(1+f.rank*.027)
  const weight=[.85,.92,1.2,1,.76,.94,.86,.72,1.1][f.id]
  const lean=f.stat?0:(ranged?-1:1)*f.dir*force*weight*(drive-.42*load-.46*settle)
  const lift=f.stat?12*sin(PI*t/(release+recovery)):[1,1,3,9,7,6,1,1,11][f.id]*drive*force
  const squash=force*(load*.085-drive*.038)
  c.translate(lean*6,height/2-lift)
  c.rotate(lean*.19)
  c.scale(1+squash*.6,1-squash)
  c.translate(0,-height/2)
}

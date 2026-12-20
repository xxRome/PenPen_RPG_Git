import {PI,TAU,cos,sin,min,max,unit,ease,colors,glow,prop,disc,hoop,seal,cut,line,star,sparks,ghost,crest,bolt,equalizer,cloud} from './fx-paint.js'
import {visualTier} from '../combat/skill-effects.js'
import {wings} from './fx-stage.js'
import {katana} from './fx-melee.js'
import {bow} from './fx-ranged.js'

export function eye(c,x,y,r,col,t){
  for(const d of [-1,1])cut(c,x-r,y,x+r,y,d*r,7,col)
  hoop(c,x,y,r*.35,r*.35,col,2)
  star(c,x,y,r*.28,col,t*2)
}
function lattice(c,r,col,t){
  for(let i=0;i<6;i++){
    const a=i*TAU/6+t
    c.beginPath()
    for(let j=0;j<=6;j++)c.lineTo(r*.56*cos(a)+r*.31*cos(j*PI/3),r*.56*sin(a)+r*.31*sin(j*PI/3))
    c.strokeStyle=col;c.lineWidth=1.6;c.stroke()
  }
}
// Sustained decoration reads the live timer so a restored buff works even
// after its transient cast has been discarded or the player changes maps.
export function blessings(c,g,art){
  const {player:p,s,time:t,hero}=g,id=s.id,k=visualTier(s.level)
  if(!s.boosts.some(Boolean)&&!(id===7&&p.shield>0))return
  const [col,alt]=colors[id],v={c,art,k,t,col,alt,f:{id}}
  c.save();c.translate(p.x,p.y-39);c.scale(p.dir,1)
  for(let j=0;j<2;j++){
    if(s.boosts[j]<=0||id===3)continue
    const fx=g.visuals.find(f=>f.stat&&f.action===j+3)
    if(!fx)continue
    const age=t-fx.start,open=ease(age*7),burst=unit((fx.duration-age)/.24)
    const r=(hero.width*.39+39)*(1+.25*burst)*(.3+.7*open)
    const bright=.58+.42*burst,h=-r*.91-(id===7?47:id===6?22:8)
    c.save();c.globalAlpha*=bright*burst
    if(burst>0){
      const a=age*3.1
      c.save();c.globalAlpha*=burst
      seal(c,0,30,r*1.46,20+4*k,col,a,k)
      sparks(c,0,-34,r*1.34,col,age,12,1.15)
      if(k>=2&&id!==7)for(const d of [-1,1])cut(c,d*r,31,d*r*.56,-134*open,d*32,5,alt)
      if(k>=4&&id!==7)hoop(c,0,h,r*.55,12,alt,2,-.17)
      if(k>=6)star(c,0,h-58,26,col,t)
      c.restore()
    }
    if(id===0){
      if(!j){
        eye(c,0,h,25+burst*26,col,t)
        for(let i=0;i<3;i++)hoop(c,0,28-i*r*.45,r,14,col,2,.13*sin(t*3+i),t+i,t+i+4)
      }else{
        hoop(c,0,0,r,r*.88,alt,3)
        for(let i=0;i<5;i++){
          const a=t*1.7+i*TAU/5
          prop(v,'peel',r*cos(a),.88*r*sin(a),24+17*burst,a)
        }
      }
    }else if(id===1){
      if(!j)for(let i=0;i<3;i++){
        const a=i*TAU/3+2*t,X=r*cos(a),Y=h+sin(a)*32
        prop(v,'drone',X,Y,42+23*burst)
        cut(c,X,Y+6,0,13,0,5+7*burst,col)
        if(s.hp<g.maxHP){line(c,X-7,Y+20,X+7,Y+20,col,3);line(c,X,Y+13,X,Y+27,col,3)}
      }
      else{
        lattice(c,r,col,t)
        for(let i=0;i<6;i++){
          const a=t+i*PI/3
          prop(v,'plate',cos(a)*r,sin(a)*r,36+burst*13,a+PI/2)
        }
      }
    }else if(id===2){
      if(!j){
        // v37.9 (parked #11, Jerome-directed): the Kuji Double clone is the
        // p2 model itself with a source-atop rgba(22,15,48,0.30) darkening
        // pass at flat 0.70 opacity — NOT the game's violet shade. It
        // mirrors him from the position sample 90ms back, shifted 30px
        // behind that sample's facing (offset shrinks only at the walls),
        // feet on the same ground line. Falls back to the old shade ghost
        // only if the clone canvas has not been built yet.
        const tr=g.playerTrail||[];let sm=null;for(let i=tr.length-1;i>=0;i--){if(tr[i].t<=t-.09){sm=tr[i];break}}
        if(!sm)sm={x:p.x,y:p.y,dir:p.dir}
        const cloneImg=art.clone,cw=hero.width,ch=cloneImg?cw*cloneImg.height/Math.max(1,cloneImg.width):cw
        const cloneX=Math.max(cw/2+36,Math.min((g.zone?.length||4000)-52-cw/2,sm.x-sm.dir*30))
        if(cloneImg){c.save();c.translate((cloneX-p.x)*p.dir,sm.y-p.y+39-ch/2);c.scale(sm.dir*p.dir,1);c.globalAlpha=.70;c.drawImage(cloneImg,-cw/2,-ch/2,cw,ch);c.restore()}
        else ghost(v,-55,-13+sin(t*5)*7,hero.width,.97,0,true)
        prop(v,'dagger',-36,-58,54,-.7)
        hoop(c,-47,-18,44,12,col,3,-.24)
      }else{
        for(const i of [-1,1])bolt(c,-51,28,33,i*8+22,t+i,col,2,false)
        if(p.vx)ghost(v,-31,0,hero.width,.43)
      }
    }else if(id===3){
      if(!j){
        prop(v,'phones',0,h+14,69+41*burst)
        for(const d of [-1,1])equalizer(c,r*d,31,39,t,d>0?alt:col,10)
      }else for(const d of [-1,1])for(let i=1;i<5;i++){
        const radius=8+((i/4+1-t*.86%1)%1)*61
        hoop(c,d*37,0,radius,radius,alt,2,d<0?PI:0,-.74,.74)
      }
    }else if(id===4){
      if(!j){
        wings(v,0,-39,61+76*burst)
        hoop(c,0,h,41,9,col,2);cloud(c,0,39,r,alt,t)
        if(burst)prop(v,'feather',-r+29,age*86-96,32,t*2)
      }else{
        hoop(c,0,27,r,r*1.16,'#80bcff',3,0,PI,TAU)
        disc(c,0,h,18,col);disc(c,6,h-6,16,'#675fb6')
        hoop(c,0,3,r,14,col,2)
      }
    }else if(id===5){
      if(!j){
        prop(v,'clover',0,h,42+31*burst)
        for(let i=0;i<4;i++){
          const a=t*2+i*PI/2,X=r*cos(a),Y=sin(a)*r*.79
          if(i<2)prop(v,i?'rose':'toxic',X,Y,30)
          if(i===2)bolt(c,X-5,Y-18,X+5,Y+16,t,'#bf68ff',2,false)
          if(i===3)cut(c,X,Y+14,X,Y-26,18,12,'#ff7023')
        }
      }else{
        for(let i=-2;i<=2;i++)hoop(c,0,24,r*(.33+.28*max(0,Math.abs(i))),r*1.12,col,2,i*.23,PI,TAU)
        for(const d of [-1,1])hoop(c,0,-7,r,21,col,4,d*.33,t,t+5.6)
        prop(v,'rose',0,h,49)
      }
    }else if(id===6){
      if(!j){
        prop(v,'tuna',0,h,86+45*burst,-.18)
        for(const d of [-1,1]){
          prop(v,'fist',r*d,-6,56+31*burst,d*.41,-d)
          prop(v,d===1?'maki':'nigiri',r*d,-59+sin(t*8)*13,36,t)
        }
      }else{
        for(let i=0;i<3;i++)hoop(c,0,21-i*11,r+i*5,22,i%2?alt:col,5,.11*i,t*6+i,t*6+i+4)
        sparks(c,0,20,r,alt,t,15,1.3)
      }
    }else if(id===7){
      if(!j){
        katana(v,0,h+33,-PI/2,81+42*burst)
        for(const d of [-1,1])cut(c,-r*d,21,r*d,-102,123,11,col)
      }else{
        const breath=sin(3*t)
        hoop(c,0,28,r+7*breath,13,col,2)
        for(const d of [-1,1])cut(c,-r*d,12,r*d,-67+breath*21,41,6,alt)
        star(c,0,h,11+5*breath,alt)
      }
    }else{
      if(!j)eye(c,0,h,33+burst*26,alt,t)
      for(let i=0;i<3;i++){
        const a=t*(j?7:1.74)+i*TAU/3
        prop(v,'shard',r*cos(a),r*sin(a)*.57,31+burst*14,a)
        hoop(c,0,0,r,r*.57,j?alt:col,2,0,a-(j?1.73:.71),a)
      }
      if(j)for(let i=0;i<4;i++)cut(c,-r*1.5,-27+i*14,32,-29+i*14,0,3,col)
    }
    if(p.flash>1&&(!j&&id===7||j&&[0,1,4,5,6].includes(id))){
      const X=(p.hurtDir||1)*p.dir*r*.72
      sparks(c,X,0,46,alt,t*2,12)
      hoop(c,X,0,(1.26-p.flash)*133,29,col,3)
    }
    c.restore()
  }
  c.restore()
}
export function movement(v){
  const {c,t,f,k,col,alt,progress,g}=v
  const path=f.path,id=f.id
  const [lastX,lastY]=path.at(-1)
  const X=(lastX-f.x)*f.dir,Y=lastY-f.y
  const blink=id===4||id===5
  const width=[126,120,68,89,132,122,151,151,70][id]
  c.save()
  // Sample the recorded world-space path. An early wall or landing clips
  // both the displacement and its wake. Teleports have two endpoints.
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i],prev=path[i-1]
    const a=(x-f.x)*f.dir,b=y-f.y
    line(c,(prev[0]-f.x)*f.dir,prev[1]-f.y,a,b,col,3)
    if(!blink&&i%3===1)ghost(v,a,b,width,.12+.29*i/path.length,0,id===2)
    if(k>=2&&i%2===0)star(c,a,b-28+sin(i)*19,8,alt,t+i)
    if(k>=4&&i%3===0)prop(v,['banana','smoke','dagger','disc','feather','rose','maki','katana','shard'][id],a,b+16,24,i)
  }
  if(k>=1)cut(c,0,16,X,Y+12,-21,4,alt)
  if(k>=3)cut(c,0,-21,X,Y-31,-38,4,col)
  if(k>=5)hoop(c,0,21,58,19,col,2)
  if(k>=6)sparks(c,X,Y,48,alt,t,10)
  if(blink){
    for(let i=1;i<5;i++)ghost(v,X*i/5,Y*i/5,width,.17*(1-progress),-.05)
    for(const [x,y] of [[0,0],[X,Y]]){
      seal(c,x,y,33,68,col,t*5,k)
      prop(v,id===4?'pillow':'rose',x,y+27,71)
      if(id===5)bolt(c,x-25,y+19,x+11,y-69,t,'#bb50ff',3)
      else prop(v,'feather',x-10,y-65,32,t)
    }
  }else if(id===0){
    bow(v,39,0,0,1-progress)
    prop(v,'peel',0,24,59)
  }else if(id===1){
    prop(v,'pad',0,25,93)
    prop(v,'blast',0,-21,177*ease(progress*6),0,1,1,1-progress)
    prop(v,'smoke',X*.52,Y*.52,105)
  }else if(id===2){
    for(const d of [-1,1])cut(c,0,34,d*66,-35,45*d,11,col)
  }else if(id===3){
    for(const d of [-1,1])prop(v,'speaker',d*43,12,65,-.26*d)
    for(let i=0;i<3;i++)hoop(c,X*i/3,Y*i/3,35+16*i,13,alt,3,.28)
  }else if(id===6){
    crest(v,X+18,Y+26,91,alt)
    prop(v,'fist',X+69,Y,69)
  }else if(id===7){
    katana(v,X,Y,.12,101)
    cut(c,0,-24,X+85,Y,-5,8,col)
    cut(c,0,19,X+85,Y,4,6,alt)
  }else{
    for(let i=0;i<4;i++)prop(v,'shard',X*i/4,Y*i/4-25,28,t*8+i)
    seal(c,X,Y+21,68,12,col,t*3,k)
  }
  c.restore()
}

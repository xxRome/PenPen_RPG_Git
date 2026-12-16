import {PI,TAU,sin,cos,min,max,abs,unit,ease,prop,glow,disc,cut,star,sparks,hoop,seal,line,equalizer,ribbon,cloud,crest,light,fill} from './fx-paint.js'
import {flightAt} from '../combat/skill-effects.js'

// A transparent curved pressure front with a white leading edge. The
// pulse envelope expands from a cone, leaving clear air between fronts.
function front(v,u,i){
  const {c,r,k,col,alt,points}=v
  if(u<=0)return
  const tail=unit((v.f.delay+.18+i*v.f.tick-v.t)/.18)
  if(tail<=0)return
  const q=unit(u),x=q*r*(i?.96:.77),h=q*max(107+34*i,...points.map(p=>abs(p[1])+36))
  c.save();c.globalAlpha*=tail*(u>1?.77+.22*sin(v.t*38+i):1)
  const edge=i?alt:col
  glow(c,x-h*.22,0,h*.95,edge,.37)
  c.beginPath()
  c.moveTo(x-h*.55,-h);c.bezierCurveTo(x+h*.2,-h*.6,x+h*.2,h*.6,x-h*.55,h)
  c.quadraticCurveTo(x+h*.19,0,x-h*.55,-h)
  fill(c,edge+'73');light(c,edge,5+5*i)
  if(k>=2)hoop(c,x-h*.38,0,h*.39,h,i?col:alt,1.8)
  if(k>=3)for(let j=-2;j<=2;j++)cut(c,x-h*.79,j*h*.28,x-h*.04*j*j,j*h*.23,-3*j,3,edge)
  if(k>=5)hoop(c,x-h*.48,0,h*.38,h,'#f2ffff',1.2,0,-1.4,1.4)
  c.restore()
}
function speaker(v,x,y,h,a=0){
  const {c,t,k,col,alt}=v
  prop(v,'speaker',x,y,h,a,1+.085*sin(t*59),1)
  if(k>=1)hoop(c,x,y+h*.18,h*.29,h*.27,col,2)
  if(k>=2)disc(c,x,y+h*.18,9+sin(t*45)*3,alt)
  if(k>=3)equalizer(c,x,y-h*.49,h*.36,t,alt,9)
  if(k>=4)hoop(c,x,y+h*.13,h*.51,h*.5,alt,2,0,t*10,t*10+4)
  if(k>=5)prop(v,'phones',x,y-h*.31,h*.92,-.1,1,1,.7)
  if(k>=6)equalizer(c,x,y+h*.44,h*.58,t,col,17)
}
export function music(v){
  const {c,slot,f,k,t,n,x,y,r,col,alt,pulse,wind,points}=v
  if(slot===6){speaker(v,48,-7,57);return}
  if(slot===0){
    for(let i=0;i<2;i++){
      speaker(v,42+i*12,16-i*69,68,i?.12:-.1)
      // Only two wave fronts. Extra trained lines resonate inside them.
      front(v,(t-i*f.tick)/f.delay,i)
    }
    if(n>=1&&t<f.delay+.20)for(let i=0;i<4;i++){
      const q=.21+.145*i
      hoop(c,r*q,0,18+12*q,38+77*q,i%2?col:alt,1.7+pulse,0,-1.22,1.22)
    }
    return
  }
  if(slot===1){
    prop(v,'mic',51,-4,81,-.12)
    const X=x*wind,Y=y*wind
    line(c,42,-10,X,Y,col,4+pulse*4)
    ribbon(c,44,-11,X,Y,t*43,alt,2,15+21*pulse,3)
    for(let i=0;i<5;i++){
      const a=(t*2+i/5)%1
      hoop(c,44+(X-44)*a,-10+a*(Y+10),11,33+19*sin(PI*a),i%2?col:alt,2)
    }
    if(n===f.lines-1)cut(c,46,-10,x,y,0,14,'#fff1fe')
    return
  }
  const dj=slot===5
  if(dj){
    if(k>=6){
      hoop(c,0,-119,258,154,col,3)
      for(const d of [-1,1])hoop(c,d*67,-174,24,19,alt,4,0,PI,TAU)
      hoop(c,0,-134,31,13,'#ffec75',4)
    }
    if(k>=5)for(const d of [-1,1])speaker(v,d*244,-123+sin(t*5)*39,101,.29*d)
    for(const d of [-1,1]){
      speaker(v,106*d,-51,171,-.13*d)
      for(let i=0;i<3;i++){
        const X=d*r*(.47+.39*cos(t*4+i))
        c.beginPath();c.moveTo(79*d,2);c.lineTo(X-84,-381);c.lineTo(X+84,-381)
        fill(c,['#62f9ff3e','#ff4edc4a','#fff4604d'][i])
      }
    }
    c.save();c.translate(0,18);c.scale(1,.21);prop(v,'disc',0,0,181,t*3);c.restore()
    equalizer(c,0,-119,171,t,col,28)
    hoop(c,0,18,r*wind,302,alt,6,0,PI,TAU)
  }else{
    prop(v,'disc',44,-12,102,-t*6)
    c.save();c.translate(0,23);c.scale(1,.21)
    prop(v,'disc',0,0,r*wind*2,t*6,1,1,.81);c.restore()
  }
  for(let i=0;i<4;i++){
    const u=((t*1.63+i*.25)%1)*wind
    hoop(c,0,26,r*u,r*.17*u,['#ff67eb','#89edff','#ffe488','#a391ff'][i],3+pulse*2)
  }
  if(k>=2)for(let j=-5;j<=5;j++){
    const X=r*wind*j*.17,Y=2-abs(sin(10*t+j*4))*99
    disc(c,X,Y,13,j%2?col:alt,8,j+t*4)
    disc(c,X-3,Y-4,4,'#fff',1.8)
  }
  for(const [X,Y] of points)if(Y< -69)equalizer(c,X,Y+15,32,t,alt,8)
}

export function wings(v,x,y,size){
  for(const d of [-1,1])prop(v,'wing',x+d*size*.61,y,size,-d*(.25+.21*sin(v.t*6)),-d)
}
function moon(v,x,y,r){
  const {c,col}=v
  glow(c,x,y,r*2,col)
  c.beginPath();c.moveTo(x+r*.7,y-r*.8)
  c.bezierCurveTo(x-r*1.55,y-r*.4,x+r*.36,y+r*1.33,x+r*.97,y+.14*r)
  c.bezierCurveTo(x+.29*r,y+2*r,x-2.43*r,y-r,x+r*.7,y-r*.8)
  fill(c,'#ffefbb');light(c,col,2)
}
export function celestial(v){
  const {c,f,k,slot,t,r,x,y,wind,col,alt,n,pulse,points}=v
  if(k>=1)hoop(c,0,-62,35,8,col,2)
  if(k>=2)prop(v,'feather',-32,-53,42,sin(t*6))
  if(k>=3)seal(c,0,32,95,19,col,t*2,k-2)
  if(k>=4||slot===5)wings(v,0,-41,slot===5?138:67)
  if(k>=5)moon(v,-62,-105,19)
  if(k>=6)sparks(c,0,-57,104,col,t,14)
  if(slot===6){prop(v,'pillow',46,-2,52,t*4);return}
  prop(v,'book',37,16,83)
  star(c,39,-44,37,col,t*.61)
  if(slot===0){
    for(let j=0;j<2;j++){
      const a=unit((t-j*f.tick)/f.delay),X=a*(r-52)
      if(!a)continue
      crest(v,X,31,96+26*j,alt,true)
      for(let i=0;i<3;i++)prop(v,'pillow',X-i*51,-38+37*sin(t*10+i),57,t*3+i)
    }
    cloud(c,r*.49,37,r*.5,alt,t)
  }else if(slot===1){
    moon(v,51,-52,28)
    cut(c,36,0,x*wind,(y-194)*wind,-73,5,col)
    seal(c,x,y+33,87,19,col,t,k)
    const p=flightAt(f,[x,y],t)
    if(p.visible){star(c,p.x,p.y,58,col,t*4);cut(c,x,p.y-106,x,p.y,0,19,col)}
    if(n>=0){
      for(let i=-1;i<=1;i++)cut(c,x+i*34,y-277,x+i*11,y,0,9+pulse*7,col)
      if(n===f.lines-1&&f.leeched)ribbon(c,x,y,0,0,t*8,'#99ff54',4,30,1)
    }
  }else if(slot===2){
    // Two portals, one object each, irrespective of mob or line count.
    for(let j=0;j<2;j++){
      const X=(j?1:-1)*r*.42
      const a=unit((t-j*f.tick)/f.delay),bounce=max(0,t-f.delay-j*f.tick)
      seal(c,X,-234,114,22,col,t*4,k)
      if(t<j*f.tick)continue
      const Y=-271+232*a*a-26*abs(sin(bounce*18))*max(0,1-bounce*4)
      cut(c,X,-251,X,Y,0,16,col)
      prop(v,j?'sofa':'bed',X,Y,min(294,r*.59),(.25-.25*a)*(j?-1:1),1,1-.15*sin(bounce*23)*max(0,1-bounce*3))
      if(a===1)cloud(c,X,44,r*.33,alt,t)
    }
    if(n>=0)hoop(c,0,30,r,46,col,4+3*pulse)
  }else{
    cut(c,29,-28,0,-262*wind,94,12,col)
    c.save();c.translate(0,-236);c.scale(1,.23)
    for(let i=0;i<6;i+=v.dense?2:1){
      const a=i*TAU/6+t*2
      c.beginPath()
      for(let j=0;j<35;j++){
        const u=j/35
        c.lineTo(r*u*cos(a+u*6),r*u*sin(a+u*6))
      }
      light(c,i%2?alt:col,14)
      sparks(c,0,0,r*.53,i%2?alt:col,t+i,v.dense?4:17,1.8)
    }
    glow(c,0,0,245,col);c.restore()
    cloud(c,0,30,r*.94,alt,t)
    if(n>=0)for(const [X,Y] of points){
      cut(c,X,-237,X,Y,0,21+9*pulse,col)
      if(!v.dense)star(c,X,Y-68+40*pulse,33,col,t)
      if(!v.dense)hoop(c,X,Y+32,73,13,col,3)
    }
  }
  if(slot===0||slot===2)for(const [X,Y] of points)if(Y< -51)cut(c,0,0,X*wind,Y*wind,-82,8,col)
}

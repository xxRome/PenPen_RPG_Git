import {flightAt,jetAt} from '../combat/skill-effects.js'
import {sin,cos,PI,TAU,abs,max,min,unit,ease,cut,disc,star,sparks,hoop,prop,line,ribbon,glow,seal} from './fx-paint.js'

export function bow(v,x,y,angle,draw){
  const {c,k,t,col,alt}=v
  c.save();c.translate(x,y);c.rotate(angle)
  const h=45+4*k
  if(k>=3)seal(c,-5,0,16,h*.91,alt,t*4,k-2)
  if(k>=5)for(const d of [-1,1])cut(c,8,0,-13,d*h*1.25,d*49,6,alt)
  if(k>=1)prop(v,'bow',0,0,h*2.2)
  else cut(c,-11,-h,-11,h,-48,6,col)
  const back=-12-34*draw
  line(c,-h*.16,-h*.87,back,0,k?alt:col,1.2)
  line(c,back,0,-h*.16,h*.87,k?alt:col,1.2)
  if(k>=2)star(c,6,0,11,col,t*6)
  if(k>=4)prop(v,'leaves',-3,-h*.76,25,-.4)
  if(k>=6)prop(v,'wing',-25,-h,64,.6)
  if(draw>.05)prop(v,'banana',back+15,0,32,.7)
  c.restore()
}
function launch(v){
  const {c,f,points,t,k,col,alt,slot,r}=v
  const kind=f.projectile
  const group=points.length?points:[[r,0]]
  // A missile can only be visible within a bounded interval before a
  // scheduled strike. Never scan the full line count at extreme levels.
  const first=max(0,Math.ceil((t-f.delay)/f.tick)),last=min(f.lines-1,Math.floor(t/f.tick))
  for(let j=0;j<group.length;j++){
    const p=group[j]
    if(p[2]?.hp<=0)continue
    // Area bombardments group successive impacts into a single salvo.
    const step=kind==='stream'?1:slot===5?3:slot===2||group.length>7?2:1
    for(let l=first+(step-first%step)%step;l<=last;l+=step){
      if(kind==='airlift'&&l>3)continue
      const a=flightAt(f,p,t,j,l)
      if(!a.visible)continue
      const {x,y,angle,u}=a
      c.save();c.translate(x,y);c.rotate(angle)
      const tail=min(121,58+130*u)
      if(f.id===0){
        if(kind==='rain'){
          for(let i=-2;i<=2;i++)cut(c,-tail*1.66,sin(i+t*27)*28,0,i*8,i*15,16,i%2?'#ff6214':col)
        }else cut(c,-tail,0,0,0,7*sin(t*16),6+k*.7,alt)
        if(k>=2)cut(c,-tail*.8,-8,0,0,-13,3,col)
        if(k>=5&&!v.dense)sparks(c,-29,0,21,alt,t,5,1.7)
        prop(v,'banana',0,0,kind==='rain'?75:kind==='stream'?29:39,.82)
      }else if(f.id===1){
        const heavy=kind==='salvo'||kind==='airlift'
        if(heavy){
          for(let i=1;i<=(group.length>9?2:5);i++)prop(v,'smoke',-23-i*17,i*i*.46,23+i*6,t*i,1,1,.79-i*.12)
          cut(c,-103,0,-18,0,3,12,alt)
        }else{
          cut(c,-tail,0,0,0,0,kind==='pit'?12:4,col)
          if(kind==='pit')hoop(c,-42,0,8,28,'#efedbc',2)
        }
        prop(v,heavy?kind==='airlift'?'bomb':'rocket':'pit',0,0,heavy?55:kind==='pit'?40:20,heavy?0:.65)
      }else{
        cut(c,-tail,0,0,0,0,13,col);star(c,0,0,39,col,t*6)
      }
      c.restore()
    }
  }
}
export function archery(v){
  const {c,f,k,t,col,alt,slot,r,wind,n,pulse,progress,x,y}=v
  const held=slot===1
  if(slot===6){bow(v,49,0,0,(1-progress)**5);return}
  if(held&&(f.released||t>=.36)){launch(v);return}
  if(!held||t<.36){
    bow(v,49,0,slot===2||slot===5?-1.39*ease(t*6):0,held?pulse*.68:1-wind)
  }
  if(slot===0){
    for(let i=-1;i<=1;i++)cut(c,38,0,r*wind,i*76*wind,i*92,3,alt)
    if(k>=3)hoop(c,73,0,21,77,col,3)
  }else if(held){
    seal(c,62,0,18,60,alt,t*9,k)
    for(let i=0;i<2+(k>=4);i++)
      ribbon(c,57,0,x*wind,y*wind,t*28+PI*i,i===1?col:alt,3+i,28+3*k,1)
    if(k>=2)for(let i=1;i<5;i++){
      const u=(i/5+t*2)%1
      hoop(c,x*u,y*u,9,17+u*33,alt,1.6,0,t*16,t*16+4.6)
    }
  }else{
    const meteor=slot===5
    seal(c,0,32,min(135,r*.3),28,col,t*3,k)
    if(t<.45)cut(c,46,8,44,-325*ease(t*5),-36,12,alt)
    if(meteor)seal(c,0,-189,155,56,col,t*2,k)
    for(let i=-6;i<=6;i++){
      const u=(t*1.9+.62*i+10)%1
      const X=r*i/6,Y=-342+u*u*362
      if(t<.12)continue
      cut(c,X+(meteor?65:0),Y-126,X,Y,0,meteor?7:3,i%2?col:alt)
      prop(v,'banana',X,Y,meteor?39:29,2.25,1,1,.92)
      if(meteor)cut(c,X+45,Y-104,X,Y,14,15,'#ff7034')
      if(k>=4)star(c,X,Y-30,10,col,t+i)
    }
    if(n>=0)hoop(c,0,32,r,46,meteor?'#ff8224':alt,3+pulse*3)
  }
  launch(v)
}
function rig(v,model,length,angle,recoil){
  const {c,t,k,col,alt}=v
  c.save();c.translate(28,0);c.rotate(angle-recoil*.095)
  const x=length*.34-recoil*11,tip=x+length*.49
  if(k>=1)hoop(c,20,-2,42,42,col,1.7,0,t*7,t*7+4.2)
  if(k>=3){
    prop(v,'plate',x,-7,36)
    for(let i=0;i<4;i++)disc(c,x+7*i,16,2,col)
  }
  if(k>=4)prop(v,'radar',x,-55,49,0,1,1,.84)
  if(k>=5)prop(v,'plate',-12,9,43,0,1,1,.87)
  prop(v,model,x,0,length)
  if(k>=2)prop(v,'avocado',x-length*.17,-3,14)
  if(k>=6)for(const d of [-1,1])cut(c,x,d*19,tip,d*8,-d*13,3,col)
  if(recoil>.01){
    glow(c,tip,-7,45,alt,recoil)
    prop(v,'flash',tip+21,-7,60+recoil*39,0,1,1,recoil)
    prop(v,'smoke',tip+10,-27,70,0,1,1,recoil*.45)
  }
  if(model!=='rack')disc(c,x-58*t,-32-51*sin(PI*min(1,t*3)),6,'#ffc92e',2.6,t*28)
  c.restore()
}
export function orchard(v){
  const {c,k,t,f,col,alt,slot,wind,progress,x,y,n,pulse,points,r}=v
  if(slot===6){rig(v,'pistol',67,0,(1-progress)**4);return}
  if(slot===5){
    prop(v,'radar',46,-14,87,-.21)
    for(let j=0;j<3;j++){
      const [X,Y]=jetAt(t*.72/f.delay-j*.13)
      const h=j?95:171
      cut(c,X-h*1.44,Y-21*j,X-26,Y-21*j,18,7,alt)
      prop(v,'jet',X,Y-21*j,h,-.07)
    }
    if(t<.85)for(const [X,Y] of points)hoop(c,X,Y+29,53,14,col,2,0,t*7,t*7+5.4)
    if(n>=0)hoop(c,0,37,r,35,alt,3)
  }else if(slot===2){
    c.save();c.translate(-83,3);rig(v,'rack',124,-.15*wind,(1-wind)*wind*3);c.restore()
    for(const [X,Y] of points)hoop(c,X,Y+27,30+25*(1-wind),9,col,1.6)
    hoop(c,0,34,r*wind,38,col,1.7)
  }else{
    const focus=slot===1
    const a=focus?Math.atan2(y,x):0
    rig(v,focus?'scope':'scatter',focus?178:123,a,max(0,1-t/.14))
    if(focus){
      line(c,37,0,x*wind,y*wind,col,1.3)
      for(let d=0;d<4;d++){
        const a=d*PI/2+t*2
        hoop(c,x,y,48+27*(1-wind),48+27*(1-wind),col,2,0,a,a+1.14)
        line(c,x+cos(a)*39,y+sin(a)*39,x+cos(a)*57,y+sin(a)*57,alt,2)
      }
      if(n>=0)hoop(c,x,y,48+14*pulse,45+14*pulse,alt,3)
    }else if(t<.19){
      for(let d=-1;d<=1;d+=2)cut(c,75,0,r*wind,95*d*wind,d*25,3,col)
    }
  }
  launch(v)
}

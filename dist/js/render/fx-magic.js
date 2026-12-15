import {PI,TAU,sin,cos,max,min,unit,ease,prop,glow,disc,cut,star,sparks,hoop,seal,line,bolt,ribbon} from './fx-paint.js'

function garden(v,scale,poison){
  const {c,t,k,r,points}=v,col=poison?'#82f738':'#ff2687'
  for(const d of [-1,1]){
    const X=r*d*scale
    ribbon(c,21,2,X,12,7*t,col,8,49,2)
    ribbon(c,16,4,X,13,-8*t,'#ff4596',3,58,2)
    for(let i=0;i<6;i++){
      const x=X*(i+.5)/6,y=-25-29*sin(t*3+i)
      if(!v.dense)glow(c,x,y,104,col,.42)
      if(poison){
        prop(v,'smoke',x,y,100,.1,1,1,.3)
        disc(c,x,y-28,4+2*sin(t*8+i),col)
      }
      prop(v,poison?'toxic':'rose',x,y,47+21*cos(i),sin(t*3+i)*.21)
      if(k>=3)cut(c,x,33,x+12*d,-39,17,8,col)
    }
  }
  for(const [x,y] of points){
    cut(c,21,13,x*scale,y*scale,44,col==='#82f738'?6:3,col)
    if(scale===1&&!v.dense)hoop(c,x,y,44,18,'#ff60ac',2,.3)
  }
}
export function sorcery(v){
  const {c,t,slot,f,k,wind,points,col,n,pulse,x,y,r,progress}=v
  const flower=slot===0?'#ad46ff':slot===2?'#85ff32':col
  prop(v,'wand',39,-14,83,-.18)
  prop(v,slot===2?'toxic':'rose',65,-34,29)
  if(k>=1)hoop(c,56,-22,23,29,flower,2)
  if(k>=2)seal(c,55,-22,27,39,flower,t*4,k-1)
  if(k>=3)ribbon(c,-49,12,63,-24,t*9,col,3,38,1)
  if(k>=4)prop(v,'rose',-35,-37,41,t)
  if(k>=5)for(let i=0;i<5;i++)prop(v,'rose',57+cos(t*5+i*1.256)*36,-17+sin(t*5+i*1.256)*36,17)
  if(k>=6)seal(c,8,33,83,15,col,t*2,4)
  if(slot===6){cut(c,0,20,70,-23,30,7,'#ff8c17');return}
  if(slot===0){
    let X=58,Y=-24
    // Chain only along the live cast list, without a second target search.
    const path=points.length?points:[[r,0]]
    for(let i=0;i<path.length;i++){
      const [tx,ty,m]=path[i]
      if(m?.hp<=0)continue
      const u=unit(wind*path.length-i)
      if(!u)break
      bolt(c,X,Y,X+(tx-X)*u,Y+(ty-Y)*u,t+i,flower,4+2*pulse)
      if(k>=3)bolt(c,X,Y+8,X+(tx-X)*u,Y+(ty-Y)*u,-t+i,'#f39dff',1,false)
      X=tx;Y=ty
    }
  }else if(slot===1){
    for(let i=0;i<2;i++){
      ribbon(c,55,-22,x*wind,y*wind,t*21+i*PI,i?col:'#ff7117',8,44,1.65)
      ribbon(c,55,-22,x*wind,y*wind,t*21+i*PI+.2,'#ffdc36',2,46,1.65)
    }
    if(n>=0){
      glow(c,x,y,77,'#ff3f0b')
      for(let i=0;i<4;i++){
        const a=t*18+i*PI/2
        cut(c,x+cos(a)*35,y+31,x+sin(a)*31,y-96,51*cos(a),13,'#ff6b11')
      }
      if(n===f.lines-1)prop(v,'rose',x,y-27,62+pulse*25,t)
    }
  }else if(slot===2){
    garden(v,wind,true)
    prop(v,'toxic',0,-77,127*wind,t*.8)
  }else{
    const phase=max(0,n)/max(1,f.lines-1)
    garden(v,wind,phase<.35)
    prop(v,'rose',0,-118,217*wind,t*.76)
    for(let j=-5;j<=5;j++){
      const X=j*r*.19
      if(phase>=.33&&phase<.64||phase>=.88){
        cut(c,X,33,X+21,-207+66*sin(t*22+j),64,39,'#ff450e')
        cut(c,X+12,34,X,-117,-32,16,'#ffb61e')
      }
      if(phase>=.64)bolt(c,X+39,-337,X,24,t+j,'#b64aff',4,!v.dense)
    }
    if(phase>=.88)hoop(c,0,14,r,108,col,9)
  }
}
export function singularity(c,x,y,r,t,k){
  glow(c,x,y,r*2.2,'#cb31ff')
  disc(c,x,y,r,'#150624')
  hoop(c,x,y,r,r,'#db48ff',4)
  for(let i=0;i<3;i++){
    const a=t*6+i*TAU/3
    hoop(c,x,y,r*(1.87+i*.17),r*.41,'#fc54ff',4,-.31,a,a+4.7)
  }
  if(k>=3)hoop(c,x,y,r*1.09,r*1.09,'#bc76ff',2,0,t*8,t*8+4.6)
  if(k>=5)sparks(c,x,y,1.5*r,'#e77cff',t,16,1.5)
}
export function psychic(v){
  const {c,t,k,f,r,slot,x,y,wind,points,n,pulse,col,alt,progress}=v
  prop(v,'core',36,-24+sin(t*7)*5,47+3*k,t*.4)
  if(k>=1)hoop(c,38,-20,23,43,col,2)
  if(k>=2)for(let i=0;i<3;i++)prop(v,'shard',38+39*cos(t*5+i*2.1),-21+38*sin(t*5+i*2.1),21,t+i)
  if(k>=3)seal(c,42,-19,27,53,col,t*3,k)
  if(k>=4)line(c,33,-13,55,-53,alt,2)
  if(k>=5)hoop(c,18,26,83,15,alt,2,-.15)
  if(k>=6)singularity(c,-41,-59,24,t,k)
  if(slot===6){
    prop(v,'rock',23,-64-18*sin(progress*PI),26,t*4,1,1,1-progress)
  }else if(slot===0){
    cut(c,30,0,r*wind,32,31,15,col)
    prop(v,'hand',53+wind*58,-41,164,-.43+wind*.4,1-.26*wind,1)
    for(const [X,Y] of points){
      const h=n<0?sin(PI*wind)*83:28*pulse
      cut(c,37,-18,X*wind,(Y-h)*wind,-53,7,alt)
      hoop(c,X,Y-h,55,13,alt,3,-.13)
      for(let i=-1;i<=1;i++)prop(v,'rock',X+i*34,Y+18-h,22,t*4+i)
    }
  }else if(slot===1){
    const crush=n===f.lines-1
    for(let i=-1;i<=1;i++)cut(c,38,-14+i*27,x*wind,y*wind,24*i,5,col)
    const s=crush?1-ease(pulse):1
    singularity(c,x,y,48*s+5,t,k)
    for(let i=0;i<7;i++){
      const a=t*10+i*TAU/7,d=(72+24*sin(a*2))*s
      const X=x*wind+d*cos(a),Y=y*wind+d*sin(a)
      prop(v,i%2?'rock':'girder',X,Y,39,2*a)
      cut(c,X,Y,x,y,d*.41,3,alt)
    }
    if(crush)star(c,x,y,101,alt,t)
  }else{
    const great=slot===5
    const fall=ease((progress-.72)*4)
    const height=great?-174:-83
    cut(c,0,0,0,height*wind,87,11,alt)
    singularity(c,0,height,(great?125:52)*wind*(1-.93*fall),t,k)
    hoop(c,0,32,r*wind,46+28*pulse,col,4)
    for(let i=-5;i<=5;i++){
      const a=t*2+.57*i
      const X=r*i*.179*(1-(great?fall:0))
      const u=unit((t+i*.01)/f.delay)
      const Y=great?height+(110*cos(a))*(1-fall)+154*(1-wind):
        23-185*sin(PI*u)-99*pulse*(1-fall)
      cut(c,X,33,X,Y,8,9,alt)
      if(!v.dense)hoop(c,X,Y,63,12,col,2,.11)
      const train=great&&i===3
      prop(v,train?'train':i%2?'rock':'girder',X,Y,train?252:83,.55*sin(a)+(train?0:t*3),1,1,1-fall*.91)
    }
    for(const [X,Y] of points)if(!v.dense||Y< -52)cut(c,0,height*wind,X*wind,Y*wind,38,5,col)
    if(great&&fall>0)hoop(c,0,height,r*(1-fall),178*(1-fall),alt,6)
  }
}

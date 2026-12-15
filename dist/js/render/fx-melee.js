import {PI,TAU,sin,cos,abs,min,max,unit,ease,prop,glow,disc,cut,star,sparks,hoop,ghost,crest,seal,line} from './fx-paint.js'

function dagger(v,x,y,a,reach){
  const {c,k,col,alt}=v
  c.save();c.translate(x,y);c.rotate(a)
  if(k>=1)cut(c,0,0,reach,0,-6,6,col)
  prop(v,'dagger',reach*.4,0,reach)
  if(k>=2)star(c,reach*.28,0,8,alt)
  if(k>=3)cut(c,reach*.2,4,reach,0,11,3,alt)
  if(k>=4)cut(c,-46,3,reach*.2,0,-11,6,col)
  if(k>=5)prop(v,'dagger',reach*.35,12,reach*.93,.1,1,1,.41)
  if(k>=6)star(c,reach*.85,0,10,'#ffffff')
  c.restore()
}
function shadow(v,x,y,a,alpha){
  ghost(v,x,y,94,alpha,a,true)
  cut(v.c,x-105,y+17,x+25,y-11,14,9,v.col)
  dagger(v,x+20,y+8,a-.17,58)
}
export function assassin(v){
  const {c,k,f,t,slot,r,col,alt,progress,wind,n,pulse,x,y,points}=v
  const d=(slot===6?f.reverse:n%2===0)?1:-1
  const w=slot===6?ease(progress*3):wind
  const swing=d*(1.2-w*2.5+pulse*.3)
  if(slot===6){
    // Keep the third-strike shadow unarmed so only one banana is visible.
    if(f.echo||f.combo===2){
      ghost(v,-36+32*progress,-23,94,.7,.14,true)
      if(progress>.23)cut(c,-25,0,r*.92,0,76*d,6,col)
    }
    const arc=-85*d*(1-progress)
    cut(c,12,22*d,r,-15*d,arc,12,col)
    cut(c,16,32*d,r,-15*d,arc+16*d,7,alt)
    if(k>=2)cut(c,35,20*d,r*.8,-11*d,-108*d,3,alt)
    const bx=17+42*cos(swing),by=9+42*sin(swing)
    if(k>=3)glow(c,bx,by,43,col,.4)
    prop(v,'banana',bx,by,76,swing+.8)
    if(k>=5)star(c,bx+20,by-9,10,alt)
    return
  }
  dagger(v,17,9,swing,69)
  if(k)dagger(v,10,-10,-swing,57)
  if(f.echo){
    shadow(v,-36+32*progress,-23,.14,.7)
    if(progress>.23)cut(c,-25,0,slot===1?x:r*.92,slot===1?y:0,76*d,6,col)
  }
  if(slot===1){
    const a=abs(n)%3-1
    for(let i=-1;i<=1;i++){
      const X=x*wind,Y=y*wind
      cut(c,31,i*36,X,Y,i*52,6+(i===a?7:0),i===a?alt:col)
      if(k>=3)dagger(v,37,i*25,Math.atan2(Y-i*25,X),67+pulse*27)
    }
    seal(c,x,y,50,50,alt,t*3,k)
    if(n===f.lines-1)for(const i of [-1,1])cut(c,6,i*57,x,y-i*22,-i*30,15,alt)
  }else if(slot===0){
    for(const i of [-1,1]){
      cut(c,7,i*56,r*w,-i*77*w,45*i*d,17,i===d?col:alt)
      if(k>=3)cut(c,0,i*60,r*w,-i*63*w,69*i*d,5,col)
    }
    if(k>=4)shadow(v,r*wind*.45,-37,-.13,.48)
  }else{
    if(slot===5){
      const radius=(111+46*wind)*(1-.77*ease((progress-.88)*9))
      glow(c,0,-150,radius*1.72,alt)
      disc(c,0,-150,radius,'#140622')
      hoop(c,0,-150,radius,radius,alt,5)
      sparks(c,0,-150,1.4*radius,alt,t,31)
      for(let j=0;j<3;j++)hoop(c,0,-121,r*.57,59,col,3,.17*j-.22,t*8+j,t*8+j+4)
    }
    for(const i of [-1,1]){
      const X=i*r*w
      const u=(t*2+(i+1)*.25)%1
      cut(c,0,38*i,X,-50*i,145*d,17,col)
      cut(c,0,-49*i,X,33*i,-65*d,7,alt)
      shadow(v,X*u,-22-80*sin(u*PI),.13*d,.78)
      if(slot===2)for(let j=0;j<4;j++){
        const h=(t*1.5+j*.25)%1
        disc(c,X*h,-124*sin(h*PI),3+abs(sin(t*17+j))*5,'#ffcb46',5,.45)
      }
    }
    for(const [X,Y] of points)if(abs(Y)>70)cut(c,0,-25,X*w,Y*w,d*60,10,alt)
    if(slot===5&&n===f.lines-1)for(const i of [-1,1])cut(c,-r,157*i,r,-157*i,0,26,alt)
  }
}

export function katana(v,x,y,angle,length,amount=1){
  const {c,t,k,col,alt}=v
  c.save();c.translate(x,y);c.rotate(angle)
  if(k>=1)cut(c,11,0,length,0,13,4,col)
  if(k>=2)star(c,length*.2,0,10,'#ffe18c',t)
  if(k>=3)cut(c,-11,1,11,-47,-13,3,alt)
  if(k>=4)cut(c,-10,2,length,-7,26,4,col)
  if(k>=5)prop(v,'katana',length*.4,6,length,.04,1,1,.38)
  prop(v,'katana',length*.41,0,length,0,amount)
  if(k>=6)star(c,length*.89,-5,14,alt,t*6)
  c.restore()
}
export function samurai(v){
  const {c,t,k,f,r,slot,x,y,col,alt,n,pulse,progress,wind,points}=v
  const sign=(slot===6?f.reverse:n%2)?-1:1
  const draw=slot===6?sin(PI*(.26+.74*progress)):wind
  prop(v,'sheath',-33,18,109,.22,-1)
  katana(v,-13+draw*45,15,sign*(1.2-1.56*draw+.52*pulse),118+4*k)
  const slash=(X,Y,b,w)=>{cut(c,9,20,X,Y,b,w,col);cut(c,12,19,X,Y,b*.79,w*.31,alt)}
  if(slot===6){
    slash(r,-18*sign,-71*sign,12)
    if(progress>.64)star(c,0,21,21,alt,t*12)
  }else if(slot===0){
    slash(r*wind,18,-95+pulse*31,18)
    if(n>=0)slash(r*wind,-121,121,18)
    if(k>=3)slash(r*.91*wind,-58,-119,5)
  }else if(slot===1||slot===8){
    const fin=n===f.lines-1||slot===8
    const angle=(n%3-1)*61
    cut(c,0,fin?0:angle,x*wind,y*wind,fin?0:-angle*1.4,fin?21:13,col)
    if(fin)line(c,0,10,x,y,'#ffb9db',5)
    else if(k>=3)cut(c,0,-angle,x*wind,y*wind,angle,6,alt)
  }else if(slot===2){
    for(let j=0;j<3;j++){
      const a=t*10+TAU*j/3
      hoop(c,0,-16*j,r*wind,44+12*j,j===1?alt:col,8,j*.11-.13,a,a+4)
      for(const d of [-1,1])slash(d*r*wind,-j*35,sign*d*(j*49+15),9)
    }
  }else{
    const final=n===f.lines-1
    line(c,-r*wind,0,r*wind,0,col,final?14:1.8)
    if(n>=0)for(let i=-2;i<=2;i++){
      const y=i*92*sign
      cut(c,-r,y-54,r,-y-54,-i*68,final?33:19,i%2?col:alt)
    }
    if(final)star(c,0,0,135,col)
    if(k>=5)for(const d of [-1,1])slash(r*d,-231,138*d,16)
  }
  if(slot!==1&&slot!==8)for(const [X,Y] of points)
    if(abs(Y)>64)slash(X*wind,Y*wind,sign*52,9)
  if(k>=2)sparks(c,34,0,62,alt,t*2,8,1.7)
}

function gauntlet(v,x,y,a,open=false){
  const {c,k,t,col,alt}=v
  if(k>=1)hoop(c,x-26,y,12,29,col,2,a)
  prop(v,open?'palm':'fist',x,y,92,a)
  if(k>=2)cut(c,x-38,y-28,x+28,y-16,17,4,alt)
  if(k>=3)hoop(c,x-36,y,11,39,alt,2,a)
  if(k>=4)prop(v,'nigiri',x-54,y-34+7*sin(10*t),27,-.3)
  if(k>=5)prop(v,'tuna',x-44,y-49,75,-.16,1,1,.77)
  if(k>=6)cut(c,x-95,y-22,x+33,y,-63,8,col)
}
export function aquatic(v){
  const {c,k,t,f,r,slot,n,pulse,col,alt,x,y,wind,points}=v
  if(slot===6){
    const kick=unit((t-f.delay)/max(.01,f.duration-f.delay))
    gauntlet(v,21+61*wind-28*kick,-30*(1-wind),-.55*(1-wind))
    if(t>=f.delay)cut(c,32,24,r,-8,-78+kick*95,19,col)
  }else if(slot===0){
    gauntlet(v,42*wind,0,-.31,true)
    for(let i=0;i<2;i++){
      const u=unit((t-i*f.tick)/f.delay)
      if(u)crest(v,r*u-36,35,87+22*i,alt)
    }
    cut(c,5,38,r*wind,36,-23,14,col)
  }else if(slot===1){
    for(let i=0;i<3;i++){
      const u=wind*(.29+.27*i)
      cut(c,0,16-i*13,x*u,y*u,(i-1)*34,15,col)
      gauntlet(v,x*u-25*pulse,y*u+(i-1)*11,.2*sin(t*54+i))
    }
    if(n===f.lines-1){
      cut(c,0,0,x,y,-15,24,alt)
      gauntlet(v,x-25,y,-.06)
      prop(v,'tuna',x*.6,y*.6-66,215,-.2)
    }
  }else if(slot===2){
    gauntlet(v,29,14,-.1)
    hoop(c,0,34,r*wind,43,alt,4)
    for(let i=-4;i<=4;i++){
      const X=r*i/4*wind
      cut(c,0,38,X,31,9*sin(i),6,col)
      const h=wind*(132+44*sin(i*8+17*t))
      cut(c,X-11,30,X,-h,14,28,col)
      cut(c,X+11,30,X+13,-h*.8,-11,13,alt)
      sparks(c,X,-h,37,alt,t*2,6)
    }
  }else{
    const [X]=f.destination,u=unit(t/f.delay)
    const apex=-740*u*(1-u)
    prop(v,'tuna',X*u,apex-105,389,1.33*(u-.6))
    for(let i=0;i<7;i++){
      const a=t*6+i*TAU/7
      prop(v,i%2?'nigiri':'maki',X*u+cos(a)*185,apex-50+sin(a)*76,45,a)
    }
    if(n>=0){
      const wave=ease((t-f.delay)*2.45)
      for(const d of [-1,1]){
        c.save();c.translate(X+(d*r-X)*wave,34);c.scale(d,1)
        crest(v,-64,0,206+35*pulse,alt);c.restore()
      }
      hoop(c,0,23,r*wave,105,alt,10)
    }else cut(c,0,31,X*u,apex,87,12,col)
  }
  if(slot!==1&&slot!==6&&(slot!==5||n>=0))for(const [X,Y] of points)
    if(abs(Y)>55)cut(c,X,36,X,Y-51,19,18,alt)
}

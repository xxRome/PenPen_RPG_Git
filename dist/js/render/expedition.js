import {PLANE as P,BOSS} from '../progression/dungeon-numbers.js'

// World-space floor, drawn once per cached strip. No transform on actors.
export function planeFloor(c,z,height){
  const y=-P.depth
  scenery(c,z,y)
  const grad=c.createLinearGradient(0,y,0,30)
  const tone=z.room?['#5d7491','#415876','#29435d']:['#c7ac85','#bb9674','#927257']
  tone.forEach((v,i)=>grad.addColorStop(i/2,v))
  c.fillStyle=grad;c.fillRect(0,y,z.length,P.depth+height)
  for(let i=0;i<5;i++){
    const v=y+i*P.depth/4
    c.fillStyle='#ffffff40';c.fillRect(0,v,z.length,2)
    if(i===4)break
    for(let x=i%2*70;x<z.length;x+=140){
      c.fillStyle='#000b241f';c.fillRect(x,v,3,P.depth/4)
      c.fillStyle='#ffffff14';c.fillRect(x+3,v+3,136,4)
    }
  }
  c.fillStyle='#0c2038';c.fillRect(0,y-10,z.length,10)
  c.fillStyle='#93ffeb';c.fillRect(0,y-8,z.length,2)
  if(!z.dungeon||!['digital','plaza','mall','railway'].includes(z.theme))return
  for(let x=0;x<z.length;x+=400){
    c.fillStyle='#0c1d3359';c.fillRect(x,y-1200,400,1190)
    c.fillStyle='#152438';c.fillRect(x,y-1200,16,1190)
    c.fillStyle='#8fa4be';c.fillRect(x+16,y-1200,3,1190)
    if(z.dungeon===1010&&z.room===2){
      c.fillStyle='#3e546c';c.fillRect(x+24,y-124,366,115)
      c.fillStyle='#accee1';c.fillRect(x+24,y-125,366,6)
      c.fillStyle='#172537';c.fillRect(x+80,y-170,115,48)
    }
    if(x%800===0){
      c.fillStyle='#09223dee';c.fillRect(x+30,y-99,340,61)
      c.fillStyle='#9dfff8';c.font='900 18px Nunito';c.textAlign='center'
      c.fillText(z.name,x+200,y-62,314)
    }
  }
}

export function warning(c,g){
  const m=g.enemies.find(e=>e.boss),w=m?.warning
  if(!w)return
  const x=w.column?w.x-BOSS.radius:0,y=w.column?-P.depth:w.y-P.lane*P.depth
  const width=w.column?2*BOSS.radius:g.zone.length,height=w.column?P.depth:2*P.lane*P.depth
  c.save()
  c.fillStyle=m.enraged?'#ff12379f':'#ff623985';c.fillRect(x,y,width,height)
  c.lineWidth=3;c.strokeStyle='#ffd587';c.strokeRect(x,y,width,height)
  c.textAlign='center';c.fillStyle='white';c.font='bold 20px Nunito'
  c.fillText((m.enraged?'ENRAGED · ':'')+(w.column?'Move sideways':'Change lane'),g.player.x,g.player.y-143)
  c.restore()
}

// Distinct, deterministic backdrops in the same cache as the floor. Keep
// every strip in world coordinates so joins survive camera movement.
function scenery(c,z,y){
  const dusk=z.room===4||z.theme==='market',hue=(z.id*23)%360
  const fill=(color,x,top,w,h)=>{c.fillStyle=color;c.fillRect(x,top,w,h)}
  const fade=(a,b,top,bottom)=>{
    const f=c.createLinearGradient(0,top,0,bottom)
    f.addColorStop(0,a);f.addColorStop(1,b)
    return f
  }
  const sky=fade(dusk?'#262343':'#4584bd',dusk?'#ef997c':'#ffe7bf',y-720,y)
  fill(sky,0,-1500,z.length,1500+y)
  c.fillStyle=dusk?'#fcdf9b':'#fff6de';c.beginPath();c.arc(3070,y-378,62,0,Math.PI*2);c.fill()
  for(let i=0;i<60;i++){
    const h=75+Math.sin(i*33+z.id)*40+Math.cos(i*17)*28
    fill('#53769266',i*72,y-h-95,80,h+95)
  }
  const natural=['water','harbour','park','garden','river','kampong'].includes(z.theme)
  if(natural){
    for(let row=0;row<3;row++){
      c.fillStyle=['#668598','#477980','#215960'][row]
      c.beginPath();c.moveTo(0,y)
      for(let x=0;x<=4100;x+=40)c.lineTo(x,y-220+row*62+55*Math.sin(x/215+row*2+z.id)+12*Math.sin(x/35))
      c.lineTo(4100,y);c.fill()
    }
    fill(fade('#76bcbf','#224463',y-91,y),0,y-91,z.length,91)
    for(let i=0;i<330;i++)fill('#ffefca70',(i*271)%4000,y-88+i*13%79,13+(i%34),2)
  }else{
    for(let i=0;i<28;i++){
      const x=i*152,h=160+Math.round(103*Math.sin(z.id+i*2.4))+i%4*32
      fill(fade('#384761','#112c42',y-h,y),x,y-h,145,h)
      fill('#1f344b',x+20,y-h-14,57,14)
      for(let j=0;j<6;j++)for(let k=0;k*22<h-34;k++)
        fill((i*13+k*j+z.id)%7<2?'#ffdf97':'#6491a8',x+9+j*22,y-h+13+k*22,15,11)
    }
  }
  if(z.dungeon&&z.theme!=='heritage'&&z.theme!=='market')return
  for(let i=0;i<14;i++){
    const x=i*300,h=305+(i%3)*22,t=y-h
    const facade='hsl('+((hue+i*67)%360)+' 40% 67%)'
    fill(facade,x,t,300,h)
    fill('#7f463c',x,t-31,300,32)
    for(let j=0;j<25;j++)fill('#cc7554',x+12*j,t-30,8,30)
    fill('#fff1d4',x,t,300,14)
    for(let j=0;j<3;j++){
      const u=x+21+j*91
      fill('#fff1d4',u,t+34,71,103)
      fill('#153b4c',u+5,t+38,61,93)
      for(let k=0;k<10;k++)fill('#367070',u+6,t+42+k*9,58,5)
      fill('#eed8ad',u+34,t+38,3,95)
    }
    fill('#1a3746',x+17,y-115,266,115)
    fill(fade('#965a38','#fab664',y-110,y),x+28,y-105,244,92)
    for(let j=0;j<5;j++)fill('#1d3640',x+26+j*61,y-112,6,105)
    fill('#182d3a',x+13,y-158,274,44)
    c.fillStyle='#ffedc8';c.font='bold 19px Nunito';c.textAlign='center'
    c.fillText(i%2?z.name.toUpperCase():['MARKET','TEA HOUSE','ARCADE'][i%3],x+150,y-129,250)
    for(let j=0;j<12;j++)fill(j%2?'#f6dda5':'#bc5048',x+j*25,y-110,25,19)
  }
}

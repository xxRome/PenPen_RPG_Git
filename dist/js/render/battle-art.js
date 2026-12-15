export const moveArt=['rise','stand','slap','back','fruit','avo','tune','bow','phones','bed','cushion','pillow']
const TAU=Math.PI*2
export function sprite(c,img,x,y,size,angle=0,dir=1){
  const w=size*Math.min(1,img.width/img.height),h=size*Math.min(1,img.height/img.width)
  c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle)
  c.drawImage(img,-w/2,-h/2,w,h);c.restore()
}
function glyph(c,x,y,str,color,size=26){
  c.lineJoin='round';c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center'
  c.strokeStyle='#362957';c.lineWidth=4;c.strokeText(str,x,y)
  c.fillStyle=color;c.fillText(str,x,y)
}
export function statusArt(c,a,m,t,h){
  const {x,y,w}=m
  if(m.stun>0){
    if(m.bound>0||m.effect==='knot'){
      c.strokeStyle='#ff4d98';c.lineWidth=6
      for(const d of [-1,1]){
        c.beginPath();c.ellipse(x,y-h*.35,w*.52,h*.16,d*.18,0,TAU);c.stroke()
      }
      sprite(c,a.bow,x+w*.3,y-h*.31,w*.6)
    }else if(m.effect==='root'){
      for(const d of [-1,1])sprite(c,a.leaf,x+d*w*.25,y-12,w*.63,.16,d)
    }else if(m.effect==='phones'){
      sprite(c,a.phones,x,y-h*.72,w*1.25)
      sprite(c,a.tune,x+w*.55,y-h-6*Math.cos(t*9),28)
    }else if(m.effect==='sleep')zzz(c,x,y-h,t)
    else for(let j=-1;j<2;j++)sprite(c,a.star,x+j*20,y-h-9-6*Math.sin(t*7+j),16)
  }
  if(m.confused>0){
    for(let i=0;i<3;i++){
      const angle=t*5+TAU*i/3
      glyph(c,x+Math.cos(angle)*w*.57,y-h-12+8*Math.sin(angle),['?','✧','?'][i],'#ffcaff')
    }
  }
}
export function zzz(c,x,y,t){
  for(let i=0;i<3;i++)glyph(c,x+i*16,y-i*15+5*Math.sin(t*6+i),'Z','#aceeff',16+4*i)
}

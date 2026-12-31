// Local coordinates are mirrored once, at the caster. A sprite cell is
// centred on its origin so the same art can pivot, tumble or bank in flight.
export const cells='bow banana peel leaves speaker disc mic phones pillow bed sofa book wing rose toxic wand dagger katana sheath core fist palm tuna nigiri hand rock girder train clover shard maki feather pistol scatter scope rack rocket bomb jet drone plate pad avocado pit flash smoke blast radar'.split(' ')
const tiles=Object.fromEntries(cells.map((key,i)=>[key,i]))
export const {sin,cos,PI,abs,min,max}=Math,TAU=2*PI
export const unit=x=>max(0,min(x,1))
export const ease=x=>1-(1-unit(x))**3
import {PACK_CLASSES} from '../classes/packs.js'
export const colors=[
  ['#ffcb31','#35eeff'],['#a2fc36','#ff8925'],['#9140f7','#ff245e'],
  ['#ff57dc','#47f5ff'],['#ffcf56','#b8baff'],['#ff3691','#ffa624'],
  ['#009aff','#60faff'],['#ff348c','#ffbcdc'],['#ae39ff','#ff5afe'],
  // v54: pack-class colour pairs are DERIVED from their manifests (fxColors).
  ...PACK_CLASSES.map(c=>c.fxColors)
]
export function prop(v,key,x,y,w,a=0,sx=1,sy=1,alpha=1){
  const {c,art}=v,i=tiles[key]
  if(!art?.cast||w<=0||alpha<=0)return
  c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy)
  c.globalAlpha*=unit(alpha)
  c.drawImage(art.cast,(i%8)*224,Math.floor(i/8)*224,224,224,-w/2,-w/2,w,w)
  c.restore()
}
export function stroke(c,col,w){
  c.lineWidth=max(.1,w);c.strokeStyle=col;c.stroke()
}
export function fill(c,col){c.fillStyle=col;c.fill()}
export function disc(c,x,y,r,col,h=r,angle=0){
  c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),angle,0,TAU);fill(c,col)
}
// v56.31 (PERF.md Lever 6): glow() is the shared radial-fade helper
// behind the fx-* skill painters and runs many times per frame while
// effects are live. Its falloff (0 / .42 / 1) never changes — only the
// colour does — so the gradient is built once per colour in unit
// space and positioned/scaled by the transform. Identical disc, no
// per-call gradient allocation.
const glowGradCache=new Map()
export function glow(c,x,y,r,col,a=.65){
  if(r<.1||a<=0)return
  let gr=glowGradCache.get(col)
  if(!gr){
    gr=c.createRadialGradient(0,0,0,0,0,1)
    gr.addColorStop(0,col);gr.addColorStop(.42,col+'83');gr.addColorStop(1,col+'00')
    if(glowGradCache.size>=128)glowGradCache.delete(glowGradCache.keys().next().value)
    glowGradCache.set(col,gr)
  }
  const prev=c.globalAlpha;c.globalAlpha*=unit(a)
  c.save();c.translate(x,y);c.scale(r,r)
  c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore()
  c.globalAlpha=prev
}
// Draw soft edge and a narrow incandescent core on the same vector path.
// No canvas-wide blur or additive layer is needed on mobile.
export function light(c,col,w=3){
  stroke(c,col+'36',w*3.6);stroke(c,col,w*1.65);stroke(c,'#fffaff',w*.59)
}
export function line(c,x,y,X,Y,col,w=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);light(c,col,w)
}
export function hoop(c,x,y,r,h,col,w=2,tilt=0,a=0,b=TAU){
  c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),tilt,a,b);light(c,col,w)
}
export function star(c,x,y,r,col,angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  for(let j=0;j<2;j++){
    c.beginPath()
    for(let i=0;i<4;i++){
      c.moveTo(0,0);c.lineTo(-r*.16,-r*.17);c.lineTo(0,-r);c.lineTo(r*.16,-r*.17)
      c.rotate(PI*.5)
    }
    fill(c,j?'#ffffff':col);c.scale(.55,.68)
  }
  c.restore()
}
// A quadratic cut tapering to both ends. Curvature is measured normal
// to the line of attack, and independent of the sprite's aspect ratio.
export function cut(c,x,y,X,Y,bend,w,col){
  const a=Math.atan2(Y-y,X-x),dx=-sin(a),dy=cos(a)
  const h=(x+X)/2+dx*bend,k=(y+Y)/2+dy*bend
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h,k,X,Y)
  stroke(c,col+'36',w*1.5)
  for(let i=0;i<3;i++){
    const z=w*[1,.56,.21][i]
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h+dx*z,k+dy*z,X,Y)
    c.quadraticCurveTo(h-dx*z,k-dy*z,x,y)
    fill(c,i===0?col:i===1?'#ffffffa0':'#ffffff')
  }
}
export function sparks(c,x,y,r,col,t,n=7,stretch=1,angle=0){
  for(let i=0;i<n;i++){
    const u=(t+i*.618)%1,a=angle+i*2.4,d=r*(.25+.75*u)
    const X=x+cos(a)*d*stretch,Y=y+sin(a)*d
    if(i%3===0)star(c,X,Y,(1-u)*11+2,col,a+t)
    else disc(c,X,Y,1+(1-u)*7,i%2?col:'#ffffff',1.35,a)
  }
}
export function seal(c,x,y,r,h,col,t,k){
  hoop(c,x,y,r,h,col,1.7)
  if(k<1)return
  hoop(c,x,y,r*.8,h*.8,col,1)
  for(let i=0;i<3;i++){
    const a=t+i*TAU/3
    hoop(c,x,y,r*1.09,h*1.09,col,2,0,a,a+1.4)
    if(k>=2)star(c,x+cos(a)*r,y+sin(a)*h,6+k,col,a)
  }
  if(k>=3){
    c.beginPath()
    for(let i=0;i<=5;i++){
      const a=-t*.7+i*TAU*2/5
      c.lineTo(x+cos(a)*r*.79,y+sin(a)*h*.79)
    }
    stroke(c,col+'ad',1.5)
  }
  if(k>=5)for(let i=0;i<24;i++){
    const a=i*TAU/24-t
    disc(c,x+cos(a)*r*.96,y+sin(a)*h*.96,i%3?1.5:4,'#fff',1,a)
  }
}
export function bolt(c,x,y,X,Y,t,col,w=3,forks=true){
  const n=max(5,Math.ceil(Math.hypot(X-x,Y-y)/19)),seed=Math.floor(t*31)
  c.beginPath();c.moveTo(x,y)
  for(let j=1;j<n;j++){
    const u=j/n,a=j*74.1+seed*8.8
    const px=x+(X-x)*u+sin(a)*9,py=y+(Y-y)*u+cos(a*5)*13
    c.lineTo(px,py)
    if(forks&&j%4===0){
      c.lineTo(px-10,py+sin(a)*23);c.lineTo(px+cos(a)*23,py+sin(a)*55);c.moveTo(px,py)
    }
  }
  c.lineTo(X,Y);light(c,col,w)
}
export function ribbon(c,x,y,X,Y,t,col,w,amp,turns=2){
  c.beginPath()
  for(let i=0;i<=32;i++){
    const u=i/32
    c.lineTo(x+u*(X-x),y+u*(Y-y)+amp*sin(PI*u)*sin(u*TAU*turns+t))
  }
  light(c,col,w)
}
export function ghost(v,x,y,w,alpha,a=0,shadow=false){
  const {c,art,f}=v,img=art['p'+f.id]
  if(!img)return
  const h=w*img.height/img.width
  c.save();c.translate(x,y);c.rotate(a);c.scale([1,7].includes(f.id)?-1:1,1)
  c.globalAlpha*=unit(alpha)
  if(shadow&&art.shade)c.drawImage(art.shade,-w/2,-h/2,w,h)
  else c.drawImage(img,-w/2,-h/2,w,h)
  c.restore()
}
// Equalizer, transport rings, cloud banks and crest geometry are shared
// between the activation, sustained state and movement of the same class.
export function equalizer(c,x,y,r,t,col,n=19){
  for(let i=0;i<n;i++){
    const h=6+abs(sin(i*42+t*12))*34
    c.fillStyle=i%3?col:'#ffecff'
    c.fillRect(x-r+i*2*r/n,y-h,1.45*r/n,h)
  }
}
export function cloud(c,x,y,r,col,t){
  for(let i=-4;i<=4;i++){
    const s=min(64,r*(.17+.06*cos(i*7+t*8))),X=x+i*r*.22,Y=y-s*.4
    glow(c,X,Y,s*1.57,col,.8)
    disc(c,X,Y,s,col+'4a',s*.72)
    hoop(c,X,Y,s,s*.72,col,1.2,0,3.4,5.6)
  }
}
export function crest(v,x,y,r,col,soft=false){
  const {c,t,k}=v
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  c.beginPath();c.moveTo(-160,0);c.bezierCurveTo(-36,-8,-66,-143,43,-92)
  c.bezierCurveTo(78,-69,60,-57,69,-48);c.bezierCurveTo(2,-103,-32,-32,77,0)
  fill(c,soft?'#aba9ffb8':'#036be8bc');light(c,col,4)
  for(let i=0;i<4;i++)cut(c,-153+i*15,0,20+i*6,-79+i*8,-34-i*11,5,col)
  for(let i=0;i<12;i++)disc(c,24+i*4,-98+i*i*.28+sin(t*19+i*5)*6,4+i%6,'#eeffff')
  if(k>=2)sparks(c,29,-76,57,col,t*2,12)
  if(k>=4)cut(c,-150,-8,90,-12,19,9,'#b2ffff')
  if(k>=5)cut(c,-86,-20,56,-115,-48,3,'#ffffff')
  c.restore()
}

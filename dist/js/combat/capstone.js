// v56.39 — Lv400 CAPSTONE (F, slot 8): one shared zone engine, ten skins.
// Design: capstone-skills/SPEC.md + NUMBERS.md (xxRome, 2027-01-01);
// visuals ported from the approved prototype capstone_zone_preview.html
// (Passes 17–27 state) — effects, animations and assets carry over; the
// prototype's dummy damage numbers are replaced by the game's real
// strike()/damageLine path, and its arena coordinates by world coords.
// Rules that shape this file:
//  - Cast plants a STATIONARY 20s zone centred on the player at cast;
//    ticks 1.0s x 20; every mob inside the rectangle (rangeH x rangeV
//    around the cast anchor, any platform/plane) takes the stage row's
//    lines per tick — displayed lines = delivered lines.
//  - Per-mob sourcing: hit effects and debris spawn at each mob's own
//    position and settle on that mob's own surface (surfY).
//  - Backdrops are BAKED once per (skin, size) — no per-frame gradient
//    creation in hot paths (v56.31 caching precedent); particles are
//    pooled on the zone object and capped.
//  - Real assets / organic painter shapes only; no code-drawn triangles.
//  - The zone lives on the Adventure instance (g.capstoneZone) — session
//    state only, never on a save object.
import {spell,unlock} from '../progression/progression.js'
import {hitY} from '../world/plane.js'

const Image=globalThis.Image??class {} // node-test stub, as in ahpen-skills.js
const load=(path)=>{const i=new Image();i.src=new URL('../../assets/'+path,import.meta.url).href;return i}
const IMG={
  // byte-identical assets reused from their existing homes
  banana:load('skills/ahpen/sacred-banana.png'),burst:load('skills/ahpen/fx-burst.webp'),
  shardL:load('skills/pengu/glacier/shardL.webp'),shardM:load('skills/pengu/glacier/shardM.webp'),shardS:load('skills/pengu/glacier/shardS.webp'),
  hexshock:load('skills/ah-nine/fx-hexshock.webp'),frag:load('skills/ah-nine/fx-frag-crystal.webp'),
  layerwide:load('skills/pengy/atelier/entremet-layer-wide.webp'),layermid:load('skills/pengy/atelier/entremet-layer-mid.webp'),layernarrow:load('skills/pengy/atelier/entremet-layer-narrow.webp'),
  p0:load('characters/bodies/p0.webp'),p6:load('characters/bodies/p6.webp'),p9:load('characters/bodies/p9.webp'),
  // prototype embeds, extracted verbatim to assets/capstone/
  p1:load('capstone/p1.webp'),p2:load('capstone/p2.webp'),p3:load('capstone/p3.webp'),p4:load('capstone/p4.webp'),p5:load('capstone/p5.webp'),p7:load('capstone/p7.webp'),p8:load('capstone/p8.webp'),
  snowchunk:load('capstone/snowchunk.webp'),berg:load('capstone/berg.webp'),ridge:load('capstone/ridge.webp'),isheet:load('capstone/isheet.webp'),
  foamtex:load('capstone/foamtex.webp'),waketex:load('capstone/waketex.webp'),geyser:load('capstone/geyser.webp'),floe:load('capstone/floe.webp'),
  carved:load('capstone/carved.webp'),waveatlas:load('capstone/waveatlas.webp'),crownsp:load('capstone/crownsp.webp'),splash:load('capstone/splash.webp'),
  ac130:load('capstone/ac130.webp'),mote:load('capstone/mote.webp'),krock:load('capstone/krock.webp'),kstone:load('capstone/kstone.webp'),
  starfield:load('capstone/starfield.webp'),kboulder:load('capstone/kboulder.webp'),speaker:load('capstone/speaker.webp'),aurora:load('capstone/aurora.webp'),
  dust:load('capstone/dust.webp'),dcloud:load('capstone/dcloud.webp'),dsky:load('capstone/dsky.webp'),dcloud1:load('capstone/dcloud1.webp'),
  dcloud2:load('capstone/dcloud2.webp'),dcloud3:load('capstone/dcloud3.webp'),dbubble:load('capstone/dbubble.webp'),dcrescent:load('capstone/dcrescent.webp'),
  sponge:load('capstone/sponge.webp'),macaron:load('capstone/macaron.webp'),petitfour:load('capstone/petitfour.webp'),
  iphone:load('capstone/iphone.webp'),thinkpad:load('capstone/thinkpad.webp'),queen:load('capstone/queen.webp'),pawn:load('capstone/pawn.webp'),
  nzxt:load('capstone/nzxt.webp'),bishop:load('capstone/bishop.webp'),knight:load('capstone/knight.webp'),rook:load('capstone/rook.webp'),
  king:load('capstone/king.webp'),textbook:load('capstone/textbook.webp'),encyc:load('capstone/encyc.webp'),bookshelf:load('capstone/bookshelf.webp'),
  bookcase:load('capstone/bookcase.webp'),junkrock:load('capstone/junkrock.webp'),taxi:load('capstone/taxi.webp'),tank:load('capstone/tank.webp'),
  hdb:load('capstone/hdb.webp'),bus:load('capstone/bus.webp'),mrt:load('capstone/mrt.webp'),prock:load('capstone/prock.webp'),
  bgdOrbital:load('capstone/bgdOrbital.webp'),bgdSakura:load('capstone/bgdSakura.webp'),bgdPenthouse:load('capstone/bgdPenthouse.webp'),
  bgdAuroraSky:load('capstone/bgdAuroraSky.webp'),bgdSkyline:load('capstone/bgdSkyline.webp'),
}
// Skin per hero id (0..9): Ah Pen, Pen Ah, Kujipen, Scoopen, Penman,
// Pendy, Pengu, Pengy, Pinkypen, Ah Nine.
const SKIN_BY_ID=['banana','crossfire','void','bass','dream','sakura','blizzard','fondant','debris','gravity']
const WASH={banana:'rgba(245,197,66,',crossfire:'rgba(242,150,190,',void:'rgba(130,100,240,',bass:'rgba(110,180,245,',
  dream:'rgba(165,150,230,',sakura:'rgba(250,160,200,',blizzard:'rgba(159,216,240,',fondant:'rgba(150,95,55,',
  debris:'rgba(200,140,220,',gravity:'rgba(150,110,230,'}
export const CAPSTONE_DURATION=20,CAPSTONE_TICK=1.0

/* ---------- mob adapters (prototype mobs were {x, gy, w, h, boss}) ---------- */
const MH=m=>m.renderHeight??m.artHeight??m.w*1.3
const insideRect=(g,z,m)=>Math.abs(m.x-z.x)<=z.H&&Math.abs((hitY(g,m)-MH(m)/2)-z.cy)<=z.V
// The surface a loose bit lands on: the platform top at-or-below the
// reference height under x, else the reference itself (the mob's feet).
function groundYAt(g,x,yRef){
  let gy=null
  for(const a of g.map?.platforms||[]){
    if(x>=a.x-10&&x<=a.x+a.w+10&&a.y>=yRef-4&&(gy===null||a.y<gy))gy=a.y
  }
  if(gy===null&&yRef<=4)gy=0
  return gy??yRef
}

/* ---------- draw helpers (prototype drawSprite family, ctx passed in) ---------- */
function drawSprite(c,img,x,y,w,h,alpha,rot,flip){
  if(!img||!img.complete||!img.naturalWidth)return
  c.save();c.globalAlpha=alpha;c.translate(x,y)
  if(rot)c.rotate(rot);if(flip)c.scale(-1,1)
  c.drawImage(img,-w/2,-h/2,w,h);c.restore()
}
function drawSpriteBlend(c,img,x,y,w,h,alpha,rot,flip){
  if(!img||!img.complete||!img.naturalWidth)return
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;c.translate(x,y)
  if(rot)c.rotate(rot);if(flip)c.scale(-1,1)
  c.drawImage(img,-w/2,-h/2,w,h);c.restore()
}
function drawCanvasSprite(c,cv,x,y,w,h,alpha,rot,flip){
  if(!cv||!cv.width)return
  c.save();c.globalAlpha=alpha;c.translate(x,y)
  if(rot)c.rotate(rot);if(flip)c.scale(-1,1)
  c.drawImage(cv,-w/2,-h/2,w,h);c.restore()
}
// Baked radial sprite (the optimisation pass: prototype created radial
// gradients per frame for washes/pulses; here each is baked once).
const radialCache={}
function radialSprite(key,stops){
  if(radialCache[key])return radialCache[key]
  const cv=document.createElement('canvas');cv.width=cv.height=256
  const q=cv.getContext('2d')
  const g=q.createRadialGradient(128,128,0,128,128,128)
  for(const [o,col] of stops)g.addColorStop(o,col)
  q.fillStyle=g;q.fillRect(0,0,256,256)
  radialCache[key]=cv;return cv
}
function drawRadial(c,cv,x,y,rx,ry,alpha){
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(rx/128,ry/128)
  c.drawImage(cv,-128,-128);c.restore()
}

/* ---------- Pass 25: banana splat sprites, baked once ---------- */
function splatRand(seed){let s=(seed>>>0)||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function splatBlob(q,cx,cy,r,squash,rnd,wob){
  const n=12,pts=[]
  for(let i=0;i<n;i++){
    const a=(i/n)*6.2832,rr=r*(1-wob/2+rnd()*wob)
    pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*squash])
  }
  q.beginPath()
  for(let i=0;i<n;i++){
    const p=pts[i],pn=pts[(i+1)%n],mx=(p[0]+pn[0])/2,my=(p[1]+pn[1])/2
    if(i===0)q.moveTo(mx,my);else q.quadraticCurveTo(p[0],p[1],mx,my)
  }
  q.closePath()
}
const splatSprites={main:[],flat:[],chunk:[]}
let splatsBaked=false
function bakeSplats(){
  if(splatsBaked)return;splatsBaked=true
  if(typeof document==='undefined')return // headless: splat decals are visual-only
  const TONES=['#f7cf4e','#fad964','#fbe38a','#fdf0b8']
  for(let v=0;v<3;v++){
    const cv=document.createElement('canvas');cv.width=220;cv.height=180
    const q=cv.getContext('2d'),rnd=splatRand(4211+v*131)
    const cx=110,cy=92
    for(let i=0;i<4;i++){
      const a=0.5+(i/4)*6.2832+rnd()*0.55,len=52+rnd()*30
      const tipX=cx+Math.cos(a)*len,tipY=cy+Math.sin(a)*len*0.66+10
      const mx=cx+Math.cos(a)*len*0.55,my=cy+Math.sin(a)*len*0.4+4
      const wdt=8+rnd()*4,nx=Math.cos(a+1.5708),ny=Math.sin(a+1.5708)*0.66
      q.fillStyle='#e9bd33'
      q.beginPath()
      q.moveTo(cx+nx*wdt,cy+ny*wdt)
      q.quadraticCurveTo(mx+nx*wdt*0.7,my+ny*wdt*0.7,tipX,tipY)
      q.quadraticCurveTo(mx-nx*wdt*0.7,my-ny*wdt*0.7,cx-nx*wdt,cy-ny*wdt)
      q.closePath();q.fill()
      q.fillStyle='rgba(253,240,190,0.8)'
      q.beginPath()
      q.moveTo(cx+nx*wdt*0.45,cy+ny*wdt*0.45)
      q.quadraticCurveTo(mx+nx*wdt*0.3,my+ny*wdt*0.3,tipX,tipY)
      q.quadraticCurveTo(mx-nx*wdt*0.3,my-ny*wdt*0.3,cx-nx*wdt*0.45,cy-ny*wdt*0.45)
      q.closePath();q.fill()
    }
    for(let i=0;i<16;i++){
      const a=rnd()*6.2832,d=40+rnd()*58,r=2.6+rnd()*5.4
      q.fillStyle=TONES[(rnd()*3)|0]
      q.beginPath();q.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d*0.7,r*(1.3+rnd()*0.9),r*0.6,a,0,6.29);q.fill()
      if(rnd()<0.55){
        const d2=d+14+rnd()*26,r2=1.4+rnd()*2.6
        q.beginPath();q.ellipse(cx+Math.cos(a)*d2,cy+Math.sin(a)*d2*0.7,r2,r2*0.85,0,0,6.29);q.fill()
      }
    }
    splatBlob(q,cx,cy,47,0.8,rnd,0.42);q.fillStyle='#eebd36';q.fill()
    splatBlob(q,cx-2,cy-2,42,0.8,rnd,0.42);q.fillStyle='#f7cf4e';q.fill()
    splatBlob(q,cx-5,cy-6,29,0.78,rnd,0.45);q.fillStyle='#fbe38a';q.fill()
    splatBlob(q,cx-8,cy-9,16,0.8,rnd,0.5);q.fillStyle='rgba(253,240,184,0.95)';q.fill()
    for(let i=0;i<7;i++){
      const a=rnd()*6.2832,d=rnd()*30
      q.fillStyle=rnd()<0.5?'rgba(214,164,32,0.55)':'rgba(255,246,205,0.7)'
      q.beginPath();q.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d*0.7,2+rnd()*3.4,1.6+rnd()*2.4,a,0,6.29);q.fill()
    }
    splatSprites.main.push(cv)
  }
  for(let v=0;v<2;v++){
    const cv=document.createElement('canvas');cv.width=220;cv.height=76
    const q=cv.getContext('2d'),rnd=splatRand(9021+v*57)
    const cx=110,cy=40
    for(let i=0;i<10;i++){
      const d=52+rnd()*48,r=2+rnd()*4
      q.fillStyle=TONES[(rnd()*3)|0]
      q.beginPath();q.ellipse(cx+(rnd()*2-1)*d,cy+(rnd()*10-5),r*1.5,r*0.5,0,0,6.29);q.fill()
    }
    splatBlob(q,cx,cy,62,0.30,rnd,0.4);q.fillStyle='#f2c63f';q.fill()
    splatBlob(q,cx,cy-2,50,0.30,rnd,0.4);q.fillStyle='#f9dc76';q.fill()
    splatBlob(q,cx-4,cy-3,30,0.30,rnd,0.45);q.fillStyle='rgba(253,240,184,0.9)';q.fill()
    splatSprites.flat.push(cv)
  }
  for(let v=0;v<3;v++){
    const cv=document.createElement('canvas');cv.width=40;cv.height=40
    const q=cv.getContext('2d'),rnd=splatRand(517+v*91)
    splatBlob(q,20,20,13,0.88,rnd,0.5);q.fillStyle='#f7cf4e';q.fill()
    splatBlob(q,17,17,7.5,0.85,rnd,0.5);q.fillStyle='#fdeeb4';q.fill()
    q.fillStyle='rgba(214,164,32,0.6)'
    q.beginPath();q.ellipse(24,24,3,2.2,0.7,0,6.29);q.fill()
    splatSprites.chunk.push(cv)
  }
}
/* Pass 15: Pengu's wave atlas frame draw (12 frames, 4x3, bottom-anchored). */
function drawWaveFrame(c,x,yBottom,w,h,frame,alpha,flip){
  const im=IMG.waveatlas;if(!im||!im.complete||!im.naturalWidth)return
  const fw=im.naturalWidth/4,fh=im.naturalHeight/3
  const sx=(frame%4)*fw,sy=Math.floor(frame/4)*fh
  c.save();c.globalAlpha=alpha;c.translate(x,yBottom)
  if(flip)c.scale(-1,1)
  c.drawImage(im,sx,sy,fw,fh,-w/2,-h,w,h);c.restore()
}

/* ---------- Pendy sakura painters (her own, ported in substance from
   pendy-skills.js via the approved prototype — she has no sakura image
   sprites; petals/blossoms/crests are baked stamps, ribbons are the
   run-merged cloth painter) ---------- */
const P_TAU=Math.PI*2
const pClamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const pU=v=>pClamp(v,0,1)
const pE=v=>{v=pU(v);return v*v*(3-2*v)}
const pRnd=(i,seed=0)=>{const v=Math.sin(i*91.157+seed*17.347)*43758.5453;return v-Math.floor(v)}
const P_PALETTES=[['#f8c5d6','#a92e63','#ffe2cf'],['#ffc8dc','#a93467','#f9d7ad'],['#ffd2e4','#8b2253','#ffe1a6'],['#f5c9e1','#8d3e76','#fff2c9'],['#ffcee8','#732555','#fbe6cc'],['#f2d2ff','#69418f','#fff3dc'],['#f9d8ff','#773886','#fff1c7']]
function pScope(c,fn){c.save();try{fn()}finally{c.restore()}}
function pPetal(c,x,y,size,angle,t,a=1,seed=0){
  if(a<=0||size<=0)return
  pScope(c,()=>{
    c.globalAlpha=pU(a)
    c.translate(x,y);c.rotate(angle)
    c.scale(.40+.60*Math.abs(Math.cos(t*3+seed)),1)
    const g=c.createLinearGradient(-size,0,size,size)
    g.addColorStop(0,'#ffedf2');g.addColorStop(.42,'#f7adcb');g.addColorStop(1,'#b53868')
    c.fillStyle=g;c.beginPath()
    c.moveTo(0,size*.72)
    c.bezierCurveTo(-size*.95,size*.10,-size*.8,-size*.65,-size*.18,-size*.75)
    c.lineTo(0,-size*.55);c.lineTo(size*.22,-size*.77)
    c.bezierCurveTo(size*.90,-size*.5,size*.76,size*.18,0,size*.72)
    c.fill()
    c.strokeStyle='#fff2ee7c';c.lineWidth=Math.max(.45,size*.055)
    c.beginPath();c.moveTo(0,size*.55)
    c.quadraticCurveTo(-size*.12,0,-size*.06,-size*.35);c.stroke()
  })
}
function pBlossom(c,x,y,r,angle,a=1){
  pScope(c,()=>{
    c.translate(x,y);c.rotate(angle)
    for(let j=0;j<5;j++){
      const ang=j*P_TAU/5
      pPetal(c,Math.sin(ang)*r*.62,-Math.cos(ang)*r*.62,r*.55,ang,0,a,j*.14)
    }
    c.globalAlpha=a;c.fillStyle='#f7d391'
    c.beginPath();c.arc(0,0,Math.max(1,r*.12),0,P_TAU);c.fill()
    for(let j=0;j<5;j++){
      c.strokeStyle='#fff5d8';c.lineWidth=.7
      c.beginPath();c.moveTo(0,0)
      c.lineTo(Math.cos(j*P_TAU/5)*r*.25,Math.sin(j*P_TAU/5)*r*.25);c.stroke()
    }
  })
}
function pSakuraCrest(c,x,y,r,angle,a,k){
  if(r<2||a<=.003)return
  pScope(c,()=>{
    c.translate(x,y);c.rotate(angle);c.globalAlpha=pU(a)
    for(let j=0;j<5;j++){
      pScope(c,()=>{
        c.rotate(j*P_TAU/5)
        const g=c.createLinearGradient(0,0,0,-r)
        g.addColorStop(0,'#fff2df');g.addColorStop(.26,'#f9b1cc');g.addColorStop(.66,'#be3c79');g.addColorStop(1,'#ffe0ed')
        c.fillStyle=g;c.strokeStyle='#ffe4ed';c.lineWidth=1.3
        c.beginPath()
        c.moveTo(0,-r*.10)
        c.bezierCurveTo(-r*.64,-r*.31,-r*.55,-r*1.01,-r*.16,-r*.96)
        c.lineTo(0,-r*.83);c.lineTo(r*.16,-r*.96)
        c.bezierCurveTo(r*.55,-r*1.01,r*.64,-r*.31,0,-r*.10)
        c.fill();c.stroke()
        c.strokeStyle='#ffecdc';c.lineWidth=.8
        for(let i=-1;i<=1;i++){
          c.beginPath();c.moveTo(0,-r*.13)
          c.quadraticCurveTo(i*r*.18,-r*.40,i*r*.19,-r*.72);c.stroke()
        }
      })
    }
    for(let j=0;j<10;j++){
      const t=j*P_TAU/10
      c.strokeStyle='#ffe6a8';c.lineWidth=1.3
      c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(t)*r*.19,Math.sin(t)*r*.19);c.stroke()
      c.fillStyle='#fff3b9';c.beginPath();c.arc(Math.cos(t)*r*.19,Math.sin(t)*r*.19,1.7+k*.15,0,P_TAU);c.fill()
    }
    c.fillStyle='#fff4dc';c.beginPath();c.arc(0,0,r*.055,0,P_TAU);c.fill()
  })
}
const pSakuraSprites=new Map()
function pSakuraStamp(c,x,y,r,angle,a,kind=0,flutter=1){
  if(a<=.005||r<.5)return
  let im=pSakuraSprites.get(kind)
  if(!im){
    im=document.createElement('canvas');im.width=im.height=96
    const q=im.getContext('2d')
    if(kind===0)pPetal(q,48,48,34,0,0,1,0)
    else if(kind===1)pSakuraCrest(q,48,48,36,0,1,3)
    else pBlossom(q,48,48,34,0,1)
    pSakuraSprites.set(kind,im)
  }
  pScope(c,()=>{
    c.globalAlpha=pU(a);c.translate(x,y);c.rotate(angle);c.scale(flutter,1)
    c.drawImage(im,-r*1.34,-r*1.34,r*2.68,r*2.68)
  })
}
function pRibbonSakura(c,pts,k,a,twist,seed,width){
  const count=4+Math.floor(k/2),n=pts.length-1
  for(let j=0;j<count;j++){
    const u=.07+.9*((j/count+twist*.026+pRnd(j,seed+250))%1),
      idx=Math.min(n-1,Math.floor(u*n)),
      q=pts[idx],q2=pts[idx+1],
      ang=Math.atan2(q2.y-q.y,q2.x-q.x),
      phase=twist*.8+j*2.399,
      offset=(width+7+6*pRnd(j,seed+251))*Math.sin(phase),
      px=q.x-Math.sin(ang)*offset,
      py=q.y+Math.cos(ang)*offset
    const whole=j%3===0
    pSakuraStamp(c,px,py,whole?6.5+k*.55:4+k*.35,ang+phase,a*(whole?.88:.72),whole?1:0,whole?1:.45+.55*Math.abs(Math.sin(phase)))
  }
}
function pRibbon(c,path,width,k,a,twist,seed,detail=70){
  if(a<=.003||width<.1)return
  const pts=[]
  for(let i=0;i<=detail;i++){
    const u=i/detail,p=path(u)
    if(!Number.isFinite(p.x+p.y))return
    pts.push(p)
  }
  const left=[],right=[],pal=P_PALETTES[k],
    variant=Math.abs(Math.floor(seed))%5,
    hue=variant===0&&k>=2?32:variant===1?347:k>=5&&variant===2?310:337,
    baseSat=variant===0&&k>=2?43:variant===1?45:k>=5&&variant===2?49:64
  for(let i=0;i<=detail;i++){
    const p=pts[i],
      before=pts[Math.max(0,i-1)],after=pts[Math.min(detail,i+1)],
      dx=after.x-before.x,dy=after.y-before.y,
      l=Math.hypot(dx,dy)||1,u=i/detail,
      angle=twist+u*P_TAU*(.72+k*.085)+Math.sin(u*P_TAU*2+seed)*.52,
      normal=Math.cos(angle),
      taper=.20+.80*Math.sin(Math.PI*pClamp(u,.02,.98))**.38,
      ww=width*taper*(.11+.89*Math.abs(normal))*.5
    const nx=-dy/l,ny=dx/l
    left.push({x:p.x+nx*ww,y:p.y+ny*ww,normal,ang:angle})
    right.push({x:p.x-nx*ww,y:p.y-ny*ww})
  }
  pScope(c,()=>{
    c.globalAlpha=a*.20;c.strokeStyle=pal[1]
    c.lineWidth=width*.8+3;c.lineJoin='round';c.lineCap='round'
    c.beginPath()
    pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y))
    c.stroke()
  })
  pScope(c,()=>{
    c.globalAlpha=pU(a)
    c.lineWidth=.6
    let runStart=0
    const segKey=i=>{
      const l=left[i],
        sheen=Math.pow(Math.max(0,Math.cos(l.ang-.65)),5),
        back=l.normal<0
      return (back?'b':'f')+Math.round((back?42+sheen*25:61+sheen*28)/3)
    }
    const flushRun=end=>{
      const mid=left[Math.floor((runStart+end-1)/2)],
        mr=right[Math.floor((runStart+end-1)/2)],
        sheen=Math.pow(Math.max(0,Math.cos(mid.ang-.65)),5),
        back=mid.normal<0,
        bright=Math.round((back?42+sheen*25:61+sheen*28)/3)*3
      const g=c.createLinearGradient(mid.x,mid.y,mr.x,mr.y)
      g.addColorStop(0,`hsl(${hue} ${baseSat}% ${Math.max(21,bright-24)}%)`)
      g.addColorStop(.16,`hsl(${hue} ${baseSat}% ${Math.min(93,bright+9)}%)`)
      g.addColorStop(.43,`hsl(${hue-6} ${baseSat-7}% ${Math.min(97,bright+19)}%)`)
      g.addColorStop(.72,`hsl(${hue} ${baseSat}% ${bright}%)`)
      g.addColorStop(1,`hsl(${hue+3} ${baseSat-10}% ${Math.max(24,bright-22)}%)`)
      c.fillStyle=g;c.beginPath()
      c.moveTo(left[runStart].x,left[runStart].y)
      for(let i=runStart+1;i<=end;i++)c.lineTo(left[i].x,left[i].y)
      for(let i=end;i>=runStart;i--)c.lineTo(right[i].x,right[i].y)
      c.closePath();c.fill()
      c.strokeStyle=`hsl(${hue} ${baseSat}% ${bright}%)`;c.stroke()
    }
    let runKey=segKey(0)
    for(let i=1;i<detail;i++){
      const key=segKey(i)
      if(key!==runKey){flushRun(i);runStart=i;runKey=key}
    }
    flushRun(detail)
    for(const [edge,col] of [[left,k>=2?pal[2]:'#ffcfdd'],[right,k>=2?'#f9c79d':'#a6406a']]){
      c.strokeStyle=col;c.lineWidth=k>=2?1.25:.8;c.globalAlpha=a*.78
      c.beginPath()
      edge.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y))
      c.stroke()
    }
    if(k>=2){
      c.globalAlpha=a*.62
      for(let i=6;i<detail;i+=Math.max(4,8-Math.floor(k/2))){
        const l=left[i],r=right[i],p=pts[i],
          z=Math.hypot(l.x-r.x,l.y-r.y)
        if(z<5)continue
        const angle=Math.atan2(pts[i+1].y-pts[i-1].y,pts[i+1].x-pts[i-1].x)
        pScope(c,()=>{
          c.translate(p.x,p.y);c.rotate(angle)
          c.strokeStyle=pal[2];c.lineWidth=.7
          c.beginPath();c.moveTo(-4,0)
          c.quadraticCurveTo(0,-z*.22,4,0)
          c.quadraticCurveTo(0,z*.22,-4,0)
          c.stroke()
          if(k>=4){c.fillStyle='#fff3c9';c.fillRect(-.8,-.8,1.6,1.6)}
        })
      }
    }
  })
  pRibbonSakura(c,pts,k,a,twist,seed,width)
}
function pSakuraRain(c,x,y,rx,ry,age,a,count,id){
  if(a<.004)return
  for(let i=0;i<count;i++){
    const speed=.32+.36*pRnd(i,id+701),
      p=(pRnd(i,id+702)+age*speed)%1,
      vis2=pE(p/.12)*(1-pE((p-.83)/.17)),
      xx=x+(pRnd(i,id+703)-.5)*2*rx+Math.sin(age*1.6+i*2.399)*(12+18*pRnd(i,id+704))+p*rx*.12,
      yy=y-ry+p*ry*2,
      spin=i+age*(.7+pRnd(i,id+705)*2.4),
      r=3.2+6.4*pRnd(i,id+706)
    pSakuraStamp(c,xx,yy,r,spin,a*vis2*(.48+.5*pRnd(i,id+707)),i%13===0?2:0,.40+.60*Math.abs(Math.sin(spin*.75)))
  }
}

/* ---------- Kujipen void material (his fracture painter, ported in
   substance from kujipen-eventhorizon.js via the prototype; Pass 16:
   irregular crack shading + rock chips — no code-drawn triangles) ---------- */
const V_PAL=['#080712','#6a3ec2','#58c9d4','#f5d7ee','#e2b16c','#b0438e']
const vRnd=(i,s=0)=>{const n=Math.sin(i*127.1+s*311.7+1.23)*43758.5453;return n-Math.floor(n)}
const vUnit=v=>Math.max(0,Math.min(1,v))
const vEase=v=>1-(1-vUnit(v))**3
function vCutMid(cut,t){return -Math.sin(Math.PI*t)*cut.w*(cut.bend??2.1)+Math.sin(t*Math.PI*2)*cut.w*(cut.twist??.13)}
function vCutPts(cut,q){
  const pts=[]
  for(let i=0;i<=30;i++){const t=i/30*q;pts.push([-cut.r+2*cut.r*t,vCutMid(cut,t)+(vRnd(i,cut.seed)-.5)*12*Math.sin(Math.PI*t)])}
  return pts
}
function vTearPath(cut,q){
  const pts=vCutPts(cut,q),path=new Path2D()
  const env=i=>Math.sin(Math.PI*(i/30*q))**.65
  pts.forEach(([x,y],i)=>{const yy=y-cut.w*env(i)*(.5+vRnd(i,cut.seed+1));i?path.lineTo(x,yy):path.moveTo(x,yy)})
  for(let i=30;i>=0;i--){const [x,y]=pts[i];path.lineTo(x,y+cut.w*env(i)*(.5+vRnd(i,cut.seed+2)))}
  path.closePath()
  return path
}
function vChip(c,x,y,s,a,alpha,seed){
  if(s<.2||alpha<=0)return
  const p=V_PAL
  c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=vUnit(alpha*.8)
  c.beginPath()
  for(let j=0;j<7;j++){
    const th=j/7*Math.PI*2,rr=s*(.55+vRnd(seed*7+j,21)*.6)
    const px=Math.cos(th)*rr,py=Math.sin(th)*rr*.72
    j?c.lineTo(px,py):c.moveTo(px,py)
  }
  c.closePath()
  c.fillStyle=p[0];c.fill()
  c.globalAlpha=vUnit(alpha*.22);c.fillStyle=p[1];c.fill()
  c.globalAlpha=vUnit(alpha)
  c.strokeStyle=seed%4?p[2]:p[3];c.lineWidth=.6;c.stroke()
  c.restore()
}
function vFracture(c,cut,q,k,alpha,flare){
  if(q<=0||alpha<=0)return
  const p=V_PAL
  c.save();c.translate(cut.x,cut.y);c.rotate(cut.a)
  const r=cut.r,w=cut.w,pts=vCutPts(cut,q)
  const env=i=>Math.sin(Math.PI*(i/30*q))**.65
  c.globalAlpha=alpha*(cut.fillMul??1);c.fillStyle=p[0];c.beginPath()
  pts.forEach(([x,y],i)=>i?c.lineTo(x,y-w*env(i)*(.5+vRnd(i,cut.seed+1))):c.moveTo(x,y))
  for(let i=30;i>=0;i--){const [x,y]=pts[i];c.lineTo(x,y+w*env(i)*(.5+vRnd(i,cut.seed+2)))}
  c.closePath();c.fill();c.globalAlpha=alpha
  c.strokeStyle=p[1];c.lineWidth=2.8+(flare||0)*2.4;c.stroke()
  c.strokeStyle=p[2];c.lineWidth=.9+(flare||0)*.9;c.stroke()
  for(let i=1;i<30;i++){
    const [x,y]=pts[i],side=i%2?1:-1,depth=w*env(i),nx=pts[i+1][0],ny=pts[i+1][1]
    const j1=vRnd(i,cut.seed+6),j2=vRnd(i,cut.seed+16),ex=nx-x
    c.globalAlpha=alpha*(.16+.16*vRnd(i,cut.seed+5))
    c.fillStyle=i%5===0?p[1]:p[0]
    c.beginPath()
    c.moveTo(x,y+side*depth*.50)
    c.lineTo(nx,ny+side*depth*.86)
    c.lineTo(x+ex*(.58+j1*.22),y+side*depth*(1.02+j1*.38))
    c.lineTo(x+ex*(.16+j2*.24),y+side*depth*(1.28+j2*.42))
    c.closePath();c.fill()
  }
  c.globalAlpha=alpha
  for(let i=3;i<29;i+=3){
    const [x,y]=pts[i],side=i%2?1:-1,L=(10+k*9)*(.65+vRnd(i,cut.seed+3))*q
    c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y+side*L*.4);c.lineTo(x-7,y+side*L*.72);c.lineTo(x+4,y+side*L)
    c.strokeStyle=i%3?p[2]:p[4];c.lineWidth=1.1;c.stroke()
    if(k>=3)vChip(c,x+7,y+side*L*.7,3+k*1.5,i,alpha*.8,i)
  }
  c.restore()
}
/* Pass 18: the huge void — baked once per (H,V); per frame it is a pan
   pass + the bake + twinkles. In-game the real platform art draws over
   it (environment() runs after this layer), so the prototype's platform
   re-stroke is not needed here. */
const voidSprites={}
function voidBackdrop(H,V){
  const key=H+'x'+V
  if(voidSprites[key])return voidSprites[key]
  const cw=H*2,ch=V*2,gyC=V+60
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  const q=cv.getContext('2d')
  const p=V_PAL
  const bg=q.createLinearGradient(0,0,0,ch)
  bg.addColorStop(0,'#070614')
  bg.addColorStop(0.55,'#0a0722')
  bg.addColorStop(Math.min(0.98,gyC/ch+0.02),'#0d0824')
  bg.addColorStop(1,'#030209')
  q.fillStyle=bg;q.fillRect(0,0,cw,ch)
  const im=IMG.starfield
  if(im&&im.complete&&im.naturalWidth){
    q.globalAlpha=0.5
    const tw=920,th=tw*im.naturalHeight/im.naturalWidth
    let row=0
    for(let y=0;y<ch;y+=th,row++)
      for(let x=(row%2?-tw/2:0);x<cw;x+=tw)q.drawImage(im,x,y,tw,th)
    q.globalAlpha=1
  }
  const nebs=[[0.24,0.30,0.42,p[1],0.20],[0.72,0.22,0.36,p[5],0.13],[0.55,0.62,0.46,p[1],0.16],[0.16,0.78,0.34,p[2],0.08],[0.86,0.72,0.30,p[1],0.12]]
  for(const [fx,fy,fr,col,al] of nebs){
    const rg=q.createRadialGradient(cw*fx,ch*fy,0,cw*fx,ch*fy,cw*fr)
    rg.addColorStop(0,col);rg.addColorStop(1,'rgba(0,0,0,0)')
    q.globalAlpha=al;q.fillStyle=rg;q.fillRect(0,0,cw,ch)
  }
  q.globalAlpha=1
  for(let i=0;i<150;i++){
    const x=vRnd(i,1801)*cw,y=vRnd(i,1802)*ch
    q.globalAlpha=0.25+0.65*vRnd(i,1803)
    q.fillStyle=i%6===0?p[4]:i%2?p[3]:p[2]
    const ss=1.3+vRnd(i,1804)*2.6
    q.fillRect(x,y,ss,ss*2.4)
  }
  q.globalAlpha=1
  const ab=q.createLinearGradient(0,gyC,0,ch)
  ab.addColorStop(0,'rgba(1,1,6,0.25)');ab.addColorStop(0.25,'rgba(1,1,6,0.62)');ab.addColorStop(1,'rgba(0,0,4,0.88)')
  q.fillStyle=ab;q.fillRect(0,gyC,cw,ch-gyC)
  const crust={x:0,y:0,a:-0.02,r:H*0.97,w:52,bend:1.0,twist:.15,seed:71,fillMul:0.30}
  q.save();q.translate(H,gyC-6);q.scale(1,0.42)
  const cpath=vTearPath(crust,1)
  q.save();q.clip(cpath)
  if(im&&im.complete&&im.naturalWidth)q.drawImage(im,-H*1.15,-190,H*2.3,260)
  q.fillStyle='rgba(2,2,9,0.22)';q.fillRect(-H,-200,H*2,280)
  q.restore()
  vFracture(q,crust,1,3,0.95,0)
  q.restore()
  for(let i=0;i<26;i++){
    const x0=vRnd(i,1811)*cw,y0=gyC+6+vRnd(i,1812)*Math.min(120,Math.max(20,ch-gyC-12))
    const seg=3+(i%3)
    q.strokeStyle=i%3?p[1]:p[2];q.globalAlpha=0.25+0.4*vRnd(i,1813);q.lineWidth=1.1
    q.beginPath();q.moveTo(x0,y0)
    let cxp=x0,cyp=y0
    for(let s2=0;s2<seg;s2++){cxp+=(vRnd(i*7+s2,1814)-0.35)*90;cyp+=(vRnd(i*7+s2,1815)-0.5)*22;q.lineTo(cxp,cyp)}
    q.stroke()
  }
  q.globalAlpha=1
  const rim=(x0,y0,x1,y1,seed)=>{
    const steps=26,horiz=(y1-y0)===0
    q.beginPath()
    for(let s2=0;s2<=steps;s2++){
      const t=s2/steps,wob=Math.sin(t*Math.PI)*7
      const x=x0+(x1-x0)*t+(vRnd(s2,seed)-0.5)*13+(horiz?0:wob*0.4)
      const y=y0+(y1-y0)*t+(vRnd(s2,seed+1)-0.5)*13+(horiz?wob*0.4:0)
      s2?q.lineTo(x,y):q.moveTo(x,y)
    }
    q.strokeStyle=p[1];q.globalAlpha=0.85;q.lineWidth=2.6;q.stroke()
    q.strokeStyle=p[2];q.globalAlpha=0.55;q.lineWidth=0.9;q.stroke()
  }
  const mgn=7
  rim(mgn,mgn+4,cw-mgn,mgn+4,1901)
  rim(mgn,ch-mgn-4,cw-mgn,ch-mgn-4,1911)
  rim(mgn+4,mgn,mgn+4,ch-mgn,1921)
  rim(cw-mgn-4,mgn,cw-mgn-4,ch-mgn,1931)
  q.globalAlpha=1
  for(let i=0;i<22;i++){
    const edge=i%4,t=vRnd(i,1941)
    let x=edge===0?t*cw:edge===1?t*cw:edge===2?10:cw-10
    let y=edge===0?10:edge===1?ch-10:t*ch
    const dx=edge===2?1:edge===3?-1:(vRnd(i,1942)-0.5)*0.8
    const dy=edge===0?1:edge===1?-1:(vRnd(i,1943)-0.5)*0.8
    const L=26+vRnd(i,1944)*60
    q.strokeStyle=i%3?p[2]:p[4];q.globalAlpha=0.5;q.lineWidth=1.1
    q.beginPath();q.moveTo(x,y)
    q.lineTo(x+dx*L*0.45+(vRnd(i,1945)-0.5)*14,y+dy*L*0.45+(vRnd(i,1946)-0.5)*14)
    q.lineTo(x+dx*L,y+dy*L)
    q.stroke()
    if(i%3===0)vChip(q,x+dx*L*0.8,y+dy*L*0.8,4+vRnd(i,1947)*5,i*1.3,0.8,i+3)
  }
  q.globalAlpha=1
  q.globalCompositeOperation='destination-in'
  const vg=q.createLinearGradient(0,0,0,ch)
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(0.07,'rgba(0,0,0,1)')
  vg.addColorStop(0.93,'rgba(0,0,0,1)');vg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=vg;q.fillRect(0,0,cw,ch)
  const hg=q.createLinearGradient(0,0,cw,0)
  hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(0.07,'rgba(0,0,0,1)')
  hg.addColorStop(0.93,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=hg;q.fillRect(0,0,cw,ch)
  q.globalCompositeOperation='source-over'
  voidSprites[key]=cv;return cv
}
function drawHugeVoid(c,z,vis){
  const H=z.H,V=z.V,zx=z.x,cy=z.cy
  const spr=voidBackdrop(H,V)
  if(!spr)return
  const open=vEase(Math.min(1,z.age/0.6))*Math.min(1,Math.max(0,(CAPSTONE_DURATION-z.age)/1.1))
  if(open<=0.01)return
  const flare=z.pulse>0?z.pulse/0.38:0
  c.save()
  c.beginPath();c.rect(zx-H,cy-V,H*2,V*2);c.clip()
  const im=IMG.starfield
  if(im&&im.complete&&im.naturalWidth){
    c.globalCompositeOperation='screen';c.globalAlpha=0.13*vis*open
    const tw=460,th=tw*im.naturalHeight/im.naturalWidth,off=(z.age*6)%tw
    for(let x=zx-H-off;x<zx+H;x+=tw)for(let y=cy-V;y<cy+V;y+=th)c.drawImage(im,x,y,tw,th)
    c.globalCompositeOperation='source-over'
  }
  c.save()
  c.beginPath();c.rect(zx-H-2,cy-V*open,H*2+4,V*2*open);c.clip()
  c.globalAlpha=vis
  c.drawImage(spr,zx-H,cy-V)
  c.restore()
  if(flare>0.02){
    c.globalCompositeOperation='screen';c.globalAlpha=flare*0.20*vis
    c.drawImage(spr,zx-H,cy-V)
    c.globalCompositeOperation='source-over'
    const pt=1-flare,rw=H*(0.25+0.85*pt)
    drawRadial(c,radialSprite('voidpulse',[[0,WASH.void+((1-pt)*0.16)+')'],[1,WASH.void+'0)']]),zx,cy,rw,rw*V/H,(1-pt)*1.0)
  }
  c.restore()
  c.save()
  c.beginPath();c.rect(zx-H,cy-V,H*2,V*2);c.clip()
  for(let i=0;i<42;i++){
    const x=zx+(vRnd(i,2001)*2-1)*H*0.97
    const y=cy+(vRnd(i,2002)*2-1)*V*0.96
    const tw2=.5+.5*Math.sin(z.age*(1.6+vRnd(i,2003)*3)+i*1.93)
    c.globalAlpha=(0.15+0.75*tw2)*(0.5+flare*0.7)*vis*open
    c.fillStyle=i%6===0?V_PAL[4]:i%2?V_PAL[3]:V_PAL[2]
    const ss=1.5+vRnd(i,2004)*2.6
    c.fillRect(x,y,ss,ss*2.4)
  }
  c.restore()
}
/* Pass 12: Penman's dream-sky bake (cover-crop on the moon, feathered). */
const dreamSkySprites={}
function dreamSkySprite(H,V){
  const key=H+'x'+V
  if(dreamSkySprites[key])return dreamSkySprites[key]
  const im=IMG.dsky
  if(!im||!im.complete||!im.naturalWidth)return null
  const cv=document.createElement('canvas');cv.width=H*2;cv.height=V*2
  const q=cv.getContext('2d')
  const tAsp=cv.width/cv.height,sAsp=im.naturalWidth/im.naturalHeight
  let sw=im.naturalWidth,sx=0
  if(sAsp>tAsp){sw=im.naturalHeight*tAsp;sx=Math.max(0,Math.min(im.naturalWidth-sw,im.naturalWidth*0.72-sw/2))}
  q.drawImage(im,sx,0,sw,im.naturalHeight,0,0,cv.width,cv.height)
  q.globalCompositeOperation='destination-in'
  const vg=q.createLinearGradient(0,0,0,cv.height)
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(0.16,'rgba(0,0,0,1)')
  vg.addColorStop(0.84,'rgba(0,0,0,1)');vg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=vg;q.fillRect(0,0,cv.width,cv.height)
  const hg=q.createLinearGradient(0,0,cv.width,0)
  hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(0.14,'rgba(0,0,0,1)')
  hg.addColorStop(0.86,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=hg;q.fillRect(0,0,cv.width,cv.height)
  dreamSkySprites[key]=cv;return cv
}

/* ---------- Pass 20/21 themed backdrops: baked once per (H,V) from the
   class's own kit material; per frame one drawImage. Crossfire keeps the
   field tint (open sky for the gunship); Dream and Void keep their own
   back-layer draws above. ---------- */
const BACKDROPS={
  banana:{custom:'family',alpha:0.88},
  gravity:{img:'bgdOrbital',alpha:0.80,dark:0.10},
  sakura:{img:'bgdSakura',alpha:0.62,dark:0.34},
  fondant:{img:'bgdPenthouse',alpha:0.60,dark:0.38},
  blizzard:{custom:'polar',alpha:0.92},
  bass:{custom:'venue',alpha:0.95},
  debris:{custom:'junk',alpha:0.90},
}
const backdropSprites={}
function backdropFeather(q,w,h){
  q.globalCompositeOperation='destination-in'
  const vg=q.createLinearGradient(0,0,0,h)
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(0.14,'rgba(0,0,0,1)')
  vg.addColorStop(0.86,'rgba(0,0,0,1)');vg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=vg;q.fillRect(0,0,w,h)
  const hg=q.createLinearGradient(0,0,w,0)
  hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(0.12,'rgba(0,0,0,1)')
  hg.addColorStop(0.88,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=hg;q.fillRect(0,0,w,h)
  q.globalCompositeOperation='source-over'
}
function backdropSprite(skinKey,H,V){
  const cfg=BACKDROPS[skinKey];if(!cfg)return null
  const key=skinKey+H+'x'+V
  if(backdropSprites[key])return backdropSprites[key]
  const w=H*2,h=V*2
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const q=cv.getContext('2d')
  if(cfg.img){
    const im=IMG[cfg.img]
    if(!im||!im.complete||!im.naturalWidth)return null
    const tAsp=w/h,sAsp=im.naturalWidth/im.naturalHeight
    let sw=im.naturalWidth,sh=im.naturalHeight,sx=0,sy=0
    if(sAsp>tAsp){sw=sh*tAsp;sx=(im.naturalWidth-sw)/2}
    else{sh=sw/tAsp;sy=(im.naturalHeight-sh)*0.35}
    q.drawImage(im,sx,sy,sw,sh,0,0,w,h)
    if(cfg.dark){q.fillStyle='rgba(5,5,12,'+cfg.dark+')';q.fillRect(0,0,w,h)}
    const bg=q.createLinearGradient(0,h*0.55,0,h)
    bg.addColorStop(0,'rgba(0,0,0,0)');bg.addColorStop(1,'rgba(0,0,0,0.34)')
    q.fillStyle=bg;q.fillRect(0,0,w,h)
  }else if(cfg.custom==='polar'){
    const g=q.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#081a2c');g.addColorStop(0.45,'#173c52')
    g.addColorStop(0.78,'#4d7488');g.addColorStop(1,'#8fb2bd')
    q.fillStyle=g;q.fillRect(0,0,w,h)
    const aur=IMG.bgdAuroraSky
    if(aur&&aur.complete&&aur.naturalWidth){
      q.globalCompositeOperation='screen';q.globalAlpha=0.85
      q.drawImage(aur,-w*0.06,-h*0.04,w*1.12,h*0.52)
      q.globalCompositeOperation='source-over';q.globalAlpha=1
    }
    const berg=IMG.berg
    if(berg&&berg.complete&&berg.naturalWidth){
      q.globalAlpha=0.55;q.drawImage(berg,-w*0.10,h*0.66,w*0.52,h*0.36)
      q.globalAlpha=0.45;q.drawImage(berg,w*0.60,h*0.70,w*0.48,h*0.32)
      q.globalAlpha=1
    }
    const dg=q.createLinearGradient(0,h*0.5,0,h)
    dg.addColorStop(0,'rgba(4,12,20,0)');dg.addColorStop(1,'rgba(4,12,20,0.30)')
    q.fillStyle=dg;q.fillRect(0,0,w,h)
  }else if(cfg.custom==='venue'){
    const g=q.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#03050c');g.addColorStop(0.55,'#0a1122');g.addColorStop(1,'#04060b')
    q.fillStyle=g;q.fillRect(0,0,w,h)
    const aur=IMG.aurora
    if(aur&&aur.complete&&aur.naturalWidth){
      q.globalCompositeOperation='screen'
      q.globalAlpha=0.17;q.drawImage(aur,w*0.04,-h*0.22,w*0.44,w*0.44)
      q.globalAlpha=0.13;q.drawImage(aur,w*0.54,-h*0.16,w*0.40,w*0.40)
      q.globalAlpha=0.07;q.drawImage(aur,w*0.30,h*0.10,w*0.38,w*0.38)
      q.globalCompositeOperation='source-over';q.globalAlpha=1
    }
    const hz=q.createLinearGradient(0,h*0.52,0,h*0.78)
    hz.addColorStop(0,'rgba(160,190,230,0)');hz.addColorStop(0.5,'rgba(160,190,230,0.07)');hz.addColorStop(1,'rgba(160,190,230,0)')
    q.fillStyle=hz;q.fillRect(0,0,w,h)
    q.fillStyle='#01020a'
    q.beginPath();q.moveTo(0,h)
    for(let x=0;x<=w;x+=14){
      const r=13+9*Math.abs(Math.sin(x*0.11)*0.7+Math.sin(x*0.031)*0.5)
      q.arc(x,h+4,r,Math.PI,0)
    }
    q.lineTo(w,h);q.closePath();q.fill()
  }else if(cfg.custom==='junk'){
    const g=q.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#150e20');g.addColorStop(0.55,'#241329');g.addColorStop(1,'#0f0812')
    q.fillStyle=g;q.fillRect(0,0,w,h)
    const band=IMG.bgdSkyline
    if(band&&band.complete&&band.naturalWidth){
      q.globalAlpha=0.95;q.drawImage(band,0,h*0.16,w,h*0.34)
      q.globalAlpha=0.30;q.save();q.translate(w,0);q.scale(-1,1)
      q.drawImage(band,0,h*0.44,w,h*0.27);q.restore();q.globalAlpha=1
      const dg=q.createLinearGradient(0,h*0.35,0,h)
      dg.addColorStop(0,'rgba(8,4,12,0)');dg.addColorStop(1,'rgba(8,4,12,0.42)')
      q.fillStyle=dg;q.fillRect(0,0,w,h)
    }
  }else if(cfg.custom==='family'){
    /* Pass 21 + 25: family picnic — painted pastel base (Pass 25 grade)
       + the REAL body sprites composed as softened scenery; Kujipen and
       Pinkypen are live bobbers, not baked. */
    const bodyKeys=['p0','p1','p2','p3','p4','p5','p6','p7','p8','p9']
    if(bodyKeys.some(k=>{const im=IMG[k];return !im||!im.complete||!im.naturalWidth}))return null
    const u=w/1000
    const sky=q.createLinearGradient(0,0,0,h*0.62)
    sky.addColorStop(0,'#9fcdf6');sky.addColorStop(0.32,'#c3e2fa')
    sky.addColorStop(0.58,'#ffe9f4');sky.addColorStop(0.82,'#fff0cd')
    sky.addColorStop(1,'#ffedbe')
    q.fillStyle=sky;q.fillRect(0,0,w,h)
    const sun=q.createRadialGradient(w*0.15,h*0.09,8,w*0.15,h*0.09,w*0.30)
    sun.addColorStop(0,'rgba(255,246,200,0.85)');sun.addColorStop(1,'rgba(255,246,200,0)')
    q.fillStyle=sun;q.fillRect(0,0,w,h*0.55)
    const wash=q.createLinearGradient(0,0,w*0.7,h*0.6)
    wash.addColorStop(0,'rgba(255,216,150,0.13)');wash.addColorStop(1,'rgba(255,216,150,0)')
    q.fillStyle=wash;q.fillRect(0,0,w,h*0.62)
    for(const pass of [0,1]){
      for(const cl of [[0.30,0.070,1.0],[0.63,0.042,0.8],[0.84,0.105,1.15],[0.07,0.165,0.7],[0.47,0.135,0.55],[0.93,0.028,0.6]]){
        const cxp=cl[0]*w,cyp=cl[1]*h+(pass===0?5*u*cl[2]:0),s=cl[2]*u
        q.fillStyle=pass===0?'rgba(168,182,222,0.30)':(cl[2]<0.7?'rgba(255,255,255,0.34)':'rgba(255,255,255,0.55)')
        for(const b of [[0,0,52],[40,7,38],[-42,9,34],[6,-13,34]]){
          q.beginPath();q.ellipse(cxp+b[0]*s,cyp+b[1]*s,b[2]*s,b[2]*0.52*s,0,0,6.29);q.fill()
        }
      }
    }
    const dotCols=['#ff9fb8','#ffd98a','#a8d8ff','#b5e6a2','#e3c2ff']
    for(const sw of [[0.02,0.015,0.50,0.115],[0.50,0.115,0.98,0.015]]){
      for(let i=0;i<=14;i++){
        const t=i/14,ix=1-t
        const px=ix*ix*sw[0]*w+2*ix*t*(sw[0]+sw[2])/2*w+t*t*sw[2]*w
        const py=ix*ix*sw[1]*h+2*ix*t*(sw[1]+sw[3])/2*h+t*t*sw[3]*h+Math.sin(t*Math.PI)*h*0.028
        q.fillStyle=dotCols[i%5];q.globalAlpha=0.5
        q.beginPath();q.arc(px,py,4.6*u,0,6.29);q.fill()
      }
    }
    q.globalAlpha=1
    const hillG=q.createLinearGradient(0,h*0.42,0,h*0.58)
    hillG.addColorStop(0,'#c9edbe');hillG.addColorStop(1,'#a3d198')
    q.fillStyle=hillG
    q.beginPath();q.moveTo(0,h*0.52)
    q.bezierCurveTo(w*0.25,h*0.435,w*0.38,h*0.55,w*0.58,h*0.50)
    q.bezierCurveTo(w*0.78,h*0.45,w*0.88,h*0.53,w,h*0.49)
    q.lineTo(w,h);q.lineTo(0,h);q.closePath();q.fill()
    const hzBand=q.createLinearGradient(0,h*0.47,0,h*0.57)
    hzBand.addColorStop(0,'rgba(255,246,224,0)');hzBand.addColorStop(1,'rgba(255,246,224,0.16)')
    q.fillStyle=hzBand;q.fillRect(0,h*0.47,w,h*0.10)
    const gr=q.createLinearGradient(0,h*0.52,0,h)
    gr.addColorStop(0,'#a3d696');gr.addColorStop(0.35,'#89c67c');gr.addColorStop(1,'#639e56')
    q.fillStyle=gr;q.fillRect(0,h*0.545,w,h*0.455)
    const grnd=splatRand(777)
    for(let i=0;i<14;i++){
      const px2=grnd()*w,py2=h*(0.57+grnd()*0.40),pr=(26+grnd()*62)*u
      q.fillStyle=grnd()<0.6?'rgba(58,105,50,0.10)':'rgba(205,240,180,0.08)'
      q.beginPath();q.ellipse(px2,py2,pr,pr*0.36,0,0,6.29);q.fill()
    }
    const pool=q.createRadialGradient(w*0.34,h*0.66,6,w*0.34,h*0.66,w*0.30)
    pool.addColorStop(0,'rgba(255,240,190,0.13)');pool.addColorStop(1,'rgba(255,240,190,0)')
    q.fillStyle=pool;q.fillRect(0,h*0.52,w,h*0.48)
    q.lineWidth=Math.max(1,1.1*u);q.lineCap='round'
    for(let i=0;i<430;i++){
      const px2=grnd()*w,py2=h*(0.555+grnd()*0.435),bl=(2.6+grnd()*4.4)*u,lean=(grnd()*2-1)*1.6*u
      const tone=grnd()
      q.strokeStyle=tone<0.45?'rgba(64,120,56,0.28)':tone<0.8?'rgba(140,195,120,0.25)':'rgba(196,236,175,0.22)'
      q.beginPath();q.moveTo(px2,py2);q.lineTo(px2+lean,py2-bl);q.stroke()
    }
    q.fillStyle='rgba(96,160,90,0.30)'
    for(const cb of [[0.0,0.0,120],[0.09,0.02,74],[1.0,0.0,120],[0.91,0.02,74]]){
      q.beginPath();q.ellipse(cb[0]*w,cb[1]*h,cb[2]*u,cb[2]*0.55*u,0,0,6.29);q.fill()
    }
    if(IMG.banana&&IMG.banana.complete&&IMG.banana.naturalWidth){
      for(const hb of [[0.045,0.075,0.55],[0.955,0.075,-0.55]]){
        q.save();q.globalAlpha=0.5;q.translate(hb[0]*w,hb[1]*h);q.rotate(hb[2])
        q.drawImage(IMG.banana,-21*u,-13*u,42*u,26*u);q.restore()
      }
    }
    q.globalAlpha=1
    const bx=w*0.285,bw2=w*0.43,by=h*0.580,bh2=h*0.112
    q.fillStyle='rgba(40,70,35,0.22)'
    q.beginPath();q.ellipse(w*0.5,by+bh2*0.58,bw2*0.55,bh2*0.66,0,0,6.29);q.fill()
    q.save()
    q.beginPath();q.roundRect(bx,by,bw2,bh2,14*u);q.clip()
    q.fillStyle='#f7ccd8';q.fillRect(bx,by,bw2,bh2)
    q.fillStyle='rgba(255,255,255,0.38)'
    for(let i=0;i<8;i+=2)q.fillRect(bx+i*bw2/8,by,bw2/8,bh2)
    q.fillStyle='rgba(226,110,140,0.16)'
    for(let i=0;i<4;i+=2)q.fillRect(bx,by+i*bh2/4,bw2,bh2/4)
    q.restore()
    q.strokeStyle='rgba(255,255,255,0.5)';q.lineWidth=2
    q.beginPath();q.roundRect(bx,by,bw2,bh2,14*u);q.stroke()
    const bsh=q.createLinearGradient(bx,by,bx+bw2,by+bh2)
    bsh.addColorStop(0,'rgba(255,255,255,0.07)');bsh.addColorStop(1,'rgba(150,50,80,0.08)')
    q.fillStyle=bsh
    q.beginPath();q.roundRect(bx,by,bw2,bh2,14*u);q.fill()
    const FAM_SPOTS=[
      ['p6',0.135,0.600,0.168,true,0.85],
      ['p7',0.875,0.600,0.168,true,0.85],
      ['p3',0.315,0.606,0.092,true,0.88],
      ['p5',0.715,0.600,0.132,true,0.88],
      ['p4',0.420,0.620,0.148,true,0.90],
      ['p0',0.335,0.674,0.152,true,0.96],
      ['p1',0.645,0.674,0.148,true,0.96],
      ['p9',0.945,0.666,0.076,true,0.95],
      ['p2',0.500,0.684,0.076,false,0.96],
      ['p8',0.055,0.666,0.084,false,0.95],
    ]
    for(const s of FAM_SPOTS){
      q.fillStyle='rgba(35,60,30,0.13)'
      q.beginPath();q.ellipse(s[1]*w,s[2]*h+5*u,s[3]*w*0.50,9.5*u,0,0,6.29);q.fill()
      q.fillStyle='rgba(35,60,30,0.20)'
      q.beginPath();q.ellipse(s[1]*w,s[2]*h+4*u,s[3]*w*0.38,6.5*u,0,0,6.29);q.fill()
    }
    q.save()
    q.filter='saturate(0.82) brightness(1.07) contrast(0.95)'
    for(const s of FAM_SPOTS){
      if(!s[4])continue
      const im=IMG[s[0]],dw=s[3]*w,dh=dw*im.naturalHeight/im.naturalWidth
      q.globalAlpha=s[5]
      q.drawImage(im,s[1]*w-dw/2,s[2]*h-dh,dw,dh)
    }
    q.restore();q.globalAlpha=1
    q.fillStyle='rgba(255,255,255,0.55)'
    for(let i=0;i<3;i++){
      q.beginPath();q.arc(w*(0.360-i*0.015),h*(0.500-i*0.018),(3+i*1.6)*u,0,6.29);q.fill()
    }
    if(IMG.banana&&IMG.banana.complete&&IMG.banana.naturalWidth){
      for(const pb of [[0.438,0.660,0.4,30],[0.578,0.652,-0.3,25]]){
        q.save();q.globalAlpha=0.85;q.translate(pb[0]*w,pb[1]*h);q.rotate(pb[2])
        q.drawImage(IMG.banana,-pb[3]*u/2,-pb[3]*u*0.31,pb[3]*u,pb[3]*u*0.62);q.restore()
      }
    }
    q.globalAlpha=1
    const hz=q.createLinearGradient(0,0,0,h)
    hz.addColorStop(0,'rgba(255,241,248,0.09)');hz.addColorStop(0.5,'rgba(255,241,248,0.04)')
    hz.addColorStop(0.85,'rgba(24,34,24,0)');hz.addColorStop(1,'rgba(24,34,24,0.20)')
    q.fillStyle=hz;q.fillRect(0,0,w,h)
  }
  backdropFeather(q,w,h)
  backdropSprites[key]=cv;return cv
}
const FAMILY_BOBBERS=[
  {k:'p2',fx:0.500,fb:0.684,fw:0.076,ph:0.0},
  {k:'p8',fx:0.055,fb:0.666,fw:0.084,ph:2.1},
]
const familySoftCache={}
function familySoft(k){
  if(familySoftCache[k])return familySoftCache[k]
  const im=IMG[k];if(!im||!im.complete||!im.naturalWidth)return null
  const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight
  const q=cv.getContext('2d')
  q.filter='saturate(0.82) brightness(1.07) contrast(0.95)'
  q.drawImage(im,0,0)
  familySoftCache[k]=cv;return cv
}
const fieldSprites={}
function fieldSprite(skinKey){
  if(fieldSprites[skinKey])return fieldSprites[skinKey]
  const wash=WASH[skinKey],cv=document.createElement('canvas');cv.width=cv.height=256
  const q=cv.getContext('2d')
  const vg=q.createLinearGradient(0,0,0,256)
  vg.addColorStop(0,wash+'0)');vg.addColorStop(0.22,wash+'0.125)')
  vg.addColorStop(0.5,wash+'0.15)');vg.addColorStop(0.78,wash+'0.125)')
  vg.addColorStop(1,wash+'0)')
  q.fillStyle=vg;q.fillRect(0,0,256,256)
  q.globalCompositeOperation='destination-in'
  const hg=q.createLinearGradient(0,0,256,0)
  hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(0.22,'rgba(0,0,0,1)')
  hg.addColorStop(0.78,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)')
  q.fillStyle=hg;q.fillRect(0,0,256,256)
  fieldSprites[skinKey]=cv;return cv
}
function drawFieldVolume(c,z,vis){
  const H=z.H,V=z.V,cy=z.cy
  const bd=BACKDROPS[z.skin]?backdropSprite(z.skin,H,V):null
  if(bd){
    c.save();c.globalAlpha=BACKDROPS[z.skin].alpha*vis
    c.drawImage(bd,z.x-H,cy-V,H*2,V*2)
    c.restore()
    if(z.skin==='banana'){
      for(const B of FAMILY_BOBBERS){
        const im=familySoft(B.k);if(!im)continue
        const dw=B.fw*H*2,dh=dw*im.height/im.width
        const bobY=Math.sin(z.age*1.7+B.ph)*3
        c.save();c.globalAlpha=BACKDROPS.banana.alpha*vis*0.96
        c.drawImage(im,z.x-H+B.fx*H*2-dw/2,(cy-V)+B.fb*V*2-dh+bobY,dw,dh)
        c.restore()
      }
    }
    return
  }
  c.save();c.globalAlpha=vis
  c.drawImage(fieldSprite(z.skin),z.x-H,cy-V,H*2,V*2)
  c.restore()
}
function zoneWash(c,z,alphaMul){
  // Baked radial pool (prototype created this gradient per frame).
  const R=z.H
  drawRadial(c,radialSprite('wash:'+z.skin,[[0,WASH[z.skin]+(0.20*alphaMul)+')'],[0.72,WASH[z.skin]+(0.11*alphaMul)+')'],[1,WASH[z.skin]+'0)']]),z.x,z.gy,R,R*0.16,1)
}

/* ---------- Pengy: the giant stacked entremet cake (her V/D stack) ---------- */
const CAKE_IMGS=['layerwide','layermid','layernarrow','layernarrow','layernarrow']
const CAKE_W=[246,204,167,134,103]
const CAKE_STEP=0.86
let _cakeGeom=null
function cakeGeom(){
  if(_cakeGeom)return _cakeGeom
  const layers=[];let base=0
  for(let k=0;k<CAKE_W.length;k++){
    const img=IMG[CAKE_IMGS[k]]
    const h=img&&img.naturalWidth?CAKE_W[k]*img.naturalHeight/img.naturalWidth:CAKE_W[k]*0.5
    layers.push({img,w:CAKE_W[k],h,base})
    base+=h*(k<CAKE_W.length-1?CAKE_STEP:1)
  }
  return _cakeGeom={layers,totalH:base}
}
/* ---------- Pen Ah: the AC-130 gunship (Pass 9) ---------- */
const ORBIT_T=16,SHELL_T=0.34
const GUNS={g105:{u:-0.245,v:0.134},g40:{u:0.065,v:0.090},g25:{u:0.359,v:0.068}}
function ac130State(z){
  const H=z.H,th=(z.age%ORBIT_T)/ORBIT_T*Math.PI*2
  const co=Math.cos(th),s=Math.sin(th),vx=-Math.sin(th)
  return {x:z.x+co*H*0.52,y:z.gy-322+s*20,
          sc:s>0?1.0:0.80,dir:vx<0?-1:1,alpha:s>0?0.98:0.66,
          bank:0.20*co}
}
function gunPos(st,g){
  const Wd=330*st.sc,px=g.u*Wd,py=g.v*Wd
  const cb=Math.cos(st.bank),sb=Math.sin(st.bank)
  return {x:st.x+st.dir*(cb*px-sb*py),y:st.y+(sb*px+cb*py)}
}
function spawnShellBurst(z,x,y,big){
  if(z.parts.length<460)z.parts.push({kind:'ambBurst',x,y:y-(big?12:6),s:big?125:56,t:0,life:big?0.42:0.30})
  const n=big?6:3
  for(let i=0;i<n;i++){
    if(z.parts.length>460)break
    z.parts.push({kind:'eruptBit',img:Math.random()<0.5?'krock':'kstone',x:x+(Math.random()*30-15),y:y-4,surfY:y+4,
      vx:(Math.random()*2-1)*(big?175:120),vy:-160-Math.random()*(big?300:200),grav:2500,
      rot:Math.random()*6.28,vr:(Math.random()*2-1)*9,
      w:big?15+Math.random()*9:10+Math.random()*6,h:big?13+Math.random()*8:9+Math.random()*5,t:0,life:0.9})
  }
}
function updateGunship(g,z,dt,inside,remain){
  const st=ac130State(z)
  if(remain<=SHELL_T+1e-4&&z.age+remain<=CAPSTONE_DURATION+1e-4&&z.salvoFor!==z.ticks){
    z.salvoFor=z.ticks
    const gp=gunPos(st,GUNS.g105)
    let fired=false
    for(const m of g.enemies){
      if(m.hp<=0||m.hidden||!inside(m))continue
      z.flyers.push({kind:'shell105',age:0,dur:remain,sx:gp.x,sy:gp.y,tx:m.x+(Math.random()*16-8),ty:m.y-4,arc:64+Math.random()*26})
      fired=true
    }
    if(fired){z.recoil=0.25
      z.flashes.push({x:gp.x,y:gp.y,rot:Math.atan2(140,st.dir*320),s:66,t:0,life:0.13})}
  }
  if(z.b40==null)z.b40=1.0
  z.b40-=dt
  if(z.b40<=0&&remain>0.38&&z.age>0.6){
    z.b40=1.15+Math.random()*1.35
    const gp=gunPos(st,GUNS.g40)
    const inMobs=g.enemies.filter(m=>m.hp>0&&!m.hidden&&inside(m))
    let tx,ty
    if(inMobs.length){const cm=inMobs[(Math.random()*inMobs.length)|0];tx=cm.x+(Math.random()*96-48);ty=cm.y-4}
    else{tx=z.x+(Math.random()*2-1)*z.H*0.8;ty=z.gy-4}
    const dur=Math.max(0.18,Math.hypot(tx-gp.x,ty-gp.y)/1250)
    for(let j=0;j<2;j++)
      z.flyers.push({kind:'shell40',age:-j*0.09,dur,sx:gp.x,sy:gp.y,tx:tx+(Math.random()*36-18),ty,arc:44})
    z.flashes.push({x:gp.x,y:gp.y,rot:Math.atan2(ty-gp.y,tx-gp.x),s:38,t:0,life:0.10})
  }
  if(z.b25==null)z.b25=2.2
  z.b25-=dt
  if(z.b25<=0&&remain>0.38&&z.age>0.6){
    z.b25=2.7+Math.random()*2.3
    const gp=gunPos(st,GUNS.g25)
    const gx=z.x+(Math.random()*2-1)*z.H*0.72
    for(let j=0;j<7;j++){
      const tx=gx+(Math.random()*130-65),ty=z.gy-6
      z.flyers.push({kind:'shell25',age:-j*0.035,dur:Math.max(0.12,Math.hypot(tx-gp.x,ty-gp.y)/1500),sx:gp.x,sy:gp.y,tx,ty,arc:6})
    }
    z.flashes.push({x:gp.x,y:gp.y,rot:Math.atan2(z.gy-gp.y,gx-gp.x),s:30,t:0,life:0.16})
  }
  for(const f of z.flyers){
    f.age+=dt
    if(f.age>=f.dur&&!f.done){
      f.done=true
      if(f.kind==='shell105')spawnShellBurst(z,f.tx,f.ty,true)
      else if(f.kind==='shell40')spawnShellBurst(z,f.tx,f.ty,false)
      else if(f.kind==='shell25'&&z.parts.length<460)
        z.parts.push({kind:'ambBurst',x:f.tx,y:f.ty-3,s:15+Math.random()*7,t:0,life:0.22})
    }
  }
  z.flyers=z.flyers.filter(f=>f.age<f.dur)
}
function drawGunship(c,z,vis){
  const st=ac130State(z)
  const Wd=330*st.sc,Hd=Wd*305/920
  const rec=z.recoil>0?z.recoil/0.25:0
  c.save();c.globalAlpha=st.alpha*vis
  c.translate(st.x-st.dir*rec*7,st.y-rec*3);c.scale(st.dir,1);c.rotate(st.bank)
  c.fillStyle='rgba(235,228,238,0.13)'
  for(const pu of [0.09,0.17]){c.beginPath();c.ellipse(pu*Wd,-0.005*Wd,Wd*0.016,Hd*0.42,0,0,6.29);c.fill()}
  const im=IMG.ac130
  if(im.complete&&im.naturalWidth)c.drawImage(im,-Wd/2,-Hd/2,Wd,Hd)
  c.restore()
}
/* ---------- Scoopen: corner arc-fan speaker arrays (Pass 19) ---------- */
const BASS_FRONT_T=0.34
const BASS_CABS=5,BASS_CAB_W=76,BASS_CAB_H=122
const BASS_ARC_CX=-260,BASS_ARC_CY=-190,BASS_ARC_R=430
const BASS_TH0=15*Math.PI/180,BASS_DTH=8.25*Math.PI/180
const BASS_RIG_OX=48,BASS_RIG_OY=148
const BASS_LAND=[-0.60,-0.30,0.02,0.36,0.72]
function bassLayout(){
  const cabs=[]
  for(let i=0;i<BASS_CABS;i++){
    const th=BASS_TH0+i*BASS_DTH
    const cx=BASS_RIG_OX+BASS_ARC_CX+Math.cos(th)*BASS_ARC_R
    const cy=BASS_RIG_OY+BASS_ARC_CY+Math.sin(th)*BASS_ARC_R
    const ax=Math.sin(th),ay=Math.cos(th)
    cabs.push({x:cx,y:cy,th,rot:th,ax,ay,mx:cx+ax*50,my:cy+ay*50})
  }
  return {cabs,mid:cabs[2],bottom:cabs[BASS_CABS-1]}
}
let _bassArrayCv=null
function bassArraySprite(){
  if(_bassArrayCv)return _bassArrayCv
  const im=IMG.speaker
  if(!im||!im.complete||!im.naturalWidth)return null
  const L=bassLayout()
  const cvv=document.createElement('canvas');cvv.width=292;cvv.height=384
  const g=cvv.getContext('2d'),ox=16,oy=16
  const c0=L.cabs[0],c1=L.cabs[1]
  g.strokeStyle='#23262e';g.lineWidth=6
  g.beginPath();g.moveTo(ox+2,oy+2);g.lineTo(ox+c1.x-6,oy+c1.y-BASS_CAB_H/2+8);g.stroke()
  g.fillStyle='#14161c'
  g.save();g.translate(ox+c0.x-30,oy+4);g.rotate(-0.05);g.fillRect(-95,-5,190,9);g.restore()
  g.fillStyle='#23262e'
  g.fillRect(ox+c0.x-34,oy+6,6,Math.max(4,c0.y-BASS_CAB_H/2-4))
  g.fillRect(ox+c0.x+28,oy+6,6,Math.max(4,c0.y-BASS_CAB_H/2-4))
  for(let i=L.cabs.length-1;i>=0;i--){
    const cab=L.cabs[i]
    g.save();g.translate(ox+cab.x,oy+cab.y);g.rotate(cab.rot)
    g.drawImage(im,-BASS_CAB_W/2,-BASS_CAB_H/2,BASS_CAB_W,BASS_CAB_H);g.restore()
  }
  _bassArrayCv={cv:cvv,ox,oy}
  return _bassArrayCv
}
function bassArrays(z){
  const H=z.H,V=z.V,cy=z.cy,L=bassLayout()
  return [-1,1].map(side=>{
    const cornerX=z.x+side*H,cornerY=cy-V,inw=-side
    const cabs=L.cabs.map(cab=>({
      cx:cornerX+inw*cab.x,cy:cornerY+cab.y,rot:-side*cab.rot,
      mx:cornerX+inw*cab.mx,my:cornerY+cab.my,
      ax:inw*cab.ax,ay:cab.ay}))
    const mid=cabs[2],bot=cabs[BASS_CABS-1]
    return {side,hx:cornerX,hy:cornerY,rot:0,cabs,
            ox:mid.mx,oy:mid.my,bx:bot.mx,by:bot.my,dx:mid.ax,dy:mid.ay}
  })
}
function bassArcPts(z,A,cab,i){
  const H=z.H
  const ex=z.x-A.side*BASS_LAND[i]*H,ey=z.gy-4
  const mx=cab.mx,my=cab.my
  const chord=Math.hypot(ex-mx,ey-my)
  let arm=chord*0.42
  if(cab.ay>0.05)arm=Math.min(arm,(ey-14-my)/cab.ay)
  arm=Math.max(30,arm)
  let kx=mx+cab.ax*arm;const ky=my+cab.ay*arm
  kx=Math.max(z.x-H+8,Math.min(z.x+H-8,kx))
  const pts=[],N=48
  for(let j=0;j<=N;j++){
    const t=j/N,u=1-t
    pts.push({x:u*u*mx+2*u*t*kx+t*t*ex,y:u*u*my+2*u*t*ky+t*t*ey})
  }
  const cum=[0]
  for(let j=1;j<=N;j++)cum.push(cum[j-1]+Math.hypot(pts[j].x-pts[j-1].x,pts[j].y-pts[j-1].y))
  return {pts,cum,len:cum[N]}
}
function bassArcPos(arc,d){
  const pts=arc.pts,cum=arc.cum
  d=Math.max(0,Math.min(arc.len,d))
  let j=1;while(j<cum.length-1&&cum[j]<d)j++
  const seg=(cum[j]-cum[j-1])||1,s=(d-cum[j-1])/seg
  const x=pts[j-1].x+(pts[j].x-pts[j-1].x)*s,y=pts[j-1].y+(pts[j].y-pts[j-1].y)*s
  const tx=pts[j].x-pts[j-1].x,ty=pts[j].y-pts[j-1].y,tl=Math.hypot(tx,ty)||1
  return {x,y,tx:tx/tl,ty:ty/tl}
}
function updateBassFronts(g,z,dt){
  if(!z.fronts)z.fronts=[]
  if(z.bassPump>0)z.bassPump=Math.max(0,z.bassPump-dt*3.0)
  const arrs=bassArrays(z)
  const frac=z.age%CAPSTONE_TICK,remain=CAPSTONE_TICK-frac
  if(remain<=BASS_FRONT_T+1e-4&&z.age+remain<=CAPSTONE_DURATION+1e-4&&z.frontFor!==z.ticks){
    z.frontFor=z.ticks
    for(const A of arrs)A.cabs.forEach((cab,i)=>{
      const arc=bassArcPts(z,A,cab,i)
      z.fronts.push({arc,dist:0,speed:arc.len/remain,t:0,life:remain+0.30,mini:false,maxD:arc.len})
      z.flashes.push({x:cab.mx,y:cab.my,rot:Math.atan2(cab.ay,cab.ax),s:84,t:0,life:0.13})
    })
    z.bassPump=1
  }
  if(z.bassThump==null)z.bassThump=1.3
  z.bassThump-=dt
  if(z.bassThump<=0&&remain>0.55&&z.age>0.7&&z.age<CAPSTONE_DURATION-0.6){
    z.bassThump=1.9+Math.random()*0.6
    for(const A of arrs){
      const arc=bassArcPts(z,A,A.cabs[2],2)
      z.fronts.push({arc,dist:0,speed:arc.len*0.55/0.42,t:0,life:0.58,mini:true,maxD:arc.len*0.55})
    }
    z.bassPump=Math.max(z.bassPump||0,0.5)
  }
  for(const f of z.fronts){
    f.t+=dt;f.dist+=f.speed*dt
    if(f.dist>=f.maxD){f.dist=f.maxD;if(f.t<f.life-0.28)f.t=f.life-0.28}
    const hd=bassArcPos(f.arc,f.dist)
    if(hd.y>z.gy+46)f.t=f.life
    if(Math.random()<(f.mini?0.6:0.3)){
      const off=(Math.random()*2-1)*(f.mini?80:150)
      if(z.parts.length<440)z.parts.push({kind:'bassdust',x:hd.x-hd.ty*off,y:hd.y+hd.tx*off,
        vx:hd.tx*60+(Math.random()*30-15),vy:hd.ty*60+14,s:20+Math.random()*22,t:0,life:0.55+Math.random()*0.3})
    }
  }
  z.fronts=z.fronts.filter(f=>f.t<f.life)
}
const bassShimCache={}
function bassShimmerSprite(z){
  const H=z.H,V=z.V,key=H+'x'+V
  if(bassShimCache[key])return bassShimCache[key]
  const im=IMG.aurora
  if(!im||!im.complete||!im.naturalWidth)return null
  const cvv=document.createElement('canvas');cvv.width=H*2;cvv.height=V*2
  const g=cvv.getContext('2d')
  const topY=z.cy-V,leftX=z.x-H
  // arcs are zone-relative: bake against a canonical zone at origin
  const canon={...z,x:0,cy:0,gy:60}
  for(const A of bassArrays(canon))A.cabs.forEach((cab,i)=>{
    const arc=bassArcPts(canon,A,cab,i)
    for(let d=26;d<arc.len;d+=46){
      const p=bassArcPos(arc,d)
      g.save();g.globalAlpha=0.055;g.translate(p.x-leftX+ z.x,p.y-topY+z.cy)
      g.rotate(Math.atan2(p.tx,-p.ty));g.drawImage(im,-84,-34,168,68);g.restore()
    }
    g.save();g.globalAlpha=0.10;g.translate(cab.mx-leftX+z.x,cab.my-topY+z.cy)
    g.rotate(Math.atan2(cab.ax,-cab.ay));g.drawImage(im,-70,-30,140,60);g.restore()
  })
  bassShimCache[key]={cv:cvv}
  return bassShimCache[key]
}
function drawBassArray(c,z,A,vis){
  const sp=bassArraySprite();if(!sp)return
  const pump=Math.max(z.pulse>0?z.pulse/0.38:0,z.bassPump||0)
  const sway=Math.sin(z.age*0.8+(A.side>0?2.1:0))*0.014
  c.save();c.globalAlpha=0.97*vis
  c.translate(A.hx,A.hy);if(A.side>0)c.scale(-1,1);c.rotate(sway)
  const ps=1+pump*0.028;c.scale(ps,ps)
  c.drawImage(sp.cv,-sp.ox,-sp.oy);c.restore()
  if(pump>0.03)
    drawSpriteBlend(c,IMG.burst,A.ox,A.oy,210,58,pump*0.45*vis,Math.atan2(A.by-A.oy,A.bx-A.ox),false)
}
function drawBassFronts(c,z,vis){
  if(!z.fronts)return
  for(const f of z.fronts){
    const a=Math.min(1,f.t/0.05)*Math.min(1,(f.life-f.t)/0.28)*(f.mini?0.38:0.95)*vis
    if(a<=0.01)continue
    const L=f.mini?230:300+Math.min(320,f.dist*0.35),TH=f.mini?52:100
    for(const tb of [[64,0.84,0.25],[30,0.92,0.45]]){
      if(f.dist-tb[0]<=0)continue
      const p=bassArcPos(f.arc,f.dist-tb[0])
      drawSpriteBlend(c,IMG.aurora,p.x,p.y,L*tb[1],TH*0.8*tb[1],a*tb[2],Math.atan2(p.tx,-p.ty),false)
    }
    const hd=bassArcPos(f.arc,f.dist)
    const rot=Math.atan2(hd.tx,-hd.ty)
    drawSpriteBlend(c,IMG.aurora,hd.x,hd.y,L,TH,a*0.60,rot,false)
    drawSpriteBlend(c,IMG.aurora,hd.x+hd.tx*8,hd.y+hd.ty*8,L*0.8,TH*0.42,a*0.85,rot,false)
  }
  if(z.pulse>0){
    const pt=1-z.pulse/0.38
    drawSpriteBlend(c,IMG.burst,z.x,z.gy-120,150+pt*240,90+pt*130,(1-pt)*0.5*vis,0,false)
  }
}

/* ---------- Slam objects (gravity crystals / Pinkypen debris ladder) ---------- */
const FALL_T=0.30
const DEBRIS_OBJ={
  iphone:{w:24,h:58},pawn:{w:30,h:50},textbook:{w:34,h:36},
  knight:{w:30,h:52},rook:{w:30,h:52},bishop:{w:26,h:58},
  thinkpad:{w:54,h:40},encyc:{w:44,h:45},junkrock:{w:58,h:25},
  queen:{w:27,h:60},king:{w:26,h:62},bookshelf:{w:44,h:53},
  nzxt:{w:46,h:55},bookcase:{w:40,h:64},taxi:{w:80,h:28},
  tank:{w:78,h:27},hdb:{w:60,h:56},bus:{w:84,h:31},mrt:{w:90,h:16},
}
const DEBRIS_RUNGS=[
  ['iphone','pawn','textbook'],
  ['knight','rook','bishop'],
  ['thinkpad','encyc','junkrock'],
  ['queen','king','bookshelf'],
  ['nzxt','bookcase','taxi','tank','hdb','bus'],
]
const DEBRIS_FLOATERS=Object.keys(DEBRIS_OBJ)
let lastOrbiterImg=null
const SLAM={
  gravity:{n:3,bossN:4,pick(){const s=19+Math.random()*13;return {img:'frag',w:s,h:s}}},
  debris:{n:2,bossN:3,pick(z,m){const ri=Math.min(DEBRIS_RUNGS.length-1,Math.floor(z.ticks/4)+((Math.random()*2)|0))
                                  const pool=DEBRIS_RUNGS[ri]
                                  const recent=(m&&m._slamRecent)||[]
                                  let cand=pool.filter(k=>!recent.includes(k))
                                  if(!cand.length)cand=pool
                                  const k=cand[(Math.random()*cand.length)|0]
                                  if(m)m._slamRecent=[k].concat(recent).slice(0,2)
                                  const d=DEBRIS_OBJ[k];return {img:k,w:d.w,h:d.h}}},
}
function shardLandY(sh){return sh.mob.y-sh.h*0.34}
function spawnHoverShard(z,m,delay){
  const p=SLAM[z.skin].pick(z,m),h=84+Math.random()*66
  z.shards.push({mob:m,img:p.img,w:p.w,h:p.h,ox:(Math.random()*76-38),hh:h,
    x:m.x,y:m.y-MH(m)-h+44,vy:0,acc:0,state:'hover',t:-0.12-(delay||0),
    rot:Math.random()*6.28,vr:(Math.random()*2-1)*1.4,ph:Math.random()*6.28})
}
function updateShards(g,z,dt){
  if(!SLAM[z.skin]){if(z.shards.length)z.shards=[];return}
  const inside=m=>insideRect(g,z,m)
  for(const m of g.enemies){
    if(m.hp<=0||m.hidden||!inside(m))continue
    const want=m.boss?SLAM[z.skin].bossN:SLAM[z.skin].n
    let n=0;for(const sh of z.shards)if(sh.mob===m&&sh.state==='hover')n++
    for(let i=n;i<want;i++)spawnHoverShard(z,m,i*0.07)
  }
  const frac=z.age%CAPSTONE_TICK,remain=CAPSTONE_TICK-frac
  const launch=remain<=FALL_T+1e-4&&z.age+remain<=CAPSTONE_DURATION+1e-4&&z.launchedFor!==z.ticks
  if(launch)z.launchedFor=z.ticks
  for(const sh of z.shards){
    sh.t+=dt
    if(sh.state==='hover'){
      if(sh.t<0)continue
      const targetY=sh.mob.y-MH(sh.mob)-sh.hh+Math.sin(sh.t*1.7+sh.ph)*6
      sh.y+=(targetY-sh.y)*Math.min(1,dt*2.6)
      sh.x=sh.mob.x+sh.ox+Math.sin(sh.t*0.9+sh.ph)*4
      sh.ox+=Math.max(-1,Math.min(1,(z.x-sh.x)*0.02))*7*dt
      sh.rot+=sh.vr*0.35*dt
      if(launch&&inside(sh.mob)){
        const dist=Math.max(24,shardLandY(sh)-sh.y)
        sh.acc=2*dist/(remain*remain);sh.vy=0;sh.state='fall'
      }
    }else if(sh.state==='fall'){
      sh.vy+=sh.acc*dt;sh.y+=sh.vy*dt;sh.rot+=sh.vr*dt
      if(sh.y>=shardLandY(sh)){
        sh.y=shardLandY(sh);sh.state='gone'
        if(z.skin==='gravity'){
          const n=4+(Math.random()*3|0)
          for(let i=0;i<n;i++){
            if(z.parts.length>460)break
            z.parts.push({kind:'shardBit',x:sh.x+(Math.random()*20-10),y:sh.y,
              vx:(Math.random()*2-1)*190,vy:-60-Math.random()*210,
              rot:Math.random()*6.28,vr:(Math.random()*2-1)*11,s:6+Math.random()*8,t:0,life:0.95,
              surfY:sh.mob.y})
          }
        }else{
          for(let i=0;i<4;i++){
            if(z.parts.length>460)break
            z.parts.push({kind:'slamBit',img:'prock',x:sh.x+(Math.random()*22-11),y:sh.y,
              vx:(Math.random()*2-1)*170,vy:-60-Math.random()*190,grav:2500,
              rot:Math.random()*6.28,vr:(Math.random()*2-1)*10,w:14+Math.random()*9,h:6+Math.random()*4,t:0,life:0.95,
              surfY:sh.mob.y})
          }
        }
      }
    }
  }
  z.shards=z.shards.filter(sh=>sh.state!=='gone'&&g.enemies.includes(sh.mob))
}
/* ---------- Flyers: banana drops + sakura ribbons (gunship has its own) ---------- */
const FLY_T=0.30
function updateFlyers(g,z,dt){
  if(z.skin!=='crossfire'&&z.skin!=='sakura'&&z.skin!=='banana'){if(z.flyers.length)z.flyers=[];return}
  const inside=m=>insideRect(g,z,m)
  const frac=z.age%CAPSTONE_TICK,remain=CAPSTONE_TICK-frac
  if(z.skin==='crossfire'){updateGunship(g,z,dt,inside,remain);return}
  if(z.skin==='banana'){
    if(remain<=FLY_T+1e-4&&z.age+remain<=CAPSTONE_DURATION+1e-4&&z.flyFor!==z.ticks){
      z.flyFor=z.ticks
      for(const m of g.enemies){
        if(m.hp<=0||m.hidden||!inside(m))continue
        z.flyers.push({kind:'bananaDrop',mob:m,age:0,dur:remain,
          sx:m.x+(Math.random()*24-12),sy:z.cy-z.V+26,tx:m.x,ty:m.y-MH(m)*0.5,
          rot:Math.random()*6.28})
      }
    }
    for(const f of z.flyers)f.age+=dt
    z.flyers=z.flyers.filter(f=>f.age<f.dur)
    return
  }
  if(remain<=FLY_T+1e-4&&z.age+remain<=CAPSTONE_DURATION+1e-4&&z.flyFor!==z.ticks){
    z.flyFor=z.ticks
    for(const m of g.enemies){
      if(m.hp<=0||m.hidden||!inside(m))continue
      z.flyers.push({kind:'ribbon',mob:m,age:0,dur:remain,rot:Math.random()*0.7-0.35,
        seed:Math.random()*40,sag:42,
        sx:m.x-206,sy:m.y-MH(m)-91,tx:m.x+16,ty:m.y-MH(m)*0.5+23})
    }
  }
  for(const f of z.flyers){
    f.age+=dt
    if(f.kind==='ribbon'&&f.age>=f.dur&&!f.done){
      f.done=true
      const rf=z.parts.filter(p=>p.kind==='ribbonFall')
      if(rf.length>=6)rf[0].t=rf[0].life
      z.parts.push({kind:'ribbonFall',x:f.tx+60,y:f.ty+26,vx:55,vy:0,
        rot:f.rot+0.9,vr:1.1,s:118,seed:f.seed||0,sag:f.sag||26,t:0,life:1.5,
        surfY:f.mob?f.mob.y:null})
    }
  }
  z.flyers=z.flyers.filter(f=>f.age<f.dur)
}
/* ---------- Per-tick ballistic bursts at each mob (spawnTickBits) ---------- */
function spawnTickBits(z,m){
  const gy=m.y,mh=MH(m)
  if(z.skin==='void'){
    const imgs=['kstone','krock','kboulder']
    for(let i=0;i<5;i++){
      if(z.parts.length>460)break
      const im=imgs[(Math.random()*3)|0],s=im==='kboulder'?25+Math.random()*10:13+Math.random()*12
      z.parts.push({kind:'eruptBit',img:im,x:m.x+(Math.random()*44-22),y:gy-4,
        vx:(Math.random()*2-1)*135,vy:-250-Math.random()*300,grav:2500,
        rot:Math.random()*6.28,vr:(Math.random()*2-1)*9,w:s,h:s*(im==='krock'?0.9:1),t:0,life:1.1,
        surfY:gy})
    }
  }else if(z.skin==='fondant'){
    const imgs=['macaron','petitfour','sponge'],asp={macaron:0.7,petitfour:0.76,sponge:1.07}
    for(let i=0;i<5;i++){
      if(z.parts.length>460)break
      const im=imgs[(Math.random()*3)|0],s=19+Math.random()*15
      z.parts.push({kind:'eruptBit',img:im,x:m.x+(Math.random()*40-20),y:gy-6,
        vx:(Math.random()*2-1)*115,vy:-215-Math.random()*260,grav:2500,
        rot:Math.random()*6.28,vr:(Math.random()*2-1)*7,w:s,h:s*asp[im],t:0,life:1.15,
        surfY:gy})
    }
  }else if(z.skin==='dream'){
    for(let i=0;i<6;i++){
      if(z.parts.length>460)break
      const ang=(i/6)*6.28+Math.random()*0.7,dd=16+Math.random()*30
      z.parts.push({kind:'dreamSpark',x:m.x+Math.cos(ang)*dd,y:(gy-mh*0.5)+Math.sin(ang)*dd*0.6,
        vx:Math.cos(ang)*(14+Math.random()*22),vy:-16-Math.random()*26,
        s:7+Math.random()*9,ph:Math.random()*6.28,t:0,life:1.15})
    }
    for(let i=0;i<2;i++){
      if(z.parts.length>460)break
      z.parts.push({kind:'dreamCres',x:m.x+(Math.random()*56-28),y:gy-mh*0.55+(Math.random()*20-10),
        vx:(Math.random()*2-1)*10,vy:-20-Math.random()*14,rot:(Math.random()*2-1)*0.7,vr:(Math.random()*2-1)*0.8,
        s:13+Math.random()*7,t:0,life:1.3})
    }
  }else if(z.skin==='sakura'){
    for(let i=0;i<14;i++){
      if(z.parts.length>460)break
      const ang=Math.random()*6.28,sp=40+Math.random()*120
      z.parts.push({kind:'petalBit',x:m.x+(Math.random()*30-15),y:gy-mh*0.55,
        vx:Math.cos(ang)*sp,vy:-40-Math.random()*110-Math.abs(Math.sin(ang))*40,
        rot:Math.random()*6.28,vr:(Math.random()*2-1)*6,s:11+Math.random()*9,t:0,life:1.5,
        surfY:gy})
    }
    for(let i=0;i<3;i++){
      if(z.parts.length>460)break
      z.parts.push({kind:'blossomBit',x:m.x+(Math.random()*44-22),y:gy-mh*0.55+(Math.random()*16-8),
        vx:(Math.random()*2-1)*46,vy:-26-Math.random()*44,
        rot:Math.random()*6.28,vr:(Math.random()*2-1)*2.2,s:15+Math.random()*8,t:0,life:1.6,
        surfY:gy})
    }
  }else if(z.skin==='blizzard'){
    for(let i=0;i<6;i++){
      if(z.parts.length>460)break
      const useShard=i<4,s=10+Math.random()*12
      z.parts.push({kind:'eruptBit',img:useShard?(Math.random()<0.5?'shardS':'shardM'):'snowchunk',
        x:m.x+(Math.random()*36-18),y:gy-8,
        vx:(Math.random()*2-1)*150,vy:-230-Math.random()*260,grav:2300,
        rot:Math.random()*6.28,vr:(Math.random()*2-1)*9,w:s,h:s*(useShard?1.1:0.73),t:0,life:0.95,
        surfY:gy})
    }
  }else if(z.skin==='banana'){
    bakeSplats()
    for(let i=0;i<7;i++){
      if(z.parts.length>460)break
      z.parts.push({kind:'splatBit',cv:(Math.random()*3)|0,x:m.x+(Math.random()*36-18),y:gy-mh*0.55,
        vx:(Math.random()*2-1)*170,vy:-160-Math.random()*230,grav:2400,
        rot:Math.random()*6.28,vr:(Math.random()*2-1)*8,s:9+Math.random()*9,t:0,life:0.85,
        surfY:gy})
    }
    if(z.parts.length<=460)
      z.parts.push({kind:'splatSmear',cv:(Math.random()*2)|0,x:m.x+(Math.random()*16-8),y:gy,
        w:86+Math.random()*30,t:0,life:1.15,surfY:gy})
  }
}

/* ---------- Ambient spawners (per skin) ---------- */
function spawnAmbient(g,z,dt){
  const H=z.H,V=z.V,zx=z.x,gy=z.gy
  z.ambientAcc+=dt
  const RATES={banana:0.05,blizzard:0.012,gravity:0.10,crossfire:0.11,void:0.045,bass:0.06,dream:0.13,sakura:0.07,fondant:0.11,debris:0.4}
  const rate=RATES[z.skin]||0.05
  while(z.ambientAcc>rate){
    z.ambientAcc-=rate
    if(z.parts.length>420)break
    const px=zx+(Math.random()*2-1)*H*0.96
    if(z.skin==='banana'){
      z.parts.push({kind:'banana',x:px,y:z.cy-V+Math.random()*V*0.8,vx:(Math.random()*40-20),vy:70+Math.random()*60,
                   rot:Math.random()*6.28,vr:(Math.random()*2-1)*2.4,s:17+Math.random()*17,t:0,life:8})
    }else if(z.skin==='blizzard'){
      z.parts.push({kind:'snow',x:px+90,y:z.cy-V+Math.random()*V*0.55,vx:-95-Math.random()*70,vy:70+Math.random()*80,
                   s:1.5+Math.random()*2.8,t:0,life:6})
    }else if(z.skin==='gravity'){
      z.parts.push({kind:'frag',x:px,y:z.cy-V+Math.random()*(V+100),vx:0,vy:0,ph:Math.random()*6.28,
                   rot:Math.random()*6.28,s:11+Math.random()*11,t:0,life:5})
    }else if(z.skin==='crossfire'){
      // no ambient particles — the gunship's guns are the ambience
    }else if(z.skin==='void'){
      if(Math.random()<0.5&&z.parts.length<420)
        z.parts.push({kind:'mote',x:zx+(Math.random()*2-1)*H*0.95,y:z.cy-V+Math.random()*(V+110),
                     vy:-10-Math.random()*18,ph:Math.random()*6.28,s:6+Math.random()*9,t:0,life:7})
      const useMote=Math.random()<0.45
      const tx=zx+(Math.random()*2-1)*H*0.75
      z.parts.push({kind:'riftPull',sink:true,img:useMote?'mote':(Math.random()<0.5?'kstone':'krock'),
                   x:tx+(Math.random()*2-1)*110,y:gy-16-Math.random()*(V*0.5),
                   tx,ty:gy+4+Math.random()*10,
                   s:useMote?7+Math.random()*7:8+Math.random()*9,rot:Math.random()*6.28,
                   vr:(Math.random()*2-1)*2,t:0,life:1.9+Math.random()*1.1})
    }else if(z.skin==='bass'){
      let n=0;for(const p of z.parts)if(p.kind==='bassmote')n++
      if(n<44){
        const A=bassArrays(z)[Math.random()<0.5?0:1]
        const cab=A.cabs[(Math.random()*A.cabs.length)|0]
        const s=Math.random(),along=30+s*300,off=(Math.random()*2-1)*(30+s*120)
        z.parts.push({kind:'bassmote',x:cab.mx+cab.ax*along-cab.ay*off,y:cab.my+cab.ay*along+cab.ax*off,
          vx:cab.ax*(13+Math.random()*15),vy:cab.ay*(13+Math.random()*15),ph:Math.random()*6.28,
          s:15+Math.random()*17,t:0,life:3.4})
      }
    }else if(z.skin==='dream'){
      const roll=Math.random()
      if(roll<0.34){
        let n=0;for(const p of z.parts)if(p.kind==='dcloudlet')n++
        if(n<9){const ci=1+((Math.random()*3)|0),w=90+Math.random()*110
          z.parts.push({kind:'dcloudlet',img:'dcloud'+ci,x:px,y:z.cy-V+Math.random()*(V+60),
                       vx:(Math.random()*2-1)*9,w,h:w*0.56,t:0,life:13})}
      }else if(roll<0.62){
        let n=0;for(const p of z.parts)if(p.kind==='dbubble')n++
        if(n<7){const s=26+Math.random()*26
          z.parts.push({kind:'dbubble',x:px,y:gy-16-Math.random()*30,vx:0,vy:-11-Math.random()*10,
                       s,inner:Math.random()<0.55?'cres':'star',ph:Math.random()*6.28,t:0,life:12})}
      }else if(roll<0.86){
        z.parts.push({kind:'dtwinkle',x:px,y:z.cy-V+Math.random()*(V+80),
                     s:5+Math.random()*8,ph:Math.random()*6.28,t:0,life:2.8+Math.random()*1.6})
      }else
        z.parts.push({kind:'zzz',x:zx+(Math.random()*2-1)*H*0.6,y:z.cy+(Math.random()*2-1)*V*0.8,vx:0,vy:-13,
                     s:13+Math.random()*8,t:0,life:2.6})
    }else if(z.skin==='sakura'){
      let n=0;for(const p of z.parts)if(p.kind==='petalOrb')n++
      if(n<96){
        const band=(Math.random()*3)|0,szr=Math.random()
        z.parts.push({kind:'petalOrb',ph:Math.random()*6.28,
                     rad:H*(0.26+band*0.08+Math.random()*0.50),
                     hgt:26+band*102+Math.random()*94,
                     spd:(band%2===0?1:-1)*(0.40+band*0.10+Math.random()*0.14),
                     s:szr<0.30?8+Math.random()*4:szr<0.85?13+Math.random()*9:24+Math.random()*8,
                     t:0,life:11})
      }
      let nb=0;for(const p of z.parts)if(p.kind==='blossomDrift')nb++
      if(nb<10&&Math.random()<0.06)
        z.parts.push({kind:'blossomDrift',x:px,y:z.cy-V+Math.random()*(V+120),
                     vx:(Math.random()*2-1)*16,vy:8+Math.random()*14,rot:Math.random()*6.28,vr:(Math.random()*2-1)*1.2,
                     s:15+Math.random()*9,ph:Math.random()*6.28,t:0,life:10})
    }else if(z.skin==='fondant'){
      const imgs=['macaron','petitfour','sponge'],im=imgs[(Math.random()*3)|0],s=22+Math.random()*17
      z.parts.push({kind:'bobber',img:im,x:px,y:gy-5,ph:Math.random()*6.28,
                   w:s,h:s*(im==='macaron'?0.7:im==='petitfour'?0.76:1.07),t:0,life:7})
    }else if(z.skin==='debris'){
      let n=0;const live=[]
      for(const p of z.parts)if(p.kind==='orbiter'){n++;live.push(p.img)}
      if(n<6){
        let cand=DEBRIS_FLOATERS.filter(k=>!live.includes(k)&&k!==lastOrbiterImg)
        if(!cand.length)cand=DEBRIS_FLOATERS.filter(k=>k!==lastOrbiterImg)
        if(!cand.length)cand=DEBRIS_FLOATERS
        const k=cand[(Math.random()*cand.length)|0];lastOrbiterImg=k
        const d=DEBRIS_OBJ[k]
        z.parts.push({kind:'orbiter',img:k,ph:Math.random()*6.28,rad:H*(0.38+Math.random()*0.5),
                     hgt:70+Math.random()*(V*0.88),spd:(0.32+Math.random()*0.3)*(Math.random()<0.5?1:-1),
                     w:d.w*0.85,h:d.h*0.85,t:0,life:12})
      }
    }
  }
  if(z.skin==='fondant'&&Math.random()<dt*8&&z.parts.length<420){
    z.parts.push({kind:'bubble',x:zx+(Math.random()*2-1)*H*0.92,y:gy-8,vy:-24-Math.random()*30,
                 s:2.5+Math.random()*3.5,ci:(Math.random()*3)|0,ph:Math.random()*6.28,t:0,life:12})
  }
  if(z.skin==='fondant'&&Math.random()<dt*1.5&&z.parts.length<420){
    const CG=cakeGeom(),L=CG.layers[(Math.random()*CG.layers.length)|0]
    const im=Math.random()<0.5?'sponge':'macaron',s=9+Math.random()*8
    z.parts.push({kind:'eruptBit',img:im,x:zx+(Math.random()*2-1)*L.w*0.42,y:gy-2-L.base-L.h+4,
                 vx:(Math.random()*2-1)*26,vy:6,grav:850,rot:Math.random()*6.28,vr:(Math.random()*2-1)*3,
                 w:s,h:s*(im==='sponge'?1.07:0.7),t:0,life:2.4})
  }
  if(z.skin==='blizzard'&&Math.random()<dt*2.2&&z.parts.length<420){
    z.parts.push({kind:'shardDrift',x:zx+(Math.random()*2-1)*H*0.9,y:z.cy-V*0.85+Math.random()*(30+V*0.85),
                 vx:-60-Math.random()*60,vy:26+Math.random()*30,rot:Math.random()*6.28,s:22+Math.random()*20,t:0,life:5})
  }
}
/* ---------- Particle updater (prototype update() particle section) ---------- */
function updateParticles(g,z,dt){
  for(const p of z.parts){
    p.t+=dt
    if(p.kind==='banana'){p.x+=p.vx*dt+Math.sin(p.t*2.1+p.rot)*22*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt
      const fy=groundYAt(g,p.x,p.y)-14;if(p.y>fy){p.y=fy;p.vy=0;p.vx=0;p.vr=0;if(p.life-p.t>1.2)p.life=p.t+1.2}}
    else if(p.kind==='snow'||p.kind==='shardDrift'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=dt*1.5
      if(Math.abs(p.x-z.x)>z.H*1.02)p.t=p.life}
    else if(p.kind==='frag'){/* hangs; bob applied at draw */}
    else if(p.kind==='shardBit'||p.kind==='eruptBit'||p.kind==='slamBit'||p.kind==='splatBit'){
      p.vy+=(p.grav||2500)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt
      const fy=(p.surfY!=null?groundYAt(g,p.x,p.surfY):z.gy)-(p.s||p.h)*0.3
      if(p.y>fy){p.y=fy;if(Math.abs(p.vy)>130){p.vy=-p.vy*0.36;p.vx*=0.65;p.vr*=0.6}else{p.vy=0;p.vx*=0.8;p.vr*=0.8}}
    }
    else if(p.kind==='ambBurst'){/* static burst, scaled at draw */}
    else if(p.kind==='riftPull'){
      const dx=p.tx-p.x,dy=p.ty-p.y,dist=Math.hypot(dx,dy)||1
      const u=p.t/p.life
      const spd=p.sink?30+300*u*u:16+150*u*u
      p.x+=dx/dist*spd*dt;p.y+=dy/dist*spd*dt*(p.sink?1:0.5);p.rot+=p.vr*dt
      if(dist<12)p.t=p.life
    }
    else if(p.kind==='mote'){p.y+=p.vy*dt;p.x+=Math.sin(p.t*1.8+p.ph)*14*dt
      if(p.y<z.cy-z.V-12||Math.abs(p.x-z.x)>z.H*1.02)p.t=p.life}
    else if(p.kind==='bassmote'){p.x+=p.vx*dt;p.y+=p.vy*dt+Math.sin(p.t*1.8+p.ph)*8*dt
      if(Math.abs(p.x-z.x)>z.H*1.02||p.y>z.gy+4)p.t=p.life}
    else if(p.kind==='bassdust'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.max(0,1-1.8*dt);p.vy*=Math.max(0,1-1.8*dt)}
    else if(p.kind==='bubble'){p.y+=p.vy*dt;p.x+=Math.sin(p.t*2+p.ph)*10*dt
      if(p.y<z.cy-z.V+6)p.t=p.life}
    else if(p.kind==='dcloudlet'){p.x+=p.vx*dt
      if(Math.abs(p.x-z.x)>z.H*1.04)p.t=p.life}
    else if(p.kind==='dbubble'){p.y+=p.vy*dt;p.x+=Math.sin(p.t*1.3+p.ph)*12*dt
      if(p.y<z.cy-z.V+10)p.t=p.life}
    else if(p.kind==='dtwinkle'){/* hangs; twinkle pulse applied at draw */}
    else if(p.kind==='dreamSpark'||p.kind==='dreamCres'){p.x+=p.vx*dt;p.y+=p.vy*dt
      p.vx*=Math.max(0,1-1.6*dt);p.vy*=Math.max(0,1-1.1*dt);if(p.vr)p.rot+=p.vr*dt}
    else if(p.kind==='zzz'){p.y+=p.vy*dt}
    else if(p.kind==='petalOrb'||p.kind==='orbiter'){p.ph+=p.spd*dt}
    else if(p.kind==='blossomDrift'){p.x+=p.vx*dt;p.y+=p.vy*dt+Math.sin(p.t*1.4+p.ph)*9*dt;p.rot+=p.vr*dt
      if(Math.abs(p.x-z.x)>z.H*1.02)p.t=p.life}
    else if(p.kind==='blossomBit'){p.vy+=150*dt;p.x+=p.vx*dt+Math.sin(p.t*3+p.rot)*18*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt
      const fy=(p.surfY!=null?groundYAt(g,p.x,p.surfY):z.gy)-6;if(p.y>fy){p.y=fy;p.vy=0;p.vx*=0.9;p.vr*=0.9}}
    else if(p.kind==='bobber'){/* bobs at draw */}
    else if(p.kind==='petalBit'){p.vy+=480*dt;p.x+=p.vx*dt+Math.sin(p.t*6+p.rot)*26*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt
      const fy=(p.surfY!=null?groundYAt(g,p.x,p.surfY):z.gy)-6;if(p.y>fy){p.y=fy;p.vy=0;p.vx*=0.9;p.vr*=0.9}}
    else if(p.kind==='ribbonFall'){p.vy=(p.vy||0)+300*dt;p.x+=p.vx*dt+Math.sin(p.t*5)*18*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt
      const fy=(p.surfY!=null?groundYAt(g,p.x,p.surfY):z.gy)-12;if(p.y>fy){p.y=fy;p.vy=0;p.vx*=0.9;p.settled=true}}
    else if(p.kind==='splatSmear'){/* rests on its surface; drawn at groundYAt */}
  }
  z.parts=z.parts.filter(p=>p.t<p.life)
  for(const fl of z.flashes)fl.t+=dt
  z.flashes=z.flashes.filter(fl=>fl.t<fl.life)
}

/* ---------- The engine: cast, step, tick ---------- */
export function castCapstone(g,repeat=false){
  const s=g.s,p=g.player
  if(g.capstoneZone||g.status!=='play')return
  const skill=spell(s,8)
  if(!skill.rank){if(!repeat)g.cue('Unlocks at level '+unlock(8));return}
  if(g.skillCD[8]>0)return
  if(s.mp<skill.mp){if(!repeat)g.cue('Need '+skill.mp+' MP');return}
  if(p.action||p.motion)return
  s.mp-=skill.mp
  g.skillCD[8]=skill.cooldown||60
  p.cast=.3 // SPEC: instant cast, ~0.3s cast beat, no movement lock
  g.showCast?.(8)
  g.emit('skill',8);g.emit('save')
  g.capstoneZone={id:s.id,skin:SKIN_BY_ID[s.id],x:p.x,gy:p.y,cy:p.y-60,
    H:skill.rangeH,V:skill.rangeV,lines:skill.lines,percent:skill.percent,
    scale:g.multiplier,stats:g.attackStats,cast:g.beginDamageCast(),
    age:0,ticks:0,pulse:0,hits:[],parts:[],shards:[],flyers:[],flashes:[],fronts:[],
    ambientAcc:0,recoil:0,b40:null,b25:null,bassThump:null,bassPump:0,
    launchedFor:-1,flyFor:-1,salvoFor:-1,frontFor:-1}
}
function doTick(g,z){
  z.ticks++;z.pulse=0.38;z.hits=[]
  for(const m of g.enemies){
    if(m.hp<=0||m.hidden)continue
    if(!insideRect(g,z,m))continue
    z.hits.push({m,t:0})
    spawnTickBits(z,m)
    // Delivery honesty: one strike per displayed line, all through the
    // game's own damage path (numbers spawn per strike).
    for(let li=0;li<z.lines;li++)
      if(m.hp>0)g.strike(m,z.percent,0,z.scale,false,z.stats,z.cast)
  }
}
export function stepCapstone(g,dt){
  const z=g.capstoneZone;if(!z)return
  const prevTick=Math.floor(z.age/CAPSTONE_TICK)
  z.age+=dt
  if(Math.floor(z.age/CAPSTONE_TICK)>prevTick&&prevTick<CAPSTONE_DURATION/CAPSTONE_TICK)doTick(g,z) // tick 20 fires on the frame age crosses 20.0, before expiry below
  if(z.pulse>0)z.pulse-=dt
  if(z.recoil>0)z.recoil-=dt
  for(const h of z.hits)h.t+=dt
  updateShards(g,z,dt)
  updateFlyers(g,z,dt)
  if(z.skin==='bass')updateBassFronts(g,z,dt)
  spawnAmbient(g,z,dt)
  updateParticles(g,z,dt)
  if(z.age>=CAPSTONE_DURATION)g.capstoneZone=null
}
/* ---------- Back layer (drawn before environment(): platforms and
   actors paint over it, keeping platforms readable) ---------- */
export function paintCapstoneBack(c,g){
  const z=g.capstoneZone;if(!z)return
  const R=z.H,V=z.V,zx=z.x,gy=z.gy
  const fadeIn=Math.min(1,z.age/0.4),fadeOut=Math.min(1,(CAPSTONE_DURATION-z.age)/1.2)
  const vis=Math.min(fadeIn,fadeOut)
  drawFieldVolume(c,z,vis)
  zoneWash(c,z,vis)
  if(z.skin==='blizzard'){
    const bob=Math.sin(z.age*0.8)*3
    drawSprite(c,IMG.berg,zx-R*0.64,gy-100,340,209,0.62*vis,0,false)
    drawSprite(c,IMG.berg,zx+R*0.64,gy-100,340,209,0.62*vis,0,true)
    drawSprite(c,IMG.ridge,zx+R*0.10,gy-78,430,172,0.50*vis,0,false)
    drawSprite(c,IMG.carved,zx-R*0.36,gy-42,118,91,0.66*vis,0,false)
    drawSprite(c,IMG.carved,zx+R*0.44,gy-34,92,71,0.55*vis,0,true)
    c.save();c.beginPath();c.rect(zx-R,gy-4,R*2,44);c.clip()
    c.globalAlpha=0.42*vis
    const wtx=IMG.waketex
    if(wtx.complete&&wtx.naturalWidth){
      const tw=400,off=(z.age*34)%tw
      for(let x=zx-R-off;x<zx+R;x+=tw)c.drawImage(wtx,x,gy-6,tw,100)
    }
    c.restore()
    for(let i=-1;i<=1;i++)
      drawSprite(c,IMG.isheet,zx+i*R*0.60,gy-12,R*0.66,52,0.92*vis,0,i<0)
    drawSprite(c,IMG.foamtex,zx-R*0.42+Math.sin(z.age*0.5)*10,gy+12+bob*0.4,330,66,0.75*vis,0,false)
    drawSprite(c,IMG.foamtex,zx+R*0.38-Math.sin(z.age*0.5)*10,gy+13-bob*0.4,290,58,0.7*vis,0,true)
    drawSprite(c,IMG.floe,zx-R*0.55,gy+10+bob,148,35,0.9*vis,0,false)
    drawSprite(c,IMG.floe,zx+R*0.60,gy+11-bob,116,28,0.85*vis,0,true)
    for(let sIdx=0;sIdx<2;sIdx++){
      const per=7.5,lt=((z.age+sIdx*per*0.5)%per)/per
      if(lt>0.62)continue
      const p=lt/0.62,dir=sIdx===0?1:-1
      const sx=zx+dir*(-R*0.78+p*R*1.56)
      const fr=Math.min(11,Math.floor(p*12))
      drawWaveFrame(c,sx,gy+8,235,184,fr,0.85*Math.pow(Math.sin(Math.PI*Math.min(1,p*1.12)),0.7)*vis,dir<0)
    }
  }
  if(z.skin==='gravity'){
    for(let k=0;k<3;k++){
      const ph=((z.age*0.45+k/3)%1)
      const rw=R*(0.25+0.75*ph)
      c.save();c.translate(zx,gy-4);c.scale(1,0.30);c.translate(-zx,-(gy-4))
      c.globalAlpha=(1-ph)*0.46*vis
      const im=IMG.hexshock
      if(im.complete&&im.naturalWidth)c.drawImage(im,zx-rw,gy-4-rw,rw*2,rw*2)
      c.restore()
    }
  }
  if(z.skin==='banana'){
    for(let i=0;i<3;i++){
      const wx=zx+Math.sin(z.age*0.22+i*2.1)*R*0.5
      drawSprite(c,IMG.banana,wx,gy-140-i*110,120,74,0.13*vis,z.age*0.15+i*2.0,false)
    }
  }
  if(z.skin==='crossfire'){
    drawSprite(c,IMG.burst,zx,gy-26,360,64,0.10*vis,0,false)
    drawGunship(c,z,vis)
  }
  if(z.skin==='void'){
    drawHugeVoid(c,z,vis)
  }
  if(z.skin==='bass'){
    const arrs=bassArrays(z)
    const cs=bassShimmerSprite(z)
    if(cs){c.save();c.globalAlpha=vis;c.drawImage(cs.cv,zx-R,z.cy-V);c.restore()}
    for(const A of arrs)drawBassArray(c,z,A,vis)
  }
  if(z.skin==='dream'){
    const sky=dreamSkySprite(R,V)
    if(sky){c.save();c.globalAlpha=0.62*vis;c.drawImage(sky,zx-R,z.cy-V);c.restore()}
    drawSprite(c,IMG.dcrescent,zx-R*0.55,z.cy-V*0.58+Math.sin(z.age*0.4)*7,58,69,0.9*vis,Math.sin(z.age*0.3)*0.06,false)
    const backClouds=['dcloud1','dcloud2','dcloud3','dcloud2','dcloud1']
    for(let i=0;i<5;i++){
      const cx=zx+Math.sin(z.age*0.05+i*2.3)*R*(0.35+(i%3)*0.16)
      const cyy=z.cy-V*0.72+(i%3)*V*0.30+Math.sin(z.age*0.23+i*1.7)*6
      const cw=190+(i%3)*60
      drawSprite(c,IMG[backClouds[i]],cx,cyy,cw,cw*0.56,0.34*vis,0,i%2===0)
    }
    for(let i=0;i<4;i++){
      const cx=zx+Math.sin(z.age*0.07+i*1.9)*R*0.55
      drawSprite(c,IMG.dcloud,cx,gy-13-(i%2)*6,250+(i%3)*40,92+(i%2)*20,0.34*vis,0,i%2===0)
    }
  }
  if(z.skin==='sakura'){
    {
      const ph=z.age*0.25
      const cxp=zx+Math.sin(ph*0.7)*R*0.12,cyp=gy-190+Math.sin(ph)*16
      const rpath=u=>{const th=ph+u*P_TAU*1.02;return {x:cxp+Math.cos(th)*R*0.52,y:cyp+Math.sin(th)*V*0.26}}
      pRibbon(c,rpath,10,4,0.46*vis,z.age*2,31,38)
    }
    pSakuraRain(c,zx,z.cy,R*0.94,V*0.94,z.age,0.9*vis,64,400)
  }
  if(z.skin==='fondant'){
    zoneWash(c,z,0.85)
    const CG=cakeGeom(),cakeBase=gy-2
    for(let k=0;k<CG.layers.length;k++){
      const L=CG.layers[k]
      const ap=Math.min(1,Math.max(0,(z.age-0.10-k*0.07)/0.26))
      if(ap<=0||!L.img||!L.img.complete||!L.img.naturalWidth)continue
      const eo=1-Math.pow(1-ap,3)
      const drop=(1-eo)*64
      const settle=ap<1?Math.sin(ap*Math.PI)*0.05:0
      c.save();c.globalAlpha=0.94*vis*Math.min(1,ap*1.7)
      c.translate(zx,cakeBase-L.base-drop)
      c.scale(1+settle,1-settle)
      c.drawImage(L.img,-L.w/2,-L.h,L.w,L.h)
      c.restore()
    }
    drawRadial(c,radialSprite('fondantmute',[[0,'rgba(22,8,16,0.15)'],[1,'rgba(22,8,16,0)']]),zx,cakeBase-CG.totalH*0.48,190,CG.totalH*0.56,vis)
    if(z.age>0.75){
      let n=0
      const flare=1+z.pulse*1.1
      for(let k=0;k<CG.layers.length;k++){
        const L=CG.layers[k]
        for(let j=0;j<3;j++){
          n++
          const sx=zx+Math.sin(n*37.7)*L.w*0.36
          const sy=cakeBase-L.base-L.h+7+(j%2)*5
          const tw=(0.26+0.40*(0.5+0.5*Math.sin(z.age*2.3+n*1.93)))*flare
          drawSpriteBlend(c,IMG.mote,sx,sy,13,13,Math.min(0.85,tw)*vis,0,false)
        }
      }
    }
    drawSprite(c,IMG.sponge,zx-R*0.62,gy-15,52,56,0.8*vis,0.1,false)
    drawSprite(c,IMG.sponge,zx+R*0.66,gy-12,44,47,0.8*vis,-0.15,true)
  }
  // ambient particles behind mobs
  for(const p of z.parts){
    const a=Math.min(1,p.t/0.3)*Math.min(1,(p.life-p.t)/0.8)*vis
    if(p.kind==='banana')drawSprite(c,IMG.banana,p.x,p.y,p.s,p.s*0.62,0.5*a,p.rot,false)
    else if(p.kind==='snow'){c.save();c.globalAlpha=0.85*a;c.fillStyle='#eaf7ff'
      c.beginPath();c.arc(p.x,p.y,p.s,0,6.29);c.fill();c.restore()}
    else if(p.kind==='shardDrift')drawSprite(c,IMG.shardM,p.x,p.y,p.s,p.s*1.1,0.85*a,p.rot,false)
    else if(p.kind==='frag'){const bob=Math.sin(p.t*1.6+p.ph)*7
      drawSprite(c,IMG.frag,p.x,p.y+bob,p.s,p.s,0.9*a,p.rot+Math.sin(p.t+p.ph)*0.2,false)}
    else if(p.kind==='ambBurst')
      drawSprite(c,IMG.burst,p.x,p.y,p.s*(0.5+p.t/p.life),p.s*(0.5+p.t/p.life),(1-p.t/p.life)*0.8*vis,0,false)
    else if(p.kind==='mote')
      drawSpriteBlend(c,IMG.mote,p.x,p.y,p.s,p.s,0.85*a,0,false)
    else if(p.kind==='riftPull'){
      const sc=0.45+0.55*Math.min(1,p.t/p.life)
      if(p.img==='mote')drawSpriteBlend(c,IMG.mote,p.x,p.y,p.s*sc,p.s*sc,0.9*a,0,false)
      else drawSprite(c,IMG[p.img],p.x,p.y,p.s*sc,p.s*sc*0.92,0.95*a,p.rot,false)
    }
    else if(p.kind==='bassmote')
      drawSprite(c,IMG.dust,p.x,p.y,p.s,p.s*0.7,0.13*a,0,false)
    else if(p.kind==='bassdust')
      drawSprite(c,IMG.dust,p.x,p.y,p.s*(1+p.t),p.s*0.7*(1+p.t),0.30*a,0,false)
    else if(p.kind==='dcloudlet')
      drawSprite(c,IMG[p.img],p.x,p.y,p.w,p.h,0.5*a,0,false)
    else if(p.kind==='dbubble'){
      drawSprite(c,IMG.dbubble,p.x,p.y,p.s,p.s*0.98,0.85*a,0,false)
      if(p.inner==='cres')drawSprite(c,IMG.dcrescent,p.x,p.y,p.s*0.34,p.s*0.40,0.55*a,0.2,false)
      else drawSpriteBlend(c,IMG.mote,p.x,p.y,p.s*0.5,p.s*0.5,0.7*a,0,false)
    }
    else if(p.kind==='dtwinkle')
      drawSpriteBlend(c,IMG.mote,p.x,p.y,p.s*(0.8+0.45*Math.sin(p.t*3.2+p.ph)),p.s*(0.8+0.45*Math.sin(p.t*3.2+p.ph)),(0.25+0.55*Math.abs(Math.sin(p.t*1.6+p.ph)))*a,0,false)
    else if(p.kind==='bubble'){c.save();c.globalAlpha=0.5*a;c.fillStyle=['#ffd9a0','#ffb7d5','#fff3d6'][p.ci]
      c.beginPath();c.arc(p.x,p.y,p.s,0,6.29);c.fill();c.restore()}
    else if(p.kind==='zzz'){c.save();c.globalAlpha=Math.min(1,(p.life-p.t)/0.9)*0.75*vis
      c.fillStyle='#d9ccff';c.font='bold '+p.s+'px Arial';c.textAlign='center'
      c.fillText('Zzz',p.x,p.y);c.restore()}
    else if(p.kind==='petalOrb')
      pSakuraStamp(c,zx+Math.cos(p.ph)*p.rad,gy-p.hgt+Math.sin(p.ph*2.3)*16,p.s*0.55,p.ph*1.7,0.92*a,Math.floor(p.ph*10)%11===0?2:0,.40+.60*Math.abs(Math.sin(p.ph*2.3)))
    else if(p.kind==='blossomDrift')
      pSakuraStamp(c,p.x,p.y,p.s*0.62,p.rot,0.88*a,2,.45+.55*Math.abs(Math.sin(p.t*1.8+p.ph)))
    else if(p.kind==='bobber')
      drawSprite(c,IMG[p.img],p.x,p.y+Math.sin(p.t*2.1+p.ph)*3,p.w,p.h,0.95*a,Math.sin(p.t*0.8+p.ph)*0.14,false)
    else if(p.kind==='orbiter')
      drawSprite(c,IMG[p.img],zx+Math.cos(p.ph)*p.rad,gy-p.hgt+Math.sin(p.ph*1.6)*22,p.w,p.h,0.9*a,Math.sin(p.t*0.9+p.ph)*0.3,false)
  }
  if(z.skin==='bass')drawBassFronts(c,z,vis)
  // tick pulse
  if(z.pulse>0){
    const pt=1-z.pulse/0.38,R2=R*(0.3+0.7*pt)
    if(z.skin==='gravity'){
      c.save();c.translate(zx,gy-4);c.scale(1,0.30);c.translate(-zx,-(gy-4))
      c.globalAlpha=(1-pt)*0.55
      const im=IMG.hexshock
      if(im.complete&&im.naturalWidth)c.drawImage(im,zx-R2,gy-4-R2,R2*2,R2*2)
      c.restore()
    }else if(z.skin==='dream'){
      drawSpriteBlend(c,IMG.mote,zx,gy-60,R2*1.7,R2*1.05,(1-pt)*0.32,0,false)
    }else if(z.skin==='sakura'){
      for(let j=0;j<14;j++){
        const th=j/14*P_TAU
        pSakuraStamp(c,zx+Math.cos(th)*R2,gy-6+Math.sin(th)*R2*0.30,6+pt*13,th+pt*1.3,(1-pt)*0.85,2,1)
      }
      pSakuraStamp(c,zx,gy-60,R2*0.30,pt*0.8,(1-pt)*0.28,1,1)
    }else if(z.skin==='blizzard'){
      drawSprite(c,IMG.foamtex,zx,gy+2,R2*1.6,R2*0.34,(1-pt)*0.5,0,false)
    }
    // banana / fondant / crossfire / void / bass / debris: no cast-centre
    // pulse by design (Pass 20) — the tick reads at the mobs.
  }
}

/* ---------- Front layer (after actors): ground bits, slams, flyers,
   and the per-mob tick hit visuals ---------- */
export function paintCapstoneFront(c,g){
  const z=g.capstoneZone;if(!z)return
  const R=z.H,zx=z.x,gy=z.gy
  const vis=Math.min(1,z.age/0.4)*Math.min(1,(CAPSTONE_DURATION-z.age)/1.2)
  if(z.skin==='banana'){
    for(let i=0;i<4;i++){
      const fx=zx+Math.sin(z.age*0.8+i*2.4)*R*0.8
      drawSprite(c,IMG.banana,fx,gy-10-(i%2)*8,30,19,0.5*vis,Math.sin(z.age+i)*0.5,false)
    }
  }else if(z.skin==='blizzard'){
    drawSprite(c,IMG.snowchunk,zx-R*0.25,gy-6,64,46,0.55*vis,0,false)
    drawSprite(c,IMG.shardS,zx+R*0.35,gy-14,26,30,0.7*vis,0.3,false)
  }else if(z.skin==='gravity'){
    for(let i=0;i<3;i++){
      const fx=zx+Math.cos(z.age*0.6+i*2.1)*R*0.7
      drawSprite(c,IMG.frag,fx,gy-16,22,22,0.5*vis,z.age*0.4+i,false)
    }
  }else if(z.skin==='void'){
    drawSprite(c,IMG.kstone,zx-R*0.86,gy-6,17,15,0.8*vis,0.4,false)
    drawSprite(c,IMG.krock,zx+R*0.8,gy-5,22,20,0.75*vis,-0.3,true)
    drawSprite(c,IMG.kstone,zx+R*0.28,gy-4,12,11,0.6*vis,1.2,false)
  }else if(z.skin==='dream'){
    drawSprite(c,IMG.dcloud3,zx+Math.sin(z.age*0.12)*R*0.3,gy-10,215,120,0.30*vis,0,false)
  }else if(z.skin==='sakura'){
    for(let i=0;i<6;i++){
      const fx=zx+Math.sin(z.age*0.7+i*2.2)*R*0.7
      pSakuraStamp(c,fx,gy-8-(i%2)*4,8+(i%3)*2,Math.sin(z.age*0.9+i)*0.6,0.6*vis,i%4===3?2:0,1)
    }
  }else if(z.skin==='fondant'){
    drawSprite(c,IMG.macaron,zx-R*0.3,gy-8,34,24,0.75*vis,0.1,false)
    drawSprite(c,IMG.petitfour,zx+R*0.42,gy-7,30,23,0.75*vis,-0.1,false)
  }else if(z.skin==='debris'){
    drawSprite(c,IMG.prock,zx-R*0.35,gy-7,44,19,0.7*vis,0.06,false)
    drawSprite(c,IMG.prock,zx+R*0.5,gy-6,32,14,0.6*vis,-0.2,true)
  }
  // slam objects + their debris
  if(SLAM[z.skin]){
    for(const p of z.parts){
      if(p.kind==='shardBit'){
        const a=Math.min(1,(p.life-p.t)/0.3)*vis
        drawSprite(c,IMG.frag,p.x,p.y,p.s,p.s,0.95*a,p.rot,false)
      }else if(p.kind==='slamBit'||p.kind==='eruptBit'){
        const a=Math.min(1,(p.life-p.t)/0.3)*vis
        drawSprite(c,IMG[p.img],p.x,p.y,p.w,p.h,0.95*a,p.rot,false)
      }
    }
    for(const sh of z.shards){
      if(sh.t<0)continue
      const a=(sh.state==='fall'?1:0.92)*vis
      drawSprite(c,IMG[sh.img],sh.x,sh.y,sh.w,sh.h,a,sh.rot,false)
    }
  }else{
    for(const p of z.parts){
      if(p.kind==='eruptBit'){
        const a=Math.min(1,(p.life-p.t)/0.3)*vis
        drawSprite(c,IMG[p.img],p.x,p.y,p.w,p.h,0.95*a,p.rot,false)
      }else if(p.kind==='splatBit'){
        const a=Math.min(1,(p.life-p.t)/0.3)*vis
        drawCanvasSprite(c,splatSprites.chunk[p.cv],p.x,p.y,p.s*1.7,p.s*1.7,0.95*a,p.rot,false)
      }else if(p.kind==='splatSmear'){
        const a=Math.min(1,(p.life-p.t)/0.45)*vis
        drawCanvasSprite(c,splatSprites.flat[p.cv],p.x,groundYAt(g,p.x,p.surfY)-3,p.w,p.w*0.345,0.9*a,0,false)
      }else if(p.kind==='dreamSpark'){
        const a=Math.min(1,(p.life-p.t)/0.45)*vis,tw=0.75+0.4*Math.sin(p.t*9+p.ph)
        drawSpriteBlend(c,IMG.mote,p.x,p.y,p.s*(1+p.t*0.5)*tw,p.s*(1+p.t*0.5)*tw,0.9*a,0,false)
      }else if(p.kind==='dreamCres'){
        const a=Math.min(1,(p.life-p.t)/0.45)*vis
        drawSprite(c,IMG.dcrescent,p.x,p.y,p.s*0.84,p.s,0.85*a,p.rot,false)
      }
    }
  }
  for(const p of z.parts){
    if(p.kind==='petalBit'){
      const a=Math.min(1,(p.life-p.t)/0.35)*vis
      pSakuraStamp(c,p.x,p.y,p.s*0.55,p.rot,0.95*a,0,.40+.60*Math.abs(Math.sin(p.t*3+p.rot)))
    }else if(p.kind==='blossomBit'){
      const a=Math.min(1,(p.life-p.t)/0.45)*vis
      pSakuraStamp(c,p.x,p.y,p.s*0.62,p.rot,0.95*a,2,.45+.55*Math.abs(Math.sin(p.t*2.2+p.rot)))
    }else if(p.kind==='ribbonFall'){
      const a=Math.min(1,(p.life-p.t)/0.4)*vis
      const settled=p.settled||p.y>=gy-13,wamp=settled?3:10
      if(settled&&!p.baked){
        const bc=document.createElement('canvas');bc.width=150;bc.height=64
        const q=bc.getContext('2d');q.translate(75,32)
        const bpath=u=>({x:-59+118*u,y:Math.sin(u*6.3+p.rot)*3*(1-u*0.3)})
        pRibbon(q,bpath,8,4,0.9,p.rot*2+(p.seed||0),p.seed||0,20)
        p.baked=bc
      }
      if(p.baked){
        c.save();c.globalAlpha=a;c.translate(p.x,p.y);c.drawImage(p.baked,-75,-32);c.restore()
      }else{
        const wpath=u=>({x:p.x-59+118*u,y:p.y+Math.sin(u*6.3+p.rot)*wamp*(1-u*0.3)})
        pRibbon(c,wpath,8,4,0.9*a,p.rot*2+(p.seed||0),p.seed||0,20)
      }
    }
  }
  // flyers — incoming objects mid-flight (they land on the tick)
  for(const f of z.flyers){
    if(f.age<0)continue
    const k=Math.min(1,f.age/f.dur)
    if(f.kind==='bananaDrop'){
      const bx=f.sx+(f.tx-f.sx)*k,by=f.sy+(f.ty-f.sy)*k*k
      drawSprite(c,IMG.banana,bx,by,54,34,0.98*vis,f.rot+k*2.2,false)
    }else if(f.kind==='shell105'||f.kind==='shell40'||f.kind==='shell25'){
      const px=u=>f.sx+(f.tx-f.sx)*u,py=u=>f.sy+(f.ty-f.sy)*u-Math.sin(u*Math.PI)*(f.arc||0)
      const x=px(k),y=py(k),k2=Math.min(1,k+0.03)
      const ang=Math.atan2(py(k2)-y,px(k2)-x)
      const sz=f.kind==='shell105'?[36,9]:f.kind==='shell40'?[26,7]:[24,5]
      drawSprite(c,IMG.burst,x,y,sz[0],sz[1],0.95*vis,ang,false)
    }else{
      const fx2=f.sx+(f.tx-f.sx)*k,fy2=f.sy+(f.ty-f.sy)*k
      const dx=f.tx-f.sx,dy=f.ty-f.sy,len=Math.hypot(dx,dy)||1
      const ux=dx/len,uy=dy/len,bl=118
      const bx=fx2-ux*bl,by=fy2-uy*bl,sag=f.sag||26,sd=f.seed||0
      const fpath=u=>{const off=Math.sin(u*Math.PI)*sag*0.35+Math.sin(u*5.2+k*6+sd)*6*u
        return {x:bx+(fx2-bx)*u-uy*off,y:by+(fy2-by)*u+ux*off}}
      pRibbon(c,fpath,8.5,4,0.95*vis,k*5+sd,sd*3+7,28)
    }
  }
  for(const fl of z.flashes)
    drawSprite(c,IMG.burst,fl.x,fl.y,fl.s,fl.s*0.35,(1-fl.t/fl.life)*0.95*vis,fl.rot,false)
  // TICK HIT visuals — the beat landing on each mob
  for(const h of z.hits){
    const m=h.m,t=h.t;if(t>0.42)continue
    const k=t/0.42,mh=MH(m),mgy=m.y
    if(z.skin==='banana'){
      bakeSplats()
      const vv=(((m.x*13)|0)%3+3)%3
      const bloom=t<0.09?1-Math.pow(1-t/0.09,3):1
      const fade=k>0.68?1-(k-0.68)/0.32:1
      const sw=(m.w*1.3+30)*(0.55+0.45*bloom)
      drawCanvasSprite(c,splatSprites.main[vv],m.x,mgy-mh*0.5,sw,sw*0.82*(0.72+0.28*bloom),0.96*fade,(((m.x*7)|0)%20-10)*0.02,false)
    }else if(z.skin==='blizzard'){
      const fade=k<0.15?k/0.15:1-(k-0.15)/0.85
      if(mgy>=gy-4){
        const fr=Math.min(11,Math.floor(k*12))
        drawWaveFrame(c,m.x-6,mgy+4,176,138,fr,0.9*fade,m.x<zx)
        const cw=120+k*130
        drawSprite(c,IMG.crownsp,m.x,mgy-cw*0.22,cw,cw*0.44,0.95*fade,0,false)
        drawSprite(c,IMG.splash,m.x,mgy-30-k*36,74+k*54,64+k*47,0.85*fade,0,false)
      }else{
        const gh=Math.max(12,(mh*1.35)*Math.min(1,k/0.25+0.2))
        drawSprite(c,IMG.geyser,m.x,mgy-gh/2+6,74,gh,(k<0.1?k/0.1:1-(k-0.1)/0.9)*0.95,0,false)
        const cw=84+k*84
        drawSprite(c,IMG.crownsp,m.x,mgy-cw*0.22,cw,cw*0.44,0.9*fade,0,false)
        drawSprite(c,IMG.splash,m.x,mgy-24-k*26,56+k*40,49+k*35,0.8*fade,0,false)
      }
      const s=40+k*26
      drawSprite(c,IMG.shardL,m.x-18,mgy-s*0.4,s*0.8,s,fade,0.15,false)
      drawSprite(c,IMG.shardM,m.x+22,mgy-s*0.3,s*0.55,s*0.7,fade,-0.3,true)
      drawSprite(c,IMG.shardS,m.x+2,mgy-s*0.75,20,24,1-k,0.6,false)
    }else if(z.skin==='gravity'){
      const rw=30+k*70
      c.save();c.translate(m.x,mgy-3);c.scale(1,0.30);c.translate(-m.x,-(mgy-3))
      c.globalAlpha=(1-k)*0.8
      const hx=IMG.hexshock
      if(hx.complete&&hx.naturalWidth)c.drawImage(hx,m.x-rw,mgy-3-rw,rw*2,rw*2)
      c.restore()
    }else if(z.skin==='crossfire'){
      drawSprite(c,IMG.dust,m.x,mgy-12,52+k*84,34+k*48,(1-k)*0.75,0,false)
    }else if(z.skin==='void'){
      c.save();c.translate(m.x,mgy-3);c.scale(1,0.42);c.translate(-m.x,-(mgy-3))
      vFracture(c,{x:m.x,y:mgy-3,a:((m.x*7)%40-20)*0.01,r:54,w:10,bend:1.6,twist:.2,seed:11+((m.x|0)%89)},vEase(Math.min(1,t/0.10)),1,(1-k)*0.95,1-k)
      c.restore()
    }else if(z.skin==='bass'){
      drawSprite(c,IMG.dust,m.x,mgy-12,50+k*80,34+k*46,(1-k)*0.8,0,false)
      drawSpriteBlend(c,IMG.aurora,m.x,mgy-10,74+k*180,15+k*9,(1-k)*0.85,0,false)
      drawSpriteBlend(c,IMG.aurora,m.x,mgy-mh*0.55,52+k*120,11+k*7,(1-k)*0.5,0,false)
    }else if(z.skin==='dream'){
      const cyy=mgy-mh*0.48,puff=0.55+0.45*Math.min(1,k/0.30)
      drawSprite(c,IMG.dcloud,m.x,cyy,(90+k*120),(52+k*66),(1-k)*(1-k)*0.95,0,false)
      drawSprite(c,IMG.dcloud2,m.x+14,cyy-12,(54+k*70),(34+k*40),(1-k)*0.55,0,true)
      drawSpriteBlend(c,IMG.mote,m.x,cyy,60+k*90,60+k*90,(1-k)*0.5,0,false)
      if(k<0.34){const pk=k/0.34,bs=62*(1-pk*0.72)
        drawSprite(c,IMG.dbubble,m.x,mgy-mh*0.62,bs,bs*0.98,(1-pk)*0.95,0,false)}
    }else if(z.skin==='sakura'){
      const cyy=mgy-mh*0.5
      if(k<0.28){
        const bk=k/0.28
        pSakuraStamp(c,m.x,cyy,7+bk*8,0.35,0.85*(0.35+0.65*bk),1,0.5)
      }else{
        const bk=(k-0.28)/0.72,be=1-(1-bk)*(1-bk)
        pSakuraStamp(c,m.x,cyy,12+be*17,bk*0.9,(1-k)*0.6,1,1)
        pSakuraStamp(c,m.x,cyy,11+be*23,bk*1.7,Math.min(1,(1-k)*1.7)*0.98,2,1)
      }
    }else if(z.skin==='fondant'){
      const es=k<0.25?k/0.25:1-(k-0.25)/0.75
      drawSprite(c,IMG.sponge,m.x,mgy-12-k*22,38+k*18,41+k*19,Math.max(0,es),0.2,false)
      drawSprite(c,IMG.burst,m.x,mgy-8,56*k+12,26*k+8,(1-k)*0.45,0,false)
    }else if(z.skin==='debris'){
      drawSprite(c,IMG.burst,m.x,mgy-8,14+52*k,10+28*k,(1-k)*0.5,0,false)
    }
  }
}

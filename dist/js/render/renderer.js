import {warning} from './expedition.js'
import {surfaceShadow} from '../world/plane.js'
import {acousticArt} from '../combat/scoopen-adapter.js'
import {DAMAGE_RISE_SPEED,damageOpacity} from '../combat/damage-text.js'
import {drawSkills,drawFlights,drawTrail,drawFlashes,castPose,hitPose} from './skill-art.js'
import {portals,eating} from './portals.js'
import {drawDevOverlay} from '../core/devmode.js'
import {clamp,dice} from '../core/data.js'
import {paintStreet,streetPanorama} from './streets.js'
import {statusArt,zzz,sprite} from './battle-art.js'
import {paintEchoes} from '../combat/kujipen-echo.js'
import {paintCapstoneBack,paintCapstoneFront} from '../combat/capstone.js'
import {perfRender,perfSnapshot} from '../core/perf.js'
import {BALL_WINDUP_SECONDS,BALL_VELOCITY,BALL_LIFE_SECONDS,ballAim,trajectoryEnd,verticalColumnSpan,PLATFORM_BAND_ABOVE,PLATFORM_BAND_BELOW} from '../progression/boss-attacks.js'
export {loadArt} from './art-cache.js'

const TAU=Math.PI*2
// v55.12: where+when zone indicators for the standard Platform /
// Vertical attacks (spec: boss-mechanics/BOSS_ATTACKS_STANDARD.md).
// The footprint locked at warning start IS the hitbox, painted in the
// dungeon warning family (translucent red fill, gold outline) plus
// the timing read the dungeon version lacks: a brighter inner fill
// grows up the footprint in proportion to warning time elapsed
// (empty at start, full at the strike), the outer fill deepens as
// the strike nears, and the outline flashes in the final ~0.2 s.
// A live strike (0.3 s) paints its footprint at full strength.
function zoneWarnings(c,g,terrainTop){
  const span=verticalColumnSpan(g.map,terrainTop) // v56.40: lowest surface -> arena top, one span for every Vertical paint
  for(const m of g.enemies||[]){
    if(!m.boss)continue
    const w=m.warn
    if(w&&!w.hidden&&w.type!=='ball'){
      const prog=Math.max(0,Math.min(1,w.t/w.dur))
      paintFootprint(c,w,prog,span,false,w.dur-w.t<=.2) // outline flashes once in the final ~0.2 s
    }
    if(m.strike)paintFootprint(c,m.strike,1,span,true,false)
    // v56.40: the Ball's trajectory line — a live aim read, not a
    // locked footprint (the Ball is the exception to the lock rule):
    // recomputed from ballAim against the player's CURRENT position
    // every frame, so it tracks until the fire moment. Twin Shot's
    // second ball paints its own line across its gap (game.js sets
    // m.ballLine for both windows).
    if(m.ballLine)paintBallLine(c,g,m,terrainTop)
  }
}
// The line runs from the boss's muzzle along the current aim for
// the ball's full travel distance (velocity x life) or to the arena
// edge, whichever is shorter, in the zone indicators' family: a
// translucent red stroke that deepens as the shot nears, a brighter
// core that grows from the boss in proportion to the warning
// elapsed, a gold terminus dot, and the flash colour in the final
// ~0.2 s.
function paintBallLine(c,g,m,terrainTop){
  const {prog,flash}=m.ballLine
  const aim=ballAim(m,g.player)
  const end=trajectoryEnd(aim.x,aim.y,aim.angle,BALL_VELOCITY*BALL_LIFE_SECONDS,
    {x0:0,x1:g.zone.length,y0:-terrainTop,y1:0})
  const dx=Math.cos(aim.angle),dy=Math.sin(aim.angle)
  c.save();c.lineCap='round'
  c.strokeStyle=`rgba(255,80,90,${.30+.30*prog})`;c.lineWidth=10
  c.beginPath();c.moveTo(aim.x,aim.y);c.lineTo(end.x,end.y);c.stroke()
  const core=flash?end.len:end.len*prog
  c.strokeStyle=flash?'#fff2c8':'rgba(255,150,130,.9)';c.lineWidth=4
  c.beginPath();c.moveTo(aim.x,aim.y);c.lineTo(aim.x+dx*core,aim.y+dy*core);c.stroke()
  c.fillStyle=flash?'#fff2c8':'#ffd587'
  c.beginPath();c.arc(end.x,end.y,5,0,TAU);c.fill()
  c.restore()
}
function paintFootprint(c,fp,prog,span,strike,flash){
  const rects=fp.type==='platform'
    ?[{x0:fp.x0,x1:fp.x1,y0:fp.top-PLATFORM_BAND_ABOVE,y1:fp.top+PLATFORM_BAND_BELOW},
      // v55.15: Double-row Platform paints its locked second row too.
      ...(fp.extra?[{x0:fp.extra.x0,x1:fp.extra.x1,y0:fp.extra.top-PLATFORM_BAND_ABOVE,y1:fp.extra.top+PLATFORM_BAND_BELOW}]:[])]
    :fp.zones.map(z=>({x0:z.cx-z.w/2,x1:z.cx+z.w/2,y0:span.y0,y1:span.y1}))
  c.save()
  for(const r of rects){
    const h=r.y1-r.y0
    c.fillStyle=strike?'rgba(255,50,60,.5)':`rgba(255,80,90,${.22+.25*prog})`
    c.fillRect(r.x0,r.y0,r.x1-r.x0,h)
    if(prog>0){ // the timing fill: grows from the footprint's base
      c.fillStyle=strike?'rgba(255,120,110,.55)':'rgba(255,150,130,.45)'
      c.fillRect(r.x0,r.y1-h*prog,r.x1-r.x0,h*prog)
    }
    if(strike&&fp.type==='vertical')for(const z of fp.zones){ // beam core while the column is live — the same span as the warning
      c.fillStyle='rgba(255,240,220,.5)';c.fillRect(z.cx-z.w*.18,span.y0,z.w*.36,span.y1-span.y0)
    }
    c.lineWidth=strike||flash?5:3;c.strokeStyle=strike||flash?'#fff2c8':'#ffd587'
    c.strokeRect(r.x0,r.y0,r.x1-r.x0,h)
  }
  c.restore()
}
// Combat text follows the nameplate's world-space size, with a CSS-pixel
// minimum so smaller viewports never make it unreadable.
export const PLAYER_NAME_FONT_SIZE=20
export const DAMAGE_FONT_SIZE=Object.freeze({normal:PLAYER_NAME_FONT_SIZE+7,critical:PLAYER_NAME_FONT_SIZE*115/100+7})
export const REWARD_FONT_SIZE=PLAYER_NAME_FONT_SIZE*.9
// Tight uniform pitch: digit edges may overlap slightly, especially at impact.
export const DAMAGE_STACK_SPACING=23
export function combatTextScale(cssScale){return Math.max(1,1/Math.max(.01,cssScale))}
// v55.08: screen-space anchor of the player name label, for the DOM cast
// label (#castLabel sits above the name). cam carries the same values
// frame() feeds its transform (setTransform(scale), then
// translate(-x+shakeX, floor+shakeY)), so a world point (wx,wy) lands at
// CSS px ((wx-x+shakeX)*cssScale, (wy+floor+shakeY)*cssScale) relative to
// the canvas. Returns the name's centre x and the TOP edge of its em box
// (baseline ny minus the font size), both in CSS px.
export function nameLabelAnchor(px,ny,cam){
  return {x:(px-cam.x+cam.shakeX)*cam.cssScale,top:(ny-PLAYER_NAME_FONT_SIZE+cam.floor+cam.shakeY)*cam.cssScale}
}
export function damagePosition(f,time,cssScale){
  const a=f.anchor,age=Math.max(0,time-a.at)
  return {x:a.x,y:a.y-(f.index*DAMAGE_STACK_SPACING*combatTextScale(cssScale)+age*DAMAGE_RISE_SPEED/Math.max(.01,cssScale))}
}
// Draw whole older casts first, even if a late hit from one arrives after
// a newer cast. Within a stack the upper lines paint before the lower ones.
// Replace only damage slots; other effects retain their original order.
export function orderCombatEffects(effects,time,cssScale){
  const hits=effects.filter(f=>f.kind==='damage')
  if(hits.length<2)return effects
  const sorted=hits.map(f=>({f,y:damagePosition(f,time,cssScale).y}))
    .sort((a,b)=>a.f.anchor.order-b.f.anchor.order||a.y-b.y)
  let i=0
  return effects.map(f=>f.kind==='damage'?sorted[i++].f:f)
}
const damageCache=new Map()
export function damageLabel(c,f,time,cssScale){
  const {x,y}=damagePosition(f,time,cssScale)
  // Scale relative to the player name; damage is deliberately larger.
  const base=f.critical?DAMAGE_FONT_SIZE.critical:DAMAGE_FONT_SIZE.normal
  const size=base*combatTextScale(cssScale)
  c.save();c.globalAlpha=damageOpacity(f.life)
  const fill=f.critical?'#ffc440':'#fff1aa',stroke=f.critical?'#963e17':'#75501e'
  const key=(f.critical?'c:':'n:')+f.text
  if(typeof document!=='undefined'&&f.text.length<=24){
    let tile=damageCache.get(key)
    if(!tile){
      tile=document.createElement('canvas')
      const font='italic 900 '+base+'px Arial, sans-serif',ctx=tile.getContext('2d')
      ctx.font=font
      tile.width=Math.ceil((ctx.measureText(f.text).width+8)*2);tile.height=base*4
      ctx.scale(2,2);ctx.font=font;ctx.textAlign='center';ctx.lineJoin='round'
      ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.fillStyle=fill
      ctx.strokeText(f.text,tile.width/4,base+3);ctx.fillText(f.text,tile.width/4,base+3)
      if(damageCache.size>=512)damageCache.delete(damageCache.keys().next().value)
      damageCache.set(key,tile)
    }
    const factor=size/base/2
    c.drawImage(tile,x-tile.width*factor/2,y-(base+3)*factor*2,tile.width*factor,tile.height*factor)
  }else{
    c.font='italic 900 '+size+'px Arial, sans-serif';c.textAlign='center';c.lineJoin='round'
    c.lineWidth=3*size/base
    c.strokeStyle=stroke;c.strokeText(f.text,x,y);c.fillStyle=fill;c.fillText(f.text,x,y)
  }
  c.restore()
}
// Draw independently coloured reward segments as one centred label.
// Slightly smaller than the player name, with the same readability floor.
export function rewardLabel(c,f,cssScale){
  const size=REWARD_FONT_SIZE*combatTextScale(cssScale)
  c.save();c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='left'
  c.lineJoin='round';c.lineWidth=size*.24;c.strokeStyle='#233455'
  const gap=size*.65,widths=f.parts.map(part=>c.measureText(part.text).width)
  let x=f.x-(widths.reduce((sum,w)=>sum+w,0)+gap*(widths.length-1))/2
  for(let i=0;i<f.parts.length;i++){
    const part=f.parts[i]
    c.strokeText(part.text,x,f.y);c.fillStyle=part.color;c.fillText(part.text,x,f.y)
    x+=widths[i]+gap
  }
  c.restore()
}
function shine(c,x,y,r,color){
  c.fillStyle=color;c.beginPath()
  c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-1.32*r);c.quadraticCurveTo(x,y,x+r,y)
  c.quadraticCurveTo(x,y,x,y+1.32*r);c.quadraticCurveTo(x,y,x-r,y);c.fill()
}
// v56.31 (PERF.md Lever 6): shadow()'s stops never change, so its
// gradient is built ONCE in unit space and positioned/scaled by the
// transform — the same ellipse (x-radius r, y-radius .2r), no per-frame
// gradient allocation for every mob / player / chest shadow.
let shadowGrad=null
function shadow(c,x,y,r){
  if(!shadowGrad){
    shadowGrad=c.createRadialGradient(0,0,0,0,0,1)
    shadowGrad.addColorStop(0,'#442317a8');shadowGrad.addColorStop(.65,'#4e301773');shadowGrad.addColorStop(1,'#3f341100')
  }
  c.save();c.translate(x,y);c.scale(r,r*.2)
  c.fillStyle=shadowGrad;c.fillRect(-1,-1,2,2);c.restore()
}
// Avoid re-rasterising the same outlined damage glyphs dozens of times
// in a single frame. Unique long strings never enter this bounded cache.
const labelCache=new Map()
function label(c,x,y,str,size,fill='#fff',stroke='#233455'){
  if(typeof document==='undefined'||str.length>14)return text(c,x,y,str,size,fill,stroke)
  const key=[size,fill,stroke,str].join('/')
  let tile=labelCache.get(key)
  if(!tile){
    tile=document.createElement('canvas')
    tile.width=Math.ceil((str.length+1)*size*1.55);tile.height=Math.ceil(size*2.4)
    const ctx=tile.getContext('2d')
    ctx.scale(1.5,1.5)
    text(ctx,tile.width/3,size*1.14,str,size,fill,stroke)
    if(labelCache.size>=128)labelCache.delete(labelCache.keys().next().value)
    labelCache.set(key,tile)
  }
  c.drawImage(tile,x-tile.width/3,y-size*1.14,tile.width/1.5,tile.height/1.5)
}
function text(c,x,y,str,size,fill,stroke){
  c.font='900 '+size+'px Nunito, sans-serif'
  c.textAlign='center';c.lineJoin='round';c.lineWidth=size*.24
  c.strokeStyle=stroke;c.strokeText(str,x,y)
  c.fillStyle=fill;c.fillText(str,x,y)
}
const highlights=new WeakMap()
function highlight(img){
  if(!highlights.has(img))highlights.set(img,tinted(img,'brightness(1.6)'))
  return highlights.get(img)
}
// v55.07: the player body's drop shadow was the renderer's last always-on
// shadowBlur path (blur 4*scale, offset 3*scale, #34203760, set per frame;
// canvas shadow blur/offset are device-space — verified empirically).
// It is now a prerendered silhouette sprite per body image + draw width —
// the image's alpha shape, blurred once at bake time (blur in natural px =
// 4*img.width/drawW, so it lands at the same 4*scale device px) and tinted
// #342037 — drawn under the body at the same offset and alpha. Same
// shadow, no per-frame blur pass.
const silCache=new Map()
function shadowSilhouette(img,drawW){
  if(typeof document==='undefined'||!img?.width)return null
  const bucket=Math.round(drawW/8)
  let byW=silCache.get(img)
  if(!byW){byW=new Map();silCache.set(img,byW)}
  let cv=byW.get(bucket)
  if(cv)return cv
  cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height
  const x=cv.getContext('2d')
  x.filter='blur('+Math.max(2,Math.round(4*img.width/Math.max(40,drawW)))+'px)'
  x.drawImage(img,0,0)
  x.globalCompositeOperation='source-in';x.fillStyle='#342037';x.fillRect(0,0,cv.width,cv.height)
  if(silCache.size>=64)silCache.delete(silCache.keys().next().value)
  byW.set(bucket,cv)
  return cv
}
// v56.31 (PERF.md Lever 6): aura()'s geometry is always the same
// radial falloff (inner .12 -> outer 1) — only the colour varies. One
// cached unit-space gradient per colour, positioned/scaled by the
// transform; the painted disc is identical, but chests, coins, shots
// and boss glows no longer allocate a gradient every frame.
const auraGradCache=new Map()
function aura(c,x,y,r,color){
  if(!(r>0))return
  let glow=auraGradCache.get(color)
  if(!glow){
    glow=c.createRadialGradient(0,0,.12,0,0,1)
    glow.addColorStop(0,color+'b4');glow.addColorStop(1,color+'00')
    if(auraGradCache.size>=64)auraGradCache.delete(auraGradCache.keys().next().value)
    auraGradCache.set(color,glow)
  }
  c.save();c.translate(x,y);c.scale(r,r)
  c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore()
}
function emblem(c,img,x,y,size,angle=0,scale=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,1)
  c.drawImage(img,-size/2,-size/2,size,size);c.restore()
}
function tinted(image,filter){
  if(filter==='none')return image
  const canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  const c=canvas.getContext('2d')
  c.filter=filter;c.drawImage(image,0,0)
  return canvas
}

// Anchor the view to position alone. Turning in place must never pan the scene.
export function cameraTarget(p,w,length){
  const focus=p.action?.type==='blink'||p.action?.type==='phantomPursuit'?p.action.sx:p.x
  return clamp(focus-w*.5,0,Math.max(0,length-w))
}

export class Renderer{
  constructor(canvas,art,dock){
    this.dock=dock
    this.canvas=canvas;this.art=art;this.c=canvas.getContext('2d',{alpha:false})
    this.resize()
    if(dock && typeof ResizeObserver!=='undefined'){
      this.dockObserver=new ResizeObserver(()=>this.measureDock())
      this.dockObserver.observe(dock)
    }
    const r=dice(38)
    this.motes=Array.from({length:68},()=>[r(),r(),r(),r()])
    this.stripCap=1.5;this.moteN=68;this._perfVersion=-1
  }
  resize(){
    const el=this.canvas,w=el.clientWidth,h=el.clientHeight
    // v55.07: Performance mode render scale (perf.js). Off / desktop are
    // exactly the old behaviour: DPR cap 2, scale 1.0.
    const pr=perfRender(w,h)
    this._perfRenderKey=pr.key+'|'+pr.dprCap+'|'+pr.scaleMul
    const dpr=Math.min(devicePixelRatio||1,pr.dprCap)*pr.scaleMul
    this.w=clamp(758*w/h,605,1830);this.h=this.w*h/w
    el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
    this.scale=el.width/this.w
    this.cssScale=w/this.w
    this.measureDock()
    this.reset=true;this.terrain=new Map()
  }
  measureDock(){
    this.floorY=this.h*.85
    if(!this.dock?.getBoundingClientRect)return
    this.dockBounds=this.dock.getBoundingClientRect()
    const layout=getComputedStyle(this.dock).getPropertyValue('--touch-layout').trim()
    if(!layout||!this.dockBounds.height)return
    // Clear the stacked controls. Limit camera lift on shallow landscape screens.
    const bar=this.dock.querySelector('#hotbar')
    if(!bar)return
    const top=bar.getBoundingClientRect().top-this.canvas.getBoundingClientRect().top
    const wrapped=bar.offsetHeight>60
    const minFloor=layout==='stack' ? .53 : wrapped ? .57 : .73
    this.floorY=clamp((top-7)/this.cssScale,this.h*minFloor,this.h*.85)
  }
  // Fade only the small patch of controls covering the PenPen at map edges
  // or on tall screens. Touch targets stay in place.
  revealPlayer(p,floor,width,height){
    const bounds=this.dockBounds
    if(!bounds)return
    const scale=this.cssScale,r=Math.ceil(Math.max(width,height)*scale*.8)
    const x=Math.round((p.x-this.x)*scale-bounds.left)
    const y=Math.round((floor+p.y-height*.5)*scale-bounds.top)
    const mask=y+r<0?'':`radial-gradient(circle ${r}px at ${x}px ${y}px, #0001 63%, #000 100%)`
    if(this.dockMask!==mask){
      this.dock.style.maskImage=mask
      this.dockMask=mask
    }
  }
  zoneArt(g){
    this.scenery={}
    for(const k of ['tropics','hedge','bench','bicycle','shelter']){
      this.scenery[k]=tinted(this.art[k],g.zone.tint)
    }
    // v38.13: platform top-surface textures pass through untinted (the
    // tiles' colours are the approved ones); streets.js falls back to
    // the flat top fill when a key is absent.
    for(const t of ['plaza','digital','park','heritage','railway','market','harbour','street','mall','campus','water','riverside','river','garden','bazaar','walkway','kampong']){
      const pic=this.art['platform-top-'+t]
      if(pic)this.scenery['platform-top-'+t]=pic
    }
    // v43.11: interior zones sample their own panorama for the ghost
    // tier (streets.js paintStreet interior branch).
    if(g.zone.interior&&this.art[g.zone.bg])this.scenery[g.zone.bg]=this.art[g.zone.bg]
    this.stage=g.s.stage;this.terrain.clear()
  }
  trackCamera(p,length,dt){
    const {w,h}=this
    const aim=cameraTarget(p,w,length)
    const up=Math.min(0,p.y+Math.max(0,Math.min(h*.31,this.floorY-h*.40)))
    if(this.reset){this.x=aim;this.y=up;this.reset=false}
    // Very Fast returns to its origin. Hold the actual view, including any
    // tracking lag left from running or jumping immediately before the cast.
    if(p.action?.type==='phantomPursuit')return
    this.x+=(aim-this.x)*(1-Math.exp(-6*dt))
    this.y+=(up-this.y)*(1-Math.exp(-7.8*dt))
    // Keep the player visible even on a fast drop from a high ledge.
    this.y=Math.max(this.y,p.y+this.floorY-h*.93)
  }
  frame(g,dt){
    // v55.07: react to Performance-mode state changes (mode switch or an
    // Auto step) — resize only on an actual scale change, and rebuild the
    // terrain strips when the strip factor flips.
    const snap=perfSnapshot()
    if(snap.version!==this._perfVersion){
      this._perfVersion=snap.version
      if(snap.stripCap!==this.stripCap){this.stripCap=snap.stripCap;this.terrain?.clear()}
      this.moteN=snap.motes
      const pr=perfRender(this.canvas.clientWidth,this.canvas.clientHeight)
      if(this._perfRenderKey&&pr.key+'|'+pr.dprCap+'|'+pr.scaleMul!==this._perfRenderKey)this.resize()
    }
    if(g.s.id===7)g.pengy.frame(dt*1000)
    if(this.stage!==g.s.stage)this.zoneArt(g)
    const {w,h,c,art}=this,p=g.player,t=g.time
    this.trackCamera(p,g.zone.length,dt)
    const floor=(g.zone.plane25d?h-g.zone.bgGroundDrop:this.floorY)-this.y
    c.setTransform(this.scale,0,0,this.scale,0,0)
    const comboShake=g.twinFang?.shake||0
    const shakeX=Math.sin(t*73)*g.shake+Math.sin(t*157)*comboShake,shakeY=Math.cos(t*58)*g.shake*.65+Math.sin(t*191)*comboShake*.45
    // v55.08: plush() reads these to expose the name-label anchor.
    this._floor=floor;this._shakeX=shakeX;this._shakeY=shakeY
    streetPanorama(this,g,floor,shakeX,shakeY)
    if(g.s.id===7)g.pengy.setViewport({left:this.x-shakeX,top:-floor-shakeY,width:w,height:h})
    c.save()
    c.translate(-this.x+shakeX,floor+shakeY)
    if(g.s.id!==1)g.kit?.background(c,{left:this.x-shakeX,top:-floor-shakeY,width:w,height:h})
    if(g.s.id===7)g.pengy.paintBackground(c)
    if(g.s.id===2)g.areaSkills?.paintBackground?.(c,art) // v37.7: Hehe Big Bang's nebula panel draws behind the actors
    if(g.s.id===4)g.dream?.paintBackground(c,{left:this.x-shakeX,top:-floor-shakeY,width:w,height:h})
    if(g.capstoneZone)paintCapstoneBack(c,g) // v56.39: zone backdrop under the platform art
    this.environment(g)
    for(const p of g.zone.__edProps||[]){const img=art[p.art];if(img?.width){const wd=p.h*img.width/img.height;c.drawImage(img,p.x-wd/2,(p.y||0)-p.h,wd,p.h)}} // v49.11: editor-placed props (override only)
    if(g.s.id===1)g.kit.background(c,{left:this.x-shakeX,top:-floor-shakeY,width:w,height:h})
    this.battle(g)
    c.restore()
    for(let mi=0;mi<this.moteN;mi++){
      const [rx,ry,s,b]=this.motes[mi]
      const x=((rx*w-t*(10+19*s)-this.x*.025)%w+w)%w
      const y=(ry*h*.8+t*(9+s*9)+Math.sin(t*2+b*8)*6)%(h*.8)
      c.globalAlpha=Math.max(0,Math.sin(t*2+rx*52))*.88
      if(b<.43){
        c.fillStyle=g.zone.theme==='water'?'#bef8ff':b>.22?'#fffda8':'#ffbbcc'
        c.beginPath();c.ellipse(x,y,2+s*5,1.1+2*s,t+21*b,0,TAU);c.fill()
      }else shine(c,x,y,2+s*4,'#fffde0')
    }
    c.globalAlpha=1
    drawDevOverlay(this,g,floor) // v49.10: dev-mode measuring overlay (off unless toggled)
  }
  // Keep the scene, actors, numbers and UI sharp. Only the translucent
  // effects layer uses a smaller working surface during dense volleys.
  foreground(g){
    const {c,art,w}=this
    const crowded=g.flashes.length>=22||g.effects.length>=80
    let layer=c
    if(!this.preview&&crowded&&this.canvas.width>1080){
      const buffer=this.fxBuffer??=document.createElement('canvas')
      const scale=Math.min(.72,810/this.canvas.width)
      const width=Math.round(this.canvas.width*scale),height=Math.round(this.canvas.height*scale)
      if(buffer.width!==width||buffer.height!==height){
        buffer.width=width;buffer.height=height
      }
      layer=buffer.getContext('2d')
      const tx=c.getTransform()
      layer.resetTransform();layer.clearRect(0,0,width,height)
      layer.scale(width/this.canvas.width,height/this.canvas.height)
      layer.transform(tx.a,tx.b,tx.c,tx.d,tx.e,tx.f)
    }
    drawFlights(layer,g,art)
    for(const b of g.shots){
      if(b.dream||b.acoustic||b.x<this.x-180||b.x>this.x+w+180)continue
      if(b.fx)drawTrail(layer,b,art)
      else{
        aura(layer,b.x,b.y,b.size,b.color)
        sprite(layer,art[b.icon]||art.orb,b.x,b.y,b.size,Math.sin(g.time*11)*.25)
      }
    }
    g.twinFang?.drawEffects(layer)
    drawFlashes(layer,g,art,this.x-130,this.x+w+130)
    g.twinFang?.drawRushes(layer,art)
    if(g.s.id===2){g.phantom?.paint(layer,art);g.voidstep?.paint(layer,art);g.chaosExecution?.paint(layer,art);g.areaSkills?.paint(layer,art);paintEchoes(layer,g)}
    if(layer!==c){
      c.save();c.resetTransform()
      c.drawImage(this.fxBuffer,0,0,this.canvas.width,this.canvas.height)
      c.restore()
    }
  }
  battle(g){
    const {c,art,w}=this,p=g.player,t=g.time
    if(g.s.id===5||g.s.id===1||g.s.id===7)for(const m of g.enemies){
      const img=art[m.skin]
      if(img?.width)m.renderHeight=m.artHeight??m.w*img.height/img.width
    }
    g.kit?.paint(c,true)
    if(g.s.id===7)g.pengy.paint(c,true)
    if(g.s.id===3)g.acoustic?.paintVenues(c)
    drawSkills(c,g,art)
    if(g.s.id===3){acousticArt.paintBassBoost(c,g);acousticArt.paintResonanceBuff(c,g)}
    const actors=g.zone.plane25d?[...g.enemies,p].sort((a,b)=>a.y-b.y):g.enemies
    for(const m of actors){
      if(m===p){this.plush(g);continue}
      if(m.hidden)continue // v37.11: inside the washer drum — the kit draws captives behind the glass itself
      if(m.x+160<this.x||m.x-160>this.x+w)continue
      this.monster(m,t,g.zone.boss,g.map.platforms)
    }
    if(!g.zone.plane25d)this.plush(g)
    this.foreground(g)
    if(g.s.id===3){g.acoustic?.paint(c);acousticArt.paintPresto(c,g)}
    if(g.s.id===4)g.dream?.paint(c)
    g.kit?.paint(c,false)
    if(g.s.id===7)g.pengy.paint(c,false)
    if(g.capstoneZone)paintCapstoneFront(c,g) // v56.39: zone front layer over the actors
    const visibleEffects=g.effects.filter(f=>f.life>0&&(f.anchor?.x??f.x)>=this.x-200&&(f.anchor?.x??f.x)<=this.x+w+200)
    for(const f of orderCombatEffects(visibleEffects,g.time,this.cssScale)){
      const a=clamp(f.life/f.max,0,1)
      c.globalAlpha=Math.min(1,a*2)
      if(f.kind==='snack')eating(c,art,p,f)
      else if(f.kind==='damage')damageLabel(c,f,g.time,this.cssScale)
      else if(f.kind==='text')label(c,f.x,f.y,f.text,f.size,f.color)
      else if(f.kind==='reward')rewardLabel(c,f,this.cssScale)
      else if(f.kind==='spark')shine(c,f.x,f.y,f.size*a,f.color)
      else if(f.kind==='dispel'){
        if(f.id===3)sprite(c,art.tune,f.x,f.y-30*(1-a),35*a,t*4)
        else for(const d of [-1,1]){
          c.strokeStyle='#fff2ff';c.lineWidth=4*a;c.beginPath()
          c.moveTo(f.x-35,f.y-d*20);c.lineTo(f.x+35,f.y+d*20);c.stroke()
        }
      }
      else{
        c.globalAlpha=a*.9;c.lineWidth=12*a;c.strokeStyle=f.color;c.beginPath()
        const r=f.r*(1-a*a)
        c.ellipse(f.x,f.y,r,f.kind==='jump'?r*.26:r,0,0,TAU);c.stroke()
        c.globalAlpha=a*.17;c.fillStyle=f.color;c.fill()
        if(f.icon){
          c.globalAlpha=Math.min(1,2*a)
          for(let i=0;i<10;i++){
            const angle=i*TAU/10+(1-a)*.55
            emblem(c,art[f.icon],f.x+r*Math.cos(angle),f.y+r*Math.sin(angle),34+6*a,Math.sin(angle)*.28)
          }
        }
      }
      c.globalAlpha=1
    }
  }
  environment(g){
    const c=this.c,a=this.art,t=g.time,low=this.x,high=low+this.w
    const prop=(pic,x,y,w,h)=>{
      if(x+w/2>low&&x-w/2<high)c.drawImage(pic,x-w/2,y-h,w,h)
    }
    // Cache static terrain in view-sized strips. Limit resolution on high-DPI phones.
    // v55.07: the factor cap is 1.5 at full quality, 1.0 in Performance mode.
    const factor=Math.min(this.stripCap??1.5,this.scale),chunk=900
    const terrainTop=g.zone.plane25d?g.zone.backgroundHeight:Math.max(940,...g.map.platforms.map(p=>48-p.y))
    for(let k=Math.floor(low/chunk);k<=Math.floor(high/chunk);k++){
      if(!this.terrain.has(k)){
        const tile=document.createElement('canvas')
        tile.width=Math.ceil(chunk*factor);tile.height=Math.ceil((terrainTop+this.h*.4)*factor)
        const ctx=tile.getContext('2d')
        ctx.scale(tile.width/chunk,factor);ctx.translate(-k*chunk,terrainTop)
        paintStreet(g,ctx,this.scenery,k*chunk,(k+1)*chunk,this.h*.4)
        this.terrain.set(k,tile)
      }
      const tile=this.terrain.get(k)
      c.drawImage(tile,k*chunk,-terrainTop,chunk+.45,tile.height/factor)
    }
    for(const k of this.terrain.keys())if(k*chunk<low-2*chunk||k*chunk>high+chunk)this.terrain.delete(k)
    portals(this,g)
    if(g.run)warning(c,g)
    else zoneWarnings(c,g,terrainTop)
    g.map.chests.forEach(({x,y},i)=>{
      // The full glow, sparkle and shadow fit inside this conservative
      // margin, including the maximum camera shake. Skip off-screen effects.
      if(g.s.opened.includes(i)||x<low-160||x>high+160)return
      shadow(c,x,y,56)
      aura(c,x,y-31,79,'#ffda58')
      prop(a.chest,x,y+9,86,84)
      shine(c,x-26,y-45,7+4*Math.sin(t*4),'#fffade')
      shine(c,x+23,y-64,5+4*Math.cos(t*4),'#fffade')
    })
    g.map.coins.forEach(({x,y},i)=>{
      if(g.s.found.includes(i)||x>high+40||x<low-40)return
      y+=Math.sin(t*3+i*.55)*4
      aura(c,x,y,29,'#ffec6a')
      emblem(c,a.tuna,x,y,32,0,.91+Math.sin(t*3-i)*.09)
      shine(c,x+10,y-11,Math.max(0,7*Math.sin(t*3+i*3)),'#fff')
    })
  }
  monster(m,t,bossName,platforms=[]){
    const c=this.c,x=m.x,y=m.y,img=this.art[m.skin],h=m.artHeight??m.w*img.height/img.width,w=m.artHeight?h*img.width/img.height:m.w
    // v38.12: on a platform, the shadow sits mid-surface (x+15 on the
    // stand line); on the street it keeps the plain anchor.
    const onPlat=platforms.some(q=>m.base===q.y&&x>=q.x&&x<=q.x+q.w)
    shadow(c,onPlat?x+15:x,m.base,w*.66)
    c.save();c.translate(x,y-h*.5)

    if(m.reaction)hitPose(c,m,t,h)
    if(m.stun<=0)c.rotate(Math.sin((t+m.phase)*5)*.065)
    c.scale(-m.dir,1)
    c.drawImage(img,-w/2,-h/2,w,h)
    if(m.hit>0&&typeof document!=='undefined'){
      c.globalAlpha=Math.min(1,(m.hit/.14)**2)
      c.drawImage(highlight(img),-w/2,-h/2,w,h)
    }
    if(m.ballWindup>0&&typeof document!=='undefined'){
      // v55.11: Ball-standard wind-up — the boss flashes brighter as
      // the charge builds (ballWindup counts the warning seconds
      // left, BALL_WINDUP_SECONDS -> 0, so charge runs 0 -> 1).
      const charge=1-m.ballWindup/BALL_WINDUP_SECONDS
      c.globalAlpha=Math.min(.7,charge*charge*.85)
      c.drawImage(highlight(img),-w/2,-h/2,w,h)
      c.globalAlpha=1
    }
    c.restore()
    if(m.ballWindup>0){
      // The charge glow around the boss, growing with the same charge.
      const charge=1-m.ballWindup/BALL_WINDUP_SECONDS
      aura(c,x,y-h*.5,34+40*charge,'#ff5275')
      shine(c,x,y-h*.5,7+11*charge,'#fff0f5')
    }
    if(m.boss){
      aura(c,x,y-h-16,45,'#ffcb40')
      emblem(c,this.art.star,x,y-h-12,40)
    }
    if(m.name)label(c,x,y-h-(m.elite?55:38),(m.rare?'★ Rare · ':'')+m.name,14)
    if(m.enraged)label(c,x,y-h-94,m.enrageBonus>0?'▲ Enrage +'+Math.round(m.enrageBonus*100)+'%':'▲ Enraged',18,'#ff8b74') // v56.21: the dungeon enrage is cadence-only (enrageBonus stays 0) — the label no longer claims a damage bonus that does not exist
    if(m.elite)label(c,x,y-h-34,'Elite',16,'#f6caff')
    statusArt(c,this.art,m,t,h)
    if(!this.preview&&(m.hp<m.max||m.boss)){
      const width=m.boss?172:64,top=y-h-(m.boss?53:24)
      if(m.boss&&bossName)label(c,x,top-9,bossName,21) // v38.02: boss-flagged mobs in nameless zones (the training dummy) skip the name label
      c.fillStyle='#422740';c.beginPath();c.roundRect(x-width/2-2,top,width+4,10,5);c.fill()
      c.fillStyle='#fa5678';c.beginPath();c.roundRect(x-width/2,top+2,width*m.hp/m.max,6,3);c.fill()
    }
  }
  plush(g){
    const c=this.c,t=g.time,p=g.player,h=g.hero,a=this.art
    let img=g.kit?.body||a['p'+g.s.id],w=h.width
    if(g.s.id===6&&(p.slap>0||p.action?.type==='slam')){
      if(p.action?.type==='slam'){
        // Turn at the apex of Sumo Slam, showing the feet tucked under his back.
        const age=p.action.age
        img=age<.09?a.rise:age<.21?a.stand:age<.4?a.back:a.rise
      }else{
        const phase=p.slap*(p.slapSpeed||1)
        img=phase>.42||phase<.09?a.rise:phase>.31||phase<.17?a.stand:a.slap
      }
      w=img===a.slap?160:img===a.stand?134:img===a.back?96:h.width
    }
    const height=w*img.height/img.width
    this.revealPlayer(p,(g.zone.plane25d?this.h-g.zone.bgGroundDrop:this.floorY)-this.y,w,height)
    const hop=p.grounded?(p.vx?Math.abs(Math.sin(t*12))*10:Math.sin(t*3)*2+2):0
    const combo=g.s.id===2&&!p.action&&!p.motion?g.twinFang?.active:null
    const y=combo?p.y:p.y-hop+4-(p.action?.type==='nap'?27:0)
    let ground=g.zone.plane25d?surfaceShadow(p):0
    if(!g.zone.plane25d)for(const q of g.map.platforms)if(p.x>q.x&&p.x<q.x+q.w&&p.y<=q.y)ground=Math.min(q.y,ground)
    shadow(c,(g.zone.plane25d?p.upper:ground<0)?p.x+15:p.x,ground,w*.66) // v38.12: mid-surface on platforms
    if(p.action?.type==='nap')sprite(c,a.pillow,p.x,p.y-18,122)
    if(g.s.id===7)g.pengy.body(c,img)
    else {
    c.save();c.translate(p.x+(img===a.slap?p.dir*16:0),y-height/2)
    const comboPose=g.kit?.pose(c,height)||g.s.id===2&&g.twinFang?.paintPose(c,height)
    if(!comboPose&&!p.action&&!p.motion&&g.visuals.length)castPose(c,g,height)
    c.scale((g.s.id===1?-1:1)*(combo?combo.dir:p.dir),1)
    if(!comboPose)c.rotate((p.grounded?(p.vx?Math.sin(t*12)*.06:0):p.vy*.00017)+(g.visuals.length?0:p.cast*.72))
    if(!p.action&&p.flash>0&&Math.sin(t*30)<-.25)c.globalAlpha=.63
    if(g.s.id===2)c.globalAlpha*=g.voidstep?.opacity()??1
    // v55.07: prerendered silhouette sprite replaces the per-frame
    // shadowBlur (was #34203760, blur 4*scale device px, offsetY 3*scale
    // device px = 3 user units at draw time, alpha 0x60).
    const sil=shadowSilhouette(img,w)
    if(sil){
      const ga=c.globalAlpha
      c.globalAlpha=ga*(0x60/0xff)
      c.drawImage(sil,-w/2,-height/2+3,w,height)
      c.globalAlpha=ga
    }
    c.drawImage(img,-w/2,-height/2,w,height);c.restore()
    }
    if(g.s.id===2){if(g.phantom?.active)g.phantom.paintWeapon(c,a);else if(g.chaosExecution?.active&&g.time-g.chaosExecution.active.start<g.chaosExecution.active.duration)g.chaosExecution.paintWeapon(c,a);else if(g.twinFang?.active)g.twinFang.paintWeapon(c,a);else g.areaSkills?.paintWeapon(c,a)}
    if(p.action?.type==='nap')zzz(c,p.x+24,y-82,t)
    if(this.preview)return
    const ny=y-height-35
    // v55.08: expose this name label's screen position so the DOM cast
    // label can sit above it (ui/cast-label.js positionCastLabel).
    this.nameAnchor=nameLabelAnchor(p.x,ny,{x:this.x,shakeX:this._shakeX||0,floor:this._floor||0,shakeY:this._shakeY||0,cssScale:this.cssScale})
    label(c,p.x,ny,h.name,PLAYER_NAME_FONT_SIZE,'#fff','#202d50')
    c.fillStyle='#ffde4e';c.lineWidth=2.5;c.strokeStyle='#624020'
    c.beginPath();c.moveTo(p.x-8,ny+8);c.lineTo(p.x,ny+17);c.lineTo(p.x+8,ny+8);c.closePath();c.stroke();c.fill()
  }
}

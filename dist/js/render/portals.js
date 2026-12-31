import {stages,lines,lock,neighbor,isBus,canRide,stop,firstClear,displayName,ewlHub} from '../world/network.js'
import {heroes} from '../core/data.js'
import {SAY,STATIONS,DECK_Y} from '../world/tutorial.js'
import {sprite} from './battle-art.js'

const HOLO=new Set(['#133e3d','#0a4745','#52247c','#092c46ed'])
// v55.07: signboard shadows were the hottest always-on shadowBlur paths
// (portals paint every frame). They are now prerendered ONCE per sign size
// into a sprite — the source rect is drawn off-canvas so only its shadow
// lands in the sprite — and blitted per frame. Canvas shadow blur/offset
// are DEVICE-space (verified: reach is identical at scale 1 and 3), so the
// sprite is baked at device resolution for the current view scale and
// drawn under an identity transform. Identical shadow, no per-frame blur
// pass. Sign gradients are cached by their exact geometry the same way
// (signs are static per map, so the hit rate is ~100%).
const signShadowCache=new Map()
function paintSignShadow(c,x,y,w,h,r,blur,offY,alpha=1){
  // Bare stub contexts (unit tests) lack getTransform/drawImage: keep the
  // native-shadow call shape there with a transparent fill (casts
  // nothing, paints nothing) and let the caller's real fill proceed.
  if(typeof document==='undefined'||typeof c.getTransform!=='function'||typeof c.drawImage!=='function'){
    c.save();c.shadowColor='rgba(8,26,44,0.38)';c.shadowBlur=blur;c.shadowOffsetY=offY
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle='rgba(0,0,0,0)';c.fill();c.restore();return
  }
  const m=c.getTransform(),sc=m.a||1
  const dw=Math.round(w*sc),dh=Math.round(h*sc),dr=Math.max(1,Math.round(r*sc))
  const key=dw+'x'+dh+'|'+dr+'|'+blur+'|'+offY+'|'+alpha
  let cv=signShadowCache.get(key)
  if(!cv){
    const pad=Math.ceil(blur*1.5)+2,drop=dh+pad*2
    cv=document.createElement('canvas')
    cv.width=dw+pad*2;cv.height=dh+pad*2
    const bx=cv.getContext('2d')
    bx.shadowColor='rgba(8,26,44,0.38)';bx.shadowBlur=blur;bx.shadowOffsetY=drop+offY
    // The native shadow's strength is modulated by the fill's own alpha;
    // bake the silhouette at the fill's average alpha to match.
    bx.beginPath();bx.roundRect(pad,pad-drop,dw,dh,dr);bx.fillStyle='rgba(0,0,0,'+alpha+')';bx.fill()
    cv.pad=pad
    if(signShadowCache.size>=96)signShadowCache.delete(signShadowCache.keys().next().value)
    signShadowCache.set(key,cv)
  }
  const dx=m.a*x+m.c*y+m.e,dy=m.b*x+m.d*y+m.f
  c.save();c.setTransform(1,0,0,1,0,0)
  c.drawImage(cv,dx-cv.pad,dy-cv.pad)
  c.restore()
}
const signGradCache=new Map()
function signGrad(key,make){
  let g=signGradCache.get(key)
  if(!g){
    g=make()
    if(signGradCache.size>=256)signGradCache.delete(signGradCache.keys().next().value)
    signGradCache.set(key,g)
  }
  return g
}
function tile(c,x,y,w,h,fill,r=4,stroke){
  if(HOLO.has(fill)){
    // Liquid glass signboard: floating frosted glass — soft drop shadow, milky
    // gradient, edge vignette, specular rim, sheen bands, bottom refraction strip.
    const gr=signGrad('tg|'+x+'|'+y+'|'+w+'|'+h,()=>{
      const g=c.createLinearGradient(0,y,0,y+h)
      g.addColorStop(0,'rgba(255,255,255,0.55)');g.addColorStop(.45,'rgba(224,241,251,0.27)');g.addColorStop(1,'rgba(186,218,239,0.40)')
      return g
    })
    c.save()
    paintSignShadow(c,x,y,w,h,r,18,6,0.4)
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=gr;c.fill()
    c.beginPath();c.roundRect(x,y,w,h,r);c.clip()
    // edge vignette (inner shade)
    const vg=signGrad('tv|'+x+'|'+y+'|'+w+'|'+h,()=>{
      const g=c.createRadialGradient(x+w/2,y+h/2,h*0.3,x+w/2,y+h/2,w*0.62)
      g.addColorStop(0,'rgba(110,150,185,0)');g.addColorStop(1,'rgba(110,150,185,0.20)')
      return g
    })
    c.fillStyle=vg;c.fillRect(x,y,w,h)
    // soft top-left light bloom
    const bl=signGrad('tb|'+x+'|'+y+'|'+w+'|'+h,()=>{
      const g=c.createRadialGradient(x+w*0.22,y+h*0.05,4,x+w*0.22,y+h*0.05,w*0.5)
      g.addColorStop(0,'rgba(255,255,255,0.34)');g.addColorStop(1,'rgba(255,255,255,0)')
      return g
    })
    c.fillStyle=bl;c.fillRect(x,y,w,h)
    // diagonal sheen bands
    c.fillStyle='rgba(255,255,255,0.11)'
    c.beginPath();c.moveTo(x+w*0.08,y+h);c.lineTo(x+w*0.42,y);c.lineTo(x+w*0.62,y);c.lineTo(x+w*0.28,y+h);c.closePath();c.fill()
    c.fillStyle='rgba(255,255,255,0.06)'
    c.beginPath();c.moveTo(x+w*0.55,y+h);c.lineTo(x+w*0.78,y);c.lineTo(x+w*0.88,y);c.lineTo(x+w*0.65,y+h);c.closePath();c.fill()
    // bottom refraction strip
    c.fillStyle='rgba(255,255,255,0.16)';c.fillRect(x,y+h*0.86,w,h*0.14)
    c.fillStyle='rgba(255,255,255,0.35)';c.fillRect(x,y+h*0.86,w,1.5)
    c.restore()
    // specular rim: bright top, mid sides, softer bottom
    c.save()
    c.beginPath();c.roundRect(x,y,w,h,r)
    c.strokeStyle='rgba(255,255,255,0.55)';c.lineWidth=1.5;c.stroke()
    c.beginPath();c.roundRect(x+0.75,y+0.75,w-1.5,h-1.5,Math.max(1,r-1))
    const rim=signGrad('tr|'+x+'|'+y+'|'+w+'|'+h,()=>{
      const g=c.createLinearGradient(0,y,0,y+h)
      g.addColorStop(0,'rgba(255,255,255,0.98)');g.addColorStop(0.5,'rgba(255,255,255,0.38)');g.addColorStop(1,'rgba(210,235,250,0.55)')
      return g
    })
    c.strokeStyle=rim;c.lineWidth=1.5;c.stroke()
    c.restore()
    return
  }
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
}

// v49.27 (xxRome, HUD/GUI chat): NPC signboards take the bundle's
// liquid glass — dimmed smoked body (white text stays readable),
// light-frame rim with a faint gold tint (NPC identity, distinct
// from the W prompts), specular top edge + soft drop shadow. Same
// geometry as the old solid navy pills; text keeps the INK outline.
function glassSign(c,x,y,w,h,r=12){
  c.save()
  paintSignShadow(c,x,y,w,h,r,14,5,0.93)
  const gr=signGrad('gg|'+x+'|'+y+'|'+w+'|'+h,()=>{
    const g=c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,'rgba(120,140,165,0.55)');g.addColorStop(.45,'rgba(52,72,102,0.68)');g.addColorStop(1,'rgba(22,36,58,0.80)')
    return g
  })
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=gr;c.fill()
  c.beginPath();c.roundRect(x,y,w,h,r);c.clip()
  const bl=signGrad('gb|'+x+'|'+y+'|'+w+'|'+h,()=>{
    const g=c.createRadialGradient(x+w*0.22,y+h*0.05,4,x+w*0.22,y+h*0.05,w*0.5)
    g.addColorStop(0,'rgba(255,255,255,0.30)');g.addColorStop(1,'rgba(255,255,255,0)')
    return g
  })
  c.fillStyle=bl;c.fillRect(x,y,w,h)
  c.fillStyle='rgba(255,255,255,0.14)';c.fillRect(x,y+h*0.86,w,h*0.14)
  c.restore()
  c.save()
  c.beginPath();c.roundRect(x,y,w,h,r)
  const rim=signGrad('gr|'+x+'|'+y+'|'+w+'|'+h,()=>{
    const g=c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,'rgba(255,255,255,0.98)');g.addColorStop(.55,'rgba(255,227,163,0.55)');g.addColorStop(1,'rgba(210,235,250,0.55)')
    return g
  })
  c.strokeStyle=rim;c.lineWidth=1.5;c.stroke()
  c.restore()
}
function text(c,label,y,size,fill='#fff',x=0,w=286){
  if(fill==='INK'){
    c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center'
    c.lineJoin='round';c.strokeStyle='#343a40';c.lineWidth=Math.max(3,size/6)
    c.strokeText(label,x,y,w)
    c.fillStyle='#ffffff';c.fillText(label,x,y,w)
    return
  }
  c.fillStyle=fill;c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center'
  c.fillText(label,x,y,w)
}
const PORTAL_ART={NE:['portal-nel',201],CC:['portal-ccl',174],DT:['portal-dtl',161],EW:['portal-ewl',156],NS:['portal-nsl',187]}
const STD_W=420,STD_H=114
function stdSign(c,yBot,top,chips,name){
  tile(c,-STD_W/2,yBot-STD_H,STD_W,STD_H,'#133e3d',10)
  if(top)text(c,top,yBot-STD_H+34,17,'INK',0,STD_W-36)
  const hasChips=chips&&chips.length
  c.font='900 21px Nunito, sans-serif'
  const chipsW=hasChips?chips.reduce((a,[code])=>a+(code.length>2?64:54)+8,-8):0
  const nameMax=STD_W-36-(hasChips?chipsW+10:0)
  const nw=name?Math.min(c.measureText(name).width,nameMax):0
  const total=chipsW+(hasChips&&name?10:0)+nw
  let x=-total/2
  const nameY=yBot-(top?35:47)
  if(hasChips)for(const [code,lk] of chips){
    const wch=code.length>2?64:54
    // v52.17: a chip key starting with '#' is a literal fill (the
    // dungeon mode chips), not an MRT line key.
    tile(c,x,nameY-22,wch,30,(lk&&lk[0]==='#'?lk:lines[lk])||'#666',6)
    text(c,code,nameY+1,15,'white',x+wch/2,wch-6)
    x+=wch+8
  }
  if(name){if(hasChips)x+=2;text(c,name,nameY,21,'INK',x+nw/2,nw+6)}
}
function sign(c,z,line2,locked){
  stdSign(c,-173,line2,(z.codes||[]).map(code=>[code,code.slice(0,2)]),displayName(z))
}
// Use the free side of an entrance when the label above its sign would
// collide with the top HUD or party rail. Work in CSS pixels, independent of DPR.
export function positionHint(hint,view,gate,player){
  const {cssScale:scale}=view
  const x=(gate.x-view.x)*scale,y=(view.floorY-view.y+gate.y)*scale
  // In portrait, the touch skills sit on top of the street entrance.
  // Pin the hint above the controls while the player is at that gate.
  const width=view.w*scale
  if(view.h>view.w&&width<=740&&view.dockBounds){
    hint.className=''
    hint.style.setProperty('--gate-x',Math.max(125,Math.min(width-70,x))+'px')
    hint.style.top=Math.min(y-149*scale,view.dockBounds.top-12)+'px'
    return
  }
  // v42.32: re-anchored to the merged board's top edge (−264) + the
  // same 16px gap the old pill top (−260) had.
  // v43.08: an exit with boardDy draws its board lower by that much
  // (Expo EWL's Changi board), so the hint anchor follows it down.
  const above=y-(280-(gate.boardDy||0))*scale
  const side=above<165||view.w*scale<740||x<165
  const d=gate.y?(x>view.w*scale/2?-1:1):-gate.step
  const offset=Math.max(126,(player.x-gate.x)*d+87)
  hint.className=side?(d>0?'rightSide':'leftSide'):''
  hint.style.setProperty('--gate-x',(side?x+d*(offset*scale+9):x)+'px')
  hint.style.top=(side?y-74*scale:above)+'px'
}
function entrance(c,a,g,{x,y,step,code,boardDy}){
  const {s,zone:z}=g,back=step<0
  const express=g.plan!=null&&canRide(s,g.plan)
  const reason=express?'':lock(s,step),open=!reason
  c.save();c.translate(x,y)
  const dest=stages[neighbor(s.stage,step)],bus=isBus(s.stage,step)
  // v42.32 (xxRome): the old hint pill's string, now the destination
  // board's second line — the Ride label for an express plan, the lock
  // reason when locked, else the Lv/type line (bus: its Local bus
  // line). An elevated exit prefixes its tier as ↑ L# (the old
  // separate tier sign is folded in; code + destination already sit on
  // line 1). No string that was shown before is dropped.
  // v42.33: the tier number divides by the zone's own platform
  // spacing (Bayfront's pilot spacing is 185, so its tier-1 portal at
  // y=-185 still reads L1; the hard-coded 164 was the old Bayfront
  // town spacing and would have printed a fractional tier).
  const hint=(y?'↑ L'+(-y/(z.platformSpacing??(z.town?164:156)))+' · ':'')+(express?'Ride · '+displayName(stages[g.plan]):reason||(bus?'Local bus · Lv. '+dest.level:'Lv. '+dest.level+'   ·   '+(dest.home?'Home':dest.boss?'Combat area':dest.town?(dest.mobs.length?'Market patrols':'Safe station'):'Combat area')))
  if(z.home&&back){
    // Keep the village street sign and awning intact; a lock reason or
    // Ride label (the only cases the old pill ever showed here) rides
    // as a second line in the same purple style.
    const extra=express||reason
stdSign(c,-165,extra?hint:('Lv. '+dest.level+' · '+(dest.town?'Safe station':'Combat area')),(dest.codes||[dest.code]).filter(Boolean).map(code=>[code,code.slice(0,2)]),displayName(dest))
  }else if(bus){
    c.drawImage(a.shelter,-140,-218,280,219)
    // The bus board keeps its own board but gets the same merge: the
    // Local bus / lock / Ride line becomes its second line.
stdSign(c,-165,(express||reason)?hint:('Lv. '+dest.level+' · Local bus'),(code?[code]:((dest.codes&&dest.codes.length?dest.codes:(z.codes&&z.codes.length?z.codes:[dest.code||z.code]).filter(Boolean)))).map(cd=>[cd,cd.slice(0,2)]),displayName(dest))
  }else{
    // v42.32: the locked per-line portal model for the destination's
    // line, base on the floor line; the code-drawn stairwell below is
    // the load-failure fallback.
    // v50.35: the home Village is code-less now (NE14 sits on
    // Central), so a portal bound for home resolves its line model
    // through the same NE14 stand-in the local stop uses — the
    // Village is an NEL-route map, only its station code is gone.
    const model=PORTAL_ART[dest.line||(code||(dest.local||dest.home?'NE14':dest.code)||'').slice(0,2)]
    const img=model&&a[model[0]]
    if(img&&img.width)c.drawImage(img,-210,-model[1],420,model[1])
    else{
      // Stairwell, illuminated canopy, concrete pillars and brushed steel rails.
      tile(c,-117,-166,234,164,'#15324c',4,'#133048')
      tile(c,-101,-154,202,150,'#28516c')
      for(let i=0;i<8;i++){
        const w=90+10*i
        tile(c,-w/2,-95+12*i,w,12,i%2?'#56758c':'#7396ab',0)
        tile(c,-w/2,-95+12*i,w,3,'#c4e2ea',0)
      }
      for(const d of [-1,1]){
        tile(c,d*108-12,-164,24,161,'#b7cdd3',2,'#21435b')
        tile(c,d*108-9,-158,7,147,'#f2f7f7')
        for(const [stroke,width] of [['#435675',9],['#ffe276',4]]){
          c.beginPath();c.moveTo(d*52,-120);c.lineTo(d*89,-42);c.lineTo(d*89,0)
          c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
        }
      }
      tile(c,-141,-178,282,21,'#548595',8,'#2b4550')
      tile(c,-122,-167,244,8,'#96cada')
      tile(c,-108,-156,216,5,'#fff0a8')
    }
    // v43.08 (xxRome): boardDy pins this portal's board lower than
    // the standard float (Expo EWL's Changi board drops 76px so the
    // Tier 1 totem's art above it no longer covers it). Art, glow and
    // trigger are unaffected — only the board translates.
    // v50.35: empty codes are filtered out — the code-less home
    // Village's board carries no station chip (non-MRT map); every
    // coded destination's chip is unchanged.
    if(boardDy){c.save();c.translate(0,boardDy);sign(c,{...dest,codes:[code||(dest.local?'NE14':dest.code)].filter(Boolean)},hint,!open);c.restore()}
    else sign(c,{...dest,codes:[code||(dest.local?'NE14':dest.code)].filter(Boolean)},hint,!open)
  }
  if(open){portalGlow(c,a,g);portalArrow(c,a,g,0,-136)}
  else sprite(c,a.lock,0,-63,48)
  c.restore()
}
// Storefront artwork (2026-12-21): draw the approved image front, fitted
// inside the classic 296x196 shop box and anchored to the street. Returns
// false when the artwork has not loaded, so callers keep the code-drawn front.
function shopfront(c,img){
  if(!img||!img.width)return false
  let w=296,h=w*img.height/img.width
  if(h>196){h=196;w=h*img.width/img.height}
  c.drawImage(img,-w/2,-h,w,h)
  return true
}
// Keep the storefronts below the first walkway, 164 pixels above the street.
function hawker(c,a,drinks){
  if(shopfront(c,a[drinks?'shop-kopi':'shop-hawker']))return
  const trim=drinks?'#137f8a':'#c43f32',ink=drinks?'#094859':'#733524'
  tile(c,-117,-135,234,134,ink,6,'#442639')
  tile(c,-109,-110,218,76,'#412e39',2)
  for(let i=0;i<10;i++)tile(c,-108+i*22,-107,19,64,i%2?'#614340':'#543a37',2)
  tile(c,-111,-95,222,6,'#ffdf8f',3)
  tile(c,-115,-39,230,39,trim,5)
  for(let i=0;i<11;i++)tile(c,-109+i*20,-32,17,28,drinks?'#46bec1':'#ef9153',2)
  tile(c,-123,-46,246,10,'#ffe3a1',4,ink)
  const menu=drinks?['d1','d8','d12','d11','d5']:['f1','f2','f4','f7','f9']
  for(const [i,key] of menu.entries())sprite(c,a['item-'+key],(i-2)*43,-68,42)
  for(let i=0;i<11;i++)tile(c,-121+22*i,-121,22,24,i%2?'#fff5d4':trim,7,ink)
  tile(c,-124,-155,248,39,ink,8,'#fff2b3')
  text(c,drinks?'KOPI & TEH':'HAWKER STALL',-129,21,'#fffae7')
  tile(c,-68,-32,136,27,ink,6)
  text(c,drinks?'Drinks · MP':'Food · HP',-12,17,'#fffbce')
}
function outfitter(c,a,clothing,id){
  if(shopfront(c,a[clothing?'shop-uniqlo':'shop-armoury']))return
  const tint=clothing?'#e52b38':'#0861ca',frame=clothing?'#762635':'#18396e'
  tile(c,-123,-150,246,148,frame,6,'#28354e')
  tile(c,-117,-109,234,103,clothing?'#ffd9aa':'#96dbfa',3)
  for(let i=0;i<3;i++){
    const x=(i-1)*76
    tile(c,x-34,-103,68,72,clothing?'#fff3d6':'#e0faff',3)
    tile(c,x-26,-100,52,4,'#fff',2)
    if(clothing||i===1){
      const key=clothing?['top','bottom','hat'][i]:'weapon' // v56.02: universal weapon icon (banana + avocado), no longer per-hero w<id>
      c.save();c.beginPath();c.roundRect(x-26,-93,52,52,10);c.clip()
      c.drawImage(a['gear-'+key],x-26,-93,52,52);c.restore()
    }else{
      sprite(c,a[i?'bolt':'attack'],x,-67,45)
    }
    tile(c,x-30,-38,60,5,frame,2)
  }
  tile(c,-130,-156,260,46,tint,7,'#fff9eb')
  tile(c,-123,-112,246,5,'#ffe5ad',2)
  text(c,clothing?'UNIQLO':'PENPEN ARMOURY',-124,25)
  tile(c,-115,-30,230,28,frame,3)
  text(c,clothing?'Tops · Bottoms · Hats':'Universal weapons',-10,17)
}
// Bayfront's Gardens by the Bay Conservatories rest building (v42.29,
// xxRome): the approved dome image asset, drawn at the pack's specified
// 300x234 world units anchored by its base centre on the street — larger
// than the classic 296x196 shop box, so it does not go through shopfront.
// Returns false when the artwork has not loaded; the caller then falls
// through to the generic rest front below. (The v40.00 code-drawn Marina
// Bay Sands building, mbs(), was retired with this change — nothing
// references it any more, and its sign carried the old name.)
function domefront(c,img){
  if(!img||!img.width)return false
  c.drawImage(img,-150,-234,300,234)
  return true
}
// Bukit Panjang's taxi stand (v42.31, xxRome): the approved taxi-stand
// image asset (LTA-style stand + blue ComfortDelGro Prius, drawn at the
// pack's specified 420x196 world units, base on the street) replaces the
// code-drawn stairwell for the taxi exit. It carries the same portal
// furniture as entrance(): a destination board in the station-sign style
// (line-colour code tile + line-suffixed destination name, with the
// lock-reason / destination line merged in as its second line since
// v42.32), the open glow and the lock sprite, so the taxi reads as a
// portal and shows the east gate's state exactly like Bayfront's DT17
// portal does. Returns through the generic shelter sketch when the
// artwork has not loaded.
function taxistand(c,a,g,e){
  const {s}=g
  const dest=stages[e.dest]
  const reason=lock(s,e.step),open=!reason
  const hint=reason||('Lv. '+dest.level+'   ·   '+(dest.town?(dest.mobs.length?'Market patrols':'Safe station'):'Combat area'))
  c.save();c.translate(e.x,e.y)
  const img=a['portal-taxi']
  if(img&&img.width)c.drawImage(img,-210,-196,420,196)
  else{
    for(const d of [-186,-64,116,186])tile(c,d,-148,8,148,'#425562')
    tile(c,-204,-156,408,12,'#20508c',4)
    tile(c,-152,-82,304,62,'#1257a7',18,'#0d3f7c')
    text(c,'TAXI',-40,22,'#fff',0,140)
  }
  // Destination board above the shelter roof, in the sign() colours.
  // v42.32: the taxi keeps its own artwork (excluded from the per-line
  // model swap) but its board gets the same merged treatment as
  // entrance() — one teal board (−282..−196): the lock-reason /
  // destination line rides as line 2 at the old pill's baseline, the
  // code chip + destination keep line 1 exactly. The separate navy /
  // maroon pill is gone.
  stdSign(c,-196,reason?hint:('Lv. '+dest.level+' · Taxi ride'),[[e.code,e.code.slice(0,2)]],displayName(dest))
  if(open){portalGlow(c,a,g,56);portalArrow(c,a,g,56,-142)}
  else sprite(c,a.lock,0,-63,48)
  c.restore()
}
// v43.00 EWL portal family. One parameterised transfer totem serves
// every line-transfer exit: the destination line's portal model under
// a two-chip board (origin line colour + destination line colour), so
// an interchange reads as a meeting of two lines. The Grab stand, the
// Changi T3 facade and the future-expansion stubs are their own
// draws, each following the taxi stand's furniture pattern (merged
// board, open glow, lock sprite).
function portalGlow(c,a,g,x=0,y=0){
  const img=a['portal-vortex']
  if(img&&img.width)c.drawImage(img,x-75,y-172,150,180)
}
function portalArrow(c,a,g,x,y){sprite(c,a.jump,x,y+Math.sin(g.time*4)*5,44,Math.PI)}
function transferTotem(c,a,g,e){
  const {s,zone:z}=g
  const dest=stages[e.dest]
  const reason=lock(s,e.step),open=!reason
  const hint=reason||('Lv. '+dest.level+'   ·   '+(dest.boss?'Combat area':dest.town?'Safe station':'Interchange'))
  c.save();c.translate(e.x,e.y)
  if(open)portalGlow(c,a,g)
  const model=PORTAL_ART[dest.line]
  const img=model&&a[model[0]]
  if(img&&img.width)c.drawImage(img,-210,-model[1],420,model[1])
  else{
    for(const d of [-1,1]){
      tile(c,d*96-11,-168,22,166,'#b7cdd3',2,'#21435b')
      tile(c,d*96-8,-162,6,150,'#f2f7f7')
    }
    tile(c,-141,-182,282,21,'#548595',8,'#2b4550')
    tile(c,-122,-171,244,8,'#96cada')
  }
  // Two-chip board: origin line chip + destination line chip + name.
  const fromCode=(z.code||'').slice(0,2),toCode=(dest.code||'').slice(0,2)
  stdSign(c,-196,hint,[[fromCode,fromCode],[toCode,toCode]],displayName(dest))
  if(!open)sprite(c,a.lock,0,-63,48)
  if(open)portalArrow(c,a,g,0,-142)
  c.restore()
}
// The Grab ride (v43.00; two-way since v43.06 — Pasir Ris's left end
// carries the matching return stand to Expo EWL): its own green car
// + pickup-bay artwork (NOT the ComfortDelGro taxi asset). lock()
// leaves a Grab stand open once its map is reached.
function grabStand(c,a,g,e){
  const {s}=g
  const dest=stages[e.dest]
  const reason=lock(s,e.step),open=!reason
  // v43.06: the return stand's board reads as the ride back to the
  // hub (a safe map — no level to quote); the outbound keeps its Lv.
  const hint=reason||(e.dest===ewlHub?'Grab ride back · Safe hub':'Grab ride · Lv. '+dest.level)
  c.save();c.translate(e.x,e.y)
  if(open)portalGlow(c,a,g,56)
  const img=a['portal-grab']
  if(img&&img.width)c.drawImage(img,-210,-189,420,189)
  else{
    for(const d of [-186,-64,116,186])tile(c,d,-148,8,148,'#425562')
    tile(c,-204,-156,408,12,'#008354',4)
    tile(c,-152,-82,304,62,'#00a35c',18,'#00703f')
    text(c,'GRAB',-40,22,'#fff',0,140)
  }
  stdSign(c,-196,reason?hint:(e.dest===ewlHub?'Grab ride back · Safe hub':'Lv. '+dest.level+' · Grab ride'),[[dest.code,dest.code.slice(0,2)]],displayName(dest))
  if(!open)sprite(c,a.lock,0,-63,48)
  if(open)portalArrow(c,a,g,56,-142)
  c.restore()
}
// Changi Airport T3 facade (v43.00; opened in v43.11): a wide
// terminal-front gate. Before the Changi boss falls, lock() answers
// with the boss gate and the lock sprite shows; once Changi Airport
// EWL is first-cleared the gate OPENS into T3 — gold board, portal
// glow and the jumping marker, no lock sprite (the v43.00 cleared
// state read "Future expansion"; the map exists now).
function t3Facade(c,a,g,e){
  const {s}=g
  const reason=lock(s,e.step)
  const open=!reason
  c.save();c.translate(e.x,e.y)
  const img=a['portal-t3']
  // Real-T3 facade asset (1120x275, aspect 4.07): drawn 603 wide,
  // 148 tall (xxRome: ~10px higher, scaled proportionally, no
  // stretch), centred on the exit at the original position (the
  // right/up nudges were reverted at xxRome's direction). The
  // portal glow sits at the asset's middle (x 0), flushed down to
  // the asset's bottom: glow y -8 puts the expanding rings' bottom
  // edge (centre -70, max radius 70) exactly on the floor line.
  if(img&&img.width)c.drawImage(img,-302,-148,603,148)
  else{
    tile(c,-270,-205,540,200,'#7d8ea0',6,'#42566b')
    tile(c,-270,-205,540,44,'#42566b',6)
    for(let i=0;i<6;i++)tile(c,-250+i*88,-150,72,140,'#bcd9e8',3)
    text(c,'TERMINAL 3',-176,30,'#fff')
  }
  if(open)portalGlow(c,a,g,0,-8)
  stdSign(c,-147,open?'Lv. 200 · International departures':reason,null,'Singapore, Changi Airport T3')
  if(!open)sprite(c,a.lock,0,-70,48)
  if(open)portalArrow(c,a,g,0,-120)
  c.restore()
}
// Changi Airport T3 interior props + PenPens (v43.11, pack §2/§3):
// drawn in prototype order — signs, then Gate A1, then Koo Jii's
// station in front of the gate's left edge, then the four shop
// PenPens on the tier with pill name tags. All art is the pack's
// audited cutouts (art-cache loads them via zone.artAssets).
function t3Interior(view,g){
  const {c,art:a,x,w}=view,z=g.zone,props=z.t3Props||z.airportProps
  if(!props)return
  const pic=(img,cx,y,h)=>{if(!img||!img.width)return;const wd=h*img.width/img.height;if(cx+wd/2<x-60||cx-wd/2>x+w+60)return;c.drawImage(img,cx-wd/2,y-h,wd,h)}
  // v45.06: T3's glass partitions — full-height glass walls with a
  // door, standing on the two area seams. Drawn first (behind the
  // signs, station and PenPens), spanning the panorama's full
  // height: bottom on the background's bottom edge (ground +
  // bgGroundDrop), 800 tall at the asset's native aspect.
  // v46.02: the asset is xxRome's Divider Glassdoor — the
  // Entrance-door fin (open sliding doors under an Entrance sign;
  // panes ~30% opacity, doors ~70% in the art), so the hall reads
  // through the panes.
  if(props.partitions)for(const p of props.partitions)pic(a[p.art],p.x,(z.bgGroundDrop||0)+(p.dy||0),800)
  // Pack §3 sizes: signs ~165 tall, the Gate A1 facade ~250 tall,
  // Koo Jii's station ~280 wide (168 tall at its aspect).
  // v45.00: Type D airports declare airportProps — wayfinding signs
  // only (their gates and city doors are painted in the panorama;
  // the return gate / city portal are drawn as exits below).
  for(const s of props.signs)pic(a[s.art],s.x,0,165)
  if(props.gate)pic(a[props.gate.art],props.gate.x,0,250)
  if(props.station)pic(a[props.station.art],props.station.x,0,168)
  for(const node of z.nodes){
    if(!node.art)continue
    const img=a[node.art]
    if(!img||!img.width||node.x<x-160||node.x>x+w+160)continue
    const h=92,wd=h*img.width/img.height
    c.drawImage(img,node.x-wd/2,node.y-h,wd,h)
    // Pill name tag above the PenPen (prototype treatment).
    c.save();c.translate(node.x,node.y)
    c.font='900 15px Nunito, sans-serif'
    const tw=c.measureText(node.label).width+22
    glassSign(c,-tw/2,-h-30,tw,24,12)
    text(c,node.label,-h-13,15,'INK')
    c.restore()
  }
}
// v50.00: the Tutorial Promenade's own draw — portal boards for the
// skip / exit portals, the current station's gate barrier, Pen Ah
// on the deck, the signboards, the instructor with his speech
// bubble, and glass name plates (the v49.27 glassSign) throughout.
// (v50.12: the removed stations' props are gone from the zone, so
// only the surviving nodes are drawn.)
function tutBubble(c,say){
  c.save()
  c.font='600 14px Nunito, sans-serif'
  const words=say.split(' '),lines=[];let line=''
  for(const wd of words){if(line&&c.measureText(line+' '+wd).width>272){lines.push(line);line=wd}else line=line?line+' '+wd:wd}
  if(line)lines.push(line)
  const shown=lines.slice(0,5),bw=292,bh=shown.length*18+18
  c.translate(0,-132-bh)
  c.beginPath();c.roundRect(-bw/2,0,bw,bh,12);c.fillStyle='rgba(255,255,255,.94)';c.fill()
  c.beginPath();c.moveTo(-8,bh);c.lineTo(8,bh);c.lineTo(0,bh+10);c.closePath();c.fill()
  c.fillStyle='#17304f';c.textAlign='left'
  shown.forEach((ln,i)=>c.fillText(ln,-bw/2+12,20+i*18))
  c.restore()
}
function drawTutorial(view,g){
  const {c,art:a,x,w}=view,z=g.zone,t=g.s.tutorial
  // v50.03: the gate barrier stands on the ground (the nodes' y) —
  // exits[0] is the Skip portal, whose y is now its high platform.
  const mid=z.nodes[0]?.y??0
  for(const e of z.exits){
    if(e.x<x-260||e.x>x+w+260)continue
    c.save();c.translate(e.x,e.y)
    if(e.tut==='exit'&&t&&!t.done){sprite(c,a.lock,0,-61,61);stdSign(c,-153,'Tutorial · Locked',null,'Singapore, Punggol Coast')}
    else if(e.tut==='skip'){portalGlow(c,a,g);stdSign(c,-153,'Tutorial · Optional',null,'Skip to Punggol Coast');portalArrow(c,a,g,0,-124)}
    else{portalGlow(c,a,g);stdSign(c,-153,'Lv. 1 · First map',null,'Singapore, Punggol Coast');portalArrow(c,a,g,0,-124)}
    c.restore()
  }
  if(t&&!t.done){
    const gate=STATIONS[t.step]?.gate??-1
    if(gate>0&&gate>x-60&&gate<x+w+60){
      c.save();c.translate(gate,mid)
      for(let i=0;i<12;i++){c.fillStyle=i%2?'#ffffff':'#e84560';c.fillRect(-6,-288+i*24,12,24)}
      c.font='900 15px Nunito, sans-serif';const tw=c.measureText('Complete this station').width+22
      glassSign(c,-tw/2,-336,tw,24,12);text(c,'Complete this station',-319,15,'INK')
      c.restore()
    }
  }
  for(const n of z.nodes){
    if(n.x<x-220||n.x>x+w+220)continue
    c.save();c.translate(n.x,n.y)
    if(n.service==='tut-penah'||n.service==='tut-instructor'){
      const img=a[n.art]
      if(img&&img.width){
        const h=118,wd=h*img.width/img.height,lift=n.deck?n.y-DECK_Y:0
        c.drawImage(img,-wd/2,-lift-h,wd,h)
        c.font='900 15px Nunito, sans-serif';const tw=c.measureText(n.label).width+22
        glassSign(c,-tw/2,-lift-h-30,tw,24,12);text(c,n.label,-lift-h-13,15,'INK')
        if(n.service==='tut-instructor'&&t&&!t.done)tutBubble(c,SAY[Math.min(t.step,SAY.length-1)])
      }
    }else if(n.service==='tut-sign'){
      tile(c,-6,-58,12,58,'#6b4e2e',3)
      tile(c,-52,-128,104,76,'#7a5c36',7,'#4a3820')
      text(c,'?',-76,30,'#ffe9a8')
    }else{
      tile(c,-72,-62,144,62,n.tint||'#4c3c60',7,'#293746')
      tile(c,-82,-86,164,26,n.tint||'#4c3c60',7,'#fff7da')
      c.font='900 15px Nunito, sans-serif';const tw=c.measureText(n.label).width+22
      glassSign(c,-tw/2,-128,tw,24,12);text(c,n.label,-111,15,'INK')
    }
    c.restore()
  }
}
// International airport exits (v45.00): the LOCKED city portal at
// the far-left entrance doors (the doors themselves are painted in
// the panorama — this draws the board and lock above them) and the
// return gate beside the painted gate (board + jumping marker; the
// ride home is free and always open).
function cityPortal(c,a,g,e){
  c.save();c.translate(e.x,e.y)
  const dz=stages.find(z2=>z2&&z2.hub&&(z2.name===e.name||z2.name.startsWith(e.name+' · ')))
  stdSign(c,-176,dz?('Lv. '+dz.level+' · City'):'City',null,(dz&&dz.country?({1000:'Malaysia',2000:'Japan',3000:'South Korea'}[dz.country]||dz.country)+', ':'')+e.name)
  portalGlow(c,a,g);portalArrow(c,a,g,0,-142)
  c.restore()
}
function returnGate(c,a,g,e){
  c.save();c.translate(e.x,e.y)
  portalGlow(c,a,g)
  stdSign(c,-147,'Lv. 200 · Return flight',null,'Singapore, Changi Airport T3')
  portalArrow(c,a,g,0,-120)
  c.restore()
}
// Future-expansion stub (v43.00): a two-post interchange sign for the
// NSL / Tuas gates — board carries the stub's name and its lock line.
function stubSign(c,a,g,e){
  const reason=lock(g.s,e.step)
  c.save();c.translate(e.x,e.y)
  for(const d of [-1,1])tile(c,d*82-5,-170,10,174,'#425562')
  stdSign(c,-176,reason||'Future expansion',null,e.name)
  tile(c,-81,-170,162,130,'#47556a',0)
  for(let j=0;j<13;j++)tile(c,-80,-167+10*j,160,4,'#8193a2',0)
  tile(c,-90,-118,180,36,'#352841',6,'#d4af77')
  text(c,'Coming later',-93,17,'#ffe694')
  sprite(c,a.lock,0,-63,48)
  c.restore()
}
// Standalone info sign (held bundle, xxRome 2026-12-28): a pure
// wayfinding board with no portal under it — the stub sign's
// two-post furniture carrying the standard portal signboard
// (stdSign, exactly the portal signs' board). Zone data:
// zone.infoSigns = [{x, top, chips, name}].
function infoSign(c,s){
  c.save();c.translate(s.x,0)
  for(const d of [-1,1])tile(c,d*82-5,-170,10,174,'#425562')
  stdSign(c,-176,s.top,s.chips||null,s.name)
  c.restore()
}
// v52.17 (xxRome, Dungeon SignBoard chat — approved mock
// dungeon-signboard-mockup.html): a dungeon room's portal sign pulls
// the NEXT map by dest id and describes it. The old plane25d board
// looked the destination up by name string (stages.find(z => z.name
// === e.name)), which missed every dungeon exit — e.name is
// 'Section 2' — and fell back to 'Lv. ? · Airport'. Everything here
// is pulled from stages[e.dest]; nothing is typed per dungeon. The
// mode chip comes from the run (g.runDifficulty) in the dungeon
// menu tiles' colours. Same stdSign board, same geometry — only the
// strings change, and only for exits out of dungeon rooms.
export const MODE_CHIP={normal:['NORMAL','#2f8cb8'],hard:['HARD','#e09a2b'],chaos:['CHAOS','#a03d63'],grind:['GRIND','#2ea37c']}
export function dungeonBoard(zone,e,mode,reason){
  const next=stages[e.dest]
  if(!next)return null
  const mc=MODE_CHIP[mode]||MODE_CHIP.normal
  const chips=[[mc[0],mc[1]]]
  // Hub exits (Room 1 left = abandon, boss room right = return):
  // the hub zone's own name + level, the action as the bottom line.
  if(!next.dungeon)return {top:reason||('Lv. '+next.level+' · '+next.name),chips,name:e.step===2?'Abandon run':'Return to hub'}
  const cut=next.name.lastIndexOf(' · ')
  const dName=cut>0?next.name.slice(0,cut):next.name
  const rTitle=cut>0?next.name.slice(cut+3):''
  const short=dName.split(' — ')[0]
  if(next.boss)return {top:reason||next.boss,chips,name:short+' · Boss'}
  const top=reason||('Lv. '+next.level+' · Room '+next.room+' / 4 · '+rTitle)
  // Grind rooms 1-3: the objective is the point of the mode.
  if(mode==='grind')return {top,chips,name:'50 kills to open portal'}
  return {top,chips,name:short}
}
export function portals(view,g){
  const {c,art:a,x,w}=view
  if(g.zone.plane25d){
    if(g.zone.tutorial){drawTutorial(view,g);return}
    for(const e of g.zone.exits){
      c.save();c.translate(e.x,e.y)
      const reason=lock(g.s,e.step)
      if(reason)sprite(c,a.lock,0,-61,61)
      else portalGlow(c,a,g)
      // v52.17: dungeon rooms describe the NEXT map (dungeonBoard);
      // hubs/airports keep the board they have always had.
      const board=g.zone.dungeon?dungeonBoard(g.zone,e,g.runDifficulty,reason):null
      if(board)stdSign(c,-153,board.top,board.chips,board.name)
      else{
        const dz2=stages.find(z2=>z2&&z2.name===e.name)
        stdSign(c,-153,reason||('Lv. '+(dz2?dz2.level:'?')+' · Airport'),null,(g.zone.country?({1000:'Malaysia',2000:'Japan',3000:'South Korea'}[g.zone.country]||g.zone.country)+', ':'')+e.name)
      }
      if(!reason)portalArrow(c,a,g,0,-124)
      c.restore()
    }
    g.zone.nodes.forEach((n,i)=>{
      // v49.07: hub nodes are whole painted scenes (bot, houses, stalls) —
      // drawn 340 wide with the base on the ground line, name plate above.
      const img=a['intl-'+n.art]
      c.save();c.translate(n.x,n.y)
      tile(c,-180,-12,360,24,'#133858a0',12,'#ffe6a0')
      let top=-110
      if(img&&img.width){const W=340,H=Math.round(W*img.height/img.width);sprite(c,img,0,-H/2,W);top=-H}
      // v52.00 (xxRome, expansion pack item D): the Traveller
      // PenPen's sign carries a second line — "Travel To Different
      // Area" — on a taller plate; every other hub sign is unchanged.
      if(n.service==='travel'){
        glassSign(c,-134,top-70,268,64,14)
        text(c,n.name,top-40,21,'INK')
        text(c,'Travel To Different Area',top-15,14,'INK')
      }else{
        glassSign(c,-134,top-52,268,46,14)
        text(c,n.name,top-22,21,'INK')
      }
      c.restore()
    })
    return
  }
  for(const e of g.zone.exits){
    if(e.taxi){if(e.x<x-235||e.x>x+w+235)continue;taxistand(c,a,g,e);continue}
    if(e.grab){if(e.x<x-235||e.x>x+w+235)continue;grabStand(c,a,g,e);continue}
    if(e.t3){if(e.x<x-300||e.x>x+w+300)continue;t3Facade(c,a,g,e);continue}
    if(e.city){if(e.x<x-235||e.x>x+w+235)continue;cityPortal(c,a,g,e);continue}
    if(e.fly){if(e.x<x-235||e.x>x+w+235)continue;returnGate(c,a,g,e);continue}
    if(e.transfer){if(e.x<x-235||e.x>x+w+235)continue;transferTotem(c,a,g,e);continue}
    if(e.stub){if(e.x<x-185||e.x>x+w+185)continue;stubSign(c,a,g,e);continue}
    if(e.x<x-175||e.x>x+w+175)continue
    // v42.32: elevated exits no longer get a separate tier sign here —
    // entrance() folds the ↑ L# tier into its merged board's line 2.
    entrance(c,a,g,e)
  }
  for(const s of g.zone.infoSigns||[]){
    if(s.x<x-235||s.x>x+w+235)continue
    infoSign(c,s)
  }
  // v43.11: a Type C interior draws its own props/PenPens and has no
  // street nodes — the generic node loop below must not dress the T3
  // PenPens as street shopfronts.
  if(g.zone.interior){t3Interior(view,g);return}
  // v42.26 (xxRome): the NE terminus sign stands at the LEFT end of
  // HarbourFront NE (zone.terminusX, set in network.js) instead of the
  // right-end gate, and a directional board beside it points riders to
  // the HarbourFront CCL portal at the right end. A zone without a
  // terminusX keeps the classic right-end gate position.
  const terminusX=g.zone.terminusX??g.gate
  if(g.zone.terminal==='NE'&&terminusX>x-185&&terminusX<x+w+185){
    c.save();c.translate(terminusX,0)
    tile(c,-106,-150,212,148,'#33495a',8,'#dcc995')
    sign(c,g.zone)
    text(c,'NE terminus',-96,22,'INK')
    text(c,'End of line',-56,18,'INK')
    c.restore()
    // "Head right for CCL" board on a post, just right of the terminus
    // structure — the blade-sign furniture in station-sign colours.
    c.save();c.translate(terminusX+300,0)
    tile(c,-5,-130,10,130,'#1c3d43',3)
    tile(c,-2,-130,4,130,'#91ad9d')
    tile(c,-10,-16,20,16,'#254c4c',3)
    tile(c,-137,-138,274,51,'#17453f',7,'#f7fbf4')
    text(c,'Head right for CCL',-105,20,'INK',-20,210)
    c.beginPath();c.moveTo(94,-121);c.lineTo(113,-112.5);c.lineTo(94,-104);c.closePath();c.fillStyle='#fff';c.fill()
    c.restore()
  }
  for(const node of g.zone.nodes){
    if(node.dest!=null||node.talk||node.x<x-150||node.x>x+w+150)continue // v50.36: talk nodes are the home residents, drawn by the residents pass below
    c.save();c.translate(node.x,node.y)
    if(node.shop==='hp'||node.shop==='mp')hawker(c,a,node.shop==='mp')
    else if(node.shop)outfitter(c,a,node.shop==='clothing',g.s.id)
    else if(node.service){
      if(node.dome&&domefront(c,a['shop-dome'])){c.restore();continue}
      // v43.01: Expo EWL's rest node wears its own Expo rest-house
      // asset (sign 'EXPO REST AREA') through the classic shop box —
      // same draw size as the shared rest house it replaces here.
      // Falls through to the generic rest front until the art loads.
      if(node.expoRest&&shopfront(c,a['shop-expo-rest'])){c.restore();continue}
      const artKey={rest:node.name.endsWith('Rest Area')?'shop-rest':'shop-home',gear:'shop-enhance',training:'shop-training',board:'shop-board'}[node.service]
      if(shopfront(c,a[artKey])){c.restore();continue}
      const colors={rest:'#b66c39',gear:'#336c93',training:'#70618e',board:'#47775c'}
      const tint=colors[node.service]
      tile(c,-121,-137,242,136,'#493d43',7,'#293746')
      tile(c,-111,-101,222,99,'#ead8ae',5)
      tile(c,-130,-153,260,46,tint,7,'#fff7da')
      text(c,node.name,-123,19,'#fff9e6',0,246)
      tile(c,-53,-76,106,74,'#655246',5)
      text(c,({rest:'Rest',gear:'Enhance',training:'Practise',board:'Contracts'})[node.service],-37,19,'#fff4d3')
    }
    else{
      for(const d of [-1,1])tile(c,d*82-5,-170,10,174,'#425562')
      tile(c,-128,-188,256,52,'#183f46',8,'#f0ffff')
      tile(c,-118,-177,64,32,lines[node.code.slice(0,2)],6)
      text(c,node.code,-154,18,'white',-86,60)
      text(c,node.name,-154,20,'white',33,154)
      tile(c,-81,-135,162,130,'#47556a',0)
      for(let j=0;j<13;j++)tile(c,-80,-132+10*j,160,4,'#8193a2',0)
      tile(c,-90,-88,180,36,'#352841',6,'#d4af77')
      text(c,node.terminal?'End of line':'Later · Lv. '+node.level,-63,17,'#ffe694')
    }
    c.restore()
  }
  // v50.36 (xxRome, Designing the home map chat): the home map's
  // PenPen residents — foreground NPCs on the canonical body sprites
  // (art keys p<heroId>, referenced, never copied/re-encoded), drawn
  // at each hero's game-data width. Ground shadow ellipse, a gentle
  // ~2px idle bob, walk-through (no collision, no combat). Deck
  // residents stand ON the tier slab (their y is its stand line) —
  // portals() runs after paintStreet's platforms, so they sit on top
  // of the slab. The nameplate (the v49.27 NPC glassSign) shows only
  // while the player is near (<=140, same level), so plates never
  // collide with the shop signs at rest.
  if(g.zone.residents)for(const r of g.zone.residents){
    if(r.x<x-200||r.x>x+w+200)continue
    const img=a['p'+r.hero],hw=heroes[r.hero].width
    if(!img||!img.width)continue
    const hh=hw*img.height/img.width,bob=Math.sin(g.time*2+r.hero*1.7)*2
    c.save();c.translate(r.x,r.y)
    c.fillStyle='rgba(20,16,40,.28)'
    c.beginPath();c.ellipse(r.deck?15:0,0,hw*.36,7,0,0,Math.PI*2);c.fill()
    // Drawn like the player (plush): feet on the stand line, width =
    // the hero's game-data width, height by the sprite's own aspect.
    c.drawImage(img,-hw/2,-hh-bob,hw,hh)
    if(Math.abs(g.player.x-r.x)<=140&&Math.abs(g.player.y-r.y)<40){
      c.font='900 15px Nunito, sans-serif'
      const tw=c.measureText(r.name).width+28
      glassSign(c,-tw/2,-hh-38-bob,tw,24,12)
      text(c,r.name,-hh-21-bob,15,'INK')
    }
    c.restore()
  }
}
export function eating(c,art,p,f){
  const u=1-f.life/f.max,d=f.dir
  // Lift to beak, take a bite or tilt for a sip, then toss the remains.
  const bite=Math.max(0,Math.min(1,(u-.28)/.32)),t=Math.max(0,(u-.6)/.4)
  const x=p.x+d*(92-42*bite+96*t),y=p.y-62-36*Math.sin(Math.PI*Math.min(1,u/.5))+14*bite-117*t+172*t*t
  const size=(f.drink?72:84)*Math.min(1,u*7)*(1-bite*(f.drink?.25:.62))
  c.save()
  c.globalAlpha=1-t
  sprite(c,art[f.icon],x,y,size,d*(-bite*(f.drink?1:.3)+t*5))
  if(bite>0&&!t)for(let j=0;j<4;j++){
    c.beginPath();c.arc(x+d*(6+j*8),y-15-22*Math.sin(bite*3+j),4-bite*2,0,Math.PI*2)
    c.fillStyle=f.drink?'#94f6ff':'#ffdd79';c.fill()
  }
  c.restore()
}

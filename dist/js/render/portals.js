import {stages,lines,lock,neighbor,isBus,canRide,stop,firstClear,displayName,ewlHub} from '../world/network.js'
import {sprite} from './battle-art.js'

function tile(c,x,y,w,h,fill,r=4,stroke){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
}
function text(c,label,y,size,fill='#fff',x=0,w=286){
  c.fillStyle=fill;c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center'
  c.fillText(label,x,y,w)
}
// v42.32 (xxRome, Portal Design chat): the locked MRT portal models —
// one image per line, drawn 420 wide at the pack's heights, chosen by
// the DESTINATION's line (an interchange portal wears the line it
// leads to; Marina Bay's NS27 code still resolves to CCL via
// dest.line). entrance() falls back to the code-drawn stairwell when
// the asset has not loaded, the same pattern as shopfront().
const PORTAL_ART={NE:['portal-nel',201],CC:['portal-ccl',174],DT:['portal-dtl',161],EW:['portal-ewl',156],NS:['portal-nsl',187]}
// The destination board. v42.32 (xxRome): when line2 is given, the old
// hint pill is folded into the board as a second line above the codes +
// destination line — one taller teal board (−264..−173) instead of two
// floating boxes. Line 2 carries the pill's content verbatim (Lv/type,
// the lock reason in the amber treatment when locked, or the Ride
// label); line 1 keeps its exact geometry. Without line2 (the NE
// terminus board) the board keeps its classic single-line shape.
function sign(c,z,line2,locked){
  const codes=z.codes,cell=codes.length===3?51:58
  const w=codes.length===3?326:294,offset=-w/2+9
  tile(c,-w/2,line2?-264:-221,w,line2?91:48,'#133e3d',9,'#f7fbf4')
  if(line2)text(c,line2,-237,18,locked?'#fff4c9':'#eafaf4',0,w-40)
  codes.forEach((code,i)=>{
    const x=offset+i*cell
    tile(c,x,-212,cell-3,30,lines[code.slice(0,2)],6)
    text(c,code,-191,17,'white',x+(cell-3)/2,cell-9)
  })
  const gap=cell*codes.length
  text(c,displayName(z),-190,21,'white',gap/2,w-gap-29)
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
    tile(c,-130,extra?-256:-213,260,extra?91:48,'#52247c',9,'#fcf7ff')
    if(extra)text(c,hint,-228,18,reason?'#fff4c9':'#ffffff',0,240)
    text(c,'NE15   '+displayName(dest)+'   ·   Lv. '+dest.level,-181,20)
  }else if(bus){
    c.drawImage(a.shelter,-140,-218,280,219)
    // The bus board keeps its own board but gets the same merge: the
    // Local bus / lock / Ride line becomes its second line.
    tile(c,-142,-250,284,85,'#0a4745',6,'white')
    text(c,hint,-222,18,reason?'#fff4c9':'#eafaf4',0,264)
    text(c,displayName(dest).toUpperCase(),-179,20)
  }else{
    // v42.32: the locked per-line portal model for the destination's
    // line, base on the floor line; the code-drawn stairwell below is
    // the load-failure fallback.
    const model=PORTAL_ART[dest.line||(code||(dest.local?'NE14':dest.code)||'').slice(0,2)]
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
    if(boardDy){c.save();c.translate(0,boardDy);sign(c,{...dest,codes:[code||(dest.local?'NE14':dest.code)]},hint,!open);c.restore()}
    else sign(c,{...dest,codes:[code||(dest.local?'NE14':dest.code)]},hint,!open)
  }
  if(open){
    const halo=c.createRadialGradient(0,-70,1,0,-70,89)
    halo.addColorStop(0,'#fafff1e6');halo.addColorStop(.55,'#6ff9ffac');halo.addColorStop(1,'#51cdff00')
    c.fillStyle=halo;c.fillRect(-96,-165,192,167)
    for(let i=0;i<3;i++){
      const t=(g.time*.52+i/3)%1
      c.globalAlpha=1-t;c.strokeStyle='#b0ffff';c.lineWidth=4
      c.beginPath();c.ellipse(0,-69,29+32*t,42+28*t,0,0,2*Math.PI);c.stroke()
    }
    c.globalAlpha=1
    sprite(c,back?a.left:a.jump,0,-60+Math.sin(g.time*4)*5,44,back?0:Math.PI/2)
  }else sprite(c,a.lock,0,-63,48)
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
      const key=clothing?['top','bottom','hat'][i]:'w'+id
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
  if(open){
    const halo=c.createRadialGradient(0,-70,1,0,-70,120)
    halo.addColorStop(0,'#fafff1e6');halo.addColorStop(.55,'#6ff9ffac');halo.addColorStop(1,'#51cdff00')
    c.fillStyle=halo;c.fillRect(-150,-190,300,192)
  }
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
  tile(c,-150,-282,300,86,'#133e3d',8,'#f7fbf4')
  text(c,hint,-259,18,reason?'#fff4c9':'#eafaf4',0,250)
  tile(c,-141,-231,48,26,lines[e.code.slice(0,2)],6)
  text(c,e.code,-210,16,'white',-117,42)
  text(c,displayName(dest),-210,20,'white',28,235)
  if(open){
    for(let i=0;i<3;i++){
      const t=(g.time*.52+i/3)%1
      c.globalAlpha=1-t;c.strokeStyle='#b0ffff';c.lineWidth=4
      c.beginPath();c.ellipse(56,-58,29+32*t,42+28*t,0,0,2*Math.PI);c.stroke()
    }
    c.globalAlpha=1
    sprite(c,a.jump,56,-58+Math.sin(g.time*4)*5,44,Math.PI/2)
  }else sprite(c,a.lock,0,-63,48)
  c.restore()
}
// v43.00 EWL portal family. One parameterised transfer totem serves
// every line-transfer exit: the destination line's portal model under
// a two-chip board (origin line colour + destination line colour), so
// an interchange reads as a meeting of two lines. The Grab stand, the
// Changi T3 facade and the future-expansion stubs are their own
// draws, each following the taxi stand's furniture pattern (merged
// board, open glow, lock sprite).
function portalGlow(c,g,x=0,y=0){
  const halo=c.createRadialGradient(x,-70+y,1,x,-70+y,110)
  halo.addColorStop(0,'#fafff1e6');halo.addColorStop(.55,'#6ff9ffac');halo.addColorStop(1,'#51cdff00')
  c.fillStyle=halo;c.fillRect(x-150,-185+y,300,187)
  for(let i=0;i<3;i++){
    const t=(g.time*.52+i/3)%1
    c.globalAlpha=1-t;c.strokeStyle='#b0ffff';c.lineWidth=4
    c.beginPath();c.ellipse(x,-62+y,29+32*t,42+28*t,0,0,2*Math.PI);c.stroke()
  }
  c.globalAlpha=1
}
function transferTotem(c,a,g,e){
  const {s,zone:z}=g
  const dest=stages[e.dest]
  const reason=lock(s,e.step),open=!reason
  const hint=reason||('Lv. '+dest.level+'   ·   '+(dest.boss?'Combat area':dest.town?'Safe station':'Interchange'))
  c.save();c.translate(e.x,e.y)
  if(open)portalGlow(c,g)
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
  tile(c,-160,-282,320,86,'#133e3d',8,'#f7fbf4')
  text(c,hint,-259,18,reason?'#fff4c9':'#eafaf4',0,270)
  const fromCode=(z.code||'').slice(0,2),toCode=(dest.code||'').slice(0,2)
  tile(c,-151,-231,44,26,lines[fromCode]||'#133e3d',6)
  text(c,fromCode,-210,15,'white',-129,40)
  tile(c,-103,-231,44,26,lines[toCode]||'#133e3d',6)
  text(c,toCode,-210,15,'white',-81,40)
  text(c,displayName(dest),-210,20,'white',48,215)
  if(open)sprite(c,a.jump,0,-60+Math.sin(g.time*4)*5,44,Math.PI/2)
  else sprite(c,a.lock,0,-63,48)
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
  if(open)portalGlow(c,g,56)
  const img=a['portal-grab']
  if(img&&img.width)c.drawImage(img,-210,-189,420,189)
  else{
    for(const d of [-186,-64,116,186])tile(c,d,-148,8,148,'#425562')
    tile(c,-204,-156,408,12,'#008354',4)
    tile(c,-152,-82,304,62,'#00a35c',18,'#00703f')
    text(c,'GRAB',-40,22,'#fff',0,140)
  }
  tile(c,-150,-282,300,86,'#133e3d',8,'#f7fbf4')
  text(c,hint,-259,18,reason?'#fff4c9':'#eafaf4',0,250)
  tile(c,-141,-231,48,26,lines[dest.code.slice(0,2)],6)
  text(c,dest.code,-210,16,'white',-117,42)
  text(c,displayName(dest),-210,20,'white',28,235)
  if(open)sprite(c,a.jump,56,-58+Math.sin(g.time*4)*5,44,Math.PI/2)
  else sprite(c,a.lock,0,-63,48)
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
  if(open)portalGlow(c,g,0,-8)
  tile(c,-190,-233,380,86,'#133e3d',8,open?'#f6d78d':'#f7fbf4')
  text(c,open?'International departures':reason,-210,18,open?'#f6d78d':'#fff4c9',0,330)
  text(c,'Changi Airport T3',-169,24,'white',0,330)
  if(open)sprite(c,a.jump,56,-66+Math.sin(g.time*4)*5,44,Math.PI/2)
  else sprite(c,a.lock,0,-70,48)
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
  if(props.partitions)for(const p of props.partitions)pic(a[p.art],p.x,z.bgGroundDrop||0,800)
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
    tile(c,-tw/2,-h-30,tw,24,'#10222bd9',12,'#ffffff2e')
    text(c,node.label,-h-13,15,'#eaf6ff')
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
  tile(c,-170,-262,340,86,'#133e3d',8,'#f7fbf4')
  text(c,'CITY  ›',-239,16,'#fff4c9',0,300)
  text(c,e.name,-205,21,'white',0,300)
  portalGlow(c,g)
  c.restore()
}
function returnGate(c,a,g,e){
  c.save();c.translate(e.x,e.y)
  portalGlow(c,g)
  tile(c,-190,-233,380,86,'#133e3d',8,'#f6d78d')
  text(c,'Return to Singapore',-210,18,'#f6d78d',0,330)
  text(c,'Changi Airport T3',-169,24,'white',0,330)
  sprite(c,a.jump,56,-58+Math.sin(g.time*4)*5,44,Math.PI/2)
  c.restore()
}
// Future-expansion stub (v43.00): a two-post interchange sign for the
// NSL / Tuas gates — board carries the stub's name and its lock line.
function stubSign(c,a,g,e){
  const reason=lock(g.s,e.step)
  c.save();c.translate(e.x,e.y)
  for(const d of [-1,1])tile(c,d*82-5,-170,10,174,'#425562')
  tile(c,-150,-262,300,86,'#133e3d',8,'#f7fbf4')
  text(c,reason,-239,16,'#fff4c9',0,270)
  text(c,e.name,-205,21,'white',0,270)
  tile(c,-81,-170,162,130,'#47556a',0)
  for(let j=0;j<13;j++)tile(c,-80,-167+10*j,160,4,'#8193a2',0)
  tile(c,-90,-118,180,36,'#352841',6,'#d4af77')
  text(c,'Coming later',-93,17,'#ffe694')
  sprite(c,a.lock,0,-63,48)
  c.restore()
}
export function portals(view,g){
  const {c,art:a,x,w}=view
  if(g.zone.plane25d){
    for(const e of g.zone.exits){
      c.save();c.translate(e.x,e.y)
      const reason=lock(g.s,e.step)
      if(reason)sprite(c,a.lock,0,-61,61)
      else portalGlow(c,g)
      tile(c,-147,-198,294,45,'#092c46ed',14,'#9affef')
      text(c,reason||e.name,-168,20,'white',0,275)
      c.restore()
    }
    g.zone.nodes.forEach((n,i)=>{
      c.save();c.translate(n.x,n.y)
      tile(c,-100,-12,200,24,'#133858a0',12,'#ffe6a0')
      sprite(c,a['intl-'+n.art],0,-57,n.art==='rest'?156:110)
      tile(c,-134,-184,268,46,'#112f4bf0',14,'#ffe3a3')
      text(c,n.name,-154,21,'#fff2ca')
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
    text(c,'NE terminus',-96,22)
    text(c,'End of line',-56,18,'#f6d78d')
    c.restore()
    // "Head right for CCL" board on a post, just right of the terminus
    // structure — the blade-sign furniture in station-sign colours.
    c.save();c.translate(terminusX+300,0)
    tile(c,-5,-130,10,130,'#1c3d43',3)
    tile(c,-2,-130,4,130,'#91ad9d')
    tile(c,-10,-16,20,16,'#254c4c',3)
    tile(c,-137,-138,274,51,'#17453f',7,'#f7fbf4')
    text(c,'Head right for CCL',-105,20,'#fff',-20,210)
    c.beginPath();c.moveTo(94,-121);c.lineTo(113,-112.5);c.lineTo(94,-104);c.closePath();c.fillStyle='#fff';c.fill()
    c.restore()
  }
  for(const node of g.zone.nodes){
    if(node.dest!=null||node.x<x-150||node.x>x+w+150)continue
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

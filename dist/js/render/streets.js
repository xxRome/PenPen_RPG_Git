import {PLANE} from '../progression/dungeon-numbers.js'
import {dice} from '../core/data.js'
import {displayName} from '../world/network.js'

// These decorations are cached in world coordinates. Anchor the paving joints
// and planting beds to the street, so they line up across the cache boundaries.
function box(c,x,y,w,h,fill,r=0) {
  c.fillStyle=fill
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  else c.fillRect(x,y,w,h)
}
function mixHex(a,b,t){
  const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16))
  return '#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*t).toString(16).padStart(2,'0')).join('')
}
function gradient(c,y,h,...colors){
  const f=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((color,i)=>f.addColorStop(i/(colors.length-1),color))
  return f
}
function paving(c,left,right,y,height,width,rows,colors){
  const h=height/rows
  for(let j=0;j<rows;j++){
    for(let i=Math.floor(left/width)-1;i<=Math.ceil(right/width);i++){
      const x=i*width+(j%2)*width*.5
      const top=y+h*j
      const n=Math.abs(Math.floor(37*Math.sin(i*5+j*17)))%colors.length
      box(c,x,top,width-1,h-1,colors[n],2)
      box(c,x+3,top,width-5,1.6,'#fff9ca73')
    }
  }
}
function pavement(c,left,right,z,height,theme){
  const x=left-5,w=right-left+10
  if(z===0){
    // Hougang – pavement, red cycling path and black-and-white kerb.
    box(c,x,-10,w,height+18,'#777780')
    paving(c,left,right,-10,44,83,2,['#eee2c9','#d8d1c2','#edddc4','#e2d8cc'])
    box(c,x,33,w,6,'#fff3cf')
    box(c,x,39,w,54,gradient(c,39,54,'#b8433b','#ea7860','#bd4e3e'))
    for(let j=Math.floor(left/110)-1;j<=Math.ceil(right/110);j++){
      box(c,j*110,63,57,4,'#ffe7c7',1)
      box(c,j*110,94,110,20,j%2?'#394259':'#fffbda')
      box(c,j*110,99,110,15,'#39334655')
      box(c,j*110,94,110,2,'#fffce69f')
    }
    box(c,x,114,w,height,'#4b5162')
    box(c,x,115,w,8,'#1e2739a8')
    for(const top of [132,142])box(c,x,top,w,5,'#ffc548')
  }else if(z===1){
    // Sengkang – covered walkway, herringbone-coloured bricks.
    box(c,x,-10,w,height+10,'#844944')
    paving(c,left,right,-10,height+10,67,Math.ceil(height/26),['#d98a63','#f5b379','#f0a371','#e59d6c'])
    for(const y of [29,95]){
      box(c,x,y,w,16,'#77453b')
      box(c,x,y+2,w,12,'#ffc787')
      box(c,x,y+2,w,2,'#fff4a8')
    }
  }else if(z===3){
    const colors={
      track:['#d05141','#c54a3a','#ce5144','#d65a47'],campus:['#8e818d','#c39e82','#a28d86','#ddba96'],
      garden:['#74a86a','#5a924a','#83b475','#559660'],railway:['#837874','#7a6760','#a69784','#887e70'],
      kampong:['#94784a','#ac935a','#bfac6e','#a5834c'],digital:['#6b86a5','#85a7c4','#738fad','#bdd7dc'],
      heritage:['#c18b6e','#957367','#cc9f73','#d9a57d'],park:['#739450','#77a469','#abbd79','#8baf62'],
      mall:['#a6afad','#c4d3cc','#b3c0bb','#d5d8cb'],plaza:['#968fa2','#c7b6af','#b8a4ad','#f2c8b0'],
      bazaar:['#b05536','#e89058','#e5a159','#a24129'],market:['#a78d80','#decbbb','#d7b7a6','#ecd4bb']
    }[theme]
    box(c,x,-10,w,height+12,'#66534b')
    paving(c,left,right,-10,height+10,theme==='bazaar'?45:90,Math.ceil(height/32),colors)
    if(theme==='track'){
      for(let i=0;i<5;i++)box(c,x,29*i,w,3,'#fff5d9')
      for(let i=Math.floor(left/200);i<=right/200;i++)box(c,i*200,0,5,116,'#fff5d9')
    }else if(theme==='railway'){
      for(let i=Math.floor(left/43);i<=right/43;i++)box(c,i*43,6,24,66,'#594238',3)
      for(const y of [14,53]){
        box(c,x,y,w,10,'#3b3546');box(c,x,y,w,4,'#dae3ec')
      }
    }else if(theme==='market'||theme==='mall'){
      box(c,x,59,w,height,'#484f66')
      for(let i=Math.floor(left/86);i<=right/86;i++)box(c,i*86,52,86,11,i%2?'#fffeef':'#181c29')
      box(c,x,76,w,4,'#ffd268')
      for(let i=Math.floor(left/150);i<=right/150;i++)box(c,i*150,122,85,6,'#e5e7e2')
    }else{
      for(let i=Math.floor(left/31);i<=right/31;i++){
        box(c,i*31,37,30,16,i%2?'#833e4e':'#fec26c')
        box(c,i*31+9,40,12,9,'#fff1be')
      }
    }
  }else{
    // Punggol – timber boardwalk, with reflected light below.
    box(c,x,-12,w,height+12,gradient(c,3,height,'#2c6192','#1e517d','#273b72'))
    for(let j=Math.floor(left/59)-1;j<=Math.ceil(right/59);j++){
      const px=j*59
      box(c,px,-12,58,65,gradient(c,-10,65,'#ffe1ad',j%3?'#ce8972':'#bc7a6e','#674468'),2)
      box(c,px,-11,58,3,'#ffe3b3')
      box(c,px+5,-5,2,43,'#98576555')
      for(const l of [11,45])box(c,px+l,30,4,4,'#553857',2)
    }
    box(c,x,49,w,22,'#163451');box(c,x,50,w,3,'#edab82')
    for(let i=Math.floor(left/150)-1;i<Math.ceil(right/150);i++){
      const rand=dice(970+i)
      for(let j=0;j<60;j++)box(c,150*i+rand()*120,74+rand()*(height-74),rand()*38+2,1+rand()*2,['#a0faff7a','#ffa3b481','#758cff96','#fff2d487'][i%4<0?0:i%4],1)
      box(c,150*i,54,14,12,'#ffbd68',3)
      box(c,150*i+2,55,10,8,'#fff8c0',2)
    }
  }
  const rand=dice(36)
  for(let i=0;i<right/4;i++){
    const px=rand()*right,py=rand()*85-7
    if(px>=left)box(c,px,py,rand()*3+.5,1,rand()>.5?'#542f352e':'#fff4bd42')
  }
  box(c,x,-11,w,4,z===2?'#ffe7b2':'#ffefbb')
  box(c,x,-7,w,7,gradient(c,-7,7,'#6f3d311f','#00000000'))
  box(c,x,24,w,height,gradient(c,24,Math.max(116,height*.66),'#21233a00','#291d3c68','#110d29c5'))
}
function blade(c,x,street,z){
  c.save();c.translate(x,0)
  const w=street.length>11?193:171
  box(c,-5,-130,10,130,'#1c3d43',3)
  box(c,-2,-130,4,130,'#91ad9d')
  box(c,-10,-16,20,16,'#254c4c',3)
  const left=-w/2
  c.shadowBlur=4;c.shadowOffsetY=3;c.shadowColor='#14243259'
  box(c,left-2,-136,w+4,47,'#17453f',7)
  c.shadowColor='transparent'
  box(c,left,-134,w,41,'#fbfff1',6)
  box(c,left+3,-131,w-6,35,gradient(c,-132,36,'#18916f','#05624d'),4)
  c.font='900 19px Nunito,sans-serif';c.fillStyle='#fff';c.textAlign='center'
  c.fillText(street,-12,-107,w-46)
  c.translate(w/2-21,-114)
  c.beginPath();c.moveTo(-9,-3);c.lineTo(0,-3);c.lineTo(0,-9);c.lineTo(10,0)
  c.lineTo(0,9);c.lineTo(0,3);c.lineTo(-9,3);c.fill()
  c.restore()
}
function fence(c,left,right,z){
  const edge=z===2?'#28395d':'#15493e'
  const shine=z===2?'#daa88f':'#6eb795'
  for(let i=Math.floor(left/115)-1;i<=Math.ceil(right/115);i++){
    let x=i*115
    for(let j=1;j<6;j++)box(c,x+j*19,-53,3,48,edge)
    box(c,x,-63,8,57,edge,3)
    box(c,x,-62,2,50,shine)
    box(c,x-1,-65,10,6,z===2?'#ffc589':shine,2)
  }
  box(c,left-2,-55,right-left+4,7,edge)
  box(c,left-2,-55,right-left+4,2,shine)
}
export function paintStreet(g,c,art,left,right,height){
  // v43.11: Type C — Interior (T3 pack §2): no street furniture, no
  // pavement, no 3D slabs. The single tier is a GHOST of the
  // panorama's own floor — a 1:1 slice of the floor band drawn at 30%
  // opacity over the background floor, so the tier reads as a raised
  // floor strip, never as a solid platform. (zoneArt passes the
  // panorama through scenery under the zone's bg key.)
  if(g.zone.interior){
    const bg=art[g.zone.bg]
    for(const {x,y,w} of g.map.platforms){
      if(x>right+40||x+w<left-40)continue
      c.save()
      c.globalAlpha=.3
      if(bg&&bg.width){
        const sx=x/g.zone.length*bg.width,sw=w/g.zone.length*bg.width
        // v45.00: each interior's ghost slice starts at its OWN
        // measured floor top line (zone.floorTop; T3's .791 default).
        const sy=bg.height*(g.zone.floorTop??.791),sh=26*bg.height/(g.zone.backgroundHeight||800)
        c.drawImage(bg,sx,sy,sw,sh,x,y,w,26)
      }else box(c,x,y,w,26,'#cfd8e3')
      c.restore()
      box(c,x,y,w,2,'#ffffff40')
    }
    return
  }
  const {theme}=g.zone
  if(!g.zone.plane25d){
    const z=theme==='street'?0:theme==='walkway'?1:['river','water','harbour','riverside'].includes(theme)?2:3
    const prop=(pic,x,y,w)=>{
      if(x+w/2<left||x-w/2>right)return
      const h=w*pic.height/pic.width
      c.drawImage(pic,x-w/2,y-h,w,h)
    }
    // v50.05: paintedGround zones paint ALL their ground dressing in
    // the panorama — no code fence, street props or street-name blade
    // either (xxRome's playtest call on the Coast pilot: no handrails,
    // no benches). Render-only, paintedGround zones only; every other
    // map keeps its fence/props exactly as before.
    if(!g.zone.paintedGround){
    if(z!==1)fence(c,left,right,z)
    for(let i=0;i<g.zone.length+1000;i+=1120){
      if(g.zone.town){
        prop(art.tropics,i+185,-6,119)
        prop(art.bench,i+560,-6,155)
        continue
      }
      if(['digital','river','water','riverside'].includes(theme)){
        prop(i%2240?art.tropics:art.bench,i+832,-6,137)
        continue
      }
      prop(art.hedge,i+25,-5,274)
      prop(art.hedge,i+526,-6,216)
      prop(art.tropics,i+607,-5,156)
      prop(art.hedge,i+998,-5,282)
      prop(art.tropics,i+1059,-5,193)
      prop(i%2240===0?art.bicycle:art.bench,i+62,-5,i%2240===0?135:159)
      if(i>0&&i<g.gate-550)prop(art.bench,i+336,-4,157)
    }
    if(!z){
      blade(c,241,displayName(g.zone),z)
      prop(art.tropics,181,2,96)
    }
    }
    // v50.02: paintedGround zones (Punggol Coast pilot) paint their own
    // ground in the panorama — the code-drawn tile is purely invisible
    // there. Render-only: physics, spawns and platform slabs untouched.
    if(!g.zone.paintedGround)pavement(c,left,right,z,height,theme)
  }
  for(const {x,y,w} of g.map.platforms){
    if(x>right+40||x+w<left-40)continue
    if(g.zone.tutorial){
      // v50.00: the Promenade's one platform is a low WOODEN VIEWING
      // DECK (the Movement lesson) — opaque planks on legs down to
      // the painted floor line, not a glass tier.
      c.save()
      c.shadowColor='#24173766';c.shadowBlur=7;c.shadowOffsetY=5
      const wood=c.createLinearGradient(0,y-4,0,y+18)
      wood.addColorStop(0,'#d9c49a');wood.addColorStop(.5,'#b89b62');wood.addColorStop(1,'#8a713f')
      c.fillStyle=wood;c.fillRect(x,y-4,w,22)
      c.shadowColor='transparent'
      c.fillStyle='rgba(255,244,200,.75)';c.fillRect(x,y-4,w,3)
      c.fillStyle='rgba(90,66,30,.5)'
      // Legs run from the slab down to the painted floor line
      // (world -176): 92px for the viewing deck, longer for the
      // v50.03 Skip platform.
      for(let px=x+34;px<x+w-10;px+=68)c.fillRect(px,y+18,13,-194-y)
      c.fillStyle='rgba(60,42,18,.35)';c.fillRect(x,y+6,w,2)
      c.restore()
      continue
    }
    {
      // v50.36: per-map platform tile override (Hougang Village's
      // cement, xxRome) — neutral cement-grey faces with the cement
      // top tile below; every other map keeps its theme colours and
      // texture untouched (the shared street theme included).
      const [face,edge,glint]=g.zone.platformTile?['#9a958c','#6f6a63','#e8e2d6']:{
        street:['#b34742','#6e303e','#ffe7a8'],water:['#996337','#473749','#ffdb9c'],
        track:['#cc442c','#632b31','#ffea98'],campus:['#996743','#5a3532','#f2b15d'],
        garden:['#708c44','#415524','#d7f18d'],railway:['#725450','#3b3444','#e7b77c'],
        kampong:['#996031','#5e4229','#a2d765'],digital:['#3471ad','#172f57','#58f6ff'],
        heritage:['#b03237','#632544','#ffc85a'],park:['#638c45','#3b5942','#bcea6a'],
        harbour:['#4483aa','#214061','#fff3d0'],riverside:['#ae5935','#633c36','#ffcb79'],
        walkway:['#318486','#1a5261','#ffeab0'],market:['#bc503e','#8e3941','#ffecac'],
        mall:['#739655','#385449','#dff49a'],plaza:['#776a93','#4c3c60','#ffc693'],
        bazaar:['#d64651','#823140','#ffb441'],river:['#874562','#432557','#ff96d7']
      }[theme]
      c.save()
      if(g.zone.plane25d)c.globalAlpha=g.zone.safeHub?PLANE.hubOpacity:PLANE.opacity // v49.18: hub tiers are near-transparent (10%) so the backgrounds stay visible
      else if(g.zone.platformOpacity!=null)c.globalAlpha=g.zone.platformOpacity // v50.26: per-map platform opacity override (Hougang Village, xxRome; .25 since v50.36) — render-only, all other maps unchanged
      // v38.12: 3D slab (xxRome's platform redesign, mock v12) — top
      // surface parallelogram (near edge y+6, far edge y-30, slant +33),
      // right end face parallelogram (both verticals exactly 21px, top
      // and bottom edges on the slant), front face y+6..y+27. No left
      // cap. Render-only: stand line y, physics and hitboxes unchanged.
      c.shadowColor='#24173766';c.shadowBlur=7;c.shadowOffsetY=5
      c.fillStyle=mixHex(face,glint,.45)
      c.beginPath();c.moveTo(x,y+6);c.lineTo(x+w,y+6);c.lineTo(x+w+33,y-30);c.lineTo(x+33,y-30);c.closePath();c.fill()
      c.shadowColor='transparent'
      // v38.13: generated top-surface texture (xxRome-approved tiles) —
      // clipped to the surface parallelogram, sheared with it and tiled
      // horizontally (1024x256 tile scaled to the 36px surface depth =
      // 144px per repeat, never stretched). The flat fill above stays
      // as the fallback when a texture is missing or not loaded yet.
      const topTex=art['platform-top-'+(g.zone.platformTile||theme)]
      if(topTex&&topTex.width){
        c.save()
        c.beginPath();c.moveTo(x,y+6);c.lineTo(x+w,y+6);c.lineTo(x+w+33,y-30);c.lineTo(x+33,y-30);c.closePath();c.clip()
        c.translate(x+33,y-30);c.transform(1,0,-33/36,1,0,0)
        for(let tx=0;tx<w;tx+=144)c.drawImage(topTex,tx,0,144,36)
        c.restore()
      }
      box(c,x+33,y-30,w,3,glint)
      c.fillStyle=edge
      c.beginPath();c.moveTo(x+w,y+6);c.lineTo(x+w+33,y-30);c.lineTo(x+w+33,y-9);c.lineTo(x+w,y+27);c.closePath();c.fill()
      // v42.00: plaza platforms draw the matched top texture on ALL
      // three faces (xxRome's platform spec) — the right face sheared
      // along the slant at ~55% brightness, the front face clipped to
      // its strip at ~75% (below). Top face stays as-is (100%). The
      // flat fills above/below remain the fallback when the texture
      // has not loaded, and the code-drawn front-face detail marks are
      // skipped for plaza so the texture reads cleanly.
      // v42.01: generalised from plaza to EVERY theme with a loaded
      // top texture (tile pack Step 3) — same black-overlay shading
      // steps (front 25% black ≈75%, right 45% black ≈55%), and the
      // front-face segment marks/patterned fills below now draw only
      // in the no-texture fallback so they never fight a texture. Two
      // accents are kept over the texture: digital's cyan front light
      // strips and the park/garden/kampong top-edge grass/flower tufts.
      const faceTex=topTex&&topTex.width
      if(faceTex){
        c.save()
        c.beginPath();c.moveTo(x+w,y+6);c.lineTo(x+w+33,y-30);c.lineTo(x+w+33,y-9);c.lineTo(x+w,y+27);c.closePath();c.clip()
        c.save();c.translate(x+w,y+6);c.transform(33/144,-36/144,0,21/36,0,0);c.drawImage(topTex,0,0,144,36);c.restore()
        box(c,x+w,y-30,33,57,'#00000073')
        c.restore()
      }
      box(c,x,y+6,w,21,face)
      if(faceTex){
        c.save()
        c.beginPath();c.rect(x,y+6,w,21);c.clip()
        for(let tx=0;tx<w;tx+=144)c.drawImage(topTex,x+tx,y+6,144,36)
        box(c,x,y+6,w,21,'#00000040')
        c.restore()
      }
      box(c,x,y+24,w,3,edge)
      // v42.01: the per-segment front-face marks (patterned fills for
      // market/bazaar/riverside/street, generic highlight/notch strips,
      // river/heritage hanging lanterns) belong to the flat-fill look —
      // with a texture on the front face they fight it, so they draw
      // only in the no-texture fallback (today just the 'track' theme,
      // which has no top tile). Same for the railway/harbour front
      // strips and the walkway/mall under-slab brackets below.
      if(!faceTex){
        const n=Math.floor(w/25)
        for(let j=0;j<n;j++){
          const px=x+j*w/n
          if(['market','bazaar','riverside','street'].includes(theme)){
            box(c,px,y+6,w/n,21,j%2?glint:face,6)
            if(theme==='bazaar'&&j%2)box(c,px+8,y+25,6,9,'#ffcd52',3)
          }else{
            box(c,px+2,y+7,w/n-4,5,'#ffffff45',2)
            box(c,px+7,y+16,9,4,edge,2)
            if((theme==='river'||theme==='heritage')&&j%3===0){
              box(c,px+8,y+21,4,10,edge)
              box(c,px+3,y+30,14,18,'#ff544b',6)
              box(c,px+6,y+31,5,13,'#ffce48')
            }
          }
        }
      }
      if(theme==='digital')for(let dx=10;dx+35<w;dx+=48)box(c,x+dx,y+20,35,3,'#61fdff',1)
      if(theme==='track')for(let dx=5;dx<w-4;dx+=35)box(c,x+dx,y+6,4,15,'#fef7df')
      if(!faceTex&&theme==='railway')for(let dx=4;dx<w-10;dx+=34)box(c,x+dx,y+6,9,18,'#b69365',2)
      if(theme==='park'||theme==='kampong'||theme==='garden'){
        for(let dx=8;dx<w-7;dx+=14){
          box(c,x+dx,y,7,6,dx%3?'#629245':'#85b944',3)
          if(dx%5===0||theme==='garden'&&dx%3===0)box(c,x+dx,y-3,6,6,theme==='garden'?'#f59ae9':'#ffe298',2)
        }
      }
      if(!faceTex&&theme==='harbour')for(let dx=12;dx+38<w;dx+=56)box(c,x+dx,y+9,36,6,'#d2f8ff',2)
      if(!faceTex&&(theme==='walkway'||theme==='mall')){
        for(const off of [18,w-50]){
          box(c,x+off,y+23,34,8,edge,4)
          box(c,x+off+7,y+29,20,7,face,3)
        }
      }
      c.restore()
    }
  }
}

// A few percent of the camera travel, capped even for portrait crops.
// The crop is centred and independent of platform height.
export function panoramaFrame({w,x},length,ground,img){
  const road=img.height<750?img.height:750
  const travel=Math.max(0,length-w)
  const pan=Math.min(w*.055,travel*.035)
  const scale=Math.max(ground/road,(w+pan)/img.width)
  const sw=w/scale
  const progress=travel?Math.min(1,Math.max(0,x/travel)):.5
  const sx=(img.width-sw)/2+(progress-.5)*pan/scale
  return {sx:Math.max(0,Math.min(sx,img.width-sw)),sw,dy:ground-road*scale,height:img.height*scale}
}

// Campaign artwork is one fixed world rectangle, with the street at y=0.
// One world unit of camera travel equals one world unit of background travel.
// The camera may pan, but the artwork never pans independently of the terrain.
export const CAMPAIGN_BACKGROUND_HEIGHT=1800
export function campaignPanoramaFrame(view,length,floor,shakeX=0,shakeY=0,height=CAMPAIGN_BACKGROUND_HEIGHT){
  return {dx:-view.x+shakeX,dy:floor-height+shakeY,
    width:length,height,ground:floor+shakeY}
}
export function streetPanorama(view,g,floor,shakeX=0,shakeY=0){
  const {c,w,h,art,y}=view,img=art[g.zone.bg]
  if(g.zone.campaign||g.zone.backgroundHeight){
    // v43.11: Type C interiors (bgGroundDrop) hang the panorama BELOW
    // the street line: the ground level is the middle of the painted
    // floor band, so the background's bottom edge sits bgGroundDrop
    // under y=0 and its floor top line lands on the tier elevation.
    const f=campaignPanoramaFrame(view,g.zone.length,floor+(g.zone.bgGroundDrop||0),shakeX,shakeY,g.zone.backgroundHeight??CAMPAIGN_BACKGROUND_HEIGHT)
    // Opaque fallback for unusually tall viewports and shake at map edges.
    box(c,0,0,w,h,g.zone.blankBackground?'#808080':'#5babe0')
    // Blank-background maps (v40.00 DTL forks) load no panorama at all —
    // the grey blank IS the background until the art pass.
    if(g.zone.blankBackground){if(f.ground<h)box(c,0,f.ground,w,h-f.ground,'#777d74');return}
    c.drawImage(img,f.dx,f.dy,f.width,f.height)
    if(f.ground<h)box(c,0,f.ground,w,h-f.ground,'#777d74')
    return
  }
  const {sx,sw,dy,height}=panoramaFrame(view,g.zone.length,floor+y,img)
  c.drawImage(img,sx,0,sw,img.height,0,dy,w,height)
  // At the highest platforms the lower edge of the road can come into view.
  const bottom=dy+height
  if(bottom<Math.min(floor,h)){
    box(c,0,bottom-12,w,12,gradient(c,bottom-12,12,'#75757c00','#75757c'))
    box(c,0,bottom-1,w,h-bottom+2,gradient(c,bottom,h-bottom,'#75757c','#505563'))
  }
  box(c,0,0,w,floor,gradient(c,0,floor,'#92d6ff38','#fff9c82a','#27204b37'))
}

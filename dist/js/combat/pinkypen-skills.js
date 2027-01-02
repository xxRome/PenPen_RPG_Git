import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
// Pinkypen (hero 8) bespoke skill controller — Throw Throw, Psychic
// Grab, Chess, Big Chess, Big Brain,
// IQ Up, Throw ByeBye, Castling Drift.
// Mechanics per PINKYPEN_IMPLEMENTATION.md (slim pack 2026-12-19):
// hits land when effects reach targets, no screen shake, and every
// thrown/dropped object impacts exactly at visible-bottom ground contact
// (per-sprite bottom pad + rotated footprint, dynamic settle floor).
import {spell,unlock,baseCastInterval,recoveryInterval,attackSpeed,values} from '../progression/progression.js'
import {clamp} from '../core/data.js'
import {hitY} from '../world/plane.js'
import {displaceMob} from './mob-movement.js'
import {safeDash} from './kujipen-special-geometry.js'
import {tierOf,TIER_SCALE,BOT_PAD,BASE_W,Z_STAGES,zMaxStage,zWidth,zSplash,
  X_CAP,X_LAND_LINES,GRAB_RANGE,GRAB_LIFT,HOLD_WINDOW,HOLD_H,CLUSTER_OFF,X_TICK_EVERY,X_TICK_CAP,X_TICK_FRAC,SMASH_SPLASH,SMASH_TRAVEL,
  V_MOVES,V_LINES,V_MULT,V_BOOK,V_BOOK_H,V_RANGE,B_COLS,B_DROP_OBJ,B_FINALE,B_LINES,
  D_SETS,D_FLY,D_HOVER,D_PULL_DUR,D_PULL_STAGGER,D_LAUNCH0,D_LAUNCH_STEP,D_RISE_DUR,D_FINALE_HOVER_LIFT,C_DIST,C_CD} from './pinkypen-config.js'

const FILES={iphone18:'iphone18.webp',thinkpad:'thinkpad.webp',nzxt:'nzxt-h5.webp',rock:'rock.webp',taxi:'taxi.webp',bus:'bus.webp',
  tank:'tank.webp',mrt:'mrt.webp',hdb:'hdb.webp',pawn:'pawn.webp',knight:'knight.webp',rook:'rook.webp',queen:'queen.webp',king:'king.webp',
  bishop:'bishop.webp',textbook:'textbook.webp',encyclopedias:'encyclopedias.webp',bookshelf:'bookshelf.webp',
  library:'library-bookcase.webp',skyline:'skyline-band.webp',model:'pinkypen-model.webp'}
const IMGS={}
if(typeof Image!=='undefined')for(const [key,file] of Object.entries(FILES)){
  const img=new Image(); img.src=new URL('../../assets/skills/pinkypen/'+file,import.meta.url).href; IMGS[key]=img
}
const imgReady=key=>{const i=IMGS[key];return i&&i.complete&&i.naturalWidth>0?i:null}
const imgAspect=key=>{const i=IMGS[key];return i&&i.naturalWidth?i.naturalHeight/i.naturalWidth:.4}

// Dust sprite variants, pre-rendered once (MD §10); procedural fallback.
let dustSprites=null
if(typeof document!=='undefined'){
  try{
    dustSprites=[0,1,2].map(v=>{
      const cv=document.createElement('canvas'); cv.width=cv.height=128
      const c=cv.getContext('2d')
      for(let i=0;i<14;i++){
        const x=24+Math.random()*80,y=40+Math.random()*48,r=12+Math.random()*22
        const gr=c.createRadialGradient(x,y,0,x,y,r)
        gr.addColorStop(0,'rgba(196,178,152,.55)'); gr.addColorStop(1,'rgba(196,178,152,0)')
        c.fillStyle=gr; c.beginPath(); c.arc(x,y,r,0,7); c.fill()
      }
      return cv
    })
  }catch{ dustSprites=null }
}

const LAV='216,162,255',GOLD='232,197,106'
// Visible-bottom offset of a rotated sprite relative to its centre,
// honouring the bottom transparent pad. Ground contact uses this, never
// the raw sprite box.
export function bottomOff(w,h,rot,pad=0){
  const hh=h*(1-pad)/2,cy=-h*pad/2,hw=w/2,c=Math.cos(rot),s=Math.sin(rot)
  let m=-Infinity
  for(const px of [-hw,hw])for(const py of [cy-hh,cy+hh]){const y=px*s+py*c; if(y>m)m=y}
  return m
}
const easeOut=t=>1-(1-t)*(1-t)
const easeIn=t=>t*t

export function pinkypenController(g){
  const s=g.s,p=g.player
  let busyUntil=0,chainStage=0,chainUntil=0,heldZ=false,wantChain=false
  let projectiles=[],particles=[],floaters=[],decals=[],stamps=[]
  let emaDt=16,emitScale=1
  // X state
  let xPhase='idle',xT=0,xPile=[],xBoss=null,xFrom=[],xBuffered=false,xSmash=[],xTicks=0,xHitSet=new Set(),xBossHit=false,xRings=[],xCtx=null
  const tier=()=>tierOf(s.level)
  const now=()=>g.time
  // Landing surface for aimed drops: the platform nearest the reference
  // level, but never a rooftop far above it (objects fall to the fight's
  // floor, not onto scenery platforms overhead).
  const groundAt=(x,refY)=>{let best=null;for(const pl of g.map.platforms)if(x>=pl.x&&x<=pl.x+pl.w&&pl.y>=refY-40&&(best===null||Math.abs(pl.y-refY)<Math.abs(best-refY)))best=pl.y;return best??refY}
  // Every skill activation owns one damage cast (shared by all its lines,
  // so overkill lines continue cosmetically after a kill, per the game's
  // damage-stack rules) plus one kit-effect record for the rehearsal /
  // class-clock contract: {lines, life, lock, events}.
  let fxRecords=[]
  const newCtx=()=>({cast:g.beginDamageCast(),scale:g.multiplier,stats:{...g.attackStats}})
  // v36.9: internal step timings scale with attack speed, like native ticks:
  // the speed-adjusted recovery over the raw base interval, floored at .45.
  const spdF=slot=>{const b=baseCastInterval(8,slot);return Math.max(.45,Math.min(1,recoveryInterval(b,attackSpeed(g.s,values(g.s)))/b))}
  const recordFx=rec=>fxRecords.push({t:0,...rec})
  const hit=(m,amount,ctx,stun=0)=>{
    // v52.05 (xxRome ruling, via Skills Edit chat): Big Chess uniformity
    // gate — a payment carrying the chess ctx pays the cast's FIXED line
    // count (B_LINES at the skill's per-line percent) the first time it
    // touches a mob, and nothing on any later event of the same cast
    // (column, collapse drop or finale — whichever reaches it first).
    // Board position no longer changes what a hit pays.
    if(ctx&&ctx.chess){
      if(ctx.chess.holdPay)return // v57.00: the auto-cast holds all chess payments until the first objects hit the ground (see castB)
      if(!m||ctx.chess.paid.has(m))return
      ctx.chess.paid.add(m)
      for(let i=0;i<ctx.chess.lines;i++)g.strike(m,ctx.chess.percent,stun,ctx.scale,false,ctx.stats,ctx.cast)
      return
    }
    if(m&&ctx)g.strike(m,amount,stun,ctx.scale,false,ctx.stats,ctx.cast)
  }
  const later=(delay,fn)=>g.events.push({at:now()+delay,fn})

  function spawnDust(x,y,n,spread,base=1){
    n=Math.round(n*emitScale)
    for(let i=0;i<n;i++){
      if(particles.length>=440)return
      particles.push({kind:'dust',x:x+(Math.random()-.5)*spread,y:y-Math.random()*6,
        vx:(Math.random()-.5)*46,vy:-8-Math.random()*22,rot:Math.random()*6.28,vr:(Math.random()-.5)*.6,
        life:0,max:.7+Math.random()*.7,size:(16+Math.random()*26)*base,v:Math.floor(Math.random()*3)})
    }
  }
  function spawnDebris(x,y,ground,n,mat,base=1){
    const cols={tech:['#cfd6dd','#8f9aa4','#e8b4d8'],rgb:['#ff5f6d','#ffc371','#7CFC98','#6ecbff'],
      dirt:['#9a8567','#7d6a4f','#b39d77'],glass:['#cfe8ef','#9fc6d4'],metal:['#8d9299','#6f747a'],
      concrete:['#a49a8b','#877c6c'],rust:['#a06a44','#7d5233'],paper:['#efe6cf','#e2d5ae']}[mat]||['#9a8567']
    for(let i=0;i<n;i++){
      if(particles.length>=440)return
      particles.push({kind:'debris',x,y,vx:(Math.random()-.5)*190,vy:-60-Math.random()*170,
        rot:Math.random()*6.28,vr:(Math.random()-.5)*9,life:0,max:1+Math.random()*.8,ground,
        size:(3+Math.random()*6)*base,col:cols[Math.floor(Math.random()*cols.length)],
        rgb:mat==='tech'&&Math.random()<.4})
    }
  }
  function floater(x,y,text,col,size=17){floaters.push({x,y,text,col,size,life:0,max:1.05})}
  function decal(x,ground,w){decals.push({x,ground,w,life:0,max:2.6});if(decals.length>14)decals.shift()}

  // ---------- Z: Throw Throw ----------
  function castZ(){
    const h=spell(s,6)
    if(!h.rank){g.cue('Unlocks at level '+unlock(6));return false}
    if(now()<busyUntil){wantChain=true;return false}
    const max=zMaxStage(s.level),tr=tier()
    if(now()>chainUntil)chainStage=0
    const stage=chainStage,st=Z_STAGES[stage],step=spell(s,6,stage)
    g.showCast?.(6,stage+1,max); chainStage=(stage+1)%max
    const speedScale=step.baseInterval?step.recovery/step.baseInterval:1
    const lift=st.lift*(buffS()? .88:1),lock=(lift+st.rec)*speedScale
    busyUntil=now()+Math.max(lock,step.recovery); p.attack=Math.max(p.attack,lock); chainUntil=busyUntil+COMBO_RESET_SECONDS
    const obj=st.obj||st.objs[tr],w=zWidth(stage,tr),hgt=w*imgAspect(obj)
    spawnDust(p.x-p.dir*44,p.y-20,3,30,.6)
    p.attack=Math.max(p.attack,step.recovery)
    recordFx({lines:step.lines,life:2.1,lock:step.recovery,events:[lift+(stage===4?.56:[.30,.45,.55,.50][stage])]})
    projectiles.push({kind:'z',stage,tier:tr,obj,piece:st.piece,w,h:hgt,pad:BOT_PAD[obj]||0,ctx:newCtx(),
      phase:'lift',t:0,lift,dir:p.dir,x:p.x-p.dir*44,y:p.y-36,rot:0,spin:[7,2.4,0,1.7][stage]||0,
      step,ground:p.y,settleT:0,sqx:1,sqy:1})
    floater(p.x,p.y-150,st.note+(stage===max-1?'#':''),'rgba('+GOLD+',1)',16)
    g.started=true
    return true
  }
  function zRelease(pr){
    const {step,stage}=pr,p0={x:pr.x,y:pr.y}
    let target=null,best=1e9
    for(const m of g.enemies){
      if(m.hp<=0)continue
      const dx=(m.x-p.x)*pr.dir
      if(dx>= -g.hero.width/2&&Math.abs(hitY(g,m)-p.y)<120&&Math.abs(dx)<best){best=Math.abs(dx);target=m}
    }
    const inRange=target&&best<=step.range+160
    pr.destX=inRange?target.x:p.x+pr.dir*step.range*.62
    pr.ground=inRange?target.y:groundAt(pr.destX,p.y)
    pr.phase='fly'; pr.t=0
    const cyEnd=pr.ground-bottomOff(pr.w,pr.h,0,pr.pad)
    if(stage===4){ // MRT: carried over the target, then dropped
      pr.pts=[{x:pr.destX,y:pr.ground-250,dur:.26},{x:pr.destX,y:cyEnd,dur:.30}]
    }else{
      const dur=[.30,.45,.55,.50][stage]
      const arc=[36,120,55,140][stage]
      pr.pts=[{x:pr.destX,y:cyEnd,dur,arc,cx:(p0.x+pr.destX)/2,cy:Math.min(p0.y,cyEnd)-arc}]
    }
    pr.from={...p0}; pr.seg=0
  }
  function zImpact(pr){
    const st=Z_STAGES[pr.stage],splash=zSplash(pr.stage,pr.tier),ground=pr.ground
    const mobs=g.enemies.filter(m=>m.hp>0&&Math.abs(m.x-pr.destX)<=splash&&Math.abs(m.y-ground)<=95)
    // v50.37 (xxRome Rule 3): the step's lines land together in one hit
    // event (was staggered li*.07).
    for(const m of mobs)for(let li=0;li<pr.step.lines;li++) hit(m,pr.step.percent,pr.ctx)
    spawnDust(pr.destX,ground,10+pr.stage*6,splash*.9,.8+pr.stage*.22)
    spawnDebris(pr.destX,ground-4,ground,4+pr.stage*2,pr.stage===0?'tech':pr.stage===4?'glass':'dirt',1)
    if(pr.stage===0)spawnDebris(pr.destX,ground-4,ground,5,'rgb',.8)
    decal(pr.destX,ground,splash*1.15)
    stamps.push({img:pr.piece,x:pr.destX,y:ground,t:0,max:.35,scale:1+pr.stage*.25})
    if(st.word)floater(pr.destX,ground-120,st.word,'rgba('+GOLD+',1)',22)
    pr.phase='settle'; pr.settleT=0; pr.sqx=1.09; pr.sqy=.88
    pr.y=ground-bottomOff(pr.w*pr.sqx,pr.h*pr.sqy,pr.rot,pr.pad) // v37.30: anchor with the impact-squash dims, as the settle update does — the unsquashed anchor floated big sprites up to ~12px on the impact frame
  }
  function updateZ(dt){
    for(const pr of projectiles){
      if(pr.kind!=='z')continue
      if(pr.phase==='lift'){
        pr.t+=dt/spdF(6)
        const u=easeOut(Math.min(1,pr.t/pr.lift))
        pr.x=p.x+(pr.stage===4?0:-pr.dir*52)
        pr.y=(p.y-36)+((p.y-(150+pr.stage*20))-(p.y-36))*u
        pr.rot=Math.sin(now()*3+pr.stage)*0.06
        if(Math.random()<.5)spawnDust(pr.x,pr.y+pr.h/2,1,pr.w*.5,.5)
        if(pr.t>=pr.lift)zRelease(pr)
      }else if(pr.phase==='fly'){
        pr.t+=dt/spdF(6)
        const pt=pr.pts[pr.seg],u=Math.min(1,pr.t/pt.dur)
        if(pt.arc!==undefined){ // quadratic bezier segment
          const a=(1-u)*(1-u),b=2*(1-u)*u,c=u*u
          pr.x=a*pr.from.x+b*pt.cx+c*pt.x; pr.y=a*pr.from.y+b*pt.cy+c*pt.y
        }else{ pr.x=pr.from.x+(pt.x-pr.from.x)*u; pr.y=pr.from.y+(pt.y-pr.from.y)*easeIn(u) }
        if(pr.spin)pr.rot+=pr.spin*dt*pr.dir*(pr.seg===0?1:0)
        if(u>.55&&pr.spin)pr.rot+=(Math.round(pr.rot/Math.PI)*Math.PI-pr.rot)*dt*7 // damp to flat
        if(Math.random()<.6)spawnDust(pr.x,pr.y+pr.h/2,1,pr.w*.4,.45)
        if(u>=1){
          pr.seg++
          if(pr.seg>=pr.pts.length){pr.rot=Math.round(pr.rot/Math.PI)*Math.PI;zImpact(pr)}
          else{pr.from={x:pr.x,y:pr.y};pr.t=0}
        }
        // early ground contact: visible bottom reaches the ground line
        if(pr.phase==='fly'&&pr.seg===pr.pts.length-1&&pr.y+bottomOff(pr.w,pr.h,pr.rot,pr.pad)>=pr.ground)zImpact(pr)
      }else if(pr.phase==='settle'){
        pr.settleT+=dt
        pr.sqx+=(1-pr.sqx)*dt*9; pr.sqy+=(1-pr.sqy)*dt*9
        pr.rot+=(0-pr.rot)*dt*6
        pr.y=pr.ground-bottomOff(pr.w*pr.sqx,pr.h*pr.sqy,pr.rot,pr.pad) // dynamic settle floor
      }
    }
    projectiles=projectiles.filter(pr=>pr.kind!=='z'||pr.phase!=='settle'||pr.settleT<1.15)
  }

  // ---------- X: Grab Throw ----------
  function xTargets(){
    const tr=tier(),cap=X_CAP[tr]
    // v50.31 (xxRome, via skill-names chat): grab window vertical-UP
    // tolerance +200 (130 -> 330 above the player's line; the downward
    // tolerance stays 130). Forward reach is GRAB_RANGE (580 -> 630 in
    // the X module in skill-numbers, same pack). Damage/caps/cycle unchanged.
    const inWin=m=>{const dx=(m.x-p.x)*p.dir;return dx>= -g.hero.width/2&&dx<=GRAB_RANGE&&(p.y-hitY(g,m))<=330&&(hitY(g,m)-p.y)<=130}
    const mobs=g.enemies.filter(m=>m.hp>0&&!m.boss&&inWin(m)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,cap)
    const boss=g.enemies.filter(m=>m.hp>0&&m.boss&&inWin(m)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]||null
    return {mobs,boss}
  }
  function clusterPos(i){
    const o=CLUSTER_OFF[i]||CLUSTER_OFF[0]
    return {x:p.x+o[0],y:p.y-HOLD_H+o[1]}
  }
  function smashTarget(i,m){
    const ground=xFrom[i]?xFrom[i].y:p.y
    return {lx:Math.max(46,Math.min(g.zone.length-46,m.x+p.dir*SMASH_TRAVEL(i))),ly:ground}
  }
  function castX(){
    const h=spell(s,0)
    if(!h.rank){g.cue('Unlocks at level '+unlock(0));return false}
    if(xPhase==='lift'){xBuffered=true;return true}
    if(xPhase==='hold'){doSmash();return true}
    if(xPhase!=='idle')return false // v38.23: no cooldown — a fresh grab may start the moment the previous smash finishes
    if(s.mp<h.mp){g.cue('Need '+h.mp+' MP');return false}
    const {mobs,boss}=xTargets()
    if(!mobs.length&&!boss)return false
    s.mp-=h.mp; g.started=true
    g.showCast?.(0,1,2); xCtx=newCtx(); p.attack=Math.max(p.attack,h.recovery)
    recordFx({lines:h.lines,life:2.6,lock:h.recovery,events:[GRAB_LIFT]})
    xPile=mobs; xBoss=boss; xFrom=mobs.map(m=>({x:m.x,y:m.y})); xPhase='lift'; xT=0; xBuffered=false; xTicks=0; xHitSet=new Set(); xBossHit=false
    for(const m of mobs){m.grabbed=true;m.stun=Math.max(m.stun,GRAB_LIFT+.3);spawnDust(m.x,m.y+16,2,26,.5)}
    for(const f of xFrom)stamps.push({img:null,x:f.x,y:f.y,t:0,max:.4,scale:.7,square:true})
    return true
  }
  function liftHits(){
    const h=spell(s,0)
    for(const m of xPile)hit(m,h.percent*.55,xCtx)
    if(xBoss){const lines=2+tier();for(let i=0;i<lines;i++)hit(xBoss,h.percent,xCtx)} // v50.37: lines together (was staggered i*.06)
    if(xBoss)spawnDebris(xBoss.x,xBoss.y-10,xBoss.y,8,'concrete')
  }
  function crushTick(){
    const h=spell(s,0)
    // Psychic Crush: 30% of the per-line landing percent (percent x 1.6).
    for(const m of xPile){if(!m||m.hp<=0)continue;hit(m,h.percent*1.6*X_TICK_FRAC,xCtx);xRings.push({kind:'constrict',m,t:0,max:.22})}
  }
  function doSmash(){
    const h=spell(s,0)
    // v52.05 (xxRome ruling, via Skills Edit chat): Psychic Crush pays a
    // fixed per-cast total — top up any crush ticks the hold has not
    // reached yet, so an early smash pays exactly as many ticks
    // (X_TICK_CAP) as a full hold. The hold still extends the
    // visual/control; only the damage total is fixed.
    while(xTicks<X_TICK_CAP){xTicks++;crushTick()}
    p.attack=Math.max(p.attack,h.recovery)
    g.showCast?.(0,2,2); xSmash=xPile.map((m,i)=>{const {lx,ly}=smashTarget(i,m),dist=Math.hypot(lx-m.x,ly-m.y)
      return {m,sx:m.x,sy:m.y,lx,ly,dur:Math.max(.18,Math.min(.34,dist/1600)),t:0,landed:false}})
    // v40.01: an empty pile (boss-only grab, or every held mob died to
    // crush ticks during the hold) has nothing to smash — the whiff still
    // CASTS and the cycle closes here. landItem() is the only other exit
    // from 'smash' and it never runs with zero items, so without this the
    // phase stuck at 'smash' forever and combo step 2 (and every later X)
    // could never be cast again while no mobs were held.
    if(!xSmash.length){xPile=[];xBoss=null;xPhase='idle';xT=0;return}
    recordFx({lines:X_LAND_LINES[tier()],life:1.1,lock:h.recovery,events:[Math.max(...xSmash.map(it=>it.dur),.2)]})
    xPhase='smash'; xT=0
    floater(p.x,p.y-HOLD_H-96,['e4','Nf3','Re1','Qh5','Kg1','Kg1','Kg1'][tier()-1],'rgba('+GOLD+',1)',15)
  }
  function landItem(it){
    const h=spell(s,0),lines=X_LAND_LINES[tier()],m=it.m
    if(m){m.grabbed=false;m.x=it.lx;m.y=it.ly;m.stun=Math.max(m.stun,.35)
      for(let i=0;i<lines;i++)hit(m,h.percent*1.6,xCtx)} // v50.37: lines together (was staggered i*.06)
    xRings.push({kind:'shock',x:it.lx,ground:it.ly,t:0,max:.38},{kind:'flash',x:it.lx,ground:it.ly,t:0,max:.09})
    spawnDust(it.lx,it.ly,12,92,1); spawnDebris(it.lx,it.ly-4,it.ly,6,'dirt',1); decal(it.lx,it.ly,90)
    // Bystanders within 95 px take the lines at x1.3, once each per smash.
    for(const mm of g.enemies){
      if(mm.hp<=0||mm.boss||xPile.includes(mm)||xHitSet.has(mm))continue
      if(Math.abs(mm.x-it.lx)<=SMASH_SPLASH&&Math.abs(mm.y-it.ly)<=100){xHitSet.add(mm);for(let i=0;i<lines;i++)hit(mm,h.percent*1.3,xCtx)} // v50.37: lines together
    }
    // A boss within 170 px of a landing point takes the lines at x1.6, once.
    if(xBoss&&!xBossHit&&Math.abs(xBoss.x-it.lx)<=170){
      xBossHit=true
      for(let i=0;i<lines;i++)hit(xBoss,h.percent*1.6,xCtx) // v50.37: lines together
      if(xBoss.territory)displaceMob(xBoss,xBoss.x+p.dir*60)
      spawnDebris(xBoss.x,xBoss.y-10,xBoss.y,7,'concrete')
    }
    if(xSmash.every(x=>x.landed)){xPile=[];xBoss=null;xSmash=[];xPhase='idle'}
  }
  function updateX(dt){
    for(let i=xRings.length-1;i>=0;i--){xRings[i].t+=dt;if(xRings[i].t>=xRings[i].max)xRings.splice(i,1)}
    if(xPhase==='lift'){
      xT+=dt/spdF(0)
      const u=easeOut(Math.min(1,xT/GRAB_LIFT))
      xPile=xPile.filter(m=>m.hp>0&&g.enemies.includes(m))
      for(let i=0;i<xPile.length;i++){
        const m=xPile[i],f=xFrom[i],c=clusterPos(i)
        m.x=f.x+(c.x-f.x)*u; m.y=f.y+(c.y-f.y)*u-Math.sin(u*Math.PI)*36; m.stun=Math.max(m.stun,.25)
        if(Math.random()<.3)spawnDust(m.x,m.y+20,1,20,.4)
      }
      if(xT>=GRAB_LIFT){liftHits(); if(xBuffered){doSmash()}else{xPhase='hold';xT=0}}
    }else if(xPhase==='hold'){
      xT+=dt
      xPile=xPile.filter(m=>m.hp>0&&g.enemies.includes(m))
      for(let i=0;i<xPile.length;i++){
        const m=xPile[i],c=clusterPos(i)
        m.x=c.x+Math.sin(now()*9+i*2)*3; m.y=c.y+Math.cos(now()*7+i)*3; m.stun=Math.max(m.stun,.25)
      }
      // Crush ticks at 0.4 / 0.8 / 1.2 s — the 1.2 s tick is processed
      // before the expiry smash in the same frame (pack §4.1).
      while(xTicks<X_TICK_CAP&&xT>=(xTicks+1)*X_TICK_EVERY){xTicks++;crushTick()}
      if(xT>=HOLD_WINDOW)doSmash()
    }else if(xPhase==='smash'){
      for(const it of xSmash){
        if(it.landed)continue
        it.t+=dt/spdF(0)
        const u=Math.min(1,it.t/it.dur),e=u*u // ease-in: the diagonal accelerates into the ground
        it.m.x=it.sx+(it.lx-it.sx)*e; it.m.y=it.sy+(it.ly-it.sy)*e; it.m.stun=Math.max(it.m.stun,.25)
        if(Math.random()<.6)spawnDust(it.m.x,it.m.y+14,1,26,.4)
        if(u>=1){it.landed=true;landItem(it)}
      }
    }
  }
  function releasePile(){
    for(const m of xPile){if(m){m.grabbed=false;m.stun=Math.min(m.stun,.2)}}
    xPile=[]; xBoss=null; xSmash=[]; xRings=[]; xPhase='idle'; xCtx=null
  }


  // ---------- shared falling objects (B drops/finale, D street set) ----------
  // Ballistic fall with the ground-contact rule: impact triggers when the
  // visible bottom reaches the ground line; settle floor is recomputed
  // from the current squash every frame.
  function spawnFall(obj,x,ground,{scale=1,vy=40,lines=0,percent=0,splash=80,word='',mat='dirt',rot=0,ctx=null}={}){
    const w=BASE_W[obj]*scale,h=w*imgAspect(obj)
    const pr={kind:'fall',obj,w,h,pad:BOT_PAD[obj]||0,x,y:ground-h/2-430,vy,ground,rot,
      lines,percent,splash,word,mat,ctx,phase:'fall',settleT:0,sqx:1,sqy:1}
    projectiles.push(pr); return pr
  }
  function fallImpact(pr){
    pr.phase='settle'; pr.settleT=0; pr.sqx=1.09; pr.sqy=.88
    pr.y=pr.ground-bottomOff(pr.w*pr.sqx,pr.h*pr.sqy,pr.rot,pr.pad) // v37.30: squashed anchor, same as zImpact
    if(pr.lines>0){
      const mobs=g.enemies.filter(m=>Math.abs(m.x-pr.x)<=pr.splash&&Math.abs(m.y-pr.ground)<=100)
      for(const m of mobs)for(let i=0;i<pr.lines;i++)hit(m,pr.percent,pr.ctx) // v50.37: one hit event per impact (was staggered i*.06)
    }
    spawnDust(pr.x,pr.ground,14,pr.splash*.9,.9); spawnDebris(pr.x,pr.ground-4,pr.ground,7,pr.mat,1)
    decal(pr.x,pr.ground,pr.splash*1.2)
    if(pr.word)floater(pr.x,pr.ground-130,pr.word,'rgba('+GOLD+',1)',21)
  }
  function updateFalls(dt){
    for(const pr of projectiles){
      if(pr.kind!=='fall')continue
      if(pr.phase==='fall'){
        pr.vy+=1500*dt; pr.y+=pr.vy*dt
        if(Math.random()<.4)spawnDust(pr.x,pr.y+pr.h/2,1,pr.w*.4,.4)
        if(pr.y+bottomOff(pr.w,pr.h,pr.rot,pr.pad)>=pr.ground)fallImpact(pr)
      }else{
        pr.settleT+=dt; pr.sqx+=(1-pr.sqx)*dt*9; pr.sqy+=(1-pr.sqy)*dt*9
        pr.y=pr.ground-bottomOff(pr.w*pr.sqx,pr.h*pr.sqy,pr.rot,pr.pad)
      }
    }
    projectiles=projectiles.filter(pr=>pr.kind!=='fall'||pr.phase!=='settle'||pr.settleT<1.15)
  }

  // ---------- V: Chess (keydown) ----------
  let vSess=null,vFx=[],vCdUntil=0,heldV=false,vCtx=null,vPending=null
  const V_GRACE=COMBO_RESET_SECONDS // v37.28: seconds after a step ends during which a fresh V press resumes the sequence at the next step instead of restarting (xxRome plays V tap-per-step; value is Muse's call, flagged for his veto)
  const vTarget=()=>{
    const inWin=m=>{const dx=(m.x-p.x)*p.dir;return dx>= -g.hero.width/2&&dx<=V_RANGE&&Math.abs(hitY(g,m)-p.y)<=160}
    const list=g.enemies.filter(m=>m.hp>0&&inWin(m))
    list.sort((a,b)=>(Number(!!b.boss)-Number(!!a.boss))||Math.abs(a.x-p.x)-Math.abs(b.x-p.x))
    return list[0]||null
  }
  function castV(){
    const h=spell(s,1)
    if(!h.rank){g.cue('Unlocks at level '+unlock(1));return false}
    if(vSess){vSess.stopAfter=false; return true} // v37.28: a fresh press during a move revives the sequence (release() had armed stopAfter on key-up)
    if(vPending){ // v37.28: resume inside the grace window, bypassing the end-of-session cooldown
      if(now()<vPending.until){
        const target=vTarget()
        if(target){
          const resume=vPending; vPending=null
          vCtx=newCtx()
          recordFx({lines:h.lines,life:5.2,lock:h.recovery,events:[.64],targets:[{m:target}]})
          vSess={target,move:resume.move,cycle:resume.cycle,t:0,dur:.8,stopAfter:false,hitDone:false}
          spawnDust(target.x,target.y+6,4,50,.6)
          startMove()
          return true
        }
      }
      vPending=null
    }
    if(now()<vCdUntil)return false
    const target=vTarget()
    if(!target)return false
    if(s.mp<h.mp){g.cue('Need '+h.mp+' MP');return false}
    s.mp-=h.mp; g.started=true
    vCtx=newCtx(); p.attack=Math.max(p.attack,h.recovery)
    recordFx({lines:h.lines,life:5.2,lock:h.recovery,events:[.64],targets:[{m:target}]})
    vSess={target,move:0,cycle:1,t:0,dur:.8,stopAfter:false,hitDone:false}
    spawnDust(target.x,target.y+6,4,50,.6)
    startMove()
    return true
  }
  function startMove(){
    g.showCast?.(1,vSess.move+1,5); const tr=tier(),idx=vSess.move
    if(idx>0)p.attack=Math.max(p.attack,spell(s,1).recovery)
    const speed=Math.min(1.5,Math.pow(1.08,vSess.cycle-1))
    vSess.dur=(idx===4?1:.8)/speed*spdF(1); vSess.t=0; vSess.hitDone=false
    const m=vSess.target
    if(idx>0){ if(s.mp>=3)s.mp-=3; else vSess.stopAfter=true }
    if(!m)return
    const tx=m.x,ty=typeof m.base==='number'?m.base:m.y,dir=p.dir,ph=104+11*tr // v58.03 (xxRome, via Bug Fixes 1): aim at the target's GROUND line (m.base), not its bounced m.y — the target is stun-frozen at the snapshot height, so a bounce-peak snapshot floated the whole sequence (up to 53px, 74px on bosses)
    floater(tx,ty-190,(idx===4?'CHECKMATE':V_MOVES[idx].note),'rgba('+GOLD+',1)',idx===4?19:15)
    if(idx===0){ // Knight Fork: L-path slam
      vFx.push({move:0,img:'knight',x:tx-dir*150,y:ty-200,tx,ty,t:0,dur:vSess.dur,h:ph,contact:.8})
    }else if(idx===1){ // Bishop Cross: hovering bishop + 4 diagonal lances
      vFx.push({move:1,img:'bishop',x:tx,y:ty-215,tx,ty,t:0,dur:vSess.dur,h:ph,contact:.7})
      for(const [ox,oy] of [[-130,-160],[130,-160],[-130,6],[130,6]])
        vFx.push({move:1,lance:true,x:tx+ox,y:ty+oy-40,tx,ty:ty-40,t:0,dur:vSess.dur*.7,h:0,contact:.7})
    }else if(idx===2){ // Rook File: ground ram
      vFx.push({move:2,img:'rook',x:tx-dir*340,y:ty-ph/2,tx,ty,t:0,dur:vSess.dur,h:ph,contact:.75,ground:true}) // v37.29: centre raised h/2 so the rook's bottom (sprites are pad-free, measured) rides exactly on the target's ground line for the whole ram — was sunk h/2
    }else if(idx===3){ // Queen's Gambit: 8-way convergence, then queen dive
      for(let k=0;k<8;k++){
        const a=k/8*Math.PI*2
        vFx.push({move:3,conv:true,x:tx+Math.cos(a)*120,y:ty-60+Math.sin(a)*90,tx,ty:ty-50,t:0,dur:vSess.dur*.55,h:0,contact:.55})
      }
      vFx.push({move:3,img:'queen',x:tx+50,y:ty-270,tx,ty,t:0,dur:vSess.dur,h:ph,contact:.82,delay:.3})
    }else if(idx===4){ // Checkmate (step 5): orbit + book crush
      for(let k=0;k<5;k++)vFx.push({move:4,orbit:true,img:V_MOVES[k].piece,x:tx,y:ty-90,tx,ty,t:0,dur:vSess.dur,h:ph*.8,contact:.86,phase:k/5*Math.PI*2})
      const book=V_BOOK[tr],bh=V_BOOK_H[tr],bw=bh/imgAspect(book)
      const dropFrom=Math.max(330,bh+90) // v58.03 (xxRome, via Bug Fixes 1): the fixed 330 hover start sank the book 12-72px into the ground from tier V (bh 342-402) and its "drop" moved UP; start high enough that every tier hovers fully above ground and falls a real ~90px+
      vFx.push({move:4,book:true,img:book,x:tx,y:ty-dropFrom,tx,ty,t:0,dur:vSess.dur,h:bh,w:bw,contact:.86,dropFrom})
    }
  }
  function vHits(){
    const idx=vSess.move,tr=tier(),steps=spell(s,1).comboSteps
    const step=steps[idx]||steps[0]
    const target=vSess.target
    if(idx===4){
      const mobs=g.enemies.filter(m=>target&&Math.abs(m.x-target.x)<=58&&Math.abs(m.y-target.y)<=80)
      for(const m of mobs)for(let i=0;i<step.lines;i++)hit(m,step.percent,vCtx) // v50.37: lines together (was staggered i*.05)
    }else if(target){
      for(let i=0;i<step.lines;i++)hit(target,step.percent,vCtx) // v50.37: lines together
    }
  }
  function endV(next){
    // v37.28: an interrupted sequence leaves a resumable pending step for
    // V_GRACE seconds; a completed finisher leaves none (a fresh cast at
    // move 0 is the same thing the hold-cycle wrap would do).
    vPending=next?{move:next.move,cycle:next.cycle,until:now()+V_GRACE}:null
    vSess=null; vCtx=null; vCdUntil=now()+.4
  }
  function updateV(dt){
    for(const f of vFx){
      f.t+=dt
      const u=Math.min(1,f.t/f.dur),m=vSess?.target
      if(f.orbit&&m){const a=f.phase+u*Math.PI*1.5;f.x=m.x+Math.cos(a)*92;f.y=m.y-92+Math.sin(a)*26}
      else if(f.book){ if(u<.52){f.y=f.ty-f.dropFrom+Math.sin(now()*5)*4; if(Math.random()<.3)spawnDebris(f.x,f.y+f.h/2,f.ty,1,'paper',.7)} else {const k=(u-.52)/.48;f.y=(f.ty-f.dropFrom)+((f.ty-f.h)-(f.ty-f.dropFrom))*k*k} } // v37.29: book is top-anchored in the painter, so the drop must end at ty-h for its bottom to land on the target's ground (was ty-h/2, sinking h/2) // v58.03: hover/drop start reads the spawn-stored f.dropFrom (was the hardcoded 330)
      else if(f.lance||f.conv){f.x+=(f.tx-f.x)*dt*9;f.y+=(f.ty-f.y)*dt*9}
      else if(f.img){
        const start=f.move===0?{x:f.tx-p.dir*150,y:f.ty-200}:f.move===2?{x:f.tx-p.dir*340,y:f.ty-f.h/2}:f.move===3?{x:f.tx+50,y:f.ty-270}:{x:f.tx,y:f.ty-215}
        if(f.move===0){ if(u<.45){f.x=start.x+(f.tx-start.x)*(u/.45);f.y=start.y} else {f.x=f.tx;f.y=start.y+((f.ty-f.h/2)-start.y)*easeIn((u-.45)/.55)} } // v37.29: dive ends with the knight's bottom on the target's ground (was floating .05h)
        else if(f.move===2){f.x=start.x+(f.tx-p.dir*26-start.x)*easeOut(u);f.y=f.ty-f.h/2} // v37.29: bottom on the ground line for the whole ram
        else if(f.move===3){const k=Math.max(0,(u-(f.delay||0))/(1-(f.delay||0)));f.x=start.x+(f.tx-start.x)*k;f.y=start.y+((f.ty-f.h/2)-start.y)*easeIn(k)} // v37.29: queen dive ends bottom-on-ground (was floating .05h)
        else{f.x=f.tx;f.y=f.ty-215+Math.sin(now()*3)*5}
      }
      if(!f.counted&&u>=f.contact){f.counted=true;if(f.img||f.book)spawnDust(f.x,f.ty+4,6,44,.6)}
    }
    vFx=vFx.filter(f=>f.t<f.dur+.05)
    if(!vSess)return
    const vs=vSess
    vs.t+=dt
    if(vs.target){
      if(vs.target.hp<=0||!g.enemies.includes(vs.target))vs.target=null
      else vs.target.stun=Math.max(vs.target.stun,.2) // trapped on its square
    }
    const contactFrac=vs.move===4?.86:[.8,.7,.75,.82][vs.move]||.8
    if(!vs.hitDone&&vs.t>=vs.dur*contactFrac){vs.hitDone=true;vHits()}
    if(vs.t>=vs.dur){
      if(!vs.target){vs.target=vTarget(); if(!vs.target){endV(vs.move<4?{move:vs.move+1,cycle:vs.cycle}:null);return}}
      const released=!heldV
      if(vs.move<4){vs.move++; if(released||vs.stopAfter){endV({move:vs.move,cycle:vs.cycle})}else startMove()}
      else{ // finisher done: next cycle or end
        if(released||vs.stopAfter){endV()}
        else{vs.cycle++;vs.move=0;startMove()}
      }
    }
  }

  // ---------- B: Big Chess ----------
  let bState=null,bCtx=null
  function castB(auto=false){
    const h=spell(s,2)
    if(!h.rank){g.cue('Unlocks at level '+unlock(2));return false}
    if(bState||g.skillCD[2]>0)return false
    if(s.mp<h.mp){g.cue('Need '+h.mp+' MP');return false}
    s.mp-=h.mp; g.skillCD[2]=h.cooldown; g.started=true
    g.showCast?.(2); bCtx=newCtx(); bCtx.chess={paid:new Set(),lines:h.lines,percent:h.percent}; if(!auto)p.attack=Math.max(p.attack,h.recovery) // v57.00: lines are the standard table's now (was the fixed B_LINES); the auto-cast sets NO attack lock
    { // honest hit schedule for the effect record: strikes, drop impacts, finale
      const tr0=tier(),cols=B_COLS[tr0].length,n=3+Math.ceil(tr0/2),bf=spdF(2),end=(.35+cols*.16)*bf,ev=[]
      for(let i=0;i<cols;i++)ev.push((.35+i*.16)*bf)
      for(let i=0;i<n;i++)ev.push(end+.25+i*.22+.72)
      ev.push(end+.25+n*.22+.6+.72)
      recordFx({lines:h.lines,life:5.6,lock:auto?0:h.recovery,events:ev}) // v52.05: the fixed per-mob line count (was a nominal 2)
    }
    const tr=tier(),W=auto?2*h.range:560+60*tr
    bState={t:0,tr,W,cx:auto?p.x:p.x+p.dir*W*.30,ground:p.y,dir:p.dir,stage:'strikes',idx:0,nextAt:.35*spdF(2),f:spdF(2),dropsAt:0,finaleAt:0,finaleDone:false}
    if(auto){
      // v57.00: the standard four-direction target set, paid in ONE event
      // when the first falling objects hit the ground (the first strike
      // tick); every later column/drop/finale touch stays visual only
      // via the chess holdPay gate.
      bCtx.chess.holdPay=true
      const targets=g.enemies.filter(m=>m.hp>0&&!m.reserved&&Math.abs(m.x-p.x)<=h.range+m.w/2&&Math.abs(hitY(g,m)-p.y)<=h.range+m.w/2)
        .sort((a,b)=>Math.hypot(a.x-p.x,hitY(g,a)-p.y)-Math.hypot(b.x-p.x,hitY(g,b)-p.y)).slice(0,h.targets)
      const ctx=bCtx
      later(.35*spdF(2),()=>{
        ctx.chess.holdPay=false
        for(const m of targets){if(!g.enemies.includes(m))continue;hit(m,h.percent,ctx);spawnDust(m.x,hitY(g,m),6,50,.7)}
        ctx.chess.holdPay=true
      })
    }
    spawnDust(p.x+p.dir*60,p.y+4,5,60,.6)
    return true
  }
  function boardGeom(bs){
    const yFar=bs.ground-24,yFront=bs.ground+84
    return {yFar,yFront,midY:(yFar+yFront)/2,frontW:bs.W,farW:bs.W*.8,midW:bs.W*.9}
  }
  function updateB(dt){
    if(!bState)return
    const bs=bState,h=spell(s,2); bs.t+=dt
    const geo=boardGeom(bs)
    if(bs.stage==='strikes'){
      const cols=B_COLS[bs.tr]
      // v37.25: falling strike pieces (preview parity) — each piece spawns
      // 190px above its column's board mid-depth point one fall-duration
      // (32% of its 0.7s life) BEFORE the strike, so its easeIn drop lands
      // on the same tick the strike's hits/dust/debris fire. Replaces the
      // old static ground stamp (~74px, alpha <=.55, 0.3s — invisible).
      if(bs.fxIdx===undefined)bs.fxIdx=0
      if(bs.fxIdx<cols.length&&bs.t>=bs.nextAt-.224*bs.f){
        const colW=geo.midW/8,fx=bs.cx-geo.midW/2+colW*(cols[bs.fxIdx]+.5)
        stamps.push({img:['pawn','knight','rook','queen'][bs.fxIdx%4],x:fx,y:geo.midY,t:0,max:.7*bs.f,fall:1,stage:2+((bs.fxIdx+bs.tr)%4),tier:bs.tr})
        bs.fxIdx++
      }
      if(bs.idx<cols.length&&bs.t>=bs.nextAt){
        const colW=geo.midW/8,x=bs.cx-geo.midW/2+colW*(cols[bs.idx]+.5)
        const mobs=g.enemies.filter(m=>Math.abs(m.x-x)<=colW*.85&&Math.abs(hitY(g,m)-bs.ground)<=110)
        for(const m of mobs)for(let i=0;i<2;i++)hit(m,h.percent,bCtx) // v50.37: one hit event per column impact (was staggered i*.05)
        decal(x,bs.ground,colW*1.2) // v57.00 clarity: a persistent impact mark at each landing point — the ground hit must read unmistakably
        spawnDust(x,bs.ground,7,44,.7); spawnDebris(x,bs.ground-2,bs.ground,3,'concrete',.8)
        bs.idx++; bs.nextAt+=.16*bs.f
      }
      if(bs.idx>=cols.length){bs.stage='collapse';bs.dropsAt=bs.t+.25;bs.spawned=0}
    }else if(bs.stage==='collapse'){
      const n=3+Math.ceil(bs.tr/2)
      if(bs.spawned<n&&bs.t>=bs.dropsAt+bs.spawned*.22){
        const obj=B_DROP_OBJ[bs.tr]
        const x=bs.cx-geo.midW/2+geo.midW*((bs.spawned+.5)/n)
        spawnFall(obj,x,bs.ground,{scale:.62,lines:2,percent:h.percent,splash:74,mat:obj==='rock'?'concrete':'dirt',ctx:bCtx})
        bs.spawned++
      }
      if(bs.spawned>=n){bs.stage='finale';bs.finaleAt=bs.t+.6*bs.f}
    }else if(bs.stage==='finale'){
      if(!bs.finaleDone&&bs.t>=bs.finaleAt){
        bs.finaleDone=true
        const fin=B_FINALE[bs.tr]
        spawnFall(fin.obj,bs.cx,bs.ground,{scale:fin.scale,lines:fin.lines,percent:h.percent*fin.mult,splash:126,ctx:bCtx,
          word:fin.obj==='hdb'?'HDB DROP!':'',mat:fin.obj==='hdb'?'concrete':fin.obj==='mrt'?'glass':'metal'})
        if(fin.obj==='hdb')stamps.push({img:'king',x:bs.cx,y:bs.ground,t:0,max:.5,scale:1.7})
      }
      if(bs.finaleDone&&bs.t>bs.finaleAt+1.6)bState=null
    }
  }
  function paintBoard(c){
    if(!bState)return
    const bs=bState,geo=boardGeom(bs)
    const fade=bs.t<.25?bs.t/.25:bs.stage==='finale'&&bs.finaleDone?Math.max(0,1-(bs.t-bs.finaleAt-1)/.6):1
    c.save(); c.globalAlpha=.92*fade
    const x0=bs.cx-geo.frontW/2,x1=bs.cx+geo.frontW/2,fx0=bs.cx-geo.farW/2,fx1=bs.cx+geo.farW/2
    for(let r=0;r<4;r++){
      const ya=geo.yFar+(geo.yFront-geo.yFar)*r/4,yb=geo.yFar+(geo.yFront-geo.yFar)*(r+1)/4
      const wa=geo.farW+(geo.frontW-geo.farW)*r/4,wb=geo.farW+(geo.frontW-geo.farW)*(r+1)/4
      for(let col=0;col<8;col++){
        const xa=bs.cx-wa/2+wa*col/8,xb=bs.cx-wa/2+wa*(col+1)/8
        const xc=bs.cx-wb/2+wb*col/8,xd=bs.cx-wb/2+wb*(col+1)/8
        c.fillStyle=(r+col)%2?(r<2?'#4a3b52':'#5d4966'):(r<2?'#6e5a74':'#83708c')
        c.beginPath(); c.moveTo(xa,ya); c.lineTo(xb,ya); c.lineTo(xd,yb); c.lineTo(xc,yb); c.closePath(); c.fill()
      }
    }
    c.strokeStyle='rgba('+GOLD+',.85)'; c.lineWidth=2
    c.beginPath(); c.moveTo(fx0,geo.yFar); c.lineTo(fx1,geo.yFar); c.lineTo(x1,geo.yFront); c.lineTo(x0,geo.yFront); c.closePath(); c.stroke()
    c.fillStyle='rgba(30,20,38,.9)'; c.fillRect(x0,geo.yFront,geo.frontW,13) // front thickness face
    c.restore()
  }


  // ---------- A: Big Brain / S: IQ Up ----------
  let nextPopA=0,nextPopS=0,ghostAt=0
  const buffA=()=>s.boosts[0]>0
  function buffS(){return s.boosts[1]>0}
  function castBuff(slot){
    const h=spell(s,slot)
    if(!h.rank){g.cue('Unlocks at level '+unlock(slot));return false}
    if(g.skillCD[slot]>0)return false
    if(s.mp<h.mp){g.cue('Need '+h.mp+' MP');return false}
    s.mp-=h.mp; g.started=true
    p.attack=Math.max(p.attack,h.recovery)
    recordFx({lines:1,life:h.duration,lock:h.recovery,events:[]})
    g.showCast?.(slot); s.boosts[slot-3]=h.duration; g.skillCD[slot]=h.cooldown
    if(slot===3){floater(p.x,p.y-186,'300 IQ','rgba('+GOLD+',1)',26);nextPopA=now()+2.5;spawnDust(p.x,p.y-40,6,60,.7)}
    else{floater(p.x,p.y-176,'IQ UP','rgba(255,120,180,1)',26);nextPopS=now()+1.25;spawnDust(p.x,p.y-40,6,60,.7)}
    return true
  }
  function updateBuffs(){
    if(buffA()&&now()>=nextPopA){floater(p.x,p.y-168,'300 IQ','rgba('+GOLD+',1)',14);nextPopA=now()+2.5}
    if(buffS()){
      if(now()>=nextPopS){floater(p.x,p.y-158,'IQ UP','rgba('+GOLD+',1)',14);nextPopS=now()+2.5}
      const moving=Math.abs(p.vx||0)>20||p.attack>0
      if(moving&&now()>=ghostAt){ghostAt=now()+.06;stamps.push({img:'model',ghost:true,x:p.x,y:p.y,dir:p.dir,t:0,max:.3,scale:1})}
    }
  }

  // ---------- D: Throw ByeBye ----------
  let dState=null
  function castD(){
    const h=spell(s,5)
    if(!h.rank){g.cue('Unlocks at level '+unlock(5));return false}
    if(dState||g.skillCD[5]>0)return false
    if(s.mp<h.mp){g.cue('Need '+h.mp+' MP');return false}
    const tr=tier()
    if(tr<3)return false // sets begin at tier III (Lv60 unlock is tier III)
    g.showCast?.(5); s.mp-=h.mp; g.skillCD[5]=h.cooldown; g.started=true
    p.attack=Math.max(p.attack,h.recovery)
    const dir=p.dir,cx=p.x,set=D_SETS[tr] // ulti centring (xxRome, 2026-12-26): drop centre is the player x exactly — the old +dir*330 forward offset is gone; street tx and the finale are symmetric around cx
    const mk=(obj,i,finale=false)=>{
      const w=Math.min(obj==='hdb'?620:obj==='mrt'?520:obj==='tank'?460:420,BASE_W[obj]*TIER_SCALE[tr]*(finale?1.02:.80))
      const hh=w*imgAspect(obj),pad=BOT_PAD[obj]||0
      const tx=finale?cx:cx+(i-(set.length-1)/2)*105
      const ground=groundAt(tx,p.y)
      // v38.24 staging: start resting off-screen behind her at ground
      // level, yank in to the hover cascade slot (arena-clamped).
      const startX=p.x-dir*(560+i*110),startGround=groundAt(startX,p.y)
      const hov=D_HOVER[Math.min(i,D_HOVER.length-1)]
      // Hover staging is centred/symmetric around the player: street props
      // take symmetric slots around cx (heights keep the D_HOVER ladder),
      // the finale hovers dead centre. Only the arena clamp remains.
      const hx=Math.max(w*.3,Math.min(g.zone.length-w*.3,finale?cx:cx+(i-(set.length-1)/2)*124))
      const hy=Math.max(p.y-720,Math.min(p.y-hh*.25,p.y-hov[1]))
      return {kind:'ulti',obj,w,h:hh,pad,finale,
        sx:startX,sy:startGround-bottomOff(w,hh,0,pad),x:startX,y:startGround-bottomOff(w,hh,0,pad),
        hx,hy,pullAt:i*D_PULL_STAGGER,
        riseTo:finale?{x:tx,y:(ground-D_FINALE_HOVER_LIFT)-bottomOff(w,hh,0,pad)}:null,riseT:0,
        tx,ground,cyEnd:ground-bottomOff(w,hh,0,pad),
        launched:false,flyT:0,dur:(finale?.74:D_FLY[obj])*spdF(5),phase:'pull',ghosts:[],ghostAt:0,rot:0}
    }
    const objs=set.map((obj,i)=>mk(obj,i))
    objs.push(mk('hdb',set.length,true))
    const f5=spdF(5),streetImp=objs.filter(o=>!o.finale).map((o,i)=>(D_LAUNCH0+i*D_LAUNCH_STEP+D_FLY[o.obj])*f5)
    recordFx({lines:h.lines,life:(Math.max(...streetImp)+.30+.74)*f5+2.6,lock:h.recovery,events:[...streetImp,(Math.max(...streetImp)+.30+.74)*f5]}) // v56.41: fx record carries the standard line count (was a hard-coded 3)
    // With the drop layout centred on the player, the impact-extension
    // anchor is the street prop closest to her (was the forward-most prop
    // of the old +330 layout).
    const streetObjs=objs.filter(o=>!o.finale),nearestObj=streetObjs.reduce((a,b)=>Math.abs(b.tx-cx)<Math.abs(a.tx-cx)?b:a,streetObjs[0])
    dState={t:0,objs,origin:p.x,groundY:p.y,nearest:nearestObj,cx,dir,tr,f:spdF(5),finaleLaunched:false,lastImpact:-9,chunks:[],rubbleSettledAt:0,percent:h.percent,lines:h.lines,targetCap:h.targets,range:h.range,ctx:newCtx()} // v56.41: lines/targets/range from the spell (universal ulti standard); the v50.37 per-mob payment registries are retired with the split payment below
    return true
  }
  function ultiImpact(pr){
    pr.phase='done'
    if(pr.finale){shatterFinale(pr);return}
    // v56.41 (ulti standardisation): street props are VISUAL ONLY for
    // damage — the whole target set is paid in one event when the HDB
    // finale lands (shatterFinale). (Was: first prop to reach a mob
    // paid 3 lines at a hard-coded x2.0 of the native percent, on
    // staggered landings.)
    spawnDust(pr.tx,pr.ground,16,90,1); spawnDebris(pr.tx,pr.ground-4,pr.ground,8,'dirt',1)
    decal(pr.tx,pr.ground,150)
    dState.lastImpact=dState.t
  }
  function shatterFinale(pr){
    const {tx,ground,w,h}=pr
    /* v56.41 (ulti standardisation, xxRome: all ultis hit all lines at
       one go, all mobs at the same time): the HDB landing pays the
       WHOLE target set in this one event — every mob within the
       numbers range of the cast centre and the kit's 100px ground band,
       nearest first, up to the numbers target cap, the full table
       lines at the spell's per-line percent. (Was: +1 line at a
       hard-coded x4.0 when a random debris chunk settled, on top of
       the street phase's x2.0 lines — 4 position-dependent hits
       against a displayed 3 lines.) */
    const targets=g.enemies.filter(m=>Math.abs(m.x-dState.cx)<=dState.range&&Math.abs(hitY(g,m)-groundAt(m.x,dState.groundY))<=100)
      .sort((a,b)=>Math.abs(a.x-dState.cx)-Math.abs(b.x-dState.cx)).slice(0,dState.targetCap)
    for(const m of targets)for(let q=0;q<dState.lines;q++)hit(m,dState.percent,dState.ctx)
    spawnDust(tx,ground,26,150,1.3); spawnDebris(tx,ground-6,ground,12,'concrete',1.2)
    decal(tx,ground,220)
    stamps.push({img:'king',x:tx,y:ground,t:0,max:.5,scale:1.8})
    floater(tx,ground-170,'CHECKMATE','rgba('+GOLD+',1)',24)
    const layouts=[[2,4],[3,3],[2,5]], [cols,rows]=layouts[Math.floor(Math.random()*layouts.length)]
    const xs=[0],ys=[0]
    for(let i=1;i<cols;i++)xs.push(i/cols+(Math.random()-.5)*.05)
    for(let i=1;i<rows;i++)ys.push(i/rows+(Math.random()-.5)*.06)
    xs.push(1); ys.push(1)
    const chunks=[]
    for(let cxI=0;cxI<cols;cxI++)for(let ry=0;ry<rows;ry++){
      const fx0=xs[cxI],fx1=xs[cxI+1],fy0=ys[ry],fy1=ys[ry+1]
      chunks.push({fx0,fy0,fw:fx1-fx0,fh:fy1-fy0,
        x:tx-w/2+w*(fx0+(fx1-fx0)/2),y:ground-h+h*(fy0+(fy1-fy0)/2),
        vx:(Math.random()*160-80)+((fx0+.5*(fx1-fx0))-.5)*180,vy:-(50+Math.random()*150),
        rot:0,vr:(Math.random()-.5)*4.4,settled:false,bounced:false,line:false,
        pile:(1-fy1)*30+Math.random()*8,w:w*(fx1-fx0),h:h*(fy1-fy0)})
    }
    // v56.41: chunks are visual only — payment happened once, at the
    // shatter moment above (was: 5 finale hit lines riding 5 random
    // chunks, applied as they settled).
    dState.chunks=chunks; dState.stage='rubble'; dState.rubbleSettledAt=0
  }
  function updateD(dt){
    if(!dState)return
    const ds=dState; ds.t+=dt
    const easeInOut=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2
    for(const pr of ds.objs){
      if(pr.phase==='pull'){
        const u=easeOut(Math.max(0,Math.min(1,(ds.t-pr.pullAt)/D_PULL_DUR)))
        pr.x=pr.sx+(pr.hx-pr.sx)*u
        pr.y=pr.sy+(pr.hy-pr.sy)*u-Math.sin(u*Math.PI)*46 // the -46 px yank arc
        if(u>0&&u<1&&Math.random()<.5)spawnDust(pr.x,pr.sy+pr.h/2,1,pr.w*.3,.4)
        if(u>=1){pr.phase=pr.finale?'rise':'hover';pr.riseT=0}
      }else if(pr.phase==='hover'){
        pr.x=pr.hx; pr.y=pr.hy+Math.sin(ds.t*13.8+ds.objs.indexOf(pr)*2.1)*5 // levitation bob ~2.2 Hz
      }else if(pr.phase==='rise'){
        pr.riseT+=dt
        const u=easeInOut(Math.min(1,pr.riseT/D_RISE_DUR))
        pr.x=pr.hx+(pr.riseTo.x-pr.hx)*u; pr.y=pr.hy+(pr.riseTo.y-pr.hy)*u
        if(u>=1)pr.phase='hoverHigh'
      }else if(pr.phase==='hoverHigh'){
        pr.x=pr.riseTo.x; pr.y=pr.riseTo.y+Math.sin(ds.t*13.8)*5
      }else if(pr.phase==='fly'){
        pr.flyT+=dt
        const k=Math.min(1,pr.flyT/pr.dur),u=Math.pow(k,1.7) // steep near-straight slam, accelerating
        const nx=pr.sx+(pr.tx-pr.sx)*u,ny=pr.sy+(pr.cyEnd-pr.sy)*u-Math.sin(Math.PI*k)*18
        pr.rot=Math.max(-.6,Math.min(.6,Math.atan2(pr.cyEnd-pr.sy,Math.abs(pr.tx-pr.sx)+.001)*Math.sign(pr.tx-pr.sx||ds.dir)))*(1-u)
        if(ds.t>=pr.ghostAt){pr.ghostAt=ds.t+.04;pr.ghosts.push({x:pr.x,y:pr.y,rot:pr.rot});if(pr.ghosts.length>2)pr.ghosts.shift()}
        pr.x=nx; pr.y=ny
        if(Math.random()<.5)spawnDust(pr.x,pr.y+pr.h/2,1,pr.w*.35,.4)
        if(k>=1){pr.x=pr.tx;pr.y=pr.cyEnd;pr.rot=0;ultiImpact(pr)}
      }
    }
    const street=ds.objs.filter(o=>!o.finale)
    street.forEach((pr,i)=>{
      const at=(D_LAUNCH0+i*D_LAUNCH_STEP)*ds.f
      if(pr.phase==='hover'&&ds.t>=at){pr.phase='fly';pr.flyT=0;pr.sx=pr.x;pr.sy=pr.y}
    })
    const fin=ds.objs.find(o=>o.finale)
    if(!ds.finaleLaunched&&fin.phase==='hoverHigh'&&street.every(o=>o.phase==='done')&&ds.t>=ds.lastImpact+.30*ds.f){
      ds.finaleLaunched=true; fin.phase='fly'; fin.flyT=0; fin.sx=fin.x; fin.sy=fin.y
    }
    // rubble chunks
    let allSettled=ds.chunks.length>0
    for(const ch of ds.chunks){
      if(ch.settled)continue
      allSettled=false
      ch.vy+=1500*dt; ch.x+=ch.vx*dt; ch.y+=ch.vy*dt; ch.rot+=ch.vr*dt
      const floorY=(ds.objs.find(o=>o.finale)?.ground??p.y)-ch.h/2-ch.pile
      if(ch.y>=floorY&&ch.vy>0){
        ch.y=floorY
        if(!ch.bounced&&ch.vy>130){ch.vy*=-.38;ch.vx*=.62;ch.bounced=true}
        else{
          ch.settled=true; ch.vy=0; ch.vx=0; ch.vr=0 // v56.41: settle is visual only (payment moved to shatterFinale)
        }
      }
    }
    if(ds.stage==='rubble'){
      if(allSettled&&!ds.rubbleSettledAt)ds.rubbleSettledAt=ds.t
      if(ds.rubbleSettledAt&&ds.t>ds.rubbleSettledAt+1.9)dState=null
    }
  }
  function paintD(c,back){
    if(!dState)return
    const ds=dState
    const drawProp=pr=>{
      for(const gh of pr.ghosts){
        const img=imgReady(pr.obj)
        if(img){c.save();c.globalAlpha=.16;c.translate(gh.x,gh.y);c.rotate(gh.rot);c.drawImage(img,-pr.w/2,-pr.h/2,pr.w,pr.h);c.restore()}
      }
      const img=imgReady(pr.obj)
      c.save(); c.translate(pr.x,pr.y); c.rotate(pr.rot)
      if(img)c.drawImage(img,-pr.w/2,-pr.h/2,pr.w,pr.h)
      c.restore()
    }
    if(back){ // straight slam guides + reticles, and the pull/hover/rise
      // assembly itself — staged props live in the BACK layer behind
      // Pinkypen (delta §5); the finale rides deepest of all.
      if(ds.stage!=='rubble'){
        c.save(); c.strokeStyle='rgba('+GOLD+',.55)'; c.lineWidth=1.4; c.setLineDash([6,6])
        for(const pr of ds.objs){
          if(pr.phase==='done'||pr.phase==='pull')continue
          c.beginPath(); c.moveTo(pr.x,pr.y); c.lineTo(pr.tx,pr.cyEnd); c.stroke()
          c.setLineDash([]); c.strokeStyle='rgba('+LAV+',.8)'
          c.beginPath(); c.ellipse(pr.tx,pr.ground-3,26,7,0,0,7); c.stroke()
          c.setLineDash([6,6]); c.strokeStyle='rgba('+GOLD+',.55)'
        }
        c.restore()
      }
      const staged=ds.objs.filter(o=>['pull','hover','rise','hoverHigh'].includes(o.phase))
      for(const pr of staged.filter(o=>o.finale))drawProp(pr) // finale deepest
      for(const pr of staged.filter(o=>!o.finale))drawProp(pr)
      for(const pr of staged){ // lavender grip glow while gathering
        c.save(); c.strokeStyle='rgba('+LAV+',.35)'; c.lineWidth=2
        c.beginPath(); c.ellipse(pr.x,pr.y,pr.w*.55,pr.h*.55,0,0,7); c.stroke(); c.restore()
      }
      return
    }
    for(const pr of ds.objs)if(pr.phase==='fly')drawProp(pr)
    const fin=ds.objs.find(o=>o.finale)
    if(fin&&fin.phase==='fly'){ // king descends in sync with the HDB
      const img=imgReady('king'),u=Math.min(1,fin.flyT/fin.dur)
      if(img){const kh=120,kw=kh*imgAspect('king');c.save();c.globalAlpha=.95
        c.drawImage(img,fin.tx-kw/2,fin.ground-420+(fin.ground-fin.ground+380)*u-kh,kw,kh);c.restore()}
    }
    const hdb=imgReady('hdb')
    for(const ch of ds.chunks){
      if(!hdb)break
      const fade=ds.rubbleSettledAt&&ds.t>ds.rubbleSettledAt+1.5?Math.max(0,1-(ds.t-ds.rubbleSettledAt-1.5)/.4):1
      c.save(); c.globalAlpha=fade; c.translate(ch.x,ch.y); c.rotate(ch.rot)
      c.drawImage(hdb,ch.fx0*hdb.naturalWidth,ch.fy0*hdb.naturalHeight,ch.fw*hdb.naturalWidth,ch.fh*hdb.naturalHeight,-ch.w/2,-ch.h/2,ch.w,ch.h)
      c.restore()
    }
  }

  // ---------- C: Castling Drift ----------
  let cDash=null
  function castC(){
    const tr=tier()
    if(s.level<10){g.cue('Unlocks at level 10');return false}
    if(cDash||s.motionCD>0)return false
    const cost=8
    if(s.mp<cost){g.cue('Need '+cost+' MP');return false}
    const dest=safeDash(g,p.x,p.y,p.dir,C_DIST[tr-1])
    if(Math.abs(dest-p.x)<1)return false
    s.mp-=cost; g.started=true
    recordFx({lines:0,life:.3,lock:0,events:[]})
    g.showCast?.(7); s.motionCD=C_CD[tr-1]
    cDash={t:0,dur:.3,from:p.x,to:dest,dir:p.dir}
    p.motion={pinkypenDrift:true}
    spawnDust(p.x,p.y+2,4,36,.5)
    return true
  }
  function updateC(dt){
    if(!cDash)return
    cDash.t+=dt
    const u=easeOut(Math.min(1,cDash.t/cDash.dur))
    p.x=cDash.from+(cDash.to-cDash.from)*u
    if(!p.grounded)p.vy=Math.min(p.vy||0,60) // air vy capped
    stamps.push({img:null,square:true,x:p.x,y:p.y,t:0,max:.4,scale:.8})
    if(Math.random()<.6)spawnDust(p.x,p.y+2,1,24,.4)
    if(cDash.t>=cDash.dur){p.x=cDash.to;cDash=null;if(p.motion?.pinkypenDrift)p.motion=null}
  }

  // ---------- shared ----------
  function cast(slot,input={}){
    if(slot===6)return castZ()
    if(slot===0)return castX()
    if(slot>=1&&slot<=5){
      const h=spell(s,slot)
      if(!h.rank){g.cue('Unlocks at level '+unlock(slot));return false}
      return castSkill(slot,input) // batches 2-3
    }
    if(slot===7)return castMobility(input) // batch 3
    return false
  }
  function castSkill(slot){
    if(slot===1)return castV()
    if(slot===2)return castB()
    if(slot===3||slot===4)return castBuff(slot)
    if(slot===5)return castD()
    return false
  }
  function castMobility(){return castC()}
  function update(dt){
    emaDt=emaDt*.92+dt*1000*.08; emitScale=emaDt>21?.45:emaDt>17?.7:1
    if(now()>chainUntil&&now()>=busyUntil)chainStage=0
    if(heldZ&&now()>=busyUntil&&now()<=chainUntil)castZ()
    updateZ(dt); updateX(dt); updateFalls(dt); updateV(dt); updateB(dt); updateD(dt); updateC(dt); updateBuffs()
    for(const pt of particles){
      pt.life+=dt
      if(pt.kind==='debris'){
        pt.vy+=900*dt; pt.x+=pt.vx*dt; pt.y+=pt.vy*dt; pt.rot+=pt.vr*dt
        if(pt.y>=pt.ground-2&&pt.vy>0){pt.y=pt.ground-2; if(pt.vy>130){pt.vy*=-.38;pt.vx*=.62}else{pt.vy=0;pt.vx*=.8;pt.vr*=.5}}
      }else{pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.rot+=pt.vr*dt;pt.size+=dt*22}
    }
    particles=particles.filter(pt=>pt.life<pt.max)
    for(const r of fxRecords)r.t+=dt
    fxRecords=fxRecords.filter(r=>r.t<r.life)
    for(const f of floaters)f.life+=dt
    floaters=floaters.filter(f=>f.life<f.max)
    for(const d of decals)d.life+=dt
    decals=decals.filter(d=>d.life<d.max)
    for(const st of stamps)st.t+=dt
    stamps=stamps.filter(st=>st.t<st.max)
  }
  function paint(c,back){
    if(back){
      paintD(c,true)
      if(buffA()){
        c.save(); c.globalAlpha=.5
        const bx=p.x-78,by=p.y-168
        for(let r=0;r<4;r++)for(let col=0;col<4;col++){
          c.fillStyle=(r+col)%2?'rgba('+LAV+',.10)':'rgba(255,255,255,.06)'
          c.fillRect(bx+col*39,by+r*39,39,39)
        }
        c.strokeStyle='rgba('+GOLD+',.5)'; c.lineWidth=1.5; c.strokeRect(bx,by,156,156)
        c.restore()
      }
      paintBoard(c)
      if(vSess&&vSess.target){
        const m=vSess.target
        c.save(); c.strokeStyle='rgba('+LAV+',.8)'; c.lineWidth=2
        c.strokeRect(m.x-44,m.y-4,88,10)
        c.strokeStyle='rgba('+GOLD+',.9)'
        for(const [bx,by] of [[-52,-16],[52,-16],[-52,10],[52,10]]){
          c.beginPath(); c.moveTo(m.x+bx+(bx<0?10:-10),m.y+by); c.lineTo(m.x+bx,m.y+by); c.lineTo(m.x+bx,m.y+by+(by<0?10:-10)); c.stroke()
        }
        c.restore()
      }
      for(const d of decals){
        const a=Math.max(0,1-d.life/d.max)*.5
        c.save(); c.globalAlpha=a; c.strokeStyle='#3d3428'; c.lineWidth=2
        c.beginPath(); c.ellipse(d.x,d.ground-2,d.w/2,7,0,0,7); c.stroke()
        for(let i=0;i<5;i++){const bx=d.x-d.w/2+i*d.w/5;c.beginPath();c.moveTo(bx,d.ground-2);c.lineTo(bx+d.w*.07,d.ground-9-Math.random()*2);c.stroke()}
        c.restore()
      }
      return
    }
    // X grip lines + cluster UI
    if(xPhase==='lift'||xPhase==='hold'||xPhase==='smash'){
      c.save(); c.strokeStyle='rgba('+LAV+',.55)'; c.lineWidth=1.6
      for(const m of xPile){c.beginPath();c.moveTo(p.x+p.dir*22,p.y-74);c.lineTo(m.x,m.y-14);c.stroke()}
      c.restore()
      if(xPhase==='hold'){
        const cx=p.x,cy=p.y-HOLD_H-58,u=Math.max(0,1-xT/HOLD_WINDOW)
        c.save(); c.fillStyle='rgba('+GOLD+',.95)'; c.font='bold 13px system-ui'; c.textAlign='center'
        c.fillText('X again: SMASH!',cx,cy-12)
        c.fillStyle='rgba(0,0,0,.45)'; c.fillRect(cx-34,cy-6,68,5)
        c.fillStyle='rgba('+GOLD+',.9)'; c.fillRect(cx-34,cy-6,68*u,5); c.restore()
        // Landing telegraph over the hold's last 0.35 s (pack §4.1).
        if(xT>HOLD_WINDOW-.35)for(let i=0;i<xPile.length;i++){const {lx,ly}=smashTarget(i,xPile[i]),q=(xT-(HOLD_WINDOW-.35))/.35
          c.save(); c.globalAlpha=.25+.45*q; c.strokeStyle='rgba('+LAV+',.9)'; c.lineWidth=2
          c.beginPath(); c.ellipse(lx,ly-2,26-10*q,7-2*q,0,0,7); c.stroke(); c.restore()}
      }
    }
    // X rings: crush constrict / landing shock + flash
    for(const r of xRings){
      const u=r.t/r.max
      c.save()
      if(r.kind==='constrict'&&r.m){c.strokeStyle='rgba(216,162,255,'+(0.85*(1-u))+')'; c.lineWidth=2.2; c.beginPath(); c.ellipse(r.m.x,r.m.y-20,30-13*u,20-8*u,0,0,7); c.stroke()}
      else if(r.kind==='shock'){c.strokeStyle='rgba(216,162,255,'+(0.7*(1-u))+')'; c.lineWidth=3-2*u; c.beginPath(); c.ellipse(r.x,r.ground-2,12+52*u,4+9*u,0,0,7); c.stroke()}
      else if(r.kind==='flash'){c.fillStyle='rgba(255,240,255,'+(0.5*(1-u))+')'; c.beginPath(); c.ellipse(r.x,r.ground-3,30,8,0,0,7); c.fill()}
      c.restore()
    }
    // projectiles (Z objects + settle)
    for(const pr of projectiles){
      if(pr.kind!=='z')continue
      const img=imgReady(pr.obj)
      c.save(); c.translate(pr.x,pr.y); c.rotate(pr.rot); c.scale(pr.sqx,pr.sqy)
      if(img)c.drawImage(img,-pr.w/2,-pr.h/2,pr.w,pr.h)
      c.restore()
      if(pr.phase==='lift'){
        const piece=imgReady(pr.piece)
        if(piece){const ph=54+pr.stage*12,pw=ph*imgAspect(pr.piece)
          c.save(); c.globalAlpha=1; c.translate(p.x+p.dir*44,p.y-118+Math.sin(now()*4)*4) // v37.26: pieces solid, as in the preview
          c.drawImage(piece,-pw/2,-ph/2,pw,ph); c.restore()}
        c.save(); c.strokeStyle='rgba('+GOLD+',.5)'; c.setLineDash([5,5]); c.lineWidth=1.4
        c.beginPath(); c.moveTo(pr.x,pr.y); c.lineTo(pr.x+p.dir*180,pr.y+30); c.stroke(); c.restore()
      }
    }
    // V pieces / lances / book
    for(const f of vFx){
      c.save()
      if(f.lance||f.conv){
        c.globalAlpha=.85; c.strokeStyle=f.lance?'rgba('+GOLD+',.9)':'rgba('+LAV+',.8)'; c.lineWidth=f.lance?3:2
        c.beginPath(); c.moveTo(f.x,f.y); c.lineTo(f.tx,f.ty); c.stroke()
      }else if(f.img){
        const img=imgReady(f.img)
        if(img){const w=f.w||f.h/imgAspect(f.img);c.globalAlpha=1;c.drawImage(img,f.x-w/2,f.book?f.y:f.y-f.h/2,w,f.h)} // v37.26: pieces solid, as in the preview // v58.03 (xxRome, via Bug Fixes 1): imgAspect is height/width in this kit, so the fallback width DIVIDES (was multiplying — pieces painted 3-5x too wide); the book is exempt in practice: it carries its own f.w from spawn
      }
      c.restore()
    }
    if(vSess&&vSess.target){
      c.save(); c.strokeStyle='rgba('+GOLD+',.45)'; c.lineWidth=1.3; c.setLineDash([4,5])
      c.beginPath(); c.moveTo(p.x+p.dir*20,p.y-96); c.lineTo(vSess.target.x,vSess.target.y-70); c.stroke(); c.restore()
      c.save(); c.fillStyle='rgba('+GOLD+',.95)'; c.font='bold 12px system-ui'; c.textAlign='center'
      c.fillText('Check x'+vSess.cycle,p.x,p.y-168); c.restore()
    }
    paintD(c,false)
    if(buffA()){
      const img=imgReady('bishop')
      if(img){const a=now()*1.6,bh=62,bw=bh*imgAspect('bishop')
        c.save(); c.globalAlpha=1 // v37.26: pieces solid, as in the preview
        c.drawImage(img,p.x+Math.cos(a)*56-bw/2,p.y-86+Math.sin(a)*16-bh/2,bw,bh); c.restore()}
      c.save(); c.fillStyle='rgba('+GOLD+',.95)'; c.font='bold 13px system-ui'; c.textAlign='center'
      c.fillText('300 IQ',p.x,p.y-176); c.restore()
    }
    if(buffS()){
      c.save(); c.fillStyle='rgba(255,120,180,.95)'; c.font='bold 13px system-ui'; c.textAlign='center'
      c.fillText('IQ UP',p.x,p.y-196); c.restore()
    }
    // stamps (piece flashes + grab squares)
    for(const st of stamps){
      const u=st.t/st.max
      c.save(); c.globalAlpha=(1-u)*.55; c.translate(st.x,st.y)
      if(st.fall){const img=imgReady(st.img);if(img){const k=Math.min(1,st.t/st.max),drop=easeIn(Math.min(1,k/.32)),ph=128+st.stage*28+st.tier*7,pw=ph/imgAspect(st.img);c.globalAlpha=k<.32?1:Math.max(0,1-(k-.32)/.68);c.drawImage(img,-pw/2,-(1-drop)*190-ph,pw,ph)}} // v57.00 clarity (xxRome: B's falling pieces read as a blur): the piece now falls at FULL opacity with a readable silhouette and only fades AFTER its impact tick (k=.32 is the landing); was alpha .6 fading from spawn (v37.26), which smeared the fall. imgAspect is height/width in this kit — width = ph / imgAspect
      else if(st.square){c.strokeStyle='rgba('+LAV+',.9)';c.lineWidth=2;const r=20*st.scale*(1+u*.4);c.strokeRect(-r,-r*1.6,r*2,r*2)}
      else if(st.ghost){const img=imgReady('model');if(img){const h=96,w=h*imgAspect('model');c.globalAlpha=(1-u)*.4;c.save();c.translate(st.x,st.y);c.scale(st.dir||1,1);c.drawImage(img,-w/2,-h,w,h);c.restore()}}
      else{const img=imgReady(st.img);if(img){if(['pawn','knight','rook','queen','king','bishop'].includes(st.img))c.globalAlpha=(1-u)*.85 // v37.26: piece stamps (Z landing flash, B/D finale kings) read solid; non-piece stamps keep the .55 preset
        const h=64*st.scale*(1-u*.25),w=h*imgAspect(st.img);c.drawImage(img,-w/2,-h,w,h)}}
      c.restore()
    }
    // particles
    for(const pt of particles){
      const u=pt.life/pt.max
      c.save(); c.globalAlpha=(1-u)*(pt.kind==='dust'?.5:.95); c.translate(pt.x,pt.y); c.rotate(pt.rot)
      if(pt.kind==='dust'&&dustSprites)c.drawImage(dustSprites[pt.v],-pt.size/2,-pt.size/2,pt.size,pt.size)
      else{c.fillStyle=pt.rgb?'#7CFC98':(pt.col||'#b7a582');c.fillRect(-pt.size/3,-pt.size/6,pt.size*.66,pt.size*.4)}
      c.restore()
    }
    // floaters
    for(const f of floaters){
      const u=f.life/f.max
      c.save(); c.globalAlpha=u<.7?1:1-(u-.7)/.3; c.fillStyle=f.col; c.font='bold '+f.size+'px system-ui'
      c.textAlign='center'; c.fillText(f.text,f.x,f.y-f.life*26); c.restore()
    }
  }
  function reset(){
    releasePile()
    vSess=null; vPending=null; vFx=[]; bState=null; dState=null
    if(cDash&&p.motion?.pinkypenDrift)p.motion=null; cDash=null
    projectiles=[];particles=[];floaters=[];decals=[];stamps=[];fxRecords=[];bCtx=null
    busyUntil=0;chainStage=0;chainUntil=0;wantChain=false
  }
  return {
    cast,autoB:()=>castB(true),update,paint,reset,
    background(c,view){
      if(!dState)return
      const img=imgReady('skyline')
      c.save()
      // v38.11: anchored to the cast point (dState.cx, dState.groundY) —
      // the skyline and its grid used to be glued to the viewport.
      const bw=1600,bx=dState.cx-bw/2,gy=dState.groundY
      // Ulti centring (xxRome, 2026-12-26): the cast ground line divides the
      // backdrop 30/70 — 70% of its height above the line, 30% below.
      const bh=bw*imgAspect('skyline'),off=bh*.3
      if(img){c.globalAlpha=.85; c.drawImage(img,bx,gy-bh+off,bw,bh)}
      c.globalAlpha=.07; c.strokeStyle='rgba('+LAV+',1)'; c.lineWidth=1
      for(let i=0;i<9;i++){const gx=bx+i*bw/8
        c.beginPath(); c.moveTo(gx,gy-560+off); c.lineTo(gx,gy-260+off); c.stroke()
        const gy2=gy-560+off+i*300/8
        c.beginPath(); c.moveTo(bx,gy2); c.lineTo(bx+bw,gy2); c.stroke()}
      c.restore()
    },
    pose(c){if(vSess){c.translate(0,-15);return true}return false},
    before(dt,input){
      heldZ=!!input?.attack;heldV=!!input?.barrage
      // Castling Drift owns horizontal motion. Keep gravity and landing active.
      return cDash?'drift':undefined
    },
    /* v36.11: app.js calls kit.release() on input clear (blur/modal/reload)
       for every kit — Pinkypen was the only kit without one, which crashed
       the loader ("g?.kit?.release is not a function"). Releasing winds
       down the held Checkmate session after its current move and stops
       Z hold-chaining, matching the other kits' release semantics. */
    release(){heldZ=false;heldV=false},
    after(){},
    comboNext(slot){
      if(slot===6)return chainStage+1
      if(slot===0)return xPhase==='idle'?1:2
      if(slot===1)return vSess?(vSess.move+1)%5+1:(vPending&&now()<vPending.until?vPending.move+1:1) // v37.28: badge keeps showing the next step while the grace window is open
      return 1
    },
    get movementLocked(){return false},
    get running(){return buffS()},
    get effects(){return fxRecords},
    get projectiles(){return projectiles},
    get xPhase(){return xPhase},
    get xPile(){return xPile},
    get chainStage(){return chainStage},
    get vSess(){return vSess},
    get vPending(){return vPending},
    get vFx(){return vFx},
    get stamps(){return stamps},
    get bState(){return bState},
    get dState(){return dState},
    get cDash(){return cDash},
  }
}

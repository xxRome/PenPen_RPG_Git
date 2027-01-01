import {contact} from './skill-effects.js';
import {clamp} from '../core/data.js';
import {PURSUIT_TIERS,pursuitTier} from './kujipen-special-config.js';
import {obstructed} from './projectiles.js';
import {PLAYER_H,center,safeDash,afterimage} from './kujipen-special-geometry.js';
import {TK,setTail} from './trail-kit.js';
import {pushEcho} from './kujipen-echo.js';
import {hitY} from '../world/plane.js';
// v56.31 (PERF.md Lever 6): the second-cut burst glow is a fixed
// radial falloff whose stops depend only on the fracture style's
// edge/mid colours — build it once per style in unit space and scale
// it into place with the transform. Identical disc, no per-burst
// gradient allocation.
const cutGlowCache=new Map()
function cutGlowGrad(c,s){
  const key=s.edge+'|'+s.mid
  let g=cutGlowCache.get(key)
  if(!g){
    g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fffdefff');g.addColorStop(.10,'#fff1baee');g.addColorStop(.28,'#ffad6799');g.addColorStop(.48,s.edge+'77');g.addColorStop(.74,s.mid+'44');g.addColorStop(1,'#24143e00')
    if(cutGlowCache.size>=32)cutGlowCache.delete(cutGlowCache.keys().next().value)
    cutGlowCache.set(key,g)
  }
  return g
}
export function phantomPursuit(g){
 const effects=[];let active=null;
 const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 const phases={dashStart:.16,dashEnd:.49,collapse:.65,returnStart:.68,returnEnd:.89};
 function cast(skill){
   const p=g.player,t=pursuitTier(g.s.level);if(!t||active)return false;
   const duration=skill.recovery,dir=p.dir;
   const x=p.x,y=p.y,end=safeDash(g,x,y,dir,t.range),span=Math.abs(end-x);
   const targets=g.enemies.filter(m=>span>0&&m.hp>0&&!m.reserved&&(m.x-x)*dir>= -g.hero.width/2&&(m.x-x)*dir<=span+m.w/2&&Math.abs((hitY(g,m)-m.w*.46)-(y-PLAYER_H/2))<=t.height&&!obstructed(g.map,x,y-32,m.x-x,center(m)-(y-32)))
      .sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).slice(0,t.targets)
      .map(m=>({m,at:clamp((m.x-x)*dir/Math.max(1,span),0,1),hit:false}));
   const a={type:'phantomPursuit',duration,age:0,sx:x,sy:y,x:end,y,dir,t,skill,start:g.time,targets,span,cut:false,impacts:[],progress:0,scale:g.multiplier,stats:g.attackStats,damageCast:g.beginDamageCast(),vy:p.vy,grounded:p.grounded,jumps:p.jumps};
   // At higher tiers reserve some lines for the rift's collapse; never multiply the cast budget.
   a.first=t.level>=50?Math.ceil(t.lines*.60):t.lines;a.second=t.lines-a.first;
   a.fracture=makeFracture(a);a.collapseAt=null;a.sweeps=[[],[]];a.sampled=[phases.dashStart,phases.returnStart];a.bursts=[];a.burstCursor=0;
   // v37.9: return-slide debris state (visual only, live blast sim below).
   a.xr=PURSUIT_TIERS.indexOf(t);a.deb={debris:[],fx:[],blasts:[],debrisN:0,simT:0,lastBlastT:0,debInit:false,lastDebrisX:0,lastFrontX:0};
   active=a;effects.push(a);if(effects.length>3)effects.shift();
   g.s.mp-=skill.mp;g.cooldowns[g.s.id]=duration;p.attack=duration;g.s.attackCD=duration;p.cast=duration*.16;p.action=a;p.kujiSwing=null;p.knock=0;p.immune=Math.max(p.immune,duration+.16);g.started=true;g.showCast?.(0); g.emit('skill',0);g.emit('blink');g.emit('save');return true;
 }
 function hit(a,target,count,offset){
   const m=target.m;if(!count||(!a.damageCast.landed.has(m)&&(!g.enemies.includes(m)||m.hp<=0||m.reserved)))return;
   const fx={id:2,rank:a.skill.rank,tier:0,action:0,dir:a.dir,x:a.sx,y:a.sy-32,lines:a.t.lines};
   if(m.hp>0){contact(g,fx,m,offset);g.flashes.pop();}
   for(let i=0;i<count;i++)g.strike(m,a.skill.power/a.t.lines*(m.boss?a.skill.move.boss||1:1),0,a.scale,false,a.stats,a.damageCast);
   a.impacts.push({x:m.x,y:center(m),t:g.time,collapse:offset>0});
   pushEcho(g,m.x,center(m),a.dir);
   // v37.9: return/collapse hit impacts are also debris blast sources.
   if(offset>0)a.deb.blasts.push({x:m.x,h:Math.max(10,a.sy-center(m)),t:g.time,r:118,pow:330,done:false});
 }
 function advance(a){
   const p=g.player,u=clamp(a.age/a.duration,0,1),{dashStart,dashEnd,collapse,returnStart,returnEnd}=phases;
   // Near-linear high velocity through the enemy line with brief eased acceleration/deceleration.
   const d=clamp((u-dashStart)/(dashEnd-dashStart),0,1);
   a.progress=ease(d);
   if(u<returnStart)p.x=a.sx+a.dir*a.span*a.progress;
   else p.x=a.x+(a.sx-a.x)*ease((u-returnStart)/(returnEnd-returnStart));
   p.y=a.sy;p.dir=a.dir;sampleWeapon(a,u);
   // v37.9: debris spawns ONLY on the return slide, distance-paced per
   // station passed; the travelling reave front detonates every ~80px of
   // return travel (an impulse source at his live position).
   {const B=a.deb;
   if(u>=returnStart&&u<=returnEnd+.005){if(!B.debInit){B.debInit=true;B.lastDebrisX=p.x;B.lastFrontX=p.x;}let guard=0;
    while(B.debris.length<XDEB[a.xr].cap&&Math.abs(p.x-B.lastDebrisX)>=XDEB[a.xr].int&&guard++<6){B.lastDebrisX+=Math.sign(p.x-B.lastDebrisX)*XDEB[a.xr].int;spawnDebris(a,B.lastDebrisX);}
    if(Math.abs(p.x-B.lastFrontX)>=80){B.lastFrontX=p.x;B.blasts.push({x:p.x,h:26,t:g.time,r:104,pow:270,done:false});}}}
   // v50.37 (xxRome Rule 3): the outward pass pays the target's FULL
   // lines in one hit event; the collapse/return pass keeps its visual
   // but deals no second hit (the first/second split is retired —
   // budget unchanged: first+second == lines).
   if(u>=dashStart)for(const target of a.targets){if(!target.hit&&a.progress+1e-7>=target.at){target.hit=true;target.returnHit=true;target.fullPaid=true;hit(a,target,a.first+a.second,0);}}
   if(a.t.level<80){if(u>=collapse&&!a.cut){a.cut=true;a.collapseAt=g.time;for(const target of a.targets)if(target.hit&&!target.fullPaid)hit(a,target,a.second,a.first);}}
   else if(u>=returnStart){
     const progress=ease((u-returnStart)/(returnEnd-returnStart)),front=1-progress;
     if(!a.cut){a.cut=true;a.collapseAt=g.time;a.ruptureNodes=cutNodes(a);}
     // Fixed spatial stations ignite as the return dash passes, including stations skipped by a simulation step.
     const count=[0,0,0,5,8,10][a.fracture.index];
     while(a.burstCursor<count&&front<=1-a.burstCursor/(count-1)+1e-7){const f=1-a.burstCursor/(count-1),nodes=a.ruptureNodes;const node=nodes[Math.round(f*Math.max(0,nodes.length-1))];a.bursts.push({x:a.span*f,y:node?.y??0,t:g.time,i:a.burstCursor++});
      // Each rupture burst is also a debris blast (strongest impulse source).
      a.deb.blasts.push({x:a.sx+a.dir*a.span*f,h:34-(node?.y??0),t:g.time,r:150,pow:430,done:false});}
     for(const target of a.targets)if(target.hit&&!target.returnHit&&front<=target.at+1e-7){target.returnHit=true;hit(a,target,a.second,a.first);}
   }
   if(u>=1){p.x=a.sx;p.y=a.sy;finish(a);}
 }
 function finish(a){const p=g.player;p.vy=a.vy;p.grounded=a.grounded;p.jumps=a.jumps;active=null;}
 // v37.9 return-slide debris (pack X section, parked #15/#16): per-rung
 // kind/interval/cap/size ladder. Bodies are the GENERATED xdeb sprites;
 // the baked xRock family remains only as a pre-load fallback.
 const XDEB=[
  {int:26,cap:14,s0:8,s1:13,kind:0},
  {int:22,cap:20,s0:12,s1:19,kind:1},
  {int:20,cap:26,s0:12,s1:27,kind:2},
  {int:17,cap:32,s0:20,s1:28,kind:2},
  {int:15,cap:38,s0:24,s1:34,kind:3},
  {int:12,cap:46,s0:22,s1:32,kind:5}];
 const XDEB_KIND={0:'stone',1:'rock',2:'boulder',3:'asteroid',5:'comet'};
 function xSprite(art,v,kind){const im=art?.['xdeb-'+XDEB_KIND[kind]+'-'+(v%2)];return (im&&im.complete&&im.naturalWidth)?im:null;}
 const xRockCache={};
 function xRock(v,kind){const key=v+'_'+kind;if(xRockCache[key])return xRockCache[key];
  const big=kind>=2,N=big?128:96,can=document.createElement('canvas');can.width=can.height=N;const c=can.getContext('2d'),cx=N/2,cy=N/2,R=N*.44,n=8+Math.floor(noise(v,kind*31+901)*3),pts=[];
  for(let i=0;i<n;i++){const a=i/n*6.2832,rr=R*(.66+.40*noise(i,v*13+kind*7+902));pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]);}
  const path=()=>{c.beginPath();pts.forEach((pt,i)=>i?c.lineTo(pt[0],pt[1]):c.moveTo(pt[0],pt[1]));c.closePath();};
  path();const g0=c.createRadialGradient(cx-R*.34,cy-R*.38,R*.08,cx,cy,R*1.2);g0.addColorStop(0,'#414f6b');g0.addColorStop(.55,'#232d42');g0.addColorStop(1,'#0d1322');c.fillStyle=g0;c.fill();
  c.save();path();c.clip();
  for(let i=0;i<(big?10:8);i++){const bx=cx+(noise(i,v*7+911)-.5)*R*1.5,by=cy+(noise(i,v*7+913)-.5)*R*1.5,br=R*(.16+.30*noise(i,v*7+915));const bg=c.createRadialGradient(bx,by,0,bx,by,br);bg.addColorStop(0,i%3===0?'rgba(120,150,200,.20)':'rgba(2,4,10,.34)');bg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=bg;c.fillRect(cx-R,cy-R,R*2,R*2);}
  for(let i=0;i<(big?4:3);i++){const bx=cx+(noise(i,v*11+921)-.5)*R*1.1,by=cy+(noise(i,v*11+923)-.5)*R*1.1,br=R*(.10+.12*noise(i,v*11+925));c.beginPath();c.arc(bx,by,br,0,6.2832);c.fillStyle='rgba(3,5,12,.5)';c.fill();c.beginPath();c.arc(bx-br*.25,by-br*.3,br*.8,0,6.2832);c.strokeStyle='rgba(150,180,230,.28)';c.lineWidth=1.1;c.stroke();}
  if(kind===3){c.strokeStyle='#57b8ff';c.globalAlpha=.4;c.lineWidth=Math.max(1.2,N*.012);for(let j=0;j<3;j++){c.beginPath();let px=cx-R*.55+noise(j,v*3+931)*R*.3,py=cy+(noise(j,v*3+933)-.5)*R*.8;c.moveTo(px,py);for(let seg=0;seg<3;seg++){px+=R*.36;py+=(noise(seg+j*5,v*3+935)-.5)*R*.5;c.lineTo(px,py);}c.stroke();}c.globalAlpha=1;}
  c.restore();
  path();const lg=c.createLinearGradient(cx-R,cy-R,cx+R,cy+R);lg.addColorStop(0,'#eef6ff');lg.addColorStop(.32,'#7fa6c9');lg.addColorStop(.60,'rgba(90,130,190,.18)');lg.addColorStop(.82,'rgba(255,210,62,.6)');lg.addColorStop(1,'rgba(0,0,0,0)');c.strokeStyle=lg;c.lineWidth=big?3:2.4;c.stroke();
  xRockCache[key]=can;return can;}
 function spawnDebris(a,px){const spec=XDEB[a.xr],B=a.deb,k=B.debrisN++,n=(i,s)=>noise(k*3+i,s);
  let kind=spec.kind,sz;
  if(a.xr===2){const b=n(9,761)>.72;kind=b?2:1;sz=b?20+n(1,762)*7:12+n(1,762)*7;}
  else sz=spec.s0+n(1,762)*(spec.s1-spec.s0);
  // Live simulated state: x = world x, h = height above the dash ground
  // line, vx/vh (vh up+), rot/vr. dissT/life are stamped by update() from
  // the cast's blast schedule. The initial toss is modest — the return
  // blasts do most of the throwing.
  B.debris.push({x:px+a.dir*(12+n(3,764)*22),h:10+n(2,763)*30,
   vx:a.dir*(14+n(4,765)*115)-a.dir*n(5,766)*26,vh:55+n(6,767)*135,
   rot:n(8,769)*6.28,vr:(n(7,768)-.5)*11,kind,sz,t0:g.time,life:9e9,dissT:9e9,variant:k%2,hist:[],histT:-1,shed:0,shedN:0});}
 function update(){for(let i=effects.length-1;i>=0;i--){const a=effects[i],B=a.deb;
  // Debris live sim: radial blast impulses, gravity 520, air drag, ground
  // bounces (restitution .46, contact friction), wall bounces, spin-out
  // dissolve starting .5s after the last blast. Substeps <= 1/60.
  if(B&&(B.debris.length||B.fx.length)){let dt=Math.min(.05,Math.max(0,g.time-(B.simT||g.time)));B.simT=g.time;const fdt=dt;
   const dissAt=Math.max(a.start+a.duration,B.lastBlastT||0)+.5;
   for(const d of B.debris){d.dissT=dissAt-d.t0;d.life=d.dissT+.38;}
   for(const bl of B.blasts){if(bl.done||g.time<bl.t)continue;bl.done=true;B.lastBlastT=Math.max(B.lastBlastT||0,bl.t);
    for(const d of B.debris){const dx=d.x-bl.x,dh=(d.h+d.sz*.3)-bl.h,dist=Math.hypot(dx,dh);if(dist>=bl.r)continue;
     const f=bl.pow*(1-dist/bl.r)**1.25,ux=dx/Math.max(8,dist),uh=dh/Math.max(8,dist);
     d.vx+=ux*f;d.vh+=uh*f;d.vr+=ux*f*.028*(d.variant?1:-1);}}
   while(dt>0){const h=Math.min(dt,1/60);dt-=h;
    for(const d of B.debris){const age=g.time-d.t0;if(age<0||age>d.life)continue;
     d.vh-=520*h;const dr=Math.exp(-.5*h);d.vx*=dr;d.vh*=dr;
     d.x+=d.vx*h;d.h+=d.vh*h;d.rot+=d.vr*h;
     if(d.h<=0){d.h=0;if(d.vh<0){d.vh=-d.vh*.46;d.vx*=.74;d.vr*=.6;if(Math.abs(d.vh)<26)d.vh=0;}}
     if(d.vh===0&&d.h===0){d.vx*=Math.exp(-2.6*h);d.vr*=Math.exp(-2.6*h);}
     const minX=26,maxX=g.zone.length-40;
     if(d.x<minX){d.x=minX;d.vx=Math.abs(d.vx)*.5;}else if(d.x>maxX){d.x=maxX;d.vx=-Math.abs(d.vx)*.5;}
     if(age>d.dissT)d.vr+=Math.sign(d.vr||1)*7*h;}}
   B.debris=B.debris.filter(d=>g.time-d.t0<d.life);
   // Trails via the SHARED kit TK: sprite-ghost history (16ms / 8),
   // speed-scaled material shedding into the pooled fx list (cap 240).
   for(const d of B.debris){const age=g.time-d.t0;if(age<0||age>d.life)continue;
    TK.sample(d,g.time);
    if(age<d.dissT)TK.shed(B.fx,d,fdt,g.time,TK.CAP,1);}
   B.fx=TK.stepFx(B.fx,fdt,g.time);
   if(B.blasts.length>48)B.blasts=B.blasts.filter(b=>!b.done);}
  const tailEnd=a.start+a.duration+(a.t.level>=80?.20:.14);
  if(g.time>tailEnd&&!(B&&(B.debris.length||B.fx.length)))effects.splice(i,1);}}
 // Material study: brushed steel, ink, incandescent plasma, obsidian and fractured glass.
 // All textures are procedural, generated once; no external resources or per-frame pixel processing.
 const noise=(i,k)=>{const n=Math.sin(i*127.1+k*311.7)*43758.5453;return n-Math.floor(n)};
 const styles=[
 {width:8,edge:'#c5e6ed',mid:'#7394ac',hot:'#fffbe7',shards:0,burst:.12},
 {width:15,edge:'#b7d8e8',mid:'#587d9d',hot:'#fffde9',shards:0,burst:.12},
 {width:22,edge:'#cbb0fa',mid:'#713d9a',hot:'#f2edff',shards:0,burst:.14},
 {width:19,edge:'#77ddd9',mid:'#5d3899',hot:'#fff2c3',shards:8,burst:.18},
 {width:51,edge:'#59d8ed',mid:'#7b43c5',hot:'#fff1c7',shards:24,burst:.25},
 {width:76,edge:'#73d8ee',mid:'#a53e96',hot:'#fff0bd',shards:38,burst:.29}];
 let grain,smoke;function textures(){if(grain)return;grain=document.createElement('canvas');grain.width=128;grain.height=64;const gc=grain.getContext('2d');
 for(let i=0;i<560;i++){gc.fillStyle=i%3?'rgba(210,231,255,.12)':'rgba(5,8,18,.24)';gc.fillRect(noise(i,41)*128,noise(i,42)*64,1+noise(i,43)*11,.5+noise(i,44));}
 smoke=document.createElement('canvas');smoke.width=128;smoke.height=128;const sc=smoke.getContext('2d');
 for(let i=0;i<42;i++){const x=24+80*noise(i,61),y=24+80*noise(i,62),r=9+22*noise(i,63),grad=sc.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,i%2?'rgba(103,65,143,.15)':'rgba(28,42,71,.20)');grad.addColorStop(1,'rgba(22,15,40,0)');sc.fillStyle=grad;sc.fillRect(x-r,y-r,2*r,2*r);}
 }
 function makeFracture(a){const index=PURSUIT_TIERS.indexOf(a.t),style=styles[index],n=24;
 const nodes=Array.from({length:n+1},(_,i)=>{const u=i/n,env=Math.sin(Math.PI*u)**.72;return {u,x:a.span*u,y:env*(Math.sin(u*13)*style.width*.20+(noise(i,1)-.5)*style.width*.27),w:env*style.width*(.45+.55*noise(i,2))};});return {index,style,nodes};}
 function revealed(nodes,p){const out=[];for(let i=0;i<nodes.length;i++){const n=nodes[i];if(n.u<=p)out.push(n);else{const prev=nodes[i-1];if(prev&&p>prev.u){const k=(p-prev.u)/(n.u-prev.u);out.push({u:p,x:prev.x+(n.x-prev.x)*k,y:prev.y+(n.y-prev.y)*k,w:0});}break;}}return out;}
 function edge(c,pts,side,scale,move=true){for(let i=0;i<pts.length;i++){const p=pts[i],y=p.y+side*p.w*scale;if(!i&&move)c.moveTo(p.x,y);else c.lineTo(p.x,y);}}
 function seam(c,pts,scale){c.beginPath();edge(c,pts,-1,scale);edge(c,pts.slice().reverse(),1,scale,false);c.closePath();}
 function material(c,pattern,alpha){const p=c.createPattern(pattern,'repeat');if(p){c.globalAlpha=alpha;c.fillStyle=p;c.fill();}}
 // The same pose drives the banana artwork, tip samples, and cutting ribbon.
 const tipLength=Math.hypot(31.5,22),tipAngle=Math.atan2(-22,31.5);
 const mix=(x,y,t)=>x+(y-x)*t;
 function position(a,u){return u<phases.returnStart?a.span*ease((u-phases.dashStart)/(phases.dashEnd-phases.dashStart)):a.span*(1-ease((u-phases.returnStart)/(phases.returnEnd-phases.returnStart)));}
 function weapon(a,u){let angle,reach,alpha=1,ghost=0;
   if(u<phases.dashStart){angle=mix(-.55,-1.20,ease(u/phases.dashStart));reach=18;}
   else if(u<=phases.dashEnd){const q=ease((u-phases.dashStart)/(phases.dashEnd-phases.dashStart));angle=mix(-1.20,.66,q);reach=18+13*Math.sin(Math.PI*q);}
   else if(u<.54){angle=.66;reach=18;}
   else if(u<.585){const q=ease((u-.54)/.045);angle=.66;reach=18;alpha=1-q;ghost=.45*q;}
   else if(u<phases.returnStart){const q=ease((u-.585)/(phases.returnStart-.585));angle=Math.PI+.11;reach=19;alpha=.35+.65*q;ghost=.25*(1-q);}
   else if(u<=phases.returnEnd){const q=ease((u-phases.returnStart)/(phases.returnEnd-phases.returnStart));angle=Math.PI+mix(.11,-.11,q);reach=19+10*Math.sin(Math.PI*q);}
   else {angle=mix(-Math.PI-.11,-.55,ease((u-phases.returnEnd)/(1-phases.returnEnd)));reach=18;}
   const x=position(a,u)+Math.cos(angle)*reach,y=Math.sin(angle)*reach*.65;
   return {x,y,angle,alpha,ghost,tx:x+tipLength*Math.cos(angle),ty:y+tipLength*Math.sin(angle)};
 }
 function sampleWeapon(a,u){for(let k=0;k<2;k++){const stop=k?phases.returnEnd:phases.dashEnd,begin=k?phases.returnStart:phases.dashStart,until=Math.min(u,stop);if(until<begin)continue;let prev=a.sampled[k];const points=a.sweeps[k];if(!points.length)points.push({...weapon(a,begin),u:begin});if(until<=prev)continue; const count=Math.max(1,Math.ceil((until-prev)*a.duration/.0025));for(let i=1;i<=count;i++){const t=mix(prev,until,i/count);points.push({...weapon(a,t),u:t});}a.sampled[k]=until;}}
 function paintWeapon(c,art){const a=active;if(!a)return;const u=clamp(a.age/a.duration,0,1),w=weapon(a,u);const draw=(alpha,dx=0,dy=0)=>{if(alpha<=.01)return;c.save();c.globalAlpha=alpha;c.translate(a.sx+a.dir*(w.x+dx),a.sy-32+w.y+dy);c.scale(a.dir,1);c.rotate(w.angle-tipAngle);if(art.cast){const bx=12,by=157,dx0=175,dy0=-131,scale=tipLength/Math.hypot(dx0,dy0);c.rotate(tipAngle-Math.atan2(dy0,dx0));c.scale(scale,scale);c.drawImage(art.cast,224,0,224,224,-bx,-by,224,224);}else{c.fillStyle='#e1b743';c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(18,2,31.5,-22);c.quadraticCurveTo(21,-7,1,-2);c.fill();}c.restore();};if(w.ghost)draw(w.ghost,-a.dir*16,-6);draw(w.alpha??1);}
 function blade(c,a,points,alpha,k){if(points.length<2||alpha<=0)return;const {index,style:s}=a.fracture,now=clamp((g.time-a.start)/a.duration,0,1),width=(k?.55:1)*[9,17,24,24,38,52][index];
   const trail=points.map((p,i)=>{const q=i/(points.length-1),envelope=Math.sin(Math.PI*q)**.55,age=Math.max(0,(now-p.u)*a.duration),fade=clamp(1-age/(k?.30:index>=3?.26:.19),0,1);const w=width*envelope*(.35+.65*fade);const nx=k?0:Math.cos(p.angle),ny=k?1:Math.sin(p.angle);return {...p,ox:p.tx+nx*w,oy:p.ty+ny*w,ix:p.tx-nx*w*.32,iy:p.ty-ny*w*.32};});
   c.save();const first=trail[0],last=trail.at(-1),grad=c.createLinearGradient(first.tx,first.ty-20,last.tx,last.ty+20);grad.addColorStop(0,'#25364b00');grad.addColorStop(.28,index>=2?'#523078':'#6f8ca2');grad.addColorStop(.61,index>=3?s.edge:'#b8d4e5');grad.addColorStop(.86,'#fff7d9');grad.addColorStop(1,'#fffef4');
   if(index>=2){c.globalAlpha=alpha*.48;for(let i=2;i<trail.length;i+=8){const p=trail[i];c.drawImage(smoke,p.tx-width*1.6,p.ty-width*1.6,width*3.2,width*3.2);}}
   c.beginPath();trail.forEach((p,i)=>i?c.lineTo(p.ox,p.oy):c.moveTo(p.ox,p.oy));for(let i=trail.length-1;i>=0;i--)c.lineTo(trail[i].ix,trail[i].iy);c.closePath();c.globalAlpha=alpha*.9;c.fillStyle=grad;c.fill();material(c,grain,alpha*.34);
   for(let j=0;j<3;j++){c.globalAlpha=alpha*[.30,.8,.92][j];c.strokeStyle=j===0?s.mid:j===1?s.edge:'#fffbe7';c.lineWidth=[width*.26,2.5,1.05][j];c.lineJoin='round';c.lineCap='round';c.beginPath();trail.forEach((p,i)=>{const x=mix(p.tx,p.ox,j===0?.5:1),y=mix(p.ty,p.oy,j===0?.5:1);i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();}
   if(k){ // Polished return edge: continuous specular filaments and bounded star glints.
     c.globalCompositeOperation='lighter';
     for(let j=0;j<2;j++){c.globalAlpha=alpha*(j?.9:.42);c.strokeStyle=j?'#fffce5':(index>=2?s.edge:'#c9e6ff');c.lineWidth=j?1.45:width*.22;c.shadowColor=s.hot;c.shadowBlur=j?4:9+index*2;c.beginPath();trail.forEach((p,i)=>{const f=j?.18:.72,x=mix(p.tx,p.ox,f),y=mix(p.ty,p.oy,f);i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();}
     c.shadowBlur=0;const count=5+index*3;
     for(let j=0;j<count;j++){const f=(j+.5)/count, p=trail[Math.floor(f*(trail.length-1))],age=Math.max(0,(now-p.u)*a.duration),life=clamp(1-age/.27,0,1);if(!life)continue;const x=p.tx,y=p.ty+(noise(j,133)-.5)*width*.75,r=(2+index*.75+noise(j,134)*4)*life; c.globalAlpha=alpha*life*.85;c.fillStyle=j%3?s.hot:s.edge;c.beginPath();c.moveTo(x-r*2.3,y);c.quadraticCurveTo(x-r*.2,y-r*.24,x,y-r);c.quadraticCurveTo(x+r*.2,y-r*.24,x+r*2.3,y);c.quadraticCurveTo(x+r*.2,y+r*.24,x,y+r);c.quadraticCurveTo(x-r*.2,y+r*.24,x-r*2.3,y);c.fill();}
   }c.restore();
 }
 // Resample the actual first tip path into torn-space material nodes. The opening follows the cut.
 function cutNodes(a){const points=a.sweeps[0],{style:s}=a.fracture;if(points.length<2)return [];const last=points.at(-1).tx,first=points[0].tx,span=Math.max(1,last-first),n=24,out=[];let j=0;for(let i=0;i<=n;i++){const x=first+span*i/n;while(j+1<points.length-1&&points[j+1].tx<x)j++;const p=points[j],v=points[Math.min(j+1,points.length-1)],t=clamp((x-p.tx)/Math.max(.01,v.tx-p.tx),0,1),u=clamp(x/Math.max(1,a.span),0,1),env=Math.sin(Math.PI*u)**.72*Math.min(1,(n-i)/3);out.push({u,x,y:mix(p.ty,v.ty,t)+(noise(i,1)-.5)*s.width*.22*env,w:env*s.width*(.45+.55*noise(i,2))});}return out;}
 function fracture(c,a,pts,alpha,spread){if(pts.length<2||alpha<=0)return;const {index,style:s}=a.fracture,h=pts.at(-1).x;if(index<3)return;
 c.save();c.lineJoin='round';c.lineCap='round';
 // Broad, smoky outer envelope, distinct from the solid fracture faces.
 c.globalAlpha=alpha*.75;for(let i=1;i<pts.length;i+=3){const p=pts[i],r=Math.max(12,p.w*2.2);c.drawImage(smoke,p.x-r*1.5,p.y-r,r*3,r*2);}
 seam(c,pts,spread*1.12);const rim=c.createLinearGradient(0,-s.width,0,s.width);rim.addColorStop(0,s.mid);rim.addColorStop(.30,'#142337');rim.addColorStop(.48,'#070913');rim.addColorStop(.73,'#38204d');rim.addColorStop(1,s.edge);c.globalAlpha=alpha*.97;c.fillStyle=rim;c.fill();material(c,grain,alpha*.45);
 // Faceted obsidian lips: different material planes on opposite sides, not just colored lines.
 for(let i=1;i<pts.length;i++){const p=pts[i-1],v=pts[i];for(const sign of [-1,1]){const grad=c.createLinearGradient(p.x,p.y+sign*p.w*spread,v.x,v.y);grad.addColorStop(0,sign<0?'#49617b':'#522d77');grad.addColorStop(.48,'#101527');grad.addColorStop(1,sign<0?s.edge:s.mid);c.globalAlpha=alpha*(.6+.3*noise(i,81));c.fillStyle=grad;c.beginPath();c.moveTo(p.x,p.y+sign*p.w*spread);c.lineTo(v.x,v.y+sign*v.w*spread);c.lineTo(v.x-(v.x-p.x)*.32,v.y+sign*v.w*spread*.43);c.closePath();c.fill();}}
 // Dark inner depth with sparse stars, clipped to the opening.
 c.save();seam(c,pts,spread*.63);c.clip();c.globalAlpha=alpha;c.fillStyle='#03040b';c.fillRect(0,-s.width*3,h,s.width*6);for(let i=0;i<index*9;i++){const x=noise(i,91)*h,y=(noise(i,92)-.5)*s.width*1.7;c.globalAlpha=alpha*(.22+.62*noise(i,93));c.fillStyle=i%3?s.edge:s.hot;c.fillRect(x,y,1+noise(i,94)*1.8,1+noise(i,95));}c.restore();
 // Cyan cold lip versus magenta hot lip, with gold-white specular peaks.
 for(const sign of [-1,1]){const light=c.createLinearGradient(0,0,h,0);light.addColorStop(0,s.mid+'00');light.addColorStop(.22,sign<0?s.edge:s.mid);light.addColorStop(.48,s.hot);light.addColorStop(.75,sign<0?s.edge:'#ec91ba');light.addColorStop(1,s.hot);c.globalAlpha=alpha*.55;c.strokeStyle=sign<0?s.edge:s.mid;c.lineWidth=5+index;c.shadowColor=c.strokeStyle;c.shadowBlur=10+index*2;c.beginPath();edge(c,pts,sign,spread);c.stroke();c.shadowBlur=0;c.globalAlpha=alpha*.94;c.strokeStyle=light;c.lineWidth=1.4+index*.3;c.beginPath();edge(c,pts,sign,spread);c.stroke();}
 if(index>=4){for(let i=2;i<pts.length-1;i+=2){const p=pts[i],sign=i%4?1:-1,r=s.width*(.44+noise(i,96)),y=p.y+sign*p.w*spread;const gr=c.createLinearGradient(p.x,y,p.x+r*.5,y+sign*r);gr.addColorStop(0,s.hot);gr.addColorStop(.45,sign<0?s.edge:'#ea8bc4');gr.addColorStop(1,s.mid+'00');c.globalAlpha=alpha*.85;c.strokeStyle=gr;c.lineWidth=1.4;c.beginPath();c.moveTo(p.x,y);c.lineTo(p.x+r*.23,y+sign*r*.32);c.lineTo(p.x-r*.05,y+sign*r*.54);c.lineTo(p.x+r*.5,y+sign*r);c.stroke();}}
 c.restore();}
 function secondCut(c,a){const {index,style:s}=a.fracture;if(index<3)return;const tier=index-3,w=s.width,count=[5,8,10][tier];
 for(const b of a.bursts){const age=g.time-b.t,life=[.19,.225,.25][tier],q=age/life;if(q<0||q>=1)continue;
 const f=1-q,exp=1-(1-q)**2.5,r=Math.max(a.span/count*.85,[34,59,83][tier]),v=[67,123,176][tier]*(.24+.76*exp),radius=Math.max(r,v)*.95;
 c.save();c.translate(b.x,b.y);
 // Turbulent smoke behind the hot ejecta; dark material survives the flash.
 c.globalAlpha=f*.65;for(let j=0;j<3+tier;j++){const k=b.i*13+j,sz=radius*(.65+.5*noise(k,201)),x=(noise(k,202)-.5)*r*1.6*exp,y=(noise(k,203)-.5)*v*1.5;c.drawImage(smoke,x-sz/2,y-sz/2,sz,sz);}
 c.globalCompositeOperation='lighter';const glow=cutGlowGrad(c,s);c.globalAlpha=f**2*.95;c.save();c.scale(radius,radius);c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore();
 // Irregular vertical plasma jets with tapered gold-white cores and cyan/violet edges.
 for(let j=0;j<4+tier*2;j++){const k=b.i*19+j,sign=j%2?1:-1,dx=(noise(k,211)-.5)*r*1.45,dy=sign*v*(.55+.48*noise(k,212)),bend=(noise(k,213)-.5)*r*.7,thick=(5+tier*3)*(1-.5*q);const gr=c.createLinearGradient(0,0,dx,dy);gr.addColorStop(0,'#fffce8');gr.addColorStop(.19,'#ffcf93');gr.addColorStop(.52,j%3?s.edge:'#e4a0ef');gr.addColorStop(.86,s.mid+'99');gr.addColorStop(1,s.mid+'00');c.globalAlpha=f**1.5*.86;c.fillStyle=gr;c.beginPath();c.moveTo(-thick,0);c.quadraticCurveTo(bend-thick,dy*.62,dx,dy);c.quadraticCurveTo(bend+thick,dy*.42,thick,0);c.closePath();c.fill();}
 // Expanding curved pressure fronts, with a transparent interior and fine bright crest.
 for(let j=0;j<2+tier;j++){const delay=j*.11,qq=clamp((q-delay)/(1-delay),0,1);if(q<delay)continue;const rr=r*(.35+1.05*qq),vv=v*(.55+.35*qq);for(const sign of [-1,1]){const gr=c.createLinearGradient(0,0,0,sign*vv);gr.addColorStop(0,s.mid+'00');gr.addColorStop(.56,s.edge+'22');gr.addColorStop(.84,s.edge+'aa');gr.addColorStop(1,s.hot+'00');c.globalAlpha=(1-qq)**1.7*.72;c.fillStyle=gr;c.beginPath();c.moveTo(-rr,0);c.bezierCurveTo(-rr*.75,sign*vv,rr*.55,sign*vv*1.15,rr,0);c.bezierCurveTo(rr*.45,sign*vv*.76,-rr*.6,sign*vv*.72,-rr,0);c.fill();}}
 // Fast, narrow ejecta streaks give each station a distinct explosive impact.
 for(let j=0;j<6+tier*4;j++){const k=b.i*31+j,angle=noise(k,221)*Math.PI*2,dx=Math.cos(angle)*r,dy=Math.sin(angle)*v,dist=.18+.82*exp;const gr=c.createLinearGradient(dx*dist*.62,dy*dist*.62,dx*dist,dy*dist);gr.addColorStop(0,s.mid+'00');gr.addColorStop(.7,s.edge);gr.addColorStop(1,s.hot);c.globalAlpha=f**1.4;c.strokeStyle=gr;c.lineWidth=.8+tier*.5;c.beginPath();c.moveTo(dx*dist*.62,dy*dist*.62);c.lineTo(dx*dist,dy*dist);c.stroke();}
 c.globalCompositeOperation='source-over';const n=[5,8,11][tier];for(let j=0;j<n;j++){const k=b.i*19+j,sign=j%2?1:-1,x=(noise(k,72)-.5)*r*2.6*exp,y=sign*v*(.16+exp*(.5+noise(k,74))),size=(3+noise(k,75)*(5+tier*5))*(1-q*.35);c.save();c.translate(x,y);c.rotate(noise(k,76)*6.28+sign*q*3.6);c.globalAlpha=f**1.25;const gr=c.createLinearGradient(-size,-size,size,size);gr.addColorStop(0,s.hot);gr.addColorStop(.25,j%2?s.edge:'#d192ed');gr.addColorStop(.62,'#26324f');gr.addColorStop(1,'#080913');c.fillStyle=gr;c.strokeStyle=j%2?s.edge:'#d192ed';c.lineWidth=.7;c.beginPath();c.moveTo(0,-size*1.5);c.lineTo(size*.62,size*.38);c.lineTo(-size*.42,size);c.closePath();c.fill();c.stroke();c.restore();}c.restore();}}
 function paint(c,art){if(!effects.length)return;textures();setTail(art?.['sf-tail']);for(const a of effects){const u=clamp((g.time-a.start)/a.duration,0,1),tail=clamp(1-Math.max(0,g.time-a.start-a.duration)/(a.t.level>=80?.20:.14),0,1),debAlive=a.deb&&((a.deb.debris&&a.deb.debris.some(d=>g.time-d.t0<d.life))||(a.deb.fx&&a.deb.fx.length));if(!tail&&!debAlive)continue;const {index,style:s,nodes}=a.fracture,head=a.span*a.progress;c.save();c.translate(a.sx,a.sy-32);c.scale(a.dir,1);
 if(u<phases.dashStart){c.globalAlpha=ease(u/phases.dashStart)*.8;c.strokeStyle=s.hot;c.lineWidth=1.2;c.beginPath();c.moveTo(-13,9);c.quadraticCurveTo(-18,-22,21,-11);c.stroke();}
 if(head>1){const collapse=a.collapseAt!=null&&a.second>0,q=collapse?clamp((g.time-a.collapseAt)/s.burst,0,1):0;
 const alpha=tail*(collapse?(1-q)**2:1),firstFade=clamp(1-Math.max(0,(u-phases.dashEnd)*a.duration)/.145,0,1),secondFade=clamp(1-Math.max(0,(u-phases.returnEnd)*a.duration)/.145,0,1);
 if(index>=3){const front=1-ease((u-phases.returnStart)/(phases.returnEnd-phases.returnStart));let pts=a.ruptureNodes??cutNodes(a);if(a.cut){const edgeX=a.span*front;const remaining=pts.filter(p=>p.x<edgeX);const next=pts[remaining.length],prev=remaining.at(-1);if(next&&prev&&next.x>prev.x){const k=clamp((edgeX-prev.x)/(next.x-prev.x),0,1);remaining.push({x:edgeX,y:mix(prev.y,next.y,k),w:0});}pts=remaining;}if(front>0)fracture(c,a,pts,tail,.35+.65*ease(a.progress));}
 if(u<phases.returnStart){for(let j=1;j<=3;j++){const x=head-j*22;if(x<=0)continue;c.globalAlpha=alpha*(.20-j*.04);c.fillStyle=index<2?'#cad7e2':s.mid;afterimage(c,art,x,0);}}
 c.globalAlpha=1;blade(c,a,a.sweeps[0],tail*firstFade**1.6,0);if(collapse)secondCut(c,a);blade(c,a,a.sweeps[1],tail*secondFade**1.6,1);}

 // v37.9 return-slide debris: generated sprites in the live blast sim;
 // dissolve = shrink + spin-out while still moving. NO line-stroke trails —
 // motion reads through TK sprite-ghosts, material shedding (drawn behind
 // the pieces) and the textured comet tail.
 if(a.deb&&(a.deb.debris.length||a.deb.fx.length)){const B=a.deb,now=g.time,proj=(x,h)=>[(x-a.sx)*a.dir,32-h];
  TK.paintFx(c,B.fx,now,proj);
  for(const d of B.debris){const age=now-d.t0;if(age<0||age>d.life)continue;
   const lx=(d.x-a.sx)*a.dir,ly=32-d.h,dissQ=clamp((age-d.dissT)/.38,0,1),pop=clamp(age/.06,0,1),sc=(.6+.4*pop)*(1-.42*dissQ),al=.95*(1-dissQ);
   const dspd=Math.hypot(d.vx,d.vh),dI=TK.inten(dspd);
   if(dI>.02&&d.hist&&d.hist.length>1){const gspr=xSprite(art,d.variant,d.kind)||xRock(d.variant,d.kind);
    TK.ghosts(c,d,gspr,proj,dI,al,d.sz*(d.kind===5?1.05:1.14)*sc);}
   c.save();c.translate(lx,ly);c.globalAlpha=al;
   if(d.kind===5){
    if(dspd>55)TK.cometTail(c,Math.atan2(-d.vh,d.vx*a.dir),Math.min(d.sz*4.4,Math.max(d.sz*.8,dspd*.16)),d.sz*(1.05+.25*dI)*sc,dI,al,now,d.variant*3.7+d.x*.01,d.variant*9.1);
    c.rotate(d.rot);const spr=xSprite(art,d.variant,5)||xRock(d.variant,1),dw=d.sz*1.05*sc,dh=dw*spr.height/Math.max(1,spr.width);c.drawImage(spr,-dw/2,-dh/2,dw,dh);
    c.save();c.globalCompositeOperation='lighter';const hg=c.createRadialGradient(0,0,0,0,0,d.sz*.85*sc);hg.addColorStop(0,'rgba(255,255,255,.9)');hg.addColorStop(.4,'rgba(255,201,60,.45)');hg.addColorStop(1,'rgba(255,201,60,0)');c.globalAlpha=.85*al;c.fillStyle=hg;c.beginPath();c.arc(0,0,d.sz*.85*sc,0,6.2832);c.fill();c.restore();}
   else{const spr=xSprite(art,d.variant,d.kind)||xRock(d.variant,d.kind),dw=d.sz*1.14*sc,dh=dw*spr.height/Math.max(1,spr.width);c.rotate(d.rot);c.drawImage(spr,-dw/2,-dh/2,dw,dh);
    if(d.kind===3){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(.13+.06*Math.sin(now*7+d.variant*2.1))*al;const gw=dw*1.4,gh=dh*1.4;c.drawImage(spr,-gw/2,-gh/2,gw,gh);c.restore();}}
   c.restore();}}
 c.restore();for(const hit of a.impacts){const q=(g.time-hit.t)/.125;if(q<0||q>=1)continue;const r=10+index*4+(hit.collapse?10:0);c.save();c.translate(hit.x,hit.y);c.scale(a.dir,1);c.globalCompositeOperation='lighter';for(let j=0;j<4+index;j++){const angle=(noise(j,103)-.5)*2.1,len=r*(.4+noise(j,104)),d=q*r*.7;c.globalAlpha=(1-q)**2;c.strokeStyle=j%3?s.hot:s.edge;c.lineWidth=j%3?1:1.6;c.beginPath();c.moveTo(Math.cos(angle)*d,Math.sin(angle)*d);c.lineTo(Math.cos(angle)*(d+len*(1-q)),Math.sin(angle)*(d+len*(1-q)));c.stroke();}c.restore();}}}
 function cancelRecovery(){if(!active||active.age/active.duration<phases.returnEnd)return false;g.player.action=null;finish(active);return true;}
 function reset(){active=null;effects.length=0;}
 return {cast,advance,update,cancelRecovery,reset,paint,paintWeapon,weapon,get active(){return active},get effects(){return effects}};
}

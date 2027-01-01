import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import {clamp} from '../core/data.js'
import {tierOf} from '../progression/tiers.js'
import {spell} from '../progression/progression.js'
import {contact} from './skill-effects.js'
import {obstructed} from './projectiles.js'
import {BASIC_COMBO_CONFIGS,basicEvolution,comboTiming} from './kujipen-combo-config.js'
import {pushEcho} from './kujipen-echo.js'
import {hitY} from '../world/plane.js'
const PLAYER_H=64; // reference pose coordinate system
// Reuse the loaded body sprites, tint once at reference resolution and orient
// both towards the right. The live sprite itself is never modified.
const spiritCache=new WeakMap();
function spiritAsset(img,pink){
 if(!img?.width)return null;
 if(spiritCache.has(img))return spiritCache.get(img);
 if(typeof document==='undefined')return img;
 const tile=document.createElement('canvas');tile.width=pink?240:180;
 tile.height=Math.round(tile.width*img.height/img.width);
 const c=tile.getContext('2d');
 if(pink){c.translate(tile.width,0);c.scale(-1,1);}
 c.drawImage(img,0,0,tile.width,tile.height);c.setTransform(1,0,0,1,0,0);
 c.globalCompositeOperation='source-atop';c.globalAlpha=pink?.13:.48;
 c.fillStyle=pink?'#ffc3de':'#b5f1ff';c.fillRect(0,0,tile.width,tile.height);
 spiritCache.set(img,tile);return tile;
}

export function twinFang(g){
 let active=null,step=0,expires=-Infinity,readyAt=-Infinity,lungeVx=0,squashX=1,squashY=1,poseX=1,poseY=1,shake=0;
 const slashEffects=[],rushes=[],emptyEffects=Object.freeze([]);

 // Visual evolution only: 30 = shadow edge, 60 = abyssal flare,
 // 100 = void filaments, 150 = eclipse. All layers share the original ribbon.
 const FLASH_TIERS=Object.freeze([
   null,null,null,
   {edge:'#b291ff',deep:'#473280',light:'#f0deff',band:1.18,filaments:2,shards:3,glow:10,force:.45},
   {edge:'#ef637f',deep:'#76223c',light:'#ffdab8',band:1.37,filaments:3,shards:5,glow:14,force:.65},
   {edge:'#9577ff',deep:'#4439a3',light:'#dcecff',band:1.58,filaments:4,shards:7,glow:17,force:.83},
   {edge:'#f9be56',deep:'#6541ac',light:'#fff6d3',band:1.82,filaments:5,shards:9,glow:21,force:1}
 ]);
 // A single live sweep per cast. Inspired by Aniah's illustrated swing sequence:
 // a weapon-led luminous crescent builds, peaks, thins into filaments, then disappears.
 const strokes=[null,
   {from:-.24,to:-.07,thrust:true},
   {from:-1.48,to:1.35},
   {from:1.48,to:-1.76,heavy:true},
   {from:-2.04,to:1.20,cleave:true,wave:true}
 ];
 const smooth=u=>{u=clamp(u,0,1);return u*u*u*(10+u*(-15+6*u))};
 const mix=(a,b,u)=>a+(b-a)*u;
 const TIP_ANGLE=Math.atan2(-22,31.5),TIP_LENGTH=Math.hypot(31.5,22);
 const palette=inst=>['','#d9ad63','#e5a064','#b39aed','#f2b755'][inst.comboStep];
 function strokeWindow(inst){const hit=inst.impact;
   // Longer preparation within the same recovery budget, then a decisive cut.
   return inst.comboStep===3?{start:hit-.18,hit,end:hit+.23}:
     inst.comboStep===4?{start:hit-.16,hit,end:hit+.23}:{start:hit-.23,hit,end:hit+.23};}
 function strokePose(inst,i,u){const st=strokes[inst.comboStep],v=smooth(u);
   // A rising cut opens low, an overhead cleave loads behind the head.
   // Both cross the forward plane at the hit frame; the same pose drives the ribbon.
   const angle=mix(st.from,st.to,v)+(st.cleave?.42:st.heavy?.14:0)*4*v*(1-v);
   const extension=st.thrust?(u<=.5?mix(7,35,smooth(u*2)):mix(35,39,smooth((u-.5)*2))):st.cleave?12+28*Math.sin(Math.PI*v):st.heavy?12+22*Math.sin(Math.PI*v):15+13*Math.sin(Math.PI*v);
   return {x:extension*Math.cos(angle),y:-32+extension*Math.sin(angle)*.80+(st.cleave?-5:st.heavy?4:0)*Math.cos(Math.PI*v),a:angle-TIP_ANGLE,angle,index:0,cut:true};}
 function weaponPose(inst,t){const q=clamp(t/inst.duration,0,1),w=strokeWindow(inst),idle=idlePose();
   const blend=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),a:mix(a.a,b.a,u),angle:mix(a.angle,b.angle,u),index:0,cut:false});
   if(q<w.start)return blend(idle,strokePose(inst,0,0),smooth(q/w.start));
   if(q<=w.end){const u=q<=w.hit?.5*(q-w.start)/(w.hit-w.start):.5+.5*(q-w.hit)/(w.end-w.hit);return strokePose(inst,0,u);}
   return blend(strokePose(inst,0,1),idle,smooth((q-w.end)/(1-w.end)));
 }
 function idlePose(){return {x:19,y:-30,a:-.35,angle:-.35+TIP_ANGLE};}
 function worldBlade(inst,w,x,y,sx=squashX,sy=squashY){const root={x:x+inst.dir*sx*w.x,y:y+sy*w.y};
   const tip={x:root.x+inst.dir*sx*TIP_LENGTH*Math.cos(w.angle),y:root.y+sy*TIP_LENGTH*Math.sin(w.angle)};
   return {root,tip,angle:Math.atan2(tip.y-root.y,tip.x-root.x)};}
 function sampleSwing(inst){
   const w=strokeWindow(inst),q=(g.time-inst.start)/inst.duration;
   if(q<w.start)return;
   const st=strokes[inst.comboStep],p=g.player,phase=clamp(q,w.start,w.end);
   // Samples are generated in simulation time, not in render(), so slow playback is consistent.
   let f=inst.ribbon;
   if(!f){f=inst.ribbon={kind:st.thrust?'thrust':st.wave?'wave':'sweep',points:[],color:palette(inst),tier:inst.tier,dir:inst.dir,range:inst.range,step:inst.comboStep,impactFX:inst.impactFX,start:inst.start+inst.duration*w.start,end:inst.start+inst.duration*w.end,fade:st.thrust?.108:st.wave?.145:.125,life:1,maxLife:((w.end-w.start)*inst.duration+(st.wave?.145:.125))*1000,prev:null};slashEffects.push(f);}
   const prev=f.prev||{q:w.start,x:p.x,y:p.y,sx:squashX,sy:squashY};
   if(phase<=prev.q+1e-8&&f.points.length)return;
   const count=Math.max(1,Math.min(12,Math.ceil((phase-prev.q)*inst.duration*1000/2.5)));
   for(let j=1;j<=count;j++){
     const k=j/count,t=mix(prev.q,phase,k),pose=weaponPose(inst,t*inst.duration),x=mix(prev.x,p.x,k),y=mix(prev.y,p.y,k),b=worldBlade(inst,pose,x,y,mix(prev.sx,squashX,k),mix(prev.sy,squashY,k));
     const dx=Math.cos(b.angle),dy=Math.sin(b.angle),rx=Math.max(40,inst.range-Math.abs(b.root.x-x)),vertical=inst.evolution.height*.98*(st.cleave?1.20:st.heavy?1.13:1),ry=dy>0?Math.min(vertical,Math.max(38,y-b.root.y+24)):vertical;
     // Elliptical reach produces a continuous crescent rather than a clipped polygon.
     const reach=st.thrust?Math.max(TIP_LENGTH+14,rx):1/Math.hypot(dx/rx,dy/ry);
     // Reach peaks at the actual hit frame, not after the weapon has finished.
     const distance=st.thrust?mix(TIP_LENGTH,reach,smooth(clamp((t-w.start)/(w.hit-w.start),0,1))):Math.max(TIP_LENGTH,reach);
     const v={x:b.root.x,y:b.root.y,tx:b.tip.x,ty:b.tip.y,ox:b.root.x+dx*distance,oy:b.root.y+dy*distance,floor:y,t:inst.start+t*inst.duration,u:(t-w.start)/(w.end-w.start)};
     f.points.push(v);
   }
   f.prev={q:phase,x:p.x,y:p.y,sx:squashX,sy:squashY};if(f.points.length>96)f.points.splice(0,f.points.length-96);
 }
 function executeSkillHitEvent(inst){const st=strokes[inst.comboStep];
   // v41.04 (audit Item 3): at tier I (Lv1-9) the lunge is damped to 5% —
   // full-strength lunges walked Kujipen through and past a stationary
   // target within seconds, collapsing his Lv1 boss kill time (~19x the
   // next-slowest class). Tier II+ lunges are unchanged.
   lungeVx=inst.dir*[0,122,135,194,238][inst.comboStep]*(inst.tier===0?.05:1);
   poseX=st.cleave?1.14:st.heavy?1.07:st.thrust?1.06:1.04;
   poseY=st.cleave?.91:st.heavy?1.05:st.thrust?.95:.97;
   landHits(inst);
 }
 function basicTargets(inst){const p=g.player,range=inst.range;
   return g.enemies.filter(m=>m.hp>0&&!m.reserved&&(m.x-p.x)*inst.dir>= -g.hero.width/2&&Math.abs((hitY(g,m)-m.w*.46)-(p.y-PLAYER_H/2))<=inst.evolution.height+m.w*.20&&Math.abs(m.x-p.x)<=range+m.w/2&&!obstructed(g.map,p.x,p.y-32,m.x-p.x,m.y-m.w*.46-(p.y-32))).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,inst.evolution.targets);
 }
 function landHits(inst){const p=g.player,lines=inst.lines,candidates=basicTargets(inst);
   for(const m of candidates){inst.targets.add(m.id);
     const fx={id:2,rank:inst.base.rank,tier:inst.tier,basic:true,dir:inst.dir,x:p.x,y:p.y-40,lines,combo:inst.comboStep-1};
     // One physical impact; multiple independently rolled damage numbers at that instant.
     contact(g,fx,m,0);const flash=g.flashes.at(-1);flash.duration=0;
     // Cap accent bursts independently of the actual number of damage lines/targets.
     if(inst.impactFX&&inst.impactFX.length<3)inst.impactFX.push({x:m.x,y:m.y-m.w*.56,t:g.time,dir:inst.dir});
     pushEcho(g,m.x,m.y-m.w*.56,inst.dir);
     for(let line=0;line<lines;line++)g.strike(m,inst.base.power*BASIC_COMBO_CONFIGS[inst.comboStep].linePower,0,inst.scale,false,inst.stats,inst.damageCast);
   }
   if(candidates.length)shake=Math.max(shake,[2,2.6,4.8,7.2][inst.comboStep-1]);
   if(inst.tier>=5&&inst.comboStep===3)launchAhPenRush(inst,candidates);
   if(inst.smash){aimAhPenSmash(inst,inst.smash,candidates);inst.smash.landed=true;}
   if(inst.tier===6&&inst.comboStep>=3)launchPenAh(inst,candidates);

 }
 function launchAhPenRush(inst,targets){
   const p=g.player,dir=inst.dir,high=inst.tier===6,step=inst.comboStep;
   const far=targets.reduce((best,m)=>!best||(m.x-best.x)*dir>0?m:best,null);
   const x=p.x+dir*34,y=p.y-PLAYER_H*.52;
   const distance=Math.max(145,Math.min(inst.range+65,far?(far.x-x)*dir+42:inst.range*.78));
   const remaining=Math.max(.15,inst.start+inst.recovery-g.time),travel=Math.min((high?.24:.21)+.018*(step-1),remaining*.74),fade=Math.min(high?.105:.09,remaining-travel);
   rushes.push({kind:'rush',x,y,endX:clamp(x+dir*distance,18,g.zone.length-18),endY:far?far.y-far.w*.54:y,dir,start:g.time,travel,fade,width:(high?102:82)+step*8});
   if(rushes.length>3)rushes.shift();
 }
 function launchPenAh(inst,targets){
   // Lv150+ only. One visual spirit per cast, independent of the number of hit targets.
   const p=g.player,dir=inst.dir,rise=inst.comboStep===3;
   const far=targets.reduce((best,m)=>!best||(m.x-best.x)*dir>0?m:best,null);
   const x=clamp(p.x+dir*(rise?-44:24),18,g.zone.length-18);
   const distance=Math.max(rise?185:220,Math.min(inst.range+75,far?(far.x-x)*dir+55:inst.range*.90));
   const endX=clamp(x+dir*distance,18,g.zone.length-18);
   const targetY=far?far.y:p.y;
   // Rising cut starts low and behind, then travels up and forward. The cleave
   // releases its second, horizontal cutting wake after the original impact.
   const y=rise?p.y-26:p.y-52;
   const endY=rise?Math.min(y-88,targetY-112):y;
   const remaining=Math.max(.20,inst.start+inst.recovery-g.time);
   const delay=rise?0:.032,travel=Math.min(rise?.24:.25,Math.max(.16,(remaining-delay)*.80));
   rushes.push({kind:rise?'penRise':'penRush',x,y,endX,endY,dir,start:g.time+delay,travel,fade:rise?.115:.13,width:rise?134:220});
   if(rushes.length>4)rushes.shift();
 }
 function aimAhPenSmash(inst,r,targets){
   const p=g.player,dir=inst.dir;
   // Aim at the center of the struck group, or at the forward attack area on a miss.
   const x=targets.length?targets.reduce((n,m)=>n+m.x,0)/targets.length:p.x+dir*inst.range*.70;
   r.endX=clamp(x,r.width*.38,g.zone.length-r.width*.38);
   const ground=targets.length?targets.reduce((n,m)=>n+m.y,0)/targets.length:p.y;
   r.endY=ground-r.width*.29;
 }
 function launchAhPenSmash(inst){
   const p=g.player,dir=inst.dir,high=inst.tier===6;
   // Upper forward quadrant (left when facing left). The spirit appears during
   // the wind-up, then accelerates down the cleave arc and arrives on its hit frame.
   const r={kind:'smash',x:clamp(p.x+dir*inst.range*.19,42,g.zone.length-42),y:p.y-Math.max(170,inst.evolution.height*1.50),dir,start:inst.start,travel:inst.duration*inst.impact,fade:high?.145:.125,width:high?230:184,initialWidth:high?86:70,landed:false};
   aimAhPenSmash(inst,r,basicTargets(inst));inst.smash=r;rushes.push(r);
   if(rushes.length>3)rushes.shift();
 }
 function spiritPose(r,age){
   const q=clamp(age/r.travel,0,1);
   if(r.kind==='smash'){
     // Fast descending arc after a brief readable wind-up; growing sprite is
     // still the same asset, with its belly meeting the target at impact.
     const u=q*q,forward=1-(1-q)**1.65;
     return {x:mix(r.x,r.endX,forward),y:mix(r.y,r.endY,u)-Math.sin(Math.PI*q)*14,w:mix(r.initialWidth,r.width,smooth(q)),angle:Math.sin(Math.PI*q)*.48*r.dir};
   }
   if(r.kind==='penRise'||r.kind==='penRush'){
     const rise=r.kind==='penRise',v=1-(1-q)**1.45;
     return {x:mix(r.x,r.endX,v),y:mix(r.y,r.endY,rise?smooth(q):v),w:r.width*(.78+.22*smooth(q)),angle:rise?-.20*r.dir*Math.sin(Math.PI*q):0};
   }
   const v=1-Math.pow(1-q,1.35);
   return {x:mix(r.x,r.endX,v),y:mix(r.y,r.endY,v)-Math.sin(Math.PI*q)*12,w:r.width,angle:0};
 }
 function drawPenAh(c,r,age,penAhSpirit){
   if(!penAhSpirit?.width)return;
   const rise=r.kind==='penRise',aspect=penAhSpirit.height/penAhSpirit.width;
   const sample=t=>spiritPose(r,t),pos=sample(age),fade=1-clamp((age-r.travel)/r.fade,0,1),a=fade*clamp(age/.028,0,1);
   const tail=sample(age-.105),dx=(pos.x-r.x)*r.dir;
   c.save();c.lineCap='round';c.lineJoin='round';
   if(!rise&&dx>2){
     // The second slash is a horizontal, tapered pink-white crescent/wake.
     // Its leading edge travels with Pen Ah, rather than firing a separate hit.
     const len=dx+pos.w*.37,band=(15+11*clamp(age/r.travel,0,1))*fade;
     c.save();c.translate(r.x,r.y+4);c.scale(r.dir,1);c.globalCompositeOperation='lighter';
     const grad=c.createLinearGradient(0,0,len,0);grad.addColorStop(0,'#ff86bf00');grad.addColorStop(.36,'#d9579690');grad.addColorStop(.75,'#ffa6d7d9');grad.addColorStop(1,'#fff0f7');
     c.fillStyle=grad;c.shadowColor='#ff83bf';c.shadowBlur=15;c.globalAlpha=a*.80;
     c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.27,-band*.8,len*.72,-band*1.25,len,0);c.bezierCurveTo(len*.75,-band*.32,len*.30,-band*.09,0,0);c.closePath();c.fill();c.shadowBlur=0;
     for(let i=0;i<3;i++){c.strokeStyle=grad;c.globalAlpha=a*(.93-i*.20);c.lineWidth=i===0?3:1.25;c.beginPath();c.moveTo(len*.07*i,band*.21*i);c.bezierCurveTo(len*.32,-band*(.80-i*.25),len*.73,-band*(.95-i*.27),len,0);c.stroke();}
     c.restore();
   }
   const grad=c.createLinearGradient(tail.x,tail.y,pos.x+.001,pos.y+.001);grad.addColorStop(0,'#f36db400');grad.addColorStop(.55,'#ff8ec780');grad.addColorStop(1,'#ffe3f3dc');
   c.strokeStyle=grad;c.globalAlpha=a*.75;c.lineWidth=rise?3:4;
   for(const offset of [-.20,.18]){c.beginPath();for(let i=0;i<=8;i++){const v=sample(Math.max(0,age-.10)+Math.min(age,.10)*i/8);const x=v.x,y=v.y+offset*v.w*aspect;if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();}
   for(const lag of [.10,.05,0]){if(age<lag)continue;const v=sample(age-lag),w=v.w,h=w*aspect;c.save();c.translate(v.x,v.y);c.rotate(v.angle);c.scale(r.dir,1);c.globalAlpha=a*(lag===0?.96:lag>.06?.13:.28);if(!lag){c.shadowColor='#ff94c8';c.shadowBlur=rise?17:23;}c.drawImage(penAhSpirit,-w/2,-h/2,w,h);c.restore();}
   c.restore();
 }
 function drawRushes(c,art){
   if(!rushes.length)return;
   const ahPenSpirit=spiritAsset(art.p0,false),penAhSpirit=spiritAsset(art.p1,true);
   if(!ahPenSpirit?.width)return;
   const aspect=ahPenSpirit.height/ahPenSpirit.width;
   for(const r of rushes){const age=g.time-r.start;if(age<0||age>=r.travel+r.fade)continue;
     if(r.kind==='penRise'||r.kind==='penRush'){drawPenAh(c,r,age,penAhSpirit);continue;}
     const smash=r.kind==='smash',sample=t=>spiritPose(r,t);
     const fade=1-clamp((age-r.travel)/r.fade,0,1),birth=clamp(age/.035,0,1),a=fade*birth;
     const pos=sample(age),h=pos.w*aspect;
     c.save();c.lineCap='round';
     const tail=sample(age-(smash?.070:.095)),grad=c.createLinearGradient(tail.x,tail.y,pos.x+.001,pos.y+.001);
     grad.addColorStop(0,'#369cff00');grad.addColorStop(.55,'#579fff72');grad.addColorStop(1,'#c3edffb0');
     if(smash){
       // A curved wake follows the descending spirit, not an extra attack.
       for(const offset of [-.24,.19]){c.globalAlpha=a*.65;c.strokeStyle=grad;c.lineWidth=3.5;c.beginPath();for(let i=0;i<=8;i++){const v=sample(Math.max(0,age-.09)+Math.min(age,.09)*i/8);const x=v.x+offset*v.w,y=v.y;if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();}
     }else for(const offset of [-h*.24,h*.19]){c.globalAlpha=a*.8;c.strokeStyle=grad;c.lineWidth=3;c.beginPath();c.moveTo(tail.x,tail.y+offset);c.lineTo(pos.x,pos.y+offset);c.stroke();}
     for(const lag of (smash?[.068,.034,0]:[.10,.052,0])){if(age<lag)continue;const v=sample(age-lag),w=v.w,h=w*aspect;c.save();c.translate(v.x,v.y);c.rotate(v.angle);c.scale(r.dir,1);c.globalAlpha=a*(lag===0?.94:lag>.06?.15:.32);if(lag===0){c.shadowColor='#79cfff';c.shadowBlur=smash?21:15;}c.drawImage(ahPenSpirit,-w/2,-h/2,w,h);c.restore();}
     c.restore();
   }
 }
 function cast(){
   const p=g.player;
   if(g.s.id!==2||g.status!=='play'||p.attack>1e-8||p.action||p.motion||g.time+1e-8<readyAt)return false;
   const base=spell(g.s,6),tier=tierOf(g.s.level)-1;
   const evolution=basicEvolution(g.s.level);
   step=g.time<=expires?step%evolution.steps+1:1;
   const cfg=BASIC_COMBO_CONFIGS[step];
   // Complete anticipation, strokes and return before a short breathing gap.
   // Haste still speeds the motion, but cannot eliminate the pause or make strokes unreadable.
   const {duration,recovery}=comboTiming(step,base.recovery);
   const range=evolution.range*cfg.reach;
   const inst={comboStep:step,dir:p.dir,tier,evolution,range,base,stats:g.attackStats,scale:g.multiplier,start:g.time,duration,recovery,lines:cfg.lines,impact:cfg.impact,damageCast:g.beginDamageCast(),targets:new Set(),impactFX:tier>=3||step>=3?[]:null};
   active=inst;readyAt=g.time+recovery;expires=readyAt+COMBO_RESET_SECONDS;
   p.attack=recovery;p.cast=duration;g.s.attackCD=p.attack;g.started=true;g.combos[2]++;g.emit('save');if(g.combos[2]%3===0)g.lesson('combo');
   poseX=step===4?.94:step===3?1.05:.98;poseY=step===4?1.07:step===3?.94:1.02;
   if(tier>=5&&step===4)launchAhPenSmash(inst);
   g.events.push({at:g.time+duration*cfg.impact,fn:()=>{
     if(active!==inst||g.s.id!==2||p.action||p.motion)return;
     inst.landed=true;executeSkillHitEvent(inst);
   }});
   g.showCast?.(6,step,evolution.steps); g.emit('attack');return true;
 }
 function update(dt){
   const p=g.player,ms=dt*1000;
   // Do not drag the character during the original blink, dash or other skill lock.
   if(lungeVx&&g.s.id===2&&!p.action&&!p.motion&&!obstructed(g.map,p.x,p.y-32,lungeVx*dt,0)){p.x=clamp(p.x+lungeVx*dt,36,g.zone.length-52);}else lungeVx=0;
   lungeVx*=Math.pow(.76,ms/16.67);if(Math.abs(lungeVx)<1)lungeVx=0;
   const follow=1-Math.exp(-dt*28),settle=1-Math.exp(-dt*13);
   squashX+=(poseX-squashX)*follow;squashY+=(poseY-squashY)*follow;
   poseX+=(1-poseX)*settle;poseY+=(1-poseY)*settle;
   shake*=Math.pow(.84,ms/16.67);
   if(active&&g.s.id===2&&!p.action&&!p.motion){
     if(active.smash&&!active.smash.landed)aimAhPenSmash(active,active.smash,basicTargets(active));
     sampleSwing(active);
   }
   if(active&&(g.time-active.start>=active.duration||g.s.id!==2||p.action||p.motion)){if(active.ribbon&&(p.action||p.motion))active.ribbon.end=Math.min(active.ribbon.end,g.time);if(active.smash&&!active.smash.landed){const i=rushes.indexOf(active.smash);if(i>=0)rushes.splice(i,1);}active=null;poseX=poseY=1;}
   for(let i=slashEffects.length-1;i>=0;i--){const f=slashEffects[i];f.life=Math.max(0,(f.end+f.fade-g.time)*1000);if(f.life<=0)slashEffects.splice(i,1);}
   for(let i=rushes.length-1;i>=0;i--)if(g.time>=rushes[i].start+rushes[i].travel+rushes[i].fade)rushes.splice(i,1);
   // Only one main ribbon is generated per cast; retain a defensive bound.
   if(slashEffects.length>64)slashEffects.splice(0,slashEffects.length-64);
 }
 function paintPose(c,height=PLAYER_H){const p=g.player;if(g.s.id!==2||(!active&&g.time>=readyAt)||p.action||p.motion)return false;c.translate(0,height/2);c.scale(squashX,squashY);c.translate(0,-height/2);return true;}
 function paintWeapon(c,art){const p=g.player;if(g.s.id!==2||g.time>expires||p.action||p.motion||(!active&&(g.time>expires||p.cast>0||p.attack>0&&g.time>=readyAt)))return;c.save();if(!active)c.globalAlpha=clamp((expires-g.time)/.12,0,1);c.translate(p.x,p.y);c.scale((active?.dir??p.dir)*squashX,squashY);const w=active?weaponPose(active,g.time-active.start):idlePose();c.translate(w.x,w.y);c.rotate(w.a);if(active&&w.cut){c.shadowColor=palette(active);c.shadowBlur=7+active.tier*.45;}// Original v32.4.4 banana artwork, already in the embedded cast atlas.
   // Register the fruit's dark end (12,157) and stem (187,26) to the same grip/tip used by worldBlade.
   if(art.cast){const bx=12,by=157,dx=187-bx,dy=26-by,scale=TIP_LENGTH/Math.hypot(dx,dy);c.rotate(TIP_ANGLE-Math.atan2(dy,dx));c.scale(scale,scale);c.drawImage(art.cast,224,0,224,224,-bx,-by,224,224);}
   else{const grad=c.createLinearGradient(0,4,30,-22);grad.addColorStop(0,'#c89b2b');grad.addColorStop(.58,'#e1b743');grad.addColorStop(1,'#f2dd9c');c.fillStyle=grad;c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(18,2,31.5,-22);c.quadraticCurveTo(21,-7,1,-2);c.closePath();c.fill();}c.restore();}
 // Secondary accents are procedural and derived from the main sampled ribbon.
 // The deterministic hash keeps their shape stable across playback and frame rates.
 const fxHash=(i,k)=>{const n=Math.sin(i*127.1+k*311.7)*43758.5453;return n-Math.floor(n);};
 function drawImpactAccents(c,f,style,now){
   if(!f.impactFX)return;
   const heavy=f.step>=3,finisher=f.step===4,tierShock=Math.max(0,f.tier-3);
   for(const hit of f.impactFX){const q=clamp((now-hit.t)/(finisher?.125:heavy?.115:.105),0,1),fade=1-q;if(fade<=0)continue;
     c.save();c.globalCompositeOperation='lighter';c.translate(hit.x,hit.y);c.scale(hit.dir,1);
     const r=(9+style.force*8)*(finisher?1.65:heavy?1.28:1),hot=(1-q)**2;
     const g=c.createRadialGradient(0,0,0,0,0,r*2.3);g.addColorStop(0,style.light+'ee');g.addColorStop(.22,style.edge+'99');g.addColorStop(1,style.edge+'00');
     c.globalAlpha=hot*.72;c.fillStyle=g;c.fillRect(-r*2.3,-r*2.3,r*4.6,r*4.6);
     for(let i=0;i<Math.min(finisher?7:5,style.shards);i++){const a=(heavy?(finisher?.20:-.65):0)-.9+1.8*fxHash(i,5),d=(4+q*(22+20*style.force))*(.7+.3*fxHash(i,7))*(finisher?1.5:heavy?1.2:1);const x=Math.cos(a)*d,y=Math.sin(a)*d;const len=(5+style.force*7)*fade*(finisher?1.5:1);
       c.globalAlpha=hot*(.55+.35*fxHash(i,8));c.strokeStyle=i%2?style.edge:style.light;c.lineWidth=1+style.force*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);c.stroke();}
     // From Lv60 onward, each hit gains a compact shockwave. Higher tiers and later combo steps intensify it.
     if(tierShock>=1){
       const comboScale=[0,0.82,1.00,1.28,1.62][f.step]||1, tierScale=1+.26*(tierShock-1), pulse=(1-q), shock=comboScale*tierScale;
       const rw=(12+r*1.35)*(1+.55*(1-pulse))*shock, rh=(3.4+r*.16)*(1+.18*(1-pulse))*(.92+.1*shock);
       const glow=c.createRadialGradient(0,0,0,0,0,rw*1.4);glow.addColorStop(0,style.light+'00');glow.addColorStop(.48,style.edge+'4a');glow.addColorStop(1,style.edge+'00');
       c.globalAlpha=(.18+.11*tierShock)*(pulse**1.8);c.fillStyle=glow;c.beginPath();c.ellipse(0,3,rw*1.12,rh*2.9,0,0,Math.PI*2);c.fill();
       c.globalAlpha=(.28+.08*tierShock)*(pulse**1.15);c.strokeStyle=style.light;c.lineWidth=.9+.45*tierShock+.18*(f.step-1);c.beginPath();c.ellipse(0,3,rw,rh,0,Math.PI*.07,Math.PI*.93);c.stroke();
       c.globalAlpha=(.18+.06*tierShock)*(pulse**1.35);c.strokeStyle=style.edge;c.lineWidth=2.2+.8*tierShock+.26*(f.step-1);c.beginPath();c.ellipse(0,3,rw*.78,rh*.72,0,Math.PI*.12,Math.PI*.88);c.stroke();
       if(f.step>=3){
         const spikeLen=(8+r*.9)*(1+.22*tierShock+.16*(f.step-3))*pulse;
         for(let k=0;k<(f.step===4?3:2);k++){
           const spread=(k-(f.step===4?1:.5))*(f.step===4?.36:.22), ang=-.08+spread;
           c.globalAlpha=(.16+.06*tierShock)*(pulse**1.4);
           c.strokeStyle=k%2?style.edge:style.light; c.lineWidth=1.1+.35*tierShock;
           c.beginPath(); c.moveTo(0,1); c.lineTo(Math.cos(ang)*spikeLen,Math.sin(ang)*spikeLen+1); c.stroke();
         }
       }
     }
     c.restore();
   }
 }
 function drawStabAccents(c,f,style,length,width,progress,fade){
   // The aura extends sideways, not ahead of the original piercing tip.
   const span=width*style.band,alpha=fade**2.2*progress;
   c.save();c.globalAlpha=alpha*.62;
   const aura=c.createLinearGradient(0,0,length,0);aura.addColorStop(0,style.deep+'00');aura.addColorStop(.32,style.deep+'bd');aura.addColorStop(.70,style.edge+'b8');aura.addColorStop(1,style.light+'c0');
   c.fillStyle=aura;c.shadowColor=style.edge;c.shadowBlur=style.glow;
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(length*.19,-span*.24,length*.27,-span*1.18,length*.44,-span*.88);c.quadraticCurveTo(length*.71,-span*.55,length,0);c.quadraticCurveTo(length*.57,span*.82,length*.33,span*.96);c.quadraticCurveTo(length*.21,span*.23,0,0);c.closePath();c.fill();c.shadowBlur=0;
   for(let j=0;j<style.filaments;j++){const sign=j%2?1:-1,offset=(.70+Math.floor(j/2)*.23)*span*sign;
     c.globalAlpha=fade**1.5*(.68-j*.055)*progress;c.strokeStyle=j%2?style.light:style.edge;c.lineWidth=j===0?2:1;
     c.beginPath();c.moveTo(length*(.06+j*.035),offset*.12);c.bezierCurveTo(length*.30,offset*.98,length*.60,offset*.63,length*(.92-j*.025),offset*.08);c.stroke();}
   c.restore();
 }
 function drawSweepAccents(c,f,style,pts,point,trace,band,fade,after){
   const head=pts.at(-1),tail=pts[0],progress=smooth(clamp(head.u*2,0,1)),alpha=fade**2.3*progress;
   c.save();c.globalCompositeOperation='lighter';
   const g=c.createLinearGradient(tail.ox,tail.oy,head.ox+.001,head.oy+.001);g.addColorStop(0,style.deep+'00');g.addColorStop(.25,style.deep+'88');g.addColorStop(.66,style.edge+'c5');g.addColorStop(1,style.light+'ef');
   c.fillStyle=g;c.globalAlpha=alpha*.65;c.shadowColor=style.edge;c.shadowBlur=style.glow;
   // A broad soft under-ribbon, not an additional independent slash.
   c.beginPath();trace(-.30);for(let j=pts.length-1;j>=0;j--){const v=point(pts[j],style.band);c.lineTo(v.x,v.y);}c.closePath();c.fill();c.shadowBlur=0;
   for(let j=0;j<style.filaments;j++){const start=Math.min(pts.length-2,Math.floor(pts.length*(.055*j+.05)));const end=Math.max(start+2,pts.length-Math.floor(j*1.3+after/f.fade*3));const path=pts.slice(start,end);if(path.length<2)continue;
     c.beginPath();trace(-.16-j*.16,path);c.strokeStyle=j%2?style.light:g;c.globalAlpha=fade**1.55*progress*(.70-j*.065);c.lineWidth=j===0?2.4:1.05;c.stroke();}
   c.restore();
 }
 function drawRibbonShards(c,f,style,pts,fade,after){
   if(pts.length<3)return;const head=pts.at(-1),progress=clamp(head.u,0,1);if(progress<.32)return;
   c.save();c.globalCompositeOperation='lighter';
   // Short, tapered fragments peel from the blade's outer edge. No autonomous projectiles.
   for(let i=0;i<style.shards;i++){const ratio=.24+.68*fxHash(i,2);const j=Math.min(pts.length-2,Math.floor(ratio*(pts.length-1)));const v=pts[j],n=pts[j+1];
     const dx=n.ox-v.ox,dy=n.oy-v.oy,len=Math.hypot(dx,dy);if(len<.01)continue;
     const rx=v.ox-v.x,ry=v.oy-v.y,r=Math.hypot(rx,ry)||1;const drift=(4+after*95)*(.65+fxHash(i,3));
     const x=v.ox+rx/r*drift,y=v.oy+ry/r*drift,sz=(5+fxHash(i,4)*10)*(.65+style.force*.6)*fade;
     c.globalAlpha=fade**2*progress*(.46+.35*fxHash(i,6));c.fillStyle=i%3?style.edge:style.light;c.beginPath();c.moveTo(x+dx/len*sz,y+dy/len*sz);c.lineTo(x-dx/len*sz*.4-rx/r*1.8,y-dy/len*sz*.4-ry/r*1.8);c.lineTo(x-dx/len*sz*.7,y-dy/len*sz*.7);c.closePath();c.fill();}
   c.restore();
 }
 // Soft light ribbon and fine filaments share one sampled trajectory. No sprite assets.
 // Thrusts use a compact piercing wedge so the first combo reads as a stab, not a gunshot.
 function drawEffects(c){
   const now=g.time;
   for(const f of slashEffects){if(!f.points.length)continue;
     const after=Math.max(0,now-f.end),fade=clamp(1-after/f.fade,0,1);if(fade<=0)continue;
     const pts=f.points,head=pts.at(-1),tail=pts[0],style=FLASH_TIERS[f.tier];
     if(style||f.step>=3)drawImpactAccents(c,f,style||(f.step===4?{edge:'#eab56d',light:'#fff2d0',force:.64,shards:5}:{edge:'#ad8bff',light:'#e5d9ff',force:.35,shards:3}),now);
     const intensity=(.82+.18*Math.sin(Math.PI*clamp(head.u,0,1)));
     c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
     if(f.kind==='wave')c.translate(f.dir*f.range*.23*smooth(after/f.fade),0);
     if(f.kind==='thrust'){
       // One large, weapon-anchored piercing silhouette: sharp tapered shoulders,
       // warm white core and trailing filaments. No muzzle flash or flying projectile.
       const v=head,dx=v.ox-v.x,dy=v.oy-v.y,len=Math.hypot(dx,dy);
       if(len>1){const ux=dx/len,uy=dy/len,progress=smooth(clamp(v.u*2,0,1));
         const width=(11+f.tier*2.4)*(.35+.65*progress)*Math.pow(fade,.65);
         const length=Math.max(12,len*(.78+.22*fade));
         c.translate(v.x,v.y);c.rotate(Math.atan2(uy,ux));
         if(style)drawStabAccents(c,f,style,length,width,progress,fade);
         const body=c.createLinearGradient(0,0,length,0);
         body.addColorStop(0,'#df9d5000');body.addColorStop(.18,'#d9ad6340');body.addColorStop(.42,'#ecbd79ba');body.addColorStop(.72,'#ffe7b9');body.addColorStop(1,'#fff8e4');
         // The two shoulders bend back into one forward tip; the tail remains attached to the grip.
         c.globalAlpha=fade**2.4*intensity;c.shadowColor='#edaf63';c.shadowBlur=10+f.tier*.6;c.fillStyle=body;
         c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.32,-width*.24,length*.43,-width*.72);
         c.lineTo(length*.29,-width*1.04);c.quadraticCurveTo(length*.61,-width*.80,length*.77,-width*.26);
         c.lineTo(length,0);c.quadraticCurveTo(length*.75,width*.42,length*.43,width*.88);
         c.lineTo(length*.54,width*.32);c.quadraticCurveTo(length*.22,width*.30,0,0);c.closePath();c.fill();c.shadowBlur=0;
         // Narrow core and two fine, asymmetric trailing strands, all in the same silhouette.
         c.globalAlpha=fade**1.75*intensity;c.fillStyle='#fff8df';c.beginPath();c.moveTo(length*.15,0);c.quadraticCurveTo(length*.61,-width*.19,length,0);c.quadraticCurveTo(length*.57,width*.15,length*.15,0);c.fill();
         for(let j=0;j<2;j++){const sign=j?1:-1;c.strokeStyle=body;c.lineWidth=(j?1.15:1.7)*(.35+.65*fade);c.globalAlpha=fade**(1.35+j*.2)*.8;c.beginPath();c.moveTo(length*(.05+j*.09),width*sign*.25);c.quadraticCurveTo(length*.45,width*sign*(.82+j*.12),length*.94,width*sign*.07);c.stroke();}
       }
     }else if(pts.length>1){
       const heavy=f.step>=3,cleave=f.step===4;
       // One thick cutting mass, not several separately spawned arcs.
       const band=Math.min(24,8+f.range*.038)*(cleave?2.12:heavy?1.60:1);
       const point=(v,depth)=>{const dx=v.ox-v.x,dy=v.oy-v.y,r=Math.hypot(dx,dy)||1;const taper=Math.pow(Math.max(.02,Math.sin(Math.PI*clamp(v.u,0,1))),cleave?.40:heavy?.48:.6);return {x:v.ox-dx/r*depth*band*taper,y:v.oy-dy/r*depth*band*taper};};
       const trace=(depth,items=pts)=>{const a=point(items[0],depth);c.moveTo(a.x,a.y);for(let i=1;i<items.length-1;i++){const b=point(items[i],depth),n=point(items[i+1],depth);c.quadraticCurveTo(b.x,b.y,(b.x+n.x)/2,(b.y+n.y)/2);}const z=point(items.at(-1),depth);c.lineTo(z.x,z.y);};
       const grad=c.createLinearGradient(tail.ox,tail.oy,head.ox+(.001),head.oy+(.001));
       grad.addColorStop(0,f.color+'00');grad.addColorStop(.22,f.color+'44');grad.addColorStop(.53,f.color+'ba');grad.addColorStop(.80,cleave?'#ffd58b':heavy?'#d5bcff':'#ffe1a0');grad.addColorStop(1,heavy&&!cleave?'#f2e9ff':'#fff7d9');
       if(style)drawSweepAccents(c,f,style,pts,point,trace,band,fade,after);
       // One soft tapered crescent. Its broad glow dies before the inner filaments.
       c.beginPath();trace(0);const rev=pts.slice().reverse();const first=point(rev[0],1);c.lineTo(first.x,first.y);for(let i=1;i<rev.length;i++){const v=point(rev[i],1);c.lineTo(v.x,v.y);}c.closePath();c.fillStyle=grad;c.globalAlpha=fade**3*intensity*(cleave?.94:heavy?.84:.62);c.shadowColor=f.color;c.shadowBlur=12+f.tier+(cleave?7:heavy?4:0);c.fill();c.shadowBlur=0;
       // Fine parallel streaks, brightest at the moving cutting edge and tapered behind it.
       const strands=3+Math.floor(f.tier/3)+(cleave?1:0);
       for(let j=0;j<strands;j++){const depth=.06+j*.88/Math.max(1,strands-1);const begin=Math.min(pts.length-2,Math.floor(j*pts.length*.035+after/f.fade*j*1.4));const end=Math.max(begin+2,pts.length-(after>0?Math.floor(j*after/f.fade*1.3):0));const items=pts.slice(begin,end);if(items.length<2)continue;
         c.beginPath();trace(depth,items);c.strokeStyle=grad;c.globalAlpha=fade**(1.45+j*.11)*intensity*(j===0?.96:.55);c.lineWidth=Math.max(.45,(j===0?(cleave?4.4:heavy?3.4:2.6):1.15)*(0.30+.70*fade));if(j===0&&after===0){c.shadowColor='#ffbf68';c.shadowBlur=5;}c.stroke();c.shadowBlur=0;}
       // Small coherent light at the leading edge, not a separate star or explosion.
       if(after===0){const tip=point(head,.25);const halo=c.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,10+f.tier);halo.addColorStop(0,'#fff5ceaa');halo.addColorStop(.3,f.color+'66');halo.addColorStop(1,f.color+'00');c.globalAlpha=.55;c.fillStyle=halo;c.fillRect(tip.x-18,tip.y-18,36,36);}
     }c.restore();
     if(style&&f.kind!=='thrust')drawRibbonShards(c,f,style,pts,fade,after);
     // Nightfall cleave displaces a brief, low pressure wake after the cutting edge
     // crosses the target. Anchored to the sampled weapon path, no extra hitbox.
     if(f.step===4&&head.u>=.5&&pts.length>1){
       const hit=pts.reduce((best,v)=>Math.abs(v.u-.5)<Math.abs(best.u-.5)?v:best,pts[0]);
       const age=now-hit.t,q=clamp(age/.12,0,1);
       if(age>=0&&q<1){const len=f.range*(.30+.46*smooth(q)),y=hit.y+Math.min(29,Math.max(8,(hit.floor-hit.y)*.45)),x=hit.x;
         c.save();c.translate(x,y);c.scale(f.dir,1);c.globalCompositeOperation='lighter';
         const gr=c.createLinearGradient(0,0,len,0);gr.addColorStop(0,'#f2b75500');gr.addColorStop(.34,'#e6aa6559');gr.addColorStop(.82,'#fff0bdc0');gr.addColorStop(1,'#fff7d900');
         const w=(5+f.tier*.65)*(1-q);c.globalAlpha=(1-q)**2*.7;c.fillStyle=gr;
         c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-w,len,0);c.quadraticCurveTo(len*.56,w*.68,0,0);c.fill();c.restore();}
     }
   }
 }

 function interrupt(){
   if(active?.ribbon)active.ribbon.end=Math.min(active.ribbon.end,g.time);
   if(active?.smash&&!active.smash.landed){const i=rushes.indexOf(active.smash);if(i>=0)rushes.splice(i,1);}
   active=null;lungeVx=0;poseX=poseY=squashX=squashY=1;
 }
 function reset(){interrupt();step=0;expires=readyAt=-Infinity;slashEffects.length=rushes.length=0;shake=0;}
 function cancelRecovery(){if(active&&!active.landed)return false;if(active)sampleSwing(active);interrupt();readyAt=g.time;return true;}
 return {cast,update,interrupt,reset,cancelRecovery,get current(){return active?.comboStep??(g.time<=expires?step:0)},paintPose,paintWeapon,drawEffects,drawRushes,get rushes(){return rushes},get shake(){return shake},get readyAt(){return readyAt},get step(){return step},get active(){return active},get next(){return g.time<=expires?step%basicEvolution(g.s.level).steps+1:1},get lunge(){return lungeVx},get effects(){return slashEffects},get particles(){return emptyEffects},get afterimages(){return emptyEffects},get trail(){return emptyEffects},weaponPose,worldBlade,spiritPose};
}


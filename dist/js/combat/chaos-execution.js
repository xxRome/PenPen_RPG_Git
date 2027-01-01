import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import {contact} from './skill-effects.js';
import {spell,chaosSpeedFactor,chaosStageCap} from '../progression/progression.js';
import {LOCKS,VISUAL_LIFE,POWER,SPACING,chaosTier} from './kujipen-special-config.js';
import {obstructed} from './projectiles.js';
import {PLAYER_H,center} from './kujipen-special-geometry.js';
import {pushEcho} from './kujipen-echo.js';
import {hitY} from '../world/plane.js';
export function chaosExecution(g){
 const COMBO_WINDOW=COMBO_RESET_SECONDS,COOLDOWN=0,MP_COST=14;
 let step=0,chainExpires=0,lockUntil=0,cooldownUntil=0,active=null,lockedTarget=null;const effects=[];
 const clamp01=v=>Math.max(0,Math.min(1,v));
 const ease=t=>1-(1-clamp01(t))**3;
 const now=()=>g.time;
 const tier=()=>chaosTier(g.s.level);
 // v42.18: one shared validity predicate — stage 1 selection and the
 // locked-target check for stages 2-4 use the EXACT same geometry
 // (centre-height check, range + m.w/2, -hero.width/2 rear bleed).
 function targetable(m,dir,profile){
   const p=g.player,cy=p.y-PLAYER_H/2;
   return m.hp>0&&!m.reserved&&(m.x-p.x)*dir>= -g.hero.width/2&&Math.abs(m.x-p.x)<=profile.range+m.w/2&&Math.abs((hitY(g,m)-m.w*.46)-cy)<=profile.height&&!obstructed(g.map,p.x,cy,m.x-p.x,center(m)-cy);
 }
 function chooseTarget(dir,profile){
   const p=g.player;
   return g.enemies.filter(m=>targetable(m,dir,profile))
     .sort((a,b)=>Number(!!b.boss)-Number(!!a.boss)||Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]||null;
 }
 function reset(){step=0;chainExpires=0;lockUntil=0;cooldownUntil=0;lockedTarget=null;active=null;effects.length=0;g.skillCD[1]=0;}
 function update(){
   if(step&&now()>=chainExpires){lockedTarget=null;step=0;chainExpires=0;lockUntil=0;cooldownUntil=0;}
   g.skillCD[1]=Math.max(0,cooldownUntil-now());
   for(let i=effects.length-1;i>=0;i--)if(now()-effects[i].start>=effects[i].life)effects.splice(i,1);
 }
 function strikeStage(stage,profile,target,dir){
   const base=spell(g.s,1),p=g.player,cy=p.y-PLAYER_H/2,lines=profile.lines[stage-1],spacing=SPACING[stage-1]*chaosSpeedFactor(g.s);
   // v36.9: no single stage may out-damage the ulti benchmark (Ulti >= stage x1.25).
   const stageTotal=base.power*POWER[stage-1]*(1+profile.index*.12),stageScale=Math.min(1,chaosStageCap(g.s.level)/Math.max(1,stageTotal));
   const amount=stageTotal*stageScale/Math.max(1,lines);
   const fx={id:2,rank:base.rank,tier:profile.index,action:1,dir,x:p.x,y:cy,lines,combo:stage};
   const impactX=target?target.x:p.x+dir*(92+profile.range*.48),impactY=target?target.y-target.w*.55:cy-8;
   const scale=g.multiplier,stats=g.attackStats,beats=[],cast=g.beginDamageCast();
   // v50.37 (xxRome Rule 3): the stage's lines land together in one hit
   // event at the first beat (beats are still recorded per line for the
   // paint layer; the spacing survives only in the visuals' timing data).
   // v52.03: the first beat is the spell's standard ST delay (.25s, read
   // from the stage's own spell row — was a hard-coded .022s).
   g.events.push({kind:'kujipenST',at:g.time+(base.comboSteps[stage-1]?.delay??.25),fn:()=>{
     for(let i=0;i<lines;i++){
       beats.push({line:i,time:g.time});
       if(g.s.id!==2||g.status!=='play')return;
       if(target&&(cast.landed.has(target)||g.enemies.includes(target)&&target.hp>0&&!target.reserved)){
         if(target.hp>0){contact(g,fx,target,i);g.flashes.pop();}
         g.strike(target,amount,0,scale,false,stats,cast);
         pushEcho(g,target.x,target.y-target.w*.55,dir);
       }
     }
   }});
   return {x:impactX,y:impactY,beats};
 }
 function cast(input={}){
   update();
   if(g.s.level<20){g.cue('Unlocks at level 20');return false;}
   if(g.status!=='play'||g.s.mp<MP_COST||now()+1e-7<cooldownUntil||now()+1e-7<lockUntil)return false;
   if(g.events.length||g.player.motion||g.player.action||g.player.attack>1e-6)return false;
   if(!g.twinFang.cancelRecovery())return false;
   const profile=tier(),p=g.player;
   const next=step&&now()<chainExpires?Math.min(4,step+1):1;
   const dir=input.left?-1:input.right?1:p.dir;
   p.dir=dir;p.attack=LOCKS[next-1]*chaosSpeedFactor(g.s);p.cast=p.attack*.22;g.s.attackCD=p.attack;g.s.mp-=MP_COST;g.started=true;g.showCast?.(1,next,LOCKS.length); g.emit('skill',1);g.emit('save');
   step=next;lockUntil=now()+LOCKS[next-1]*chaosSpeedFactor(g.s);chainExpires=next<4?lockUntil+COMBO_WINDOW:0;
   // v42.18: stages 2-4 keep the locked target only while it passes
   // chooseTarget's exact geometry; if it died or left range, retarget
   // via chooseTarget (boss priority, then nearest) instead of whiffing.
   const target=next===1?chooseTarget(dir,profile):(lockedTarget&&g.enemies.includes(lockedTarget)&&targetable(lockedTarget,dir,profile)?lockedTarget:chooseTarget(dir,profile));
   lockedTarget=target;const impact=strikeStage(next,profile,target,dir);
   effects.push({start:now(),life:VISUAL_LIFE[next-1]+profile.index*.014,stage:next,tier:profile.index,roman:profile.roman,dir,
     x:p.x,y:p.y-PLAYER_H/2,tx:impact.x,ty:impact.y,target:!!target,accent:profile.accent,edge:profile.edge,hot:profile.hot,void:profile.void});
   active=effects.at(-1);active.beats=impact.beats;active.lines=profile.lines[next-1];active.spacing=SPACING[next-1]*chaosSpeedFactor(g.s);active.duration=LOCKS[next-1]*chaosSpeedFactor(g.s);active.sx=p.x;active.sy=p.y;active.targetRef=target;
   // v52.04: void-rift afterglow — the slash visual (VISUAL_LIFE .46-.8)
   // ends before the .80s cast window closes; a lingering rift at the
   // impact point fills the rest of the window. VISUAL ONLY: no hits,
   // no damage, no lock or delivery change.
   effects.push({rift:true,start:now(),life:.8,stage:next,tier:profile.index,dir,x:impact.x,y:impact.y,accent:profile.accent,edge:profile.edge,hot:profile.hot,void:profile.void});
   if(effects.length>10)effects.shift();
   if(next===4){step=0;chainExpires=0;cooldownUntil=now()+COOLDOWN;} else cooldownUntil=0;
   g.skillCD[1]=Math.max(0,cooldownUntil-now());
   return true;
 }
 // v52.04: the lingering void rift — a dark lens with a tier-coloured
 // rim, two slowly counter-rotating shard arcs and rising motes. The
 // envelope ramps in as the strike lands (~.25s), holds, then fades to
 // nothing exactly at the .80s window edge.
 // v52.16: the lens fill is drawn in unit space (translate + scale to
 // the ellipse radii) so the radial gradient follows the ellipse rim,
 // and every gradient stop is translucent. The v52.04 stops held the
 // opaque void colour flat out to 72% of a gradient radius (h*.62)
 // LARGER than the ellipse's horizontal radius (w = h*.30), so the
 // fill never left the solid zone across the lens's width and the
 // whole rift rendered as a solid near-black oval at full alpha.
 const withAlpha=(hex,a)=>{const m=/^#([0-9a-f]{6})$/i.exec(hex||'');return m?`rgba(${parseInt(m[1].slice(0,2),16)},${parseInt(m[1].slice(2,4),16)},${parseInt(m[1].slice(4,6),16)},${a})`:hex};
 function paintRift(c,f,age){
   const env=age<.25?age/.25:age>.55?Math.max(0,1-(age-.55)/.25):1;
   if(env<=0)return;
   const h=92+f.tier*7,w=h*.30;
   c.save();c.translate(f.x,f.y);c.scale(w,h/2);c.globalAlpha=env*.55;
   const gr=c.createRadialGradient(0,0,0,0,0,1);
   gr.addColorStop(0,withAlpha(f.void,.6));gr.addColorStop(.55,withAlpha(f.void,.32));gr.addColorStop(.85,withAlpha(f.edge,.35));gr.addColorStop(1,'rgba(0,0,0,0)');
   c.fillStyle=gr;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();
   c.restore();
   c.save();
   c.strokeStyle=f.hot;c.globalAlpha=env*.4;c.lineWidth=1.6;
   c.beginPath();c.ellipse(f.x,f.y,w*.62,h*.36,0,0,Math.PI*2);c.stroke();
   c.strokeStyle=f.accent;c.globalAlpha=env*.55;c.lineWidth=2.4;
   for(const s of[-1,1]){const a0=age*1.7*s+f.stage*1.3;c.beginPath();c.ellipse(f.x,f.y,w*1.04,h*.54,0,a0,a0+1.15);c.stroke();}
   c.fillStyle=f.hot;
   for(let i=0;i<5;i++){const seed=i*2.399+f.stage,ph=(age*.55+(Math.sin(seed*7.3)*.5+.5)*.8)%1,mx=f.x+Math.sin(seed*13.7)*w*.8,my=f.y+h*.34-ph*h*.68;c.globalAlpha=env*.55*(1-ph);c.beginPath();c.arc(mx,my,1.8,0,Math.PI*2);c.fill();}
   c.restore();
 }
 // Share the textured material renderer with Entropy Rift and Everything ByeBye.
 function paint(c,art){for(const f of effects){
   const age=now()-f.start;if(age<0||age>=f.life)continue;
   if(f.rift){paintRift(c,f,age);continue;}
   const m=f.targetRef,valid=m&&g.enemies.includes(m)&&m.hp>0,tx=valid?m.x:f.tx,ty=valid?m.y-m.w*.55:f.ty;
   const superseded=effects.some(other=>other.start>f.start&&other.stage===4&&other.targetRef===f.targetRef&&other.start-f.start<1.2);
   c.save();c.globalCompositeOperation='source-over';g.areaSkills.paintST(c,f,age,tx,ty,superseded,art);c.restore();
 }}
 function paintWeapon(c,art){if(!active||!art?.cast)return;const a=active,age=now()-a.start;if(age>=a.duration||age<0||g.player.action||g.player.motion||g.twinFang.active||Math.abs(g.player.x-a.sx)>24)return;
   const u=clamp01(age/a.duration),cycles=a.stage===1?2:a.stage===2?2:a.stage===3?3:1,beat=Math.min(cycles-1,Math.floor(u*cycles)),phase=clamp01(u*cycles-beat),q=phase*phase*(3-2*phase),direction=beat%2?-1:1;
   const ang=a.stage===1?-.18+.10*Math.sin(Math.PI*phase):a.stage===4?-1.65+2.45*q:a.stage===3?(-1.8+2.65*q)+.25*Math.sin(beat*2.4):direction*(-1.03+2.06*q),reach=14+23*Math.sin(Math.PI*phase);
   c.save();c.translate(g.player.x+a.dir*(18+reach*Math.cos(ang)),g.player.y-32+reach*Math.sin(ang)*.6);c.scale(a.dir,1);c.rotate(ang-Math.atan2(-131,175));const scale=38/Math.hypot(175,131);c.scale(scale,scale);c.drawImage(art.cast,224,0,224,224,-12,-157,224,224);c.restore();}

 return {cast,update,paint,paintWeapon,reset,cancelLock(){lockUntil=0},tierName(){return 'ByeBye Void '+(tier()?.roman||'I')},get step(){return active&&now()<active.start+active.duration?active.stage:step},get chainExpires(){return chainExpires},get cooldownBase(){return COOLDOWN},get effects(){return effects},get active(){return active}}; // v52.03: cancelLock clears only this controller's lock mirror for the game-level combo cancel (chain step/expiry untouched)
}

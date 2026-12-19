import {contact} from './skill-effects.js';
import {spell} from '../progression/progression.js';
import {clamp} from '../core/data.js';
import {VOIDSTEP_TIERS,voidTier} from './kujipen-special-config.js';
import {PLAYER_H,center,safeDash,afterimage} from './kujipen-special-geometry.js';
export function voidstep(g){
 let step=0,expires=0,ready=g.time+(g.s.id===2?g.s.motionCD:0);const effects=[];
 const tier=()=>voidTier(g.s.level);
 function update(){if(step===1&&g.time>=expires){step=0;ready=expires+.5;}if(step===2&&g.time>=ready)step=0;g.s.motionCD=Math.max(0,ready-g.time);while(effects.length&&g.time-effects[0].start>.25)effects.shift();}
 function cast(input={}){update();const p=g.player,i=tier();if(i<0){g.cue('Mobility unlocks at Lv. 10');return false;}if(g.status!=='play'||p.motion||g.time<ready||g.s.mp<8)return false;
 const distance=VOIDSTEP_TIERS.findLast(t=>g.s.level>=t[0]);
 if(g.events.length||p.action&&!(p.action.type==='phantomPursuit'&&p.action.age/p.action.duration>=.89))return false;
 const dir=input.left?-1:input.right?1:p.dir,n=step===1?2:1,x=p.x,y=p.y,dest=safeDash(g,x,y,dir,distance[n]);if(Math.abs(dest-x)<1)return false;
 if(!g.twinFang.cancelRecovery())return false;
 if(p.action&&!g.phantom.cancelRecovery())return false;
 p.attack=0;p.cast=0;g.s.attackCD=0;p.pendingSkill=null;
 p.x=dest;p.dir=dir;if(p.grounded&&y!==0&&!g.map.platforms.some(a=>a.y===y&&dest>=a.x&&dest<=a.x+a.w))p.grounded=false;p.knock=0;g.s.x=dest;g.s.y=y;g.s.mp-=8;g.started=true;g.emit('blink');step=n;if(n===1)expires=g.time+2;else ready=g.time+.5;g.s.motionCD=Math.max(0,ready-g.time);
 const cy=y-PLAYER_H/2, hits=[];
 const cast=g.beginDamageCast(),base=spell(g.s,6),power=base.power*[.45,.51,.60,.675,.75,.83][i]*(n===2?1.15:1);
 for(const m of g.enemies.filter(m=>m.hp>0&&!m.reserved&&(m.x-x)*dir>=0&&(dest-m.x)*dir>=0&&Math.abs(center(m)-cy)<=[48,53,58,63,68,73][i]).sort((a,b)=>(a.x-b.x)*dir).slice(0,[4,5,6,7,8,9][i])){
   contact(g,{id:2,rank:base.rank,tier:i,basic:true,dir,x,y:cy,lines:1,combo:0},m,0);g.flashes.pop();
   g.strike(m,power,0,g.multiplier,false,g.attackStats,cast);hits.push({x:m.x,y:center(m)});
 }
 effects.push({x,y:cy,dest,dir,i,n,hits,start:g.time});if(effects.length>4)effects.shift();g.emit('save');return true;}
 function reset(){step=0;expires=0;ready=g.time+g.s.motionCD;effects.length=0;}
 // Visual-only transit: simulation still teleports and hits immediately.
 const lifeByTier=[.16,.19,.22,.235,.25,.27];
 const easeOut=t=>1-(1-clamp(t,0,1))**3;
 const rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
 function opacity(){const f=effects.at(-1);return f?clamp(.35+(g.time-f.start)/.035,.35,1):1;}
 function paint(c,art){for(const f of effects){
 const age=g.time-f.start,life=lifeByTier[f.i],q=clamp(age/life,0,1);if(q>=1)continue;
 const fade=(1-q)**1.5,len=Math.abs(f.dest-f.x),grow=easeOut((age+.009)/.035),reach=len*grow,boost=f.n===2?1.18:1,vi=Math.min(f.i,2),w=[10,15,5][vi]*boost,hot='#fff9e4',edge=['#a9d0e5','#bd8aff','#69e4e5'][vi]; // v37.3: vi clamps the paint tables to their 3 visual tiers — voidTier() runs 0..5 on the shared ladder, and i>=3 made w NaN, throwing in createLinearGradient and freezing the game on any Voidstep at Lv50+
 c.save();c.translate(f.x,f.y);c.scale(f.dir,1);
 // Swept blade surface: bright spine, shaded metal, tapered ends and fine striations.
 const envelope=t=>Math.sin(Math.PI*t)**.65;
 const center=t=>Math.sin(Math.PI*t)*(-6+3*f.i);
 const band=(scale)=>{c.beginPath();for(let j=0;j<=32;j++){const t=j/32,x=reach*t,y=center(t)-w*scale*envelope(t);j?c.lineTo(x,y):c.moveTo(x,y);}for(let j=32;j>=0;j--){const t=j/32;c.lineTo(reach*t,center(t)+w*scale*.38*envelope(t));}c.closePath();};
 if(f.i){for(let j=0;j<9;j++){const t=(j+.5)/9,x=reach*t,yy=(rnd(j,5)-.5)*18+q*(rnd(j,6)-.5)*22,r=(12+13*rnd(j,7))*boost;const smoke=c.createRadialGradient(x,yy,0,x,yy,r);smoke.addColorStop(0,f.i===1?'#59417f88':'#374d7988');smoke.addColorStop(1,'#12102000');c.globalAlpha=fade*.65;c.fillStyle=smoke;c.fillRect(x-r,yy-r,2*r,2*r);}}
 const grad=c.createLinearGradient(0,-w,0,w);grad.addColorStop(0,'#17263e00');grad.addColorStop(.18,f.i?'#593d86':'#69849f');grad.addColorStop(.38,edge);grad.addColorStop(.48,hot);grad.addColorStop(.54,'#edf8ff');grad.addColorStop(.67,f.i?'#29203c':'#536779');grad.addColorStop(1,'#17263e00');
 c.globalAlpha=fade;band(1);c.fillStyle=grad;c.fill();c.save();c.clip();for(let j=0;j<45;j++){const x=rnd(j,11)*reach,y=(rnd(j,12)-.5)*w*2;c.globalAlpha=fade*(.12+.25*rnd(j,13));c.strokeStyle=j%3?'#e4f5ff':'#17223c';c.lineWidth=.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+5+20*rnd(j,14),y-.7);c.stroke();}c.restore();
 for(let j=0;j<5;j++){c.globalAlpha=fade*(.85-j*.12);c.strokeStyle=j===0?hot:edge;c.lineWidth=j===0?1.6:.65;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(reach*.52,-(2+j*2)*boost,reach,0);c.stroke();}
 // A narrow dark fracture forms progressively, without a large explosion.
 if(f.i){const rw=(f.i===1?5:2.8)*boost;c.globalAlpha=fade*.93;c.fillStyle='#080713';c.strokeStyle=edge;c.lineWidth=1;c.beginPath();c.moveTo(0,0);for(let j=1;j<24;j++){const t=j/24;c.lineTo(reach*t,center(t)-rw*envelope(t)*(.45+rnd(j,21)));}c.lineTo(reach,0);for(let j=23;j>0;j--){const t=j/24;c.lineTo(reach*t,center(t)+rw*envelope(t)*(.4+rnd(j,22)));}c.closePath();c.fill();c.stroke();for(let j=1;j<9;j++){const t=j/10,x=reach*t,y=center(t),side=j%2?1:-1;c.globalAlpha=fade*.68;c.strokeStyle=j%3?edge:'#ffd4a7';c.beginPath();c.moveTo(x,y);c.lineTo(x+3, y+side*rw*1.5);c.lineTo(x-5,y+side*rw*2.7);c.stroke();}}
 // Directional fragments, not random per frame.
 for(let j=0;j<8+f.i*6;j++){const t=rnd(j,31),x=reach*t-q*(12+26*rnd(j,32)),y=(rnd(j,33)-.5)*(12+q*38);c.globalAlpha=fade*(.4+.5*rnd(j,34));c.fillStyle=j%3?edge:hot;c.beginPath();c.moveTo(x,y);c.lineTo(x-4-9*rnd(j,35),y+1.6);c.lineTo(x-2,y-1.3);c.closePath();c.fill();}
 // Portals open at departure and arrival, then fold inward. Obsidian facets and hot plasma rim.
 if(f.i>=2)for(const end of [0,len]){const arrival=end!==0,local=age-(arrival?.012:0);if(local<0)continue;const open=easeOut((local+.008)/.028),close=1-easeOut((local-.105)/.145),scale=Math.max(.01,open*close),r=44*boost*(.84+.16*open),rx=r*.38;
 c.save();c.translate(end,0);c.scale(scale, .65+.35*scale);const halo=c.createRadialGradient(0,0,0,0,0,r*1.35);halo.addColorStop(0,'#100b21');halo.addColorStop(.38,'#7440ad88');halo.addColorStop(.7,'#1c527e44');halo.addColorStop(1,'#15102000');c.globalAlpha=fade;c.fillStyle=halo;c.fillRect(-r*1.4,-r*1.4,r*2.8,r*2.8);
 const rim=c.createLinearGradient(-rx,-r,rx,r);rim.addColorStop(0,'#fff2ca');rim.addColorStop(.23,'#7244b4');rim.addColorStop(.49,'#30234d');rim.addColorStop(.72,'#73f5e9');rim.addColorStop(1,'#f4b7fa');const point=(a,k)=>{const rr=(1+.09*Math.sin(a*13)+.045*Math.cos(a*21))*k;return [Math.cos(a)*rx*rr,Math.sin(a)*r*rr];};
 c.beginPath();for(let j=0;j<=48;j++){const [x,y]=point(j*Math.PI/24,1);j?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fillStyle='#080711';c.fill();c.strokeStyle=rim;c.lineWidth=3.2;c.shadowColor=edge;c.shadowBlur=8;c.stroke();c.shadowBlur=0;
 for(let j=0;j<24;j++){const a=j*Math.PI/12,b=a+.17,[x,y]=point(a,1),[xx,yy]=point(b,1),[ox,oy]=point(a+.08,1.18+.15*rnd(j,41));c.globalAlpha=fade*.85;c.fillStyle=j%4===0?'#a5d8e3':j%2?'#3b2b58':'#19192e';c.beginPath();c.moveTo(x,y);c.lineTo(ox,oy);c.lineTo(xx,yy);c.closePath();c.fill();c.strokeStyle=j%3?edge:'#fff2ca';c.lineWidth=.55;c.stroke();}
 for(let j=0;j<12;j++){const a=j*2.39996+local*2,[x,y]=point(a,1+q*.8);c.globalAlpha=fade*.8;c.fillStyle=j%3?edge:hot;c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y-4);c.lineTo(x-2,y+2);c.fill();}c.restore();}
 // Brief directional afterimages of the arena's player placeholder. They don't move the real player.
 for(let j=0;j<3;j++){const t=.10+j*.25,x=len*t;if(t>grow)continue;c.globalAlpha=fade*(.16-j*.035);c.fillStyle=f.i?'#ad94de':'#c8dce9';afterimage(c,art,x,0);}
 // Banana artwork follows a short, flat cutting pass; only cosmetic and does not delay input.
 if(age<.045&&art.cast){const t=clamp((age+.008)/.045,0,1),x=len*easeOut(t);c.save();c.globalAlpha=fade*.9;c.translate(x+15,center(t));c.rotate(.25-Math.atan2(-131,175));const scale=35/Math.hypot(175,131);c.scale(scale,scale);c.drawImage(art.cast,224,0,224,224,-12,-157,224,224);c.restore();}
 c.restore();
 for(const hit of f.hits){c.save();c.translate(hit.x,hit.y);c.globalAlpha=fade;c.strokeStyle=hot;for(let j=0;j<6+f.i*3;j++){const a=j*2.39996,r=4+q*(18+f.i*6),l=(10+8*rnd(j,51))*(1-q);c.lineWidth=j%2?.7:1.4;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));c.stroke();}c.restore();}
 }}
 return {cast,update,reset,paint,opacity,get step(){return step},get expires(){return expires},get ready(){return ready},effects};
}

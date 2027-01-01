import {contact} from './skill-effects.js';
import {spell} from '../progression/progression.js';
import {clamp} from '../core/data.js';
import {PLAYER_H,center} from './kujipen-special-geometry.js';
import {areaTier,areaWeights,areaTimes} from './kujipen-special-config.js';
import {kujipenStarfall} from './kujipen-starfall.js';
import {kujipenEventHorizon} from './kujipen-eventhorizon.js';
import {hitY} from '../world/plane.js';
export function kujipenAreaSkills(g){
 // v37.7: slot 2 (B) is Hehe Big Bang — its own module (kujipen-starfall.js).
 // v37.8: slot 5 (D) is Everything ByeBye — its own module (kujipen-eventhorizon.js).
 // This controller is now only the delegating shell (plus paintST for Chaos).
 const starfall=kujipenStarfall(g);
 const horizon=kujipenEventHorizon(g);
 let kujipenRealisticMaterials={};
 const roman=['I','II','III','IV','V'], TAU=Math.PI*2;
 const palette=[
 ['#26323f','#728da5','#b7ccd9','#eff5f5','#ba9067','#4b5b68'],
 ['#1d1128','#6e3b9d','#b686ca','#e6c7dd','#b95462','#563352'],
 ['#101020','#6246ad','#3ca5b5','#c6d0ee','#b1549d','#283a65'],
 ['#100a1c','#8443b5','#40b5c6','#e8c5ef','#d49d62','#3d265f'],
 ['#080712','#6a3ec2','#58c9d4','#f5d7ee','#e2b16c','#b0438e'],
 ['#050510','#7a46d6','#6fd8dc','#ffe9f2','#eec27a','#c24b9b'] // v37.3: 6th row — drawUL indexes palette[t.i+2] and UL_AREA has 4 rungs since the shared-ladder conversion, so Lv150 (i=3, k=5) read past the old 5-row palette and froze the game
 ];
 const effects=[];
 const unit=v=>Math.max(0,Math.min(1,v)), ease=v=>1-(1-unit(v))**3, smooth=v=>{v=unit(v);return v*v*(3-2*v)};
 const rnd=(i,s=0)=>{const n=Math.sin(i*127.1+s*311.7+1.23)*43758.5453;return n-Math.floor(n)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const profile=slot=>areaTier(g.s.level,slot);
 const cd=slot=>spell(g.s,slot).cooldown;
 function name(slot){if(slot===2)return starfall.name();if(slot===5)return horizon.name();const t=profile(slot);return 'Everything ByeBye'+(t?' '+roman[t.i]:'')}
 function cast(slot,input={}){
   if(slot===2){if(!profile(2)){g.cue('Unlocks at level 20');return false;}return starfall.cast(spell(g.s,2));}
   if(slot===5){if(!profile(5)){g.cue('Unlocks at level 60');return false;}return horizon.cast(spell(g.s,5));}
   const p=g.player,t=profile(slot),base=spell(g.s,slot);
   if(!t){g.cue('Unlocks at level '+(slot===2?20:60));return false;}
   if(g.s.id!==2||g.status!=='play'||p.action||p.motion||p.attack>1e-6||g.events.length||g.skillCD[slot]>1e-6||g.s.mp<base.mp)return false;
   if(!g.twinFang.cancelRecovery())return false;
   const dir=input.left?-1:input.right?1:p.dir, x=p.x,y=p.y-PLAYER_H/2,ulti=slot===5;
   const group=g.enemies.filter(m=>m.hp>0&&!m.reserved&&Math.abs((hitY(g,m)-m.w*.46)-y)<=t.height+m.w*.25&&(ulti?Math.abs(m.x-x)<=t.range+m.w/2:(m.x-x)*dir>=-15&&(m.x-x)*dir<=t.range+m.w/2)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).slice(0,t.targets);
   const fx={slot,id:2,rank:base.rank,tier:ulti?t.i+2:t.i,dir,x,y,t,start:g.time,life:ulti?1.65:1.02+t.i*.065,group,lines:t.lines,beats:[],impacts:[],scale:g.multiplier,stats:g.attackStats};
   fx.cx=ulti?x:clamp(x+dir*t.range*.52,36,g.zone.length-52);fx.cy=ulti?y-118:y-Math.min(115,t.height*.34);
   fx.cuts=Array.from({length:3+(t.i>=2?1:0)+(t.i>=4?1:0)},(_,i)=>{
     const angles=[-.91,.83,-.22,1.25,-1.32],a=angles[i]*dir+(i%2?Math.PI:0),r=t.range*[.51,.48,.57,.45,.50][i],cx=fx.cx+dir*[-24,21,0,41,-8][i],cy=fx.cy+[-.03,.07,-.17,-.13,.15][i]*t.height;
     return {x:cx,y:cy,a,r,w:(14+t.i*3.6)*[1,.85,1.14,.91,.78][i],bend:[2.7,-2.1,3.25,-1.8,2.15][i]*dir,twist:[.24,-.16,.40,.28,-.21][i]*dir,dynamic:true,at:0,seed:31+i*17};
   });
   // Preserve original spell damage budget; split it across proposed lines.
   // Most ultimate damage is released at collapse; earlier hits mark the convergence.
   const times=areaTimes(slot,t);
   fx.times=times;fx.finalAt=times.at(-1);
   if(!ulti){const n=fx.cuts.length;fx.cuts.forEach((cut,i)=>{const idx=Math.round(i*(t.lines-1)/(n-1));cut.at=Math.max(.025,times[idx]-.058);cut.sweep=.080+t.i*.007+(i===2?.022:0);});}
   const weights=areaWeights(slot,t.lines),sum=weights.reduce((a,b)=>a+b,0),cast=g.beginDamageCast();
   for(let i=0;i<t.lines;i++)g.events.push({kind:'kujipenArea',at:g.time+times[i],fn:()=>{
     if(g.s.id!==2||g.status!=='play')return;
     fx.beats.push({i,time:g.time});
     for(const m of group){if(!cast.landed.has(m)&&(!g.enemies.includes(m)||m.hp<=0||m.reserved))continue;
       if(m.hp>0){contact(g,{...fx,action:slot},m,i);g.flashes.pop();}
       g.strike(m,base.power*weights[i]/sum,0,fx.scale,false,fx.stats,cast);
       if(i===0||i===t.lines-1||i%3===0)fx.impacts.push({x:m.x,y:m.y-m.w*.55,time:g.time,i});
     }
     if(fx.impacts.length>96)fx.impacts.splice(0,fx.impacts.length-96);
   }});
   effects.push(fx);if(effects.length>4)effects.shift();p.dir=dir;p.attack=t.lock+.012;p.cast=t.lock*.20;p.pendingSkill=null;g.s.attackCD=p.attack;g.s.mp-=base.mp;g.skillCD[slot]=base.cooldown;g.started=true;g.emit('skill',slot);g.emit('save');return true;
 }
 function update(){starfall.update();horizon.update();for(let i=effects.length-1;i>=0;i--)if(g.time-effects[i].start>=effects[i].life)effects.splice(i,1);}
 function reset(){starfall.reset();horizon.reset();effects.length=0;}
 // Deterministic reusable procedural material tiles (no external art or per-frame image generation).
 const textures=new Map();
 // Smooth lattice noise, domain warped across four scales for turbulent clouds.
 function noise2(x,y,seed){const X=Math.floor(x),Y=Math.floor(y),u=smooth(x-X),v=smooth(y-Y),hash=(a,b)=>{let n=Math.imul(a+seed*17,374761393)+Math.imul(b-seed*13,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};return mix(mix(hash(X,Y),hash(X+1,Y),u),mix(hash(X,Y+1),hash(X+1,Y+1),u),v);}
 function turbulent(x,y,k){const wx=noise2(x*3+5,y*3,k+7)-.5,wy=noise2(x*3,y*3+5,k+19)-.5;let sum=0,amp=.53,scale=4;for(let i=0;i<5;i++){sum+=amp*noise2((x+.46*wx)*scale,(y+.46*wy)*scale,k+i*9);amp*=.52;scale*=2.04;}return unit(sum);}
 function texture(kind,k){const key=kind+k;if(textures.has(key))return textures.get(key);
   const N=kind==='core'?384:192,can=document.createElement('canvas');can.width=can.height=N;const c=can.getContext('2d'),im=c.createImageData(N,N),d=im.data,p=palette[k];
   const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],cols=p.map(rgb);
   for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){
     const x=(X+.5-N/2)/(N/2),y=(Y+.5-N/2)/(N/2),r=Math.hypot(x,y),a=Math.atan2(y,x);
     const noise=turbulent(x,y,k+9);
     let col,alpha;
     if(kind==='core'){
       const rim=.36, filament=.5+.24*Math.sin(a*19+r*44+3*Math.sin(a*6))+.16*Math.sin(a*37-r*73),band=Math.exp(-(((r-rim)/.055)**2)),cloud=Math.max(0,1-r)**1.5*unit((r-rim)*9)*unit(noise);
       const arc=unit(.55+.55*Math.sin(a+1.15)),h=unit(band*(.35+.65*filament)*(.3+.7*arc));
       col=cols[1].map((v,i)=>mix(v,cols[2][i],unit(noise+Math.sin(a*3)*.25)));col=col.map((v,i)=>mix(v,cols[3][i],h*.82));
       if(r<rim*.90){col=[4,3,9];alpha=1;}else alpha=unit(cloud*.76+band*(.63+.36*filament)+Math.exp(-(((r-rim*1.4)/.13)**2))*.19*noise);
     }else{
       const cloud=unit((1-r)*1.6+(noise-.52)*1.12),cell=unit((noise-.25)*2.25),hot=unit((1-r)*.63+noise*.95-.30);
       col=cols[0].map((v,i)=>mix(v,cols[1][i],cell));col=col.map((v,i)=>mix(v,cols[2][i],hot*.82));col=col.map((v,i)=>mix(v,cols[3][i],Math.max(0,hot-.60)*1.25));alpha=unit(cloud**1.6*(.43+noise*.9));
     }
     const o=(Y*N+X)*4;d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=Math.round(255*alpha);
   }c.putImageData(im,0,0);textures.set(key,can);return can;
 }
 function cloud(c,x,y,r,k,alpha,rot=0){if(r<=0||alpha<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=unit(alpha);const im=kujipenRealisticMaterials['cloud'+k];c.drawImage(im?.complete&&im.naturalWidth?im:texture('cloud',k),-r,-r,r*2,r*2);c.restore();}
 function facet(c,x,y,s,a,p,alpha,seed){if(s<.2||alpha<=0)return;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=unit(alpha);const h=s*(.5+rnd(seed,8)*.7),points=[[-s,-h*.2],[-s*.15,-h],[s*.8,-h*.42],[s,h*.5],[-s*.28,h*.7]];const gr=c.createLinearGradient(-s,-h,s,h);gr.addColorStop(0,p[0]);gr.addColorStop(.40,p[5]);gr.addColorStop(.60,p[1]);gr.addColorStop(.84,p[0]);gr.addColorStop(1,p[2]);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=gr;c.fill();c.strokeStyle=seed%4?p[2]:p[3];c.lineWidth=.65;c.stroke();c.beginPath();c.moveTo(...points[1]);c.lineTo(s*.12,h*.13);c.lineTo(...points[3]);c.lineTo(...points[2]);c.closePath();c.fillStyle=p[3]+'25';c.fill();c.restore();}
 function sparks(c,x,y,age,p,k,seed,scale=1,life=.28){const q=unit(age/life),fade=(1-q)**1.4;if(age<0||q>=1)return;c.save();c.translate(x,y);
   for(let i=0;i<8+k*4;i++){const a=rnd(i,seed)*TAU,v=(25+95*rnd(i,seed+2))*scale,d=ease(q)*v,len=(5+18*rnd(i,seed+3))*scale*(1-q);c.globalAlpha=fade*(.45+.5*rnd(i,seed+4));c.strokeStyle=i%5===0?p[3]:i%2?p[4]:p[2];c.lineWidth=(i%3===0?1.9:.8)*scale;c.beginPath();c.moveTo(Math.cos(a)*d,Math.sin(a)*d+q*q*14);c.lineTo(Math.cos(a)*(d+len),Math.sin(a)*(d+len)+q*q*14);c.stroke();}c.restore();}
 // The sweep and its resulting tear use precisely the same centreline.
 function cutMid(cut,t){return -Math.sin(Math.PI*t)*cut.w*(cut.bend??2.1)+Math.sin(t*TAU)*cut.w*(cut.twist??.13);}
 function blade(c,cut,q,k,p,alpha){if(q<=0||alpha<=0)return;const {x,y,a,r,w,seed}=cut; c.save();c.translate(x,y);c.rotate(a);const mid=t=>cutMid(cut,t),env=t=>Math.max(0,Math.sin(Math.PI*t))**.74;
   const path=(top,bot)=>{c.beginPath();for(let j=0;j<=40;j++){const t=j/40*q,xx=-r+2*r*t,yy=mid(t)-w*top*env(t);j?c.lineTo(xx,yy):c.moveTo(xx,yy);}for(let j=40;j>=0;j--){const t=j/40*q;c.lineTo(-r+2*r*t,mid(t)+w*bot*env(t));}c.closePath();};
   if(k){c.globalAlpha=alpha*.56;path(2.3,1.2);const haze=c.createLinearGradient(0,-w*3,0,w*2);haze.addColorStop(0,p[0]+'00');haze.addColorStop(.45,p[1]+'80');haze.addColorStop(.6,p[0]);haze.addColorStop(1,p[0]+'00');c.fillStyle=haze;c.fill();}
   c.globalAlpha=alpha;path(1,.48);const gr=c.createLinearGradient(0,-w*2.7,0,w*.8);gr.addColorStop(0,p[0]);gr.addColorStop(.20,p[1]);gr.addColorStop(.34,p[5]);gr.addColorStop(.46,p[0]);gr.addColorStop(.56,p[1]);gr.addColorStop(.62,p[2]);gr.addColorStop(.66,p[3]);gr.addColorStop(.69,p[2]);gr.addColorStop(.76,p[1]);gr.addColorStop(.91,p[0]);gr.addColorStop(1,p[0]+'00');c.fillStyle=gr;c.fill();c.save();c.clip();
   for(let i=0;i<42;i++){const t=rnd(i,seed)*q,xx=-r+2*r*t,yy=mid(t)+(rnd(i,seed+2)-.55)*w*1.6; c.globalAlpha=alpha*(.12+.34*rnd(i,seed+3));c.strokeStyle=i%4===0?p[0]:i%3===0?p[4]:p[3];c.lineWidth=.65;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+8+rnd(i,seed+5)*24,yy+(k?Math.sin(i)*2:-.4));c.stroke();}c.restore();
   for(let i=0;i<4;i++){c.globalAlpha=alpha*(.84-i*.17);c.strokeStyle=i===0?p[3]:i===1?p[2]:p[1];c.lineWidth=i===0?1.5:.7;c.beginPath();for(let j=0;j<=30;j++){const t=j/30*q,xx=-r+2*r*t,yy=mid(t)+w*(.13-i*.17)*env(t);j?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();}
   if(cut.dynamic){
     // Trailing filaments sweep along the same arc, never independently drifting.
     for(let i=0;i<3;i++){const off=(i+1)*.48*w,first=Math.max(0,q-(.48+i*.12));c.globalAlpha=alpha*(.43-i*.095);c.strokeStyle=i===0?p[2]:i===1?p[1]:p[3];c.lineWidth=i===0?1.7:.8;c.beginPath();for(let j=0;j<=26;j++){const t=mix(first,q,j/26),xx=-r+2*r*t,yy=mid(t)-off*env(t);j?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();}
     if(q<.999){const xx=-r+2*r*q,yy=mid(q),len=Math.min(52,r*.29),gr=c.createLinearGradient(xx-len,yy,xx+5,yy);gr.addColorStop(0,p[2]+'00');gr.addColorStop(.72,p[2]);gr.addColorStop(.92,p[3]);gr.addColorStop(1,p[3]+'00');c.globalAlpha=alpha*.84;c.fillStyle=gr;c.beginPath();c.moveTo(xx-len,mid(Math.max(0,q-len/(2*r))));c.quadraticCurveTo(xx-12,yy-w*.38,xx+5,yy);c.quadraticCurveTo(xx-10,yy+w*.28,xx-len,mid(Math.max(0,q-len/(2*r))));c.fill();}
   }c.restore();
 }
 function fracture(c,cut,q,k,p,alpha){if(q<=0||alpha<=0)return;c.save();c.translate(cut.x,cut.y);c.rotate(cut.a);const r=cut.r,w=(3+k*3),pts=[];for(let i=0;i<=30;i++){const t=i/30*q;pts.push([-r+2*r*t,cutMid(cut,t)+(rnd(i,cut.seed)-.5)*12*Math.sin(Math.PI*t)]);}const env=i=>Math.sin(Math.PI*(i/30*q))**.65;
   c.globalAlpha=alpha;c.fillStyle=p[0];c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y-w*env(i)*( .5+rnd(i,cut.seed+1))):c.moveTo(x,y));for(let i=30;i>=0;i--){const [x,y]=pts[i];c.lineTo(x,y+w*env(i)*(.5+rnd(i,cut.seed+2)));}c.closePath();c.fill();c.strokeStyle=p[1];c.lineWidth=2.8;c.stroke();c.strokeStyle=p[2];c.lineWidth=.9;c.stroke();
   for(let i=1;i<30;i++){const [x,y]=pts[i],side=i%2?1:-1,depth=w*env(i),[nx,ny]=pts[i+1];c.globalAlpha=alpha*(.40+.30*rnd(i,cut.seed+5));c.fillStyle=i%4===0?p[3]:i%3===0?p[2]:p[5];c.beginPath();c.moveTo(x,y+side*depth*.55);c.lineTo(nx,ny+side*depth*.9);c.lineTo(x+(nx-x)*.36,y+side*depth*(1.5+rnd(i,cut.seed+6)));c.closePath();c.fill();}c.globalAlpha=alpha;
   for(let i=3;i<29;i+=3){const [x,y]=pts[i],side=i%2?1:-1,L=(10+k*9)*( .65+rnd(i,cut.seed+3))*q;c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y+side*L*.4);c.lineTo(x-7,y+side*L*.72);c.lineTo(x+4,y+side*L);c.strokeStyle=i%3?p[2]:p[4];c.lineWidth=1.1;c.stroke();if(k>=3)facet(c,x+7,y+side*L*.7,3+k*1.5,i,p,alpha*.8,i);}
   c.restore();
 }
 function pressure(c,x,y,age,range,p,alpha,seed,life=.42){const q=unit(age/life);if(age<0||q>=1)return;const r=5+range*ease(q);c.save();c.translate(x,y);c.globalAlpha=alpha*(1-q)**1.35;for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=100;i++){const a=i/100*TAU,rr=r*(1+.013*Math.sin(a*13+seed+q*2)+.009*Math.cos(a*23+seed-q*3))*(1-j*.025);const xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.66;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.strokeStyle=j===0?p[1]:j===1?p[2]:p[3];c.lineWidth=(j===0?10:j===1?2.4:.7)*(1-.55*q);c.globalAlpha=alpha*(1-q)**1.45*(j===0?.25:j===1?.65:.35);c.stroke();}c.restore();}
 function eruption(c,x,y,age,r,k,p,seed,life=.45){if(age<0||age>=life)return;const q=unit(age/life),a=(1-q)**1.2,expand=ease(age/.21);c.save();c.translate(x,y);
   // Textured volumetric plasma billows, with dark lobes and brief luminous interiors.
   for(let i=0;i<7+k*2;i++){const ang=i*2.39996+seed,dist=expand*r*(.13+.68*rnd(i,seed)),s=r*(.25+.22*rnd(i,seed+4))*(.35+.65*expand);cloud(c,Math.cos(ang)*dist,Math.sin(ang)*dist*.79-q*q*r*.13,s,k,a*.88,ang+q*.5);}
   // Hot turbulent inner volume, then darker plume lobes continue expanding.
   cloud(c,0,-q*r*.08,r*(.19+.38*expand),k,a*.95,seed+q);
   for(let i=0;i<8+k*3;i++){const ang=i*2.39996+seed,L=r*(.5+.75*rnd(i,seed+2))*expand,w=(2.8+k*1.65)*(1-q*.85);c.save();c.rotate(ang);c.globalAlpha=a*.63;const gr=c.createLinearGradient(0,0,L,0);gr.addColorStop(0,p[3]);gr.addColorStop(.18,p[4]);gr.addColorStop(.44,p[2]);gr.addColorStop(.75,p[1]+'99');gr.addColorStop(1,p[0]+'00');c.fillStyle=gr;c.beginPath();c.moveTo(0,-w*.7);c.bezierCurveTo(L*.25,-w*2,L*.62,w,L,0);c.bezierCurveTo(L*.67,w*2,L*.30,w*.25,0,w*.7);c.closePath();c.fill();c.restore();}
   if(age<.095){const rr=Math.max(1,r*.19*ease((age+.012)/.045)),gr=c.createRadialGradient(0,0,0,0,0,rr);gr.addColorStop(0,p[3]);gr.addColorStop(.3,p[4]);gr.addColorStop(.6,p[2]+'bb');gr.addColorStop(1,p[1]+'00');c.globalAlpha=(1-age/.095)*.9;c.fillStyle=gr;c.fillRect(-rr,-rr,rr*2,rr*2);}
   for(let i=0;i<16+k*8;i++){const ang=i*2.39996+seed,d=r*(.18+.95*rnd(i,seed+1))*ease(q);facet(c,Math.cos(ang)*d,Math.sin(ang)*d*.8+q*q*r*.12,(2+7*rnd(i,seed+5))*(1-.4*q),ang+q*(i%2?4:-4),p,a*.8,i);}
   sparks(c,0,0,age,p,k,seed,r/85,life);c.restore();}
 function drawMT(c,f,age){const k=f.t.i,p=palette[k],last=f.beats.at(-1),done=f.beats.length===f.lines,final=done?g.time-last.time:-1;
   const ruptureBeat=k>=2?f.beats[Math.ceil(f.lines*.55)]:null;
   for(let i=0;i<f.cuts.length;i++){const cut=f.cuts[i],z=age-cut.at;if(z<0)continue;
     const life=.29+k*.047,grow=ease(z/cut.sweep),fade=(1-unit((z-cut.sweep-.035)/life))**1.35;
     // Each cut travels through its arc and leaves a thin after-sweep before the tear opens.
     if(k>=1&&z<.42){for(let j=0;j<5;j++){const t=(j+.45)/5*grow,d=-cut.r+2*cut.r*t,h=cutMid(cut,t),xx=cut.x+Math.cos(cut.a)*d-Math.sin(cut.a)*h,yy=cut.y+Math.sin(cut.a)*d+Math.cos(cut.a)*h;cloud(c,xx,yy,(14+k*4+z*23)*(.75+.25*rnd(j,cut.seed)),k,(1-z/.42)*.44*Math.sin(Math.PI*t),cut.a+j*.7);}}
     if(k>=2){const local=ruptureBeat?g.time-ruptureBeat.time-i*.038:-1,alpha=(1-unit(local/.32))*.9;fracture(c,cut,ease((z-.055)/.14),k,p,alpha);
       if(local>=0){const t=.57+(i%3-1)*.09,d=-cut.r+2*cut.r*t,h=cutMid(cut,t),xx=cut.x+Math.cos(cut.a)*d-Math.sin(cut.a)*h,yy=cut.y+Math.sin(cut.a)*d+Math.cos(cut.a)*h;eruption(c,xx,yy,local,52+k*19,k,p,cut.seed,.40+k*.025);if(k>=3)pressure(c,xx,yy,local-.045,65+k*20,p,.53,i,.38);}}
     blade(c,cut,grow,k,p,fade);
     if(i===2&&k>=2){const echo={...cut,w:cut.w*.41,bend:cut.bend*1.25,y:cut.y-11,seed:cut.seed+90};blade(c,echo,ease((z-.035)/cut.sweep),k,p,fade*.43);}
   }
   for(const hit of f.impacts){const a=g.time-hit.time;if(a>=.26)continue;sparks(c,hit.x,hit.y,a,p,k,hit.i+Math.round(hit.x),k===0?.8:1,.26);if(k===1)cloud(c,hit.x,hit.y,20+28*ease(a/.2),k,(1-a/.26)*.5,hit.i);}
   if(done&&k>=2){for(let j=0;j<k-1;j++)pressure(c,f.cx,f.cy,final-j*.065,f.t.range*.52,p,.58,j,.40);}
 }
 // Tilted accretion disk, layered with the occluding black core and front-side plasma streams.
 function disk(c,r,age,k,p,alpha,front){c.save();c.rotate(-.29+.05*Math.sin(age*3));const im=kujipenRealisticMaterials['disk'+k];
   if(im?.complete&&im.naturalWidth){const w=r*5.7,h=w*im.naturalHeight/im.naturalWidth,half=im.naturalHeight/2;c.globalAlpha=alpha*.96;c.drawImage(im,0,front?half:0,im.naturalWidth,half,-w/2,front?0:-h/2,w,h/2);}
   const n=12+k*7;
   for(let j=0;j<n;j++){const rr=r*(1.16+j/n*1.35),phase=age*(3.5+1.5*(1-j/n))+j*.13;const start=front?0:Math.PI,end=front?Math.PI:TAU;c.beginPath();for(let i=0;i<=64;i++){const a=mix(start,end,i/64),v=rr*(1+.035*Math.sin(a*8+phase)+.018*Math.cos(a*17-phase));const xx=Math.cos(a)*v,yy=Math.sin(a)*v*.28+Math.sin(a*3+phase)*r*.018;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.globalAlpha=alpha*(.07+.18*rnd(j,6))*(1-j/n*.65);c.strokeStyle=j%6===0?p[3]:j%3===0?p[4]:j%2?p[2]:p[1];c.lineWidth=(1.0+2.1*rnd(j,5))*r/55;c.stroke();}c.restore();}
 // Target-local ST renderer: no damage or movement logic lives here.
 function paintST(c,f,age,tx,ty,superseded,art){
   kujipenRealisticMaterials=art||{};
   const k=f.tier,p=palette[k],stage=f.stage,done=f.beats.length===f.lines,final=done?g.time-f.beats.at(-1).time:-1,scale=[1.20,1.32,1.48,1.62,1.79][k]; // v42.18: x1.2 effects scale, matching the Chaos range growth
   const dim=1-unit((age-f.duration)/(f.life-f.duration)),tail=dim**1.28,expected=.022+(f.lines-1)*f.spacing;
   c.save();c.translate(tx,ty);c.scale(scale,scale);
   // Group closely spaced damage lines into readable primary sweeps, retaining per-hit sparks.
   const count=stage===1?Math.min(3,f.lines):stage===2?2:stage===3?Math.min(4,f.lines):2;
   const indices=Array.from({length:count},(_,i)=>Math.round(i*(f.lines-1)/Math.max(1,count-1)));
   for(const [i,line] of indices.entries()){
     const hit=f.beats[line],z=hit?g.time-hit.time:age-(.022+line*f.spacing);if(z<-.018)continue;
     const q=ease((z+.018)/(stage===3?.085:.073)),fade=(1-unit((z-.055)/(.21+k*.021)))**1.35;
     if(fade<=0)continue;
     let cut;
     if(stage===1){const dx=(tx-f.x)/scale,dy=(ty-f.y)/scale,d=Math.min(150,Math.max(45,Math.hypot(dx,dy))),a=Math.atan2(dy,dx||f.dir),off=(i-(count-1)*.5)*10;
       cut={x:-Math.cos(a)*d*.35,y:-Math.sin(a)*d*.35+off,a,r:d*.69,w:7+k*1.8,bend:.28*(i%2?1:-1),twist:.12,dynamic:true,seed:11+i*29};
     }else if(stage===2){cut={x:0,y:i?10:-8,a:(i? .78:-.84)*f.dir+(i?Math.PI:0),r:72+k*8,w:12+k*2.2,bend:(i?-2.1:2.4)*f.dir,twist:.15,dynamic:true,seed:61+i*21};
     }else if(stage===3){const a=(i*TAU/count-.32)*f.dir;cut={x:Math.cos(a)*22,y:Math.sin(a)*18,a:a+Math.PI,r:56+k*7,w:9+k*1.75,bend:(i%2?-2.4:2.9),twist:.38,dynamic:true,seed:111+i*23};
     }else{cut={x:0,y:i?1:-6,a:(i?-1.02:.10)*f.dir,r:i?91+k*10:56+k*7,w:i?15+k*2.9:8+k*1.2,bend:i?2.2:.5,twist:.18,dynamic:true,seed:181+i*17};}
     if(k>=1&&z>=0&&z<.25){for(let j=0;j<3;j++){const t=(j+.55)/3*q,d=-cut.r+2*cut.r*t,h=cutMid(cut,t);cloud(c,cut.x+Math.cos(cut.a)*d-Math.sin(cut.a)*h,cut.y+Math.sin(cut.a)*d+Math.cos(cut.a)*h,13+k*3,k,fade*.40,cut.a+j);}}
     if(k>=2&&stage>=2&&!superseded&&!(stage===4&&done))fracture(c,cut,ease((z-.04)/.12),k,p,fade*.87);
     blade(c,cut,q,k,p,fade*(superseded?.52:1));
   }
   for(const beat of f.beats){const z=g.time-beat.time;if(z>=.19)continue;const a=stage===1?0:beat.line*2.39996;const xx=Math.cos(a)*((beat.line%3)-1)*12,yy=Math.sin(a)*13;sparks(c,xx,yy,z,p,Math.min(k,2),beat.line+stage*31,.60+k*.09,.19);}
   if(k>=1&&stage===1&&f.beats.length&&!superseded){for(let i=0;i<Math.min(f.beats.length,4);i++){const z=g.time-f.beats[i].time;if(z>=.24)continue;const x=(i%2?1:-1)*(12+i*5),y=(i%3-1)*17;cloud(c,x,y,18+k*4+z*14,k,(1-z/.24)*.63,i*2.4);if(k>=2){const cut={x,y,a:(i*1.31-.5),r:14+k*3,w:2.5,bend:.6,seed:291+i};fracture(c,cut,ease(z/.07),k,p,(1-z/.24)*.70);}}}
   // Combo 3 is an inward-converging fan, not another cross. High tiers leave suspended fragments.
   if(stage===3&&f.beats.length&&!superseded){const form=ease(age/.16),radius=(58+k*8)*(1-.32*ease(age/.30));
     if(k>=2){for(let j=0;j<10+k*3;j++){const a=j*2.39996+age*1.9,d=radius*(.65+.38*rnd(j,43)),x=Math.cos(a)*d,y=Math.sin(a)*d*.74;facet(c,x,y,(2+4*rnd(j,44))*form,a+j,p,tail*.85,j);if(j%3===0)cloud(c,x,y,17+k*3,k,tail*.43*form,a);}}
     if(k>=3){const r=(k===4?32:23)*form;drawSTCore(c,r,age,k,p,tail*.86,0);}
   }
   if(stage===4){
     if(k>=2&&!done){const pull=smooth(age/Math.max(.03,expected)),form=ease((age+.02)/.065),r=(k===4?42:k===3?31:19)*form*(1-.83*pull);
       for(let j=0;j<15+k*6;j++){const a=j*2.39996+age*(2.7+rnd(j,25)*2)+pull*2,d=(45+70*rnd(j,26))*(1-pull*.91),x=Math.cos(a)*d,y=Math.sin(a)*d*.67;facet(c,x,y,(2+5*rnd(j,27))*(1-.65*pull),a+j,p,form*.88,j);if(j%4===0)cloud(c,x,y,12+k*4,k,form*(1-pull)*.62,a);}
       drawSTCore(c,Math.max(1,r),age,k,p,form,pull);
     }
     if(done&&final>=0){
       if(k===0){sparks(c,0,0,final,p,0,77,1.5,.35);for(let i=0;i<13;i++){const q=unit(final/.38),a=i*2.39996,d=(25+60*rnd(i,32))*ease(q);facet(c,Math.cos(a)*d,Math.sin(a)*d+q*q*21,2+3*rnd(i,33),a+q*3,p,(1-q)**1.4,i);}}
       else{const R=[0,51,73,89,114][k];eruption(c,0,0,final,R,k,p,73,.44+k*.028);
         if(k>=3)for(let i=0;i<k-1;i++){const a=i*2.39996,d=R*.60;eruption(c,Math.cos(a)*d,Math.sin(a)*d*.65,final-.065-i*.055,R*.37,k,p,99+i,.32);}
         if(k>=2)for(let i=0;i<k;i++)pressure(c,0,0,final-i*.056,R*(1.05+i*.18),p,.68,i,.43);
       }
     }
   }c.restore();
 }
 function drawSTCore(c,r,age,k,p,alpha,pull){if(r<.8||alpha<=0)return;c.save();
   disk(c,r,age,k,p,alpha*.9,false);
   const im=kujipenRealisticMaterials['lens'+k],s=r/.44;c.globalAlpha=alpha;
   if(im?.complete&&im.naturalWidth)c.drawImage(im,-s,-s,s*2,s*2);else c.drawImage(texture('core',k),-r*2.8,-r*2.8,r*5.6,r*5.6);
   c.fillStyle='#030207';c.beginPath();c.arc(0,0,r*.97,0,TAU);c.fill();disk(c,r,age,k,p,alpha*.95,true);c.restore();
 }
 function drawUL(c,f,age){const k=f.t.i+2,p=palette[k],form=ease((age-.10)/.42),pull=smooth((age-.65)/.30),release=f.beats.length===f.lines?g.time-f.beats.at(-1).time:-1, R=[58,82,105][f.t.i],r=Math.max(2,R*form*(1-.90*pull)),cx=f.cx,cy=f.cy;
   if(release<0){const alpha=unit(age/.16),field=f.t.range*.72;
     // Fractures emerge from the cast, not a fixed decorative circle.
     for(let i=0;i<6+f.t.i*3;i++){const a=i*2.39996,L=field*(.48+.42*rnd(i,12))*ease(age/.24)*(1-.84*pull),cut={x:cx+Math.cos(a)*L*.44,y:cy+Math.sin(a)*L*.32,a,r:Math.max(1,L*.49),w:5+f.t.i*2,seed:i+71};fracture(c,cut,ease(age/.24),k,p,alpha*(1-pull)*.64);}
     c.save();c.translate(cx,cy);
     for(let j=0;j<8+f.t.i*4;j++){const a=j*2.39996+age*1.5,d=(r*1.6+field*.22)*(1-.55*pull);cloud(c,Math.cos(a)*d,Math.sin(a)*d*.65,r*.9,k,form*(1-pull*.7)*.46,a);}
     if(form>0){disk(c,r,age,k,p,alpha,false);c.globalAlpha=alpha;const lens=kujipenRealisticMaterials['lens'+k],scale=r/.44;if(lens?.complete&&lens.naturalWidth)c.drawImage(lens,-scale,-scale,scale*2,scale*2);else c.drawImage(texture('core',k),-r*2.8,-r*2.8,r*5.6,r*5.6);c.beginPath();c.arc(0,0,r*.97,0,TAU);c.fillStyle='#030207';c.fill();
       // Bent light on the upper rim gives the accretion disk depth.
       c.beginPath();c.ellipse(0,-r*.12,r*1.06,r*.92,-.12,Math.PI*1.02,Math.PI*1.98);c.strokeStyle=p[2];c.lineWidth=1.2+f.t.i*.45;c.globalAlpha=.45*alpha;c.stroke();disk(c,r,age,k,p,alpha,true);
       const count=36+f.t.i*30;for(let i=0;i<count;i++){const a=i*2.39996+age*(1.5+rnd(i,45)*1.9)+pull*3,dist=(r*1.2+field*(.18+.65*rnd(i,46)))*(1-.92*pull);const xx=Math.cos(a)*dist,yy=Math.sin(a)*dist*.68;if(yy<0&&Math.hypot(xx,yy)<r*.99)continue;facet(c,xx,yy,(2+7*rnd(i,47))*(1-.68*pull),a+i,p,alpha*form*.84,i);if(i%3===0){c.globalAlpha=alpha*form*.48;c.strokeStyle=i%2?p[2]:p[4];c.lineWidth=1;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(Math.cos(a-.18)*dist*.8,Math.sin(a-.18)*dist*.55,Math.cos(a-.36)*dist*.65,Math.sin(a-.36)*dist*.40);c.stroke();}}
     }c.restore();
   }else{
     const Rburst=125+f.t.i*57;eruption(c,cx,cy,release,Rburst,k,p,42,.65);
     for(let j=0;j<3+f.t.i*2;j++){const a=j*2.39996,d=Rburst*(.55+.48*rnd(j,55)),z=release-.075-j*.048;eruption(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d*.68,z,Rburst*(.27+.10*rnd(j,56)),k,p,j+13,.36);}
     for(let j=0;j<2+f.t.i;j++)pressure(c,cx,cy,release-j*.082,f.t.range*(.72+j*.10),p,.74,j,.52);
   }
   for(const hit of f.impacts){const a=g.time-hit.time;if(a<.22)sparks(c,hit.x,hit.y,a,p,k,hit.i+Math.round(hit.x),1,.22);}
 }
 function paint(c,art){kujipenRealisticMaterials=art||{};starfall.paint(c,art);horizon.paint(c,art);for(const f of effects){const a=g.time-f.start;if(a<0||a>=f.life)continue;c.save();c.globalCompositeOperation='source-over';if(f.slot===2)drawMT(c,f,a);else drawUL(c,f,a);c.restore();}}
 function paintBackground(c,art){starfall.paintBackground(c,art);}
 function paintWeapon(c,art){if(starfall.active)return starfall.paintWeapon(c,art);if(horizon.active)return horizon.paintWeapon(c,art);const f=effects.at(-1);if(!f||!art?.cast)return;const a=g.time-f.start,p=g.player;if(a<0||a>=f.t.lock||p.action||p.motion||g.twinFang.active)return;
   const q=unit(a/f.t.lock),cutIndex=f.slot===2?Math.max(0,f.cuts.findLastIndex(cut=>a>=cut.at)):0,cut=f.cuts[cutIndex],phase=f.slot===2?unit((a-cut.at+.02)/(cut.sweep+.04)):q,ang=f.slot===2?(-1.42+2.75*smooth(phase))*(cutIndex%2?-1:1)+.18*Math.sin(cutIndex*2.4):-1.5+.65*Math.sin(q*Math.PI),reach=18+21*Math.sin(Math.PI*phase);c.save();c.translate(p.x+p.dir*(18+reach*Math.cos(ang)),p.y-32+reach*Math.sin(ang));c.scale(p.dir,1);c.rotate(ang-Math.atan2(-131,175));const scale=39/Math.hypot(175,131);c.scale(scale,scale);c.drawImage(art.cast,224,0,224,224,-12,-157,224,224);c.restore();}
 // v57.00: MT2 auto-cast entry (combat.tryMT2) — starfall.cast is itself
 // lock-free and displacement-free now, so the auto path is the cast path.
 function autoB(){if(!profile(2))return false;return starfall.cast(spell(g.s,2));}
 return {cast,autoB,update,reset,paint,paintBackground,paintWeapon,paintST,name,profile,cd,effects,starfall,horizon};
}


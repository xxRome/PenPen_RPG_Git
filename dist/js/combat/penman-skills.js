import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import {DREAM,tierOf,nameOf,visualTier,comboFactors,penmanStepCount,DREAM_WARP_DIST,PENMAN_X_ROSTER} from './penman-config.js'
import {displaceMob} from './mob-movement.js'
import {hitY} from '../world/plane.js'
// Extracted from the approved Penman arena; asset URLs and dependencies injected.
// Browser module; production integration must adapt map bounds, camera, lifecycle and controls.
export function createPenmanSkills({spell, contact: nativeContact, obstructed,
  geometry = {}, assetUrl = path => new URL('../assets/' + path, import.meta.url).href}) {
  const {FLOOR=644, PLAYER_H=64}=geometry;
  if (![spell,nativeContact,obstructed,assetUrl].every(fn=>typeof fn==='function')) throw new TypeError('Missing Penman dependencies');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const U=v=>clamp(v,0,1),E=v=>1-(1-U(v))**3,TAU=Math.PI*2,R=(i,j=0)=>{let a=Math.sin(i*127.1+j*311.7+7.19)*43758.5453;return a-Math.floor(a)};
function scope(c,fn){c.save();try{fn()}finally{c.restore()}}
// v38.17 (pack §1.11): ONE shared cone helper for Penman Z — eligibility,
// the aim solution and any overlay all consume this geometry. Point cone
// ±4°, 10 px rear bleed; the aim is cast-time dispersion only (the
// preview has no assist at all; spec allows ≤2°, preview wins).
const Z_RANGE=[380,410,440,460,480,500,520],Z_HALF=4*Math.PI/180,Z_BLEED=10;
function coneGeo(x,y,dir,range,half=Z_HALF){const tan=Math.tan(half);return {x,y,dir,range,half,
 contains(mx,my,r=0){const dx=(mx-x)*dir;if(dx<-Z_BLEED-r)return false;return Math.abs(my-y)<=Math.max(0,dx)*tan+r},
 targets(list,cyOf){return list.filter(m=>this.contains(m.x,cyOf(m),m.w*.5))}}}
const zDispersion=rnd=>(rnd()*2-1)*Z_HALF;
// v38.17: pack artwork (Penman pack §1.10 register; skies/clouds reuse
// the repo materials below, byte-identical per the register).
const loadArt=uri=>{const im=typeof Image==='undefined'?{}:new Image();im.src=uri;return im};
const packArt={'fx-backdrop3':loadArt(assetUrl("fx-backdrop3.webp")),'fx-backdrop4':loadArt(assetUrl("fx-backdrop4.webp")),'fx-backdrop5':loadArt(assetUrl("fx-backdrop5.webp")),'fx-backdrop6':loadArt(assetUrl("fx-backdrop6.webp")),'fx-backdrop7':loadArt(assetUrl("fx-backdrop7.webp")),'fx-bubble':loadArt(assetUrl("fx-bubble.webp")),'fx-chair':loadArt(assetUrl("fx-chair.webp")),'fx-cotton':loadArt(assetUrl("fx-cotton.webp")),'fx-dome-s':loadArt(assetUrl("fx-dome-s.webp")),'fx-dream-cloud':loadArt(assetUrl("fx-dream-cloud.webp")),'fx-dust':loadArt(assetUrl("fx-dust.webp")),'fx-feather':loadArt(assetUrl("fx-feather.webp")),'fx-fin-bed4':loadArt(assetUrl("fx-fin-bed4.webp")),'fx-fin-bed5':loadArt(assetUrl("fx-fin-bed5.webp")),'fx-fin-bed6':loadArt(assetUrl("fx-fin-bed6.webp")),'fx-fin-bed7':loadArt(assetUrl("fx-fin-bed7.webp")),'fx-fin-rift':loadArt(assetUrl("fx-fin-rift.webp")),'fx-fin-shaft':loadArt(assetUrl("fx-fin-shaft.webp")),'fx-portal':loadArt(assetUrl("fx-portal.webp")),'fx-realm4':loadArt(assetUrl("fx-realm4.webp")),'fx-realm5':loadArt(assetUrl("fx-realm5.webp")),'fx-realm6':loadArt(assetUrl("fx-realm6.webp")),'fx-realm7':loadArt(assetUrl("fx-realm7.webp")),'fx-rest-pillow':loadArt(assetUrl("fx-rest-pillow.webp")),'fx-restPillow3':loadArt(assetUrl("fx-restPillow3.webp")),'fx-restPillow5':loadArt(assetUrl("fx-restPillow5.webp")),'fx-restPillow6':loadArt(assetUrl("fx-restPillow6.webp")),'fx-restPillow7':loadArt(assetUrl("fx-restPillow7.webp")),'fx-rift':loadArt(assetUrl("fx-rift.webp")),'fx-shadow':loadArt(assetUrl("fx-shadow.webp")),'fx-spark':loadArt(assetUrl("fx-spark.webp")),'fx-trail':loadArt(assetUrl("fx-trail.webp")),'fx-wardrobe':loadArt(assetUrl("fx-wardrobe.webp")),'fx-wool':loadArt(assetUrl("fx-wool.webp")),'bedframe-brass':loadArt(assetUrl("bedframe-brass.webp")),'bolster-embroidered':loadArt(assetUrl("bolster-embroidered.webp")),'celestial-bed':loadArt(assetUrl("celestial-bed.webp")),'grand-bed-canopy':loadArt(assetUrl("grand-bed-canopy.webp")),'mattress-piped':loadArt(assetUrl("mattress-piped.webp")),'pillow-plain':loadArt(assetUrl("pillow-plain.webp")),'sofa-crafted':loadArt(assetUrl("sofa-crafted.webp")),'twin-embroidered':loadArt(assetUrl("twin-embroidered.webp"))};
const P=[['#e8e6e2','#a9adb9','#626a84','#f8f5e9','#b7b4cc'],['#e8e5ef','#aaa5c5','#626584','#fff7ec','#cbb7d8'],['#e0dcee','#9f92bf','#595579','#ffe9c6','#adcae4'],['#e1e5f6','#a8a2d9','#414b75','#f6d5a7','#a6d9de'],['#e8e0f4','#a99bce','#39365e','#ffe2b2','#9fcde4'],['#eee5f9','#b1a3db','#303451','#ffe7b8','#9cdcd9'],['#f4ecfc','#bdaae8','#232344','#fff0c0','#8fe3d4']]; // v37.3: 7th row — visualTier() follows the shared I–VII ladder since v37.1, so Lv150 (index 6) indexed past the old 6-row palette and froze the game on Penman's first gateway paint
const fabricCache=new Map();
// v56.31 (PERF.md Lever 6): the moon and dream-star glow discs are
// fixed radial falloffs keyed only by the tier palette row — build
// each tier's gradient once in unit space and scale it into place
// with the transform. Identical discs, no per-frame allocation.
const moonGlowCache=new Map(),starGlowCache=new Map();
function moonGlowGrad(c,k){let g=moonGlowCache.get(k);if(!g){g=c.createRadialGradient(0,0,.2/1.7,0,0,1);g.addColorStop(0,P[k][3]+'80');g.addColorStop(1,'#0000');moonGlowCache.set(k,g)}return g}
function starGlowGrad(c,k){let g=starGlowCache.get(k);if(!g){g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,P[k][3]+'88');g.addColorStop(1,'#0000');starGlowCache.set(k,g)}return g}
function fabric(k,type){const key=k+':'+type;if(fabricCache.has(key))return fabricCache.get(key);const c=document.createElement('canvas');c.width=288;c.height=176;const x=c.getContext('2d'),p=P[k];x.translate(144,88);
 const bolster=type===1;const w=125,h=bolster?44:65;
 const outline=()=>{x.beginPath();if(bolster){x.roundRect(-w,-h,w*2,h*2,h)}else{x.moveTo(-w,-h);x.bezierCurveTo(-65,-h+15,65,-h+15,w,-h);x.bezierCurveTo(w-15,-25,w-15,25,w,h);x.bezierCurveTo(64,h-12,-65,h-12,-w,h);x.bezierCurveTo(-w+15,25,-w+15,-25,-w,-h);x.closePath()}};
 outline();const gr=x.createLinearGradient(-45,-h,w*.55,h);gr.addColorStop(0,p[0]);gr.addColorStop(.3,'#faf7f3');gr.addColorStop(.55,p[0]);gr.addColorStop(.82,p[1]);gr.addColorStop(1,p[2]);x.fillStyle=gr;x.fill();x.strokeStyle=p[2];x.lineWidth=2.6;x.stroke();
 scope(x,()=>{x.clip();const shade=x.createRadialGradient(-26,-24,12,4,8,145);shade.addColorStop(0,'#ffffff55');shade.addColorStop(.72,'#ffffff00');shade.addColorStop(1,p[2]+'77');x.fillStyle=shade;x.fillRect(-140,-85,280,170);for(let i=0;i<4800;i++){const xx=-w+R(i,1)*2*w,yy=-h+R(i,2)*2*h;x.fillStyle=i%2?'#ffffff13':'#31314a13';x.fillRect(xx,yy,1+R(i,3)*2,.55)}
 for(let side of [-1,1])for(let j=0;j<8;j++){const a=j/7,xx=side*(w-5),yy=(a-.5)*h*1.7;x.strokeStyle=p[2]+'55';x.lineWidth=1+R(j,side)*2;x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx-side*16,yy*.7,xx-side*(25+R(j,4)*20),yy*.42);x.stroke();x.strokeStyle='#ffffff66';x.lineWidth=.8;x.translate(0,-1);x.stroke();x.translate(0,1)}
 if(bolster){x.strokeStyle=p[2]+'88';x.lineWidth=2;x.beginPath();x.ellipse(w-25,0,23,h-2,0,0,TAU);x.stroke();x.fillStyle=p[1];x.beginPath();x.ellipse(w-21,0,8,13,0,0,TAU);x.fill();}else{outline();x.strokeStyle='#ffffffa0';x.lineWidth=6;x.stroke();outline();x.strokeStyle=p[2]+'a0';x.setLineDash([2,4]);x.lineWidth=2;x.stroke();x.setLineDash([]);}
 });fabricCache.set(key,c);return c}
function pillow(c,x,y,w,k,type=0,angle=0,squash=1,alpha=1){scope(c,()=>{c.translate(x,y);c.rotate(angle);c.scale(1/squash,squash);c.globalAlpha=U(alpha);c.drawImage(fabric(k,type),-w/2,-w*176/576,w,w*176/288)})}
const cloudArt=[assetUrl("materials/cloud-1.webp"), assetUrl("materials/cloud-2.webp"), assetUrl("materials/cloud-3.webp")].map(uri=>{const im=typeof Image==='undefined'?{}:new Image();im.src=uri;return im});
function cloud(c,x,y,w,h,k,a,seed=0){if(w<=0||h<=0||a<=0)return;scope(c,()=>{c.translate(x,y);c.globalAlpha=U(a);const im=cloudArt[k<2?0:k<4?1:2];if(im.complete&&im.naturalWidth){c.scale(seed%2?-1:1,1);c.drawImage(im,-w*.75,-h*.95,w*1.5,h*1.9);}else{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,P[k][0]+'99');g.addColorStop(1,'#0000');c.scale(w*.6,h*.7);c.fillStyle=g;c.fillRect(-1,-1,2,2)}})}
function feather(c,x,y,s,a,k,alpha){scope(c,()=>{c.translate(x,y);c.rotate(a);c.globalAlpha=U(alpha);const gr=c.createLinearGradient(-s*.4,0,s*.4,0);gr.addColorStop(0,P[k][2]);gr.addColorStop(.45,P[k][0]);gr.addColorStop(.7,'#fffaf0');gr.addColorStop(1,P[k][1]);c.fillStyle=gr;c.beginPath();c.moveTo(0,s*.6);c.bezierCurveTo(-s*.54,s*.14,-s*.30,-s*.44,0,-s*.65);c.bezierCurveTo(s*.42,-s*.39,s*.34,s*.15,0,s*.6);c.fill();c.strokeStyle=P[k][2]+'99';c.lineWidth=.75;c.beginPath();c.moveTo(0,s*.8);c.lineTo(0,-s*.5);for(let i=0;i<6;i++){const yy=s*(.38-i*.14);c.moveTo(0,yy);c.lineTo(-s*.20,yy-s*.15);c.moveTo(0,yy);c.lineTo(s*.22,yy-s*.17)}c.stroke()})}
function halo(c,x,y,r,aspect,k,a,seed=0){if(r<=1||a<=0)return;scope(c,()=>{c.translate(x,y);c.scale(1,aspect);c.globalAlpha=U(a);const gr=c.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,P[k][2]+'00');gr.addColorStop(.28,P[k][1]);gr.addColorStop(.52,P[k][3]);gr.addColorStop(.72,P[k][4]);gr.addColorStop(1,P[k][2]+'00');c.strokeStyle=gr;c.lineWidth=3+k*.9;c.beginPath();for(let j=0;j<=100;j++){const t=j/100*TAU,rr=r*(1+.012*Math.sin(t*9+seed));j?c.lineTo(Math.cos(t)*rr,Math.sin(t)*rr):c.moveTo(Math.cos(t)*rr,Math.sin(t)*rr)}c.stroke();c.globalAlpha*=.42;c.lineWidth=1;c.beginPath();c.arc(0,0,r*.91,0,TAU);c.stroke()})}
function impact(c,x,y,age,k,r,seed){if(age<0||age>.52)return;const q=U(age/.52),fade=(1-q)**1.4;cloud(c,x,y,r*(.25+E(q)),r*.45*(.25+E(q)),k,fade*.80,seed);halo(c,x,y,8+r*E(q),.47,k,fade*.8,seed);if(k>=2)halo(c,x,y,8+r*.72*E(q),.78,k,fade*.42,seed+1);for(let i=0;i<6+k*2;i++){const a=i*2.39996+seed,d=(12+r*.65*E(q))*(.4+R(i,seed)*.6);feather(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.64-q*17,9+R(i,seed+1)*13+k,a+q*2,k,fade)}}
function bed(c,x,y,w,k,alpha=1,angle=0,squash=1,canopy=false){scope(c,()=>{c.translate(x,y);c.rotate(angle);c.scale(w/300,w/300*squash);c.globalAlpha=U(alpha);const p=P[k],oak='#97785d',dark='#2f2d3b',sheet='#fbf8f2',linen='#dfd7cd',brass='#cfb48a';const box=(a,b,ww,hh,top,bottom,rad=4)=>{const gr=c.createLinearGradient(a,b,a,b+hh);gr.addColorStop(0,top);gr.addColorStop(1,bottom);c.fillStyle=gr;c.beginPath();c.roundRect(a,b,ww,hh,rad);c.fill();c.strokeStyle=bottom;c.lineWidth=1.1;c.stroke()};const poly=(pts,a,b)=>{const gr=c.createLinearGradient(-120,-60,130,70);gr.addColorStop(0,a);gr.addColorStop(1,b);c.fillStyle=gr;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.strokeStyle=b;c.lineWidth=1;c.stroke()};
 c.fillStyle='#11131d20';c.beginPath();c.ellipse(0,48,132,14,0,0,TAU);c.fill();
 box(-134,-82,26,118,oak,dark,10);box(-134,20,264,16,oak,dark,4);box(-126,34,10,18,oak,dark,3);box(113,34,10,18,oak,dark,3);
 poly([[-126,-10],[-90,-45],[144,-45],[112,-10]],'#efebe5','#cbc1b5');box(-126,-10,238,38,sheet,linen,10);box(-64,-42,176,31,'#f6f0e6','#b7ad9f',7);for(let j=0;j<11;j++){c.strokeStyle='#8d839366';c.lineWidth=1.2;c.beginPath();c.moveTo(-60+j*16,-7);c.quadraticCurveTo(-56+j*16,4,-64+j*16,20);c.stroke();}
 box(113,-14,17,52,'#d9d1c7','#8a8190',5);box(-100,-94,202,18,'#ddd1c0','#746858',8);box(-92,-76,186,34,'#f7f1e7','#c7beb2',10);
 pillow(c,-84,-23,90,k,0,-.1,.88);pillow(c,-28,-20,78,k,1,.04,.84);c.fillStyle='#d7c7a1';c.beginPath();c.roundRect(76,-66,18,8,2);c.fill();c.strokeStyle='#6f5c44';c.lineWidth=1;c.stroke();
 if(canopy){for(const xx of [-132,130])box(xx-3,-162,7,202,'#d7c4a8',dark,3);box(-139,-164,278,10,'#e4d7bf','#8f7b62',3);for(const side of [-1,1]){const xx=side*132;poly([[xx,-152],[xx-side*68,-152],[xx-side*26,-70],[xx,-18]],'#f4eef0bb','#cabfd244');}}
 })}
function moon(c,x,y,r,k,a){scope(c,()=>{c.translate(x,y);c.globalAlpha=U(a);let gr=moonGlowGrad(c,k);c.save();c.scale(r*1.7,r*1.7);c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore();gr=c.createRadialGradient(-r*.25,-r*.35,1,0,0,r);gr.addColorStop(0,'#fff5d8');gr.addColorStop(.75,'#e0d9cf');gr.addColorStop(1,'#8f99bd');c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.save();c.clip();for(let i=0;i<28;i++){c.fillStyle='#707f9d24';c.beginPath();c.ellipse((R(i,2)-.5)*r*1.7,(R(i,3)-.5)*r*1.7,r*(.05+R(i,4)*.15),r*(.04+R(i,5)*.10),R(i,6)*TAU,0,TAU);c.fill()}c.restore()})}
// Dream manifestations: original sprite silhouettes, shaded fabric, furniture and moonlit architecture.
const dreamFamily=[assetUrl("sprites/00-ah-pen.webp"), assetUrl("sprites/01-pen-ah.webp"), assetUrl("sprites/02-kujipen.webp"), assetUrl("sprites/03-scoopen.webp"), assetUrl("sprites/04-penman.webp"), assetUrl("sprites/05-pendy.webp"), assetUrl("sprites/06-pengu.webp"), assetUrl("sprites/07-pengy.webp"), assetUrl("sprites/08-pinkypen.webp")].map(uri=>{const im=typeof Image==='undefined'?{}:new Image();im.src=uri;return im});
function dreamStar(c,x,y,r,k,a=1,angle=0){if(r<=0||a<=0)return;scope(c,()=>{c.translate(x,y);c.rotate(angle);c.globalAlpha*=U(a);const g=starGlowGrad(c,k);c.save();c.scale(r*2.4,r*2.4);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();c.fillStyle=P[k][3];c.beginPath();for(let j=0;j<8;j++){const t=j*Math.PI/4-Math.PI/2,d=j%2?r*.17:r;j?c.lineTo(Math.cos(t)*d,Math.sin(t)*d):c.moveTo(Math.cos(t)*d,Math.sin(t)*d)}c.closePath();c.fill()})}
function crescent(c,x,y,r,k,a){if(a<=0||r<=0)return;scope(c,()=>{c.translate(x,y);c.globalAlpha*=U(a);const gr=c.createRadialGradient(-r*.4,-r*.3,1,0,0,r*1.1);gr.addColorStop(0,'#fff6df');gr.addColorStop(.6,'#d9c7a8');gr.addColorStop(1,'#777a9d');c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,TAU);c.arc(r*.46,-r*.22,r*.83,0,TAU,true);c.fill('evenodd');c.strokeStyle='#fff1c8aa';c.lineWidth=.9;c.stroke()})}
function dreamDust(c,x,y,w,h,k,a,age,seed){if(a<=0)return;for(let i=0;i<5+k*3;i++){const q=(R(i,seed)+age*(.25+.16*R(i,seed+5)))%1,xx=x+(R(i,seed+1)-.5)*w+Math.sin(q*TAU+i)*12,yy=y+(R(i,seed+2)-.5)*h-q*19;dreamStar(c,xx,yy,1.4+R(i,seed+3)*(3+k*.7),k,a*Math.sin(q*Math.PI),i*.6+age*.4)}}
function dreamBox(c,x,y,w,h,a,b,r=4){const g=c.createLinearGradient(x,y,x+w*.16,y+h);g.addColorStop(0,a);g.addColorStop(.38,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.strokeStyle=b+'99';c.lineWidth=.8;c.stroke()}
function dreamPoly(c,pts,a,b){const g=c.createLinearGradient(pts[0][0],pts[0][1],pts[2][0],pts[2][1]);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.strokeStyle=b+'88';c.lineWidth=.8;c.stroke()}
const furnitureCache=new Map();
function furnitureTexture(k,type){const key=k+':'+type;if(furnitureCache.has(key))return furnitureCache.get(key);const can=document.createElement('canvas');can.width=480;can.height=320;const c=can.getContext('2d'),p=P[k];c.translate(240,160);c.scale(1.35,1.35);
 const metal='#8d8ea0',dark='#2d2938',walnut='#8f7157',linen='#f6f2ea',cream='#fbf8f3',shadow='#12152228';
 const badge=(x,y,w=18,h=7)=>{const g=c.createLinearGradient(x,y,x+w,y);g.addColorStop(0,'#d8c8a0');g.addColorStop(.5,'#fff1cc');g.addColorStop(1,'#b99a62');c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,2.5);c.fill();c.strokeStyle='#735f3f';c.lineWidth=1;c.stroke();};
 const tuft=(x,y,w,h,cols,rows)=>{for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const xx=x+w*(i+.5)/cols,yy=y+h*(j+.5)/rows;c.fillStyle='#6f688455';c.beginPath();c.arc(xx,yy,2.2,0,TAU);c.fill();c.strokeStyle='#ffffff35';c.beginPath();c.moveTo(xx-7,yy-3);c.quadraticCurveTo(xx,yy+2,xx+7,yy-3);c.stroke();}};
 if(type==='mattress'){
  const gr=c.createLinearGradient(-148,-78,128,48);gr.addColorStop(0,cream);gr.addColorStop(.55,linen);gr.addColorStop(1,'#d8d4cf');
  dreamPoly(c,[[-148,-24],[-118,-70],[148,-70],[118,-24]],'#fdfaf5','#cbc6c1');
  dreamPoly(c,[[118,-24],[148,-70],[148,10],[118,48]],'#ddd7d1','#aaa4a0');
  c.fillStyle=gr;c.beginPath();c.roundRect(-148,-24,266,74,16);c.fill();c.strokeStyle='#8b8794';c.lineWidth=2.4;c.stroke();
  scope(c,()=>{c.beginPath();c.roundRect(-148,-24,266,74,16);c.clip();const shade=c.createRadialGradient(-40,-18,10,14,8,175);shade.addColorStop(0,'#ffffff88');shade.addColorStop(.6,'#ffffff00');shade.addColorStop(1,'#9f96a355');c.fillStyle=shade;c.fillRect(-160,-80,320,150);for(let i=0;i<2100;i++){c.fillStyle=i%2?'#ffffff18':'#2d2a3d10';c.fillRect(-150+R(i,2)*300,-24+R(i,3)*75,1,.8)}});
  tuft(-134,-12,242,48,6,2);c.strokeStyle='#ebe4dc';c.lineWidth=2.4;for(const y of [-5,18,40]){c.beginPath();c.moveTo(-132,y);c.lineTo(103,y);c.stroke()}badge(85,-8,16,7);
 }else if(type==='sofa'||type==='chair'){
  const chair=type==='chair',w=chair?76:150,seatH=chair?30:32,backH=chair?82:92;const shell=chair?'#e7ebef':p[1],accent=chair?'#6e7688':p[2];
  c.fillStyle=shadow;c.beginPath();c.ellipse(0,58,w*.72,14,0,0,TAU);c.fill();
  if(chair){
   dreamBox(c,-15,34,30,9,walnut,dark,4);for(const sx of [-1,1]){dreamBox(c,sx*18-3,42,6,26,metal,dark,3);dreamBox(c,sx*36-3,6,6,56,metal,dark,3);}dreamBox(c,-52,-8,104,64,shell,accent,28);dreamBox(c,-44,-2,88,48,'#fafbfd','#c7ccd7',24);dreamBox(c,-48,-56,96,62,shell,accent,24);pillow(c,0,-18,54,k,0,0,.96);badge(23,22,14,6);
  }else{
   dreamBox(c,-w+6,46,16,18,walnut,dark,3);dreamBox(c,w-22,46,16,18,walnut,dark,3);dreamBox(c,-w,-54,w*2,backH,shell,accent,20);dreamBox(c,-w+10,18,w*2-20,14,'#736f7b',dark,5);
   const modules=3,sw=(2*w-44)/modules;for(let j=0;j<modules;j++){const x=-w+22+j*sw;dreamBox(c,x,-46,sw-8,56,'#f9f6f1','#cbc5bd',14);dreamBox(c,x-2,4,sw-4,seatH,'#f5f2ec','#8f8795',11);tuft(x+8,-32,sw-22,30,2,2);}dreamBox(c,-w-3,-12,28,58,'#f3eee7','#90889a',14);dreamBox(c,w-25,-12,28,58,'#f3eee7','#90889a',14);pillow(c,-w*.47,-8,52,k,0,-.2,.92);pillow(c,w*.44,-7,52,k,0,.16,.92);badge(w-39,20,18,7);
  }
 }else if(type==='frame'){
  const brass='#c7b089',oak='#9c7a58',slat='#d8c7ad';c.fillStyle=shadow;c.beginPath();c.ellipse(-10,48,120,13,0,0,TAU);c.fill();
  dreamBox(c,-146,14,250,14,oak,dark,4);for(const x of [-142,96,137,-102])dreamBox(c,x,x<0?18:(x>120?-28:18),10,26,oak,dark,3);
  dreamPoly(c,[[-148,14],[-105,-36],[144,-36],[101,14]],'#5a5364','#82798c');for(let j=0;j<8;j++){const x=-136+j*30;dreamPoly(c,[[x,12],[x+44,-31],[x+55,-31],[x+11,12]],slat,dark)}
  dreamBox(c,-150,-78,18,108,oak,dark,6);dreamBox(c,-108,-108,16,88,oak,dark,6);dreamPoly(c,[[-147,-78],[-106,-108],[-106,-42],[-147,-12]],'#e7ddd0','#a29184');for(let i=0;i<5;i++){c.strokeStyle=brass;c.lineWidth=1.5;c.beginPath();c.moveTo(-144,-65+i*11);c.lineTo(-110,-92+i*11);c.stroke();}dreamBox(c,102,-18,12,50,oak,dark,6);dreamBox(c,139,-54,12,48,oak,dark,6);badge(-136,-93,16,7);
 }else if(type==='wardrobe'){
  const body='#cec5bb',trim='#7b6e68';c.fillStyle=shadow;c.beginPath();c.ellipse(0,95,86,14,0,0,TAU);c.fill();dreamBox(c,-82,-114,164,212,body,dark,8);dreamBox(c,-75,-106,74,186,'#f3eee7','#918899',6);dreamBox(c,1,-106,74,186,'#f3eee7','#918899',6);for(const d of [-1,1]){dreamBox(c,d*40-24,-92,48,156,'#fffaf4','#c7c0b4',4);dreamBox(c,d*11-2,-12,4,26,'#d6bd8f','#7d6746',2);}dreamBox(c,-90,-121,180,14,'#ead8bc',trim,4);dreamBox(c,-88,82,176,16,'#ae9b83',dark,4);badge(43,-95,18,7);
 }
 furnitureCache.set(key,can);return can;}
function furniture(c,type,x,y,w,k,angle=0,alpha=1,squash=1){if(alpha<=0||w<=0)return;scope(c,()=>{c.translate(x,y);c.rotate(angle);c.scale(1,squash);c.globalAlpha*=U(alpha);c.drawImage(furnitureTexture(k,type),-w/2,-w/3,w,w*2/3)})}
function dreamGateway(c,x,y,r,k,t,a,tier=0){if(a<=0||r<=0)return;scope(c,()=>{c.translate(x,y);c.globalAlpha*=U(a);cloud(c,0,0,r*2,r*2.1,k,.55,31);const h=r*1.55;const outline=()=>{c.beginPath();c.moveTo(-r,h*.73);c.lineTo(-r,-h*.15);c.bezierCurveTo(-r,-h*1.04,r,-h*1.04,r,-h*.15);c.lineTo(r,h*.73);c.closePath()};outline();const gr=c.createLinearGradient(0,-h,0,h);gr.addColorStop(0,'#14172f');gr.addColorStop(.55,P[k][2]);gr.addColorStop(1,P[k][4]+'28');c.fillStyle=gr;c.fill();scope(c,()=>{outline();c.clip();moon(c,r*.3,-h*.44,r*.29,k,.78);dreamDust(c,0,-h*.15,r*1.9,h*1.4,k,.65,t,34);cloud(c,0,h*.55,r*2,r*.65,k,.75,12);cloud(c,-r*.45,h*.15,r*1.2,r*.45,k,.55,4)});outline();c.strokeStyle=P[k][1];c.lineWidth=3+tier*1.5;c.stroke();outline();c.strokeStyle=P[k][3]+'bb';c.lineWidth=1.1;c.stroke();if(tier>=2){for(const d of [-1,1]){dreamBox(c,d*r-4,-h*.25,8,h*.98,P[k][3],P[k][2],3);for(let j=0;j<4;j++)dreamStar(c,d*r,-h*.22+j*h*.24,3+tier,k,.9,j)}crescent(c,0,-h*.76,r*.24,k,1)}dreamDust(c,0,-h*.1,r*2.8,h*1.7,k,.6,t,63)})}
function paradePen(c,x,y,w,k,id,dir,u,alpha,seed){const im=dreamFamily[id];if(!im?.complete||!im.naturalWidth||alpha<=0)return;scope(c,()=>{c.translate(x,y);const bob=Math.sin(u*TAU*2),sy=1-.11*Math.abs(bob);c.scale(dir,1);if([1,5,7].includes(id))c.scale(-1,1);c.rotate(.085*Math.sin(u*TAU*2));c.scale(1/sy,sy);const h=w*im.naturalHeight/im.naturalWidth;c.globalAlpha*=U(alpha);if(k>=2){cloud(c,0,0,w*1.25,h*.8,k,.45,seed);c.shadowColor=P[k][4];c.shadowBlur=6+k*2;}c.drawImage(im,-w/2,-h/2,w,h);c.shadowBlur=0; });}
function dreamBubble(c,x,y,r,k,a,t,nightmare=false){if(a<=0||r<=0)return;scope(c,()=>{c.translate(x,y);c.globalAlpha*=U(a);const path=()=>{c.beginPath();c.ellipse(0,0,r,r*1.10,0,0,TAU)};path();const gr=c.createRadialGradient(-r*.22,-r*.32,r*.06,0,0,r*1.12);gr.addColorStop(0,nightmare?'#23233a55':'#d5d1f009');gr.addColorStop(.55,nightmare?'#40365766':'#9fbfe914');gr.addColorStop(.83,P[k][1]+'26');gr.addColorStop(1,P[k][4]+'94');c.fillStyle=gr;c.fill();scope(c,()=>{path();c.clip();if(nightmare){moon(c,r*.38,-r*.47,r*.22,k,.55);cloud(c,0,r*.52,r*1.8,r*.55,k,.72,4);cloud(c,-r*.35,-r*.5,r*1.2,r*.4,k,.43,12)}dreamDust(c,0,0,r*1.9,r*2,k,.52,t,71)});for(let j=0;j<3;j++){const gr=c.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,P[k][4]+'00');gr.addColorStop(.27,P[k][0]+'bb');gr.addColorStop(.48,P[k][3]+'aa');gr.addColorStop(.7,P[k][4]+'66');gr.addColorStop(1,P[k][2]+'00');c.strokeStyle=gr;c.lineWidth=j===0?1.9:1;c.beginPath();c.ellipse(0,0,r*(1-j*.025),r*1.10*(1-j*.025),0,-2.95+j*.15,2.7-j*.23);c.stroke()}c.strokeStyle='#ffffff77';c.lineWidth=2;c.beginPath();c.ellipse(-r*.12,-r*.10,r*.83,r*.84,-.4,-2.6,-1.75);c.stroke()})}
// Cached, self-contained dreamscape textures. Geometry is purely visual.
const cinematicSky=[assetUrl("materials/dream-sky-1.webp"), assetUrl("materials/dream-sky-2.webp"), assetUrl("materials/dream-sky-3.webp"), assetUrl("materials/dream-sky-4.webp")].map(src=>{const im=typeof Image==='undefined'?{}:new Image();im.src=src;return im});
const cinematicCache=new Map();
function dreamScene(t,k){
 const key=t+':'+k,im=cinematicSky[t];if(cinematicCache.has(key))return cinematicCache.get(key);
 const can=document.createElement('canvas');can.width=1280;can.height=640;const c=can.getContext('2d'),w=1280,h=640;
 const grad=(x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const [a,b] of stops)g.addColorStop(a,b);return g};
 const fill=(pts,g)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=g;c.fill()};
 const glint=(x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,230,188,${a})`);g.addColorStop(.22,`rgba(239,200,169,${a*.32})`);g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const sky=()=>{if(im.complete&&im.naturalWidth)c.drawImage(im,0,0,w,h);else{c.fillStyle=grad(0,0,0,h,[[0,'#111c39'],[1,'#8c83aa']]);c.fillRect(0,0,w,h);moon(c,w*.72,h*.24,70+t*15,k,1)}};
 const arch=(x,y,ww,hh)=>{c.beginPath();c.moveTo(x-ww/2,y+hh);c.lineTo(x-ww/2,y+ww*.38);c.bezierCurveTo(x-ww/2,y-ww*.12,x+ww/2,y-ww*.12,x+ww/2,y+ww*.38);c.lineTo(x+ww/2,y+hh);c.closePath()};
 const brass=grad(0,0,w,130,[[0,'#695671'],[.27,'#c6ad8d'],[.5,'#f0d8b8'],[.77,'#a58d78'],[1,'#5e5069']]);
 const pillar=(x,y,ww,hh)=>{c.fillStyle=grad(x-ww/2,y,x+ww/2,y,[[0,'#302b4a'],[.18,'#6f627e'],[.45,'#e0caba'],[.64,'#b4a0ac'],[1,'#49415c']]);c.fillRect(x-ww/2,y,ww,hh);for(let j=1;j<6;j++){c.fillStyle='#2b254b33';c.fillRect(x-ww/2+ww*j/6,y+12,1.7,hh-24);c.fillStyle='#fff4de40';c.fillRect(x-ww/2+ww*j/6+2,y+12,1,hh-24)}for(const yy of [y,y+hh-13]){c.fillStyle=brass;c.fillRect(x-ww*.68,yy,ww*1.36,13);c.fillStyle='#f4dfc566';c.fillRect(x-ww*.68,yy,ww*1.36,2)}};
 const curtain=(x,y,ww,hh,side)=>{scope(c,()=>{c.translate(x,y);c.scale(side,1);const g=grad(0,0,ww,0,[[0,'#211e3f'],[.22,'#756487'],[.45,'#b2a0bf'],[.72,'#63536f'],[1,'#32273f']]);fill([[0,0],[ww,0],[ww*.48,hh*.48],[ww*.86,hh],[0,hh]],g);for(let j=0;j<24;j++){const q=j/24,X=ww*q;const a=grad(X,0,X+ww/24,0,[[0,'#221b3944'],[.5,'#e7cae855'],[1,'#2c203744']]);c.beginPath();c.moveTo(X,0);c.bezierCurveTo(X*.9,hh*.32,X*.42,hh*.45,X*.75,hh*.64);c.quadraticCurveTo(X*.8,hh*.86,X*.86,hh);c.lineTo(X*.86+ww/24,hh);c.bezierCurveTo(X*.72+ww/24,hh*.65,X*.50+ww/24,hh*.46,X+ww/24,0);c.closePath();c.fillStyle=a;c.fill()}c.strokeStyle='#d6b990';c.lineWidth=4;c.beginPath();c.moveTo(0,hh*.53);c.quadraticCurveTo(ww*.26,hh*.58,ww*.49,hh*.51);c.stroke();c.fillStyle=brass;c.beginPath();c.ellipse(ww*.42,hh*.59,5,14,0,0,TAU);c.fill()})};
 sky();
 if(t<3){
  // Open moonlit windows, deep shadowed panelling, velvet drapery, polished floor.
  const openings=t===0?[[640,390]]:t===1?[[320,270],[640,310],[960,270]]:[[218,250],[499,250],[780,250],[1061,250]];
  const wall=grad(0,0,0,470,[[0,'#201f39'],[.35,'#51435f'],[.76,'#7b687f'],[1,'#42394d']]);
  c.fillStyle=wall;c.beginPath();c.rect(0,0,w,493);for(const [x,ww] of openings){c.moveTo(x-ww/2,471);c.lineTo(x-ww/2,66+ww*.38);c.bezierCurveTo(x-ww/2,66-ww*.12,x+ww/2,66-ww*.12,x+ww/2,66+ww*.38);c.lineTo(x+ww/2,471);c.closePath()}c.fill('evenodd');
  for(const [x,ww] of openings){arch(x,66,ww,405);c.lineWidth=13;c.strokeStyle='#251d38';c.stroke();arch(x,66,ww,405);c.lineWidth=5;c.strokeStyle=brass;c.stroke();arch(x,66,ww-17,405);c.lineWidth=1.6;c.strokeStyle='#f5dcbba0';c.stroke();if(t<2){scope(c,()=>{arch(x,66,ww-14,405);c.clip();c.strokeStyle='#c3b3ba77';c.lineWidth=3;c.beginPath();c.moveTo(x,50);c.lineTo(x,471);c.moveTo(x-ww/2,283);c.lineTo(x+ww/2,283);c.stroke()})}}
  for(const x of (t===0?[105,1175]:t===1?[130,480,800,1150]:[72,359,640,921,1208])){pillar(x,36,t===2?37:28,447);if(t>0){glint(x,217,66,.36);c.fillStyle=brass;c.fillRect(x-9,219,18,4);c.fillStyle='#fff0ca';c.beginPath();c.ellipse(x,208,5,11,0,0,TAU);c.fill()}}
  for(let y of [28,43,474,486]){c.fillStyle=brass;c.fillRect(0,y,w,y===43?3:5)}
  curtain(t===0?416:90,44,t===0?110:128,445,1);curtain(t===0?864:1190,44,t===0?110:128,445,-1);
  if(t>=1){const r=t===1?100:138,yy=84;glint(640,yy+32,r*1.7,.55);c.strokeStyle=brass;c.lineWidth=3;c.beginPath();c.moveTo(640,0);c.lineTo(640,yy+55);c.stroke();for(let j=0;j<14;j++){let a=j*TAU/14,xx=640+Math.cos(a)*r,y=yy+Math.sin(a)*r*.2;c.beginPath();c.moveTo(640,yy+38);c.bezierCurveTo(640+(xx-640)*.65,yy+48,xx,y+25,xx,y);c.stroke();glint(xx,y,23,.46);c.fillStyle='#fff0d4';c.beginPath();c.ellipse(xx,y-5,3,9,0,0,TAU);c.fill();fill([[xx-3,y+9],[xx+3,y+9],[xx,y+24]],'#e6d8e1a0')}}
  c.fillStyle=grad(0,490,0,640,[[0,'#36334d'],[.37,'#706176'],[1,'#352e49']]);c.fillRect(0,490,w,150);for(let j=-13;j<=13;j++){c.strokeStyle='#c9b2a332';c.lineWidth=1;c.beginPath();c.moveTo(640+j*34,490);c.lineTo(640+j*112,640);c.stroke()}for(let j=0;j<8;j++){let y=490+150*(j/7)**1.8;c.strokeStyle='#c9b2a32c';c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  for(const [x,ww] of openings){fill([[x-ww*.42,486],[x+ww*.42,486],[x+ww*.85,640],[x-ww*.85,640]],grad(0,486,0,640,[[0,'#aab6df38'],[1,'#b6b5de05']]));}
  scope(c,()=>{c.translate(640,553);c.scale(1,.24);c.fillStyle='#251f3f';c.beginPath();c.ellipse(0,0,330,125,0,0,TAU);c.fill();for(let j=0;j<5;j++){c.strokeStyle=j%2?'#b8a0bf77':'#d8bd9499';c.lineWidth=j===0?5:2;c.beginPath();c.ellipse(0,0,325-j*8,119-j*9,0,0,TAU);c.stroke()}});
  bed(c,640,473,[300,365,435][t],k,1,0,1,t===2);if(t===0){furniture(c,'chair',280,511,151,k,0,.98);dreamBox(c,936,490,74,47,'#c9a99b','#5f5065');glint(973,457,75,.55);dreamPoly(c,[[955,420],[991,420],[1006,450],[940,450]],'#f4d5a6','#ae8c7e');}else{furniture(c,'sofa',300,523,220+t*18,k,0,.98);furniture(c,'chair',1010,510,170,k,0,.98);}
 }else{
  // Suspended temples, layered rocky silhouettes and cloudbanks.
  const island=(x,y,s,i)=>{scope(c,()=>{c.translate(x,y);c.scale(s,s);const rock=grad(-80,-12,90,100,[[0,'#aaa0bc'],[.25,'#6f718d'],[.6,'#41445f'],[1,'#292b49']]);const outline=[[-118,0],[-91,-11],[-65,-3],[-30,-16],[12,-8],[38,-12],[81,-3],[120,5],[78,39],[54,63],[21,104],[-3,76],[-30,96],[-52,52],[-92,33]];fill(outline,rock);for(let j=0;j<22;j++){const xx=-100+R(j,i+4)*200,yy=R(j,i+22)*46;fill([[xx,-2],[xx+12,yy],[xx+5,yy+16],[xx-9,5]],j%2?'#b9b2d127':'#181b393b')};c.fillStyle=grad(0,-12,0,9,[[0,'#c9c2dc'],[1,'#77738d']]);c.fillRect(-101,-11,202,15);for(let j=0;j<4;j++){const xx=-66+j*44;pillar(xx,-95,12,86)}fill([[-99,-96],[0,-146],[99,-96]],grad(-90,-146,80,-96,[[0,'#f0d6c0'],[.5,'#b4a0c2'],[1,'#554d75']]));c.strokeStyle='#dcc5b0';c.lineWidth=2;c.beginPath();c.moveTo(-99,-96);c.lineTo(0,-146);c.lineTo(99,-96);c.stroke();for(let j=0;j<7;j++){const yy=R(j,i+22)*36;glint(-80+j*26,-23-yy,8,.45)};cloud(c,0,35,236,70,k,.45,i)})};
  for(const [i,a] of [[0,[92,376,.60]],[1,[280,298,.83]],[2,[497,350,.65]],[3,[755,420,.87]],[4,[1080,340,1.02]],[5,[1230,413,.62]]])island(...a,i);
  // Dream doorway and rising staircase, with warm starlight reflected in clouds.
  const x=535,y=400;for(let j=0;j<9;j++){const yy=y+115-j*11,xx=x-100+j*11,ww=173-j*7;fill([[xx-ww/2,yy],[xx+ww/2,yy],[xx+ww/2+10,yy+8],[xx-ww/2+10,yy+8]],grad(0,yy,0,yy+10,[[0,'#dfcdd5'],[1,'#635b80']]));}dreamGateway(c,x,y-32,73,k,.45,.88,3);for(let j=0;j<7;j++)cloud(c,j*218-20,545+Math.sin(j*2)*30,330,116,k,.47,j+30);bed(c,880,487,330,k,.94,-.07,1,true);
 }
 // Film-grain and atmospheric edge fade. Cache only after the texture loads.
 for(let i=0;i<4200;i++){c.fillStyle=i%2?'#ffffff0c':'#080b1b0d';c.fillRect(R(i,42)*w,R(i,43)*h,1.1,1.1)}
 scope(c,()=>{c.globalCompositeOperation='destination-in';c.fillStyle=grad(0,0,w,0,[[0,'#0000'],[.06,'#000'],[.94,'#000'],[1,'#0000']]);c.fillRect(0,0,w,h);c.fillStyle=grad(0,0,0,h,[[0,'#0000'],[.085,'#000'],[.90,'#000'],[1,'#0000']]);c.fillRect(0,0,w,h)});
 if(im.complete&&im.naturalWidth&&cloudArt.every(a=>a.complete&&a.naturalWidth))cinematicCache.set(key,can);return can;
}
function paintDreamRealm(c,f,age,time,view){
 const t=f.realm,k=f.k,scale=Math.min(1,view.width/[800,1010,1190,1348][t],view.height/[450,510,565,620][t]),w=[800,1010,1190,1348][t]*scale,h=[450,510,565,620][t]*scale,x=f.x,base=f.foot,top=base-.7*h,form=E(age/.38),out=1-U((age-f.finalAt-.16)/.85),a=form*out; // v38.11: anchored to the cast point (f.x, f.foot) — the old view clamps made the realm slide along the screen edge when the camera moved. Ulti centring (xxRome, 2026-12-26): top = base - .7*h puts the player line (base = f.foot) at 70% from the realm's top / 30% from its bottom (was base - h: player at 0%)
 if(age<0||a<=0)return;
 if(f.epic){ // v38.21 (pack §9.1): the pack realm plate cover-fits the
  // 960x620 zone; fadeIn 0.8 s, dissolve over the final 1.0 s of T.
  const im=packArt['fx-realm'+(t+4)];if(!im?.naturalWidth)return;const bw=960,bh=620,bx=f.x-bw/2,btop=f.foot-.7*bh,ea=E(age/.8)*(age>f.T-1?1-U((age-(f.T-1))/1):1);if(ea<=0)return;const sc=Math.max(bw/im.naturalWidth,bh/im.naturalHeight),dw=im.naturalWidth*sc,dh=im.naturalHeight*sc; // ulti centring: player line at 70% from the plate's top / 30% from its bottom (was f.foot - bh: player at 0%)
  scope(c,()=>{c.globalAlpha=ea*.96;c.beginPath();c.rect(bx,btop,bw,bh);c.clip();c.drawImage(im,bx+(bw-dw)/2,btop+(bh-dh)/2,dw,dh)});
  for(let j=0;j<42;j++){const tw=(R(j,73)+age*(.05+.03*R(j,21)))%1,sx=f.x+(R(j,29)-.5)*bw*.92,sy=btop+bh*(.08+.6*tw);dreamStar(c,sx,sy,1+R(j,31)*2.4,k,ea*(.25+.5*Math.sin(tw*Math.PI)),age*.2+j)}
  cloud(c,f.x,f.foot-8,300,44,k,ea*.4,17);return}
 scope(c,()=>{c.globalAlpha=a*.96;c.drawImage(dreamScene(t,k),x-w/2,top,w,h)});
 // Fine animated dust and softly shifting shafts: scenery stays behind combat.
 for(let j=0;j<3+t;j++){const xx=x+(j-(2+t)/2)*w/(4+t),drift=Math.sin(age*.85+j)*23;scope(c,()=>{const g=c.createLinearGradient(xx,top+35,xx+drift,base);g.addColorStop(0,'#e4dcfa00');g.addColorStop(.30,'#e6deff28');g.addColorStop(1,'#efdfff00');c.globalAlpha=a*.72;c.fillStyle=g;c.beginPath();c.moveTo(xx-5,top+35);c.lineTo(xx+8,top+35);c.lineTo(xx+drift+70,base);c.lineTo(xx+drift-70,base);c.closePath();c.fill()})}
 for(let j=0;j<24+t*10;j++){const q=(R(j,73)+age*(.055+.025*R(j,21)))%1,xx=x+(R(j,29)-.5)*w*.91,yy=top+h*(.10+.73*q);dreamStar(c,xx,yy,1+R(j,31)*2.6+t*.24,k,a*(.2+.45*Math.sin(q*Math.PI)),age*.2+j)}
 for(let j=0;j<3+t;j++)cloud(c,x+(j-(2+t)/2)*w/(3+t)+Math.sin(age*.7+j)*17,base-22-j%2*13,w/(2.4+t*.2),36+t*7,k,a*.33,21+j);
}
// MT2: elliptical dream apertures with an illuminated interior, lens-like rim and orbiting motes.
function dreamfallPortal(c,x,y,r,k,age,a,seed){if(a<=0||r<=0)return;scope(c,()=>{c.translate(x,y);c.scale(1,.34);c.globalAlpha=U(a);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#101733');g.addColorStop(.58,'#4b436d');g.addColorStop(.80,'#9e91c4a0');g.addColorStop(.92,'#e6d9f2cc');g.addColorStop(1,'#f7ebd300');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();scope(c,()=>{c.beginPath();c.arc(0,0,r*.76,0,TAU);c.clip();const im=cinematicSky[Math.min(3,Math.max(0,k-2))];if(im.complete&&im.naturalWidth)c.drawImage(im,-r,-r,r*2,r*2)});for(let j=0;j<3;j++){c.strokeStyle=['#eadfffaf','#a6d0e0a0','#f3dbb4c0'][j];c.lineWidth=[2.5,1.5,1][j];c.beginPath();c.arc(0,0,r*(.84+j*.075),age*(j%2?1:-1)*1.7+j,age*(j%2?1:-1)*1.7+j+TAU*(.78+j*.07));c.stroke()}for(let j=0;j<8+k*2;j++){const ang=j*TAU/(8+k*2)+age*.85;dreamStar(c,Math.cos(ang)*r*.93,Math.sin(ang)*r*.93,2+k*.3,k,a*.62,ang)}})}
function dreamfallTrail(c,x,y,drop,sz,k,u,a,seed){if(a<=0||u<0||u>1)return;const head=y-drop,top=y-(150+k*23),len=Math.max(5,head-top);scope(c,()=>{const g=c.createLinearGradient(0,top,0,head);g.addColorStop(0,'#d6cbff00');g.addColorStop(.22,'#bfafe52c');g.addColorStop(.8,'#b4cde56a');g.addColorStop(1,'#fff2df00');c.globalAlpha=a*.68;c.fillStyle=g;c.beginPath();c.moveTo(x-sz*.12,top);c.bezierCurveTo(x-sz*.34,top+len*.35,x-sz*.48,head-25,x-sz*.39,head);c.lineTo(x+sz*.39,head);c.bezierCurveTo(x+sz*.48,head-25,x+sz*.34,top+len*.35,x+sz*.12,top);c.closePath();c.fill();for(let i=0;i<6+k;i++){const xx=x+(R(i,seed)-.5)*sz*.85,yy=top+R(i,seed+1)*len;c.strokeStyle=i%2?'#d4e4ff88':'#ffe6c3a0';c.lineWidth=.8+R(i,seed+2)*1.5;c.beginPath();c.moveTo(xx,yy-15-u*35);c.quadraticCurveTo(xx+Math.sin(i+u*8)*8,yy,xx,yy+9);c.stroke()}})}
function dreamfallBurst(c,x,y,age,k,sz,seed){if(age<0||age>.60)return;const q=U(age/.60),a=(1-q)**1.65,r=12+sz*.83*E(q);cloud(c,x,y+9,r*1.6,Math.max(15,r*.38),k,a*.62,seed);for(let i=0;i<2+(k>=3?1:0);i++){const z=U((age-i*.065)/.50);if(age<i*.065)continue;halo(c,x,y+12,10+sz*(.54+i*.12)*E(z),.24+i*.09,k,a*(.81-i*.18),seed+i)};scope(c,()=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff0d9ba');g.addColorStop(.28,'#d5c2ff48');g.addColorStop(1,'#0000');c.globalAlpha=a*.58;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)});for(let i=0;i<7+k*2;i++){const ang=i*2.399+seed,dd=r*(.38+.65*R(i,seed+6));dreamStar(c,x+Math.cos(ang)*dd,y+Math.sin(ang)*dd*.50-q*29,2+k*.42+R(i,seed+2)*2,k,a*.86,ang+q);if(i%2===0)feather(c,x+Math.cos(ang)*dd*.9,y+Math.sin(ang)*dd*.45-q*37,10+k,ang+q*2,k,a*.74)}}

// Sweet Dreams: separate dream scenery behind target and translucent foreground.
function nightmareArc(c,x,y,r,aspect,angle,start,end,k,a,width=2){
 if(a<=0||r<1)return;
 scope(c,()=>{c.translate(x,y);c.rotate(angle);c.scale(1,aspect);const gr=c.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,'#c1b7ea00');gr.addColorStop(.23,P[k][4]+'85');gr.addColorStop(.52,'#fff0d5');gr.addColorStop(.78,P[k][1]+'a0');gr.addColorStop(1,'#c1b7ea00');c.globalAlpha=U(a);c.strokeStyle=gr;c.lineCap='round';c.lineWidth=width;c.beginPath();c.arc(0,0,r,start,end);c.stroke();c.globalAlpha*=.28;c.lineWidth=width*3.5;c.stroke()});
}
function nightmareVFX(c,f,age,time,x,y,back,overlap=1){
 if(age<0||age>=f.life)return;const k=f.k,s=f.visStage||f.stage,seed=f.seed;
 const radius=(68+k*12)*[.94,1.30,1.56][s-1],first=f.times[0],end=f.finalAt;
 const beat=f.beats.at(-1),pulse=beat?Math.exp(-Math.max(0,time-beat.time)*18):0;
 const tail=Math.max(0,age-end),done=age>=end,form=E(age/Math.max(.07,Math.min(.19,first))),fade=overlap*form*(1-U(tail/(s===3?.68:.46)));
 const collapse=s===3?1-.88*E((age-end+.16)/.16):1;
 const r=Math.max(4,radius*collapse*(.98+.045*pulse)),cy=y-radius*(s===1?.08:.25)*collapse;
 if(fade<=0)return;
 if(back){
  if(s===1){cloud(c,x,cy+radius*.20,radius*2.7,radius*1.38,k,fade*.72,seed);cloud(c,x,cy-radius*.35,radius*1.78,radius*.8,k,fade*.35,seed+5);return;}
  if(done&&s===3)return;
  scope(c,()=>{c.translate(x,cy);c.globalAlpha=fade;
   let gr=c.createRadialGradient(-r*.2,-r*.3,r*.08,0,0,r*1.25);gr.addColorStop(0,s===3?'#403154bb':'#56577b85');gr.addColorStop(.72,'#393456bb');gr.addColorStop(1,'#1a203200');c.fillStyle=gr;c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);
   c.beginPath();c.ellipse(0,0,r,r*1.07,0,0,TAU);c.clip();const im=cinematicSky[Math.min(3,Math.max(0,k-2)+(s===3?1:0))];if(im.complete&&im.naturalWidth){c.globalAlpha=fade*(s===3?.86:.76);const scale=Math.max(r*2/im.naturalWidth,r*2.14/im.naturalHeight);const iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;c.drawImage(im,-iw/2,-ih/2,iw,ih)}
   c.globalAlpha=fade*.8;gr=c.createRadialGradient(0,0,0,0,0,r*1.04);gr.addColorStop(0,'#1d23302a');gr.addColorStop(.72,'#21243d05');gr.addColorStop(1,'#1b182f9c');c.fillStyle=gr;c.fillRect(-r,-r*1.1,2*r,2.2*r);
   cloud(c,-r*.22+Math.sin(age*1.4)*r*.12,r*.62,r*1.8,r*.55,k,fade*.53,seed+8);
   cloud(c,r*.3,-r*.56,r*1.22,r*.42,k,fade*.30,seed+11);
   for(let i=0;i<8+k*2;i++){const a=R(i,seed+7)*TAU+age*.25,d=r*(.35+.53*R(i,seed+9));dreamStar(c,Math.cos(a)*d,Math.sin(a)*d,1.5+R(i,seed+12)*2.5,k,fade*.65,a)}
  });
  cloud(c,x,cy+r*.86,r*2.15,r*.45,k,fade*.55,seed+15);return;
 }
 if(s===1){
  halo(c,x,y+radius*.35,radius*(.56+.35*form),.26,k,fade*.8,seed);
  crescent(c,x-radius*.48,cy-radius*.63,15+k*3,k,fade*.92);
  for(let i=0;i<6+k;i++){const a=i*TAU/(6+k)+age*2.4,rr=radius*(.70+.11*Math.sin(i*2));dreamStar(c,x+Math.cos(a)*rr,cy+Math.sin(a)*rr*.66,3+k*.52,k,fade*.84,a);if(i%2===0)feather(c,x+Math.cos(a+.6)*rr,cy+Math.sin(a+.6)*rr*.72,12+k*1.6,a,k,fade*.76)}
  nightmareArc(c,x,cy,radius*.91,.69,-.27,age*2,age*2+Math.PI*1.38,k,fade*.7,2.1+k*.3);
  for(const b of f.beats.slice(-3)){const z=time-b.time;if(z<.33)halo(c,x,y,12+radius*E(z/.33),.48,k,fade*(1-z/.33)*.72,seed+b.i)}
  return;
 }
 if(!done||s===2){
  scope(c,()=>{c.translate(x,cy);let gr=c.createRadialGradient(0,0,r*.73,0,0,r*1.13);gr.addColorStop(0,'#e8e1ff00');gr.addColorStop(.77,'#d5c5f330');gr.addColorStop(1,'#d6e7ff00');c.globalAlpha=fade;c.fillStyle=gr;c.beginPath();c.ellipse(0,0,r*1.08,r*1.13,0,0,TAU);c.fill()});
  nightmareArc(c,x,cy,r,1.07,0,-Math.PI,Math.PI,k,fade*.9,2.7+k*.42);
  nightmareArc(c,x,cy,r*.94,1.04,0,-2.83,-1.12,k,fade*.82,2+k*.3);
  for(let i=0;i<(s===3?3:2);i++){const theta=[-.46,.52,-.06][i],a=age*(s===3?4.6:2.4)+i*2.1;nightmareArc(c,x,cy,r*(1.08+i*.05),.30+i*.10,theta,a,a+Math.PI*1.46,k,fade*(.75-i*.12),2+k*.4);const u=a+Math.PI*1.46,rr=r*(1.08+i*.05),dx=Math.cos(u)*rr,dy=Math.sin(u)*rr*(.30+i*.1);dreamStar(c,x+dx*Math.cos(theta)-dy*Math.sin(theta),cy+dx*Math.sin(theta)+dy*Math.cos(theta),4+k*.8,k,fade*.9,a)}
  if(s===3){for(let i=0;i<3+k;i++){const a=age*3.8+i*TAU/(3+k),rr=r*(.75+.22*R(i,seed));feather(c,x+Math.cos(a)*rr,cy+Math.sin(a)*rr*.77,13+k*2,a+Math.PI/2,k,fade*.82)}
   for(let i=0;i<4;i++)scope(c,()=>{c.translate(x,cy);c.rotate(i*TAU/4+age*3.5);const gr=c.createLinearGradient(0,0,r,0);gr.addColorStop(0,'#fff4d7b0');gr.addColorStop(.58,P[k][4]+'96');gr.addColorStop(1,'#cbb9f600');c.strokeStyle=gr;c.globalAlpha=fade*.74;c.lineWidth=2.5+k*.42;c.beginPath();c.moveTo(r,0);c.bezierCurveTo(r*.45,-r*.44,-r*.18,-r*.23,0,0);c.stroke()});
  }
 }
 if(s===3&&done){const q=U(tail/.66),a=(1-q)**1.4*overlap;scope(c,()=>{c.globalAlpha=overlap;dreamfallBurst(c,x,y,tail,k,radius*1.68,seed)});cloud(c,x,y+radius*.14,radius*(.8+1.85*E(q)),radius*(.25+.38*E(q)),k,a*.7,seed+30);for(let i=0;i<3;i++){const z=tail-i*.055;if(z<0||z>.62)continue;const u=E(z/.62),r2=12+radius*(1.22+i*.13)*u;nightmareArc(c,x,y,r2,.56+i*.17,i*.28-.28,0,TAU,k,a*(.9-i*.15),3+k*.53)}for(let i=0;i<12+k*3;i++){const ang=i*2.399+seed,rr=radius*(.24+1.20*E(q))*(.65+.4*R(i,seed));dreamStar(c,x+Math.cos(ang)*rr,y+Math.sin(ang)*rr*.73-q*32,2.5+k*.66+R(i,seed)*2,k,a*.88,ang+q);if(i%3===0)feather(c,x+Math.cos(ang)*rr,y+Math.sin(ang)*rr*.58-q*48,13+k*1.8,ang+q*2,k,a*.78)}
 }
}


// v38.19 (pack §6): B backdrop plates are cover-fit into the captured
// band with both edges feathered — bake the alpha feather once per
// plate (runtime mask equivalent) instead of per frame.
const backdropCache=new Map();
function featheredBackdrop(img){if(!img?.naturalWidth||typeof document==='undefined')return img;if(backdropCache.has(img))return backdropCache.get(img);const can=document.createElement('canvas');can.width=img.naturalWidth;can.height=img.naturalHeight;const c=can.getContext('2d');c.drawImage(img,0,0);c.globalCompositeOperation='destination-out';for(const [y0,y1] of [[0,can.height*.16],[can.height,can.height*.84]]){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,Math.min(y0,y1),can.width,can.height*.16)}backdropCache.set(img,can);return can}

function dreamController(g){const effects=[],{contact}=({contact: nativeContact});let rested=0,restUntil=0,serial=0,shieldHitAt=-Infinity;const combos={6:{step:0,expiry:0},0:{step:0,expiry:0},1:{step:0,expiry:0}},drowsy=new Map();

 const alive=m=>m&&g.enemies.includes(m)&&m.hp>0&&!m.reserved,cy=m=>m.y-m.w*.46;
 // v38.17 (pack §1.1/§1.3): step counts come from the Rev 3 ladders;
 // the combo window is cycle + 1,200 ms of REAL elapsed time — the
 // world-clock expiry alone would stretch inside hit-stop, so a chain
 // is dead when EITHER clock passes its deadline (headless runs, where
 // realTime is frozen, are governed by the world clock as before).
 const count=(slot=6)=>penmanStepCount(g.s.level,slot),stage=(slot=6)=>{const c=combos[slot];return c&&g.time<c.expiry&&(g.realTime||0)<(c.expiryReal??Infinity)?c.step:0};
 function recordOverheal(excess){if(g.s.id!==4||excess<=0)return;rested=Math.min(g.maxHP*.12,rested+excess*.5);restUntil=g.time+8;}
 function absorb(amount){if(g.s.id!==4)return 0;if(g.time>=restUntil)rested=0;rested=Math.min(rested,g.maxHP*.12);const n=Math.min(amount,rested);rested-=n;if(amount>0)shieldHitAt=g.time;return n}
 function reset(){effects.length=0;parts.length=0;debris.length=0;warpPending=false;backdrop=null;pillow=null;pendy=null;glyphs.length=0;rested=0;restUntil=0;shieldHitAt=-Infinity;for(const c of Object.values(combos)){c.step=0;c.expiry=0;c.expiryReal=0;}for(const m of drowsy.keys()){if(m.effect==='sleep'){m.stun=0;m.effect=null;}}drowsy.clear();g.events=g.events.filter(e=>e.kind!=='penman');g.shots=g.shots.filter(b=>!b.dream);}
 const schedule=(at,fn)=>g.events.push({kind:'penman',at,fn});
 function sleep(m,duration){if(!alive(m))return;m.stun=Math.max(m.stun,duration*(m.boss?.5:1));m.effect='sleep';drowsy.set(m,{stacks:0,expiry:g.time+duration+3,resist:g.time+m.stun+3});}
 function lull(m,f){if(!alive(m)||f.lulled.has(m))return;f.lulled.add(m);const old=drowsy.get(m);if(m.effect==='sleep'&&m.stun>0||old&&g.time<old.resist)return;const n=(old&&g.time<old.expiry?old.stacks:0)+1;if(n>=3)sleep(m,.8);else drowsy.set(m,{stacks:n,expiry:g.time+5,resist:0})}
 // v38.18 (pack §1.5/§1.6/§3): sprite particles + break-apart debris,
 // shared by Z now and B/D in later batches. Particles are sprite
 // draws (soft mixes / spark bursts), never code shapes.
 const parts=[],debris=[];let partSerial=0,lastT=g.time;
 const PART_CAP=480,DEBRIS_CAP=140;
 function spawnPart(kind,x,y,o={}){if(parts.length>=PART_CAP)parts.shift();parts.push({kind,x,y,vx:o.vx||0,vy:o.vy||0,age:0,life:o.life||.6,size:o.size||20,rot:o.rot||0,vr:o.vr||0,grav:o.grav||0,drag:o.drag||0,seed:++partSerial,alpha:o.alpha??1})}
 const SOFT_MIX={pillow:{feather:5,cotton:3,wool:1,dust:1},mattress:{feather:2,cotton:4,wool:3,dust:2},sofa:{feather:2,cotton:4,wool:3,dust:3},bolster:{feather:2,cotton:3,wool:3,dust:2},bedframe:{feather:3,cotton:2,wool:1,dust:5},grand:{feather:5,cotton:4,wool:2,dust:4}};
 function softPuff(x,y,material,scale=1,seed=0){const mix=SOFT_MIX[material]||SOFT_MIX.pillow;for(const [kind,n0] of Object.entries(mix)){const n=Math.max(1,Math.round(n0*scale));for(let i=0;i<n;i++){const a=R(i*3+kind.length,seed)*TAU,d=(kind==='dust'?26:12)+R(i,seed+2)*40;spawnPart(kind,x+Math.cos(a)*d*.4,y+Math.sin(a)*d*.25,{vx:Math.cos(a)*Math.min(76,d),vy:Math.sin(a)*d*.5-(kind==='feather'?14:4),life:kind==='dust'?.45:.75+R(i,seed+5)*.35,size:kind==='feather'?23:kind==='dust'?34:30,rot:R(i,seed+7)*TAU,vr:(R(i,seed+9)-.5)*2.4,grav:kind==='feather'?26:kind==='dust'?0:12,drag:2.2,alpha:.9})}}}
 function sparkBurst(x,y,scale=1){spawnPart('spark',x,y,{life:.3,size:110*scale,alpha:.95});for(let i=0;i<4;i++)spawnPart('dust',x+(R(i,3)-.5)*30,y+6,{vx:(R(i,4)-.5)*40,vy:-6,life:.4,size:26,alpha:.5})}
 function spawnDebris(img,x,groundY,w,h,material,seed=0){if(!img?.naturalWidth)return;const n=material==='grand'?6:material==='hard'?4:3;const cols=Math.max(1,Math.ceil(Math.sqrt(n*w/Math.max(1,h)))),rows=Math.ceil(n/cols);let made=0;for(let r=0;r<rows&&made<n;r++)for(let c=0;c<cols&&made<n;c++,made++){if(debris.length>=DEBRIS_CAP)debris.shift();const pw=w/cols,ph=h/rows;debris.push({img,sx:img.naturalWidth*c/cols,sy:img.naturalHeight*r/rows,sw:img.naturalWidth/cols,sh:img.naturalHeight/rows,x:x-w/2+c*pw+pw/2,y:groundY-h+r*ph+ph/2,w:pw,h:ph,vx:(c-(cols-1)/2)*90+(R(made,seed)-.5)*60,vy:-(120+R(made,seed+1)*130),rot:(R(made,seed+2)-.5)*.6,vr:(R(made,seed+3)-.5)*5,age:0,rest:0,restFor:.7+R(made,seed+4)*.4,groundY})}}
 // Ground-zone fall hit test (pack §1.4/§1.13): box anchored to the
 // ground line ({x-w/2, GROUND-46, w, 46} padded 14) — mobs standing
 // on platforms are above it and are never hit by falls.
 function fallTargets(x,w,cap,exclude){return g.enemies.filter(m=>alive(m)&&!exclude?.has(m)&&m.x+m.w/2>=x-w/2-14&&m.x-m.w/2<=x+w/2+14&&m.y>=-60&&m.y-m.w*1.02<=14).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).slice(0,cap)}
 // Ulti centring (xxRome, 2026-12-26) + Penman falling-object fix: Eternal
 // Slumber's hitbox is the circle of radius f.R centred at (f.cx, f.cy) =
 // (player x, f.foot - .4R) — total height 2R split 70% above / 30% below
 // the player line (f.top = foot - 1.4R, f.bottom = foot + .6R). The rain
 // and finale pieces LAND on the player's own line (impactY = f.foot,
 // inside that span) at x inside [cx - R, cx + R].
 // v56.34 (xxRome game-wide range rule): the circle ALONE decides — the
 // old extra clamps (m.y >= f.top, redundant with the circle, and
 // m.y <= f.foot + 14, which silently excluded every mob below the cast
 // line even though the defined circle reaches f.foot + .6R) are gone,
 // so a mob inside the circle under a piece's x-span is paid wherever it
 // stands, including on a lower platform inside the circle. Pieces still
 // LAND on the cast line visually; only the payment gate changed. This
 // replaces the ground-zone fallTargets() for slot 5 only; B (slot 2)
 // and Z keep fallTargets()/dreamfallTargets() unchanged.
 function ultiFallTargets(f,x,w,cap){return g.enemies.filter(m=>alive(m)&&Math.abs(m.x-x)<=w/2+m.w/2&&Math.hypot(m.x-f.cx,hitY(g,m)-f.cy)<=f.R).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).slice(0,cap)}
 // v56.34: D's rain pieces are spaced wider than their hit width at low
 // line counts (stage 1: 4 pieces, 190px spacing, ~156px coverage), so a
 // mob standing in a gap between two pieces — inside the circle, inside
 // the rain span — took NOTHING from the whole cast (the reported
 // "occasionally doesn't hit"). Mirror B's dreamfallTargets gap-fill:
 // an in-circle mob inside the rain span that NO rain piece overlaps is
 // paid by its NEAREST rain piece. hitSet dedupe means it is still paid
 // exactly once, with the full line count.
 function ultiRainGapTargets(f,fall){
  const rain=f.falls.filter(p=>!p.final)
  return g.enemies.filter(m=>{
   if(!alive(m)||f.hitSet.has(m)||Math.abs(m.x-f.cx)>402+m.w/2||Math.hypot(m.x-f.cx,hitY(g,m)-f.cy)>f.R)return false
   const distance=piece=>Math.abs(m.x-piece.x)
   const overlaps=piece=>distance(piece)<=piece.w/2+m.w/2
   if(overlaps(fall))return false
   if(rain.some(overlaps))return false
   return fall===rain.reduce((a,b)=>distance(b)<distance(a)?b:a)
  })
 }
 // Keep direct impacts, including overlapping pieces. Fill gaps with the
 // nearest landing so a stationary mob never takes an extra hit for a miss.
 function dreamfallTargets(f,fall,band){
  return g.enemies.filter(m=>{
   if(!alive(m)||Math.abs(m.x-f.x)>f.range+m.w/2||m.y<f.foot-band||m.y-m.w*1.02>f.foot+14)return false
   const distance=piece=>Math.abs(m.x-piece.x)
   const overlaps=piece=>distance(piece)<=piece.w/2+14+m.w/2
   if(overlaps(fall))return true
   if(f.falls.some(overlaps))return false
   return fall===f.falls.reduce((a,b)=>distance(b)<distance(a)?b:a)
  }).sort((a,b)=>Math.abs(a.x-fall.x)-Math.abs(b.x-fall.x))
 }
 const FAMILY_ASPECT=[1.546,1.509,1.208,0.878,1.584,1.391,1.25,1.25,0.944];
 // v50.37 (xxRome Rules 1-3, converted from distributed parade hits):
 // the FIRST marcher to reach a mob pays the step's full lines
 // (roster strikes of stepAmt/roster) in one hit event; the rest of
 // the parade passes that mob by. Before, each marcher paid 1/roster,
 // so a mob's damage depended on how many marchers reached it.
 function marcherHit(f,mc,m){if(!alive(m)){if(m.hp<=0&&f.cast.landed.has(m)&&!f.hitSet.has(m)){f.hitSet.add(m);for(let q=0;q<f.roster;q++)g.strike(m,f.stepAmt/f.roster,0,g.multiplier,false,g.attackStats,f.cast)}return}
  if(f.hitSet.has(m)||f.hitSet.size>=12)return;f.hitSet.add(m);mc.hits.add(m);contact(g,f.fx,m,0);for(let q=0;q<f.roster;q++)g.strike(m,f.stepAmt/f.roster,0,g.multiplier,false,g.attackStats,f.cast);f.hits.push({x:m.x,y:cy(m),time:g.time,i:0});sparkBurst(m.x,cy(m),.8);
  if(f.finalStep){lull(m,f);if(!m.boss&&m.hp>0&&!f.pushed.has(m)){f.pushed.add(m);displaceMob(m,m.x+f.dir*56)}}}
 let warpPending=false;
 // v38.19 (pack §6): Bed Drop pieces cycle in this order; the chair
 // draws at x0.6 of the fall width, the wardrobe at x0.82 (hit width
 // stays the full fall width, as in the preview).
 const B_PIECES=[{img:'fx-chair',scale:.6,mat:'chair',material:'hard'},{img:'sofa-crafted',scale:1,mat:'sofa',material:'soft'},{img:'mattress-piped',scale:1,mat:'mattress',material:'soft'},{img:'bedframe-brass',scale:1,mat:'bedframe',material:'hard'},{img:'fx-wardrobe',scale:.82,mat:'wardrobe',material:'hard'},{img:'grand-bed-canopy',scale:1,mat:'grand',material:'grand'}];
 const B_BAND=[395,440,484,529,573],B_DIM=[.60,.62,.62,.50,.55];
 let backdrop=null;
 function sleepFall(m,duration){if(!alive(m))return;if(m.effect==='sleep'&&m.stun>0)return;sleep(m,duration)}
 // v38.20 (pack §7/§8): buff visuals are state-driven for the whole
 // buff — A's rest pillow (rung captured at cast) + gold Zzz glyphs,
 // S's Pendy thought-bubble with eased-lag follow.
 let pillow=null,pendy=null;const glyphs=[];let zzzAt=0,zzzSide=1;
 const PILLOW_ART={3:'fx-restPillow3',4:'fx-rest-pillow',5:'fx-restPillow5',6:'fx-restPillow6',7:'fx-restPillow7'};
 function cast(slot,input={},auto=false){const s=g.s,p=g.player,l=s.level,k=visualTier(l),tier=tierOf(l,slot);if(tier<0){g.cue('Unlocks at level '+DREAM[slot][1][0]);return false}if(s.id!==4||g.status!=='play'||(!auto&&(p.action||p.motion||(slot!==7&&p.attack>1e-6))))return false;
 if(slot===7){const x=p.x,y=p.y,dir=input.left?-1:input.right?1:p.dir,vertical=input.up?-1:input.down?1:0,distance=DREAM_WARP_DIST[tier];if(warpPending||s.motionCD>0||p.airMove)return false;if(s.mp<8){g.cue('Need 8 MP');return false;}const dest=clamp(x+dir*distance,36,g.zone.length-52);let endY=y;if(vertical){const options=[...g.map.platforms,{x:0,y:0,w:g.zone.length}].filter(a=>(a.y-y)*vertical>8&&Math.abs(a.y-y)<=distance+95&&x>=a.x&&x<=a.x+a.w).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));if(!options.length)return false;endY=options[0].y;}const endX=vertical?x:dest;if(obstructed(g.map,x,y-32,endX-x,endY-y))return false;
  // v38.18 (pack §10): sleep-warp — 0.25 s droop with the direction
  // locked at cast (input frozen, gravity still applies), teleport and
  // cooldown at droop end, obstruction re-validated at arrival.
  g.showCast?.(7); warpPending=true;s.mp-=8;p.attack=Math.max(p.attack,.25);effects.push({slot,k,tier,x,y:y-32,dx:endX,dy:endY-32,start:g.time,life:1.05,seed:++serial,droop:true});
  schedule(g.time+.25,()=>{warpPending=false;if(obstructed(g.map,x,y-32,endX-x,endY-y))return;p.x=endX;p.y=endY;p.dir=dir;if(vertical){p.vy=0;p.grounded=true;p.jumps=2;}else if(p.grounded&&p.y<0&&!g.map.platforms.some(a=>a.y===p.y&&p.x>=a.x&&p.x<=a.x+a.w)){p.grounded=false;p.jumps=1;}s.x=p.x;s.y=p.y;s.motionCD=.8;p.knock=0;g.started=true;g.emit('blink');g.emit('save');});return true;} // v52.03: warp cooldown is the standard 0.8s mobility cooldown (was 1)
 const h=spell(s,slot),cd=slot===0?g.cooldowns:g.skillCD,key=slot===0?s.id:slot;if((slot!==6&&cd[key]>1e-6)||s.mp<h.mp)return false;const dir=input.left?-1:input.right?1:p.dir,chain=combos[slot],st=chain?stage(slot)%count(slot)+1:0,finalBasic=slot===6&&st===count(),weights=comboFactors(l,slot)??[1],factor=chain?weights[st-1]:1,lock=h.recovery*factor;
 // v38.19 (pack §5): V eligibility is the declared player-anchored
 // area box, checked BEFORE anything is committed — a whiff consumes
 // no step, resource or cooldown and does not advance the combo.
 let vTarget=null;
 if(slot===1){const ax=p.x-560,ay=p.y-180;const eligible=g.enemies.filter(m=>alive(m)&&m.x+m.w/2>=ax&&m.x-m.w/2<=ax+1120&&hitY(g,m)>=ay&&hitY(g,m)-m.w*1.02<=ay+180);eligible.sort((a,b)=>Number(!!b.boss)-Number(!!a.boss)||Math.abs(a.x-p.x)-Math.abs(b.x-p.x));vTarget=eligible[0]||null;if(!vTarget){g.cue('Sweet Dreams — no target in range');return false}}
 p.dir=dir;if(!auto){p.attack=lock;p.cast=lock*.25;s.attackCD=lock}s.mp-=h.mp;p.pendingSkill=null;if(slot!==6)cd[key]=h.cooldown||lock;if(chain){chain.step=st;chain.expiry=g.time+lock+COMBO_RESET_SECONDS;chain.expiryReal=(g.realTime||0)+lock+COMBO_RESET_SECONDS;}g.showCast?.(slot,st,chain?count(slot):1); g.emit(slot===6?'attack':'skill',slot);g.emit('save');
 const f={slot,k,tier,stage:st,dir,x:p.x,y:p.y-PLAYER_H*.54,foot:p.y,start:g.time,life:lock+.75,lock,range:h.range,seed:++serial,hits:[],beats:[],group:[],lines:h.lines,lulled:new Set()};effects.push(f);
 if(slot===3||slot===4){s.boosts[slot-3]=h.duration;if(slot===3){pillow={rung:k+1,start:g.time,x:p.x-p.dir*60,side:p.dir,hop:null,out:0};zzzAt=g.time+.5;zzzSide=1}else{pendy={start:g.time,x:p.x,y:p.y-PLAYER_H-40,out:0,popped:false}}g.emit('save');return true;}
 const fx={id:4,action:slot,basic:slot===6,rank:h.rank,tier:k,lines:h.lines,dir,x:f.x,y:f.y},stats=g.attackStats,scale=g.multiplier,damageCast=g.beginDamageCast();
 const dist=m=>Math.hypot(m.x-p.x,m.y-p.y),hit=(m,n,amount)=>{if(!alive(m)){if(m.hp<=0&&damageCast.landed.has(m))g.strike(m,amount,0,scale,false,stats,damageCast);return false;}contact(g,fx,m,n);g.strike(m,amount,0,scale,false,stats,damageCast);f.hits.push({x:m.x,y:cy(m),time:g.time,i:n});return true};
 if(slot===6){ // v38.18 (pack §3): the 7-step prefix chain — real-item
  // ladder, cone-frozen projectiles, ground falls with break-apart.
  const stepAmt=h.power*factor,cap=h.targets;f.stepAmt=stepAmt;
  const zSide=m=>{lull(m,f);if(finalBasic&&!f.healed){f.healed=true;g.heal(Math.ceil(g.maxHP*.02))}}; // v50.40: Z hit-stop request removed (hit-stop gone game-wide, xxRome)
  const zHit=(m,amt)=>{if(!hit(m,0,amt))return false;zSide(m);return true};
  if(st===1||st===2||st===4){const defs=st===1?[{img:'pillow-plain',w:64,speed:810,mat:'pillow'}]:st===2?[{img:'mattress-piped',w:96,speed:650,mat:'mattress'}]:[{img:'twin-embroidered',w:64,speed:810,mat:'pillow'},{img:'twin-embroidered',w:64,speed:810,mat:'pillow'}];
   f.life=Z_RANGE[k]/810+.45; // v52.04 light trim: settle tail +.8 -> +.45 (flight beat untouched)
   // v50.37 (xxRome Rule 2): step 4's twin pillows SHARE one cast
   // registry — whichever pillow reaches a mob first pays the full
   // step amount once; before, each carried the full amount with its
   // own registry, so a mob both pillows crossed took 2x the step.
   const sharedCT=defs.length>1?new Set():null;
   for(const [j,d] of defs.entries()){const a=zDispersion(()=>R(f.seed,j*7+1));g.shoot({bodyX:f.x,x:f.x+dir*24,y:f.y,vx:dir*d.speed*Math.cos(a),vy:d.speed*Math.sin(a),dir,size:d.w,range:Z_RANGE[k],icon:'pillow',pierce:true,limit:cap,targetLimit:cap,castTargets:sharedCT||new Set(),amount:stepAmt,lines:1,fx,scale,attackStats:stats,damageCast,dream:'z',k,stage:st,seed:f.seed+j,zImg:d.img,zMat:d.mat,noAim:true,turn:0,cone:4,onHit:m=>{zSide(m);softPuff(m.x,cy(m),d.mat,.55,f.seed)}})}
   return true;}
  // v50.37: step 5's twin sky bolsters share one registry and each
  // carries the full step amount (was x0.6 each with separate
  // registries: a mob both crossed took 1.2x, a mob one crossed 0.6x).
  // v52.04 light trim: step 5's settle tail +.8 -> +.45 (below).
  if(st===5){f.life=Z_RANGE[k]/330+.45;const bolsterCT=new Set();for(let j=0;j<2;j++)g.shoot({bodyX:f.x,x:f.x+dir*24,y:-18,vx:dir*330,vy:0,dir,size:56,range:Z_RANGE[k],icon:'pillow',pierce:true,limit:cap,targetLimit:cap,castTargets:bolsterCT,amount:stepAmt,lines:1,fx,scale,attackStats:stats,damageCast,dream:'bolster',k,stage:st,seed:f.seed+j,zImg:'bolster-embroidered',zMat:'bolster',noAim:true,turn:0,cone:4,onHit:m=>{zSide(m);softPuff(m.x,cy(m),'bolster',.55,f.seed)}});return true;}
  const fallDef=st===3?{img:'sofa-crafted',w:146,mat:'sofa',material:'soft'}:st===6?{img:'bedframe-brass',w:150,mat:'bedframe',material:'hard'}:{img:k>=6?'celestial-bed':'grand-bed-canopy',w:190,mat:'grand',material:'grand'};
  const cone=coneGeo(f.x,f.y,dir,Z_RANGE[k]),near=cone.targets(g.enemies.filter(alive),cy).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];
  const fallX=st===3?clamp(p.x+dir*(240+st*22),60,g.zone.length-60):near?near.x:clamp(p.x+dir*(240+st*22),60,g.zone.length-60);
  const dur=st===7&&k>=6?.7:.55,spawnAt=lock*.15;f.falls=[{x:fallX,w:fallDef.w,img:fallDef.img,mat:fallDef.mat,material:fallDef.material,at:spawnAt,dur,rift:st===7&&k>=6}];f.finalAt=spawnAt+dur;f.life=f.finalAt+1.0; // v52.04 light trim: settle tail +1.6 -> +1.0 (fall duration untouched)
  schedule(g.time+spawnAt+dur,()=>{f.beats.push({i:0,time:g.time});for(const m of fallTargets(fallX,fallDef.w,6))zHit(m,stepAmt);softPuff(fallX,-6,fallDef.mat,1,f.seed);const im=packArt[fallDef.img];spawnDebris(im,fallX,0,fallDef.w,fallDef.w*(im?.naturalWidth?im.naturalHeight/im.naturalWidth:.4),fallDef.material,f.seed)});
  return true;}
 const ulDist=m=>Math.hypot(m.x-p.x,m.y-(p.y-.4*h.range)); // slot 5 only: circle centre shifted up .4R (ulti centring, above)
 f.group=g.enemies.filter(m=>alive(m)&&(slot===5?ulDist(m)<=h.range:dist(m)<=h.range)&&((slot!==0&&slot!==1)||(m.x-p.x)*dir>= -g.hero.width/2)).sort((a,b)=>(slot===1?Number(!!b.boss)-Number(!!a.boss):0)||(slot===5?ulDist(a)-ulDist(b):dist(a)-dist(b))).slice(0,h.targets);
 if(slot===5){f.cx=p.x;f.cy=p.y-.4*h.range;f.R=h.range;f.top=p.y-1.4*h.range;f.bottom=p.y+.6*h.range;f.impactY=f.foot}
 f.points=f.group.map(m=>({m,x:m.x,y:cy(m),foot:m.y}));f.tx=f.points[0]?.x??clamp(f.x+dir*f.range*.5,40,g.zone.length-40);f.ty=f.points[0]?.y??f.y;
 // Native line distribution, same damage budget averaged across each combo.
 f.times=Array.from({length:h.lines},(_,i)=>(h.delay+i*h.tick)*factor);if(slot===5){f.realm=l<80?0:l<100?1:l<150?2:3;f.times=Array.from({length:h.lines},(_,i)=>h.delay+i*h.tick);} // v52.03: D hit times and lock come from the spell (standard 1.50 cast, hits .50 -> 1.50) — the hard-coded 1.62 lock / .65+.94 schedule is retired; p.attack/f.lock already hold h.recovery from the cast line above
 f.finalAt=f.times.at(-1);f.life=Math.max(f.life,f.finalAt+(slot===5?1.05:.72));
 if(slot===0){ // v38.18 (pack §4/§12): the leaping parade — cumulative
  // roster, per-marcher leap boxes, cap 12, final-step push + Drowsiness.
  const ROSTER=[2,8,0,3,1,4,5,6,7],n=PENMAN_X_ROSTER[st-1],ids=ROSTER.slice(0,n),behind=(dir>0?p.x:g.zone.length-p.x)+60,spacing=n>1?Math.min(44,Math.max(14,behind/(n-1))):44;
  f.marchers=ids.map((id,i)=>({id,big:st===6&&(id===6||id===7),x:clamp(p.x-dir*i*spacing,30,g.zone.length-30),h:0,vy:0,phase:'crouch',pt:0,dir,born:f.start+i*.16,spawned:false,hits:new Set(),done:false,seed:f.seed+i}));
  f.roster=n;f.stepAmt=h.power*factor;f.hitSet=new Set();f.pushed=new Set();f.finalStep=st===count(0);f.fx=fx;f.cast=damageCast;f.life=(n-1)*.16+3.4;
  return true;}
 if(slot===1){ // v38.19 (pack §5): Sweet Dreams — one eligible
  // target, step-count arcs of amt/step, first contact at 45.5% of
  // the cycle, finisher +5% heal, linger-amended visual life.
  const stepAmt=h.power*factor,finalStep=st===count(1);f.target=vTarget;f.group=[vTarget];f.points=[{m:vTarget,x:vTarget.x,y:cy(vTarget),foot:vTarget.y}];f.tx=vTarget.x;f.ty=cy(vTarget);f.visStage=finalStep?3:(st<=2?1:2);f.stepAmt=stepAmt;
  f.times=Array.from({length:st},(_,i)=>lock*.455+i*lock*.0545);f.finalAt=f.times.at(-1);f.life=Math.max(.25+(st-1)*.03+(finalStep?.58:.52),f.finalAt+.35);
  // v50.37 (xxRome Rule 3): the step's st strikes land together in one
  // hit event at the first-contact time (visual arc times unchanged).
  schedule(g.time+f.times[0],()=>{for(let i=0;i<st;i++){const last=i===st-1;f.beats.push({i,time:g.time});if(hit(vTarget,i,stepAmt/st)){lull(vTarget,f);if(last&&finalStep)g.heal(Math.ceil(g.maxHP*.05))}}});
  return true;}
 if(slot===2){ // v38.19 (pack §6): Bed Drop — not a combo; bilateral
  // furniture falls, final wave Sleep 2.1 s with the §12c no-refresh
  // guard, shared tier backdrop instance.
  // v57.00 (MT2 standardisation): the target set is the standard
  // four-direction box around the player (range each way, vertically
  // through hitY), nearest first, capped at h.targets; the FIRST fall's
  // landing pays the WHOLE set all lines in one event (the class
  // anchor: when the first beds hit the ground); later falls are visual
  // only. Falls now spread across the full ±range so the furniture
  // covers the area it hits (was a fixed 130 + j*95 ladder).
  const waves=h.lines,stepAmt=h.power;f.waves=waves;f.stepAmt=stepAmt;f.hitSet=new Set();f.falls=[];f.times=[];
  const bGroup=g.enemies.filter(m=>alive(m)&&Math.abs(m.x-p.x)<=h.range+m.w/2&&Math.abs(hitY(g,m)-p.y)<=h.range+m.w/2).sort((a,b)=>Math.hypot(a.x-p.x,hitY(g,a)-p.y)-Math.hypot(b.x-p.x,hitY(g,b)-p.y)).slice(0,h.targets);
  const band=B_BAND[clamp(k-2,0,4)],holdUntil=g.time+(waves-1)*.22+1.7;
  if(!backdrop||backdrop.tier!==k){backdrop={tier:k,x:p.x,bottom:p.y,top:p.y-band,band,dim:B_DIM[clamp(k-2,0,4)],start:g.time,holdUntil,outAt:0}}else{Object.assign(backdrop,{x:f.x,bottom:f.foot,top:f.foot-band});backdrop.holdUntil=Math.max(backdrop.holdUntil,holdUntil);if(backdrop.outAt){backdrop.outAt=0;backdrop.start=Math.min(backdrop.start,g.time-.45)}}
  f.backdrop=backdrop;
  const nSide=Math.ceil(waves/2);
  for(let wi=0;wi<waves;wi++){const piece=B_PIECES[wi%B_PIECES.length],side=wi%2?1:-1,hitW=96+wi*10,drawW=hitW*piece.scale,j=Math.floor(wi/2),off=h.range*(nSide>1?.18+.64*j/(nSide-1):.5),x=clamp(p.x+side*off,70,g.zone.length-70),at=wi*.22+.24,dur=.5,final=wi===waves-1;const fall={x,w:hitW,drawW,img:piece.img,mat:piece.mat,material:piece.material,at,dur,final,startY:-(300+wi*36)};f.falls.push(fall);f.times.push(at+dur);
   schedule(g.time+at+dur,()=>{f.beats.push({i:wi,time:g.time});if(wi===0){for(const m of bGroup){if(f.hitSet.has(m))continue;f.hitSet.add(m);for(let q=0;q<waves;q++)hit(m,q,stepAmt/waves)}}if(final)for(const m of f.hitSet)sleepFall(m,2.1);softPuff(x,f.foot-6,piece.mat,1,f.seed+wi);const im=packArt[piece.img],ih=im?.naturalWidth?drawW*im.naturalHeight/im.naturalWidth:48;spawnDebris(im,x,f.foot,drawW,ih,piece.material,f.seed+wi);if(piece.material!=='soft')for(let d=0;d<4;d++)spawnPart('dust',x+(R(d,f.seed+wi)-.5)*hitW*.7,f.foot+2,{vx:(R(d,f.seed+wi+3)-.5)*60,vy:-8,life:.45,size:30,alpha:.5})});}
  f.finalAt=f.times.at(-1);f.life=f.finalAt+1.8;return true;}
 if(slot===5){ // v38.21 (pack §9): Goodnight ByeBye — epic timeline.
  // Realm + escalating rain in three sub-waves, storm-rift finale bed
  // on a single anchor, bomb shockwave, Sleep 2.4 s, +24% heal, all
  // on the finale impact frame at 0.74*T.
  const T=[4.2,4.8,5.4,6][f.realm],lines=h.lines,amt=h.power,p1e=.55*T,finImpact=.74*T,finDur=clamp(.13*T,.55,.8),finStart=finImpact-finDur;
  f.epic=true;f.T=T;f.gatherAt=p1e;f.finStart=finStart;f.finImpact=finImpact;f.finalAt=finImpact;f.life=T;f.dLock=1.6;f.hitSet=new Set();f.falls=[];
  const g1=Math.max(1,Math.round(lines*.2)),g3=Math.max(1,Math.round(lines*.45)),g2=Math.max(1,lines-g1-g3),groups=[g1,g2,g3],swStart=[.8,.8+.34*(p1e-.8),.8+.68*(p1e-.8)];
  let idx=0;const rainTimes=[];
  groups.forEach((cnt,gi)=>{const stag=cnt>1?clamp((p1e-.15-swStart[gi])/(cnt-1),.1,.24):0;
   for(let j=0;j<cnt;j++,idx++){const impact=swStart[gi]+j*stag,x=clamp(p.x+((idx+.5)/lines*760-380)+(R(idx,f.seed)-.5)*44,70,g.zone.length-70),piece=idx%3===0?{img:'fx-chair',mat:'chair',material:'hard',scale:.6}:{img:'sofa-crafted',mat:'sofa',material:'soft',scale:1},hitW=84,drawW=hitW*piece.scale,at=impact-.5;const fall={x,w:hitW,drawW,img:piece.img,mat:piece.mat,material:piece.material,at,dur:.5,final:false,startY:-(320+R(idx,f.seed+3)*140)};f.falls.push(fall);rainTimes.push(impact);
    // v56.41 (ulti standardisation): rain pieces are VISUAL ONLY for
    // damage — the whole target set is paid in one event at the finale
    // moment below. (Was v50.37 first-piece-pays per piece with a
    // per-piece cap of 25; the cap is now per cast, from the numbers
    // file, applied once at cast time in f.group.)
    schedule(g.time+impact,()=>{f.beats.push({i:idx,time:g.time});softPuff(x,f.impactY-6,piece.mat,1,f.seed+idx);const im=packArt[piece.img],ih=im?.naturalWidth?drawW*im.naturalHeight/im.naturalWidth:44;spawnDebris(im,x,f.impactY,drawW,ih,piece.material,f.seed+idx)});}});
  f.times=rainTimes;
  const finImg='fx-fin-bed'+(f.realm+4),finDrawn=[210,238,268,302][f.realm];
  f.finale={x:p.x,drawW:finDrawn,img:finImg,at:finStart,dur:finDur};
  f.falls.push({x:p.x,w:210,drawW:finDrawn,img:finImg,mat:'grand',material:'grand',at:finStart,dur:finDur,final:true,startY:-470});
  schedule(g.time+finImpact,()=>{f.beats.push({i:lines,time:g.time});
   // v56.41 (ulti standardisation, xxRome: all ultis hit all lines at
   // one go, all mobs at the same time): the finale moment pays the
   // WHOLE target set (f.group — selected at cast inside the circle,
   // nearest first, capped per cast at the numbers-file h.targets) the
   // full lines in this one event. The bed itself is VISUAL ONLY for
   // damage (was a separate +50% hit: centre mobs double-dipped,
   // bed-only mobs got half); its Sleep still rides the bed span,
   // applied to mobs this cast paid, and the +24% heal is unchanged.
   for(const m of f.group){if(f.hitSet.has(m))continue;f.hitSet.add(m);for(let q=0;q<lines;q++)hit(m,q,amt/lines)}
   for(const m of ultiFallTargets(f,p.x,210,h.targets)){if(f.hitSet.has(m))sleepFall(m,2.4)}
   g.heal(Math.ceil(g.maxHP*.24));/* v50.40: D finale's direct 0.12s hit-stop removed (hit-stop gone game-wide, xxRome) */
   softPuff(p.x,f.impactY-8,'grand',1.4,f.seed+99);const im=packArt[finImg],ih=im?.naturalWidth?finDrawn*im.naturalHeight/im.naturalWidth:66;spawnDebris(im,p.x,f.impactY,finDrawn,ih,'grand',f.seed+99);
   for(let d=0;d<22;d++){const side=d%2?1:-1;spawnPart(d%3?'dust':'feather',p.x+side*20,f.impactY+2,{vx:side*(180+R(d,f.seed+7)*340),vy:-(10+R(d,f.seed+8)*40),life:.7+R(d,f.seed+9)*.4,size:d%3?44:20,rot:R(d,f.seed+10)*TAU,vr:2,grav:d%3?60:26,drag:1.4,alpha:.85})}});
  return true;}
 for(let i=0;i<h.lines;i++){const last=i===h.lines-1;schedule(g.time+f.times[i],()=>{f.beats.push({i,time:g.time});let struck=false;for(const m of f.group){if(!hit(m,i,h.power*factor*h.weights[i]/h.weightSum))continue;if(last){if(slot===2||slot===5)sleep(m,h.move.stun);else lull(m,f);if(slot===0&&!m.boss&&m.hp>0)displaceMob(m,m.x+f.dir*(h.move.push||0));}struck=true;}if(last&&slot===1&&st===count(1)&&struck)g.heal(Math.ceil(g.maxHP*.05));if(last&&slot===5)g.heal(Math.ceil(g.maxHP*.24));})}return true;
 }
 function update(){if(backdrop){if(!backdrop.outAt&&g.time>=backdrop.holdUntil)backdrop.outAt=g.time;if(backdrop.outAt&&g.time>=backdrop.outAt+.9)backdrop=null}rested=Math.min(rested,g.maxHP*.12);if(g.time>=restUntil)rested=0;for(const [m,d] of drowsy)if(!alive(m)||g.time>=Math.max(d.expiry,d.resist))drowsy.delete(m);for(let i=effects.length-1;i>=0;i--)if(g.time-effects[i].start>=effects[i].life)effects.splice(i,1)
  const dt=Math.min(.05,Math.max(0,g.time-lastT));lastT=g.time;if(dt<=0)return;
  // Marcher sim (pack §4): CROUCH -> AIR -> LAND leaps, per-marcher hits.
  // v50.31 (xxRome, via skill-names chat): MT1 balance pass — X's leap
  // box extends 150px HIGHER (vertical-UP range +150; horizontal
  // unchanged), so the parade also strikes mobs standing on a platform
  // above the marcher's line.
  const X_UP_BONUS=150;
  for(const f of effects)if(f.marchers)for(const mc of f.marchers){if(mc.done)continue;if(g.time<mc.born)continue;
   if(!mc.spawned){mc.spawned=true;softPuff(mc.x,f.foot-4,'pillow',.5,mc.seed)}
   // Preview-exact lifetime (2.6 s, dissolve at expiry). NOTE: the
   // pack MD's §12e figures (+700 not hit, reach ≈668) do not match
   // the preview's own code — the code's lead marcher travels ≈709 px
   // in 2.6 s. Per the pack's own rule the preview wins; the
   // discrepancy is reported to xxRome (see v38.18 notes).
   if(g.time-mc.born>=2.6){mc.done=true;softPuff(mc.x,f.foot-mc.h-14,'pillow',.7,mc.seed);continue}
   const crouchT=mc.big?.12:.07;
   if(mc.phase==='crouch'){mc.pt+=dt;if(mc.pt>=crouchT){mc.phase='air';mc.vy=mc.big?330:470;mc.pt=0}}
   else if(mc.phase==='air'){mc.vy-=(mc.big?1500:2100)*dt;mc.h+=mc.vy*dt;mc.x=clamp(mc.x+(mc.big?273:360)*mc.dir*dt,24,g.zone.length-24);
    if(mc.h<=0&&mc.vy<0){mc.h=0;mc.phase='land';mc.pt=0;spawnPart('dust',mc.x,f.foot,{vx:0,vy:-4,life:.35,size:mc.big?40:28,alpha:.55})}}
   else if(mc.phase==='land'){mc.pt+=dt;if(mc.pt>=crouchT){mc.phase='crouch';mc.pt=0}}
   // Contact is tested in every phase: the leap box sits on the ground
   // through crouch/land, so a marcher never steps over a mob.
   if(mc.spawned&&!mc.done){const mw=mc.big?93:62,mh=mw/FAMILY_ASPECT[mc.id];
    for(const m of g.enemies){if(mc.hits.has(m))continue;if(m.x+m.w/2<mc.x-mw/2||m.x-m.w/2>mc.x+mw/2)continue;if(m.y<f.foot-mc.h-mh-X_UP_BONUS||m.y-m.w*1.02>f.foot-mc.h)continue;marcherHit(f,mc,m)}}}
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.age+=dt;if(q.age>=q.life){parts.splice(i,1);continue}const dr=1/(1+q.drag*dt);q.vx*=dr;q.vy=q.vy*dr+q.grav*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.vr*dt;if(q.y>0&&q.kind!=='dust'){q.y=0;q.vy=0}}
  for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.age+=dt;
   if(d.rest>0){d.rest+=dt;if(d.rest>=d.restFor){debris.splice(i,1);spawnPart('feather',d.x,d.groundY-6,{vx:0,vy:-12,life:.5,size:16,alpha:.6})}continue}
   d.vy+=1500*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.rot+=d.vr*dt;
   if(d.y+d.h/2>=d.groundY){d.y=d.groundY-d.h/2;if(Math.abs(d.vy)>150){d.vy=-d.vy*.32;d.vx*=.7;d.vr*=.5}else{d.rest=1e-4;d.vy=0;d.vx=0;d.vr=0;d.rot=Math.round(d.rot/Math.PI)*Math.PI}}}
  // Buff visual state (pack §7/§8): pillow ease-follow with a facing
  // hop (never slides through Penman), gold Zzz spawner, Pendy lag.
  const p=g.player;
  if(g.s.boosts[0]>0){if(!pillow)pillow={rung:visualTier(g.s.level)+1,start:g.time,x:p.x-p.dir*60,side:p.dir,hop:null,out:0};
   if(pillow.hop){pillow.hop.t+=dt;const hu=U(pillow.hop.t/.3);pillow.x=pillow.hop.from+(pillow.hop.to-pillow.hop.from)*hu;if(hu>=1){pillow.x=pillow.hop.to;pillow.side=p.dir;pillow.hop=null}}
   else if(p.dir!==pillow.side){pillow.hop={from:pillow.x,to:p.x-p.dir*60,t:0}}
   else pillow.x+=(p.x-p.dir*60-pillow.x)*Math.min(1,dt*10);
   if(g.time>=zzzAt&&glyphs.length<3){glyphs.push({x:p.x+zzzSide*16,y:p.y-PLAYER_H-4,side:zzzSide,t:0,scale:(1+(pillow.rung-3)*.05)});zzzSide*=-1;zzzAt=g.time+.72+R(glyphs.length,pillow.rung)*.29}
  }else if(pillow){if(!pillow.capped){pillow.capped=true;for(const q of glyphs)q.life=Math.min(1.6,q.t+.35)}pillow.out+=dt;if(pillow.out>=.6)pillow=null}
  for(let i=glyphs.length-1;i>=0;i--){const q=glyphs[i];q.t+=dt;if(q.t>=(q.life||1.6))glyphs.splice(i,1)}
  if(g.s.boosts[1]>0){if(!pendy)pendy={start:g.time,x:p.x,y:p.y-PLAYER_H-40,out:0,popped:false};pendy.x+=(p.x-pendy.x)*Math.min(1,dt*5);pendy.y+=((p.y-PLAYER_H-40+Math.sin(g.time*2)*4)-pendy.y)*Math.min(1,dt*5)}
  else if(pendy){if(!pendy.popped){pendy.popped=true;softPuff(pendy.x,pendy.y,'pillow',.5,pendy.start)}pendy.out+=dt;if(pendy.out>=.45)pendy=null}
  // Z projectiles shed feathers as they fly (pack §3, Z-3).
  for(const b of g.shots)if(b.dream==='z'&&(b.shedAt??0)<=g.time){b.shedAt=g.time+.07;spawnPart('feather',b.x,b.y,{vx:-b.vx*.05,vy:8,life:.6,size:15,rot:R(b.seed,g.time*10)*TAU,vr:1.5,grav:26,drag:2,alpha:.7})}
 }
 function nightmareOverlap(f){const next=effects.find(n=>n.slot===1&&n.seed>f.seed);return next?1-U((g.time-next.start)/.20):1;}
 function paintBackground(c,view={left:0,top:-FLOOR,width:g.zone.length,height:FLOOR}){if(pillow){const im=packArt[PILLOW_ART[pillow.rung]];if(im?.naturalWidth){const p=g.player,age=g.time-pillow.start,w=112,h=w*im.naturalHeight/im.naturalWidth;let yOff=age<.38?-14*(1-E(age/.38)):0,sq=age>=.3&&age<.5?.86:1,alpha=1,sc=1;if(pillow.hop)yOff-=15*Math.sin(Math.PI*U(pillow.hop.t/.3));if(pillow.out>0){const ou=U(pillow.out/.6);yOff+=10*ou;sc=1-.3*ou;alpha=1-ou}
   if(pillow.rung>=7){const cl=packArt['fx-dream-cloud'];if(cl?.naturalWidth)scope(c,()=>{c.globalAlpha=alpha;c.drawImage(cl,pillow.x-69,p.y-138*cl.naturalHeight/cl.naturalWidth,138,138*cl.naturalHeight/cl.naturalWidth)})}
   scope(c,()=>{c.translate(pillow.x,p.y+yOff-(pillow.rung>=7?31:0));c.scale(sc/Math.max(.5,sq),sc*sq);c.globalAlpha=alpha;c.drawImage(im,-w/2,-h,w,h)})}}
 if(backdrop){const im=featheredBackdrop(packArt['fx-backdrop'+backdrop.tier]);if(im?.naturalWidth||im?.width){const fadeIn=E((g.time-backdrop.start)/.45),fadeOut=backdrop.outAt?1-U((g.time-backdrop.outAt)/.9):1,a=fadeIn*fadeOut*backdrop.dim;if(a>0){const bw=1600,bh=backdrop.band,bx=backdrop.x-bw/2+(backdrop.tier>=6?Math.sin((g.time-backdrop.start)*.3)*3:0),iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=Math.max(bw/iw,bh/ih),dw=iw*sc,dh=ih*sc;scope(c,()=>{c.globalAlpha=a;c.beginPath();c.rect(backdrop.x-bw/2,backdrop.top,bw,bh);c.clip();c.drawImage(im,bx+(bw-dw)/2,backdrop.top+(bh-dh)/2,dw,dh)})}}}
 for(const f of effects)if(f.slot===5)paintDreamRealm(c,f,g.time-f.start,g.time,view);for(const f of effects)if(f.slot===1){const pt=f.points[0],x=alive(pt?.m)?pt.m.x:f.tx,y=alive(pt?.m)?cy(pt.m):f.ty;nightmareVFX(c,f,g.time-f.start,g.time,x,y,true,nightmareOverlap(f));}}
 function paint(c){for(const f of effects){const age=g.time-f.start,k=f.k;if(age<0||age>=f.life)continue;const seed=f.seed,done=!!f.beats?.length&&f.beats.length===f.lines,last=done?g.time-f.beats.at(-1).time:-1;
  if(f.slot===7){const q=U(age/f.life),a=Math.min(E(age/.09),1-U((age-.22)/.54)),r=[30,34,37,41,45,56][f.tier];for(const [x,y] of [[f.x,f.y],[f.dx,f.dy]]){dreamGateway(c,x,y-10,r,k,age,a,f.tier);cloud(c,x,y+20,r*2.6,r*.7,k,(1-q)*.70,seed);for(let i=0;i<4+k;i++)feather(c,x+(R(i,seed)-.5)*r*3,y-50*q+R(i,3)*30,11+k,i+q*2,k,(1-q)*.8)}continue}
  if(f.slot===3||f.slot===4)continue; // v38.20: A/S visuals live in the buff state paint (pillow / bubble / Pendy), not the cast record
  if(f.slot===6){for(const fl of f.falls||[]){const u=(age-fl.at)/fl.dur;if(u<0||u>1)continue;const im=packArt[fl.img];if(!im?.naturalWidth)continue;const ih=fl.w*im.naturalHeight/im.naturalWidth,D=fl.rift?470:300,bottom=-D*(1-u*u),sh=packArt['fx-shadow'];
    if(fl.rift){const pi=packArt['fx-portal'];if(pi?.naturalWidth)scope(c,()=>{c.translate(fl.x,-D-26);c.rotate(age*.4);c.globalAlpha=.85;c.scale(1,.34);c.drawImage(pi,-75,-75,150,150)})}
    if(sh?.naturalWidth)scope(c,()=>{c.globalAlpha=.18+.4*u;c.drawImage(sh,fl.x-fl.w*.5,-8,fl.w,16)});
    scope(c,()=>{c.translate(fl.x,bottom-ih/2);c.rotate(.06*(1-u));c.drawImage(im,-fl.w/2,-ih/2,fl.w,ih)})}
   continue}
  if(f.slot===0){for(const mc of f.marchers||[]){if(mc.done||!mc.spawned)continue;const im=dreamFamily[mc.id];if(!im?.complete||!im.naturalWidth)continue;const mw=mc.big?93:62,mh=mw*im.naturalHeight/im.naturalWidth,ct=mc.big?.12:.07,sq=mc.phase==='air'?1:mc.phase==='crouch'?.85+.15*U(mc.pt/ct):.88,sh=packArt['fx-shadow'];
    if(sh?.naturalWidth)scope(c,()=>{c.globalAlpha=.3*(1-mc.h/160);c.drawImage(sh,mc.x-mw*.45,f.foot-7,mw*.9,13)});
    scope(c,()=>{c.translate(mc.x,f.foot-mc.h-mh/2);c.scale(mc.dir,1);if([1,5,7].includes(mc.id))c.scale(-1,1);c.rotate(mc.phase==='air'?clamp(mc.vy*.00012,-.14,.14):0);c.scale(1/Math.max(.5,sq),sq);c.drawImage(im,-mw/2,-mh/2,mw,mh)})}
   continue}
  else if(f.slot===1){const pt=f.points[0],x=alive(pt?.m)?pt.m.x:f.tx,y=alive(pt?.m)?cy(pt.m):f.ty;nightmareVFX(c,f,age,g.time,x,y,false,nightmareOverlap(f));}
  else if(f.slot===2){
   for(const fl of f.falls||[]){const im=packArt[fl.img];if(!im?.naturalWidth)continue;const ih=fl.drawW*im.naturalHeight/im.naturalWidth,riftY=f.foot+fl.startY+24,riftAt=fl.at-.24,impact=fl.at+fl.dur,sh=packArt['fx-shadow'],rift=packArt['fx-rift'];
    if(age>=riftAt&&age<impact+.15){const ra=Math.min(E((age-riftAt)/.12),1-U((age-impact)/.15)),rw=fl.w*1.9*(fl.final?1.3:1);
     if(fl.final)scope(c,()=>{const g2=c.createLinearGradient(0,riftY,0,f.foot);g2.addColorStop(0,'rgba(255,232,178,.28)');g2.addColorStop(1,'rgba(255,232,178,0)');c.globalAlpha=ra;c.fillStyle=g2;c.fillRect(fl.x-fl.drawW*.35,riftY,fl.drawW*.7,f.foot-riftY)});
     if(rift?.naturalWidth)scope(c,()=>{c.translate(fl.x,riftY);c.globalAlpha=.9*ra;c.drawImage(rift,-rw/2,-rw*rift.naturalHeight/rift.naturalWidth/2,rw,rw*rift.naturalHeight/rift.naturalWidth)})}
    if(age>=riftAt&&age<fl.at){scope(c,()=>{c.translate(fl.x,riftY);try{c.filter='brightness(.22)'}catch{}c.globalAlpha=.92;c.drawImage(im,-fl.drawW/2,-ih/2,fl.drawW,ih);try{c.filter='none'}catch{}})}
    else if(age>=fl.at&&age<=impact){const u=U((age-fl.at)/fl.dur),bottom=fl.startY*(1-u*u),tr=packArt['fx-trail'];
     if(sh?.naturalWidth)scope(c,()=>{c.globalAlpha=.16+.42*u;c.drawImage(sh,fl.x-fl.drawW*.55,f.foot-8,fl.drawW*1.1,16)});
     if(tr?.naturalWidth)for(let j=1;j<=2;j++)scope(c,()=>{c.translate(fl.x,f.foot+bottom-ih-j*ih*.4);c.globalAlpha=.16;c.drawImage(tr,-fl.drawW/2,-ih/2,fl.drawW,ih)});
     scope(c,()=>{c.translate(fl.x,f.foot+bottom-ih/2);c.rotate(.07*(1-u));c.scale(1,age>=impact-.02?.88:1);c.drawImage(im,-fl.drawW/2,-ih/2,fl.drawW,ih)})}
   }
  }
  else if(f.slot===5){
   if(f.epic){
    // Gathering darkening (D-6), capped at 0.26, lifts at impact.
    if(age>=f.gatherAt&&age<f.finImpact)scope(c,()=>{c.globalAlpha=.26*U((age-f.gatherAt)/.5);c.fillStyle='#0a0820';c.fillRect(f.x-480,f.foot-.7*620,960,620)}); // ulti centring: gathering shade matches the realm plate — player line 70% from its top
    // Storm rift + moonbeam shaft (D-7/D-8) through the gathering and descent.
    if(age>=f.gatherAt&&age<f.finImpact){const rw=380+f.realm*110,ri=packArt['fx-fin-rift'],shaft=packArt['fx-fin-shaft'],rcy=f.foot-470+40;
     if(shaft?.naturalWidth)scope(c,()=>{c.globalAlpha=.5*U((age-f.gatherAt)/.4);try{c.globalCompositeOperation='lighter'}catch{}const sw=f.finale.drawW*1.25,sh2=f.foot-rcy;c.drawImage(shaft,f.x-sw/2,rcy,sw,sh2)});
     if(ri?.naturalWidth)for(const [sp,rr,al] of [[.14,1,.9],[-.3,.78,.75]])scope(c,()=>{c.translate(f.x,rcy);c.rotate(age*sp);c.globalAlpha=al;c.drawImage(ri,-rw*rr/2,-rw*rr/2,rw*rr,rw*rr)})}
    for(const fl of f.falls||[]){const im=packArt[fl.img];if(!im?.naturalWidth)continue;const ih=fl.drawW*im.naturalHeight/im.naturalWidth,riftAt=fl.at-.5,impact=fl.at+fl.dur,sh=packArt['fx-shadow'];
     if(fl.final){ // D-9/D-10: ONE bed entity — it materialises inside
      // the rift at the descent start line (bottom anchored at -470)
      // and descends from that same anchor; the bottom edge has a
      // single source for its whole life, so the join cannot jump.
      const emStart=f.finStart-Math.max(.5,f.finStart-.5*f.T);
      if(age>=emStart&&age<=impact){let bottom,alpha;if(age<f.finStart){const e=U((age-emStart)/(f.finStart-emStart));bottom=-470;alpha=.25+.75*e;scope(c,()=>{c.translate(fl.x,f.foot+bottom-ih/2);try{c.filter=e<.7?'brightness(.35)':'none'}catch{}c.globalAlpha=alpha;c.drawImage(im,-fl.drawW/2,-ih/2,fl.drawW,ih);try{c.filter='none'}catch{}})}
       else{const u=U((age-fl.at)/fl.dur);bottom=-470*(1-u*u);if(sh?.naturalWidth)scope(c,()=>{c.globalAlpha=.16+.42*u;c.drawImage(sh,fl.x-fl.drawW*.55,-8,fl.drawW*1.1,16)});scope(c,()=>{c.translate(fl.x,f.foot+bottom-ih/2);c.drawImage(im,-fl.drawW/2,-ih/2,fl.drawW,ih)})}}
      continue}
     const rift=packArt['fx-rift'];
     if(age>=riftAt&&age<impact&&rift?.naturalWidth){const rw=fl.w*1.9,ra=Math.min(E((age-riftAt)/.12),1-U((age-impact)/.15));scope(c,()=>{c.translate(fl.x,f.foot+fl.startY+24);c.globalAlpha=.9*ra;c.drawImage(rift,-rw/2,-rw*rift.naturalHeight/rift.naturalWidth/2,rw,rw*rift.naturalHeight/rift.naturalWidth)})}
     if(age>=fl.at&&age<=impact){const u=U((age-fl.at)/fl.dur),bottom=fl.startY*(1-u*u),tr=packArt['fx-trail'];
      if(sh?.naturalWidth)scope(c,()=>{c.globalAlpha=.16+.42*u;c.drawImage(sh,fl.x-fl.drawW*.55,-8,fl.drawW*1.1,16)});
      if(tr?.naturalWidth)for(let j=1;j<=2;j++)scope(c,()=>{c.translate(fl.x,f.foot+bottom-ih-j*ih*.4);c.globalAlpha=.16;c.drawImage(tr,-fl.drawW/2,-ih/2,fl.drawW,ih)});
      scope(c,()=>{c.translate(fl.x,f.foot+bottom-ih/2);c.rotate(.07*(1-u));c.drawImage(im,-fl.drawW/2,-ih/2,fl.drawW,ih)})}
    }
    // Bomb shockwave front (D-11): a dust wall rolling outward along
    // the ground, losing height as it expands — physics, not a ring fade.
    if(age>=f.finImpact&&age<f.finImpact+1.1){const q=(age-f.finImpact)/1.1,front=480*(1-Math.exp(-q*3.2)),hh=64*(1-q)*(1-q)+6;for(const side of [-1,1]){cloud(c,f.x+side*front,f.foot-6,120,hh,k,(1-q)*.5,seed+(side>0?3:4));cloud(c,f.x+side*front*.55,f.foot-4,90,hh*.6,k,(1-q)*.35,seed+(side>0?5:6))}}
   }
  }
  const recent=new Map();for(const h of f.hits)if(g.time-h.time<.52)recent.set(h.x,h);for(const h of [...recent.values()].slice(-15))impact(c,h.x,h.y,g.time-h.time,k,45+k*10+(f.slot===5?28:0),seed+(h.i||0));
 }
 for(const b of g.shots)if(b.dream==='z'||b.dream==='bolster'){const im=packArt[b.zImg];if(!im?.naturalWidth)continue;const w=b.size,hh=w*im.naturalHeight/im.naturalWidth,a=Math.atan2(b.vy,b.vx),tr=packArt['fx-trail'];
  if(tr?.naturalWidth)for(let j=1;j<=3;j++)scope(c,()=>{c.translate(b.x-Math.cos(a)*j*w*.5,b.y-Math.sin(a)*j*w*.5);c.rotate(a);c.globalAlpha=.20-.05*j;c.drawImage(tr,-w*.5,-hh*.5,w,hh)});
  scope(c,()=>{c.translate(b.x,b.y);c.rotate(b.dream==='bolster'?b.age*4*b.dir:a);c.drawImage(im,-w/2,-hh/2,w,hh)})}
 for(const d of debris){const dz=d.rest>0?U((d.rest-(d.restFor-.3))/.3):0;scope(c,()=>{c.translate(d.x,d.y+7*dz);c.rotate(d.rot);const sc=1-.18*dz;c.scale(sc,sc);c.drawImage(d.img,d.sx,d.sy,d.sw,d.sh,-d.w/2,-d.h/2,d.w,d.h)})}
 for(const q of parts){const im=packArt['fx-'+q.kind];if(!im?.naturalWidth)continue;const u=q.age/q.life;scope(c,()=>{c.translate(q.x,q.y);c.rotate(q.rot);c.globalAlpha=q.alpha*(1-u*u);const s=q.size*(q.kind==='spark'?.6+.4*u:1);c.drawImage(im,-s/2,-s/2,s,s*im.naturalHeight/im.naturalWidth)})}
 const k=visualTier(g.s.level),p=g.player;
 // v38.20 (pack §7): A's gold Zzz — warm gold, bold upright, glowing;
 // never the lavender italic of mob Sleep.
 for(const q of glyphs){const u=q.t/1.6,rise=48*E(u),sc=q.scale*(u<.8?.6+.4*(u/.8):1-(u-.8)/.2*.6),a=u<.8?1:1-(u-.8)/.2;scope(c,()=>{c.translate(q.x+q.side*14*u+Math.sin(u*5+q.side)*3,q.y-rise);c.globalAlpha=Math.max(0,a)*.95;try{c.shadowColor='#ffd98a';c.shadowBlur=7}catch{}c.fillStyle='#ffd98a';c.font=`bold ${Math.round(15*sc)}px Verdana, sans-serif`;c.textAlign='center';c.fillText('Zzz',0,0)})}
 if(g.s.boosts[1]>0||rested>0){const elapsed=g.time-shieldHitAt,pulse=elapsed>=0&&elapsed<.42?Math.sin(elapsed/.42*Math.PI)*.09:0,r=(44+k*3)*(1-pulse);
  if(g.s.boosts[1]>0){const bub=packArt['fx-bubble'];if(bub?.naturalWidth){const d=(124+6*Math.sin(g.time*2))*(1+pulse);scope(c,()=>{c.translate(p.x,p.y-38);c.globalAlpha=.55;c.drawImage(bub,-d/2,-d/2,d,d)})}else{const dome=packArt['fx-dome-s'];if(dome?.naturalWidth){const dw=(124+6*Math.sin(g.time*2))*(1+pulse),dh=dw*dome.naturalHeight/dome.naturalWidth;scope(c,()=>{c.globalAlpha=.95;try{c.globalCompositeOperation='screen'}catch{}c.drawImage(dome,p.x-dw/2,p.y-dh,dw,dh)})}else dreamBubble(c,p.x,p.y-32,r,k,.80,g.time)}}
  else if(rested>0)dreamBubble(c,p.x,p.y-32,r,k,.55,g.time);
  if(rested>0)halo(c,p.x,p.y-32,r+4,1.1,k,.30+rested/(g.maxHP*.12)*.25,2);if(pulse>0)halo(c,p.x,p.y-32,r+24*E(elapsed/.42),1.1,k,(1-elapsed/.42)*.76,4);}
 // v38.20 (pack §8): Pendy thought-bubble — repo sprite 05, never flipped.
 if(pendy){const cl=packArt['fx-dream-cloud'],sprite=dreamFamily[5],mat=E(Math.min(1,(g.time-pendy.start)/.25)),pop=pendy.out>0?1+ .15*U(pendy.out/.2):1,alpha=pendy.out>0?1-U(pendy.out/.45):mat,bob=Math.sin(g.time*2)*4;
  if(cl?.naturalWidth){for(const [tw,tox] of [[26,.55],[16,.8]])scope(c,()=>{c.translate(p.x+(pendy.x-p.x)*tox,(p.y-PLAYER_H-6)+(pendy.y+26-(p.y-PLAYER_H-6))*tox);c.globalAlpha=.5*alpha;c.drawImage(cl,-tw/2,-tw*cl.naturalHeight/cl.naturalWidth/2,tw,tw*cl.naturalHeight/cl.naturalWidth)})}
  scope(c,()=>{c.translate(pendy.x,pendy.y+bob);c.scale(mat*pop,mat*pop);c.globalAlpha=alpha;if(cl?.naturalWidth)c.drawImage(cl,-43,-86*cl.naturalHeight/cl.naturalWidth/2,86,86*cl.naturalHeight/cl.naturalWidth);if(sprite?.complete&&sprite.naturalWidth){const sw=48,sh=sw*sprite.naturalHeight/sprite.naturalWidth;c.save();c.rotate(Math.sin(g.time*1.6)*.05);const bs=1+.03*Math.sin(g.time*2.4);c.scale(bs,bs);c.drawImage(sprite,-sw/2,-sh/2,sw,sh);c.restore();if(cl?.naturalWidth){c.globalAlpha=alpha*.16;c.drawImage(cl,-43,-86*cl.naturalHeight/cl.naturalWidth/2,86,86*cl.naturalHeight/cl.naturalWidth)}}})}
 for(const m of g.enemies){const d=drowsy.get(m),asleep=m.effect==='sleep'&&m.stun>0;if(asleep||d?.stacks){const n=asleep?3:d.stacks;for(let j=0;j<n;j++){const q=(g.time*.62+j*.29)%1;scope(c,()=>{c.fillStyle='#e4d7f6';c.font=`italic bold ${12+j*3}px Georgia`;c.globalAlpha=.75*Math.sin(q*Math.PI);c.fillText(j===2?'Z':'z',m.x+8+j*8+Math.sin(q*TAU)*7,cy(m)-m.w*.54-q*37)})}}}
 }
 return {cast,autoB:()=>cast(2,{},true),update,reset,recordOverheal,paint,paintBackground,effects,absorb,get rested(){return rested},get stage(){return stage()},get count(){return count()},comboStage:stage,comboCount:count,getDrowsy:m=>drowsy.get(m)?.stacks||0,get parts(){return parts},get debris(){return debris},get backdrop(){return backdrop},get pillow(){return pillow},get pendy(){return pendy},get glyphs(){return glyphs},fallTargets};
}


return {DREAM,tierOf,nameOf,visualTier,dreamController,coneGeo,Z_RANGE,Z_HALF,Z_BLEED,packArt,ready:()=>Promise.all([...cloudArt,...dreamFamily,...cinematicSky,...Object.values(packArt)].map(im=>typeof im.decode==='function'?im.decode():Promise.resolve()))};
}

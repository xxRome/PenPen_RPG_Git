import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import { SCOOP_SKILLS } from './scoopen-config.js';
import { hitY } from '../world/plane.js';
// Dependency adapter around the exact approved preview source.
// Pass production engine functions and sizes; create once per game world.
export function createScoopenSkills({spell, contact, obstructed, clamp, worldWidth, PLAYER_H=64, MOB_W=74, BOSS_H=99, ROMANS=['I','II','III','IV','V','VI','VII','VIII','IX','X'], TEXTURE_DATA}) {
 const M={'combat/skill-effects.js':{contact},'combat/projectiles.js':{obstructed}};
 const W=worldWidth;
// v50.38 (xxRome, via Skills Edit chat): the kit's old internal copy of
// SCOOP_SKILLS is deleted — the single table is the one scoopen-config
// rebuilds from the SKILLS modules in skill-numbers/scoopen.js. (The
// internal copy's Z desc wording differed from the panel table's; the
// desc is never read inside this controller, only levels/name are.)
const acousticTier=(level,slot)=>SCOOP_SKILLS[slot].levels.findLastIndex(v=>level>=v);
const acousticName=(level,slot)=>SCOOP_SKILLS[slot].name+(acousticTier(level,slot)>=0?' '+ROMANS[acousticTier(level,slot)]:'');
const paletteFor=level=>level<20?0:level<50?1:level<80?2:level<100?3:level<150?4:5; // v37.1: shared ladder thresholds mapped onto the 6 palettes
const ACOUSTIC_PALETTES=[
 ['#142b39','#607d95','#9cd2e5','#e3f4fa','#c29a9a','#d9bfb6'],
 ['#25283d','#587eaa','#7cc9eb','#e5f6ff','#bd84a9','#f0b8cc'],
 ['#242039','#6073b3','#6cbee1','#dceefd','#c062a6','#efbdad'],
 ['#192b44','#527dbd','#57c4db','#d5f7ff','#c35bb0','#ffd1a6'],
 ['#201b42','#6d65c6','#4fc6df','#e3f9ff','#e16da5','#f2bf85'],
 ['#161b38','#6860bf','#5de4ef','#edf9ff','#ea73ba','#ffd397']
];
const u01=v=>Math.max(0,Math.min(1,v)),easeA=v=>1-(1-u01(v))**3,smoothA=v=>{v=u01(v);return v*v*(3-2*v)},TAU_A=Math.PI*2;
const arand=(a,b=0)=>{const n=Math.sin(a*127.1+b*311.7+7.19)*43758.5453123;return n-Math.floor(n)};
const acousticTextures={};
// TEXTURE_DATA is populated by the HTML builder (original transparent noise textures).
for(const [key,uri] of Object.entries(TEXTURE_DATA)){if(typeof Image==='undefined')continue;const im=new Image();im.src=uri;acousticTextures[key]=im;}
function scope(c,fn){c.save();try{fn()}finally{c.restore()}}
function haze(c,x,y,rx,ry,k,alpha,rot=0){if(rx<=0||ry<=0||alpha<=0)return;scope(c,()=>{c.translate(x,y);c.rotate(rot);c.scale(rx,ry);c.globalAlpha=u01(alpha);const im=acousticTextures[k>=4?'aurora':k>=2?'rose':'ice'];if(im?.complete&&im.naturalWidth)c.drawImage(im,-1,-1,2,2);else{const gr=c.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,ACOUSTIC_PALETTES[k][2]+'66');gr.addColorStop(1,'#0000');c.fillStyle=gr;c.fillRect(-1,-1,2,2)}})}
// Textured curved compression surface. A broad, shaded shell surrounds a narrow specular edge.
function compression(c,x,y,r,aspect,start,end,width,p,alpha,seed,k=0,rotation=0){
 if(r<1||alpha<=0)return;
 scope(c,()=>{c.translate(x,y);c.rotate(rotation);c.scale(1,aspect);const steps=96;
 const pt=(t,off)=>{const a=start+(end-start)*t,env=Math.sin(Math.PI*t)**.65,n=(Math.sin(a*13+seed)*.008+Math.cos(a*7-seed)*.006)*r*(k>=3?1:.35),rr=Math.max(.2,r+n+off*env);return [Math.cos(a)*rr,Math.sin(a)*rr]};
 const path=(outer,inner)=>{c.beginPath();for(let j=0;j<=steps;j++){const a=pt(j/steps,outer);j?c.lineTo(...a):c.moveTo(...a)}for(let j=steps;j>=0;j--)c.lineTo(...pt(j/steps,-inner));c.closePath()};
 const gr=c.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,p[0]+'16');gr.addColorStop(.19,p[1]+'60');gr.addColorStop(.36,p[2]+'80');gr.addColorStop(.46,p[3]+'b8');gr.addColorStop(.53,p[0]+'28');gr.addColorStop(.70,p[4]+'90');gr.addColorStop(.81,p[2]+'55');gr.addColorStop(1,p[0]+'08');
 // Dark pressure trough and faint outer condensation ahead of the visible wave.
 c.globalAlpha=u01(alpha*.32);path(width*1.7,width*1.6);c.fillStyle=gr;c.fill();
 c.globalAlpha=u01(alpha*.92);path(width*.85,width*1.0);c.fillStyle=gr;c.fill();
 if(k>=2){scope(c,()=>{c.clip();haze(c,0,0,r*1.1,r*1.1,k,alpha*.7,seed*.1)})}
 c.globalAlpha=u01(alpha*.76);c.strokeStyle=p[3];c.lineWidth=Math.min(2.4,Math.max(.65,width*.095));c.beginPath();for(let j=0;j<=steps;j++){const a=pt(j/steps,width*.24);j?c.lineTo(...a):c.moveTo(...a)}c.stroke();
 c.globalAlpha=u01(alpha*.48);c.strokeStyle=p[4];c.lineWidth=Math.max(.65,width*.07);c.beginPath();for(let j=0;j<=steps;j++){const a=pt(j/steps,-width*.4);j?c.lineTo(...a):c.moveTo(...a)}c.stroke();
 // Broken specular glints, each bounded to the travelling shell.
 for(let j=0;j<5+(k>=3?3:0);j++){const t=arand(j,seed+31)*.90,l=.025+arand(j,seed+32)*.085;c.globalAlpha=u01(alpha*(.28+.27*arand(j,seed+33)));c.strokeStyle=j%3?p[3]:p[5];c.lineWidth=.7+width*.05;c.beginPath();for(let z=0;z<=8;z++){const a=pt(Math.min(1,t+l*z/8),width*.53);z?c.lineTo(...a):c.moveTo(...a)}c.stroke()}
 // Fine striations create a rippled, moving refraction surface rather than a neon line.
 c.globalAlpha=u01(alpha*.28);c.strokeStyle=p[2];c.lineWidth=.7;for(let j=0;j<12+k*3;j++){const t=arand(j,seed),a=pt(t,-width*.65),b=pt(Math.min(1,t+.022+arand(j,seed+1)*.038),width*.23);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 })
}
function shock(c,x,y,age,range,k,p,alpha=1,seed=0,life=.34,aspect=.72){if(age<0||age>=life)return;const q=u01(age/life),r=8+range*easeA(q),fade=alpha*(1-q)**1.25;
 compression(c,x,y,r,aspect,.02,TAU_A-.02,5+k*1.7,p,fade,seed,k);
 if(k>=2)compression(c,x,y,r*.86,aspect,.08,TAU_A-.08,2+k,p,fade*.43,seed+4,k);
}
function mote(c,x,y,s,a,p,alpha,seed=0){if(alpha<=0||s<=0)return;scope(c,()=>{c.translate(x,y);c.rotate(a);c.globalAlpha=u01(alpha);const gr=c.createLinearGradient(-s,-s,s,s);gr.addColorStop(0,p[0]);gr.addColorStop(.5,seed%2?p[2]:p[4]);gr.addColorStop(.8,p[3]);gr.addColorStop(1,p[1]);c.fillStyle=gr;c.beginPath();c.moveTo(-s*.8,-s*.16);c.lineTo(-s*.22,-s*.65);c.lineTo(s,-s*.2);c.lineTo(s*.25,s*.48);c.closePath();c.fill();})}
function motes(c,x,y,age,k,p,seed,range,life=.3,n=12){if(age<0||age>=life)return;const q=u01(age/life),fade=(1-q)**1.5;for(let j=0;j<n;j++){const a=j*2.399963+seed*.17,d=(8+range*easeA(q))*(.25+.75*arand(j,seed)),s=(1.5+arand(j,seed+8)*4)*(1-q*.4);mote(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.75,s,a+q*(j%2?2:-2),p,fade*.8,j)}}
// Iridescent acoustic cavitation: lobes grow outward from the impact and leave a thin pressure shell.
function cavitation(c,x,y,age,r,k,p,seed,alpha=1,life=.42){if(age<0||age>=life)return;const q=u01(age/life),grow=easeA(age/(life*.48)),fade=alpha*(1-q)**1.35;scope(c,()=>{c.translate(x,y);for(let j=0;j<5+k;j++){const a=j*2.39996+seed*.12,dist=r*grow*(.12+.35*arand(j,seed+10)),rx=r*(.20+.26*arand(j,seed+11))*(.25+.75*grow),ry=rx*(.54+.42*arand(j,seed+12));haze(c,Math.cos(a)*dist,Math.sin(a)*dist*.8,rx,ry,k,fade*.88,a+q*.8)}
 for(let j=0;j<5+k*2;j++){const a=j*2.39996+seed*.23,d=r*grow*(.64+.42*arand(j,seed)),w=2+k*.8;scope(c,()=>{c.rotate(a);const gr=c.createLinearGradient(0,0,Math.max(1,d),0);gr.addColorStop(0,p[0]+'00');gr.addColorStop(.24,p[j%2?4:2]+'ac');gr.addColorStop(.48,p[3]+'db');gr.addColorStop(.78,p[j%3?2:5]+'88');gr.addColorStop(1,p[1]+'00');c.globalAlpha=u01(fade*.75);c.fillStyle=gr;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*.24,-w*2,d*.54,-w*.42);c.quadraticCurveTo(d*.82,w*.72,d,0);c.quadraticCurveTo(d*.61,w*2,d*.31,w*.4);c.closePath();c.fill()})}
 })}
// Sculpted musical note, with shaded metallic core and a narrow colored reflection.
function note(c,x,y,size,angle,p,alpha,pitch){scope(c,()=>{c.translate(x,y);c.rotate(angle);c.scale(size/40,size/40);c.globalAlpha=u01(alpha);const gr=c.createLinearGradient(-15,-20,17,20);gr.addColorStop(0,p[1]);gr.addColorStop(.35,p[3]);gr.addColorStop(.55,p[2]);gr.addColorStop(.84,p[4]);gr.addColorStop(1,p[0]);c.fillStyle=gr;c.strokeStyle=p[3];c.lineWidth=.9;c.beginPath();c.ellipse(-8,12,10,6,-.4,0,TAU_A);c.fill();c.stroke();c.fillRect(0,-21,4,33);c.beginPath();c.moveTo(1,-21);c.bezierCurveTo(18,-19,21,-10,11,0);c.bezierCurveTo(16,-10,7,-12,1,-12);c.closePath();c.fill();if(pitch===2){c.beginPath();c.ellipse(15,6,8,5,-.4,0,TAU_A);c.fill();c.fillRect(21,-23,3,29);c.fillRect(0,-23,24,5);}})}
// Original shaded product-inspired props, cached grilles and animated diaphragms.
let speakerMesh;
function getSpeakerMesh(){return speakerMesh??=(()=>{const tile=document.createElement('canvas');tile.width=tile.height=8;const c=tile.getContext('2d');c.fillStyle='#0e1922';c.fillRect(0,0,8,8);for(let j=0;j<4;j++){const x=(j%2)*4,y=Math.floor(j/2)*4;c.fillStyle='#71818c';c.fillRect(x,y+1,2,1);c.fillStyle='#03090e';c.fillRect(x+2,y+2,2,2);}return tile})();}
function musicGlyph(c,x,y,size,p,alpha,paired){scope(c,()=>{c.translate(x,y);c.scale(size/44,size/44);c.globalAlpha=u01(alpha);const gr=c.createLinearGradient(-18,-24,19,17);gr.addColorStop(0,p[0]);gr.addColorStop(.22,p[2]);gr.addColorStop(.40,p[3]);gr.addColorStop(.48,p[1]);gr.addColorStop(.72,p[4]);gr.addColorStop(1,p[0]);c.fillStyle=gr;c.strokeStyle=p[3];c.lineWidth=.85;const heads=paired?[[-12,13],[10,7]]:[[-4,12]];for(const [X,Y] of heads){c.beginPath();c.ellipse(X,Y,9,5.8,-.4,0,TAU_A);if(!paired){c.ellipse(X,Y,5.2,2.7,-.4,0,TAU_A);c.fill('evenodd');}else c.fill();c.beginPath();c.ellipse(X,Y,9,5.8,-.4,0,TAU_A);c.stroke();c.fillRect(X+7,-23,3,Y+23);}if(paired){c.beginPath();c.moveTo(-5,-24);c.lineTo(20,-29);c.lineTo(20,-23);c.lineTo(-5,-18);c.closePath();c.fill();c.stroke();}})}
function jblModel(level){return level<50?0:level<100?1:level<150?2:3} // v37.1: speaker models on the shared ladder (tier IV at 50)
function jblDimensions(model){return [[72,31],[100,47],[135,67],[88,150]][model]}
function speakerCone(c,x,y,r,p,pulse){scope(c,()=>{const alpha=c.globalAlpha;c.translate(x,y);const q=1+.055*pulse;const g=c.createRadialGradient(-r*.16,-r*.20,0,0,0,r);g.addColorStop(0,'#91a2ad');g.addColorStop(.22,'#283643');g.addColorStop(.40,'#101820');g.addColorStop(.76,'#384959');g.addColorStop(.89,'#080d14');g.addColorStop(1,'#8395a2');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU_A);c.fill();c.strokeStyle='#0a1019';c.lineWidth=2;c.stroke();c.scale(q,q);c.strokeStyle=p[2];c.globalAlpha=alpha*(.50+.38*pulse);c.lineWidth=1.8;c.beginPath();c.arc(0,0,r*.8,0,TAU_A);c.stroke();c.strokeStyle=p[4];c.globalAlpha=alpha*.6;c.beginPath();c.arc(0,0,r*.8,.55,2.5);c.stroke();c.globalAlpha=alpha;c.fillStyle='#16222d';c.beginPath();c.arc(0,0,r*.30,0,TAU_A);c.fill();c.strokeStyle='#71869a';c.lineWidth=.7;c.stroke();})}
function paintJBL(c,x,y,model,p,age,alpha,dir){const [w,h]=jblDimensions(model),pulse=Math.exp(-Math.max(0,age-.095)*18)*u01(age/.095);scope(c,()=>{c.translate(x,y);c.scale(dir,1);c.translate(-pulse*3,0);c.globalAlpha=u01(alpha);const depth=model===3?13:10;
 const body=c.createLinearGradient(-w/2,-h/2,w/2,h/2);body.addColorStop(0,'#9aaab3');body.addColorStop(.12,'#354956');body.addColorStop(.32,'#1c2934');body.addColorStop(.72,'#111b25');body.addColorStop(1,'#4b626f');
 if(model===3){c.strokeStyle='#a6b7c1';c.lineWidth=4;c.beginPath();c.moveTo(-w*.22,-h/2+6);c.lineTo(-w*.22,-h/2-19);c.lineTo(w*.20,-h/2-19);c.lineTo(w*.20,-h/2+6);c.stroke();c.strokeStyle='#202b35';c.lineWidth=7;c.beginPath();c.moveTo(-w*.23,-h/2-19);c.lineTo(w*.21,-h/2-19);c.stroke();for(const X of [-w*.33,w*.36]){c.fillStyle='#0a1118';c.beginPath();c.arc(X,h/2+1,8,0,TAU_A);c.fill();c.strokeStyle='#718593';c.lineWidth=1.4;c.stroke();}}
 if(model===2){c.strokeStyle='#15212b';c.lineWidth=11;c.beginPath();c.moveTo(-w*.31,-h*.35);c.quadraticCurveTo(-w*.29,-h*.89,0,-h*.87);c.quadraticCurveTo(w*.29,-h*.89,w*.31,-h*.35);c.stroke();c.strokeStyle='#889da9';c.lineWidth=2;c.stroke();}
 c.fillStyle=body;c.beginPath();c.roundRect(-w/2,-h/2,w,h,model===3?9:h*.43);c.fill();c.strokeStyle='#8ba1b2';c.lineWidth=1.1;c.stroke();scope(c,()=>{c.beginPath();c.roundRect(-w/2+4,-h/2+4,w-8,h-8,model===3?5:h*.32);c.clip();c.fillStyle=c.createPattern(getSpeakerMesh(),'repeat');c.fillRect(-w/2,-h/2,w,h);const shade=c.createLinearGradient(0,-h/2,0,h/2);shade.addColorStop(0,'#cbe7f333');shade.addColorStop(.45,'#0000');shade.addColorStop(1,'#000b');c.fillStyle=shade;c.fillRect(-w/2,-h/2,w,h);});
 if(model===3){for(const Y of [-h*.24,h*.23])speakerCone(c,0,Y,w*.31,p,pulse);c.fillStyle='#364a55';c.fillRect(-w*.33,-4,w*.66,8);}else{scope(c,()=>{c.translate(w/2-depth*.65,0);c.scale(.42,1);speakerCone(c,0,0,h*.41,p,pulse);});c.strokeStyle='#9babb955';c.lineWidth=1;c.beginPath();c.moveTo(-w*.32,-h*.37);c.lineTo(w*.30,-h*.37);c.stroke();if(model===1){c.strokeStyle='#b0a1a9';c.lineWidth=2;c.beginPath();c.arc(-w*.36,-h*.46,5,0,TAU_A);c.stroke();}}
 // Small iconic orange mark, upright even when facing left.
 scope(c,()=>{c.scale(dir,1);c.fillStyle='#d95024';c.fillRect(-10,-5,20,10);c.fillStyle='#fff';c.textAlign='center';c.font='bold 8px Arial';c.fillText('JBL',0,3);});c.fillStyle='#78c9d5';c.fillRect(-4,-h/2+3,8,1.6);
 })}
// Down-firing cabinet: a faceted enclosure, bottom cone and a vibrating suspension.
function bassCabinet(c,x,y,size,p,pulse,dir,alpha){scope(c,()=>{c.translate(x,y);c.rotate(dir*.18);c.scale(size/80,size/80);c.globalAlpha=u01(alpha);const g=c.createLinearGradient(-35,-25,35,23);g.addColorStop(0,'#a5bccc');g.addColorStop(.17,'#426477');g.addColorStop(.52,'#142c3b');g.addColorStop(1,'#0b151e');c.fillStyle=g;c.strokeStyle='#83afc5';c.lineWidth=1.3;c.beginPath();c.roundRect(-36,-21,72,37,6);c.fill();c.stroke();c.fillStyle=c.createPattern(getSpeakerMesh(),'repeat');c.fillRect(-29,-16,58,22);scope(c,()=>{c.translate(0,15);c.scale(1,.34);speakerCone(c,0,0,31,p,pulse);});c.fillStyle='#e7a4ca';c.fillRect(-28,-19,56,2);c.fillStyle='#9fdbef';c.fillRect(-4,-10,8,2);})}
function speaker(c,x,y,s,p,age,beat,alpha=1){scope(c,()=>{c.translate(x,y);c.scale(s,s);c.globalAlpha=u01(alpha);const body=c.createLinearGradient(-25,-48,25,48);body.addColorStop(0,'#657484');body.addColorStop(.18,'#26313e');body.addColorStop(.65,'#111723');body.addColorStop(1,'#536373');c.fillStyle=body;c.strokeStyle='#91a6b8';c.lineWidth=1.3;c.beginPath();c.roundRect(-28,-51,56,102,8);c.fill();c.stroke();for(const [cy,r] of [[-27,14],[20,22]]){const gr=c.createRadialGradient(-r*.2,cy-r*.25,1,0,cy,r);gr.addColorStop(0,'#17222e');gr.addColorStop(.27,'#354b5e');gr.addColorStop(.48,'#111b26');gr.addColorStop(.75,'#617b8a');gr.addColorStop(.88,'#1a2530');gr.addColorStop(1,'#89a2ae');c.fillStyle=gr;c.beginPath();c.arc(0,cy,r,0,TAU_A);c.fill();c.strokeStyle=p[2];c.lineWidth=.6+beat*1.7;c.globalAlpha=u01(alpha*(.4+.5*beat));c.stroke();c.globalAlpha=u01(alpha);c.fillStyle='#0e1721';c.beginPath();c.arc(0,cy,r*.30*(1+beat*.22),0,TAU_A);c.fill()}for(let i=0;i<6;i++){c.fillStyle=i<Math.round(2+beat*4)?p[4]:'#314354';c.fillRect(-20+i*7,44,4,2)}})}
function waveBeam(c,x,y,tx,ty,age,lock,k,p,alpha,seed,focused=true){const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);if(len<1||alpha<=0)return;scope(c,()=>{c.translate(x,y);c.rotate(Math.atan2(dy,dx));const w=focused?13+k*5:20+k*6;
 const q=u01(age/lock),form=easeA(age/.09),end=len*form;haze(c,end*.55,0,Math.max(1,end*.64),w*2.4,k,alpha*(k>=2?.84:.25));
 if(k>=3){const gr=c.createLinearGradient(0,-w,0,w);gr.addColorStop(0,p[0]+'00');gr.addColorStop(.20,p[1]+'55');gr.addColorStop(.43,p[2]+'b0');gr.addColorStop(.50,p[3]+'bb');gr.addColorStop(.60,p[4]+'9a');gr.addColorStop(1,p[0]+'00');c.globalAlpha=u01(alpha*.68);c.fillStyle=gr;c.beginPath();c.moveTo(0,0);for(let i=1;i<=36;i++){const t=i/36;c.lineTo(end*t,-w*Math.sin(Math.PI*t)**.60*(.7+.18*Math.sin(t*19-age*30)))}for(let i=36;i>=0;i--){const t=i/36;c.lineTo(end*t,w*Math.sin(Math.PI*t)**.60*(.6+.22*Math.sin(t*17+age*30)))}c.closePath();c.fill();}
 // Phase-coherent counterpropagating sine ribbons, narrowing at the target.
 for(let j=0;j<3+(k>=3?2:0);j++){const phase=age*29+j*1.8,amp=w*(.8-j*.10),gr=c.createLinearGradient(0,0,Math.max(1,end),0);gr.addColorStop(0,p[1]+'12');gr.addColorStop(.23,j%2?p[4]:p[2]);gr.addColorStop(.75,j%2?p[2]:p[4]);gr.addColorStop(1,p[3]);c.globalAlpha=u01(alpha*(.68-j*.065));c.strokeStyle=gr;c.lineWidth=(j===0?3.5:1.3)+k*.25;c.beginPath();for(let i=0;i<=44;i++){const t=i/44,xx=end*t,yy=Math.sin(t*(11+k*2)-phase)*amp*Math.sin(Math.PI*t)**.55;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
 for(let j=0;j<3+k;j++){const t=(age*(3.4+k*.28)+j/(3+k))%1,xx=end*t,rr=w*(.32+.60*Math.sin(Math.PI*t));compression(c,xx,0,rr,.56,-Math.PI*.84,Math.PI*.84,2+k*.5,p,alpha*.57,seed+j,k,Math.PI/2)}
 })}
// Original procedural venue scenery. Cached static architecture, live stage lighting.
const venueCache=new Map();
const VENUE_NAMES=['Stage','Theatre','Concert Hall','Arena Stadium'];
const VENUE_DIMS=[[360,238],[560,330],[820,420],[1160,492]];
function concertBackdrop(t){
 if(venueCache.has(t))return venueCache.get(t);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=480;const c=canvas.getContext('2d');
 const W=1000,H=480,deck=410;
 function rect(x,y,w,h,a,b,vertical=true){const g=c.createLinearGradient(x,y,vertical?x:x+w,vertical?y+h:y);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h)}
 function poly(pts,fill,stroke,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function line(x,y,X,Y,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function metal(x,y,w,h){const g=c.createLinearGradient(x,y,x+w,y);g.addColorStop(0,'#111923');g.addColorStop(.18,'#71838d');g.addColorStop(.42,'#2c3845');g.addColorStop(.70,'#54616d');g.addColorStop(1,'#131a23');c.fillStyle=g;c.fillRect(x,y,w,h)}
 function truss(x,y,w,h){metal(x,y,w,5);metal(x,y+h-5,w,5);for(let j=0;j<w/32;j++){const X=x+j*32;line(X,y+4,Math.min(x+w,X+32),y+h-4,'#657787',2);line(X,y+h-4,Math.min(x+w,X+32),y+4,'#343f4d',2)}line(x,y,x,y+h,'#a6b7bf',2);line(x+w,y,x+w,y+h,'#77858f',2)}
 function wood(x,y,w,h,seed){rect(x,y,w,h,'#aa7650','#34231e',false);for(let i=0;i<w/12;i++){const X=x+i*12;line(X,y,X,y+h,'#37271f',.9);for(let j=0;j<3;j++){const z=X+arand(i,seed+j)*10;line(z,y,z+2,y+h,i%2?'#c2926466':'#221a1733',.6)}}}
 function curtain(x,y,w,h){const g=c.createLinearGradient(x,y,x+w,y);for(let j=0;j<=20;j++)g.addColorStop(j/20,j%2?'#572638':'#210e20');c.fillStyle=g;c.fillRect(x,y,w,h);for(let j=0;j<10;j++){const X=x+(j+.5)*w/10;line(X,y,X-3,y+h,'#ab53644f',1.5)} }
 function lamp(x,y,r){metal(x-r,y-r,r*2,r*1.4);const g=c.createRadialGradient(x-r*.25,y-r*.2,0,x,y,r);g.addColorStop(0,'#e6e7e2');g.addColorStop(.25,'#a0bdca');g.addColorStop(.8,'#334754');g.addColorStop(1,'#0b1017');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.62,0,0,TAU_A);c.fill()}
 function array(x,y,n){for(let i=0;i<n;i++){const dx=i*i*.7;rect(x+dx,y+i*24,53,22,'#334452','#0b1017',false);c.strokeStyle='#6b7983';c.strokeRect(x+dx,y+i*24,53,22);for(let j=0;j<4;j++)line(x+dx+5,y+i*24+4+j*4,x+dx+48,y+i*24+4+j*4,'#111a22',1.5)}}
 // Deep set architecture, leaving a luminous centre rather than a flat solid overlay.
 rect(0,0,W,deck,'#080e18','#192330');
 if(t===0){
  curtain(85,65,830,345);wood(40,75,43,335,4);wood(917,75,43,335,6);truss(74,55,852,25);
  for(let i=0;i<7;i++)lamp(140+i*120,86,12);
  // Low stage equipment and monitor wedges, modest live-music room.
  for(const x of [115,840]){rect(x,255,55,150,'#36404a','#10151c',false);for(let j=0;j<2;j++){c.fillStyle='#0e141b';c.beginPath();c.arc(x+27,285+j*62,23,0,TAU_A);c.fill();c.strokeStyle='#53636e';c.stroke()}}
 }else if(t===1){
  // Traditional horseshoe theatre with a layered gilded proscenium and velvet folds.
  rect(0,0,W,deck,'#482b30','#17131e');
  for(const d of [-1,1]){const x=d<0?0:850;for(let row=0;row<2;row++){const y=110+row*117;rect(x,y,150,78,'#21151d','#4c2930');rect(x,y+65,150,12,'#bc935b','#513c31');for(let j=0;j<5;j++)metal(x+j*30,y+19,6,48)}}
  c.save();c.beginPath();c.moveTo(145,410);c.lineTo(145,132);c.bezierCurveTo(145,15,855,15,855,132);c.lineTo(855,410);c.closePath();c.clip();rect(140,25,720,390,'#0c1529','#151320');curtain(145,60,710,350);c.restore();
  for(let j=0;j<6;j++){c.beginPath();c.moveTo(135-j*7,410);c.lineTo(135-j*7,135);c.bezierCurveTo(135-j*7,5-j*2,865+j*7,5-j*2,865+j*7,135);c.lineTo(865+j*7,410);c.lineWidth=j===0?9:5;c.strokeStyle=['#d8af6d','#70513b','#ba8b52','#452e2b','#a5794e','#5f463d'][j];c.stroke()}
  for(const x of [145,780]){curtain(x,107,75,303);line(x,250,x+75,250,'#cfa26c',5)}
  truss(225,103,550,18);for(let j=0;j<7;j++)lamp(252+j*82,128,9);
 }else if(t===2){
  // Concert hall: warm acoustic timber panels, suspended reflectors, pipe organ.
  wood(0,0,1000,410,9);for(const d of [-1,1]){const x=d<0?0:795;for(let i=0;i<5;i++){const xx=x+i*41;poly([[xx,30],[xx+35,42],[xx+35,410],[xx,410]],i%2?'#6a4934':'#855d43','#342a24',1)}for(let j=0;j<2;j++){const y=105+j*120;rect(x,y,205,42,'#342622','#141c27');rect(x,y+37,205,10,'#b98a62','#4c3529')}}
  rect(210,48,580,362,'#2f241f','#131923');
  for(let j=0;j<31;j++){const x=250+j*16,h=120+Math.sin(j/30*Math.PI)*132+Math.cos(j*.72)*24,y=355-h;metal(x,y,12,h);rect(x+2,y+5,8,4,'#d4c2a0','#756655');rect(x+4,y+h-24,5,17,'#171b20','#0d1117');line(x+1,y+2,x+1,y+h,'#d8c3a86b',1)}
  for(let j=0;j<3;j++){const y=12+j*28,span=440-j*82;poly([[500-span,y],[500+span,y],[500+span-38,y+18],[500-span+38,y+18]],'#a08b71','#d2b48c',1);line(500-span+38,y+19,500+span-38,y+19,'#302824',3)}
  truss(220,112,560,16);for(let j=0;j<9;j++)lamp(240+j*65,135,9);
 }else{
  // Stadium bowl: roof lattice, tiered crowd lighting, giant LED and line arrays.
  rect(0,0,W,410,'#0c1728','#192536');
  for(let r=0;r<5;r++){const y=130+r*48;for(const d of [-1,1]){const x=d<0?0:790;rect(x,y,210,39,'#202c3e','#0c1420');line(x,y+38,x+210,y+38,'#6c7889',2);for(let j=0;j<24;j++){const X=x+j*9+3,yy=y+8+arand(j,r+5)*21;c.fillStyle=['#3a5269','#8f628e','#607d93','#b7a482'][Math.floor(arand(j,r+22)*4)];c.fillRect(X,yy,2,2)}}}
  for(let j=0;j<11;j++){const x=j*100;line(500,3,x,100,'#475a6b',3);line(x,100,500,32,'#213343',1.5)}
  truss(75,49,850,26);truss(140,92,720,24);
  for(const x of [90,890]){metal(x,66,20,344);for(let j=0;j<10;j++)line(x,70+j*32,x+20,100+j*32,'#788794',2)}
  rect(220,132,560,245,'#182535','#080e17');c.strokeStyle='#596f84';c.lineWidth=6;c.strokeRect(220,132,560,245);
  for(let j=0;j<9;j++)lamp(180+j*80,125,10);
  array(133,120,8);array(809,120,8);
  for(const x of [32,905]){rect(x,212,63,154,'#224367','#091222');c.strokeStyle='#6a8ba6';c.strokeRect(x,212,63,154);for(let j=0;j<12;j++)line(x+3,220+j*12,x+60,220+j*12,'#527e9850',1)}
 }
 // Deck geometry, wood or industrial steel, recessed fascia and stairs.
 const floor=t===3?'#293445':'#856346';poly([[100,365],[900,365],[985,420],[15,420]],floor,t===3?'#8093a1':'#d0ab79',1.5);
 for(let j=0;j<24;j++){const x=100+j*800/23;line(x,365,15+j*970/23,420,t===3?'#111b28':'#4b3528',1)}
 rect(15,420,970,38,t===3?'#303e4c':'#59402d','#0c1119');line(16,421,984,421,t===3?'#92c5d3':'#e6bc82',3);for(let j=0;j<4;j++)rect(420-j*15,458+j*5,160+j*30,5,'#697684','#121921');
 for(const x of [255,695])poly([[x,396],[x+42,396],[x+51,416],[x-8,416]],'#17212b','#596a75',1.5);
 // Subtle texture, fixed per venue, not random each animation frame.
 for(let j=0;j<3000;j++){const x=arand(j,90+t)*W,y=arand(j,91+t)*H;c.fillStyle=j%2?'#e5caaa0d':'#05080d13';c.fillRect(x,y,.8+arand(j,92)*2,.8)}
 // feather silhouette to avoid hard rectangular screen edges
 c.globalCompositeOperation='destination-in';const mask=c.createLinearGradient(0,0,W,0);mask.addColorStop(0,'#0000');mask.addColorStop(.035,'#000');mask.addColorStop(.965,'#000');mask.addColorStop(1,'#0000');c.fillStyle=mask;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';venueCache.set(t,canvas);return canvas;
}
function paintConcertVenue(c,f,time){
 const t=f.tier,age=time-f.start;if(age<0||age>=f.life)return;
 const [w,h]=VENUE_DIMS[t],cx=f.x,y=f.foot-.7*h; // ulti centring (xxRome, 2026-12-26): venue centred on the cast x (no edge clamp shifting the centre) and the player line (f.foot) sits 70% from the venue's top / 30% from its bottom
 const done=f.beats.length===f.lines,last=done?time-f.beats.at(-1).time:-1,form=easeA(age/Math.max(.12,Math.min(.22,f.times[0]))),out=done?1-u01((last-.18)/.72):1;
 if(out<=0||form<=0)return;const pal=ACOUSTIC_PALETTES[f.k],beat=f.beats.at(-1),pulse=beat?Math.exp(-Math.max(0,time-beat.time)*12):0;
 scope(c,()=>{c.translate(cx,y+h);c.scale(w/1000,h/480);c.translate(-500,-480);c.globalAlpha=form*out*.95;c.drawImage(concertBackdrop(t),0,0);
  if(t===0||t===3){const led=t===0?[380,175,240,85]:[224,136,552,234];
  const [lx,ly,lw,lh]=led;const glow=c.createLinearGradient(lx,ly,lx+lw,ly+lh);glow.addColorStop(0,'#17314a');glow.addColorStop(.33,'#274c67');glow.addColorStop(.65,'#48265e');glow.addColorStop(1,'#1c4f5b');c.globalAlpha=form*out*(.78+.12*pulse);c.fillStyle=glow;c.fillRect(lx,ly,lw,lh);
  c.save();c.beginPath();c.rect(lx,ly,lw,lh);c.clip();
  for(let j=0;j<Math.floor(lw/14);j++){const x=lx+6+j*14,height=16+(lh*.55+55*pulse)*(.35+.65*Math.sin(j*.42-age*4.5)**2);const bar=c.createLinearGradient(x,ly+lh-height,x,ly+lh);bar.addColorStop(0,pal[j%4===0?4:j%3===0?5:2]);bar.addColorStop(1,pal[1]+'22');c.fillStyle=bar;c.fillRect(x,ly+lh-height,9,height)}
  c.strokeStyle=pal[3];c.lineWidth=2.2;c.beginPath();for(let j=0;j<=96;j++){const x=lx+j*lw/96,Y=ly+lh*.48+Math.sin(j*.24-age*8)*(10+16*pulse)+(t>=2?Math.cos(j*.09+age*3)*5:0);j?c.lineTo(x,Y):c.moveTo(x,Y)}c.stroke();c.restore();}
  if(t===3){for(const side of [-1,1]){const sx=500+side*(t===1?198:t===2?276:340),sy=t===1?168:150,sw=t===1?95:(t===2?120:136),sh=t===1?126:(t===2?154:182);const sg=c.createLinearGradient(sx,sy,sx,sy+sh);sg.addColorStop(0,'#17293a');sg.addColorStop(.55,'#456c87');sg.addColorStop(1,'#11202d');c.globalAlpha=form*out*.76;c.fillStyle=sg;c.fillRect(sx-sw/2,sy,sw,sh);c.strokeStyle='#9edbf0';c.strokeRect(sx-sw/2,sy,sw,sh);c.strokeStyle=pal[4];c.lineWidth=1.5;c.beginPath();for(let j=0;j<=28;j++){const x=sx-sw/2+sw*j/28,Y=sy+sh*.5+Math.sin(j*.4+age*6+side)*sh*.17;c.lineTo(x,Y)}c.stroke();}}
  const beamCount=[6,9,12,16][t],fromY=[88,122,124,116][t];for(let j=0;j<beamCount;j++){const x=110+j*780/Math.max(1,beamCount-1),dest=clamp(500+(x-500)*.72+Math.sin(age*2.4+j*1.35)*(95+t*26),42,958),span=30+t*13,col=[pal[2],pal[4],pal[5],pal[3]][j%4];const g=c.createLinearGradient(x,fromY,dest,404);g.addColorStop(0,col+'b4');g.addColorStop(.45,col+'36');g.addColorStop(1,col+'06');c.globalAlpha=form*out*(.28+.48*pulse);c.fillStyle=g;c.beginPath();c.moveTo(x-5,fromY);c.lineTo(x+5,fromY);c.lineTo(dest+span,405);c.lineTo(dest-span,405);c.closePath();c.fill();}
  // Light shafts illuminate suspended particulate matter and reflective stage flooring.
  for(let j=0;j<4+t*2;j++){const X=155+j*690/Math.max(1,3+t*2),Y=125+(j%2)*15,D=clamp(X+Math.sin(age*2.8+j)*160,60,940),col=pal[j%2?4:2];const g=c.createLinearGradient(X,Y,D,409);g.addColorStop(0,pal[3]+'bc');g.addColorStop(.18,col+'68');g.addColorStop(.75,col+'14');g.addColorStop(1,col+'00');c.globalAlpha=form*out*(.27+.4*pulse);c.fillStyle=g;c.beginPath();c.moveTo(X-3,Y);c.lineTo(X+3,Y);c.lineTo(D+26+t*8,410);c.lineTo(D-26-t*8,410);c.closePath();c.fill();scope(c,()=>{c.translate(D,408);c.scale(1,.18);const r=38+t*12,spot=c.createRadialGradient(0,0,0,0,0,r);spot.addColorStop(0,col+'a0');spot.addColorStop(1,col+'00');c.fillStyle=spot;c.fillRect(-r,-r,2*r,2*r);});for(let n=0;n<6;n++){const q=(arand(n,j+90)+age*.17)%1;const xx=X+(D-X)*q+(arand(n,j)-.5)*q*48,yy=Y+(410-Y)*q;c.fillStyle=pal[3];c.globalAlpha=form*out*(.12+.22*pulse);c.fillRect(xx,yy,1.2,1.2);}}
  c.globalAlpha=form*out*.62;for(let j=0;j<16+t*10;j++){const x=18+j*(964/(15+t*10)),hgt=12+(j%3)*7+(t>=2?10:0);c.fillStyle=j%2?pal[0]+'ee':pal[1]+'ee';c.beginPath();c.moveTo(x,432);c.quadraticCurveTo(x+7,432-hgt,x+14,432);c.lineTo(x+14,448);c.lineTo(x,448);c.closePath();c.fill();}
  c.globalAlpha=form*out*.9;for(const side of [-1,1]){const x=500+side*(t===3?330:t===2?300:278);speaker(c,x,367,t===0?.9:t===1?1.06:t===2?1.18:1.28,pal,age,pulse,form*out);}
  if(t===3){const ring=c.createRadialGradient(500,105,0,500,105,170);ring.addColorStop(0,pal[3]+'66');ring.addColorStop(.6,pal[4]+'18');ring.addColorStop(1,'#0000');c.globalAlpha=form*out*(.38+.12*pulse);c.fillStyle=ring;c.fillRect(320,-45,360,300);}
 });
}
function acousticController(g){
 const effects=[],{contact}=M['combat/skill-effects.js'];let serialCast=0,beatCount=0,basicStep=0,basicExpires=0;
 const BASIC_NAMES=['Minim','Quavers','Speaker Blast'];
 const BASIC_LINES=[[1,2],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,3],[1,2,3]]; // v37.1: 3rd stage from tier index 1 (Lv10), per the shared combo rule
 const basicCount=()=>BASIC_LINES[acousticTier(g.s.level,6)].length;
 const basicStage=()=>g.time<basicExpires?basicStep:0;
 const normalised=(weights,stage,count)=>weights[stage-1]*count/weights.slice(0,count).reduce((a,b)=>a+b,0);

 const alive=m=>m&&m.hp>0&&!m.reserved&&g.enemies.includes(m),cy=m=>m.y-(m.w??(m.boss?BOSS_H:MOB_W))*.46;
 const schedule=(at,fn)=>g.events.push({kind:'scoopen',at,fn:()=>{if(g.s.id===3&&g.status==='play')fn()}});
 function cleanShots(radius){g.shots=g.shots.filter(b=>!b.hostile||Math.hypot(b.x-g.player.x,b.y-g.player.y+38)>radius)}
 function cast(slot,input={},auto=false){
  const cfg=SCOOP_SKILLS[slot],s=g.s,p=g.player;if(!cfg||s.id!==3)return false;const h=spell(s,slot),tier=acousticTier(s.level,slot),k=paletteFor(s.level);if(tier<0){g.cue('Unlocks at level '+cfg.levels[0]);return false}
  const cds=slot===0?g.cooldowns:g.skillCD,cdkey=slot===0?s.id:slot;
  // v57.00: the MT2 auto-cast (auto=true, slot 2 only) skips the attack/
  // action/motion gates and sets NO cast lock — B fires alongside whatever
  // the player is doing.
  if(g.status!=='play'||(!auto&&(p.attack>1e-6||p.action||p.motion))||(slot!==6&&cds[cdkey]>1e-6)||s.mp<h.mp)return false;
  const dir=input.left?-1:input.right?1:p.dir;
  const count=basicCount(),stage=slot===6?(basicStage()%count)+1:0;
  const recovery=slot===6?h.recovery*[1,1,1.25][stage-1]:h.recovery; // v52.03: Z step locks read the same standard time factors as the spell layer (acousticBasicSteps) — the mean-normalized [.72,.88,1.08,1.32] tempo ladder is retired at both layers
  if(slot===6){basicStep=stage;basicExpires=g.time+recovery+COMBO_RESET_SECONDS;}
  p.dir=dir;p.pendingSkill=null;if(!auto){p.attack=recovery;p.cast=recovery*.25;s.attackCD=p.attack}s.mp-=h.mp;g.started=true;
  if(slot!==6)cds[cdkey]=h.cooldown||h.recovery;
  const beat=(++beatCount-1)%8+1,accent=slot!==0&&(beat===4||beat===8),serial=++serialCast,seed=slot===0?1703+tier*31:serial,fx={id:3,action:slot,basic:slot===6,rank:Math.min(10,h.rank),tier:k,lines:h.lines,dir,x:p.x,y:p.y-PLAYER_H*.54};
  const f={slot,k,tier,seed,accent,beat,stage,dir,x:p.x,y:p.y-PLAYER_H*.54,foot:p.y,range:h.range,lock:recovery,start:g.time,life:recovery+(slot===5?.78:slot===6?.36:slot===0?.16:slot===2?.38:.28),beats:[],hits:[],lines:h.lines,group:[],fx};f.worldWidth=g.zone.length;effects.push(f);const damageCast=g.beginDamageCast();g.showCast?.(slot,stage,slot===6?count:1); g.emit(slot===6?['lowNote','midNote','highNote'][stage-1]:'skill',slot);g.emit('save');if(slot===6){g.combos[3]++;if(stage===count)g.lesson('combo');}
  if(slot===6){
   const comboPitch=count===2?(stage===1?0:1):(stage===1?0:stage===2?1:3),lines=BASIC_LINES[tier][stage-1],power=h.power*normalised([1,1,1.25],stage,count) /* v52.07: step power weights follow the rebalance framework (flat presses, x1.25 finisher), matching acousticBasicSteps in the spell layer */;
   f.pitch=comboPitch;f.lines=lines;fx.lines=lines;fx.combo=comboPitch;f.life=Math.max(f.life,h.range/620+.78);
   const castTargets=new Set(),scale=g.multiplier,stats=g.attackStats;
   const targetCap=stage===1?Math.max(2,Math.min(h.targets,3+tier)):stage===2?Math.max(4,Math.min(h.targets+1,5+tier)):Math.max(5,Math.min(h.targets+2,7+tier));
   const speed=stage===1?920:stage===2?835:700,hopRange=(stage===1?150:180)+tier*18;
   const {obstructed}=M['combat/projectiles.js'];
   f.life=Math.max(f.life,h.range/speed+(targetCap-1)*(hopRange/speed+.04)+.90);
   function launch(x,y,hop,target=null,opts={}){
    const bounce=opts.bounce!==false,speakerShot=!!opts.speaker,seedOffset=opts.seedOffset||0;
    if(g.s.id!==3||g.status!=='play'||hop&&(!alive(target)||castTargets.has(target)))return;
    const angle=target?Math.atan2(cy(target)-y,target.x-x):dir===1?0:Math.PI;
    const facing=Math.cos(angle)>=0?1:-1;
    const localSpeed=speakerShot?speed*.78:speed*(opts.speedMul||1);
    const localStage=speakerShot?4:(stage===3?Math.min(4,comboPitch+1):stage);
    const size=speakerShot?(78+tier*5):(stage===1?38:(stage===2?42:48));
    g.shoot({x,y,bodyX:hop?null:f.x,dir:facing,vx:Math.cos(angle)*localSpeed,vy:Math.sin(angle)*localSpeed,icon:'tune',pierce:speakerShot,size,fx,amount:power/lines,lines,damageCast,range:speakerShot?Math.max(h.range,320):(hop?hopRange+18:h.range),limit:speakerShot?Math.max(2,Math.min(h.targets,5)):1,targetLimit:targetCap,castTargets,attackStats:stats,scale,acoustic:true,acousticK:k,pitch:speakerShot?3:comboPitch,stage:localStage,part:hop,beat,accent,seed:seed*17+hop+seedOffset,scripted:!!hop||speakerShot,noAim:speakerShot,onlyTarget:!!hop&&!speakerShot,target,turn:speakerShot?0:15,speakerShot,
     onHit:m=>{
      const ox=m.x,oy=cy(m),oyF=hitY(g,m)-m.w*.46;f.hits.push({m,x:ox,y:oy,time:g.time,last:true,part:hop});
      if(!bounce||speakerShot||castTargets.size>=targetCap)return;
      const next=g.enemies.filter(n=>alive(n)&&!castTargets.has(n)&&Math.hypot(n.x-ox,(hitY(g,n)-n.w*.46)-oyF)<=hopRange&&!obstructed(g.map,ox,oy,n.x-ox,cy(n)-oy)).sort((a,b)=>Math.hypot(a.x-ox,(hitY(g,a)-a.w*.46)-oyF)-Math.hypot(b.x-ox,(hitY(g,b)-b.w*.46)-oyF)||a.id-b.id)[0];
      if(next)schedule(g.time+.04,()=>launch(ox,oy,hop+1,next,opts));
     }});
   }
   if(stage===1){launch(f.x+dir*22,f.y,0,null,{seedOffset:0});return true;}
   if(stage===2){launch(f.x+dir*18,f.y-8,0,null,{seedOffset:0});schedule(g.time+.045,()=>launch(f.x+dir*20,f.y+8,0,null,{seedOffset:11}));return true;}
   cleanShots(250);
   f.model=jblModel(s.level);const [sw,sh]=jblDimensions(f.model);f.speakerX=f.x+dir*(32+sw*.38);f.speakerY=f.foot-Math.max(50,sh/2+6);f.speakerHitY=f.y;f.speakerRelease=.095;
   schedule(g.time+f.speakerRelease,()=>launch(f.x+dir*24,f.speakerHitY,0,null,{bounce:false,speaker:true,seedOffset:31}));
   return true;
  }
  // Preserve original target rules, original per-line weights and fixed CDR budgets.
  // Ulti centring (xxRome, 2026-12-26): slot 5's radial hitbox keeps its
  // radius but its centre shifts up to p.y - .4*range, so the player line
  // divides the total height (2*range) 30% below / 70% above. Other slots
  // keep ulCy = p.y, i.e. the exact old centre.
  const ulCy=slot===5?p.y-.4*h.range:p.y,distC=m=>Math.hypot(m.x-p.x,hitY(g,m)-ulCy);
  // v57.00: slot 2 selects on the standard four-direction BOX (range each
  // way, vertically too); other slots keep their radial rule.
  const group=g.enemies.filter(m=>alive(m)&&(slot===2?(Math.abs(m.x-p.x)<=h.range+m.w/2&&Math.abs(hitY(g,m)-p.y)<=h.range+m.w/2):distC(m)<=h.range&&((slot!==0&&slot!==1)||(m.x-p.x)*dir>= -g.hero.width/2))).sort((a,b)=>slot===1?(Number(!!b.boss)-Number(!!a.boss)||distC(a)-distC(b)):distC(a)-distC(b)).slice(0,h.targets);
  f.group=group;f.focus=group[0]||null;f.tx=f.focus?f.focus.x:p.x+dir*Math.min(h.range*.65,270);f.ty=f.focus?cy(f.focus):f.y;f.times=Array.from({length:h.lines},(_,i)=>h.delay+i*h.tick);f.finalAt=f.times.at(-1);const scale=g.multiplier,stats=g.attackStats;
  // v50.37 (xxRome Rule 3): all lines land together in one hit event at
  // the first beat; the later beats keep their visual rhythm (beats +
  // shot cleanup) but deal no further damage.
  for(let i=0;i<h.lines;i++){
   const at=f.times[i];schedule(g.time+at,()=>{
    f.beats.push({i,time:g.time});if(h.move.clear)cleanShots(h.range);
    if(i>0)return;
    for(let q=0;q<h.lines;q++){const last=q===h.lines-1;
     for(const m of group){const dead=m.hp<=0;if(dead?!damageCast.landed.has(m):!alive(m))continue;if(!dead)contact(g,fx,m,q);g.strike(m,h.power*h.weights[q]/h.weightSum*(m.boss?h.move.boss||1:1),last?(h.move.stun||0):0,scale,false,stats,damageCast);if(last&&h.move.stun&&m.hp>0)m.effect=h.move.status||'daze';f.hits.push({m,x:m.x,y:cy(m),time:g.time,last,i:q});}
    }
   });
  }
  return true;
 }
 function update(){for(let j=effects.length-1;j>=0;j--)if(g.time-effects[j].start>=effects[j].life)effects.splice(j,1);}
 function reset(){effects.length=0;beatCount=0;basicStep=0;basicExpires=0;g.events=g.events.filter(e=>e.kind!=='scoopen');g.shots=g.shots.filter(b=>!b.acoustic);g.visuals=g.visuals.filter(f=>f.id!==3);}
 // Shaded waveguide ribbons: narrow highlights sit on a translucent, tinted pressure surface.
 function harmonicTrail(c,length,amp,cycles,phase,p,alpha,k,seed){
  if(length<1||alpha<=0)return;
  scope(c,()=>{const samples=38,half=2.2+k*.65,center=t=>amp*Math.sin(t*cycles*TAU_A+phase)*Math.sin(Math.PI*t)**.7;
   const gr=c.createLinearGradient(-length,0,0,0);gr.addColorStop(0,p[0]+'00');gr.addColorStop(.23,p[1]+'55');gr.addColorStop(.52,p[4]+'b0');gr.addColorStop(.80,p[2]+'dd');gr.addColorStop(1,p[3]);c.globalAlpha=alpha*.8;c.fillStyle=gr;
   c.beginPath();for(let j=0;j<=samples;j++){const t=j/samples,x=-length+length*t,y=center(t)-half*Math.sin(Math.PI*t)**.6;j?c.lineTo(x,y):c.moveTo(x,y)}for(let j=samples;j>=0;j--){const t=j/samples;c.lineTo(-length+length*t,center(t)+half*Math.sin(Math.PI*t)**.6)}c.closePath();c.fill();
   c.globalAlpha=alpha*.7;c.strokeStyle=gr;c.lineWidth=.9;c.beginPath();for(let j=0;j<=samples;j++){const t=j/samples;j?c.lineTo(-length+length*t,center(t)):c.moveTo(-length+length*t,center(t))}c.stroke();
   if(k>=3)for(let j=0;j<8;j++){const t=arand(j,seed),x=-length+length*t,y=center(t);c.globalAlpha=alpha*.34;c.strokeStyle=j%2?p[5]:p[2];c.lineWidth=.7;c.beginPath();c.moveTo(x-4,y+1);c.lineTo(x+3,y-1);c.stroke()}
  })
 }
 function paintBasic(c,f,age,p){const k=f.k,stage=f.stage,attackAge=Math.min(.28,f.lock*.55),accent=f.beat===8?1.22:f.accent?1.10:1;
  if(stage===3&&f.model!==undefined){const end=Math.max(.34,f.lock+.12),alpha=smoothA(age/.07)*(1-u01((age-end+.14)/.14));if(alpha>0){const z=age-f.speakerRelease;if(z>=0&&z<.29){const q=z/.29,rr=(18+f.k*6)+120*easeA(q);compression(c,f.speakerX,f.speakerY,rr,1.12,-.73,.73,8+f.k*2,p,(1-q)*.84,f.seed,f.k,f.dir===1?0:Math.PI);if(f.k>=3)haze(c,f.speakerX+f.dir*rr*.7,f.speakerY,rr*.42,rr*.5,f.k,(1-q)*.42);}}}
  if(age<attackAge){const q=age/attackAge,r=(12+(stage>=3?45:28)*easeA(q))*accent;compression(c,f.x+f.dir*18,f.y,r,stage>=3?.8:.62,-1.05,1.05,3+k*.8,p,(1-q)*.83,f.seed,k,f.dir===1?0:Math.PI);if(stage>=3)shock(c,f.x,f.y,age,stage===4?85+k*12:62+k*9,k,p,.66,f.seed,attackAge,.64);if(f.accent&&k>=1)haze(c,f.x+f.dir*16,f.y,r*.9,r*.72,k,(1-q)*.5)}
  for(const h of f.hits){const z=g.time-h.time,life=stage===4?.42:stage===3?.34:.23;if(z<0||z>=life)continue;const r=([24,30,56,76][stage-1]+k*(stage>=3?12:6))*accent,fade=1-z/life;
   shock(c,h.x,h.y,z,r,k,p,.86,f.seed+h.part,life,stage>=3?.70:.85);
   if(stage===2&&k>=1)shock(c,h.x,h.y,z-.035,r*.78,k,p,.5,f.seed+11,life*.75,.95);
   if(stage>=3){if(k>=2)cavitation(c,h.x,h.y,z,r*.87,k,p,f.seed,.72,life);if(k>=1)haze(c,h.x,h.y,r*.65*easeA(z/.12+.1),r*.48*easeA(z/.12+.1),k,fade*.63);shock(c,h.x,h.y,z-.045,r*1.14,k,p,.58,f.seed+3,life*.82,.58);if(stage===4&&k>=3){shock(c,h.x,h.y,z-.10,r*1.35,k,p,.55,f.seed+9,life*.70,.82);if(k>=4)shock(c,h.x,h.y,z-.16,r*1.45,k,p,.35,f.seed+12,life*.61,.70)}}
   motes(c,h.x,h.y,z,k,p,f.seed+h.part,r*.8,life,stage>=3?9+k*3:4+k);
  }
 }
 function paintShot(c,b){const k=b.acousticK,p=ACOUSTIC_PALETTES[k],a=Math.atan2(b.vy,b.vx),stage=b.stage??b.pitch+1,accent=b.beat===8?1.14:b.accent?1.07:1,size=([32,34,58,68][stage-1]+k*(stage>=3?6:3))*accent,trail=Math.min(b.age*b.speed,([70,90,110,148][stage-1]+k*11));
  scope(c,()=>{c.translate(b.x,b.y);c.rotate(a);
   if(k>=1)haze(c,-size*.68,0,Math.max(1,Math.min(trail+size*.4,size*2.0)),size*(stage>=3?.72:.46),k,k>=3?.66:.34);
   const phase=b.age*(stage===1?35:stage===2?27:19)+(b.part||0)*Math.PI;
   if(b.speakerShot){for(let j=3;j>=0;j--){const r=size*(.45+j*.14);compression(c,-j*size*.31,0,r,1.14,-1.12,1.12,6+k*1.6,p,.90-j*.18,b.seed+j,k);}if(k>=2){harmonicTrail(c,trail,size*.24,1.3,phase,p,.55,k,b.seed);harmonicTrail(c,trail*.82,size*.16,1.8,-phase,p,.42,k,b.seed+5);}return;}
   if(stage<=2){harmonicTrail(c,trail,size*.20,stage===1?3.2:2.2,phase,p,.84,k,b.seed);if(k>=2)harmonicTrail(c,trail*.90,size*.29,2.8,-phase,p,.48,k,b.seed+7);compression(c,0,0,size*.72,.84,-.95,.95,2.5+k*.7,p,.88,b.seed,k);scope(c,()=>{c.translate(-4,-2);c.rotate(-a);musicGlyph(c,0,0,size,p,1,stage===2)})}
   else if(stage===3){ // Heavy, low-frequency travelling compression, not a sword slash.
    for(let j=2;j>=0;j--)compression(c,-j*size*.35,0,size*(.56+j*.17),.88,-1.18,1.18,5+k*1.5,p,.88-j*.17,b.seed+j,k);
    harmonicTrail(c,trail,size*.27,1.1,phase,p,.8,k,b.seed);note(c,-size*.26,0,size*.66,b.dir===-1?Math.PI:0,p,.9,2);
   }else{ // Combined treble/bass channels converge at the leading edge.
    for(let j=0;j<3;j++)harmonicTrail(c,trail,size*(.24+j*.12),1.6+j*.9,phase*(j%2?1:-1)+j*2.1,p,.84-j*.13,k,b.seed+j);
    compression(c,-size*.21,0,size*.76,.83,-1.12,1.12,5+k*1.2,p,.90,b.seed,k);compression(c,-size*.48,0,size*.86,.9,-1.18,1.18,3+k*.7,p,.57,b.seed+1,k);note(c,0,-size*.11,size*.75,b.dir===-1?Math.PI:0,p,1,2);
    if(k>=3)for(let j=0;j<3;j++){const t=(b.age*3+j/3)%1;note(c,-Math.min(trail,size*(.4+t)),Math.sin(t*TAU_A+j)*size*.35,13+k,0,p,(1-t)*.58,j%2)}
   }
  })
 }
 function paintMT1(c,f,age,p){const k=f.k;const times=f.times; // One compact front per group of hits, no accumulating long trains.
  const count=Math.min(f.lines,2+Math.floor(k/2));for(let j=0;j<count;j++){const n=Math.round(j*(times.length-1)/Math.max(1,count-1)),t=times[n],life=Math.min(.23,Math.max(.11,f.lock*.36)),launch=Math.max(0,t-life*.63),z=age-launch;if(z<0||z>life)continue;const q=z/life,visualRange=f.range,rr=14+visualRange*(.10+.90*easeA(q)),alpha=(1-u01((q-.60)/.40))*.98,span=.34+k*.045;
    if(k>=2)haze(c,f.x+f.dir*rr*.84,f.y,rr*.25,rr*span,k,alpha*.68);compression(c,f.x,f.y,rr,1.02,-span,span,10+k*3.6,p,alpha,f.seed+j,k,f.dir===1?0:Math.PI);
    if(k>=1)compression(c,f.x,f.y,rr*.90,1.02,-span*.88,span*.88,2+k*.65,p,alpha*.55,f.seed+j+7,k,f.dir===1?0:Math.PI);
    if(k>=3){compression(c,f.x,f.y,rr*.79,1.08,-span*.73,span*.73,5+k,p,alpha*.38,f.seed+j+15,k,f.dir===1?0:Math.PI);haze(c,f.x+f.dir*rr*.83,f.y,Math.max(2,rr*.18),Math.max(2,rr*span*.66),k,alpha*.42,q*1.6);} 
  }
  paintHits(c,f,p,.15,23+k*6,8);
 }
 function paintHits(c,f,p,life,r,maxTargets=12){const recent=new Map();for(const h of f.hits){if(g.time-h.time<life)recent.set(h.m,h)}for(const h of [...recent.values()].slice(0,maxTargets)){const z=g.time-h.time;shock(c,h.x,h.y,z,r,f.k,p,.72,f.seed+h.i,life,.74);if(f.k>=2)motes(c,h.x,h.y,z,f.k,p,f.seed+h.i,r*.75,life,5+f.k)}}
 function paintST(c,f,age,p){const k=f.k,m=f.focus,tx=alive(m)?m.x:f.tx,ty=alive(m)?cy(m):f.ty,done=f.beats.length===f.lines,last=done?g.time-f.beats.at(-1).time:-1;
  const hold=done?1-u01(last/.18):1;waveBeam(c,f.x+f.dir*18,f.y,tx,ty,age,Math.max(.001,f.finalAt),k,p,hold*.95,f.seed);
  // Standing-wave nodes tighten with the actual line count; each hit is a short focal pulse.
  const progress=f.beats.length/f.lines,form=easeA(age/.10),r=(22+k*7)*(1-.45*progress);
  if(!done&&k>=1){const d=Math.hypot(tx-f.x,ty-f.y),angle=Math.atan2(ty-f.y,tx-f.x);for(let j=0;j<3+k;j++){const q=(age*(2.6+.24*k)+j/(3+k))%1,rr=(8+k*4)*(1-.62*q);compression(c,f.x+Math.cos(angle)*d*q,f.y+Math.sin(angle)*d*q,rr,1.5,-1.15,1.15,2+k*.7,p,form*(.25+.35*q),f.seed+j,k,angle);}}if(!done){for(let j=0;j<2+Math.floor(k/2);j++){const a=age*(2+j*.5)+j*Math.PI*.62;compression(c,tx,ty,r*(1+j*.32)*form,.46,-Math.PI*.96,Math.PI*.96,3+k*.9,p,.58*form,f.seed+j,k,a)}}
  for(const b of f.beats){const z=g.time-b.time;if(z<0||z>.16)continue;const q=z/.16;shock(c,tx,ty,z,(17+k*4)*(1+b.i/f.lines*.45),k,p,.72,f.seed+b.i,.16,.85);if(k>=2)haze(c,tx,ty,22+k*4,19+k*4,k,(1-q)*.38,b.i*.42)}
  if(done&&last<.29){const q=last/.29,amp=f.accent?1.12:1;if(k>=2)cavitation(c,tx,ty,last,(53+k*12)*amp,k,p,f.seed,.92,.29);haze(c,tx,ty,(28+k*12)*amp*(.6+easeA(q)),(23+k*8)*amp,k,(1-q)*.88);shock(c,tx,ty,last,(46+k*13)*amp,k,p,.95,f.seed,.29,.76);if(k>=3)shock(c,tx,ty,last-.035,67+k*13,k,p,.65,f.seed+2,.26,.64);motes(c,tx,ty,last,k,p,f.seed,47+k*10,.29,9+k*3)}
 }
 function paintMT2(c,f,age,p){const k=f.k,done=f.beats.length===f.lines,charge=easeA(age/Math.max(.06,f.times[0])),last=done?g.time-f.beats.at(-1).time:-1;
  // Bass cone is anchored at the cast origin; radial fronts are generated on actual beats.
  if(!done){const pulse=.6+.4*Math.sin(age*31)**2;scope(c,()=>{c.translate(f.x,f.foot-15);c.scale(1,.32);compression(c,0,0,(48+k*14)*charge,1,.02,TAU_A-.02,10+k*2,p,charge*.8,f.seed,k);haze(c,0,0,(66+k*18)*charge,(66+k*18)*charge,k,pulse*.65)});if(k>=2)haze(c,f.x,f.foot-42,35+k*12,65+k*15,k,charge*.45)}
  const n=f.beats.length,first=Math.max(0,n-(3+Math.floor(k/2)));for(let i=first;i<n;i++){const b=f.beats[i],z=g.time-b.time;if(z>.39)continue;const range=f.range*(.56+.44*(b.i+1)/f.lines);shock(c,f.x,f.foot-12,z,range,k,p,.80,f.seed+b.i,.38,.48+k*.035);if(k>=3)shock(c,f.x,f.foot-38,z-.035,range*.86,k,p,.48,f.seed+b.i+7,.33,.78)}
  for(const b of f.beats.slice(-3)){const z=g.time-b.time;if(z<0||z>.36)continue;const q=z/.36,rr=f.range*.68*easeA(q);if(k>=1){haze(c,f.x,f.foot-20,Math.max(1,rr),12+k*5,k,(1-q)*.37);compression(c,f.x,f.foot-14,Math.max(1,rr),.22,.03,TAU_A-.03,9+k*2,p,(1-q)*.52,f.seed+b.i,k);}if(k>=3)motes(c,f.x,f.foot-24,z,k,p,f.seed+b.i,rr,.36,6+k);}
  paintHits(c,f,p,.20,35+k*7,12);
  if(done&&last<.37){const q=last/.37;if(k>=2)cavitation(c,f.x,f.foot-42,last,85+k*22,k,p,f.seed,.78,.36);haze(c,f.x,f.foot-24,Math.max(1,f.range*.50*easeA(q+.10)),35+k*12,k,(1-q)*.69);if(k>=2)motes(c,f.x,f.foot-28,last,k,p,f.seed,f.range*.65,.36,12+k*4);if(k>=3)shock(c,f.x,f.foot-14,last-.045,f.range*.92,k,p,.66,f.seed+5,.31,.58)}
 }
 function paintUltimate(c,f,age,p){const k=f.k,t=Math.max(0,f.tier-1),done=f.beats.length===f.lines,last=done?g.time-f.beats.at(-1).time:-1,form=easeA(age/Math.max(.09,f.times[0])),out=done?1-u01(last/.66):1;
  // Stage remains centered on cast origin. Physical speaker towers emerge, equalizer responds to exact beats.
  if(k>=3){const pulse=f.beats.at(-1),z=pulse?g.time-pulse.time:-1;if(z>=0&&z<.32){const q=z/.32;for(const d of [-1,1]){const X=f.x+d*Math.min(300,f.range*.30);haze(c,X,f.foot-62,42+k*10,65+k*15,k,(1-q)*.58,d*z);compression(c,X,f.foot-42,22+140*easeA(q),.72,-1.05,1.05,9+k*2,p,(1-q)*.62,f.seed+d,k,d>0?Math.PI:0);}}}
  const spread=Math.min(360,f.range*.33),b=f.beats.at(-1),pulse=b?Math.exp(-Math.max(0,g.time-b.time)*18):0;
  if(out>0){const h=90+t*28;haze(c,f.x,f.y-55,spread*1.12,125+t*55,k,form*out*.53);
   scope(c,()=>{c.translate(f.x,f.foot-18);c.scale(1,.38);compression(c,0,0,spread*form,1,.02,TAU_A-.02,12+t*4,p,form*out*.7,f.seed,k);compression(c,0,0,spread*.72*form,1,.02,TAU_A-.02,6+t*3,p,form*out*.45,f.seed+4,k)});
   if(t>=1){for(let side of [-1,1])waveBeam(c,f.x+side*spread*.73,f.y-42,f.x,f.y-93,age,Math.max(.12,f.finalAt),k,p,form*out*(.25+pulse*.4),f.seed+side)}
  }
  const recent=f.beats.slice(-5);for(const hit of recent){const z=g.time-hit.time;if(z<0||z>.39)continue;const strength=.48+.48*(hit.i+1)/f.lines;shock(c,f.x,f.foot-23,z,Math.min(f.range,500+t*120)*strength,k,p,.78,f.seed+hit.i,.39,.52);if(t>=1)shock(c,f.x,f.y-50,z-.045,Math.min(f.range,450+t*110)*strength,k,p,.47,f.seed+hit.i+4,.32,.85)}
  paintHits(c,f,p,.21,42+t*12,14);
  if(done&&last<.78){const q=u01(last/.78),form=easeA(last/.23),r=(120+t*64)*(.22+.78*form);cavitation(c,f.x,f.y-74,last,130+t*58,k,p,f.seed,1,.66);haze(c,f.x,f.y-55,r*1.35,r*.84,k,(1-q)**1.35*.94,last*1.8);haze(c,f.x,f.y-60,r*.68,r*.58,k,(1-q)**1.8*.85,-last*2);for(let j=0;j<2+t;j++){shock(c,f.x,f.foot-22,last-j*.085,Math.min(f.range,520+t*130),k,p,.95-j*.09,f.seed+j,.52,.6+j*.05)}
    for(let j=0;j<3+t*2;j++){const z=last-.06-j*.045,xx=f.x+Math.cos(j*2.39996)*spread*.75,yy=f.y-45+Math.sin(j*2.39996)*76;if(z<0||z>.38)continue;const a=(1-z/.38);if(t>=1)cavitation(c,xx,yy,z,45+t*20,k,p,f.seed+j,.85,.36);haze(c,xx,yy,(25+t*14)*(.3+easeA(z/.14)),(22+t*10)*(.3+easeA(z/.14)),k,a*.88,j);shock(c,xx,yy,z,52+t*21,k,p,a*.8,f.seed+j,.33,.73);motes(c,xx,yy,z,k,p,f.seed+j,50+t*18,.36,8+t*3)}
    motes(c,f.x,f.y-50,last,k,p,f.seed,spread*1.2,.72,22+t*12);
  }
 }
 function paint(c){for(const f of effects){const age=g.time-f.start;if(age<0||age>=f.life)continue;const p=ACOUSTIC_PALETTES[f.k];scope(c,()=>{if(f.slot===6)paintBasic(c,f,age,p);else if(f.slot===0)paintMT1(c,f,age,p);else if(f.slot===1)paintST(c,f,age,p);else if(f.slot===2)paintMT2(c,f,age,p);else paintUltimate(c,f,age,p);if(f.slot!==6&&f.accent&&f.beats.length){const z=g.time-f.beats[0].time;shock(c,f.x,f.y,z,(f.beat===8?85:55)+f.k*7,f.k,p,f.beat===8?.66:.45,f.seed+99,.25,.72);if(f.beat===8&&f.k>=2)shock(c,f.x,f.y,z-.05,105+f.k*8,f.k,p,.36,f.seed+100,.23,.62)}})}for(const b of g.shots)if(b.acoustic)paintShot(c,b);for(const f of effects){if(f.slot!==6||f.stage!==3||f.model===undefined)continue;const age=g.time-f.start,end=Math.max(.34,f.lock+.12),alpha=smoothA(age/.07)*(1-u01((age-end+.14)/.14));if(alpha>0)paintJBL(c,f.speakerX,f.speakerY,f.model,ACOUSTIC_PALETTES[f.k],age,alpha,f.dir);}}
 function paintVenues(c){for(const f of effects){if(f.slot===5)paintConcertVenue(c,f,g.time);}}
 return {cast,autoB:()=>cast(2,{},true),update,paint,paintVenues,reset,effects,get beatCount(){return beatCount},get basicStage(){return basicStage()},get basicCount(){return basicCount()},get basicName(){return BASIC_NAMES[basicStage()-1]||"Ready"},get basicLines(){return BASIC_LINES[acousticTier(g.s.level,6)].slice()}};
}


// Double Time: a mechanical pendulum, ticking at 184 BPM in simulation time.
// Read the live native boost timer rather than keeping an independent buff clock.
function paintPresto(c,g){
 const remain=g.s.boosts[0];if(!(remain>0))return;
 const h=spell(g.s,3),age=Math.max(0,h.duration-remain),k=paletteFor(g.s.level),pal=ACOUSTIC_PALETTES[k];
 const interval=60/184,beat=Math.floor(age/interval),phase=age/interval-beat,side=beat%2?-1:1;
 const angle=.42*Math.cos(Math.PI*age/interval),tick=1-u01(phase/.46),form=smoothA(age/.14),fade=Math.min(form,u01(remain/.26));
 const x=g.player.x,y=g.player.y-128,scale=.74+k*.02;
 scope(c,()=>{
  c.translate(x,y-5*(1-form));c.scale(scale,scale);c.globalAlpha=fade;
  if(k>=1)haze(c,0,-6,34+k*2,44+k*3,k,fade*(.10+.10*tick));
  let gr=c.createRadialGradient(0,26,0,0,26,28);gr.addColorStop(0,'#00000084');gr.addColorStop(1,'#00000000');c.fillStyle=gr;c.fillRect(-34,10,68,28);
  const path=pts=>{c.beginPath();pts.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath()};
  const body=[[-16,-48],[16,-48],[26,15],[-26,15]];
  gr=c.createLinearGradient(-24,-28,24,16);gr.addColorStop(0,'#24445d');gr.addColorStop(.35,'#5c9fbe');gr.addColorStop(.62,'#b7dfea');gr.addColorStop(1,'#27485b');path(body);c.fillStyle=gr;c.fill();c.strokeStyle='#d8edf4';c.lineWidth=1.05;c.stroke();scope(c,()=>{c.clip();const shine=c.createLinearGradient(-24,-45,25,18);shine.addColorStop(0,'#fff6');shine.addColorStop(.24,'#fff0');shine.addColorStop(.55,'#e9b1d328');shine.addColorStop(1,'#0004');c.fillStyle=shine;c.fillRect(-26,-48,52,63);});
  gr=c.createLinearGradient(-11,-42,11,10);gr.addColorStop(0,'#10212d');gr.addColorStop(.45,'#21394c');gr.addColorStop(1,'#13222d');path([[-8,-41],[8,-41],[15,7],[-15,7]]);c.fillStyle=gr;c.fill();c.strokeStyle='#95c9dc';c.lineWidth=.8;c.stroke();
  for(let i=0;i<8;i++){const yy=-35+i*5.2,xx=3+(i/7)*2;c.strokeStyle=i%2?'#d5f1ff55':'#1e3242';c.lineWidth=.8;c.beginPath();c.moveTo(-xx,yy);c.lineTo(xx,yy);c.stroke()}
  c.fillStyle='#dff6ff';c.font='bold 6px system-ui,sans-serif';c.textAlign='center';c.fillText('184',0,-44);
  scope(c,()=>{c.translate(0,8);c.rotate(angle);const shaft=c.createLinearGradient(-2,0,2,0);shaft.addColorStop(0,'#5f8aa3');shaft.addColorStop(.45,'#f2f2f2');shaft.addColorStop(1,'#507087');c.fillStyle=shaft;c.fillRect(-1.5,-50,3,50);const weight=c.createLinearGradient(-8,-33,8,-24);weight.addColorStop(0,'#f0c3d6');weight.addColorStop(.5,'#ffe0eb');weight.addColorStop(1,'#b86f96');path([[-7,-34],[7,-34],[9,-24],[-9,-24]]);c.fillStyle=weight;c.fill();c.strokeStyle='#fff3f8';c.lineWidth=.8;c.stroke();});
  c.fillStyle='#dceef5';c.beginPath();c.arc(0,8,3.2,0,TAU_A);c.fill();c.fillStyle='#567f95';c.beginPath();c.arc(0,8,1.3,0,TAU_A);c.fill();
  gr=c.createLinearGradient(-22,23,22,23);gr.addColorStop(0,'#f0bdd3');gr.addColorStop(.5,'#ffd9ea');gr.addColorStop(1,'#b87496');path([[-24,20],[24,20],[21,29],[-21,29]]);c.fillStyle=gr;c.fill();c.strokeStyle='#ffeaf3';c.lineWidth=.7;c.stroke();c.fillStyle='#36283a';c.font='italic bold 9px Georgia,serif';c.fillText('PRESTO',0,27);
  if(tick>0){const q=1-tick,xx=side*21,yy=-20;compression(c,xx,yy,8+14*easeA(q),.7,-1.04,1.04,1.8+k*.3,pal,fade*(1-q)*.6,83,k,side>0?0:Math.PI)}
  for(let i=0;i<2;i++){const elapsed=(age+i*.24)%(.72+i*.08),q=elapsed/(.72+i*.08),xx=(i?1:-1)*(20+q*11),yy=4-q*38;note(c,xx,yy,10+k,Math.sin(q*Math.PI)*.18,pal,fade*(1-q)*.46,i%2)}
 });
}

// Native motion trajectory drives the prop and detached downward wavefronts.
function paintBassBoost(c,g){for(const f of g.visuals){if(f.id!==3||!f.path)continue;const age=g.time-f.start,k=paletteFor(f.level??g.s.level),pal=ACOUSTIC_PALETTES[k],size=55+f.tier*13;if(age<0||age>=f.duration)continue;const path=f.path,active=age<.35,tail=1-u01((age-.35)/.34);const last=path.at(-1),cx=active?g.player.x:last[0],cy=active?g.player.y:last[1]+36;
 for(let j=0;j<4+(k>=3?2:0);j++){const at=j*.052,z=age-at;if(z<0||z>.34)continue;const q=z/.34,idx=Math.min(path.length-1,Math.round(u01(at/.35)*(path.length-1))),[X,Y]=path[idx],r=14+(size*.9+18*k)*easeA(q),fade=(1-q)**1.3;const xx=X-f.dir*q*(18+k*5),yy=Y+43+q*(54+k*9);compression(c,xx,yy,r,.80,-.95,.95,5+k*2,pal,fade*.86,53+j,k,Math.PI/2+f.dir*.24);if(k>=2){haze(c,xx,yy,Math.max(1,r*.56),Math.max(1,r*.42),k,fade*.35,q);compression(c,xx,yy,r*.78,.8,-.85,.85,2+k*.5,pal,fade*.45,73+j,k,Math.PI/2+f.dir*.24);}}
 if(age<.42){const form=smoothA(age/.028),out=1-u01((age-.29)/.13),pulse=.5+.5*Math.cos(age*TAU_A*22);bassCabinet(c,cx-f.dir*9,cy-4,size,pal,pulse,f.dir,form*out);}
 if(k>=2&&age<.55){const q=age/.55;haze(c,f.x,f.y+36,Math.max(1,75*easeA(q)),18+k*4,k,(1-q)*.48);shock(c,f.x,f.y+36,age,48+k*17,k,pal,.60,75,.45,.24);}
 }}
// Persistent but unobtrusive second-buff resonance field, separate from Double Time.
function paintResonanceBuff(c,g){const remain=g.s.boosts[1];if(remain<=0)return;const h=spell(g.s,4),age=Math.max(0,h.duration-remain),k=paletteFor(g.s.level),pal=ACOUSTIC_PALETTES[k],alpha=Math.min(smoothA(age/.16),u01(remain/.22));for(let j=0;j<2;j++){const q=(age*1.4+j*.5)%1,r=26+q*(35+k*4);compression(c,g.player.x,g.player.y-32,r,1.18,-Math.PI*.84,Math.PI*.84,2+k*.6,pal,alpha*(1-q)*.47,161+j,k,j*Math.PI);}if(age<.32)shock(c,g.player.x,g.player.y-8,age,62+k*7,k,pal,.63,131,.32,.34);}

 return {ready:()=>Promise.all(Object.values(acousticTextures).map(im=>im.decode())),SCOOP_SKILLS, acousticTier, acousticName, acousticController, paintPresto, paintBassBoost, paintResonanceBuff, jblModel, jblDimensions, VENUE_NAMES};
}

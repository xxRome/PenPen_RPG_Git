// Procedural artwork extracted from approved Pengy v9; native world coordinates and viewport injected.
import {hitWindow,tierOf} from './pengy-config.js'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-(1-clamp(t,0,1))**3,TAU=Math.PI*2;
let ctx,W=1280,H=720,T=0,t=0,p,particles,view;
const artCache=new Map();
function rng(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return(seed>>>0)/4294967296}}function grad(c,x,y,x2,y2,stops){let g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([v,col])=>g.addColorStop(v,col));return g}function ellipse(c,x,y,rx,ry,fill){if(rx<=0||ry<=0)return;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill()}function round(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()}function path(c,fill,fn,stroke,width=1){c.beginPath();fn(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
// V2: original high-resolution pastry materials. All textures are cached, never regenerated per frame.
function speckle(c,r,x,y,w,h,n,light,dark,scale=1){for(let j=0;j<n;j++){let xx=x+r()*w,yy=y+r()*h,sz=(.25+r()*1.55)*scale;ellipse(c,xx,yy,sz,sz*(.45+r()*.65),j%3?light:dark)}}
function cream(c,x,y,w,h,pink=false){c.save();c.translate(x,y);let pal=pink?['#a65e7b','#e5a3b8','#ffe9eb','#f9c7d5']:['#978178','#dbccc0','#fffdf2','#f4e5d5'];let ridge=(j)=>{let a=j/7,b=(j+1)/7,ww=w*(1-.91*a)**.82,wn=w*(1-.91*b)**.82,cy=-h*a,ny=-h*b;path(c,grad(c,-ww/2,cy-6,ww/2,cy+7,[[0,pal[0]],[.15,pal[1]],[.36,pal[2]],[.55,pal[3]],[.76,pal[1]],[1,pal[0]]]),q=>{q.moveTo(-ww/2,cy);q.bezierCurveTo(-ww*.56,cy-h*.13,-wn*.61,ny,-wn/2,ny);q.quadraticCurveTo(0,ny-h*.13,wn/2,ny);q.bezierCurveTo(ww*.50,ny,ww*.58,cy-h*.08,ww/2,cy);q.quadraticCurveTo(0,cy+h*.22,-ww/2,cy);q.closePath()});for(let k=0;k<7;k++){let v=k/7,xx=lerp(-ww*.43,ww*.43,v);path(c,null,q=>{q.moveTo(xx,cy+h*.025);q.quadraticCurveTo(xx+ww*.08,cy-h*.04,xx*wn/ww+wn*.07,ny)},k%2?'#ffffff35':'#8b526322',Math.max(.5,w*.006))}path(c,null,q=>{q.moveTo(-ww*.42,cy-h*.045);q.quadraticCurveTo(0,cy+h*.12,ww*.42,cy-h*.04)},'#fffdf56e',Math.max(.7,w*.008))};for(let j=0;j<7;j++)ridge(j);path(c,grad(c,-w*.1,-h,w*.12,-h*.73,[[0,pal[1]],[.35,pal[2]],[1,pal[0]]]),q=>{q.moveTo(-w*.13,-h*.83);q.bezierCurveTo(-w*.16,-h*.98,w*.08,-h*.98,w*.11,-h*1.18);q.bezierCurveTo(w*.16,-h*.95,w*.23,-h*.86,w*.12,-h*.8);q.closePath()});c.restore()}
function berry(c,x,y,s,rot=0){c.save();c.translate(x,y);c.rotate(rot);let outline=q=>{q.moveTo(0,s*.73);q.bezierCurveTo(-s*.9,s*.10,-s*.7,-s*.61,-s*.17,-s*.53);q.bezierCurveTo(.16*s,-s*.65,.65*s,-s*.52,.61*s,-s*.1);q.bezierCurveTo(.54*s,s*.25,.25*s,s*.56,0,s*.73);q.closePath()};path(c,grad(c,-s*.58,-s*.55,s*.65,s*.5,[[0,'#ffc2b0'],[.2,'#fb776d'],[.43,'#da344d'],[.7,'#b01839'],[1,'#630c29']]),outline);c.save();c.beginPath();outline(c);c.clip();let r=rng(81);for(let j=0;j<45;j++){let xx=(r()-.5)*1.25*s,yy=(r()*1.3-.55)*s;ellipse(c,xx,yy,s*.054,s*.070,'#74122f55');ellipse(c,xx-s*.012,yy-s*.018,s*.024,s*.042,'#ffd59b');ellipse(c,xx-s*.025,yy-s*.036,s*.009,s*.014,'#fff5cc')}ellipse(c,-s*.26,-s*.25,s*.1,s*.21,'#fff9e22b');c.restore();for(let k=0;k<5;k++){let a=k*TAU/5;path(c,grad(c,-s*.45,-s*.65,s*.35,-s*.3,[[0,'#b3bf65'],[.45,'#588048'],[1,'#264c32']]),q=>{q.moveTo(0,-s*.48);q.quadraticCurveTo(Math.cos(a-.5)*s*.48,-s*.48+Math.sin(a-.5)*s*.21,Math.cos(a)*s*.52,-s*.48+Math.sin(a)*s*.24);q.quadraticCurveTo(Math.cos(a+.6)*s*.31,-s*.48+Math.sin(a+.6)*s*.19,0,-s*.48)})}c.restore()}
function cylinder(c,w,h,y,fill,top){let ry=w*.14;path(c,fill,q=>{q.moveTo(-w/2,y-h);q.lineTo(-w/2,y);q.ellipse(0,y,w/2,ry,0,Math.PI,0,true);q.lineTo(w/2,y-h);q.closePath()});ellipse(c,0,y-h,w/2,ry,top)}
function cakeLayer(c,x,y,w,h,col=0,decor=0,seed=1){c.save();c.translate(x,y);let r=rng(seed),ry=w*.14;let sponge=col?['#ad7041','#eac18b','#ffe4b7','#9c5938']:['#92516a','#d88da1','#f8c7c4','#a25c71'];let side=grad(c,-w/2,-h,w/2,0,[[0,sponge[0]],[.17,sponge[1]],[.42,sponge[2]],[.70,sponge[1]],[1,sponge[3]]]);cylinder(c,w,h,0,side,grad(c,-w/2,-h-ry,w/2,-h+ry,[[0,sponge[2]],[1,sponge[1]]]));c.save();c.beginPath();c.rect(-w/2,-h,w,h);c.ellipse(0,0,w/2,ry,0,0,TAU);c.clip();speckle(c,r,-w/2,-h,w,h+ry,Math.floor(w*h*.55),'#fff9dc4f','#693d2850',1.1);for(let j=0;j<Math.floor(w*h*.019);j++){let xx=(r()-.5)*w,yy=-h+r()*(h+ry),z=1+r()*2.4;ellipse(c,xx,yy,z,z*.65,'#71382d32');ellipse(c,xx,yy+.65,z*.67,z*.32,'#fff0c658')}c.restore();for(let j=1;j<3;j++){let yy=-h+j*h/3;path(c,null,q=>{q.ellipse(0,yy,w/2,ry*.82,0,0,Math.PI)},'#a5656440',Math.max(3,h*.18));path(c,null,q=>{q.ellipse(0,yy-1,w/2,ry*.82,0,0,Math.PI)},grad(c,-w/2,yy,w/2,yy,[[0,'#c4a392'],[.3,'#fffcf1'],[.62,'#fff0df'],[1,'#c39991']]),Math.max(2,h*.125));if(j===2){path(c,null,q=>{q.ellipse(0,yy-2,w*.495,ry*.82,0,0,Math.PI)},'#ab315c',Math.max(1,h*.031))}}ellipse(c,0,-h,w/2,ry,grad(c,-w*.4,-h-ry,w*.35,-h+ry,[[0,'#fff9ea'],[.44,'#f9dbc9'],[1,'#d7979a']]));if(decor){let glaze=grad(c,-w*.45,-h-ry,w*.3,-h+ry,[[0,'#fff4f0'],[.25,'#ffd3da'],[.55,'#ec94b0'],[1,'#af5277']]);ellipse(c,0,-h,w/2,ry,glaze);// Continuous drip glaze follows the cake curvature, with rounded irregular drips.
let edge=[];for(let k=0;k<=72;k++){let f=k/72,xx=lerp(-w/2,w/2,f),arc=ry*Math.sqrt(Math.max(0,1-(2*f-1)**2)),wave=.5+.5*Math.sin(f*TAU*7+.4*Math.sin(f*TAU*2)),d=h*(.075+.32*wave**2.2)*Math.sin(Math.PI*f)**.35;edge.push({x:xx,y:-h+arc,drop:d})}path(c,grad(c,-w*.46,-h-ry,w*.45,-h+h*.7,[[0,'#c36a8c'],[.2,'#fcd2d8'],[.45,'#ffe6df'],[.7,'#ed9db6'],[1,'#a84970']]),q=>{q.moveTo(edge[0].x,edge[0].y-1);for(let p of edge)q.lineTo(p.x,p.y-1);for(let k=edge.length-1;k>=0;k--){let p=edge[k];q.lineTo(p.x,p.y+p.drop)}q.closePath()});path(c,null,q=>{q.moveTo(edge[1].x,edge[1].y+1);for(let k=2;k<edge.length-1;k++)q.lineTo(edge[k].x,edge[k].y+1)},'#fff4e9a0',Math.max(1,w*.008));for(let k=8;k<65;k+=8){let e=edge[k];path(c,null,q=>{q.moveTo(e.x-2,e.y+2);q.quadraticCurveTo(e.x-3,e.y+e.drop*.45,e.x-1,e.y+e.drop*.8)},'#fff9ee8c',Math.max(.6,w*.004))}path(c,null,q=>{q.ellipse(0,-h,w*.45,ry*.78,0,Math.PI*1.1,Math.PI*1.85)},'#fffaf1bc',2.4);for(let k=0;k<10;k++){let a=k*TAU/10;cream(c,Math.cos(a)*w*.39,-h+Math.sin(a)*ry*.7,w*.105,w*.074,k%3===0)}if(decor>1){for(let k=0;k<5;k++){let a=k*TAU/5;berry(c,Math.cos(a)*w*.23,-h+Math.sin(a)*ry*.45-w*.045,w*.105,a*.14)}for(let k=0;k<32;k++){let a=r()*TAU,rad=Math.sqrt(r())*w*.38;ellipse(c,Math.cos(a)*rad,-h+Math.sin(a)*rad*.22,1.2+r(),1.1,'#f9e2ab')}}}c.restore()}
function macaron(c,r,tier){let w=264,rx=w/2;for(let j of [1,-1]){let y=j*34;let g=grad(c,-rx,y-40,rx,y+50,[[0,'#aa5274'],[.14,'#e59eb4'],[.36,'#ffe1e0'],[.65,'#ecacc3'],[1,'#a34b70']]);ellipse(c,0,y,rx,46,g);c.save();c.beginPath();c.ellipse(0,y,rx,46,0,0,TAU);c.clip();speckle(c,r,-rx,y-46,w,92,3300,'#fff7e71e','#8e3a5b23',.64);c.restore();let yy=y-j*12;for(let k=0;k<460;k++){let a=r()*Math.PI,xx=Math.cos(a)*rx*.94,y0=yy+Math.sin(a)*16+(r()-.5)*9,sz=.65+r()*2.3;ellipse(c,xx,y0,sz,sz*.75,k%5===0?'#85395366':k%2?'#f2c2b7aa':'#c46d92aa');}if(j===1){round(c,-124,-14,248,30,13,grad(c,0,-15,0,18,[[0,'#af5672'],[.25,'#fff2e4'],[.52,'#f9d9cf'],[1,'#bd8596']]));path(c,null,q=>{q.moveTo(-114,4);q.bezierCurveTo(-48,14,64,14,115,3)},'#f9f4dfb8',2.1)}}path(c,null,q=>{q.ellipse(0,-34,117,36,0,Math.PI*1.12,Math.PI*1.76)},'#fff7f09c',3.3);if(tier>=3){for(let j=0;j<3;j++){let x=-42+j*42;cream(c,x,-72,28,17);berry(c,x,-88,13,j*.25)}}}
function tart(c,r,tier){let w=275,h=44;let base=grad(c,-w/2,0,w/2,60,[[0,'#754420'],[.22,'#c78a44'],[.42,'#edbb6e'],[.67,'#d5954e'],[1,'#8e4a24']]);cylinder(c,w,h,67,base,'#edc47d');c.save();c.beginPath();c.moveTo(-w/2,23);c.lineTo(-w/2,67);c.ellipse(0,67,w/2,w*.14,0,Math.PI,0,true);c.lineTo(w/2,23);c.closePath();c.clip();speckle(c,r,-w/2,23,w,h+w*.14,4900,'#ffe7b042','#6d391e40',.7);c.restore();for(let j=0;j<27;j++){let a=j*Math.PI/26,xx=Math.cos(a)*w*.48,yy=67+Math.sin(a)*w*.14;path(c,null,q=>{q.moveTo(xx,yy-40);q.lineTo(xx*.98,yy-2)},'#79402170',3.3);path(c,null,q=>{q.moveTo(xx-2,yy-39);q.lineTo(xx*.98-2,yy-3)},'#ffdc9e90',1.4)}c.save();c.beginPath();c.ellipse(0,23,w*.49,w*.14,0,0,TAU);c.clip();speckle(c,r,-w/2,-15,w,76,2300,'#ffe0a74a','#86482050');c.restore();ellipse(c,0,19,w*.43,w*.106,grad(c,-w*.3,2,w*.3,40,[[0,'#fff7d9'],[.5,'#f9d59a'],[1,'#ca8a45']]));for(let j=0;j<12;j++){let a=Math.PI+j*TAU/12;berry(c,Math.cos(a)*94,Math.sin(a)*28-1,36,Math.cos(a)*.35)}cream(c,0,-14,74,60,tier>=4);berry(c,0,-72,25,.2);if(tier>=5)for(let j=0;j<5;j++)ellipse(c,-50+j*25,13,3,3,'#fff2bf')}
function drawMiniEntremet(c,x,y,s,seed){c.save();c.translate(x,y);let r=rng(seed),layers=3;for(let i=0;i<layers;i++){let w=s*(1.9-i*.38),h=s*(.42+i*.015),yy=i*-s*.4;cakeLayer(c,0,yy,w,h,i%2,2,seed+i*7)}cream(c,0,-s*1.46,s*.48,s*.3,true);berry(c,0,-s*1.8,s*.17,.15);for(let k=0;k<3;k++){let a=k*TAU/3;ellipse(c,Math.cos(a)*s*.38,-s*1.1+Math.sin(a)*s*.08,1.4,1.4,k%2?'#fff1c0':'#f6dabf')}c.restore()}
function art(type,tier){let key=type+':'+tier;if(artCache.has(key))return artCache.get(key);let c=document.createElement('canvas');c.width=c.height=840;let g=c.getContext('2d'),r=rng(1123+tier*13);g.scale(2,2);g.translate(210,225);
if(type==='mac'){macaron(g,r,tier)}
else if(type==='cake'||type==='layer'){ellipse(g,0,112,178,24,grad(g,-170,90,170,125,[[0,'#836047'],[.25,'#fff4d2'],[.5,'#d2a371'],[.8,'#fff5d9'],[1,'#87624d']]));let count=type==='layer'?1:tier<2?1:tier<5?2:3;for(let j=0;j<count;j++){let w=292-j*72,y=95-j*64;cakeLayer(g,0,y,w,58,j%2, type==='layer'?0:2,seedNum(tier,j));}let y=95-(count-1)*64-58;cream(g,0,y-5,60,40,true);berry(g,0,y-41,24,.1)}
else if(type==='cream'){cream(g,0,73,310,198,true);for(let k=0;k<12;k++)ellipse(g,(r()-.5)*215,50+r()*20,2+r()*3,2,'#fffdf4b0')}
else if(type==='tart'){tart(g,r,tier)}
else if(type==='whisk'){g.rotate(-.7);round(g,-17,-6,34,177,13,grad(g,-17,0,17,0,[[0,'#653d42'],[.18,'#d4a98f'],[.45,'#fff3d9'],[.73,'#b47779'],[1,'#6d414d']]));for(let j=0;j<7;j++){let w=28+j*11;path(g,null,q=>{q.moveTo(-10,-5);q.bezierCurveTo(-w,-65,-w,-153,0,-162);q.bezierCurveTo(w,-153,w,-65,10,-5)},'#6c4754',5);path(g,null,q=>{q.moveTo(-10,-5);q.bezierCurveTo(-w,-65,-w,-153,0,-162);q.bezierCurveTo(w,-153,w,-65,10,-5)},grad(g,-w,-100,w,-80,[[0,'#a66a73'],[.3,'#fff7e3'],[.62,'#c7a39c'],[1,'#fae0ca']]),2.4)}}
else if(type==='stand'){
  const trays=[{y:114,w:212,h:36},{y:8,w:168,h:31},{y:-92,w:122,h:25}];
  // gold stem and foot with harder reflections
  ellipse(g,0,176,86,18,grad(g,-86,164,86,188,[[0,'#6a5040'],[.18,'#d8b07a'],[.42,'#fff8e0'],[.72,'#c69259'],[1,'#5a4335']]));
  ellipse(g,0,170,58,10,'#fff5e088');
  round(g,-18,-126,36,302,12,grad(g,-18,-126,18,176,[[0,'#5a4234'],[.18,'#d8af74'],[.34,'#fff8e3'],[.58,'#c99258'],[.82,'#f8e8c1'],[1,'#5b4336']]));
  for(let j=0;j<3;j++){
    let {y,w,h}=trays[j],rx=w*.5,ry=h*.52;
    // rim and underside
    ellipse(g,0,y+4,rx*1.02,ry*1.05,grad(g,-rx,y-10,rx,y+18,[[0,'#6d5343'],[.2,'#d7af78'],[.48,'#fff8e7'],[.78,'#bf8d58'],[1,'#644c3f']]));
    ellipse(g,0,y,rx,ry,grad(g,-rx,y-10,rx,y+12,[[0,'#88706d'],[.14,'#e9edf1'],[.38,'#ffffff'],[.63,'#d7dfe5'],[.86,'#f8fbff'],[1,'#8a7472']]));
    ellipse(g,0,y-3,rx*.95,ry*.72,grad(g,-rx*.6,y-14,rx*.6,y+8,[[0,'#fbfeff'],[.5,'#f5efe8'],[1,'#d8d0c7']]));
    path(g,null,q=>{q.ellipse(0,y-5,rx*.92,ry*.54,0,Math.PI*1.06,Math.PI*1.78)},'#ffffffd0',2.2);
    // pastry assortment, more varied and realistic
    let count=8-j*2,orbit=rx*.72;
    for(let k=0;k<count;k++){
      let a=k*TAU/count+(j%2?.18:0),xx=Math.cos(a)*orbit,yy=y-4+Math.sin(a)*ry*.32;
      let kind=(k+j)%5;
      if(kind===0){drawMiniEntremet(g,xx,yy,26-j*3,seedNum(tier,j*10+k));}
      else if(kind===1){g.save();g.translate(xx,yy+2);g.scale(.19-j*.015,.19-j*.015);macaron(g,rng(2300+tier*17+k*9+j*40),Math.max(2,tier));g.restore();}
      else if(kind===2){g.save();g.translate(xx,yy+6);g.scale(.155-j*.012,.155-j*.012);tart(g,rng(4300+tier*13+k*11+j*60),Math.max(2,tier));g.restore();}
      else if(kind===3){cream(g,xx,yy-4,22-j*2,15-j*1.4,k%2===0);berry(g,xx,yy-19,7-j*.5,k*.2);}
      else {berry(g,xx,yy-4,12-j*1.2,a*.4);if(k%2===0)cream(g,xx+8,yy+1,14-j,10-j*.8,false);}
    }
    if(j===0){for(let k=0;k<6;k++){let xx=-66+k*26;ellipse(g,xx,y-2,4,2.7,k%2?'#f9e7b6':'#fff8d7');}}
  }
  ellipse(g,0,-148,25,13,grad(g,-18,-152,18,-136,[[0,'#705344'],[.3,'#e0ba82'],[.65,'#fff7db'],[1,'#6e5241']]));
}
else if(type==='crown'){path(g,grad(g,-140,-50,140,70,[[0,'#9b5d58'],[.2,'#fff3cf'],[.5,'#e1b278'],[.8,'#ffeed1'],[1,'#916050']]),q=>{q.moveTo(-143,60);q.lineTo(-160,-72);q.lineTo(-90,-14);q.lineTo(-55,-107);q.lineTo(0,-25);q.lineTo(55,-107);q.lineTo(90,-14);q.lineTo(160,-72);q.lineTo(143,60);q.closePath()});ellipse(g,0,59,143,22,'#bd8e70');for(let j=0;j<7;j++){ellipse(g,-120+j*40,34,11,11,grad(g,-125+j*40,27,-115+j*40,43,[[0,'#fffefa'],[.4,'#f8cadc'],[1,'#9c5277']]))}}
artCache.set(key,c);return c}function seedNum(a,b){return 391+a*71+b*109}
function drawArt(type,x,y,size,angle=0,alpha=1,squash=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=clamp(alpha,0,1);ctx.scale(1,squash);ctx.drawImage(art(type,T),-size/2,-size/2,size,size);ctx.restore()}
function glow(x,y,r,col,alpha=1){if(r<=0)return;ctx.save();ctx.globalAlpha*=clamp(alpha,0,1);let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');ellipse(ctx,x,y,r,r,g);ctx.restore()}
function ring(x,y,r,alpha=1,flat=.22,col='#ffd4e6'){ctx.save();ctx.globalAlpha*=clamp(alpha,0,1);ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,y,Math.max(1,r),Math.max(1,r*flat),0,0,TAU);ctx.stroke();ctx.globalAlpha*=.35;ctx.lineWidth=9;ctx.stroke();ctx.restore()}
function ribbon(x,y,dir,u,sc,alpha=1){ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.globalAlpha*=clamp(alpha,0,1);let w=110*sc,h=45*sc;path(ctx,grad(ctx,0,-h,w,h,[[0,'#fff8ed00'],[.24,'#fff8eddb'],[.6,'#f9b9d1e0'],[1,'#f08bb65a']]),q=>{q.moveTo(0,5);q.bezierCurveTo(w*.45,-h*1.5,w*.83,-h*.8,w*(.7+u*.5),5);q.bezierCurveTo(w*.75,h*.45,w*.37,-h*.15,0,5)});path(ctx,null,q=>{q.moveTo(w*.18,-4);q.bezierCurveTo(w*.45,-h*.9,w*.85,-h*.45,w*(.7+u*.5),5)},'#fffdf4c0',2.5);ctx.restore()}
function burst(x,y,sc,type,seed){const slow=1.55;let r=rng(seed),n=Math.min(75,Math.floor(16+19*sc));const eligible=Array.from({length:n},(_,j)=>j).filter(j=>j%7!==0&&j%5!==0&&j%4===0),keep=Math.round(eligible.length*.6);let shardIndex=0;for(let j=0;j<n;j++){let a=r()*TAU,v=(60+r()*270)*Math.sqrt(sc),kind=j%7===0?'berry':j%5===0?'cream':j%4===0?'shard':'crumb';if(kind==='shard'){let k=shardIndex++;if(Math.round((k+1)*keep/eligible.length)===Math.round(k*keep/eligible.length))kind='syrup';}particles.push({x,y,vx:Math.cos(a)*v/slow,vy:(Math.sin(a)*v-80*sc)/slow,g:(kind==='cream'?440:680)/slow**2,age:0,life:(.36+r()*.63)*slow,size:(2+r()*8)*sc,rot:r()*TAU,spin:(r()-.5)*9/slow,kind,variant:j%6,col:['#f5b1c9','#fff1db','#d77a99','#fbe0b7'][j%4]})}if(particles.length>1100)particles.splice(0,particles.length-1100)}
// Cached material sprites for pastry crumbs and glossy, rounded syrup drops.
const impactMaterialCache=new Map();
function impactMaterial(kind,variant){let key=kind+variant;if(impactMaterialCache.has(key))return impactMaterialCache.get(key);const cv=document.createElement('canvas');cv.width=cv.height=72;const c=cv.getContext('2d'),r=rng(1041+variant*71);c.translate(36,36);
 if(kind==='glaze'){
 path(c,grad(c,-23,-21,22,25,variant%2?[[0,'#fff9f1'],[.45,'#f7c5d8'],[1,'#bd638c']]:[[0,'#ffb6ce'],[.45,'#e96a97'],[1,'#912950']]),g=>{g.moveTo(0,-31);g.bezierCurveTo(4,-13,23,-3,22,13);g.bezierCurveTo(20,33,-22,33,-23,12);g.bezierCurveTo(-24,-3,-8,-16,0,-31);g.closePath()});path(c,null,g=>{g.moveTo(-12,-4);g.quadraticCurveTo(-18,9,-10,18)},'#fff9f1d0',3.5);ellipse(c,-5,-9,2.5,4,'#fff9f1d0');
 }else{path(c,grad(c,-22,-22,26,25,variant%2?[[0,'#fff1c9'],[.45,'#e9b681'],[1,'#995831']]:[[0,'#ffe7dd'],[.45,'#e3a1ad'],[1,'#985367']]),g=>{g.moveTo(-24,-7);g.quadraticCurveTo(-28,-21,-12,-23);g.quadraticCurveTo(2,-30,14,-20);g.quadraticCurveTo(29,-18,25,-3);g.quadraticCurveTo(32,10,15,23);g.quadraticCurveTo(-3,29,-20,14);g.quadraticCurveTo(-29,5,-24,-7);g.closePath()});c.save();c.clip();for(let j=0;j<27;j++){let x=(r()-.5)*48,y=(r()-.5)*43,z=1+r()*3;ellipse(c,x,y,z,z*.65,'#713a2848');ellipse(c,x,y+z*.6,z*.65,z*.3,'#fff4dc90')}c.restore();if(variant%3===0)path(c,grad(c,0,-26,0,-10,[[0,'#fff9f0'],[1,'#e9a8bb']]),g=>{g.moveTo(-21,-17);g.quadraticCurveTo(-4,-31,20,-17);g.quadraticCurveTo(19,-6,8,-12);g.quadraticCurveTo(0,-5,-8,-12);g.quadraticCurveTo(-18,-7,-21,-17);g.closePath()});}
 impactMaterialCache.set(key,cv);return cv;}
function drawGlazeDrop(c,size,rot){let cv=impactMaterial('glaze',Math.abs(Math.floor(rot))%6),s=size*1.85;c.drawImage(cv,-s/2,-s/2,s,s)}
function drawSpongeCrumb(c,size,rot,col){let cv=impactMaterial('crumb',Math.abs(Math.floor(rot))%6),s=size*1.35;c.drawImage(cv,-s/2,-s/2,s,s)}
function drawParticles(){for(let q of particles){let a=1-q.age/q.life;ctx.save();ctx.globalAlpha=a;ctx.translate(q.x,q.y);ctx.rotate(q.rot);if(q.kind==='berry')berry(ctx,0,0,q.size*.75);else if(q.kind==='cream'){let b=1+.14*Math.sin(q.age*8)*a;ctx.scale(1/b,b);cream(ctx,0,0,q.size*1.9,q.size*1.1,true);}else if(q.kind==='syrup')drawGlazeDrop(ctx,q.size,q.variant);else if(q.kind==='shard')path(ctx,grad(ctx,-q.size,0,q.size,0,[[0,'#fff3e4'],[.55,'#f8b7cb'],[1,'#b56885']]),c=>{c.moveTo(-q.size,0);c.lineTo(q.size*.5,-q.size*.8);c.lineTo(q.size*.8,q.size*.6);c.closePath()});else drawSpongeCrumb(ctx,q.size,q.variant,q.col);ctx.restore()}}
// V8: single approved photorealistic penthouse backdrop, embedded for offline use.
const ultimateBackdrop=typeof Image==='undefined'?{}:new Image();
ultimateBackdrop.src=new URL('../../assets/skills/pengy/materials/penthouse-ultimate.webp',import.meta.url).href;
// V9: inset cinematic backdrop, feathered into the black test arena.
let ultimateInsetCache=null;
function ultimateInset(){
  if(ultimateInsetCache&&ultimateInsetCache.width===Math.round(W*.88)&&ultimateInsetCache.height===Math.round(H*.88))return ultimateInsetCache;
  const w=Math.round(W*.88),h=Math.round(H*.88),c=document.createElement('canvas');
  c.width=w;c.height=h;const g=c.getContext('2d');
  g.drawImage(ultimateBackdrop,0,0,w,h);
  g.fillStyle='rgba(31,12,37,.12)';g.fillRect(0,0,w,h);
  g.globalCompositeOperation='destination-in';
  const horizontal=g.createLinearGradient(0,0,w,0),vertical=g.createLinearGradient(0,0,0,h);
  const ex=32/1348/.88,ey=25/700/.88;
  for(const [v,e] of [[horizontal,ex],[vertical,ey]]){
    v.addColorStop(0,'transparent');v.addColorStop(e,'black');v.addColorStop(1-e,'black');v.addColorStop(1,'transparent');
    g.fillStyle=v;g.fillRect(0,0,w,h);
  }
  ultimateInsetCache=c;return c;
}

// V2: continuous, keyframed choreography. All events remain in the original combat scheduler.
const phase=(u,a,b)=>clamp((u-a)/(b-a),0,1),smooth=x=>x*x*(3-2*x);
function sugarDust(x,y,rad,u,seed,amount=32){let r=rng(seed);ctx.save();ctx.globalAlpha*=Math.sin(Math.PI*clamp(u,0,1))*.8;for(let j=0;j<amount;j++){let a=r()*TAU,d=rad*(.12+r()*.88)*(.25+u*.85),sz=.6+r()*3.4;ellipse(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d*.5-u*rad*.15,sz,sz*.72,j%3?'#fff5df':'#f5aec9')}ctx.restore()}
function glazeArc(x,y,r,ang,s,alpha){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha*=clamp(alpha,0,1);for(let j=0;j<3;j++){let rr=r*(1-j*.11),width=(7-j*2)*s;path(ctx,grad(ctx,-rr,-rr*.32,rr,rr*.32,[[0,'#f4afd100'],[.25,'#f4afd1ba'],[.5,'#fff7e5e0'],[.8,'#e58bb0aa'],[1,'#e58bb000']]),q=>{for(let k=0;k<=50;k++){let f=k/50,a=lerp(-2.4,1.3,f),w=width*Math.sin(Math.PI*f)**.65;let xx=Math.cos(a)*(rr+w),yy=Math.sin(a)*(rr*.32+w*.52);if(k===0)q.moveTo(xx,yy);else q.lineTo(xx,yy)}for(let k=50;k>=0;k--){let f=k/50,a=lerp(-2.4,1.3,f),w=width*Math.sin(Math.PI*f)**.65;q.lineTo(Math.cos(a)*(rr-w),Math.sin(a)*(rr*.32-w*.52))}q.closePath()})}ctx.restore()}
// Rounded viscous frosting sheets expand and dissolve, without changing hitboxes.
function frostingSplash(f,x,y,size,z,seed){if(z<=0||z>=1)return;const r=rng(seed),sc=f.sc,a=(1-z)**1.55,spread=.18+Math.sin(z*Math.PI*.66)*.85;ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a*.85;
 for(const side of [-1,1]){ctx.save();ctx.scale(side,1);let reach=size*spread*.68,h=Math.min(size*.47,70*sc)*Math.sin(z*Math.PI*.78),th=Math.max(2,sc*9*(1-z*.65));path(ctx,grad(ctx,0,-h,reach,th,[[0,'#fff6e9'],[.35,'#ffd8e4'],[.7,'#ee91b4'],[1,'#c34f7c70']]),c=>{c.moveTo(0,8);c.bezierCurveTo(reach*.32,-h*.48,reach*.55,-h,reach*.91,-h*.56);c.quadraticCurveTo(reach*1.08,-h*.31,reach*.95,-h*.23);c.quadraticCurveTo(reach*.82,-h*.24,reach*.75,-h*.35);c.bezierCurveTo(reach*.49,-h*.57,reach*.28,th,0,th+8);c.closePath()});path(ctx,null,c=>{c.moveTo(reach*.14,0);c.bezierCurveTo(reach*.4,-h*.56,reach*.64,-h*.78,reach*.9,-h*.47)},'#fff8f0ba',Math.max(1,sc*1.8));ctx.restore()}
 for(let j=0;j<Math.min(12,5+Math.floor(sc*3));j++){let d=(r()-.5)*size*1.7*spread,dy=-(.15+r()*.65)*size*Math.sin(Math.PI*z*.85)+size*z*z*.15,sz=(4+r()*6)*sc*(1-z*.3);ctx.save();ctx.translate(d,dy);ctx.rotate(d*.006+z);drawGlazeDrop(ctx,sz,j);ctx.restore()}ctx.restore()}
function contactFX(f,x,y,at,size){let z=phase(t-f.start,at,at+(f.i===6?1.45:f.i===2||f.i===3?1.05:.78));if(t-f.start<at||z>=1)return;let sc=f.sc,aa=(1-z)**1.5;glow(x,y,size*(.5+z), '#ffe5da88',aa);for(let j=0;j<3;j++)ring(x,y+13,size*(.24+z*(.85+j*.25)),aa*(.85-j*.2),.18+j*.08,j%2?'#fff7de':'#ffc1d6');sugarDust(x,y,size,z,f.seed+Math.round(at*100),Math.min(58,16+T*7));if(f.i===2||f.i===3||f.i===6||f.i===0&&f.step>=2)frostingSplash(f,x,y,size,z,f.seed+Math.round(at*100));for(let j=0;j<7+T;j++){let ang=j*TAU/(7+T),d=size*z*(.4+(j%3)*.15),px=x+Math.cos(ang)*d,py=y+Math.sin(ang)*d*.65-20*sc*z;drawArt(j%4===0?'cream':j%3===0?'mac':'layer',px,py,(15+j%3*7)*sc*(1-z*.4),ang+z*4,aa,.7)}}
function flightPastry(type,x0,y0,x1,y1,u,size,rot,arc){let q=clamp(u,0,1);let x=lerp(x0,x1,q),y=lerp(y0,y1,q)-Math.sin(q*Math.PI)*arc;for(let j=3;j>=1;j--){let z=Math.max(0,q-j*.065);let xx=lerp(x0,x1,z),yy=lerp(y0,y1,z)-Math.sin(z*Math.PI)*arc;drawArt(type,xx,yy,size*(1-j*.09),rot*z,.13*(4-j),1)}drawArt(type,x,y,size,rot*q,1,1-.13*Math.pow(q,7));return [x,y]}
// V3: glossy strawberry-vanilla skid, rolling frosting bow wave and braking spray.
function slideFan(x,y,dir,s,age,seed,brake=false){if(age<0||age>.64)return;let u=age/.64,r=rng(seed),alpha=(1-u)**1.4,sign=brake?dir:-dir;ctx.save();ctx.globalAlpha*=alpha;for(let j=0;j<8;j++){let reach=(45+j*12)*s*(.12+.88*ease(u)),height=(20+j*7)*s*Math.sin(Math.PI*Math.min(1,u+.12));path(ctx,grad(ctx,x,y,x+sign*reach,y-height,[[0,'#fff6e8da'],[.30,'#fff9f1e8'],[.67,'#f7abcbe0'],[1,'#e274a100']]),q=>{q.moveTo(x,y);q.bezierCurveTo(x+sign*reach*.28,y-height*.18,x+sign*reach*.62,y-height*1.28,x+sign*reach,y-height);q.quadraticCurveTo(x+sign*reach*.55,y-height*.3,x,y+2*s);q.closePath()});}for(let j=0;j<22+Math.round(s*9);j++){let v=45+r()*170,h=30+r()*115,xx=x+sign*v*s*u,yy=y-h*s*u+65*s*u*u,sz=(1+r()*4)*Math.sqrt(s);ellipse(ctx,xx,yy,sz*(1+u),sz*.65,j%3?'#fff8e9':'#ee97ba');if(j%7===0)ellipse(ctx,xx-1,yy-1,sz*.45,sz*.28,'#ffffff')}ctx.restore()}
function drawSlide(f){let age=t-f.start,u=clamp(age/f.dur,0,1),s=f.sc,dir=f.dir,pts=f.wake;ctx.save();
// Layered continuous skid: pale buttercream core, glossy pink edge, long fine streaks.
for(let j=1;j<pts.length;j++){let a=pts[j-1],b=pts[j],dt=t-b.time,alpha=clamp(1-dt/1.02,0,1)**1.6,dx=b.x-a.x;if(alpha<=0||Math.abs(dx)<.15)continue;let rr=rng(f.seed+j*73),height=(7+4*rr())*s,air=b.ground?1:.55;ctx.globalAlpha=alpha*air;let g=grad(ctx,0,b.y-height,0,b.y+height*.5,[[0,'#fff9ed00'],[.22,'#fffaf1d9'],[.47,'#ffe7df'],[.68,'#eaa3c3'],[1,'#a64b7800']]);path(ctx,g,q=>{q.moveTo(a.x,a.y-height*.5);q.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-height*1.2,b.x,b.y-height*.55);q.lineTo(b.x,b.y+height*.35);q.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2+height*.65,a.x,a.y+height*.35);q.closePath()});for(let k=0;k<3;k++){let off=(k-1)*height*.34;path(ctx,null,q=>{q.moveTo(a.x,a.y+off);q.lineTo(b.x,b.y+off)},k===1?'#fffdf3d9':'#f6bbd6a0',Math.max(.7,s*(k===1?1.6:.85)))}
// Powder sugar and glossy droplets ejected backward, with gravity and finite lifetimes.
for(let k=0;k<3+f.tier;k++){let lifetime=.25+rr()*.57,v=50+rr()*180,h=32+rr()*93,sz=.9+rr()*3.7;if(dt>lifetime)continue;let x=b.x-dir*v*dt*Math.sqrt(s),y=b.y-h*dt*s+110*dt*dt,op=(1-dt/lifetime)*alpha;ctx.globalAlpha=op;ellipse(ctx,x,y,sz*Math.sqrt(s),sz*.62*Math.sqrt(s),k%4===0?'#df80a9':'#fff6e9');if(k%4===0)ellipse(ctx,x-.6,y-.7,sz*.42,sz*.27,'#fffdf5')}
if(j%2===0&&dt<.62&&b.ground){let lift=Math.sin(Math.PI*clamp(dt/.62+.08,0,1)),w=(20+rr()*35)*s*(.45+dt),h=(8+rr()*20)*s*lift,x=b.x,y=b.y-2;ctx.globalAlpha=alpha*.85;path(ctx,grad(ctx,x,y-h,x,y+3*s,[[0,'#fffdf1'],[.24,'#fff4e7'],[.55,'#f9cbd8'],[.82,'#d98bad'],[1,'#8e426d00']]),q=>{q.moveTo(x-dir*w,y);q.bezierCurveTo(x-dir*w*.7,y-h*.08,x-dir*w*.5,y-h*.35,x-dir*w*.26,y-h*.75);q.bezierCurveTo(x+dir*w*.10,y-h*1.25,x+dir*w*.23,y-h*.7,x+dir*w*.20,y-h*.35);q.quadraticCurveTo(x+dir*w*.08,y+2*s,x-dir*w,y);q.closePath()});path(ctx,null,q=>{q.moveTo(x-dir*w*.75,y-h*.15);q.quadraticCurveTo(x-dir*w*.30,y-h*.65,x-dir*w*.03,y-h*.82)},'#fffef5c9',Math.max(1,s*1.1))}}
ctx.globalAlpha=1;slideFan(f.x,f.y,dir,s,age,f.seed+11);
if(!f.finished){let x=f.headX,y=f.headY,run=Math.sin(Math.PI*clamp(u*.95+.04,0,1))**.45,form=phase(u,0,.10);ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.globalAlpha=.92*form;let L=120*s*(.6+.4*run),h=22*s;path(ctx,grad(ctx,0,-h,0,h*.45,[[0,'#fff8ee'],[.22,'#f9ceda'],[.39,'#eaa1bf'],[.56,'#fff9ee'],[.76,'#f6d2dd'],[1,'#a9527a00']]),q=>{q.moveTo(-L,2);q.bezierCurveTo(-L*.55,-h*.05,-40*s,-h*.75,15*s,-h*.62);q.bezierCurveTo(36*s,-h*1.04,53*s,-h*.78,48*s,-h*.10);q.bezierCurveTo(44*s,h*.24,-L*.42,h*.33,-L,2);q.closePath()});for(let k=0;k<5;k++){let y0=-h*.6+k*h*.18;path(ctx,null,q=>{q.moveTo(-L*.86,y0*.24);q.bezierCurveTo(-L*.45,y0*.65,10*s,y0-4*s,39*s,y0*.75)},k%2?'#c777a55d':'#fffdf3b8',Math.max(1,s*1.4))}ctx.restore();
// Curved speed lines behind the player, rather than another floating cloud.
let r=rng(f.seed+5);ctx.save();ctx.globalAlpha=.65*run;for(let j=0;j<12+f.tier*3;j++){let off=(r()-.5)*65*s,len=(40+r()*110)*s,shift=(.18+r()*.7)*120*s;path(ctx,null,q=>{q.moveTo(x-dir*shift,y-30+off);q.quadraticCurveTo(x-dir*(shift+len*.5),y-30+off+3*s,x-dir*(shift+len),y-30+off+8*s)},j%3?'#fff4e9a6':'#f2a8cb86',.75+s*.52)}ctx.restore();
}else {let d=t-f.stop;slideFan(f.headX,f.headY,dir,s,d,f.seed+173,true);if(d<.58&&f.stopGround){let q=d/.58;ring(f.headX,f.headY,Math.max(3,(25+q*80)*s),(1-q)*.62,.13,'#ffd2df')}}ctx.restore()}
// V5 Royal Entremet: one persistent tiered cake, assembled bottom-up, glazed,
// decorated, dropped whole, compressed and finally broken apart. Art coordinates
// are cake-local (bottom centre = 0,0); the same component sprites are reused.
const entremetWidths=[300,242,190,143,104],entremetHeights=[37,34,31,28,25];
function entremetAsset(kind,k,tier){
  const key=`entremet:${kind}:${k}:${tier}`;
  if(artCache.has(key))return artCache.get(key);
  const w=entremetWidths[k],h=entremetHeights[k],ry=w*.14;
  const cv=document.createElement('canvas'),bw=w+12,bh=h+ry*2+12,ox=bw/2,oy=h+ry+6;
  cv.width=Math.ceil(bw*2.5);cv.height=Math.ceil(bh*2.5);
  const c=cv.getContext('2d');c.scale(2.5,2.5);c.translate(ox,oy);
  if(kind==='sponge')cakeLayer(c,0,0,w,h,k%2,0,seedNum(tier,k)+283);
  else{
    const pink=k%2===0;
    const pal=pink?['#a95077','#f0a5bd','#fff0e9','#f7c4cf','#b95a83']:['#a17a70','#e8cfc1','#fffdf1','#fff0db','#bc8e83'];
    const g=grad(c,-w/2,-h-ry,w/2,-h+ry,[[0,pal[0]],[.18,pal[1]],[.40,pal[2]],[.63,pal[3]],[1,pal[4]]]);
    ellipse(c,0,-h,w/2,ry,g);
    const edge=Array.from({length:73},(_,j)=>{let f=j/72,arc=ry*Math.sqrt(Math.max(0,1-(2*f-1)**2)),v=.5+.5*Math.sin(f*TAU*(5+k%2)+.65*Math.sin(f*TAU*2));return{x:(f-.5)*w,y:-h+arc,drop:h*(.10+.45*v**2.1)*Math.sin(Math.PI*f)**.35}});
    path(c,g,q=>{q.moveTo(edge[0].x,edge[0].y-1);for(const e of edge)q.lineTo(e.x,e.y-1);for(let j=edge.length-1;j>=0;j--){let e=edge[j];q.lineTo(e.x,e.y+e.drop)}q.closePath()});
    path(c,null,q=>{q.ellipse(0,-h,w*.46,ry*.79,0,Math.PI*1.09,Math.PI*1.85)},'#fffdf1b5',1.5);
    for(let j=7;j<68;j+=8){let e=edge[j];path(c,null,q=>{q.moveTo(e.x-1.5,e.y+1);q.quadraticCurveTo(e.x-2.5,e.y+e.drop*.45,e.x-1,e.y+e.drop*.75)},'#fff9ef90',.8)}
  }
  const asset={cv,bw,bh,ox,oy};artCache.set(key,asset);return asset;
}
function entremetTopping(kind,pink){
  const key=`entremet:top:${kind}:${pink}`;if(artCache.has(key))return artCache.get(key);
  const cv=document.createElement('canvas');cv.width=cv.height=160;const c=cv.getContext('2d');c.translate(80,100);
  if(kind==='berry')berry(c,0,0,49,.08);else cream(c,0,0,124,77,pink);
  artCache.set(key,cv);return cv;
}
function stCakeLayout(f,ty){
  if(f.entremet)return f.entremet;
  const tier=f.tier??T,n=tier<3?3:tier<5?4:5;
  const height=entremetHeights.slice(0,n).reduce((a,b)=>a+b,0)+32;
  const nominal=(165+f.spend*8)*f.sc*1.12;
  const width=Math.min(nominal,Math.max(76,(ty-view.top-45)/(height/300+.22)));
  return f.entremet={tier,n,height,width,scale:width/300};
}
function drawEntremet(f,x,y,L,build=1,ice=1,tops=1,squash=1,rupture=0){
  ctx.save();ctx.translate(x,y);ctx.scale(L.scale*(1+.28*(1-squash)),L.scale*squash);
  let base=0;
  for(let k=0;k<L.n;k++){
    const w=entremetWidths[k],h=entremetHeights[k],ry=w*.14;
    const q=phase(build,k/L.n,(k+1)/L.n),g=smooth(q);
    if(q>0){
      ctx.save();ctx.translate((k%2?1:-1)*(1-g)*w*.48,-base-(1-g)*52);
      if(rupture>0){ctx.translate((k%2?1:-1)*rupture*(32+k*11),-Math.sin(Math.PI*rupture)*(25+k*10)+rupture*rupture*65);ctx.rotate((k%2?1:-1)*rupture*(.13+k*.065));ctx.globalAlpha*=1-rupture;}
      ctx.globalAlpha*=Math.min(1,q*4);ctx.scale(.88+.12*g,.84+.16*g);
      let a=entremetAsset('sponge',k,L.tier);ctx.drawImage(a.cv,-a.ox,-a.oy,a.bw,a.bh);
      // Icing flows from the crown down after the final bare tier settles.
      const ip=phase(ice,(L.n-1-k)*.105,.58+(L.n-1-k)*.105);
      if(ip>0){let z=entremetAsset('glaze',k,L.tier);ctx.save();ctx.beginPath();ctx.rect(-w*.56,-h-ry-2,w*1.12,(h+ry*2+5)*smooth(ip));ctx.clip();ctx.drawImage(z.cv,-z.ox,-z.oy,z.bw,z.bh);ctx.restore();}
      // Individual piped cream peaks and strawberries settle on the exposed rim.
      // All toppings are part of the same model; no sprite swap during the drop.
      if(tops>0){const m=k===L.n-1?7:8,topTier=k===L.n-1;
        for(let j=0;j<m;j++){
          const angle=Math.PI+j*TAU/m,pt=phase(tops,(k/L.n)*.25+j/m*.32,.42+(k/L.n)*.25+j/m*.32);
          if(pt<=0)continue;const v=smooth(pt),cx=Math.cos(angle)*w*(topTier?.32:.43),cy=-h+Math.sin(angle)*ry*(topTier?.68:.88),sz=w*(topTier?.22:.12),berryTop=topTier&&j%2===0;
          ctx.save();ctx.globalAlpha*=Math.min(1,pt*3);const topping=entremetTopping(berryTop?'berry':'cream',(j+k)%3===0),aSize=sz*(.45+.55*v);ctx.drawImage(topping,cx-aSize/2,cy-aSize*.625-(1-v)*20,aSize,aSize);ctx.restore();
        }
        if(topTier){let z=phase(tops,.66,1),v=smooth(z);if(z>0){ctx.save();ctx.globalAlpha*=Math.min(1,z*3);let sz=w*.46;ctx.drawImage(entremetTopping('cream',true),-sz/2,-h-sz*.70-(1-v)*24,sz,sz);let bsz=w*.35;ctx.drawImage(entremetTopping('berry',false),-bsz/2,-h-sz*.7-bsz*.52-(1-v)*24,bsz,bsz);ctx.restore();}}
      }
      ctx.restore();
    }
    base+=h;
  }
  ctx.restore();
}
function drawRoyalEntremet(f,a,tx,ty,hitAt,lastAt){
  // Retain the last coordinates of a removed target for the visual only.
  const m=f.targets[0];if(m){tx=m.x;ty=m.y-m.w*.5;}
  const L=stCakeLayout(f,ty),w=L.width,sc=f.sc;
  const overhead=Math.max(0,ty-view.top-L.height*L.scale-45),drop=Math.min(70+w*.24,overhead);
  const baseY=ty-drop,progress=clamp(a/hitAt,0,1);
  const build=phase(progress,0,.43),ice=phase(progress,.43,.63),tops=phase(progress,.63,.80),fall=phase(progress,.85,1);
  if(a<hitAt){
    let y=baseY+drop*fall**2.2;
    glow(tx,y-L.height*L.scale*.43,w*.82,'#f4a5cb66',.65);
    if(progress<.85){ring(tx,baseY+4,w*.54,.55+Math.sin(progress*12)*.12,.18,'#ffe0c3');sugarDust(tx,baseY-L.height*L.scale*.44,w*.55,progress/.85,f.seed,26+L.tier*5);}
    if(fall>0){for(let j=1;j<=3;j++){let q=Math.max(0,fall-j*.11);ctx.save();ctx.globalAlpha*=.12*(4-j);drawEntremet(f,tx,baseY+drop*q**2.2,L,1,1,1);ctx.restore();}for(let j=0;j<7;j++){let x=tx+(j/6-.5)*w*.85;path(ctx,null,c=>{c.moveTo(x,y-L.height*L.scale*.75);c.lineTo(x,y-L.height*L.scale*.75-26*sc*fall)},'#ffe3e57d',Math.max(1,sc*.8));}}
    drawEntremet(f,tx,y,L,build,ice,tops);
    if(progress>=.43&&progress<.80)glazeArc(tx,baseY-L.height*L.scale*.63,w*.55,progress*TAU*1.5,sc,.46);
  }else if(a<=lastAt){
    const q=phase(a,hitAt,Math.max(hitAt+.001,lastAt)),compression=1-.32*ease(q)-.07*Math.sin(q*Math.PI);
    drawEntremet(f,tx,ty+Math.sin(q*Math.PI)*7*sc,L,1,1,1,compression);
    glow(tx,ty,w*.66,'#ffc1dd70',1-q*.6);
  }else if(a<lastAt+.68){let q=phase(a,lastAt,lastAt+.68);drawEntremet(f,tx,ty+q*12*sc,L,1,1,1,.68, q);}
  contactFX(f,tx,ty,hitAt,w*.62);if(lastAt!==hitAt)contactFX(f,tx,ty,lastAt,w*1.05);
}

function drawFX(f){let a=t-f.start,u=clamp(a/f.dur,0,1),fade=clamp((f.life-a)/Math.max(.12,f.life-f.dur),0,1),s=f.sc,xx=f.x,yy=f.y,dir=f.dir,r=rng(f.seed),center=f.targets?.[0],tx=center?center.x:xx+dir*Math.min(320,f.range||300),ty=center?center.y-center.w*.5:yy;
let [first,finish]=f.i===7||f.i===4||f.i===5?[.28,.92]:hitWindow(f.i,f.lines);let hitAt=f.dur*first,lastAt=f.dur*finish;ctx.save();ctx.globalAlpha=fade;
if(f.i===0){let typ=['whisk','mac','layer','cake'][f.step],sz=[165,132,185,220][f.step]*s,prep=phase(u,0,first*.42),release=phase(u,first*.42,first),tail=phase(u,first,Math.min(1,finish+.08));let ox=xx+dir*38,oy=yy-25;glow(ox,oy,sz*.63,'#f4adca55',1-prep*.5);if(u<first*.42){let rise=smooth(prep);drawArt(typ,ox-dir*(1-rise)*25*s,oy-40*s*rise,sz*(.35+.65*rise),dir*(-.75+rise*.55),.4+.6*rise);glazeArc(ox,oy,sz*.45,dir*prep*2,s,.7);sugarDust(ox,oy,sz*.65,prep,f.seed,22+T*4)}else if(u<first){if(f.step===0){let ang=dir*(-1.2+release*2.6);drawArt('whisk',lerp(ox,tx,release),lerp(oy,ty,release),sz,ang);glazeArc(lerp(ox,tx,release),lerp(oy,ty,release),sz*.65,ang,s,.9);ribbon(xx,yy,dir,release,s*.85,.9)}else flightPastry(typ,ox,oy-40*s,tx,ty,release,sz,dir*(f.step===1?5:1.2),55*s)}else if(u<=finish+.08){let recoil=Math.sin(tail*Math.PI);drawArt(typ,tx+dir*18*s*recoil,ty-12*s*recoil,sz*(1-.18*tail),dir*tail*.6,(1-tail)*.8,1-.25*(1-tail));glazeArc(tx,ty,sz*(.35+tail*.2),dir*tail*3,s,1-tail)}contactFX(f,tx,ty,hitAt,sz*.8);if(finish>first+.05)contactFX(f,tx,ty,lastAt,sz*.95)}
else if(f.i===1){let n=Math.min(16,5+T*2),ds=f.targets.length?f.targets:[{x:xx+dir*f.range*.8,y:yy+30,w:40}],originX=xx+dir*40,originY=yy-10;for(let k=0;k<n;k++){let d=ds[k%ds.length],j=f.lines>1?k%f.lines:0,arrival=f.lines===1?first:lerp(first,finish,j/(f.lines-1)),release=Math.max(.045,arrival-.26-k%3*.018),form=release*.62,typ=['mac','tart','cream','cake'][k%4],sz=(78+(k%3)*18)*s,ang=k*2.399+u*5,px=originX+Math.cos(ang)*50*s,py=originY+Math.sin(ang)*42*s;if(u<release){let q=phase(u,0,form);drawArt(typ,px,py,sz*(.2+.8*ease(q)),ang*.25,q);if(k%3===0)glow(px,py,sz*.65,'#ffd0df50',q)}else if(u<=arrival){flightPastry(typ,px,py,d.x,d.y-d.w*.5,phase(u,release,arrival),sz,dir*(2+k%4),55*s+(k%4)*18)}if(k<Math.max(3,ds.length)&&u>=arrival)contactFX(f,d.x,d.y-d.w*.5,f.dur*arrival,sz*.66)}glazeArc(originX,originY,65*s,u*TAU,s,(1-u)*.9)}
else if(f.i===2){drawRoyalEntremet(f,a,tx,ty,hitAt,lastAt)}
else if(f.i===3){let x=xx+dir*130,y=yy-30*s,build=phase(u,0,first*.8),spin=phase(u,first*.8,finish),sz=265*s;glow(x,y,sz*.7,'#efb4d066',.9);if(u<first*.8){drawArt('stand',x,y+sz*.14*(1-build),sz*(.3+.7*ease(build)),.18*(1-build),build);for(let k=0;k<6+T;k++){let ang=k*TAU/(6+T)+build*2;drawArt(k%2?'tart':'mac',x+Math.cos(ang)*sz*.44*(1-build*.65),y+Math.sin(ang)*sz*.24-sizeSafe(s,20),65*s,ang,build)}}else if(u<finish){drawArt('stand',x,y,sz,Math.sin(spin*TAU*2)*.05,1);glazeArc(x,y+22,sz*.52,spin*TAU,s,.75)}let n=9+T*2,ds=f.targets;for(let k=0;k<n;k++){let j=f.lines>1?k%f.lines:0,arrival=f.lines===1?first:lerp(first,finish,j/(f.lines-1)),release=Math.max(.06,arrival-.22),q=phase(u,release,arrival),ang=k*2.399+u*5,px=x+Math.cos(ang)*sz*.30,py=y+Math.sin(ang)*sz*.12-(k%3)*sz*.13,d=ds[k%Math.max(1,ds.length)],ex=d?d.x:x+Math.cos(ang)*sz*.9,ey=d?d.y-d.w*.52:y+Math.sin(ang)*sz*.3;if(u>=release&&u<arrival)flightPastry(['mac','tart','cake'][k%3],px,py,ex,ey,q,(72+k%3*12)*s,ang,90*s);else if(u<release&&u>first*.4)drawArt(['mac','tart','cake'][k%3],px,py,64*s,ang*.15,.85);if(k<Math.max(4,ds.length)&&u>=arrival)contactFX(f,ex,ey,f.dur*arrival,60*s)}if(u>=finish){let q=phase(a,lastAt,lastAt+1.05);drawArt('stand',x,y+q*55*s,sz,dir*q*.22,1-q,1-q*.3);contactFX(f,x,yy+35,lastAt,sz*.9)}}
else if(f.i===4||f.i===5){let q=phase(u,0,.3),v=phase(u,.3,.78),z=phase(u,.78,1);glow(p.x,p.y-50,110*s,'#f4a7c66a',.8);for(let k=0;k<9+T;k++){let ang=k*TAU/(9+T)+v*TAU*1.25,rad=(35+80*ease(q))*(1-z*.78)*s;drawArt(f.i===4?(k%2?'whisk':'cream'):(k%2?'mac':'cream'),p.x+Math.cos(ang)*rad,p.y-55+Math.sin(ang)*rad*.36,48*s*(1-z*.4),ang,q*(1-z*.7))}if(f.i===5)drawArt('crown',p.x,p.y-95-60*s*(1-v),115*s*(.4+.6*v),0,q);glazeArc(p.x,p.y-30,78*s,u*TAU,s,.8);sugarDust(p.x,p.y-50,95*s,u,f.seed,44)}
else if(f.i===6){let x=f.sceneX,y=f.floor-100,sz=Math.min(1120,(290+f.spend*15)*s),build=phase(u,0,first*.85),desc=phase(u,first*.85,finish),n=3+Math.min(3,T);glow(x,y,sz*.83,'#fbd0e265',.8);if(u<first*.85){for(let k=0;k<n;k++){let q=phase(build,k*.075,.78+k*.035);drawArt('layer',x+(k%2?1:-1)*sz*.55*(1-ease(q)),y-sz*.27-k*sz*.095,sz*(.82-k*.09),.25*(1-q),q)}for(let k=0;k<12+T;k++){let ang=k*TAU/(12+T)+build*6;drawArt(k%2?'tart':'mac',x+Math.cos(ang)*sz*.56,y-sz*.38+Math.sin(ang)*sz*.14,95*s,ang,build)}}else if(u<finish){let q=desc**1.75;drawArt('cake',x,lerp(y-sz*.43,y+20,q),sz,0,1,1-.26*Math.pow(q,8));for(let j=0;j<4;j++)glazeArc(x,y-sz*.09,sz*(.35+j*.11),u*6+j*.75,s,.65)}else if(a<lastAt+.85){let q=phase(a,lastAt,lastAt+.85);drawArt('cake',x,y+20+q*30,sz,0,1-q,.7-q*.25)}let count=9+T;for(let j=0;j<count;j++){let arrive=f.lines===1?first:lerp(first,finish,(j%f.lines)/(f.lines-1)),start=Math.max(0,arrive-.25),v=phase(u,start,arrive),px=f.sceneLeft+(j+.5)*f.sceneWidth/count,typ=['cake','tart','mac'][j%3];if(u>=start&&u<arrive)flightPastry(typ,px+(j%2?1:-1)*45*s,view.top-75-(j%3)*65,px,f.floor-52,v,(100+j%3*16)*s,Math.sin(j)*1.7,20*s);if(u>=arrive&&j%2===0)contactFX(f,px,f.floor-50,f.dur*arrive,90*s)}contactFX(f,x,f.floor-60,lastAt,Math.min(f.sceneWidth*.68,sz*.95));for(let j=0;j<3;j++){let q=phase(a,lastAt+j*.065,lastAt+1.55+j*.065);if(a>=lastAt+j*.065&&q<1)ring(x,f.floor-10,sz*(.3+q*1.2),1-q,.16+j*.035)}}
else if(f.i===7){drawSlide(f)}ctx.restore()}
function sizeSafe(s,n){return s*n}

export function pengyBurst(state,x,y,sc,type,seed){particles=state.particles;burst(x,y,sc,type,seed);particles=null}
export function pengyBackground(c,g,state,v){
  const ult=state.effects.filter(f=>f.i===6).at(-1);if(!ult||!ultimateBackdrop.complete||!ultimateBackdrop.naturalWidth)return;
  W=v.width;H=v.height;const a=g.time-ult.start;const inset=ultimateInset();c.save();c.globalAlpha=clamp(Math.min(1,a/.40,(ult.life-a)/1.25),0,1)*.92;c.drawImage(inset,v.left+(W-inset.width)/2,v.top+(H-inset.height)/2);c.restore();
}
export function paintPengy(c,g,state,behind){
  ctx=c;t=g.time;p=g.player;particles=state.particles;view=state.viewport;W=view.width;H=view.height;T=tierOf(g.s.level);
  c.save();try{
  for(const f of state.effects){if((f.i===7||f.i===6)!==behind)continue;T=f.tier;drawFX(f)}
  T=tierOf(g.s.level);
  if(!behind){
    for(const m of g.enemies)if(m.hp>0&&state.marked(m)){const h=m.w*1.03;ring(m.x,m.y-5,m.w*.62,.9,.19);for(let j=0;j<5;j++){let a=t*1.6+j*TAU/5;ellipse(c,m.x+Math.cos(a)*m.w*.44,m.y-h*.48+Math.sin(a)*h*.4,3,3,'#ffc0da')}}
    if(state.buffA||state.buffS){ring(p.x,p.y,65,.7);glow(p.x,p.y-45,90,'#f1a6c64b');if(state.buffS)drawArt('crown',p.x,p.y-107,68,0,.8)}
    drawParticles();
    if(state.recipe){c.save();c.translate(p.x,p.y-157);for(let j=0;j<5;j++){ellipse(c,(j-2)*13,0,5,5,j<state.recipe?'#ffb5d1':'#655062');ellipse(c,(j-2)*13-1,-1,2,2,j<state.recipe?'#fff4e5':'#827181')}c.restore()}
  }
  }finally{c.restore();ctx=null;particles=null;p=null;view=null}
}
// The same cached artwork is available for production ability icons.
export const pengyMaterial=(type,tier=6)=>art(type,tier);

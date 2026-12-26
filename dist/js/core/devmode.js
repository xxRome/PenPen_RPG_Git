// v49.10 DEV MODE (xxRome via the Show international map airport
// backgrounds chat): a playtest measuring overlay. Toggle with the
// backslash key or the pause-menu button. Overlay-only — it never
// changes gameplay, is OFF on every page load (the flag is not
// persisted), and only the user-added guides persist (per map, in
// localStorage). Drawn by the Renderer at the end of frame(); the
// DOM panel and mouse handling live here.
const GUIDE_KEY='penpen.dev.guides.v1'
export const devMode={on:false,grid:true,lines:true,mouse:null,drag:null,ruler:null,selected:null,arm:null,view:null,g:null}
// app.js's pause template reads the state through this global: the
// save tests eval app.js with its imports stripped, so a direct
// binding reference there would throw in their harness.
globalThis.__devMode=devMode

export function toggleDevMode(){
  devMode.on=!devMode.on
  if(!devMode.on){devMode.drag=null;devMode.arm=null}
  refreshDevPanel()
  refreshEditorPanel()
  return devMode.on
}

// ---- guides (pure, storage injected for tests) ----
export function loadGuides(storage,mapId){
  try{const all=JSON.parse(storage.getItem(GUIDE_KEY)||'{}');const list=all[mapId];return Array.isArray(list)?list.filter(g=>(g.a==='x'||g.a==='y')&&Number.isFinite(g.p)):[]}catch{return[]}
}
export function saveGuides(storage,mapId,guides){
  try{const all=JSON.parse(storage.getItem(GUIDE_KEY)||'{}');if(guides.length)all[mapId]=guides;else delete all[mapId];storage.setItem(GUIDE_KEY,JSON.stringify(all))}catch{}
}
function store(){try{return window.localStorage}catch{return null}}
export function guidesFor(mapId){const s=store();return s?loadGuides(s,mapId):[]}
function persistGuides(mapId,guides){const s=store();if(s)saveGuides(s,mapId,guides)}

// ---- reference lines (pure) ----
// Horizontal reference lines for a zone, in world y (ground = 0).
// Type C airports: floor line row 676, ceiling edge row 214 of the
// 800-tall panorama (1:1 vertical). Type D (plane25d): floor line
// row 1274, front edge row 1450 of the 1500-tall panorama.
export function refLines(zone){
  if(!zone)return[{y:0,label:'floor · y=0'}]
  if(zone.plane25d)return[{y:0,label:'floor row 1274 · y=0'},{y:176,label:'front edge row 1450 · y=176'}]
  if(zone.floorTop)return[{y:0,label:'floor row 676 · y=0'},{y:-462,label:'ceiling row 214 · y=-462'}]
  return[{y:0,label:'floor · y=0'}]
}

// ---- click inspector (pure) ----
export function devTargets(zone){
  if(!zone)return[]
  const out=[]
  for(const n of zone.nodes||[])out.push({kind:'npc',id:n.shop||n.service||n.kind||'node',x:n.x,y:n.y||0})
  for(const e of zone.exits||[])out.push({kind:'portal',id:e.name||String(e.dest??''),x:e.x,y:e.y||0})
  const props=zone.t3Props||zone.airportProps
  if(props){
    for(const s of props.signs||[])out.push({kind:'sign',id:s.art,x:s.x,y:0})
    for(const p of props.partitions||[])out.push({kind:'partition',id:p.art,x:p.x,y:0,dy:p.dy||0})
    if(props.gate)out.push({kind:'gate',id:props.gateName||'gate',x:props.gate.x,y:0})
    if(props.station)out.push({kind:'station',id:'station',x:props.station.x,y:0})
  }
  return out
}
export function pickTarget(targets,wx,wy){
  let best=null,bestScore=1e9
  for(const t of targets){
    const dx=Math.abs(wx-t.x),dy=Math.abs(wy-t.y)
    if(dx>60||dy>140)continue
    const score=dx+dy*.5
    if(score<bestScore){bestScore=score;best=t}
  }
  return best
}
export function formatReadout(t){
  if(!t)return''
  // v49.15: partitions report their dy (draw offset) when they have
  // one, so the copyable readout is truthful for the glass doors.
  return t.kind+' '+t.id+' x='+Math.round(t.x)+(t.dy?' dy='+Math.round(t.dy):'')+(t.y?' y='+Math.round(t.y):'')
}

// ---- coordinates ----
// The Renderer stashes view.devCamX / view.devFloor each frame.
// Screen (css px) -> world: wx = sx + camX, wy = sy - floor.
export function toWorld(view,sx,sy){return{x:sx+(view?.devCamX||0),y:sy-(view?.devFloor||0)}}

import {editor,editorMouse,drawEditorOverlay,refreshEditorPanel,setEditorMode,makeDraggable} from './editor.js'

// ---- overlay drawing (called from Renderer.frame) ----
// v49.13 visibility (xxRome via the Dev Mode chat): every canvas
// label gets a contrasting halo (dark strokeText under the fill),
// and every line is dual-tone — a light halo stroke under a darker,
// more opaque core — so grid/lines/numbers read on bright Type C
// airports and dark Type D maps alike.
export function devLabel(c,text,x,y,fill){
  c.save()
  c.lineWidth=4;c.lineJoin='round';c.strokeStyle='rgba(8,12,20,.92)'
  c.strokeText(text,x,y)
  c.fillStyle=fill;c.fillText(text,x,y)
  c.restore()
}
function dualLine(c,x0,y0,x1,y1,core,dash){
  c.save()
  if(dash)c.setLineDash(dash)
  c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=3
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
  c.strokeStyle=core;c.lineWidth=1.4
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
  c.restore()
}
export function drawDevOverlay(view,g,floor){
  devMode.view=view;devMode.g=g
  editor.g=g;editor.zone=g.zone
  view.devCamX=view.x;view.devFloor=floor
  if(!devMode.on)return
  const {c,w,h}=view,camX=view.x
  const zone=g.zone,mapId=g.s.stage
  c.save()
  c.setTransform(view.scale,0,0,view.scale,0,0)
  const x0=Math.floor(camX/100)*100,x1=camX+w+100
  if(devMode.grid){
    c.font='10px Nunito,sans-serif';c.textAlign='left'
    for(let gx=x0;gx<x1;gx+=100){
      const sx=gx-camX
      dualLine(c,sx,0,sx,h,gx%500===0?'rgba(10,25,45,.8)':'rgba(10,25,45,.5)')
      devLabel(c,String(gx),sx+3,12,'#ffffff')
    }
  }
  if(devMode.lines)for(const line of refLines(zone)){
    const sy=floor+line.y
    if(sy<-20||sy>h+20)continue
    dualLine(c,0,sy,w,sy,'rgba(60,35,0,.85)',[8,6])
    c.font='10px Nunito,sans-serif';devLabel(c,line.label,6,sy-4,'#ffd76a')
  }
  for(const gd of guidesFor(mapId)){
    if(gd.a==='x'){
      const sx=gd.p-camX;if(sx<-20||sx>w+20)continue
      dualLine(c,sx,0,sx,h,'rgba(70,0,50,.85)')
      c.font='10px Nunito,sans-serif';devLabel(c,'guide x='+gd.p,sx+3,24,'#ff8ae2')
    }else{
      const sy=floor+gd.p;if(sy<-20||sy>h+20)continue
      dualLine(c,0,sy,w,sy,'rgba(70,0,50,.85)')
      c.font='10px Nunito,sans-serif';devLabel(c,'guide y='+gd.p,6,sy-4,'#ff8ae2')
    }
  }
  const ruler=devMode.drag||devMode.ruler
  if(ruler){
    const ax=ruler.x0-camX,ay=floor+ruler.y0,bx=ruler.x1-camX,by=floor+ruler.y1
    dualLine(c,ax,ay,bx,by,'rgba(0,50,15,.9)')
    c.font='11px Nunito,sans-serif'
    const dx=Math.round(ruler.x1-ruler.x0),dy=Math.round(ruler.y1-ruler.y0),dist=Math.round(Math.hypot(dx,dy))
    devLabel(c,'X\u2013X '+dx+' \u00b7 Y\u2013Y '+dy+' \u00b7 diagonal '+dist+'px',Math.min(ax,bx),Math.min(ay,by)-6,'#a6ffb4')
  }
  if(devMode.selected){
    const t=devMode.selected,sx=t.x-camX,sy=floor+t.y
    c.strokeStyle='rgba(255,235,120,.95)';c.lineWidth=1.5
    c.strokeRect(sx-26,sy-120,52,124);c.lineWidth=1
  }
  if(devMode.mouse){
    const sx=devMode.mouse.x-camX,sy=floor+devMode.mouse.y
    dualLine(c,sx,0,sx,h,'rgba(15,23,42,.45)')
    dualLine(c,0,sy,w,sy,'rgba(15,23,42,.45)')
  }
  c.restore()
  drawEditorOverlay(view,g,floor)
  refreshDevPanel()
  if(editor.mode==='edit')refreshEditorPanel()
}

// ---- mouse + panel (browser only) ----
let panel=null,els=null,elsMode=null,attached=false
export function attachDevMode(canvas){
  if(attached||!canvas)return
  attached=true
  const pos=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*(canvas.clientWidth? (devMode.view?.w||r.width)/r.width:1),y:e.clientY-r.top}}
  canvas.addEventListener('mousemove',e=>{
    if(!devMode.on||!devMode.view)return
    const s=pos(e),wxy=toWorld(devMode.view,s.x,s.y)
    devMode.mouse=wxy
    if(devMode.drag)devMode.drag={...devMode.drag,x1:wxy.x,y1:wxy.y}
    refreshDevPanel()
  })
  canvas.addEventListener('mousedown',e=>{
    if(!devMode.on||!devMode.view)return
    const s=pos(e),wxy=toWorld(devMode.view,s.x,s.y)
    if(editor.mode==='edit'&&devMode.g){editorMouse('down',wxy.x,wxy.y,{g:devMode.g,guides:guidesFor(devMode.g.s.stage)});return}
    devMode.drag={x0:wxy.x,y0:wxy.y,x1:wxy.x,y1:wxy.y}
  })
  canvas.addEventListener('mousemove',e=>{
    if(!devMode.on||!devMode.view||editor.mode!=='edit'||!devMode.g)return
    const s=pos(e),wxy=toWorld(devMode.view,s.x,s.y)
    if(editor.drag)editorMouse('move',wxy.x,wxy.y,{g:devMode.g,guides:guidesFor(devMode.g.s.stage)})
  })
  canvas.addEventListener('mouseup',e=>{
    if(!devMode.on||!devMode.view||!devMode.g)return
    const s=pos(e),wxy=toWorld(devMode.view,s.x,s.y)
    if(editor.mode==='edit'){editorMouse('up',wxy.x,wxy.y,{g:devMode.g,guides:guidesFor(devMode.g.s.stage)});return}
    const d=devMode.drag
    devMode.drag=null
    const mapId=devMode.g.s.stage
    if(devMode.arm){
      const guides=guidesFor(mapId)
      guides.push(devMode.arm==='x'?{a:'x',p:Math.round(wxy.x)}:{a:'y',p:Math.round(wxy.y)})
      persistGuides(mapId,guides);devMode.arm=null;refreshDevPanel();return
    }
    if(d&&Math.hypot(wxy.x-d.x0,wxy.y-d.y0)>4){devMode.ruler={...d,x1:wxy.x,y1:wxy.y};refreshDevPanel();return}
    devMode.selected=pickTarget(devTargets(devMode.g.zone),wxy.x,wxy.y)
    refreshDevPanel()
  })
  canvas.addEventListener('mouseleave',()=>{devMode.mouse=null;devMode.drag=null;refreshDevPanel()})
}
function el(tag,css,text){
  const n=document.createElement(tag)
  if(css)n.style.cssText=css
  if(text!=null)n.textContent=text
  return n
}
function buildPanel(){
  panel=el('div','position:fixed;left:10px;bottom:10px;z-index:9999;width:248px;padding:9px 11px;border-radius:12px;background:rgba(12,18,30,.88);border:1px solid rgba(120,200,255,.45);color:#dceeff;font:12px Fredoka,sans-serif;backdrop-filter:blur(6px);text-shadow:0 1px 2px rgba(0,0,0,.85)')
  panel.id='devPanel'
  const title=el('div','font-weight:700;color:#8fd8ff;margin-bottom:4px','DEV MODE')
  const modeRow=el('div','display:flex;gap:5px;margin-bottom:5px')
  const mBtn=el('button','flex:1;padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer','Measure')
  const eBtn=el('button','flex:1;padding:3px 6px;border-radius:7px;border:1px solid rgba(255,140,225,.5);background:rgba(90,35,80,.6);color:#ffd7f4;cursor:pointer','Edit')
  mBtn.onclick=()=>{setEditorMode('measure');refreshDevPanel()}
  eBtn.onclick=()=>{setEditorMode('edit');refreshDevPanel()}
  modeRow.append(mBtn,eBtn)
  elsMode={mBtn,eBtn}
  const mapLine=el('div','opacity:.9'),mouseLine=el('div','opacity:.9'),rulerLine=el('div','opacity:.9')
  const selLine=el('div','margin-top:4px;color:#ffe97a;word-break:break-word')
  const row1=el('div','display:flex;gap:5px;margin-top:6px;flex-wrap:wrap')
  const copyBtn=el('button','flex:1;padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer','Copy readout')
  copyBtn.onclick=async()=>{const t=devMode.selected?formatReadout(devMode.selected):(mapLine.textContent+' · '+(devMode.mouse?('x='+Math.round(devMode.mouse.x)+' y='+Math.round(devMode.mouse.y)):''));try{await navigator.clipboard.writeText(t);copyBtn.textContent='Copied!';setTimeout(()=>copyBtn.textContent='Copy readout',900)}catch{}}
  const gridBtn=el('button','','Grid')
  const lineBtn=el('button','','Lines')
  for(const b of[gridBtn,lineBtn])b.style.cssText='padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer'
  gridBtn.onclick=()=>{devMode.grid=!devMode.grid;refreshDevPanel()}
  lineBtn.onclick=()=>{devMode.lines=!devMode.lines;refreshDevPanel()}
  row1.append(copyBtn,gridBtn,lineBtn)
  const row2=el('div','display:flex;gap:5px;margin-top:5px;flex-wrap:wrap')
  const armX=el('button','','+V guide (click)'),armY=el('button','','+H guide (click)')
  for(const b of[armX,armY])b.style.cssText='padding:3px 6px;border-radius:7px;border:1px solid rgba(255,90,200,.5);background:rgba(90,35,80,.6);color:#ffd7f4;cursor:pointer'
  armX.onclick=()=>{devMode.arm=devMode.arm==='x'?null:'x';refreshDevPanel()}
  armY.onclick=()=>{devMode.arm=devMode.arm==='y'?null:'y';refreshDevPanel()}
  row2.append(armX,armY)
  const row3=el('div','display:flex;gap:5px;margin-top:5px;align-items:center')
  const inX=el('input','width:64px;padding:3px 5px;border-radius:6px;border:1px solid rgba(120,200,255,.4);background:rgba(0,0,0,.35);color:#dceeff');inX.type='number';inX.placeholder='x'
  const inY=el('input','width:64px;padding:3px 5px;border-radius:6px;border:1px solid rgba(120,200,255,.4);background:rgba(0,0,0,.35);color:#dceeff');inY.type='number';inY.placeholder='y'
  const addBtn=el('button','padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer','Add')
  addBtn.onclick=()=>{
    if(!devMode.g)return
    const guides=guidesFor(devMode.g.s.stage)
    if(inX.value!=='')guides.push({a:'x',p:Math.round(Number(inX.value))})
    if(inY.value!=='')guides.push({a:'y',p:Math.round(Number(inY.value))})
    persistGuides(devMode.g.s.stage,guides);inX.value='';inY.value='';refreshDevPanel()
  }
  row3.append(inX,inY,addBtn)
  const row4=el('div','display:flex;gap:5px;margin-top:5px;align-items:center')
  const guideCount=el('span','opacity:.85')
  const undoBtn=el('button','padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer','Remove last')
  const clearBtn=el('button','padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer','Clear all')
  undoBtn.onclick=()=>{if(!devMode.g)return;const guides=guidesFor(devMode.g.s.stage);guides.pop();persistGuides(devMode.g.s.stage,guides);refreshDevPanel()}
  clearBtn.onclick=()=>{if(!devMode.g)return;persistGuides(devMode.g.s.stage,[]);refreshDevPanel()}
  row4.append(guideCount,undoBtn,clearBtn)
  const hint=el('div','margin-top:5px;opacity:.6','\\ toggles · drag = ruler · click = inspect')
  panel.append(title,modeRow,mapLine,mouseLine,rulerLine,selLine,row1,row2,row3,row4,hint)
  document.body.append(panel)
  makeDraggable(panel,title,'dev')
  els={mapLine,mouseLine,rulerLine,selLine,guideCount,gridBtn,lineBtn,armX,armY}
}
export function refreshDevPanel(){
  if(typeof document==='undefined')return
  if(!devMode.on){if(panel)panel.style.display='none';return}
  if(!panel)buildPanel()
  panel.style.display='block'
  if(!els||!devMode.g)return
  const g=devMode.g
  els.mapLine.textContent='Map '+(g.zone?.name||'')+' · id '+g.s.stage
  els.mouseLine.textContent=devMode.mouse?('Mouse x='+Math.round(devMode.mouse.x)+' · y='+Math.round(devMode.mouse.y)):'Mouse —'
  const r=devMode.drag||devMode.ruler
  els.rulerLine.textContent=r?('Ruler X–X '+Math.round(r.x1-r.x0)+' · Y–Y '+Math.round(r.y1-r.y0)+' · diagonal '+Math.round(Math.hypot(r.x1-r.x0,r.y1-r.y0))+'px'):''
  els.selLine.textContent=devMode.selected?formatReadout(devMode.selected):(devMode.arm?('Click the map to place a '+(devMode.arm==='x'?'vertical':'horizontal')+' guide'):'')
  els.guideCount.textContent='Guides: '+guidesFor(g.s.stage).length
  if(elsMode){elsMode.mBtn.style.outline=editor.mode==='measure'?'2px solid #64c8ff':'';elsMode.eBtn.style.outline=editor.mode==='edit'?'2px solid #ff5ac8':''}
  els.gridBtn.textContent='Grid '+(devMode.grid?'on':'off')
  els.lineBtn.textContent='Lines '+(devMode.lines?'on':'off')
  els.armX.style.outline=devMode.arm==='x'?'2px solid #ff5ac8':''
  els.armY.style.outline=devMode.arm==='y'?'2px solid #ff5ac8':''
}

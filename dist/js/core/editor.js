// v49.11 MAP EDITOR (xxRome via the Show international map airport
// backgrounds chat): extends dev mode (dist/js/core/devmode.js) with
// an Edit mode. Drag placed things (NPCs, portals, signs, glassdoor
// partitions, gates, stations), place palette props, remove items,
// and tune mob counts / spawn points / respawn timing — all against
// the game's real data model (the live zone objects themselves).
//
// Edits are recorded as OPS and auto-saved to localStorage
// (penpen.editor.v1). Three ways out:
//  1. LOCAL OVERRIDE — ops re-apply at boot in this browser only
//     (applyBootOverrides), so the game previews the edited data.
//  2. ZIP DOWNLOAD — the touched source files, patched at anchored
//     positions, laid out at their repo paths + the ops JSON, for
//     extract-over-clone / git diff / self-push. Stamped with the
//     GAME_VERSION the edits were made against.
//  3. EXPORT BLOCK — a copy-paste text block for Muse to apply.
// Editor mode is never on by default and changes no gameplay code
// paths; with no ops stored, every hook below is a no-op.
export const EDITOR_KEY='penpen.editor.v1'
export const editor={mode:'measure',selected:null,drag:null,armPlace:null,spawnMode:null,snap:true,ops:[],base:'',zone:null,g:null}

// ---------- ops storage ----------
export function loadEditorOps(storage){
  try{const raw=JSON.parse(storage.getItem(EDITOR_KEY)||'null');if(raw&&Array.isArray(raw.ops))return{base:raw.base||'',ops:raw.ops}}catch{}
  return{base:'',ops:[]}
}
export function saveEditorOps(storage,data){try{storage.setItem(EDITOR_KEY,JSON.stringify(data))}catch{}}
function store(){try{return window.localStorage}catch{return null}}
export function initEditor(base){
  const s=store();if(!s)return
  const data=loadEditorOps(s);editor.ops=data.ops;editor.base=base
}
export function persistOps(){const s=store();if(s)saveEditorOps(s,{base:editor.base,ops:editor.ops})}
export function recordOp(op){
  if(op.t==='move'){const i=editor.ops.findIndex(o=>o.t==='move'&&o.map===op.map&&o.kind===op.kind&&o.id===op.id&&o.occ===op.occ);if(i>=0){op.fromX=editor.ops[i].fromX;op.fromY=editor.ops[i].fromY;editor.ops[i]=op}else editor.ops.push(op)}
  else if(op.t==='mobmax'){const i=editor.ops.findIndex(o=>o.t==='mobmax'&&o.map===op.map);if(i>=0){op.from=editor.ops[i].from;editor.ops[i]=op}else editor.ops.push(op)}
  else if(op.t==='timermult'){const i=editor.ops.findIndex(o=>o.t==='timermult');if(i>=0){op.from=editor.ops[i].from;editor.ops[i]=op}else editor.ops.push(op)}
  else editor.ops.push(op)
  persistOps()
}
export function opsForMap(map){return editor.ops.filter(o=>o.map===map||o.t==='timermult')}

// ---------- editable items ----------
// Every placed thing on a zone, with a live object reference (drag
// mutates it directly) and a stable ref for ops.
export function editorTargets(zone,map){
  if(!zone)return[]
  const out=[],seen={}
  const push=(kind,id,obj)=>{const key=kind+':'+id,occ=seen[key]||0;seen[key]=occ+1;out.push({ref:{map,kind,id,occ},kind,id,x:obj.x,y:obj.y||0,obj})}
  for(const n of zone.nodes||[])push('npc',n.shop||n.service||n.kind||'node',n)
  for(const e of zone.exits||[])push('portal',e.name||String(e.dest??''),e)
  const props=zone.t3Props||zone.airportProps
  if(props){
    for(const s of props.signs||[])push('sign',s.art,s)
    // v49.15: a partition's vertical value is its dy (draw offset),
    // never obj.y — T3's doors carry dy 20/10 and must drag from there.
    for(const p of props.partitions||[]){push('partition',p.art,p);out[out.length-1].y=p.dy||0}
    if(props.gate)push('gate',props.gateName||'gate',props.gate)
    if(props.station)push('station','station',props.station)
  }
  return out
}
// A target's current vertical value: dy for partitions, y otherwise.
export function vertOf(t){return t.kind==='partition'?(t.obj.dy||0):(t.obj.y||0)}
export function resolveRef(zone,map,ref){
  return editorTargets(zone,map).find(t=>t.kind===ref.kind&&t.id===ref.id&&t.ref.occ===ref.occ)||null
}
// Apply ops to a zone object (boot override + tests). Moves set x/y,
// removes splice the object out, props append to zone.__edProps.
export function applyOpsToZone(zone,map,ops){
  for(const op of ops){
    if(op.map!==map)continue
    if(op.t==='move'){const t=resolveRef(zone,map,op);if(t){t.obj.x=op.x;if(op.kind==='npc'||op.kind==='portal')t.obj.y=op.y;else if(op.kind==='partition')t.obj.dy=op.y}}
    else if(op.t==='remove'){
      const t=resolveRef(zone,map,op);if(!t)continue
      for(const arr of[zone.nodes,zone.exits]){if(!arr)continue;const i=arr.indexOf(t.obj);if(i>=0)arr.splice(i,1)}
      const props=zone.t3Props||zone.airportProps
      if(props){for(const k of['signs','partitions']){const arr=props[k];if(!arr)continue;const i=arr.indexOf(t.obj);if(i>=0)arr.splice(i,1)}if(props.gate===t.obj)delete props.gate;if(props.station===t.obj)delete props.station}
    }
    else if(op.t==='prop'){(zone.__edProps??=[]).push({art:op.art,x:op.x,y:op.y,h:op.h})}
  }
  return zone
}
// Spawn-point ops merge lives in mob-spawns.js (mergeSpawnOps) —
// data.js layout() applies it via the global registry; no import
// cycle that way.
// Boot: apply the stored override in this browser only.
export function applyBootOverrides(stages){
  const s=store();if(!s)return
  const {ops}=loadEditorOps(s);if(!ops.length)return
  const byMap=new Map()
  for(const op of ops){if(op.map!=null){if(!byMap.has(op.map))byMap.set(op.map,[]);byMap.get(op.map).push(op)}}
  for(const[map,list]of byMap){const z=stages[map];if(z)applyOpsToZone(z,map,list)}
  const mobmax={},spawnOps={}
  for(const op of ops){
    if(op.t==='mobmax')mobmax[op.map]=op.to
    if(op.t==='spawnadd'||op.t==='spawndel'){(spawnOps[op.map]??=[]).push(op)}
    if(op.t==='timermult')globalThis.__editorTimerMult=op.to
  }
  if(Object.keys(mobmax).length)globalThis.__editorMobMax=mobmax
  if(Object.keys(spawnOps).length)globalThis.__editorSpawnOps=spawnOps
}

// ---------- source patching (zip export) ----------
const FILE_FOR_MAP=map=>map===102?'dist/js/world/t3.js':(map===1000||map===2000||map===3000)?'dist/js/world/airports.js':null
export function replaceOnce(text,find,replace,occurrence=0){
  let i=-1,from=0
  for(let n=0;n<=occurrence;n++){i=text.indexOf(find,from);if(i<0)return null;from=i+find.length}
  return text.slice(0,i)+replace+text.slice(i+find.length)
}
// Build the patched content for one file from the ops that touch it.
// Returns {text, applied:[labels], skipped:[labels]} — anything not
// safely anchorable is skipped (it still travels in the ops JSON).
export function patchSourceFile(file,text,ops){
  const applied=[],skipped=[]
  let out=text
  const label=o=>o.t+' '+o.kind+' '+o.id+' (map '+o.map+')'
  for(const op of ops){
    if(op.t==='timermult'){if(file==='dist/js/world/mob-spawns.js'){const next=replaceOnce(out,/SPAWN_TIMER_MULTIPLIER=[0-9.]+/.exec(out)?.[0]||'', 'SPAWN_TIMER_MULTIPLIER='+op.to);if(next){out=next;applied.push('timermult -> '+op.to)}else skipped.push('timermult')}continue}
    if(op.t==='mobmax'){if(file==='dist/js/world/mob-spawns.js'){const re=new RegExp('(^\\s*'+op.map+':)'+op.from+',','m');if(re.test(out)){out=out.replace(re,'$1'+op.to+',');applied.push('mobmax map '+op.map+' -> '+op.to)}else skipped.push('mobmax map '+op.map)}continue}
    if(FILE_FOR_MAP(op.map)!==file){if(op.t==='move'||op.t==='remove')skipped.push(label(op)+' — no source home wired for this map');continue}
    // Scope the search to the op's own block: airports.js holds one
    // cfg per airport (code:'PEN' / 'HND' / 'ICN' in file order), and
    // anchors like {shop:'dfs',x:...} repeat across blocks.
    let scope=null
    if(file==='dist/js/world/airports.js'){
      const code={1000:'PEN',2000:'HND',3000:'ICN'}[op.map]
      const start=out.indexOf("code:'"+code+"',name:")
      if(start<0){skipped.push(label(op)+' — block not found');continue}
      // Block ends at the next airport's cfg header or the array close
      // (code:'PEN' also appears in the routes table further down).
      let end=out.length
      for(const c2 of['PEN','HND','ICN']){const i=out.indexOf("code:'"+c2+"',name:",start+8);if(i>start&&i<end)end=i}
      const close=out.indexOf('\n]',start);if(close>start&&close<end)end=close
      scope=[start,end]
    }
    const inScope=(fn)=>{if(!scope)return fn(out);const[start,end]=scope;const r=fn(out.slice(start,end));return r==null?null:out.slice(0,start)+r+out.slice(end)}
    if(op.t==='move'){
      let find=null,replace=null
      if(op.kind==='npc')find="{shop:'"+op.id+"',x:"+op.fromX
      if(op.kind==='npc')replace="{shop:'"+op.id+"',x:"+op.x
      if(op.kind==='sign'){find='x:'+op.fromX+",art:'"+op.id+"'";replace='x:'+op.x+",art:'"+op.id+"'"}
      if(op.kind==='partition'){find='x:'+op.fromX+",art:'"+op.id+"'";replace='x:'+op.x+",art:'"+op.id+"'"}
      if(op.kind==='gate'){find='gate:{x:'+op.fromX;replace='gate:{x:'+op.x}
      if(op.kind==='station'){find="station:{x:"+op.fromX;replace='station:{x:'+op.x}
      if(op.kind==='portal'&&op.map===102){find='x:'+op.fromX+',y:0,step:-1';replace='x:'+op.x+',y:0,step:-1'}
      if(!find){skipped.push(label(op));continue}
      let next=inScope(slice=>replaceOnce(slice,find,replace,0))
      if(next){out=next;applied.push(label(op)+' x '+op.fromX+' -> '+op.x)}else{skipped.push(label(op)+' — anchor not found');continue}
      // v49.15: partition dy — replace the entry's dy value, or
      // insert one when the entry has none yet (PEN/HND/ICN doors).
      if(op.kind==='partition'&&op.y!==op.fromY){
        const patchedDy=inScope(slice=>{
          const anchor="art:'"+op.id+"'"
          let idx=slice.indexOf(anchor)
          for(let n=0;n<(op.occ||0)&&idx>=0;n++)idx=slice.indexOf(anchor,idx+1)
          if(idx<0)return null
          const start=slice.lastIndexOf('{',idx)
          let depth=0,end=-1
          for(let i=start;i<slice.length;i++){if(slice[i]==='{')depth++;else if(slice[i]==='}'){depth--;if(!depth){end=i;break}}}
          if(start<0||end<0)return null
          const entry=slice.slice(start,end)
          let newEntry
          if(entry.includes(',dy:'))newEntry=entry.replace(',dy:'+op.fromY,',dy:'+op.y)
          else if(entry.includes('dy:'))newEntry=entry.replace('dy:'+op.fromY,'dy:'+op.y)
          else newEntry=entry+',dy:'+op.y
          if(newEntry===entry)return null
          return slice.slice(0,start)+newEntry+slice.slice(end)
        })
        if(patchedDy){out=patchedDy;applied.push(label(op)+' dy '+op.fromY+' -> '+op.y)}else skipped.push(label(op)+' dy — anchor not found')
      }
    }else if(op.t==='remove'){
      // Remove the whole {...} entry containing the anchor (nodes /
      // signs / partitions in the two airport files only).
      let anchor=null
      if(op.kind==='npc')anchor="{shop:'"+op.id+"'"
      if(op.kind==='sign'||op.kind==='partition')anchor="art:'"+op.id+"'"
      if(!anchor){skipped.push(label(op));continue}
      const next=inScope(slice=>{
        let idx=slice.indexOf(anchor)
        for(let n=0;n<(op.occ||0)&&idx>=0;n++)idx=slice.indexOf(anchor,idx+1)
        if(idx<0)return null
        const start=slice.lastIndexOf('{',idx)
        let depth=0,end=-1
        for(let i=start;i<slice.length;i++){if(slice[i]==='{')depth++;else if(slice[i]==='}'){depth--;if(!depth){end=i+1;break}}}
        if(start<0||end<0)return null
        let tail=end;if(slice[tail]===',')tail++
        return slice.slice(0,start)+slice.slice(tail)
      })
      if(next){out=next;applied.push(label(op)+' removed')}else skipped.push(label(op)+' — anchor not found')
    }else skipped.push(label(op))
  }
  return{text:out,applied,skipped}
}

// ---------- zip (STORE, no compression) ----------
const CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})()
export function crc32(bytes){let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++)c=CRC_TABLE[(c^bytes[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
export function buildZip(files){
  const enc=new TextEncoder(),chunks=[],central=[]
  let offset=0
  for(const f of files){
    const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data)
    const head=new DataView(new ArrayBuffer(30))
    head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(8,0x0800,true)
    head.setUint32(14,crc,true);head.setUint32(18,data.length,true);head.setUint32(22,data.length,true);head.setUint16(26,name.length,true)
    chunks.push(new Uint8Array(head.buffer),name,data)
    const cen=new DataView(new ArrayBuffer(46))
    cen.setUint32(0,0x02014b50,true);cen.setUint16(4,20,true);cen.setUint16(6,20,true);cen.setUint16(10,0x0800,true)
    cen.setUint32(16,crc,true);cen.setUint32(20,data.length,true);cen.setUint32(24,data.length,true);cen.setUint16(28,name.length,true);cen.setUint32(42,offset,true)
    central.push(new Uint8Array(cen.buffer),name)
    offset+=30+name.length+data.length
  }
  const cenSize=central.reduce((a,c)=>a+c.length,0)
  const end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cenSize,true);end.setUint32(16,offset,true)
  const total=offset+cenSize+22,out=new Uint8Array(total)
  let p=0;for(const c of[...chunks,...central,new Uint8Array(end.buffer)]){out.set(c,p);p+=c.length}
  return out
}

// ---------- export block ----------
export function formatExportBlock(ops,base){
  const lines=['PENPEN EDITOR EXPORT — base '+base+' — '+ops.length+' op(s)','Apply these edits to the game data, test, and ship as one version.','']
  for(const o of ops)lines.push(JSON.stringify(o))
  return lines.join('\n')
}

// ---------- draggable panels (v49.14, Dev Mode chat amendment) ----
// Drag by the title bar only; positions persist per panel in
// localStorage (penpen.dev.panels.v1). Panels are DOM above the
// canvas, so panel drags never reach the canvas mouse handlers.
const PANEL_POS_KEY='penpen.dev.panels.v1'
export function loadPanelPos(storage,key){
  try{const all=JSON.parse(storage.getItem(PANEL_POS_KEY)||'{}');const p=all[key];return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null}catch{return null}
}
export function savePanelPos(storage,key,pos){
  try{const all=JSON.parse(storage.getItem(PANEL_POS_KEY)||'{}');all[key]=pos;storage.setItem(PANEL_POS_KEY,JSON.stringify(all))}catch{}
}
export function makeDraggable(panel,handle,posKey){
  handle.style.cursor='grab';handle.style.userSelect='none';handle.style.touchAction='none'
  const s=store(),saved=s?loadPanelPos(s,posKey):null
  if(saved){panel.style.left=saved.x+'px';panel.style.top=saved.y+'px';panel.style.bottom='auto'}
  handle.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,input,select,textarea'))return
    const r=panel.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top
    handle.style.cursor='grabbing'
    const move=ev=>{
      const w=panel.offsetWidth
      const x=Math.min(Math.max(ev.clientX-dx,-(w-60)),window.innerWidth-60)
      const y=Math.min(Math.max(ev.clientY-dy,0),window.innerHeight-28)
      panel.style.left=x+'px';panel.style.top=y+'px';panel.style.bottom='auto'
    }
    const up=()=>{
      handle.style.cursor='grab'
      window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)
      const st=store();if(st)savePanelPos(st,posKey,{x:parseInt(panel.style.left)||0,y:parseInt(panel.style.top)||0})
    }
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',up)
    e.preventDefault()
  })
}

// ---------- runtime wiring (injected from app.js; avoids cycles) ----------
let hooks={}
export function configureEditor(h){hooks=h}
export function setEditorMode(mode){editor.mode=mode;editor.drag=null;editor.armPlace=null;editor.spawnMode=null;refreshEditorPanel()}
function pushSpawnRegistry(op){
  const reg=globalThis.__editorSpawnOps??={}
  ;(reg[op.map]??=[]).push(op);globalThis.__editorSpawnOps=reg
}

// ---------- mouse (called by devmode when mode==='edit') ----------
// ctx: {g, guides:[{a,p}]} — returns true when the event is consumed.
export function editorMouse(phase,wx,wy,ctx){
  const g=ctx.g,zone=g.zone,map=g.s.stage
  editor.g=g;editor.zone=zone
  if(phase==='down'){
    if(editor.armPlace){
      const op={t:'prop',map,art:editor.armPlace,x:Math.round(wx),y:Math.round(wy),h:120}
      recordOp(op);(zone.__edProps??=[]).push({art:op.art,x:op.x,y:op.y,h:op.h})
      editor.armPlace=null;refreshEditorPanel();return true
    }
    if(editor.spawnMode==='add'){
      const op={t:'spawnadd',map,x:Math.round(wx),y:Math.round(wy)}
      recordOp(op);pushSpawnRegistry(op)
      if(Array.isArray(g.map?.spawns))g.map.spawns.push({x:op.x,y:op.y,left:op.x-60,right:op.x+60,elite:false,__ed:true})
      refreshEditorPanel();return true
    }
    if(editor.spawnMode==='del'){
      const spawns=g.map?.spawns||[]
      let best=null,bd=1e9
      for(const s of spawns){const d=Math.hypot(s.x-wx,(s.y||0)-wy);if(d<bd){bd=d;best=s}}
      if(best&&bd<=48){
        const op={t:'spawndel',map,x:best.x,y:best.y||0}
        recordOp(op);pushSpawnRegistry(op)
        const i=spawns.indexOf(best);if(i>=0)spawns.splice(i,1)
      }
      refreshEditorPanel();return true
    }
    const targets=editorTargets(zone,map)
    let best=null,bestScore=1e9
    for(const t of targets){const dx=Math.abs(wx-t.x),dy=Math.abs(wy-t.y);if(dx>60||dy>140)continue;const sc=dx+dy*.5;if(sc<bestScore){bestScore=sc;best=t}}
    if(best){
      editor.selected=best
      editor.drag={target:best,dx:wx-best.x,dy:wy-best.y,fromX:best.x,fromY:best.y,moved:false}
      refreshEditorPanel();return true
    }
    editor.selected=null;refreshEditorPanel();return true
  }
  if(phase==='move'&&editor.drag){
    const t=editor.drag.target
    let nx=wx-editor.drag.dx,ny=wy-editor.drag.dy
    if(editor.snap){
      for(const gd of ctx.guides||[]){
        if(gd.a==='x'&&Math.abs(nx-gd.p)<=8)nx=gd.p
        if(gd.a==='y'&&Math.abs(ny-gd.p)<=8)ny=gd.p
      }
      if(Math.abs(ny)<=8)ny=0
      const tier=zone.tierY||zone.tier||0
      if(tier&&Math.abs(ny+tier)<=8)ny=-tier
    }
    t.obj.x=Math.round(nx)
    if(t.kind==='npc'||t.kind==='portal')t.obj.y=Math.round(ny)
    else if(t.kind==='partition')t.obj.dy=Math.round(ny) // v49.15: glass doors move up/down via dy
    t.x=t.obj.x;t.y=vertOf(t)
    editor.drag.moved=true
    refreshEditorPanel();return true
  }
  if(phase==='up'&&editor.drag){
    const d=editor.drag;editor.drag=null
    if(d.moved)recordOp({t:'move',map,kind:d.target.kind,id:d.target.id,occ:d.target.ref.occ,x:d.target.obj.x,y:vertOf(d.target),fromX:d.fromX,fromY:d.fromY})
    refreshEditorPanel();return true
  }
  return false
}

// ---------- overlay (edit-mode extras, drawn by devmode) ----------
export function drawEditorOverlay(view,g,floor){
  if(editor.mode!=='edit')return
  const {c,w,h}=view,camX=view.x,zone=g.zone
  c.save();c.setTransform(view.scale,0,0,view.scale,0,0)
  for(const t of editorTargets(zone,g.s.stage)){
    const sx=t.x-camX,sy=floor+t.y
    if(sx<-40||sx>w+40)continue
    c.fillStyle=editor.selected===t?'#ffe97a':'rgba(120,220,255,.9)'
    c.beginPath();c.arc(sx,sy-130,4,0,7);c.fill()
    c.strokeStyle='rgba(10,20,35,.6)';c.stroke()
  }
  if(Array.isArray(g.map?.spawns))for(const s of g.map.spawns){
    const sx=s.x-camX,sy=floor+(s.y||0)
    if(sx<-20||sx>w+20)continue
    c.fillStyle=s.__ed?'rgba(120,255,140,.95)':'rgba(80,200,255,.55)'
    c.beginPath();c.arc(sx,sy-4,3.5,0,7);c.fill()
  }
  if(editor.selected){
    const t=editor.selected,sx=t.x-camX,sy=floor+t.y
    c.strokeStyle='rgba(255,233,122,.95)';c.setLineDash([5,4]);c.strokeRect(sx-30,sy-140,60,144);c.setLineDash([])
  }
  c.restore()
}

// ---------- panel ----------
let edPanel=null,edEls=null
function el(tag,css,text){const n=document.createElement(tag);if(css)n.style.cssText=css;if(text!=null)n.textContent=text;return n}
const BTN='padding:3px 6px;border-radius:7px;border:1px solid rgba(120,200,255,.5);background:rgba(40,70,110,.6);color:#dceeff;cursor:pointer'
function buildEditorPanel(){
  edPanel=el('div','position:fixed;left:10px;bottom:316px;z-index:9999;width:248px;max-height:52vh;overflow-y:auto;padding:9px 11px;border-radius:12px;background:rgba(24,14,30,.9);border:1px solid rgba(255,140,225,.5);color:#f3e2ff;font:12px Fredoka,sans-serif;backdrop-filter:blur(6px);text-shadow:0 1px 2px rgba(0,0,0,.85)')
  edPanel.id='edPanel'
  const title=el('div','font-weight:700;color:#ff9ae2;margin-bottom:4px','MAP EDITOR')
  const sel=el('div','color:#ffe97a;word-break:break-word')
  const rowA=el('div','display:flex;gap:5px;margin-top:5px;flex-wrap:wrap')
  const delBtn=el('button',BTN,'Remove selected')
  delBtn.onclick=()=>{
    const t=editor.selected,g=editor.g;if(!t||!g)return
    recordOp({t:'remove',map:g.s.stage,kind:t.kind,id:t.id,occ:t.ref.occ,fromX:t.x,fromY:t.y})
    applyOpsToZone(g.zone,g.s.stage,[editor.ops[editor.ops.length-1]])
    editor.selected=null;refreshEditorPanel()
  }
  const snapBtn=el('button',BTN,'Snap on')
  snapBtn.onclick=()=>{editor.snap=!editor.snap;refreshEditorPanel()}
  rowA.append(delBtn,snapBtn)
  const palTitle=el('div','margin-top:7px;opacity:.85','Palette (this map\u2019s art)')
  const palSel=el('select','width:100%;margin-top:3px;padding:3px;border-radius:6px;background:rgba(0,0,0,.35);color:#f3e2ff;border:1px solid rgba(255,140,225,.4)')
  const placeBtn=el('button',BTN+' ;margin-top:4px','Place (click map)')
  placeBtn.onclick=()=>{editor.armPlace=editor.armPlace?null:palSel.value;refreshEditorPanel()}
  const mobTitle=el('div','margin-top:8px;opacity:.85','Mobs on this map')
  const mobBox=el('div','margin-top:2px')
  const rowS=el('div','display:flex;gap:5px;margin-top:5px;flex-wrap:wrap')
  const sAdd=el('button',BTN,'+ Spawn (click)')
  const sDel=el('button',BTN,'− Spawn (click)')
  sAdd.onclick=()=>{editor.spawnMode=editor.spawnMode==='add'?null:'add';refreshEditorPanel()}
  sDel.onclick=()=>{editor.spawnMode=editor.spawnMode==='del'?null:'del';refreshEditorPanel()}
  rowS.append(sAdd,sDel)
  const rowT=el('div','display:flex;gap:5px;margin-top:5px;align-items:center')
  const tLab=el('span','opacity:.85','Respawn ×')
  const tIn=el('input','width:56px;padding:3px 5px;border-radius:6px;border:1px solid rgba(120,200,255,.4);background:rgba(0,0,0,.35);color:#dceeff');tIn.type='number';tIn.step='0.1';tIn.min='0.1'
  const tBtn=el('button',BTN,'Set')
  tBtn.onclick=()=>{
    const v=Number(tIn.value);if(!v||v<=0)return
    recordOp({t:'timermult',from:globalThis.__editorTimerMult||1,to:v});globalThis.__editorTimerMult=v;refreshEditorPanel()
  }
  rowT.append(tLab,tIn,tBtn)
  const expTitle=el('div','margin-top:8px;opacity:.85','Export')
  const rowE=el('div','display:flex;gap:5px;margin-top:4px;flex-wrap:wrap')
  const zipBtn=el('button',BTN,'Download .zip')
  zipBtn.onclick=()=>downloadZip()
  const blkBtn=el('button',BTN,'Export block')
  blkBtn.onclick=()=>showExportBlock()
  const clrBtn=el('button',BTN,'Clear overrides')
  clrBtn.onclick=()=>{if(confirm('Clear ALL editor overrides and reload?')){const s=store();if(s)s.removeItem(EDITOR_KEY);location.reload()}}
  rowE.append(zipBtn,blkBtn,clrBtn)
  const opsLine=el('div','margin-top:5px;opacity:.7')
  edPanel.append(title,sel,rowA,palTitle,palSel,placeBtn,mobTitle,mobBox,rowS,rowT,expTitle,rowE,opsLine)
  document.body.append(edPanel)
  makeDraggable(edPanel,title,'ed')
  edEls={sel,snapBtn,palSel,placeBtn,mobBox,opsLine,sAdd,sDel,tIn}
}
export function refreshEditorPanel(){
  if(typeof document==='undefined')return
  if(editor.mode!=='edit'){if(edPanel)edPanel.style.display='none';return}
  if(!edPanel)buildEditorPanel()
  edPanel.style.display='block'
  const g=editor.g;if(!g||!edEls)return
  const zone=g.zone,map=g.s.stage
  edEls.sel.textContent=editor.selected?('Selected: '+editor.selected.kind+' '+editor.selected.id+' x='+editor.selected.obj.x+(editor.selected.kind==='partition'?(' dy='+vertOf(editor.selected)):(' y='+(editor.selected.obj.y||0)))):(editor.armPlace?('Click the map to place '+editor.armPlace):(editor.spawnMode?('Click the map to '+(editor.spawnMode==='add'?'add':'remove')+' a spawn point'):'Click a thing to select · drag to move'))
  edEls.snapBtn.textContent='Snap '+(editor.snap?'on':'off')
  edEls.placeBtn.style.outline=editor.armPlace?'2px solid #ff5ac8':''
  edEls.sAdd.style.outline=editor.spawnMode==='add'?'2px solid #ff5ac8':''
  edEls.sDel.style.outline=editor.spawnMode==='del'?'2px solid #ff5ac8':''
  const arts=(zone.artAssets||[]).map(a=>a[0])
  if(edEls.palSel.options.length!==arts.length){edEls.palSel.innerHTML='';for(const a of arts){const o=document.createElement('option');o.value=a;o.textContent=a;edEls.palSel.append(o)}}
  // mob box
  const {mobMaxFor,MAP_MOB_MAX,respawnWait,layout}=hooks
  let html=''
  if(mobMaxFor&&MAP_MOB_MAX){
    const base=MAP_MOB_MAX[map]??0,cur=mobMaxFor(map)
    const species=(zone.species||[]).map(s=>s.name||String(s)).join(' · ')
    const pts=zone.plane25d?'2.5D spawns (expedition)':(layout?(layout(map).spawns.length+' spawn points'):'')
    html='<div>'+(species||'no mobs')+'</div><div style="margin-top:3px">Count (max alive): <b>'+cur+'</b> '+(cur!==base?'(file: '+base+') ':'')+'<button data-ed="cm" style="'+BTN+'">−</button> <button data-ed="cp" style="'+BTN+'">+</button></div><div style="opacity:.8">'+pts+'</div>'+(respawnWait?'<div style="opacity:.8">Respawn now: '+respawnWait(false)+'s mob · '+respawnWait(true)+'s elite (file base 3s/30s × timer)</div>':'')
  }
  edEls.mobBox.innerHTML=html
  const cm=edEls.mobBox.querySelector('[data-ed="cm"]'),cp=edEls.mobBox.querySelector('[data-ed="cp"]')
  const bump=d=>{if(!mobMaxFor)return;const cur=(globalThis.__editorMobMax?.[map])??(MAP_MOB_MAX[map]??0);const to=Math.max(0,cur+d);recordOp({t:'mobmax',map,from:MAP_MOB_MAX[map]??0,to});(globalThis.__editorMobMax??={})[map]=to;refreshEditorPanel()}
  if(cm)cm.onclick=()=>bump(-1)
  if(cp)cp.onclick=()=>bump(1)
  if(document.activeElement!==edEls.tIn)edEls.tIn.value=globalThis.__editorTimerMult||1
  edEls.opsLine.textContent='Ops stored: '+editor.ops.length+' · base '+editor.base+' · applied in this browser only until exported'
}

// ---------- exports (browser) ----------
async function downloadZip(){
  const ops=editor.ops,base=editor.base||'unknown'
  const files=[],report=['EDITOR EXPORT — base '+base+' — '+new Date().toISOString(),'']
  const wanted=new Set()
  for(const o of ops){const f=FILE_FOR_MAP(o.map);if(f&&(o.t==='move'||o.t==='remove'))wanted.add(f);if(o.t==='mobmax'||o.t==='timermult')wanted.add('dist/js/world/mob-spawns.js')}
  for(const f of wanted){
    try{
      // The site serves dist/ as its root: fetch the served path,
      // but keep the repo path (dist/...) as the zip entry name.
      const res=await fetch(f.replace(/^dist\//,''));if(!res.ok)throw new Error(res.status)
      const text=await res.text()
      const {text:patched,applied,skipped}=patchSourceFile(f,text,ops)
      files.push({name:f,data:'// PenPen editor export — edited against '+base+'\n'+patched})
      report.push(f+':');for(const a of applied)report.push('  applied: '+a);for(const s of skipped)report.push('  skipped: '+s)
    }catch(e){report.push(f+': FETCH FAILED ('+e.message+') — take it from the ops JSON instead')}
  }
  files.push({name:'editor-overrides.json',data:JSON.stringify({base,ops},null,1)})
  report.push('','Full op list: editor-overrides.json (also in the export block).','Ops with no source home wired (other maps, props, spawn points) travel in the JSON/block for Muse to apply.')
  files.push({name:'EDITOR-EXPORT.txt',data:formatExportBlock(ops,base)+'\n\n'+report.join('\n')})
  const zip=buildZip(files)
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([zip],{type:'application/zip'}));a.download='penpen-editor-export-'+base+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
function showExportBlock(){
  const old=document.querySelector('#edBlock');if(old)old.remove()
  const wrap=el('div','position:fixed;inset:0;z-index:10000;background:rgba(5,8,14,.7);display:flex;align-items:center;justify-content:center')
  wrap.id='edBlock'
  const box=el('div','width:min(680px,92vw);max-height:84vh;display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:14px;background:rgba(12,18,30,.97);border:1px solid rgba(120,200,255,.5);color:#dceeff;font:12px Fredoka,sans-serif')
  const ta=el('textarea','width:100%;min-height:300px;padding:8px;border-radius:8px;background:rgba(0,0,0,.4);color:#dceeff;border:1px solid rgba(120,200,255,.35)');ta.value=formatExportBlock(editor.ops,editor.base||'unknown');ta.readOnly=true
  const row=el('div','display:flex;gap:6px')
  const cp=el('button',BTN,'Copy block');cp.onclick=async()=>{try{await navigator.clipboard.writeText(ta.value);cp.textContent='Copied!'}catch{ta.select();document.execCommand('copy')}}
  const dl=el('button',BTN,'Download .txt');dl.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ta.value],{type:'text/plain'}));a.download='penpen-editor-export.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
  const cl=el('button',BTN,'Close');cl.onclick=()=>wrap.remove()
  row.append(cp,dl,cl);box.append(el('div','font-weight:700;color:#8fd8ff','EDITOR EXPORT BLOCK — send this to Muse'),ta,row);wrap.append(box);document.body.append(wrap)
}

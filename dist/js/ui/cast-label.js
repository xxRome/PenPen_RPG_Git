const types=['MT1','ST','MT2','Buff 1','Buff 2','Ultimate','Basic Attack','Mobility','Capstone'] // v56.39: slot 8 = capstone F
import {PACK_CLASSES} from '../classes/packs.js'
const blue='#96dcff',pink='#ffadcf',grey='#e2e5e9'
// One entry per hero id; v54: pack-class entries are DERIVED from
// their manifests (castColor, falling back to the pack accent).
const colors=[blue,pink,blue,blue,grey,pink,blue,pink,pink,...PACK_CLASSES.map(c=>c.castColor??c.accent)]

export function updateCastLabel(el,g){
  const cast=g.castLabel
  if(!cast||cast.until<=g.time||g.status!=='play'){
    if(!el.hidden)el.hidden=true
    return
  }
  const {slot,step,total}=cast
  const text=types[slot]+(total>1?' '+step+'/'+total:'')
  if(el.textContent!==text)el.textContent=text
  if(el.dataset.hero!==String(g.s.id)){
    el.dataset.hero=g.s.id
    el.style.color=colors[g.s.id]
  }
  if(el.hidden)el.hidden=false
}

// v55.08: the label lives in world space above the player's name label
// (xxRome) at a single 14px size — updateCastLabel above still owns the
// text/colour/visibility on the HUD cadence, while positionCastLabel runs
// every frame from app.js ui() and moves the element to the renderer's
// name-label anchor (render/renderer.js nameLabelAnchor), clamped inside
// the viewport and below the top HUD cluster.
const CAST_GAP=8 // px between the label's bottom edge and the name's top
const CAST_EDGE=6 // min px between the label and the viewport edges
let hudKey='',hudBottom=0
function topHudBottom(){
  // Bottom edge of the top HUD cluster (identity / location / shortcuts /
  // objective), cached per viewport size — the cluster only moves on
  // resize or breakpoint changes.
  const key=innerWidth+'x'+innerHeight
  if(key===hudKey)return hudBottom
  hudKey=key;hudBottom=0
  for(const id of ['statusGroup','location','shortcuts','objective']){
    const el=document.getElementById(id)
    if(el){const b=el.getBoundingClientRect().bottom;if(b>hudBottom)hudBottom=b}
  }
  return hudBottom
}
// Pure placement maths (unit-tested): centre the label on anchor.x with
// its bottom edge CAST_GAP above anchor.top, then clamp — left/right
// inside the viewport, top never above env.minTop (the top HUD bottom).
export function castLabelPosition(el,anchor,env){
  const w=el.offsetWidth||0,h=el.offsetHeight||0
  const left=Math.round(Math.min(Math.max(anchor.x-w/2,CAST_EDGE),Math.max(CAST_EDGE,env.width-w-CAST_EDGE)))
  const top=Math.round(Math.min(Math.max(anchor.top-CAST_GAP-h,env.minTop),Math.max(env.minTop,env.height-h-CAST_EDGE)))
  return {left,top}
}
export function positionCastLabel(el,view){
  if(!el||el.hidden||!view?.nameAnchor)return
  const env={width:innerWidth,height:innerHeight,minTop:Math.ceil(topHudBottom())+4}
  const {left,top}=castLabelPosition(el,view.nameAnchor,env)
  const l=left+'px',t=top+'px'
  if(el.style.left!==l)el.style.left=l
  if(el.style.top!==t)el.style.top=t
}

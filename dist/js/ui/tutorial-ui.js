// v50.00 (xxRome, Tutorial design chat): tutorial dialogs, the
// Guide Book and the guided-highlight driver. The panels use the
// game's own sheet/menu markup and liquid-glass style — the only
// tutorial-only UI is these station dialogs, per the spec. State
// machine: progression/tutorial.js. Copy: world/tutorial.js.
// v50.12: TUTORIAL v2 — only the instructor, Pen Ah, the three
// signboards, the skip confirm and the Guide Book remain. The
// stall/shop/booth/board panels of the removed stations are gone
// with their nodes.
import {STATIONS,SAY,SIGNS,tutorialComplete} from '../world/tutorial.js'
import {grantPracticeGear,tutorialTarget} from '../progression/tutorial.js'

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')

// Side effects that belong to OPENING a station dialog (one-time
// grants and read flags), run by openMenu before the panel renders.
export function tutInteractOpen(g,kind){
  const t=g.s.tutorial;if(!t)return
  if(kind==='tut-penah'&&t.step===1&&!t.penah){
    t.penah=true;grantPracticeGear(g)
  }
}
// v50.12: no station reads a menu-open flag any more (the old Gear
// page flag went with Station 5). Kept as a no-op: app.js calls it
// through the __tutorialUI bridge on every menu open.
export function tutOnMenu(g,kind){}
export function tutPanel(g,kind){
  const s=g.s,t=s.tutorial
  const step=t?.step??3
  if(kind==='tut-instructor')
    return {title:'Instructor PenPen',body:'<p>'+esc(SAY[Math.min(step,SAY.length-1)])+'</p><p class="fine">The signboard at each station repeats the lesson. The objective at the top of the screen always shows your current step.</p>'}
  if(kind==='tut-penah'){
    const just=t?.penah&&t.gearIds.length&&step===1
    return {title:'Pen Ah',body:'<p style="font-size:1.6rem;font-weight:900;text-align:center">Kuruji</p>'+
      (just?'<p>Pen Ah hands you a <b>Practice Weapon</b> and a <b>Practice Cap</b> (system message — that was her whole dialogue). The weapon arrives <b>already equipped</b>, and the cap is already on your head.</p>':'<p>That is all she says. It is enough.</p>')}
  }
  if(kind==='tut-sign'){
    const i=g.node?.sign??step
    const sign=SIGNS[Math.max(0,Math.min(SIGNS.length-1,i))]
    return {title:sign.title,body:sign.body}
  }
  if(kind==='tut-skip')
    return {title:'Skip Tutorial?',body:'<p>Skip straight to <b>Punggol Coast</b>? You will start at <b>Level 1</b> without the tutorial\'s starter stock (Kaya Toast ×50 + Teh O ×50). The Promenade stays on your Route Map afterwards, but revisiting grants nothing a second time.</p><div class="menu"><button class="primary" data-do="tut:skipgo">Skip to Punggol Coast</button></div>'}
  if(kind==='guidebook'){
    const tab=Math.max(0,Math.min(SIGNS.length-1,g.tutGuideTab??0))
    const tabs='<div class="bindItems">'+STATIONS.map((st,i)=>'<button data-do="tut:guide:'+i+'" aria-pressed="'+(i===tab)+'">'+(i+1)+'. '+st.t+'</button>').join('')+'</div>'
    return {title:'Guide Book',body:tabs+'<h3 class="minorTitle">'+SIGNS[tab].title.replace('Signboard · ','')+'</h3>'+SIGNS[tab].body+'<p class="fine">'+esc(SAY[tab])+'</p>'}
  }
  return {title:'Tutorial',body:'<p>Follow the objective at the top of the screen.</p>'}
}
// Returns null (stay), 'close', 'skipgo', or a menu kind to open.
export function tutAction(g,i,n){
  const s=g.s,t=s.tutorial;if(!t)return null
  if(i==='guide'){g.tutGuideTab=+n;return 'guidebook'}
  if(i==='skipgo'){t.skipOk=true;g.emit('save');return 'skipgo'}
  return null
}
// Guided highlights: exactly one primary target, pulsing like the
// SP/AP badges (.tut-hl in style.css). Called from app.js ui() each
// frame and after every sheet render; cached so the DOM is only
// touched when the target changes.
let hlKey='',hlRetryKey=''
export function applyTutHighlights(g,menu){
  const t=g?.s?.tutorial
  let hud=null,sheet=null
  if(t&&!t.done&&g.zone?.tutorial){
    const target=tutorialTarget(g)
    if(target){
      hud=target.hud??null;sheet=target.sheet??null
      if(target.node&&g.node?.service===target.node)hud='#interact'
      if(target.portal&&g.portal?.tut===target.portal)hud='#interact'
    }
  }
  const key=(hud||'')+'|'+(sheet||'')
  const hudEl=hud?document.querySelector(hud):null
  const sheetEl=sheet?document.querySelector('#sheet '+sheet):null
  // v50.03: a sheet re-render (openMenu runs AFTER ui() in the
  // action handlers) wipes the class from the fresh DOM, and ui()
  // does not run per-frame while a modal is open — so a matching
  // key is not enough: re-paint when the target element is missing
  // its class, and schedule ONE deferred re-check per key so the
  // post-render DOM gets painted too.
  const stale=(hud&&!hudEl?.classList.contains('tut-hl'))||(sheet&&!sheetEl?.classList.contains('tut-hl'))
  if(key===hlKey&&!stale)return
  hlKey=key
  document.querySelectorAll('.tut-hl').forEach(el=>el.classList.remove('tut-hl'))
  hudEl?.classList.add('tut-hl')
  sheetEl?.classList.add('tut-hl')
  if(sheet&&hlRetryKey!==key){
    hlRetryKey=key
    const g2=g,m2=menu
    setTimeout(()=>applyTutHighlights(g2,m2),80)
  }
}
// The Guide Book is available once the tutorial is complete —
// including pre-v50 veterans, who count as complete without ever
// carrying tutorial state. (v50.12: the tutorial no longer grants
// an unlock flag on exit; this completion-based rule is unchanged.)
export const guideUnlocked=s=>!!s.tutorial?.guide||tutorialComplete(s)
// app.js reaches this module through globalThis (its import-
// stripped test harness cannot see module bindings — same pattern
// as __devMode).
globalThis.__tutorialUI={tutPanel,tutAction,tutInteractOpen,tutOnMenu,applyTutHighlights,guideUnlocked}

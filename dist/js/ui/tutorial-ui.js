// v50.00 (xxRome, Tutorial design chat): tutorial dialogs, the
// Guide Book and the guided-highlight driver. The panels use the
// game's own sheet/menu markup and liquid-glass style — the only
// tutorial-only UI is these station dialogs, per the spec. State
// machine: progression/tutorial.js. Copy: world/tutorial.js.
// v50.12: TUTORIAL v2 — only the instructor, Pen Ah, the three
// signboards, the skip confirm and the Guide Book remain. The
// stall/shop/booth/board panels of the removed stations are gone
// with their nodes.
import {items} from '../progression/supplies.js'
import {display,defaults} from './controls.js'
import {guideCard} from './tutorial-examples.js'
import {lessons,dungeonsLesson} from '../world/prom-guide.js'
import './accordion.js'
import {SAY,SIGNS,tutorialComplete} from '../world/tutorial.js'
import {grantPracticeGear,tutorialTarget} from '../progression/tutorial.js'

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')

// Only suggest a shortcut if it actually has an HP item left.
export function healingTip(s,map=defaults){
  const food=id=>items[id]?.resource==='hp' && s.stock?.[id]>0
  const slot=s.slots?.findIndex(food)??-1
  let tip
  if(slot>=0){
    const key=display(map['potion'+slot]??defaults['potion'+slot])
    tip='Food restores HP. When HP is low, tap <b>'+esc(items[s.slots[slot]].name)+'</b> or press <kbd>'+esc(key)+'</kbd>.'
  }else if(Object.keys(s.stock??{}).some(food)){
    tip='When HP is low, open <b>Inventory → Potions</b>, select HP food and tap <b>Use</b>.'
  }else if(s.tutorial && !s.tutorial.done){
    tip='Finish training to get Kaya Toast. Tap it during a fight to restore HP.'
  }else{
    tip='Food restores HP. Stock up, then use it from <b>Inventory → Potions</b> when HP is low.'
  }
  return '<p class="notice">'+tip+'</p>'
}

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
export function tutPanel(g,kind,map){
  const s=g.s,t=s.tutorial
  const step=t?.step??3
  if(kind==='tut-tip'){
    const index=Math.max(0,(t?.nextTip||1)-1)
    const lesson=lessons[index]
    return {title:(index+1)+' / '+lessons.length+' · '+lesson.title,body:guideCard(g,lesson,map)}
  }
  if(kind==='tut-instructor')
    return {title:'Instructor PenPen',body:'<p>'+esc(SAY[Math.min(step,SAY.length-1)])+'</p>'}
  if(kind==='tut-penah'){
    const just=t?.penah&&t.gearIds.length&&step===1
    return {title:'Pen Ah',body:'<p style="font-size:1.6rem;font-weight:900;text-align:center">Kuruji</p>'+
      (just?'<p><b>Practice Weapon</b> and <b>Practice Cap</b> equipped. Walk right to train.</p>':'<p>Head right for training.</p>')}
  }
  if(kind==='tut-sign'){
    const i=g.node?.sign??step
    const sign=SIGNS[Math.max(0,Math.min(SIGNS.length-1,i))]
    return {title:sign.title,body:sign.body}
  }
  if(kind==='tut-skip')
    return {title:'Skip Tutorial?',body:'<p>Skip to Punggol Coast at Lv. 1? You’ll miss 50 Kaya Toast and 50 Teh O.</p><div class="menu"><button class="primary" data-do="tut:skipgo">Skip to Punggol Coast</button></div>'}
  if(kind==='guidebook'){
    // v56.25 (xxRome): the Guide Book's pages are stacked accordion
    // sections (portrait dropdown mode) instead of the tab-button row —
    // each page is a full-width section header, expanding one collapses
    // the others (the shared handler in ui/accordion.js, group "gb"),
    // and tapping the open header collapses it. The book's pages are
    // the 3 signboards plus the lessons — the five Promenade lessons
    // and the Guide-Book-only dungeons lesson appended after Selling.
    const book=[...lessons,dungeonsLesson]
    const tab=Math.max(0,Math.min(SIGNS.length+book.length-1,g.tutGuideTab??0))
    const sections=[
      ...SIGNS.map((sg,i)=>({title:sg.title.replace('Signboard · ',''),body:'<h3 class="minorTitle">'+sg.title.replace('Signboard · ','')+'</h3>'+sg.body+'<p class="fine">'+esc(SAY[i])+'</p>'})),
      ...book.map(l=>({title:l.title,body:guideCard(g,l,map)}))
    ]
    return {title:'Guide Book',body:sections.map((sec,i)=>'<details data-acc="gb"'+(i===tab?' open':'')+'><summary>'+(i+1)+'. '+sec.title+'</summary>'+sec.body+'</details>').join('')}
  }
  return {title:'Tutorial',body:'<p>Follow the objective at the top of the screen.</p>'}
}
// Returns null (stay), 'close', 'skipgo', or a menu kind to open.
export function tutAction(g,i,n){
  const t=g.s.tutorial
  if(i==='guide'){g.tutGuideTab=+n;return 'guidebook'}
  if(!t)return null
  if(i==='skipgo'){t.skipOk=true;g.emit('save');return 'skipgo'}
  return null
}
// Guided highlights: exactly one primary target, pulsing like the
// SP/AP badges (.tut-hl in style.css). Called from app.js ui() each
// frame and after every sheet render; cached so the DOM is only
// touched when the target changes.
let hlKey=''
export function applyTutHighlights(g,menu){
  const t=g?.s?.tutorial
  let hud=null,sheet=null
  if(t&&g.zone?.tutorial){
    if(!menu)hud=tutorialTarget(g)?.hud??null
    else if(menu==='classes' && t.step===0 && !t.done){
      const original=document.querySelector('#sheet [data-do="choose'+t.startId+'"]')
      sheet=original?.getAttribute('aria-pressed')==='true'
        ? '.roster [aria-pressed="false"]'
        : '[data-do="equip"]'
    }else if(menu==='tut-penah'||menu==='tut-tip')sheet='.menu [data-do="resume"]'
  }
  const key=(hud||'')+'|'+(sheet||'')
  const hudEl=hud?document.querySelector(hud):null
  const sheetEl=sheet?document.querySelector('#sheet '+sheet):null
  // v50.03: a sheet re-render (openMenu runs AFTER ui() in the
  // action handlers) wipes the class from the fresh DOM, and ui()
  // does not run per-frame while a modal is open — so a matching
  // key is not enough: re-paint when the target element is missing
  // its class. show() refreshes immediately after rendering.
  const stale=(hud&&(!hudEl?.classList.contains('tut-hl')||!hudEl.querySelector('#promPointer')))||(sheet&&!sheetEl?.classList.contains('tut-hl'))
  if(key===hlKey&&!stale)return
  hlKey=key
  document.querySelectorAll('.tut-hl').forEach(el=>el.classList.remove('tut-hl'))
  document.getElementById('promPointer')?.remove()
  hudEl?.classList.add('tut-hl')
  if(hudEl){
    const pointer=document.createElement('span')
    pointer.id='promPointer'
    pointer.setAttribute('aria-hidden','true')
    pointer.textContent=hud==='#identity'?'▲':'▼'
    hudEl.appendChild(pointer)
  }
  sheetEl?.classList.add('tut-hl')
}
// The Guide Book is available once the tutorial is complete —
// including pre-v50 veterans, who count as complete without ever
// carrying tutorial state. (v50.12: the tutorial no longer grants
// an unlock flag on exit; this completion-based rule is unchanged.)
export const guideUnlocked=s=>!!s.tutorial?.guide||tutorialComplete(s)
// app.js reaches this module through globalThis (its import-
// stripped test harness cannot see module bindings — same pattern
// as __devMode).
globalThis.__tutorialUI={healingTip,tutPanel,tutAction,tutInteractOpen,tutOnMenu,applyTutHighlights,guideUnlocked}

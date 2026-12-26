// v50.00 (xxRome, Tutorial design chat): tutorial dialogs, the
// Guide Book and the guided-highlight driver. The panels use the
// game's own sheet/menu markup and liquid-glass style — the only
// tutorial-only UI is these station dialogs, per the spec. State
// machine: progression/tutorial.js. Copy: world/tutorial.js.
import {STATIONS,SAY,SIGNS,tutorialComplete} from '../world/tutorial.js'
import {grantPracticeGear,tutBuy,tutScroll,tutStar,tutPotential,syncTutorialZone,tutorialTarget} from '../progression/tutorial.js'
import {findGear,itemName,operate,potentialValueOf} from '../progression/gear.js'
import {items} from '../progression/supplies.js'
import {ground} from '../world/plane.js'

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')

// Side effects that belong to OPENING a station dialog (one-time
// grants and read flags), run by openMenu before the panel renders.
export function tutInteractOpen(g,kind){
  const t=g.s.tutorial;if(!t)return
  if(kind==='tut-penah'&&t.step===1&&!t.penah){
    t.penah=true;grantPracticeGear(g)
  }
  if(kind==='tut-prog'&&t.step===7)t.routeRead=true
}
export function tutOnMenu(g,kind){
  const t=g.s.tutorial;if(!t)return
  if(kind==='gear'&&t.step===4)t.gearSeen=true
}
export function tutPanel(g,kind){
  const s=g.s,t=s.tutorial
  const step=t?.step??10
  const row=(label,right)=>'<div class="entry"><span>'+label+'</span><span>'+right+'</span></div>'
  if(kind==='tut-instructor')
    return {title:'Instructor PenPen',body:'<p>'+esc(SAY[Math.min(step,9)])+'</p><p class="fine">The signboard at each station repeats the lesson. The objective at the top of the screen always shows your current step.</p>'}
  if(kind==='tut-penah'){
    const just=t?.penah&&t.gearIds.length&&step===1
    return {title:'Pen Ah',body:'<p style="font-size:1.6rem;font-weight:900;text-align:center">Kuruji</p>'+
      (just?'<p>Pen Ah hands you a <b>Practice Weapon</b> and a <b>Practice Cap</b> (system message — that was her whole dialogue). The cap is already on your head; the weapon waits in your Inventory for Station 5.</p>':'<p>That is all she says. It is enough.</p>')}
  }
  if(kind==='tut-sign'){
    const i=g.node?.sign??step
    const sign=SIGNS[Math.max(0,Math.min(9,i))]
    return {title:sign.title,body:sign.body}
  }
  if(kind==='tut-hawker'||kind==='tut-drinks'){
    const id=kind==='tut-hawker'?'f0':'d0',item=items[id]
    const bought=id==='f0'?t.boughtToast:t.boughtTeh
    if(step!==3)return {title:item.name+' Stall',body:'<p>The stall is closed — it only serves Station 4 (Consumables), and locks again once you move on.</p>'}
    return {title:item.name+' · '+item.price+' Tuna each',body:
      '<p>Bulk-buy for the road ahead. Consumables <b>stack</b>: all 50 take one slot.</p>'+
      row('You own', '<b>'+s.stock[id]+'</b> · bought this station: <b>'+bought+' / 50</b>')+
      row('Your Tuna','<b>'+s.tuna+'</b>')+
      '<div class="entry"><span>Quantity</span><span><input id="tutQty" type="number" value="50" min="1" max="50" style="width:76px"></span></div>'+
      '<div class="menu"><button class="primary" data-do="tut:buy:'+id+'">Confirm Buy</button></div>'+
      '<p class="fine">Tutorial objective: buy exactly 50. The allowance covers 50 Kaya Toast + 50 Teh O and nothing more.</p>'}
  }
  if(kind==='tut-shop'){
    const boot=t?.bootId?findGear(s,t.bootId):null
    if(step!==4)return {title:'Tutorial Shop',body:'<p>The shop buys spare gear for Tuna. It opens for Station 5 (Inventory, Gearing & Selling).</p>'}
    return {title:'Tutorial Shop',body:'<p>The shop buys your junk. In real towns it sells gear too — here, just selling.</p>'+
      (boot?row('Old Boot (junk)','<button data-do="tut:sellboot">Sell</button>'):row('Old Boot','<b>Sold ✓</b>'))+
      '<p class="fine">Equipped items can\'t be sold — unequip first.</p>'}
  }
  if(kind==='tut-board')
    return {title:'AP / SP Board',body:'<p>Your <b>real</b> Level 2 points: spend <b>5 AP</b> on stats and <b>3 SP</b> on skills. These allocations persist into the real game.</p><div class="menu"><button class="primary" data-do="stats">Ability Points (J)</button><button data-do="skills">Skill Points (K)</button></div><p class="fine">Unlock ladder: Z Lv1 · X/C Lv10 · V/B/A Lv20 · S Lv30 · D Ulti Lv60.</p>'}
  if(kind==='tut-scroll'){
    const o=t?.weaponId?findGear(s,t.weaponId):null
    return {title:'Scroll Booth',body:'<p>Scrolls add flat stats and use up upgrade slots. This practice scroll is <b>100% success</b> — real scrolls can fail, and <b>a failed scroll still consumes its slot</b>.</p><p><b>Rule: Star Enhancing is LOCKED until ALL scroll slots on the weapon are used up.</b> Your Practice Weapon has 3 slots — fill every one.</p>'+
      row('Scroll slots used','<b>'+(t?.scroll??0)+' / 3</b>')+
      (o&&t.scroll<3?'<div class="menu"><button class="primary" data-do="tut:scroll">Use 100% Scroll</button></div>':'<p><b>All slots used — Star Enhancing is UNLOCKED ⭐</b></p>')}
  }
  if(kind==='tut-star'){
    if((t?.scroll??0)<3)return {title:'Star Booth · 🔒 LOCKED',body:'<p><b>Star Enhancing is locked.</b> It unlocks only when <b>every scroll slot</b> on the weapon has been used up.</p>'+row('Scroll slots used','<b>'+(t?.scroll??0)+' / 3</b> — head to the Scroll Booth (left)')}
    return {title:'Star Booth · Unlocked ✓',body:'<p>All scroll slots are used up, so Star Enhancing is unlocked. Stars raise stats per star and cost more each time. At high stars in the real game a failure can drop a star — or destroy the item. Here it is free and safe: enhance to <b>3★</b>.</p>'+
      row('Current stars','<b>'+(t?.star??0)+' / 3 ★</b>')+
      (t.star<3?'<div class="menu"><button class="primary" data-do="tut:star">Star Enhance</button></div>':'<p><b>3★ reached.</b></p>')}
  }
  if(kind==='tut-pot'){
    const o=t?.weaponId?findGear(s,t.weaponId):null
    if((t?.star??0)<3)return {title:'Potential Booth',body:'<p>Potentials come last: <b>Scrolls → Stars → Potentials</b>. Finish Star Enhancing first.</p>'}
    if(t.pot)return {title:'Potential Booth',body:'<p>Your Practice Weapon\'s potential:</p>'+row('Potential','<b>Attack +'+potentialValueOf(o,'attack')+'%</b> (Rare)')+'<p class="fine">In the real game, potentials are revealed and rerolled with cubes and Pien — the lines are luck.</p>'}
    return {title:'Potential Booth',body:'<p>Potentials are random bonus lines revealed with cubes. Your practice roll is scripted to land a good one — real rolls are luck.</p><div class="menu"><button class="primary" data-do="tut:pot">Reveal Potential</button></div>'}
  }
  if(kind==='tut-prog')
    return {title:'Progression Board',body:'<p>• EXP levels you up: <b>+5 AP, +3 SP</b> per level; new skills at Lv10/20/30/60.<br>• Each map has a <b>kill quota</b> — clear it and the map boss appears; bosses gate the way forward.<br>• Lines in order: <b>NEL Lv1–50 → CCL → DTL → EWL → NSL</b> (ends Lv324) → <b>International</b> Lv320+.<br>• Quests live on the <b>Adventure Board</b> in towns.</p><p>Now open the <b>Route Map</b> (tap the location name at the top) and <b>Travel</b> back to the Promenade start — then ride the return portal back here.</p>'}
  if(kind==='tut-portal'){
    const tab=g.tutIntlTab??'a'
    const tabs='<div class="menu"><button data-do="tut:intl:a" '+(tab==='a'?'class="primary"':'')+'>International</button><button data-do="tut:intl:b" '+(tab==='b'?'class="primary"':'')+'>Dungeons</button></div>'
    const body=tab==='a'
      ?'<p>✈️ <b>Changi Airport T3</b> is the hub. Buy a one-time ticket from <b>Koo Jii</b>, fly to Malaysia, Korea or Japan (Lv320–500), collect <b>Passport stamps</b>, and buy <b>Bags</b> — an airport-only gear slot for speed, jump and farming stats. Returns to T3 are free.</p>'
      :'<p>🏰 <b>Dungeons</b> are 4-stage runs entered from international hubs. Mob EXP is <b>escrowed</b> — paid only when you kill the boss and clear; abandon and it is lost. Difficulties: Normal → Hard → Chaos, and <b>Grind</b> mode (respawning mobs, 50 kills a stage) unlocks only after a Chaos clear.</p>'
    return {title:'Changi Airport T3 · Preview (Locked)',body:tabs+body+'<p class="fine">This portal is a locked replica — the real T3 opens much later, at Changi on the East West Line.</p>'}
  }
  if(kind==='tut-skip')
    return {title:'Skip Tutorial?',body:'<p>Skip straight to <b>Punggol Coast</b>? You will start at <b>Level 1</b> without the tutorial\'s real level-up and starter stock. The Promenade stays on your Route Map afterwards, but revisiting grants nothing a second time.</p><div class="menu"><button class="primary" data-do="tut:skipgo">Skip to Punggol Coast</button></div>'}
  if(kind==='guidebook'){
    const tab=Math.max(0,Math.min(9,g.tutGuideTab??0))
    const tabs='<div class="bindItems">'+STATIONS.map((st,i)=>'<button data-do="tut:guide:'+i+'" aria-pressed="'+(i===tab)+'">'+(i+1)+'. '+st.t+'</button>').join('')+'</div>'
    return {title:'Guide Book',body:tabs+'<h3 class="minorTitle">'+SIGNS[tab].title.replace('Signboard · ','')+'</h3>'+SIGNS[tab].body+'<p class="fine">'+esc(SAY[tab])+'</p>'}
  }
  return {title:'Tutorial',body:'<p>Follow the objective at the top of the screen.</p>'}
}
// Returns null (stay), 'close', 'skipgo', or a menu kind to open.
export function tutAction(g,i,n){
  const s=g.s,t=s.tutorial;if(!t)return null
  if(i==='buy'){
    const qty=Math.max(1,Math.min(50,parseInt(document.querySelector('#tutQty')?.value||'50',10)||50))
    const msg=tutBuy(g,n,qty)
    g.cue(msg)
    return n==='f0'?'tut-hawker':'tut-drinks'
  }
  if(i==='sellboot'){
    const r=operate(s,'sell',t.bootId,[],Math.random)
    if(r){t.soldBoot=true;g.cue(r.message)}else g.cue('Cannot sell that right now.')
    return 'tut-shop'
  }
  if(i==='scroll'){const o=tutScroll(g);g.cue(o?'Scroll success! Weapon Attack up. ('+t.scroll+'/3 slots)':'No scrolls left to apply.');return 'tut-scroll'}
  if(i==='star'){
    const r=tutStar(g)
    g.cue(r==='locked'?'Star Enhancing is LOCKED — use all 3 scroll slots first.':r?'Enhance success! '+t.star+'★':'Already at 3★.')
    return 'tut-star'
  }
  if(i==='pot'){const o=tutPotential(g);g.cue(o?'Potential revealed: Attack +'+potentialValueOf(o,'attack')+'%!':'Nothing to reveal.');return 'tut-pot'}
  if(i==='intl'){g.tutIntlTab=n;if(n==='a')t.intlA=true;else t.intlB=true;g.emit('save');return 'tut-portal'}
  if(i==='guide'){g.tutGuideTab=+n;return 'guidebook'}
  if(i==='travelstart'){
    if(t.step===7&&t.routeRead&&!t.routeTravelled){
      t.routeTravelled=true
      const p=g.player;p.x=250;p.z=.5;p.y=ground(.5);p.upper=false;s.x=250
      syncTutorialZone(g);g.emit('save')
      g.cue('Fast travel · Promenade start — now ride the return portal (W)')
      return 'close'
    }
    return null
  }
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
      // v50.03: resolve the consumables equip CHAIN against the
      // sheet's live DOM state — exactly one link pulses at a time:
      // Inventory button, then (in the open bag) the Potions tab,
      // the Kaya Toast row, its Shift assign button, the Teh O row,
      // its Ctrl assign button.
      if(target.chain==='supplies'){
        hud=null;sheet=null
        if(menu!=='bag')hud='#bag'
        else{
          const id=g.s.slots[0]==='f0'?'d0':'f0'
          const grid=document.querySelector('#sheet .bagLeft')?.dataset.grid||''
          const detail=document.querySelector('#sheet .inventoryDetails')?.dataset.detail||''
          if(!grid.startsWith('potions'))sheet='[data-do="gear:bagTab:potions"]'
          else if(detail!=='potions:'+id)sheet='[data-do="gear:supply:'+id+'"]'
          else sheet=id==='f0'?'[data-do="put:f0:0"]':'[data-do="put:d0:1"]'
        }
      }
    }
    if(menu==='tut-hawker')sheet='[data-do="tut:buy:f0"]'
    if(menu==='tut-drinks')sheet='[data-do="tut:buy:d0"]'
    if(menu==='map'&&t.step===7&&t.routeRead&&!t.routeTravelled)sheet='[data-do="tut:travelstart"]'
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
// carrying tutorial state.
export const guideUnlocked=s=>!!s.tutorial?.guide||tutorialComplete(s)
// app.js reaches this module through globalThis (its import-
// stripped test harness cannot see module bindings — same pattern
// as __devMode).
globalThis.__tutorialUI={tutPanel,tutAction,tutInteractOpen,tutOnMenu,applyTutHighlights,guideUnlocked}

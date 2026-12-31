import {countries,hubs,dungeons} from '../world/international.js'
import {difficulties,modes,entryLock,signature,featured,byId,daySG,stampComplete} from '../progression/dungeons.js'
import {countryBags,RULES,tunaReward,SIGNATURE_ATTACK} from '../progression/dungeon-numbers.js'
import {itemName,qualities} from '../progression/gear.js'

const button=(action,label,disabled=false)=>'<button data-do="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const glass=body=>'<div class="expedition">'+body+'</div>'
const card=(title,sub,content)=>'<article><strong>'+title+'</strong><p>'+sub+'</p>'+content+'</article>'
const modesPips=(s,d)=>difficulties.map(k=>s.dungeonClears[d.id]?.[k]?'◆':'◇').join(' ')
const cap=k=>k[0].toUpperCase()+k.slice(1)
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:1})
const star=s=>s.featuredClaimed[daySG()]?'★ Claimed':'★ Bonus chest'
// v49.17 (Dungeon Mechanics bundle, Tweak 3): the dungeon menu is the
// approved liquid-glass redesign — selectable dungeon rows, four
// colour tiles for the selected dungeon only, one big Enter button,
// a one-line footer hint. Per xxRome's simplification there is NO
// Daily Featured element and NO clears pips/badges anywhere here.
const TILE_LINES={
  normal:d=>['Par '+(RULES.normal.par/60)+' min · '+(RULES.normal.chests+2)+' drops','Entry 0 · Pays '+RULES.normal.pien+' Pien','1 chest · '+number(tunaReward(d.level,RULES.normal))+' Tuna'],
  hard:d=>['Par '+(RULES.hard.par/60)+' min · '+(RULES.hard.chests+2)+' drops','Entry '+RULES.hard.entry+' · Pays '+RULES.hard.pien+' Pien','2 chests · '+number(tunaReward(d.level,RULES.hard))+' Tuna'],
  chaos:d=>['Par '+(RULES.chaos.par/60)+' min · '+(RULES.chaos.chests+2)+' drops','Entry '+RULES.chaos.entry+' · Pays '+RULES.chaos.pien+' Pien','3 chests · '+number(tunaReward(d.level,RULES.chaos))+' Tuna'],
  grind:()=>['50 kills / room · Mobs respawn','Entry 0 · EXP + Tuna on kill','Bonus boxes by total kills']
}
export function dungeonPanel(g){
  const s=g.s
  const list=dungeons.filter(d=>d.hub===g.zone.hub)
  if(!list.length)return glass('<p>No dungeons here.</p>')
  const sel=g.dungeonSel&&list.some(d=>d.id===g.dungeonSel.dungeon)?g.dungeonSel:{dungeon:list[0].id,mode:'normal'}
  const d=list.find(v=>v.id===sel.dungeon)
  let mode=modes.includes(sel.mode)?sel.mode:'normal'
  if(entryLock(s.level,s.dungeonClears,d,mode))mode='normal'
  g.dungeonSel={dungeon:d.id,mode}
  const rows=list.map(v=>{
    const rec=s.dungeonClears[v.id]
    return '<button data-do="dsel:'+v.id+'" class="drow'+(v.id===d.id?' sel':'')+'">'+
      '<span class="dlv"><small>LV</small>'+v.level+'</span>'+
      '<span class="dmain"><strong>'+v.name+'</strong><small>Boss · '+v.boss+'</small></span>'+
      (rec?'<span class="drank">Best · '+rec.bestRank+'</span>':'<span class="drank none">Not cleared</span>')+
      '</button>'
  }).join('')
  const tiles=modes.map(key=>{
    const lock=entryLock(s.level,s.dungeonClears,d,key)
    // Tile lock text names the mode capitalised ("Clear Chaos first").
    const reason=(lock?lock.replace(/Clear (\w+) first/,(m,w)=>'Clear '+cap(w)+' first'):'')||(s.pien<RULES[key].entry?'Need '+(RULES[key].entry-s.pien)+' more Pien':'')
    return '<button data-do="msel:'+key+'" class="tile '+key+(key===mode&&!reason?' sel':'')+(reason?' locked':'')+'" '+(reason?'disabled':'')+'>'+
      '<span class="tt">'+cap(key)+'</span>'+
      (reason?'<small>🔒 '+reason+'</small>':TILE_LINES[key](d).map(l=>'<small>'+l+'</small>').join(''))+
      '</button>'
  }).join('')
  const enterLock=entryLock(s.level,s.dungeonClears,d,mode)
  return glass(
    '<div class="dhead"><span class="dbot">🤖</span><span class="dtitle"><strong>Dungeon Bot</strong><small>'+g.zone.name+' — pick a dungeon, pick a mode</small></span><span class="pienChip">◆ <b>'+s.pien+'</b> Pien</span></div>'+
    '<div class="dlist">'+rows+'</div>'+
    '<div class="tiles">'+tiles+'</div>'+
    '<button data-do="enter:'+d.id+':'+mode+'" class="enterBtn" '+(enterLock?'disabled':'')+'>Enter '+d.name+' · '+cap(mode)+' →</button>'+
    '<p class="dfoot">↑ ↓ change lanes · Double jump from the front lane · ↓ + Jump to drop · Leaving or reloading ends the run</p>')
}
export function travelPanel(g){
  const c=g.zone.country,b=countryBags.find(b=>b.country===c)
  return glass(card('Traveller PenPen',g.zone.dialogue.join('<br>'),
    '<section>'+hubs.filter(d=>d.country===c).map(d=>button('travel:'+d.hub,d.city+'<small>Lv. '+d.range+'</small>',d.hub===g.zone.hub)).join('')+
    button('travel:'+c,'Return to airport')+'</section>')+
    card(b.name,'Clear every local dungeon on Normal to receive the country stamp and Bag.',''))
}
export function passportPanel(s){
  const f=featured()
  const stamp=(name,on,gold)=>'<span class="seal '+(gold?'gold':on?'earned':'')+'">'+name+(gold?' ✦':'')+'</span>'
  return glass(card('Daily featured dungeon · '+star(s),f.city+' · '+f.name+' · Lv. '+f.level,'')+
    countries.map(c=>{
      const list=dungeons.filter(d=>d.country===c.id)
      const progress=list.filter(d=>s.dungeonClears[d.id]?.normal).length
      return card(stamp(c.name,s.passport.countries[c.id],stampComplete(s,'country',c.id,'chaos')),progress+' / '+list.length+' Normal clears · '+countryBags.find(b=>b.country===c.id).name,
        hubs.filter(h=>h.country===c.id).map(h=>'<details><summary>'+stamp(h.city,s.passport.hubs[h.hub],stampComplete(s,'hub',h.hub,'chaos'))+'</summary>'+
          list.filter(d=>d.hub===h.hub).map(d=>{
            const r=s.dungeonClears[d.id]
            return '<p>'+(d===f?'★ ':'')+d.name+' · '+modesPips(s,d)+(r?' · Rank '+r.bestRank+' · '+signature(d)+' ×'+difficulties.filter(key=>r[key]).length:'')+'</p>'
          }).join('')+'</details>').join(''))
    }).join('')+'<p>◆ Normal / Hard / Chaos · Visit a hub to stamp it. Clear every dungeon on Normal to earn a country stamp. Each signature charm adds '+SIGNATURE_ATTACK+' Attack. Gold ✦ marks full Chaos clears.</p>')
}
// v52.17 (xxRome, Dungeon SignBoard chat): the rewards panel's
// Return to hub waits 3s — countdown shown on the button — before
// the run actually leaves. ONLY the results panel uses this: the
// failed-run panel and the portal exits (Room 1 abandon, boss-room
// return) keep the instant 'leaveRun' action, and the delay does
// NOT live inside game.leaveRun(). createReturnCountdown is the
// testable core app.js drives: start() is a no-op while a countdown
// is active (double-tap safe) and cancel() kills a pending return
// outright, so closing the panel mid-countdown never teleports.
export function createReturnCountdown(fire,{delay=3000,onTick}={}){
  let timer=null,iv=null,active=false
  const stop=()=>{if(timer)clearTimeout(timer);if(iv)clearInterval(iv);timer=iv=null;active=false}
  return {
    get active(){return active},
    start(){
      if(active)return false
      active=true
      const t0=Date.now()
      onTick?.(Math.ceil(delay/1000))
      iv=setInterval(()=>{const left=delay-(Date.now()-t0);if(left>0)onTick?.(Math.ceil(left/1000))},200)
      timer=setTimeout(()=>{stop();fire()},delay)
      return true
    },
    cancel(){stop()}
  }
}
export function resultsPanel(g){
  const r=g.run.result
  if(r.grind){
    // v49.17 Grind results: no rank/par — totals earned on kill plus
    // the Normal clear package.
    return glass(card('Grind clear · '+Math.floor(g.run.time)+'s',
      r.kills+' kills · +'+number(r.xpEarned)+' EXP earned · +'+number(r.tunaEarned)+' Tuna earned (paid on kill)',
      // v56.20: bonus boxes from the total-kills ladder, with the
      // next threshold so the target is visible on the results.
      '<p>Boxes '+r.boxes+' · '+(r.nextBox?'next at '+number(r.nextBox)+' kills':'max boxes')+'</p>'+
      r.gear.map(o=>'<p>Lv. '+o.level+' '+qualities[o.quality]+' '+itemName(o)+'</p>').join('')+
      '<p>Clear package · '+number(r.tuna)+' Tuna · '+r.pien+' Pien</p>')+button('leaveRunDelayed','Return to hub'))
  }
  return glass(card('Rank '+r.rank+' · '+Math.floor(g.run.time)+'s',number(g.run.damage)+' damage taken · '+number(r.tuna)+' Tuna · '+r.pien+' Pien',
    r.gear.map(o=>'<p>Lv. '+o.level+' '+qualities[o.quality]+' '+itemName(o)+'</p>').join('')+
    (r.xpKills?'<p>Kill EXP +'+number(r.xpKills)+'</p>':'')+
    (r.featuredBonus?'<p>★ Daily chest included</p>':'')+
    (r.bag?'<p>Country stamp · '+r.bag+'</p>':'')+
    (r.first?'<p>First clear · +'+number(r.bonus)+' EXP · '+signature(byId(g.run.id))+' · '+cap(g.runDifficulty)+' · +'+SIGNATURE_ATTACK+' Attack</p>':''))+button('leaveRunDelayed','Return to hub'))
}

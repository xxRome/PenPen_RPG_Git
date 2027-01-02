import {countries,hubs,dungeons} from '../world/international.js'
import {difficulties,modes,entryLock,signature,featured,byId,daySG,stampComplete,souvenirCounts,stampBonuses,hubMastered,HUB_STAMP_ATTACK,airportSouvenirAttack} from '../progression/dungeons.js'
import {countryBags,RULES,tunaReward,SIGNATURE_ATTACK,grindBoxes,grindNextBox,entryFor,payoutFor,grindPien,grindSteps,dungeonEntry} from '../progression/dungeon-numbers.js'
import {itemName,qualities,artKey} from '../progression/gear.js'
import {artPath} from '../core/asset-paths.js'
import './accordion.js'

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
// v58.07 (xxRome): entry/payout are per-dungeon now (level-derived),
// so every tile line reads them from dungeon-numbers for THIS dungeon.
const TILE_LINES={
  normal:d=>['Par '+(RULES.normal.par/60)+' min · '+(RULES.normal.chests+2)+' drops','Entry '+entryFor(d.level,'normal')+' · Pays '+payoutFor(d.level,'normal')+' Pien','1 chest · '+number(tunaReward(d.level,RULES.normal))+' Tuna'],
  hard:d=>['Par '+(RULES.hard.par/60)+' min · '+(RULES.hard.chests+2)+' drops','Entry '+entryFor(d.level,'hard')+' · Pays '+payoutFor(d.level,'hard')+' Pien','2 chests · '+number(tunaReward(d.level,RULES.hard))+' Tuna'],
  chaos:d=>['Par '+(RULES.chaos.par/60)+' min · '+(RULES.chaos.chests+2)+' drops','Entry '+entryFor(d.level,'chaos')+' · Pays '+payoutFor(d.level,'chaos')+' Pien','3 chests · '+number(tunaReward(d.level,RULES.chaos))+' Tuna'],
  grind:d=>['50 kills / room · Mobs respawn','Entry 0 · Pays '+grindPien(d.level,0)+' Pien on clear','EXP + Tuna on kill · Boxes + Pien by total kills']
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
    const cost=entryFor(d.level,key) // v58.07: per-dungeon entry
    const reason=(lock?lock.replace(/Clear (\w+) first/,(m,w)=>'Clear '+cap(w)+' first'):'')||(s.pien<cost?'Need '+(cost-s.pien)+' more Pien':'')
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
    '<p class="dfoot">↑ ↓ change lanes · Double jump from the front lane · ↓ + Jump to drop · Leaving or reloading ends the run</p>'+
    // v56.25 (xxRome): ONE souvenir line at the very bottom of the
    // dungeon menu — no per-tile souvenir lines anywhere.
    '<p class="dfoot">First-clear Souvenirs — Normal +'+SIGNATURE_ATTACK.normal+' · Hard +'+SIGNATURE_ATTACK.hard+' · Chaos +'+SIGNATURE_ATTACK.chaos+' Attack · Grind: none</p>')
}
export function travelPanel(g){
  const c=g.zone.country,b=countryBags.find(b=>b.country===c)
  return glass(card('Traveller PenPen',g.zone.dialogue.join('<br>'),
    '<section>'+hubs.filter(d=>d.country===c).map(d=>button('travel:'+d.hub,d.city+'<small>Lv. '+d.range+'</small>',d.hub===g.zone.hub)).join('')+
    button('travel:'+c,'Return to airport')+'</section>')+
    card(b.name,'Clear every local dungeon on Normal to receive the country stamp and Bag.',''))
}
// v56.25 (xxRome, Passport & Souvenirs rework, spec section A): the
// Passport window rebuilt — 3-line header (visits / Souvenirs with the
// weighted Attack / stamp-bonus totals), the Daily Featured as a
// one-liner, one accordion block per country (Normal progress bar,
// hub stamps + Bag line, accordion hub sub-sections with per-difficulty
// Souvenir rows), and one collapsed explainer at the bottom. The
// country blocks form the "pp-country" accordion group and each
// country's hubs the "pp-hub-<country>" group — the shared handler in
// ui/accordion.js collapses the siblings. This same panel serves BOTH
// entry points (Passport Office NPC and Route Map -> Airports ->
// Passport); there is no separate NPC version. HUD theme only: the
// existing .expedition skin, .seal stamps and .retBar track.
const fmtStat=v=>Number.isInteger(v)?String(v):v.toFixed(2).replace(/0$/,'')
const STAMP_PARTS=[['attack','Attack'],['crit','Crit'],['critDamage','Crit Dmg'],['speed','Attack Speed'],['cdr','CDR'],['hpRegen','HP Regen'],['mpRegen','MP Regen']]
const stampParts=b=>STAMP_PARTS.filter(([k])=>b[k]>0).map(([k,label])=>k==='attack'?'+'+b[k]+' Attack':label+' +'+fmtStat(b[k])+'%')
export function passportPanel(s){
  const f=featured(),counts=souvenirCounts(s),bonus=stampBonuses(s)
  const visited=hubs.filter(h=>h.dungeons.some(d=>s.dungeonClears?.[d.id]?.normal)).length
  const claimed=!!s.featuredClaimed?.[daySG()]
  const head='<p>🛂 Passport · Hubs visited '+visited+'/'+hubs.length+' · Country stamps '+bonus.countries+'/'+countries.length+'</p>'+ // v57.04: totals are data-driven (20 hubs / 4 countries / 180 dungeon Souvenirs with Taiwan)
    // v56.27: the header Attack is the ONE Souvenir total (dungeon
    // first clears + airport souvenirs); the count stays dungeon-only
    // dungeon Souvenirs — the airport three are not part of it.
    '<p>🎁 Souvenirs '+counts.total+'/'+(dungeons.length*3)+' · +'+(counts.attack+airportSouvenirAttack(s))+' Attack (Normal +'+SIGNATURE_ATTACK.normal+' · Hard +'+SIGNATURE_ATTACK.hard+' · Chaos +'+SIGNATURE_ATTACK.chaos+')</p>'+
    '<p>🧭 Stamp bonuses · '+(bonus.hubs||bonus.countries?stampParts(bonus).join(' · '):'none yet — master a hub (clear its 3 dungeons on Normal) to earn stamp stats')+'</p>'+
    '<p>★ Today\'s Featured: '+f.name+' · '+f.city+' · Lv. '+f.level+' — +1 bonus chest · '+(claimed?'Claimed':'Not claimed')+'</p>'
  const stamp=(name,on,gold)=>'<span class="seal '+(gold?'gold':on?'earned':'')+'">'+name+(gold?' ✦':'')+'</span>'
  const body=countries.map((c,ci)=>{
    const list=dungeons.filter(d=>d.country===c.id)
    const bag=countryBags.find(b=>b.country===c.id)
    const normal=list.filter(d=>s.dungeonClears?.[d.id]?.normal).length
    const cSouvenirs=list.reduce((n,d)=>n+difficulties.filter(k=>s.dungeonClears?.[d.id]?.[k]).length,0)
    const cAttack=list.reduce((n,d)=>n+difficulties.reduce((m,k)=>m+(s.dungeonClears?.[d.id]?.[k]?SIGNATURE_ATTACK[k]:0),0),0)
    const mastered=hubs.filter(h=>h.country===c.id&&hubMastered(s,h)).length
    const countryOn=stampComplete(s,'country',c.id)
    const hubTotal=hubs.filter(h=>h.country===c.id).length
    // v58.04 (Bug Fixes 1): every country starts COLLAPSED on open (no
    // ' open' on the first country); the collapsed summary itself now
    // carries the scan-friendly totals (Normal dungeons cleared + hubs
    // mastered, both data-driven) and the Normal-clears progress bar,
    // so progress reads without opening the country.
    return '<details data-acc="pp-country"><summary>'+stamp(c.name,countryOn,stampComplete(s,'country',c.id,'chaos'))+' · Souvenirs '+cSouvenirs+'/'+(list.length*3)+' · +'+cAttack+' Attack'+
      ' · '+normal+'/'+list.length+' dungeons cleared · '+mastered+'/'+hubTotal+' hubs mastered'+
      '<span class="retBar"><i style="width:'+Math.round(normal/list.length*100)+'%"></i></span></summary>'+
      '<p>Normal clears '+normal+' / '+list.length+'</p>'+
      '<p>Hub stamps '+mastered+'/'+hubTotal+' · Bag: '+bag.name+(countryOn?' earned ✓':' · at '+list.length+'/'+list.length+' Normal clears')+'</p>'+
      hubs.filter(h=>h.country===c.id).map(h=>{
        const hMaster=hubMastered(s,h),hVisited=!!s.passport?.hubs?.[h.hub]
        const hList=list.filter(d=>d.hub===h.hub)
        // v58.04: hub rows always show their Normal cleared count;
        // 'mastered' appears only when hubMastered (all of the hub's
        // dungeons cleared on Normal), 'visited' is kept as before.
        const hCleared=hList.filter(d=>s.dungeonClears?.[d.id]?.normal).length
        return '<details data-acc="pp-hub-'+c.id+'"><summary>'+stamp(h.city,hMaster,stampComplete(s,'hub',h.hub,'chaos'))+' · '+hCleared+'/'+hList.length+' dungeons cleared'+(hMaster?' · mastered':hVisited?' · visited':'')+'</summary>'+
          hList.map(d=>{
            const r=s.dungeonClears?.[d.id]
            // v58.04: dungeon rows in plain words — full difficulty
            // names, ✓ cleared / — not cleared, Souvenir Attack in
            // brackets. (The dungeon ENTRY panel's modesPips ◆/◇ is a
            // different surface and is untouched.)
            return '<p>'+(d===f?'★ ':'')+d.name+' ·'+difficulties.map(k=>' '+cap(k)+' '+(r?.[k]?'✓':'—')+' (+'+SIGNATURE_ATTACK[k]+')').join(' ·')+(r?' · Rank '+r.bestRank:'')+'</p>'
          }).join('')+'</details>'
      }).join('')+'</details>'
  }).join('')
  const how='<details><summary>How Souvenirs & Stamps work</summary>'+
    '<p>First-clear a dungeon on a difficulty to earn its Souvenir: Normal +'+SIGNATURE_ATTACK.normal+' · Hard +'+SIGNATURE_ATTACK.hard+' · Chaos +'+SIGNATURE_ATTACK.chaos+' Attack — one Souvenir per dungeon per difficulty.</p>'+
    '<p>Visiting a hub stamps it, a plain mark with no reward. Clear all 3 of a hub\'s dungeons on Normal to master it: the hub stamp adds +'+HUB_STAMP_ATTACK+' Attack plus one specialty stat (Crit, Crit Dmg, Attack Speed, CDR, HP Regen or MP Regen, rotating by hub).</p>'+
    '<p>Clear every dungeon in a country on Normal for the country stamp: a bigger stat bundle, plus that country\'s Bag.</p>'+
    '<p>Each international airport also sells one Airport Souvenir (+20 Attack, one-time purchase): it joins the same Souvenir Attack total but is not part of the dungeon Souvenir count.</p>'+
    '<p>Gold ✦ marks full Chaos clears — visual only.</p></details>'
  return glass(head+body+how)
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
// v56.25 (xxRome, Passport & Souvenirs rework, spec section D): the
// results panel restructured into labelled sections inside the SAME
// .expedition skin — header (dungeon — difficulty / rank · time ·
// damage), a rewards block (EXP split kill / first-clear bonus /
// total, then Tuna, then Pien), loot rows with each item's own icon
// and quality colour (the featured bonus chest marked ★ in the list),
// a first-clear banner (Souvenir + any stamp completed by the clear),
// and a collection progress line on every clear. The Return button
// keeps the v52.17 3s countdown (leaveRunDelayed) untouched. The Grind
// variant keeps its own shape under the same skeleton.
const clock=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
const lootRows=(gear,featuredBonus)=>gear.map((o,i)=>'<p>'+(featuredBonus&&i===gear.length-1?'★ ':'')+
  '<img src="'+artPath.equipment(artKey(o))+'" width="30" height="30" alt=""> Lv. '+o.level+' <b class="quality q'+o.quality+'">'+qualities[o.quality]+'</b> '+itemName(o)+'</p>').join('')
const progressLine=s=>{
  if(!s?.dungeonClears)return ''
  const counts=souvenirCounts(s)
  const parts=countries.map(c=>stampComplete(s,'country',c.id)?c.name.replace('South ','')+' ✓':
    c.name.replace('South ','')+' '+hubs.filter(h=>h.country===c.id&&hubMastered(s,h)).length+'/'+hubs.filter(h=>h.country===c.id).length+' hubs')
  return '<p>Souvenirs '+counts.total+'/'+(dungeons.length*3)+' · Stamps: '+parts.join(' · ')+'</p>'
}
export function resultsPanel(g){
  const r=g.run.result,s=g.s
  if(r.grind){
    // v49.17 Grind results: no rank/par — totals earned on kill plus
    // the clear package, under the v56.25 skeleton.
    const boxes=r.boxes??grindBoxes(r.kills||0),nextBox=r.nextBox===undefined?grindNextBox(r.kills||0):r.nextBox
    // v58.07: the Pien breakdown (kills -> steps) rides the same
    // ladder — steps/pienE come from settle; legacy result shapes
    // without them derive both from the run's dungeon + kills.
    const steps=r.steps??grindSteps(r.kills||0),pienE=r.pienE??(byId(g.run.id)?dungeonEntry(byId(g.run.id).level):0)
    return glass(card('Grind clear · '+Math.floor(g.run.time)+'s',
      r.kills+' kills · +'+number(r.xpEarned)+' EXP earned · +'+number(r.tunaEarned)+' Tuna earned (paid on kill)',
      // v56.20: bonus boxes from the total-kills ladder, with the
      // next threshold so the target is visible on the results.
      '<p>'+number(r.kills)+' kills · Boxes '+boxes+' · '+(nextBox?'next at '+number(nextBox)+' kills':'max boxes')+'</p>'+
      '<p>Pien · '+number(r.kills)+' kills → '+steps+' steps · '+pienE+' × (5 + 2 × '+steps+') = '+r.pien+' Pien</p>'+
      lootRows(r.gear,false)+
      '<p>Clear package · '+number(r.tuna)+' Tuna · '+r.pien+' Pien</p>'+progressLine(s))+button('leaveRunDelayed','Return to hub'))
  }
  const d=byId(g.run.id)
  const xpTotal=(r.xpKills||0)+(r.bonus||0)
  return glass(card((d?d.name:'Dungeon')+' — '+cap(g.runDifficulty),'Rank '+r.rank+' · '+clock(g.run.time)+' · Damage taken '+number(g.run.damage),
    '<p>Kill EXP +'+number(r.xpKills||0)+'</p>'+
    (r.first?'<p>First-clear bonus +'+number(r.bonus)+' EXP</p>':'')+
    '<p>EXP total +'+number(xpTotal)+'</p>'+
    '<p>Tuna +'+number(r.tuna)+'</p>'+
    '<p>Pien +'+r.pien+'</p>'+
    (r.gear.length?'<p>Chests ×'+r.gear.length+'</p>'+lootRows(r.gear,r.featuredBonus):'')+
    (r.first&&d?'<p>🎁 First clear! '+signature(d)+' · '+cap(g.runDifficulty)+' · +'+SIGNATURE_ATTACK[g.runDifficulty]+' Attack'+
      (r.hubStamp?'<br>Hub stamp earned — '+r.hubStamp.city+' (+'+HUB_STAMP_ATTACK+' Attack, +'+fmtStat(r.hubStamp.specialty.value)+'% '+r.hubStamp.specialty.label+')':'')+
      (r.bag?'<br>Country stamp earned — '+(countries.find(c=>c.id===d.country)?.name||'')+' · '+r.bag+' added to your bag':'')+'</p>':'')+
    progressLine(s))+button('leaveRunDelayed','Return to hub'))
}

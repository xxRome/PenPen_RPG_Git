import {countries,hubs,dungeons} from '../world/international.js'
import {difficulties,entryLock,signature,featured,byId,daySG,stampComplete} from '../progression/dungeons.js'
import {countryBags,RULES,tunaReward,SIGNATURE_ATTACK} from '../progression/dungeon-numbers.js'
import {itemName,qualities} from '../progression/gear.js'

const button=(action,label,disabled=false)=>'<button data-do="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const glass=body=>'<div class="expedition">'+body+'</div>'
const card=(title,sub,content)=>'<article><strong>'+title+'</strong><p>'+sub+'</p>'+content+'</article>'
const modes=(s,d)=>difficulties.map(k=>s.dungeonClears[d.id]?.[k]?'◆':'◇').join(' ')
const cap=k=>k[0].toUpperCase()+k.slice(1)
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:1})
const star=s=>s.featuredClaimed[daySG()]?'★ Claimed':'★ Bonus chest'
export function dungeonPanel(g){
  const s=g.s,f=featured()
  return glass('<p>'+s.pien+' Pien available · Entry fees are spent on departure. Leave through the first room’s left portal or finish the run. Reloading ends it.</p>'+
    dungeons.filter(d=>d.hub===g.zone.hub).map(d=>{
      const options=difficulties.map(key=>{
        const r=RULES[key],lock=entryLock(s.level,s.dungeonClears,d,key)
        const reason=lock||(s.pien<r.entry?'Need '+(r.entry-s.pien)+' more Pien':'')
        return button('enter:'+d.id+':'+key,(s.dungeonClears[d.id]?.[key]?'✓ ':'')+cap(key)+
          '<small>Par '+r.par/60+' min · '+(r.chests+2)+' drops</small>'+
          '<small>Entry '+r.entry+' · Pays '+r.pien+' Pien</small>'+
          '<small>'+r.chests+(r.chests===1?' chest':' chests')+' · '+number(tunaReward(d.level,r))+' Tuna</small>'+
          (reason?'<small>'+reason+'</small>':''),!!reason)
      }).join('')
      return card('Lv. '+d.level+' · '+d.name+(f===d?' · '+star(s):''),d.boss+' · Best '+(s.dungeonClears[d.id]?.bestRank??'—'),'<section>'+options+'</section>')
    }).join('')+
    '<p>↑ ↓ change lanes. Double jump from the front, ↓ + Jump to drop. Clear each room, then use the right portal in the middle lane.</p>'+
    '<p>Finish within par with less than 25% HP lost to improve one chest. Each difficulty awards EXP and a signature charm (+'+SIGNATURE_ATTACK+' Attack) on first clear.</p>'+
    button('tour','Country Tour · Unavailable',true))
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
            return '<p>'+(d===f?'★ ':'')+d.name+' · '+modes(s,d)+(r?' · Rank '+r.bestRank+' · '+signature(d)+' ×'+difficulties.filter(key=>r[key]).length:'')+'</p>'
          }).join('')+'</details>').join(''))
    }).join('')+'<p>◆ Normal / Hard / Chaos · Visit a hub to stamp it. Clear every dungeon on Normal to earn a country stamp. Each signature charm adds '+SIGNATURE_ATTACK+' Attack. Gold ✦ marks full Chaos clears.</p>')
}
export function resultsPanel(g){
  const r=g.run.result
  return glass(card('Rank '+r.rank+' · '+Math.floor(g.run.time)+'s',number(g.run.damage)+' damage taken · '+number(r.tuna)+' Tuna · '+r.pien+' Pien',
    r.gear.map(o=>'<p>Lv. '+o.level+' '+qualities[o.quality]+' '+itemName(o)+'</p>').join('')+
    (r.featuredBonus?'<p>★ Daily chest included</p>':'')+
    (r.bag?'<p>Country stamp · '+r.bag+'</p>':'')+
    (r.first?'<p>First clear · +'+number(r.bonus)+' EXP · '+signature(byId(g.run.id))+' · '+cap(g.runDifficulty)+' · +'+SIGNATURE_ATTACK+' Attack</p>':''))+button('leaveRun','Return to hub'))
}

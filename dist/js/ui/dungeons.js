import {countries,hubs,dungeons} from '../world/international.js'
import {difficulties,entryLock,signature,featured,byId} from '../progression/dungeons.js'
import {countryBags,RULES} from '../progression/dungeon-numbers.js'
import {itemName,qualities} from '../progression/gear.js'

const button=(action,label,disabled=false)=>'<button data-do="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const glass=body=>'<div class="expedition">'+body+'</div>'
const card=(title,sub,content)=>'<article><strong>'+title+'</strong><p>'+sub+'</p>'+content+'</article>'
const modes=(s,d)=>difficulties.map(k=>s.dungeonClears[d.id]?.[k]?'◆':'◇').join(' ')
export function dungeonPanel(g){
  const s=g.s
  return glass('<p>↑ ↓ change lane on the ground. Use Jump twice from the front. ↓ + Jump drops through a platform. Clear each room, then use the right portal in the middle lane. Leaving or reloading ends the run.</p>'+
    dungeons.filter(d=>d.hub===g.zone.hub).map(d=>{
      const options=difficulties.map(key=>{
        const lock=entryLock(s.level,s.dungeonClears,d,key)
        return button('enter:'+d.id+':'+key,key+'<small>'+ (lock||RULES[key].chests+' gear · '+RULES[key].pien+' Pien')+'</small>',!!lock)
      }).join('')
      return card('Lv. '+d.level+' · '+d.name+(featured()===d?' ★ Featured':''),d.boss+' · '+modes(s,d)+' · Best '+(s.dungeonClears[d.id]?.bestRank??'—'),'<section>'+options+'</section>')
    }).join(''))
}
export function travelPanel(g){
  const s=g.s,c=g.zone.country,b=countryBags.find(b=>b.country===c)
  return glass(card('Country tour','Travel between hubs for free. Clear all local dungeons on Normal to stamp each hub.',
    '<section>'+hubs.filter(d=>d.country===c).map(d=>button('travel:'+d.hub,d.city+'<small>Lv. '+d.level+'+</small>',d.hub===g.zone.hub)).join('')+'</section>')+
    card(b.name,'Country stamp required · Lv. '+b.level+' · '+s.pien+' Pien owned',
    button('exchange','Exchange '+b.cost+' Pien',!s.passport.countries[c]||s.pien<b.cost||s.level<b.level)))
}
export function passportPanel(s){
  const f=featured()
  const stamp=(name,on)=>'<span class="seal '+(on?'earned':'')+'">'+name+'</span>'
  return glass(card('Daily featured dungeon',f.city+' · '+f.name+' · Lv. '+f.level,'')+
    countries.map(c=>{
      const list=dungeons.filter(d=>d.country===c.id)
      const progress=list.filter(d=>s.dungeonClears?.[d.id]?.normal).length
      return card(stamp(c.name,s.passport?.countries[c.id]),'Country tour · '+progress+' / '+list.length+' Normal clears',
        hubs.filter(h=>h.country===c.id).map(h=>'<details><summary>'+stamp(h.city,s.passport?.hubs[h.hub])+'</summary>'+
          list.filter(d=>d.hub===h.hub).map(d=>{
            const r=s.dungeonClears?.[d.id]
            return '<p>'+d.name+' · '+modes(s,d)+(r?' · Rank '+r.bestRank+' · '+signature(d)+' ×'+difficulties.filter(k=>r[k]).length:'')+'</p>'
          }).join('')+'</details>').join(''))
    }).join('')+'<p>◆ Normal / Hard / Chaos · One signature charm per first clear. Earn a stamp by clearing every dungeon in a hub or country on Normal.</p>')
}
export function resultsPanel(g){
  const r=g.run.result
  return glass(card('Rank '+r.rank+' · '+Math.floor(g.run.time)+'s',g.run.damage+' damage taken · '+r.tuna+' Tuna · '+r.pien+' Pien',
    r.gear.map(o=>'<p>Lv. '+o.level+' '+qualities[o.quality]+' '+itemName(o)+'</p>').join('')+
    (r.first?'<p>First clear · +'+r.bonus.toLocaleString('en-US',{maximumFractionDigits:1})+' EXP · '+signature(byId(g.run.id))+'</p>':''))+button('leaveRun','Return to hub'))
}

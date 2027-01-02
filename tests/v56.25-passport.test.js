// v56.25 — Passport & Souvenirs rework (xxRome, spec
// ~/workspace/penpen-quest/passport-rework/SPEC.md): per-difficulty
// Souvenir Attack (5/15/20), stat-bearing Passport stamps derived from
// dungeonClears, the revamped results panel, the accordion Passport
// window, the Ability window's Souvenir/Passport dropdowns, and the
// Guide Book dungeons lesson.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {dungeons,hubs,countries} from '../dist/js/world/international.js'
import {signature,signatureAttack,souvenirCounts,stampBonuses,hubMastered,settle,restoreDungeon} from '../dist/js/progression/dungeons.js'
import {SIGNATURE_ATTACK,countryBags} from '../dist/js/progression/dungeon-numbers.js'
import {values,attackBreakdown} from '../dist/js/progression/progression.js'
import {dungeonPanel,passportPanel,resultsPanel} from '../dist/js/ui/dungeons.js'
import {statsPanel} from '../dist/js/ui/panels.js'
import {lessons,dungeonsLesson} from '../dist/js/world/prom-guide.js'
import {guideCard} from '../dist/js/ui/tutorial-examples.js'
import {tutPanel} from '../dist/js/ui/tutorial-ui.js'

const clears=(list,modes=['normal','hard','chaos'])=>{
  const out={}
  for(const d of list){out[d.id]={bestRank:'S'};for(const m of modes)out[d.id][m]=true}
  return out
}
const fullClears=()=>clears(dungeons)

test('v56.25: Souvenir Attack is per-difficulty (5/15/20), Grind none',()=>{
  assert.deepEqual(SIGNATURE_ATTACK,{normal:5,hard:15,chaos:20})
  assert.equal(signatureAttack({dungeonClears:{}}),0)
  assert.equal(signatureAttack({dungeonClears:{1:{normal:true}}}),5)
  assert.equal(signatureAttack({dungeonClears:{1:{hard:true}}}),15)
  assert.equal(signatureAttack({dungeonClears:{1:{chaos:true}}}),20)
  assert.equal(signatureAttack({dungeonClears:{1:{normal:true,hard:true,chaos:true}}}),40)
  assert.equal(signatureAttack({dungeonClears:{1:{grind:true}}}),0)
  assert.equal(signatureAttack({dungeonClears:fullClears()}),3000) // v58.00 authorized 2027-01-02: 75 dungeons x 40 // v57.04: 60 dungeons x 40 (was 45 x 40 = 1800)
  assert.equal(signature(dungeons[0]),dungeons[0].name+' Souvenir')
  const c=souvenirCounts({dungeonClears:fullClears()})
  assert.deepEqual(c,{normal:75,hard:75,chaos:75,total:225,attack:3000}) // v58.00 authorized 2027-01-02: China adds 15 dungeons per difficulty // v57.04: Taiwan adds 15 dungeons per difficulty
})

test('v56.25: stamp bonuses — hub rotation, country bundle, grand totals',()=>{
  const zero=stampBonuses({dungeonClears:{}})
  assert.deepEqual(zero,{attack:0,crit:0,critDamage:0,speed:0,cdr:0,hpRegen:0,mpRegen:0,hubs:0,countries:0})
  // One mastered hub (global hub 0): +15 Attack, specialty #1 = Crit +2%.
  const one=stampBonuses({dungeonClears:clears(hubs[0].dungeons,['normal'])})
  assert.equal(one.hubs,1);assert.equal(one.attack,15);assert.equal(one.crit,2);assert.equal(one.critDamage,0)
  // Two mastered hubs: specialty #2 = Crit Dmg +4%.
  const two=stampBonuses({dungeonClears:clears([...hubs[0].dungeons,...hubs[1].dungeons],['normal'])})
  assert.equal(two.attack,30);assert.equal(two.crit,2);assert.equal(two.critDamage,4)
  // Visited only (a single Normal clear) is NOT mastery.
  assert.equal(hubMastered({dungeonClears:clears([hubs[0].dungeons[0]],['normal'])},hubs[0]),false)
  // One full country on Normal: 5 hub stamps + the country bundle.
  const my=stampBonuses({dungeonClears:clears(dungeons.filter(d=>d.country===countries[0].id),['normal'])})
  assert.equal(my.countries,1)
  assert.equal(my.attack,125) // 5x15 hub + 50 country
  assert.equal(my.crit,4);assert.equal(my.critDamage,8);assert.equal(my.speed,5);assert.equal(my.cdr,3)
  assert.equal(my.hpRegen,.5);assert.equal(my.mpRegen,.25)
  // Full completion matches the spec's grand totals exactly.
  const all=stampBonuses({dungeonClears:fullClears()})
  assert.deepEqual(all,{attack:625,crit:20,critDamage:36,speed:22,cdr:13,hpRegen:2.25,mpRegen:2.25,hubs:25,countries:5}) // v58.00 authorized 2027-01-02: full completion now spans 25 hubs / 5 countries (rotation continues over the CN hubs, country bundle x5; totals computed through the shipped stampBonuses) // v57.04: full completion now spans 20 hubs / 4 countries (rotation continues: TW hubs take specialties 15-19, country bundle x4)
})

test('v56.25: values() folds stamp bonuses into the combat-stat totals',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  const base=values(g.s)
  g.s.dungeonClears=clears(hubs[0].dungeons,['normal'])
  const v=values(g.s)
  assert.equal(v.attack,base.attack+30) // +15 hub stamp Attack, +15 from 3 Normal Souvenirs x 5
  assert.equal(v.crit,base.crit+2)
  const b=attackBreakdown(g.s)
  assert.equal(b.stamps,15)
  assert.equal(b.signature,15) // 3 Normal Souvenirs x 5
  // A fresh save carries NEITHER breakdown key (v38.33 shape preserved).
  const fresh=attackBreakdown(new Adventure(null,()=>{},dice(3)).s)
  assert.equal('signature' in fresh,false)
  assert.equal('stamps' in fresh,false)
})

test('v56.25: settle() announces a newly completed hub stamp on the result',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage:1001,level:500})
  const hub=hubs[0],last=hub.dungeons[2]
  g.s.dungeonClears=clears(hub.dungeons.slice(0,2),['normal'])
  g.runDifficulty='normal'
  g.run={id:last.id,maxHP:100,time:5,damage:0,kills:0,xp:10}
  settle(g,Date.parse('2027-01-01T00:00:00Z'))
  assert.equal(g.run.result.hubStamp.city,hub.city)
  assert.equal(g.run.result.hubStamp.specialty.key,'crit')
  assert.equal(stampBonuses(g.s).hubs,1)
  // A repeat clear does not re-announce.
  g.run={id:last.id,maxHP:100,time:5,damage:0,kills:0,xp:10}
  settle(g,Date.parse('2027-01-01T00:00:00Z'))
  assert.equal(g.run.result.hubStamp,undefined)
})

test('v56.25: Passport window — header, accordion groups, souvenir rows',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  g.s.dungeonClears=clears(hubs[0].dungeons,['normal'])
  restoreDungeon(g.s)
  const html=passportPanel(g.s)
  assert.match(html,/🛂 Passport · Hubs visited 1\/25 · Country stamps 0\/5/) // v58.00 authorized 2027-01-02: data-driven totals // v57.04: data-driven totals
  assert.match(html,/🎁 Souvenirs 3\/225 · \+15 Attack \(Normal \+5 · Hard \+15 · Chaos \+20\)/) // v58.00 authorized 2027-01-02: 225 dungeon Souvenirs // v57.04: 180 dungeon Souvenirs
  assert.match(html,/🧭 Stamp bonuses · \+15 Attack · Crit \+2%/)
  assert.match(html,/★ Today's Featured: .+ — \+1 bonus chest · Not claimed/)
  assert.equal((html.match(/data-acc="pp-country"/g)||[]).length,5) // v58.00 authorized 2027-01-02: + China accordion group // v57.04: + Taiwan accordion group
  assert.equal((html.match(/data-acc="pp-hub-1000"/g)||[]).length,5)
  assert.match(html,/Normal clears 3 \/ 15/)
  assert.match(html,/Hub stamps 1\/5 · Bag: Batik Weekender · at 15\/15 Normal clears/)
  assert.match(html,/Normal ✓ \(\+5\) · Hard — \(\+15\) · Chaos — \(\+20\) · Rank S/) // v58.04 authorized 2027-01-02: passport dungeon rows in plain words (was 'N +5 ◆ · H +15 ◇ · C +20 ◇'); the Guide Book card example keeps the old pips — a different surface
  assert.match(html,/<details><summary>How Souvenirs & Stamps work<\/summary>/)
  assert.ok(!html.includes('Charm'))
})

test('v56.25: dungeon menu carries exactly one souvenir footer line',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage:1001,level:500})
  g.recalculate();g.load()
  const html=dungeonPanel(g)
  assert.ok(html.includes('<p class="dfoot">First-clear Souvenirs — Normal +5 · Hard +15 · Chaos +20 Attack · Grind: none</p>'))
  assert.ok(!html.includes('Charm'))
})

test('v56.25: results panel — sections, icons, banner, progress line',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage:1001,level:500})
  const hub=hubs[0],last=hub.dungeons[2]
  g.s.dungeonClears=clears(hub.dungeons.slice(0,2),['normal'])
  g.runDifficulty='normal'
  g.run={id:last.id,maxHP:100000,time:402,damage:12340,kills:0,xp:5000}
  settle(g,Date.parse('2027-01-01T00:00:00Z'))
  const html=resultsPanel(g)
  assert.ok(html.includes(last.name+' — Normal'))
  assert.ok(html.includes('Rank S · 6:42 · Damage taken 12,340'))
  assert.ok(html.includes('Kill EXP +5,000'))
  assert.ok(html.includes('First-clear bonus +'))
  assert.ok(html.includes('EXP total +'))
  assert.ok(html.includes('Tuna +'))
  assert.ok(html.includes('Pien +30')) // v58.07 authorized 2027-01-02: Normal payout is level-derived (entry x 5) — this Penang dungeon is E=6, so 30 (was flat 6)
  assert.ok(html.includes('Chests ×1'))
  assert.ok(html.includes('<img src="'))
  assert.ok(html.includes('🎁 First clear! '+last.name+' Souvenir · Normal · +5 Attack'))
  assert.ok(html.includes('Hub stamp earned — '+hub.city+' (+15 Attack, +2% Crit)'))
  assert.ok(html.includes('Souvenirs 3/225 · Stamps: Malaysia 1/5 hubs · Korea 0/5 hubs · Japan 0/5 hubs · Taiwan 0/5 hubs · China 0/5 hubs')) // v58.00 authorized 2027-01-02 // v57.04
  assert.ok(html.includes('data-do="leaveRunDelayed"'))
  assert.ok(!html.includes('Charm'))
})

test('v56.25: results panel — Grind variant and legacy mock shapes survive',()=>{
  const gear=[]
  const grind=resultsPanel({s:{dungeonClears:{}},runDifficulty:'grind',
    run:{id:1010,time:61,damage:0,result:{grind:true,kills:950,boxes:6,nextBox:1175,xpEarned:10,tunaEarned:20,tuna:30,pien:6,gear}}})
  assert.ok(grind.includes('Grind clear'))
  assert.ok(grind.includes('paid on kill'))
  assert.ok(grind.includes('Boxes 6 · next at 1,175 kills'))
  assert.ok(grind.includes('Clear package · 30 Tuna · 6 Pien'))
  // v52.17 defensive mocks: no run.id, no passport, no dungeonClears.
  const old=resultsPanel({s:{},runDifficulty:'normal',
    run:{time:0,damage:0,result:{rank:'S',tuna:1,pien:1,gear:[]}}})
  assert.ok(old.includes('data-do="leaveRunDelayed"'))
  const oldGrind=resultsPanel({s:{},runDifficulty:'grind',
    run:{time:0,damage:0,result:{grind:true,kills:0,xpEarned:0,tunaEarned:0,tuna:0,pien:0,gear:[]}}})
  assert.ok(oldGrind.includes('Boxes 0 · next at 200 kills'))
})

test('v56.25: Ability window — Souvenir/Passport dropdowns in one accordion group',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  g.s.dungeonClears=clears(hubs[0].dungeons,['normal'])
  g.recalculate()
  const html=statsPanel(g)
  assert.equal((html.match(/data-acc="ability"/g)||[]).length,4)
  assert.ok(html.includes('<summary>Souvenir Stats</summary>'))
  assert.ok(html.includes('Normal ×3 · Hard ×0 · Chaos ×0 (of 75 each)')) // v58.00 authorized 2027-01-02: 75 dungeons // v57.04: 60 dungeons
  assert.ok(html.includes('Attack +15 (Normal +5 ea · Hard +15 ea · Chaos +20 ea)'))
  assert.ok(html.includes('<summary>Passport Stats</summary>'))
  assert.ok(html.includes('Hub stamps 1/25 · Country stamps 0/5')) // v58.00 authorized 2027-01-02: data-driven totals // v57.04: data-driven totals
  assert.ok(html.includes('Crit +2%'))
  // Breakdown wording: Souvenirs + Passport stamps; legacy charms keep their name.
  assert.ok(html.includes('+ Souvenirs 15'))
  assert.ok(html.includes('+ Passport stamps 15'))
  assert.ok(html.includes('Attack charms'))
  assert.ok(html.includes('Legacy charms retained'))
  assert.ok(!html.includes('signature charms'))
})

test('v56.25: Guide Book — dungeons lesson is book-only, Promenade list untouched',()=>{
  assert.equal(lessons.length,5)
  assert.equal(dungeonsLesson.id,'dungeons')
  const g=new Adventure(null,()=>{},dice(3))
  g.tutGuideTab=8
  const panel=tutPanel(g,'guidebook')
  assert.equal(panel.title,'Guide Book')
  assert.equal((panel.body.match(/data-acc="gb"/g)||[]).length,9)
  assert.ok(panel.body.includes('9. Dungeons, Souvenirs &amp; the Passport')||panel.body.includes('9. Dungeons, Souvenirs & the Passport'))
  assert.ok(panel.body.includes('First-clear Souvenirs — Normal +5 · Hard +15 · Chaos +20 Attack · Grind: none'))
  const card=guideCard(g,dungeonsLesson)
  assert.ok(card.includes('KOMTAR Tower'))
  assert.ok(card.includes('N +5 ◆ · H +15 ◆ · C +20 ◇ · Rank S'))
  assert.ok(!card.includes('data-do='))
})

test('v56.25: pre-existing saves gain no new fields; legacy charms untouched',()=>{
  const g=new Adventure(null,()=>{},dice(3))
  g.s.dungeonClears=clears(hubs[0].dungeons,['normal'])
  g.s.power=7
  const before=JSON.stringify(Object.keys(g.s).sort())
  restoreDungeon(g.s)
  assert.equal(JSON.stringify(Object.keys(g.s).sort()),before)
  // Legacy Attack Charms still pay +1 Attack each through s.power.
  const b=attackBreakdown(g.s)
  assert.equal(b.charms,7)
  assert.ok(countryBags.length===5) // v58.00 authorized 2027-01-02: + Blue Calico Satchel (China) // v57.04: + Ka-Tsi Market Bag (Taiwan)
})

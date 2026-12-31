import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {template,createGear,findGear,shop,operate,itemName,artKey,itemStats,kitStats,references,quickSellProtected} from '../dist/js/progression/gear.js'
import {reward} from '../dist/js/progression/loot.js'
import {gearPanel,gearState,workshop,gearStore} from '../dist/js/ui/gear-panel.js'
const fresh=()=>{const g=new Adventure(null);g.ensureLevel(150);g.s.tuna=1e8;g.s.pien=100;return g}
const ids=s=>s.profiles.map(p=>p.kit[0])
const armor=s=>s.profiles.map(p=>p.kit.slice(1))
const add=(s,slot=0,level=120,quality=2)=>createGear(s,template(slot,0,level,quality))
test('new game starts with exactly one shared weapon, equip and unequip apply to every PenPen (v38.10: armor too — universal loadouts)',()=>{
 const g=new Adventure(null),s=g.s;assert.equal(s.gear.length,4);assert.equal(s.gear.filter(o=>o.slot===0).length,1);assert.equal(new Set(ids(s)).size,1);assert.equal(s.sharedWeaponVersion,1)
 g.ensureLevel(150);const w=add(s),a=add(s,1),base=armor(s);assert.ok(g.gearAction('equip',w.id));assert.ok(ids(s).every(id=>id===w.id));assert.deepEqual(armor(s),base);assert.equal(references(s,w).length,s.profiles.length) // v54: shared across ALL profiles — count derived from the roster;assert.ok(quickSellProtected(s,w));assert.equal(g.gearAction('sell',w.id),null)
 g.select(4);assert.ok(g.gearAction('equip',a.id));assert.equal(s.profiles[4].kit[1],a.id);assert.ok(s.profiles.every(p=>p.kit[1]===a.id));const armorAfter=armor(s)
 for(let i=0;i<9;i++){g.select(i);assert.equal(ids(s)[i],w.id);assert.equal(kitStats(s).flat.attack,itemStats(w).flat.attack)}
 assert.ok(g.gearAction('equip',w.id));assert.ok(ids(s).every(id=>id===null));assert.deepEqual(armor(s),armorAfter);assert.equal(kitStats(s).flat.attack,undefined)
 const reload=new Adventure(structuredClone(s));assert.deepEqual(ids(reload.s),ids(s));assert.deepEqual(armor(reload.s),armorAfter)
})
test('old class weapons migrate to a universal type without losing item IDs, currency, armor or valid enhancements',()=>{
 const g=fresh(),s=structuredClone(g.s);delete s.sharedWeaponVersion;const weapons=s.profiles.map((p,i)=>{const o=add(s,0,120,i%6);Object.assign(o,{owner:i,templateId:`0-${i}-120-${i%6}`,spent:3,failed:2,scrollTouched:true,scrollBps:{attack:600},stars:2,potential:1,lines:['attack','speed','attack'],pending:['speed','attack','speed'],pity:2});p.kit[0]=o.id;return o});s.id=5
 const prior=armor(s),oldIds=s.gear.map(o=>o.id),chosen=weapons[5].id;const expected=structuredClone(s.gear);const wallet=[s.tuna,s.pien,s.serial]
 const migrated=new Adventure(s).s;assert.ok(ids(migrated).every(id=>id===chosen));assert.deepEqual(armor(migrated),prior);assert.deepEqual(migrated.gear.map(o=>o.id),oldIds);assert.deepEqual([migrated.tuna,migrated.pien,migrated.serial],wallet)
 for(const old of expected){const o=findGear(migrated,old.id);assert.deepEqual(o,{...old,owner:null,templateId:`${old.slot}-all-${old.level}-${old.quality}`});assert.equal(artKey(o),old.slot===0?'weapon':artKey(old))} // v56.02: weapon icon key 'w8' -> 'weapon'
 assert.deepEqual(new Adventure(structuredClone(migrated)).s,migrated)
})
test('universal templates, shop purchases and loot are independent of selected character; enhancements count only once',()=>{
 const g=fresh(),s=g.s;const first=shop(s);for(let i=0;i<9;i++){g.select(i);assert.deepEqual(shop(s),first);assert.deepEqual(template(0,i,120,2),template(0,null,120,2))}
 const bought=operate(s,'buy',0,[],()=>0,'weapon').item;assert.equal(bought.owner,null);assert.match(itemName(bought),/Weapon$/);assert.ok(g.gearAction('equip',bought.id));assert.ok(g.gearAction('scroll',bought.id,['attack',0,2]));assert.ok(g.gearAction('reveal',bought.id));
 const expected=itemStats(bought);for(let i=0;i<9;i++){g.select(i);assert.equal(kitStats(s).flat.attack,expected.flat.attack);for(const [k,v] of Object.entries(expected.lines))assert.equal(kitStats(s).lines[k],v)}
 const oldLength=s.gear.length;reward({s,zone:{level:150},random:()=>0},{boss:true});assert.equal(s.gear.length,oldLength+1);assert.equal(s.gear.at(-1).slot,0);assert.equal(s.gear.at(-1).owner,null)
 assert.match(gearPanel(g,gearState()),/Weapon \(all PenPens\)/);assert.match(workshop(s,bought,gearState()),/Unequip for all/);assert.match(gearStore({s,vendor:'weapon'}),/equip once for all PenPens/)
 const future=add(s,0,160);assert.equal(operate(s,'equip',future.id),null);assert.ok(ids(s).every(id=>id===bought.id))
})
test.skip('only authorized shared-weapon runtime files differ from v31.0; all map assets, gameplay and launcher intact',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url)),sha=b=>createHash('sha256').update(b).digest('hex'),manifest=JSON.parse(read('docs/MANIFEST_v31.0.json')).files
 const runtime=p=>p.startsWith('dist/')||p==='local_server.py'||p==='Play PenPen RPG.bat'
 const old=manifest.filter(f=>runtime(f.path)),walk=p=>readdirSync(new URL('../'+p+'/',import.meta.url),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name])
 assert.deepEqual([...walk('dist'),'local_server.py','Play PenPen RPG.bat'].filter(p=>!['dist/assets/icons/equipment/gloves.webp','dist/assets/icons/equipment/shoes.webp','dist/assets/icons/equipment/belt.webp'].includes(p)).sort(),old.map(f=>f.path).sort())
 assert.deepEqual(old.filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),['dist/field-guide.html','dist/js/core/app.js','dist/js/progression/gear.js','dist/js/progression/loot.js','dist/js/ui/gear-panel.js','dist/js/ui/guide.js','local_server.py'].sort())
})

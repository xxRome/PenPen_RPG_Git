import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {posix,relative,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {artPath} from '../dist/js/core/asset-paths.js'
import {Adventure} from '../dist/js/core/game.js'
import {stages,locals,streetMobs,heroes} from '../dist/js/core/data.js'
import {bosses,activeMapIds} from '../dist/js/world/network.js'
import {catalogue} from '../dist/js/progression/supplies.js'
import {AIRPORT_SOUVENIRS} from '../dist/js/progression/dungeon-numbers.js'
import {moveArt} from '../dist/js/render/battle-art.js'
import {loadArt,mapAssets,sharedAssets} from '../dist/js/render/art-cache.js'
import {coast} from '../dist/js/world/network.js'
import {names,skillArt} from '../dist/js/ui/icons.js'
import {routePanel} from '../dist/js/ui/guide.js'
import {inventory,skillsPanel} from '../dist/js/ui/panels.js'
import {gearPanel,gearState} from '../dist/js/ui/gear-panel.js'
import {defaults,bindingsPanel} from '../dist/js/ui/controls.js'
import {PACK_CLASSES} from '../dist/js/classes/packs.js'
import {fileURLToPath as furl} from 'node:url'
// v54: pack-class asset accounting is DERIVED from the pack manifests —
// each pack contributes its in-pack body sprite + the fx sprites its
// controller references under assets/skills/<slug>/.
const packFx=c=>[...text('js/classes/'+c.slug+'/skills.js').matchAll(new RegExp('assets/skills/'+c.slug+'/[a-z0-9-]+[.]webp','g'))].map(m=>m[0])
const packBody=c=>relative(baseDir,furl(c.bodyAsset))

const root=new URL('../dist/',import.meta.url)
const baseDir=fileURLToPath(root)
const files=new Set(readdirSync(baseDir,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>
  relative(baseDir,join(e.parentPath??e.path,e.name)).replaceAll('\\','/')))
const check=p=>assert.ok(files.has(p),'Missing or wrong-case asset: '+p)
const text=p=>readFileSync(new URL(p,root),'utf8')
const staticPaths=(source,base)=>Array.from(source.matchAll(/(?:\b(?:src|href)\s*=\s*["']([^"']+)["']|url\(\s*["']?([^"')]+)["']?\s*\))/g),m=>m[1]??m[2])
  .filter(p=>!p.startsWith('#')&&!p.startsWith('data:')&&!p.includes('://')&&p!=='./')
  .map(p=>posix.normalize(posix.join(base,p)))
const staticReferences=()=>['index.html','field-guide.html','css/style.css'].flatMap(p=>staticPaths(text(p),posix.dirname(p)))
const expectedImages=()=>new Set([
  ...staticReferences().filter(p=>p.endsWith('.webp')),
  ...heroes.flatMap((_,i)=>[artPath.body(i),artPath.portrait(i),...Array.from({length:8},(_,j)=>artPath.ability(i,j))]),
  // v40.00: blank-background maps (the DTL forks) have NO thumbnail or
  // panorama files by design until the art pass — exempt them here; every
  // other stage still requires both.
  ...stages.flatMap(z=>z.blankBackground?[]:[artPath.thumbnail(z.bg),artPath.panorama(z.bg)]),
  ...[...Object.keys(locals),...Object.keys(streetMobs),...Object.keys(bosses)].map(artPath.enemy),
  ...catalogue.map(o=>artPath.consumable(o.pic)),
  ...AIRPORT_SOUVENIRS.map(v=>artPath.consumable(v.pic)), // v56.27: the 3 airport souvenir icons (dungeon-numbers.js)
  ...moveArt.map(artPath.move),
  ...['hedge','tropics','chest','bench','bicycle','shelter'].map(artPath.scenery),
  artPath.atlas('cast'),
  ...[...text('js/combat/pengy-art.js').matchAll(/"([^"]+\.webp)"/g)].map(m=>'assets/skills/pengy/atelier/'+m[1]),
  'assets/skills/pengy/materials/penthouse-ultimate.webp',
  ...[...text('js/combat/penah-skills.js').matchAll(/['"]([a-z0-9-]+\.webp)['"]/gi)].map(m=>'assets/skills/penah/'+m[1]),
  ...[...text('js/combat/pinkypen-skills.js').matchAll(/['"]([a-z0-9-]+\.webp)['"]/gi)].map(m=>'assets/skills/pinkypen/'+m[1]),
  ...['pengu','pendy','ahpen'].flatMap(name=>[...text('js/combat/'+name+'-skills.js').matchAll(/(assets\/skills\/[^']+\.webp)'/g)].map(m=>m[1])),
  ...[...text('js/combat/pengu-skills.js').matchAll(/['"]([a-zA-Z0-9]+\.webp)['"]/g)].map(m=>'assets/skills/pengu/glacier/'+m[1]), // v38.27: Glacier Brawler pack sprites (bare-filename list in pengu-skills.js)
  // v37.31 cleanup: the two corrupt legacy Ah Pen files that used to be
  // listed here (family-penah.webp, tropical-background.webp) were
  // removed at xxRome's direction — runtime-unused records, restorable
  // from the v37.29 backups.
  ...[...text('js/combat/penman-skills.js').matchAll(/assetUrl\("([^"]+\.webp)"\)/g)].map(m=>'assets/skills/penman/'+m[1]),
  ...[...text('js/combat/capstone.js').matchAll(/load\('([^']+\.webp)'\)/g)].map(m=>'assets/'+m[1]), // v56.39: capstone pack loads every sprite by literal path
  ...heroes.map((_,i)=>artPath.ability(i,8)), // v56.39: the capstone (slot 8) ability icon per hero
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/effects/materials/')).map(([,url])=>url),
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/skills/kujipen/')).map(([,url])=>url), // v37.7: Hehe Big Bang pack assets, registered in sharedAssets
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/shops/')).map(([,url])=>url), // 2026-12-21: storefront artwork pack, registered in sharedAssets
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/platforms/')).map(([,url])=>url), // 2026-12-22: platform top-surface textures, registered in sharedAssets
  ...['top','bottom','hat','gloves','shoes','belt','tuna','pien','scroll','recovery','star','weapon',...heroes.map((_,i)=>'w'+i)].map(artPath.equipment), // v56.02: 'weapon' = the universal banana + avocado icon
  // v43.11: the four Bag icons (artKey() resolves them per bag level)
  // and the per-map prop art zones declare in artAssets (T3's signs,
  // station, gate and PenPens), accounted through mapAssets like the
  // panoramas and enemy skins above.
  ...['bag-plastic','bag-tote','bag-backpack','bag-luggage','bag-katsi','bag-calico'].map(artPath.equipment), // v58.00 authorized 2027-01-02: + Blue Calico Satchel icon (China country Bag) // v57.04: + Ka-Tsi Market Bag icon (Taiwan country Bag)
  // v54: pack body sprites + pack fx sprites, derived per pack above
  // (runtime body copies at characters/bodies/p<id>.webp count via heroes).
  ...PACK_CLASSES.flatMap(c=>[packBody(c),...packFx(c)]),
  ...activeMapIds.flatMap(id=>mapAssets(id).map(([,url])=>url))
])
test('all case-sensitive HTML/CSS and JS import paths resolve',()=>{
  for(const p of staticReferences())check(p)
  for(const p of files)if(p.endsWith('.js')){
    for(const m of text(p).matchAll(/(?:\bfrom\s*|\bimport\s*)['"](\.[^'"]+)['"]/g)){
      check(posix.normalize(posix.join(posix.dirname(p),m[1])))
    }
  }
})
test('all runtime WebP assets accounted for by static and dynamic references',()=>{
  const expected=expectedImages()
  for(const p of expected)check(p)
  assert.deepEqual([...files].filter(p=>p.endsWith('.webp')).sort(),[...expected].sort())
  // v54: the size pin is DERIVED — 1734 non-roster/non-pack assets (the
  // version history below) + the actual roster asset set (body, portrait,
  // 8 ability icons, weapon icon per hero; Pengu/Pengy portraits are
  // distinct files, the rest share the body path) + each pack's own
  // body sprite and fx sprites.
  const rosterAssets=new Set(heroes.flatMap((_,i)=>[artPath.body(i),artPath.portrait(i),...Array.from({length:8},(_,j)=>artPath.ability(i,j)),artPath.equipment('w'+i)]))
  const packAssets=new Set(PACK_CLASSES.flatMap(c=>[packBody(c),...packFx(c)]))
  assert.equal(expected.size,2271+rosterAssets.size+packAssets.size) // v58.01 authorized 2027-01-02: +1 Moutai consumable icon (derived from baijiu) // v58.00 authorized 2027-01-02: +222 China (66 panoramas + 66 thumbnails + 75 placeholder enemy sprites + 6 kitchen icons + sv-pvg + bag-calico + kitchen-cn/rest-cn + 5 PVG shopkeepers) // v57.04: +222 Taiwan (66 panoramas + 66 thumbnails + 75 placeholder enemy sprites + 6 kitchen icons + sv-tpe + bag-katsi + kitchen-tw/rest-tw + 5 TPE shopkeepers) // v56.39: +73 (63 capstone pack sprites + 10 capstone ability icons) // v56.29: +5 net (3 new consumable icons tiger-beer/mango-bingsu/melon-soda, +2 restored Duty Free NPC sprites pen-pen-dutyfree/pen-icn-dutyfree, +1 Japanese Heritage NPC sprite, −1 retired Sweets NPC sprite) // v56.27: +13 net (21 new consumable/souvenir icons, −5 orphaned pool icons d11/d15/f11/f14/f15, −3 removed airport NPC sprites) (history: v56.02: +1 universal weapon icon; fork: +21 Ah Nine
  assert.ok(![...files].some(p=>p.endsWith('.ttf')))
  check('assets/fonts/Nunito_700Bold.woff2');check('assets/fonts/OFL.txt')
  check('assets/fonts/Fredoka_Variable.woff2');check('assets/fonts/OFL-Fredoka.txt') // v50.11 authorized 2026-12-27: Fredoka variable font (DOM UI font) + its OFL license added alongside Nunito (Nunito file kept: canvas-rendered text still uses it)
})
test('actual startup loader requests valid paths after retired scenery removal',async()=>{
  const requests=[]
  const original=globalThis.Image
  globalThis.Image=class {set src(value){requests.push(value)} async decode(){}}
  try{
    const cache=await loadArt(coast),art=cache.art
    assert.ok(art.cast&&art.p0&&art[stages[coast].bg])
    assert.ok(!art[stages[0].bg])
    assert.ok(!('awning' in art)&&!('boardwalk' in art))
    for(const p of requests.filter(p=>!p.startsWith('data:')))check(p)
    assert.deepEqual(new Set(requests),new Set([...sharedAssets(),...mapAssets(coast)].map(([,url])=>url)))
    assert.equal(requests.length,new Set(requests).size)
    assert.equal(requests.filter(p=>p.startsWith('data:')).length,names.length)
  }finally{if(original===undefined)delete globalThis.Image;else globalThis.Image=original}
})
test('all map route menus and all 72 ability icons generate valid paths',()=>{
  const g=new Adventure(null)
  for(const i of Object.keys(stages).map(Number)){
    g.s.stage=i;g.load()
    for(const line of ['NE','CC','DT'])for(const p of staticPaths(routePanel(g,line),'.'))check(p)
  }
  for(let i=0;i<heroes.length;i++){
    g.select(i)
    for(let j=0;j<8;j++)for(const p of staticPaths(skillArt(i,j),'.'))check(p)
    for(const html of [skillsPanel(g,defaults),inventory(g,defaults),gearPanel(g,gearState()),bindingsPanel(g.s,defaults,null,heroes)])
      for(const p of staticPaths(html,'.'))check(p)
  }
})

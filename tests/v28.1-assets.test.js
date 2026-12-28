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
import {moveArt} from '../dist/js/render/battle-art.js'
import {loadArt,mapAssets,sharedAssets} from '../dist/js/render/art-cache.js'
import {coast} from '../dist/js/world/network.js'
import {names,skillArt} from '../dist/js/ui/icons.js'
import {routePanel} from '../dist/js/ui/guide.js'
import {inventory,skillsPanel} from '../dist/js/ui/panels.js'
import {gearPanel,gearState} from '../dist/js/ui/gear-panel.js'
import {defaults,bindingsPanel} from '../dist/js/ui/controls.js'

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
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/effects/materials/')).map(([,url])=>url),
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/skills/kujipen/')).map(([,url])=>url), // v37.7: Hehe Big Bang pack assets, registered in sharedAssets
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/shops/')).map(([,url])=>url), // 2026-12-21: storefront artwork pack, registered in sharedAssets
  ...sharedAssets().filter(([k,url])=>url.startsWith('assets/platforms/')).map(([,url])=>url), // 2026-12-22: platform top-surface textures, registered in sharedAssets
  ...['top','bottom','hat','gloves','shoes','belt','tuna','pien','scroll','recovery','star',...heroes.map((_,i)=>'w'+i)].map(artPath.equipment),
  // v43.11: the four Bag icons (artKey() resolves them per bag level)
  // and the per-map prop art zones declare in artAssets (T3's signs,
  // station, gate and PenPens), accounted through mapAssets like the
  // panoramas and enemy skins above.
  ...['bag-plastic','bag-tote','bag-backpack','bag-luggage'].map(artPath.equipment),
  'js/classes/ah-nine/assets/ah-nine-body.webp', // fork: Ah Nine's own body sprite inside her class pack (runtime copy at characters/bodies/p9.webp is counted via heroes above)
  ...[...text('js/classes/ah-nine/skills.js').matchAll(/(assets\/skills\/ah-nine\/[a-z0-9-]+\.webp)/g)].map(m=>m[1]), // fork: Ah Nine pack fx sprites (fx-dagger / fx-hit-burst for Z, fx-slash-arc for X, fx-railgun-beam for V, fx-gravity-well for B, fx-phase-aura for A, fx-satellite-orb for S, fx-satellite + fx-crash-burst for D, fx-wormhole for C), referenced from her controller like the other packs' scrapes above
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
  assert.equal(expected.size,1847) // fork: +21 Ah Nine (p9 body/portrait path, 8 ability icons, w9 weapon icon, pack body sprite, 10 fx sprites in assets/skills/ah-nine/) // v52.00: +164 international expansion assets (52 panoramas + 52 thumbnails + 60 enemy sprites for the 12 new dungeons — placeholder copies of donor dungeons pending dedicated mob designs) // v50.48: +1 training dummy skin (assets/enemies/training-dummy.webp, via the home zone's artAssets — the Village has no mobs of its own) // v50.36: +1 cement platform tile (assets/platforms/top-cement.webp, registered in sharedAssets for Hougang Village's per-map platform override) // v50.00: +2 Tutorial Promenade assets (panorama + thumbnail for tut-133, via the zone's map assets) // v49.07: +9 international hub NPC scene assets (assets/international/: dungeon-entry-npc, traveller-penpen, passport-office, kitchen-my/kr/jp, rest-my/kr/jp, via hub zone artAssets; the 19 airport NPC sprites were replaced in place, count unchanged) // portal redesign: +1 portal vortex asset (assets/shops/portal-vortex.webp, registered in sharedAssets as portal-vortex) // v47.00 adds 143 panoramas, 143 thumbnails and 165 enemy sprites. // v46.02: partition prop swapped in place (glass-partition.webp -> divider-glassdoor.webp, count unchanged) // v45.06: +1 glass partition prop (assets/airport/glass-partition.webp, registered in T3's zone artAssets) // v45.00: +27 international airport assets (3 Type D panoramas + 3 thumbnails for incheon-airport/haneda-airport/penang-airport, 21 airport props in assets/airport/ via zone artAssets: 15 PenPen shopkeepers + 6 wayfinding signs) // v44.03: +45 NSL Batch 4 assets (9 panoramas + 9 thumbnails for IDs 121-129, 27 enemy skins <bg>-nsl-1/2/boss) // v44.02: +25 NSL Batch 3 assets (5 panoramas + 5 thumbnails for IDs 116-120, 15 enemy skins <bg>-nsl-1/2/boss) // v44.01: +35 NSL Batch 2 assets (7 panoramas + 7 thumbnails for IDs 109-115, 21 enemy skins <bg>-nsl-1/2/boss) // v44.00: +31 NSL Batch 1 assets (6 panoramas + 6 thumbnails for IDs 103-108, 18 enemy skins <bg>-nsl-1/2/boss, 1 portal model assets/shops/portal-nsl.webp registered in sharedAssets) // v43.11: +16 Changi Airport T3 assets (panorama + thumbnail for changi-t3, 9 airport props in assets/airport/ via zone artAssets, 4 Bag icons, 1 Duty-Free Grand Elixir consumable icon) // v43.10: +75 CCL enemy skins (<bg>-ccl-1/2/boss for the 25 CCL combat maps) and -75 retired legacy CCL skins (incl. borrowed/shared keys telok-blangah-*, hawpar*, stadium1, trolley, marketrat, drone — unreferenced once the redo keys landed; net count unchanged) // v43.09: +28 NEL enemy skins (<bg>-nel-1/2/boss for the 10 NEL combat maps — Little India + Chinatown NE have no boss in-game, so 28 not 30) and -25 retired legacy NEL skins (bao, boatspirit, captain, cart, circuit, crab, crabling, delivery, digital, dragon, drain, guardian, jasmine, lantern, medic, mud, patch, pigeon, prata, rail, rivercrab, rooster, ticket, trouble, water — unreferenced once the redo keys landed; trolley/marketrat/drone stay, still used by CCL until its redo); Buangkok panorama replaced in place, no count change // v43.01: +1 Expo EWL rest-house asset (assets/shops/expo-rest-area.webp, registered in sharedAssets as shop-expo-rest) // v43.00: +125 EWL assets (25 panoramas + 25 thumbnails for IDs 77-101, 72 enemy skins <bg>-ewl-1/2/boss — duplicate-station bg slugs take the suffix twice, e.g. tampines-ewl-ewl-1 — and 3 portal models assets/shops/portal-ewl.webp, portal-grab.webp, portal-t3.webp, registered in sharedAssets) // v42.39: +45 DTL West enemy skins (<bg>-west-1/2/boss for the 15 west maps) and -1 retired shared placeholder-cube.webp (the west placeholder skin, unreferenced once every west map has its own pair) // v42.32: +3 locked per-line MRT portal models (assets/shops/portal-nel.webp, portal-ccl.webp, portal-dtl.webp, registered in sharedAssets as portal-nel/portal-ccl/portal-dtl) // v42.31: +1 Bukit Panjang taxi-stand portal asset (assets/shops/bukit-panjang-taxi-stand.webp, registered in sharedAssets as portal-taxi) // v42.29: +1 Bayfront dome rest-house asset (assets/shops/bayfront-dome-rest.webp, registered in sharedAssets as shop-dome) // v42.04: +34 DTL East loop map assets (panoramas + thumbnails for Downtown, Telok Ayer, Chinatown DTL, Fort Canning, Bencoolen, Jalan Besar, Bendemeer, Geylang Bahru, Mattar, MacPherson DTL, Ubi, Kaki Bukit, Bedok North, Bedok Reservoir, Tampines, Upper Changi, Expo — ids 45-61 leave blankBackground; all 32 DTL fork maps live, none blank) // v42.03: +20 DTL West loop map assets (panoramas + thumbnails for Stevens, Botanic DTL, Tan Kah Kee, Sixth Avenue, King Albert Park, Beauty World, Hume, Hillview, Cashew, Bukit Panjang — ids 67-76 leave blankBackground; all 15 West fork maps live, exactly the 17 East fork maps remain blank) // v42.02: +8 DTL batch-1 map assets (panoramas + thumbnails for Bugis, Rochor, Little India DTL, Newton — ids 63-66 leave blankBackground) // v42.00: +2 Promenade DTL map assets (panorama + thumbnail; the matched plaza platform tile replaces top-plaza.webp in place, not an addition) — first fork map to leave blankBackground // v40.02: +1 shared west placeholder skin (assets/enemies/placeholder-cube.webp — one grey cube for every DTL West placeholder mob, species/elite/boss alike) // v40.00: DTL fork rebuild — deleted the 45 v31 DTL enemy skins, 12 sector-5 skins of removed/hub maps (City Hall, Raffles Place, Downtown, Bayfront), legacy telok1/2/5, and 21 panoramas/thumbnails (16 DTL placeholders + Downtown + City Hall + Raffles Place); added 48 fresh-key east enemy files (<bg>-east-1/2/boss, placeholder art under new keys) and 3 telok-blangah files (Telok Blangah re-keyed); the 32 fork maps have no panorama/thumbnail files until the art pass // 2026-12-22: Pengu Glacier Batch 5: +12 D sprites (food ladder, domeTex, auroraSky, crackTex, chunks, spear, sheetLashed/Spirit), -5 retired D-era files (materials/tuna.webp replaced by the food ladder; scenery/ultimate-lv{60,80,100,150}.webp retired with the aurora model; the other legacy Pengu materials stay — the legacy fluid layer still references them) // 2026-12-22: +12 Pengu Glacier Batch 4 sprites (A/S/C: frostField, motes, SFORM walls, wallVein, crackSeal/A, sheetFoamT) // 2026-12-22: +17 Pengu Glacier Batch 3 sprites (V/B: flipper, crown, ringTex, sheets, crackLine/Web, geysers, forms, shards) // 2026-12-22: +2 Pengu Glacier Batch 2 sprites (auroraBand, snow) // 2026-12-22: +12 Pengu Glacier Batch 1 sprites (assets/skills/pengu/glacier/) // 2026-12-22: +16 Ah Pen Batch 8 assets (girl poses + both throw ladders + drumset crash pieces) // 2026-12-22: +42 Penman pack assets (assets/skills/penman/, referenced from penman-skills.js packArt; the 7 sky/cloud duplicates stay as repo materials per the pack register) // 2026-12-22: +17 platform top-surface textures (assets/platforms/) // 2026-12-21: +9 storefront artwork files (assets/shops/) // v37.35 sweep: -1 Pengy icing-swirl (SRC entry loaded it every session, never drawn or composed anywhere) // v37.34 sweep: -4 Kujipen mt2-trail plates (registered in v37.7, never read by any code — falls ghost with their body sprites) // v37.31 cleanup: -3 (2 corrupt retired Ah Pen files removed at xxRome's direction + Pengy's retired penthouse-scenery) // v37.16: +21 Pengy pack sprites (gate/clockCarousel/crystals/cloche/venues etc., referenced from pengy-art.js) // v37.13: +11 Bedroom Barrage assets // v37.11: +16 Ah Pen washer sprites; v37.10: +27 pack sprites (bows/portal/clouds/FX, referenced from ahpen-skills.js); 613 through v37.9 (583 through v36.10, whose count removed the corrupted duplicate Ah Pen body copy; canonical model is characters/bodies/p0.webp)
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

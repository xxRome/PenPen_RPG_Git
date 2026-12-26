// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope excludes the separately verified v30.12 campaign registry, guide and new records.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
const root=new URL('../',import.meta.url)
const later=new Set(['local_server.py','dist/js/world/network.js','dist/js/world/districts.js','dist/js/world/journey.js',...['punggol','sengkang','buangkok','central','serangoon','boonkeng','little','dhoby','quay','chinatown','outram','harbour','harbour-cc','keppel','telok','pasir','labrador','hawpar','kent','onenorth','buona','holland','botanic','bishan','lorong','serangoon-cc','taiseng','macpherson','paya'].flatMap(bg=>[`dist/assets/maps/panoramas/${bg}-panorama.webp`,`dist/assets/maps/thumbnails/${bg}.webp`])])
const sha=buf=>createHash('sha256').update(buf).digest('hex')
test.skip('v30.4.3 only changes Coast runtime art and preserves approved source',()=>{
  const manifest=JSON.parse(readFileSync(new URL('docs/MANIFEST_v30.4.2.json',root)))
  const changed=manifest.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>!later.has(f.path)).filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js'].includes(f.path)).filter(f=>sha(readFileSync(new URL(f.path,root)))!==f.sha256).map(f=>f.path).sort()
  assert.deepEqual(changed,['dist/assets/maps/panoramas/coast-panorama.webp','dist/assets/maps/thumbnails/coast.webp'])
  assert.equal(stages[9].length,3200)
  assert.equal(stages[9].backgroundHeight,1700) // v50.02: SG-regen pilot override (1700 panorama, painted ground)
  assert.deepEqual([...new Set(layout(9).platforms.map(p=>p.y))],[-156,-312,-468])
  assert.equal(sha(readFileSync(new URL('docs/art-reference/punggol-coast-approved.png',root))),
    '667caaa4a24e0ad7a297edff7bf642f1b40e19fc4af6bc94d91852abcf0ba608')
})

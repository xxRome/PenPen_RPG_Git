import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
const root=new URL('../',import.meta.url)
const later=new Set(['local_server.py','dist/js/world/network.js','dist/js/world/districts.js','dist/js/world/journey.js',...['punggol','sengkang','buangkok','central','serangoon','boonkeng','little','dhoby','quay','chinatown','outram','harbour','harbour-cc','keppel','telok','pasir','labrador','hawpar','kent','onenorth','buona','holland','botanic','bishan','lorong','serangoon-cc','taiseng','macpherson','paya'].flatMap(bg=>[`dist/assets/maps/panoramas/${bg}-panorama.webp`,`dist/assets/maps/thumbnails/${bg}.webp`])])
const sha=buf=>createHash('sha256').update(buf).digest('hex')
test('Coast art pilot changes only the two intended runtime assets from v30.4',()=>{
  const manifest=JSON.parse(readFileSync(new URL('docs/MANIFEST_v30.4.json',root)))
  const changed=manifest.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>!later.has(f.path)).filter(f=>sha(readFileSync(new URL(f.path,root)))!==f.sha256).map(f=>f.path).sort()
  assert.deepEqual(changed,['dist/assets/maps/panoramas/coast-panorama.webp','dist/assets/maps/thumbnails/coast.webp'])
  assert.equal(stages[9].length,3200)
  assert.equal(stages[9].backgroundHeight,1800)
  assert.deepEqual([...new Set(layout(9).platforms.map(p=>p.y))],[-156,-312,-468])
})

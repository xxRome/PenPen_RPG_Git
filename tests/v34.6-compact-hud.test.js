import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('compact HUD uses the existing accessible identity button and Family dialog',()=>{
  const html=read('dist/index.html'),app=read('dist/js/core/app.js'),css=read('dist/css/style.css')
  assert.match(html,/<button id="identity"[^>]*aria-label="Family — Choose a PenPen"[^>]*aria-haspopup="dialog"/)
  assert.match(html,/<button id="identity"[\s\S]*?<span id="familyLabel">Family[\s\S]*?<\/button>/)
  assert.match(app,/identity:'classes'/)
  assert.match(css,/#familyLabel\{display:none\}/)
  assert.match(css,/@media \(max-width:1090px\), \(max-height:650px\)\{\s*#party\{display:none\}\s*#familyLabel\{display:block/)
  assert.match(app,/rail\.clientHeight>0&&rail\.scrollHeight>rail\.clientHeight/)
})
test('compact landscape retains every hotbar slot and three control groups',()=>{
  const css=read('dist/css/style.css'),html=read('dist/index.html')
  assert.match(css,/#dock\{bottom:var\(--bar-bottom\);grid-template-columns:auto minmax\(0,1fr\) auto/)
  assert.match(css,/#barStack #hotbar\{--slot:min\(var\(--cell\),calc\(\(100cqw[\s\S]*?grid-template-columns:repeat\(7,var\(--slot\)\);grid-template-rows:repeat\(2,var\(--slot\)\)/)
  for(const id of ['movement','barStack','statusMeters','hotbar','actions','attack','jump','interact'])assert.ok(html.includes(`id="${id}"`),id)
})

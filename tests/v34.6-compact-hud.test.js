import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('compact HUD uses the existing accessible identity button and Family dialog',()=>{
  const html=read('dist/index.html'),app=read('dist/js/core/app.js'),css=read('dist/css/style.css')
  assert.match(html,/<button id="identity"[^>]*aria-label="Change PenPen — Open Family"[^>]*aria-haspopup="dialog"/)
  // v43.02: the familyLabel line now reads "Tap to change class" (the
  // call to action); the button, its aria-label and the Family dialog
  // behaviour are unchanged.
  assert.match(html,/<button id="identity"[\s\S]*?<span id="familyLabel">Tap to change class[\s\S]*?<\/button>/)
  assert.match(app,/identity:'classes'/)
  assert.match(css,/#familyLabel\{display:flex/)
  assert.doesNotMatch(html,/id="party"/)
  assert.doesNotMatch(app,/'party'/)
  assert.match(app,/action\.startsWith\('swap'\)/)
  const family=app.slice(app.indexOf("show('Choose a PenPen'"))
  assert.ok(family.indexOf('+confirm+')>0 && family.indexOf('+confirm+')<family.indexOf('id="detail"'))
  assert.match(css,/classes\] \.menu\{grid-area:2\/2\}/)
  assert.match(css,/classes\] #detail\{grid-area:3\/2\}/)
})
test('compact landscape retains every hotbar slot and three control groups',()=>{
  const css=read('dist/css/style.css'),html=read('dist/index.html')
  assert.match(css,/#dock\{bottom:var\(--bar-bottom\);grid-template-columns:auto minmax\(0,1fr\) auto/)
  assert.match(css,/#barStack #hotbar\{--slot:min\(var\(--cell\),calc\(\(100cqw[\s\S]*?grid-template-columns:repeat\(7,var\(--slot\)\);grid-template-rows:repeat\(2,var\(--slot\)\)/)
  for(const id of ['movement','barStack','statusMeters','hotbar','actions','attack','jump','interact'])assert.ok(html.includes(`id="${id}"`),id)
})

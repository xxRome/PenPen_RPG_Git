// v43.07 (xxRome, from the EWL Expansion chat): mob facing bug — mobs whose
// source art faced RIGHT moved backwards in both directions. Diagnosis:
// renderer.js monster() draws with c.scale(-m.dir,1) (m.dir = sign of the
// mob's velocity), so source art must FACE LEFT in the file. The pre-redo
// originals all face left (rooster, pigeon, marketrat, medic, rail...) — the
// renderer convention is correct and was NOT changed. A visual audit of all
// 265 enemy sprites found 17 right-facing files in the NEW sets only
// (8 DTL redo + 9 EWL); those 17 files were mirror-flipped in place.
// Deliberate pins below (v43.07): the flipped files' sha256, so a future
// regeneration that silently flips one back fails here; and the exempt
// text-bearing sprite, which is never mirror-flipped. Full audit:
// ~/workspace/penpen-quest/dtl-mobs-redo/FACING_AUDIT_v43.07.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const sha=f=>createHash('sha256').update(readFileSync(fileURLToPath(new URL('../dist/assets/enemies/'+f+'.webp',import.meta.url)))).digest('hex')

const FLIPPED={
  // DTL redo set (v42.39/v42.40) — faced right, flipped v43.07
  'beauty-world-west-1':'12ac73777751422b50a93cb41a951882511a8415a8bc27d2412d50c086486482',
  'bedok-north-east-2':'b015ada7ed4c3365acce396f39ec54c21f484664fc67b4a414d16dc8a2c75105',
  'botanic-dtl-west-2':'4c91689bae768d67002131fd000e3c103f2b85b7de16e6be3d4daca83236151a',
  'cashew-west-2':'21c3486f54679416607c6cd532e894df6bad1731b0bd67ea6e18af38356624d5',
  'hillview-west-1':'578ef8fd7b9f6b9884a439f4082abd5300c9841a2d3d2ed3bb07ee17f2944683',
  'hume-west-1':'26dba4c017803e06abc14e933a53c941bb96a5bf78e4e72ed6a80a874805fcb7',
  'hume-west-boss':'40fd6423aaf9d3f47127d74e08e7404b711176cc9a3d382d4ee068b10b6cd331',
  'kaki-bukit-east-1':'b9e7972343d19c90700c0f5b3e865bfc1bf26f980457ad5f942d06c5ffeab6ca',
  // EWL set (v43.00) — faced right, flipped v43.07
  'bugis-ewl-ewl-2':'ae026b558d288b1a67d3d023eef19c983145d13898a539f36e30c3700f730dda',
  'changi-airport-ewl-1':'8c5dc9e8a2497257842cd2f74fa5d293e1f076e4cedc62b0ffa448ce9e8f16d3',
  'dover-ewl-1':'08ab328bd13f225d33787a06a3c9be6be698aa708d6d64047e1846e2cfe481ef',
  'kallang-ewl-2':'3b67bd855ea1df1af7a831f95c1c10eb15d8fd2e5d298c6464cdca4721eb5e12',
  'redhill-ewl-1':'30d7be74f9d0af3ed7d671d0e057a5a6da4c49c6fc87f53a3f02b10eeee63532',
  'tanah-merah-ewl-1':'adb9ebde114673ae581e03bd5e58c1106acff62a698daadbdefc4ed34f11a4b0',
  'tanjong-pagar-ewl-2':'36516f3c2aa089ffad4083e54589c3cbaa27652b35f221f018f23e65555a5679',
  'tanjong-pagar-ewl-boss':'4007085f0b789991e1f242baf414764235dcc156482b62476a001fe7369e5364',
  'tiong-bahru-ewl-1':'02aa3891c7984a05614a4b8ff62c1100113d6c849c68b58dd7f556ec41ee12e3',
}

test('v43.07: the 17 wrong-way sprites stay flipped (sha256 pins)',()=>{
  for(const [f,h] of Object.entries(FLIPPED))assert.equal(sha(f),h,`${f}.webp changed — if regenerated, re-audit its facing (must face LEFT) and update this pin deliberately`)
})

test('v43.07: exempt text-bearing sprite is never mirror-flipped',()=>{
  // expo-east-2 "Uptron Master's Certificate" (v43.05): readable text —
  // mirroring it would reverse the text; a certificate has no facing.
  assert.equal(sha('expo-east-2'),'e05c0c9e9aeef4d6cff351ecda78c13efdca525460293d8cd208823a7868e9c0')
})

test('v43.07: renderer facing convention is unchanged (source art faces LEFT)',()=>{
  const r=readFileSync(fileURLToPath(new URL('../dist/js/render/renderer.js',import.meta.url)),'utf8')
  assert.ok(r.includes('c.scale(-m.dir,1)'),'monster() must keep scale(-m.dir,1) — sprite files are authored facing left against this line')
})

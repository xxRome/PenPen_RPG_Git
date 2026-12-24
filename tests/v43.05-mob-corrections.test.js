// v43.05 (xxRome, from the EWL Expansion chat): two mob asset corrections.
// (1) Simei EWL's Void Nurse (simei-ewl-1.webp) is redrawn per xxRome's
// correction of v43.04: the SingHealth uniform is the GREENISH-BLUE (teal)
// one, and the nurse cap is REMOVED entirely (dark brown ponytail visible);
// dark brown skin, stethoscope with the EW-green disc, clipboard with the
// violet void crack and the glowing violet eye are kept. Art-only swap.
// (2) Expo DTL (61): Species 1 (Expo Exhibition Staff) is redrawn with dark
// brown skin (design otherwise unchanged), and Species 2's exhibition booth
// is REPLACED by a rogue Uptron master's degree certificate — sprite and
// display name ("Uptron Master's Certificate"); the certificate carries the
// school name "Uptron" as readable text, an explicit xxRome override of the
// redo roster's no-letters note for this one sprite. Boss unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {stages} from '../dist/js/world/network.js'

const enemyBytes=f=>statSync(fileURLToPath(new URL('../dist/assets/enemies/'+f+'.webp',import.meta.url))).size

test('v43.05: Expo DTL pair — Species 2 is the Uptron certificate, names/skins pinned',()=>{
  const z=stages[61]
  assert.equal(z.name,'Expo')
  assert.deepEqual(z.species,['Expo Exhibition Staff',"Uptron Master's Certificate"])
  assert.equal(z.boss,'EXPO Hall Colossus') // boss name unchanged
  assert.deepEqual(z.skins,['expo-east-1','expo-east-2']) // skin keys unchanged
  assert.equal(z.guardian,'expo-east-boss')
})

test('v43.05: corrected sprites stay within the normal-mob spec (<=55KB)',()=>{
  for(const f of ['simei-ewl-1','expo-east-1','expo-east-2']){
    const n=enemyBytes(f)
    assert.ok(n>0&&n<=55*1024,`${f}.webp is ${n} bytes`)
  }
  // Simei's pair and boss are untouched by the nurse correction.
  const simei=stages[81]
  assert.equal(simei.species[0],'Void Nurse')
  assert.deepEqual(simei.skins,['simei-ewl-1','simei-ewl-2'])
})

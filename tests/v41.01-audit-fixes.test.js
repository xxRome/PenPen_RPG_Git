import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponBaseAttack} from '../dist/js/progression/gear-numbers.js'
import {mobHP,bossHP,MOB_HP_CHECKPOINTS} from '../dist/js/progression/mob-hp.js'

// v41.01 audit fixes (checklist §A item 1 / §F item 17).
// Spec §2: weapon base = (10 + ItemLv) x Quality rounded HALF-EVEN.
// Every base cell of the spec table (Common..Mythic per bracket):
const SPEC_BASES={1:[11,12,13,15,16,19],10:[20,22,24,27,30,34],20:[30,33,36,40,45,51],30:[40,44,48,54,60,68],40:[50,55,60,68,75,85],50:[60,66,72,81,90,102],60:[70,77,84,94,105,119],80:[90,99,108,122,135,153],100:[110,121,132,148,165,187],120:[130,143,156,176,195,221],140:[150,165,180,202,225,255],150:[160,176,192,216,240,272],160:[170,187,204,230,255,289],180:[190,209,228,256,285,323],200:[210,231,252,284,315,357]}
test('v41.01 spec §2: weapon base matches every spec table cell (round-half-even)',()=>{
  for(const [lv,row] of Object.entries(SPEC_BASES))
    row.forEach((exp,q)=>assert.equal(weaponBaseAttack(+lv,q),exp,`Lv${lv} quality ${q}`))
})

test('v41.01 spec §8: mob HP checkpoints exact, boss = mob x50, HP monotonic Lv1-220',()=>{
  // v55.12 regenerated pin: BOSS_HP_MULTIPLE x60 -> x50 (xxRome,
  // 2026-12-31); the checkpoint table and monotonicity are unchanged.
  for(const [l,hp] of MOB_HP_CHECKPOINTS){
    assert.equal(mobHP(l),hp,`checkpoint Lv${l}`)
    assert.equal(bossHP(l),hp*50,`boss Lv${l}`)
  }
  let prev=0
  for(let l=1;l<=220;l++){
    const hp=mobHP(l)
    assert.ok(hp>=prev,`HP decreased at Lv${l}: ${prev} -> ${hp}`)
    prev=hp
  }
  // The v41.00 bug segment: Lv7 must not exceed Lv10.
  assert.ok(mobHP(7)<mobHP(10))
})

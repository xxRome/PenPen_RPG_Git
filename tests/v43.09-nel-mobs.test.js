// v43.09 (xxRome, from the Redo DTL Mobs chat): NEL mob redo — all 10 NEL
// combat maps get the pairing-rule redo set (satirical human chibi + that
// chibi's own object/entity, shared accent; themed boss), as new per-map
// skin keys <bg>-nel-1/2/boss with v2 art (uniform LEFT facing per the
// v43.07 convention, harder satire pass). Little India NE and Chinatown NE
// are town-combat maps with NO boss in-game, so they gain a pair only.
// Buangkok's panorama is redrawn with its 3 landmarks (Institute of Mental
// Health, Kampong Lorong Buangkok, Sengkang Grand Mall) and its landmarks
// list updated to match. Player models untouched.
import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {stages} from '../dist/js/world/network.js'

const enemyBytes=f=>statSync(fileURLToPath(new URL('../dist/assets/enemies/'+f+'.webp',import.meta.url))).size
const byBg=bg=>stages.find(z=>z&&z.bg===bg)

// [bg, species1, species2, boss|null]
const ROSTER=[
  ['coast','Kiasu Fresh Grad',"Fresh Grad's Laptop Trolley",'Lobang Networking King'],
  ['punggol','Otter Paparazzi Ah Beng',"Beng's Selfie Phone Rig",'Otter Godfather'],
  ['sengkang','LRT Auntie Rusher',"Auntie's Market Trolley",'Compass One Kiasu Queen'],
  ['buangkok','Self-Proclaimed Kampong Chief',"Chief's Prize Siao Rooster",'Grand Siao Emperor of Buangkok'],
  ['central','Queue-Cutter Uncle',"Cutter's Boba Trolley",'Hougang Mall Tai Tai Empress'],
  ['boonkeng','Wet Market Tout Uncle',"Tout's Megaphone Cart",'Bendemeer Market Godfather'],
  ['little','Mustafa 3AM Bargain Hunter',"Hunter's Bursting Suitcase",null],
  ['chinatown','Mahjong Hustler Ah Pek',"Ah Pek's Mahjong Table",null],
  ['quay','Drunk Tourist Bro',"Bro's Cocktail Bucket Cart",'Tipsy Bumboat Captain'],
  ['outram','Chao Keng MC King',"MC King's Wheelchair Throne",'Chao Keng Godfather'],
]

test('v43.09: every NEL combat map carries the redo pair (+ boss where the game has one)',()=>{
  for(const [bg,s1,s2,boss] of ROSTER){
    const z=byBg(bg); assert.ok(z,bg)
    assert.deepEqual(z.species,[s1,s2],bg+' species')
    assert.deepEqual(z.mobs,[bg+'-nel-1',bg+'-nel-2'],bg+' skins')
    if(boss){ assert.equal(z.boss,boss,bg+' boss'); assert.equal(z.guardian,bg+'-nel-boss',bg+' guardian') }
    else assert.ok(z.boss==null,bg+' has no boss')
  }
})

test('v43.09: redo sprites exist and stay within spec (normals <=55KB, bosses <=100KB)',()=>{
  for(const [bg,,,boss] of ROSTER){
    assert.ok(enemyBytes(bg+'-nel-1')<=55*1024,bg+'-nel-1')
    assert.ok(enemyBytes(bg+'-nel-2')<=55*1024,bg+'-nel-2')
    if(boss)assert.ok(enemyBytes(bg+'-nel-boss')<=100*1024,bg+'-nel-boss')
  }
})

test('v43.09: Buangkok landmarks match the redrawn panorama (IMH + Kampong + Sengkang Grand Mall)',()=>{
  assert.deepEqual(byBg('buangkok').landmarks,['Institute of Mental Health','Kampong Lorong Buangkok','Sengkang Grand Mall'])
})

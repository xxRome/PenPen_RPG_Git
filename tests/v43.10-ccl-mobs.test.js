// v43.10 (xxRome, from the Redo DTL Mobs chat): CCL mob redo — all 25 CCL
// combat maps get the pairing-rule redo set (satirical human chibi + that
// chibi's own object/entity, shared accent; themed boss), as new per-map
// skin keys <bg>-ccl-1/2/boss in dist/js/world/circle.js, replacing the
// inconsistent legacy keys (borrowed skins like HarbourFront CCL using
// telok-blangah-*, Pasir Panjang using hawpar*, Bishan using stadium1, and
// the <bg>-sector4/sector5 sets). Shipped art is the V2 pass: harder
// satire, UNIFORM LEFT facing per the v43.07 convention, every sprite
// verified at actual in-game size (72px / boss 137px) on its own panorama.
// Paya Lebar's trio is xxRome's Sunday off-day set (Off-Day Domestic
// Helper / Helper's Picnic Trolley / Off-Day Construction King), replacing
// the postal trio. Stadium's boss is the human beer-belly redo (xxRome:
// the lion-headed captain was out). Bayfront (32) is a mob-free hub and is
// untouched. Player models untouched.
import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {stages} from '../dist/js/world/network.js'

const enemyBytes=f=>statSync(fileURLToPath(new URL('../dist/assets/enemies/'+f+'.webp',import.meta.url))).size
const byBg=bg=>stages.find(z=>z&&z.bg===bg)

// [bg, species1, species2, boss]
const ROSTER=[
  ['harbour-cc','Cable Car Selfie Influencer',"Influencer's Ring-Light Tripod",'Harbour Tai Tai Admiral'],
  ['keppel','Forklift Daredevil',"Daredevil's Forklift",'Keppel Container Colossus'],
  ['telok','Macaque-Feeding Tourist',"Tourist's Banana Crate",'Henderson Macaque Alpha'],
  ['labrador','Ghost-Hunter YouTuber',"Ghost Hunter's Camera Rig",'Fort Cannon Ghost'],
  ['pasir','Wholesale Veggie Auntie',"Auntie's Cabbage Cart",'Wholesale Godfather'],
  ['hawpar','Ten Courts Tour Guide',"Guide's Hell Diorama Cart",'Ten Courts Tiger King'],
  ['kent','NUS Mugger Zombie',"Mugger's Textbook Trolley",'Bell-Curve Professor Acorn'],
  ['onenorth','Startup Hustle Bro',"Hustle Bro's Standing Desk",'Series Z Unicorn CEO'],
  ['buona','Star Vista Busker Diva',"Diva's Speaker Trolley",'Concert Diva Maestro'],
  ['holland','Brunch Influencer',"Influencer's Brunch Cart",'Latte Art Bear Godfather'],
  ['botanic','Orchid Garden Tai Tai',"Tai Tai's Picnic Cart",'Orchid Empress Auntie'],
  ['bishan','Tuition Kid',"Tuition Kid's Book Trolley",'Kiasu Tiger Mum'],
  ['lorong','Kopi Runner',"Runner's Kopi Cart",'Tech Park Landlord King'],
  ['serangoon-cc','NEX Dog Mum',"Dog Mum's Pet Stroller",'NEX Dogfather'],
  ['taiseng','Night-Shift Bread Zombie',"Zombie's Croissant Cart",'Robo-Foreman Overseer'],
  ['macpherson','Ah Beng Mechanic',"Ah Beng's Tyre Cart",'Towkay Mechanic'],
  ['paya','Off-Day Domestic Helper',"Helper's Picnic Trolley",'Off-Day Construction King'],
  ['mountbatten','Carrot Cake Hawker Uncle',"Hawker's Wok Cart",'Old Airport Hawker King'],
  ['stadium','Kallang Roar Football Uncle',"Uncle's Cooler Cart",'Kallang Roar Beer-Belly King'],
  ['nicoll','Mookata Uncle',"Uncle's Mookata Grill Cart",'Golden Mile Disco King'],
  ['promenade','Fountain Wish Uncle',"Uncle's Coin Sack Cart",'Fountain Money God'],
  ['esplanade','Usher Auntie',"Usher's Programme Trolley",'Durian Maestro Forte'],
  ['bras','MIA Groupmate',"MIA's Laptop Trolley",'CHIJMES Wedding Crasher'],
  ['dhoby-cc','Popcorn Hoarder',"Hoarder's Popcorn Trolley",'Plaza Phantom Queue God'],
  ['marina','Marina Bay Jogger Bro',"Bro's Protein Cart",'Marina Tai Tai Leviathan'],
]

test('v43.10: every CCL combat map carries the redo pair + boss under <bg>-ccl keys',()=>{
  for(const [bg,s1,s2,boss] of ROSTER){
    const z=byBg(bg); assert.ok(z,bg)
    assert.deepEqual(z.species,[s1,s2],bg+' species')
    assert.equal(z.boss,boss,bg+' boss')
    assert.deepEqual(z.skins,[bg+'-ccl-1',bg+'-ccl-2'],bg+' skins')
    assert.equal(z.guardian,bg+'-ccl-boss',bg+' guardian')
  }
  assert.equal(byBg('bayfront').boss,undefined) // hub stays mob-free
})

test('v43.10: redo sprites exist and stay within spec (normals <=55KB, bosses <=100KB)',()=>{
  for(const [bg] of ROSTER){
    assert.ok(enemyBytes(bg+'-ccl-1')<=55*1024,bg+'-ccl-1')
    assert.ok(enemyBytes(bg+'-ccl-2')<=55*1024,bg+'-ccl-2')
    assert.ok(enemyBytes(bg+'-ccl-boss')<=100*1024,bg+'-ccl-boss')
  }
})

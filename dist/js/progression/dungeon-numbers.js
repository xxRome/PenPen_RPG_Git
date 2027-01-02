// Type D world pixels. Art is pinned to the collision plane, never camera-relative.
export const PLANE={depth:176,speed:190,rise:124,face:27,lane:.14,run:355,
  gravity:1730,jump:900,double:825,drop:60,width:4000,height:1500,
  floorTop:.849,buffer:50,blend:.16,opacity:.2,hubOpacity:.1}
export const SHOP_CAP=300
export const DUNGEON_HP=3
export const RULES={
  normal:{hp:1,damage:1,elite:[2],density:1,object:.5,chests:1,tuna:1,par:480,weights:[40,30,18,8,3,1]},
  hard:{hp:1.5,damage:1.5,elite:[2,3],density:1.2,object:.55,chests:2,tuna:1.4,par:600,weights:[22,28,26,15,7,2]},
  chaos:{hp:2.5,damage:2.5,elite:[1,2,3],density:1.4,object:.6,chests:3,tuna:2,par:720,weights:[10,20,28,24,13,5]},
  // v49.17 Grind (xxRome, Dungeon Mechanics bundle): a MODE outside the
  // progression chain — unlocks per dungeon after a Chaos clear, pays
  // EXP + Tuna on kill, 50-kill room quota, in-run respawns, and on
  // clear pays the Normal package's tuna with the chest count from
  // the bonus-box ladder (GRIND_BOX_LADDER) and the settle Pien from
  // grindPien() below. No rank, stamps, charms or first-clear chunk.
  grind:{hp:3,damage:3,elite:[1,2,3],density:1.6,object:.6,chests:1,tuna:1,weights:[40,30,18,8,3,1]}
}
// v58.07 (xxRome, Dungeon Pien rework — dungeon-pien-rework/SPEC.md,
// LOCKED): entry and payout are LEVEL-DERIVED, no longer flat RULES
// fields (the old Normal 0/6, Hard 10/14, Chaos 20/30 are gone).
// E = floor(dungeon level / 50) is the dungeon's Normal entry; Hard
// costs 2E and Chaos 3E (mirroring the 1/2/3 chest counts); Grind
// entry stays 0 — it sits outside the ratio, kills are its cost.
// Clear payout on Normal/Hard/Chaos = entry x 5 exactly (net +4x
// entry on a clear; the entry is lost on a fail, as before). Normal
// is no longer free. Anchors: Lv324 E=6 -> 6/30, 12/60, 18/90;
// Lv717 E=14 -> 14/70, 28/140, 42/210.
export const dungeonEntry=level=>Math.floor(level/50)
export const ENTRY_MULT={normal:1,hard:2,chaos:3,grind:0}
export const entryFor=(level,key)=>dungeonEntry(level)*(ENTRY_MULT[key]??1)
export const payoutFor=(level,key)=>entryFor(level,key)*5
export const GRIND_QUOTA=50
// v49.20 (xxRome): Grind mobs respawn a flat 2s after death (regular,
// elite and boss-room adds alike). Campaign respawnWait is separate.
export const GRIND_RESPAWN=2
// v56.20 (xxRome): Grind pack sizes scale x1.3 over the v49.17 counts.
// planeLayout applies this to the whole min() result (the +6 cap term
// and the density term together) — raising either term alone would
// leave the other capping the boost away. Rounded to whole mobs.
export const GRIND_SPAWN_BOOST=1.3
// v56.20 (xxRome): Grind bonus boxes — at settle, TOTAL run kills
// (run.kills, all four rooms) earn gear chests on this ladder instead
// of the flat 1 chest. The gaps escalate: each box costs 25 more
// kills than the previous (+100, +125, +150 ... +300), carried down
// from xxRome's anchors 1,700 -> 9 boxes and 2,000 -> 10.
// NOTE: a bare-minimum clear can land under 200 total kills and earn
// 0 boxes — that is the ladder as written, no clear-guarantee.
// v58.07 (xxRome): the ladder EXTENDS past the old 2,000 cap on the
// same +25 gap growth (+325, +350 ... +475) to 4,800 kills / 17
// steps, and it is now the ONE ladder for BOTH boxes and Pien:
// steps = thresholds reached, boxes = steps, and the settle Pien is
// E x (5 + 2 x steps) — base 5E on any clear, +2E per step, max 39E.
// At 2,000 kills Pien = 25E (Lv324 -> 150; Lv717 -> 350). Kills past
// 4,800 still pay per-kill EXP/Tuna; only the settle reward caps.
export const GRIND_BOX_LADDER=[200,300,425,575,750,950,1175,1425,1700,2000,2325,2675,3050,3450,3875,4325,4800]
export const grindSteps=kills=>GRIND_BOX_LADDER.reduce((n,t)=>n+(kills>=t?1:0),0)
export const grindBoxes=grindSteps
export const grindNextBox=kills=>GRIND_BOX_LADDER.find(t=>kills<t)??null
export const grindPien=(level,kills)=>dungeonEntry(level)*(5+2*grindSteps(kills))
export const RANK={maxDamage:.25,aDamage:.75,aTime:1.5,cTime:2,chaosTop:2}
export const FIRST_XP=.1
// v56.25 (xxRome, Passport & Souvenirs rework): the dungeon first-clear
// reward is a Souvenir, and its Attack is per difficulty (was a flat
// +15 "signature charm"): Normal +5 / Hard +15 / Chaos +20. Per dungeon
// max +40, per country +600, all 135 first clears +1,800. Grind: none.
export const SIGNATURE_ATTACK={normal:5,hard:15,chaos:20}
// v56.27 (xxRome, airport shop cleanup): each international airport
// sells ONE airport souvenir, a permanent collectible whose Attack
// joins the SAME Souvenir total as the dungeon Souvenirs above (it
// is listed separately from the dungeon count — see
// airportSouvenirAttack in dungeons.js). Prices are xxRome's own
// (Penang 500k / Incheon 3M / Haneda 6M Tuna). The Attack value
// (+20, the Chaos-tier value) and the one-time purchase limit are
// the source chat's PROPOSALS, not xxRome rulings. Names follow the
// dungeon pattern (proposal). `airport` is both the airport stage
// id and the country id (1000 MY / 3000 KR / 2000 JP).
export const AIRPORT_SOUVENIR_ATTACK=20
export const AIRPORT_SOUVENIRS=[
  {key:'pen',airport:1000,name:'Penang Airport Souvenir',price:500000,pic:'sv-pen'},
  {key:'icn',airport:3000,name:'Incheon Airport Souvenir',price:3000000,pic:'sv-icn'},
  {key:'hnd',airport:2000,name:'Haneda Airport Souvenir',price:6000000,pic:'sv-hnd'},
  // v57.04 (xxRome, Taiwan expansion): TPE's souvenir is the locked
  // Step 3 item — Mini Taipei 101 at 10,000,000 Tuna (xxRome's price).
  {key:'tpe',airport:4000,name:'Mini Taipei 101',price:10000000,pic:'sv-tpe'},
  // v58.00 (xxRome, China expansion): PVG's souvenir is the locked
  // Step 3 item — Mini Oriental Pearl Tower at 15,000,000 Tuna.
  {key:'pvg',airport:5000,name:'Mini Oriental Pearl Tower',price:15000000,pic:'sv-pvg'}
]
export const airportSouvenir=airportId=>AIRPORT_SOUVENIRS.find(v=>v.airport===airportId)
export const FEATURED={chests:1}
export const tunaReward=(level,rules)=>Math.round(level*60*rules.tuna)
export const BOSS={cast:1.15,delay:2.4,fast:.8,enrage:180,interval:10,step:.02,maxBonus:1,
  damage:38,radius:180,phase:.5,activate:1100}
// v56.21 (xxRome): the intl dungeon bosses run the standard kit —
// Ball / Horizontal (lane sweep) / Vertical (column) on the campaign
// burst-then-rest pattern (progression/boss-attacks.js) — and kit
// hits deal a % of the player's MAX HP per landed hit, replacing the
// old flat BOSS.damage through the threat pipeline. The % is FINAL:
// no threat/mode multiplier, no level term, no enrage multiplier and
// no Defense damage reduction (game.js hurt() kit path). Grind reads
// the Chaos row. Warning time is the campaign base 1.0 s (the global
// floor is 0.8 s). BOSS.cast/delay/fast/phase/damage above are the
// retired pre-kit fields — kept only because the numbers file is the
// historical record; dungeon-boss.js no longer reads them.
export const BOSS_KIT_WARNING=1
export const BOSS_KIT_DAMAGE={
  normal:{ball:10,platform:20,vertical:25},
  hard:{ball:15,platform:25,vertical:30},
  chaos:{ball:20,platform:30,vertical:40},
  grind:{ball:20,platform:30,vertical:40}
}
export const bossKitPct=(key,type)=>(BOSS_KIT_DAMAGE[key]??BOSS_KIT_DAMAGE.normal)[type]
export const ENCOUNTER={tier:3,patrol:220,middle:.5,packGrowth:2,spacing:95,drift:.085,driftRate:.35,rareDrift:.42,rareRate:.72,
  chibiHeight:108,objectHeight:78,bossHeight:170}
// Country stamp rewards. Separate from T3 stock.
// v52.00: a country's Bag level is its finale dungeon's level —
// the expansion rescaled KR/JP, so Hallasan 449 -> 477 and Shiroi
// Koibito 499 -> 557 move with it (Malaysia's 399 is unchanged).
// v58.05 authorized 2027-01-02 (xxRome): Jump removed from every
// country Bag's base stats (was jump:8 on all five) — bags grant no
// Jump, matching the T3 BAGS table in gear-numbers.js.
export const countryBags=[
  {country:1000,level:399,name:'Batik Weekender',attack:20,hp:1500,moveSpeed:15,dropRate:16,tunaGain:18},
  {country:3000,level:477,name:'Bojagi Pack',attack:25,hp:2000,moveSpeed:16,dropRate:18,tunaGain:20},
  {country:2000,level:557,name:'Nishiki Carryall',attack:30,hp:2500,moveSpeed:17,dropRate:20,tunaGain:22},
  // v57.04 (xxRome, Taiwan expansion): Taiwan's Bag is the locked
  // Step 3 Ka-Tsi Market Bag, at the finale dungeon's level (Taroko
  // Gorge 637) like every country Bag; the stat ladder extends the
  // MY -> KR -> JP progression one step. It carries the pack's own
  // bag-katsi icon — the .map below now preserves a per-bag icon
  // (the three earlier Bags keep 'bag-luggage' as shipped).
  {country:4000,level:637,name:'Ka-Tsi Market Bag',attack:35,hp:3000,moveSpeed:18,dropRate:22,tunaGain:24,icon:'bag-katsi'},
  // v58.00 (xxRome, China expansion): China's Bag is the locked
  // Step 3 Blue Calico Satchel, at the finale dungeon's level
  // (Great Wall — Mutianyu 717); the stat ladder extends the
  // MY -> KR -> JP -> TW progression one step, with the pack's
  // own bag-calico icon.
  {country:5000,level:717,name:'Blue Calico Satchel',attack:40,hp:3500,moveSpeed:19,dropRate:24,tunaGain:26,icon:'bag-calico'}
].map(b=>({...b,price:1,icon:b.icon??'bag-luggage'}))

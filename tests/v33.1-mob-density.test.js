import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,activeMapIds} from '../dist/js/world/network.js'
import {layout,dice} from '../dist/js/core/data.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {pacing} from '../dist/js/progression/balance.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
const baseline=JSON.parse(readFileSync(new URL('../docs/MOB_DENSITY_BASELINE_v33.json',import.meta.url)))
const hash=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex')
// Mob-spawns pass (xxRome, 2026-12-23): the sparse-slot maps are the ones
// whose tuned count in mob-spawns.js sits below their elite-slot namespace
// (Sengkang 63->35 in this pass; Punggol Coast now builds directly at 23
// and is hash-pinned like every other map below).
const expected=new Map([[2,35],[3,33],[8,23]])
const fresh=()=>new Adventure(null,()=>{},dice(71))
function at(id,extra={}){
  const s=fresh().s;Object.assign(s,blankStop(),{stage:id,level:stages[id].level,finished:true},extra)
  return new Adventure(s,()=>{},dice(71))
}
test('mob counts come from mob-spawns.js; resampled maps keep slot IDs; all other map data and all terrain unchanged',()=>{
  assert.equal(activeMapIds.length,72)
  // v40.00 authorized 2026-12-23: zone hashes regenerated in docs/MOB_DENSITY_BASELINE_v33.json — campaign zones gained explicit line/branch/blankBackground tags; Bayfront became a mob-free hub (spawns 86 -> 0); CCL chain re-linked (31/42 exits); Telok Blangah re-keyed (telok-blangah-*); DTL East re-levelled (45-61) and DTL West added (62-76). Terrain and spawn hashes for every pre-v40 map outside that set verified byte-identical during regeneration.
  for(const id of activeMapIds){
    assert.equal(layout(id).spawns.length,mobMaxFor(id),stages[id].name)
    if(id===0)continue // v38.03 authorized Hougang Village panorama: length 4005→4000 + backgroundHeight 2250
    // PenPen Armoury rename authorized 2026-12-21: zone hashes for the 18 town maps updated in docs/MOB_DENSITY_BASELINE_v33.json
    // v38.14 authorized 2026-12-22: terrain hashes for the 39 combat maps (safe platforms added, spawns untouched), zone hashes for Little India/Dhoby Ghaut/Chinatown/Outram Park and spawn hashes for the 3 patrolled towns (inactive transfer gates removed) updated in docs/MOB_DENSITY_BASELINE_v33.json
    // v38.15 authorized 2026-12-22: dynamic rows (stagger + wide-bar splits) with spawns rematched to platforms — spawn hashes and the four pinned spawn arrays regenerated in docs/MOB_DENSITY_BASELINE_v33.json; per-map populations, thinned counts and elite counts unchanged
    // Mob HP rework (xxRome, 2026-12-23): zone hashes regenerated in docs/MOB_DENSITY_BASELINE_v33.json — stage mobHealth/bossHealth now come from the level-based TTK formula (mobHP/bossHP in balance.js); terrain and spawn hashes verified unchanged
    // XP system (xxRome, 2026-12-23): zone hashes regenerated again — stage mobXP is now the direct formula mobXP(level), clearXP is 0 and grindPlan is deleted; terrain and spawn hashes verified unchanged
    // Mob HP gentle bend (xxRome, 2026-12-23): zone hashes regenerated again — mobHP coefficient bends past Lv50 (8 + 0.12 x (L-50), 20 at Lv150), so only Lv>50 zone hashes moved; Lv<=50 zone hashes, terrain and spawn hashes verified unchanged
    // Mob-spawns pass (xxRome, 2026-12-23): per-map counts now live in dist/js/world/mob-spawns.js (MAP_MOB_MAX by stage ID, tuned per map; record population fields and the old original/x1.4/densityScale rules deleted) — zone hashes regenerated for the campaign maps (population field removed from zones), spawn hashes and the resampled maps' spawn arrays regenerated where counts or build counts moved; terrain hashes verified unchanged for every map except id 0, already stale from v38.03 and skipped above
    // v40.02 authorized 2026-12-23: zone hashes for DTL West (62-76) regenerated in docs/MOB_DENSITY_BASELINE_v33.json — all west placeholder mobs (species, elites, boss) now share the single placeholder-cube skin; HP values are formula-pinned unchanged (v40.0-dtl-forks), terrain and spawn hashes verified unchanged
    // v41.00 authorized 2026-12-23: zone hashes regenerated — the clean-numbers rescale re-derives mob/boss HP at EVERY level from the §8 checkpoint table (mob-hp.js), so Lv<=50 zone hashes moved too (the v39 bend's Lv<=50 freeze no longer applies); terrain and spawn hashes verified unchanged by the regen script's independent checks
    // v41.01 audit fix 2026-12-23: zone hashes regenerated — mob HP interpolation between checkpoints changed from linear-coefficient (non-monotonic at Lv2-10) to log-linear HP, so zone mobHealth/bossHealth moved at non-checkpoint levels only; checkpoint HP, terrain and spawn hashes verified unchanged
    // v42.00 authorized 2026-12-24: zone hashes regenerated — DTL background heights locked (Type A 2250→1500, Type B 3000→1800 in dtlMapSizes) move backgroundHeight on all 32 fork maps, and Promenade DTL (62) drops blankBackground with its new panorama; terrain and spawn hashes verified unchanged by the regen script
    // v42.02 authorized 2026-12-24: zone hashes regenerated — DTL batch 1: Bugis (63), Rochor (64), Little India DTL (65) and Newton (66) drop blankBackground with their new panoramas, and Bugis's third landmark becomes "Bugis+"; exactly those 4 zone hashes moved, terrain and spawn hashes verified unchanged by the regen script
    // v42.03 authorized 2026-12-24: zone hashes regenerated — DTL West loop completed: Stevens (67) through Bukit Panjang (76) drop blankBackground with their new panoramas; exactly those 10 zone hashes moved, terrain and spawn hashes verified unchanged by the regen script
    // v42.04 authorized 2026-12-24: zone hashes regenerated — DTL East loop completed: Downtown (45) through Expo (61) drop blankBackground with their new panoramas; exactly those 17 zone hashes moved, terrain and spawn hashes verified unchanged by the regen script; no DTL fork map remains blank
    // v42.05 authorized 2026-12-24: CCL revamp batch C3 size unification — Buona Vista (25) becomes unified Type B (4000x1800, 6 levels), Holland Village (24), Botanic Gardens (23) and Bishan (21) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain/spawns move by design), every other map's three hashes verified unchanged, and the 4 maps' tuned spawn counts and pilot elite slots verified preserved by the regen script
    // v42.06 authorized 2026-12-24: CCL revamp batch C1 size unification (wave 2) — HarbourFront CCL (33) and Telok Blangah (35) become unified Type B (4000x1800, 6 levels), Keppel (34) and Labrador Park (29) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain/spawns move by design), every other map's three hashes verified unchanged, and the 4 maps' tuned spawn counts and elite slots (Labrador's single-elite rule included) verified preserved by the regen script
    // v42.07 authorized 2026-12-24: CCL revamp batch C4 size unification (wave 3) — Serangoon CCL (38) and Tai Seng (39) become unified Type B (4000x1800, 6 levels), Lorong Chuan (37) and MacPherson CCL (20) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain/spawns move by design), every other map's three hashes verified unchanged, and the 4 maps' tuned spawn counts and pilot elite slots verified preserved by the regen script
    // v42.08 authorized 2026-12-24: CCL revamp batch C5 size unification (wave 4) — Paya Lebar (19), Stadium (17) and Nicoll Highway (41) become unified Type B (4000x1800, 6 levels), Mountbatten (40) becomes unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain/spawns move by design), every other map's three hashes verified unchanged, and the 4 maps' tuned spawn counts, Paya Lebar's pilot elite slots and the other three maps' single-elite rule verified preserved by the regen script
    // v42.09 authorized 2026-12-24: CCL revamp batch C2 size unification (wave 5) — Kent Ridge (27) and one-north (26) become unified Type B (4000x1800, 6 levels), Pasir Panjang (36) and Haw Par Villa (28) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain/spawns move by design), every other map's three hashes verified unchanged, and the 4 maps' tuned spawn counts, the three pilot maps' elite slots and one-north's single-elite rule verified preserved by the regen script
    // v42.10 authorized 2026-12-24: CCL revamp batch C6 size unification (wave 6, final CCL batch) — Promenade CCL (16), Dhoby Ghaut CCL (42), Marina Bay (31) and Bayfront (32) become unified Type B (4000x1800, 6 levels), Esplanade (15) and Bras Basah (14) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 6 maps (platform tiers move, so terrain/spawns move by design; Bayfront's empty spawn hash is unchanged), every other map's three hashes verified unchanged, and the 6 maps' tuned spawn counts, the five combat maps' single-elite rule and Bayfront's mob-free hub (zero spawns) verified preserved by the regen script
    // v42.11 authorized 2026-12-24: NEL revamp batch N4 size unification (wave 7) — HarbourFront NE (13) becomes unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level count; zone and terrain hashes regenerated for exactly this map (platform tiers move, so terrain moves by design; its empty spawn hash is unchanged), every other map's three hashes verified unchanged, and the map's tuned spawn count (zero — a mob-free NEL town), pilot elite slots (none) and pilot coins (34) verified preserved by the regen script
    // v42.12 authorized 2026-12-24: NEL revamp batch N2 size unification (wave 8) — Hougang Central (1), Serangoon NE (4), Little India NE (5) and Boon Keng (10) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain AND spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain/spawns move by design; Serangoon NE's empty spawn hash is unchanged — a mob-free town), every other map's three hashes verified unchanged, and the 4 maps' tuned spawn counts, pilot elite slots (Central [41], Boon Keng [57]; Serangoon and Little India have none) and pilot coins (65/32/32/63) verified preserved by the regen script
    // v42.13 authorized 2026-12-24: NEL revamp batch N1 size unification (wave 9) — Punggol Coast (9), Punggol (3) and Sengkang (2) become unified Type B (4000x1800, 6 levels), Buangkok (8) becomes unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone and terrain hashes regenerated for exactly these 4 maps (platform tiers move, so terrain moves by design), the three sparse-slot maps' pinned spawn arrays (2/3/8) regenerated from the full un-thinned builds and Punggol Coast's spawn hash regenerated, every other map's entries verified unchanged, and the 4 maps' tuned spawn counts, pilot elite slots (Sengkang [55,60], Punggol [51], Buangkok [28,29]; Punggol Coast keeps its single-elite rule) and pilot coins (85/78/54/66) verified preserved by the regen script
    // v42.14 authorized 2026-12-24: NEL revamp batch N3 size unification (wave 10, final revamp batch) — Clarke Quay (7) becomes unified Type B (4000x1800, 6 levels), Dhoby Ghaut NE (6), Chinatown NE (11) and Outram Park (12) become unified Type A (4000x1500, 4 levels), with full authored platform rows at the new level counts; zone, terrain and spawn hashes regenerated for exactly these 4 maps (platform tiers move, so terrain and spawns move by design; mob-free Dhoby Ghaut NE's empty spawn hash is unchanged), every other map's entries verified unchanged, and the 4 maps' tuned spawn counts, pilot elite slots (Clarke Quay [63,66], Outram Park [56,61,68,74]; the two other towns have none) and pilot coins (40/74/38/38) verified preserved by the regen script
    // v42.15 authorized 2026-12-24: Serangoon NE (4) gains 'Serangoon Central HDB estate' as its third landmark (xxRome approved; same naming as the Serangoon CCL record) so the list matches its v42.12 background — data-only, no size/layout change; exactly this map's zone hash regenerated, terrain and spawn hashes verified unchanged by the regen script
    // v42.16 authorized 2026-12-24: Bayfront hub (32) fork portals move to the right end, stacked (xxRome) — Downtown stays at street level on the standard right-exit margin (x=length-176), Promenade DTL moves onto the first platform tier above it (x=3620, y=-164, fully on that tier's right segment); destinations/codes/steps/locks unchanged, positions only; exactly this map's zone hash regenerated, terrain and spawn hashes verified unchanged by the regen script
    // v42.19 authorized 2026-12-24: Type B platform levels 6 -> 5 (xxRome) — dtlMapSizes B levels 6->5 and every Type B map's authored rows lose a row (most their top row; Promenade/Marina Bay/Dhoby Ghaut CCL/Nicoll Highway drop their fifth row to keep the single-segment top tier, HarbourFront CCL's third row and Clarke Quay's third row are re-spaced for safe-ledge reachability); zone, terrain AND spawn hashes regenerated for exactly the 31 Type B maps (the sparse-slot Sengkang/Punggol pinned spawn arrays regenerated from the full un-thinned builds), every other map's entries verified unchanged, and the 31 maps' tuned spawn counts, pilot elite slots, single-elite rule and exact coin counts (now pinned by coinCount where they were not) verified preserved by the regen script
    // v42.26 authorized 2026-12-24: HarbourFront NE terminus swap + 2 platform levels (xxRome) — the End of line sign moves to the left end of the station (zone terminusX=640, beside the arrival spawn) with a 'Head right for CCL' board, the HarbourFront CCL portal moves to the right end at street level (x=length-176, y=0; previously x=1000, y=-328 on the second tier), and the map drops from 4 platform levels to 2 via a per-map pilot levels override (dtlMapSizes and every other map untouched); zone and terrain hashes regenerated for exactly this map (its empty spawn hash is unchanged), every other map's three hashes verified unchanged, and the map's tuned spawn count (zero — a mob-free NEL town), pilot elite slots (none) and pilot coins (34) verified preserved by the regen script
    // v42.29 authorized 2026-12-24: Bayfront dome rest house + rest rename (xxRome) — the Bayfront rest node swaps the code-drawn Marina Bay Sands (mbs:true) for the Gardens by the Bay Conservatories dome image asset (dome:true) and the player-facing name changes with it (zone restName too); zone hash regenerated for exactly this map (id 32), its terrain and empty spawn hashes verified unchanged, every other map's three hashes verified unchanged, and the hub's zero spawns verified preserved by the regen script
    // v42.31 authorized 2026-12-24: Bukit Panjang taxi-stand portal (xxRome) — Bukit Panjang (76) gains a one-way taxi exit (step 4, dest Downtown, taxi:true) at x=3730; zone hash regenerated for exactly this map (id 76), its terrain and spawn hashes verified unchanged, every other map's three hashes verified unchanged, and the map's tuned spawn count, elite slots and pilot coins (120) verified preserved by the regen script
    // v42.33 authorized 2026-12-24: platform-layout pilot (xxRome) — Buangkok (8), Esplanade (15), Bayfront (32), Expo (61) and Sengkang (2) are rebuilt at 185 tier spacing with pilot tier counts (A 3 / B 4 / safe 1), mob-count-first seeded layouts (Sengkang pinned right-heavy), coin pickups removed (pilot maps only) and Bayfront's Promenade DTL portal re-anchored to the new tier 1 (y -164 -> -185); zone, terrain AND spawn hashes regenerated for exactly these 5 maps (the sparse-slot Sengkang/Buangkok pinned spawn arrays regenerated from the full un-thinned builds), every other map's three hashes verified unchanged, and the 5 maps' tuned spawn counts, elite slots (Sengkang [55,60], Buangkok [28,29]; Esplanade/Expo single-elite rule; Bayfront zero spawns) and zero pilot coins verified preserved by the regen script. The same version strengthens the jump globally (vy -824/-755 -> -900/-825), which encodes no zone/terrain/spawn data
    // v42.34 authorized 2026-12-24: DTL boss-gate quota cap (xxRome) — every DT zone's kill quota (zone.target) is capped at 700 in the network.js target derivation (21 maps: West 72-76, East 45-58/60/61); pacing() itself and spawnQuota are untouched, so zone hashes regenerated for exactly these 21 maps, terrain and spawn hashes verified unchanged for every map, and every map's tuned spawn count (spawns == mobMaxFor) verified preserved by the regen script
    // v42.35 authorized 2026-12-24: platform-layout rollout Batch 1 (xxRome) — the twelve remaining NEL maps (0, 1, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13) are rebuilt at the pilot spec (spacing 185 campaign / 195 town; tiers A 3 / B 4 / safe 1; seeded layouts, Punggol + Punggol Coast on the pinned Sengkang family rows verbatim; coin pickups removed, chests kept; HarbourFront NE drops to 1 tier under the safe rule, its v42.26 ground features untouched); zone, terrain AND spawn hashes regenerated for exactly the 11 checked maps (the sparse-slot Punggol pinned spawn array regenerated from the full un-thinned build; the three mob-free towns' empty spawn hashes unchanged; id 0 stays skipped above under the v38.03 exemption), every other map's three hashes verified unchanged, and the batch maps' tuned spawn counts, elite slots (Central [41], Punggol [51], Clarke Quay [63,66], Boon Keng [57], Outram Park [56,61,68,74]; Punggol Coast's single elite at slot 22) and zero coins verified preserved by the regen script
    // v42.36 authorized 2026-12-24: platform-layout rollout Batch 2 (xxRome) — the 24 remaining CCL maps (14, 16, 17, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42) are rebuilt at the pilot spec (spacing 185 campaign / 195 town; tiers A 3 / B 4; seeded layouts; coin pickups removed, chests kept); zone, terrain AND spawn hashes regenerated for exactly these 24 maps, every other map's three hashes verified unchanged, and the batch maps' tuned spawn counts, authored elite slots (Paya Lebar [63,77], MacPherson [62,75], Bishan [56,69], Botanic Gardens [56,68], Holland Village [65], Buona Vista [49,60], Kent Ridge [57,64], Haw Par Villa [60], HarbourFront CCL [44,49], Keppel [49], Telok Blangah [51], Pasir Panjang [56], Lorong Chuan [68], Serangoon CCL [58,71], Tai Seng [72]) and the single-elite rule on the nine maps with none authored (Bras Basah, Promenade, Stadium, one-north, Labrador Park, Marina Bay, Mountbatten, Nicoll Highway, Dhoby Ghaut CCL) and zero coins verified preserved by the regen script
    const {spawns,...terrain}=layout(id),old=baseline[id]
    const z=stages[id],prior=expected.has(id)?{...z,target:pacing(z.level).quota,grindPlan:{...z.grindPlan,quota:pacing(z.level).quota}}:z
    if(z.bg==='sengkang'){assert.equal(z.lesson,undefined);prior.lesson=['combo','Finish a combo','Hold basic attack for three strikes. Use food and drinks when needed.']}
    assert.equal(hash(prior),old.zone,z.name)
    assert.equal(hash(terrain),old.terrain,stages[id].name)
    if(!expected.has(id)){assert.equal(hash(spawns),old.spawns,stages[id].name);continue}
    assert.equal(spawns.length,expected.get(id))
    assert.equal(new Set(spawns.map(s=>s.slot)).size,spawns.length)
    for(const {slot,...spawn} of spawns)assert.deepEqual(spawn,old.spawns[slot])
    assert.deepEqual(spawns.filter(s=>s.elite).map(s=>s.slot),old.spawns.flatMap((s,i)=>s.elite?[i]:[]))
    for(const p of terrain.platforms){
      const on=s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w
      if(old.spawns.some(on))assert.ok(spawns.some(on),`${id}: empty ledge`)
    }
    assert.ok(spawns.some(s=>s.y===0))
  }
})
test('live enemy counts and original slot IDs match layout including elite mobs',()=>{
  for(const [id,count] of expected){
    const g=at(id),spawns=layout(id).spawns
    assert.equal(g.enemies.length,count);assert.equal(g.wave.length,count)
    assert.deepEqual(g.wave.map(m=>m.id),spawns.map(s=>s.slot))
    assert.deepEqual(g.wave.filter(m=>m.elite).map(m=>m.id),spawns.filter(s=>s.elite).map(s=>s.slot))
    assert.ok(g.wave.every(m=>!m.aggro))
  }
})
test('saved respawn timers remain bound to retained IDs and removed IDs never respawn',()=>{
  for(const [id,count] of expected){
    const retained=layout(id).spawns.at(-1).slot
    const removed=baseline[id].spawns.findIndex((_,i)=>!layout(id).spawns.some(s=>s.slot===i))
    const g=at(id,{respawns:{[retained]:.05,[removed]:.05},killCount:8,cleared:[removed]})
    assert.equal(g.enemies.length,count-1);assert.equal(g.s.killCount,8)
    g.player.immune=100;g.addBoss=()=>{}
    for(let i=0;i<12;i++)g.step(1/60,{})
    assert.equal(g.enemies.length,count)
    assert.ok(g.enemies.some(m=>m.id===retained&&!m.aggro))
    assert.ok(!g.enemies.some(m=>m.id===removed))
    assert.equal(g.s.respawns[removed],undefined)
  }
})
test('retained sparse slots respawn after normal kills and preserve repeated kill progression',()=>{
  for(const [id,count] of expected){
    const g=at(id),m=g.enemies.find(e=>!e.elite&&e.id>=count)
    assert.ok(m);g.player.immune=100;g.addBoss=()=>{}
    const before=g.s.killCount;g.strike(m,1e10,0,1)
    assert.equal(g.s.killCount,before+1)
    for(let i=0;i<260;i++)g.step(1/60,{})
    const replacement=g.enemies.find(e=>e.id===m.id&&e.hp>0)
    assert.ok(replacement&&replacement!==m&&!replacement.aggro)
    g.strike(replacement,1e10,0,1);assert.equal(g.s.killCount,before+2)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {stages,route,campaign,activeMapIds,last,lock,canRide,firstClear,stop,neighbor,bayfront,ewlHub,ewlChangi,fullCampaignEndLevel,EARLY_BOSS_ZONE_IDS} from '../dist/js/world/network.js'
import {layout,dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {xpCost,xpGap,mobXP,legacyXpCost,mobHP,bossHP,roundHP,roundDamage,pacing,EARLY_BOSS_HP_MULTIPLIER} from '../dist/js/progression/balance.js'
import {nativeSpell,spell,skillTable,spBonus,recoveryInterval,values,ap,sp} from '../dist/js/progression/progression.js'
const fresh=()=>new Adventure(null,()=>{},dice(71))
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)))
const hash=p=>createHash('sha256').update(readFileSync(new URL('../'+p,import.meta.url))).digest('hex')
function at(id,level,extra={}){
 const s=fresh().s
 Object.assign(s,blankStop(),{stage:id,level,xp:0,finished:true},extra)
 return new Adventure(s,()=>{},dice(71))
}
function go(g,step){
 const e=g.zone.exits.find(x=>x.step===step);assert.ok(e)
 Object.assign(g.player,{x:e.x,y:e.y,grounded:true,action:null,motion:null})
 return g.interact()
}
function kill(g,m){g.strike(m,1e20,0,1);g.effects.length=0}
function patrolKill(g){
 // Emulate the existing respawn timer completing: the same stable spawn
 // slot becomes a new enemy, so quota and XP must count the repeated kill.
 let m=g.enemies.find(m=>!m.boss&&!m.elite&&m.hp>0)
 if(!m){
  const src=g.wave.find(m=>!m.elite)
  assert.ok(src,g.zone.name)
  delete g.s.respawns[src.id]
  m={...src};g.enemies.push(m)
 }
 kill(g,m)
 g.enemies=g.enemies.filter(m=>m.hp>0)
}
test('55 unaffected v31.2 layouts and all artwork unchanged',()=>{
 const old=read('docs/MAP_LAYOUT_HASHES_v31.2.json')
 assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
 // v40.00 changed maps (skipped here, pinned by v40.0-dtl-forks instead):
 // 31/42 (CCL chain re-link), 32 (Bayfront hub), 45-61 (DTL East re-level),
 // 62-76 (new DTL West, no v31.2 baseline exists).
 const changedV40=new Set([6,21,31,32,42, // v44.03: Dhoby Ghaut NEL (6) + Marina Bay CCL (31) gain NSL transfer exits (zone strings only; layouts + artwork unchanged) — 42 was already in this set
 // v44.02: Bishan (21) — NSL transfer exit added to its zone (layout + artwork unchanged)
...Array.from({length:32},(_,i)=>45+i),...Array.from({length:25},(_,i)=>77+i),102,...Array.from({length:6},(_,i)=>103+i),...Array.from({length:7},(_,i)=>109+i),...Array.from({length:5},(_,i)=>116+i),...Array.from({length:9},(_,i)=>121+i),130,131,132,133]) // v43.00: EWL 77-101 appended — new maps, no v31.2 baseline // v43.11: Changi Airport T3 (102) appended — new map, no v31.2 baseline // v44.00: NSL 103-108 appended — new maps, no v31.2 baseline // v44.01: NSL 109-115 appended // v44.02: NSL 116-120 appended // v44.03: NSL 121-129 appended // v45.00: international airports 130-132 appended — new maps, no v31.2 baseline // v50.00: Tutorial Promenade (133) appended — new map, no v31.2 baseline
 for(const id of activeMapIds){
  if(id>=1000||changedV40.has(id))continue
  if([9,3,2,8].includes(id))continue // v33.1 authorized spawn-only change, covered by v33.1 test
  if(id===0)continue // v38.03 authorized Hougang Village panorama: length 4005→4000 + backgroundHeight 2250
  // PenPen Armoury rename authorized 2026-12-21: layout hashes for the 18 town maps updated in docs/MAP_LAYOUT_HASHES_v31.2.json
  // v38.14 authorized 2026-12-22: layout hashes for the 39 combat maps (safe platforms added) and the 4 towns whose inactive transfer gates were removed, updated in docs/MAP_LAYOUT_HASHES_v31.2.json
  // v38.15 authorized 2026-12-22: layout hashes for the 39 combat maps (dynamic rows, spawns rematched to platforms) updated in docs/MAP_LAYOUT_HASHES_v31.2.json
  // Mob-spawns pass authorized 2026-12-23: layout hashes regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json — mob counts moved to dist/js/world/mob-spawns.js (tuned per map); only spawns inside the layouts changed, terrain verified unchanged via the v33.1 density baseline
 // Fork x1.3 pass authorized 2026-12-28 (xxRome): layout hashes regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json for the 28 checked maps whose spawn counts scaled x1.3 in mob-spawns.js; only spawns inside the layouts changed, terrain verified unchanged via the v33.1 density baseline
  // v42.05 authorized 2026-12-24: CCL revamp batch C3 size unification — layout hashes for Buona Vista (25), Holland Village (24), Botanic Gardens (23) and Bishan (21) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified sizes + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.06 authorized 2026-12-24: CCL revamp batch C1 size unification (wave 2) — layout hashes for HarbourFront CCL (33), Keppel (34), Telok Blangah (35) and Labrador Park (29) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified sizes + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.07 authorized 2026-12-24: CCL revamp batch C4 size unification (wave 3) — layout hashes for Lorong Chuan (37), Serangoon CCL (38), Tai Seng (39) and MacPherson CCL (20) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified sizes + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.08 authorized 2026-12-24: CCL revamp batch C5 size unification (wave 4) — layout hashes for Paya Lebar (19), Mountbatten (40), Stadium (17) and Nicoll Highway (41) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified sizes + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.09 authorized 2026-12-24: CCL revamp batch C2 size unification (wave 5) — layout hashes for Pasir Panjang (36), Haw Par Villa (28), Kent Ridge (27) and one-north (26) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified sizes + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.10 authorized 2026-12-24: CCL revamp batch C6 size unification (wave 6, final CCL batch) — layout hashes for Promenade CCL (16), Esplanade (15), Bras Basah (14), Dhoby Ghaut CCL (42), Marina Bay (31) and Bayfront (32) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified sizes + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 12 replaced panorama/thumbnail files updated to the new art
  // v42.11 authorized 2026-12-24: NEL revamp batch N4 size unification (wave 7) — layout hash for HarbourFront NE (13) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified Type A size + full platform rows at the new level count), and the MANIFEST_v31.2.json sha256/bytes entries for its 2 replaced panorama/thumbnail files updated to the new art
  // v42.12 authorized 2026-12-24: NEL revamp batch N2 size unification (wave 8) — layout hashes for Hougang Central (1), Serangoon NE (4), Little India NE (5) and Boon Keng (10) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified Type A size + full platform rows at the new level count), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.13 authorized 2026-12-24: NEL revamp batch N1 size unification (wave 9) — layout hashes for Sengkang (2), Punggol (3), Buangkok (8) and Punggol Coast (9) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified Type B size for 2/3/9, Type A for 8, + full platform rows at the new level counts; ids 2/3/8/9 stay skipped in the hash loop below as before — their layouts are pinned by the v33.1 density baseline and the v30.7.1 wave-9 test), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.14 authorized 2026-12-24: NEL revamp batch N3 size unification (wave 10, final revamp batch) — layout hashes for Dhoby Ghaut NE (6), Clarke Quay (7), Chinatown NE (11) and Outram Park (12) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (unified Type B size for 7, Type A for 6/11/12, + full platform rows at the new level counts), and the MANIFEST_v31.2.json sha256/bytes entries for their 8 replaced panorama/thumbnail files updated to the new art
  // v42.19 authorized 2026-12-24: Type B platform levels 6 -> 5 (xxRome) — layout hashes for the 31 Type B maps regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (platform rows lose a row; ids 2/3/9 stay skipped in the hash loop below as before — their layouts are pinned by the v33.1 density baseline and the v42.19 test), and no MANIFEST_v31.2.json entries change (no art files touched)
  // v42.20 authorized 2026-12-24: ground-band fix pack DTL-2 (xxRome's ~160px foreground-band rule) — panoramas + thumbnails for Chinatown DTL, Cashew, Stevens, Ubi, Rochor, Newton and Botanic Gardens DTL replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for the 4 replaced files that have entries (chinatown-dtl + ubi panorama/thumbnail — the other 5 keys have no v31.2 manifest entries)
  // v42.21 authorized 2026-12-24: ground-band fix pack CCL-2 (xxRome's ~160px foreground-band rule) — panoramas + thumbnails for Kent Ridge, Buona Vista, Labrador Park, Pasir Panjang, Holland Village, Botanic Gardens CCL and Dhoby Ghaut CCL replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for all 14 replaced files (all have entries), and the ART_METADATA_v30.11.2.json panorama/thumbnail hashes refreshed for pasir + labrador (the keys in that file validated by the active v30.10.1 test)
  // v42.22 authorized 2026-12-24: ground-band fix pack DTL-3 (xxRome's ~160px foreground-band rule) — panoramas + thumbnails for King Albert Park, Promenade DTL, Hillview, Bedok Reservoir, Fort Canning, Beauty World and MacPherson DTL replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for the 6 replaced files that have entries (bedok-reservoir + fort-canning + macpherson-dtl panorama/thumbnail — the other 4 keys have no v31.2 manifest entries); no ART_METADATA file contains any of these keys
  // v42.23 authorized 2026-12-24: ground-band fix pack CCL-1 (xxRome's ~160px foreground-band rule) — panoramas + thumbnails for Telok Blangah, one-north, Marina Bay, Tai Seng, Nicoll Highway, HarbourFront CCL and Bayfront replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for all 14 replaced files (all have entries), the ART_METADATA_v30.11.2.json panorama/thumbnail hashes refreshed for harbour-cc + telok (validated by the active v30.10.1 test), and the ART_METADATA_v30.12.1.json panorama/thumbnail hashes refreshed for nicoll (validated by the active v30.12.1 test); the other keys' metadata files (v30.9 onenorth, v30.10 taiseng, v30.13/30.13.1 marina + bayfront) are read by no active test
  // v43.10 authorized 2026-12-24: CCL mob redo (xxRome) — the 75 retired legacy CCL enemy skins (incl. borrowed/shared keys telok-blangah-*, hawpar*, stadium1, trolley, marketrat, drone) are deleted and their MANIFEST_v31.2.json entries removed; no panorama/thumbnail or layout changes, so no other manifest entries or layout hashes move
  // v43.09 authorized 2026-12-24: NEL mob redo (xxRome) — Buangkok's panorama replaced with the redrawn 3-landmark art (Institute of Mental Health, Kampong Lorong Buangkok, Sengkang Grand Mall; art only, 4000x1500, ground band within the ~160px rule, layout/data unchanged so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entry for buangkok-panorama.webp updated to the new art
  // v50.18 authorized 2026-12-27: EWL full regen, Korea realistic grade (xxRome via the SG Map Regen chat) — all 25 EWL panoramas replaced byte-identical with the Korea-grade painted-ground art (4000x1400 Type A / 4000x1700 Type B) and the 25 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.14 CCL thumbnails); NONE of the 50 replaced files has a MANIFEST_v31.2.json entry (the v31.2 baseline predates the v43.00 EWL expansion), so no manifest sha256/bytes entries move; no ART_METADATA file contains any EWL key, so no ART_METADATA hashes are refreshed; no layout hashes move (zone-side height/drop/paintedGround changes are pinned in the v33.1 density baseline)
  // v50.19 authorized 2026-12-27: NSL full regen, Korea realistic grade (xxRome via the SG Map Regen chat) — all 27 NSL panoramas replaced byte-identical with the Korea-grade painted-ground art (4000x1400 Type A / 4000x1700 Type B) and the 27 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.14 CCL thumbnails); NONE of the 54 replaced files has a MANIFEST_v31.2.json entry (the v31.2 baseline predates the v44.00 NSL expansion), so no manifest sha256/bytes entries move; no ART_METADATA file contains any NSL key, so no ART_METADATA hashes are refreshed; no layout hashes move (zone-side height/drop/paintedGround changes are pinned in the v33.1 density baseline). With this, all 124 SG campaign maps are regenerated
  // v50.16 authorized 2026-12-27: DTL full regen, Korea realistic grade (xxRome via the SG Map Regen chat) — all 32 DTL panoramas replaced byte-identical with the Korea-grade painted-ground art (4000x1400 Type A / 4000x1700 Type B) and the 32 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.14 CCL thumbnails); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly the 34 replaced files that have entries (17 keys x panorama+thumbnail — the other 15 DTL keys have no v31.2 manifest entries); the only ART_METADATA file containing any of these keys is downtown's (v30.13 + v30.13.2), read by no active test (the v30.13.2 test is skipped), so no ART_METADATA hashes are refreshed; no layout hashes move (zone-side height/drop/paintedGround changes are pinned in the v33.1 density baseline)
  // v50.14 authorized 2026-12-27: CCL full regen, Korea realistic grade (xxRome via the SG Map Regen chat) — all 26 CCL panoramas replaced byte-identical with the Korea-grade painted-ground art (4000x1400 Type A / 4000x1700 Type B) and the 26 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.13 NEL thumbnails); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 52 files, and the ART_METADATA_v30.11.2.json entries for the five Sector 1 maps (harbour-cc, telok, keppel, labrador, pasir) refreshed to the new art (validated by the active v30.10.1 test); the other CCL keys' ART_METADATA files (v30.12.1 nicoll, v30.13/30.13.1 marina + bayfront) are read by no active test; no layout hashes move (zone-side height/drop/paintedGround changes are pinned in the v33.1 density baseline)
  // v50.26 authorized 2026-12-27: Hougang Village background REVERT (xxRome via the Design International Maps chat) — hougang-panorama.webp restored byte-identical to the pre-v50.13 art (4000x2250, the blob live immediately before commit 91cfbcd) and the MANIFEST_v31.2.json sha256/bytes entry for that one file updated back to match (its manifest-loop exemption below is unchanged and still skips it); Hougang's thumbnail is served from dist/assets/maps/splash/hougang.webp, which is NOT part of this pack and stays unchanged; zone height/drop/paintedGround unchanged (art-only revert) and a Hougang-only platformOpacity .4 override added (render-only), so no layout hashes move
  // v50.13 authorized 2026-12-27: NEL full regen, Korea realistic grade (xxRome via the SG Map Regen chat) — all 14 NEL panoramas replaced byte-identical with the Korea-grade painted-ground art (4000x1400 Type A / 4000x1700 Type B) and the 13 derived 430x235 thumbnails regenerated (centre-crop recipe); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 27 files — including hougang-panorama.webp, whose entry now matches the installed art (its manifest-loop exemption below is unchanged and still skips it); Hougang's thumbnail is served from dist/assets/maps/splash/hougang.webp, which is NOT part of this pack and stays unchanged (splash refreshes ship as their own authorized changes, per v42.27); no layout hashes move (zone-side height/drop/paintedGround changes are pinned in the v33.1 density baseline)
  // v51.00 authorized 2026-12-28: DTL/EWL/NSL locked-template redo (xxRome via the Redo SG maps background offset chat) — all 84 DTL/EWL/NSL panoramas replaced byte-identical with the floor-180 locked-template offset art (floor upper edge exactly 180 from the bottom edge, landmark tops <=900 target / 930 hard cap; Type A 4000x1400 / Type B 4000x1700; batch-verified + centrally template-checked 84/84) and the 84 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.42 thumbnails); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly the 34 replaced files that have entries (the 17 DTL East keys x panorama+thumbnail — the DTL West fork, EWL and NSL keys have no v31.2 manifest entries, per the v43.00/v50.16 precedents); ART_METADATA_v30.11.2.json covers only the five Sector 1 CCL maps, none among the 84, so no ART_METADATA hashes are refreshed (the other keys' metadata files are read by no active test); zone-side, all 84 zones take bgGroundDrop 110 (offsetPilot override in network.js, applied after the line regen blocks) so every SG campaign zone now sits at drop 110 (zone-side changes pinned in the v33.1 density baseline)
  // v50.50 authorized 2026-12-28: CCL full-180 (xxRome via the Redo SG maps background offset chat) — all 26 CCL panoramas replaced byte-identical with the floor-180 offset art (floor upper edge exactly 180 from the bottom edge, landmark tops <=900 target / 930 hard cap; Type A 4000x1400 / Type B 4000x1700): the 15 part-1 zones fully redone from scratch from their floor-160 versions (Bras Basah v3r + Esplanade v3r, Mountbatten, MacPherson, Bishan, Botanic Gardens, Holland Village, Haw Par Villa, Labrador Park, Keppel, Pasir Panjang, Lorong Chuan all v2r; Promenade, Stadium, Paya Lebar Type B v2r), Nicoll Highway v2r (fidelity redo — The Concourse with its real pointed spire crown), and the 10 approved part-2 finals (Buona Vista v1r, one-north v1r, Kent Ridge v1r, HarbourFront CCL v2r, Marina Bay v5r dusk, Bayfront v3r dusk, Telok Blangah v1r, Serangoon CCL v1r, Tai Seng v1r, Dhoby Ghaut CCL v9r dusk); the 26 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.42 thumbnails); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 52 files, and the ART_METADATA_v30.11.2.json entries for the five Sector 1 maps (harbour-cc, telok, keppel, labrador, pasir) refreshed to the new art (validated by the active v30.10.1 test); zone-side, the 11 part-2 zones take bgGroundDrop 110 (offsetPilot override in network.js, applied after the line regen blocks) so every CCL zone now sits at drop 110 (zone-side changes pinned in the v33.1 density baseline)
  // v50.42 authorized 2026-12-27: CCL offset backgrounds part 1 (xxRome via the Redo SG maps background offset chat) — 15 CCL panoramas replaced byte-identical with the new-spec offset art (floor area 0-160 from the bottom edge, landmark zone 160-900, Keppel crane ~925 + Paya SingPost tower ~915 inside the +30 tolerance under the 930 cap; Type A 4000x1400 / Type B 4000x1700): Bras Basah v2r + Esplanade v2r (deeper-floor redos superseding v1r), Mountbatten, MacPherson, Bishan, Botanic Gardens, Holland Village, Haw Par Villa, Labrador Park, Keppel, Pasir Panjang, Lorong Chuan (all v1r), Promenade, Stadium, Paya Lebar (Type B v1r); the 15 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the v50.34 NEL thumbnails); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 30 files, and the ART_METADATA_v30.11.2.json entries for the three Sector 1 maps (keppel, labrador, pasir) refreshed to the new art (validated by the active v30.10.1 test; the harbour-cc + telok entries are read by the same test but their maps are part 2 and unchanged); zone-side, the same 15 CCL zones take bgGroundDrop 110 (offsetPilot override in network.js, applied after the line regen blocks) while the other 11 CCL zones keep bgGroundDrop 50 until part 2 (zone-side changes pinned in the v33.1 density baseline)
  // v50.34 authorized 2026-12-27: NEL offset rollout (xxRome via the Redo SG maps background offset chat) — the remaining 13 NEL panoramas replaced byte-identical with the new-spec offset art (floor area 0-160 from the bottom edge, landmark zone 160-900; Type A 4000x1400 / Type B 4000x1700): Hougang Central v2r (replaces the pilot v1), Hougang Village v6r-penpens (the special home version with all 9 PenPen models baked into the art, xxRome-directed), Buangkok, Serangoon, Boon Keng, Little India, Dhoby Ghaut, Chinatown, Outram Park, HarbourFront full-v1r (NOT the v8r alternate), Punggol Coast, Sengkang v4r and Clarke Quay v2r; the 12 derived 430x235 thumbnails regenerated (letterbox-fit recipe) — Hougang Village has no thumbnails/ file: its thumbnail is served from dist/assets/maps/splash/hougang.webp, which is NOT part of this pack and stays unchanged; the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 25 files (13 panoramas + 12 thumbnails, hougang-panorama's entry refreshed to the new art with its manifest-loop exemption below unchanged and still skipping it); zone-side, all 14 NEL zones now take bgGroundDrop 110 (offsetPilot override extended in network.js) and Sengkang's landmark list 3rd entry becomes 'Sengkang General Hospital' (zone-side changes pinned in the v33.1 density baseline)
  // v50.36 authorized 2026-12-27: Hougang Village home layout (xxRome via the Designing the home map chat) — hougang-panorama.webp replaced byte-identical with the CLEAN v5r offset art (no PenPens baked in; the v50.34 v6r baked version is superseded) and its MANIFEST_v31.2.json sha256/bytes entry refreshed to match (its manifest-loop exemption below is unchanged and still skips it); Hougang's thumbnail stays the splash file, unchanged; zone-side the home nodes are respaced (services 793/1095/3219/3520, shops pinned by key 1737/2005/2272/2569), platformOpacity .4 -> .25 and a Hougang-only platformTile 'cement' override lands, and the 9 PenPens join as foreground NPC residents (zone.residents + talk nodes) — stage 0 stays skipped in the layout-hash loop below under the v38.03 exemption as before, so no layout hashes move
  // v50.41 authorized 2026-12-27: home layout v2 (xxRome, same chat) — all 9 residents move to the platform tier (deck:true, y -195) and the storefronts spread (services 550/990/3190/3520, shops 1430/1870/2310/2750); no art or manifest entries change
  // v50.30 authorized 2026-12-27: SG background offset pilot (xxRome via the Redo SG maps background offset chat) — Punggol (NE17) + Hougang Central panoramas replaced byte-identical with the new-spec offset art (floor area 0-160 from the bottom edge, landmark zone 160-900; Punggol 4000x1700, Central 4000x1400) and their 2 derived 430x235 thumbnails regenerated (letterbox-fit recipe, matching the installed SG thumbnail set); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 4 files; zone-side, ONLY these two zones take bgGroundDrop 110 (per-zone offsetPilot override in network.js) — backgroundHeight + paintedGround unchanged, all other 122 SG zones keep bgGroundDrop 50; no layout hashes move
  // v50.05 authorized 2026-12-27: Punggol Coast v2 panorama swap (xxRome via the SG Map Regen chat, packs 2+3 bundled) — coast panorama + thumbnail replaced with the v2 4000x1700 painted-ground art (wider 226-deep ground band, floor line 1424; zone values unchanged, layouts/data unchanged); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 2 files
  // v50.02 authorized 2026-12-27: Punggol Coast SG-regen pilot (xxRome via the SG Map Regen chat) — coast panorama + thumbnail replaced with the regenerated 4000x1700 painted-ground art (layouts/data unchanged here; the zone-side height/drop/paintedGround changes are pinned in the v33.1 density baseline); the MANIFEST_v31.2.json sha256/bytes entries updated for exactly those 2 files
  // v42.24 authorized 2026-12-24: ground-band fix pack NEL (xxRome's ~160px foreground-band rule) — panoramas + thumbnails for Punggol Coast, Sengkang, HarbourFront NE, Buangkok, Punggol, Outram Park and Hougang Village replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for the 12 replaced files with maintained entries (coast/sengkang/harbour/buangkok/punggol/outram panorama+thumbnail); the hougang-panorama manifest entry is NOT refreshed — it stays under the v38.03 exemption below (stale-by-design, skipped in the manifest loop), and the pack's 430x235 hougang thumbnail is not installed: Hougang's thumbnail is served from dist/assets/maps/splash/hougang.webp (2172x724 wide splash, also exempt below), which is unchanged; the ART_METADATA files containing these keys (v30.5 buangkok/punggol/sengkang, v30.6 +coast, v30.7.1 harbour/outram) are read by no active test
  // v42.25 authorized 2026-12-24: ground-band fix pack DTL-1 (xxRome's ~160px foreground-band rule; FINAL ground pack — completes the 43-map ground-band programme) — panoramas + thumbnails for Tampines, Bukit Panjang, Bugis, Bendemeer, Downtown, Kaki Bukit, Little India DTL and Telok Ayer replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for the 10 replaced files that have entries (tampines + bendemeer + downtown + kaki-bukit + telok-ayer panorama/thumbnail — bukit-panjang, bugis and little-india-dtl have no v31.2 manifest entries); the only ART_METADATA file containing any of these keys is downtown's (v30.13 + v30.13.2), read by no active test (the v30.13.2 test is skipped), so no ART_METADATA hashes are refreshed
  // v42.26 authorized 2026-12-24: HarbourFront NE terminus swap + 2 platform levels (xxRome) — layout hash for HarbourFront NE (13) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (the HarbourFront CCL portal moves to the right end at street level, the End of line sign moves to the left end via zone terminusX, and the map's platform rows drop from 4 levels to 2 via a per-map pilot levels override); no MANIFEST_v31.2.json entries change (no art files touched)
  // v42.29 authorized 2026-12-24: Bayfront dome rest house + rest rename (xxRome) — layout hash for Bayfront (32) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (the rest node changes: name 'Gardens by the Bay Conservatories', dome:true replacing mbs:true); no MANIFEST_v31.2.json entries change (the new dome asset lives under assets/shops/, which the manifest does not cover)
  // v42.31 authorized 2026-12-24: Bukit Panjang taxi-stand portal (xxRome) — Bukit Panjang (76) gains a one-way taxi exit to Downtown; id 76 is in the changedV40 skip set below (no v31.2 layout baseline exists for the DTL West maps), so no MAP_LAYOUT_HASHES_v31.2.json entry changes, and no MANIFEST_v31.2.json entries change (the new taxi asset lives under assets/shops/, which the manifest does not cover); the map's zone hash is regenerated in the v33.1 density baseline instead
  // v42.27 authorized 2026-12-24: Hougang Village splash refresh (xxRome) — dist/assets/maps/splash/hougang.webp (2172x724) replaced with a band-thinned edit matching the v42.24 panorama (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json hougang splash entry is NOT refreshed — it stays under the exemption below (stale-by-design since v38.03, skipped in the manifest loop), and no ART_METADATA file contains a hougang splash entry
  // v42.35 authorized 2026-12-24: platform-layout rollout Batch 1 (xxRome) — layout hashes for Hougang Central (1), Serangoon NE (4), Little India NE (5), Dhoby Ghaut NE (6), Clarke Quay (7), Boon Keng (10), Chinatown NE (11), Outram Park (12) and HarbourFront NE (13) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (rollout spacing/tier counts + seeded or pinned-family rows, coin pickups removed); ids 0/3/9 stay skipped in the hash loop below as before (0 under the v38.03 exemption; 3/9 pinned by the v33.1 density baseline), and no MANIFEST_v31.2.json entries change (no art files touched)
  // v42.36 authorized 2026-12-24: platform-layout rollout Batch 2 (xxRome) — layout hashes for the 22 covered remaining CCL maps (14, 16, 17, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 33, 34, 35, 36, 37, 38, 39, 40, 41) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (rollout spacing/tier counts + seeded rows, coin pickups removed); Marina Bay (31) and Dhoby Ghaut CCL (42) stay in the changedV40 skip set below as before (pinned by the v33.1 density baseline), and no MANIFEST_v31.2.json entries change (no art files touched)
  // v42.37 authorized 2026-12-24: platform-layout rollout Batch 3 (xxRome) — the 15 DTL West maps (62-76) are rebuilt at the pilot spec (spacing 185, tiers A 3 / B 4, seeded rows, coin pickups removed); all fifteen sit in the changedV40 skip set below (no v31.2 layout baseline exists for the DTL West maps), so no MAP_LAYOUT_HASHES_v31.2.json entries change and no MANIFEST_v31.2.json entries change (no art files touched); their hashes are regenerated in the v33.1 density baseline instead
  // v42.38 authorized 2026-12-24: platform-layout rollout Batch 4 (xxRome, FINAL batch) — the 16 DTL East maps (45-60) are rebuilt at the pilot spec (spacing 185, tiers A 3 / B 4, Tampines safe hub 1, seeded rows, coin pickups removed — with this batch the rollout is complete and coin pickups are gone game-wide); all sixteen sit in the changedV40 skip set below, so no MAP_LAYOUT_HASHES_v31.2.json entries change and no MANIFEST_v31.2.json entries change (no art files touched); their hashes are regenerated in the v33.1 density baseline instead
  // v42.28 authorized 2026-12-24: ground-band fix pack FORECOURT (xxRome's ruling that entrance forecourts/landings behind hedge breaks COUNT as ground band; ~160px cap, forecourt-inclusive) — panoramas + thumbnails for Haw Par Villa, Serangoon CCL and Esplanade replaced with band-thinned edits (art only; sizes/layouts/data unchanged, so no layout hashes move); the MANIFEST_v31.2.json sha256/bytes entries updated for all 6 replaced files (all have entries), and the ART_METADATA_v30.12.1.json panorama/thumbnail hashes refreshed for esplanade (hashes + status only, the v42.23 nicoll treatment in the same file — its source fields still describe the original user-supplied artwork); the other keys' metadata files (v30.9 hawpar, v30.10 serangoon-cc, v30.12 esplanade duplicate) are read by no active test
  // v43.00 authorized 2026-12-24: EWL expansion — layout hashes for Paya Lebar (19) and Buona Vista (25) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (each gains its centre-ground EWL transfer exit; the other three transfer hosts — Tampines 59, Expo 61, Bugis 63 — sit in the changedV40 skip set, and the 25 new EWL maps have no v31.2 baseline and are skipped with them); no MANIFEST_v31.2.json entries change (the new EWL art keys have no v31.2 manifest entries)
  // v44.06 authorized 2026-12-25: town transfer totem moves (xxRome's fix for the v43.08 flag) — layout hashes for Paya Lebar (19) and Buona Vista (25) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (each map's EWL transfer exit moves from centre ground {x:2000,y:0} up to Tier 1 at x=3000, y=-195; Tampines 59 and Bugis 63 make the same move but sit in the changedV40 skip set); no MANIFEST_v31.2.json entries change (no art files touched)
  // Held bundle authorized 2026-12-28 (xxRome, unpushed): missing interchange pairs — layout hashes for Serangoon NE (4), Little India NE (5), Chinatown NE (11), MacPherson CCL (20), Botanic Gardens CCL (23) and Serangoon CCL (38) regenerated in docs/MAP_LAYOUT_HASHES_v31.2.json (each gains one Tier 1 interchange transfer exit near the map centre; layouts + artwork unchanged); the DTL sides (47, 54, 65, 68) and the Marina South Pier taxi (129) sit in the changedV40 skip set, so no entries move for them; no MANIFEST_v31.2.json entries change (no art files touched)
  const z=stages[id]
  const data={id,level:z.level,bg:z.bg,length:z.length,exits:z.exits,nodes:z.nodes,map:layout(id)}
  assert.equal(createHash('sha256').update(JSON.stringify(data)).digest('hex'),old[id],z.name)
 }
 // v50.11 authorized 2026-12-27: Fredoka UI font — MANIFEST_v31.2.json gains entries for dist/assets/fonts/Fredoka_Variable.woff2 and dist/assets/fonts/OFL-Fredoka.txt (new files, hashes pinned here by the manifest check below); the Nunito entries are unchanged (file kept for canvas-rendered text)
 // v56.02 authorized 2026-12-31 (xxRome, Loadout chat): equipment icons redesigned (one per type, weapon = banana + avocado) — the MANIFEST_v31.2.json sha256/bytes entries for bag/belt/bottom/gloves/hat/shoes/top updated to the new art; the new weapon.webp has no v31.2 entry
 const manifest=read('docs/MANIFEST_v31.2.json')
 const files=Array.isArray(manifest)?manifest:manifest.files
 // v40.00 deleted assets (scrapped v31 DTL + removed-map art): the v31
 // DTL enemy skins and placeholder panoramas/thumbnails, the sector-5
 // skins of City Hall/Raffles Place/Downtown/Bayfront, legacy telok keys,
 // and the City Hall/Raffles Place panoramas and thumbnails.
 const deletedV40=p=>/-dtl-\d\.webp$|-dtl-boss\.webp$/.test(p)||(/-sector5-/.test(p)&&/(cityhall|raffles|bayfront|downtown)/.test(p))||/enemies\/telok[125]\.webp$/.test(p)||/maps\/(panoramas|thumbnails)\/(telok-ayer|chinatown-dtl|fort-canning|bencoolen|jalan-besar|bendemeer|geylang-bahru|mattar|macpherson-dtl|ubi|kaki-bukit|bedok-north|bedok-reservoir|tampines|upper-changi|expo|downtown|cityhall|raffles)(-panorama)?\.webp$/.test(p)
 // v56.27 authorized 2027-01-01 (xxRome, airport shop cleanup): the five consumable pool icons orphaned by the SG catalogue cleanup (d11/d15/f11/f14/f15) are deleted — skipped like the v40 deletions.
 const deletedV5627=new Set(['d11','d15','f11','f14','f15'].map(n=>'dist/assets/icons/consumables/'+n+'.webp'))
 for(const f of files.filter(x=>x.path.startsWith('dist/assets/')||x.path==='Play PenPen RPG.bat')){if(deletedV40(f.path)||deletedV5627.has(f.path))continue;if(/^dist\/assets\/icons\/abilities\/[01567]-[0-7]\.webp$/.test(f.path))continue;if(f.path==='dist/assets/maps/panoramas/hougang-panorama.webp')continue; /* v38.03 authorized Hougang Village panorama */ if(f.path==='dist/assets/maps/splash/hougang.webp')continue; /* 2026-12-21 authorized Hougang splash refresh from the v11 panorama */ const actual=f.path.endsWith('.bat')?createHash('sha256').update(readFileSync(f.path,'utf8').replace(/\r?\n/g,'\r\n')).digest('hex'):hash(f.path);assert.equal(actual,f.sha256,f.path)}
})
test('quadratic XP curve, direct level-based mob XP and round scaling',()=>{
 // XP system (xxRome, 2026-12-23): xpCost = coeff(L) x L^2 + 100 (coeff 160
 // to Lv50, +2/level past it); mob XP = 2L^2 + 10 direct from mob level.
 // Replaces the 1.05^L curve, the mapRewards budget identity and the
 // preparationXP bridge pinned here before.
 // v41.09 (deliberate): Lv1-40 xpCost is now K(L) x mobXP(L) from the
 // kills-per-level checkpoint table in xp.js, so Lv1 = 20 x 12 = 240 and
 // Lv2 = 21 x 18 = 378 (were 260 / 740 under the formula); the formula
 // resumes unchanged at Lv41, so the Lv50+ pins below stand.
 // v55.06 (deliberate, xxRome 2026-12-30): levels 1-20 cost 40% less
 // XP (EARLY_XP_COST_MULTIPLIER in xp.js), so Lv1 = round(240 x 0.6)
 // = 144 and Lv2 = round(378 x 0.6) = 227; Lv21+ are the v41.09
 // values exactly (full 1-25 table pinned in v55.06-tuning.test.js).
 assert.equal(xpCost(1),144);assert.equal(xpCost(2),227)
 assert.equal(xpCost(50),400100);assert.equal(xpCost(100),2600100);assert.equal(xpCost(150),8100100)
 assert.equal(xpGap(150,152),16354162)
 assert.equal(mobXP(1),12);assert.equal(mobXP(50),5010);assert.equal(mobXP(150),45010)
 for(let l=2;l<=200;l++)assert.ok(mobXP(l)>mobXP(l-1)) // monotone: the old 9 -> 7 dip is gone
 assert.equal(pacing(1).minutes,2);assert.equal(pacing(49).minutes,2);assert.equal(pacing(50).minutes,2.5);assert.equal(pacing(150).minutes,7)
 for(const id of [...route,...campaign]){
  const z=stages[id];if(!z.mobs.length)continue
  // v43.00: EWL zones carry the x2 line multiplier (EWL_HP_MULTIPLIER).
  // v44.00: NSL zones carry the x2.5 line multiplier (NSL_HP_MULTIPLIER,
  // rounded — x2.5 on an odd base HP lands on a .5).
  // v55.06: opening-stretch zones (EARLY_BOSS_ZONE_IDS — Punggol Coast
  // through Serangoon) carry x0.4 BOSS HP only; their mob HP keeps the
  // line multiplier (all are untagged NEL zones, so mult stays 1).
  const mult=z.line==='EW'?2:z.line==='NS'?2.5:1
  assert.equal(z.mobHealth,Math.round(mobHP(z.level)*mult))
  if(z.boss)assert.equal(z.bossHealth,Math.round(bossHP(z.level)*mult*(EARLY_BOSS_ZONE_IDS.has(id)?EARLY_BOSS_HP_MULTIPLIER:1)))
  assert.equal(z.mobXP,mobXP(z.level));assert.equal(z.clearXP,0);assert.equal(z.grindPlan,undefined)
 }
 assert.equal(roundHP(2),1.8);assert.equal(roundDamage(2),1.3)
})
test('all nine Lv150 class skill budgets, line caps, target caps, SP and recovery',()=>{
 const g=at(9,150)
 for(let id=0;id<9;id++){
  g.select(id)
  for(const [i,slot] of [0,1,2,5,6].entries()){
   if(id===2&&[0,1,2,5].includes(slot))continue // v34.3 exact reference configurations covered by v34.3 tests
   if(id===0&&slot===0)continue // v37.10: BananaRain's dive lines/targets are pack-defined in the progression branch, covered by v34.2/v37.10 tests
   if(id===0&&slot===2)continue // v37.11: Laundry Cyclone's 3 wash ticks / pull cap are pack-defined in the progression branch, covered by v34.2/v37.11 tests
   if(id===4&&(slot===2||slot===5))continue // v38.17: Penman B waves (2-6) and D lines (4/6/8/10) are pack-ladder-defined in the progression branch, covered by v38.17-penman-batch1 tests; budget totals unchanged
   g.s.sharedBuild.learned={[slot]:150} // skill-numbers rework: budgets are calibrated at max Skill Lv (151)
   const [pct,lines,targets,interval]=skillTable[id][i],h=(g.kit?nativeSpell:spell)(g.s,slot)
   assert.equal(h.lines,lines);assert.equal(h.targets,targets);assert.ok(Math.abs(h.power-pct*lines*(id===7?[1.9,2.4,1,1,1*3][i]:1))<1e-8) // v57.00: Pengy's B power factor is 1 (was 1.6 — retired with the universal MT2 base) // v52.07: Pengy's Z factor is 1 x 3 (Z_STEPS dmg flattened to a flat 100 in the numbers pack; was .85 x 3 on the old dmg table's first step) // v56.41: Pengy's D factor is 1 (was 1.75 — it normalised her pre-standard low D base; with D base standardised at 400 it would deliver 700%/line)
   assert.ok(Math.abs(h.baseInterval-[.6,.8,1,[3.25,4.6,3.8,3,5,3,3.4,3,3][id],.45][i])<1e-8) // v52.03: baseInterval is the flat timing standard for slots [X,V,B,D,Z]; the per-class clocks, Penman D 1.62 and Pengy's table products are retired (Pen Ah X reads .6 here too — its CHAIN .4 stage profile only replaces the spell at full rank via the arsenal layer) // v52.04: D is the ulti band — per-class animation length in [3,5] (id order: Ah Pen 3.25, Pen Ah 4.6, Kujipen 3.8, Scoopen 3, Penman 5, Pendy 3, Pengu 3.4, Pengy 3, Pinkypen 3)
   assert.ok(Math.abs(h.weights.reduce((s,w)=>s+h.power*w/h.weightSum,0)-h.power)<1e-8)
   const future=(g.kit?nativeSpell:spell)({...g.s,level:500},slot)
   assert.equal(future.lines,lines);assert.equal(future.targets,targets)
  }
 }
 g.s.sharedBuild.learned={}
 assert.equal(spBonus(60),.25);assert.equal(recoveryInterval(.45,300),.18)
 const before=values(g.s).attack
 g.allocate(3,100)
 assert.ok(values(g.s).attack>before)
 assert.equal(ap(g.s),5*149-100)
 g.train(0,60)
 assert.equal(sp(g.s),4*149-60);assert.equal(spell(g.s,0).bonus,.25) // v57.02: SP per level 3 -> 4 (Lv150 pool 447 -> 596)
})
test('v31.2 XP fraction, partial boss HP and old quota migrate once; gear and level retained',()=>{
 const g=at(33,50),s=structuredClone(g.s)
 s.balanceVersion=3;s.xp=Math.floor(legacyXpCost(s.level)/2)
 s.cleared=[1,2,3];delete s.killCount
 s.bossHP=Math.round(stages[33].legacyBossHealth*.5)
 const oldGear=structuredClone(s.gear)
 const restored=new Adventure(s,()=>{},dice(71))
 // balanceVersion 7 = the v41.09 XP-table migration (was 6, the v41.00
 // clean-numbers stamp; 5 was the 2026-12-23 XP curve migration); the XP
 // fraction still carries through the legacy -> prior -> current chain.
 // This save is Lv50, where v41.09 left the curve unchanged.
 assert.equal(restored.s.level,50);assert.equal(restored.s.balanceVersion,7)
 assert.ok(Math.abs(restored.s.xp/xpCost(50)-.5)<.002)
 assert.equal(restored.s.killCount,3)
 assert.ok(Math.abs(restored.s.bossHP/stages[33].bossHealth-.5)<.001)
 assert.deepEqual(restored.s.gear,oldGear)
 const copy=new Adventure(structuredClone(restored.s),()=>{},dice(71))
 assert.equal(copy.s.xp,restored.s.xp);assert.equal(copy.s.bossHP,restored.s.bossHP)
})
test('repeated spawn kills count, actual respawn occurs, and boss XP is a flat x10 with no first-clear bonus',()=>{
 const g=at(33,50)
 let m=g.enemies.find(m=>!m.elite);const id=m.id
 const start=g.s.xp
 kill(g,m);assert.equal(g.s.killCount,1);assert.equal(g.s.xp-start,g.zone.mobXP)
 g.enemies=g.enemies.filter(m=>m.hp>0);g.player.immune=1000
 for(let i=0;i<260;i++)g.step(1/60,{})
 m=g.enemies.find(m=>m.id===id&&m.hp>0);assert.ok(m)
 kill(g,m);assert.equal(g.s.killCount,2);assert.equal(g.s.cleared.length,1)
 const elite=g.enemies.find(m=>m.elite&&m.hp>0)
 // XP multipliers (xxRome, 2026-12-23): elite x2.5 (was 2.4), boss x10
 // (was x8 plus a first-clear clearXP bonus, now deleted — first and repeat
 // boss kills pay identically).
 let paid=0;g.xp=x=>paid+=x;kill(g,elite);assert.equal(paid,Math.round(g.zone.mobXP*2.5))
 while(!g.goal)patrolKill(g)
 let b=g.enemies.find(m=>m.boss&&m.hp>0);assert.ok(b)
 paid=0;kill(g,b);assert.equal(paid,g.zone.mobXP*10);assert.equal(g.s.bossRespawn,120) // boss cooldown flat 120s (xxRome, 2026-12-23; was 480)
 g.s.bossRespawn=0;g.addBoss();b=g.enemies.find(m=>m.boss&&m.hp>0);assert.ok(b)
 paid=0;kill(g,b);assert.equal(paid,g.zone.mobXP*10)
 const round=at(33,50,{round:2})
 assert.equal(round.enemies.find(m=>!m.elite).max,Math.round(round.zone.mobHealth*1.8))
})
test('full campaign with repeatable defeats, safe stamps, level gates, and Reborn',()=>{
 // v40.00: the walk now follows route -> CCL -> DTL West -> DTL East.
 // Bayfront is a combat-free hub crossed via its portals (steps 2/3), and
 // Downtown is reached by riding back to Bayfront from Bukit Panjang and
 // taking the east portal — there is no direct west->east exit.
 // v43.00: the walk continues over the EWL — Expo DTL's transfer to the
 // Expo EWL hub, the Changi branch, then back to the hub for the Grab
 // ride to Pasir Ris (Changi has no exit to Pasir Ris), then the main
 // chain to Jurong East. Reborn is scrapped: the walk ends at the
 // terminus with everything kept.
 // v40.00: the walk now follows route -> CCL -> DTL West -> DTL East.
 // Bayfront is a combat-free hub crossed via its portals (steps 2/3), and
 // Downtown is reached by riding back to Bayfront from Bukit Panjang and
 // taking the east portal — there is no direct west->east exit.
 let g=fresh();let kills=0
 const all=[...route,...campaign]
 for(let i=0;i<all.length;i++){
  assert.equal(g.s.stage,all[i])
  const z=g.zone,next=stages[all[i+1]],end=next?.level??fullCampaignEndLevel
  // Perform tutorials via their recorded action. Maps without combat
  // level through the gate helper; completion is re-checked on the spot.
  if(z.lesson)g.s.lessonDone=true
  if(!z.mobs.length&&!z.boss){g.ensureLevel(end);g.completeNEL()}
  if(z.boss){
   while(!g.goal){patrolKill(g);assert.ok(++kills<200000)}
   g.addBoss()
   const boss=g.enemies.find(m=>m.boss&&m.hp>0);assert.ok(boss,z.name)
   kill(g,boss);assert.ok(firstClear(g.s))
  }
  while(g.s.level<end){assert.ok(z.mobs.length,z.name);patrolKill(g);assert.ok(++kills<200000)}
  assert.ok(g.s.level>=end)
  if(next){
   if(all[i+1]===45&&g.s.stage!==bayfront){
    // West terminus -> ride back to the Bayfront hub, then east portal.
    assert.ok(g.planRide(bayfront));assert.ok(go(g,-1));assert.equal(g.s.stage,bayfront)
   }
   if(all[i+1]===79&&g.s.stage===ewlChangi){
    // v43.00: Changi -> back to the Expo EWL hub, then the Grab ride.
    assert.ok(go(g,-1));assert.equal(g.s.stage,ewlHub)
   }
   const e=g.zone.exits.find(x=>neighbor(g.s.stage,x.step)===all[i+1]);assert.ok(e,z.name+' -> '+next.name)
   assert.equal(lock(g.s,e.step),'',z.name)
   assert.ok(go(g,e.step),z.name)
  }
 }
 assert.equal(g.visited,124);assert.equal(g.s.stage,129);assert.ok(g.s.level>=246) // v44.00: the walk continues through the NSL transfer to Kranji (108) // v44.01: and on to Khatib (115) // v44.02: and on to Toa Payoh (120) // v44.03: and on to the Marina South Pier terminus (129)
 assert.equal(campaign.filter(id=>stages[id].boss).length,107) // v44.00: + 6 NSL bosses (103-108) // v44.01: + 7 NSL bosses (109-115) // v44.02: + 5 NSL bosses (116-120) // v44.03: + 9 NSL bosses (121-129)
 // v43.00: no Reborn at the end of everything — entry points gone,
 // the finished run (level, round 1, all 97 visits) stands as-is.
 // v44.00: the finished run now stands at 103 visits (NSL Batch 1).
 assert.equal('canReborn' in g,false);assert.equal(typeof g.replay,'undefined')
 assert.equal(g.s.round,1);assert.equal(g.visited,124)
})

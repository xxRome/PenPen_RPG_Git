import {compact} from '../core/numbers.js'
// v43.02: the identity panel's bottom line — the current map's mob and
// boss HP, read from the LIVE zone values (zone.mobHealth / bossHealth
// as network.js finalises them, line multipliers like EW x2 already
// applied — never the raw record values). A mob-free zone (mobHealth 0)
// is a safe area; a combat zone with no boss (bossHealth 0, e.g. the
// NE towns) shows a dash for the boss. Numbers use the game's standing
// compact() abbreviation (K/M/B/T), like every other HUD readout.
export function zoneHpLine(zone){
  if(!zone||!zone.mobHealth)return 'Safe area'
  return 'Mob HP '+compact(zone.mobHealth)+' · Boss HP '+(zone.bossHealth?compact(zone.bossHealth):'—')
}

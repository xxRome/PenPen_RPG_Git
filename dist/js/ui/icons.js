import {artPath} from '../core/asset-paths.js'
// Shared emblems for the HUD, cast effects and projectiles.
const paths={
  banana:'<path fill="#ffbf23" d="M10 39Q37 48 44 16L43 8L50 6L51 16C66 41 31 67 9 45Z"/><path fill="#ffec56" stroke="none" d="M12 42Q40 50 47 17Q47 47 21 47Z"/><path fill="#985433" d="M8 39L13 40L10 46L6 44ZM43 6L50 5L51 11L44 12Z"/>',
  star:'<path fill="#ffcb32" d="M29 8Q32 2 35 8L42 21L56 23Q63 24 58 30L47 40L50 55Q51 61 44 58L32 51L19 58Q13 61 14 54L17 40L6 29Q1 23 9 22L23 20Z"/><path d="M32 11L35 29L54 27L38 36L45 52L31 40L19 52L24 34L10 26L27 28Z" fill="#fff182" stroke="none"/><circle cx="26" cy="24" r="4" fill="#fff" stroke="none"/>',
  heart:'<path fill="#ff5c74" d="M32 57Q1 37 5 20C8 7 23 4 32 16C43 3 60 9 60 25Q60 39 32 57Z"/><path d="M13 24Q14 16 23 17" fill="none" stroke="#ffebdd" stroke-width="6"/>',
  leaf:'<path fill="#84d752" d="M12 49Q-3 15 56 5C54 31 54 57 20 52Z"/><path fill="none" stroke="#40712d" d="M6 59L45 19M18 47L37 43M26 39L26 26"/>',
  note:'<path d="M25 44V16L55 7V39M25 24L55 15" fill="none" stroke="#fff5cf" stroke-width="7"/><ellipse fill="#ffb1dd" cx="16" cy="46" rx="12" ry="10"/><ellipse fill="#ffc1dd" cx="46" cy="39" rx="12" ry="10"/>',
  bolt:'<path d="M29 4H53L36 27H54L16 61L25 37H10Z" fill="#ffdf33"/>',
  snow:'<path d="M32 5V59M8 18L56 46M8 46L56 18M24 10L32 18L40 10M24 54L32 46L40 54M9 29L20 25L18 15M55 29L44 25L46 15M9 35L20 39L18 49M55 35L44 39L46 49" stroke="#d4faff" stroke-width="5" fill="none"/>',
  wave:'<path d="M3 52C25 50 9 14 40 12Q58 12 60 32Q47 21 42 33Q34 50 61 52Z" fill="#67dffa"/><path d="M16 47Q26 42 26 32Q31 13 47 18" stroke="#fff" fill="none"/>',
  aegis:'<path d="M32 5L59 14L56 35Q52 50 32 60Q12 50 8 35L5 14Z" fill="#ffd052"/><path d="M32 11L53 18L51 34Q46 45 32 53Q18 45 13 34L11 18Z" fill="#e36294"/><path d="M32 12L53 18L51 34Q46 45 32 53Z" fill="#af447a" stroke="none"/><path d="M31 17H35L38 26L47 31L37 35L32 45L27 35L17 31L27 26Z" fill="#fff8ce" stroke="#ffca57"/><path d="M10 16L31 9" stroke="white"/>',
  chart:'<path d="M9 54V36H20V54Z" fill="#79cdf9"/><path d="M26 54V25H38V54Z" fill="#85edb4"/><path d="M44 54V10H56V54Z" fill="#ffcb54"/><path d="M5 24L20 10L20 18L33 7" stroke="#fff6c2" stroke-width="5" fill="none"/>',
  keys:'<rect x="2" y="12" width="60" height="41" rx="8" fill="#a9dafd"/><rect x="6" y="15" width="52" height="32" rx="5" fill="#456494"/><path d="M13 22H15M25 22H27M37 22H39M49 22H51M13 31H15M25 31H27M37 31H39M49 31H51M20 40H44" stroke-width="5" stroke="#fff"/>',
  lock:'<path d="M18 30V21C18 1 46 1 46 21V30" stroke="#20304b" stroke-width="11" fill="none"/><path d="M18 30V21C18 1 46 1 46 21V30" stroke="#d8eaff" stroke-width="6" fill="none"/><rect x="9" y="24" width="46" height="33" rx="7" fill="#d8eaff"/><circle cx="32" cy="39" r="4" fill="#263955"/><path d="M32 40V47" stroke-width="6"/>',
  shield:'<path d="M32 4Q45 14 56 14Q57 49 32 60Q7 49 8 14Q21 14 32 4Z" fill="#ffe679"/><path d="M32 13L48 20Q48 41 32 51Q16 41 16 20Z" fill="#83ccfa"/><path d="M32 13L48 20L32 51Z" fill="white" opacity=".6" stroke="none"/>',
  orb:'<circle cx="32" cy="32" r="23" fill="#fa4782"/><circle cx="32" cy="32" r="14" fill="#ffbc72"/><ellipse cx="25" cy="23" rx="9" ry="6" fill="#fff"/>',
  attack:'<path d="M6 43L25 25L42 32L19 56L24 43L4 57L15 38Z" fill="#ffbc3f" stroke="none"/><path fill="#fff5a6" stroke="#a55427" d="M39 4L44 18L59 16L51 29L60 41L45 40L38 55L32 41L17 43L25 29L16 17L32 18Z"/><path d="M39 13L41 26L53 28L41 32L37 46L34 32L24 28L35 25Z" fill="#fff" stroke="none"/>',
  jump:'<path fill="#f6ffff" stroke="#315f99" d="M7 38L29 10Q32 7 35 10L57 38Q60 43 54 43L39 36L39 51Q32 59 25 51L25 36L10 43Q4 44 7 38Z"/><path stroke="#a1ebff" fill="none" d="M15 51L15 56M49 51L49 56"/>',
  left:'<path d="M38 10L11 32L38 54V42H53Q56 42 56 39V25Q56 22 53 22H38Z" fill="white"/>',
  jacket:'<path d="M19 9L26 6Q32 13 38 6L45 9L60 20L53 34L47 31L49 56H15L17 31L11 34L4 20Z" fill="#56bcff"/><path d="M19 9L32 27L45 9L38 6Q32 13 26 6Z" fill="#ffd458"/><path d="M32 27V56M15 49H49M18 36L25 41M46 36L39 41" fill="none" stroke="#26588d" stroke-width="4"/><path d="M10 20L19 14M54 20L45 14" stroke="#dbf9ff" stroke-width="4"/>',
  bag:'<path d="M24 15V10Q32 4 40 10V15" fill="none" stroke="#ffe798" stroke-width="6"/><rect x="9" y="20" width="46" height="38" rx="10" fill="#c57035"/><rect x="16" y="34" width="32" height="20" rx="5" fill="#ec9949"/><path d="M9 25Q9 13 19 13H45Q55 13 55 25V29Q31 40 9 29Z" fill="#ffca6a"/><path d="M28 30H36V40H28Z" fill="#fff094"/>',
  pause:'<rect x="15" y="11" width="13" height="42" rx="4" fill="#fff" stroke="none"/><rect x="36" y="11" width="13" height="42" rx="4" fill="#fff" stroke="none"/>',
  quest:'<path d="M15 11Q5 10 5 22H17M11 53H42Q50 53 50 43V21Q50 12 57 12H14Q22 12 20 25L17 47Z" fill="#fff0ad"/><path d="M8 44Q6 56 18 56H50Q40 55 41 44Z" fill="#f1b559"/><path d="M34 20V30M34 37V37.3" stroke-width="6" stroke="#ab552b"/>',
  close:'<path d="M15 15L49 49M49 15L15 49" stroke="white" stroke-width="8"/>',
  potion:'<path d="M24 8H40V21Q55 32 52 44C49 65 15 65 12 44Q9 32 24 21Z" fill="#ffece6"/><path fill="#f95172" d="M16 36Q25 29 33 35T48 36C54 62 11 62 16 36Z" stroke="none"/><rect x="21" y="4" width="22" height="11" rx="4" fill="#e9ad5e"/><path d="M21 42L24 47" stroke="#fff" stroke-width="4"/>',
  map:'<path d="M32 59Q10 35 10 25A22 22 0 1 1 54 25Q54 35 32 59" fill="#ffdb59"/><circle cx="32" cy="25" r="10" fill="#40618d"/>',
  people:'<g fill="#fff4cb"><circle cx="20" cy="22" r="9"/><circle cx="43" cy="20" r="11"/><path d="M3 52Q3 33 20 33Q37 33 37 52ZM24 52Q24 32 43 32Q61 32 61 52Z"/></g>'
}
export const names=Object.keys(paths)
export function icon(name){
  const edge=['star','banana','bag','quest','bolt','potion'].includes(name)?'#985024':'#22365b'
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" stroke="'+edge+'" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>'
}

const types=['MT1','ST','MT2','Buff','Buff','AOE','ATK','Move','AOE'] // v56.39: slot 8 = capstone F
export function skillArt(id,slot){
  return '<span class="ability"><img src="'+artPath.ability(id,slot)+'" draggable="false" alt="">'+
    '<span class="skillType" data-type="'+types[slot]+'">'+types[slot]+'</span></span>'
}

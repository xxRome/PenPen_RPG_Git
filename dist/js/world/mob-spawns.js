// Mob spawn counts (xxRome, 2026-12-23) — the ONE place that decides how
// many mobs each map holds and how fast they come back. Edit a number
// here to retune a map; districts.js, game.js and journey.js all read
// from this file and nowhere else.
//
// The two multipliers at the top are global tuning knobs:
// - SPAWN_RATE_MULTIPLIER scales every map's max mob count:
//   effective count = round(base count x SPAWN_RATE_MULTIPLIER).
// - SPAWN_TIMER_MULTIPLIER scales every respawn wait:
//   effective wait = base wait x SPAWN_TIMER_MULTIPLIER (regular mob 3s,
//   elite 30s). NOTE the direction: a SMALLER timer multiplier means
//   mobs come back FASTER (shorter waits); a larger one slows respawns.
// Both ship at 1.0, where this file changes nothing by itself — the
// per-map base counts below are the tuned values.
//
// MAP_MOB_MAX is keyed by STAGE ID (the persistent save key), never by
// name or station code: names/codes duplicate across lines (Serangoon,
// Dhoby Ghaut, Chinatown and MacPherson each appear more than once, and
// Hougang Central has no code). Towns/hubs with no hunting are 0.
//
// Fork (ah-nine port, xxRome 2026-12-28): every base count below was scaled
// x1.3, rounded to the nearest whole number, and baked in as the new tuned
// value (SPAWN_RATE_MULTIPLIER stays 1.0); regular mob respawn base went
// 4s -> 3s (elite stays 30s). Rides into main with the v53 port.
export const SPAWN_RATE_MULTIPLIER=1.0
export const SPAWN_TIMER_MULTIPLIER=1.0
export const MAP_MOB_MAX=Object.freeze({
  // North East Line
  0:0, // Hougang Village (home town)
  1:56, // Hougang Central
  2:46, // Sengkang
  3:43, // Punggol
  4:0, // Serangoon (NEL town)
  5:22, // Little India
  6:0, // Dhoby Ghaut (NEL town)
  7:38, // Clarke Quay
  8:30, // Buangkok
  9:30, // Punggol Coast
  10:39, // Boon Keng
  11:22, // Chinatown (NEL)
  12:39, // Outram Park
  13:0, // HarbourFront (NEL town)
  // Circle Line
  14:62, // Bras Basah
  15:81, // Esplanade
  16:87, // Promenade
  17:92, // Stadium
  19:83, // Paya Lebar
  20:59, // MacPherson (CCL)
  21:74, // Bishan
  23:74, // Botanic Gardens
  24:57, // Holland Village
  25:86, // Buona Vista
  26:88, // one-north
  27:92, // Kent Ridge
  28:77, // Haw Par Villa
  29:78, // Labrador Park
  31:107, // Marina Bay
  32:0, // Bayfront (v40.00: mob-free DTL interchange hub)
  33:90, // HarbourFront CCL
  34:78, // Keppel
  35:85, // Telok Blangah
  36:78, // Pasir Panjang
  37:57, // Lorong Chuan
  38:85, // Serangoon CCL
  39:88, // Tai Seng
  40:65, // Mountbatten
  41:94, // Nicoll Highway
  42:91, // Dhoby Ghaut CCL
  // (43 City Hall and 44 Raffles Place removed in v40.00 — IDs retired.)
  // Downtown Line East (via Bayfront east portal; 90 Type A / 100 Type B)
  45:117, // Downtown
  46:117, // Telok Ayer
  47:130, // Chinatown DTL
  48:130, // Fort Canning
  49:117, // Bencoolen
  50:117, // Jalan Besar
  51:130, // Bendemeer
  52:117, // Geylang Bahru
  53:117, // Mattar
  54:130, // MacPherson DTL
  55:130, // Ubi
  56:130, // Kaki Bukit
  57:117, // Bedok North
  58:117, // Bedok Reservoir
  59:0, // Tampines (safe hub)
  60:117, // Upper Changi
  61:130, // Expo
  // Downtown Line West (via Bayfront west portal; 90 Type A / 100 Type B)
  62:130, // Promenade DTL
  63:117, // Bugis
  64:117, // Rochor
  65:130, // Little India DTL
  66:117, // Newton
  67:117, // Stevens
  68:130, // Botanic Gardens DTL
  69:117, // Tan Kah Kee
  70:117, // Sixth Avenue
  71:130, // King Albert Park
  72:117, // Beauty World
  73:117, // Hume
  74:117, // Hillview
  75:117, // Cashew
  76:130, // Bukit Panjang
  // East West Line (v43.00; 90 Type A / 100 Type B, hub holds none)
  77:0, // Expo EWL (safe hub)
  78:130, // Changi Airport EWL
  79:130, // Pasir Ris EWL
  80:130, // Tampines EWL
  81:117, // Simei EWL
  82:117, // Tanah Merah EWL
  83:117, // Bedok EWL
  84:117, // Kembangan EWL
  85:117, // Eunos EWL
  86:130, // Paya Lebar EWL
  87:117, // Aljunied EWL
  88:130, // Kallang EWL
  89:117, // Lavender EWL
  90:130, // Bugis EWL
  91:130, // City Hall EWL
  92:130, // Raffles Place EWL
  93:117, // Tanjong Pagar EWL
  94:117, // Tiong Bahru EWL
  95:117, // Redhill EWL
  96:117, // Queenstown EWL
  97:117, // Commonwealth EWL
  98:130, // Buona Vista EWL
  99:117, // Dover EWL
  100:130, // Clementi EWL
  101:130, // Jurong East EWL
  // North South Line (v44.00+; 90 Type A / 100 Type B)
  103:130, // Jurong East NSL
  104:117, // Bukit Batok NSL
  105:117, // Bukit Gombak NSL
  106:130, // Choa Chu Kang NSL
  107:117, // Yew Tee NSL
  108:117, // Kranji NSL
  109:117, // Marsiling NSL (v44.01)
  110:130, // Woodlands NSL (v44.01)
  111:117, // Admiralty NSL (v44.01)
  112:117, // Sembawang NSL (v44.01)
  113:117, // Canberra NSL (v44.01)
  114:130, // Yishun NSL (v44.01)
  115:117, // Khatib NSL (v44.01)
  116:117, // Yio Chu Kang NSL (v44.02)
  117:130, // Ang Mo Kio NSL (v44.02)
  118:130, // Bishan NSL (v44.02)
  119:117, // Braddell NSL (v44.02)
  120:130, // Toa Payoh NSL (v44.02)
  121:117, // Novena NSL (v44.03)
  122:117, // Newton NSL (v44.03)
  123:130, // Orchard NSL (v44.03)
  124:117, // Somerset NSL (v44.03)
  125:130, // Dhoby Ghaut NSL (v44.03)
  126:130, // City Hall NSL (v44.03)
  127:130, // Raffles Place NSL (v44.03)
  128:130, // Marina Bay NSL (v44.03)
  129:130, // Marina South Pier NSL (v44.03)
})
// Effective max mobs alive on a map: its tuned base count scaled by the
// global rate multiplier. Unknown/retired stage IDs hold no mobs.
export const mobMaxFor=id=>Math.round(((globalThis.__editorMobMax?.[id])??(MAP_MOB_MAX[id]??0))*SPAWN_RATE_MULTIPLIER)
// Effective respawn wait in seconds after a kill: 3s for a regular mob,
// 30s for an elite, scaled by the global timer multiplier.
export const respawnWait=elite=>(elite?30:3)*SPAWN_TIMER_MULTIPLIER*(globalThis.__editorTimerMult||1)
// v49.11 map editor hooks (no-ops unless the editor stored an
// override in this browser): spawn-point ops merge into a layout.
export function mergeSpawnOps(spawns,ops){
  if(!ops||!ops.length)return spawns
  let out=spawns
  for(const op of ops){
    if(op.t==='spawndel')out=out.filter(s=>Math.abs(s.x-op.x)>4||Math.abs((s.y||0)-op.y)>4)
    else if(op.t==='spawnadd')out=[...out,{x:op.x,y:op.y,left:op.x-60,right:op.x+60,elite:false,__ed:true}]
  }
  return out
}

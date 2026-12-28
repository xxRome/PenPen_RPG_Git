// Ah Nine pack — shared effect constants/helpers for her skills.
// Palette + easing live here so skills.js stays about behaviour.
export const VIO = '177,140,255'    // psychic violet (rgb triplet string)
export const VIO2 = '103,232,255'   // rail cyan
export const DEEP = '88,60,180'     // gravity deep violet
export const easeOut = t => 1 - (1 - t) * (1 - t)
export const easeIn = t => t * t
export const TAU = Math.PI * 2
// Satellite Crash backdrop geometry (ulti centring rule): the panel is
// centred on the cast x; the cast ground line sits 30% from its bottom.
export const CRASH_PANEL = {height: 620, bottomFrac: .3}
export const panelTop = groundY => groundY - CRASH_PANEL.height * (1 - CRASH_PANEL.bottomFrac)
// Orbit position of the Psychic Satellite around the player at time t.
export const satellitePos = (p, t) => ({x: p.x + Math.cos(t * 2.4) * 58, y: p.y - 104 + Math.sin(t * 2.4) * 14})

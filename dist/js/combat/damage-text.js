// Shared visual-only timing for normal, critical and reflected damage.
export const DAMAGE_LIFETIME=.8
export const DAMAGE_OPAQUE_TIME=.32
export const DAMAGE_FADE_TIME=DAMAGE_LIFETIME-DAMAGE_OPAQUE_TIME
export const DAMAGE_RISE_DISTANCE=30 // CSS pixels per label lifetime
export const DAMAGE_RISE_SPEED=DAMAGE_RISE_DISTANCE/DAMAGE_LIFETIME
export function damageOpacity(life){return Math.max(0,Math.min(1,life/DAMAGE_FADE_TIME))}

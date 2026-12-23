// GEAR NUMBERS — the ONE place equipment/upgrading numbers live
// (xxRome's rule: one file per system; v41.00). Quality budgets, the
// weapon base formula, scroll strengths and point caps, star tiers and
// caps, potential tiers and the enhancement floor: change them here and
// nowhere else. gear.js reads everything from this file.
export const QUALITY_BUDGETS=[1,1.1,1.2,1.35,1.5,1.7]
// Weapon base Attack (v41.00 clean-numbers spec §2) =
// (WEAPON_BASE_OFFSET + ItemLv) x quality budget, rounded to whole.
// Replaces the v39-era 75 x ItemLv x Quality base. Non-weapon slots keep
// their own baseStats growth scale in gear.js.
export const WEAPON_BASE_OFFSET=10
// Rounding is round-half-EVEN, matching the spec §2 table exactly
// (v41.01 audit fix: Math.round is half-up and inflated every .5 cell
// whose even neighbour is below — Lv1 Legendary 16.5 -> 17 instead of
// the table's 16, Lv100 Epic 148.5 -> 149 instead of 148, etc.).
export const weaponBaseAttack=(itemLv,quality)=>{
  const raw=(WEAPON_BASE_OFFSET+itemLv)*QUALITY_BUDGETS[quality],fl=Math.floor(raw),diff=raw-fl,EPS=1e-9
  const r=diff<.5-EPS?fl:diff>.5+EPS?fl+1:(fl%2===0?fl:fl+1)
  return Math.max(1,r)
}
// Scrolls: strength % by grade index (Minor / Major / Superior), and the
// point budget: maxPoints = min(cap, base + floor(itemLv / perLevels)).
export const SCROLL_STRENGTHS=[2,4,6]
export const SCROLL_POINTS={base:5,perLevels:30,cap:10}
// Stars: [upToStars, percentPerStar, successChance] tiers, and the star
// cap: maxStars = base + floor(itemLv * per / levels).
export const STAR_TIERS=[[3,1,1],[5,2,.8],[10,3,.6],[15,4,.4],[20,5,.2],[25,6,.1],[30,8,.05],[Infinity,10,.02]]
export const STAR_CAP={base:3,per:2,levels:25}
// Potentials: tier names and the flat value of one line per tier, by stat.
export const POTENTIAL_TIERS=['Rare','Epic','Unique','Legendary']
export const POTENTIAL_VALUES={
  attack:[3,5,7,9],hp:[4,6,9,12],mp:[4,6,9,12],
  defense:[4,6,9,12],evasion:[4,6,9,12],crit:[2,4,6,8],critDamage:[3,5,8,12],
  speed:[3,5,8,12],cdr:[2,4,6,8],hpRegen:[.25,.5,.75,1],mpRegen:[.25,.5,.75,1]
}
// Potential tier advancement: [successRate, pity] per current tier, and
// the highest tier an item level can reach (maxPotential).
export const POTENTIAL_ADVANCES=[[.25,4],[.15,7],[.08,12]]
export const POTENTIAL_TIER_GATES=[[100,3],[60,2],[30,1]]
// Enhancement floor (v41.00 spec §7): scroll and star gains for EVERY
// stat round UP (ceil) with this minimum whenever the percentage is
// above 0 — no enhancement can grant +0. (Generalises the v38.33
// Attack-only rule.)
export const ENHANCE_MIN_GAIN=1

import {countryBags} from './dungeon-numbers.js'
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
// Star hard pity (v56.36, xxRome): [upToStars, pityThreshold] derived
// from the STAR_TIERS chances above — an attempt is guaranteed to
// succeed once the consecutive-failure count reaches ceil(1 / chance)
// for the star being attempted: 100% -> 1, 80% -> 2, 60% -> 2,
// 40% -> 3, 20% -> 5, 10% -> 10, 5% -> 20, 2% -> 50.
export const STAR_PITY=STAR_TIERS.map(([end,,chance])=>[end,Math.ceil(1/chance)])
// Potentials: tier names and the flat value of one line per tier, by stat.
export const POTENTIAL_TIERS=['Rare','Epic','Unique','Legendary']
export const POTENTIAL_VALUES={
  attack:[3,5,7,9],hp:[4,6,9,12],mp:[4,6,9,12],
  defense:[4,6,9,12],evasion:[4,6,9,12],crit:[2,4,6,8],critDamage:[3,5,8,12],
  speed:[3,5,8,12],cdr:[2,4,6,8],hpRegen:[.25,.5,.75,1],mpRegen:[.25,.5,.75,1],
  // v58.05 authorized 2027-01-02 (xxRome, gear potential lines chat):
  // tunaGain joins the shared table for the new Top line, on the SAME
  // ladder as the Bag's (10/15/20/20) — xxRome ruled this ladder over
  // an earlier 4/6/9/12 proposal. Bags still read BAG_POTENTIAL_VALUES
  // first (identical values), so bag Tuna lines are unchanged.
  tunaGain:[10,15,20,20]
}
// Potential tier advancement: [successRate, pity] per current tier, and
// the highest tier an item level can reach (maxPotential).
export const POTENTIAL_ADVANCES=[[.25,4],[.15,7],[.08,12]]
// Normal Potential reroll cost in Pien, by tier (the ladder gear.js
// potentialCost('reroll') reads).
export const POTENTIAL_REROLL_COSTS=[1,2,3,5]
// Targeted Potential reroll (v56.37, xxRome): the player guarantees
// 1-3 chosen stats among the 3 rolled lines at the item's CURRENT
// tier. Price = normal reroll cost x multiplier by guaranteed picks
// x a CONTINUOUS level factor max(1, itemLevel / 100) (xxRome chose
// the continuous formula over brackets to avoid price cliffs), rounded
// UP to whole Pien. Base table at Lv<=100: Rare 30/60/100, Epic
// 60/120/200, Unique 90/180/300, Legendary 150/300/500.
export const TARGETED_REROLL_MULTIPLIERS=[30,60,100]
export const targetedRerollCost=(tier,level,picks)=>{
  const base=POTENTIAL_REROLL_COSTS[tier],mult=TARGETED_REROLL_MULTIPLIERS[picks-1]
  if(!base||!mult||!Number.isFinite(level))return null
  return Math.ceil(base*mult*Math.max(1,level/100))
}
export const POTENTIAL_TIER_GATES=[[100,3],[60,2],[30,1]]
// Enhancement floor (v41.00 spec §7): scroll and star gains for EVERY
// stat round UP (ceil) with this minimum whenever the percentage is
// above 0 — no enhancement can grant +0. (Generalises the v38.33
// Attack-only rule.)
export const ENHANCE_MIN_GAIN=1
// Star flat term (v56.06, xxRome): every star ALSO grants this much per
// base stat, ON TOP of the % gain (starBonus = enhanceBonus + stars x
// STAR_FLAT_PER_STAR). Low-base stats could otherwise gain +0 for many
// consecutive stars; with the flat term every star step raises every
// stat by at least +1. Scrolls do NOT get this term.
export const STAR_FLAT_PER_STAR=1
// ── Bags (v43.11, Changi Airport T3 pack §5) ─────────────────────────
// The airport-exclusive equip type: a mobility + farming slot, NOT a
// damage slot. Base stats are the pack's table verbatim (flat Attack /
// Max HP, then Speed / Drop % / Tuna % points). v58.05 authorized
// 2027-01-02 (xxRome): Jump is REMOVED from every bag's base stats
// (was 2/4/6/8 here, 8 on the country bags) — bags grant no Jump.
// Prices for the
// three real bags are implementation balance calls (the pack left
// them TBD): priced as endgame sinks against referenceIncome at their
// levels (~1.2 / 2.8 / 5.6 minutes of Lv300/330/360 reference income);
// the plastic bag is the pack's intentional Lv1 joke tier, dirt cheap.
export const BAGS=[
  {level:1,name:'Duty-Free Plastic Bag',attack:1,hp:50,moveSpeed:3,dropRate:2,tunaGain:2,price:100,icon:'bag-plastic'},
  {level:300,name:'Cabin Tote',attack:5,hp:300,moveSpeed:6,dropRate:5,tunaGain:5,price:250000,icon:'bag-tote'},
  {level:330,name:'Travel Backpack',attack:10,hp:600,moveSpeed:10,dropRate:10,tunaGain:10,price:600000,icon:'bag-backpack'},
  {level:360,name:'PenPen Luggage',attack:15,hp:1000,moveSpeed:14,dropRate:15,tunaGain:15,price:1200000,icon:'bag-luggage'}
]
export const bagByLevel=level=>BAGS.find(b=>b.level===level)??countryBags.find(b=>b.level===level)
// Bag Potential line values per tier [Rare, Epic, Unique, Legendary],
// from the pack §5 ladders. Where the pack lists fewer steps than the
// four tiers, the top value repeats at the top tier(s) rather than
// inventing a stronger number. Damage % and Boss Damage % are EXCLUDED
// from the bag pool by design (they simply have no entry here and no
// weight in gear.js pool()). 'attack' is the pack's rare Attack % line
// (+3/6/9% by tier), max 1 per roll (enforced in gear.js roll()).
export const BAG_POTENTIAL_VALUES={
  dropRate:[10,15,20,20],tunaGain:[10,15,20,20],xpGain:[5,10,10,10],
  // v58.05 authorized 2027-01-02 (xxRome): 'jump' has NO pool weight
  // in gear.js pool() any more — it can never roll again. Its values
  // stay HERE, readable via potentialValueOf, so bags that already
  // rolled Jump lines keep them as Legacy lines at full value (the
  // restoreGear legacy acceptance lives in gear.js).
  moveSpeed:[5,10,10,10],jump:[5,10,10,10],hpFlat:[100,300,500,500],
  attackFlat:[10,20,20,20],crit:[3,5,5,5],hpRegenFlat:[10,10,10,10],
  allStats:[5,10,10,10],attack:[3,6,9,9]
}

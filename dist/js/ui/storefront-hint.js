import {PLANE} from '../progression/dungeon-numbers.js'
import {T3_ID} from '../world/t3.js'
// v42.30 (xxRome, 2026-12-24): liquid-glass storefront proximity popups.
// When the player stands near the MIDDLE of a storefront/service building,
// a small frosted-glass popup floats above it reading "<interact key> to
// XXXX" for what that store does. This module is the pure logic half —
// the phrase mapping and the proximity selection — so tests can pin both
// without a DOM; app.js owns the #shopHint element and portals.js is
// untouched (the popup is a DOM overlay like the v41.19 Auto MT1 button,
// because honest frosted glass needs backdrop-filter, which canvas
// cannot do).
//
// The popup window matches Adventure.at() in game.js: the popup is up
// exactly when the interact key would work at that storefront. The
// values below mirror game.js INTERACT_DX / INTERACT_DY /
// INTERACT_LANE_DZ (mirrored, not imported — game.js is the heavy core
// module and this UI leaf must not drag it in): ±120 world units
// horizontally (the middle stretch of the 296-wide shop front), ±30
// vertically, and the same widened depth-lane tolerance in plane25d
// zones. v56.08: widened to match when at() gained the extra reach in
// v56.07 — before that the popup still used the old ±95 / <2 / lane
// tests, so a shop could be interactable while its popup stayed hidden.
// Unlike at(), the popup test is purely spatial (grounded + same level
// + in window) — it does not drop out mid-action/motion the way at()
// does, so the popup never flickers while the player stands at a store
// casting or attacking; the interact key itself still goes through the
// unchanged at()/interact() path.
export const STOREFRONT_RANGE=120
export const STOREFRONT_DY=30
export const STOREFRONT_LANE_DZ=PLANE.lane+30/PLANE.depth
// v43.11: the T3 PenPen phrases (pack §3) join the same tables.
const SHOP_PHRASES={hp:'to Eat',mp:'to Drink',weapon:'to Buy Gear',clothing:'to Buy Clothes',dfs:'to Shop Duty-Free',bags:'to Buy Bags',
// v45.00: the international airports' themed PenPen shops.
// v56.27: the Craft PenPens share the one 'craft' gear vendor; the
// Cendol and Bingsu Cafe PenPens are Drinks shops now; the hub
// Local Kitchens carry their own 'kitchen-<cc>' vendors; the
// removed shops (Duty Free at PEN/ICN, HND Ramen, the old themed
// craft/souvenir supply shops) lose their phrases with their keys.
'icn-kfood':'to Eat','icn-bingsu':'to Drink','craft':'to Buy Gear',
// v56.29: the intl Duty Free PenPens return as their own vendor
// ('dutyfree', the alcohol-only shop — distinct from T3's 'dfs').
'dutyfree':'to Shop Duty-Free',
'hnd-sushi':'to Eat','hnd-tea':'to Drink Tea',
'pen-nasikandar':'to Eat','pen-cendol':'to Drink',
'kitchen-my':'to Eat & Drink','kitchen-kr':'to Eat & Drink','kitchen-jp':'to Eat & Drink',
// v57.04 (Taiwan expansion): the TPE shopkeepers + Taiwan hub kitchens.
'tpe-beefnoodle':'to Eat','tpe-bubbletea':'to Drink','kitchen-tw':'to Eat & Drink',
// v58.00 (China expansion): the PVG shopkeepers + China hub kitchens.
'pvg-pekingduck':'to Eat','pvg-baijiu':'to Drink','kitchen-cn':'to Eat & Drink'}
const SERVICE_PHRASES={dungeons:'to Enter Dungeons',passport:'to View Passport',travel:'to Travel',gear:'to Enhance Gear',training:'to Train',board:'to View Quests','t3-kopi':'to Buy Drinks','t3-lounge':'to Rest in the Lounge','t3-tickets':'to Book Flights','airport-souvenir':'to Buy Souvenir',
// v50.00: the Tutorial Promenade's station services. (v50.12: only
// the surviving stations' services remain.)
'tut-instructor':'to Talk','tut-penah':'to Talk','tut-sign':'to Read'}
// The phrase after the interact key for a storefront node, or null when
// the node is not a storefront (transfer/locked-station nodes, exits and
// plain scenery get no popup). Rest nodes read "to Rest", except the
// home village's Family Home, which reads "to Go Home" (xxRome's
// phrasing table). Hawker (HP) is "to Eat" — picked over "to Buy Food"
// and used for every hawker stall.
export function storefrontPhrase(node){
  if(!node||node.dest!=null)return null
  if(node.shop)return SHOP_PHRASES[node.shop]??null
  if(node.service==='rest')return node.name==='Family Home'?'to Go Home':'to Rest'
  if(node.service)return SERVICE_PHRASES[node.service]??null
  return null
}
// World-unit height of the storefront's drawn front, so the popup can
// anchor just above its roof: the classic shop box fits its art inside
// 296x196 (portals.js shopfront), and Bayfront's conservatory dome is
// drawn at 300x234 (domefront).
// v43.11: a node may pin its own hint height (hintTop) — the T3
// PenPens are ~92 tall, not 196-tall shopfronts.
export function storefrontTop(node){return node?.hintTop??(node?.dome?234:196)}
// The single storefront whose popup should show for this player: the
// NEAREST eligible node inside the centre window (one popup at a time —
// nearest wins when windows overlap, e.g. the 300-unit-spaced town
// stores), or null when the player is at no storefront.
export function nearestStorefront(zone,player){
  if(!zone||!player?.grounded)return null
  let best=null,bestDx=Infinity
  // v56.18: airport stages (T3 + the three intl airports) waive the
  // vertical term for nodes, mirroring at() in game.js — the popup
  // stays up exactly when the interact key would work there (the
  // header contract above). Every other stage keeps ±30.
  const airportStage=zone.airport===true||zone.id===T3_ID
  for(const node of zone.nodes||[]){
    if(!storefrontPhrase(node))continue
    if(zone.plane25d?player.upper||Math.abs(player.z-.5)>=STOREFRONT_LANE_DZ:(!airportStage&&Math.abs(player.y-node.y)>STOREFRONT_DY))continue
    const dx=Math.abs(player.x-node.x)
    if(dx<=STOREFRONT_RANGE&&dx<bestDx){best=node;bestDx=dx}
  }
  return best
}
// Position the popup element over a storefront, in the same view math
// as positionHint (portals.js) for the gate hint: world -> CSS pixels
// via the view's cssScale, anchored by the element's bottom-centre
// (the CSS uses translate:-50% -100%) a few units above the roof line.
// x is clamped so the pill never clips the screen edges.
export function positionShopHint(hint,view,node){
  const {cssScale:scale}=view
  const x=(node.x-view.x)*scale
  const y=(view.floorY-view.y+node.y-storefrontTop(node))*scale
  const width=view.w*scale
  hint.style.left=Math.max(96,Math.min(width-96,x))+'px'
  hint.style.top=(y-12*scale)+'px'
}

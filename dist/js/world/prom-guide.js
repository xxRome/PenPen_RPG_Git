import {AP_PER_LEVEL,SP_PER_LEVEL} from '../progression/damage-numbers.js'

// A first walk through the east half opens one optional lesson per marker.
export const lessons = [
  {x:2140, id:'combat', title:'Skills & combat',
    note:'Skills use MP. A countdown shows when you can cast again.',
    tip:'Hold Attack for basic hits. Tap a ready skill to cast.'},
  {x:2500, id:'points', title:'SP & AP',
    note:`Each level gives you ${SP_PER_LEVEL} SP to upgrade skills and ${AP_PER_LEVEL} AP to raise stats.`,
    tip:'Tap +1 in Skills or Ability Points to spend one point.'},
  {x:2860, id:'travel', title:'Route map',
    note:'Visit a station by portal to unlock fast travel back to it.',
    tip:'Tap your location, choose a visited station, then tap Travel.'},
  {x:3220, id:'enhance', title:'Enhance equipment',
    note:'Scrolls boost a chosen stat. Stars boost the item’s base stats.',
    tip:'In Equipment, spend all Scroll Points to unlock Stars.'},
  {x:3580, id:'sell', title:'Selling',
    note:'Selling gives you Tuna and permanently removes the item.',
    tip:'In Inventory, pick unequipped gear. Check the offer before you confirm.'}
]

// v56.25 (xxRome, Passport & Souvenirs rework): a Guide-Book-only
// lesson, appended after Selling in the book. It is NOT a Promenade
// walk-past tip — dungeons are Lv320+ content, so it has no x anchor
// and stays out of `lessons` (the walk-past list above keeps its five
// anchored lessons and nextTip tracking untouched).
export const dungeonsLesson = {id:'dungeons', title:'Dungeons, Souvenirs & the Passport',
  note:'International dungeons have 4 rooms. Kill EXP is held back and only paid when you clear the boss room — leaving or failing loses it.',
  tip:'First-clear a dungeon on each difficulty to earn its Souvenir: Normal +5, Hard +15, Chaos +20 Attack. Stamps and their bonuses live in your Passport.'}

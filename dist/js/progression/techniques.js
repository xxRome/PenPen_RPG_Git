import {TIER_BOUNDS} from './tiers.js'
// One row per PenPen, in save order. Slots are first MT, boss, second MT,
// first and second buffs, area finisher. Motions select hand-drawn poses.
function attack(name,motion,note,options={}){return {name,motion,note,...options}}
function buff(name,stat,base,step){return {name,stat,base,step}}
export const techniques=[
  [
    attack('Heavenly Quiver',1,'Raise a golden cloud that rains stunning bananas over a wide field.',{rain:true,stun:1.2}),
    attack('Banana PewPew',4,'Hold to stream golden bananas. Prioritises bosses.',{boss:1.25,channel:true}), // boss:1.25 is the budget solver's ST-pair tuning weight; the kit itself applies no boss damage bonus (pack §5)
    attack('Washing hehe',0,'Deploy a washing machine that vacuums enemies into the drum, washes them for three ticks and throws them back out.',{}),
    buff('Kujikuji','speed',55,15),buff('bananananana','guard',32,7),
    attack('Banana Kuji Kuji',8,'Call a meteor shower of bananas that leaves enemies dazed.',{stun:1.8})
  ],[
    attack('Pink Crossfire',1,'Fire a shotgun, then press again after 400ms for a helicopter strafe. Move freely during the flyby.'),
    attack('Family Volley',4,'Hold to fire synchronized volleys with family. Prioritizes a boss ahead.',{channel:true}),
    attack('Skyfall',2,'Radio an airstrike over the enemies ahead. Move after the call.'),
    buff('Ah Pen Assist','guard',40,8),buff('Supply Drop','regen',3,1), // Pen Ah A/S swapped 2026-12-22 (A = summon/damage, S = utility); both buffs are kit-driven — penah-skills/arsenal override these native entries in game and panel alike
    attack('Fleet Command',0,'Call the fleet to bombard the captured zone. Move after the salute.')
  ],[
    attack('Void Reaver',1,'Dash through enemies and return to the starting point.',{pace:.8}),
    attack('Chaos Execution',2,'Four-stage execution chain against a single enemy.',{final:2}),
    attack('Phantom Crossing',4,'Flash through nearby shadows and return to your starting point.',{blink:true}),
    buff('Kuji Double','echo',39,8),buff('Lightning Feet','speed',90,20),
    attack('Black Sun',8,'Collapse an eclipse into crossing cuts. Double the last strike.',{final:2})
  ],[
    attack('Sonic Resonance',0,'Short-lived forward-travelling compression fronts.',{stun:1.1,status:'phones'}),
    attack('Perfect Frequency',1,'Focused harmonic beam against one foe, prioritising bosses.',{ramp:.1}),
    attack('Bass Drop',6,'Radial bass pulses disperse incoming shots.',{clear:true}),
    buff('Presto','speed',30,0),buff('Blue Refrain','mana',5,2),
    attack('Supersonic Concert',8,'Summon a concert venue and damage nearby enemies with bass pulses.',{clear:true,stun:1,status:'phones'})
  ],[
    attack('Counting PenPen',4,'Two-stage plush parade, applying Drowsiness and pushing regular enemies.',{push:56}),
    attack('Lucid Nightmare',2,'Three-stage nightmare against a boss-priority target; final stage heals 5% HP.',{leech:5}),
    attack('Dreamfall',3,'Falling furniture on both sides; final hit puts enemies to sleep.',{stun:2.1,status:'sleep'}),
    buff('Restorative Dreams','regen',4,1),buff('Dream Sanctuary','guard',50,7),
    attack('Eternal Slumber',8,'Transform the battlefield, restoring 24% HP on the final hit and putting foes to sleep.',{heal:24,stun:2.4,status:'sleep'})
  ],[
    attack('Sakura Tempest',1,'Hold to channel a widening cone of petals. Each cycle costs MP.'),
    attack('Crimson Embrace',7,'Weave three patterns around one foe. The final bloom consumes Seals and binds for 2.5s.'),
    attack('Thousand Ribbons',2,'Snap ribbons across nearby platforms. Applies Seals and binds for 2s.'),
    {...buff('Dance of Spring','speed',30,0),note:'Gain 30% attack speed (flat at every tier) and double Flow gains.'},
    {...buff('Silken Aegis','guard',38,9),note:'Gain 38/47/56/65/74% guard and 5/8/11/14/17 percentage points of evasion (tiers III–VII).'},
    attack('Eternal Sakura',8,'Open the garden, consume Seals and bind nearby enemies for 3s.')
  ],[
    attack('Floe Rush',4,'Send up to four successive wave attacks forward: small, medium, large, tsunami.'),
    attack('Glacial Judgment',1,'Lock one target for a water chain. The final strike hits twice as hard.',{final:2}),
    attack('Floe Breaker',6,'Leap-slam and erupt ice geysers one by one, near to far. Stuns for 1.3s, plus 0.4s when empowered.'),
    {...buff('Glacier Heart','power',29,8),note:'Boost power and gain extra Momentum every third successful builder.'},
    {...buff('Berg Stance','guard',45,8),note:'An ice shell grants guard and reduces knockback by 75%.'},
    attack('Leviathan Sovereignty',8,'A giant seafood dish bursts through the ice and Pengu rides it down. Stuns for 1.6s, plus 0.5s when empowered.',{slam:true})
  ],[
    attack('Pâtisserie Parade',1,'Staggered pastry barrage applies Sugarcoat.'),
    attack('Royal Entremet',4,'Construct and drop a tiered cake on one boss-priority target.',{boss:1.3}),
    attack('Grand Dessert Carousel',3,'Rotating luxury pastry stand applies Sugarcoat.'),
    buff('Sugarcraft','sugarcraft',52.5,0),buff('Royal Icing','icing',18,0),
    attack('Palace of Sweetness',8,'Penthouse cake descent consumes Sugarcoat.')
  ],[
    attack('Psychic Grab',1,'Lift mobs ahead into a cluster, then throw the whole pile.',{}),
    attack('Checkmate Sequence',1,'Hold to trap one target while chess pieces attack in their movement patterns.',{}),
    attack('Board Collapse',8,'A perspective chessboard strikes, collapses and drops a finale piece.',{}),
    buff("Grandmaster's Eye",'crit',69.4,0),buff('Accelerated Mind','speed',26,0),
    attack('Cityfall Checkmate',8,'Rain the street set from the sky, finished by a falling HDB block.',{})
  ]
]
export const basics=['Golden Fang','Avocado Rush','Twin Fang Combo','Sound Check','Pillow Toss','Silk Waltz','Flipper Assault','Pastry Atelier','Calculated Throw']
export const buffLabels={speed:'attack speed',guard:'damage reduction',crit:'critical chance',power:'damage',regen:'max HP per second',mana:'max MP per second',reflect:'damage reflected',echo:'extra shadow damage',sugarcraft:'damage',icing:'marked finisher bonus'}
// Unlock is the first usable row. All later upgrades follow the global ladder.
export const stagesBySlot=[10,20,20,20,30,60,1].map(start=>[start,...TIER_BOUNDS.filter(level=>level>start)])
export const types=['MT1','ST','MT2','Buff','Buff','AOE','Basic']
export const unlock=slot=>slot===7?10:stagesBySlot[slot]?.[0]??Infinity
export function stageAt(level,slot){
  return (stagesBySlot[slot]??[]).filter(l=>l<=level).length
}

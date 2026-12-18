// One row per PenPen, in save order. Slots are first MT, boss, second MT,
// first and second buffs, area finisher. Motions select hand-drawn poses.
function attack(name,motion,note,options={}){return {name,motion,note,...options}}
function buff(name,stat,base,step){return {name,stat,base,step}}
export const techniques=[
  [
    attack('Crescent Tempest',1,'Fan banana crescents through the lane ahead.',{push:34}),
    attack('Solar Piercer',4,'Hold to stream golden bananas at one foe. Prioritises bosses. Costs MP per volley.',{boss:1.25,channel:true}),
    attack('Heavenly Quiver',0,'Launch a skyward volley. Falling bananas stun nearby enemies.',{rain:true,stun:1.2}),
    buff('Windrunner','speed',55,15),buff('Sovereign’s Quiver','guard',32,7),
    attack('Banana Kuji Kuji',8,'Call a meteor shower of bananas that leaves enemies dazed.',{stun:1.8})
  ],[
    attack('Guac Scattershot',1,'Fire a shotgun fan of avocado pellets that root enemies ahead.',{stun:.72,status:'root'}),
    attack('Longshot Pit',4,'Snipe one foe with an explosive avocado. Each detonation hits harder.',{ramp:.09}),
    attack('Orchard Salvo',2,'Launch arcing avocado rockets that burst and root enemies on nearby ledges.',{stun:1.7,status:'root'}),
    buff('Orchard Bloom','regen',3,1),buff('Jade Husk','guard',40,8),
    attack('Avocado Airlift',0,'Call a PenPen jet to carpet the field with avocado bombs. Recover 15% HP.',{heal:15})
  ],[
    attack('Void Reaver',1,'Dash through enemies and return to the starting point.',{pace:.8}),
    attack('Chaos Execution',2,'Four-stage execution chain against a single enemy.',{final:2}),
    attack('Phantom Crossing',4,'Flash through nearby shadows and return to your starting point.',{blink:true}),
    buff('Kuji Double','echo',26,8),buff('Lightning Feet','speed',90,20),
    attack('Black Sun',8,'Collapse an eclipse into crossing cuts. Double the last strike.',{final:2})
  ],[
    attack('Sonic Resonance',0,'Short-lived forward-travelling compression fronts.',{stun:1.1,status:'phones'}),
    attack('Perfect Frequency',1,'Focused harmonic beam against one foe, prioritising bosses.',{ramp:.1}),
    attack('Bass Drop',6,'Radial bass pulses disperse incoming shots.',{clear:true}),
    buff('Presto','speed',100,0),buff('Blue Refrain','mana',5,2),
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
    {...buff('Dance of Spring','speed',15,5),note:'Gain 15/20/25 percentage points of attack speed and double Flow gains.'},
    {...buff('Silken Aegis','guard',38,9),note:'Gain 38/47/56% guard and 5/8/11 percentage points of evasion.'},
    attack('Eternal Sakura',8,'Open the garden, consume Seals and bind nearby enemies for 3s.')
  ],[
    attack('Tidal Palm',4,'Send up to four successive wave attacks forward.'),
    attack('Yokozuna’s Judgment',1,'Lock one target for three stages. The final strike hits twice as hard.',{final:2}),
    attack('Seismic Undertow',6,'Slam down and erupt geysers. Stuns for 1.3s, plus 0.4s when empowered.'),
    {...buff('Sumo Spirit','power',29,8),note:'Boost power and gain extra Momentum every third successful builder.'},
    {...buff('Unshakable Stance','guard',45,8),note:'Water armor grants guard and reduces knockback by 75%.'},
    attack('Leviathan Sovereignty',8,'Descend with a giant tuna. Stuns for 1.6s, plus 0.5s when empowered.',{slam:true})
  ],[
    attack('Pâtisserie Parade',1,'Staggered pastry barrage; builds recipes and applies Sugarcoat.'),
    attack('Royal Entremet',4,'Construct and drop a tiered cake on one boss-priority target.',{boss:1.3}),
    attack('Grand Dessert Carousel',3,'Rotating luxury pastry stand; builds recipes and applies Sugarcoat.'),
    buff('Sugarcraft','recipe',1,0),buff('Royal Icing','icing',1,0),
    attack('Palace of Sweetness',8,'Penthouse cake descent and pastry rain; spends recipes.')
  ],[
    attack('Kinetic Grasp',1,'Close a psychic hand over foes ahead, confusing them.',{confuse:1.6}),
    attack('Singularity Crush',7,'Compress debris into one target. The last hit deals 2.4× damage.',{final:2.4}),
    attack('Gravity Break',2,'Collapse levitating rubble and scatter enemies in confusion.',{confuse:2.8,push:42}),
    buff('Third Eye','crit',32,7),buff('Accelerated Mind','speed',75,15),
    attack('Event Horizon',8,'Collapse a singularity and stun nearby foes.',{stun:2.2})
  ]
]
export const basics=['Golden Fang','Pit Pistol','Twin Fang Combo','Sound Check','Pillow Toss','Silk Waltz','Flipper Assault','Pastry Atelier','Psychic Flick']
export const buffLabels={speed:'attack speed',guard:'damage reduction',crit:'critical chance',power:'damage',regen:'max HP per second',mana:'max MP per second',reflect:'damage reflected',echo:'extra shadow damage',recipe:'extra Recipe Stack',icing:'recipe and Sugarcoat retention'}
export const stagesBySlot=[
  [10,20,30,40,50,60,100,150],[20,30,40,50,60,100,150],[20,30,40,50,60,100,150],
  [20,40,50],[30,40,50],[60,100,150],[1,10,20,30,40,50,60,100,150]
]
export const types=['MT1','ST','MT2','Buff','Buff','AOE','Basic']
export const unlock=slot=>slot===7?10:stagesBySlot[slot]?.[0]??Infinity
export function stageAt(level,slot){
  return (stagesBySlot[slot]??[]).filter(l=>l<=level).length
}

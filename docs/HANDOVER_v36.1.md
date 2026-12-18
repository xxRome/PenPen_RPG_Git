# PenPen RPG v36.1

The combined release follows v36.0. The original offline HTML files and integration notes are archived under docs/pengu-reference and docs/pendy-reference. Only dist is needed by the web client. The deployment target and save schema are unchanged.

## Installation

Extract the complete ZIP to a fresh folder or merge the overlay into v36.0 with the game and launcher closed. Keep existing savefile contents. Run Play PenPen RPG.bat for local play. No personal saves are distributed.

## Controls

| Default | Pengu · Tidal Yokozuna | Pendy · Ribbon Dancer |
|---|---|---|
| Z | Flipper Assault, hold for up to four stages per loop | Silk Waltz, hold for three linked steps |
| X | Tidal Palm, hold for successive waves | Sakura Tempest, hold to channel and release to retract |
| V | Yokozuna’s Judgment, three stages on one target | Crimson Embrace, three linked patterns |
| B | Seismic Undertow, slam and geysers | Thousand Ribbons, nearby platforms |
| A | Sumo Spirit | Dance of Spring |
| S | Unshakable Stance | Silken Aegis |
| D | Leviathan Sovereignty | Eternal Sakura |
| C | Hold on the ground to surf for up to 5s. Steer left or right. | Tap up to three times to rise, glide, then descend. |

The same actions use current bindings and pointer controls. M tracks Momentum and F tracks Flow on the basic attack button. Resource details are in Skills.

## Combat and movement

Pengu has independent Z, X and V timers. Z grows from two to four stages at levels 1, 10 and 20. X grows from two to four at 10, 30 and 60. Damage and recovery weights are normalized over unlocked stages. V prioritizes bosses and resets on loss of the locked enemy. A adds one stack every third eligible success. At five stacks B and D spend at cast start for 15% more power and extra stun, or V3 spends for 20%. Stacks start decaying after six seconds. S uses native guard and cuts incoming knockback by 75%. Surf has one payment, one hit per enemy, a one-second cooldown on end and a 0.55s wake fade. Slams do not confer immunity.

Pendy gains one Flow per successful damage cycle, two during Spring. Flow starts decaying after four seconds. At six gain five speed points. At nine gain ten speed points and 10% power. Up to three Seals last eight seconds. V3 and D consume once per enemy for 6% each. B, V3 and D immobilize for 2, 2.5 and 3 seconds respectively. Boss durations are halved and resistance lasts three seconds. B has a fixed 3s cooldown. The C link window lasts 0.45s, with a 0.18s buffer at the end of each of the first two steps. Glide uses actual one-way surfaces. Z2 pose data survives into the Z3 combo window. V uses 97 samples per strand. The B summon uses the rendered enemy height, falling back to its combat dimensions before first render.

## Engineering notes

- dist/js/combat/pengu-skills.js and pendy-skills.js adapt the supplied controllers, original procedural drawing and material code. The shared skill-motion.js handles collision sweeps, landing and scene framing. revised-config.js exposes the stage metadata and timing calculations used by the game.
- Hero IDs 5 and 6 keep Mage and Warrior progression. Native spell budgets include learned points. Equipment, boss and critical multipliers pass through Adventure.strike. The historical Pendy weighting remains in the shared budget calculation so other classes keep their coefficients. Ribbon binds use a separate AI timer with no legacy 1.5× multiplier.
- Per-cast references, resources and movement stay out of saves. On map load the controller is rebuilt. Hero changes and death clear the outgoing kit. Native cooldowns continue through the existing save system.
- Artwork reuses the existing byte-identical two bodies and Pengu portrait. Added nine water atlases, a tuna texture, four scenery plates and the garden. Icons for these two heroes were rendered from their new effects. The optional preview synthesizer is omitted in favor of the game's audio path.
- Backdrops use aspect-fill behind terrain. World-space effects follow the camera. Native map edges, solid obstructions and ledges replace preview bounds. The native damage display remains in front, which can obscure cinematic details in large crowds.
- The reference folders are compact archives of the design inputs. Keep the original implementation ZIPs for their separate generator and browser-test files.

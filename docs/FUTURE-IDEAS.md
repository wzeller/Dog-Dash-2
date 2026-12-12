# Future ideas from the handwritten design pages

Transcribed from the pages dated September 22 and September 24, 2026. These are future ideas, not claims about implemented gameplay or commitments for this trailer. Bracketed text marks uncertain handwriting.

## September 22 (implemented 2026-09-27)

Now in the game as the Pebble Cove Boardwalk (Lego Hotel, Cove Cinema playing the real trailer, the drivable floating island), the Gnardog Derby and motor pool in Gnardog Reach, the Red Planet with its red moon and twenty dogs, the army counter, and the crystal shrine's Final Battle against Denison. The lava island was already covered by the Death Trap's lava world. The monster dog's name is read from the handwriting as "Denison".

Original transcription:

- Add a Lego [hotel?] and a lava island.
- Giant Gnardog village with planes, cars, boats, a moon rover and motorcycles.
- Gnardog racetrack where they race each other.
- A floating island boat you can drive.
- Movie theater with real movies inside.
- Huge zombie island on another planet, with a red moon. Fight with water guns and free 20 friendly dogs, who join your army.
- Each mission grows the army toward a final battle between good and evil.
- Meanwhile, enemies invade the home island and seek a crystal. If they obtain it, they unleash [Demon?], a giant monster dog.

## September 24 (implemented 2026-09-26)

The September 24 page is now in the game as Death Trap Island, Colossus Isle, the Sky World and Level 1; see the README for how each plays. Departures from the page: the villages have six houses each (the handwriting was read as six, not 500); the 20-house city is Lantern City on Colossus Isle; the "ATV with gang" became the Ranger ATV plus a roaming Rustpaw gang on foot; and only Level 1 exists so far, so "levels begin" currently means one level.

Original transcription:

- Death Trap Island: a pyramid trap leads to a lava world full of zombies. Escape requires stealing an invisibility cloak from a giant zombie Gnardog monster.
- Another island ten times larger than Gnardog Island, with all vehicles, an enormous cruise ship, four villages with 500 houses each, and a sky temple.
- The sky temple is accessible by helicopter and contains a portal to another realm.
- Sky World is above the clouds. Ghosts guard the entrance and require hot water to defeat; zombies require cold water. A motorcycle awaits.
- After completing Sky World, return to the larger islands: “levels begin.”
- A 20-home city has armed ATVs [for dogs?]. Race an ATV to rescue a kidnapped dog from a villain on a track.

## Chat requests, October 2026 (implemented 2026-10-09)

- A rainforest island with a broken-down lab in the middle where you craft things for other missions → Verdant Isle and Research Station 7 (tonic, cloak, overcharge cell, mega bombs, Kaiju Plate).
- A Blue Angels-style jet that drops bombs → the display jet (key 7, F drops, yellow bomb sight).
- Godzilla on the lab island, with a burrow → the burrow mound, tunnel and den; sleep / roam / hunt / stomp / atomic breath; bombs drive it off; kaiju scales.
- Bounce off bridge sides instead of getting stuck → vehicles glance off walls and railings.
- Missiles and bombs should actually blow things up → generic demolition for bombs, battle-car shells and Godzilla's breath.
- Whales in the ocean → four humpback pods on deep-water loops.

## October 5 page (received 2026-10-09)

- We want to build a battleship, and a battle plane. These will have guns.
- We want to change the structure so that vehicles and other cool stuff from the island worlds gets unlocked one at a time, and each corresponds to a level, where the thing/vehicle from the island world is crucial to solving the level. Similarly, the prize or special object at the end of the level is needed for the next mission in the island realm. This alternates till the end of the game.
- The levels will be first-person-shooter style, like Doom / Dog Dash 1, where you are going from planet to planet inside Earth, called Oogalopolis. As you get deeper, it gets redder/hotter, and each level is a separate element and themed after it. Your ultimate goal is to get to the lava portal. Difficulty increases as you get further along.

The October 5 page was implemented 2026-10-09: the battleship DDS Pebble and the battle plane (assets/mission/warfare.js), Oogalopolis (assets/mission/oogalopolis.js) and the alternating campaign (assets/mission/campaign.js).

## Chat requests, 11 October 2026 (implemented the same day)

- Use Blender to improve the battleship and make it faster → models/battleship/build_battleship.py, top speed 27 m/s.
- Design and pick an avatar → the avatar designer (key B).
- Dog mode: Pebble is the main character and the ranger the companion; later, different missions for dog mode → `c.dogMode()` hook for mission modules.
- Make sure our house's roof and other objects are solid → roof platform/collider, scenery solidify pass.
- A parking area near our house to assemble all the main vehicles once unlocked or in free roam → the motor pool.

## Chat requests, 17 October 2026 (implemented the same day)

- Avatar builder: round flat spots on the dog; an outlaw face bandana option (ranger and dog).
- Power-ups that give special powers, placed in hidden areas → assets/mission/powerups.js (eight cores, P to use, [ ] to pick).
- A new island with an autonomous army that builds tanks and boats, on our side for the final battle; all four looks as separate fleets → assets/mission/alliance-isle.js.
- Frost Hollow door bug (Q both cycled weapons and flipped hot/cold) → T now toggles hot/cold.
- Use Blender to improve the look of the army vehicles → eight fleet models in models/fleet.
- Why are all the dungeon levels the same? → per-planet room layouts, props and floor hazards.
- Stuck in level 3 of dungeon two, too hard → difficulty pass (gentler scaling, smaller Shadow Deep waves, heals per wave, resume at the current wave after a knockout).
- Army island: produce boats and tanks faster, produce planes (Blender), armies faster and more → production rates/caps, barracks training, four plane models, hangars, air patrol and bombing runs in the Final Battle.
- Army island 10× bigger, hundreds of troops, underground monorail between the islands (2026-10-18) → r 950, instanced squads 60/fleet, assets/mission/monorail.js.
- Military island carriers that carry tanks and planes, and a vehicle transport ship for the player (2026-10-18) → fleet `<style>_carrier` Blender models, carrier units in alliance-isle.js, DDS Mule in assets/mission/transport.js + models/transport.
- Armory Island (2026-10-31): large jungle island with armories; front desks to design your own gun and battle car → assets/mission/armory-island.js. Also requested: a bridge home↔Alliance Isle, Godzilla swims and can be killed.

## Chat requests, 10 November 2026 (implemented the same day)

- A new island with a car designer: pick from several styles, colours, wheels, accessories and weapons, and the cars should persist when created → Chop Shop Island, assets/mission/chop-shop-island.js. Unlike Armory Island's single reworkable battle car, every car you build keeps its own bay in a six-bay garage (scrap one to free a bay when full) and is saved in this browser and in the save file.
- Gnardogs more deadly and ferocious, with vehicles (2026-11-23) → assets/mission/gnardog-warbands.js (riders, cutters, wings, raids on the north beach), pack rage in game.js, faster biting battle raiders.
- Boss Island / Super Prison from the hand-drawn map IMG_5552 (2026-11-23): gun towers, cell blocks, the SAC castle and vault, military base, three forts, ghosts and zombies, the Boss (Drizzer the Warden) cave → assets/mission/boss-island.js.
- Three black bomber submarines and three aircraft carriers, Blender-rendered as realistically as possible (2026-11-29) → models/submarine, models/carrier, assets/mission/navy.js.

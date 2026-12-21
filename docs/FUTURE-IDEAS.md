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

## 2026-12-16 — "Killer Islands (no luck)" map (IMG_5929) — implemented 2026-12-16

Key: △ = space shuttle · A-12 = A-12 Blackbird · K-12 = Korean Air · Ⓑ = bomb · ⊠ = death trap · N/B = nuclear bomb · shark.
Five islands joined by plank bridges; the big top island has a row of traps/bombs along its top edge, shuttles, bombs, K-12s and
A-12s, a nuke in the corner, and "portal to island / main island" to its right. The west island has the acid pit (HOT), a portal
home dial, K-12s, an A-12, a shark pool and shuttles. The middle island has a shark lagoon, nukes and bombs along its top edge,
K-12 and A-12, shuttles and traps. The east island (with "Hindenburg" written beside a shuttle) has bombs, traps, nukes and a
lagoon with sharks. The south island is a long beach of K-12/A-12, bombs, nukes, traps and shuttles.
Built as assets/mission/killer-islands.js at (−1600, 2500).

## 2026-12-19 — "Dungeon Islands" map (IMG_5931) — implemented 2026-12-19

Key: D = dungeon · SD = super dungeon. Three islands in a vertical chain joined by bridges marked B (bombs) and X (death traps);
H = helipad with a helicopter drawn beside each; G = guards; flags on the gatehouses; rows of "ooooo" kennels on the middle island;
the big south island holds the SD block with cells, a D, another SD, cages and a portal; side bridges to small circled islands
"to castle island" (left) and "to Killer Islands" (right); one more small portal island hangs off the south tip.
Built as assets/mission/dungeon-islands.js at (1800, 2450).

## 2026-12-19 — dictated in the bug box on Mammoth Isle at (−1278, 618): "Mammoth City" — queued

"I want a city right here with big big skyscrapers and you can go in them, every floor; and there's a hotel, a bank — you can go in all
of these; you can get jobs, from like a pizza place or something, and you can go in and you can use the motorcycle for a pizza
motorcycle and deliver them to houses." → a city district on the north-east of Mammoth Isle: enterable skyscrapers (lift to every
floor, like the Lego Hotel's glass lift), a hotel, a bank, a pizza place that gives delivery jobs on the motorcycle to the village houses.

## 2026-12-19 — dictated in the bug box (queued)

- **Ginormous parking lot** south of home base (around 0, 200 — the hill behind the house): "a big wide space for every single vehicle in the game" — one bay per land vehicle and aircraft, replacing the motor-pool terrace.
- **Ginormous watchtower** on the Mammoth Isle mountain at (−1903, 157): a little building on top with beds, a ramp for the car and the motorcycle to drive up, a garage, and a railed ramp to walk up.
- **Blue Angels**: fighter jets on all the giant aircraft carriers; the submarines' and ships' boarding ramps/gangways come off (retract) while they move; ships and submarines go faster.
- **Airport on Alliance Isle** (dictated at 757,−867): "a bunch of planes, like 80 planes, that the army guys and all the other guys can go on", and "more people walking around — on Army Island there's no people, only on the base": an airport with transport planes the troops board, and civilians/soldiers wandering the island.

## 2026-12-19 — "Jungle Islands" map (IMG_5932) — implemented 2026-12-19

Four islands wrapped in rings of "ooo" jungle. Top-left: the SAC castle (H helipad on top, a gate, a cell grid, B below) with a bridge
(B B) east and a line to a portal islet top-left. Top-right big island: a cell/grid box, a dark bunker doorway, an H helipad with a
pyramid tent "key to bomb blowing-up station inside", a round ⊗ station, + crosses, a lighthouse at the left, two portal islets
top-right and "to Killer Island" at the right. Bridge (B B) south to the big bottom island: G G guards at the top, a T tower in a
circle, X traps, a bridge west (B X) to a pyramid "key to castle inside", bridges south-east and south to portal islets, and
"to Killer Islands" bottom-left. Built as assets/mission/jungle-islands.js at (150, 3180).
- **Request** (Colossus Isle, 585,21,1150): can there be a ginormous library right here  you can take pictures of a book you made and put it in so other people can read it and you can click on the book then you can see the book so then you can take out the book and read it
- **Request** (Colossus Isle, 839,214,1115): Derby dragons in the sky that you can tame them with the bones and Godzilla's Lair by pressing e in Godzilla's lair pressing e near the bones can get you the bones to bring to the dragons you can tame them and ride them around and can there be lizards on the ground so you can tame with ginormous flies can there be ginormous flies in the sky that you can shoot down with your guns
- **Request** (Colossus Isle, in flight): it is glitching when we move around → autopilot (hold course/altitude) for the planes and helicopters; gun hits that scorch/crater the ground; B as a bomb key.
- **Request** (Colossus Isle, in flight): playing that you put on a autopilot  and then you can shoot down whatever you want the guns are strong so they make a big dent in the ground  and you can launch bombs from the guns bomb is B → autopilot (hold course/altitude) for the planes and helicopters; gun hits that scorch/crater the ground; B as a bomb key.
- **Request** (Motor pool): can we have  10 hundred horses running around on home base Island
- **Request** (Mammoth Isle): can we have a ginormous city with 100 houses and a lot of pizza shops and can the  people drive cars and there's a car shops and you can  and you can get jobs and you can get paid there's Pizza motorcycles guys drive around on motorcycles and there's a lot of banks a lot of skyscrapers and you can all go in them  and there's  a lot of  play there's  a lot of playgrounds there's a big Park  and there's a bridge  and there's a river  and you can  get boats in the river and  you will get paid when you do the jobs  and you can rob the bank if you want to but then to please can come after you and they can shoot
- **Request** (Explore at your own pace): can we make Mammoth Island bigger
- **Request** (Mammoth City): each level of the buildings can there be different rooms and stuff like that  and can we have the people drive cars  in Mammoth City
- **Request** (Mammoth Isle): can we have a new city  on Mammoth on Mammoth Island  can it be bigger  with a 100 houses  you can go in  20 skyscrapers  that you can go in  and a lot of pizza places and a lot of banks you can rob the banks and the police come at you and shoot at you with guns  and you can run away in a getaway car  and there'll be a river and there's a bridge over it  and there's a lot of people there's cars motorcycles people driving cars people on motorcycles  and can we expand Mammoth Island to be bigger
- **Request**: can there be a castle that I can go in and there's catapults on it and you and there's five floors each floor is different there will be soldiers waiting for me and all and the dog soldiers waiting to fight the final battle and all the battle guys will come  and  do the battle too
- **Request (2026-12-20, dictated on Alliance Isle)**: We want A ginormous mansion with cannons and wall surrounding it and can we have planes and helicopters with it and can we go inside it and all the rooms are different and their stairs up to each room and there's ramps to each room and there and you can make friends in the rooms and you can get guns from the rooms and some and some of the rooms have spiders that you need to kill and there's some ginormous spiders that you need to kill with your guns and swords there will be swords in the armory and there will be a armory with gun swords And tigers and spears
- **Request (2026-12-20, dictated on Colossus Isle)**: Can we have a guard tower that has a ramp and guns and it is big and you can go inside the rooms each room is different there is guns in each room you can collect the guns there is a armory with swords and and tigers And there is a bomber car that you can make and there is a building that you can make unlimited cars with and you can design your car and there's a list of all kinds of dog dash cars and other cars in the world That you can choose from and you can upgrade them with guns and other stuff like that and they'll be army equipment from all around the world and you can make more of it by cloning it in a cloning machine They'll be on the second floor of this ginormous scar to
- **Built 2026-12-20**: Thornwall (stronghold) covers the mansion request and the enterable-floors parts of the castle and guard-tower requests; open: catapults + soldier battle, car factory.
- **Built 2026-12-21**: Pebble Heights (mega-city) covers both city requests and 'bigger Mammoth Island'.
- **Request (2026-12-20)**: The flames don't burn anything can they catch the trees on fire And can we teleport the cars can there be a portal on every island that you can teleport a car into into the portal And then you can decide which island do you want to go to with the portal then you can transport cars faster
- **Request (2026-12-21)**: drive every single vehicle on Boss Island and every other island (today most parked vehicles are scenery).
- **Request (2026-12-21, from a helicopter over Pebble Heights)**: in the police cars go off-road and can there be a monster truck rally  and can there be  a target practice with bow and arrows and can we make  a humongous mansion  and can we make there be 200 more houses and can we expand the island a little more and fix all the glitches around it  and can we have two rivers instead of one and can the boat and can there be police boats and fire boats and can we shoot down any buildings in  the whole  dog Dash 2 with the bomber helicopter
- **Request (2026-12-21)**: can the please have planes and helicopters that shoot guns and can we do get tickets from the police if we go too fast and if we don't pay them they try to shoot us and  if and they don't shoot us right away in the cars can they  put us in jail  and then we need to break out

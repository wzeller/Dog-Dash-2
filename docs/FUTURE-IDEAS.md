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
- **Built 2026-12-21**: the Car Factory (guard-tower request's car part).
- **Built 2026-12-21**: catapults + the final battle at Thornwall (castle request complete).
- **Request (2026-12-21, Colossus Isle)**: I want a ginormous Watchtower with the ramp and a ginormous house on top and a wall around it with a gate and a Armory and  houses around it four houses and eight little watchtowers around it  and I want it to be really big and have  a house on top of it and it a really big building on top of it that you can go in and there's armories with guns  and swords  and can we make there be  planes bomber planes and can there be  a lot of army vehicles and take pictures of Army equipment all around the world and can we put it in here everything from all armies can we put them in here  on this island and can they and can we put them outside
- **Built 2026-12-21**: the Hilltop Outpost (ginormous watchtower complex on Colossus Isle).
- **Built 2026-12-21 (Stormkeep)** — request was: have more trucks  20 more trucks around here and can they look more modern than this and can we have bomber planes and can we have bomber helicopters and can we expand this so expand the Watchtower so there's a bridge to another ginormous Watchtower and that one has a lot of guns and trucks and there's going to be a gate to the other Watchtower and the other walk Tower  call  really really really really tall it will be taller than  five of these watchtowers and it will have lots and lots and lots of guns and will be able to shoot them and will be able to go on the castle walls
- **Request (2026-12-21)**: railings everywhere; improve the stairs on all the ships and boats.
- **Built 2026-12-21**: police 2.0 (tickets, jail + breakout, police helicopters).
- **Built 2026-12-21 (Stormkeep)** — request was: can we make a giant castle with a bridge connecting to  the big castle  in this Watchtower  can it be near the town on  the island and can you take pictures of all the Army equipment around the world and put them in and can we be able to go in the building  and can we and can there be armories and can we get guns from the armories and can there be a chart where we can design our own guns can there be shops near it  we can design  more than 500 pains more than 500 boats and more than 500 cars and can we design tanks and trucks  with guns
- **Built 2026-12-21**: dragons, lizards and giant flies (wild creatures).
- **Built 2026-12-21**: a second castle report (long tall building, guns guarding it, a wall, connected to the watchtower, five little watchtowers with ramps, autopilot planes with guns, spiders around the watchtower, armories with gun shapes) folded into Stormkeep. Not done from it: 'little ramps on the (big) watchtower' — the ginormous watchtower already has its three-leg ramp.
- **Built 2026-12-21**: wildfire (flames, shells, dragon fire and bombs set trees burning; the fire spreads, chars and regrows) and car portals on every island (drive into the ring, pick an island, arrive still driving).
- **Built 2026-12-21**: vehicle guns — every drivable army vehicle at the Outpost, the Spire and Stormkeep fires (cannon / machine gun / rockets).
- **Request (2026-12-21, Colossus Isle)**: can I have a ginormous Castle bigger than all the others can I and can we go inside on all the floors and can I have guns wall surrounding it and can we have planes a workshop in it you can design houses and buildings and can all be vehicles on this island be shootable  and can there be bummer helicopters and a lot of Tanks  and every all every  military equipment  that is ever built and can we shoot those two and can we go up on the walls and can there be catapulting guns and can there be cannons
- **Request (2026-12-21, Stormkeep)**: can we go in all of the floors in this building and can eat floor be different and  can there be other people fighting it in the army  and can the Army help destroy the dragon and destroy all the nardogs and can there be a special portal the Army walks into when I call them on a special device in this Castle
- **Built 2026-12-21**: Stormkeep expansion — five enterable keep floors (lift stops at each), the War Horn and your own army of riflemen, the wall walk with bridges and cannons, four more tanks. Still queued from the ginormous-castle report: catapults, bomber helicopters, destructible (shootable) vehicles, a workshop for designing houses and buildings, an underground dungeon/river escape (the library-castle report).
- **Request (2026-12-21, Colossus Isle)**: make a humongous Castle next to the library Can it have dungeons underground and can it be so big can it have a bridge to all the other castles and can there be  armories and can there be  gun look like stuff that looks like guns and you can shoot them and can there be Army equipment and can there be all kinds of Army equipment can there be tanks boats  well a river that has boats underground so we can get out just in case the dragon finds a way to get us and  can there be all kinds of guns just waiting  around to be fired and can there be a wall around it so no one can get in and in the courtyard can there be  watch towers with guns  and catapults can we go on the castle wall and can there be guns in catapults on the castle wall and cannons on the castle wall
- **Built 2026-12-21**: Stormkeep catapults and bomber helicopters; shootable (destructible) vehicles everywhere. Left from the ginormous-castle report: the house-and-building workshop.
- **Built 2026-12-21**: drive every parked vehicle (auto-drive).
- **Built 2026-12-21**: police cruisers pursue off-road. Still queued from that report: monster-truck rally, bow-and-arrow range, a humongous mansion, 200 more houses with a bigger island and a second river, police and fire boats, bombing down any building.
- **Built 2026-12-21**: the archery range (bow and arrows) in Pebble Heights park; make friends with a downed dragon (it fights for you). Ride your dragon: built too.
- **Built 2026-12-21**: the monster-truck rally.
- **Built 2026-12-21**: the Humongous Mansion in Pebble Heights; the 🧭 point-the-way map toggle.
- **Built 2026-12-21**: police boats and a fire boat on the Pebble Heights river.
- **Built 2026-12-22**: the Library Castle (dungeon, underground escape river with a boat, armory keep, army yard). The four castles are now: Stormkeep, the Library Castle; next: Longwall (west of the Outpost) and the Colossus (near Cliffhaven) so the 12:16/12:43/13:08 requests each get their own castle.
- **Built 2026-12-22**: dragons are friendly from the start (C calls one down to ride).
- **Request (2026-12-23, from the Gunship over the Gnardog warband)**: can the nerdogs have a five giant castles and can the nardogs shoot guns at us and can we take out their castles and can they have tanks that have not dogs can drive and planes did not dogs can drive and can we have  boats sitting our dogs can drive but can all of them have guns and can they look super cool and can there be cars with guns all of them shoot  and they have a lot of castles and bridges to each of them and you can take out the cannons
- **Request (2026-12-23, Pebble Heights)**: can we be able to make fires with the flamethrower on the bridge and on buildings so the fireboat needs to get them and can there be a firehouse with fire trucks  and can there be fire planes  and can there be fire helicopters it shoot water at fires
- **Request (2026-12-23, the Ginormous Library)**: put some famous stories in the library so we can check them out and read them or listen to them
- **Request (2026-12-23, Colossus Isle east of Meadowbrook, 1238,734)**: the super long building right here it's tall and it has guns and can you take pictures of  all military equipment  that armies use  and put it in the game and then can we  and can we make them usable and can we have tanks  and can we have  a big Courtyard a castle wall in a bridge to the other castles and can it have a dungeon  in one of the floors and can you go in all the floors  and can there be guns on top of the building  and can there be a plane runways  and all of these shoot and can we have  a Armory with lots of weapons  and  then can we have in the courtyard  can we have something that can design a building then you can place it anywhere in the game  and the and can we have something where you can design a boat and a plane and there's options if you can shoot what color what kind of gun  how big  how small  and something like  that → this is Longwall, the planned fourth castle.
- **Built 2026-12-23**: the FAMOUS STORIES wall in the Ginormous Library — thirteen classic tales (Aesop, Grimm, Andersen and folk tales) on lecterns along the west wall; E takes one out, ← → turn the pages, 🔊 reads it aloud from the page you are on; the HUD counts how many you have read.
- **Built 2026-12-23**: the Gnardog Citadels (assets/mission/gnardog-citadels.js) — five gnardog castles (Fangspire, Howlfort, Bonekeep, Rustwatch, Snarlhold) on the west half of the Gnardog homeland, joined in a ring by five high bridges over carved ravines. Each has four gates, corner towers with cannons that shell you, gnardog gunners on the wall walk, a spiked keep with ember windows, a ramp to the wall walk, two patrol tanks, a Howler bomber circling above; a Fang racer with a bolt thrower patrols every bridge and three Fang cutters prowl the sea off the west shore. Everything shoots and everything can be wrecked; enough bombs inside the walls bring a citadel down (saved; the gnardogs rebuild it 15 minutes later). On the harbor map under ✨ New places.
- **Built 2026-12-23**: the Fire Department (assets/mission/fire-department.js) — Pebble Heights houses and towers and every bridge deck can catch fire from the flamethrower, bombs, shells and dragon fire; fires spread, hurt, burn out into charred shells and are rebuilt four minutes later. The firehouse on the north shore east of the river has two drivable fire trucks (click/F sprays the roof monitor), a fire helicopter (spray with click/F, water bombs with B; left on its pad it launches itself to fight any city fire and flies home) and the River water-bomber, a seaplane moored on the river (B drops water bombs, landing on the river scoops more). The river fire boat now hunts structure fires too.
- **Built 2026-12-23**: Longwall (assets/mission/longwall.js), the fourth castle, on Colossus Isle's north shore between Meadowbrook and the Sky Temple mesa — a 150 m keep with five enterable floors (Great Hall, Armory with gun tables and racks, Barracks, War Room, Gun Gallery) joined by switchback ramps at the west end, a roof deck with six mannable cannons, a walled yard with three gates, corner-tower cannons and a wall-walk ramp, ten drivable army vehicles that all shoot, an airstrip north of the wall with two fighters, a suspension bridge over the ring road to Stormkeep, a dungeon under the keep's east end (ramp down from the Great Hall; three cells barred on every side and the top) with a tunnel north under the wall and the airstrip to the shore, where the Sea Fang (a fast army gunboat, kind 'ship' with its own drive) waits, and three workshops outside the south gate — Building Works, Plane Works, Boat Works — where E designs a building, a plane or a boat (colour, size, guns or not) and J places it anywhere in the game (boats launch on the nearest water). Covers the 12:22, 12:35/12:37 Longwall reports (and the earlier 'house-and-building workshop' leftover). Not done from them: 'every single army weapon in the world' beyond the ten yard vehicles and the Gun Gallery.
- **Built 2026-12-23**: every enemy vehicle can be taken over — the Gnardog Citadels' tanks, Fang racers and Fang cutters (plus a parked Howler at each citadel you can fly), the warband camp's Fang Riders and Cutters, the first two tanks, first boat and first plane of each Alliance fleet; the crew stops while you drive and carries on from wherever you leave it, wrecks lock until they respawn and throw you out. Boss Island has the zombies' own vehicles (the hearse, the bone truck, the Ghost gunboat off the pier) and every third zombie fires at you from range. All of them shoot (vehicle-guns). Not done: the Howler Wings and the fleets' other units.
- **Built 2026-12-24/25 (main session)**: the Music Album, first-person shots fly at the white dot, all castles first on the harbor map, factory motorcycles no longer black-screen, a car portal at the Car Factory. My own Longwall (south of Lantern City) was dropped in favour of the queue session's Longwall.
- **Built 2026-12-28**: the Colossus (13:08 request, the 'bigger than all the others' castle) on its own island south of the home base. Still queued: sky bridges joining the castles; 200 more houses, a bigger island and a second river; railings everywhere and ship stairs.
- **Built 2026-12-28**: the Library Castle Bridge (Library Castle ↔ Stormkeep). The Colossus stays on its own island (a 1.4 km sea gap — the car portal by its kiosk is the link).
- **Built 2026-12-28**: 200 more houses in Pebble Heights. Still queued: a second river and a bigger island (Pebble Heights is boxed in by Mammoth Isle, Verdant Isle, the Chop Shop and the Killer Islands — growing it means moving one of them), railings everywhere and ship stairs.
- **Built 2026-12-28**: Pebble Heights skyscrapers can be bombed down (and rebuild). Castles and keeps stay standing on purpose.
- **Built 2026-12-28**: Pebble Heights' second river (the island stays its size, by choice). The Dec 21 police/rally/mansion report is now complete.
- **Built 2026-12-30**: Dog Dash TV (six shows). Ideas for more: a new Gnardog Wars episode each week, shows recorded from real gameplay, a cinema in Pebble Heights that plays them.
- **Asked 2026-12-30** (unclear, waiting): "looks only we're right here" at the north edge of Pebble Heights (−1345, 1040) — possibly "looks lonely"; ask what should go there.
- **Built 2026-12-30**: Dog Dash TV v2 — shows filmed in 3D with the real models, real places, a plane and a rocket, separate voices, longer multi-scene episodes. More ideas: a show maker (pick characters, a place and type the lines), new Gnardog Wars episodes, record your own gameplay as a show.
- **Built 2026-12-30**: Alliance Castle wall + watchtowers + spiders, the Humongous Watchtower with the Vehicle Camera album, the underwater world (Bubbleton, wrecks, treasure) and the Sea Pup submarine.

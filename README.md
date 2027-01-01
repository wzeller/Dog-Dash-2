# Dog Dash 2: Pebble Cove

A short island adventure about curiosity, patience, and making room for a new friend.

Open **`PLAY-PEBBLE-COVE.html`** in a desktop browser to play the complete, self-contained game. The game now runs as a **campaign**: island missions and the five planets of Oogalopolis unlock in turn (see *The campaign* below); the harbor map has a switch to **Free roam** that opens everything at once. Start with free exploration, or click **Harbor map** (keyboard **M**) to choose an optional adventure. Every destination is available immediately. Choose **Meet Pebble** for the original coastal introduction, **Project Goodwill**, **Wild Island**, **Stormbreak Island**, **Death Trap Island**, **Colossus Isle**, **Arcade Isle**, **Mammoth Isle**, **Pebble Cove Boardwalk**, **Gnardog Derby**, **The Red Planet**, the **Final Battle**, or, once the Sky World is conquered, **Level 1**. Switching destinations preserves progress and pauses the previous rescue (a ferry already sailing continues to its destination); completed destinations remain open for visits.

`index.html` is the development entry point and runs the same game using separate source and asset files. `PLAY-PEBBLE-COVE.html` is rebuilt from those files, not maintained as a separate game.

## Controls

| Control | Action |
| --- | --- |
| W A S D | Walk; throttle and steer in the buggy |
| Mouse | Look around; click the world to capture the pointer |
| Esc | Release the pointer |
| E | Interact, enter a vehicle, or get out |
| V | Switch first-person / third-person view |
| Shift | Sprint on foot; brake on the motorcycle; slow boat docking |
| F | Fire a blaster where one is equipped (Moonmist, Bastion, the lava world, the Sky World) |
| Q | Switch hot / cold water in the Sky World |
| Space | Buggy handbrake; motorcycle jump |
| 1 / 2 / 3 / 4 / 5 / 6 / 7 | Jump into the buggy / boat / plane / motorcycle / Mars rover / helicopter / jet |
| 8 / 9 / 0 | Use a crafted Heart Tonic / Catnip Cloak / Overcharge Cell (made at the Verdant Isle lab) |
| X | Vanish in your cloak (Shadow Deep); G also fires inside Oogalopolis |
| B | Open the avatar designer (ranger looks, or dog mode) |
| P, [ / ] | Use the selected power-up; pick a power |
| R | Reset the boat or an aircraft to its home spot when it gets stuck |
| C | Browse the original character gallery |
| M | Open the harbor map; choose an optional destination |
| Sound button | Toggle soft surf and discovery chimes |

Touch devices have on-screen movement and action buttons. Drag the world to look around.

## The coastal trip

Drive to the cove, meet Pebble, offer a treat, and stand still nearby until your new friend feels comfortable. Play fetch, give Pebble a scratch, and follow on foot to a hidden tide garden. Explore the pearly shell, then return to camp together. Pebble can ride in the buggy and will keep you company afterward.

The boat, plane, buildings, roaming Gnardogs, and island remain available for exploration. Mission progress automatically saves in this browser, including tamed and boarded Gnardogs, completed missions, and earned rewards. Reopening the same game file in the same browser restores progress; unfinished missions resume at a safe checkpoint with full health. A treat or ball interaction in progress can be repeated. House activities and vehicle positions are not saved. The compact upper-right controls show objectives, destinations, and mission buttons without the field-notes panel text.

Use the same browser profile and game file (or server address) for the same save. Clearing browser data also clears progress. Sessions closed before saving was added cannot be recovered. If browser storage is blocked, the game displays a saving-unavailable notice.

## Bramble Harbor fishing village

Press **M** and choose **Bramble Harbor** to visit the fishing village on the home island. You can also follow the sandy road south from camp during free exploration. The noticeboard explains independent, optional stories, with no prerequisite missions:

- **Harbor picnic:** collect bread at the bakery, fruit at Harbor Stores, and cups near the pier. Press **E** to collect one basket at a time, then deliver it at the picnic sign. Visit the three sources in any order; vehicles can transport the carried basket. The tables fill with food, and the finished picnic adds bunting and gathering villagers. Return for a snack to restore a heart.
- **Bring Biscuit home:** speak to Mara, inspect pawprints and a scarf, and find Biscuit beside the boat shed. Press **E** to offer a treat, walk him back to Mara, then press **E** to reunite them. Clues are optional if you discover Biscuit yourself. Befriended Pebble can help point out the trail, but friendship is not required. Biscuit stays in the village after the reunion.

Deliveries, a carried basket, clues, escort state, and the reunion save automatically. On reloading an unfinished escort, Biscuit waits near the square. Village interactions work whenever you visit, regardless of the adventure selected on the map; Biscuit waits while you are away. Walk up to villagers, baskets, tables, or the noticeboard and press **E** when prompted. Small wooden signs mark the shops; clues and supplies use nearby prompts instead of floating labels. The cottages are exterior scenery; activities take place outside. The fishing pier is walkable, and the small moored fishing boats are scenery. Cove Runner remains the drivable boat.

## Project Goodwill

Choose **Project Goodwill** on the harbor map. Follow the rust-coloured road west to the sanctuary, where all ten Gnardogs live together beside a purpose-built transport harbor. Leave the buggy before approaching the pack.

Untamed Gnardogs have orange eyes and can cost the ranger one heart if approached too closely. Walk within the prompted range and press **E** to offer a calming treat. Hearts appear and the Gnardog's eyes turn teal when it trusts you. After taming the whole pack, walk west to the Goodwill's gangway. The pack follows, boards automatically, and waits while you activate the orange dock control with **E**. The Goodwill then sails off the island toward a safe new home.

The five-heart display borrows DogDash 1's orange WOOF-meter styling. A short mercy window prevents several Gnardogs from removing multiple hearts simultaneously. Losing every heart returns the ranger to the sanctuary checkpoint without erasing mission progress. Fruit at home restores one heart, sleeping restores all five, and completing Project Goodwill also restores full health.

## Wild Island expedition

Choose **Wild Island** on the harbor map at any time; Goodwill is not a prerequisite. It starts in the boat at a sea channel southeast of the main island. Follow the marker to the western dock and go ashore to find six wild Gnardogs spread among fallen trees, mossy boulders, thorn patches, and pulsing steam vents. Thorns and active vents remove a heart; losing all five returns you to the Wild Island dock with your rescue progress intact.

Offer a calming treat with **E** when each orange-eyed Gnardog is within range. The larger matriarch needs a little more room. Once every member of the pack is tame, lead them to the rescue ferry on the west shore. They board automatically when you approach the dock. Activate the orange ferry control with **E** to send them safely to the mainland sanctuary.

The orange, ivory and teal Goodwill dirt bike is available beside the Wild Island dock from the start. No rescue task is required. Walk to it and press **E**, or press **4**, to ride it. Its Blender model has knobby tires, spokes, paw badges, handguards, engine details and working suspension. **Space jumps**, **Shift brakes**, and **V** switches to helmet view. Forks, rear swingarm, spring and wheels animate over terrain; landings compress the suspension. Release Space before the next jump. New games and existing saves both have immediate access. See [the Blender model notes](models/motorcycle/README.md).

To bring the motorcycle home from Wild Island, head north from the ferry dock to the **Bridge to Home** sign. The raised wooden bridge connects to the main island and carries motorcycles, buggies, and walkers. Guardrails protect its edges, and the boat channel remains open underneath. The bridge is always available, including when loading an existing save.

## Stormbreak Island

Choose this destination on the harbor map. Five labeled activities are spread around a separate island southwest of camp: escort a stranded pup to the central shelter, carry salvaged planks to repair its roof, remove three stream logs, offer treats to three nervous animals, and carry supplies to the east-shore food bowls. Press **E** near an activity. Carry one delivery at a time.

Complete **any three of the five** in any order to light the island beacon and earn a glowing kindness lantern at camp. The remaining activities stay available afterward. Progress, carried supplies, and the reward are saved. There is no deadline, prerequisite mission, or requirement to finish before returning to free exploration. Opening the map pauses play.

## Moonmist Island

Choose **Moonmist Island** on the harbor map (**M**) at any time. Defeat five cartoon zombies with the water blaster: aim with the camera and press **F** (two hits each). Nearby targets receive gentle aim assistance. Zombies can remove hearts on contact. After clearing the guards near a kennel, press **E** to free its friendly dog. Lead all three dogs to the glowing safe haven on the west shore. Combat, freed dogs, and completed rescues save automatically; other missions are not prerequisites.

## Cove Runner boat

The original player boat is now the Blender-built orange, ivory and teal **Cove Runner**, moored under the waterfront house's canopy. Press **2** to board from anywhere, **W/S** for throttle/reverse, **A/D** to steer, and **Shift** for slow docking. **E** steps onto a nearby accessible shore or pier. The boat has wave-following buoyancy, banking, animated steering and propeller, and wake/spray. Once befriended, Pebble rides in the rear companion seat. See [the boat model notes](models/boat/README.md).

## Cove Hopper plane

The original plane is now a Blender-built bush plane with a high wing, chunky tires, a visible cockpit, moving flight controls, and sprung landing gear. Press **3** to board at the runway. Hold **Space** to add power and **S** to lift the nose; release S once climbing. Throttle stays where you set it. **W/S** pitch down/up, **A/D** bank, and **Shift** lowers power or brakes on the ground. **V** opens cockpit view, **E** gets out after landing, and **R** resets to the runway. Aim for a slow, shallow approach with level wings. Once befriended, Pebble rides behind the pilot. No mission is required to use the plane. See [the Blender model notes](models/plane/README.md).

## Mars rover

The six-wheel Mars rover is based on your photographed model and approved concept. Find it beside the home-base runway or press **5** to board immediately. **W/S** drive/reverse, **A/D** steer, **Shift** brakes, **V** shows the cockpit, **E** exits, and **R** resets it beside the runway. Once befriended, Pebble rides in the second seat. Six wheel assemblies respond independently to terrain, and the front and rear axles steer. The detailed model includes textured rubber and enamel, recessed wheel hubs, panel fasteners, window seals, wipers, and lightly weathered metalwork.

Stop and press **Space** to deploy or stow the rear crane. It folds back before driving. The crane currently provides an articulated animation; picking up objects is not yet implemented. No mission is required, and existing saves retain immediate access. See [the Blender model notes](models/rover/README.md).

## Play online

The game is published with GitHub Pages from the `main` branch: **https://wzeller.github.io/Dog-Dash-2/** (and the single-file build at `/PLAY-PEBBLE-COVE.html`, the trailer at `/share/`). Pushing to `main` republishes it.

## Share an offline copy

Run `python3 build.py` for `dist/dogdash2-pebble-cove.html`, and `python3 build.py PLAY-PEBBLE-COVE.html` to update the main playable copy. Both include the game, Blender buggy asset, and local Three.js library. No installation, account, or API key is needed. The development page optionally loads web fonts; the offline copy uses system fonts.

The buggy is modeled in Blender. Its editable source, rebuild instructions, and export details are in [models/buggy/README.md](models/buggy/README.md).

## Reporting bugs while developing

Run the game with `python3 dev_server.py` (same as `http.server 8000`, plus one POST endpoint) and a **🐞 Report a bug (F8)** button appears bottom-right — only on localhost, never on the public site or the offline file. Type what went wrong; the box attaches a screenshot of the game, where you are (area, position, mode, vehicle, hearts) and the last console errors, and files it as `bugs/inbox/<time>-<slug>/report.md` + `screenshot.jpg`. Then tell the agent to *work the bugs in `bugs/inbox`*; it moves finished reports to `bugs/done/`. Or start the server with `python3 dev_server.py --auto` and every report is handed to Claude Code the moment it lands (`claude -p`, one at a time, in the background): it fixes the cause, rebuilds, runs the frontier suite, writes a `## Fix` note into the report and moves it to `bugs/done/` — reload the game to pick the fix up. The transcript is saved beside the report as `agent.log`. Press I to show or hide the info boxes (title, mode bar, keys, journey panel) — they start hidden.

## Playtest notes

Chrome checks exercised keyboard movement, the buggy's outward and return routes, patient trust building, fetch, the guided walk, waiting for a distant player, shell discovery, the buggy passenger, and the homecoming. Desktop and narrow-screen screenshots were inspected. Browser simulation is a first pass; driving feel and touch usability still benefit from playing on your own devices.

## The hidden house

The two-storey Good Dog House is beside a sheltered inlet southwest of camp, with a walkable ramp and a dock whose broad canopy covers both the pier and boat berth. On opening the game, press **2** to board the boat there, then **E** to step onto the pier and walk up the ramp. The house remains an optional easter egg: it is not listed on the harbor map, has no mission, and grants no progression reward. Its experimental interior is not part of the core adventure. Use **E** when an activity prompt appears:

- Kitchen island: eat fruit. Treat jar: give Pebble a treat. Bowls: feed Pebble.
- Toy basket: play fetch or tug; stand beside the corresponding toy.
- Staircase on your right as you enter: walk upstairs together. Beside your bed: lie down, then E to get up. Beside the dog bed: ask Pebble to sleep or wake up.
- Upstairs, opposite the stairs: E at the slide entrance to ride downstairs.
- Drive into the open garage on the left when facing the front door and brake with Space; E gets out.

Use **V** to change the view. Walk away or choose another harbor-map destination to leave. Activities last for the current page session.

The editable house and rebuild instructions are in [models/house/README.md](models/house/README.md). Both offline game copies include the house.

House playtests exercised food and treats, fetch and tug, keyboard walking up the staircase, Pebble following upstairs, both beds, the slide, driving into the garage, and returning to the coastal trip. The original coastal quest and buggy animation checks also passed.

Pebble follows at roughly four metres to keep the view clear. Walk closer (within about 2.7 metres, on the same floor) and press **E** to pet when the prompt appears; the camera shows your hand stroking Pebble, then restores your view. Gnardogs remain outside the house and garage. The front entry is clear of kitchen furniture, and the driveway ends at the garage threshold to prevent overlapping floor surfaces.


## New islands, discoveries and village preparations

- **Gnardog Reach:** choose it on the Harbor Map, or travel northwest by boat or air. This large homeland has a harbor, a wide vehicle road, pack commons, Howling Ridge and an unfinished shipyard. Use the harbor delivery console to bring the rover. The Goodwill and Wild Island ferries now sail actual routes here and unload their passengers. Voyages continue while you explore elsewhere; completed older rescues migrate here automatically. The invasion is still a future story, not an active attack or timer.
- **Roaming enemies and treasure:** seven small Gnardog scouts guard discoveries across the islands. Approach and press E to calm them; getting too close before calming them can cost a heart. Eight hidden chests contain named keepsakes and restore a heart. Discoveries and calmed scouts save automatically.
- **More Bramble Harbor jobs:** mend nets at Net & Knot, collect three bundles of litter along the village shore, and carry the replacement lens from Harbor Stores to the beacon east of the pier. Each job can be completed independently. Villagers carry stun blasters and stun approaching hostile scouts. E operates the two harbor sleep cannons: they target approaching hostile scouts offshore, otherwise their practice buoys. Friendly dogs and villagers are never targets.

## Skywatch Tower and the Blender helicopter

Choose **Skywatch Tower** on the Harbor Map. Walk to the external elevator and press **E** for a seven-second ride to the roof. Walk out onto the observation terrace, wade in the rooftop pool, or board the helicopter on the helipad. E at the elevator returns you to ground level. Safety rails surround the roof.

The **Sky Scout** helicopter was built in Blender, exported as an offline mesh and GLB, and rendered in Cycles with metal, enamel and glazing materials. Its editable source is `models/helicopter/sky-scout.blend`; studio renders are in `assets/helicopter/`. Press **6** to enter it directly. **W/S** flies forward/backward, **A/D** turns, **Space** climbs, **Shift** descends, **V** selects cockpit view, and **E** exits only after landing. **R** returns it to the rooftop. This is approachable arcade helicopter handling with hover, not a flight simulator. Pebble can ride beside you after the friendship adventure.

## The golden door and haunted castle

Choose **The Golden Door** on the Harbor Map, or find the giant tree west of the village. E at its golden door enters a castle in the haunted realm. A ghost warden visibly fires a bolt that closes the entrance portal. Speak to Pip, Ada and Luma for clues; explore around the room walls to find the silver invisibility cloak in the southwest room. E equips it. Ghosts can hurt you before you find it; wearing it prevents them from seeing or hurting you. The alternate portal in the southeast opens only with the cloak and returns you to the tree.

The realm suspends map travel and vehicle shortcuts until you escape. Losing all hearts returns you to the castle arrival point with full health. Friends, cloak, and escape progress persist; reopening while inside resumes at the castle entrance with your discoveries intact.

## Bastion Island

Choose **Bastion Island** on the Harbor Map to reach the home end of its long eastern bridge. Walk or drive across to the huge clockwork stronghold. Its broad west doorway opens into a central hall and four side rooms; the roof hides while you are inside, and the camera avoids walls.

Pick up the **stun blaster** from the rack outside the entrance with E. A stronger **pulse blaster** is in the northwest room. Aim with your view and press **F** to fire. Stun shots pause guards; pulse shots power them down in one hit. Walls block shots. Eight clockwork guards defend the building. After powering them all down, press E at the east-end archive chest to recover the navigation charts and restore your hearts. Weapon choice, guard health and the archive reward save automatically. This adventure has no prerequisite mission.

Verification: `python3 tests/adventures_browser.py` covers both ferry voyages and old-save migration, reload persistence, elevator travel, helicopter flight/landing, village jobs and defenses, treasures, the haunted-realm escape, bridge traversal, stronghold entry, wall-blocked shots, combat and the archive reward.


## Death Trap Island

Choose **Death Trap Island** on the Harbor Map. A stepped desert pyramid stands north of the landing dock, and its south corridor leads to a glowing red trap tile. Step on it and the floor gives way into the **lava world**: a basalt shelf far from ordinary travel, ringed by glowing lava pools that cost a heart on contact, patrolled by twelve lava zombies, and ruled by a giant zombie Gnardog master. Take the coolant blaster beside the arrival ledge (**F** fires cold water; two hits stop a zombie). The master dozes in cycles: when its eyes dim, sneak in and press **E** to steal the invisibility cloak. Wearing it, zombies and the master can no longer see you, and the warded exit portal on the west side returns you to the pyramid with full hearts. The realm suspends map travel and vehicle shortcuts until you escape; losing every heart returns you to the arrival ledge.

## Colossus Isle

Choose **Colossus Isle** on the Harbor Map, or sail southeast from home. It is by far the largest island: a ring road links the western harbor, four villages of six cottages each (Harborside, Meadowbrook, Cliffhaven and Southreach), the twenty-townhouse **Lantern City**, and a south bay where the enormous cruise ship **MV Colossus Star** is moored. Press **E** at the harbor depot console to deliver every vehicle: buggy, motorcycle, ATV and rover on the apron, the boat at the pier, the plane on the runway, and the helicopter on the pad. Walk the cruise pier and gangway onto the main deck; ramps at the stern climb to the promenade and sun decks with the pool.

The ship is fully enterable and sailable. Doors at the stern and amidships open into deck 1: a lounge with sofas, a bar and a piano stage, a dining hall with long tables, and a corridor of six cabins with beds. The roof and upper decks hide while you are inside so the camera can follow. Climb to the promenade deck and enter the bridge through its starboard door; press **E** at the helm to take command. **W/S** go ahead and astern, **A/D** turn the rudder (she turns slowly), **Shift** stops, **V** looks out from the bridge, **E** leaves the helm onto the promenade deck, and **R** returns the ship to her berth. She needs deep water and will refuse to run aground. A swim deck and boarding stair at the stern let you climb back aboard from the sea. The ship's position saves with the rest of your progress.

The **Sky Temple** stands on a sheer 160-metre mesa east of the city that neither feet nor wheels can climb: fly the helicopter to its helipad. **E** at the portal enters the Sky World. The temple keeper explains the rules.

## The Sky World

Above the clouds, a cloud-stone deck holds a gate guarded by six ghosts that only **hot water** can defeat, and eight zombies inside that only **cold water** melts. The twin-tank blaster is yours on arrival: **F** fires and **Q** switches tanks (touch devices get a Hot/Cold button). Your motorcycle is waiting inside the gate; three cloud ridges make natural jumps. Clear every ghost and zombie, then press **E** at the Sky Crown altar to conquer the realm. Either portal returns you to the temple, and the motorcycle returns to the depot on Colossus Isle. Conquering the Sky World unlocks the levels.

## Level 1: The kidnapped dog

After the Sky World, choose **Level 1** on the Harbor Map. The Rustpaw gang's truck circles Lantern City's streets with Pepper caged in the back, and five gang members roam the square on foot (they can hurt you on foot, but cannot catch the ATV). Take the **Ranger ATV** parked by the fountain (**E**, buggy controls; modelled in Blender like the other vehicles, see [the model notes](models/atv/README.md)), pull alongside the truck and hold position for a moment: Pepper leaps onto the rear rack and the villain gives up. Drive to Pepper's kennel north of the square to finish the level and restore your hearts. Level state, the truck's position, the depot delivery, Sky World progress, and the lava-world escape all save automatically; reopening inside either realm resumes at its arrival portal.

Verification: `python3 tests/frontier_browser.py` walks the pyramid corridor, springs the trap, arms and cloaks up, escapes, delivers the vehicles, boards and climbs the cruise ship, confirms the mesa is unclimbable on foot, enters the Sky World, checks both water temperatures, rides the motorcycle on the cloud deck, claims the crown, runs the ATV rescue, then reloads twice to confirm saved progress and realm resumption.

## Pebble Cove Boardwalk

Choose **Pebble Cove Boardwalk** on the Harbor Map, or head east from the base across the hills. The **Lego Hotel** is built from studded bricks; its lobby is open (ring the reception bell), while the upper storeys are solid. The **Cove Cinema** next door seats twenty-eight: walk in and press **E** by the seats to play the real Dog Dash 2 trailer on the big screen, and **E** again to pause. The movie streams from `share/dog-dash-2-trailer.mp4`, so it needs the game served over http (for example `python3 -m http.server`); opened from a plain file the screen reports the projector offline. In Bramble Harbor bay a **floating island** with a palm and a tiki hut is moored: **E** at its wheel sails it like a small vessel (**W/S**, **A/D**, **Shift** stops, **E** steps off, **R** returns it to the bay).

## Gnardog Derby

Choose **Gnardog Derby** on the Harbor Map to reach a plateau inside Gnardog Reach. Six Gnardog racers line up at the gate of an oval track below a grandstand. **E** at the booth picks a racer (press again to cycle), **E** at the starting gate runs a two-lap race, and a winning pick restores two hearts. Beside the track, the **Gnardog motor pool** parks Gnardog-sized copies of the buggy, motorcycle, rover, plane and helicopter, with a giant boat in the harbor. Race and win counts save.

## The Red Planet

Choose **The Red Planet** or walk to the rocket beside the home runway; **E** at the launch console flies you there. It is another world under a huge red moon: rolling rust ground, twenty-four zombies and twenty caged dogs. Take the water blaster at the landing pad, cool the zombies guarding each kennel (**F**, two hits), and press **E** to free the dog; freed dogs follow you in a pack and join your army. The Mars rover is delivered beside the pad and drives the whole planet. The return capsule flies you home and puts the rover back by the runway. Falling off the rim returns you to the pad; losing every heart does the same.

## Your army and the Final Battle

The Harbor Map now shows your **army**: tamed Gnardogs from Project Goodwill and Wild Island, the Moonmist dogs, the twenty Red Planet dogs, Pebble, Biscuit and Pepper. Gnardog scouts already watch the home island's east shore. Choose **Final Battle** to reach the **crystal shrine** on the base pad. Take the stun blaster, and with at least ten friends press **E** to sound the alarm. Three waves of raiders storm in from the shore toward the crystal while your army (up to twenty-four dogs) bites them and you fire (**F**). If raiders hold the crystal, they steal it and unleash **Denison**, the giant monster dog; if you beat all three waves, Denison wades ashore anyway as their last resort. Defeat Denison with your army to win the ultimate battle and restore the crystal. Victory saves, and you can sound the alarm again for a rematch.

Verification: `python3 tests/frontier_browser.py` also walks the hotel lobby, starts and pauses the movie, sails the floating island, runs a derby race to a finish, launches to the Red Planet, cools every zombie, frees all twenty dogs, drives the rover there, flies home, then fights the invasion through Denison's defeat and confirms it all survives a reload.

## Mammoth Isle

Choose **Mammoth Isle** on the Harbor Map. It is the largest island, west of home, with hills, a mountain, forest and a ring road.

- **The village:** sixteen cottages and a town hall line the main street, and every one can be entered through its doorway. Inside are beds, tables, shelves and rugs; the roof hides for the third-person camera and shows in first person. Market stalls, a well, a windmill, a water tower, fences, crates, barrels and lamp posts fill the rest.
- **The battle car:** modelled in Blender ([notes](models/battlecar/README.md)) and parked on the main street. **E** boards it (buggy controls) and **F** fires both cannons. Shells arc and explode, flattening houses, stalls, trees, boulders and anything else on the island into rubble and craters. Destroyed walls stop blocking you. All of it is saved, so the damage is still there when you come back. Islanders are never hurt. Pull the lever in the town hall (it survives even if the hall does not) to rebuild everything.
- **The underground house:** west along the road a doorway stands in the meadow. Walk down its stairwell into a home dug below ground level, with a living room, kitchen counter and bedroom. You can also walk across the turf above it. It is blast-proof.
- **Jetski and race:** a Blender-built jetski ([notes](models/jetski/README.md)) is moored at the end of the village pier (**E** beside it; **W/S**, **A/D**, **Shift** brakes, **R** returns it to the pier). **E** at the race marshal starts a two-lap race against four islanders through eight buoy gates; the next gate glows green. A win restores every heart, and your best finish is saved.

Also new: **R** in the Cove Runner returns it to the home dock, and a boat can no longer be trapped inside the cruise ship's hull.

## Arcade Isle and Dog Dash Classic · Level 1

**Arcade Isle** is a sheer-sided sea stack due north of the home runway. Its cliffs cannot be climbed and no boat can land, so you have to fly: take off in the plane (**3**) and land on its airstrip, or set the helicopter (**6**) down on its helipad. The Harbor Map entry only takes you to the runway and points the way.

The portal on top opens **Dog Dash Classic · Level 1**, a first-person dungeon in the genre of Dog Dash 1 with upgraded graphics and weapons:

- **Rooms:** three 20-metre dungeon rooms with four rune-lit pillars each. The north door is locked (red light) until every wave is cleared, then turns green and opens. The world's daylight is dimmed inside, leaving a green lantern and torchlight.
- **Enemies:** alien cats with glowing eyes that pounce, saucer cats that hover and fire slow plasma, and the **Cat Queen** boss in room 3, who fires three-way volleys and calls for backup. Cats sidestep around pillars.
- **Weapons:** the **Bone Blaster** 🦴 (arcing thrown bones, as in the original), the **Laser Collar** ⚡ found in room 2 (fast straight shots), and **Squeaker Rockets** 🚀 found in room 3 (splash damage). **Click**, **Space** or **F** fires; **Q** or **1/2/3** switches.
- **Pickups:** bone piles, treats 🍖 that restore a heart, and rocket crates. Every cat defeated gives five bones.
- **HUD:** room and wave counters, emoji ammo, a boss health bar and announcer messages in the Dog Dash 1 style, alongside the usual hearts.

Being knocked out restarts the current room. Cleared rooms, found weapons and your best time are saved; the victory portal past room 3, or the blue ring behind your starting point, returns you to the isle.

## Bridges between the big islands

Two suspension bridges put Mammoth Isle, the home island and Colossus Isle on one road network, with home in the middle. Walk or drive any ground vehicle across; railings keep you on the deck and boats pass between the piers.

- **Mammoth Bridge** runs from the north-east corner of Mammoth Village to a new bridgehead beside the Gnardog sanctuary on the home island's west shore.
- **Colossus Bridge** runs from the home island's southern tip to Colossus Isle's north-west shore, where a new road spur joins the ring road.

A direct Mammoth-to-Colossus span was not built because Death Trap Island and its pyramid lie on that line. The jetski race course sits a little south of the pier so it stays clear of the Mammoth Bridge.
- **Alliance Bridge** (2026-10-31): a 630 m span from the home island's north coast (a levelled bridgehead at 152,−300, past the Boardwalk) across the strait to Alliance Isle's west shore, landing on the plateau just north of the pier road. Drive the buggy or your battle car straight to the fleets without the boat.

## Verdant Isle and the research lab

**Verdant Isle** is a rainforest island far to the south-west of Mammoth Isle (choose it on the harbor map, or sail there: the boat moors at a dock on its north shore). A river cuts across the forest to a waterfall, and the jungle is thick: emergent giants with buttress roots, a layered canopy, understory shrubs, ferns, lianas and flowers, with ground haze drifting between the trunks.

In the middle of the forest, on a plateau above the waterfall, stands **Research Station 7**, a broken-down lab: streaked concrete walls with broken tops, a collapsed roof slab, a tree grown up through the roof, vines, glowing vats and the **workbench**. The forest is scattered with gatherable materials (walk up and press **E**):

- **Glow moss** 🌱 on tree trunks, **vine fibre** 🌿 bundles along the forest edges, **crystal shards** 💎 beside the waterfall pool, and **lab scrap** ⚙️ around the station.

Press **E** at the workbench to craft (keys **1–4** or click):

| Item | Needs | Effect |
| --- | --- | --- |
| 🧪 Heart Tonic | 2 moss, 1 crystal | Press **8** anywhere to restore every heart |
| 🌿 Catnip Cloak | 3 vine, 2 moss | Press **9**: zombies, ghosts, raiders and alien cats cannot see you for 90 seconds |
| 🔋 Overcharge Cell | 2 crystal, 2 scrap | Press **0**: every blaster hits twice as hard for two minutes |
| 💣 Mega Bombs ×3 | 3 scrap, 1 crystal, 1 vine | The jet drops these first; twice the blast radius |

Your inventory appears beside the hearts, and crafted items are saved with your progress. Materials regrow when the game is reloaded.

## Your avatar and dog mode

Press **B** (or *Design your avatar* on the harbor map) to open the avatar designer; the camera orbits you while you change things, and the look is saved on this browser, independent of game progress.

- **Ranger:** name, suit colour, trim (belt and boots), skin tone, hair (short, long, ponytail, curly, mohawk) and hair colour, hat (ranger helmet with visor, cap, beanie, cowboy, bandana, goggles, crown, or none), an **outlaw face bandana** (with its own colour) and whether you carry the backpack.
- **Dog mode:** you *are* Pebble (coat, ear/leg colour, floppy or pointy ears, scarf, round flat spots, an outlaw bandana over the snout, size), and the ranger becomes your companion, following you on foot and taking the driver's seat while you ride along in the passenger seat. You're lower to the ground and a little quicker. The "meet Pebble" coastal story is skipped in dog mode (you're already friends). Everything else — missions, vehicles, levels — works the same, and the game exposes `dogMode()` to mission modules so dog-only missions can be added later.

## Alliance Isle and the four fleets

A huge round island far to the east — about 1.9 km across, ten times the area it started with — (harbor map → Alliance Isle; a long pier on its west shore for the boat, a 560 m airstrip down the middle, spoke roads out to a 1 km ring road, watchtowers, hangars) is home to four allied fleets, each with its own quarter: HQ, barracks, a factory, a hangar, a slipway on the shore and a 64×44 m parade ground.

- **Ranger Corps** (olive drab, a tracked main battle tank with a long gun and brass fittings, a grey patrol boat with a bow gun, radar and depth charges), **Toy Soldiers** (moulded plastic green, a round-wheeled tank with a wind-up key and a ball-tipped cannon, a bathtub boat with a rubber-duck figurehead), **Steel Legion** (gunmetal robots, a hover tank on a glowing skirt with twin rail guns, a faceted stealth gunboat) and the **Dog Brigade** (helmeted corgis, a dog-eared tank with a bone cannon and paw prints, a kennel boat with a red roof). All eight vehicles are Blender-built (`models/fleet/build_fleet.py`, one `MODEL=` per run) with turrets that traverse, wheels that spin and keys that wind.
- They run themselves: each factory turns out a tank every 12 seconds (up to 24 per fleet) that rolls out of the door and joins the patrol on the ring road; each slipway launches a boat every 18 seconds (up to 12) that cruises offshore; each hangar launches a plane every 22 seconds (up to 10) that climbs out and circles the island at its fleet's altitude; the barracks train two soldiers every 4 seconds up to **60 per fleet — 240 troops** — who march their parade grounds in ranks and files. Troops are drawn as instanced parts (a few draw calls per fleet), so hundreds march cheaply. Everything built is saved.
- The planes are Blender-built too: the Ranger Corps monoplane with star roundels and wing guns, the Toy Soldiers' chunky biplane with a wind-up key, the Steel Legion's glowing delta drone, and the Dog Brigade's bone bomber (ears on the cowl, paw roundels, bones on the racks).
- **Aircraft carriers.** About a minute after you first arrive each fleet's yard puts a 48 m Blender-built carrier to sea (haze-grey Ranger flat-top with a star on the deck, the Toy Soldiers' red plastic carrier with a wind-up key and a duck on the bow, the Steel Legion's faceted carrier with glowing deck edges, the Dog Brigade's cream carrier with a kennel island). Carriers loiter on the deep north-west arc off the island. Patrolling tanks roll down to the slipway and embark until six ride forward of the island; patrolling planes fly out, descend and park aft (four slots), and every half minute one launches again from the deck and rejoins the air patrol, so the decks are always busy. The command post's fleet report lists what is aboard.
- **E at the command post** in the middle pledges the fleets. From then on, when you sound the alarm at the crystal shrine, twelve tanks per fleet land around the shrine, every soldier (all 240) joins your army, and six planes per fleet fly in from the island to circle the shrine and drop bombs: tanks shell raiders and Denison, soldiers run in and bite, bombs fall on whatever is nearest. The carriers weigh anchor too: they follow the ring to its exit, steam across open water (the route is chosen so no carrier ever crosses land) and anchor off the beach north-east of the shrine about a minute and a half later, where their tanks roll onto the sand and their planes launch straight into the strike. When the battle ends they all go home.

## The monorail

An underground line links the big islands. Glass-roofed **monorail kiosks** stand at Home Base (west of the runway), the Boardwalk, Colossus Harbor, Death Trap Landing, Verdant Isle's dock, Mammoth Village and Alliance Isle's centre. **E** at a kiosk takes you down to its station: a tiled hall with a platform, benches, a line map and the waiting car. **E** at the car door opens the destination list; the doors close, the car runs the tunnel (about nine seconds, light rings streaming past the windows) and you arrive at the far station. **E** by the green exit sign takes the stairs up to that island's kiosk. The map is locked while you ride; reload mid-visit and you resume in the station.

## Hidden power-ups

Eight glowing cores are tucked into secret corners of the world. Walk into one and its power is yours for good: **[** and **]** pick a power, **P** fires it, and each recharges after use (a small panel under the hearts shows what you have and what is ready). A hint appears when you pass near an unfound core.

| Power | Effect | Where (roughly) |
| --- | --- | --- |
| 🏃 Dash Boots | sprint twice as fast for 90 s | at the foot of the Verdant waterfall, behind the curtain |
| 🛡 Star Shield | nothing can hurt you for 60 s | on the roof of our house |
| 👻 Ghost Walk | every creature loses sight of you for 90 s | deep in the Death Trap pyramid corridor |
| 💥 Mega Blast | blasters and bombs hit 3× for 90 s | behind the nest in Godzilla's den |
| 🌊 Water Walk | walk on the sea for 90 s | the far tip of Arcade Isle |
| 🔭 Eagle Eye | beacons mark every unfound core for 60 s | the underground house on Mammoth Isle |
| ❤️ Heart Burst | full heal, then a heart every 10 s for a minute | the middle of the Sky Temple |
| 🦶 Titan Stomp | your footsteps flatten whatever you walk through for 60 s | the back of the home-base hangar |

Found powers are saved with your progress.

## The ginormous motor pool

The hill behind the house (around −28, 220) is a 106×152 m plateau with a marked bay for **every vehicle with wheels or rotors** — 24 bays in six rows: your custom car, the buggy, ATV, motorcycle, rover and Mammoth battle car; the helicopter, Gunship and both dungeon helicopters; the plane, jet and fighter; the five A-12 Blackbirds; and the six K-12 airliners. **E at the fleet board** (west side) gathers every unlocked one into its bay. Boats and ships stay on the water. Vehicles that live on other islands go back to their own pads when they reset.

## Solid roofs and scenery

Our house's roof is now solid: a platform follows the real roof surface, so you can land the helicopter on it or stand on the ridge, and nothing passes through it. A start-up pass also gives any large named building, rock or pillar that lacked a collider one from its bounding box (with a walkable top for small flat ones).

## The campaign: islands and Oogalopolis take turns

The structure alternates between the island world and **Oogalopolis**, a stack of five planets inside the Earth. Each island mission earns a *thing* that the next planet needs; each planet's prize opens the next island mission. The harbor map (**M**) has a **Campaign** panel showing the chain, the current objective and a **Free roam** switch (free roam opens every island, level and vehicle at once; switch back any time).

| Round | Island mission → the thing you earn | Oogalopolis level (needs that thing) → prize | The prize opens |
| --- | --- | --- | --- |
| 1 | **Moonmist Island**: free the three dogs and cool every zombie → the **water blaster** | **Frost Hollow** (Ice): doors are iced over; melt them with hot water → **Ember Key** | the pyramid trap on Death Trap Island |
| 2 | **Death Trap Island**: steal the invisibility cloak and escape the lava world → the **cloak** | **Shadow Deep** (Stone): stone eyes slam the doors when they see you; press **X** to vanish → **Crystal Lens** | the Red Planet rocket |
| 3 | **The Red Planet**: free at least ten dogs → a **dog army** | **The Mire** (Mud): a horde, but your army dogs fight beside you → **Moon Cell** | the Verdant Isle workbench |
| 4 | **Verdant Isle**: craft an **Overcharge Cell** | **Cinder Forge** (Ember): magma golems only crack when you are overcharged (press **0**) → **Kaiju Horn** | Godzilla's burrow (a boulder seals it until then) |
| 5 | **Godzilla's burrow**: take three kaiju scales and craft the **Kaiju Plate** | **Magma Core** (Lava): the floor burns, the Magma Hound guards the **Lava Portal** → you win | everything stays open afterwards |

**Vehicles unlock one at a time** as you win levels: the buggy and boat from the start; the plane after Frost Hollow; the motorcycle and helicopter after Shadow Deep; the Mars rover and the jet after the Mire; the battle plane and the battleship after Cinder Forge. Locked vehicles show a 🔒 prompt that says what unlocks them. Island-local rides (ATV, battle car, jetski, cruise ship, floating island) are always available. Side content (Bastion, the Sky World, Colossus Isle, Mammoth Isle, Arcade Isle, the boardwalk, the derby, the final battle) is not gated.

## Oogalopolis

Each planet has its own rooms: **Frost Hollow** — ice columns, icicles, a crevasse of ice walls and a frozen-lake arena; **Shadow Deep** — a catacomb of columns and sarcophagi, a stone bridge over void pits (fall in and you lose a heart and restart at the room entrance), and a crypt with an altar; **the Mire** — mud pools that slow you, reeds and glowing mushrooms, a plank boardwalk over the bog and a sinkhole ringed by logs; **Cinder Forge** — a forge hall of furnaces and anvils under hanging chains, a lava-river crossing on iron bridges, and a crucible; **Magma Core** — obsidian spires and lava veins, a lava lake crossed on a narrow walk, and the Hound's island inside a lava moat with four bridges.

The **Oogalopolis Gate** is a stone cave mouth east of the home runway. Press **E** to descend to the next planet. Every planet is a first-person shooter level in the Dog Dash 1 / Doom style: three rooms of waves, a locked north door that opens when the room is clear, and a prize chamber at the end. Deeper planets are redder and hotter, and each is themed after its element with its own hazards and enemies (frost cats, shadow saucers, mud hordes, magma golems, the Magma Hound). Difficulty rises with depth (enemies get tougher and faster).

- **Weapons:** the Bone Blaster 🦴 (bones are scattered in every room), the Laser Collar ⚡ (found in room 2, kept from then on) and, once Moonmist is safe, the **water blaster** 💧 (unlimited; **T** toggles hot/cold, hot melts ice and hurts frost cats, cold hurts ember and lava creatures). Click, **Space**, **F** or **G** fires; **Q** switches weapons; **1/2/3** pick one directly (3 is the water blaster).
- **Element mechanics:** iced doors (Frost Hollow), watching stone eyes and the **X** vanish (Shadow Deep), your **army dogs** as allies (the Mire; up to six, one per three dogs in your army), armoured golems and **0** for Overcharge (Cinder Forge), lava pools that burn (Magma Core; the Kaiju Plate absorbs every second hit).
- Difficulty is forgiving: enemies scale gently with depth, every wave you clear restores a heart, each room starts with two treats, and being knocked out sends you back to the wave you were on with full hearts (not to the start of the room). Cleared rooms, found weapons and your best time per planet are saved; **E** at the back ring of any room climbs back to the gate. Finished planets can be revisited (the gate offers the next unfinished one first).

## The battleship and the battle plane

The **DDS Pebble** is a Blender-built battleship (lofted hull, red waterline, bridge, mast, funnel, lifeboats and three twin turrets that traverse with your aim), moored at a new **naval pier** on the home island's south-west shore (whale pod country). Walk out along the pier, up the gangway, across the deck and up the stairs to the bridge; **E** at the helm takes command (W/S speed up to 27 m/s, A/D rudder, Shift to slow, **R** moors it back at the pier). Look where you want the turrets to point and press **F**: six shells arc out and explode where they land, flattening whatever is there (see *Bombs, shells and atomic fire*).

The **battle plane** is a Blender-built 1940s-style fighter in olive drab (shark-mouth cowl, three-blade propeller, folding gear, "DD-7") parked west of the runway. Walk up and press **E**, take off like the bush plane, and **hold F** for the four wing guns: tracer rounds that blast whatever they hit. 400 rounds; land back by the runway to rearm. **R** returns it to its spot.

## Armory Island

A big jungle island far to the south-east (harbor map → Armory Island, or the monorail's Armory Island station). From the pier a dirt road climbs through dense rainforest — emergent giants, palms, ferns, lianas — to a concrete compound ringed by a road, with two open-fronted armories, a shooting range, containers and a fuel tank.

- **The Gunsmith's Armory** (west shed): **E at the front desk** opens the gun designer — frame (pistol, rifle, hand cannon, blaster), barrel length, twin barrels, ammo (bullets that hit creatures, plasma bolts that blast, slow rockets with big booms), magazine size, sight (spread), stock and three colours. The gunsmith builds it live on the stand by the desk. Press **H** outdoors to draw or holster it and **hold F** to fire; it reloads itself when the magazine runs dry. Shots knock over the steel plates on the range to the south; plasma and rockets use the game's bomb hooks (raiders, zombies, Godzilla, demolition). The gun is holstered automatically inside the dungeon levels, Sky World and the Red Planet, which have their own weapons.
- **The Motor Armory** (east hall): **E at the desk** opens the battle car designer — chassis (buggy, truck, tracked, hover), wheel size, armour plates, roll cage, spoiler, light bar, weapon (twin cannons, rocket pod, minigun, flamethrower) and paint. The car is built live on the pad outside; climb in (E), W drives, A/D steer, **hold F** to fire. Chassis sets its speed (hover is fastest, tracked is steadiest). It gets its own bay, "YOUR CAR", in the motor pool at home.
- Both designs are saved in this browser and in the save file; come back to either desk to rework them.

## Chop Shop Island

A sandy roadside island far to the north-west (harbor map → Chop Shop Island, or the monorail's Chop Shop Island station). A short pier and dirt road lead past scattered palms and scrub to a single open-fronted garage with six numbered bays on the apron behind it.

- **E at the front desk** opens the car designer — style (roadster, muscle, off-roader, lowrider, supercar — each with its own handling and top speed), wheels (steel, sport, off-road, chrome, monster), weapon (twin cannons, rocket pod, minigun, flamethrower or none), spoiler, roll cage, light bar, underglow, side exhaust pipes, a racing stripe, and five colours (body, accent, trim, rims, tyres).
- Unlike the Motor Armory, **building a car never overwrites an old one** — each one you build parks in its own bay and stays. Walk up to any of your cars and press **E** to drive it (W drives, A/D steer, **hold F** to fire if it's armed). The garage holds up to six; when it's full, reopen the desk to scrap one and free a bay.
- Every car in the garage is saved in this browser and in the save file, so they're all still there next time.

## The Pebble Cove Navy: three bomber submarines and three aircraft carriers

Moored at the naval base off the home island's south-west shore, all six are Blender-built (`models/submarine/build_submarine.py`, `models/carrier/build_carrier.py`, one `MODEL=` per hull) and modelled as realistically as the pipeline allows.

- **DDS Orca, Shadow and Nightfall** are 70 m matte-black bomber submarines moored west of the pier: teardrop hulls of anechoic tiles, a flattened casing with a safety track and deck drains, a rounded sail with fairwater planes, periscope, radar and comms masts, sixteen missile hatches aft of the sail, cruciform stern planes and rudder, a seven-blade skewed propeller, a sonar dome, torpedo shutters, escape trunks and navigation lights. Swim or boat out to the **boarding ladder on the port (left) side** — a floating pontoon and gangway by the sail — walk up onto the casing and press **E behind the sail** to take the helm. W/S speed, A/D steer, **Shift dives** to periscope depth (the periscope stays up, so the camera does too), **Space surfaces**; she never dives closer than four metres to the bottom. **F launches two missiles** that boost out of the hatches and arc down 260 m along your view with a big blast — only at periscope depth or shallower.
- **DDS Pebble Bay, Bramble and Verdant** are 120 m aircraft carriers moored south of the pier: flared hulls with bulbous bows, angled flight decks with sponsons and deck-edge elevators, catapult tracks, jet-blast deflectors, arrestor wires, foul lines and landing stripes, a starboard island with bridge levels and glazing, a lattice mast with two turning radars, funnel, antenna whips, CIWS mounts, liferafts, safety nets and hangar openings. Swim to the **accommodation ladder on the port quarter** (pontoon and a long gangway up to the deck), or land on the deck; **E at the island door** rides the lift to the navigation bridge; **E at the helm** sails her (W/S, A/D, Shift slows). The flight deck counts as ground: land the plane, battle plane, jet or helicopter on it, or drive the buggy aboard, and it is lashed down and sails with the ship. The bridge has a lift back down.
- All six unlock with the battleship (Oogalopolis level 4) in the campaign; positions and depth are saved.

## The DDS Mule landing ship

Beached on the sand just east of the naval pier is the **DDS Mule**, a Blender-built 58 m landing ship (`models/transport/build_transport.py`): an open well deck between bulwarks, a bow ramp hinged at the stem, a stern deckhouse with the bridge on top and a stair up its starboard side. Whenever the ship is stopped with sand under the ramp's tip the ramp swings down onto the beach; under way it stands up as the bow door.

- Drive the buggy, rover, motorcycle or ATV up the ramp onto the well deck and get out: it is lashed down. Land the plane, battle plane, jet or helicopter on the deck (the deck counts as ground for taxiing, take-off and landing) and it is lashed down too. The HUD counts what is aboard.
- Climb the stair aft, through the bridge door, and press **E at the helm**: W/S speed, A/D rudder, Shift slows. Everything on the deck sails with the ship. Run the bow up any beach with a gentle slope and stop: the ramp drops and your vehicles drive off onto that island. Driving astern (S) backs you off the sand. The ship warns you when the bow grounds.
- Planes can take off from the deck at sea (full power, then S once you are rolling fast); the well deck is 45 m long, so start from the stern.
- The ship's position and what is aboard are saved.

## Killer Islands (no luck)

Built from the hand-drawn "Killer Islands" map and its key. Five rock isles far to the south-west (around −1600, 2500 — pick **Killer Islands** on the harbor map or ride the monorail to the kiosk by the portal), joined by four suspension bridges: **Shuttle Isle** in the north, **Shark Lagoon** in the middle, **Acid Isle** in the west, **Hindenburg Isle** in the east with a huge grey airship moored over it, and **Bomb Beach** along the south. Everything on the key is there:

- **△ Space shuttles** on launch pads — come within 9 m and the ignition countdown starts; three seconds later the blast hurts anyone still on the pad and the shuttle climbs out of sight (it is back on its pad two minutes later).
- **A-12 Blackbirds** and **K-12 Korean Air** airliners parked about — and they fly. Walk up and press E; they use the jet's controls (Space throttles up, S lifts off and climbs, W dives, A/D turn, Shift brakes to land). Each is parked nose-in toward its island's middle with a clear run ahead, the Blackbird fast and the airliner big and slow. A rough landing or running into the sea puts the plane back on its spot.
- **Ⓑ Bombs** — black proximity mines. Walk within 4 m and the lamp flashes and the fuse burns for a second; the blast is 6 m and costs two hearts. Shooting or bombing one lights its fuse from a distance, and every bomb inside a blast lights too, so one shot can clear a whole row.
- **N/B Nuclear bombs** — bigger, yellow-banded, 6 m trigger, two-second fuse, 14 m blast, three hearts and a mushroom cloud.
- **⊠ Death traps** — hatches that snap shut on your feet for a heart.
- **Sharks** cruise the three lagoons and hunt anyone who swims in.
- **The acid pit (HOT)** on Acid Isle burns while you stand in it.
- **Portal home** (the big dial on Acid Isle) drops you at home base; the **portal to the main island** on Shuttle Isle drops you at the boardwalk. Press E on the dial.

Jet, Gunship and submarine bombs, shells and your custom gun all set the bombs off, so the safest way through is to shell the island from offshore first. The HUD counts live bombs and shuttles still on their pads.

## The Ginormous Library

Dictated through the bug box. A great hall on Colossus Isle (around 590, 1150 — **The Ginormous Library** on the harbor map or the monorail): columns and a portico, six double rows of shelves packed with books, reading tables, a librarian's desk, and at the back the **NEW BOOKS wall**, where every book players have added stands on a lectern with its first page as the cover. **E on a lectern** takes the book out into a reader (← → turn the pages, Esc puts it back). **E at the desk adds your own**: give it a title and pick photos of its pages — while the game runs from `python3 dev_server.py` they are uploaded into `books/<name>/` and the book appears on the wall at once; commit the `books/` folder and it is on the public site for everyone. (The offline single-file copy shows the shelves but cannot load books.)

## A thousand horses

Dictated through the bug box. **One thousand horses** live on home island — forty herds of twenty-five in eight coats, every one a set of instanced parts so the whole herd costs nine draw calls. They graze, trot between grazing spots the herd leaders pick, stay off water, cliffs and buildings, and **bolt** when you come within twelve metres. Walk the hills behind the house or fly over the island to see them.

## Alliance Airport

Dictated through the bug box. East of the Alliance airstrip (**Alliance Airport** on the harbor map, or the monorail kiosk by the terminal): a terminal with a glass front, check-in desk, benches and a departures board, a control tower with a beacon, and a 300 m apron with **eighty transport planes** in eight rows, each with a boarding ramp. **Two Alliance Hercules** transports by the terminal **fly** (E boards; Space throttles, S lifts off down the airstrip; R puts one back). **People**: rangers in the four fleets' colours walk the terminal, the apron and the ring road between the quarters, and **boarding parties** file up a transport's ramp, vanish inside and come back out all day.

## The ginormous watchtower

Dictated through the bug box. On the Mammoth mountain (around −1900, 150 — **The Watchtower** on the harbor map, the monorail, or the new road up from the ring road): a 96 m shelf at 90 m with a **40 m tower**, a **railed switchback ramp** that winds up three of its sides — the car, the motorcycle and your feet all use it, and the railings are solid so nothing goes over — corner landings, a bridge onto the deck, a **garage** at the foot, and on the **top deck** a lookout railing, a searchlight, a flag and a **cabin with four bunks** (E on a bunk rests you to full hearts), a table and windows. Helicopters can land on the deck.

## Mammoth City

Dictated through the bug box. A hilltop district on the north-east of Mammoth Isle (around −1250, 640 — **Mammoth City** on the harbor map, the monorail kiosk, or the new road up from the village): a street grid with **eight skyscrapers** (8–20 floors), each with a **glass lift on its south face** that stops at **every floor** — **E rides up a floor, R rides down** — with offices, lobbies and, in the **Mammoth Grand Hotel**, a room on every floor. **The First Bank of Mammoth** has a teller and a **vault** that opens for anyone holding twenty coins (two mega bombs inside). **Pebble's Pizza**: **E at the counter** takes a **delivery job** — a random village house is picked, the HUD arrow points to it, the **pizza motorcycle** waits outside — and **E at the door** delivers: ten coins, fifteen if you make it inside a minute; ten deliveries earn a mega bomb. **Every floor is a different room** — offices, meeting rooms, gyms, cafes, apartments, storerooms, arcades, roof gardens (the hotel has a bedroom on every floor; the lift tells you what the floor is). **Eight cars with drivers** loop the streets and stop if you step in front of them. People stroll the sidewalks. Coins, deliveries and the vault are saved.

## Jungle Islands

From the hand-drawn "Jungle Islands" map. Four isles buried in jungle just south of Boss Island (around 150, 3180 — **Jungle Islands** on the harbor map, or the monorail kiosk on Station Isle). **The SAC castle** on Castle Isle: walls with corner towers, a keep with a **helipad and helicopter** on top (a long ramp up the west face), a **prison cell** with three pups, and a **portcullis** that only opens with **the key to the castle — on the altar of the temple** on the south-west islet (steps up its east face). **The bomb blowing-up station** on Station Isle is a bunker whose door needs **the station key from the pyramid tent** by the second helipad; inside, **the plunger** sets off every bomb on the islands' bridges in a chain (once a minute; the first push pays two mega bombs). Also: a graveyard of fourteen crosses, a lighthouse, a watchtower on Tower Isle, eight jungle hounds, death traps in the trees, and portal islets to **Boss Island, the Dungeon Islands, the Killer Islands, the haunted castle and home**. Progress is saved.

## The Blue Angels, stowed gangways and faster ships

Every navy carrier (DDS Pebble Bay, Bramble, Verdant) carries two **Blue Angels** — navy fighter jets in blue with yellow tails, lashed to the deck: walk up (E), throttle with Space and lift off with S straight along the deck, like the battle plane, and R puts a jet back on its carrier wherever she is. The subs' and carriers' **boarding gangways stow** while a ship is under way (they lift out of the water and come back when she stops), so nothing drags alongside. **Subs do 30 m/s submerged / 22 surfaced and carriers 28 m/s** (they were 18/14 and 16).

## Dungeon Islands

From the hand-drawn "Dungeon Islands" map (D = dungeon, SD = super dungeon). Three isles in a north–south chain far to the south-east (around 1800, 2450 — **Dungeon Islands** on the harbor map, or the monorail kiosk on Gatehouse Isle), joined by suspension bridges whose decks carry **bombs and death traps** (the Killer Islands kind — shoot them from range or run). **Hounds** patrol every isle, and twelve more sleep in the **kennels** on Kennel Isle and bolt out when you come near; a watchtower overlooks the yard. **Helipads** on the north and south isles each hold a flyable **helicopter** (E boards; R puts it back on its pad). Each **gatehouse** has a stair down into a **dungeon**: guards (bombs, cannons and your gun hurt them), caged pups to free (E — they join your army), and a treasure chest in the last room (a mega bomb for the jet; the guards must be down first). The **super dungeon** on Keeper's Isle has three rooms, more guards, the **Dungeon Keeper** (a big ghost, twelve hits) and a three-mega-bomb hoard. Side bridges lead to portal islets — **Castle Island** (the haunted castle) and the **Killer Islands** — and the islet off the south tip has the **portal home**. Progress (freed pups, chests, dead guards) is saved.

## Boss Island — the Super Prison

Built from the hand-drawn map: an oval rock island far to the south (harbor map → Boss Island, or the monorail's Boss Island station). From the pier a road climbs to a walled prison compound ringed by **eight gun towers** with sweeping searchlights — they shell you on sight — with four barred **cell blocks** of captives, the **Super Armed Castle** ("the SAC") in the middle with its own cannon towers and a keep, a **military base** in the south-east corner (fortress, two bunkers with turrets, crates), three **forts flying the Warden's flag**, ghosts and zombies on the yards, and the **Boss cave** in the western hill where Drizzer the Warden sleeps.

- **E at the lever** beside the portcullis opens the gate. **E at a flagpole** captures that fort and silences its towers (Gate Fort, West Fort, the Military Base). **E at a cell-block door** frees three prisoners; all twelve join your army for the Final Battle.
- Walk into the cave and **Drizzer the Warden** wakes: an armour-plated giant Gnardog that charges, bites and slams the ground. Bombs, shells, your gun and your battle car all hurt it (40 health). Slay it and the castle guns fall silent and the **vault** in the keep opens: the Warden's hoard — a master key that frees any cell still locked, and three Mega Bombs.
- Towers can also be knocked out one by one with bombs or shells. Everything — flags, cells, towers, the Warden, the vault — is saved.
- **From the key paper:** ten **cannons** on poles around the island's rim (they fire too, and go quiet with the third flag); two **helicopter pads** with the Warden's skull-marked helicopters and a tall **helicopter house** hangar; a **prison airport** east of the wall with a runway, grid hangar, a parked prison plane and three L-marked **landing/launching pads**; four X-marked **death traps** in the yards that snap shut on whoever steps on them; eight studded **Lego guards** with pikes patrolling the castle; a **guards' quarter** of houses and a pool south of the wall; the **dock** with the Warden's caged **army ship** and two beached boats; two prowling **alien cats**; four **venus human traps** along the cave road; **skeletons**; and a **motorcycle** and **car** parked by the base.

## Gnardog warbands

The Gnardogs have vehicles now, and they are not friendly. A **war camp** beside Homecoming Harbor on the Gnardog homeland builds three kinds of war machine: **Fang Riders** (spiked war buggies with a Gnardog driver and a bolt-throwing gunner), **Fang Cutters** (spiked gunboats with a skull banner) and **Howler Wings** (bat-winged gliders). Riders patrol the homeland's dirt circuit, cutters prowl its north shore and wings circle overhead; come near and they hunt you — riders ram and shoot bolts, wings dive and strafe, cutters shell anything close to the water.

- **Raids.** A few minutes into a visit to the home island, war horns sound and two cutters ferry four riders across the strait (the route skirts the north coast) to land on the **north beach** by the Alliance Bridge, with two wings overhead. The riders hunt you for about two minutes, then fall back to the boats. Raids repeat every six minutes while you are on the home island; the HUD shows the countdown, how many are hunting you and your wreck count.
- **Wrecking them.** Jet bombs, battleship shells, the fleets' tanks and planes, your custom gun (plasma and rockets outright, bullets with persistence) and your battle car's weapons all damage them; riders take six hits, cutters ten, wings three. Wrecks burn out and the camp rebuilds them a minute and a half later. In the Final Battle every rider and wing piles in with the raiders, so the pledged fleets have more to shoot at.
- **The Music Album** (`assets/mission/music-album.js`): a 🎵 Music button beside Sound opens it — eight tracks the game makes up and plays itself (Adventure, Silly Dog with woofs, Battle, Castle Hall, Calm Sea, Spooky Night, Epic Movie, Race Day), a volume slider, and **Make your own**: a grid of notes, a drum and a cymbal you click to write a song, with speed and instrument (piano, flute, robot, buzzy); save up to six of your songs into the album, or 🎲 Make one up and it writes a song for you. All synthesized in the browser — no recordings.
- **The Library Castle** (`assets/mission/library-castle.js`): directly east of the Ginormous Library on Colossus Isle (🏰 on the harbor map) — walled grounds with corner towers, a west gate facing the library and a south gate, a 40 m keep with the **Armory Hall** (gun tables, racks, the Gun Chart), the Barracks and the Map Room, cannons on the roof, an army yard (four tanks, two jeeps, a howitzer, a bomber helicopter). Its glass lift also goes **DOWN into the dungeon**: a hall cut 23 m into the island to sea level, with walkways over dark water, four cells, chests and torches — and the **escape boat**: E boards it and the **underground river** (a roofed tunnel the courtyard and roads run over) carries you 400 m out to the sea south-west of the island, in case the dragon finds you.
- **Stormkeep** (`assets/mission/giant-castle.js`): a giant castle on the hills just south of the Spire, near Meadowbrook — a 9 m curtain wall with two gates and six towers, **five little watchtowers with railed ramps** inside the walls, and a 59 m **keep** whose top deck sits exactly at the Spire's bridge height: a railed **sky bridge** runs north to the Spire, so the watchtower, the Spire and the keep are one long walk in the sky. A glass lift on the keep's east face stops at **every floor** — the Barracks, the Mess Hall, the War Room, the Observatory and the Armory Loft, each furnished differently, reached from the lift along a railed balcony whose gate opens only when the car is there — and at the top, where four cannons can be manned (E, click/F fires). The **wall walk** runs along the top of the curtain wall (bridges from the little towers lead up to it) with four more cannons beside the corner towers and four **catapults** (E mans one, click/F lobs a boulder). Two **bomber helicopters** wait on pads in the south courtyard (B drops; they rearm on their pads). In the War Room, E at the **War Horn** calls **your army**: eight riflemen march out of a portal in the courtyard, follow you everywhere (even to other islands) and shoot whatever hunts you — spiders, lizards, dragons, gnardogs; sound the horn again to send them home. The keep's **Great Hall** (door on the south) holds the **Gun Chart** (E opens the gunsmith's designer — the gun is built on the Armory Island stand and H draws it anywhere), racks of swords and spears and five gun tables; a second **armory** stands in the west courtyard. The east courtyard is the **Army Museum**: six tanks, two jeeps, an APC and a rocket truck you can drive, a howitzer, an anti-aircraft cannon and a fighter jet on its stand, each with a plaque. Two **patrol planes** with guns fly on autopilot over the castle and strafe the **castle spiders** that lurk around the keep and the Spire's foot (they bite, and come back after a while). 🏯 on the harbor map.
- **Off-road police** (Pebble Heights): leave the road grid with the police after you and any cruiser within 170 m leaves it too and comes straight across the block; back near a road it rejoins the grid.
- **Drive every parked vehicle** (`assets/mission/auto-drive.js`): once the world has settled, every scene vehicle with a cab, hull or body and three or more wheels that nothing drives — the Outpost's and Spire's trucks and jeeps, the depot truck and more, about thirty in all — becomes a buggy: E rides it, a pilot sits in the cab, the wheels turn, and it fires (tanks a cannon, the rest a machine gun). Traffic, police cruisers and gnardog riders keep their own drivers.
- **Shootable vehicles**: a real bomb (r ≥ 3) beside any parked vehicle wrecks it — it tips over, smokes and is locked for 45 seconds, then rights itself; the one you are in is spared.
- **Wildfire** (`assets/mission/wildfire.js`): every instanced canopy in the world (jungle canopies, pines, palms, ferns, park trees — about 21,000) is burnable. Anything that scorches the ground — the flamethrower, tracers, shells, dragon fire — or a real bomb sets the trees around it alight; the fire spreads to neighbours every couple of seconds, a tree chars black and shrinks after nine seconds, standing in a burning tree hurts, a fire dies out after a few hundred trees, and charred trees grow back three minutes later.
- **Car portals** (`assets/mission/car-portals.js`): a glowing ring beside every harbor-map kiosk — including one in the Car Factory's parking lot, so a vehicle you just designed can drive straight to any island (🏭 The Car Factory is on the harbor map too). Drive or fly any vehicle into the ring and the harbor map opens; pick an island and you arrive there still in your vehicle, parked beside that island's ring.
- **Wild creatures** (`assets/mission/wild-creatures.js`): three **friendly dragons** circle high over Jungle Islands' Castle Isle and Tower Isle and over the Spire — they never attack you and nothing can hurt them; come within 90 m and **C calls one down to ride** (it follows you from then on and breathes fire at whatever hunts you); twelve **lizards** bask on the jungle isles and chase and bite; two swarms of **giant flies** buzz the jungle shores. Bombs, guns, cannons and swords hurt them all (a Thornwall weapon works anywhere once you carry it); **Ride a dragon**: C calls it down, E climbs on, and it flies like a helicopter (Space rises, WASD flies, click/F breathes fire ahead); climb off and it waits, then circles again.
- **New places on the harbor map**: Stormkeep, the Hilltop Outpost, Pebble Heights, Thornwall and Fort Pebble have their own buttons at the top of the map (✨ New places), each with a 🧭 button that points the way instead of travelling.
- **Just point the way** (harbor map toggle 🧭): with it on, picking a place sets a tall light beam on the way there and the compass arrow/distance at the top of the screen instead of travelling — for finding an island yourself in the Gunship.
- **River boats** (`assets/mission/river-boats.js`, Pebble Heights river): two police boats patrol and, when you are wanted near the water, come for you and shoot; a **fire boat** with a water cannon — E rides it (handles like the Cove Runner), click/F sprays a jet that puts out burning trees up to seventy-five metres away, and left alone it steams to any wildfire near the river and fights it by itself.
- **The Humongous Mansion** (`assets/mission/mansion.js`, Pebble Heights, north of the rally): walled grounds with a gate, fountain and lawns; a three-storey mansion you walk through — great room, kitchen and dining downstairs, four bedrooms and a library upstairs, a games room and cinema on top — with a glass lift on the east side (gated balconies, like Stormkeep's keep), a roof terrace with a pool you wade into and a helipad with a bomber helicopter, and a garage with two sports cars (the fastest cars in the game).
- **Monster-truck rally** (`assets/mission/rally.js`, Pebble Heights, the block west of downtown): a dirt oval with tyre walls, four real jumps (any vehicle flies off them), grandstands and flags, three rally trucks lapping on their own, and your own monster truck by the start line (E rides it; it has a machine gun too). Cross the start line to count laps; the scoreboard keeps your laps and best time.
- **Archery range** (`assets/mission/archery.js`, Pebble Heights park, east end): E at the rack takes a bow (it uses Thornwall's weapon system, so it works anywhere), five straw targets from 12 to 60 m, arrows that arc with gravity and stick where they land, gold 10 / red 5 / blue 2 on the scoreboard; arrows hurt creatures too.
- **The Hilltop Outpost** (`assets/mission/outpost.js`, Colossus Isle's north-west hills flattened to a 44 m plateau at 692,716; harbor map 🗼): a walled compound with a gate, eight small towers, four houses you can enter, a parked army (tanks and jeeps, two **army trucks** you can drive), and two **bomber planes** that take off west through the airfield gate (B drops bombs). In the middle, the **ginormous watchtower**: a 45 m tower with a three-leg switchback ramp you can walk or drive up to its deck, and on the deck a two-storey **lookout house** you can enter — bunks and a map room below, the lookout and the **armory** above (swords, spears and five guns; they use Thornwall's weapon system). Twenty more modern trucks (six drivable), two bomber helicopters on pads, and four tanks on a slow patrol. **Every drivable army vehicle fires** (`assets/mission/vehicle-guns.js`): tanks a cannon shell that blasts where it lands, trucks, jeeps and the APC a machine gun, the rocket truck rockets — click or F, aimed where you look. East of the compound, through a second gate, stands **the Spire** — 150 m, with a ground hall you can enter, a glass lift (ground → bridge deck → top), a **railed sky bridge** from the watchtower's deck to its bridge deck, a battery of six flak guns on top, and a dozen trucks and two drivable tanks at its foot.
- **The Car Factory** (`assets/mission/car-factory.js`, on Pebble Heights' downtown south strip): E at the desk opens the designer — pick a base from the catalogue (every Dog Dash chassis: buggy, truck, tank, hover car; plus sedan, pickup, sports car, van, monster truck, motorcycle and the **bomber car**), a colour, wheels, a **weapon upgrade** (minigun, twin cannons, rockets, flamethrower, bombs) and a name — and it rolls into the yard as a real vehicle (E to drive). Build as many as you like (past twelve the oldest is recycled); weapons fire with click / F while driving, bombs drop with B (reload by parking in the yard); the fleet is saved with your progress.
- **Pebble Heights, the mega-city** (`assets/mission/mega-city.js`; Mammoth Isle grew a 900×650 south lobe for it, at −1600,1325, harbor map 🌆): a river runs through the new land to the sea with a road bridge over it; a 16-block street grid west of the river holds **a hundred houses you can walk into** (door, two rooms, a bed and a table); downtown east of the river has **twenty skyscrapers** — a lobby door, a glass lift on the south face (E up a floor, R down) and a different kind of room on every floor. **Sixty people** walk the pavements and **seventeen cars and motorcycles** drive the blocks (they brake for you). **Four banks** — E at a vault cracks it in 3 s, then the alarm brings four **police cruisers** from the station that chase you along the roads and shoot; the red **getaway car** waits outside the first bank; get 220 m clear (or out of the city) and the loot is yours, get knocked down and it's gone. **Four pizza places** on the north strip give paid delivery jobs (beacon on the house; two more pizza motorcycles). The **park** on the south strip has seventy trees, benches, a pond, and two playgrounds with a slide you can climb; the **river ferry** shuttles between two jetties (walk down the ramp and step aboard; it carries you). **Police 2.0**: speed over 22 m/s on the streets for three seconds and a cruiser pulls you over — stop and pay the 20-coin ticket (E) or drive off and the alarm follows a minute later; if the police catch you (knocked down, or stopped beside a cruiser for three seconds) you're **arrested** and wake in the jail cell at the station — hold E on the door to work the loose bar and break out; a chase that lasts 45 s brings two armed **police helicopters**.
- **Thornwall, the stronghold** (`assets/mission/stronghold.js`, west side of Alliance Isle at 1010,−805, its gate on the pier road; harbor map 🏰): a 200×170 crenellated curtain wall with four corner towers and a gate, a ramp up to the wall walk and **six cannons** you can man (E) and fire (click / F). Inside, the five-floor mansion: a switchback ramp with treads climbs the atrium (even floors on the north side, odd on the south), four themed rooms per floor — **friends to greet** (E; ten of them, the Duke on top), **guns to collect** (pistol, rifle, shotgun, blaster, hand cannon — click / F fires), an **armory with swords and spears** (E takes one; click / F swings), **spider rooms**, giant spiders and the Broodmother's den (floor 5).  A bomber helicopter waits on the roof pad (B drops, land to rearm) and a Hawk fighter in the west court. **Four catapults** on the wall walk (E mans, click / F lobs a boulder that blasts where it lands). **The final battle**: twelve ranger soldiers wait in ranks inside the gate; sound the **war drum** and the gnardog army attacks from its camp outside — three waves and the Warchief — charging the gate to fight the soldiers and you; swords, guns, cannons and catapults all hurt them; win and the Duke names you Defender of the House (wins are saved).
- **Fort Pebble, the Alliance army base** (`assets/mission/army-base.js`, on Alliance Isle's south-west pine belt at 779,−381; harbor map 🪖): a fenced compound with HQ, barracks, fuel tanks, sandbags and walking guards; **four flak guns** on the corners you can man (E) and fire (click / F); **four Hawk fighters** on the apron (E boards, take off west along the lane stripes, jet controls); **two bomber helicopters** on pads (E boards, B drops bombs, land on the base to rearm).
- **Landing assist: L** in any plane once airborne — throttle off, a steady glide, a flare at the bottom and brakes after touchdown; steer with A/D, L cancels. With the assist on, touchdowns are forgiving (any sensible speed and attitude counts as a landing); manual landings keep the usual window.
- **Yellow impact rings** for the battleship's shells and the submarines' missiles mark exactly where the next salvo lands.
- **Hover cars** from the Motor Armory skim the water. The pizza delivery house carries a yellow beacon while a job is on. Library books can be **told** (🎤 dictate or type a story) and the reader **reads them aloud** (🔊).
- **The camera respects walls everywhere now.** Inside a house, hut, tower or cabin the chase camera stays in the room with you (it pulls in short of the wall behind you); outside, it never pokes through a wall into a room. Doorways still give a clear line through.
- **Autopilot: N** in any plane once airborne — holds your heading, height and throttle so you can look around and shoot; touch the stick to steer through it, N again switches it off. **B drops a bomb** in the jet and the Gunship (F still works). The battle plane's **gun hits dent the ground** — a scorch on the slope wherever a burst lands.
- **Helicopter turbo: hold X** — four times the forward speed and double the climb in any helicopter; let go to slow down and land.
- **Heart Tonic is on T now** (it was 8, which the Gunship took over): press T anywhere to restore every heart. The cloak stays on 9 and the cell on 0.
- **Bombs work on them.** Jet, Gunship and submarine bombs, battleship shells, the fleets' guns, your custom gun's plasma and rockets and the battle car's weapons all hurt Gnardogs now: four points of health each, three per bomb blast, and a Gnardog at zero drops where it stands for twenty seconds before it gets up groggy and calm. That goes for the wild pack by the home camp and the relocated packs on the homeland as well as raiders, riders and the Warden.
- **Ferocious.** Battle raiders now break off for you from twelve metres, close at a run, pounce the last stretch and bite every second. The wild pack at the camp west of home stays calm until provoked: shoot or bomb near them and the pack goes into a rage for half a minute — seven-metre-a-second charges, lunges and bites, eyes blazing — unless you vanish (Catnip Cloak / Ghost power).

## Godzilla and the burrow

East of the lab, where the forest thins, a grassy mound hides **Godzilla's burrow**: a roofed tunnel slopes down into a pit of a den with bones, a nest of glowing eggs, luminous fungus and three **kaiju scales**. Godzilla sleeps there, and:

- **Walk in uncloaked** and it wakes, roars and hunts you: stomps up close (one heart, with a shove) and **atomic breath** at range (one heart, and it flattens whatever it hits). Lose it by getting far away, or by ducking into the lab, which it will not enter.
- **Wear the Catnip Cloak (9)** and it sleeps on while you tiptoe past and gather the scales.
- Every couple of minutes it goes **roaming** the rainforest for a while, then plods home; its scales are up for grabs while it is out.
- **Bomb it from the jet** (it can see aircraft, and follows them along the ground, so it is an easy target): three damage per bomb, five for a mega bomb, out of ten. At zero it collapses, crawls back underground and sleeps for two and a half minutes, during which the den is safe to loot. While it sleeps normally it heals one point every ten seconds. The harbor map counts how many times you have driven it off.
- Three scales and two lab scrap craft the **Kaiju Plate** 🛡 at the workbench (recipe 5): worn permanently, it absorbs every second blow you take anywhere in the game.
- **It wades.** Godzilla follows you into the sea now — it walks the sea bed with a wake behind it, slower than on land, as far as the water is about twelve metres deep; beyond that it turns back. Boats are no longer a safe spot close to shore.
- **It can be killed.** Bombs, battleship shells, your custom gun's plasma and rockets, and the battle car's weapons all hurt it; its feet are solid, so bullets stop at its body. When its health hits zero it goes down for twelve seconds: land **three more hits while it is down** and it is slain for good — it sinks into the earth, the burrow is yours, and the kaiju scales stay available. Leave it and it crawls home to sleep it off as before. A slain Godzilla stays dead in that save; "Start a new game" brings it back.

## Bombs, shells and atomic fire really blow things up

Any explosion — a jet bomb, a battle-car shell or Godzilla's breath — flattens the scenery inside its blast: houses, walls, roofs, fences, lamps, signs, crates, trees (and their colliders, so the ground is clear afterwards), with debris thrown and a scorch mark left behind. Landmarks, vehicles, characters, dogs and anything a mission needs (workbench, consoles, portals, docks, bridges) are spared. Mammoth Isle's wreckage is saved as before; elsewhere, the scenery is back after a reload. Since the battle car can cross the bridges, it can lay waste to the home island too.

## Bridge railings

Driving into a bridge railing (or any wall) no longer grinds a vehicle to a halt: the buggy, ATV, battle car and motorcycle glance off at an angle and keep most of their speed, and a head-on hit bounces them back.

## Whales

Four pods of humpbacks cruise loops of deep water: between the home runway and Arcade Isle, between home and the Mammoth bridge, east of the home island, and between Mammoth Isle and Verdant Isle. They surface and blow every fourteen seconds, lift their flukes to dive, and breach every minute or so; sail or fly within ninety metres of one at the surface and a whale-watching note appears.

## The display jet and bombs

A Blue Angels-style **display jet** (navy and gold, number 02) is parked on the apron beside the home runway. Press **7** to board, or walk up and press **E**. Hold **Space** for power, pull up with **S** once you pass 20 m/s, and it climbs far faster and higher than the bush plane (118 m/s in the air). **V** gives the cockpit view; Pebble rides in the back seat.

Press **F** in flight to **drop a bomb**. A yellow sight ring on the ground shows where the bomb will land, allowing for your speed, height and dive. Bombs flatten whatever they hit: Mammoth Village houses (the damage persists, like the battle car's), lava-world and Red Planet creatures, crystal invaders and Sky World hazards. The jet carries six bombs; land back by the hangar and the ground crew reloads it. **R** returns the jet to its parking spot if a landing goes wrong.

## Resuming where you left off

The game saves to this browser every second: missions, rewards, designs, and now **where you are** — your spot and heading, the view you were using, your hearts, the vehicle you were in and where every vehicle is parked. Open the same page again in the same browser and you carry on from that exact spot (in the buggy, if you were in it). Inside a dungeon level, the Sky World, the Red Planet or a monorail station, the realm's own checkpoint takes over instead. Saves are per browser and per address, so the public site and a local copy keep separate games.

## Starting over

Progress saves automatically (`localStorage` key `dogdash2.progress.v1`). To start a new game, open the harbor map (**M**) and click **Start a new game…** twice; the save is erased and the game reloads. The same thing can be done from the browser console with `localStorage.removeItem('dogdash2.progress.v1'); location.reload();`.

## Playability checks

Four headless-Chrome checks guard against playability regressions, and all read the built `PLAY-PEBBLE-COVE.html`:

`python3 tests/bug_reporter_check.py` starts `dev_server.py` on port 8765, opens the 🐞 box from a headless page, sends a report and checks the filed `report.md` and a non-blank `screenshot.jpg`.

- `python3 tests/playthrough_browser.py` floods outward from every harbor-map arrival point with the game's real walking and swimming code and confirms each objective can be reached, then soaks the real frame loop in every destination and vehicle, checks that enemies and lava hurt, and checks every knock-out checkpoint.
- `python3 tests/bots_browser.py` has scripted players press real keys through the live loop: walking into the pyramid trap, stealing the cloak, flying the helicopter to the mesa, clearing the Sky World, chasing the truck on the ATV, freeing all twenty Red Planet dogs, winning the Final Battle, and boarding, sailing, leaving and re-boarding the cruise ship from the water.
- `python3 tests/frontier_browser.py` checks rules and saved progress.
- `INDOOR_OUT=some/folder python3 tests/indoor_browser.py` renders every interior and every vehicle seat from the player's real camera, in third and first person facing four ways, and saves one contact sheet per spot for a visual review.

## Two-minute trailer

Open [`share/index.html`](share/index.html) for the cinematic preview, original music, captions and chapter controls. The local repository is prepared for **Dog Dash 2**; publishing instructions are in [`share/README.md`](share/README.md). The Pages workflow runs only when manually requested. Nothing is automatically published by a push. Capture and score sources are in [`trailer/`](trailer/README.md). Future ideas transcribed from the handwritten pages are recorded separately in [`docs/FUTURE-IDEAS.md`](docs/FUTURE-IDEAS.md).

- **Enterable custom buildings**: buildings designed at Longwall's Building Works and placed with J are hollow — an open doorway, solid walls, a floor and style furniture (cottage, shop, barn, fort, tower). Stand next to anything you made at the workshops (building, plane or boat) and press **R** to remove it.
- **The Colossus** (`assets/mission/colossus-castle.js`): the biggest castle, on its own island 2.1 km south-west of the home base (🏰 The Colossus, first on the harbor map; a car portal by its kiosk). Two rings of walls: the outer ring (300 × 260 m, 12 m) and the inner ring (170 × 140 m, 18 m), each with a ramp inside its south wall up to a wall walk with cannons, and catapults on the outer north walk. The keep — 60 × 46 m, seven floors (the Great Hall, the Armory with gun tables, racks and the Gun Chart, the Barracks, the **Workshop** whose drafting table designs buildings you place anywhere with J, the War Room, the Treasury, the Throne Room) — has a glass lift with a gated balcony at every floor up to six roof cannons. Six tanks, two jeeps, an APC and a rocket truck in the outer yard all drive and shoot; two bomber helicopters on pads; two patrol planes circle the island.
- **Library Castle Bridge**: a suspension bridge from just east of the Library Castle's south-east corner to Stormkeep's south gate — so the Library Castle, Stormkeep, the Spire (sky bridge), the Hilltop Outpost's watchtower and Longwall (Longwall Bridge) are all joined.
- **200 more houses** (`assets/mission/more-houses.js`): Pebble Heights' blocks had houses only along their streets; little paved lanes now run through each block's middle, lined with 200 more enterable houses (door, living room, bedroom), skipping anything already built there — the rally and the mansion grounds included.
- **Bring down a skyscraper** (`assets/mission/skyscraper-collapse.js`): Pebble Heights' twenty towers take damage from big blasts — two bomber-helicopter bombs, a few tank shells or cannon shots — and come crashing down in a cloud of dust (walls, floors, rooms, lift and all; anyone inside is thrown clear into the street). Two minutes later the builders have put it back.
- **Pebble Heights' second river**: a narrower river cut coast to coast through the blocks between the −1720 and −1620 avenues, with a flat railed road bridge at every street (traffic and police drive straight across; boats pass underneath). Eight houses gave way to it.
- **Dog Dash TV** (`assets/mission/shows.js`): the 📺 Shows button opens a picker of six shows filmed in 3D with the game's own dog, gnardog and ranger models — Gnardog Wars, The Haunted Kennel, Pebble's Big Day, Dog Dash News, Space Pups and Chef Woof's Kitchen — each in two to four scenes: inside and outside a Pebble Heights house, the Colossus and its Great Hall, the home airfield (a copy of the real plane takes off), a rocket pad on the Outpost, and three sets out in the sky (the Red Planet, the Haunted Kennel at night, the news studio). A film camera cuts between wide shots and close-ups and chases the plane and rocket; every character speaks in its own voice with subtitles. ⏭ next line, ⏩ next scene, 🔇, ⏹/Esc. The player is frozen and can't be hurt while a show plays (`window.DOGDASH_CAMERA_HOOK` in game.js).
- Driving under an island bridge no longer flips you: the deck height only counts when you're up near it.
- **Alliance Castle and the underwater world** (`assets/mission/alliance-castle.js`): a castle wall all the way round Alliance Isle, outside every building, with eight drive-through gates, gatehouses, ramps up to a wall walk and 48 little watchtowers; 16 castle spiders prowl outside it. The Humongous Watchtower (220 m, a lift to the top) carries the Vehicle Camera — it photographs every vehicle in the world into an album (army, cars, boats, planes & helicopters). West of the Alliance pier, under the sea: Bubbleton (glass domes, diver villagers), five shipwrecks, sunken planes, a tank and little cars, kelp, coral, fish and twelve treasure chests (+50 coins each). The Sea Pup submarine at the pier takes you down; the sea turns green underwater.

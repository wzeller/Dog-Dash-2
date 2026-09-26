# Dog Dash 2: Pebble Cove

A short island adventure about curiosity, patience, and making room for a new friend.

Open **`PLAY-PEBBLE-COVE.html`** in a desktop browser to play the complete, self-contained game. Start with free exploration, or click **Harbor map** (keyboard **M**) to choose an optional adventure. Every destination is available immediately. Choose **Meet Pebble** for the original coastal introduction, **Project Goodwill**, **Wild Island**, or **Stormbreak Island**. Switching destinations preserves progress and pauses the previous rescue (a ferry already sailing continues to its destination); completed destinations remain open for visits.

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
| F | Fire the water blaster on Moonmist Island |
| Space | Buggy handbrake; motorcycle jump |
| 1 / 2 / 3 / 4 / 5 / 6 | Jump into the buggy / boat / plane / motorcycle / Mars rover / helicopter |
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

## Share an offline copy

Run `python3 build.py` for `dist/dogdash2-pebble-cove.html`, and `python3 build.py PLAY-PEBBLE-COVE.html` to update the main playable copy. Both include the game, Blender buggy asset, and local Three.js library. No installation, account, or API key is needed. The development page optionally loads web fonts; the offline copy uses system fonts.

The buggy is modeled in Blender. Its editable source, rebuild instructions, and export details are in [models/buggy/README.md](models/buggy/README.md).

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


## Two-minute trailer

Open [`share/index.html`](share/index.html) for the cinematic preview, original music, captions and chapter controls. The local repository is prepared for **Dog Dash 2**; publishing instructions are in [`share/README.md`](share/README.md). The Pages workflow runs only when manually requested. Nothing is automatically published by a push. Capture and score sources are in [`trailer/`](trailer/README.md). Future ideas transcribed from the handwritten pages are recorded separately in [`docs/FUTURE-IDEAS.md`](docs/FUTURE-IDEAS.md).

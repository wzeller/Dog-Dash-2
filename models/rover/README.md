# Family Mars rover

`mars-rover.blend` is the editable rover based on the family's three reference photographs and [approved mockup](../../assets/rover/approved-concept.png). It preserves the six grey treaded wheels, white cockpit cage, orange equipment body, paired ribbed roof tanks with spherical ends, four round headlights, gold dish, long rear deck, and orange crane.

The builder shares mesh helpers and the export pipeline with `../buggy/build_buggy.py`. It does not rebuild the buggy. Save manual Blender edits under another filename before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/rover/build_rover.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 build.py
python3 tests/rover_browser.py
```

Blender uses metres with +X toward the cockpit and +Z up. Exported GLB, offline mesh, runtime rig, and studio/game previews live in `assets/rover/`. The model has 26 moving groups and approximately 112,000 triangles. Geometry is merged by material within each group for the browser.

The realism pass adds recessed wheel hubs, rim fasteners, panel seams, window gaskets, windshield wipers, tank straps and fittings, cable bundles, headlight lens ribs, and cockpit controls. Blender materials include procedural surface bump. The offline runtime builds repeatable rubber grain, brushed-metal, upholstery, and paint textures, projects UV coordinates, and adds subtle lower-body dust coloration. Enamel and glazing use physical clearcoat materials. These runtime maps are created locally without network requests; they approximate the Blender procedural finishes rather than baking them into the GLB.

The rover is available immediately beside the runway, including in existing saves. **5** boards, **W/S** drive/reverse, **A/D** steer, **Shift** brakes, **V** shows the cockpit, **E** dismounts, and **R** resets beside the runway. Once befriended, Pebble rides in the second seat.

**Space** deploys or stows the crane while stopped. Driving automatically stows it first. The crane is articulated and animated; object pickup is not implemented. The vehicle uses six independent terrain-sampling suspension carriers, damped body motion, front and rear steering, obstacle footprint checks, and shallow-water avoidance. Low-speed steering works while stopped; collisions permit backing or sliding away from existing contact. Slope checks allow downhill recovery and sample grades over a wheel-sized distance. Handling is an arcade approximation. This adds a rover to the existing island, not a separate Mars level.

Browser checks exercise boarding, forward/reverse driving, steering, all six wheels, braking, crane transitions, Pebble's seat, safe dismount, obstacles, wall-overlap retreat, stationary steering, steep downhill recovery, shoreline retreat, water rejection, uneven terrain, reset, and cockpit rendering.

# Fleet vehicles

`build_fleet.py` builds one Alliance Isle vehicle per run, chosen with the `MODEL` environment variable: `rangers_tank`, `toys_tank`, `steel_tank`, `dogs_tank`, `rangers_boat`, `toys_boat`, `steel_boat`, `dogs_boat`, `rangers_plane`, `toys_plane`, `steel_plane`, `dogs_plane`.

    MODEL=dogs_tank /Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/fleet/build_fleet.py

Each export writes `assets/fleet/<model>-model.js` (global `DOGDASH_FLEET_<MODEL>`), a `.glb`, a `.blend` and two preview renders. Parts: `turret` (traverse), `guns` (elevation, child of the turret), `wheel_l0…`/`wheel_r0…` (spin), `key` (wind-up), `radar`, `propeller` (spin). `assets/fleet/fleet-runtime.js` wraps them for the game; `assets/mission/alliance-isle.js` uses them and falls back to its procedural vehicles if a model is missing.


Carriers: `rangers_carrier`, `toys_carrier`, `steel_carrier`, `dogs_carrier` — 48 m flat-tops built by `carrier(...)` with a `radar` part (and a `key` on the toy one). The game parks tanks on six slots forward of the island (`TANK_SLOTS`) and planes on four aft (`PLANE_SLOTS`), deck top at z 3.15; previews use scaled-up studio lights and cameras.

# DogDash trail dirt bike

`trail-motorcycle.blend` is the editable Blender model of the approved orange, ivory and teal dirt-bike concept. It contains knobby tires, spoked wheels, high fenders, paw badges, engine details, handguards, a headlamp, and separate suspension parts. The studio cameras and lights are excluded from the game export.

The reproducible builder shares mesh helpers and the evaluated-mesh export pipeline with `../buggy/build_buggy.py`. It does not regenerate or overwrite the buggy. Save manual edits under another filename before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/motorcycle/build_motorcycle.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 tests/motorcycle_browser.py
```

Exports live in `assets/motorcycle/`: the GLB, offline mesh data, runtime rig, and studio/game previews. Coordinates in Blender are +X forward, +Y left, +Z up, in metres; the browser export converts to +Y up.

The rig has separate front steering, fork travel, rear wheel travel, swingarm, rear shock, and wheel spin pivots. The game uses a damped suspension model with independent wheel travel, gravity, ledge takeoff, landing compression, and recovery from water. This is forgiving arcade handling, not a full tire-contact motorcycle simulator.

The bike is available immediately, including in existing saves; no mission completion is needed. Press **4** to ride, **W/S** for throttle/reverse, **A/D** to steer, **Space** to jump, **Shift** to brake, and **V** for helmet view. Release Space before jumping again; **E** dismounts once grounded. Touch buttons are labeled Jump and Brake while riding.

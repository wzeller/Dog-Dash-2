# DogDash Mammoth Isle battle car

`battle-car.blend` is the editable Blender model of the battle car used on Mammoth Isle, in the DogDash orange, ivory and teal. Studio cameras and lights are excluded from the game export.

The builder reuses the mesh helpers and the evaluated-mesh export pipeline from `../buggy/build_buggy.py` without rebuilding the buggy. Save manual edits under another filename before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/battlecar/build_battlecar.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 tests/bots_browser.py mammoth
```

Exports live in `assets/battlecar/`: the GLB, offline mesh data (`battlecar-model.js`), the runtime rig (`battlecar-runtime.js`) and Cycles studio previews. Blender coordinates are +X forward, +Y left, +Z up, in metres; the browser export converts to +Y up.

The rig has four wheel carriers with steer and spin pivots named as on the buggy, so the game drives it with the buggy's suspension code. The twin cannons are a separate `cannons` part that slides back on each shot. Shells leave from the muzzle brakes.

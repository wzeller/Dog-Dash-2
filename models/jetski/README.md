# DogDash Mammoth Isle jetski

`jetski.blend` is the editable Blender model of the jetski used on Mammoth Isle, in the DogDash orange, ivory and teal. Studio cameras and lights are excluded from the game export.

The builder reuses the mesh helpers and the evaluated-mesh export pipeline from `../buggy/build_buggy.py` without rebuilding the buggy. Save manual edits under another filename before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/jetski/build_jetski.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 tests/bots_browser.py mammoth
```

Exports live in `assets/jetski/`: the GLB, offline mesh data (`jetski-model.js`), the runtime rig (`jetski-runtime.js`) and Cycles studio previews. Blender coordinates are +X forward, +Y left, +Z up, in metres; the browser export converts to +Y up.

Z = 0 is the waterline. The handlebars are a separate part that turns with the steering. The islander racers use the same mesh with their own hull colours, and the rear deck cushion is where Pebble rides.

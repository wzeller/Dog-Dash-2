# DogDash Ranger ATV

`trail-atv.blend` is the editable Blender model of the Ranger ATV used in Level 1: a quad bike in the DogDash orange, ivory and teal, with knobby all-terrain tyres, floating fenders, a sculpted cowl and ribbed saddle, round headlamps, a front kit rack and a padded rear basket labelled BUDDY that fits a dog. Studio cameras and lights are excluded from the game export.

The builder reuses the mesh helpers and the evaluated-mesh export pipeline from `../buggy/build_buggy.py`. It does not rebuild the buggy. Save manual edits under another filename before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/atv/build_atv.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 tests/bots_browser.py sky
```

Exports live in `assets/atv/`: the GLB, offline mesh data (`atv-model.js`), runtime rig (`atv-runtime.js`) and Cycles studio previews. Blender coordinates are +X forward, +Y left, +Z up, in metres; the browser export converts to +Y up.

The rig has four wheel carriers with steer and spin pivots, named as on the buggy, so the game drives it with the buggy's suspension and steering code. The handlebars are a separate part that turns with the steering. In the game the rider sits astride the saddle, and Pebble and Pepper ride side by side in the rear basket.

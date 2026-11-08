# DogDash display jet

`display-jet.blend` is the editable Blender model of the Blue Angels-style jet: a navy and yellow twin-tail fighter with a bubble canopy, yellow leading-edge stripes, ailerons, elevator and rudders as moving parts, retracting nose and main gear, afterburner nozzles and two bomb racks. Studio cameras and lights are excluded from the game export.

The builder reuses the mesh helpers and export pipeline from `../buggy/build_buggy.py` without rebuilding the buggy.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/jet/build_jet.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
```

Exports live in `assets/jet/`: the GLB, offline mesh data, the runtime rig and Cycles previews. In the game the jet uses the prop plane's flight model with higher speed limits and thrust; the gear folds up once airborne, and **F** drops bombs (see the README).

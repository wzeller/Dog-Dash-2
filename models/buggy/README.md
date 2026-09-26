# DogDash trail buggy

Open `trail-buggy.blend` in Blender to inspect and edit the model. The saved scene includes two studio cameras and lighting. The orange-and-ivory body, teal seats, paw badge, chunky tyres, and companion cushion establish the first design direction.

Preview in the game by opening `../../PLAY-PEBBLE-COVE.html` and choosing **Start coastal trip**. Use **V** for the cockpit view.

## Files

- `build_buggy.py`: reproducible model construction, export, and studio renders.
- `trail-buggy.blend`: editable model, materials, bevel modifiers, named parts, cameras, and lights.
- `../../assets/buggy/trail-buggy.glb`: standard glTF binary for other engines and tools; excludes the studio.
- `../../assets/buggy/buggy-preview.png` and `buggy-rear.png`: studio renders.
- `../../assets/buggy/buggy-model.js`: indexed mesh data exported from Blender for offline browser loading.
- `../../assets/buggy/buggy-runtime.js`: Three.js model construction and moving-part references.

## Scale and movement

Blender uses metres, +X forward, +Y toward the driver, +Z up. The browser export converts to +X forward, +Y up, and the driver on -Z. Four suspension carriers contain separate steering and wheel-spin pivots. The steering wheel is another moving part. The game animates steering, tyre rotation, body response, and wheel travel. The visible springs and wishbones are static detail in this first version.

The driver occupies the left seat; Pebble rides on the smaller passenger cushion. Geometry is grouped by material within each moving part for fewer draw calls. The model uses materials rather than texture downloads.

## Regenerate

From the project root:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/buggy/build_buggy.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
```

The construction script regenerates the `.blend` from its design parameters. Save manual Blender edits under another filename before running it again. The current export is a first prototype; further simplification may help on slower phones.

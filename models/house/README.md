# Good Dog House

Open `good-dog-house.blend` in Blender to inspect or edit the two-storey coastal home. The Outliner groups the structure, upper floor, roof, furniture, beds, food, toys, and slide. Select the roof group and its children to hide them for an interior view. Middle-drag orbits; Shift-middle-drag pans; the wheel zooms.

`build_house.py` creates the model, collision boxes, floor areas and activity locations from a shared layout. Rebuild from the project root:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/house/build_house.py
python3 build.py
python3 build.py PLAY-PEBBLE-COVE.html
```

Rebuilding replaces the generated `.blend`, GLB, web asset and previews, so save manual Blender experiments under a separate name. Gameplay is in `assets/house/house-runtime.js`; it loads the exported geometry without network requests and uses the layout for collision and dog navigation. World placement is `HOME` in `game.js`.

Exports and previews: `assets/house/good-dog-house.glb`, `house-model.js`, `house-preview.png`, and `house-cutaway.png`.

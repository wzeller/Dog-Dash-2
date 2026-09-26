# Cove Runner

`cove-runner.blend` contains the editable orange, ivory and teal explorer boat: a flared hull, sheltered helm, open rear deck, companion seat, rails, fenders, and outboard motor. The game replaces the original player boat with this asset.

The builder shares mesh helpers and the export pipeline with `../buggy/build_buggy.py`. It does not rebuild the buggy. Preserve manual Blender edits under another filename before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/boat/build_boat.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 build.py
python3 tests/world_browser.py
```

Exports and previews live in `assets/boat/`. Blender uses metres with +X toward the bow and +Z up; the web exporter converts to +Y up. The runtime animates the outboard, propeller, helm, throttle, and fenders. Game code provides damped wave following, turning bank, hull-depth checks, slow docking, and a bounded wake/spray pool. Handling is arcade-style.

The browser play-through checks the covered berth, walking ashore, departure and return, buoyancy, steering, wake, Pebble's seat, and the complete Moonmist rescue across saved reloads.

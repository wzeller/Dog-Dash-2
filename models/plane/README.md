# Cove Hopper bush plane

`cove-hopper.blend` is the editable Blender model replacing the original player plane. It has a high wing, orange cowling, clear cockpit, pilot and dog seats, instruments, paw markings, wing struts, and tundra tires. Fifteen exported parts support the propeller, ailerons, flaps, elevator, rudder, stick, and sprung landing gear.

The builder reuses mesh helpers and the export pipeline from `../buggy/build_buggy.py`; it does not regenerate the buggy. Preserve manual Blender changes under a different name before rebuilding.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/plane/build_plane.py
python3 build.py PLAY-PEBBLE-COVE.html
python3 build.py
python3 tests/plane_browser.py
```

Exports, runtime rig, and previews are in `assets/plane/`. Blender coordinates are +X toward the nose, +Y left, +Z up; the game converts to +Y up. The game uses forgiving arcade flight with persistent throttle, damped pitch and bank, low-speed stall descent, and landing suspension. It is not an aerodynamic simulator.

Press **3** to board. Hold **Space** to increase power, then **S** to lift off; release S for a gentle climb. **W/S** pitch down/up and **A/D** bank. **Shift** reduces power and brakes on the ground. **V** shows the cockpit, **E** exits after landing, and **R** returns to the runway. The flight display shows power, height above terrain, and low-speed guidance. Once befriended, Pebble rides behind the pilot.

Browser checks cover runway takeoff, retained power, climbing, banking/control surfaces, airborne exit prevention, Pebble's seat, reduced power, landing, suspension, braking, low-speed descent, water recovery, reset, and cockpit rendering.

# DDS Mule landing ship

`build_transport.py` builds the player's vehicle transport in Blender and exports `assets/transport/transport-model.js` (global `DOGDASH_TRANSPORT`), a `.glb`, the `.blend` and two preview renders:

    /Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python models/transport/build_transport.py

Parts: `ramp` (hinged at the stem; the game rotates it down onto the beach or up as the bow door), `radar` (spins) and `ensign` (waves). Dimensions the game relies on (`window.TRANSPORT`): well deck z 3.4 between x −17.6 and 27.4 and |y| < 5.5; ramp hinge at x 27.6, 12 m long, 8.4 m wide; bridge floor z 7.6 between x −27.6 and −18.4; stair up the starboard side from x −6.5 to −15; bridge door on the starboard end of the front wall.

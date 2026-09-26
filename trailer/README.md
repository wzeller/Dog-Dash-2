# Dog Dash 2 — two-minute preview

The trailer is staged and rendered in the actual Three.js game using existing assets. Camera paths and character/vehicle blocking live in `director.js`. It has 18 shots, 2,880 frames, 24 fps, and a 1920 × 1080 canvas. Cinematic framing and lighting are isolated from the playable game. The capture uses an isolated Chrome profile and never reads or modifies the player's save.

Music: **Across the Cove**, an original synthesized instrumental cue in D major, 96 BPM, with plucked tones, bells, sustained harmony, bass, gentle percussion, surf and vehicle Foley. No sampled songs or third-party recordings are used. The full-quality stereo master is `share/pebble-cove-score.wav`; the web version is M4A. Composition and sound synthesis are reproducible in `produce.swift`.

## Reproduce on macOS

Requires Python 3, Chrome, and the Apple Swift command-line tools. No Python packages or downloaded video tools are required.

```sh
python3 build.py PLAY-PEBBLE-COVE.html
python3 trailer/capture.py --draft --output /private/tmp/pebble-trailer-review
python3 trailer/capture.py --output /private/tmp/pebble-trailer-final
swiftc -O -module-cache-path /private/tmp/pebble-swift-cache trailer/produce.swift -o /private/tmp/pebble-produce
/private/tmp/pebble-produce score share/pebble-cove-score.wav
/private/tmp/pebble-produce encode /private/tmp/pebble-trailer-final share/dog-dash-2-trailer.mp4 share/pebble-cove-score.wav
```

`--draft` captures one representative still from each shot. Full capture advances a fixed simulation clock and uploads each JPEG to a loopback-only server. Rendering speed does not affect video timing. Intermediate frames and Chrome profiles stay outside the repository. The encoder writes H.264 video, compresses the original score to AAC, then muxes both without re-encoding the picture. The MP4 is optimized for web playback.

The home, village, vehicles, Gnardog homeland, taming, relocation and treasure activities shown are existing features. The unfinished shipyard is explicitly presented as a future story. The trailer is a cinematic preview, not an unedited gameplay recording.

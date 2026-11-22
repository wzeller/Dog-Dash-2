# Dog Dash 2 — local preview and GitHub Pages

Open `index.html` to watch the two-minute trailer locally. It includes playback controls, optional descriptive captions, chapter buttons, the standalone score and a link to the game. The downloadable MP4 also plays directly in QuickTime, browsers and ordinary video players.

Published 2026-11-15 with GitHub Pages from the `main` branch (same setup as Dog Dash 1): the game is at https://wzeller.github.io/Dog-Dash-2/ (development build) and https://wzeller.github.io/Dog-Dash-2/PLAY-PEBBLE-COVE.html (single-file build); this trailer page is at https://wzeller.github.io/Dog-Dash-2/share/. Every push to `main` republishes within a minute or two.

## Publish later

1. Create the intended GitHub repository (suggested slug: `Dog-Dash-2`; display title: **Dog Dash 2**).
2. Add its URL as the local Git `origin` and push `main` when ready.
3. In that repository's Pages settings, select **GitHub Actions** as the publishing source.
4. Run **Publish Dog Dash 2 preview** from the Actions tab.

The workflow is manual-only: committing or pushing does not trigger publication. It copies only the finished public preview files and the playable HTML into the website artifact. Source Blender files, handwritten design transcriptions, capture code and intermediate footage are not included in the website artifact. Repository visibility determines whether source files themselves are public.

All URLs in the site are relative, so it works beneath a GitHub project path. After deployment, use the URL shown by the Pages workflow to share the preview.

## Contents

- `dog-dash-2-trailer.mp4`: 120-second 1080p H.264 video with AAC stereo music.
- `poster.jpg`: preview image from the actual trailer.
- `captions.vtt`: optional English scene and music descriptions; there is no spoken narration.
- `pebble-cove-score.m4a`: compact web soundtrack.
- `pebble-cove-score.wav`: full-quality original soundtrack master, not copied to Pages.
- `index.html`: responsive, self-contained viewing page; no analytics, external fonts, or CDNs.

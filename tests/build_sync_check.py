"""Guards against the exact bug that broke the live site on 2026-12-15: build.py's bundler and index.html's <script> tags
are two independent lists of the same JS files, and they silently went out of sync (a file was added to one but not the
other). build.py concatenates files directly via Python regardless of what index.html says, so the bundled
PLAY-PEBBLE-COVE.html/dist build stays correct and this kind of gap is invisible to every other test in this suite --
only the live site (which serves index.html's separate <script> tags directly) breaks. This test runs build.py for
real, under a monkeypatch that records every source file it reads, then checks that exact set against index.html's
<script src="assets/..."> tags. Any file present in one list and not the other is a build fail.
"""
import pathlib, re, runpy, sys

root = pathlib.Path(__file__).resolve().parents[1]
read_paths = []
real_read_text = pathlib.Path.read_text

def spy_read_text(self, *a, **kw):
    try:
        rel = self.resolve().relative_to(root)
        if rel.parts[0] == 'assets' and str(rel).endswith('.js'):
            read_paths.append(str(rel))
    except ValueError:
        pass
    return real_read_text(self, *a, **kw)

pathlib.Path.read_text = spy_read_text
try:
    runpy.run_path(str(root / 'build.py'), run_name='__not_main__')
finally:
    pathlib.Path.read_text = real_read_text

built_set = set(read_paths)
index_html = (root / 'index.html').read_text()
index_set = set(re.findall(r'<script src="(assets/[^"]+\.js)"', index_html))

missing_from_index = sorted(built_set - index_set)
missing_from_build = sorted(index_set - built_set)

if missing_from_index:
    print('FAIL: bundled by build.py but NOT in index.html (the live site will crash on load):')
    for p in missing_from_index:
        print('  ' + p)
if missing_from_build:
    print('FAIL: referenced by index.html but NOT bundled by build.py (the single-file build will be missing this):')
    for p in missing_from_build:
        print('  ' + p)

if missing_from_index or missing_from_build:
    sys.exit(1)
print(f'PASS: {len(built_set)} JS files match exactly between build.py and index.html')

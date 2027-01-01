#!/usr/bin/env python3
"""Bundle the coastal adventure and its local Three.js into one offline HTML file."""
import re, sys, pathlib

root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text()
game = (root / "game.js").read_text()
buggy = (root / 'assets' / 'buggy' / 'buggy-model.js').read_text() + '\n' + (root / 'assets' / 'buggy' / 'buggy-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'boat' / 'boat-model.js').read_text() + '\n' + (root / 'assets' / 'boat' / 'boat-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'plane' / 'plane-model.js').read_text() + '\n' + (root / 'assets' / 'plane' / 'plane-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'rover' / 'rover-model.js').read_text() + '\n' + (root / 'assets' / 'rover' / 'rover-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'motorcycle' / 'motorcycle-model.js').read_text() + '\n' + (root / 'assets' / 'motorcycle' / 'motorcycle-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'atv' / 'atv-model.js').read_text() + '\n' + (root / 'assets' / 'atv' / 'atv-runtime.js').read_text()
for name in ['battlecar','jetski','jet','fighter','battleship','transport']:
    buggy += '\n' + (root / 'assets' / name / (name + '-model.js')).read_text() + '\n' + (root / 'assets' / name / (name + '-runtime.js')).read_text()
for name in ['sub1','sub2','sub3']:
    buggy += '\n' + (root / 'assets' / 'submarine' / (name + '-model.js')).read_text()
buggy += '\n' + (root / 'assets' / 'submarine' / 'submarine-runtime.js').read_text()
for name in ['carrier1','carrier2','carrier3']:
    buggy += '\n' + (root / 'assets' / 'carrier' / (name + '-model.js')).read_text()
buggy += '\n' + (root / 'assets' / 'carrier' / 'carrier-runtime.js').read_text()
for name in []:
    buggy += '\n' + (root / 'assets' / name / (name + '-model.js')).read_text() + '\n' + (root / 'assets' / name / (name + '-runtime.js')).read_text()
for name in ['rangers_tank','toys_tank','steel_tank','dogs_tank','rangers_boat','toys_boat','steel_boat','dogs_boat','rangers_plane','toys_plane','steel_plane','dogs_plane','rangers_carrier','toys_carrier','steel_carrier','dogs_carrier']:
    buggy += '\n' + (root / 'assets' / 'fleet' / (name + '-model.js')).read_text()
buggy += '\n' + (root / 'assets' / 'fleet' / 'fleet-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'house' / 'house-model.js').read_text() + '\n' + (root / 'assets' / 'house' / 'house-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'house' / 'covered-dock.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'world-signs.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'gnardog-homeland.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'gnardog-rescue.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'wild-island.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'zombie-island.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'fishing-village.js').read_text()
buggy += '\n' + (root / 'assets' / 'helicopter' / 'helicopter-model.js').read_text()
buggy += '\n' + (root / 'assets' / 'helicopter' / 'helicopter-runtime.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'fortress-island.js').read_text()
for name in ['creature-kit','death-trap-island','colossus-isle','sky-world','dog-rescue-level','boardwalk','gnardog-derby','red-planet','crystal-battle','mammoth-isle','bridges','arcade-level','verdant-isle','godzilla','whales','warfare','oogalopolis','campaign','motor-pool','battle-helicopter','powerups','alliance-isle','monorail','transport','armory-island','gnardog-warbands','gnardog-citadels','boss-island','navy','killer-islands','dungeon-islands','jungle-islands','mammoth-city','mammoth-watchtower','alliance-airport','army-base','stronghold','mega-city','car-factory','outpost','giant-castle','library-castle','longwall','music-album','shows','colossus-castle','more-houses','alliance-castle','skyscraper-collapse','vehicle-guns','archery','rally','mansion','wild-creatures','car-portals','wildfire','auto-drive','river-boats','fire-department','home-horses','famous-stories','colossus-library']:
    buggy += '\n' + (root / 'assets' / 'mission' / (name + '.js')).read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'chop-shop-island.js').read_text()
buggy += '\n' + (root / 'assets' / 'dev' / 'bug-reporter.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'island-adventures.js').read_text()
buggy += '\n' + (root / 'assets' / 'mission' / 'expeditions.js').read_text()

def between(src, start, end):
    m = re.search(re.escape(start) + r"(.*?)" + re.escape(end), src, re.S)
    if not m:
        sys.exit(f"marker {start!r} not found")
    return m.group(1)

head = between(html, "<!-- build:start -->", "<!-- build:end -->")
body = between(html, "<!-- build:body:start -->", "<!-- build:body:end -->")
head = re.sub(r'<link[^>]+fonts\.googleapis\.com[^>]+>', '', head)
three = '<script>\n' + (root / 'vendor' / 'three.min.js').read_text() + '\n</script>'
out = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + head.strip() + "\n</head>\n<body>\n" + body.strip() + "\n" + three + "\n<script>\n" + buggy + '\n' + game + "\n</script>\n</body>\n</html>\n"

dest = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "dist" / "dogdash2-pebble-cove.html"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(out)
print(f"wrote {dest} ({len(out) // 1024} KB)")

"""Frame-time probe: patches the built game to step frame() manually and time renderer.render at several locations."""
from pathlib import Path
import subprocess, tempfile, re, time, json, sys, urllib.parse

root = Path(__file__).resolve().parents[1]
test = (root / 'tests/perf_checks.js').read_text()
html = (root / 'PLAY-PEBBLE-COVE.html').read_text()
html = html.replace('<head>', '<head><script>window.__errors=[];window.onerror=function(m,s,l,c){window.__errors.push(String(m)+" @ line "+l);document.documentElement.setAttribute("data-err",window.__errors.join(" || "));};try{localStorage.clear();}catch(e){}</script>', 1)
html = html.replace('requestAnimationFrame(frame);', '/* manual test frames */')
html = html.replace('  frame();\n})();', '  frame();\n' + test + '\n})();')

with tempfile.TemporaryDirectory(prefix='dogdash-perf-') as tmp:
    page = Path(tmp) / 'game.html'
    page.write_text(html)
    output = Path(tmp) / 'result.html'
    log = Path(tmp) / 'chrome.log'
    command = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless', '--no-first-run',
               '--no-default-browser-check', '--enable-unsafe-swiftshader', '--user-data-dir=' + tmp + '/profile',
               '--window-size=1280,900', '--virtual-time-budget=60000', '--dump-dom', page.as_uri()]
    started = time.monotonic()
    with output.open('w') as out, log.open('w') as err:
        process = subprocess.Popen(command, stdout=out, stderr=err)
        try:
            deadline = time.monotonic() + 150
            last = 0
            while process.poll() is None and time.monotonic() < deadline:
                size = output.stat().st_size
                if size > last:
                    last = size
                    if '</html>' in output.read_text()[-2000:]:
                        break
                time.sleep(.3)
        finally:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill(); process.wait()
    dom = output.read_text()
    match = re.search(r'data-perf="([^"]+)"', dom)
    page_errors = re.search(r'data-err="([^"]+)"', dom)
    if page_errors:
        print('PAGE ERROR', page_errors.group(1)[:500])
    if not match:
        print('NO RESULT after', f'{time.monotonic()-started:.0f}s')
        sys.exit(1)
    report = json.loads(urllib.parse.unquote(match.group(1)))
    print(f"{'location':35s} {'avg ms':>8s} {'p95 ms':>8s} {'max ms':>8s} {'fps':>6s} {'calls':>6s} {'tris':>9s} {'geoms':>6s} {'texs':>5s} {'progs':>5s}")
    for s in report['samples']:
        print(f"{s['label']:35s} {s['avg']:8.2f} {s['p95']:8.2f} {s['max']:8.2f} {s['fps']:6.1f} {s.get('calls','-'):>6} {s.get('triangles','-'):>9} {s.get('geometries','-'):>6} {s.get('textures','-'):>5} {s.get('programs','-'):>5}")

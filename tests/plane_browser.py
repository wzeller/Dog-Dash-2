"""Browser play-through for Cove Hopper takeoff, landing, controls and cockpit."""
from pathlib import Path
import subprocess,tempfile,re,time,base64
root=Path(__file__).resolve().parents[1]
test=(root/'tests/plane_checks.js').read_text()
html=(root/'PLAY-PEBBLE-COVE.html').read_text()
html=html.replace('antialias: true','antialias: true, preserveDrawingBuffer: true')
html=html.replace('requestAnimationFrame(frame);','/* manual test frames */')
html=html.replace('  frame();\n})();','  frame();\n'+test+'\n})();')
with tempfile.TemporaryDirectory(prefix='dogdash-plane-') as tmp:
    page=Path(tmp)/'game.html';page.write_text(html)
    command=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--user-data-dir='+tmp+'/profile','--window-size=1280,900','--virtual-time-budget=2000','--dump-dom',page.as_uri()]
    # Chrome's helper processes may retain pipe handles after the main process exits.
    # Files avoid waiting for those unrelated inherited pipe descriptors.
    output=Path(tmp)/'result.html';log=Path(tmp)/'chrome.log'
    with output.open('w') as out,log.open('w') as err:
        process=subprocess.Popen(command,stdout=out,stderr=err)
        try:
            deadline=time.monotonic()+60
            while process.poll() is None and time.monotonic()<deadline:
                if '</html>' in output.read_text():break
                time.sleep(.2)
        finally:
            if process.poll() is None:
                process.terminate()
                try:process.wait(timeout=5)
                except subprocess.TimeoutExpired:process.kill();process.wait()
    match=re.search(r'data-plane-test="([^"]+)"',output.read_text())
    outcome=match.group(1) if match else 'FAIL: game failed to initialize: '+log.read_text()[-1500:]
    print(outcome,flush=True)
    assert outcome=='PASS',outcome
    preview=re.search(r'data-plane-preview="data:image/png;base64,([^"]+)"',output.read_text())
    assert preview,'Rendered preview missing'
    (root/'assets/plane/plane-game.png').write_bytes(base64.b64decode(preview.group(1)))
    cockpit=re.search(r'data-plane-cockpit="data:image/png;base64,([^"]+)"',output.read_text())
    assert cockpit,'Cockpit preview missing'
    (root/'assets/plane/plane-cockpit.png').write_bytes(base64.b64decode(cockpit.group(1)))

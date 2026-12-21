"""Browser play-through for Death Trap Island, Colossus Isle, the Sky World and Level 1."""
from pathlib import Path
import subprocess,tempfile,re,time,base64
root=Path(__file__).resolve().parents[1]
test=(root/'tests/frontier_checks.js').read_text()
html=(root/'PLAY-PEBBLE-COVE.html').read_text()
html=html.replace('antialias: true','antialias: true, preserveDrawingBuffer: true')
html=html.replace('requestAnimationFrame(frame);','/* manual test frames */')
html=html.replace('  frame();\n})();','  frame();\n'+test+'\n})();')
with tempfile.TemporaryDirectory(prefix='dogdash-frontier-') as tmp:
    page=Path(tmp)/'game.html';page.write_text(html)
    command=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--user-data-dir='+tmp+'/profile','--window-size=1280,900','--virtual-time-budget=2000','--dump-dom',page.as_uri()]
    # Chrome's helper processes may retain pipe handles after the main process exits.
    # Files avoid waiting for those unrelated inherited pipe descriptors.
    output=Path(tmp)/'result.html';log=Path(tmp)/'chrome.log'
    with output.open('w') as out,log.open('w') as err:
        process=subprocess.Popen(command,stdout=out,stderr=err)
        try:
            deadline=time.monotonic()+300
            while process.poll() is None and time.monotonic()<deadline:
                if '</html>' in output.read_text():break
                time.sleep(.2)
        finally:
            if process.poll() is None:
                process.terminate()
                try:process.wait(timeout=5)
                except subprocess.TimeoutExpired:process.kill();process.wait()
    match=re.search(r'data-frontier-test="([^"]+)"',output.read_text())
    outcome=match.group(1) if match else 'FAIL: game failed to initialize: '+log.read_text()[-1500:]
    stats=re.search(r'data-frontier-stats="([^"]+)"',output.read_text())
    print(outcome,(stats.group(1).replace('&quot;','"') if stats else ''),flush=True)
    assert outcome=='PASS',outcome
    dom=output.read_text()
    preview=re.search(r'data-frontier-preview="data:image/png;base64,([^"]+)"',dom)
    assert preview,'Rendered preview missing'
    (root/'assets/mission/colossus-preview.png').write_bytes(base64.b64decode(preview.group(1)))
    import os
    shots=os.environ.get('FRONTIER_SHOTS')
    if shots:
        for name,data in re.findall(r'data-frontier-(shot-[a-z-]+)="data:image/png;base64,([^"]+)"',dom):
            (Path(shots)/(name+'.png')).write_bytes(base64.b64decode(data))

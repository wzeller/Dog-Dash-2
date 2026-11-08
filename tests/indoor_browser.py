"""Indoor visual sweep: renders each interior from the player's real camera in third and first person and saves contact sheets."""
from pathlib import Path
import subprocess,tempfile,re,time,json,sys,os,base64,urllib.parse
root=Path(__file__).resolve().parents[1]
test=(root/'tests/indoor_checks.js').read_text()
html=(root/'PLAY-PEBBLE-COVE.html').read_text()
html=html.replace('<head>','<head><script>try{localStorage.clear();}catch(e){}</script>',1)
html=html.replace('antialias: true','antialias: true, preserveDrawingBuffer: true')
html=html.replace('requestAnimationFrame(frame);','/* manual test frames */')
html=html.replace('  frame();\n})();','  frame();\n'+test+'\n})();')
out=Path(os.environ.get('INDOOR_OUT') or tempfile.mkdtemp(prefix='dogdash-indoor-'));out.mkdir(parents=True,exist_ok=True)
groups=sys.argv[1:] or ['new','ship','old','mammoth','arcade','verdant','naval','ooga','vehicles']
with tempfile.TemporaryDirectory(prefix='dogdash-indoor-run-') as tmp:
    page=Path(tmp)/'game.html';page.write_text(html)
    for group in groups:
        output=Path(tmp)/('result-'+group+'.html');log=Path(tmp)/'chrome.log'
        command=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--user-data-dir='+tmp+'/profile-'+group,'--window-size=640,400','--virtual-time-budget=3000','--dump-dom',page.as_uri()+'?group='+group]
        with output.open('w') as o,log.open('w') as err:
            process=subprocess.Popen(command,stdout=o,stderr=err)
            try:
                deadline=time.monotonic()+420
                while process.poll() is None and time.monotonic()<deadline:
                    if '</html>' in output.read_text():break
                    time.sleep(.3)
            finally:
                if process.poll() is None:
                    process.terminate()
                    try:process.wait(timeout=5)
                    except subprocess.TimeoutExpired:process.kill();process.wait()
        match=re.search(r'id="indoor-results"[^>]*>([^<]+)<',output.read_text())
        if not match:print(group,'NO RESULT');continue
        report=json.loads(urllib.parse.unquote(match.group(1)))
        for e in report['errors']:print('ERROR',e)
        for i,s in enumerate(report['sheets']):
            name=group+'-%02d-'%i+re.sub(r'[^a-z0-9]+','-',s['name'].lower()).strip('-')+'.jpg'
            (out/name).write_bytes(base64.b64decode(s['data'].split(',',1)[1]));print(out/name)

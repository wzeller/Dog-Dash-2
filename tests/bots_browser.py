"""Bot playthrough: scripted players run the real game loop with keyboard events, physics and damage."""
from pathlib import Path
import subprocess,tempfile,re,time,json,sys,urllib.parse
root=Path(__file__).resolve().parents[1]
test=(root/'tests/bots_checks.js').read_text()
import os
html=Path(os.environ.get('DD_HTML',str(root/'PLAY-PEBBLE-COVE.html'))).read_text()   # DD_HTML: test another build (e.g. a git worktree) with this harness
html=html.replace('<head>','<head><script>window.__errors=[];window.onerror=function(m,s,l,c){window.__errors.push(String(m)+" @ line "+l);document.documentElement.setAttribute("data-err",window.__errors.join(" || "));};try{localStorage.clear();}catch(e){}</script>',1)
html=html.replace('requestAnimationFrame(frame);','/* manual test frames */')
html=html.replace('  frame();\n})();','  frame();\n'+test+'\n})();')
areas=sys.argv[1:] or ['town','lava','sky','planet','ship','mammoth','arcade','verdant','godzilla','zillabomb','warships','ooga']
failures=0
with tempfile.TemporaryDirectory(prefix='dogdash-bots-') as tmp:
    page=Path(tmp)/'game.html';page.write_text(html)
    for area in areas:
        output=Path(tmp)/('result-'+area+'.html');log=Path(tmp)/'chrome.log'
        command=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--user-data-dir='+tmp+'/profile-'+area,'--window-size=1280,900','--virtual-time-budget=3000','--dump-dom',page.as_uri()+'?bot='+area]
        started=time.monotonic()
        with output.open('w') as out,log.open('w') as err:
            process=subprocess.Popen(command,stdout=out,stderr=err)
            try:
                deadline=time.monotonic()+720
                while process.poll() is None and time.monotonic()<deadline:
                    if '</html>' in output.read_text():break
                    time.sleep(.3)
            finally:
                if process.poll() is None:
                    process.terminate()
                    try:process.wait(timeout=5)
                    except subprocess.TimeoutExpired:process.kill();process.wait()
        dom=output.read_text()
        match=re.search(r'data-bots="([^"]+)"',dom);page_errors=re.search(r'data-err="([^"]+)"',dom)
        if not match:
            failures+=1;print(f'{area:10s} NO RESULT ({time.monotonic()-started:.0f}s)',page_errors.group(1)[:300] if page_errors else '');continue
        report=json.loads(urllib.parse.unquote(match.group(1)))
        for line in report['errors']:failures+=1;print('   ERROR',line)
        for r in report['results']:
            failures+=0 if r['ok'] else 1
            print(f"{'OK  ' if r['ok'] else 'FAIL'} {r['name']}: {r['seconds']} s of play, {r['heartsLost']} hearts lost, {r['knockOuts']} knock-outs")
            for note in r['notes']:print('      ',note)
        if page_errors:failures+=1;print('   PAGE ERROR',page_errors.group(1)[:400])
print('BOTS','PASS' if not failures else f'{failures} problem(s)')
sys.exit(1 if failures else 0)

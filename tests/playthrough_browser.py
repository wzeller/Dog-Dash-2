"""Playability audit: reachability on foot from every arrival point, plus a real frame-loop soak of vehicles, realms and the map."""
from pathlib import Path
import subprocess,tempfile,re,time,json,sys,urllib.parse
root=Path(__file__).resolve().parents[1]
test=(root/'tests/playthrough_checks.js').read_text()
html=(root/'PLAY-PEBBLE-COVE.html').read_text()
html=html.replace('<head>','<head><script>window.__errors=[];window.onerror=function(m,s,l,c){window.__errors.push(String(m)+" @ line "+l);document.documentElement.setAttribute("data-err",window.__errors.join(" || "));};try{localStorage.clear();}catch(e){}</script>',1)
html=html.replace('requestAnimationFrame(frame);','/* manual test frames */')
html=html.replace('  frame();\n})();','  frame();\n'+test+'\n})();')
areas=[a for a in sys.argv[1:] if not a.startswith('--')] or ['soak','base','village','storm','moonmist','fortress','tower','castle','homeland','derby','deathtrap','harbor','city','ship','mesa','sky','boardwalk','planet','mammoth','bridges','arcade','verdant','naval','pool','powers','alliance','armory','boss','killer','dungeon','jungle','city','watchtower','airport','library']
failures=0
with tempfile.TemporaryDirectory(prefix='dogdash-playthrough-') as tmp:
    page=Path(tmp)/'game.html';page.write_text(html)
    for area in areas:
        output=Path(tmp)/('result-'+area+'.html');log=Path(tmp)/'chrome.log'
        command=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--user-data-dir='+tmp+'/profile-'+area,'--window-size=1280,900','--virtual-time-budget=3000','--dump-dom',page.as_uri()+'?area='+area]
        started=time.monotonic()
        with output.open('w') as out,log.open('w') as err:
            process=subprocess.Popen(command,stdout=out,stderr=err)
            try:
                deadline=time.monotonic()+900
                last=0
                while process.poll() is None and time.monotonic()<deadline:
                    size=output.stat().st_size
                    if size>last:
                        last=size
                        if '</html>' in output.read_text()[-2000:]:break
                    time.sleep(.3)
            finally:
                if process.poll() is None:
                    process.terminate()
                    try:process.wait(timeout=5)
                    except subprocess.TimeoutExpired:process.kill();process.wait()
        t_exit=time.monotonic()-started
        dom=output.read_text()
        match=re.search(r'data-playthrough="([^"]+)"',dom)
        page_errors=re.search(r'data-err="([^"]+)"',dom)
        if '--timing' in sys.argv:print(f'   timing: chrome {t_exit:.0f}s, parse {time.monotonic()-started-t_exit:.0f}s',file=sys.stderr)
        if not match:
            failures+=1;print(f'{area:10s} NO RESULT ({time.monotonic()-started:.0f}s)',page_errors.group(1)[:300] if page_errors else '');continue
        report=json.loads(urllib.parse.unquote(match.group(1)))
        problems=report['unreachable']+report['errors']+([page_errors.group(1)] if page_errors else [])
        failures+=len(problems)
        print(f"{area:10s} {'OK  ' if not problems else 'FAIL'} cells={report['cells']} ({time.monotonic()-started:.0f}s)")
        for line in report['unreachable']:print('   UNREACHABLE',line)
        for line in report['errors']:print('   ERROR',line)
        for line in report['swimOnly']:print('   swim-only',line)
        for line in report['notes']:print('   note',line)
        if page_errors:print('   PAGE ERROR',page_errors.group(1)[:400])
print('PLAYTHROUGH','PASS' if not failures else f'{failures} problem(s)')
sys.exit(1 if failures else 0)

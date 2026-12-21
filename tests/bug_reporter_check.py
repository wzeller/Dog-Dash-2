"""Dev-mode bug reporter: served from localhost by dev_server.py, the 🐞 box opens with a screenshot, posts the report and the
server files it under bugs/inbox/. Also checks the info boxes start hidden and that setInfoBoxes shows them."""
from pathlib import Path
import subprocess,tempfile,re,time,os,shutil,sys
root=Path(__file__).resolve().parents[1]
html=(root/'PLAY-PEBBLE-COVE.html').read_text()
test='''
setTimeout(function(){try{
  if(!document.body.classList.contains('info-hidden'))throw new Error('info boxes should start hidden');
  setInfoBoxes(true);if(document.body.classList.contains('info-hidden')||!document.getElementById('info-chip').hidden)throw new Error('setInfoBoxes(true) should show them');setInfoBoxes(false);
  var btn=document.getElementById('bug-button');if(!btn)throw new Error('no bug button on localhost');for(var i=0;i<3;i++)frame();btn.click();frame();
  setTimeout(function(){try{var d=document.getElementById('bug-dialog');if(!d.open)throw new Error('dialog did not open ('+(window.DOGDASH_BUG_ERR||'no error')+', img '+d.querySelector('img').src.length+')');var src=d.querySelector('img').src;if(src.indexOf('data:image/jpeg')!==0||src.length<4000)throw new Error('no screenshot captured ('+src.length+')');
    d.querySelector('textarea').value='Harness test bug: fell through the deck';d.querySelector('[data-act="send"]').click();
    setTimeout(function(){document.body.setAttribute('data-bug-test',d.open?'FAIL: dialog still open after send ('+d.querySelector('.row span').textContent+')':'PASS');},2500);
  }catch(e){document.body.setAttribute('data-bug-test','FAIL: '+e.message);}},600);
}catch(e){document.body.setAttribute('data-bug-test','FAIL: '+e.message);}},300);
'''
PORT=8765
def shot_has_colour(path):
    # a blank capture is solid black; decode to a tiny BMP with sips (macOS) and look for any bright pixel bytes past the header
    import tempfile as tf
    with tf.TemporaryDirectory() as d:
        bmp=Path(d)/'s.bmp';subprocess.run(['sips','-s','format','bmp','-z','8','8',str(path),'--out',str(bmp)],capture_output=True)
        data=bmp.read_bytes() if bmp.exists() else b''
    return max(data[54:] or b'\0')>40
with tempfile.TemporaryDirectory(prefix='dogdash-bugs-') as tmp:
    tmp=Path(tmp);(tmp/'game.html').write_text(html.replace('requestAnimationFrame(frame);','/* manual test frames */').replace('  frame();\n})();','  frame();\n'+test+'\n})();'))
    env=dict(os.environ,DOGDASH_ROOT=str(tmp))
    server=subprocess.Popen([sys.executable,str(root/'dev_server.py'),str(PORT)],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        time.sleep(1)
        command=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--user-data-dir='+str(tmp/'profile'),'--window-size=1280,900','--virtual-time-budget=12000','--dump-dom','http://127.0.0.1:%d/game.html'%PORT]
        out=subprocess.run(command,capture_output=True,text=True,timeout=180).stdout
        m=re.search(r'data-bug-test="([^"]+)"',out);outcome=m.group(1) if m else 'FAIL: no verdict'
        reports=list((tmp/'bugs'/'inbox').glob('*/report.md')) if (tmp/'bugs'/'inbox').exists() else []
        if outcome=='PASS':
            if not reports:outcome='FAIL: server filed no report'
            else:
                r=reports[0];shot=r.parent/'screenshot.jpg';txt=r.read_text()
                if 'fell through the deck' not in txt or '- pos:' not in txt:outcome='FAIL: report.md incomplete:\n'+txt
                elif not shot.exists() or shot.stat().st_size<3000:outcome='FAIL: screenshot missing or tiny'
                elif not shot_has_colour(shot):outcome='FAIL: screenshot is blank'
                elif os.environ.get('BUG_SHOT_OUT'):shutil.copy(shot,os.environ['BUG_SHOT_OUT'])
        print(outcome,'' if not reports else reports[0].parent.name,flush=True)
        assert outcome=='PASS',outcome
    finally:
        server.terminate();server.wait(timeout=5)

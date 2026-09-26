"""Check the finished trailer in Chrome: decode, seeking, playback and site links."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import subprocess,threading,tempfile,time,json
ROOT=Path(__file__).resolve().parents[1]
result=[]
script=r'''<script>
(async()=>{try{
const v=document.querySelector('video');v.muted=true;
function once(event){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Timeout: '+event)),18000);v.addEventListener(event,()=>{clearTimeout(timer);resolve();},{once:true});});}
if(v.readyState<1)await once('loadedmetadata');
if(Math.abs(v.duration-120)>.15||v.videoWidth!==1920||v.videoHeight!==1080)throw Error('Wrong video dimensions/duration');
const c=document.createElement('canvas');c.width=320;c.height=180;const ctx=c.getContext('2d');
for(const t of [1,18,44,79,104,118]){const done=once('seeked');v.currentTime=t;await done;ctx.drawImage(v,0,0,320,180);const p=ctx.getImageData(0,0,320,180).data;let brightness=0;for(let i=0;i<p.length;i+=4)brightness+=p[i]+p[i+1]+p[i+2];if(brightness<300000)throw Error('Black decoded frame at '+t);}
const button=document.querySelector('[data-time="35"]');button.click();await new Promise(r=>setTimeout(r,1600));if(v.currentTime<35.2||v.paused)throw Error('Chapter button/playback failed');v.pause();
const audio=document.querySelector('audio');audio.preload='metadata';audio.load();await new Promise((resolve,reject)=>{audio.addEventListener('loadedmetadata',resolve,{once:true});audio.addEventListener('error',()=>reject(Error('Standalone audio failed')),{once:true});});if(Math.abs(audio.duration-120)>.2)throw Error('Score duration wrong');
await fetch('/result',{method:'POST',body:JSON.stringify({ok:true,duration:v.duration,width:v.videoWidth,height:v.videoHeight,scoreDuration:audio.duration,bytes:performance.getEntriesByType('resource').length})});
}catch(e){await fetch('/result',{method:'POST',body:JSON.stringify({ok:false,error:String(e)})});}})();
</script>'''
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*a):pass
 def do_POST(self):
  data=self.rfile.read(int(self.headers['Content-Length']));result.append(json.loads(data));self.send_response(200);self.end_headers()
 def do_GET(self):
  if self.path=='/share/index.html':
   data=(ROOT/'share/index.html').read_text().replace('</body>',script+'</body>').encode();self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(data)
  elif self.path.endswith(('.mp4','.m4a')) and self.headers.get('Range'):
   path=Path(self.translate_path(self.path));size=path.stat().st_size;a,b=self.headers['Range'].split('=')[1].split('-');start=int(a or 0);end=min(int(b) if b else size-1,size-1);self.send_response(206);self.send_header('Content-Type','video/mp4' if self.path.endswith('.mp4') else 'audio/mp4');self.send_header('Accept-Ranges','bytes');self.send_header('Content-Range',f'bytes {start}-{end}/{size}');self.send_header('Content-Length',str(end-start+1));self.end_headers()
   try:
    with path.open('rb') as f:
     f.seek(start);left=end-start+1
     while left:
      chunk=f.read(min(left,65536));self.wfile.write(chunk);left-=len(chunk)
   except (BrokenPipeError,ConnectionResetError):pass
  else:
   try:super().do_GET()
   except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory(prefix='dogdash-trailer-check-') as tmp:
 with open(Path(tmp)/'chrome.log','w') as log:
  proc=subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--user-data-dir='+tmp+'/profile','http://127.0.0.1:'+str(server.server_port)+'/share/index.html'],stdout=log,stderr=log)
  try:
   deadline=time.monotonic()+90
   while not result and time.monotonic()<deadline:time.sleep(.25)
   assert result,'Browser did not report a result'
   print(json.dumps(result[0]),flush=True);assert result[0]['ok'],result[0]
  finally:
   proc.terminate()
   try:proc.wait(timeout=5)
   except subprocess.TimeoutExpired:proc.kill();proc.wait()
server.shutdown()

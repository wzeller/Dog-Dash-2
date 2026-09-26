"""Deterministic game-footage capture. Frames stay in a temporary capture directory."""
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
import argparse,subprocess,time,json,threading
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--draft',action='store_true');p.add_argument('--frames',type=int,default=2880);p.add_argument('--start',type=int,default=0);p.add_argument('--output',default='/private/tmp/pebble-trailer');args=p.parse_args()
out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
html=(ROOT/'PLAY-PEBBLE-COVE.html').read_text().replace('antialias: true','antialias: true, preserveDrawingBuffer: true')
html=html.replace('  frame();\n})();','\n'+(ROOT/'trailer/director.js').read_text()+'\n})();')
html=html.replace('if(loadProgress())','if(false&&loadProgress())')
html=html.replace('requestAnimationFrame(frame);','/* trailer owns the clock */')
html=html.replace('</head>','<style>body>*{display:none!important}body #c{display:block!important}body{margin:0;overflow:hidden;background:#071b23}</style></head>')
html=html.replace('TRAILER_CONFIG',json.dumps({'draft':args.draft,'frames':args.frames,'start':args.start}))
state={'done':False,'error':None,'count':0}
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/game'):
   data=html.encode();self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(data)
  else:self.send_response(404);self.end_headers()
 def do_POST(self):
  data=self.rfile.read(int(self.headers.get('Content-Length',0)))
  if self.path.startswith('/frame/'):
   n=int(self.path.rsplit('/',1)[1]);(out/f'{n:05d}.jpg').write_bytes(data);state['count']+=1
   if state['count']%48==0:print('CAPTURE',n,flush=True)
  elif self.path=='/audio':(ROOT/'share/pebble-cove-score.wav').write_bytes(data)
  elif self.path=='/done':state['done']=True
  elif self.path=='/error':state['error']=data.decode();print(state['error'],flush=True)
  self.send_response(200);self.end_headers();self.wfile.write(b'ok')
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
cmd=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--enable-unsafe-swiftshader','--user-data-dir='+str(out/'profile'),'--window-size=1920,1080','http://127.0.0.1:'+str(server.server_port)+'/game']
log=(out/'chrome.log').open('w');proc=subprocess.Popen(cmd,stdout=log,stderr=log)
try:
 last=time.monotonic();count=0
 while not state['done'] and not state['error']:
  time.sleep(.5)
  if state['count']!=count:count=state['count'];last=time.monotonic()
  if time.monotonic()-last>180:raise RuntimeError('Capture stalled: '+(out/'chrome.log').read_text()[-2500:])
 if state['error']:raise RuntimeError(state['error'])
 print('DONE',state['count'],'frames',flush=True)
finally:
 proc.terminate()
 try:proc.wait(timeout=10)
 except subprocess.TimeoutExpired:proc.kill()
 server.shutdown();log.close()

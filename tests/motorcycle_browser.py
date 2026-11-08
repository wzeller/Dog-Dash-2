"""Headless Chrome tests using the real bundled game, isolated from player saves."""
from pathlib import Path
import subprocess, tempfile, re, time, base64

root=Path(__file__).resolve().parents[1]
test=r'''
try {
  function check(ok,message){if(!ok)throw new Error(message);}
  expeditions.campaign.setFree(true);var v=V.motorcycle,g=v.obj.group;
  check(v.obj.blenderModel&&v.obj.parts.rear_shock,'Blender motorcycle rig missing');
  check(g.visible&&!wild.state().complete,'Fresh game must offer bike without completing rescue');
  pressed.Digit4=true;frame();check(P.vehicle===v,'Fresh game shortcut is gated');
  exitVehicle();
  wild.restore({complete:false,active:false,stage:'ready',ferryX:257,dogs:Array.from({length:6},function(){return {tamed:false,boarded:false};})});
  check(g.visible&&!wild.state().complete,'Incomplete legacy save hides bike');
  wild.restore({complete:true,active:false,stage:'done',ferryX:175,dogs:Array.from({length:6},function(){return {tamed:true,boarded:true};})});
  check(g.visible,'Completed save hides bike');
  wild.restore({complete:false,active:true,stage:'depart',ferryX:180.1,dogs:Array.from({length:6},function(){return {tamed:true,boarded:true};})});
  for(var voyageStep=0;voyageStep<4000&&!wild.state().complete;voyageStep++)wild.update(.1);check(wild.state().complete&&!wild.isActive()&&wild.state().stage==='done','Rescue completion still requires collecting bike');
  function reset(x,z){g.position.set(x,drivingH(x,z)+.03,z);g.rotation.set(0,0,0);v.theta=0;v.v=0;v.airborne=undefined;v.jumpHeld=false;v.groundVelocity=0;keys={};teleportTo(v);updateMotorcycle(v,.016);}
  reset(4,4);var base=g.position.y,peak=base;
  keys={Space:true};updateMotorcycle(v,1/60);check(v.airborne,'Jump did not launch');
  exitVehicle();check(P.vehicle===v,'Can exit motorcycle in midair');
  var extension=v.obj.parts.front_carrier.position.y;
  for(var i=0;i<150;i++){updateMotorcycle(v,1/60);peak=Math.max(peak,g.position.y);}
  check(peak-base>1.2&&peak-base<2,'Jump height outside expected range');
  check(!v.airborne&&v.landings===1,'Held jump repeats or never lands');
  check(Math.abs(v.springOffset)<.01,'Suspension does not settle');
  check(extension<v.obj.parts.front_carrier.userData.rest.y-.1,'Fork does not extend in flight');
  keys={};updateMotorcycle(v,.05);keys={Space:true};updateMotorcycle(v,.05);
  var compressed=false;for(var i=0;i<40;i++){updateMotorcycle(v,.05);if(v.springOffset<-.04)compressed=true;}
  check(v.landings===2&&compressed,'Low frame rate landing has no suspension compression');
  keys={};updateMotorcycle(v,.016);exitVehicle();check(P.mode==='foot','Cannot dismount after landing');
  reset(4,4);keys={KeyW:true,KeyA:true};for(var i=0;i<12;i++)updateMotorcycle(v,.05);
  check(Math.abs(v.obj.wheels[0].rotation.z)>1&&Math.abs(v.obj.handlebars.rotation.y)>.1,'Wheels or steering do not animate');
  var before=Math.abs(v.v);keys={ShiftLeft:true};for(var i=0;i<20;i++)updateMotorcycle(v,.05);check(Math.abs(v.v)<before*.1,'Shift braking failed');
  reset(314,-200);v.theta=Math.PI;keys={KeyW:true};
  for(var i=0;i<260&&g.position.x>176;i++)updateMotorcycle(v,.05);
  check(g.position.x<176,'Return bridge crossing failed: '+g.position.x);
  reset(176,-200);keys={KeyW:true};for(var i=0;i<260&&g.position.x<314;i++)updateMotorcycle(v,.05);
  check(g.position.x>314,'Outbound bridge crossing failed');
  // Controlled ledge verifies natural takeoff independently of the jump button.
  var realSurface=drivingH;drivingH=function(x,z){return x<0?12:6;};reset(-.2,80);v.v=12;keys={KeyW:true};updateMotorcycle(v,.05);
  check(v.airborne,'Riding off a ledge does not launch');for(var i=0;i<80;i++)updateMotorcycle(v,.016);
  check(!v.airborne&&v.landings===1,'Ledge landing failed');drivingH=realSurface;
  reset(295,-250);v.safe={x:295,z:-250};g.position.set(245,0,-250);v.airborne=true;v.vy=-3;keys={};updateMotorcycle(v,.05);
  check(g.position.x===295&&!v.airborne,'Water recovery failed');
  check(document.getElementById('t-a').textContent==='Jump'&&document.getElementById('t-b').textContent==='Brake','Touch labels missing');
  // Final screenshot shows the production model and seated ranger in game.
  reset(4,4);keys={};setView(false,true);v.obj.pilot.visible=true;
  camera.position.set(8,terrainH(4,4)+3.5,9);camera.lookAt(4,terrainH(4,4)+1,4);
  document.getElementById('focus').style.display='none';document.getElementById('message').style.display='none';
  renderer.render(scene,camera);
  document.body.setAttribute('data-motorcycle-preview',renderer.domElement.toDataURL('image/png'));
  document.body.setAttribute('data-motorcycle-test','PASS');
}catch(e){document.body.setAttribute('data-motorcycle-test','FAIL: '+e.message);}
'''
html=(root/'PLAY-PEBBLE-COVE.html').read_text()
html=html.replace('antialias: true','antialias: true, preserveDrawingBuffer: true')
html=html.replace('requestAnimationFrame(frame);','/* manual test frames */')
html=html.replace('  frame();\n})();','  frame();\n'+test+'\n})();')
with tempfile.TemporaryDirectory(prefix='dogdash-moto-') as tmp:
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
    match=re.search(r'data-motorcycle-test="([^"]+)"',output.read_text())
    outcome=match.group(1) if match else 'FAIL: game failed to initialize: '+log.read_text()[-1500:]
    print(outcome,flush=True)
    assert outcome=='PASS',outcome
    preview=re.search(r'data-motorcycle-preview="data:image/png;base64,([^"]+)"',output.read_text())
    assert preview,'Rendered preview missing'
    (root/'assets/motorcycle/motorcycle-game.png').write_bytes(base64.b64decode(preview.group(1)))

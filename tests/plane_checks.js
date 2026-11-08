try{
  function check(ok,m){if(!ok)throw new Error(m);}
expeditions.campaign.setFree(true);
  function tick(n){for(var i=0;i<n;i++){now+=.025;updatePlane(V.plane,.025);}}
  expeditions.select('free');teleportTo(V.plane);resetPlane();var v=V.plane,p=plane.group.position;
  check(plane.blenderModel&&plane.parts.elevator&&plane.parts.gear_left,'Blender plane missing');
  check(Math.abs(p.y-PAD_Y-.04)<.001,'Plane floats above runway');
  keys={Space:true,KeyS:true};var i=0;while(v.grounded&&i++<250)tick(1);
  check(!v.grounded&&p.z>-145,'Cannot take off before runway ends');
  keys={Space:true};tick(100);check(p.y>PAD_Y+6,'Plane not climbing');
  var held=v.throttle;keys={};tick(10);check(v.throttle===held,'Throttle not retained');
  var yaw=v.theta;keys={KeyD:true};tick(35);check(Math.abs(v.theta-yaw)>.12&&Math.abs(plane.parts.aileron_left.rotation.z)>.1,'Bank/aileron not working');
  exitVehicle();check(P.mode==='plane','Can exit while airborne');
  adventure.stage='done';updateCoast(.025);check(pebble.group.position.distanceTo(plane.group.localToWorld(plane.companionSeat.clone()))<.01,'Pebble not seated');
  keys={ShiftLeft:true};tick(30);check(v.throttle<held-.4,'Cannot lower power');
  // Establish a controlled approach, then let normal simulation touch down and brake.
  p.set(0,PAD_Y+1.3,-35);v.theta=Math.PI/2;v.v=22;v.pitch=-.13;v.roll=0;v.throttle=.2;v.pitchRate=0;keys={};
  i=0;while(!v.grounded&&i++<120)tick(1);
  check(v.grounded&&p.z<-40&&p.z>-120,'Controlled landing failed');
  keys={ShiftLeft:true};tick(25);check(plane.parts.gear_left.position.y!==.52,'Landing gear not animated');tick(150);check(v.v===0,'Brakes do not stop plane');
  exitVehicle();check(P.mode==='foot','Cannot dismount after landing');
  teleportTo(v);v.grounded=false;v.v=3;v.throttle=0;v.pitch=.05;v.pitchRate=0;p.set(0,40,-35);keys={};var y=p.y;tick(40);check(p.y<y-2&&v.pitch<0,'Low-speed stall does not descend');
  // Water landing and manual reset both recover the same original vehicle.
  p.set(450,-1,0);v.pitch=-.2;v.roll=0;v.v=25;tick(1);check(v.grounded&&p.z===20&&p.x===0,'Water recovery failed');
  check(v.throttle===0&&v.heave===0,'Reset retains unsafe throttle or heave');
  keys={};pressed.KeyR=true;frame();check(v.grounded&&Math.abs(p.z-20)<.01,'R key reset failed');
  setView(true,true);P.x=p.x;P.y=p.y;P.z=p.z;updateCamera(.025);check(!plane.pilot.visible&&Number.isFinite(camera.position.y),'Cockpit camera failed');
  renderer.render(scene,camera);document.body.setAttribute('data-plane-cockpit',renderer.domElement.toDataURL('image/png'));
  setView(false,true);plane.group.rotation.set(0,0,0);updateCoast(.025);camera.position.set(p.x+9,p.y+5.5,p.z+11);camera.lookAt(p.x,p.y+1.3,p.z);sky.position.copy(camera.position);renderer.render(scene,camera);
  document.body.setAttribute('data-plane-preview',renderer.domElement.toDataURL('image/png'));
  document.body.setAttribute('data-plane-test','PASS');
}catch(e){document.body.setAttribute('data-plane-test','FAIL: '+e.message);}

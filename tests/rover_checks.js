try{
  function check(ok,m){if(!ok)throw new Error(m);}
expeditions.campaign.setFree(true);
  function tick(n){for(var i=0;i<n;i++){now+=.025;updateRover(V.rover,.025);}}
  expeditions.select('free');pressed.Digit5=true;frame();var v=V.rover,g=rover.group;
  check(P.mode==='rover'&&rover.blenderModel&&rover.wheels.length===6,'Rover unavailable through key 5');
  check(!roverBlocked(g.position.x,g.position.z,v.theta,g.position.y),'Spawn obstructed');
  var start=g.position.clone();keys={KeyW:true};tick(110);check(g.position.distanceTo(start)>15,'Cannot drive rover');
  check(rover.wheels.every(function(w){return Math.abs(w.spin.rotation.z)>5;}),'Not all six wheels turn');
  keys={KeyW:true,KeyD:true};var theta=v.theta;tick(20);check(Math.abs(v.theta-theta)>.1&&rover.wheels[0].steer.rotation.y<0&&rover.wheels[4].steer.rotation.y>0,'End axles do not steer');
  keys={ShiftLeft:true};tick(80);check(v.v===0,'Brake does not stop');
  keys={Space:true};tick(60);check(v.craneOpen&&v.craneBlend>.9&&Math.abs(rover.parts.crane_turn.rotation.y)>.4,'Crane does not deploy');
  tick(20);check(v.craneOpen,'Held Space toggles crane repeatedly');
  keys={KeyW:true};tick(100);check(!v.craneOpen&&v.craneBlend<.02&&v.v>2,'Crane does not stow before driving');
  resetRover();keys={KeyS:true};var z=g.position.z;tick(50);check(g.position.z>z+2,'Reverse failed');
  resetRover();keys={};adventure.stage='done';updateCoast(.025);check(pebble.group.position.distanceTo(g.localToWorld(rover.companionSeat.clone()))<.01,'Pebble not seated');
  exitVehicle();check(P.mode==='foot'&&terrainH(P.x,P.z)>0,'Cannot exit rover safely');
  teleportTo(v);
  // A full-size footprint must stop before a solid wall and refuse the water.
  g.position.set(8,PAD_Y,-18);v.theta=0;v.v=0;keys={KeyW:true};tick(160);check(g.position.x<13,'Rover clips into command post');
  check(roverBlocked(450,0,0,0),'Water footprint accepted');
  // Regression: an overlap must allow reversing out, while still blocking forward motion.
  var wall={x1:4,x2:4.3,z1:-73,z2:-67,y1:5,y2:12};COLLIDERS.push(wall);
  g.position.set(0,PAD_Y,-70);v.theta=0;v.v=0;v.heave=0;keys={KeyW:true};tick(35);check(g.position.x<.01,'Can drive deeper into an existing overlap');
  keys={KeyS:true};tick(70);check(g.position.x<-2,'Cannot reverse away from an overlapping obstacle');COLLIDERS.pop();
  resetRover();keys={KeyA:true};theta=v.theta;tick(55);check(v.theta>theta+.3,'Cannot steer out of a tight spot while stopped');
  // Controlled terrain fixtures isolate slope and shore recovery from scenery.
  var originalDrivingH=drivingH;
  try{
    drivingH=function(x,z){return 12+1.8*x;};g.position.set(0,12,-70);v.theta=0;v.v=0;keys={KeyS:true};tick(55);check(g.position.x<-1,'Steep downhill escape blocked');
    drivingH=function(x,z){return x<0?6:-1;};g.position.set(-2,6,-70);v.theta=0;v.v=0;keys={KeyS:true};tick(65);check(g.position.x<-5,'Cannot reverse out when a wheel overlaps the shore');
  }finally{drivingH=originalDrivingH;}
  // Locate uneven dry ground to verify independent carrier response rather than a rigid tilt.
  var spot=null;
  for(var x=45;x<=125&&!spot;x+=8)for(var z=65;z<=115&&!spot;z+=8){var y=drivingH(x,z);if(y>1&&!roverBlocked(x,z,0,y)){g.position.set(x,y,z);v.theta=0;v.v=0;keys={};tick(35);var travel=rover.wheels.map(function(w){return w.carrier.position.y-w.rest.y;});if(Math.max.apply(null,travel)-Math.min.apply(null,travel)>.12)spot={x:x,z:z};}}
  check(spot,'Suspension does not adapt to uneven ground');
  check(Number.isFinite(g.position.y)&&rover.wheels.every(function(w){return Math.abs(w.carrier.position.y-w.rest.y)<=.56;}),'Unstable suspension');
  pressed.KeyR=true;frame();check(g.position.x===-8&&g.position.z===-4&&v.v===0,'R reset failed');
  setView(true,true);P.x=g.position.x;P.y=g.position.y;P.z=g.position.z;updateCamera(.025);check(!rover.pilot.visible,'Pilot blocks cockpit');renderer.render(scene,camera);
  document.body.setAttribute('data-rover-cockpit',renderer.domElement.toDataURL('image/png'));
  setView(false,true);g.rotation.set(0,0,0);updateCoast(.025);camera.position.copy(g.position).add(new THREE.Vector3(12,8,13));camera.lookAt(g.position.clone().add(new THREE.Vector3(0,2,0)));sky.position.copy(camera.position);renderer.render(scene,camera);
  document.body.setAttribute('data-rover-preview',renderer.domElement.toDataURL('image/png'));document.body.setAttribute('data-rover-test','PASS');
}catch(e){document.body.setAttribute('data-rover-test','FAIL: '+e.message);}

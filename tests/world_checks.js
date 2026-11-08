try {
  function check(ok,m){if(!ok)throw new Error(m);}
expeditions.campaign.setFree(true);
  function tick(n){for(var i=0;i<n;i++){now+=.05;expeditions.update(.05);updateHealth();}}
  function foot(x,z){if(P.vehicle)P.vehicle.obj.pilot.visible=false;P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=terrainH(x,z);}
  var phase=Number(new URLSearchParams(location.search).get('phase')||0),zi=expeditions.zombie;
  if(phase===0){
    check(boat.parts.outboard&&boat.parts.propeller&&boat.parts.helm,'Blender boat parts missing');
    check(boat.group.position.x===homeDock.berth.x&&boat.group.position.z===homeDock.berth.z,'Boat not at house dock');
    check(terrainH(HOME.x,HOME.z)>3&&boatDepth(homeDock.berth.x,homeDock.berth.z,-Math.PI/2)<-.55,'House or berth terrain wrong');
    check(platformY(HOME.x,HOME.z+46,2)===1.6,'Pier not walkable');
    check(scene.getObjectByName('Dock overhanging canopy'),'Dock canopy missing');
    teleportTo(V.boat);P.x=boat.group.position.x;P.z=boat.group.position.z;exitVehicle();
    check(P.mode==='foot'&&P.y>1&&Math.abs(P.x-HOME.x)<=3.1,'Boat exit misses covered pier');
    P.x=HOME.x;P.z=HOME.z+46;P.y=1.6;cam.yaw=Math.PI/2;keys={KeyW:true};
    for(var step=0;step<115;step++){now+=.05;updateFoot(.05);}
    check(P.z<HOME.z+16&&P.y>3&&!P.swim,'Cannot walk up dock ramp to house: '+JSON.stringify({x:P.x,y:P.y,z:P.z,swim:P.swim}));keys={};
    teleportTo(V.boat);adventure.stage='done';P.x=boat.group.position.x;P.z=boat.group.position.z;updateCoast(.05);
    check(pebble.group.position.distanceTo(boat.group.localToWorld(boat.companionSeat.clone()))<.01,'Pebble not seated in boat');
    keys={KeyW:true};var startZ=boat.group.position.z;
    for(var i=0;i<70;i++){now+=.05;updateBoat(V.boat,.05);}
    check(boat.group.position.z>startZ+20,'Boat cannot leave covered berth');
    check(boat.foam.some(function(f){return f.mesh.visible;}),'No wake or spray');
    check(Math.abs(boat.parts.propeller.rotation.x)>1,'Propeller not spinning');
    keys={KeyW:true,ShiftLeft:true,KeyA:true};for(var i=0;i<20;i++){now+=.05;updateBoat(V.boat,.05);}
    check(V.boat.v<=4.01&&Math.abs(boat.parts.outboard.rotation.y)>.1,'Docking speed or outboard steering failed');
    keys={};var oldY=boat.group.position.y;for(var i=0;i<20;i++){now+=.05;updateBoat(V.boat,.05,true);}
    check(Number.isFinite(boat.group.position.y)&&Math.abs(boat.group.position.y-oldY)<1,'Unstable buoyancy');
    // Return under the canopy and approach shore until the hull stops safely.
    boat.group.position.set(homeDock.berth.x,.12,HOME.z+70);V.boat.theta=Math.PI/2;V.boat.v=0;keys={KeyW:true};
    for(var i=0;i<160;i++){now+=.05;updateBoat(V.boat,.05);}
    check(boatDepth(boat.group.position.x,boat.group.position.z,V.boat.theta)<-.5,'Boat drove onto land');
    check(boat.group.position.z<HOME.z+55,'Boat cannot return under canopy');keys={};
    expeditions.select('zombie');check(!document.getElementById('t-fire').hidden,'Touch fire missing');
    check(terrainH(250,280)>2&&terrainH(335,280)<0,'Moonmist terrain wrong');
    foot(239,267);check(expeditions.interact()&&!zi.dogs[0].freed,'Kennel opened before guards defeated');
    var z=zi.zombies[0];foot(z.group.position.x+.8,z.group.position.z);tick(1);check(health.value===4,'Zombie contact causes no damage');tick(5);check(health.value===4,'Mercy window failed');
    expeditions.select('free');var zp=z.group.position.clone();tick(40);check(zp.distanceTo(z.group.position)===0,'Paused zombies keep attacking');
    expeditions.select('zombie');
    // Real F handler followed by the projectile simulation.
    foot(z.group.position.x+7,z.group.position.z);cam.yaw=cam.userYaw=Math.PI;
    pressed.KeyF=true;frame();tick(14);check(z.hp===1,'Water projectile did not hit');
    expeditions.shoot();tick(14);check(z.hp===0,'Second hit did not defeat zombie');
    saveProgress();location.replace(location.pathname+'?phase=1');
  }else if(phase===1){
    check(expeditions.isZombie()&&zi.zombies[0].hp===0,'Partial combat progress lost on reload');
    for(var z of zi.zombies){var tries=0;while(z.hp>0&&tries++<6){foot(z.group.position.x+7,z.group.position.z);cam.yaw=cam.userYaw=Math.PI;tick(8);expeditions.shoot();tick(14);}check(z.hp===0,'Could not defeat zombie');}
    zi.dogs.forEach(function(d){foot(d.home.x,d.home.z);check(expeditions.interact()&&d.freed,'Dog not freed');});
    foot(207,280);tick(500);check(zi.save().dogs.every(function(d){return d.safe;})&&zi.save().complete,'Dogs failed to reach safety or complete mission');
    saveProgress();location.replace(location.pathname+'?phase=2');
  }else{
    check(zi.save().complete&&zi.save().dogs.every(function(d){return d.safe;}),'Completed rescue lost on reload');
    check(V.motorcycle.obj.group.visible,'Motorcycle unexpectedly gated');
    expeditions.select('free');check(document.getElementById('t-fire').hidden,'Fire button remains outside island');
    boat.group.position.set(homeDock.berth.x,.12,homeDock.berth.z);V.boat.theta=-Math.PI/2;V.boat.v=0;updateBoat(V.boat,.05,true);
    camera.position.set(HOME.x+47,29,HOME.z+79);camera.lookAt(HOME.x+1,3,HOME.z+28);
    sky.position.copy(camera.position);water.position.set(HOME.x,water.position.y,HOME.z+70);renderer.render(scene,camera);
    document.body.setAttribute('data-world-preview',renderer.domElement.toDataURL('image/png'));
    document.body.setAttribute('data-world-test','PASS');
  }
}catch(e){document.body.setAttribute('data-world-test','FAIL: '+e.message);}

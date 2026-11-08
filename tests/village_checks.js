try{
  function check(ok,m){if(!ok)throw new Error(m);}
expeditions.campaign.setFree(true);
  function foot(x,z){if(P.vehicle)P.vehicle.obj.pilot.visible=false;P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=terrainH(x,z);}
  function tick(n){for(var i=0;i<n;i++){now+=.05;expeditions.update(.05);}}
  function act(x,z){foot(x,z);updateCoastHUD();check(!promptEl.hidden&&promptEl.textContent.startsWith('E ·'),'No visible interaction at '+x+','+z);pressed.KeyE=true;frame();}
  function walk(x,z){var count=0;keys={KeyW:true};while(Math.hypot(P.x-x,P.z-z)>.4&&count++<500){cam.yaw=Math.atan2(-(z-P.z),x-P.x);now+=.05;updateFoot(.05);expeditions.update(.05);}keys={};check(count<500,'Walking route blocked at '+P.x+','+P.z);}
  var phase=Number(new URLSearchParams(location.search).get('phase')||0),v=expeditions.village;
  if(phase===0){
    // Walk into town while another destination remains selected: use the actual E handler.
    expeditions.select('coast');foot(80,151);walk(80,147.5);act(80,147.5);
    check(msgEl.textContent.includes('independent'),'Village noticeboard disabled by selected coastal mission');
    ['rescue','wild','storm','zombie'].forEach(function(id){expeditions.select(id);act(80,147.5);check(msgEl.textContent.includes('independent'),'Village blocked during '+id);});
    check(document.getElementById('t-fire').hidden&&!expeditions.zombie.blaster.visible,'Water blaster remains visible in village');
    check(!promptEl.textContent.includes('Fire')&&!expeditions.shoot(),'Can fire from the village');
    act(57,143);check(msgEl.textContent.includes('Nell:'),'Bakery door has no response');
    act(91,190);check(msgEl.textContent.includes('Finn:'),'Harbor keeper has no response');
    act(83,157);check(msgEl.textContent.includes('bread'),'Picnic tables have no instructions');
    expeditions.select('zombie');tick(1);updateCoastHUD();check(!document.getElementById('t-fire').hidden,'Moonmist fire control missing');
    teleportTo(V.boat);P.x=boat.group.position.x;P.z=boat.group.position.z;tick(1);updateCoastHUD();check(document.getElementById('t-fire').hidden&&!promptEl.textContent.includes('Fire'),'Fire prompt remains after leaving Moonmist by vehicle');
    expeditions.select('village');check(adventure.stage!=='done','Test must begin without Pebble prerequisite');
    check(P.x===80&&P.z===151,'Village travel missing');
    check(terrainH(80,175)>3&&terrainH(80,230)<0,'Village waterfront missing');
    act(80,144);check(msgEl.textContent.includes('independent'),'Noticeboard instructions missing');
    act(91,194);check(v.save().carrying===2,'Cannot collect cups first');
    act(57,148);check(v.save().carrying===2,'Second pickup overwrites basket');
    expeditions.select('storm');check(v.save().carrying===2,'Changing mission loses basket');
    expeditions.select('village');saveProgress();location.replace(location.pathname+'?phase=1');
  }else if(phase===1){
    check(v.save().carrying===2,'Carried basket lost on reload');act(80,174);check(v.save().delivered[2],'Delivery did not count');
    act(111,176);act(121,185);check(v.save().clues.every(Boolean),'Clues did not save');
    act(125,192);check(v.save().following,'Biscuit did not follow');
    var initial=v.dog.position.clone();expeditions.select('free');foot(120,183);tick(20);check(v.dog.position.distanceTo(initial)>1,'Free exploration disables village story');
    expeditions.select('storm');initial=v.dog.position.clone();tick(20);check(v.dog.position.distanceTo(initial)===0,'Biscuit follows into another mission');
    expeditions.select('village');foot(120,185);walk(106,178);walk(106,164);tick(30);check(expeditions.interact()&&v.save().reunited,'Cannot reunite Biscuit');
    check(!v.save().delivered[0]&&!v.save().delivered[1],'Dog story requires picnic completion');
    act(57,148);act(80,174);act(107,148);act(80,174);check(v.save().delivered.every(Boolean)&&v.bunting.visible&&v.meals.every(function(m){return m.visible;}),'Picnic reward missing');
    health.value=3;act(80,174);check(health.value===4,'Picnic snack does not heal');
    foot(80,228);P.y=1.6;walk(80,192);check(P.y>3&&!P.swim,'Fishing pier ramp is blocked');
    saveProgress();location.replace(location.pathname+'?phase=2');
  }else{
    check(v.save().reunited&&v.save().delivered.every(Boolean)&&v.bunting.visible,'Completed village stories lost on reload');
    expeditions.openMap();check(document.querySelector('[data-status="village"]').textContent.includes('Biscuit home'),'Map status missing');document.getElementById('harbor-map').close();
    check(V.motorcycle.obj.group.visible&&plane.blenderModel,'Village gates existing vehicles');
    var floating=0,signs=0;scene.traverse(function(o){if(o.isSprite&&o.position.x>36&&o.position.x<140&&o.position.z>125&&o.position.z<242)floating++;if(o.userData.quietSign)signs++;});check(floating===0&&signs>=7,'Floating village labels remain');
    camera.position.set(156,64,257);camera.lookAt(84,4,176);sky.position.copy(camera.position);water.position.set(80,water.position.y,230);renderer.render(scene,camera);
    document.body.setAttribute('data-village-preview',renderer.domElement.toDataURL('image/png'));document.body.setAttribute('data-village-test','PASS');
  }
}catch(e){document.body.setAttribute('data-village-test','FAIL: '+e.message);}

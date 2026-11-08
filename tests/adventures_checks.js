try{
function check(v,m){if(!v)throw Error(m);}
expeditions.campaign.setFree(true);
function foot(x,z,y){P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=y===undefined?terrainH(x,z):y;keys={};}
function walk(x,z){var tries=0;keys={KeyW:true};while(Math.hypot(P.x-x,P.z-z)>.4&&tries++<1200){cam.yaw=Math.atan2(-(z-P.z),x-P.x);updateFoot(.05);}keys={};check(tries<1200,'Castle walking route blocked '+P.x+','+P.z);}
function interact(x,z,y){foot(x,z,y);check(expeditions.interact(),'Missing interaction at '+x+','+z);}
var w=expeditions.world,fort=expeditions.fortress,phase=Number(new URLSearchParams(location.search).get('phase')||0);
if(!phase){
check(terrainH(-820,-374)>5,'Homeland landing');
check(terrainH(-1070,-950)>40,'Highland ridge');
for(var id of ['goodwill','wild']){var path=window.GNARDOG_HOMELAND.routes[id];for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/8);for(var k=0;k<=n;k++){var x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;check(terrainH(x,z)<-.3,'Ferry hits land '+id+' at '+x+','+z+' h='+terrainH(x,z));}}}
// Voyages keep progressing when another destination is selected.
rescue.restore({active:false,stage:'sailing',dogs:gnardogs.map(function(){return {tamed:true,boarded:true};})});
wild.restore({active:false,stage:'depart',dogs:wild.dogs.map(function(){return {tamed:true,boarded:true};})});
for(var i=0;i<50;i++){rescue.update(.1);wild.update(.1);}
check(rescue.save().voyage.distance>100&&wild.save().voyage.distance>100,'Inactive voyages frozen');
var state=rescue.save();rescue.restore(state);check(rescue.save().voyage.distance===state.voyage.distance,'Voyage distance restore');
for(var i=0;i<1500;i++){rescue.update(.1);wild.update(.1);}
check(rescue.state().complete&&wild.state().complete,'Ferries failed to arrive');
check(gnardogs.every(function(d){return d.homeland&&d.group.parent===scene&&d.group.position.y>0;}),'Goodwill passengers not ashore');
check(wild.dogs.every(function(d){return d.homeland&&d.group.parent===scene;}),'Wild passengers not ashore');
// Legacy completed saves migrate without replay.
var old=rescue.save();delete old.voyage;rescue.restore(old);check(rescue.ship.position.z===-290,'Legacy ferry migration');
expeditions.select('homeland');cam.yaw=Math.PI/2;keys={KeyW:true};var z=P.z;updateFoot(.1);check(P.z<z,'Expanded foot travel blocked');keys={};
interact(120,60);for(var i=0;i<150;i++)w.updatePlayer(.05);check(Math.abs(P.y-w.roof)<.01,'Elevator failed to reach roof');
cam.yaw=0;keys={KeyW:true};for(var i=0;i<25;i++)updateFoot(.05);keys={};check(P.x>125&&P.y>w.roof-1,'Cannot leave elevator onto roof');
teleportTo(V.helicopter);keys={Space:true};for(var i=0;i<100;i++)updateHelicopter(V.helicopter,.05);check(V.helicopter.obj.group.position.y>w.roof+50,'Helicopter cannot climb');exitVehicle();check(P.mode==='helicopter','Airborne helicopter exit unsafe');keys={ShiftLeft:true};for(var i=0;i<220;i++)updateHelicopter(V.helicopter,.05);check(V.helicopter.grounded,'Helicopter cannot land');P.y=V.helicopter.obj.group.position.y;exitVehicle();check(P.mode==='foot','Cannot exit helicopter');keys={};
interact(120,60,w.roof);for(var i=0;i<150;i++)w.updatePlayer(.05);check(Math.abs(P.y-w.liftBase)<.01,'Elevator return');
interact(53,182);interact(108,153);interact(95,207);[[67,193],[102,203],[119,209]].forEach(function(p){interact(p[0],p[1]);});check(w.save().jobs.beacon&&w.save().jobs.nets&&w.save().jobs.litter2,'Village jobs');
interact(69,197);for(var i=0;i<80;i++){now+=.05;w.update(.05);}check(w.defenses().hits===1&&w.defenses().shots===0,'Cannon missed practice target');
interact(-74,81);check(w.save().found['0'],'Treasure not collected');
// Cross the long bridge on foot, then enter the open west doorway.
foot(180,40,fort.bridgeY(180));cam.yaw=0;keys={KeyW:true};for(var i=0;i<1500;i++)updateFoot(.05);keys={};check(P.x>580,'Bridge not traversable: '+P.x);
foot(585,40);cam.yaw=0;keys={KeyW:true};for(var i=0;i<90;i++)updateFoot(.05);keys={};check(P.x>608&&P.y>10,'Stronghold doorway blocked: '+P.x);
interact(581,40);check(fort.save().weapon==='stun','Weapon rack');
foot(615,40);cam.yaw=Math.PI/2;var before=fort.guards[4].hp;fort.shoot();for(var i=0;i<25;i++){now+=.05;fort.update(.05);}check(fort.guards[4].hp===before,'Blaster shoots through walls');
interact(619,1);check(fort.save().weapon==='pulse','Pulse weapon rack');
fort.guards.forEach(function(g){var tries=0;while(g.hp>0&&tries++<6){health.value=5;health.downUntil=0;foot(g.group.position.x-5,g.group.position.z,10.125);cam.yaw=0;for(var i=0;i<14;i++){now+=.05;fort.update(.05);}fort.shoot();for(var i=0;i<15;i++){now+=.05;fort.update(.05);}}check(g.hp===0,'Guard not defeatable');});
interact(709,40);check(fort.save().complete,'Archive reward not available');
w.treasures.forEach(function(t){check(terrainH(t.x,t.z)>.3,'Treasure underwater '+t.name);});
// Village defenders react to hostile scouts, without targeting friendly dogs.
var scout=w.scouts[1],original=scout.dog.group.position.clone();scout.dog.group.position.set(61,4,149);w.update(.05);check(scout.sleep>0,'Villagers do not defend themselves');scout.dog.group.position.copy(original);
interact(-65,152);check(w.realm()&&P.y===22,'Golden tree entrance');for(var i=0;i<55;i++){now+=.05;w.update(.05);}check(!scene.getObjectByName('Entrance portal').visible,'Portal not shot closed');
walk(850,-1038);check(expeditions.interact(),'Pip conversation');walk(850,-1055);walk(814,-1055);walk(814,-997);walk(809,-997);check(expeditions.interact(),'Ada conversation');walk(785,-997);walk(785,-974);walk(800,-974);walk(800,-951);check(expeditions.interact(),'Cloak pickup by walking');walk(850,-951);walk(850,-942);walk(884,-942);walk(885,-957);check(expeditions.interact(),'Luma conversation');
// Check the portal gate in a pre-cloak state, then restore the earned cloak.
var earned=w.save();w.restore(Object.assign({},earned,{cloak:false}));
interact(897,-954,22);check(w.realm(),'Escaped before finding cloak');
interact(800,-951,22);check(w.save().cloak,'Cloak not found');health.value=5;health.hurtUntil=0;foot(w.ghosts[1].group.position.x,w.ghosts[1].group.position.z,22);w.update(.05);check(health.value===5,'Cloak did not protect');
saveProgress();location.replace(location.pathname+'?phase=1');
}else{
check(w.realm()&&w.save().cloak&&w.save().jobs.beacon&&w.save().found['0'],'Progress missing after reload');
check(rescue.state().complete&&wild.state().complete,'Completed rescues lost');check(fort.save().complete&&fort.guards.every(function(g){return !g.hp;}),'Stronghold progress lost');
interact(897,-954,22);check(!w.realm()&&w.save().escaped&&P.x===-65,'Alternate portal escape');
expeditions.select('tower');camera.position.set(194,w.roof+28,91);camera.lookAt(142,w.roof,35);sky.position.copy(camera.position);renderer.render(scene,camera);document.body.setAttribute('data-adventures-preview',renderer.domElement.toDataURL('image/png'));
document.body.setAttribute('data-adventures-test','PASS');
}
}catch(e){document.body.setAttribute('data-adventures-test','FAIL: '+e.message);}

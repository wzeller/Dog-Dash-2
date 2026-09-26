/* Wild Island optional rescue and freely available dirt bike. */
window.createWildIsland=function(c){
'use strict';
var T=c.THREE,I=c.island,D=c.dock,dogs=[],hazards=[],steam=[],particles=[];
var unlocked=true,active=false,complete=false,stage='ready',ferryTime=0;
var button=document.getElementById('start-wild'),tripButton=document.getElementById('start-trip'),homeButton=document.getElementById('visit-home'),rescueButton=document.getElementById('start-rescue');
function material(color,opts){var o={color:color,roughness:.75,metalness:.04};if(opts)Object.keys(opts).forEach(function(k){o[k]=opts[k];});return new T.MeshStandardMaterial(o);}
var bark=material(0x5d3928),barkLight=material(0x986543),stone=material(0x5d6478),moss=material(0x4b8f58),thorn=material(0x6e3658),orange=material(0xf2944b),teal=material(0x35aaa5),navy=material(0x17364c),cream=material(0xeee4ca),rubber=material(0x12151c),metal=material(0xb7c2c6,{metalness:.75,roughness:.3});
function box(name,size,pos,mat,parent){var m=new T.Mesh(new T.BoxGeometry(size[0],size[1],size[2]),mat);m.name=name;m.position.set(pos[0],pos[1],pos[2]);m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}
function sphere(name,r,pos,mat,parent){var m=new T.Mesh(new T.SphereGeometry(r,14,10),mat);m.name=name;m.position.set(pos[0],pos[1],pos[2]);m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}
function tube(name,a,b,r,mat,parent){var delta=new T.Vector3().subVectors(b,a),mid=new T.Vector3().addVectors(a,b).multiplyScalar(.5);var m=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),9),mat);m.name=name;m.position.copy(mid);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}
function collider(x,z,w,d,h){var y=c.terrainH(x,z);c.colliders.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,y1:y,y2:y+h});}

// Permanent return bridge: the sea channel remains open beneath its raised deck.
var bridge=c.bridge;
c.platforms.push({x1:bridge.x1,x2:bridge.x2,z1:bridge.z-bridge.width/2,z2:bridge.z+bridge.width/2,yAt:c.bridgeHeight});
for(var bx=bridge.x1;bx<bridge.x2;bx+=2){
  var end=Math.min(bx+2,bridge.x2),mid=(bx+end)/2,y=c.bridgeHeight(mid),slope=(c.bridgeHeight(end)-c.bridgeHeight(bx))/(end-bx);
  var deck=box('Homeward bridge deck',[end-bx+.015,.4,bridge.width],[mid,y-.2,bridge.z],barkLight);deck.rotation.z=Math.atan(slope);
  [-1,1].forEach(function(side){
    var z=bridge.z+side*(bridge.width/2-.15);
    var rail=box('Bridge guardrail',[end-bx+.02,.22,.22],[mid,y+1.1,z],teal);rail.rotation.z=Math.atan(slope);
    c.colliders.push({x1:bx,x2:end,z1:z-.12,z2:z+.12,y1:y-.5,y2:y+1.5});
  });
}
for(var bx=bridge.x1+6;bx<bridge.x2;bx+=12){
  [-1,1].forEach(function(side){var z=bridge.z+side*(bridge.width/2-.15),y=c.bridgeHeight(bx);
    box('Bridge support',[.5,y+6,.5],[bx,(y-6)/2,z],bark);
    box('Bridge rail post',[.25,1.3,.25],[bx,y+.65,z],teal);
    sphere('Bridge lantern',.18,[bx,y+1.4,z],material(0xffdf93,{emissive:0xffca65,emissiveIntensity:1.4}));
  });
}
window.createHarborSign(c,'← Bridge to home',305,-208,{width:4.5});

// Rocky barriers and fallen trunks make several readable routes across the island.
[[300,-272,13,2,0],[315,-224,2,15,0],[350,-280,15,2,0],[368,-236,2,14,0]].forEach(function(v){
  var y=c.terrainH(v[0],v[1]),log=box('Fallen storm log',[v[2],1.5,v[3]],[v[0],y+.75,v[1]],barkLight);log.rotation.y=v[4];collider(v[0],v[1],v[2],v[3],1.8);
  sphere('Broken log end',1,[v[0]+(v[2]>v[3]?v[2]/2:0),y+.75,v[1]+(v[3]>v[2]?v[3]/2:0)],bark);
});
[[310,-250,3.4],[339,-214,4],[356,-258,3],[383,-266,4.4],[337,-292,3.5]].forEach(function(v,i){var y=c.terrainH(v[0],v[1]),r=v[2];var b=sphere('Mossy boulder',r,[v[0],y+r*.55,v[1]],stone);b.scale.y=.65;sphere('Boulder moss',r*.65,[v[0]-.3,y+r*.95,v[1]],moss);collider(v[0],v[1],r*1.65,r*1.65,r*1.4);});
[[320,-265,4],[346,-234,4.5],[374,-250,4],[342,-275,3.5]].forEach(function(v,idx){
  var g=new T.Group();g.position.set(v[0],c.terrainH(v[0],v[1]),v[1]);c.scene.add(g);
  for(var k=0;k<12;k++){var a=k/12*Math.PI*2,r=v[2]*(.35+(k%3)*.25);var q=new T.Mesh(new T.ConeGeometry(.24,1.5,5),thorn);q.position.set(Math.cos(a)*r,.7,Math.sin(a)*r);q.rotation.z=(k%2?1:-1)*.35;g.add(q);}
  hazards.push({kind:'thorns',x:v[0],z:v[1],r:v[2],cool:0,group:g});
});
[[326,-239],[362,-287],[380,-226]].forEach(function(v,idx){
  var y=c.terrainH(v[0],v[1]),ring=new T.Mesh(new T.TorusGeometry(2.1,.35,8,18),stone);ring.rotation.x=Math.PI/2;ring.position.set(v[0],y+.12,v[1]);c.scene.add(ring);
  var plume=sphere('Steam vent',1.3,[v[0],y+1.4,v[1]],cream);plume.material=material(0xe8ffff,{transparent:true,opacity:.42,depthWrite:false});steam.push({mesh:plume,x:v[0],z:v[1],phase:idx*2.1});
  hazards.push({kind:'steam',x:v[0],z:v[1],r:3,cool:0,phase:idx*2.1});
});

// Six wild Gnardogs live among the obstacles instead of in one crowded group.
var dogSpots=[[304,-239],[324,-282],[348,-222],[363,-270],[386,-242],[350,-250]];
var colors=[[0x75513c,0x3f2b26],[0x5d617d,0x30344e],[0x884d44,0x4e282b],[0x4b7467,0x29463f],[0x6e526f,0x3d2d43],[0x282d43,0x14182a]];
dogSpots.forEach(function(p,idx){
  var d=c.buildGnardog({color:colors[idx][0],dark:colors[idx][1],scale:idx===5?2.8:1.65+(idx%2)*.2,light:idx===5});
  d.name=idx===5?'Wild Gnardog Matriarch':'Wild Gnardog '+(idx+1);d.wildIndex=idx;d.tamed=false;d.boarded=false;d.attackAt=0;d.home={x:p[0],z:p[1]};d.theta=idx;d.walk=0;
  d.group.position.set(p[0],c.terrainH(p[0],p[1]),p[1]);c.scene.add(d.group);dogs.push(d);
});

// A small rescue ferry waits at the western shore.
var ferry=new T.Group();ferry.name='Wild Island rescue ferry';ferry.position.set(257,.3,-250);c.scene.add(ferry);
box('Ferry hull',[25,3.2,13],[0,.8,0],navy,ferry);box('Ferry waterline',[25.5,.45,13.4],[0,-.4,0],orange,ferry);box('Ferry deck',[20,.35,11],[0,2.55,0],cream,ferry);
box('Ferry shelter',[8,3.8,9],[-6,4.5,0],teal,ferry);box('Ferry windows',[.2,1.5,7],[-1.9,4.7,0],material(0x75d9df,{emissive:0x20656b,emissiveIntensity:.7}),ferry);
var ferryLight=new T.PointLight(0xffd192,1.8,35,2);ferryLight.position.set(7,5,0);ferry.add(ferryLight);
var ramp=box('Wild Island gangway',[12,.3,4],[275,2.4,-250],barkLight);ramp.rotation.z=-.16;
var control=new T.Group();control.position.set(282,c.terrainH(282,-243),-243);c.scene.add(control);box('Ferry control',[1.1,1.4,1.1],[0,.7,0],navy,control);box('Ferry launch button',[.55,.16,.55],[0,1.47,0],orange,control);

// The trail dirt bike is available from startup, independent of rescue progress.
function buildMotorcycle(){
  var model=window.createDogDashMotorcycle(T,c.env),g=model.group;
  var rider=c.buildRanger({suit:0x3ea8c8,rifle:false});
  rider.group.position.set(-.25,.63,0);rider.group.scale.setScalar(.82);rider.group.rotation.z=-.35;
  rider.limbs.legs.forEach(function(l){l.rotation.z=.48;l.position.z*=2;});
  rider.limbs.arms.forEach(function(l){l.rotation.z=1.65;l.scale.y=1.2;});
  rider.group.visible=false;g.add(rider.group);model.pilot=rider.group;
  return model;
}
var motorcycle=buildMotorcycle();motorcycle.group.position.set(295,c.terrainH(295,-250)+.06,-250);motorcycle.group.visible=true;c.scene.add(motorcycle.group);
c.V.motorcycle={kind:'motorcycle',obj:motorcycle,theta:0,v:0,name:'Goodwill Motorcycle',enterR:4};
var rewardGlow=new T.Mesh(new T.RingGeometry(2.2,2.7,32),material(0x63ffe2,{emissive:0x31bca8,emissiveIntensity:1.6,side:T.DoubleSide}));rewardGlow.rotation.x=-Math.PI/2;rewardGlow.position.set(295,c.terrainH(295,-250)+.08,-250);rewardGlow.visible=true;c.scene.add(rewardGlow);

var heartCanvas=document.createElement('canvas');heartCanvas.width=64;heartCanvas.height=64;var hc=heartCanvas.getContext('2d');hc.fillStyle='#73ffe0';hc.font='bold 54px sans-serif';hc.textAlign='center';hc.fillText('♥',32,52);var heartTexture=new T.CanvasTexture(heartCanvas);
function hearts(d){for(var i=0;i<6;i++){var m=new T.SpriteMaterial({map:heartTexture,transparent:true,depthWrite:false}),s=new T.Sprite(m);s.position.copy(d.group.position).add(new T.Vector3((Math.random()-.5)*3,d.shoulder+Math.random()*2,(Math.random()-.5)*3));s.scale.setScalar(1.8);s.userData={life:1.7,vy:1.1+Math.random()};c.scene.add(s);particles.push(s);}}

var markerCanvas=document.createElement('canvas');markerCanvas.width=512;markerCanvas.height=160;var mc=markerCanvas.getContext('2d'),markerTexture=new T.CanvasTexture(markerCanvas),missionMarker=new T.Sprite(new T.SpriteMaterial({map:markerTexture,transparent:true,depthTest:false}));missionMarker.scale.set(13,4,1);missionMarker.visible=false;c.scene.add(missionMarker);var markerText='';
function setMarker(label,target){if(label!==markerText){markerText=label;mc.clearRect(0,0,512,160);mc.fillStyle='#163c45';mc.fillRect(4,4,504,116);mc.strokeStyle='#72e6d7';mc.lineWidth=6;mc.strokeRect(4,4,504,116);mc.fillStyle='#effffb';mc.font='bold 27px sans-serif';mc.textAlign='center';mc.fillText(label,256,73);mc.fillStyle='#72e6d7';mc.beginPath();mc.moveTo(236,120);mc.lineTo(276,120);mc.lineTo(256,154);mc.fill();markerTexture.needsUpdate=true;}missionMarker.position.set(target.x,c.terrainH(target.x,target.z)+7,target.z);missionMarker.visible=true;}

function count(key){return dogs.filter(function(d){return d[key];}).length;}
function unlock(){unlocked=true;stage=stage==='locked'?'ready':stage;button.disabled=false;button.textContent='Wild island expedition →';button.hidden=false;}
function start(){
  if(!unlocked||complete)return;if(c.home)c.home.leave();c.exitCast();active=true;stage='sail';ferryTime=0;
  var boat=c.V.boat;if(c.P.vehicle)c.exitVehicle();boat.obj.group.position.set(180,.3,-148);boat.theta=.92;boat.v=0;boat.obj.group.rotation.y=boat.theta;c.teleportTo(boat);
  button.hidden=true;c.message('Expedition unlocked: pilot the boat southeast through the channel to Wild Island.',5200);
}
button.addEventListener('click',start);

function moveDog(d,target,speed,stop,dt){var p=d.group.position,dx=target.x-p.x,dz=target.z-p.z,dist=Math.hypot(dx,dz);d.theta=c.lerpAngle(d.theta,Math.atan2(-dz,dx),Math.min(1,3*dt));var step=Math.min(speed*dt,Math.max(0,dist-stop));if(dist>.01){p.x+=dx/dist*step;p.z+=dz/dist*step;}p.y=c.terrainH(p.x,p.z);d.group.rotation.y=d.theta;d.walk+=step*1.1;d.legs.forEach(function(l){l.hip.rotation.z=Math.sin(d.walk+l.phase)*(step>.001?.48:0);});d.tail.rotation.x=Math.sin(c.clock()*8+d.wildIndex)*.4;return dist<stop+.8;}
function nearestUntamed(){var best=null,bd=Infinity;dogs.forEach(function(d){if(d.tamed)return;var dist=Math.hypot(c.P.x-d.group.position.x,c.P.z-d.group.position.z);if(dist<bd){best=d;bd=dist;}});return {dog:best,distance:bd};}
function tame(d){d.tamed=true;d.eyeMat.color.setHex(0x78ffe4);d.eyeMat.emissive.setHex(0x2acbb5);d.eyeMat.emissiveIntensity=1.7;hearts(d);c.chime();c.message(d.name+' trusts you. '+count('tamed')+'/'+dogs.length+' tamed',2800);if(count('tamed')===dogs.length){stage='board';c.message('The wild pack is calm. Lead them west to the rescue ferry!',4400);}}
function board(d){d.boarded=true;ferry.attach(d.group);var i=d.wildIndex;d.group.position.set(-1+(i%3)*4,2.75,i<3?-3.3:3.3);d.group.rotation.set(0,Math.PI,0);if(count('boarded')===dogs.length){stage='launch';c.chime();c.message('All six are aboard. Use the orange ferry control!',4200);}}
function updateDogs(dt){dogs.forEach(function(d){
  if(d.boarded){d.tail.rotation.x=Math.sin(c.clock()*7+d.wildIndex)*.35;return;}
  if(!active||stage==='sail'){if(Math.hypot(d.group.position.x-d.home.x,d.group.position.z-d.home.z)>2)moveDog(d,d.home,3,.3,dt);else d.tail.rotation.x=Math.sin(c.clock()*2+d.wildIndex)*.15;return;}
  if(!d.tamed){var dist=Math.hypot(c.P.x-d.group.position.x,c.P.z-d.group.position.z),dx=c.P.x-d.group.position.x,dz=c.P.z-d.group.position.z;if(dist<24){d.theta=c.lerpAngle(d.theta,Math.atan2(-dz,dx),3*dt);d.group.rotation.y=d.theta;}d.jaw.position.y=-.66-(dist<15?.22:0);var danger=d.wildIndex===5?6:4;if(c.P.mode==='foot'&&dist<danger&&c.clock()>d.attackAt){d.attackAt=c.clock()+1.5;c.damagePlayer(1,d.group.position);}return;}
  var playerAtDock=Math.hypot(c.P.x-D.x,c.P.z-D.z)<28;if(stage==='board'&&playerAtDock){if(moveDog(d,{x:278,z:-250+(d.wildIndex-2.5)*1.1},7,.6,dt))board(d);}else moveDog(d,{x:c.P.x,z:c.P.z},8,9+(d.wildIndex%3)*2,dt);
});}
function updateHazards(dt){
  hazards.forEach(function(h){h.cool=Math.max(0,h.cool-dt);if(!active||c.P.mode!=='foot')return;var dist=Math.hypot(c.P.x-h.x,c.P.z-h.z),hot=h.kind==='thorns'||Math.sin(c.clock()*2+h.phase)>.35;if(dist<h.r&&hot&&!h.cool){h.cool=1.3;c.damagePlayer(1,{x:h.x,z:h.z});c.message(h.kind==='thorns'?'The thorn patch scratches your suit!':'A steam vent erupts!',1700);}});
  steam.forEach(function(s){var pulse=.65+.55*Math.max(0,Math.sin(c.clock()*2+s.phase));s.mesh.scale.set(.8+pulse*.5,pulse*1.6,.8+pulse*.5);s.mesh.material.opacity=.18+pulse*.22;});
}
function updateParticles(dt){for(var i=particles.length-1;i>=0;i--){var p=particles[i];p.userData.life-=dt;p.position.y+=p.userData.vy*dt;p.material.opacity=Math.max(0,p.userData.life);if(p.userData.life<=0){c.scene.remove(p);p.material.dispose();particles.splice(i,1);}}}
var voyage=window.createGnardogVoyage(c,'wild',ferry,dogs);
function launch(){stage='depart';ferryTime=0;ramp.visible=false;c.chime();c.message('The rescue ferry is carrying the wild pack off the island.',5000);}
function interact(){
  if(!active||c.P.mode!=='foot')return false;
  if(stage==='launch'&&Math.hypot(c.P.x-282,c.P.z+243)<4){launch();return true;}
  if(stage==='tame'||stage==='explore'){var n=nearestUntamed();if(n.dog&&n.distance<(n.dog.wildIndex===5?9:7.5)){stage='tame';tame(n.dog);return true;}}
  return false;
}
function update(dt){
  if(!unlocked&&c.rescue&&c.rescue.state().complete)unlock();
  if(!active)button.hidden=!!(c.rescue&&c.rescue.isActive());
  updateParticles(dt);updateHazards(dt);updateDogs(dt);rewardGlow.rotation.z+=dt*.5;rewardGlow.visible=c.P.mode==='foot'&&Math.hypot(c.P.x-motorcycle.group.position.x,c.P.z-motorcycle.group.position.z)<40;rewardGlow.position.x=motorcycle.group.position.x;rewardGlow.position.z=motorcycle.group.position.z;rewardGlow.position.y=c.terrainH(rewardGlow.position.x,rewardGlow.position.z)+.08;
  if(active&&stage==='sail'&&Math.hypot(c.P.x-D.x,c.P.z-D.z)<30){stage='explore';c.message('Wild Island reached. Go ashore and find six orange-eyed Gnardogs.',4200);}
  if(active&&stage==='explore'&&c.P.mode==='foot'&&Math.hypot(c.P.x-I.x,c.P.z-I.z)<75)stage='tame';
  if(stage==='depart'){ferryTime+=dt;if(voyage.update(dt)){stage='done';complete=true;active=false;missionMarker.visible=false;tripButton.hidden=false;homeButton.hidden=false;rescueButton.hidden=false;c.healPlayer(5);c.chime();button.hidden=false;button.disabled=true;button.textContent='Wild Island rescued ✓';c.message('Rescue complete! The wild pack is home on Gnardog Reach. Keep exploring, or ride home over the bridge.',6500);}}
  if(stage!=='depart')ferry.position.y=.3+c.waveH(ferry.position.x,ferry.position.z,c.clock());

}
function target(){if(stage==='sail'||stage==='explore')return D;if(stage==='tame'){var n=nearestUntamed();return n.dog?n.dog.group.position:I;}if(stage==='board')return D;if(stage==='launch')return {x:282,z:-243};if(stage==='depart')return ferry.position;return motorcycle.group.position;}
function prompt(){if(stage==='sail')return 'Pilot the boat to the Wild Island dock';if(stage==='explore')return c.P.mode==='boat'?'E · Go ashore':'Search beyond the boulders';if(stage==='tame'){var n=nearestUntamed();return n.dog&&n.distance<(n.dog.wildIndex===5?9:7.5)?'E · Offer a calming treat':'Find an orange-eyed Gnardog';}if(stage==='board')return 'Lead the tamed pack west to the ferry';if(stage==='launch')return Math.hypot(c.P.x-282,c.P.z+243)<4?'E · Launch the rescue ferry':'Go to the orange ferry control';if(stage==='depart')return 'Wave goodbye to the wild pack';return '';}
function updateHUD(){
  if(!active)return false;tripButton.hidden=true;homeButton.hidden=true;rescueButton.hidden=true;button.hidden=true;document.querySelector('#journey .eyebrow').textContent='Island project · Wild Haven';
  var notes={sail:['Across the channel','Pilot the boat southeast to the separate island. The marker points to its western dock.'],explore:['Wild Island','Go ashore. Fallen trees, boulders, thorns, and pulsing steam vents guard the interior.'],tame:['Tame the wild pack','Use the safe gaps around obstacles. Press E near an orange-eyed Gnardog to offer a treat.'],board:['Return to the ferry','Lead all six teal-eyed Gnardogs back to the western gangway.'],launch:['Ready to depart','The pack is aboard. Activate the orange ferry control on shore.'],depart:['Leaving Wild Island','The rescue ferry is taking the pack to the Gnardog Reach.']},n=notes[stage]||notes.sail;
  document.getElementById('journey-title').textContent=n[0];document.getElementById('journey-copy').textContent=n[1];var prog={sail:0,explore:1,tame:2,board:3,launch:4,depart:4}[stage]||0;document.querySelectorAll('#journey-track span').forEach(function(el,i){el.classList.toggle('done',i<=prog);});
  document.getElementById('friend-mood').textContent='Wild pack · Tamed '+count('tamed')+'/'+dogs.length+' · Aboard '+count('boarded')+'/'+dogs.length;
  var t=target(),distance=Math.hypot(t.x-c.P.x,t.z-c.P.z),yaw=c.view.fp&&c.P.vehicle?c.P.vehicle.theta+c.cam.userYaw:c.cam.yaw;document.getElementById('bearing-arrow').style.transform='rotate('+(Math.atan2(t.z-c.P.z,t.x-c.P.x)+yaw)+'rad)';document.getElementById('bearing-label').textContent=(stage==='sail'?'Wild Island dock':stage==='tame'?'Wild Gnardog':stage==='board'?'Rescue ferry':'Ferry control')+' · '+Math.round(distance)+' m';
  setMarker(stage==='sail'?'WILD ISLAND DOCK':stage==='tame'?'CALM THIS GNARDOG':stage==='board'?'RESCUE FERRY':'FERRY CONTROL',t);var p=prompt(),el=document.getElementById('interaction');el.textContent=p;el.hidden=!p;document.getElementById('trust').hidden=true;return true;
}
function save(){return {voyage:voyage.save(),unlocked:unlocked,active:active,complete:complete,stage:stage,ferryX:ferry.position.x,dogs:dogs.map(function(d){return {tamed:d.tamed,boarded:d.boarded};})};}
function restore(s){
  if(!s||!Array.isArray(s.dogs)||s.dogs.length!==dogs.length)return;
  unlock();
  s.dogs.forEach(function(v,i){if(v.tamed)tame(dogs[i]);if(v.boarded)board(dogs[i]);});
  complete=!!s.complete;active=!!s.active&&!complete;
  stage=complete?'done':['ready','sail','explore','tame','board','launch','depart'].indexOf(s.stage)>=0?s.stage:'ready';
  if(Number.isFinite(s.ferryX))ferry.position.x=s.ferryX;
  voyage.restore(s.voyage,complete);
  ramp.visible=stage!=='depart'&&!complete;motorcycle.group.visible=true;rewardGlow.visible=true;
  button.hidden=active;button.disabled=!unlocked||complete;
  if(complete)button.textContent='Wild Island rescued ✓';
}
unlock();
return {voyage:voyage,pause:function(){active=false;missionMarker.visible=false;},resume:function(){if(complete)return;if(stage==='ready'||stage==='sail'){start();return;}active=true;},save:save,restore:restore,unlock:unlock,start:start,interact:interact,update:update,updateHUD:updateHUD,isActive:function(){return active;},checkpoint:function(){return {x:288,z:-250};},state:function(){return {unlocked:unlocked,active:active,complete:complete,stage:stage,tamed:count('tamed'),aboard:count('boarded'),total:dogs.length,motorcycleUnlocked:motorcycle.group.visible,ferryX:ferry.position.x};},dogs:dogs,ferry:ferry,motorcycle:motorcycle,hazards:hazards};
};

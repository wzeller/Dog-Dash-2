/* A gentle Gnardog rescue mission: calm the pack, lead it aboard, and depart. */
window.createGnardogRescue=function(c){
'use strict';
var T=c.THREE,pack=c.gnardogs.slice(),C=c.camp,D=c.dock,shipStart={x:-354,z:0};
var active=false,complete=false,stage='ready',shipTime=0,particles=[];
var startButton=document.getElementById('start-rescue'),tripButton=document.getElementById('start-trip'),homeButton=document.getElementById('visit-home');

var markerCanvas=document.createElement('canvas');markerCanvas.width=512;markerCanvas.height=160;
var markerContext=markerCanvas.getContext('2d'),markerTexture=new T.CanvasTexture(markerCanvas);
var missionMarker=new T.Sprite(new T.SpriteMaterial({map:markerTexture,transparent:true,depthTest:false}));missionMarker.scale.set(13,4,1);missionMarker.visible=false;c.scene.add(missionMarker);
var lastMarker='';
function setMarker(label,target){
  if(label!==lastMarker){
    lastMarker=label;markerContext.clearRect(0,0,512,160);markerContext.fillStyle='#3b2418';markerContext.fillRect(4,4,504,116);
    markerContext.strokeStyle='#ffb56d';markerContext.lineWidth=6;markerContext.strokeRect(4,4,504,116);markerContext.fillStyle='#fff0d6';
    markerContext.font='bold 27px sans-serif';markerContext.textAlign='center';markerContext.fillText(label,256,73);markerContext.fillStyle='#ffb56d';
    markerContext.beginPath();markerContext.moveTo(236,120);markerContext.lineTo(276,120);markerContext.lineTo(256,154);markerContext.fill();markerTexture.needsUpdate=true;
  }
  missionMarker.position.set(target.x,c.terrainH(target.x,target.z)+7,target.z);missionMarker.visible=true;
}

function mat(color,extra){var o={color:color,roughness:.7,metalness:.05};if(extra)Object.keys(extra).forEach(function(k){o[k]=extra[k];});return new T.MeshStandardMaterial(o);}
function box(name,size,pos,material,parent){var m=new T.Mesh(new T.BoxGeometry(size[0],size[1],size[2]),material);m.name=name;m.position.set(pos[0],pos[1],pos[2]);m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}
function cylinder(name,r,h,pos,material,parent){var m=new T.Mesh(new T.CylinderGeometry(r,r,h,10),material);m.name=name;m.position.set(pos[0],pos[1],pos[2]);m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}

var white=mat(0xe7e5d8),navy=mat(0x173b54),orange=mat(0xf28b42),teal=mat(0x43b5aa),wood=mat(0x805437),glass=mat(0x68d4df,{emissive:0x185e66,emissiveIntensity:.7,roughness:.2});
var ship=new T.Group();ship.name='Gnardog Goodwill transport';ship.position.set(shipStart.x,.35,shipStart.z);c.scene.add(ship);
box('Broad transport hull',[48,4.2,23],[0,1,0],navy,ship);
box('Orange waterline',[49,.55,23.4],[0,-.55,0],orange,ship);
box('Open passenger deck',[39,.45,20],[0,3.15,0],white,ship);
box('Bridge',[10,5.5,14],[-12,6,0],white,ship);
box('Bridge windows',[.25,2.1,11],[-6.9,6.4,0],glass,ship);
box('Deck canopy',[17,.35,18],[7,7.7,0],teal,ship);
for(var postZ=-7;postZ<=7;postZ+=14)for(var postX=-1;postX<=15;postX+=16)cylinder('Canopy post',.16,4.4,[postX,5.4,postZ],teal,ship);
var bow=new T.Mesh(new T.ConeGeometry(11.5,10,4),navy);bow.name='Transport bow';bow.rotation.z=Math.PI/2;bow.rotation.y=Math.PI/4;bow.position.set(-29,1,0);bow.castShadow=true;ship.add(bow);
var beacon=new T.PointLight(0x70fff0,2.2,55,2);beacon.position.set(-12,10,0);ship.add(beacon);

var ramp=box('Gnardog gangway',[16,.35,6],[-323,3.9,0],wood);ramp.rotation.z=Math.atan2(2.2,14);
for(var rz of [-2.8,2.8]){var rail=box('Gangway rail',[16,.12,.12],[-323,4.8,rz],teal);rail.rotation.z=ramp.rotation.z;}
var consoleGroup=new T.Group();consoleGroup.position.set(-314,c.terrainH(-314,-8),-8);c.scene.add(consoleGroup);
box('Departure console',[1.2,1.5,1.2],[0,.75,0],navy,consoleGroup);box('Departure button',[.55,.15,.55],[0,1.58,0],orange,consoleGroup);
var consoleLight=new T.PointLight(0xffa64a,1.3,8,2);consoleLight.position.set(0,2,0);consoleGroup.add(consoleLight);

// A wide, non-blocking sanctuary boundary makes the pack's part of the island easy to recognize.
for(var i=0;i<18;i++){
  var a=i/18*Math.PI*2;if(Math.abs(Math.sin(a))<.25)continue;
  var x=C.x+Math.cos(a)*34,z=C.z+Math.sin(a)*34,y=c.terrainH(x,z);
  cylinder('Sanctuary marker',.22,3.8,[x,y+1.9,z],i%2?wood:teal);
}
box('Treat supply crate',[4,2.2,3],[C.x+27,C.y+1.1,C.z-10],orange);
for(var ti=0;ti<5;ti++){
  var treat=new T.Mesh(new T.DodecahedronGeometry(.32),mat(0xf4c98c));treat.position.set(C.x+25.5+ti*.7,C.y+2.45,C.z-10);treat.rotation.y=ti;c.scene.add(treat);
}

var heartCanvas=document.createElement('canvas');heartCanvas.width=64;heartCanvas.height=64;
var hctx=heartCanvas.getContext('2d');hctx.fillStyle='#ff6f74';hctx.font='bold 54px sans-serif';hctx.textAlign='center';hctx.fillText('♥',32,52);
var heartTexture=new T.CanvasTexture(heartCanvas);
function burstHearts(d){
  for(var i=0;i<6;i++){
    var material=new T.SpriteMaterial({map:heartTexture,transparent:true,depthWrite:false});var s=new T.Sprite(material);
    s.position.copy(d.group.position).add(new T.Vector3((Math.random()-.5)*d.scale*2,d.shoulder+Math.random()*2,(Math.random()-.5)*d.scale*2));
    s.scale.setScalar(1.5+d.scale*.45);s.userData={life:1.8,vy:1.2+Math.random()};c.scene.add(s);particles.push(s);
  }
}
function updateParticles(dt){for(var i=particles.length-1;i>=0;i--){var p=particles[i];p.userData.life-=dt;p.position.y+=p.userData.vy*dt;p.material.opacity=Math.max(0,p.userData.life/1.2);if(p.userData.life<=0){c.scene.remove(p);p.material.dispose();particles.splice(i,1);}}}

pack.forEach(function(d,i){d.packIndex=i;d.tamed=false;d.boarded=false;d.attackAt=0;d.group.visible=true;});
function count(key){return pack.filter(function(d){return d[key];}).length;}
function nearestUntamed(){var best=null,bd=Infinity;pack.forEach(function(d){if(d.tamed)return;var p=d.group.position,dist=Math.hypot(c.P.x-p.x,c.P.z-p.z);if(dist<bd){bd=dist;best=d;}});return {dog:best,distance:bd};}
function tameRange(d){return d.isAlpha?11:8.5;}
function resetDogLook(d){d.eyeMat.color.setHex(0xff6a1a);d.eyeMat.emissive.setHex(0xff5a10);d.eyeMat.emissiveIntensity=2.2;}
function tame(d){
  d.tamed=true;d.alert=0;d.speed=0;d.eyeMat.color.setHex(0x77ffe4);d.eyeMat.emissive.setHex(0x29c9b5);d.eyeMat.emissiveIntensity=1.7;
  burstHearts(d);c.chime();var n=count('tamed');c.message((d.isAlpha?'The Alpha':'A Gnardog')+' accepts your treat. '+n+' of '+pack.length+' tamed!',3200);
  if(n===pack.length){stage='board';c.message('The whole pack trusts you. Lead everyone west to the ship!',4500);}
}
function start(){
  if(complete)return;if(c.home)c.home.leave();c.exitCast();active=true;stage='travel';shipTime=0;
  var v=c.V.buggy;if(c.P.vehicle)c.exitVehicle();v.obj.group.position.set(-42,c.terrainH(-42,-27),-27);v.theta=Math.PI;v.v=0;v.springY=c.terrainH(-42,-27);v.springV=0;v.obj.group.rotation.y=v.theta;c.teleportTo(v);
  startButton.hidden=true;c.message('New mission: follow the rust-coloured road west to the Gnardog sanctuary.',5200);
}
startButton.addEventListener('click',start);

function moveDog(d,target,speed,stop,dt){
  var p=d.group.position,dx=target.x-p.x,dz=target.z-p.z,dist=Math.hypot(dx,dz);
  d.theta=c.lerpAngle(d.theta,Math.atan2(-dz,dx),Math.min(1,2.8*dt));var step=Math.min(speed*dt,Math.max(0,dist-stop));
  if(dist>.01){p.x+=dx/dist*step;p.z+=dz/dist*step;}p.y=c.terrainH(p.x,p.z);d.group.rotation.y=d.theta;d.walk+=step*.9;
  d.legs.forEach(function(l){l.hip.rotation.z=Math.sin(d.walk+l.phase)*(step>.001?.5:0);});d.tail.rotation.x=Math.sin(c.clock()*8+d.packIndex)*.38;
  return dist<=stop+.8;
}
function boardDog(d){
  d.boarded=true;d.speed=0;ship.attach(d.group);var i=d.packIndex,row=i<5?0:1,col=i%5;
  d.group.position.set(-7+col*4.2,3.45,row?6:-6);d.group.rotation.set(0,Math.PI,0);
  c.message((d.isAlpha?'The Alpha':'Gnardog '+(i+1))+' is safely aboard. '+count('boarded')+' of '+pack.length,2500);
  if(count('boarded')===pack.length){stage='launch';c.chime();c.message('Everyone is aboard! Press E at the orange dock control.',4500);}
}
function updateDog(d,dt){
  if(d.boarded){d.tail.rotation.x=Math.sin(c.clock()*7+d.packIndex)*.35;return true;}
  if(!active){
    var homeAngle=d.packIndex/pack.length*Math.PI*2,homeRadius=d.isAlpha?0:(d.packIndex%2?22:15);
    var home={x:C.x+Math.cos(homeAngle)*homeRadius,z:C.z+Math.sin(homeAngle)*homeRadius};
    if(Math.hypot(d.group.position.x-home.x,d.group.position.z-home.z)>3)moveDog(d,home,3,.4,dt);
    else {d.group.rotation.y+=Math.sin(c.clock()*.4+d.packIndex)*dt*.05;d.tail.rotation.x=Math.sin(c.clock()*2+d.packIndex)*.15;}
    return true;
  }
  if(!d.tamed){
    var dx=c.P.x-d.group.position.x,dz=c.P.z-d.group.position.z,dist=Math.hypot(dx,dz);
    if(dist<30){d.theta=c.lerpAngle(d.theta,Math.atan2(-dz,dx),Math.min(1,3*dt));d.group.rotation.y=d.theta;d.alert=Math.min(1,d.alert+dt*2);}
    else d.alert=Math.max(0,d.alert-dt);
    d.jaw.position.y=-.66-d.alert*.25-Math.max(0,Math.sin(c.clock()*7+d.packIndex))*.08;
    d.eyeMat.emissiveIntensity=2.2+d.alert*2;
    var danger=d.isAlpha?7.2:4.7;
    if(c.P.mode==='foot'&&dist<danger&&c.clock()>d.attackAt){d.attackAt=c.clock()+1.5;if(c.damagePlayer(1,d.group.position)){d.head.rotation.z=-.3;}}
    return true;
  }
  d.alert=0;d.jaw.position.y=-.66;d.eyeMat.emissiveIntensity=1.7;
  var playerNearDock=Math.hypot(c.P.x-D.x,c.P.z-D.z)<28;
  if(stage==='board'&&playerNearDock){
    var lane={x:-329,z:(d.packIndex%5-2)*2.5};if(moveDog(d,lane,7,.7,dt))boardDog(d);
  }else{
    var stop=(c.P.vehicle?17:11)+(d.packIndex%3)*2;
    moveDog(d,{x:c.P.x,z:c.P.z},Math.hypot(c.P.x-d.group.position.x,c.P.z-d.group.position.z)>45?12:7,stop,dt);
  }
  return true;
}

var voyage=window.createGnardogVoyage(c,'goodwill',ship,pack);
function launch(){if(stage!=='launch')return;stage='sailing';shipTime=0;ramp.visible=false;c.chime();c.message('All aboard! The Goodwill is carrying the Gnardogs to a safe new home.',6000);}
function interact(){
  if(!active||c.P.mode!=='foot')return false;
  if(stage==='launch'&&Math.hypot(c.P.x+314,c.P.z+8)<4){launch();return true;}
  if(stage==='travel'||stage==='tame'){
    var near=nearestUntamed();if(near.dog&&near.distance<tameRange(near.dog)){stage='tame';tame(near.dog);return true;}
  }
  return false;
}
function update(dt){
  updateParticles(dt);var bob=c.waveH(ship.position.x,ship.position.z,c.clock());
  if(stage==='sailing'){
    shipTime+=dt;
    if(voyage.update(dt)){active=false;complete=true;stage='done';missionMarker.visible=false;startButton.hidden=false;startButton.disabled=true;startButton.textContent='Gnardogs safely away ✓';tripButton.hidden=false;homeButton.hidden=false;c.healPlayer(5);c.chime();c.message('Mission complete: every Gnardog has a safe new home on Gnardog Reach.',6500);}
  } else ship.position.y=.35+bob;
  if(active&&stage==='travel'&&Math.hypot(c.P.x-C.x,c.P.z-C.z)<52){stage='tame';c.message('Slow down and approach on foot. E offers a calming treat.',4200);}
}
function guide(){
  if(stage==='travel')return C;if(stage==='tame'){var n=nearestUntamed();return n.dog?n.dog.group.position:C;}
  if(stage==='board')return D;if(stage==='launch')return {x:-314,z:-8};return ship.position;
}
function prompt(){
  if(stage==='travel'&&Math.hypot(c.P.x-C.x,c.P.z-C.z)<52)return 'Leave the buggy and approach slowly';
  if(stage==='tame'){var n=nearestUntamed();if(n.dog&&n.distance<tameRange(n.dog))return 'E · Offer a calming treat';return 'Find an orange-eyed Gnardog';}
  if(stage==='board')return 'Lead the tamed pack west to the gangway';
  if(stage==='launch'&&Math.hypot(c.P.x+314,c.P.z+8)<4)return 'E · Send the Goodwill on its voyage';
  if(stage==='launch')return 'Go to the orange dock control';if(stage==='sailing')return 'Wave goodbye to the Goodwill';return '';
}
function updateHUD(){
  if(!active)return false;
  tripButton.hidden=true;homeButton.hidden=true;startButton.hidden=true;
  var title=document.getElementById('journey-title'),copy=document.getElementById('journey-copy');
  document.querySelector('#journey .eyebrow').textContent='Island project · Goodwill';
  var texts={travel:['Project Goodwill','Follow the rust-coloured road. The entire Gnardog pack is gathered beside the transport harbor.'],tame:['Calm the pack','Approach carefully and press E to offer a treat. Teal eyes mean a Gnardog trusts you.'],board:['Lead them to safety','Walk west to the gangway. Your tamed pack will follow and board the Goodwill.'],launch:['Ready to sail','Everyone is aboard. Use the orange control beside the gangway.'],sailing:['A safe voyage','The Goodwill is carrying the pack to a roomy new home.']};
  var note=texts[stage]||texts.travel;title.textContent=note[0];copy.textContent=note[1];
  var progress={travel:0,tame:1,board:2,launch:3,sailing:4}[stage]||0;document.querySelectorAll('#journey-track span').forEach(function(el,i){el.classList.toggle('done',i<=progress);});
  document.getElementById('friend-mood').textContent='Tamed '+count('tamed')+'/'+pack.length+' · Aboard '+count('boarded')+'/'+pack.length;
  var target=guide(),distance=Math.hypot(target.x-c.P.x,target.z-c.P.z),yaw=c.view.fp&&c.P.vehicle?c.P.vehicle.theta+c.cam.userYaw:c.cam.yaw;
  document.getElementById('bearing-arrow').style.transform='rotate('+(Math.atan2(target.z-c.P.z,target.x-c.P.x)+yaw)+'rad)';
  document.getElementById('bearing-label').textContent=(stage==='travel'?'Sanctuary':stage==='tame'?'Untamed Gnardog':stage==='board'?'Goodwill gangway':stage==='launch'?'Dock control':'Goodwill')+' · '+Math.round(distance)+' m';
  var markerLabel=stage==='travel'?'GNARDOG SANCTUARY':stage==='tame'?'CALM THIS GNARDOG':stage==='board'?'GOODWILL GANGWAY':stage==='launch'?'DOCK CONTROL':'GOODWILL DEPARTING';setMarker(markerLabel,target);
  var el=document.getElementById('interaction'),p=prompt();el.textContent=p;el.hidden=!p;document.getElementById('trust').hidden=true;return true;
}
function save(){return {voyage:voyage.save(),active:active,complete:complete,stage:stage,shipX:ship.position.x,dogs:pack.map(function(d){return {tamed:d.tamed,boarded:d.boarded};})};}
function restore(s){
  if(!s||!Array.isArray(s.dogs)||s.dogs.length!==pack.length)return;
  s.dogs.forEach(function(v,i){if(v.tamed)tame(pack[i]);if(v.boarded)boardDog(pack[i]);});
  complete=!!s.complete;active=!!s.active&&!complete;
  stage=complete?'done':['ready','travel','tame','board','launch','sailing'].indexOf(s.stage)>=0?s.stage:'ready';
  if(Number.isFinite(s.shipX))ship.position.x=s.shipX;
  voyage.restore(s.voyage,complete);
  ramp.visible=stage!=='sailing'&&!complete;
  startButton.disabled=complete;startButton.hidden=active;
  if(complete)startButton.textContent='Gnardogs safely away ✓';
}
return {voyage:voyage,pause:function(){active=false;missionMarker.visible=false;},resume:function(){if(complete)return;if(stage==='ready'){start();return;}active=true;},save:save,restore:restore,start:start,interact:interact,update:update,updateDog:updateDog,updateHUD:updateHUD,isActive:function(){return active;},state:function(){return {active:active,complete:complete,stage:stage,tamed:count('tamed'),aboard:count('boarded'),total:pack.length,shipX:ship.position.x};},ship:ship,ramp:ramp,resetDogLook:resetDogLook};
};

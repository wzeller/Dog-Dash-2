/* The Red Planet: a zombie world under a red moon. Water guns, twenty caged dogs, and the Mars rover to explore it. */
window.RED_PLANET={x:200,z:-2250,y:40,r:230,launch:{x:14,z:-78}};
window.createRedPlanet=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,R=window.RED_PLANET,onPlanet=false,pending=false,zombies=[],dogs=[],freedCount=0;
var rust=K.mat(0x8a3a2a,{roughness:1}),dark=K.mat(0x1d2a3a),steel=K.mat(0x727e8c,{metalness:.5,roughness:.4}),gold=K.mat(0xf1c15e,{metalness:.5,roughness:.35}),glow=new T.MeshBasicMaterial({color:0x8cddff});
function box(name,x,y,z,w,h,d,m,parent,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
function move(x,y,z){c.travel(x,z);P.y=y;c.player.group.position.set(x,y,z);}
// Rolling rust-red ground inside a circular rim; beyond the rim the ground falls away into space.
function bump(x,z){return Math.sin(x*.045)*Math.cos(z*.038)*3+Math.sin(x*.13+z*.07)*1.2+Math.cos(x*.021-z*.05)*2;}
function planetH(x,z){var d=Math.hypot(x-R.x,z-R.z);return R.y+bump(x,z)-Math.max(0,d-R.r)*1.5;}
function onGround(x,z){return Math.hypot(x-R.x,z-R.z)<R.r+30;}
c.platforms.push({x1:R.x-R.r-30,x2:R.x+R.r+30,z1:R.z-R.r-30,z2:R.z+R.r+30,yAt:planetH});
var geo=new T.PlaneGeometry(2*R.r+60,2*R.r+60,110,110);geo.rotateX(-Math.PI/2);geo.translate(R.x,0,R.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),color=new T.Color();
for(var i=0;i<pos.count;i++){var x=pos.getX(i),z=pos.getZ(i);pos.setY(i,planetH(x,z));var d=Math.hypot(x-R.x,z-R.z);color.setHex(d>R.r?0x3a1410:(Math.sin(x*.3)*Math.cos(z*.27)>.6?0xb85a3a:0x8a3a2a)).convertSRGBToLinear();colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;}
geo.computeVertexNormals();geo.setAttribute('color',new T.BufferAttribute(colors,3));var ground=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));ground.name='Red Planet ground';ground.receiveShadow=true;c.scene.add(ground);
var dust=new T.Mesh(new T.CircleGeometry(900,64),new T.MeshBasicMaterial({color:0x2a0e0a}));dust.rotation.x=-Math.PI/2;dust.position.set(R.x,1.3,R.z);c.scene.add(dust);
var moon=new T.Mesh(new T.SphereGeometry(95,24,16),new T.MeshBasicMaterial({color:0xff3b2a,fog:false}));moon.position.set(R.x+320,560,R.z-540);c.scene.add(moon);
var moonHalo=new T.Mesh(new T.SphereGeometry(112,24,16),new T.MeshBasicMaterial({color:0xff6a4a,transparent:true,opacity:.25,fog:false}));moonHalo.position.copy(moon.position);c.scene.add(moonHalo);
var planetLight=new T.HemisphereLight(0xff7a5a,0x3a1010,0);c.scene.add(planetLight);
var rocks=[];for(var i=0;i<70;i++){var a=i*2.399,r=40+(i*37)%190,x=R.x+Math.cos(a)*r,z=R.z+Math.sin(a)*r;rocks.push({x:x,y:planetH(x,z)+1,z:z,ry:i,sx:2+(i%4),sy:1.5+(i%3),sz:2+((i+1)%4)});}
K.instanced('Martian rocks',new T.DodecahedronGeometry(1),K.mat(0x5a2a22,{roughness:1}),rocks);
var arrival={x:R.x-170,z:R.z};box('Landing pad',arrival.x,planetH(arrival.x,arrival.z)+.05,arrival.z,18,.1,18,dark);
var portal=new T.Mesh(new T.TorusGeometry(2.6,.18,8,40),glow);portal.position.set(arrival.x,planetH(arrival.x,arrival.z)+3,arrival.z-12);c.scene.add(portal);window.createHarborSign(c,'Return capsule · E flies home',arrival.x,arrival.z-8,{width:5});
box('Water blaster rack',arrival.x+8,planetH(arrival.x+8,arrival.z)+.6,arrival.z,2.4,1.2,1.2,dark);box('Cold water blaster',arrival.x+8,planetH(arrival.x+8,arrival.z)+1.45,arrival.z,1.8,.4,.4,K.mat(0x74ecff));
for(var i=0;i<24;i++){var a=i*1.13,r=45+(i*53)%170,x=R.x+Math.cos(a)*r,z=R.z+Math.sin(a)*r;zombies.push(K.zombie('Red Planet zombie '+(i+1),x,planetH(x,z),z,0xb08a7a,0x4a2a2a));}
var furs=[0xdca870,0xeee5d5,0x8b726c,0xd9a066,0x6a8089,0xce9873];
for(var i=0;i<20;i++){var a=i*1.9+.7,r=35+(i*71)%175,x=R.x+Math.cos(a)*r,z=R.z+Math.sin(a)*r,y=planetH(x,z),cage=new T.Group();cage.position.set(x,y,z);c.scene.add(cage);K.box('Kennel roof',[4,.2,3.4],[0,2.3,0],K.mat(0x776356),cage);var gate=new T.Group();cage.add(gate);for(var k=-2;k<=2;k++)K.box('Kennel gate bar',[.1,2.2,.1],[k*.7,1.1,-1.6],steel,gate);
  var pup=K.pup(x,y,z,furs[i%6]);pup.group.scale.setScalar(.8);dogs.push({group:pup.group,tail:pup.tail,gate:gate,home:{x:x,z:z},freed:false,slot:i});}
var blaster=K.blaster({name:'Red Planet blaster',temps:['cold'],targets:function(){return zombies;},available:function(){return onPlanet&&weapon&&P.mode==='foot'&&!c.isDown()&&!c.gunFree();},effective:function(){return true;}});
var weapon=false;
var roverHere=false;function placeRover(){var v=c.V.rover;if(!v||P.vehicle===v)return;roverHere=true;var x=arrival.x,z=arrival.z+12;v.obj.group.position.set(x,planetH(x,z),z);v.theta=0;v.v=0;v.heave=0;v.craneOpen=false;v.craneBlend=0;v.craneHeld=false;v.obj.group.rotation.set(0,v.theta,0,'YXZ');}
function returnRover(){var v=c.V.rover;if(!v||P.vehicle===v)return;roverHere=false;v.obj.group.position.set(-8,c.terrainH(-8,-4),-4);v.theta=Math.PI/2;v.v=0;v.heave=0;v.obj.group.rotation.set(0,v.theta,0,'YXZ');}
function launch(){onPlanet=true;move(arrival.x,planetH(arrival.x,arrival.z),arrival.z);placeRover();c.message('The Red Planet. A red moon hangs over a zombie world — grab the water blaster, free the twenty caged dogs, and they will join your army. The rover is beside the pad.',9000);}
function leave(){onPlanet=false;returnRover();move(R.launch.x,c.terrainH(R.launch.x,R.launch.z),R.launch.z);c.message('Splashdown at Pebble Cove. Your army now counts '+c.army()+' friends.',5000);}
// Launch site beside the home runway.
box('Launch gantry',R.launch.x+4,c.terrainH(R.launch.x+4,R.launch.z-12)+9,R.launch.z-12,1.2,18,1.2,steel,null,true);var rocket=new T.Mesh(new T.CylinderGeometry(1.6,1.9,12,14),K.mat(0xf4f4f0,{roughness:.5}));rocket.position.set(R.launch.x+1.5,c.terrainH(R.launch.x,R.launch.z-12)+6,R.launch.z-12);c.scene.add(rocket);c.colliders.push({x1:R.launch.x-.5,x2:R.launch.x+3.5,y1:0,y2:12,z1:R.launch.z-14,z2:R.launch.z-10});
var nose=new T.Mesh(new T.ConeGeometry(1.6,3.5,14),K.mat(0xffa64a));nose.position.set(R.launch.x+1.5,c.terrainH(R.launch.x,R.launch.z-12)+13.7,R.launch.z-12);c.scene.add(nose);
box('Launch console',R.launch.x,c.terrainH(R.launch.x,R.launch.z)+.8,R.launch.z,1.4,1.6,1.4,gold);window.createHarborSign(c,'Red Planet launch · E boards the rocket',R.launch.x+4,R.launch.z+3,{width:6});
function action(){if(P.mode!=='foot')return null;
  if(!onPlanet)return near(R.launch.x,R.launch.z,4)?{text:'E · Launch to the Red Planet',run:function(){if(c.gate&&!c.gate('planet'))c.gateHint('planet');else launch();}}:null;
  if(!weapon&&near(arrival.x+8,arrival.z,4))return {text:'E · Take the water blaster',run:function(){weapon=true;c.chime();c.message('Water blaster ready. F fires; two hits stop a zombie. Clear the guards near each kennel, then E frees the dog.',5000);}};
  if(near(arrival.x,arrival.z-12,4))return {text:'E · Fly home in the return capsule',run:leave};
  for(var d of dogs)if(!d.freed&&near(d.home.x,d.home.z,4))return {text:'E · Open the kennel',run:function(){var q=dogs.find(function(d){return !d.freed&&near(d.home.x,d.home.z,4);});if(zombies.some(function(z){return z.hp>0&&Math.hypot(z.group.position.x-q.home.x,z.group.position.z-q.home.z)<16;})){c.message('Zombies still guard this kennel. Cool them with the blaster first.',2600);return;}q.freed=true;q.gate.visible=false;freedCount=dogs.filter(function(d){return d.freed;}).length;c.chime();c.message('A new friend joins your army! '+freedCount+'/20 dogs freed · Army '+c.army(),3500);if(freedCount===20){c.heal(5);c.message('All twenty dogs are free! The Red Planet is yours — fly home and prepare for the final battle.',7000);}}};
  return null;}
function update(dt){var close=Math.hypot(P.x-R.x,P.z-R.z)<700;moon.visible=moonHalo.visible=dust.visible=close;planetLight.intensity=onPlanet?.8:0;moon.rotation.y+=dt*.02;portal.rotation.y+=dt;blaster.update(dt);
  if(!onPlanet&&onGround(P.x,P.z)&&P.mode==='foot')onPlanet=true;
  if(!onPlanet&&roverHere)returnRover();
  if(!onPlanet)return;
  if(P.y<R.y-40){move(arrival.x,planetH(arrival.x,arrival.z),arrival.z);c.message('The rim drops into space — back to the landing pad.',3000);}
  if(!onGround(P.x,P.z)&&P.mode!=='foot'){onPlanet=false;return;}
  zombies.forEach(function(z){K.chase(z,dt,{range:15,leash:36,speed:1.8,walkable:onGround,floor:planetH});});
  dogs.forEach(function(d,i){d.tail.rotation.y=Math.sin(c.clock()*12+i)*.6;if(!d.freed)return;var p=d.group.position,ring=Math.floor(d.slot/8),a=d.slot*.8,tx=P.x-Math.cos(a)*(4+ring*2.5),tz=P.z-Math.sin(a)*(4+ring*2.5),dx=tx-p.x,dz=tz-p.z,dist=Math.hypot(dx,dz);if(dist>1.5){var step=Math.min(dist,(dist>30?18:6)*dt);p.x+=dx/dist*step;p.z+=dz/dist*step;d.group.rotation.y=Math.atan2(-dz,dx);}p.y=planetH(p.x,p.z);});
}
function hud(){if(!onPlanet){if(Math.hypot(P.x-R.launch.x,P.z-R.launch.z)>14)return false;var launchAction=action(),le=document.getElementById('interaction');document.getElementById('journey-title').textContent='Red Planet launch site';document.getElementById('bearing-label').textContent='The rocket flies to a zombie world under a red moon';document.getElementById('friend-mood').textContent=freedCount+'/20 dogs freed so far';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;le.textContent=launchAction?launchAction.text:P.mode!=='foot'?'E · Get out to board the rocket':c.freePrompt()||'Walk to the gold console';le.hidden=false;return true;}var a=action(),el=document.getElementById('interaction'),left=zombies.filter(function(z){return z.hp>0;}).length;document.getElementById('journey-title').textContent='The Red Planet';document.getElementById('bearing-label').textContent=weapon?(freedCount===20?'All dogs freed · Return capsule at the landing pad':'Cool the zombies, then E opens each kennel'):'Take the water blaster beside the landing pad';document.getElementById('friend-mood').textContent=freedCount+'/20 dogs freed · '+(24-left)+'/24 zombies cooled · Army '+c.army();document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':c.freePrompt()||(weapon?'F · Fire the water blaster':'The red moon watches…');el.hidden=false;return true;}
function save(){return {onPlanet:onPlanet,weapon:weapon,freed:dogs.map(function(d){return d.freed;}),hp:zombies.map(function(z){return z.hp;})};}
function restore(s){if(!s)return;weapon=s.weapon===true;K.restoreHp(zombies,s.hp,2);if(Array.isArray(s.freed)&&s.freed.length===20)dogs.forEach(function(d,i){d.freed=s.freed[i]===true;d.gate.visible=!d.freed;});freedCount=dogs.filter(function(d){return d.freed;}).length;pending=s.onPlanet===true;}
function resume(){if(!pending)return;pending=false;onPlanet=true;move(arrival.x,planetH(arrival.x,arrival.z),arrival.z);placeRover();}
return {bomb:function(p,r){K.bombList(zombies,p,r);},update:update,hud:hud,shoot:blaster.shoot,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:save,restore:restore,resume:resume,onPlanet:function(){return onPlanet;},freed:function(){return freedCount;},driveH:function(x,z){return onGround(x,z)?planetH(x,z):null;},checkpoint:function(){return {x:arrival.x,y:planetH(arrival.x,arrival.z),z:arrival.z};},launch:launch,leave:leave,zombies:zombies,dogs:dogs,arrival:arrival,planetH:planetH};
};

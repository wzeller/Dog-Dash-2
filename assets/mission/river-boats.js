/* River boats — dictated through the bug box from a helicopter over Pebble Heights: "can there be police boats and fire boats".
   On the Pebble Heights river: two police boats patrol up and down, and when you are wanted and near the water they come for
   you and shoot like the cruisers; and a fire boat with a water cannon — drive it (E, it handles like the Cove Runner) and
   click or F sprays a jet that puts out burning trees up to seventy-five metres away (the park is in reach from the bank); left alone it steams to any wildfire near the
   river and fights it by itself. */
window.createRiverBoats=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.MEGA_CITY,RV=C.river,RX=RV.x,Z1=C.z-C.d/2+40,Z2=C.z+C.d/2-40,police=[],bullets=[],spray=[],hoseCool=0,fire=null;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.8},o||{}));}
var white=mat(0xf2efe6),navy=mat(0x1e2f5a),red=mat(0xd92a2a),iron=mat(0x2b2d31,{metalness:.6,roughness:.45}),glass=new T.MeshStandardMaterial({color:lin(0x9fd3ff),transparent:true,opacity:.45});
function hull(colour,i){var g=new T.Group(),m=mat(colour);K.box('Boat hull',[6,1.2,2.4],[0,.5,0],m,g);var bow=new T.Mesh(new T.ConeGeometry(1.2,2.2,4),m);bow.rotation.z=-Math.PI/2;bow.rotation.x=Math.PI/4;bow.position.set(4,.5,0);g.add(bow);K.box('Boat deck',[5.6,.1,2.2],[0,1.1,0],white,g);K.box('Wheelhouse',[2,1.3,1.8],[-.6,1.8,0],white,g);K.box('Wheelhouse glass',[.08,.7,1.5],[.45,1.9,0],glass,g);
  var pilot=c.buildRanger({rifle:false,suit:i<0?0xd92a2a:0x1e2f5a});K.unlit(pilot.group);pilot.group.scale.setScalar(.5);pilot.group.position.set(-.6,1.2,0);pilot.group.visible=false;g.add(pilot.group);return {group:g,pilot:pilot.group};}
// police boats: a light bar, patrolling the river between the ends of the city
[0,1].forEach(function(i){var b=hull(0x1e2f5a,i);K.box('Boat stripe',[6,.3,2.5],[0,.9,0],white,b.group);var light=K.box('Boat light',[.6,.25,.6],[-.6,2.6,0],new T.MeshBasicMaterial({color:0x3a6fff}),b.group);var z=i?Z1+60:Z2-60;b.group.position.set(RX+(i?8:-8),.12,z);b.group.rotation.y=i?-Math.PI/2:Math.PI/2;c.scene.add(b.group);b.group.traverse(function(o){o.userData.keep=true;});police.push({g:b.group,light:light,dir:i?1:-1,v:0,speed:9,cool:0,chasing:false,x:RX+(i?8:-8)});});
for(var i=0;i<6;i++){var bm=new T.Mesh(new T.SphereGeometry(.12,5,5),new T.MeshBasicMaterial({color:0xfff2a0}));bm.visible=false;c.scene.add(bm);bullets.push({mesh:bm,live:false,vel:new T.Vector3(),life:0});}
// the fire boat: red, a water cannon on the bow; yours to drive
(function(){var b=hull(0xd92a2a,-1);K.box('Boat stripe',[6,.3,2.5],[0,.9,0],white,b.group);var cannon=new T.Group();cannon.position.set(2.4,1.4,0);b.group.add(cannon);K.box('Cannon base',[.6,.5,.6],[0,.2,0],iron,cannon);var barrel=new T.Mesh(new T.CylinderGeometry(.1,.14,1.6,8),iron);barrel.rotation.z=Math.PI/2-.4;barrel.position.set(.7,.6,0);cannon.add(barrel);K.box('Hose reel',[.8,.8,.8],[-2.2,1.5,0],iron,b.group);
  b.group.position.set(RX,.12,C.z);b.group.rotation.y=Math.PI/2;c.scene.add(b.group);b.group.traverse(function(o){o.userData.keep=true;});
  c.V.fireboat={kind:'boat',name:'Fire boat',obj:{group:b.group,pilot:b.pilot,animate:function(){},helmEye:new T.Vector3(-1.2,2.4,0)},theta:Math.PI/2,v:0,enterR:7};fire={v:c.V.fireboat,g:b.group,cannon:cannon,auto:{v:0}};})();
for(var i=0;i<24;i++){var sp=new T.Mesh(new T.SphereGeometry(.22,5,5),new T.MeshBasicMaterial({color:0x8fd8ff,transparent:true,opacity:.8}));sp.visible=false;c.scene.add(sp);spray.push({mesh:sp,live:false,vel:new T.Vector3(),life:0});}
function wildfire(){return window.__wildfire&&window.__wildfire.ref?window.__wildfire.ref():null;}
function onRiver(x,z){return Math.abs(x-RX)<RV.w/2-2&&z>Z1-30&&z<Z2+30;}
function playerNearRiver(){var x=P.vehicle?P.vehicle.obj.group.position.x:P.x,z=P.vehicle?P.vehicle.obj.group.position.z:P.z;return Math.abs(x-RX)<48&&z>Z1-40&&z<Z2+40;}
function wanted(){return !!(c.megaRef&&c.megaRef()&&c.megaRef().wanted());}
// the water jet: a burst of droplets forward from the cannon; puts out burning trees around where it lands
function squirt(from,dir,range){for(var k=0;k<6;k++){var s=spray.find(function(q){return !q.live;});if(!s)break;s.live=true;s.life=1.2;s.mesh.visible=true;s.mesh.position.copy(from);s.vel.set(dir.x*range*.9+(Math.random()-.5)*4,8+Math.random()*3,dir.z*range*.9+(Math.random()-.5)*4);}var W=wildfire();var at={x:from.x+dir.x*range,z:from.z+dir.z*range};var n=W?W.extinguish(at,16):0;if(n)c.message('💦 '+n+' tree'+(n>1?'s':'')+' put out!',1200);return n;}
function hose(){if(P.vehicle!==fire.v)return false;if(hoseCool>0)return true;hoseCool=.5;var aim=c.aim(),from=new T.Vector3(2.9,1.9,0);fire.g.updateMatrixWorld();fire.g.localToWorld(from);squirt(from,{x:aim.x,z:aim.z},75);if(c.sfxShot)c.sfxShot();return true;}
function stepPolice(dt,now){var want=wanted()&&playerNearRiver(),px=P.vehicle?P.vehicle.obj.group.position.x:P.x,pz=P.vehicle?P.vehicle.obj.group.position.z:P.z;
  police.forEach(function(pc){var p=pc.g.position;pc.chasing=want;pc.light.material.color.set(want&&Math.floor(now*6)%2?0xff3a3a:0x3a6fff);
    if(want){var dz=pz-p.z,d=Math.hypot(px-p.x,pz-p.z);pc.v+=((Math.abs(dz)<6?0:pc.speed*1.6)-pc.v)*Math.min(1,dt*2);p.z+=Math.sign(dz)*Math.min(Math.abs(dz),pc.v*dt);pc.g.rotation.y=dz>0?-Math.PI/2:Math.PI/2;pc.cool-=dt;
      if(d<28&&pc.cool<=0){pc.cool=2.5;var b=bullets.find(function(q){return !q.live;});if(b){b.live=true;b.life=.6;b.mesh.visible=true;b.mesh.position.set(p.x,p.y+1.6,p.z);var to=new T.Vector3(px-p.x,(P.y+1)-(p.y+1.6),pz-p.z).normalize();b.vel.copy(to).multiplyScalar(70);}c.damage(1,{x:p.x,y:p.y,z:p.z},'🚤 The police boat is shooting — get away from the river!');if(c.sfxShot)c.sfxShot();}}
    else{pc.v+=(pc.speed-pc.v)*Math.min(1,dt*2);p.z+=pc.dir*pc.v*dt;if(p.z>Z2){pc.dir=-1;}if(p.z<Z1){pc.dir=1;}pc.g.rotation.y=pc.dir>0?-Math.PI/2:Math.PI/2;}
    p.x+=(pc.x-p.x)*Math.min(1,dt);p.y=.12+Math.sin(now*2+p.z*.1)*.06;});
  bullets.forEach(function(b){if(!b.live)return;b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;if(b.life<=0){b.live=false;b.mesh.visible=false;}});}
function stepFire(dt,now){hoseCool-=dt;var g=fire.g,W=wildfire();if(P.vehicle===fire.v)return;   /* yours to steer while you drive it */
  // on its own: find the nearest burning tree within reach of the river, steam to its latitude, and spray
  var tgt=null,bd=1e9;if(W&&W.burning()>0)W.burningList().forEach(function(b){if(Math.abs(b.x-RX)>108||b.z<Z1-20||b.z>Z2+40)return;var d=Math.abs(b.z-g.position.z);if(d<bd){bd=d;tgt=b;}});
  if(tgt){var dz=tgt.z-g.position.z;fire.auto.v+=((Math.abs(dz)<4?0:20)-fire.auto.v)*Math.min(1,dt*2);g.position.z+=Math.sign(dz)*Math.min(Math.abs(dz),fire.auto.v*dt);fire.v.theta=dz>0?-Math.PI/2:Math.PI/2;g.rotation.y=fire.v.theta;
    if(Math.abs(dz)<30&&hoseCool<=0){hoseCool=.6;var dir={x:Math.sign(tgt.x-g.position.x)||1,z:0};var from=new T.Vector3(g.position.x,g.position.y+1.9,g.position.z);var range=Math.min(92,Math.abs(tgt.x-g.position.x));squirt(from,dir,range);fire.cannon.rotation.y=dir.x>0?0:Math.PI;}}
  else{fire.auto.v*=Math.exp(-dt);}var sideX=tgt?RX+Math.sign(tgt.x-RX)*15:RX;g.position.x+=(sideX-g.position.x)*Math.min(1,dt*.5);   /* hugs the bank nearest the fire */g.position.y=.12+Math.sin(now*2)*.05;}
function stepSpray(dt){spray.forEach(function(s){if(!s.live)return;s.vel.y-=18*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;if(s.life<=0||s.mesh.position.y<Math.max(c.terrainH(s.mesh.position.x,s.mesh.position.z),0)){s.live=false;s.mesh.visible=false;}});}
function update(dt){if(Math.hypot(P.x-RX,P.z-C.z)>900)return;var now=c.clock();stepPolice(dt,now);stepFire(dt,now);stepSpray(dt);}
function hud(){if(P.vehicle===fire.v){var el=document.getElementById('interaction');if(el){el.textContent='💦 Fire boat · click or F sprays the water cannon where you look · puts out burning trees';el.style.display='block';}return true;}return false;}
return {update:update,hud:hud,shoot:hose,police:police,fire:function(){return fire;},squirt:squirt};
};

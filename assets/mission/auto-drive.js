/* Auto-drive — dictated through the bug box: "can we drive every single vehicle on Boss Island and every single other island".
   Most parked trucks, jeeps and cars around the world were scenery. This module (created last, after every island) finds every
   scene-level vehicle that is not already drivable — a group with a cab, hull or body and at least three wheels — waits six
   seconds to be sure it is really parked (traffic, police cruisers and patrols keep moving), then registers it as a buggy: E rides
   it like any other vehicle, the wheels turn, a pilot sits in the cab, and it fires (tanks a cannon, the rest a machine gun). */
window.createAutoDrive=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,cands=[],ids=[],t=0,done=false;
var BODY=/cab|hull|body|chassis/i,SKIP=/boat|ship|plane|heli|rotor|wing|catapult|wagon|cart|crane|mill|cruiser|police|rider|prison/i,FRONT=/cab|hood|windscreen|nose|bumper/i;   /* cruisers, riders: driven by their own AI; the prison car is part of Boss Island's story */
function wheelish(o){return o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry'&&Math.abs(Math.abs(o.rotation.x)-Math.PI/2)<.25&&o.geometry.parameters.radiusTop<=1.3&&o.geometry.parameters.radiusTop>=.25&&Math.abs(o.geometry.parameters.radiusTop-o.geometry.parameters.radiusBottom)<.01;}
function inV(g){for(var k in c.V){var v=c.V[k];if(v&&v.obj&&v.obj.group===g)return true;}return false;}
(function scan(){c.scene.children.forEach(function(g){if(!g.isGroup||inV(g))return;var names=[],wheels=[],body=null,front=null;g.traverse(function(o){if(o===g)return;if(o.isMesh){var n=o.name||'';names.push(n);if(wheelish(o))wheels.push(o);if(!body&&BODY.test(n))body=o;if(!front&&FRONT.test(n))front=o;}});
  var joined=names.join('|');if(!body||wheels.length<3||SKIP.test(joined)||names.indexOf('Car body')>=0)return;   /* 'Car body' is Pebble Heights traffic: it only drives while you are in the city */cands.push({g:g,wheels:wheels,body:body,front:front||body,x:g.position.x,z:g.position.z,ry:g.rotation.y});});})();
function kindOf(cand){var n=cand.body.name;return /hull/i.test(n)?'tank':/jeep/i.test(n)?'jeep':/cruiser|police/i.test(n)?'police car':/car/i.test(n)?'car':'truck';}
function register(cand,i){var g=cand.g,kind=kindOf(cand);
  // the front is where the cab is: if it sits at negative x, re-hang the model so forward is +x like every other buggy
  var fp=new T.Vector3();cand.front.getWorldPosition(fp);g.worldToLocal(fp);if(fp.x<-.3){var inner=new T.Group();inner.rotation.y=Math.PI;while(g.children.length)inner.add(g.children[0]);g.add(inner);g.rotation.y+=Math.PI;fp.x=-fp.x;fp.z=-fp.z;}
  var size=new T.Box3().setFromObject(g).getSize(new T.Vector3());var pilot=c.buildRanger({rifle:false,suit:0x3b4a33});K.unlit(pilot.group);pilot.group.scale.setScalar(.5);pilot.group.position.set(Math.max(.2,fp.x-.4),Math.max(1.0,size.y*.45),0);pilot.group.visible=false;g.add(pilot.group);
  g.traverse(function(o){o.userData.keep=true;});var id='parked'+(i+1),name=kind.charAt(0).toUpperCase()+kind.slice(1)+' '+(i+1);
  c.V[id]={kind:'buggy',gun:kind==='tank'?'shell':'tracer',auto:true,name:name,obj:{group:g,wheels:cand.wheels,pilot:pilot.group,parts:{},companionSeat:new T.Vector3(Math.max(.2,fp.x-.4),Math.max(1.2,size.y*.5),.9),cockpitEye:new T.Vector3(Math.max(.2,fp.x-.2),Math.max(1.6,size.y*.7),0),cockpitFP:true,maxSpeed:size.x>5.5?16:24,accel:size.x>5.5?7:11,hover:false},theta:g.rotation.y,v:0,enterR:5,springY:g.position.y,springV:0,locked:false};ids.push(id);}
function still(cand){var g=cand.g;return Math.hypot(g.position.x-cand.x,g.position.z-cand.z)<.5&&Math.abs(g.rotation.y-cand.ry)<.05;}
function update(dt){if(done)return;t+=dt;if(t>3&&!cands.checked){cands.checked=true;cands.forEach(function(cand){cand.moved=!still(cand);});}if(t<6)return;done=true;var n=0;cands.forEach(function(cand){var g=cand.g;if(!g.parent||inV(g)||cand.moved||!still(cand))return;register(cand,n++);});}   /* anything that moved at 3 s or 6 s is traffic, not a parked vehicle */
return {update:update,ids:ids,candidates:cands,ready:function(){return done;},force:function(){t=99;update(0);}};
};

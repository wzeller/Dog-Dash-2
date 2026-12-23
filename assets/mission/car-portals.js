/* Car portals — dictated through the bug box: "can we teleport the cars, can there be a portal on every island that you can
   teleport a car into, and then you decide which island you want to go to, then you can transport cars faster".
   Every island with a harbor-map kiosk gets a glowing ring beside it. Drive (or fly) any vehicle into the ring and the harbor map
   opens; pick an island and you arrive there still in your vehicle, parked on that island's portal pad. Expeditions passes the
   kiosk list in and calls arrive() after the travel. */
window.createCarPortals=function(c,spots){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,portals=[],cool=0,pending=null;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
var ringMat=new T.MeshStandardMaterial({color:lin(0x5ad6ff),emissive:lin(0x2aa4ff),emissiveIntensity:1.2,roughness:.4}),padMat=new T.MeshStandardMaterial({color:lin(0x274a6a),roughness:.8}),glowMat=new T.MeshBasicMaterial({color:0x8fe3ff,transparent:true,opacity:.28,side:T.DoubleSide});
function land(x,z){var h=c.terrainH(x,z);return h>1.5?h:null;}
spots.forEach(function(s){var cands=[[s.x+14,s.z],[s.x-14,s.z],[s.x,s.z+14],[s.x,s.z-14],[s.x+14,s.z+14]],pos=null;for(var i=0;i<cands.length&&!pos;i++){var h=land(cands[i][0],cands[i][1]);if(h!==null&&Math.abs(h-c.terrainH(cands[i][0]+4,cands[i][1]))<2&&Math.abs(h-c.terrainH(cands[i][0],cands[i][1]+4))<2)pos={x:cands[i][0],z:cands[i][1],y:h};}
  if(!pos||portals.some(function(q){return Math.hypot(q.x-pos.x,q.z-pos.z)<40;}))return;   /* one ring per neighbourhood: the home base has four kiosks within a stone's throw */
  var g=new T.Group();g.position.set(pos.x,pos.y,pos.z);c.scene.add(g);var pad=new T.Mesh(new T.CylinderGeometry(5.5,5.5,.12,20),padMat);pad.position.y=.06;g.add(pad);var ring=new T.Mesh(new T.TorusGeometry(4.2,.35,10,32),ringMat);ring.position.y=4.6;g.add(ring);var disc=new T.Mesh(new T.CircleGeometry(3.9,24),glowMat);disc.position.y=4.6;g.add(disc);
  [-1,1].forEach(function(sd){K.box('Portal post',[.5,4.8,.5],[sd*4.6,2.4,0],padMat,g);});K.box('Portal sign',[5,.9,.14],[0,8.0,0],padMat,g);g.rotation.y=Math.random()*Math.PI;
  window.createHarborSign&&window.createHarborSign(c,'CAR PORTAL · drive any vehicle through the ring and pick an island on the map · you arrive still driving',pos.x+6,pos.z+6,{width:2.6});portals.push({id:s.id,label:s.label,x:pos.x,z:pos.z,y:pos.y,ring:ring,disc:disc,g:g});});
function at(id){return portals.find(function(p){return p.id===id;});}
function vehiclePos(v){return v.obj.group.position;}
function update(dt){var now=c.clock();cool-=dt;portals.forEach(function(p){p.ring.rotation.y=now*.8;p.disc.material.opacity=.22+Math.sin(now*3)*.08;});
  var v=P.vehicle;if(!v||cool>0||pending||!v.obj||c.mapOpen&&c.mapOpen())return;var q=vehiclePos(v);for(var i=0;i<portals.length;i++){var p=portals[i];if(Math.hypot(q.x-p.x,q.z-p.z)<4.8&&Math.abs(q.y-p.y)<6){pending=v;cool=4;c.message('🌀 Car portal — pick an island on the map and you arrive still driving '+v.name+'.',4000);c.chime();if(c.openMap)c.openMap();return;}}}
function cancel(){pending=null;}
function arrive(id){var v=pending;pending=null;if(!v)return false;var p=at(id),x,z,y;if(p){var a=p.g.rotation.y;x=p.x+Math.cos(a)*9;z=p.z-Math.sin(a)*9;y=c.terrainH(x,z);if(y<1){x=p.x;z=p.z;y=p.y;}}else{x=P.x+6;z=P.z;y=c.terrainH(x,z);if(y<1){x=P.x;z=P.z;y=Math.max(c.terrainH(x,z),0);}}
  var g=v.obj.group;g.position.set(x,y+(v.obj.hover?2:0),z);v.v=0;if(v.springY!==undefined)v.springY=y;if(v.kind==='plane'){v.grounded=true;v.pitch=0;v.roll=0;v.throttle=0;}g.rotation.set(0,v.theta||0,0);cool=5;c.teleportTo(v);c.message('🌀 '+v.name+' came through the portal'+(p?' to '+p.label:'')+'.',3000);return true;}
return {update:update,arrive:arrive,cancel:cancel,pending:function(){return pending;},portals:portals,at:at};
};

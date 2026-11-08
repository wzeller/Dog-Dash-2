/* Level 1: rescue a kidnapped dog from the Rustpaw gang's truck with the Ranger ATV in Lantern City. */
window.createDogRescueLevel=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.COLOSSUS_ISLE,city=C.city,state='idle',active=false,timer=0,truckDistance=0,gang=[];
var orange=K.mat(0xffa64a),dark=K.mat(0x1d2a3a),rubber=K.mat(0x22252b,{roughness:.95}),steel=K.mat(0x727e8c,{metalness:.5,roughness:.4}),rust=K.mat(0x8a2e2e),bandana=K.mat(0xc8352b);
// Ranger ATV: fat tyres on steerable carriers, a rear rack sized for a dog.
function buildBoxATV(){var g=new T.Group();g.name='Ranger ATV';g.rotation.order='YZX';
  K.box('ATV body',[2.4,.5,1.2],[0,.72,0],orange,g);K.box('ATV seat',[1.1,.3,.7],[-.3,1.1,0],dark,g);K.box('ATV front rack',[.8,.08,1.1],[1.25,1.02,0],dark,g);K.box('ATV rear rack',[1,.08,1.15],[-1.15,1.02,0],dark,g);
  K.box('Handlebar stem',[.12,.5,.12],[.85,1.25,0],steel,g);K.box('Handlebar',[.1,.1,1.1],[.85,1.5,0],steel,g);K.box('Headlight',[.12,.25,.4],[1.22,.85,0],K.mat(0xfff1c8,{emissive:0xffd27a,emissiveIntensity:.8}),g);
  var wheels=[[.85,.75],[.85,-.75],[-.85,.75],[-.85,-.75]].map(function(p){var carrier=new T.Group();carrier.position.set(p[0],.45,p[1]);g.add(carrier);var steer=new T.Group();carrier.add(steer);var spin=new T.Group();steer.add(spin);var tyre=new T.Mesh(new T.CylinderGeometry(.45,.45,.42,14),rubber);tyre.rotation.x=Math.PI/2;tyre.castShadow=true;spin.add(tyre);var hub=new T.Mesh(new T.CylinderGeometry(.2,.2,.46,8),steel);hub.rotation.x=Math.PI/2;spin.add(hub);carrier.userData.spin=spin;carrier.userData.steer=steer;carrier.userData.restHeight=.45;return carrier;});
  var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.scale.setScalar(.8);pilot.group.position.set(-.3,1.05,0);pilot.group.visible=false;g.add(pilot.group);
  return {group:g,wheels:wheels,pilot:pilot.group,parts:{},companionSeat:new T.Vector3(-1.15,1.08,.34)};}
// The Blender-built quad carries a seated rider; the box model above is only a fallback if its asset is missing.
function buildATV(){var model=window.createDogDashATV&&window.createDogDashATV(T,c.env);if(!model)return buildBoxATV();model.group.name='Ranger ATV';model.group.rotation.order='YZX';
  var rider=c.buildRanger({suit:0x3ea8c8,rifle:false});K.unlit(rider.group);rider.group.position.set(-.34,.16,0);rider.group.scale.setScalar(.8);rider.group.rotation.z=-.26;rider.limbs.legs.forEach(function(l){l.rotation.z=.62;l.position.z*=2.5;});rider.limbs.arms.forEach(function(l){l.rotation.z=1.5;l.scale.y=1.15;l.position.z*=1.5;});rider.group.visible=false;model.group.add(rider.group);model.pilot=rider.group;return model;}
var atv=buildATV(),dogSeat=atv.blenderModel?{x:-.98,y:.93,z:.2}:{x:-1.15,y:1.06,z:-.34};atv.group.position.set(C.square.x+8,city.y,C.square.z-8);c.scene.add(atv.group);
c.V.atv={kind:'buggy',obj:atv,theta:Math.PI/2,v:0,name:'Ranger ATV',enterR:4,springY:city.y,springV:0};
// The villain's truck, its caged passenger and the gang loitering by the garage.
var truck=new T.Group();truck.name='Rustpaw truck';c.scene.add(truck);
K.box('Truck cab',[2.2,2,2.2],[1.3,1.6,0],rust,truck);K.box('Windscreen',[.1,.9,1.8],[2.36,2.05,0],K.mat(0x86ccdf,{metalness:.5,roughness:.2}),truck);K.box('Truck chassis',[5.2,.5,2.2],[0,.6,0],dark,truck);K.box('Truck bed',[3.4,.2,2.2],[-1.4,.95,0],steel,truck);
for(var k=0;k<4;k++)[-1,1].forEach(function(s){K.box('Cage bar',[.08,1.4,.08],[-2.7+k*.9,1.75,s*1],steel,truck);});K.box('Cage roof',[3,.08,2.1],[-1.4,2.45,0],steel,truck);
var truckWheels=[[1.6,1.15],[1.6,-1.15],[-1.7,1.15],[-1.7,-1.15]].map(function(p){var w=new T.Mesh(new T.CylinderGeometry(.55,.55,.5,14),rubber);w.rotation.x=Math.PI/2;w.position.set(p[0],.55,p[1]);truck.add(w);return w;});
var villain=c.buildRanger({rifle:false,suit:0x24202b});K.unlit(villain.group);villain.group.scale.setScalar(.7);villain.group.position.set(1.3,.7,0);truck.add(villain.group);K.box('Villain hat',[.9,.15,.9],[1.3,2.55,0],dark,truck);
var pepper=K.pup(0,0,0,0xd9a066);pepper.group.scale.setScalar(.75);truck.add(pepper.group);pepper.group.position.set(-1.4,1.05,0);
var loop=C.loop,lengths=[],total=0;for(var i=0;i<loop.length;i++){var a=loop[i],b=loop[(i+1)%loop.length],n=Math.hypot(b[0]-a[0],b[1]-a[1]);lengths.push(n);total+=n;}
function placeTruck(){var left=truckDistance%total,i=0;while(i<lengths.length-1&&left>lengths[i])left-=lengths[i++];var a=loop[i],b=loop[(i+1)%loop.length],t=left/lengths[i],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;truck.position.set(x,c.terrainH(x,z),z);truck.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);}
function parkTruck(){truck.position.set(C.garage.x,city.y,C.garage.z-9);truck.rotation.y=Math.PI/2;}
[[C.garage.x-12,C.garage.z-2],[C.garage.x-6,C.garage.z-14],[C.garage.x+4,C.garage.z-16],[C.square.x+20,C.square.z+16],[C.square.x-18,C.square.z-14]].forEach(function(p,i){var n=c.buildRanger({rifle:false,suit:0x2b1f33});K.unlit(n.group);n.group.position.set(p[0],city.y,p[1]);n.group.name='Rustpaw gang '+(i+1);c.scene.add(n.group);K.box('Gang bandana',[.72,.18,.72],[0,2.55,0],bandana,n.group);gang.push({group:n.group,home:{x:p[0],z:p[1]},phase:i});});
parkTruck();
function inCity(){return Math.abs(P.x-city.x)<city.w/2+60&&Math.abs(P.z-city.z)<city.d/2+60;}
function onATV(){return P.vehicle===c.V.atv;}
function attachPepper(parent,x,y,z,scale){parent.add(pepper.group);pepper.group.position.set(x,y,z);pepper.group.rotation.set(0,0,0);pepper.group.scale.setScalar(scale);}
function parkATV(){var v=c.V.atv,x=C.square.x+8,z=C.square.z-8;if(P.vehicle===v||Math.hypot(atv.group.position.x-C.square.x,atv.group.position.z-C.square.z)<60)return;atv.group.position.set(x,city.y,z);v.theta=Math.PI/2;v.v=0;v.springY=city.y;v.springV=0;atv.group.rotation.set(0,v.theta,0);}
function start(){active=true;if(state!=='done')parkATV();if(state==='idle'){state='chase';truckDistance=0;}c.message(state==='chase'?'The Rustpaw truck is circling the city with Pepper caged in the back! Grab the Ranger ATV by the fountain and catch it.':state==='return'?'Pepper is on your rack — drive to the kennel north of the square.':'Level 1 is complete. The city is peaceful; more levels are coming.',7000);}
function update(dt){if(onATV()){document.getElementById('mode').textContent='ATV';if(atv.handlebars){var k=c.input(),turn=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);atv.handlebars.rotation.y+=(-turn*.5-atv.handlebars.rotation.y)*Math.min(1,dt*10);}}
  if(!active){return;}
  if(state==='chase'){truckDistance+=15*dt;placeTruck();truckWheels.forEach(function(w){w.rotation.z-=15*dt/.55;});pepper.tail.rotation.y=Math.sin(c.clock()*12)*.6;
    var d=Math.hypot(atv.group.position.x-truck.position.x,atv.group.position.z-truck.position.z);
    if(onATV()&&d<8.5){timer+=dt;if(timer>1){state='return';timer=0;attachPepper(atv.group,dogSeat.x,dogSeat.y,dogSeat.z,.5);c.chime();c.message('Pepper leaps onto your rack! The villain screeches to a halt. Take Pepper home to the kennel by the square.',6500);}}else timer=Math.max(0,timer-dt*2);}
  if(state==='return'){pepper.tail.rotation.y=Math.sin(c.clock()*12)*.6;if(Math.hypot(P.x-C.kennel.x,P.z-C.kennel.z)<7){state='done';c.scene.attach(pepper.group);pepper.group.position.set(C.kennel.x,city.y,C.kennel.z+.3);pepper.group.rotation.set(0,-Math.PI/2,0);pepper.group.scale.setScalar(.75);c.heal(5);c.chime();c.message('Level 1 complete! Pepper is safe at home. More levels are on the way — keep exploring Colossus Isle.',8000);}}
  gang.forEach(function(m,i){var p=m.group.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz),hunting=state!=='done'&&P.mode==='foot'&&!c.isDown()&&!(c.stealth&&c.stealth())&&d<16&&Math.abs(P.y-p.y)<4;
    if(hunting){if(d>1.6){var q={x:p.x+dx/d*3*dt,z:p.z+dz/d*3*dt};c.collide(q,.4,p.y+.2,p.y+1.7);p.x=q.x;p.z=q.z;}else c.damage(1,p);m.group.rotation.y=Math.atan2(-dz,dx);}
    else{var t=c.clock()*.4+i,hx=m.home.x+Math.sin(t)*3,hz=m.home.z+Math.cos(t*.7)*3;p.x+=(hx-p.x)*Math.min(1,dt);p.z+=(hz-p.z)*Math.min(1,dt);}p.y=c.terrainH(p.x,p.z);});
}
function hud(){if(!active||!inCity())return false;document.getElementById('journey-title').textContent='Level 1 · The kidnapped dog';document.getElementById('bearing-label').textContent=state==='chase'?'Catch the truck on the ATV · '+Math.round(Math.hypot(P.x-truck.position.x,P.z-truck.position.z))+' m':state==='return'?'Bring Pepper to the kennel · '+Math.round(Math.hypot(P.x-C.kennel.x,P.z-C.kennel.z))+' m':'Level complete · Explore the city';document.getElementById('friend-mood').textContent=state==='done'?'Pepper is home':'Rustpaw gang roams on foot · The ATV outruns them';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;var el=document.getElementById('interaction');el.textContent=onATV()?(state==='chase'?'Pull alongside the truck and hold on':'E · Get off at the kennel'):P.mode!=='foot'?'E · Get out':Math.hypot(P.x-atv.group.position.x,P.z-atv.group.position.z)<4?'E · Ride the Ranger ATV':c.freePrompt()||'Find the ATV by the fountain';el.hidden=!el.textContent;return true;}
function setActive(v){active=v;if(!v&&state==='chase')parkTruck();if(v&&state==='chase')placeTruck();}
function save(){return {state:state,distance:truckDistance};}
function restore(s){if(!s)return;state=['idle','chase','return','done'].indexOf(s.state)>=0?s.state:'idle';truckDistance=Number(s.distance)||0;if(state==='return')attachPepper(atv.group,dogSeat.x,dogSeat.y,dogSeat.z,.5);if(state==='done'){c.scene.attach(pepper.group);pepper.group.position.set(C.kennel.x,city.y,C.kennel.z+.3);pepper.group.rotation.set(0,-Math.PI/2,0);pepper.group.scale.setScalar(.75);}}
return {start:start,setActive:setActive,update:update,hud:hud,save:save,restore:restore,state:function(){return state;},active:function(){return active;},truck:truck,atv:atv,gang:gang,checkpoint:function(){return {x:C.square.x,z:C.square.z+10};}};
};

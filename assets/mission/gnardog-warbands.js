/* Gnardog warbands: the enemy finally has wheels, keels and wings. A war camp by Homecoming Harbor builds Fang Riders (spiked war buggies
   with a driver and a bolt-throwing gunner), Fang Cutters (spiked gunboats) and Howler Wings (bat-winged gliders). They patrol the
   homeland, and every few minutes the cutters ferry riders across the strait to raid the home island's north beach while the wings dive
   on you. Everything can be wrecked — bombs, shells, your custom gun and car, the fleets' tanks — and the camp rebuilds in time. */
window.WARBANDS={camp:{x:-772,z:-392},mooring:[{x:-740,z:-262},{x:-712,z:-242},{x:-684,z:-224}],yard:[{x:-790,z:-408},{x:-782,z:-400},{x:-774,z:-392},{x:-792,z:-396}],
  route:[{x:-700,z:-280},{x:-300,z:-430},{x:60,z:-420},{x:150,z:-372}],beach:{x:150,z:-336},firstRaid:240,between:360,raidLength:110,
  max:{rider:4,boat:3,wing:3}};
window.createGnardogWarbands=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,W=window.WARBANDS,H=window.GNARDOG_HOMELAND,units=[],bolts=[],puffs=[],kills=0,raid=null,nextRaidAt=W.firstRaid,warned=false,introShown=false,armed=true;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.8},o||{}));}
var rust=mat(0x6a3f2a,{metalness:.4,roughness:.7}),iron=mat(0x3a3f44,{metalness:.7,roughness:.4}),bone=mat(0xe8dcc0,{roughness:.6}),rubber=mat(0x1e2126,{roughness:.95}),sail=mat(0x3a2a30,{roughness:.9}),hide=mat(0x7a5a3a,{roughness:.9}),eye=new T.MeshStandardMaterial({color:0xff6a1a,emissive:0xff5a10,emissiveIntensity:2.4});
function box(name,w,h,d,x,y,z,m,parent){var o=K.box(name,[w,h,d],[x,y,z],m,parent);return o;}
function dog(parent,x,y,z,s,ry){var d=c.buildGnardog({color:0x4a4e6a,dark:0x2a2c40,scale:1});d.group.scale.setScalar(s);d.group.position.set(x,y,z);d.group.rotation.y=ry||0;parent.add(d.group);return d;}
function spikes(parent,n,x0,x1,y,z,s){for(var i=0;i<n;i++){var sp=new T.Mesh(new T.ConeGeometry(.12*s,.6*s,5),bone);sp.position.set(x0+(x1-x0)*i/Math.max(1,n-1),y,z);sp.rotation.z=z>0?-.9:.9;parent.add(sp);}}
// ── Models ──
function buildRider(){var g=new T.Group();g.rotation.order='YZX';box('Rider hull',3.6,.8,2,0,.95,0,rust,g);box('Rider bed',1.6,.5,1.8,-.6,1.5,0,rust,g);box('Rider ram',.5,.9,2.4,2.0,.9,0,iron,g);spikes(g,4,1.6,2.3,1.45,.9,1);spikes(g,4,1.6,2.3,1.45,-.9,1);
  box('Skull totem',.5,.5,.5,-1.6,2.1,0,bone,g);var wheels=[[1.25,1.05],[1.25,-1.05],[-1.25,1.05],[-1.25,-1.05]].map(function(p){var w=new T.Mesh(new T.CylinderGeometry(.6,.6,.5,12),rubber);w.rotation.x=Math.PI/2;w.position.set(p[0],.6,p[1]);g.add(w);var hub=new T.Mesh(new T.CylinderGeometry(.25,.25,.56,8),iron);hub.rotation.x=Math.PI/2;w.add(hub);return w;});
  var driver=dog(g,-.1,1.25,.45,.42,0),gunner=dog(g,-.9,1.75,-.4,.42,0);var gun=box('Bolt thrower',1.4,.14,.14,-.2,2.45,-.4,iron,g);
  return {group:g,wheels:wheels,dogs:[driver,gunner],gun:gun,muzzle:new T.Vector3(.5,2.45,-.4)};}
function buildBoat(){var g=new T.Group();g.rotation.order='YZX';box('Cutter hull',8,1.2,2.6,0,.6,0,rust,g);box('Cutter bow',1.6,1.2,1.6,4.4,.6,0,rust,g).rotation.y=Math.PI/4;box('Cutter deck',7.6,.16,2.4,0,1.25,0,hide,g);box('Cutter ram',1.2,.6,.6,5.2,.7,0,iron,g);
  spikes(g,6,-3,3,1.5,1.35,1.2);spikes(g,6,-3,3,1.5,-1.35,1.2);box('Mast',.16,5,.16,-1,3.8,0,iron,g);var banner=box('Skull banner',1.8,1.2,.05,-.1,5.4,0,sail,g);box('Banner skull',.4,.4,.08,-.1,5.4,.03,bone,g);
  var dogs=[dog(g,1.2,1.3,0,.5,0),dog(g,-2.4,1.3,0,.5,0)];var gun=box('Deck bolt thrower',1.6,.16,.16,2.8,2.2,0,iron,g);
  return {group:g,dogs:dogs,banner:banner,gun:gun,muzzle:new T.Vector3(3.6,2.2,0)};}
function buildWing(){var g=new T.Group();g.rotation.order='YZX';box('Wing body',2.6,.5,.6,0,0,0,hide,g);[-1,1].forEach(function(s){var w=box('Bat wing',1.6,.06,3.4,-.3,.1,s*1.9,sail,g);w.rotation.x=s*.25;for(var k=0;k<3;k++)box('Wing bone',1.2-k*.3,.1,.1,-.2,.14,s*(.8+k*1.0),bone,g);});
  box('Wing tail',1.2,.08,.9,-1.6,.05,0,sail,g);var rider=dog(g,.1,.25,0,.36,0);var pr=new T.Mesh(new T.ConeGeometry(.3,.6,6),iron);pr.rotation.z=-Math.PI/2;pr.position.set(1.5,0,0);g.add(pr);
  return {group:g,dogs:[rider],muzzle:new T.Vector3(1.4,-.1,0)};}
// ── Units ──
function spawn(kind,i){var m=kind==='rider'?buildRider():kind==='boat'?buildBoat():buildWing(),u={kind:kind,m:m,hp:kind==='rider'?6:kind==='boat'?10:3,maxHp:kind==='rider'?6:kind==='boat'?10:3,x:0,z:0,y:0,theta:0,speed:0,phase:i*1.3,state:'patrol',cool:2+i,wreck:0,respawnAt:0,index:i,alive:true};
  home(u);m.group.position.set(u.x,u.y,u.z);m.group.rotation.set(0,u.theta,0);c.scene.add(m.group);units.push(u);
  /* every rider and cutter can be taken over (a request): a hidden ranger pilot; the crew stops while you drive and carries on from wherever you leave it */
  var CR=c.citadelRef&&c.citadelRef();if(CR&&kind==='rider'){var key='warband_rider_'+i,pil=CR.ranger(.45,.6,1.3,.45);m.group.add(pil.group);m.wheels.forEach(function(w){w.userData.restHeight=.6;});c.V[key]={kind:'buggy',gun:'tracer',obj:{group:m.group,wheels:m.wheels,pilot:pil.group,parts:{},companionSeat:new T.Vector3(-.9,1.9,-.4),cockpitEye:new T.Vector3(.4,2.0,.45),cockpitFP:true,maxSpeed:26,accel:12,hover:false},theta:u.theta,v:0,name:'Fang Rider '+(i+1),enterR:5,springY:u.y,springV:0,locked:false};u.key=key;}
  else if(CR&&kind==='boat'){var bkey='warband_cutter_'+i,bpil=CR.ranger(.55,-1.2,1.5,0);m.group.add(bpil.group);c.V[bkey]={kind:'ship',gun:'tracer',obj:{group:m.group,pilot:bpil.group,cockpitEye:new T.Vector3(-1,3.2,0),companionSeat:new T.Vector3(-3,1.6,0),companionScale:.55,camDist:16,camLift:2,drive:CR.shipDrive(m.group,bkey,30),moor:function(){},exitSpot:function(){var r=c.fwd(c.V[bkey].theta-Math.PI/2),q=m.group.position;return {x:q.x+r.x*3,y:q.y-.9,z:q.z+r.z*3};}},theta:u.theta,v:0,name:'Fang Cutter '+(i+1),enterR:7};u.key=bkey;}
  return u;}
function home(u){if(u.key&&c.citadelRef)c.citadelRef().lockKey(u.key,false);if(u.kind==='rider'){var y=W.yard[u.index%W.yard.length];u.x=y.x;u.z=y.z;u.theta=-Math.PI/2;u.y=c.terrainH(u.x,u.z);u.ring=Math.random()*Math.PI*2;}
  else if(u.kind==='boat'){var mo=W.mooring[u.index%W.mooring.length];u.x=mo.x;u.z=mo.z;u.theta=Math.PI/2;u.y=.3;u.phase=Math.random()*Math.PI*2;}
  else{u.phase=u.index*2.1;u.x=H.x+Math.cos(u.phase)*(H.rx*.7);u.z=H.z+Math.sin(u.phase)*(H.rz*.7);u.y=c.terrainH(u.x,u.z)+55;u.theta=u.phase+Math.PI/2;}
  u.state='patrol';u.hp=u.maxHp;u.alive=true;u.wreck=0;u.m.group.visible=true;u.m.group.rotation.set(0,u.theta,0);}
for(var i=0;i<W.max.rider;i++)spawn('rider',i);for(var i=0;i<W.max.boat;i++)spawn('boat',i);for(var i=0;i<W.max.wing;i++)spawn('wing',i);
// the war camp: a palisade, skull totems, a forge glow and the yard markings beside Homecoming Harbor
(function camp(){var y=c.terrainH(W.camp.x,W.camp.z);for(var i=0;i<14;i++){var a=i/14*Math.PI*2;if(Math.abs(Math.sin(a))<.25&&Math.cos(a)>0)continue;var px=W.camp.x+Math.cos(a)*22,pz=W.camp.z+Math.sin(a)*18;box('Palisade stake',.5,3.6+(i%3)*.5,.5,px,c.terrainH(px,pz)+1.8,pz,hide);c.colliders.push({x1:px-.3,x2:px+.3,y1:c.terrainH(px,pz),y2:c.terrainH(px,pz)+4,z1:pz-.3,z2:pz+.3});}
  [[W.camp.x-14,W.camp.z-8],[W.camp.x+10,W.camp.z+9]].forEach(function(p){var ty=c.terrainH(p[0],p[1]);box('Totem pole',.5,5,.5,p[0],ty+2.5,p[1],hide);box('Totem skull',.9,.9,.9,p[0],ty+5.3,p[1],bone);var ey=box('Totem eyes',.95,.2,.3,p[0]+.4,ty+5.4,p[1],eye);});
  box('War forge',4,2.4,3,W.camp.x+2,y+1.2,W.camp.z-2,iron);box('Forge glow',3.6,.6,2.6,W.camp.x+2,y+2.5,W.camp.z-2,new T.MeshStandardMaterial({color:0xff7a20,emissive:0xff5a10,emissiveIntensity:1.6}));c.colliders.push({x1:W.camp.x,x2:W.camp.x+4,y1:y,y2:y+2.6,z1:W.camp.z-3.5,z2:W.camp.z-.5});
  W.yard.forEach(function(p){box('Yard mark',4.4,.05,2.8,p.x,c.terrainH(p.x,p.z)+.06,p.z,mat(0x4a2a1a));});window.createHarborSign(c,'GNARDOG WAR CAMP · Fang Riders, Fang Cutters and Howler Wings are built here · they raid Pebble Cove',W.camp.x+16,W.camp.z-14,{width:6});})();
// ── Bolts (their weapon) and blast puffs ──
var boltGeo=new T.BoxGeometry(1.2,.08,.08),boltMat=new T.MeshBasicMaterial({color:0xff8a3a});for(var i=0;i<30;i++){var bm=new T.Mesh(boltGeo,boltMat);bm.visible=false;c.scene.add(bm);bolts.push({mesh:bm,vel:new T.Vector3(),live:false,life:0});}
for(var i=0;i<8;i++){var pm=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthWrite:false}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false,r:1});}
function puff(p,r){var b=puffs.find(function(q){return !q.live;})||puffs[0];b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(.3);}
function playerPos(){if(P.vehicle)return P.vehicle.obj.group.position;return {x:P.x,y:P.y+1,z:P.z};}
function fireBolt(u,speed){var b=bolts.find(function(q){return !q.live;});if(!b)return;u.m.group.updateWorldMatrix(true,false);var from=u.m.muzzle.clone().applyMatrix4(u.m.group.matrixWorld),t=playerPos(),d=new T.Vector3(t.x-from.x,(t.y+.8)-from.y,t.z-from.z),dist=d.length();d.normalize();d.x+=(Math.random()-.5)*.06;d.z+=(Math.random()-.5)*.06;
  b.live=true;b.life=Math.min(2.2,dist/speed+.4);b.mesh.visible=true;b.mesh.position.copy(from);b.vel.copy(d).multiplyScalar(speed);b.mesh.lookAt(from.clone().add(d));b.mesh.rotateY(Math.PI/2);}
function stepBolts(dt){bolts.forEach(function(b){if(!b.live)return;b.vel.y-=5*dt;b.life-=dt;var p=b.mesh.position,n=Math.max(1,Math.ceil(b.vel.length()*dt)),hit=b.life<=0;for(var k=0;k<n&&!hit;k++){p.addScaledVector(b.vel,dt/n);if(p.y<=Math.max(c.terrainH(p.x,p.z),0)+.1)hit=true;var t=playerPos();if(Math.hypot(p.x-t.x,p.z-t.z)<(P.vehicle?2.6:1.1)&&Math.abs(p.y-t.y-.6)<2.2){hit=true;c.damage(1,{x:p.x,z:p.z},'A Gnardog bolt hits you!');}}if(hit){b.live=false;b.mesh.visible=false;}});
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.4)));b.mesh.material.opacity=Math.max(0,.9-b.t*2);if(b.t>.45){b.live=false;b.mesh.visible=false;}});}
// ── Damage from the world: bombs, shells, bullets, the fleets' guns ──
function hurt(u,n){if(!u.alive)return;u.hp-=n;u.flash=.3;if(u.hp<=0)wreck(u);}
function wreck(u){if(u.key&&c.citadelRef)c.citadelRef().lockKey(u.key,true);u.alive=false;u.state='wreck';u.wreck=20;u.respawnAt=c.clock()+90;kills++;puff(u.m.group.position.clone(),u.kind==='boat'?3:2);c.bomb&&c.demolish&&c.demolish({x:u.x,y:u.y,z:u.z},1);c.message('💥 '+({rider:'Fang Rider',boat:'Fang Cutter',wing:'Howler Wing'})[u.kind]+' wrecked! ('+kills+' warband kills)',2200);c.chime();}
function bomb(p,r){var any=false;units.forEach(function(u){if(!u.alive)return;var d=Math.hypot(p.x-u.x,p.z-u.z);if(d<r+2.5&&Math.abs((p.y||u.y)-u.y)<(u.kind==='wing'?8:14)){hurt(u,r>=4?6:r>=2?3:1);any=true;}});return any;}
// ── Raids ──
function startRaid(){if(raid)return;raid={t:0,landed:false,boats:[],riders:[],wings:[]};var nb=0;units.forEach(function(u){if(u.kind==='boat'&&u.alive&&nb<2){u.state='sortie';u.leg=0;u.cargo=[];raid.boats.push(u);nb++;}});
  var nr=0;units.forEach(function(u){if(u.kind==='rider'&&u.alive&&nr<4&&raid.boats.length){u.state='aboard';u.carrier=raid.boats[nr%raid.boats.length];u.carrier.cargo.push(u);u.m.group.visible=false;raid.riders.push(u);nr++;}});
  units.forEach(function(u){if(u.kind==='wing'&&u.alive&&raid.wings.length<2){u.state='sortie';raid.wings.push(u);}});
  c.message('📯 GNARDOG WAR HORNS! Fang Cutters are crossing the strait with riders for Pebble Cove\'s north beach. Get your gun, a car, or the fleets.',7000);c.chime();}
function endRaid(){if(!raid)return;raid.riders.forEach(function(u){if(u.alive){u.state='retreat';}});raid.boats.forEach(function(u){if(u.alive){u.state='home';u.leg=W.route.length-1;}});raid.wings.forEach(function(u){if(u.alive)u.state='patrol';});raid=null;nextRaidAt=c.clock()+W.between;c.message('The raiders fall back across the strait. Next raid in a few minutes.',3500);}
function playerOnHome(){return Math.hypot(P.x,P.z)<460&&P.y<120&&!(c.gunAllowed&&!c.gunAllowed());}
function steer(u,x,z,speed,dt,turn){var dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz);if(d<.3)return 0;var want=Math.atan2(-dz,dx),err=Math.atan2(Math.sin(want-u.theta),Math.cos(want-u.theta));u.theta+=Math.max(-turn*dt,Math.min(turn*dt,err));var f=c.fwd(u.theta),step=Math.min(d,speed*dt);u.x+=f.x*step;u.z+=f.z*step;u.speed=step/Math.max(dt,1e-6);return d-step;}
function update(dt){var now=c.clock(),pp=playerPos(),nearHome=Math.hypot((P.x-H.x)/H.rx,(P.z-H.z)/H.rz)<1.3;
  if(!introShown&&nearHome&&Math.hypot(P.x-W.camp.x,P.z-W.camp.z)<120){introShown=true;c.message('The Gnardog war camp: riders, cutters and wings. They are not friendly. Every few minutes they raid Pebble Cove\'s north beach.',6000);}
  if(armed&&!raid&&now>=nextRaidAt&&playerOnHome()){startRaid();}else if(!raid&&now>=nextRaidAt-20&&!warned&&playerOnHome()){warned=true;c.message('📯 War horns echo from the Gnardog homeland…',3000);}
  if(raid){raid.t+=dt;if((raid.landed?raid.t>W.raidLength:raid.t>240)||(raid.landed&&!raid.riders.some(function(u){return u.alive&&u.state==='hunt';})&&!raid.wings.some(function(u){return u.alive&&u.state==='sortie';})))endRaid();if(raid)warned=false;}
  var battle=c.battleRef&&c.battleRef(),inBattle=battle&&battle.active();
  units.forEach(function(u){var g=u.m.group;u.cool-=dt;if(u.flash>0){u.flash-=dt;}
    if(u.state==='wreck'){u.wreck-=dt;g.rotation.z=Math.max(-1.2,g.rotation.z-dt*2);if(u.kind==='wing'){u.y=Math.max(c.terrainH(u.x,u.z)+.5,u.y-14*dt);g.position.y=u.y;}if(u.wreck<=0)g.visible=false;if(now>=u.respawnAt)home(u);if(!g.visible)return;g.rotation.y=u.theta;return;}
    if(u.state==='aboard'){return;}
    if(u.key&&P.vehicle===c.V[u.key]){if(!u.ridden){u.ridden=true;u.state='patrol';}return;}if(u.ridden){u.ridden=false;u.x=g.position.x;u.z=g.position.z;u.theta=g.rotation.y;u.y=g.position.y;}   /* yours while you drive it; the crew carries on from there */
    var d=Math.hypot(pp.x-u.x,pp.z-u.z);
    if(u.kind==='rider'){
      if(u.state==='patrol'){u.ring+=dt*9/70;var tx=H.roads[0][0]+Math.cos(u.ring)*0,tz=0;var road=H.roads,k=Math.floor((u.ring/(Math.PI*2))*(road.length-1))%(road.length-1),a=road[k],b=road[k+1],t=(u.ring/(Math.PI*2))*(road.length-1)-k;tx=a[0]+(b[0]-a[0])*t;tz=a[1]+(b[1]-a[1])*t;steer(u,tx,tz,9,dt,1.6);
        if(d<60&&nearHome&&!c.stealth()&&P.y<u.y+30){u.state='hunt';u.huntHome=false;}}
      else if(u.state==='hunt'){if(d>4){steer(u,pp.x,pp.z,14,dt,1.8);}else{u.speed*=.5;}
        if(d<3.6&&u.cool<=0){u.cool=1.6;c.damage(1,{x:u.x,z:u.z},'Rammed by a Fang Rider!');if(P.vehicle){P.vehicle.v=(P.vehicle.v||0)*.3;}u.x-=c.fwd(u.theta).x*2;u.z-=c.fwd(u.theta).z*2;}
        else if(d>8&&d<48&&u.cool<=0&&!c.stealth()){u.cool=1.9;fireBolt(u,42);}
        if(c.stealth()||d>220||c.isDown()){u.state=raid&&raid.riders.indexOf(u)>=0?'hunt':'patrol';if(d>220)u.state=raid&&raid.riders.indexOf(u)>=0?'hunt':'patrol';}
        if(raid&&raid.riders.indexOf(u)>=0&&d>220){steer(u,pp.x,pp.z,14,dt,1.8);}}
      else if(u.state==='retreat'){var left=steer(u,W.beach.x,W.beach.z,14,dt,1.8);if(left<4){u.state='aboard';g.visible=false;u.respawnAt=now+30;u.alive=false;u.state='wreck';u.wreck=0;g.visible=false;}}
      var ty=c.terrainH(u.x,u.z);if(ty<-1&&u.state!=='aboard'){u.x-=c.fwd(u.theta).x*u.speed*dt;u.z-=c.fwd(u.theta).z*u.speed*dt;u.theta+=Math.PI*.6;ty=c.terrainH(u.x,u.z);}
      g.position.set(u.x,Math.max(ty,0),u.z);g.rotation.set(0,u.theta,u.flash>0?Math.sin(now*40)*.08:0);u.m.wheels.forEach(function(w){w.rotation.z-=u.speed*dt/.6;});u.m.dogs.forEach(function(dg,i){dg.tail.rotation.x=Math.sin(now*6+i)*.4;dg.head.rotation.z=u.state==='hunt'?-.2:0;});if(u.state==='hunt')u.m.gun.rotation.y=Math.atan2(-(pp.z-u.z),pp.x-u.x)-u.theta;}
    else if(u.kind==='boat'){
      if(u.state==='patrol'){u.phase+=dt*8/260;var mo=W.mooring[u.index%W.mooring.length];steer(u,mo.x+Math.cos(u.phase)*60,mo.z+Math.sin(u.phase)*40+40,8,dt,.8);}
      else if(u.state==='sortie'){var wp=W.route[u.leg],leftB=steer(u,wp.x,wp.z,16,dt,.9);if(leftB<6){u.leg++;if(u.leg>=W.route.length){u.state='landed';u.landT=0;if(raid&&!raid.landed){raid.landed=true;raid.t=0;}u.cargo.forEach(function(r,i){r.state='hunt';r.alive=true;r.x=W.beach.x+(i%2?6:-6);r.z=W.beach.z+2-i*3;r.y=c.terrainH(r.x,r.z);r.m.group.visible=true;r.theta=Math.PI/2;r.m.group.position.set(r.x,r.y,r.z);});u.cargo=[];c.message('⚠ Fang Riders are landing on the north beach!',4000);}}}
      else if(u.state==='landed'){u.landT+=dt;var wantB=Math.atan2(-(pp.z-u.z),pp.x-u.x);u.theta+=Math.atan2(Math.sin(wantB-u.theta),Math.cos(wantB-u.theta))*Math.min(1,dt);u.speed=0;if(!raid)u.state='home';}
      else if(u.state==='home'){var wq=W.route[Math.max(0,u.leg)],leftH=steer(u,wq.x,wq.z,16,dt,.9);if(leftH<6){u.leg--;if(u.leg<0){u.state='patrol';}}}
      if(d<70&&u.cool<=0&&!c.stealth()&&(u.state!=='patrol'||nearHome)){u.cool=2.4;fireBolt(u,38);}
      g.position.set(u.x,c.waveH(u.x,u.z,now)*.5+.2,u.z);g.rotation.set(Math.sin(now*1.2+u.phase)*.03,u.theta,Math.sin(now*.9+u.phase)*.04);u.m.banner.rotation.y=Math.sin(now*3)*.3;u.m.dogs.forEach(function(dg,i){dg.tail.rotation.x=Math.sin(now*5+i)*.4;});u.m.gun.rotation.y=Math.atan2(-(pp.z-u.z),pp.x-u.x)-u.theta;}
    else{ // wings
      var alt=c.terrainH(H.x,H.z)+55;
      if(u.state==='patrol'){u.phase+=dt*26/(H.rx*.7);var tx=H.x+Math.cos(u.phase)*(H.rx*.7),tz=H.z+Math.sin(u.phase)*(H.rz*.7);steer(u,tx,tz,26,dt,1.2);u.y+=(alt-u.y)*Math.min(1,dt);if(d<160&&nearHome&&!c.stealth()){u.state='sortie';}}
      else if(u.state==='sortie'){if(d>40){steer(u,pp.x,pp.z,34,dt,1.4);u.y+=((Math.max(pp.y,c.terrainH(pp.x,pp.z))+26)-u.y)*Math.min(1,dt*1.2);u.dive=0;}
        else{u.phase+=dt*30/34;steer(u,pp.x+Math.cos(u.phase)*34,pp.z+Math.sin(u.phase)*34,30,dt,1.5);u.y+=((Math.max(pp.y,c.terrainH(pp.x,pp.z))+14)-u.y)*Math.min(1,dt*1.5);if(u.cool<=0&&!c.stealth()){u.cool=2.2;fireBolt(u,46);}}
        if(c.stealth()||d>420||(!raid&&!nearHome))u.state='patrol';}
      g.position.set(u.x,u.y,u.z);g.rotation.set(0,u.theta,0);g.rotateX(u.state==='sortie'?-.3:-.15);u.m.dogs[0].tail.rotation.x=Math.sin(now*5)*.3;}
  });
  stepBolts(dt);
  if(inBattle&&!raid&&battle.phase()==='waves'&&now-(raid?0:0)>0){/* the warbands pile into the Final Battle with the raiders */units.forEach(function(u){if(u.kind==='rider'&&u.alive&&u.state==='patrol'&&Math.hypot(u.x-window.CRYSTAL.x,u.z-window.CRYSTAL.z)>200){u.x=window.CRYSTAL.x+120+Math.random()*20;u.z=window.CRYSTAL.z+(Math.random()-.5)*60;u.state='hunt';}if(u.kind==='wing'&&u.alive&&u.state==='patrol'){u.state='sortie';}});}}
function foes(){return units.filter(function(u){return u.alive&&u.kind!=='boat'&&(u.state==='hunt'||u.state==='sortie');}).map(function(u){return {p:u.m.group.position,hit:function(){hurt(u,1);},u:u};});}
function nearAny(){return units.some(function(u){return u.alive&&(u.state==='hunt'||u.state==='sortie')&&Math.hypot(u.x-P.x,u.z-P.z)<140;});}
function hud(){if(!raid&&!nearAny())return false;if(P.vehicle&&P.vehicle.obj&&P.vehicle.kind==='ship')return false;var el=document.getElementById('interaction'),hunting=units.filter(function(u){return u.alive&&(u.state==='hunt'||u.state==='sortie');}).length;
  document.getElementById('journey-title').textContent=raid?'⚔ GNARDOG RAID':'⚔ Gnardog warband';document.getElementById('bearing-label').textContent=(raid?(raid.landed?'Fang Riders on the north beach · ':'Fang Cutters crossing · ')+Math.max(0,Math.round(W.raidLength-raid.t))+' s · ':'')+hunting+' hunting you · '+kills+' wrecked';document.getElementById('friend-mood').textContent='Bombs, shells, your gun and car all wreck them';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=P.vehicle?'E · Get out':'';el.hidden=!el.textContent;return true;}
c.warbandFoes=foes;
return {update:update,hud:hud,bomb:bomb,foes:foes,units:units,arm:function(v){armed=v!==false;},reset:function(){raid=null;units.forEach(function(u){home(u);u.m.group.position.set(u.x,u.y,u.z);});bolts.forEach(function(b){b.live=false;b.mesh.visible=false;});},armed:function(){return armed;},raid:function(){return raid;},startRaid:startRaid,endRaid:endRaid,kills:function(){return kills;},nextRaidIn:function(){return Math.max(0,nextRaidAt-c.clock());},hurt:hurt,
  save:function(){return {kills:kills,nextRaidAt:nextRaidAt};},restore:function(s){if(!s)return;kills=Math.max(0,Number(s.kills)||0);nextRaidAt=Math.max(c.clock()+60,Number(s.nextRaidAt)||0);}};
};

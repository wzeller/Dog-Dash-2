/* Warfare: the battleship DDS Pebble (three twin turrets, drivable from its bridge) moored at a naval pier off the home island, and the
   battle plane parked by the runway with four wing guns. Shells and bullets use the game's demolition and bomb hooks, so they really blow things up. */
window.NAVAL={x:-262,z:384,pier:{x:-240,z1:300,z2:372,y:2.5}};
window.createWarfare=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,N=window.NAVAL,shells=[],bullets=[],splashes=[],blasts=[];
function lin(h){return new T.Color(h).convertSRGBToLinear();}
var steel=new T.MeshStandardMaterial({color:lin(0x6f7a80),roughness:.6,metalness:.35}),deckMat=new T.MeshStandardMaterial({color:lin(0x4e565b),roughness:.9}),dark=K.mat(0x1d2a3a),red=new T.MeshStandardMaterial({color:lin(0x8a2a24),roughness:.7}),white=K.mat(0xe9ecef),glassMat=new T.MeshStandardMaterial({color:0x9fd8ea,transparent:true,opacity:.25,metalness:.4,roughness:.15,depthWrite:false}),wood=K.mat(0x6b4c3b);
// ---- Battleship ----
var shipModel=window.createDogDashBattleship&&window.createDogDashBattleship(T,c.env),ship=shipModel?shipModel.group:new T.Group();ship.name='Battleship';ship.position.set(N.x,0,N.z);ship.rotation.order='YZX';c.scene.add(ship);
function sbox(name,x,y,z,w,h,d,m,parent,solidToo){if(solidToo)c.colliders.push({frame:ship,x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});if(shipModel)return {rotation:{x:0,y:0,z:0},position:{x:0,y:0,z:0},material:{}};return K.box(name,[w,h,d],[x,y,z],m,parent||ship);}
function splat(x1,x2,z1,z2,y){c.platforms.push({frame:ship,x1:x1,x2:x2,z1:z1,z2:z2,yAt:typeof y==='function'?y:function(){return y;}});}
sbox('Hull',0,0,0,72,6.4,16,steel);[[37.5,14.4],[40.5,12],[43.2,9],[45.4,5.6],[46.9,2.4]].forEach(function(q){sbox('Bow',q[0],0,0,3.2,6.4,q[1],steel);});sbox('Stern',-37,0,0,4,6,14,steel);var bowKeel=sbox('Bow keel',44,-1.6,0,8,2,1.2,steel);
sbox('Waterline stripe',0,-1.2,0,72.2,.6,16.2,red);sbox('Main deck',0,3.25,0,80,.3,16,deckMat);sbox('Bow deck',40,3.2,0,10,.2,8,deckMat);
splat(-40,44,-8,8,3.4);
[[-37,44,7.7,8.3],[-37,19,-8.3,-7.7],[25,44,-8.3,-7.7]].forEach(function(q){c.colliders.push({frame:ship,x1:q[0],x2:q[1],y1:-3.4,y2:4.6,z1:q[2],z2:q[3]});});
c.colliders.push({frame:ship,x1:44,x2:47,y1:-3.4,y2:4.6,z1:-6,z2:6});c.colliders.push({frame:ship,x1:-40.5,x2:-39.5,y1:-3.4,y2:4.6,z1:-8,z2:8});
[-1,1].forEach(function(s){for(var x=-36;x<42;x+=6)if(s>0||x<19||x>25)sbox('Rail post',x,4.2,s*7.9,.12,1.6,.12,dark);if(s>0){sbox('Rail',0,4.9,s*7.9,78,.1,.1,dark);sbox('Rail',0,4.4,s*7.9,78,.08,.08,dark);}else{sbox('Rail',-10,4.9,s*7.9,58,.1,.1,dark);sbox('Rail',-10,4.4,s*7.9,58,.08,.08,dark);sbox('Rail',34.5,4.9,s*7.9,19,.1,.1,dark);sbox('Rail',34.5,4.4,s*7.9,19,.08,.08,dark);}});
// Superstructure with the bridge on top, a mast and funnel.
sbox('Superstructure',2,6.4,0,22,6,10,steel,null,true);sbox('Deckhouse',-14,5.2,0,8,3.6,8,steel,null,true);
var bridge=new T.Group();bridge.position.set(0,0,0);ship.add(bridge);
sbox('Bridge floor',8,9.45,0,12,.3,10,deckMat);splat(2,14,-5,5,9.6);
[[2,2.4,-5,5],[2,14,-5.2,-4.8],[2,10,4.8,5.2]].forEach(function(q){sbox('Bridge wall',(q[0]+q[1])/2,10.9,(q[2]+q[3])/2,q[1]-q[0],2.6,q[3]-q[2],steel);c.colliders.push({frame:ship,x1:q[0],x2:q[1],y1:9.6,y2:12.2,z1:q[2],z2:q[3]});});
sbox('Bridge sill',13.9,10.25,0,.4,1.3,10,steel);c.colliders.push({frame:ship,x1:13.7,x2:14.1,y1:9.6,y2:10.9,z1:-5,z2:5});sbox('Bridge glazing',13.9,11.5,0,.1,1.4,9.6,glassMat);sbox('Bridge door frame',11.85,12,5,3.7,.3,.4,steel);sbox('Bridge roof',8,12.35,0,12.4,.3,10.4,steel);
// Stairs up the back of the superstructure to the bridge.
var stair=sbox('Bridge stair',-5,6.4,6.2,9,.2,2.4,deckMat);stair.rotation.z=Math.atan2(6.2,9);splat(-9.5,-.5,5,7.4,function(x){return 3.4+6.2*Math.max(0,Math.min(1,(x+9.5)/9));});splat(-.5,2,5,7.4,9.6);splat(2,14,5,7.4,9.6);
[-1,1].forEach(function(s){sbox('Stair rail',-5,7.5,6.2+s*1.3,9,.1,.1,dark).rotation.z=Math.atan2(6.2,9);});
sbox('Side deck',8,9.45,6.2,12,.3,2.4,deckMat);
sbox('Mast',-2,16,0,.5,8,.5,steel);sbox('Radar',-2,20.5,0,3.5,.3,.6,dark);sbox('Crow nest',-2,18.6,0,1.6,.8,1.6,steel);sbox('Funnel',-9,11,0,3,6,4,steel);sbox('Funnel cap',-9,14.2,0,3.4,.5,4.4,dark);
sbox('Flag pole',-39,5.8,0,.1,4,.1,dark);var flag=shipModel?shipModel.ensign:sbox('Ensign',-38.2,7.2,0,1.6,1,.05,red);
for(var i=0;i<2;i++)[-1,1].forEach(function(s){sbox('Lifeboat',-26+i*8,5,s*6.6,5,1.2,1.8,white);});
sbox('Helm',10,10.1,0,1.2,1,.6,dark);if(!shipModel){var wheel=new T.Mesh(new T.TorusGeometry(.5,.06,8,20),wood);wheel.position.set(10,10.9,0);wheel.rotation.y=Math.PI/2;ship.add(wheel);}
sbox('Chart table',5,10.1,-3,2,.9,1.2,wood);sbox('Chart',5,10.58,-3,1.6,.04,.9,white);
var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.position.set(9.2,9.6,0);pilot.group.visible=false;ship.add(pilot.group);
// Three twin turrets: A and B forward, X aft. Each rotates toward where you look and fires a pair of shells.
var MUZZLE=shipModel?[8.4,0]:[10.2,1.2];var turrets=[[26,0],[16,0],[-24,0]].map(function(q,i){c.colliders.push({frame:ship,x1:q[0]-3.4,x2:q[0]+3.4,y1:3.4,y2:7.4,z1:q[1]-3.4,z2:q[1]+3.4});if(shipModel){var tp=shipModel.turretParts[i];return {g:tp.g,guns:tp.guns,x:q[0],z:q[1],yaw:0};}var base=new T.Mesh(new T.CylinderGeometry(3.4,3.6,1.6,18),steel);base.position.set(q[0],4.2,q[1]);base.castShadow=base.receiveShadow=true;ship.add(base);var tg=new T.Group();tg.position.set(q[0],5,q[1]);ship.add(tg);K.box('Turret',[4.6,2.2,5.4],[-.4,1.1,0],steel,tg);var face=K.box('Turret face',[2.2,2.3,5.2],[2.4,1,0],steel,tg);face.rotation.z=.35;K.box('Turret top',[5,.3,5],[0,2.25,0],dark,tg);K.box('Rangefinder',[.4,.5,4],[-1.5,2.5,0],dark,tg);var guns=new T.Group();guns.position.set(2.2,1.2,0);tg.add(guns);[-1,1].forEach(function(s){K.box('Gun barrel',[8,.5,.5],[4,0,s*1.1],dark,guns);K.box('Gun muzzle',[.6,.6,.6],[8,0,s*1.1],steel,guns);});guns.rotation.z=.12;return {g:tg,guns:guns,x:q[0],z:q[1],yaw:0};});
var pierY=N.pier.y;for(var z=N.pier.z1;z<N.pier.z2;z+=2)K.box('Naval pier planks',[8,.3,1.95],[N.pier.x,pierY,z+1],wood);c.platforms.push({x1:N.pier.x-4,x2:N.pier.x+4,z1:N.pier.z1,z2:N.pier.z2,yAt:function(){return pierY+.15;}});
for(var z=N.pier.z1+4;z<N.pier.z2;z+=12)[-1,1].forEach(function(s){K.box('Pier piling',[.65,12,.65],[N.pier.x+s*3.6,pierY-6,z],wood);});
var gang=K.box('Naval gangway',[3.4,.25,5],[N.pier.x,(pierY+3.45)/2+.1,N.pier.z2+2],wood);gang.rotation.x=-Math.atan2(3.45-pierY,4.2);
c.platforms.push({x1:N.pier.x-1.7,x2:N.pier.x+1.7,z1:N.pier.z2-.5,z2:N.pier.z2+5,yAt:function(x,z){return pierY+.15+(3.45-pierY)*Math.max(0,Math.min(1,(z-N.pier.z2)/4));}});
window.createHarborSign(c,'DDS PEBBLE · battleship · helm on the bridge, F fires the turrets',N.pier.x+6,N.pier.z1+2,{width:6});
function shipLocal(){var cs=Math.cos(ship.rotation.y),sn=Math.sin(ship.rotation.y),dx=P.x-ship.position.x,dz=P.z-ship.position.z;return {x:dx*cs-dz*sn,z:dx*sn+dz*cs,y:P.y-ship.position.y};}
function onBridge(){var l=shipLocal();return P.mode==='foot'&&l.x>2&&l.x<14&&Math.abs(l.z)<5&&l.y>9&&l.y<12.5;}
function atHelm(){var l=shipLocal();return onBridge()&&Math.hypot(l.x-9.2,l.z)<2.6;}
function onShip(){var l=shipLocal();return P.mode==='foot'&&l.x>-40&&l.x<46&&Math.abs(l.z)<9&&l.y>2&&l.y<13;}
function shipDepth(x,z,theta){var cs=Math.cos(theta),sn=Math.sin(theta),worst=-Infinity;[[46,0],[-40,0],[0,9],[0,-9],[25,8],[25,-8],[-25,8],[-25,-8]].forEach(function(p){worst=Math.max(worst,c.terrainH(x+p[0]*cs+p[1]*sn,z-p[0]*sn+p[1]*cs));});return worst;}
function depthOK(x,z,theta){var next=shipDepth(x,z,theta);return next<-3||next<shipDepth(ship.position.x,ship.position.z,c.V.battleship.theta)-.001;}
function driveShip(v,dt){var k=c.input(),a={x:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y:(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)},brake=k.ShiftLeft||k.ShiftRight;
  if(a.y>0)v.v=Math.min(27,v.v+3.6*dt);else if(a.y<0)v.v=Math.max(-6,v.v-2.6*dt);else v.v*=Math.exp(-.08*dt);if(brake)v.v*=Math.exp(-1.1*dt);
  v.rudder+=(a.x-v.rudder)*Math.min(1,dt*2.2);var turn=v.theta-v.rudder*.26*Math.max(-1,Math.min(1,v.v/6))*dt;
  if(depthOK(ship.position.x,ship.position.z,turn))v.theta=turn;
  var f=c.fwd(v.theta),nx=ship.position.x+f.x*v.v*dt,nz=ship.position.z+f.z*v.v*dt;
  if(Math.hypot(nx,nz)<3200&&depthOK(nx,nz,v.theta)){ship.position.x=nx;ship.position.z=nz;}
  else{v.v*=Math.exp(-3*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.shoalHint||0)){c.message('Shallow water ahead — the battleship needs deep sea.',2400);v.shoalHint=c.clock()+3;}}
  ship.position.y=Math.sin(c.clock()*.6)*.15;ship.rotation.set(0,v.theta,Math.sin(c.clock()*.8)*.01);return Math.abs(v.v);}
function moor(){ship.position.set(N.x,0,N.z);ship.rotation.set(0,0,0);c.V.battleship.theta=0;c.V.battleship.v=0;c.V.battleship.rudder=0;}
c.V.battleship={kind:'ship',obj:{group:ship,pilot:pilot.group,cockpitEye:new T.Vector3(12.5,11.3,0),companionSeat:new T.Vector3(8,9.6,-2.6),camDist:110,camLift:16,drive:driveShip,moor:moor,exitSpot:function(){var cs=Math.cos(ship.rotation.y),sn=Math.sin(ship.rotation.y),lx=6,lz=-2;return {x:ship.position.x+lx*cs+lz*sn,y:9.6+ship.position.y,z:ship.position.z-lx*sn+lz*cs};}},theta:0,v:0,rudder:0,name:'DDS Pebble',enterR:0,locked:false};
// Shells, bullets, splashes and fireballs share small pools.
var shellMat=new T.MeshStandardMaterial({color:0x333a40,roughness:.5,metalness:.5}),fire=new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthWrite:false}),foam=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}),tracer=new T.MeshBasicMaterial({color:0xfff2a0});
for(var i=0;i<12;i++){var sm=new T.Mesh(new T.SphereGeometry(.35,8,6),shellMat);sm.visible=false;c.scene.add(sm);shells.push({mesh:sm,vel:new T.Vector3(),live:false,life:0});var bm=new T.Mesh(new T.SphereGeometry(1,12,10),fire.clone());bm.visible=false;c.scene.add(bm);blasts.push({mesh:bm,t:0,live:false,r:1});var sp=new T.Mesh(new T.RingGeometry(.6,1,20),foam.clone());sp.rotation.x=-Math.PI/2;sp.visible=false;c.scene.add(sp);splashes.push({mesh:sp,t:0});}
for(var i=0;i<40;i++){var tb=new T.Mesh(new T.BoxGeometry(1.6,.08,.08),tracer);tb.visible=false;c.scene.add(tb);bullets.push({mesh:tb,vel:new T.Vector3(),live:false,life:0});}
function blast(p,r){var b=blasts.find(function(q){return !q.live;})||blasts[0];b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(1);c.bomb({x:p.x,y:p.y,z:p.z},r);c.chime();}
function splash(p,size){var s=splashes.find(function(q){return !q.mesh.visible;});if(!s)return;s.mesh.visible=true;s.mesh.position.set(p.x,.2,p.z);s.t=0;s.size=size;}
var turretCool=0;var shellSight=new T.Mesh(new T.TorusGeometry(10,.7,8,36),new T.MeshBasicMaterial({color:0xffd100,depthWrite:false}));shellSight.rotation.x=Math.PI/2;shellSight.visible=false;shellSight.renderOrder=5;c.scene.add(shellSight);
function predictShell(){var aim=c.aim(),p=new T.Vector3(ship.position.x,ship.position.y+6,ship.position.z),vel=new T.Vector3(aim.x*105,34,aim.z*105);for(var i=0;i<600;i++){vel.y-=20*.02;p.addScaledVector(vel,.02);var g=Math.max(c.terrainH(p.x,p.z),c.waveH(p.x,p.z,c.clock()));if(p.y<=g+.3)return {x:p.x,y:g,z:p.z};}return null;}
function fireTurrets(){if(P.vehicle!==c.V.battleship||turretCool>0)return false;turretCool=1.6;var aim=c.aim();var n=0;turrets.forEach(function(t){t.g.updateWorldMatrix(true,false);[-1,1].forEach(function(s){var sh=shells.find(function(q){return !q.live;});if(!sh)return;var m=new T.Vector3(MUZZLE[0],MUZZLE[1],s*1.1).applyMatrix4(t.guns.matrixWorld);sh.live=true;sh.life=9;sh.mesh.visible=true;sh.mesh.position.copy(m);sh.vel.set(aim.x*105,34,aim.z*105);n++;});});
  c.message('💥 FIRE! Six shells away — they land in the yellow ring.',1200);c.chime();ship.position.x-=aim.x*.4;ship.position.z-=aim.z*.4;return n>0;}
// ---- Battle plane ----
var fighterModel=window.createDogDashFighter&&window.createDogDashFighter(T,c.env),fighterHome={x:-36,z:-6,theta:Math.PI/2};
if(fighterModel){var fg=fighterModel.group;fg.rotation.order='YZX';fg.position.set(fighterHome.x,c.terrainH(fighterHome.x,fighterHome.z)+.04,fighterHome.z);fg.rotation.set(0,fighterHome.theta,0);c.scene.add(fg);
  var fpilot=c.buildRanger({rifle:false,suit:0x3a4a2a});K.unlit(fpilot.group);fpilot.group.scale.setScalar(.75);fpilot.group.position.set(-.3,1.0,0);fpilot.group.visible=false;fg.add(fpilot.group);fighterModel.pilot=fpilot.group;
  fighterModel.reset=function(v){v.theta=fighterHome.theta;v.v=0;v.pitch=0;v.roll=0;v.grounded=true;v.throttle=0;v.heave=0;v.pitchRate=0;fg.position.set(fighterHome.x,c.terrainH(fighterHome.x,fighterHome.z)+.04,fighterHome.z);fg.rotation.set(0,v.theta,0);fighterModel.animate(v,.1,0,0,-.04);};
  c.V.fighter={kind:'plane',obj:fighterModel,theta:fighterHome.theta,v:0,pitch:0,roll:0,grounded:true,name:'Battle plane',enterR:5,locked:false,ammo:400};
  window.createHarborSign(c,'BATTLE PLANE · hold F to fire the wing guns',fighterHome.x-8,fighterHome.z+6,{width:5});}
var gunTimer=0,gunIndex=0;
function fireGuns(dt){var v=c.V.fighter;if(!v||P.vehicle!==v)return;gunTimer-=dt;if(gunTimer>0)return;if(v.ammo<=0){if(c.clock()>(v.ammoHint||0)){c.message('Guns empty — land by the runway to rearm.',2000);v.ammoHint=c.clock()+3;}return;}
  gunTimer=.07;v.ammo--;v.obj.flash=.1;var g=v.obj.parts;var gun=v.obj.guns[gunIndex++%4];gun.updateWorldMatrix(true,false);var b=bullets.find(function(q){return !q.live;});if(!b)return;var m=new T.Vector3(.2,0,0).applyMatrix4(gun.matrixWorld);var f=new T.Vector3(1,0,0).applyMatrix4(new T.Matrix4().extractRotation(v.obj.group.matrixWorld));b.live=true;b.life=1.6;b.mesh.visible=true;b.mesh.position.copy(m);b.vel.copy(f).multiplyScalar(240).add(new T.Vector3((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4));b.mesh.quaternion.copy(v.obj.group.quaternion);}
function update(dt){var now=c.clock();turretCool-=dt;if(P.vehicle===c.V.battleship){var ip=predictShell();if(ip){shellSight.visible=true;shellSight.position.set(ip.x,ip.y+.4,ip.z);shellSight.rotation.z+=dt;}else shellSight.visible=false;}else shellSight.visible=false;
  // turrets track your aim while you are at the helm
  var aim=P.vehicle===c.V.battleship?c.aim():null;turrets.forEach(function(t,i){var want=0;if(aim){var ya=Math.atan2(-aim.z,aim.x)-c.V.battleship.theta;want=Math.atan2(Math.sin(ya),Math.cos(ya));}var e=Math.atan2(Math.sin(want-t.yaw),Math.cos(want-t.yaw));t.yaw+=Math.max(-dt*1.4,Math.min(dt*1.4,e));t.g.rotation.y=t.yaw;});
  if(shipModel)shipModel.animate(dt,now);else flag.rotation.y=Math.sin(now*3)*.3;
  if(c.V.fighter){var fv=c.V.fighter;if(P.vehicle===fv&&c.input().KeyF)fireGuns(dt);if(fv.grounded&&fv.ammo<400&&Math.hypot(fv.obj.group.position.x-fighterHome.x,fv.obj.group.position.z-fighterHome.z)<80&&fv.v<1&&P.vehicle!==fv){fv.ammo=400;}
    if(P.vehicle!==fv&&fv.grounded){fv.throttle=0;fv.v=0;fv.obj.animate(fv,dt,0,0,-.04);}}
  shells.forEach(function(s){if(!s.live)return;s.vel.y-=20*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position,g=Math.max(c.terrainH(p.x,p.z),c.waveH(p.x,p.z,now));var hit=p.y<=g+.3||s.life<=0||(s.life<8.4&&c.collide({x:p.x,z:p.z},.4,p.y-.4,p.y+.4));if(hit){s.live=false;s.mesh.visible=false;if(c.terrainH(p.x,p.z)<0&&p.y<1){splash(p,16);c.bomb({x:p.x,y:p.y,z:p.z},6);}else blast(p.clone(),9);}});
  bullets.forEach(function(b){if(!b.live)return;b.vel.y-=6*dt;b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;var p=b.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);var hit=p.y<=g+.2||b.life<=0||(b.life<1.5&&c.collide({x:p.x,z:p.z},.3,p.y-.3,p.y+.3));if(hit){b.live=false;b.mesh.visible=false;if(b.life>0){if(c.terrainH(p.x,p.z)<0&&p.y<1)splash(p,3);else{var fb=blasts.find(function(q){return !q.live;});if(fb){fb.live=true;fb.t=.25;fb.r=1.6;fb.mesh.visible=true;fb.mesh.position.copy(p);}if(window.scorchGround&&p.y<=g+.25)window.scorchGround({x:p.x,z:p.z},2.4);c.bomb({x:p.x,y:p.y,z:p.z},2.2);}}}});
  blasts.forEach(function(b){if(!b.live)return;b.t+=dt;var k=b.t/.5;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+k*1.2)));b.mesh.material.opacity=Math.max(0,.9-k);if(b.t>.5){b.live=false;b.mesh.visible=false;}});
  splashes.forEach(function(s){if(!s.mesh.visible)return;s.t+=dt;s.mesh.scale.setScalar(1+s.t*s.size);s.mesh.material.opacity=Math.max(0,.8-s.t*.7);if(s.t>1.2)s.mesh.visible=false;});}
function action(){if(atHelm()&&P.vehicle!==c.V.battleship)return {text:'E · Take the helm of the DDS Pebble',run:function(){if(c.V.battleship.locked){c.message(c.V.battleship.lockNote||'The battleship is not yours yet.',2600);return;}c.teleportTo(c.V.battleship);c.message('You have the helm. W/S speed, A/D rudder, Shift to slow. Look where you want the turrets and press F.',4200);}};return null;}
function hud(){if(P.vehicle===c.V.battleship){var el=document.getElementById('interaction');document.getElementById('journey-title').textContent='DDS Pebble';document.getElementById('bearing-label').textContent='Battleship · '+Math.round(c.V.battleship.v*3.6)+' km/h · F fires six shells where you look';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent='E · Leave the helm';el.hidden=false;return true;}
  if(P.vehicle===c.V.fighter){var el2=document.getElementById('interaction');document.getElementById('journey-title').textContent='Battle plane';document.getElementById('bearing-label').textContent='Hold F for the wing guns · '+c.V.fighter.ammo+' rounds';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el2.textContent=c.V.fighter.grounded?'E · Climb out':'';el2.hidden=!el2.textContent;return true;}
  if(onShip()){var a=action(),el3=document.getElementById('interaction');document.getElementById('journey-title').textContent='DDS Pebble';document.getElementById('bearing-label').textContent='Battleship · the helm is on the bridge, up the stairs';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el3.textContent=a?a.text:'';el3.hidden=!el3.textContent;return true;}
  return false;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},fire:fireTurrets,fireGuns:fireGuns,onShip:onShip,atHelm:atHelm,ship:ship,turrets:turrets,shells:shells,bullets:bullets,moor:moor,fighterHome:fighterHome,save:function(){return {ship:[ship.position.x,ship.position.z,c.V.battleship.theta]};},restore:function(s){if(!s||!s.ship)return;ship.position.x=Number(s.ship[0])||N.x;ship.position.z=Number(s.ship[1])||N.z;c.V.battleship.theta=Number(s.ship[2])||0;ship.rotation.y=c.V.battleship.theta;}};
};

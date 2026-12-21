/* Fort Pebble, the Alliance army base — dictated through the bug box from a helicopter parked on Alliance Isle:
   "you want a army base right here — can it have guns that you can shoot, and can it have some planes and bomber helicopters."
   A fenced compound on the island's south-west pine belt: HQ, two barracks, a flag, fuel tanks and sandbags, four flak guns
   on the corners that you can man (E) and fire (click / F), four Hawk fighters on the apron (E to board, fly like the jet)
   and two bomber helicopters on pads (E to board, B drops bombs). Guards walk the fence. */
window.ARMY_BASE={x:779,z:-381,y:8.6,w:170,d:120,kiosk:{x:779,z:-311}};
window.EXTRA_FLATS=window.EXTRA_FLATS||[];
window.EXTRA_FLATS.push({x:window.ARMY_BASE.x,z:window.ARMY_BASE.z,y:window.ARMY_BASE.y,w:window.ARMY_BASE.w+20,d:window.ARMY_BASE.d+20,blend:30});
window.createArmyBase=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,B=window.ARMY_BASE,X=B.x,Z=B.z,Y=B.y,W=B.w,D=B.d;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
var olive=mat(0x4b5a3c),sand=mat(0xa89a74),steel=mat(0x4a4f57,{metalness:.5,roughness:.5}),dark=mat(0x23262b),roofM=mat(0x3a3f33),
    concrete=mat(0x8c8a84),white=mat(0xe8e6df),red=mat(0xb8302a),glow=new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.85}),
    glass=new T.MeshStandardMaterial({color:lin(0x9fd3ff),transparent:true,opacity:.35,roughness:.1,metalness:.3});
function solid(x1,x2,y1,y2,z1,z2){c.colliders.push({x1:x1,x2:x2,y1:y1,y2:y2,z1:z1,z2:z2});}
// ── ground: a concrete apron on the east half, gravel elsewhere ──
K.box('Base gravel',[W,.1,D],[X,Y+.05,Z],sand);
K.box('Base apron',[70,.12,D-8],[X+W/2-37,Y+.1,Z],concrete);
for(var ln=0;ln<4;ln++)K.box('Lane stripe',[W-24,.02,.5],[X-6,Y+.17,Z-D/2+26+ln*20],white);
// ── fence: posts and two rails all round, with a gate gap in the middle of the south side ──
var posts=[];
function fenceRun(ax,az,bx,bz,gap){var L=Math.hypot(bx-ax,bz-az),n=Math.round(L/6);for(var k=0;k<=n;k++){var u=k/n,px=ax+(bx-ax)*u,pz=az+(bz-az)*u;if(gap&&Math.abs(u-.5)*L<9)continue;posts.push({x:px,y:Y+1.3,z:pz,sx:.22,sy:2.6,sz:.22});}
  var mx=(ax+bx)/2,mz=(az+bz)/2,ang=Math.atan2(-(bz-az),bx-ax);
  [1.0,2.2].forEach(function(h){if(gap){[[ax,az,ax+(bx-ax)*.5-(bx-ax)/L*9,az+(bz-az)*.5-(bz-az)/L*9],[ax+(bx-ax)*.5+(bx-ax)/L*9,az+(bz-az)*.5+(bz-az)/L*9,bx,bz]].forEach(function(s){var sl=Math.hypot(s[2]-s[0],s[3]-s[1]);var r=K.box('Fence rail',[sl,.12,.08],[(s[0]+s[2])/2,Y+h,(s[1]+s[3])/2],steel);r.rotation.y=ang;});}
    else{var r=K.box('Fence rail',[L,.12,.08],[mx,Y+h,mz],steel);r.rotation.y=ang;}});
  if(Math.abs(bz-az)<1){if(gap){solid(Math.min(ax,bx),mx-9,Y,Y+2.6,az-.3,az+.3);solid(mx+9,Math.max(ax,bx),Y,Y+2.6,az-.3,az+.3);}else solid(Math.min(ax,bx),Math.max(ax,bx),Y,Y+2.6,az-.3,az+.3);}
  else solid(ax-.3,ax+.3,Y,Y+2.6,Math.min(az,bz),Math.max(az,bz));}
fenceRun(X-W/2,Z-D/2,X+W/2,Z-D/2,false);
fenceRun(X-W/2,Z+D/2,X+W/2,Z+D/2,true);
fenceRun(X+W/2,Z-D/2,X+W/2,Z+D/2,false);
// the west side is open: that's the fighters' take-off run
K.instanced('Fence posts',new T.BoxGeometry(1,1,1),steel,posts);
[-1,1].forEach(function(s){K.box('Gate pillar',[1,3.4,1],[X+s*9.5,Y+1.7,Z+D/2],concrete);solid(X+s*9.5-.5,X+s*9.5+.5,Y,Y+3.4,Z+D/2-.5,Z+D/2+.5);});
var arch=K.box('Gate arch',[20,.8,1],[X,Y+3.8,Z+D/2],olive);
window.createHarborSign&&window.createHarborSign(c,'FORT PEBBLE · Alliance Army Base · man a flak gun (E, then click) · Hawk fighters on the apron · bomber helicopters on the pads (B drops)',B.kiosk.x,B.kiosk.z,{width:4.2});
// ── buildings: HQ with a door you can walk through, two barracks, a radio mast ──
function building(name,x,z,w,h,d,m,doorSide){K.box(name+' roof',[w+1,.5,d+1],[x,Y+h+.25,z],roofM);
  // four walls with a doorway in the front one (two half-walls)
  var t=.4;K.box(name+' back wall',[w,h,t],[x,Y+h/2,z-d/2],m);solid(x-w/2,x+w/2,Y,Y+h,z-d/2-t/2,z-d/2+t/2);
  [-1,1].forEach(function(s){K.box(name+' side wall',[t,h,d],[x+s*w/2,Y+h/2,z],m);solid(x+s*w/2-t/2,x+s*w/2+t/2,Y,Y+h,z-d/2,z+d/2);});
  var seg=(w-3)/2;[-1,1].forEach(function(s){K.box(name+' front wall',[seg,h,t],[x+s*(1.5+seg/2),Y+h/2,z+d/2],m);solid(x+s*(1.5+seg/2)-seg/2,x+s*(1.5+seg/2)+seg/2,Y,Y+h,z+d/2-t/2,z+d/2+t/2);});
  K.box(name+' lintel',[3.2,h-2.4,t],[x,Y+h-(h-2.4)/2,z+d/2],m);
  for(var k=-1;k<=1;k+=2)K.box(name+' window',[1.4,1,.1],[x+k*w*.3,Y+h*.6,z+d/2+.22],glass);
  K.box(name+' floor',[w,.1,d],[x,Y+.08,z],dark);return {x:x,z:z,w:w,d:d,h:h};}
var hq=building('HQ',X+30,Z+44,22,6,14,olive);
K.box('HQ sign',[8,1.2,.2],[hq.x,Y+hq.h+.9,hq.z+hq.d/2+.2],white);
building('Barracks A',X-50,Z+46,30,4,10,sand);building('Barracks B',X-50,Z-48,30,4,10,sand);
var mast=K.box('Radio mast',[.4,22,.4],[hq.x+hq.w/2+3,Y+11,hq.z-hq.d/2+1],steel);solid(hq.x+hq.w/2+2.6,hq.x+hq.w/2+3.4,Y,Y+22,hq.z-hq.d/2+.6,hq.z-hq.d/2+1.4);
K.box('Mast dish',[2.2,2.2,.3],[hq.x+hq.w/2+3,Y+18,hq.z-hq.d/2+1.4],white);
// ── flag, fuel tanks, sandbag nests ──
K.box('Flagpole',[.2,14,.2],[X+5,Y+7,Z+D/2-14],white);solid(X+4.7,X+5.3,Y,Y+14,Z+D/2-14.3,Z+D/2-13.7);
var flag=K.box('Alliance flag',[4,2.4,.08],[X+7,Y+12.4,Z+D/2-14],mat(0x1f3fa0));
[0,1,2].forEach(function(k){var tx=X-18-k*8,tz=Z+D/2-9;var tank=new T.Mesh(new T.CylinderGeometry(3,3,7,16),white);tank.rotation.z=Math.PI/2;tank.position.set(tx,Y+3,tz);tank.castShadow=true;c.scene.add(tank);K.box('Tank band',[7.2,.3,.3],[tx,Y+6.1,tz],red);solid(tx-3.6,tx+3.6,Y,Y+6,tz-3,tz+3);});
var bags=[];for(var i=0;i<60;i++){var bx=X-W/2+12+(i>>1)*3.4,bz=Z-D/2+5+(i%2?1.0:0)+(rand(i,5)-.5)*.8;bags.push({x:bx,y:Y+.3,z:bz,sx:1.4,sy:.6,sz:.9});bags.push({x:bx+.3,y:Y+.85,z:bz+.2,sx:1.3,sy:.55,sz:.85});}
K.instanced('Sandbags',new T.BoxGeometry(1,1,1),mat(0x8a7a52),bags);
// ── flak guns: a pedestal, a seat, twin barrels; E mans one, click or F fires, E climbs down ──
var guns=[],manning=null;
function flak(x,z,i){var g=new T.Group();g.position.set(x,Y,z);c.scene.add(g);
  var ped=new T.Mesh(new T.CylinderGeometry(1.6,1.9,1.2,12),concrete);ped.position.y=.6;ped.castShadow=true;g.add(ped);
  var mount=new T.Group();mount.position.y=1.2;g.add(mount);var cradle=K.box('Gun cradle',[1.2,.8,1.6],[0,.5,0],steel,mount);
  var pitchG=new T.Group();pitchG.position.set(0,.9,0);mount.add(pitchG);
  [-.35,.35].forEach(function(s){var b=new T.Mesh(new T.CylinderGeometry(.11,.13,4.2,10),dark);b.rotation.z=Math.PI/2;b.position.set(2.2,0,s);pitchG.add(b);var fl=new T.Mesh(new T.ConeGeometry(.3,1.2,8),glow);fl.rotation.z=-Math.PI/2;fl.position.set(4.9,0,s);fl.visible=false;pitchG.add(fl);});
  K.box('Gun shield',[.12,1.6,2.2],[1.2,.5,0],olive,mount);K.box('Gun seat',[.7,.14,.7],[-1.1,.1,0],dark,mount);
  solid(x-1.9,x+1.9,Y,Y+1.4,z-1.9,z+1.9);c.platforms.push({x1:x-1.9,x2:x+1.9,z1:z-1.9,z2:z+1.9,yAt:function(){return Y+1.2;}});
  guns.push({x:x,z:z,g:g,mount:mount,pitchG:pitchG,flames:[pitchG.children[1],pitchG.children[3]],cool:0,flash:0,i:i});}
flak(X+W/2-8,Z-D/2+8,0);flak(X+W/2-8,Z+D/2-8,1);flak(X-W/2+8,Z-D/2+8,2);flak(X-W/2+8,Z+D/2-8,3);
var shells=[],shellGeo=new T.SphereGeometry(.22,6,6),shellMat=new T.MeshBasicMaterial({color:0xffe08a});
for(var i=0;i<24;i++){var m=new T.Mesh(shellGeo,shellMat);m.visible=false;c.scene.add(m);shells.push({mesh:m,live:false,vel:new T.Vector3(),life:0});}
var puffs=[];for(var i=0;i<10;i++){var pm=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffc87a,transparent:true,opacity:.9}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false});}
function puff(p,r){var b=puffs.find(function(q){return !q.live;});if(!b)return;b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(r*.4);}
function nearGun(){var best=null,bd=3.2;guns.forEach(function(g){var d=Math.hypot(g.x-P.x,g.z-P.z);if(d<bd){bd=d;best=g;}});return best;}
function fire(){if(!manning)return false;if(manning.cool>0)return true;manning.cool=.22;var aim=c.aim(),g=manning;var muz=new T.Vector3(4.6,0,0);g.pitchG.localToWorld(muz);
  var s=shells.find(function(q){return !q.live;});if(s){s.live=true;s.life=3.2;s.mesh.visible=true;s.mesh.position.copy(muz);s.vel.set(aim.x*150,aim.y*150+4,aim.z*150);}
  g.flash=.06;if(c.sfxBoom)c.sfxBoom();else c.chime();return true;}
function stepShells(dt,now){shells.forEach(function(s){if(!s.live)return;s.vel.y-=20*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);
    var hit=p.y<=g+.3||s.life<=0||c.collide({x:p.x,z:p.z},.3,p.y-.3,p.y+.3);
    if(hit){s.live=false;s.mesh.visible=false;c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},7);puff(p.clone(),4);if(c.terrainH(p.x,p.z)<0)return;window.scorchGround&&window.scorchGround({x:p.x,y:g,z:p.z},3);}});
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.4)));b.mesh.material.opacity=Math.max(0,.9-b.t*1.8);if(b.t>.5){b.live=false;b.mesh.visible=false;}});}
// ── Hawk fighters: four on the apron, nose west, flown with the jet's controls ──
var hawks=[];
function hawk(x,z,i){var g=new T.Group();var theta=Math.PI;g.position.set(x,Y+.04,z);g.rotation.order='YZX';g.rotation.set(0,theta,0);c.scene.add(g);var flames=[];
  var fus=new T.Mesh(new T.CylinderGeometry(.55,.5,11,12),olive);fus.rotation.z=Math.PI/2;fus.position.set(0,1.3,0);fus.castShadow=true;g.add(fus);
  var nose=new T.Mesh(new T.ConeGeometry(.55,3,12),olive);nose.rotation.z=-Math.PI/2;nose.position.set(7,1.3,0);g.add(nose);
  var canopy=new T.Mesh(new T.SphereGeometry(.6,10,8),glass);canopy.scale.set(1.8,.8,1);canopy.position.set(2.4,1.9,0);g.add(canopy);
  [-1,1].forEach(function(s){K.box('Hawk wing',[3.4,.14,5.2],[-.5,1.2,s*3.1],olive,g);K.box('Hawk tailplane',[1.6,.1,2],[-4.8,1.4,s*1.4],olive,g);});
  K.box('Hawk fin',[1.8,2,.12],[-4.8,2.5,0],olive,g);K.box('Hawk stripe',[1.8,2,.14],[-4.8,2.5,0],red,g).scale.set(.4,.3,1);
  var fl=new T.Mesh(new T.ConeGeometry(.5,2.6,10),glow);fl.rotation.z=Math.PI/2;fl.position.set(-6.6,1.3,0);fl.visible=false;g.add(fl);flames.push(fl);
  [[2.5,-1.1],[2.5,1.1],[-3.5,0]].forEach(function(w){K.box('Hawk strut',[.12,.9,.12],[w[0],.6,w[1]],dark,g);var wh=new T.Mesh(new T.CylinderGeometry(.3,.3,.25,10),dark);wh.rotation.x=Math.PI/2;wh.position.set(w[0],.3,w[1]);g.add(wh);});
  g.traverse(function(o){o.userData.keep=true;});
  var pilot=c.buildRanger({rifle:false,suit:0x2a3a22});K.unlit(pilot.group);pilot.group.scale.setScalar(.72);pilot.group.position.set(2.2,1.2,0);pilot.group.visible=false;g.add(pilot.group);
  var home={x:x,z:z,theta:theta};
  var obj={group:g,pilot:pilot.group,blenderModel:false,thrust:14,maxGround:56,maxAir:100,camDist:24,camLift:2.2,cockpitEye:new T.Vector3(2.4,2.0,0),companionSeat:new T.Vector3(1.2,1.4,0),
    animate:function(v,dt){var th=v.throttle||0;flames.forEach(function(f){f.visible=th>.15;f.scale.set(.6+th*1.2+Math.sin(c.clock()*40)*.15,1,1);});},
    reset:function(v){v.theta=home.theta;v.v=0;v.pitch=0;v.roll=0;v.grounded=true;v.throttle=0;v.heave=0;v.pitchRate=0;v.landing=false;v.autopilot=false;g.position.set(home.x,c.terrainH(home.x,home.z)+.04,home.z);g.rotation.set(0,home.theta,0);}};
  var key='hawk_'+(i+1);c.V[key]={kind:'plane',obj:obj,theta:theta,v:0,pitch:0,roll:0,grounded:true,throttle:0,heave:0,name:'Hawk fighter '+(i+1),enterR:6,locked:false};hawks.push(key);return key;}
for(var i=0;i<4;i++)hawk(X+W/2-30,Z-D/2+26+i*20,i);
// ── bomber helicopters: two on pads, the Sky Scout's airframe in night grey with bomb racks; B drops ──
var bombers=[],bombPool=[];
var bombMat=mat(0x1a1c1f,{metalness:.2,roughness:.5}),finMat=mat(0xcc3322);
function buildBomb(parent){var g=new T.Group();var body=new T.Mesh(new T.CylinderGeometry(.09,.09,.6,10),bombMat);body.rotation.x=Math.PI/2;g.add(body);var nose=new T.Mesh(new T.ConeGeometry(.09,.18,10),bombMat);nose.rotation.x=-Math.PI/2;nose.position.z=-.39;g.add(nose);var fin=new T.Mesh(new T.BoxGeometry(.22,.22,.05),finMat);fin.position.z=.33;g.add(fin);parent.add(g);return g;}
function pad(x,z){var p=new T.Mesh(new T.CylinderGeometry(7,7,.16,24),concrete);p.position.set(x,Y+.14,z);p.receiveShadow=true;c.scene.add(p);var h=new T.Mesh(new T.RingGeometry(4.5,5.2,24),white);h.rotation.x=-Math.PI/2;h.position.set(x,Y+.24,z);c.scene.add(h);}
function bomber(x,z,i){pad(x,z);var heli=window.createDogDashHelicopter(T,c.env);heli.group.remove(heli.pilot);
  var pilot=c.buildRanger({rifle:false});pilot.group.scale.setScalar(.5);pilot.group.position.set(.1,1.3,-.43);pilot.group.visible=false;heli.group.add(pilot.group);heli.pilot=pilot.group;
  heli.group.traverse(function(o){if(!o.material||!o.material.name)return;if(o.material.name==='Warm ivory enamel'){o.material=o.material.clone();o.material.color=lin(0x2c3038);o.material.roughness=.85;}if(o.material.name==='Marigold enamel'){o.material=o.material.clone();o.material.color=lin(0x8a1f1a);o.material.roughness=.75;}});
  [-1,1].forEach(function(side){var pylon=new T.Mesh(new T.BoxGeometry(.18,.16,1.1),steel);pylon.position.set(side*.95,.55,.2);heli.group.add(pylon);for(var k=0;k<2;k++){var slung=buildBomb(heli.group);slung.position.set(side*.95,.2,-.25+k*.55);}});
  var cabinLights=[];heli.group.traverse(function(o){if(o.isLight)cabinLights.push(o);});cabinLights.forEach(function(l){l.parent.remove(l);});
  heli.group.position.set(x,c.terrainH(x,z)+.12,z);c.scene.add(heli.group);heli.maxSpeed=62;heli.vertSpeed=22;
  heli.resetTo=function(){return {x:x,y:c.terrainH(x,z)+.12,z:z};};
  var key='bomber_'+(i+1);c.V[key]={kind:'helicopter',name:'Bomber helicopter '+(i+1),obj:heli,theta:0,v:0,vertical:0,grounded:true,enterR:5,bombs:12,maxBombs:12};bombers.push(key);}
bomber(X+W/2-25,Z+D/2-18,0);bomber(X+W/2-25,Z+D/2-40,1);
for(var i=0;i<8;i++){var g=new T.Group();g.visible=false;c.scene.add(g);buildBomb(g);bombPool.push({mesh:g,live:false,vel:new T.Vector3(),life:0});}
var bombCool=0;
function flyingBomber(){return bombers.map(function(k){return c.V[k];}).find(function(v){return P.vehicle===v;});}
function dropBomb(){var v=flyingBomber();if(!v)return false;if(bombCool>0)return true;if(v.grounded){c.message('Lift off first — B drops while flying.',1500);return true;}
  if(v.bombs<=0){c.message('Bomb bay empty — land on the base pad to rearm.',1800);return true;}var b=bombPool.find(function(q){return !q.live;});if(!b)return true;
  bombCool=.45;v.bombs--;var g=v.obj.group;b.live=true;b.life=12;b.mesh.visible=true;b.mesh.position.copy(g.position);b.mesh.position.y-=.6;var f=c.fwd(v.theta);b.vel.set(f.x*(v.v||0),-3,f.z*(v.v||0));c.message('💣 Bomb away ('+v.bombs+' left)',900);return true;}
function stepBombs(dt,now){bombCool-=dt;bombPool.forEach(function(b){if(!b.live)return;b.vel.y-=22*dt;b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;var p=b.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);var dir=b.vel.clone().normalize();b.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),dir);
    if(p.y<=g+.4||b.life<=0||c.collide({x:p.x,z:p.z},.4,p.y-.4,p.y+.4)){b.live=false;b.mesh.visible=false;c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},16);puff(p.clone(),9);if(c.terrainH(p.x,p.z)>=0)window.scorchGround&&window.scorchGround({x:p.x,y:g,z:p.z},6);}});
  bombers.forEach(function(k){var v=c.V[k];if(v.grounded&&v.bombs<v.maxBombs&&Math.hypot(v.obj.group.position.x-X,v.obj.group.position.z-Z)<W){v.bombs=v.maxBombs;}});}
// ── guards: eight rangers walking beats inside the fence ──
var guards=[];
for(var i=0;i<8;i++){var r=c.buildRanger({rifle:true,suit:0x3b4a33});K.unlit(r.group);var ax=X-W/2+14+rand(i,7)*(W-40),az=Z-D/2+12+rand(i,8)*(D-24),len=18+rand(i,9)*22,dir=rand(i,10)<.5?0:Math.PI/2;r.group.position.set(ax,Y,az);c.scene.add(r.group);guards.push({g:r.group,limbs:r.limbs?(r.limbs.arms||[]).concat(r.limbs.legs||[]):[],ax:ax,az:az,len:len,dir:dir,t:rand(i,11)*10});}
function inside(){return Math.abs(P.x-X)<W/2+30&&Math.abs(P.z-Z)<D/2+30&&P.y<Y+60;}
function update(dt){var now=c.clock();
  flag.rotation.y=Math.sin(now*2.2)*.12;
  if(Math.hypot(P.x-X,P.z-Z)>900){stepShells(dt,now);stepBombs(dt,now);return;}
  guards.forEach(function(q){q.t+=dt;var u=(Math.sin(q.t*.35)+1)/2;var px=q.ax+Math.cos(q.dir)*q.len*u,pz=q.az-Math.sin(q.dir)*q.len*u;var dx=px-q.g.position.x,dz=pz-q.g.position.z;if(Math.hypot(dx,dz)>.01)q.g.rotation.y=Math.atan2(dx,dz);q.g.position.set(px,c.terrainH(px,pz),pz);var sw=Math.sin(now*7)*.5*Math.min(1,Math.abs(Math.cos(q.t*.35))*3);q.limbs.forEach(function(l,k){if(l&&l.rotation)l.rotation.x=(k%2?-1:1)*sw;});});
  guns.forEach(function(g){g.cool-=dt;if(g.flash>0){g.flash-=dt;}g.flames.forEach(function(f){f.visible=g.flash>0;});});
  if(manning){var g=manning;var aim=c.aim();var yaw=Math.atan2(-aim.z,aim.x);g.mount.rotation.y=yaw;g.pitchG.rotation.z=Math.asin(Math.max(-.2,Math.min(.9,aim.y)));
    var seat=new T.Vector3(-1.1,.2,0);g.mount.localToWorld(seat);P.x=seat.x;P.z=seat.z;P.y=Y+1.2;P.mode='foot';c.player.group.position.set(P.x,P.y,P.z);c.player.group.rotation.y=yaw+Math.PI/2;
    if(P.vehicle||!inside()){manning=null;}}
  stepShells(dt,now);stepBombs(dt,now);}
function action(){if(P.mode!=='foot')return null;if(manning)return {text:'E · Climb down from the flak gun',run:function(){manning=null;c.message('Off the gun.',900);}};
  var g=nearGun();if(g)return {text:'E · Man the flak gun (click or F fires)',run:function(){manning=g;c.message('🔫 On the flak gun — look around to aim, click or F to fire, E to climb down.',3200);c.chime();}};return null;}
function hud(){if(!inside())return false;document.getElementById('journey-title').textContent='Fort Pebble · Alliance Army Base';var a=action(),el=document.getElementById('interaction');if(a){el.textContent=a.text;el.style.display='block';return true;}
  var v=flyingBomber();if(v){el.textContent='B · drop a bomb ('+v.bombs+' left) · R resets';el.style.display='block';return true;}return false;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},fire:fire,dropBomb:dropBomb,manning:function(){return manning;},guns:guns,hawks:hawks,bombers:bombers,inside:inside,guards:guards};
};

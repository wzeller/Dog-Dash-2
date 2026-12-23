/* The monster-truck rally — dictated through the bug box from a helicopter over Pebble Heights: "can there be a monster truck rally".
   A dirt oval with four jumps in the block west of the city's downtown, grandstands and flags on the south side, three rally
   trucks racing laps on their own, and a monster truck of your own by the start line (E rides it). Cross the start line to count
   laps — the scoreboard keeps your lap count and best time. The jumps are real: any vehicle drives up them and flies off. */
window.RALLY={x:-1970,z:1250,w:80,d:54};
window.createRally=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,R=window.RALLY,X=R.x,Z=R.z,Y=window.MEGA_CITY.y,RX=R.w/2,RZ=R.d/2,TW=9;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
var dirt=mat(0x8a6a44),wood=mat(0x7a5a3a),iron=mat(0x2b2d31,{metalness:.6,roughness:.45}),white=mat(0xf2efe6),red=mat(0xc8322a),blue=mat(0x2a5fc4),yellow=mat(0xf0c030),green=mat(0x3a9a3a),concrete=mat(0x8c8a84);
// the oval: an outer and an inner ring drawn as flat boxes (two straights and two ends), plus a start line on the south straight
K.box('Rally dirt',[R.w,.08,TW],[X,Y+.04,Z+RZ-TW/2],dirt);K.box('Rally dirt',[R.w,.08,TW],[X,Y+.04,Z-RZ+TW/2],dirt);K.box('Rally dirt',[TW,.08,R.d],[X-RX+TW/2,Y+.04,Z],dirt);K.box('Rally dirt',[TW,.08,R.d],[X+RX-TW/2,Y+.04,Z],dirt);
K.box('Infield',[R.w-TW*2-2,.06,R.d-TW*2-2],[X,Y+.03,Z],green);K.box('Start line',[.6,.09,TW],[X,Y+.05,Z+RZ-TW/2],white);for(var k=0;k<6;k++)K.box('Start check',[.6,.1,TW/6],[X,Y+.06,Z+RZ-TW+k*TW/6+TW/12],k%2?white:iron);
// tyre walls round the outside and the infield so you stay on the dirt (low, drivable over at speed is fine)
function tyres(x1,z1,x2,z2){var n=Math.ceil(Math.hypot(x2-x1,z2-z1)/1.6);for(var i=0;i<=n;i++){var t=i/n,tx=x1+(x2-x1)*t,tz=z1+(z2-z1)*t;var ty=new T.Mesh(new T.CylinderGeometry(.55,.55,.5,10),iron);ty.position.set(tx,Y+.25,tz);c.scene.add(ty);}}
tyres(X-RX-1,Z-RZ-1,X+RX+1,Z-RZ-1);tyres(X-RX-1,Z+RZ+1,X+RX+1,Z+RZ+1);tyres(X-RX-1,Z-RZ-1,X-RX-1,Z+RZ+1);tyres(X+RX+1,Z-RZ-1,X+RX+1,Z+RZ+1);
// four jumps: a ramp up (2 m over 9 m) with a sheer drop at the end, one in the middle of each side; drivable through driveH
var jumps=[];function jump(x,z,dx,dz){var L=9,W2=6.5,H=2.2,g=new T.Group();g.position.set(x,Y,z);g.rotation.y=Math.atan2(-dz,dx);c.scene.add(g);var top=K.box('Jump ramp',[L+.3,.25,W2],[0,H/2,0],wood,g);top.rotation.z=Math.atan2(H,L);K.box('Jump face',[.3,H,W2],[L/2,H/2,0],wood,g);K.box('Jump stripe',[L,.02,.4],[0,H/2+.2,W2/2-.3],red,g).rotation.z=Math.atan2(H,L);K.box('Jump stripe',[L,.02,.4],[0,H/2+.2,-W2/2+.3],red,g).rotation.z=Math.atan2(H,L);jumps.push({x:x,z:z,dx:dx,dz:dz,L:L,W:W2,H:H});}
jump(X-16,Z+RZ-TW/2,1,0);jump(X+16,Z-RZ+TW/2,-1,0);jump(X+RX-TW/2,Z+10,0,-1);jump(X-RX+TW/2,Z-10,0,1);
function rampH(x,z,y){for(var i=0;i<jumps.length;i++){var j=jumps[i],lx=(x-j.x)*j.dx+(z-j.z)*j.dz,lz=-(x-j.x)*j.dz+(z-j.z)*j.dx;if(Math.abs(lz)<=j.W/2&&lx>=-j.L/2&&lx<=j.L/2){var h=Y+j.H*(lx+j.L/2)/j.L;if(y===undefined||y===null||h<=y+4)return h;}}return null;}
// grandstands on the south side: three tiers you can walk up, flags along the top
(function(){var gz=Z+RZ+8;for(var t=0;t<3;t++){var ty=Y+.5+t*.5,gw=R.w-10;K.box('Grandstand',[gw,.5+t*.5,3],[X,Y+(.5+t*.5)/2,gz+t*3],concrete);c.platforms.push({x1:X-gw/2,x2:X+gw/2,z1:gz+t*3-1.5,z2:gz+t*3+1.5,yAt:function(y){return function(){return y;};}(Y+.5+t*.5)});for(var s=0;s<10;s++)K.box('Seat',[gw/10-.4,.3,1.2],[X-gw/2+gw/20+s*gw/10,Y+.5+t*.5+.15,gz+t*3+.6],[red,blue,yellow][(s+t)%3]);}
  for(var f=0;f<7;f++){var fx=X-30+f*10;K.box('Flag pole',[.12,5,.12],[fx,Y+2.5,gz-2.5],white);K.box('Flag',[1.6,1,.04],[fx+.8,Y+4.6,gz-2.5],[red,blue,yellow][f%3]);}K.box('Rally banner',[14,1.6,.1],[X,Y+6,gz-2.5],white);})();
window.createHarborSign&&window.createHarborSign(c,'MONSTER TRUCK RALLY · E rides the monster truck by the start line · laps count when you cross the start line · four jumps — hit them fast',X-RX-8,Z+RZ+4,{width:3.4});
var board=null,laps=0,bestLap=0,lapStart=null,lastSide=null,lapClock=0;
function refresh(){if(!window.createHarborSign)return;if(board)c.scene.remove(board);board=window.createHarborSign(c,'LAPS '+laps+(bestLap?' · BEST '+bestLap.toFixed(1)+' s':''),X+RX+8,Z+RZ+4,{width:2.4});}refresh();
// the trucks: huge wheels, a tall body on a lifted frame, roll cage
function truck(x,z,colour,i){var g=new T.Group(),body=mat(colour),wheels=[];K.box('Monster body',[4.2,1.1,2.2],[0,2.3,0],body,g);K.box('Monster cab',[1.8,1.0,2.0],[-.4,3.3,0],body,g);K.box('Monster glass',[.08,.7,1.7],[.55,3.35,0],new T.MeshStandardMaterial({color:lin(0x9fd3ff),transparent:true,opacity:.5}),g);K.box('Monster frame',[4.6,.3,1.4],[0,1.6,0],iron,g);K.box('Exhaust',[.2,1.2,.2],[-1.4,3.5,.9],iron,g);K.box('Exhaust',[.2,1.2,.2],[-1.4,3.5,-.9],iron,g);
  [[1.6,-1.5],[1.6,1.5],[-1.6,-1.5],[-1.6,1.5]].forEach(function(q){var w=new T.Mesh(new T.CylinderGeometry(1.05,1.05,.8,14),iron);w.rotation.x=Math.PI/2;w.position.set(q[0],1.05,q[1]);g.add(w);wheels.push(w);var hub=new T.Mesh(new T.CylinderGeometry(.45,.45,.85,10),yellow);hub.rotation.x=Math.PI/2;hub.position.set(q[0],1.05,q[1]);g.add(hub);});
  K.box('Number plate',[.04,.8,.8],[2.12,2.4,0],white,g);g.position.set(x,Y,z);c.scene.add(g);g.traverse(function(o){o.userData.keep=true;});return {group:g,wheels:wheels};}
var pilot=c.buildRanger({rifle:false,suit:0xd94a2a});K.unlit(pilot.group);pilot.group.scale.setScalar(.6);pilot.group.position.set(-.4,3.3,0);pilot.group.visible=false;var mine=truck(X-6,Z+RZ-TW/2+2,0xd94a2a,0);mine.group.add(pilot.group);mine.group.rotation.y=0;
c.V.monster1={kind:'buggy',gun:'tracer',name:'Monster truck',obj:{group:mine.group,wheels:mine.wheels,pilot:pilot.group,parts:{},companionSeat:new T.Vector3(-.4,3.4,.9),cockpitEye:new T.Vector3(.2,3.9,0),cockpitFP:true,maxSpeed:28,accel:13,hover:false},theta:0,v:0,enterR:6,springY:Y,springV:0,locked:false};
// three racers lap the oval on their own: waypoints round the dirt, a little slower than you, bouncing over the jumps
var racers=[],WAY=[[X-RX+TW/2,Z+RZ-TW/2],[X+RX-TW/2,Z+RZ-TW/2],[X+RX-TW/2,Z-RZ+TW/2],[X-RX+TW/2,Z-RZ+TW/2]];
[[0x2a5fc4,0],[0xf0c030,1],[0x3a9a3a,2]].forEach(function(q,i){var tr=truck(X-20+i*12,Z+RZ-TW/2-1.5+i*1.2,q[0],i+1);racers.push({g:tr.group,wheels:tr.wheels,wp:1,v:0,speed:17+i*1.5,hop:0,lap:0});});
function stepRacers(dt){racers.forEach(function(r){var p=r.g.position,w=WAY[r.wp],dx=w[0]-p.x,dz=w[1]-p.z,d=Math.hypot(dx,dz);if(d<3){r.wp=(r.wp+1)%WAY.length;if(r.wp===1)r.lap++;return;}var want=r.speed;r.v+=(want-r.v)*Math.min(1,dt*2);var ang=Math.atan2(-dz,dx);r.g.rotation.y+=(Math.atan2(Math.sin(ang-r.g.rotation.y),Math.cos(ang-r.g.rotation.y)))*Math.min(1,dt*4);p.x+=Math.cos(r.g.rotation.y)*r.v*dt;p.z-=Math.sin(r.g.rotation.y)*r.v*dt;
    var h=rampH(p.x,p.z,p.y);if(h!==null){p.y=h;r.hop=Math.max(r.hop,(h-Y)*1.2);}else{if(r.hop>0){p.y=Y+r.hop;r.hop-=dt*4;}else p.y=Y;}r.wheels.forEach(function(wh){wh.rotation.z-=r.v*dt/1.05;});});}
function stepLaps(dt){lapClock+=dt;var v=P.vehicle;if(!v||!v.obj||!v.obj.group)return;var p=v.obj.group.position;if(Math.abs(p.z-(Z+RZ-TW/2))>TW/2+1||Math.abs(p.x-X)>12)return;var side=p.x<X?-1:1;if(lastSide===-1&&side===1){var now=lapClock;if(lapStart!==null){var lt=Math.max(.1,now-lapStart);if(!bestLap||lt<bestLap)bestLap=lt;laps++;c.message('🏁 Lap '+laps+' · '+lt.toFixed(1)+' s'+(lt===bestLap?' — best!':''),2000);c.chime();refresh();}else c.message('🏁 Go! Lap 1 starts now.',1500);lapStart=now;}lastSide=side;}
function update(dt){if(Math.hypot(P.x-X,P.z-Z)>600)return;stepRacers(dt);stepLaps(dt);}
function hud(){if(Math.hypot(P.x-X,P.z-Z)>70)return false;var fm=document.getElementById('friend-mood');if(fm)fm.textContent='🏁 Rally · laps '+laps+(bestLap?' · best '+bestLap.toFixed(1)+' s':'')+' · racers on lap '+Math.max.apply(null,racers.map(function(r){return r.lap+1;}));return false;}
return {update:update,hud:hud,driveH:rampH,deckH:rampH,jumps:jumps,racers:racers,laps:function(){return laps;},best:function(){return bestLap;},
  save:function(){return {laps:laps,best:bestLap};},restore:function(s){if(!s)return;laps=s.laps||0;bestLap=s.best||0;refresh();}};
};

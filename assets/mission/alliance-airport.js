/* Alliance Airport — dictated through the bug box: "an airport and a bunch of planes, like 80 planes, that the army guys and all the
   other guys can go on", and "more people walking around — on Army Island there's no people, only on the base." East of the airstrip
   on Alliance Isle: a terminal with a control tower, a 300 m apron with EIGHTY transport planes in eight rows (instanced, each with a
   boarding ramp), two flyable Alliance Hercules transports by the terminal, and people everywhere — rangers in the four fleets'
   colours walking the terminal, the apron and the ring road, and boarding parties that file up a plane's ramp and come back out. */
window.AIRPORT={x:1565,z:-700,w:300,d:230,terminal:{x:1438,z:-700,w:22,d:64,h:7},tower:{x:1438,z:-745,h:24},rows:8,cols:10,herc:[{x:1420,z:-640,theta:-Math.PI/2},{x:1420,z:-760,theta:Math.PI/2}],kiosk:{x:1425,z:-790}};
(function(){var AP=window.AIRPORT;window.MONORAIL&&window.MONORAIL.stations.push({id:'airport',name:'Alliance Airport',x:AP.kiosk.x,z:AP.kiosk.z});})();
window.createAllianceAirport=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,AP=window.AIRPORT,y0=window.ALLIANCE.y,introShown=false;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.8},o||{}));}
function box(name,x,y,z,w,h,d,m,parent,hard){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(hard)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
var asphalt=mat(0x3a3d42,{roughness:.95}),paint=mat(0xf2efe6),olive=mat(0x5a6a4a,{roughness:.7,metalness:.15}),oliveDark=mat(0x3e4a34),glass=new T.MeshStandardMaterial({color:lin(0xbfe6ff),transparent:true,opacity:.4,emissive:0x2a4a60,emissiveIntensity:.4,side:T.DoubleSide}),concrete=mat(0xb9b4a8),dark=mat(0x22262c),lampMat=new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xfff2c0,emissiveIntensity:1.2}),red=mat(0xb02020),white=mat(0xf0ece2);
// ── Apron, terminal, tower ──
box('Airport apron',AP.x,y0+.06,AP.z,AP.w,.1,AP.d,asphalt);var marks=[];for(var r=0;r<AP.rows;r++)marks.push({x:AP.x,y:y0+.13,z:AP.z-AP.d/2+14+r*27,sx:AP.w-20,sy:.02,sz:.3});K.instanced('Apron lines',new T.BoxGeometry(1,1,1),paint,marks);
(function(){var t=AP.terminal;box('Terminal floor',t.x,y0+.1,t.z,t.w,.1,t.d,concrete);box('Terminal roof',t.x,y0+t.h+.2,t.z,t.w+2,.4,t.d+2,dark);
  box('Terminal wall',t.x-t.w/2,y0+t.h/2,t.z,.4,t.h,t.d,concrete,null,true);box('Terminal wall',t.x,y0+t.h/2,t.z-t.d/2,t.w,t.h,.4,concrete,null,true);box('Terminal wall',t.x,y0+t.h/2,t.z+t.d/2,t.w,t.h,.4,concrete,null,true);
  // the apron side is glass with three doorways
  [-24,0,24].forEach(function(dz){box('Terminal glass',t.x+t.w/2,y0+t.h/2+1.5,t.z+dz+12,.3,t.h-3,16,glass);c.colliders.push({x1:t.x+t.w/2-.2,x2:t.x+t.w/2+.2,y1:y0,y2:y0+t.h,z1:t.z+dz+4,z2:t.z+dz+20});});
  box('Departures board',t.x-t.w/2+.3,y0+4,t.z,.2,2,10,new T.MeshStandardMaterial({color:0x1a2a40,emissive:0x2fa8ff,emissiveIntensity:.8}));for(var i=0;i<6;i++)box('Terminal bench',t.x-4+(i%2)*8,y0+.5,t.z-25+Math.floor(i/2)*22,1.2,.5,5,mat(0x8a6ab0),null,true);
  box('Check-in desk',t.x,y0+.6,t.z-t.d/2+4,12,1.2,1.4,mat(0x3ea8c8),null,true);window.createHarborSign(c,'ALLIANCE AIRPORT · eighty transports on the apron · the two Hercules by the terminal fly (E) · boarding parties all day',t.x,t.z+t.d/2+6,{width:6});
  var tw=AP.tower;box('Control tower',tw.x,y0+tw.h/2,tw.z,6,tw.h,6,concrete,null,true);box('Tower cab',tw.x,y0+tw.h+2,tw.z,9,4,9,glass);box('Tower cab floor',tw.x,y0+tw.h,tw.z,9.4,.4,9.4,dark);box('Tower cab roof',tw.x,y0+tw.h+4.2,tw.z,9.8,.4,9.8,dark);box('Tower beacon',tw.x,y0+tw.h+5.2,tw.z,1,1.4,1,new T.MeshStandardMaterial({color:0xff4040,emissive:0xff2020,emissiveIntensity:2}));
  for(var i=0;i<12;i++){var lx=AP.x-AP.w/2+15+i*(AP.w-30)/11;[AP.z-AP.d/2+3,AP.z+AP.d/2-3].forEach(function(lz){box('Apron lamp post',lx,y0+4.5,lz,.25,9,.25,dark);box('Apron lamp',lx,y0+9.2,lz,1.4,.3,1.4,lampMat);});}})();
// ── Eighty transport planes, instanced part by part, nose to the strip, with a boarding ramp at the tail ──
var slots=[];for(var r=0;r<AP.rows;r++)for(var k=0;k<AP.cols;k++)slots.push({x:AP.x-AP.w/2+60+k*26,z:AP.z-AP.d/2+14+r*27});
(function(){var fus=[],wing=[],tail=[],fin=[],ramp=[],prop=[];slots.forEach(function(s,i){var ry=-Math.PI/2;fus.push({x:s.x,y:y0+2.3,z:s.z,sx:4,sy:3.4,sz:20,ry:0});wing.push({x:s.x,y:y0+3.6,z:s.z+1,sx:24,sy:.5,sz:4.5,ry:0});tail.push({x:s.x,y:y0+4.2,z:s.z-9,sx:9,sy:.4,sz:3,ry:0});fin.push({x:s.x,y:y0+6,z:s.z-9.4,sx:.4,sy:4.5,sz:3.4,ry:0});ramp.push({x:s.x,y:y0+.8,z:s.z-12.5,sx:3,sy:.2,sz:5.5,ry:0});[-7,-3.5,3.5,7].forEach(function(px){prop.push({x:s.x+px,y:y0+3.1,z:s.z+3.4,sx:.3,sy:3,sz:.3,ry:0});});
    c.colliders.push({x1:s.x-2,x2:s.x+2,y1:y0,y2:y0+4,z1:s.z-10,z2:s.z+10});c.colliders.push({x1:s.x-12,x2:s.x+12,y1:y0+3.3,y2:y0+4,z1:s.z-1.2,z2:s.z+3.2});});
  K.instanced('Transport fuselages',new T.BoxGeometry(1,1,1),olive,fus);K.instanced('Transport wings',new T.BoxGeometry(1,1,1),olive,wing);K.instanced('Transport tailplanes',new T.BoxGeometry(1,1,1),olive,tail);K.instanced('Transport fins',new T.BoxGeometry(1,1,1),oliveDark,fin);K.instanced('Transport ramps',new T.BoxGeometry(1,1,1),dark,ramp);K.instanced('Transport propellers',new T.BoxGeometry(1,1,1),dark,prop);})();
// ── Two flyable Hercules transports by the terminal ──
var hercs=[];AP.herc.forEach(function(h,i){var g=new T.Group();g.rotation.order='YZX';g.position.set(h.x,y0+.04,h.z);g.rotation.y=h.theta;c.scene.add(g);var props=[];
  box('Hercules fuselage',0,2.3,0,20,3.4,4,olive,g);box('Hercules nose',10.5,2.3,0,2,2.6,3,oliveDark,g);box('Hercules cockpit',7.5,3.6,0,3,1.2,2.6,glass,g);box('Hercules wing',1,3.7,0,4.5,.5,26,olive,g);box('Hercules tailplane',-9,4.3,0,3,.4,10,olive,g);box('Hercules fin',-9.4,6.2,0,3.4,4.5,.4,oliveDark,g);box('Hercules ramp',-12.5,.8,0,5.5,.2,3,dark,g);
  [-8,-4,4,8].forEach(function(pz){box('Engine',3.4,3.3,pz,3,1.4,1.4,oliveDark,g);var pr=new T.Group();pr.position.set(5,3.3,pz);g.add(pr);K.box('Prop blade',[.3,3.2,.2],[0,0,0],dark,pr);K.box('Prop blade',[.3,.2,3.2],[0,0,0],dark,pr);props.push(pr);});
  [[6,0],[-2,2.2],[-2,-2.2]].forEach(function(q){box('Hercules gear',q[0],.5,q[1],.5,1,.5,dark,g);});for(var w=0;w<8;w++)box('Hercules window',-6+w*1.5,3,2.01,.5,.4,.05,glass,g);box('Alliance roundel',-5,2.4,2.05,2,2,.05,mat(0x2a5fc8),g);
  var pilot=c.buildRanger({rifle:false,suit:0x5a6a4a});K.unlit(pilot.group);pilot.group.scale.setScalar(.75);pilot.group.position.set(7,2.2,0);pilot.group.visible=false;g.add(pilot.group);
  var home={x:h.x,y:y0+.04,z:h.z};var obj={group:g,pilot:pilot.group,thrust:9,maxGround:40,maxAir:70,camDist:34,camLift:4,cockpitEye:new T.Vector3(7.8,3.9,0),companionSeat:new T.Vector3(6,2.6,0),animate:function(v,dt){props.forEach(function(pr){pr.rotation.x+=dt*(3+(v.throttle||0)*40);});},
    reset:function(v){v.theta=h.theta;v.v=0;v.pitch=0;v.roll=0;v.grounded=true;v.throttle=0;v.heave=0;v.pitchRate=0;g.position.set(home.x,c.terrainH(home.x,home.z)+.04,home.z);g.rotation.set(0,h.theta,0);}};
  var key='hercules'+(i+1);c.V[key]={kind:'plane',obj:obj,theta:h.theta,v:0,pitch:0,roll:0,grounded:true,throttle:0,heave:0,name:'Alliance Hercules '+(i+1),enterR:8,locked:false};hercs.push(key);});
window.createHarborSign(c,'ALLIANCE HERCULES · E boards · Space throttles, S lifts off along the apron edge',AP.herc[0].x+12,AP.herc[0].z+18,{width:4.5});
// ── People: walkers on waypoint loops, and boarding parties that file up a ramp, vanish inside, and come back out ──
var SUITS=[0x3ea8c8,0xd25a3a,0x8a929a,0x6a4a30],people=[],A=window.ALLIANCE;
function walker(x,z,suit,path,opts){var r=c.buildRanger({rifle:false,suit:suit});K.unlit&&K.unlit(r.group);r.group.position.set(x,c.terrainH(x,z),z);c.scene.add(r.group);var w={r:r,path:path,i:0,walk:Math.random()*6,speed:1.6+Math.random()*.5,hide:0,board:opts&&opts.board};people.push(w);return w;}
var t=AP.terminal;
for(var i=0;i<12;i++){var lx=t.x+t.w/2+6+(i%3)*6,lz=t.z-28+i*5;walker(lx,lz,SUITS[i%4],[[lx,lz],[lx+30+i*8,lz+(i%2?20:-20)],[lx+10,lz+30],[lx,lz]]);}
for(var q=0;q<4;q++){var ang=q*Math.PI/2+Math.PI/4,qx=A.x+Math.cos(ang)*A.quarter,qz=A.z+Math.sin(ang)*A.quarter;for(var i=0;i<3;i++){var a2=ang+(i-1)*.3,rx=A.x+Math.cos(a2)*A.ring,rz=A.z+Math.sin(a2)*A.ring;walker(qx+i*4,qz,SUITS[q],[[qx+i*4,qz],[rx,rz],[A.x+Math.cos(a2+.25)*A.ring,A.z+Math.sin(a2+.25)*A.ring],[qx+i*4,qz]]);}}
// boarding parties: three rangers each, assigned to a plane; they walk from the terminal doors to the ramp, go in, and come back out
var parties=[];for(var p=0;p<6;p++){var s=slots[30+Math.floor(p/3)*10+(p%3)],door=[t.x+t.w/2+2,t.z-24+(p%3)*24+12],members=[];for(var i=0;i<3;i++)members.push(walker(door[0]+i*1.5,door[1]+i,SUITS[p%4],[[door[0]+i*1.5,door[1]+i],[s.x,s.z-18],[s.x,s.z-13]],{board:true}));parties.push({members:members,plane:s,t:p*4});}
function stepWalker(w,dt,now){var g=w.r.group;if(w.hide>0){w.hide-=dt;g.visible=false;if(w.hide<=0){g.visible=true;w.i=w.path.length-1;w.back=true;}return;}
  var tgt=w.back?w.path[Math.max(0,w.i-1)]:w.path[(w.i+1)%w.path.length],dx=tgt[0]-g.position.x,dz=tgt[1]-g.position.z,d=Math.hypot(dx,dz);
  if(d<.6){if(w.back){w.i--;if(w.i<=0){w.back=false;w.i=0;}}else{w.i=(w.i+1)%w.path.length;if(w.board&&w.i===w.path.length-1){w.hide=6+Math.random()*4;return;}}return;}
  g.position.x+=dx/d*w.speed*dt;g.position.z+=dz/d*w.speed*dt;g.position.y=c.terrainH(g.position.x,g.position.z);g.rotation.y=Math.atan2(-dz,dx);w.walk+=dt;w.r.limbs.legs.forEach(function(l,i){l.rotation.z=Math.sin(w.walk*6+i*Math.PI)*.5;});w.r.limbs.arms.forEach(function(l,i){l.rotation.z=Math.sin(w.walk*6+i*Math.PI+Math.PI)*.3;});}
// ── Behaviour ──
function nearby(){return Math.hypot(P.x-A.x,P.z-A.z)<A.r*1.15&&P.y<200;}
function update(dt){var now=c.clock();if(!introShown&&Math.abs(P.x-AP.x)<AP.w/2+40&&Math.abs(P.z-AP.z)<AP.d/2+40&&P.mode==='foot'){introShown=true;c.message('Alliance Airport: eighty transports on the apron, and the two Hercules by the terminal are yours to fly. The troops board all day — watch a party file up a ramp.',6000);}
  if(!nearby())return;people.forEach(function(w){stepWalker(w,dt,now);});}
function hud(){if(!(Math.abs(P.x-AP.x)<AP.w/2+30&&Math.abs(P.z-AP.z)<AP.d/2+30&&P.y<60))return false;var el=document.getElementById('interaction');document.getElementById('journey-title').textContent='Alliance Airport';var boarding=parties.filter(function(pt){return pt.members.some(function(m){return m.hide>0;});}).length;document.getElementById('bearing-label').textContent=slots.length+' transports on the apron · '+people.length+' people about · '+boarding+' parties boarding';document.getElementById('friend-mood').textContent='The Hercules by the terminal fly · E boards';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=P.mode!=='foot'?'E · Get out':c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){return false;},nearby:nearby,slots:slots,people:people,parties:parties,hercs:hercs,checkpoint:function(){return {x:AP.kiosk.x+6,z:AP.kiosk.z+6};}};
};

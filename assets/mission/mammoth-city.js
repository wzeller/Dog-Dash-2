/* Mammoth City — dictated through the bug box: "a city right here with big big skyscrapers, and you can go in them, every floor; a hotel,
   a bank; you can get jobs, from like a pizza place, and use the motorcycle for a pizza motorcycle and deliver them to houses."
   A hilltop district on the north-east of Mammoth Isle: a street grid with eight skyscrapers whose glass lifts stop at every floor
   (E rides up a floor, R rides down), the Mammoth Grand hotel, the First Bank of Mammoth with a vault, Pebble's Pizza with delivery jobs
   to the village houses on the pizza motorcycle, and people strolling the sidewalks. */
window.MAMMOTH_CITY={x:-1250,z:640,w:230,d:190,y:30,
  towers:[{name:'Tusk Tower',dx:-80,dz:-60,w:22,d:22,floors:16,tint:0x5a7fb0},{name:'Mammoth Grand Hotel',dx:0,dz:-60,w:26,d:22,floors:12,tint:0xb08a5a,hotel:true},{name:'Ivory Spire',dx:80,dz:-60,w:20,d:20,floors:20,tint:0x9aa6b4},
    {name:'First Bank of Mammoth',dx:-80,dz:10,w:26,d:20,floors:3,tint:0xc9b27a,bank:true},{name:'Pebble\'s Pizza',dx:0,dz:10,w:18,d:14,floors:2,tint:0xd25a3a,pizza:true},{name:'Glacier Tower',dx:80,dz:10,w:22,d:22,floors:14,tint:0x7fb0c0},
    {name:'Woolly Heights',dx:-80,dz:75,w:22,d:22,floors:10,tint:0x8a7a9a},{name:'Steppe Plaza',dx:0,dz:75,w:24,d:20,floors:8,tint:0x6a8a6a},{name:'Summit One',dx:80,dz:75,w:20,d:20,floors:18,tint:0x4a5a7a}],
  streets:{xs:[-40,40],zs:[-25,42]},kiosk:{dx:-100,dz:-85},FLOOR_H:4};
(function(){var C=window.MAMMOTH_CITY;C.towers.forEach(function(t){t.x=C.x+t.dx;t.z=C.z+t.dz;});C.kiosk.x=C.x+C.kiosk.dx;C.kiosk.z=C.z+C.kiosk.dz;
  var M=window.MAMMOTH_ISLE;if(M){M.city=C;M.roads.push([[-1330,400,8],[-1310,470,14],[-1290,520,24],[-1270,560,30],[-1250,600,30]]);}
  window.MONORAIL&&window.MONORAIL.stations.push({id:'city',name:'Mammoth City',x:C.kiosk.x,z:C.kiosk.z});})();
window.createMammothCity=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.MAMMOTH_CITY,y0=C.y,FH=C.FLOOR_H,introShown=false;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.8},o||{}));}
function box(name,x,y,z,w,h,d,m,parent,hard){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(hard)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
function inst(){var m=K.instanced.apply(null,arguments);m.frustumCulled=false;return m;}
var asphalt=mat(0x33363a,{roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),pavement=mat(0xb9b4a8),paint=mat(0xf2efe6),dark=mat(0x22262c),steel=mat(0x8a929a,{metalness:.5,roughness:.4}),frameMat=mat(0x22303a,{metalness:.6,roughness:.4}),glass=new T.MeshStandardMaterial({color:lin(0xbfe6ff),transparent:true,opacity:.35,emissive:0x2a4a60,emissiveIntensity:.4,side:T.DoubleSide}),lampMat=new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xfff2c0,emissiveIntensity:1.2}),gold=mat(0xe2b23a,{metalness:.5,roughness:.35}),red=mat(0xd25a3a),white=mat(0xf0ece2),wood=mat(0x5a3f2a);
// ── Streets: one asphalt sheet, sidewalks, lane paint, lamps ──
box('City pavement',C.x,y0+.1,C.z,C.w,.14,C.d,pavement);
var paintItems=[];C.streets.xs.forEach(function(sx){box('City street',C.x+sx,y0+.22,C.z,14,.12,C.d,asphalt);for(var z=-C.d/2+6;z<C.d/2;z+=10)paintItems.push({x:C.x+sx,y:y0+.3,z:C.z+z,sx:.25,sy:.03,sz:5});});
C.streets.zs.forEach(function(sz){box('City street',C.x,y0+.22,C.z+sz,C.w,.12,14,asphalt);for(var x=-C.w/2+6;x<C.w/2;x+=10)paintItems.push({x:C.x+x,y:y0+.3,z:C.z+sz,sx:5,sy:.03,sz:.25});});inst('Lane paint',new T.BoxGeometry(1,1,1),paint,paintItems);
box('City street',C.x,y0+.22,C.z-C.d/2+8,C.w,.12,14,asphalt);
var lamps=[];for(var x=-C.w/2+10;x<C.w/2;x+=30)for(var z=-C.d/2+10;z<C.d/2;z+=30){if(C.towers.some(function(t){return Math.abs(C.x+x-t.x)<t.w/2+4&&Math.abs(C.z+z-t.z)<t.d/2+4;}))continue;lamps.push({x:C.x+x,z:C.z+z});}
inst('Street lamp posts',new T.BoxGeometry(1,1,1),dark,lamps.map(function(l){return {x:l.x,y:y0+3.2,z:l.z,sx:.22,sy:6.4,sz:.22};}));inst('Street lamps',new T.BoxGeometry(1,1,1),lampMat,lamps.map(function(l){return {x:l.x,y:y0+6.5,z:l.z,sx:1,sy:.3,sz:1};}));
// ── Towers: a glass shell with a hollow lobby, a walkable room on every floor, and a glass lift on the south face ──
var towers=[],lifts=[];
C.towers.forEach(function(t,ti){var H=t.floors*FH,g=new T.Group();c.scene.add(g);var shell=mat(t.tint,{roughness:.5,metalness:.2});
  // the four walls, full height, with a door gap in the south wall and lift door gaps on every floor
  var x1=t.x-t.w/2,x2=t.x+t.w/2,z1=t.z-t.d/2,z2=t.z+t.d/2;
  box('Tower wall',t.x,y0+H/2,z1,t.w,H,.4,shell,g,true);box('Tower wall',x1,y0+H/2,t.z,.4,H,t.d,shell,g,true);box('Tower wall',x2,y0+H/2,t.z,.4,H,t.d,shell,g,true);
  // south wall: door at the middle (ground), lift doors at x = t.x+t.w/2-4 on every floor; built as two full-height segments plus per-floor lintels
  var lx=x2-4;box('Tower wall',(x1+t.x-2.5)/2,y0+H/2,z2,t.x-2.5-x1,H,.4,shell,g,true);box('Tower wall',(t.x+2.5+lx-1.8)/2,y0+H/2,z2,lx-1.8-t.x-2.5,H,.4,shell,g,true);box('Tower wall',(lx+1.8+x2)/2,y0+H/2,z2,x2-lx-1.8,H,.4,shell,g,true);
  box('Tower door lintel',t.x,y0+FH-.5,z2,5,1,.4,shell,g,true);box('Tower door lintel',t.x,y0+FH+(H-FH)/2,z2,5,H-FH,.4,shell,g,true);
  var lintels=[],sills=[];for(var f=0;f<t.floors;f++){var ly=y0+f*FH+FH-.5;lintels.push({x:lx,y:ly,z:z2,sx:3.6,sy:1,sz:.4});c.colliders.push({x1:lx-1.8,x2:lx+1.8,y1:ly-.5,y2:ly+.5,z1:z2-.2,z2:z2+.2});if(f>0){sills.push({x:lx,y:y0+f*FH+.15,z:z2+.3,sx:3.4,sy:.3,sz:1.4});c.platforms.push({x1:lx-1.7,x2:lx+1.7,z1:z2-.8,z2:z2+.6,yAt:(function(yy){return function(){return yy;};})(y0+f*FH+.3)});}}
  inst('Lift door lintels',new T.BoxGeometry(1,1,1),shell,lintels,g);if(sills.length)inst('Lift thresholds',new T.BoxGeometry(1,1,1),frameMat,sills,g);
  box('Tower roof',t.x,y0+H+.2,t.z,t.w+.8,.4,t.d+.8,dark,g);box('Roof box',t.x,y0+H+1.6,t.z,4,2.4,4,dark,g);
  // window bands per floor on every face
  var bands=[];for(var f=0;f<t.floors;f++){var by=y0+f*FH+FH*.55;bands.push({x:t.x,y:by,z:z1-.25,sx:t.w-1.5,sy:1.6,sz:.1});bands.push({x:t.x,y:by,z:z2+.25,sx:t.w-1.5,sy:1.6,sz:.1});bands.push({x:x1-.25,y:by,z:t.z,sx:.1,sy:1.6,sz:t.d-1.5});bands.push({x:x2+.25,y:by,z:t.z,sx:.1,sy:1.6,sz:t.d-1.5});}
  inst('Tower windows',new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:lin(0x9fd8ff),emissive:0x1f3f66,emissiveIntensity:.8,roughness:.3,metalness:.4}),bands,g);
  // floors: slab + ceiling per floor (instanced), platforms, and furniture by building type
  // every floor is a different kind of room: office, meeting room, gym, cafe, apartment, storeroom, arcade, garden (the hotel: a bedroom on every floor)
  var KINDS=['office','meeting','gym','cafe','apartment','store','arcade','garden'],slabs=[],furn={},kinds=[];function add(kind,item){(furn[kind]=furn[kind]||[]).push(item);}
  for(var f=0;f<t.floors;f++){var fy=y0+f*FH;if(f>0){slabs.push({x:t.x,y:fy+.15,z:t.z,sx:t.w-.8,sy:.3,sz:t.d-.8});c.platforms.push({x1:x1+.4,x2:x2-.4,z1:z1+.4,z2:z2-.4,yAt:(function(yy){return function(){return yy;};})(fy+.3)});}
    if(t.pizza||t.bank)continue;var kind=t.hotel?'bedroom':KINDS[(f*3+ti*5)%KINDS.length];kinds.push(kind);var cx=t.x,cz=t.z,w=t.w,d=t.d;
    if(kind==='bedroom'){for(var k=0;k<3;k++)add('bed',{x:cx-w/2+5+k*(w-10)/2,y:fy+.75,z:cz+(k%2?-1:1)*(d/2-5),sx:3.6,sy:.9,sz:5});add('rug',{x:cx,y:fy+.32,z:cz,sx:8,sy:.04,sz:6});}
    else if(kind==='office'){for(var k=0;k<6;k++)add('desk',{x:cx-w/2+5+(k%3)*(w-10)/2,y:fy+.75,z:cz+(k<3?-1:1)*(d/2-5),sx:2.6,sy:.9,sz:1.4});add('plant',{x:cx+w/2-3,y:fy+1.1,z:cz,sx:1,sy:1.6,sz:1});}
    else if(kind==='meeting'){add('table',{x:cx,y:fy+.8,z:cz,sx:8,sy:.2,sz:3,colour:1});for(var k=0;k<8;k++)add('chair',{x:cx-3.5+(k%4)*2.3,y:fy+.6,z:cz+(k<4?-2.2:2.2),sx:.8,sy:1.2,sz:.8});add('screen',{x:cx-w/2+.5,y:fy+2.6,z:cz,sx:.2,sy:2,sz:5});}
    else if(kind==='gym'){for(var k=0;k<4;k++)add('bench',{x:cx-w/2+5+k*(w-10)/3,y:fy+.5,z:cz-d/2+4,sx:2,sy:.5,sz:.8});for(var k=0;k<3;k++)add('mat',{x:cx-4+k*4,y:fy+.33,z:cz+3,sx:3,sy:.06,sz:2});add('rack',{x:cx+w/2-2,y:fy+1,z:cz+d/2-3,sx:3,sy:1.6,sz:.6});}
    else if(kind==='cafe'){for(var k=0;k<6;k++){add('table',{x:cx-w/2+5+(k%3)*(w-10)/2,y:fy+.8,z:cz+(k<3?-1:1)*4,sx:1.6,sy:.1,sz:1.6});add('tablepost',{x:cx-w/2+5+(k%3)*(w-10)/2,y:fy+.45,z:cz+(k<3?-1:1)*4,sx:.15,sy:.8,sz:.15});}add('counter',{x:cx,y:fy+.6,z:cz-d/2+2.5,sx:9,sy:1.2,sz:1.2,colour:2});}
    else if(kind==='apartment'){add('sofa',{x:cx-4,y:fy+.55,z:cz+3,sx:4,sy:.9,sz:1.6,colour:3});add('tv',{x:cx-4,y:fy+1.4,z:cz-d/2+1,sx:3,sy:1.6,sz:.2});add('bed',{x:cx+w/2-5,y:fy+.75,z:cz-d/2+5,sx:3.6,sy:.9,sz:5});add('rug',{x:cx-2,y:fy+.32,z:cz+2,sx:6,sy:.04,sz:5});}
    else if(kind==='store'){for(var k=0;k<10;k++)add('crate',{x:cx-w/2+3+(k%5)*(w-6)/4,y:fy+.8,z:cz+(k<5?-1:1)*(d/2-4),sx:1.6,sy:1.6,sz:1.6});}
    else if(kind==='arcade'){for(var k=0;k<6;k++)add('cabinet',{x:cx-w/2+4+k*(w-8)/5,y:fy+1,z:cz-d/2+1.5,sx:1.2,sy:2,sz:1,colour:4});add('rug',{x:cx,y:fy+.32,z:cz+2,sx:w-6,sy:.04,sz:6,colour:5});}
    else if(kind==='garden'){for(var k=0;k<8;k++)add('plant',{x:cx-w/2+3+(k%4)*(w-6)/3,y:fy+1.1,z:cz+(k<4?-1:1)*(d/2-4),sx:1.2,sy:1.8,sz:1.2});add('pond',{x:cx,y:fy+.34,z:cz,sx:5,sy:.08,sz:4});}}
  inst('Tower floors',new T.BoxGeometry(1,1,1),mat(0x8a8f96),slabs,g);t.kinds=kinds;
  var FURN_MAT={bed:mat(0xd94a4a),rug:mat(0x2f7f8a),desk:wood,plant:mat(0x2f8a3a),table:wood,chair:mat(0x3a4a6a),screen:mat(0x111111),bench:mat(0x3a3a3a),mat:mat(0x3a6fc4),rack:dark,tablepost:dark,counter:mat(0xd25a3a),sofa:mat(0x3a6a40),tv:mat(0x111111),crate:mat(0x8a6a48),cabinet:mat(0x8a3ab0),pond:new T.MeshStandardMaterial({color:lin(0x7fdcff),transparent:true,opacity:.7})};
  Object.keys(furn).forEach(function(k){inst('Room '+k,new T.BoxGeometry(1,1,1),FURN_MAT[k]||wood,furn[k],g);});
  // lobby: reception desk, a sign, lamps
  box('Lobby desk',t.x,y0+.6,t.z-t.d/2+4,8,1.2,1.4,wood,g,true);box('Lobby lamp',t.x,y0+FH-.4,t.z,3,.15,1,lampMat,g);
  window.createHarborSign(c,t.name.toUpperCase()+' · '+t.floors+' floors · the glass lift is on the south face: E up a floor, R down',t.x-t.w/2-3,z2+5,{width:4.5});
  // the lift: a glass car outside the south face at x = lx; it stops at every floor
  var lift=new T.Group();lift.position.set(lx,y0,z2+1.8);c.scene.add(lift);
  box('Lift floor',0,.03,0,2.8,.06,2.8,frameMat,lift);box('Lift roof',0,3.1,0,2.8,.2,2.8,frameMat,lift);box('Lift glass',1.35,1.6,0,.1,2.8,2.8,glass,lift);box('Lift glass',-1.35,1.6,0,.1,2.8,2.8,glass,lift);box('Lift glass',0,1.6,1.35,2.8,2.8,.1,glass,lift);
  [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(function(q){box('Lift post',q[0],1.6,q[1],.12,3.2,.12,frameMat,lift);});
  c.platforms.push({frame:lift,x1:-1.5,x2:1.5,z1:-1.5,z2:1.5,yAt:function(){return .06;}});
  [[1.4,0,.1,2.8],[-1.4,0,.1,2.8],[0,1.4,2.8,.1]].forEach(function(q){c.colliders.push({frame:lift,x1:q[0]-q[2]/2,x2:q[0]+q[2]/2,y1:.2,y2:3,z1:q[1]-q[3]/2,z2:q[1]+q[3]/2});});
  inst('Lift rails',new T.BoxGeometry(1,1,1),frameMat,[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]].map(function(q){return {x:lx+q[0],y:y0+H/2,z:z2+1.8+q[1],sx:.14,sy:H+.4,sz:.14};}));
  var L={tower:t,group:lift,x:lx,z:z2+1.8,floor:0,ride:null,floors:t.floors};lifts.push(L);
  towers.push({t:t,g:g,lift:L,H:H});});
// ── Bank: counter, teller, vault with a prize (opens once) ──
var bankT=C.towers.find(function(t){return t.bank;}),bank={opened:false,taken:false};
(function(){var t=bankT;box('Bank counter',t.x,y0+.6,t.z,12,1.2,1.2,gold,null,true);var teller=c.buildRanger({rifle:false,suit:0x2a3a6a});teller.group.position.set(t.x,y0,t.z+1.4);teller.group.rotation.y=0;c.scene.add(teller.group);
  bank.vaultX=t.x-t.w/2+6;bank.vaultZ=t.z+t.d/2-4;box('Vault frame',bank.vaultX,y0+2,bank.vaultZ,6,4,1,dark);bank.door=box('Vault door',bank.vaultX,y0+1.8,bank.vaultZ-.6,4,3.6,.5,steel);c.colliders.push({x1:bank.vaultX-2,x2:bank.vaultX+2,y1:y0,y2:y0+3.6,z1:bank.vaultZ-.9,z2:bank.vaultZ-.3,keep:true});bank.col=c.colliders[c.colliders.length-1];
  box('Vault wheel',bank.vaultX,y0+1.8,bank.vaultZ-.9,1,1,.2,gold);box('Gold stack',bank.vaultX-1.5,y0+.5,bank.vaultZ+.8,1,1,1,gold);box('Gold stack',bank.vaultX+1.5,y0+.5,bank.vaultZ+.8,1,1,1,gold);box('Gold stack',bank.vaultX,y0+.5,bank.vaultZ+.8,1,1,1,gold);})();
// ── Pebble's Pizza: counter, oven, the pizza motorcycle outside, delivery jobs ──
var pizzaT=C.towers.find(function(t){return t.pizza;}),job={active:false,house:null,delivered:0,coins:0,t:0,best:0};
(function(){var t=pizzaT;box('Pizza counter',t.x,y0+.6,t.z-2,8,1.2,1.2,red,null,true);box('Pizza oven',t.x+5,y0+1.2,t.z-t.d/2+2,3,2.4,2,mat(0x6a5a50),null,true);box('Oven glow',t.x+5,y0+1,t.z-t.d/2+3.05,1.4,.8,.05,new T.MeshStandardMaterial({color:0xff8a30,emissive:0xff5a10,emissiveIntensity:2}));
  var chef=c.buildRanger({rifle:false,suit:0xffffff});chef.group.position.set(t.x,y0,t.z-.4);chef.group.rotation.y=0;c.scene.add(chef.group);for(var i=0;i<4;i++)box('Pizza box stack',t.x-3+i*.6,y0+1.4+i*.3,t.z-2,.5,.3,.5,mat(0xe8c08a));
  window.createHarborSign(c,'PEBBLE\'S PIZZA · E at the counter takes a delivery job · the pizza motorcycle waits outside',t.x+t.w/2+4,t.z+t.d/2+5,{width:4.5});})();
var bikeHome={x:pizzaT.x+pizzaT.w/2+5,z:pizzaT.z+pizzaT.d/2+4,theta:0};
(function(){var model=window.createDogDashMotorcycle&&window.createDogDashMotorcycle(T,c.env);if(!model)return;var g=model.group;var rider=c.buildRanger({suit:0xd25a3a,rifle:false});rider.group.position.set(-.25,.63,0);rider.group.scale.setScalar(.82);rider.group.rotation.z=-.35;rider.limbs.legs.forEach(function(l){l.rotation.z=.48;l.position.z*=2;});rider.limbs.arms.forEach(function(l){l.rotation.z=1.65;l.scale.y=1.2;});rider.group.visible=false;g.add(rider.group);model.pilot=rider.group;
  var crate=K.box('Pizza crate',[.8,.6,.7],[-.9,.95,0],red,g);K.box('Pizza crate lid',[.85,.1,.75],[-.9,1.28,0],white,g);job.crate=crate;g.position.set(bikeHome.x,c.terrainH(bikeHome.x,bikeHome.z)+.06,bikeHome.z);c.scene.add(g);
  c.V.pizzabike={kind:'motorcycle',obj:model,theta:0,v:0,name:'Pizza motorcycle',enterR:4,locked:false};})();
// ── Cars with drivers on the streets: box-built hatchbacks that loop the grid and stop for you ──
var cars=[],CAR_COLOURS=[0xd25a3a,0x3a6fc4,0xe2b23a,0xf0ece2,0x2a2320,0x3a8a4a];
(function(){var loops=[];C.streets.xs.forEach(function(sx,i){loops.push([[C.x+sx-3,C.z-C.d/2+10],[C.x+sx-3,C.z+C.d/2-10],[C.x+sx+3,C.z+C.d/2-10],[C.x+sx+3,C.z-C.d/2+10]]);});C.streets.zs.forEach(function(sz,i){loops.push([[C.x-C.w/2+10,C.z+sz+3],[C.x+C.w/2-10,C.z+sz+3],[C.x+C.w/2-10,C.z+sz-3],[C.x-C.w/2+10,C.z+sz-3]]);});
  for(var i=0;i<8;i++){var g=new T.Group();c.scene.add(g);var col=mat(CAR_COLOURS[i%CAR_COLOURS.length]);box('Car body',0,.7,0,3.6,.7,1.8,col,g);box('Car cabin',-.2,1.3,0,2,.6,1.5,glass,g);box('Car bumper',1.85,.5,0,.15,.3,1.7,dark,g);box('Headlamp',1.82,.75,.6,.1,.2,.3,lampMat,g);box('Headlamp',1.82,.75,-.6,.1,.2,.3,lampMat,g);var wheels=[];[[1.1,.95],[1.1,-.95],[-1.1,.95],[-1.1,-.95]].forEach(function(q){var w=new T.Mesh(new T.CylinderGeometry(.35,.35,.3,10),dark);w.rotation.x=Math.PI/2;w.position.set(q[0],.35,q[1]);g.add(w);wheels.push(w);});
    var driver=c.buildRanger({rifle:false,suit:CAR_COLOURS[(i+3)%CAR_COLOURS.length]});K.unlit&&K.unlit(driver.group);driver.group.scale.setScalar(.55);driver.group.position.set(-.2,.75,0);driver.group.rotation.y=-Math.PI/2;g.add(driver.group);
    var loop=loops[i%loops.length],start=(i*7+Math.floor(i/loops.length)*2)%loop.length;g.position.set(loop[start][0],y0+.3,loop[start][1]);cars.push({g:g,loop:loop,i:start,speed:0,wheels:wheels});}})();
function stepCar(car,dt){var g=car.g,tgt=car.loop[(car.i+1)%car.loop.length],dx=tgt[0]-g.position.x,dz=tgt[1]-g.position.z,d=Math.hypot(dx,dz);if(d<1){car.i=(car.i+1)%car.loop.length;return;}
  var fx=dx/d,fz=dz/d,px=P.x-g.position.x,pz=P.z-g.position.z,along=px*fx+pz*fz,side=Math.abs(px*fz-pz*fx),ahead=P.mode!=='plane'&&P.mode!=='helicopter'&&along>-1&&along<12&&side<3,want=ahead?0:9;car.speed+=(want-car.speed)*Math.min(1,dt*(ahead?8:2));g.position.x+=dx/d*car.speed*dt;g.position.z+=dz/d*car.speed*dt;g.rotation.y=Math.atan2(-dz,dx);car.wheels.forEach(function(w){w.rotation.y-=car.speed*dt/.35;});}
// ── People strolling the sidewalks ──
var people=[];for(var i=0;i<10;i++){var r=c.buildRanger({rifle:false,suit:[0x3ea8c8,0xd25a3a,0x6a8a4a,0x8a6ab0,0xe2b23a][i%5]});K.unlit&&K.unlit(r.group);var side=C.streets.xs[i%2],px=C.x+side+(i%4<2?-9:9),pz=C.z-C.d/2+20+i*14;r.group.position.set(px,y0,pz);c.scene.add(r.group);people.push({r:r,x:px,z:pz,dir:i%2?1:-1,walk:Math.random()*6,span:40+i*4});}
window.createHarborSign(c,'MAMMOTH CITY · skyscrapers with lifts to every floor · the Grand Hotel · the First Bank · Pebble\'s Pizza · people on the streets',C.kiosk.x+8,C.kiosk.z+8,{width:6});
// ── Behaviour ──
function nearby(){return Math.abs(P.x-C.x)<C.w/2+90&&Math.abs(P.z-C.z)<C.d/2+90&&P.y<160;}
function liftAt(){for(var i=0;i<lifts.length;i++){var L=lifts[i];if(P.mode==='foot'&&Math.abs(P.x-L.x)<2&&Math.abs(P.z-L.z)<2&&Math.abs(P.y-(L.group.position.y+.06))<2)return L;}return null;}
function liftFloor(L){return Math.round((L.group.position.y-y0)/FH);}
function stopY(f){return f===0?0:f*FH+.24;}
function ride(L,to){to=Math.max(0,Math.min(L.floors-1,to));if(to===liftFloor(L)&&!L.ride)return;L.ride={to:to};P.x=L.x;P.z=L.z;c.message(to===0?'Lift: lobby.':'Lift: floor '+to+' of '+L.tower.name+'.',1500);c.chime();}
var houses=function(){return c.mammothRef&&c.mammothRef()?c.mammothRef().houses:[];};
var beacon=new T.Mesh(new T.CylinderGeometry(1.2,2.5,160,10,1,true),new T.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));beacon.visible=false;c.scene.add(beacon);var beaconRing=new T.Mesh(new T.TorusGeometry(7,.5,8,30),new T.MeshBasicMaterial({color:0xffd24a}));beaconRing.rotation.x=Math.PI/2;beaconRing.visible=false;c.scene.add(beaconRing);
function startJob(){var hs=houses().filter(function(h){return h.thing?h.thing.alive!==false:true;});if(!hs.length){c.message('No houses to deliver to right now.',2000);return;}var h=hs[Math.floor(Math.random()*hs.length)];job.active=true;job.house=h;job.t=0;if(job.crate)job.crate.visible=true;beacon.visible=beaconRing.visible=true;beacon.position.set(h.x,c.terrainH(h.x,h.z)+80,h.z);beaconRing.position.set(h.x,c.terrainH(h.x,h.z)+.3,h.z);c.message('🍕 Job: deliver to the house under the yellow beacon in the village. Take the pizza motorcycle — E at the door delivers.',5000);c.chime();}
function deliver(){var h=job.house;job.active=false;beacon.visible=beaconRing.visible=false;job.delivered++;var fast=job.t<60;job.coins+=fast?15:10;job.best=job.best?Math.min(job.best,job.t):job.t;c.message('🍕 Delivered in '+Math.round(job.t)+' s! +'+(fast?15:10)+' coins (total '+job.coins+').'+(job.delivered===10?' Ten deliveries — the pizza place hands you a mega bomb.':''),4500);if(job.delivered===10){var inv=c.verdantRef&&c.verdantRef()&&c.verdantRef().inv;if(inv)inv.mega=(inv.mega||0)+1;}c.chime();}
function update(dt){var now=c.clock();if(!introShown&&nearby()&&P.mode==='foot'){introShown=true;c.message('Mammoth City. Every skyscraper has a glass lift on its south face — E rides up a floor, R rides down. Pebble\'s Pizza gives delivery jobs; the First Bank keeps a vault.',7000);}
  lifts.forEach(function(L){if(!L.ride)return;var want=y0+stopY(L.ride.to),dy=want-L.group.position.y,step=Math.sign(dy)*Math.min(Math.abs(dy),4*dt);L.group.position.y+=step;if(Math.abs(want-L.group.position.y)<.01){L.group.position.y=want;L.ride=null;}});
  if(job.active){job.t+=dt;beacon.material.opacity=.25+Math.sin(now*3)*.12;beaconRing.scale.setScalar(1+Math.sin(now*3)*.15);}
  if(!nearby())return;
  cars.forEach(function(car){stepCar(car,dt);});
  people.forEach(function(p){p.walk+=dt;var g=p.r.group;g.position.z+=p.dir*1.4*dt;if(Math.abs(g.position.z-p.z)>p.span/2)p.dir=-p.dir;g.rotation.y=p.dir>0?-Math.PI/2:Math.PI/2;p.r.limbs.legs.forEach(function(l,i){l.rotation.z=Math.sin(p.walk*6+i*Math.PI)*.5;});});
  // R rides the lift down (E rides up through the interact chain)
  var k=c.input();var L=liftAt();if(L&&k.KeyR&&!L.ride&&!liftRDown){liftRDown=true;L.dir=-1;ride(L,liftFloor(L)-1);}if(!k.KeyR)liftRDown=false;}
var liftRDown=false;
function action(){if(P.mode!=='foot')return null;var L=liftAt();if(L&&!L.ride){var f=liftFloor(L);if(f>=L.floors-1)L.dir=-1;if(f<=0)L.dir=1;var next=f+(L.dir||1);return {text:(L.dir<0?'E · Lift down to floor '+next:'E · Lift up to floor '+next)+' of '+(L.floors-1)+' · R goes down',run:function(){ride(L,next);}};}
  var t=pizzaT;if(near(t.x,t.z-3.5,3))return job.active?{text:'E · Delivery already on — the house is marked in the village',run:function(){c.message('Deliver the pizza first: the house at '+Math.round(job.house.x)+', '+Math.round(job.house.z)+'.',2500);}}:{text:'E · Take a pizza delivery job ('+job.coins+' coins earned)',run:startJob};
  if(job.active&&job.house&&Math.hypot(P.x-job.house.x,P.z-job.house.z)<9)return {text:'E · Deliver the pizza',run:deliver};
  if(P.mode==='foot'&&P.vehicle===null&&job.active&&c.V.pizzabike&&Math.hypot(P.x-c.V.pizzabike.obj.group.position.x,P.z-c.V.pizzabike.obj.group.position.z)<4){}
  var b=bankT;if(near(b.x,b.z-1.5,3))return {text:'E · Talk to the teller ('+job.coins+' coins)',run:function(){c.message('Teller: You have '+job.coins+' coins from '+job.delivered+' deliveries. The vault in the corner opens for anyone with twenty coins.',4000);}};
  if(!bank.opened&&near(bank.vaultX,bank.vaultZ-2,3))return {text:job.coins>=20?'E · Open the vault':'E · The vault needs 20 coins ('+job.coins+')',run:function(){if(job.coins<20){c.message('The wheel will not turn. Twenty coins opens it — pizza jobs pay ten to fifteen.',2500);return;}bank.opened=true;bank.door.rotation.y=-1.4;bank.door.position.x-=1.8;bank.col.y1=bank.col.y2=-9999;c.message('The vault swings open.',2000);c.chime();}};
  if(bank.opened&&!bank.taken&&near(bank.vaultX,bank.vaultZ,2.5))return {text:'E · Take the gold',run:function(){bank.taken=true;var inv=c.verdantRef&&c.verdantRef()&&c.verdantRef().inv;if(inv)inv.mega=(inv.mega||0)+2;c.message('💰 The bank\'s gold: two mega bombs for the jet.',3500);c.chime();}};
  return null;}
function hud(){if(!nearby()&&!job.active)return false;var el=document.getElementById('interaction'),a=action();if(nearby()){document.getElementById('journey-title').textContent='Mammoth City';var L=liftAt();document.getElementById('bearing-label').textContent=(L?L.tower.name+' · floor '+liftFloor(L)+'/'+(L.floors-1)+' · ':'')+'coins '+job.coins+' · deliveries '+job.delivered+(bank.taken?' · vault emptied':'');document.getElementById('friend-mood').textContent=job.active?'🍕 Delivery on: house at '+Math.round(job.house.x)+', '+Math.round(job.house.z)+' · '+Math.round(job.t)+' s':(liftAt()&&liftAt().tower.kinds&&liftAt().tower.kinds[liftFloor(liftAt())]?'This floor: '+liftAt().tower.kinds[liftFloor(liftAt())]+' · ':'')+'Lifts: E up · R down · pizza jobs at the counter · mind the cars';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;}
  else{document.getElementById('journey-title').textContent='Pizza delivery';var h=job.house,dx=h.x-P.x,dz=h.z-P.z;document.getElementById('bearing-label').textContent=Math.round(Math.hypot(dx,dz))+' m to the house · '+Math.round(job.t)+' s';document.getElementById('bearing-arrow').textContent=['↑','↗','→','↘','↓','↙','←','↖'][Math.round(((Math.atan2(dx,-dz)-(P.vehicle?P.vehicle.theta-Math.PI/2:P.theta||0))/(Math.PI/4)+16))%8];document.getElementById('friend-mood').textContent='E at the door delivers';document.getElementById('trust').hidden=true;}
  el.textContent=a?a.text:P.mode!=='foot'?'E · Get off':c.freePrompt();el.hidden=!el.textContent;return true;}
function save(){return {coins:job.coins,delivered:job.delivered,best:job.best,bank:{opened:bank.opened,taken:bank.taken}};}
function restore(s){if(!s)return;job.coins=s.coins||0;job.delivered=s.delivered||0;job.best=s.best||0;if(s.bank&&s.bank.opened){bank.opened=true;bank.door.rotation.y=-1.4;bank.door.position.x-=1.8;bank.col.y1=bank.col.y2=-9999;}if(s.bank&&s.bank.taken)bank.taken=true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},nearby:nearby,lifts:lifts,towers:towers,cars:cars,job:job,bank:bank,ride:ride,liftFloor:liftFloor,startJob:startJob,deliver:deliver,save:save,restore:restore,checkpoint:function(){return {x:C.kiosk.x+6,z:C.kiosk.z+6};}};
};

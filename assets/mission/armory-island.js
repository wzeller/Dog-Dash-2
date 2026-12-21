/* Armory Island: a big jungle island far to the south-east. A concrete compound in the middle holds two armories, each with a front
   desk: the Gunsmith builds you a gun of your own design (frame, barrel, ammo, scope, stock, colours) that you carry and fire anywhere
   outdoors, and the Motor Armory builds your own battle car (chassis, wheels, armour, weapon, paint) that you drive like the buggy and
   fire from. A shooting range tests the gun; the ring road tests the car. Designs are saved in this browser and in the save file. */
window.ARMORY={x:2450,z:900,rx:560,rz:480,y:9,pier:{x:2450-560+8,z:900},pad:{w:220,d:150},kiosk:{x:2450+40,z:900+62}};
window.MONORAIL&&window.MONORAIL.stations.push({id:'armory',name:'Armory Island',x:window.ARMORY.kiosk.x,z:window.ARMORY.kiosk.z});
window.armoryHeight=function(x,z,fbm){var A=window.ARMORY,dx=(x-A.x)/A.rx,dz=(z-A.z)/A.rz,r=Math.hypot(dx,dz);function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  if(r>1.18)return -14;var edge=1-smooth(.8,1.05,r),h=-12+edge*(15+(fbm?fbm(x*.006+5,z*.006+21,4):.5)*34);
  var ex=Math.max(Math.abs(x-A.x)-A.pad.w/2,Math.abs(z-A.z)-A.pad.d/2),k=1-smooth(0,34,ex);h=h*(1-k)+A.y*k;
  var roadEnd=A.x-A.pad.w/2+10;if(x>=A.pier.x-6&&x<=roadEnd){var t=(x-A.pier.x)/(roadEnd-A.pier.x),ry=4+(A.y-4)*Math.max(0,Math.min(1,t)),k2=1-smooth(7,26,Math.abs(z-A.z));h=h*(1-k2)+ry*k2;}
  var dock=1-smooth(12,30,Math.hypot((x-A.pier.x)*1.4,z-A.z));h=h*(1-dock)+4*dock;return h;};
window.createArmoryIsland=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,A=window.ARMORY,y0=A.y,introShown=false,openPanel=null;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.75},o||{}));}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
function box(name,x,y,z,w,h,d,m,parent,hard){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(hard)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&Math.abs(P.y-y0)<4;}
var concrete=mat(0x8d9089,{roughness:.95}),asphalt=mat(0x33363c,{roughness:1}),steel=mat(0x5f6a6a,{metalness:.55,roughness:.4}),corr=mat(0x9aa89a,{metalness:.3,roughness:.6}),dark=mat(0x1d2a2a),wood=mat(0x6b4c3b),white=mat(0xf0f0ea),paint=mat(0xe0b040),glass=new T.MeshStandardMaterial({color:0x9fd8ea,transparent:true,opacity:.3,metalness:.4,roughness:.15,depthWrite:false});
// ── The island: a jungle mesh with a tan dirt road from the pier to the compound. ──
var geo=new T.PlaneGeometry(A.rx*2.4,A.rz*2.4,220,190);geo.rotateX(-Math.PI/2);geo.translate(A.x,0,A.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),col=new T.Color();
for(var i=0;i<pos.count;i++){var vx=pos.getX(i),vz=pos.getZ(i);pos.setY(i,Math.hypot((vx-A.x)/A.rx,(vz-A.z)/A.rz)<1.18?window.armoryHeight(vx,vz,c.fbm):-14);}geo.computeVertexNormals();var normals=geo.attributes.normal;
var roadEnd=A.x-A.pad.w/2+10;
for(var i=0;i<pos.count;i++){var y=pos.getY(i),vx=pos.getX(i),vz=pos.getZ(i),steep=1-normals.getY(i);col.setHex(y<2.6?0xbfae72:0x1f5228);if(y>2.6)col.lerp(new T.Color(0x113a1a),Math.min(1,Math.abs(Math.sin(vx*.05)*Math.cos(vz*.045)))*.7);if(y>28)col.lerp(new T.Color(0x3d5a3a),Math.min(1,(y-28)/10));if(steep>.3)col.lerp(new T.Color(0x3a3f33),Math.min(1,(steep-.3)*3));
  if(vx>=A.pier.x-6&&vx<=roadEnd&&Math.abs(vz-A.z)<7)col.setHex(0xa88f5e);col.convertSRGBToLinear();colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
geo.setAttribute('color',new T.BufferAttribute(colors,3));var land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));land.name='Armory Island';land.receiveShadow=true;c.scene.add(land);
// ── Jungle: emergent giants, canopy, understory, ferns, lianas — instanced, kept off the compound, road, pier and kiosk. ──
function clearOf(x,z){if(Math.abs(x-A.x)<A.pad.w/2+10&&Math.abs(z-A.z)<A.pad.d/2+10)return false;if(x>=A.pier.x-70&&x<=roadEnd+4&&Math.abs(z-A.z)<11)return false;if(Math.hypot(x-A.kiosk.x,z-A.kiosk.z)<9)return false;return true;}
var GREENS=[0x1d5a2a,0x24682f,0x2f7a33,0x1a6a3b,0x3f8a34,0x2b7d44,0x4c9438].map(lin),DARKS=[0x16472a,0x1b5230,0x215c2c].map(lin),BLOOMS=[0xff5a3c,0xff8c2a,0xffd23c,0xff4fa0].map(lin);
var trunks=[],canopy=[],ferns=[],leaves=[],shrubs=[],lianas=[],blooms=[],roots=[],palms=[],fronds=[],planted=0;
for(var i=0;i<16000&&planted<1700;i++){var x=A.x+(rand(i,1)-.5)*A.rx*2.1,z=A.z+(rand(i,2)-.5)*A.rz*2.1,y=c.terrainH(x,z);if(y<3||y>44||!clearOf(x,z))continue;planted++;
  if(y<7&&planted%3===0){var ph=6+rand(i,5)*5;palms.push({x:x,y:y+ph/2,z:z,rz:(rand(i,20)-.5)*.3,sx:.5,sy:ph,sz:.5});for(var k=0;k<6;k++)fronds.push({x:x,y:y+ph-.3,z:z,ry:k*1.05+rand(i,21),rz:.5,sx:4.2,sy:.1,sz:1.1});continue;}
  var giant=planted%10===0,h=giant?24+rand(i,5)*8:11+rand(i,5)*9,s=(giant?1.7:.9)+rand(i,6)*.6,tone=GREENS[Math.floor(rand(i,12)*GREENS.length)],tone2=GREENS[Math.floor(rand(i,13)*GREENS.length)];
  trunks.push({x:x,y:y+h/2,z:z,sx:.7*s,sy:h,sz:.7*s});
  canopy.push({x:x,y:y+h-.5,z:z,ry:rand(i,7)*6,sx:9.5*s,sy:3.6*s,sz:8.4*s,color:tone});canopy.push({x:x+2.4*s,y:y+h+1.8*s,z:z-1.6*s,ry:rand(i,8)*6,sx:6*s,sy:2.8*s,sz:5.4*s,color:tone2});canopy.push({x:x-2.2*s,y:y+h-2.6,z:z+2*s,ry:rand(i,14)*6,sx:5.6*s,sy:2.4*s,sz:6.2*s,color:DARKS[planted%3]});
  if(giant)for(var k=0;k<4;k++)roots.push({x:x+Math.cos(k*1.57+.4)*1.1*s,y:y+1.2,z:z+Math.sin(k*1.57+.4)*1.1*s,ry:-(k*1.57+.4),sx:2.2*s,sy:2.4,sz:.4});
  ferns.push({x:x+2.4,y:y+.9,z:z+1.6,ry:rand(i,9)*6,sx:2.4+rand(i,15)*1.4,sy:1.6+rand(i,16),sz:2.4+rand(i,15)*1.4});if(planted%2===0)ferns.push({x:x-2.8,y:y+.8,z:z-1.2,ry:rand(i,17)*6,sx:2,sy:1.4,sz:2});
  leaves.push({x:x-2,y:y+1.3,z:z+2,ry:rand(i,10)*6,rz:.35,sx:2.4,sy:.08,sz:1.3});
  if(planted%3===0){var L=4+rand(i,19)*7;lianas.push({x:x+2.6*s,y:y+h-L/2-.5,z:z+.8,sx:.12,sy:L,sz:.12});}
  if(planted%5===0)blooms.push({x:x+3.2,y:y+1.9,z:z+.4,sx:.45,sy:.6,sz:.45,color:BLOOMS[planted%4]});
  c.colliders.push({x1:x-.35*s,x2:x+.35*s,y1:y,y2:y+h,z1:z-.35*s,z2:z+.35*s});}
for(var i=0,n=0;i<16000&&n<1800;i++){var x=A.x+(rand(i,41)-.5)*A.rx*2.1,z=A.z+(rand(i,42)-.5)*A.rz*2.1,y=c.terrainH(x,z);if(y<2.5||y>44||!clearOf(x,z))continue;n++;shrubs.push({x:x,y:y+.7,z:z,ry:rand(i,43)*6,sx:3.5+rand(i,44)*3.5,sy:1.6+rand(i,45)*1.6,sz:3.2+rand(i,46)*3.4,color:(n%4?DARKS:GREENS)[n%3]});}
function inst(name,geom,items,m){if(!items.length)return null;var mesh=K.instanced(name,geom,m,items);mesh.frustumCulled=false;return mesh;}
var leafy=new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),bark=new T.MeshStandardMaterial({color:lin(0x4a3324),roughness:.95});
inst('Armory trunks',new T.CylinderGeometry(.45,.7,1,7),trunks,bark);inst('Armory roots',new T.BoxGeometry(1,1,1),roots,bark);inst('Armory canopy',new T.SphereGeometry(.5,9,7),canopy,leafy);inst('Armory understory',new T.SphereGeometry(.5,7,5),shrubs,leafy);
inst('Armory ferns',new T.ConeGeometry(.5,1,6),ferns,new T.MeshStandardMaterial({color:lin(0x2e7a34),roughness:.9}));inst('Armory leaves',new T.BoxGeometry(1,1,1),leaves,new T.MeshStandardMaterial({color:lin(0x3b8a3c),roughness:.85}));
inst('Armory lianas',new T.CylinderGeometry(.5,.5,1,5),lianas,new T.MeshStandardMaterial({color:lin(0x5a4a2a),roughness:.9}));inst('Armory blooms',new T.SphereGeometry(.5,6,5),blooms,leafy);
inst('Armory palms',new T.CylinderGeometry(.5,.7,1,7),palms,new T.MeshStandardMaterial({color:lin(0x7a5a3a),roughness:.9}));inst('Armory fronds',new T.BoxGeometry(1,1,1),fronds,new T.MeshStandardMaterial({color:lin(0x3f8a34),roughness:.85}));
// ── Pier and the dirt road; the compound: a concrete pad with a ring road painted on it, lamps, flags. ──
var pierY=4;for(var z=A.pier.x-62;z<A.pier.x;z+=2)K.box('Armory pier planks',[1.95,.3,7],[z+1,pierY,A.pier.z],wood);c.platforms.push({x1:A.pier.x-62,x2:A.pier.x+2,z1:A.pier.z-3.5,z2:A.pier.z+3.5,yAt:function(){return pierY+.15;}});
for(var x=A.pier.x-58;x<A.pier.x;x+=12)[-1,1].forEach(function(s){K.box('Pier piling',[.65,12,.65],[x,pierY-6,A.pier.z+s*3.1],wood);});
window.createHarborSign(c,'ARMORY ISLAND · follow the dirt road up to the compound',A.pier.x+8,A.pier.z+8,{width:6});
var pad=box('Armory compound',A.x,y0+.05,A.z,A.pad.w,.1,A.pad.d,concrete);
box('Ring road',A.x,y0+.12,A.z,A.pad.w-24,.04,7,asphalt);box('Ring road',A.x,y0+.12,A.z+A.pad.d/2-14,A.pad.w-24,.04,7,asphalt);box('Ring road',A.x-A.pad.w/2+12,y0+.12,A.z+A.pad.d/4-7,7,.04,A.pad.d/2,asphalt);box('Ring road',A.x+A.pad.w/2-12,y0+.12,A.z+A.pad.d/4-7,7,.04,A.pad.d/2,asphalt);
for(var i=0;i<8;i++){var lx=A.x-A.pad.w/2+14+i*(A.pad.w-28)/7;box('Compound lamp',lx,y0+4,A.z-A.pad.d/2+4,.2,8,.2,dark);box('Compound lamp head',lx,y0+8.2,A.z-A.pad.d/2+4,1.2,.3,.6,white);}
// ── The Gunsmith's armory (west) and the Motor Armory (east): open-fronted sheds facing the ring road, a front desk and a clerk in each. ──
function shed(name,cx,cz,w,h,d,signText){var g=new T.Group();g.position.set(cx,y0,cz);c.scene.add(g);box(name+' floor',0,.08,0,w,.16,d,asphalt,g);
  box(name+' back wall',0,h/2,-d/2+.3,w,h,.6,corr,g);[-1,1].forEach(function(s){box(name+' side wall',s*(w/2-.3),h/2,0,.6,h,d,corr,g);c.colliders.push({x1:cx+s*(w/2-.3)-.3,x2:cx+s*(w/2-.3)+.3,y1:y0,y2:y0+h,z1:cz-d/2,z2:cz+d/2});});c.colliders.push({x1:cx-w/2,x2:cx+w/2,y1:y0,y2:y0+h,z1:cz-d/2,z2:cz-d/2+.6});
  var roof=box(name+' roof',0,h+.4,0,w+1.6,.5,d+1.4,steel,g);g.traverse(function(o){if(o.isMesh)o.castShadow=false;});for(var li=-1;li<=1;li++)K.box(name+' lamp',[3,.1,.8],[li*w/3.2,h-.75,0],new T.MeshStandardMaterial({color:0xfff6dc,emissive:0xfff0c0,emissiveIntensity:1.6}),g);c.platforms.push({x1:cx-w/2-.8,x2:cx+w/2+.8,z1:cz-d/2-.7,z2:cz+d/2+.7,yAt:function(){return y0+h+.65;}});
  for(var k=-1;k<=1;k+=2)box(name+' beam',0,h-.3,k*d/3,w,.4,.4,steel,g);box(name+' lintel',0,h-.6,d/2-.2,w,1.2,.4,paint,g);
  window.createHarborSign(c,signText,cx-w/2+6,cz+d/2+3,{width:6});
  // the front desk with its clerk behind it, a lamp and a bell
  var desk=box(name+' desk',0,.5,d/2-6,9,.9,1.4,wood,g,false);c.colliders.push({x1:cx-4.5,x2:cx+4.5,y1:y0,y2:y0+1.1,z1:cz+d/2-6.7,z2:cz+d/2-5.3});box(name+' desk top',0,1.0,d/2-6,9.4,.12,1.8,mat(0x8a6a4a),g);box(name+' bell',2.8,1.18,d/2-6,.3,.24,.3,mat(0xe8c060,{metalness:.8,roughness:.3}),g);
  var clerk=c.buildRanger({rifle:false,suit:0x5a5a3a,hat:'cap'});K.unlit(clerk.group);clerk.group.position.set(0,0,d/2-7.6);g.add(clerk.group);
  return {g:g,cx:cx,cz:cz,w:w,h:h,d:d,deskZ:cz+d/2-6,clerk:clerk};}
var gunShop=shed('Gunsmith',A.x-60,A.z-30,30,7,16,'GUNSMITH\'S ARMORY · E at the desk designs your own gun · H draws it');
var motorShop=shed('Motor Armory',A.x+58,A.z-32,42,9,22,'MOTOR ARMORY · E at the desk designs your own battle car · it waits on the pad outside');
// wall racks in the gunsmith's, a hoist and tool chests in the motor armory
for(var i=0;i<6;i++){box('Rack gun',gunShop.cx-11+i*2.6,y0+3.2,gunShop.cz-7.3,1.6,.14,.14,dark);box('Rack gun',gunShop.cx-11+i*2.6,y0+4.4,gunShop.cz-7.3,1.9,.14,.14,steel);}
box('Hoist rail',motorShop.cx,y0+8.2,motorShop.cz-2,30,.3,.3,paint);box('Hoist',motorShop.cx-6,y0+6.5,motorShop.cz-2,1,3,1,dark);[-1,1].forEach(function(s){box('Tool chest',motorShop.cx+s*16,y0+.8,motorShop.cz-6,2.4,1.6,1,mat(0xc03030),null,true);});
// the car pad in front of the motor armory, the gun stand by the gunsmith's desk
[[A.x+20,A.z+40,0xc84a2a],[A.x+28,A.z+40,0x2a6ac8],[A.x+20,A.z+46.5,0xd9a24a]].forEach(function(q,i){box('Container',q[0],y0+1.3,q[1],12,2.6,2.6,mat(q[2],{metalness:.3,roughness:.6}),null,true);});
for(var ci=0;ci<5;ci++)box('Crate',A.x-100+ci*3,y0+.7,A.z+60,1.4,1.4,1.4,wood,null,true);box('Fuel tank',A.x+70,y0+2.4,A.z+58,5,4.8,5,mat(0xd0d0c8,{metalness:.4,roughness:.5}),null,true).rotation.z=0;box('Flagpole',A.x,y0+6,A.z+5,.16,12,.16,dark);box('Armory flag',A.x+1.2,y0+11,A.z+5,2.4,1.4,.05,mat(0xd9a24a));
var carPad={x:motorShop.cx,z:motorShop.cz+motorShop.d/2+12};box('Car pad',carPad.x,y0+.1,carPad.z,14,.06,10,mat(0xd0b040,{roughness:.9}));box('Car pad centre',carPad.x,y0+.14,carPad.z,13,.04,9,concrete);
var gunStand={x:gunShop.cx+3,z:gunShop.deskZ+.1};box('Gun stand',gunStand.x,y0+1.1,gunStand.z,.5,.2,.5,dark);
// ── The shooting range on the south side: a firing line, six steel plates, a berm. ──
var RANGE={x:A.x-60,z:A.z+32,lineZ:A.z+32,targets:[]};box('Firing line',RANGE.x,y0+.12,RANGE.lineZ,30,.04,1.2,paint);window.createHarborSign(c,'SHOOTING RANGE · draw your gun (H) and hold F · plates fall when hit',RANGE.x-18,RANGE.lineZ-4,{width:5});
for(var i=0;i<6;i++){var tx=RANGE.x-15+i*6,tz=RANGE.lineZ+22+(i%2)*12;var tg=new T.Group();tg.position.set(tx,y0,tz);c.scene.add(tg);box('Target post',0,.35,0,.2,.7,.2,dark,tg);var plate=box('Target plate',0,1.4,0,1.4,1.5,.12,white,tg);box('Target ring',0,1.4,.07,.8,.8,.02,mat(0xd03030),tg);RANGE.targets.push({g:tg,plate:plate,x:tx,z:tz,down:0,hits:0});}
box('Range berm',RANGE.x,y0+2,RANGE.lineZ+44,44,4,3,mat(0x7a6a4a,{roughness:1}),null,true);
// ── Designs: defaults, browser memory, the dialogs. ──
var GUN_DEFAULT={name:'Cove Carbine',frame:'rifle',barrel:'standard',twin:false,ammo:'bullets',mag:'box',scope:'reddot',stock:'folding',body:'#3a4a3a',accent:'#d9a24a',grip:'#5a3a2a'};
var CAR_DEFAULT={name:'Thunder Wagon',chassis:'buggy',wheels:'big',tyre:'#22252b',armour:true,cage:true,spoiler:false,lights:true,weapon:'cannons',body:'#c8442a',accent:'#f0e0a0',trim:'#2a2a30'};
var GUN=Object.assign({},GUN_DEFAULT),CAR=Object.assign({},CAR_DEFAULT),built={gun:false,car:false},drawn=false;
try{var saved=JSON.parse(localStorage.getItem('dogdash2.armory.v1')||'null');if(saved){if(saved.gun)Object.assign(GUN,saved.gun);if(saved.car)Object.assign(CAR,saved.car);built=Object.assign(built,saved.built||{});}}catch(e){}
function remember(){try{localStorage.setItem('dogdash2.armory.v1',JSON.stringify({gun:GUN,car:CAR,built:built}));}catch(e){}}
var AMMO={bullets:{rate:.09,speed:170,blast:0,colour:0xfff2a0,name:'bullets',cap:{box:30,drum:90,belt:240}},plasma:{rate:.22,speed:110,blast:2.2,colour:0x6fe0ff,name:'plasma',cap:{box:20,drum:60,belt:160}},rockets:{rate:.9,speed:60,blast:5,colour:0xff8040,name:'rockets',cap:{box:4,drum:8,belt:16}}};
// ── The gun: built from the design, carried at the ranger's shoulder. ──
var gun=null,gunGroup=new T.Group(),ammoLeft=0,reloadUntil=0,fireCool=0,holdF=false,stand=null;
function buildGun(d){var g=new T.Group(),body=mat(d.body,{metalness:.5,roughness:.45}),acc=mat(d.accent,{metalness:.6,roughness:.35}),grip=mat(d.grip,{roughness:.7}),blk=mat(0x1a1d22,{metalness:.5,roughness:.4}),glow=new T.MeshStandardMaterial({color:AMMO[d.ammo].colour,emissive:AMMO[d.ammo].colour,emissiveIntensity:1.4});
  var L={pistol:.34,rifle:.62,cannon:.8,blaster:.6}[d.frame],H={pistol:.09,rifle:.1,cannon:.16,blaster:.13}[d.frame],bl={short:.22,standard:.42,long:.66}[d.barrel]*(d.frame==='pistol'?.6:1);
  K.box('Receiver',[L,H,.08],[L/2,0,0],body,g);K.box('Grip',[.07,.17,.07],[L*.25,-.12,0],grip,g);if(d.frame!=='pistol')K.box('Magazine',[d.mag==='drum'?.14:.07,d.mag==='belt'?.22:.16,d.mag==='drum'?.14:.07],[L*.55,-.14,0],d.mag==='belt'?acc:blk,g);
  var barrels=d.twin?[-1,1]:[0];barrels.forEach(function(s){var b=new T.Mesh(new T.CylinderGeometry(d.frame==='cannon'?.045:.028,d.frame==='cannon'?.05:.03,bl,10),blk);b.rotation.z=Math.PI/2;b.position.set(L+bl/2,0,s*.045);g.add(b);if(d.ammo!=='bullets'){var ring=new T.Mesh(new T.TorusGeometry(.04,.012,6,12),glow);ring.rotation.y=Math.PI/2;ring.position.set(L+bl-.03,0,s*.045);g.add(ring);}});
  if(d.frame==='blaster'){K.box('Coil',[L*.6,.06,.06],[L*.5,.09,0],glow,g);}if(d.frame==='cannon')K.box('Shroud',[bl*.6,.14,.14],[L+bl*.4,0,0],body,g);
  if(d.scope==='reddot')K.box('Red dot',[.08,.05,.05],[L*.5,H/2+.04,0],acc,g);if(d.scope==='scope'){var sc=new T.Mesh(new T.CylinderGeometry(.03,.03,.22,8),blk);sc.rotation.z=Math.PI/2;sc.position.set(L*.5,H/2+.06,0);g.add(sc);}
  if(d.stock==='wood')K.box('Stock',[.24,.1,.05],[-.12,-.02,0],grip,g);if(d.stock==='folding')K.box('Stock',[.22,.03,.03],[-.11,.02,0],acc,g);
  g.traverse(function(o){if(o.isMesh)o.castShadow=true;});return {group:g,muzzle:new T.Vector3(L+bl,0,0),length:L+bl};}
function rebuildGun(){if(gun)gunGroup.remove(gun.group);gun=buildGun(GUN);gunGroup.add(gun.group);gunGroup.position.set(.1,1.02,.34);ammoLeft=AMMO[GUN.ammo].cap[GUN.mag];
  if(stand){c.scene.remove(stand);}stand=buildGun(GUN).group;stand.position.set(gunStand.x,y0+1.3,gunStand.z);stand.rotation.y=-.4;c.scene.add(stand);}
rebuildGun();
function gunAllowed(){return built.gun&&drawn&&P.mode==='foot'&&!c.dogMode()&&(!c.gunAllowed||c.gunAllowed());}
function attachGun(){var pg=c.player.group;if(gunAllowed()){if(gunGroup.parent!==pg)pg.add(gunGroup);gunGroup.visible=true;}else gunGroup.visible=false;}
var tracers=[],puffs=[],tracerGeo=new T.BoxGeometry(1.4,.07,.07);
for(var i=0;i<48;i++){var tm=new T.Mesh(tracerGeo,new T.MeshBasicMaterial({color:0xfff2a0}));tm.visible=false;c.scene.add(tm);tracers.push({mesh:tm,vel:new T.Vector3(),live:false,life:0,blast:0});}
for(var i=0;i<10;i++){var pm=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthWrite:false}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false,r:1});}
function puff(p,r,colour){var b=puffs.find(function(q){return !q.live;})||puffs[0];b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.material.color.setHex(colour||0xffb347);b.mesh.scale.setScalar(.3);}
function fireGun(dt){var am=AMMO[GUN.ammo];fireCool-=dt;if(fireCool>0)return;if(c.clock()<reloadUntil)return;if(ammoLeft<=0){reloadUntil=c.clock()+1.6;ammoLeft=am.cap[GUN.mag];c.message('Reloading…',900);return;}
  fireCool=am.rate*(GUN.twin?.6:1);ammoLeft--;fired.gun++;var t=tracers.find(function(q){return !q.live;});if(!t)return;var aim=c.aim(),from;
  if(gunGroup.parent){gun.group.updateWorldMatrix(true,false);from=gun.muzzle.clone().applyMatrix4(gun.group.matrixWorld);}else from=new T.Vector3(P.x,P.y+1.1,P.z);
  var spread={none:.03,reddot:.015,scope:.006}[GUN.scope]*(GUN.barrel==='short'?1.6:GUN.barrel==='long'?.7:1);
  var dir=new T.Vector3(aim.x,Math.sin(c.pitch?c.pitch():0),aim.z).normalize();dir.x+=(Math.random()-.5)*spread;dir.y+=(Math.random()-.5)*spread;dir.z+=(Math.random()-.5)*spread;dir.normalize();
  t.live=true;t.life=1.8;t.blast=am.blast;t.mesh.visible=true;t.mesh.material.color.setHex(am.colour);t.mesh.position.copy(from);t.vel.copy(dir).multiplyScalar(am.speed);t.mesh.lookAt(from.clone().add(dir));t.mesh.rotateY(Math.PI/2);
  if(gun)gun.group.position.x=-.06;c.chime&&GUN.ammo==='rockets'&&c.chime();}
var lastTracerBoom=-9;
function stepTracers(dt){var now=c.clock();tracers.forEach(function(t){if(!t.live)return;t.vel.y-=(t.blast>=5?4:9)*dt;t.life-=dt;var p=t.mesh.position,n=Math.max(1,Math.ceil(t.vel.length()*dt/1.0)),hit=t.life<=0;
    // swept in ≤1 m steps so fast rounds cannot skip a plate or a wall
    for(var k=0;k<n&&!hit;k++){p.addScaledVector(t.vel,dt/n);var g=Math.max(c.terrainH(p.x,p.z),0);if(p.y<=g+.15||c.collide({x:p.x,z:p.z},.25,p.y-.25,p.y+.25))hit=true;
      RANGE.targets.forEach(function(tg){if(tg.down>0)return;if(Math.hypot(p.x-tg.x,p.z-tg.z)<1.1&&Math.abs(p.y-(y0+1.4))<1.0){tg.down=4;tg.hits++;hit=true;c.chime();}});}
    if(hit){t.live=false;t.mesh.visible=false;if(t.life>0){var bl=Math.max(t.blast||0,1.0);if(c.sfxBoom&&now-lastTracerBoom>.25){lastTracerBoom=now;c.sfxBoom();}c.bomb({x:p.x,y:p.y,z:p.z},bl,{quiet:bl<2});if(c.hitEnemies)c.hitEnemies({x:p.x,y:p.y,z:p.z},Math.max(1.4,bl));puff(p,Math.max(.6,bl),t.blast>0?AMMO[GUN.ammo].colour:undefined);}}});   /* every round that lands blows a small hole now: the minigun and plain bullets destroy what they hit, not just rockets */
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.4)));b.mesh.material.opacity=Math.max(0,.9-b.t*2);if(b.t>.45){b.live=false;b.mesh.visible=false;}});
  RANGE.targets.forEach(function(tg){if(tg.down>0){tg.down-=dt;tg.plate.rotation.x+=(-Math.PI/2-tg.plate.rotation.x)*Math.min(1,dt*8);if(tg.down<=0)tg.plate.rotation.x=0;}});
  if(gun)gun.group.position.x+=(0-gun.group.position.x)*Math.min(1,dt*12);
  if(gun&&gunGroup.parent&&gunGroup.visible){var am2=c.aim(),aimYaw=Math.atan2(-am2.z,am2.x);gunGroup.rotation.set(0,aimYaw-c.player.group.rotation.y,c.pitch?c.pitch():0,'YZX');}}
// ── The battle car: chassis, wheels, armour and a weapon from the design; drives like the buggy. ──
var car=null,carMuzzles=[],carCool=0,shells=[],flames=[],fired={gun:0,car:0};
for(var i=0;i<16;i++){var sm=new T.Mesh(new T.SphereGeometry(.3,8,6),new T.MeshStandardMaterial({color:0x333a40,roughness:.5,metalness:.5}));sm.visible=false;c.scene.add(sm);shells.push({mesh:sm,vel:new T.Vector3(),live:false,life:0,blast:4});}
for(var i=0;i<14;i++){var fm=new T.Mesh(new T.SphereGeometry(.6,7,5),new T.MeshBasicMaterial({color:0xff7020,transparent:true,opacity:.8,depthWrite:false}));fm.visible=false;c.scene.add(fm);flames.push({mesh:fm,vel:new T.Vector3(),live:false,life:0});}
function buildCar(d){var g=new T.Group();g.name='Custom battle car';g.rotation.order='YZX';var body=mat(d.body,{metalness:.35,roughness:.5}),acc=mat(d.accent,{metalness:.5,roughness:.4}),trim=mat(d.trim,{metalness:.5,roughness:.45}),rubber=mat(d.tyre,{roughness:.95}),glass2=mat(0x86ccdf,{metalness:.5,roughness:.2}),glow=new T.MeshStandardMaterial({color:0x40c8ff,emissive:0x40c8ff,emissiveIntensity:1.4});
  var S={buggy:{l:3.6,w:2.0,h:.8,y:.95,wr:.5},truck:{l:4.6,w:2.3,h:1.1,y:1.15,wr:.62},tank:{l:4.4,w:2.6,h:1.0,y:1.0,wr:.46},hover:{l:4.0,w:2.4,h:.9,y:1.3,wr:0}}[d.chassis],wr={small:.42,big:.6,monster:.82}[d.wheels]||S.wr;if(d.chassis==='hover')wr=0;
  K.box('Hull',[S.l,S.h,S.w],[0,S.y,0],body,g);K.box('Cabin',[S.l*.45,S.h*.9,S.w*.8],[-S.l*.12,S.y+S.h*.8,0],body,g);K.box('Windscreen',[.1,S.h*.6,S.w*.7],[S.l*.11,S.y+S.h*.85,0],glass2,g);K.box('Bumper',[.3,.5,S.w+.2],[S.l/2+.1,S.y-.1,0],trim,g);
  if(d.chassis==='truck'){K.box('Bed',[S.l*.4,.3,S.w],[-S.l*.3,S.y+S.h*.5,0],trim,g);}if(d.chassis==='tank'){[-1,1].forEach(function(s){K.box('Track',[S.l+.4,.7,.5],[0,.45,s*(S.w/2+.1)],trim,g);});}
  if(d.chassis==='hover'){K.box('Skirt',[S.l+.4,.3,S.w+.4],[0,.5,0],trim,g);K.box('Skirt glow',[S.l+.5,.08,S.w+.5],[0,.36,0],glow,g);}
  if(d.armour){[-1,1].forEach(function(s){var pl=K.box('Armour plate',[S.l*.7,S.h*.9,.12],[0,S.y+.1,s*(S.w/2+.08)],acc,g);pl.rotation.x=s*.18;});K.box('Front plate',[.14,S.h*1.1,S.w*.9],[S.l/2-.1,S.y+.2,0],acc,g).rotation.z=.3;}
  if(d.cage){[-1,1].forEach(function(s){K.box('Cage bar',[.1,1.1,.1],[-S.l*.3,S.y+S.h*1.2,s*S.w*.38],trim,g);K.box('Cage bar',[.1,1.1,.1],[S.l*.1,S.y+S.h*1.2,s*S.w*.38],trim,g);});K.box('Cage top',[S.l*.45,.1,S.w*.8],[-S.l*.1,S.y+S.h*1.75,0],trim,g);}
  if(d.spoiler){K.box('Spoiler',[.3,.08,S.w],[-S.l/2+.2,S.y+S.h*1.5,0],acc,g);[-1,1].forEach(function(s){K.box('Spoiler strut',[.08,.5,.08],[-S.l/2+.2,S.y+S.h*1.2,s*S.w*.4],trim,g);});}
  if(d.lights){K.box('Light bar',[.3,.18,S.w*.7],[S.l*.1,S.y+S.h*1.8+(d.cage?.1:0),0],trim,g);for(var k=-1;k<=1;k++)K.box('Light',[.12,.12,.2],[S.l*.1+.2,S.y+S.h*1.8+(d.cage?.1:0),k*S.w*.22],new T.MeshStandardMaterial({color:0xfff0c0,emissive:0xffe080,emissiveIntensity:1.2}),g);}
  carMuzzles=[];var wy=S.y+S.h*1.35;
  if(d.weapon==='cannons'){K.box('Turret',[1.1,.45,1.3],[S.l*.2,wy,0],trim,g);[-1,1].forEach(function(s){var b=new T.Mesh(new T.CylinderGeometry(.11,.13,2.2,10),trim);b.rotation.z=Math.PI/2;b.position.set(S.l*.2+1.4,wy+.05,s*.4);g.add(b);carMuzzles.push(new T.Vector3(S.l*.2+2.5,wy+.05,s*.4));});}
  if(d.weapon==='rockets'){var pod=K.box('Rocket pod',[1.2,.7,1.1],[S.l*.1,wy+.1,0],trim,g);for(var r=0;r<6;r++){var tube=new T.Mesh(new T.CylinderGeometry(.11,.11,1.25,8),acc);tube.rotation.z=Math.PI/2;tube.position.set(S.l*.1,wy+.1+(r%2?.2:-.2)*.9,(r%3-1)*.34);g.add(tube);}carMuzzles.push(new T.Vector3(S.l*.1+.7,wy+.1,0));}
  if(d.weapon==='minigun'){K.box('Mount',[.5,.4,.5],[S.l*.2,wy,0],trim,g);var mg=new T.Mesh(new T.CylinderGeometry(.16,.16,1.6,8),trim);mg.rotation.z=Math.PI/2;mg.position.set(S.l*.2+1,wy+.1,0);g.add(mg);carMuzzles.push(new T.Vector3(S.l*.2+1.9,wy+.1,0));}
  if(d.weapon==='flamer'){K.box('Tank',[.8,.5,.5],[-S.l*.1,wy,0],mat(0xd04030),g);var nz=new T.Mesh(new T.CylinderGeometry(.12,.08,1.4,8),trim);nz.rotation.z=Math.PI/2;nz.position.set(S.l*.25+.4,wy,0);g.add(nz);carMuzzles.push(new T.Vector3(S.l*.25+1.1,wy,0));}
  var wheels=[];if(wr>0){[[S.l*.34,S.w/2+.05],[S.l*.34,-S.w/2-.05],[-S.l*.34,S.w/2+.05],[-S.l*.34,-S.w/2-.05]].forEach(function(p){var carrier=new T.Group();carrier.position.set(p[0],wr,p[1]);g.add(carrier);var st=new T.Group();carrier.add(st);var spin=new T.Group();st.add(spin);var tyre=new T.Mesh(new T.CylinderGeometry(wr,wr,.5,14),rubber);tyre.rotation.x=Math.PI/2;tyre.castShadow=true;spin.add(tyre);var hub=new T.Mesh(new T.CylinderGeometry(wr*.45,wr*.45,.54,10),acc);hub.rotation.x=Math.PI/2;spin.add(hub);carrier.userData.spin=spin;carrier.userData.steer=st;carrier.userData.restHeight=wr;carrier.userData.restHeight=carrier.position.y;wheels.push(carrier);});}
  else{[[S.l*.3,S.w*.3],[S.l*.3,-S.w*.3],[-S.l*.3,S.w*.3],[-S.l*.3,-S.w*.3]].forEach(function(p){var carrier=new T.Group();carrier.position.set(p[0],.6,p[1]);g.add(carrier);carrier.userData.restHeight=.6;wheels.push(carrier);});}
  var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.scale.setScalar(.7);pilot.group.position.set(-S.l*.12,S.y+S.h*.5,0);pilot.group.visible=false;g.add(pilot.group);
  g.traverse(function(o){if(o.isMesh)o.castShadow=true;});
  return {group:g,wheels:wheels,pilot:pilot.group,parts:{},companionSeat:new T.Vector3(-S.l*.3,S.y+S.h*.9,0),cockpitEye:new T.Vector3(S.l*.05,S.y+S.h*1.5,0),cockpitFP:true,maxSpeed:{buggy:30,truck:24,tank:19,hover:36}[d.chassis],accel:{buggy:14,truck:11,tank:9,hover:16}[d.chassis],hover:d.chassis==='hover'};}
function rebuildCar(){var was=car?{x:car.group.position.x,z:car.group.position.z,theta:c.V.custom.theta}:{x:carPad.x,z:carPad.z,theta:-Math.PI/2};if(car)c.scene.remove(car.group);car=buildCar(CAR);car.group.position.set(was.x,c.terrainH(was.x,was.z),was.z);car.group.rotation.set(0,was.theta,0);c.scene.add(car.group);
  if(!c.V.custom)c.V.custom={kind:'buggy',obj:car,theta:was.theta,v:0,name:CAR.name,enterR:5,springY:c.terrainH(was.x,was.z),springV:0,locked:false};else{c.V.custom.obj=car;c.V.custom.name=CAR.name;}c.V.custom.locked=!built.car;c.V.custom.lockNote='🔒 Design a battle car at the Motor Armory on Armory Island first.';}
rebuildCar();
function driving(){return P.vehicle===c.V.custom;}
function fireCar(dt){carCool-=dt;if(carCool>0)return;var v=c.V.custom,g=car.group;g.updateWorldMatrix(true,false);var f=c.fwd(v.theta);fired.car++;
  if(CAR.weapon==='cannons'||CAR.weapon==='rockets'){carCool=CAR.weapon==='cannons'?.5:1.1;if(c.sfxBoom)c.sfxBoom();carMuzzles.forEach(function(m){var sh=shells.find(function(q){return !q.live;});if(!sh)return;var w=m.clone().applyMatrix4(g.matrixWorld);sh.live=true;sh.life=3.2;sh.blast=CAR.weapon==='cannons'?4:7;sh.mesh.visible=true;sh.mesh.scale.setScalar(CAR.weapon==='rockets'?1.6:1);sh.mesh.position.copy(w);sh.vel.set(f.x*(CAR.weapon==='cannons'?52:38)+f.x*Math.max(0,v.v),CAR.weapon==='cannons'?4.5:3,f.z*(CAR.weapon==='cannons'?52:38)+f.z*Math.max(0,v.v));});v.v-=CAR.weapon==='cannons'?1.2:.6;c.chime();}
  else if(CAR.weapon==='minigun'){carCool=.07;var t=tracers.find(function(q){return !q.live;});if(!t)return;var w=carMuzzles[0].clone().applyMatrix4(g.matrixWorld);t.live=true;t.life=1.4;t.blast=0;t.mesh.visible=true;t.mesh.material.color.setHex(0xfff2a0);t.mesh.position.copy(w);t.vel.set(f.x*200+(Math.random()-.5)*6,(Math.random()-.5)*4,f.z*200+(Math.random()-.5)*6);t.mesh.rotation.set(0,v.theta,0);}
  else if(CAR.weapon==='flamer'){carCool=.12;var fl=flames.find(function(q){return !q.live;});if(!fl)return;var w2=carMuzzles[0].clone().applyMatrix4(g.matrixWorld);fl.live=true;fl.life=.7;fl.mesh.visible=true;fl.mesh.position.copy(w2);fl.vel.set(f.x*22+(Math.random()-.5)*5,2+Math.random()*2,f.z*22+(Math.random()-.5)*5);fl.mesh.scale.setScalar(.5);}}
function stepCarFire(dt){shells.forEach(function(s){if(!s.live)return;s.vel.y-=9.8*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position;if(p.y<=Math.max(c.terrainH(p.x,p.z),0)+.3||s.life<=0||(s.life<3&&c.collide({x:p.x,z:p.z},.4,p.y-.4,p.y+.4))){s.live=false;s.mesh.visible=false;c.bomb({x:p.x,y:p.y,z:p.z},s.blast);puff(p,s.blast*.7);}});
  flames.forEach(function(f){if(!f.live)return;f.life-=dt;f.mesh.position.addScaledVector(f.vel,dt);f.mesh.scale.setScalar(.5+(.7-f.life)*3);f.mesh.material.opacity=Math.max(0,f.life*1.1);var p=f.mesh.position;if(f.life<=0||p.y<=c.terrainH(p.x,p.z)||c.collide({x:p.x,z:p.z},.3,p.y-.3,p.y+.3)){f.live=false;f.mesh.visible=false;if(c.hitEnemies)c.hitEnemies({x:p.x,y:p.y,z:p.z},3);flameTick=(flameTick||0)+1;if(flameTick%3===0){c.bomb({x:p.x,y:p.y,z:p.z},2.2);if(window.scorchGround&&c.terrainH(p.x,p.z)>=0)window.scorchGround({x:p.x,y:c.terrainH(p.x,p.z),z:p.z},2.5);}}});}
var flameTick=0;
// ── The two designers: dialogs built here so the island is self-contained; keys inside them never reach the game. ──
var dlgGun=null,dlgCar=null;
function makeDialog(id,title,blurb,fields,onChange,onSave){var d=document.createElement('dialog');d.id=id;d.style.cssText="width:min(560px,94vw);padding:18px 20px;border:1px solid #d9a24a;border-radius:16px;background:#1f2a1ef2;color:#f3f1e6;font:14px 'Instrument Sans',sans-serif";
  var html='<h2 style="margin:0 0 4px;font:800 22px Kanit,sans-serif;text-transform:uppercase">'+title+'</h2><p style="margin:0 0 12px;color:#d9c48a">'+blurb+'</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 14px">';
  fields.forEach(function(f){var inp;if(f.type==='select')inp='<select data-k="'+f.key+'">'+f.options.map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>';}).join('')+'</select>';else if(f.type==='check')inp='<input type="checkbox" data-k="'+f.key+'">';else if(f.type==='color')inp='<input type="color" data-k="'+f.key+'">';else inp='<input type="text" maxlength="22" data-k="'+f.key+'" style="width:100%">';
    html+=f.type==='check'?'<label>'+inp+' '+f.label+'</label>':'<label>'+f.label+' '+inp+'</label>';});
  html+='</div><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button data-act="cancel" style="padding:8px 14px;border-radius:10px;border:1px solid #887;background:#333;color:#eee">Cancel</button><button data-act="save" style="padding:8px 16px;border-radius:10px;border:0;background:#d9a24a;color:#1a1a10;font-weight:700">Build it</button></div>';
  d.innerHTML=html;document.body.appendChild(d);['keydown','keyup'].forEach(function(ev){d.addEventListener(ev,function(e){e.stopPropagation();});});
  d.querySelectorAll('[data-k]').forEach(function(el){el.addEventListener('input',function(){onChange(el.getAttribute('data-k'),el.type==='checkbox'?el.checked:el.value);});});
  d.querySelector('[data-act="cancel"]').addEventListener('click',function(){openPanel=null;d.close();});d.querySelector('[data-act="save"]').addEventListener('click',function(){openPanel=null;onSave();d.close();});
  d.addEventListener('close',function(){openPanel=null;});
  d.fill=function(obj){d.querySelectorAll('[data-k]').forEach(function(el){var v=obj[el.getAttribute('data-k')];if(el.type==='checkbox')el.checked=!!v;else el.value=v;});};return d;}
dlgGun=makeDialog('gun-dialog','Design your gun','The gunsmith builds it live on the stand beside the desk. Press H outdoors to draw or holster it; hold F to fire.',[
  {key:'name',label:'Name',type:'text'},{key:'frame',label:'Frame',type:'select',options:[['pistol','Pistol'],['rifle','Rifle'],['cannon','Hand cannon'],['blaster','Blaster']]},
  {key:'barrel',label:'Barrel',type:'select',options:[['short','Short (wide spread)'],['standard','Standard'],['long','Long (tight)']]},{key:'twin',label:'Twin barrels (fires faster)',type:'check'},
  {key:'ammo',label:'Ammo',type:'select',options:[['bullets','Bullets · fast, hits creatures'],['plasma','Plasma · bolts that blast'],['rockets','Rockets · slow, big booms']]},{key:'mag',label:'Magazine',type:'select',options:[['box','Box (small)'],['drum','Drum'],['belt','Belt (huge)']]},
  {key:'scope',label:'Sight',type:'select',options:[['none','Iron sights'],['reddot','Red dot'],['scope','Scope (tightest)']]},{key:'stock',label:'Stock',type:'select',options:[['none','None'],['folding','Folding'],['wood','Wood']]},
  {key:'body',label:'Body colour',type:'color'},{key:'accent',label:'Accent colour',type:'color'},{key:'grip',label:'Grip colour',type:'color'}],
  function(k,v){GUN[k]=v;rebuildGun();},function(){built.gun=true;drawn=true;remember();rebuildGun();c.chime();c.message('🔫 '+GUN.name+' is yours. H draws or holsters it, hold F to fire. Try the range on the south side.',5000);});
dlgCar=makeDialog('car-dialog','Design your battle car','The crew builds it live on the pad outside. It drives like the buggy; hold F to fire. It gets a bay in the motor pool at home.',[
  {key:'name',label:'Name',type:'text'},{key:'chassis',label:'Chassis',type:'select',options:[['buggy','Buggy · quick'],['truck','Truck · tough'],['tank','Tracked · slow and steady'],['hover','Hover · fastest']]},
  {key:'wheels',label:'Wheels',type:'select',options:[['small','Small'],['big','Big'],['monster','Monster']]},{key:'weapon',label:'Weapon',type:'select',options:[['cannons','Twin cannons'],['rockets','Rocket pod'],['minigun','Minigun'],['flamer','Flamethrower'],['none','None']]},
  {key:'armour',label:'Armour plates',type:'check'},{key:'cage',label:'Roll cage',type:'check'},{key:'spoiler',label:'Spoiler',type:'check'},{key:'lights',label:'Light bar',type:'check'},
  {key:'body',label:'Body paint',type:'color'},{key:'accent',label:'Accent paint',type:'color'},{key:'trim',label:'Trim',type:'color'},{key:'tyre',label:'Tyres',type:'color'}],
  function(k,v){CAR[k]=v;rebuildCar();},function(){built.car=true;remember();rebuildCar();c.chime();c.message('🚗 '+CAR.name+' is ready on the pad. Climb in (E), W drives, hold F to fire. It also parks in the motor pool at home.',5000);});
function openDesigner(which){var d=which==='gun'?dlgGun:dlgCar;var map=document.getElementById('harbor-map');if(map&&map.open)map.close();d.fill(which==='gun'?GUN:CAR);if(document.pointerLockElement)document.exitPointerLock();openPanel=which;d.showModal();}
// ── Update, HUD, interaction. ──
var prevH=false;
function update(dt){var now=c.clock();attachGun();
  if(!introShown&&near(A.x,A.z,160)){introShown=true;c.message('Armory Island. The Gunsmith\'s Armory (west) builds a gun to your design; the Motor Armory (east) builds your battle car. Try them at the range and on the ring road.',7000);}
  var k=c.input();var h=!!k.KeyH;if(h&&!prevH&&built.gun&&P.mode==='foot'&&!openPanel){drawn=!drawn;c.message(drawn?'🔫 '+GUN.name+' drawn · hold F to fire':'Gun holstered',1400);}prevH=h;
  if(gunAllowed()&&k.KeyF&&!openPanel)fireGun(dt);
  if(driving()&&k.KeyF&&CAR.weapon!=='none'&&!openPanel)fireCar(dt);
  stepTracers(dt);stepCarFire(dt);
  if(car&&car.hover&&!driving()){car.group.position.y=c.terrainH(car.group.position.x,car.group.position.z)+.4+Math.sin(now*2)*.08;}
  gunShop.clerk.group.rotation.y=Math.atan2(-(P.z-(gunShop.cz+gunShop.d/2-8)),P.x-gunShop.cx)+Math.PI/2*0;motorShop.clerk.group.rotation.y=Math.atan2(-(P.z-(motorShop.cz+motorShop.d/2-8)),P.x-motorShop.cx);
  if(gunShop.clerk.group.rotation.y!==gunShop.clerk.group.rotation.y)gunShop.clerk.group.rotation.y=0;}
function action(){if(openPanel)return null;if(near(gunShop.cx,gunShop.deskZ+1.4,3.2))return {text:built.gun?'E · Rework your gun at the desk':'E · Design your own gun',run:function(){openDesigner('gun');}};
  if(near(motorShop.cx,motorShop.deskZ+1.4,3.2))return {text:built.car?'E · Rework your battle car at the desk':'E · Design your own battle car',run:function(){openDesigner('car');}};return null;}
function nearby(){return Math.hypot(P.x-A.x,P.z-A.z)<A.rx*1.3&&P.y<140;}
function hud(){var el=document.getElementById('interaction');
  if(driving()){document.getElementById('journey-title').textContent=CAR.name;document.getElementById('bearing-label').textContent='Your battle car · '+{cannons:'twin cannons',rockets:'rocket pod',minigun:'minigun',flamer:'flamethrower',none:'unarmed'}[CAR.weapon]+(CAR.weapon==='none'?'':' · hold F to fire')+' · '+Math.round(Math.abs(c.V.custom.v)*3.6)+' km/h';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent='E · Climb out';el.hidden=false;return true;}
  if(!nearby())return false;var a=action();document.getElementById('journey-title').textContent='Armory Island';document.getElementById('bearing-label').textContent=(built.gun?GUN.name+(drawn?' drawn · '+ammoLeft+' rounds':' holstered (H)'):'No gun yet · the Gunsmith\'s desk is in the west shed')+' · '+(built.car?CAR.name+' on the pad':'No battle car yet · the Motor Armory desk is in the east hall');document.getElementById('friend-mood').textContent='Range hits: '+RANGE.targets.reduce(function(n,t){return n+t.hits;},0);document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;
  el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},shoot:function(){return driving()||gunAllowed();},nearby:nearby,panelOpen:function(){return !!openPanel;},openDesigner:openDesigner,gun:function(){return GUN;},car:function(){return CAR;},built:function(){return built;},drawn:function(){return drawn;},setDrawn:function(v){drawn=!!v;},ammo:function(){return ammoLeft;},range:RANGE,shops:{gun:gunShop,motor:motorShop},carPad:carPad,tracers:tracers,shells:shells,fired:fired,rebuild:function(){rebuildGun();rebuildCar();},
  save:function(){return {gun:GUN,car:CAR,built:built,drawn:drawn,hits:RANGE.targets.map(function(t){return t.hits;})};},
  restore:function(s){if(!s)return;if(s.gun)Object.assign(GUN,s.gun);if(s.car)Object.assign(CAR,s.car);if(s.built)built=Object.assign(built,s.built);drawn=s.drawn===true;if(Array.isArray(s.hits))RANGE.targets.forEach(function(t,i){t.hits=Number(s.hits[i])||0;});rebuildGun();rebuildCar();remember();},
  checkpoint:function(){return {x:A.pier.x+6,z:A.pier.z+6};}};
};

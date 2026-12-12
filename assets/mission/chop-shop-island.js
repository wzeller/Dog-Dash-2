/* Chop Shop Island: a sandy roadside island far to the north-west. One open-fronted garage with a front desk lets you design your
   own car from scratch — style, wheels, colours, accessories and a weapon — and it parks in one of six bays outside. Build as many
   as you like, up to six; scrap one to make room for another. Every car you build stays in your garage and is saved in this browser
   and in the save file, unlike Armory Island's single reworkable battle car. */
window.CHOPSHOP={x:-2650,z:1650,rx:480,rz:400,y:9,pad:{w:200,d:130},pier:{x:-2650+480-8,z:1650},kiosk:{x:-2650+40,z:1650+55}};
window.MONORAIL&&window.MONORAIL.stations.push({id:'chopshop',name:'Chop Shop Island',x:window.CHOPSHOP.kiosk.x,z:window.CHOPSHOP.kiosk.z});
window.chopShopHeight=function(x,z,fbm){var CS=window.CHOPSHOP,dx=(x-CS.x)/CS.rx,dz=(z-CS.z)/CS.rz,r=Math.hypot(dx,dz);function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  if(r>1.18)return -14;var edge=1-smooth(.8,1.05,r),h=-10+edge*(12+(fbm?fbm(x*.006+70,z*.006+9,4):.5)*22);
  var ex=Math.max(Math.abs(x-CS.x)-CS.pad.w/2,Math.abs(z-CS.z)-CS.pad.d/2),k=1-smooth(0,30,ex);h=h*(1-k)+CS.y*k;
  var roadStart=CS.x+CS.pad.w/2-10;if(x>=roadStart-6&&x<=CS.pier.x+6&&Math.abs(z-CS.z)<7){var t=(x-roadStart)/(CS.pier.x-roadStart),ry=CS.y-(CS.y-4)*Math.max(0,Math.min(1,t)),k2=1-smooth(7,24,Math.abs(z-CS.z));h=h*(1-k2)+ry*k2;}
  var dock=1-smooth(12,28,Math.hypot((x-CS.pier.x)*1.4,z-CS.z));h=h*(1-dock)+4*dock;return h;};
window.createChopShopIsland=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,CHOP=window.CHOPSHOP,y0=CHOP.y,introShown=false,openPanel=null;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.75},o||{}));}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
function box(name,x,y,z,w,h,d,m,parent,hard){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(hard)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&Math.abs(P.y-y0)<4;}
var sand=mat(0xcbb378,{roughness:.95}),concrete=mat(0x8d9089,{roughness:.95}),asphalt=mat(0x2f3338,{roughness:1}),steel=mat(0x6a7470,{metalness:.55,roughness:.4}),corr=mat(0xaab0a0,{metalness:.3,roughness:.6}),dark=mat(0x1d2222),wood=mat(0x6b4c3b),white=mat(0xf0f0ea),paint=mat(0xff8a3a);
// ── The island: a sandy mesh with a tan dirt road from the pier to the compound. ──
var geo=new T.PlaneGeometry(CHOP.rx*2.4,CHOP.rz*2.4,180,150);geo.rotateX(-Math.PI/2);geo.translate(CHOP.x,0,CHOP.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),col=new T.Color();
for(var i=0;i<pos.count;i++){var vx=pos.getX(i),vz=pos.getZ(i);pos.setY(i,Math.hypot((vx-CHOP.x)/CHOP.rx,(vz-CHOP.z)/CHOP.rz)<1.18?window.chopShopHeight(vx,vz,c.fbm):-14);}geo.computeVertexNormals();var normals=geo.attributes.normal;
var roadStart=CHOP.x+CHOP.pad.w/2-10;
for(var i=0;i<pos.count;i++){var y=pos.getY(i),vx=pos.getX(i),vz=pos.getZ(i),steep=1-normals.getY(i);col.setHex(0xd9c58a);if(y>4)col.lerp(new T.Color(0x8a9a52),Math.min(1,(y-4)/14));if(y>20)col.lerp(new T.Color(0x6b5a3a),Math.min(1,(y-20)/10));if(steep>.3)col.lerp(new T.Color(0x5c4a36),Math.min(1,(steep-.3)*3));
  if(vx>=roadStart-6&&vx<=CHOP.pier.x+6&&Math.abs(vz-CHOP.z)<7)col.setHex(0xc9ad72);col.convertSRGBToLinear();colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
geo.setAttribute('color',new T.BufferAttribute(colors,3));var land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));land.name='Chop Shop Island';land.receiveShadow=true;c.scene.add(land);
// ── Light scrub and palms, kept off the compound, road and pier. ──
function clearOf(x,z){if(Math.abs(x-CHOP.x)<CHOP.pad.w/2+12&&Math.abs(z-CHOP.z)<CHOP.pad.d/2+12)return false;if(x>=roadStart-6&&x<=CHOP.pier.x+58&&Math.abs(z-CHOP.z)<11)return false;return true;}
var palms=[],fronds=[],shrubs=[],rocks=[];
for(var i=0;i<6000&&palms.length<160;i++){var x=CHOP.x+(rand(i,1)-.5)*CHOP.rx*2.1,z=CHOP.z+(rand(i,2)-.5)*CHOP.rz*2.1,y=c.terrainH(x,z);if(y<2||y>30||!clearOf(x,z))continue;var ph=6+rand(i,5)*5;palms.push({x:x,y:y+ph/2,z:z,rz:(rand(i,20)-.5)*.3,sx:.5,sy:ph,sz:.5});for(var k=0;k<6;k++)fronds.push({x:x,y:y+ph-.3,z:z,ry:k*1.05+rand(i,21),rz:.5,sx:4.2,sy:.1,sz:1.1});c.colliders.push({x1:x-.4,x2:x+.4,y1:y,y2:y+ph,z1:z-.4,z2:z+.4});}
for(var i=0,n=0;i<6000&&n<220;i++){var x=CHOP.x+(rand(i,41)-.5)*CHOP.rx*2.1,z=CHOP.z+(rand(i,42)-.5)*CHOP.rz*2.1,y=c.terrainH(x,z);if(y<1.5||y>30||!clearOf(x,z))continue;n++;shrubs.push({x:x,y:y+.6,z:z,ry:rand(i,43)*6,sx:2.4+rand(i,44)*2.2,sy:1.2+rand(i,45)*1.1,sz:2.2+rand(i,46)*2});if(n%6===0)rocks.push({x:x+1.4,y:y+.5,z:z-1.1,ry:rand(i,47)*6,sx:1.3,sy:1,sz:1.1});}
function instOf(name,geom,items,m){if(!items.length)return null;var mesh=K.instanced(name,geom,m,items);mesh.frustumCulled=false;return mesh;}
instOf('Chop Shop palms',new T.CylinderGeometry(.5,.7,1,7),palms,new T.MeshStandardMaterial({color:lin(0x8a6a44),roughness:.9}));
instOf('Chop Shop fronds',new T.BoxGeometry(1,1,1),fronds,new T.MeshStandardMaterial({color:lin(0x4f8a3f),roughness:.85}));
instOf('Chop Shop scrub',new T.SphereGeometry(.5,7,5),shrubs,new T.MeshStandardMaterial({color:lin(0x7c8a4a),roughness:.92}));
instOf('Chop Shop rocks',new T.DodecahedronGeometry(.5),rocks,new T.MeshStandardMaterial({color:lin(0x6a6258),roughness:.95}));
// ── Pier and dirt road; the compound: a concrete pad with the garage shed and six numbered bays. ──
var pierY=4;for(var z=CHOP.pier.x;z<CHOP.pier.x+58;z+=2)K.box('Chop Shop pier planks',[1.95,.3,7],[z+1,pierY,CHOP.pier.z],wood);c.platforms.push({x1:CHOP.pier.x-2,x2:CHOP.pier.x+60,z1:CHOP.pier.z-3.5,z2:CHOP.pier.z+3.5,yAt:function(){return pierY+.15;}});
for(var x=CHOP.pier.x+4;x<CHOP.pier.x+54;x+=12)[-1,1].forEach(function(s){K.box('Pier piling',[.65,12,.65],[x,pierY-6,CHOP.pier.z+s*3.1],wood);});
window.createHarborSign(c,'CHOP SHOP ISLAND · follow the road to the garage',CHOP.pier.x+48,CHOP.pier.z+8,{width:6});
box('Chop Shop pad',CHOP.x,y0+.05,CHOP.z,CHOP.pad.w,.1,CHOP.pad.d,concrete);
for(var i=0;i<6;i++){var lx=CHOP.x-CHOP.pad.w/2+14+i*(CHOP.pad.w-28)/5;box('Compound lamp',lx,y0+4,CHOP.z-CHOP.pad.d/2+4,.2,8,.2,dark);box('Compound lamp head',lx,y0+8.2,CHOP.z-CHOP.pad.d/2+4,1.2,.3,.6,white);}
function shed(name,cx,cz,w,h,d,signText){var g=new T.Group();g.position.set(cx,y0,cz);c.scene.add(g);box(name+' floor',0,.08,0,w,.16,d,asphalt,g);
  box(name+' back wall',0,h/2,-d/2+.3,w,h,.6,corr,g);[-1,1].forEach(function(s){box(name+' side wall',s*(w/2-.3),h/2,0,.6,h,d,corr,g);c.colliders.push({x1:cx+s*(w/2-.3)-.3,x2:cx+s*(w/2-.3)+.3,y1:y0,y2:y0+h,z1:cz-d/2,z2:cz+d/2});});c.colliders.push({x1:cx-w/2,x2:cx+w/2,y1:y0,y2:y0+h,z1:cz-d/2,z2:cz-d/2+.6});
  var roof=box(name+' roof',0,h+.4,0,w+1.6,.5,d+1.4,steel,g);g.traverse(function(o){if(o.isMesh)o.castShadow=false;});for(var li=-1;li<=1;li++)K.box(name+' lamp',[3,.1,.8],[li*w/3.2,h-.75,0],new T.MeshStandardMaterial({color:0xfff6dc,emissive:0xfff0c0,emissiveIntensity:1.6}),g);c.platforms.push({x1:cx-w/2-.8,x2:cx+w/2+.8,z1:cz-d/2-.7,z2:cz+d/2+.7,yAt:function(){return y0+h+.65;}});
  for(var k=-1;k<=1;k+=2)box(name+' beam',0,h-.3,k*d/3,w,.4,.4,steel,g);box(name+' lintel',0,h-.6,d/2-.2,w,1.2,.4,paint,g);
  window.createHarborSign(c,signText,cx-w/2+6,cz+d/2+3,{width:6});
  var desk=box(name+' desk',0,.5,d/2-6,9,.9,1.4,wood,g,false);c.colliders.push({x1:cx-4.5,x2:cx+4.5,y1:y0,y2:y0+1.1,z1:cz+d/2-6.7,z2:cz+d/2-5.3});box(name+' desk top',0,1.0,d/2-6,9.4,.12,1.8,mat(0x8a6a4a),g);box(name+' bell',2.8,1.18,d/2-6,.3,.24,.3,mat(0xe8c060,{metalness:.8,roughness:.3}),g);
  var clerk=c.buildRanger({rifle:false,suit:0x3a3a3a,hat:'cap'});K.unlit(clerk.group);clerk.group.position.set(0,0,d/2-7.6);g.add(clerk.group);
  return {g:g,cx:cx,cz:cz,w:w,h:h,d:d,deskZ:cz+d/2-6,clerk:clerk};}
var shop=shed('Chop Shop',CHOP.x-56,CHOP.z,34,8,20,'CHOP SHOP · E at the desk designs a new car · 6 bays out back');
box('Hoist rail',shop.cx,y0+6.6,shop.cz-2,24,.3,.3,paint);box('Hoist',shop.cx-5,y0+5.2,shop.cz-2,1,2.6,1,dark);[-1,1].forEach(function(s){box('Tool chest',shop.cx+s*12,y0+.8,shop.cz-6,2.2,1.4,1,mat(0xc03030),null,true);});
for(var ci=0;ci<4;ci++)box('Oil drum',CHOP.x-120+ci*3,y0+.9,CHOP.z+58,1.2,1.8,1.2,mat(0xd9a24a,{metalness:.3,roughness:.6}),null,true);
box('Flagpole',CHOP.x,y0+6,CHOP.z+8,.16,12,.16,dark);box('Chop Shop flag',CHOP.x+1.2,y0+11,CHOP.z+8,2.4,1.4,.05,paint);
// ── Six numbered garage bays on the apron behind the shed. ──
var apronZ=shop.cz+shop.d/2+16;
var BAYS=[0,1,2,3,4,5].map(function(i){var row=Math.floor(i/3),col=i%3;return {x:shop.cx-14+col*14,z:apronZ+row*13,theta:0};});
var marks=[];BAYS.forEach(function(b){var w=7,d=10;marks.push({x:b.x-w/2,y:y0+.12,z:b.z,sx:.15,sy:.02,sz:d});marks.push({x:b.x+w/2,y:y0+.12,z:b.z,sx:.15,sy:.02,sz:d});marks.push({x:b.x,y:y0+.12,z:b.z-d/2,sx:w,sy:.02,sz:.15});marks.push({x:b.x,y:y0+.12,z:b.z+d/2,sx:w,sy:.02,sz:.15});});
K.instanced('Chop Shop bay markings',new T.BoxGeometry(1,1,1),white,marks).frustumCulled=false;
window.createHarborSign(c,'GARAGE · walk up to any car and press E to drive it',shop.cx-14,apronZ+22,{width:6});
// ── Styles, wheels and designs: defaults, browser memory. ──
var STYLE={roadster:{l:3.8,w:1.85,h:.62,y:.78,wr:.46,maxSpeed:34,accel:17},muscle:{l:4.3,w:2.05,h:.78,y:.92,wr:.52,maxSpeed:29,accel:14},offroad:{l:4.0,w:2.2,h:1.0,y:1.18,wr:.6,maxSpeed:25,accel:12},lowrider:{l:4.15,w:2.0,h:.55,y:.5,wr:.42,maxSpeed:23,accel:11},supercar:{l:4.0,w:1.95,h:.58,y:.68,wr:.46,maxSpeed:38,accel:19}};
var WHEEL_WR={steel:.42,sport:.5,offroad:.6,chrome:.46,monster:.8};
var STYLE_LABEL={roadster:'Roadster',muscle:'Muscle',offroad:'Off-Roader',lowrider:'Lowrider',supercar:'Supercar'};
var WEAPON_LABEL={cannons:'twin cannons',rockets:'rocket pod',minigun:'minigun',flamer:'flamethrower',none:'unarmed'};
var STORE_KEY='dogdash2.chopshop.v1',CARS=[],nextId=1,LIVE={};
try{var saved=JSON.parse(localStorage.getItem(STORE_KEY)||'null');if(saved&&Array.isArray(saved.cars)){CARS=saved.cars;nextId=saved.nextId||(CARS.length?Math.max.apply(null,CARS.map(function(cc){return cc.id;}))+1:1);}}catch(e){}
function remember(){try{localStorage.setItem(STORE_KEY,JSON.stringify({cars:CARS,nextId:nextId}));}catch(e){}}
// ── Building a car from its design. ──
function buildCar(d){var g=new T.Group();g.name='Garage car';g.rotation.order='YZX';
  var body=mat(d.body,{metalness:.35,roughness:.5}),acc=mat(d.accent,{metalness:.5,roughness:.4}),trim=mat(d.trim,{metalness:.5,roughness:.45}),rim=mat(d.rim,{metalness:.7,roughness:.3}),rubber=mat(d.tyre,{roughness:.95}),glass2=mat(0x86ccdf,{metalness:.5,roughness:.2}),glow=new T.MeshStandardMaterial({color:lin(d.accent),emissive:lin(d.accent),emissiveIntensity:1.6});
  var S=STYLE[d.chassis]||STYLE.roadster,wr=WHEEL_WR[d.wheels]||S.wr;
  K.box('Hull',[S.l,S.h,S.w],[0,S.y,0],body,g);K.box('Cabin',[S.l*.42,S.h*.85,S.w*.78],[-S.l*.1,S.y+S.h*.78,0],body,g);K.box('Windscreen',[.09,S.h*.55,S.w*.68],[S.l*.13,S.y+S.h*.8,0],glass2,g);K.box('Bumper',[.28,.46,S.w+.16],[S.l/2+.08,S.y-.08,0],trim,g);
  if(d.chassis==='offroad')K.box('Brush guard',[.18,.6,S.w*.8],[S.l/2+.2,S.y+.15,0],trim,g);
  if(d.chassis==='muscle')K.box('Hood scoop',[.7,.18,.5],[S.l*.22,S.y+S.h*.56,0],acc,g);
  if(d.chassis==='lowrider')K.box('Deck',[S.l*.32,.14,S.w*.9],[-S.l*.28,S.y+S.h*.52,0],trim,g);
  if(d.chassis==='supercar')K.box('Spoiler wedge',[.6,.1,S.w*.5],[S.l*.12,S.y+S.h*.95,0],acc,g);
  if(d.cage){[-1,1].forEach(function(s){K.box('Cage bar',[.08,1.0,.08],[-S.l*.26,S.y+S.h*1.1,s*S.w*.36],trim,g);K.box('Cage bar',[.08,1.0,.08],[S.l*.08,S.y+S.h*1.1,s*S.w*.36],trim,g);});K.box('Cage top',[S.l*.4,.08,S.w*.76],[-S.l*.09,S.y+S.h*1.58,0],trim,g);}
  if(d.spoiler){K.box('Spoiler',[.26,.07,S.w],[-S.l/2+.18,S.y+S.h*1.35,0],acc,g);[-1,1].forEach(function(s){K.box('Spoiler strut',[.07,.42,.07],[-S.l/2+.18,S.y+S.h*1.1,s*S.w*.36],trim,g);});}
  if(d.lights){K.box('Light bar',[.26,.15,S.w*.62],[S.l*.11,S.y+S.h*1.6+(d.cage?.1:0),0],trim,g);for(var k=-1;k<=1;k++)K.box('Light',[.1,.1,.18],[S.l*.11+.18,S.y+S.h*1.6+(d.cage?.1:0),k*S.w*.2],new T.MeshStandardMaterial({color:0xfff0c0,emissive:0xffe080,emissiveIntensity:1.2}),g);}
  if(d.exhaust)[-1,1].forEach(function(s){var ex=new T.Mesh(new T.CylinderGeometry(.07,.08,.5,8),trim);ex.rotation.z=Math.PI/2;ex.position.set(-S.l/2-.2,S.y-.1,s*S.w*.3);g.add(ex);});
  if(d.decal)K.box('Stripe',[S.l*.72,.02,.28],[S.l*.02,S.y+S.h*.98,0],acc,g);
  if(d.underglow)K.box('Underglow',[S.l*.9,.05,S.w*.9],[0,S.y-S.h*.52,0],glow,g);
  var muzzles=[],wy=S.y+S.h*1.25;
  if(d.weapon==='cannons'){K.box('Turret',[1.0,.4,1.15],[S.l*.18,wy,0],trim,g);[-1,1].forEach(function(s){var b=new T.Mesh(new T.CylinderGeometry(.1,.12,2.0,10),trim);b.rotation.z=Math.PI/2;b.position.set(S.l*.18+1.25,wy+.05,s*.36);g.add(b);muzzles.push(new T.Vector3(S.l*.18+2.25,wy+.05,s*.36));});}
  if(d.weapon==='rockets'){K.box('Rocket pod',[1.1,.64,1.0],[S.l*.08,wy+.08,0],trim,g);for(var r=0;r<6;r++){var tube=new T.Mesh(new T.CylinderGeometry(.1,.1,1.1,8),acc);tube.rotation.z=Math.PI/2;tube.position.set(S.l*.08,wy+.08+(r%2?.18:-.18)*.9,(r%3-1)*.3);g.add(tube);}muzzles.push(new T.Vector3(S.l*.08+.65,wy+.08,0));}
  if(d.weapon==='minigun'){K.box('Mount',[.45,.36,.45],[S.l*.18,wy,0],trim,g);var mg=new T.Mesh(new T.CylinderGeometry(.14,.14,1.4,8),trim);mg.rotation.z=Math.PI/2;mg.position.set(S.l*.18+.9,wy+.1,0);g.add(mg);muzzles.push(new T.Vector3(S.l*.18+1.7,wy+.1,0));}
  if(d.weapon==='flamer'){K.box('Tank',[.7,.45,.45],[-S.l*.08,wy,0],mat(0xd04030),g);var nz=new T.Mesh(new T.CylinderGeometry(.11,.07,1.25,8),trim);nz.rotation.z=Math.PI/2;nz.position.set(S.l*.22+.35,wy,0);g.add(nz);muzzles.push(new T.Vector3(S.l*.22+1.0,wy,0));}
  var wheels=[];[[S.l*.32,S.w/2+.05],[S.l*.32,-S.w/2-.05],[-S.l*.32,S.w/2+.05],[-S.l*.32,-S.w/2-.05]].forEach(function(p){var carrier=new T.Group();carrier.position.set(p[0],wr,p[1]);g.add(carrier);var st=new T.Group();carrier.add(st);var spin=new T.Group();st.add(spin);var tyre=new T.Mesh(new T.CylinderGeometry(wr,wr,.46,14),rubber);tyre.rotation.x=Math.PI/2;tyre.castShadow=true;spin.add(tyre);var hub=new T.Mesh(new T.CylinderGeometry(wr*.44,wr*.44,.5,10),rim);hub.rotation.x=Math.PI/2;spin.add(hub);carrier.userData.spin=spin;carrier.userData.steer=st;carrier.userData.restHeight=wr;wheels.push(carrier);});
  var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.scale.setScalar(.7);pilot.group.position.set(-S.l*.1,S.y+S.h*.48,0);pilot.group.visible=false;g.add(pilot.group);
  g.traverse(function(o){if(o.isMesh)o.castShadow=true;});
  return {group:g,wheels:wheels,pilot:pilot.group,muzzles:muzzles,maxSpeed:S.maxSpeed,accel:S.accel};}
function spawnCar(entry){var built=buildCar(entry),b=BAYS[entry.bay]||BAYS[0],y=c.terrainH(b.x,b.z);built.group.position.set(b.x,y,b.z);built.group.rotation.set(0,b.theta,0);c.scene.add(built.group);
  var key='chopshop_'+entry.id,v={kind:'buggy',obj:built,theta:b.theta,v:0,name:entry.name,enterR:5,springY:y,springV:0,locked:false,chopshopCar:true,weapon:entry.weapon,carId:entry.id};
  c.V[key]=v;LIVE[entry.id]=v;}
function clearLive(){Object.keys(LIVE).forEach(function(id){var v=LIVE[id];c.scene.remove(v.obj.group);delete c.V['chopshop_'+id];});LIVE={};}
function nextFreeBay(){var used={};CARS.forEach(function(cc){used[cc.bay]=true;});for(var i=0;i<6;i++)if(!used[i])return i;return -1;}
function scrapCar(id){var v=LIVE[id];if(!v)return false;if(P.vehicle===v){c.message('Get out of it first.',2000);return false;}
  c.scene.remove(v.obj.group);delete c.V['chopshop_'+id];delete LIVE[id];CARS=CARS.filter(function(cc){return cc.id!==id;});remember();return true;}
CARS.forEach(function(entry){spawnCar(entry);});
function drivingMine(){return !!(P.vehicle&&P.vehicle.chopshopCar);}
// ── Weapon fire, pooled like the other islands' battle vehicles. ──
var shells=[],flames=[],tracers=[],puffs=[],carCool=0;
for(var i=0;i<16;i++){var sm=new T.Mesh(new T.SphereGeometry(.3,8,6),new T.MeshStandardMaterial({color:0x333a40,roughness:.5,metalness:.5}));sm.visible=false;c.scene.add(sm);shells.push({mesh:sm,vel:new T.Vector3(),live:false,life:0,blast:4});}
for(var i=0;i<14;i++){var fm=new T.Mesh(new T.SphereGeometry(.6,7,5),new T.MeshBasicMaterial({color:0xff7020,transparent:true,opacity:.8,depthWrite:false}));fm.visible=false;c.scene.add(fm);flames.push({mesh:fm,vel:new T.Vector3(),live:false,life:0});}
for(var i=0;i<24;i++){var tm=new T.Mesh(new T.BoxGeometry(1.4,.07,.07),new T.MeshBasicMaterial({color:0xfff2a0}));tm.visible=false;c.scene.add(tm);tracers.push({mesh:tm,vel:new T.Vector3(),live:false,life:0});}
for(var i=0;i<8;i++){var pm=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthWrite:false}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false,r:1});}
function puff(p,r){var b=puffs.find(function(q){return !q.live;})||puffs[0];b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(.3);}
function fireCar(dt){var v=P.vehicle;if(!v||!v.chopshopCar||v.weapon==='none')return;carCool-=dt;if(carCool>0)return;var g=v.obj.group,f=c.fwd(v.theta),muzzles=v.obj.muzzles;
  if(v.weapon==='cannons'||v.weapon==='rockets'){carCool=v.weapon==='cannons'?.5:1.1;muzzles.forEach(function(m){var sh=shells.find(function(q){return !q.live;});if(!sh)return;var w=m.clone().applyMatrix4(g.matrixWorld);sh.live=true;sh.life=3.2;sh.blast=v.weapon==='cannons'?4:7;sh.mesh.visible=true;sh.mesh.scale.setScalar(v.weapon==='rockets'?1.6:1);sh.mesh.position.copy(w);sh.vel.set(f.x*(v.weapon==='cannons'?52:38)+f.x*Math.max(0,v.v),v.weapon==='cannons'?4.5:3,f.z*(v.weapon==='cannons'?52:38)+f.z*Math.max(0,v.v));});v.v-=v.weapon==='cannons'?1.2:.6;c.chime();}
  else if(v.weapon==='minigun'){carCool=.07;var t=tracers.find(function(q){return !q.live;});if(!t)return;var w=muzzles[0].clone().applyMatrix4(g.matrixWorld);t.live=true;t.life=1.4;t.mesh.visible=true;t.mesh.position.copy(w);t.vel.set(f.x*200+(Math.random()-.5)*6,(Math.random()-.5)*4,f.z*200+(Math.random()-.5)*6);t.mesh.rotation.set(0,v.theta,0);}
  else if(v.weapon==='flamer'){carCool=.12;var fl=flames.find(function(q){return !q.live;});if(!fl)return;var w2=muzzles[0].clone().applyMatrix4(g.matrixWorld);fl.live=true;fl.life=.7;fl.mesh.visible=true;fl.mesh.position.copy(w2);fl.vel.set(f.x*22+(Math.random()-.5)*5,2+Math.random()*2,f.z*22+(Math.random()-.5)*5);fl.mesh.scale.setScalar(.5);}}
function stepCarFire(dt){shells.forEach(function(s){if(!s.live)return;s.vel.y-=9.8*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position;if(p.y<=Math.max(c.terrainH(p.x,p.z),0)+.3||s.life<=0||(s.life<3&&c.collide({x:p.x,z:p.z},.4,p.y-.4,p.y+.4))){s.live=false;s.mesh.visible=false;c.bomb({x:p.x,y:p.y,z:p.z},s.blast);puff(p,s.blast*.7);}});
  flames.forEach(function(f){if(!f.live)return;f.life-=dt;f.mesh.position.addScaledVector(f.vel,dt);f.mesh.scale.setScalar(.5+(.7-f.life)*3);f.mesh.material.opacity=Math.max(0,f.life*1.1);var p=f.mesh.position;if(f.life<=0||p.y<=c.terrainH(p.x,p.z)){f.live=false;f.mesh.visible=false;if(c.hitEnemies)c.hitEnemies({x:p.x,y:p.y,z:p.z},3);}});
  tracers.forEach(function(t){if(!t.live)return;t.vel.y-=4*dt;t.life-=dt;t.mesh.position.addScaledVector(t.vel,dt);var p=t.mesh.position;if(p.y<=Math.max(c.terrainH(p.x,p.z),0)||t.life<=0||c.collide({x:p.x,z:p.z},.25,p.y-.25,p.y+.25)){t.live=false;t.mesh.visible=false;if(c.hitEnemies)c.hitEnemies({x:p.x,y:p.y,z:p.z},1.4);puff(p,.6);}});
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.4)));b.mesh.material.opacity=Math.max(0,.9-b.t*2);if(b.t>.45){b.live=false;b.mesh.visible=false;}});}
// ── The designer dialog: a live garage list plus a build form; cars are never overwritten, only scrapped. ──
var FIELDS=[{key:'name',label:'Name',type:'text'},
  {key:'chassis',label:'Style',type:'select',options:[['roadster','Roadster · quick & light'],['muscle','Muscle · heavy punch'],['offroad','Off-Roader · rough terrain'],['lowrider','Lowrider · cruiser'],['supercar','Supercar · fastest']]},
  {key:'wheels',label:'Wheels',type:'select',options:[['steel','Steel'],['sport','Sport'],['offroad','Off-road'],['chrome','Chrome'],['monster','Monster']]},
  {key:'weapon',label:'Weapon',type:'select',options:[['cannons','Twin cannons'],['rockets','Rocket pod'],['minigun','Minigun'],['flamer','Flamethrower'],['none','None']]},
  {key:'spoiler',label:'Spoiler',type:'check'},{key:'cage',label:'Roll cage',type:'check'},{key:'lights',label:'Light bar',type:'check'},{key:'underglow',label:'Underglow',type:'check'},{key:'exhaust',label:'Side exhaust pipes',type:'check'},{key:'decal',label:'Racing stripe',type:'check'},
  {key:'body',label:'Body paint',type:'color'},{key:'accent',label:'Accent / stripe',type:'color'},{key:'trim',label:'Trim',type:'color'},{key:'rim',label:'Rim colour',type:'color'},{key:'tyre',label:'Tyre colour',type:'color'}];
var DRAFT_DEFAULT={name:'My Ride',chassis:'roadster',wheels:'sport',weapon:'cannons',spoiler:true,cage:false,lights:true,underglow:false,exhaust:true,decal:true,body:'#d9442a',accent:'#f0e0a0',trim:'#2a2a30',rim:'#d8d8d0',tyre:'#1c1e22'};
var DRAFT=Object.assign({},DRAFT_DEFAULT);
var dlg=document.createElement('dialog');dlg.id='chopshop-dialog';dlg.style.cssText="width:min(640px,94vw);max-height:88vh;overflow:auto;padding:18px 20px;border:1px solid #ff8a3a;border-radius:16px;background:#1c1410f2;color:#f6ede0;font:14px 'Instrument Sans',sans-serif";
document.body.appendChild(dlg);['keydown','keyup'].forEach(function(ev){dlg.addEventListener(ev,function(e){e.stopPropagation();});});dlg.addEventListener('close',function(){openPanel=null;});
function fieldHTML(f){var inp;if(f.type==='select')inp='<select data-k="'+f.key+'">'+f.options.map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>';}).join('')+'</select>';else if(f.type==='check')inp='<input type="checkbox" data-k="'+f.key+'">';else if(f.type==='color')inp='<input type="color" data-k="'+f.key+'">';else inp='<input type="text" maxlength="20" data-k="'+f.key+'" style="width:100%">';
  return f.type==='check'?'<label style="display:flex;align-items:center;gap:6px">'+inp+' '+f.label+'</label>':'<label>'+f.label+' '+inp+'</label>';}
function buildNewCar(){var bay=nextFreeBay();if(bay<0)return;var entry=Object.assign({},DRAFT,{id:nextId++,bay:bay});CARS.push(entry);spawnCar(entry);remember();c.chime();c.message('🚗 '+entry.name+' is ready in bay '+(bay+1)+'. Walk up and press E to drive it; hold F to fire.',5200);}
function render(){var full=CARS.length>=6;
  var garageRows=CARS.map(function(cc){var driving=P.vehicle&&P.vehicle.carId===cc.id;return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-bottom:1px solid #ffffff22"><span>🚗 '+cc.name+' · '+STYLE_LABEL[cc.chassis]+(driving?' · (driving)':'')+'</span><button data-scrap="'+cc.id+'" '+(driving?'disabled title="Get out first"':'')+' style="padding:4px 10px;border-radius:8px;border:1px solid #ff6a4a;background:#3a1a12;color:#ffd0b0;cursor:pointer">Scrap</button></div>';}).join('')||'<p style="opacity:.75;margin:6px 8px">No cars built yet.</p>';
  var formHTML=full?'<p style="color:#ffb46a">Garage full (6/6). Scrap a car above to make room for a new one.</p>':
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin-top:10px">'+FIELDS.map(fieldHTML).join('')+'</div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button data-act="build" style="padding:9px 18px;border-radius:10px;border:0;background:#ff8a3a;color:#1a1004;font-weight:700;cursor:pointer">Build it</button></div>';
  dlg.innerHTML='<button data-act="close" style="float:right;cursor:pointer;background:#333;color:#eee;border:1px solid #887;border-radius:8px;padding:6px 12px">Close</button><h2 style="margin:0 0 4px;font:800 22px Kanit,sans-serif;text-transform:uppercase">Chop Shop</h2><p style="margin:0 0 10px;color:#ffcf9e">Your garage ('+CARS.length+'/6) — it waits in its bay outside; drives like the buggy, hold F to fire.</p><div style="max-height:170px;overflow:auto;border:1px solid #ffffff22;border-radius:10px;margin-bottom:10px">'+garageRows+'</div>'+formHTML;
  dlg.querySelectorAll('[data-k]').forEach(function(el){var k=el.getAttribute('data-k');if(el.type==='checkbox')el.checked=!!DRAFT[k];else el.value=DRAFT[k];el.addEventListener('input',function(){DRAFT[k]=el.type==='checkbox'?el.checked:el.value;});});
  dlg.querySelectorAll('[data-scrap]').forEach(function(btn){btn.addEventListener('click',function(){if(scrapCar(Number(btn.getAttribute('data-scrap'))))render();});});
  var closeBtn=dlg.querySelector('[data-act="close"]');closeBtn.addEventListener('click',function(){openPanel=null;dlg.close();});
  var buildBtn=dlg.querySelector('[data-act="build"]');if(buildBtn)buildBtn.addEventListener('click',function(){buildNewCar();render();});}
function openDesigner(){var map=document.getElementById('harbor-map');if(map&&map.open)map.close();render();if(document.pointerLockElement)document.exitPointerLock();openPanel='car';dlg.showModal();}
// ── Update, HUD, interaction. ──
function action(){if(openPanel)return null;if(near(shop.cx,shop.deskZ+1.4,3.2))return {text:'E · Design a new car ('+CARS.length+'/6)',run:openDesigner};return null;}
function nearby(){return Math.hypot(P.x-CHOP.x,P.z-CHOP.z)<CHOP.rx*1.3&&P.y<140;}
function update(dt){if(!introShown&&near(CHOP.x,CHOP.z,160)){introShown=true;c.message('Chop Shop Island. E at the desk designs a new car — style, wheels, colours, accessories and a weapon. It parks in the garage and stays yours.',7000);}
  var k=c.input();if(drivingMine()&&k.KeyF&&!openPanel)fireCar(dt);stepCarFire(dt);
  shop.clerk.group.rotation.y=Math.atan2(-(P.z-(shop.cz+shop.d/2-8)),P.x-shop.cx);if(shop.clerk.group.rotation.y!==shop.clerk.group.rotation.y)shop.clerk.group.rotation.y=0;}
function hud(){var el=document.getElementById('interaction');
  if(drivingMine()){var v=P.vehicle;document.getElementById('journey-title').textContent=v.name;document.getElementById('bearing-label').textContent='Your car · '+WEAPON_LABEL[v.weapon]+(v.weapon==='none'?'':' · hold F to fire')+' · '+Math.round(Math.abs(v.v)*3.6)+' km/h';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent='E · Climb out';el.hidden=false;return true;}
  if(!nearby())return false;var a=action();document.getElementById('journey-title').textContent='Chop Shop Island';document.getElementById('bearing-label').textContent='Garage: '+CARS.length+'/6 cars built';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;
  el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},nearby:nearby,panelOpen:function(){return !!openPanel;},shoot:function(){return drivingMine();},
  save:function(){return {cars:CARS,nextId:nextId};},
  restore:function(s){if(!s||!Array.isArray(s.cars))return;clearLive();CARS=s.cars.slice();nextId=s.nextId||nextId;CARS.forEach(function(entry){spawnCar(entry);});remember();},
  checkpoint:function(){return {x:CHOP.pier.x+6,z:CHOP.pier.z+6};}};
};

/* Colossus Isle: a vast island with a harbor, vehicle depot, cruise ship, four villages, a city and the Sky Temple mesa. */
window.COLOSSUS_ISLE={x:900,z:1050,rx:640,rz:560,harbor:{x:340,z:1050},depot:{x:380,z:1000},runway:{x:449,z1:860,z2:1040},
  city:{x:1000,z:1050,w:240,d:160,y:12},square:{x:900,z:1050},kennel:{x:900,z:1015},garage:{x:1120,z:1110},mesa:{x:1150,z:880,y:160},temple:{x:1150,z:892},ship:{x:1150,z:1505},
  roads:[[[340,1050,6],[480,1050,7],[700,880,14],[1000,760,18],[1180,820,20],[1290,980,18],[1350,1150,14],[1150,1300,12],[760,1380,8],[560,1250,7],[340,1050,6]],
    [[700,880,14],[860,950,12],[1140,950,12],[1140,1150,12],[860,1150,12],[860,950,12]],[[1140,1150,12],[1150,1300,12]],[[1150,1300,12],[1150,1385,6]],
    [[480,1050,7],[540,960,9]],[[1000,760,18],[1010,715,18]],[[700,880,14],[600,790,10],[492,712,6]],[[1350,1150,14],[1400,1125,14]],[[760,1380,8],[760,1425,8]]],
  loop:[[860,950],[1140,950],[1140,1150],[860,1150]],
  villages:[{name:'Harborside',x:560,z:915,y:9},{name:'Meadowbrook',x:1010,z:690,y:18},{name:'Cliffhaven',x:1400,z:1090,y:14},{name:'Southreach',x:760,z:1450,y:8}]};
window.colossusHeight=function(x,z,fbm){
  var C=window.COLOSSUS_ISLE,dx=(x-C.x)/C.rx,dz=(z-C.z)/C.rz,r=Math.hypot(dx,dz);
  function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  if(r>1.18)return -14;
  var edge=1-smooth(.8,1.06,r),h=-12+edge*(20+fbm(x*.006+21,z*.006+5,4)*28);
  h+=edge*Math.exp(-((dx+.4)*(dx+.4)*9+(dz+.5)*(dz+.5)*11))*24;
  var road={d:Infinity,h:0};
  C.roads.forEach(function(path){for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz))),d=Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t);if(d<road.d)road={d:d,h:a[2]+(b[2]-a[2])*t};}});
  var blend=1-smooth(9,32,road.d);h=h*(1-blend)+road.h*blend;
  C.villages.forEach(function(v){var k=1-smooth(0,30,Math.max(Math.abs(x-v.x)-45,Math.abs(z-v.z)-35));h=h*(1-k)+v.y*k;});
  var city=1-smooth(0,36,Math.max(Math.abs(x-C.city.x)-C.city.w/2,Math.abs(z-C.city.z)-C.city.d/2));h=h*(1-city)+C.city.y*city;
  if(C.library){var lib=1-smooth(0,30,Math.max(Math.abs(x-C.library.x)-C.library.w/2-6,Math.abs(z-C.library.z)-C.library.d/2-8));h=h*(1-lib)+C.library.y*lib;}
  if(C.outpost){var op=1-smooth(0,40,Math.max(Math.abs(x-C.outpost.x)-C.outpost.w/2-6,Math.abs(z-C.outpost.z)-C.outpost.d/2-6));h=h*(1-op)+C.outpost.y*op;}
  if(C.spire){var sp2=1-smooth(0,16,Math.max(Math.abs(x-C.spire.x)-C.spire.w/2-6,Math.abs(z-C.spire.z)-C.spire.d/2-6));h=h*(1-sp2)+C.spire.y*sp2;}
  if(C.castle){var cs=1-smooth(0,30,Math.max(Math.abs(x-C.castle.x)-C.castle.w/2-6,Math.abs(z-C.castle.z)-C.castle.d/2-6));h=h*(1-cs)+C.castle.y*cs;}
  if(C.longwall){var lw=1-smooth(0,30,Math.max(Math.abs(x-C.longwall.x)-C.longwall.w/2-6,Math.abs(z-C.longwall.z)-C.longwall.d/2-6));h=h*(1-lw)+C.longwall.y*lw;}
  if(C.libcastle){var lc=1-smooth(0,10,Math.max(Math.abs(x-C.libcastle.x)-C.libcastle.w/2-6,Math.abs(z-C.libcastle.z)-C.libcastle.d/2-6));h=h*(1-lc)+C.libcastle.y*lc;}   /* a short blend: the Ginormous Library's level site is 28 m west */
  // the Library Castle's dungeon pit (sheer sides) and its underground escape river (a trench down to sea level), cut last
  if(C.pit){var pk=1-smooth(0,5,Math.max(Math.abs(x-C.pit.x)-C.pit.w/2,Math.abs(z-C.pit.z)-C.pit.d/2));h=h*(1-pk)+C.pit.y*pk;}
  (C.pits||[]).forEach(function(pt){var pk2=1-smooth(0,5,Math.max(Math.abs(x-pt.x)-pt.w/2,Math.abs(z-pt.z)-pt.d/2));if(pk2>0)h=h*(1-pk2)+pt.y*pk2;});
  (C.trenches||[]).forEach(function(tr){var td2=1e9,bt=tr.bed,pts2=tr.pts;for(var ti=1;ti<pts2.length;ti++){var a=pts2[ti-1],b=pts2[ti],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz))),dd=Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t);if(dd<td2){td2=dd;if(tr.bed2!==undefined){var u=(ti-1+t)/(pts2.length-1);bt=tr.bed+(tr.bed2-tr.bed)*u;}}}var tk2=1-smooth(tr.half,tr.half+5,td2);if(tk2>0)h=h*(1-tk2)+Math.min(h,bt)*tk2;});   /* more pits and trenches (Longwall's dungeon ramp, pit and escape tunnel); a trench with bed2 slopes from bed to bed2 along its path */
  if(C.trench){var td=1e9,pts=C.trench.pts;for(var ti=1;ti<pts.length;ti++){var a=pts[ti-1],b=pts[ti],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz)));td=Math.min(td,Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t));}var tk=1-smooth(C.trench.half,C.trench.half+5,td);h=h*(1-tk)+C.trench.bed*tk;}   /* a tight blend: Meadowbrook's pad starts 45 m east */
  var harbor=1-smooth(40,78,Math.hypot(x-C.harbor.x,z-C.harbor.z));h=h*(1-harbor)+6*harbor;
  var depot=1-smooth(26,52,Math.hypot(x-C.depot.x,z-C.depot.z));h=h*(1-depot)+6*depot;
  var run=1-smooth(0,22,Math.max(Math.abs(x-C.runway.x)-9,Math.max(C.runway.z1-z,z-C.runway.z2)));h=h*(1-run)+6*run;
  var bay=(1-smooth(300,318,x))*(1-smooth(50,80,Math.abs(z-C.harbor.z)));h=h*(1-bay)-6*bay;
  var ship=1-smooth(0,25,Math.max(Math.abs(x-C.ship.x)-170,Math.abs(z-C.ship.z)-90));h=h*(1-ship)-8*ship;
  var mesa=1-smooth(30,42,Math.hypot(x-C.mesa.x,z-C.mesa.z));h=h*(1-mesa)+C.mesa.y*mesa;
  return h;
};
window.createColossusIsle=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.COLOSSUS_ISLE,delivered=false,visited={};
var wood=K.mat(0x8d6c4c),plank=K.mat(0xb08a5e),stone=K.mat(0x8f95a3),marble=K.mat(0xe9e4d6,{roughness:.45}),teal=K.mat(0x398b90,{metalness:.3,roughness:.4}),white=K.mat(0xf4f4f0,{roughness:.5}),orange=K.mat(0xffa64a),dark=K.mat(0x1d2a3a),gold=K.mat(0xf1c15e,{metalness:.5,roughness:.35}),glass=new T.MeshStandardMaterial({color:0x86ccdf,metalness:.5,roughness:.18}),asphalt=K.mat(0x2b2f3f,{roughness:1});
var windowMat=new T.MeshStandardMaterial({color:0xfff1c8,emissive:0xffd27a,emissiveIntensity:.7}),lampMat=new T.MeshStandardMaterial({color:0xffe6b0,emissive:0xffd08a,emissiveIntensity:1.4});
function box(name,x,y,z,w,h,d,m,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function platform(x1,x2,z1,z2,y){c.platforms.push({x1:x1,x2:x2,z1:z1,z2:z2,yAt:typeof y==='function'?y:function(){return y;}});}
function near(x,z,r,y){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&(y===undefined||Math.abs(P.y-y)<4);}
function sign(text,x,z,w,y){return window.createHarborSign(c,text,x,z,{width:w||5,height:y});}
// Terrain with vertex colours, built once from the shared height function.
var geo=new T.PlaneGeometry(1320,1160,264,232);geo.rotateX(-Math.PI/2);geo.translate(C.x,0,C.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),color=new T.Color();
for(var i=0;i<pos.count;i++)pos.setY(i,c.terrainH(pos.getX(i),pos.getZ(i)));geo.computeVertexNormals();var normals=geo.attributes.normal;
for(var i=0;i<pos.count;i++){var y=pos.getY(i),vx=pos.getX(i),vz=pos.getZ(i),steep=1-normals.getY(i);color.setHex(y<3.5?0xd9c58a:y>62?0x7a58a6:0x4f9a5a);if(y>4&&y<62)color.lerp(new T.Color(0x2f6f4a),Math.min(1,Math.abs(Math.sin(vx*.05)*Math.cos(vz*.045)))*.6);if(steep>.25)color.lerp(new T.Color(steep>.45?0x4a3a7a:0x7a58a6),Math.min(1,(steep-.25)*4));color.convertSRGBToLinear();colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;}
geo.setAttribute('color',new T.BufferAttribute(colors,3));var terrain=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));terrain.name='Colossus Isle terrain';terrain.receiveShadow=true;c.scene.add(terrain);
var roadVertices=[];
C.roads.forEach(function(path){for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),rx=-dz/len*6,rz=dx/len*6;
  for(var t=0;t<len;t+=4){var u=t/len,v=Math.min(1,(t+4)/len),pts=[[a[0]+dx*u+rx,a[1]+dz*u+rz],[a[0]+dx*u-rx,a[1]+dz*u-rz],[a[0]+dx*v+rx,a[1]+dz*v+rz],[a[0]+dx*v-rx,a[1]+dz*v-rz]];[0,1,2,2,1,3].forEach(function(k){var p=pts[k];roadVertices.push(p[0],c.terrainH(p[0],p[1])+.08,p[1]);});}}});
var roadGeo=new T.BufferGeometry();roadGeo.setAttribute('position',new T.Float32BufferAttribute(roadVertices,3));roadGeo.computeVertexNormals();var road=new T.Mesh(roadGeo,new T.MeshStandardMaterial({color:0xa69371,side:T.DoubleSide,roughness:1}));road.name='Colossus ring road';c.scene.add(road);
function nearRoad(x,z,limit){return C.roads.some(function(path){for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<limit)return true;}return false;});}
function onPad(x,z){if(Math.abs(x-C.city.x)<C.city.w/2+10&&Math.abs(z-C.city.z)<C.city.d/2+10)return true;if(C.longwall&&Math.abs(x-C.longwall.x)<C.longwall.w/2+16&&Math.abs(z-C.longwall.z)<C.longwall.d/2+16)return true;if((C.trenches||[]).some(function(tr){var pts=tr.pts;for(var ti=1;ti<pts.length;ti++){var a=pts[ti-1],b=pts[ti],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz)));if(Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t)<tr.half+12)return true;}return false;}))return true;if(C.libcastle&&Math.abs(x-C.libcastle.x)<C.libcastle.w/2+16&&Math.abs(z-C.libcastle.z)<C.libcastle.d/2+16)return true;if(C.trench){var pts=C.trench.pts;for(var ti=1;ti<pts.length;ti++){var a=pts[ti-1],b=pts[ti],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz)));if(Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t)<C.trench.half+12)return true;}}if(C.castle&&Math.abs(x-C.castle.x)<C.castle.w/2+16&&Math.abs(z-C.castle.z)<C.castle.d/2+16)return true;if(C.outpost&&Math.abs(x-C.outpost.x)<C.outpost.w/2+14&&Math.abs(z-C.outpost.z)<C.outpost.d/2+14)return true;if(C.spire&&Math.abs(x-C.spire.x)<C.spire.w/2+14&&Math.abs(z-C.spire.z)<C.spire.d/2+14)return true;if(C.spire&&C.outpost&&x>C.outpost.x+C.outpost.w/2-10&&x<C.spire.x&&Math.abs(z-C.spire.z)<12)return true;if(Math.hypot(x-C.mesa.x,z-C.mesa.z)<50||Math.hypot(x-C.harbor.x,z-C.harbor.z)<70||Math.hypot(x-C.depot.x,z-C.depot.z)<45)return true;if(Math.abs(x-C.runway.x)<20&&z>C.runway.z1-10&&z<C.runway.z2+10)return true;if(Math.abs(x-C.ship.x)<200&&Math.abs(z-C.ship.z)<120)return true;return C.villages.some(function(v){return Math.abs(x-v.x)<55&&Math.abs(z-v.z)<45;});}
var trees=new T.InstancedMesh(new T.ConeGeometry(3.2,13,7),K.mat(0x2f6b4f),460),trunks=new T.InstancedMesh(new T.CylinderGeometry(.5,.7,5,6),wood,460),matrix=new T.Matrix4(),count=0;
function rand(i,n){return (Math.sin(i*127.1+n*311.7)*43758.5453)%1+1;}
for(var i=0;i<2400&&count<460;i++){var x=C.x+(rand(i,1)%1-.5)*1240,z=C.z+(rand(i,2)%1-.5)*1080,y=c.terrainH(x,z);if(y<7||y>70||nearRoad(x,z,24)||onPad(x,z))continue;matrix.makeTranslation(x,y+7.5,z);trees.setMatrixAt(count,matrix);matrix.makeTranslation(x,y+2,z);trunks.setMatrixAt(count++,matrix);}
trees.count=trunks.count=count;c.scene.add(trees);c.scene.add(trunks);
// Harbor, pier and the vehicle depot with a runway and helipad.
sign('Colossus Isle · Harbor',C.harbor.x+8,C.harbor.z+8,6);
for(var x=330;x>=272;x-=2)box('Harbor pier planks',x-1,5.85,C.harbor.z,1.95,.3,10,wood);platform(270,332,C.harbor.z-5,C.harbor.z+5,6);
for(var x=326;x>=274;x-=13)[-1,1].forEach(function(s){box('Pier piling',x,0,C.harbor.z+s*4.6,.65,12,.65,wood);});
box('Depot apron',C.depot.x,6.02,C.depot.z+8,60,.05,34,asphalt);
box('Helipad',C.depot.x,6.06,C.depot.z-14,16,.06,16,dark);box('Helipad H',C.depot.x-2,6.1,C.depot.z-14,.6,.02,6,white);box('Helipad H',C.depot.x+2,6.1,C.depot.z-14,.6,.02,6,white);box('Helipad H',C.depot.x,6.1,C.depot.z-14,3.6,.02,.6,white);
box('Depot delivery console',C.depot.x-22,6.8,C.depot.z,1.4,1.6,1.4,gold);sign('Vehicle depot · Deliver all vehicles',C.depot.x-22,C.depot.z+4,6);
box('Runway',C.runway.x,6.04,(C.runway.z1+C.runway.z2)/2,18,.05,C.runway.z2-C.runway.z1,asphalt);for(var z=C.runway.z1+6;z<C.runway.z2;z+=10)box('Runway dash',C.runway.x,6.08,z,.4,.02,4,K.mat(0xffe0b0));
var spots={buggy:{x:C.depot.x-14,z:C.depot.z+14,theta:Math.PI/2},motorcycle:{x:C.depot.x-4,z:C.depot.z+14,theta:Math.PI/2},atv:{x:C.depot.x+5,z:C.depot.z+14,theta:Math.PI/2},rover:{x:C.depot.x+18,z:C.depot.z+14,theta:Math.PI/2},boat:{x:282,z:C.harbor.z+10,theta:0},plane:{x:C.runway.x,z:C.runway.z2-10,theta:Math.PI/2},helicopter:{x:C.depot.x,z:C.depot.z-14,theta:0}};
function deliver(){Object.keys(spots).forEach(function(k){var v=c.V[k];if(!v||P.vehicle===v)return;var s=spots[k],g=v.obj.group,y=k==='boat'?.35:k==='helicopter'?c.terrainH(s.x,s.z)+.12:c.terrainH(s.x,s.z);g.position.set(s.x,y,s.z);v.theta=s.theta;v.v=0;g.rotation.set(0,s.theta,0);
  if(k==='plane'){v.grounded=true;v.throttle=0;v.pitch=0;v.roll=0;v.heave=0;}if(k==='helicopter'){v.grounded=true;v.vertical=0;}if(k==='rover'){v.heave=0;v.craneOpen=false;v.craneBlend=0;v.craneHeld=false;g.rotation.set(0,s.theta,0,'YXZ');}
  if(k==='motorcycle'){v.airborne=false;v.vy=0;v.springOffset=0;v.springV=0;v.groundVelocity=0;v.landings=v.landings||0;v.safe={x:s.x,z:s.z};}if(k==='buggy'||k==='atv'){v.springY=y;v.springV=0;}});delivered=true;c.chime();c.message('Every vehicle is here: buggy, bike, ATV and rover on the apron, boat at the pier, plane on the runway, helicopter on the pad.',7000);}
// Four villages, six cottages each, around a well and a painted sign.
var parts={body:[],roof:[],win:[],door:[],chimney:[]};
function cottage(x,z,color,roofColor,angle){var y=c.terrainH(x,z),ry=angle||0;
  parts.body.push({matrix:K.placed(x,y,z,ry,0,2.1,0),color:color});[-1,1].forEach(function(s){parts.roof.push({matrix:K.placed(x,y,z,ry,s*2.5,5.15,0,-s*.4),color:roofColor});parts.win.push({matrix:K.placed(x,y,z,ry,s*2.8,2.25,3.54)});});
  parts.door.push({matrix:K.placed(x,y,z,ry,0,1.15,3.54)});parts.chimney.push({matrix:K.placed(x,y,z,ry,2.6,5.6,-1.5)});
  c.colliders.push({x1:x-5,x2:x+5,y1:y,y2:y+4.2,z1:z-4,z2:z+4});}
var lanterns=[];
var palettes=[[0xe8ecd1,0xc96a4a],[0xf0d9a8,0x3f7f80],[0xdcc9ec,0x6b4c3b],[0xf5e2c8,0x50795a]];
C.villages.forEach(function(v,i){var pal=palettes[i];[-30,0,30].forEach(function(ox,k){[-18,18].forEach(function(oz,j){cottage(v.x+ox,v.z+oz,pal[(k+j)%2?1:0]===pal[0]?pal[0]:0xf0e6d2,pal[1],j?Math.PI:0);});});
  var well=new T.Mesh(new T.CylinderGeometry(1.4,1.5,1.2,12),stone);well.position.set(v.x,v.y+.6,v.z);c.scene.add(well);box('Well roof',v.x,v.y+3,v.z,3,.2,3,wood);[-1,1].forEach(function(s){box('Well post',v.x+s*1.2,v.y+1.9,v.z,.2,2,.2,wood);});
  sign(v.name,v.x+8,v.z,4.5);[[-45,-35],[45,-35],[-45,35],[45,35]].forEach(function(o){lanterns.push({x:v.x+o[0],y:v.y+1.8,z:v.z+o[1]});});});
K.instanced('Cottage walls',new T.BoxGeometry(9,4.2,7),K.mat(0xffffff),parts.body);K.instanced('Cottage roofs',new T.BoxGeometry(5.8,.22,8.4),K.mat(0xffffff),parts.roof);K.instanced('Cottage windows',new T.BoxGeometry(1.45,1.5,.08),glass,parts.win);K.instanced('Cottage doors',new T.BoxGeometry(1.3,2.3,.1),wood,parts.door);K.instanced('Cottage chimneys',new T.BoxGeometry(.8,1.8,.8),stone,parts.chimney);
// Lantern City: twenty townhouses on a street grid, with a square, a kennel and the gang garage.
var townColors=[0xf2d6c0,0xd7e6e8,0xf7e7b3,0xdad0f0,0xf0c9c9],town={body:[],parapet:[],door:[],win:[]};
for(var i=0;i<5;i++)for(var j=0;j<4;j++){var x=940+i*40,z=985+j*40,y=C.city.y;
  town.body.push({x:x,y:y+3.5,z:z,color:townColors[(i+j)%5]});town.parapet.push({x:x,y:y+7.2,z:z});town.door.push({x:x,y:y+1.2,z:z+4.55});
  for(var f=0;f<2;f++)for(var w=-1;w<=1;w++)if(f||w)town.win.push({x:x+w*3.6,y:y+1.9+f*3.2,z:z+4.55});
  c.colliders.push({x1:x-6,x2:x+6,y1:y,y2:y+7,z1:z-4.5,z2:z+4.5});}
K.instanced('Townhouse walls',new T.BoxGeometry(12,7,9),K.mat(0xffffff),town.body);K.instanced('Townhouse parapets',new T.BoxGeometry(12.6,.6,9.6),K.mat(0x6b5a4a),town.parapet);K.instanced('Townhouse doors',new T.BoxGeometry(1.4,2.4,.1),wood,town.door);K.instanced('Townhouse windows',new T.BoxGeometry(1.3,1.4,.1),windowMat,town.win);
for(var j=0;j<3;j++)box('City street',1020,C.city.y+.03,1005+j*40,190,.04,10,asphalt);for(var i=0;i<4;i++)box('City street',960+i*40,C.city.y+.03,1045,8,.04,150,asphalt);
[[920,1005],[960,1045],[1000,1085],[1040,1005],[1080,1045],[1100,1105]].forEach(function(p){lanterns.push({x:p[0],y:C.city.y+2,z:p[1]});});
var plaza=new T.Mesh(new T.CircleGeometry(24,40),marble);plaza.rotation.x=-Math.PI/2;plaza.position.set(C.square.x,C.city.y+.05,C.square.z);plaza.receiveShadow=true;c.scene.add(plaza);
var fountain=new T.Mesh(new T.CylinderGeometry(3.2,3.6,1,20),stone);fountain.position.set(C.square.x,C.city.y+.5,C.square.z);c.scene.add(fountain);c.colliders.push({x1:C.square.x-3.6,x2:C.square.x+3.6,y1:C.city.y,y2:C.city.y+1,z1:C.square.z-3.6,z2:C.square.z+3.6});
var spray=new T.Mesh(new T.CylinderGeometry(.3,.5,2.4,8),new T.MeshBasicMaterial({color:0x9be8ff,transparent:true,opacity:.7}));spray.position.set(C.square.x,C.city.y+2.2,C.square.z);c.scene.add(spray);
sign('Lantern City',C.square.x-10,C.square.z+18,5);
box('Kennel roof',C.kennel.x,C.city.y+2.3,C.kennel.z,4,.2,3.4,wood);[-1.9,1.9].forEach(function(s){box('Kennel wall',C.kennel.x+s,C.city.y+1.1,C.kennel.z,.2,2.2,3.4,plank,true);});box('Kennel back',C.kennel.x,C.city.y+1.1,C.kennel.z-1.6,4,2.2,.2,plank,true);sign('Pepper’s kennel',C.kennel.x+4,C.kennel.z,3.5);
box('Gang garage',C.garage.x,C.city.y+3,C.garage.z,16,6,12,K.mat(0x3a2f3a));box('Garage door opening',C.garage.x,C.city.y+2.4,C.garage.z-6.05,7,4.8,.1,K.mat(0x0d0b12));sign('Rustpaw garage',C.garage.x+10,C.garage.z-4,4);c.colliders.push({x1:C.garage.x-8,x2:C.garage.x+8,y1:C.city.y,y2:C.city.y+6,z1:C.garage.z-6,z2:C.garage.z+6});
// The Sky Temple stands on a sheer mesa that only the helicopter can reach.
var my=C.mesa.y;var temple=new T.Mesh(new T.CircleGeometry(24,48),marble);temple.rotation.x=-Math.PI/2;temple.position.set(C.temple.x,my+.05,C.temple.z);c.scene.add(temple);
for(var k=0;k<8;k++){var a=k/8*Math.PI*2,cx=C.temple.x+Math.cos(a)*14,cz=C.temple.z+Math.sin(a)*14;var col=new T.Mesh(new T.CylinderGeometry(1.1,1.2,9,12),marble);col.position.set(cx,my+4.5,cz);col.castShadow=true;c.scene.add(col);c.colliders.push({x1:cx-1.2,x2:cx+1.2,y1:my,y2:my+9,z1:cz-1.2,z2:cz+1.2});}
var lintel=new T.Mesh(new T.TorusGeometry(14,.9,8,48),marble);lintel.rotation.x=Math.PI/2;lintel.position.set(C.temple.x,my+9.4,C.temple.z);c.scene.add(lintel);
var portal=new T.Mesh(new T.TorusGeometry(2.8,.2,8,40),new T.MeshBasicMaterial({color:0x8cddff}));portal.position.set(C.temple.x,my+3.2,C.temple.z);c.scene.add(portal);
var portalGlow=new T.Mesh(new T.CircleGeometry(2.6,32),new T.MeshBasicMaterial({color:0xbfe9ff,transparent:true,opacity:.35,side:T.DoubleSide}));portalGlow.position.copy(portal.position);c.scene.add(portalGlow);

box('Temple helipad',C.mesa.x,my+.03,C.mesa.z+25,16,.06,16,dark);box('Helipad H',C.mesa.x-2,my+.07,C.mesa.z+25,.6,.02,6,white);box('Helipad H',C.mesa.x+2,my+.07,C.mesa.z+25,.6,.02,6,white);box('Helipad H',C.mesa.x,my+.07,C.mesa.z+25,3.6,.02,.6,white);
sign('Sky Temple · Portal to the Sky World',C.temple.x+10,C.temple.z+6,6,my+1.8);
K.instanced('Lantern posts',new T.BoxGeometry(.25,3.8,.25),dark,lanterns);K.instanced('Lantern lamps',new T.BoxGeometry(.65,.65,.65),lampMat,lanterns.map(function(l){return {x:l.x,y:l.y+2.1,z:l.z};}));
var keeper=c.buildRanger({rifle:false,suit:0x8a6fc0});K.unlit(keeper.group);keeper.group.position.set(C.temple.x-9,my,C.temple.z+9);keeper.group.rotation.y=-.6;c.scene.add(keeper.group);
[[C.x-120,C.z-380],[C.x+380,C.z-260]].forEach(function(p){var y=c.terrainH(p[0],p[1]);if(y>10)sign('Sky Temple · Helicopter only',p[0],p[1],5);});
// Cruise ship: MV Colossus Star is one movable group. Decks, walls and rooms live in its local frame (x forward).
var S=C.ship,sx=S.x,sz=S.z,ship=new T.Group();ship.name='MV Colossus Star';ship.position.set(sx,0,sz);c.scene.add(ship);
var upper=new T.Group(),ceiling1=new T.Group(),bridgeRoof=new T.Group();ship.add(upper);ship.add(ceiling1);ship.add(bridgeRoof);
var carpet=K.mat(0x7a3b4a,{roughness:1}),cream=K.mat(0xf3ead6),brass=K.mat(0xc9a25a,{metalness:.6,roughness:.35}),velvet=K.mat(0x3f6d8a),lampStrip=new T.MeshStandardMaterial({color:0xfff4d8,emissive:0xffe1a8,emissiveIntensity:1.1});
function sbox(name,x,y,z,w,h,d,m,parent,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m,parent||ship);if(solidToo)c.colliders.push({frame:ship,x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function splat(x1,x2,z1,z2,y){c.platforms.push({frame:ship,x1:x1,x2:x2,z1:z1,z2:z2,yAt:typeof y==='function'?y:function(){return y;}});}
function wall(name,x1,x2,z1,z2,y1,y2,m,parent){sbox(name,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,Math.max(.3,x2-x1),y2-y1,Math.max(.3,z2-z1),m,parent,true);}
sbox('Cruise hull',0,1,0,200,14,36,white);sbox('Hull waterline band',0,.6,0,200.4,1.3,36.4,teal);
var bow=sbox('Cruise bow',108,1,0,30,14,30,white);bow.rotation.y=Math.PI/4;var stern=new T.Mesh(new T.CylinderGeometry(18,18,14,24),white);stern.position.set(-100,1,0);ship.add(stern);
[[-110,108,18],[-118,-110,12],[108,125,10]].forEach(function(h){c.colliders.push({frame:ship,x1:h[0],x2:h[1],y1:-7,y2:7.9,z1:-h[2],z2:h[2]});});
sbox('Main deck',4,8.02,0,218,.06,36,plank);splat(-110,108,-18,18,8);splat(108,125,-10,10,8);
// Deck 1 interior: lounge and bar astern, dining hall amidships, six cabins off a corridor forward.
wall('Deck 1 port wall',-75,-2,-13.3,-13,8,11.2,white);wall('Deck 1 port wall',2,75,-13.3,-13,8,11.2,white);wall('Deck 1 starboard wall',-75,-2,13,13.3,8,11.2,white);wall('Deck 1 starboard wall',2,75,13,13.3,8,11.2,white);
wall('Stern wall',-75.3,-75,-13,-8,8,11.2,white);wall('Stern wall',-75.3,-75,-4,13,8,11.2,white);wall('Bow wall',75,75.3,-13,13,8,11.2,white);
wall('Lounge partition',-25.15,-24.85,-13,-2,8,11.2,cream);wall('Lounge partition',-25.15,-24.85,2,13,8,11.2,cream);wall('Dining partition',19.85,20.15,-13,-2,8,11.2,cream);wall('Dining partition',19.85,20.15,2,13,8,11.2,cream);
[[20,29],[31,47],[49,65],[67,75]].forEach(function(seg){[-1,1].forEach(function(s){wall('Corridor wall',seg[0],seg[1],s*2-.15,s*2+.15,8,11.2,cream);});});
[39,57].forEach(function(x){wall('Cabin divider',x-.15,x+.15,2,13,8,11.2,cream);wall('Cabin divider',x-.15,x+.15,-13,-2,8,11.2,cream);});
sbox('Lounge carpet',-50,8.05,0,49,.04,25.6,carpet);sbox('Dining carpet',-2.5,8.05,0,44,.04,25.6,velvet);
[[-68,-9],[-68,9],[-56,-9],[-56,9]].forEach(function(p){sbox('Lounge sofa',p[0],8.45,p[1],4,.9,1.6,velvet,ship,true);sbox('Sofa back',p[0],9.1,p[1]+(p[1]<0?-.7:.7),4,.6,.3,velvet,ship);});
[[-62,-9],[-62,9]].forEach(function(p){sbox('Lounge table',p[0],8.45,p[1],1.6,.5,1.2,brass,ship,true);});
sbox('Bar counter',-40,8.6,-11.4,14,1.2,1.4,brass,ship,true);sbox('Bar shelf',-40,10,-12.9,14,.2,.5,cream,ship);sbox('Stage',-32,8.25,8,8,.5,6,brass,ship,true);sbox('Grand piano',-32,9.1,8,2.4,.9,1.6,dark,ship,true);
[-8,0,8].forEach(function(z){sbox('Dining table',-3,8.45,z,14,.8,1.6,cream,ship,true);[-1.4,1.4].forEach(function(s){sbox('Dining bench',-3,8.25,z+s,14,.45,.5,wood,ship,true);});});
[[30,1],[48,1],[66,1],[30,-1],[48,-1],[66,-1]].forEach(function(p,i){var s=p[1];sbox('Cabin bed',p[0],8.35,s*10,3,.7,1.9,[cream,velvet,carpet][i%3],ship,true);sbox('Pillow',p[0]-1,8.8,s*10,.8,.25,1.4,white,ship);sbox('Nightstand',p[0]+2.4,8.4,s*11.5,.8,.8,.8,wood,ship,true);sbox('Cabin lamp',p[0]+2.4,9,s*11.5,.4,.4,.4,lampStrip,ship);});
var lamps=[];for(var x=-70;x<=70;x+=10)[-7,0,7].forEach(function(z){lamps.push({x:x,y:11,z:z});});K.instanced('Ceiling lamps',new T.BoxGeometry(1.2,.1,1.2),lampStrip,lamps,ceiling1);
sbox('Deck 1 ceiling',0,11.15,0,150,.3,26,white,ceiling1);splat(-75,75,-13,13,11.2);
// Upper decks: a solid promenade block, the sun deck with the pool, and a walk-in bridge with the helm.
sbox('Cruise deck 2',0,12.8,0,130,3.2,22,white,upper,true);splat(-65,65,-11,11,14.4);
sbox('Cruise deck 3',-10,16,0,90,3.2,18,teal,upper,true);splat(-55,35,-9,9,17.6);sbox('Sun deck pool',-5,17.75,0,14,.3,8,K.mat(0x29aec7,{roughness:.2}),upper);
wall('Bridge stern wall',37,37.3,-8,8,14.4,17.6,white,upper);wall('Bridge port wall',37,53,-8.3,-8,14.4,17.6,white,upper);wall('Bridge starboard wall',37,42,8,8.3,14.4,17.6,white,upper);wall('Bridge starboard wall',45,53,8,8.3,14.4,17.6,white,upper);wall('Bridge sill',53,53.3,-8,8,14.4,15.3,white,upper);sbox('Bridge glazing',53.15,16.45,0,.12,2.3,16,new T.MeshStandardMaterial({color:0x9fd8ea,transparent:true,opacity:.22,metalness:.4,roughness:.15,depthWrite:false}),upper);c.colliders.push({frame:ship,x1:53,x2:53.3,y1:15.3,y2:17.6,z1:-8,z2:8});
sbox('Bridge roof',45,17.7,0,16.6,.3,16.6,white,bridgeRoof);sbox('Radar mast',45,22.7,0,.4,10,.4,dark,bridgeRoof);
var helm=sbox('Helm console',50,15,0,1.6,1.1,1.4,dark,upper,true);var wheel=new T.Mesh(new T.TorusGeometry(.6,.07,8,24),brass);wheel.rotation.y=Math.PI/2;wheel.position.set(49,16.1,0);upper.add(wheel);
[[-20,0],[10,0]].forEach(function(p){var f=new T.Mesh(new T.CylinderGeometry(3.2,3.4,9,16),teal);f.position.set(p[0],22,0);upper.add(f);var band=new T.Mesh(new T.CylinderGeometry(3.35,3.35,1.5,16),orange);band.position.set(p[0],26,0);upper.add(band);});
for(var i=0;i<5;i++)[-1,1].forEach(function(s){sbox('Lifeboat',-55+i*26,12.4,s*12.4,5,1.6,2,orange,upper);});
var lowerWindows=[],upperWindows=[];for(var x=-71;x<72;x+=3.2)[-13.07,13.07].forEach(function(z){lowerWindows.push({x:x,y:9.6,z:z});});for(var x=-92;x<96;x+=4)[-18.08,18.08].forEach(function(z){lowerWindows.push({x:x,y:5,z:z});});
for(var x=-61;x<62;x+=3.2)[-11.07,11.07].forEach(function(z){upperWindows.push({x:x,y:12.8,z:z});});for(var x=-51;x<32;x+=3.2)[-9.07,9.07].forEach(function(z){upperWindows.push({x:x,y:16,z:z});});
K.instanced('Cruise windows',new T.BoxGeometry(.9,.7,.14),windowMat,lowerWindows,ship);K.instanced('Cruise upper windows',new T.BoxGeometry(.9,.7,.14),windowMat,upperWindows,upper);
sbox('Deck railing',-2,8.6,17.9,216,1.1,.12,glass,ship,true);sbox('Deck railing',-56.5,8.6,-17.9,107,1.1,.12,glass,ship,true);sbox('Deck railing',53.5,8.6,-17.9,101,1.1,.12,glass,ship,true);
wall('Stern railing',-110.1,-109.9,-18,-3,8.05,9.15,glass);wall('Stern railing',-110.1,-109.9,3,18,8.05,9.15,glass);wall('Bow railing',124,124.1,-10,10,8.05,9.15,glass);
[[-105,-75,8,11.2],[-75,-65,11.2,14.4],[-65,-55,14.4,17.6]].forEach(function(r){var x1=r[0],x2=r[1],from=r[2],to=r[3],len=x2-x1;var ramp=sbox('Deck ramp',(x1+x2)/2,(from+to)/2,2,len,.2,4,plank);ramp.rotation.z=Math.atan2(to-from,len);splat(x1,x2,0,4,function(x){return from+(to-from)*Math.max(0,Math.min(1,(x-x1)/len));});
  // The space beneath a ramp is solid, so nobody walks into the underside from the deck.
  var n=Math.max(2,Math.round(len/3));for(var k=1;k<n;k++)c.colliders.push({frame:ship,x1:x1+k*len/n,x2:x1+(k+1)*len/n,y1:from,y2:from+(to-from)*k/n,z1:0,z2:4});});
// Stern swim deck: a submerged ramp, a deck at the waterline and one stair up through a gap in the stern railing.
sbox('Swim deck',-138,-.35,0,10,.3,10,plank);splat(-143,-133,-5,5,-.2);var dip=sbox('Swim deck ramp',-146,-.85,0,6.2,.25,8,plank);dip.rotation.z=Math.atan2(1.2,6);splat(-149,-143,-4,4,function(x){return -.2-1.2*Math.max(0,Math.min(1,(-143-x)/6));});
var stair=sbox('Boarding stair',-125.5,3.9,0,17.2,.2,4,plank);stair.rotation.z=Math.atan2(8.2,15);splat(-133,-118,-2,2,function(x){return -.2+8.2*Math.max(0,Math.min(1,(x+133)/15));});splat(-118,-110,-3,3,8);
[-1,1].forEach(function(s){sbox('Stair rail',-125.5,4.6,s*2.1,17.2,.12,.12,dark);sbox('Swim deck post',-133,2,s*4.6,.4,4.6,.4,dark);});
var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.position.set(48.2,14.4,0);pilot.group.rotation.y=0;pilot.group.visible=false;upper.add(pilot.group);
c.V.ship={kind:'ship',obj:{group:ship,pilot:pilot.group,cockpitEye:new T.Vector3(51.6,16.2,0),companionSeat:new T.Vector3(44,14.4,-5),camDist:150,camLift:18,drive:function(v,dt){return driveShip(v,dt);},moor:function(){moorShip();},exitSpot:function(){var cs=Math.cos(ship.rotation.y),sn=Math.sin(ship.rotation.y),lx=43.5,lz=10;return {x:ship.position.x+lx*cs+lz*sn,y:14.4+ship.position.y,z:ship.position.z-lx*sn+lz*cs};}},theta:0,v:0,rudder:0,name:'MV Colossus Star',enterR:0};
function shipLocal(){var cs=Math.cos(ship.rotation.y),sn=Math.sin(ship.rotation.y),dx=P.x-ship.position.x,dz=P.z-ship.position.z;return {x:dx*cs-dz*sn,z:dx*sn+dz*cs,y:P.y-ship.position.y};}
function insideDeck1(){var l=shipLocal();return l.x>-75&&l.x<75&&Math.abs(l.z)<13&&l.y>7.5&&l.y<11;}
function insideBridge(){var l=shipLocal();return l.x>37&&l.x<53&&Math.abs(l.z)<8&&l.y>14&&l.y<17.5;}
function insideShip(){return P.mode==='foot'&&(insideDeck1()||insideBridge());}
function atHelm(){var l=shipLocal();return P.mode==='foot'&&insideBridge()&&Math.hypot(l.x-49,l.z)<3.2;}
function shipDepth(x,z,theta){var cs=Math.cos(theta),sn=Math.sin(theta),worst=-Infinity;[[122,0],[-150,0],[0,19],[0,-19],[70,15],[70,-15],[-90,15],[-90,-15]].forEach(function(p){worst=Math.max(worst,c.terrainH(x+p[0]*cs+p[1]*sn,z-p[0]*sn+p[1]*cs));});return worst;}
// Deep water is always fine; from a spot that is already too shallow, any move that makes things better is allowed.
function shipDepthOK(x,z,theta){var next=shipDepth(x,z,theta);return next<-3.5||next<shipDepth(ship.position.x,ship.position.z,c.V.ship.theta)-.001;}
function driveShip(v,dt){var k=c.input(),a={x:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y:(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)},brake=k.ShiftLeft||k.ShiftRight;
  if(a.y>0)v.v=Math.min(14,v.v+1.4*dt);else if(a.y<0)v.v=Math.max(-4,v.v-1.4*dt);else v.v*=Math.exp(-.06*dt);if(brake)v.v*=Math.exp(-.9*dt);
  v.rudder+=(a.x-v.rudder)*Math.min(1,dt*2);var turn=v.theta-v.rudder*.16*Math.max(-1,Math.min(1,v.v/6))*dt;
  if(shipDepthOK(ship.position.x,ship.position.z,turn))v.theta=turn;
  var f=c.fwd(v.theta),nx=ship.position.x+f.x*v.v*dt,nz=ship.position.z+f.z*v.v*dt;
  if(Math.hypot(nx,nz)<3200&&shipDepthOK(nx,nz,v.theta)){ship.position.x=nx;ship.position.z=nz;}
  else{v.v*=Math.exp(-3*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.shoalHint||0)){c.message('Shallow water ahead — the Colossus Star needs deep sea. Reverse or turn away.',2600);v.shoalHint=c.clock()+3;}}
  ship.position.y=Math.sin(c.clock()*.7)*.12;ship.rotation.set(0,v.theta,0);return Math.abs(v.v);}
function moorShip(){ship.position.set(sx,0,sz);ship.rotation.set(0,0,0);c.V.ship.theta=0;c.V.ship.v=0;c.V.ship.rudder=0;}
for(var z=-124;z<-38;z+=2)box('Cruise pier planks',sx,5.85,sz+z+1,8,.3,1.95,wood);platform(sx-4,sx+4,sz-124,sz-38,6);
for(var z=-110;z<-38;z+=14)[-1,1].forEach(function(s){box('Cruise pier piling',sx+s*3.6,0,sz+z,.65,12,.65,wood);});
var gangway=box('Gangway',sx,7,sz-27.5,4,.25,21,plank);gangway.rotation.x=-Math.atan2(2,21);platform(sx-2,sx+2,sz-38,sz-16,function(x,z){return 6+2*Math.max(0,Math.min(1,(z-(sz-38))/21));});
sign('MV Colossus Star · Gangway',sx+6,sz-126,6);
function aboard(){return Math.hypot(P.x-ship.position.x,P.z-ship.position.z)<170;}
function onIsle(){return Math.hypot((P.x-C.x)/C.rx,(P.z-C.z)/C.rz)<1.15;}
function nearby(){return onIsle()||aboard();}
function onMesa(){return Math.hypot(P.x-C.mesa.x,P.z-C.mesa.z)<32&&P.y>my-2;}
var landmarks=[{id:'harbor',name:'Harbor & vehicle depot',x:C.harbor.x,z:C.harbor.z},{id:'city',name:'Lantern City',x:C.square.x,z:C.square.z},{id:'ship',name:'MV Colossus Star',x:sx,z:sz-60},{id:'temple',name:'Sky Temple mesa',x:C.mesa.x,z:C.mesa.z}].concat(C.villages.map(function(v){return {id:v.name,name:v.name+' village',x:v.x,z:v.z};}));
function nearest(){var best=null,bd=Infinity;landmarks.forEach(function(l){var d=Math.hypot(P.x-l.x,P.z-l.z);if(d<bd){bd=d;best=l;}});return {l:best,d:bd};}
function action(){if(!nearby()||P.mode!=='foot')return null;
  if(near(C.depot.x-22,C.depot.z,4))return {text:'E · Deliver every vehicle to the depot',run:deliver};
  if(near(C.temple.x,C.temple.z,4,my))return {text:'E · Step through the portal to the Sky World',run:function(){c.enterSky();}};
  if(atHelm())return {text:'E · Take the helm of the Colossus Star',run:function(){c.teleportTo(c.V.ship);}};
  if(near(C.temple.x-9,C.temple.z+9,4,my))return {text:'E · Talk to the temple keeper',run:function(){c.message('Keeper: Beyond the portal lies the Sky World. Ghosts guard its gate — only hot water can beat them. The zombies inside melt to cold water. Press Q to switch tanks.',9000);}};
  return null;}
function update(dt){var in1=P.mode==='foot'&&insideDeck1(),inB=P.mode==='foot'&&insideBridge();var fp=c.firstPerson();ceiling1.visible=!in1||fp;upper.visible=!in1||fp;bridgeRoof.visible=(!in1&&!inB)||fp;wheel.rotation.x+=c.V.ship.rudder*dt*2;if(P.vehicle!==c.V.ship&&Math.abs(c.V.ship.v)>0)c.V.ship.v=0;portal.rotation.z+=dt*.6;portalGlow.material.opacity=.3+Math.sin(c.clock()*3)*.12;spray.scale.y=1+Math.sin(c.clock()*6)*.15;if(nearby()){var n=nearest();if(n.d<30)visited[n.l.id]=true;}}
function hud(){if(!nearby())return false;var a=action(),n=nearest();document.getElementById('journey-title').textContent=onIsle()?'Colossus Isle':'MV Colossus Star · At sea';document.getElementById('bearing-label').textContent=onMesa()?'Sky Temple · E at the portal enters the Sky World':insideBridge()?'Bridge · E at the helm sails the ship':insideDeck1()?'Aboard the Colossus Star · Lounge, dining hall and cabins':!onIsle()?'The helm is on the bridge · Swim deck at the stern':n.l.name+' · '+Math.round(n.d)+' m';document.getElementById('friend-mood').textContent=Object.keys(visited).length+'/'+landmarks.length+' places visited · Sky Temple by helicopter';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;var el=document.getElementById('interaction');el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:function(){return {visited:visited,delivered:delivered,ship:{x:ship.position.x,z:ship.position.z,theta:c.V.ship.theta}};},restore:function(s){if(!s)return;visited=s.visited||{};delivered=s.delivered===true;if(s.ship&&Number.isFinite(s.ship.x)&&Number.isFinite(s.ship.z)&&Number.isFinite(s.ship.theta)){ship.position.set(s.ship.x,0,s.ship.z);c.V.ship.theta=s.ship.theta;ship.rotation.set(0,s.ship.theta,0);}},driveShip:driveShip,moorShip:moorShip,insideShip:insideShip,ship:ship,nearby:nearby,deliver:deliver,spots:spots,temple:{x:C.temple.x,y:my,z:C.temple.z},checkpoint:function(){if(!onIsle()&&aboard()){var s=c.V.ship.obj.exitSpot();return s;}return onMesa()?{x:C.temple.x-6,y:my,z:C.temple.z+6}:{x:C.harbor.x+6,z:C.harbor.z};}};
};

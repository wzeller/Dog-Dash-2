/* Mammoth Isle: the largest island. An enterable village, a battle car whose damage persists, an underground house, and a jetski race. */
window.MAMMOTH_ISLE={x:-1700,z:400,rx:700,rz:600,y:8,village:{x:-1180,z:400,w:300,d:220},
  bunker:{x1:-1400,x2:-1380,z1:390,z2:405,depth:5,stair:{x1:-1380,x2:-1370,z1:395,z2:400}},pier:{x1:-1028,x2:-950,z:400},course:{x:-880,z:462,a:50,b:150},
  roads:[[[-1035,400,8],[-1330,400,8],[-1350,440,8],[-1440,440,9],[-1560,330,16],[-1760,260,24],[-1960,400,20],[-1820,650,16],[-1560,640,12],[-1400,520,9],[-1350,440,8]]]};
window.mammothHeight=function(x,z,fbm){
  var M=window.MAMMOTH_ISLE,dx=(x-M.x)/M.rx,dz=(z-M.z)/M.rz,r=Math.hypot(dx,dz);
  function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  if(r>1.18&&!(window.megaCityInside&&window.megaCityInside(x,z)))return -14;
  var edge=1-smooth(.8,1.06,r),h=-12+edge*(22+fbm(x*.005+60,z*.005-20,4)*34);
  h+=edge*Math.exp(-((dx+.45)*(dx+.45)*8+(dz+.4)*(dz+.4)*8))*70;
  var road={d:Infinity,h:0};M.roads.forEach(function(path){for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz))),d=Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t);if(d<road.d)road={d:d,h:a[2]+(b[2]-a[2])*t};}});
  var blend=1-smooth(9,32,road.d);h=h*(1-blend)+road.h*blend;
  var V=M.village,k=1-smooth(0,30,Math.max(Math.abs(x-V.x)-V.w/2,Math.abs(z-V.z)-V.d/2));h=h*(1-k)+M.y*k;
  if(M.city){var CT=M.city,ck=1-smooth(0,40,Math.max(Math.abs(x-CT.x)-CT.w/2,Math.abs(z-CT.z)-CT.d/2));h=h*(1-ck)+CT.y*ck;}
  if(M.watch){var WT=M.watch,wk=1-smooth(0,30,Math.max(Math.abs(x-WT.x)-WT.shelf/2,Math.abs(z-WT.z)-WT.shelf/2));h=h*(1-wk)+WT.y*wk;}
  var B=M.bunker,pad=1-smooth(0,25,Math.max(Math.abs(x+1385)-40,Math.abs(z-397.5)-30));h=h*(1-pad)+M.y*pad;
  if(x>B.x1&&x<B.x2&&z>B.z1&&z<B.z2)return M.y-B.depth;
  var S=B.stair;if(x>=S.x1&&x<S.x2&&z>S.z1&&z<S.z2)return M.y-B.depth*Math.max(0,Math.min(1,(S.x2-x)/(S.x2-S.x1)));
  if(window.megaCityShape)h=window.megaCityShape(x,z,h);
  return h;
};
window.createMammothIsle=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,M=window.MAMMOTH_ISLE,y0=M.y,VL=M.village,B=M.bunker,S=B.stair,floorY=y0-B.depth,things=[],houses=[],craters=[],shells=[],blasts=[],cool=0,race={state:'idle',t:0,gate:0,lap:0,place:0,best:0,wins:0,finished:0,timer:0},racers=[],villagers=[];
var col=new T.Color(),zero=new T.Matrix4().makeScale(0,0,0),tm=new T.Matrix4();
function inst(name,geo,cap,material){var mesh=new T.InstancedMesh(geo,material||K.mat(0xffffff),cap),n=0,orig=[];mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceColor=new T.BufferAttribute(new Float32Array(cap*3),3);mesh.count=0;c.scene.add(mesh);
  return {add:function(m,color,hidden){var i=n++;orig[i]=m.clone();mesh.setMatrixAt(i,hidden?zero:m);mesh.setColorAt(i,col.setHex(color===undefined?0xffffff:color).convertSRGBToLinear());mesh.count=n;return {set:this,i:i};},show:function(i,on){mesh.setMatrixAt(i,on?orig[i]:zero);mesh.instanceMatrix.needsUpdate=true;},move:function(i,m){orig[i].copy(m);mesh.setMatrixAt(i,m);mesh.instanceMatrix.needsUpdate=true;},flush:function(){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;},mesh:mesh};}
function mat4(x,y,z,w,h,d,ry,rz){var m=new T.Matrix4().makeTranslation(x,y,z);if(ry)m.multiply(tm.makeRotationY(ry));if(rz)m.multiply(tm.makeRotationZ(rz));return m.multiply(tm.makeScale(w,h,d));}
var boxes=inst('Mammoth boxes',new T.BoxGeometry(1,1,1),2600),cyls=inst('Mammoth cylinders',new T.CylinderGeometry(.5,.5,1,10),700),cones=inst('Mammoth cones',new T.ConeGeometry(.5,1,7),420),rocks=inst('Mammoth rocks',new T.DodecahedronGeometry(.5),90);
var scorch=inst('Mammoth craters',new T.CylinderGeometry(.5,.5,1,18),80,new T.MeshStandardMaterial({color:0xffffff,roughness:1}));scorch.mesh.castShadow=false;
function solid(x,y,z,w,h,d){var q={x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2};c.colliders.push(q);return q;}
function near(x,z,r,y){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&(y===undefined||Math.abs(P.y-y)<3);}
function sign(text,x,z,w,y){return window.createHarborSign(c,text,x,z,{width:w||5,height:y});}
// Terrain mesh on a 5 m grid, with the grid cells over the underground house and its stairwell cut out.
var geo=new T.PlaneGeometry(1500,1300,300,260);geo.rotateX(-Math.PI/2);geo.translate(M.x,0,M.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3);
function surface(x,z){if(x>=B.x1&&x<=B.x2&&z>=B.z1&&z<=B.z2||x>=S.x1&&x<=S.x2&&z>=S.z1&&z<=S.z2)return y0;return c.terrainH(x,z);}
for(var i=0;i<pos.count;i++)pos.setY(i,surface(pos.getX(i),pos.getZ(i)));geo.computeVertexNormals();var normals=geo.attributes.normal;
for(var i=0;i<pos.count;i++){var y=pos.getY(i),vx=pos.getX(i),vz=pos.getZ(i),steep=1-normals.getY(i);col.setHex(y<3.5?0xd9c58a:y>58?0x7a58a6:0x4f9a5a);if(y>4&&y<58)col.lerp(new T.Color(0x2f6f4a),Math.min(1,Math.abs(Math.sin(vx*.04)*Math.cos(vz*.05)))*.6);if(steep>.25)col.lerp(new T.Color(steep>.45?0x4a3a7a:0x7a58a6),Math.min(1,(steep-.25)*4));if(y>80)col.lerp(new T.Color(0xe8ecff),Math.min(1,(y-80)/12));col.convertSRGBToLinear();colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
geo.setAttribute('color',new T.BufferAttribute(colors,3));
var index=geo.index.array,kept=[];for(var i=0;i<index.length;i+=3){var cx=(pos.getX(index[i])+pos.getX(index[i+1])+pos.getX(index[i+2]))/3,cz=(pos.getZ(index[i])+pos.getZ(index[i+1])+pos.getZ(index[i+2]))/3;if(cx>B.x1&&cx<B.x2&&cz>B.z1&&cz<B.z2||cx>S.x1&&cx<S.x2&&cz>S.z1&&cz<S.z2)continue;kept.push(index[i],index[i+1],index[i+2]);}
geo.setIndex(kept);var terrain=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));terrain.name='Mammoth Isle terrain';terrain.receiveShadow=true;c.scene.add(terrain);
var roadVertices=[];M.roads.forEach(function(path){for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),rx=-dz/len*6,rz=dx/len*6;for(var t=0;t<len;t+=4){var u=t/len,v=Math.min(1,(t+4)/len),pts=[[a[0]+dx*u+rx,a[1]+dz*u+rz],[a[0]+dx*u-rx,a[1]+dz*u-rz],[a[0]+dx*v+rx,a[1]+dz*v+rz],[a[0]+dx*v-rx,a[1]+dz*v-rz]];[0,1,2,2,1,3].forEach(function(k){var p=pts[k];roadVertices.push(p[0],c.terrainH(p[0],p[1])+.08,p[1]);});}}});
var roadGeo=new T.BufferGeometry();roadGeo.setAttribute('position',new T.Float32BufferAttribute(roadVertices,3));roadGeo.computeVertexNormals();c.scene.add(new T.Mesh(roadGeo,new T.MeshStandardMaterial({color:0xa69371,side:T.DoubleSide,roughness:1})));
// Everything registered as a "thing" can be blown up by the battle car; its parts hide, its colliders vanish, rubble appears.
function thing(x,z,r,parts,cols,opts){opts=opts||{};var y=opts.y===undefined?y0:opts.y,t={id:things.length,x:x,y:y,z:z,r:r,parts:parts,cols:cols||[],alive:true,keep:(cols||[]).map(function(q){return [q.y1,q.y2];}),onKill:opts.onKill};
  t.rubble=opts.rubble===false?null:boxes.add(mat4(x,y+.25,z,r*1.3,.5+r*.06,r*1.1,t.id*1.3),0x5f5750,true);things.push(t);return t;}
function kill(t,quiet){if(!t.alive)return;t.alive=false;t.parts.forEach(function(p){p.set.show(p.i,false);});t.cols.forEach(function(q){q.y1=q.y2=-9999;});if(t.rubble)t.rubble.set.show(t.rubble.i,true);if(t.onKill)t.onKill();}
function revive(t){if(t.alive)return;t.alive=true;t.parts.forEach(function(p){p.set.show(p.i,true);});t.cols.forEach(function(q,i){q.y1=t.keep[i][0];q.y2=t.keep[i][1];});if(t.rubble)t.rubble.set.show(t.rubble.i,false);}
// Houses: four walls with a doorway, a floor, a flat roof that hides for the third-person camera, and furniture.
var wallColors=[0xf2d6c0,0xd7e6e8,0xf7e7b3,0xdad0f0,0xf0c9c9,0xcfe8cf],roofColors=[0xc96a4a,0x3f7f80,0x6b4c3b,0x50795a];
function house(x,z,w,d,ci,name){var h=3.6,t=.3,parts=[],cols=[],wc=wallColors[ci%6],rc=roofColors[ci%4];
  function wall(wx,wz,ww,wd){parts.push(boxes.add(mat4(wx,y0+h/2,wz,ww,h,wd),wc));cols.push(solid(wx,y0+h/2,wz,ww,h,wd));}
  wall(x,z-d/2,w,t);wall(x-w/2,z,t,d);wall(x+w/2,z,t,d);wall(x-w/4-.6,z+d/2,w/2-1.2,t);wall(x+w/4+.6,z+d/2,w/2-1.2,t);
  parts.push(boxes.add(mat4(x,y0+3.1,z+d/2,2.4,1,t),wc));parts.push(boxes.add(mat4(x,y0+.05,z,w,.1,d),0xcdb38a));
  var roof=[boxes.add(mat4(x,y0+h+.15,z,w+.9,.3,d+.9),rc),boxes.add(mat4(x,y0+h+.6,z,w*.6,.6,d*.6),rc)];parts=parts.concat(roof);
  function item(ix,iy,iz,iw,ih,id,color,hard){parts.push(boxes.add(mat4(x+ix,y0+iy,z+iz,iw,ih,id),color));if(hard)cols.push(solid(x+ix,y0+iy,z+iz,iw,ih,id));}
  item(-w/2+1.5,.35,-d/2+1.2,2.4,.6,1.5,0x8a6fc0,true);item(-w/2+.7,.75,-d/2+1.2,.6,.25,1.1,0xffffff);item(w/2-1.6,.4,-d/2+1.4,1.6,.8,1.1,0x9a7b55,true);item(w/2-1.6,.3,-d/2+2.5,.5,.6,.5,0x7a5f40);item(0,.12,.6,2.6,.04,1.8,0xb5524a);item(w/2-.45,1,d/2-1.6,.5,2,1.8,0x7a5f40,true);
  parts.push(boxes.add(mat4(x-w/2-.06,y0+2,z,.1,1,1.3),0xfff1c8));parts.push(boxes.add(mat4(x+w/2+.06,y0+2,z,.1,1,1.3),0xfff1c8));parts.push(boxes.add(mat4(x+w/2-.5,y0+3.2,z-d/2+.6,.5,.2,.5),0xffe6b0));
  var rec={x:x,z:z,w:w,d:d,roof:roof,name:name,hidden:false};rec.thing=thing(x,z,Math.max(w,d)/2+1,parts,cols);houses.push(rec);return rec;}
for(var j=0;j<4;j++)for(var i=0;i<4;i++)house(VL.x-110+i*62,VL.z-80+j*52,10,8,i+j*3,'Cottage '+(j*4+i+1));
var hall=house(VL.x+105,VL.z-62,18,12,2,'Town hall');boxes.add(mat4(hall.x,y0+5.6,hall.z,2,3,2),0x6b4c3b);sign('Town hall · Mayor and the rebuild lever',hall.x+11,hall.z+9,6);
boxes.add(mat4(hall.x-6,y0+.8,hall.z-4,.6,1.6,.6),0xc8352b);boxes.add(mat4(hall.x-6,y0+1.75,hall.z-4,.25,.5,.25),0xf1c15e);
// A floating marker over the rebuild lever once something's been flattened — the island is huge, so a spatial pointer beats the status text alone.
var objCanvas=document.createElement('canvas');objCanvas.width=128;objCanvas.height=128;var octx=objCanvas.getContext('2d');
octx.fillStyle='#ffd27a';octx.beginPath();octx.arc(64,48,28,0,Math.PI*2);octx.fill();octx.fillStyle='#4a3a1a';octx.font='bold 46px sans-serif';octx.textAlign='center';octx.textBaseline='middle';octx.fillText('!',64,51);
octx.beginPath();octx.moveTo(44,74);octx.lineTo(84,74);octx.lineTo(64,108);octx.closePath();octx.fillStyle='#ffd27a';octx.fill();
var objMarker=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(objCanvas),transparent:true,depthTest:false,depthWrite:false}));
objMarker.scale.set(7,7,1);objMarker.renderOrder=20;objMarker.visible=false;c.scene.add(objMarker);
// Village scenery, all destructible.
function prop(x,z,r,list,opts){var parts=[],cols=[];list.forEach(function(q){var set=q[0]==='c'?cyls:q[0]==='n'?cones:boxes,y=(opts&&opts.y!==undefined?opts.y:c.terrainH(x,z));parts.push(set.add(mat4(x+q[1],y+q[2],z+q[3],q[4],q[5],q[6],q[8]||0),q[7]));if(q[9])cols.push(solid(x+q[1],y+q[2],z+q[3],q[4],q[5],q[6]));});return thing(x,z,r,parts,cols,Object.assign({y:c.terrainH(x,z)},opts||{}));}
var sqx=VL.x+112,sqz=VL.z+38;
for(var i=0;i<6;i++){var a=i/6*Math.PI*2;prop(sqx+Math.cos(a)*14,sqz+Math.sin(a)*11,2.2,[['b',0,.5,0,2.6,1,1.6,0x9a7b55,0,true],['b',-1.2,1.5,0,.12,3,.12,0x6b4c3b],['b',1.2,1.5,0,.12,3,.12,0x6b4c3b],['b',0,3,0,3,.15,2.2,[0xd9262c,0x1f6fd0,0xf7c21b][i%3]],['b',0,1.15,0,1.6,.3,1,[0xffa64a,0x7bc96f,0xe8d44d][i%3]]]);}
prop(sqx,sqz,2,[['c',0,.6,0,3,1.2,3,0x8f95a3,0,true],['b',0,2.6,0,3.2,.2,3.2,0x6b4c3b],['b',-1.3,1.7,0,.2,2.2,.2,0x6b4c3b],['b',1.3,1.7,0,.2,2.2,.2,0x6b4c3b]]);
prop(sqx+26,sqz-6,3,[['b',0,3,0,3.2,6,3.2,0xe9e4d6,0,true],['n',0,7.2,0,5,2.6,5,0xc96a4a],['b',0,5,1.9,7,.3,.6,0x8d6c4c],['b',0,5,1.9,.6,7,.3,0x8d6c4c]]);
prop(VL.x-135,VL.z-95,3.2,[['c',0,7,0,5,4,5,0x4aa9ba],['b',-1.6,2.5,-1.6,.3,5,.3,0x727e8c],['b',1.6,2.5,-1.6,.3,5,.3,0x727e8c],['b',-1.6,2.5,1.6,.3,5,.3,0x727e8c],['b',1.6,2.5,1.6,.3,5,.3,0x727e8c]]);
prop(sqx-2,sqz-22,1.6,[['b',0,.5,0,1.6,1,1.6,0x8f95a3,0,true],['b',0,1.9,0,.7,1.8,.5,0xf1c15e],['b',.5,2.4,0,.9,.4,.4,0xf1c15e]]);
for(var i=0;i<22;i++){var cx=VL.x-140+((i*37)%280),cz=VL.z+(i%2?17:-17)+((i*13)%5)-2;prop(cx,cz,1,[['b',0,.5,0,1,1,1,0xb08a5e,i,true]]);}
for(var i=0;i<18;i++){var bx=VL.x-130+((i*53)%270),bz=VL.z-100+((i*71)%200);if(houses.some(function(h){return Math.abs(bx-h.x)<h.w/2+1.5&&Math.abs(bz-h.z)<h.d/2+1.5;}))continue;prop(bx,bz,.9,[['c',0,.6,0,.9,1.2,.9,[0x9a4a2a,0x4a6a8a][i%2],0,true]]);}
for(var i=0;i<8;i++)prop(VL.x-150+i*10,VL.z+105,1.6,[['c',0,.9,0,2.4,1.8,2.4,0xe2c765,0,true]]);
for(var i=0;i<14;i++){var lx=VL.x-140+i*21,lz=VL.z+(i%2?7:-7);prop(lx,lz,.6,[['b',0,2,0,.2,4,.2,0x1d2a3a],['b',0,4.1,0,.6,.6,.6,0xffe6b0]],{rubble:false});}
for(var i=0;i<26;i++){var fx=VL.x-150+i*11.5;[-108,108].forEach(function(o){prop(fx,VL.z+o,1.2,[['b',0,.6,0,10.5,.12,.12,0xe9e4d6],['b',0,1,0,10.5,.12,.12,0xe9e4d6],['b',-5,.6,0,.2,1.2,.2,0xe9e4d6,0,true]],{rubble:false});});}
for(var i=0;i<8;i++)prop(sqx-18+(i%4)*12,sqz+(i<4?18:-30),1.2,[['b',0,.45,0,2.2,.15,.7,0x8d6c4c,0,true],['b',0,.8,-.3,2.2,.6,.1,0x8d6c4c]],{rubble:false});
// Forest and boulders across the island.
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
function clearOf(x,z){if(Math.abs(x-VL.x)<VL.w/2+25&&Math.abs(z-VL.z)<VL.d/2+25)return false;if(M.city&&Math.abs(x-M.city.x)<M.city.w/2+30&&Math.abs(z-M.city.z)<M.city.d/2+30)return false;if(M.watch&&Math.abs(x-M.watch.x)<M.watch.shelf/2+20&&Math.abs(z-M.watch.z)<M.watch.shelf/2+20)return false;if(Math.abs(x+1385)<50&&Math.abs(z-397.5)<40)return false;return !M.roads.some(function(path){for(var i=1;i<path.length;i++){var a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<22)return true;}return false;});}
var planted=0;for(var i=0;i<2600&&planted<360;i++){var x=M.x+(rand(i,1)-.5)*1300,z=M.z+(rand(i,2)-.5)*1100,y=c.terrainH(x,z);if(y<7||y>62||!clearOf(x,z))continue;var s=.8+rand(i,3)*.9;planted++;thing(x,z,1.6*s,[cyls.add(mat4(x,y+1.5*s,z,.9*s,3*s,.9*s),0x5a3a2a),cones.add(mat4(x,y+6.5*s,z,6*s,9*s,6*s),0x2f6b4f)],[solid(x,y+1.5,z,.9,3,.9)],{y:y,rubble:false});}
var stones=0;for(var i=0;i<900&&stones<70;i++){var x=M.x+(rand(i,7)-.5)*1300,z=M.z+(rand(i,8)-.5)*1100,y=c.terrainH(x,z);if(y<5||y>70||!clearOf(x,z))continue;var s=2+rand(i,9)*3.5;stones++;thing(x,z,s*.6,[rocks.add(mat4(x,y+s*.3,z,s,s*.8,s,i),0x78788c)],[solid(x,y+s*.3,z,s*.7,s*.8,s*.7)],{y:y,rubble:false});}
[boxes,cyls,cones,rocks].forEach(function(s){s.flush();});
// The underground house: a room dug below the meadow, reached by a stairwell under a doorway on the ground.
var plaster=K.mat(0xe9e0cf),wood=K.mat(0x8d6c4c),dark=K.mat(0x1d2a3a),grassTop=new T.MeshStandardMaterial({color:new T.Color(0x47905a).convertSRGBToLinear(),roughness:1}),lamp=new T.MeshStandardMaterial({color:0xfff4d8,emissive:0xffe1a8,emissiveIntensity:1.2}),bw=B.x2-B.x1,bd=B.z2-B.z1,bcx=(B.x1+B.x2)/2,bcz=(B.z1+B.z2)/2;
function bbox(name,x,y,z,w,h,d,m,hard){var o=K.box(name,[w,h,d],[x,y,z],m);if(hard)solid(x,y,z,w,h,d);return o;}
bbox('Bunker floor',bcx,floorY+.02,bcz,bw,.06,bd,K.mat(0xb89a6e));bbox('Bunker ceiling',bcx,y0-.4,bcz,bw+.4,.3,bd+.4,plaster);bbox('Bunker roof turf',bcx,y0-.04,bcz,bw+.1,.1,bd+.1,grassTop);
c.colliders.push({x1:B.x1,x2:B.x2,y1:y0-.6,y2:y0-.08,z1:B.z1,z2:B.z2});c.platforms.push({x1:B.x1,x2:B.x2,z1:B.z1,z2:B.z2,yAt:function(){return y0;}});
bbox('Bunker wall',bcx,floorY+2.5,B.z1-.2,bw+.8,5,.4,plaster,true);bbox('Bunker wall',bcx,floorY+2.5,B.z2+.2,bw+.8,5,.4,plaster,true);bbox('Bunker wall',B.x1-.2,floorY+2.5,bcz,.4,5,bd,plaster,true);
bbox('Bunker wall',B.x2+.2,floorY+2.5,(B.z1+S.z1)/2,.4,5,S.z1-B.z1,plaster,true);bbox('Bunker wall',B.x2+.2,floorY+2.5,(S.z2+B.z2)/2,.4,5,B.z2-S.z2,plaster,true);bbox('Bunker door lintel',B.x2+.2,floorY+4.1,(S.z1+S.z2)/2,.4,1.8,S.z2-S.z1,plaster);
bbox('Bedroom partition',B.x1+7,floorY+2.3,B.z1+4,.3,4.6,8,plaster,true);bbox('Bedroom partition',B.x1+7,floorY+2.3,B.z2-1.2,.3,4.6,2.4,plaster,true);
bbox('Bunker bed',B.x1+2.2,floorY+.4,B.z1+2.2,2.6,.7,3.6,K.mat(0x3f6d8a),true);bbox('Bunker pillow',B.x1+2.2,floorY+.85,B.z1+.9,1.8,.25,.8,K.mat(0xffffff));bbox('Wardrobe',B.x1+.7,floorY+1.2,B.z2-2.5,1,2.4,2.4,wood,true);
bbox('Bunker sofa',bcx+3,floorY+.45,B.z1+1.2,5,.9,1.6,K.mat(0xb5524a),true);bbox('Sofa back',bcx+3,floorY+1.1,B.z1+.55,5,.7,.3,K.mat(0xb5524a));bbox('Coffee table',bcx+3,floorY+.35,B.z1+3.6,2.4,.5,1.2,wood,true);bbox('Rug',bcx+3,floorY+.07,B.z1+4,6,.04,4.5,K.mat(0x7a3b4a));
bbox('Kitchen counter',bcx+2,floorY+.55,B.z2-.8,7,1.1,1.2,K.mat(0x4aa9ba),true);bbox('Stove',bcx+4.6,floorY+1.2,B.z2-.8,1,.15,.9,dark);bbox('Bookshelf',B.x2-.6,floorY+1.3,B.z1+2,.7,2.6,3,wood,true);bbox('Periscope',B.x1+8.6,floorY+2.5,B.z2-1,.3,5,.3,K.mat(0x727e8c));
for(var i=0;i<3;i++)bbox('Bunker lamp',B.x1+3.5+i*6.5,y0-.62,bcz,1.2,.12,1.2,lamp);
var slope=Math.atan2(B.depth,S.x2-S.x1),ramp=bbox('Stairwell ramp',(S.x1+S.x2)/2,(y0+floorY)/2-.16,(S.z1+S.z2)/2,Math.hypot(B.depth,S.x2-S.x1),.3,S.z2-S.z1,K.mat(0x8f95a3));ramp.rotation.z=slope;
for(var i=0;i<10;i++)bbox('Stair tread',S.x1+.5+i,floorY+.5*i+.32,(S.z1+S.z2)/2,1,.14,S.z2-S.z1,wood);
bbox('Stairwell wall',(S.x1+S.x2)/2,floorY+2.5,S.z1-.2,S.x2-S.x1,5,.4,plaster);bbox('Stairwell wall',(S.x1+S.x2)/2,floorY+2.5,S.z2+.2,S.x2-S.x1,5,.4,plaster);
bbox('Stairwell rail',(S.x1+S.x2)/2,y0+.55,S.z1-.25,S.x2-S.x1,1.1,.2,dark,true);bbox('Stairwell rail',(S.x1+S.x2)/2,y0+.55,S.z2+.25,S.x2-S.x1,1.1,.2,dark,true);
[[S.z1-.3],[S.z2+.3]].forEach(function(q){bbox('Doorway post',S.x2+.2,y0+1.5,q[0],.5,3,.5,wood,true);});bbox('Doorway lintel',S.x2+.2,y0+3.1,(S.z1+S.z2)/2,.6,.4,S.z2-S.z1+1.2,wood);
[-1,1].forEach(function(s){var leaf=bbox('Cellar door',S.x2+1.2,y0+.9,(S.z1+S.z2)/2+s*3.4,2.2,1.8,.15,wood);leaf.rotation.x=s*.5;});
[S.z1+1.55,S.z2-1.55].forEach(function(z){bbox('Bollard',S.x2+2.4,y0+.5,z,.3,1,.3,dark,true);});
sign('Underground house · Walk down the stairs',S.x2+4,S.z2+3,6);
function inBunker(){return P.mode==='foot'&&P.x>B.x1-.5&&P.x<S.x2&&P.z>B.z1-.5&&P.z<B.z2+.5&&P.y<y0-1.2;}
function inHouse(){if(P.mode!=='foot')return null;for(var i=0;i<houses.length;i++){var h=houses[i];if(h.thing.alive&&Math.abs(P.x-h.x)<h.w/2&&Math.abs(P.z-h.z)<h.d/2&&P.y<y0+2)return h;}return null;}
// The battle car: buggy handling with twin cannons. F fires while driving.
function buildBoxCar(){var g=new T.Group();g.name='Battle car';g.rotation.order='YZX';var armor=K.mat(0x4a5a4a,{metalness:.4,roughness:.6}),steel=K.mat(0x727e8c,{metalness:.6,roughness:.35}),rubber=K.mat(0x22252b,{roughness:.95});
  K.box('Car hull',[3.6,.8,2],[0,.95,0],armor,g);K.box('Car cabin',[1.7,.7,1.7],[-.4,1.7,0],armor,g);K.box('Windscreen',[.1,.5,1.5],[.5,1.7,0],K.mat(0x86ccdf,{metalness:.5,roughness:.2}),g);K.box('Turret',[1.1,.45,1.3],[.9,1.55,0],steel,g);
  [-1,1].forEach(function(s){var b=new T.Mesh(new T.CylinderGeometry(.14,.16,2.4,10),steel);b.rotation.z=Math.PI/2;b.position.set(2.2,1.6,s*.4);g.add(b);K.box('Muzzle',[.3,.36,.36],[3.35,1.6,s*.4],K.mat(0x1d2a3a),g);});K.box('Bumper',[.3,.5,2.2],[1.95,.8,0],steel,g);
  var wheels=[[1.25,1.05],[1.25,-1.05],[-1.25,1.05],[-1.25,-1.05]].map(function(p){var carrier=new T.Group();carrier.position.set(p[0],.6,p[1]);g.add(carrier);var steer=new T.Group();carrier.add(steer);var spin=new T.Group();steer.add(spin);var tyre=new T.Mesh(new T.CylinderGeometry(.6,.6,.5,14),rubber);tyre.rotation.x=Math.PI/2;tyre.castShadow=true;spin.add(tyre);carrier.userData.spin=spin;carrier.userData.steer=steer;carrier.userData.restHeight=.6;return carrier;});
  var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.scale.setScalar(.7);pilot.group.position.set(-.4,1.1,0);pilot.group.visible=false;g.add(pilot.group);return {group:g,wheels:wheels,pilot:pilot.group,parts:{},companionSeat:new T.Vector3(-1.3,1.45,0),cockpitFP:true};}
// The Blender-built car is used when its asset is present; the box model above is only a fallback.
function buildCar(){var model=window.createDogDashBattleCar&&window.createDogDashBattleCar(T,c.env);if(!model)return buildBoxCar();model.group.name='Battle car';model.group.rotation.order='YZX';var seat=new T.Group();seat.visible=false;model.group.add(seat);model.pilot=seat;return model;}
// The battle car lives in a proper parking lot north of the main road: asphalt, six painted bays, kerb, lamps and a sign.
var LOT={x:VL.x+44,z:VL.z+30,w:46,d:26};(function(){var asphalt=K.mat(0x33363a,{roughness:.95}),paint=K.mat(0xf2efe6),kerb=K.mat(0xb9b4a8);
  bbox('Parking lot',LOT.x,y0+.05,LOT.z,LOT.w,.1,LOT.d,asphalt);bbox('Lot entrance',LOT.x,y0+.05,LOT.z-LOT.d/2-5,16,.1,10,asphalt);
  [[-1,0],[1,0]].forEach(function(s){bbox('Lot kerb',LOT.x+s[0]*(LOT.w/2+.3),y0+.2,LOT.z,.6,.3,LOT.d+.6,kerb);});bbox('Lot kerb',LOT.x,y0+.2,LOT.z+LOT.d/2+.3,LOT.w+.6,.3,.6,kerb);
  [[-1,-9],[1,-9]].forEach(function(s){bbox('Lot kerb',LOT.x+s[0]*(LOT.w/2-7.5),y0+.2,LOT.z-LOT.d/2-.3,15,.3,.6,kerb);});
  for(var i=0;i<=6;i++)bbox('Bay line',LOT.x-LOT.w/2+2+i*7,y0+.11,LOT.z+LOT.d/4,.2,.02,LOT.d/2-2,paint);bbox('Bay line',LOT.x,y0+.11,LOT.z+1,LOT.w-4,.02,.2,paint);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){var lx=LOT.x+s[0]*(LOT.w/2-2),lz=LOT.z+s[1]*(LOT.d/2-2);bbox('Lot lamp post',lx,y0+2.5,lz,.25,5,.25,kerb,true);bbox('Lot lamp',lx,y0+5.1,lz,1.2,.3,.6,K.mat(0xfff2c0,{emissive:0xfff2c0,emissiveIntensity:1.2}));});
  sign('BATTLE CAR PARK · the car waits in bay 1 · F fires the cannons',LOT.x-LOT.w/2-3,LOT.z-LOT.d/2-2,6);})();
var car=buildCar(),carHome={x:LOT.x-LOT.w/2+5.5,z:LOT.z+LOT.d/4+1};car.group.position.set(carHome.x,y0,carHome.z);c.scene.add(car.group);c.V.battlecar={kind:'buggy',obj:car,theta:-Math.PI/2,v:0,name:'Battle car',enterR:4.5,springY:y0,springV:0};car.group.rotation.set(0,Math.PI,0);

var shellMat=new T.MeshBasicMaterial({color:0xfff1c8}),fire=new T.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.9});
for(var i=0;i<6;i++){var sm=new T.Mesh(new T.SphereGeometry(.22,8,6),shellMat);sm.visible=false;c.scene.add(sm);shells.push({mesh:sm,vel:new T.Vector3(),life:0,live:false});var bm=new T.Mesh(new T.SphereGeometry(1,14,10),fire.clone());bm.visible=false;c.scene.add(bm);blasts.push({mesh:bm,t:0,live:false});}
function driving(){return P.vehicle===c.V.battlecar;}
function shoot(){if(!driving()||cool>0)return false;cool=.32;var v=c.V.battlecar,g=car.group.position,f=c.fwd(v.theta),r=c.fwd(v.theta-Math.PI/2);[-1,1].forEach(function(s){var sh=shells.find(function(q){return !q.live;});if(!sh)return;sh.live=true;sh.mesh.visible=true;var mz=car.muzzle||{x:3.4,y:1.6,z:.4};sh.mesh.position.set(g.x+f.x*mz.x+r.x*s*mz.z,g.y+mz.y,g.z+f.z*mz.x+r.z*s*mz.z);sh.vel.set(f.x*(52+Math.max(0,v.v)),4.5,f.z*(52+Math.max(0,v.v)));sh.life=3.2;});v.v-=1.2;car.recoil=1;return true;}
function addCrater(x,z,quiet){var slot=craters.length%80;if(craters.length<80)scorch.add(mat4(x,c.terrainH(x,z)+.06,z,9,.05,9),0x1c1714);else scorch.move(slot,mat4(x,c.terrainH(x,z)+.06,z,9,.05,9));craters.push([Math.round(x),Math.round(z)]);if(craters.length>160)craters=craters.slice(-80);scorch.flush();}
function onIsle(x,z){return Math.hypot((x-M.x)/M.rx,(z-M.z)/M.rz)<1.1;}
function explode(p){var b=blasts.find(function(q){return !q.live;})||blasts[0];b.live=true;b.t=0;b.mesh.visible=true;b.mesh.position.copy(p);var count=c.demolish?c.demolish(p,6):0;
  things.forEach(function(t){if(t.alive&&Math.hypot(t.x-p.x,t.z-p.z)<9+t.r*.5&&Math.abs(t.y-p.y)<14){kill(t);count++;}});
  if(onIsle(p.x,p.z)&&c.terrainH(p.x,p.z)>.3&&!(p.x>B.x1-2&&p.x<S.x2+3&&p.z>B.z1-2&&p.z<B.z2+2))addCrater(p.x,p.z);if(count){c.chime();c.message(count===1?'Direct hit!':'Boom! '+count+' things flattened.',1400);}}
// Jetski: quick, nimble and wave-riding. The same model carries the four islander racers.
function buildBoxJet(color){var g=new T.Group();g.rotation.order='YXZ';K.box('Jetski hull',[2.8,.5,1],[0,.25,0],K.mat(color,{roughness:.4}),g);K.box('Jetski nose',[1,.35,.8],[1.5,.4,0],K.mat(color,{roughness:.4}),g);K.box('Jetski seat',[1.2,.3,.6],[-.4,.65,0],K.mat(0x1d2a3a),g);K.box('Jetski bars',[.1,.5,.9],[.5,.85,0],K.mat(0x727e8c),g);K.box('Jetski stripe',[2.8,.12,1.04],[0,.18,0],K.mat(0xffffff),g);return g;}
function buildJet(color){var model=window.createDogDashJetski&&window.createDogDashJetski(T,c.env,color);if(!model)return {group:buildBoxJet(color===undefined?0xffa64a:color)};model.group.rotation.order='YXZ';return model;}
function seatRider(group,suit){var rider=c.buildRanger({rifle:false,suit:suit});K.unlit(rider.group);rider.group.position.set(-.5,-.02,0);rider.group.scale.setScalar(.8);rider.group.rotation.z=-.22;rider.limbs.legs.forEach(function(l){l.rotation.z=.62;l.position.z*=2.2;});rider.limbs.arms.forEach(function(l){l.rotation.z=1.5;l.scale.y=1.15;l.position.z*=1.4;});group.add(rider.group);return rider.group;}
var jetModel=buildJet(),jet=jetModel.group,jetLift=jetModel.blenderModel?.04:.2,PR=M.pier,pierY=1.6,jetHome={x:PR.x2-6,z:PR.z+5};jet.position.set(jetHome.x,jetLift,jetHome.z);c.scene.add(jet);
var jetPilot={group:seatRider(jet,0x3ea8c8)};jetPilot.group.visible=false;
function driveJet(v,dt){var k=c.input(),ax=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),ay=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);
  if(ay>0)v.v=Math.min(27,v.v+13*dt);else if(ay<0)v.v=Math.max(-4,v.v-11*dt);else v.v*=Math.exp(-.9*dt);if(k.ShiftLeft||k.ShiftRight)v.v*=Math.exp(-3*dt);
  v.lean=(v.lean||0)+(ax-(v.lean||0))*Math.min(1,dt*6);v.theta-=v.lean*1.7*Math.max(-1,Math.min(1,v.v/9))*dt;var f=c.fwd(v.theta),nx=jet.position.x+f.x*v.v*dt,nz=jet.position.z+f.z*v.v*dt;
  if(Math.hypot(nx,nz)<2650&&c.terrainH(nx,nz)<-.6&&!(Math.abs(nz-PR.z)<3.6&&nx>PR.x1&&nx<PR.x2+1)){jet.position.x=nx;jet.position.z=nz;}else{v.v*=Math.exp(-6*dt);if(Math.abs(v.v)>1&&c.clock()>(v.hint||0)){c.message('Too shallow for the jetski — turn back to open water.',2000);v.hint=c.clock()+3;}}
  if(jetModel.handlebars)jetModel.handlebars.rotation.y+=(-ax*.5-jetModel.handlebars.rotation.y)*Math.min(1,dt*10);jet.position.y=c.waveH(jet.position.x,jet.position.z,c.clock())*.8+jetLift+Math.min(.25,Math.abs(v.v)*.008);jet.rotation.set(-v.lean*.35*Math.min(1,Math.abs(v.v)/12),v.theta,Math.min(.14,Math.max(0,v.v)*.005));return Math.abs(v.v);}
function moorJet(){jet.position.set(jetHome.x,jetLift,jetHome.z);jet.rotation.set(0,0,0);c.V.jetski.theta=0;c.V.jetski.v=0;}
c.V.jetski={kind:'jetski',obj:{group:jet,pilot:jetPilot.group,cockpitEye:jetModel.cockpitEye||new T.Vector3(.2,1.75,0),companionSeat:jetModel.companionSeat||new T.Vector3(-1.05,.75,0),companionScale:jetModel.companionScale||.45,camDist:11,camLift:1.4,drive:driveJet,moor:moorJet,exitSpot:function(){var p=jet.position;if(Math.abs(p.z-PR.z)<9&&p.x>PR.x1+20&&p.x<PR.x2+4)return {x:Math.min(PR.x2-1,Math.max(PR.x1+30,p.x)),y:pierY,z:PR.z};var r=c.fwd(c.V.jetski.theta-Math.PI/2);return {x:p.x+r.x*2,y:p.y-.9,z:p.z+r.z*2};}},theta:0,v:0,name:'Jetski',enterR:5};
// Pier with a ramp from the village shore; the race marshal stands at its end.
var shoreY=c.terrainH(PR.x1,PR.z);function pierAt(x){return x<PR.x1+28?shoreY+(pierY-shoreY)*Math.max(0,(x-PR.x1)/28):pierY;}
c.platforms.push({x1:PR.x1,x2:PR.x2,z1:PR.z-3,z2:PR.z+3,yAt:pierAt});
var planks=[];for(var x=PR.x1;x<PR.x2;x+=2)planks.push({x:x+1,y:pierAt(x+1)-.12,z:PR.z,sx:1.95,sy:.24,sz:6});K.instanced('Mammoth pier planks',new T.BoxGeometry(1,1,1),K.mat(0x8d6c4c),planks);
var piles=[];for(var x=PR.x1+30;x<PR.x2;x+=12)[-1,1].forEach(function(s){piles.push({x:x,y:-2,z:PR.z+s*2.8,sx:.5,sy:8,sz:.5});});K.instanced('Mammoth pier piles',new T.BoxGeometry(1,1,1),K.mat(0x6b4c3b),piles);
sign('Jetski pier · Race marshal at the end',PR.x1-6,PR.z+6,6);
var marshal=c.buildRanger({rifle:false,suit:0xf7c21b});K.unlit(marshal.group);marshal.group.position.set(PR.x2-3,pierY,PR.z-1.6);marshal.group.rotation.y=Math.PI;c.scene.add(marshal.group);
var CR=M.course,gates=[];for(var i=0;i<8;i++){var a=i/8*Math.PI*2;gates.push({x:CR.x-Math.cos(a)*CR.a,z:CR.z+Math.sin(a)*CR.b});}
var buoyMat=K.mat(0xff6a2a,{emissive:0x5a1a00,emissiveIntensity:.6}),nextMat=K.mat(0x7bffd2,{emissive:0x1a7a5a,emissiveIntensity:1});
gates.forEach(function(g,i){var a=Math.atan2(g.z-CR.z,g.x-CR.x);g.buoys=[-1,1].map(function(s){var b=new T.Mesh(new T.CylinderGeometry(.7,.9,2.4,10),buoyMat);b.position.set(g.x+Math.cos(a)*s*11,.9,g.z+Math.sin(a)*s*11);c.scene.add(b);return b;});});
var racerNames=['Marlo','Tide','Skipper Jo','Reef'],racerColors=[0xd9262c,0x1f6fd0,0x2fb04a,0xdad0f0];
racerNames.forEach(function(n,i){var g=buildJet(racerColors[i]).group;seatRider(g,racerColors[i]);c.scene.add(g);racers.push({group:g,name:n,theta:0,v:0,gate:0,lap:0,done:0,speed:20+i*.9,slot:i});});
function parkRacers(){racers.forEach(function(r,i){r.group.position.set(PR.x2+6+i*4,jetLift,PR.z-10-i*3);r.group.rotation.set(0,0,0);r.theta=0;r.v=0;r.gate=0;r.lap=0;r.done=0;});}
parkRacers();
function startRace(){race.state='countdown';race.timer=8;race.gate=0;race.lap=0;race.finished=0;race.place=0;racers.forEach(function(r,i){r.group.position.set(gates[0].x-8-i*1.5,.2,gates[0].z-18-i*5);r.theta=-Math.PI/2;r.v=0;r.gate=0;r.lap=0;r.done=0;r.group.rotation.set(0,r.theta,0);});c.chime();c.message('Race in 8 seconds! Board your jetski (E beside it) and line up at the green buoys. Two laps, eight gates each.',6500);}
function endRace(text){race.state='idle';c.message(text,6500);gates.forEach(function(g){g.buoys.forEach(function(b){b.material=buoyMat;});});}
function updateRace(dt){gates.forEach(function(g,i){g.buoys.forEach(function(b,k){b.position.y=.9+c.waveH(b.position.x,b.position.z,c.clock())*.6;b.material=race.state!=='idle'&&i===race.gate?nextMat:buoyMat;});});
  if(race.state==='idle')return;if(race.state==='countdown'){race.timer-=dt;if(race.timer<=0){race.state='racing';race.t=0;c.message('GO! Through the green buoys.',2000);}return;}
  race.t+=dt;racers.forEach(function(r,i){if(r.done)return;var g=gates[r.gate],p=r.group.position,want=Math.atan2(-(g.z-p.z),g.x-p.x),err=want-r.theta;while(err>Math.PI)err-=2*Math.PI;while(err<-Math.PI)err+=2*Math.PI;r.theta+=Math.max(-1.5*dt,Math.min(1.5*dt,err));r.v=Math.min(r.speed+Math.sin(c.clock()*.7+i)*1.5,r.v+10*dt);var f=c.fwd(r.theta);p.x+=f.x*r.v*dt;p.z+=f.z*r.v*dt;p.y=c.waveH(p.x,p.z,c.clock())*.8+jetLift+.05;r.group.rotation.set(-Math.max(-1,Math.min(1,err*2))*.3,r.theta,.08);
    if(Math.hypot(g.x-p.x,g.z-p.z)<16){r.gate++;if(r.gate===8){r.gate=0;r.lap++;if(r.lap===2){r.done=++race.finished;}}}});
  if(P.vehicle===c.V.jetski){var g=gates[race.gate];if(Math.hypot(g.x-jet.position.x,g.z-jet.position.z)<24){race.gate++;c.chime();if(race.gate===8){race.gate=0;race.lap++;if(race.lap===2){race.place=++race.finished;if(race.place===1)race.wins++;if(!race.best||race.place<race.best)race.best=race.place;c.heal(race.place===1?5:2);endRace(race.place===1?'You won the Mammoth Isle jetski race! The islanders cheer.':'You finished '+['','1st','2nd','3rd','4th','5th'][race.place]+' of 5. E at the marshal for a rematch.');return;}else c.message('Final lap!',1800);}}}
  if(race.t>240)endRace('The race is called off — the marshal waves everyone in. E for another try.');}
// Islanders stroll the square and never get hurt by the cannons.
[[sqx-6,sqz+6,0x3ea8c8],[sqx+8,sqz-4,0xd9262c],[VL.x-40,VL.z+2,0x2fb04a],[VL.x+20,VL.z-3,0xf7c21b],[VL.x-100,VL.z+4,0xdad0f0]].forEach(function(p,i){var n=c.buildRanger({rifle:false,suit:p[2]});K.unlit(n.group);n.group.scale.setScalar(.9);n.group.position.set(p[0],y0,p[1]);c.scene.add(n.group);villagers.push({group:n.group,home:{x:p[0],z:p[1]},phase:i*1.7});});
var mayor=c.buildRanger({rifle:false,suit:0x6b4c3b});K.unlit(mayor.group);mayor.group.position.set(hall.x+4,y0,hall.z-3);mayor.group.rotation.y=-Math.PI/2;c.scene.add(mayor.group);
sign('Mammoth Village',VL.x+135,VL.z+12,5);
function standing(){return houses.filter(function(h){return h.thing.alive;}).length;}
function rebuild(){things.forEach(revive);craters=[];for(var i=0;i<80;i++)if(i<scorch.mesh.count)scorch.show(i,false);scorch.mesh.count=0;scorch=inst('Mammoth craters',new T.CylinderGeometry(.5,.5,1,18),80,new T.MeshStandardMaterial({color:0xffffff,roughness:1}));scorch.mesh.castShadow=false;c.chime();c.message('The islanders rebuild everything in a blink. Mammoth Isle is whole again.',5000);}
function nearby(){return onIsle(P.x,P.z)||Math.hypot(P.x-CR.x,P.z-CR.z)<260;}
function action(){if(P.mode!=='foot'||!nearby())return null;
  if(near(hall.x-6,hall.z-4,3.2))return {text:'E · Pull the rebuild lever ('+things.filter(function(t){return !t.alive;}).length+' things destroyed)',run:rebuild};
  if(near(hall.x+4,hall.z-3,3))return {text:'E · Talk to the mayor',run:function(){c.message('Mayor: Welcome to Mammoth Isle! Borrow the battle car if you must — the lever in my hall puts everything back. The underground house is west along the road, and the jetski race starts at the pier.',9000);}};
  if(near(PR.x2-3,PR.z-1.6,3.5))return {text:race.state==='idle'?'E · Start the jetski race'+(race.best?' (best: '+['','1st','2nd','3rd','4th','5th'][race.best]+')':''):'E · Race under way',run:function(){if(race.state==='idle')startRace();}};
  for(var i=0;i<villagers.length;i++)if(near(villagers[i].group.position.x,villagers[i].group.position.z,2.6))return {text:'E · Chat with an islander',run:function(){c.message(['Islander: The battle car is parked on the main street. Mind the market!','Islander: Every door in the village is open. Come in and look around.','Islander: The underground house has a doorway right in the grass, west of town.','Islander: Reef has never lost a jetski race. Yet.','Islander: If the village looks flattened, pull the lever in the town hall.'][Math.floor(c.clock())%5],6000);}};
  return null;}
function update(dt){cool=Math.max(0,cool-dt);if(car.cannons){car.recoil=Math.max(0,(car.recoil||0)-dt*4.5);car.cannons.position.x=car.cannonRest-car.recoil*.24;}if(driving()){document.getElementById('mode').textContent='Battle car';document.getElementById('t-fire').hidden=false;}
  var at=inHouse(),fp=c.firstPerson();houses.forEach(function(h){var hide=h===at&&!fp;if(hide!==h.hidden&&h.thing.alive){h.hidden=hide;h.roof.forEach(function(p){p.set.show(p.i,!hide);});}});
  shells.forEach(function(s){if(!s.live)return;s.vel.y-=14*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position,hit=p.y<=c.terrainH(p.x,p.z)+.2||s.life<=0;if(!hit)for(var i=0;i<things.length;i++){var t=things[i];if(t.alive&&Math.abs(t.x-p.x)<t.r&&Math.abs(t.z-p.z)<t.r&&p.y<t.y+t.r*1.6+2&&p.y>t.y-1){hit=true;break;}}if(hit){s.live=false;s.mesh.visible=false;explode(p);}});
  blasts.forEach(function(b){if(!b.live)return;b.t+=dt;var k=b.t/.55;b.mesh.scale.setScalar(1+k*9);b.mesh.material.opacity=Math.max(0,.9*(1-k));if(k>=1){b.live=false;b.mesh.visible=false;}});
  if(P.vehicle!==c.V.jetski){jet.position.y=c.waveH(jet.position.x,jet.position.z,c.clock())*.8+jetLift;if(c.V.jetski.v)c.V.jetski.v=0;}
  if(nearby()&&things.filter(function(t){return !t.alive;}).length){objMarker.position.set(hall.x-6,y0+4+Math.sin(c.clock()*2)*.4,hall.z-4);objMarker.visible=true;}else objMarker.visible=false;
  if(!nearby()&&race.state==='idle')return;updateRace(dt);
  villagers.forEach(function(n,i){var t=c.clock()*.25+n.phase,p=n.group.position,tx=n.home.x+Math.sin(t)*5,tz=n.home.z+Math.cos(t*.8)*4;n.group.rotation.y=Math.atan2(-(tz-p.z),tx-p.x);p.x+=(tx-p.x)*Math.min(1,dt*.6);p.z+=(tz-p.z)*Math.min(1,dt*.6);});}
function hud(){if(!nearby())return false;var a=action(),at=inHouse(),el=document.getElementById('interaction'),lost=things.filter(function(t){return !t.alive;}).length;
  document.getElementById('journey-title').textContent=inBunker()?'The underground house':at?at.name:race.state!=='idle'?'Mammoth Isle jetski race':'Mammoth Isle';
  document.getElementById('bearing-label').textContent=race.state==='countdown'?'Race starts in '+Math.ceil(race.timer)+' s · Board the jetski':race.state==='racing'?'Lap '+(race.lap+1)+'/2 · Gate '+(race.gate+1)+'/8 · '+race.finished+' finished':inBunker()?'A snug home below the meadow · Stairs lead back up':driving()?'F fires the cannons · Damage is saved':at?'Make yourself at home':'Village, battle car, underground house and jetski pier';
  document.getElementById('friend-mood').textContent=standing()+'/17 buildings standing · '+lost+' things destroyed'+(race.best?' · Best race: '+['','1st','2nd','3rd','4th','5th'][race.best]:'');document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;
  el.textContent=a?a.text:driving()?'F · Fire the cannons · E gets out':P.vehicle===c.V.jetski?(race.state==='racing'?'Aim for the green buoys':'W accelerates · A/D steer · E steps off'):P.mode!=='foot'?'E · Get out to explore':c.freePrompt();el.hidden=!el.textContent;return true;}
function save(){return {destroyed:things.filter(function(t){return !t.alive;}).map(function(t){return t.id;}),craters:craters.slice(-80),best:race.best,wins:race.wins};}
function restore(s){if(!s)return;if(Array.isArray(s.destroyed))s.destroyed.forEach(function(id){if(things[id])kill(things[id],true);});if(Array.isArray(s.craters))s.craters.slice(-80).forEach(function(q){if(Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1]))addCrater(q[0],q[1],true);});race.best=Math.max(0,Math.min(5,Number(s.best)||0));race.wins=Math.max(0,Number(s.wins)||0);}
return {bomb:function(p,r){var n=0;things.forEach(function(t){if(t.alive&&Math.hypot(t.x-p.x,t.z-p.z)<r+t.r*.4&&Math.abs(t.y-p.y)<20){kill(t);n++;}});if(onIsle(p.x,p.z)&&c.terrainH(p.x,p.z)>.3&&!(p.x>B.x1-2&&p.x<S.x2+3&&p.z>B.z1-2&&p.z<B.z2+2))addCrater(p.x,p.z);if(n)c.message('Boom! '+n+' things flattened.',1400);},update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:save,restore:restore,nearby:nearby,inside:function(){return inBunker()||!!inHouse();},inBunker:inBunker,inHouse:inHouse,driving:driving,shoot:shoot,explode:explode,rebuild:rebuild,things:things,houses:houses,hall:hall,standing:standing,race:race,racers:racers,gates:gates,startRace:startRace,jet:jet,car:car,
  driveH:function(x,z){return (x>B.x1&&x<B.x2&&z>B.z1&&z<B.z2)||(x>=S.x1&&x<S.x2&&z>S.z1&&z<S.z2)?y0:null;},checkpoint:function(){return {x:VL.x+120,z:VL.z+8};},floorY:floorY};
};

/* Pebble Heights, the mega-city — two dictated requests folded into one build: "a ginormous city with 100 houses, lots of pizza
   shops, people driving cars, car shops, jobs you get paid for, banks and skyscrapers you can go in, playgrounds, a big park, a
   bridge, a river with boats — rob the bank and the police come after you and shoot" · "a new city on Mammoth Island, bigger,
   100 houses you can go in, 20 skyscrapers you can go in, banks, police, a getaway car, a river with a bridge, people, cars,
   motorcycles — and expand Mammoth Island to be bigger".
   Stage 1: Mammoth Isle grows a south lobe — a 900×650 plateau joined to the old south coast — with a river running north–south
   through it to the sea and a road bridge over the river. The old island's heights are untouched.
   Stage 2: the street grid; a hundred houses you can walk into (two rooms each, a door onto the street); downtown east of the
   river with twenty skyscrapers you can enter — a lobby, a glass lift on the south face (E up a floor, R down), a different
   kind of room on every floor. */
window.MEGA_CITY={x:-1600,z:1325,y:8,w:900,d:650,shore:70,river:{x:-1480,w:44,bed:-3.5},river2:{x:-1675,w:24,bed:-3.5,bank:4},bridge:{z:1325,w:14},kiosk:{x:-1600,z:1010},
  avenues:[-2020,-1920,-1820,-1720,-1620],streets:[1050,1170,1325,1480,1600],roadW:12,riverRoads:[-1542,-1418],
  towers:{cols:[-1385,-1325,-1265,-1205],rows:[1055,1175,1295,1355,1475],w:28,fh:4}};
// The lobe's height, or null outside it. Called from the Mammoth hook: land = max(old island, lobe), then the river is cut.
window.megaCityShape=function(x,z,h){var C=window.MEGA_CITY;if(!C)return h;var ex=Math.abs(x-C.x)-C.w/2,ez=Math.abs(z-C.z)-C.d/2,e=Math.max(ex,ez);if(e>C.shore+20)return h;
  function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  var k=1-smooth(0,C.shore,e),lobe=-12+(C.y+12)*k;h=Math.max(h,lobe);
  // the river: a trench through the whole lobe (and its shores) with sloping banks, water at 0 above a bed below it
  var R=C.river,dr=Math.abs(x-R.x)-R.w/2;if(dr<16&&z>C.z-C.d/2-C.shore-40){var rk=1-smooth(0,16,dr);h=Math.min(h,h*(1-rk)+R.bed*rk);}
  // the second river (a request): narrower, steep banks, through the blocks between the −1720 and −1620 avenues, coast to coast
  var R2=C.river2;if(R2){var dr2=Math.abs(x-R2.x)-R2.w/2;if(dr2<R2.bank){var rk2=1-smooth(0,R2.bank,dr2);h=Math.min(h,h*(1-rk2)+R2.bed*rk2);}}
  return h;};
window.megaCityInside=function(x,z){var C=window.MEGA_CITY;return !!C&&x<-1095&&Math.abs(x-C.x)<C.w/2+C.shore+20&&Math.abs(z-C.z)<C.d/2+C.shore+20;};   // x < −1095 keeps Verdant Isle's west beach its own
window.createMegaCity=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.MEGA_CITY,X=C.x,Z=C.z,Y=C.y,W=C.w,D=C.d,R=C.river,RW=C.roadW;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
function solid(x1,x2,y1,y2,z1,z2){c.colliders.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),y1:y1,y2:y2,z1:Math.min(z1,z2),z2:Math.max(z1,z2)});}
function flat(x1,x2,z1,z2,y){c.platforms.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),yAt:function(){return y;}});}
// instanced meshes get a bounding sphere that covers every instance, so they cull normally instead of being drawn (and shadow-cast) everywhere
function boundItems(im,items){var cx=0,cz=0,cy=0;items.forEach(function(it){cx+=it.x;cy+=it.y;cz+=it.z;});cx/=items.length;cy/=items.length;cz/=items.length;var r=0;items.forEach(function(it){var ext=Math.hypot(it.sx||1,it.sy||1,it.sz||1);r=Math.max(r,Math.hypot(it.x-cx,it.y-cy,it.z-cz)+ext);});im.geometry.boundingSphere=new T.Sphere(new T.Vector3(cx,cy,cz),r+2);im.frustumCulled=true;}
function inst(name,geo,m,items,parent){if(!items.length)return null;var im=K.instanced(name,geo,m,items,parent);boundItems(im,items);return im;}
var asphalt=mat(0x3a3b3f,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),kerb=mat(0xb9b2a4),steel=mat(0x4a4f57,{metalness:.5,roughness:.5}),concrete=mat(0x8c8a84),paint=mat(0xe8e2c8,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),wood=mat(0x7a5a3a),dark=mat(0x23262b),
    glass=new T.MeshStandardMaterial({color:lin(0x9fd3ff),transparent:true,opacity:.4,roughness:.1,metalness:.3}),frameMat=mat(0x2b2d31,{metalness:.6,roughness:.45}),
    wallWhite=new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),roofMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.8}),towerMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:.1});
// ── the ground sheet for the new land: samples the terrain, sinks to −14 where the old island's own sheet already covers ──
(function(){var M=window.MAMMOTH_ISLE,sw=W+2*C.shore+120,sd=D+2*C.shore+120,geo=new T.PlaneGeometry(sw,sd,Math.round(sw/6),Math.round(sd/6));geo.rotateX(-Math.PI/2);geo.translate(X,0,Z);
  var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),col=new T.Color(),sand=lin(0xcdbd93),grass=lin(0x6f9a52),dk=lin(0x55803f),mud=lin(0x6a6050);
  var VD=window.VERDANT;for(var i=0;i<pos.count;i++){var vx=pos.getX(i),vz=pos.getZ(i),r=Math.hypot((vx-M.x)/M.rx,(vz-M.z)/M.rz),rv=VD?Math.hypot((vx-VD.x)/VD.rx,(vz-VD.z)/VD.rz):9,h=(r<1.0||rv<1.1)?-14:c.terrainH(vx,vz);pos.setY(i,h);   /* one sheet per spot: Mammoth's own sheet covers r<1.0, Verdant's covers its ellipse to 1.08 */
    var t=h<.6?sand:h<4?sand.clone().lerp(grass,(h-.6)/3.4):((vx*7+vz*3)%11<5?grass:dk);if(Math.abs(vx-R.x)<R.w/2+16&&h<1)t=mud;col.copy(t);colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
  geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.computeVertexNormals();var sheet=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));sheet.receiveShadow=true;sheet.name='Pebble Heights ground';c.scene.add(sheet);})();
// ── the road bridge over the river: a flat deck at street level, kerbs, railings, lamp posts; drivable and walkable ──
var B=C.bridge,bx1=R.x-R.w/2-18,bx2=R.x+R.w/2+18,bz1=B.z-B.w/2,bz2=B.z+B.w/2,deckY=Y+.35;
K.box('River bridge deck',[bx2-bx1,.5,B.w],[R.x,deckY-.25,B.z],concrete);
[-1,1].forEach(function(s){K.box('Bridge kerb',[bx2-bx1,.25,.5],[R.x,deckY+.12,B.z+s*(B.w/2-.25)],kerb);K.box('Bridge rail',[bx2-bx1,1.0,.12],[R.x,deckY+.9,B.z+s*(B.w/2+.1)],steel);solid(bx1,bx2,deckY,deckY+1.3,B.z+s*(B.w/2+.1)-.1,B.z+s*(B.w/2+.1)+.1);
  for(var k=0;k<3;k++){var lx=bx1+(k+.5)*(bx2-bx1)/3;K.box('Bridge lamp',[.2,4,.2],[lx,deckY+2,B.z+s*(B.w/2+.1)],steel);K.box('Bridge lamp head',[.8,.3,.5],[lx,deckY+4,B.z+s*(B.w/2-.4)],paint);}});
[-1,1].forEach(function(s){var pier=new T.Mesh(new T.CylinderGeometry(1.6,2.0,deckY-R.bed+1,12),concrete);pier.position.set(R.x+s*R.w/4,(deckY+R.bed-1)/2,B.z);c.scene.add(pier);});
c.platforms.push({x1:bx1,x2:bx2,z1:bz1,z2:bz2,yAt:function(){return deckY;}});
var R2B=[];function bridgeH(x,z){if(x>=bx1&&x<=bx2&&z>=bz1&&z<=bz2)return deckY;for(var i=0;i<R2B.length;i++){var q=R2B[i];if(x>=q.x1&&x<=q.x2&&z>=q.z1&&z<=q.z2)return Y+.06;}return null;}
[[bx1-8,bx1],[bx2,bx2+8]].forEach(function(r){var a=r[0],b=r[1];K.box('Bridge approach',[8,.3,B.w],[(a+b)/2,Y+.2,B.z],concrete).rotation.z=(a<R.x?1:-1)*Math.atan2(.35,8);
  c.platforms.push({x1:a-.5,x2:b+.5,z1:bz1,z2:bz2,yAt:function(x){var u=a<R.x?(x-a)/8:(b-x)/8;return Y+.02+.33*Math.max(0,Math.min(1,u));}});});
// ── the second river's street bridges: a flat deck at street level (no hump, so traffic drives straight on), railed both sides ──
(function(){var R2=C.river2,half=R2.w/2+R2.bank+3,railM=mat(0x3a3f46,{metalness:.5,roughness:.5});C.streets.forEach(function(sz){var w=(sz===B.z?B.w:RW),x1=R2.x-half,x2=R2.x+half,z1=sz-w/2,z2=sz+w/2;K.box('River bridge',[x2-x1,.5,w],[R2.x,Y-.2,sz],concrete);c.platforms.push({x1:x1,x2:x2,z1:z1,z2:z2,yAt:function(){return Y+.06;}});R2B.push({x1:x1,x2:x2,z1:z1,z2:z2});
  [-1,1].forEach(function(s){K.box('River bridge rail',[x2-x1-2,1,.15],[R2.x,Y+.55,sz+s*(w/2+.1)],railM);solid(x1+1,x2-1,Y,Y+1.2,sz+s*(w/2+.1)-.1,sz+s*(w/2+.1)+.1);});K.box('River bridge pier',[2,Y+4,w-2],[R2.x,(Y-4)/2,sz],concrete);});})();
// ── the street grid: avenues north–south, streets east–west, the two river roads; asphalt with a centre line, no kerbs to trip on ──
var roads=[];
function road(x1,x2,z1,z2,name){var w=x2-x1,d=z2-z1;K.box(name||'Street',[w,.06,d],[(x1+x2)/2,Y+.03,(z1+z2)/2],asphalt);if(w>d)K.box('Centre line',[w,.07,.25],[(x1+x2)/2,Y+.04,(z1+z2)/2],paint);else K.box('Centre line',[.25,.07,d],[(x1+x2)/2,Y+.04,(z1+z2)/2],paint);roads.push({x1:x1,x2:x2,z1:z1,z2:z2});}
C.avenues.forEach(function(ax){road(ax-RW/2,ax+RW/2,Z-D/2+20,Z+D/2-20,'Avenue');});
C.streets.forEach(function(sz){var w=sz===B.z?B.w:RW;road(X-W/2+20,R.x-R.w/2-18-8,sz-w/2,sz+w/2,sz===B.z?'Main street':'Street');road(R.x+R.w/2+18+8,X+W/2-20,sz-w/2,sz+w/2,sz===B.z?'Main street':'Street');});
C.riverRoads.forEach(function(rx){road(rx-7,rx+7,Z-D/2+20,Z+D/2-20,'River road');});
// downtown cross streets between the tower rows, and the three north–south lanes between the tower columns (the police drive these too)
[1115,1235,1415,1535].forEach(function(sz){road(C.riverRoads[1]+7,X+W/2-20,sz-5,sz+5,'Downtown street');});
[-1355,-1295,-1235].forEach(function(lx){road(lx-5,lx+5,Z-D/2+20,Z+D/2-20,'Downtown lane');});
// ── a hundred houses: two rooms each, a door onto the street, a window either side, a pitched roof; walls and roofs are instanced ──
var houses=[],PALETTE=[0xe8dcc0,0xd9b48a,0xc9d6c2,0xe3c7c7,0xcfd8e8,0xf0e6b0,0xd6c2a8,0xbfd2cf],ROOFS=[0x8a3a2a,0x4a4a5a,0x6a4a3a,0x3a5a4a,0x7a3a4a];
var wallItems=[],roofItems=[],doorItems=[],windowItems=[],floorItems=[],bedItems=[],tableItems=[];
function house(x,z,facing,i){ // facing: -1 = door on the north side (z−), +1 = door on the south side (z+)
  var w=12,d=10,h=3.4,t=.3,col=PALETTE[i%PALETTE.length],roofCol=ROOFS[(i*7)%ROOFS.length],fy=Y+.06,dz=z+facing*(d/2);
  houses.push({x:x,z:z,w:w,d:d,facing:facing,i:i,name:'House '+(i+1)});
  // floor and the door threshold (flush with the ground)
  floorItems.push({x:x,y:fy-.03,z:z,sx:w-.2,sy:.06,sz:d-.2,color:0x6a5a4a});flat(x-w/2,x+w/2,z-d/2,z+d/2,fy);
  // walls: back wall solid, front wall in two halves round a 1.8 m door, two side walls; every wall is a collider
  wallItems.push({x:x,y:Y+h/2,z:z-facing*(d/2),sx:w,sy:h,sz:t,color:col});solid(x-w/2,x+w/2,Y,Y+h,z-facing*(d/2)-t/2,z-facing*(d/2)+t/2);
  var seg=(w-1.8)/2;[-1,1].forEach(function(s){var sx=x+s*(.9+seg/2);wallItems.push({x:sx,y:Y+h/2,z:dz,sx:seg,sy:h,sz:t,color:col});solid(sx-seg/2,sx+seg/2,Y,Y+h,dz-t/2,dz+t/2);});
  wallItems.push({x:x,y:Y+h-.35,z:dz,sx:2.0,sy:.7,sz:t,color:col});doorItems.push({x:x,y:Y+1.1,z:dz+facing*.2,sx:1.6,sy:2.2,sz:.08,color:0x5a3a22});
  [-1,1].forEach(function(s){wallItems.push({x:x+s*w/2,y:Y+h/2,z:z,sx:t,sy:h,sz:d,color:col});solid(x+s*w/2-t/2,x+s*w/2+t/2,Y,Y+h,z-d/2,z+d/2);windowItems.push({x:x+s*3.6,y:Y+1.9,z:dz+facing*.2,sx:1.4,sy:1.1,sz:.08});});
  // the inside: a partition with a doorway makes a living room (door side) and a bedroom (back)
  var pz=z-facing*1.2;[-1,1].forEach(function(s){var pw=(w-1.2)/2-.3,px=x+s*(.6+pw/2);wallItems.push({x:px,y:Y+h/2-.1,z:pz,sx:pw,sy:h-.2,sz:.2,color:0xf3efe4});solid(px-pw/2,px+pw/2,Y,Y+h-.2,pz-.1,pz+.1);});
  bedItems.push({x:x-3,y:Y+.35,z:z-facing*3.2,sx:2.2,sy:.5,sz:1.4,color:[0xd94a4a,0x3a6fc4,0x3a8a4a,0xd9a24a][i%4]});tableItems.push({x:x+2.5,y:Y+.45,z:z+facing*2.2,sx:1.6,sy:.08,sz:.9,color:0x7a5a3a});
  // the roof: two pitched slabs on a short ridge wall, coloured per house
  roofItems.push({x:x,y:Y+h+1.0,z:z-d/4,sx:w+.8,sy:.22,sz:Math.hypot(d/2+.4,2.1),rz:0,rx:-Math.atan2(2.1,d/2+.4),color:roofCol});roofItems.push({x:x,y:Y+h+1.0,z:z+d/4,sx:w+.8,sy:.22,sz:Math.hypot(d/2+.4,2.1),rx:Math.atan2(2.1,d/2+.4),color:roofCol});
  wallItems.push({x:x,y:Y+h+.9,z:z,sx:w,sy:1.8,sz:.2,color:col});}
// blocks between avenues and streets, six houses each (three facing the north street, three facing the south one)
var hi=0;for(var cI=0;cI<C.avenues.length-1;cI++){for(var rI=0;rI<C.streets.length-1;rI++){var kx1=C.avenues[cI]+RW/2+2,kx2=C.avenues[cI+1]-RW/2-2,kz1=C.streets[rI]+(C.streets[rI]===B.z?B.w/2:RW/2)+2,kz2=C.streets[rI+1]-(C.streets[rI+1]===B.z?B.w/2:RW/2)-2;
  for(var k=0;k<3;k++){var hx=kx1+14+k*((kx2-kx1-28)/2);if(C.river2&&Math.abs(hx-C.river2.x)<C.river2.w/2+C.river2.bank+6.5)continue;house(hx,kz1+7,-1,hi++);house(hx,kz2-7,1,hi++);}}}
// four more along the west river road, facing it
[1110,1240,1410,1540].forEach(function(z){house(C.riverRoads[0]-7-9,z,z<B.z?1:-1,hi++);});
inst('House walls',new T.BoxGeometry(1,1,1),wallWhite,wallItems);inst('House floors',new T.BoxGeometry(1,1,1),wallWhite,floorItems);inst('House doors',new T.BoxGeometry(1,1,1),wallWhite,doorItems);
inst('House windows',new T.BoxGeometry(1,1,1),glass,windowItems);inst('House beds',new T.BoxGeometry(1,1,1),wallWhite,bedItems);inst('House tables',new T.BoxGeometry(1,1,1),wallWhite,tableItems);
// pitched roofs need a rotation about x, which K.instanced doesn't do — build the matrices directly
(function(){var m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),roofMat,roofItems.length),mat4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3();
  roofItems.forEach(function(it,i){e.set(it.rx||0,0,0);q.setFromEuler(e);p.set(it.x,it.y,it.z);s.set(it.sx,it.sy,it.sz);mat4.compose(p,q,s);m.setMatrixAt(i,mat4);m.setColorAt(i,new T.Color(it.color));});
  m.name='House roofs';m.castShadow=m.receiveShadow=true;boundItems(m,roofItems);c.scene.add(m);})();
// ── downtown: twenty skyscrapers you can enter, each with a lobby, a glass lift on its south face and a room kind per floor ──
var towers=[],lifts=[],TW=C.towers,FH=TW.fh,KINDS=['office','apartment','cafe','gym','garden','arcade','studio','library'],winItems=[],furnByKind={};
var NAMES=['Pebble Tower','Mammoth Spire','Riverside One','The Needle','Harbor Heights','Gnardog Plaza','Summit House','Bramble Block','Skyline Court','The Beacon','North Star','Granite Point','Meridian','Cascade','Lantern Tower','Obelisk','The Keel','Ironwood','Aurora','Zenith'];
function tower(x,z,floors,i){var w=TW.w,d=TW.w,x1=x-w/2,x2=x+w/2,z1=z-d/2,z2=z+d/2,y0=Y,hT=floors*FH,name=NAMES[i%NAMES.length],col=[0x9aa6b2,0x8aa0c0,0xb8b0a8,0x7c8a9a,0xc0c8d0][i%5];
  var t={x:x,z:z,w:w,d:d,floors:floors,name:name,i:i};towers.push(t);
  // walls: north, east and west full height; the south face is glazed with an opening at the lift on every floor
  [[x,z1,w,.5],[x,z2,w,.5]].forEach(function(q,k){if(k===0){K.box(name+' wall',[q[2],hT,q[3]],[q[0],y0+hT/2,q[1]],mat(col));solid(x1,x2,y0,y0+hT,q[1]-.25,q[1]+.25);}});
  [-1,1].forEach(function(s){K.box(name+' wall',[.5,hT,d],[x+s*w/2,y0+hT/2,z],mat(col));solid(x+s*w/2-.25,x+s*w/2+.25,y0,y0+hT,z1,z2);});
  var lx=x+6;  // the lift and the lobby door are on the south face at x = lx
  for(var f=0;f<floors;f++){var fy=y0+f*FH;
    // south wall for this floor: two segments round a 2.8 m opening at the lift
    var dx=x-6,segs=f===0?[[x1,dx-1.2],[dx+1.2,lx-1.4],[lx+1.4,x2]]:[[x1,lx-1.4],[lx+1.4,x2]];   // the lobby has its own door at x−6; the lift opening is at lx on every floor
    segs.forEach(function(seg){K.box(name+' wall',[seg[1]-seg[0],FH,.5],[(seg[0]+seg[1])/2,fy+FH/2,z2],mat(col));solid(seg[0],seg[1],fy,fy+FH,z2-.25,z2+.25);});
    K.box(name+' lintel',[3.2,FH-2.8,.5],[lx,fy+FH-(FH-2.8)/2,z2],mat(col));if(f===0){K.box(name+' door top',[2.8,FH-2.6,.5],[dx,fy+FH-(FH-2.6)/2,z2],mat(col));K.box(name+' door mat',[2.4,.05,1.2],[dx,y0+.1,z2],dark);}
    // window bands on the three closed faces
    winItems.push({x:x,y:fy+2.2,z:z1-.3,sx:w-2,sy:1.4,sz:.1});winItems.push({x:x1-.3,y:fy+2.2,z:z,sx:.1,sy:1.4,sz:d-2});winItems.push({x:x2+.3,y:fy+2.2,z:z,sx:.1,sy:1.4,sz:d-2});
    // floor slab and platform (the lobby floor is thin so the door threshold stays flush)
    if(f===0){K.box(name+' lobby floor',[w-.6,.12,d-.6],[x,y0+.06,z],dark);flat(x1,x2,z1,z2,y0+.12);}
    else{K.box(name+' slab',[w-.6,.3,d-.6],[x,fy+.15,z],concrete);flat(x1,x2,z1,z2,fy+.3);K.box(name+' string course',[w+.6,.25,d+.6],[x,fy,z],mat(col));}
    // a room kind per floor: a few furniture boxes, instanced per kind across all towers
    var kind=KINDS[(f+i)%KINDS.length],ry=f===0?y0+.12:fy+.3,items=(furnByKind[kind]=furnByKind[kind]||[]);
    if(f===0){items=null;K.box(name+' desk',[7,1.1,1.4],[x,ry+.55,z1+3],wood);solid(x-3.5,x+3.5,ry,ry+1.1,z1+2.3,z1+3.7);}
    else if(kind==='office'){for(var k=0;k<4;k++)items.push({x:x-8+k*5.2,y:ry+.4,z:z-4,sx:2.2,sy:.8,sz:1.2,color:0x7a5a3a});}
    else if(kind==='apartment'){items.push({x:x-6,y:ry+.3,z:z-5,sx:2.4,sy:.6,sz:1.6,color:0xd94a4a});items.push({x:x+5,y:ry+.35,z:z+4,sx:2.6,sy:.7,sz:1.2,color:0x3a6a40});}
    else if(kind==='cafe'){for(var k=0;k<3;k++)items.push({x:x-7+k*7,y:ry+.45,z:z-3,sx:1.4,sy:.9,sz:1.4,color:0xd25a3a});items.push({x:x,y:ry+.55,z:z+6,sx:10,sy:1.1,sz:1.2,color:0x8a6a48});}
    else if(kind==='gym'){for(var k=0;k<3;k++)items.push({x:x-6+k*6,y:ry+.5,z:z,sx:2.2,sy:1.0,sz:1.0,color:0x3a3a3a});items.push({x:x,y:ry+.03,z:z-6,sx:12,sy:.06,sz:4,color:0x3a6fc4});}
    else if(kind==='garden'){for(var k=0;k<5;k++)items.push({x:x-8+k*4,y:ry+.6,z:z+(k%2?5:-5),sx:1.2,sy:1.2,sz:1.2,color:0x2f8a3a});items.push({x:x,y:ry+.1,z:z,sx:6,sy:.2,sz:6,color:0x7fdcff});}
    else if(kind==='arcade'){for(var k=0;k<5;k++)items.push({x:x-8+k*4,y:ry+.9,z:z-6,sx:1.2,sy:1.8,sz:1.0,color:0x8a3ab0});}
    else if(kind==='studio'){items.push({x:x,y:ry+.5,z:z,sx:4,sy:1.0,sz:2,color:0x111111});items.push({x:x-7,y:ry+.9,z:z+5,sx:.3,sy:1.8,sz:2.4,color:0xeeeeee});}
    else{for(var k=0;k<3;k++)items.push({x:x-9+k*9,y:ry+1.5,z:z-7,sx:5,sy:3,sz:.6,color:0x8a6a48});}}
  K.box(name+' roof',[w+.6,.5,d+.6],[x,y0+hT+.25,z],dark);flat(x1-.3,x2+.3,z1-.3,z2+.3,y0+hT+.5);
  [[x,z1-.3,w+.6,.4],[x,z2+.3,w+.6,.4],[x1-.3,z,.4,d+.6],[x2+.3,z,.4,d+.6]].forEach(function(q){K.box(name+' parapet',[q[2],1.2,q[3]],[q[0],y0+hT+1.1,q[1]],mat(col));solid(q[0]-q[2]/2,q[0]+q[2]/2,y0+hT,y0+hT+1.7,q[1]-q[3]/2,q[1]+q[3]/2);});
  // the lift: a glass car outside the south face at x = lx; it stops at every floor (car floor .06, stops at f·FH+.24 so the car floor meets each slab)
  var lift=new T.Group();lift.position.set(lx,y0,z2+1.8);c.scene.add(lift);
  K.box('Lift floor',[2.8,.06,2.8],[0,.03,0],frameMat,lift);K.box('Lift roof',[2.8,.2,2.8],[0,3.1,0],frameMat,lift);K.box('Lift glass',[.1,2.8,2.8],[1.35,1.6,0],glass,lift);K.box('Lift glass',[.1,2.8,2.8],[-1.35,1.6,0],glass,lift);K.box('Lift glass',[2.8,2.8,.1],[0,1.6,1.35],glass,lift);
  [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(function(q){K.box('Lift post',[.12,3.2,.12],[q[0],1.6,q[1]],frameMat,lift);});
  c.platforms.push({frame:lift,x1:-1.5,x2:1.5,z1:-1.5,z2:1.5,yAt:function(){return .06;}});
  [[1.4,0,.1,2.8],[-1.4,0,.1,2.8],[0,1.4,2.8,.1]].forEach(function(q){c.colliders.push({frame:lift,x1:q[0]-q[2]/2,x2:q[0]+q[2]/2,y1:.2,y2:3,z1:q[1]-q[3]/2,z2:q[1]+q[3]/2});});
  for(var f=1;f<floors;f++){K.box('Lift rail',[.15,FH,.15],[lx-1.6,y0+f*FH-FH/2,z2+3.4],frameMat);K.box('Lift rail',[.15,FH,.15],[lx+1.6,y0+f*FH-FH/2,z2+3.4],frameMat);}
  // a threshold strip between the car and each floor so the step is flush
  for(var f=0;f<floors;f++){var ty=f===0?y0+.12:y0+f*FH+.3;K.box(name+' threshold',[2.8,.06,.9],[lx,ty-.03,z2+.3],frameMat);flat(lx-1.4,lx+1.4,z2-.2,z2+.8,ty);}
  lifts.push({x:lx,z:z2+1.8,group:lift,floors:floors,tower:t,ride:null,dir:1});
  window.createHarborSign(c,name.toUpperCase()+' · '+floors+' floors · glass lift on the south face: E up a floor, R down',x-w/2-3,z2+6,{width:4.2});}
var ti=0;TW.rows.forEach(function(rz,rI){TW.cols.forEach(function(cx,cI){var floors=6+((rI*3+cI*5)%9);tower(cx,rz,floors,ti++);});});
inst('Tower windows',new T.BoxGeometry(1,1,1),glass,winItems);Object.keys(furnByKind).forEach(function(k){inst('Tower '+k,new T.BoxGeometry(1,1,1),wallWhite,furnByKind[k]);});
// ── lifts: E rides up a floor (down again from the top), R rides down; the car carries you on its frame platform ──
function liftAt(){for(var i=0;i<lifts.length;i++){var L=lifts[i];if(P.mode==='foot'&&Math.abs(P.x-L.x)<2&&Math.abs(P.z-L.z)<2&&Math.abs(P.y-(L.group.position.y+.06))<2)return L;}return null;}
function liftFloor(L){return Math.round((L.group.position.y-Y)/FH);}
function stopY(f){return f===0?0:f*FH+.24;}
function ride(L,to){to=Math.max(0,Math.min(L.floors-1,to));if(to===liftFloor(L)&&!L.ride)return;L.ride={to:to};P.x=L.x;P.z=L.z;c.message(to===0?'Lift: lobby.':'Lift: floor '+to+' of '+L.tower.name+'.',1500);c.chime();}
var liftRDown=false;
function stepLifts(dt){lifts.forEach(function(L){if(!L.ride)return;var want=Y+stopY(L.ride.to),dy=want-L.group.position.y,step=Math.sign(dy)*Math.min(Math.abs(dy),4*dt);L.group.position.y+=step;if(Math.abs(want-L.group.position.y)<.01){L.group.position.y=want;L.ride=null;}});
  var k=c.input(),L=liftAt();if(L&&k.KeyR&&!L.ride&&!liftRDown){liftRDown=true;L.dir=-1;ride(L,liftFloor(L)-1);}if(!k.KeyR)liftRDown=false;}
function houseAt(){if(P.mode!=='foot')return null;for(var i=0;i<houses.length;i++){var h=houses[i];if(Math.abs(P.x-h.x)<h.w/2&&Math.abs(P.z-h.z)<h.d/2&&P.y<Y+2)return h;}return null;}
function towerAt(){for(var i=0;i<towers.length;i++){var t=towers[i];if(Math.abs(P.x-t.x)<t.w/2&&Math.abs(P.z-t.z)<t.d/2&&P.y<Y+t.floors*FH+1)return t;}return null;}
function floorOf(t){return Math.max(0,Math.min(t.floors-1,Math.floor((P.y-Y+.5)/FH)));}
function action(){if(ticketAt())return {text:'E · Pay the 20-coin speeding ticket',run:payTicket};if(P.mode!=='foot')return null;if(jobDoorAt())return {text:'E · Hand over the pizza',run:deliver};var ps=pizzaAt();if(ps&&!job.active)return {text:'E · Take a delivery job at '+ps.name,run:function(){startJob(ps);}};var bk=bankAt();if(bk&&!bk.robbed&&!heist)return {text:'E · Crack the vault (stand still 3 s — the police will come)',run:function(){heist={t:0,bank:bk};c.message('🔓 Cracking the vault… hold still.',2500);}};if(bk&&bk.robbed)return {text:'The vault is empty — you already cleaned it out',run:function(){}};var L=liftAt();if(L&&!L.ride){var f=liftFloor(L);if(f>=L.floors-1)L.dir=-1;if(f<=0)L.dir=1;var next=f+(L.dir||1);return {text:(L.dir<0?'E · Lift down to '+(next===0?'the lobby':'floor '+next):'E · Lift up to floor '+next)+' · R rides down',run:function(){ride(L,next);}};}return null;}
window.createHarborSign&&window.createHarborSign(c,'PEBBLE HEIGHTS · the new city on Mammoth Isle · a hundred houses west of the river, twenty towers east of it · every tower has a glass lift (E up, R down)',C.kiosk.x,C.kiosk.z,{width:4.4});
// ── Stage 3: people on the pavements, cars and motorcycles on the streets ──
// Cars drive clockwise loops round a block on the right-hand side of the road; they brake for you and for the car ahead.
var cars=[],people=[],carMat=[0xd94a4a,0x3a6fc4,0xe8e2c8,0x2f8a3a,0xd9a24a,0x8a3ab0,0x3a3a3a,0xf0f0f0].map(function(h){return mat(h,{metalness:.3,roughness:.5});}),tyre=mat(0x1a1a1a),chrome=mat(0xcfd4da,{metalness:.8,roughness:.3});
function carModel(i,bike){var g=new T.Group(),m=carMat[i%carMat.length];if(bike){K.box('Bike frame',[1.6,.3,.3],[0,.55,0],m,g);K.box('Bike tank',[.6,.3,.4],[.2,.8,0],m,g);K.box('Bike seat',[.6,.15,.4],[-.4,.85,0],tyre,g);[-.6,.6].forEach(function(wx){var wh=new T.Mesh(new T.CylinderGeometry(.32,.32,.2,12),tyre);wh.rotation.x=Math.PI/2;wh.position.set(wx,.32,0);g.add(wh);});K.box('Handlebar',[.1,.1,.8],[.7,1.05,0],chrome,g);
    var rider=c.buildRanger({rifle:false,suit:[0x2a3a6a,0x6a2a2a,0x2a6a3a][i%3]});K.unlit(rider.group);rider.group.scale.setScalar(.55);rider.group.position.set(-.25,.75,0);g.add(rider.group);return g;}
  K.box('Car body',[3.8,.7,1.8],[0,.75,0],m,g);K.box('Car cabin',[2.0,.6,1.6],[-.2,1.4,0],glass,g);K.box('Car bumper',[.3,.3,1.8],[1.95,.5,0],chrome,g);K.box('Car bumper',[.3,.3,1.8],[-1.95,.5,0],chrome,g);
  [[1.2,.95],[1.2,-.95],[-1.2,.95],[-1.2,-.95]].forEach(function(w){var wh=new T.Mesh(new T.CylinderGeometry(.36,.36,.3,12),tyre);wh.rotation.x=Math.PI/2;wh.position.set(w[0],.36,w[1]);g.add(wh);});
  [-.6,.6].forEach(function(s){K.box('Headlight',[.1,.2,.3],[2.0,.8,s],paint,g);});return g;}
// a block loop: the four road centre-lines round one block, offset 3 m to the right of travel (clockwise: east along the north street, south down the east avenue, …)
function blockLoop(cI,rI){var ax=C.avenues[cI],bx=C.avenues[cI+1],az=C.streets[rI],bz=C.streets[rI+1],o=3;return [[ax+o,az+o],[bx-o,az+o],[bx-o,bz-o],[ax+o,bz-o]];}
function downtownLoop(k){var xs=[C.riverRoads[1],X+W/2-20-7],zs=[[1115,1235],[1235,1415],[1415,1535]][k%3],o=3;return [[xs[0]+o,zs[0]+o],[xs[1]-o,zs[0]+o],[xs[1]-o,zs[1]-o],[xs[0]+o,zs[1]-o]];}
function addCar(loop,i,bike){var g=carModel(i,bike);c.scene.add(g);var seg=i%4,u=rand(i,31);var car={g:g,loop:loop,seg:seg,u:u,speed:bike?14:9+rand(i,32)*4,v:0,bike:!!bike,i:i};cars.push(car);place(car);}
function place(car){var a=car.loop[car.seg],b=car.loop[(car.seg+1)%4],x=a[0]+(b[0]-a[0])*car.u,z=a[1]+(b[1]-a[1])*car.u;car.g.position.set(x,Y+.02,z);car.g.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);}
var ci=0;for(var cI=0;cI<4;cI++)for(var rI=0;rI<4;rI++){if((cI+rI)%2===0)addCar(blockLoop(cI,rI),ci++,false);if((cI*3+rI)%5===0)addCar(blockLoop(cI,rI),ci++,true);}
for(var k=0;k<6;k++)addCar(downtownLoop(k),ci++,k%3===2);
function stepCars(dt){cars.forEach(function(car){var a=car.loop[car.seg],b=car.loop[(car.seg+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),fx=(b[0]-a[0])/L,fz=(b[1]-a[1])/L,p=car.g.position;
    // look ahead: the player or another car within 12 m in a narrow cone ahead → hard brake; the corner coming up → slow
    var want=car.speed,ahead=function(q){var dx=q.x-p.x,dz=q.z-p.z,along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);return along>-1&&along<12&&side<3;};
    if(P.mode!=='plane'&&P.mode!=='helicopter'&&Math.abs(P.y-p.y)<4&&ahead({x:P.x,z:P.z}))want=0;
    cars.forEach(function(o){if(o!==car&&ahead(o.g.position)&&(o.v<=car.v+.5))want=Math.min(want,Math.max(0,o.v-1));});
    var toCorner=L*(1-car.u);if(toCorner<8)want=Math.min(want,4);
    car.v+=(want-car.v)*Math.min(1,dt*(want<car.v?6:1.5));car.u+=car.v*dt/L;if(car.u>=1){car.u-=1;car.seg=(car.seg+1)%4;}place(car);
    if(car.bike)car.g.rotation.z=0;});}
// people: each walks a pavement beat along a street or avenue, turning round at the ends; they stop when you stand in their way
var SUITS=[0x5a4a8a,0x3a5a7a,0x8a5a6a,0x6a3a3a,0xa04a7a,0x4a4a4a,0x2a3a6a,0x3a6a4a,0x5a5a2a,0xd9a24a];
for(var i=0;i<60;i++){var along=i%2===0,r=c.buildRanger({rifle:false,suit:SUITS[i%SUITS.length]});K.unlit(r.group);var limbs=r.limbs?(r.limbs.arms||[]).concat(r.limbs.legs||[]):[];var beat;
  if(along){var sI=i%C.streets.length,sz=C.streets[sI],cI=(i>>1)%4,off=(sz===B.z?B.w/2:RW/2)+1.5,side=i%4<2?-1:1;beat={ax:C.avenues[cI]+8,az:sz+side*off,bx:C.avenues[cI+1]-8,bz:sz+side*off};}
  else{var aI=(i>>1)%C.avenues.length,ax=C.avenues[aI],rI2=i%4,off2=RW/2+1.5,side2=(i>>2)%2?-1:1;beat={ax:ax+side2*off2,az:C.streets[rI2]+8,bx:ax+side2*off2,bz:C.streets[rI2+1]-8};}
  var u=rand(i,41);r.group.position.set(beat.ax+(beat.bx-beat.ax)*u,Y,beat.az+(beat.bz-beat.az)*u);c.scene.add(r.group);people.push({g:r.group,limbs:limbs,beat:beat,u:u,dir:rand(i,42)<.5?1:-1,speed:1.1+rand(i,43)*.6,wait:0});}
function stepPeople(dt,now){people.forEach(function(q,i){var b=q.beat,L=Math.hypot(b.bx-b.ax,b.bz-b.az)||1,p=q.g.position;if(Math.hypot(P.x-p.x,P.z-p.z)<1.6&&Math.abs(P.y-p.y)<2){q.wait=.5;}
    var moving=q.wait<=0;if(!moving)q.wait-=dt;else{q.u+=q.dir*q.speed*dt/L;if(q.u>=1){q.u=1;q.dir=-1;}if(q.u<=0){q.u=0;q.dir=1;}}
    var nx=b.ax+(b.bx-b.ax)*q.u,nz=b.az+(b.bz-b.az)*q.u;q.g.rotation.y=Math.atan2((b.bx-b.ax)*q.dir,(b.bz-b.az)*q.dir);p.set(nx,Y,nz);
    var sw=moving?Math.sin(now*6+i)*.45:0;q.limbs.forEach(function(l,k){if(l&&l.rotation)l.rotation.x=(k%2?-1:1)*sw;});});}
// ── Stage 4: banks you can rob, the police, a getaway car ──
var economy={coins:0,loot:0,heists:0,escapes:0,busts:0},wanted=null,heist=null,banks=[],police=[],bullets=[];
var gold=mat(0xd9a24a,{metalness:.7,roughness:.35});
[2,7,12,17].forEach(function(ti,bi){var t=towers[ti],y0=Y;t.bank=true;t.name=['First Bank of Pebble Heights','Riverside Savings','Mammoth Mutual','Skyline Trust'][bi];
  K.box('Bank counter',[12,1.2,1.2],[t.x,y0+.72,t.z-2],gold);solid(t.x-6,t.x+6,y0,y0+1.3,t.z-2.6,t.z-1.4);var teller=c.buildRanger({rifle:false,suit:0x2a3a6a});K.unlit(teller.group);teller.group.position.set(t.x,y0+.12,t.z-4);teller.group.rotation.y=Math.PI;c.scene.add(teller.group);
  var vx=t.x-t.w/2+6,vz=t.z-t.d/2+3;K.box('Vault frame',[6,4,1],[vx,y0+2,vz],dark);var door=K.box('Vault door',[4,3.6,.5],[vx,y0+1.92,vz+.7],steel);var wheel=new T.Mesh(new T.TorusGeometry(.6,.1,8,20),chrome);wheel.position.set(vx,y0+1.9,vz+1.0);c.scene.add(wheel);solid(vx-3,vx+3,y0,y0+4,vz-.5,vz+.5);
  K.box('Bank sign',[10,1.2,.2],[t.x,y0+3.4,t.z+t.d/2+.4],gold);for(var k=0;k<6;k++)K.box('Gold bar',[.6,.25,.3],[vx-1.5+k*.6,y0+.25,vz-1.2],gold);
  banks.push({tower:t,vx:vx,vz:vz,door:door,wheel:wheel,robbed:false,i:bi});});
// the police station on the downtown south strip, and four cruisers waiting in its yard
var ST={x:-1265,z:1590,w:30,d:18};K.box('Police station',[ST.w,5,ST.d],[ST.x,Y+2.5,ST.z],mat(0x3a4a6a));solid(ST.x-ST.w/2,ST.x+ST.w/2,Y,Y+5,ST.z-ST.d/2,ST.z+ST.d/2);K.box('Police sign',[12,1.2,.2],[ST.x,Y+4.2,ST.z-ST.d/2-.2],paint);K.box('Station roof',[ST.w+.6,.4,ST.d+.6],[ST.x,Y+5.2,ST.z],dark);
function cruiser(i){var g=new T.Group();K.box('Cruiser body',[3.8,.7,1.8],[0,.75,0],paint,g);K.box('Cruiser doors',[1.6,.7,1.84],[0,.75,0],dark,g);K.box('Cruiser cabin',[2.0,.6,1.6],[-.2,1.4,0],glass,g);var light=K.box('Blue light',[.8,.25,.5],[-.2,1.82,0],new T.MeshBasicMaterial({color:0x3a6fff}),g);
  [[1.2,.95],[1.2,-.95],[-1.2,.95],[-1.2,-.95]].forEach(function(w){var wh=new T.Mesh(new T.CylinderGeometry(.36,.36,.3,12),tyre);wh.rotation.x=Math.PI/2;wh.position.set(w[0],.36,w[1]);g.add(wh);});
  var home={x:ST.x-12+i*8,z:ST.z-ST.d/2-6};g.position.set(home.x,Y+.02,home.z);g.rotation.y=Math.PI/2;c.scene.add(g);police.push({g:g,home:home,light:light,axis:'x',line:home.z,v:0,speed:19+i,cool:1+i*.4,active:false});}
for(var i=0;i<4;i++)cruiser(i);
var XLINES=C.avenues.concat(C.riverRoads).concat([-1355,-1295,-1235,-1177]),ZLINES=C.streets.concat([1115,1235,1415,1535]);   // downtown's lanes between the tower columns count as north–south roads
function nearestLine(lines,v){var best=lines[0],bd=1e9;lines.forEach(function(l){var d=Math.abs(l-v);if(d<bd){bd=d;best=l;}});return best;}
var bulletGeo=new T.BoxGeometry(.12,.12,1.2),bulletMat=new T.MeshBasicMaterial({color:0xfff0a0});for(var i=0;i<12;i++){var bm=new T.Mesh(bulletGeo,bulletMat);bm.visible=false;c.scene.add(bm);bullets.push({mesh:bm,live:false,vel:new T.Vector3(),life:0});}
function startWanted(){wanted={t:0,clear:0};police.forEach(function(pc,i){pc.active=true;pc.axis='x';pc.line=nearestLine(ZLINES,pc.g.position.z);pc.g.position.z=pc.line;pc.v=0;});c.message('🚨 ALARM! The police are coming — get to the getaway car and run!',4000);}
function endWanted(escaped){wanted=null;police.forEach(function(pc){pc.active=false;pc.g.position.set(pc.home.x,Y+.02,pc.home.z);pc.g.rotation.y=Math.PI/2;pc.v=0;});
  if(escaped){economy.coins+=economy.loot;economy.escapes++;c.message('🏁 You got away with the loot! +'+economy.loot+' coins (total '+economy.coins+').',5000);}else{economy.busts++;c.message('🚔 Busted — the loot is gone. Lie low and try again.',4000);}economy.loot=0;c.chime();}
function stepPolice(dt,now){if(!wanted)return;wanted.t+=dt;var nearest=1e9;
  police.forEach(function(pc){var p=pc.g.position,tx=P.x,tz=P.z;if(!pc.active)return;
    // driving on the road grid: along the current line toward the crossing nearest the player, then turn onto it, and so on — this
    // zig-zags to the crossing closest to wherever the player is, which is never more than half a block away
    var dist=Math.hypot(tx-p.x,tz-p.z),dir,goal;
    // off-road (a request): when you leave the road grid, a cruiser within 170 m leaves it too and comes straight across the ground
    var offRoad=Math.min(Math.abs(tx-nearestLine(XLINES,tx)),Math.abs(tz-nearestLine(ZLINES,tz)))>12&&c.terrainH(tx,tz)>1;
    if(offRoad&&dist<170){var ox=tx-p.x,oz=tz-p.z,oh=Math.hypot(ox,oz)||1,wantO=dist<9?0:pc.speed*.8;pc.v+=(wantO-pc.v)*Math.min(1,dt*2.5);p.x+=ox/oh*pc.v*dt;p.z+=oz/oh*pc.v*dt;var bhO=bridgeH(p.x,p.z);p.y=(bhO!==null?bhO:Math.max(c.terrainH(p.x,p.z),Y))+.02;pc.g.rotation.y=Math.atan2(-oz,ox);pc.free=true;pc.light.material.color.set(Math.floor(now*6)%2?0x3a6fff:0xff3a3a);nearest=Math.min(nearest,dist);pc.dist=dist;return;}
    if(pc.free){pc.free=false;pc.axis='x';pc.line=nearestLine(ZLINES,p.z);p.z=pc.line;}
    if(pc.axis==='x'){goal=nearestLine(XLINES,tx);if(Math.abs(goal-p.x)<1.0&&Math.abs(tz-p.z)>6){pc.axis='z';pc.line=goal;p.x=goal;goal=nearestLine(ZLINES,tz);}}
    else{goal=nearestLine(ZLINES,tz);if(Math.abs(goal-p.z)<1.0&&Math.abs(tx-p.x)>6){pc.axis='x';pc.line=goal;p.z=goal;goal=nearestLine(XLINES,tx);}}
    var along=pc.axis==='x'?goal-p.x:goal-p.z;dir=Math.sign(along)||1;var want=(dist<9||Math.abs(along)<.5)?0:pc.speed;pc.v+=(want-pc.v)*Math.min(1,dt*2.5);
    if(pc.axis==='x'){p.x+=dir*Math.min(Math.abs(along),pc.v*dt);p.z=pc.line;}else{p.z+=dir*Math.min(Math.abs(along),pc.v*dt);p.x=pc.line;}
    var bh=bridgeH(p.x,p.z);p.y=(bh!==null?bh:Y)+.02;pc.g.rotation.y=pc.axis==='x'?(dir<0?Math.PI:0):(dir<0?Math.PI/2:-Math.PI/2);pc.light.material.color.set(Math.floor(now*6)%2?0x3a6fff:0xff3a3a);
    nearest=Math.min(nearest,dist);pc.dist=dist;});
  // shooting: only the nearest cruiser fires, within 25 m, every 2.5 s — a tracer and a heart; four cars firing at once was a knock-out in seconds
  var shooter=null;police.forEach(function(pc){if(pc.active&&(!shooter||pc.dist<shooter.dist))shooter=pc;});
  police.forEach(function(pc){if(!pc.active)return;var p=pc.g.position,dist=pc.dist;pc.cool-=dt;if(pc===shooter&&dist<25&&pc.cool<=0){pc.cool=2.5;var b=bullets.find(function(q){return !q.live;});if(b){b.live=true;b.life=.6;b.mesh.visible=true;b.mesh.position.set(p.x,p.y+1.2,p.z);var to=new T.Vector3(P.x-p.x,(P.y+1)-(p.y+1.2),P.z-p.z).normalize();b.vel.copy(to).multiplyScalar(70);b.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),to);}
      c.damage(1,{x:p.x,y:p.y,z:p.z},'🚓 The police are shooting — get away!');if(c.sfxShot)c.sfxShot();}});
  bullets.forEach(function(b){if(!b.live)return;b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;if(b.life<=0){b.live=false;b.mesh.visible=false;}});
  if(c.isDown()){wanted=null;police.forEach(function(pc){pc.active=false;pc.g.position.set(pc.home.x,Y+.02,pc.home.z);pc.v=0;});economy.busts++;sendToJail();return;}
  // a cruiser right beside you while you're on foot or stopped for three seconds is an arrest
  var stopped=P.mode==='foot'||!P.vehicle||Math.abs(P.vehicle.v||0)<1;wanted.hold=(wanted.hold||0);if(stopped&&nearest<6)wanted.hold+=dt;else wanted.hold=Math.max(0,wanted.hold-dt);if(wanted.hold>3){wanted=null;police.forEach(function(pc){pc.active=false;pc.g.position.set(pc.home.x,Y+.02,pc.home.z);pc.v=0;});economy.busts++;sendToJail();return;}
  // you only count as 'clear' once the chase has had time to arrive (30 s), and then only while every cruiser is far away or you've left the city
  if(wanted.t>30&&(nearest>220||!inside())){wanted.clear+=dt;}else wanted.clear=0;
  if(wanted.clear>8||wanted.t>120)endWanted(true);}
function bankAt(){if(P.mode!=='foot')return null;for(var i=0;i<banks.length;i++){var b=banks[i];if(Math.hypot(P.x-b.vx,P.z-(b.vz+1.5))<2.6&&P.y<Y+2)return b;}return null;}
function stepHeist(dt){if(!heist)return;if(P.mode!=='foot'||Math.hypot(P.x-heist.bank.vx,P.z-(heist.bank.vz+1.5))>3){c.message('The vault needs you right there — stay by the door.',1500);heist=null;return;}
  heist.t+=dt;heist.bank.wheel.rotation.z+=dt*4;if(heist.t>=3){var b=heist.bank;b.robbed=true;b.door.position.x+=3.2;b.door.rotation.y=-1.3;economy.loot+=60;economy.heists++;heist=null;c.chime();startWanted();}}
// the getaway car: a fast red coupe parked outside the first bank; it drives like the Motor Armory's buggy
(function(){var t=banks[0].tower,g=new T.Group(),red=mat(0xc81e1e,{metalness:.4,roughness:.4});K.box('Getaway body',[4.2,.6,1.9],[0,.75,0],red,g);K.box('Getaway cabin',[2.0,.55,1.6],[-.3,1.32,0],glass,g);K.box('Getaway spoiler',[.4,.1,1.8],[-2.0,1.3,0],dark,g);K.box('Getaway bumper',[.3,.3,1.9],[2.15,.5,0],chrome,g);
  var wheels=[];[[1.35,1.0],[1.35,-1.0],[-1.35,1.0],[-1.35,-1.0]].forEach(function(w){var wh=new T.Mesh(new T.CylinderGeometry(.4,.4,.32,12),tyre);wh.rotation.x=Math.PI/2;wh.position.set(w[0],.4,w[1]);g.add(wh);wheels.push(wh);});
  var pilot=c.buildRanger({rifle:false,suit:0x222222});K.unlit(pilot.group);pilot.group.scale.setScalar(.6);pilot.group.position.set(-.2,.9,0);pilot.group.visible=false;g.add(pilot.group);
  var px=t.x+18,pz=t.z+t.d/2+9;g.position.set(px,Y,pz);g.rotation.y=0;c.scene.add(g);g.traverse(function(o){o.userData.keep=true;});
  c.V.getaway={kind:'buggy',obj:{group:g,wheels:wheels,pilot:pilot.group,parts:{},companionSeat:new T.Vector3(-1.2,1.2,0),cockpitEye:new T.Vector3(.2,1.5,0),cockpitFP:true,maxSpeed:40,accel:18,hover:false},theta:0,v:0,name:'Getaway car',enterR:5,springY:Y,springV:0,locked:false};
  K.box('Getaway sign',[.1,1.0,2.2],[px+3.2,Y+1.6,pz],paint);window.createHarborSign&&window.createHarborSign(c,'GETAWAY CAR · the fastest thing on four wheels in Pebble Heights · rob a bank, then run',px+4,pz+3,{width:3.8});})();
// ── Police 2.0: speeding stops with a ticket, arrest and jail with a breakout, and two police helicopters for long chases ──
var ticket=null,jailed=false,jail={t:0},JAIL={x:ST.x+24,z:ST.z,w:10,d:8},helis=[],heliBullets=[];
(function(){K.box('Jail block',[JAIL.w,4.4,JAIL.d],[JAIL.x,Y+2.2,JAIL.z],mat(0x4a4a52));K.box('Jail roof',[JAIL.w+.6,.4,JAIL.d+.6],[JAIL.x,Y+4.6,JAIL.z],dark);
  // walls: back, two sides; the front (south) is bars with a barred door
  solid(JAIL.x-JAIL.w/2,JAIL.x+JAIL.w/2,Y,Y+4.4,JAIL.z-JAIL.d/2-.2,JAIL.z-JAIL.d/2+.2);solid(JAIL.x-JAIL.w/2-.2,JAIL.x-JAIL.w/2+.2,Y,Y+4.4,JAIL.z-JAIL.d/2,JAIL.z+JAIL.d/2);solid(JAIL.x+JAIL.w/2-.2,JAIL.x+JAIL.w/2+.2,Y,Y+4.4,JAIL.z-JAIL.d/2,JAIL.z+JAIL.d/2);
  for(var k=0;k<13;k++)K.box('Jail bar',[.12,4.2,.12],[JAIL.x-JAIL.w/2+.4+k*.8,Y+2.1,JAIL.z+JAIL.d/2],steel);solid(JAIL.x-JAIL.w/2,JAIL.x-1.4,Y,Y+4.4,JAIL.z+JAIL.d/2-.15,JAIL.z+JAIL.d/2+.15);solid(JAIL.x+1.4,JAIL.x+JAIL.w/2,Y,Y+4.4,JAIL.z+JAIL.d/2-.15,JAIL.z+JAIL.d/2+.15);
  jail.door={x1:JAIL.x-1.4,x2:JAIL.x+1.4,y1:Y,y2:Y+4.4,z1:JAIL.z+JAIL.d/2-.15,z2:JAIL.z+JAIL.d/2+.15,keep:true};jail.doorMesh=K.box('Cell door',[2.6,4.2,.14],[JAIL.x,Y+2.1,JAIL.z+JAIL.d/2],steel);
  K.box('Jail cot',[2,.5,1],[JAIL.x-3,Y+.3,JAIL.z-2],mat(0x8a8a8a));K.box('Jail sign',[5,.8,.1],[JAIL.x,Y+5.1,JAIL.z+JAIL.d/2+.2],paint);})();
function lockCell(on){var i=c.colliders.indexOf(jail.door);if(on&&i<0)c.colliders.push(jail.door);if(!on&&i>=0)c.colliders.splice(i,1);jail.doorMesh.rotation.y=on?0:-1.4;jail.doorMesh.position.x=on?JAIL.x:JAIL.x-1.3;}
function sendToJail(){jailed=true;jail.t=0;jail.work=0;jail.called=0;lockCell(true);if(P.vehicle&&c.exitVehicle)c.exitVehicle();P.mode='foot';P.vehicle=null;P.x=JAIL.x;P.z=JAIL.z-1;P.y=Y;c.player.group.position.set(P.x,P.y,P.z);if(c.heal)c.heal(5);economy.loot=0;c.message('🔒 Arrested! You\'re in the Pebble Heights jail. One of the bars is loose — hold E on the door to work it free, or press F to call a friend to bail you out.',6500);}
function stepJail(dt){if(!jailed)return;jail.t+=dt;var k=c.input();
  // a friend on the way: press F and a friend comes over and springs you after twenty seconds
  if(k.KeyF&&!jail.called){jail.called=jail.t;c.message('📞 You call a friend… hold tight, someone\'s coming.',3000);}
  // time served: nobody stays in a game jail for more than a minute
  if(jail.t>60){jailed=false;lockCell(false);c.message('🔓 Time served — the officer lets you out. Behave!',4000);c.chime();return;}
  if(jail.called&&jail.t-jail.called>20){jailed=false;lockCell(false);economy.bailouts=(economy.bailouts||0)+1;var fr=jailFriend();fr.group.position.set(JAIL.x+2.5,Y,JAIL.z+JAIL.d/2+1.5);fr.group.visible=true;c.message('🤝 Your friend talks the officer round and the door swings open — you\'re free!',5000);c.chime();return;}var atDoor=P.mode==='foot'&&Math.abs(P.x-JAIL.x)<1.6&&Math.abs(P.z-(JAIL.z+JAIL.d/2-1.2))<1.6;if(atDoor&&k.KeyE){jail.work+=dt;if(jail.work>=6){jailed=false;lockCell(false);economy.breakouts=(economy.breakouts||0)+1;c.message('🔓 The bar gives — you\'re out! Lie low; the police will forget about you.',5000);c.chime();}else if(Math.floor(jail.work*2)!==Math.floor((jail.work-dt)*2))c.message('Working the loose bar… '+Math.round(jail.work/6*100)+'%',400);}else if(!atDoor)jail.work=Math.max(0,jail.work-dt*2);
  // the cell keeps you: outside the walls (a glitch, a fall) you are put back
  if(Math.abs(P.x-JAIL.x)>JAIL.w/2+1||Math.abs(P.z-JAIL.z)>JAIL.d/2+1){P.x=JAIL.x;P.z=JAIL.z-1;P.y=Y;c.player.group.position.set(P.x,P.y,P.z);}}
var jailFriendRef=null;function jailFriend(){if(!jailFriendRef){var r=c.buildRanger({rifle:false,suit:0x5a4a8a});K.unlit(r.group);r.group.visible=false;c.scene.add(r.group);jailFriendRef=r;}return jailFriendRef;}
// speeding: on the city's streets, over 22 m/s for three seconds gets you pulled over — pay 20 coins or drive off; running is a slow-burn alarm
var speedT=0,SPEED_LIMIT=22;
function stepTickets(dt){if(wanted||jailed)return;var v=P.vehicle;
  if(ticket){   /* a ticket you ran from follows you out of town */ticket.t+=dt;var px=P.vehicle&&P.vehicle.obj?P.vehicle.obj.group.position.x:P.x,pz=P.vehicle&&P.vehicle.obj?P.vehicle.obj.group.position.z:P.z;var moved=Math.hypot(px-ticket.x,pz-ticket.z);if(!ticket.paid&&moved>60&&!ticket.ran){ticket.ran=true;ticket.ranAt=ticket.t;c.message('🚔 You drove off without paying! Give it a minute and they\'ll come after you…',4000);}
    if(ticket.ran&&ticket.t-ticket.ranAt>12){ticket=null;startWanted();}
    if(ticket&&ticket.paid&&ticket.t-ticket.paidAt>3)ticket=null;return;}
  if(!inside())return;
  if(v&&(v.kind==='buggy'||v.kind==='motorcycle')&&Math.abs(v.v||0)>SPEED_LIMIT){speedT+=dt;if(speedT>3){speedT=0;var tpx=P.vehicle&&P.vehicle.obj?P.vehicle.obj.group.position.x:P.x,tpz=P.vehicle&&P.vehicle.obj?P.vehicle.obj.group.position.z:P.z;ticket={t:0,x:tpx,z:tpz,paid:false,ran:false};var pc=police[0];pc.g.position.set(P.x+6,Y+.02,P.z);pc.light.material.color.set(0xff3a3a);c.message('🚔 Pulled over for speeding! Stop and pay the 20-coin ticket (E) — or drive off and see what happens.',5000);if(c.sfxShot)c.sfxShot();}}else speedT=Math.max(0,speedT-dt);}
function ticketAt(){return !!ticket&&!ticket.paid&&!ticket.ran&&(!P.vehicle||Math.abs(P.vehicle.v||0)<1.5);}
function payTicket(){if(!ticket)return;if(economy.coins>=20){economy.coins-=20;c.message('Paid. 20 coins lighter — mind the speed limit.',3000);}else c.message('No coins to pay with — the officer lets you off with a warning this time.',3500);ticket.paid=true;ticket.paidAt=ticket.t;police[0].g.position.set(police[0].home.x,Y+.02,police[0].home.z);c.chime();}
// police helicopters: two of them join a chase that has lasted 45 s, hover near you and shoot
(function(){for(var i=0;i<2;i++){var h=window.createDogDashHelicopter(T,c.env);h.group.remove(h.pilot);var ls=[];h.group.traverse(function(o){if(o.isLight)ls.push(o);});ls.forEach(function(l){l.parent.remove(l);});h.group.traverse(function(o){if(!o.material||!o.material.name)return;if(o.material.name==='Warm ivory enamel'){o.material=o.material.clone();o.material.color=lin(0xf0f0f0);}if(o.material.name==='Marigold enamel'){o.material=o.material.clone();o.material.color=lin(0x1e3a8a);}});
    var light=K.box('Heli light',[.5,.2,.5],[0,1.2,0],new T.MeshBasicMaterial({color:0x3a6fff}),h.group);var home={x:ST.x-20+i*12,z:ST.z+ST.d/2+8};h.group.position.set(home.x,Y+.1,home.z);c.scene.add(h.group);helis.push({g:h.group,m:h,home:home,light:light,active:false,cool:2,phase:i*Math.PI});}
  for(var i=0;i<6;i++){var bm=new T.Mesh(new T.BoxGeometry(.12,.12,1.2),new T.MeshBasicMaterial({color:0xfff0a0}));bm.visible=false;c.scene.add(bm);heliBullets.push({mesh:bm,live:false,vel:new T.Vector3(),life:0});}})();
function stepHelis(dt,now){helis.forEach(function(h,i){var g=h.g;var want=wanted&&wanted.t>45&&!jailed;if(want&&!h.active){h.active=true;c.message('🚁 Police helicopters are overhead!',2500);}if(!want&&h.active){h.active=false;}
    if(h.active){var tx=P.x+Math.cos(now*.5+h.phase)*22,tz=P.z+Math.sin(now*.5+h.phase)*22,ty=Math.max(c.terrainH(P.x,P.z),P.y)+26;var dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz)||1,sp=Math.min(28,d*2);g.position.x+=dx/d*sp*dt;g.position.z+=dz/d*sp*dt;g.position.y+=(ty-g.position.y)*Math.min(1,dt*1.5);g.rotation.y=Math.atan2(dx,dz);
      h.cool-=dt;var pd=Math.hypot(P.x-g.position.x,P.z-g.position.z);if(h.cool<=0&&pd<45){h.cool=3;var b=heliBullets.find(function(q){return !q.live;});if(b){b.live=true;b.life=.5;b.mesh.visible=true;b.mesh.position.copy(g.position);var to=new T.Vector3(P.x-g.position.x,(P.y+1)-g.position.y,P.z-g.position.z).normalize();b.vel.copy(to).multiplyScalar(80);b.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),to);}c.damage(1,{x:g.position.x,y:g.position.y,z:g.position.z},'🚁 A police helicopter is shooting — get under cover!');if(c.sfxShot)c.sfxShot();}}
    else{var hx=h.home.x,hz=h.home.z,ddx=hx-g.position.x,ddz=hz-g.position.z,dd=Math.hypot(ddx,ddz);if(dd>1){g.position.x+=ddx/dd*Math.min(28*dt,dd);g.position.z+=ddz/dd*Math.min(28*dt,dd);g.position.y+=(Y+.1+(dd>8?20:0)-g.position.y)*Math.min(1,dt*1.5);}else g.position.y+=(Y+.1-g.position.y)*Math.min(1,dt*2);}
    if(h.m.rotor)h.m.rotor.rotation.y+=dt*(h.active||g.position.y>Y+1?30:0);h.light.material.color.set(Math.floor(now*6)%2?0x3a6fff:0xff3a3a);});
  heliBullets.forEach(function(b){if(!b.live)return;b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;if(b.life<=0){b.live=false;b.mesh.visible=false;}});}
// ── Stage 5: pizza places with paid delivery jobs, the park and playgrounds, and the river ferry ──
var pizzas=[],job={active:false,house:null,t:0,delivered:0,best:0},beacon=null,beaconRing=null;
(function(){beacon=new T.Mesh(new T.CylinderGeometry(1.2,2.5,160,10,1,true),new T.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));beacon.visible=false;c.scene.add(beacon);beaconRing=new T.Mesh(new T.TorusGeometry(5,.4,8,30),new T.MeshBasicMaterial({color:0xffd24a}));beaconRing.rotation.x=Math.PI/2;beaconRing.visible=false;c.scene.add(beaconRing);})();
var redM=mat(0xd25a3a),white=mat(0xf3efe4);
function pizzaPlace(x,z,i){var w=14,d=10,h=3.6;K.box('Pizza place',[w,h,d],[x,Y+h/2,z],redM);K.box('Pizza roof',[w+.6,.4,d+.6],[x,Y+h+.2,z],dark);K.box('Pizza sign',[9,1.2,.2],[x,Y+h+1.0,z+d/2+.2],white);K.box('Pizza slice',[1.4,1.4,.2],[x-5,Y+h+1.0,z+d/2+.2],mat(0xf0c060));
  // the shop is a solid block with a counter hatch on the street side; E at the hatch takes a job
  solid(x-w/2,x+w/2,Y,Y+h,z-d/2,z+d/2);K.box('Pizza hatch',[3,1.6,.2],[x,Y+1.6,z+d/2+.1],dark);K.box('Pizza counter',[3.4,.2,1],[x,Y+1.0,z+d/2+.5],wood);
  var shop={x:x,z:z,hatchX:x,hatchZ:z+d/2+1.2,i:i,name:['Pebble\'s Pizza','Mammoth Slice','Riverside Pies','Skyline Pizza'][i]};pizzas.push(shop);
  if(i%2===0){var model=window.createDogDashMotorcycle&&window.createDogDashMotorcycle(T,c.env);if(model){var g=model.group;var rider=c.buildRanger({suit:0xd25a3a,rifle:false});K.unlit(rider.group);rider.group.position.set(-.25,.63,0);rider.group.scale.setScalar(.82);rider.group.rotation.z=-.35;if(rider.limbs){rider.limbs.legs.forEach(function(l){l.rotation.z=.48;l.position.z*=2;});rider.limbs.arms.forEach(function(l){l.rotation.z=1.65;l.scale.y=1.2;});}rider.group.visible=false;g.add(rider.group);model.pilot=rider.group;
    K.box('Pizza crate',[.8,.6,.7],[-.9,.95,0],redM,g);K.box('Pizza crate lid',[.85,.1,.75],[-.9,1.28,0],white,g);var bx=x+w/2+5,bz=z+d/2+4;g.position.set(bx,Y+.06,bz);c.scene.add(g);var ls=[];g.traverse(function(o){if(o.isLight)ls.push(o);});ls.forEach(function(l){l.parent.remove(l);});
    c.V['pizzabike'+(i+2)]={kind:'motorcycle',obj:model,theta:0,v:0,name:'Pizza motorcycle '+(i/2+2),enterR:4,locked:false};}}}
pizzaPlace(-1900,1022,0);pizzaPlace(-1740,1022,1);pizzaPlace(-1340,1022,2);pizzaPlace(-1220,1022,3);
function pizzaAt(){if(P.mode!=='foot')return null;for(var i=0;i<pizzas.length;i++){var s=pizzas[i];if(Math.hypot(P.x-s.hatchX,P.z-s.hatchZ)<2.8&&P.y<Y+2)return s;}return null;}
function startJob(shop){var h=houses[Math.floor(Math.random()*houses.length)];job.active=true;job.house=h;job.t=0;job.shop=shop;beacon.visible=beaconRing.visible=true;beacon.position.set(h.x,Y+80,h.z);beaconRing.position.set(h.x,Y+.3,h.z+h.facing*(h.d/2+1.5));c.message('🍕 '+shop.name+': deliver to the house under the yellow beacon. Grab a pizza motorcycle — E at the door delivers. Faster pays more.',5000);c.chime();}
function jobDoorAt(){if(!job.active||P.mode!=='foot')return false;var h=job.house;return Math.hypot(P.x-h.x,P.z-(h.z+h.facing*(h.d/2+1.5)))<3.2&&P.y<Y+2;}
function deliver(){var fast=job.t<45;job.active=false;beacon.visible=beaconRing.visible=false;job.delivered++;var pay=fast?20:12;economy.coins+=pay;job.best=job.best?Math.min(job.best,job.t):job.t;c.message('🍕 Delivered in '+Math.round(job.t)+' s! +'+pay+' coins (total '+economy.coins+').',4000);c.chime();}
// the park: the south strip west of the river — lawn trees, benches, a pond with a fountain, two playgrounds
var PK={x1:X-W/2+20,x2:R.x-R.w/2-30,z1:C.streets[C.streets.length-1]+RW/2+4,z2:Z+D/2-10};
(function(){var trunks=[],crowns=[];for(var i=0;i<70;i++){var tx=PK.x1+10+rand(i,51)*(PK.x2-PK.x1-20),tz=PK.z1+4+rand(i,52)*(PK.z2-PK.z1-8),th=3+rand(i,53)*3;if(Math.abs(tx+1810)<22||Math.abs(tx+1640)<22||Math.abs(tx+1720)<16||Math.abs(tx-C.river2.x)<C.river2.w/2+C.river2.bank+3)continue;trunks.push({x:tx,y:Y+th*.3,z:tz,sx:.4,sy:th*.6,sz:.4});crowns.push({x:tx,y:Y+th*.3+th*.5,z:tz,sx:2+rand(i,54)*1.5,sy:th,sz:2+rand(i,54)*1.5});}
  inst('Park trunks',new T.CylinderGeometry(.5,.6,1,6),mat(0x5a3a26),trunks);inst('Park trees',new T.ConeGeometry(.5,1,7),mat(0x2f6b3a),crowns);
  var benches=[];for(var k=0;k<10;k++)if(Math.abs(PK.x1+30+k*45-C.river2.x)>C.river2.w/2+C.river2.bank+2)benches.push({x:PK.x1+30+k*45,y:Y+.45,z:PK.z1+6,sx:1.8,sy:.1,sz:.5,color:0x7a5a3a});inst('Park benches',new T.BoxGeometry(1,1,1),wallWhite,benches);
  var pond=new T.Mesh(new T.CylinderGeometry(9,9,.3,24),new T.MeshStandardMaterial({color:lin(0x7fdcff),transparent:true,opacity:.75,roughness:.2}));pond.position.set(-1720,Y+.1,(PK.z1+PK.z2)/2);c.scene.add(pond);var ft=new T.Mesh(new T.ConeGeometry(.6,2.4,10),white);ft.position.set(-1720,Y+1.3,(PK.z1+PK.z2)/2);c.scene.add(ft);
  function playground(px,pz){var pz0=pz;K.box('Sand pit',[22,.08,16],[px,Y+.04,pz0],mat(0xd9c48a));var fr=mat(0x3a6fc4),yl=mat(0xf0c030);
    // swings
    K.box('Swing beam',[6,.2,.2],[px-6,Y+2.6,pz0-4],fr);[-1,1].forEach(function(s){K.box('Swing leg',[.15,2.6,.15],[px-6+s*3,Y+1.3,pz0-4],fr);solid(px-6+s*3-.1,px-6+s*3+.1,Y,Y+2.6,pz0-4.1,pz0-3.9);});[-1.2,1.2].forEach(function(o){K.box('Swing rope',[.05,1.9,.05],[px-6+o,Y+1.6,pz0-4],dark);K.box('Swing seat',[.6,.08,.3],[px-6+o,Y+.6,pz0-4],yl);});
    // slide: a ladder, a platform and a slope you can walk up and slide down (platforms)
    K.box('Slide tower',[1.6,2.2,1.6],[px+4,Y+1.1,pz0+2],fr);flat(px+3.2,px+4.8,pz0+1.2,pz0+2.8,Y+2.2);var sl=K.box('Slide',[1.0,.12,5.2],[px+4,Y+1.1,pz0+2-.8-2.6],yl);sl.rotation.x=-Math.atan2(2.2,5.2);c.platforms.push({x1:px+3.5,x2:px+4.5,z1:pz0-4.2,z2:pz0+1.2,yAt:function(x,z){return Y+.05+2.15*Math.max(0,Math.min(1,(z-(pz0-4.2))/5.4));}});
    K.box('Slide ladder',[1.0,.12,2.4],[px+4,Y+1.1,pz0+2+.8+1.2],fr).rotation.x=Math.atan2(2.2,2.4);c.platforms.push({x1:px+3.5,x2:px+4.5,z1:pz0+2.8,z2:pz0+5.2,yAt:function(x,z){return Y+.05+2.15*Math.max(0,Math.min(1,((pz0+5.2)-z)/2.4));}});
    // roundabout and a seesaw
    var ra=new T.Mesh(new T.CylinderGeometry(1.8,1.8,.15,16),yl);ra.position.set(px-1,Y+.4,pz0+5);c.scene.add(ra);K.box('Seesaw',[4,.12,.4],[px+8,Y+.8,pz0-3],yl).rotation.z=.2;K.box('Seesaw pivot',[.3,.6,.4],[px+8,Y+.35,pz0-3],fr);}
  playground(-1810,(PK.z1+PK.z2)/2);playground(-1640,(PK.z1+PK.z2)/2);
  window.createHarborSign&&window.createHarborSign(c,'PEBBLE HEIGHTS PARK · two playgrounds, a pond, seventy trees · the ferry jetty is at the river end',PK.x1+10,PK.z1+2,{width:4});})();
// the river ferry: shuttles between a north jetty and a south jetty on the west bank; a moving deck you walk onto
var ferry={group:new T.Group(),z1:1100,z2:1560,x:R.x-R.w/2+6,dir:1,wait:6,speed:4};
(function(){var g=ferry.group,hull=mat(0x2b4a6a),deckM=mat(0x9a8a6a);K.box('Ferry hull',[6,1.4,12],[0,-.2,0],hull,g);K.box('Ferry deck',[6,.2,12],[0,.5,0],deckM,g);K.box('Ferry cabin',[3,2.2,3],[0,1.7,-3.5],hull,g);K.box('Ferry funnel',[.6,1.6,.6],[0,3.6,-3.5],dark,g);
  K.box('Ferry rail',[.1,1,12],[2.95,1.1,0],steel,g);c.colliders.push({frame:g,x1:2.85,x2:3.05,y1:.6,y2:1.8,z1:-6,z2:6});   // the west side (toward the jetties) stays open for boardingK.box('Ferry rail',[6,1,.1],[0,1.1,6],steel,g);c.colliders.push({frame:g,x1:-3,x2:3,y1:.6,y2:1.8,z1:5.9,z2:6.1});K.box('Ferry rail',[6,1,.1],[0,1.1,-6],steel,g);c.colliders.push({frame:g,x1:-3,x2:3,y1:.6,y2:1.8,z1:-6.1,z2:-5.9});
  c.platforms.push({frame:g,x1:-3,x2:3,z1:-6,z2:6,yAt:function(){return .6;}});g.position.set(ferry.x,0,ferry.z1);c.scene.add(g);
  // jetties: a ramp down the bank (8 m over 16 m) to a pier at water level, level with the ferry deck (.6)
  [ferry.z1,ferry.z2].forEach(function(jz){var bx=R.x-R.w/2,rampX1=bx-20,rampX2=bx-4;K.box('Jetty ramp',[16.6,.3,3],[(rampX1+rampX2)/2,Y/2+.3,jz],wood).rotation.z=Math.atan2(Y-.6,16);c.platforms.push({x1:rampX1-.6,x2:rampX2,z1:jz-1.5,z2:jz+1.5,yAt:function(x){return Y+.02-(Y-.58)*Math.max(0,Math.min(1,(x-rampX1)/16));}});
    K.box('Jetty',[8,.3,3],[bx-.5,.45,jz],wood);flat(rampX2-.5,bx+3.5,jz-1.5,jz+1.5,.6);[-1,1].forEach(function(s){K.box('Jetty rail',[8,.8,.08],[bx-.5,1.0,jz+s*1.5],steel);solid(rampX2,bx+3.5,.6,1.5,jz+s*1.5-.08,jz+s*1.5+.08);K.box('Ramp rail',[16.6,.8,.08],[(rampX1+rampX2)/2,Y/2+.9,jz+s*1.5],steel).rotation.z=Math.atan2(Y-.6,16);solid(rampX1,rampX2,0,Y+1.5,jz+s*1.5-.08,jz+s*1.5+.08);});
    for(var k=0;k<3;k++){var pile=new T.Mesh(new T.CylinderGeometry(.25,.25,5,8),wood);pile.position.set(bx-3+k*3,-1.8,jz+1.6);c.scene.add(pile);}
    K.box('Jetty sign',[.1,.8,2],[rampX1-1,Y+1.3,jz],paint);});
  window.createHarborSign&&window.createHarborSign(c,'RIVER FERRY · walk down the jetty ramp and step aboard when it docks · it sails between the park and the north jetty',R.x-R.w/2-24,ferry.z1-4,{width:3.8});})();
function onFerry(){var g=ferry.group;return P.mode==='foot'&&Math.abs(P.x-g.position.x)<3.2&&Math.abs(P.z-g.position.z)<6.2&&Math.abs(P.y-(g.position.y+.6))<1.5;}
function stepFerry(dt){var g=ferry.group;if(ferry.wait>0){ferry.wait-=dt;return;}var target=ferry.dir>0?ferry.z2:ferry.z1,dz=target-g.position.z,step=Math.sign(dz)*Math.min(Math.abs(dz),ferry.speed*dt);var riding=onFerry();g.position.z+=step;g.position.y=Math.sin(c.clock()*1.5)*.05;
  // a walking passenger is carried along with the deck (nothing else in the game moves a walker with a platform)
  if(riding){P.z+=step;c.player.group.position.z=P.z;}
  if(Math.abs(target-g.position.z)<.01){g.position.z=target;ferry.dir*=-1;ferry.wait=8;c.message(ferry.dir>0?'⛴ North jetty. The ferry sails for the park in a moment.':'⛴ Park jetty. The ferry sails north in a moment.',2500);}}
function inside(){return Math.abs(P.x-X)<W/2+C.shore+40&&Math.abs(P.z-Z)<D/2+C.shore+40&&P.y<200;}
var introShown=false;
function update(dt){stepLifts(dt);stepPolice(dt,c.clock());stepHeist(dt);stepFerry(dt);stepTickets(dt);stepJail(dt);stepHelis(dt,c.clock());if(job.active){job.t+=dt;beacon.material.opacity=.25+Math.sin(c.clock()*3)*.12;beaconRing.scale.setScalar(1+Math.sin(c.clock()*3)*.15);}if(!inside())return;var now=c.clock();stepCars(dt);stepPeople(dt,now);if(!introShown&&P.mode==='foot'){introShown=true;c.message('Pebble Heights. A hundred houses you can walk into west of the river, twenty skyscrapers east of it — their glass lifts are on the south faces (E up a floor, R down).',7000);}}
function hud(){if(!inside())return false;var h=houseAt(),t=towerAt();if(jailed){var elJ=document.getElementById('interaction');elJ.textContent=jail.called?'📞 A friend is on the way ('+Math.max(0,Math.round(20-(jail.t-jail.called)))+' s) · or hold E at the door to work the loose bar':'🔒 JAIL · hold E at the cell door to work the loose bar ('+Math.round((jail.work||0)/6*100)+'%) · or press F to call a friend';elJ.style.display='block';document.getElementById('journey-title').textContent='Pebble Heights · 🔒 JAIL';return true;}document.getElementById('journey-title').textContent='Pebble Heights'+(jailed?' · 🔒 JAIL — hold E on the door to work the loose bar':'')+(wanted?' · 🚨 WANTED '+Math.round(wanted.t)+' s':'')+(ticket&&!ticket.paid&&!ticket.ran?' · 🚔 PULLED OVER':'')+(jailed&&jail.called?' · 📞 friend on the way':'')+(h?' · '+h.name:t?' · '+t.name+(floorOf(t)?' · floor '+floorOf(t):' · lobby'):Math.abs(P.x-R.x)<R.w/2+4&&P.y<Y?' · the river':' · the new city')+(economy.coins||economy.loot?' · 🪙 '+economy.coins+(economy.loot?' (+'+economy.loot+' loot)':''):'');
  var a=action(),el=document.getElementById('interaction');if(a){el.textContent=a.text;el.style.display='block';return true;}return false;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},driveH:bridgeH,deckH:bridgeH,inside:inside,bridge:{x1:bx1,x2:bx2,z1:bz1,z2:bz2,y:deckY},houses:houses,towers:towers,lifts:lifts,ride:ride,liftFloor:liftFloor,houseAt:houseAt,towerAt:towerAt,roads:roads,cars:cars,people:people,banks:banks,police:police,economy:economy,pizzas:pizzas,job:job,startJob:startJob,ferry:ferry,ticket:function(){return ticket;},jailed:function(){return jailed;},sendToJail:sendToJail,payTicket:payTicket,helis:helis,jail:JAIL,wanted:function(){return wanted;},heist:function(){return heist;},endWanted:endWanted,startWanted:startWanted,
  save:function(){return {coins:economy.coins,heists:economy.heists,escapes:economy.escapes,busts:economy.busts,breakouts:economy.breakouts||0,jailed:jailed,delivered:job.delivered,robbed:banks.map(function(b){return b.robbed;})};},restore:function(s){if(!s)return;economy.coins=s.coins||0;economy.breakouts=s.breakouts||0;job.delivered=s.delivered||0;if(s.jailed)sendToJail();economy.heists=s.heists||0;economy.escapes=s.escapes||0;economy.busts=s.busts||0;(s.robbed||[]).forEach(function(r,i){if(r&&banks[i]){banks[i].robbed=true;banks[i].door.position.x+=3.2;banks[i].door.rotation.y=-1.3;}});}};
};

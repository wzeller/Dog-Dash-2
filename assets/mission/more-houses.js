/* More houses — dictated through the bug box from a helicopter over Pebble Heights: "can we make there be 200 more houses".
   Pebble Heights' blocks had houses only along their streets, with empty middles. Created last (after the rally, the mansion and
   everything else has built its walls), this runs little lanes east–west through each block's middle and lines them with houses —
   the same enterable house as the first hundred (a door you walk through, a living room, a bedroom) — skipping anywhere already
   taken. Exactly 200 are added. */
window.createMoreHouses=function(c){
'use strict';
var T=c.THREE,K=c.kit,C=window.MEGA_CITY,Y=C.y,RW=C.roadW,B=C.bridge,WANT=200,houses=[],lanes=[];
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
function solid(x1,x2,y1,y2,z1,z2){c.colliders.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),y1:y1,y2:y2,z1:Math.min(z1,z2),z2:Math.max(z1,z2)});}
function flat(x1,x2,z1,z2,y){c.platforms.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),yAt:function(){return y;}});}
var PALETTE=[0xf2e6d0,0xe8c9a0,0xc9d9e8,0xd9e8c9,0xf0d0d0,0xe0d8f0,0xf5f0c8,0xd0e8e0],ROOFS=[0xb5483a,0x5a6a7a,0x3a6a4a,0x8a5a3a,0x4a4a6a,0xa06a3a];
var wallItems=[],floorItems=[],doorItems=[],windowItems=[],bedItems=[],tableItems=[],roofMats=[],laneItems=[];
// anything already standing (walls, rally stands, mansion hedges, banks, towers…) or reserved (the rally oval, the park) is off limits
var reserved=[];if(window.RALLY){var R=window.RALLY;reserved.push({x1:R.x-R.w/2-12,x2:R.x+R.w/2+12,z1:R.z-R.d/2-12,z2:R.z+R.d/2+22});}if(window.MEGA_MANSION){var M=window.MEGA_MANSION;reserved.push({x1:M.x-M.grounds.w/2-4,x2:M.x+M.grounds.w/2+30,z1:M.z-M.grounds.d/2-4,z2:M.z+M.grounds.d/2+4});}
function taken(x1,x2,z1,z2){for(var i=0;i<reserved.length;i++){var r=reserved[i];if(x2>r.x1&&x1<r.x2&&z2>r.z1&&z1<r.z2)return true;}for(var i=0;i<c.colliders.length;i++){var k=c.colliders[i];if(k.frame)continue;if(k.x2>x1&&k.x1<x2&&k.z2>z1&&k.z1<z2&&k.y2>Y+.2&&k.y1<Y+4)return true;}for(var i=0;i<c.platforms.length;i++){var p=c.platforms[i];if(p.frame||p.x1<-1e8)continue;if(p.x2>x1&&p.x1<x2&&p.z2>z1&&p.z1<z2){var py=p.yAt((x1+x2)/2,(z1+z2)/2);if(py>Y+.3)return true;}}if(c.terrainH((x1+x2)/2,(z1+z2)/2)<Y-.5)return true;return false;}
function house(x,z,facing,i){var w=12,d=10,h=3.4,t=.3,col=PALETTE[i%PALETTE.length],roofCol=ROOFS[(i*5)%ROOFS.length],fy=Y+.06,dz=z+facing*(d/2);
  houses.push({x:x,z:z,w:w,d:d,facing:facing,i:i,door:{x:x,z:dz+facing*2},inside:{x:x,z:z+facing*2}});
  floorItems.push({x:x,y:fy-.03,z:z,sx:w-.2,sy:.06,sz:d-.2,color:0x6a5a4a});flat(x-w/2,x+w/2,z-d/2,z+d/2,fy);
  wallItems.push({x:x,y:Y+h/2,z:z-facing*(d/2),sx:w,sy:h,sz:t,color:col});solid(x-w/2,x+w/2,Y,Y+h,z-facing*(d/2)-t/2,z-facing*(d/2)+t/2);
  var seg=(w-1.8)/2;[-1,1].forEach(function(s){var sx=x+s*(.9+seg/2);wallItems.push({x:sx,y:Y+h/2,z:dz,sx:seg,sy:h,sz:t,color:col});solid(sx-seg/2,sx+seg/2,Y,Y+h,dz-t/2,dz+t/2);});
  wallItems.push({x:x,y:Y+h-.35,z:dz,sx:2.0,sy:.7,sz:t,color:col});doorItems.push({x:x,y:Y+1.1,z:dz+facing*.2,sx:1.6,sy:2.2,sz:.08,color:0x5a3a22});
  [-1,1].forEach(function(s){wallItems.push({x:x+s*w/2,y:Y+h/2,z:z,sx:t,sy:h,sz:d,color:col});solid(x+s*w/2-t/2,x+s*w/2+t/2,Y,Y+h,z-d/2,z+d/2);windowItems.push({x:x+s*3.6,y:Y+1.9,z:dz+facing*.2,sx:1.4,sy:1.1,sz:.08});});
  var pz=z-facing*1.2;[-1,1].forEach(function(s){var pw=(w-1.2)/2-.3,px=x+s*(.6+pw/2);wallItems.push({x:px,y:Y+h/2-.1,z:pz,sx:pw,sy:h-.2,sz:.2,color:0xf3efe4});solid(px-pw/2,px+pw/2,Y,Y+h-.2,pz-.1,pz+.1);});
  bedItems.push({x:x-3,y:Y+.35,z:z-facing*3.2,sx:2.2,sy:.5,sz:1.4,color:[0xd94a4a,0x3a6fc4,0x3a8a4a,0xd9a24a][i%4]});tableItems.push({x:x+2.5,y:Y+.45,z:z+facing*2.2,sx:1.6,sy:.08,sz:.9,color:0x7a5a3a});
  [-1,1].forEach(function(s){var m=new T.Matrix4().compose(new T.Vector3(x,Y+h+1.0,z+s*d/4),new T.Quaternion().setFromEuler(new T.Euler(s*Math.atan2(2.1,d/2+.4),0,0)),new T.Vector3(w+.8,.22,Math.hypot(d/2+.4,2.1)));roofMats.push({matrix:m,color:roofCol});});wallItems.push({x:x,y:Y+h+.9,z:z,sx:w,sy:1.8,sz:.2,color:col});}
// blocks between the avenues and the streets: lanes through their middles, four houses a side, until 200 are built
(function(){var n=0;for(var cI=0;cI<C.avenues.length-1&&n<WANT;cI++)for(var rI=0;rI<C.streets.length-1&&n<WANT;rI++){var kx1=C.avenues[cI]+RW/2+2,kx2=C.avenues[cI+1]-RW/2-2,kz1=C.streets[rI]+(C.streets[rI]===B.z?B.w/2:RW/2)+2,kz2=C.streets[rI+1]-(C.streets[rI+1]===B.z?B.w/2:RW/2)-2;
  var iz1=kz1+13,iz2=kz2-13;for(var L=iz1+13;L+13<=iz2&&n<WANT;L+=30){var rowsOk=0,placed=[];[-1,1].forEach(function(side){for(var k=0;k<4;k++){var hx=kx1+12+k*((kx2-kx1-24)/3),hz=L+side*8,facing=-side;if(taken(hx-6.5,hx+6.5,hz-5.5,hz+5.5))continue;placed.push([hx,hz,facing]);}});
    if(!placed.length)continue;var R2=C.river2,segs=[[kx1+2,kx2-2]];if(R2&&R2.x>kx1&&R2.x<kx2){var hb=R2.w/2+R2.bank;segs=[[kx1+2,R2.x-hb],[R2.x+hb,kx2-2]];}segs.forEach(function(sg){if(sg[1]-sg[0]>2)laneItems.push({x:(sg[0]+sg[1])/2,y:Y+.04,z:L,sx:sg[1]-sg[0],sy:.06,sz:5,color:0x8c8a84});});lanes.push({x1:kx1+2,x2:kx2-2,z:L});placed.forEach(function(p){if(n<WANT){house(p[0],p[1],p[2],100+n);n++;}});}}})();
function inst(name,items,m){if(!items.length)return;var mesh=K.instanced(name,new T.BoxGeometry(1,1,1),m,items);mesh.castShadow=mesh.receiveShadow=true;return mesh;}
var white=mat(0xffffff),glass=new T.MeshStandardMaterial({color:lin(0x9fd3ff),transparent:true,opacity:.5,roughness:.1});
inst('Lane paving',laneItems,white);inst('House walls',wallItems,white);inst('House floors',floorItems,white);inst('House doors',doorItems,white);inst('House windows',windowItems,glass);inst('House beds',bedItems,white);inst('House tables',tableItems,white);
(function(){if(!roofMats.length)return;var m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0xffffff),roofMats.length);roofMats.forEach(function(r,i){m.setMatrixAt(i,r.matrix);m.setColorAt(i,new T.Color(r.color).convertSRGBToLinear());});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.name='House roofs';m.castShadow=true;m.frustumCulled=false;c.scene.add(m);})();
return {houses:houses,lanes:lanes};
};

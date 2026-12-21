/* A thousand horses on home island — dictated through the bug box: "can we have 10 hundred horses running around on home base island."
   Every horse is an instance of seven box parts (body, head, neck, tail, four legs are two instanced meshes), so the whole herd is
   nine draw calls. They live in herds of about twenty-five with a leader each, graze, trot between spots on open ground, keep off
   water, cliffs and buildings, and bolt when you come within twelve metres. */
window.HORSES={count:1000,herds:40,flee:12,island:{x:0,z:0,r:470}};
window.createHomeHorses=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,H=window.HORSES,N=H.count;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
var COATS=[0x5a3a22,0x3a2a1c,0x8a6a48,0xc9b49a,0x2a2320,0xb07a4a,0xe8e0d6,0x7a5a3a];
// ── where a horse may stand: open, fairly level, dry, and not inside anything ──
function okSpot(x,z){var h=c.terrainH(x,z);if(h<2.5||h>45)return false;var slope=Math.abs(c.terrainH(x+2,z)-c.terrainH(x-2,z))/4+Math.abs(c.terrainH(x,z+2)-c.terrainH(x,z-2))/4;if(slope>.35)return false;if(Math.hypot(x,z)<75)return false;if(Math.hypot(x+145,z-140)<65)return false;if(Math.abs(x+28)<62&&Math.abs(z-220)<86)return false;if(Math.hypot(x-86,z-164)<50)return false;var pt={x:x,z:z};if(c.collide(pt,1.6,h+.2,h+1.8))return false;return true;}
var spots=[];for(var i=0;i<60000&&spots.length<N;i++){var x=(rand(i,1)-.5)*2*H.island.r,z=(rand(i,2)-.5)*2*H.island.r;if(Math.hypot(x,z)>H.island.r)continue;if(okSpot(x,z))spots.push([x,z]);}
// ── the herd ──
var horses=[],herds=[];for(var hI=0;hI<H.herds;hI++){var anchor=spots[Math.floor(rand(hI,5)*spots.length)]||[100,100];herds.push({x:anchor[0],z:anchor[1],tx:anchor[0],tz:anchor[1],t:rand(hI,6)*8});}
for(var i=0;i<N;i++){var herd=herds[i%H.herds],base=spots[i%spots.length]||[herd.x,herd.z];var sp=[herd.x+(rand(i,7)-.5)*26,herd.z+(rand(i,8)-.5)*26];if(!okSpot(sp[0],sp[1]))sp=base;horses.push({x:sp[0],z:sp[1],y:c.terrainH(sp[0],sp[1]),theta:rand(i,9)*6.28,speed:0,herd:herd,gait:0,scale:.85+rand(i,10)*.3,flee:0,coat:COATS[i%COATS.length],wait:rand(i,11)*6});}
// ── instanced parts ──
var parts={},tmp=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),scl=new T.Vector3(),euler=new T.Euler();
function part(name,w,h,d,colour){var m=new T.InstancedMesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:lin(colour),roughness:.85}),N);m.name=name;m.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,20,0),H.island.r+60);m.castShadow=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);c.scene.add(m);parts[name]=m;return m;}
var body=part('Horse body',1.7,.8,.65,0xffffff),neck=part('Horse neck',.55,.7,.35,0xffffff),head=part('Horse head',.6,.35,.3,0xffffff),mane=part('Horse mane',.5,.3,.12,0x2a2320),tail=part('Horse tail',.15,.7,.15,0x2a2320),legF=part('Horse front legs',.14,.75,.5,0xffffff),legB=part('Horse back legs',.14,.75,.5,0xffffff);
[body,neck,head,legF,legB].forEach(function(m){for(var i=0;i<N;i++)m.setColorAt(i,lin(horses[i].coat));m.instanceColor.needsUpdate=true;});
function place(m,i,h,lx,ly,lz,rx,ry,rz){euler.set(rx||0,h.theta+(ry||0),rz||0,'YXZ');q.setFromEuler(euler);var cs=Math.cos(h.theta),sn=Math.sin(h.theta);pos.set(h.x+(lx*cs+lz*sn)*h.scale,h.y+ly*h.scale,h.z+(-lx*sn+lz*cs)*h.scale);scl.set(h.scale,h.scale,h.scale);tmp.compose(pos,q,scl);m.setMatrixAt(i,tmp);}
function draw(i,now){var h=horses[i],g=h.gait,bob=Math.sin(g*2)*.04*(h.speed>.5?1:0),swing=Math.sin(g)*Math.min(.7,h.speed*.35);
  place(body,i,h,0,1.15+bob,0);place(neck,i,h,.95,1.45+bob,0,0,0,-.5);place(head,i,h,1.3,1.75+bob,0);place(mane,i,h,.85,1.75+bob,0,0,0,-.5);place(tail,i,h,-.95,1.05+bob,0,0,0,.35);
  place(legF,i,h,.6,.55,0,0,0,swing);place(legB,i,h,-.6,.55,0,0,0,-swing);}
for(var i=0;i<N;i++)draw(i,0);Object.keys(parts).forEach(function(k){parts[k].instanceMatrix.needsUpdate=true;});
// ── behaviour: herd leaders pick grazing spots; horses drift toward their herd, wander, bolt from you ──
var cursor=0;
function update(dt){var now=c.clock();if(Math.hypot(P.x,P.z)>H.island.r+120||P.y>200)return;
  herds.forEach(function(hd){hd.t-=dt;if(hd.t<=0){hd.t=10+Math.random()*18;for(var k=0;k<8;k++){var tx=hd.x+(Math.random()-.5)*120,tz=hd.z+(Math.random()-.5)*120;if(Math.hypot(tx,tz)<H.island.r-20&&okSpot(tx,tz)){hd.tx=tx;hd.tz=tz;break;}}}var dx=hd.tx-hd.x,dz=hd.tz-hd.z,d=Math.hypot(dx,dz);if(d>1){hd.x+=dx/d*Math.min(d,1.2*dt);hd.z+=dz/d*Math.min(d,1.2*dt);}});
  // steering decisions for a slice of the herd each frame; everyone moves every frame
  var slice=Math.ceil(N/8);for(var s=0;s<slice;s++){var i=(cursor+s)%N,h=horses[i];var pdx=P.x-h.x,pdz=P.z-h.z,pd=Math.hypot(pdx,pdz);
    if(pd<H.flee){h.flee=2.5+Math.random()*2;h.theta=Math.atan2(-(-pdz),-pdx);}
    if(h.flee<=0){var hd=h.herd,dx=hd.x-h.x,dz=hd.z-h.z,d=Math.hypot(dx,dz);h.wait-=dt*8;if(d>22){h.theta=Math.atan2(-dz,dx)+(Math.random()-.5)*.6;h.target=2.2;}else if(h.wait<=0){h.wait=4+Math.random()*10;if(Math.random()<.5){h.theta=Math.random()*6.28;h.target=1.4+Math.random()*.8;}else h.target=0;}}}
  cursor=(cursor+slice)%N;
  for(var i=0;i<N;i++){var h=horses[i];if(h.flee>0){h.flee-=dt;h.target=7.5;if(h.flee<=0)h.target=0;}var want=h.target||0;h.speed+=(want-h.speed)*Math.min(1,dt*3);
    if(h.speed>.05){var nx=h.x+Math.cos(h.theta)*h.speed*dt,nz=h.z-Math.sin(h.theta)*h.speed*dt;var nh=c.terrainH(nx,nz);if(nh<2.5||Math.abs(nh-h.y)>h.speed*dt*.9+.3||Math.hypot(nx,nz)>H.island.r-5){if(h.flee>0){h.theta+=(Math.random()<.5?1:-1)*Math.PI/2;}else{h.theta+=Math.PI*.7+(Math.random()-.5);h.speed*=.3;}}else{h.x=nx;h.z=nz;h.y=nh;}h.gait+=dt*(4+h.speed*1.6);}
    draw(i,now);}
  Object.keys(parts).forEach(function(k){parts[k].instanceMatrix.needsUpdate=true;});}
window.createHarborSign(c,'A THOUSAND HORSES live on this island · they bolt when you get close · a thousand, count them',120,60,{width:4.5});
function hud(){if(P.mode!=='foot')return false;var nearest=1e9;for(var i=0;i<N;i+=1){var d=Math.hypot(horses[i].x-P.x,horses[i].z-P.z);if(d<nearest)nearest=d;}if(nearest>6)return false;document.getElementById('friend-mood').textContent='🐴 Horses nearby · they bolt if you rush them';return false;}
return {update:update,hud:hud,horses:horses,herds:herds,spots:spots,count:N};
};

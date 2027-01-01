/* Suspension bridges that join Mammoth Isle, the home island and Colossus Isle into one road network. */
window.ISLAND_BRIDGES=[
  {id:'mammoth',name:'Mammoth Bridge',a:{x:-1034,z:300},b:{x:-338,z:66},signA:'Bridge to Pebble Cove',signB:'Bridge to Mammoth Isle'},
  {id:'colossus',name:'Colossus Bridge',a:{x:14,z:372},b:{x:492,z:712},signA:'Bridge to Colossus Isle',signB:'Bridge to Pebble Cove'},
  {id:'alliance',name:'Alliance Bridge',a:{x:152,z:-300},b:{x:600,z:-740},signA:'Bridge to Alliance Isle',signB:'Bridge to Pebble Cove'}];
// Bridgeheads on the home island are levelled so each span lands on solid, connected ground.
window.EXTRA_FLATS=(window.EXTRA_FLATS||[]).concat([{x:-312,z:66,w:60,d:46,y:5,blend:22},{x:8,z:350,w:46,d:44,y:5,blend:22},{x:146,z:-296,w:52,d:52,y:8,blend:24}]);
window.createIslandBridges=function(c){
'use strict';
var T=c.THREE,K=c.kit,W=5.5,RISE=10,bridges=[];
var deckMat=K.mat(0xc9ced6,{roughness:.9}),railMat=K.mat(0x398b90,{metalness:.3,roughness:.5}),towerMat=K.mat(0xe8742c,{roughness:.55}),cableMat=K.mat(0xede6cf),pierMat=K.mat(0x8f95a3),lampMat=new T.MeshStandardMaterial({color:0xffe6b0,emissive:0xffd08a,emissiveIntensity:1.4}),lineMat=K.mat(0xffe0b0);
window.ISLAND_BRIDGES.forEach(function(def){
  var a=def.a,b=def.b,L=Math.hypot(b.x-a.x,b.z-a.z),ya=c.terrainH(a.x,a.z),yb=c.terrainH(b.x,b.z),g=new T.Group();g.name=def.name;g.position.set(a.x,0,a.z);g.rotation.y=Math.atan2(-(b.z-a.z),b.x-a.x);c.scene.add(g);
  var rise=Math.min(RISE,L*.07);   // short spans stay nearly flat; a full hump on an 18 m bridge would be a wall
  function deckY(l){var t=Math.max(0,Math.min(1,l/L));return ya+(yb-ya)*t+rise*Math.sin(Math.PI*t);}
  function set(name,items,material){var m=K.instanced(name,new T.BoxGeometry(1,1,1),material,items,g);m.frustumCulled=false;return m;}
  function slab(l1,l2,y1,y2,z,h,d){var len=Math.hypot(l2-l1,y2-y1);return {x:(l1+l2)/2,y:(y1+y2)/2,z:z,rz:Math.atan2(y2-y1,l2-l1),sx:len+.08,sy:h,sz:d};}
  var deck=[],lines=[],posts=[],rails=[],piers=[],towers=[],cables=[],lampPosts=[],lamps=[],step=6;
  for(var l=0;l<L;l+=step){var l2=Math.min(L,l+step),y1=deckY(l),y2=deckY(l2);deck.push(slab(l,l2,y1-.3,y2-.3,0,.6,W*2+.6));if(Math.round(l/step)%2===0)lines.push(slab(l,l2,y1+.02,y2+.02,0,.04,.3));
    [-1,1].forEach(function(s){posts.push({x:l,y:y1+.55,z:s*(W+.1),sx:.18,sy:1.1,sz:.18});rails.push(slab(l,l2,y1+1.1,y2+1.1,s*(W+.1),.12,.12));rails.push(slab(l,l2,y1+.6,y2+.6,s*(W+.1),.08,.08));});}
  for(var l=48;l<L-30;l+=54){var top=deckY(l)-.6;piers.push({x:l,y:(top-14)/2,z:0,sx:3.2,sy:top+14,sz:W*2-2});c.colliders.push({frame:g,x1:l-1.6,x2:l+1.6,y1:-14,y2:top,z1:-W+1,z2:W-1});}
  [.3,.7].forEach(function(t){var l=L*t,y=deckY(l),h=32;[-1,1].forEach(function(s){towers.push({x:l,y:y-6+h/2,z:s*(W+1.3),sx:1.8,sy:h+6,sz:1.8});c.colliders.push({frame:g,x1:l-.9,x2:l+.9,y1:-14,y2:y+h,z1:s*(W+1.3)-.9,z2:s*(W+1.3)+.9});
      for(var k=1;k<=5;k++)[-1,1].forEach(function(dir){var end=l+dir*k*22;if(end<4||end>L-4)return;cables.push(slab(Math.min(l,end),Math.max(l,end),dir<0?deckY(end)+1.1:y+h-.6,dir<0?y+h-.6:deckY(end)+1.1,s*(W+.25),.16,.16));});});
    towers.push({x:l,y:y+h-1.2,z:0,sx:1.6,sy:1.6,sz:W*2+4.4});towers.push({x:l,y:y+h*.55,z:0,sx:1.2,sy:1.2,sz:W*2+4.4});});
  for(var l=18;l<L-10;l+=36){var s=Math.round(l/36)%2?1:-1,y=deckY(l);lampPosts.push({x:l,y:y+2.4,z:s*(W+.1),sx:.16,sy:3.8,sz:.16});lamps.push({x:l,y:y+4.4,z:s*(W-.35),sx:.6,sy:.35,sz:1.1});}
  set(def.name+' deck',deck,deckMat);set(def.name+' centre line',lines,lineMat);set(def.name+' rail posts',posts,railMat);set(def.name+' rails',rails,railMat);set(def.name+' piers',piers,pierMat);set(def.name+' towers',towers,towerMat);set(def.name+' cables',cables,cableMat);set(def.name+' lamp posts',lampPosts,railMat);set(def.name+' lamps',lamps,lampMat);
  c.platforms.push({frame:g,x1:0,x2:L,z1:-W,z2:W,yAt:function(lx){return deckY(lx);}});
  for(var l=0;l<L;l+=12){var l2=Math.min(L,l+12),lo=Math.min(deckY(l),deckY(l2)),hi=Math.max(deckY(l),deckY(l2));[-1,1].forEach(function(s){c.colliders.push({frame:g,x1:l,x2:l2,y1:lo-.4,y2:hi+1.3,z1:s*(W+.1)-.12,z2:s*(W+.1)+.12});});}
  var dx=(b.x-a.x)/L,dz=(b.z-a.z)/L;window.createHarborSign(c,def.signA,a.x-dz*9-dx*4,a.z+dx*9-dz*4,{width:5});window.createHarborSign(c,def.signB,b.x-dz*9+dx*4,b.z+dx*9+dz*4,{width:5});
  bridges.push({def:def,group:g,L:L,deckY:deckY,a:a,b:b,cos:Math.cos(g.rotation.y),sin:Math.sin(g.rotation.y)});
});
function driveH(x,z,y){for(var i=0;i<bridges.length;i++){var q=bridges[i],dx=x-q.a.x,dz=z-q.a.z,lx=dx*q.cos-dz*q.sin,lz=dx*q.sin+dz*q.cos;if(lx>=0&&lx<=q.L&&Math.abs(lz)<=W){var dy=q.deckY(lx);if(y!==undefined&&y!==null&&y<dy-4)continue;   /* driving under the bridge: the ground, not the deck (a truck flipped there) */return Math.max(dy,c.terrainH(x,z));}}return null;}
return {driveH:driveH,bridges:bridges};
};

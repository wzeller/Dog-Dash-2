/* Dungeon Islands — from the hand-drawn map and its key (D = dungeon, SD = super dungeon). Three islands in a north–south chain
   joined by bridges lined with bombs (B) and death traps (X); helipads (H) with flyable helicopters on the north and south isles;
   gnardog guards (G) on patrol; two rows of kennels on the middle isle with kennel hounds; dungeons dug under stone gatehouses with
   guards, caged pups and treasure; the super dungeon in the south with three rooms and the Dungeon Keeper; side bridges to portal
   islets "to Castle Island" and "to Killer Islands", and one more off the south tip that goes home. */
window.DUNGEON={x:1800,z:2450,rx:420,rz:800,y:9,
  isles:[{id:'north',name:'Gatehouse Isle',dx:0,dz:-380,rx:150,rz:115,y:9},{id:'centre',name:'Kennel Isle',dx:0,dz:0,rx:190,rz:150,y:8},{id:'south',name:'Keeper\'s Isle',dx:40,dz:430,rx:235,rz:230,y:9},
    {id:'west',name:'Castle Portal Islet',dx:-300,dz:-20,rx:48,rz:48,y:8},{id:'east',name:'Killer Portal Islet',dx:330,dz:10,rx:48,rz:48,y:8},{id:'tail',name:'Home Portal Islet',dx:150,dz:720,rx:42,rz:42,y:8}],
  dungeons:[{id:'d1',name:'North Dungeon',dx:40,dz:-360,w:24,d:18,depth:7,rooms:1,facing:1},{id:'d2',name:'Keep Dungeon',dx:-20,dz:470,w:24,d:18,depth:7,rooms:1,facing:1},{id:'sd',name:'SUPER DUNGEON',dx:110,dz:400,w:22,d:16,depth:8,rooms:3,facing:-1}],
  pads:[{dx:-70,dz:-400},{dx:170,dz:470}],kennels:{dx:-60,dz:-40,rows:2,count:6},tower:{dx:110,dz:40},
  portals:{castle:{dx:-300,dz:-20},killer:{dx:330,dz:10},home:{dx:150,dz:720}},kiosk:{dx:-80,dz:-310}};
(function(){var D=window.DUNGEON;function w(o){o.x=D.x+o.dx;o.z=D.z+o.dz;return o;}D.isles.forEach(w);D.dungeons.forEach(w);D.pads.forEach(w);w(D.kennels);w(D.tower);Object.keys(D.portals).forEach(function(k){w(D.portals[k]);});w(D.kiosk);
  var I={};D.isles.forEach(function(i){I[i.id]=i;});D.I=I;
  // each dungeon: a footprint rect (the room, or rooms in a row along x) and a stair rect leading down to it on the facing side
  D.dungeons.forEach(function(g){var len=g.w*g.rooms;g.x1=g.x-len/2;g.x2=g.x+len/2;g.z1=g.z-g.d/2;g.z2=g.z+g.d/2;g.len=len;g.stair={x1:g.x-3,x2:g.x+3,z1:g.facing>0?g.z2:g.z1-10,z2:g.facing>0?g.z2+10:g.z1};g.floorY=g.y1=null;});
  window.MONORAIL&&window.MONORAIL.stations.push({id:'dungeon',name:'Dungeon Islands',x:D.kiosk.x,z:D.kiosk.z});
  function edge(i,ax,az){var m=.8/Math.hypot(ax,az);return {x:i.x+ax*m*i.rx,z:i.z+az*m*i.rz,y:i.y};}
  var ends=[[edge(I.north,.05,1),edge(I.centre,.05,-1)],[edge(I.centre,.1,1),edge(I.south,-.1,-1)],[edge(I.centre,-1,-.1),edge(I.west,1,0)],[edge(I.centre,1,.05),edge(I.east,-1,0)],[edge(I.south,.45,1),edge(I.tail,-.6,-1)]];
  D.flats=[];ends.forEach(function(e){D.flats.push(e[0],e[1]);});D.ends=ends;
  window.ISLAND_BRIDGES=(window.ISLAND_BRIDGES||[]).concat([
    {id:'dungeonNC',name:'Gatehouse Bridge',a:ends[0][0],b:ends[0][1],signA:'Bridge to Kennel Isle · bombs on the deck',signB:'Bridge to Gatehouse Isle'},
    {id:'dungeonCS',name:'Keeper\'s Bridge',a:ends[1][0],b:ends[1][1],signA:'Bridge to Keeper\'s Isle · bombs and traps',signB:'Bridge to Kennel Isle'},
    {id:'dungeonCW',name:'Castle Portal Bridge',a:ends[2][0],b:ends[2][1],signA:'Bridge to the Castle portal',signB:'Bridge to Kennel Isle'},
    {id:'dungeonCE',name:'Killer Portal Bridge',a:ends[3][0],b:ends[3][1],signA:'Bridge to the Killer Islands portal',signB:'Bridge to Kennel Isle'},
    {id:'dungeonST',name:'Home Portal Bridge',a:ends[4][0],b:ends[4][1],signA:'Bridge to the portal home',signB:'Bridge to Keeper\'s Isle'}]);})();
window.dungeonHeight=function(x,z,fbm){var D=window.DUNGEON;function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  var h=-14;D.isles.forEach(function(i){var r=Math.hypot((x-i.x)/i.rx,(z-i.z)/i.rz);if(r>1.25)return;var k=1-smooth(.74,1.08,r);var top=i.y+(fbm&&i.rx>60?(fbm(x*.012+i.dx,z*.012+i.dz,3)-.5)*4:0);h=Math.max(h,-14+k*(top+14));});
  D.flats.forEach(function(p){var d=Math.hypot(x-p.x,z-p.z),k=1-smooth(6,16,d);h=h*(1-k)+p.y*k;});
  D.pads.forEach(function(p){var d=Math.hypot(x-p.x,z-p.z),k=1-smooth(14,26,d);h=h*(1-k)+D.y*k;});
  [D.kiosk,D.portals.castle,D.portals.killer,D.portals.home].forEach(function(p){var d=Math.hypot(x-p.x,z-p.z),k=1-smooth(8,18,d);h=h*(1-k)+(p===D.kiosk?D.y:8)*k;});
  var K=D.kennels,kk=1-smooth(0,16,Math.max(Math.abs(x-K.x)-48,Math.abs(z-K.z)-22));h=h*(1-kk)+I0(D,'centre').y*kk;
  for(var i=0;i<D.dungeons.length;i++){var g=D.dungeons[i],pad=1-smooth(0,18,Math.max(Math.abs(x-g.x)-g.len/2-6,Math.abs(z-g.z)-g.d/2-14));h=h*(1-pad)+g.y*pad;
    if(x>g.x1&&x<g.x2&&z>g.z1&&z<g.z2)return g.y-g.depth;var S=g.stair;if(x>=S.x1&&x<S.x2&&z>=S.z1&&z<S.z2){var t=g.facing>0?(S.z2-z)/(S.z2-S.z1):(z-S.z1)/(S.z2-S.z1);return g.y-g.depth*Math.max(0,Math.min(1,t));}}
  return h;function I0(D,id){return D.I[id];}};
(function(){var D=window.DUNGEON;D.dungeons.forEach(function(g){var isle=g.dz<0?D.I.north:D.I.south;g.y=isle.y;});})();
window.createDungeonIslands=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,D=window.DUNGEON,I=D.I,introShown=false,hazards=c.hazards;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
function box(name,x,y,z,w,h,d,m,parent,hard){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(hard)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
var stone=mat(0x6a6660,{roughness:.95}),darkStone=mat(0x3a3836),iron=mat(0x2a2d33,{metalness:.6,roughness:.4}),wood=mat(0x5a3f2a),gold=mat(0xe2b23a,{metalness:.5,roughness:.35}),red=mat(0xb02020),lampMat=new T.MeshStandardMaterial({color:0xffd27a,emissive:0xffb347,emissiveIntensity:1.6}),torchMat=new T.MeshStandardMaterial({color:0xff8a30,emissive:0xff5a10,emissiveIntensity:2}),portalMat=new T.MeshStandardMaterial({color:0xc8a0ff,emissive:0x7a3aff,emissiveIntensity:1.5,transparent:true,opacity:.6,side:T.DoubleSide}),steel=mat(0x8a929a,{metalness:.5,roughness:.4});
// ── Ground ──
var geo=new T.PlaneGeometry(D.rx*2.6,D.rz*2.2,180,360);geo.rotateX(-Math.PI/2);geo.translate(D.x,0,D.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),col=new T.Color();
for(var i=0;i<pos.count;i++){var vx=pos.getX(i),vz=pos.getZ(i);pos.setY(i,Math.hypot((vx-D.x)/D.rx,(vz-D.z)/D.rz)<1.3?window.dungeonHeight(vx,vz,c.fbm):-14);}geo.computeVertexNormals();var normals=geo.attributes.normal;
for(var i=0;i<pos.count;i++){var y=pos.getY(i),vx=pos.getX(i),vz=pos.getZ(i),steep=1-normals.getY(i);col.setHex(y<1.8?0x8f8878:0x55634a);if(y>1.8)col.lerp(new T.Color(0x3e4a38),Math.min(1,Math.abs(Math.sin(vx*.05)*Math.cos(vz*.04)))*.5);if(steep>.3)col.lerp(new T.Color(0x5a5a58),Math.min(1,(steep-.3)*3));col.convertSRGBToLinear();colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
geo.setAttribute('color',new T.BufferAttribute(colors,3));var land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));land.name='Dungeon Islands';land.receiveShadow=true;c.scene.add(land);
var rocks=[],trees=[];for(var i=0,n=0;i<5000&&n<220;i++){var x=D.x+(rand(i,1)-.5)*D.rx*2.2,z=D.z+(rand(i,2)-.5)*D.rz*2.1,y=c.terrainH(x,z);if(y<3)continue;if(D.flats.concat(D.pads,[D.kiosk,D.portals.castle,D.portals.killer,D.portals.home,D.kennels,D.tower]).some(function(p){return Math.hypot(x-p.x,z-p.z)<(p===D.kennels?60:22);}))continue;if(D.dungeons.some(function(g){return Math.abs(x-g.x)<g.len/2+12&&Math.abs(z-g.z)<g.d/2+22;}))continue;n++;if(n%3)trees.push({x:x,y:y+2.2,z:z,sx:1,sy:1+rand(i,7)*.8,sz:1});else rocks.push({x:x,y:y+.4,z:z,ry:rand(i,5)*6,sx:1.2+rand(i,6)*2,sy:.8+rand(i,8),sz:1.2+rand(i,9)*2});}
K.instanced('Dungeon rocks',new T.DodecahedronGeometry(.6,0),stone,rocks);K.instanced('Dead pines',new T.ConeGeometry(1.3,4.4,6),mat(0x2f3a2a),trees);
// ── Hazards on the bridges, from the Killer Islands kit ──
var mines=[],traps=[];
if(hazards&&c.bridgeH){D.ends.forEach(function(e,bi){var a=e[0],b=e[1],L=Math.hypot(b.x-a.x,b.z-a.z),n=bi===4?3:bi===2?1:bi===3?3:4;for(var k=0;k<n;k++){var t=(k+1)/(n+1),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=c.bridgeH(x,z);if(y===null||y===undefined||y<0)continue;var side=(k%2?1:-1)*2.2,nx=-(b.z-a.z)/L*side,nz=(b.x-a.x)/L*side;if((bi===1||bi===3)&&k===n-1)traps.push(hazards.addTrap(x+nx,z+nz,y));else mines.push(hazards.addMine(x+nx,z+nz,y,bi===1&&k===1,{solid:false}));}});hazards.addRegion(function(){return nearby();});}
// ── Helipads with real helicopters ──
var helis=[];D.pads.forEach(function(p,i){var y=c.terrainH(p.x,p.z);box('Helipad',p.x,y+.15,p.z,16,.3,16,darkStone);box('Helipad ring',p.x,y+.32,p.z,10,.05,10,mat(0xf2d24a));box('Helipad H',p.x,y+.36,p.z,1.2,.05,5,darkStone);box('Helipad H',p.x-2,y+.36,p.z,1.2,.05,5,darkStone);box('Helipad H',p.x+2,y+.36,p.z,1.2,.05,5,darkStone);[[-7.5,-7.5],[7.5,-7.5],[-7.5,7.5],[7.5,7.5]].forEach(function(q){box('Pad lamp',p.x+q[0],y+.8,p.z+q[1],.4,1,.4,lampMat);});
  var m=window.createDogDashHelicopter&&window.createDogDashHelicopter(T,c.env);if(!m)return;if(m.pilot)m.group.remove(m.pilot);var pilot=c.buildRanger({rifle:false,suit:0x3a2a4a});pilot.group.scale.setScalar(.5);pilot.group.position.set(.1,1.3,-.43);pilot.group.visible=false;m.group.add(pilot.group);m.pilot=pilot.group;
  m.group.position.set(p.x,y+.42,p.z);m.group.rotation.y=i?Math.PI:0;c.scene.add(m.group);var home={x:p.x,y:y+.42,z:p.z};m.resetTo=function(){return home;};
  var key='dungeonHeli'+(i+1);c.V[key]={kind:'helicopter',name:i?'Keeper\'s helicopter':'Gatehouse helicopter',obj:m,theta:i?Math.PI:0,v:0,vertical:0,grounded:true,enterR:5,locked:false};helis.push(key);
  window.createHarborSign(c,(i?'KEEPER\'S HELIPAD':'GATEHOUSE HELIPAD')+' · E boards the helicopter · Space climbs, Shift sinks',p.x+10,p.z+9,{width:4.5});});
// ── Guards: gnardog hounds on patrol (G), kennel hounds that bolt from their kennels, dungeon guards and the Keeper ──
var hounds=[];
function hound(name,x,z,o){var d=c.buildGnardog({color:o&&o.kind==='kennel'?0x4a3a30:0x2e2a34,dark:0x16120f,scale:1});var g=d.group;g.position.set(x,c.terrainH(x,z),z);g.name=name;c.scene.add(g);var sc=o&&o.kind==='kennel'?.4:.5;var z0={group:g,home:{x:x,z:z},hp:3,hit:0,phase:Math.random()*6,baseScale:sc,dog:d,kind:o&&o.kind||'guard',floorFn:o&&o.floor};g.scale.setScalar(sc);hounds.push(z0);return z0;}
[[I.north.x-40,I.north.z+20],[I.north.x+70,I.north.z+40],[I.centre.x+60,I.centre.z-80],[I.centre.x-140,I.centre.z+50],[I.centre.x+30,I.centre.z+90],[I.south.x-120,I.south.z-60],[I.south.x+40,I.south.z+140],[I.south.x+150,I.south.z-20]].forEach(function(q,i){hound('Patrol hound '+(i+1),q[0],q[1]);});
// kennels: two rows along x, hounds asleep inside until you come close
var KN=D.kennels,kennels=[];for(var r=0;r<KN.rows;r++)for(var k=0;k<KN.count;k++){var kx=KN.x-40+k*16,kz=KN.z-14+r*28,ky=c.terrainH(kx,kz);[-1,1].forEach(function(s){box('Kennel side',kx+s*2.4,ky+1.2,kz,.3,2.4,4.5,wood);});box('Kennel back',kx,ky+1.2,kz+(r?2.1:-2.1),5,2.4,.3,wood);box('Kennel floor',kx,ky+.08,kz,5,.16,4.5,darkStone);box('Kennel roof',kx,ky+2.55,kz,5.6,.3,5,darkStone);[-1,1].forEach(function(s){c.colliders.push({x1:kx+s*2.4-.2,x2:kx+s*2.4+.2,y1:ky,y2:ky+2.4,z1:kz-2.25,z2:kz+2.25});});c.colliders.push({x1:kx-2.5,x2:kx+2.5,y1:ky,y2:ky+2.4,z1:kz+(r?1.9:-2.3),z2:kz+(r?2.3:-1.9)});
  var hd=hound('Kennel hound '+(r*KN.count+k+1),kx,kz+(r?-.3:.3),{kind:'kennel'});hd.group.rotation.y=r?Math.PI/2:-Math.PI/2;kennels.push({x:kx,z:kz,hound:hd});}
box('Kennel yard sign post',KN.x-52,c.terrainH(KN.x-52,KN.z)+1.5,KN.z,.2,3,.2,wood);window.createHarborSign(c,'THE KENNELS · twelve kennel hounds · they wake when you come near',KN.x-52,KN.z-4,{width:5});
// watchtower with a searchlight on Kennel Isle
(function(){var tw=D.tower,ty=c.terrainH(tw.x,tw.z);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){box('Tower leg',tw.x+q[0]*2.2,ty+6,tw.z+q[1]*2.2,.4,12,.4,wood,null,true);});box('Tower deck',tw.x,ty+12.2,tw.z,6,.3,6,wood);box('Tower rail',tw.x,ty+13,tw.z,6.2,.1,6.2,iron);box('Tower hut',tw.x,ty+13.6,tw.z,3,2.4,3,darkStone);box('Searchlight',tw.x,ty+15.3,tw.z,1,.8,1,lampMat);c.platforms.push({x1:tw.x-3,x2:tw.x+3,z1:tw.z-3,z2:tw.z+3,yAt:function(){return ty+12.35;}});
  var ladder=[];for(var i=0;i<12;i++)ladder.push({x:tw.x+2.6,y:ty+.5+i,z:tw.z,sx:.6,sy:.08,sz:.08});K.instanced('Tower ladder',new T.BoxGeometry(1,1,1),iron,ladder);for(var i=0;i<12;i++)c.platforms.push({x1:tw.x+2.2,x2:tw.x+3.2,z1:tw.z-.4,z2:tw.z+.4,yAt:(function(yy){return function(){return yy;};})(ty+.6+i)});})();
// ── Dungeons: a stone gatehouse over a stair that drops into dug-out rooms ──
var dungeons=D.dungeons.map(function(g,gi){var fy=g.y-g.depth,top=g.y,gg=new T.Group();c.scene.add(gg);g.floorY=fy;
  // the ceiling is turf at ground level so the island looks whole; walls ring every room; doorways join rooms in a row
  box('Dungeon ceiling',g.x,top-.3,g.z,g.len+1.2,.6,g.d+1.2,darkStone,gg);box('Dungeon turf',g.x,top+.02,g.z,g.len+1.6,.08,g.d+1.6,mat(0x55634a),gg);
  box('Dungeon floor',g.x,fy+.02,g.z,g.len,.06,g.d,mat(0x4a4642),gg);c.platforms.push({x1:g.x1,x2:g.x2,z1:g.z1,z2:g.z2,yAt:function(){return fy+.05;}});
  var S=g.stair;c.platforms.push({x1:S.x1,x2:S.x2,z1:S.z1,z2:S.z2,yAt:function(px,pz){var t=g.facing>0?(S.z2-pz)/(S.z2-S.z1):(pz-S.z1)/(S.z2-S.z1);return top-g.depth*Math.max(0,Math.min(1,t))+.05;}});
  function wallBox(x,z,w,d){box('Dungeon wall',x,fy+g.depth/2,z,w,g.depth,d,stone,gg,true);}
  wallBox(g.x1-.3,g.z,.6,g.d+1.2);wallBox(g.x2+.3,g.z,.6,g.d+1.2);
  var doorZ1=g.facing>0?g.z2:g.z1;[g.z1-.3,g.z2+.3].forEach(function(wz){if(Math.abs(wz-doorZ1)<1){wallBox((g.x1+g.x-3.5)/2,wz,(g.x-3.5-g.x1),.6);wallBox((g.x+3.5+g.x2)/2,wz,(g.x2-g.x-3.5),.6);box('Dungeon lintel',g.x,fy+g.depth-1,wz,7,2,.6,stone,gg,true);}else wallBox(g.x,wz,g.len+1.2,.6);});
  for(var r=1;r<g.rooms;r++){var wx=g.x1+r*g.w;wallBox(wx,g.z-(g.d/2+2.5)/2+.0-(g.d/2-2.5)/2,.6,g.d-5);wallBox(wx,(g.z+2.5+g.z2)/2,.6,g.z2-g.z-2.5);box('Dungeon lintel',wx,fy+g.depth-1,g.z,.6,2,5,stone,gg,true);}
  // the stair pit walls and the gatehouse above it
  [S.x1-.3,S.x2+.3].forEach(function(sx){box('Stair wall',sx,fy+g.depth/2,(S.z1+S.z2)/2,.6,g.depth,S.z2-S.z1,stone,gg,true);});
  var gx=g.x,gz=g.facing>0?S.z2+4:S.z1-4;box('Gatehouse',gx,top+3.5,gz,12,7,8,stone,gg,false);c.colliders.push({x1:gx-6,x2:gx-3,y1:top,y2:top+7,z1:gz-4,z2:gz+4});c.colliders.push({x1:gx+3,x2:gx+6,y1:top,y2:top+7,z1:gz-4,z2:gz+4});box('Gatehouse battlements',gx,top+7.3,gz,13,.6,9,darkStone,gg);
  var gate=box('Gate arch',gx,top+3.5,gz,6,7,8.4,darkStone,gg);gate.material=new T.MeshStandardMaterial({color:lin(0x0a0a0c)});
  [-1,1].forEach(function(s){box('Torch',gx+s*3.6,top+4,gz+(g.facing>0?4.3:-4.3),.3,.3,.3,torchMat,gg);});
  box('Flag pole',gx+5,top+10,gz,.2,6,.2,iron,gg);box('Dungeon flag',gx+6,top+12,gz,2,1.2,.1,gi===2?gold:red,gg);
  window.createHarborSign(c,g.name+(gi===2?' · three rooms · the Dungeon Keeper waits in the last':' · guards below · free the pups, take the treasure'),gx+8,gz+(g.facing>0?6:-6),{width:5});
  for(var r=0;r<g.rooms;r++){var cx=g.x1+g.w*(r+.5);box('Dungeon lamp',cx,fy+g.depth-.5,g.z,2.4,.2,1,lampMat,gg);[-1,1].forEach(function(s){box('Wall torch',cx+s*(g.w/2-1),fy+3,g.z-g.d/2+.8,.3,.3,.3,torchMat,gg);});}
  // contents: cages with pups, a chest in the last room, guards in every room
  var cages=[],guards=[],chests=[];
  for(var r=0;r<g.rooms;r++){var cx=g.x1+g.w*(r+.5),last=r===g.rooms-1;
    var cg={x:cx-6,z:g.z+5,freed:false,pups:[],bars:null};cg.bars=box('Cage bars',cg.x,fy+1.3,cg.z,4.6,2.6,3.6,new T.MeshStandardMaterial({color:lin(0x8a8f96),metalness:.6,roughness:.4,wireframe:true}),gg);c.colliders.push({x1:cg.x-2.3,x2:cg.x+2.3,y1:fy,y2:fy+2.6,z1:cg.z-1.8,z2:cg.z+1.8,keep:true});cg.col=c.colliders[c.colliders.length-1];
    for(var q=0;q<2;q++){var pp=K.pup(cg.x-1+q*2,fy,cg.z,[0xd8a04a,0x7a5a3a][q]);pp.group.visible=true;cg.pups.push(pp);}cages.push(cg);
    if(last){var ch={x:cx+6,z:g.z-4,taken:false};ch.lid=box('Treasure chest',ch.x,fy+.7,ch.z,2.2,1.4,1.4,wood,gg,true);box('Chest band',ch.x,fy+.7,ch.z,2.3,.3,1.5,gold,gg);box('Chest lock',ch.x,fy+.9,ch.z+.75,.4,.4,.1,gold,gg);chests.push(ch);}
    var gn=gi===2?2:3;for(var q=0;q<gn;q++){var zb=K.zombie('Dungeon guard',cx-4+q*4,fy,g.z-(q%2?3:-2),gi===2?0x6a7a5a:0x5a6a4a,0x2a2a30);zb.home={x:cx-4+q*4,z:g.z};zb.hp=3;zb.room=r;guards.push(zb);}
    if(gi===2&&last){var kp=K.ghost('The Dungeon Keeper',cx,fy+2,g.z-2,0x9a6aff,2.4);kp.home={x:cx,z:g.z-2};kp.hp=12;kp.keeper=true;kp.room=r;guards.push(kp);}}
  return {g:g,fy:fy,cages:cages,guards:guards,chests:chests,inside:function(){return P.x>g.x1-1&&P.x<g.x2+1&&P.z>g.z1-1&&P.z<g.z2+1&&P.y<fy+3;},roomOf:function(x){return Math.max(0,Math.min(g.rooms-1,Math.floor((x-g.x1)/g.w)));}};});
// ── Portals on the islets ──
function portal(p,text){var g=new T.Group(),y=c.terrainH(p.x,p.z);g.position.set(p.x,y,p.z);c.scene.add(g);var dial=new T.Mesh(new T.CylinderGeometry(5,5.4,.5,28),steel);dial.position.y=.25;g.add(dial);var ring=new T.Mesh(new T.TorusGeometry(3,.2,8,28),portalMat);ring.rotation.x=Math.PI/2;ring.position.y=.65;g.add(ring);var disc=new T.Mesh(new T.CircleGeometry(2.8,28),portalMat);disc.rotation.x=-Math.PI/2;disc.position.y=.58;g.add(disc);var star=K.box('Portal star',[.3,3,.3],[0,2.2,0],portalMat,g);window.createHarborSign(c,text,p.x+8,p.z+4,{width:4.5});return {p:p,g:g,ring:ring,star:star};}
var portals={castle:portal(D.portals.castle,'PORTAL TO CASTLE ISLAND · E on the dial · the haunted castle'),killer:portal(D.portals.killer,'PORTAL TO THE KILLER ISLANDS · E on the dial'),home:portal(D.portals.home,'PORTAL HOME · E on the dial takes you to Pebble Cove')};
window.createHarborSign(c,'DUNGEON ISLANDS · D = dungeon · SD = super dungeon · bombs and traps on the bridges · hounds everywhere · helicopters on the pads',D.kiosk.x+8,D.kiosk.z-10,{width:6});
// ── Behaviour ──
function nearby(){return Math.hypot((P.x-D.x)/D.rx,(P.z-D.z)/D.rz)<1.35&&P.y<160;}
function insideDungeon(){for(var i=0;i<dungeons.length;i++)if(dungeons[i].inside())return dungeons[i];return null;}
var bolts=0;
function update(dt){var now=c.clock();if(!introShown&&nearby()&&P.mode==='foot'){introShown=true;c.message('Dungeon Islands. Hounds patrol the isles and wake in their kennels; the bridges carry bombs and traps. Each gatehouse leads down into a dungeon — free the pups, take the treasure, and face the Dungeon Keeper in the super dungeon.',9000);}
  Object.keys(portals).forEach(function(k){var pt=portals[k];pt.ring.rotation.z+=dt*.8;pt.star.rotation.y+=dt*2;});
  if(!nearby())return;
  hounds.forEach(function(h){if(h.hp<=0){if(h.group.visible){h.group.visible=false;}return;}var o={range:h.kind==='kennel'?16:22,leash:h.kind==='kennel'?40:70,speed:h.kind==='kennel'?5.2:4.2,walkable:function(x,z){return c.terrainH(x,z)>2&&!insideDungeon();},floor:function(x,z){return c.terrainH(x,z);}};
    var before=h.group.position.clone();if(h.kind==='kennel'&&Math.hypot(P.x-h.home.x,P.z-h.home.z)>o.range&&Math.hypot(h.group.position.x-h.home.x,h.group.position.z-h.home.z)<1){h.hit=Math.max(0,h.hit-dt);return;}   // kennel hounds stay curled up until you come close
    K.chase(h,dt,o);h.group.position.y=c.terrainH(h.group.position.x,h.group.position.z);var moved=before.distanceTo(h.group.position)>.01;h.dog.walk=(h.dog.walk||0)+(moved?dt*9:0);h.dog.legs.forEach(function(l,i){(l.hip||l).rotation.z=moved?Math.sin(h.dog.walk+i*Math.PI/2)*.6:0;});if(h.dog.tail)h.dog.tail.rotation.x=Math.sin(now*6)*.3;if(h.dog.jaw)h.dog.jaw.position.y=moved?-.66-Math.abs(Math.sin(now*8))*.15:-.66;});
  dungeons.forEach(function(dg){var inside=dg.inside();dg.guards.forEach(function(z){if(z.hp<=0){z.group.visible=false;return;}if(!inside){return;}var room=dg.roomOf(P.x);if(room!==z.room&&!z.keeper)return;K.chase(z,dt,{range:z.keeper?24:16,leash:40,speed:z.keeper?3.4:2.6,walkable:function(x,z2){return x>dg.g.x1+.8&&x<dg.g.x2-.8&&z2>dg.g.z1+.8&&z2<dg.g.z2-.8;},floor:function(){return dg.fy;},ranged:false});z.group.position.y=dg.fy+(z.keeper?2+Math.sin(now*2)*.3:0);});
    dg.cages.forEach(function(cg){if(cg.freed){cg.pups.forEach(function(pp,q){var tx=cg.x-3+q*6,tz=cg.z-3;pp.group.position.x+=(tx-pp.group.position.x)*Math.min(1,dt*1.5);pp.group.position.z+=(tz-pp.group.position.z)*Math.min(1,dt*1.5);pp.group.rotation.y=now*.5+q;});}});});}
function action(){if(P.mode!=='foot')return null;
  for(var k in portals){var pt=portals[k];if(Math.hypot(P.x-pt.p.x,P.z-pt.p.z)<4){if(k==='castle')return {text:'E · Portal to Castle Island',run:function(){c.travel(850,-1015,{x:850,z:-1045});c.message('The portal drops you at the haunted castle.',3000);}};if(k==='killer')return {text:'E · Portal to the Killer Islands',run:function(){var KP=window.KILLER.portals.home;c.travel(KP.x+8,KP.z+8,{x:window.KILLER.x,z:window.KILLER.z});c.message('The portal drops you on Acid Isle.',3000);}};return {text:'E · Portal home',run:function(){c.travel(4,4,{x:0,z:0});c.message('The portal drops you at home base.',3000);}};}}
  var dg=insideDungeon();if(dg){for(var i=0;i<dg.cages.length;i++){var cg=dg.cages[i];if(!cg.freed&&near(cg.x,cg.z,3.6))return {text:'E · Open the cage',run:(function(cg){return function(){freeCage(cg);};})(cg)};}
    for(var i=0;i<dg.chests.length;i++){var ch=dg.chests[i];if(!ch.taken&&near(ch.x,ch.z,3))return {text:dg.guards.some(function(z){return z.hp>0&&z.room===dg.roomOf(ch.x);})?'E · The guards block the chest — deal with them first':'E · Open the treasure chest',run:(function(ch,dg){return function(){if(dg.guards.some(function(z){return z.hp>0&&z.room===dg.roomOf(ch.x);})){c.message('A guard knocks your hand away. Clear the room first.',2200);return;}takeChest(ch,dg);};})(ch,dg)};}}
  return null;}
function freeCage(cg){cg.freed=true;cg.bars.visible=false;cg.col.y1=cg.col.y2=-9999;c.message('🐶 Two pups are free! They join your army.',3000);c.chime();}
function takeChest(ch,dg){ch.taken=true;ch.lid.position.y+=.6;ch.lid.rotation.x=-.9;var inv=c.verdantRef&&c.verdantRef()&&c.verdantRef().inv;var mega=dg.g.rooms>1?3:1;if(inv)inv.mega=(inv.mega||0)+mega;c.message('💰 '+(dg.g.rooms>1?'The Keeper\'s hoard: three mega bombs for the jet.':'Treasure: a mega bomb for the jet.'),4000);c.chime();}
function bomb(p,r){var any=false;hounds.forEach(function(h){if(h.hp<=0)return;var q=h.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)<r+2.5&&Math.abs(q.y-p.y)<12){h.hp-=3;h.hit=.3;any=true;if(h.hp<=0)c.message('A hound goes down.',1200);}});
  dungeons.forEach(function(dg){dg.guards.forEach(function(z){if(z.hp<=0)return;var q=z.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)<r+2.5&&Math.abs(q.y-p.y)<10){z.hp-=3;z.hit=.3;any=true;if(z.hp<=0)c.message(z.keeper?'👻 The Dungeon Keeper is beaten!':'A dungeon guard falls.',1800);}});});return any;}
function freed(){var n=0;dungeons.forEach(function(dg){dg.cages.forEach(function(cg){if(cg.freed)n+=2;});});return n;}
function keeperDead(){var k=null;dungeons[2].guards.forEach(function(z){if(z.keeper)k=z;});return !!(k&&k.hp<=0);}
function hud(){if(!nearby())return false;var el=document.getElementById('interaction'),a=action();document.getElementById('journey-title').textContent='Dungeon Islands';var dg=insideDungeon(),isle=D.isles.find(function(i){return Math.hypot((P.x-i.x)/i.rx,(P.z-i.z)/i.rz)<1.1;});
  var live=hounds.filter(function(h){return h.hp>0;}).length;document.getElementById('bearing-label').textContent=(dg?dg.g.name+' · room '+(dg.roomOf(P.x)+1)+' · guards left '+dg.guards.filter(function(z){return z.hp>0;}).length:(isle?isle.name:'Dungeon Islands'))+' · pups freed '+freed()+'/10 · hounds '+live+'/20'+(keeperDead()?' · Keeper beaten':'');
  document.getElementById('friend-mood').textContent=dg?'Bombs, cannons and your gun hurt the guards · E at cages and chests':'Bridges carry bombs and traps · E boards a helicopter on the pads';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':c.freePrompt();el.hidden=!el.textContent;return true;}
function save(){return {freed:dungeons.map(function(dg){return dg.cages.map(function(cg){return cg.freed;});}),chests:dungeons.map(function(dg){return dg.chests.map(function(ch){return ch.taken;});}),dead:dungeons.map(function(dg){return dg.guards.map(function(z){return z.hp<=0;});})};}
function restore(s){if(!s)return;dungeons.forEach(function(dg,i){(s.freed&&s.freed[i]||[]).forEach(function(f,j){if(f&&dg.cages[j]&&!dg.cages[j].freed)freeCage(dg.cages[j]);});(s.chests&&s.chests[i]||[]).forEach(function(t,j){if(t&&dg.chests[j]){dg.chests[j].taken=true;dg.chests[j].lid.position.y+=.6;dg.chests[j].lid.rotation.x=-.9;}});(s.dead&&s.dead[i]||[]).forEach(function(d,j){if(d&&dg.guards[j]){dg.guards[j].hp=0;dg.guards[j].group.visible=false;}});});}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},bomb:bomb,nearby:nearby,freed:freed,keeperDead:keeperDead,hounds:hounds,dungeons:dungeons,kennels:kennels,helis:helis,mines:mines,traps:traps,insideDungeon:insideDungeon,save:save,restore:restore,checkpoint:function(){return {x:D.kiosk.x+6,z:D.kiosk.z+6};}};
};

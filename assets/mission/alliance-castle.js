/* Alliance Castle and the underwater world — dictated through the bug box from a helicopter over Alliance Isle: "can we have a big castle
   going around the whole thing, except not touching the buildings… a humongous watchtower so tall… can you take pictures of all army
   equipment in the world and cars, boats, planes… lots and lots of littler watchtowers around it… spiders around it… shipwrecks
   underwater… an underwater world… underwater villagers, villages, shipwrecks, treasure chests, all kinds of underwater wrecks, ships,
   even planes and even little little cars".
   • A castle wall rings the whole island 840 m out from the middle — outside every building — with eight gates you can drive through,
     ramps up to a wall walk at the four compass gates, gatehouse towers, and forty-eight little watchtowers along its outside.
     (The castle spiders that prowl outside it live in wild-creatures.js.)
   • The Humongous Watchtower: 220 m of steel on the west side of the island, eight little towers round its foot, a lift to the top
     deck, and up there the Vehicle Camera — E takes a picture of every vehicle in the world (army, cars, boats, planes and
     helicopters) and puts them in an album.
   • Under the sea west of the Alliance pier: a village of glass domes with diver villagers, five shipwrecks, sunken planes, a tank and
     little cars, kelp and coral, fish, and twelve treasure chests that open when you come close. The Sea Pup, a little yellow
     submarine moored at the pier, takes you down (Shift dives, Space rises). */
window.ALLIANCE_WALL={x:1400,z:-700,r:840,top:20,t:5,gates:[0,45,90,135,180,225,270,315],gateW:18,wide:{180:44},towers:48,
  tall:{x:980,z:-460,h:220},sea:{x:250,z:-760,floor:-14},sub:{x:428,z:-728}};
window.createAllianceCastle=function(c,opts){
'use strict';
opts=opts||{};var T=c.THREE,P=c.P,AW=window.ALLIANCE_WALL,CX=AW.x,CZ=AW.z,R=AW.r,TOP=AW.top,G=AW.tall,U=AW.sea,FLOOR=U.floor;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
function basic(h,o){return new T.MeshBasicMaterial(Object.assign({color:lin(h)},o||{}));}
function mk(geo,m,x,y,z,p){var o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
function solid(x1,x2,y1,y2,z1,z2){var k={x1:Math.min(x1,x2),x2:Math.max(x1,x2),y1:y1,y2:y2,z1:Math.min(z1,z2),z2:Math.max(z1,z2)};c.colliders.push(k);return k;}
function flat(x1,x2,z1,z2,y){var p={x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),yAt:typeof y==='function'?y:function(){return y;}};c.platforms.push(p);return p;}
function inst(name,geo,m,items,parent){if(!items.length)return null;var cells={};items.forEach(function(it){var k=Math.floor(it.x/160)+','+Math.floor(it.z/160);(cells[k]=cells[k]||[]).push(it);});var out=[];
  // one instanced mesh per 160 m patch, each with a bounding sphere round its own pieces, so patches off screen or out of range are skipped
  Object.keys(cells).forEach(function(k){var list=cells[k],g2=geo.clone(),mesh=new T.InstancedMesh(g2,m,list.length),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),m4=new T.Matrix4(),box=new T.Box3();
    list.forEach(function(it,i){e.set(it.rx||0,it.ry||0,it.rz||0);q.setFromEuler(e);v.set(it.x,it.y,it.z);s.set(it.sx||1,it.sy||1,it.sz||1);m4.compose(v,q,s);mesh.setMatrixAt(i,m4);if(it.color!==undefined)mesh.setColorAt(i,lin(it.color));var rr=Math.max(it.sx||1,it.sy||1,it.sz||1);box.expandByPoint(v.clone().addScalar(rr));box.expandByPoint(v.clone().addScalar(-rr));});
    g2.boundingSphere=box.getBoundingSphere(new T.Sphere());mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);out.push(mesh);chunks.push(mesh);});return out[0];}
var chunks=[],chunkT=0,cw=new T.Vector3();
// far patches are lost in the haze anyway: skip drawing them (and the sea world unless you're near it or under the water)
function lod(dt){chunkT-=dt;if(chunkT>0)return;chunkT=.25;var cp=c.camera.position;for(var i=0;i<chunks.length;i++){var m=chunks[i],bs=m.geometry.boundingSphere;cw.copy(bs.center).applyMatrix4(m.parent.matrixWorld);m.visible=cw.distanceTo(cp)-bs.radius<650;}if(sea)sea.visible=Math.hypot(cp.x-U.x,cp.z-U.z)<520;}
var stone=mat(0x8a8478),stoneDark=mat(0x6a655c),roofM=mat(0x7a2a24),wood=mat(0x6a4a2a),steel=mat(0x5a626c,{metalness:.5,roughness:.45});
// ── the wall: segments round the island, gaps for eight gates (a lintel carries the wall walk over each) ──
var wall=new T.Group();wall.position.set(CX,0,CZ);c.scene.add(wall);
var SEG=6,N=Math.round(Math.PI*2*R/SEG),gateHalf=AW.gateW/2/R;
function halfOf(gd){return ((AW.wide&&AW.wide[gd])||AW.gateW)/2/R;}
function gateAt(a){for(var i=0;i<AW.gates.length;i++){var g=AW.gates[i]*Math.PI/180,d=Math.abs(((a-g+Math.PI*3)%(Math.PI*2))-Math.PI);if(d<halfOf(AW.gates[i]))return true;}return false;}
var segs=[],merlons=[],lintels=[],wallCols=[];
for(var i=0;i<N;i++){var a=(i+.5)/N*Math.PI*2,x=Math.cos(a)*R,z=Math.sin(a)*R,wx=CX+x,wz=CZ+z,gnd=c.terrainH(wx,wz),ry=-a+Math.PI/2;
  if(gateAt(a)){lintels.push({x:x,y:TOP-1.5,z:z,sx:SEG+.3,sy:3,sz:AW.t,ry:ry});continue;}
  var base=Math.min(gnd,6)-3,h=TOP-base;segs.push({x:x,y:base+h/2,z:z,sx:SEG+.3,sy:h,sz:AW.t,ry:ry});
  [-1,1].forEach(function(s){if(i%2)return;var rr=R+s*(AW.t/2-.3);merlons.push({x:Math.cos(a)*rr,y:TOP+.6,z:Math.sin(a)*rr,sx:1.6,sy:1.2,sz:.6,ry:ry});});
  var hw=SEG*.55,ex=Math.abs(Math.sin(a))*hw+Math.abs(Math.cos(a))*AW.t/2,ez=Math.abs(Math.cos(a))*hw+Math.abs(Math.sin(a))*AW.t/2;wallCols.push(solid(wx-ex,wx+ex,base,TOP-.05,wz-ez,wz+ez));}
inst('Alliance castle wall',new T.BoxGeometry(1,1,1),stone,segs,wall);inst('Alliance wall merlons',new T.BoxGeometry(1,1,1),stoneDark,merlons,wall);inst('Alliance gate lintels',new T.BoxGeometry(1,1,1),stoneDark,lintels,wall);
// the wall walk: one ring-shaped floor along the top (over the gates too), and you can't step off its edges
var walk=flat(CX-R-4,CX+R+4,CZ-R-4,CZ+R+4,function(x,z){var r=Math.hypot(x-CX,z-CZ);return (r>R-AW.t/2-.2&&r<R+AW.t/2+.2)?TOP:-1e9;});
// ramps up to the walk inside the four compass gates (the wall's tangent runs straight north–south or east–west there)
var ramps=[];[[0,1],[90,1],[180,1],[270,1]].forEach(function(gd){var a=gd[0]*Math.PI/180,ux=Math.cos(a),uz=Math.sin(a),tx=-uz,tz=ux,rIn=R-AW.t/2-4.6,start=((AW.wide&&AW.wide[gd[0]])||AW.gateW)/2+2,len=52;
  var ax=CX+ux*rIn+tx*start,az=CZ+uz*rIn+tz*start,bx=CX+ux*rIn+tx*(start+len),bz=CZ+uz*rIn+tz*(start+len),g0=c.terrainH(ax,az);
  var x1=Math.min(ax,bx)-(ux?2.2:0)-(uz?0:0),x2=Math.max(ax,bx)+(ux?2.2:0);var z1=Math.min(az,bz)-(uz?2.2:0),z2=Math.max(az,bz)+(uz?2.2:0);if(!ux){x1=Math.min(ax,bx);x2=Math.max(ax,bx);}if(!uz){z1=Math.min(az,bz);z2=Math.max(az,bz);}
  if(Math.abs(ux)>.5){z1=Math.min(az,bz);z2=Math.max(az,bz);x1=ax-2.2;x2=ax+2.2+.6*Math.sign(ux)*0;}else{x1=Math.min(ax,bx);x2=Math.max(ax,bx);z1=az-2.2;z2=az+2.2;}
  var r0={ax:ax,az:az,len:len,g0:g0,tx:tx,tz:tz};ramps.push(r0);
  flat(x1,x2,z1,z2,function(x,z){var u=Math.max(0,Math.min(1,((x-ax)*tx+(z-az)*tz)/len));return g0+(TOP-g0)*u;});
  var cx2=(ax+bx)/2,cz2=(az+bz)/2,rl=Math.hypot(len,TOP-g0),ramp=mk(new T.BoxGeometry(rl,.4,4.4),stoneDark,cx2,(g0+TOP)/2-.2,cz2,c.scene);ramp.rotation.order='YZX';ramp.rotation.y=Math.atan2(-tz,tx);ramp.rotation.z=Math.atan2(TOP-g0,len);ramp.name='Alliance ramp';ramp.userData.noSolid=true;
  // a landing joins the top of the ramp to the walk
  var lx=bx+ux*2.6+tx*4,lz=bz+uz*2.6+tz*4;flat(lx-4.2,lx+4.2,lz-4.2,lz+4.2,TOP);mk(new T.BoxGeometry(8.4,.4,8.4),stoneDark,lx,TOP-.2,lz,c.scene);});
// gatehouses: a big tower each side of every gate
var gh=[],ghRoof=[];AW.gates.forEach(function(gd){var a=gd*Math.PI/180;[-1,1].forEach(function(s){var b=a+s*(halfOf(gd)+5/R),x=Math.cos(b)*(R+7.4),z=Math.sin(b)*(R+7.4),gnd=c.terrainH(CX+x,CZ+z);gh.push({x:x,y:(gnd-2+TOP+8)/2,z:z,sx:9,sy:TOP+8-gnd+2,sz:9,ry:-b});ghRoof.push({x:x,y:TOP+11.5,z:z,sx:7.5,sy:7,sz:7.5,ry:-b+Math.PI/4});solid(CX+x-4.6,CX+x+4.6,gnd-2,TOP+8,CZ+z-4.6,CZ+z+4.6);});});
inst('Alliance gatehouses',new T.BoxGeometry(1,1,1),stone,gh,wall);inst('Alliance gatehouse roofs',new T.ConeGeometry(.75,1,4),roofM,ghRoof,wall);
// forty-eight little watchtowers along the outside of the wall
var wt=[],wtTop=[],wtRoof=[],flags=[];for(var k=0;k<AW.towers;k++){var a=(k+.5)/AW.towers*Math.PI*2;if(gateAt(a)||gateAt(a+.02)||gateAt(a-.02))continue;var rr=R+AW.t/2+2.4,x=Math.cos(a)*rr,z=Math.sin(a)*rr,gnd=c.terrainH(CX+x,CZ+z),h=TOP+9-gnd;
  wt.push({x:x,y:gnd+h/2-1,z:z,sx:4.4,sy:h+2,sz:4.4,ry:-a});wtTop.push({x:x,y:TOP+9.3,z:z,sx:5.6,sy:.6,sz:5.6,ry:-a});wtRoof.push({x:x,y:TOP+12.2,z:z,sx:4.4,sy:4.8,sz:4.4,ry:-a+Math.PI/4});flags.push({x:x,y:TOP+16,z:z,sx:1.4,sy:.8,sz:.06,ry:-a,color:[0xc8322a,0x3a6fc4,0x3a8a4a,0xd9a24a][k%4]});
  solid(CX+x-2.3,CX+x+2.3,gnd-1,TOP+9,CZ+z-2.3,CZ+z+2.3);}
inst('Alliance little watchtowers',new T.BoxGeometry(1,1,1),stone,wt,wall);inst('Watchtower platforms',new T.BoxGeometry(1,1,1),wood,wtTop,wall);inst('Watchtower roofs',new T.ConeGeometry(.75,1,4),roofM,wtRoof,wall);inst('Watchtower flags',new T.BoxGeometry(1,1,1),mat(0xffffff,{side:T.DoubleSide}),flags,wall);
// keep walkers on the walk: a soft parapet
function onWalk(){return Math.abs(P.y-TOP)<.6&&Math.abs(Math.hypot(P.x-CX,P.z-CZ)-R)<AW.t/2+.6;}
function parapet(){if(P.mode!=='foot'||P.vehicle||!onWalk())return;var dx=P.x-CX,dz=P.z-CZ,r=Math.hypot(dx,dz),lim=AW.t/2-.45;if(Math.abs(r-R)>lim){var nr=R+Math.sign(r-R)*lim;P.x=CX+dx/r*nr;P.z=CZ+dz/r*nr;c.player.group.position.x=P.x;c.player.group.position.z=P.z;}}
// ── the Humongous Watchtower ──
var tg=new T.Group(),G0=c.terrainH(G.x,G.z),H=G.h;tg.position.set(G.x,0,G.z);c.scene.add(tg);
var legs=[],braces=[];[[-9,-9],[9,-9],[-9,9],[9,9]].forEach(function(p){legs.push({x:p[0],y:G0+H/2,z:p[1],sx:2.2,sy:H+2,sz:2.2});solid(G.x+p[0]-1.2,G.x+p[0]+1.2,G0-1,G0+H,G.z+p[1]-1.2,G.z+p[1]+1.2);});
for(var y=G0+14;y<G0+H-4;y+=14){[[0,-9,18,0],[0,9,18,0],[-9,0,0,18],[9,0,0,18]].forEach(function(b){braces.push({x:b[0],y:y,z:b[1],sx:b[2]||1,sy:1,sz:b[3]||1});braces.push({x:b[0],y:y+7,z:b[1],sx:b[2]?18:.6,sy:.6,sz:b[3]?18:.6,rz:b[2]?.66:0,rx:b[3]?.66:0});});}
inst('Humongous watchtower legs',new T.BoxGeometry(1,1,1),steel,legs,tg);inst('Humongous watchtower braces',new T.BoxGeometry(1,1,1),steel,braces,tg);
mk(new T.BoxGeometry(6,H,6),mat(0x9aa0a8,{metalness:.3}),0,G0+H/2,0,tg);solid(G.x-3,G.x+3,G0,G0+H,G.z-3,G.z+3);
var deck=mk(new T.BoxGeometry(32,1,32),wood,0,G0+H-.5,0,tg);flat(G.x-16,G.x+16,G.z-16,G.z+16,G0+H);
var rail=mat(0x3a3f46);[[0,-16,32,.2],[0,16,32,.2],[-16,0,.2,32]].forEach(function(r){mk(new T.BoxGeometry(r[2]||.2,1.1,r[3]||.2),rail,r[0],G0+H+.55,r[1],tg);});
solid(G.x-16,G.x+16,G0+H,G0+H+1.2,G.z-16.3,G.z-15.8);solid(G.x-16,G.x+16,G0+H,G0+H+1.2,G.z+15.8,G.z+16.3);solid(G.x-16.3,G.x-15.8,G0+H,G0+H+1.2,G.z-16,G.z+16);
[[16,-16,16,-1.6],[16,1.6,16,16]].forEach(function(r){mk(new T.BoxGeometry(.2,1.1,Math.abs(r[3]-r[1])),rail,16,G0+H+.55,(r[1]+r[3])/2,tg);solid(G.x+15.8,G.x+16.3,G0+H,G0+H+1.2,G.z+Math.min(r[1],r[3]),G.z+Math.max(r[1],r[3]));});
var canopy=mk(new T.ConeGeometry(20,10,4),roofM,0,G0+H+12,0,tg);canopy.rotation.y=Math.PI/4;[[-14,-14],[14,-14],[-14,14],[14,14]].forEach(function(p){mk(new T.BoxGeometry(.6,7,.6),steel,p[0],G0+H+3.5,p[1],tg);});
mk(new T.BoxGeometry(1.4,3,1.4),basic(0xff3030),0,G0+H+18,0,tg);
// the Vehicle Camera on its tripod
var camRig=new T.Group();camRig.position.set(-6,G0+H,-4);tg.add(camRig);[0,2.1,4.2].forEach(function(a){var l=mk(new T.CylinderGeometry(.06,.06,1.6,6),rail,Math.cos(a)*.35,.75,Math.sin(a)*.35,camRig);l.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);});
mk(new T.BoxGeometry(1.1,.7,.6),mat(0x1a1a1a),0,1.75,0,camRig);var lens=mk(new T.CylinderGeometry(.25,.3,.7,14),mat(0x2a2a2a),.75,1.75,0,camRig);lens.rotation.z=Math.PI/2;mk(new T.CircleGeometry(.22,14),basic(0x4a9ad8),1.11,1.75,0,camRig).rotation.y=Math.PI/2;
var CAM={x:G.x-6,z:G.z-4};
// eight little towers round its foot
var lt=[],ltRoof=[];for(var k=0;k<8;k++){var a=k/8*Math.PI*2,x=Math.cos(a)*48,z=Math.sin(a)*48,gnd=c.terrainH(G.x+x,G.z+z);lt.push({x:x,y:gnd+7,z:z,sx:4,sy:14,sz:4});ltRoof.push({x:x,y:gnd+16.5,z:z,sx:4,sy:5,sz:4,ry:Math.PI/4});solid(G.x+x-2,G.x+x+2,gnd,gnd+14,G.z+z-2,G.z+z+2);}
inst('Little watchtowers',new T.BoxGeometry(1,1,1),stone,lt,tg);inst('Little watchtower roofs',new T.ConeGeometry(.75,1,4),roofM,ltRoof,tg);
// the lift: a cage on the east side that rides between the ground and the top deck
var LX1=G.x+15.2,LX2=G.x+19.4,LZ1=G.z-2,LZ2=G.z+2,lift={y:G0,target:G0,moving:false};
var cage=new T.Group();tg.add(cage);mk(new T.BoxGeometry(4.2,.3,4),mat(0x9a9a9a,{metalness:.4}),17.3,-.15,0,cage);[[17.3,-2,4.2,.12],[17.3,2,4.2,.12],[19.4,0,.12,4]].forEach(function(w){mk(new T.BoxGeometry(w[2],2.2,w[3]),new T.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.35}),w[0],1.1,w[1],cage);});mk(new T.BoxGeometry(4.2,.2,4),steel,17.3,2.4,0,cage);
mk(new T.BoxGeometry(.4,H,.4),steel,19.8,G0+H/2,-2.2,tg);mk(new T.BoxGeometry(.4,H,.4),steel,19.8,G0+H/2,2.2,tg);
flat(LX1,LX2,LZ1,LZ2,function(){return lift.y;});var cageCols=[solid(LX1,LX2,G0,G0+2.2,LZ1-.15,LZ1+.05),solid(LX1,LX2,G0,G0+2.2,LZ2-.05,LZ2+.15),solid(LX2-.05,LX2+.15,G0,G0+2.2,LZ1,LZ2)];
function inCage(){return P.mode==='foot'&&!P.vehicle&&P.x>LX1&&P.x<LX2&&P.z>LZ1&&P.z<LZ2&&Math.abs(P.y-lift.y)<1.6;}
function stepLift(dt){if(lift.moving){var d=lift.target-lift.y,st=Math.sign(d)*Math.min(Math.abs(d),24*dt);lift.y+=st;if(inCage()||Math.abs(P.y-(lift.y-st))<1.6&&P.x>LX1&&P.x<LX2&&P.z>LZ1&&P.z<LZ2){P.y=lift.y;c.player.group.position.y=P.y;}if(Math.abs(d)<.01){lift.y=lift.target;lift.moving=false;c.message(lift.y>G0+1?'🔭 The top of the Humongous Watchtower — '+H+' m up. The Vehicle Camera is on the deck.':'Back on the ground.',2600);}}
  cage.position.y=lift.y;cageCols.forEach(function(k){k.y1=lift.y;k.y2=lift.y+2.2;});}
// ── the Vehicle Camera: a picture of every vehicle in the world, in an album ──
var album=null,photos={},queue=[],prenderer=null,pscene=null,pcam=null,dlg=null;
function category(k,v){var kd=v.kind||'',n=v.name||k;if(/plane|helicopter|jet/.test(kd)||/plane|heli|jet|fighter|bomber|hercules|angel|howler \(|korean air/i.test(n))return 'air';if(/boat|ship|sub|jetski/.test(kd)||/boat|ship|sub|ferry|raft|carrier|frigate|destroyer|island/i.test(n))return 'sea';if(v.gun||/tank|army|apc|rocket|artillery|jeep|military|rider|warband|citadel|humvee|missile|patrol/i.test(n))return 'army';return 'car';}
var CATS=[['army','🪖 Army'],['car','🚗 Cars'],['sea','🚤 Boats'],['air','✈️ Planes & helicopters']];
function setupPhoto(){if(prenderer)return true;try{var cv=document.createElement('canvas');cv.width=320;cv.height=200;prenderer=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});prenderer.outputEncoding=T.sRGBEncoding;prenderer.setSize(320,200,false);}catch(e){prenderer=null;return false;}
  pscene=new T.Scene();pscene.background=lin(0xcfe4f2);pscene.add(new T.HemisphereLight(0xffffff,0x6a7a5a,.9));var sun=new T.DirectionalLight(0xffffff,1.1);sun.position.set(5,9,6);pscene.add(sun);var gnd=new T.Mesh(new T.CircleGeometry(400,40),new T.MeshStandardMaterial({color:lin(0x9ab48a),roughness:1}));gnd.rotation.x=-Math.PI/2;pscene.add(gnd);pcam=new T.PerspectiveCamera(36,1.6,.1,2000);return true;}
function snap(k){var v=c.V[k];if(!v||!v.obj||!v.obj.group)return null;var src=v.obj.group,cl=src.clone(true);cl.position.set(0,0,0);cl.rotation.set(0,0,0);cl.visible=true;cl.traverse(function(o){o.visible=o.visible!==false||o===cl;});
  pscene.add(cl);var box=new T.Box3().setFromObject(cl),size=box.getSize(new T.Vector3()),ctr=box.getCenter(new T.Vector3());cl.position.y=-box.min.y;ctr.y-=box.min.y;var rad=Math.max(size.x,size.y,size.z)*.5+.5,dist=rad/Math.tan(18*Math.PI/180)*1.05;
  pcam.position.set(ctr.x+dist*.72,ctr.y+dist*.38,ctr.z+dist*.62);pcam.lookAt(ctr);pcam.far=dist*6;pcam.updateProjectionMatrix();var url=null;try{prenderer.render(pscene,pcam);url=prenderer.domElement.toDataURL('image/jpeg',.82);}catch(e){url=null;}pscene.remove(cl);return url;}
function buildAlbum(){var css=document.createElement('style');css.textContent="#vehicle-album{width:min(940px,96vw);max-height:92vh;overflow:auto;padding:14px 16px;border:1px solid #9ad0ff;border-radius:16px;background:#0e1822f6;color:#eaf4ff;font:14px 'Instrument Sans',sans-serif}#vehicle-album .top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}#vehicle-album .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}#vehicle-album button{cursor:pointer;border-radius:10px;border:1px solid #3a6a8a;background:#16283a;color:#eaf4ff;padding:7px 10px;font:600 13px 'Instrument Sans',sans-serif}#vehicle-album button.on{background:#9ad0ff;color:#0e1822}#vehicle-album .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}#vehicle-album figure{margin:0;background:#16283a;border-radius:10px;overflow:hidden}#vehicle-album img{display:block;width:100%;aspect-ratio:1.6;object-fit:cover;background:#22384c}#vehicle-album figcaption{padding:6px 8px;font-size:12px}";document.head.appendChild(css);
  dlg=document.createElement('dialog');dlg.id='vehicle-album';dlg.innerHTML='<div class="top"><b style="font:800 20px Kanit,sans-serif">📷 Every vehicle in the world</b><span class="prog"></span><button data-a="close">Close</button></div><div class="tabs">'+CATS.map(function(q,i){return '<button data-cat="'+q[0]+'"'+(i===0?' class="on"':'')+'>'+q[1]+' <span data-n="'+q[0]+'"></span></button>';}).join('')+'</div><div class="grid"></div>';document.body.appendChild(dlg);
  ['keydown','keyup'].forEach(function(ev){dlg.addEventListener(ev,function(e){e.stopPropagation();});});dlg.addEventListener('click',function(e){var b=e.target.closest('[data-cat],[data-a]');if(!b)return;if(b.dataset.a==='close'){dlg.close();return;}album.cat=b.dataset.cat;dlg.querySelectorAll('[data-cat]').forEach(function(x){x.classList.toggle('on',x===b);});drawAlbum();});
  album={cat:'army'};}
function drawAlbum(){if(!dlg)return;var keys=Object.keys(c.V),grid=dlg.querySelector('.grid');grid.innerHTML='';CATS.forEach(function(q){var n=keys.filter(function(k){return category(k,c.V[k])===q[0];}).length;dlg.querySelector('[data-n="'+q[0]+'"]').textContent='('+n+')';});
  keys.filter(function(k){return category(k,c.V[k])===album.cat;}).forEach(function(k){var f=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');img.alt=c.V[k].name||k;if(photos[k])img.src=photos[k];img.dataset.k=k;cap.textContent=c.V[k].name||k;f.appendChild(img);f.appendChild(cap);grid.appendChild(f);});
  var done=keys.filter(function(k){return photos[k];}).length;dlg.querySelector('.prog').textContent=done<keys.length?'📸 Taking pictures… '+done+' / '+keys.length:'📸 '+keys.length+' pictures';}
function openAlbum(){if(!dlg)buildAlbum();if(!setupPhoto()){c.message('The camera could not start on this computer.',2500);return;}if(document.pointerLockElement)document.exitPointerLock();queue=Object.keys(c.V).filter(function(k){return !photos[k];});dlg.showModal();drawAlbum();c.message('📸 Click… click… click! Taking a picture of every vehicle in the world.',2600);}
function stepAlbum(){if(!dlg||!dlg.open||!queue.length)return;for(var i=0;i<3&&queue.length;i++){var k=queue.shift(),u=snap(k);if(u){photos[k]=u;var img=dlg.querySelector('img[data-k="'+k+'"]');if(img)img.src=u;}}var keys=Object.keys(c.V),done=keys.filter(function(k){return photos[k];}).length;dlg.querySelector('.prog').textContent=queue.length?'📸 Taking pictures… '+done+' / '+keys.length:'📸 '+done+' pictures';}
// ── under the sea ──
var sea=new T.Group();sea.position.set(U.x,0,U.z);c.scene.add(sea);var F=FLOOR;
function seaY(x,z){return c.terrainH(U.x+x,U.z+z);}
var glass=new T.MeshStandardMaterial({color:lin(0xbfeaff),transparent:true,opacity:.3,roughness:.05,metalness:.1,side:T.DoubleSide,depthWrite:false});
var domes=[[0,0,14,'Town hall'],[30,-18,8],[-28,-20,8],[34,22,9],[-30,24,8],[0,40,7],[0,-42,7],[54,0,7]];domes.forEach(function(d){var gy=seaY(d[0],d[1]);var dm=new T.Mesh(new T.SphereGeometry(d[2],24,12,0,Math.PI*2,0,Math.PI/2),glass);dm.position.set(d[0],gy,d[1]);sea.add(dm);mk(new T.CylinderGeometry(d[2],d[2],.3,24),mat(0xd8c8a0),d[0],gy+.15,d[1],sea);
  var door=mk(new T.BoxGeometry(.4,3,2.4),mat(0x3a8aa8),d[0]+d[2]-.2,gy+1.5,d[1],sea);mk(new T.BoxGeometry(2,1.6,2),mat(0xe8a060),d[0]-d[2]*.3,gy+1.1,d[1]+d[2]*.2,sea);mk(new T.CylinderGeometry(.9,.9,.8,12),mat(0x6a4a2a),d[0]+d[2]*.2,gy+.7,d[1]-d[2]*.25,sea);});
(function(){var cv=document.createElement('canvas');cv.width=512;cv.height=128;var x=cv.getContext('2d');x.fillStyle='#1a5a7a';x.fillRect(0,0,512,128);x.fillStyle='#fff';x.font='bold 54px sans-serif';x.fillText('Bubbleton',100,84);var t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;var s=new T.Mesh(new T.PlaneGeometry(10,2.5),new T.MeshBasicMaterial({map:t}));s.position.set(15,seaY(15,0)+5,0);s.rotation.y=Math.PI/2;sea.add(s);})();
// shipwrecks
var hullM=mat(0x4a3424),sailM=mat(0xcfc6a8,{side:T.DoubleSide});function shipwreck(x,z,ry,tilt,len){var g=new T.Group(),gy=seaY(x,z);g.position.set(x,gy-.6,z);g.rotation.set(0,ry,tilt);sea.add(g);mk(new T.BoxGeometry(len,3.2,len*.3),hullM,0,1.4,0,g);var bow=mk(new T.ConeGeometry(len*.15,len*.3,4),hullM,len*.62,1.4,0,g);bow.rotation.z=-Math.PI/2;bow.rotation.x=Math.PI/4;mk(new T.BoxGeometry(len*.9,.3,len*.26),mat(0x6a4a30),0,3.05,0,g);
  var mast=mk(new T.CylinderGeometry(.25,.3,len*.6,8),wood,-len*.1,3+len*.25,0,g);mast.rotation.z=.5;var sail=mk(new T.PlaneGeometry(len*.3,len*.25),sailM,-len*.25,4+len*.2,0,g);sail.rotation.set(0,Math.PI/2,.5);mk(new T.BoxGeometry(2,2,.2),basic(0x050a10),len*.2,1.4,len*.15+.05,g);return g;}
var wrecks=[shipwreck(-70,-40,.4,.35,20),shipwreck(80,-70,2.1,-.3,26),shipwreck(-90,60,1.2,.5,16),shipwreck(95,75,-.7,.25,22),shipwreck(-20,-95,2.8,-.4,30)];
// sunken planes, a tank and little cars: copies of the real ones, tipped over on the sea floor
function sunkCopy(k,x,z,ry,rx,rz,dy){var v=c.V[k];if(!v||!v.obj||!v.obj.group)return null;var cl=v.obj.group.clone(true);cl.position.set(x,seaY(x,z)+(dy||0),z);cl.rotation.set(rx||0,ry,rz||0);cl.visible=true;sea.add(cl);return cl;}
function firstOf(test){var ks=Object.keys(c.V);for(var i=0;i<ks.length;i++)if(test(ks[i],c.V[ks[i]]))return ks[i];return null;}
var sunk=[];[['plane',-55,-75,.6,0,.5,-.6],[firstOf(function(k,v){return v.kind==='plane'&&/fighter|angel/i.test(v.name||'');}),60,40,2.4,.3,-.4,-.4],[firstOf(function(k,v){return v.kind==='helicopter';}),-60,95,1,.0,1.3,-.2],
  [firstOf(function(k,v){return /tank/i.test(v.name||k);}),40,-100,.3,0,2.8,.3],['buggy',-40,30,1.5,0,.4,-.3],[firstOf(function(k,v){return /sports|car/i.test(k)&&v.kind==='buggy';}),20,70,2.2,.2,0,-.2],[firstOf(function(k,v){return /taxi|jeep/i.test(k);}),-15,-70,.9,0,3.0,.4],[firstOf(function(k,v){return /truck/i.test(k);}),70,-20,-1,0,-.6,-.2],['motorcycle',-80,-5,2,1.4,0,-.1],[firstOf(function(k,v){return /police/i.test(k);}),45,100,.4,0,.3,-.2]].forEach(function(s){if(s[0]){var o=sunkCopy(s[0],s[1],s[2],s[3],s[4],s[5],s[6]);if(o)sunk.push({k:s[0],o:o});}});
// treasure chests
var chests=[];[[-66,-30],[78,-58],[-84,52],[90,84],[-10,-86],[0,6],[40,30],[-36,-50],[60,110],[-110,10],[110,-10],[20,-120]].forEach(function(p,i){var g=new T.Group(),gy=seaY(p[0],p[1]);g.position.set(p[0],gy,p[1]);g.rotation.y=i*1.3;sea.add(g);mk(new T.BoxGeometry(1.6,.9,1),mat(0x7a4a22),0,.45,0,g);mk(new T.BoxGeometry(1.64,.12,1.04),mat(0xd9a21a,{metalness:.7,roughness:.3}),0,.6,0,g);
  var lid=new T.Group();lid.position.set(0,.9,-.5);g.add(lid);mk(new T.BoxGeometry(1.6,.35,1),mat(0x7a4a22),0,.17,.5,lid);var gold=new T.Group();gold.visible=false;g.add(gold);for(var q=0;q<7;q++)mk(new T.SphereGeometry(.16,8,6),mat(0xffd21a,{metalness:.8,roughness:.25,emissive:lin(0x6a4a00)}),-.5+q*.17,.95+(q%2)*.08,(q%3-1)*.2,gold);
  chests.push({g:g,lid:lid,gold:gold,x:U.x+p[0],z:U.z+p[1],open:false,t:0});});
// kelp, coral, rocks, fish
var kelp=[],coral=[],rocks=[];for(var i=0;i<380;i++){var a=i*2.399,r=12+Math.sqrt(i)*7.5,x=Math.cos(a)*r,z=Math.sin(a)*r,gy=seaY(x,z);if(i%3===0)kelp.push({x:x,y:gy+3,z:z,sx:.25,sy:6+(i%5),sz:.25,color:[0x2a7a3a,0x3a8a2a,0x4a9a3a][i%3]});else if(i%3===1)coral.push({x:x,y:gy+.4,z:z,sx:.8+(i%4)*.3,sy:.6+(i%3)*.4,sz:.8+(i%4)*.3,color:[0xff6a8a,0xffa04a,0xc86aff,0xff4a4a,0x4ad0ff][i%5]});else rocks.push({x:x,y:gy+.3,z:z,sx:1+(i%4)*.5,sy:.8+(i%3)*.4,sz:1+(i%5)*.4,ry:i,color:0x5a6a6a});}
inst('Kelp',new T.CylinderGeometry(.5,.7,1,6),mat(0xffffff),kelp,sea);inst('Coral',new T.SphereGeometry(.5,8,6),mat(0xffffff),coral,sea);inst('Sea rocks',new T.DodecahedronGeometry(.6),mat(0xffffff),rocks,sea);
var fishMesh=new T.InstancedMesh(new T.ConeGeometry(.25,.9,6),mat(0xffffff),60);fishMesh.name='Fish';fishMesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,F+4,0),140);sea.add(fishMesh);for(var i=0;i<60;i++)fishMesh.setColorAt(i,lin([0xffb03a,0x3ad0ff,0xff5a8a,0xfff04a][i%4]));fishMesh.instanceColor.needsUpdate=true;
// diver villagers: dogs in bubble helmets and rangers in diving helmets, pottering between the domes
var villagers=[];for(var i=0;i<12;i++){var r,isDog=i%3!==2;if(isDog){r=c.buildDogModel({coat:[0xe7c79d,0xf6f4ee,0xc88a4a,0x8a6a4a][i%4],points:[0x94745c,0xd8c8b0,0x8a5a2a,0x4a3424][i%4],ears:i%2?'up':undefined,size:.9});var hb=new T.Mesh(new T.SphereGeometry(.7,14,10),new T.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.3,depthWrite:false}));r.head.add(hb);}else r=c.buildRanger({rifle:false,suit:[0xe8a020,0x3a8aa8][i%2],hat:'helmet'});
  sea.add(r.group);var d=domes[i%domes.length];villagers.push({r:r,dog:isDog,home:d,a:i*1.7,sp:.12+(i%4)*.03,ph:i});}
var bubbles=new T.InstancedMesh(new T.SphereGeometry(.12,6,4),new T.MeshStandardMaterial({color:0xe8f8ff,transparent:true,opacity:.55}),80);bubbles.name='Bubbles';bubbles.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,F/2,0),130);sea.add(bubbles);var bub=[];for(var i=0;i<80;i++)bub.push({x:(Math.random()-.5)*160,z:(Math.random()-.5)*160,y:F+Math.random()*13,s:.5+Math.random()});
// the underwater look: a sea-green haze when the camera goes below the surface
var under=false,saved=null,uwDome=new T.Mesh(new T.SphereGeometry(110,24,12),new T.MeshBasicMaterial({color:lin(0x0d4a5e),side:T.BackSide,fog:false}));uwDome.visible=false;uwDome.frustumCulled=false;   /* writes depth, so the sky and far islands stay hidden behind the sea-green */c.scene.add(uwDome);
function underwater(){var cam=c.camera;if(!cam||!c.scene.fog)return;var u=cam.position.y<-.3&&Math.hypot(cam.position.x-U.x,cam.position.z-U.z)<1400;
  if(u&&!under){saved={col:c.scene.fog.color.clone(),d:c.scene.fog.density};c.scene.fog.color.set(lin(0x0d4a5e));c.scene.fog.density=.022;uwDome.visible=true;under=true;}
  else if(!u&&under){if(saved){c.scene.fog.color.copy(saved.col);c.scene.fog.density=saved.d;}uwDome.visible=false;under=false;}
  if(under)uwDome.position.copy(cam.position);}
// ── the Sea Pup: a little yellow submarine moored at the pier ──
var SP=AW.sub,sub=new T.Group();sub.position.set(SP.x,0,SP.z);c.scene.add(sub);var yel=mat(0xffd21a,{roughness:.45,metalness:.2});
var hullS=mk(new T.SphereGeometry(1.6,20,14),yel,0,.2,0,sub);hullS.scale.set(2.1,1,1);mk(new T.SphereGeometry(.95,16,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0xbfeaff,transparent:true,opacity:.45,roughness:.05}),.6,1.05,0,sub);
mk(new T.CylinderGeometry(.35,.35,1.2,10),yel,-.4,1.5,0,sub);var prop=mk(new T.BoxGeometry(.1,1.4,.25),mat(0x3a3a3a),-3.5,.2,0,sub);[-1,1].forEach(function(s){mk(new T.BoxGeometry(1.2,.12,.9),yel,-2.6,.2,s*1.1,sub);mk(new T.SphereGeometry(.2,10,8),basic(0xfff6c0),3.3,.3,s*.6,sub);});
var pilot=c.buildDogModel({coat:0xe7c79d,points:0x94745c,size:.6});pilot.group.position.set(.6,.65,0);pilot.group.visible=false;sub.add(pilot.group);
function subFloor(x,z){return c.terrainH(x,z);}
function driveSub(v,dt){var k=c.input(),ax=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),ay=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),dive=k.ShiftLeft||k.ShiftRight?1:0,rise=k.Space?1:0;
  if(ay>0)v.v=Math.min(9,v.v+3*dt);else if(ay<0)v.v=Math.max(-4,v.v-3*dt);else v.v*=Math.exp(-.8*dt);v.theta-=ax*.9*dt;
  var f=c.fwd(v.theta),nx=sub.position.x+f.x*v.v*dt,nz=sub.position.z+f.z*v.v*dt,fl=subFloor(nx,nz);if(fl<v.depth-1.2&&fl<-1.6){sub.position.x=nx;sub.position.z=nz;}else{v.v*=Math.exp(-5*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.hint||0)){c.message('Too shallow for the Sea Pup — turn back out to sea.',2000);v.hint=c.clock()+3;}}
  var floor=subFloor(sub.position.x,sub.position.z);v.depth=Math.max(floor+1.3,Math.min(0,v.depth+(rise-dive)*3*dt));sub.position.y=v.depth+(v.depth>-.5?Math.sin(c.clock()*1.4)*.08:0);sub.rotation.set(0,v.theta,(rise-dive)*.12);prop.rotation.x+=v.v*dt*3;
  if(c.clock()>(v.tip||0)&&v.depth<-3){v.tip=c.clock()+30;c.message('🫧 Under the sea! Bubbleton, the shipwrecks and the treasure are west of the pier. Space rises.',3500);}return Math.abs(v.v);}
c.V.seapup={kind:'ship',name:'Sea Pup submarine',obj:{group:sub,pilot:pilot.group,cockpitEye:new T.Vector3(.9,1.2,0),camDist:11,camLift:2.5,drive:driveSub,
  exitSpot:function(){var v=c.V.seapup;v.depth=0;sub.position.y=0;var f=c.fwd(v.theta+Math.PI/2);return {x:sub.position.x+f.x*3,y:1,z:sub.position.z+f.z*3};}},theta:Math.PI/2,v:0,depth:0,enterR:0};
sub.rotation.y=Math.PI/2;
function nearSub(){return P.mode==='foot'&&!P.vehicle&&Math.hypot(P.x-sub.position.x,P.z-sub.position.z)<7;}
// ── prompts, update ──
function action(){if(P.mode!=='foot'||P.vehicle)return null;
  if(inCage()&&!lift.moving)return lift.y>G0+1?{text:'E · Ride the lift down to the ground',run:function(){lift.target=G0;lift.moving=true;}}:{text:'E · Ride the lift to the top of the Humongous Watchtower ('+H+' m)',run:function(){lift.target=G0+H;lift.moving=true;}};
  if(Math.abs(P.y-(G0+H))<2&&Math.hypot(P.x-CAM.x,P.z-CAM.z)<3.5)return {text:'E · Use the Vehicle Camera — take a picture of every vehicle in the world',run:openAlbum};
  if(nearSub())return {text:'E · Climb into the Sea Pup submarine (Shift dives, Space rises)',run:function(){c.teleportTo(c.V.seapup);}};
  return null;}
function near(){return Math.hypot(P.x-CX,P.z-CZ)<R+150||Math.hypot(P.x-U.x,P.z-U.z)<300;}
function hud(){if(!near())return false;var a=action();if(!a){if(onWalk()){document.getElementById('journey-title').textContent='Alliance Castle · the wall walk';}return false;}document.getElementById('journey-title').textContent=Math.hypot(P.x-G.x,P.z-G.z)<40?'The Humongous Watchtower':'Alliance Isle';var el=document.getElementById('interaction');el.textContent=a.text;el.style.display='block';return true;}
var tAcc=0,m4=new T.Matrix4(),qq=new T.Quaternion(),vv=new T.Vector3(),ss=new T.Vector3(1,1,1),ee=new T.Euler();
function update(dt){lod(dt);stepLift(dt);parapet();stepAlbum();underwater();tAcc+=dt;
  var d=Math.hypot(c.camera.position.x-U.x,c.camera.position.z-U.z);if(d>450)return;
  // fish swim in circles, bubbles rise, villagers wander, chests open when the Sea Pup comes close
  for(var i=0;i<60;i++){var sc=i%3,a=tAcc*(.25+sc*.08)+i*.5,rr=20+sc*35+(i%7)*2,x=Math.cos(a)*rr,z=Math.sin(a)*rr,y=F+3+sc*2+Math.sin(i+tAcc)*.6;ee.set(0,-a,Math.PI/2);qq.setFromEuler(ee);vv.set(x,y,z);m4.compose(vv,qq,ss);fishMesh.setMatrixAt(i,m4);}fishMesh.instanceMatrix.needsUpdate=true;
  for(var i=0;i<bub.length;i++){var b=bub[i];b.y+=dt*b.s*1.2;if(b.y>-.2)b.y=F+.5;vv.set(b.x,b.y,b.z);m4.makeTranslation(vv.x,vv.y,vv.z);bubbles.setMatrixAt(i,m4);}bubbles.instanceMatrix.needsUpdate=true;
  villagers.forEach(function(w){w.a+=dt*w.sp;var hd=w.home,rr=hd[2]+4+Math.sin(w.ph+tAcc*.3)*2,x=hd[0]+Math.cos(w.a)*rr,z=hd[1]+Math.sin(w.a)*rr;w.r.group.position.set(x,seaY(x,z),z);w.r.group.rotation.y=-w.a-Math.PI/2+Math.PI;var sw=Math.sin(tAcc*4+w.ph)*.4;
    if(w.dog){(w.r.legs||[]).forEach(function(l,j){l.rotation.z=sw*(j%2?1:-1);});}else if(w.r.limbs){w.r.limbs.legs[0].rotation.z=sw;w.r.limbs.legs[1].rotation.z=-sw;}});
  var sp=c.V.seapup;chests.forEach(function(ch){if(ch.open){if(ch.t<1){ch.t=Math.min(1,ch.t+dt*1.5);ch.lid.rotation.x=-1.3*ch.t;}return;}if(P.vehicle===sp&&sp.depth<-5&&Math.hypot(sub.position.x-ch.x,sub.position.z-ch.z)<6){ch.open=true;ch.gold.visible=true;var M=opts.mega;if(M&&M.economy)M.economy.coins=(M.economy.coins||0)+50;var left=chests.filter(function(q){return !q.open;}).length;c.message('💰 A treasure chest! +50 coins'+(left?' · '+left+' more hidden under the sea':' · you found them all!'),2600);if(c.chime)c.chime();}});}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},panelOpen:function(){return !!(dlg&&dlg.open);},
  wall:{r:R,top:TOP,segments:segs.length,cols:wallCols.length,gates:AW.gates.length},ramps:ramps,lift:lift,liftRect:{x1:LX1,x2:LX2,z1:LZ1,z2:LZ2},tower:{x:G.x,z:G.z,y:G0,h:H},cam:CAM,openAlbum:openAlbum,photos:photos,queue:function(){return queue;},category:category,stepAlbum:stepAlbum,
  sea:{x:U.x,z:U.z,floor:F},domes:domes.length,wrecks:wrecks.length,sunk:sunk,chests:chests,villagers:villagers,sub:sub,isUnder:function(){return under;},onWalk:onWalk};
};

/* Godzilla: a kaiju that sleeps in a burrow on Verdant Isle, roams the rainforest, hunts anyone it spots and is driven off by the jet's bombs. */
window.createGodzilla=function(c,ver){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,V=window.VERDANT,B=V.burrow,BY=B.y,denY=BY-B.depth,MAXHP=10;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
function wrap(a){while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;}
var earth=new T.MeshStandardMaterial({color:lin(0x5a4630),roughness:1,side:T.DoubleSide}),mossTop=new T.MeshStandardMaterial({color:lin(0x2f6b33),roughness:1,side:T.DoubleSide}),bone=new T.MeshStandardMaterial({color:lin(0xe6dfcf),roughness:.6});
// The burrow: a grassy mound over a pit, a roofed tunnel to the north, bones and glowing eggs in the den.
var gap=.62,mouth={x:B.x,z:B.z-B.r-B.tl-10};
var mound=new T.Mesh(new T.SphereGeometry(B.r+6,40,16,Math.PI*1.5+gap/2,Math.PI*2-gap,0,Math.PI/2),earth);mound.position.set(B.x,BY-.6,B.z);mound.scale.y=.55;mound.castShadow=mound.receiveShadow=true;mound.name='Burrow mound';c.scene.add(mound);
var cap=new T.Mesh(new T.SphereGeometry(B.r+6.5,40,8,Math.PI*1.5+gap/2,Math.PI*2-gap,0,Math.PI/3.2),mossTop);cap.position.copy(mound.position);cap.scale.y=.55;cap.name='Burrow moss';c.scene.add(cap);
var roof=new T.Mesh(new T.CylinderGeometry(B.tw/2+1.5,B.tw/2+1.5,B.tl+10,14,1,true,-Math.PI/2,Math.PI),earth);roof.rotation.x=-Math.PI/2;roof.position.set(B.x,BY+.4,B.z-B.r-B.tl/2+1);roof.name='Burrow tunnel';roof.castShadow=roof.receiveShadow=true;c.scene.add(roof);
var roofCap=new T.Mesh(new T.CylinderGeometry(B.tw/2+1.9,B.tw/2+1.9,B.tl+10,14,1,true,-Math.PI/4,Math.PI/2),mossTop);roofCap.rotation.x=-Math.PI/2;roofCap.position.copy(roof.position);c.scene.add(roofCap);
for(var i=0;i<22;i++){var a=i/22*Math.PI*2,cx=B.x+Math.cos(a)*(B.r+4),cz=B.z+Math.sin(a)*(B.r+4);if(cz<B.z-B.r+6&&Math.abs(cx-B.x)<B.tw/2+6)continue;c.colliders.push({x1:cx-4,x2:cx+4,y1:denY-2,y2:BY+10,z1:cz-4,z2:cz+4});}
[-1,1].forEach(function(s){c.colliders.push({x1:B.x+s*(B.tw/2+1.6)-1,x2:B.x+s*(B.tw/2+1.6)+1,y1:denY-2,y2:BY+9,z1:B.z-B.r-B.tl-6,z2:B.z-B.r+4});});
var floor=new T.Mesh(new T.CircleGeometry(B.r-.5,36),new T.MeshStandardMaterial({color:lin(0x4a3a2a),roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(B.x,denY+.06,B.z);floor.receiveShadow=true;c.scene.add(floor);
for(var i=0;i<12;i++){var qx=B.x+(rand(i,1)-.5)*34,qz=B.z+(rand(i,2)-.5)*30;var b=new T.Mesh(new T.CylinderGeometry(.25,.32,3+rand(i,3)*3,6),bone);b.position.set(qx,denY+.3,qz);b.rotation.z=Math.PI/2;b.rotation.y=rand(i,4)*6;c.scene.add(b);}
for(var i=0;i<3;i++){var sk=new T.Mesh(new T.SphereGeometry(.9,10,8),bone);sk.position.set(B.x-8+i*7,denY+.8,B.z-9+rand(i,5)*4);sk.scale.set(1.2,1,1.4);c.scene.add(sk);}
[[-2,0],[2,0],[-1,2],[1,2],[0,4],[0,-2]].forEach(function(q){var rib=new T.Mesh(new T.TorusGeometry(2.6,.18,6,14,Math.PI),bone);rib.position.set(B.x+12+q[0],denY+.2,B.z+8+q[1]);rib.rotation.y=Math.PI/2;c.scene.add(rib);});
var pool=new T.Mesh(new T.CircleGeometry(7,24),new T.MeshStandardMaterial({color:0x2fb8b0,emissive:0x1f8f8a,emissiveIntensity:.9,transparent:true,opacity:.8}));pool.rotation.x=-Math.PI/2;pool.position.set(B.x-6,denY+.1,B.z-14);c.scene.add(pool);
var nest=new T.Mesh(new T.TorusGeometry(5,1.1,8,24),new T.MeshStandardMaterial({color:lin(0x6b4a2a),roughness:1}));nest.rotation.x=-Math.PI/2;nest.position.set(B.x+10,denY+.5,B.z-8);c.scene.add(nest);
var eggMat=new T.MeshStandardMaterial({color:0xcfffe0,emissive:0x3fff9a,emissiveIntensity:1.8,roughness:.4});for(var i=0;i<6;i++){var a=i/6*Math.PI*2,egg=new T.Mesh(new T.SphereGeometry(1,12,10),eggMat);egg.position.set(B.x+10+Math.cos(a)*2.4,denY+1.2,B.z-8+Math.sin(a)*2.4);egg.scale.set(1,1.4,1);c.scene.add(egg);}
var fungusMat=new T.MeshStandardMaterial({color:0x9fe8ff,emissive:0x3fb8ff,emissiveIntensity:1.4});for(var i=0;i<30;i++){var a=rand(i,6)*Math.PI*2,r=B.r-1.5-rand(i,12)*3,f=new T.Mesh(new T.SphereGeometry(.5+rand(i,7)*.7,7,5),fungusMat);f.position.set(B.x+Math.cos(a)*r,denY+1+rand(i,8)*6,B.z+Math.sin(a)*r);c.scene.add(f);}
for(var i=0;i<6;i++){var a=rand(i,9)*Math.PI*2,r=B.r+12+rand(i,10)*12,sh=new T.Mesh(new T.SphereGeometry(1,7,5),mossTop);sh.position.set(B.x+Math.cos(a)*r,c.terrainH(B.x+Math.cos(a)*r,B.z+Math.sin(a)*r)+.6,B.z+Math.sin(a)*r);sh.scale.set(2+rand(i,11)*2,1.2,2+rand(i,11)*2);c.scene.add(sh);}
var boulder=new T.Mesh(new T.DodecahedronGeometry(9,1),new T.MeshStandardMaterial({color:lin(0x5a5450),roughness:.95}));boulder.position.set(mouth.x,BY+5,mouth.z+1);boulder.scale.set(1.15,.85,.7);boulder.castShadow=boulder.receiveShadow=true;boulder.name='Burrow boulder';boulder.userData.keep=true;c.scene.add(boulder);var boulderCol={x1:mouth.x-9,x2:mouth.x+9,y1:BY-1,y2:BY+12,z1:mouth.z-4,z2:mouth.z+6};c.colliders.push(boulderCol);var sealed=false;
window.createHarborSign(c,'GODZILLA’S BURROW · sleeps inside, roams the forest · jet bombs drive it off',mouth.x+12,mouth.z-6,{width:7});
// Kaiju scales lie in the den; they can only be taken while Godzilla is away or stunned, or while you wear the Catnip Cloak.
var scales=[[B.x-9,B.z+9],[B.x+2,B.z+13],[B.x-14,B.z-4]].map(function(q){var n=ver.addNode('scale',q[0],q[1]);n.hidden=true;n.group.visible=false;return n;});
// The kaiju: forward is +x, built to about 14 m.
var skin=new T.MeshStandardMaterial({color:lin(0x4a5c4f),roughness:.85}),belly=new T.MeshStandardMaterial({color:lin(0x7a7b60),roughness:.9}),plateMat=new T.MeshStandardMaterial({color:lin(0xbfc8c0),emissive:0x3fb8ff,emissiveIntensity:0,roughness:.5}),eyeMat=new T.MeshStandardMaterial({color:0xffa030,emissive:0xff8a1e,emissiveIntensity:1.6}),tooth=new T.MeshStandardMaterial({color:0xf2efe6,roughness:.5});
function bx(w,h,d,m,x,y,z,parent){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
var g=new T.Group();g.rotation.order='YZX';g.name='Godzilla';c.scene.add(g);
var body=new T.Group();g.add(body);
bx(2.8,2.4,3.4,skin,0,6,0,body);
var torso=new T.Group();torso.position.set(0,7,0);body.add(torso);
bx(3.4,3.2,3.8,skin,.2,1.4,0,torso);bx(2.4,2.8,2.6,belly,1.4,1.3,0,torso);
var chest=bx(3.6,2.8,4,skin,.6,4,0,torso);chest.rotation.z=-.2;
var neck=bx(1.8,2.2,1.8,skin,1.9,5.6,0,torso);neck.rotation.z=-.5;
var head=new T.Group();head.position.set(2.9,6.6,0);torso.add(head);
bx(2.4,2,2.2,skin,0,0,0,head);bx(2.2,1.2,1.8,skin,1.8,-.3,0,head);
var jaw=new T.Group();jaw.position.set(.6,-.8,0);head.add(jaw);bx(2.6,.6,1.6,belly,1.3,-.3,0,jaw);
for(var i=0;i<4;i++){bx(.2,.4,.2,tooth,1+i*.5,-.1,.7,jaw);bx(.2,.4,.2,tooth,1+i*.5,-.1,-.7,jaw);bx(.2,.45,.2,tooth,1+i*.5,-1,.75,head);bx(.2,.45,.2,tooth,1+i*.5,-1,-.75,head);}
[1,-1].forEach(function(s){var e=new T.Mesh(new T.SphereGeometry(.3,10,8),eyeMat);e.position.set(.9,.4,s*.95);head.add(e);bx(.9,.3,.5,skin,.9,.75,s*.95,head);});
var arms=[1,-1].map(function(s){var a=new T.Group();a.position.set(.8,4.6,s*2.1);torso.add(a);bx(.9,2.4,.9,skin,.2,-1.1,0,a);var fore=new T.Group();fore.position.set(.2,-2.2,0);a.add(fore);bx(.8,2,.8,skin,.4,-.9,0,fore);for(var i=0;i<3;i++)bx(.5,.18,.18,tooth,.95,-1.9,(i-1)*.3,fore);fore.rotation.z=-.8;return a;});
var legs=[1,-1].map(function(s){var l=new T.Group();l.position.set(-.2,6,s*1.5);body.add(l);bx(1.8,3.4,1.9,skin,0,-1.5,0,l);var shin=new T.Group();shin.position.set(0,-3.1,0);l.add(shin);bx(1.4,2.6,1.5,skin,.2,-1.3,0,shin);bx(2.6,.8,1.9,skin,.7,-2.6,0,shin);for(var i=0;i<3;i++)bx(.7,.5,.4,tooth,2.2,-2.6,(i-1)*.6,shin);return {g:l,shin:shin};});
var tail=[],parent=body;for(var i=0;i<8;i++){var seg=new T.Group();seg.position.set(i?-1.7:-1.4,i?0:6,0);parent.add(seg);var sz=2.4-i*.26;bx(1.9,sz,sz,skin,-.85,0,0,seg);var pl=new T.Mesh(new T.OctahedronGeometry(1),plateMat);pl.position.set(-.85,sz/2+.3,0);pl.scale.set(.5,.9-i*.08,.16);seg.add(pl);tail.push(seg);parent=seg;}
[[-1.3,2.8,1.6],[-1.1,4.6,2.1],[-.7,6.1,1.5]].forEach(function(q){var pl=new T.Mesh(new T.OctahedronGeometry(1),plateMat);pl.position.set(q[0],q[1],0);pl.scale.set(.6,q[2],.2);torso.add(pl);});
var beam=new T.Mesh(new T.CylinderGeometry(.5,1.6,1,10,1,true),new T.MeshBasicMaterial({color:0x8feaff,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide}));beam.visible=false;c.scene.add(beam);
var scorch=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xbff6ff,transparent:true,opacity:.7,depthWrite:false}));scorch.visible=false;c.scene.add(scorch);
var home={x:B.x-4,z:B.z+2};
var S={state:'sleep',hp:MAXHP,wins:0,timer:150,phase:0,cool:0,route:[],lost:0,roar:0,breath:0,downT:0,crouch:1,hurt:0,deep:0,sink:false,theta:Math.PI/2,introShown:false,stomp:0,finish:0,dead:false,dying:0,wet:0};
// Godzilla's feet are solid: bullets, shells and people stop at them. The box follows it; it is parked far away while it sleeps underground.
var feet={keep:true,x1:0,x2:0,y1:-9999,y2:-9999,z1:0,z2:0};c.colliders.push(feet);
var wakeMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}),wakes=[];for(var wi=0;wi<6;wi++){var wk=new T.Mesh(new T.RingGeometry(.6,1,16),wakeMat.clone());wk.rotation.x=-Math.PI/2;wk.visible=false;c.scene.add(wk);wakes.push({mesh:wk,t:9});}
var target=new T.Vector3();
g.position.set(home.x,denY,home.z);g.rotation.y=S.theta;
function inBurrow(x,z){return Math.hypot(x-B.x,z-B.z)<B.r+6||(Math.abs(x-B.x)<B.tw/2+4&&z<B.z&&z>mouth.z-4);}
function inTunnel(x,z){return Math.abs(x-B.x)<B.tw/2+4&&z<B.z-B.r+2&&z>mouth.z-2;}
function distToPlayer(){return Math.hypot(P.x-g.position.x,P.z-g.position.z);}
function sees(){if(c.stealth()||c.isDown()||ver.inside())return false;var d=distToPlayer();return d<(S.state==='hunt'?(P.mode==='plane'?420:170):110)&&P.y<g.position.y+80;}
function pickWaypoint(){for(var i=0;i<40;i++){var a=Math.random()*Math.PI*2,r=50+Math.random()*190,x=B.x+Math.cos(a)*r,z=B.z+Math.sin(a)*r;if(c.terrainH(x,z)<-9||Math.hypot(x-V.x,z-V.z)<75||inBurrow(x,z))continue;return {x:x,z:z};}return {x:mouth.x,z:mouth.z-30};}
function walkTo(x,z,speed,dt){var dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz);if(d<.5)return 0;var want=Math.atan2(-dz,dx),err=wrap(want-S.theta);S.theta+=Math.max(-1.1*dt,Math.min(1.1*dt,err));var f=c.fwd(S.theta),slow=Math.abs(err)>1?.35:1,step=Math.min(d,speed*slow*dt),nx=g.position.x+f.x*step,nz=g.position.z+f.z*step;// it wades: the sea bed is walkable down to 12 m, slower, with a wake; beyond that it turns back
  var th=c.terrainH(nx,nz);if(th<-12&&!inBurrow(nx,nz))return -1;if(th<0)step*=.7;g.position.x+=f.x*step;g.position.z+=f.z*step;if(th<0){S.wet+=dt;if(S.wet>.35){S.wet=0;var w=wakes.find(function(q){return q.t>=1;})||wakes[0];w.t=0;w.mesh.visible=true;w.mesh.position.set(g.position.x,.15,g.position.z);w.mesh.scale.setScalar(4);}}S.phase+=step*.75;return d-step;}
function roar(seconds){S.roar=seconds;c.message('🦖 GODZILLA ROARS! Run, or get the jet.',2600);c.chime();}
function wake(){if(S.state!=='sleep')return;S.deep=0;S.state='hunt';S.lost=0;S.route=[];roar(1.6);}
function goHome(){S.state='home';S.route=[{x:mouth.x,z:mouth.z-6},{x:B.x,z:B.z-B.r-2},home];}
function startRoam(){S.state='roam';S.route=[{x:mouth.x,z:mouth.z-10},pickWaypoint(),pickWaypoint(),pickWaypoint()];S.timer=90;}
function breathAt(){S.breath=1.4;S.cool=6.5;var ahead=c.fwd(S.theta);target.set(P.x,Math.max(c.terrainH(P.x,P.z),0)+.8,P.z);var mx=g.position.x+ahead.x*4,mz=g.position.z+ahead.z*4,my=g.position.y+12.8,dx=target.x-mx,dz=target.z-mz,L=Math.hypot(dx,dz);
  var px=P.x-mx,pz=P.z-mz,t=Math.max(0,Math.min(1,(px*dx+pz*dz)/(L*L||1))),off=Math.hypot(px-dx*t,pz-dz*t);
  if(off<7&&P.y<my+6)c.damage(1,{x:mx,z:mz});if(c.demolish)c.demolish({x:target.x,y:target.y,z:target.z},6);c.message('Godzilla breathes atomic fire!',1500);}
function stompAt(){S.cool=2.4;S.stomp=.5;if(distToPlayer()<14&&P.y<g.position.y+8){c.damage(1,{x:g.position.x,z:g.position.z});c.message('Godzilla stomps!',1200);}}
function die(){S.state='dead';S.dying=9;S.breath=0;beam.visible=false;S.wins++;feet.y1=feet.y2=-9999;scales.forEach(function(n){n.hidden=false;});c.message('☠️ GODZILLA IS SLAIN! The kaiju sinks into the earth. The burrow is yours — and its scales are yours for good.',7000);c.chime();}
function bomb(p,r){if(S.dead)return false;var d=Math.hypot(p.x-g.position.x,p.z-g.position.z);if(d>r+7||Math.abs(p.y-g.position.y)>24||S.sink)return false;
  if(S.state==='down'){S.finish++;S.hurt=.6;if(S.finish>=3)die();else c.message('Finishing blow '+S.finish+'/3 — keep hitting it while it is down!',1800);return true;}
  S.hp=Math.max(0,Math.ceil(S.hp)-(r>20?5:3));S.hurt=.6;
  if(S.hp<=0){S.state='down';S.downT=12;S.finish=0;S.wins++;S.breath=0;beam.visible=false;c.message('💥 GODZILLA GOES DOWN! Hit it three more times in the next twelve seconds to finish it — or it crawls home to sleep it off.',5200);c.chime();}
  else{c.message('Direct hit! Godzilla '+Math.ceil(S.hp)+'/'+MAXHP,1600);if(S.state==='sleep'){S.state='hunt';S.deep=0;roar(1.4);}else if(S.state!=='hunt'){S.state='hunt';S.lost=0;}}
  return true;}
function update(dt){var now=c.clock();wakes.forEach(function(w){if(w.t>=1)return;w.t+=dt*.5;w.mesh.scale.setScalar(4+w.t*14);w.mesh.material.opacity=Math.max(0,.7-w.t*.8);if(w.t>=1)w.mesh.visible=false;});
  if(S.state==='dead'){if(S.dying>0){S.dying-=dt;g.rotation.z=Math.max(-1.5,g.rotation.z-dt*.8);g.position.y-=dt*(S.dying<6?4:0);}else{g.visible=false;S.dead=true;}return;}
  sealed=!!(c.gate&&!c.gate('burrow'));boulder.visible=sealed;boulderCol.y1=sealed?BY-1:-9999;boulderCol.y2=sealed?BY+12:-9999;
  if(sealed){if(S.state!=='sleep'){S.state='sleep';g.position.set(home.x,denY,home.z);S.theta=Math.PI/2;}S.timer=150;S.deep=0;scales.forEach(function(n){n.hidden=true;});if(P.mode==='foot'&&ver.nearby()&&Math.hypot(P.x-mouth.x,P.z-mouth.z)<26)c.gateHint('burrow');}
  if(!sealed&&!S.introShown&&ver.nearby()&&P.mode==='foot'&&Math.hypot(P.x-mouth.x,P.z-mouth.z)<90){S.introShown=true;c.message('A huge burrow. Something enormous sleeps inside — the Catnip Cloak keeps it asleep, and the jet’s bombs can drive it off.',6000);}
  var d=distToPlayer(),ter=c.terrainH(g.position.x,g.position.z);
  if(S.hurt>0){S.hurt-=dt;skin.emissive.setHex(0xff3020);skin.emissiveIntensity=Math.max(0,S.hurt)*1.2;}else skin.emissiveIntensity=0;
  if(S.state==='sleep'){S.timer-=dt;if(S.deep>0)S.deep-=dt;S.hp=Math.min(MAXHP,S.hp+dt/10);g.position.y=denY;g.rotation.z=Math.max(-1.25,g.rotation.z-dt*1.2);body.scale.y=1+Math.sin(now*1.3)*.02;eyeMat.emissiveIntensity=.15;jaw.rotation.z=-.08;
    if(S.deep<=0&&sees()&&d<42&&P.mode==='foot')wake();else if(S.timer<=0&&S.deep<=0){startRoam();}
    if(S.state==='sleep'){S.phase=0;}}
  else if(S.state!=='down'&&S.state!=='retreat'){g.rotation.z=Math.min(0,g.rotation.z+dt*1.6);eyeMat.emissiveIntensity=1.6;}
  if(S.state==='roam'||S.state==='home'){var wp=S.route[0],res=wp?walkTo(wp.x,wp.z,4.2,dt):0;if(!wp||res<2){S.route.shift();if(!S.route.length){if(S.state==='home'){S.state='sleep';S.timer=150;S.theta=Math.PI/2;}else goHome();}}else if(res<0){S.route[0]=pickWaypoint();}
    if(S.state==='roam'){S.timer-=dt;if(S.timer<=0)goHome();}
    if(sees()&&d<110&&!S.deep){S.state='hunt';S.lost=0;roar(1.4);}}
  if(S.state==='hunt'){S.cool-=dt;if(sees())S.lost=0;else S.lost+=dt;
    if(S.lost>7){goHome();}
    else if(S.roar<=0&&S.breath<=0){var nearLab=Math.hypot(P.x-V.x,P.z-V.z)<50,hisLab=Math.hypot(g.position.x-V.x,g.position.z-V.z);
      if(inBurrow(g.position.x,g.position.z)&&!inBurrow(P.x,P.z)){walkTo(mouth.x,mouth.z-12,5.5,dt);}
      else if(hisLab<60&&nearLab){if(S.cool<=0&&d<90)breathAt();}
      else if(d>12){var r2=walkTo(P.x,P.z,5.5,dt);if(r2<0&&S.cool<=0&&d<90)breathAt();}
      if(S.cool<=0){if(d<13)stompAt();else if(d>20&&d<90&&sees()&&P.y<g.position.y+45)breathAt();}}}
  if(S.state==='down'){S.downT-=dt;g.rotation.z=Math.max(-1.4,g.rotation.z-dt*1.4);if(S.downT<=0){S.sink=true;S.state='retreat';}}
  if(S.state==='sleep'||inBurrow(g.position.x,g.position.z)){feet.y1=feet.y2=-9999;}else{feet.x1=g.position.x-4;feet.x2=g.position.x+4;feet.z1=g.position.z-4;feet.z2=g.position.z+4;feet.y1=g.position.y-1;feet.y2=g.position.y+22;}
  if(S.state==='retreat'){g.position.y-=5*dt;if(g.position.y<ter-24){S.sink=false;g.position.set(home.x,denY,home.z);g.rotation.z=-1.25;S.theta=Math.PI/2;S.state='sleep';S.deep=150;S.timer=160;S.hp=MAXHP;c.message('Godzilla is sound asleep in its burrow. Fetch the kaiju scales before it stirs!',4000);}}
  else if(S.state!=='sleep')g.position.y=inBurrow(g.position.x,g.position.z)&&!inTunnel(g.position.x,g.position.z)&&Math.hypot(g.position.x-B.x,g.position.z-B.z)<B.r?denY:ter;
  S.crouch+=((inTunnel(g.position.x,g.position.z)?.74:1)-S.crouch)*Math.min(1,dt*3);body.scale.y=S.state==='sleep'?body.scale.y:S.crouch;
  g.rotation.y=S.theta;
  // animation
  var moving=S.state==='roam'||S.state==='home'||(S.state==='hunt'&&d>12),ph=S.phase;
  legs[0].g.rotation.z=moving?Math.sin(ph)*.5:0;legs[1].g.rotation.z=moving?-Math.sin(ph)*.5:0;legs[0].shin.rotation.z=moving?(Math.sin(ph+1)+1)*.22:0;legs[1].shin.rotation.z=moving?(-Math.sin(ph+1)+1)*.22:0;
  body.position.y=moving?Math.abs(Math.sin(ph))*.3:0;arms[0].rotation.z=-.3+(moving?Math.sin(ph)*.2:0);arms[1].rotation.z=-.3-(moving?Math.sin(ph)*.2:0);
  tail.forEach(function(seg,i){seg.rotation.y=Math.sin(now*2.2-i*.55)*(i?.11:.05);seg.rotation.z=i?.07:0;});
  if(S.roar>0){S.roar-=dt;head.rotation.z=.45;jaw.rotation.z=-.6;plateMat.emissiveIntensity=1.2;}
  else if(S.breath>0){S.breath-=dt;head.rotation.z=.1;jaw.rotation.z=-.5;plateMat.emissiveIntensity=2;var f=c.fwd(S.theta),mx=g.position.x+f.x*4.2,mz=g.position.z+f.z*4.2,my=g.position.y+12.6,mid=new T.Vector3((mx+target.x)/2,(my+target.y)/2,(mz+target.z)/2),len=Math.hypot(target.x-mx,target.y-my,target.z-mz);
    beam.visible=true;beam.position.copy(mid);beam.lookAt(target);beam.rotateX(Math.PI/2);beam.scale.set(1,len,1);beam.material.opacity=.5+Math.random()*.4;scorch.visible=true;scorch.position.copy(target);scorch.scale.setScalar(3+Math.sin(now*20)*1.2);if(S.breath<=0){beam.visible=false;scorch.visible=false;}}
  else{head.rotation.z=S.state==='sleep'?0:Math.sin(now*1.1)*.05;jaw.rotation.z=S.state==='sleep'?-.08:-.12;plateMat.emissiveIntensity=Math.max(0,plateMat.emissiveIntensity-dt*2);}
  if(S.stomp>0){S.stomp-=dt;legs[0].g.rotation.z=-.6;}
  scales.forEach(function(n){n.hidden=inBurrow(g.position.x,g.position.z)&&S.deep<=0&&!c.stealth()&&S.state!=='retreat'&&S.state!=='down';});
}
function status(){if(!ver.nearby())return null;if(S.state==='dead')return 'Godzilla was slain here · the burrow and its scales are yours';if(S.state==='sleep'||S.state==='retreat')return null;var d=Math.round(distToPlayer());if(S.state==='down')return 'Godzilla is down! Finishing blows '+S.finish+'/3 · '+Math.ceil(S.downT)+' s before it crawls away';return 'Godzilla '+Math.ceil(S.hp)+'/'+MAXHP+' · '+d+' m away · '+(S.state==='hunt'?'it has seen you — bombs from the jet drive it off':'roaming the forest');}
c.zillaStatus=status;
return {update:update,bomb:bomb,save:function(){return {wins:S.wins,dead:S.dead||S.state==='dead'};},restore:function(s){if(!s)return;S.wins=Math.max(0,Math.floor(Number(s.wins)||0));if(s.dead===true){S.state='dead';S.dead=true;S.dying=0;g.visible=false;feet.y1=feet.y2=-9999;scales.forEach(function(n){n.hidden=false;});}else if(S.state==='dead'){S.state='sleep';S.dead=false;S.dying=0;g.visible=true;g.position.set(home.x,denY,home.z);g.rotation.z=-1.25;S.hp=MAXHP;}},dead:function(){return S.dead||S.state==='dead';},die:die,state:function(){return S.state;},hp:function(){return Math.ceil(S.hp);},S:S,group:g,wake:wake,startRoam:startRoam,home:home,mouth:mouth,scales:scales,burrow:B};
};

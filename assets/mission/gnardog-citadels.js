/* The Gnardog Citadels — dictated through the bug box from the Gunship over the warband camp: "can the gnardogs have five giant
   castles and can the gnardogs shoot guns at us and can we take out their castles and can they have tanks that dogs can drive and
   planes that dogs can drive and boats that dogs can drive, all of them with guns, super cool, cars with guns, lots of castles and
   bridges to each of them, and you can take out the cannons".
   Five citadels stand on the wild west half of the Gnardog homeland, joined in a ring by five high bridges. Each one is a walled
   yard with a gate in every side, four corner towers carrying cannons that shell you, gnardog gunners on the wall walk, a spiked
   keep with ember windows, a ramp up to the wall walk, two patrol tanks on the yard, a bat-winged Howler bomber circling above, and
   a Fang racer with a bolt thrower patrolling each bridge; three Fang cutters prowl the sea off the west shore. Everything shoots
   and everything can be wrecked: bombs and shells (or your guns) kill gunners, cannons and vehicles, and enough blasts inside the
   walls bring the whole citadel down — the keep sinks, the towers lean, the windows go dark. Fallen citadels stay fallen (saved)
   until the gnardogs rebuild them a quarter of an hour later. */
window.GNARDOG_CITADELS={pads:[
  {id:'fangspire',name:'Fangspire',x:-1250,z:-640,y:52},
  {id:'howlfort',name:'Howlfort',x:-1300,z:-860,y:60},
  {id:'bonekeep',name:'Bonekeep',x:-1440,z:-760,y:48},
  {id:'rustwatch',name:'Rustwatch',x:-1400,z:-560,y:44},
  {id:'snarlhold',name:'Snarlhold',x:-1260,z:-460,y:40}],
  padR:56,blend:40,wall:70,wallH:9,keep:{size:24,h:24},landing:{x:-1160,z:-640,y:40,r:16,blend:18},ring:[[0,1],[1,2],[2,3],[3,4],[4,0]],centre:{x:-1330,z:-660},rebuild:900};
(function(){var C=window.GNARDOG_CITADELS,names=['Fang Bridge','Howl Bridge','Bone Bridge','Rust Bridge','Snarl Bridge'];C.ring.forEach(function(pair,k){var a=C.pads[pair[0]],b=C.pads[pair[1]],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),ex=dx/L,ez=dz/L,e=C.padR-3;
  window.ISLAND_BRIDGES.push({id:'citadel'+k,name:names[k],a:{x:a.x+ex*e,z:a.z+ez*e},b:{x:b.x-ex*e,z:b.z-ez*e},signA:'Bridge to '+b.name,signB:'Bridge to '+a.name,citadel:true});});})();
window.createGnardogCitadels=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.GNARDOG_CITADELS,H=window.GNARDOG_HOMELAND,PR=C.padR,WS=C.wall,WH=C.wallH,KS=C.keep.size,KH=C.keep.h,hw=WS/2,MAXHP=20;
var cits=[],bolts=[],shells=[],puffs=[],boats=[],cars=[],introShown=false,kills={gunners:0,cannons:0,tanks:0,planes:0,cars:0,boats:0,citadels:0},tmpV=new T.Vector3();
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
var iron=mat(0x3a3f44,{metalness:.6,roughness:.5}),dark=mat(0x23262b,{roughness:.9}),stone=mat(0x4a4650,{roughness:.95}),flag=mat(0x3a363e,{roughness:.95}),rust=mat(0x6a3f2a,{metalness:.4,roughness:.7}),bone=mat(0xe8dcc0,{roughness:.6}),rubber=mat(0x1e2126),wing=mat(0x4a2a33,{roughness:.9,side:T.DoubleSide}),
  ember=new T.MeshStandardMaterial({color:0xff7a1a,emissive:0xff5a10,emissiveIntensity:2.2}),banner=mat(0x5a1a22,{roughness:.9,side:T.DoubleSide}),smokeMat=new T.MeshStandardMaterial({color:0x2a2a2a,transparent:true,opacity:.55,roughness:1}),boltMat=mat(0xe8dcc0),shellMat=mat(0x1a1c1f,{metalness:.3,roughness:.5});
function box(name,w,h,d,x,y,z,m,parent){return K.box(name,[w,h,d],[x,y,z],m,parent);}
function solid(x1,x2,y1,y2,z1,z2){var cl={x1:Math.min(x1,x2),x2:Math.max(x1,x2),y1:y1,y2:y2,z1:Math.min(z1,z2),z2:Math.max(z1,z2),keep:true};c.colliders.push(cl);return cl;}
function flat(x1,x2,z1,z2,y){var pl={x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),yAt:function(){return y;}};c.platforms.push(pl);return pl;}
function dog(parent,x,y,z,s,ry){var d=c.buildGnardog({color:0x4a4e6a,dark:0x2a2c40,scale:1});d.group.scale.setScalar(s);d.group.position.set(x,y,z);d.group.rotation.y=ry||0;parent.add(d.group);return d;}
function keepAll(g){g.traverse(function(o){o.userData.keep=true;});}
function playerPos(){if(P.vehicle&&P.vehicle.obj&&P.vehicle.obj.group){var q=P.vehicle.obj.group.position;return {x:q.x,y:q.y+1,z:q.z};}return {x:P.x,y:P.y+1,z:P.z};}
function hidden(){return !!(c.stealth&&c.stealth());}
function groundAt(x,z){var b=c.bridgeH?c.bridgeH(x,z):null;var h=c.terrainH(x,z);return b!==null&&b!==undefined?Math.max(b,h):h;}
function puff(x,y,z,s,dark2){var p=puffs.find(function(q){return !q.live;});if(!p)return;p.live=true;p.life=dark2?2.2:1.1;p.mesh.visible=true;p.mesh.position.set(x,y,z);p.mesh.scale.setScalar(s||1);p.dark=!!dark2;}
for(var i=0;i<28;i++){var pm=new T.Mesh(new T.SphereGeometry(1,8,6),smokeMat);pm.visible=false;pm.name='Citadel smoke';c.scene.add(pm);puffs.push({mesh:pm,live:false,life:0});}
for(var i=0;i<48;i++){var bm=new T.Mesh(new T.BoxGeometry(.7,.1,.1),boltMat);bm.visible=false;bm.name='Citadel bolt';c.scene.add(bm);bolts.push({mesh:bm,live:false,life:0,vel:new T.Vector3()});}
for(var i=0;i<20;i++){var sm=new T.Mesh(new T.SphereGeometry(.38,8,6),shellMat);sm.visible=false;sm.name='Citadel shell';c.scene.add(sm);shells.push({mesh:sm,live:false,life:0,vel:new T.Vector3()});}
/* ── one citadel: pad, walls with four gates, corner towers with cannons, the keep, the ramp to the wall walk, gunners, tanks, a bomber ── */
function cannon(cit,lx,ly,lz){var g=new T.Group();g.position.set(lx,ly,lz);cit.group.add(g);var ped=new T.Mesh(new T.CylinderGeometry(1,1.3,.8,10),iron);ped.position.y=.4;g.add(ped);var mount=new T.Group();mount.position.y=.9;g.add(mount);box('Cannon mount',1.6,.8,1.3,0,.3,0,rust,mount);var pitchG=new T.Group();pitchG.position.set(.3,.7,0);mount.add(pitchG);
  var bar=new T.Mesh(new T.CylinderGeometry(.26,.34,3.6,10),dark);bar.rotation.z=-Math.PI/2;bar.position.x=1.5;pitchG.add(bar);var muz=new T.Mesh(new T.CylinderGeometry(.36,.36,.4,10),iron);muz.rotation.z=-Math.PI/2;muz.position.x=3.2;pitchG.add(muz);var fl=new T.Mesh(new T.ConeGeometry(.5,1.4,6),ember);fl.rotation.z=-Math.PI/2;fl.position.x=4.1;fl.visible=false;pitchG.add(fl);
  var cn={cit:cit,g:g,mount:mount,pitchG:pitchG,flame:fl,x:cit.x+lx,y:cit.y+ly,z:cit.z+lz,hp:2,dead:false,cool:2+Math.random()*3,flash:0};cit.cannons.push(cn);return cn;}
function gunner(cit,lx,lz,ry){var d=dog(cit.group,lx,WH,lz,.55,ry);var gun=box('Bolt thrower',1.3,.12,.12,1.2,1.7,0,iron,d.group);var gn={cit:cit,d:d,g:d.group,x:cit.x+lx,z:cit.z+lz,y:cit.y+WH,hp:2,dead:false,cool:1+Math.random()*2.5,ry:ry};cit.gunners.push(gn);return gn;}
function buildTank(){var g=new T.Group();g.rotation.order='YZX';box('Tank hull',4.6,1.1,2.8,0,1.05,0,rust,g);box('Tank track',4.9,.9,.7,0,.45,1.55,rubber,g);box('Tank track',4.9,.9,.7,0,.45,-1.55,rubber,g);box('Tank glacis',1.2,.9,2.6,2.6,1.1,0,iron,g);var tur=new T.Group();tur.position.set(-.3,1.6,0);g.add(tur);box('Tank turret',2.3,.8,2.1,0,.4,0,iron,tur);var bar=new T.Mesh(new T.CylinderGeometry(.16,.2,3.2,8),dark);bar.rotation.z=-Math.PI/2;bar.position.set(2.2,.45,0);tur.add(bar);
  for(var k=0;k<5;k++){var sp=new T.Mesh(new T.ConeGeometry(.12,.6,5),bone);sp.position.set(3.2,.9+k*.0,-1+k*.5);sp.rotation.z=-1.1;g.add(sp);}var drv=dog(g,-.9,2.0,0,.38,0);box('Skull totem',.4,.4,.4,-2.2,1.9,0,bone,g);return {group:g,turret:tur,driver:drv};}
function buildPlane(){var g=new T.Group();g.rotation.order='YZX';box('Howler fuselage',4.4,1.0,1.2,0,0,0,dark,g);box('Howler nose',1.2,.8,.9,2.6,0,0,rust,g);var prop=new T.Mesh(new T.BoxGeometry(.1,2.4,.2),iron);prop.position.x=3.3;g.add(prop);[-1,1].forEach(function(s){var w=box('Howler wing',3.2,.08,5.2,-.4,.3,s*3.2,wing,g);w.rotation.x=s*.12;for(var k=0;k<3;k++)box('Wing spar',.12,.14,5,-1.4+k*1.3,.38,s*3.2,bone,g);});
  box('Howler tail',1.2,1.1,.1,-2.4,.6,0,wing,g);box('Howler tail',1.4,.08,2.6,-2.3,.2,0,wing,g);var pil=dog(g,-.3,.6,0,.34,0);var gun=box('Bolt thrower',1.4,.12,.12,1.6,.5,.5,iron,g);return {group:g,prop:prop,pilot:pil};}
function buildCar(){var g=new T.Group();g.rotation.order='YZX';box('Racer hull',3.6,.8,2,0,.95,0,rust,g);box('Racer ram',.5,.9,2.4,2.0,.9,0,iron,g);for(var k=0;k<4;k++){var sp=new T.Mesh(new T.ConeGeometry(.12,.6,5),bone);sp.position.set(1.6+k*.23,1.45,.9);sp.rotation.z=-.9;g.add(sp);var sp2=sp.clone();sp2.position.z=-.9;sp2.rotation.z=.9;g.add(sp2);}
  var wheels=[[1.25,1.05],[1.25,-1.05],[-1.25,1.05],[-1.25,-1.05]].map(function(p){var w=new T.Mesh(new T.CylinderGeometry(.6,.6,.5,12),rubber);w.rotation.x=Math.PI/2;w.position.set(p[0],.6,p[1]);g.add(w);return w;});var drv=dog(g,-.1,1.25,.45,.42,0),gnr=dog(g,-.9,1.75,-.4,.42,0);box('Bolt thrower',1.4,.14,.14,-.2,2.45,-.4,iron,g);return {group:g,wheels:wheels,dogs:[drv,gnr]};}
function buildBoat(){var g=new T.Group();g.rotation.order='YZX';box('Cutter hull',9,1.4,3,0,.7,0,rust,g);box('Cutter bow',2,1.2,2,5.2,.8,0,iron,g);box('Cutter deck',8,.2,2.8,0,1.5,0,dark,g);box('Cutter cabin',2.4,1.6,2,-1.5,2.3,0,iron,g);box('Cutter mast',.2,6,.2,.5,4.5,0,dark,g);box('Cutter sail',.08,4,3,.5,5.2,0,banner,g);
  for(var k=0;k<6;k++){var sp=new T.Mesh(new T.ConeGeometry(.14,.8,5),bone);sp.position.set(-3+k*1.2,1.9,1.5);sp.rotation.x=-.9;g.add(sp);}var gnr=dog(g,1.8,1.6,0,.42,0);box('Bolt thrower',1.5,.14,.14,3.2,2.6,0,iron,g);box('Skull prow',.5,.5,.5,6.3,1.6,0,bone,g);return {group:g,gunner:gnr};}
function buildCitadel(p,i){var g=new T.Group();g.position.set(p.x,p.y,p.z);c.scene.add(g);var X=p.x,Z=p.z,Y=p.y;
  var cit={id:p.id,name:p.name,index:i,x:X,z:Z,y:Y,group:g,hp:MAXHP,maxHp:MAXHP,dead:false,fallT:0,rebuildIn:0,cannons:[],gunners:[],tanks:[],plane:null,walls:[],towers:[],windows:[],keep:null,flag:null,spikes:[]};
  var pad=new T.Mesh(new T.CylinderGeometry(PR-2,PR-2,.4,28),stone);pad.position.y=.1;pad.name='Citadel yard';g.add(pad);
  /* curtain walls: a gate in the middle of every side, a parapet outside, a rail inside; the wall walk is a platform at Y+WH */
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(function(n,k){var nx=n[0],nz=n[1],cx=nx*hw,cz=nz*hw,alongX=nx===0,segL=(WS-6)/2;
    [-1,1].forEach(function(s){var sc=s*(3+segL/2),w=alongX?[segL,WH,2.2,cx+sc,WH/2,cz]:[2.2,WH,segL,cx,WH/2,cz+sc];var wall=box('Citadel wall',w[0],w[1],w[2],w[3],w[4],w[5],stone,g);cit.walls.push(wall);solid(X+w[3]-w[0]/2,X+w[3]+w[0]/2,Y,Y+WH,Z+w[5]-w[2]/2,Z+w[5]+w[2]/2);});
    var lin2=alongX?[6,WH-5,2.2,cx,5+(WH-5)/2,cz]:[2.2,WH-5,6,cx,5+(WH-5)/2,cz];var top=box('Citadel gate top',lin2[0],lin2[1],lin2[2],lin2[3],lin2[4],lin2[5],stone,g);cit.walls.push(top);solid(X+lin2[3]-lin2[0]/2,X+lin2[3]+lin2[0]/2,Y+5,Y+WH,Z+lin2[5]-lin2[2]/2,Z+lin2[5]+lin2[2]/2);
    var pp=alongX?[WS,1.2,.4,cx,WH+.6,cz+nz*1.0]:[.4,1.2,WS,cx+nx*1.0,WH+.6,cz];cit.walls.push(box('Citadel parapet',pp[0],pp[1],pp[2],pp[3],pp[4],pp[5],dark,g));solid(X+pp[3]-pp[0]/2,X+pp[3]+pp[0]/2,Y+WH,Y+WH+1.3,Z+pp[5]-pp[2]/2,Z+pp[5]+pp[2]/2);
    if(alongX)flat(X+cx-hw-1.1,X+cx+hw+1.1,Z+cz-1.1,Z+cz+1.1,Y+WH);else flat(X+cx-1.1,X+cx+1.1,Z+cz-hw-1.1,Z+cz+hw+1.1,Y+WH);
    /* the inner rail: the north wall leaves a gap where the ramp lands */
    var rails=(k===0)?[[-hw,-hw+9.5],[-1,hw]]:[[-hw,hw]];rails.forEach(function(rg){var len=rg[1]-rg[0],mid=(rg[0]+rg[1])/2;var rr=alongX?[len,.9,.15,cx+mid,WH+.45,cz-nz*1.0]:[.15,.9,len,cx-nx*1.0,WH+.45,cz+mid];cit.walls.push(box('Citadel rail',rr[0],rr[1],rr[2],rr[3],rr[4],rr[5],iron,g));solid(X+rr[3]-rr[0]/2,X+rr[3]+rr[0]/2,Y+WH,Y+WH+1,Z+rr[5]-rr[2]/2,Z+rr[5]+rr[2]/2);});
    for(var q=-hw+2;q<=hw-2;q+=4)cit.spikes.push(alongX?{x:cx+q,y:WH+1.6,z:cz+nz*1.0}:{x:cx+nx*1.0,y:WH+1.6,z:cz+q});
    var gn=gunner(cit,alongX?cx+6:cx+nx*0,alongX?cz+nz*0:cz+6,Math.atan2(-nz,nx));
    for(var t2=-1;t2<=1;t2+=2){var tx2=alongX?cx+t2*12:cx+nx*1.2,tz2=alongX?cz+nz*1.2:cz+t2*12;var torch=new T.Mesh(new T.ConeGeometry(.25,.8,6),ember);torch.position.set(tx2,WH+2.2,tz2);g.add(torch);}});
  cit.spikeMesh=K.instanced('Citadel spikes',new T.ConeGeometry(.3,1.2,5),bone,cit.spikes,g);
  /* corner towers with a cannon on each */
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){var tx=q[0]*hw,tz=q[1]*hw,TH=WH+7;var tw=new T.Mesh(new T.CylinderGeometry(4.2,4.8,TH,12),stone);tw.position.set(tx,TH/2,tz);tw.name='Citadel tower';g.add(tw);cit.towers.push({mesh:tw,tx:tx,tz:tz});var cap=new T.Mesh(new T.CylinderGeometry(4.9,4.4,1.2,12),dark);cap.position.set(tx,TH+.4,tz);g.add(cap);cit.towers.push({mesh:cap,tx:tx,tz:tz});
    for(var k=0;k<6;k++){var a=k/6*Math.PI*2,sp=new T.Mesh(new T.ConeGeometry(.3,1.6,5),bone);sp.position.set(tx+Math.cos(a)*4.4,TH+1.6,tz+Math.sin(a)*4.4);sp.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);g.add(sp);cit.towers.push({mesh:sp,tx:tx,tz:tz});}
    solid(X+tx-4.6,X+tx+4.6,Y,Y+TH+1,Z+tz-4.6,Z+tz+4.6);cannon(cit,tx,TH+1,tz);});
  /* the keep: a black block with ember slits, a crown of iron spikes, a banner, a door */
  var keep=new T.Group();g.add(keep);cit.keep=keep;box('Citadel keep',KS,KH,KS,0,KH/2,0,dark,keep);box('Keep base',KS+3,2,KS+3,0,1,0,stone,keep);solid(X-KS/2-1.5,X+KS/2+1.5,Y,Y+KH,Z-KS/2-1.5,Z+KS/2+1.5);
  for(var k=0;k<8;k++){var a2=k/8*Math.PI*2,r2=KS/2-.6,sp2=new T.Mesh(new T.ConeGeometry(.6,3.2,5),iron);sp2.position.set(Math.cos(a2)*r2,KH+1.4,Math.sin(a2)*r2);keep.add(sp2);}
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(function(n){for(var row=0;row<2;row++)for(var col=-1;col<=1;col++){var wx=n[0]?n[0]*(KS/2+.08):col*6,wz=n[1]?n[1]*(KS/2+.08):col*6,wn=box('Keep window',n[0]?.12:.7,1.8,n[0]?.7:.12,wx,8+row*7,wz,ember,keep);cit.windows.push(wn);}});
  box('Keep door',3,4.2,.3,0,2.1,KS/2+.1,rust,keep);box('Keep banner',5,9,.12,0,KH-7,KS/2+.2,banner,keep);box('Banner skull',1.2,1.2,.2,0,KH-5,KS/2+.32,bone,keep);
  box('Keep flag pole',.2,8,.2,0,KH+4,0,iron,keep);cit.flag=box('Keep flag',4,2.2,.08,2.1,KH+6.8,0,flag,keep);box('Flag skull',.9,.9,.12,2.1,KH+6.8,.06,bone,keep);
  /* the ramp: along the inside of the north wall, west end on the yard, east end flush with the wall walk; railed on the yard side */
  var L=20,x0=-hw+10,zr=-hw+2.3;var ramp=box('Citadel ramp',L,.3,2.6,x0+L/2,WH/2,zr,dark,g);ramp.rotation.z=Math.atan2(WH,L);
  c.platforms.push({x1:X+x0-.4,x2:X+x0+L+.2,z1:Z-hw+1.0,z2:Z-hw+3.6,yAt:function(x){var u=Math.max(0,Math.min(1,(x-(X+x0))/L));return Y+WH*u;}});flat(X+x0+L-.5,X+x0+L+3.6,Z-hw+1.0,Z-hw+3.6,Y+WH);
  for(var k=0;k<6;k++){solid(X+x0+k*L/6,X+x0+(k+1)*L/6,Y+WH*(k/6),Y+WH*((k+1)/6)+1,Z-hw+3.6,Z-hw+3.9);}var rl=box('Ramp rail',L,1,.12,x0+L/2,WH/2+.7,zr+1.4,iron,g);rl.rotation.z=Math.atan2(WH,L);
  /* two patrol tanks on the yard, and the Howler bomber circling above */
  for(var k=0;k<2;k++){var tk=buildTank();c.scene.add(tk.group);keepAll(tk.group);cit.tanks.push({cit:cit,m:tk,g:tk.group,ang:k*Math.PI,r:PR-7,hp:6,maxHp:6,dead:false,cool:3+Math.random()*2,respawnIn:0,tilt:0});}
  var pl=buildPlane();c.scene.add(pl.group);keepAll(pl.group);cit.plane={cit:cit,m:pl,g:pl.group,ang:Math.random()*6.28,r:85,alt:Y+62,state:'orbit',hp:3,dead:false,cool:1,respawnIn:0,fallV:0,t:0};
  window.createHarborSign&&window.createHarborSign(c,p.name.toUpperCase()+' · a gnardog citadel · bomb inside the walls to bring it down',X,Z+hw+6,{width:5});
  keepAll(g);cits.push(cit);return cit;}
C.pads.forEach(buildCitadel);
/* a Fang racer per ring bridge, and three Fang cutters off the west shore */
window.ISLAND_BRIDGES.filter(function(b){return b.citadel;}).forEach(function(b,k){var m=buildCar();c.scene.add(m.group);keepAll(m.group);cars.push({m:m,g:m.group,a:b.a,b:b.b,u:Math.random(),dir:1,hp:4,dead:false,cool:1+Math.random()*2,respawnIn:0,bridge:b});});
for(var i=0;i<3;i++){var bm2=buildBoat();c.scene.add(bm2.group);keepAll(bm2.group);boats.push({m:bm2,g:bm2.group,ang:Math.PI*(.86+i*.07),dir:i%2?1:-1,hp:8,dead:false,cool:1+i,respawnIn:0,sink:0});}
/* ── projectiles ── */
function fireBolt(from,speed,spread){var b=bolts.find(function(q){return !q.live;});if(!b)return;var tp=playerPos(),to=new T.Vector3(tp.x-from.x,tp.y-from.y,tp.z-from.z),d=to.length();if(d<1)return;to.normalize();to.x+=(Math.random()-.5)*(spread||.06);to.z+=(Math.random()-.5)*(spread||.06);to.y+=d*.0022;b.live=true;b.life=3.2;b.mesh.visible=true;b.mesh.position.copy(from);b.vel.copy(to).multiplyScalar(speed);b.mesh.lookAt(from.x+to.x,from.y+to.y,from.z+to.z);b.mesh.rotateY(Math.PI/2);}
function fireShell(from,speed){var s=shells.find(function(q){return !q.live;});if(!s)return;var tp=playerPos(),dx=tp.x-from.x,dz=tp.z-from.z,d=Math.hypot(dx,dz);if(d<1)return;var t=d/speed,dy=tp.y-from.y+.5*9*t*t;s.live=true;s.life=7;s.mesh.visible=true;s.mesh.position.copy(from);s.vel.set(dx/t,dy/t,dz/t);if(c.sfxBoom&&Math.hypot(P.x-from.x,P.z-from.z)<140)c.sfxBoom();}
function stepProjectiles(dt){var tp=playerPos(),pr=P.vehicle?2.8:1.3;
  bolts.forEach(function(b){if(!b.live)return;b.life-=dt;b.vel.y-=5*dt;b.mesh.position.addScaledVector(b.vel,dt);var q=b.mesh.position;if(b.life<=0||q.y<groundAt(q.x,q.z)-1){b.live=false;b.mesh.visible=false;return;}
    if(Math.hypot(q.x-tp.x,q.y-tp.y,q.z-tp.z)<pr){b.live=false;b.mesh.visible=false;c.damage(1,{x:q.x,z:q.z},'A gnardog bolt hits you!');}});
  shells.forEach(function(s){if(!s.live)return;s.life-=dt;s.vel.y-=9*dt;s.mesh.position.addScaledVector(s.vel,dt);var q=s.mesh.position,gy=groundAt(q.x,q.z),near=Math.hypot(q.x-tp.x,q.y-tp.y,q.z-tp.z);
    if(s.life<=0||q.y<=gy+.2||near<3.5){s.live=false;s.mesh.visible=false;puff(q.x,Math.max(q.y,gy+1),q.z,2.6);if(near<5.5)c.damage(1,{x:q.x,z:q.z},'A citadel shell lands on you!');if(window.scorchGround&&q.y<=gy+.5)window.scorchGround({x:q.x,y:gy,z:q.z},2);if(c.sfxBoom&&near<60)c.sfxBoom();}});
  puffs.forEach(function(p){if(!p.live)return;p.life-=dt;p.mesh.position.y+=dt*(p.dark?1.6:2.2);p.mesh.scale.multiplyScalar(1+dt*(p.dark?.5:1.3));if(p.life<=0){p.live=false;p.mesh.visible=false;}});}
/* ── aiming helpers: the mount yaws, the pitch group pitches; forward is +x ── */
function aimAt(mount,pitchG,from,to){var dx=to.x-from.x,dz=to.z-from.z,d=Math.hypot(dx,dz);mount.rotation.y=Math.atan2(-dz,dx);if(pitchG)pitchG.rotation.z=Math.atan2(to.y-from.y,d);}
function muzzleOf(cn){tmpV.set(4.2,0,0);cn.pitchG.updateMatrixWorld(true);cn.pitchG.localToWorld(tmpV);return tmpV.clone();}
/* ── stepping ── */
function stepCitadel(cit,dt,tp,dist){
  if(cit.dead){if(cit.fallT<2.5){cit.fallT+=dt;var u=Math.min(1,cit.fallT/2.5),e=u*u;cit.keep.position.y=-KH*.62*e;cit.keep.rotation.z=.22*e;cit.towers.forEach(function(t){t.mesh.position.y=t.base-4*e;t.mesh.rotation.x=(t.tz>0?.4:-.4)*e;t.mesh.rotation.z=(t.tx>0?-.4:.4)*e;});cit.walls.forEach(function(w){w.position.y=w.userData.baseY-5.5*e;});
      if(Math.random()<.5)puff(cit.x+(Math.random()-.5)*40,cit.y+6,cit.z+(Math.random()-.5)*40,3+Math.random()*3,true);}
    else if(cit.smokeT>0){cit.smokeT-=dt;if(Math.random()<.08)puff(cit.x+(Math.random()-.5)*24,cit.y+3,cit.z+(Math.random()-.5)*24,2.5,true);}
    cit.rebuildIn-=dt;if(cit.rebuildIn<=0)rebuild(cit);return;}
  var close=dist<260&&!hidden(),vy=Math.abs(tp.y-cit.y);
  cit.cannons.forEach(function(cn){if(cn.dead)return;if(cn.flash>0){cn.flash-=dt;cn.flame.visible=cn.flash>0;}cn.cool-=dt;if(!close||vy>110)return;var d=Math.hypot(tp.x-cn.x,tp.z-cn.z);if(d>175||d<12)return;aimAt(cn.mount,cn.pitchG,{x:cn.x,y:cn.y+1.6,z:cn.z},tp);if(cn.cool<=0){cn.cool=3.4+Math.random()*1.4;cn.flash=.14;fireShell(muzzleOf(cn),58);}});
  cit.gunners.forEach(function(gn){if(gn.dead)return;gn.cool-=dt;if(!close||vy>70)return;var d=Math.hypot(tp.x-gn.x,tp.z-gn.z);if(d>115||d<4)return;gn.g.rotation.y=Math.atan2(-(tp.z-gn.z),tp.x-gn.x);if(gn.cool<=0){gn.cool=2.2+Math.random()*1.2;fireBolt({x:gn.x,y:gn.y+1.7,z:gn.z},46);}});
  cit.tanks.forEach(function(tk){if(tk.dead){tk.respawnIn-=dt;if(tk.respawnIn<=0&&!cit.dead){tk.dead=false;tk.hp=tk.maxHp;tk.g.rotation.z=0;tk.g.visible=true;}return;}
    tk.ang+=dt*(6/tk.r);var x=cit.x+Math.cos(tk.ang)*tk.r,z=cit.z+Math.sin(tk.ang)*tk.r;tk.g.position.set(x,c.terrainH(x,z)+.1,z);tk.g.rotation.y=-(tk.ang+Math.PI/2);tk.cool-=dt;
    if(close&&vy<60){var d=Math.hypot(tp.x-x,tp.z-z);if(d<105&&d>6){tk.m.turret.rotation.y=Math.atan2(-(tp.z-z),tp.x-x)-tk.g.rotation.y;if(tk.cool<=0){tk.cool=3.6+Math.random()*1.5;tmpV.set(3.6,.45,0);tk.m.turret.updateMatrixWorld(true);tk.m.turret.localToWorld(tmpV);fireShell(tmpV.clone(),52);puff(tmpV.x,tmpV.y,tmpV.z,.9);}}}});
  var pl=cit.plane;if(pl.dead){pl.fallV-=12*dt;pl.g.position.y+=pl.fallV*dt;pl.g.rotation.z+=dt*2.5;pl.g.rotation.x+=dt*1.2;if(pl.g.position.y<c.terrainH(pl.g.position.x,pl.g.position.z)){pl.g.visible=false;if(pl.g.position.y>-50)puff(pl.g.position.x,pl.g.position.y+2,pl.g.position.z,4,true);pl.g.position.y=-100;}pl.respawnIn-=dt;if(pl.respawnIn<=0&&!cit.dead){pl.dead=false;pl.hp=3;pl.state='orbit';pl.g.visible=true;pl.g.rotation.set(0,0,0);}return;}
  pl.m.prop.rotation.x+=dt*40;pl.cool-=dt;var g=pl.g,sp=26;
  if(pl.state==='orbit'){pl.ang+=dt*(sp/pl.r);var x=cit.x+Math.cos(pl.ang)*pl.r,z=cit.z+Math.sin(pl.ang)*pl.r;g.position.set(x,pl.alt,z);g.rotation.set(0,-(pl.ang+Math.PI/2),.35);if(close&&dist<230&&vy<120&&!P.vehicle===false||(close&&dist<230&&vy<120)){pl.state='sortie';pl.t=0;}}
  else{pl.t+=dt;var tx=tp.x,ty=Math.max(tp.y+18,c.terrainH(g.position.x,g.position.z)+14),tz=tp.z,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);var yaw=Math.atan2(-dz,dx);g.rotation.y=yaw;g.rotation.z=0;g.position.x+=dx/Math.max(1,d)*sp*dt;g.position.z+=dz/Math.max(1,d)*sp*dt;g.position.y+=(ty-g.position.y)*Math.min(1,dt*1.2);
    if(d<95&&pl.cool<=0){pl.cool=1.5;tmpV.set(2.2,.3,.5);g.updateMatrixWorld(true);g.localToWorld(tmpV);fireBolt(tmpV.clone(),52,.1);}
    if(d<14||pl.t>18||dist>320||hidden()){pl.state='orbit';var ang=Math.atan2(g.position.z-cit.z,g.position.x-cit.x);pl.ang=ang;}}}
function stepCars(dt,tp,near){cars.forEach(function(cr){if(cr.dead){cr.respawnIn-=dt;if(cr.respawnIn<=0){cr.dead=false;cr.hp=4;cr.g.rotation.z=0;cr.g.visible=true;}return;}
    var a=cr.a,b=cr.b,L=Math.hypot(b.x-a.x,b.z-a.z);cr.u+=cr.dir*dt*12/L;if(cr.u>1.12){cr.u=1.12;cr.dir=-1;}if(cr.u<-.12){cr.u=-.12;cr.dir=1;}var x=a.x+(b.x-a.x)*cr.u,z=a.z+(b.z-a.z)*cr.u;cr.g.position.set(x,groundAt(x,z)+.05,z);cr.g.rotation.y=Math.atan2(-(b.z-a.z)*cr.dir,(b.x-a.x)*cr.dir);cr.m.wheels.forEach(function(w){w.rotation.z-=dt*12/.6;});cr.cool-=dt;
    if(!near||hidden())return;var d=Math.hypot(tp.x-x,tp.z-z);if(d<75&&d>4&&Math.abs(tp.y-cr.g.position.y)<40&&cr.cool<=0){cr.cool=2+Math.random();fireBolt({x:x,y:cr.g.position.y+2.5,z:z},44);}});}
function stepBoats(dt,tp,near){boats.forEach(function(bt){if(bt.dead){bt.sink+=dt;bt.g.position.y=-bt.sink*.8;bt.g.rotation.z=Math.min(.6,bt.sink*.2);bt.respawnIn-=dt;if(bt.respawnIn<=0){bt.dead=false;bt.hp=8;bt.sink=0;bt.g.rotation.z=0;bt.g.visible=true;}return;}
    bt.ang+=bt.dir*dt*.018;if(bt.ang>Math.PI*1.22){bt.dir=-1;}if(bt.ang<Math.PI*.78){bt.dir=1;}var x=H.x+Math.cos(bt.ang)*H.rx*1.12,z=H.z+Math.sin(bt.ang)*H.rz*1.12;bt.g.position.set(x,.15+Math.sin(bt.ang*40)*.15,z);bt.g.rotation.y=-(bt.ang+(bt.dir>0?Math.PI/2:-Math.PI/2));bt.cool-=dt;
    if(!near||hidden())return;var d=Math.hypot(tp.x-x,tp.z-z);if(d<95&&d>5&&Math.abs(tp.y)<50){bt.m.gunner.group.rotation.y=Math.atan2(-(tp.z-z),tp.x-x)-bt.g.rotation.y;if(bt.cool<=0){bt.cool=2.4+Math.random();fireBolt({x:x,y:bt.g.position.y+2.8,z:z},46);}}});}
/* ── damage: bombs and shells from anywhere in the game land here through expeditions' fan-out ── */
function killGunner(gn){if(gn.dead)return;gn.dead=true;gn.g.rotation.x=1.4;gn.g.position.y=WH-.2;gn.respawnIn=60;kills.gunners++;puff(gn.x,gn.y+1,gn.z,1.2);}
function killCannon(cn){if(cn.dead)return;cn.dead=true;cn.flame.visible=false;cn.mount.rotation.z=.9;cn.mount.position.y=.3;cn.g.rotation.x=.5;kills.cannons++;puff(cn.x,cn.y+1.5,cn.z,2.2,true);puff(cn.x,cn.y+1.5,cn.z,1.4);c.message('💥 Cannon destroyed!',1600);}
function wreckTank(tk){if(tk.dead)return;tk.dead=true;tk.g.rotation.z=.32;tk.respawnIn=90;kills.tanks++;puff(tk.g.position.x,tk.g.position.y+2,tk.g.position.z,3,true);puff(tk.g.position.x,tk.g.position.y+2,tk.g.position.z,1.8);c.message('💥 Gnardog tank wrecked!',1600);}
function wreckPlane(pl){if(pl.dead)return;pl.dead=true;pl.fallV=0;pl.respawnIn=120;kills.planes++;puff(pl.g.position.x,pl.g.position.y,pl.g.position.z,2.6,true);c.message('💥 Howler bomber shot down!',1600);}
function wreckCar(cr){if(cr.dead)return;cr.dead=true;cr.g.rotation.z=.4;cr.respawnIn=90;kills.cars++;puff(cr.g.position.x,cr.g.position.y+1.5,cr.g.position.z,2.2,true);c.message('💥 Fang racer wrecked!',1600);}
function sinkBoat(bt){if(bt.dead)return;bt.dead=true;bt.sink=0;bt.respawnIn=120;kills.boats++;puff(bt.g.position.x,bt.g.position.y+2,bt.g.position.z,3,true);c.message('💥 Fang cutter sunk!',1600);}
function hurtCitadel(cit,n){if(cit.dead)return;cit.hp-=n;if(cit.hp<=0){cit.hp=0;destroy(cit);}else c.message('🏰 '+cit.name+' shudders · '+cit.hp+'/'+cit.maxHp,1200);}
function destroy(cit,quiet){if(cit.dead)return;cit.dead=true;cit.fallT=quiet?2.5:0;cit.smokeT=quiet?0:25;cit.rebuildIn=C.rebuild;cit.towers.forEach(function(t){if(t.base===undefined)t.base=t.mesh.position.y;});cit.walls.forEach(function(w){if(w.userData.baseY===undefined)w.userData.baseY=w.position.y;});
  cit.windows.forEach(function(w){w.material=dark;});cit.flag.visible=false;cit.cannons.forEach(killCannon);cit.gunners.forEach(killGunner);cit.tanks.forEach(wreckTank);wreckPlane(cit.plane);
  if(quiet){var u=1;cit.keep.position.y=-KH*.62;cit.keep.rotation.z=.22;cit.towers.forEach(function(t){t.mesh.position.y=t.base-4;t.mesh.rotation.x=(t.tz>0?.4:-.4);t.mesh.rotation.z=(t.tx>0?-.4:.4);});cit.walls.forEach(function(w){w.position.y=w.userData.baseY-5.5;});}
  else{kills.citadels++;var standing=cits.filter(function(q){return !q.dead;}).length;c.message('💥💥 '+cit.name.toUpperCase()+' HAS FALLEN! '+standing+' of '+cits.length+' gnardog citadels still stand.',6000);c.chime();if(c.sfxBoom)c.sfxBoom();}}
function rebuild(cit){cit.dead=false;cit.hp=cit.maxHp;cit.fallT=0;cit.keep.position.y=0;cit.keep.rotation.z=0;cit.towers.forEach(function(t){t.mesh.position.y=t.base;t.mesh.rotation.set(0,0,0);});cit.walls.forEach(function(w){w.position.y=w.userData.baseY;});cit.windows.forEach(function(w){w.material=ember;});cit.flag.visible=true;
  cit.cannons.forEach(function(cn){cn.dead=false;cn.hp=2;cn.mount.rotation.z=0;cn.mount.position.y=.9;cn.g.rotation.x=0;});cit.gunners.forEach(function(gn){gn.dead=false;gn.hp=2;gn.g.rotation.x=0;gn.g.position.y=WH;});cit.tanks.forEach(function(tk){tk.respawnIn=0;});cit.plane.respawnIn=0;c.message('🏰 The gnardogs have rebuilt '+cit.name+'.',4000);}
function bomb(p,r){if(!p)return;var any=0;cits.forEach(function(cit){if(Math.hypot(p.x-cit.x,p.z-cit.z)>PR+r+40)return;
    cit.gunners.forEach(function(gn){if(!gn.dead&&Math.hypot(p.x-gn.x,p.z-gn.z)<r+1.6&&Math.abs(p.y-gn.y)<7){gn.hp-=r>=4?2:1;if(gn.hp<=0)killGunner(gn);any++;}});
    cit.cannons.forEach(function(cn){if(!cn.dead&&Math.hypot(p.x-cn.x,p.z-cn.z)<r+2.2&&Math.abs(p.y-cn.y)<9){cn.hp-=r>=4?2:1;if(cn.hp<=0)killCannon(cn);any++;}});
    cit.tanks.forEach(function(tk){var q=tk.g.position;if(!tk.dead&&Math.hypot(p.x-q.x,p.z-q.z)<r+2.8&&Math.abs(p.y-q.y)<10){tk.hp-=r>=8?6:r>=4?3:1;if(tk.hp<=0)wreckTank(tk);any++;}});
    var pl=cit.plane,q=pl.g.position;if(!pl.dead&&Math.hypot(p.x-q.x,p.z-q.z)<r+4&&Math.abs(p.y-q.y)<10){pl.hp-=r>=4?3:1;if(pl.hp<=0)wreckPlane(pl);any++;}
    if(!cit.dead&&Math.abs(p.x-cit.x)<hw+6&&Math.abs(p.z-cit.z)<hw+6&&p.y>cit.y-6&&p.y<cit.y+KH+20){var dmg=r>=12?4:r>=6?2:r>=3?1:0;if(dmg){hurtCitadel(cit,dmg);any++;}}});
  cars.forEach(function(cr){var q=cr.g.position;if(!cr.dead&&Math.hypot(p.x-q.x,p.z-q.z)<r+2.5&&Math.abs(p.y-q.y)<10){cr.hp-=r>=6?4:r>=3?2:1;if(cr.hp<=0)wreckCar(cr);any++;}});
  boats.forEach(function(bt){var q=bt.g.position;if(!bt.dead&&Math.hypot(p.x-q.x,p.z-q.z)<r+4&&Math.abs(p.y-q.y)<14){bt.hp-=r>=8?8:r>=4?4:1;if(bt.hp<=0)sinkBoat(bt);any++;}});return any;}
/* on-foot guns: a ray from your weapon hits the nearest gunner, cannon or vehicle along it */
function shot(origin,aim,range,dmg){var best=null,bd=range,bk=null;function tryT(q,rad,kind,obj){var vx=q.x-origin.x,vy=q.y-origin.y,vz=q.z-origin.z,along=vx*aim.x+vy*aim.y+vz*aim.z;if(along<0||along>bd)return;var off=Math.sqrt(Math.max(0,vx*vx+vy*vy+vz*vz-along*along));if(off<rad){bd=along;best=obj;bk=kind;}}
  cits.forEach(function(cit){if(Math.hypot(origin.x-cit.x,origin.z-cit.z)>PR+range)return;cit.gunners.forEach(function(gn){if(!gn.dead)tryT({x:gn.x,y:gn.y+1.2,z:gn.z},1.4,'gunner',gn);});cit.cannons.forEach(function(cn){if(!cn.dead)tryT({x:cn.x,y:cn.y+1.5,z:cn.z},2,'cannon',cn);});cit.tanks.forEach(function(tk){if(!tk.dead)tryT(tk.g.position,2.6,'tank',tk);});if(!cit.plane.dead)tryT(cit.plane.g.position,3.2,'plane',cit.plane);});
  cars.forEach(function(cr){if(!cr.dead)tryT(cr.g.position,2.2,'car',cr);});boats.forEach(function(bt){if(!bt.dead)tryT(bt.g.position,3.6,'boat',bt);});if(!best)return false;
  var q=bk==='gunner'||bk==='cannon'?{x:best.x,y:best.y+1,z:best.z}:best.g.position;puff(q.x,q.y+.8,q.z,.7);best.hp-=dmg||1;
  if(best.hp<=0){if(bk==='gunner')killGunner(best);else if(bk==='cannon')killCannon(best);else if(bk==='tank')wreckTank(best);else if(bk==='plane')wreckPlane(best);else if(bk==='car')wreckCar(best);else sinkBoat(best);}else c.message('Hit!',500);return true;}
/* ── HUD, update, save ── */
function nearestCit(){var best=null,bd=1e9;cits.forEach(function(cit){var d=Math.hypot(P.x-cit.x,P.z-cit.z);if(d<bd){bd=d;best=cit;}});return {cit:best,d:bd};}
function nearby(){var n=nearestCit();return n.d<PR+150&&Math.abs(P.y-n.cit.y)<160;}
function bar(cit){var n=Math.round(cit.hp/cit.maxHp*8),s='';for(var i=0;i<8;i++)s+=i<n?'▮':'▯';return s;}
function hud(){if(!nearby())return false;var n=nearestCit(),cit=n.cit,el=document.getElementById('interaction'),standing=cits.filter(function(q){return !q.dead;}).length;
  document.getElementById('journey-title').textContent='Gnardog Citadels · '+cit.name+(cit.dead?' (fallen)':'');document.getElementById('bearing-label').textContent=(cit.dead?cit.name+' lies in ruins · rebuilt in '+Math.ceil(cit.rebuildIn/60)+' min':cit.name+' '+bar(cit)+' '+cit.hp+'/'+cit.maxHp)+' · '+standing+' of '+cits.length+' citadels stand';
  document.getElementById('friend-mood').textContent=cit.dead?'Four more to go — the bridges lead on':'Bombs and shells inside the walls bring it down · shoot the gunners, cannons, tanks, racers and the Howler';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=P.mode!=='foot'?'E · Get out':c.freePrompt();el.hidden=!el.textContent;return true;}
function update(dt){var tp=playerPos(),dc=Math.hypot(tp.x-C.centre.x,tp.z-C.centre.z);
  if(!introShown&&dc<420){introShown=true;c.message('The Gnardog Citadels: five gnardog castles joined by bridges. Their cannons, gunners, tanks, racers and Howler bombers all shoot — bomb inside the walls to bring a citadel down, and take out its cannons one by one.',8000);}
  stepProjectiles(dt);var near=dc<900;cits.forEach(function(cit){stepCitadel(cit,dt,tp,Math.hypot(tp.x-cit.x,tp.z-cit.z));});if(near||cars.some(function(cr){return cr.dead;}))stepCars(dt,tp,near);stepBoats(dt,tp,dc<1100);}
function save(){var dead={};cits.forEach(function(cit){if(cit.dead)dead[cit.id]=Math.max(1,Math.round(cit.rebuildIn));});return {dead:dead,kills:kills};}
function restore(s){if(!s)return;if(s.kills)Object.keys(kills).forEach(function(k){if(typeof s.kills[k]==='number')kills[k]=s.kills[k];});cits.forEach(function(cit){if(s.dead&&s.dead[cit.id]){destroy(cit,true);cit.rebuildIn=s.dead[cit.id];}});}
return {update:update,hud:hud,bomb:bomb,shot:shot,save:save,restore:restore,citadels:cits,cars:cars,boats:boats,kills:kills,nearby:nearby,destroy:destroy,rebuild:rebuild,bolts:bolts,shells:shells,
  standing:function(){return cits.filter(function(q){return !q.dead;}).length;},hurt:hurtCitadel,playerPos:playerPos};
};

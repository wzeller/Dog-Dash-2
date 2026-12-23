/* Thornwall, the stronghold — three dictated requests folded into one build:
   "a ginormous mansion with cannons and a wall surrounding it … go inside, all the rooms different, stairs and ramps to each room,
    make friends in the rooms, get guns from the rooms, spiders and ginormous spiders to kill with guns and swords, an armory with
    swords and spears, and tigers" · "a castle I can go in with catapults, five floors each different, soldiers waiting" ·
   "a guard tower with a ramp and guns … rooms with guns to collect, an armory with swords, tigers".
   Site: the west side of Alliance Isle just north of the pier road, between the ring road and the fleet camps (the camps sit on the diagonals). A 200×170 curtain wall with four corner towers, a gate, a ramp up to the wall
   walk and six cannons you can man. Inside, the mansion: five floors around an atrium, a switchback ramp (with treads) climbing it,
   twenty rooms — friends to greet, guns to collect, an armory with swords and spears, spider rooms, giant spiders, a boss nest —
   a helipad on the roof with a bomber helicopter, a Hawk fighter and four tigers in the grounds. */
window.STRONGHOLD={x:1010,z:-805,y:8,wallW:200,wallD:170,wallH:6,house:{w:64,d:44,floors:5,fh:5},kiosk:{x:1010,z:-708}};
window.createStronghold=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,S=window.STRONGHOLD,X=S.x,Z=S.z,Y=S.y,H=S.house,FH=H.fh;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
function rand(i,n){var h=Math.sin(i*127.1+n*311.7)*43758.5453;return h-Math.floor(h);}
var stone=mat(0x6f6a62),darkStone=mat(0x4c4842),brick=mat(0x8a5a44),trim=mat(0xd8cfbf),floorM=mat(0x5a4632),wood=mat(0x7a5a3a),
    iron=mat(0x2b2d31,{metalness:.6,roughness:.45}),gold=mat(0xd9a24a,{metalness:.7,roughness:.35}),red=mat(0x8a1f1a),green=mat(0x2f5a3a),
    glass=new T.MeshStandardMaterial({color:lin(0x9fd3ff),transparent:true,opacity:.35,roughness:.1}),glow=new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.85}),
    web=new T.MeshBasicMaterial({color:0xe8e8e8,transparent:true,opacity:.35,side:T.DoubleSide});
function solid(x1,x2,y1,y2,z1,z2){c.colliders.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),y1:y1,y2:y2,z1:Math.min(z1,z2),z2:Math.max(z1,z2)});}
function flat(x1,x2,z1,z2,y){c.platforms.push({x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),yAt:function(){return y;}});}
// ════════ the curtain wall ════════
var WW=S.wallW,WD=S.wallD,WH=S.wallH,WT=2.4,wx1=X-WW/2,wx2=X+WW/2,wz1=Z-WD/2,wz2=Z+WD/2;
var RAMP_X=[X+11.5,X+29.5],RAMP_Z=[Z-7.5,Z+10.5];
function splitAround(a,b,gap,fn){if(!gap||gap[1]<=a||gap[0]>=b){fn(a,b);return;}if(gap[0]>a)fn(a,gap[0]);if(gap[1]<b)fn(gap[1],b);}
function wallRun(ax,az,bx,bz,gapAt){var L=Math.hypot(bx-ax,bz-az),ang=Math.atan2(-(bz-az),bx-ax),horiz=Math.abs(bz-az)<1;
  function seg(u0,u1){var sx=ax+(bx-ax)*u0,sz=az+(bz-az)*u0,ex=ax+(bx-ax)*u1,ez=az+(bz-az)*u1,sl=L*(u1-u0),mx=(sx+ex)/2,mz=(sz+ez)/2;
    var w=K.box('Curtain wall',[sl,WH,WT],[mx,Y+WH/2,mz],stone);w.rotation.y=ang;var walk=K.box('Wall walk',[sl,.3,WT+.6],[mx,Y+WH+.15,mz],darkStone);walk.rotation.y=ang;
    // crenellations on the outer edge
    for(var k=0;k<sl/4;k++){var u=(k+.5)/(sl/4),cx=sx+(ex-sx)*u,cz=sz+(ez-sz)*u,ox=horiz?0:(ax<X?-1:1)*(WT/2+.1),oz=horiz?(az<Z?-1:1)*(WT/2+.1):0;K.box('Merlon',[1.8,1.4,.5],[cx+ox,Y+WH+1,cz+oz],stone).rotation.y=ang;}
    if(horiz){solid(sx,ex,Y,Y+WH,mz-WT/2,mz+WT/2);flat(sx,ex,mz-WT/2-(az<Z?.3:1.0),mz+WT/2+(az<Z?1.0:.3),Y+WH+.3);solid(sx,ex,Y+WH,Y+WH+1.6,mz+(az<Z?-1:1)*(WT/2)-.3,mz+(az<Z?-1:1)*(WT/2)+.3);
      var iz=mz-(az<Z?-1:1)*(WT/2+.3);splitAround(Math.min(sx,ex),Math.max(sx,ex),RAMP_X,function(a,b){K.box('Inner parapet',[b-a,.9,.2],[(a+b)/2,Y+WH+.75,iz],darkStone);solid(a,b,Y+WH,Y+WH+1.2,iz-.1,iz+.1);});}
    else{solid(mx-WT/2,mx+WT/2,Y,Y+WH,sz,ez);flat(mx-WT/2-(ax<X?.3:1.0),mx+WT/2+(ax<X?1.0:.3),sz,ez,Y+WH+.3);solid(mx+(ax<X?-1:1)*(WT/2)-.3,mx+(ax<X?-1:1)*(WT/2)+.3,Y+WH,Y+WH+1.6,sz,ez);
      var ix=mx-(ax<X?-1:1)*(WT/2+.3);splitAround(Math.min(sz,ez),Math.max(sz,ez),ax<X?RAMP_Z:null,function(a,b){K.box('Inner parapet',[.2,.9,b-a],[ix,Y+WH+.75,(a+b)/2],darkStone);solid(ix-.1,ix+.1,Y+WH,Y+WH+1.2,a,b);});}}
  if(gapAt!==undefined){var g=7/L;seg(0,gapAt-g);seg(gapAt+g,1);}else seg(0,1);}
wallRun(wx1,wz1,wx2,wz1);wallRun(wx1,wz2,wx2,wz2,.5);wallRun(wx1,wz1,wx1,wz2);wallRun(wx2,wz1,wx2,wz2);
// corner towers with a walkable top
[[wx1,wz1],[wx2,wz1],[wx1,wz2],[wx2,wz2]].forEach(function(cn,i){var tw=new T.Mesh(new T.CylinderGeometry(5,5.4,WH+5,14),stone);tw.position.set(cn[0],Y+(WH+5)/2,cn[1]);tw.castShadow=true;c.scene.add(tw);
  var cap=new T.Mesh(new T.CylinderGeometry(5.6,5.6,.5,14),darkStone);cap.position.set(cn[0],Y+WH+5+.25,cn[1]);c.scene.add(cap);for(var k=0;k<10;k++){var a=k/10*Math.PI*2;K.box('Tower merlon',[1.3,1.2,.5],[cn[0]+Math.cos(a)*5.3,Y+WH+5+1.1,cn[1]+Math.sin(a)*5.3],stone).rotation.y=-a;}
  var fl=new T.Mesh(new T.ConeGeometry(.9,1.8,4),red);fl.position.set(cn[0],Y+WH+5+3.5,cn[1]);c.scene.add(fl);K.box('Flag pole',[.14,4,.14],[cn[0],Y+WH+5+2,cn[1]],trim);
  solid(cn[0]-5,cn[0]+5,Y,Y+WH+5,cn[1]-5,cn[1]+5);});
// the gate: pillars, an arch, a portcullis that stays up, and a cobbled road out
[-1,1].forEach(function(s){K.box('Gate pillar',[2.4,WH+3,3],[X+s*8,Y+(WH+3)/2,wz2],darkStone);solid(X+s*8-1.2,X+s*8+1.2,Y,Y+WH+3,wz2-1.5,wz2+1.5);});
K.box('Gate arch',[19,2,3],[X,Y+WH+2,wz2],darkStone);solid(X-9.5,X+9.5,Y+WH+1,Y+WH+3,wz2-1.5,wz2+1.5);
for(var k=-3;k<=3;k++)K.box('Portcullis bar',[.18,2.4,.18],[X+k*1.9,Y+WH+.2,wz2],iron);
K.box('Gate road',[10,.06,60],[X,Y+.08,wz2+30],darkStone);K.box('Court road',[8,.05,WD/2-H.d/2-4],[X,Y+.07,(wz2+Z+H.d/2)/2],darkStone);
// ramps up to the wall walk, inside, one per wall that carries cannons (the corner towers cut the walk, so each wall needs its own)
var rampW=3,rampRise=WH+.25,RLEN=14;
// wallRamp(side): side 'S' (beside the gate), 'N' or 'W'; each climbs along its wall, flush with the ground at the foot and the walk at the top,
// and its platform overlaps the wall walk by .8 m so no step can land between the two
function wallRamp(side){
  if(side==='W'){var zx1=Z-7,zx2=Z+7,xa=wx1+WT/2+.2,xb=xa+rampW;K.box('Wall ramp',[rampW,.3,RLEN+.2],[(xa+xb)/2,Y+rampRise/2-.1,(zx1+zx2)/2],darkStone).rotation.x=-Math.atan2(rampRise,RLEN);
    K.box('Ramp wall',[.3,WH+.6,RLEN+.4],[xb+.15,Y+WH/2+.3,(zx1+zx2)/2],stone).rotation.x=-Math.atan2(rampRise,RLEN);c.platforms.push({x1:xa-.8,x2:xb,z1:zx1-.6,z2:zx2+3,yAt:function(x,z){return Y+.05+rampRise*Math.min(RLEN,Math.max(0,z-zx1))/RLEN;}});K.box('Ramp landing',[rampW,.3,3],[(xa+xb)/2,Y+rampRise-.15,zx2+1.5],darkStone);solid(xb,xb+.3,Y,Y+WH+2,zx1,zx2+3.2);K.box('Landing rail',[rampW,.9,.2],[(xa+xb)/2,Y+WH+.75,zx2+3],darkStone);solid(xa,xb,Y+WH,Y+WH+1.2,zx2+2.9,zx2+3.1);return;}
  var zw=side==='S'?wz2:wz1,inner=side==='S'?-1:1,rx1=X+12,rx2=X+12+RLEN,rz1=zw+inner*(WT/2+.2),rz2=rz1+inner*rampW,za=Math.min(rz1,rz2),zb=Math.max(rz1,rz2);
  K.box('Wall ramp',[RLEN+.2,.3,rampW],[(rx1+rx2)/2,Y+rampRise/2-.1,(za+zb)/2],darkStone).rotation.z=Math.atan2(rampRise,RLEN);
  K.box('Ramp wall',[RLEN+.4,WH+.6,.3],[(rx1+rx2)/2,Y+WH/2+.3,rz2+inner*.15],stone).rotation.z=Math.atan2(rampRise,RLEN);
  c.platforms.push({x1:rx1-.6,x2:rx2+3,z1:za-(inner<0?0:.8),z2:zb+(inner<0?.8:0),yAt:function(x){return Y+.05+rampRise*Math.min(RLEN,Math.max(0,x-rx1))/RLEN;}});K.box('Ramp landing',[3,.3,rampW],[rx2+1.5,Y+rampRise-.15,(za+zb)/2],darkStone);solid(rx1,rx2+3.2,Y,Y+WH+2,rz2,rz2+inner*.3);var ra=inner<0?za:za+.8,rb=inner<0?zb-.8:zb;K.box('Landing rail',[.2,.9,rb-ra],[rx2+3,Y+WH+.75,(ra+rb)/2],darkStone);solid(rx2+2.9,rx2+3.1,Y+WH,Y+WH+1.2,ra,rb);}
wallRamp('S');wallRamp('N');wallRamp('W');
// ════════ cannons on the wall walk: man one (E), click or F fires, E climbs down ════════
var guns=[],manning=null;
function cannon(x,z,facing,i){var g=new T.Group();g.position.set(x,Y+WH+.3,z);c.scene.add(g);var base=K.box('Cannon carriage',[2.2,.5,1.4],[0,.25,0],wood,g);[-1,1].forEach(function(s){var wh=new T.Mesh(new T.CylinderGeometry(.5,.5,.2,12),wood);wh.rotation.x=Math.PI/2;wh.position.set(0,.5,s*.8);g.add(wh);});
  var mount=new T.Group();mount.position.y=.6;mount.rotation.y=facing;g.add(mount);var pitchG=new T.Group();pitchG.position.y=.5;mount.add(pitchG);
  var barrel=new T.Mesh(new T.CylinderGeometry(.22,.3,3.2,12),iron);barrel.rotation.z=Math.PI/2;barrel.position.x=1.2;pitchG.add(barrel);var fl=new T.Mesh(new T.ConeGeometry(.45,1.4,8),glow);fl.rotation.z=-Math.PI/2;fl.position.x=3.4;fl.visible=false;pitchG.add(fl);
  K.box('Cannon seat',[.6,.14,.6],[-1.3,-.3,0],wood,mount);
  guns.push({x:x,z:z,g:g,mount:mount,pitchG:pitchG,flame:fl,cool:0,flash:0,facing:facing});}
[-60,0,60].forEach(function(dx,i){cannon(X+dx,wz1+.2,Math.PI/2,i);});
[-60,60].forEach(function(dx,i){cannon(X+dx,wz2-.2,-Math.PI/2,3+i);});
cannon(wx1+.2,Z,Math.PI,5);
var shells=[],shellGeo=new T.SphereGeometry(.3,6,6),shellMat=new T.MeshBasicMaterial({color:0x222222});
for(var i=0;i<16;i++){var m=new T.Mesh(shellGeo,shellMat);m.visible=false;c.scene.add(m);shells.push({mesh:m,live:false,vel:new T.Vector3(),life:0});}
var puffs=[];for(var i=0;i<10;i++){var pm=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffc87a,transparent:true,opacity:.9}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false});}
function puff(p,r){var b=puffs.find(function(q){return !q.live;});if(!b)return;b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(r*.4);}
function nearGun(){var best=null,bd=3.2;guns.forEach(function(g){var d=Math.hypot(g.x-P.x,g.z-P.z);if(d<bd&&Math.abs(P.y-(Y+WH+.3))<2.5){bd=d;best=g;}});return best;}
function fireCannon(){if(!manning)return false;if(manning.cool>0)return true;manning.cool=1.4;var aim=c.aim(),g=manning;var muz=new T.Vector3(3.2,0,0);g.pitchG.localToWorld(muz);
  var s=shells.find(function(q){return !q.live;});if(s){s.live=true;s.life=6;s.mesh.visible=true;s.mesh.position.copy(muz);s.vel.set(aim.x*95,aim.y*95+6,aim.z*95);}
  g.flash=.12;if(c.sfxBoom)c.sfxBoom();else c.chime();c.message('💥 Cannon!',600);return true;}
function stepShells(dt){shells.forEach(function(s){if(!s.live)return;s.vel.y-=18*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);
    if(p.y<=g+.3||s.life<=0||c.collide({x:p.x,z:p.z},.3,p.y-.3,p.y+.3)){s.live=false;s.mesh.visible=false;c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},9);hitAll({x:p.x,y:p.y,z:p.z},9,4);puff(p.clone(),5);if(c.terrainH(p.x,p.z)>=0)window.scorchGround&&window.scorchGround({x:p.x,y:g,z:p.z},4);}});
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.4)));b.mesh.material.opacity=Math.max(0,.9-b.t*1.8);if(b.t>.5){b.live=false;b.mesh.visible=false;}});}
// ════════ the mansion ════════
var hx1=X-H.w/2,hx2=X+H.w/2,hz1=Z-H.d/2,hz2=Z+H.d/2,AW=18,AD=14,ax1=X-AW/2,ax2=X+AW/2,az1=Z-AD/2,az2=Z+AD/2;
function floorY(f){return Y+f*FH;}
var rooms=[];
// outer shell: walls per floor with window bands, a front door on the south, a roof terrace
for(var f=0;f<H.floors;f++){var fy=floorY(f),m=f%2?brick:stone;
  K.box('Mansion wall N',[H.w,FH,.5],[X,fy+FH/2,hz1],m);K.box('Mansion wall W',[.5,FH,H.d],[hx1,fy+FH/2,Z],m);K.box('Mansion wall E',[.5,FH,H.d],[hx2,fy+FH/2,Z],m);
  if(f===0){var dw=4;[-1,1].forEach(function(s){var seg=(H.w-dw)/2;K.box('Mansion wall S',[seg,FH,.5],[X+s*(dw/2+seg/2),fy+FH/2,hz2],m);solid(X+s*(dw/2+seg/2)-seg/2,X+s*(dw/2+seg/2)+seg/2,fy,fy+FH,hz2-.25,hz2+.25);});K.box('Door lintel',[dw+.4,FH-3.2,.5],[X,fy+FH-(FH-3.2)/2,hz2],m);}
  else{K.box('Mansion wall S',[H.w,FH,.5],[X,fy+FH/2,hz2],m);solid(hx1,hx2,fy,fy+FH,hz2-.25,hz2+.25);}
  solid(hx1,hx2,fy,fy+FH,hz1-.25,hz1+.25);solid(hx1-.25,hx1+.25,fy,fy+FH,hz1,hz2);solid(hx2-.25,hx2+.25,fy,fy+FH,hz1,hz2);
  for(var k=0;k<7;k++){var wxp=hx1+6+k*8.5;K.box('Window',[2.2,2,.12],[wxp,fy+2.6,hz1-.3],glass);K.box('Window',[2.2,2,.12],[wxp,fy+2.6,hz2+.3],glass);}
  K.box('String course',[H.w+1,.3,H.d+1],[X,fy+FH,Z],trim);
  // floor slab (a platform the whole footprint, except the atrium well above ground)
  if(f>0){K.box('Floor slab',[H.w-.6,.3,H.d-.6],[X,fy+.15,Z],floorM);
    flat(hx1,ax1,hz1,hz2,fy+.3);flat(ax2,hx2,hz1,hz2,fy+.3);flat(ax1,ax2,hz1,az1,fy+.3);flat(ax1,ax2,az2,hz2,fy+.3);
    // the atrium well: no slab, a railing all round
    // rails round the well; the x-edge rails leave both ramp bands open (even floors climb along the north side, odd along the south)
    [[ax1,az1,ax2,az1],[ax1,az2,ax2,az2],[ax1,az1+3.8,ax1,az2-3.8],[ax2,az1+3.8,ax2,az2-3.8]].forEach(function(r){var L=Math.hypot(r[2]-r[0],r[3]-r[1]),horiz=Math.abs(r[3]-r[1])<1;K.box('Atrium rail',[horiz?L:.12,1.1,horiz?.12:L],[(r[0]+r[2])/2,fy+.3+.55,(r[1]+r[3])/2],gold);if(horiz)solid(r[0],r[2],fy,fy+1.6,r[1]-.1,r[1]+.1);else solid(r[0]-.1,r[0]+.1,fy,fy+1.6,r[1],r[3]);});}
  else{K.box('Ground floor',[H.w-.6,.12,H.d-.6],[X,fy+.06,Z],floorM);flat(hx1,hx2,hz1,hz2,fy+.12);}}
var roofY=floorY(H.floors);K.box('Roof slab',[H.w+.6,.3,H.d+.6],[X,roofY+.15,Z],darkStone);flat(hx1-.3,hx2+.3,hz1-.3,hz2+.3,roofY+.3);
[[hx1,hz1,hx2,hz1],[hx1,hz2,hx2,hz2],[hx1,hz1,hx1,hz2],[hx2,hz1,hx2,hz2]].forEach(function(r){var horiz=Math.abs(r[3]-r[1])<1,L=Math.hypot(r[2]-r[0],r[3]-r[1]);K.box('Parapet',[horiz?L+.6:.5,1.2,horiz?.5:L+.6],[(r[0]+r[2])/2,roofY+1.1,(r[1]+r[3])/2],stone);if(horiz)solid(r[0]-.3,r[2]+.3,roofY,roofY+1.7,r[1]-.25,r[1]+.25);else solid(r[0]-.25,r[0]+.25,roofY,roofY+1.7,r[1]-.3,r[3]+.3);});
// the atrium ramp: one straight 14 m ramp per floor, alternating direction, landings at both ends (rise 5 → slope .36)
var RL=14,RW=3;
function ramp(f){var fy=floorY(f),dir=f%2?-1:1,x0=X-dir*RL/2,x1=X+dir*RL/2,zc=f%2?az2-RW/2-.4:az1+RW/2+.4,base=f===0?Y+.12:fy+.3,top=floorY(f+1)+.3,rise=top-base;
  var body=K.box('Atrium ramp',[RL,.25,RW],[X,(base+top)/2-.1,zc],floorM);body.rotation.z=-dir*Math.atan2(rise,RL);
  for(var k=0;k<14;k++){var u=(k+.5)/14;K.box('Tread',[.9,.12,RW],[x0+(x1-x0)*u,base+rise*u-.02,zc],wood);}
  c.platforms.push({x1:Math.min(x0,x1),x2:Math.max(x0,x1),z1:zc-RW/2,z2:zc+RW/2,yAt:function(x){return base+rise*((x-x0)/(x1-x0));}});
  var rail=K.box('Ramp rail',[RL,1,.1],[X,(base+top)/2+.7,zc+RW/2],gold);rail.rotation.z=-dir*Math.atan2(rise,RL);
  // landings: the foot joins the gallery slab on this floor, the top joins the gallery slab on the next (both flush)
  var edgeTop=dir>0?ax2+.6:ax1-.6,edgeFoot=dir>0?ax1-.6:ax2+.6;flat(Math.min(x1,edgeTop),Math.max(x1,edgeTop),zc-RW/2,zc+RW/2,top);flat(Math.min(x0,edgeFoot),Math.max(x0,edgeFoot),zc-RW/2,zc+RW/2,base);}
for(var f=0;f<H.floors-1;f++)ramp(f);
// the ramp from floor 4 to the roof is a hatch stair on the east wing
(function(){var fy=floorY(H.floors-1),x0=hx2-20,x1=hx2-6,zc=hz1+4;K.box('Roof stair',[RL,.25,RW],[(x0+x1)/2,fy+FH/2+.1,zc],floorM).rotation.z=-Math.atan2(FH,RL);for(var k=0;k<14;k++){var u=(k+.5)/14;K.box('Tread',[.9,.12,RW],[x0+(x1-x0)*u,fy+.3+FH*u-.02,zc],wood);}
  c.platforms.push({x1:x0,x2:x1,z1:zc-RW/2,z2:zc+RW/2,yAt:function(x){return fy+.3+FH*((x-x0)/(x1-x0));}});})();
// partition walls: each floor splits into four rooms around the atrium (NW, NE, SW, SE) with doorways onto the atrium gallery
function partition(f){var fy=floorY(f),t=.3,h=FH-.3;
  // the open centre (gallery round the well plus the north and south halls) is x gx1..gx2; the wings either side hold two rooms each
  var gx1=ax1-4,gx2=ax2+4;
  [[gx1,hx1],[gx2,hx2]].forEach(function(w){var xw=w[0];
    // the wing's wall onto the centre, with a 2.4 m doorway at each room's middle
    [[hz1,Z],[Z,hz2]].forEach(function(zr){var cz=(zr[0]+zr[1])/2,seg=(zr[1]-zr[0]-2.4)/2;[-1,1].forEach(function(sg){var sz=cz+sg*(1.2+seg/2);K.box('Room wall',[t,h,seg],[xw,fy+.3+h/2,sz],trim);solid(xw-t/2,xw+t/2,fy,fy+FH,sz-seg/2,sz+seg/2);});K.box('Door top',[t,h-2.6,2.6],[xw,fy+.3+h-(h-2.6)/2,cz],trim);});
    // the divider between the wing's two rooms
    var x1=Math.min(xw,w[1]),x2=Math.max(xw,w[1]);K.box('Wing wall',[x2-x1,h,t],[(x1+x2)/2,fy+.3+h/2,Z],trim);solid(x1,x2,fy,fy+FH,Z-t/2,Z+t/2);});
  return {NW:{x1:hx1,x2:gx1,z1:hz1,z2:Z},NE:{x1:gx2,x2:hx2,z1:hz1,z2:Z},SW:{x1:hx1,x2:gx1,z1:Z,z2:hz2},SE:{x1:gx2,x2:hx2,z1:Z,z2:hz2}};}
// ════════ room themes ════════
var friends=[],pickups=[],enemies=[],racks=[],FRIENDS_MET=0;
function centre(r){return {x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2};}
function friend(r,f,name,line,suit){var cc=centre(r),rg=c.buildRanger({rifle:false,suit:suit||0x5a4a8a});K.unlit(rg.group);rg.group.position.set(cc.x+(rand(f,3)-.5)*4,floorY(f)+.3,cc.z+(rand(f,4)-.5)*4);rg.group.rotation.y=rand(f,5)*6;c.scene.add(rg.group);friends.push({g:rg.group,name:name,line:line,met:false,f:f});}
function pickup(r,f,kind,label){var cc=centre(r),g=new T.Group();g.position.set(cc.x+3,floorY(f)+.3,cc.z-3);c.scene.add(g);var tbl=K.box('Gun table',[1.6,.08,.8],[0,.9,0],wood,g);[-.6,.6].forEach(function(s){K.box('Table leg',[.1,.9,.1],[s,.45,.3],wood,g);K.box('Table leg',[.1,.9,.1],[s,.45,-.3],wood,g);});
  var icon=K.box(label,[1.1,.18,.22],[0,1.05,0],iron,g);K.box('Grip',[.2,.3,.16],[-.3,.9,0],wood,g);pickups.push({g:g,icon:icon,kind:kind,label:label,taken:false,f:f});}
function rack(r,f){var cc=centre(r),y=floorY(f)+.3;K.box('Armory rack',[6,.2,.4],[cc.x,y+1.6,cc.z-4],wood);K.box('Armory rack',[6,.2,.4],[cc.x,y+.6,cc.z-4],wood);
  for(var k=0;k<5;k++){var sx=cc.x-2.4+k*1.2;var blade=K.box('Sword',[.12,1.3,.04],[sx,y+1.2,cc.z-3.8],iron);K.box('Hilt',[.4,.08,.08],[sx,y+.6,cc.z-3.8],gold);K.box('Grip',[.08,.3,.08],[sx,y+.42,cc.z-3.8],wood);}
  for(var k=0;k<4;k++){var sx=cc.x-1.8+k*1.2;K.box('Spear',[.06,2.6,.06],[sx,y+1.3,cc.z+4],wood);var tip=new T.Mesh(new T.ConeGeometry(.08,.4,6),iron);tip.position.set(sx,y+2.75,cc.z+4);c.scene.add(tip);}
  racks.push({x:cc.x,z:cc.z-3.8,y:y,kind:'sword',f:f});racks.push({x:cc.x,z:cc.z+4,y:y,kind:'spear',f:f});
  solid(cc.x-3,cc.x+3,y,y+1.8,cc.z-4.4,cc.z-4.2);}
// spiders: a body, a head, eight legs; giant ones are the same at scale
function spider(r,f,giant,boss){var cc=centre(r),g=new T.Group();var sc=boss?3.2:giant?2.1:.8;var body=new T.Mesh(new T.SphereGeometry(.5,10,8),boss?mat(0x2a1a2a):mat(0x1c1c1c));body.scale.set(1.3,.8,1);body.position.y=.55;body.castShadow=true;g.add(body);
  var head=new T.Mesh(new T.SphereGeometry(.3,8,6),mat(0x2a2a2a));head.position.set(.6,.55,0);g.add(head);[-.1,.1].forEach(function(s){var eye=new T.Mesh(new T.SphereGeometry(.07,6,4),new T.MeshBasicMaterial({color:0xff3030}));eye.position.set(.86,.62,s);g.add(eye);});
  var feet=[];for(var k=0;k<8;k++){var side=k<4?1:-1,i=k%4,leg=new T.Group();leg.position.set(-.45+i*.3,.5,side*.3);var seg1=K.box('Spider leg',[.07,.07,.7],[0,.15,side*.35],mat(0x1c1c1c),leg);seg1.rotation.x=side*-.6;var seg2=K.box('Spider leg',[.06,.6,.06],[0,-.1,side*.7],mat(0x1c1c1c),leg);g.add(leg);feet.push(leg);}
  g.scale.setScalar(sc);var px=cc.x+(rand(f*7+enemies.length,6)-.5)*6,pz=cc.z+(rand(f*7+enemies.length,7)-.5)*6;g.position.set(px,floorY(f)+.3,pz);g.name=boss?'The Broodmother':giant?'A giant spider':'A spider';c.scene.add(g);
  // webs in the corners of a spider room
  if(enemies.filter(function(e){return e.f===f&&e.room===r;}).length===0){[[r.x1+1,r.z1+1],[r.x2-1,r.z1+1],[r.x1+1,r.z2-1],[r.x2-1,r.z2-1]].forEach(function(w,k){var wm=new T.Mesh(new T.CircleGeometry(1.6,10),web);wm.position.set(w[0],floorY(f)+2.2,w[1]);wm.rotation.y=(k%2?-1:1)*Math.PI/4;c.scene.add(wm);});}
  enemies.push({group:g,home:{x:px,z:pz},hp:boss?14:giant?7:2,maxHp:boss?14:giant?7:2,hit:0,phase:rand(enemies.length,9)*6,feet:feet,kind:'spider',baseScale:sc,f:f,room:r,giant:giant,boss:boss,dead:false,speed:boss?2.4:giant?2.8:3.4,dmgEvery:boss?.9:1.4,dmgT:0});}
var THEMES=[
  [['NW','hall','Great Hall',{friend:['Mrs Pemberton the housekeeper','Welcome to Thornwall, dear. Mind the spiders upstairs — and do go and see the Duke on the top floor.',0x5a4a8a]}],['NE','kitchen','Kitchen',{pickup:['pistol','Pistol']}],['SW','library','Library',{friend:['Professor Quill','Every book here is about dogs. Every single one. I have read none of them.',0x3a5a7a]}],['SE','armory','Armory',{rack:true}]],
  [['NW','bedroom','Bedrooms',{friend:['Nana Biscuit','You look tired. Have a nap on any bed — no, wait, the spiders.',0x8a5a6a]}],['NE','nursery','Nursery',{pickup:['rifle','Rifle']}],['SW','spiders','Spider Room',{spiders:[false,false,false,false]}],['SE','gallery','Portrait Gallery',{friend:['Sir Rufus the painter','Hold still — I am painting you. Done. It is mostly a dog.',0x6a3a3a]}]],
  [['NW','ballroom','Ballroom',{friend:['Lady Twirl','Dance with me! Or just stand there. Both are fine.',0xa04a7a]}],['NE','music','Music Room',{pickup:['shotgun','Shotgun']}],['SW','lair','Spider Lair',{spiders:[true,false,false]}],['SE','study','Study',{friend:['Mr Ledger','I count the cannonballs. There are many. Please stop firing them.',0x4a4a4a]}]],
  [['NW','observatory','Observatory',{friend:['Astronomer Dot','The stars are dogs too, you know. I have proof. Somewhere.',0x2a3a6a]}],['NE','trophy','Trophy Room',{pickup:['blaster','Blaster']}],['SW','nest','Spider Nest',{spiders:[true,true,false,false]}],['SE','maps','Map Room',{friend:['Captain Compass','Every island on this map, I have fallen off. Twice.',0x3a6a4a]}]],
  [['NW','throne','Throne Room',{friend:['The Duke of Thornwall','You climbed all five floors AND survived the spiders? You are a friend of this house forever.',0xd9a24a]}],['NE','vault','Vault',{pickup:['cannon','Hand cannon']}],['SW','brood','Broodmother\'s Den',{spiders:[true,false,false,false,false],boss:true}],['SE','lookout','Lookout',{friend:['Sentry Pip','From here I can see the whole island. Mostly I watch the horses.',0x5a5a2a]}]]];
var roomsByFloor=[];
for(var f=0;f<H.floors;f++){var parts=partition(f);roomsByFloor.push(parts);THEMES[f].forEach(function(t){var r=parts[t[0]];r.kind=t[1];r.label=t[2];r.f=f;rooms.push(r);var spec=t[3];
  if(spec.friend)friend(r,f,spec.friend[0],spec.friend[1],spec.friend[2]);if(spec.pickup)pickup(r,f,spec.pickup[0],spec.pickup[1]);if(spec.rack)rack(r,f);
  if(spec.spiders){spec.spiders.forEach(function(gi,k){spider(r,f,gi,spec.boss&&k===0);});}
  // a bit of furniture so the rooms read differently
  var cc=centre(r),y=floorY(f)+.3;
  if(t[1]==='hall'){K.box('Long table',[8,.15,1.6],[cc.x,y+.9,cc.z],wood);K.box('Rug',[10,.03,4],[cc.x,y+.02,cc.z],red);}
  if(t[1]==='kitchen'){K.box('Stove',[2,1.2,1],[cc.x-3,y+.6,cc.z+4],iron);K.box('Counter',[6,.9,.8],[cc.x,y+.45,cc.z+4.5],trim);}
  if(t[1]==='library'){for(var k=0;k<3;k++)K.box('Bookcase',[.6,3.2,5],[r.x1+1,y+1.6,cc.z-5+k*5],wood);}
  if(t[1]==='bedroom'){for(var k=0;k<3;k++){K.box('Bed',[2.2,.5,1.4],[cc.x-4+k*4,y+.3,cc.z+3],trim);K.box('Pillow',[.6,.2,1.2],[cc.x-4.8+k*4,y+.65,cc.z+3],wood);}}
  if(t[1]==='nursery'){K.box('Cot',[1.4,.6,.9],[cc.x-2,y+.35,cc.z],trim);K.box('Toy box',[1,.7,.7],[cc.x+2,y+.35,cc.z+2],red);}
  if(t[1]==='gallery'){for(var k=0;k<4;k++)K.box('Portrait',[1.2,1.6,.08],[r.x1+3+k*4,y+2.2,r.z1+.4],gold);}
  if(t[1]==='ballroom'){K.box('Dance floor',[12,.04,10],[cc.x,y+.02,cc.z],gold);var ch=new T.Mesh(new T.SphereGeometry(.8,10,8),gold);ch.position.set(cc.x,y+3.8,cc.z);c.scene.add(ch);}
  if(t[1]==='music'){K.box('Piano',[2.4,1,1.4],[cc.x,y+.5,cc.z],iron);K.box('Piano lid',[2.4,.08,1.4],[cc.x,y+1.3,cc.z],iron).rotation.x=-.6;}
  if(t[1]==='study'){K.box('Desk',[2.4,.1,1.2],[cc.x,y+.9,cc.z],wood);K.box('Globe',[.8,.8,.8],[cc.x+3,y+1,cc.z-2],green);}
  if(t[1]==='observatory'){var tel=new T.Mesh(new T.CylinderGeometry(.3,.4,3.5,10),iron);tel.rotation.x=-.9;tel.position.set(cc.x,y+2,cc.z);c.scene.add(tel);}
  if(t[1]==='trophy'){for(var k=0;k<3;k++)K.box('Plinth',[.8,1.2,.8],[cc.x-3+k*3,y+.6,cc.z],trim);}
  if(t[1]==='maps'){K.box('Map table',[5,.1,3],[cc.x,y+.9,cc.z],wood);K.box('Big map',[4.6,.02,2.6],[cc.x,y+.97,cc.z],green);}
  if(t[1]==='throne'){K.box('Throne',[1.6,2.6,1.2],[cc.x,y+1.3,cc.z-4],gold);K.box('Throne rug',[3,.03,10],[cc.x,y+.02,cc.z+1],red);}
  if(t[1]==='vault'){K.box('Vault door',[.4,3,3],[r.x1+.5,y+1.5,cc.z],iron);for(var k=0;k<4;k++)K.box('Gold bar',[.6,.25,.3],[cc.x-1+k*.7,y+.13,cc.z+3],gold);}
  if(t[1]==='lookout'){K.box('Spyglass stand',[.2,1.4,.2],[cc.x,y+.7,cc.z],iron);}
  });}
window.createHarborSign&&window.createHarborSign(c,'THORNWALL · the stronghold · man the wall cannons (E) · five floors of rooms up the atrium ramps · friends, guns, the armory, and spiders',S.kiosk.x,S.kiosk.z,{width:4.4});
// ════════ tigers in the grounds ════════
function tiger(x,z,i){var g=new T.Group(),fur=mat(0xd98a2b),stripe=mat(0x241a10),pale=mat(0xf0e0c8);function part(w,h,d,px,py,pz,m,parent){var mm=new T.Mesh(new T.BoxGeometry(w,h,d),m||fur);mm.position.set(px,py,pz);mm.castShadow=true;(parent||g).add(mm);return mm;}
  part(2.2,.9,.8,0,1.0,0);part(.9,.7,.7,1.4,1.25,0);part(.4,.3,.5,1.95,1.15,0,pale);[-.2,.2].forEach(function(s){part(.12,.2,.12,1.55,1.65,s);});for(var k=0;k<5;k++)part(.08,.95,.82,-.8+k*.4,1.0,0,stripe);
  var legs=[];[[.8,.3],[.8,-.3],[-.8,.3],[-.8,-.3]].forEach(function(l){legs.push(part(.3,.9,.3,l[0],.45,l[1]));});var tail=part(1.2,.12,.12,-1.6,1.2,0);
  g.position.set(x,Y,z);g.name='A tiger';c.scene.add(g);enemies.push({group:g,home:{x:x,z:z},hp:6,maxHp:6,hit:0,phase:rand(i,12)*6,feet:legs,kind:'tiger',baseScale:1,f:-1,dead:false,speed:5.5,dmgEvery:1.1,dmgT:0,tail:tail});}
// (the tigers were asked away through the bug box — the grounds are peaceful now; the builder stays for later)
// ════════ the air wing: a bomber helicopter on the roof pad, a Hawk fighter in the grounds ════════
var padY=roofY+.3;var pad=new T.Mesh(new T.CylinderGeometry(6,6,.14,24),darkStone);pad.position.set(X,padY+.07,Z+8);c.scene.add(pad);var ring=new T.Mesh(new T.RingGeometry(4,4.6,24),trim);ring.rotation.x=-Math.PI/2;ring.position.set(X,padY+.16,Z+8);c.scene.add(ring);
var bombers=[],bombPool=[],bombMat=mat(0x1a1c1f,{metalness:.2,roughness:.5}),finMat=mat(0xcc3322);
function buildBomb(parent){var g=new T.Group();var body=new T.Mesh(new T.CylinderGeometry(.09,.09,.6,10),bombMat);body.rotation.x=Math.PI/2;g.add(body);var nose=new T.Mesh(new T.ConeGeometry(.09,.18,10),bombMat);nose.rotation.x=-Math.PI/2;nose.position.z=-.39;g.add(nose);var fin=new T.Mesh(new T.BoxGeometry(.22,.22,.05),finMat);fin.position.z=.33;g.add(fin);parent.add(g);return g;}
(function(){var x=X,z=Z+8,heli=window.createDogDashHelicopter(T,c.env);heli.group.remove(heli.pilot);var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.scale.setScalar(.5);pilot.group.position.set(.1,1.3,-.43);pilot.group.visible=false;heli.group.add(pilot.group);heli.pilot=pilot.group;
  heli.group.traverse(function(o){if(!o.material||!o.material.name)return;if(o.material.name==='Warm ivory enamel'){o.material=o.material.clone();o.material.color=lin(0x3a2f4a);o.material.roughness=.85;}if(o.material.name==='Marigold enamel'){o.material=o.material.clone();o.material.color=lin(0xd9a24a);o.material.roughness=.6;}});
  var ls=[];heli.group.traverse(function(o){if(o.isLight)ls.push(o);});ls.forEach(function(l){l.parent.remove(l);});
  [-1,1].forEach(function(side){var pylon=new T.Mesh(new T.BoxGeometry(.18,.16,1.1),iron);pylon.position.set(side*.95,.55,.2);heli.group.add(pylon);for(var k=0;k<2;k++){var slung=buildBomb(heli.group);slung.position.set(side*.95,.2,-.25+k*.55);}});
  heli.group.position.set(x,padY+.12,z);c.scene.add(heli.group);heli.maxSpeed=62;heli.vertSpeed=22;heli.resetTo=function(){return {x:x,y:padY+.12,z:z};};
  c.V.holdbomber={kind:'helicopter',name:'Thornwall bomber',obj:heli,theta:0,v:0,vertical:0,grounded:true,enterR:5,bombs:12,maxBombs:12};bombers.push('holdbomber');})();
for(var i=0;i<8;i++){var g=new T.Group();g.visible=false;c.scene.add(g);buildBomb(g);bombPool.push({mesh:g,live:false,vel:new T.Vector3(),life:0});}
var bombCool=0;
function flyingBomber(){return bombers.map(function(k){return c.V[k];}).find(function(v){return P.vehicle===v;});}
function dropBomb(){var v=flyingBomber();if(!v)return false;if(bombCool>0)return true;if(v.grounded){c.message('Lift off first — B drops while flying.',1500);return true;}if(v.bombs<=0){c.message('Bomb bay empty — land on the roof pad to rearm.',1800);return true;}
  var b=bombPool.find(function(q){return !q.live;});if(!b)return true;bombCool=.45;v.bombs--;var g=v.obj.group;b.live=true;b.life=12;b.mesh.visible=true;b.mesh.position.copy(g.position);b.mesh.position.y-=.6;var f=c.fwd(v.theta);b.vel.set(f.x*(v.v||0),-3,f.z*(v.v||0));c.message('💣 Bomb away ('+v.bombs+' left)',900);return true;}
function stepBombs(dt){bombCool-=dt;bombPool.forEach(function(b){if(!b.live)return;b.vel.y-=22*dt;b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;var p=b.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);var dir=b.vel.clone().normalize();b.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),dir);
    if(p.y<=g+.4||b.life<=0||c.collide({x:p.x,z:p.z},.4,p.y-.4,p.y+.4)){b.live=false;b.mesh.visible=false;c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},16);hitAll({x:p.x,y:p.y,z:p.z},16,6);puff(p.clone(),9);if(c.terrainH(p.x,p.z)>=0)window.scorchGround&&window.scorchGround({x:p.x,y:g,z:p.z},6);}});
  bombers.forEach(function(k){var v=c.V[k];if(v.grounded&&v.bombs<v.maxBombs&&Math.hypot(v.obj.group.position.x-X,v.obj.group.position.z-Z)<60)v.bombs=v.maxBombs;});}
// the Hawk: same airframe as Fort Pebble's, parked in the west court, nose north through the open court toward the north wall… so it lifts over it
(function(){var x=X-70,z=Z+55,g=new T.Group(),theta=Math.PI/2,olive=mat(0x3a2f4a);g.position.set(x,Y+.04,z);g.rotation.order='YZX';g.rotation.set(0,theta,0);c.scene.add(g);var flames=[];
  var fus=new T.Mesh(new T.CylinderGeometry(.55,.5,11,12),olive);fus.rotation.z=Math.PI/2;fus.position.set(0,1.3,0);g.add(fus);var nose=new T.Mesh(new T.ConeGeometry(.55,3,12),olive);nose.rotation.z=-Math.PI/2;nose.position.set(7,1.3,0);g.add(nose);
  var canopy=new T.Mesh(new T.SphereGeometry(.6,10,8),glass);canopy.scale.set(1.8,.8,1);canopy.position.set(2.4,1.9,0);g.add(canopy);[-1,1].forEach(function(s){K.box('Hawk wing',[3.4,.14,5.2],[-.5,1.2,s*3.1],olive,g);K.box('Hawk tailplane',[1.6,.1,2],[-4.8,1.4,s*1.4],olive,g);});K.box('Hawk fin',[1.8,2,.12],[-4.8,2.5,0],gold,g);
  var fl=new T.Mesh(new T.ConeGeometry(.5,2.6,10),glow);fl.rotation.z=Math.PI/2;fl.position.set(-6.6,1.3,0);fl.visible=false;g.add(fl);flames.push(fl);[[2.5,-1.1],[2.5,1.1],[-3.5,0]].forEach(function(w){K.box('Hawk strut',[.12,.9,.12],[w[0],.6,w[1]],iron,g);var wh=new T.Mesh(new T.CylinderGeometry(.3,.3,.25,10),iron);wh.rotation.x=Math.PI/2;wh.position.set(w[0],.3,w[1]);g.add(wh);});
  g.traverse(function(o){o.userData.keep=true;});var pilot=c.buildRanger({rifle:false,suit:0x2a3a22});K.unlit(pilot.group);pilot.group.scale.setScalar(.72);pilot.group.position.set(2.2,1.2,0);pilot.group.visible=false;g.add(pilot.group);
  var obj={group:g,pilot:pilot.group,blenderModel:false,thrust:16,maxGround:56,maxAir:100,camDist:24,camLift:2.2,cockpitEye:new T.Vector3(2.4,2.0,0),companionSeat:new T.Vector3(1.2,1.4,0),
    animate:function(v,dt){var th=v.throttle||0;flames.forEach(function(f){f.visible=th>.15;f.scale.set(.6+th*1.2+Math.sin(c.clock()*40)*.15,1,1);});},
    reset:function(v){v.theta=theta;v.v=0;v.pitch=0;v.roll=0;v.grounded=true;v.throttle=0;v.heave=0;v.pitchRate=0;v.landing=false;v.autopilot=false;g.position.set(x,c.terrainH(x,z)+.04,z);g.rotation.set(0,theta,0);}};
  c.V.holdhawk={kind:'plane',obj:obj,theta:theta,v:0,pitch:0,roll:0,grounded:true,throttle:0,heave:0,name:'Thornwall Hawk',enterR:6,locked:false};})();
// ════════ the player's weapons: guns from the rooms, swords and spears from the armory ════════
var WEAPONS={pistol:{dmg:1,range:22,cool:.35,tracer:0xffe08a,label:'Pistol'},rifle:{dmg:2,range:40,cool:.5,tracer:0xfff0a0,label:'Rifle'},shotgun:{dmg:3,range:12,cool:.8,tracer:0xffc060,label:'Shotgun'},blaster:{dmg:2,range:30,cool:.25,tracer:0x74ecff,label:'Blaster'},cannon:{dmg:5,range:30,cool:1.1,tracer:0xff8040,label:'Hand cannon'},sword:{dmg:3,range:3,cool:.45,melee:true,label:'Sword'},spear:{dmg:3,range:4.5,cool:.6,melee:true,label:'Spear'},bow:{dmg:2,range:70,cool:.9,tracer:0xffffff,arrow:true,label:'Bow'}};
var weapon=null,weaponCool=0,swing=0,held=null,tracer=null,tracerT=0;
var heldGroup=new T.Group();c.player.group.add(heldGroup);heldGroup.position.set(.38,1.05,.25);
function hold(kind){if(held)heldGroup.remove(held);held=null;if(!kind)return;var g=new T.Group();if(kind==='sword'){K.box('Blade',[.08,1.1,.03],[0,.6,0],iron,g);K.box('Hilt',[.36,.06,.06],[0,.05,0],gold,g);}
  else if(kind==='spear'){K.box('Shaft',[.05,2.2,.05],[0,.9,0],wood,g);var tip=new T.Mesh(new T.ConeGeometry(.07,.35,6),iron);tip.position.y=2.1;g.add(tip);}
  else if(kind==='bow'){var limb=new T.Mesh(new T.TorusGeometry(.55,.03,6,14,Math.PI),wood);limb.rotation.y=Math.PI/2;limb.rotation.z=Math.PI/2;g.add(limb);K.box('Bow string',[.01,1.1,.01],[0,0,0],trim||iron,g);}
  else{K.box('Gun body',[.14,.14,.6],[0,0,-.2],iron,g);K.box('Gun grip',[.1,.22,.1],[0,-.14,0],wood,g);if(kind==='cannon')K.box('Barrel',[.22,.22,.5],[0,0,-.6],iron,g);}
  g.traverse(function(o){o.castShadow=false;});held=g;heldGroup.add(g);}
var tracerGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,1)]);tracer=new T.Line(tracerGeo,new T.LineBasicMaterial({color:0xffe08a}));tracer.visible=false;c.scene.add(tracer);
function hitAll(p,r,dmg){var any=false;enemies.forEach(function(e){if(e.dead)return;var q=e.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)<r+e.baseScale&&Math.abs(q.y-p.y)<8){hurt(e,dmg);any=true;}});return any;}
function hurt(e,dmg){e.hp-=dmg;e.hit=.3;if(e.hp<=0&&!e.dead){e.dead=true;e.group.rotation.z=Math.PI;e.group.position.y+=e.baseScale*.6;c.message(e.boss?'🕷️ The Broodmother is slain! Thornwall is safe.':e.giant?'A giant spider curls up.':e.kind==='tiger'?'The tiger slinks off, beaten.':'Squish.',e.boss?4000:1200);c.chime();if(e.kind==='tiger'){e.flee=12;}}}
function attack(){if(!weapon||P.mode!=='foot'||c.isDown()||weaponCool>0)return false;var w=WEAPONS[weapon];weaponCool=w.cool;var aim=c.aim(),origin=new T.Vector3(P.x,P.y+1.3,P.z);
  if(w.arrow){swing=.2;if(c.archeryRef&&c.archeryRef())return c.archeryRef().loose(origin,aim);return true;}   /* the bow looses a real arrow (archery.js) */
  if(w.melee){swing=.3;var any=false;enemies.forEach(function(e){if(e.dead)return;var q=e.group.position,dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz);if(d<w.range+e.baseScale*.6&&Math.abs(q.y-P.y)<3){var dot=(dx*aim.x+dz*aim.z)/(d||1);if(dot>.3||d<2.4+e.baseScale*.5){hurt(e,w.dmg);any=true;}}});if(c.wildRef&&c.wildRef().melee({x:P.x,y:P.y,z:P.z},aim,w.range,w.dmg))any=true;if(c.sfxShot)c.sfxShot();else c.chime();if(!any)c.message(weapon==='sword'?'Swish!':'Jab!',400);return true;}
  var best=null,bd=w.range;enemies.forEach(function(e){if(e.dead)return;var q=e.group.position.clone();q.y+=.6*e.baseScale;var v=q.clone().sub(origin),d=v.length();if(d>bd)return;var along=v.dot(new T.Vector3(aim.x,aim.y,aim.z));if(along<0)return;var off=Math.sqrt(Math.max(0,d*d-along*along));if(off<1.0*e.baseScale+.6&&along<bd){bd=along;best=e;}});
  var end=best?best.group.position.clone().setY(best.group.position.y+.6*best.baseScale):origin.clone().add(new T.Vector3(aim.x,aim.y,aim.z).multiplyScalar(w.range));tracer.visible=true;tracerT=.08;tracer.material.color.set(w.tracer);tracer.position.copy(origin);tracer.lookAt(end);tracer.scale.set(1,1,origin.distanceTo(end));
  if(best){hurt(best,w.dmg);if(weapon==='shotgun'){enemies.forEach(function(e){if(!e.dead&&e!==best&&e.group.position.distanceTo(best.group.position)<2.5)hurt(e,1);});}}
  else if(c.wildRef&&c.wildRef().shot(origin,aim,w.range,w.dmg)){}
  else if(c.citadelRef&&c.citadelRef().shot(origin,aim,w.range,w.dmg)){}
  else{c.bomb({x:end.x,y:end.y,z:end.z},Math.max(1,w.dmg*.4),{quiet:true});}   /* a miss still lands somewhere: guns blow a small hole where the round hits */
  if(c.sfxShot)c.sfxShot();else c.chime();return true;}
// ════════ enemy behaviour: spiders hold their room, tigers roam the grounds; all chase you on sight ════════
function roomOf(e){return e.room;}
function stepEnemies(dt,now){var lastHit=0;enemies.forEach(function(e){if(e.kind==='dog')return;if(e.dead){if(e.kind==='tiger'&&e.flee>0){e.flee-=dt;var q=e.group.position,dx=q.x-X,dz=q.z-Z,d=Math.hypot(dx,dz)||1;q.x+=dx/d*6*dt;q.z+=dz/d*6*dt;q.y=c.terrainH(q.x,q.z);}return;}
    e.hit=Math.max(0,e.hit-dt);e.group.scale.setScalar(e.hit>0?e.baseScale*.9:e.baseScale);var p=e.group.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);
    var sameFloor=e.kind==='tiger'?P.y<Y+3:Math.abs(P.y-p.y)<2.5;var sees=P.mode==='foot'&&!c.isDown()&&sameFloor&&d<(e.kind==='tiger'?40:18)&&!(c.stealth&&c.stealth());
    if(e.kind==='spider'){var r=e.room;sees=sees&&P.x>r.x1-1&&P.x<r.x2+1&&P.z>r.z1-1&&P.z<r.z2+1;}
    if(sees){var reach=1.3+e.baseScale*.5;if(d>reach){var nx=p.x+dx/d*e.speed*dt,nz=p.z+dz/d*e.speed*dt;if(e.kind==='spider'){var r=e.room;nx=Math.max(r.x1+.8,Math.min(r.x2-.8,nx));nz=Math.max(r.z1+.8,Math.min(r.z2-.8,nz));}else{var q={x:nx,z:nz};c.collide(q,.5,p.y+.2,p.y+1.6);nx=q.x;nz=q.z;}p.x=nx;p.z=nz;}
      else{e.dmgT-=dt;if(e.dmgT<=0){e.dmgT=e.dmgEvery;c.damage(1,p,(e.boss?'🕷️ The Broodmother':e.giant?'🕷️ A giant spider':e.kind==='tiger'?'🐯 A tiger':'🕷️ A spider')+' is on you — fight back (click / F) or run!');}}
      e.group.rotation.y=Math.atan2(dx,dz)-Math.PI/2;var gait=Math.sin(now*(e.kind==='tiger'?9:14)+e.phase);e.feet.forEach(function(f,i){if(e.kind==='tiger')f.rotation.x=(i%2?-1:1)*gait*.5;else f.rotation.y=(i%2?-1:1)*gait*.35;});}
    else{var t=now*.5+e.phase,hx=e.home.x+Math.sin(t)*(e.kind==='tiger'?14:2.5),hz=e.home.z+Math.cos(t*.8)*(e.kind==='tiger'?14:2.5);p.x+=(hx-p.x)*Math.min(1,dt);p.z+=(hz-p.z)*Math.min(1,dt);e.feet.forEach(function(f){if(e.kind==='tiger')f.rotation.x*=.9;else f.rotation.y*=.9;});}
    p.y=(e.kind==='tiger'?c.terrainH(p.x,p.z):floorY(e.f)+.3)+(e.kind==='spider'?Math.abs(Math.sin(now*6+e.phase))*.03:0);if(e.tail)e.tail.rotation.y=Math.sin(now*3+e.phase)*.4;});}
// ════════ catapults on the wall walk: man one (E), click or F lobs a boulder that blasts where it lands ════════
var catapults=[],boulders=[];
function catapult(x,z,facing,i){var g=new T.Group();g.position.set(x,Y+WH+.3,z);c.scene.add(g);K.box('Catapult frame',[2.6,.4,1.4],[0,.2,0],wood,g);[-1,1].forEach(function(sd){K.box('Catapult upright',[.2,2.2,.2],[-.4,1.3,sd*.6],wood,g);});K.box('Catapult crossbar',[.2,.2,1.4],[-.4,2.4,0],wood,g);
  var arm=new T.Group();arm.position.set(-.4,2.3,0);arm.rotation.y=facing;g.add(arm);K.box('Catapult arm',[3.0,.16,.16],[.9,0,0],wood,arm);var cup=new T.Mesh(new T.SphereGeometry(.45,8,6,0,Math.PI*2,0,Math.PI/2),iron);cup.rotation.x=Math.PI;cup.position.set(2.3,.1,0);arm.add(cup);var rock=new T.Mesh(new T.SphereGeometry(.38,8,6),stone);rock.position.set(2.3,.3,0);arm.add(rock);arm.rotation.z=.6;
  [-1,1].forEach(function(sd){var wh=new T.Mesh(new T.CylinderGeometry(.35,.35,.2,10),wood);wh.rotation.x=Math.PI/2;wh.position.set(.8,.35,sd*.8);g.add(wh);});K.box('Catapult seat',[.6,.14,.6],[-1.6,.1,0],wood,g);
  catapults.push({x:x,z:z,g:g,arm:arm,rock:rock,cool:0,wind:0,facing:facing,i:i});}
catapult(X-30,wz1+.2,Math.PI/2,0);catapult(X+30,wz1+.2,Math.PI/2,1);catapult(X-30,wz2-.2,-Math.PI/2,2);catapult(X+40,wz2-.2,-Math.PI/2,3);
for(var i=0;i<8;i++){var bm=new T.Mesh(new T.SphereGeometry(.5,8,6),stone);bm.visible=false;bm.castShadow=true;c.scene.add(bm);boulders.push({mesh:bm,live:false,vel:new T.Vector3(),life:0});}
var atCatapult=null;
function nearCatapult(){var best=null,bd=3.2;catapults.forEach(function(q){var d=Math.hypot(q.x-P.x,q.z-P.z);if(d<bd&&Math.abs(P.y-(Y+WH+.3))<2.5){bd=d;best=q;}});return best;}
function fireCatapult(){if(!atCatapult)return false;var q=atCatapult;if(q.cool>0)return true;q.cool=2.2;var aim=c.aim(),yaw=Math.atan2(-aim.z,aim.x),pitch=Math.max(.35,Math.min(1.0,Math.asin(Math.max(-1,Math.min(1,aim.y)))+.55));
  var b=boulders.find(function(o){return !o.live;});if(!b)return true;var muz=new T.Vector3(2.3,.3,0);q.arm.localToWorld(muz);b.live=true;b.life=7;b.mesh.visible=true;b.mesh.position.copy(muz);var sp=38;b.vel.set(Math.cos(yaw)*Math.cos(pitch)*sp,Math.sin(pitch)*sp,-Math.sin(yaw)*Math.cos(pitch)*sp);q.wind=.35;q.rock.visible=false;if(c.sfxBoom)c.sfxBoom();else c.chime();c.message('🪨 Boulder away!',600);return true;}
function stepCatapults(dt){catapults.forEach(function(q){q.cool-=dt;if(q.wind>0){q.wind-=dt;q.arm.rotation.z=.6+Math.sin((1-q.wind/.35)*Math.PI)*.9;}else{q.arm.rotation.z=.6;if(q.cool<.4)q.rock.visible=true;}});
  boulders.forEach(function(b){if(!b.live)return;b.vel.y-=18*dt;b.mesh.position.addScaledVector(b.vel,dt);b.mesh.rotation.x+=dt*4;b.life-=dt;var p=b.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);
    if(p.y<=g+.5||b.life<=0||c.collide({x:p.x,z:p.z},.5,p.y-.5,p.y+.5)){b.live=false;b.mesh.visible=false;c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},6);hitAll({x:p.x,y:p.y,z:p.z},6,4);puff(p.clone(),4);if(c.terrainH(p.x,p.z)>=0)window.scorchGround&&window.scorchGround({x:p.x,y:g,z:p.z},3);}});}
// ════════ the final battle: twelve ranger soldiers wait in the courtyard; the war drum calls the gnardog army ════════
var battle={state:'idle',wave:0,t:0,wins:0,losses:0,dogsLeft:0},rangers=[],dogs=[],drum=null,WAVES=[8,10,12];
var CAMP={x:X,z:wz2+58};
(function(){K.box('War drum',[2.4,1.3,2.4],[X-16,Y+.65,wz2-16],mat(0x6a3a2a));var skin=new T.Mesh(new T.CylinderGeometry(1.2,1.2,.1,16),mat(0xe8d8b0));skin.position.set(X-16,Y+1.35,wz2-16);c.scene.add(skin);solid(X-17.2,X-14.8,Y,Y+1.4,wz2-17.2,wz2-14.8);drum={x:X-16,z:wz2-16};
  K.box('Drum sign',[.1,.8,2.2],[X-14.6,Y+1.3,wz2-16],trim);
  // ranger soldiers in two ranks facing the gate
  for(var i=0;i<12;i++){var r=c.buildRanger({rifle:true,suit:0x2f4a6a});K.unlit(r.group);var row=Math.floor(i/6),col=i%6;var px=X-15+col*6,pz=wz2-26-row*4;r.group.position.set(px,Y,pz);r.group.rotation.y=0;c.scene.add(r.group);rangers.push({g:r.group,home:{x:px,z:pz},hp:6,maxHp:6,cool:rand(i,61)*1.2,down:false,limbs:r.limbs?(r.limbs.arms||[]).concat(r.limbs.legs||[]):[]});}
  // the gnardog war camp outside the gate: tents and a banner; the dogs appear here when the drum sounds
  [[-14,0],[14,0],[0,12],[-10,14],[10,14]].forEach(function(t){var tent=new T.Mesh(new T.ConeGeometry(3.2,3.2,4),mat(0x4a2a1a));tent.position.set(CAMP.x+t[0],Y+1.6,CAMP.z+t[1]);tent.rotation.y=Math.PI/4;c.scene.add(tent);});
  K.box('Camp banner pole',[.15,6,.15],[CAMP.x,Y+3,CAMP.z-8],wood);K.box('Camp banner',[2.4,1.4,.08],[CAMP.x+1.2,Y+5.3,CAMP.z-8],red);
  window.createHarborSign&&window.createHarborSign(c,'GNARDOG WAR CAMP · the dog-soldiers wait here for the final battle · sound the war drum inside the gate',CAMP.x+18,CAMP.z-10,{width:4});})();
function dogSoldier(x,z,chief){var d=c.buildGnardog({color:chief?0x3a1a1a:0x5a3a2a,dark:0x241410,scale:chief?.85:.5});var g=d.group||d;g.position.set(x,Y,z);g.name=chief?'The Gnardog Warchief':'A gnardog soldier';c.scene.add(g);
  K.box('Helmet',[.9,.4,.9],[0,2.1,0],iron,g);if(chief)K.box('Chief plume',[.1,.9,.3],[0,2.7,0],red,g);
  var e={group:g,home:{x:x,z:z},hp:chief?14:4,maxHp:chief?14:4,hit:0,phase:Math.random()*6,feet:[],kind:'dog',baseScale:chief?.85:.5,f:-1,dead:false,speed:chief?4.2:5.2,dmgEvery:1.2,dmgT:0,chief:!!chief,leg:0,target:null};enemies.push(e);dogs.push(e);return e;}
function startBattle(){if(battle.state==='wave')return;battle.state='wave';battle.wave=0;battle.t=0;dogs.forEach(function(d){c.scene.remove(d.group);var i=enemies.indexOf(d);if(i>=0)enemies.splice(i,1);});dogs=[];rangers.forEach(function(r){r.hp=r.maxHp;r.down=false;r.g.rotation.x=0;r.g.position.set(r.home.x,Y,r.home.z);});spawnWave();c.message('🥁 The war drum sounds! The gnardog army is coming through the gate — the soldiers are with you. Fight!',5000);c.chime();}
function spawnWave(){var n=WAVES[battle.wave];for(var i=0;i<n;i++){var a=(i/n)*Math.PI*2;dogSoldier(CAMP.x+Math.cos(a)*(8+rand(i,71)*8),CAMP.z+Math.sin(a)*(6+rand(i,72)*6),false);}if(battle.wave===WAVES.length-1)dogSoldier(CAMP.x,CAMP.z+4,true);battle.t=0;c.message('⚔ Wave '+(battle.wave+1)+' of '+WAVES.length+(battle.wave===WAVES.length-1?' — and the Warchief!':''),2500);}
var volley=[];for(var i=0;i<8;i++){var ln=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,1)]),new T.LineBasicMaterial({color:0xbfe8ff}));ln.visible=false;c.scene.add(ln);volley.push({mesh:ln,t:0});}
function stepBattle(dt,now){if(battle.state!=='wave')return;battle.t+=dt;
  // dogs: march to the gate, then into the courtyard, then hunt the nearest standing ranger or you
  var alive=0;dogs.forEach(function(d){if(d.dead)return;alive++;var p=d.group.position;d.hit=Math.max(0,d.hit-dt);d.group.scale.setScalar(d.hit>0?d.baseScale*.9:d.baseScale);
    var tx,tz,reach=1.6;if(d.leg===0){tx=X+(rand(d.phase*10,73)-.5)*8;tz=wz2+3;if(Math.hypot(tx-p.x,tz-p.z)<3)d.leg=1;}
    else{var best=null,bd=1e9;rangers.forEach(function(r){if(r.down)return;var dd=Math.hypot(r.g.position.x-p.x,r.g.position.z-p.z);if(dd<bd){bd=dd;best=r;}});var dp=P.mode==='foot'&&!c.isDown()&&P.y<Y+3?Math.hypot(P.x-p.x,P.z-p.z):1e9;if(dp<bd){bd=dp;best='player';}
      if(best==='player'){tx=P.x;tz=P.z;}else if(best){tx=best.g.position.x;tz=best.g.position.z;}else{tx=X;tz=Z+30;}
      if(bd<reach){d.dmgT-=dt;if(d.dmgT<=0){d.dmgT=d.dmgEvery;if(best==='player')c.damage(1,p,(d.chief?'🐺 The Warchief':'🐺 A gnardog soldier')+' bites — fight back!');else if(best){best.hp-=1;if(best.hp<=0){best.down=true;best.g.rotation.x=Math.PI/2;}}}}}
    var dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz)||1;if(dd>reach*.9){var nx=p.x+dx/dd*d.speed*dt,nz=p.z+dz/dd*d.speed*dt;var q={x:nx,z:nz};c.collide(q,.5,p.y+.2,p.y+1.6);p.x=q.x;p.z=q.z;}p.y=c.terrainH(p.x,p.z);d.group.rotation.y=Math.atan2(dx,dz);});
  // rangers: stand their ground and shoot the nearest dog within 28 m
  rangers.forEach(function(r,i){if(r.down)return;r.cool-=dt;var best=null,bd=28;dogs.forEach(function(d){if(d.dead)return;var dd=Math.hypot(d.group.position.x-r.g.position.x,d.group.position.z-r.g.position.z);if(dd<bd){bd=dd;best=d;}});
    if(best){r.g.rotation.y=Math.atan2(best.group.position.x-r.g.position.x,best.group.position.z-r.g.position.z);if(r.cool<=0){r.cool=1.3+rand(i+now,74)*.4;var v=volley.find(function(q){return q.t<=0;});if(v){v.t=.08;v.mesh.visible=true;var a=r.g.position.clone();a.y+=1.3;var b=best.group.position.clone();b.y+=.5;v.mesh.position.copy(a);v.mesh.lookAt(b);v.mesh.scale.set(1,1,a.distanceTo(b));}if(rand(i*13+Math.floor(now*7),75)<.6)hurt(best,1);if(c.sfxShot)c.sfxShot();}}});
  volley.forEach(function(v){if(v.t>0){v.t-=dt;if(v.t<=0)v.mesh.visible=false;}});
  battle.dogsLeft=alive;
  if(alive===0){if(battle.wave<WAVES.length-1){battle.wave++;spawnWave();}else{battle.state='won';battle.wins++;c.message('🏆 THORNWALL STANDS! The gnardog army is beaten and the Duke names you Defender of the House. ('+battle.wins+' victor'+(battle.wins>1?'ies':'y')+')',7000);c.chime();if(c.heal)c.heal(5);}}
  if(c.isDown()&&battle.state==='wave'){battle.state='lost';battle.losses++;c.message('💀 The gate has fallen… the gnardogs loot the courtyard. Sound the drum to fight again.',5000);}
  if(battle.state!=='wave'){dogs.forEach(function(d){if(!d.dead){d.dead=true;d.group.rotation.z=Math.PI;}});}}
function near(x,z,r,y){return Math.hypot(P.x-x,P.z-z)<r&&(y===undefined||Math.abs(P.y-y)<2.5);}
function inGrounds(){return P.x>wx1-20&&P.x<wx2+20&&P.z>wz1-20&&P.z<wz2+80&&P.y<roofY+40;}
function inHouse(){return P.x>hx1&&P.x<hx2&&P.z>hz1&&P.z<hz2&&P.y<roofY-.5;}
function floorOf(){if(!inHouse())return -1;return Math.max(0,Math.min(H.floors-1,Math.floor((P.y-Y+.5)/FH)));}
function roomAt(){var f=floorOf();if(f<0)return null;return rooms.find(function(r){return r.f===f&&P.x>r.x1&&P.x<r.x2&&P.z>r.z1&&P.z<r.z2;})||null;}
function action(){if(P.mode!=='foot')return null;
  if(manning)return {text:'E · Climb down from the cannon',run:function(){manning=null;c.message('Off the cannon.',900);}};
  if(atCatapult)return {text:'E · Climb down from the catapult',run:function(){atCatapult=null;c.message('Off the catapult.',900);}};
  var cp=nearCatapult();if(cp)return {text:'E · Man the catapult (click or F lobs a boulder)',run:function(){atCatapult=cp;c.message('🪨 On the catapult — look where you want it to land, click or F to fire, E to climb down.',3200);c.chime();}};
  if(drum&&near(drum.x,drum.z+2,2.8,Y)&&battle.state!=='wave')return {text:battle.state==='idle'?'E · Sound the war drum — the final battle':'E · Sound the war drum again ('+battle.wins+' won, '+battle.losses+' lost)',run:startBattle};
  var g=nearGun();if(g)return {text:'E · Man the cannon (click or F fires)',run:function(){manning=g;c.message('💣 On the cannon — look to aim, click or F fires, E climbs down.',3200);c.chime();}};
  var fr=friends.find(function(q){return near(q.g.position.x,q.g.position.z,2.6,q.g.position.y);});if(fr)return {text:'E · Say hello to '+fr.name,run:function(){if(!fr.met){fr.met=true;FRIENDS_MET++;}c.message('💬 '+fr.name+': "'+fr.line+'"'+(FRIENDS_MET>=friends.length?'  — you have met everyone in Thornwall!':'  ('+FRIENDS_MET+'/'+friends.length+' friends)'),5200);c.chime();var el=document.getElementById('friend-mood');if(el)el.textContent='🤝 Friends in Thornwall: '+FRIENDS_MET+'/'+friends.length;}};
  var pk=pickups.find(function(q){return !q.taken&&near(q.g.position.x,q.g.position.z,2.4,q.g.position.y);});if(pk)return {text:'E · Take the '+pk.label,run:function(){pk.taken=true;pk.icon.visible=false;weapon=pk.kind;hold(pk.kind);c.message('🔫 '+pk.label+' — click or F fires. Spiders are upstairs.',3000);c.chime();}};
  var rk=racks.find(function(q){return near(q.x,q.z,2.6,q.y);});if(rk)return {text:'E · Take a '+rk.kind+' from the rack',run:function(){weapon=rk.kind;hold(rk.kind);c.message(rk.kind==='sword'?'⚔️ Sword in hand — click or F swings. Get close.':'🔱 Spear in hand — click or F jabs; it reaches further than a sword.',3000);c.chime();}};
  return null;}
function update(dt){var now=c.clock();// the weapon you carry works anywhere, so its cooldown and swing animate wherever you are
  weaponCool-=dt;if(tracerT>0){tracerT-=dt;if(tracerT<=0)tracer.visible=false;}
  if(held){if(swing>0){swing-=dt;held.rotation.x=-1.6*Math.sin((swing/.3)*Math.PI);}else held.rotation.x=weapon&&WEAPONS[weapon].melee?-.4:0;heldGroup.visible=P.mode==='foot';}
  if(Math.hypot(P.x-X,P.z-Z)>900){stepShells(dt);stepBombs(dt);return;}
  guns.forEach(function(g){g.cool-=dt;if(g.flash>0)g.flash-=dt;g.flame.visible=g.flash>0;});
  if(manning){var g=manning,aim=c.aim(),yaw=Math.atan2(-aim.z,aim.x);g.mount.rotation.y=yaw;g.pitchG.rotation.z=Math.asin(Math.max(-.25,Math.min(.8,aim.y)));var seat=new T.Vector3(-1.3,.2,0);g.mount.localToWorld(seat);P.x=seat.x;P.z=seat.z;P.y=Y+WH+.3;P.mode='foot';c.player.group.position.set(P.x,P.y,P.z);c.player.group.rotation.y=yaw+Math.PI/2;if(P.vehicle||!inGrounds())manning=null;}
  if(atCatapult){var q=atCatapult,aimc=c.aim(),yawc=Math.atan2(-aimc.z,aimc.x);q.arm.rotation.y=yawc;var seat=new T.Vector3(-1.6,.2,0);q.g.localToWorld(seat);P.x=seat.x;P.z=seat.z;P.y=Y+WH+.3;P.mode='foot';c.player.group.position.set(P.x,P.y,P.z);c.player.group.rotation.y=yawc+Math.PI/2;if(P.vehicle||!inGrounds())atCatapult=null;}
  stepCatapults(dt);stepBattle(dt,now);stepEnemies(dt,now);stepShells(dt);stepBombs(dt);}
function hud(){if(!inGrounds())return false;var r=roomAt(),f=floorOf();document.getElementById('journey-title').textContent='Thornwall'+(battle.state==='wave'?' · ⚔ WAVE '+(battle.wave+1)+' · '+battle.dogsLeft+' gnardogs left':'')+(r?' · '+r.label+' (floor '+(f+1)+')':f>=0?' · floor '+(f+1):P.y>roofY?' · the roof':' · the grounds');
  var a=action(),el=document.getElementById('interaction');if(a){el.textContent=a.text;el.style.display='block';return true;}
  var v=flyingBomber();if(v){el.textContent='B · drop a bomb ('+v.bombs+' left) · R resets';el.style.display='block';return true;}
  if(weapon){el.textContent=WEAPONS[weapon].label+' ready · click or F '+(WEAPONS[weapon].melee?'swings':'fires');el.style.display='block';return true;}return false;}
function bomb(p,r){hitAll(p,r,r>=12?4:3);}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},shoot:function(){if(manning)return fireCannon();if(atCatapult)return fireCatapult();if(inGrounds()||(weapon&&P.mode==='foot'))return attack();return false;},   /* a weapon you carry works anywhere on foot */catapults:catapults,battle:battle,attack:attack,hitAll:hitAll,startBattle:startBattle,rangers:rangers,dogs:function(){return dogs;},dropBomb:dropBomb,bomb:bomb,
  nearby:inGrounds,inHouse:inHouse,floorOf:floorOf,roomAt:roomAt,rooms:rooms,friends:friends,pickups:pickups,racks:racks,enemies:enemies,guns:guns,manning:function(){return manning;},weapon:function(){return weapon;},weaponLabel:function(){return weapon?WEAPONS[weapon].label:'';},arm:function(k){weapon=k;hold(k);},friendsMet:function(){return FRIENDS_MET;},
  save:function(){return {met:friends.map(function(f){return f.met;}),taken:pickups.map(function(p){return p.taken;}),dead:enemies.filter(function(e){return e.kind!=='dog';}).map(function(e){return e.dead;}),weapon:weapon,wins:battle.wins,losses:battle.losses};},
  restore:function(s){if(!s)return;battle.wins=s.wins||0;battle.losses=s.losses||0;(s.met||[]).forEach(function(m,i){if(friends[i]&&m){friends[i].met=true;}});FRIENDS_MET=friends.filter(function(f){return f.met;}).length;(s.taken||[]).forEach(function(t,i){if(pickups[i]&&t){pickups[i].taken=true;pickups[i].icon.visible=false;}});(s.dead||[]).forEach(function(d,i){var e=enemies[i];if(e&&d){e.dead=true;e.hp=0;e.group.rotation.z=Math.PI;}});if(s.weapon&&WEAPONS[s.weapon]){weapon=s.weapon;hold(weapon);}}};
};

/* The Pebble Cove Navy: three black bomber submarines and three aircraft carriers, all Blender-built, moored at the naval base off
   the home island's south-west shore. Submarines dive and surface, cruise at periscope depth and launch missile strikes along your
   view. Carriers sail from their island bridge; their flight decks count as ground, so your planes and helicopter land, park and
   take off from them, and anything parked on deck sails with the ship. */
window.NAVY={subs:[{key:'sub1',name:'DDS Orca',x:-400,z:390},{key:'sub2',name:'DDS Shadow',x:-400,z:425},{key:'sub3',name:'DDS Nightfall',x:-400,z:460}],
  carriers:[{key:'carrier1',name:'DDS Pebble Bay',x:-280,z:470},{key:'carrier2',name:'DDS Bramble',x:-280,z:530},{key:'carrier3',name:'DDS Verdant',x:-280,z:590}],
  sub:{deckY:4.2,deckX:[-27,27],deckZ:1.9,hatch:{x:5.5,r:4},eye:[16.5,10.9,0],periscope:[12.6,13.4,0.4],draft:4,diveTo:-9},
  carrier:{deckY:11.5,deckX:[-58,58],deckZ:18,bridgeY:25.2,bridge:{x1:5,x2:13,z1:10.6,z2:15.8},helm:[12,25.2,13.2],door:{x:-2,z:9.4},eye:[13.5,27.0,13.2],draft:6}};
window.createNavy=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,N=window.NAVY,SU=N.sub,CA=N.carrier,ships=[],missiles=[],puffs=[],splashes=[],introShown=false;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.6},o||{}));}
var hullBlack=mat(0x0a0a0c,{roughness:.6,metalness:.1}),grey=mat(0x6a737b,{roughness:.55,metalness:.3}),deckDark=mat(0x24272a,{roughness:.9}),wood=K.mat(0x6b4c3b);
function frameLocal(g,x,z){var cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y),dx=x-g.position.x,dz=z-g.position.z;return {x:dx*cs-dz*sn,z:dx*sn+dz*cs};}
function frameWorld(g,lx,lz){var cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y);return {x:g.position.x+lx*cs+lz*sn,z:g.position.z-lx*sn+lz*cs};}
function fcol(g,x1,x2,y1,y2,z1,z2){c.colliders.push({frame:g,x1:x1,x2:x2,y1:y1,y2:y2,z1:z1,z2:z2});}
function fplat(g,x1,x2,z1,z2,y){c.platforms.push({frame:g,x1:x1,x2:x2,z1:z1,z2:z2,yAt:typeof y==='function'?y:function(){return y;}});}
// A boarding ladder on the port side: a floating pontoon at the waterline, a sloped gangway running forward along the hull up to deck height,
// and a short brow across the hull's edge onto the deck. Swim to the pontoon, walk up.
function ladder(g0,o){var pontoonMat=K.mat(0x5a6168,{roughness:.8}),rail=K.mat(0x2a2d31);var x0=o.x0,x1=o.x1,z0=o.z0,z1=o.z1,top=o.top,len=Math.abs(x1-x0),dir=x1>x0?1:-1;var state={stowed:false,lift:0},g=new T.Group();g0.add(g);state.group=g;
  function stowable(y){return function(lx,lz){return state.stowed?-999:(typeof y==='function'?y(lx,lz):y);};}
  // the pontoon is a swim-out ramp: its outer edge sits below the swimming line so a swimmer walks up it without a step
  var low=-.6,dip=-1.8,zo=z1+1.2;var pon=K.box('Boarding pontoon',[8,.3,zo-z0+1],[x0-dir*4,(low+dip)/2-.1,(z0+zo)/2],pontoonMat,g);pon.rotation.x=-Math.atan2(low-dip,zo-z1);
  fplat(g0,Math.min(x0,x0-dir*8),Math.max(x0,x0-dir*8),z0-.8,zo+.6,stowable(function(lx,lz){return dip+(low-dip)*Math.max(0,Math.min(1,(zo-lz)/(zo-z1)));}));
  var ramp=K.box('Boarding gangway',[len+.4,.3,zo-z0],[(x0+x1)/2,(top+low)/2-.15,(z0+zo)/2],pontoonMat,g);ramp.rotation.z=dir*Math.atan2(top-low,len);
  for(var t=0;t<=len;t+=2){K.box('Gangway rail post',[.1,1.1,.1],[x0+dir*t,low+(top-low)*t/len+.55,zo],rail,g);K.box('Gangway rail post',[.1,1.1,.1],[x0+dir*t,low+(top-low)*t/len+.55,z0],rail,g);}
  // the gangway platform also covers the pontoon's footprint at the waterline, so the handoff is flat whichever way you walk on
  fplat(g0,Math.min(x0-dir*8,x1),Math.max(x0-dir*8,x1),z0,zo,stowable(function(lx){return low+(top-low)*Math.max(0,Math.min(1,(lx-x0)/(x1-dir*2.5-x0)));}));
  K.box('Boarding brow',[4,.2,o.deckZ?z0-o.deckZ+.6:1],[x1,top-.1,o.deckZ!==undefined?(z0+o.deckZ)/2:z0],pontoonMat,g);if(o.deckZ!==undefined)fplat(g0,x1-2,x1+2,o.deckZ-.3,z0+.3,stowable(top));return state;}
function depthAt(g,theta,pts,x,z){var cs=Math.cos(theta),sn=Math.sin(theta),worst=-Infinity;pts.forEach(function(p){worst=Math.max(worst,c.terrainH(x+p[0]*cs+p[1]*sn,z-p[0]*sn+p[1]*cs));});return worst;}
// ── Submarines ──
N.subs.forEach(function(def,i){var model=window.createDogDashSubmarine&&window.createDogDashSubmarine(T,c.env,def.key),g=model?model.group:new T.Group();g.name=def.name;g.rotation.order='YZX';g.position.set(def.x,0,def.z);c.scene.add(g);
  if(!model){K.box('Sub hull',[70,8,8],[0,0,0],hullBlack,g);K.box('Sub sail',[10,6,2.6],[13,7,0],hullBlack,g);}
  var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.position.set(16.2,10.5,0);pilot.group.visible=false;g.add(pilot.group);
  fplat(g,SU.deckX[0],SU.deckX[1],-SU.deckZ,SU.deckZ,SU.deckY);fcol(g,8,18.2,SU.deckY,SU.deckY+6.2,-1.3,1.3);fcol(g,-34,34,-4,SU.deckY-.3,-4.2,4.2);var lad=ladder(g,{x0:-8,x1:4,z0:4.6,z1:6.2,top:SU.deckY,deckZ:SU.deckZ-.4});
  var v={kind:'ship',obj:{group:g,pilot:pilot.group,cockpitEye:new T.Vector3(SU.eye[0],SU.eye[1],SU.eye[2]),companionSeat:new T.Vector3(13,SU.deckY,-1.2),camDist:70,camLift:12,drive:function(v,dt){return driveSub(s,v,dt);},moor:function(){moorSub(s);},exitSpot:function(){var w=frameWorld(g,5.5,0);return {x:w.x,y:SU.deckY+g.position.y,z:w.z};}},theta:0,v:0,rudder:0,depth:0,diveCmd:0,name:def.name,enterR:0,locked:false,sub:true};
  var s={kind:'sub',def:def,g:g,model:model,v:v,cool:0,ladder:lad};c.V[def.key]=v;ships.push(s);
  window.createHarborSign(c,def.name.toUpperCase()+' · bomber submarine · E on the deck behind the sail',def.x+40,def.z+8,{width:4});});
var SUB_PTS=[[34,0],[-34,0],[0,4],[0,-4],[20,3.5],[-20,3.5],[20,-3.5],[-20,-3.5]];
function driveSub(s,v,dt){var g=s.g,k=c.input(),a={x:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y:(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)},dive=k.ShiftLeft||k.ShiftRight?1:0,rise=k.Space?1:0;
  var sub=v.depth<-2,max=sub?30:22;if(a.y>0)v.v=Math.min(max,v.v+4.5*dt);else if(a.y<0)v.v=Math.max(-5,v.v-2.2*dt);else v.v*=Math.exp(-.08*dt);
  v.rudder+=(a.x-v.rudder)*Math.min(1,dt*2.2);var turn=v.theta-v.rudder*.28*Math.max(-1,Math.min(1,v.v/6))*dt;
  var floor=depthAt(g,turn,SUB_PTS,g.position.x,g.position.z);if(floor<-SU.draft)v.theta=turn;
  var f=c.fwd(v.theta),nx=g.position.x+f.x*v.v*dt,nz=g.position.z+f.z*v.v*dt,nfloor=depthAt(g,v.theta,SUB_PTS,nx,nz);
  if(Math.hypot(nx,nz)<3300&&(nfloor<-SU.draft||nfloor<floor-.001)){g.position.x=nx;g.position.z=nz;}else{v.v*=Math.exp(-3*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.shoalHint||0)){c.message('Shallow water — the boat needs deep sea.',2400);v.shoalHint=c.clock()+3;}}
  // diving: Shift takes her down to periscope depth, Space brings her up; she never dives below four metres off the bottom
  v.diveCmd=dive-rise;var deepest=Math.max(SU.diveTo,nfloor+SU.draft+1);var want=v.depth+(v.diveCmd*-2.2)*dt;v.depth=Math.max(deepest,Math.min(0,want));
  g.position.y=v.depth+Math.sin(c.clock()*.6)*.08*(sub?.2:1);g.rotation.set(0,v.theta,v.diveCmd*-.06+Math.sin(c.clock()*.8)*.006);
  if(s.model)s.model.animate(v,dt);if(sub&&Math.abs(v.v)>1&&Math.random()<dt*2)splash(frameWorld(g,12.6,.4),1.5);return Math.abs(v.v);}
function moorSub(s){s.g.position.set(s.def.x,0,s.def.z);s.g.rotation.set(0,0,0);s.v.theta=0;s.v.v=0;s.v.rudder=0;s.v.depth=0;}
// missiles: boost straight up out of the hatch, then arc down onto the point along your view
var missileGeo=new T.CylinderGeometry(.22,.22,3.2,8),missileMat=mat(0x2a2d31,{metalness:.5,roughness:.4}),flameMat=new T.MeshBasicMaterial({color:0xffb347});
for(var i=0;i<6;i++){var mm=new T.Mesh(missileGeo,missileMat);var fl=new T.Mesh(new T.ConeGeometry(.3,1.4,8),flameMat);fl.position.y=-2.2;fl.rotation.x=Math.PI;mm.add(fl);mm.visible=false;c.scene.add(mm);missiles.push({mesh:mm,live:false,t:0,from:new T.Vector3(),to:new T.Vector3(),apex:0});}
for(var i=0;i<8;i++){var pm=new T.Mesh(new T.SphereGeometry(1,12,10),new T.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthWrite:false}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false,r:1});var sp=new T.Mesh(new T.RingGeometry(.6,1,20),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));sp.rotation.x=-Math.PI/2;sp.visible=false;c.scene.add(sp);splashes.push({mesh:sp,t:0,size:4});}
function puff(p,r){var b=puffs.find(function(q){return !q.live;})||puffs[0];b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(.3);}
function splash(p,size){var s=splashes.find(function(q){return !q.mesh.visible;});if(!s)return;s.mesh.visible=true;s.mesh.position.set(p.x,.2,p.z);s.t=0;s.size=size;}
var missileSight=new T.Mesh(new T.TorusGeometry(12,.8,8,36),new T.MeshBasicMaterial({color:0xffd100,depthWrite:false}));missileSight.rotation.x=Math.PI/2;missileSight.visible=false;missileSight.renderOrder=5;c.scene.add(missileSight);
function fire(){var s=ships.find(function(q){return q.kind==='sub'&&P.vehicle===q.v;});if(!s)return false;if(s.cool>0)return true;if(s.v.depth<-10){c.message('Too deep to launch — come up to periscope depth (Space).',2000);return true;}
  s.cool=2.6;var aim=c.aim(),g=s.g,n=0;[-1,1].forEach(function(side){var m=missiles.find(function(q){return !q.live;});if(!m)return;var hatch=frameWorld(g,2.5-n*3.1,side*1.0);m.live=true;m.t=0;m.from.set(hatch.x,g.position.y+4.3,hatch.z);var range=260;var tx=g.position.x+aim.x*range,tz=g.position.z+aim.z*range;m.to.set(tx,Math.max(c.terrainH(tx,tz),0),tz);m.apex=70;m.mesh.visible=true;m.mesh.position.copy(m.from);m.mesh.rotation.set(0,0,0);n++;});
  c.message('🚀 Missiles away — they land in the yellow ring.',1500);c.chime();return true;}
function stepMissiles(dt){missiles.forEach(function(m){if(!m.live)return;m.t+=dt;var T1=1.1,T2=4.2,p=m.mesh.position;
    if(m.t<T1){p.copy(m.from);p.y+=m.t/T1*28;m.mesh.rotation.set(0,0,0);}
    else{var u=Math.min(1,(m.t-T1)/(T2-T1)),prev=p.clone();p.lerpVectors(m.from,m.to,u);p.y=m.from.y+28+(m.to.y-m.from.y-28)*u+Math.sin(u*Math.PI)*m.apex;var dir=p.clone().sub(prev);if(dir.lengthSq()>1e-6){m.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());}
      if(u>=1||p.y<=Math.max(c.terrainH(p.x,p.z),0)+.5){m.live=false;m.mesh.visible=false;c.bomb({x:p.x,y:p.y,z:p.z},12);puff(p.clone(),6);if(c.terrainH(p.x,p.z)<0)splash(p,30);}}});
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.2)));b.mesh.material.opacity=Math.max(0,.9-b.t*1.6);if(b.t>.6){b.live=false;b.mesh.visible=false;}});
  splashes.forEach(function(s){if(!s.mesh.visible)return;s.t+=dt;s.mesh.scale.setScalar(1+s.t*s.size);s.mesh.material.opacity=Math.max(0,.8-s.t*.7);if(s.t>1.2)s.mesh.visible=false;});}
// ── Carriers ──
N.carriers.forEach(function(def,i){var model=window.createDogDashCarrier&&window.createDogDashCarrier(T,c.env,def.key),g=model?model.group:new T.Group();g.name=def.name;g.rotation.order='YZX';g.position.set(def.x,0,def.z);c.scene.add(g);
  if(!model){K.box('Carrier hull',[120,16,28],[0,3,0],grey,g);K.box('Carrier deck',[116,.6,36],[0,CA.deckY-.3,0],deckDark,g);K.box('Carrier island',[16,16,6],[6,CA.deckY+8,13.2],grey,g);}
  var pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.position.set(CA.helm[0]-1.2,CA.helm[1],CA.helm[2]);pilot.group.visible=false;g.add(pilot.group);
  var B=CA.bridge;fplat(g,CA.deckX[0],CA.deckX[1],-CA.deckZ,CA.deckZ,CA.deckY);fplat(g,B.x1,B.x2,B.z1,B.z2,CA.bridgeY);
  fcol(g,-2,14,CA.deckY,CA.deckY+7,10,16.4);fcol(g,B.x1-.4,B.x1,CA.bridgeY,CA.bridgeY+2.6,B.z1,B.z2);fcol(g,B.x2,B.x2+.4,CA.bridgeY,CA.bridgeY+2.6,B.z1,B.z2);fcol(g,B.x1,B.x2,CA.bridgeY,CA.bridgeY+2.6,B.z1-.4,B.z1);fcol(g,B.x1,B.x2,CA.bridgeY,CA.bridgeY+2.6,B.z2,B.z2+.4);
  [-1,1].forEach(function(sd){fcol(g,CA.deckX[0],CA.deckX[1],CA.deckY-.5,CA.deckY+.15,sd>0?CA.deckZ:-CA.deckZ-.6,sd>0?CA.deckZ+.6:-CA.deckZ);});fcol(g,-60,60,-6,CA.deckY-.6,-14.2,14.2);var lad=ladder(g,{x0:-6,x1:-54,z0:15,z1:17.2,top:CA.deckY,deckZ:14});
  var v={kind:'ship',obj:{group:g,pilot:pilot.group,cockpitEye:new T.Vector3(CA.eye[0],CA.eye[1],CA.eye[2]),companionSeat:new T.Vector3(7,CA.bridgeY,13.2),camDist:150,camLift:22,drive:function(v,dt){return driveCarrier(s,v,dt);},moor:function(){moorCarrier(s);},exitSpot:function(){var w=frameWorld(g,9,13.2);return {x:w.x,y:CA.bridgeY+g.position.y,z:w.z};}},theta:0,v:0,rudder:0,name:def.name,enterR:0,locked:false,carrier:true};
  var s={kind:'carrier',def:def,g:g,model:model,v:v,aboard:{},ladder:lad,angels:[]};c.V[def.key]=v;ships.push(s);
  // the Blue Angels: two navy fighter jets lashed to every carrier's deck, blue with yellow tails, flyable like the battle plane
  [[-40,-9],[-18,-9]].forEach(function(slot,ai){var m=window.createDogDashFighter&&window.createDogDashFighter(T,c.env);if(!m)return;var fg=m.group;fg.rotation.order='YZX';
    fg.traverse(function(o){if(o.isMesh&&o.material){o.material=o.material.clone();if(o.material.name!=='Cockpit glass'&&o.material.name!=='Canopy'){o.material.color.set(0x0b2a8c);}}});['rudder','elevator'].forEach(function(k){if(m.parts[k])m.parts[k].traverse(function(o){if(o.isMesh){o.material=o.material.clone();o.material.color.set(0xffc400);}});});
    var pilot=c.buildRanger({rifle:false,suit:0x0b2a8c});K.unlit(pilot.group);pilot.group.scale.setScalar(.75);pilot.group.position.set(-.3,1.0,0);pilot.group.visible=false;fg.add(pilot.group);m.pilot=pilot.group;
    var n=ships.filter(function(q){return q.kind==='carrier';}).length,key='angel'+((n-1)*2+ai+1),w=frameWorld(g,slot[0],slot[1]);fg.position.set(w.x,CA.deckY+g.position.y+.04,w.z);fg.rotation.set(0,v.theta,0);c.scene.add(fg);
    m.reset=function(av){var w2=frameWorld(g,slot[0],slot[1]);av.theta=v.theta;av.v=0;av.pitch=0;av.roll=0;av.grounded=true;av.throttle=0;av.heave=0;av.pitchRate=0;fg.position.set(w2.x,CA.deckY+g.position.y+.04,w2.z);fg.rotation.set(0,av.theta,0);m.animate(av,.1,0,0,-.04);};
    c.V[key]={kind:'plane',obj:m,theta:v.theta,v:0,pitch:0,roll:0,grounded:true,throttle:0,heave:0,name:'Blue Angel '+((n-1)*2+ai+1),enterR:6,locked:false};s.angels.push(key);});
  window.createHarborSign(c,def.name.toUpperCase()+' · aircraft carrier · E at the island door for the bridge · planes land on deck',def.x+70,def.z+22,{width:5});});
var CAR_PTS=[[60,0],[-60,0],[0,14],[0,-14],[40,12],[40,-12],[-40,12],[-40,-12]];
function driveCarrier(s,v,dt){var g=s.g,k=c.input(),a={x:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y:(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)},brake=k.ShiftLeft||k.ShiftRight;
  if(a.y>0)v.v=Math.min(28,v.v+3.2*dt);else if(a.y<0)v.v=Math.max(-6,v.v-2.4*dt);else v.v*=Math.exp(-.06*dt);if(brake)v.v*=Math.exp(-.9*dt);
  v.rudder+=(a.x-v.rudder)*Math.min(1,dt*1.6);var turn=v.theta-v.rudder*.16*Math.max(-1,Math.min(1,v.v/6))*dt;
  var floor=depthAt(g,turn,CAR_PTS,g.position.x,g.position.z);if(floor<-CA.draft)v.theta=turn;
  var f=c.fwd(v.theta),nx=g.position.x+f.x*v.v*dt,nz=g.position.z+f.z*v.v*dt,nfloor=depthAt(g,v.theta,CAR_PTS,nx,nz);
  if(Math.hypot(nx,nz)<3300&&(nfloor<-CA.draft||nfloor<floor-.001)){g.position.x=nx;g.position.z=nz;}else{v.v*=Math.exp(-3*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.shoalHint||0)){c.message('Shallow water ahead — the carrier needs deep sea.',2400);v.shoalHint=c.clock()+3;}}
  g.position.y=Math.sin(c.clock()*.5)*.1;g.rotation.set(0,v.theta,Math.sin(c.clock()*.7)*.005);return Math.abs(v.v);}
function moorCarrier(s){s.g.position.set(s.def.x,0,s.def.z);s.g.rotation.set(0,0,0);s.v.theta=0;s.v.v=0;s.v.rudder=0;s.aboard={};}
// anything parked over a flight deck is lashed down and sails with the carrier (planes, the helicopter, the buggy you drove aboard)
function cargo(){return ['buggy','rover','motorcycle','atv','battlecar','plane','fighter','jet','helicopter','custom','angel1','angel2','angel3','angel4','angel5','angel6'].map(function(k){return c.V[k];}).filter(function(v){return v&&v.obj&&v.obj.group;});}
function carry(s,dt){var g=s.g,deckY=CA.deckY+g.position.y;cargo().forEach(function(v){var vg=v.obj.group,k=v.name;
    if(P.vehicle===v||((v.kind==='plane'||v.kind==='helicopter')&&!v.grounded)){delete s.aboard[k];return;}
    var rec=s.aboard[k];
    if(!rec){var l=frameLocal(g,vg.position.x,vg.position.z);if(l.x>CA.deckX[0]+1&&l.x<CA.deckX[1]-1&&Math.abs(l.z)<CA.deckZ-.6&&Math.abs(vg.position.y-deckY)<4){s.aboard[k]={lx:l.x,lz:l.z,dth:v.theta-s.v.theta,dy:Math.max(0,vg.position.y-deckY)};}return;}
    if(rec.wx!==undefined&&Math.hypot(vg.position.x-rec.wx,vg.position.z-rec.wz)>2.5){delete s.aboard[k];if(s.angels&&s.angels.some(function(key){return c.V[key]===v;})&&v.grounded&&P.vehicle!==v){v.obj.reset(v);}return;}
    var w=frameWorld(g,rec.lx,rec.lz);vg.position.x=w.x;vg.position.z=w.z;vg.position.y=deckY+rec.dy;rec.wx=w.x;rec.wz=w.z;v.theta=s.v.theta+rec.dth;vg.rotation.y=v.theta;if(v.kind==='plane'){v.pitch=0;v.roll=0;}});}
function deckH(x,z){for(var i=0;i<ships.length;i++){var s=ships[i];if(s.kind!=='carrier')continue;var l=frameLocal(s.g,x,z);if(l.x>CA.deckX[0]&&l.x<CA.deckX[1]&&Math.abs(l.z)<CA.deckZ)return CA.deckY+s.g.position.y;}return null;}
// ── Access: the sub's deck hatch by the sail; the carrier's island door lifts you to the bridge and back ──
function onSubDeck(s){var l=frameLocal(s.g,P.x,P.z);return P.mode==='foot'&&l.x>SU.deckX[0]&&l.x<SU.deckX[1]&&Math.abs(l.z)<SU.deckZ+.5&&Math.abs(P.y-(SU.deckY+s.g.position.y))<1.5;}
function atHatch(s){var l=frameLocal(s.g,P.x,P.z);return onSubDeck(s)&&Math.abs(l.x-SU.hatch.x)<SU.hatch.r&&s.v.depth>-1;}
function onCarrierDeck(s){var l=frameLocal(s.g,P.x,P.z);return P.mode==='foot'&&l.x>CA.deckX[0]-1&&l.x<CA.deckX[1]+1&&Math.abs(l.z)<CA.deckZ+1&&Math.abs(P.y-(CA.deckY+s.g.position.y))<1.5;}
function atDoor(s){var l=frameLocal(s.g,P.x,P.z);return onCarrierDeck(s)&&Math.hypot(l.x-CA.door.x,l.z-CA.door.z)<3;}
function onBridge(s){var l=frameLocal(s.g,P.x,P.z),B=CA.bridge;return P.mode==='foot'&&l.x>B.x1-.5&&l.x<B.x2+.5&&l.z>B.z1-.5&&l.z<B.z2+.5&&Math.abs(P.y-(CA.bridgeY+s.g.position.y))<1.5;}
function atHelm(s){var l=frameLocal(s.g,P.x,P.z);return onBridge(s)&&Math.hypot(l.x-CA.helm[0],l.z-CA.helm[2])<2.2;}
function action(){for(var i=0;i<ships.length;i++){var s=ships[i];
    if(s.kind==='sub'&&atHatch(s)&&P.vehicle!==s.v)return {text:'E · Take the helm of '+s.def.name,run:function(){if(s.v.locked){c.message(s.v.lockNote||'Not yours yet.',2600);return;}c.teleportTo(s.v);c.message('You have the boat. W/S speed, A/D steer, Shift dives to periscope depth, Space surfaces, F launches a missile strike along your view.',5000);}};
    if(s.kind==='carrier'){if(atHelm(s)&&P.vehicle!==s.v)return {text:'E · Take the helm of '+s.def.name,run:function(){if(s.v.locked){c.message(s.v.lockNote||'Not yours yet.',2600);return;}c.teleportTo(s.v);c.message('You have the carrier. W/S speed, A/D rudder, Shift slows. Your planes can land on the deck and park there.',4200);}};
      if(onBridge(s)&&!atHelm(s)){var l=frameLocal(s.g,P.x,P.z);if(l.x<CA.bridge.x1+1.6)return {text:'E · Lift down to the flight deck',run:function(){var w=frameWorld(s.g,CA.door.x,CA.door.z-2);P.x=w.x;P.z=w.z;P.y=CA.deckY+s.g.position.y;c.player.group.position.set(P.x,P.y,P.z);}};}
      if(atDoor(s))return {text:'E · Take the lift up to the bridge',run:function(){var w=frameWorld(s.g,CA.bridge.x1+1,(CA.bridge.z1+CA.bridge.z2)/2);P.x=w.x;P.z=w.z;P.y=CA.bridgeY+s.g.position.y;c.player.group.position.set(P.x,P.y,P.z);c.message('The island lift hums up to the navigation bridge.',2000);}};}}
  return null;}
function update(dt){var now=c.clock();var subAt=ships.find(function(q){return q.kind==='sub'&&P.vehicle===q.v;});if(subAt){var aim=c.aim(),tx=subAt.g.position.x+aim.x*260,tz=subAt.g.position.z+aim.z*260;missileSight.visible=true;missileSight.position.set(tx,Math.max(c.terrainH(tx,tz),0)+.4,tz);missileSight.rotation.z+=dt;}else missileSight.visible=false;ships.forEach(function(s){if(s.angels&&s.angels.length){if(s.lastX!==undefined&&Math.hypot(s.g.position.x-s.lastX,s.g.position.z-s.lastZ)>6)s.angels.forEach(function(key){var av=c.V[key];if(av&&av.grounded&&P.vehicle!==av){av.obj.reset(av);delete s.aboard[av.name];}});s.lastX=s.g.position.x;s.lastZ=s.g.position.z;}if(s.ladder){var st=s.ladder,moving=Math.abs(s.v.v)>1.2;st.stowed=moving;st.lift+=((moving?1:0)-st.lift)*Math.min(1,dt*2);st.group.position.y=st.lift*4;st.group.visible=st.lift<.98;}if(s.kind==='sub'){s.cool-=dt;if(P.vehicle!==s.v){s.v.diveCmd=0;if(s.v.depth<0)s.v.depth=Math.min(0,s.v.depth+dt*1.2);s.g.position.y=s.v.depth+Math.sin(now*.6)*.08;if(s.model)s.model.animate(s.v,dt);}}
    else{if(s.model)s.model.animate(dt,now);if(P.vehicle!==s.v)s.g.position.y=Math.sin(now*.5)*.1;carry(s,dt);}});
  stepMissiles(dt);
  if(!introShown&&P.mode==='foot'&&Math.hypot(P.x+300,P.z-450)<160){introShown=true;c.message('The Pebble Cove Navy: three bomber submarines to the west, three aircraft carriers to the south. Walk aboard from the water or land on a deck.',6000);}}
function nearHull(s){var l=frameLocal(s.g,P.x,P.z);var L=s.kind==='sub'?40:66,Wd=s.kind==='sub'?12:26;return P.mode==='foot'&&P.y<1.5&&Math.abs(l.x)<L&&Math.abs(l.z)<Wd;}
function hud(){var el=document.getElementById('interaction');
  for(var i=0;i<ships.length;i++){var s=ships[i];if(nearHull(s)&&!(s.kind==='sub'?onSubDeck(s):onCarrierDeck(s))){if(s.ladder&&s.ladder.stowed){document.getElementById('journey-title').textContent=s.def.name;document.getElementById('bearing-label').textContent='Under way — the gangway is stowed until she stops';document.getElementById('bearing-arrow').textContent='';document.getElementById('friend-mood').textContent='';document.getElementById('trust').hidden=true;var el2=document.getElementById('interaction');el2.textContent='';el2.hidden=true;return true;}document.getElementById('journey-title').textContent=s.def.name;document.getElementById('bearing-label').textContent=(s.kind==='sub'?'Submarine':'Aircraft carrier')+' · swim to the boarding ladder on the port (left) side'+(s.kind==='sub'?' by the sail':' near the stern')+' and walk up';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent='';el.hidden=true;return true;}}
  for(var i=0;i<ships.length;i++){var s=ships[i];if(P.vehicle===s.v){document.getElementById('journey-title').textContent=s.def.name;document.getElementById('bearing-label').textContent=s.kind==='sub'?('Submarine · '+Math.round(Math.abs(s.v.v)*3.6)+' km/h · depth '+Math.round(-s.v.depth)+' m · Shift dives, Space surfaces · F fires a missile strike'):('Aircraft carrier · '+Math.round(Math.abs(s.v.v)*3.6)+' km/h · '+Object.keys(s.aboard).length+' aircraft lashed on deck');document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent='E · Leave the helm';el.hidden=false;return true;}}
  for(var i=0;i<ships.length;i++){var s=ships[i];if((s.kind==='sub'&&onSubDeck(s))||(s.kind==='carrier'&&(onCarrierDeck(s)||onBridge(s)))){var a=action();document.getElementById('journey-title').textContent=s.def.name;document.getElementById('bearing-label').textContent=s.kind==='sub'?'Bomber submarine · the hatch is by the sail':'Aircraft carrier · the island door takes you to the bridge · '+Object.keys(s.aboard).length+' aircraft on deck';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:'';el.hidden=!el.textContent;return true;}}
  return false;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},fire:fire,deckH:deckH,driveH:deckH,ships:ships,missiles:missiles,aboard:function(key){var s=ships.find(function(q){return q.def.key===key;});return s?s.aboard:{};},
  save:function(){return {ships:ships.map(function(s){return [s.g.position.x,s.g.position.z,s.v.theta,s.v.depth||0];})};},
  restore:function(sv){if(!sv||!Array.isArray(sv.ships))return;ships.forEach(function(s,i){var q=sv.ships[i];if(!q)return;s.g.position.x=Number(q[0])||s.def.x;s.g.position.z=Number(q[1])||s.def.z;s.v.theta=Number(q[2])||0;s.g.rotation.y=s.v.theta;if(s.kind==='sub'){s.v.depth=Math.min(0,Number(q[3])||0);s.g.position.y=s.v.depth;}});}};
};

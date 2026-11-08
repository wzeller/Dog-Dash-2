/* The DDS Mule: a Blender-built landing ship you drive from its bridge. Beach the bow and the ramp swings down onto the
   sand so the buggy, rover, bike or a landed plane can drive aboard; whatever sits on the well deck sails with the ship
   and rolls off wherever you beach next. Planes and the helicopter can also land on the deck at sea. */
window.TRANSPORT={home:{x:-196,z:350,theta:Math.PI*.75},deck:{x1:-17.6,x2:27.4,z:5.5,y:3.4},ramp:{len:12,w:4.2,hinge:27.6,y:3.45},bridge:{x1:-27.6,x2:-18.4,z:6,y:7.6}};
window.createTransport=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,H=window.TRANSPORT,D=H.deck,R=H.ramp,B=H.bridge;
var model=window.createDogDashTransport&&window.createDogDashTransport(T,c.env),ship=model?model.group:new T.Group();ship.name='Landing ship';ship.rotation.order='YZX';ship.position.set(H.home.x,0,H.home.z);ship.rotation.y=H.home.theta;c.scene.add(ship);
if(!model){K.box('Hull',[58,6.6,13.2],[0,0,0],K.mat(0x6f7a80),ship);K.box('Deck',[50,.3,11.6],[2,3.25,0],K.mat(0x4e565b),ship);}
var rampAngle=.3,rampTarget=.3,aboard={},pilot=c.buildRanger({rifle:false});K.unlit(pilot.group);pilot.group.position.set(-21,B.y,0);pilot.group.visible=false;ship.add(pilot.group);
function fcol(x1,x2,y1,y2,z1,z2){c.colliders.push({frame:ship,x1:x1,x2:x2,y1:y1,y2:y2,z1:z1,z2:z2});}
function fplat(x1,x2,z1,z2,yAt){var p={frame:ship,x1:x1,x2:x2,z1:z1,z2:z2,yAt:typeof yAt==='function'?yAt:function(){return yAt;}};c.platforms.push(p);return p;}
// walkable: well deck, the ramp (its reach follows the ramp angle), the stair and landing on the starboard side, the bridge
fplat(D.x1,R.hinge+.4,-D.z,D.z,D.y);
var rampPlat=fplat(R.hinge-.6,R.hinge+R.len,-R.w,R.w,function(x){return R.y-Math.max(0,x-R.hinge)*Math.tan(rampAngle);});
fplat(-15,-6.5,3.9,6.1,function(x){return D.y+(B.y-D.y)*Math.max(0,Math.min(1,(-6.5-x)/8.5));});
fplat(-18.6,-14.6,3.8,6.2,B.y);fplat(B.x1,B.x2,-B.z,B.z,B.y);
// solid: bulwarks keep vehicles and people on the deck, the deckhouse, bridge walls, the stair's inner rail and the hull from outside
// bulwarks are a low collider band: walkers and wheels stay aboard, a plane's wings pass over
[-1,1].forEach(function(s){fcol(D.x1,D.x2,D.y-.5,D.y+.15,s>0?5.8:-6.6,s>0?6.6:-5.8);});
// the hull is one solid block below the deck (nobody ends up inside it); the bow block stops under the ramp so you can walk down it
fcol(-28.6,R.hinge,-3.5,2.4,-7.2,7.2);fcol(R.hinge,28.8,-3.5,1.4,-7.2,7.2);
fcol(-18.3,-17.7,D.y,B.y,-6.2,6.2);fcol(-28.2,-27.6,B.y,B.y+2.8,-6.4,6.4);fcol(B.x1,B.x2,B.y,B.y+2.8,6,6.4);fcol(-28,-21,B.y,B.y+2.8,-6.4,-6);fcol(-18.6,-18.2,B.y,B.y+2.8,-6.2,3.6);fcol(-18.6,-14.6,B.y,B.y+1.2,6.2,6.5);
fcol(-15,-6.5,D.y,B.y+1,3.6,3.9);
K.box('Helm',[1,.9,2.4],[-19.6,B.y+.45,0],K.mat(0x1d2a3a),ship).visible=!model;
window.createHarborSign(c,'DDS MULE · landing ship · beach the bow and the ramp drops · vehicles ride on the well deck',H.home.x-34,H.home.z-14,{width:6});
function local(x,z){var cs=Math.cos(ship.rotation.y),sn=Math.sin(ship.rotation.y),dx=x-ship.position.x,dz=z-ship.position.z;return {x:dx*cs-dz*sn,z:dx*sn+dz*cs};}
function world(lx,lz){var cs=Math.cos(ship.rotation.y),sn=Math.sin(ship.rotation.y);return {x:ship.position.x+lx*cs+lz*sn,z:ship.position.z-lx*sn+lz*cs};}
function rampTip(){var w=world(R.hinge+R.len*Math.cos(rampAngle),0);return {x:w.x,z:w.z,ground:c.terrainH(w.x,w.z)};}
function rampDown(){return rampAngle<1;}
// height of the deck or lowered ramp under a world point, for vehicles driving and planes landing
function deckH(x,z){var l=local(x,z);if(rampDown()&&l.x>=R.hinge-.6&&l.x<=R.hinge+R.len*Math.cos(rampAngle)&&Math.abs(l.z)<R.w)return Math.max(c.terrainH(x,z),R.y-Math.max(0,l.x-R.hinge)*Math.tan(rampAngle)+ship.position.y);
  if(l.x>D.x1&&l.x<R.hinge+.3&&Math.abs(l.z)<D.z)return D.y+ship.position.y;return null;}
// a landing ship may push its bow onto the sand: each hull sample has its own depth allowance
var SAMPLES=[[28,0,.7],[22,5,-.6],[22,-5,-.6],[8,6,-1.6],[8,-6,-1.6],[-10,6,-2.4],[-10,-6,-2.4],[-28,0,-2.6]];
function grounding(x,z,theta){var cs=Math.cos(theta),sn=Math.sin(theta),bad=0;SAMPLES.forEach(function(s){var h=c.terrainH(x+s[0]*cs+s[1]*sn,z-s[0]*sn+s[1]*cs);bad+=Math.max(0,h-s[2]);});return bad;}
function moveOK(x,z,theta){var next=grounding(x,z,theta);return next<=0||next<grounding(ship.position.x,ship.position.z,c.V.transport.theta)-.001;}
function drive(v,dt){var k=c.input(),a={x:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y:(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)},brake=k.ShiftLeft||k.ShiftRight;
  if(a.y>0)v.v=Math.min(21,v.v+3.2*dt);else if(a.y<0)v.v=Math.max(-6,v.v-2.8*dt);else v.v*=Math.exp(-.1*dt);if(brake)v.v*=Math.exp(-1.2*dt);
  v.rudder+=(a.x-v.rudder)*Math.min(1,dt*2.2);var turn=v.theta-v.rudder*.3*Math.max(-1,Math.min(1,v.v/5))*dt;
  if(moveOK(ship.position.x,ship.position.z,turn))v.theta=turn;
  var f=c.fwd(v.theta),nx=ship.position.x+f.x*v.v*dt,nz=ship.position.z+f.z*v.v*dt;
  if(Math.hypot(nx,nz)<3300&&moveOK(nx,nz,v.theta)){ship.position.x=nx;ship.position.z=nz;}
  else{v.v*=Math.exp(-4*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.shoalHint||0)){c.message(grounding(nx,nz,v.theta)>0?'Beached — the bow is on the sand. S backs her off.':'Land ahead.',2400);v.shoalHint=c.clock()+3;}}
  ship.position.y=Math.sin(c.clock()*.6)*.12;ship.rotation.set(0,v.theta,Math.sin(c.clock()*.8)*.008);return Math.abs(v.v);}
function moor(){ship.position.set(H.home.x,0,H.home.z);ship.rotation.set(0,H.home.theta,0);c.V.transport.theta=H.home.theta;c.V.transport.v=0;c.V.transport.rudder=0;}
c.V.transport={kind:'ship',obj:{group:ship,pilot:pilot.group,cockpitEye:new T.Vector3(-20.2,B.y+1.6,0),companionSeat:new T.Vector3(-24,B.y,3.5),camDist:90,camLift:14,drive:drive,moor:moor,exitSpot:function(){var w=world(-23,-2.5);return {x:w.x,y:B.y+ship.position.y,z:w.z};}},theta:H.home.theta,v:0,rudder:0,name:'DDS Mule',enterR:0,locked:false};
// ── Cargo: parked vehicles over the well deck are lashed to it and ride along. ──
function cargo(){return ['buggy','rover','motorcycle','atv','battlecar','plane','fighter','jet','helicopter'].map(function(k){return c.V[k];}).filter(function(v){return v&&v.obj&&v.obj.group;});}
function carry(dt){var deckY=D.y+ship.position.y;cargo().forEach(function(v){var g=v.obj.group,k=v.name;
    if(P.vehicle===v||(v.kind==='plane'&&!v.grounded)||(v.kind==='helicopter'&&!v.grounded)){delete aboard[k];return;}
    var rec=aboard[k];
    if(!rec){var l=local(g.position.x,g.position.z);if(l.x>D.x1+1&&l.x<D.x2-1&&Math.abs(l.z)<D.z-.6&&Math.abs(g.position.y-deckY)<4){aboard[k]={lx:l.x,lz:l.z,dth:v.theta-c.V.transport.theta,dy:Math.max(0,g.position.y-deckY)};}return;}
    // something else (the motor pool, a reset) moved it off the deck: it is no longer lashed down
    if(rec.wx!==undefined&&Math.hypot(g.position.x-rec.wx,g.position.z-rec.wz)>2.5){delete aboard[k];return;}
    var w=world(rec.lx,rec.lz);g.position.x=w.x;g.position.z=w.z;g.position.y=deckY+rec.dy;rec.wx=w.x;rec.wz=w.z;v.theta=c.V.transport.theta+rec.dth;g.rotation.y=v.theta;if(v.kind==='plane'){v.pitch=0;v.roll=0;}});}
function onShip(){var l=local(P.x,P.z);return P.mode==='foot'&&l.x>-29&&l.x<29&&Math.abs(l.z)<7&&P.y>2&&P.y<12;}
function onBridge(){var l=local(P.x,P.z);return P.mode==='foot'&&l.x>B.x1&&l.x<B.x2&&Math.abs(l.z)<B.z&&P.y>B.y-.5&&P.y<B.y+3;}
function atHelm(){var l=local(P.x,P.z);return onBridge()&&Math.hypot(l.x+21,l.z)<2.6;}
function update(dt){var now=c.clock(),v=c.V.transport;if(model)model.animate(dt,now);
  // the ramp drops whenever the ship is still with sand under its tip (or we're on the home beach); it stands up as a bow door under way
  var tip=rampTip(),moving=Math.abs(v.v)>1||P.vehicle===v&&(c.input().KeyW||c.input().ArrowUp);
  if(!moving&&tip.ground>-1.6){rampTarget=Math.max(-.05,Math.min(.48,Math.atan2(R.y+ship.position.y-tip.ground,R.len)));}
  else rampTarget=1.5;
  rampAngle+=(rampTarget-rampAngle)*Math.min(1,dt*1.6);if(model)model.setRamp(rampAngle);rampPlat.x2=rampDown()?R.hinge+R.len*Math.cos(rampAngle):R.hinge;
  if(P.vehicle!==v){v.v*=Math.exp(-dt);ship.position.y=Math.sin(now*.6)*.12;}
  carry(dt);}
function count(){return Object.keys(aboard).length;}
function action(){if(atHelm()&&P.vehicle!==c.V.transport)return {text:'E · Take the helm of the DDS Mule',run:function(){c.teleportTo(c.V.transport);c.message('You have the helm. W/S speed, A/D rudder, Shift to slow. Run the bow up a beach and stop: the ramp drops.',4200);}};return null;}
function hud(){var el=document.getElementById('interaction');
  if(P.vehicle===c.V.transport){document.getElementById('journey-title').textContent='DDS Mule';document.getElementById('bearing-label').textContent='Landing ship · '+Math.round(c.V.transport.v*3.6)+' km/h · '+count()+' aboard · '+(rampDown()?'ramp down':'bow door shut');document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent='E · Leave the helm';el.hidden=false;return true;}
  if(onShip()){var a=action();document.getElementById('journey-title').textContent='DDS Mule';document.getElementById('bearing-label').textContent='Landing ship · '+(rampDown()?'ramp down — drive vehicles aboard':'bow door shut')+' · '+count()+' aboard · helm up the stair aft';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:'';el.hidden=!el.textContent;return true;}
  return false;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},driveH:deckH,deckH:function(x,z){var l=local(x,z);return l.x>D.x1&&l.x<D.x2&&Math.abs(l.z)<D.z?D.y+ship.position.y:null;},onShip:onShip,atHelm:atHelm,ship:ship,aboard:function(){return aboard;},rampAngle:function(){return rampAngle;},rampTip:rampTip,moor:moor,
  save:function(){return {ship:[ship.position.x,ship.position.z,c.V.transport.theta],aboard:aboard};},
  restore:function(s){if(!s||!s.ship)return;ship.position.x=Number(s.ship[0])||H.home.x;ship.position.z=Number(s.ship[1])||H.home.z;c.V.transport.theta=Number(s.ship[2])||H.home.theta;ship.rotation.y=c.V.transport.theta;if(s.aboard)aboard=s.aboard;carry(0);}};
};

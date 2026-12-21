/* The Gunship: a very fast attack helicopter built from the Sky Scout's model in a matte olive scheme, with underslung
   bomb racks, parked beside the motor pool. Drops real bombs that demolish things, the same way the jet's bombs do. */
window.createBattleHelicopter=function(c){
'use strict';
var T=c.THREE,P=c.P;
function lin(h){return new T.Color(h).convertSRGBToLinear();}

var heli=window.createDogDashHelicopter(T,c.env);
heli.group.remove(heli.pilot);
var pilot=c.buildRanger({rifle:false});pilot.group.scale.setScalar(.5);pilot.group.position.set(.1,1.3,-.43);pilot.group.visible=false;
heli.group.add(pilot.group);heli.pilot=pilot.group;

// Matte gunship scheme instead of the Sky Scout's ivory-and-marigold civilian paint.
heli.group.traverse(function(o){
  if(!o.material||!o.material.name)return;
  if(o.material.name==='Warm ivory enamel'){o.material.color=lin(0x3f4a38);o.material.roughness=.85;}
  if(o.material.name==='Marigold enamel'){o.material.color=lin(0x24201c);o.material.roughness=.75;}
});

// Stub-wing bomb racks: plain box/cylinder/cone geometry, no 3D-model pipeline needed for these.
var rackMat=new T.MeshStandardMaterial({color:lin(0x24262b),roughness:.6,metalness:.3});
var bombMat=new T.MeshStandardMaterial({color:lin(0x1a1c1f),roughness:.5,metalness:.2});
var finMat=new T.MeshStandardMaterial({color:lin(0xcc3322),roughness:.6});
function buildBomb(parent){
  var g=new T.Group();
  var body=new T.Mesh(new T.CylinderGeometry(.09,.09,.6,10),bombMat);body.rotation.x=Math.PI/2;body.castShadow=true;g.add(body);
  var nose=new T.Mesh(new T.ConeGeometry(.09,.18,10),bombMat);nose.rotation.x=-Math.PI/2;nose.position.z=-.39;nose.castShadow=true;g.add(nose);
  var fin=new T.Mesh(new T.BoxGeometry(.22,.22,.05),finMat);fin.position.z=.33;fin.castShadow=true;g.add(fin);
  parent.add(g);return g;
}
[-1,1].forEach(function(side){
  var pylon=new T.Mesh(new T.BoxGeometry(.18,.16,1.1),rackMat);pylon.position.set(side*.95,.55,.2);pylon.castShadow=true;heli.group.add(pylon);
  for(var i=0;i<2;i++){var slung=buildBomb(heli.group);slung.position.set(side*.95,.2,-.25+i*.55);}
});

var SPAWN={x:-65,z:127};
heli.group.position.set(SPAWN.x,c.terrainH(SPAWN.x,SPAWN.z),SPAWN.z);
c.scene.add(heli.group);
heli.maxSpeed=95;heli.vertSpeed=30; // ~342 km/h forward -- between the fighter (~317) and the jet (~425), the fastest helicopter in the game by far
heli.resetTo=function(){return {x:SPAWN.x,y:c.terrainH(SPAWN.x,SPAWN.z)+.12,z:SPAWN.z};}; // R returns it to its own motor-pool pad, not the Sky Scout's rooftop
var v=c.V.gunship={kind:'helicopter',name:'Gunship',obj:heli,theta:0,v:0,vertical:0,grounded:true,enterR:5};

// Bomb-drop system: the same predict-impact-and-demolish pattern the display jet already uses (verdant-isle.js), reused here.
var POOL_SIZE=8,pool=[],BLAST_R=17; // a bigger, more forgiving blast radius than the jet's standard bomb, befitting a dedicated bomber
for(var i=0;i<POOL_SIZE;i++){var g=new T.Group();g.visible=false;c.scene.add(g);buildBomb(g);pool.push({mesh:g,live:false,vel:new T.Vector3(),life:0});}
// The sight ring is drawn at the true blast radius, so "anything inside the ring gets hit" is literally true, not a decorative guess.
var sight=new T.Mesh(new T.RingGeometry(BLAST_R-1.2,BLAST_R+1.2,28),new T.MeshBasicMaterial({color:0xff5533,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false,depthTest:false}));
sight.rotation.x=-Math.PI/2;sight.visible=false;sight.renderOrder=5;c.scene.add(sight);
// A tracer line from the aircraft straight to the predicted impact point, so the sight's ground position is never disconnected from where you're actually flying.
var tracer=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xff8a66,transparent:true,opacity:.6,depthTest:false}));
tracer.visible=false;tracer.renderOrder=4;c.scene.add(tracer);
var cooldown=0;
function airborne(){return P.vehicle===v&&!v.grounded;}
function currentVel(){return new T.Vector3(Math.sin(v.theta)*v.v,v.vertical||0,Math.cos(v.theta)*v.v);}
// Bombs leave the racks straight down, so the sight ring is always right under the helicopter.
function dropVel(){var cv=currentVel();return new T.Vector3(0,Math.min(0,cv.y),0);}   // straight down: the sight ring sits right under the helicopter
function predictImpact(){
  var p=heli.group.position.clone(),vel=dropVel();
  for(var i=0;i<400;i++){vel.y-=12*.05;p.addScaledVector(vel,.05);if(p.y<=c.terrainH(p.x,p.z))return {x:p.x,z:p.z};}
  return null;
}
function dropBomb(){
  if(!airborne()||cooldown>0)return false;
  var free=null;for(var i=0;i<pool.length;i++)if(!pool[i].live){free=pool[i];break;}
  if(!free)return false;
  cooldown=.55;free.live=true;free.life=8;free.mesh.visible=true;free.mesh.position.copy(heli.group.position);free.mesh.rotation.y=v.theta;free.vel.copy(dropVel());
  c.message('💣 Bomb away!',900);
  return true;
}
function update(dt){
  cooldown=Math.max(0,cooldown-dt);
  pool.forEach(function(b){
    if(!b.live)return;b.life-=dt;b.vel.y-=12*dt;b.mesh.position.addScaledVector(b.vel,dt);
    var ground=c.terrainH(b.mesh.position.x,b.mesh.position.z);
    if(b.mesh.position.y<=ground||b.life<=0){b.live=false;b.mesh.visible=false;c.bomb(b.mesh.position,BLAST_R);}
  });
  if(airborne()){
    var ip=predictImpact();
    if(ip){
      var gy=c.terrainH(ip.x,ip.z);
      sight.visible=true;sight.position.set(ip.x,gy+.15,ip.z);sight.rotation.z+=dt*1.4;
      tracer.visible=true;tracer.geometry.setFromPoints([heli.group.position,new T.Vector3(ip.x,gy+.2,ip.z)]);
    }else{sight.visible=false;tracer.visible=false;}
  }else{sight.visible=false;tracer.visible=false;}
}
return {update:update,dropBomb:dropBomb,spawn:SPAWN};
};

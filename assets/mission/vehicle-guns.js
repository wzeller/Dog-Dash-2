/* Vehicle guns — dictated through the bug box at the Outpost: "everything be able to fire around here with guns".
   Any drivable vehicle tagged with a `gun` (the Outpost's army trucks and Spire tanks, Stormkeep's museum tanks, jeeps, APC and
   rocket truck) fires where you look: tanks a cannon shell that blasts where it lands, trucks, jeeps and the APC a machine gun,
   the rocket truck slow rockets with a bigger blast. Click or F fires, like every other weapon. */
window.createVehicleGuns=function(c){
'use strict';
var T=c.THREE,P=c.P,shells=[],tracers=[],puffs=[],cool=0;
for(var i=0;i<10;i++){var m=new T.Mesh(new T.SphereGeometry(.3,6,6),new T.MeshBasicMaterial({color:0xffe08a}));m.visible=false;c.scene.add(m);shells.push({mesh:m,live:false,vel:new T.Vector3(),life:0,r:7});}
for(var i=0;i<24;i++){var t=new T.Mesh(new T.SphereGeometry(.12,5,5),new T.MeshBasicMaterial({color:0xfff2a0}));t.visible=false;c.scene.add(t);tracers.push({mesh:t,live:false,vel:new T.Vector3(),life:0});}
for(var i=0;i<6;i++){var pm=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffc87a,transparent:true,opacity:.9}));pm.visible=false;c.scene.add(pm);puffs.push({mesh:pm,t:0,live:false});}
function puff(p,r){var b=puffs.find(function(q){return !q.live;});if(!b)return;b.live=true;b.t=0;b.r=r;b.mesh.visible=true;b.mesh.position.copy(p);b.mesh.scale.setScalar(r*.4);}
function muzzle(v){var g=v.obj.group,m=new T.Vector3(v.gun==='shell'?4.2:3.4,v.gun==='shell'?2.1:1.6,0);g.localToWorld(m);return m;}
function shoot(){var v=P.vehicle;if(!v||!v.gun)return false;if(cool>0)return true;var aim=c.aim(),kind=v.gun,m=muzzle(v);cool=kind==='shell'?.9:kind==='rocket'?1.4:.11;
  if(kind==='tracer'){var t=tracers.find(function(q){return !q.live;});if(t){t.live=true;t.life=1.6;t.mesh.visible=true;t.mesh.position.copy(m);t.vel.set(aim.x*150,aim.y*150,aim.z*150);}if(c.sfxShot)c.sfxShot();}
  else{var s=shells.find(function(q){return !q.live;});if(s){s.live=true;s.life=6;s.r=kind==='rocket'?9:7;s.mesh.visible=true;s.mesh.position.copy(m);var sp=kind==='rocket'?70:110;s.vel.set(aim.x*sp,aim.y*sp+(kind==='rocket'?2:5),aim.z*sp);s.mesh.scale.setScalar(kind==='rocket'?1.6:1);}puff(m,2);if(c.sfxBoom)c.sfxBoom();}
  return true;}
function update(dt){cool-=dt;shells.forEach(function(s){if(!s.live)return;s.vel.y-=(s.r>7?8:20)*dt;s.mesh.position.addScaledVector(s.vel,dt);s.life-=dt;var p=s.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);if(p.y<=g+.3||s.life<=0||c.collide({x:p.x,z:p.z},.3,p.y-.3,p.y+.3)){s.live=false;s.mesh.visible=false;c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},s.r);puff(p.clone(),s.r*.7);if(c.terrainH(p.x,p.z)>=0)window.scorchGround&&window.scorchGround({x:p.x,y:g,z:p.z},3);}});
  tracers.forEach(function(t){if(!t.live)return;t.mesh.position.addScaledVector(t.vel,dt);t.life-=dt;var p=t.mesh.position,g=Math.max(c.terrainH(p.x,p.z),0);if(p.y<=g+.2||t.life<=0||c.collide({x:p.x,z:p.z},.2,p.y-.2,p.y+.2)){t.live=false;t.mesh.visible=false;if(t.life>0||p.y<=g+.2){c.bomb({x:p.x,y:Math.max(p.y,g),z:p.z},1.5,{quiet:true});if(c.hitEnemies)c.hitEnemies({x:p.x,y:p.y,z:p.z},1.5);}}});
  puffs.forEach(function(b){if(!b.live)return;b.t+=dt;b.mesh.scale.setScalar(Math.max(.1,b.r*(.4+b.t*2.4)));b.mesh.material.opacity=Math.max(0,.9-b.t*1.8);if(b.t>.5){b.live=false;b.mesh.visible=false;}});}
function hud(){var v=P.vehicle;if(!v||!v.gun)return false;var el=document.getElementById('interaction');if(!el)return false;el.textContent=(v.gun==='shell'?'💥 Click or F fires the cannon':v.gun==='rocket'?'🚀 Click or F launches a rocket':'🔫 Click or F fires the machine gun')+' · E gets out';el.style.display='block';return true;}
return {shoot:shoot,update:update,hud:hud,live:function(){return shells.filter(function(q){return q.live;}).length+tracers.filter(function(q){return q.live;}).length;}};
};

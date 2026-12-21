/* Sky World: a realm above the clouds with hot-water ghosts, cold-water zombies and a waiting motorcycle. */
window.SKY_WORLD={x:1300,z:-600,y:330,w:320,d:260};
window.createSkyWorld=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,S=window.SKY_WORLD,C=window.COLOSSUS_ISLE,inSky=false,entered=false,beaten=false,ghosts=[],zombies=[],lastWrong=0,bikeInSky=false;
var cloudStone=K.mat(0xc9d3e6,{roughness:.6}),seam=K.mat(0x8f9cbb,{roughness:.9}),cloud=new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.94}),marble=K.mat(0xe9e4d6,{roughness:.45}),gold=K.mat(0xf1c15e,{metalness:.6,roughness:.3}),teal=K.mat(0x398b90,{metalness:.3,roughness:.4}),dark=K.mat(0x1d2a3a);
var arrival={x:S.x-140,z:S.z},altar={x:S.x+130,z:S.z},exitRing={x:S.x+140,z:S.z+30};
function box(name,x,y,z,w,h,d,m,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function ring(name,x,y,z,r,color){var o=new T.Mesh(new T.TorusGeometry(r,.18,8,40),new T.MeshBasicMaterial({color:color}));o.name=name;o.position.set(x,y,z);c.scene.add(o);return o;}
function move(x,y,z){c.travel(x,z);P.y=y;c.player.group.position.set(x,y,z);}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&Math.abs(P.y-S.y)<6;}
function onDeck(x,z){return Math.abs(x-S.x)<S.w/2-1&&Math.abs(z-S.z)<S.d/2-1;}
var ridges=[{x:S.x-20,z:S.z+95,sx:6,sz:14},{x:S.x+90,z:S.z+40,sx:14,sz:6},{x:S.x+30,z:S.z-95,sx:6,sz:14}];
function bump(x,z){var b=0;ridges.forEach(function(r){var dx=(x-r.x)/r.sx,dz=(z-r.z)/r.sz;b+=2.4*Math.exp(-(dx*dx+dz*dz));});return b;}
function floorAt(x,z){return S.y+bump(x,z);}
// Cloud-stone deck, an under-cloud sea, and drifting puffs around the rim.
box('Sky World deck',S.x,S.y-3,S.z,S.w,6,S.d,cloudStone);c.platforms.push({x1:S.x-S.w/2,x2:S.x+S.w/2,z1:S.z-S.d/2,z2:S.z+S.d/2,yAt:floorAt});
var seams=[];for(var gx=-S.w/2+20;gx<S.w/2;gx+=20)seams.push({x:S.x+gx,y:S.y+.02,z:S.z,sx:.35,sy:.04,sz:S.d});for(var gz=-S.d/2+20;gz<S.d/2;gz+=20)seams.push({x:S.x,y:S.y+.02,z:S.z+gz,sx:S.w,sy:.04,sz:.35});K.instanced('Deck seams',new T.BoxGeometry(1,1,1),seam,seams);
[[-230,-90,-6],[-200,120,10],[230,-140,4],[250,100,-8],[40,-200,14],[-60,210,-4]].forEach(function(q,i){var isle=new T.Mesh(new T.DodecahedronGeometry(9+(i%3)*3),K.mat(0x7d6bb0));isle.position.set(S.x+q[0],S.y+q[2],S.z+q[1]);c.scene.add(isle);box('Islet lantern',S.x+q[0],S.y+q[2]+12,S.z+q[1],.5,3,.5,gold);box('Islet lamp',S.x+q[0],S.y+q[2]+14,S.z+q[1],1,1,1,K.mat(0xffe6b0,{emissive:0xffd08a,emissiveIntensity:1.4}));});
var sea=new T.Mesh(new T.CircleGeometry(520,48),cloud);sea.rotation.x=-Math.PI/2;sea.position.set(S.x,S.y-26,S.z);c.scene.add(sea);
var puffGeo=new T.SphereGeometry(1,10,7),puffs=[];for(var i=0;i<44;i++){var a=i/44*Math.PI*2,rx=S.w/2+8+(i%3)*6,rz=S.d/2+8+(i%2)*6;puffs.push({x:S.x+Math.cos(a)*rx,y:S.y-2+(i%4),z:S.z+Math.sin(a)*rz,sx:9+(i%3)*2,sy:4,sz:9+((i+1)%3)*2});}
for(var i=0;i<18;i++){var a=i/18*Math.PI*2+.3,r=290+(i%4)*60;puffs.push({x:S.x+Math.cos(a)*r,y:S.y-40+(i%5)*9,z:S.z+Math.sin(a)*r,sx:30+(i%3)*8,sy:10,sz:24+(i%4)*7});}K.instanced('Cloud puffs',puffGeo,cloud,puffs);
ridges.forEach(function(r,i){var m=new T.Mesh(puffGeo,i%2?teal:marble);m.position.set(r.x,S.y,r.z);m.scale.set(r.sx*1.7,2.4,r.sz*1.7);m.castShadow=true;c.scene.add(m);});
var arrivalRing=ring('Sky arrival portal',arrival.x,S.y+3,arrival.z,2.6,0x8cddff);
box('Twin-tank blaster rack',arrival.x+6,S.y+.6,arrival.z+5,2.4,1.2,1.2,dark);box('Hot tank',arrival.x+5.5,S.y+1.45,arrival.z+5,.8,.5,.5,K.mat(0xff9a5a));box('Cold tank',arrival.x+6.5,S.y+1.45,arrival.z+5,.8,.5,.5,K.mat(0x74ecff));
window.createHarborSign(c,'Q switches hot / cold water',arrival.x+6,arrival.z+9,{height:S.y+1.8,width:5,post:false});
// The gate: pillars, an arch and its ghost guardians.
[-1,1].forEach(function(s){box('Gate pillar',S.x-70,S.y+6,S.z+s*12,3,12,3,marble,true);});box('Gate arch',S.x-70,S.y+12.8,S.z,3.4,2,27,marble);
for(var i=0;i<6;i++){var gz=S.z+(i-2.5)*9,gx=S.x-70+(i%2?-7:7);ghosts.push(K.ghost('Gate ghost '+(i+1),gx,S.y+2,gz,0xd6dcff,1.3));ghosts[i].baseScale=1.3;}
[[-30,-40],[-10,30],[20,-70],[35,55],[60,-20],[80,80],[100,-60],[110,20]].forEach(function(q,i){zombies.push(K.zombie('Sky zombie '+(i+1),S.x+q[0],S.y,S.z+q[1],0xbfd0e8,0x3e4a6b));});
for(var i=0;i<10;i++){var a=i/10*Math.PI*2;box('Sky lantern',S.x+Math.cos(a)*120,S.y+1.5,S.z+Math.sin(a)*100,.4,3,.4,gold);}
var pedestal=new T.Mesh(new T.CylinderGeometry(2.2,2.6,1.4,16),marble);pedestal.position.set(altar.x,S.y+.7,altar.z);c.scene.add(pedestal);
var crown=new T.Mesh(new T.TorusGeometry(1.1,.22,10,28),new T.MeshStandardMaterial({color:0xf1c15e,emissive:0xffb347,emissiveIntensity:.6,metalness:.6,roughness:.3}));crown.rotation.x=Math.PI/2;crown.position.set(altar.x,S.y+2.2,altar.z);c.scene.add(crown);

window.createHarborSign(c,'The Sky Crown',altar.x,altar.z+5,{height:S.y+1.8,width:4,post:false});
var exit=ring('Sky return portal',exitRing.x,S.y+3,exitRing.z,2.6,0xc191ff);window.createHarborSign(c,'Return to the Sky Temple',exitRing.x,exitRing.z+5,{height:S.y+1.8,width:5,post:false});
box('Bike stand',S.x-40,S.y+.15,S.z+70,4,.3,3,teal);window.createHarborSign(c,'Your motorcycle is waiting',S.x-40,S.z+74,{height:S.y+1.8,width:5,post:false});
var blaster=K.blaster({name:'Twin-tank blaster',temps:['hot','cold'],targets:function(){return ghosts.concat(zombies);},available:function(){return inSky&&P.mode==='foot'&&!c.isDown()&&!c.gunFree();},
  effective:function(z,temp){return (z.kind==='ghost')===(temp==='hot');},
  onWrong:function(z,temp){if(c.clock()-lastWrong<2)return;lastWrong=c.clock();c.message(z.kind==='ghost'?'The ghost laughs — cold water tickles it. Press Q for hot water.':'Steam! Zombies only melt to cold water. Press Q to switch.',3200);},
  onDefeat:function(z){var left=ghosts.filter(function(g){return g.hp>0;}).length;if(z.kind==='ghost'&&!left)c.message('The gate is clear! Cold water for the zombies inside — and your motorcycle is waiting.',5000);}});
function placeBike(){var v=c.V.motorcycle;if(!v||P.vehicle===v)return;v.obj.group.position.set(S.x-40,S.y+.03,S.z+70);v.theta=Math.PI/2;settle(v,{x:S.x-40,z:S.z+70});v.obj.group.rotation.set(0,v.theta,0);bikeInSky=true;}
function settle(v,safe){v.v=0;v.airborne=false;v.vy=0;v.springOffset=0;v.springV=0;v.groundVelocity=0;v.landings=v.landings||0;v.safe=safe;}
function returnBike(){var v=c.V.motorcycle;if(!v||!bikeInSky||P.vehicle===v)return;var x=C.depot.x-4,z=C.depot.z+14;v.obj.group.position.set(x,c.terrainH(x,z)+.03,z);v.theta=Math.PI/2;settle(v,{x:x,z:z});v.obj.group.rotation.set(0,v.theta,0);bikeInSky=false;}
function enter(){inSky=true;entered=true;move(arrival.x,S.y,arrival.z);placeBike();c.message('The Sky World! Ghosts guard the gate ahead — hot water only. Q switches tanks; F fires.',7000);}
function leave(){inSky=false;returnBike();move(C.temple.x-6,C.mesa.y,C.temple.z+6);c.message(beaten?'Back at the Sky Temple. Level 1 is waiting in Lantern City — open the harbor map.':'Back at the Sky Temple. The portal stays open whenever you want to return.',6000);}
function cleared(){return ghosts.every(function(g){return !g.hp;})&&zombies.every(function(z){return !z.hp;});}
function nearSky(){return Math.abs(P.x-S.x)<S.w/2+40&&Math.abs(P.z-S.z)<S.d/2+40&&P.y>S.y-30;}
function action(){if(!inSky||P.mode!=='foot')return null;
  if(near(altar.x,altar.z,4))return {text:beaten?'E · Admire the Sky Crown':'E · Claim the Sky Crown',run:function(){if(beaten){c.message('The Sky Crown gleams. Levels continue on Colossus Isle.',3000);return;}if(!cleared()){c.message('Ghosts and zombies still roam. Clear them all before the crown is yours.',3500);return;}beaten=true;c.heal(5);c.chime();c.message('Sky World conquered! Levels begin: Level 1 awaits in Lantern City on Colossus Isle. Take the return portal.',8000);}};
  if(near(exitRing.x,exitRing.z,4)||near(arrival.x,arrival.z,3.5))return {text:'E · Return to the Sky Temple',run:leave};
  return null;}
function update(dt){document.getElementById('t-swap').hidden=!inSky;arrivalRing.rotation.y+=dt;exit.rotation.y-=dt;crown.rotation.z+=dt*.8;crown.material.emissiveIntensity=beaten?1.4:.5+Math.sin(c.clock()*3)*.3;blaster.update(dt);
  if(!inSky&&nearSky()&&P.mode==='foot'){inSky=true;entered=true;}
  if(!inSky&&bikeInSky)returnBike();
  if(!inSky)return;
  if(P.mode==='foot'&&P.y<S.y-6){move(arrival.x,S.y,arrival.z);c.message('The clouds catch you and carry you back to the arrival portal.',3000);}
  if(!nearSky()){inSky=false;return;}
  ghosts.forEach(function(g){K.chase(g,dt,{range:18,leash:45,speed:2.2,walkable:onDeck,floor:floorAt,ranged:true});});
  zombies.forEach(function(z){K.chase(z,dt,{range:15,leash:40,speed:1.9,walkable:onDeck,floor:floorAt});});
}
function hud(){if(!inSky)return false;var a=action(),gl=ghosts.filter(function(g){return g.hp>0;}).length,zl=zombies.filter(function(z){return z.hp>0;}).length;
  document.getElementById('journey-title').textContent='The Sky World';document.getElementById('bearing-label').textContent=beaten?'Conquered · Return portal to the east':gl?'Hot water beats the gate ghosts · Q switches tanks':zl?'Cold water melts the zombies · Your bike waits by the stand':'Claim the Sky Crown at the eastern altar';
  document.getElementById('friend-mood').textContent=(6-gl)+'/6 ghosts · '+(8-zl)+'/8 zombies · '+blaster.temp()+' water ready';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;
  var el=document.getElementById('interaction');el.textContent=a?a.text:P.mode!=='foot'?(P.mode==='motorcycle'?'Space jumps the cloud ridges · E gets off':'E · Get out to explore'):c.freePrompt()||'F · Fire '+blaster.temp()+' water · Q switches';el.hidden=false;return true;}
function save(){return {inSky:inSky,entered:entered,beaten:beaten,ghosts:ghosts.map(function(g){return g.hp;}),zombies:zombies.map(function(z){return z.hp;}),temp:blaster.temp(),bike:bikeInSky};}
var pending=null;function restore(s){if(!s)return;entered=s.entered===true;beaten=s.beaten===true;K.restoreHp(ghosts,s.ghosts,2);K.restoreHp(zombies,s.zombies,2);blaster.setTemp(s.temp);pending=s.inSky===true?{bike:s.bike===true}:null;}
function resume(){if(!pending)return;var p=pending;pending=null;inSky=true;move(arrival.x,S.y,arrival.z);if(p.bike)placeBike();}
return {bomb:function(p,r){K.bombList(ghosts.concat(zombies),p,r);},enter:enter,leave:leave,update:update,hud:hud,shoot:blaster.shoot,swap:function(){if(!inSky)return false;blaster.swap();c.message(blaster.temp()==='hot'?'Hot water ready — for ghosts.':'Cold water ready — for zombies.',1800);return true;},interact:function(){var a=action();if(!a)return false;a.run();return true;},save:save,restore:restore,resume:resume,inside:function(){return inSky;},beaten:function(){return beaten;},driveH:function(x,z){return inSky&&onDeck(x,z)?floorAt(x,z):null;},checkpoint:function(){return {x:arrival.x,y:S.y,z:arrival.z};},ghosts:ghosts,zombies:zombies,arrival:arrival,altar:altar,cleared:cleared};
};

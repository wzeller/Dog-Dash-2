/* Playable house built from the Blender model and its collision/layout export. */
window.createDogDashHome=function(c){
'use strict';
var T=c.THREE,O=c.origin,P=c.P,D=c.pebble,L=window.DOGDASH_HOUSE.layout;
var model=window.createDogDashAsset(T,window.DOGDASH_HOUSE,c.env);
model.group.position.set(O.x,O.y,O.z);c.scene.add(model.group);
model.group.traverse(function(o){if(o.isMesh)o.material.side=T.DoubleSide;});
L.solids.forEach(function(b){c.colliders.push({x1:b.x1+O.x,x2:b.x2+O.x,y1:b.y1+O.y,y2:b.y2+O.y,z1:b.z1+O.z,z2:b.z2+O.z});});
function platform(x1,x2,z1,z2,fn){c.platforms.push({x1:x1+O.x,x2:x2+O.x,z1:z1+O.z,z2:z2+O.z,yAt:function(x,z){return O.y+fn(x-O.x,z-O.z);}});}
platform(-12,21,-10,10,function(){return .12;});
platform(-5.5,5.5,-13.2,-10,function(){return .06;});
L.upper.forEach(function(b){platform(b.x1,b.x2,b.z1,b.z2,function(){return 4.2;});});
platform(-10,-7,-7,3,function(x,z){return Math.max(.12,(z+7)*.42);});
// The roof is solid: a platform that follows the real roof surface (a downward raycast onto the roof meshes), so you can land or stand on it,
// plus a collider under the ridge so nothing passes through from inside or below.
(function(){var roofMeshes=[];model.group.updateMatrixWorld(true);model.group.traverse(function(o){if(o.isMesh&&/roof|chimney|dormer|eave/i.test(o.name||'')||(o.parent&&/roof/i.test(o.parent.name||'')&&o.isMesh))roofMeshes.push(o);});
  if(!roofMeshes.length)model.group.traverse(function(o){if(o.isMesh){var b=new T.Box3().setFromObject(o);if(b.min.y>O.y+7.9&&b.max.y-b.min.y<6)roofMeshes.push(o);}});
  if(!roofMeshes.length)return;var box=new T.Box3();roofMeshes.forEach(function(m){box.union(new T.Box3().setFromObject(m));});
  var ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),from=new T.Vector3(),cache={};
  c.platforms.push({x1:box.min.x,x2:box.max.x,z1:box.min.z,z2:box.max.z,yAt:function(x,z){var k=Math.round(x*2)+'/'+Math.round(z*2);if(cache[k]!==undefined)return cache[k];from.set(x,box.max.y+2,z);ray.set(from,down);ray.far=box.max.y-box.min.y+4;var hits=ray.intersectObjects(roofMeshes,false);var y=hits.length?hits[0].point.y:-1e9;cache[k]=y;return y;}});
  c.colliders.push({x1:box.min.x+.3,x2:box.max.x-.3,y1:box.min.y-.2,y2:box.min.y+.6,z1:box.min.z+.3,z2:box.max.z-.3});
  window.DOGDASH_HOUSE_ROOF={box:box,meshes:roofMeshes.length};})();
[[0,3.3,0],[0,7.4,4],[17,3,-3]].forEach(function(p){var light=new T.PointLight(0xffeed3,.65,22,2);light.position.set(O.x+p[0],O.y+p[1],O.z+p[2]);c.scene.add(light);});
var active=false,action='',timer=0,dogMode='follow',dogTimer=0,counts={snacks:0,treats:0,meals:0,fetch:0,tug:0,slides:0},parked=false,oldFP=false;
var ball=new T.Mesh(new T.SphereGeometry(.19,12,8),new T.MeshStandardMaterial({color:0xee8352}));c.scene.add(ball);ball.visible=false;
var rope=new T.Mesh(new T.CylinderGeometry(.065,.065,1.4,8),new T.MeshStandardMaterial({color:0x57b5ac}));c.scene.add(rope);rope.visible=false;
var savedDog=null,route=[],routeTimer=0,lastGoal=null;
function world(x,y,z){return new T.Vector3(O.x+x,O.y+y,O.z+z);}
function local(){return {x:P.x-O.x,y:P.y-O.y,z:P.z-O.z};}
function inside(x,z){return x>O.x-12&&x<O.x+21&&z>O.z-10&&z<O.z+10;}
function pose(x,y,z){P.x=O.x+x;P.y=O.y+y;P.z=O.z+z;c.player.group.position.set(P.x,P.y,P.z);}
function resetPose(){c.player.group.rotation.x=0;c.player.group.rotation.z=0;c.player.limbs.legs.forEach(function(l){l.rotation.z=0;});c.player.limbs.arms.forEach(function(l){l.rotation.z=0;});}
function visit(){c.exitCast();if(P.vehicle)c.exitVehicle();if(!active){savedDog=D.group.position.clone();oldFP=c.view.fp;}active=true;action='';dogMode='follow';route=[];lastGoal=null;resetPose();pose(0,0,-23);D.group.position.copy(world(2,.12,-20));D.group.scale.setScalar(1);c.cam.userYaw=-Math.PI/2;c.cam.yaw=-Math.PI/2;c.cam.pitch=-.15;c.setView(true,true);var v=c.V.buggy;v.obj.group.position.copy(world(16.5,0,-17));v.theta=-Math.PI/2;v.v=0;v.springY=O.y;v.springV=0;v.obj.group.rotation.y=v.theta;c.message('Welcome home! E uses food, toys and beds. Stairs are on your right as you enter; the garage is on the left.',6500);}
document.getElementById('visit-home').addEventListener('click',visit);
function leave(){if(!active)return;active=false;action='';resetPose();D.group.scale.setScalar(1);D.head.rotation.z=0;ball.visible=rope.visible=false;if(savedDog)D.group.position.copy(savedDog);c.setView(oldFP,true);}
function nearest(){var p=local(),best=null,dist=2.25;L.stations.forEach(function(s){var d=Math.hypot(p.x-s.x,p.z-s.z);if(Math.abs(p.y-s.y)<.9&&d<dist){best=s;dist=d;}});return best;}
function command(mode){dogMode=mode;dogTimer=0;route=[];lastGoal=null;D.group.scale.setScalar(1);}
function interact(){if(!active)return false;if(action==='bed'){action='';resetPose();pose(-2,4.2,5.4);c.setView(true,true);return true;}if(action)return true;var s=nearest();if(!s){if(dogMode==='sleep')return false;return c.petPebble();}
if(s.id==='bed'){resetPose();action='bed';pose(-4.5,5.25,4.7);c.player.group.rotation.set(Math.PI/2,0,0);c.setView(false,true);command('bed');c.healPlayer(5);c.message('A cozy rest restores all your hearts. E to get up.',4000);}
if(s.id==='slide'){action='slide';timer=0;c.setView(false,true);counts.slides++;c.chime();}
if(s.id==='food'){action='eat';timer=1.6;counts.snacks++;c.healPlayer(1);c.message('Fresh fruit restores one heart. Delicious!',2200);}
if(s.id==='treats'){command('treat');c.message('Pebble, here is a dog treat!',2500);}
if(s.id==='dogfood'){command('food');c.message('Dinner time, Pebble!',2500);}
if(s.id==='dogbed'){command(dogMode==='sleep'?'follow':'bed');c.message(dogMode==='bed'?'Pebble is heading to bed.':'Good morning, Pebble!',2500);}
if(s.id==='ball'){command('fetch');ball.position.copy(world(3,.25,4));ball.visible=true;c.message('Fetch! Pebble will bring the ball back.',3000);}
if(s.id==='tug'){command('tug');c.message('Pebble is coming to play tug!',2500);}
return true;}
// Navigation uses the same wall/furniture boxes as player collision, with a stair connection between floors.
var nodes=[],lookup={},step=.7;
function floor(x,z,level){if(level){for(var k=0;k<L.upper.length;k++){var b=L.upper[k];if(x>=b.x1&&x<=b.x2&&z>=b.z1&&z<=b.z2)return 4.2;}return null;}if(x>=-10&&x<=-7&&z>=-7&&z<=3)return Math.max(.12,(z+7)*.42);return .12;}
function clear(x,y,z){return !L.solids.some(function(b){return y+1.35>b.y1&&y+.18<b.y2&&x>b.x1-.28&&x<b.x2+.28&&z>b.z1-.28&&z<b.z2+.28;});}
for(var lev=0;lev<2;lev++)for(var ix=0;ix<55;ix++)for(var iz=0;iz<44;iz++){var x=-15+ix*step,z=-17+iz*step,y=floor(x,z,lev);if(y===null||!clear(x,y,z))continue;var n={x:x,y:y,z:z,ix:ix,iz:iz,level:lev,id:nodes.length,edges:[]};nodes.push(n);lookup[lev+','+ix+','+iz]=n;}
nodes.forEach(function(n){for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;for(var l=0;l<2;l++){var b=lookup[l+','+(n.ix+dx)+','+(n.iz+dz)];if(!b||Math.abs(b.y-n.y)>.42)continue;if(clear((n.x+b.x)/2,(n.y+b.y)/2,(n.z+b.z)/2))n.edges.push(b.id);}}});
function closest(p){var best=null,d=Infinity;nodes.forEach(function(n){var ds=(n.x-p.x)*(n.x-p.x)+(n.z-p.z)*(n.z-p.z)+9*(n.y-p.y)*(n.y-p.y);if(ds<d){d=ds;best=n;}});return best;}
function path(goal){var p=D.group.position,a=closest({x:p.x-O.x,y:p.y-O.y,z:p.z-O.z}),b=closest(goal);if(!a||!b)return [];var queue=[a.id],prev={};prev[a.id]=-1;for(var q=0;q<queue.length;q++){var id=queue[q];if(id===b.id)break;nodes[id].edges.forEach(function(v){if(prev[v]===undefined){prev[v]=id;queue.push(v);}});}if(prev[b.id]===undefined)return [];var out=[],id=b.id;while(id!==a.id){out.push(nodes[id]);id=prev[id];}return out.reverse();}
function walk(goal,dt){routeTimer-=dt;var p=D.group.position;if(!lastGoal||Math.hypot(goal.x-lastGoal.x,goal.z-lastGoal.z)>1.2||Math.abs(goal.y-lastGoal.y)>1||(!route.length&&routeTimer<=0)){route=path(goal);lastGoal={x:goal.x,y:goal.y,z:goal.z};routeTimer=.8;}var n=route[0];if(n){var target=world(n.x,n.y,n.z),delta=target.clone().sub(p),d=delta.length(),s=Math.min(d,3.8*dt);if(d>.001){p.addScaledVector(delta,s/d);D.theta=Math.atan2(-delta.z,delta.x);D.group.rotation.y=D.theta;}if(d<.17)route.shift();D.legs.forEach(function(l,i){l.rotation.z=Math.sin(c.clock()*12+i%2*Math.PI)*.55;});}else D.legs.forEach(function(l){l.rotation.z=0;});return Math.hypot(p.x-O.x-goal.x,p.z-O.z-goal.z)<1.05&&Math.abs(p.y-O.y-goal.y)<.55;}
function updateDog(dt){if(active&&Math.hypot(P.x-O.x,P.z-O.z)>38){leave();return false;}if(!active){if(inside(P.x,P.z)){active=true;oldFP=c.view.fp;savedDog=D.group.position.clone();D.group.position.copy(world(0,.12,-12));}else return false;}var p=local();D.group.visible=true;D.tail.rotation.x=Math.sin(c.clock()*9)*.35;D.head.rotation.z=0;
var b=c.V.buggy,g=b.obj.group.position,newParked=g.x>O.x+14&&g.x<O.x+19&&g.z>O.z-7&&g.z<O.z+.4&&Math.abs(b.v||0)<.5;if(newParked&&!parked)c.message('Buggy safely parked in your garage!',3000);parked=newParked;
if(P.vehicle&&dogMode!=='sleep'){command('follow');D.group.scale.setScalar(.45);D.group.position.copy(c.buggy.group.localToWorld(new T.Vector3(-.48,1.12,.4)));D.group.rotation.y=b.theta;return true;}D.group.scale.set(1,dogMode==='sleep'?.6:1,1);
if(dogMode==='sleep'){D.group.position.copy(world(1,4.35,6.8));D.head.rotation.z=-.25;return true;}
var goal={x:p.x,y:p.y,z:p.z};if(dogMode==='bed')goal={x:1,y:4.2,z:6.8};if(dogMode==='food')goal={x:4.4,y:.12,z:-2};if(dogMode==='fetch')goal={x:3,y:.12,z:4};
var keepSpace=dogMode==='follow'&&Math.abs(D.group.position.y-P.y)<.6&&Math.hypot(D.group.position.x-P.x,D.group.position.z-P.z)<3.8;
var arrived=false;if(keepSpace){route=[];D.legs.forEach(function(l){l.rotation.z=0;});}else arrived=walk(goal,dt);
if(arrived){if(dogMode==='bed'){dogMode='sleep';c.message('Pebble curls up in the dog bed.',2500);}else if(dogMode==='fetch'){command('return');}else if(dogMode==='return'){counts.fetch++;ball.visible=false;command('follow');c.chime();c.message('Good fetch! E at the toy basket to play again.',3000);}else if(dogMode==='food'||dogMode==='treat'){dogTimer+=dt;D.head.rotation.z=-.45;if(dogTimer>2){counts[dogMode==='food'?'meals':'treats']++;command('follow');c.chime();}}else if(dogMode==='tug'){dogTimer+=dt;rope.visible=true;rope.position.copy(D.group.position).lerp(new T.Vector3(P.x,P.y+.8,P.z),.5);rope.position.y=P.y+.9;rope.rotation.set(0,0,Math.PI/2+Math.sin(c.clock()*12)*.15);D.head.rotation.z=Math.sin(c.clock()*12)*.12;if(dogTimer>3){counts.tug++;rope.visible=false;command('follow');c.message('A happy game of tug!',2200);}}}
if(dogMode==='return')ball.position.copy(D.group.localToWorld(new T.Vector3(1.25,1.1,0)));return true;}
function updatePlayer(dt){if(!active||!action)return false;P.moving=0;if(action==='eat'){timer-=dt;c.player.limbs.arms[0].rotation.z=-1.6;if(timer<=0){action='';resetPose();}return true;}if(action==='slide'){timer+=dt;var t=Math.min(1,timer/2.4),f=t*(L.slide.length-1),a=L.slide[Math.floor(f)],b=L.slide[Math.min(L.slide.length-1,Math.floor(f)+1)],m=f-Math.floor(f);pose(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m+.18,a[2]+(b[2]-a[2])*m);c.player.group.rotation.set(0,Math.PI/2,0);c.player.limbs.legs.forEach(function(l){l.rotation.z=-1.1;});if(t===1){action='';resetPose();pose(8.5,.12,-6.8);c.setView(true,true);c.message('Wheee! Back downstairs.',2400);}return true;}return true;}
function updateCamera(camera){if(!active||!action||action==='eat')return false;var target=new T.Vector3(P.x,P.y+.7,P.z);camera.position.copy(target).add(action==='bed'?new T.Vector3(2,1.8,-1):new T.Vector3(-2,1.5,1.5));camera.lookAt(target);return true;}
var ray=new T.Raycaster();function clipCamera(target,want){if(!active)return;var delta=want.clone().sub(target),len=delta.length();ray.set(target,delta.normalize());ray.far=len;var hits=ray.intersectObject(model.group,true);if(hits.length)want.copy(target).addScaledVector(delta,Math.max(.2,hits[0].distance-.2));}
function updateHUD(){if(!active)return false;var s=nearest(),prompt=action==='bed'?'E · Get out of bed':action==='slide'?'Wheee!':action==='eat'?'Enjoying a snack':P.vehicle?'E · Get out':s?'E · '+s.label:dogMode!=='sleep'&&c.canPetPebble()?'E · Pet Pebble':'Explore the house · Stairs on the right · Toys downstairs';document.getElementById('journey-title').textContent='Home, sweet home';document.getElementById('journey-copy').textContent='E uses beds, food and toys. Take the right staircase upstairs, then try the slide!';document.getElementById('start-trip').hidden=false;document.getElementById('bearing-label').textContent='Snacks '+counts.snacks+' · Treats '+counts.treats+' · Fetch '+counts.fetch+' · Tug '+counts.tug;document.getElementById('friend-mood').textContent=(parked?'Buggy parked · ':'')+'Pebble · '+dogMode;var el=document.getElementById('interaction');el.textContent=prompt;el.hidden=false;var trust=document.getElementById('trust');if(trust)trust.hidden=true;return true;}
return {inside:inside,visit:visit,leave:leave,interact:interact,updatePlayer:updatePlayer,updateDog:updateDog,updateHUD:updateHUD,updateCamera:updateCamera,clipCamera:clipCamera,state:function(){return {active:active,playerAction:action,dogActivity:dogMode,dogY:D.group.position.y,parked:parked,activities:counts,prompt:nearest()&&nearest().id,routeLength:route.length};}};
};

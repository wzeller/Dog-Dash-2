/* Optional exploration, village work, Skywatch and the golden-door story. */
window.createIslandAdventures=function(c){
'use strict';var T=c.THREE,P=c.P,found={},jobs={},friends={},cloak=false,escaped=false,entered=false,realm=false,seal=0,lift=null,shots=[],fired=0,hits=0;
function mat(color,metal){return new T.MeshStandardMaterial({color:color,roughness:metal?.3:.8,metalness:metal?.55:0});}
var wood=mat(0x79543b),gold=mat(0xf1c15e,true),stone=mat(0x555c73),ivory=mat(0xede6cf),teal=mat(0x398b90,true),dark=mat(0x172b3d),violet=mat(0x704fb0),glass=new T.MeshStandardMaterial({color:0x86ccdf,metalness:.5,roughness:.18});
function box(name,x,y,z,w,h,d,m,parent){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(parent||c.scene).add(o);return o;}
function solid(x,y,z,w,h,d){c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});}
function platform(x,z,w,d,y){c.platforms.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,yAt:typeof y==='function'?y:function(){return y;}});}
function near(x,z,r,y){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&(y===undefined||Math.abs(P.y-y)<4);}
function move(x,y,z){c.travel(x,z);P.y=y;c.player.group.position.set(x,y,z);}
function ring(name,x,y,z,r,color){var o=new T.Mesh(new T.TorusGeometry(r,.16,8,40),new T.MeshBasicMaterial({color:color}));o.name=name;o.position.set(x,y,z);c.scene.add(o);return o;}
// The lookout is a real rooftop surface. The external glass lift stays accessible.
var base=c.terrainH(145,35),roof=base+150,liftBase=c.terrainH(120,60);
box('Skywatch glass skyscraper',145,base+74,35,44,148,44,glass);solid(145,base+74,35,44,148,44);
for(var y=base+6;y<roof;y+=7)box('Tower ivory floor band',145,y,35,44.3,.25,44.3,ivory);
for(var x=124;x<168;x+=7)box('Tower vertical mullion',x,base+74,57.2,.16,148,.2,teal);
[[121.5,35,7,54],[155.5,35,33,54],[132,14,14,12],[132,50,14,24]].forEach(function(q){box('Skywatch roof deck',q[0],roof-.4,q[1],q[2],.8,q[3],ivory);});box('Pool basin',132,roof-1.1,29,14,.25,18,teal);
// Pool is inset one metre with steps, so players can wade in and out.
platform(145,35,54,54,function(x,z){return x>125&&x<139&&z>20&&z<38?roof-Math.min(.85,(Math.min(x-125,139-x,z-20,38-z))*.4):roof;});
box('Rooftop pool',132,roof+.05,29,14,.09,18,new T.MeshStandardMaterial({color:0x29aec7,transparent:true,opacity:.65,roughness:.2}));
for(var s of [-1,1]){box('Roof safety railing',145,roof+1.15,35+s*26.6,54,2.3,.18,glass);solid(145,roof+1.15,35+s*26.6,54,2.3,.18);box('Roof safety railing',145+s*26.6,roof+1.15,35,.18,2.3,54,glass);solid(145+s*26.6,roof+1.15,35,.18,2.3,54);}
[23,30,37].forEach(function(z){box('Poolside lounger',143,roof+.35,z,1.7,.5,3,teal);});
box('Helipad',155,roof+.035,44,22,.06,22,dark);
box('Helipad H',153,roof+.075,44,.6,.025,7,ivory);box('Helipad H',157,roof+.075,44,.6,.025,7,ivory);box('Helipad H',155,roof+.075,44,4,.025,.6,ivory);
var liftFloor=box('Glass elevator platform',120,liftBase-.15,60,4,.3,4,teal);platform(120,60,4,4,function(){return liftFloor.position.y+.15;});
var liftCabin=new T.Group();c.scene.add(liftCabin);liftCabin.position.set(120,liftBase,60);box('Elevator glass back',0,1.7,-1.8,3.8,3.4,.08,glass,liftCabin);[-1,1].forEach(function(side){box('Elevator glass side',side*1.8,1.7,0,.08,3.4,3.6,glass,liftCabin);});box('Elevator canopy',0,3.5,0,4,.16,4,ivory,liftCabin);
box('Elevator guide rail',118.5,(liftBase+roof)/2,58.5,.15,roof-liftBase,.15,metalOrDark());
function metalOrDark(){return dark;}
window.createHarborSign(c,'Skywatch · Elevator',120,65,{width:4});
var heli=window.createDogDashHelicopter(T,c.env);heli.group.remove(heli.pilot);var pilot=c.buildRanger({rifle:false});pilot.group.scale.setScalar(.5);pilot.group.position.set(.1,1.3,-.43);pilot.group.visible=false;heli.group.add(pilot.group);heli.pilot=pilot.group;heli.group.position.set(155,roof+.12,44);c.scene.add(heli.group);c.V.helicopter={kind:'helicopter',name:'Sky Scout',obj:heli,theta:0,v:0,vertical:0,grounded:true,enterR:5};
// Hidden chests reward curiosity, without selecting a mission first.
var treasures=[[-74,81,'Sea-glass compass'],[139,92,'Captain’s medallion'],[308,-281,'Amber paw'],[-292,244,'Storm pearl'],[284,316,'Moonmist silver'],[-1140,-795,'Highland crown'],[-905,-922,'Star sapphire'],[-744,-714,'Old fleet chart']].map(function(q,i){var y=c.terrainH(q[0],q[1]),g=new T.Group();g.position.set(q[0],y,q[1]);c.scene.add(g);box('Hidden treasure chest',0,.5,0,1.6,1,1,wood,g);var lid=box('Treasure lid',0,1.08,0,1.7,.2,1.1,gold,g);box('Chest lock',0,.55,.52,.23,.3,.08,gold,g);return {id:String(i),x:q[0],z:q[1],name:q[2],group:g,lid:lid};});
var scouts=[[-73,94],[149,107],[325,-270],[-282,237],[300,321],[-1115,-790],[-910,-900]].map(function(q,i){var d=c.buildGnardog({color:0x69586a,dark:0x2c2836,scale:.65});d.group.position.set(q[0],c.terrainH(q[0],q[1]),q[1]);c.scene.add(d.group);return {dog:d,x:q[0],z:q[1],calm:false,id:'scout'+i};});
// Three independent village jobs, with visible results and saved progress.
var debris=[[67,193],[102,203],[119,209]].map(function(p,i){return {id:'litter'+i,x:p[0],z:p[1],mesh:box('Beach cleanup bundle',p[0],c.terrainH(p[0],p[1])+.3,p[1],1.4,.6,.8,coral())};});function coral(){return mat(0xcb8869);}
var nets=box('Repaired fishing net',53,5.5,185,8,1.6,.035,teal);nets.visible=false;
var beacon=box('Restored harbor beacon',95,9,207,1.2,1.5,1.2,gold);beacon.visible=false;box('Harbor beacon post',95,6,207,.4,5,.4,wood);
var spare=box('Beacon spare lens',108,4.5,153,1,.8,1,gold);
// Harbor defense equipment uses fictional sleep rounds and practice buoys.
var cannons=[{x:69,z:198},{x:99,z:195}].map(function(p){var y=c.terrainH(p.x,p.z);box('Sleep cannon pedestal',p.x,y+.7,p.z,1.8,1.4,1.8,teal);var b=box('Sleep cannon barrel',p.x,y+1.7,p.z+1,.75,.75,2.8,dark);var target=box('Practice buoy',p.x,.9,p.z+31,2,1.6,2,gold);return {x:p.x,z:p.z,y:y,target:target,flash:0,cooldown:0};});
var defenders=[];
function equip(villagers){defenders=villagers;villagers.forEach(function(n){box('Friendly stun blaster',.5,1.2,-.25,.75,.2,.22,teal,n.group);box('Stun blaster glowing tip',.91,1.2,-.25,.12,.24,.24,gold,n.group);});}
function fire(k){if(k.cooldown>0)return;k.cooldown=.8;fired++;var m=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:0x82ffff}));m.position.set(k.x,k.y+1.7,k.z+2.5);c.scene.add(m);var enemy=scouts.find(function(e){var p=e.dog.group.position;return !e.calm&&p.z>k.z&&Math.hypot(p.x-k.x,p.z-k.z)<60;});shots.push({mesh:m,target:k,enemy:enemy});c.message(enemy?'Sleep round away — the approaching scout will nap safely.':'Sleep round away! Aim practice at the harbor buoy.',2000);}
// Golden-door tree: a generous, readable entrance in the main-island woodland.
var tx=-65,tz=145,ty=c.terrainH(tx,tz),tree=new T.Mesh(new T.CylinderGeometry(4,6,22,12),wood);tree.name='Golden door tree';tree.position.set(tx,ty+11,tz);c.scene.add(tree);
for(var i=0;i<7;i++){var leaf=new T.Mesh(new T.SphereGeometry(8,12,8),mat(0x356652));leaf.position.set(tx+Math.cos(i)*6,ty+22+(i%2)*5,tz+Math.sin(i)*6);c.scene.add(leaf);}
var door=box('Golden tree door',tx,ty+2.5,tz+5.8,3.8,5,.35,gold);ring('Door portal swirl',tx,ty+2.6,tz+6,1.45,0xbe91ff);
// The realm has a separate castle floor and walls, away from ordinary travel.
var rx=850,rz=-1000,ry=22;
box('Haunted realm foundation',rx,ry-5,rz,155,10,155,stone);platform(rx,rz,155,155,ry);
box('Castle courtyard floor',rx,ry-.15,rz,140,.3,140,stone);
for(var side of [-1,1]){box('Castle curtain wall',rx+side*70,ry+12,rz,4,24,140,stone);solid(rx+side*70,ry+12,rz,4,24,140);box('Castle curtain wall',rx,ry+12,rz+side*70,140,24,4,stone);solid(rx,ry+12,rz+side*70,140,24,4);}
for(var x of [-62,62])for(var z of [-62,62]){box('Castle tower',rx+x,ry+20,rz+z,14,40,14,stone);solid(rx+x,ry+20,rz+z,14,40,14);var cone=new T.Mesh(new T.ConeGeometry(11,14,8),violet);cone.position.set(rx+x,ry+47,rz+z);c.scene.add(cone);}
// Partial walls make rooms without a maze of invisible collisions.
[[-25,-15,4,65],[20,20,4,65],[-43,18,34,3],[44,-18,34,3]].forEach(function(q){box('Castle room wall',rx+q[0],ry+6,rz+q[1],q[2],12,q[3],stone);solid(rx+q[0],ry+6,rz+q[1],q[2],12,q[3]);});
for(var i=0;i<16;i++){var a=i*Math.PI/8;box('Castle lantern',rx+Math.cos(a)*58,ry+3,rz+Math.sin(a)*58,.5,2,.5,gold);}
var entry=ring('Entrance portal',850,ry+3,-1050,2.6,0x8cddff),exit=ring('Alternate escape portal',897,ry+3,-954,2.6,0xc191ff);
var bolt=new T.Mesh(new T.SphereGeometry(.45,12,8),new T.MeshBasicMaterial({color:0xff7cbc}));c.scene.add(bolt);bolt.visible=false;
var cloakMesh=new T.Mesh(new T.ConeGeometry(1.1,2.4,20,1,true),new T.MeshStandardMaterial({color:0xa6b0ff,metalness:.7,roughness:.2,side:T.DoubleSide}));cloakMesh.name='Invisibility cloak';cloakMesh.position.set(800,ry+2,-951);c.scene.add(cloakMesh);
var cloakWorn=new T.Mesh(new T.ConeGeometry(.55,1.5,16,1,true),new T.MeshStandardMaterial({color:0xb8baff,transparent:true,opacity:.23,side:T.DoubleSide}));cloakWorn.position.set(0,1,0);cloakWorn.visible=false;c.player.group.add(cloakWorn);
var helpers=[{id:'pip',x:850,z:-1038,text:'Pip: The warden sealed your portal! The silver cloak is in the southwest room. I will stay here with you.'},{id:'ada',x:809,z:-997,text:'Ada: Walk around the ends of the walls. The cloak waits in the southwest corner. It makes you invisible to the ghosts.'},{id:'luma',x:885,z:-957,text:'Luma: The alternate portal is just east of me. Wear the cloak and its ward will let you through.'}];
helpers.forEach(function(p){var n=c.buildRanger({rifle:false});n.group.position.set(p.x,ry,p.z);c.scene.add(n.group);box('Friend lantern',p.x+.8,ry+1,p.z,.3,.6,.3,gold);});
var ghosts=[];for(var i=0;i<14;i++){var g=new T.Group(),m=new T.MeshStandardMaterial({color:0xc1c7fa,transparent:true,opacity:.6,emissive:0x373053,emissiveIntensity:.5});var o=new T.Mesh(new T.SphereGeometry(1,12,8),m);o.scale.set(1,1.5,1);g.add(o);for(var s of [-1,1])box('Ghost eye',s*.3,.3,.88,.15,.22,.1,dark,g);var x=rx+Math.cos(i*2.4)*42,z=rz+Math.sin(i*2.4)*43;g.position.set(x,ry+2,z);c.scene.add(g);ghosts.push({group:g,x:x,z:z});}
var warden=ghosts[0];warden.group.scale.setScalar(1.8);warden.x=862;warden.z=-1057;
function action(){if(P.mode!=='foot'||lift)return null;
 if(realm){if(near(800,-951,4,ry)&&!cloak)return {text:'E · Wear the invisibility cloak',run:function(){cloak=true;cloakMesh.visible=false;c.chime();c.message('Invisible! The ghosts can no longer see or hurt you. Find Luma near the southeast portal.',6500);}};
 for(var f of helpers)if(near(f.x,f.z,4,ry))return {text:'E · Talk to '+f.id,run:function(){var f=helpers.find(function(p){return near(p.x,p.z,4,ry);});friends[f.id]=true;c.message(f.text,8000);}};
 if(near(897,-954,4,ry))return {text:cloak?'E · Escape through the alternate portal':'E · Inspect the warded portal',run:function(){if(!cloak){c.message('A silver ward blocks this portal. Find the invisibility cloak first.',4000);return;}escaped=true;realm=false;move(tx,ty,tz+11);c.heal(5);c.chime();c.message('You escaped! Your new friends keep the castle safe. The golden door remains open for visits.',6500);}};
 return null;}
 if(near(tx,tz+7,5,ty))return {text:'E · Enter the golden door',run:function(){realm=true;entered=true;seal=0;entry.visible=true;move(850,ry,-1045);c.message('A castle full of ghosts… your portal flickers behind you.',4500);}};
 if(near(120,60,3,roof)||near(120,60,4,liftBase))return {text:'E · Ride elevator '+(P.y>roof-4?'down':'to the roof'),run:function(){var up=P.y<roof-4;lift={from:up?liftBase:roof,to:up?roof:liftBase,t:0};P.x=120;P.z=60;c.message(up?'Going up to the pool and helipad…':'Returning to the island…',3000);}};
 for(var chest of treasures)if(!found[chest.id]&&near(chest.x,chest.z,3))return {text:'E · Open hidden treasure',run:function(){var q=treasures.find(function(t){return !found[t.id]&&near(t.x,t.z,3);});found[q.id]=true;q.lid.rotation.z=-1;c.heal(1);c.chime();c.message('Discovered: '+q.name+' · '+Object.keys(found).length+'/8 treasures',4500);}};
 for(var e of scouts)if(!e.calm&&near(e.dog.group.position.x,e.dog.group.position.z,5))return {text:'E · Calm the roaming Gnardog',run:function(){var q=scouts.find(function(t){return !t.calm&&near(t.dog.group.position.x,t.dog.group.position.z,5);});q.calm=true;jobs[q.id]=true;q.dog.group.scale.multiplyScalar(.85);c.chime();c.message('A roaming rival becomes a friend. The nearby treasure is safe to explore.',4000);}};
 for(var k of cannons)if(near(k.x,k.z-1,3))return {text:'E · Fire sleep cannon at practice buoy',run:function(){fire(cannons.find(function(k){return near(k.x,k.z-1,3);}));}};
 for(var d of debris)if(!jobs[d.id]&&near(d.x,d.z,3))return {text:'E · Clean up the beach',run:function(){var q=debris.find(function(d){return !jobs[d.id]&&near(d.x,d.z,3);});jobs[q.id]=true;q.mesh.visible=false;c.chime();c.message(debris.every(function(d){return jobs[d.id];})?'Beach cleanup complete! Everyone has a clean shore again.':'Beach litter collected. Find all three bundles along the village shore.',4500);}};
 if(!jobs.nets&&near(53,182,3))return {text:'E · Mend Finn’s fishing nets',run:function(){jobs.nets=true;nets.visible=true;c.chime();c.message('Nets mended! Finn can fish again. Thank you for helping the village.',4500);}};
 if(!jobs.lens&&!jobs.beacon&&near(108,153,3))return {text:'E · Collect the beacon lens',run:function(){jobs.lens=true;spare.visible=false;c.message('Take the replacement lens to the beacon at the east side of the pier.',4500);}};
 if(!jobs.beacon&&near(95,207,3))return {text:jobs.lens?'E · Restore the harbor beacon':'E · Inspect the broken beacon',run:function(){if(jobs.lens){jobs.beacon=true;beacon.visible=true;c.chime();c.message('The harbor beacon shines again! Boats can find their way home.',5000);}else c.message('A new lens is waiting beside Harbor Stores.',4000);}};
 return null;}
function updatePlayer(dt){if(!lift)return false;lift.t=Math.min(1,lift.t+dt/7);var blend=lift.t*lift.t*(3-2*lift.t);P.y=lift.from+(lift.to-lift.from)*blend;P.x=120;P.z=60;liftFloor.position.y=P.y-.15;liftCabin.position.y=P.y;c.player.group.position.set(P.x,P.y,P.z);if(lift.t===1){lift=null;c.message(P.y>roof-4?'Rooftop reached. Pool to your left; helicopter on the helipad.':'Back on the island.',3500);}return true;}
function update(dt){
 cloakWorn.visible=realm&&cloak;cloakMesh.visible=!cloak;heli.animate(dt,P.mode==='helicopter'&&!c.V.helicopter.grounded);
 if(realm){seal+=dt;if(seal<2.2){bolt.visible=true;bolt.position.set(862-12*Math.min(1,seal/2),ry+3,-1057+7*Math.min(1,seal/2));}else if(entry.visible){entry.visible=false;bolt.visible=false;c.message('The ghost warden shoots your portal closed! Find friends, the cloak, and another way out.',6500);}
 ghosts.forEach(function(g,i){var dx=P.x-g.group.position.x,dz=P.z-g.group.position.z,d=Math.hypot(dx,dz);if(!cloak&&d<13&&d>1){var p={x:g.group.position.x+dx/d*dt*2,z:g.group.position.z+dz/d*dt*2};c.collide(p,1,ry+.2,ry+3);g.group.position.x=p.x;g.group.position.z=p.z;if(d<2.1&&!c.isDown())c.damage(1,{x:p.x,z:p.z});}else {g.group.position.x=g.x+Math.sin(c.clock()*.4+i)*3;g.group.position.z=g.z+Math.cos(c.clock()*.4+i)*3;}g.group.position.y=ry+2+Math.sin(c.clock()*2+i)*.4;});
 if(P.y<ry-2){move(850,ry,-1045);} }
 scouts.forEach(function(e,i){e.sleep=Math.max(0,(e.sleep||0)-dt);e.dog.group.rotation.z=e.sleep?-.3:0;var p=e.dog.group.position,d=Math.hypot(P.x-p.x,P.z-p.z);if(!e.calm&&!e.sleep&&!realm&&P.mode==='foot'&&d<12&&Math.hypot(P.x-e.x,P.z-e.z)<18){var dx=P.x-p.x,dz=P.z-p.z;if(d>2){var q={x:p.x+dx/d*dt*2.4,z:p.z+dz/d*dt*2.4};c.collide(q,.8,p.y+.2,p.y+2);p.x=q.x;p.z=q.z;p.y=c.terrainH(p.x,p.z);}if(d<2.5&&Math.abs(P.y-p.y)<3)c.damage(1,{x:p.x,z:p.z});}e.dog.tail.rotation.x=Math.sin(c.clock()*3+i)*.2;});
 defenders.forEach(function(n){n.userStun=Math.max(0,(n.userStun||0)-dt);if(n.userStun>0)return;var p=n.group.position,e=scouts.find(function(e){return !e.calm&&Math.hypot(e.dog.group.position.x-p.x,e.dog.group.position.z-p.z)<19;});if(e){e.sleep=8;n.userStun=2;var line=new T.BufferGeometry().setFromPoints([p.clone().add(new T.Vector3(.5,1.2,0)),e.dog.group.position.clone().add(new T.Vector3(0,1,0))]);var beam=new T.Line(line,new T.LineBasicMaterial({color:0x86ffff}));c.scene.add(beam);setTimeout(function(){c.scene.remove(beam);line.dispose();beam.material.dispose();},180);}});
 cannons.forEach(function(k){k.cooldown=Math.max(0,k.cooldown-dt);k.flash=Math.max(0,k.flash-dt);k.target.scale.setScalar(k.flash?1.25:1);});
 for(var i=shots.length-1;i>=0;i--){var s=shots[i],dest=s.enemy?s.enemy.dog.group.position.clone().add(new T.Vector3(0,1,0)):s.target.target.position,delta=dest.clone().sub(s.mesh.position),d=delta.length();if(d<dt*28){hits++;s.target.flash=.5;if(s.enemy)s.enemy.sleep=12;c.scene.remove(s.mesh);s.mesh.geometry.dispose();s.mesh.material.dispose();shots.splice(i,1);}else s.mesh.position.addScaledVector(delta,dt*28/d);}
 if(realm&&!nearRealm()){realm=false;cloakWorn.visible=false;}
}
function nearRealm(){return Math.abs(P.x-rx)<80&&Math.abs(P.z-rz)<80;}
function hud(){var a=action();if(a&&!realm){document.getElementById('journey-title').textContent=near(120,60,5)?'Skywatch elevator':P.x===-65?'The golden door':'Island discoveries';document.getElementById('bearing-label').textContent='Explore freely · E interacts';document.getElementById('friend-mood').textContent=Object.keys(found).length+'/8 treasures · '+(['nets','beacon'].filter(function(k){return jobs[k];}).length+(debris.every(function(d){return jobs[d.id];})?1:0))+'/3 village jobs';}if(realm){document.getElementById('journey-title').textContent='The haunted castle';document.getElementById('bearing-label').textContent=cloak?'Invisible · Find the southeast escape portal':'Find friends and the silver cloak in the southwest';document.getElementById('friend-mood').textContent=Object.keys(friends).length+'/3 friends · '+(cloak?'Cloak equipped':'Beware the ghosts');}if(a||realm||lift){var el=document.getElementById('interaction');el.textContent=lift?'Elevator moving…':a?a.text:cloak?'Ghosts cannot see you':'Explore the castle · E speaks to friends';el.hidden=false;return true;}return false;}
function save(){return {found:found,jobs:jobs,friends:friends,cloak:cloak,escaped:escaped,entered:entered,realm:realm};}
function restore(s){if(!s)return;found=s.found||{};jobs=s.jobs||{};friends=s.friends||{};cloak=s.cloak===true;escaped=s.escaped===true;entered=s.entered===true;treasures.forEach(function(q){if(found[q.id])q.lid.rotation.z=-1;});debris.forEach(function(d){d.mesh.visible=!jobs[d.id];});nets.visible=!!jobs.nets;spare.visible=!jobs.lens&&!jobs.beacon;beacon.visible=!!jobs.beacon;scouts.forEach(function(e){e.calm=!!jobs[e.id];});if(s.realm){realm=true;seal=3;entry.visible=false;move(850,ry,-1045);}}
return {update:update,updatePlayer:updatePlayer,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:save,restore:restore,equip:equip,roof:roof,liftBase:liftBase,realm:function(){return realm;},treasures:treasures,scouts:scouts,ghosts:ghosts,cannons:cannons,defenses:function(){return {fired:fired,hits:hits,shots:shots.length};},checkpoint:function(){return {x:850,y:ry,z:-1045};}};
};

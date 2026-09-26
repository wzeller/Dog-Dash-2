/* Optional destinations and Stormbreak's choose-any-three expedition. */
window.createExpeditions=function(c){
'use strict';
var T=c.THREE,selected='free',done=[false,false,false,false,false],carrying='',logs=0,calmed=0,reward=false;
var dialog=document.getElementById('harbor-map'),title=document.getElementById('journey-title'),bearing=document.getElementById('bearing-label'),mood=document.getElementById('friend-mood'),prompt=document.getElementById('interaction');
var homeland=window.createGnardogHomeland(c);
var zombie=window.createZombieIsland(c),village=window.createFishingVillage(c);
var fortress=window.createFortressIsland(c);
var world=window.createIslandAdventures(c);world.equip(village.villagers);
var names=['Rescue the stranded pup','Repair the shelter','Clear the stream','Calm the nervous animals','Deliver food'];
function mat(color){return new T.MeshStandardMaterial({color:color,roughness:.85});}
var wood=mat(0x986343),leaf=mat(0x579a72),gold=mat(0xffc76b),blue=mat(0x4196b4),cream=mat(0xf2dfb7);
function box(name,x,z,w,h,d,material,lift){var m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,c.terrainH(x,z)+h/2+(lift||0),z);m.castShadow=m.receiveShadow=true;c.scene.add(m);return m;}
function label(text,x,z){return window.createHarborSign(c,text.toLowerCase().replace(/\b\w/g,function(s){return s.toUpperCase();}),x,z,{width:4.5});}
function pup(x,z,color){var g=new T.Group(),fur=mat(color);function part(w,h,d,px,py,pz){var m=new T.Mesh(new T.BoxGeometry(w,h,d),fur);m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m;}
  part(1.2,.65,.6,0,.7,0);part(.55,.55,.6,.65,1,0);part(.2,.45,.18,.65,1.35,-.24);part(.2,.45,.18,.65,1.35,.24);
  [-.4,.4].forEach(function(a){[-.22,.22].forEach(function(b){part(.18,.45,.18,a,.25,b);});});
  var tail=part(.55,.16,.16,-.8,.95,0);tail.rotation.z=-.5;g.position.set(x,c.terrainH(x,z),z);c.scene.add(g);return g;
}
// Landmarks make the five activities visible from different parts of the island.
box('Stormbreak landing',-306,270,8,.3,9,wood);
label('STORMBREAK · HELP ANY THREE',-301,270);
var shelter=box('Shelter platform',-260,260,10,.3,8,wood);
[-264,-256].forEach(function(x){[257,263].forEach(function(z){box('Shelter post',x,z,.3,3,.3,wood);});});
var roof=box('Repaired shelter roof',-260,260,11,.4,9,leaf,3);roof.visible=false;
label('SHELTER',-260,260);
var planks=box('Salvaged planks',-286,291,3,.8,2,wood);label('SALVAGED PLANKS',-286,291);
var food=box('Food supplies',-300,263,1.5,1.2,1.5,gold);label('FOOD SUPPLIES',-300,260);
var bowls=box('Empty food bowls',-237,284,2,.3,1,blue);label('FEEDING SPOT',-237,284);
var stream=box('Stormbreak stream',-247,244,20,.09,4,blue,.04),debris=[];
for(var i=0;i<3;i++){var log=box('Stream debris',-253+i*5,244,1.2,1,5,wood);log.rotation.y=.2*i;debris.push(log);}
label('BLOCKED STREAM',-247,240);
var lost=pup(-281,235,0xd6ad74);label('STRANDED PUP',-281,231);
var shy=[pup(-228,259,0x93735f),pup(-223,263,0x6a8089),pup(-229,267,0xce9873)];label('NERVOUS ANIMALS',-225,254);
// Scenery and barriers leave broad paths between activities.
[[-278,255],[-268,286],[-245,276],[-286,276]].forEach(function(p){var r=new T.Mesh(new T.DodecahedronGeometry(2.2),mat(0x78788c));r.position.set(p[0],c.terrainH(p[0],p[1])+1,p[1]);c.scene.add(r);c.colliders.push({x1:p[0]-1.6,x2:p[0]+1.6,z1:p[1]-1.6,z2:p[1]+1.6,y1:r.position.y-1,y2:r.position.y+2});});
var beacon=box('Stormbreak beacon',-263,261,.5,4,.5,gold);
var beaconLight=new T.PointLight(0xffd08a,0,45);beaconLight.position.set(-263,c.terrainH(-263,261)+5,261);c.scene.add(beaconLight);
var campLantern=box('Stormbreak kindness lantern',7,10,.5,1.5,.5,gold);campLantern.visible=false;
var campLight=new T.PointLight(0xffd08a,0,25);campLight.position.set(7,c.terrainH(7,10)+2,10);c.scene.add(campLight);
function total(){return done.filter(Boolean).length;}
function refresh(){roof.visible=done[1];planks.visible=!done[1]&&carrying!=='planks';food.visible=!done[4]&&carrying!=='food';debris.forEach(function(d,i){d.visible=i>=logs;});shy.forEach(function(p,i){p.scale.setScalar(i<calmed?1.12:1);});bowls.material=done[4]?gold:blue;beaconLight.intensity=reward?2:0;campLight.intensity=reward?1.5:0;campLantern.visible=reward;}
function finish(i){if(done[i])return;done[i]=true;c.chime();c.message(names[i]+' — complete!',2600);
  if(total()>=3&&!reward){reward=true;c.message('Stormbreak is recovering! You earned a kindness lantern at camp. Keep exploring or return anytime.',6500);}refresh();}
function near(x,z){return Math.hypot(c.P.x-x,c.P.z-z)<4;}
function activity(){
  if(c.P.mode!=='foot')return null;
  if(!done[0]&&carrying!=='pup'&&near(-281,235))return {text:carrying?'Finish your delivery first':'E · Invite the pup to follow',run:function(){if(!carrying){carrying='pup';c.message('Lead the pup to the shelter in the center of the island.',3200);}}};
  if(near(-260,260)&&carrying==='pup')return {text:'E · Settle the pup at the shelter',run:function(){carrying='';finish(0);}};
  if(!done[1]&&near(-286,291))return {text:carrying?'Finish your delivery first':'E · Collect shelter planks',run:function(){if(!carrying){carrying='planks';refresh();c.message('Carry these planks to the central shelter.',2600);}}};
  if(near(-260,260)&&carrying==='planks')return {text:'E · Repair the shelter roof',run:function(){carrying='';finish(1);}};
  if(!done[2]&&logs<3&&near(-253+logs*5,244))return {text:'E · Remove fallen log ('+(logs+1)+'/3)',run:function(){logs++;if(logs===3)finish(2);else{refresh();c.chime();}}};
  if(!done[3]&&calmed<3&&near(shy[calmed].position.x,shy[calmed].position.z))return {text:'E · Offer a gentle treat ('+(calmed+1)+'/3)',run:function(){calmed++;if(calmed===3)finish(3);else{refresh();c.chime();}}};
  if(!done[4]&&near(-300,263))return {text:carrying?'Finish your delivery first':'E · Pick up food supplies',run:function(){if(!carrying){carrying='food';refresh();c.message('Take the food to the feeding spot on the east shore.',2600);}}};
  if(carrying==='food'&&near(-237,284))return {text:'E · Fill the food bowls',run:function(){carrying='';finish(4);}};
  return null;
}
function pause(){zombie.setActive(false);c.rescue.pause();c.wild.pause();c.home.leave();}
function select(id){if(world&&world.realm()){c.message('Find the cloak and alternate portal to return to the island.',4000);return;}if(['free','coast','rescue','wild','storm','zombie','village','homeland','tower','tree','fortress'].indexOf(id)<0)return;pause();selected=id;c.clearInput();
  if(id==='fortress'){c.travel(178,40);c.message('Cross the bridge to Bastion Island. A stun blaster awaits outside the stronghold’s west door.',6000);}
  if(id==='tree'){c.travel(-65,156);c.message('A golden door glows in the great tree. E enters the haunted realm.',5000);}
  if(id==='homeland'){c.travel(-820,-374);c.message('Gnardog Reach: explore freely. Deliver the rover from the harbor console.',6000);}
  if(id==='tower'){c.travel(120,66);c.message('Skywatch Tower: E at the elevator to ride up to the rooftop pool and helicopter.',5500);}
  if(id==='free')c.travel(4,4);
  if(id==='village'){c.travel(80,151);c.message('Welcome to Bramble Harbor! Visit the noticeboard. Picnic deliveries and finding Biscuit are available in any order.',6500);}
  if(id==='coast'){var s=c.adventure.stage;c.travel(s==='coast'||s==='done'?4:s==='lead'||s==='garden'?164:174,s==='coast'||s==='done'?4:s==='lead'||s==='garden'?144:108);c.startCoast();}
  if(id==='rescue'){c.travel(-237,0);c.rescue.resume();}
  if(id==='wild'){c.travel(288,-250);c.wild.resume();}
  if(id==='zombie'){c.travel(207,280);zombie.setActive(true);c.message('Moonmist Island: F fires water. Defeat the guards, E opens kennels, then lead the dogs to the glowing safe haven.',6500);}
  if(id==='storm'){c.travel(-302,270);c.message(reward?'Welcome back. The remaining activities are still here.':'Help with any three activities, in any order. E interacts when you are close.',5000);}
  if(dialog.open)dialog.close();refresh();
}
function openMap(){if(world.realm()){c.message('The portal is sealed. Find friends and the silver cloak to escape.',4000);return;}c.clearInput();if(document.pointerLockElement)document.exitPointerLock();
  document.querySelector('[data-status="coast"]').textContent=c.adventure.stage==='done'?'Friendship complete · Revisit anytime':'Optional · Available now';
  ['rescue','wild'].forEach(function(id){var s=c[id].state();document.querySelector('[data-status="'+id+'"]').textContent=s.complete?'Complete · Revisit anytime':s.tamed+'/'+s.total+' tamed · Available now';});
  document.querySelector('[data-status="storm"]').textContent=total()+'/5 activities · '+(reward?'Lantern earned':'Any 3 earn the lantern');
  var vs=village.save();document.querySelector('[data-status="village"]').textContent=vs.delivered.filter(Boolean).length+'/3 picnic baskets · '+(vs.reunited?'Biscuit home':'Find Biscuit');
  var zs=zombie.save();document.querySelector('[data-status="zombie"]').textContent=zs.hp.filter(function(h){return h===0;}).length+'/5 defeated · '+zs.dogs.filter(function(d){return d.safe;}).length+'/3 dogs safe';
  if(!dialog.open)dialog.showModal();
}
document.getElementById('harbor-open').addEventListener('click',openMap);
document.getElementById('harbor-close').addEventListener('click',function(){dialog.close();});
dialog.addEventListener('close',c.clearInput);
dialog.querySelectorAll('[data-trip]').forEach(function(b){b.addEventListener('click',function(){select(b.dataset.trip);});});
function update(dt){
  world.update(dt);homeland.update(dt);zombie.update(dt);village.update(dt);fortress.update(dt);
  if(carrying==='pup'&&selected==='storm'){var p=lost.position,dx=c.P.x-p.x,dz=c.P.z-p.z,d=Math.hypot(dx,dz);if(d>2){var step=Math.min(d-2,dt*7);p.x+=dx/d*step;p.z+=dz/d*step;p.y=c.terrainH(p.x,p.z);lost.rotation.y=Math.atan2(-dz,dx);}}
  if(done[0])lost.position.set(-259,c.terrainH(-259,260),260);
  if(reward)shy.forEach(function(p,i){if(i<calmed){var x=-258+i*2,z=263;p.position.set(x,c.terrainH(x,z),z);}});
}
function updateHUD(){
  document.getElementById('bearing-arrow').textContent='↑';
  if(world.hud())return true;
  if(fortress.hud())return true;
  if(homeland.nearby())return homeland.hud();
  if(village.nearby())return village.hud();
  if(selected==='zombie'&&zombie.nearby())return zombie.hud();
  if(selected==='coast')return false;
  if(selected==='rescue'&&c.rescue.isActive()||selected==='wild'&&c.wild.isActive())return false;
  document.getElementById('trust').hidden=true;document.getElementById('bearing-arrow').textContent='';
  title.textContent=selected==='storm'?(reward?'Stormbreak restored':'Help Stormbreak recover'):'Explore at your own pace';
  bearing.textContent=selected==='storm'?(carrying==='pup'||carrying==='planks'?'Deliver to the central shelter':carrying==='food'?'Deliver to the east-shore bowls':'Choose any three activities'):'Harbor map · Choose any destination';
  mood.textContent=selected==='storm'?total()+'/5 complete · '+(reward?'Lantern earned':Math.max(0,3-total())+' more for your reward'):'';
  var a=selected==='storm'?activity():null;prompt.textContent=a?a.text:c.freePrompt();prompt.hidden=!prompt.textContent;return true;
}
function save(){return {fortress:fortress.save(),world:world.save(),homeland:homeland.save(),village:village.save(),zombie:zombie.save(),selected:selected,done:done.slice(),carrying:carrying,logs:logs,calmed:calmed,reward:reward};}
function restore(s){if(!s)return;fortress.restore(s.fortress);homeland.restore(s.homeland);village.restore(s.village);zombie.restore(s.zombie);if(Array.isArray(s.done)&&s.done.length===5)done=s.done.map(function(v){return v===true;});logs=done[2]?3:Math.max(0,Math.min(3,Number(s.logs)||0));calmed=done[3]?3:Math.max(0,Math.min(3,Number(s.calmed)||0));carrying=['pup','planks','food'].indexOf(s.carrying)>=0?s.carrying:'';reward=total()>=3;select(s.selected||'free');world.restore(s.world);refresh();}
return {fortress:fortress,world:world,homeland:homeland,village:village,zombie:zombie,isZombie:function(){return selected==='zombie';},shoot:function(){return fortress.nearby()?fortress.shoot():zombie.shoot();},select:select,openMap:openMap,mapOpen:function(){return dialog.open;},coastal:function(){return selected==='coast';},isStorm:function(){return selected==='storm';},interact:function(){if(world.interact()||fortress.interact())return true;if(homeland.nearby())return homeland.interact();if(village.nearby()||selected==='village')return village.interact();if(selected==='zombie')return zombie.interact();if(selected!=='storm')return false;var a=activity();if(!a)return false;a.run();return true;},update:update,updateHUD:updateHUD,save:save,restore:restore};
};

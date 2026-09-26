/* Bramble Harbor: two independent, persistent neighborhood stories. */
window.createFishingVillage=function(c){
'use strict';
var T=c.THREE,delivered=[false,false,false],carrying=-1,clues=[false,false],following=false,reunited=false;
function mat(color){return new T.MeshStandardMaterial({color:color,roughness:.8});}
var cream=mat(0xffe4b4),wood=mat(0x99704b),teal=mat(0x378c87),coral=mat(0xd78669),blue=mat(0x608bba),dark=mat(0x264757),gold=mat(0xffbb52),glass=mat(0x87cdd1);
function box(name,x,y,z,w,h,d,m,parent){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(parent||c.scene).add(o);return o;}
function label(text,x,z,y,width,post){return window.createHarborSign(c,text,x,z,{height:y,width:width||4,post:!!post});}
function solid(x,y,z,w,h,d){c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});}
function cottage(x,z,color,name){var y=c.terrainH(x,z);box(name,x,y+2.1,z,9,4.2,7,color);solid(x,y+2.1,z,9,4.2,7);
  [-1,1].forEach(function(s){var roof=box('Pitched cottage roof',x+s*2.5,y+5.15,z,5.8,.22,8.4,teal);roof.rotation.z=-s*.4;box('Bright window',x+s*2.8,y+2.25,z+3.54,1.45,1.5,.08,glass);box('Window crossbar',x+s*2.8,y+2.25,z+3.6,1.5,.08,.08,cream);});
  box('Cottage door',x,y+1.35,z+3.56,1.5,2.7,.1,dark);box('Chimney',x+2.4,y+5.8,z-1,.8,1.8,.8,cream);
  for(var j=0;j<6;j++)box('Clapboard siding',x,y+.5+j*.57,z+3.53,9,.04,.04,cream);
  label(name.toLowerCase().replace(/\b\w/g,function(s){return s.toUpperCase();}),x,z+3.64,y+3.5,4.8);
}
cottage(57,139,coral,'BAKERY');cottage(107,139,blue,'HARBOR STORES');cottage(51,174,cream,'NET & KNOT');cottage(112,160,coral,'MARA & BISCUIT');
// Open lanes between buildings, with a square and a broad route to the pier.
box('Village square',80,4.02,164,26,.035,24,mat(0xd6c091));
for(var z=138;z<198;z+=3)box('Harbor path',80,c.terrainH(80,z)+.025,z,7,.04,2.9,mat(0xc7ad80));
label('Bramble Harbor',75,136,5.9,5,true);
var board=box('Village noticeboard',80,6,144,5.3,2.2,.2,wood);solid(80,5.5,144,5.3,3,.3);
[-2,2].forEach(function(dx){box('Board post',80+dx,5.4,144,.18,2.8,.2,dark);});
label('Picnic & a missing friend',80,144.2,6,4.8);
// Pier slopes gently down to boats. Surface callbacks match the visible boards.
function rampY(x,z){return 4.1-2.5*Math.max(0,Math.min(1,(z-196)/22));}
for(var z=196;z<234;z++){var o=box('Fishing pier plank',80,rampY(80,z+.5)-.12,z+.5,6,.24,.96,wood);if(z<218)o.rotation.x=Math.atan2(2.5,22);}
c.platforms.push({x1:77,x2:83,z1:196,z2:234,yAt:rampY});
[200,211,222,232].forEach(function(z){[-1,1].forEach(function(s){box('Mooring post',80+s*2.7,.4,z,.3,6,.3,wood);});});
function dinghy(x,z,color){var g=new T.Group();g.position.set(x,.25,z);c.scene.add(g);var hull=new T.Mesh(new T.SphereGeometry(1,12,8),color);hull.scale.set(1.25,.65,3);g.add(hull);box('Dinghy inner deck',0,.42,0,1.8,.08,4.1,wood,g);[-1,1].forEach(function(q){box('Rowing bench',0,.63,q*1.25,1.9,.12,.4,cream,g);});box('Fishing mast',0,2,0,.1,4,.1,dark,g);return g;}
var boats=[dinghy(73,225,blue),dinghy(88,229,coral)];
// Picnic tables visibly fill as each delivery arrives.
var meals=[];[160,169].forEach(function(z){box('Picnic table',83,5,z,6,.2,2,wood);solid(83,4.65,z,6,1.3,2);[-1,1].forEach(function(s){box('Picnic bench',83,4.5,z+s*1.65,6,.18,.6,wood);});});
for(var i=0;i<3;i++){var g=new T.Group();g.position.set(81+i*1.7,5.2,169);c.scene.add(g);for(var j=0;j<3;j++)box('Picnic food',0,.1,j*.4-.4,.8,.2,.3,i===0?cream:i===1?coral:gold,g);meals.push(g);}
label('Harbor picnic',78,174,5.4,3.2,true);
var sources=[{name:'bread',x:57,z:148,mat:cream},{name:'fruit',x:107,z:148,mat:coral},{name:'cups',x:91,z:194,mat:gold}];
sources.forEach(function(s){s.mesh=box('Basket of '+s.name,s.x,4.55,s.z,1.4,1.1,1.1,s.mat);});
var parcel=box('Carried picnic basket',0,0,0,.9,.6,.7,gold);parcel.visible=false;
var bunting=new T.Group();c.scene.add(bunting);[0,1,2,3,4,5,6,7].forEach(function(i){box('Picnic pennant',65+i*4.6,8-Math.sin(i/7*Math.PI)*1.3,177,.8,.85,.06,i%2?coral:gold,bunting);});
[65,97].forEach(function(x){box('Festival pole',x,6,177,.15,4.5,.15,wood);});
function villager(name,x,z,color){var n=c.buildRanger({rifle:false});n.group.scale.setScalar(.78);n.group.position.set(x,c.terrainH(x,z),z);n.group.name=name;c.scene.add(n.group);var hat=box('Fisher hat',0,2.57,0,.7,.12,.7,color,n.group);return n;}
var villagers=[villager('Nell the baker',60,148,cream),villager('Finn the harbor keeper',91,190,gold),villager('Mara',106,164,coral)];
// Harbor details sit outside the walking lanes.
[[65,154],[98,154],[66,184],[99,184]].forEach(function(q){box('Harbor lamp post',q[0],6,q[1],.14,4,.14,dark);box('Warm harbor lantern',q[0],8.1,q[1],.5,.6,.5,gold);box('Flower planter',q[0]+1,4.3,q[1],1.3,.6,1.3,wood);for(var j=0;j<3;j++)box('Planter blossom',q[0]+.6+j*.4,4.85,q[1],.3,.3,.4,j%2?coral:cream);});
[48,51,54].forEach(function(x){box('Stacked lobster pot',x,4.5,184,1.8,1,1.1,wood);for(var i=0;i<4;i++)box('Pot slat',x-.6+i*.4,4.5,184.57,.05,1,.05,dark);});
box('Net drying rail',53,6.3,185,10,.12,.12,wood);[48,58].forEach(function(x){box('Net rack post',x,5.2,185,.15,2.4,.15,wood);});
for(var i=0;i<12;i++)box('Fishing net strand',48+i*.85,5.4,185,.025,1.6,.025,cream);
for(var i=0;i<5;i++)box('Fishing net cross strand',53,4.65+i*.34,185,10,.025,.025,cream);
// A short discovery trail leads around the houses to a sheltered boat shed.
var clueLocations=[{x:111,z:176,text:'Pawprints lead toward the striped scarf.'},{x:121,z:185,text:'Biscuit’s scarf! You hear a little bark by the overturned boat.'}];
var clueMeshes=clueLocations.map(function(q,i){var g=new T.Group();g.position.set(q.x,4.08,q.z);c.scene.add(g);for(var j=0;j<4;j++)box(i?'Striped scarf':'Sandy pawprint',j*.25,0,(j%2)*.3,.17,.06,i?.8:.19,i?coral:dark,g);return g;});
var cover=box('Overturned shelter boat',125,5.9,194,5,.3,5,blue);cover.rotation.z=.15;
[123,127].forEach(function(x){box('Boat shed support',x,4.9,195,.2,1.8,.2,wood);});
var pup=new T.Group();pup.name='Biscuit';var fur=mat(0xd7a76c);box('Biscuit body',0,.65,0,1,.55,.55,fur,pup);box('Biscuit head',.55,.91,0,.5,.52,.55,fur,pup);
[-1,1].forEach(function(s){box('Floppy ear',.5,.91,s*.29,.23,.43,.12,wood,pup);box('Bright eye',.81,1,s*.16,.04,.06,.06,dark,pup);[-.33,.33].forEach(function(x){box('Biscuit paw',x,.25,s*.19,.17,.5,.17,fur,pup);});});
var tail=box('Biscuit tail',-.65,.8,0,.5,.12,.12,fur,pup);pup.position.set(125,4,192);c.scene.add(pup);
var dogBed=box('Biscuit welcome bed',105,4.15,166,2,.3,1.5,teal);dogBed.visible=false;
var beacon=new T.Mesh(new T.RingGeometry(.6,.8,24),new T.MeshBasicMaterial({color:0xffd27a,side:T.DoubleSide}));beacon.rotation.x=-Math.PI/2;c.scene.add(beacon);beacon.visible=false;
function nearby(){return c.P.x>36&&c.P.x<140&&c.P.z>125&&c.P.z<242;}
function near(x,z,r){return Math.hypot(c.P.x-x,c.P.z-z)<(r||3.5);}
function total(){return delivered.filter(Boolean).length;}
function refresh(){sources.forEach(function(s,i){s.mesh.visible=!delivered[i]&&carrying!==i;meals[i].visible=delivered[i];});bunting.visible=total()===3;dogBed.visible=reunited;clueMeshes.forEach(function(g,i){g.children.forEach(function(m){m.material=clues[i]?gold:i?coral:dark;});});if(reunited)pup.position.set(105,4.3,166);if(total()===3){villagers[0].group.position.set(78,4,160);villagers[1].group.position.set(89,4,169);}}
function atPicnic(){return near(80,174,4)||near(83,169,5)||near(83,160,5);}
function action(){if(!nearby()||c.P.mode!=='foot')return null;
  if(near(80,144,4))return {text:'E · Read village noticeboard',run:function(){c.message('Five independent village jobs, in any order: prepare the picnic, find Biscuit, mend nets at Net & Knot, collect three bundles of beach litter, and replace the harbor beacon lens from Harbor Stores. Practice sleep cannons stand beside the pier.',8500);}};
  if(atPicnic()&&carrying>=0)return {text:'E · Deliver '+sources[carrying].name,run:function(){delivered[carrying]=true;carrying=-1;refresh();c.chime();c.message(total()===3?'The harbor picnic is ready! Everyone is welcome. E at the picnic for a snack.':'Thank you! '+total()+'/3 picnic baskets delivered.',4500);}};
  if(atPicnic()&&total()===3)return {text:'E · Share a picnic snack',run:function(){c.heal(1);c.message('Nell: There is always a place at our table for you and your dogs.',3500);}};
  for(var i=0;i<sources.length;i++)if(!delivered[i]&&near(sources[i].x,sources[i].z))return {text:carrying>=0?'E · Check your picnic basket':'E · Collect '+sources[i].name,index:i,run:function(){if(carrying<0){carrying=this.index;refresh();c.message('Take the '+sources[carrying].name+' to either picnic table. You can carry the basket in a vehicle.',4000);}else c.message('You are carrying '+sources[carrying].name+'. Bring this basket to either picnic table first.',3500);}};
  if(!reunited&&following&&near(106,164,5)&&pup.position.distanceTo(new T.Vector3(106,4,164))<8)return {text:'E · Reunite Biscuit with Mara',run:function(){following=false;reunited=true;refresh();c.chime();c.message('Biscuit is home! A new friend now lives in the village. Come back to visit anytime.',5500);}};
  if(near(106,164))return {text:reunited?'E · Say hello to Mara and Biscuit':'E · Ask Mara about Biscuit',run:function(){c.message(reunited?'Mara: Biscuit loves living here. Thank you for bringing our friend home!':'Mara: Biscuit followed a wonderful smell toward the boat shed. Look for pawprints south of my cottage. Pebble can help if you are already friends.',6500);}};
  for(var i=0;i<2;i++)if(!reunited&&!following&&near(clueLocations[i].x,clueLocations[i].z))return {text:'E · Inspect '+(i?'the scarf':'pawprints'),index:i,run:function(){clues[this.index]=true;refresh();c.chime();c.message(clueLocations[this.index].text,4200);}};
  if(!reunited&&!following&&near(pup.position.x,pup.position.z,4))return {text:'E · Offer Biscuit a treat',run:function(){following=true;c.chime();c.message('Biscuit trusts you! Walk back to Mara by the coral cottage. Biscuit follows on foot.',5000);}};
  if(atPicnic())return {text:'E · Ask about the harbor picnic',run:function(){c.message('Nell: Bring bread from the bakery, fruit from Harbor Stores, and cups from the pier. E picks up a basket and delivers it at either table. Any order is fine!',6500);}};
  if(near(villagers[0].group.position.x,villagers[0].group.position.z,4.5)||near(57,143,4))return {text:'E · Talk to Nell the baker',run:function(){c.message(total()===3?'Nell: Welcome back! Help yourself to a snack at the picnic tables.':'Nell: Hello! The bread basket is in front of the bakery, just outside the door. Bring it to either picnic table.',5500);}};
  if(near(villagers[1].group.position.x,villagers[1].group.position.z,4.5))return {text:'E · Talk to Finn the harbor keeper',run:function(){c.message(total()===3?'Finn: A picnic tastes even better with friends. Thank you for helping!':'Finn: I put the cups beside the pier. Pick up the basket beside me, then bring it to the picnic tables.',5500);}};
  if(near(107,143,4))return {text:'E · Read the Harbor Stores note',run:function(){c.message('Fresh fruit for the picnic is in the basket outside. Walk up to the coral basket and press E to pick it up.',4500);}};
  if(near(51,178,4))return {text:'E · Read the fishing shop note',run:function(){c.message('Out mending nets! Visitors are welcome at the picnic. Mara, by the coral cottage, could use help finding Biscuit.',5000);}};
  return null;
}
function target(){if(carrying>=0)return {x:80,z:174,text:'Bring '+sources[carrying].name+' to the picnic'};if(following)return {x:106,z:164,text:'Walk Biscuit home to Mara'};if(!reunited&&(clues[0]||clues[1]))return clues[1]?{x:125,z:192,text:'Find Biscuit by the boat shed'}:{x:121,z:185,text:'Follow the pawprints to the scarf'};return null;}
function update(dt){var time=c.clock();boats.forEach(function(b,i){b.position.y=.25+Math.sin(time*1.4+i)*.12;b.rotation.z=Math.sin(time+i)*.035;});tail.rotation.y=Math.sin(time*10)*.55;
  villagers.forEach(function(n,i){n.limbs.arms[0].rotation.z=Math.sin(time*1.8+i)*.12;});
  parcel.visible=carrying>=0;if(parcel.visible){parcel.position.set(c.P.x,c.P.y+(c.P.mode==='foot'?1:1.6),c.P.z);parcel.rotation.y=time*.15;}
  beacon.visible=false;if(!nearby())return;
  if(following&&c.P.mode==='foot'){var p=pup.position,dx=c.P.x-p.x,dz=c.P.z-p.z,d=Math.hypot(dx,dz);if(d>2.7){var step=Math.min(d-2.7,dt*5),q={x:p.x+dx/d*step,z:p.z+dz/d*step};c.collide(q,.4,p.y+.1,p.y+1.2);p.x=q.x;p.z=q.z;p.y=c.terrainH(p.x,p.z);pup.rotation.y=Math.atan2(-dz,dx);}}
  var goal=target();if(goal){beacon.visible=true;beacon.position.set(goal.x,c.terrainH(goal.x,goal.z)+.12,goal.z);}
  // Pebble points out the next clue locally; friendship is helpful, never required.
  if(!following&&!reunited&&goal&&carrying<0&&c.P.mode==='foot'&&(c.adventure.stage==='home'||c.adventure.stage==='done')&&near(goal.x,goal.z,14)){var p=c.pebble.group.position,dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz);if(d>1){p.x+=dx/d*Math.min(d-1,dt*12);p.z+=dz/d*Math.min(d-1,dt*12);p.y=c.terrainH(p.x,p.z);c.pebble.group.rotation.y=Math.atan2(-dz,dx);}}
}
function hud(){var a=action(),goal=target();document.getElementById('journey-title').textContent='Bramble Harbor · Fishing village';document.getElementById('bearing-label').textContent=goal?goal.text+' · '+Math.round(Math.hypot(c.P.x-goal.x,c.P.z-goal.z))+' m':'Independent village jobs · Visit the noticeboard';document.getElementById('friend-mood').textContent='Picnic '+total()+'/3 · '+(reunited?'Biscuit home':following?'Biscuit following':'Find Biscuit');document.getElementById('trust').hidden=true;document.getElementById('bearing-arrow').textContent='';var p=document.getElementById('interaction');p.textContent=a?a.text:c.P.mode!=='foot'?'E · Get out to talk and collect supplies':c.freePrompt()||'Walk up to a villager, basket, table or noticeboard · Press E';p.hidden=!p.textContent;return true;}
function save(){return {delivered:delivered.slice(),carrying:carrying,clues:clues.slice(),following:following,reunited:reunited};}
function restore(s){if(!s)return;delivered=[0,1,2].map(function(i){return !!(s.delivered&&s.delivered[i]===true);});carrying=Number.isInteger(s.carrying)&&s.carrying>=0&&s.carrying<3&&!delivered[s.carrying]?s.carrying:-1;clues=[0,1].map(function(i){return !!(s.clues&&s.clues[i]===true);});reunited=s.reunited===true;following=!reunited&&s.following===true;if(following)pup.position.set(100,4,178);refresh();}
refresh();return {villagers:villagers,nearby:nearby,update:update,hud:hud,save:save,restore:restore,interact:function(){var a=action();if(!a)return false;a.run();return true;},dog:pup,meals:meals,bunting:bunting};
};

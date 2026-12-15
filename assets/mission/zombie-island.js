/* Moonmist Island: cartoon water-blaster combat and a friendly-dog rescue. */
window.createZombieIsland=function(c){
'use strict';
var T=c.THREE,active=false,complete=false,shots=[],puffs=[],cooldown=0,zombies=[],dogs=[];
var green=new T.MeshStandardMaterial({color:0x83a879,roughness:.8}),coat=new T.MeshStandardMaterial({color:0x65557e}),wood=new T.MeshStandardMaterial({color:0x776356}),steel=new T.MeshStandardMaterial({color:0x727e8c}),orange=new T.MeshStandardMaterial({color:0xffa64a}),water=new T.MeshBasicMaterial({color:0x74ecff});
function box(name,size,pos,mat,parent){var m=new T.Mesh(new T.BoxGeometry(size[0],size[1],size[2]),mat);m.name=name;m.position.set(pos[0],pos[1],pos[2]);m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}
function label(text,x,z){return window.createHarborSign(c,text,x,z,{width:4.5});}
label('Moonmist Island',207,280);
label('Safe haven',208,286);
box('Safe haven deck',[9,.25,10],[207,c.terrainH(207,280),280],wood);
var safeGlow=new T.Mesh(new T.RingGeometry(4.3,4.6,40),new T.MeshBasicMaterial({color:0x7bffd2,side:T.DoubleSide}));safeGlow.rotation.x=-Math.PI/2;safeGlow.position.set(207,c.terrainH(207,280)+.18,280);c.scene.add(safeGlow);
[[225,290],[247,254],[264,276],[246,303]].forEach(function(p,i){var h=i%2?2.3:1.5,y=c.terrainH(p[0],p[1]);box('Overgrown ruin',[5,h,1.4],[p[0],y+h/2,p[1]],steel);c.colliders.push({x1:p[0]-2.5,x2:p[0]+2.5,z1:p[1]-.7,z2:p[1]+.7,y1:y,y2:y+h});});
[[233,267],[242,278],[259,291],[272,252],[277,263]].forEach(function(p,i){var g=new T.Group();g.name='Moonmist zombie '+(i+1);var feet=[];box('Tattered jacket',[.5,.72,.75],[0,1.05,0],coat,g);var head=box('Friendly spooky face',[.58,.6,.6],[.08,1.75,0],green,g);head.rotation.z=.13;
  [-1,1].forEach(function(side){box('Amber eye',[.035,.085,.085],[.385,1.82,side*.17],orange,g);var arm=box('Reaching arm',[.85,.16,.18],[.38,1.35,side*.46],green,g);var foot=box('Boot',[.35,.65,.22],[0,.37,side*.22],wood,g);feet.push(foot);});
  g.position.set(p[0],c.terrainH(p[0],p[1]),p[1]);c.scene.add(g);zombies.push({group:g,hp:2,home:{x:p[0],z:p[1]},feet:feet,phase:i,hit:0});
});
[[239,267],[260,295],[276,249]].forEach(function(p,i){var cage=new T.Group();cage.position.set(p[0],c.terrainH(p[0],p[1]),p[1]);c.scene.add(cage);box('Kennel roof',[4,.2,3.4],[0,2.3,0],wood,cage);var gate=new T.Group();cage.add(gate);for(var k=-2;k<=2;k++)box('Kennel gate bar',[.1,2.2,.1],[k*.7,1.1,-1.6],steel,gate);
  var pup=new T.Group(),fur=new T.MeshStandardMaterial({color:[0xdca870,0xeee5d5,0x8b726c][i]});box('Rescue pup body',[1,.5,.5],[0,.5,0],fur,pup);box('Rescue pup head',[.48,.5,.55],[.5,.8,0],fur,pup);
  [-1,1].forEach(function(side){box('Floppy ear',[.25,.48,.14],[.45,.79,side*.3],wood,pup);[-.3,.3].forEach(function(x){box('Paw',[.15,.3,.16],[x,.16,side*.18],fur,pup);});});
  var tail=box('Wagging tail',[.5,.13,.13],[-.6,.7,0],fur,pup);pup.position.copy(cage.position);c.scene.add(pup);dogs.push({group:pup,gate:gate,tail:tail,home:{x:p[0],z:p[1]},freed:false,safe:false});
});
var blaster=new T.Group();blaster.name='Water rescue blaster';box('Blaster tank',[.3,.28,.3],[0,0,0],orange,blaster);box('Water nozzle',[.48,.12,.14],[.28,.02,0],water,blaster);blaster.visible=false;c.scene.add(blaster);
function nearby(){return Math.hypot(c.P.x-250,c.P.z-280)<90;}
function available(){return active&&nearby()&&c.P.mode==='foot'&&!c.isDown();}
function weaponReady(){return available()&&!c.gunFree();}
function alive(){return zombies.filter(function(z){return z.hp>0;});}
function saved(){return dogs.filter(function(d){return d.safe;}).length;}
function wallHit(a,b){return c.colliders.some(function(w){var t0=0,t1=1;for(var k of ['x','y','z']){var d=b[k]-a[k],lo=w[k+'1'],hi=w[k+'2'];if(Math.abs(d)<.00001){if(a[k]<lo||a[k]>hi)return false;}else{var t=(lo-a[k])/d,u=(hi-a[k])/d;if(t>u){var tmp=t;t=u;u=tmp;}t0=Math.max(t0,t);t1=Math.min(t1,u);if(t0>t1)return false;}}return true;});}
function burst(p){for(var i=0;i<8;i++){var m=new T.Mesh(new T.SphereGeometry(.12,6,4),water);m.position.copy(p);m.position.y+=1.1;var a=i/8*Math.PI*2;puffs.push({mesh:m,v:new T.Vector3(Math.cos(a)*2,1.5,Math.sin(a)*2),life:.6});c.scene.add(m);}}
function shoot(){if(!weaponReady()||cooldown>0)return false;cooldown=.38;var aim=c.aim(),start=new T.Vector3(c.P.x, c.P.y+1.25,c.P.z),nearest=null,dist=17;
  alive().forEach(function(z){var delta=z.group.position.clone().sub(start);delta.y=0;var d=delta.length();if(d<dist&&d>.01&&delta.clone().normalize().dot(aim)>.65){var end=z.group.position.clone().add(new T.Vector3(0,1.2,0));if(!wallHit(start,end)){nearest=z;dist=d;}}});
  var direction=nearest?nearest.group.position.clone().add(new T.Vector3(0,1.2,0)).sub(start).normalize():aim.clone();
  var m=new T.Mesh(new T.SphereGeometry(.17,8,6),water);m.scale.set(1.4,1,1);m.position.copy(start).addScaledVector(direction,.6);c.scene.add(m);shots.push({mesh:m,dir:direction,life:.75});return true;
}
function interact(){if(!available())return false;for(var d of dogs){if(!d.freed&&Math.hypot(c.P.x-d.home.x,c.P.z-d.home.z)<4){if(alive().some(function(z){return Math.hypot(z.group.position.x-d.home.x,z.group.position.z-d.home.z)<18;})){c.message('Defeat the zombies guarding this kennel first. F fires the water blaster.',2400);return true;}d.freed=true;d.gate.visible=false;c.chime();c.message('A new friend is free! Walk back to the glowing safe haven.',3000);return true;}}return false;}
function update(dt){blaster.visible=weaponReady();document.getElementById('t-fire').hidden=!blaster.visible;if(!active||!nearby())return;cooldown=Math.max(0,cooldown-dt);var aim=c.aim();blaster.position.set(c.P.x+aim.x*.6,c.P.y+1.15,c.P.z+aim.z*.6);blaster.rotation.y=Math.atan2(-aim.z,aim.x);
  for(var i=shots.length-1;i>=0;i--){var s=shots[i],old=s.mesh.position.clone();s.mesh.position.addScaledVector(s.dir,28*dt);s.life-=dt;var end=s.mesh.position;
    if(wallHit(old,end))s.life=0;
    if(s.life>0){var line=end.clone().sub(old),length=line.lengthSq();for(var z of alive()){var target=z.group.position.clone().add(new T.Vector3(0,1.2,0)),t=Math.max(0,Math.min(1,target.clone().sub(old).dot(line)/length));if(old.clone().addScaledVector(line,t).distanceTo(target)<.65){z.hp--;z.hit=.2;burst(z.group.position);if(!z.hp){z.group.visible=false;c.chime();}s.life=0;break;}}}
    if(s.life<=0){c.scene.remove(s.mesh);s.mesh.geometry.dispose();shots.splice(i,1);}
  }
  for(var i=puffs.length-1;i>=0;i--){var p=puffs[i];p.life-=dt;p.mesh.position.addScaledVector(p.v,dt);p.mesh.scale.setScalar(Math.max(.01,p.life*2));if(p.life<=0){c.scene.remove(p.mesh);p.mesh.geometry.dispose();puffs.splice(i,1);}}
  zombies.forEach(function(z){if(z.hp<=0)return;var p=z.group.position,dx=c.P.x-p.x,dz=c.P.z-p.z,d=Math.hypot(dx,dz);z.hit=Math.max(0,z.hit-dt);z.group.scale.setScalar(z.hit>0?.9:1);
    if(c.P.mode==='foot'&&!c.isDown()&&d<20&&Math.hypot(c.P.x-z.home.x,c.P.z-z.home.z)<27){if(d>1.6){var q={x:p.x+dx/d*1.7*dt,z:p.z+dz/d*1.7*dt};c.collide(q,.45,p.y+.1,p.y+2);if(c.terrainH(q.x,q.z)>0){p.x=q.x;p.z=q.z;}}else c.damage(1,p);z.group.rotation.y=Math.atan2(-dz,dx);}
    p.y=c.terrainH(p.x,p.z)+Math.abs(Math.sin(c.clock()*5+z.phase))*.04;z.feet.forEach(function(f,i){f.rotation.z=Math.sin(c.clock()*5+i*Math.PI+z.phase)*.22;});
  });
  dogs.forEach(function(d,i){d.tail.rotation.y=Math.sin(c.clock()*12+i)*.6;if(!d.freed||d.safe)return;var p=d.group.position,dx=c.P.x-p.x,dz=c.P.z-p.z,dist=Math.hypot(dx,dz);if(c.P.mode==='foot'&&dist>3&&Math.hypot(c.P.x-250,c.P.z-280)<70){var step=Math.min(dist-3,5*dt);p.x+=dx/dist*step;p.z+=dz/dist*step;p.y=c.terrainH(p.x,p.z);d.group.rotation.y=Math.atan2(-dz,dx);}if(Math.hypot(p.x-207,p.z-280)<7){d.safe=true;p.set(205+i*2,c.terrainH(205+i*2,280),280);c.chime();c.message('Dog safe! '+saved()+'/3 rescued.',2000);}});
  if(!complete&&saved()===3&&alive().length===0){complete=true;c.heal(5);c.message('Moonmist is safe! All zombies defeated and all three dogs rescued.',6500);}
}
function hud(){document.getElementById('journey-title').textContent=complete?'Moonmist is safe':'Free the friendly dogs';document.getElementById('friend-mood').textContent=(5-alive().length)+'/5 zombies defeated · '+saved()+'/3 dogs safe';document.getElementById('bearing-arrow').textContent='';document.getElementById('bearing-label').textContent=complete?'Explore or choose another destination':dogs.some(function(d){return d.freed&&!d.safe;})?'Escort dogs west to the glowing safe haven':'F · Water blaster · Aim toward a zombie';document.getElementById('trust').hidden=true;var p=document.getElementById('interaction');p.hidden=false;p.textContent=c.P.mode!=='foot'?'E · Get out to help':dogs.some(function(d){return !d.freed&&Math.hypot(c.P.x-d.home.x,c.P.z-d.home.z)<4;})?'E · Open the kennel':'F · Fire water blaster';return true;}
function save(){return {hp:zombies.map(function(z){return z.hp;}),dogs:dogs.map(function(d){return {freed:d.freed,safe:d.safe};}),complete:complete};}
function restore(s){if(!s)return;if(Array.isArray(s.hp)&&s.hp.length===5)zombies.forEach(function(z,i){z.hp=Math.max(0,Math.min(2,Number(s.hp[i])||0));z.group.visible=z.hp>0;});if(Array.isArray(s.dogs)&&s.dogs.length===3)dogs.forEach(function(d,i){d.safe=!!s.dogs[i].safe;d.freed=d.safe||!!s.dogs[i].freed;d.gate.visible=!d.freed;if(d.safe)d.group.position.set(205+i*2,c.terrainH(205+i*2,280),280);});complete=saved()===3&&alive().length===0;}
function setActive(v){active=v;blaster.visible=false;document.getElementById('t-fire').hidden=!weaponReady();if(!v){shots.forEach(function(s){c.scene.remove(s.mesh);s.mesh.geometry.dispose();});shots=[];puffs.forEach(function(p){c.scene.remove(p.mesh);p.mesh.geometry.dispose();});puffs=[];}}
return {nearby:nearby,setActive:setActive,shoot:shoot,interact:interact,update:update,hud:hud,save:save,restore:restore,zombies:zombies,dogs:dogs,blaster:blaster};
};

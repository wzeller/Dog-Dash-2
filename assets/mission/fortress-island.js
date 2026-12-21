/* Bridge-accessible stronghold with independent, persistent nonlethal combat. */
window.fortressHeight=function(x,z){var r=Math.hypot((x-650)/155,(z-40)/145),t=Math.max(0,Math.min(1,(r-.76)/.29));return 10-24*t*t*(3-2*t);};
window.createFortressIsland=function(c){
var T=c.THREE,P=c.P,weapon='',complete=false,cooldown=0,shots=[],guards=[],walls=[],roofs=[];
function mat(color){return new T.MeshStandardMaterial({color:color,roughness:.7});}
var stone=mat(0x6d788c),trim=mat(0xb4b9bb),orange=mat(0xe8a34a),blue=mat(0x4aa9ba),dark=mat(0x263746),pulse=new T.MeshBasicMaterial({color:0x8ef9ed});
function box(name,x,y,z,w,h,d,m,solid){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;c.scene.add(o);if(solid){c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});walls.push(o);}return o;}
// Many identical bridge segments become one draw call instead of hundreds; items carry position, an optional Z roll, and a box scale.
function instanced(name,items,m){var mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,items.length),mat4=new T.Matrix4(),tmp=new T.Matrix4();
  items.forEach(function(it,i){mat4.makeTranslation(it.x,it.y,it.z);if(it.rz)mat4.multiply(tmp.makeRotationZ(it.rz));mat4.multiply(tmp.makeScale(it.sx,it.sy,it.sz));mesh.setMatrixAt(i,mat4);});
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;c.scene.add(mesh);return mesh;}
var geo=new T.PlaneGeometry(380,360,100,96);geo.rotateX(-Math.PI/2);geo.translate(650,0,40);var p=geo.attributes.position;for(var i=0;i<p.count;i++){var vx=p.getX(i),vz=p.getZ(i);p.setY(i,Math.hypot((vx-650)/155,(vz-40)/145)<1.18?c.terrainH(vx,vz):-14);}geo.computeVertexNormals();// only this island's own ground; beyond its shelf the sheet sinks under the sea so it never overlaps Alliance Isle
var land=new T.Mesh(geo,mat(0x6a9275));land.name='Bastion Island';land.receiveShadow=true;c.scene.add(land);
function bridgeY(x){var t=Math.max(0,Math.min(1,(x-180)/365));return c.terrainH(180,40)*(1-t)+c.terrainH(545,40)*t+Math.sin(t*Math.PI)*11+.12;}
(function(){var deckItems=[],railItems=[];
  for(var x=180;x<545;x+=3){var w=Math.min(3,545-x),cx=x+w/2,rz=Math.atan2(bridgeY(x+w)-bridgeY(x),w);
    deckItems.push({x:cx,y:bridgeY(cx)-.2,z:40,rz:rz,sx:w+.05,sy:.4,sz:13});
    for(var side of [-1,1]){var ry=bridgeY(cx)+.8,rzz=40+side*6.3;
      railItems.push({x:cx,y:ry,z:rzz,sx:w+.05,sy:1.6,sz:.16});
      c.colliders.push({x1:cx-(w+.05)/2,x2:cx+(w+.05)/2,y1:ry-.8,y2:ry+.8,z1:rzz-.08,z2:rzz+.08});}}
  instanced('Bastion bridge deck',deckItems,trim);instanced('Bridge railing',railItems,blue);})();
for(var x=200;x<545;x+=40)box('Bridge sea pier',x,bridgeY(x)/2-2,40,3,bridgeY(x)+4,8,stone);
c.platforms.push({x1:180,x2:545,z1:33.5,z2:46.5,yAt:function(x){return bridgeY(x);}});
window.createHarborSign(c,'Bastion Island',179,49,{width:4});
// Wide western doorway, a central hall and four accessible side rooms.
box('Bastion floor',660,10,40,120,.25,110,trim);c.platforms.push({x1:600,x2:720,z1:-15,z2:95,yAt:function(){return 10.125;}});
[[600,12,1,46],[600,68,1,46],[720,40,1,110],[660,-15,120,1],[660,95,120,1]].forEach(function(q){box('Stronghold exterior wall',q[0],22,q[1],q[2],24,q[3],stone,true);});
box('Entrance lintel',600,29,40,1,10,10,stone,true);
[[640,1,1,32],[640,79,1,32],[680,1,1,32],[680,79,1,32],[620,22,40,1],[700,22,40,1],[620,58,40,1],[700,58,40,1]].forEach(function(q){box('Stronghold room wall',q[0],17,q[1],q[2],14,q[3],stone,true);});
var roof=box('Stronghold roof',660,34.2,40,122,.5,112,dark);roofs.push(roof);
for(var x=602;x<720;x+=10){box('Fortress parapet',x,35.5,-15,3,3,1.4,trim);box('Fortress parapet',x,35.5,95,3,3,1.4,trim);}
for(var x of [610,650,690])for(var z of [-8,88]){box('Hall lamp',x,14,z,.6,1.4,.6,orange);}
box('Central hall runner',660,10.15,40,114,.025,11,blue);
var racks=[{x:581,z:40,id:'stun',name:'Stun blaster'},{x:619,z:1,id:'pulse',name:'Pulse blaster'}];
racks.forEach(function(r){box(r.name+' rack',r.x,10.6,r.z,2.6,1.2,1.2,dark);box(r.name,r.x,11.45,r.z,1.8,.4,.4,r.id==='pulse'?orange:blue);});
var blaster=new T.Group();boxLocal('Held blaster body',0,0,0,.7,.22,.25,blue,blaster);boxLocal('Blaster nozzle',.5,0,0,.4,.13,.15,pulse,blaster);c.scene.add(blaster);blaster.visible=false;
function boxLocal(n,x,y,z,w,h,d,m,g){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=n;o.position.set(x,y,z);g.add(o);}
[[623,40],[652,40],[690,40],[709,40],[615,6],[661,2],[615,77],[698,78]].forEach(function(p,i){var g=new T.Group();g.name='Bastion clockwork guard '+i;boxLocal('Guard body',0,1.2,0,.9,1.2,.8,dark,g);boxLocal('Guard helmet',0,2,0,1,.5,.9,stone,g);boxLocal('Guard visor',.52,2,0,.06,.16,.65,orange,g);[-1,1].forEach(function(s){boxLocal('Guard foot',0,.3,s*.3,.5,.6,.25,stone,g);boxLocal('Guard arm',0,1.25,s*.6,.24,.8,.24,stone,g);});g.position.set(p[0],10.125,p[1]);c.scene.add(g);guards.push({group:g,hp:3,home:{x:p[0],z:p[1]},stun:0});});
var reward=box('Bastion archive chest',709,10.8,40,2,1.4,2,orange);
function nearby(){return Math.hypot((P.x-650)/155,(P.z-40)/145)<1.1;}
function inside(){return P.x>600&&P.x<720&&P.z>-15&&P.z<95&&P.y<32;}
function near(x,z){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<3.5;}
function wallHit(a,b){var ray=new T.Raycaster(a,b.clone().sub(a).normalize(),0,a.distanceTo(b));return ray.intersectObjects(walls).length>0;}
function action(){if(!nearby()||P.mode!=='foot')return null;for(var r of racks)if(near(r.x,r.z))return {text:'E · Equip '+r.name,run:function(){var q=racks.find(function(r){return near(r.x,r.z);});weapon=q.id;c.message(q.name+' equipped. F fires toward your view. Stun pauses guards; pulse hits harder. Clear eight guards and open the archive.',6500);}};
if(near(709,40))return {text:complete?'E · Visit the recovered archive':'E · Open the archive chest',run:function(){if(guards.some(function(g){return g.hp>0;})){c.message('Power down all eight clockwork guards to unlock the archive.',4000);return;}complete=true;reward.material=blue;c.heal(5);c.chime();c.message('Bastion cleared! You recovered the island’s lost navigation charts. The building is safe to explore.',6000);}};return null;}
function shoot(){if(!nearby()||!weapon||P.mode!=='foot'||c.isDown()||cooldown>0)return false;cooldown=weapon==='pulse'?.6:.27;var aim=c.aim(),start=new T.Vector3(P.x,P.y+1.35,P.z),best=null,bd=28;
guards.forEach(function(g){if(!g.hp)return;var end=g.group.position.clone().add(new T.Vector3(0,1.2,0)),delta=end.clone().sub(start),d=delta.length();if(d<bd&&delta.normalize().dot(aim)>.83&&!wallHit(start,end)){best=g;bd=d;}});
var dir=best?best.group.position.clone().add(new T.Vector3(0,1.2,0)).sub(start).normalize():aim.clone(),m=new T.Mesh(new T.SphereGeometry(weapon==='pulse'?.23:.13,8,6),pulse);m.position.copy(start);c.scene.add(m);shots.push({mesh:m,dir:dir,life:1,damage:weapon==='pulse'?3:1});return true;}
function update(dt){cooldown=Math.max(0,cooldown-dt);roof.visible=!inside()||(c.firstPerson&&c.firstPerson());blaster.visible=nearby()&&!!weapon&&P.mode==='foot';if(nearby()){document.getElementById('t-fire').hidden=!blaster.visible;var aim=c.aim();blaster.position.set(P.x+aim.x*.7,P.y+1.25,P.z+aim.z*.7);blaster.rotation.y=Math.atan2(-aim.z,aim.x);}
for(var i=shots.length-1;i>=0;i--){var s=shots[i],a=s.mesh.position.clone();s.mesh.position.addScaledVector(s.dir,42*dt);s.life-=dt;if(wallHit(a,s.mesh.position))s.life=0;if(s.life>0){var line=s.mesh.position.clone().sub(a);for(var g of guards){if(!g.hp)continue;var end=g.group.position.clone().add(new T.Vector3(0,1.2,0)),t=Math.max(0,Math.min(1,end.clone().sub(a).dot(line)/line.lengthSq()));if(a.clone().addScaledVector(line,t).distanceTo(end)<.8){g.hp=Math.max(0,g.hp-s.damage);g.stun=2;g.group.rotation.z=g.hp?-.1:-Math.PI/2;if(!g.hp)c.chime();s.life=0;break;}}}if(s.life<=0){c.scene.remove(s.mesh);s.mesh.geometry.dispose();shots.splice(i,1);}}
if(!nearby())return;guards.forEach(function(g){g.stun=Math.max(0,g.stun-dt);if(!g.hp||g.stun||P.mode!=='foot'||c.isDown())return;var p=g.group.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);if(d<18&&Math.abs(P.y-p.y)<3&&!wallHit(p.clone().add(new T.Vector3(0,1.2,0)),new T.Vector3(P.x,P.y+1,P.z))){if(d>1.8){var q={x:p.x+dx/d*2*dt,z:p.z+dz/d*2*dt};c.collide(q,.55,10.3,12.5);p.x=q.x;p.z=q.z;}else c.damage(1,p);g.group.rotation.y=Math.atan2(-dz,dx);}});}
function hud(){if(!nearby())return false;var a=action();document.getElementById('journey-title').textContent='Bastion Island · Clockwork stronghold';document.getElementById('bearing-label').textContent=complete?'Archive recovered · Explore freely':weapon?'Power down the guards and recover the archive':'Pick up the stun blaster outside the west entrance';document.getElementById('friend-mood').textContent=guards.filter(function(g){return !g.hp;}).length+'/8 guards · '+(weapon?weapon+' blaster':'No weapon');var p=document.getElementById('interaction');p.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':weapon?'F · Fire '+weapon+' blaster':'E · Pick up a weapon at the entrance rack';p.hidden=false;return true;}
function restore(s){if(!s)return;weapon=['stun','pulse'].indexOf(s.weapon)>=0?s.weapon:'';guards.forEach(function(g,i){var hp=s.hp&&s.hp[i];g.hp=Number.isFinite(hp)?Math.max(0,Math.min(3,hp)):3;g.group.rotation.z=g.hp?0:-Math.PI/2;});complete=!!s.complete&&guards.every(function(g){return g.hp===0;});if(complete)reward.material=blue;}
c.scene.updateMatrixWorld(true);
return {nearby:nearby,inside:inside,bridgeY:bridgeY,update:update,hud:hud,shoot:shoot,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:function(){return {weapon:weapon,complete:complete,hp:guards.map(function(g){return g.hp;})};},restore:restore,guards:guards,walls:walls,blaster:blaster};
};

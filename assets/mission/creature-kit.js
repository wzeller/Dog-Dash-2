/* Shared cartoon creatures, chase behaviour and a hot/cold water blaster for the frontier realms. */
window.createCreatureKit=function(c){
'use strict';
var T=c.THREE;
function mat(color,opts){return new T.MeshStandardMaterial(Object.assign({color:color,roughness:.8},opts||{}));}
function box(name,size,pos,material,parent){var m=new T.Mesh(new T.BoxGeometry(size[0],size[1],size[2]),material);m.name=name;m.position.set(pos[0],pos[1],pos[2]);m.castShadow=m.receiveShadow=true;(parent||c.scene).add(m);return m;}
var wood=mat(0x776356),orange=mat(0xffa64a),dark=mat(0x172b3d);
// Cartoon zombie with the Moonmist silhouette, tinted per realm.
function zombie(name,x,y,z,skin,coat){
  var g=new T.Group(),feet=[],skinMat=mat(skin),coatMat=mat(coat);g.name=name;
  box('Tattered jacket',[.5,.72,.75],[0,1.05,0],coatMat,g);var head=box('Spooky face',[.58,.6,.6],[.08,1.75,0],skinMat,g);head.rotation.z=.13;
  [-1,1].forEach(function(side){box('Amber eye',[.035,.085,.085],[.385,1.82,side*.17],orange,g);box('Reaching arm',[.85,.16,.18],[.38,1.35,side*.46],skinMat,g);feet.push(box('Boot',[.35,.65,.22],[0,.37,side*.22],wood,g));});
  g.position.set(x,y,z);c.scene.add(g);return {group:g,hp:2,home:{x:x,z:z},feet:feet,phase:(x*.37+z*.11)%6,hit:0,kind:'zombie'};
}
function ghost(name,x,y,z,tint,scale){
  var g=new T.Group(),m=new T.MeshStandardMaterial({color:tint||0xd6dcff,transparent:true,opacity:.62,emissive:0x2f2b55,emissiveIntensity:.6});g.name=name;
  var body=new T.Mesh(new T.SphereGeometry(1,12,8),m);body.scale.set(1,1.5,1);g.add(body);
  [-1,1].forEach(function(s){box('Ghost eye',[.15,.22,.1],[s*.3,.3,.88],dark,g);});
  g.position.set(x,y,z);g.scale.setScalar(scale||1);c.scene.add(g);return {group:g,hp:2,home:{x:x,z:z},phase:(x*.23+z*.17)%6,hit:0,kind:'ghost',material:m};
}
function pup(x,y,z,color){var g=new T.Group(),fur=mat(color);function part(w,h,d,px,py,pz){var m=new T.Mesh(new T.BoxGeometry(w,h,d),fur);m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m;}
  part(1.2,.65,.6,0,.7,0);part(.55,.55,.6,.65,1,0);part(.2,.45,.18,.65,1.35,-.24);part(.2,.45,.18,.65,1.35,.24);
  [-.4,.4].forEach(function(a){[-.22,.22].forEach(function(b){part(.18,.45,.18,a,.25,b);});});
  var tail=part(.55,.16,.16,-.8,.95,0);tail.rotation.z=-.5;g.position.set(x,y,z);c.scene.add(g);return {group:g,tail:tail};}
// Creatures wander near home, hunt a visible ranger on foot, and hurt on contact.
var lastRangedHit=-9,bolts=[];
// a bright bolt from a ranged hunter to the player, so you can see who is hitting you and from where
function bolt(from,to){var b=bolts.find(function(q){return !q.mesh.visible;});if(!b){var m=new T.Mesh(new T.CylinderGeometry(.08,.08,1,6),new T.MeshBasicMaterial({color:0xdfe6ff}));m.visible=false;c.scene.add(m);b={mesh:m,t:0};bolts.push(b);}
  var a=new T.Vector3(from.x,from.y+1,from.z),e=new T.Vector3(to.x,to.y+1,to.z),len=a.distanceTo(e);b.mesh.visible=true;b.t=.25;b.mesh.position.copy(a).add(e).multiplyScalar(.5);b.mesh.scale.set(1,len,1);b.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),e.sub(a).normalize());}
function updateBolts(dt){bolts.forEach(function(b){if(!b.mesh.visible)return;b.t-=dt;if(b.t<=0)b.mesh.visible=false;});}
function chase(z,dt,o){updateBolts(dt);if(z.hp<=0)return;var p=z.group.position,dx=c.P.x-p.x,dz=c.P.z-p.z,d=Math.hypot(dx,dz);z.hit=Math.max(0,z.hit-dt);var base=z.baseScale||1;z.group.scale.setScalar(z.hit>0?base*.9:base);
  var hunting=!o.hidden&&!(c.stealth&&c.stealth())&&c.P.mode==='foot'&&!c.isDown()&&d<o.range&&Math.hypot(c.P.x-z.home.x,c.P.z-z.home.z)<o.leash&&Math.abs(c.P.y-p.y)<5;
  if(hunting){
    // A ranged hunter keeps its distance and ticks damage on a cooldown instead of needing to close to melee range.
    var stopDist=o.ranged?Math.max(1.7,o.range*.4):1.7;
    if(d>stopDist){var q={x:p.x+dx/d*o.speed*dt,z:p.z+dz/d*o.speed*dt};c.collide(q,.45,p.y+.1,p.y+2);if(o.walkable(q.x,q.z)){p.x=q.x;p.z=q.z;}}
    if(o.ranged){z.rangedCool=(z.rangedCool||0)-dt;z.flash=Math.max(0,(z.flash||0)-dt);if(z.rangedCool<=0&&c.clock()-lastRangedHit>1){z.rangedCool=2.5+Math.random()*1.5;lastRangedHit=c.clock();z.flash=.5;bolt(p,c.P);c.damage(1,p,'👻 '+(z.group.name||'A ghost')+' is firing at you — spray it (F) or run!');if(c.sfxShot)c.sfxShot();}
      z.group.traverse(function(m){if(m.material&&m.material.emissive)m.material.emissiveIntensity=z.flash>0?3.5:.6;});}
    else if(d<=1.7)c.damage(1,p);
    z.group.rotation.y=Math.atan2(-dz,dx);
  }
  else{var t=c.clock()*.5+z.phase,hx=z.home.x+Math.sin(t)*2.5,hz=z.home.z+Math.cos(t*.8)*2.5;p.x+=(hx-p.x)*Math.min(1,dt);p.z+=(hz-p.z)*Math.min(1,dt);}
  p.y=o.floor(p.x,p.z)+(z.kind==='ghost'?2+Math.sin(c.clock()*2+z.phase)*.4:Math.abs(Math.sin(c.clock()*5+z.phase))*.04);
  if(z.feet)z.feet.forEach(function(f,i){f.rotation.z=Math.sin(c.clock()*5+i*Math.PI+z.phase)*.22;});}
// A water blaster that can carry hot and cold tanks; effectiveness is decided by the realm.
function blaster(opts){
  var shots=[],puffs=[],cooldown=0,temp=opts.temps[0],g=new T.Group();g.name=opts.name;
  var hot=new T.MeshBasicMaterial({color:0xff9a5a}),cold=new T.MeshBasicMaterial({color:0x74ecff});
  box('Blaster tank',[.3,.28,.3],[0,0,0],orange,g);var nozzle=box('Water nozzle',[.48,.12,.14],[.28,.02,0],cold,g);g.visible=false;c.scene.add(g);
  function color(){return temp==='hot'?hot:cold;}
  function burst(p,m){for(var i=0;i<8;i++){var s=new T.Mesh(new T.SphereGeometry(.12,6,4),m);s.position.copy(p);s.position.y+=1.1;var a=i/8*Math.PI*2;puffs.push({mesh:s,v:new T.Vector3(Math.cos(a)*2,1.5,Math.sin(a)*2),life:.6});c.scene.add(s);}}
  function alive(){return opts.targets().filter(function(t){return t.hp>0;});}
  function shoot(){if(!opts.available()||cooldown>0)return false;cooldown=.36;var aim=c.aim(),start=new T.Vector3(c.P.x,c.P.y+1.25,c.P.z),nearest=null,dist=opts.range||18;
    alive().forEach(function(z){var delta=z.group.position.clone().sub(start);delta.y=0;var d=delta.length();if(d<dist&&d>.01&&delta.clone().normalize().dot(aim)>.65){nearest=z;dist=d;}});
    var dir=nearest?nearest.group.position.clone().add(new T.Vector3(0,1.2,0)).sub(start).normalize():aim.clone();
    var m=new T.Mesh(new T.SphereGeometry(.17,8,6),color());m.scale.set(1.4,1,1);m.position.copy(start).addScaledVector(dir,.6);c.scene.add(m);shots.push({mesh:m,dir:dir,life:.8,temp:temp});return true;}
  function clear(){shots.forEach(function(s){c.scene.remove(s.mesh);s.mesh.geometry.dispose();});shots=[];puffs.forEach(function(p){c.scene.remove(p.mesh);p.mesh.geometry.dispose();});puffs=[];}
  function update(dt){var on=opts.available();g.visible=on;nozzle.material=color();if(on)document.getElementById('t-fire').hidden=false;if(!on){if(shots.length||puffs.length)clear();return;}cooldown=Math.max(0,cooldown-dt);var aim=c.aim();g.position.set(c.P.x+aim.x*.6,c.P.y+1.15,c.P.z+aim.z*.6);g.rotation.y=Math.atan2(-aim.z,aim.x);
    for(var i=shots.length-1;i>=0;i--){var s=shots[i],old=s.mesh.position.clone();s.mesh.position.addScaledVector(s.dir,28*dt);s.life-=dt;var end=s.mesh.position,line=end.clone().sub(old),len=line.lengthSq()||1e-6;
      if(s.life>0)for(var z of alive()){var target=z.group.position.clone().add(new T.Vector3(0,1.2,0)),t=Math.max(0,Math.min(1,target.clone().sub(old).dot(line)/len));if(old.clone().addScaledVector(line,t).distanceTo(target)<.8*(z.baseScale||1)){s.life=0;burst(z.group.position,s.temp==='hot'?hot:cold);if(opts.effective(z,s.temp)){z.hp-=c.power?c.power():1;z.hit=.25;if(!z.hp){z.group.visible=false;c.chime();if(opts.onDefeat)opts.onDefeat(z);}}else if(opts.onWrong)opts.onWrong(z,s.temp);break;}}
      if(s.life<=0){c.scene.remove(s.mesh);s.mesh.geometry.dispose();shots.splice(i,1);}}
    for(var i=puffs.length-1;i>=0;i--){var p=puffs[i];p.life-=dt;p.mesh.position.addScaledVector(p.v,dt);p.mesh.scale.setScalar(Math.max(.01,p.life*2));if(p.life<=0){c.scene.remove(p.mesh);p.mesh.geometry.dispose();puffs.splice(i,1);}}}
  return {shoot:shoot,update:update,clear:clear,temp:function(){return temp;},swap:function(){if(opts.temps.length<2)return false;temp=temp===opts.temps[0]?opts.temps[1]:opts.temps[0];nozzle.material=color();return true;},setTemp:function(t){if(opts.temps.indexOf(t)>=0)temp=t;},group:g};
}
// Many identical parts become one draw call; items carry a world matrix or x/y/z (+ry/rz, scale, color).
function instanced(name,geometry,material,items,parent){var m=new T.InstancedMesh(geometry,material,items.length),mat4=new T.Matrix4(),tmp=new T.Matrix4();
  items.forEach(function(it,i){if(it.matrix)mat4.copy(it.matrix);else{mat4.makeTranslation(it.x,it.y,it.z);if(it.ry)mat4.multiply(tmp.makeRotationY(it.ry));if(it.rz)mat4.multiply(tmp.makeRotationZ(it.rz));if(it.sx!==undefined)mat4.multiply(tmp.makeScale(it.sx,it.sy,it.sz));}m.setMatrixAt(i,mat4);if(it.color!==undefined)m.setColorAt(i,new T.Color(it.color));});
  m.name=name;m.castShadow=m.receiveShadow=true;
  // a bounding sphere that covers every instance (the default is the unit geometry at the origin, which culls wrongly); movers set their own
  if(items.length&&items.every(function(it){return !it.matrix&&isFinite(it.x)&&isFinite(it.y)&&isFinite(it.z);})){var cx=0,cy=0,cz=0;items.forEach(function(it){cx+=it.x;cy+=it.y;cz+=it.z;});cx/=items.length;cy/=items.length;cz/=items.length;var r=0;items.forEach(function(it){var ext=Math.hypot(it.sx||1,it.sy||1,it.sz||1)+2;r=Math.max(r,Math.hypot(it.x-cx,it.y-cy,it.z-cz)+ext);});m.geometry.boundingSphere=new T.Sphere(new T.Vector3(cx,cy,cz),r);}
  (parent||c.scene).add(m);return m;}
// A building part placed inside a rotated structure: origin, yaw, local offset, then its own roll.
function placed(x,y,z,ry,ox,oy,oz,rz){var m=new T.Matrix4().makeTranslation(x,y,z),t=new T.Matrix4();m.multiply(t.makeRotationY(ry||0)).multiply(t.makeTranslation(ox,oy,oz));if(rz)m.multiply(t.makeRotationZ(rz));return m;}
// NPC rangers carry visor lights; scenery rangers drop them so shaders stay cheap.
function unlit(group){var lights=[];group.traverse(function(o){if(o.isLight)lights.push(o);});lights.forEach(function(l){l.parent.remove(l);});return group;}
function bombList(list,p,r){var n=0;list.forEach(function(z){if(z.hp>0&&Math.hypot(z.group.position.x-p.x,z.group.position.z-p.z)<r&&Math.abs(z.group.position.y-p.y)<18){z.hp=0;z.group.visible=false;n++;}});return n;}
function restoreHp(list,saved,max){if(!Array.isArray(saved)||saved.length!==list.length)return;list.forEach(function(z,i){z.hp=Math.max(0,Math.min(max,Number(saved[i])||0));z.group.visible=z.hp>0;});}
return {mat:mat,box:box,zombie:zombie,ghost:ghost,pup:pup,chase:chase,blaster:blaster,restoreHp:restoreHp,bombList:bombList,instanced:instanced,placed:placed,unlit:unlit};
};

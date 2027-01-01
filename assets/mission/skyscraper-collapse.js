/* Skyscrapers you can bring down — dictated through the bug box from a helicopter over Pebble Heights: "can we bomb down any building
   anywhere with the bomber helicopter". Houses, walls and small buildings already flatten; the twenty Pebble Heights towers didn't
   (they hold lifts, floors and rooms). Now each tower takes damage from big blasts — two bomber-helicopter bombs, a few tank shells
   or a string of cannon shots — and comes crashing down in a cloud of dust: its walls, floors, rooms, lift and colliders go, and
   anyone inside is thrown clear into the street. Two minutes later the builders have put it back. Created last. */
window.createSkyscraperCollapse=function(c,mega){
'use strict';
var T=c.THREE,P=c.P,HP=30,REBUILD=120,list=[],dust=[];
var dustMat=new T.MeshBasicMaterial({color:0xb8ab92,transparent:true,opacity:.7});
for(var i=0;i<14;i++){var d=new T.Mesh(new T.SphereGeometry(1,8,6),dustMat.clone());d.visible=false;c.scene.add(d);dust.push({mesh:d,t:0,live:false});}
(mega&&mega.towers||[]).forEach(function(t){var w=(t.w||28)/2,d=(t.d||28)/2;list.push({t:t,name:t.name||'The tower',x1:t.x-w-.6,x2:t.x+w+.6,z1:t.z-d-.6,z2:t.z+d+.6,top:(window.MEGA_CITY.y||8)+(t.floors||10)*((window.MEGA_CITY.towers&&window.MEGA_CITY.towers.fh)||4)+4,hp:HP,down:false,timer:0,saved:null});});
function inside(o,b){return o.x>b.x1&&o.x<b.x2&&o.z>b.z1&&o.z<b.z2;}
function boxIn(b,k){var cx=(k.x1+k.x2)/2,cz=(k.z1+k.z2)/2;return cx>b.x1&&cx<b.x2&&cz>b.z1&&cz<b.z2;}
function vehicleGroups(){var s=new Set();for(var k in c.V){var v=c.V[k];if(v&&v.obj&&v.obj.group)s.add(v.obj.group);}return s;}
function collapse(b){if(b.down)return;b.down=true;b.timer=REBUILD;var saved={objs:[],inst:[],cols:[],plats:[]},veh=vehicleGroups(),tmp=new T.Vector3(),m4=new T.Matrix4();
  c.scene.children.forEach(function(o){if(!o.visible||veh.has(o)||o===c.player.group)return;if(o.isInstancedMesh){if(!/^(Tower|Room|Lift|Lobby)/.test(o.name||''))return;for(var i=0;i<o.count;i++){o.getMatrixAt(i,m4);tmp.setFromMatrixPosition(m4);if(tmp.x>b.x1&&tmp.x<b.x2&&tmp.z>b.z1&&tmp.z<b.z2&&m4.elements[0]!==0){saved.inst.push({mesh:o,i:i,m:m4.clone()});var z=m4.clone();z.makeScale(0,0,0);z.setPosition(tmp);o.setMatrixAt(i,z);}}o.instanceMatrix.needsUpdate=true;return;}
    tmp.copy(o.position);if(o.isMesh||o.isGroup){if(inside(tmp,b)&&tmp.y<b.top+2){o.visible=false;saved.objs.push(o);}}});
  for(var i=c.colliders.length-1;i>=0;i--){var k=c.colliders[i];var fx=k.frame?k.frame.position:null;if(fx?inside(fx,b):boxIn(b,k)){if(!fx&&k.y2<(window.MEGA_CITY.y||8)+.3)continue;saved.cols.push(k);c.colliders.splice(i,1);}}
  for(var i=c.platforms.length-1;i>=0;i--){var p=c.platforms[i];if(p.x1<-1e8)continue;var fx2=p.frame?p.frame.position:null;if(fx2?inside(fx2,b):boxIn(b,p)){saved.plats.push(p);c.platforms.splice(i,1);}}
  b.saved=saved;var gy=window.MEGA_CITY.y||8;
  // anyone inside or on top is thrown clear into the street to the south
  if(P.mode==='foot'&&!P.vehicle&&P.x>b.x1-1&&P.x<b.x2+1&&P.z>b.z1-1&&P.z<b.z2+1){P.x=(b.x1+b.x2)/2;P.z=b.z2+6;P.y=gy;c.player.group.position.set(P.x,P.y,P.z);}
  for(var k2=0;k2<dust.length;k2++){var dd=dust[k2];dd.live=true;dd.t=-k2*.05;dd.mesh.visible=true;dd.mesh.position.set(b.x1+Math.random()*(b.x2-b.x1),gy+2+Math.random()*(b.top-gy)*.6,b.z1+Math.random()*(b.z2-b.z1));dd.mesh.scale.setScalar(2);dd.mesh.material.opacity=.7;}
  if(c.sfxBoom){c.sfxBoom();setTimeout(function(){c.sfxBoom();},250);setTimeout(function(){c.sfxBoom();},600);}c.message('🏢 '+b.name+' comes crashing down! The builders will have it back in two minutes.',4500);}
function rebuild(b){var s=b.saved;if(!s)return;s.objs.forEach(function(o){o.visible=true;});s.inst.forEach(function(q){q.mesh.setMatrixAt(q.i,q.m);q.mesh.instanceMatrix.needsUpdate=true;});s.cols.forEach(function(k){c.colliders.push(k);});s.plats.forEach(function(p){c.platforms.push(p);});b.saved=null;b.down=false;b.hp=HP;
  if(P.x>b.x1&&P.x<b.x2&&P.z>b.z1&&P.z<b.z2&&!P.vehicle){P.x=(b.x1+b.x2)/2;P.z=b.z2+6;P.y=window.MEGA_CITY.y||8;c.player.group.position.set(P.x,P.y,P.z);}if(Math.hypot(P.x-(b.x1+b.x2)/2,P.z-(b.z1+b.z2)/2)<400)c.message('🏗️ '+b.name+' has been rebuilt.',2500);}
function bomb(p,r){if(r<3)return;list.forEach(function(b){if(b.down)return;var dx=Math.max(b.x1-p.x,0,p.x-b.x2),dz=Math.max(b.z1-p.z,0,p.z-b.z2);if(Math.hypot(dx,dz)>r+2||p.y>b.top+r)return;b.hp-=r;if(b.hp<=0)collapse(b);});}
function update(dt){list.forEach(function(b){if(b.down){b.timer-=dt;if(b.timer<=0)rebuild(b);}});dust.forEach(function(d){if(!d.live)return;d.t+=dt;if(d.t<0)return;d.mesh.scale.setScalar(2+d.t*9);d.mesh.position.y+=dt*3;d.mesh.material.opacity=Math.max(0,.7-d.t*.35);if(d.t>2){d.live=false;d.mesh.visible=false;}});}
return {bomb:bomb,update:update,towers:list,collapse:collapse,rebuild:rebuild};
};

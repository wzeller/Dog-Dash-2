/* The Pebble Cove Monorail: an underground line linking the islands. A kiosk on each island leads down to a station; board the car, pick a
   destination, ride the tunnel and climb out on the far island. The stations and tunnel live far away under the sea and are shown only while
   you are inside them, the same trick the dungeon planets use. */
window.MONORAIL={hub:{x:-2500,y:150,z:-2300},stations:[
 {id:'home',name:'Home Base',x:-26,z:-20},{id:'boardwalk',name:'Boardwalk',x:170,z:-100},{id:'colossus',name:'Colossus Harbor',x:330,z:1030},{id:'deathtrap',name:'Death Trap Landing',x:-712,z:906},
 {id:'verdant',name:'Verdant Isle',x:-800,z:1184},{id:'mammoth',name:'Mammoth Village',x:-1050,z:420},{id:'alliance',name:'Alliance Isle',x:1380,z:-680}]};
window.createMonorail=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,M=window.MONORAIL,HUB=M.hub,ST=M.stations,inside=-1,riding=null,pending=false,introShown=false;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
var steel=K.mat(0x8a929c,{metalness:.5,roughness:.4}),dark=K.mat(0x1d2a3a),tile=new T.MeshStandardMaterial({color:lin(0xd8dde3),roughness:.8}),tileDk=new T.MeshStandardMaterial({color:lin(0x5a6470),roughness:.9}),glassMat=new T.MeshStandardMaterial({color:0x9fd8ea,transparent:true,opacity:.3,metalness:.4,roughness:.15,depthWrite:false}),lampMat=new T.MeshStandardMaterial({color:0xfff6e0,emissive:0xffe8b0,emissiveIntensity:1.5}),teal=new T.MeshStandardMaterial({color:0x3ea8c8,emissive:0x1f7a90,emissiveIntensity:.6}),ringMat=new T.MeshBasicMaterial({color:0x4fc3c8});
function box(name,x,y,z,w,h,d,m,parent,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
// ── Surface kiosks: a glass-roofed entrance with a sign and a lit stairwell mouth. ──
ST.forEach(function(s){var y=c.terrainH(s.x,s.z);s.y=y;var g=new T.Group();g.position.set(s.x,y,s.z);c.scene.add(g);
  K.box('Monorail kiosk floor',[7,.2,5],[0,.1,0],tileDk,g);[-1,1].forEach(function(k){K.box('Kiosk post',[.25,3.2,.25],[k*3,1.7,2.2],steel,g);K.box('Kiosk post',[.25,3.2,.25],[k*3,1.7,-2.2],steel,g);});
  K.box('Kiosk roof',[7.4,.18,5.4],[0,3.4,0],glassMat,g);K.box('Kiosk roof beam',[7.4,.14,.3],[0,3.3,0],steel,g);
  var mouth=K.box('Stairwell mouth',[2.6,.1,2.4],[0,.22,0],dark,g);K.box('Stairwell glow',[2.2,.04,2],[0,.27,0],teal,g);
  K.box('Kiosk sign',[3.4,.9,.12],[0,2.6,-2.3],K.mat(0x1f3550),g);
  window.createHarborSign(c,'MONORAIL · '+s.name+' · E to go down',s.x+5,s.z+3.5,{width:5});
  c.colliders.push({x1:s.x-3.2,x2:s.x-2.8,y1:y,y2:y+3.2,z1:s.z-2.4,z2:s.z+2.4});c.colliders.push({x1:s.x+2.8,x2:s.x+3.2,y1:y,y2:y+3.2,z1:s.z-2.4,z2:s.z+2.4});});
// ── Underground stations in a row at the hub, each a tiled hall with a platform beside the guideway; one car serves them all. ──
var group=new T.Group();group.visible=false;c.scene.add(group);var W=34,D=16,H=6,fy=HUB.y;
var rooms=ST.map(function(s,i){var cx=HUB.x+i*60,cz=HUB.z;s.room={x:cx,z:cz};
  box('Station floor',cx,fy-.1,cz+3,W,.2,D-6,tile,group);box('Guideway bed',cx,fy-1.2,cz-5,W,.2,6.4,tileDk,group);box('Guideway wall',cx,fy-.7,cz-7.9,W,1.2,.2,tileDk,group);box('Station ceiling',cx,fy+H+.1,cz,W,.2,D,tileDk,group);
  box('Station wall',cx,fy+H/2,cz+D/2,W,H,.3,tile,group,true);box('Station wall',cx,fy+H/2,cz-D/2,W,H,.3,tile,group,true);box('Station wall',cx-W/2,fy+H/2,cz,.3,H,D,tile,group,true);box('Station wall',cx+W/2,fy+H/2,cz,.3,H,D,tile,group,true);
  c.platforms.push({x1:cx-W/2,x2:cx+W/2,z1:cz-1,z2:cz+D/2,yAt:function(){return fy;}});c.colliders.push({x1:cx-W/2,x2:cx+W/2,y1:fy-1.5,y2:fy-.2,z1:cz-2.1,z2:cz-1.7});
  box('Platform edge',cx,fy-.02,cz-1.6,W,.06,.5,K.mat(0xf2c94c),group);box('Guide beam',cx,fy-.6,cz-5,W,.5,.9,steel,group);
  for(var k=-2;k<=2;k++){box('Station lamp',cx+k*7,fy+H-.1,cz+2,2.4,.12,.5,lampMat,group);box('Tunnel lamp',cx+k*7,fy+H-.1,cz-5,1.2,.1,.4,lampMat,group);}
  [-1,1].forEach(function(k){box('Bench',cx+k*8,fy+.45,cz+6,3,.1,.9,K.mat(0x6b4c3b),group);box('Bench leg',cx+k*8-1.3,fy+.2,cz+6,.12,.4,.8,dark,group);box('Bench leg',cx+k*8+1.3,fy+.2,cz+6,.12,.4,.8,dark,group);});
  box('Station name board',cx,fy+3.2,cz+D/2-.2,8,1.2,.1,K.mat(0x1f3550),group);box('Line map',cx-12,fy+2.4,cz+D/2-.2,4,2.2,.1,K.mat(0xf2f2ee),group);for(var j=0;j<ST.length;j++)box('Map stop',cx-13.5+j*.5,fy+2.4,cz+D/2-.3,.2,.2,.05,j===i?K.mat(0xff6b35):teal,group);
  var exitRing=new T.Mesh(new T.TorusGeometry(1.4,.12,8,30),ringMat);exitRing.position.set(cx+12,fy+2.2,cz+5);group.add(exitRing);box('Exit stair',cx+12,fy+.5,cz+6.5,3,1,2,tileDk,group);box('Exit sign',cx+12,fy+4,cz+7.6,3,.6,.1,K.mat(0x3fa04a),group);
  return {s:s,cx:cx,cz:cz,exitRing:exitRing};});
// the tunnel: a long tube south of the stations with light rings streaming past during a ride
var TUN={x:HUB.x+180,z:HUB.z-90,len:420};var tube=new T.Mesh(new T.CylinderGeometry(4.2,4.2,TUN.len,18,1,true),new T.MeshStandardMaterial({color:lin(0x2a3038),roughness:1,side:T.BackSide}));tube.rotation.z=Math.PI/2;tube.position.set(TUN.x,fy+2,TUN.z);group.add(tube);
[-1,1].forEach(function(e){var cap=new T.Mesh(new T.CircleGeometry(4.2,18),new T.MeshStandardMaterial({color:lin(0x14181e),roughness:1,side:T.DoubleSide}));cap.rotation.y=Math.PI/2;cap.position.set(TUN.x+e*TUN.len/2,fy+2,TUN.z);group.add(cap);});
var rings=[];for(var i=0;i<14;i++){var r=new T.Mesh(new T.TorusGeometry(3.9,.08,6,24),ringMat.clone());r.rotation.y=Math.PI/2;r.position.set(TUN.x-TUN.len/2+i*30,fy+2,TUN.z);group.add(r);rings.push(r);}
box('Tunnel bed',TUN.x,fy-1.2,TUN.z,TUN.len,.2,4,tileDk,group);box('Tunnel beam',TUN.x,fy-.6,TUN.z,TUN.len,.5,.9,steel,group);
// the car
var car=new T.Group();group.add(car);var body=new T.MeshStandardMaterial({color:lin(0xf4f6f8),roughness:.4,metalness:.1});
K.box('Car body',[11,2.6,2.6],[0,1.5,0],body,car);K.box('Car roof',[11.2,.2,2.8],[0,2.9,0],teal,car);K.box('Car skirt',[11.2,.5,2.9],[0,.3,0],K.mat(0x3ea8c8),car);K.box('Car window',[8.6,1,2.7],[0,1.9,0],glassMat,car);
var nose=K.box('Car nose',[1.6,2,2.2],[6.2,1.5,0],body,car);nose.rotation.y=.001;K.box('Headlight',[.2,.3,1.4],[7,1.2,0],lampMat,car);K.box('Car tail',[1.2,2,2.2],[-6,1.5,0],body,car);
[-3,0,3].forEach(function(x){K.box('Car seat',[1.2,.5,.6],[x,.75,.9],K.mat(0x3ea8c8),car);K.box('Car seat',[1.2,.5,.6],[x,.75,-.9],K.mat(0x3ea8c8),car);});K.box('Car door frame',[2,2.4,.1],[1.5,1.4,1.34],steel,car);
K.box('Car floor',[11,.2,2.6],[0,.1,0],tileDk,car);
function carAt(room){car.position.set(room.cx,fy-.7,room.cz-5);car.rotation.set(0,0,0);}
// ── Entering, boarding, riding, leaving. ──
function move(x,y,z,face){c.travel(x,z,face);P.y=y;c.player.group.position.set(x,y,z);}
function enter(i){inside=i;group.visible=true;var r=rooms[i];carAt(r);rooms.forEach(function(q){q.exitRing.visible=true;});move(r.cx+12,fy,r.cz+4,{x:r.cx,z:r.cz-5});c.message('Monorail station: '+ST[i].name+'. The car is waiting — E at its door to pick a destination; the stairs by the green sign go back up.',6000);}
function leave(){var s=ST[inside];inside=-1;riding=null;group.visible=false;dlg.close&&dlg.open&&dlg.close();move(s.x+4,s.y,s.z,{x:s.x+30,z:s.z});c.message('Back on the surface at '+s.name+'.',3000);}
var dlg=document.createElement('dialog');dlg.id='monorail-dialog';dlg.style.cssText='width:min(420px,92vw);padding:18px 20px;border:1px solid #86cdbd;border-radius:16px;background:#142f3ef2;color:#effaf6;font:14px "Instrument Sans",sans-serif';document.body.appendChild(dlg);
function openPicker(){dlg.innerHTML='<div style="font:800 20px Kanit,sans-serif;text-transform:uppercase;margin-bottom:8px">Monorail · choose a destination</div>'+ST.map(function(s,j){return j===inside?'':'<button data-st="'+j+'" style="display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border-radius:10px;border:1px solid #97dbc7;background:#245c55;color:#fff;cursor:pointer;font:inherit"><b>'+s.name+'</b></button>';}).join('')+'<p style="margin:10px 0 0"><button id="mono-cancel" style="padding:7px 12px;border-radius:8px;border:1px solid #4a6a66;background:#1b3338;color:#fff;cursor:pointer">Stay here</button></p>';
  dlg.querySelectorAll('[data-st]').forEach(function(b){b.addEventListener('click',function(){dlg.close();ride(Number(b.dataset.st));});});dlg.querySelector('#mono-cancel').addEventListener('click',function(){dlg.close();});if(document.pointerLockElement)document.exitPointerLock();dlg.showModal();}
function ride(to){var from=inside;riding={from:from,to:to,t:0,dur:9};car.position.set(TUN.x-TUN.len/2+8,fy-.7,TUN.z);c.setView(true,true);c.message('Doors closing. Next stop: '+ST[to].name+'.',2500);c.chime();}
function nearCar(){if(inside<0)return false;var r=rooms[inside];return P.mode==='foot'&&Math.abs(P.x-(r.cx+1.5))<3&&Math.abs(P.z-(r.cz-1))<2.6;}
function nearExit(){if(inside<0)return false;var r=rooms[inside];return P.mode==='foot'&&Math.hypot(P.x-(r.cx+12),P.z-(r.cz+5))<2.6;}
function kioskNear(){if(P.mode!=='foot')return -1;for(var i=0;i<ST.length;i++){var s=ST[i];if(Math.hypot(P.x-s.x,P.z-s.z)<3.2&&Math.abs(P.y-s.y)<3)return i;}return -1;}
function action(){if(riding)return null;if(inside<0){var k=kioskNear();return k>=0?{text:'E · Take the monorail down ('+ST[k].name+' station)',run:function(){enter(k);}}:null;}
  if(nearCar())return {text:'E · Board the monorail',run:openPicker};if(nearExit())return {text:'E · Take the stairs up to '+ST[inside].name,run:leave};return null;}
function update(dt){var now=c.clock();
  if(inside<0){if(!introShown&&kioskNear()>=0){introShown=true;c.message('A monorail kiosk. Stairs lead down to a line that links every big island.',4000);}return;}
  rooms.forEach(function(r){r.exitRing.rotation.y+=dt;});
  if(riding){riding.t+=dt;var k=Math.min(1,riding.t/riding.dur),ease=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,x=TUN.x-TUN.len/2+8+ease*(TUN.len-16);car.position.set(x,fy-.7,TUN.z);
    rings.forEach(function(r,i){r.material.opacity=1;r.position.x=TUN.x-TUN.len/2+((i*30+now*30)%TUN.len);});
    P.x=car.position.x-1;P.z=car.position.z+.2;P.y=fy-.6;c.player.group.position.set(P.x,P.y,P.z);c.player.group.rotation.y=0;
    if(k>=1){var to=riding.to;riding=null;inside=to;var r=rooms[to];carAt(r);move(r.cx+1.5,fy,r.cz+.5,{x:r.cx+12,z:r.cz+5});c.message('Arrived: '+ST[to].name+'. Stairs up by the green sign.',3600);c.chime();}
    return;}
  if(P.y<fy-3||Math.abs(P.x-rooms[inside].cx)>W||Math.abs(P.z-rooms[inside].cz)>D){var r2=rooms[inside];move(r2.cx+12,fy,r2.cz+4,{x:r2.cx,z:r2.cz-5});}}
function hud(){var a=action(),el=document.getElementById('interaction');if(inside<0&&kioskNear()<0)return false;document.getElementById('journey-title').textContent=inside<0?'Monorail kiosk':'Monorail · '+ST[inside].name+' station';document.getElementById('bearing-label').textContent=riding?'Riding to '+ST[riding.to].name:inside<0?'E to go down to the platform':'Board the car to travel, or take the stairs up';document.getElementById('friend-mood').textContent=ST.map(function(s){return s.name;}).join(' · ');document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:'';el.hidden=!a;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},inside:function(){return inside>=0;},riding:function(){return !!riding;},enter:enter,leave:leave,ride:ride,station:function(){return inside;},stations:ST,rooms:rooms,car:car,
  save:function(){return {inside:inside};},restore:function(s){if(!s)return;pending=typeof s.inside==='number'&&s.inside>=0?s.inside:false;},resume:function(){if(pending===false)return;var i=pending;pending=false;enter(i);},
  checkpoint:function(){if(inside<0)return null;var r=rooms[inside];return {x:r.cx+12,y:fy,z:r.cz+4};}};
};

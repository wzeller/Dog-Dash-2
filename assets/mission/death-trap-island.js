/* Death Trap Island: a desert pyramid whose trap drops you into a lava world guarded by zombies. */
window.DEATH_TRAP={x:-700,z:800,r:150,landing:{x:-700,z:900},lava:{x:-1700,z:-600,y:30,size:180}};   /* moved north of Mammoth Isle: its old spot over the sea is Pebble Heights' park now */
window.deathTrapHeight=function(x,z,fbm){
  var D=window.DEATH_TRAP,dx=(x-D.x)/D.r,dz=(z-D.z)/D.r,r=Math.hypot(dx,dz);
  function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  if(r>1.18)return -14;
  var edge=1-smooth(.78,1.05,r),h=-12+edge*(16+fbm(x*.02+3,z*.02+9,3)*10);
  var pad=1-smooth(40,58,Math.hypot(x-D.x,z-D.z));h=h*(1-pad)+8*pad;
  var landing=1-smooth(16,30,Math.hypot(x-D.landing.x,z-D.landing.z));h=h*(1-landing)+5*landing;
  var t=Math.max(0,Math.min(1,(z-845)/55)),road=1-smooth(4,12,Math.abs(x-D.x))*(z>845&&z<900?1:0);
  if(z>=845&&z<=900)h=h*(1-road)+(8-3*t)*road;
  return h;
};
window.createDeathTrapIsland=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,D=window.DEATH_TRAP,L=D.lava,lava=false,weapon=false,cloak=false,escaped=false,zombies=[],pools=[];
var sand=K.mat(0xd9c08a),stone=K.mat(0x9b7d5c),darkStone=K.mat(0x5e4a3a),basalt=K.mat(0x17121a),ember=K.mat(0x3a1c1c),gold=K.mat(0xf1c15e,{metalness:.5,roughness:.35});
var glow=new T.MeshStandardMaterial({color:0x3a0800,emissive:0xd8320a,emissiveIntensity:.75,roughness:1}),trapMat=new T.MeshStandardMaterial({color:0xff3b2a,emissive:0xff2a1a,emissiveIntensity:.8});
function box(name,x,y,z,w,h,d,m,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function ring(name,x,y,z,r,color){var o=new T.Mesh(new T.TorusGeometry(r,.16,8,40),new T.MeshBasicMaterial({color:color}));o.name=name;o.position.set(x,y,z);c.scene.add(o);return o;}
function move(x,y,z){c.travel(x,z);P.y=y;c.player.group.position.set(x,y,z);}
function near(x,z,r,y){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r&&(y===undefined||Math.abs(P.y-y)<4);}
// Desert island mesh with its own vertex colours.
var geo=new T.PlaneGeometry(380,380,96,96);geo.rotateX(-Math.PI/2);geo.translate(D.x,0,D.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),color=new T.Color();
for(var i=0;i<pos.count;i++)pos.setY(i,c.terrainH(pos.getX(i),pos.getZ(i)));geo.computeVertexNormals();
for(var i=0;i<pos.count;i++){var y=pos.getY(i);color.setHex(y<2?0xe2d3a2:y>18?0xb08a5e:0xd9c08a).convertSRGBToLinear();colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;}
geo.setAttribute('color',new T.BufferAttribute(colors,3));var land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));land.name='Death Trap Island';land.receiveShadow=true;c.scene.add(land);
window.createHarborSign(c,'Death Trap Island',D.landing.x+7,D.landing.z,{width:5});
window.createHarborSign(c,'DEATH TRAP INSIDE · ENTER IF YOU DARE',D.x+9,838,{width:7});
box('Landing dock',D.landing.x,4.9,D.landing.z+18,8,.3,26,K.mat(0x8d6c4c));c.platforms.push({x1:D.landing.x-4,x2:D.landing.x+4,z1:D.landing.z+5,z2:D.landing.z+31,yAt:function(){return 5.05;}});
[[-760,760],[-640,770],[-655,860],[-750,865],[-700,730]].forEach(function(p,i){var h=6+i*1.5,y=c.terrainH(p[0],p[1]);var spire=new T.Mesh(new T.ConeGeometry(3,h,6),darkStone);spire.position.set(p[0],y+h/2,p[1]);spire.castShadow=true;c.scene.add(spire);});
// Stepped pyramid: the ground tier is hollow, with a south corridor into the trap chamber.
var base=8;
[[D.x,780.5,60,21],[D.x-19.5,810.5,21,39],[D.x+19.5,810.5,21,39],[D.x-5.5,819.5,7,21],[D.x+5.5,819.5,7,21]].forEach(function(q){box('Pyramid tier',q[0],base+3,q[1],q[2],6,q[3],stone,true);});
for(var k=1;k<5;k++){var w=60-12*k;box('Pyramid tier',D.x,base+6*k+3,D.z,w,6,w,k%2?darkStone:stone,true);}
var cap=new T.Mesh(new T.ConeGeometry(6,5,4),gold);cap.position.set(D.x,base+32.5,D.z);cap.rotation.y=Math.PI/4;c.scene.add(cap);
var flame=new T.MeshStandardMaterial({color:0xff9a4a,emissive:0xff7a2a,emissiveIntensity:1.6});[[D.x-7,793],[D.x+7,793],[D.x-7,807],[D.x+7,807]].forEach(function(p){box('Chamber torch',p[0],base+1.4,p[1],.3,2.8,.3,ember);box('Torch flame',p[0],base+3,p[1],.5,.5,.5,flame);});
var trap=box('Death trap tile',D.x,base+.03,D.z,5,.06,5,trapMat);
var trapLight=new T.PointLight(0xff3020,1.2,14);trapLight.position.set(D.x,base+1.5,D.z);c.scene.add(trapLight);
// Lava world: a basalt shelf far from ordinary travel, ringed by glowing pools.
box('Lava world shelf',L.x,L.y-5,L.z,L.size,10,L.size,basalt);c.platforms.push({x1:L.x-L.size/2,x2:L.x+L.size/2,z1:L.z-L.size/2,z2:L.z+L.size/2,yAt:function(){return L.y;}});
var lavaLight=new T.HemisphereLight(0xff8a4a,0x3a1410,0);c.scene.add(lavaLight);
[[-40,-40,9],[-10,-55,7],[25,-30,10],[55,-60,8],[-55,20,8],[0,10,12],[40,25,9],[-25,60,10],[30,65,8],[70,10,7]].forEach(function(q){var m=new T.Mesh(new T.CircleGeometry(q[2],28),glow);m.rotation.x=-Math.PI/2;m.position.set(L.x+q[0],L.y+.03,L.z+q[1]);c.scene.add(m);pools.push({x:L.x+q[0],z:L.z+q[1],r:q[2]});});
[[-30,-20],[15,-15],[-15,30],[45,-5],[20,45],[-50,50],[60,40],[-60,-60],[5,-70],[70,-35]].forEach(function(q,i){box('Basalt pillar',L.x+q[0],L.y+4.5,L.z+q[1],6+(i%3),9,6+((i+1)%3),i%2?ember:basalt,true);});
var arrival={x:L.x-70,z:L.z+30},exit=ring('Lava exit portal',L.x-70,L.y+3,L.z-30,2.6,0xc191ff);window.createHarborSign(c,'Warded exit',L.x-70,L.z-24,{height:L.y+2.2,width:4,post:false});
box('Coolant blaster rack',L.x-64,L.y+.6,L.z+30,2.4,1.2,1.2,darkStone);box('Coolant blaster',L.x-64,L.y+1.45,L.z+30,1.8,.4,.4,K.mat(0x74ecff));
[[-40,-5],[-20,-40],[-5,25],[10,-50],[30,-45],[35,10],[50,-20],[-45,45],[10,60],[60,60],[75,-10],[-70,-70]].forEach(function(q,i){zombies.push(K.zombie('Lava zombie '+(i+1),L.x+q[0],L.y,L.z+q[1],0x9a6b5a,0x3a2a2a));});
// The giant zombie Gnardog master dozes in cycles; steal the cloak while it sleeps.
var master=c.buildGnardog({color:0x556b4f,dark:0x2e3a2c,scale:2.4,light:false});master.group.position.set(L.x+72,L.y,L.z+2);master.group.rotation.y=Math.PI;c.scene.add(master.group);
var masterLight=null;
var cloakOnMaster=new T.Mesh(new T.ConeGeometry(1.4,2.6,20,1,true),new T.MeshStandardMaterial({color:0xa6b0ff,metalness:.7,roughness:.2,side:T.DoubleSide}));cloakOnMaster.name='Invisibility cloak';cloakOnMaster.position.set(-.6,4.4,0);master.group.add(cloakOnMaster);
var cloakWorn=new T.Mesh(new T.ConeGeometry(.55,1.5,16,1,true),new T.MeshStandardMaterial({color:0xb8baff,transparent:true,opacity:.23,side:T.DoubleSide}));cloakWorn.position.set(0,1,0);cloakWorn.visible=false;c.player.group.add(cloakWorn);
function sleeping(){return (c.clock()%15)<8.5;}
function onShelf(x,z){return Math.abs(x-L.x)<L.size/2-1&&Math.abs(z-L.z)<L.size/2-1;}
var blaster=K.blaster({name:'Coolant blaster',temps:['cold'],targets:function(){return zombies;},available:function(){return lava&&weapon&&P.mode==='foot'&&!c.isDown()&&!c.gunFree();},effective:function(){return true;}});
function nearby(){return Math.hypot(P.x-D.x,P.z-D.z)<D.r*1.1;}
function insidePyramid(){return !lava&&Math.abs(P.x-D.x)<30&&Math.abs(P.z-D.z)<30&&P.y<base+7;}
function fall(){lava=true;weapon=false;cloak=false;cloakOnMaster.visible=true;move(arrival.x,L.y,arrival.z);c.message('The floor gives way! You land in a lava world full of zombies. Grab the coolant blaster and find a way out.',7000);}
function action(){if(P.mode!=='foot')return null;
  if(lava){
    if(!weapon&&near(L.x-64,L.z+30,4,L.y))return {text:'E · Take the coolant blaster',run:function(){weapon=true;c.chime();c.message('Coolant blaster equipped. F fires cold water; two hits stop a lava zombie.',5000);}};
    if(!cloak&&near(master.group.position.x,master.group.position.z,7,L.y))return sleeping()?{text:'E · Steal the invisibility cloak',run:function(){if(!sleeping()){c.message('Too late — the master is awake. Hide behind the rocks until it dozes off.',3500);return;}cloak=true;cloakOnMaster.visible=false;c.chime();c.message('You stole the invisibility cloak! Zombies and the master can no longer see you. Run to the warded exit portal.',6500);}}:{text:'E · Wait until the master sleeps',run:function(){c.message('Its eyes are open! Hide behind the pillars until the glow dims, then sneak in.',3500);}};
    if(near(L.x-70,L.z-30,4,L.y))return {text:cloak?'E · Escape through the exit portal':'E · Inspect the warded portal',run:function(){if(!cloak){c.message('A silver ward blocks the portal. Only the master’s invisibility cloak can pass it.',4000);return;}escaped=true;lava=false;cloakWorn.visible=false;move(D.x,base,838);c.heal(5);c.chime();c.message('You escaped the lava world! The pyramid trap has been sprung, but the island is yours to explore.',6500);}};
    return null;}
  return null;}
function update(dt){
  trapMat.emissiveIntensity=.6+Math.sin(c.clock()*4)*.3;trapLight.intensity=.8+Math.sin(c.clock()*4)*.5;
  if(!lava&&P.mode==='foot'&&Math.abs(P.x-D.x)<2.5&&Math.abs(P.z-D.z)<2.5&&Math.abs(P.y-base)<1.5){if(c.gate&&!c.gate('deathtrap'))c.gateHint('deathtrap');else fall();}
  lavaLight.intensity=lava?.9:0;cloakWorn.visible=lava&&cloak;blaster.update(dt);
  if(!lava)return;
  if(P.y<L.y-4){move(arrival.x,L.y,arrival.z);c.message('You tumble off the shelf and scramble back to the arrival ledge.',3000);}
  pools.forEach(function(p){if(P.mode==='foot'&&!c.isDown()&&Math.hypot(P.x-p.x,P.z-p.z)<p.r+.4)c.damage(1,p);});
  zombies.forEach(function(z){K.chase(z,dt,{hidden:cloak,range:16,leash:34,speed:1.9,walkable:onShelf,floor:function(){return L.y;}});});
  var asleep=sleeping(),m=master.group.position;master.eyeMat.emissiveIntensity=asleep?.15:2.2;if(masterLight)masterLight.intensity=asleep?.2:1.8;master.head.rotation.z=asleep?.55:Math.sin(c.clock()*2)*.08;
  master.legs.forEach(function(l){l.hip.rotation.z=0;});
  if(!asleep&&!cloak&&!(c.stealth&&c.stealth())&&P.mode==='foot'&&!c.isDown()){var dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);if(d<26&&d>3.5){var q={x:m.x+dx/d*5*dt,z:m.z+dz/d*5*dt};if(onShelf(q.x,q.z)){m.x=q.x;m.z=q.z;}master.group.rotation.y=Math.atan2(-dz,dx);master.legs.forEach(function(l,i){l.hip.rotation.z=Math.sin(c.clock()*7+l.phase)*.5;});}else if(d<=3.5)c.damage(1,m);}
  master.tail.rotation.x=Math.sin(c.clock()*(asleep?.8:4))*.3;
  if(Math.abs(P.x-L.x)>L.size&&Math.abs(P.z-L.z)>L.size)lava=false;
}
function hud(){var el=document.getElementById('interaction'),a=action();
  if(lava){document.getElementById('journey-title').textContent='The lava world';document.getElementById('bearing-label').textContent=cloak?'Invisible · Escape through the warded portal (west)':weapon?'Steal the cloak from the sleeping zombie master (east)':'Take the coolant blaster beside you';document.getElementById('friend-mood').textContent=zombies.filter(function(z){return !z.hp;}).length+'/'+zombies.length+' zombies cooled · '+(cloak?'Cloak stolen':sleeping()?'Master sleeping':'Master awake');document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:weapon?'F · Fire cold water · Avoid the lava pools':'Take the coolant blaster · Stay away from the glowing pools';el.hidden=false;return true;}
  if(!nearby())return false;document.getElementById('journey-title').textContent='Death Trap Island';document.getElementById('bearing-label').textContent=escaped?'Trap sprung · Explore the pyramid freely':'A pyramid with a death trap inside… dare you enter?';document.getElementById('friend-mood').textContent=escaped?'Lava world escaped':'Nobody has escaped the lava world yet';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to explore':insidePyramid()?'The red tile hums… step on it if you dare':c.freePrompt();el.hidden=!el.textContent;return true;}
function save(){return {lava:lava,weapon:weapon,cloak:cloak,escaped:escaped,hp:zombies.map(function(z){return z.hp;})};}
var pending=false;function restore(s){if(!s)return;weapon=s.weapon===true;cloak=s.cloak===true;escaped=s.escaped===true;K.restoreHp(zombies,s.hp,2);cloakOnMaster.visible=!cloak;pending=s.lava===true;}
function resume(){if(!pending)return;pending=false;lava=true;move(arrival.x,L.y,arrival.z);}
return {bomb:function(p,r){K.bombList(zombies,p,r);},update:update,hud:hud,shoot:blaster.shoot,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:save,restore:restore,resume:resume,inLava:function(){return lava;},nearby:nearby,insidePyramid:insidePyramid,checkpoint:function(){return lava?{x:arrival.x,y:L.y,z:arrival.z}:{x:D.landing.x,z:D.landing.z};},zombies:zombies,master:master,sleeping:sleeping,fall:fall,arrival:arrival};
};

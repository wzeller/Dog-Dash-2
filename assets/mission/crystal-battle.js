/* The crystal shrine at the base, the Gnardog invasion, your gathered army, and the ultimate battle against the monster dog. */
window.CRYSTAL={x:-36,z:14};
window.createCrystalBattle=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,X=window.CRYSTAL,y0=c.terrainH(X.x,X.z),phase='calm',wave=0,raiders=[],units=[],boss=null,crystalTaken=false,holdTime=0,won=false,spawnTimer=0,alive=0;
var stone=K.mat(0x8f95a3),gold=K.mat(0xf1c15e,{metalness:.5,roughness:.35}),crystalMat=new T.MeshStandardMaterial({color:0xb48cff,emissive:0x7a4cff,emissiveIntensity:.9,metalness:.3,roughness:.2,transparent:true,opacity:.9});
function box(name,x,y,z,w,h,d,m,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
var pedestal=new T.Mesh(new T.CylinderGeometry(1.6,2,1.4,16),stone);pedestal.position.set(X.x,y0+.7,X.z);c.scene.add(pedestal);c.colliders.push({x1:X.x-2,x2:X.x+2,y1:y0,y2:y0+1.4,z1:X.z-2,z2:X.z+2});
var crystal=new T.Mesh(new T.OctahedronGeometry(1.1),crystalMat);crystal.position.set(X.x,y0+3,X.z);c.scene.add(crystal);
for(var i=0;i<8;i++){var a=i/8*Math.PI*2;box('Shrine stone',X.x+Math.cos(a)*7,y0+.9,X.z+Math.sin(a)*7,1,1.8,1,stone,true);}
window.createHarborSign(c,'Crystal shrine · Gather your army, then sound the alarm',X.x+9,X.z,{width:7});
box('Stun blaster rack',X.x-6,y0+.6,X.z+5,2.4,1.2,1.2,K.mat(0x1d2a3a));box('Stun blaster',X.x-6,y0+1.45,X.z+5,1.8,.4,.4,K.mat(0x4aa9ba));
// Scouts on the east shore hint at the invasion without attacking.
var scouts=[[150,40],[160,66],[140,84]].map(function(p,i){var d=c.buildGnardog({color:0x4e5661,dark:0x24282f,scale:.75,light:false});d.group.position.set(p[0],c.terrainH(p[0],p[1]),p[1]);c.scene.add(d.group);return d;});
window.createHarborSign(c,'Gnardog scouts watch the shore…',150,50,{width:5});
// Raider and boss pools are built once and reused between waves.
for(var i=0;i<8;i++){var d=c.buildGnardog({color:0x5a3a2a,dark:0x2a1a12,scale:.8,light:false});d.group.visible=false;c.scene.add(d.group);raiders.push({dog:d,hp:0,alive:false});}
var monster=c.buildGnardog({color:0x1a1420,dark:0x0d0a12,scale:3.2,light:false});monster.group.visible=false;c.scene.add(monster.group);monster.eyeMat.emissive.setHex(0xff2020);boss={dog:monster,hp:0,alive:false,roar:0};
var furs=[0xdca870,0xeee5d5,0x8b726c,0xd9a066,0x6a8089,0xce9873];
for(var i=0;i<24;i++){var p=K.pup(X.x,y0,X.z,furs[i%6]);p.group.scale.setScalar(.85);p.group.visible=false;units.push({group:p.group,tail:p.tail,target:null,active:false,slot:i});}
var weapon=false,blaster=K.blaster({name:'Stun blaster',temps:['cold'],range:26,targets:function(){return raiders.filter(function(r){return r.alive;}).map(function(r){return r.ref;}).concat(boss.alive?[boss.ref]:[]);},available:function(){return phase!=='calm'&&weapon&&P.mode==='foot'&&!c.isDown()&&!c.gunFree()&&Math.hypot(P.x-X.x,P.z-X.z)<140;},effective:function(){return true;},onDefeat:function(){}});
raiders.forEach(function(r){r.ref={group:r.dog.group,kind:'raider',get hp(){return r.hp;},set hp(v){r.hp=v;},hit:0};});boss.ref={group:monster.group,kind:'boss',get hp(){return boss.hp;},set hp(v){boss.hp=v;},hit:0};
function spawnWave(n){wave=n;var count=[4,6,8][n-1];raiders.forEach(function(r,i){r.alive=i<count;r.hp=r.alive?5:0;r.dog.group.visible=r.alive;if(r.alive){var a=(i/count-.5)*1.2,x=125+Math.cos(a)*20,z=40+Math.sin(a)*40;r.dog.group.position.set(x,c.terrainH(x,z),z);r.dog.group.rotation.z=0;}});c.message('Wave '+n+': '+count+' Gnardog raiders storm the shore! Hold the crystal.',4000);}
function unleash(){phase='boss';boss.alive=true;boss.hp=crystalTaken?30:20;monster.group.visible=true;monster.group.position.set(140,c.terrainH(140,60),60);monster.group.rotation.z=0;boss.roar=0;c.message(crystalTaken?'The crystal is taken! DENISON, the monster dog, is unleashed!':'Their last resort: DENISON, the monster dog, wades ashore! Everyone — attack!',6000);}
function start(){var n=c.army();if(n<10){c.message('Gather at least ten friends first. Your army: '+n+'. Free dogs on the Red Planet, tame Gnardogs, and finish rescues.',5000);return;}phase='waves';crystalTaken=false;holdTime=0;won=false;units.forEach(function(u,i){u.active=i<Math.min(24,n);u.group.visible=u.active;var a=i/24*Math.PI*2;u.group.position.set(X.x+Math.cos(a)*9,y0,X.z+Math.sin(a)*9);});spawnWave(1);c.chime();}
function finish(){phase='won';won=true;boss.alive=false;monster.group.visible=false;raiders.forEach(function(r){r.alive=false;r.dog.group.visible=false;});crystalTaken=false;crystal.visible=true;c.heal(5);c.chime();c.message('The ultimate battle is won! Denison flees and the crystal is safe. Good triumphs over evil — for now.',8000);}
function step(dt){var living=raiders.filter(function(r){return r.alive;});
  living.forEach(function(r){var p=r.dog.group.position;r.ref.hit=Math.max(0,(r.ref.hit||0)-dt);if(r.hp<=0){r.alive=false;r.dog.group.rotation.z=-Math.PI/2;setTimeout((function(g){return function(){g.visible=false;};})(r.dog.group),1500);return;}
    var dx=X.x-p.x,dz=X.z-p.z,d=Math.hypot(dx,dz),pdx=P.x-p.x,pdz=P.z-p.z,pd=Math.hypot(pdx,pdz);
    // ferocious: they break off for you from twice as far, close at a run, pounce the last few metres and bite every second
    r.cool=(r.cool||0)-dt;
    if(pd<12&&P.mode==='foot'&&!c.isDown()&&!(c.stealth&&c.stealth())){if(pd>2.2){var dash=pd<6&&r.cool<=0?9:4.5;p.x+=pdx/pd*dash*dt;p.z+=pdz/pd*dash*dt;}else if(r.cool<=0){r.cool=1.0;c.damage(1,p,'A Gnardog raider bites!');}r.dog.group.rotation.y=Math.atan2(-pdz,pdx);}
    else if(d>3){p.x+=dx/d*3.4*dt;p.z+=dz/d*3.4*dt;r.dog.group.rotation.y=Math.atan2(-dz,dx);}
    if(d<9)holdTime+=dt;
    p.y=c.terrainH(p.x,p.z);r.dog.legs.forEach(function(l){l.hip.rotation.z=Math.sin(c.clock()*7+l.phase)*.45;});});
  if(phase==='waves'){if(holdTime>4&&!crystalTaken){crystalTaken=true;crystal.visible=false;unleash();}else if(!living.length){if(wave<3)spawnWave(wave+1);else unleash();}}
  if(boss.alive){var p=monster.group.position,dx=X.x-p.x,dz=X.z-p.z,d=Math.hypot(dx,dz);boss.ref.hit=Math.max(0,(boss.ref.hit||0)-dt);if(boss.hp<=0){finish();return;}
    if(d>6){p.x+=dx/d*1.4*dt;p.z+=dz/d*1.4*dt;}monster.group.rotation.y=Math.atan2(-dz,dx);p.y=c.terrainH(p.x,p.z);monster.legs.forEach(function(l){l.hip.rotation.z=Math.sin(c.clock()*3+l.phase)*.4;});
    boss.roar+=dt;if(boss.roar>6){boss.roar=0;monster.jaw.rotation.z=-.5;c.message('DENISON roars! Keep firing — your army is biting.',2500);}else monster.jaw.rotation.z*=Math.max(0,1-dt*3);
    if(P.mode==='foot'&&!c.isDown()&&Math.hypot(P.x-p.x,P.z-p.z)<5.5)c.damage(1,p);}
  units.forEach(function(u,i){if(!u.active)return;var p=u.group.position,best=null,bd=60;living.forEach(function(r){var d=Math.hypot(r.dog.group.position.x-p.x,r.dog.group.position.z-p.z);if(d<bd){bd=d;best=r;}});if(boss.alive){var d=Math.hypot(monster.group.position.x-p.x,monster.group.position.z-p.z);if(d<bd+10){best=boss;bd=d;}}
    var tx,tz;if(best){var g=best.dog.group.position;tx=g.x;tz=g.z;}else{var a=i/24*Math.PI*2+c.clock()*.1;tx=X.x+Math.cos(a)*9;tz=X.z+Math.sin(a)*9;}
    var dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),reach=best===boss?7:3.2;if(d>reach){var s=Math.min(d-reach,5.2*dt);p.x+=dx/d*s;p.z+=dz/d*s;u.group.rotation.y=Math.atan2(-dz,dx);}if(best&&d<reach+1.5){best.hp-=dt*1.2;}
    p.y=c.terrainH(p.x,p.z);u.tail.rotation.y=Math.sin(c.clock()*10+i)*.6;});
  alive=living.length;}
function action(){if(P.mode!=='foot')return null;
  if(!weapon&&near(X.x-6,X.z+5,4))return {text:'E · Take the stun blaster',run:function(){weapon=true;c.chime();c.message('Stun blaster ready. F fires; raiders take five hits, the monster many more. Your army bites alongside you.',5000);}};
  if(near(X.x,X.z,5))return phase==='calm'||phase==='won'?{text:won?'E · Sound the alarm again (Army '+c.army()+')':'E · Sound the alarm (Army '+c.army()+')',run:start}:{text:'E · Rally the army',run:function(){c.message('Hold the line! '+alive+' raiders'+(boss.alive?' and DENISON':'')+' remain.',2000);}};
  return null;}
function update(dt){crystal.rotation.y+=dt;crystal.position.y=y0+3+Math.sin(c.clock()*2)*.2;crystalMat.emissiveIntensity=phase==='calm'||phase==='won'?.9:1.6;scouts.forEach(function(s,i){var p=s.group.position;s.group.rotation.y=Math.atan2(-(P.z-p.z),P.x-p.x);s.tail.rotation.x=Math.sin(c.clock()*2+i)*.3;});blaster.update(dt);if(phase==='waves'||phase==='boss')step(dt);}
function nearby(){return Math.hypot(P.x-X.x,P.z-X.z)<16||((phase==='waves'||phase==='boss')&&Math.hypot(P.x-X.x,P.z-X.z)<200);}
function hud(){if(!nearby())return false;var a=action(),el=document.getElementById('interaction');document.getElementById('journey-title').textContent=phase==='boss'?'DENISON · The ultimate battle':phase==='waves'?'Invasion! Wave '+wave+' of 3':won?'The crystal is safe':'The crystal shrine';document.getElementById('bearing-label').textContent=phase==='boss'?'Monster health '+Math.max(0,Math.ceil(boss.hp))+' · Fire and let the army bite':phase==='waves'?alive+' raiders left · Keep them off the crystal':'Army '+c.army()+' · Ten friends needed to sound the alarm';document.getElementById('friend-mood').textContent=phase==='calm'?'Gnardog scouts are watching the east shore':won?'Ultimate battle won':'Your army: '+units.filter(function(u){return u.active;}).length+' fighting';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to defend the shrine':weapon&&phase!=='calm'&&phase!=='won'?'F · Fire the stun blaster':c.freePrompt();el.hidden=!el.textContent;return true;}
function save(){return {won:won,weapon:weapon};}
function restore(s){if(!s)return;won=s.won===true;weapon=s.weapon===true;if(won)phase='won';}
return {bomb:function(p,r){raiders.forEach(function(q){if(q.alive&&Math.hypot(q.dog.group.position.x-p.x,q.dog.group.position.z-p.z)<r)q.hp=0;});if(boss.alive&&Math.hypot(monster.group.position.x-p.x,monster.group.position.z-p.z)<r+3)boss.hp-=8;},update:update,hud:hud,shoot:blaster.shoot,interact:function(){var a=action();if(!a)return false;a.run();return true;},save:save,restore:restore,active:function(){return phase==='waves'||phase==='boss';},phase:function(){return phase;},wave:function(){return wave;},won:function(){return won;},start:start,boss:boss,raiders:raiders,units:units,checkpoint:function(){return {x:X.x+8,z:X.z+8};},nearby:nearby};
};

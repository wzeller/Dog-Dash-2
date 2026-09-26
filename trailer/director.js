/* Staged in-engine cinematics. Does not change the game or the player's save. */
(async function(){try{
const cfg=TRAILER_CONFIG,FPS=24,W=1920,H=1080;
renderer.setPixelRatio(1);renderer.setSize(W,H,false);camera.aspect=W/H;camera.fov=48;camera.updateProjectionMatrix();
scene.fog.density=.0009;scene.fog.color.setHex(0x86b8c5);renderer.toneMappingExposure=.94;
scene.traverse(o=>{if(o.isHemisphereLight){o.color.setHex(0xc5e4ed);o.groundColor.setHex(0x777768);o.intensity=1.2;}if(o.isSprite)o.visible=false;});
const screen=document.createElement('canvas');screen.width=W;screen.height=H;const ctx=screen.getContext('2d');
const baseVehicles={};Object.keys(V).forEach(k=>{baseVehicles[k]={p:V[k].obj.group.position.clone(),r:V[k].obj.group.rotation.clone()};});
const packPos=gnardogs.map(d=>d.group.position.clone());const village=expeditions.village,world=expeditions.world;
const baseVillage=JSON.parse(JSON.stringify(village.save())),baseWorld=JSON.parse(JSON.stringify(world.save()));
let active=-1;
const shots=[
 [0,8,'home','PEBBLE COVE','A world worth getting lost in.'],
 [8,15,'village','MAKE YOURSELF AT HOME',''],
 [15,22,'pet','Every adventure starts with a friend.',''],
 [22,29,'picnic','A HOME WORTH CARING FOR','Bring the village together.'],
 [29,35,'beacon','Small acts. Brighter shores.','Restore the harbor beacon.'],
 [35,42,'buggy','FIND YOUR OWN WAY',''],
 [42,48,'bike','',''],
 [48,54,'rover','',''],
 [54,61,'boat','',''],
 [61,68,'heli','A DIFFERENT VIEW',''],
 [68,75,'plane','',''],
 [75,84,'reach','BEYOND THE FAMILIAR SHORE','Gnardog Reach'],
 [84,92,'dogs','Not every stranger stays a stranger.',''],
 [92,100,'tame','A LITTLE PATIENCE. A LITTLE KINDNESS.','Calm a Gnardog. Earn its trust.'],
 [100,108,'ferry','HELP THEM FIND THEIR WAY HOME','Escort the pack to Gnardog Reach.'],
 [108,113,'treasure','LEAVE ROOM FOR DISCOVERY','Hidden treasures. Open roads.'],
 [113,116,'shipyard','Something is taking shape…','A future story waits beyond the shore.'],
 [116,120,'final','DOGDASH 2','PEBBLE COVE']
];
function pos(g,x,z,y){g.position.set(x,y===undefined?terrainH(x,z):y,z);}
function camAt(a,b,u,target){camera.position.fromArray(a).lerp(new THREE.Vector3(...b),u);camera.lookAt(...target);}
function character(x,z,theta=0){pos(player.group,x,z);P.x=x;P.z=z;P.y=terrainH(x,z);P.mode='foot';P.vehicle=null;player.group.visible=true;player.group.rotation.set(0,theta,0);}
function companion(x,z,theta=0){pebble.group.visible=true;pebble.group.scale.setScalar(1);pos(pebble.group,x,z);pebble.group.rotation.set(0,theta,0);}
function animateDog(d,t){d.tail.rotation.x=Math.sin(t*9)*.4;d.head.rotation.z=Math.sin(t*1.6)*.05;}
function reset(id){
 Object.keys(V).forEach(k=>{let v=V[k];v.obj.group.position.copy(baseVehicles[k].p);v.obj.group.rotation.copy(baseVehicles[k].r);v.obj.pilot.visible=false;});
 player.group.visible=false;pebble.group.visible=false;petArm.visible=petHand.visible=false;P.mode='foot';P.vehicle=null;keys={};
 player.limbs.arms.forEach(a=>a.rotation.set(0,0,0));player.limbs.legs.forEach(a=>a.rotation.set(0,0,0));
 gnardogs.forEach((d,i)=>{scene.attach(d.group);d.group.position.copy(packPos[i]);d.group.visible=true;d.group.rotation.set(0,0,0);});
 village.restore(baseVillage);world.restore(baseWorld);scene.traverse(o=>{if(o.isSprite)o.visible=false;});
 if(id==='picnic')village.restore({delivered:[false,true,true],carrying:0,clues:[false,false],reunited:true});
 if(id==='beacon')world.restore({jobs:{lens:true}});
 if(id==='tame'){gnardogs.forEach((g,i)=>{if(i>0)g.group.visible=false;});let d=gnardogs[0];pos(d.group,-270,0);d.group.rotation.y=Math.PI;character(-282,0);companion(-285,3);}
 if(id==='ferry')rescue.restore({complete:true,active:false,stage:'done',dogs:gnardogs.map(()=>({tamed:true,boarded:true})),voyage:{distance:window.GNARDOG_HOMELAND.routes.goodwill.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-window.GNARDOG_HOMELAND.routes.goodwill[i][0],p[1]-window.GNARDOG_HOMELAND.routes.goodwill[i][1]),0)-140}});
 if(id==='treasure')world.restore({found:{}});
}
function draw(t){
 let index=shots.findIndex(s=>t>=s[0]&&t<s[1]);if(index<0)index=shots.length-1;let shot=shots[index],u=(t-shot[0])/(shot[1]-shot[0]),st=t-shot[0],id=shot[2];if(active!==index){reset(id);active=index;}
 now=t;const ease=u*u*(3-2*u);petArm.visible=petHand.visible=false;
 switch(id){
 case 'home':camAt([-74,46,239],[-102,31,217],ease,[-145,7,151]);break;
 case 'village':village.restore({delivered:[true,true,true],reunited:true});character(79,179);companion(76,181);village.update(1/FPS);camAt([136,43,213],[111,26,198],ease,[82,5,163]);break;
 case 'pet':character(76,183);companion(78,183,Math.PI);petUntil=now+10;updatePetting();camAt([82,7.7,191],[81,7.1,189],ease,[77,5.1,183]);break;
 case 'picnic':character(76+Math.min(st,3),174);companion(74+Math.min(st,3),176);P.y=4;village.update(1/FPS);if(st>3&&village.save().carrying>=0)village.interact();camAt([95,12,184],[92,9,181],ease,[81,5,169]);break;
 case 'beacon':character(95,205);companion(92,205);if(st>1.8&&!world.save().jobs.beacon)world.interact();camAt([111,14,224],[105,12,219],ease,[93,7,204]);break;
 case 'buggy':{let x=-48-37*u,z=52+33*u,g=buggy.group;pos(g,x,z);g.rotation.set(0,Math.atan2(-33,-37),0);buggy.pilot.visible=true;buggy.wheels.forEach(w=>{if(w.userData.spin)w.userData.spin.rotation.z=-t*10;else w.rotation.z=-t*10;});g.updateMatrixWorld();pebble.group.visible=true;pebble.group.scale.setScalar(.45);pebble.group.position.copy(g.localToWorld(new THREE.Vector3(-.48,1.12,.4)));pebble.group.rotation.copy(g.rotation);camAt([x-11,g.position.y+6,z+13],[x-12,g.position.y+4,z+12],ease,[x,g.position.y+1,z]);break;}
 case 'bike':{let x=316+25*u,z=-241,g=V.motorcycle.obj.group,hop=Math.sin(Math.max(0,Math.min(1,(u-.2)/.65))*Math.PI)*4;pos(g,x,z,terrainH(x,z)+Math.max(0,hop));g.rotation.set(0,0,-Math.cos(u*Math.PI*2)*.08);V.motorcycle.obj.pilot.visible=true;V.motorcycle.obj.animate(12,1/FPS,0,0,0,hop>.1);camAt([x+9,g.position.y+3,z+12],[x+8,g.position.y+3,z+11],ease,[x,g.position.y+1,z]);break;}
 case 'rover':{let x=-48-20*u,z=52+20*33/37*u,g=rover.group;pos(g,x,z);g.rotation.set(0,Math.atan2(-10,-12),0);rover.pilot.visible=true;let v=V.rover;v.v=3;v.craneBlend=Math.max(0,(u-.4)/.6);v.craneOpen=u>.4;rover.animate(v,1/FPS,.15,[.05*Math.sin(t*3),0,.06,0,-.04,.02]);camAt([x-9,g.position.y+5,z+11],[x-10,g.position.y+4,z+10],ease,[x,g.position.y+2,z]);break;}
 case 'boat':{let x=-138+6*u,z=207+55*u,g=boat.group;pos(g,x,z,.3+waveH(x,z,t));g.rotation.set(0,-Math.PI/2,.02*Math.sin(t*2));boat.pilot.visible=true;camAt([x+18,9,z+17],[x+15,7,z+15],ease,[x,1.5,z]);break;}
 case 'heli':{let g=V.helicopter.obj.group,y=world.roof+.1+u*27;pos(g,155+8*u,44,y);g.rotation.set(0,-.3-u*.3,0);V.helicopter.obj.pilot.visible=true;V.helicopter.obj.animate(1/FPS,true);camAt([182,y+9,72],[177,y+7,67],ease,[g.position.x,y+1.8,44]);break;}
 case 'plane':{let x=-75+95*u,z=48-50*u,g=plane.group;pos(g,x,z,65+10*u);g.rotation.set(.08,.5,-.04);plane.pilot.visible=true;plane.animate({v:40,throttle:.8,grounded:false},1/FPS,.1,0,0);camAt([x+13,g.position.y+4,z+15],[x+11,g.position.y+3,z+14],ease,[x,g.position.y+1.5,z]);break;}
 case 'reach':camAt([-650,245,-190],[-715,180,-272],ease,[-1035,33,-690]);break;
 case 'dogs':{let d=expeditions.homeland.residents[2],p=d.group.position;animateDog(d,t);camAt([p.x+20,p.y+10,p.z+24],[p.x+14,p.y+7,p.z+19],ease,[p.x,p.y+3,p.z]);expeditions.homeland.residents.forEach(d=>animateDog(d,t));break;}
 case 'tame':{let d=gnardogs[0];P.x=-282+u*5;player.group.position.x=P.x;player.limbs.arms[0].rotation.z=st>2?-.7:0;if(st>3&&!d.tamed){rescue.restore({active:true,stage:'tame',dogs:gnardogs.map((g,i)=>({tamed:i===0,boarded:false}))});}animateDog(d,t);camAt([-277,11,23],[-276,9,18],ease,[-275,6,0]);break;}
 case 'ferry':{let p=rescue.ship.position;p.y=.3+waveH(p.x,p.z,t);gnardogs.forEach((d,i)=>{pos(d.group,-867+(i%3)*24,-380-Math.floor(i/3)*25);animateDog(d,t);});camAt([-738,60,-275],[-754,48,-295],ease,[-835,8,-358]);break;}
 case 'treasure':{let q=world.treasures[5];character(q.x-2,q.z);companion(q.x-3,q.z+2);if(st>1.4&&!world.save().found[q.id])world.interact();camAt([q.x+9,P.y+6,q.z+9],[q.x+7,P.y+4,q.z+8],ease,[q.x-1,P.y+1,q.z]);break;}
 case 'shipyard':camAt([-627,48,-538],[-637,39,-550],ease,[-669,22,-588]);break;
 case 'final':character(-120,154);companion(-118,154);camAt([-103,18,178],[-100,21,182],ease,[-137,5,153]);break;
 }
 if(pebble.group.visible)animateDog(pebble,t);
 // A small, location-following shadow volume keeps subjects grounded.
 const target=new THREE.Vector3();camera.getWorldDirection(target);target.multiplyScalar(35).add(camera.position);target.y=terrainH(target.x,target.z);
 sun.target.position.copy(target);sun.position.copy(target).add(new THREE.Vector3(-100,140,-90));sun.shadow.camera.left=-85;sun.shadow.camera.right=85;sun.shadow.camera.top=85;sun.shadow.camera.bottom=-85;sun.shadow.camera.updateProjectionMatrix();
 sky.position.copy(camera.position);water.position.set(camera.position.x,water.position.y,camera.position.z);updateWater(t);renderer.render(scene,camera);
 ctx.drawImage(renderer.domElement,0,0,W,H);
 // Restrained film frame, warm-white typography, and short readable chapter cards.
 let grad=ctx.createLinearGradient(0,H*.62,0,H);grad.addColorStop(0,'rgba(4,19,24,0)');grad.addColorStop(1,'rgba(4,19,24,.72)');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.fillStyle='#081c24';ctx.fillRect(0,0,W,52);ctx.fillRect(0,H-52,W,52);
 ctx.fillStyle='#f7efda';ctx.textAlign='left';ctx.font='500 19px Helvetica';ctx.fillText('DOGDASH 2  /  PEBBLE COVE',76,92);ctx.textAlign='right';ctx.fillStyle='rgba(247,239,218,.65)';ctx.font='16px Helvetica';ctx.fillText('IN-DEVELOPMENT GAME FOOTAGE',W-76,92);
 let titleAlpha=Math.min(1,st/1, (shot[1]-t)/.65);ctx.globalAlpha=Math.max(0,titleAlpha);ctx.textAlign='left';ctx.fillStyle='#f7efda';ctx.font=(id==='final'?'bold 92px':'500 53px')+' Helvetica';if(shot[3])ctx.fillText(shot[3],100,H-160);ctx.font='28px Helvetica';ctx.fillStyle='#b7e4db';if(shot[4])ctx.fillText(shot[4],103,H-108);if(id==='final'){ctx.textAlign='right';ctx.fillStyle='#f7efda';ctx.font='30px Helvetica';ctx.fillText('Adventure is better together.',W-100,H-160);ctx.font='22px Helvetica';ctx.fillText('A father-and-son adventure, in the making.',W-100,H-110);}ctx.globalAlpha=1;
 let fade=Math.max(st<.32?1-st/.32:0,shot[1]-t<.32?1-(shot[1]-t)/.32:0);if(t<1)fade=Math.max(fade,1-t);if(t>119)fade=Math.max(fade,t-119);if(fade>0){ctx.fillStyle='rgba(4,14,20,'+fade+')';ctx.fillRect(0,0,W,H);}
 return screen;
}
// Each frame is rendered against a fixed clock, independent of capture speed.
const samples=cfg.draft?shots.map(s=>Math.round(((s[0]+s[1])/2)*FPS)):Array.from({length:cfg.frames},(_,i)=>i+cfg.start);
for(let i of samples){draw(i/FPS);const blob=await new Promise(r=>screen.toBlob(r,'image/jpeg',.91));await fetch('/frame/'+i,{method:'POST',body:blob});}
await fetch('/done',{method:'POST'});
}catch(e){await fetch('/error',{method:'POST',body:e.stack||String(e)});}})();

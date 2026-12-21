/* Bot playthrough: a scripted player drives the real frame loop with real keyboard events, real physics and real damage. */
(function(){
expeditions.campaign.setFree(true);if(expeditions.warbands)expeditions.warbands.arm(false);
var out={scenario:'',results:[],errors:[]};
function finish(){document.body.setAttribute('data-bots',encodeURIComponent(JSON.stringify(out)));}
try{
var C=window.COLOSSUS_ISLE,L=window.DEATH_TRAP.lava,S=window.SKY_WORLD,B=window.BOARDWALK,D=window.GNARDOG_DERBY,R=window.RED_PLANET,X=window.CRYSTAL,E=expeditions,sx=C.ship.x,sz=C.ship.z;
clock.getDelta=function(){clock.elapsedTime+=1/30;return 1/30;};renderer.render=function(){};
var st=null;
function begin(name){st={name:name,t0:clock.elapsedTime,hits:0,kos:0,last:health.value,down:false,notes:[],ok:true};}
function end(){release();out.results.push({name:st.name,ok:st.ok,seconds:Math.round(clock.elapsedTime-st.t0),heartsLost:st.hits,knockOuts:st.kos,notes:st.notes});}
function fail(msg){st.ok=false;st.notes.push('FAILED: '+msg+' (player '+Math.round(P.x)+','+Math.round(P.y)+','+Math.round(P.z)+' '+P.mode+'; HUD "'+document.getElementById('journey-title').textContent+'" / "'+document.getElementById('interaction').textContent+'")');}
var botT0=performance.now(),planLog=[];function tick(){if(performance.now()-botT0>600000)throw new Error('watchdog: scenario ran 600 s; plans so far: '+planLog.slice(-6).join(' | '));frame();if(health.value<st.last)st.hits+=st.last-health.value;if(health.downUntil&&!st.down){st.kos++;st.down=true;}if(!health.downUntil)st.down=false;st.last=health.value;}
function down(c){window.dispatchEvent(new KeyboardEvent('keydown',{code:c}));}
function up(c){window.dispatchEvent(new KeyboardEvent('keyup',{code:c}));}
function tap(c){down(c);tick();up(c);tick();}
function pick(code){down(code);up(code);}
function release(){['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft'].forEach(up);}
function wait(n){for(var i=0;i<n;i++)tick();}
function prompt(){var el=document.getElementById('interaction');return el.hidden?'':el.textContent;}
function face(x,z){cam.userYaw=Math.atan2(-(z-P.z),x-P.x);cam.yaw=cam.userYaw;}
function wrap(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
function map(id){release();tap('KeyM');if(!E.mapOpen()){fail('Harbor map did not open with M');return false;}document.querySelector('#harbor-map [data-trip="'+id+'"]').click();wait(3);if(E.mapOpen()){fail('Map stayed open after choosing '+id);return false;}if(E.selected()!==id){fail('Destination '+id+' was refused: "'+document.getElementById('message').textContent+'"');return false;}return true;}
// Path planning uses the game's own foot movement, so the bot only walks where a player can.
function stepTo(from,tx,tz,allowSwim){P.x=from.x;P.z=from.z;P.y=from.y;var dist=Math.hypot(tx-from.x,tz-from.z),n=Math.ceil(dist/(2.6/30))+3,k=keys;keys={KeyW:true};for(var i=0;i<n;i++){if(Math.hypot(tx-P.x,tz-P.z)<.45)break;cam.yaw=Math.atan2(-(tz-P.z),tx-P.x);updateFoot(1/30);if(P.swim&&!allowSwim){keys=k;return null;}}keys=k;if(Math.hypot(tx-P.x,tz-P.z)>.7)return null;return {x:P.x,z:P.z,y:P.y};}
// a small binary heap for an A* planner (closed set at pop, re-push on a cheaper route, diagonal steps cost √2): shortest paths like the old flood, a fraction of the cells
function Heap(score){this.a=[];this.score=score;}Heap.prototype.push=function(v){var a=this.a,s=this.score;a.push(v);var i=a.length-1;while(i>0){var pI=(i-1)>>1;if(s(a[pI])<=s(a[i]))break;var t=a[pI];a[pI]=a[i];a[i]=t;i=pI;}};Heap.prototype.pop=function(){var a=this.a,s=this.score,top=a[0],last=a.pop();if(a.length){a[0]=last;var i=0;for(;;){var l=2*i+1,r=l+1,m=i;if(l<a.length&&s(a[l])<s(a[m]))m=l;if(r<a.length&&s(a[r])<s(a[m]))m=r;if(m===i)break;var t=a[m];a[m]=a[i];a[i]=t;i=m;}}return top;};
function plan(tx,tz,ty,o){o=o||{};var planT0=performance.now();var g=2.5,start={x:P.x,z:P.z,y:P.y,from:null,cost:0},m=o.margin||40,b=[Math.min(P.x,tx)-m,Math.max(P.x,tx)+m,Math.min(P.z,tz)-m,Math.max(P.z,tz)+m],seen={},queue=new Heap(function(n){return n.cost+Math.hypot(n.x-tx,n.z-tz);}),closed={},found=null,count=0,dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],save={x:P.x,z:P.z,y:P.y,yaw:cam.yaw,swim:P.swim};
  function key(s){if(o.frame){var fc=Math.cos(o.frame.rotation.y),fs2=Math.sin(o.frame.rotation.y),fdx=s.x-o.frame.position.x,fdz=s.z-o.frame.position.z;return Math.round((fdx*fc-fdz*fs2)/g)+','+Math.round((fdx*fs2+fdz*fc)/g)+','+Math.round(s.y/1.1);}return Math.round(s.x/g)+','+Math.round(s.z/g)+','+Math.round(s.y/1.1);}seen[key(start)]=1;plan.best={d:1e9};plan.count=0;
  queue.push(start);while(queue.a.length&&count++<40000){if((count&255)===0&&performance.now()-botT0>600000)throw new Error('watchdog inside plan('+(o.label||'?')+'): '+count+' cells after '+Math.round(performance.now()-planT0)+' ms; earlier plans: '+planLog.slice(-5).join(' | '));var s=queue.pop(),sid=key(s);if(closed[sid])continue;closed[sid]=1;var sd=Math.hypot(s.x-tx,s.z-tz);if(sd<plan.best.d){plan.best={d:sd,x:s.x,y:s.y,z:s.z};}if(sd<Math.max(o.r||2.6,1.9)&&(ty===undefined||ty===null||Math.abs(s.y-ty)<1.6)){found=s;break;}
    for(var k=0;k<8;k++){var nx,nz;if(o.frame){var fc=Math.cos(o.frame.rotation.y),fs2=Math.sin(o.frame.rotation.y),fdx=s.x-o.frame.position.x,fdz=s.z-o.frame.position.z,lx=Math.round((fdx*fc-fdz*fs2)/g)*g+dirs[k][0]*g,lz=Math.round((fdx*fs2+fdz*fc)/g)*g+dirs[k][1]*g;nx=o.frame.position.x+lx*fc+lz*fs2;nz=o.frame.position.z-lx*fs2+lz*fc;}else{nx=Math.round(s.x/g)*g+dirs[k][0]*g;nz=Math.round(s.z/g)*g+dirs[k][1]*g;}if(nx<b[0]||nx>b[1]||nz<b[2]||nz>b[3])continue;if(o.hazard&&o.hazard(nx,nz))continue;var r=stepTo(s,nx,nz,o.swim);if(!r)continue;var id=key(r);if(closed[id])continue;var nc=(s.cost||0)+g*(k<4?1:1.414);if(seen[id]!==undefined&&seen[id]<=nc)continue;seen[id]=nc;r.from=s;r.cost=nc;queue.push(r);}}
  P.x=save.x;P.z=save.z;P.y=save.y;P.swim=save.swim;cam.yaw=save.yaw;player.group.position.set(P.x,P.y,P.z);
  plan.count=count;planLog.push((o.label||'?')+': '+count+' cells, '+Math.round(performance.now()-planT0)+' ms, '+(found?'found':'NO PATH (best '+Math.round(plan.best.d)+' m)'));if(!found)return null;var path=[];for(var n=found;n;n=n.from)path.unshift(n);return path;}
var hostile=function(){return [];},weaponFor=null;
function nearestHostile(range){var best=null,bd=range;hostile().forEach(function(h){var p=h.group.position,d=Math.hypot(p.x-P.x,p.z-P.z);if(h.hp>0&&d<bd&&Math.abs(p.y-P.y)<8){bd=d;best=h;}});return best;}
function fight(range){var h=nearestHostile(range||11);if(!h||P.mode!=='foot'||health.downUntil)return false;release();face(h.group.position.x,h.group.position.z);if(weaponFor)weaponFor(h);if(Math.hypot(h.group.position.x-P.x,h.group.position.z-P.z)<4)down('KeyS');down('KeyF');tick();up('KeyF');up('KeyS');tick();return true;}
function go(tx,tz,ty,o){o=o||{};var replans=0;while(replans++<5){var path=plan(tx,tz,ty,o);if(!path){fail('No walkable route to '+(o.label||'target')+' '+Math.round(tx)+','+Math.round(tz)+' — searched '+plan.count+' cells, closest '+plan.best.d.toFixed(1)+' m at '+Math.round(plan.best.x)+','+plan.best.y.toFixed(1)+','+Math.round(plan.best.z));return false;}var broke=false;
    for(var i=1;i<path.length&&!broke;i++){var w=path[i],n=0,last=1e9,stuck=0;while(Math.hypot(w.x-P.x,w.z-P.z)>(i===path.length-1?1:.55)){if(health.downUntil){release();tick();broke=true;break;}if(!o.peace&&fight(o.range)){continue;}face(w.x,w.z);down('KeyW');if(o.sprint)down('ShiftLeft');tick();if(o.until&&o.until()){release();return true;}var d=Math.hypot(w.x-P.x,w.z-P.z);if(d>last-.01)stuck++;else stuck=0;last=d;if(++n>260||stuck>45||d>12){broke=true;break;}}}
    if(!broke){var fin=0,fl=1e9,fs=0;while(Math.hypot(tx-P.x,tz-P.z)>(o.r||2.6)&&fin++<120&&fs<25){face(tx,tz);down('KeyW');tick();var fd=Math.hypot(tx-P.x,tz-P.z);if(fd>fl-.01)fs++;else fs=0;fl=fd;}}
    release();if(o.until&&o.until())return true;if(!broke&&Math.hypot(tx-P.x,tz-P.z)<(o.r||2.6)+1.5)return true;wait(health.downUntil?90:2);}
  fail('Could not walk to '+(o.label||'target')+' '+Math.round(tx)+','+Math.round(tz));return false;}
function use(expect,label){var p=prompt();if(expect&&p.indexOf(expect)<0){fail((label||'Prompt')+': expected "'+expect+'" but saw "'+p+'"');return false;}tap('KeyE');return true;}
function steer(v,tx,tz){var g=v.obj.group.position,err=wrap(Math.atan2(-(tz-g.z),tx-g.x)-v.theta);up('KeyA');up('KeyD');if(err>.06)down('KeyA');else if(err<-.06)down('KeyD');return err;}
var poolList=[[-40,-40,9],[-10,-55,7],[25,-30,10],[55,-60,8],[-55,20,8],[0,10,12],[40,25,9],[-25,60,10],[30,65,8],[70,10,7]];
function lavaHazard(x,z){return poolList.some(function(q){return Math.hypot(x-L.x-q[0],z-L.z-q[1])<q[2]+1.3;});}
var SCENARIOS={
 lava:function(){begin('Death Trap Island and the lava world');if(!map('deathtrap')){end();return;}
   if(go(-700,800,8,{label:'the pyramid trap tile',r:2,peace:true,until:function(){return E.deathtrap.inLava();}})){wait(4);if(!E.deathtrap.inLava())fail('Standing on the trap tile did nothing');}
   if(st.ok){hostile=function(){return E.deathtrap.save().cloak?[]:E.deathtrap.zombies;};go(L.x-64,L.z+30,L.y,{label:'the coolant rack',hazard:lavaHazard,peace:true})&&use('Take the coolant blaster','Rack');
     var m=E.deathtrap.master.group.position;if(st.ok&&go(m.x-5.5,m.z-1,L.y,{label:'the zombie master',hazard:lavaHazard,r:2.5})){var waited=0;while(!E.deathtrap.save().cloak&&waited++<1500){if(health.downUntil){tick();continue;}var mp=E.deathtrap.master.group.position;if(E.deathtrap.sleeping()){if(Math.hypot(mp.x-P.x,mp.z-P.z)>6.5){face(mp.x,mp.z);down('KeyW');tick();up('KeyW');}else tap('KeyE');}else if(Math.hypot(mp.x-P.x,mp.z-P.z)<20){face(2*P.x-mp.x,2*P.z-mp.z);down('KeyW');down('ShiftLeft');tick();release();}else{if(!fight())tick();}}
       if(!E.deathtrap.save().cloak)fail('Could not steal the cloak within 50 seconds');}
     if(st.ok&&go(L.x-70,L.z-30,L.y,{label:'the exit portal',hazard:lavaHazard})){use('Escape','Exit portal');wait(3);if(E.deathtrap.inLava())fail('Exit portal did not work');}}
   st.notes.push(E.deathtrap.zombies.filter(function(z){return !z.hp;}).length+'/12 lava zombies cooled');end();},
 sky:function(){begin('Helicopter flight to the Sky Temple');if(!map('colossus')){end();return;}
   go(C.depot.x-22,C.depot.z,null,{label:'the depot console',peace:true})&&use('Deliver every vehicle','Depot');
   if(st.ok){tap('Digit6');if(P.mode!=='helicopter')fail('Key 6 did not board the helicopter');}
   if(st.ok){var h=V.helicopter,g=h.obj.group.position,tx=C.mesa.x,tz=C.mesa.z+25,n=0;down('Space');while(g.y<205&&n++<900)tick();up('Space');n=0;
     while(n++<6000){var d=Math.hypot(tx-g.x,tz-g.z);if(d<5&&Math.abs(h.v)<1.5)break;steer(h,tx,tz);up('KeyW');up('KeyS');if(d>60)down('KeyW');else if(d>5){if(h.v<Math.max(3,d*.25))down('KeyW');else if(h.v>d*.4)down('KeyS');}else if(h.v>1)down('KeyS');if(g.y<195)down('Space');else up('Space');tick();}
     release();if(Math.hypot(tx-g.x,tz-g.z)>9)fail('Helicopter could not reach the mesa helipad (off by '+Math.round(Math.hypot(tx-g.x,tz-g.z))+' m)');
     n=0;down('ShiftLeft');while(!h.grounded&&n++<900)tick();up('ShiftLeft');if(!h.grounded||Math.abs(g.y-160.12)>.5)fail('Helicopter did not land on the mesa (y '+g.y.toFixed(1)+')');
     if(st.ok){tap('KeyE');if(P.mode!=='foot'||Math.abs(P.y-160)>1)fail('Could not step out onto the mesa');}}
   if(st.ok)go(C.temple.x,C.temple.z,160,{label:'the temple portal',peace:true,r:3})&&use('Step through the portal','Portal');wait(3);if(st.ok&&!E.sky.inside())fail('Portal did not enter the Sky World');end();
   if(!st.ok)return;
   begin('The Sky World');hostile=function(){return E.sky.ghosts.concat(E.sky.zombies);};weaponFor=function(h){var want=h.kind==='ghost'?'hot':'cold';if(E.sky.save().temp!==want)tap('KeyQ');if(E.sky.save().temp!==want)fail('Q did not switch the water tank');};
   var targets=E.sky.ghosts.concat(E.sky.zombies),guard=0;while(!E.sky.cleared()&&st.ok&&guard++<40){var t=targets.filter(function(h){return h.hp>0;}).sort(function(a,b){return Math.hypot(a.group.position.x-P.x,a.group.position.z-P.z)-Math.hypot(b.group.position.x-P.x,b.group.position.z-P.z);})[0];if(!t)break;if(!go(t.home.x,t.home.z,null,{label:'a '+t.kind,r:9,range:16}))break;var n=0;while(t.hp>0&&n++<200)if(!fight(18))tick();}
   if(!E.sky.cleared())fail('Could not clear the Sky World: '+E.sky.ghosts.filter(function(g){return g.hp>0;}).length+' ghosts, '+E.sky.zombies.filter(function(z){return z.hp>0;}).length+' zombies left');
   if(st.ok&&go(E.sky.altar.x,E.sky.altar.z,null,{label:'the Sky Crown',r:3})){use('Claim the Sky Crown','Altar');if(!E.sky.beaten())fail('Crown was not claimed');}
   if(st.ok){tap('Digit4');if(P.mode==='motorcycle')st.notes.push('Number keys work inside the realm (should be locked)');}
   if(st.ok&&go(S.x-40,S.z+68,null,{label:'the waiting motorcycle',r:1.2})){tap('KeyE');if(P.mode!=='motorcycle')fail('Could not ride the waiting motorcycle: "'+prompt()+'"');else{var b=V.motorcycle.obj.group.position,b0=b.clone(),jumps=V.motorcycle.landings||0;down('KeyW');for(var i=0;i<240;i++){steer(V.motorcycle,S.x-20,S.z+95);tick();}steer(V.motorcycle,S.x+60,S.z+95);for(var i=0;i<200;i++)tick();release();wait(60);st.notes.push('Bike rode '+Math.round(b.distanceTo(b0))+' m with '+((V.motorcycle.landings||0)-jumps)+' jump landings');if(b.distanceTo(b0)<20)fail('Motorcycle could not ride the deck');tap('KeyE');wait(2);if(P.mode!=='foot')fail('Could not get off the motorcycle');}}
   if(st.ok&&go(S.x+140,S.z+30,null,{label:'the return portal',r:3})){use('Return to the Sky Temple','Return portal');wait(3);if(E.sky.inside())fail('Return portal did not work');}
   end();if(!st.ok)return;
   begin('Level 1: the ATV rescue');hostile=function(){return [];};weaponFor=null;if(!map('level1')){end();return;}
   var atv=V.atv.obj.group.position;if(Math.hypot(atv.x-C.square.x,atv.z-C.square.z)>30)fail('The ATV is not by the fountain (it is at '+Math.round(atv.x)+','+Math.round(atv.z)+')');if(st.ok&&go(atv.x,atv.z+1.5,null,{label:'the Ranger ATV',r:1.2,peace:true})){tap('KeyE');if(P.vehicle!==V.atv)fail('E did not mount the ATV: "'+prompt()+'"');}
   if(st.ok){var n=0,truck=E.level.truck;while(E.level.state()==='chase'&&n++<5400){var tp=truck.position,f=fwd(truck.rotation.y),d=Math.hypot(tp.x-atv.x,tp.z-atv.z),lead=Math.min(d*.6,25);steer(V.atv,tp.x+f.x*lead,tp.z+f.z*lead);up('KeyW');up('Space');if(d>9||V.atv.v<15)down('KeyW');if(d<5&&V.atv.v>19)down('Space');tick();}
     release();if(E.level.state()==='chase')fail('ATV could not catch the truck in three minutes');else st.notes.push('Caught the truck after '+Math.round(n/30)+' s');}
   if(st.ok){var n=0;while(E.level.state()==='return'&&n++<2700){var d=Math.hypot(C.kennel.x-atv.x,C.kennel.z+6-atv.z);steer(V.atv,C.kennel.x,C.kennel.z+6);up('KeyW');up('Space');if(d>12||V.atv.v<5)down('KeyW');if(d<14&&V.atv.v>7)down('Space');tick();}release();if(E.level.state()!=='done')fail('Could not deliver Pepper to the kennel');}
   if(st.ok){wait(30);tap('KeyE');wait(3);if(P.mode!=='foot')fail('Could not dismount the ATV');}
   st.notes.push('Gang contact cost '+st.hits+' hearts');end();},
 planet:function(){begin('The Red Planet');if(!map('planet')){end();return;}
   go(R.launch.x-1.5,R.launch.z+1.5,null,{label:'the launch console',peace:true,r:1.2})&&use('Launch to the Red Planet','Console');wait(3);if(st.ok&&!E.planet.onPlanet())fail('Launch did not reach the planet');
   if(st.ok){var a=E.planet.arrival;hostile=function(){return E.planet.save().weapon?E.planet.zombies:[];};go(a.x+8,a.z,null,{label:'the blaster rack',peace:true})&&use('Take the water blaster','Rack');
     var guard=0;while(st.ok&&E.planet.freed()<20&&guard++<120){var d=E.planet.dogs.filter(function(q){return !q.freed;}).sort(function(p,q){return Math.hypot(p.home.x-P.x,p.home.z-P.z)-Math.hypot(q.home.x-P.x,q.home.z-P.z);})[0];if(!go(d.home.x,d.home.z+1.5,null,{label:'a kennel',r:1.2,range:17,sprint:true,margin:30}))break;
       var n=0;while(!d.freed&&n++<400){var z=E.planet.zombies.filter(function(z){return z.hp>0&&Math.hypot(z.group.position.x-d.home.x,z.group.position.z-d.home.z)<16;})[0];if(health.downUntil){tick();continue;}if(z){var zd=Math.hypot(z.group.position.x-P.x,z.group.position.z-P.z);if(zd>11){face(z.group.position.x,z.group.position.z);down('KeyW');tick();up('KeyW');}else if(!fight(14))tick();}else{if(Math.hypot(d.home.x-P.x,d.home.z-P.z)>3.8)break;tap('KeyE');}}}
     if(E.planet.freed()<20)fail('Only '+E.planet.freed()+'/20 dogs freed');}
   if(st.ok){tap('Digit5');if(P.mode==='rover')st.notes.push('Number keys work on the planet (should be locked)');var rv=V.rover.obj.group.position;if(go(rv.x,rv.z+5,null,{label:'the rover',r:1.5})){tap('KeyE');if(P.mode!=='rover')fail('Could not board the rover: "'+prompt()+'"');else{var r0=rv.clone();down('KeyW');wait(240);release();wait(60);if(rv.distanceTo(r0)<15)fail('Rover barely moved on the planet ('+rv.distanceTo(r0).toFixed(1)+' m)');tap('KeyE');wait(2);if(P.mode!=='foot')fail('Could not leave the rover: "'+document.getElementById('message').textContent+'"');}}}
   if(st.ok){var a=E.planet.arrival;go(a.x,a.z-12,null,{label:'the return capsule',r:3,sprint:true})&&use('Fly home','Capsule');wait(3);if(E.planet.onPlanet())fail('Capsule did not fly home');}
   st.notes.push(E.planet.zombies.filter(function(z){return !z.hp;}).length+'/24 zombies cooled · army '+E.army());end();if(!st.ok)return;
   begin('The Final Battle');hostile=function(){return E.battle.raiders.filter(function(r){return r.alive;}).map(function(r){return {group:r.dog.group,hp:r.hp};}).concat(E.battle.boss.alive?[{group:E.battle.boss.dog.group,hp:E.battle.boss.hp}]:[]);};
   if(!map('battle')){end();return;}go(X.x-6,X.z+5,null,{label:'the stun blaster rack',peace:true,r:3})&&use('Take the stun blaster','Rack');
   if(st.ok&&go(X.x+3.5,X.z+3.5,null,{label:'the crystal shrine',peace:true,r:2})){use('Sound the alarm','Shrine');if(!E.battle.active())fail('Alarm did not start the battle: "'+document.getElementById('message').textContent+'"');}
   if(st.ok){var n=0;while(E.battle.active()&&n++<18000){if(health.downUntil){tick();continue;}if(!fight(25)){release();tick();}}if(!E.battle.won())fail('Battle not won after ten minutes (phase '+E.battle.phase()+')');else st.notes.push('Won in '+Math.round(n/30)+' s');}
   end();},
 ship:function(){begin('Boarding and sailing the cruise ship');if(!map('colossus')){end();return;}c_travel(sx,sz-205);
   if(go(sx,sz-120,null,{label:'the cruise pier',peace:true,margin:20,r:2})&&go(sx,sz-15,8,{label:'the main deck by the gangway',peace:true,margin:12,r:2})&&go(sx-103,sz+2,8,{label:'the stern ramps',peace:true,margin:12,r:2})&&go(sx-60,sz+10,14.4,{label:'the promenade deck',peace:true,margin:14,r:1.5})&&go(sx+47.5,sz+1.5,14.4,{label:'the bridge helm',peace:true,margin:16,r:1.2})){use('Take the helm','Helm');if(P.vehicle!==V.ship)fail('Helm did not take command');}
   if(st.ok){var g=V.ship.obj.group.position,tx=sx+120,tz=sz+380,n=0;down('KeyW');while(Math.hypot(tx-g.x,tz-g.z)>40&&n++<9000){steer(V.ship,tx,tz);tick();}release();if(Math.hypot(tx-g.x,tz-g.z)>40)fail('Ship could not reach open sea (still '+Math.round(Math.hypot(tx-g.x,tz-g.z))+' m short; speed '+V.ship.v.toFixed(1)+')');else st.notes.push('Sailed to open sea in '+Math.round(n/30)+' s');
     setView(true,true);wait(5);setView(false,true);tap('KeyE');wait(3);if(P.mode!=='foot'||P.swim)fail('Leaving the helm at sea failed');}
   if(st.ok){var cs=Math.cos(V.ship.theta),sn=Math.sin(V.ship.theta),loc=function(lx,lz){var p=V.ship.obj.group.position;return {x:p.x+lx*cs+lz*sn,z:p.z-lx*sn+lz*cs};},cab=loc(30,9),sw=loc(-138,0);
     var F=V.ship.obj.group;if(prompt().indexOf('Take the helm')>=0)fail('Helm prompt shown outside the bridge');go(cab.x,cab.z,8,{label:'a cabin while at sea',peace:true,margin:160,r:2.5,frame:F});if(st.ok)go(sw.x,sw.z,-.2,{label:'the swim deck while at sea',peace:true,margin:160,r:3,frame:F});
     if(st.ok){var off=loc(-170,0);face(off.x,off.z);down('KeyW');wait(200);release();if(!P.swim)st.notes.push('Player did not enter the water from the swim deck');var back=loc(-138,0);go(back.x,back.z,-.2,{label:'the swim deck from the water',peace:true,margin:60,r:3,swim:true,frame:F});var helm=loc(47.5,1.5);if(st.ok)go(helm.x,helm.z,14.4,{label:'the helm from the water',peace:true,margin:170,r:1.2,frame:F})&&use('Take the helm','Helm again');if(st.ok){tap('KeyR');wait(3);if(Math.hypot(V.ship.obj.group.position.x-sx,V.ship.obj.group.position.z-sz)>1)fail('R did not return the ship to her berth');}}}
   end();},
 mammoth:function(){var MI=window.MAMMOTH_ISLE,mm=E.mammoth,Bk=MI.bunker;begin('Mammoth Isle: a cottage and the underground house');if(!map('mammoth')){end();return;}
   var h=mm.houses[11];if(go(h.x,h.z,null,{label:'inside a cottage',peace:true,r:1.5,margin:30})&&mm.inHouse()!==h)fail('Not inside the cottage');
   c_travel(-1335,420);if(st.ok&&go(Bk.x1+13,Bk.z1+7,mm.floorY,{label:'the underground living room',peace:true,margin:30,r:2})){if(!mm.inBunker())fail('Not in the underground house');go(Bk.x1+3,Bk.z1+10,mm.floorY,{label:'the underground bedroom',peace:true,margin:20,r:2});if(st.ok)go(Bk.stair.x2+6,397.5,MI.y,{label:'back up the stairs',peace:true,margin:20,r:2});}
   end();
   begin('Mammoth Isle: the battle car');c_travel(MI.village.x+66,MI.village.z+9);var car=V.battlecar.obj.group.position;if(go(car.x,car.z+2.2,null,{label:'the battle car',peace:true,r:1.2,margin:20})){tap('KeyE');if(P.vehicle!==V.battlecar)fail('E did not board the battle car: "'+prompt()+'"');}
   if(st.ok){var before=mm.standing(),target=mm.houses[9],n=0;while(mm.standing()===before&&n++<900){var d=Math.hypot(target.x-car.x,target.z-car.z),err=steer(V.battlecar,target.x,target.z);up('KeyW');up('KeyS');if(Math.abs(err)>.12||d>60)down('KeyW');if(d<22)down('KeyS');if(Math.abs(err)<.1&&d<70&&n%12===0){down('KeyF');tick();up('KeyF');}tick();}release();
     if(mm.standing()===before)fail('Thirty seconds of driving and firing destroyed nothing');else st.notes.push('Destroyed a building after '+Math.round(n/30)+' s; '+mm.things.filter(function(t){return !t.alive;}).length+' things gone');wait(40);tap('KeyE');wait(3);if(P.mode!=='foot')fail('Could not leave the battle car');}
   end();
   begin('Mammoth Isle: the jetski race');c_travel(MI.pier.x1+1,MI.pier.z);if(go(MI.pier.x2-3.5,MI.pier.z-.4,1.6,{label:'the race marshal',peace:true,r:1.2,margin:14})){use('Start the jetski race','Marshal');if(mm.race.state!=='countdown')fail('Race did not start');}
   if(st.ok&&go(MI.pier.x2-6,MI.pier.z+2,1.6,{label:'the jetski',peace:true,r:1,margin:10})){tap('KeyE');if(P.vehicle!==V.jetski)fail('E did not board the jetski: "'+prompt()+'"');}
   if(st.ok){var n=0,jp=V.jetski.obj.group.position;while(mm.race.state!=='idle'&&n++<7500){if(mm.race.state==='racing'){var g=mm.gates[mm.race.gate],err=steer(V.jetski,g.x,g.z);up('KeyW');if(Math.abs(err)<1.1||V.jetski.v<9)down('KeyW');}tick();}release();if(mm.race.state!=='idle'||!mm.race.best)fail('Race not finished (lap '+mm.race.lap+', gate '+mm.race.gate+')');else st.notes.push('Finished '+mm.race.best+' of 5 in '+Math.round(n/30)+' s');
     var back={x:MI.pier.x2-8,z:MI.pier.z+6};n=0;while(Math.hypot(back.x-jp.x,back.z-jp.z)>6&&n++<1800){steer(V.jetski,back.x,back.z);up('KeyW');if(V.jetski.v<10)down('KeyW');tick();}release();wait(60);tap('KeyE');wait(3);if(P.mode!=='foot')fail('Could not leave the jetski');else if(P.swim)st.notes.push('Stepped off into the water rather than onto the pier');}
   end();},
 arcade:function(){var AR=window.ARCADE,AL=AR.level,arc=E.arcade,cv=document.getElementById('c');begin('Flying to Arcade Isle');if(!map('arcade')){end();return;}
   tap('Digit6');if(P.mode!=='helicopter')fail('Key 6 did not board the helicopter');
   if(st.ok){var h=V.helicopter,g=h.obj.group.position,tx=AR.pad.x,tz=AR.pad.z,n=0,lift=g.y+22;down('Space');while(g.y<lift&&n++<600)tick();up('Space');n=0;while(n++<7000){var d=Math.hypot(tx-g.x,tz-g.z);if(d<4&&Math.abs(h.v)<1.5)break;steer(h,tx,tz);up('KeyW');up('KeyS');up('Space');up('ShiftLeft');if(d>60)down('KeyW');else if(d>4){if(h.v<Math.max(3,d*.25))down('KeyW');else if(h.v>d*.4)down('KeyS');}else if(h.v>1)down('KeyS');if(g.y<AR.isle.y+25)down('Space');else if(g.y>AR.isle.y+45&&d<300)down('ShiftLeft');tick();}
     release();if(Math.hypot(tx-g.x,tz-g.z)>8)fail('Helicopter could not reach Arcade Isle (off by '+Math.round(Math.hypot(tx-g.x,tz-g.z))+' m)');n=0;down('ShiftLeft');while(!(h.grounded&&g.y<AR.isle.y+1)&&n++<900)tick();up('ShiftLeft');if(!h.grounded)fail('Helicopter did not land');else st.notes.push('Flight took '+Math.round((clock.elapsedTime-st.t0))+' s');
     if(st.ok){tap('KeyE');if(P.mode!=='foot'||Math.abs(P.y-AR.isle.y)>1)fail('Could not step out on the isle');}}
   if(st.ok&&go(AR.portal.x-3,AR.portal.z,AR.isle.y,{label:'the portal',peace:true,r:1.5})){use('Enter Dog Dash Classic','Portal');wait(3);if(!arc.inLevel())fail('Portal did not open the level');}
   end();if(!st.ok)return;
   begin('Dog Dash Classic · Level 1');var shotsFired=0,frames=0,lastRoom=-1;
   while(!arc.complete()&&frames++<16200){if(health.downUntil){release();tick();continue;}var k=arc.room(),cats=arc.live();
     if(k!==lastRoom){lastRoom=k;if(k>0&&!arc.owned[k===1?'laser':'rocket']){go(AL.x,arc.rooms[k]+4,AL.y,{label:'the weapon pedestal',peace:true,r:1.2,margin:6});}}
     if(cats.length){var q=cats.slice().sort(function(a,b){return Math.hypot(a.group.position.x-P.x,a.group.position.z-P.z)-Math.hypot(b.group.position.x-P.x,b.group.position.z-P.z);})[0],p=q.group.position,d=Math.hypot(p.x-P.x,p.z-P.z);
       var want=q.kind==='queen'&&arc.ammo.rocket>0?'rocket':arc.owned.laser&&arc.ammo.laser>0?'laser':'bone';if(arc.weapon()!==want)pick(want==='rocket'?'Digit3':want==='laser'?'Digit2':'Digit1');
       face(p.x,p.z);release();if(d<4.5)down('KeyS');else if(d>13)down('KeyW');if(frames%3===0){if(shotsFired++%2)cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'mouse'}));else pick('Space');}
       if(arc.ammo.bone<4&&frames%40===0)st.notes.length<6&&0;tick();}
     else if(arc.cleared()[k]&&k<2){release();if(!go(AL.x,arc.rooms[k+1]+7.5,AL.y,{label:'room '+(k+2),peace:true,r:1.5,margin:8})){break;}}
     else{release();face(AL.x,arc.rooms[k]);if(Math.hypot(P.x-AL.x,P.z-arc.rooms[k])>3)down('KeyW');tick();}}
   release();if(!arc.complete())fail('Level not finished in nine minutes (room '+(arc.room()+1)+', '+arc.live().length+' cats left, bones '+arc.ammo.bone+')');
   else{st.notes.push('Finished in '+Math.round(frames/30)+' s with '+shotsFired+' shots');if(go(AL.x,arc.exitZ-2,AL.y,{label:'the victory portal',peace:true,r:1.5,margin:14})){use('Step through the victory portal','Victory portal');wait(3);if(arc.inLevel())fail('Victory portal did not leave the level');}}
   end();},
 verdant:function(){var VI=window.VERDANT,ver=E.verdant;begin('Verdant Isle: gathering and crafting');if(!map('verdant')){end();return;}
   var picks=ver.nodes.filter(function(n){return n.kind==='moss';}).slice(0,2).concat(ver.nodes.filter(function(n){return n.kind==='crystal';}).slice(0,1));
   picks.forEach(function(n){if(!st.ok)return;if(go(n.x+1,n.z,null,{label:'a '+n.kind+' node',peace:true,r:1.2,margin:160}))use('Gather','Node');});
   if(st.ok&&go(ver.lab.x-8,ver.lab.z-3.2,VI.y,{label:'the workbench',peace:true,r:1.2,margin:160})){use('Use the workbench','Workbench');if(!ver.panelOpen())fail('Workbench did not open');else{pick('Digit1');if(ver.inv.tonic<1)fail('Could not craft a tonic (materials '+JSON.stringify(ver.have)+')');tap('KeyE');if(ver.panelOpen())fail('E did not close the workbench');health.value=3;pick('KeyT');if(health.value!==5)fail('Key T did not use the tonic');}}
   end();
   begin('Jet bombing run over Mammoth Isle');c_travel(10,-60);tap('Digit7');if(P.mode!=='plane'||P.vehicle!==V.jet){fail('Key 7 did not board the jet');end();return;}
   var v=V.jet,g=v.obj.group.position,MI=window.MAMMOTH_ISLE,mm=E.mammoth,n=0;down('Space');while(n++<900&&v.grounded){if(v.v>22)down('KeyS');tick();}up('KeyS');if(v.grounded){fail('Jet did not take off');end();return;}
   while(n++<900&&g.y<110){if(v.pitch<.25)down('KeyS');else up('KeyS');tick();}up('KeyS');
   var th=mm.houses[7],tx=th.x,tz=th.z,before=mm.standing(),dropped=0,last=-99;n=0;while(n++<4500&&dropped<3){var d=Math.hypot(tx-g.x,tz-g.z),err=wrap(Math.atan2(-(tz-g.z),tx-g.x)-v.theta);up('KeyA');up('KeyD');up('KeyW');up('KeyS');if(err>.05)down('KeyA');else if(err<-.05)down('KeyD');if(g.y<80)down('KeyS');else if(g.y>115)down('KeyW');var ip=ver.predictImpact();if(ip&&Math.hypot(ip.x-tx,ip.z-tz)<11&&n-last>40){tap('KeyF');dropped++;last=n;}tick();if(dropped&&!ver.bombs.some(function(b){return b.live;})&&mm.standing()<before)break;}
   up('KeyA');up('KeyD');up('KeyW');up('KeyS');var m=0;while(m++<400&&ver.bombs.some(function(b){return b.live;}))tick();
   release();wait(150);st.notes.push('Dropped '+dropped+' bombs; buildings standing '+before+' → '+mm.standing()+' after '+Math.round(n/30)+' s of flight');if(mm.standing()>=before)fail('Bombs destroyed nothing');
   tap('KeyR');wait(3);if(!v.grounded)fail('R did not return the jet');else{tap('KeyE');if(P.mode!=='foot')fail('Could not leave the jet');}
   end();},
 godzilla:function(){var VI=window.VERDANT,Z=E.zilla,BU=VI.burrow,mouth=Z.mouth;begin('Godzilla: wake it on foot and run');if(!map('verdant')){end();return;}
   if(go(BU.x,BU.z-8,BU.y-BU.depth,{label:'the den',peace:true,r:3,margin:260,until:function(){return Z.state()!=='sleep';}})){if(Z.state()!=='hunt')fail('Walking into the burrow did not wake Godzilla ('+Z.state()+')');else{st.notes.push('Godzilla woke with the player '+Math.round(Math.hypot(Z.group.position.x-P.x,Z.group.position.z-P.z))+' m away');
     var g=Z.group.position,h0=health.value,ver=E.verdant;go(ver.lab.x-8,ver.lab.z-3.2,VI.y,{label:'the lab (to hide)',peace:true,sprint:true,r:3,margin:260});var calm=0;while(calm++<600&&Z.state()==='hunt')tick();st.notes.push('Hid in the lab with '+health.value+'/'+h0+' hearts; Godzilla '+Z.state()+' '+Math.round(Math.hypot(g.x-P.x,g.z-P.z))+' m away after '+Math.round(calm/30)+' s');if(!ver.inside())fail('Did not reach the lab');if(Z.state()==='hunt')fail('Godzilla kept hunting a player hidden in the lab');}}
   end();},
 zillabomb:function(){var Z=E.zilla,BU=window.VERDANT.burrow;begin('Godzilla: jet bombing run');c_travel(10,-60);health.value=5;health.hurtUntil=0;tap('Digit7');if(P.mode!=='plane'||P.vehicle!==V.jet){fail('Key 7 did not board the jet');end();return;}
   var v=V.jet,g=v.obj.group.position,ver=E.verdant,n=0;down('Space');while(n++<900&&v.grounded){if(v.v>22)down('KeyS');tick();}up('KeyS');if(v.grounded){fail('Jet did not take off');end();return;}
   var dropped=0,last=-99,resets=0,mode='approach';n=0;while(n++<6000&&Z.state()!=='down'){var asleep=Z.state()==='sleep'||Z.state()==='retreat',tx=asleep?Z.home.x:Z.group.position.x,tz=asleep?Z.home.z:Z.group.position.z,d=Math.hypot(tx-g.x,tz-g.z),ip=ver.predictImpact(),sightBearing=ip?Math.atan2(-(ip.z-g.z),ip.x-g.x):v.theta,bearing=Math.atan2(-(tz-g.z),tx-g.x),err=wrap(bearing-sightBearing);up('KeyA');up('KeyD');up('KeyW');up('KeyS');if(mode==='approach'&&d<260&&Math.abs(err)>.08)mode='extend';if(mode==='extend'&&d>650)mode='approach';if(mode==='extend')err=wrap(bearing+Math.PI-v.theta);if(err>.015)down('KeyA');else if(err<-.015)down('KeyD');if(v.v>70){up('Space');down('ShiftLeft');}else{up('ShiftLeft');down('Space');}
     var wantPitch=Math.max(-.2,Math.min(.3,(85-g.y)*.012));if(v.pitch<wantPitch-.03)down('KeyS');else if(v.pitch>wantPitch+.03)down('KeyW');
     if(v.grounded){resets++;if(resets>3){fail('Jet kept crashing');break;}var n2=0;while(n2++<900&&v.grounded){if(v.v>22)down('KeyS');tick();}up('KeyS');}
     if(v.bombs===0&&!ver.bombs.some(function(b){return b.live;})){fail('Out of bombs: Godzilla '+Z.hp()+'/10 after '+dropped+' drops');break;}
     if(ip&&d<500&&Math.hypot(ip.x-tx,ip.z-tz)<14&&n-last>30){tap('KeyF');dropped++;last=n;}tick();if(n%600===0)st.notes.push('t'+Math.round(n/30)+' jet '+Math.round(g.x)+','+Math.round(g.y)+','+Math.round(g.z)+' v'+Math.round(v.v)+' bombs '+v.bombs+' zilla '+Z.state()+' hp '+Z.hp());}
   release();st.notes.push('Dropped '+dropped+' bombs in '+Math.round(n/30)+' s; Godzilla '+Z.state()+' hp '+Z.hp()+' wins '+Z.save().wins+' · pilot hearts '+health.value+' · jet resets '+resets);if(Z.state()!=='down')fail('Godzilla was not brought down');
   tap('KeyR');wait(3);end();},
 warships:function(){var N=window.NAVAL,W=E.warfare;begin('Battleship: pier, bridge, helm, salvo');E.campaign.setFree(true);c_travel(N.pier.x,N.pier.z1-6);
   if(go(N.pier.x,N.pier.z2-2,N.pier.y+.15,{label:'the pier end',peace:true,r:2,margin:30})&&go(N.x+30,N.z,3.4,{label:'the battleship deck',peace:true,r:2.5,margin:60})&&go(N.x+9.2,N.z,9.6,{label:'the bridge helm',peace:true,r:2,margin:60})){use('Take the helm','Helm');if(P.vehicle!==V.battleship)fail('Helm did not take command');else{var g=W.ship.position,g0=g.clone();down('KeyW');for(var i=0;i<400;i++)tick();release();st.notes.push('Sailed '+Math.round(g.distanceTo(g0))+' m');if(g.distanceTo(g0)<30)fail('Battleship barely moved');var live0=W.shells.filter(function(s){return s.live;}).length;tap('KeyF');wait(2);var live1=W.shells.filter(function(s){return s.live;}).length;if(live1<=live0)fail('F did not fire the turrets');wait(300);tap('KeyE');if(P.mode!=='foot')fail('Could not leave the helm');}}
   end();
   begin('Battle plane: take off and strafe');c_travel(W.fighterHome.x-4,W.fighterHome.z);tap('KeyE');if(P.vehicle!==V.fighter){fail('E by the battle plane did not board it (prompt "'+prompt()+'")');end();return;}
   var v=V.fighter,fg=v.obj.group.position,n=0;down('Space');while(n++<900&&v.grounded){if(v.v>20)down('KeyS');tick();}up('KeyS');if(v.grounded){fail('Battle plane did not take off');end();return;}
   for(var i=0;i<120;i++){if(v.pitch<.2)down('KeyS');else up('KeyS');tick();}up('KeyS');var ammo0=v.ammo;down('KeyW');down('KeyF');for(var i=0;i<60;i++)tick();release();st.notes.push('Fired '+(ammo0-v.ammo)+' rounds from '+Math.round(fg.y)+' m');if(ammo0-v.ammo<20)fail('Holding F did not fire the wing guns');
   tap('KeyR');wait(3);if(!v.grounded)fail('R did not return the battle plane');end();},
 ooga:function(){var O=E.ooga,OG=window.OOGA,lv=O.levels[0];begin('Oogalopolis: Frost Hollow room 1 with real keys');E.campaign.setFree(true);c_travel(OG.gate.x-3,OG.gate.z);wait(3);
   use('Descend to FROST HOLLOW','Gate');if(!O.inLevel()){fail('Did not enter Frost Hollow');end();return;}
   hostile=function(){return O.live().map(function(q){return {group:q.group,hp:q.hp};});};var n=0;while(n++<5400&&!O.cleared()[0]){if(!fight(12)){tick();}if(health.value<=1){pick('Digit8');}}
   st.notes.push('Room 1 '+(O.cleared()[0]?'cleared':'NOT cleared')+' in '+Math.round(n/30)+' s, bones '+O.ammo.bone);if(!O.cleared()[0]){fail('Could not clear room 1');end();return;}
   var d=O.doors()[0];face(lv.A.x,lv.RZ[0]-10.2);go(lv.A.x,lv.RZ[0]-5,lv.fy,{label:'the iced door',peace:true,r:1.5,margin:12});tap('Digit3');face(lv.A.x,lv.RZ[0]-10.2);n=0;down('KeyF');while(n++<400&&d.iceHp>0)tick();release();st.notes.push('Ice '+(d.iceHp<=0?'melted':'still '+d.iceHp)+' after '+Math.round(n/30)+' s');if(d.iceHp>0)fail('Hot water did not melt the door');
   else{go(lv.A.x,lv.RZ[1]+7,lv.fy,{label:'room 2',peace:true,r:2,margin:12});if(O.room()!==1)fail('Did not reach room 2');}
   release();O.leave();end();},
 town:function(){begin('Boardwalk: hotel and cinema');if(!map('boardwalk')){end();return;}
   go(B.hotel.x,B.hotel.z-2.5,null,{label:'the hotel reception',peace:true,r:2})&&use('Ring the reception bell','Reception');
   if(st.ok&&go(B.cinema.x,B.cinema.z-4,null,{label:'the cinema seats',peace:true,r:3})){use('Start the movie','Cinema');if(!E.boardwalk.playing())fail('Movie did not start');use('Pause the movie','Cinema pause');}
   end();
   begin('Swimming out to the floating island');if(!map('village')){end();return;}
   if(go(B.raft.x,B.raft.z+5,1.5,{label:'the floating island wheel',peace:true,swim:true,margin:70,r:2})){use('Take the wheel','Raft wheel');if(P.vehicle!==V.raft)fail('Wheel did not take control');else{var g=V.raft.obj.group.position,g0=g.clone();down('KeyW');for(var i=0;i<600;i++){steer(V.raft,B.raft.x+10,B.raft.z+150);tick();}release();if(g.distanceTo(g0)<40)fail('Floating island only moved '+Math.round(g.distanceTo(g0))+' m');tap('KeyE');wait(3);if(P.mode!=='foot'||P.swim)fail('Stepping off the wheel failed');}}
   end();
   begin('Gnardog Derby');if(!map('derby')){end();return;}
   go(D.x-40,D.z+33,null,{label:'the derby booth',peace:true,r:2})&&use('Pick a Gnardog','Booth');if(st.ok&&go(D.x-54,D.z+33,null,{label:'the starter’s stand',peace:true,r:1.5})){use('Start the race','Gate');var n=0;while(E.derby.state()==='racing'&&n++<3600)tick();if(E.derby.state()!=='done')fail('Race did not finish in two minutes');else st.notes.push('Race lasted '+Math.round(n/30)+' s');}
   end();}
};
function c_travel(x,z){P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=terrainH(x,z);player.group.position.set(x,P.y,z);}
var which=new URLSearchParams(location.search).get('bot')||'town';out.scenario=which;SCENARIOS[which]();
}catch(e){out.errors.push('Bot crashed: '+e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' | '));if(st){st.ok=false;st.notes.push('crashed');out.results.push({name:st.name,ok:false,seconds:0,heartsLost:st.hits,knockOuts:st.kos,notes:st.notes});}}
finish();
})();

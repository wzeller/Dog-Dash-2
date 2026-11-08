/* Playability audit: walkable reachability from each arrival point, real frame-loop soak, vehicles, and knock-out checkpoints. */
(function(){
expeditions.campaign.setFree(true);
var report={area:'',unreachable:[],swimOnly:[],errors:[],notes:[],cells:0};
function done(){document.body.setAttribute('data-playthrough',encodeURIComponent(JSON.stringify(report)));}
try{
var C=window.COLOSSUS_ISLE,L=window.DEATH_TRAP.lava,S=window.SKY_WORLD,B=window.BOARDWALK,D=window.GNARDOG_DERBY,R=window.RED_PLANET,X=window.CRYSTAL,E=expeditions;
function foot(x,z,y){P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=y===undefined?Math.max(terrainH(x,z),platformY(x,z,terrainH(x,z)+1)):y;P.swim=false;player.group.position.set(P.x,P.y,P.z);keys={};health.value=5;health.downUntil=0;health.hurtUntil=0;}
function stepTo(from,tx,tz,allowSwim){P.x=from.x;P.z=from.z;P.y=from.y;P.mode='foot';var dist=Math.hypot(tx-from.x,tz-from.z),n=Math.ceil(dist/(2.6*.05))+3;keys={KeyW:true};
  for(var i=0;i<n;i++){var d=Math.hypot(tx-P.x,tz-P.z);if(d<.45)break;cam.yaw=Math.atan2(-(tz-P.z),tx-P.x);updateFoot(.05);if(P.swim&&!allowSwim){keys={};return null;}}
  keys={};if(Math.hypot(tx-P.x,tz-P.z)>.7)return null;return {x:P.x,z:P.z,y:P.y,swim:P.swim};}
function flood(spawn,bounds,allowSwim,limit){var g=2.5,seen={},queue=[spawn],out=[],dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  function key(s){return Math.round(s.x/g)+','+Math.round(s.z/g)+','+Math.round(s.y/1.1);}
  seen[key(spawn)]=1;
  while(queue.length&&out.length<(limit||45000)){var s=queue.shift();out.push(s);
    for(var k=0;k<8;k++){var tx=Math.round(s.x/g)*g+dirs[k][0]*g,tz=Math.round(s.z/g)*g+dirs[k][1]*g;if(tx<bounds[0]||tx>bounds[1]||tz<bounds[2]||tz>bounds[3])continue;
      var r=stepTo(s,tx,tz,allowSwim);if(!r)continue;var id=key(r);if(seen[id])continue;seen[id]=1;queue.push(r);}}
  return out;}
function reach(name,spawn,bounds,targets){var start={x:spawn[0],z:spawn[1],y:spawn[2]===undefined?Math.max(terrainH(spawn[0],spawn[1]),platformY(spawn[0],spawn[1],terrainH(spawn[0],spawn[1])+1)):spawn[2]};
  function hit(cells,t){return cells.some(function(s){return Math.hypot(s.x-t[1],s.z-t[2])<(t[4]||3.2)&&(t[3]===undefined||t[3]===null||Math.abs(s.y-t[3])<2.4);});}
  var dry=flood(start,bounds,false);report.cells+=dry.length;var missing=targets.filter(function(t){return !hit(dry,t);});
  if(missing.length){var wet=flood(start,bounds,true);report.cells+=wet.length;missing.forEach(function(t){if(hit(wet,t))report.swimOnly.push(name+' → '+t[0]);else report.unreachable.push(name+' → '+t[0]+' ('+Math.round(t[1])+','+Math.round(t[2])+(t[3]!==undefined&&t[3]!==null?','+Math.round(t[3]):'')+') from '+dry.length+' dry / '+wet.length+' wet cells');});}
  foot(start.x,start.z,start.y);}
function soak(label,n){for(var i=0;i<n;i++){try{frame();}catch(e){report.errors.push(label+': '+e.message+' @ '+String(e.stack||'').split('\n')[1]);return false;}}
  if(!isFinite(P.x)||!isFinite(P.y)||!isFinite(P.z)||!isFinite(camera.position.x)||!isFinite(camera.position.y)){report.errors.push(label+': non-finite player or camera position');return false;}return true;}
function knock(label,expect){health.value=0;health.downUntil=.0001;P.vehicle=null;P.mode='foot';soak(label+' knock-out',2);var ok=Math.hypot(P.x-expect.x,P.z-expect.z)<3&&(expect.y===undefined||Math.abs(P.y-expect.y)<1.5);if(!ok)report.errors.push(label+': knock-out respawned at '+Math.round(P.x)+','+Math.round(P.y)+','+Math.round(P.z)+' instead of '+Math.round(expect.x)+','+(expect.y===undefined?'ground':Math.round(expect.y))+','+Math.round(expect.z));if(P.swim)report.errors.push(label+': respawned swimming');}
var area=new URLSearchParams(location.search).get('area')||'soak';report.area=area;
var sx=C.ship.x,sz=C.ship.z,py=function(x,z){return E.planet.planetH(x,z);};
var AREAS={
 base:function(){reach('Home base',[4,4],[-70,100,-110,70],[['Red Planet launch console',R.launch.x,R.launch.z],['Crystal shrine',X.x,X.z,null,5],['Stun blaster rack',X.x-6,X.z+5,null,4],['Oogalopolis Gate',window.OOGA.gate.x-3,window.OOGA.gate.z,null,4],['Monorail kiosk',window.MONORAIL.stations[0].x+2,window.MONORAIL.stations[0].z,null,3],['Battle plane',E.warfare.fighterHome.x-4,E.warfare.fighterHome.z,null,5]]);},
 pool:function(){var MP=window.MOTOR_POOL;reach('Motor pool',[-128.5,130],[-140,-60,95,150],[['Fleet board',E.pool.board.x+1.5,E.pool.board.z,null,2.5],['Fighter bay',MP.bays[6].x,MP.bays[6].z+6,null,3],['Buggy bay',MP.bays[0].x,MP.bays[0].z-5,null,3]]);},
 powers:function(){var PW=E.powers,core=function(id){var k=PW.cores.filter(function(q){return q.p.id===id;})[0].group.position;return [id+' power-up',k.x,k.z,k.y,2];},AR=window.ARCADE,MI=window.MAMMOTH_ISLE,Bk=MI.bunker;
   reach('Hangar power-up',[4,4],[-70,100,-110,70],[core('stomp')]);reach('Waterfall and den power-ups',[-800,1162],[-905,-540,1125,1560],[core('dash'),core('mega')]);reach('Pyramid power-up',[-700,900],[-780,-620,760,935],[core('ghost')]);
   reach('Arcade power-up',[AR.pad.x,AR.pad.z,AR.isle.y],[-55,55,-1015,-785],[core('water')]);reach('Bunker power-up',[-1335,420],[-1430,-1320,360,450],[core('eagle')]);reach('Temple power-up',[C.mesa.x,C.mesa.z+25,160],[C.mesa.x-45,C.mesa.x+45,C.mesa.z-45,C.mesa.z+45],[core('heart')]);},
 alliance:function(){var AL=E.alliance,ALI=window.ALLIANCE,f0=AL.fleets[0];reach('Alliance Isle pier road',[ALI.pier.x+6,ALI.pier.z+6],[ALI.pier.x-10,ALI.x+40,ALI.z-60,ALI.z+60],[['Command post board',AL.post.x-4,AL.post.z,null,3],['Monorail kiosk',window.MONORAIL.stations[6].x+2,window.MONORAIL.stations[6].z,null,3]]);reach('Ranger Corps quarter',[f0.cx+10,f0.cz+12],[f0.cx-80,f0.cx+90,f0.cz-80,f0.cz+90],[[f0.S.name+' parade ground',f0.loop[0].x,f0.loop[0].z,null,4],[f0.S.name+' factory door',f0.rollOut.x,f0.rollOut.z,null,4],[f0.S.name+' hangar',f0.hangarOut.x,f0.hangarOut.z,null,5]]);},
 armory:function(){var AI=window.ARMORY,AM=E.armory;reach('Armory Island',[AI.pier.x+6,AI.pier.z+6],[AI.pier.x-10,AI.x+140,AI.z-110,AI.z+110],[['Gunsmith desk',AM.shops.gun.cx,AM.shops.gun.deskZ+1.6,AI.y,3],['Motor Armory desk',AM.shops.motor.cx,AM.shops.motor.deskZ+1.6,AI.y,3],['Firing line',AM.range.x,AM.range.lineZ-2,AI.y,3],['Car pad',AM.carPad.x+6,AM.carPad.z,AI.y,3],['Monorail kiosk',AI.kiosk.x+2,AI.kiosk.z,AI.y,3]]);},
 naval:function(){var N=window.NAVAL;reach('Naval pier',[N.pier.x,N.pier.z1-10],[-300,-180,280,420],[['Pier end',N.pier.x,N.pier.z2-2,N.pier.y+.15,2],['Battleship deck',N.x+30,N.z,3.4,3],['Battleship bridge helm',N.x+9.2,N.z,9.6,2.5]]);var TH=window.TRANSPORT,TS=expeditions.transport.ship;expeditions.transport.moor();for(var i=0;i<60;i++)expeditions.update(.05);function tw(lx,lz){var cs=Math.cos(TS.rotation.y),sn=Math.sin(TS.rotation.y);return [TS.position.x+lx*cs+lz*sn,TS.position.z-lx*sn+lz*cs];}var rt=expeditions.transport.rampTip(),dk=tw(0,0),hm=tw(-21,0);reach('DDS Mule',[rt.x-6,rt.z-6],[-300,-120,250,420],[['Ramp foot',rt.x,rt.z,rt.ground+.1,3],['Well deck',dk[0],dk[1],TH.deck.y,3],['Mule helm',hm[0],hm[1],TH.bridge.y,2.5]]);},
 village:function(){reach('Bramble Harbor',[80,151],[35,140,125,245],[['Picnic',80,174],['Net mending',53,182],['Beacon lens',108,153],['Harbor beacon',95,207],['Litter 1',67,193],['Litter 2',102,203],['Litter 3',119,209],['Mara',106,164],['Sleep cannon',69,197],['Sleep cannon east',99,194]]);
   reach('Floating island from the village',[80,151],[30,150,140,275],[['Floating island wheel',B.raft.x,B.raft.z+5,1.5,3]]);},
 storm:function(){reach('Stormbreak',[-302,270],[-345,-180,190,350],[['Stranded pup',-281,235],['Shelter',-260,260],['Planks',-286,291],['Stream log',-253,244],['Food supplies',-300,263],['Food bowls',-237,284],['Nervous animals',-228,259],['Storm pearl chest',-292,244]]);},
 moonmist:function(){reach('Moonmist',[207,280],[170,330,200,360],[['Kennel 1',239,267,null,4],['Kennel 2',260,295,null,4],['Kennel 3',276,249,null,4],['Moonmist silver chest',284,316]]);},
 fortress:function(){reach('Bastion Island',[178,40],[170,725,-20,100],[['Stun rack',581,40],['Pulse rack',619,1],['Archive chest',709,40]]);},
 tower:function(){reach('Skywatch and golden door',[120,66],[-90,180,20,175],[['Elevator',120,60,null,4],['Golden door',-65,152,null,5]]);},
 castle:function(){reach('Haunted castle',[850,-1045,22],[775,925,-1075,-925],[['Pip',850,-1038,22,4],['Ada',809,-997,22,4],['Cloak',800,-951,22,4],['Luma',885,-957,22,4],['Escape portal',897,-954,22,4]]);},
 homeland:function(){reach('Gnardog Reach harbor',[-820,-374],[-900,-740,-470,-300],[['Rover console',-801,-366,null,5],['Homecoming Harbor',-820,-374,null,12]]);},
 derby:function(){reach('Gnardog Derby',[-920,-650],[-1000,-760,-780,-600],[['Derby booth',D.x-40,D.z+33,null,4],['Starter stand',D.x-54,D.z+35.5,null,4],['Motor pool',D.x-30,D.z-44,null,6]]);},
 deathtrap:function(){reach('Death Trap Island',[-700,900],[-780,-620,760,935],[['Pyramid trap tile',-700,800,8,3]]);
   reach('Lava world',[E.deathtrap.arrival.x,E.deathtrap.arrival.z,L.y],[L.x-90,L.x+90,L.z-90,L.z+90],[['Coolant rack',L.x-64,L.z+30,L.y,4],['Zombie master',L.x+72-6,L.z+2,L.y,5],['Exit portal',L.x-70,L.z-30,L.y,4]]);},
 harbor:function(){reach('Colossus harbor',[346,1050],[265,470,950,1130],[['Depot console',C.depot.x-22,C.depot.z,null,4],['Pier end',275,1050,6,4],['Helipad',C.depot.x,C.depot.z-14,null,5],['Runway',C.runway.x,C.runway.z2-10,null,6]]);},
 city:function(){reach('Lantern City',[900,1058],[850,1150,940,1160],[['Ranger ATV',C.square.x+8,C.square.z-8,null,4],['Kennel',C.kennel.x,C.kennel.z+3,null,5],['Garage front',C.garage.x,C.garage.z-10,null,5],['City street',1020,1045,null,5]]);},
 ship:function(){reach('Cruise ship from the road',[sx,sz-205],[sx-155,sx+130,sz-210,sz+26],[['Pier',sx,sz-60,6],['Main deck',sx,sz-15,8],['Stern deck',sx-100,sz+2,8],['Ramp A middle',sx-90,sz+2,9.6,2.5],['Deck 1 roof',sx-72,sz+6,11.2],['Ramp B top / deck 2 roof',sx-62,sz+2,14.4],['Promenade strip',sx,sz+10,14.4],['Lounge',sx-50,sz,8],['Dining hall',sx-3,sz-4,8],['Cabin',sx+30,sz+9,8],['Far cabin',sx+66,sz-9,8],['Sun deck',sx-20,sz,17.6],['Bridge helm',sx+49,sz+2.5,14.4],['Swim deck',sx-138,sz,-.2],['Bow',sx+115,sz,8]]);},
 mesa:function(){reach('Sky Temple mesa',[C.mesa.x,C.mesa.z+25,160],[C.mesa.x-45,C.mesa.x+45,C.mesa.z-45,C.mesa.z+45],[['Portal',C.temple.x,C.temple.z,160,4],['Temple keeper',C.temple.x-9,C.temple.z+9,160,4]]);},
 sky:function(){reach('Sky World',[E.sky.arrival.x,E.sky.arrival.z,S.y],[S.x-165,S.x+165,S.z-135,S.z+135],[['Bike stand',S.x-40,S.z+70,S.y,4],['Sky Crown altar',E.sky.altar.x,E.sky.altar.z,null,4],['Return portal',S.x+140,S.z+30,null,4]]);},
 boardwalk:function(){reach('Boardwalk',[135,-40],[80,190,-120,-25],[['Hotel reception',B.hotel.x,B.hotel.z-3,null,3],['Cinema seats',B.cinema.x,B.cinema.z-4,null,4]]);reach('Boardwalk from the base',[4,4],[-10,190,-120,30],[['Boardwalk planks',135,-45,null,5]]);},
 planet:function(){var a=E.planet.arrival;reach('Red Planet',[a.x,a.z,py(a.x,a.z)],[R.x-235,R.x+235,R.z-235,R.z+235],[['Blaster rack',a.x+8,a.z,null,4],['Return capsule',a.x,a.z-12,null,4]].concat(E.planet.dogs.map(function(d,i){return ['Kennel '+(i+1),d.home.x,d.home.z,null,4];})));},
 mammoth:function(){var MI=window.MAMMOTH_ISLE,mm=E.mammoth,Bk=MI.bunker;
   reach('Mammoth village',[-1060,412],[-1345,-940,280,520],mm.houses.map(function(h){return ['Inside '+h.name,h.x,h.z,null,2.5];}).concat([['Town hall lever',mm.hall.x-6,mm.hall.z-4,null,3],['Battle car',MI.village.x+60,MI.village.z+4,null,4],['Pier end and marshal',MI.pier.x2-3,MI.pier.z,1.6,3]]));
   reach('Underground house',[-1335,420],[-1430,-1320,360,450],[['Bunker living room',Bk.x1+13,Bk.z1+7,mm.floorY,3],['Bunker bedroom',Bk.x1+3,Bk.z1+10,mm.floorY,3],['Bunker roof',Bk.x1+10,Bk.z1+7,MI.y,3]]);},
 bridges:function(){reach('Home base to the Mammoth Bridge',[4,4],[-365,40,-70,115],[['Mammoth Bridge, home end',-338,66,null,6]]);reach('Home base to the Colossus Bridge',[4,4],[-170,120,-20,392],[['Colossus Bridge, home end',14,372,null,6]]);
   reach('Colossus bridgehead to the ring road',[492,712],[450,730,690,900],[['Ring road junction',700,880,null,8]]);reach('Mammoth bridgehead to the village street',[-1034,300],[-1110,-1020,292,412],[['Main street',-1060,400,null,6]]);},
 arcade:function(){var AR=window.ARCADE,AL=AR.level;reach('Arcade Isle top',[AR.pad.x,AR.pad.z,AR.isle.y],[-55,55,-1015,-785],[['Portal',AR.portal.x-3,AR.portal.z,AR.isle.y,4],['Airstrip south end',0,-815,AR.isle.y,5]]);
   var sea=flood({x:0,z:-740,y:-1},[-110,110,-1060,-730],true,20000);if(sea.some(function(s){return s.y>30;}))report.errors.push('Arcade Isle can be reached from the sea without flying');report.cells+=sea.length;
   E.arcade.enter(0);reach('Dog Dash Classic room 1',[AL.x,E.arcade.rooms[0]+7.5,AL.y],[AL.x-11,AL.x+11,E.arcade.rooms[0]-11,E.arcade.rooms[0]+11],[['Way back to the isle',AL.x,E.arcade.rooms[0]+9,AL.y,3],['North door',AL.x,E.arcade.rooms[0]-9,AL.y,3],['Far corner',AL.x+8.5,E.arcade.rooms[0]-8.5,AL.y,2.5]]);E.arcade.leave();},
 verdant:function(){var VI=window.VERDANT,ver=E.verdant;var BU=VI.burrow,ZG=E.zilla;reach('Verdant Isle',[-800,1162],[-905,-540,1125,1560],[['Workbench',ver.lab.x-8,ver.lab.z-3.2,VI.y,3],['Burrow mouth',ZG.mouth.x,ZG.mouth.z-4,null,5],['Kaiju scale in the den',ZG.scales[0].x,ZG.scales[0].z,BU.y-BU.depth,3],['Waterfall crystals',VI.river[0][0]+12,VI.river[0][1]+10,null,6],['A vine bundle',ver.nodes.filter(function(n){return n.kind==='vine';})[0].x,ver.nodes.filter(function(n){return n.kind==='vine';})[0].z,null,4]]);},
 soak:function(){
   adventure.stage='done';
   ['free','coast','rescue','wild','storm','zombie','village','homeland','tower','tree','fortress','deathtrap','colossus','boardwalk','derby','planet','battle','mammoth','arcade','verdant','alliance','armory'].forEach(function(id){E.select(id);soak('Destination '+id,12);if(P.swim)report.errors.push('Destination '+id+' arrives in water');});
   E.select('level1');if(E.selected()==='level1')report.errors.push('Level 1 opened before the Sky World was conquered');
   E.select('colossus');foot(C.depot.x-22,C.depot.z);E.interact();
   Object.keys(V).forEach(function(k){var v=V[k],g=v.obj.group,p0=g.position.clone();if(v.locked){report.notes.push(k+' is locked (free roam): skipped');return;}E.select('colossus');if(k==='ship'){foot(sx+49,sz+2.5,14.4);E.interact();}else if(k==='raft'){foot(B.raft.x,B.raft.z+5,1.5);E.interact();}else teleportTo(v);
     if(P.vehicle!==v){report.errors.push('Could not board '+k);return;}
     keys=v.kind==='plane'||v.kind==='helicopter'?{Space:true,KeyS:v.kind==='plane'}:{KeyW:true};var t0=performance.now(),ok=true;while(performance.now()-t0<(k==='ship'?4000:2500)&&ok)ok=soak('Driving '+k,5);keys={};
     if(ok){var moved=g.position.distanceTo(p0);if(moved<(k==='ship'?1:2))report.errors.push(k+' barely moved when driven ('+moved.toFixed(2)+' m) at '+Math.round(p0.x)+','+Math.round(p0.z));
       setView(true,true);soak('First person in '+k,4);setView(false,true);
       var pg=pebble.group.position;if(k!=='motorcycle'&&k!=='ship'&&k!=='raft'&&k!=='battleship'&&k!=='transport'&&Math.hypot(pg.x-g.position.x,pg.z-g.position.z)>6)report.errors.push('Pebble is not riding the '+k+' ('+Math.round(Math.hypot(pg.x-g.position.x,pg.z-g.position.z))+' m away)');
       if(v.kind==='plane'||v.kind==='helicopter'){keys={ShiftLeft:true};var t1=performance.now();while(performance.now()-t1<6000&&!v.grounded)soak('Landing '+k,5);keys={};}
       if(k==='motorcycle'){var t2=performance.now();while(performance.now()-t2<3000&&v.airborne)soak('Settling bike',5);}
       P.y=g.position.y;exitVehicle();soak('After leaving '+k,4);if(P.mode!=='foot')report.notes.push('Could not leave the '+k+' after the drive (mode '+P.mode+')');else if(P.swim&&k!=='boat')report.notes.push('Leaving the '+k+' put the player in water');}
     P.mode='foot';P.vehicle=null;keys={};});
   E.colossus.moorShip();E.boardwalk.moorRaft();
   // the motor pool: every bay vehicle must be rideable straight after it is gathered (fresh spring/flight state)
   E.select('free');E.pool.gather();soak('Motor pool gather',4);E.pool.bays.forEach(function(b){var v=V[b.key];if(!v||v.locked)return;var g=v.obj.group,p0=g.position.clone();foot(g.position.x+2,g.position.z,g.position.y);teleportTo(v);if(P.vehicle!==v){report.errors.push('Could not board '+b.key+' at the motor pool');return;}
     keys=v.kind==='plane'||v.kind==='helicopter'?{Space:true,KeyS:v.kind==='plane'}:{KeyW:true};var ok=true,t0=performance.now();while(performance.now()-t0<1500&&ok)ok=soak('Motor pool '+b.key,5);keys={};
     if(ok&&(!isFinite(g.position.y)||!isFinite(camera.position.y)))report.errors.push(b.key+' from the motor pool went non-finite');if(ok&&g.position.distanceTo(p0)<1)report.errors.push(b.key+' barely moved from its motor pool bay');
     if(v.kind==='plane'||v.kind==='helicopter'){keys={ShiftLeft:true};var t1=performance.now();while(performance.now()-t1<6000&&!v.grounded)soak('Landing '+b.key,5);keys={};}P.y=g.position.y;exitVehicle();P.mode='foot';P.vehicle=null;keys={};});E.pool.gather();soak('Motor pool regather',4);
   E.select('deathtrap');E.deathtrap.fall();soak('Lava world',10);
   function hurts(label,creature,y){foot(creature.group.position.x+1.2,creature.group.position.z,y);health.value=5;health.hurtUntil=0;var t=performance.now();while(performance.now()-t<2500&&health.value===5)soak(label,3);if(health.value===5)report.errors.push(label+': standing beside it for 2.5 s cost no hearts');foot(P.x,P.z,y);}
   hurts('Lava zombie contact',E.deathtrap.zombies[3],L.y);var pool={x:L.x-40,z:L.z-40};foot(pool.x,pool.z,L.y);health.hurtUntil=0;soak('Lava pool',3);if(health.value===5)report.errors.push('Standing in a lava pool cost no hearts');knock('Lava world',{x:E.deathtrap.arrival.x,y:L.y,z:E.deathtrap.arrival.z});foot(L.x-64,L.z+30,L.y);E.interact();var m=E.deathtrap.master.group.position;now=1;foot(m.x-5,m.z,L.y);if(!E.deathtrap.sleeping())report.notes.push('Master awake at audit time');E.interact();foot(L.x-70,L.z-30,L.y);E.interact();if(E.deathtrap.inLava())report.errors.push('Could not leave the lava world in the soak');
   knock('Death Trap Island',{x:-700,z:900});
   E.select('colossus');knock('Colossus Isle',{x:C.harbor.x+6,z:C.harbor.z});
   foot(C.temple.x,C.temple.z,160);E.interact();soak('Sky World',10);hurts('Sky ghost contact',E.sky.ghosts[0],S.y);hurts('Sky zombie contact',E.sky.zombies[0],S.y);knock('Sky World',{x:E.sky.arrival.x,y:S.y,z:E.sky.arrival.z});
   foot(E.sky.arrival.x+3,E.sky.arrival.z,S.y);teleportTo(V.motorcycle);if(Math.abs(V.motorcycle.obj.group.position.y-S.y)>4)report.errors.push('Motorcycle is not waiting in the Sky World');P.mode='foot';P.vehicle=null;
   foot(E.sky.arrival.x,E.sky.arrival.z,S.y);E.interact();if(E.sky.inside())report.errors.push('Could not leave the Sky World in the soak');soak('Back at temple',4);
   E.select('planet');foot(R.launch.x,R.launch.z);E.interact();soak('Red Planet',10);hurts('Red Planet zombie contact',E.planet.zombies[0],py(E.planet.zombies[0].group.position.x,E.planet.zombies[0].group.position.z));var a=E.planet.arrival;knock('Red Planet',{x:a.x,y:py(a.x,a.z),z:a.z});foot(a.x,a.z-12,py(a.x,a.z-12));E.interact();if(E.planet.onPlanet())report.errors.push('Could not leave the Red Planet in the soak');
   E.openMap();soak('Map open',3);if(!E.mapOpen())report.errors.push('Harbor map did not open');else{var buttons=document.querySelectorAll('#harbor-map [data-trip]'),blank=[];document.querySelectorAll('#harbor-map [data-status]').forEach(function(s){if(!s.textContent)blank.push(s.dataset.status);});report.notes.push(buttons.length+' map destinations');if(blank.length)report.errors.push('Map status lines blank: '+blank.join(', '));if(!document.getElementById('army-line').textContent)report.errors.push('Army line blank');document.getElementById('harbor-map').close();}
   saveProgress();if(!/saved/i.test(journeyEl.textContent))report.errors.push('Save status: '+journeyEl.textContent.slice(-60));
 }
};
if(!AREAS[area])report.errors.push('Unknown area '+area);else AREAS[area]();
}catch(e){report.errors.push('Audit crashed: '+e.message+' @ '+String(e.stack||'').split('\n')[1]);}
done();
})();

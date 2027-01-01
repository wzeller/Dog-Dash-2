/* Optional destinations and Stormbreak's choose-any-three expedition. */
window.createExpeditions=function(c){
'use strict';
var T=c.THREE,selected='free',done=[false,false,false,false,false],carrying='',logs=0,calmed=0,reward=false;
var dialog=document.getElementById('harbor-map'),title=document.getElementById('journey-title'),bearing=document.getElementById('bearing-label'),mood=document.getElementById('friend-mood'),prompt=document.getElementById('interaction');
// Known world position of every map destination, for the harbor map and the free-roam compass. Matches select()'s travel() targets exactly.
// shape gives the island's real footprint (its own center/radius, which can differ from the pier/travel point above) for drawing an outline.
var TARGETS={
  deathtrap:{x:-700,z:900,label:'Death Trap Island',icon:'\u{1F3DB}',shape:{cx:window.DEATH_TRAP.x,cz:window.DEATH_TRAP.z,rx:window.DEATH_TRAP.r,rz:window.DEATH_TRAP.r}},
  colossus:{x:346,z:1050,label:'Colossus Isle',icon:'\u{1F6A2}',shape:{cx:window.COLOSSUS_ISLE.x,cz:window.COLOSSUS_ISLE.z,rx:window.COLOSSUS_ISLE.rx,rz:window.COLOSSUS_ISLE.rz}},
  level1:{x:900,z:1058,label:'Level 1',icon:'\u{1F43E}'},
  boardwalk:{x:135,z:-27,label:'Boardwalk',icon:'\u{1F3AC}',shape:{cx:window.BOARDWALK.x,cz:window.BOARDWALK.z,rx:window.BOARDWALK.w/2,rz:window.BOARDWALK.d/2}},
  derby:{x:-920,z:-650,label:'Gnardog Derby',icon:'\u{1F3C1}',shape:{cx:window.GNARDOG_DERBY.x,cz:window.GNARDOG_DERBY.z,rx:window.GNARDOG_DERBY.w/2,rz:window.GNARDOG_DERBY.d/2}},
  planet:{x:10,z:-70,label:'Red Planet',icon:'\u{1F680}',shape:{cx:window.RED_PLANET.x,cz:window.RED_PLANET.z,rx:window.RED_PLANET.r,rz:window.RED_PLANET.r}},
  mammoth:{x:-1060,z:412,label:'Mammoth Isle',icon:'\u{1F418}',shape:{cx:window.MAMMOTH_ISLE.x,cz:window.MAMMOTH_ISLE.z,rx:window.MAMMOTH_ISLE.rx,rz:window.MAMMOTH_ISLE.rz}},
  boss:{x:window.BOSS.pier.x+6,z:window.BOSS.pier.z+6,label:'Boss Island',icon:'\u{1F512}',shape:{cx:window.BOSS.x,cz:window.BOSS.z,rx:window.BOSS.rx,rz:window.BOSS.rz}},
  armory:{x:window.ARMORY.pier.x+6,z:window.ARMORY.pier.z+6,label:'Armory Island',icon:'\u{1F52B}',shape:{cx:window.ARMORY.x,cz:window.ARMORY.z,rx:window.ARMORY.rx,rz:window.ARMORY.rz}},
  library:{x:window.LIBRARY.x-46,z:window.LIBRARY.z+30,label:'The Ginormous Library',icon:'\u{1F4DA}',shape:{cx:window.LIBRARY.x,cz:window.LIBRARY.z,rx:window.LIBRARY.w/2+4,rz:window.LIBRARY.d/2+4}},
  libcastle:{x:window.LIB_CASTLE.kiosk.x+6,z:window.LIB_CASTLE.kiosk.z+6,label:'The Library Castle',icon:'\u{1F3F0}',shape:{cx:window.LIB_CASTLE.x,cz:window.LIB_CASTLE.z,rx:window.LIB_CASTLE.w/2,rz:window.LIB_CASTLE.d/2}},
  citadels:{x:window.GNARDOG_CITADELS.landing.x+6,z:window.GNARDOG_CITADELS.landing.z+6,label:'Gnardog Citadels',icon:'\u{1F3F0}',shape:{cx:window.GNARDOG_CITADELS.centre.x,cz:window.GNARDOG_CITADELS.centre.z,rx:170,rz:260}},
  colossal:{x:window.COLOSSUS_CASTLE.kiosk.x+6,z:window.COLOSSUS_CASTLE.kiosk.z+6,label:'The Colossus',icon:'\u{1F3F0}',shape:{cx:window.COLOSSUS_CASTLE.x,cz:window.COLOSSUS_CASTLE.z,rx:window.COLOSSUS_CASTLE.rx,rz:window.COLOSSUS_CASTLE.rz}},
  carfactory:{x:window.CAR_FACTORY.x+30,z:window.CAR_FACTORY.z-38,label:'The Car Factory',icon:'\u{1F3ED}'},
  longwall:{x:window.LONGWALL.kiosk.x+6,z:window.LONGWALL.kiosk.z+6,label:'Longwall',icon:'\u{1F3F0}',shape:{cx:window.LONGWALL.x,cz:700,rx:window.LONGWALL.w/2,rz:65}},
  keep:{x:window.GIANT_CASTLE.kiosk.x+6,z:window.GIANT_CASTLE.kiosk.z+6,label:'Stormkeep',icon:'\u{1F3EF}',shape:{cx:window.GIANT_CASTLE.x,cz:window.GIANT_CASTLE.z,rx:window.GIANT_CASTLE.w/2,rz:window.GIANT_CASTLE.d/2}},
  outpost:{x:window.OUTPOST.kiosk.x+6,z:window.OUTPOST.kiosk.z+6,label:'Hilltop Outpost',icon:'\u{1F5FC}',shape:{cx:window.OUTPOST.x,cz:window.OUTPOST.z,rx:window.OUTPOST.w/2,rz:window.OUTPOST.d/2}},
  mega:{x:window.MEGA_CITY.kiosk.x+6,z:window.MEGA_CITY.kiosk.z+6,label:'Pebble Heights',icon:'\u{1F306}',shape:{cx:window.MEGA_CITY.x,cz:window.MEGA_CITY.z,rx:window.MEGA_CITY.w/2,rz:window.MEGA_CITY.d/2}},
  hold:{x:window.STRONGHOLD.kiosk.x+6,z:window.STRONGHOLD.kiosk.z+6,label:'Thornwall',icon:'\u{1F3F0}',shape:{cx:window.STRONGHOLD.x,cz:window.STRONGHOLD.z,rx:window.STRONGHOLD.wallW/2,rz:window.STRONGHOLD.wallD/2}},
  army:{x:window.ARMY_BASE.kiosk.x+6,z:window.ARMY_BASE.kiosk.z+6,label:'Fort Pebble',icon:'\u{1FA96}',shape:{cx:window.ARMY_BASE.x,cz:window.ARMY_BASE.z,rx:window.ARMY_BASE.w/2,rz:window.ARMY_BASE.d/2}},
  airport:{x:window.AIRPORT.kiosk.x+6,z:window.AIRPORT.kiosk.z+6,label:'Alliance Airport',icon:'\u{2708}',shape:{cx:window.AIRPORT.x,cz:window.AIRPORT.z,rx:window.AIRPORT.w/2,rz:window.AIRPORT.d/2}},
  watchtower:{x:window.WATCHTOWER.x-40,z:window.WATCHTOWER.z-36,label:'The Watchtower',icon:'\u{1F5FC}',shape:{cx:window.WATCHTOWER.x,cz:window.WATCHTOWER.z,rx:window.WATCHTOWER.shelf/2,rz:window.WATCHTOWER.shelf/2}},
  city:{x:window.MAMMOTH_CITY.kiosk.x+6,z:window.MAMMOTH_CITY.kiosk.z+6,label:'Mammoth City',icon:'\u{1F3D9}',shape:{cx:window.MAMMOTH_CITY.x,cz:window.MAMMOTH_CITY.z,rx:window.MAMMOTH_CITY.w/2,rz:window.MAMMOTH_CITY.d/2}},
  jungle:{x:window.JUNGLE.kiosk.x+6,z:window.JUNGLE.kiosk.z+6,label:'Jungle Islands',icon:'\u{1F334}',shape:{cx:window.JUNGLE.x,cz:window.JUNGLE.z,rx:window.JUNGLE.rx,rz:window.JUNGLE.rz}},
  dungeon:{x:window.DUNGEON.kiosk.x+6,z:window.DUNGEON.kiosk.z+6,label:'Dungeon Islands',icon:'\u{1F5DD}',shape:{cx:window.DUNGEON.x,cz:window.DUNGEON.z,rx:window.DUNGEON.rx,rz:window.DUNGEON.rz}},
  killer:{x:window.KILLER.portals.home.x+8,z:window.KILLER.portals.home.z+8,label:'Killer Islands',icon:'\u{1F4A3}',shape:{cx:window.KILLER.x,cz:window.KILLER.z,rx:window.KILLER.rx,rz:window.KILLER.rz}},
  chopshop:{x:window.CHOPSHOP.pier.x+6,z:window.CHOPSHOP.pier.z+6,label:'Chop Shop Island',icon:'\u{1F697}',shape:{cx:window.CHOPSHOP.x,cz:window.CHOPSHOP.z,rx:window.CHOPSHOP.rx,rz:window.CHOPSHOP.rz}},
  alliance:{x:window.ALLIANCE.pier.x+6,z:window.ALLIANCE.pier.z+6,label:'Alliance Isle',icon:'⚓',shape:{cx:window.ALLIANCE.x,cz:window.ALLIANCE.z,rx:window.ALLIANCE.r,rz:window.ALLIANCE.r}},
  verdant:{x:-800,z:1162,label:'Verdant Isle',icon:'\u{1F334}',shape:{cx:window.VERDANT.x,cz:window.VERDANT.z,rx:window.VERDANT.rx,rz:window.VERDANT.rz}},
  arcade:{x:6,z:24,label:'Arcade Isle',icon:'\u{1F47E}',shape:{cx:window.ARCADE.isle.x,cz:window.ARCADE.isle.z,rx:window.ARCADE.isle.rx,rz:window.ARCADE.isle.rz}},
  battle:{x:window.CRYSTAL.x+9,z:window.CRYSTAL.z+9,label:'Final Battle',icon:'\u{1F48E}'},
  fortress:{x:178,z:40,label:'Bastion Island',icon:'\u{1F3F0}'},
  tree:{x:-65,z:156,label:'The Golden Door',icon:'\u{1F333}'},
  homeland:{x:-820,z:-374,label:'Gnardog Reach',icon:'\u{1F3D5}'},
  tower:{x:120,z:66,label:'Skywatch Tower',icon:'\u{1F5FC}'},
  free:{x:4,z:4,label:'Home base',icon:'\u{1F3E0}'},
  village:{x:80,z:151,label:'Bramble Harbor',icon:'\u{1F3A3}'},
  rescue:{x:-237,z:0,label:'Project Goodwill',icon:'\u{1F436}'},
  wild:{x:288,z:-250,label:'Wild Island',icon:'\u{1F3CD}'},
  zombie:{x:207,z:280,label:'Moonmist Island',icon:'\u{1F9DF}'},
  storm:{x:-302,z:270,label:'Stormbreak Island',icon:'⛈'}
};
// A simple top-down map: dots only (no permanent text) so the dense home-base cluster doesn't overlap the far-flung islands at this scale; names show on hover.
var mapCanvas=document.getElementById('harbor-map-canvas'),mapHover=document.getElementById('harbor-map-hover'),mapCtx=mapCanvas&&mapCanvas.getContext('2d'),mapProj=null;
var MAP_HOVER_DEFAULT='Hover an island or dot for its name · click anywhere on it to travel there · red = you';
function drawHarborMap(){
  if(!mapCtx)return;var w=mapCanvas.width,h=mapCanvas.height,ids=Object.keys(TARGETS);
  var xs=ids.map(function(id){return TARGETS[id].x;}).concat([c.P.x]),zs=ids.map(function(id){return TARGETS[id].z;}).concat([c.P.z]);
  var minX=Math.min.apply(null,xs)-150,maxX=Math.max.apply(null,xs)+150,minZ=Math.min.apply(null,zs)-150,maxZ=Math.max.apply(null,zs)+150;
  var pad=20,s=Math.min((w-pad*2)/(maxX-minX),(h-pad*2)/(maxZ-minZ));
  var ox=pad+((w-pad*2)-(maxX-minX)*s)/2-minX*s,oz=pad+((h-pad*2)-(maxZ-minZ)*s)/2-minZ*s;
  function px(x){return ox+x*s;}function pz(z){return oz+z*s;}
  mapProj={px:px,pz:pz,ids:ids,s:s};
  mapCtx.clearRect(0,0,w,h);mapCtx.fillStyle='#0d2436';mapCtx.fillRect(0,0,w,h);
  mapCtx.strokeStyle='#17384a';mapCtx.lineWidth=1;
  for(var gx=Math.ceil(minX/500)*500;gx<=maxX;gx+=500){mapCtx.beginPath();mapCtx.moveTo(px(gx)+.5,0);mapCtx.lineTo(px(gx)+.5,h);mapCtx.stroke();}
  for(var gz=Math.ceil(minZ/500)*500;gz<=maxZ;gz+=500){mapCtx.beginPath();mapCtx.moveTo(0,pz(gz)+.5);mapCtx.lineTo(w,pz(gz)+.5);mapCtx.stroke();}
  // Island outlines (real footprint, from the same radius the island's own terrain function uses), behind everything else.
  ids.forEach(function(id){var t=TARGETS[id];if(!t.shape)return;var cx=px(t.shape.cx),cz=pz(t.shape.cz),rx=Math.max(t.shape.rx*s,8),rz=Math.max(t.shape.rz*s,8);
    mapCtx.beginPath();mapCtx.ellipse(cx,cz,rx,rz,0,0,Math.PI*2);
    mapCtx.fillStyle=id===selected?'rgba(255,210,122,.16)':'rgba(142,249,237,.1)';mapCtx.fill();
    mapCtx.strokeStyle=id===selected?'rgba(255,210,122,.7)':'rgba(142,249,237,.45)';mapCtx.lineWidth=1.5;mapCtx.stroke();});
  // A small dot at the exact travel point, and a themed icon centered on the island (or on the dot, for landmarks with no footprint).
  ids.forEach(function(id){var t=TARGETS[id],x=px(t.x),z=pz(t.z);
    mapCtx.fillStyle=id===selected?'#ffd27a':'#8ef9ed';mapCtx.beginPath();mapCtx.arc(x,z,id===selected?5:3.5,0,Math.PI*2);mapCtx.fill();
    if(t.icon){var ix=t.shape?px(t.shape.cx):x,iz=t.shape?pz(t.shape.cz):z-9;mapCtx.font='15px sans-serif';mapCtx.textAlign='center';mapCtx.textBaseline='middle';mapCtx.fillText(t.icon,ix,iz);}});
  mapCtx.fillStyle='#ff6a5a';mapCtx.beginPath();mapCtx.arc(px(c.P.x),pz(c.P.z),5,0,Math.PI*2);mapCtx.fill();mapCtx.strokeStyle='#fff';mapCtx.lineWidth=1.5;mapCtx.stroke();
  if(mapHover)mapHover.textContent=MAP_HOVER_DEFAULT;
}
function mapNearest(e){
  if(!mapProj)return null;var r=mapCanvas.getBoundingClientRect(),cx=(e.clientX-r.left)*mapCanvas.width/r.width,cy=(e.clientY-r.top)*mapCanvas.height/r.height,best=null,bd=20;
  mapProj.ids.forEach(function(id){var t=TARGETS[id],d=Math.hypot(mapProj.px(t.x)-cx,mapProj.pz(t.z)-cy);if(d<bd){bd=d;best=id;}});
  if(best)return best;
  // Clicking anywhere inside a drawn island outline also counts, so a big island doesn't require hitting its exact (often edge-of-shore) pier dot.
  mapProj.ids.forEach(function(id){var t=TARGETS[id];if(!t.shape||best)return;var sx=mapProj.px(t.shape.cx),sz=mapProj.pz(t.shape.cz),rx=Math.max(t.shape.rx*mapProj.s,8),rz=Math.max(t.shape.rz*mapProj.s,8),dx=(cx-sx)/rx,dz=(cy-sz)/rz;
    if(dx*dx+dz*dz<=1)best=id;});
  return best;
}
if(mapCanvas){
  mapCanvas.addEventListener('mousemove',function(e){var id=mapNearest(e);if(mapHover)mapHover.textContent=id?TARGETS[id].label:MAP_HOVER_DEFAULT;});
  mapCanvas.addEventListener('mouseleave',function(){if(mapHover)mapHover.textContent=MAP_HOVER_DEFAULT;});
  mapCanvas.addEventListener('click',function(e){var id=mapNearest(e);if(id)select(id);});
}
var homeland=window.createGnardogHomeland(c);
var zombie=window.createZombieIsland(c),village=window.createFishingVillage(c);
var fortress=window.createFortressIsland(c);
var world=window.createIslandAdventures(c);world.equip(village.villagers);
c.kit=window.createCreatureKit(c);
var sky=window.createSkyWorld(c);c.enterSky=sky.enter;
var deathtrap=window.createDeathTrapIsland(c),colossus=window.createColossusIsle(c),level=window.createDogRescueLevel(c);
var boardwalk=window.createBoardwalk(c),derby=window.createGnardogDerby(c),planet=window.createRedPlanet(c);
function army(){var n=c.rescue.state().tamed+c.wild.state().tamed+zombie.save().dogs.filter(function(d){return d.safe;}).length+planet.freed();if(level.state()==='done')n++;if(village.save().reunited)n++;if(c.adventure.stage==='done')n++;n+=boss.freed()+dungeon.freed()+jungle.freed();return n;}
c.army=army;var battle=window.createCrystalBattle(c);var mammoth=window.createMammothIsle(c);c.mammothRef=function(){return mammoth;};var city=window.createMammothCity(c);var watch=window.createMammothWatchtower(c);var airport=window.createAllianceAirport(c);var base=window.createArmyBase(c);var hold=window.createStronghold(c);c.holdRef=function(){return hold;};var outpost=window.createOutpost(c);c.outpostRef=function(){return outpost;};c.armoryRef=function(){return armory;};var keep=window.createGiantCastle(c);var libcastle=window.createLibraryCastle(c);var longwall=window.createLongwall(c);c.longwallRef=function(){return longwall;};var music=window.createMusicAlbum(c);var shows=window.createDogDashShows(c);var colossal=window.createColossusCastle(c);var vguns=window.createVehicleGuns(c);var archery=window.createArchery(c);c.archeryRef=function(){return archery;};var rally=window.createRally(c);var mansion=window.createMansion(c);var portals=window.createCarPortals(c,Object.keys(TARGETS).map(function(id){var t=TARGETS[id];return {id:id,x:t.x,z:t.z,label:t.label};}));c.openMap=function(){openMap();};c.mapOpen=function(){return dialog.open;};var wild=window.createWildCreatures(c);c.wildRef=function(){return wild;};var mega=window.createMegaCity(c);var factory=window.createCarFactory(c);var horses=window.createHomeHorses(c);var library=window.createColossusLibrary(c);var spans=window.createIslandBridges(c);var arcade=window.createArcadeLevel(c);var verdant=window.createVerdantIsle(c);var zilla=window.createGodzilla(c,verdant);var whales=window.createWhales(c);var warfare=window.createWarfare(c);var ooga=window.createOogalopolis(c);var pool=window.createMotorPool(c);var gunship=window.createBattleHelicopter(c);var powers=window.createPowerUps(c);c.battleRef=function(){return battle;};var alliance=window.createAllianceIsle(c);var mono=window.createMonorail(c);var transport=window.createTransport(c);c.hitEnemies=function(p,r){[mammoth,deathtrap,sky,planet,battle,zilla,warbands,boss,homeland,killer,dungeon,jungle,hold,wild,citadels].forEach(function(m){if(m.bomb)m.bomb(p,r);});if(window.hitGnardogs)window.hitGnardogs(p,r,r>=4?3:r>=2?2:1);if(window.provokeGnardogs)window.provokeGnardogs(p,r);};c.gunAllowed=function(){return !ooga.inLevel()&&!arcade.inLevel()&&!sky.inside()&&!planet.onPlanet()&&!deathtrap.inLava()&&!world.realm()&&!mono.inside()&&!fortress.inside();};var armory=window.createArmoryIsland(c);var chopshop=window.createChopShopIsland(c);var citadels=window.createGnardogCitadels(c);c.citadelRef=function(){return citadels;};var warbands=window.createGnardogWarbands(c);c.verdantRef=function(){return verdant;};var boss=window.createBossIsland(c);var navy=window.createNavy(c);c.bridgeH=function(x,z){return spans.driveH(x,z);};var killer=window.createKillerIslands(c);var dungeon=window.createDungeonIslands(c);var jungle=window.createJungleIslands(c);var campaign=window.createCampaign(c,{zombie:zombie,deathtrap:deathtrap,planet:planet,verdant:verdant,zilla:zilla,ooga:ooga});var wildfire=window.createWildfire(c);var autodrive=window.createAutoDrive(c);var morehouses=window.createMoreHouses(c);shows.setHouses(morehouses);var acastle=window.createAllianceCastle(c,{mega:mega});var skyscrapers=window.createSkyscraperCollapse(c,mega);c.megaRef=function(){return mega;};var riverboats=window.createRiverBoats(c);var firedept=window.createFireDepartment(c,{squirt:riverboats.squirt});   /* last: every island has planted its trees and parked its vehicles by now */// Shootable vehicles (a Stormkeep request): a real bomb beside any parked vehicle wrecks it — it tips over, smokes and is locked
// for 45 seconds, then rights itself. The one you are in is spared.
var wrecks=[],smoke=[];for(var si=0;si<8;si++){var sm=new c.THREE.Mesh(new c.THREE.SphereGeometry(1,7,6),new c.THREE.MeshBasicMaterial({color:0x2a2a2e,transparent:true,opacity:.6}));sm.visible=false;c.scene.add(sm);smoke.push({mesh:sm,t:0,live:false});}
function wreckVehicle(v){if(v.wrecked||!v.obj||!v.obj.group)return;v.wrecked=45;v.wreckLocked=v.locked;v.locked=true;v.wreckName=v.name;v.name=v.name+' (wrecked)';v.v=0;v.obj.group.rotation.z=.35;wrecks.push(v);}
function stepWrecks(dt){var now=c.clock();for(var i=wrecks.length-1;i>=0;i--){var v=wrecks[i];v.wrecked-=dt;var g=v.obj.group;if(Math.random()<dt*3){var sm=smoke.find(function(q){return !q.live;});if(sm){sm.live=true;sm.t=0;sm.mesh.visible=true;sm.mesh.position.set(g.position.x,g.position.y+1.5,g.position.z);sm.mesh.scale.setScalar(.6);}}
    if(v.wrecked<=0){v.wrecked=0;g.rotation.z=0;v.locked=v.wreckLocked;v.name=v.wreckName;wrecks.splice(i,1);}}
  smoke.forEach(function(q){if(!q.live)return;q.t+=dt;q.mesh.position.y+=dt*2;q.mesh.scale.setScalar(.6+q.t*1.6);q.mesh.material.opacity=Math.max(0,.55-q.t*.3);if(q.t>1.8){q.live=false;q.mesh.visible=false;}});}
c.bomb=function(p,r,opts){if(!(opts&&opts.quiet))c.sfxBoom();var n=c.demolish(p,r);if(r>=2&&window.__wildfire)window.__wildfire.ignite(p,Math.min(r,6));if(r>=3)for(var vk in c.V){var vv=c.V[vk];if(!vv||vv===c.P.vehicle||!vv.obj||!vv.obj.group)continue;var q=vv.obj.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)<r+3&&Math.abs(q.y-p.y)<10)wreckVehicle(vv);}[mammoth,deathtrap,sky,planet,battle,zilla,warbands,boss,homeland,killer,dungeon,jungle,hold,wild,citadels,skyscrapers].forEach(function(m){if(m.bomb)m.bomb(p,r);});if(window.hitGnardogs)window.hitGnardogs(p,r,r>=4?3:r>=2?2:1);if(window.provokeGnardogs)window.provokeGnardogs(p,r);if(n)c.message('Boom! '+n+' things flattened.',1400);};
function locked(){return world.realm()||deathtrap.inLava()||sky.inside()||planet.onPlanet()||arcade.inLevel()||ooga.inLevel()||mono.riding()||verdant.panelOpen()||library.panelOpen()||armory.panelOpen()||chopshop.panelOpen()||factory.panelOpen()||music.panelOpen()||shows.panelOpen()||acastle.panelOpen();}
function checkpoint(){if(mono.inside())return mono.checkpoint();if(ooga.inLevel())return ooga.checkpoint();if(arcade.inLevel()||arcade.onIsle())return arcade.checkpoint();if(world.realm())return world.checkpoint();if(deathtrap.inLava())return deathtrap.checkpoint();if(sky.inside())return sky.checkpoint();if(planet.onPlanet())return planet.checkpoint();if(battle.active())return battle.checkpoint();if(selected==='level1')return level.checkpoint();if(selected==='deathtrap'||deathtrap.nearby())return deathtrap.checkpoint();if(selected==='colossus'||colossus.nearby())return colossus.checkpoint();if(selected==='mammoth'||mammoth.nearby())return mammoth.checkpoint();if(selected==='verdant'||verdant.nearby())return verdant.checkpoint();return null;}
var names=['Rescue the stranded pup','Repair the shelter','Clear the stream','Calm the nervous animals','Deliver food'];
function mat(color){return new T.MeshStandardMaterial({color:color,roughness:.85});}
var wood=mat(0x986343),leaf=mat(0x579a72),gold=mat(0xffc76b),blue=mat(0x4196b4),cream=mat(0xf2dfb7);
function box(name,x,z,w,h,d,material,lift){var m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,c.terrainH(x,z)+h/2+(lift||0),z);m.castShadow=m.receiveShadow=true;c.scene.add(m);return m;}
function label(text,x,z){return window.createHarborSign(c,text.toLowerCase().replace(/\b\w/g,function(s){return s.toUpperCase();}),x,z,{width:4.5});}
function pup(x,z,color){var g=new T.Group(),fur=mat(color);function part(w,h,d,px,py,pz){var m=new T.Mesh(new T.BoxGeometry(w,h,d),fur);m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m;}
  part(1.2,.65,.6,0,.7,0);part(.55,.55,.6,.65,1,0);part(.2,.45,.18,.65,1.35,-.24);part(.2,.45,.18,.65,1.35,.24);
  [-.4,.4].forEach(function(a){[-.22,.22].forEach(function(b){part(.18,.45,.18,a,.25,b);});});
  var tail=part(.55,.16,.16,-.8,.95,0);tail.rotation.z=-.5;g.position.set(x,c.terrainH(x,z),z);c.scene.add(g);return g;
}
// Landmarks make the five activities visible from different parts of the island.
box('Stormbreak landing',-306,270,8,.3,9,wood);
label('STORMBREAK · HELP ANY THREE',-301,270);
var shelter=box('Shelter platform',-260,260,10,.3,8,wood);
[-264,-256].forEach(function(x){[257,263].forEach(function(z){box('Shelter post',x,z,.3,3,.3,wood);});});
var roof=box('Repaired shelter roof',-260,260,11,.4,9,leaf,3);roof.visible=false;
label('SHELTER',-260,260);
var planks=box('Salvaged planks',-286,291,3,.8,2,wood);label('SALVAGED PLANKS',-286,291);
var food=box('Food supplies',-300,263,1.5,1.2,1.5,gold);label('FOOD SUPPLIES',-300,260);
var bowls=box('Empty food bowls',-237,284,2,.3,1,blue);label('FEEDING SPOT',-237,284);
var stream=box('Stormbreak stream',-247,244,20,.09,4,blue,.04),debris=[];
for(var i=0;i<3;i++){var log=box('Stream debris',-253+i*5,244,1.2,1,5,wood);log.rotation.y=.2*i;debris.push(log);}
label('BLOCKED STREAM',-247,240);
var lost=pup(-281,235,0xd6ad74);label('STRANDED PUP',-281,231);
var shy=[pup(-228,259,0x93735f),pup(-223,263,0x6a8089),pup(-229,267,0xce9873)];label('NERVOUS ANIMALS',-225,254);
// Scenery and barriers leave broad paths between activities.
[[-278,255],[-268,286],[-245,276],[-286,276]].forEach(function(p){var r=new T.Mesh(new T.DodecahedronGeometry(2.2),mat(0x78788c));r.position.set(p[0],c.terrainH(p[0],p[1])+1,p[1]);c.scene.add(r);c.colliders.push({x1:p[0]-1.6,x2:p[0]+1.6,z1:p[1]-1.6,z2:p[1]+1.6,y1:r.position.y-1,y2:r.position.y+2});});
var beacon=box('Stormbreak beacon',-263,261,.5,4,.5,gold);
var beaconLight=new T.PointLight(0xffd08a,0,45);beaconLight.position.set(-263,c.terrainH(-263,261)+5,261);c.scene.add(beaconLight);
var campLantern=box('Stormbreak kindness lantern',7,10,.5,1.5,.5,gold);campLantern.visible=false;
var campLight=new T.PointLight(0xffd08a,0,25);campLight.position.set(7,c.terrainH(7,10)+2,10);c.scene.add(campLight);
function total(){return done.filter(Boolean).length;}
function refresh(){roof.visible=done[1];planks.visible=!done[1]&&carrying!=='planks';food.visible=!done[4]&&carrying!=='food';debris.forEach(function(d,i){d.visible=i>=logs;});shy.forEach(function(p,i){p.scale.setScalar(i<calmed?1.12:1);});bowls.material=done[4]?gold:blue;beaconLight.intensity=reward?2:0;campLight.intensity=reward?1.5:0;campLantern.visible=reward;}
function finish(i){if(done[i])return;done[i]=true;c.chime();c.message(names[i]+' — complete!',2600);
  if(total()>=3&&!reward){reward=true;c.message('Stormbreak is recovering! You earned a kindness lantern at camp. Keep exploring or return anytime.',6500);}refresh();}
function near(x,z){return Math.hypot(c.P.x-x,c.P.z-z)<4;}
function activity(){
  if(c.P.mode!=='foot')return null;
  if(!done[0]&&carrying!=='pup'&&near(-281,235))return {text:carrying?'Finish your delivery first':'E · Invite the pup to follow',run:function(){if(!carrying){carrying='pup';c.message('Lead the pup to the shelter in the center of the island.',3200);}}};
  if(near(-260,260)&&carrying==='pup')return {text:'E · Settle the pup at the shelter',run:function(){carrying='';finish(0);}};
  if(!done[1]&&near(-286,291))return {text:carrying?'Finish your delivery first':'E · Collect shelter planks',run:function(){if(!carrying){carrying='planks';refresh();c.message('Carry these planks to the central shelter.',2600);}}};
  if(near(-260,260)&&carrying==='planks')return {text:'E · Repair the shelter roof',run:function(){carrying='';finish(1);}};
  if(!done[2]&&logs<3&&near(-253+logs*5,244))return {text:'E · Remove fallen log ('+(logs+1)+'/3)',run:function(){logs++;if(logs===3)finish(2);else{refresh();c.chime();}}};
  if(!done[3]&&calmed<3&&near(shy[calmed].position.x,shy[calmed].position.z))return {text:'E · Offer a gentle treat ('+(calmed+1)+'/3)',run:function(){calmed++;if(calmed===3)finish(3);else{refresh();c.chime();}}};
  if(!done[4]&&near(-300,263))return {text:carrying?'Finish your delivery first':'E · Pick up food supplies',run:function(){if(!carrying){carrying='food';refresh();c.message('Take the food to the feeding spot on the east shore.',2600);}}};
  if(carrying==='food'&&near(-237,284))return {text:'E · Fill the food bowls',run:function(){carrying='';finish(4);}};
  return null;
}
function pause(){zombie.setActive(false);c.rescue.pause();c.wild.pause();c.home.leave();}
var guide=null,beacon=new c.THREE.Mesh(new c.THREE.CylinderGeometry(2.5,2.5,500,10,1,true),new c.THREE.MeshBasicMaterial({color:0x8fe3ff,transparent:true,opacity:.3,side:c.THREE.DoubleSide,depthWrite:false}));beacon.visible=false;c.scene.add(beacon);
function guideMode(){var el=document.getElementById('map-guide');return !!(el&&el.checked);}
function stepGuide(dt){var gt=guide?TARGETS[guide]:null;if(gt){var gd=Math.hypot(gt.x-c.P.x,gt.z-c.P.z);if(gd<60){guide=null;gt=null;c.message('🧭 You made it!',3000);c.chime();}else{var k=Math.min(1,700/gd);beacon.visible=true;beacon.position.set(c.P.x+(gt.x-c.P.x)*k,250,c.P.z+(gt.z-c.P.z)*k);beacon.rotation.y=c.clock()*.5;}}if(!gt)beacon.visible=false;}
function pointTheWay(id){if(!TARGETS[id]||TARGETS[id].x===undefined)return;guide=id;if(dialog.open)dialog.close();c.message('🧭 Pointing the way to '+TARGETS[id].label+' — follow the light beam and the arrow at the top of the screen.',5000);c.chime();}
function select(id){if(guideMode()&&TARGETS[id]&&TARGETS[id].x!==undefined){pointTheWay(id);return;}if(locked()){c.message(world.realm()?'Find the cloak and alternate portal to return to the island.':'This realm is sealed. Find its exit portal first.',4000);return;}if(['free','alliance','armory','chopshop','boss','killer','dungeon','jungle','city','watchtower','colossal','carfactory','libcastle','longwall','keep','citadels','outpost','mega','hold','army','airport','library','coast','rescue','wild','storm','zombie','village','homeland','tower','tree','fortress','deathtrap','colossus','level1','boardwalk','derby','planet','battle','mammoth','arcade','verdant'].indexOf(id)<0)return;if(id==='level1'&&!sky.beaten()){c.message('Level 1 unlocks after you conquer the Sky World. Fly the helicopter to the Sky Temple on Colossus Isle.',6000);return;}pause();selected=id;travelling=true;c.clearInput();level.setActive(id==='level1');
  if(id==='deathtrap'){c.travel(-700,900,{x:-700,z:800});c.message('Death Trap Island. A pyramid waits to the north — the trap inside leads somewhere hot.',6000);}
  if(id==='colossus'){c.travel(346,1050,{x:358,z:1000});c.message('Colossus Isle: deliver every vehicle at the depot, tour four villages and Lantern City, board the cruise ship, or fly to the Sky Temple.',7000);}
  if(id==='level1'){c.travel(900,1058,{x:908,z:1042});level.start();}
  if(id==='boardwalk'){c.travel(135,-27,{x:135,z:-75});c.message('The boardwalk: the Lego Hotel lobby is open, the Cove Cinema is showing the trailer, and the floating island waits in Bramble Harbor bay.',7000);}
  if(id==='derby'){c.travel(-920,-650,{x:-900,z:-680});c.message('Gnardog Derby: pick a racer at the booth, start the race at the gate, and visit the Gnardog-sized motor pool.',6000);}
  if(id==='planet'){c.travel(10,-70,{x:14,z:-78});c.message('The rocket is fuelled. E at the launch console flies to the Red Planet.',5000);}
  if(id==='mammoth'){c.travel(-1060,412,{x:-1180,z:400});c.message('Mammoth Isle, the biggest of all. Every door opens, the battle car is on the main street, the underground house is west along the road, and the jetski race starts at the pier behind you.',9000);}
  if(id==='library'){var LB=window.LIBRARY;c.travel(LB.x-46,LB.z+30,{x:LB.x,z:LB.z});c.message('The Ginormous Library on Colossus Isle. Players\' books are on the NEW BOOKS wall; E at the desk adds yours.',6000);}
  if(id==='libcastle'){var LK=window.LIB_CASTLE.kiosk;c.travel(LK.x+6,LK.z+6,{x:window.LIB_CASTLE.x,z:window.LIB_CASTLE.z});c.message('The Library Castle. The south gate is ahead; the keep\'s door faces it. The lift on the keep\'s east side goes up to the floors and the roof — and DOWN to the dungeon, where the escape boat waits on the underground river.',8000);}
  if(id==='citadels'){var CL=window.GNARDOG_CITADELS.landing;c.travel(CL.x+6,CL.z+6,{x:window.GNARDOG_CITADELS.pads[0].x,z:window.GNARDOG_CITADELS.pads[0].z});c.message('The Gnardog Citadels. Fangspire is ahead — five gnardog castles joined by bridges, and everything in them shoots. Bomb inside the walls to bring one down.',8000);}
  if(id==='colossal'){var CK=window.COLOSSUS_CASTLE.kiosk;c.travel(CK.x+6,CK.z+6,{x:window.COLOSSUS_CASTLE.x,z:window.COLOSSUS_CASTLE.z});c.message('The Colossus — the biggest castle, on its own island. Through the outer gate and the inner gate to the keep: its glass lift on the east side goes to all seven floors and the roof cannons.',8000);}
  if(id==='carfactory'){var CF=window.CAR_FACTORY;c.travel(CF.x+30,CF.z-38,{x:CF.x,z:CF.z});c.message('The Car Factory: design a car, truck, tank or motorcycle at the desk inside, and drive it through the car portal in the parking lot to any island.',7000);}
  if(id==='longwall'){var LK=window.LONGWALL.kiosk;c.travel(LK.x+6,LK.z+6,{x:window.LONGWALL.x,z:window.LONGWALL.z});c.message('Longwall, the fourth castle. The three workshops are ahead, the south gate beyond them; ramps at the keep\'s west end climb to the roof cannons, and the dungeon lies under its east end.',8000);}
  if(id==='keep'){var GK=window.GIANT_CASTLE.kiosk;c.travel(GK.x+6,GK.z+6,{x:window.GIANT_CASTLE.x,z:window.GIANT_CASTLE.z});c.message('Stormkeep. The south gate is ahead: the Great Hall through the keep\'s door, the glass lift on its east side stops at every floor and the roof, the War Horn is in the War Room, the museum is in the east courtyard.',8000);}
  if(id==='outpost'){var OK=window.OUTPOST.kiosk;c.travel(OK.x+6,OK.z+6,{x:window.OUTPOST.x,z:window.OUTPOST.z});c.message('The Hilltop Outpost: walk or drive the ramp up the ginormous watchtower, the lookout house on top has the armory; bombers take off west.',6000);}
  if(id==='mega'){var MK=window.MEGA_CITY.kiosk;c.travel(MK.x+6,MK.z+6,{x:window.MEGA_CITY.x,z:window.MEGA_CITY.z});c.message('Pebble Heights: a hundred houses to walk into west of the river, twenty skyscrapers with glass lifts east of it.',6000);}
  if(id==='hold'){var HK=window.STRONGHOLD.kiosk;c.travel(HK.x+6,HK.z+6,{x:window.STRONGHOLD.x,z:window.STRONGHOLD.z});c.message('Thornwall: man the wall cannons, climb five floors of rooms up the atrium ramps, meet the house, collect guns, arm up in the armory — and clear out the spiders.',6500);}
  if(id==='army'){var BK=window.ARMY_BASE.kiosk;c.travel(BK.x+6,BK.z+6,{x:window.ARMY_BASE.x,z:window.ARMY_BASE.z});c.message('Fort Pebble: man a flak gun on the corners (E, then click), fly a Hawk from the apron, or take a bomber helicopter up (B drops).',6000);}
  if(id==='airport'){var AK=window.AIRPORT.kiosk;c.travel(AK.x+6,AK.z+6,{x:window.AIRPORT.x,z:window.AIRPORT.z});c.message('Alliance Airport: eighty transports on the apron, two Hercules to fly, and the troops boarding all day.',6000);}
  if(id==='watchtower'){var WT=window.WATCHTOWER;c.travel(WT.x-40,WT.z-36,{x:WT.x,z:WT.z});c.message('The ginormous watchtower. Drive or walk the railed ramp round all four sides to the cabin on top.',6000);}
  if(id==='city'){var CK=window.MAMMOTH_CITY.kiosk;c.travel(CK.x+6,CK.z+6,{x:window.MAMMOTH_CITY.x,z:window.MAMMOTH_CITY.z});c.message('Mammoth City: skyscrapers with lifts to every floor, the Grand Hotel, the First Bank and Pebble\'s Pizza. Jobs at the pizza counter.',7000);}
  if(id==='jungle'){var JK=window.JUNGLE.kiosk;c.travel(JK.x+6,JK.z+6,{x:window.JUNGLE.x,z:window.JUNGLE.z});c.message('Jungle Islands. The SAC castle, the bomb blowing-up station, the temple with the castle key — and bombs on every bridge.',8000);}
  if(id==='dungeon'){var DK=window.DUNGEON.kiosk;c.travel(DK.x+6,DK.z+6,{x:window.DUNGEON.x,z:window.DUNGEON.z});c.message('Dungeon Islands. Three isles in a chain: hounds, kennels, bombed bridges, helipads, and dungeons under the gatehouses — the super dungeon is in the south.',8000);}
  if(id==='killer'){var KP=window.KILLER.portals.home;c.travel(KP.x+8,KP.z+8,{x:window.KILLER.x,z:window.KILLER.z});c.message('Killer Islands — no luck. Five isles of bombs, death traps, launching shuttles, sharks and acid, joined by bridges. The dial behind you is the portal home.',8000);}
  if(id==='boss'){c.travel(window.BOSS.pier.x+6,window.BOSS.pier.z+6,{x:window.BOSS.x,z:window.BOSS.z});c.message('Boss Island — the Super Prison. Follow the road to the gate. Capture the three flags to silence the towers, open the cell blocks, and face the Warden in the cave.',8000);}
  if(id==='armory'){c.travel(window.ARMORY.pier.x+6,window.ARMORY.pier.z+6,{x:window.ARMORY.x,z:window.ARMORY.z});c.message('Armory Island. Follow the dirt road up through the jungle to the compound: the Gunsmith\'s Armory builds a gun to your design, the Motor Armory builds your own battle car.',8000);}
  if(id==='chopshop'){c.travel(window.CHOPSHOP.pier.x+6,window.CHOPSHOP.pier.z+6,{x:window.CHOPSHOP.x,z:window.CHOPSHOP.z});c.message('Chop Shop Island. Follow the road to the garage: E at the desk designs a new car — style, wheels, colours, accessories and a weapon. Build as many as you like, up to six.',8000);}
  if(id==='alliance'){c.travel(window.ALLIANCE.pier.x+6,window.ALLIANCE.pier.z+6,{x:1400,z:-700});c.message('Alliance Isle. Four fleets drill in their own quarters and build tanks and boats on their own. Pledge them at the command post in the middle and they will join the Final Battle.',8000);}
  if(id==='verdant'){c.travel(-800,1162,{x:-800,z:1450});c.message('Verdant Isle. Follow the path into the rainforest: the ruined lab in the middle has a workbench that turns forest materials into items for other missions.',8000);}
  if(id==='arcade'){c.travel(6,24,{x:0,z:-900});c.message('Arcade Isle is a sea stack due north of this runway, and you have to fly there. Take the plane (3) or helicopter (6) and land on top to find the portal to Dog Dash Classic.',9000);}
  if(id==='battle'){c.travel(window.CRYSTAL.x+9,window.CRYSTAL.z+9,window.CRYSTAL);c.message(battle.won()?'The crystal shrine. Sound the alarm again for a rematch.':'The crystal shrine. Gather ten friends, take the stun blaster, then E sounds the alarm.',6000);}
  if(id==='fortress'){c.travel(178,40);c.message('Cross the bridge to Bastion Island. A stun blaster awaits outside the stronghold’s west door.',6000);}
  if(id==='tree'){c.travel(-65,156);c.message('A golden door glows in the great tree. E enters the haunted realm.',5000);}
  if(id==='homeland'){c.travel(-820,-374);c.message('Gnardog Reach: explore freely. Deliver the rover from the harbor console.',6000);}
  if(id==='tower'){c.travel(120,66);c.message('Skywatch Tower: E at the elevator to ride up to the rooftop pool and helicopter.',5500);}
  if(id==='free')c.travel(4,4);
  if(id==='village'){c.travel(80,151);c.message('Welcome to Bramble Harbor! Visit the noticeboard. Picnic deliveries and finding Biscuit are available in any order.',6500);}
  if(id==='coast'){var s=c.adventure.stage;c.travel(s==='coast'||s==='done'?4:s==='lead'||s==='garden'?164:174,s==='coast'||s==='done'?4:s==='lead'||s==='garden'?144:108);c.startCoast();}
  if(id==='rescue'){c.travel(-237,0);c.rescue.resume();}
  if(id==='wild'){c.travel(288,-250);c.wild.resume();}
  if(id==='zombie'){c.travel(207,280);zombie.setActive(true);c.message('Moonmist Island: F fires water. Defeat the guards, E opens kennels, then lead the dogs to the glowing safe haven.',6500);}
  if(id==='storm'){c.travel(-302,270);c.message(reward?'Welcome back. The remaining activities are still here.':'Help with any three activities, in any order. E interacts when you are close.',5000);}
  if(dialog.open)dialog.close();refresh();

  travelling=false;if(portals.pending())portals.arrive(id);}
function openMap(){if(locked()){c.message(world.realm()?'The portal is sealed. Find friends and the silver cloak to escape.':'This realm is sealed. Find its exit portal first.',4000);return;}c.clearInput();if(document.pointerLockElement)document.exitPointerLock();
  document.querySelector('[data-status="coast"]').textContent=c.adventure.stage==='done'?'Friendship complete · Revisit anytime':'Optional · Available now';
  ['rescue','wild'].forEach(function(id){var s=c[id].state();document.querySelector('[data-status="'+id+'"]').textContent=s.complete?'Complete · Revisit anytime':s.tamed+'/'+s.total+' tamed · Available now';});
  document.querySelector('[data-status="storm"]').textContent=total()+'/5 activities · '+(reward?'Lantern earned':'Any 3 earn the lantern');
  var vs=village.save();document.querySelector('[data-status="village"]').textContent=vs.delivered.filter(Boolean).length+'/3 picnic baskets · '+(vs.reunited?'Biscuit home':'Find Biscuit');
  var zs=zombie.save();document.querySelector('[data-status="zombie"]').textContent=zs.hp.filter(function(h){return h===0;}).length+'/5 defeated · '+zs.dogs.filter(function(d){return d.safe;}).length+'/3 dogs safe';
  var ds=deathtrap.save();document.querySelector('[data-status="deathtrap"]').textContent=ds.escaped?'Lava world escaped · Revisit anytime':'Pyramid trap · Dare it anytime';
  var cs=colossus.save();document.querySelector('[data-status="colossus"]').textContent=Object.keys(cs.visited||{}).length+'/8 places visited · '+(sky.beaten()?'Sky World conquered':'Sky Temple by helicopter');
  document.querySelector('[data-status="level1"]').textContent=level.state()==='done'?'Complete · Revisit anytime':sky.beaten()?(level.state()==='idle'?'Unlocked · Available now':'In progress'):'Locked · Conquer the Sky World';
  document.querySelector('[data-status="derby"]').textContent=derby.save().races+' races run · '+derby.save().wins+' winning picks';
  var ps=planet.save();document.querySelector('[data-status="planet"]').textContent=ps.freed.filter(Boolean).length+'/20 dogs freed · '+ps.hp.filter(function(h){return h===0;}).length+'/24 zombies';
  document.querySelector('[data-status="battle"]').textContent=battle.won()?'Ultimate battle won · Rematch anytime':army()>=10?'Army ready · Sound the alarm':'Army '+army()+'/10 needed';
  document.querySelector('[data-status="arcade"]').textContent=arcade.complete()?'Level 1 complete'+(arcade.save().best?' · Best run '+arcade.save().best+' s':''):'Fly north from the runway';
  var bst=document.querySelector('[data-status="boss"]');if(bst)bst.textContent=(boss.liberated()?'Liberated':'Flags '+boss.captured()+'/3')+' · prisoners freed '+boss.freed()+'/12'+(boss.warden.dead?' · Warden slain':'');
  var ars=armory.built();var arEl=document.querySelector('[data-status="armory"]');if(arEl)arEl.textContent=(ars.gun?'Gun: '+armory.gun().name:'No gun designed yet')+' · '+(ars.car?'Car: '+armory.car().name:'No battle car yet');
  var ctEl=document.querySelector('[data-status="city"]');if(ctEl)ctEl.textContent=city.job.coins+' coins · '+city.job.delivered+' deliveries'+(city.bank.taken?' · vault emptied':'');
  var jgEl=document.querySelector('[data-status="jungle"]');if(jgEl)jgEl.textContent=(jungle.keys.castle?'castle key ✓':'castle key ✗')+' · '+(jungle.gate.open?'gate open':'gate locked')+' · pups '+jungle.freed()+'/3';
  var dgEl=document.querySelector('[data-status="dungeon"]');if(dgEl)dgEl.textContent='pups freed '+dungeon.freed()+'/10'+(dungeon.keeperDead()?' · Keeper beaten':'');
  var klEl=document.querySelector('[data-status="killer"]');if(klEl)klEl.textContent=killer.mines.filter(function(m){return m.gone<=0;}).length+' bombs live · '+killer.shuttles.filter(function(s){return s.state==='pad';}).length+' shuttles on the pads';
  var csEl=document.querySelector('[data-status="chopshop"]');if(csEl)csEl.textContent=chopshop.save().cars.length+'/6 cars built';
  var als=alliance.save();document.querySelector('[data-status="alliance"]').textContent=(als.pledged?'Pledged to the Final Battle':'Not yet pledged')+' · '+als.tanks.reduce(function(a,b){return a+b;},0)+' tanks, '+als.boats.reduce(function(a,b){return a+b;},0)+' boats built';
  var vs=verdant.save();document.querySelector('[data-status="verdant"]').textContent=(vs.inv.tonic+vs.inv.cloak+vs.inv.cell+vs.inv.mega)+' items made · '+Object.keys(vs.have).reduce(function(n,k){return n+vs.have[k];},0)+' materials carried'+(zilla.save().wins?' · Godzilla driven off '+zilla.save().wins+'×':'');
  var ms=mammoth.save();document.querySelector('[data-status="mammoth"]').textContent=mammoth.standing()+'/17 buildings standing · '+(ms.best?'Best race: '+['','1st','2nd','3rd','4th','5th'][ms.best]:'Jetski race open');
  document.getElementById('army-line').textContent='Your army: '+army()+' friends (tamed Gnardogs, rescued dogs, Pebble, Biscuit and Pepper).';
  drawHarborMap();
  if(!dialog.open)campaign.refreshPanel();dialog.showModal();
}
document.getElementById('harbor-open').addEventListener('click',openMap);
var resetArmed=false,resetButton=document.getElementById('reset-save');resetButton.addEventListener('click',function(){if(!resetArmed){resetArmed=true;resetButton.textContent='Really start over? Click again to erase';document.getElementById('reset-note').textContent='Every mission, island, vehicle and crafted item goes back to the beginning.';setTimeout(function(){resetArmed=false;resetButton.textContent='Start a new game…';},6000);return;}c.resetSave();});
document.getElementById('harbor-close').addEventListener('click',function(){dialog.close();});
dialog.addEventListener('close',c.clearInput);dialog.addEventListener('close',function(){setTimeout(function(){if(!travelling)portals.cancel();},50);});var travelling=false;
dialog.querySelectorAll('[data-trip]').forEach(function(b){b.addEventListener('click',function(){select(b.dataset.trip);});});dialog.querySelectorAll('[data-guide]').forEach(function(b){b.addEventListener('click',function(){pointTheWay(b.dataset.guide);});});
function update(dt){
  music.tick();colossal.update(dt);acastle.update(dt);skyscrapers.update(dt);
  world.update(dt);homeland.update(dt);zombie.update(dt);village.update(dt);fortress.update(dt);deathtrap.update(dt);colossus.update(dt);sky.update(dt);level.update(dt);boardwalk.update(dt);derby.update(dt);planet.update(dt);battle.update(dt);mammoth.update(dt);arcade.update(dt);verdant.update(dt);zilla.update(dt);whales.update(dt);warfare.update(dt);ooga.update(dt);campaign.update(dt);pool.update(dt);gunship.update(dt);powers.update(dt);alliance.update(dt);mono.update(dt);transport.update(dt);armory.update(dt);chopshop.update(dt);warbands.update(dt);citadels.update(dt);boss.update(dt);navy.update(dt);killer.update(dt);dungeon.update(dt);jungle.update(dt);city.update(dt);watch.update(dt);airport.update(dt);base.update(dt);hold.update(dt);mega.update(dt);factory.update(dt);outpost.update(dt);keep.update(dt);libcastle.update(dt);longwall.update(dt);vguns.update(dt);archery.update(dt);rally.update(dt);mansion.update(dt);wild.update(dt);portals.update(dt);wildfire.update(dt);autodrive.update(dt);riverboats.update(dt);firedept.update(dt);stepWrecks(dt);stepGuide(dt);horses.update(dt);library.update(dt);
  if(carrying==='pup'&&selected==='storm'){var p=lost.position,dx=c.P.x-p.x,dz=c.P.z-p.z,d=Math.hypot(dx,dz);if(d>2){var step=Math.min(d-2,dt*7);p.x+=dx/d*step;p.z+=dz/d*step;p.y=c.terrainH(p.x,p.z);lost.rotation.y=Math.atan2(-dz,dx);}}
  if(done[0])lost.position.set(-259,c.terrainH(-259,260),260);
  if(reward)shy.forEach(function(p,i){if(i<calmed){var x=-258+i*2,z=263;p.position.set(x,c.terrainH(x,z),z);}});
}
function updateHUD(){
  document.getElementById('bearing-arrow').textContent='↑';
  document.getElementById('army-chip').textContent='Army '+army()+(army()>=10?'/10 ready':'/10');
  if(colossal.hud())return true;
  if(acastle.hud())return true;
  if(wild.hud())return true;   /* a downed dragon beside you offers friendship on any island, so this comes before the island HUDs */
  if(ooga.hud())return true;
  if(mono.hud())return true;
  if(arcade.hud())return true;
  if(warfare.hud())return true;
  if(transport.hud())return true;
  if(navy.hud())return true;
  if(armory.hud())return true;
  if(chopshop.hud())return true;
  if(warbands.hud())return true;if(citadels.hud())return true;
  if(boss.hud())return true;
  if(killer.hud())return true;
  if(dungeon.hud())return true;
  if(jungle.hud())return true;
  if(city.hud())return true;
  if(watch.hud())return true;
  if(vguns.hud())return true;if(firedept.hud()||riverboats.hud())return true;if(archery.hud())return true;rally.hud();if(mansion.hud())return true;if(libcastle.hud()||longwall.hud())return true;if(keep.hud())return true;wildfire.hud();if(outpost.hud())return true;if(factory.hud())return true;if(mega.hud())return true;if(hold.hud())return true;if(base.hud())return true;if(airport.hud())return true;
  if(library.hud())return true;
  if(pool.hud())return true;
  if(alliance.hud())return true;
  if(verdant.hud())return true;
  if(world.hud())return true;
  if(deathtrap.hud())return true;
  if(sky.hud())return true;
  if(planet.hud())return true;
  if(battle.hud())return true;
  if(mammoth.hud())return true;
  if(derby.hud())return true;
  if(boardwalk.hud())return true;
  if(level.hud())return true;
  if(colossus.hud())return true;
  if(fortress.hud())return true;
  if(homeland.nearby())return homeland.hud();
  if(village.nearby())return village.hud();
  if(selected==='zombie'&&zombie.nearby())return zombie.hud();
  if(selected==='coast')return false;
  if(selected==='rescue'&&c.rescue.isActive()||selected==='wild'&&c.wild.isActive())return false;
  document.getElementById('trust').hidden=true;
  // Free-roam compass: point toward whatever the map picked last, unless Stormbreak's own activity guidance (below) already covers it.
  var arrowEl=document.getElementById('bearing-arrow'),compassTarget=guide?TARGETS[guide]:selected!=='free'&&selected!=='storm'?TARGETS[selected]:null;
  var compassDist=compassTarget?Math.hypot(compassTarget.x-c.P.x,compassTarget.z-c.P.z):0;
  if(compassTarget&&compassDist>8){arrowEl.textContent='↑';arrowEl.style.transform='rotate('+(Math.atan2(compassTarget.z-c.P.z,compassTarget.x-c.P.x)+c.facing())+'rad)';}
  else{arrowEl.textContent='';arrowEl.style.transform='';}
  title.textContent=selected==='storm'?(reward?'Stormbreak restored':'Help Stormbreak recover'):'Explore at your own pace';
  bearing.textContent=selected==='storm'?(carrying==='pup'||carrying==='planks'?'Deliver to the central shelter':carrying==='food'?'Deliver to the east-shore bowls':'Choose any three activities'):compassTarget&&compassDist>8?compassTarget.label+' · '+Math.round(compassDist)+' m':'Harbor map · Choose any destination';
  mood.textContent=selected==='storm'?total()+'/5 complete · '+(reward?'Lantern earned':Math.max(0,3-total())+' more for your reward'):'';
  var a=selected==='storm'?activity():null;prompt.textContent=a?a.text:c.freePrompt();prompt.hidden=!prompt.textContent;return true;
}
function save(){return {city:city.save(),jungle:jungle.save(),dungeon:dungeon.save(),hold:hold.save(),mega:mega.save(),factory:factory.save(),wild:wild.save(),archery:archery.save(),rally:rally.save(),navy:navy.save(),boss:boss.save(),warbands:warbands.save(),longwall:longwall.save(),citadels:citadels.save(),armory:armory.save(),chopshop:chopshop.save(),transport:transport.save(),mono:mono.save(),alliance:alliance.save(),powers:powers.save(),ooga:ooga.save(),campaign:campaign.save(),warfare:warfare.save(),zilla:zilla.save(),verdant:verdant.save(),arcade:arcade.save(),mammoth:mammoth.save(),boardwalk:boardwalk.save(),derby:derby.save(),planet:planet.save(),battle:battle.save(),deathtrap:deathtrap.save(),colossus:colossus.save(),sky:sky.save(),level:level.save(),fortress:fortress.save(),world:world.save(),homeland:homeland.save(),village:village.save(),zombie:zombie.save(),selected:selected,done:done.slice(),carrying:carrying,logs:logs,calmed:calmed,reward:reward};}
function restore(s){if(!s)return;city.restore(s.city);jungle.restore(s.jungle);dungeon.restore(s.dungeon);hold.restore(s.hold);mega.restore(s.mega);factory.restore(s.factory);wild.restore(s.wild);archery.restore(s.archery);rally.restore(s.rally);navy.restore(s.navy);boss.restore(s.boss);warbands.restore(s.warbands);longwall.restore(s.longwall);citadels.restore(s.citadels);armory.restore(s.armory);chopshop.restore(s.chopshop);transport.restore(s.transport);verdant.restore(s.verdant);zilla.restore(s.zilla);warfare.restore(s.warfare);ooga.restore(s.ooga);campaign.restore(s.campaign);powers.restore(s.powers);alliance.restore(s.alliance);mono.restore(s.mono);arcade.restore(s.arcade);mammoth.restore(s.mammoth);boardwalk.restore(s.boardwalk);derby.restore(s.derby);planet.restore(s.planet);battle.restore(s.battle);sky.restore(s.sky);deathtrap.restore(s.deathtrap);colossus.restore(s.colossus);level.restore(s.level);fortress.restore(s.fortress);homeland.restore(s.homeland);village.restore(s.village);zombie.restore(s.zombie);if(Array.isArray(s.done)&&s.done.length===5)done=s.done.map(function(v){return v===true;});logs=done[2]?3:Math.max(0,Math.min(3,Number(s.logs)||0));calmed=done[3]?3:Math.max(0,Math.min(3,Number(s.calmed)||0));carrying=['pup','planks','food'].indexOf(s.carrying)>=0?s.carrying:'';reward=total()>=3;select(s.selected||'free');world.restore(s.world);deathtrap.resume();sky.resume();planet.resume();arcade.resume();ooga.resume();mono.resume();refresh();}
return {bombKey:function(){if(firedept.dropWater())return true;if(outpost.dropBomb())return true;if(factory.dropBomb())return true;if(hold.dropBomb())return true;if(base.dropBomb())return true;if(c.P.vehicle===c.V.jet)return verdant.dropBomb();if(c.V.gunship&&c.P.vehicle===c.V.gunship)return gunship.dropBomb&&gunship.dropBomb();return false;},keep:keep,libcastle:libcastle,longwall:longwall,music:music,shows:shows,acastle:acastle,colossal:colossal,morehouses:morehouses,skyscrapers:skyscrapers,vguns:vguns,archery:archery,rally:rally,mansion:mansion,riverboats:riverboats,firedept:firedept,pointTheWay:pointTheWay,guide:function(){return guide;},beacon:beacon,autodrive:autodrive,wrecks:function(){return wrecks;},portals:portals,wildfire:wildfire,wild:wild,outpost:outpost,factory:factory,mega:mega,hold:hold,base:base,fortress:fortress,world:world,homeland:homeland,village:village,zombie:zombie,sky:sky,deathtrap:deathtrap,colossus:colossus,level:level,boardwalk:boardwalk,derby:derby,planet:planet,battle:battle,mammoth:mammoth,spans:spans,arcade:arcade,verdant:verdant,zilla:zilla,whales:whales,warfare:warfare,ooga:ooga,campaign:campaign,pool:pool,powers:powers,alliance:alliance,mono:mono,transport:transport,armory:armory,chopshop:chopshop,warbands:warbands,citadels:citadels,boss:boss,navy:navy,killer:killer,dungeon:dungeon,jungle:jungle,city:city,watch:watch,airport:airport,horses:horses,library:library,bomb:function(p,r){c.bomb(p,r);},army:army,locked:locked,checkpoint:checkpoint,inside:function(){return mono.inside()||ooga.inLevel()||deathtrap.insidePyramid()||colossus.insideShip()||boardwalk.inside()||mammoth.inside()||verdant.inside();},deckH:function(x,z){var d=transport.deckH(x,z);if(d===null)d=navy.deckH(x,z);if(d===null)d=mega.deckH(x,z);if(d===null)d=outpost.deckH(x,z);if(d===null)d=rally.deckH(x,z);if(d===null)d=libcastle.deckH(x,z);if(d===null)d=longwall.deckH(x,z);return d===null?firedept.deckH(x,z):d;},driveH:function(x,z,y){var d=transport.driveH(x,z,y);if(d===null)d=navy.driveH(x,z,y);if(d===null)d=watch.driveH(x,z,y);if(d===null)d=mega.driveH(x,z,y);if(d===null)d=outpost.driveH(x,z,y);if(d===null)d=rally.driveH(x,z,y);if(d===null)d=(libcastle.driveH(x,z,y)!==null?libcastle.driveH(x,z,y):longwall.driveH(x,z,y));if(d===null)d=sky.driveH(x,z,y);if(d===null)d=planet.driveH(x,z,y);if(d===null)d=mammoth.driveH(x,z,y);return d===null?spans.driveH(x,z,y):d;},swap:function(){return ooga.inLevel()?ooga.swap():arcade.inLevel()?arcade.swap():sky.swap();},selected:function(){return selected;},isZombie:function(){return selected==='zombie';},shoot:function(){
  // Vehicle/plane weapons always work. Personal on-foot weapons are skipped entirely in gun-free mode.
  if(factory.shoot())return true;if(colossal.shoot())return true;if(firedept.shoot())return true;if(riverboats.shoot())return true;if(wild.shoot())return true;if(vguns.shoot())return true;if(libcastle.shoot())return true;if(longwall.shoot())return true;if(keep.shoot())return true;if(outpost.shoot())return true;if(hold.shoot())return true;if(base.fire())return true;if(navy.fire())return true;if(chopshop.shoot())return true;
  if(c.V.battleship&&c.P.vehicle===c.V.battleship)return warfare.fire();if(c.V.fighter&&c.P.vehicle===c.V.fighter)return true;if(c.V.jet&&c.P.vehicle===c.V.jet)return verdant.dropBomb();
  if(mammoth.driving())return mammoth.shoot();
  if(c.P.vehicle===c.V.gunship)return gunship.dropBomb();
  if(c.gunFree())return false;
  if(ooga.inLevel())return ooga.fire();if(armory.shoot())return true;if(arcade.inLevel())return arcade.fire();if(deathtrap.inLava())return deathtrap.shoot();if(sky.inside())return sky.shoot();if(planet.onPlanet())return planet.shoot();if(battle.active())return battle.shoot();return fortress.nearby()?fortress.shoot():zombie.shoot();
},select:select,openMap:openMap,mapOpen:function(){return dialog.open;},coastal:function(){return selected==='coast';},isStorm:function(){return selected==='storm';},interact:function(){if(acastle.interact())return true;if(colossal.interact())return true;if(archery.interact())return true;if(wild.interact())return true;if(mansion.interact())return true;if(libcastle.interact()||longwall.interact())return true;if(keep.interact())return true;if(outpost.interact())return true;if(factory.interact())return true;if(mega.interact())return true;if(hold.interact())return true;if(base.interact())return true;if(mono.interact()||transport.interact()||navy.interact()||armory.interact()||chopshop.interact()||boss.interact()||killer.interact()||dungeon.interact()||jungle.interact()||city.interact()||watch.interact()||library.interact()||ooga.interact()||pool.interact()||alliance.interact()||warfare.interact()||verdant.interact()||arcade.interact()||world.interact()||fortress.interact()||deathtrap.interact()||sky.interact()||planet.interact()||battle.interact()||mammoth.interact()||derby.interact()||boardwalk.interact()||colossus.interact())return true;if(homeland.nearby())return homeland.interact();if(village.nearby()||selected==='village')return village.interact();if(selected==='zombie')return zombie.interact();if(selected!=='storm')return false;var a=activity();if(!a)return false;a.run();return true;},update:update,updateHUD:updateHUD,save:save,restore:restore};
};

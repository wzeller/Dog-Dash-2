/* Indoor visual sweep: what the real camera shows inside every interior, in third and first person, facing four ways. */
(function(){
expeditions.campaign.setFree(true);if(expeditions.warbands)expeditions.warbands.arm(false);
var sheets=[],errors=[];
try{
var C=window.COLOSSUS_ISLE,B=window.BOARDWALK,E=expeditions,sx=C.ship.x,sz=C.ship.z,O=HOME;
clock.getDelta=function(){clock.elapsedTime+=1/30;return 1/30;};
var realRender=renderer.render.bind(renderer),quiet=function(){};
var sheet=document.createElement('canvas');sheet.width=1280;sheet.height=420;var ctx=sheet.getContext('2d');
function settle(n){renderer.render=quiet;for(var i=0;i<n;i++){health.value=5;health.downUntil=0;health.hurtUntil=now+5;frame();}renderer.render=realRender;frame();}
function place(x,z,y){P.mode='foot';P.vehicle=null;P.x=x;P.z=z;P.y=y===undefined?Math.max(terrainH(x,z),platformY(x,z,terrainH(x,z)+1)):y;P.swim=false;player.group.position.set(P.x,P.y,P.z);keys={};pressed={};}
function capture(name,setPose){ctx.fillStyle='#111';ctx.fillRect(0,0,1280,420);
  [false,true].forEach(function(fp,row){[0,1,2,3].forEach(function(k){setPose();setView(fp,true);cam.userYaw=k*Math.PI/2;cam.yaw=cam.userYaw;cam.pitch=fp?0:.3;cam.lastDrag=now+100;settle(14);ctx.drawImage(renderer.domElement,k*320,row*200+20,320,200);ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText((fp?'FIRST':'THIRD')+' · facing '+['east','north','west','south'][k],k*320+6,row*200+34);});});
  ctx.fillStyle='#ffd27a';ctx.font='bold 14px sans-serif';ctx.fillText(name+'  @ '+Math.round(P.x)+','+P.y.toFixed(1)+','+Math.round(P.z),6,14);setView(false,true);sheets.push({name:name,data:sheet.toDataURL('image/jpeg',.72)});}
function spot(name,x,z,y,before){capture(name,function(){if(before)before();place(x,z,y);});}
var group=new URLSearchParams(location.search).get('group')||'new';
if(group==='new'){
  E.select('boardwalk');spot('Hotel lobby centre',B.hotel.x,B.hotel.z+2);spot('Hotel lobby by the desk',B.hotel.x-6,B.hotel.z-3);
  spot('Cinema aisle',B.cinema.x,B.cinema.z+1);spot('Cinema front row',B.cinema.x,B.cinema.z-6);spot('Cinema doorway',B.cinema.x,B.cinema.z+9.5);
  E.select('deathtrap');spot('Pyramid corridor',-700,820,8);spot('Pyramid chamber',-705.5,804,8);
}
if(group==='ship'){
  E.select('colossus');spot('Ship lounge',sx-50,sz,8);spot('Ship lounge by the stern door',sx-72,sz-6,8);spot('Ship dining hall',sx-3,sz+4,8);spot('Ship cabin corridor',sx+45,sz,8);spot('Ship cabin',sx+30,sz+8,8);spot('Ship bridge',sx+44,sz+2,14.4);spot('Ship side door',sx,sz+11.5,8);spot('Ship main deck under the ramp',sx-90,sz+2,8);
}
if(group==='old'){
  E.select('fortress');spot('Stronghold central hall',640,40,10.125);spot('Stronghold north-west room',615,6,10.125);spot('Stronghold south-east room',700,78,10.125);spot('Stronghold doorway',602,40,10.125);
  E.select('free');spot('Command post',24,-18);spot('Barracks',28,16);spot('Hangar',28,-46);
  spot('Good Dog House ground floor',O.x+2,O.z,undefined,function(){});spot('Good Dog House kitchen side',O.x-6,O.z+4);spot('Good Dog House garage',O.x+16.5,O.z-3);
  var up=platformY(O.x+2,O.z+4,O.y+12);if(up>O.y+2)spot('Good Dog House upstairs',O.x+2,O.z+4,up);else errors.push('No upstairs platform found at the house (got '+up+')');
  E.select('tree');spot('Haunted castle arrival',850,-1045,22);spot('Haunted castle south-west room',800,-955,22);
}
if(group==='mammoth'){
  var MI=window.MAMMOTH_ISLE,mm=E.mammoth,Bk=MI.bunker;E.select('mammoth');
  spot('Mammoth cottage',mm.houses[5].x,mm.houses[5].z+1);spot('Mammoth cottage doorway',mm.houses[5].x,mm.houses[5].z+3.6);spot('Mammoth town hall',mm.hall.x,mm.hall.z);
  spot('Underground living room',Bk.x1+13,Bk.z1+8,mm.floorY);spot('Underground bedroom',Bk.x1+3.5,Bk.z1+9,mm.floorY);spot('Underground stairwell',Bk.stair.x1+5,397.5,mm.floorY+2.5);spot('Underground doorway from above',Bk.stair.x2+5,397.5);spot('Meadow above the underground house',Bk.x1+10,Bk.z1+7,MI.y);
}
if(group==='naval'){var N=window.NAVAL;spot('Naval pier',N.pier.x,N.pier.z2-6,N.pier.y+.15);spot('Battleship deck',N.x+20,N.z,3.4);spot('Battleship bridge',N.x+8,N.z,9.6);spot('Battle plane apron',E.warfare.fighterHome.x-5,E.warfare.fighterHome.z);spot('Oogalopolis Gate',window.OOGA.gate.x-4,window.OOGA.gate.z);}
if(group==='ooga'){var OO=E.ooga,OL=window.OOGA.LEVELS;E.campaign.setFree(true);[0,1,2,3,4].forEach(function(k){OO.enter(k);settle(150);var lv=OO.levels[k];spot(OL[k].name+' room 1',lv.A.x,lv.RZ[0]+6,lv.fy);spot(OL[k].name+' by the door',lv.A.x,lv.RZ[0]-6,lv.fy);});OO.leave();}
if(group==='arcade'){
  var AR=window.ARCADE,AL=AR.level,arc=E.arcade;spot('Arcade Isle beside the portal',AR.portal.x-7,AR.portal.z+2,AR.isle.y);
  arc.enter(0);settle(150);spot('Classic room 1 during a wave',AL.x,arc.rooms[0]+6,AL.y);spot('Classic room 1 by the locked door',AL.x,arc.rooms[0]-6,AL.y);
  arc.enter(2);settle(420);spot('Classic room 3',AL.x,arc.rooms[2]+7,AL.y);arc.leave();
}
if(group==='verdant'){var VI=window.VERDANT,ver=E.verdant;E.select('verdant');spot('Lab workbench room',ver.lab.x-7,ver.lab.z-2,VI.y);spot('Lab vat room',ver.lab.x-8,ver.lab.z+4,VI.y);spot('Lab collapsed wing',ver.lab.x+7,ver.lab.z+2,VI.y);spot('Rainforest path',VI.dock.x,VI.dock.z+60);spot('Waterfall pool',VI.river[0][0]+14,VI.river[0][1]+12);var BU=VI.burrow,ZG=E.zilla;spot('Burrow tunnel',BU.x,BU.z-BU.r-BU.tl/2,BU.y-BU.depth/2);spot('Godzilla den',BU.x+4,BU.z-6,BU.y-BU.depth);}
if(group==='vehicles'){
  adventure.stage='done';E.select('colossus');place(C.depot.x-22,C.depot.z);E.interact();
  Object.keys(V).forEach(function(k){capture('Riding: '+k+' ('+V[k].name+')',function(){if(P.vehicle!==V[k]){P.vehicle=null;P.mode='foot';if(k==='ship'){V.ship.obj.moor();}teleportTo(V[k]);}});P.vehicle=null;P.mode='foot';});
}
}catch(e){errors.push('Sweep crashed: '+e.message+' @ '+String(e.stack||'').split('\n')[1]);}
var holder=document.createElement('div');holder.id='indoor-results';holder.style.display='none';holder.textContent=encodeURIComponent(JSON.stringify({sheets:sheets,errors:errors}));document.body.appendChild(holder);
})();

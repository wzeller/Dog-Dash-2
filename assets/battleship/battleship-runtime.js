/* Blender-built battleship DDS Pebble: hull, bridge and fittings as one model, with the three turrets and their guns as parts that traverse and elevate. */
window.createDogDashBattleship=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_BATTLESHIP,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Bridge glass'){o.material.transparent=true;o.material.opacity=.3;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}});
  m.blenderModel=true;m.turretParts=['a','b','x'].map(function(k){return {g:p['turret_'+k],guns:p['guns_'+k]};});m.radar=p.radar;m.ensign=p.ensign;
  m.animate=function(dt,now){if(m.radar)m.radar.rotation.y+=dt*1.6;if(m.ensign)m.ensign.rotation.y=Math.sin(now*3)*.3;};
  return m;
};

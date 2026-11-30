/* Blender-built aircraft carriers (DDS Pebble Bay, Bramble, Verdant): hull, flight deck and island as one model, with two radars as live parts. */
window.createDogDashCarrier=function(T,env,key){
  var data=window['DOGDASH_'+key.toUpperCase()];if(!data||!window.createDogDashAsset)return null;
  var m=window.createDogDashAsset(T,data,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Bridge glass'){o.material.transparent=true;o.material.opacity=.35;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}});
  m.blenderModel=true;m.radarA=p.radar_a;m.radarB=p.radar_b;
  m.animate=function(dt,now){if(m.radarA)m.radarA.rotation.y+=dt*1.2;if(m.radarB)m.radarB.rotation.y-=dt*2.4;};
  return m;
};

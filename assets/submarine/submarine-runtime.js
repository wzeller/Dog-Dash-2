/* Blender-built bomber submarines (DDS Orca, Shadow, Nightfall): one model each, with the propeller, fairwater planes, rudder and periscope as live parts. */
window.createDogDashSubmarine=function(T,env,key){
  var data=window['DOGDASH_'+key.toUpperCase()];if(!data||!window.createDogDashAsset)return null;
  var m=window.createDogDashAsset(T,data,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Window amber'){o.castShadow=false;}});
  m.blenderModel=true;m.propeller=p.propeller;m.planes=p.planes;m.rudder=p.rudder;m.periscope=p.periscope;
  m.animate=function(v,dt){if(m.propeller)m.propeller.rotation.x-=dt*(1.5+Math.abs(v.v)*.9);if(m.planes)m.planes.rotation.z+=((v.diveCmd||0)*-.35-m.planes.rotation.z)*Math.min(1,dt*3);if(m.rudder)m.rudder.rotation.y+=((v.rudder||0)*.5-m.rudder.rotation.y)*Math.min(1,dt*3);if(m.periscope)m.periscope.position.y+=((v.depth<-2?0:-2.6)-m.periscope.position.y)*Math.min(1,dt*2);};
  return m;
};

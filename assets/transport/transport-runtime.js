/* Blender-built landing ship DDS Mule: hull, well deck and bridge as one model, with the bow ramp, radar and ensign as live parts. */
window.createDogDashTransport=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_TRANSPORT,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Bridge glass'){o.material.transparent=true;o.material.opacity=.3;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}});
  m.blenderModel=true;m.ramp=p.ramp;m.radar=p.radar;m.ensign=p.ensign;
  // ramp angle: 0 level with the deck, positive swings the tip down onto the beach, about -1.5 stands it up as the bow door
  m.setRamp=function(angle){if(m.ramp)m.ramp.rotation.z=-angle;};
  m.animate=function(dt,now){if(m.radar)m.radar.rotation.y+=dt*1.6;if(m.ensign)m.ensign.rotation.y=Math.sin(now*3)*.3;};
  return m;
};

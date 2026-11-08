/* Blender-built display jet: shares the plane's flight model with higher limits, retracting gear and articulated surfaces. */
window.createDogDashJet=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_JET,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Cockpit glass'){o.material.transparent=true;o.material.opacity=.25;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}if(o.material&&o.material.name==='Afterburner glow')m.burner=o.material;});
  ['gear_nose','gear_left','gear_right'].forEach(function(k){p[k].userData.rest=p[k].rotation.x;});
  m.blenderModel=true;m.cockpitEye=new T.Vector3(1.9,1.72,0);m.companionSeat=new T.Vector3(.6,1.25,0);m.maxGround=60;m.maxAir=118;m.thrust=17;
  m.animate=function(v,dt,steer,pull,compression){var ease=1-Math.exp(-9*dt),throttle=v.throttle||0;
    p.aileron_left.rotation.z+=(steer*.4-p.aileron_left.rotation.z)*ease;p.aileron_right.rotation.z+=(-steer*.4-p.aileron_right.rotation.z)*ease;
    p.elevator.rotation.z+=(-pull*.35-p.elevator.rotation.z)*ease;p.rudder_left.rotation.y+=(-steer*.3-p.rudder_left.rotation.y)*ease;p.rudder_right.rotation.y+=(-steer*.3-p.rudder_right.rotation.y)*ease;
    var fold=v.grounded?0:1.5;['gear_nose','gear_left','gear_right'].forEach(function(k){p[k].rotation.x+=(p[k].userData.rest+fold-p[k].rotation.x)*Math.min(1,dt*2.5);});
    if(m.burner)m.burner.emissiveIntensity=.4+throttle*3.2;};
  return m;
};

/* Blender-built battle car: buggy-style wheel rig plus a cannon pair that recoils as one part. */
window.createDogDashBattleCar=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_BATTLECAR,env);if(!m)return null;var p=m.parts;
  var wheels=['front_left','front_right','rear_left','rear_right'].map(function(name){var carrier=p['carrier_'+name];carrier.userData.spin=p['wheel_'+name];carrier.userData.steer=p['steer_'+name];carrier.userData.restHeight=carrier.position.y;return carrier;});
  return {group:m.group,wheels:wheels,cannons:p.cannons,cannonRest:p.cannons.position.x,muzzle:{x:2.56,y:1.98,z:.26},parts:p,blenderModel:true,cockpitEye:new T.Vector3(.78,1.8,0),companionSeat:new T.Vector3(-1.55,1.34,0)};
};

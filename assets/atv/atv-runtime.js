/* Blender-built Ranger ATV: wheel carriers, steer and spin pivots match the buggy rig; the handlebars turn as one part. */
window.createDogDashATV=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_ATV,env);if(!m)return null;var p=m.parts;
  var wheels=['front_left','front_right','rear_left','rear_right'].map(function(name){var carrier=p['carrier_'+name];carrier.userData.spin=p['wheel_'+name];carrier.userData.steer=p['steer_'+name];carrier.userData.restHeight=carrier.position.y;return carrier;});
  return {group:m.group,wheels:wheels,handlebars:p.handlebars,parts:p,blenderModel:true,cockpitEye:new T.Vector3(-.3,1.6,0),companionSeat:new T.Vector3(-.98,.93,-.2)};
};

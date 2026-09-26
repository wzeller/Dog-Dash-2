/* Blender mesh rig and suspension animation; no network loading required. */
window.createDogDashMotorcycle=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_MOTORCYCLE,env),p=m.parts;
  var carriers=[p.front_carrier,p.rear_carrier];
  carriers.forEach(function(w){w.userData.rest=w.position.clone();});
  var shockAnchor=p.rear_shock.position.clone();
  return {group:m.group,parts:p,blenderModel:true,wheels:[p.wheel_front,p.wheel_rear],handlebars:p.front_steer,
    animate:function(speed,dt,steer,frontTravel,rearTravel,airborne){
      p.wheel_front.rotation.z-=speed*dt/.58;p.wheel_rear.rotation.z-=speed*dt/.55;
      p.front_steer.rotation.y+=(-steer*.4-p.front_steer.rotation.y)*Math.min(1,dt*12);
      carriers.forEach(function(w,i){var travel=airborne?-.14:i?rearTravel:frontTravel;w.position.y=w.userData.rest.y+travel;});
      p.swingarm.rotation.z=Math.atan2(-.25+carriers[1].position.y-carriers[1].userData.rest.y,-.9)-Math.atan2(-.25,-.9);
      var end=new T.Vector3(-1.02,.68+(airborne?-.14:rearTravel)*.65,-.23),delta=end.sub(shockAnchor);
      p.rear_shock.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),delta.clone().normalize());p.rear_shock.scale.y=delta.length()/.55;
    }
  };
};

/* Editable Blender mesh with articulated flying surfaces and sprung landing gear. */
window.createDogDashPlane=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_PLANE,env),p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Cockpit glass'){o.material.transparent=true;o.material.opacity=.22;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}});
  ['gear_left','gear_right','tail_gear'].forEach(function(k){p[k].userData.rest=p[k].position.y;});
  m.blenderModel=true;m.prop=p.propeller;m.cockpitEye=new T.Vector3(-.02,2.32,.18);m.companionSeat=new T.Vector3(-.88,1.44,0);
  m.animate=function(v,dt,steer,pull,compression){
    var ease=1-Math.exp(-10*dt),throttle=v.throttle||0;
    p.propeller.rotation.x=(p.propeller.rotation.x+(1+throttle*85+v.v*.5)*dt)%(Math.PI*2);
    p.aileron_left.rotation.z+=(steer*.36-p.aileron_left.rotation.z)*ease;
    p.aileron_right.rotation.z+=(-steer*.36-p.aileron_right.rotation.z)*ease;
    p.elevator.rotation.z+=(-pull*.35-p.elevator.rotation.z)*ease;
    p.rudder.rotation.y+=(-steer*.3-p.rudder.rotation.y)*ease;
    p.control_stick.rotation.z+=(-pull*.23-p.control_stick.rotation.z)*ease;
    p.control_stick.rotation.x+=(steer*.23-p.control_stick.rotation.x)*ease;
    var flap=v.grounded||v.v<25?-.25:0;
    p.flap_left.rotation.z+=(flap-p.flap_left.rotation.z)*ease;p.flap_right.rotation.z+=(flap-p.flap_right.rotation.z)*ease;
    ['gear_left','gear_right','tail_gear'].forEach(function(k){p[k].position.y+=(p[k].userData.rest+(v.grounded?compression:-.1)-p[k].position.y)*ease;});
    p.tail_gear.rotation.y+=(-steer*.4-p.tail_gear.rotation.y)*ease;
    if(v.grounded){p.wheel_left.rotation.z-=v.v*dt/.52;p.wheel_right.rotation.z-=v.v*dt/.52;p.wheel_tail.rotation.z-=v.v*dt/.22;}
  };
  return m;
};

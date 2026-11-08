/* Blender-built battle plane: the bush plane's flight model with a spinning propeller, articulated surfaces, folding gear and four wing guns. */
window.createDogDashFighter=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_FIGHTER,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Cockpit glass'){o.material.transparent=true;o.material.opacity=.25;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}});
  m.guns=['gun_left_0','gun_left_1','gun_right_0','gun_right_1'].map(function(k){p[k].visible=false;return p[k];});
  ['gear_left','gear_right'].forEach(function(k){p[k].userData.rest=p[k].rotation.y;});
  m.blenderModel=true;m.cockpitEye=new T.Vector3(.2,1.75,0);m.companionSeat=new T.Vector3(-.9,1.35,0);m.maxGround=46;m.maxAir=88;m.thrust=13;m.flash=0;
  m.animate=function(v,dt,steer,pull,compression){var ease=1-Math.exp(-9*dt),throttle=v.throttle||0;
    p.propeller.rotation.x+=dt*(6+throttle*55+Math.abs(v.v||0)*.4);
    p.aileron_left.rotation.z+=(steer*.4-p.aileron_left.rotation.z)*ease;p.aileron_right.rotation.z+=(-steer*.4-p.aileron_right.rotation.z)*ease;
    p.elevator.rotation.z+=(-pull*.35-p.elevator.rotation.z)*ease;p.rudder.rotation.y+=(-steer*.3-p.rudder.rotation.y)*ease;
    var fold=v.grounded?0:1;p.gear_left.rotation.x+=((v.grounded?0:-1.5)-p.gear_left.rotation.x)*Math.min(1,dt*2.5);p.gear_right.rotation.x+=((v.grounded?0:1.5)-p.gear_right.rotation.x)*Math.min(1,dt*2.5);
    if(m.flash>0){m.flash-=dt;m.guns.forEach(function(g,i){g.visible=Math.random()<.7;g.scale.setScalar(.8+Math.random()*.6);});}else m.guns.forEach(function(g){g.visible=false;});};
  return m;
};

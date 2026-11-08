/* Blender-built fleet vehicles for Alliance Isle: eight models whose turret, guns, wheels, keys and radars are live parts. */
window.createDogDashFleetUnit=function(T,env,model){
  var data=window['DOGDASH_FLEET_'+model.replace('_','').toUpperCase()];if(!data||!window.createDogDashAsset)return null;
  var m=window.createDogDashAsset(T,data,env);if(!m)return null;var p=m.parts;
  m.group.traverse(function(o){if(o.material&&o.material.name==='Glass'){o.material.transparent=true;o.material.opacity=.35;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}});
  m.turret=p.turret;m.guns=p.guns;m.propeller=p.propeller;m.wheels=Object.keys(p).filter(function(k){return k.indexOf('wheel_')===0;}).map(function(k){return p[k];});m.key=p.key;m.radar=p.radar;m.blenderModel=true;
  m.muzzleX={rangers_tank:3.5,toys_tank:2.7,steel_tank:2.6,dogs_tank:2.4,rangers_boat:1.4,toys_boat:1.35,steel_boat:1.8,dogs_boat:1.25}[model]||2;
  return m;
};

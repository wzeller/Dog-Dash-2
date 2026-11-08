/* Blender-built jetski. Each copy can take its own hull colour, so the islander racers stay distinct. */
window.createDogDashJetski=function(T,env,hullColor){
  var m=window.createDogDashAsset(T,window.DOGDASH_JETSKI,env);if(!m)return null;
  if(hullColor!==undefined)m.group.traverse(function(o){if(o.material&&o.material.name==='Marigold enamel')o.material.color.setHex(hullColor).convertSRGBToLinear();});
  return {group:m.group,handlebars:m.parts.handlebars,parts:m.parts,blenderModel:true,cockpitEye:new T.Vector3(-.3,1.42,0),companionSeat:new T.Vector3(-1.3,.5,0),companionScale:.42};
};

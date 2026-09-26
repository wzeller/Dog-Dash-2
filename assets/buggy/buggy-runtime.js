/* Builds the Blender-exported buggy without network fetches, including file://. */
window.createDogDashAsset = function (THREE, data, environment) {
  'use strict';
  if(!data) return null;
  var group=new THREE.Group(), parts={}, materials={};
  group.name=data.name;
  function decode(value,Type) {
    var raw=atob(value), bytes=new Uint8Array(raw.length);
    for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    return new Type(bytes.buffer);
  }
  Object.keys(data.materials).forEach(function(name){
    var source=data.materials[name];
    var mat=new THREE.MeshStandardMaterial({
      color:new THREE.Color().fromArray(source.color),roughness:source.roughness,metalness:source.metalness,
      emissive:new THREE.Color().fromArray(source.emissive),emissiveIntensity:source.emissiveIntensity
    });
    mat.name=name;
    if(environment){mat.envMap=environment;mat.envMapIntensity=.45;}
    materials[name]=mat;
  });
  data.parts.forEach(function(part){
    var node=new THREE.Group();node.name=part.name;node.applyMatrix4(new THREE.Matrix4().fromArray(part.matrix));
    parts[part.name]=node;
    part.meshes.forEach(function(source){
      var geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(decode(source.positions,Float32Array),3));
      geometry.setAttribute('normal',new THREE.BufferAttribute(decode(source.normals,Int8Array),3,true));
      geometry.setIndex(new THREE.BufferAttribute(decode(source.indices,Uint32Array),1));
      geometry.computeBoundingSphere();
      var mesh=new THREE.Mesh(geometry,materials[source.material]);mesh.castShadow=true;mesh.receiveShadow=true;node.add(mesh);
    });
  });
  data.parts.forEach(function(part){(part.parent?parts[part.parent]:group).add(parts[part.name]);});
  return {group:group,parts:parts};
};
window.createDogDashBuggy = function(THREE,environment) {
  var model=window.createDogDashAsset(THREE,window.DOGDASH_BUGGY,environment);
  if(!model)return null;
  var parts=model.parts;
  var wheels=['front_left','front_right','rear_left','rear_right'].map(function(name){
    var carrier=parts['carrier_'+name];carrier.userData.spin=parts['wheel_'+name];carrier.userData.steer=parts['steer_'+name];
    carrier.userData.restHeight=carrier.position.y;return carrier;
  });
  return {group:model.group,wheels:wheels,steering:parts.steering,parts:parts,blenderModel:true};
};

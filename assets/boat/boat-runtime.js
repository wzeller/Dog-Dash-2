/* Cove Runner Blender rig plus bounded, reusable wake/spray geometry. */
window.createDogDashBoat=function(T,env,scene,waveH){
  var model=window.createDogDashAsset(T,window.DOGDASH_BOAT,env),p=model.parts;
  model.group.traverse(function(o){if(!o.isMesh)return;if(o.material.name==='Sea glass'){o.material.transparent=true;o.material.opacity=.24;o.material.depthWrite=false;o.material.side=T.DoubleSide;o.castShadow=false;}if(o.material.name==='Marigold enamel')o.material.side=T.DoubleSide;});
  var foam=[],cursor=0,timer=0,geometry=new T.PlaneGeometry(1,1);
  for(var i=0;i<56;i++){var mat=new T.MeshBasicMaterial({color:0xd5f9f6,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});var mesh=new T.Mesh(geometry,mat);mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);foam.push({mesh:mesh,life:0,dx:0,dz:0,spray:false});}
  function emit(x,z,dx,dz,spray){var f=foam[cursor++%foam.length];f.life=spray?.65:2.2;f.dx=dx;f.dz=dz;f.spray=spray;f.mesh.position.set(x,0,z);f.mesh.visible=true;f.mesh.rotation.z=Math.atan2(dz,dx);}
  model.animate=function(v,dt,steer,throttle,time){
    var amount=1-Math.exp(-10*dt);p.outboard.rotation.y+=(-steer*.48-p.outboard.rotation.y)*amount;
    p.helm.rotation.x+=(steer*1.9-p.helm.rotation.x)*amount;p.throttle.rotation.z+=(throttle*.35-p.throttle.rotation.z)*amount;
    p.propeller.rotation.x+=v.v*dt*10;
    p['fender_-1'].rotation.x=Math.sin(time*2.3)*.07+v.obj.group.rotation.x*.4;
    p.fender_1.rotation.x=Math.sin(time*2.3+.7)*.07+v.obj.group.rotation.x*.4;
    timer+=dt;var speed=Math.abs(v.v),g=model.group,fx=Math.cos(v.theta),fz=-Math.sin(v.theta),rx=-fz,rz=fx;
    if(speed>1.2&&timer>.08){timer=0;[-1,1].forEach(function(side){emit(g.position.x-fx*2.5+rx*side*.7,g.position.z-fz*2.5+rz*side*.7,-fx*.4+rx*side*.7,-fz*.4+rz*side*.7,false);if(speed>7)emit(g.position.x+fx*1.2+rx*side,g.position.z+fz*1.2+rz*side,-fx+rx*side*2,-fz+rz*side*2,true);});}
    foam.forEach(function(f){if(f.life<=0)return;f.life-=dt;if(f.life<=0){f.mesh.visible=false;return;}var m=f.mesh;m.position.x+=f.dx*dt;m.position.z+=f.dz*dt;var age=(f.spray?.65:2.2)-f.life;m.position.y=waveH(m.position.x,m.position.z,time)+.08+(f.spray?Math.sin(age/.65*Math.PI)*.45:0);m.material.opacity=(f.spray?.5:.3)*f.life/(f.spray?.65:2.2);m.scale.set(f.spray?.15+age*.4:.45+age*1.8,f.spray?.12+age*.4:.16+age*.5,1);});
  };
  model.foam=foam;model.companionSeat=new T.Vector3(-1.27,.97,.5);
  model.helmEye=new T.Vector3(-.08,2.05,-.36);
  return model;
};

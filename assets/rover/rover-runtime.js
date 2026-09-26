/* Six independent wheel carriers and the articulated rear sample crane. */
window.createDogDashRover=function(T,env){
  var m=window.createDogDashAsset(T,window.DOGDASH_ROVER,env),p=m.parts;
  // Deterministic microtextures stay offline and do not require a texture loader.
  var seed=48127,textures={},finishes={};
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function surface(kind){
    if(textures[kind])return textures[kind];
    var color=document.createElement('canvas'),rough=document.createElement('canvas'),height=document.createElement('canvas');
    [color,rough,height].forEach(function(c){c.width=c.height=256;});
    var cc=color.getContext('2d'),rc=rough.getContext('2d'),hc=height.getContext('2d'),ci=cc.createImageData(256,256),ri=rc.createImageData(256,256),hi=hc.createImageData(256,256);
    for(var i=0;i<256*256;i++){var n=random(),grain=kind==='rubber'?30:kind==='fabric'?24:12,y=(i/256)|0;
      var c=244-n*grain,b=128+(n-.5)*(kind==='rubber'?65:26);
      if(kind==='metal')b+=Math.sin(y*2.4)*12;
      if(kind==='fabric')b+=((i%4===0||y%4===0)?-22:10);
      for(var j=0;j<3;j++){ci.data[i*4+j]=c;ri.data[i*4+j]=224+n*30;hi.data[i*4+j]=b;}
      ci.data[i*4+3]=ri.data[i*4+3]=hi.data[i*4+3]=255;
    }
    cc.putImageData(ci,0,0);rc.putImageData(ri,0,0);hc.putImageData(hi,0,0);
    if(kind==='paint'||kind==='metal'){cc.strokeStyle='rgba(130,125,112,.10)';cc.lineWidth=.5;for(var i=0;i<32;i++){var x=random()*256,y=random()*256;cc.beginPath();cc.moveTo(x,y);cc.lineTo(x+random()*18,y+random()*2);cc.stroke();}}
    function tex(canvas,srgb){var t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.encoding=T.sRGBEncoding;return t;}
    return textures[kind]={map:tex(color,true),roughnessMap:tex(rough,false),bumpMap:tex(height,false)};
  }
  m.group.updateMatrixWorld(true);
  m.group.traverse(function(o){if(!o.isMesh)return;var old=o.material,name=old.name;
    if(!finishes[name]){
      var paint=/enamel/.test(name),glass=name==='Rover cockpit glass';
      var mat=paint||glass?new T.MeshPhysicalMaterial({name:name,color:old.color,roughness:old.roughness,metalness:old.metalness,envMap:env,envMapIntensity:glass?1.05:.7,clearcoat:glass?1:.28,clearcoatRoughness:glass?.06:.24}):old;
      if(glass){mat.transparent=true;mat.opacity=.16;mat.roughness=.08;mat.metalness=.05;mat.depthWrite=false;mat.side=T.DoubleSide;}
      else{var kind=/tyre|tread|rubber/i.test(name)?'rubber':/upholstery/i.test(name)?'fabric':mat.metalness>.55?'metal':'paint',maps=surface(kind);mat.map=maps.map;mat.roughnessMap=maps.roughnessMap;mat.bumpMap=maps.bumpMap;mat.bumpScale=kind==='rubber'?.023:kind==='fabric'?.009:.005;mat.vertexColors=true;mat.envMapIntensity=kind==='metal'?.85:.5;}
      finishes[name]=mat;
    }
    o.material=finishes[name];if(name==='Rover cockpit glass'){o.castShadow=false;return;}
    var positions=o.geometry.attributes.position,normals=o.geometry.attributes.normal,uv=new Float32Array(positions.count*2),colors=new Float32Array(positions.count*3),point=new T.Vector3();
    for(var i=0;i<positions.count;i++){
      var x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),nx=Math.abs(normals.getX(i)),ny=Math.abs(normals.getY(i)),nz=Math.abs(normals.getZ(i));
      uv[i*2]=(ny>nx&&ny>nz?x:nx>nz?z:x)*2;uv[i*2+1]=(ny>nx&&ny>nz?z:y)*2;
      point.set(x,y,z).applyMatrix4(o.matrixWorld);var dust=Math.max(0,1-point.y/2.2)*(.45+.2*Math.sin(point.x*9+point.z*12));
      colors[i*3]=1-dust*.12;colors[i*3+1]=1-dust*.19;colors[i*3+2]=1-dust*.28;
    }
    o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));o.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  });
  m.finishes=finishes;
  m.blenderModel=true;m.cockpitEye=new T.Vector3(3.12,3.03,-.62);m.companionSeat=new T.Vector3(2.98,2.15,.62);
  m.wheels=[];['front','middle','rear'].forEach(function(row){['left','right'].forEach(function(side){var key=row+'_'+side,carrier=p['carrier_'+key];m.wheels.push({carrier:carrier,rest:carrier.position.clone(),steer:p['steer_'+key],spin:p['wheel_'+key],row:row});});});
  m.animate=function(v,dt,steer,travel){var ease=1-Math.exp(-10*dt);
    m.wheels.forEach(function(w,i){w.carrier.position.y+=(w.rest.y+(travel[i]||0)-w.carrier.position.y)*ease;w.spin.rotation.z-=v.v*dt/.82;w.steer.rotation.y+=((w.row==='front'?-steer*.42:w.row==='rear'?steer*.24:0)-w.steer.rotation.y)*ease;});
    p.steering.rotation.x+=(steer*.7-p.steering.rotation.x)*ease;
    v.craneBlend=(v.craneBlend||0)+((v.craneOpen?1:0)-(v.craneBlend||0))*(1-Math.exp(-3*dt));var k=v.craneBlend;
    p.crane_turn.rotation.y=k*.58;p.crane_shoulder.rotation.z=-k*.32;p.crane_elbow.rotation.z=k*.15;p.crane_wrist.rotation.z=k*.17;
    p.claw_left.rotation.x=-k*.3;p.claw_right.rotation.x=k*.3;
  };
  return m;
};

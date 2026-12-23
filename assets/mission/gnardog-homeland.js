/* Shared geography, persistent ferry voyages, and the explorable Gnardog homeland. */
window.GNARDOG_HOMELAND={x:-1000,z:-700,rx:510,rz:440,landing:{x:-820,z:-374},
  roads:[[-820,-374,6],[-850,-455,12],[-965,-535,23],[-1120,-625,35],[-1180,-780,48],[-1070,-950,55],[-890,-945,38],[-740,-775,24],[-700,-595,14],[-850,-455,12]],
  routes:{goodwill:[[-354,0],[-420,0],[-470,-145],[-650,-175],[-852,-230],[-852,-290]],wild:[[257,-250],[235,-275],[235,-390],[0,-460],[-420,-460],[-520,-175],[-700,-175],[-788,-235],[-788,-290]]}
};
window.gnardogHomelandHeight=function(x,z,fbm){
  var H=window.GNARDOG_HOMELAND,dx=(x-H.x)/H.rx,dz=(z-H.z)/H.rz,r=Math.hypot(dx,dz);
  function smooth(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);}
  if(r>1.18)return -14;
  var edge=1-smooth(.83,1.06,r),h=-12+edge*(35+fbm(x*.007+80,z*.007-44,4)*64);
  h+=edge*Math.exp(-((dx+.3)*(dx+.3)*9+(dz+.18)*(dz+.18)*12))*55;
  var road={distance:Infinity,height:0};
  for(var i=1;i<H.roads.length;i++){var a=H.roads[i-1],b=H.roads[i],sx=b[0]-a[0],sz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*sx+(z-a[1])*sz)/(sx*sx+sz*sz))),d=Math.hypot(x-a[0]-sx*t,z-a[1]-sz*t);if(d<road.distance)road={distance:d,height:a[2]+(b[2]-a[2])*t};}
  var blend=1-smooth(9,32,road.distance);h=h*(1-blend)+road.height*blend;
  var harbor=1-smooth(36,66,Math.hypot((x+820)*.8,z+374));h=h*(1-harbor)+6*harbor;
  var D=window.GNARDOG_DERBY;if(D){var derby=1-smooth(0,D.blend,Math.max(Math.abs(x-D.x)-D.w/2,Math.abs(z-D.z)-D.d/2));h=h*(1-derby)+D.y*derby;}
  var CT=window.GNARDOG_CITADELS;if(CT){for(var ri=0;ri<CT.ring.length;ri++){var ra=CT.pads[CT.ring[ri][0]],rb=CT.pads[CT.ring[ri][1]],rsx=rb.x-ra.x,rsz=rb.z-ra.z,rt=Math.max(0,Math.min(1,((x-ra.x)*rsx+(z-ra.z)*rsz)/(rsx*rsx+rsz*rsz))),rd=Math.hypot(x-ra.x-rsx*rt,z-ra.z-rsz*rt),rk=1-smooth(12,44,rd);if(rk>0){var rh=ra.y+(rb.y-ra.y)*rt-10;h=h*(1-rk)+Math.min(h,rh)*rk;}}   /* a ravine under every ring bridge, so the spans cross air instead of hills */
    for(var ci=0;ci<CT.pads.length;ci++){var cp=CT.pads[ci],ck=1-smooth(CT.padR,CT.padR+CT.blend,Math.hypot(x-cp.x,z-cp.z));if(ck>0)h=h*(1-ck)+cp.y*ck;}var CL=CT.landing,lk=1-smooth(CL.r,CL.r+CL.blend,Math.hypot(x-CL.x,z-CL.z));if(lk>0)h=h*(1-lk)+CL.y*lk;}
  var bay=smooth(-350,-300,z)*(1-smooth(70,105,Math.abs(x+820)));h=h*(1-bay)-7*bay;
  if(z>=-358&&z<=-275){var top=6-3.5*Math.max(0,Math.min(1,(z+358)/45)),cut=1-smooth(5,9,Math.abs(x+820));h=h*(1-cut)+Math.min(h,top-.25)*cut;}
  return h;
};
window.createGnardogVoyage=function(c,id,ship,dogs){
  var path=window.GNARDOG_HOMELAND.routes[id],distance=0,arrived=false,total=0,lengths=[];
  for(var i=1;i<path.length;i++){var n=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);lengths.push(n);total+=n;}
  function position(){var left=distance,i=0;while(i<lengths.length-1&&left>lengths[i])left-=lengths[i++];var a=path[i],b=path[i+1],t=Math.min(1,left/lengths[i]);ship.position.set(a[0]+(b[0]-a[0])*t,.35+c.waveH(ship.position.x,ship.position.z,c.clock()),a[1]+(b[1]-a[1])*t);ship.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0])-Math.PI;}
  function unload(){arrived=true;distance=total;position();dogs.forEach(function(d,i){c.scene.attach(d.group);d.homeland=true;var x=(id==='goodwill'?-848:-801)+(i%3-1)*10,z=-374-Math.floor(i/3)*11;d.group.position.set(x,c.terrainH(x,z),z);d.group.rotation.set(0,Math.PI/2,0);});}
  return {update:function(dt){if(arrived)return true;distance=Math.min(total,distance+25*dt);position();if(distance>=total)unload();return arrived;},save:function(){return {distance:distance,arrived:arrived};},restore:function(s,complete){distance=s&&Number.isFinite(s.distance)?Math.max(0,Math.min(total,s.distance)):0;if(complete)unload();else{arrived=false;if(s)position();}},arrived:function(){return arrived;},total:total};
};
window.createGnardogHomeland=function(c){
  var T=c.THREE,H=window.GNARDOG_HOMELAND,visited={},residents=[];
  function mat(color){return new T.MeshStandardMaterial({color:color,roughness:.9});}
  var rock=mat(0x596574),wood=mat(0x76604b),roof=mat(0x465e69),sand=mat(0xd5bd8d),gold=mat(0xd8a655);
  function box(name,x,y,z,w,h,d,m){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;c.scene.add(o);return o;}
  var geo=new T.PlaneGeometry(1240,1120,248,224);geo.rotateX(-Math.PI/2);geo.translate(H.x,0,H.z);var pos=geo.attributes.position,colors=new Float32Array(pos.count*3),color=new T.Color();
  for(var i=0;i<pos.count;i++)pos.setY(i,c.terrainH(pos.getX(i),pos.getZ(i)));geo.computeVertexNormals();
  var normals=geo.attributes.normal;
  for(var i=0;i<pos.count;i++){var y=pos.getY(i),steep=1-normals.getY(i);color.setHex(y<4?0xc5b18c:y>70?0x718080:0x527764);if(steep>.25)color.lerp(new T.Color(0x4e5c69),Math.min(1,steep*1.3));colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;}
  geo.setAttribute('color',new T.BufferAttribute(colors,3));var terrain=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));terrain.name='Gnardog homeland terrain';terrain.receiveShadow=true;c.scene.add(terrain);
  // A wide dirt circuit lets every ground vehicle explore the interior.
  var roadVertices=[];
  for(var i=1;i<H.roads.length;i++){var a=H.roads[i-1],b=H.roads[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),rx=-dz/len*6,rz=dx/len*6;
    for(var t=0;t<len;t+=4){var u=t/len,v=Math.min(1,(t+4)/len),pts=[[a[0]+dx*u+rx,a[1]+dz*u+rz],[a[0]+dx*u-rx,a[1]+dz*u-rz],[a[0]+dx*v+rx,a[1]+dz*v+rz],[a[0]+dx*v-rx,a[1]+dz*v-rz]];[0,1,2,2,1,3].forEach(function(k){var p=pts[k];roadVertices.push(p[0],c.terrainH(p[0],p[1])+.08,p[1]);});}}
  var roadGeo=new T.BufferGeometry();roadGeo.setAttribute('position',new T.Float32BufferAttribute(roadVertices,3));roadGeo.computeVertexNormals();var road=new T.Mesh(roadGeo,new T.MeshStandardMaterial({color:0xa69371,side:T.DoubleSide,roughness:1}));road.name='Homeland exploration circuit';c.scene.add(road);
  // Harbor pier and a gentle shore ramp, with two separate ferry berths.
  function deckY(x,z){return 6-3.5*Math.max(0,Math.min(1,(z+358)/45));}
  for(var z=-358;z<-275;z+=2){var p=box('Homeland harbor planks',-820,deckY(-820,z+1)-.15,z+1,10,.3,1.95,wood);if(z<-313)p.rotation.x=Math.atan2(3.5,45);}
  c.platforms.push({x1:-825,x2:-815,z1:-358,z2:-275,yAt:deckY});
  for(var z=-345;z<-275;z+=15)for(var side of [-1,1])box('Harbor piling',-820+side*4.6,0,z,.65,10,.65,wood);
  window.createHarborSign(c,'Gnardog Reach',-811,-374,{width:6});
  var points=[{id:'harbor',x:-820,z:-374,name:'Homecoming Harbor',text:'The Goodwill and Wild Island ferries bring the relocated packs here. Their passengers settle beside this harbor.'},{id:'settlement',x:-965,z:-535,name:'Pack Commons',text:'The heart of the Gnardogs’ homeland. Dens and gathering spaces stretch into the highlands.'},{id:'ridge',x:-1070,z:-950,name:'Howling Ridge',text:'Beyond the ridge lies open ocean. The homeland is much larger than the smaller expedition islands.'},{id:'shipyard',x:-700,z:-595,name:'Eastwatch Shipyard',text:'Heavy hulls are under construction here. This is where a future invasion story will begin; no attack is active yet.'}];
  // Oversized dens and stone arches establish a place built for Gnardogs.
  [[-1000,-550],[-942,-564],[-986,-500],[-1100,-640],[-740,-810]].forEach(function(p,i){var y=c.terrainH(p[0],p[1]);box('Gnardog den',p[0],y+6,p[1],24,12,20,wood);box('Den roof',p[0],y+12.6,p[1],27,1.2,23,roof);box('Dark den entrance',p[0],y+4,p[1]+10.1,9,8,.15,mat(0x182b2e));c.colliders.push({x1:p[0]-12,x2:p[0]+12,z1:p[1]-10,z2:p[1]+10,y1:y,y2:y+13});});
  points.slice(1).forEach(function(p){window.createHarborSign(c,p.name,p.x+9,p.z,{width:5});});
  var ridgeY=c.terrainH(-1070,-950);[-1,1].forEach(function(s){box('Ancient ridge pillar',-1070+s*13,ridgeY+12,-950,5,24,6,rock);});box('Howling ridge arch',-1070,ridgeY+25,-950,32,4,8,rock);
  // Unfinished hulls are environmental foreshadowing, not an active invasion timer.
  [[-667,-617],[-668,-580],[-675,-546]].forEach(function(p){var y=c.terrainH(p[0],p[1]);box('Future fleet hull frame',p[0],y+2,p[1],34,3,12,wood);for(var x=-14;x<=14;x+=7)box('Shipyard hull rib',p[0]+x,y+5,p[1],.6,6,14,roof);});
  // Instanced highland pines keep the much larger island affordable to render.
  var trees=new T.InstancedMesh(new T.ConeGeometry(3.4,14,7),mat(0x2c534b),480),trunks=new T.InstancedMesh(new T.CylinderGeometry(.5,.7,5,6),wood,480),matrix=new T.Matrix4(),count=0;
  function rand(i,n){return (Math.sin(i*127.1+n*311.7)*43758.5453)%1+1;}
  for(var i=0;i<1600&&count<480;i++){var x=H.x+(rand(i,1)%1-.5)*1040,z=H.z+(rand(i,2)%1-.5)*880,y=c.terrainH(x,z);if(y<10||y>88)continue;var Dd=window.GNARDOG_DERBY;if(Dd&&Math.abs(x-Dd.x)<Dd.w/2+30&&Math.abs(z-Dd.z)<Dd.d/2+30)continue;var CT2=window.GNARDOG_CITADELS;if(CT2&&CT2.pads.some(function(cp){return Math.hypot(x-cp.x,z-cp.z)<CT2.padR+14;}))continue;var onRoad=false;for(var j=1;j<H.roads.length;j++){var a=H.roads[j-1],b=H.roads[j],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<25)onRoad=true;}if(onRoad)continue;matrix.makeTranslation(x,y+8,z);trees.setMatrixAt(count,matrix);matrix.makeTranslation(x,y+2,z);trunks.setMatrixAt(count++,matrix);}
  trees.count=trunks.count=count;c.scene.add(trees);c.scene.add(trunks);
  [[-920,-535],[-1018,-525],[-1100,-610],[-1150,-790],[-910,-912],[-745,-745]].forEach(function(p,i){var d=c.buildGnardog({name:'Homeland Gnardog',dark:0x302925,color:[0x715347,0x4e5661,0x987150][i%3],scale:i===2?1.3:.9});d.group.scale.setScalar(i===2?1.2:.8);d.group.position.set(p[0],c.terrainH(p[0],p[1]),p[1]);c.scene.add(d.group);residents.push(d);});
  function nearby(){return Math.hypot((c.P.x-H.x)/H.rx,(c.P.z-H.z)/H.rz)<1.15;}
  function target(){return points.find(function(p){return Math.hypot(c.P.x-p.x,c.P.z-p.z)<12;});}
  function interact(){if(!nearby()||c.P.mode!=='foot')return false;var p=target();if(p){visited[p.id]=true;c.message(p.text,6500);return true;}if(Math.hypot(c.P.x+801,c.P.z+366)<5){var v=c.V.rover;v.obj.group.position.set(-807,c.terrainH(-807,-382),-382);v.theta=Math.PI/2;v.v=0;v.heave=0;v.craneOpen=false;c.teleportTo(v);c.message('Rover ready. Follow the wide road into Gnardog Reach.',4000);return true;}return false;}
  box('Harbor rover delivery console',-801,6.8,-366,1.4,1.6,1.4,gold);window.createHarborSign(c,'Vehicle delivery',-797,-366,{width:3.5});
  function hud(){document.getElementById('journey-title').textContent='Gnardog Reach · Homeland';document.getElementById('friend-mood').textContent=Object.keys(visited).length+'/4 landmarks explored · Invasion not active';document.getElementById('bearing-label').textContent='Explore the harbor, pack commons, ridge and shipyard';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;var p=target(),el=document.getElementById('interaction');el.textContent=c.P.mode!=='foot'?'E · Get out and explore':p?'E · Explore '+p.name:Math.hypot(c.P.x+801,c.P.z+366)<5?'E · Deliver the rover here':c.freePrompt();el.hidden=!el.textContent;return true;}
  // residents can be knocked out by bombs too; they lie where they fell for twenty seconds, then get back up
  function bomb(p,r){var n=0;residents.forEach(function(d){var q=d.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)>r+3||Math.abs(q.y-p.y)>14)return;d.hp=(d.hp===undefined?4:d.hp)-(r>=4?3:r>=2?2:1);n++;if(d.hp<=0){d.hp=0;d.ko=22;}});return n;}
  function update(dt){residents.forEach(function(d,i){if(d.ko>0){d.ko-=dt;d.group.rotation.z=Math.max(-1.35,d.group.rotation.z-dt*4);d.eyeMat.emissiveIntensity=.3;if(d.ko<=0){d.hp=4;d.group.rotation.z=0;d.eyeMat.emissiveIntensity=2.2;}return;}if(nearby())d.tail.rotation.x=Math.sin(c.clock()*2+i)*.25;});}
  return {nearby:nearby,interact:interact,hud:hud,bomb:bomb,update:update,save:function(){return {visited:visited};},restore:function(s){if(s&&s.visited)points.forEach(function(p){if(s.visited[p.id]===true)visited[p.id]=true;});},residents:residents};
};

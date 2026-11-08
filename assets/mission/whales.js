/* Whales: four pods of humpbacks cruise loops of deep water between the islands, surfacing to blow, lifting their flukes to dive, and breaching now and then. */
window.WHALE_PODS=[{x:-300,z:-600,r:140,n:3},{x:-600,z:500,r:120,n:2},{x:900,z:300,r:160,n:3},{x:-1400,z:1200,r:180,n:2}];
window.createWhales=function(c){
'use strict';
var T=c.THREE,P=c.P,whales=[],spouts=[],splashes=[];
function lin(h){return new T.Color(h).convertSRGBToLinear();}
var skin=new T.MeshStandardMaterial({color:lin(0x3d5263),roughness:.55,metalness:.05}),belly=new T.MeshStandardMaterial({color:lin(0xcdd8da),roughness:.6}),eye=new T.MeshStandardMaterial({color:0x111111,roughness:.3});
var mist=new T.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.6,depthWrite:false}),foam=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false});
// A humpback: long body, blunt head, knobbly jaw, long white pectorals, a small dorsal hump and wide flukes. Forward is +x.
function build(scale){var g=new T.Group();g.rotation.order='YZX';var body=new T.Mesh(new T.SphereGeometry(1,18,12),skin);body.scale.set(6.5,1.7,1.9);body.position.set(0,0,0);g.add(body);
  var under=new T.Mesh(new T.SphereGeometry(1,16,10),belly);under.scale.set(5.8,1.1,1.6);under.position.set(.6,-.75,0);g.add(under);
  var head=new T.Mesh(new T.SphereGeometry(1,14,10),skin);head.scale.set(2.8,1.3,1.6);head.position.set(5,-.1,0);g.add(head);
  var jaw=new T.Mesh(new T.SphereGeometry(1,12,8),belly);jaw.scale.set(2.9,.7,1.4);jaw.position.set(5.2,-.7,0);g.add(jaw);
  for(var i=0;i<6;i++){var k=new T.Mesh(new T.SphereGeometry(.14,6,5),skin);k.position.set(5.6+i*.3,.9-i*.08,(i%2?.4:-.4));g.add(k);}
  [1,-1].forEach(function(s){var e=new T.Mesh(new T.SphereGeometry(.16,8,6),eye);e.position.set(6.2,-.1,s*1.25);g.add(e);
    var fin=new T.Mesh(new T.BoxGeometry(1.1,.16,4.6),belly);fin.position.set(2.2,-.6,s*3.2);fin.rotation.y=s*.5;fin.rotation.x=s*.25;g.add(fin);});
  var hump=new T.Mesh(new T.ConeGeometry(.7,.9,8),skin);hump.position.set(-2.2,1.6,0);hump.rotation.z=-.4;g.add(hump);
  var stock=new T.Group();stock.position.set(-6,0,0);g.add(stock);var tail=new T.Mesh(new T.SphereGeometry(1,10,8),skin);tail.scale.set(3,.9,1);tail.position.set(-2.2,0,0);stock.add(tail);
  var flukes=new T.Group();flukes.position.set(-4.6,0,0);stock.add(flukes);[1,-1].forEach(function(s){var f=new T.Mesh(new T.BoxGeometry(2.2,.18,3.6),skin);f.position.set(-.6,0,s*1.9);f.rotation.y=s*.35;flukes.add(f);});
  g.traverse(function(o){if(o.isMesh){o.castShadow=true;}});g.scale.setScalar(scale);g.name='Whale';return {group:g,stock:stock,flukes:flukes};}
window.WHALE_PODS.forEach(function(pod,pi){for(var i=0;i<pod.n;i++){var scale=i===0?1.15:.85+i*.1,w=build(scale);c.scene.add(w.group);
  whales.push({pod:pod,model:w,phase:pi*1.7+i*.45,offset:i*22,lane:(i-(pod.n-1)/2)*.12,cycle:(pi*3.1+i*5.3)%14,breach:40+pi*17+i*9,speed:.05+i*.004,x:0,z:0,y:-5,theta:0,surfaced:false,noted:0});}});
for(var i=0;i<24;i++){var m=new T.Mesh(new T.SphereGeometry(.5,6,5),mist);m.visible=false;c.scene.add(m);spouts.push({mesh:m,vel:new T.Vector3(),life:0});}
for(var i=0;i<6;i++){var s=new T.Mesh(new T.RingGeometry(.6,1,24),foam);s.rotation.x=-Math.PI/2;s.visible=false;c.scene.add(s);splashes.push({mesh:s,t:0});}
function spout(x,y,z){for(var k=0;k<7;k++){var s=spouts.find(function(q){return !q.mesh.visible;});if(!s)return;s.mesh.visible=true;s.mesh.position.set(x,y,z);s.mesh.scale.setScalar(.5+Math.random()*.5);s.vel.set((Math.random()-.5)*2.5,4.5+Math.random()*3,(Math.random()-.5)*2.5);s.life=1.1+Math.random()*.4;}}
function splash(x,z,size){var s=splashes.find(function(q){return !q.mesh.visible;});if(!s)return;s.mesh.visible=true;s.mesh.position.set(x,.15,z);s.t=0;s.size=size;}
function update(dt){var now=c.clock(),near=null;
  whales.forEach(function(w){w.phase+=dt*w.speed*(1/(1+w.lane));var r=w.pod.r*(1+w.lane),ox=Math.cos(w.phase)*r,oz=Math.sin(w.phase)*r*.7;w.x=w.pod.x+ox;w.z=w.pod.z+oz;
    var tx=-Math.sin(w.phase)*r,tz=Math.cos(w.phase)*r*.7;w.theta=Math.atan2(-tz,tx);
    w.cycle+=dt;var cyc=w.cycle%14,surf=cyc<4.5?Math.sin(cyc/4.5*Math.PI):0,breaching=w.breach<=0;
    if(w.breach>0)w.breach-=dt;
    var y,pitch=0,fl=0;
    if(breaching){var bt=-w.breach;w.breach-=dt;if(bt<0)bt=0;y=-5+Math.sin(Math.min(1,bt/2.2)*Math.PI)*9;pitch=.9-bt*.9;fl=.2;if(bt>2.2){splash(w.x,w.z,14);w.breach=70+Math.random()*60;y=-5;}}
    else{y=-5.2+surf*5.4;pitch=cyc<2.2?surf*.18:cyc<4.5?-surf*.45:0;fl=cyc>3.4&&cyc<4.6?(cyc-3.4)*.9:0;}
    if(cyc>1.6&&cyc<1.8&&!w.surfaced){w.surfaced=true;spout(w.x+Math.cos(w.theta)*4*w.model.group.scale.x,y+2,w.z-Math.sin(w.theta)*4*w.model.group.scale.x);}
    if(cyc>5)w.surfaced=false;
    var g=w.model.group;g.position.set(w.x,y+Math.sin(now*.9+w.phase)*.15,w.z);g.rotation.set(0,w.theta,pitch);w.model.stock.rotation.z=Math.sin(now*2.4+w.phase)*.12+fl*.6;w.model.flukes.rotation.z=Math.sin(now*2.4+w.phase+.6)*.15+fl*.4;
    if(y>-1.5){var d=Math.hypot(P.x-w.x,P.z-w.z);if(d<90&&(!near||d<near.d))near={d:d,w:w,breaching:breaching};}
    w.y=y;});
  spouts.forEach(function(s){if(!s.mesh.visible)return;s.life-=dt;s.vel.y-=4*dt;s.mesh.position.addScaledVector(s.vel,dt);s.mesh.scale.multiplyScalar(1+dt*1.6);s.mesh.material.opacity=.6;if(s.life<=0)s.mesh.visible=false;});
  splashes.forEach(function(s){if(!s.mesh.visible)return;s.t+=dt;s.mesh.scale.setScalar(2+s.t*s.size);s.mesh.material.opacity=Math.max(0,.7-s.t*.5);if(s.t>1.4)s.mesh.visible=false;});
  if(near&&now>near.w.noted){near.w.noted=now+40;c.message(near.breaching?'🐋 A humpback breaches off the bow!':'🐋 Whales! A humpback surfaces and blows, '+Math.round(near.d)+' m away.',3200);}}
return {update:update,whales:whales,nearest:function(){var best=null;whales.forEach(function(w){var d=Math.hypot(P.x-w.x,P.z-w.z);if(!best||d<best.d)best={d:d,w:w};});return best;}};
};

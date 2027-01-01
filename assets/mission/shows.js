/* Dog Dash TV — dictated through the bug box: "can we make a new Dog Dash show, and dogs in it… Gnardog Wars, and they talk and
   the humans talk… lots of kinds of shows", then: "can we make the shows more lifelike… talk in different voices… longer… can there
   be buildings and can they walk around in the buildings and go on rockets and planes… scenes… and can the guys actually look like
   guys from Dog Dash". So the shows are filmed in the game itself: the real dog, gnardog and ranger models act them out in real
   places (a Pebble Heights house and its street, the Colossus and its Great Hall, the home airfield with a copy of the real plane, a
   rocket pad on the Outpost) and in three sets floating far out in the sky (the Red Planet, the Haunted Kennel at night and the news
   studio). A film camera cuts between wide shots and close-ups, follows the plane and the rocket, and the cast speak in different
   voices (each character gets its own system voice). Six shows of three or four scenes each. Cartoon fights only.
   📺 Shows (beside 🎵 Music) picks a show; ⏭ next line, ⏩ next scene, 🔇 voices, ⏹ or Esc stops and hands the camera back. */
window.createDogDashShows=function(c){
'use strict';
var T=c.THREE,SKY={x:0,z:-3400,y:600},houses=null;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.8},o||{}));}
function basic(h,o){return new T.MeshBasicMaterial(Object.assign({color:lin(h)},o||{}));}
function mk(geo,mt,x,y,z,parent){var o=new T.Mesh(geo,mt);o.position.set(x||0,y||0,z||0);parent.add(o);o.castShadow=true;o.receiveShadow=true;return o;}
function groundAt(x,z,hint){var t=c.terrainH(x,z),p=c.platformY(x,z,hint);return Math.max(t,p>-1e8?p:-1e9);}
// ── scene frames: an anchor (x,y,z) and heading h; local +x is "forward", local +z is "right" ──
function W(S,dx,dy,dz){var co=Math.cos(S.h),si=Math.sin(S.h);return new T.Vector3(S.x+dx*co+dz*si,S.y+dy,S.z-dx*si+dz*co);}
function L(S,v){var X=v.x-S.x,Z=v.z-S.z,co=Math.cos(S.h),si=Math.sin(S.h);return {dx:X*co-Z*si,dz:X*si+Z*co};}
function yawTo(a,b){return Math.atan2(-(b.z-a.z),b.x-a.x);}
function lerpAng(a,b,k){var d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*k;}
// ── the places ──
function houseOf(i){var hs=houses&&houses.houses||[];return hs[Math.min(i,hs.length-1)]||{x:-1900,z:1076,facing:1};}
function cityY(){return window.MEGA_CITY?window.MEGA_CITY.y:8;}
var SETS={
  house:function(arg){var h=houseOf(arg),f=h.facing||1;return {x:h.x,z:h.z+f*2,y:cityY()+.06,h:f===1?0:Math.PI,indoor:true,bounds:[-5.3,5.3,-2.8,2.6],maxY:2.9,wide:[5.1,2.75,2.35,-2,.7,-1]};},
  street:function(arg){var h=houseOf(arg),f=h.facing||1;return {x:h.x,z:h.z+f*8,y:cityY(),h:f===1?0:Math.PI,bounds:[-40,40,-2.3,2.3],wide:[-12,2.4,1.9,3,1.1,-.6]};},
  battle:function(){var x=-800,z=-1790;return {x:x,z:z,y:c.terrainH(x,z),h:0,bounds:[-60,60,-40,40],wide:[-2,6,24,2,3,-6]};},
  hall:function(){var C=window.COLOSSUS_CASTLE||{x:-750,z:-2000,y:14};return {x:C.x,z:C.z+8,y:C.y,h:0,bounds:[-26,26,-28,13],maxY:5.5,wide:[-7,3,10,2,2,-4]};},
  airfield:function(){var g=c.V.plane&&c.V.plane.obj.group;var x=g?g.position.x:0,z=g?g.position.z:20,y=g?g.position.y:6;return {x:x,z:z,y:Math.max(c.terrainH(x,z),y-.05),h:g?g.rotation.y:Math.PI/2,bounds:[-200,200,-60,60],wide:[-16,3.2,-14,2,1.5,-2],plane:true};},
  pad:function(){var O=window.OUTPOST||{x:692,z:716,y:44};var x=O.x+62,z=O.z+48;return {x:x,z:z,y:groundAt(x,z,O.y+2),h:0,bounds:[-80,80,-80,80],wide:[-26,4,16,0,6,0]};},
  space:function(){return {x:SKY.x,z:SKY.z,y:SKY.y,h:0,sky:'space',bounds:[-150,150,-150,150],wide:[-20,3,13,2,2.5,-2]};},
  kennel:function(){return {x:SKY.x-900,z:SKY.z,y:SKY.y,h:0,sky:'kennel',bounds:[-60,60,-60,60],wide:[-7,2.6,12,2,1.6,-1.5]};},
  studio:function(){return {x:SKY.x+900,z:SKY.z,y:SKY.y,h:0,sky:'studio',indoor:true,bounds:[-11,11,-7.5,7.5],maxY:6,wide:[8,2.6,3,-2,1.2,0]};}};
// ── the three sky sets, built the first time they're needed ──
var skySets={};
function stars(n,r,g){var pos=new Float32Array(n*3);for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,e=Math.random()*1.2+.05;pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;}var geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));g.add(new T.Points(geo,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false})));}
function dome(col,g){g.add(new T.Mesh(new T.SphereGeometry(380,32,16),basic(col,{side:T.BackSide,fog:false})));}
function buildSky(kind,S){var g=new T.Group();g.position.set(S.x,S.y,S.z);c.scene.add(g);
  if(kind==='space'){dome(0x0a0820,g);stars(700,360,g);var gr=new T.Mesh(new T.CircleGeometry(260,48),mat(0xb0482a,{roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;g.add(gr);
    for(var i=0;i<16;i++){var a=i*2.4,r=14+i*9,cx=Math.cos(a)*r,cz=Math.sin(a)*r,cr=2+(i%4)*1.6;var dsk=new T.Mesh(new T.CircleGeometry(cr,20),mat(0x7a2c18,{roughness:1}));dsk.rotation.x=-Math.PI/2;dsk.position.set(cx,.03,cz);g.add(dsk);var rim=new T.Mesh(new T.TorusGeometry(cr,.35,6,20),mat(0xc85a34));rim.rotation.x=-Math.PI/2;rim.position.set(cx,.05,cz);g.add(rim);}
    for(var k=0;k<40;k++){var rk=mk(new T.DodecahedronGeometry(.5+(k%5)*.4),mat(0x8a3a22),Math.cos(k*1.7)*(18+k*4),.2,Math.sin(k*1.7)*(18+k*4),g);rk.rotation.set(k,k*2,0);}
    var earth=new T.Mesh(new T.SphereGeometry(34,24,16),basic(0x3f8fd8,{fog:false}));earth.position.set(-120,140,-260);g.add(earth);var land=new T.Mesh(new T.SphereGeometry(34.5,24,16,0,1.6,.6,1.2),basic(0x4aa84a,{fog:false}));land.position.copy(earth.position);g.add(land);}
  if(kind==='kennel'){dome(0x141a3a,g);stars(400,360,g);var moon=new T.Mesh(new T.SphereGeometry(16,20,14),basic(0xf4f0c8,{fog:false}));moon.position.set(60,110,-230);g.add(moon);
    var gr2=new T.Mesh(new T.CircleGeometry(120,40),mat(0x23331f,{roughness:1}));gr2.rotation.x=-Math.PI/2;gr2.receiveShadow=true;g.add(gr2);
    var wood=mat(0x4a3428),roof=mat(0x2a1e1a),blk=basic(0x050505);mk(new T.BoxGeometry(6,4,5),wood,7,2,-5,g);[-1,1].forEach(function(s){var rf=mk(new T.BoxGeometry(6.6,.3,3.6),roof,7,4.9,-5+s*1.35,g);rf.rotation.x=s*.62;});mk(new T.BoxGeometry(.1,2.2,1.6),blk,3.95,1.1,-5,g);
    var bark=mat(0x2e241e);[[-14,-9],[16,-12],[-20,6],[22,8],[-6,-16],[10,14]].forEach(function(p){mk(new T.CylinderGeometry(.25,.45,7,6),bark,p[0],3.5,p[1],g);[[.9,.6],[-.8,.4],[.5,-.9]].forEach(function(b,j){var br=mk(new T.CylinderGeometry(.08,.16,3,5),bark,p[0]+b[0],4.5+j*.8,p[1]+b[1],g);br.rotation.set(b[1],0,b[0]*1.1);});});
    var pump=basic(0xff8a1a);[[2,-2],[-4,-4],[12,2]].forEach(function(p){mk(new T.SphereGeometry(.45,12,8),pump,p[0],.4,p[1],g).scale.set(1,.8,1);});
    var post=mat(0x6a5a4a);for(var f=-12;f<=12;f+=2)mk(new T.BoxGeometry(.2,1.2,.2),post,f,.6,-12,g);mk(new T.BoxGeometry(24,.15,.12),post,0,1,-12,g);}
  if(kind==='studio'){var room=new T.Mesh(new T.BoxGeometry(24,8,17),mat(0x1e3a6a,{side:T.BackSide}));room.position.y=4;g.add(room);var fl=new T.Mesh(new T.PlaneGeometry(24,17),mat(0x2a2a38));fl.rotation.x=-Math.PI/2;fl.position.y=.02;g.add(fl);
    var tex=function(draw){var cv=document.createElement('canvas');cv.width=512;cv.height=256;var x=cv.getContext('2d');draw(x);var t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return t;};
    var logo=tex(function(x){x.fillStyle='#c8322a';x.fillRect(0,0,512,256);x.fillStyle='#fff';x.font='bold 64px sans-serif';x.fillText('DOG DASH',70,115);x.fillText('NEWS',150,195);});
    var screen=tex(function(x){var g2=x.createLinearGradient(0,0,0,256);g2.addColorStop(0,'#2a6ad8');g2.addColorStop(1,'#0a2a6a');x.fillStyle=g2;x.fillRect(0,0,512,256);x.fillStyle='#ffd27a';x.font='bold 40px sans-serif';x.fillText('LIVE',24,52);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.fillText('Tonight: castles,',24,130);x.fillText('rivers and a big bone theft',24,180);});
    mk(new T.BoxGeometry(1.4,.7,6),mat(0x6a4a2a),0,.35,0,g);var front=new T.Mesh(new T.PlaneGeometry(4.2,.6),new T.MeshBasicMaterial({map:logo}));front.position.set(.71,.36,0);front.rotation.y=Math.PI/2;g.add(front);
    var scr=new T.Mesh(new T.PlaneGeometry(10,5),new T.MeshBasicMaterial({map:screen}));scr.position.set(-11.9,4,0);scr.rotation.y=Math.PI/2;g.add(scr);
    [-6,6].forEach(function(z){mk(new T.BoxGeometry(.3,6,2.2),mat(0x0a1a3a,{emissive:lin(0x2a5aa8),emissiveIntensity:.6}),-11.5,3,z,g);});mk(new T.BoxGeometry(24,.2,.6),basic(0xffd27a),0,7.6,-8.2,g);}
  g.visible=false;return g;}
// ── props ──
function buildProp(type){var g=new T.Group();
  if(type.indexOf('copy:')===0){var v=c.V[type.slice(5)];if(v&&v.obj&&v.obj.group){var cl=v.obj.group.clone(true);cl.position.set(0,0,0);cl.rotation.set(0,0,0);cl.visible=true;g.add(cl);}g.userData.door=[0,3];}
  if(type==='rocket'){var white=mat(0xf2f2f2,{metalness:.3,roughness:.4}),red=mat(0xc8322a);mk(new T.CylinderGeometry(1.5,1.6,10,20),white,0,6,0,g);mk(new T.ConeGeometry(1.5,3.4,20),red,0,12.7,0,g);
    for(var i=0;i<3;i++){var a=Math.PI/3+i*Math.PI*2/3;var fin=mk(new T.BoxGeometry(2.2,3,.25),red,Math.cos(a)*2.2,1.6,Math.sin(a)*2.2,g);fin.rotation.y=-a;}
    var win=mk(new T.CircleGeometry(.6,16),mat(0x4fc3ff,{emissive:lin(0x2a8ad8),emissiveIntensity:.6}),1.58,8.5,0,g);win.rotation.y=Math.PI/2;mk(new T.BoxGeometry(.1,2.4,1.3),mat(0x9a9a9a),1.56,2.8,0,g);
    var flame=new T.Mesh(new T.ConeGeometry(1.2,5,14),basic(0xffa020,{transparent:true,opacity:.9}));flame.rotation.x=Math.PI;flame.position.y=-1.6;flame.visible=false;g.add(flame);g.userData.flame=flame;g.userData.door=[2.6,0];}
  if(type==='plane'){var src=c.V.plane&&c.V.plane.obj.group;if(src){var cl=src.clone(true);cl.position.set(0,0,0);cl.rotation.set(0,0,0);cl.visible=true;g.add(cl);}else mk(new T.BoxGeometry(8,1.4,1.4),mat(0xe8e8e8),0,1.2,0,g);g.userData.door=[0,3.2];}
  if(type==='pad'){mk(new T.CylinderGeometry(7,7.4,.5,32),mat(0x6a6e74),0,.25,0,g);var yl=mat(0xffd21a);for(var k=0;k<8;k++){var s=mk(new T.BoxGeometry(1.2,.05,.4),yl,Math.cos(k*.785)*6.3,.52,Math.sin(k*.785)*6.3,g);s.rotation.y=-k*.785;}var tw=mat(0xc8322a);mk(new T.BoxGeometry(1,16,1),tw,-4.5,8,0,g);mk(new T.BoxGeometry(3,.4,.4),tw,-3,12,0,g);}
  if(type==='bonepile'){var bone=mat(0xf4ecd8);for(var b=0;b<14;b++){var bg=new T.Group();mk(new T.CylinderGeometry(.12,.12,1.2,8),bone,0,0,0,bg).rotation.z=Math.PI/2;[-.6,.6].forEach(function(x){mk(new T.SphereGeometry(.2,8,6),bone,x,.1,0,bg);mk(new T.SphereGeometry(.2,8,6),bone,x,-.1,0,bg);});bg.position.set(Math.cos(b*2.1)*(b%4)*.4,.25+Math.floor(b/5)*.3,Math.sin(b*2.1)*(b%4)*.4);bg.rotation.set(0,b,b*.3);g.add(bg);}}
  if(type==='catapult'){var wd=mat(0x6a4a2a);mk(new T.BoxGeometry(3,.4,2),wd,0,.6,0,g);[-1,1].forEach(function(s){mk(new T.BoxGeometry(.3,2,.3),wd,0,1.6,s*.8,g);});var arm=mk(new T.BoxGeometry(4,.25,.3),wd,-.5,2.6,0,g);arm.rotation.z=.5;mk(new T.SphereGeometry(.5,10,8),mat(0xd8d8c8),-2.1,3.6,0,g);}
  if(type==='bowl')mk(new T.CylinderGeometry(.35,.28,.18,16),mat(0xc8322a),0,.09,0,g);
  if(type==='tub'){mk(new T.BoxGeometry(2.4,.8,1.4),mat(0xf2f2f2),0,.4,0,g);mk(new T.BoxGeometry(2.2,.05,1.2),mat(0x7fc8ff,{transparent:true,opacity:.8}),0,.75,0,g);for(var q=0;q<6;q++)mk(new T.SphereGeometry(.18,8,6),mat(0xffffff),-.8+q*.32,.85,(q%2)*.3-.15,g);}
  if(type==='stove'){mk(new T.BoxGeometry(1.2,1,1),mat(0x8a8a8a,{metalness:.4}),0,.5,0,g);mk(new T.CylinderGeometry(.25,.25,.05,12),mat(0x222222),.2,1.02,.25,g);mk(new T.CylinderGeometry(.25,.25,.05,12),mat(0x222222),.2,1.02,-.25,g);mk(new T.CylinderGeometry(.22,.2,.3,12),mat(0x5a5a5a),.2,1.2,.25,g);}
  if(type==='counter')mk(new T.BoxGeometry(2.6,.95,.9),mat(0xe8dcc8),0,.47,0,g);
  if(type==='cake'){mk(new T.CylinderGeometry(.55,.55,.35,20),mat(0xf0d8b0),0,1.12,0,g);mk(new T.CylinderGeometry(.4,.4,.3,20),mat(0xe8a0c0),0,1.44,0,g);var bn=mat(0xf4ecd8);mk(new T.CylinderGeometry(.05,.05,.5,8),bn,0,1.7,0,g).rotation.z=Math.PI/2;[-.25,.25].forEach(function(x){mk(new T.SphereGeometry(.08,8,6),bn,x,1.7,0,g);});}
  g.visible=false;c.scene.add(g);return g;}
var props={};function prop(type,n){var k=type+'#'+(n||0);if(!props[k])props[k]=buildProp(type);return props[k];}
// ── the actors: the game's own dog, gnardog and ranger models ──
function addGear(a,gear){var h=a.head;if(!h||!gear)return;
  if(gear==='chef'){mk(new T.CylinderGeometry(.32,.28,.5,14),mat(0xffffff),-.05,.6,0,h);mk(new T.SphereGeometry(.36,12,8),mat(0xffffff),-.05,.9,0,h);}
  if(gear==='helmet'){var hm=new T.Mesh(new T.SphereGeometry(.78,18,12),new T.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.28,roughness:.05,depthWrite:false}));hm.position.set(.12,0,0);h.add(hm);}
  if(gear==='general'){mk(new T.CylinderGeometry(.75,.8,.45,16),mat(0xa02020),-.1,.95,0,h);mk(new T.BoxGeometry(.7,.08,1.3),mat(0x2a2a2a),.5,.75,0,h);mk(new T.SphereGeometry(.14,8,6),mat(0xffd21a,{metalness:.6}),.62,1.0,0,h);}
  if(gear==='antennae')[-1,1].forEach(function(s){var st=mk(new T.CylinderGeometry(.05,.05,1,6),mat(0x3a1a5a),-.1,1.2,s*.35,h);st.rotation.x=s*.3;mk(new T.SphereGeometry(.16,8,6),basic(0x7aff6a),-.1,1.7,s*.5,h);});}
function buildRobot(){var g=new T.Group(),metal=mat(0x9aa6b2,{metalness:.6,roughness:.35}),dark=mat(0x3a3f46);mk(new T.BoxGeometry(1,.8,.8),metal,0,.9,0,g);var head=new T.Group();head.position.set(0,1.55,0);g.add(head);mk(new T.BoxGeometry(.6,.45,.5),metal,0,0,0,head);
  [-.12,.12].forEach(function(z){mk(new T.BoxGeometry(.05,.1,.1),basic(0x33aaff),.31,.04,z,head);});mk(new T.CylinderGeometry(.02,.02,.4,6),dark,0,.42,0,head);mk(new T.SphereGeometry(.06,8,6),basic(0xff3030),0,.64,0,head);
  var wheels=[];[[-.35,-.45],[.35,-.45],[-.35,.45],[.35,.45]].forEach(function(p){var w=mk(new T.CylinderGeometry(.25,.25,.15,14),dark,p[0],.25,p[1],g);w.rotation.x=Math.PI/2;wheels.push(w);});
  [-1,1].forEach(function(s){mk(new T.BoxGeometry(.15,.6,.15),metal,0,.9,s*.5,g);});return {group:g,head:head,wheels:wheels};}
var ghostMat=null;
function buildActor(id,d){var r,kind=d.kind;
  if(kind==='dog'||kind==='ghost'){r=c.buildDogModel({coat:d.coat||0xe7c79d,points:d.points||0x94745c,muzzle:d.muzzle,ears:d.ears,size:d.size||1});
    if(kind==='ghost'){if(!ghostMat)ghostMat=new T.MeshStandardMaterial({color:0xeef4ff,emissive:lin(0x8899ff),emissiveIntensity:.45,transparent:true,opacity:.55,depthWrite:false});r.group.traverse(function(o){if(o.isMesh){o.material=ghostMat;o.castShadow=false;}});}}
  else if(kind==='gnardog')r=c.buildGnardog({color:d.color||0x4a4e6a,dark:d.dark||0x2a2c40,scale:d.scale||.55});
  else if(kind==='human')r=c.buildRanger({rifle:false,suit:d.suit||0x3ea8c8,suitDark:d.suitDark,hat:d.hat||'none',hair:d.hair||'short',hairColor:d.hairColor||0x3a2a1a,skin:d.skin||0xd9a279});
  else r=buildRobot();
  var a={id:id,def:d,kind:kind,name:d.name,group:r.group,head:r.head,jaw:r.jaw,legs:r.legs||(r.limbs&&r.limbs.legs)||[],arms:r.limbs?r.limbs.arms:null,tail:r.tail,wheels:r.wheels,yaw:0,path:[],speed:1,walkPh:0,hidden:true,hideAtEnd:false,fx:null,fxT:0,talk:false,
    eye:kind==='gnardog'?(d.scale||.55)*3.4:kind==='human'?1.7:kind==='robot'?1.4:1.15*(d.size||1),dist:kind==='gnardog'?(d.scale||.55)*8:kind==='human'?3.4:3.1*(d.size||1)};
  a.baseSpeed=kind==='human'?2.4:kind==='gnardog'?3.2:kind==='robot'?2.2:3.4;addGear(a,d.gear);if(kind!=='ghost')r.group.traverse(function(o){if(o.isMesh)o.castShadow=true;});c.scene.add(r.group);r.group.visible=false;return a;}
// ── voices: every character in a show gets a different voice ──
var voices=true,voiceList=[],PREF={dog:['Junior','Samantha','Karen','Tessa','Moira','Google UK English Female','Google US English'],gnardog:['Fred','Ralph','Bad News','Grandpa','Rocko','Daniel','Google UK English Male'],human:['Daniel','Alex','Samantha','Karen','Rishi','Moira','Google US English','Google UK English Female'],ghost:['Whisper','Bahh','Moira','Kathy'],robot:['Zarvox','Trinoids','Cellos','Fred'],narrator:['Daniel','Alex','Google UK English Male','Samantha']};
function loadVoices(){try{voiceList=(window.speechSynthesis&&speechSynthesis.getVoices()||[]).filter(function(v){return /^en/i.test(v.lang);});}catch(e){voiceList=[];}}
if(window.speechSynthesis){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices);}catch(e){}}
var PITCH={dog:1.45,gnardog:.45,human:1,ghost:.7,robot:.3,narrator:.9},RATE={dog:1.08,gnardog:.92,human:1,ghost:.78,robot:1.15,narrator:.95};
function assignVoices(show){var used={};loadVoices();show.__narrator={kind:'narrator',name:'Narrator'};var all=[['narrator',show.__narrator]].concat(Object.keys(show.cast).map(function(id){return [id,show.cast[id]];}));
  all.forEach(function(e){var d=e[1],kind=d.kind,pick=null;(PREF[kind]||[]).some(function(nm){var v=voiceList.find(function(x){return x.name.indexOf(nm)===0&&!used[x.name];});if(v){pick=v;return true;}return false;});
    if(!pick)pick=voiceList.find(function(x){return !used[x.name];})||voiceList[0]||null;if(pick)used[pick.name]=true;d.__voice=pick;d.__pitch=d.pitch||PITCH[kind]||1;d.__rate=d.rate||RATE[kind]||1;});}
var speakToken=0;
function say(text,d,done){var tok=++speakToken,finished=false;function fin(){if(finished||tok!==speakToken)return;finished=true;done();}var est=Math.max(1700,text.length*68);
  if(!voices||!window.speechSynthesis){setTimeout(fin,est);return;}
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);if(d&&d.__voice)u.voice=d.__voice;u.pitch=d?d.__pitch:1;u.rate=d?d.__rate:1;u.volume=1;u.onend=fin;u.onerror=fin;setTimeout(fin,Math.max(3000,text.length*110));speechSynthesis.speak(u);}catch(e){setTimeout(fin,est);}}
function hush(){speakToken++;try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}}
// ── the shows ──
var PEBBLE={kind:'dog',name:'Pebble',coat:0xe7c79d,points:0x94745c},BISCUIT={kind:'dog',name:'Biscuit',coat:0xf6f4ee,points:0xd8c8b0,ears:'up',size:.82,pitch:1.7};
var GRIM={kind:'gnardog',name:'General Grim',color:0x4a4e6a,dark:0x2a2c40,scale:.66,gear:'general',pitch:.35},SAM={kind:'human',name:'Ranger Sam',suit:0x4a8a4a,hat:'cap',pitch:.95};
var SHOWS=[
 {id:'wars',title:'Gnardog Wars',emoji:'⚔️',blurb:'Episode 1: The Great Bone Battle',
  cast:{pebble:PEBBLE,rosa:{kind:'human',name:'Ranger Rosa',suit:0x3a6fc4,hair:'ponytail',hairColor:0x6a3a1a,pitch:1.15},biscuit:BISCUIT,grim:GRIM,howler:{kind:'gnardog',name:'Howler',color:0x8a4a3a,dark:0x5a2a20,scale:.56,pitch:.6},snarl:{kind:'gnardog',name:'Snarl',color:0x5a6a3a,dark:0x3a4424,scale:.5,pitch:.8}},
  scenes:[
   {set:'house',arg:40,title:"Pebble's House",marks:{pebble:[-1.5,.6,0],rosa:[2.6,-.6,Math.PI]},props:[{type:'bowl',at:[-4.4,-2.2]}],beats:[
    {who:'narrator',says:'Pebble Heights. A quiet morning. Too quiet.'},
    {who:'pebble',says:'Breakfast time! Breakfast time! The best time of the… wait. My bowl is empty!',walk:{pebble:[-3.7,-1.8]}},
    {who:'rosa',says:'Empty? I filled it last night. With all your favourite bones.',act:'gasp',walk:{rosa:[0,-.8]}},
    {who:'pebble',says:'Somebody stole my bones! Who would do such a terrible thing?',act:'shiver'},
    {who:'rosa',says:'Uh oh. A message from the Colossus. The Gnardogs have stolen every bone on the island!'},
    {who:'pebble',says:'EVERY bone? Even my squeaky one?',act:'jump'},
    {who:'rosa',says:'Even the squeaky one. Come on, Pebble. We have bones to rescue!',walk:{rosa:[[0,1.5],[0,4]],pebble:[[-.6,1.2],[0,4]]},cam:'wide'}]},
   {set:'street',arg:40,title:'Out in Pebble Heights',marks:{pebble:[0,-1.4,0],rosa:[-1.2,-1.6,0],biscuit:[12,1,Math.PI],howler:[-18,1.2,0]},beats:[
    {who:'biscuit',says:'Pebble! Pebble! Did you hear? The Gnardogs took ALL the bones!',walk:{biscuit:{to:[[3,.6]],run:true}},cam:'wide'},
    {who:'pebble',says:'We heard, Biscuit. We are going to get them back.'},
    {who:'biscuit',says:'Can I come? I am small, but I bite really hard. Well. Medium hard.',act:'wag'},
    {who:'howler',says:'Heh heh heh. Nobody will notice me sneaking. I am the sneakiest Gnardog there is.',walk:{howler:{to:[[-6,1.2]],sneak:true}}},
    {who:'biscuit',says:'Um. Pebble? There is a very big, very spiky dog behind you.',act:'gasp'},
    {who:'pebble',says:'Howler! Where are the bones?',act:'jump',face:{pebble:'howler',rosa:'howler'}},
    {who:'howler',says:'I will never tell! The bones are in the big pile outside the Colossus! Oops.'},
    {who:'rosa',says:'Thanks, Howler. That was very helpful.'},
    {who:'howler',says:'Nooo! General Grim is going to be so mad at me!',walk:{howler:{to:[[-30,0]],run:true,hide:true}}},
    {who:'rosa',says:'To the airfield! Quick!',walk:{rosa:{to:[[22,0]],run:true},pebble:{to:[[22,-.8]],run:true},biscuit:{to:[[22,.8]],run:true}},cam:'wide'}]},
   {set:'airfield',title:'Off to the Colossus',marks:{rosa:[-1,-6,Math.PI/2],pebble:[1,-6.4,Math.PI/2],biscuit:[2.4,-6,Math.PI/2]},props:[{type:'plane',at:[0,0]}],beats:[
    {who:'narrator',says:'At the Pebble Cove airfield…'},
    {who:'biscuit',says:'I have never been on a plane before. Do planes have snacks?'},
    {who:'pebble',says:'This one does. I hid some under the seat.',act:'wag'},
    {who:'rosa',says:'Everybody in! Seatbelts on!',board:['rosa','pebble','biscuit']},
    {who:'rosa',says:'Hold on to your tails! Here we gooo!',anim:{plane:'takeoff'}},
    {who:'biscuit',says:'Wheee! I can see my house from up here!',cam:'follow'}]},
   {set:'battle',title:'The Great Bone Battle',marks:{grim:[7,-2,Math.PI],howler:[10,1.5,Math.PI],snarl:[9.5,-5.5,Math.PI],pebble:[-7,0,0],rosa:[-9,-1.6,0],biscuit:[-7.5,2,0]},props:[{type:'bonepile',at:[14,-1]},{type:'catapult',at:[12,5],a:Math.PI},{type:'plane',at:[-28,-12],a:.4,n:1}],beats:[
    {who:'narrator',says:'Outside the walls of the Colossus, the Gnardogs guard their treasure.'},
    {who:'grim',says:'Ha! Every bone on the island is mine! MINE! Mwa ha ha ha!',act:'stomp'},
    {who:'snarl',says:'Um, General? Some of them are a bit chewed.'},
    {who:'grim',says:'Chewed bones are still bones, Snarl!'},
    {who:'pebble',says:'Not for long, Grim! Give back the bones!',walk:{pebble:[-2.5,0],rosa:[-4.5,-1.6],biscuit:[-3.5,1.8]},cam:'wide'},
    {who:'grim',says:'Pebble! And her silly friends. Gnardogs… ATTACK!'},
    {who:'howler',says:'Grrrr! Charge!',walk:{howler:{to:[[1,1.2]],run:true}},cam:'wide'},
    {who:'rosa',says:'Laser bones, ready! Pew pew pew!',act:'laser',target:'howler'},
    {who:'howler',says:'Owww! That tickles! I am very ticklish!',act:'bonk',walk:{howler:[8,2]}},
    {who:'grim',says:'Fine. Then we use the ULTIMATE weapon. The stinky sock catapult!'},
    {who:'biscuit',says:'Oh no. Not the socks. Anything but the socks!',act:'shiver'},
    {who:'grim',says:'FIRE!',act:'boom',target:'pebble',cam:'wide'},
    {who:'pebble',says:'Missed me! I was too fast. But phew, those socks really are stinky.',act:'jump'},
    {who:'biscuit',says:'My turn! Medium-hard bite attack!',walk:{biscuit:{to:[[8,-4.2]],run:true}},target:'snarl',cam:'wide'},
    {who:'snarl',says:'Yowch! That was at least medium-hard!',act:'bonk'},
    {who:'pebble',says:'Super zoomie attack!',walk:{pebble:{to:[[5.2,-1.6]],run:true}},target:'grim',acts:{grim:'bonk'},cam:'wide'},
    {who:'grim',says:'Waaah! Retreat! Retreat to the Citadels! This is not over, Pebble!',walk:{grim:{to:[[45,-6]],run:true,hide:true}}},
    {who:'howler',says:'Wait for us, General!',walk:{howler:{to:[[45,3]],run:true,hide:true},snarl:{to:[[45,-2]],run:true,hide:true}},cam:'wide'},
    {who:'rosa',says:'The bones are safe. Great teamwork, everybody.',walk:{rosa:[11,-1.5]}},
    {who:'pebble',says:'And look! My squeaky one! Squeak squeak squeak!',walk:{pebble:[12.4,0]},act:'wag'},
    {who:'narrator',says:'Next time on Gnardog Wars: the Gnardogs build a giant robot. Out of cardboard.',cam:'wide'}]}]},
 {id:'kennel',title:'The Haunted Kennel',emoji:'👻',blurb:'A spooky night on Moonmist Island',
  cast:{pebble:PEBBLE,biscuit:BISCUIT,sam:SAM,ghost:{kind:'ghost',name:'The Ghost Dog',size:1.1}},
  scenes:[
   {set:'street',arg:60,title:'A Spooky Story',marks:{sam:[2,0,Math.PI],pebble:[-1,-.8,0],biscuit:[-1.4,.9,0]},beats:[
    {who:'narrator',says:'One evening, in Pebble Heights…'},
    {who:'sam',says:'Have you two ever heard the story of the Haunted Kennel, on Moonmist Island?'},
    {who:'biscuit',says:'N-no. Is it a scary story? I like scary stories. In the daytime.',act:'shiver'},
    {who:'sam',says:'They say a ghost dog lives there. Every night it howls at the moon. Wooooooo!',act:'jump'},
    {who:'pebble',says:'Ghosts are not real, Sam. Probably. Maybe.'},
    {who:'sam',says:'Then why not go and see for yourselves? If you are brave enough.'},
    {who:'pebble',says:'We are very brave! Come on, Biscuit.',act:'jump'},
    {who:'biscuit',says:'My legs say no. But my tail says yes.',walk:{pebble:{to:[[-24,-.5]],hide:true},biscuit:{to:[[-24,.5]],hide:true}},cam:'wide'}]},
   {set:'kennel',title:'Moonmist Island, Midnight',hidden:['ghost'],marks:{pebble:[-8,1,0],biscuit:[-9,-.6,0],ghost:[4,-2.5,Math.PI]},beats:[
    {who:'narrator',says:'Moonmist Island. Midnight. An owl hoots. Hoo hoo.'},
    {who:'biscuit',says:'Pebble… did you hear that? It sounded like a… a howl.',walk:{biscuit:[-4,.6],pebble:[-3,-1]},act:'shiver'},
    {who:'pebble',says:'It was probably just the wind. Probably.'},
    {who:'ghost',says:'Wooooooo! Who dares to visit MY kennel?',appear:['ghost'],cam:'wide'},
    {who:'biscuit',says:'AAAAH! A GHOST DOG!',act:'jump',walk:{biscuit:{to:[[-6,-1.6]],run:true}}},
    {who:'pebble',says:'Stay behind me, Biscuit. I am very brave. My legs are shaking, but I am very brave.',act:'shiver'},
    {who:'ghost',says:'Wooooo… I have haunted this kennel for one hundred years…',walk:{ghost:[1,-.8]}},
    {who:'pebble',says:'One hundred years? Why? What happened?'},
    {who:'ghost',says:'Nobody ever… threw the ball for me. Not even once.',act:'sad'},
    {who:'biscuit',says:'Aww. That is the saddest thing I have ever heard.'}]},
   {set:'kennel',title:'Fetch!',marks:{pebble:[-3,-1,0],biscuit:[-5,-1.4,0],ghost:[1,-.8,Math.PI]},beats:[
    {who:'pebble',says:'I have a ball! Here, ghost dog. Fetch!',act:'throw',target:'ghost'},
    {who:'ghost',says:'A ball! For ME? Wheeeee!',act:'spin',walk:{ghost:{to:[[8,2]],run:true}}},
    {who:'ghost',says:'Again! Again! Throw it again!',walk:{ghost:[2,1]}},
    {who:'biscuit',says:'My turn! Fetch, ghosty!',act:'throw',target:'ghost'},
    {who:'ghost',says:'Best. Night. In a hundred years!',act:'wag'},
    {who:'pebble',says:'Do you want to come home with us? There are lots of balls in Pebble Heights.'},
    {who:'ghost',says:'Really? I would love that. I promise to only say wooooo on weekends.',act:'jump'},
    {who:'narrator',says:'And from that night on, the Haunted Kennel was the happiest kennel on Moonmist Island. Mostly.',cam:'wide'}]}]},
 {id:'bigday',title:"Pebble's Big Day",emoji:'🛁',blurb:'Bath day. Uh oh.',
  cast:{pebble:PEBBLE,sam:SAM},
  scenes:[
   {set:'house',arg:80,title:'Bath Day',marks:{pebble:[-1,.4,0],sam:[2.8,-.6,Math.PI]},props:[{type:'tub',at:[-3.8,-1.7]}],beats:[
    {who:'sam',says:'Pebble! Guess what day it is!',walk:{sam:[1.4,-.4]}},
    {who:'pebble',says:'Is it treat day? Walk day? Treat-and-walk day?',act:'wag'},
    {who:'sam',says:'It is BATH day!',act:'jump'},
    {who:'pebble',says:'Bath day? Never heard of it. Goodbye!',act:'gasp'},
    {who:'sam',says:'Come back here, you muddy pup!',walk:{pebble:{to:[[-.3,1.6],[0,4.5]],run:true,hide:true}},cam:'wide'}]},
   {set:'street',arg:80,title:'The Great Escape',marks:{pebble:[0,-1.2,0],sam:[0,-2.6,0]},beats:[
    {who:'pebble',says:'You will never catch me! I am the fastest dog in Pebble Heights!',walk:{pebble:{to:[[14,0]],run:true}},cam:'wide'},
    {who:'sam',says:'Pebble! Wait!',walk:{sam:[[0,-1],[6,0]]}},
    {who:'pebble',says:'Nope! Not waiting! Bye bye!',act:'jump'},
    {who:'sam',says:'Oh well. I guess I will have to eat this treat all by myself…'},
    {who:'pebble',says:'…A treat? Did somebody say TREAT?',act:'gasp'},
    {who:'pebble',says:'Hmm. That changes everything.',walk:{pebble:[8.2,0]}},
    {who:'sam',says:'The treat is next to the bath. Just saying.'},
    {who:'pebble',says:'Okay. One bath. But I am shaking all the water on you afterwards.',act:'wag'}]},
   {set:'house',arg:80,title:'Splash!',marks:{pebble:[-3.8,-1.7,0],sam:[-.3,.7,Math.PI]},props:[{type:'tub',at:[-3.8,-1.7]}],beats:[
    {who:'narrator',says:'Ten bubbly minutes later…',cam:'wide'},
    {who:'pebble',says:'Okay. This is actually kind of nice. Bubbles!',act:'wag'},
    {who:'sam',says:'See? Baths are not so bad. All done!'},
    {who:'pebble',says:'All done? Then you know what time it is…',walk:{pebble:[-2.1,-.8]}},
    {who:'sam',says:'Wait. Pebble, no. NOOO!',act:'gasp'},
    {who:'pebble',says:'Shake shake shake!',act:'splash',target:'sam'},
    {who:'sam',says:'I am soaked! Now I need a bath!',act:'shiver'},
    {who:'narrator',says:'Pebble was clean. Ranger Sam was not. The end.',cam:'wide'}]}]},
 {id:'news',title:'Dog Dash News',emoji:'📰',blurb:'Tonight: castles, rivers and a very big bone theft',
  cast:{anchor:{kind:'dog',name:'Barkley Newsdog',coat:0x8a6a4a,points:0x4a3424,size:1.05,pitch:1.1},jo:{kind:'human',name:'Reporter Jo',suit:0xc8322a,hair:'long',hairColor:0x2a1a10,pitch:1.2},guard:{kind:'human',name:'Sir Barksalot',suit:0x7a7a84,hat:'helmet',pitch:.8},stormy:{kind:'dog',name:'Stormy the Weather Pup',coat:0x9ab4d8,points:0x5a7aa8,ears:'up',size:.9,pitch:1.8}},
  scenes:[
   {set:'studio',title:'Dog Dash News',marks:{anchor:[-1.6,0,0]},beats:[
    {who:'narrator',says:'This is Dog Dash News. Fetching the truth since forever.',cam:'wide'},
    {who:'anchor',says:'Good evening, I am Barkley Newsdog. Tonight: castles, rivers, and a VERY big bone theft.'},
    {who:'anchor',says:'The Colossus, the biggest castle ever built, has opened on its very own island. Let us go live to Reporter Jo, inside the Great Hall.'}]},
   {set:'hall',title:'Live from the Colossus',marks:{jo:[1,1,0],guard:[-10,-3,0]},beats:[
    {who:'jo',says:'Thanks, Barkley! I am standing inside the Great Hall of the Colossus. It is HUGE.',cam:'wide'},
    {who:'jo',says:'There are seven floors, a glass lift, and cannons on the roof!',walk:{jo:[-4,-2]}},
    {who:'guard',says:'Halt! No reporters past this point. Unless… do you have any snacks?',walk:{guard:[-6.5,-2.6]}},
    {who:'jo',says:'Only a dog biscuit.'},
    {who:'guard',says:'Then you may pass! I love dog biscuits. Do not tell anyone.',act:'jump'},
    {who:'jo',says:'There you have it. Even the castle guards love snacks. Back to you, Barkley!'}]},
   {set:'studio',title:'And Now, the Weather',hidden:['stormy'],marks:{anchor:[-1.6,0,0],stormy:[-2,6.5,-Math.PI/2]},beats:[
    {who:'anchor',says:'Thank you, Jo. And now, the weather, with Stormy the Weather Pup.'},
    {who:'stormy',says:'Thanks, Barkley! Tomorrow will be sunny, with a chance of flying sausages.',appear:['stormy'],walk:{stormy:[.5,3.2]},cam:'wide'},
    {who:'anchor',says:'Flying sausages?',act:'gasp'},
    {who:'stormy',says:'Only in the afternoon. Bring a big bowl!',act:'jump'},
    {who:'anchor',says:'In other news, Pebble Heights now has two rivers. The fish say they are very pleased.'},
    {who:'anchor',says:'And the Gnardogs say they will attack again next week. They say this every week.'},
    {who:'anchor',says:'That is the news. Remember: a dog a day keeps the boredom away. Good night!',act:'wag',cam:'wide'}]}]},
 {id:'space',title:'Space Pups',emoji:'🚀',blurb:'Mission to the Red Planet',
  cast:{pebble:{kind:'dog',name:'Captain Pebble',coat:0xe7c79d,points:0x94745c,gear:'helmet'},robo:{kind:'robot',name:'Robo-Rover'},mo:{kind:'human',name:'Mission Control Mo',suit:0xe8e8e8,suitDark:0x3a4a6a,hair:'short',pitch:1},zorg:{kind:'gnardog',name:'Zorg',color:0x6a3a8a,dark:0x3a1a5a,scale:.55,gear:'antennae',pitch:.6}},
  scenes:[
   {set:'pad',title:'Launch Day',marks:{pebble:[-9,4,0],robo:[-10,6,0],mo:[-15,-3,.6]},props:[{type:'pad',at:[0,0]},{type:'rocket',at:[0,0],y:.5}],beats:[
    {who:'narrator',says:'Space Pups. Episode one: Mission to the Red Planet.',cam:'wide'},
    {who:'mo',says:'Captain Pebble, Robo-Rover, the rocket is ready. Are you ready?'},
    {who:'pebble',says:'Ready! I packed snacks, more snacks, and a backup snack.',act:'wag'},
    {who:'robo',says:'Beep. Systems ready. Snack level: maximum.',act:'scan'},
    {who:'mo',says:'Then climb aboard. Good luck, Space Pups!',board:['pebble','robo'],cam:'wide'},
    {who:'mo',says:'Countdown! Five. Four. Three. Two. One…'},
    {who:'pebble',says:'Blast off! Wheeeeee!',anim:{rocket:'launch'},cam:'follow'}]},
   {set:'space',title:'The Red Planet',hidden:['pebble','robo','zorg'],marks:{pebble:[4,3,0],robo:[4.5,5.5,0],zorg:[18,-3,Math.PI]},props:[{type:'rocket',at:[0,0]}],beats:[
    {who:'narrator',says:'Three days and forty-seven snacks later…',anim:{rocket:'land'},cam:'follow'},
    {who:'pebble',says:'Captain\'s log. We have landed on the Red Planet. It is red. Very, very red.',unboard:['pebble','robo'],cam:'wide'},
    {who:'robo',says:'Beep. Scanning. Planet contains: rocks. More rocks. One suspicious purple space Gnardog.',walk:{robo:[8,4.5]},act:'scan'},
    {who:'pebble',says:'A what?',act:'gasp'},
    {who:'zorg',says:'Greetings, Earth dogs. I am Zorg. Take me to your… tennis ball.',appear:['zorg'],walk:{zorg:[12.5,0]},cam:'wide'},
    {who:'pebble',says:'Our tennis ball? Never! Robo-Rover, shields up!'},
    {who:'zorg',says:'Then I shall take it! Zorg laser!',act:'laser',target:'robo'},
    {who:'robo',says:'Beep boop. Shields holding. Deploying secret weapon.',act:'spin'},
    {who:'robo',says:'Snacks!',act:'throw',target:'zorg'},
    {who:'zorg',says:'Snacks?! Space Gnardogs LOVE snacks! Okay, okay. We can be friends.',act:'wag'},
    {who:'pebble',says:'Friends it is. Do you want to see our planet? It is blue. Very, very blue.',walk:{pebble:[9.5,1.5]}},
    {who:'zorg',says:'Yes! Race you to the rocket!',act:'jump'},
    {who:'narrator',says:'And so the first space friendship began… over a bag of biscuits.',board:['zorg','pebble','robo'],cam:'wide'},
    {who:'pebble',says:'Next stop: home!',anim:{rocket:'launch'},cam:'follow'}]}]},
 {id:'chef',title:"Chef Woof's Kitchen",emoji:'🍳',blurb:'The biggest bone cake in the world',
  cast:{chef:{kind:'dog',name:'Chef Woof',coat:0xf6f4ee,points:0xc8b8a0,size:1.05,gear:'chef',pitch:1.2},pip:{kind:'dog',name:'Pip',coat:0xc88a4a,points:0x8a5a2a,ears:'up',size:.78,pitch:1.9},grim:GRIM},
  scenes:[
   {set:'house',arg:120,title:"Chef Woof's Kitchen",hidden:['grim'],marks:{chef:[-2.4,-.9,Math.PI/2],pip:[-.8,1.1,Math.PI]},props:[{type:'stove',at:[-4.6,-2.2]},{type:'counter',at:[-1.6,-2.3]}],beats:[
    {who:'chef',says:'Bonjour, hungry pups! Welcome to Chef Woof\'s Kitchen!',act:'wag',cam:'wide'},
    {who:'chef',says:'Today we bake the biggest bone cake in the world.',walk:{chef:[-3.9,-1.2]}},
    {who:'pip',says:'Yes, Chef! What goes in first?',walk:{pip:[-1.2,-.4]}},
    {who:'chef',says:'One cup of flour. Two cups of gravy. And forty-seven sausages.'},
    {who:'pip',says:'Forty-seven?',act:'gasp'},
    {who:'chef',says:'Forty-eight, if you are very hungry.'},
    {who:'narrator',says:'And then… there was a knock at the door.',show:['cake'],cam:'wide'},
    {who:'grim',says:'Ahem. General Grim here. I am just… visiting. Definitely not here for the cake.',appear:{grim:[0,2.3]},walk:{grim:[.6,.4]}},
    {who:'chef',says:'Grim! Put down that sausage!',act:'jump'},
    {who:'grim',says:'Never! This cake belongs to the Gnardogs!',walk:{grim:{to:[[0,2.4],[0,6]],run:true,hide:true}},cam:'wide'}]},
   {set:'street',arg:120,title:'The Cake Chase',marks:{grim:[0,-1.2,0],chef:[-1.5,-2.2,0],pip:[-2.6,-1.8,0]},beats:[
    {who:'grim',says:'Ha ha! You will never catch me, you silly chef!',walk:{grim:{to:[[11,0]],run:true}},cam:'wide'},
    {who:'chef',says:'Oh no you do not! Flying pancake attack!',walk:{chef:[3,0]},act:'throw',target:'grim'},
    {who:'grim',says:'Splat! Hey… actually, that is a delicious pancake.',act:'bonk'},
    {who:'pip',says:'And a flying meatball!',walk:{pip:[4,1]},act:'throw',target:'grim'},
    {who:'grim',says:'Mmm! Okay, okay, you win! Can I have some cake if I say sorry?',act:'spin'},
    {who:'chef',says:'Only if you help with the washing up.'},
    {who:'grim',says:'Deal. I am very good at licking plates.',act:'wag'}]},
   {set:'house',arg:120,title:'Cake Time',marks:{chef:[-2.4,-1.1,Math.PI/2],pip:[-1.2,.9,-Math.PI/2],grim:[1.8,.3,Math.PI]},props:[{type:'stove',at:[-4.6,-2.2]},{type:'counter',at:[-1.6,-2.3]},{type:'cake',at:[-1.6,-2.3]}],beats:[
    {who:'chef',says:'And there you have it, pups. The biggest bone cake in the world!',act:'wag',cam:'wide'},
    {who:'grim',says:'This is the best day ever. Even better than stealing bones.'},
    {who:'pip',says:'You see, General? Sharing is better than stealing.'},
    {who:'grim',says:'Do not tell the other Gnardogs I said this… but you are right.',act:'wag'},
    {who:'narrator',says:'Next week on Chef Woof\'s Kitchen: soup. A lot of soup.',cam:'wide'}]}]}];
// ── playing a show ──
var show=null,actors={},si=-1,bi=-1,S=null,skyGroup=null,sceneProps=[],beatT=0,spoken=true,waitT=0,shot=null,camPos=new T.Vector3(),camLook=new T.Vector3(),snap=true,fxList=[],anims=[],hiddenReal=null,savedPlayerVis=true,ending=0,titleT=0,closeCount=0,playing=false,tmpV=new T.Vector3();
function walkSpec(v){if(Array.isArray(v))return typeof v[0]==='number'?{to:[v]}:{to:v};return v;}
function placeActor(a,dx,dz,ang){var p=W(S,dx,0,dz);a.group.position.set(p.x,S.sky?S.y:groundAt(p.x,p.z,S.y+1.5),p.z);a.yaw=S.h+(ang||0);a.group.rotation.set(0,a.yaw,0);a.path=[];a.hideAtEnd=false;}
function showActor(a,on){a.hidden=!on;a.group.visible=!!on;}
function startScene(n){clearScene();si=n;var sc=show.scenes[n];S=SETS[sc.set](sc.arg);
  if(S.sky){if(!skySets[S.sky])skySets[S.sky]=buildSky(S.sky,S);skyGroup=skySets[S.sky];skyGroup.visible=true;}
  if(S.plane&&c.V.plane&&c.P.vehicle!==c.V.plane){hiddenReal=c.V.plane.obj.group;hiddenReal.visible=false;}
  (sc.props||[]).forEach(function(pd){var pr=prop(pd.type,pd.n);var p=W(S,pd.at[0],0,pd.at[1]);pr.position.set(p.x,(S.sky||S.indoor?S.y:groundAt(p.x,p.z,S.y+1.5))+(pd.y||0),p.z);pr.rotation.set(0,S.h+(pd.a||0),0);pr.visible=true;if(pr.userData.flame)pr.userData.flame.visible=false;pr.userData.home=pr.position.clone();pr.userData.pd=pd;sceneProps.push(pr);});
  Object.keys(actors).forEach(function(id){var a=actors[id],m=sc.marks[id];showActor(a,false);a.fx=null;a.talk=false;if(m){placeActor(a,m[0],m[1],m[2]);if(!(sc.hidden&&sc.hidden.indexOf(id)>=0))showActor(a,true);}});
  titleT=2.2;setTitle('Scene '+(n+1)+' — '+sc.title);snap=true;closeCount=0;bi=-1;nextBeat();}
function clearScene(){sceneProps.forEach(function(p){p.visible=false;p.rotation.z=0;});sceneProps=[];if(skyGroup){skyGroup.visible=false;skyGroup=null;}if(hiddenReal){hiddenReal.visible=true;hiddenReal=null;}anims=[];fxList.forEach(function(f){c.scene.remove(f.mesh);});fxList=[];}
function propOf(type){for(var i=0;i<sceneProps.length;i++)if(sceneProps[i].userData.pd.type===type)return sceneProps[i];return null;}
function doorOf(pr){var d=pr.userData.door||[2,0],th=pr.rotation.y;return new T.Vector3(pr.position.x+d[0]*Math.cos(th)+d[1]*Math.sin(th),pr.position.y,pr.position.z-d[0]*Math.sin(th)+d[1]*Math.cos(th));}
function nextBeat(){if(!show)return;var sc=show.scenes[si];bi++;if(bi>=sc.beats.length){if(si+1<show.scenes.length)startScene(si+1);else{ending=3;setSubs(null);setTitle('THE END');hush();}return;}
  var b=sc.beats[bi],sp=actors[b.who];beatT=0;waitT=0;spoken=false;
  if(b.appear){var ids=Array.isArray(b.appear)?b.appear:Object.keys(b.appear);ids.forEach(function(id){var a=actors[id];if(!a)return;if(!Array.isArray(b.appear)){var q=b.appear[id];placeActor(a,q[0],q[1],sc.marks[id]?sc.marks[id][2]:0);}showActor(a,true);});}
  if(b.unboard){var prU=propOf('rocket')||propOf('plane');b.unboard.forEach(function(id,k){var a=actors[id];if(!a)return;var dp=prU?doorOf(prU):W(S,0,0,0);a.group.position.set(dp.x+k*.6,S.sky?S.y:groundAt(dp.x,dp.z,S.y+1.5),dp.z);showActor(a,true);var m2=sc.marks[id];a.path=m2?[W(S,m2[0],0,m2[1])]:[];a.speed=a.baseSpeed;a.hideAtEnd=false;});}
  if(b.walk)Object.keys(b.walk).forEach(function(id){var a=actors[id];if(!a)return;var w=walkSpec(b.walk[id]);a.path=w.to.map(function(p){return W(S,p[0],0,p[1]);});a.speed=a.baseSpeed*(w.run?1.9:w.sneak?.5:1);a.hideAtEnd=!!w.hide;if(a.hidden)showActor(a,true);});
  if(b.board){var prB=propOf('rocket')||propOf('plane');if(prB)b.board.forEach(function(id){var a=actors[id];if(!a)return;a.path=[doorOf(prB)];a.speed=a.baseSpeed*1.3;a.hideAtEnd=true;});}
  if(b.show)b.show.forEach(function(t){var pr=prop(t),cs=propOf('counter');if(cs){pr.position.copy(cs.position);pr.rotation.copy(cs.rotation);}pr.visible=true;if(sceneProps.indexOf(pr)<0){pr.userData.pd={type:t,at:[0,0]};pr.userData.home=pr.position.clone();sceneProps.push(pr);}});
  if(b.anim)Object.keys(b.anim).forEach(function(t){var pr=propOf(t);if(pr)anims.push({pr:pr,kind:b.anim[t],t:0,dur:b.anim[t]==='takeoff'?8:b.anim[t]==='land'?5:b.anim[t]==='drive'?4:7});});
  if(b.face)Object.keys(b.face).forEach(function(id){var a=actors[id],o=actors[b.face[id]];if(a&&o)a.yaw=yawTo(a.group.position,o.group.position);});
  var tg=b.target&&actors[b.target];if(sp&&tg&&!(b.walk&&b.walk[b.who]))sp.yaw=yawTo(sp.group.position,tg.group.position);
  if(sp&&b.act)startAct(sp,b.act,tg);if(b.acts)Object.keys(b.acts).forEach(function(id){if(actors[id])startAct(actors[id],b.acts[id],sp);});
  // the camera: follow a flying prop, wide for moves and the narrator, otherwise a close-up of whoever is talking
  var cam=b.cam||(b.anim?'follow':(b.walk||b.board||b.unboard||!sp)?'wide':'close');if(cam==='close'){closeCount++;if(closeCount>4){cam='wide';closeCount=0;}}else closeCount=0;
  shot={kind:cam,who:b.who,anim:b.anim?Object.keys(b.anim)[0]:null};snap=true;
  Object.keys(actors).forEach(function(id){actors[id].talk=false;});if(sp)sp.talk=true;
  setSubs(b.says?{name:sp?sp.name:'Narrator',text:b.says}:null);
  if(b.says)say(b.says,sp?sp.def:show.__narrator,function(){spoken=true;});else spoken=true;}
function startAct(a,act,tg){a.fx=act;a.fxT=0;var from=a.group.position.clone().add(new T.Vector3(0,a.eye*.85,0));
  if(act==='shoot'&&tg){a.fx='recoil';var to2=tg.group.position.clone().add(new T.Vector3(0,tg.eye*.6,0));for(var k=0;k<3;k++){var bm=new T.Mesh(new T.SphereGeometry(.16,8,6),basic(a.kind==='gnardog'?0xff3a2a:0x5affff,{transparent:true}));bm.visible=false;c.scene.add(bm);fxList.push({mesh:bm,kind:'laser',from:from.clone(),to:to2.clone().add(new T.Vector3((k-1)*.3,k*.15,0)),t:-k*.2,tg:tg});}}
  if(act==='explode'&&tg){var me=new T.Mesh(new T.SphereGeometry(1,14,10),basic(0xffb347,{transparent:true,opacity:.85}));me.position.copy(tg.group.position).add(new T.Vector3(2.5,1,1.5));me.visible=false;c.scene.add(me);fxList.push({mesh:me,kind:'boom',t:0,tg:tg});}
  if((act==='laser'||act==='throw'||act==='splash')&&tg){var to=tg.group.position.clone().add(new T.Vector3(0,tg.eye*.7,0));var col=act==='laser'?0xff4af0:act==='throw'?0xc8e830:0x7fc8ff;var m=new T.Mesh(new T.SphereGeometry(act==='laser'?.22:.28,10,8),basic(col,{transparent:true}));c.scene.add(m);fxList.push({mesh:m,kind:act,from:from,to:to,t:0,tg:tg});}
  if(act==='boom'&&tg){var mb=new T.Mesh(new T.SphereGeometry(1,14,10),basic(0xffb347,{transparent:true,opacity:.85}));mb.position.copy(tg.group.position).add(new T.Vector3(1.5,1,0));mb.visible=false;c.scene.add(mb);fxList.push({mesh:mb,kind:'boom',t:-.5,tg:tg});}}
function updateFx(dt){fxList=fxList.filter(function(f){f.t+=dt;if(f.kind==='boom'){if(f.t<0)return true;if(!f.mesh.visible){f.mesh.visible=true;if(c.sfxBoom)c.sfxBoom();}f.mesh.scale.setScalar(.5+f.t*6);f.mesh.material.opacity=Math.max(0,.85-f.t*.9);if(f.t>1){c.scene.remove(f.mesh);return false;}return true;}
  if(f.t<0){f.mesh.visible=false;return true;}f.mesh.visible=true;var u=Math.min(1,f.t*(f.kind==='laser'?2.2:1.4));f.mesh.position.lerpVectors(f.from,f.to,u);if(f.kind==='throw')f.mesh.position.y+=Math.sin(u*Math.PI)*2.5;if(f.kind==='splash'){f.mesh.scale.setScalar(1+u*4);f.mesh.material.opacity=1-u;}
  if(u>=1){if(f.kind==='laser'&&c.sfxShot)c.sfxShot();if(f.kind!=='splash'&&f.tg&&!f.tg.fx){f.tg.fx='hit';f.tg.fxT=0;}c.scene.remove(f.mesh);return false;}return true;});}
function updateAnims(dt){anims=anims.filter(function(an){an.t+=dt;var pr=an.pr,h=pr.userData.home,th=pr.rotation.y,fx=Math.cos(th),fz=-Math.sin(th),t=an.t,fl=pr.userData.flame;
  if(an.kind==='launch'){if(fl){fl.visible=true;fl.scale.set(1,1+Math.random()*.4,1);}var up=t<1.2?0:.5*9*(t-1.2)*(t-1.2);pr.position.set(h.x+(t<1.2?(Math.random()-.5)*.15:0),h.y+up,h.z);if(t>an.dur){pr.visible=false;if(fl)fl.visible=false;return false;}return true;}
  if(an.kind==='land'){var u=Math.min(1,t/an.dur),e=1-(1-u)*(1-u);pr.visible=true;if(fl){fl.visible=u<1;fl.scale.set(1,1+Math.random()*.3,1);}pr.position.set(h.x,h.y+90*(1-e),h.z);return u<1;}
  if(an.kind==='takeoff'){var d=.5*4.5*t*t,climb=t>3.6?(t-3.6)*(t-3.6)*1.6:0;pr.position.set(h.x+fx*d,h.y+climb,h.z+fz*d);pr.rotation.z=Math.min(.28,Math.max(0,(t-3.6)*.18));if(t>an.dur){pr.visible=false;return false;}return true;}
  if(an.kind==='drive'){var dd=Math.min(t,an.dur)*4;pr.position.set(h.x+fx*dd,h.y,h.z+fz*dd);return t<an.dur;}
  return false;});}
function animateActor(a,dt,t){if(a.hidden)return;var g=a.group,moving=false;
  if(a.path.length){var tg=a.path[0],dx=tg.x-g.position.x,dz=tg.z-g.position.z,d=Math.hypot(dx,dz);if(d<.1){a.path.shift();if(!a.path.length&&a.hideAtEnd){showActor(a,false);return;}}else{var st=Math.min(d,a.speed*dt);g.position.x+=dx/d*st;g.position.z+=dz/d*st;a.yaw=Math.atan2(-dz,dx);a.walkPh+=dt*a.speed*3.4;moving=true;}}
  else if(!a.talk&&!a.fx&&shot&&actors[shot.who]&&actors[shot.who]!==a&&!actors[shot.who].hidden)a.yaw=yawTo(g.position,actors[shot.who].group.position);
  g.rotation.y=lerpAng(g.rotation.y,a.yaw,Math.min(1,dt*(moving?10:5)));
  var gy=S.sky?S.y:groundAt(g.position.x,g.position.z,S.y+1.5),dy=0,spin=0,tilt=0;
  if(a.kind==='ghost')dy=.7+Math.sin(t*2.2)*.25;
  if(a.fx){a.fxT+=dt;var u=a.fxT;
    if(a.fx==='jump'){dy+=Math.max(0,Math.sin(Math.min(1,u/.6)*Math.PI))*1.1;if(u>.6)a.fx=null;}
    else if(a.fx==='gasp'){dy+=Math.max(0,Math.sin(Math.min(1,u/.35)*Math.PI))*.4;if(u>.35)a.fx=null;}
    else if(a.fx==='shiver'){g.position.x+=Math.sin(u*70)*.012;if(u>1.4)a.fx=null;}
    else if(a.fx==='spin'||a.fx==='bonk'||a.fx==='hit'){spin=Math.min(1,u/.7)*Math.PI*2;if(a.fx!=='spin')dy+=Math.sin(Math.min(1,u/.7)*Math.PI)*.6;if(u>.7)a.fx=null;}
    else if(a.fx==='stomp'){dy+=Math.abs(Math.sin(u*9))*.25;if(u>1.2)a.fx=null;}
    else if(a.fx==='sad'){tilt=-.25;if(u>2.5)a.fx=null;}
    else if(a.fx==='scan'){if(a.head)a.head.rotation.y=Math.sin(u*6)*.8;if(u>1.6){a.fx=null;if(a.head)a.head.rotation.y=0;}}
    else if(a.fx==='recoil'){g.position.x+=Math.sin(u*40)*.01;if(u>.7)a.fx=null;}
    else if(u>1.6)a.fx=null;}
  g.position.y=gy+dy;g.rotation.y+=spin;
  var sw=moving?Math.sin(a.walkPh):0,wag=a.fx==='wag';
  if(a.kind==='dog'||a.kind==='ghost'){a.legs.forEach(function(l,i){l.rotation.z=sw*.6*(i%2?1:-1)*(i<2?1:-1);});if(a.tail)a.tail.rotation.y=Math.sin(t*(wag||a.talk||moving?16:4))*(wag?.8:.4);if(a.head)a.head.rotation.z=(a.talk?Math.sin(t*13)*.07:0)+tilt;}
  else if(a.kind==='gnardog'){a.legs.forEach(function(l){if(l.hip)l.hip.rotation.z=moving?Math.sin(a.walkPh+l.phase)*.5:0;});if(a.jaw)a.jaw.rotation.z=a.talk?-Math.abs(Math.sin(t*11))*.4:0;if(a.tail)a.tail.rotation.y=Math.sin(t*(wag?14:3))*.4;}
  else if(a.kind==='human'){if(a.legs.length>1){a.legs[0].rotation.z=sw*.55;a.legs[1].rotation.z=-sw*.55;}if(a.arms&&a.arms.length>1){a.arms[0].rotation.z=-sw*.5+(a.talk?Math.sin(t*5)*.25:0);a.arms[1].rotation.z=sw*.5;}if(a.head)a.head.rotation.z=a.talk?Math.sin(t*9)*.06:0;}
  else if(a.wheels){a.wheels.forEach(function(w){if(moving)w.rotation.y+=dt*8;});if(a.head&&a.fx!=='scan')a.head.rotation.y=a.talk?Math.sin(t*10)*.15:0;}}
function headOf(a){return a.group.position.clone().add(tmpV.set(0,a.eye*.9,0));}
function blocked(q,h,sp){var ab=new T.Vector3().subVectors(h,q),L2=ab.lengthSq();return Object.keys(actors).some(function(id){var a=actors[id];if(a===sp||a.hidden)return false;var c3=a.group.position.clone();c3.y+=a.eye*.6;var t=Math.max(0,Math.min(1,new T.Vector3().subVectors(c3,q).dot(ab)/L2));return c3.distanceTo(q.clone().addScaledVector(ab,t))<(a.kind==='gnardog'?1.3:.75);});}
function capY(p){if(S.maxY!==undefined)p.y=Math.min(p.y,S.y+S.maxY);return p;}
function clampIn(p){var l=L(S,p),b=S.bounds;var q=W(S,Math.max(b[0],Math.min(b[1],l.dx)),0,Math.max(b[2],Math.min(b[3],l.dz)));return new T.Vector3(q.x,p.y,q.z);}
function wantShot(){var w=S.wide,pos=W(S,w[0],w[1],w[2]),look=W(S,w[3],w[4],w[5]);if(!shot)return {pos:pos,look:look};var sp=actors[shot.who];
  if(shot.kind==='follow'){var pr=propOf(shot.anim||'rocket')||propOf('plane');if(pr){var c2=pr.position.clone();if(pr.userData.pd.type==='rocket'){var off=W(S,-30,0,16);return {pos:new T.Vector3(off.x,Math.max(S.y+3,(c2.y-S.y)*.85+S.y+4),off.z),look:c2.clone().add(tmpV.set(0,6,0))};}
      var th=pr.rotation.y,fx=Math.cos(th),fz=-Math.sin(th);return {pos:new T.Vector3(c2.x-fx*20-fz*16,c2.y+10,c2.z-fz*20+fx*16),look:c2.clone().add(tmpV.set(0,1.5,0))};}return {pos:pos,look:look};}
  if(shot.kind==='close'&&sp&&!sp.hidden){var h=headOf(sp),p;
    var yaw=sp.group.rotation.y,best=null,bs=-99,bd=0;[.42,-.42,1.1,-1.1,0,1.8,-1.8].forEach(function(off){var a2=yaw+off,q=clampIn(new T.Vector3(h.x+Math.cos(a2)*sp.dist,h.y+(S.indoor?.45:.3),h.z-Math.sin(a2)*sp.dist)),dd=Math.hypot(q.x-h.x,q.z-h.z),sc=Math.min(dd,sp.dist)-Math.abs(off)*.4-(blocked(q,h,sp)?4:0);if(sc>bs+.05){bs=sc;best=q;bd=dd;}});
    if(bd<1.4){var dir=pos.clone().sub(h);dir.y=0;dir.normalize();best=clampIn(h.clone().addScaledVector(dir,sp.dist));best.y=h.y+.5;}
    return {pos:capY(best),look:h};}
  // wide: the set's camera, moved to keep everybody who is visible in the picture
  var n=0,cx=0,cz=0,cy=0;Object.keys(actors).forEach(function(id){var a=actors[id];if(a.hidden)return;n++;cx+=a.group.position.x;cz+=a.group.position.z;cy+=a.group.position.y;});if(!n)return {pos:pos,look:look};cx/=n;cz/=n;cy/=n;
  if(S.indoor)return {pos:pos,look:new T.Vector3(cx,cy+.9,cz).lerp(look,.25)};
  var l=L(S,new T.Vector3(cx,0,cz)),spread=0;Object.keys(actors).forEach(function(id){var a=actors[id];if(!a.hidden)spread=Math.max(spread,Math.hypot(a.group.position.x-cx,a.group.position.z-cz));});
  var wl=Math.hypot(w[0],w[2])||1,dist=Math.max(6.5,spread*1.45+4),wp=W(S,l.dx+w[0]/wl*dist,0,l.dz+w[2]/wl*dist);wp.y=cy+Math.max(1.8,w[1]*dist/wl);return {pos:capY(clampIn(wp)),look:new T.Vector3(cx,cy+1,cz)};}
function hook(camera,dt){if(!show)return;var t=performance.now()/1000;dt=Math.min(dt||.016,.05);
  if(ending>0){ending-=dt;if(ending<=0){stop();return;}}
  else{beatT+=dt;var moving=anims.length>0||Object.keys(actors).some(function(id){return actors[id].path.length>0;});if(spoken&&(!moving||beatT>14)&&beatT>1.1){waitT+=dt;if(waitT>.35)nextBeat();}}
  if(!show)return;Object.keys(actors).forEach(function(id){animateActor(actors[id],dt,t);});updateFx(dt);updateAnims(dt);
  if(titleT>0){titleT-=dt;if(titleT<=0&&ending<=0)setTitle(null);}
  var ws=wantShot();if(snap){camPos.copy(ws.pos);camLook.copy(ws.look);snap=false;}else{var k=1-Math.exp(-dt*(shot&&shot.kind==='follow'?6:2.5));camPos.lerp(ws.pos,k);camLook.lerp(ws.look,k);}
  camera.position.copy(camPos);camera.lookAt(camLook);}
// ── the picker, the overlay (subtitles, scene titles, controls) ──
var css=document.createElement('style');css.textContent="#shows-button{position:fixed;right:250px;bottom:20px;z-index:60;padding:9px 14px;border-radius:20px;border:1px solid #ffd27a;background:#3a2a10de;color:#fff0c8;cursor:pointer;font:600 13px 'Instrument Sans',sans-serif}"+
 "#shows-dialog{width:min(720px,96vw);max-height:92vh;overflow:auto;padding:16px 18px;border:1px solid #ffd27a;border-radius:16px;background:#1a1410f6;color:#f8f0e0;font:14px 'Instrument Sans',sans-serif}#shows-dialog .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:10px}#shows-dialog .card{cursor:pointer;text-align:left;border-radius:12px;border:1px solid #8a6a2a;background:#3a2a14;color:#f8f0e0;padding:12px;font:14px 'Instrument Sans',sans-serif}#shows-dialog .card:hover{background:#5a4220}#shows-dialog .card b{display:block;font:700 16px 'Instrument Sans',sans-serif;margin:4px 0}#shows-dialog .card span{opacity:.8;font-size:12px}#shows-dialog .top{display:flex;justify-content:space-between;align-items:center}#shows-dialog button.x{cursor:pointer;border-radius:10px;border:1px solid #8a6a2a;background:#3a2a14;color:#f8f0e0;padding:7px 10px}"+
 "#show-overlay{position:fixed;inset:0;z-index:80;pointer-events:none;font-family:'Instrument Sans',sans-serif}#show-overlay .bar{position:absolute;left:0;right:0;height:7vh;background:#000}#show-overlay .bar.t{top:0}#show-overlay .bar.b{bottom:0}#show-overlay .subs{position:absolute;left:50%;bottom:9vh;transform:translateX(-50%);max-width:min(880px,92vw);padding:10px 18px;border-radius:12px;background:#000c;color:#fff;font-size:clamp(15px,2.2vw,22px);line-height:1.35;text-align:center}#show-overlay .subs b{color:#ffd27a;margin-right:6px}#show-overlay .card{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);padding:14px 26px;border-radius:14px;background:#000a;color:#ffd27a;font:800 clamp(20px,3.6vw,40px) Kanit,'Instrument Sans',sans-serif;text-align:center;white-space:nowrap}#show-overlay .ctl{position:absolute;top:calc(7vh + 8px);right:12px;display:flex;flex-wrap:wrap;gap:6px;pointer-events:auto}#show-overlay .ctl button{cursor:pointer;border-radius:10px;border:1px solid #ffd27a;background:#1a1410e6;color:#fff0c8;padding:7px 10px;font:600 13px 'Instrument Sans',sans-serif}"+
 "body.dd-show>*:not(#stage):not(#show-overlay):not(dialog){visibility:hidden!important}body.dd-show #stage>*:not(#c){visibility:hidden!important}@media(max-width:640px){#shows-button{right:205px;bottom:8px;font-size:11px}}";document.head.appendChild(css);
var btn=document.createElement('button');btn.id='shows-button';btn.type='button';btn.textContent='📺 Shows';document.body.appendChild(btn);
var dlg=document.createElement('dialog');dlg.id='shows-dialog';dlg.innerHTML='<div class="top"><b style="font:800 22px Kanit,sans-serif">📺 Dog Dash TV</b><button class="x" data-a="close">Close</button></div><div style="opacity:.8;margin-top:4px">Shows filmed on the islands with the real Dog Dash crew. Pick one to watch — Esc stops it.</div><div class="grid">'+SHOWS.map(function(s){return '<button class="card" data-show="'+s.id+'">'+s.emoji+'<b>'+s.title+'</b><span>'+s.blurb+' · '+s.scenes.length+' scenes</span></button>';}).join('')+'</div>';document.body.appendChild(dlg);
['keydown','keyup'].forEach(function(ev){dlg.addEventListener(ev,function(e){e.stopPropagation();});});
var ov=document.createElement('div');ov.id='show-overlay';ov.hidden=true;ov.innerHTML='<div class="bar t"></div><div class="bar b"></div><div class="card" hidden></div><div class="subs" hidden></div><div class="ctl"><button data-a="next">⏭ Next line</button><button data-a="scene">⏩ Next scene</button><button data-a="voices">🔊 Voices</button><button data-a="stop">⏹ Stop</button></div>';document.body.appendChild(ov);
var subsEl=ov.querySelector('.subs'),cardEl=ov.querySelector('.card');
function setSubs(s){if(!s){subsEl.hidden=true;return;}subsEl.hidden=false;subsEl.innerHTML='';var b=document.createElement('b');b.textContent=s.name+':';subsEl.appendChild(b);subsEl.appendChild(document.createTextNode(s.text));}
function setTitle(t){if(!t){cardEl.hidden=true;return;}cardEl.hidden=false;cardEl.textContent=t;}
ov.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;if(a==='stop')stop();else if(a==='next')skipLine();else if(a==='scene')skipScene();else if(a==='voices'){voices=!voices;b.textContent=voices?'🔊 Voices':'🔇 Voices';if(!voices)hush();}});
function finishMotion(){Object.keys(actors).forEach(function(id){var a=actors[id];if(a.path.length){var last=a.path[a.path.length-1];a.group.position.x=last.x;a.group.position.z=last.z;a.path=[];if(a.hideAtEnd)showActor(a,false);}});anims.forEach(function(an){an.t=an.dur+.01;});updateAnims(0);anims=[];}
function skipLine(){if(!show||ending>0)return;hush();finishMotion();nextBeat();}
function skipScene(){if(!show||ending>0)return;hush();finishMotion();if(si+1<show.scenes.length)startScene(si+1);else{bi=show.scenes[si].beats.length-1;nextBeat();}}
function onKey(e){if(!show)return;e.stopPropagation();if(e.code==='Escape'){e.preventDefault();stop();}else if(e.code==='Space'||e.code==='ArrowRight'){e.preventDefault();skipLine();}}
var MOVIES=[];
function play(id){var s=SHOWS.find(function(x){return x.id===id;})||MOVIES.find(function(x){return x.id===id;});if(!s)return false;if(show)stop();if(dlg.open)dlg.close();if(document.pointerLockElement)document.exitPointerLock();
  show=s;playing=true;assignVoices(s);actors={};Object.keys(s.cast).forEach(function(id){actors[id]=buildActor(id,s.cast[id]);});
  savedPlayerVis=c.player.group.visible;c.player.group.visible=false;if(c.clearInput)c.clearInput();document.body.classList.add('dd-show');ov.hidden=false;window.addEventListener('keydown',onKey,true);ending=0;window.DOGDASH_CAMERA_HOOK=hook;startScene(0);return true;}
function stop(){if(!show&&!playing)return;hush();clearScene();Object.keys(actors).forEach(function(id){var g=actors[id].group;c.scene.remove(g);g.traverse(function(o){if(o.geometry)o.geometry.dispose();});});actors={};show=null;playing=false;si=bi=-1;S=null;shot=null;ending=0;
  window.DOGDASH_CAMERA_HOOK=null;c.player.group.visible=savedPlayerVis;document.body.classList.remove('dd-show');ov.hidden=true;setSubs(null);setTitle(null);window.removeEventListener('keydown',onKey,true);}
dlg.addEventListener('click',function(e){var b=e.target.closest('[data-show],[data-a]');if(!b)return;if(b.dataset.show)play(b.dataset.show);else if(b.dataset.a==='close')dlg.close();});
function openTV(){if(show)return;if(document.pointerLockElement)document.exitPointerLock();dlg.showModal();}
function closeTV(){if(dlg.open)dlg.close();stop();}
btn.addEventListener('click',function(){if(dlg.open)dlg.close();else openTV();});
return {addMovies:function(list){list.forEach(function(m){MOVIES.push(m);});},movies:MOVIES,open:openTV,close:closeTV,panelOpen:function(){return dlg.open||playing;},playing:function(){return playing;},shows:SHOWS,play:play,stop:stop,next:skipLine,nextScene:skipScene,setVoices:function(v){voices=!!v;},setHouses:function(h){houses=h;},finishMotion:finishMotion,
  state:function(){return {show:show&&show.id,scene:si,beat:bi,playing:playing,ending:ending>0,set:show&&si>=0?show.scenes[si].set:null,actors:Object.keys(actors).map(function(id){var a=actors[id];return {id:id,hidden:a.hidden,x:+a.group.position.x.toFixed(2),y:+a.group.position.y.toFixed(2),z:+a.group.position.z.toFixed(2)};})};},
  jump:function(sIdx,bIdx){if(!show)return;hush();finishMotion();startScene(sIdx);for(var i=0;i<bIdx;i++){finishMotion();nextBeat();}}};
};

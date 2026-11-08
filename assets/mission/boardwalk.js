/* Pebble Cove boardwalk: a Lego-brick hotel, the Cove Cinema showing the real trailer, and a floating island you can drive. */
window.BOARDWALK={x:135,z:-75,w:96,d:74,y:8,hotel:{x:108,z:-72},cinema:{x:162,z:-75},raft:{x:86,z:252}};
window.EXTRA_FLATS=(window.EXTRA_FLATS||[]).concat([{x:135,z:-75,w:96,d:74,y:8,blend:26}]);
window.createBoardwalk=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,B=window.BOARDWALK,y0=B.y,H=B.hotel,M=B.cinema,video=null,texture=null,playing=false,failed=false,moviePrompted=0;
var brick=[0xd9262c,0x1f6fd0,0xf7c21b,0x2fb04a,0xf58b1f].map(function(h){return K.mat(h,{roughness:.5});}),stud=K.mat(0xffffff,{roughness:.5}),dark=K.mat(0x1d2a3a),plank=K.mat(0xb08a5e),cream=K.mat(0xf3ead6),velvet=K.mat(0x8a2b3a),glass=new T.MeshStandardMaterial({color:0x86ccdf,metalness:.5,roughness:.18}),sand=K.mat(0xd9c58a),grass=K.mat(0x4f9a5a),wood=K.mat(0x8d6c4c),leaf=K.mat(0x2f6b4f);
function box(name,x,y,z,w,h,d,m,parent,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function wall(name,x1,x2,z1,z2,y1,y2,m,parent){box(name,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,Math.max(.3,x2-x1),y2-y1,Math.max(.3,z2-z1),m,parent,true);}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
box('Boardwalk planks',B.x,y0+.03,B.z+30,96,.06,10,plank);window.createHarborSign(c,'Pebble Cove Boardwalk · Hotel · Cinema',B.x,B.z+36,{width:7});
// Lego hotel: a hollow ground floor lobby under three solid brick storeys, studs on every ledge.
var hotelUpper=new T.Group();c.scene.add(hotelUpper);
wall('Lobby wall',H.x-13,H.x+13,H.z-9.3,H.z-9,y0,y0+5,brick[0]);wall('Lobby wall',H.x-13,H.x-2,H.z+9,H.z+9.3,y0,y0+5,brick[0]);wall('Lobby wall',H.x+2,H.x+13,H.z+9,H.z+9.3,y0,y0+5,brick[0]);wall('Lobby wall',H.x-13.3,H.x-13,H.z-9,H.z+9,y0,y0+5,brick[0]);wall('Lobby wall',H.x+13,H.x+13.3,H.z-9,H.z+9,y0,y0+5,brick[0]);
box('Lobby ceiling',H.x,y0+5.15,H.z,26.6,.3,18.6,brick[1],hotelUpper);
[[1,5.3],[2,10.6],[3,15.9]].forEach(function(f){box('Hotel storey',H.x,y0+f[1]+2.5,H.z,26-f[0]*1.2,5,18-f[0]*1.2,brick[f[0]+1],hotelUpper,true);});
var studs=[];[[0,26,18,5.3],[1,24.8,16.8,10.6],[2,23.6,15.6,15.9],[3,22.4,14.4,21.2]].forEach(function(s){var w=s[1],d=s[2],y=y0+s[3]+.3;for(var i=0;i<8;i++)for(var j=0;j<5;j++){var sx=H.x-w/2+w/16+i*w/8,sz=H.z-d/2+d/10+j*d/5;if(s[0]<3&&Math.abs(sx-H.x)<w/2-1.5&&Math.abs(sz-H.z)<d/2-1.5)continue;studs.push({x:sx,y:y,z:sz});}});
K.instanced('Hotel studs',new T.CylinderGeometry(.9,.9,.5,12),stud,studs,hotelUpper);
window.createHarborSign(c,'LEGO HOTEL · Lobby open',H.x+8,H.z+12,{width:5});box('Lobby floor',H.x,y0+.02,H.z,26,.04,18,cream);
box('Reception desk',H.x,y0+.6,H.z-5,8,1.2,1.4,brick[3],null,true);box('Desk bell',H.x,y0+1.35,H.z-5,.4,.3,.4,stud);
[[-9,3],[9,3],[-9,-3],[9,-3]].forEach(function(p){box('Lobby sofa',H.x+p[0],y0+.45,H.z+p[1],3,.9,1.4,brick[4],null,true);});
box('Lobby carpet',H.x,y0+.04,H.z+1,22,.04,14,brick[1]);var lobbyLamps=[];for(var i=-8;i<=8;i+=8)lobbyLamps.push({x:H.x+i,y:y0+4.9,z:H.z});K.instanced('Lobby lamps',new T.BoxGeometry(1.2,.1,1.2),new T.MeshStandardMaterial({color:0xfff4d8,emissive:0xffe1a8,emissiveIntensity:1.1}),lobbyLamps,hotelUpper);
var concierge=c.buildRanger({rifle:false,suit:0xd9262c});K.unlit(concierge.group);concierge.group.position.set(H.x,y0,H.z-6.8);concierge.group.rotation.y=-Math.PI/2;c.scene.add(concierge.group);
function insideHotel(){return P.mode==='foot'&&Math.abs(P.x-H.x)<13&&Math.abs(P.z-H.z)<9&&P.y<y0+4;}
// Cove Cinema: a hall of seats facing a screen that plays share/dog-dash-2-trailer.mp4 through a video texture.
var cinemaRoof=new T.Group();c.scene.add(cinemaRoof);
var plum=K.mat(0x3b2340);wall('Cinema wall',M.x-15,M.x+15,M.z-11.3,M.z-11,y0,y0+9,plum);wall('Cinema wall',M.x-15,M.x-2,M.z+11,M.z+11.3,y0,y0+9,plum);wall('Cinema wall',M.x+2,M.x+15,M.z+11,M.z+11.3,y0,y0+9,plum);wall('Cinema wall',M.x-15.3,M.x-15,M.z-11,M.z+11,y0,y0+9,plum);wall('Cinema wall',M.x+15,M.x+15.3,M.z-11,M.z+11,y0,y0+9,plum);
box('Cinema roof',M.x,y0+9.15,M.z,30.6,.3,22.6,dark,cinemaRoof);box('Marquee',M.x,y0+10.2,M.z+11.5,20,1.8,.6,brick[2]);window.createHarborSign(c,'COVE CINEMA · Now showing: Dog Dash 2',M.x+9,M.z+13,{width:7});
box('Cinema floor',M.x,y0+.04,M.z,29.6,.04,21.6,K.mat(0x3a1f26));
var canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;var ctx=canvas.getContext('2d');
function drawIdle(text,sub){ctx.fillStyle='#10192b';ctx.fillRect(0,0,1024,512);ctx.fillStyle='#ffa64a';ctx.font='bold 84px Kanit, Arial';ctx.textAlign='center';ctx.fillText(text,512,230);ctx.fillStyle='#b7c3ea';ctx.font='36px Instrument Sans, Arial';ctx.fillText(sub,512,310);}
drawIdle('NOW SHOWING','Dog Dash 2 · Press E by the seats to start the movie');var idleTexture=new T.CanvasTexture(canvas);
var screen=new T.Mesh(new T.PlaneGeometry(22,11),new T.MeshBasicMaterial({map:idleTexture}));screen.position.set(M.x,y0+6,M.z-10.6);c.scene.add(screen);
var seats=[];for(var r=0;r<4;r++)for(var i=0;i<7;i++){if(i===3)continue;var seat={x:M.x-9+i*3,y:y0+.5,z:M.z-2+r*3};seats.push(seat);c.colliders.push({x1:seat.x-1.1,x2:seat.x+1.1,y1:y0,y2:y0+1.9,z1:seat.z-.7,z2:seat.z+.8});}K.instanced('Cinema seats',new T.BoxGeometry(2.2,1,1.4),velvet,seats);K.instanced('Cinema seat backs',new T.BoxGeometry(2.2,1.2,.3),velvet,seats.map(function(s){return {x:s.x,y:s.y+.9,z:s.z+.6};}));
box('Projector booth',M.x,y0+7.5,M.z+10.4,4,2.4,1.4,dark);box('Projector lens',M.x,y0+7.5,M.z+9.6,.6,.6,.4,glass);
function insideCinema(){return P.mode==='foot'&&Math.abs(P.x-M.x)<15&&Math.abs(P.z-M.z)<11&&P.y<y0+4;}
function startMovie(){if(failed){c.message('The movie needs the local server: run python3 -m http.server and open the game over http.',5000);return;}
  if(!video){video=document.createElement('video');video.loop=true;video.playsInline=true;video.muted=false;video.crossOrigin='anonymous';var sources=['share/dog-dash-2-trailer.mp4','../share/dog-dash-2-trailer.mp4'],k=0;video.src=sources[0];
    video.addEventListener('error',function(){if(++k<sources.length){video.src=sources[k];video.load();if(playing)video.play().catch(function(){});}else{failed=true;playing=false;screen.material.map=idleTexture;screen.material.needsUpdate=true;drawIdle('PROJECTOR OFFLINE','Serve the game over http to play the trailer');idleTexture.needsUpdate=true;}});
    texture=new T.VideoTexture(video);}
  playing=!playing;if(playing){var p=video.play();if(p&&p.catch)p.catch(function(){});screen.material.map=texture;c.message('Lights down… the Dog Dash 2 trailer is rolling. E pauses.',3500);}else{video.pause();screen.material.map=idleTexture;c.message('Movie paused. E resumes.',2000);}screen.material.needsUpdate=true;}
// The floating island boat: a raft of sand and grass with a palm, a tiki helm and a hut, driven like a vessel.
var R=B.raft,raft=new T.Group();raft.name='Floating island';raft.position.set(R.x,0,R.z);c.scene.add(raft);
var base=new T.Mesh(new T.CylinderGeometry(12,10,1.6,28),sand);base.position.y=.4;raft.add(base);var top=new T.Mesh(new T.CylinderGeometry(11.2,11.2,.3,28),grass);top.position.y=1.35;raft.add(top);
c.platforms.push({frame:raft,x1:-8.2,x2:8.2,z1:-8.2,z2:8.2,yAt:function(){return 1.5;}});c.colliders.push({frame:raft,x1:-8,x2:8,y1:-4,y2:1.4,z1:-8,z2:8});
// A sandy ramp dips below the waterline so swimmers can climb aboard.
var beach=K.box('Raft beach ramp',[6.6,.3,6],[11.2,.05,0],sand,raft);beach.rotation.z=-Math.atan2(2.9,6);c.platforms.push({frame:raft,x1:8.2,x2:14.2,z1:-3,z2:3,yAt:function(x){return 1.5-2.9*Math.max(0,Math.min(1,(x-8.2)/6));}});
var trunk=new T.Mesh(new T.CylinderGeometry(.35,.5,7,8),wood);trunk.position.set(-4,4.5,-3);trunk.rotation.z=.15;raft.add(trunk);for(var i=0;i<6;i++){var f=new T.Mesh(new T.BoxGeometry(4,.15,1),leaf);f.position.set(-4.5+Math.cos(i)*1.6,8.2,-3+Math.sin(i)*1.6);f.rotation.y=i;f.rotation.z=.4;raft.add(f);}
c.colliders.push({frame:raft,x1:-4.6,x2:-3.4,y1:1.5,y2:6,z1:-3.6,z2:-2.4});
K.box('Tiki hut',[4,3,3.2],[4,3,-4],wood,raft);K.box('Tiki roof',[5,.3,4.2],[4,4.6,-4],leaf,raft);c.colliders.push({frame:raft,x1:2,x2:6,y1:1.5,y2:4.5,z1:-5.6,z2:-2.4});
K.box('Raft helm post',[.5,1.6,.5],[0,2.3,5],wood,raft);var raftWheel=new T.Mesh(new T.TorusGeometry(.55,.07,8,24),K.mat(0xc9a25a,{metalness:.6,roughness:.35}));raftWheel.rotation.y=Math.PI/2;raftWheel.position.set(0,3.3,5);raft.add(raftWheel);
var raftPilot=c.buildRanger({rifle:false});K.unlit(raftPilot.group);raftPilot.group.position.set(-1,1.5,5);raftPilot.group.visible=false;raft.add(raftPilot.group);
window.createHarborSign(c,'Floating island · E at the wheel to sail',R.x+14,R.z-2,{height:2.4,width:6});
function raftLocal(){var cs=Math.cos(raft.rotation.y),sn=Math.sin(raft.rotation.y),dx=P.x-raft.position.x,dz=P.z-raft.position.z;return {x:dx*cs-dz*sn,z:dx*sn+dz*cs};}
function atRaftHelm(){var l=raftLocal();return P.mode==='foot'&&Math.hypot(l.x,l.z-5)<2.6&&Math.abs(P.y-1.5-raft.position.y)<2;}
function raftDepthOK(x,z){return [[0,0],[14,0],[-14,0],[0,14],[0,-14],[10,10],[-10,10],[10,-10],[-10,-10]].every(function(p){return c.terrainH(x+p[0],z+p[1])<-1.6;});}
function driveRaft(v,dt){var k=c.input(),a={x:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),y:(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)},brake=k.ShiftLeft||k.ShiftRight;
  if(a.y>0)v.v=Math.min(8,v.v+2.2*dt);else if(a.y<0)v.v=Math.max(-3,v.v-2.2*dt);else v.v*=Math.exp(-.3*dt);if(brake)v.v*=Math.exp(-2*dt);
  v.theta-=a.x*.55*Math.max(-1,Math.min(1,v.v/4))*dt;var f=c.fwd(v.theta),nx=raft.position.x+f.x*v.v*dt,nz=raft.position.z+f.z*v.v*dt;
  if(Math.hypot(nx,nz)<2600&&raftDepthOK(nx,nz)){raft.position.x=nx;raft.position.z=nz;}else{v.v*=Math.exp(-4*dt);if(Math.abs(v.v)>.3&&c.clock()>(v.shoalHint||0)){c.message('Shallow water — the island needs a little depth. Turn away from the shore.',2400);v.shoalHint=c.clock()+3;}}
  raft.position.y=c.waveH(raft.position.x,raft.position.z,c.clock())*.4;raft.rotation.set(0,v.theta,0);raftWheel.rotation.x+=a.x*dt*3;return Math.abs(v.v);}
function moorRaft(){raft.position.set(R.x,0,R.z);raft.rotation.set(0,0,0);c.V.raft.theta=0;c.V.raft.v=0;}
c.V.raft={kind:'ship',obj:{group:raft,pilot:raftPilot.group,cockpitEye:new T.Vector3(.9,3.4,5),companionSeat:new T.Vector3(-3,1.5,2.5),camDist:26,camLift:4,drive:driveRaft,moor:moorRaft,exitSpot:function(){var cs=Math.cos(raft.rotation.y),sn=Math.sin(raft.rotation.y),lx=-2.5,lz=4;return {x:raft.position.x+lx*cs+lz*sn,y:1.5+raft.position.y,z:raft.position.z-lx*sn+lz*cs};}},theta:0,v:0,name:'Floating island',enterR:0};
function nearby(){return Math.abs(P.x-B.x)<70&&Math.abs(P.z-B.z)<60||Math.hypot(P.x-raft.position.x,P.z-raft.position.z)<18;}
function action(){if(P.mode!=='foot')return null;
  if(atRaftHelm())return {text:'E · Take the wheel of the floating island',run:function(){c.teleportTo(c.V.raft);}};
  if(near(H.x,H.z-5,4)&&insideHotel())return {text:'E · Ring the reception bell',run:function(){c.message('Concierge: Welcome to the Lego Hotel! Every brick is snapped in place. The rooms upstairs are booked by Gnardog dignitaries — for now, enjoy the lobby.',7000);}};
  if(insideCinema()&&Math.abs(P.x-M.x)<13&&P.z<M.z+10)return {text:playing?'E · Pause the movie':'E · Start the movie',run:startMovie};
  return null;}
function update(dt){var inH=insideHotel(),inC=insideCinema();var fp=c.firstPerson();hotelUpper.visible=!inH||fp;cinemaRoof.visible=!inC||fp;if(playing&&!inC&&!failed&&video){video.pause();playing=false;screen.material.map=idleTexture;screen.material.needsUpdate=true;}
  if(P.vehicle!==c.V.raft){raft.position.y=c.waveH(raft.position.x,raft.position.z,c.clock())*.4;if(c.V.raft.v)c.V.raft.v=0;}}
function hud(){if(!nearby())return false;var a=action(),el=document.getElementById('interaction');document.getElementById('journey-title').textContent=insideHotel()?'The Lego Hotel':insideCinema()?'Cove Cinema':'Pebble Cove Boardwalk';document.getElementById('bearing-label').textContent=insideCinema()?(playing?'Now playing · The Dog Dash 2 trailer':'Take a seat · E starts the movie'):insideHotel()?'Lobby · The bell is on the desk':'Hotel, cinema and a floating island you can sail';document.getElementById('friend-mood').textContent='';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?(P.vehicle===c.V.raft?'W sails · A/D steer · E steps off':'E · Get out to explore'):c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},inside:function(){return insideHotel()||insideCinema();},nearby:nearby,raft:raft,moorRaft:moorRaft,playing:function(){return playing;},startMovie:startMovie,insideHotel:insideHotel,insideCinema:insideCinema,save:function(){return {raft:{x:raft.position.x,z:raft.position.z,theta:c.V.raft.theta}};},restore:function(s){if(s&&s.raft&&Number.isFinite(s.raft.x)&&Number.isFinite(s.raft.z)&&Number.isFinite(s.raft.theta)){raft.position.set(s.raft.x,0,s.raft.z);c.V.raft.theta=s.raft.theta;raft.rotation.set(0,s.raft.theta,0);}}};
};

/* The motor pool: a terrace beside our house with a marked bay for every main vehicle. The fleet board gathers whatever is unlocked. */
window.MOTOR_POOL={x:-96,z:118,w:68,d:34,y:4,bays:[
 {key:'custom',x:-122,z:118,theta:-Math.PI/2,label:'YOUR CAR'},
 {key:'buggy',x:-113,z:127,theta:-Math.PI/2,label:'BUGGY'},{key:'motorcycle',x:-105,z:127,theta:-Math.PI/2,label:'BIKE'},{key:'rover',x:-95,z:127,theta:-Math.PI/2,label:'ROVER'},{key:'helicopter',x:-80,z:127,theta:-Math.PI/2,label:'HELI'},{key:'gunship',x:-65,z:127,theta:-Math.PI/2,label:'GUNSHIP'},
 {key:'plane',x:-110,z:109,theta:-Math.PI/2,label:'PLANE'},{key:'jet',x:-94,z:109,theta:-Math.PI/2,label:'JET'},{key:'fighter',x:-78,z:109,theta:-Math.PI/2,label:'FIGHTER'}]};
window.EXTRA_FLATS=(window.EXTRA_FLATS||[]).concat([{x:window.MOTOR_POOL.x,z:window.MOTOR_POOL.z,w:window.MOTOR_POOL.w,d:window.MOTOR_POOL.d,y:window.MOTOR_POOL.y,blend:14}]);
window.createMotorPool=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,M=window.MOTOR_POOL,y0=M.y;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
var asphalt=new T.MeshStandardMaterial({color:lin(0x3a3d44),roughness:1}),paint=new T.MeshStandardMaterial({color:lin(0xf2e9c8),roughness:.8}),dark=K.mat(0x1d2a3a),steel=K.mat(0x727e8c,{metalness:.5,roughness:.4});
K.box('Motor pool apron',[M.w,.12,M.d],[M.x,y0+.02,M.z],asphalt).receiveShadow=true;
var marks=[];M.bays.forEach(function(b){var isHeli=b.key==='helicopter'||b.key==='gunship',w=b.key==='plane'||b.key==='jet'||b.key==='fighter'?14:isHeli?10:5,d=isHeli?10:b.key==='motorcycle'?4:8;
  marks.push({x:b.x-w/2,y:y0+.1,z:b.z,sx:.18,sy:.02,sz:d});marks.push({x:b.x+w/2,y:y0+.1,z:b.z,sx:.18,sy:.02,sz:d});marks.push({x:b.x,y:y0+.1,z:b.z-d/2,sx:w,sy:.02,sz:.18});marks.push({x:b.x,y:y0+.1,z:b.z+d/2,sx:w,sy:.02,sz:.18});
  if(isHeli){marks.push({x:b.x-1.6,y:y0+.1,z:b.z,sx:.5,sy:.02,sz:4.5});marks.push({x:b.x+1.6,y:y0+.1,z:b.z,sx:.5,sy:.02,sz:4.5});marks.push({x:b.x,y:y0+.1,z:b.z,sx:2.8,sy:.02,sz:.5});}
  window.createHarborSign(c,b.label,b.x,b.z+(b.z<M.z?-5.5:5.5),{width:2.6});});
K.instanced('Motor pool markings',new T.BoxGeometry(1,1,1),paint,marks).frustumCulled=false;
[[M.x-M.w/2+1,M.z-M.d/2+1],[M.x+M.w/2-1,M.z-M.d/2+1],[M.x-M.w/2+1,M.z+M.d/2-1],[M.x+M.w/2-1,M.z+M.d/2-1]].forEach(function(q){K.box('Pool lamp post',[.22,6,.22],[q[0],y0+3,q[1]],dark);K.box('Pool lamp',[.9,.3,.9],[q[0],y0+6.1,q[1]],new T.MeshStandardMaterial({color:0xfff2d0,emissive:0xffe0a0,emissiveIntensity:1.2}));});
var board={x:M.x-M.w/2+3,z:M.z};K.box('Fleet board post',[.3,2.2,.3],[board.x,y0+1.1,board.z],dark);K.box('Fleet board',[.12,1.1,1.8],[board.x+.2,y0+2.3,board.z],steel);K.box('Fleet board screen',[.06,.8,1.5],[board.x+.3,y0+2.3,board.z],new T.MeshStandardMaterial({color:0x6fe0ff,emissive:0x2fa8ff,emissiveIntensity:1.1}));
c.colliders.push({x1:board.x-.3,x2:board.x+.3,y1:y0,y2:y0+2.9,z1:board.z-.9,z2:board.z+.9});
window.createHarborSign(c,'MOTOR POOL · E at the fleet board gathers every unlocked vehicle',board.x,board.z+4,{width:7});
var introShown=false;
function park(v,b){if(!v||v.locked||P.vehicle===v)return false;var g=v.obj.group,y=c.terrainH(b.x,b.z);g.position.set(b.x,y+(v.kind==='plane'?.04:v.kind==='helicopter'?.12:0),b.z);v.theta=b.theta;g.rotation.set(0,b.theta,0);v.v=0;v.throttle=0;
  if(v.kind==='plane'){v.pitch=0;v.roll=0;v.grounded=true;v.heave=0;v.pitchRate=0;if(v.obj.animate)v.obj.animate(v,.1,0,0,-.04);}
  if(v.kind==='helicopter'){v.vertical=0;v.grounded=true;}if(v.kind==='motorcycle'){v.airborne=false;v.vy=0;v.springV=0;v.springOffset=0;}return true;}
function gather(){var got=[],locked=[],missing=[];M.bays.forEach(function(b){var v=c.V[b.key];if(!v){missing.push(b.label);return;}if(v.locked){locked.push(v.name||b.label);return;}if(park(v,b))got.push(v.name||b.label);});
  c.chime();c.message('🚗 Fleet gathered: '+(got.length?got.join(', '):'nothing new')+(locked.length?' · still locked: '+locked.join(', '):'')+'. The boat waits at the house dock; the battleship needs deep water.',5200);return got.length;}
function nearBoard(){return P.mode==='foot'&&Math.hypot(P.x-board.x,P.z-board.z)<3.2&&Math.abs(P.y-y0)<3;}
function action(){return nearBoard()?{text:'E · Gather the fleet at the motor pool',run:gather}:null;}
function inPool(){return Math.abs(P.x-M.x)<M.w/2+10&&Math.abs(P.z-M.z)<M.d/2+10;}
function hud(){if(!inPool())return false;var a=action(),el=document.getElementById('interaction');document.getElementById('journey-title').textContent='Motor pool';var n=M.bays.filter(function(b){var v=c.V[b.key];return v&&!v.locked;}).length;document.getElementById('bearing-label').textContent=n+' of '+M.bays.length+' bays unlocked · the fleet board by the house gathers them';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:c.freePrompt();el.hidden=!el.textContent;return true;}
function update(dt){if(!introShown&&inPool()&&P.mode==='foot'){introShown=true;c.message('The motor pool: a bay for every main vehicle. Press E at the fleet board to bring the unlocked ones here.',5000);}}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},gather:gather,park:park,board:board,bays:M.bays};
};

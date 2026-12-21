/* The ginormous motor pool: a plateau on the hill behind the house with a marked bay for every vehicle that has wheels or rotors — 24 bays
   in four rows (cars and bikes, helicopters and planes, the five Blackbirds, the six airliners). The fleet board gathers whatever is unlocked. */
window.MOTOR_POOL=(function(){var x0=-28,z0=220,bays=[];
  function row(z,keys,w,d,labels){var n=keys.length,step=w+3,x=x0-(n-1)*step/2;keys.forEach(function(k,i){bays.push({key:k,x:x+i*step,z:z,theta:-Math.PI/2,label:labels[i],w:w,d:d});});}
  row(z0-58,['custom','buggy','atv','motorcycle','rover','battlecar'],8,9,['YOUR CAR','BUGGY','ATV','BIKE','ROVER','BATTLE CAR']);
  row(z0-36,['helicopter','gunship','dungeonHeli1','dungeonHeli2'],14,13,['HELI','GUNSHIP','DUNGEON HELI 1','DUNGEON HELI 2']);
  row(z0-12,['plane','jet','fighter','a12_1'],18,15,['PLANE','JET','FIGHTER','A-12 ONE']);
  row(z0+12,['a12_2','a12_3','a12_4','a12_5'],20,16,['A-12 TWO','A-12 THREE','A-12 FOUR','A-12 FIVE']);
  row(z0+38,['k12_1','k12_2','k12_3'],22,20,['K-12 ONE','K-12 TWO','K-12 THREE']);
  row(z0+64,['k12_4','k12_5','k12_6'],22,20,['K-12 FOUR','K-12 FIVE','K-12 SIX']);
  return {x:x0,z:z0,w:106,d:152,y:12,bays:bays};})();
window.EXTRA_FLATS=(window.EXTRA_FLATS||[]).concat([{x:window.MOTOR_POOL.x,z:window.MOTOR_POOL.z,w:window.MOTOR_POOL.w,d:window.MOTOR_POOL.d,y:window.MOTOR_POOL.y,blend:40}]);
window.createMotorPool=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,M=window.MOTOR_POOL,y0=M.y;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
var asphalt=new T.MeshStandardMaterial({color:lin(0x3a3d44),roughness:1}),paint=new T.MeshStandardMaterial({color:lin(0xf2e9c8),roughness:.8}),dark=K.mat(0x1d2a3a),steel=K.mat(0x727e8c,{metalness:.5,roughness:.4});
K.box('Motor pool apron',[M.w,.12,M.d],[M.x,y0+.02,M.z],asphalt).receiveShadow=true;
var marks=[];M.bays.forEach(function(b){var isHeli=/heli|gunship/i.test(b.key),w=b.w,d=b.d;
  marks.push({x:b.x-w/2,y:y0+.1,z:b.z,sx:.18,sy:.02,sz:d});marks.push({x:b.x+w/2,y:y0+.1,z:b.z,sx:.18,sy:.02,sz:d});marks.push({x:b.x,y:y0+.1,z:b.z-d/2,sx:w,sy:.02,sz:.18});marks.push({x:b.x,y:y0+.1,z:b.z+d/2,sx:w,sy:.02,sz:.18});
  if(isHeli){marks.push({x:b.x-1.6,y:y0+.1,z:b.z,sx:.5,sy:.02,sz:4.5});marks.push({x:b.x+1.6,y:y0+.1,z:b.z,sx:.5,sy:.02,sz:4.5});marks.push({x:b.x,y:y0+.1,z:b.z,sx:2.8,sy:.02,sz:.5});}
  window.createHarborSign(c,b.label,b.x,b.z-d/2-1.5,{width:2.6});});
// lane lines between the rows and a kerb all round
for(var lz of [M.z-47,M.z-24,M.z,M.z+25,M.z+51])marks.push({x:M.x,y:y0+.1,z:lz,sx:M.w-8,sy:.02,sz:.25});
[[M.x-M.w/2,M.z,.6,M.d],[M.x+M.w/2,M.z,.6,M.d],[M.x,M.z-M.d/2,M.w,.6],[M.x,M.z+M.d/2,M.w,.6]].forEach(function(q){K.box('Pool kerb',[q[2],.35,q[3]],[q[0],y0+.17,q[1]],K.mat(0xb9b4a8));});
K.instanced('Motor pool markings',new T.BoxGeometry(1,1,1),paint,marks);
[[M.x-M.w/2+1,M.z-M.d/2+1],[M.x+M.w/2-1,M.z-M.d/2+1],[M.x-M.w/2+1,M.z+M.d/2-1],[M.x+M.w/2-1,M.z+M.d/2-1]].forEach(function(q){K.box('Pool lamp post',[.22,6,.22],[q[0],y0+3,q[1]],dark);K.box('Pool lamp',[.9,.3,.9],[q[0],y0+6.1,q[1]],new T.MeshStandardMaterial({color:0xfff2d0,emissive:0xffe0a0,emissiveIntensity:1.2}));});
var board={x:M.x-M.w/2+3,z:M.z};K.box('Fleet board post',[.3,2.2,.3],[board.x,y0+1.1,board.z],dark);K.box('Fleet board',[.12,1.1,1.8],[board.x+.2,y0+2.3,board.z],steel);K.box('Fleet board screen',[.06,.8,1.5],[board.x+.3,y0+2.3,board.z],new T.MeshStandardMaterial({color:0x6fe0ff,emissive:0x2fa8ff,emissiveIntensity:1.1}));
c.colliders.push({x1:board.x-.3,x2:board.x+.3,y1:y0,y2:y0+2.9,z1:board.z-.9,z2:board.z+.9});
window.createHarborSign(c,'THE GINORMOUS MOTOR POOL · a bay for every vehicle with wheels or rotors · E at the fleet board gathers the unlocked ones',board.x,board.z+4,{width:7});
var introShown=false;
function park(v,b){if(!v||v.locked||P.vehicle===v)return false;var g=v.obj.group,y=c.terrainH(b.x,b.z);g.position.set(b.x,y+(v.kind==='plane'?.04:v.kind==='helicopter'?.12:0),b.z);v.theta=b.theta;g.rotation.set(0,b.theta,0);v.v=0;v.throttle=0;
  if(v.kind==='plane'){v.pitch=0;v.roll=0;v.grounded=true;v.heave=0;v.pitchRate=0;if(v.obj.animate)v.obj.animate(v,.1,0,0,-.04);}
  if(v.kind==='helicopter'){v.vertical=0;v.grounded=true;}if(v.kind==='motorcycle'){v.airborne=false;v.vy=0;v.springV=0;v.springOffset=0;}return true;}
function gather(){var got=[],locked=[],missing=[];M.bays.forEach(function(b){var v=c.V[b.key];if(!v){missing.push(b.label);return;}if(v.locked){locked.push(v.name||b.label);return;}if(park(v,b))got.push(v.name||b.label);});
  c.chime();c.message('🚗 Fleet gathered: '+(got.length?got.join(', '):'nothing new')+(locked.length?' · still locked: '+locked.join(', '):'')+'. Boats and ships stay on the water — they have no wheels.',5200);return got.length;}
function nearBoard(){return P.mode==='foot'&&Math.hypot(P.x-board.x,P.z-board.z)<3.2&&Math.abs(P.y-y0)<3;}
function action(){return nearBoard()?{text:'E · Gather the fleet at the motor pool',run:gather}:null;}
function inPool(){return Math.abs(P.x-M.x)<M.w/2+10&&Math.abs(P.z-M.z)<M.d/2+10;}
function hud(){if(!inPool())return false;var a=action(),el=document.getElementById('interaction');document.getElementById('journey-title').textContent='Motor pool';var n=M.bays.filter(function(b){var v=c.V[b.key];return v&&!v.locked;}).length;document.getElementById('bearing-label').textContent=n+' of '+M.bays.length+' bays unlocked · the fleet board by the house gathers them';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:c.freePrompt();el.hidden=!el.textContent;return true;}
function update(dt){if(!introShown&&inPool()&&P.mode==='foot'){introShown=true;c.message('The ginormous motor pool: a bay for every single vehicle with wheels or rotors — cars, bikes, helicopters, planes, the Blackbirds and the airliners. Press E at the fleet board to bring the unlocked ones here.',6000);}}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},gather:gather,park:park,board:board,bays:M.bays};
};

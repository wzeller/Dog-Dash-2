/* Power-ups: eight glowing cores hidden in secret corners of the world. Each one you find is a permanent special power: pick it with [ and ],
   fire it with P, and it recharges after use. */
window.createPowerUps=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,V=window.VERDANT,B=V.burrow,D=window.DEATH_TRAP,MI=window.MAMMOTH_ISLE,CI=window.COLOSSUS_ISLE,AR=window.ARCADE,H=c.HOME;
var POWERS=[
 {id:'dash',name:'Dash Boots',icon:'🏃',color:0xffd23c,dur:90,cool:180,hint:'at the foot of the waterfall on Verdant Isle, behind the curtain of water',text:'Sprint twice as fast for 90 seconds.',x:V.river[0][0]+9,z:V.river[0][1]+1},
 {id:'shield',name:'Star Shield',icon:'🛡',color:0x7fd0ff,dur:60,cool:240,hint:'on the roof of our house',text:'Nothing can hurt you for 60 seconds.',x:H.x-2,z:H.z,roof:true},
 {id:'ghost',name:'Ghost Walk',icon:'👻',color:0xc191ff,dur:90,cool:180,hint:'deep in the pyramid corridor on Death Trap Island',text:'Every creature loses sight of you for 90 seconds.',x:D.x+3,z:D.z+9,y:8},
 {id:'mega',name:'Mega Blast',icon:'💥',color:0xff6a30,dur:90,cool:180,hint:'behind the nest in Godzilla’s den',text:'Blasters and bombs hit three times as hard for 90 seconds.',x:B.x+16,z:B.z+4,y:B.y-B.depth},
 {id:'water',name:'Water Walk',icon:'🌊',color:0x40e0ff,dur:90,cool:180,hint:'at the far tip of Arcade Isle',text:'Walk on the sea for 90 seconds.',x:AR.isle.x-12,z:AR.isle.z-94},
 {id:'eagle',name:'Eagle Eye',icon:'🔭',color:0x9fffc0,dur:60,cool:120,hint:'in the underground house on Mammoth Isle',text:'Beacons mark every power-up you have not found yet, for 60 seconds.',x:MI.bunker.x1+5,z:MI.bunker.z1+1.5,y:MI.y-MI.bunker.depth},
 {id:'heart',name:'Heart Burst',icon:'❤️',color:0xff5a7a,dur:60,cool:240,hint:'in the middle of the Sky Temple on Colossus Isle',text:'Every heart restored, and one more every ten seconds for a minute.',x:CI.temple.x,z:CI.temple.z,y:CI.mesa.y},
 {id:'stomp',name:'Titan Stomp',icon:'🦶',color:0xffb060,dur:60,cool:180,hint:'at the back of the home-base hangar',text:'Your footsteps flatten whatever you walk through for 60 seconds.',x:34,z:-50,y:6}
];
var found={},active={},ready={},selected=0,beacons=[],regenT=0,stompT=0,hintShown={};
var cores=POWERS.map(function(p){var g=new T.Group();var y=p.roof?(c.platformY?c.platformY(p.x,p.z,60):0):p.y!==undefined?p.y:c.terrainH(p.x,p.z);g.position.set(p.x,y,p.z);
  var core=new T.Mesh(new T.OctahedronGeometry(.42),new T.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:1.4,metalness:.4,roughness:.25}));core.position.y=1.1;g.add(core);
  var ring=new T.Mesh(new T.TorusGeometry(.7,.05,8,28),new T.MeshBasicMaterial({color:p.color}));ring.position.y=1.1;ring.rotation.x=Math.PI/2;g.add(ring);
  var ped=new T.Mesh(new T.CylinderGeometry(.5,.6,.3,12),K.mat(0x1d2a3a));ped.position.y=.15;g.add(ped);
  var beacon=new T.Mesh(new T.CylinderGeometry(.4,.4,80,8,1,true),new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide}));beacon.position.y=41;beacon.visible=false;g.add(beacon);
  c.scene.add(g);return {p:p,group:g,core:core,ring:ring,beacon:beacon};});
var hud=document.createElement('div');hud.id='power-hud';hud.hidden=true;hud.style.cssText='position:fixed;right:18px;top:118px;padding:8px 12px;border:1px solid #ffd27a80;border-radius:10px;background:#102d32de;color:#ffe9b0;font:12px "Instrument Sans",sans-serif;pointer-events:none;z-index:20;max-width:280px;text-align:right';document.body.appendChild(hud);
function owned(){return POWERS.filter(function(p){return found[p.id];});}
function current(){var o=owned();if(!o.length)return null;selected=((selected%o.length)+o.length)%o.length;return o[selected];}
function activate(){var p=current();if(!p)return false;var now=c.clock();if(active[p.id]>now){c.message(p.icon+' '+p.name+' is already running.',1200);return false;}if(ready[p.id]>now){c.message(p.icon+' '+p.name+' recharges in '+Math.ceil(ready[p.id]-now)+' s.',1500);return false;}
  active[p.id]=now+p.dur;ready[p.id]=now+p.dur+p.cool;c.chime();c.message(p.icon+' '+p.name.toUpperCase()+'! '+p.text,3200);
  if(p.id==='heart'){c.heal(5);regenT=now+10;}if(p.id==='eagle')cores.forEach(function(k){k.beacon.visible=!found[k.p.id];});return true;}
function is(id){return active[id]>c.clock();}
// Hooks into the shared rules: speed, damage, stealth, blaster power, and a platform that is the sea surface while Water Walk runs.
var baseDamage=c.damage;c.damage=function(a,s,why){if(is('shield')){c.message('🛡 The Star Shield takes it.',700);return false;}return baseDamage(a,s,why);};
var baseStealth=c.stealth||function(){return false;};c.stealth=function(){return is('ghost')||baseStealth();};
var basePower=c.power||function(){return 1;};c.power=function(){return is('mega')?3:basePower();};
c.platforms.push({x1:-1e9,x2:1e9,z1:-1e9,z2:1e9,yAt:function(x,z){return is('water')&&c.terrainH(x,z)<0?c.waveH(x,z,c.clock())+.12:-1e9;}});
c.powerSpeed=function(){return is('dash')?2:1;};
window.addEventListener('keydown',function(e){if(e.repeat||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.code==='KeyP')activate();if(e.code==='BracketLeft'){selected--;drawHUD();}if(e.code==='BracketRight'){selected++;drawHUD();}});
function drawHUD(){var o=owned();hud.hidden=!o.length;if(!o.length)return;var now=c.clock(),cur=current();hud.innerHTML='<b>Powers '+o.length+'/'+POWERS.length+'</b> · [ ] pick · P use<br>'+o.map(function(p){var st=active[p.id]>now?'<span style="color:#9bffd0">'+Math.ceil(active[p.id]-now)+' s</span>':ready[p.id]>now?'<span style="opacity:.6">'+Math.ceil(ready[p.id]-now)+' s</span>':'<span style="color:#ffd27a">ready</span>';return (p===cur?'▶ ':'')+p.icon+' '+p.name+' '+st;}).join('<br>');}
function update(dt){var now=c.clock();cores.forEach(function(k,i){var p=k.p;k.group.visible=!found[p.id];if(found[p.id])return;k.core.rotation.y+=dt*1.6;k.core.position.y=1.1+Math.sin(now*2+i)*.12;k.ring.rotation.z+=dt;
    if(P.mode==='foot'&&Math.hypot(P.x-k.group.position.x,P.z-k.group.position.z)<1.7&&Math.abs(P.y-k.group.position.y)<2.5){found[p.id]=true;selected=owned().length-1;c.chime();c.message(p.icon+' POWER-UP: '+p.name.toUpperCase()+'! '+p.text+' Press P to use it, [ and ] to pick a power.',6000);}
    else if(!hintShown[p.id]&&P.mode==='foot'&&Math.hypot(P.x-k.group.position.x,P.z-k.group.position.z)<22){hintShown[p.id]=true;c.message('Something glows nearby… a hidden power-up?',2500);}});
  if(is('heart')&&now>regenT){regenT=now+10;c.heal(1);}
  if(is('stomp')&&P.mode==='foot'&&P.moving&&now>stompT){stompT=now+.4;if(c.demolish)c.demolish({x:P.x,y:P.y,z:P.z},3);}
  if(!is('eagle'))cores.forEach(function(k){k.beacon.visible=false;});
  drawHUD();}
return {update:update,activate:activate,is:is,reset:function(){Object.keys(active).forEach(function(k){delete active[k];});Object.keys(ready).forEach(function(k){delete ready[k];});},powers:POWERS,cores:cores,found:found,select:function(i){selected=i;},save:function(){return {found:Object.keys(found).filter(function(k){return found[k];})};},restore:function(s){if(!s||!Array.isArray(s.found))return;s.found.forEach(function(k){if(POWERS.some(function(p){return p.id===k;}))found[k]=true;});},hints:function(){return POWERS.filter(function(p){return !found[p.id];}).map(function(p){return p.name+' — '+p.hint;});}};
};

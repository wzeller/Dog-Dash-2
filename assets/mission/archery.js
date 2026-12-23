/* The archery range — dictated through the bug box from a helicopter over Pebble Heights: "can there be a target practice with bow
   and arrows". In the park's east end: a shooting line with a bow rack (E takes the bow — it uses Thornwall's weapon system, so it
   works anywhere once you carry it), five straw targets from 12 to 60 metres, and a scoreboard. Click or F looses an arrow that
   arcs with gravity and sticks where it lands; rings score 10 / 5 / 2. Arrows also hurt whatever they hit — spiders, lizards,
   dragons, gnardogs. */
window.createArchery=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,C=window.MEGA_CITY,Y=C.y,PK={x1:C.x-C.w/2+20,x2:C.river.x-C.river.w/2-30,z1:C.streets[C.streets.length-1]+C.roadW/2+4,z2:C.z+C.d/2-10};
var LINE={x:PK.x2-70,z:PK.z1+18},targets=[],arrows=[],score={points:0,hits:0,shots:0,best:0},scoreSign=null,lastShot=0;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.85},o||{}));}
var straw=mat(0xd9c070),wood=mat(0x7a5a3a),white=mat(0xf2efe6),red=mat(0xc8322a),blue=mat(0x2a5fc4),gold=mat(0xf0c030),iron=mat(0x2b2d31,{metalness:.6,roughness:.45});
// the shooting line: a boardwalk strip, the bow rack, a sign
K.box('Shooting line',[4,.1,8],[LINE.x,Y+.05,LINE.z],wood);K.box('Bow rack',[.3,1.8,2.4],[LINE.x-1.6,Y+.9,LINE.z],wood);c.colliders.push({x1:LINE.x-1.8,x2:LINE.x-1.4,y1:Y,y2:Y+1.9,z1:LINE.z-1.2,z2:LINE.z+1.2});
for(var k=0;k<3;k++){var bow=new T.Mesh(new T.TorusGeometry(.5,.035,6,14,Math.PI),wood);bow.rotation.z=-Math.PI/2;bow.rotation.y=Math.PI/2;bow.position.set(LINE.x-1.4,Y+1.0,LINE.z-.8+k*.8);c.scene.add(bow);K.box('Bow string',[.01,1.0,.01],[LINE.x-1.4,Y+1.0,LINE.z-.8+k*.8],white);}
var rack={x:LINE.x-.6,z:LINE.z};
// five straw targets down the lane, each a disc with rings on a stand
[12,22,34,46,60].forEach(function(d,i){var x=LINE.x+d,z=LINE.z,g=new T.Group();g.position.set(x,Y,z);c.scene.add(g);K.box('Target stand',[.2,1.6,.2],[0,.8,-.5],wood,g);K.box('Target stand',[.2,1.6,.2],[0,.8,.5],wood,g);
  [[.95,straw],[.75,white],[.55,blue],[.35,red],[.16,gold]].forEach(function(r,j){var disc=new T.Mesh(new T.CylinderGeometry(r[0],r[0],.12,24),r[1]);disc.rotation.z=Math.PI/2;disc.position.set(-.02*j,1.7,0);g.add(disc);});
  c.colliders.push({x1:x-.1,x2:x+.1,y1:Y,y2:Y+2.7,z1:z-1,z2:z+1});targets.push({x:x,y:Y+1.7,z:z,dist:d,g:g,hits:0});K.box('Range marker',[.3,.6,.3],[x,Y+.3,z-2.2],white);K.box('Range number',[.02,.3,.3],[x-.16,Y+.5,z-2.2],red);});
window.createHarborSign&&window.createHarborSign(c,'ARCHERY RANGE · E at the rack takes the bow · click or F looses an arrow (it drops with distance — aim high for the far targets) · gold 10 · red 5 · blue 2',LINE.x-4,LINE.z+5,{width:3.4});
scoreSign=window.createHarborSign&&window.createHarborSign(c,'SCORE 0 · 0 hits of 0 arrows',LINE.x-4,LINE.z-5,{width:2.4});
for(var i=0;i<12;i++){var a=new T.Group();var shaft=new T.Mesh(new T.CylinderGeometry(.025,.025,1.0,6),wood);shaft.rotation.x=Math.PI/2;a.add(shaft);var tip=new T.Mesh(new T.ConeGeometry(.05,.18,6),iron);tip.rotation.x=Math.PI/2;tip.position.z=.55;a.add(tip);K.box('Fletching',[.14,.02,.16],[0,0,-.42],red,a);K.box('Fletching',[.02,.14,.16],[0,0,-.42],white,a);a.visible=false;c.scene.add(a);arrows.push({g:a,live:false,stuck:0,vel:new T.Vector3(),life:0});}
function hold(){return c.holdRef&&c.holdRef();}
function loose(origin,aim){var ar=arrows.find(function(q){return !q.live&&q.stuck<=0;})||arrows.find(function(q){return !q.live;});if(!ar)return true;ar.live=true;ar.stuck=0;ar.life=5;ar.g.visible=true;ar.g.position.set(origin.x+aim.x*.8,origin.y,origin.z+aim.z*.8);ar.vel.set(aim.x*46,aim.y*46+1.5,aim.z*46);ar.g.lookAt(ar.g.position.clone().add(ar.vel));score.shots++;lastShot=c.clock();if(c.sfxShot)c.sfxShot();return true;}
function ring(d){return d<.16?10:d<.35?5:d<.55?2:d<.95?1:0;}
function update(dt){arrows.forEach(function(ar){if(ar.stuck>0){ar.stuck-=dt;if(ar.stuck<=0)ar.g.visible=false;return;}if(!ar.live)return;ar.vel.y-=14*dt;var p=ar.g.position,prev=p.clone();p.addScaledVector(ar.vel,dt);ar.g.lookAt(p.clone().add(ar.vel));ar.life-=dt;
    // a target? the plane x = target.x between the old and new positions, inside the disc
    for(var i=0;i<targets.length;i++){var t=targets[i];if((prev.x-t.x)*(p.x-t.x)<=0&&Math.abs(prev.x-p.x)>1e-6){var u=(t.x-prev.x)/(p.x-prev.x),hy=prev.y+(p.y-prev.y)*u,hz=prev.z+(p.z-prev.z)*u,d=Math.hypot(hy-t.y,hz-t.z);if(d<.95){var pts=ring(d);score.points+=pts;score.hits++;t.hits++;if(pts>score.best)score.best=pts;p.set(t.x-.1,hy,hz);ar.live=false;ar.stuck=8;c.message(pts===10?'🎯 GOLD! 10 points':pts===5?'🔴 Red — 5 points':pts===2?'🔵 Blue — 2 points':'Edge of the straw — 1 point',1400);c.chime();refresh();return;}}}
    var g=Math.max(c.terrainH(p.x,p.z),0);var W=c.wildRef&&c.wildRef();if(W){for(var k=0;k<W.creatures.length;k++){var e=W.creatures[k];if(e.dead)continue;var q=e.group.position;if(Math.hypot(q.x-p.x,q.z-p.z)<1.1*e.baseScale+.6&&Math.abs(q.y+e.baseScale*.6-p.y)<1.6*e.baseScale+.8){W.hurt(e,2);ar.live=false;ar.g.visible=false;c.message('🏹 Hit!',600);return;}}}
    if(p.y<=g+.05||ar.life<=0||c.collide({x:p.x,z:p.z},.1,p.y-.1,p.y+.1)){ar.live=false;ar.stuck=6;if(p.y<=g+.05)p.y=g+.05;c.bomb({x:p.x,y:p.y,z:p.z},1,{quiet:true});if(window.hitGnardogs)window.hitGnardogs({x:p.x,y:p.y,z:p.z},1.5,2);}});}
function refresh(){if(!window.createHarborSign)return;if(scoreSign)c.scene.remove(scoreSign);scoreSign=window.createHarborSign(c,'SCORE '+score.points+' · '+score.hits+' hits of '+score.shots+' arrows'+(score.best?' · best '+score.best:''),LINE.x-4,LINE.z-5,{width:2.4});}
function near(x,z,r){return Math.hypot(P.x-x,P.z-z)<r&&Math.abs(P.y-Y)<3;}
function action(){if(P.mode!=='foot')return null;var H=hold();if(!H)return null;if(near(rack.x,rack.z,2.6))return {text:H.weapon()==='bow'?'E · Put the bow back':'E · Take a bow from the rack',run:function(){if(H.weapon()==='bow'){H.arm(null);c.message('Bow back on the rack.',900);}else{H.arm('bow');c.message('🏹 Bow in hand — click or F looses an arrow. Aim a little high for the far targets.',3500);c.chime();}}};return null;}
function hud(){if(Math.hypot(P.x-LINE.x,P.z-LINE.z)>80)return false;var fm=document.getElementById('friend-mood');if(fm)fm.textContent='🏹 Archery range · score '+score.points+' · '+score.hits+'/'+score.shots+(score.best?' · best '+score.best:'');var a=action();if(a){var el=document.getElementById('interaction');el.textContent=a.text;el.style.display='block';return true;}return false;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},loose:loose,targets:targets,arrows:arrows,score:score,line:LINE,rack:rack,
  save:function(){return {points:score.points,hits:score.hits,shots:score.shots,best:score.best};},restore:function(s){if(!s)return;score.points=s.points||0;score.hits=s.hits||0;score.shots=s.shots||0;score.best=s.best||0;refresh();}};
};

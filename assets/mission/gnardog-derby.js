/* Gnardog Derby: a racetrack in Gnardog Reach where Gnardogs race each other, plus a Gnardog-sized motor pool. */
window.GNARDOG_DERBY={x:-880,z:-690,w:190,d:130,y:66,blend:45};
window.createGnardogDerby=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,D=window.GNARDOG_DERBY,y0=D.y,state='idle',pick=0,racers=[],wins=0,races=0,winner=-1,countdown=0;
var track=K.mat(0x9a6a4a,{roughness:1}),rail=K.mat(0xf3ead6),stand=K.mat(0x6d5a48),dark=K.mat(0x1d2a3a),gold=K.mat(0xf1c15e,{metalness:.5,roughness:.35});
function box(name,x,y,z,w,h,d,m,solidToo){var o=K.box(name,[w,h,d],[x,y,z],m);if(solidToo)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
// Oval centreline: two 90 m straights joined by 25 m semicircles; t runs 0..1 around a lap.
var L=90,Rr=25,per=2*L+2*Math.PI*Rr;
function at(t){var s=((t%1)+1)%1*per;if(s<L)return {x:D.x-L/2+s,z:D.z+Rr,a:0};s-=L;if(s<Math.PI*Rr){var a=s/Rr;return {x:D.x+L/2+Math.sin(a)*Rr,z:D.z+Math.cos(a)*Rr,a:a};}s-=Math.PI*Rr;if(s<L)return {x:D.x+L/2-s,z:D.z-Rr,a:Math.PI};s-=L;var a2=s/Rr;return {x:D.x-L/2-Math.sin(a2)*Rr,z:D.z-Math.cos(a2)*Rr,a:Math.PI+a2};}
var segs=[];for(var i=0;i<56;i++){var p=at(i/56),q=at((i+1)/56);segs.push({x:(p.x+q.x)/2,y:y0+.06,z:(p.z+q.z)/2,ry:Math.atan2(-(q.z-p.z),q.x-p.x),sx:Math.hypot(q.x-p.x,q.z-p.z)+.4,sy:.12,sz:12});}
K.instanced('Derby track',new T.BoxGeometry(1,1,1),track,segs);
var posts=[];for(var i=0;i<56;i++){var p=at(i/56),q=at((i+1)/56),nx=-(q.z-p.z),nz=q.x-p.x,n=Math.hypot(nx,nz);posts.push({x:p.x+nx/n*6.6,y:y0+.6,z:p.z+nz/n*6.6});posts.push({x:p.x-nx/n*6.6,y:y0+.6,z:p.z-nz/n*6.6});}
K.instanced('Track rail posts',new T.BoxGeometry(.3,1.2,.3),rail,posts);
box('Infield lawn',D.x,y0+.02,D.z,L+2,.04,2*Rr-14,K.mat(0x4f9a5a));
[0,1,2].forEach(function(r){box('Grandstand tier',D.x,y0+1+r*1.6,D.z+Rr+14+r*3,60,2+r*1.6,3,stand,true);});box('Grandstand canopy',D.x,y0+9,D.z+Rr+18,64,.4,14,dark);[-31,31].forEach(function(x){box('Canopy post',D.x+x,y0+4.5,D.z+Rr+24,.5,9,.5,dark,true);});
var gate=box('Starting gate',D.x-L/2,y0+5,D.z+Rr,.6,.4,14,rail);[-7,7].forEach(function(z){box('Gate post',D.x-L/2,y0+2.5,D.z+Rr+z,.5,5,.5,rail,true);});
box('Finish banner',D.x-L/2,y0+5.6,D.z+Rr,.2,1.2,14,gold);
box('Derby booth',D.x-40,y0+1.8,D.z+Rr+11,4,3.6,3,stand,true);box('Booth counter',D.x-40,y0+1.1,D.z+Rr+9.2,4.2,.15,.8,gold);
window.createHarborSign(c,'Gnardog Derby · Pick a winner at the booth',D.x-40,D.z+Rr+14,{width:6});
box('Starter’s stand',D.x-L/2-9,y0+.5,D.z+Rr+10.5,2.4,1,2.4,stand,true);box('Starter’s bell',D.x-L/2-9,y0+1.3,D.z+Rr+10.5,.6,.6,.6,gold);window.createHarborSign(c,'Starter’s stand · E starts the race',D.x-L/2-9,D.z+Rr+13.5,{width:5});
var names=['Rusty','Comet','Biscuit Jr','Thunder','Pebbles','Moonpaw'],colors=[[0x9a4a2a,0x4a2015],[0x4e5661,0x24282f],[0xd6ad74,0x7a5a30],[0x2c2c3c,0x141420],[0xc98a5a,0x6a4020],[0x6a6a8a,0x33334a]];
names.forEach(function(n,i){var d=c.buildGnardog({color:colors[i][0],dark:colors[i][1],scale:.5,light:false});d.group.name='Racer '+n;c.scene.add(d.group);d.eyeMat.emissiveIntensity=.3;racers.push({dog:d,t:0,lane:i,speed:0,name:n,finished:false});});
function lanePos(r,t){var p=at(t),q=at(t+.002),nx=-(q.z-p.z),nz=q.x-p.x,n=Math.hypot(nx,nz)||1,off=-4.5+r.lane*1.8;return {x:p.x+nx/n*off,z:p.z+nz/n*off,ry:Math.atan2(-(q.z-p.z),q.x-p.x)};}
function place(r){var p=lanePos(r,r.t);r.dog.group.position.set(p.x,y0,p.z);r.dog.group.rotation.y=p.ry;}
function lineUp(){racers.forEach(function(r){r.t=0;r.finished=false;r.speed=0;place(r);});}
lineUp();
// Gnardog-sized copies of the ranger vehicles wait in the motor pool beside the track.
function giant(v,x,z,y,scale){if(!v)return;var g=v.obj.group.clone();K.unlit(g);g.traverse(function(o){if(o.isLight)o.parent.remove(o);});g.position.set(x,y===undefined?c.terrainH(x,z):y,z);g.rotation.set(0,Math.PI/2,0);g.scale.multiplyScalar(scale);c.scene.add(g);return g;}
var pool=[];function buildPool(){if(pool.length)return;pool.push(giant(c.V.buggy,D.x-80,D.z-52,undefined,2.4),giant(c.V.motorcycle,D.x-62,D.z-52,undefined,2.4),giant(c.V.rover,D.x-30,D.z-52,undefined,2.2),giant(c.V.plane,D.x+30,D.z-52,undefined,2.2),giant(c.V.helicopter,D.x+75,D.z-50,undefined,2.2),giant(c.V.boat,-772,-330,.6,2.4));}
window.createHarborSign(c,'Gnardog motor pool · Gnardog-sized planes, cars, bikes, rovers',D.x-30,D.z-60,{width:8});
function nearby(){return Math.abs(P.x-D.x)<130&&Math.abs(P.z-D.z)<110;}
function action(){if(P.mode!=='foot'||!nearby())return null;
  if(near(D.x-40,D.z+Rr+8,4))return {text:state==='racing'?'E · Cheer':pick?'E · Pick the next Gnardog ('+names[pick-1]+' picked)':'E · Pick a Gnardog to win',run:function(){if(state==='racing'){c.message('Go '+(pick?names[pick-1]:'everyone')+'!',1500);return;}pick=pick%6+1;c.message('You picked #'+pick+' '+names[pick-1]+'. Start the race at the gate.',3500);}};
  if(near(D.x-L/2-9,D.z+Rr+10.5,3.6))return {text:state==='racing'?'E · Race in progress':'E · Start the race',run:function(){if(state==='racing')return;lineUp();winner=-1;state='racing';countdown=3;races++;racers.forEach(function(r){r.speed=9.5+Math.random()*2.2;r.wobble=Math.random()*6;});c.message('Racers to the gate… '+(pick?'You backed '+names[pick-1]+'.':'Pick a Gnardog at the booth for a reward.')+' Two laps!',4000);}};
  return null;}
function update(dt){if(!c.V.buggy||!nearby()){if(state==='racing')step(dt);return;}buildPool();step(dt);}
function step(dt){if(state!=='racing')return;if(countdown>0){countdown-=dt;if(countdown<=0)c.message('GO!',1200);return;}
  racers.forEach(function(r){if(r.finished)return;var v=r.speed+Math.sin(c.clock()*1.7+r.wobble)*1.4;r.t+=v/per*dt;place(r);r.dog.legs.forEach(function(l){l.hip.rotation.z=Math.sin(c.clock()*9+l.phase)*.6;l.knee.rotation.z=Math.max(0,Math.sin(c.clock()*9+l.phase+1))*.5;});r.dog.tail.rotation.x=Math.sin(c.clock()*6)*.3;
    if(r.t>=2){r.finished=true;if(winner<0){winner=r.lane;state='done';c.chime();var won=pick===r.lane+1;if(won)wins++;c.message(r.name+' wins the derby!'+(won?' Your pick came in — have a heart on the house.':pick?' Better luck next time.':''),5000);if(won)c.heal(2);}}});
  if(state==='done'){racers.forEach(function(r){if(!r.finished){r.t+=r.speed/per*dt;place(r);}});}}
function hud(){if(!nearby())return false;var a=action(),el=document.getElementById('interaction');document.getElementById('journey-title').textContent='Gnardog Derby';document.getElementById('bearing-label').textContent=state==='racing'?(countdown>0?'On your marks…':'Racing! Two laps around the oval'):state==='done'?names[winner]+' won the last race · E at the gate runs another':'Pick a Gnardog at the booth, then start the race at the gate';document.getElementById('friend-mood').textContent=races+' races · '+wins+' winning picks · '+(pick?'Backing '+names[pick-1]:'No pick yet');document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?'E · Get out to visit the derby':c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},nearby:nearby,state:function(){return state;},racers:racers,pick:function(){return pick;},save:function(){return {wins:wins,races:races};},restore:function(s){if(!s)return;wins=Math.max(0,Number(s.wins)||0);races=Math.max(0,Number(s.races)||0);},reset:function(){state='idle';winner=-1;lineUp();}};
};

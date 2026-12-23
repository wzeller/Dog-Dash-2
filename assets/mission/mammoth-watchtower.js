/* The ginormous watchtower — dictated through the bug box: "a ginormous watchtower here with a little building on top with beds, and a
   ramp for a car and a motorcycle to go up, and a garage, and a ramp for us to go up with railings." A 96 m shelf cut into the Mammoth
   mountain at 90 m, a 40 m tower in the middle, a railed switchback ramp winding up three of its sides (cars, bikes and feet all use
   it), a garage at the foot, and on the top deck a cabin with four bunks, a table, a lamp and windows, plus a searchlight, a flag and
   a railed lookout all round. A road climbs to the shelf from the ring road. */
window.WATCHTOWER={x:-1900,z:150,y:90,shelf:96,core:16,height:40,deck:40,ramp:{w:7,rise:10},garage:{x:-1884,z:110,w:16,d:11,h:5},cabin:{w:20,d:14,h:5}};
(function(){var W=window.WATCHTOWER,M=window.MAMMOTH_ISLE;if(M){M.watch=W;M.roads.push([[-1760,260,24],[-1812,236,42],[-1850,218,62],[-1880,204,80],[-1898,196,90]]);}
  // the switchback: four legs around a 60 m square, each rising 10 m; a leg is {a,b} in world coords with y0→y1
  // three legs (south, east, north) so the top landing is not stacked over the ramp's foot; each rises a third of the tower
  var s=30,x=W.x,z=W.z,y=W.y,r=W.height/3;W.ramp.rise=r;W.legs=[{a:[x-s,z-s],b:[x+s,z-s],y0:y,y1:y+r},{a:[x+s,z-s],b:[x+s,z+s],y0:y+r,y1:y+2*r},{a:[x+s,z+s],b:[x-s,z+s],y0:y+2*r,y1:y+3*r}];
  window.MONORAIL&&window.MONORAIL.stations.push({id:'watchtower',name:'The Watchtower',x:W.x-40,z:W.z-40});})();
window.createMammothWatchtower=function(c){
'use strict';
var T=c.THREE,P=c.P,K=c.kit,W=window.WATCHTOWER,y0=W.y,introShown=false;
function lin(h){return new T.Color(h).convertSRGBToLinear();}
function mat(h,o){return new T.MeshStandardMaterial(Object.assign({color:lin(h),roughness:.8},o||{}));}
function box(name,x,y,z,w,h,d,m,parent,hard){var o=K.box(name,[w,h,d],[x,y,z],m,parent);if(hard)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return o;}
function near(x,z,r){return P.mode==='foot'&&Math.hypot(P.x-x,P.z-z)<r;}
var steel=mat(0x6f7884,{metalness:.6,roughness:.45}),dark=mat(0x2a2d33),concrete=mat(0x9a948a),wood=mat(0x6a4a30),rail=mat(0xd9a24a,{metalness:.5,roughness:.4}),lampMat=new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xfff2c0,emissiveIntensity:1.4}),glass=new T.MeshStandardMaterial({color:lin(0xbfe6ff),transparent:true,opacity:.4,emissive:0x2a4a60,emissiveIntensity:.4,side:T.DoubleSide}),red=mat(0xb02020);
var top=y0+W.height,half=W.deck/2;
// ── The tower core and the top deck ──
box('Watchtower core',W.x,y0+W.height/2,W.z,W.core,W.height,W.core,concrete,null,true);for(var i=0;i<8;i++)box('Core band',W.x,y0+5+i*5,W.z,W.core+.4,.4,W.core+.4,dark);
[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){box('Tower leg',W.x+q[0]*(half-1.5),y0+W.height/2,W.z+q[1]*(half-1.5),1.2,W.height,1.2,steel,null,true);for(var i=1;i<4;i++)box('Leg brace',W.x+q[0]*(half-1.5),y0+i*10,W.z+q[1]*(half-1.5),2,.3,2,steel);});
box('Top deck',W.x,top+.15,W.z,W.deck,.3,W.deck,steel);c.platforms.push({x1:W.x-half,x2:W.x+half,z1:W.z-half,z2:W.z+half,yAt:function(){return top+.3;}});
// lookout railing all round the deck, with a gap where the ramp arrives (south-west corner)
[[0,-1],[0,1],[1,0],[-1,0]].forEach(function(s){var along=s[0]===0;var rx=W.x+s[0]*half,rz=W.z+s[1]*half;if(s[0]===-1){box('Deck rail',rx,top+1.2,W.z-5,.2,1.2,W.deck-10,rail,null,true);}else if(s[1]===1){box('Deck rail',W.x+4,top+1.2,rz,W.deck-8,1.2,.2,rail,null,true);}else box('Deck rail',rx,top+1.2,rz,along?W.deck:.2,1.2,along?.2:W.deck,rail,null,true);});
// the bridge from the ramp's top landing (north-west corner) onto the deck
// the pad from the top landing to the deck lies just south of the last leg (the leg is still climbing beside it), so turn south off the landing, then east
var bridgeRect={x1:W.x-35,x2:W.x-half+6,z1:W.z+half-4,z2:W.z+30-W.ramp.w/2-.1};box('Deck bridge',(bridgeRect.x1+bridgeRect.x2)/2,top+.15,(bridgeRect.z1+bridgeRect.z2)/2,bridgeRect.x2-bridgeRect.x1,.3,bridgeRect.z2-bridgeRect.z1,steel);c.platforms.push({x1:bridgeRect.x1,x2:bridgeRect.x2,z1:bridgeRect.z1,z2:bridgeRect.z2,yAt:function(){return top+.3;}});box('Bridge rail',bridgeRect.x1,top+1.2,(bridgeRect.z1+bridgeRect.z2)/2,.2,1.2,bridgeRect.z2-bridgeRect.z1,rail,null,true);box('Bridge rail',(bridgeRect.x1+W.x-half)/2,top+1.2,bridgeRect.z1,W.x-half-bridgeRect.x1,1.2,.2,rail,null,true);
// ── The cabin: four bunks, a table, a lamp, windows, a door on the south face ──
(function(){var cb=W.cabin,cx=W.x+4,cz=W.z+6,fy=top+.3,ty=fy+cb.h;box('Cabin floor',cx,fy+.1,cz,cb.w,.2,cb.d,wood);box('Cabin roof',cx,ty+.2,cz,cb.w+1,.4,cb.d+1,dark);
  box('Cabin wall',cx,fy+cb.h/2,cz-cb.d/2,cb.w,cb.h,.3,wood,null,true);box('Cabin wall',cx-cb.w/2,fy+cb.h/2,cz,.3,cb.h,cb.d,wood,null,true);box('Cabin wall',cx+cb.w/2,fy+cb.h/2,cz,.3,cb.h,cb.d,wood,null,true);
  box('Cabin wall',cx-cb.w/4-1.5,fy+cb.h/2,cz+cb.d/2,cb.w/2-3,cb.h,.3,wood,null,true);box('Cabin wall',cx+cb.w/4+1.5,fy+cb.h/2,cz+cb.d/2,cb.w/2-3,cb.h,.3,wood,null,true);box('Cabin lintel',cx,fy+cb.h-.8,cz+cb.d/2,6,1.6,.3,wood,null,true);
  [[cx-6,cz-cb.d/2+.05],[cx+6,cz-cb.d/2+.05]].forEach(function(q){box('Cabin window',q[0],fy+2.6,q[1],5,1.8,.1,glass);});[[cx-cb.w/2-.05,cz],[cx+cb.w/2+.05,cz]].forEach(function(q){box('Cabin window',q[0],fy+2.6,q[1],.1,1.8,6,glass);});
  for(var i=0;i<4;i++){var bx=cx-cb.w/2+2.4,bz=cz-cb.d/2+2+i*3;box('Bunk',bx,fy+.7,bz,3.6,.5,2.2,mat([0xd94a4a,0x3a6fc4,0x3a8a4a,0xe2b23a][i]),null,true);box('Pillow',bx+1.3,fy+1.05,bz,.8,.25,1.4,mat(0xffffff));}
  box('Cabin table',cx+4,fy+.8,cz,3,.2,2,wood,null,true);[[-1.3,-.8],[1.3,-.8],[-1.3,.8],[1.3,.8]].forEach(function(q){box('Table leg',cx+4+q[0],fy+.4,cz+q[1],.15,.8,.15,wood);});box('Cabin lamp',cx,ty-.5,cz,1.2,.2,1.2,lampMat);
  window.createHarborSign(c,'THE LOOKOUT CABIN · four bunks · E on a bunk rests you to full hearts',cx+12,cz+cb.d/2+3,{width:4,height:fy+1.6});})();
// searchlight mast and flag
box('Searchlight mast',W.x-12,top+4,W.z-12,.5,8,.5,steel);box('Searchlight',W.x-12,top+8.3,W.z-12,2,1.4,2,lampMat);box('Flag pole',W.x+14,top+6,W.z-14,.25,12,.25,steel);box('Watchtower flag',W.x+15.5,top+10.5,W.z-14,3,1.8,.1,red);
// ── The switchback ramp: four railed legs around the tower, drivable and walkable ──
var legs=W.legs.map(function(L){var ax=L.a[0],az=L.a[1],bx=L.b[0],bz=L.b[1],len=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/len,dz=(bz-az)/len,nx=-dz,nz=dx,w=W.ramp.w;
  function h(px,pz){var t=((px-ax)*dx+(pz-az)*dz)/len;return L.y0+(L.y1-L.y0)*Math.max(0,Math.min(1,t));}
  var g=new T.Group();g.position.set((ax+bx)/2,(L.y0+L.y1)/2,(az+bz)/2);g.rotation.y=Math.atan2(-dz,dx);c.scene.add(g);var slab=K.box('Ramp leg',[Math.hypot(len,L.y1-L.y0)+1,.5,w],[0,-.25,0],concrete,g);slab.rotation.z=Math.atan2(L.y1-L.y0,len);
  // railings on both edges: posts and a top rail, solid so a car cannot leave the ramp
  // rails stop short of the landings at each end so a car can turn the corner; the landings get their own outer rails
  var last=L===W.legs[W.legs.length-1],t0=L.y0>W.y+.5?w/2+1.5:0,t1=len-(last?19:w/2+1.5),rl=t1-t0;for(var t=t0;t<=t1;t+=5)[-1,1].forEach(function(sd){var px=ax+dx*t+nx*sd*(w/2),pz=az+dz*t+nz*sd*(w/2),py=h(px,pz);box('Ramp post',px,py+.7,pz,.25,1.4,.25,rail);});
  [-1,1].forEach(function(sd){var mx=ax+dx*(t0+t1)/2,mz=az+dz*(t0+t1)/2,rg=new T.Group();rg.position.set(mx+nx*sd*(w/2),(h(ax+dx*t0,az+dz*t0)+h(ax+dx*t1,az+dz*t1))/2+1.3,mz+nz*sd*(w/2));rg.rotation.y=Math.atan2(-dz,dx);c.scene.add(rg);var rb=K.box('Ramp rail',[Math.hypot(rl,(L.y1-L.y0)*rl/len),.15,.15],[0,0,0],rail,rg);rb.rotation.z=Math.atan2(L.y1-L.y0,len);
    c.colliders.push({frame:rg,x1:-rl/2,x2:rl/2,y1:-1.4,y2:.2,z1:-.2,z2:.2});});
  var rect={x1:Math.min(ax,bx)-(dx?0:w/2),x2:Math.max(ax,bx)+(dx?0:w/2),z1:Math.min(az,bz)-(dz?0:w/2),z2:Math.max(az,bz)+(dz?0:w/2)};
  c.platforms.push({x1:rect.x1,x2:rect.x2,z1:rect.z1,z2:rect.z2,yAt:function(px,pz){return h(px,pz)+.05;}});
  return {L:L,h:h,rect:rect};});
// corner landings so the turns are flat squares
W.legs.forEach(function(L,i){var cx=L.b[0],cz=L.b[1],hw=W.ramp.w/2+.5;box('Ramp landing',cx,L.y1-.25,cz,W.ramp.w+1,.5,W.ramp.w+1,concrete);c.platforms.push({x1:cx-hw,x2:cx+hw,z1:cz-hw,z2:cz+hw,yAt:function(px,pz){return legs[i].h(px,pz)+.05;}});
  var sx=Math.sign(cx-W.x),sz=Math.sign(cz-W.z);if(i<W.legs.length-1){box('Landing rail',cx+sx*hw,L.y1+.7,cz,.2,1.4,W.ramp.w+1,rail,null,true);box('Landing rail',cx,L.y1+.7,cz+sz*hw,W.ramp.w+1,1.4,.2,rail,null,true);}else{box('Landing rail',cx+sx*hw,L.y1+.7,cz,.2,1.4,W.ramp.w+1,rail,null,true);}});
function rampH(x,z,y){var reach=function(h){return y===undefined||y===null||h<=y+4;};if(Math.abs(x-W.x)<=half&&Math.abs(z-W.z)<=half)return reach(top+.3)?top+.3:null;if(x>=bridgeRect.x1&&x<=bridgeRect.x2&&z>=bridgeRect.z1&&z<=bridgeRect.z2)return top+.3;for(var i=0;i<W.legs.length;i++){var L=W.legs[i];if(Math.abs(x-L.b[0])<=W.ramp.w/2+.5&&Math.abs(z-L.b[1])<=W.ramp.w/2+.5)return legs[i].h(x,z)+.05;}for(var i=0;i<legs.length;i++){var r=legs[i].rect;if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)return legs[i].h(x,z)+.05;}return null;}
// ── The garage at the foot: open front, two bays, a workbench ──
(function(){var g=W.garage,gy=c.terrainH(g.x,g.z);box('Garage floor',g.x,gy+.05,g.z,g.w,.1,g.d,dark);box('Garage roof',g.x,gy+g.h+.2,g.z,g.w+1,.4,g.d+1,dark);box('Garage wall',g.x,gy+g.h/2,g.z-g.d/2,g.w,g.h,.3,concrete,null,true);box('Garage wall',g.x-g.w/2,gy+g.h/2,g.z,.3,g.h,g.d,concrete,null,true);box('Garage wall',g.x+g.w/2,gy+g.h/2,g.z,.3,g.h,g.d,concrete,null,true);
  box('Garage stripe',g.x,gy+g.h-.3,g.z+g.d/2,g.w,.5,.1,rail);box('Workbench',g.x-g.w/2+2,gy+.5,g.z-g.d/2+1.2,3,1,1,wood,null,true);box('Bay line',g.x,gy+.12,g.z,.2,.02,g.d-1,mat(0xf2efe6));
  window.createHarborSign(c,'THE WATCHTOWER GARAGE · drive the ramp round the tower to the top · railings all the way',g.x+g.w/2+4,g.z+g.d/2+2,{width:5});})();
window.createHarborSign(c,'THE GINORMOUS WATCHTOWER · '+W.height+' m · the ramp winds up three sides for cars, bikes and feet · cabin with bunks on top',W.x-40,W.z-36,{width:5.5});
// ── Behaviour ──
function nearby(){return Math.abs(P.x-W.x)<W.shelf/2+60&&Math.abs(P.z-W.z)<W.shelf/2+60&&P.y<200;}
function onTop(){return P.mode==='foot'&&Math.abs(P.x-W.x)<half&&Math.abs(P.z-W.z)<half&&P.y>top-1;}
function update(dt){if(!introShown&&nearby()&&P.mode==='foot'){introShown=true;c.message('The ginormous watchtower. The ramp winds up three sides — drive the car or the bike up, or walk it (railings all the way). The cabin on top has bunks: E on one rests you to full hearts.',7000);}}
function action(){if(P.mode!=='foot')return null;var cb=W.cabin,cx=W.x+4,cz=W.z+6;if(onTop()&&Math.abs(P.x-(cx-cb.w/2+2.4))<2.6&&P.z>cz-cb.d/2&&P.z<cz+cb.d/2-1)return {text:'E · Rest on the bunk',run:function(){c.heal&&c.heal(5);c.message('You stretch out on the bunk. Full hearts, and the whole isle below the window.',3500);c.chime();}};return null;}
function hud(){if(!nearby())return false;var el=document.getElementById('interaction'),a=action();document.getElementById('journey-title').textContent='The Watchtower';document.getElementById('bearing-label').textContent=onTop()?'The lookout · '+W.height+' m up · bunks in the cabin':(rampH(P.x,P.z)!==null&&P.y>y0+1?'On the ramp · '+Math.round(P.y-y0)+' m up':'The shelf · garage at the foot · the ramp starts at the south-west corner');document.getElementById('friend-mood').textContent='Cars, bikes and feet all use the ramp';document.getElementById('bearing-arrow').textContent='';document.getElementById('trust').hidden=true;el.textContent=a?a.text:P.mode!=='foot'?'E · Get out':c.freePrompt();el.hidden=!el.textContent;return true;}
return {update:update,hud:hud,interact:function(){var a=action();if(!a)return false;a.run();return true;},driveH:rampH,deckH:function(x,z){return Math.abs(x-W.x)<=half&&Math.abs(z-W.z)<=half?top+.3:null;},nearby:nearby,onTop:onTop,legs:legs,top:top,checkpoint:function(){return {x:W.x-40,z:W.z-36};}};
};

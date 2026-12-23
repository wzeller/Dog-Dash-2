/* Wildfire — dictated through the bug box: "the flames don't burn anything, can they catch the trees on fire".
   Every instanced canopy in the world (jungle canopies, pines, palms, ferns, park trees...) is a burnable. Anything that scorches
   the ground (the flamethrower, tracers, shells, dragon fire) or a real bomb sets the trees around it alight: a flame dances on
   the canopy, the fire spreads to neighbours every couple of seconds, and after nine seconds the tree is charred black and
   shrunken. Standing in a burning tree hurts. A fire dies out once a few hundred trees have burnt, and charred trees grow
   back three minutes later. Created last, after every island has planted its trees. */
window.createWildfire=function(c){
'use strict';
var T=c.THREE,P=c.P,NAME=/pine|tree|canopy|palm|frond|bloom|fern|leaves|understory|scrub|ivy|moss/i,SKIP=/trunk|dead|stump|root|liana|post|lamp/i;
var burnables=[],grid={},CELL=10,burning=[],burntCount=0,MAX_BURNING=90,MAX_BURNT=400,BURN_T=9,REGROW_T=180,hurtT=0;
var white=new T.Color(1,1,1),char_=new T.Color(.08,.07,.06),tmpM=new T.Matrix4(),tmpV=new T.Vector3(),meshes=[];
function key(x,z){return Math.floor(x/CELL)+','+Math.floor(z/CELL);}
(function scan(){c.scene.updateMatrixWorld(true);c.scene.traverse(function(o){if(!o.isInstancedMesh||o.count<10)return;var g=o.geometry&&o.geometry.type,n=o.name||'';var ok=(NAME.test(n)&&!SKIP.test(n))||(!n&&(g==='ConeGeometry'||g==='SphereGeometry'));   /* unnamed cones and spheres are islands' own trees and bushes */if(!ok)return;if(g!=='ConeGeometry'&&g!=='SphereGeometry'&&!(g==='BoxGeometry'&&/leaves|frond/i.test(n)))return;
  meshes.push(o);var gr=0,pa=o.geometry.attributes.position;if(pa)for(var vi=0;vi<pa.count;vi++){var vr=Math.hypot(pa.getX(vi),pa.getY(vi),pa.getZ(vi));if(vr>gr)gr=vr;}   /* the geometry's own radius: creature-kit sets boundingSphere to cover every instance */
  for(var i=0;i<o.count;i++){o.getMatrixAt(i,tmpM);tmpV.setFromMatrixPosition(tmpM).applyMatrix4(o.matrixWorld);if(tmpM.elements[0]===0)continue;var s=Math.hypot(tmpM.elements[0],tmpM.elements[1],tmpM.elements[2]);   /* world position: some islands plant inside a shifted group */var b={mesh:o,i:i,x:tmpV.x,y:tmpV.y,z:tmpV.z,s:s,R:gr*s,state:0,t:0,flame:null,orig:null};burnables.push(b);var k=key(b.x,b.z);(grid[k]||(grid[k]=[])).push(b);}});})();
function colourReady(o){if(o.instanceColor)return;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(o.count*3).fill(1),3);o.material=o.material.clone();o.material.needsUpdate=true;}
meshes.forEach(colourReady);   /* up front, so the instanced-colour shader compiles at startup rather than when the first tree chars */   /* r128: setColorAt makes a plain BufferAttribute and never recompiles the shared material's program, so the colour would be ignored */
// flames: a pool of two-cone fires that sit on a burning canopy
var flames=[],fm1=new T.MeshBasicMaterial({color:0xff4a10,transparent:true,opacity:.95}),fm2=new T.MeshBasicMaterial({color:0xffc83a,transparent:true,opacity:.95});
for(var i=0;i<MAX_BURNING;i++){var g=new T.Group();var a=new T.Mesh(new T.ConeGeometry(1,2.6,7),fm1);a.position.y=1.3;g.add(a);var b=new T.Mesh(new T.ConeGeometry(.55,1.8,6),fm2);b.position.set(.3,1.1,.2);g.add(b);g.visible=false;c.scene.add(g);flames.push(g);}
function near(x,z,r){var out=[],cx=Math.floor(x/CELL),cz=Math.floor(z/CELL),n=Math.ceil(r/CELL);for(var i=-n;i<=n;i++)for(var j=-n;j<=n;j++){var cell=grid[(cx+i)+','+(cz+j)];if(!cell)continue;for(var k=0;k<cell.length;k++){var b=cell[k];if(Math.hypot(b.x-x,b.z-z)<=r)out.push(b);}}return out;}
function light(b){if(b.state!==0||burning.length>=MAX_BURNING||burntCount>=MAX_BURNT)return false;var f=flames.find(function(q){return !q.userData.busy;});if(!f)return false;f.userData.busy=true;b.mesh.getMatrixAt(b.i,tmpM);if(tmpM.elements[0]===0)return false;b.orig=tmpM.clone();b.state=1;b.t=0;b.spread=1+Math.random();b.flame=f;f.visible=true;f.position.set(b.x,b.y+b.R*.35,b.z);f.scale.setScalar(Math.max(1,Math.min(3,b.R*.3)));   /* on the crown, sized to the canopy */burning.push(b);return true;}
function ignite(p,r){var any=0;near(p.x,p.z,r).forEach(function(b){if(Math.abs(b.y-p.y)<Math.max(12,r*2)&&light(b))any++;});if(any&&c.sfxBoom&&Math.random()<.3)c.sfxBoom();return any;}
function charTree(b){var o=b.mesh;colourReady(o);o.setColorAt(b.i,char_);o.instanceColor.needsUpdate=true;var m=b.orig.clone(),s=new T.Vector3(.7,.5,.7);m.scale(s);o.setMatrixAt(b.i,m);o.instanceMatrix.needsUpdate=true;b.state=2;b.t=0;b.flame.visible=false;b.flame.userData.busy=false;b.flame=null;burntCount++;}
function regrow(b){var o=b.mesh;o.getMatrixAt(b.i,tmpM);if(tmpM.elements[0]!==0){o.setMatrixAt(b.i,b.orig);o.instanceMatrix.needsUpdate=true;}o.setColorAt(b.i,white);o.instanceColor.needsUpdate=true;b.state=0;b.t=0;b.orig=null;burntCount=Math.max(0,burntCount-1);}
var burnt=[];
function update(dt){var now=c.clock();for(var i=burning.length-1;i>=0;i--){var b=burning[i];b.t+=dt;b.spread-=dt;var f=b.flame;f.rotation.y+=dt*3;f.scale.y=Math.max(1,Math.min(3,b.R*.3))*(1+Math.sin(now*17+b.i)*.25);
    if(b.spread<=0){b.spread=1.6+Math.random();var nb=near(b.x,b.z,Math.max(12,b.R*1.5)),lit=0;for(var k=0;k<nb.length&&lit<2;k++){if(nb[k]!==b&&nb[k].state===0&&Math.random()<.6&&light(nb[k]))lit++;}}
    if(b.t>=BURN_T){charTree(b);burnt.push(b);burning.splice(i,1);}}
  for(var i=burnt.length-1;i>=0;i--){var b=burnt[i];b.t+=dt;if(b.t>=REGROW_T){regrow(b);burnt.splice(i,1);}}
  hurtT-=dt;if(burning.length&&hurtT<=0&&P.mode==='foot'&&!c.isDown()){for(var i=0;i<burning.length;i++){var b=burning[i];if(Math.hypot(b.x-P.x,b.z-P.z)<b.R*.8+1&&P.y>b.y-b.R-4&&P.y<b.y+b.R){hurtT=2;c.damage(1,{x:b.x,y:b.y,z:b.z},'🔥 The trees are burning — get away from the fire!');break;}}}}
// anything that scorches the ground lights the trees around it
window.__wildfire={ignite:function(p,r){return ignite(p,r);},ref:function(){return api;}};var origScorch=window.scorchGround;window.scorchGround=function(p,r){if(origScorch)origScorch(p,r);ignite(p,Math.max(3,r+2));};
function extinguish(p,r){var n=0;for(var i=burning.length-1;i>=0;i--){var b=burning[i];if(Math.hypot(b.x-p.x,b.z-p.z)<=r){b.flame.visible=false;b.flame.userData.busy=false;b.flame=null;b.state=0;b.t=0;b.orig=null;burning.splice(i,1);n++;}}return n;}
function reset(){while(burning.length){var b=burning.pop();b.flame.visible=false;b.flame.userData.busy=false;b.flame=null;b.state=0;b.t=0;b.orig=null;}while(burnt.length)regrow(burnt.pop());burntCount=0;}
var api={update:update,ignite:ignite,extinguish:extinguish,reset:reset,burningList:function(){return burning;},burning:function(){return burning.length;},burnt:function(){return burntCount;},count:function(){return burnables.length;},burnables:burnables,meshes:meshes,
  hud:function(){if(!burning.length)return false;var b=burning[0],d=Math.hypot(b.x-P.x,b.z-P.z);if(d>80)return false;var el=document.getElementById('friend-mood');if(el)el.textContent='🔥 Wildfire! '+burning.length+' trees burning'+(burntCount?', '+burntCount+' charred':'');return false;}};return api;
};

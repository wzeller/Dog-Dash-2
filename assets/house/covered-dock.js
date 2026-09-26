/* Shore ramp, covered pier and an open-sided berth for Cove Runner. */
window.createCoveredDock=function(c){
var T=c.THREE,H=c.home,deck=1.6,wood=new T.MeshStandardMaterial({color:0x947454,roughness:.85}),teal=new T.MeshStandardMaterial({color:0x367b79,roughness:.7}),ivory=new T.MeshStandardMaterial({color:0xefe3bd,roughness:.8});
function box(name,x,y,z,w,h,d,mat,solid){var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.name=name;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;c.scene.add(m);if(solid)c.colliders.push({x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2});return m;}
var rampStart=H.z+12,rampEnd=H.z+34;
function rampY(x,z){return H.y+.12+(deck-H.y-.12)*Math.max(0,Math.min(1,(z-rampStart)/(rampEnd-rampStart)));}
for(var z=rampStart;z<rampEnd;z+=1){var m=box('Waterfront dock ramp',H.x,rampY(H.x,z+.5)-.12,z+.5,4,.24,1.01,wood);m.rotation.x=-Math.atan2(deck-H.y-.12,rampEnd-rampStart);}
c.platforms.push({x1:H.x-2,x2:H.x+2,z1:rampStart,z2:rampEnd,yAt:rampY});
for(var z=rampEnd;z<H.z+58;z+=1)box('Covered dock planks',H.x,deck-.15,z+.5,6,.3,.96,wood);
c.platforms.push({x1:H.x-3,x2:H.x+3,z1:rampEnd,z2:H.z+58,yAt:function(){return deck;}});
// Rail on the outside edge; the east edge stays open for boarding the boat.
box('Dock outer handrail',H.x-2.8,deck+1,H.z+46,.16,.16,23,ivory,true);
for(var z=H.z+36;z<=H.z+56;z+=10){
  [H.x-3.9,H.x+12].forEach(function(x){box('Canopy piling',x,1.4,z,.4,10.8,.4,wood,true);});
  box('Canopy crossbeam',H.x+4.05,6.6,z,16.7,.32,.28,ivory,true);
}
// Broad overhang covers both the pedestrian pier and the boat slip.
box('Dock overhanging canopy',H.x+4,6.95,H.z+46,18,.28,25,teal,true);
box('Canopy ivory fascia',H.x+4,6.8,H.z+58.5,18,.28,.16,ivory);
var lamp=new T.PointLight(0xffd496,.9,22,2);lamp.position.set(H.x+3,6.3,H.z+46);c.scene.add(lamp);
box('Dock light',H.x+3,6.5,H.z+46,.35,.16,.35,new T.MeshStandardMaterial({color:0xffefbd,emissive:0xffcb70,emissiveIntensity:1.4}));
return {berth:{x:H.x+7,z:H.z+46},deckY:deck,rampY:rampY};
};

/* Small painted wooden signs, fixed in the world rather than camera-facing labels. */
window.createHarborSign=function(c,text,x,z,options){
  var T=c.THREE,o=options||{},w=o.width||4,h=w/4,y=o.height===undefined?c.terrainH(x,z)+1.8:o.height;
  var canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  var ctx=canvas.getContext('2d');ctx.fillStyle='#d3be93';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#a48c65';ctx.lineWidth=5;ctx.strokeRect(6,6,500,116);
  ctx.fillStyle='#344e49';ctx.font='500 34px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,66,472);
  var group=new T.Group();group.name='Harbor sign: '+text;group.userData.quietSign=true;group.position.set(x,y,z);
  var wood=new T.MeshStandardMaterial({color:0x987d59,roughness:1});
  var backing=new T.Mesh(new T.BoxGeometry(w,h,.12),wood);backing.castShadow=true;group.add(backing);
  var face=new T.Mesh(new T.PlaneGeometry(w*.97,h*.94),new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas),roughness:1}));face.position.z=.066;group.add(face);
  if(o.post!==false){var length=Math.max(.3,y-c.terrainH(x,z)),post=new T.Mesh(new T.BoxGeometry(.13,length,.13),wood);post.position.set(0,-length/2,-.02);group.add(post);}
  group.rotation.y=o.angle||0;c.scene.add(group);return group;
};

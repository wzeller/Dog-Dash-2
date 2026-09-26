"""Build DogDash's playable coastal home. Game coordinates: X right, Y up, Z back.
Blender source uses X, -Z, Y; collision/navigation metadata shares the layout.
"""
import bpy, math, json, base64, struct
from pathlib import Path
from mathutils import Vector, Matrix
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'assets'/'house';OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
objects=[];solids=[];stations=[];parts={}
def mat(name,c,rough=.65,metal=0,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF')
 n.inputs['Base Color'].default_value=(*c,1);n.inputs['Roughness'].default_value=rough;n.inputs['Metallic'].default_value=metal
 n.inputs['Emission Color'].default_value=(*c,1);n.inputs['Emission Strength'].default_value=emit
 return m
ivory=mat('Warm white plaster',(.87,.81,.65));wood=mat('Honey oak',(.49,.26,.10));teal=mat('Lagoon trim',(.035,.29,.29));roofmat=mat('Blue green roof',(.025,.16,.21))
coral=mat('Coral',(.86,.24,.12));gold=mat('Warm yellow',(.95,.61,.12));cloth=mat('Seafoam linen',(.25,.61,.49));dark=mat('Charcoal',(.035,.055,.06));cream=mat('Cotton',(.95,.91,.78))
steel=mat('Brushed steel',(.36,.45,.47),.3,.7);ceramic=mat('Ceramic',(.83,.86,.76),.28);foodmat=mat('Kibble',(.35,.15,.045));green=mat('Leaf green',(.09,.31,.11));glow=mat('Warm light',(1,.73,.35),.4,0,.7)
for name in ['structure','upper_floor','roof','furniture','player_bed','dog_bed','food','toys','slide']:
 p=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(p);parts[name]=p
def vec(p):return (p[0],-p[2],p[1])
def finish(o,name,m,part='structure',bevel=0):
 o.name=name;o.parent=parts[part];o.data.materials.append(m);objects.append(o)
 if bevel:
  b=o.modifiers.new('Rounded edges','BEVEL');b.width=bevel;b.segments=2
  n=o.modifiers.new('Corner normals','WEIGHTED_NORMAL');n.keep_sharp=True
 return o
def box(name,p,size,m,part='structure',bevel=.025,solid=False):
 bpy.ops.mesh.primitive_cube_add(size=1,location=vec(p));o=bpy.context.object;o.scale=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 finish(o,name,m,part,bevel)
 if solid:solids.append({'x1':p[0]-size[0]/2,'x2':p[0]+size[0]/2,'y1':p[1]-size[1]/2,'y2':p[1]+size[1]/2,'z1':p[2]-size[2]/2,'z2':p[2]+size[2]/2})
 return o
def sphere(name,p,size,m,part='furniture'):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=1,location=vec(p));o=bpy.context.object;o.scale=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for poly in o.data.polygons:poly.use_smooth=True
 return finish(o,name,m,part)
def tube(name,points,radius,m,part='structure'):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=radius;c.bevel_resolution=1
 s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,v in zip(s.points,points):p.co=(*vec(v),1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return finish(o,name,m,part)
def text(name,content,p,size,m,part='furniture',floor=False):
 c=bpy.data.curves.new(name,'FONT');c.body=content;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.002
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.location=vec(p)
 if not floor:o.rotation_euler=(math.pi/2,0,math.pi)
 else:o.rotation_euler.z=math.pi
 return finish(o,name,m,part)
def station(id,p,label):stations.append({'id':id,'x':p[0],'y':p[1],'z':p[2],'label':label})

# Floors are split around actual stair and slide openings.
box('Foundation',(0,-.12,0),(24.6,.3,20.6),ivory,bevel=.07)
box('Ground floor',(0,.06,0),(24,.12,20),wood,bevel=0)
box('Front porch',(0,.03,-11.6),(11,.06,3.2),wood,bevel=.02)
box('Garage floor',(16.5,.06,-2.5),(9,.12,15),dark,bevel=0)
upper=[]
xcuts=[-12,-10.5,-6.5,7,11,12];zcuts=[-10,-7,-6,3,5.5,10]
for x1,x2 in zip(xcuts,xcuts[1:]):
 for z1,z2 in zip(zcuts,zcuts[1:]):
  x=(x1+x2)/2;z=(z1+z2)/2
  if (-10.5<x<-6.5 and -7<z<3) or (7<x<11 and -6<z<5.5):continue
  upper.append({'x1':x1,'x2':x2,'z1':z1,'z2':z2,'y':4.2})
  box('Upper oak floor',(x,4.1,z),(x2-x1,.2,z2-z1),wood,'upper_floor',0)

def wall(axis,coord,lo,hi,base,height,openings):
 cuts=sorted(set([lo,hi]+[v for a,b,bot,top in openings for v in [a,b]]))
 for a,b in zip(cuts,cuts[1:]):
  mid=(a+b)/2;hole=next((h for h in openings if h[0]<=mid<=h[1]),None)
  spans=[(0,height)] if not hole else [(0,hole[2]),(hole[3],height)]
  for bot,top in spans:
   if top-bot<.01:continue
   p=(mid,base+(bot+top)/2,coord) if axis=='x' else (coord,base+(bot+top)/2,mid)
   size=(b-a,top-bot,.25) if axis=='x' else (.25,top-bot,b-a)
   box('Exterior wall',p,size,ivory,solid=True)
  if hole and hole[2]>0:
   # Open window views, but a collision pane prevents walking through windows.
   p=(mid,base+(hole[2]+hole[3])/2,coord) if axis=='x' else (coord,base+(hole[2]+hole[3])/2,mid)
   size=(b-a,hole[3]-hole[2],.12) if axis=='x' else (.12,hole[3]-hole[2],b-a)
   solids.append({'x1':p[0]-size[0]/2,'x2':p[0]+size[0]/2,'y1':p[1]-size[1]/2,'y2':p[1]+size[1]/2,'z1':p[2]-size[2]/2,'z2':p[2]+size[2]/2})
   for v in [a,b]:
    pp=(v,p[1],coord) if axis=='x' else (coord,p[1],v)
    box('Window upright',pp,(.13,size[1]+.22,.32) if axis=='x' else (.32,size[1]+.22,.13),teal)
   for y in [base+hole[2],base+hole[3]]:
    pp=(mid,y,coord) if axis=='x' else (coord,y,mid)
    box('Window sill',pp,(b-a+.2,.13,.4) if axis=='x' else (.4,.13,b-a+.2),teal)
for base in [0,4.2]:
 front=[(-9,-4,1,2.9),(4,9,1,2.9)]
 front.append((-1.7,1.7,0,3.1) if base==0 else (-1.7,1.7,1,2.9))
 wall('x',-10,-12,12,base,4,front)
 wall('x',10,-12,12,base,4,[(-8,-3,1,2.9),(2,8,1,2.9)])
 wall('z',-12,-10,10,base,4,[(-5,-1,1,2.9),(4,8,1,2.9)])
 wall('z',12,-10,10,base,4,[(-4,-1,0,3)] if base==0 else [(-5,-1,1,2.9),(4,8,1,2.9)])
 for z in [-10,10]:box('Storey trim',(0,base+3.92,z),(24.4,.18,.36),teal)
for x in [-11.9,11.9]:
 for z in [-9.9,9.9]:box('Corner post',(x,4.1,z),(.38,8.2,.38),wood)
text('Front welcome','THE GOOD DOG HOUSE',(0,3.6,-10.16),.43,teal,'structure')
for x in [-4.9,4.9]:box('Porch post',(x,1.75,-12.8),(.2,3.5,.2),wood)
box('Porch canopy',(0,3.55,-11.7),(10.8,.18,3.6),teal)
box('Welcome mat',(0,.145,-10.9),(2.7,.03,1.2),cloth,'furniture',.01)
text('Welcome mat text','HOME',(0,.167,-10.9),.4,cream,floor=True)

# Close both triangular gables beneath the pitched roof.
for z in [-10,10]:
 mesh=bpy.data.meshes.new('Gable wall');mesh.from_pydata([vec((-12,8.18,z)),vec((12,8.18,z)),vec((0,10.52,z))],[],[(0,1,2)]);mesh.update()
 o=bpy.data.objects.new('Gable wall',mesh);bpy.context.collection.objects.link(o);finish(o,'Gable wall',ivory,'roof')
 thick=o.modifiers.new('Wall thickness','SOLIDIFY');thick.thickness=.24

# Gabled roof; broad, colourful roofline makes the home a visible landmark.
for side in [-1,1]:
 verts=[vec((0,10.65,-11)),vec((side*13,8.3,-11)),vec((side*13,8.3,11)),vec((0,10.65,11))]
 mesh=bpy.data.meshes.new('Roof plane');mesh.from_pydata(verts,[],[(0,1,2,3)]);mesh.update()
 o=bpy.data.objects.new('Gabled roof',mesh);bpy.context.collection.objects.link(o);finish(o,'Gabled roof',roofmat,'roof')
 thick=o.modifiers.new('Roof thickness','SOLIDIFY');thick.thickness=.18
 for z in range(-10,11,2):tube('Roof seam',[(0,10.72,z),(side*13,8.37,z)],.026,teal,'roof')
box('Chimney',(-7,9.7,5),(1.2,3,1.2),ivory,'roof',.04)
box('Chimney cap',(-7,11.22,5),(1.5,.2,1.5),teal,'roof')

# Garage: wide open bay, internal doorway, parking lines and tool bench.
wall('z',21,-10,5,0,4,[]);wall('x',5,12,21,0,4,[])
wall('x',-10,12,21,0,4,[(13.4,20,0,3.35)])
box('Garage roof',(16.5,4.2,-2.5),(9.6,.23,15.7),teal,'roof')
for y in [3.4,3.55,3.7,3.85]:box('Raised garage shutter',(16.7,y,-10.14),(6.8,.12,.16),cream)
text('Garage sign','BUGGY GARAGE',(16.65,3.95,-10.28),.34,cream,'structure')
for x in [14.2,18.8]:box('Parking stripe',(x,.13,-2.5),(.12,.02,8),gold,'furniture',0)
box('Wheel stop',(16.5,.22,1.5),(4,.2,.25),gold,'furniture',.03,True)
box('Garage workbench',(19.8,.9,2.9),(1.7,1.8,2.3),wood,'furniture',.04,True)
text('Workshop label','READY FOR ADVENTURE',(16.5,2.8,4.84),.35,teal)

# Broad staircase, a gently sloped collision surface beneath visible steps.
for step in range(20):
 h=(step+1)*4.2/20;z=-7+(step+.5)*.5
 box('Oak stair',( -8.5,h/2,z),(3,h,.5),wood,bevel=.014)
for x in [-10.12,-6.88]:
 tube('Stair handrail',[(x,1,-7),(x,5.2,3)],.055,teal)
 for step in range(0,21,4):
  z=-7+step*.5;h=step*.21;tube('Stair baluster',[(x,h,z),(x,h+1,z)],.033,wood)
# Rails around floor openings, with open landings.
for x,z1,z2 in [(-10.5,-7,3),(-6.5,-7,3),(7,-6,5.5),(11,-6,5.5)]:
 box('Opening safety rail',(x,4.75,(z1+z2)/2),(.12,1.1,z2-z1),teal,'upper_floor',.02,True)
for x1,x2,z in [(-10.5,-6.5,-7),(7,11,-6)]:
 box('Opening end rail',((x1+x2)/2,4.75,z),(x2-x1,1.1,.12),teal,'upper_floor',.02,True)

def slidepoint(t):return (8.5+.8*math.sin(math.pi*t),4.2*(1-t*t*(3-2*t))+.04,5.5-11*t)
slideverts=[];faces=[]
for i in range(49):
 x,y,z=slidepoint(i/48)
 for dx,dy in [(-1.05,.52),(-1,0),(1,0),(1.05,.52)]:slideverts.append(vec((x+dx,y+dy,z)))
for i in range(48):
 for j in range(3):a=i*4+j;faces.append((a,a+4,a+5,a+1))
mesh=bpy.data.meshes.new('Smooth slide trough');mesh.from_pydata(slideverts,[],faces);mesh.update()
o=bpy.data.objects.new('Indoor slide',mesh);bpy.context.collection.objects.link(o);finish(o,'Indoor slide',coral,'slide')
for p in mesh.polygons:p.use_smooth=True
mod=o.modifiers.new('Trough thickness','SOLIDIFY');mod.thickness=.07
for side in [-1,1]:tube('Slide rounded rim',[(p[0]+side*1.05,p[1]+.52,p[2]) for p in [slidepoint(i/48) for i in range(49)]],.055,gold,'slide')
box('Slide landing mat',(8.5,.15,-6.5),(3.5,.15,2.3),cloth,'furniture',.1)
text('Slide start','WHEEE!',(8.5,4.24,6.6),.5,coral,'upper_floor',True)
station('slide',(8.5,4.2,6.5),'Ride the slide')

# Kitchen along the rear wall; keep a clear front-door route into the living room.
box('Kitchen cabinet',(-1, .57,8.85),(7,1.14,1.5),teal,'furniture',.04,True)
box('Oak kitchen counter',(-1,1.18,8.85),(7.2,.12,1.65),wood,'furniture',.04)
for x in [-3.7,-2.4,-1.1,.2,1.5]:box('Cabinet handle',(x,.8,8.05),(.5,.055,.06),cream,'furniture',.02)
box('Fridge',(-5.8,1.25,8.8),(1.55,2.5,1.5),cream,'furniture',.1,True)
box('Fridge handle',(-5.22,1.35,7.98),(.07,.8,.08),teal,'furniture')
box('Kitchen island',(-4,.59,-5.8),(3.4,1.18,1.4),ivory,'furniture',.04,True)
box('Island top',(-4,1.23,-5.8),(3.65,.12,1.6),wood,'furniture',.035)
sphere('Fruit bowl',(-4,1.35,-5.8),(.55,.13,.43),ceramic,'food')
for i in range(5):sphere('Fruit',(-4.3+i*.14,1.5,-5.8+math.sin(i)*.12),(.16,.17,.15),coral if i%2 else gold,'food')
station('food',(-4,0,-4.7),'Have a snack')
box('Treat shelf',(4.5,.75,-7),(1.7,1.5,1.2),wood,'furniture',.04,True)
sphere('Treat jar',(4.5,1.85,-7),(.36,.4,.36),cream,'food');box('Jar lid',(4.5,2.23,-7),(.65,.09,.65),teal,'food',.025)
text('Treat jar label','TREATS',(4.5,1.9,-7.355),.16,teal,'food');station('treats',(4.5,0,-5.85),'Give Pebble a treat')
for x in [3.8,5.2]:
 sphere('Dog bowl',(x,.26,-2.8),(.53,.24,.53),teal,'food')
 sphere('Bowl contents',(x,.4,-2.8),(.41,.06,.41),foodmat if x<4 else ceramic,'food')
station('dogfood',(4.4,0,-2),'Fill Pebble’s food bowl')
text('Dog dining sign','PEBBLE\'S CAFE',(4.5,.15,-3.8),.3,teal,'food',True)

# Living room and two different dog toys.
box('Living rug',(-1,.15,2),(6,.035,4),cloth,'furniture',.02)
box('Sofa',(-3, .53,2),(1.5,1.05,3.3),teal,'furniture',.15,True)
box('Sofa back',(-3.7,1.12,2),(.3,1.15,3.4),teal,'furniture',.1)
for z in [.7,3.3]:box('Sofa cushion',(-2.8,1.05,z),(.75,.22,.65),gold,'furniture',.1)
box('Coffee table',(-.2,.46,2),(1.8,.9,1.5),wood,'furniture',.1,True)
box('Toy basket',(-4,.3,-3),(2,.6,1.1),wood,'toys',.08)
sphere('Orange fetch ball',(-3.5,.78,-3),(.27,.27,.27),coral,'toys')
tube('Tug rope',[(-4.6,.71,-3.3),(-4.85,.8,-3),(-4.55,.71,-2.7),(-4.25,.8,-3),(-4.6,.71,-3.3)],.075,cloth,'toys')
station('ball',(-3.1,0,-2.8),'Play fetch');station('tug',(-5.1,0,-2.8),'Play tug-of-war')

# Upstairs: a large, usable bed and Pebble's own bolster bed.
box('Bed frame',(-4.5,4.51,6),(3.8,.6,4.2),wood,'player_bed',.08,True)
box('Mattress',(-4.5,4.92,6),(3.65,.34,4.05),cream,'player_bed',.14)
box('Duvet',(-4.5,5.13,5.45),(3.68,.16,2.9),cloth,'player_bed',.1)
box('Headboard',(-4.5,5.3,8.12),(3.9,1.65,.2),teal,'player_bed',.07)
for x in [-5.4,-3.6]:box('Pillow',(x,5.18,7.45),(1.45,.22,.82),cream,'player_bed',.1)
box('Bedside table',(-7.15,4.67,6.8),(1.1,.94,1.1),wood,'furniture',.05,True)
sphere('Bedside lamp',(-7.15,5.63,6.8),(.35,.4,.35),glow,'furniture')
station('bed',(-2,4.2,5.4),'Get into bed')
sphere('Dog bed cushion',(1,4.38,6.8),(1.5,.18,1.1),cloth,'dog_bed')
tube('Dog bed bolster',[(1+1.4*math.cos(a*math.pi/16),4.57,6.8+math.sin(a*math.pi/16)) for a in range(33)],.18,teal,'dog_bed')
text('Dog bed name','PEBBLE',(1,4.205,5.25),.32,teal,'dog_bed',True)
station('dogbed',(1,4.2,4.8),'Tuck Pebble into bed')
box('Upstairs bookcase',(4,5.1,8.7),(2.4,1.8,.65),wood,'furniture',.04,True)
for i in range(9):box('Story book',(3.05+i*.23,5.45,8.32),(.16,.85,.35),[teal,coral,gold][i%3],'furniture',.012)
for x,z in [(-10,7),(5,1),(-5,-11.8)]:
 sphere('Plant pot',(x,.45 if z<0 else 4.65,z),(.46,.45,.46),coral,'furniture')
 for i in range(5):sphere('Plant leaf',(x+math.sin(i)*.3,(1.05 if z<0 else 5.3)+i*.06,z+math.cos(i)*.3),(.25,.5,.15),green,'furniture')
for y in [3.55,7.75]:
 for x,z in [(-2,0),(4,7)]:sphere('Ceiling light',(x,y,z),(.55,.13,.55),glow,'structure')

# Compact, indexed browser export, grouped by room part and material.
bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get()
conversion=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
data={'name':'Good Dog House','parts':[],'materials':{},'triangles':0,'layout':{'solids':solids,'upper':upper,'stations':stations,'stairs':{'x1':-10,'x2':-7,'z1':-7,'z2':3},'slide':[slidepoint(i/48) for i in range(49)]}}
for name,part in parts.items():
 buckets={}
 for o in objects:
  if o.parent!=part:continue
  eo=o.evaluated_get(deps);mesh=eo.to_mesh();mesh.calc_loop_triangles();xf=conversion@o.matrix_world;nm=xf.to_3x3().inverted().transposed()
  for tri in mesh.loop_triangles:
   m=mesh.materials[tri.material_index];b=buckets.setdefault(m.name,{'material':m.name,'positions':[],'normals':[],'indices':[],'unique':{}})
   for li in tri.loops:
    p=tuple(round(v,5) for v in xf@mesh.vertices[mesh.loops[li].vertex_index].co);n=tuple(round(v*127) for v in (nm@mesh.corner_normals[li].vector).normalized());key=p+n
    if key not in b['unique']:b['unique'][key]=len(b['positions'])//3;b['positions'].extend(p);b['normals'].extend(n)
    b['indices'].append(b['unique'][key])
   data['triangles']+=1
  eo.to_mesh_clear()
 for b in buckets.values():
  del b['unique']
  for key,fmt in [('positions','f'),('normals','b'),('indices','I')]:b[key]=base64.b64encode(struct.pack('<'+fmt*len(b[key]),*b[key])).decode()
 data['parts'].append({'name':name,'parent':None,'matrix':[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],'meshes':list(buckets.values())})
for m in bpy.data.materials:
 if not m.use_nodes:continue
 n=m.node_tree.nodes.get('Principled BSDF')
 if n:data['materials'][m.name]={'color':list(n.inputs['Base Color'].default_value)[:3],'roughness':n.inputs['Roughness'].default_value,'metalness':n.inputs['Metallic'].default_value,'emissive':list(n.inputs['Emission Color'].default_value)[:3],'emissiveIntensity':n.inputs['Emission Strength'].default_value}
(OUT/'house-model.js').write_text('window.DOGDASH_HOUSE = '+json.dumps(data,separators=(',',':'))+';\n')
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=str(OUT/'good-dog-house.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=False)

# Studio stage and overview render, excluded from both game exports.
floor=box('Studio ground',(3,-.4,0),(200,.2,200),mat('Studio ground',(.19,.29,.25)),bevel=0)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=True
scene.render.resolution_x=1500;scene.render.resolution_y=1100;scene.render.resolution_percentage=100;scene.world.color=(.25,.25,.25)
for loc,power,size in [((4,-12,26),7500,16),((-18,6,20),6000,14),((20,18,22),8000,12)]:
 d=bpy.data.lights.new('Studio softbox','AREA');d.energy=power;d.size=size;o=bpy.data.objects.new('Studio softbox',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((2,0,3))-o.location).to_track_quat('-Z','Y').to_euler()
d=bpy.data.cameras.new('House overview');d.type='ORTHO';d.ortho_scale=47;o=bpy.data.objects.new('House overview',d);bpy.context.collection.objects.link(o);o.location=(35,43,29);o.rotation_euler=(Vector((3,0,3))-o.location).to_track_quat('-Z','Y').to_euler();scene.camera=o
scene.render.filepath=str(OUT/'house-preview.png');scene.view_settings.view_transform='AgX'
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.shading.type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'models'/'house'/'good-dog-house.blend'))
print('HOUSE_EXPORT',data['triangles'],(OUT/'house-model.js').stat().st_size,flush=True)
bpy.ops.render.render(write_still=True)
parts['roof'].hide_render=True
for child in parts['roof'].children:child.hide_render=True
scene.camera.location=(28,35,40);scene.camera.rotation_euler=(Vector((1,0,2))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(OUT/'house-cutaway.png');bpy.ops.render.render(write_still=True)
print('HOUSE_DONE',flush=True)

"""Create the editable DogDash trail buggy, preview renders, GLB and web mesh.

Run with Blender --background --python models/buggy/build_buggy.py
Coordinates: +X forward, +Y driver's side, +Z up. One unit is one metre.
"""
import bpy
import json
import math
import base64
import struct
from pathlib import Path
from mathutils import Vector, Matrix

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets' / 'buggy'
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for collection in list(bpy.data.collections):
    if collection.name != 'Collection' and collection.users == 0:
        bpy.data.collections.remove(collection)

def material(name, color, rough=.4, metallic=0, emission=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metallic
    if emission:
        shader.inputs['Emission Color'].default_value = (*color, 1)
        shader.inputs['Emission Strength'].default_value = emission
    return mat

orange = material('Marigold enamel', (.94,.32,.065), .3, .22)
cream = material('Warm ivory enamel', (.91,.83,.62), .36, .12)
teal = material('Lagoon upholstery', (.025,.27,.25), .7)
rubber = material('Soft charcoal rubber', (.022,.028,.031), .86)
treadmat = material('Tread edges', (.034,.042,.045), .8)
metal = material('Graphite frame', (.055,.085,.09), .35, .65)
silver = material('Brushed aluminium', (.42,.49,.47), .3, .8)
dark = material('Dashboard and recesses', (.018,.036,.043), .5)
lamp = material('Warm headlamp glass', (1,.78,.4), .2, .1, .5)
red = material('Coral tail lamps', (.72,.065,.022), .25, .1, .3)
white = material('Lettering', (.95,.92,.77), .5)
all_parts = []

def empty(name, position=(0,0,0), parent=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = position
    obj.parent = parent
    obj.empty_display_size = .2
    return obj

vehicle = empty('DogDash_Trail_Buggy')
vehicle['description'] = 'An optimistic little coastal explorer. Two seats, four wheels, room for a friend.'
body = empty('Body', parent=vehicle)
body['web_part'] = 'body'

def finish(obj, name, mat, parent=body, bevel=0):
    obj.name = name
    obj.parent = parent
    if mat:
        obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Soft manufactured edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 1 if name == 'Tread block' else 3
        mod = obj.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')
        mod.keep_sharp = True
    all_parts.append(obj)
    return obj

def box(name, loc, size, mat, bevel=.04, parent=body):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, name, mat, parent, bevel)

def sphere(name, loc, size, mat, parent=body):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1, location=loc)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return finish(obj, name, mat, parent)

def rod(name, a, b, radius, mat, parent=body, vertices=12):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=(b-a).length, location=(a+b)/2)
    obj = bpy.context.object
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = (b-a).to_track_quat('Z','Y')
    for poly in obj.data.polygons:
        poly.use_smooth = len(poly.vertices) == 4
    result=finish(obj, name, mat, parent, .012 if radius>.03 else 0)
    if result.modifiers.get('Soft manufactured edges'):
        result.modifiers['Soft manufactured edges'].segments=1
    return result

def tube(name, points, radius, mat, parent=body):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 10
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, co in zip(spline.points, points):
        p.co = (*co,1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat, parent)

def torus(name, loc, major, minor, mat, parent=body, rotation=(0,0,0), segments=32):
    bpy.ops.mesh.primitive_torus_add(major_segments=segments, minor_segments=10, location=loc, major_radius=major, minor_radius=minor, rotation=rotation)
    obj = bpy.context.object
    for p in obj.data.polygons:
        p.use_smooth=True
    return finish(obj,name,mat,parent)

def text(name, content, loc, size, mat, rotation=(0,0,0), parent=body):
    curve=bpy.data.curves.new(name,'FONT')
    curve.body=content; curve.align_x='CENTER';curve.align_y='CENTER';curve.size=size;curve.extrude=.0015
    obj=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(obj)
    obj.location=loc;obj.rotation_euler=rotation
    return finish(obj,name,mat,parent)

# Low central tub; separate fenders leave the tyres and suspension visible.
box('Chassis',(-.05,0,.48),(3.4,1.4,.2),metal,.07)
box('Floor tub',(-.35,0,.69),(2.55,1.59,.32),orange,.13)
box('Front bonnet',(1.14,0,.99),(1.33,1.53,.5),orange,.18)
box('Bonnet ivory stripe',(1.18,0,1.244),(1.03,.26,.012),cream,.005)
box('Bonnet latch',(1.63,0,1.25),(.11,.14,.025),silver,.015)
box('Rear tub',(-1.45,0,.91),(.53,1.62,.56),orange,.12)
box('Tailgate ivory panel',(-1.724,0,.97),(.025,1.22,.27),cream,.025)
text('Tailgate lettering','GOOD DOG',(-1.741,0,.97),.145,teal,(math.pi/2,0,-math.pi/2))
for side in [-1,1]:
    y=side*.81
    box('Sill trim',(-.3,y,.71),(1.75,.14,.16),cream,.055)
    box('Step plate',(-.3,side*.95,.5),(1.08,.29,.075),metal,.025)
    for groove in range(5):
        box('Step grip',(-.7+groove*.2,side*.95,.547),(.07,.23,.012),rubber,.005)
    # Rounded outer fender with an open wheel arch below.
    for x in [1.12,-1.15]:
        box('Floating wheel fender',(x,side*.98,1.115),(1.39,.52,.17),orange,.08)
        box('Fender cream piping',(x,side*1.238,1.11),(1.18,.024,.065),cream,.015)
    tube('Side safety rail',[(-1.12,y,.85),(-1.04,y,1.22),(-.75,y,1.25)],.035,metal)
    box('Rear quarter badge',(-1.44,side*.819,.94),(.26,.018,.19),teal,.015)
    text('Quarter number','01',(-1.44,side*.834,.95),.14,white,(math.pi/2,0,0 if side<0 else math.pi))

# Friendly face: two round headlights above a narrow grille.
box('Front grille recess',(1.818,0,.91),(.045,.75,.25),dark,.04)
for i in range(6):
    box('Grille slot',(1.848,-.29+i*.116,.91),(.015,.042,.16),silver,.009)
for side in [-1,1]:
    rod('Headlamp bezel',(1.72,side*.54,1.02),(1.88,side*.54,1.02),.22,cream,vertices=24)
    rod('Headlamp lens',(1.883,side*.54,1.02),(1.91,side*.54,1.02),.178,lamp,vertices=24)
    torus('Headlamp rim',(1.914,side*.54,1.02),.18,.016,silver,rotation=(0,math.pi/2,0))
    rod('Tail lamp',(-1.75,side*.62,1.04),(-1.79,side*.62,1.04),.09,red,vertices=16)
    torus('Recovery loop',(1.99,side*.55,.57),.075,.025,teal,rotation=(0,math.pi/2,0),segments=20)
tube('Front bumper',[(1.82,-.91,.64),(2.01,-.76,.64),(2.04,.76,.64),(1.82,.91,.64)],.065,metal)
tube('Rear bumper',[(-1.68,-.86,.57),(-1.88,-.73,.57),(-1.88,.73,.57),(-1.68,.86,.57)],.055,metal)

# Two upholstered seats, with a companion cushion on the passenger side.
for side in [-1,1]:
    y=side*.4
    box('Seat pedestal',(-.53,y,.79),(.56,.51,.2),metal,.04)
    box('Seat cushion',(-.47,y,.94),(.69,.62,.19),teal,.085)
    back=box('Seat back',(-.9,y,1.27),(.2,.64,.67),teal,.09);back.rotation_euler.y=-.13
    box('Seat inset',(-.785,y,1.26),(.025,.42,.39),rubber,.012)
    box('Headrest',(-.955,y,1.7),(.21,.4,.19),cream,.06)
    box('Seat belt buckle',(-.44,y-side*.24,1.04),(.09,.06,.06),red,.012)
box('Companion cushion',(-.46,-.4,1.055),(.53,.49,.09),cream,.04)
text('Companion seat label','BUDDY',(-.44,-.4,1.104),.075,teal)

# Dashboard and a real steering wheel, with instruments and footwell.
dash=box('Dashboard',(.41,0,1.21),(.27,1.4,.31),metal,.08)
for y in [.27,.55]:
    rod('Instrument bezel',(.254,y,1.27),(.232,y,1.27),.088,cream,vertices=20)
    rod('Instrument face',(.23,y,1.27),(.218,y,1.27),.071,dark,vertices=20)
    rod('Gauge needle',(.212,y,1.27),(.21,y+.026,1.31),.006,orange)
for y in [-.5,-.36,-.22]:
    sphere('Dashboard switch',(.248,y,1.28),(.035,.029,.029),orange)
rod('Steering column',(.3,.4,1.13),(-.05,.4,1.34),.035,metal)
steering=empty('Steering_Wheel',(-.07,.4,1.36),body)
steering['web_part']='steering'
torus('Steering rim',(0,0,0),.205,.026,rubber,parent=steering,rotation=(0,math.pi/2-.3,0))
for a in [math.pi/2,math.pi*7/6,math.pi*11/6]:
    rod('Steering spoke',(0,0,0),(.06*math.sin(a),.18*math.cos(a),.18*math.sin(a)),.018,silver,parent=steering)
sphere('Steering horn',(0,0,0),(.033,.064,.064),orange,parent=steering)
rod('Gear lever',(-.15,0,.82),(-.22,0,1.09),.022,silver)
sphere('Gear knob',(-.22,0,1.1),(.055,.05,.05),cream)

# Bent roll cage and a light ivory sun canopy; open sides keep the seats visible.
for side in [-1,1]:
    y=side*.78
    tube('Roll cage side',[(-1.29,y,.8),(-1.29,y,1.89),(-1.16,y,2.09),(.45,y,2.09),(.64,y,1.92),(.85,y,1.12)],.052,metal)
    rod('Mirror stalk',(.7,y,1.39),(.62,side*1.02,1.48),.027,silver)
    box('Mirror shell',(.6,side*1.04,1.49),(.13,.25,.18),cream,.04)
    box('Mirror face',(.524,side*1.04,1.49),(.012,.19,.13),silver,.005)
for x in [-1.16,.43]:
    rod('Roof crossbar',(x,-.78,2.09),(x,.78,2.09),.048,metal)
box('Sun canopy',(-.35,0,2.16),(1.94,1.82,.1),cream,.045)
box('Canopy orange stripe',(-.35,0,2.216),(1.75,.21,.013),orange,.004)
for side in [-1,1]:
    box('Canopy edge',(-.35,side*.9,2.15),(1.82,.055,.085),teal,.022)

# A paw badge on the nose makes the vehicle belong to DogDash.
sphere('Paw pad',(1.25,0,1.265),(.1,.1,.012),teal)
for x,y in [(1.37,-.09),(1.42,-.03),(1.42,.045),(1.36,.1)]:
    sphere('Paw toe',(x,y,1.264),(.044,.034,.012),teal)

wheel_roots=[]
for x, axle in [(1.12,'front'),(-1.15,'rear')]:
    for side, suffix in [(1,'left'),(-1,'right')]:
        center=(x,side*1.025,.54)
        carrier=empty(f'Suspension_{axle}_{suffix}',center,vehicle)
        carrier['web_part']=f'carrier_{axle}_{suffix}'
        steer=empty(f'Steer_{axle}_{suffix}',parent=carrier)
        steer['web_part']=f'steer_{axle}_{suffix}'
        wheel=empty(f'Wheel_{axle}_{suffix}',parent=steer)
        wheel['web_part']=f'wheel_{axle}_{suffix}'
        wheel_roots.append(wheel)
        torus('All terrain tyre',(0,0,0),.377,.157,rubber,parent=wheel,rotation=(math.pi/2,0,0))
        # Two staggered rows of tread blocks form a rounded chevron pattern.
        for k in range(24):
            for row in [-1,1]:
                a=2*math.pi*(k+(row+1)*.12)/24
                block=box('Tread block',(.511*math.sin(a),row*.093,.511*math.cos(a)),(.103,.15,.055),treadmat,.015,parent=wheel)
                block.rotation_euler.y=a;block.rotation_euler.z=row*.23
        rod('Wheel alloy',(0,-.135,0),(0,.135,0),.29,cream,parent=wheel,vertices=24)
        for face in [-1,1]:
            torus('Alloy rim lip',(0,face*.14,0),.27,.025,silver,parent=wheel,rotation=(math.pi/2,0,0))
            rod('Hub cap',(0,face*.14,0),(0,face*.175,0),.105,teal,parent=wheel,vertices=20)
            for bolt in range(5):
                a=bolt/5*math.pi*2
                sphere('Wheel bolt',(.155*math.cos(a),face*.156,.155*math.sin(a)),(.024,.015,.024),silver,parent=wheel)
                rod('Alloy vent',(.225*math.cos(a),face*.142,.225*math.sin(a)),(.225*math.cos(a),face*.151,.225*math.sin(a)),.037,dark,parent=wheel,vertices=10)
        # Visible wishbones and coiled spring, editable separately in Blender.
        rod('Wishbone front',(x-.24,side*.49,.53),(x,side*.9,.52),.036,silver)
        rod('Wishbone rear',(x+.24,side*.49,.53),(x,side*.9,.52),.036,silver)
        a=Vector((x,side*.66,.97));b=Vector((x,side*.88,.57))
        rod('Damper piston',a,b,.026,silver)
        axis=(b-a).normalized();u=axis.cross(Vector((1,0,0))).normalized();v=axis.cross(u)
        points=[]
        for k in range(65):
            t=k/64;angle=t*math.pi*12
            p=a.lerp(b,t)+.06*(math.cos(angle)*u+math.sin(angle)*v)
            points.append(tuple(p))
        tube('Coil spring',points,.012,orange)

# Web export uses evaluated geometry and merges by material within each moving
# part, so detailed Blender objects remain editable without hundreds of draw calls.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
conversion=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
parts=[obj for obj in bpy.data.objects if obj.type=='EMPTY' and 'web_part' in obj]
part_set=set(parts)
export={'name':'DogDash Trail Buggy','parts':[],'materials':{},'triangles':0}
for part in parts:
    parent=part.parent if part.parent in part_set else None
    parent_matrix=parent.matrix_world if parent else vehicle.matrix_world
    local=conversion @ (parent_matrix.inverted() @ part.matrix_world) @ conversion.inverted()
    pdata={'name':part['web_part'],'parent':parent['web_part'] if parent else None,'matrix':[round(local[r][c],6) for c in range(4) for r in range(4)],'meshes':[]}
    buckets={}
    for obj in all_parts:
        ancestor=obj.parent
        while ancestor and ancestor not in part_set:
            ancestor=ancestor.parent
        if ancestor!=part:continue
        evaluated=obj.evaluated_get(deps)
        if obj.type not in {'MESH','CURVE','FONT'}:continue
        mesh=evaluated.to_mesh()
        if mesh is None:continue
        mesh.calc_loop_triangles()
        transform=conversion @ part.matrix_world.inverted() @ obj.matrix_world
        normal_matrix=transform.to_3x3().inverted().transposed()
        for tri in mesh.loop_triangles:
            mat=mesh.materials[tri.material_index] if mesh.materials else cream
            bucket=buckets.setdefault(mat.name,{'material':mat.name,'positions':[],'normals':[]})
            for loop_index in tri.loops:
                vi=mesh.loops[loop_index].vertex_index
                p=transform @ mesh.vertices[vi].co
                n=(normal_matrix @ mesh.corner_normals[loop_index].vector).normalized()
                bucket['positions'].extend(round(c,5) for c in p)
                bucket['normals'].extend(round(c,4) for c in n)
            export['triangles']+=1
        evaluated.to_mesh_clear()
    # Indexed, binary attributes keep the self-contained game file compact.
    for bucket in buckets.values():
        vertices={};positions=[];normals=[];indices=[]
        for k in range(0,len(bucket['positions']),3):
            p=tuple(bucket['positions'][k:k+3]);n=tuple(round(v*127) for v in bucket['normals'][k:k+3]);key=p+n
            if key not in vertices:
                vertices[key]=len(positions)//3;positions.extend(p);normals.extend(n)
            indices.append(vertices[key])
        bucket['positions']=base64.b64encode(struct.pack('<'+'f'*len(positions),*positions)).decode()
        bucket['normals']=base64.b64encode(struct.pack('<'+'b'*len(normals),*normals)).decode()
        bucket['indices']=base64.b64encode(struct.pack('<'+'I'*len(indices),*indices)).decode()
    pdata['meshes']=list(buckets.values());export['parts'].append(pdata)
for mat in bpy.data.materials:
    if not mat.use_nodes:continue
    bsdf=mat.node_tree.nodes.get('Principled BSDF')
    if not bsdf:continue
    export['materials'][mat.name]={'color':list(bsdf.inputs['Base Color'].default_value)[:3],'roughness':bsdf.inputs['Roughness'].default_value,'metalness':bsdf.inputs['Metallic'].default_value,'emissive':list(bsdf.inputs['Emission Color'].default_value)[:3],'emissiveIntensity':bsdf.inputs['Emission Strength'].default_value}
(OUT/'buggy-model.js').write_text('window.DOGDASH_BUGGY = '+json.dumps(export,separators=(',',':'))+';\n')

# Keep a standard GLB as well as the offline browser representation.
bpy.ops.object.select_all(action='DESELECT')
vehicle.select_set(True)
for obj in all_parts+parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active=vehicle
bpy.ops.export_scene.gltf(filepath=str(OUT/'trail-buggy.glb'),export_format='GLB',use_selection=True,export_apply=True,export_extras=True,export_animations=False)

# Studio lighting and cameras are saved in the .blend, excluded from game assets.
studio=bpy.data.collections.new('STUDIO - excluded from exports');bpy.context.scene.collection.children.link(studio)
def studio_object(obj):
    for col in list(obj.users_collection):col.objects.unlink(obj)
    studio.objects.link(obj)
    return obj

floor=box('Studio floor',(0,0,-.095),(200,200,.12),material('Studio sand',(.13,.2,.21),.9),0,parent=None)
studio_object(floor)
def area(name,loc,power,size,color):
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=color
    obj=bpy.data.objects.new(name,data);studio.objects.link(obj);obj.location=loc
    obj.rotation_euler=(Vector((0,0,.9))-obj.location).to_track_quat('-Z','Y').to_euler()
area('Large warm softbox',(3,-4,7),900,5,(1,.87,.69))
area('Cool fill',(1,5,4),700,4,(.65,.85,1))
area('Canopy rim',(-4,-1,5),1100,3,(1,.92,.77))
scene=bpy.context.scene
scene.world.color=(.18,.18,.18)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True
scene.render.resolution_x=1400;scene.render.resolution_y=1050;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.render.film_transparent=False
def camera(name,loc,target,scale):
    data=bpy.data.cameras.new(name);data.type='ORTHO';data.ortho_scale=scale
    obj=bpy.data.objects.new(name,data);studio.objects.link(obj);obj.location=loc
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj
hero=camera('01 - front three-quarter',(6,-7,4.4),(0,0,1.05),6.6)
rear=camera('02 - cockpit and companion',(-5,6,4.6),(-.2,0,1),6.3)
scene.camera=hero
scene.render.filepath=str(OUT/'buggy-preview.png')
# Open Blender on the hero view with a useful material preview.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.type='MATERIAL'
scene['model_notes']='Editable parts, bevel modifiers, wheel/steering pivots. Exported at metre scale. See models/buggy/README.md.'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'models'/'buggy'/'trail-buggy.blend'))
print('DOGDASH_EXPORT',json.dumps({'triangles':export['triangles'],'parts':len(parts),'web_bytes':(OUT/'buggy-model.js').stat().st_size}),flush=True)
bpy.ops.render.render(write_still=True)
scene.camera=rear;scene.render.filepath=str(OUT/'buggy-rear.png');bpy.ops.render.render(write_still=True)
print('DOGDASH_DONE',flush=True)

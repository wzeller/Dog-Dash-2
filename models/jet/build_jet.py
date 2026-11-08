"""Build the DogDash display jet in Blender and export its moving parts.

A Blue Angels-style twin-tail fighter in navy blue and yellow with a bubble
canopy, articulated ailerons, elevator and rudders, retracting gear and two
bomb racks. Uses the buggy's mesh helpers and export pipeline without
rebuilding the buggy. +X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'jet'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Display_Jet')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'A display-team jet in navy and yellow. Fast, loud, and it drops bombs.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def loft(name, sections, mat, bevel=.02, parent=body, smooth=True, y0=0):
    verts=[];n=len(sections[0][1])
    for x,ring in sections:verts += [(x,y0+y,z) for y,z in ring]
    faces=[]
    for s in range(len(sections)-1):
        for k in range(n):
            a=s*n+k;b=s*n+(k+1)%n;faces.append((a,b,b+n,a+n))
    faces.append(tuple(range(n-1,-1,-1)));faces.append(tuple(range((len(sections)-1)*n,len(sections)*n)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');obj.select_set(False)
    for poly in mesh.polygons:poly.use_smooth=smooth
    return finish(obj,name,mat,parent,bevel)

def ellipse(ry, rz, cz=0, n=16):
    return [(ry*math.cos(i/n*math.tau), cz+rz*math.sin(i/n*math.tau)) for i in range(n)]

def plate(name, pts, thickness, mat, parent=body, bevel=.02, z0=0):
    """A flat wing or fin from an (x,y) outline, extruded in z around z0."""
    verts=[(x,y,z0+z) for z in [-thickness/2,thickness/2] for x,y in pts]
    n=len(pts);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(f)) for f in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)

navy = material('Navy enamel', (.012,.07,.34), .28, .25)
yellow = material('Display yellow', (.95,.72,.05), .3, .2)
glass = material('Cockpit glass', (.25,.5,.65), .08, .2)
heat = material('Afterburner glow', (1,.45,.1), .3, .1, 2.5)
bombshell = material('Bomb olive', (.22,.26,.14), .5, .3)

# Fuselage lofted nose to tail, flattened and widened through the intakes.
loft('Fuselage',[(5.9,ellipse(.06,.05,.95,16)),(5.2,ellipse(.3,.3,1.0)),(4.0,ellipse(.55,.52,1.05)),(2.6,ellipse(.78,.6,1.1)),(1.0,ellipse(1.0,.62,1.12)),(-1.2,ellipse(1.05,.6,1.12)),(-3.2,ellipse(.95,.56,1.12)),(-4.8,ellipse(.8,.5,1.12)),(-5.6,ellipse(.62,.42,1.12))],navy,.02)
loft('Canopy',[(3.6,ellipse(.2,.02,1.58,12)),(3.0,ellipse(.46,.5,1.6,12)),(1.6,ellipse(.5,.6,1.62,12)),(.2,ellipse(.44,.48,1.6,12)),(-.6,ellipse(.3,.12,1.55,12))],glass,.01)
loft('Canopy frame',[(3.65,ellipse(.21,.03,1.575,12)),(3.4,ellipse(.3,.2,1.58,12)),(3.3,ellipse(.3,.2,1.58,12))],yellow,.01)
box('Spine',(-1.5,0,1.72),(4.2,.5,.16),navy,.05)
for side in [-1,1]:
    loft('Engine intake',[(2.0,ellipse(.42,.36,.9,12)),(.4,ellipse(.46,.4,.92,12)),(-5.4,ellipse(.4,.34,.95,12))],navy,.02,y0=side*1.18)
    rod('Exhaust nozzle',(-5.4,side*1.18,.95),(-6.1,side*1.18,.95),.34,metal,vertices=20)
    rod('Afterburner',(-6.08,side*1.18,.95),(-6.12,side*1.18,.95),.26,heat,vertices=18)
    rod('Intake lip',(2.0,side*1.18,.9),(2.08,side*1.18,.9),.44,yellow,vertices=18)
    rod('Intake throat',(2.06,side*1.18,.9),(2.1,side*1.18,.9),.36,dark,vertices=18)
    # Fixed wings with a yellow leading stripe; the ailerons and rudders turn as their own parts.
    plate('Wing',[(1.6,side*1.2),(-.3,side*4.9),(-1.9,side*4.9),(-2.4,side*1.2)],.14,navy,bevel=.03,z0=1.05)
    plate('Wing stripe',[(1.55,side*1.3),(-.2,side*4.85),(-.35,side*4.85),(1.3,side*1.3)],.16,yellow,bevel=.01,z0=1.05)
    ail=part(f"aileron_{'left' if side>0 else 'right'}",(-1.9,side*3.4,1.12))
    plate('Aileron',[(0,side*-1.1),(0,side*1.5),(-.55,side*1.5),(-.55,side*-1.1)],.1,yellow,ail,.015)
    plate('Stabilizer',[(-4.2,side*.9),(-5.2,side*2.6),(-6.0,side*2.6),(-6.0,side*.9)],.1,navy,bevel=.025,z0=1.12)
    verts=[(-3.2,side*.9,1.4),(-5.3,side*.9,1.4),(-5.9,side*1.25,3.2),(-4.9,side*1.25,3.2)]
    mesh=bpy.data.meshes.new('Twin tail');mesh.from_pydata(verts+[(x,y+side*.08,z) for x,y,z in verts],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);mesh.update()
    tail=bpy.data.objects.new('Twin tail',mesh);bpy.context.collection.objects.link(tail);finish(tail,'Twin tail',navy,body,.02)
    text('Tail number','02',(-5.2,side*1.27,2.5),.45,yellow,(math.pi/2,0,0 if side<0 else math.pi))
    rud=part(f"rudder_{'left' if side>0 else 'right'}",(-5.5,side*1.14,2.3))
    rudv=[(0,0,-.85),(-.4,0,-.85),(-.55,0,.9),(-.1,0,.9)]
    rm=bpy.data.meshes.new('Rudder');rm.from_pydata([(x,y-.03,z) for x,y,z in rudv]+[(x,y+.03,z) for x,y,z in rudv],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);rm.update()
    ro=bpy.data.objects.new('Rudder',rm);bpy.context.collection.objects.link(ro);finish(ro,'Rudder',yellow,rud,.01)
    # Bomb rack with two bombs under each wing.
    box('Bomb rack',(-.6,side*3.0,.78),(1.4,.14,.3),metal,.02)
    for k,bx in enumerate([.0,-1.1]):
        bomb=part(f"bomb_{'left' if side>0 else 'right'}_{k}",(bx-.6,side*3.0,.5))
        rod('Bomb body',(-.55,0,0),(.55,0,0),.13,bombshell,bomb,14)
        sphere('Bomb nose',(.6,0,0),(.2,.13,.13),yellow,bomb)
        for f in [(0,.17),(0,-.17),(.17,0),(-.17,0)]:
            box('Bomb fin',(-.6,f[0],f[1]),(.22,.04 if f[0] else .16,.16 if f[0] else .04),yellow,.004,parent=bomb)
elev=part('elevator',(-5.1,0,1.12))
plate('Elevator',[(0,-2.5),(0,2.5),(-.7,2.5),(-.7,-2.5)],.09,yellow,elev,.015)
text('Fuselage lettering','DOG DASH',(3.3,-.7,1.1),.2,yellow,(math.pi/2,0,0))
text('Fuselage lettering','DOG DASH',(3.3,.7,1.1),.2,yellow,(math.pi/2,0,math.pi))
box('Yellow belly stripe',(0,0,.52),(7.5,.4,.05),yellow,.01)
sphere('Nose light',(5.95,0,.95),(.06,.06,.06),lamp)
# Cockpit: seat, pilot pivot and a head-up display.
box('Ejection seat',(1.2,0,1.05),(.5,.55,.7),dark,.04)
box('Seat back',(.85,0,1.35),(.16,.5,.6),dark,.04)
box('Instrument panel',(2.3,0,1.3),(.3,.6,.3),dark,.03)
box('Head-up display',(2.6,0,1.55),(.03,.3,.22),glass,.004)
# Retractable gear: nose and two mains, each a part that folds up in flight.
for name,loc,side in [('gear_nose',(3.6,0,.5),0),('gear_left',(-.6,.95,.56),1),('gear_right',(-.6,-.95,.56),-1)]:
    g=part(name,loc)
    rod('Gear strut',(0,0,0),(0,0,-.36),.05,silver,g)
    rod('Gear wheel',(0,-.09,-.38),(0,.09,-.38),.17,rubber,g,16)
    rod('Wheel hub',(0,-.1,-.38),(0,.1,-.38),.08,cream,g,12)
    box('Gear door',(.0,side*.14 if side else .14,-.15),(.5,.03,.34),navy,.01,parent=g)

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Display Jet').replace('DOGDASH_BUGGY','DOGDASH_JET').replace("'trail-buggy.glb'","'display-jet.glb'").replace("'trail-buggy.blend'","'display-jet.blend'").replace('buggy','jet')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('resolution_x=1400','resolution_x=1200').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(11,-12,7),(-.2,0,1.1),12.5')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-10,10,6.5),(-.5,0,1.2),12.5')
exec(compile(tail,str(SOURCE),'exec'))

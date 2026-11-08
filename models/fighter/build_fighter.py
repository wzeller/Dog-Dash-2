"""Build the DogDash battle plane in Blender and export its moving parts.

A 1940s-style single-seat fighter in olive drab with shark teeth on the
cowl, a three-blade propeller, bubble canopy, articulated ailerons,
elevator and rudder, folding main gear and two machine guns in each wing.
Uses the buggy's mesh helpers and export pipeline without rebuilding the
buggy. +X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'fighter'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Battle_Plane')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'A shark-toothed fighter in olive drab. Four wing guns and a growling radial engine.'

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
    verts=[(x,y,z0+z) for z in [-thickness/2,thickness/2] for x,y in pts]
    n=len(pts);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(f)) for f in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)

olive = material('Olive drab', (.16,.19,.09), .55, .15)
grey = material('Underside grey', (.55,.58,.56), .5, .1)
red = material('Shark red', (.75,.06,.05), .35, .1)
white = material('Tooth white', (.92,.9,.84), .4, .05)
glass = material('Cockpit glass', (.25,.5,.65), .08, .2)
flash = material('Muzzle flash', (1,.8,.3), .3, .1, 3.0)
star = material('Star white', (.95,.95,.92), .4, .05)

# Fuselage: fat radial cowl, tapering to a slim tail.
loft('Fuselage',[(4.3,ellipse(.48,.48,1.05,16)),(3.9,ellipse(.66,.66,1.05)),(2.4,ellipse(.7,.72,1.08)),(.8,ellipse(.62,.7,1.12)),(-1.0,ellipse(.5,.6,1.18)),(-2.8,ellipse(.36,.45,1.22)),(-4.2,ellipse(.2,.3,1.28)),(-4.8,ellipse(.1,.2,1.3))],olive,.02)
loft('Belly',[(3.0,ellipse(.5,.3,.85,12)),(.6,ellipse(.55,.35,.82,12)),(-1.4,ellipse(.4,.28,.9,12)),(-3.0,ellipse(.22,.18,1.0,12))],grey,.02)
loft('Cowl ring',[(4.35,ellipse(.5,.5,1.05,18)),(4.25,ellipse(.62,.62,1.05,18)),(3.9,ellipse(.66,.66,1.05,18))],red,.01)
for k in range(7):
    a=k/7*math.tau;box('Exhaust stub',(3.4,.68*math.cos(a),1.05+.68*math.sin(a)),(.3,.08,.08),dark,.01)
# Shark mouth: red lips with white teeth along the lower cowl.
for side in [-1,1]:
    plate('Shark lip',[(4.1,side*.1),(3.0,side*.62),(2.4,side*.66),(3.2,side*.3)],.06,red,bevel=.005,z0=.72)
    for k in range(5):
        box('Shark tooth',(3.9-k*.32,side*(.36+k*.07),.8),(.18,.06,.22),white,.004)
    sphere('Shark eye',(3.3,side*.6,1.4),(.12,.06,.12),white)
    sphere('Shark pupil',(3.37,side*.63,1.4),(.06,.04,.06),dark)
# Propeller and spinner.
prop=part('propeller',(4.55,0,1.05))
sphere('Spinner',(0,0,0),(.32,.26,.26),red,prop)
for k in range(3):
    a=k/3*math.tau
    blade=plate('Prop blade',[(.05,0),(.05,.2),(-.03,1.55),(-.1,1.6),(-.12,.2)],.05,dark,prop,.005)
    blade.rotation_euler=(a,0,0);blade.location=(.08,0,0)
loft('Canopy',[(1.9,ellipse(.2,.02,1.72,12)),(1.5,ellipse(.42,.46,1.74,12)),(.4,ellipse(.46,.5,1.76,12)),(-.7,ellipse(.4,.42,1.74,12)),(-1.5,ellipse(.3,.2,1.7,12))],glass,.01)
loft('Canopy frame',[(1.95,ellipse(.21,.03,1.715,12)),(1.75,ellipse(.3,.2,1.72,12)),(1.65,ellipse(.3,.2,1.72,12))],olive,.01)
box('Headrest',(-.5,0,1.9),(.3,.3,.3),dark,.03)
for side in [-1,1]:
    plate('Wing',[(1.4,side*.6),(.4,side*5.4),(-1.0,side*5.4),(-1.5,side*.6)],.16,olive,bevel=.03,z0=.95)
    plate('Wing underside',[(1.35,side*.65),(.38,side*5.35),(-.98,side*5.35),(-1.45,side*.65)],.08,grey,bevel=.01,z0=.88)
    # Insignia on the wing.
    sphere('Roundel',(-.2,side*3.6,1.05),(.5,.5,.02),white)
    sphere('Roundel centre',(-.2,side*3.6,1.06),(.26,.26,.02),red)
    ail=part(f"aileron_{'left' if side>0 else 'right'}",(-1.0,side*3.9,1.0))
    plate('Aileron',[(0,side*-1.2),(0,side*1.5),(-.5,side*1.5),(-.5,side*-1.2)],.1,olive,ail,.015)
    # Two machine guns per wing, with a flash part at each muzzle.
    for k,gy in enumerate([1.9,2.6]):
        rod('Wing gun',(.3,side*gy,.95),(1.9,side*gy,.95),.05,dark,vertices=10)
        g=part(f"gun_{'left' if side>0 else 'right'}_{k}",(1.95,side*gy,.95))
        sphere('Gun flash',(.12,0,0),(.22,.1,.1),flash,g)
    plate('Stabilizer',[(-3.4,side*.3),(-3.8,side*1.9),(-4.6,side*1.9),(-4.6,side*.3)],.1,olive,bevel=.025,z0=1.3)
    # Main gear folds outward into the wing.
    g=part(f"gear_{'left' if side>0 else 'right'}",(.2,side*1.5,.9))
    rod('Gear strut',(0,0,0),(0,0,-.75),.06,silver,g)
    rod('Gear wheel',(0,-.1,-.78),(0,.1,-.78),.26,rubber,g,16)
    rod('Wheel hub',(0,-.11,-.78),(0,.11,-.78),.1,cream,g,12)
    box('Gear door',(0,side*-.2,-.35),(.55,.03,.7),olive,.01,parent=g)
elev=part('elevator',(-4.5,0,1.3))
plate('Elevator',[(0,-1.9),(0,1.9),(-.5,1.9),(-.5,-1.9)],.09,olive,elev,.015)
verts=[(-2.6,0,1.5),(-4.4,0,1.5),(-4.7,0,2.9),(-3.9,0,2.9)]
mesh=bpy.data.meshes.new('Fin');mesh.from_pydata([(x,y-.05,z) for x,y,z in verts]+[(x,y+.05,z) for x,y,z in verts],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);mesh.update()
fin=bpy.data.objects.new('Fin',mesh);bpy.context.collection.objects.link(fin);finish(fin,'Fin',olive,body,.02)
rud=part('rudder',(-4.55,0,2.2))
rudv=[(0,0,-.7),(-.35,0,-.7),(-.5,0,.7),(-.1,0,.7)]
rm=bpy.data.meshes.new('Rudder');rm.from_pydata([(x,y-.04,z) for x,y,z in rudv]+[(x,y+.04,z) for x,y,z in rudv],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);rm.update()
ro=bpy.data.objects.new('Rudder',rm);bpy.context.collection.objects.link(ro);finish(ro,'Rudder',red,rud,.01)
text('Tail number','DD-7',(-3.9,-.06,2.1),.3,white,(math.pi/2,0,0))
text('Tail number','DD-7',(-3.9,.06,2.1),.3,white,(math.pi/2,0,math.pi))
text('Nose name','PEBBLE',(2.4,-.72,1.3),.18,white,(math.pi/2,0,0))
text('Nose name','PEBBLE',(2.4,.72,1.3),.18,white,(math.pi/2,0,math.pi))
# Tail wheel, seat and instruments.
tw=part('gear_tail',(-4.0,0,.95))
rod('Tail strut',(0,0,0),(0,0,-.3),.03,silver,tw)
rod('Tail wheel',(0,-.05,-.33),(0,.05,-.33),.11,rubber,tw,12)
box('Pilot seat',(-.1,0,1.2),(.5,.55,.6),dark,.04)
box('Seat back',(-.45,0,1.5),(.16,.5,.6),dark,.04)
box('Instrument panel',(.9,0,1.45),(.3,.6,.3),dark,.03)
box('Gunsight',(1.2,0,1.7),(.03,.2,.18),glass,.004)

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Battle Plane').replace('DOGDASH_BUGGY','DOGDASH_FIGHTER').replace("'trail-buggy.glb'","'battle-plane.glb'").replace("'trail-buggy.blend'","'battle-plane.blend'").replace('buggy','fighter')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('resolution_x=1400','resolution_x=1200').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(9,-10,6),(-.2,0,1.1),10.5')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-8,8,5.5),(-.5,0,1.2),10.5')
exec(compile(tail,str(SOURCE),'exec'))

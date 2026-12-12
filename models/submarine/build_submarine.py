"""Build one of the three black bomber submarines in Blender and export its moving parts.

Run with MODEL=sub1 | sub2 | sub3 (different names and pennant numbers). A 70 m
black boat as close to a real missile submarine as the game's pipeline allows: a
lofted teardrop hull with a flattened casing of anechoic tiles, a rounded sail
with fairwater planes, periscope and masts, two rows of missile hatches aft of
the sail, cruciform stern planes and rudder, a seven-blade skewed propeller, bow
sonar dome and torpedo shutters, escape trunks, cleats, deck drains, a safety
track and navigation lights. Parts: propeller (spins), planes (tilt), rudder,
periscope (raises). +X forward, +Y left, +Z up; metres; waterline at z 2.4 surfaced.
"""
import os, math
from pathlib import Path
MODEL = os.environ.get('MODEL', 'sub1')
NAMES = {'sub1': ('DDS ORCA', 'S-91'), 'sub2': ('DDS SHADOW', 'S-92'), 'sub3': ('DDS NIGHTFALL', 'S-93')}
NAME, PENNANT = NAMES[MODEL]
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'submarine'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Submarine_' + MODEL)
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = NAME + ': a 70 m black bomber submarine with a missile deck, fairwater planes and a seven-blade propeller.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def loft(name, sections, mat, bevel=.0, parent=body, smooth=True, cap=True):
    verts=[];n=len(sections[0][1])
    for x,ring in sections:verts += [(x,y,z) for y,z in ring]
    faces=[]
    for s in range(len(sections)-1):
        for k in range(n):
            a=s*n+k;b=s*n+(k+1)%n;faces.append((a,b,b+n,a+n))
    if cap:faces.append(tuple(range(n-1,-1,-1)));faces.append(tuple(range((len(sections)-1)*n,len(sections)*n)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');obj.select_set(False)
    for poly in mesh.polygons:poly.use_smooth=smooth
    return finish(obj,name,mat,parent,bevel)

def plate(name, pts, thickness, mat, parent=body, bevel=.02, z0=0):
    verts=[(x,y,z0+z) for z in [-thickness/2,thickness/2] for x,y in pts]
    n=len(pts);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(f)) for f in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)

def ring(r, cz=0, n=32, flat=None):
    """A hull section: a circle, optionally flattened on top (the casing) by clamping z."""
    out=[]
    for i in range(n):
        a=i/n*math.tau;y=r*math.cos(a);z=cz+r*math.sin(a)
        if flat is not None and z>flat:z=flat
        out.append((y,z))
    return out

tiles = material('Anechoic tiles', (.006,.006,.008), .82, .02)
casing = material('Casing', (.01,.01,.012), .75, .04)
dome = material('Sonar dome', (.04,.035,.04), .35, .05)
steel = material('Steel', (.22,.24,.27), .35, .7)
bronze = material('Bronze', (.42,.3,.16), .3, .85)
white = material('White', (.9,.9,.88), .4, .05)
red = material('Draft red', (.55,.08,.06), .6, .05)
navred = material('Nav red', (1,.1,.08), .3, .1, 3)
navgreen = material('Nav green', (.1,1,.2), .3, .1, 3)
amber = material('Window amber', (1,.7,.3), .3, .1, 1.5)
rubber = material('Rubber', (.03,.03,.03), .9, 0)

# ── Hull: a teardrop loft, slightly flattened along the top where the casing sits ──
R=4.1
hull=loft('Hull',[(35.5,ring(.3,0)),(33.5,ring(1.4,0)),(31,ring(2.5,0)),(27,ring(3.3,0)),(22,ring(3.8,0,flat=3.95)),(16,ring(R,0,flat=3.95)),(8,ring(R,0,flat=3.95)),(-8,ring(R,0,flat=3.95)),(-18,ring(3.9,0,flat=3.95)),(-25,ring(3.2,0)),(-30,ring(2.3,0)),(-33.5,ring(1.3,0)),(-35.5,ring(.55,0))],tiles,.0)
loft('Sonar dome',[(36.2,ring(.15,0)),(35.4,ring(.9,0)),(34.2,ring(1.6,0)),(33.2,ring(1.9,0))],dome,.0)
# casing: a long flattened deck with a raised centre spine, drains along the sides and a white safety track
plate('Casing',[(20,-1.7),(22.5,-.9),(23.2,0),(22.5,.9),(20,1.7),(-17,1.9),(-20,1.0),(-21,0),(-20,-1.0),(-17,-1.9)],.28,casing,bevel=.04,z0=3.98)
box('Safety track',(1,0,4.14),(40,.12,.02),white,.002)
for x in range(-16,20,3):
    for side in [-1,1]:
        box('Deck drain',(x,side*1.55,4.12),(1.2,.18,.06),rubber,.002)
# waterline and draft marks
loft('Waterline band',[(30,ring(2.62,0)),(24,ring(3.66,0)),(16,ring(R+.02,0)),(-8,ring(R+.02,0)),(-20,ring(3.78,0)),(-27,ring(2.9,0))],casing,.0,cap=False)
for k,z in enumerate([1.6,2.0,2.4,2.8]):
    text('Draft mark',str(5+k),(30.5-z*0,-math.sqrt(max(0.1,2.9**2-z**2)),z),.28,white,(math.pi/2,0,0))

# ── Sail: a rounded fairwater with a cap, fairwater planes (part), masts and periscope (part), bridge cockpit ──
sail=box('Sail',(13,0,7.0),(10.5,2.5,6.2),casing,.6)
box('Sail cap',(13,0,10.15),(10.9,2.9,.3),casing,.08)
box('Sail leading edge',(18.1,0,7.0),(.9,1.6,6.0),casing,.4)
box('Bridge cockpit',(16.2,0,10.45),(2.2,1.6,.5),rubber,.05)
box('Cockpit coaming',(16.2,0,10.75),(2.4,1.8,.12),casing,.02)
for side in [-1,1]:
    box('Sail window',(17.4,side*.5,9.6),(.3,.5,.3),amber,.004)
planes=part('planes',(14,0,8.2))
for side in [-1,1]:
    pl=plate('Fairwater plane',[(1.6,side*1.2),(1.2,side*4.4),(-.6,side*4.4),(-1.2,side*1.2)],.26,casing,parent=planes,bevel=.06)
periscope=part('periscope',(12.6,-.4,10.2))
rod('Periscope',(0,0,0),(0,0,3.2),.11,steel,parent=periscope);box('Periscope head',(.1,0,3.3),(.5,.25,.3),steel,.02,parent=periscope)
rod('Radar mast',(11.2,.4,10.2),(11.2,.4,13.0),.1,steel);box('Radar mast head',(11.2,.4,13.1),(.6,.9,.25),steel,.02)
rod('Comms mast',(10.0,-.3,10.2),(10.0,-.3,12.4),.08,steel);sphere('Comms dome',(10.0,-.3,12.5),(.22,.22,.3),white)
rod('Snorkel',(9.0,.3,10.2),(9.0,.3,11.6),.14,casing);box('Snorkel head',(9.0,.3,11.75),(.5,.4,.3),casing,.02)
sphere('Nav light port',(16.4,1.3,9.9),(.08,.08,.08),navred);sphere('Nav light starboard',(16.4,-1.3,9.9),(.08,.08,.08),navgreen)

# ── Missile deck: two rows of eight hatches aft of the sail, with seams and hinges ──
for k in range(8):
    x=2.5-k*3.1
    for side in [-1,1]:
        box('Missile hatch',(x,side*1.0,4.2),(2.4,1.7,.12),casing,.02)
        box('Hatch seam',(x,side*1.0,4.27),(2.2,.06,.02),rubber,.002)
        box('Hatch hinge',(x,side*1.95,4.24),(1.4,.1,.1),steel,.01)
# escape trunks, cleats, bollards
for x in [22,-27]:
    torus('Escape trunk',(x,0,4.18),.55,.08,steel,rotation=(0,0,0))
for x in [25,18,-10,-26]:
    for side in [-1,1]:
        box('Cleat',(x,side*1.5,4.3),(.6,.14,.14),steel,.01)
rod('Bollard',(23,0,4.1),(23,0,4.6),.14,steel)

# ── Stern: cruciform control surfaces (rudder part), stern planes, a seven-blade skewed propeller (part) ──
rudder=part('rudder',(-31.5,0,0))
for sgn,name in [(1,'Upper rudder blade'),(-1,'Lower rudder blade')]:
    verts=[(1.6,0,0),(-1.9,0,0),(-2.6,0,sgn*3.4),(.6,0,sgn*3.4)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x,y-.14,z) for x,y,z in verts]+[(x,y+.14,z) for x,y,z in verts],[],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);finish(obj,name,casing,rudder,.03)
for side in [-1,1]:
    plate('Stern plane',[(1.8,side*1.0),(.6,side*4.6),(-1.6,side*4.6),(-2.2,side*1.0)],.26,casing,bevel=.05,z0=0)
    plate('Stern plane root',[(2.4,side*.9),(2.0,side*2.0),(-2.6,side*2.0),(-2.8,side*.9)],.34,casing,bevel=.05,z0=0)
# stern planes sit at x -29: translate the two plates there
for ob in bpy.data.objects:
    if ob.name.startswith('Stern plane'):ob.location.x+= -29
prop=part('propeller',(-36.4,0,0))
sphere('Hub',(0,0,0),(.9,.6,.6),bronze,prop)
sphere('Hub cone',(-.9,0,0),(.6,.35,.35),bronze,prop)
for k in range(7):
    a=k/7*math.tau
    b=plate('Prop blade',[(.25,.4),(.2,2.6),(-.35,3.0),(-.6,2.4),(-.3,.4)],.07,bronze,prop,.004)
    b.rotation_mode='XYZ';b.rotation_euler=(a,0,0);b.rotation_euler.rotate_axis('Y',-.5)  # skewed, pitched blades

# ── Bow details: torpedo shutters, bow planes, anchor recess ──
for k in range(3):
    for side in [-1,1]:
        sphere('Torpedo shutter',(31+k*1.2,side*2.4,.9-k*.8),(.42,.08,.42),rubber)
for side in [-1,1]:
    plate('Bow plane',[(.8,side*.6),(.5,side*2.6),(-.5,side*2.6),(-.8,side*.6)],.18,casing,bevel=.03,z0=.6)
for ob in bpy.data.objects:
    if ob.name=='Bow plane':ob.location.x+=24
box('Anchor recess',(29,-2.3,-.4),(1.2,.3,.9),rubber,.01)

# ── Names and pennants on the sail ──
text('Pennant',PENNANT,(13.4,-1.28,7.2),1.0,white,(math.pi/2,0,0))
text('Pennant',PENNANT,(13.4,1.28,7.2),1.0,white,(math.pi/2,0,math.pi))
text('Name',NAME,(2,-1.98,4.4),.5,white,(math.pi/2,0,0))
text('Name',NAME,(2,1.98,4.4),.5,white,(math.pi/2,0,math.pi))

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Submarine '+MODEL).replace('DOGDASH_BUGGY','DOGDASH_'+MODEL.upper()).replace("'trail-buggy.glb'","'"+MODEL+".glb'").replace("'trail-buggy.blend'","'"+MODEL+".blend'").replace("'buggy-model.js'","'"+MODEL+"-model.js'").replace("'buggy-preview.png'","'"+MODEL+"-preview.png'").replace("'buggy-rear.png'","'"+MODEL+"-rear.png'").replace("'models'/'buggy'","'models'/'submarine'")
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=40').replace('resolution_x=1400','resolution_x=1400').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace("area('Large warm softbox',(3,-4,7),900,5","area('Large warm softbox',(40,-60,90),600000,60").replace("area('Cool fill',(1,5,4),700,4","area('Cool fill',(10,70,50),400000,50").replace("area('Canopy rim',(-4,-1,5),1100,3","area('Canopy rim',(-60,-10,60),500000,40")
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(60,-80,34),(0,0,4),80').replace('(-5,6,4.6),(-.2,0,1),6.3','(-70,60,30),(-2,0,4),80')
exec(compile(tail,str(SOURCE),'exec'))

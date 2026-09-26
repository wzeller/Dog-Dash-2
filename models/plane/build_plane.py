"""Build the Cove Hopper bush plane. Metres, +X nose, +Y left, +Z up."""
from pathlib import Path
SOURCE=Path(__file__).resolve().parents[1]/'buggy'/'build_buggy.py'
shared=SOURCE.read_text()
helpers=shared.split('# Low central tub;')[0].replace("OUT = ROOT / 'assets' / 'buggy'","OUT = ROOT / 'assets' / 'plane'").replace('DogDash_Trail_Buggy','DogDash_Cove_Hopper')
exec(compile(helpers,str(SOURCE),'exec'))
import bmesh
vehicle['description']='Cove Hopper: a friendly high-wing bush plane, sprung tundra tyres and a companion cockpit.'
glass=material('Cockpit glass',(.32,.64,.69),.16)
glass.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.25
glass.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.45
green=material('Green navigation light',(.1,.9,.36),.2,emission=2)
def part(name,loc=(0,0,0),parent=body):
    p=empty(name,loc,parent);p['web_part']=name;return p
def solid(name,verts,faces,mat,parent=body,bevel=.025):
    data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)
def loft(name,stations,mat):
    verts=[]
    for x,width,z,height in stations:
        for i in range(16):
            a=i/16*math.tau;verts.append((x,width*math.cos(a),z+height*math.sin(a)))
    faces=[tuple(range(15,-1,-1)),tuple(range((len(stations)-1)*16,len(stations)*16))]
    for s in range(len(stations)-1):
        for i in range(16):faces.append((s*16+i,s*16+(i+1)%16,(s+1)*16+(i+1)%16,(s+1)*16+i))
    obj=solid(name,verts,faces,mat,bevel=0)
    for f in obj.data.polygons:f.use_smooth=len(f.vertices)==4
    return obj

# Lower cabin is solid; separate windows leave the interior visible.
loft('Ivory lower fuselage',[(-3.35,.12,1.28,.16),(-2.3,.32,1.35,.28),(-1.25,.63,1.3,.42),(.8,.67,1.3,.44),(1.5,.56,1.35,.47)],cream)
loft('Rear cabin shoulder',[(-3.35,.12,1.29,.14),(-2.3,.32,1.46,.36),(-1.22,.62,1.68,.58)],cream)
loft('Orange engine cowling',[(1.4,.56,1.57,.56),(2.0,.58,1.57,.56),(2.43,.46,1.57,.46)],orange)
rod('Dark engine intake',(2.43,0,1.57),(2.45,0,1.57),.37,dark,vertices=32)
for side in [-1,1]:
    box('Lagoon belt line',(-.22,side*.644,1.51),(2.13,.045,.1),teal,.015)
    tube('Tail stripe',[(-1.26,side*.61,1.49),(-2.3,side*.325,1.42),(-3.3,side*.13,1.34)],.038,teal)
    # Large side windows and the angled forward windscreen.
    solid('Cabin side glass',[(-1.2,side*.62,1.62),(.88,side*.62,1.62),(.45,side*.55,2.59),(-1.2,side*.55,2.59)],[(0,1,2,3)],glass,bevel=0)
    tube('Door frame',[(-1.21,side*.65,1.6),(-1.21,side*.57,2.6),(.45,side*.57,2.6),(.91,side*.65,1.6)],.038,cream)
    rod('Window divider',(-.52,side*.64,1.62),(-.52,side*.57,2.6),.029,cream)
    box('Door handle',(-.66,side*.68,1.52),(.18,.035,.04),silver,.015)
    rod('Boarding step',(-.6,side*.73,.9),(.1,side*.73,.9),.035,metal)
    rod('Step hanger',(-.42,side*.64,1.2),(-.42,side*.73,.9),.028,silver)
    tube('Wing lift strut',[(.3,side*.57,1.12),(.05,side*3.5,2.65)],.043,silver)
    tube('Rear wing strut',[(-.65,side*.6,1.18),(-.6,side*3.45,2.64)],.035,silver)
    for x in [1.65,1.84,2.03]:box('Cowling cooling vent',(x,side*.55,1.56),(.06,.028,.25),dark,.025)
    sphere('Landing lamp',(2.08,side*.34,1.79),(.05,.105,.105),lamp)
solid('Front windshield',[(.9,-.62,1.64),(.9,.62,1.64),(.45,.55,2.59),(.45,-.55,2.59)],[(0,1,2,3)],glass,bevel=0)
rod('Windshield centre pillar',(.91,0,1.64),(.46,0,2.61),.025,cream)
box('Cabin roof',(-.39,0,2.62),(1.82,1.2,.12),cream,.07)
box('Cabin floor',(-.17,0,1.08),(2,1.07,.07),dark,.03)
for x in [.05,-.85]:
    box('Lagoon seat cushion',(x,0,1.34),(.48,.65,.16),teal,.07)
    back=box('Lagoon seat back',(x-.24,0,1.65),(.13,.66,.6),teal,.07);back.rotation_euler.y=-.1
box('Instrument panel',(.65,0,1.76),(.16,1.03,.38),dark,.06)
for y in [-.31,0,.31]:
    rod('Ivory instrument bezel',(.555,y,1.81),(.56,y,1.81),.106,cream,vertices=24)
    rod('Instrument face',(.549,y,1.81),(.552,y,1.81),.085,dark,vertices=24)
    rod('Instrument needle',(.544,y-.04,1.78),(.544,y+.025,1.85),.008,white)
stick=part('control_stick',(.17,0,1.27));rod('Control column',(0,0,0),(0,0,.35),.025,silver,stick);rod('Control grip',(0,-.11,.35),(0,.11,.35),.035,rubber,stick)

# High wing and separate trailing-edge surfaces, with rounded orange tips.
box('High wing',(-.07,0,2.73),(1.75,8.4,.17),cream,.085)
for side in [-1,1]:
    box('Teal wing band',(-.07,side*3.65,2.735),(1.75,.22,.18),teal,.05)
    box('Orange wing tip',(-.07,side*4.18,2.73),(1.76,.85,.19),orange,.095)
    ail=part('aileron_'+('left' if side>0 else 'right'),(-.94,side*2.8,2.69))
    box('Aileron',(-.17,0,0),(.34,1.8,.09),cream,.035,ail)
    flap=part('flap_'+('left' if side>0 else 'right'),(-.94,side*1.1,2.69))
    box('Takeoff flap',(-.17,0,0),(.34,1.45,.09),orange,.035,flap)
    sphere('Navigation light',(-.02,side*4.61,2.74),(.09,.06,.065),red if side>0 else green)
box('Tailplane',(-3,0,1.48),(.84,2.6,.1),cream,.05)
elev=part('elevator',(-3.43,0,1.48));box('Moving elevator',(-.14,0,0),(.28,2.55,.08),orange,.035,elev)
solid('Vertical stabilizer',[(-2.67,-.055,1.43),(-3.45,-.055,1.43),(-3.42,-.055,2.57),(-3.06,-.055,2.61),(-2.67,.055,1.43),(-3.45,.055,1.43),(-3.42,.055,2.57),(-3.06,.055,2.61)],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],cream,bevel=.05)
rudder=part('rudder',(-3.45,0,1.48));box('Moving rudder',(-.16,0,.48),(.32,.09,1.02),orange,.045,rudder)
for side in [-1,1]:
    sphere('Teal paw pad',(-3.09,side*.071,2.1),(.1,.015,.09),teal)
    for x,z in [(-3.22,2.2),(-3.14,2.26),(-3.04,2.26),(-2.96,2.2)]:sphere('Paw toe',(x,side*.071,z),(.037,.015,.047),teal)
sphere('Tail beacon',(-3.25,0,2.66),(.07,.07,.06),red)

prop=part('propeller',(2.58,0,1.57))
for side in [-1,1]:
    blade=box('Propeller blade',(0,0,side*.65),(.095,.16,1.13),dark,.07,prop);blade.rotation_euler.z=.2
    box('Propeller ivory tip',(.001,0,side*1.17),(.1,.17,.12),cream,.03,prop)
sphere('Spinner',(.075,0,0),(.24,.16,.16),silver,prop)

# Suspension pivots carry the wheels and sliding lower struts.
for side,name in [(1,'left'),(-1,'right')]:
    carrier=part('gear_'+name,(.48,side*.98,.52))
    rod('Fixed gear strut',(.26,side*.46,1.17),(.45,side*.82,.65),.075,metal)
    rod('Sliding shock',(0,0,0),(-.03,-side*.23,.37),.045,silver,carrier)
    wheel=part('wheel_'+name,parent=carrier)
    torus('Tundra tyre',(0,0,0),.35,.17,rubber,wheel,(math.pi/2,0,0),32)
    rod('Teal wheel hub',(0,-.15,0),(0,.15,0),.2,teal,wheel,24)
    rod('Silver axle',(0,-.18,0),(0,.18,0),.075,silver,wheel)
    for i in range(24):
        a=i/24*math.tau
        for row in [-1,1]:
            b=box('Tread block',(.506*math.cos(a),row*.09,.506*math.sin(a)),(.07,.12,.025),treadmat,.008,wheel);b.rotation_euler.y=math.pi/2-a
tailgear=part('tail_gear',(-3.07,0,.22));rod('Tail spring',(0,0,0),(.25,0,.94),.038,metal,tailgear)
tailwheel=part('wheel_tail',parent=tailgear);torus('Tail tyre',(0,0,0),.15,.07,rubber,tailwheel,(math.pi/2,0,0),24);rod('Tail hub',(0,-.08,0),(0,.08,0),.085,silver,tailwheel)

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Cove Hopper').replace('DOGDASH_BUGGY','DOGDASH_PLANE').replace('buggy','plane').replace('trail-plane','cove-hopper')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=24')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(9,-12,7),(0,0,1.3),11.8')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-9,11,6),(-.2,0,1.4),11.8')
tail=tail.replace('900,5','1800,7').replace('700,4','1400,6').replace('1100,3','2000,5')
exec(compile(tail,str(SOURCE),'exec'))

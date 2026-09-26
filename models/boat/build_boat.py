"""Cove Runner: editable Blender boat and offline game mesh. Metres, +X bow, +Z up."""
from pathlib import Path
SOURCE=Path(__file__).resolve().parents[1]/'buggy'/'build_buggy.py'
shared=SOURCE.read_text()
helpers=shared.split('# Low central tub;')[0].replace("OUT = ROOT / 'assets' / 'buggy'","OUT = ROOT / 'assets' / 'boat'").replace('DogDash_Trail_Buggy','DogDash_Cove_Runner')
exec(compile(helpers,str(SOURCE),'exec'))
import bmesh
vehicle['description']='Cove Runner coastal explorer: sheltered helm, open aft deck, companion seat and steerable outboard.'
glass=material('Sea glass',(.34,.68,.7),.15)
shader=glass.node_tree.nodes.get('Principled BSDF');shader.inputs['Transmission Weight'].default_value=.45;shader.inputs['Alpha'].default_value=.3
deckmat=material('Non slip deck',(.36,.4,.36),.86)
def part(name,loc=(0,0,0),parent=body):
    p=empty(name,loc,parent);p['web_part']=name;return p
def solid(name,verts,faces,mat,parent=body,bevel=.025):
    data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj);return finish(obj,name,mat,parent,bevel)

# Hollow flared hull: closed cross-section includes the inner cockpit and keel.
stations=[(-2.35,.98),(-1.8,1.08),(-.8,1.13),(.4,1.08),(1.35,.88),(2.15,.49),(2.7,.045)]
verts=[]
for x,w in stations:
    rise=max(0,(x-1.1)/1.6)*.5
    for y,z in [(0,-.48+rise),(w*.77,-.06+rise*.4),(w,.95),(w-.045,.97),(max(.015,w-.11),.88),(w*.69,.34),(0,.32),(-w*.69,.34),(-max(.015,w-.11),.88),(-w+.045,.97),(-w,.95),(-w*.77,-.06+rise*.4)]:verts.append((x,y,z))
faces=[]
for i in range(len(stations)-1):
    for j in range(12):faces.append((i*12+j,i*12+(j+1)%12,(i+1)*12+(j+1)%12,(i+1)*12+j))
faces.extend([tuple(range(11,-1,-1)),tuple(range((len(stations)-1)*12,len(stations)*12))])
solid('Ivory V hull',verts,faces,cream)
# Orange stripe follows the flared sides, rubber rail traces the sheer.
for side in [-1,1]:
    stripe=[]
    for x,w in stations:stripe.extend([(x,side*(w*.86+.01),.34),(x,side*(w*.90+.013),.51)])
    solid('Orange hull stripe',stripe,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(len(stations)-1)],orange,bevel=0)
    tube('Rub rail',[(x,side*(w+.014),.94) for x,w in stations],.04,rubber)
    tube('Bow safety rail',[(.65,side*.96,1.32),(1.3,side*.79,1.35),(2.1,side*.45,1.38),(2.6,0,1.39)],.022,silver)
    for x,w in [(1.0,.98),(2,.57)]:rod('Bow rail stanchion',(x,side*w,.96),(x,side*w,1.35),.02,silver)
    tube('Aft handrail',[(-2.13,side*.96,1.0),(-2.13,side*.96,1.22),(-.9,side*1.05,1.22),(-.9,side*1.05,.99)],.023,silver)
    for x in [-1.9,1.55]:
        rod('Deck cleat',(x-.09,side*.78,1.01),(x+.09,side*.78,1.01),.025,silver)
        box('Cleat base',(x,side*.78,.97),(.16,.08,.025),silver,.01)
box('Open aft deck',(-1.21,0,.36),(2.1,1.65,.08),deckmat,.03)
for i in range(10):box('Deck grip',(-2.12+i*.19,0,.405),(.013,1.56,.008),cream,.003)
solid('Foredeck',[(.95,-.86,.94),(.95,.86,.94),(1.7,.65,.97),(2.65,0,1.0),(1.7,-.65,.97)],[(0,1,2,3,4)],cream)
box('Bow hatch',(1.6,0,1.005),(.55,.63,.04),deckmat,.055)

# Open-backed wheelhouse with narrow posts, visible controls and clear windows.
for side in [-1,1]:
    rod('Windshield pillar',(1.02,side*.69,1.01),(.76,side*.69,2.32),.055,cream)
    rod('Rear roof pillar',(-.65,side*.72,1),(-.65,side*.72,2.32),.045,cream)
    solid('Cabin side glass',[(1.0,side*.7,1.18),(.75,side*.7,2.25),(-.57,side*.7,2.25),(-.57,side*.7,1.18)],[(0,1,2,3)],glass,bevel=0)
    box('Cabin lower side',(.16,side*.72,1.04),(1.72,.10,.30),cream,.035)
solid('Front windshield',[(1.03,-.65,1.18),(1.03,.65,1.18),(.77,.65,2.26),(.77,-.65,2.26)],[(0,1,2,3)],glass,bevel=0)
rod('Windscreen center frame',(1.04,0,1.16),(.77,0,2.28),.025,dark)
box('Orange cabin roof',(.04,0,2.35),(1.85,1.69,.16),orange,.10)
box('Ivory roof liner',(.04,0,2.26),(1.64,1.45,.04),cream,.04)
for side in [-1,1]:tube('Roof grab handle',[(-.55,side*.62,2.44),(-.5,side*.62,2.50),(.5,side*.62,2.50),(.55,side*.62,2.44)],.022,silver)
box('Navigation light base',(.1,0,2.49),(.2,.2,.14),dark,.025)
sphere('Navigation light',(.1,0,2.6),(.085,.085,.10),lamp)
box('Dashboard',(.68,0,1.32),(.34,1.22,.25),dark,.065)
for y in [-.22,.02,.26]:
    rod('Gauge bezel',(.48,y,1.40),(.51,y,1.40),.085,silver)
    rod('Gauge face',(.467,y,1.40),(.485,y,1.40),.069,dark)
    rod('Gauge needle',(.46,y,1.4),(.46,y+.04,1.43),.006,white,vertices=6)
helm=part('helm',(.39,.36,1.36))
torus('Steering wheel',(0,0,0),.18,.022,rubber,helm,(0,math.pi/2,0),24)
for i in range(3):
    a=i/3*math.tau;rod('Wheel spoke',(0,0,0),(0,.17*math.cos(a),.17*math.sin(a)),.012,silver,helm)
throttle=part('throttle',(.44,-.37,1.32))
rod('Throttle lever',(0,0,0),(-.08,0,.19),.023,metal,throttle);sphere('Throttle grip',(-.08,0,.19),(.055,.04,.04),rubber,throttle)
def seat(name,x,y):
    box(name+' base',(x,y,.64),(.56,.58,.45),cream,.05)
    box(name+' cushion',(x,y,.89),(.58,.6,.14),teal,.055)
    box(name+' back',(x-.27,y,1.17),(.13,.6,.53),teal,.07)
seat('Helm seat',-.12,.36);seat('Pebble seat',-1.27,-.5)
for side in [-1,1]:
    # Paw on the outer hull, above the stripe.
    sphere('Hull paw pad',(-.5,side*1.087,.74),(.13,.014,.09),teal)
    for x,z in [(-.67,.84),(-.56,.9),(-.43,.9),(-.33,.84)]:sphere('Hull paw toe',(x,side*1.10,z),(.047,.017,.055),teal)
    fender=part('fender_'+str(side),(-1.9,side*1.09,1.08))
    rod('Fender rope',(0,0,0),(0,0,-.25),.013,dark,fender)
    sphere('Ivory fender',(0,0,-.49),(.12,.12,.34),cream,fender)
    sphere('Teal fender end',(0,0,-.76),(.115,.115,.085),teal,fender)
torus('Lifebuoy',(-1.48,1.13,.88),.26,.075,orange,rotation=(math.pi/2,0,0),segments=24)
box('Swim step',(-2.58,.67,.38),(.56,.59,.12),cream,.055)
tube('Swim step rail',[(-2.28,.9,.47),(-2.57,.9,.8),(-2.78,.9,.8),(-2.78,.9,.42)],.022,silver)

# Steerable outboard and separate propeller spin pivot.
engine=part('outboard',(-2.48,0,.65))
box('Outboard cowling',(-.12,0,.15),(.63,.65,.8),metal,.16,engine)
box('Outboard accent',(-.44,0,.2),(.018,.46,.1),teal,.014,engine)
rod('Motor leg',(-.10,0,-.15),(-.15,0,-.86),.10,silver,engine)
box('Anti ventilation plate',(-.17,0,-.52),(.46,.47,.045),metal,.016,engine)
prop=part('propeller',(-.33,0,-.86),engine)
rod('Propeller hub',(-.13,0,0),(.13,0,0),.08,silver,prop)
for i in range(3):
    a=i/3*math.tau
    blade=box('Propeller blade',(0,math.cos(a)*.17,math.sin(a)*.17),(.055,.18,.25),silver,.06,prop)
    blade.rotation_euler.x=a;blade.rotation_euler.y=.3

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Cove Runner').replace('DOGDASH_BUGGY','DOGDASH_BOAT').replace('buggy','boat')
tail=tail.replace('trail-boat','cove-runner').replace('scene.cycles.samples=48','scene.cycles.samples=24')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(7,-8,5.4),(0,0,1),7.2').replace('(-5,6,4.6),(-.2,0,1),6.3','(-7,6,4.7),(-.2,0,1),7.0')
tail=tail.replace("(0,0,-.095)","(0,0,-.68)")
exec(compile(tail,str(SOURCE),'exec'))

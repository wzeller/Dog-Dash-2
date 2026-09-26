"""Mars rover based on the family's photographed build and approved concept.
Metres, +X toward the cockpit, +Y left, +Z up.
"""
from pathlib import Path
SOURCE=Path(__file__).resolve().parents[1]/'buggy'/'build_buggy.py'
shared=SOURCE.read_text()
helpers=shared.split('# Low central tub;')[0].replace("OUT = ROOT / 'assets' / 'buggy'","OUT = ROOT / 'assets' / 'rover'").replace('DogDash_Trail_Buggy','DogDash_Mars_Rover')
exec(compile(helpers,str(SOURCE),'exec'))
import bmesh
vehicle['description']='Six-wheel explorer based on the family rover: ivory cage, orange body, twin roof tanks and rear crane.'
tire=material('Grey rover tyres',(.115,.125,.135),.94)
tread=material('Raised grey tread',(.19,.20,.21),.87)
glass=material('Rover cockpit glass',(.24,.55,.62),.18)
glass.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.22
glass.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.5
gold=material('Gold communications dish',(.65,.44,.12),.32,.65)
# Physical finishes: saturated enamel, powder-coated frame, bare fasteners and rubber.
for mat,col,rough,metallic in [(orange,(.7,.145,.025),.32,.32),(cream,(.66,.65,.59),.4,.2),(silver,(.36,.4,.44),.27,.92),(metal,(.055,.065,.075),.42,.8),(teal,(.025,.095,.105),.9,0)]:
    bsdf=mat.node_tree.nodes['Principled BSDF'];bsdf.inputs['Base Color'].default_value=(*col,1);bsdf.inputs['Roughness'].default_value=rough;bsdf.inputs['Metallic'].default_value=metallic
    mat.diffuse_color=(*col,1)
seal=material('Black rubber seals',(.012,.018,.022),.96)
recess=material('Recessed panel gaps',(.024,.03,.035),.82,.2)
for mat in [orange,cream,tire,tread,silver,metal,teal]:
    nodes=mat.node_tree.nodes;links=mat.node_tree.links;shader=nodes['Principled BSDF']
    coords=nodes.new('ShaderNodeTexCoord');noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=90 if mat in [tire,tread,teal] else 150;noise.inputs['Detail'].default_value=2
    links.new(coords.outputs['Object'],noise.inputs['Vector'])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.015 if mat in [tire,tread] else .003
    links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],shader.inputs['Normal'])
def part(name,loc=(0,0,0),parent=body):
    p=empty(name,loc,parent);p['web_part']=name;return p
def solid(name,verts,faces,mat,parent=body,bevel=.035):
    data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj);return finish(obj,name,mat,parent,bevel)

# Raised chassis and long working deck preserve the reference's layout.
box('Black ladder chassis',(-.2,0,1.32),(8.9,2.8,.36),metal,.12)
box('Cabin floor',(3.02,0,1.72),(2.72,2.62,.22),cream,.09)
box('Orange habitat module',(.75,0,2.34),(2.6,2.7,1.77),orange,.18)
box('Orange equipment roof',(.68,0,3.3),(2.86,2.85,.16),orange,.065)
box('Rear cargo deck',(-2.95,0,1.7),(3.94,2.8,.18),dark,.045)
for i in range(15):box('Deck grip',(-4.7+i*.24,0,1.805),(.025,2.6,.025),silver,.008)
for side in [-1,1]:
    box('White rear deck edge',(-3,side*1.49,1.81),(4.0,.37,.25),cream,.095)
    tube('Equipment side pipe',[(-.55,side*1.42,1.91),(1.95,side*1.42,1.91),(2.03,side*1.42,2.83),(-.5,side*1.42,2.83)],.09,dark)
    box('Orange side equipment panel',(.72,side*1.385,2.35),(1.92,.08,.65),orange,.045)
    for x in [-.15,.25,.65,1.05,1.45]:box('Side equipment vent',(x,side*1.438,2.44),(.2,.025,.13),dark,.015)
    for x in [-4.5,-3,-1.5]:torus('Deck tie-down',(x,side*1.44,1.97),.065,.02,silver,rotation=(0,0,0),segments=16)
    box('Tail light',(-4.98,side*1.1,1.68),(.06,.36,.15),red,.04)
    tube('Boarding rail',[(3.7,side*1.48,1.3),(2.3,side*1.48,1.3)],.065,silver)
    for z in [1.13,1.43]:box('Cabin step',(2.9,side*1.49,z),(.95,.3,.08),metal,.025)
    box('Ivory shoulder panel',(1.95,side*1.4,2.69),(.55,.14,1.24),cream,.07)
    # A simple orbital emblem echoes the home-built model.
    sphere('Orange planet emblem',(1.97,side*1.481,2.77),(.14,.015,.14),orange)
    ring=torus('Planet orbit',(1.97,side*1.5,2.77),.19,.022,teal,rotation=(math.pi/2,0,0),segments=20)

# Broad glazed front cabin with white tubular protective cage.
for side in [-1,1]:
    tube('Cockpit side frame',[(1.93,side*1.35,1.77),(4.39,side*1.18,1.77),(4.44,side*1.18,2.27),(3.83,side*1.22,3.52),(2.0,side*1.28,3.52),(1.93,side*1.35,1.77)],.105,cream)
    tube('Side window bar',[(3.02,side*1.36,1.83),(3.02,side*1.3,3.5)],.075,cream)
    solid('Cabin side glazing',[(2.03,side*1.32,1.84),(4.28,side*1.17,1.84),(4.34,side*1.17,2.27),(3.76,side*1.21,3.45),(2.03,side*1.26,3.45)],[(0,1,2,3,4)],glass,bevel=0)
    box('Side door latch',(2.52,side*1.4,2.35),(.32,.08,.08),silver,.025)
for x,z in [(4.42,1.83),(4.43,2.3),(3.83,3.52)]:rod('Front crossbar',(x,-1.18,z),(x,1.18,z),.105,cream)
solid('Wide front windshield',[(4.35,-1.1,2.3),(4.35,1.1,2.3),(3.77,1.1,3.44),(3.77,-1.1,3.44)],[(0,1,2,3)],glass,bevel=0)
solid('Roof glass',[(2,-1.19,3.49),(3.76,-1.15,3.49),(3.76,1.15,3.49),(2,1.19,3.49)],[(0,1,2,3)],glass,bevel=0)
box('Front bumper',(4.55,0,1.47),(.23,2.8,.23),metal,.09)
for y in [-.96,-.32,.32,.96]:
    rod('Round headlight housing',(4.42,y,1.86),(4.67,y,1.86),.24,silver,vertices=24)
    rod('Warm front lamp',(4.68,y,1.86),(4.71,y,1.86),.185,lamp,vertices=24)
box('Dashboard',(3.91,0,2.27),(.32,2.18,.36),dark,.065)
for y in [-.6,0,.6]:box('Teal instrument display',(3.73,y,2.32),(.035,.38,.22),teal,.02)
for y in [-.62,.62]:
    box('Cabin seat',(2.92,y,1.98),(.65,.73,.22),teal,.075)
    box('Cabin seat back',(2.56,y,2.34),(.18,.76,.83),teal,.075)
steering=part('steering',(3.49,.62,2.46));torus('Steering wheel',(0,0,0),.23,.032,rubber,steering,(0,math.pi/2,0),24)
rod('Steering spoke',(0,-.2,0),(0,.2,0),.025,silver,steering)

# Twin white tanks: ribbed front cylinders and spherical ends behind them.
for side in [-1,1]:
    y=side*.76
    rod('White ribbed roof tank',(.2,y,3.79),(1.65,y,3.79),.4,cream,vertices=32)
    for x in [.23,.39,1.29,1.46,1.62]:torus('Tank reinforcing rib',(x,y,3.79),.425,.045,cream,rotation=(0,math.pi/2,0))
    sphere('Spherical tank end',(-.36,y,3.85),(.58,.58,.58),cream)
    rod('Tank connector',(-.04,y,3.79),(.23,y,3.79),.14,silver)
    for x in [.45,1.37]:box('Tank saddle',(x,y,3.39),(.25,.6,.3),cream,.04)
    rod('Forward tank valve',(1.67,y,3.79),(1.86,y,3.79),.17,silver)
    tube('Tank plumbing',[(-.75,y,3.72),(-.89,y,3.72),(-.89,y,3.05),(-.5,side*1.4,3.05)],.046,metal)
rod('Dish mast',(1.7,-1.47,2.8),(1.7,-1.47,3.63),.04,silver)
rod('Gold dish',(1.7,-1.49,3.55),(1.7,-1.57,3.55),.37,gold,vertices=32)
rod('Dish antenna',(1.7,-1.57,3.55),(1.7,-1.91,3.55),.025,dark)

# Six independent carriers and steerable end axles.
for row,x in [('front',3.05),('middle',-1.18),('rear',-3.83)]:
    for side,name in [(1,'left'),(-1,'right')]:
        key=row+'_'+name
        carrier=part('carrier_'+key,(x,side*1.82,.82))
        rod('Suspension lower arm',(0,-side*.7,.18),(0,0,0),.09,silver,carrier)
        rod('Suspension upper arm',(-.22,-side*.7,.43),(-.12,0,.2),.065,metal,carrier)
        rod('Fixed suspension strut',(x-.2,side*1.27,1.54),(x-.11,side*1.56,1.16),.095,metal)
        rod('Shock piston',(-.11,-side*.26,.37),(0,0,.05),.05,silver,carrier)
        steer=part('steer_'+key,parent=carrier);wheel=part('wheel_'+key,parent=steer)
        torus('Grey rover tyre',(0,0,0),.6,.22,tire,wheel,(math.pi/2,0,0),32)
        rod('Recessed wheel drum',(0,-.22,0),(0,.22,0),.51,recess,wheel,32)
        for sy in [-.245,.245]:
            torus('Wheel rim',(0,sy,0),.51,.035,metal,wheel,(math.pi/2,0,0),32)
            for i in range(12):
                a=i/12*math.tau;rod('Wheel spoke',(.13*math.cos(a),sy, .13*math.sin(a)),(.48*math.cos(a+.1),sy,.48*math.sin(a+.1)),.033,silver,wheel,8)
                rod('Rim hex bolt',(.45*math.cos(a),sy,.45*math.sin(a)),(.45*math.cos(a),sy+math.copysign(.025,sy),.45*math.sin(a)),.025,silver,wheel,6)
            torus('Sidewall bead',(0,sy,0),.61,.018,tire,wheel,(math.pi/2,0,0),40)
        rod('Axle cap',(0,-.29,0),(0,.29,0),.14,silver,wheel)
        for i in range(28):
            a=i/28*math.tau
            for j in [-1,0,1]:
                b=a+j*.025;block=box('Tread block',(.813*math.cos(b),j*.16,.813*math.sin(b)),(.16,.145,.065),tread,.014,wheel);block.rotation_euler.y=math.pi/2-b

# Crane unfolds over the long rear deck, with real pivots and a two-finger gripper.
turn=part('crane_turn',(-1.55,0,1.86));rod('Crane turntable',(0,0,-.03),(0,0,.13),.43,metal,turn,24)
shoulder=part('crane_shoulder',(0,0,.16),turn)
for side in [-1,1]:
    rod('Lower crane rail',(0,side*.2,0),(-1.03,side*.2,1.0),.13,orange,shoulder)
    rod('Crane hydraulic ram',(-.06,side*.3,.1),(-.73,side*.3,.83),.068,silver,shoulder)
rod('Shoulder axle',(0,-.35,0),(0,.35,0),.2,metal,shoulder,20)
elbow=part('crane_elbow',(-1.03,0,1),shoulder)
rod('Elbow axle',(0,-.32,0),(0,.32,0),.18,metal,elbow,20)
for side in [-1,1]:
    box('Orange crane boom',(-.96,side*.22,.04),(1.92,.16,.19),orange,.035,elbow)
    for i in range(6):rod('Crane boom lattice',(-i*.31,side*.22,-.07),(-i*.31-.3,side*.22,.14),.024,cream,elbow,6)
tube('Crane hose',[(.08,0,.15),(-.4,0,.28),(-1.6,0,.28),(-1.95,0,.1)],.035,dark,elbow)
wrist=part('crane_wrist',(-1.98,0,0),elbow);rod('Tool wrist',(0,0,0),(0,0,-.5),.085,silver,wrist)
for side,name in [(-1,'left'),(1,'right')]:
    finger=part('claw_'+name,(0,side*.13,-.48),wrist)
    tube('Tool gripper',[(0,0,0),(0,side*.16,-.16),(0,side*.16,-.42),(0,side*.04,-.48)],.055,metal,finger)

# Manufacturing details use small real geometry so they survive the offline export.
for side in [-1,1]:
    y=side*1.445
    for x in [-.23,.68,1.56]:
        tube('Service panel seam',[(x-.37,y,2.02),(x+.37,y,2.02),(x+.37,y,2.69),(x-.37,y,2.69),(x-.37,y,2.02)],.009,recess)
        for dx in [-.3,.3]:
            for z in [2.08,2.63]:rod('Service panel fastener',(x+dx,y,z),(x+dx,y+side*.02,z),.022,silver,vertices=6)
    for x in [2.3,2.92]:
        rod('Door hinge',(x,side*1.42,1.95),(x,side*1.42,2.14),.045,silver)
    tube('Side glazing gasket',[(2.08,side*1.325,1.88),(4.22,side*1.18,1.88),(4.28,side*1.18,2.27),(3.72,side*1.22,3.40),(2.08,side*1.27,3.40),(2.08,side*1.325,1.88)],.023,seal)
    # Exposed wiring and clamps under the long frame.
    for k in range(3):tube('Armoured cable bundle',[(-4.4,side*(1.21+k*.055),1.35),(-1.0,side*(1.21+k*.055),1.35),(.8,side*(1.21+k*.055),1.25),(2.3,side*(1.21+k*.055),1.47)],.018,seal)
    for x in [-4.3,-3.1,-1.8,-.7]:
        box('Frame cable clamp',(x,side*1.27,1.35),(.07,.25,.15),silver,.015)
        for z in [1.85,1.94]:box('Deck edge scuff',(x,side*1.68,z),(.16,.006,.014),silver,.005)
    # Roof tank retaining straps, fittings and warning plates.
    for x in [.46,1.25]:torus('Tank steel retaining band',(x,side*.76,3.79),.407,.022,silver,rotation=(0,math.pi/2,0),segments=40)
    for a in range(8):
        angle=a*math.tau/8;rod('Tank flange bolt',(1.64,side*.76+.33*math.cos(angle),3.79+.33*math.sin(angle)),(1.68,side*.76+.33*math.cos(angle),3.79+.33*math.sin(angle)),.018,metal,vertices=6)
    box('Equipment serial plate',(.7,y+side*.01,2.15),(.42,.012,.12),metal,.01)
    for k in range(3):box('Serial plate marking',(.57+k*.08,y+side*.02,2.15),(.04,.008,.018),white,.002)
for y in [-.96,-.32,.32,.96]:
    torus('Headlamp black seal',(4.716,y,1.86),.198,.015,seal,rotation=(0,math.pi/2,0),segments=32)
    for j in [-2,-1,0,1,2]:rod('Headlamp lens rib',(4.719,y+j*.05,1.74),(4.719,y+j*.05,1.98),.005,white,vertices=6)
tube('Front glass gasket',[(4.36,-1.09,2.33),(4.36,1.09,2.33),(3.80,1.09,3.42),(3.80,-1.09,3.42),(4.36,-1.09,2.33)],.018,seal)
for y in [-.65,.65]:
    rod('Windshield wiper arm',(4.35,y,2.35),(4.04,y+.14,2.97),.012,metal)
    rod('Wiper blade',(4.13,y-.04,2.79),(3.96,y+.3,3.13),.018,seal)
    box('Seat belt buckle',(2.93,y,2.105),(.1,.11,.06),silver,.015)
    box('Seat lap belt',(2.91,y,2.098),(.08,.68,.022),seal,.006)
    for j in range(7):box('Upholstery stitch',(2.7+j*.065,y+.28,2.093),(.03,.01,.008),white,.002)
for y in [-.6,0,.6]:
    for j in range(3):box('Display data line',(3.70,y,2.27+j*.045),(.008,.23-j*.04,.008),white,.001)
    for j in [-1,1]:sphere('Instrument toggle',(3.72,y+j*.13,2.15),(.02,.025,.025),silver)

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Mars Rover').replace('DOGDASH_BUGGY','DOGDASH_ROVER').replace('buggy','rover').replace('trail-rover','mars-rover')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(11,-13,9),(0,0,2),12.8')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-11,12,8),(-.7,0,2),12.8')
tail=tail.replace('900,5','1400,7').replace('700,4','1000,6').replace('1100,3','1600,5')
exec(compile(tail,str(SOURCE),'exec'))

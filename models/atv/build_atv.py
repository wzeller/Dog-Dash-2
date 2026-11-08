"""Build the Ranger ATV in Blender and export its moving parts.

A four-wheel quad bike in the DogDash orange, ivory and teal, with a rear rack
sized for a dog. Uses the buggy's mesh helpers and export pipeline without
rebuilding the buggy. +X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'atv'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Ranger_ATV')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'A sturdy quad bike for rescues: wide tyres, long-travel suspension and a rack that fits a dog.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def panel(name, points, depth, mat, y=0, bevel=.035, parent=body):
    verts=[(x,y+side,z) for side in [-depth/2,depth/2] for x,z in points]
    n=len(points);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(face)) for face in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)

FRONT, REAR, TRACK, WHEEL_Z = .66, -.62, .5, .35

# Frame, skid plate and engine sit low between the wheels.
for side in [-1,1]:
    tube('Lower frame rail',[(-.9,side*.2,.5),(-.4,side*.21,.31),(.5,side*.21,.31),(.86,side*.18,.52)],.03,metal)
    tube('Upper frame rail',[(-.86,side*.17,.7),(-.2,side*.17,.78),(.42,side*.15,.9)],.026,metal)
    rod('Frame upright',(-.4,side*.21,.31),(-.3,side*.17,.77),.022,metal)
    rod('Frame upright',(.42,side*.21,.31),(.4,side*.15,.9),.022,metal)
box('Skid plate',(.02,0,.27),(1.25,.46,.035),silver,.012)
box('Engine crankcase',(-.03,0,.47),(.5,.36,.28),metal,.06)
rod('Crankcase cover',(-.03,-.2,.47),(-.03,.2,.47),.15,silver,vertices=24)
for i in range(5):
    box('Cooling fin',(.2,0,.5+i*.035),(.16,.33,.012),silver,.004)
tube('Exhaust pipe',[(.14,-.23,.5),(-.45,-.29,.5),(-.98,-.33,.6)],.032,silver)
rod('Muffler',(-.95,-.33,.6),(-1.3,-.33,.66),.07,metal,vertices=18)
rod('Muffler tip',(-1.3,-.33,.66),(-1.35,-.33,.668),.045,silver,vertices=14)

# Bodywork: a single orange cowl from nose to tank, ivory side plates, a ribbed saddle.
panel('Orange cowl and tank',[(-.5,.66),(.52,.64),(.9,.72),(.96,.86),(.62,.99),(.22,1.02),(-.08,.93),(-.5,.86)],.44,orange,bevel=.06)
panel('Ivory side plate',[(-.56,.52),(.3,.52),(.38,.66),(-.56,.68)],.5,cream,bevel=.03)
for side in [-1,1]:
    text('Side number','02',(-.1,side*.253,.6),.12,teal,(math.pi/2,0,0 if side<0 else math.pi))
box('Saddle',(-.42,0,.92),(.86,.38,.13),teal,.06)
for i in range(7):
    box('Saddle grip rib',(-.76+i*.115,0,.988),(.022,.32,.01),teal,.005)
box('Saddle hump',(-.02,0,.95),(.16,.34,.11),teal,.05)
rod('Fuel cap',(.3,0,1.005),(.3,0,1.035),.055,dark,vertices=18)
sphere('Paw pad',(.52,0,.985),(.06,.06,.01),teal)
for x,y in [(.59,-.055),(.62,-.018),(.62,.026),(.585,.06)]:
    sphere('Paw toe',(x,y,.975),(.026,.02,.01),teal)

# A friendly face: grille and two round headlamps on the nose.
box('Nose grille recess',(.955,0,.78),(.04,.3,.14),dark,.02)
for i in range(5):
    box('Grille slot',(.978,-.11+i*.055,.78),(.012,.022,.1),silver,.005)
for side in [-1,1]:
    rod('Headlamp bezel',(.86,side*.15,.9),(.97,side*.15,.9),.085,cream,vertices=22)
    rod('Headlamp lens',(.972,side*.15,.9),(.99,side*.15,.9),.066,lamp,vertices=22)
    torus('Headlamp rim',(.992,side*.15,.9),.068,.009,silver,rotation=(0,math.pi/2,0),segments=24)

# Fenders float over the tyres; footboards bridge them on each side.
for side in [-1,1]:
    front=panel('Front fender',[(.26,.66),(.42,.76),(.9,.78),(1.06,.66),(1.02,.62),(.88,.72),(.44,.7),(.3,.62)],.36,orange,y=side*TRACK,bevel=.025)
    rear=panel('Rear fender',[(-1.04,.62),(-1.0,.74),(-.5,.78),(-.24,.68),(-.28,.63),(-.52,.72),(-.96,.69),(-1.0,.6)],.4,orange,y=side*(TRACK+.02),bevel=.025)
    box('Front fender piping',(.66,side*(TRACK+.185),.765),(.42,.016,.03),cream,.006)
    box('Rear fender piping',(-.74,side*(TRACK+.225),.755),(.42,.016,.03),cream,.006)
    box('Footboard',(.02,side*.42,.4),(.52,.24,.035),metal,.014)
    for i in range(4):
        box('Footboard grip',(-.17+i*.125,side*.42,.424),(.05,.2,.01),rubber,.004)
    tube('Heel guard',[(-.24,side*.3,.42),(-.3,side*.54,.44),(-.28,side*.54,.64)],.016,metal)
    rod('Tail lamp',(-1.03,side*.42,.7),(-1.06,side*.42,.7),.045,red,vertices=14)
    rod('Fender stay',(-.7,side*.2,.66),(-.72,side*.5,.72),.014,metal)
box('Rear body bridge',(-.72,0,.73),(.5,.66,.05),orange,.022)

# Front rack for kit; rear rack is a padded basket sized for a dog.
tube('Front rack frame',[(.6,-.34,1.04),(1.06,-.34,1.04),(1.06,.34,1.04),(.6,.34,1.04),(.6,-.34,1.04)],.02,metal)
for y in [-.17,0,.17]:
    rod('Front rack slat',(.6,y,1.04),(1.06,y,1.04),.012,metal)
for side in [-1,1]:
    rod('Front rack strut',(.68,side*.3,1.04),(.66,side*.36,.78),.014,metal)
    rod('Front rack strut',(1.02,side*.3,1.04),(.96,side*.36,.76),.014,metal)
tube('Rear rack frame',[(-.6,-.44,.84),(-1.34,-.44,.84),(-1.34,.44,.84),(-.6,.44,.84),(-.6,-.44,.84)],.022,metal)
for x in [-.78,-.97,-1.16]:
    rod('Rear rack slat',(x,-.44,.84),(x,.44,.84),.012,metal)
tube('Dog basket rail',[(-.64,-.44,1.02),(-1.34,-.44,1.02),(-1.34,.44,1.02),(-.64,.44,1.02)],.018,teal)
for x,y in [(-.64,-.44),(-.64,.44),(-1.34,-.44),(-1.34,.44),(-1.34,0),(-.99,-.44),(-.99,.44)]:
    rod('Dog basket post',(x,y,.84),(x,y,1.02),.014,teal)
box('Companion cushion',(-.98,0,.875),(.6,.78,.06),cream,.028)
text('Companion cushion label','BUDDY',(-.98,0,.907),.085,teal,(0,0,math.pi/2))
for side in [-1,1]:
    rod('Rear rack strut',(-.7,side*.4,.84),(-.66,side*.34,.72),.014,metal)
    rod('Rear rack strut',(-1.28,side*.4,.84),(-1.02,side*.36,.7),.014,metal)
tube('Front bull bar',[(.9,-.34,.46),(1.1,-.26,.5),(1.1,.26,.5),(.9,.34,.46)],.03,metal)
for side in [-1,1]:
    rod('Bull bar upright',(1.1,side*.2,.5),(1.03,side*.2,.72),.02,metal)
sphere('Tow ball',(-1.36,0,.46),(.035,.035,.035),silver)
rod('Tow hitch',(-.95,0,.42),(-1.36,0,.44),.02,metal)

# Handlebars turn as one part: stem, bar, grips, handguards, gauge and mirrors.
bars=part('handlebars',(.36,0,.98))
rod('Steering stem',(.14,0,-.3),(-.04,0,.16),.026,metal,bars)
tube('Handlebar',[(-.1,-.44,.24),(-.04,-.22,.19),(-.04,.22,.19),(-.1,.44,.24)],.017,metal,bars)
rod('Bar clamp',(-.04,-.07,.19),(-.04,.07,.19),.03,silver,bars)
box('Gauge pod',(.02,0,.25),(.09,.17,.08),dark,.025,parent=bars)
rod('Gauge bezel',(-.03,0,.256),(-.04,0,.258),.05,cream,bars,20)
rod('Gauge face',(-.04,0,.258),(-.046,0,.259),.04,dark,bars,20)
for side in [-1,1]:
    rod('Rubber grip',(-.1,side*.33,.228),(-.1,side*.46,.243),.027,rubber,bars,14)
    box('Handguard',(-.035,side*.4,.24),(.03,.15,.085),orange,.02,parent=bars)
    rod('Brake lever',(-.06,side*.3,.215),(-.03,side*.42,.225),.007,silver,bars,6)
    rod('Mirror stalk',(-.06,side*.25,.2),(-.09,side*.3,.42),.009,silver,bars,8)
    box('Mirror shell',(-.09,side*.31,.45),(.035,.13,.085),cream,.02,parent=bars)
    box('Mirror face',(-.112,side*.31,.45),(.006,.105,.062),silver,.003,parent=bars)

# Four wide all-terrain wheels on carrier, steer and spin pivots, as the buggy uses.
for x, axle in [(FRONT,'front'),(REAR,'rear')]:
    for side, suffix in [(1,'left'),(-1,'right')]:
        center=(x,side*TRACK,WHEEL_Z)
        carrier=empty(f'Suspension_{axle}_{suffix}',center,vehicle);carrier['web_part']=f'carrier_{axle}_{suffix}'
        steer=empty(f'Steer_{axle}_{suffix}',parent=carrier);steer['web_part']=f'steer_{axle}_{suffix}'
        wheel=empty(f'Wheel_{axle}_{suffix}',parent=steer);wheel['web_part']=f'wheel_{axle}_{suffix}'
        torus('All terrain tyre',(0,0,0),.215,.135,rubber,parent=wheel,rotation=(math.pi/2,0,0),segments=28)
        for k in range(18):
            for row in [-1,1]:
                a=2*math.pi*(k+(row+1)*.25)/18
                block=box('Tread block',(.338*math.sin(a),row*.07,.338*math.cos(a)),(.075,.115,.04),treadmat,.01,parent=wheel)
                block.rotation_euler.y=a;block.rotation_euler.z=row*.3
        rod('Wheel alloy',(0,-.105,0),(0,.105,0),.165,cream,parent=wheel,vertices=22)
        for face in [-1,1]:
            torus('Alloy rim lip',(0,face*.108,0),.155,.016,silver,parent=wheel,rotation=(math.pi/2,0,0),segments=24)
            rod('Hub cap',(0,face*.108,0),(0,face*.13,0),.06,teal,parent=wheel,vertices=18)
            for bolt in range(5):
                a=bolt/5*math.pi*2
                sphere('Wheel bolt',(.095*math.cos(a),face*.118,.095*math.sin(a)),(.015,.01,.015),silver,parent=wheel)
        # Wishbones and a coil-over shock stay with the body and read clearly above each tyre.
        rod('Wishbone front',(x-.14,side*.2,.36),(x,side*(TRACK-.14),.34),.02,silver)
        rod('Wishbone rear',(x+.14,side*.2,.36),(x,side*(TRACK-.14),.34),.02,silver)
        a=Vector((x,side*.19,.72));b=Vector((x,side*(TRACK-.15),.38))
        rod('Damper piston',a,b,.016,silver)
        axis=(b-a).normalized();u=axis.cross(Vector((1,0,0))).normalized();v=axis.cross(u)
        points=[]
        for k in range(49):
            t=k/48;angle=t*math.pi*10
            points.append(tuple(a.lerp(b,.12+t*.76)+.036*(math.cos(angle)*u+math.sin(angle)*v)))
        tube('Coil spring',points,.008,orange)

# Reuse the buggy's evaluated-mesh export and studio setup.
tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Ranger ATV').replace('DOGDASH_BUGGY','DOGDASH_ATV').replace('buggy','atv')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('resolution_x=1400','resolution_x=1200').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(4.2,-5,3),(0,0,.58),3.4')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-4.4,4.4,3.2),(-.15,0,.6),3.4')
exec(compile(tail,str(SOURCE),'exec'))

"""Build the Mammoth Isle battle car in Blender and export its moving parts.

An armoured 4x4 in the DogDash orange, ivory and teal with a graphite roof
turret and twin long cannons. Uses the buggy's mesh helpers and export pipeline
without rebuilding the buggy. +X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'battlecar'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Battle_Car')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'An armoured island runabout with a twin-cannon turret. Loud, sturdy, and oddly cheerful.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def panel(name, points, depth, mat, y=0, bevel=.05, parent=body):
    verts=[(x,y+side,z) for side in [-depth/2,depth/2] for x,z in points]
    n=len(points);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(face)) for face in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)

glass = material('Smoked armour glass', (.03,.09,.11), .12, .3)
FRONT, REAR, TRACK, WHEEL_Z = 1.28, -1.22, .98, .52

# Chassis and an angular armoured hull with an integrated cab.
box('Chassis',(0,0,.56),(3.5,1.42,.2),metal,.06)
panel('Armoured hull',[(-1.86,.62),(1.78,.62),(2.0,.86),(1.82,1.14),(.86,1.22),(.5,1.66),(-.92,1.72),(-1.3,1.3),(-1.9,1.2)],1.66,orange,bevel=.07)
panel('Lower armour skirt',[(-1.7,.5),(1.7,.5),(1.84,.64),(-1.8,.64)],1.72,metal,bevel=.03)
screen=box('Windscreen',(.69,0,1.44),(.03,1.3,.5),glass,.012);screen.rotation_euler.y=-.69
for side in [-1,1]:
    box('Side window',(-.2,side*.835,1.45),(1.0,.02,.3),glass,.01)
    box('Door armour plate',(-.2,side*.84,1.0),(1.3,.03,.42),cream,.02)
    text('Door number','03',(.1,side*.862,1.0),.24,teal,(math.pi/2,0,0 if side<0 else math.pi))
    sphere('Door paw pad',(-.52,side*.86,.98),(.09,.012,.09),teal)
    for dx,dz in [(-.1,.11),(-.035,.15),(.035,.15),(.1,.11)]:
        sphere('Door paw toe',(-.52+dx,side*.86,.98+dz),(.036,.012,.036),teal)
    box('Side step',(-.1,side*.95,.5),(1.3,.24,.06),metal,.02)
    for i in range(6):
        box('Step grip',(-.6+i*.2,side*.95,.535),(.07,.2,.012),rubber,.005)
    for x in [FRONT,REAR]:
        box('Wheel arch armour',(x,side*.99,1.1),(1.2,.44,.12),orange,.05)
        box('Arch piping',(x,side*1.212,1.1),(1.04,.02,.05),cream,.01)
    rod('Mirror stalk',(.62,side*.82,1.36),(.7,side*1.06,1.44),.022,silver)
    box('Mirror shell',(.7,side*1.08,1.46),(.1,.2,.16),cream,.035)
    rod('Exhaust stack',(-1.15,side*.78,1.2),(-1.22,side*.78,1.98),.045,silver,vertices=14)
    rod('Exhaust cap',(-1.22,side*.78,1.98),(-1.2,side*.78,2.06),.058,metal,vertices=14)
    rod('Tail lamp',(-1.88,side*.6,1.02),(-1.92,side*.6,1.02),.08,red,vertices=16)

# Friendly but purposeful face: grille, round headlamps, bull bar and winch.
box('Grille recess',(1.93,0,.92),(.05,.8,.24),dark,.035)
for i in range(7):
    box('Grille slot',(1.962,-.3+i*.1,.92),(.014,.04,.16),silver,.008)
for side in [-1,1]:
    rod('Headlamp bezel',(1.8,side*.58,1.0),(1.95,side*.58,1.0),.17,cream,vertices=24)
    rod('Headlamp lens',(1.952,side*.58,1.0),(1.975,side*.58,1.0),.135,lamp,vertices=24)
    torus('Headlamp rim',(1.978,side*.58,1.0),.138,.014,silver,rotation=(0,math.pi/2,0))
    rod('Spot lamp',(.5,side*.5,1.72),(.62,side*.5,1.74),.085,lamp,vertices=18)
    torus('Recovery loop',(2.06,side*.42,.6),.07,.024,teal,rotation=(0,math.pi/2,0),segments=20)
tube('Bull bar',[(1.85,-.88,.62),(2.1,-.7,.7),(2.1,.7,.7),(1.85,.88,.62)],.06,metal)
tube('Bull bar hoop',[(2.1,-.4,.7),(2.12,-.4,1.14),(2.12,.4,1.14),(2.1,.4,.7)],.045,metal)
rod('Winch drum',(2.0,-.2,.62),(2.0,.2,.62),.09,silver,vertices=18)
tube('Rear bumper',[(-1.8,-.84,.62),(-2.0,-.7,.62),(-2.0,.7,.62),(-1.8,.84,.62)],.055,metal)
box('Rear deck plate',(-1.55,0,1.24),(.6,1.3,.05),metal,.02)
box('Companion cushion',(-1.55,0,1.29),(.5,.8,.07),cream,.03)
text('Companion cushion label','BUDDY',(-1.55,0,1.328),.1,teal,(0,0,math.pi/2))
tube('Rear deck rail',[(-1.28,-.7,1.5),(-1.84,-.7,1.5),(-1.84,.7,1.5),(-1.28,.7,1.5)],.022,teal)
for x,y in [(-1.28,-.7),(-1.28,.7),(-1.84,-.7),(-1.84,.7),(-1.84,0)]:
    rod('Deck rail post',(x,y,1.26),(x,y,1.5),.016,teal)
rod('Antenna',(-.85,.6,1.72),(-.95,.6,2.9),.012,silver,vertices=6)
box('Antenna pennant',(-1.08,.6,2.78),(.26,.012,.16),orange,.004)

# Roof turret: a graphite ring and housing; the cannon pair is its own part so it can recoil.
rod('Turret ring',(-.22,0,1.7),(-.22,0,1.84),.52,metal,vertices=28)
box('Turret housing',(-.22,0,1.98),(.86,.82,.3),metal,.09)
box('Turret ivory stripe',(-.22,0,2.134),(.7,.2,.012),cream,.004)
rod('Turret hatch',(-.42,0,2.13),(-.42,0,2.17),.2,silver,vertices=20)
for side in [-1,1]:
    box('Ammunition box',(-.3,side*.52,1.96),(.46,.2,.24),teal,.03)
    box('Ammunition strap',(-.3,side*.625,1.96),(.06,.012,.25),cream,.004)
cannons=part('cannons',(.2,0,1.98))
box('Cannon mantlet',(.06,0,0),(.22,.78,.26),silver,.05,parent=cannons)
for side in [-1,1]:
    rod('Cannon barrel',(.1,side*.26,0),(2.15,side*.26,0),.062,metal,cannons,18)
    rod('Recoil sleeve',(.14,side*.26,0),(.72,side*.26,0),.1,orange,cannons,18)
    rod('Barrel band',(1.2,side*.26,0),(1.28,side*.26,0),.078,silver,cannons,18)
    rod('Muzzle brake',(2.1,side*.26,0),(2.36,side*.26,0),.1,silver,cannons,18)
    rod('Muzzle bore',(2.34,side*.26,0),(2.365,side*.26,0),.06,dark,cannons,16)
    for k in range(3):
        box('Muzzle vent',(2.15+k*.07,side*.26,.085),(.035,.11,.03),dark,.006,parent=cannons)

# Four big all-terrain wheels on the buggy's carrier, steer and spin pivots.
for x, axle in [(FRONT,'front'),(REAR,'rear')]:
    for side, suffix in [(1,'left'),(-1,'right')]:
        center=(x,side*TRACK,WHEEL_Z)
        carrier=empty(f'Suspension_{axle}_{suffix}',center,vehicle);carrier['web_part']=f'carrier_{axle}_{suffix}'
        steer=empty(f'Steer_{axle}_{suffix}',parent=carrier);steer['web_part']=f'steer_{axle}_{suffix}'
        wheel=empty(f'Wheel_{axle}_{suffix}',parent=steer);wheel['web_part']=f'wheel_{axle}_{suffix}'
        torus('All terrain tyre',(0,0,0),.33,.19,rubber,parent=wheel,rotation=(math.pi/2,0,0),segments=30)
        for k in range(20):
            for row in [-1,1]:
                a=2*math.pi*(k+(row+1)*.25)/20
                block=box('Tread block',(.505*math.sin(a),row*.1,.505*math.cos(a)),(.11,.16,.05),treadmat,.012,parent=wheel)
                block.rotation_euler.y=a;block.rotation_euler.z=row*.28
        rod('Wheel alloy',(0,-.15,0),(0,.15,0),.26,cream,parent=wheel,vertices=24)
        for face in [-1,1]:
            torus('Alloy rim lip',(0,face*.153,0),.245,.022,silver,parent=wheel,rotation=(math.pi/2,0,0),segments=26)
            rod('Hub cap',(0,face*.153,0),(0,face*.185,0),.1,teal,parent=wheel,vertices=20)
            for bolt in range(6):
                a=bolt/6*math.pi*2
                sphere('Wheel bolt',(.16*math.cos(a),face*.168,.16*math.sin(a)),(.022,.014,.022),silver,parent=wheel)
        rod('Wishbone front',(x-.22,side*.5,.52),(x,side*.82,.5),.034,silver)
        rod('Wishbone rear',(x+.22,side*.5,.52),(x,side*.82,.5),.034,silver)
        a=Vector((x,side*.62,.98));b=Vector((x,side*.8,.56))
        rod('Damper piston',a,b,.024,silver)
        axis=(b-a).normalized();u=axis.cross(Vector((1,0,0))).normalized();v=axis.cross(u)
        points=[]
        for k in range(49):
            t=k/48;angle=t*math.pi*10
            points.append(tuple(a.lerp(b,.1+t*.8)+.055*(math.cos(angle)*u+math.sin(angle)*v)))
        tube('Coil spring',points,.011,teal)

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Battle Car').replace('DOGDASH_BUGGY','DOGDASH_BATTLECAR').replace("'trail-buggy.glb'","'battle-car.glb'").replace("'trail-buggy.blend'","'battle-car.blend'").replace('buggy','battlecar')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('resolution_x=1400','resolution_x=1200').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(6.4,-7,4.6),(.2,0,1.1),6.8')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-6,6,4.8),(0,0,1.1),6.6')
exec(compile(tail,str(SOURCE),'exec'))

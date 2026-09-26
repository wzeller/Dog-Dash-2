"""Build the approved trail dirt bike in Blender and export its moving parts.

Uses the buggy's established mesh helpers/export format, without building or
overwriting the buggy. +X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'motorcycle'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Trail_Dirt_Bike')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'An orange, ivory and teal dirt bike with long travel suspension and a paw badge.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def panel(name, points, depth, mat):
    verts=[(x,y,z) for y in [-depth/2,depth/2] for x,z in points]
    n=len(points);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(face)) for face in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,body,.045)

gold = material('Suspension gold',(.94,.57,.04),.32,.5)
# Slender manufactured bodywork, raised fenders and exposed engine cradle.
panel('Orange radiator shrouds',[(-.25,1.1),(.28,.93),(.65,1.25),(.43,1.5),(-.12,1.46)],.55,orange)
panel('Ivory side plates',[(-1.14,1.01),(-.4,.98),(-.22,1.21),(-1.1,1.25)],.57,cream)
box('Narrow lagoon saddle',(-.56,0,1.36),(1.38,.43,.18),teal,.08)
for i in range(9):box('Saddle grip rib',(-1.05+i*.12,0,1.454),(.024,.36,.01),teal,.006)
panel('High rear fender',[(-1.6,1.25),(-.75,1.26),(-.75,1.37),(-1.6,1.37)],.41,orange)
box('Rear tail lamp',(-1.51,0,1.24),(.08,.22,.07),red,.025)
box('Fuel cap',(.15,0,1.5),(.14,.15,.05),dark,.02)
for side in [-1,1]:
    tube('Tubular frame',[(-1.02,side*.23,1.2),(-.34,side*.23,.59),(.38,side*.23,.5),(.62,side*.23,1.33),(-.5,side*.23,1.23)],.045,metal)
    rod('Foot peg',(-.38,side*.23,.57),(-.38,side*.44,.57),.055,silver)
box('Engine crankcase',(-.12,0,.74),(.56,.44,.4),metal,.1)
rod('Crankcase cover',(-.13,-.27,.76),(-.13,.27,.76),.22,silver,vertices=24)
for i in range(6):box('Engine cooling fin',(.13,0,.96+i*.036),(.32,.46,.017),silver,.008)
box('Skid plate',(.04,0,.46),(.83,.47,.07),silver,.04)
tube('Exhaust header',[(.3,-.24,1.04),(.5,-.34,.75),(.25,-.37,.65),(-.3,-.35,.87),(-.83,-.31,1.14)],.06,silver)
rod('High mounted muffler',(-1.38,-.34,1.1),(-.75,-.34,1.15),.12,silver,vertices=20)
rod('Dark exhaust outlet',(-1.42,-.34,1.095),(-1.37,-.34,1.1),.09,dark)
box('Muffler heat shield',(-1.02,-.455,1.14),(.44,.026,.12),metal,.025)

# Paw emblems on both ivory side panels.
for side in [-1,1]:
    sphere('Paw pad',(-.8,side*.294,1.055),(.075,.012,.06),teal)
    for x,z in [(-.9,1.13),(-.84,1.18),(-.76,1.18),(-.7,1.13)]:sphere('Paw toe',(x,side*.294,z),(.032,.013,.041),teal)

steer=part('front_steer',(.88,0,1.45))
front=part('front_carrier',(.37,0,-.87),steer)
rear=part('rear_carrier',(-1.15,0,.55))
swing=part('swingarm',(-.25,0,.8))
for side in [-1,1]:
    rod('Swingarm', (0,side*.18,0),(-.9,side*.18,-.25),.065,silver,swing)
    rod('Upper fork',(.04,side*.22,-.07),(.27,side*.22,-.62),.075,metal,steer)
    rod('Fork slider',(0,side*.22,0),(-.19,side*.22,.46),.044,silver,front)
    box('Teal fork guard',(-.045,side*.235,.12),(.12,.095,.34),teal,.035,front)
    rod('Triple clamp',(0,-.28,-.05),(0,.28,-.05),.065,silver,steer)
box('Front fender blade',(.41,0,-.21),(.98,.32,.08),orange,.045,steer)
box('Headlight number plate',(.08,0,.0),(.16,.45,.49),cream,.06,steer)
box('Orange headlight surround',(.18,0,-.05),(.08,.32,.27),orange,.045,steer)
box('Warm headlamp',(.23,0,-.05),(.045,.24,.19),lamp,.035,steer)
tube('Handlebar',[(-.06,-.5,.23),(-.17,-.27,.17),(-.16,0,.1),(-.17,.27,.17),(-.06,.5,.23)],.027,silver,steer)
for side in [-1,1]:
    rod('Rubber grip',(-.06,side*.35,.23),(-.06,side*.53,.23),.042,rubber,steer)
    box('Orange handguard',(.045,side*.46,.24),(.08,.26,.15),orange,.045,steer)
    box('Teal handguard insert',(.088,side*.46,.24),(.012,.17,.07),teal,.012,steer)
tube('Brake cable',[(.02,-.2,.22),(.2,-.29,-.05),(.3,-.29,-.5)],.012,dark,steer)

# Rear shock is a separate length-changing assembly in the browser.
shock=part('rear_shock',(-.63,.23,1.22))
shock.rotation_euler.y=.62
rod('Shock piston',(0,0,0),(0,0,-.55),.035,silver,shock)
points=[(.085*math.cos(i/100*math.pi*14),.085*math.sin(i/100*math.pi*14),-.04-i/100*.46) for i in range(101)]
tube('Gold rear coil',points,.016,gold,shock)
for z in [0,-.55]:rod('Shock eye',(0,-.075,z),(0,.075,z),.055,metal,shock)

for name,carrier,r in [('front',front,.58),('rear',rear,.55)]:
    wheel=part('wheel_'+name,parent=carrier)
    torus('Knobby tyre',(0,0,0),r-.105,.105,rubber,wheel,(math.pi/2,0,0),32)
    torus('Aluminium rim',(0,0,0),r-.2,.028,silver,wheel,(math.pi/2,0,0),32)
    rod('Axle',(0,-.19,0),(0,.19,0),.065,silver,wheel)
    torus('Brake rotor',(0,-.12,0),.18,.035,silver,wheel,(math.pi/2,0,0),24)
    for i in range(24):
        a=i/24*math.tau
        rod('Spoke',(0,(-1 if i%2 else 1)*.065,0),((r-.2)*math.cos(a),0,(r-.2)*math.sin(a)),.009,silver,wheel,6)
        for row in [-1,0,1]:
            a2=a+row*.04
            tread=box('Tread block',((r-.018)*math.cos(a2),row*.082,(r-.018)*math.sin(a2)),(.095,.07,.043),treadmat,.007,wheel)
            tread.rotation_euler.y=math.pi/2-a2

# Reuse the same evaluated-mesh/export pipeline and studio setup as the buggy.
tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Trail Dirt Bike').replace('DOGDASH_BUGGY','DOGDASH_MOTORCYCLE').replace('buggy','motorcycle')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=24').replace('resolution_x=1400','resolution_x=1200').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(5,-7,3.6),(0,0,1.0),4.8')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(0,7,2.3),(0,0,1),4.5')
exec(compile(tail,str(SOURCE),'exec'))

"""Build one Alliance Isle fleet vehicle in Blender and export its moving parts.

Run with the MODEL environment variable set to one of:
  rangers_tank  toys_tank  steel_tank  dogs_tank
  rangers_boat  toys_boat  steel_boat  dogs_boat
Each model exports assets/fleet/<model>-model.js (global DOGDASH_FLEET_<MODEL>),
with 'turret' / 'guns' parts that traverse and elevate and, for tanks, numbered
'wheel_*' parts that spin. Uses the buggy's mesh helpers and export pipeline.
+X forward, +Y left, +Z up; metres.
"""
import os
from pathlib import Path
MODEL = os.environ.get('MODEL', 'rangers_tank')
KEY = MODEL.replace('_', '')
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'fleet'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Fleet_' + KEY)
exec(compile(helpers, str(SOURCE), 'exec'))

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def loft(name, sections, mat, bevel=.02, parent=body, smooth=True):
    verts=[];n=len(sections[0][1])
    for x,ring in sections:verts += [(x,y,z) for y,z in ring]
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

def plate(name, pts, thickness, mat, parent=body, bevel=.02, z0=0):
    verts=[(x,y,z0+z) for z in [-thickness/2,thickness/2] for x,y in pts]
    n=len(pts);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces=[tuple(reversed(f)) for f in faces]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    return finish(obj,name,mat,parent,bevel)

def hullring(w, zt, depth):
    return [(w,zt),(w,.2),(w*.9,-.6),(w*.5,-depth),(0,-depth-.1),(-w*.5,-depth),(-w*.9,-.6),(-w,.2),(-w,zt),(0,zt+.05)]

olive = material('Olive drab', (.16,.22,.1), .6, .1)
olivedk = material('Olive dark', (.09,.12,.06), .7, .1)
brass = material('Brass', (.75,.55,.2), .35, .8)
plastic = material('Toy green', (.05,.38,.09), .25, 0)
plasticlt = material('Toy light green', (.12,.55,.16), .25, 0)
toyred = material('Toy red', (.8,.1,.08), .25, 0)
toywhite = material('Toy white', (.93,.93,.9), .3, 0)
toyyellow = material('Toy yellow', (.95,.75,.1), .3, 0)
gunmetal = material('Gunmetal', (.22,.25,.28), .45, .6)
gunmetaldk = material('Gunmetal dark', (.08,.09,.11), .4, .6)
cyan = material('Cyan glow', (.2,.75,1), .3, .1, 2.5)
redglow = material('Red glow', (1,.15,.1), .3, .1, 2.0)
cream = material('Cream', (.9,.78,.6), .6, 0)
brown = material('Brown', (.5,.35,.2), .7, 0)
kennelred = material('Kennel red', (.7,.15,.12), .5, 0)
greygrey = material('Haze grey', (.45,.5,.52), .55, .3)
glass = material('Glass', (.25,.5,.65), .08, .2)
white = material('White', (.92,.92,.9), .4, 0)

def tracks(x0, x1, y, z, n, r, tmat, wmat, side):
    """A run of road wheels with a track belt around them; wheels are spinning parts."""
    for k in range(n):
        x=x0+(x1-x0)*k/(n-1);w=part(f"wheel_{'l' if side>0 else 'r'}{k}",(x,y,z))
        rod('Road wheel',(0,-.18,0),(0,.18,0),r,wmat,w,14);rod('Wheel hub',(0,-.2,0),(0,.2,0),r*.4,brass if tmat is olivedk else wmat,w,10)
    box('Track top',((x0+x1)/2,y,z+r+.06),(x1-x0+r*2,.44,.12),tmat,.02)
    box('Track bottom',((x0+x1)/2,y,z-r-.02),(x1-x0+r*2,.44,.12),tmat,.02)
    box('Track front',(x1+r+.02,y,z),(.12,.44,r*2),tmat,.02)
    box('Track rear',(x0-r-.02,y,z),(.12,.44,r*2),tmat,.02)

def rangers_tank():
    vehicle['description']='Ranger Corps main battle tank: sloped armour, long gun, brass fittings.'
    box('Hull',(0,0,.95),(4.6,2.3,.9),olive,.05)
    glacis=box('Glacis plate',(2.1,0,1.25),(1.3,2.3,.3),olive,.04);glacis.rotation_euler=(0,.6,0)
    box('Rear plate',(-2.2,0,1.2),(.5,2.3,.4),olivedk,.03)
    for side in [-1,1]:
        box('Side skirt',(0,side*1.35,.7),(4.4,.1,.7),olive,.02)
        tracks(-1.6,1.6,side*1.2,.4,5,.34,olivedk,olivedk,side)
        box('Jerry can',(-1.4,side*1.15,1.55),(.4,.2,.5),olivedk,.02)
    t=part('turret',(-.3,0,1.4))
    box('Turret body',(-.1,0,.45),(2.2,1.9,.8),olive,.08,parent=t)
    front=box('Mantlet',(1.0,0,.45),(.5,1.2,.7),olivedk,.06,parent=t);front.rotation_euler=(0,.2,0)
    box('Commander hatch',(-.5,.45,.95),(.6,.6,.12),olivedk,.02,parent=t)
    rod('Antenna',(-.9,-.6,.8),(-1.1,-.7,2.6),.015,olivedk,t)
    rod('Periscope',(.3,-.5,.85),(.3,-.5,1.1),.06,brass,t,8)
    g=part('guns',(.9,0,.5),parent=t)
    rod('Gun barrel',(0,0,0),(3.4,0,0),.12,olivedk,g,12);rod('Muzzle brake',(3.1,0,0),(3.5,0,0),.17,brass,g,12);rod('Bore evacuator',(1.6,0,0),(2.0,0,0),.16,olivedk,g,12)
    g.rotation_euler=(0,-.06,0)
    text('Tactical number','07',(-.2,-1.0,.5),.45,brass,(math.pi/2,0,0),t)

def toys_tank():
    vehicle['description']='Toy Soldiers tank: moulded green plastic with a wind-up key and a ball-tipped cannon.'
    box('Hull',(0,0,1.0),(4.2,2.4,1.3),plastic,.22)
    for side in [-1,1]:
        for k,x in enumerate([-1.3,0,1.3]):
            w=part(f"wheel_{'l' if side>0 else 'r'}{k}",(x,side*1.35,.6));rod('Wheel',(0,-.22,0),(0,.22,0),.6,plasticlt,w,18);rod('Hubcap',(0,-.26,0),(0,.26,0),.25,toyyellow,w,12)
    key=part('key',(-2.3,0,1.2));rod('Key shaft',(0,0,0),(-.5,0,0),.07,toyyellow,key,10);box('Key wing',(-.6,0,.35),(.1,.2,.7),toyyellow,.03,parent=key);box('Key wing',(-.6,0,-.35),(.1,.2,.7),toyyellow,.03,parent=key)
    t=part('turret',(-.2,0,1.6))
    sphere('Turret dome',(0,0,.2),(1.25,1.25,.75),plastic,t)
    rod('Hatch',(-.2,0,.9),(-.2,0,1.0),.4,plasticlt,t,16)
    g=part('guns',(.9,0,.35),parent=t)
    rod('Cannon',(0,0,0),(2.6,0,0),.2,plasticlt,g,14);sphere('Cannon ball',(2.7,0,0),(.3,.3,.3),toyyellow,g)
    text('Toy stamp','MADE IN PEBBLE COVE',(-1.8,0,.38),.14,plasticlt,(0,0,0))

def steel_tank():
    vehicle['description']='Steel Legion hover tank: a wedge of gunmetal on a glowing skirt, twin rail guns.'
    loft('Chassis',[(2.6,hullring(.3,1.1,.1)),(2.0,hullring(1.1,1.35,.3)),(0,hullring(1.4,1.55,.5)),(-2.2,hullring(1.3,1.4,.5)),(-2.6,hullring(.9,1.2,.3))],gunmetal,.04)
    skirt=rod('Hover skirt',(0,0,.62),(0,0,.74),1.5,cyan,vertices=24);skirt.scale=(1.5,1,1)
    box('Vent',(-1.8,.8,1.55),(.6,.3,.08),gunmetaldk,.01);box('Vent',(-1.8,-.8,1.55),(.6,.3,.08),gunmetaldk,.01)
    for side in [-1,1]:
        fin=plate('Stabiliser fin',[(-2.4,side*1.2),(-1.2,side*1.5),(-.6,side*1.5),(-1.4,side*1.2)],.08,gunmetaldk,bevel=.01,z0=1.7);fin.rotation_euler=(side*.35,0,0)
    t=part('turret',(-.3,0,1.6))
    box('Turret body',(0,0,.3),(1.8,1.6,.5),gunmetaldk,.05,parent=t)
    box('Sensor block',(-.6,0,.7),(.5,.5,.3),gunmetal,.03,parent=t);sphere('Sensor eye',(-.33,0,.7),(.08,.08,.08),redglow,t)
    rod('Sensor mast',(-.8,.5,.55),(-.9,.6,1.6),.02,gunmetaldk,t)
    g=part('guns',(.8,0,.35),parent=t)
    for side in [-1,1]:
        box('Rail gun',(1.3,side*.35,0),(2.6,.18,.18),gunmetaldk,.02,parent=g);box('Rail glow',(1.3,side*.35,.11),(2.2,.06,.04),cyan,.005,parent=g)
    text('Legion mark','L-9',(0,-1.63,1.2),.3,cyan,(math.pi/2,0,0))

def dogs_tank():
    vehicle['description']='Dog Brigade tank: compact, dog-eared turret, bone cannon, paw prints on the flanks.'
    box('Hull',(0,0,.85),(3.6,2.1,.9),olive,.08)
    box('Collar stripe',(0,0,1.32),(3.7,2.15,.08),kennelred,.01)
    for side in [-1,1]:
        tracks(-1.2,1.2,side*1.1,.35,4,.3,olivedk,olivedk,side)
        for k in range(3):
            sphere('Paw toe',(-.6+k*.6,side*1.06,1.05+(.1 if k==1 else 0)),(.08,.03,.08),cream)
        sphere('Paw pad',(-.0,side*1.06,.78),(.18,.03,.14),cream)
    t=part('turret',(-.2,0,1.3))
    sphere('Turret dome',(0,0,.25),(1.0,1.0,.7),olive,t)
    for side in [-1,1]:
        ear=sphere('Turret ear',(-.3,side*.5,.95),(.18,.3,.42),olivedk,t);ear.rotation_euler=(side*-.25,0,0)
    sphere('Nose hatch',(.95,0,.3),(.16,.16,.14),gunmetaldk,t)
    rod('Tail antenna',(-.9,0,.4),(-1.5,0,1.5),.025,olivedk,t);box('Tail flag',(-1.55,0,1.7),(.4,.03,.3),kennelred,.005,parent=t)
    g=part('guns',(.8,0,.3),parent=t)
    rod('Bone cannon',(0,0,0),(2.3,0,0),.11,cream,g,10)
    for a in [(2.4,.1),(2.4,-.1)]:
        sphere('Bone knob',(a[0],0,a[1]*1.2),(.18,.16,.16),cream,g)
    text('Brigade mark','K9',(-.6,-1.06,1.0),.3,cream,(math.pi/2,0,0))

def rangers_boat():
    vehicle['description']='Ranger Corps patrol boat: grey hull, wheelhouse, bow gun, radar and depth charges.'
    loft('Hull',[(3.8,hullring(.15,.8,.3)),(3.0,hullring(.75,.95,.6)),(1.2,hullring(1.15,1.05,.8)),(-1.2,hullring(1.15,1.0,.8)),(-2.8,hullring(1.05,.95,.7)),(-3.3,hullring(.7,.9,.5))],greygrey,.02)
    plate('Deck',[(3.6,-.1),(3.0,-.7),(1.2,-1.1),(-2.8,-1.0),(-3.3,-.6),(-3.3,.6),(-2.8,1.0),(1.2,1.1),(3.0,.7),(3.6,.1)],.1,olivedk,bevel=.01,z0=1.0)
    box('Wheelhouse',(-.6,0,1.55),(2.2,1.6,1.0),greygrey,.04);box('Wheelhouse glass',(.52,0,1.65),(.06,1.4,.5),glass,.004);box('Wheelhouse roof',(-.6,0,2.1),(2.4,1.8,.12),olivedk,.02)
    rod('Mast',(-1.2,0,2.1),(-1.2,0,3.4),.04,gunmetaldk);rad=part('radar',(-1.2,0,3.45));box('Radar bar',(0,0,0),(.12,1.2,.18),greygrey,.01,parent=rad)
    torus('Life ring',(-1.75,-.82,1.6),.28,.07,toywhite,rotation=(math.pi/2,0,0))
    for k in range(3):rod('Depth charge',(-2.6+k*.35,.7,1.15),(-2.6+k*.35,.7,1.45),.14,olivedk,vertices=10)
    t=part('turret',(1.8,0,1.05));rod('Gun mount',(0,0,0),(0,0,.35),.35,gunmetaldk,t,12);box('Gun shield',(.3,0,.55),(.2,.8,.45),greygrey,.02,parent=t)
    g=part('guns',(.2,0,.55),parent=t);rod('Deck gun',(0,0,0),(1.4,0,0),.06,gunmetaldk,g,10)
    text('Pennant','P-12',(1.6,-1.08,.55),.3,toywhite,(math.pi/2,0,0))

def toys_boat():
    vehicle['description']='Toy Soldiers boat: a red bathtub hull, white cabin, yellow funnel and a rubber-duck figurehead.'
    tub=sphere('Tub hull',(0,0,.55),(3.1,1.4,.65),toyred);rod('Tub lip',(0,0,1.0),(0,0,1.1),1.35,toyred,vertices=28).scale=(2.3,1,1)
    plate('Deck',[(2.6,-.5),(1.8,-1.0),(-2.0,-1.0),(-2.6,-.5),(-2.6,.5),(-2.0,1.0),(1.8,1.0),(2.6,.5)],.1,toywhite,bevel=.02,z0=1.05)
    box('Cabin',(-.6,0,1.6),(1.8,1.3,.9),toywhite,.12);box('Cabin window',(.32,0,1.7),(.04,.5,.35),glass,.004)
    rod('Funnel',(-1.5,0,1.1),(-1.5,0,2.3),.3,toyyellow,vertices=16);rod('Funnel band',(-1.5,0,2.1),(-1.5,0,2.3),.33,toyred,vertices=16)
    key=part('key',(-2.5,0,1.3));rod('Key shaft',(0,0,0),(-.4,0,0),.06,toyyellow,key,10);box('Key wing',(-.5,0,.3),(.08,.18,.6),toyyellow,.02,parent=key);box('Key wing',(-.5,0,-.3),(.08,.18,.6),toyyellow,.02,parent=key)
    sphere('Duck body',(2.2,0,1.35),(.5,.4,.32),toyyellow);sphere('Duck head',(2.55,0,1.75),(.26,.26,.26),toyyellow);box('Duck bill',(2.85,0,1.7),(.2,.2,.08),toyred,.02)
    t=part('turret',(.6,0,1.1));rod('Squirt base',(0,0,0),(0,0,.3),.3,plastic,t,12)
    g=part('guns',(.2,0,.35),parent=t);rod('Squirt cannon',(0,0,0),(1.3,0,0),.1,plasticlt,g,10);sphere('Squirt tip',(1.35,0,0),(.14,.14,.14),toyyellow,g)

def steel_boat():
    vehicle['description']='Steel Legion gunboat: faceted stealth hull, glowing waterline, low rail-gun turret.'
    loft('Hull',[(4.2,hullring(.2,.9,.3)),(3.0,hullring(.9,1.15,.6)),(.8,hullring(1.2,1.3,.8)),(-1.6,hullring(1.2,1.25,.8)),(-3.4,hullring(.9,1.1,.6)),(-3.8,hullring(.5,1.0,.4))],gunmetal,.02,smooth=False)
    plate('Deck',[(4.0,-.1),(3.0,-.8),(.8,-1.1),(-1.6,-1.1),(-3.4,-.8),(-3.8,-.4),(-3.8,.4),(-3.4,.8),(-1.6,1.1),(.8,1.1),(3.0,.8),(4.0,.1)],.1,gunmetaldk,bevel=.01,z0=1.2)
    box('Waterline glow',(0,0,.35),(7.6,2.5,.06),cyan,.004)
    sup=box('Superstructure',(-1.0,0,1.65),(2.4,1.5,.8),gunmetaldk,.03);sup.rotation_euler=(0,.08,0)
    box('Bridge glass',(.26,0,1.8),(.06,1.1,.35),cyan,.004)
    box('Sensor fin',(-1.9,0,2.5),(.9,.08,1.3),gunmetaldk,.01);sphere('Sensor eye',(-1.5,0,3.0),(.08,.08,.08),redglow)
    t=part('turret',(1.8,0,1.25));box('Turret base',(0,0,.2),(1.0,1.0,.35),gunmetaldk,.03,parent=t)
    g=part('guns',(.3,0,.4),parent=t);box('Rail gun',(.9,0,0),(1.8,.16,.14),gunmetaldk,.02,parent=g);box('Rail glow',(.9,0,.09),(1.5,.05,.03),cyan,.004,parent=g)

def dogs_boat():
    vehicle['description']='Dog Brigade kennel boat: cream hull, red-roofed kennel cabin, bone on the roof.'
    loft('Hull',[(3.2,hullring(.2,.85,.3)),(2.4,hullring(.9,1.0,.6)),(.6,hullring(1.15,1.05,.8)),(-1.6,hullring(1.1,1.0,.8)),(-2.8,hullring(.8,.95,.6))],cream,.03)
    plate('Deck',[(3.0,-.1),(2.4,-.8),(.6,-1.1),(-1.6,-1.05),(-2.8,-.7),(-2.8,.7),(-1.6,1.05),(.6,1.1),(2.4,.8),(3.0,.1)],.1,brown,bevel=.01,z0=1.05)
    box('Kennel',(-.8,0,1.65),(2.0,1.6,1.1),brown,.04)
    for side in [-1,1]:
        r=box('Kennel roof',(-.8,side*.5,2.5),(2.3,1.3,.1),kennelred,.02);r.rotation_euler=(side*-.75,0,0)
    box('Roof ridge',(-.8,0,2.78),(2.35,.14,.14),kennelred,.02)
    arch=rod('Kennel door',(.21,0,1.45),(.26,0,1.45),.38,gunmetaldk,vertices=16);arch.rotation_euler=(0,math.pi/2,0);box('Kennel door',(.24,0,1.2),(.04,.76,.5),gunmetaldk,.004)
    rod('Roof bone',(-1.3,0,2.85),(-.3,0,2.85),.07,toywhite,vertices=10);sphere('Bone knob',(-1.35,0,2.95),(.12,.1,.1),toywhite);sphere('Bone knob',(-1.35,0,2.75),(.12,.1,.1),toywhite);sphere('Bone knob',(-.25,0,2.95),(.12,.1,.1),toywhite);sphere('Bone knob',(-.25,0,2.75),(.12,.1,.1),toywhite)
    torus('Life ring',(-2.0,.82,1.55),.26,.07,toywhite,rotation=(math.pi/2,0,0))
    rod('Flag pole',(-2.5,0,1.1),(-2.5,0,2.8),.03,gunmetaldk);box('Paw flag',(-2.2,0,2.6),(.6,.03,.4),kennelred,.004);sphere('Flag paw',(-2.2,-.03,2.6),(.1,.02,.1),cream)
    t=part('turret',(1.6,0,1.1));rod('Mount',(0,0,0),(0,0,.3),.3,olivedk,t,12)
    g=part('guns',(.2,0,.35),parent=t);rod('Bone gun',(0,0,0),(1.2,0,0),.08,cream,g,10);sphere('Bone knob',(1.25,0,.09),(.13,.11,.11),cream,g);sphere('Bone knob',(1.25,0,-.09),(.13,.11,.11),cream,g)


def ering(ry, rz, cz=0, n=14):
    return [(ry*math.cos(i/n*math.tau), cz+rz*math.sin(i/n*math.tau)) for i in range(n)]

def prop(loc, blades, mat, r=1.0):
    pr=part('propeller',loc);sphere('Spinner',(0,0,0),(.22,.18,.18),mat,pr)
    for k in range(blades):
        b=plate('Prop blade',[(.04,0),(.04,.15),(-.02,r),(-.08,r+.05),(-.09,.15)],.04,gunmetaldk,pr,.004);b.rotation_euler=(k/blades*math.tau,0,0);b.location=(.06,0,0)
    return pr

def rangers_plane():
    vehicle['description']='Ranger Corps fighter: olive monoplane with a star roundel and twin guns.'
    loft('Fuselage',[(2.9,ering(.18,.18,.25)),(2.2,ering(.42,.42,.28)),(.6,ering(.5,.5,.3)),(-1.2,ering(.4,.4,.32)),(-2.8,ering(.15,.2,.4))],olive,.02)
    for side in [-1,1]:
        plate('Wing',[(.9,side*.5),(.2,side*3.4),(-.7,side*3.4),(-1.0,side*.5)],.12,olive,bevel=.02,z0=.1)
        sphere('Roundel',(-.2,side*2.3,.17),(.35,.35,.01),toywhite);sphere('Roundel star',(-.2,side*2.3,.18),(.18,.18,.01),brass)
        rod('Wing gun',(.4,side*1.5,.12),(1.5,side*1.5,.12),.04,gunmetaldk)
        plate('Stabilizer',[(-2.2,side*.2),(-2.6,side*1.2),(-3.0,side*1.2),(-3.0,side*.2)],.08,olive,bevel=.01,z0=.4)
        w=part(f"wheel_{'l' if side>0 else 'r'}0",(.4,side*.8,-.55));rod('Wheel',(0,-.08,0),(0,.08,0),.2,gunmetaldk,w,12);rod('Gear strut',(0,0,.1),(0,0,.5),.04,gunmetaldk,w)
    box('Fin',(-2.7,0,.9),(.7,.08,.9),olive,.01);box('Rudder',(-3.1,0,.9),(.3,.06,.8),brass,.01)
    loft('Canopy',[(1.3,ering(.2,.05,.72)),(.9,ering(.38,.42,.72)),(-.3,ering(.36,.4,.72)),(-.9,ering(.2,.12,.7))],glass,.01)
    prop((3.0,0,.25),2,brass,1.1)

def toys_plane():
    vehicle['description']='Toy Soldiers biplane: chunky green plastic, two wings, a wind-up key.'
    fus=sphere('Fuselage',(0,0,.3),(2.6,.6,.6),plastic);box('Cockpit rim',(.4,0,.75),(.9,.7,.2),plasticlt,.06)
    for z,x in [(-.1,0),(1.3,0)]:
        plate('Wing',[(.6,-3.0),(.6,3.0),(-.4,3.0),(-.4,-3.0)],.14,plasticlt,bevel=.04,z0=z)
    for side in [-1,1]:
        rod('Wing strut',(.1,side*2.0,-.1),(.1,side*2.0,1.3),.06,toyyellow)
        w=part(f"wheel_{'l' if side>0 else 'r'}0",(.5,side*.7,-.6));rod('Wheel',(0,-.1,0),(0,.1,0),.26,toyyellow,w,14);rod('Gear strut',(0,0,.1),(0,0,.5),.05,plasticlt,w)
    plate('Tailplane',[(-2.0,-1.1),(-2.0,1.1),(-2.7,1.1),(-2.7,-1.1)],.1,plasticlt,bevel=.02,z0=.4)
    box('Fin',(-2.4,0,.9),(.7,.1,.9),toyred,.03)
    key=part('key',(-2.9,0,.35));rod('Key shaft',(0,0,0),(-.4,0,0),.06,toyyellow,key,10);box('Key wing',(-.5,0,.3),(.08,.18,.6),toyyellow,.02,parent=key);box('Key wing',(-.5,0,-.3),(.08,.18,.6),toyyellow,.02,parent=key)
    prop((2.7,0,.3),2,toyred,1.2)

def steel_plane():
    vehicle['description']='Steel Legion drone: a gunmetal delta wing with glowing edges, no pilot.'
    plate('Delta body',[(2.8,0),(-1.6,-3.2),(-2.2,-3.2),(-2.2,-.6),(-2.6,0),(-2.2,.6),(-2.2,3.2),(-1.6,3.2)],.5,gunmetal,bevel=.05,z0=.3)
    plate('Edge glow',[(2.6,0),(-1.5,-3.0),(-1.8,-3.0),(2.3,0)],.08,cyan,bevel=.004,z0=.58)
    plate('Edge glow',[(2.6,0),(2.3,0),(-1.8,3.0),(-1.5,3.0)],.08,cyan,bevel=.004,z0=.58)
    sphere('Sensor dome',(.6,0,.6),(.5,.5,.3),gunmetaldk);sphere('Sensor eye',(1.05,0,.6),(.09,.09,.09),redglow)
    for side in [-1,1]:
        box('Fin',(-1.9,side*1.6,.8),(.6,.06,.7),gunmetaldk,.01);box('Thruster',(-2.3,side*.9,.3),(.5,.4,.3),gunmetaldk,.02);box('Thruster glow',(-2.56,side*.9,.3),(.04,.3,.2),cyan,.004)
    for side in [-1,1]:
        w=part(f"wheel_{'l' if side>0 else 'r'}0",(0,side*1.2,-.3));rod('Skid',(-.4,0,0),(.4,0,0),.06,gunmetaldk,w,8)
    pr=part('propeller',(2.9,0,.3));rod('Intake ring',(0,0,0),(.05,0,0),.3,cyan,pr,16)

def dogs_plane():
    vehicle['description']='Dog Brigade bone bomber: a cream biplane with ears on the cowl and bones on the racks.'
    loft('Fuselage',[(2.6,ering(.2,.2,.3)),(1.8,ering(.5,.5,.32)),(0,ering(.55,.55,.33)),(-1.5,ering(.4,.4,.36)),(-2.6,ering(.14,.2,.42))],cream,.02)
    box('Collar',(1.0,0,.3),(.3,1.15,1.1),kennelred,.02)
    for side in [-1,1]:
        ear=sphere('Cowl ear',(2.0,side*.45,.85),(.18,.28,.45),brown);ear.rotation_euler=(side*-.3,0,0)
        plate('Wing',[(.7,side*.5),(.2,side*3.2),(-.6,side*3.2),(-.9,side*.5)],.12,cream,bevel=.02,z0=-.1)
        plate('Upper wing',[(.8,side*.4),(.3,side*3.2),(-.5,side*3.2),(-.8,side*.4)],.12,cream,bevel=.02,z0=1.2)
        rod('Wing strut',(.0,side*2.2,-.05),(.0,side*2.2,1.15),.05,brown)
        sphere('Paw roundel',(-.2,side*2.2,1.27),(.3,.3,.01),brown);sphere('Paw roundel',(-.2,side*2.2,-.17),(.3,.3,.01),brown)
        for k in range(2):
            rod('Bone',(-.3+k*.0,side*(1.2+k*.6),-.25),(.5+k*.0,side*(1.2+k*.6),-.25),.06,toywhite,vertices=8);sphere('Bone knob',(-.32,side*(1.2+k*.6),-.2),(.1,.09,.09),toywhite);sphere('Bone knob',(.52,side*(1.2+k*.6),-.2),(.1,.09,.09),toywhite)
        w=part(f"wheel_{'l' if side>0 else 'r'}0",(.4,side*.8,-.6));rod('Wheel',(0,-.08,0),(0,.08,0),.22,gunmetaldk,w,12);rod('Gear strut',(0,0,.1),(0,0,.5),.04,brown,w)
    plate('Tailplane',[(-2.0,-1.0),(-2.0,1.0),(-2.6,1.0),(-2.6,-1.0)],.1,cream,bevel=.02,z0=.4)
    box('Fin',(-2.3,0,.9),(.7,.08,.9),kennelred,.02)
    loft('Canopy',[(1.0,ering(.2,.05,.8)),(.6,ering(.38,.4,.8)),(-.4,ering(.34,.36,.8)),(-.9,ering(.18,.1,.78))],glass,.01)
    prop((2.7,0,.3),2,brown,1.1)

# ── Aircraft carriers: a 48 m flat-top per fleet. The flight deck overhangs the hull, an island sits to starboard,
#    four plane slots aft and six tank slots forward (the game parks units on them), radar spins. ──
def carrier(hullmat, deckmat, islandmat, trimmat, stripe, smooth=True):
    loft('Hull',[(24.5,hullring(.5,2.3,1.2)),(22,hullring(2.8,2.5,2.4)),(16,hullring(5.0,2.6,3.2)),(6,hullring(5.6,2.6,3.4)),(-10,hullring(5.6,2.6,3.4)),(-20,hullring(5.0,2.6,3.0)),(-23.5,hullring(3.4,2.5,2.2))],hullmat,.02,smooth=smooth)
    plate('Flight deck',[(-24,-6.4),(-24,6.4),(14,6.4),(20,5.2),(24,2.8),(25,0),(24,-2.8),(20,-5.2),(14,-6.4)],.3,deckmat,bevel=.02,z0=3.0)
    box('Deck edge',(0,0,2.8),(48,13.2,.2),trimmat,.01)
    # centreline dashes and the angled landing stripe
    for k in range(-10,11,2):box('Deck dash',(k*2.1,0,3.18),(1.2,.18,.04),toywhite,.004)
    for k in range(5):box('Landing stripe',(-21+k*3.6,2.0+k*.55,3.18),(2.6,.22,.04),stripe,.004)
    box('Deck number',(18,0,3.18),(2.6,2.0,.04),stripe,.004)
    # island: bridge block, mast, radar
    box('Island',(3,-4.6,4.6),(9,2.6,3.2),islandmat,.05)
    box('Island bridge',(3,-4.6,6.8),(7,2.9,1.4),islandmat,.04);box('Bridge glass',(3,-4.6,6.9),(7.1,3.0,.6),glass,.004)
    box('Island roof',(3,-4.6,7.6),(7.4,3.2,.2),trimmat,.02)
    rod('Mast',(1,-4.6,7.7),(1,-4.6,11.2),.14,trimmat)
    rad=part('radar',(1,-4.6,11.3));box('Radar bar',(0,0,0),(.2,2.6,.4),gunmetaldk,.01,parent=rad)
    # elevator and catwalk rails
    box('Elevator',(-8,5.4,3.2),(6,2.2,.1),trimmat,.01)
    for side in [-1,1]:
        for k in range(-22,23,4):rod('Rail post',(k,side*6.3,3.15),(k,side*6.3,3.9),.04,gunmetaldk,vertices=6)
        rod('Rail',(-22,side*6.3,3.9),(22,side*6.3,3.9),.035,gunmetaldk,vertices=6)
    for k in range(4):
        box('Arrestor wire',(-16+k*1.6,0,3.17),(.06,10,.03),gunmetaldk,.004)

def rangers_carrier():
    vehicle['description']='Ranger Corps carrier: haze grey flat-top, olive island, star on the deck.'
    carrier(greygrey,olivedk,olive,gunmetaldk,toywhite)
    sphere('Deck star',(10,3.5,3.2),(1.3,1.3,.02),brass);text('Hull number','CV-7',(3,-6.0,1.6),1.2,toywhite,(math.pi/2,0,0))

def toys_carrier():
    vehicle['description']='Toy Soldiers carrier: a red plastic flat-top with a wind-up key, yellow funnel and a duck on the bow.'
    carrier(toyred,toywhite,plasticlt,toyyellow,toyred)
    rod('Funnel',(-3,-4.6,7.7),(-3,-4.6,10.2),.7,toyyellow,vertices=16);rod('Funnel band',(-3,-4.6,9.8),(-3,-4.6,10.2),.75,toyred,vertices=16)
    key=part('key',(-24.5,0,1.2));rod('Key shaft',(0,0,0),(-1.4,0,0),.18,toyyellow,key,10);box('Key wing',(-1.8,0,1.0),(.25,.5,1.8),toyyellow,.04,parent=key);box('Key wing',(-1.8,0,-1.0),(.25,.5,1.8),toyyellow,.04,parent=key)
    sphere('Duck body',(23,0,3.9),(1.4,1.1,.9),toyyellow);sphere('Duck head',(24.0,0,5.0),(.7,.7,.7),toyyellow);box('Duck bill',(24.8,0,4.9),(.5,.5,.2),toyred,.02)

def steel_carrier():
    vehicle['description']='Steel Legion carrier: faceted gunmetal flat-top with glowing deck edges and a sensor fin.'
    carrier(gunmetal,gunmetaldk,gunmetaldk,gunmetal,cyan,smooth=False)
    box('Waterline glow',(0,0,.35),(46,12,.08),cyan,.004)
    for side in [-1,1]:box('Deck edge glow',(0,side*6.5,3.0),(44,.12,.12),cyan,.004)
    box('Sensor fin',(-2,-4.6,9.6),(3.2,.12,3.4),gunmetaldk,.01);sphere('Sensor eye',(-.6,-4.6,10.8),(.25,.25,.25),redglow)

def dogs_carrier():
    vehicle['description']='Dog Brigade carrier: cream flat-top with a kennel island, red roof and a bone on top.'
    carrier(cream,brown,brown,kennelred,cream)
    for side in [-1,1]:
        r=box('Kennel roof',(3,-4.6+side*1.4,8.4),(8,2.4,.16),kennelred,.02);r.rotation_euler=(side*-.7,0,0)
    box('Roof ridge',(3,-4.6,9.2),(8.2,.3,.3),kennelred,.02)
    rod('Roof bone',(1.6,-4.6,9.5),(4.4,-4.6,9.5),.18,toywhite,vertices=10)
    for x in [1.5,4.5]:
        for dz in [-.25,.25]:sphere('Bone knob',(x,-4.6,9.5+dz),(.32,.28,.28),toywhite)
    sphere('Paw roundel',(10,3.5,3.2),(1.2,1.2,.02),kennelred);sphere('Paw toe',(11.2,4.4,3.2),(.4,.4,.02),kennelred);sphere('Paw toe',(11.5,3.2,3.2),(.4,.4,.02),kennelred);sphere('Paw toe',(10.8,2.2,3.2),(.4,.4,.02),kennelred)

globals()[MODEL]()

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Fleet '+KEY).replace('DOGDASH_BUGGY','DOGDASH_FLEET_'+KEY.upper()).replace("'trail-buggy.glb'","'"+MODEL+".glb'").replace("'trail-buggy.blend'","'"+MODEL+".blend'").replace("'buggy-model.js'","'"+MODEL+"-model.js'").replace("'buggy-preview.png'","'"+MODEL+"-preview.png'").replace("'buggy-rear.png'","'"+MODEL+"-rear.png'").replace("'models'/'buggy'","'models'/'fleet'")
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=24').replace('resolution_x=1400','resolution_x=1000').replace('resolution_y=1050','resolution_y=750')
if MODEL.endswith('carrier'):
    tail=tail.replace("(6,-7,4.4),(0,0,1.05),6.6","(60,-70,44),(0,0,3),62").replace("(-5,6,4.6),(-.2,0,1),6.3","(-50,60,46),(-2,0,3),58")
    tail=tail.replace("(3,-4,7),900,5","(30,-40,70),120000,50").replace("(1,5,4),700,4","(10,50,40),90000,40").replace("(-4,-1,5),1100,3","(-40,-10,50),140000,30")
exec(compile(tail,str(SOURCE),'exec'))

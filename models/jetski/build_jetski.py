"""Build the Mammoth Isle jetski in Blender and export it.

A sit-down personal watercraft in the DogDash orange, ivory and teal with a dog
cushion on the rear deck. Uses the buggy's mesh helpers and export pipeline
without rebuilding the buggy. +X forward, +Y left, +Z up; metres; Z=0 is the waterline.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'jetski'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Jetski')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'A nimble wave-hopper for island races, with room for a dog behind the rider.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def loft(name, sections, mat, bevel=.03, parent=body):
    """Skin a hull through cross-sections: each is (x, [(y,z), ...]) listed port to starboard over the top."""
    verts=[];n=len(sections[0][1])
    for x,ring in sections:
        verts += [(x,y,z) for y,z in ring]
    faces=[]
    for s in range(len(sections)-1):
        for k in range(n-1):
            a=s*n+k;faces.append((a,a+1,a+n+1,a+n))
        faces.append((s*n+n-1,s*n,s*n+n,s*n+2*n-1))
    faces.append(tuple(range(n-1,-1,-1)));faces.append(tuple(range((len(sections)-1)*n,len(sections)*n)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    bm_obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(bm_obj)
    bpy.context.view_layer.objects.active=bm_obj;bm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');bm_obj.select_set(False)
    for poly in mesh.polygons:poly.use_smooth=True
    return finish(bm_obj,name,mat,parent,bevel)

def ring(half, deck, chine, keel):
    """Hull cross-section: deck edge, chine and keel, mirrored port to starboard."""
    return [(-half*.55,deck+.02),(-half,deck-.05),(-half*.96,chine),(-half*.45,keel),(half*.45,keel),(half*.96,chine),(half,deck-.05),(half*.55,deck+.02)]

# A tapered planing hull: ivory below the rub rail, orange deck above, pointed bow.
loft('Ivory hull',[(-1.5,ring(.5,.2,.02,-.1)),(-1.0,ring(.56,.22,-.02,-.16)),(0,ring(.56,.24,-.04,-.18)),(.9,ring(.44,.28,.02,-.12)),(1.4,ring(.24,.33,.14,.02)),(1.72,ring(.05,.37,.3,.24))],cream,.02)
loft('Orange deck',[(-1.5,ring(.48,.34,.2,.19)),(-1.0,ring(.54,.36,.22,.21)),(0,ring(.54,.4,.24,.23)),(.9,ring(.42,.48,.28,.27)),(1.4,ring(.22,.46,.33,.32)),(1.7,ring(.04,.4,.37,.36))],orange,.02)
for side in [-1,1]:
    tube('Rub rail',[(-1.5,side*.5,.2),(-1.0,side*.565,.22),(0,side*.565,.24),(.9,side*.445,.28),(1.4,side*.245,.33),(1.72,side*.05,.37)],.028,teal)
    box('Footwell mat',(-.42,side*.35,.415),(1.5,.2,.03),rubber,.012)
    for i in range(7):
        box('Footwell grip',(-1.02+i*.2,side*.35,.433),(.06,.17,.01),treadmat,.004)
    text('Hull number','04',(-.3,side*.553,.3),.1,cream,(math.pi/2,0,0 if side<0 else math.pi))
    box('Side sponson',(-1.1,side*.56,.06),(.6,.07,.1),metal,.03)
    rod('Mirror stalk',(.62,side*.2,.8),(.7,side*.34,.92),.012,silver,vertices=8)
    box('Mirror shell',(.7,side*.36,.95),(.05,.13,.09),cream,.02)

# Engine cowl, saddle and steering column rise along the centreline.
loft('Engine cowl',[(-.1,ring(.2,.6,.44,.4)),(.5,ring(.24,.78,.5,.44)),(.95,ring(.2,.74,.5,.46)),(1.3,ring(.1,.56,.46,.44))],orange,.03)
box('Saddle',(-.55,0,.66),(1.2,.34,.22),teal,.09)
for i in range(9):
    box('Saddle grip rib',(-1.05+i*.125,0,.772),(.024,.3,.01),teal,.005)
box('Saddle bolster',(-1.12,0,.74),(.14,.36,.2),teal,.06)
box('Rear deck',(-1.3,0,.39),(.36,.8,.05),metal,.02)
box('Companion cushion',(-1.3,0,.43),(.32,.62,.06),cream,.028)
text('Companion cushion label','BUDDY',(-1.3,0,.462),.075,teal,(0,0,math.pi/2))
tube('Grab rail',[(-1.14,-.36,.5),(-1.5,-.36,.56),(-1.5,.36,.56),(-1.14,.36,.5)],.018,teal)
for y in [-.36,.36]:
    rod('Grab rail post',(-1.5,y,.4),(-1.5,y,.56),.014,teal)
screen=box('Windshield',(1.0,0,.86),(.025,.36,.24),material('Smoked visor',(.03,.09,.11),.1,.3),.012);screen.rotation_euler.y=.75
box('Dash panel',(.72,0,.8),(.16,.3,.05),dark,.02)
rod('Gauge bezel',(.72,0,.83),(.715,0,.845),.06,cream,vertices=20)
rod('Gauge face',(.715,0,.845),(.713,0,.85),.048,dark,vertices=20)
sphere('Paw pad',(1.22,0,.555),(.06,.06,.012),teal)
for x,y in [(1.29,-.055),(1.32,-.018),(1.32,.026),(1.285,.06)]:
    sphere('Paw toe',(x,y,.545),(.026,.02,.012),teal)
torus('Bow tow eye',(1.73,0,.36),.045,.014,silver,rotation=(math.pi/2,0,0),segments=18)
rod('Fuel cap',(.2,0,.66),(.2,0,.69),.05,dark,vertices=16)

# Jet pump at the stern, with an intake grate under the hull.
rod('Jet nozzle',(-1.5,0,.06),(-1.72,0,.06),.11,silver,vertices=20)
torus('Nozzle ring',(-1.72,0,.06),.1,.02,metal,rotation=(0,math.pi/2,0),segments=22)
rod('Nozzle bore',(-1.7,0,.06),(-1.725,0,.06),.075,dark,vertices=18)
box('Boarding step',(-1.62,.3,.04),(.2,.3,.03),metal,.012)
for i in range(4):
    box('Intake grate bar',(-.9+i*.09,0,-.17),(.03,.3,.02),metal,.006)

# Handlebars turn as one part.
bars=part('handlebars',(.56,0,.82))
rod('Steering column',(.1,0,-.14),(-.02,0,.1),.03,metal,bars)
box('Bar pad',(-.03,0,.14),(.1,.26,.08),teal,.03,parent=bars)
tube('Handlebar',[(-.12,-.36,.16),(-.04,-.16,.13),(-.04,.16,.13),(-.12,.36,.16)],.016,metal,bars)
for side in [-1,1]:
    rod('Rubber grip',(-.12,side*.27,.155),(-.12,side*.38,.162),.026,rubber,bars,14)
    rod('Throttle lever',(-.08,side*.26,.15),(-.04,side*.36,.155),.007,silver,bars,6)

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Jetski').replace('DOGDASH_BUGGY','DOGDASH_JETSKI').replace("'trail-buggy.glb'","'jetski.glb'").replace("'trail-buggy.blend'","'jetski.blend'").replace('buggy','jetski')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('resolution_x=1400','resolution_x=1200').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace("'Studio floor',(0,0,-.095)","'Studio floor',(0,0,-.26)").replace("material('Studio sand',(.13,.2,.21),.9)","material('Studio water',(.05,.2,.26),.25)")
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(4.6,-5.2,3),(0,0,.35),3.9')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-4.6,4.6,3.2),(-.1,0,.35),3.9')
exec(compile(tail,str(SOURCE),'exec'))

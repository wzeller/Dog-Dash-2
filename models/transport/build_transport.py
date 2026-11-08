"""Build the DogDash landing ship DDS Mule in Blender and export its moving parts.

A 58 m haze-grey vehicle transport: a lofted hull with a flat, square bow, an
open well deck at z 3.4 walled by 1.2 m bulwarks, a bow ramp hinged at the
stem (part 'ramp', lowered by the game onto the beach so vehicles drive on and
off), a stern deckhouse carrying the bridge (floor z 7.6, helm forward) with a
stair on the starboard (−Y) side, a mast with a spinning radar (part 'radar'),
a funnel, and an ensign (part 'ensign'). Dimensions match the game's deck
platforms. Uses the buggy's mesh helpers and export pipeline.
+X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'transport'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Transport')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'The DDS Mule: a landing ship with a bow ramp, a well deck for four vehicles and a bridge aft.'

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

grey = material('Haze grey', (.42,.47,.5), .55, .3)
deckgrey = material('Deck grey', (.24,.27,.29), .85, .05)
darkgrey = material('Gun black', (.09,.1,.11), .5, .4)
hullred = material('Waterline red', (.5,.1,.08), .6, .1)
glass = material('Bridge glass', (.25,.5,.65), .08, .2)
white = material('Signal white', (.9,.92,.9), .4, .05)
orange = material('Hazard orange', (.9,.4,.05), .5, .05)
flagred = material('Ensign red', (.7,.06,.06), .5, .05)
tread = material('Ramp tread', (.3,.3,.28), .9, .1)

def ring(w, zt=3.2, depth=3.0):
    """Hull cross-section: open top, vertical sides, rounded bilge, shallow keel (a landing ship beaches)."""
    return [(w,zt),(w,.6),(w*.97,-1.0),(w*.85,-2.0),(w*.5,depth*-.9),(0,-depth),(-w*.5,depth*-.9),(-w*.85,-2.0),(-w*.97,-1.0),(-w,.6),(-w,zt),(0,zt-.1)]

# Hull: square bow at x 28 with a shallow draft forward, deeper aft under the deckhouse.
loft('Hull',[(-28.5,ring(4.8,3.3,2.0)),(-26,ring(6.4,3.3,3.0)),(-12,ring(6.6)),(10,ring(6.6)),(24,ring(6.5,3.3,2.2)),(27.5,ring(6.2,3.4,1.4)),(28.3,ring(5.0,3.5,.6))],grey,.02)
loft('Waterline',[(-28,ring(5.0,-.6,1.6)),(-12,ring(6.75,-.6,1.9)),(10,ring(6.75,-.6,1.9)),(24,ring(6.65,-.6,1.5)),(27.6,ring(6.0,-.6,.9))],hullred,.01)
# Well deck floor and bulwarks (the game drives vehicles between x −16 and 27, |y| < 5.6).
box('Well deck',(2,0,3.25),(50,11.6,.3),deckgrey,.01)
for k in range(-7,14):box('Deck lane',(k*3.4,0,3.42),(1.6,.16,.04),white,.004)
for side in [-1,1]:
    box('Bulwark',(5,side*6.1,4.0),(45,.4,1.4),grey,.02)
    box('Bulwark cap',(5,side*6.1,4.75),(45.2,.6,.12),darkgrey,.01)
    for x in range(-16,27,6):box('Fender',(x,side*6.45,2.6),(1.2,.3,1.6),darkgrey,.03)
    box('Hazard stripe',(24,side*5.85,3.5),(4,.1,.4),orange,.004)
# Bow ramp: hinged at the stem, swings down 12 m onto the sand. Modelled lowered to ~18° so the preview shows it open.
ramp=part('ramp',(27.6,0,3.45))
ramp.rotation_euler=(0,.32,0)
box('Ramp plate',(6,0,-.15),(12,8.4,.3),grey,.02,parent=ramp)
box('Ramp tread',(6,0,.03),(11.6,8.0,.06),tread,.004,parent=ramp)
for k in range(1,12,2):box('Ramp rib',(k,0,-.3),(.3,8.4,.14),darkgrey,.004,parent=ramp)
for side in [-1,1]:
    box('Ramp lip',(6,side*4.3,.2),(12,.2,.5),orange,.01,parent=ramp)
    rod('Ramp chain',(0,side*4.6,0),(9,side*4.6,1.8),.05,darkgrey,parent=ramp,vertices=6)
    rod('Ramp hinge',(0,side*4.4,0),(0,side*4.8,0),.3,darkgrey,parent=body,vertices=10)
# Stern deckhouse with the bridge on top; stair up the starboard side from the well deck.
box('Deckhouse',(-23,0,5.5),(10,12.4,4.2),grey,.05)
box('Deckhouse door',(-17.95,-3.5,4.6),(.1,1.4,2.2),darkgrey,.004)
box('Bridge floor',(-23,0,7.55),(10.4,12.8,.3),deckgrey,.02)
box('Bridge back wall',(-27.8,0,8.9),(.4,12.4,2.4),grey,.02)
box('Bridge port wall',(-23,6.2,8.9),(10,.4,2.4),grey,.02)
box('Bridge starboard wall',(-23,-6.2,8.9),(10,.4,2.4),grey,.02)
box('Bridge door frame',(-18.2,-4.9,10.0),(.4,2.6,.3),grey,.01)
box('Bridge sill',(-18.2,1.4,8.3),(.4,9.6,1.2),grey,.02)
box('Bridge glazing',(-18.15,1.4,9.5),(.1,9.0,1.3),glass,.004)
for y in [-2.7,-.9,.9,2.7,4.5]:box('Window mullion',(-18.15,y,9.5),(.14,.1,1.3),grey,.004)
box('Bridge roof',(-23,0,10.25),(10.6,13,.3),grey,.02)
box('Helm console',(-19.6,0,8.2),(1.0,2.4,.9),darkgrey,.03)
torus('Wheel',(-20.2,0,9.0),.45,.05,darkgrey,rotation=(0,math.pi/2,0))
box('Chart table',(-24,3.5,8.0),(2,1.2,.9),deckgrey,.02);box('Chart',(-24,3.5,8.48),(1.6,.9,.04),white,.004)
stair=box('Bridge stair',(-10.75,-5.0,5.5),(9.2,2.2,.2),deckgrey,.01);stair.rotation_euler=(0,math.atan2(4.2,8.5),0)
for k in range(10):box('Stair tread',(-6.9-k*.9,-5.0,3.7+k*.42),(.9,2.1,.08),tread,.004)
rod('Stair rail',(-6.5,-6.0,4.6),(-15,-6.0,8.9),.04,darkgrey,vertices=6)
rod('Stair rail',(-6.5,-4.0,4.6),(-15,-4.0,8.9),.04,darkgrey,vertices=6)
box('Stair landing',(-16.4,-5.0,7.55),(3.6,2.4,.3),deckgrey,.01)
box('Landing rail',(-16.4,-3.9,8.2),(3.6,.06,1.1),darkgrey,.004)
box('Landing rail',(-16.4,-6.1,8.2),(3.6,.06,1.1),darkgrey,.004)
# Mast, radar, funnel, lifeboats, ensign.
rod('Mast',(-24,0,10.4),(-24,0,16.5),.2,grey)
rod('Mast yard',(-24,-2,14),(-24,2,14),.07,grey)
radar=part('radar',(-24,0,16.7))
box('Radar bar',(0,0,0),(.3,3.2,.5),darkgrey,.01,parent=radar)
box('Radar mesh',(.12,0,.1),(.08,2.8,.35),white,.004,parent=radar)
funnel=box('Funnel',(-26.5,-3.5,11.6),(2.4,2.4,2.8),grey,.05);funnel.rotation_euler=(0,.1,0)
box('Funnel cap',(-26.7,-3.5,13.1),(2.7,2.7,.4),darkgrey,.02)
for side in [-1,1]:
    sphere('Lifeboat',(-23,side*6.9,8.4),(2.2,.8,.5),white)
    rod('Davit',(-24.6,side*6.4,7.6),(-24.6,side*7.1,9.4),.05,grey)
    rod('Davit',(-21.4,side*6.4,7.6),(-21.4,side*7.1,9.4),.05,grey)
rod('Flag pole',(-28.3,0,3.5),(-28.3,0,8.0),.05,darkgrey)
ensign=part('ensign',(-28.3,0,7.3))
box('Ensign',(.8,0,0),(1.6,.03,1.0),flagred,.004,parent=ensign)
text('Name','DDS MULE',(-17,6.75,2.2),1.0,white,(math.pi/2,0,math.pi))
text('Name','DDS MULE',(-10,-6.75,2.2),1.0,white,(math.pi/2,0,0))

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Transport').replace('DOGDASH_BUGGY','DOGDASH_TRANSPORT').replace("'trail-buggy.glb'","'transport.glb'").replace("'trail-buggy.blend'","'transport.blend'").replace("'buggy-model.js'","'transport-model.js'").replace("'buggy-preview.png'","'transport-preview.png'").replace("'buggy-rear.png'","'transport-rear.png'").replace("'models'/'buggy'","'models'/'transport'")
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=24').replace('resolution_x=1400','resolution_x=1000').replace('resolution_y=1050','resolution_y=750')
tail=tail.replace("(6,-7,4.4),(0,0,1.05),6.6","(70,-70,50),(0,0,3),72").replace("(-5,6,4.6),(-.2,0,1),6.3","(-60,60,50),(-4,0,4),66")
tail=tail.replace("(3,-4,7),900,5","(30,-40,70),120000,50").replace("(1,5,4),700,4","(10,50,40),90000,40").replace("(-4,-1,5),1100,3","(-40,-10,50),140000,30")
exec(compile(tail,str(SOURCE),'exec'))

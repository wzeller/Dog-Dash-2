"""Build the DogDash battleship DDS Pebble in Blender and export its moving parts.

An 80 m haze-grey battleship: a lofted hull with a red waterline, a two-level
superstructure with a glazed bridge and bridge wings, a lattice mast with a
spinning radar, a raked funnel, lifeboats on davits, anchors, railings and
three twin-gun turrets (A and B forward, X aft) that traverse and elevate as
their own parts. Dimensions match the game's deck platforms: deck at z 3.4,
bridge floor at z 9.6, stairs on the starboard (−Y) side. Uses the buggy's
mesh helpers and export pipeline. +X forward, +Y left, +Z up; metres.
"""
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'battleship'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Battleship')
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = 'The DDS Pebble: eighty metres of haze grey, three twin turrets, and a bridge with a view.'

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

grey = material('Haze grey', (.42,.47,.5), .55, .3)
deckgrey = material('Deck grey', (.26,.29,.31), .85, .05)
darkgrey = material('Gun black', (.09,.1,.11), .5, .4)
hullred = material('Waterline red', (.5,.1,.08), .6, .1)
glass = material('Bridge glass', (.25,.5,.65), .08, .2)
white = material('Signal white', (.9,.92,.9), .4, .05)
flagred = material('Ensign red', (.7,.06,.06), .5, .05)
wood = material('Teak', (.42,.27,.14), .5, .05)

def ring(w, zt=3.2, depth=3.4):
    """Hull cross-section: flat deck, vertical sides, rounded bilge, keel."""
    return [(w,zt),(w,.6),(w*.96,-1.2),(w*.8,-2.4),(w*.45,depth*-.9),(0,-depth),(-w*.45,depth*-.9),(-w*.8,-2.4),(-w*.96,-1.2),(-w,.6),(-w,zt),(0,zt+.15)]

loft('Hull',[(-40.5,ring(.4,3.0,1.2)),(-38,ring(5.5,3.1,2.4)),(-30,ring(7.6)),(-14,ring(8)),(14,ring(8)),(30,ring(7.2)),(40,ring(4.6,3.3,2.8)),(45.5,ring(1.6,3.5,2.2)),(47.2,ring(.3,3.6,1.5))],grey,.02)
loft('Waterline',[(-39.5,ring(5.0,-.6,1.5)),(-30,ring(7.75,-.6,1.9)),(-14,ring(8.15,-.6,2.0)),(14,ring(8.15,-.6,2.0)),(30,ring(7.35,-.6,1.9)),(40,ring(4.75,-.6,1.6)),(45,ring(1.5,-.6,1.2))],hullred,.01)
plate('Main deck',[(-40,-5.4),(-38,-7.5),(-14,-8),(14,-8),(30,-7.2),(40,-4.6),(46.5,-.6),(46.5,.6),(40,4.6),(30,7.2),(14,8),(-14,8),(-38,7.5),(-40,5.4)],.2,deckgrey,bevel=.01,z0=3.3)
# Railings: posts every 3 m and two rails, with a gap on the starboard side at the gangway (x 19..25).
def rail_run(pts, z=3.4, gap=None):
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]
        if gap and a[0]>=gap[0] and b[0]<=gap[1]:continue
        rod('Rail',(a[0],a[1],z+1.05),(b[0],b[1],z+1.05),.035,darkgrey,vertices=6)
        rod('Rail',(a[0],a[1],z+.55),(b[0],b[1],z+.55),.03,darkgrey,vertices=6)
    for x,y in pts:
        if gap and gap[0]<x<gap[1]:continue
        rod('Rail post',(x,y,z),(x,y,z+1.1),.04,darkgrey,vertices=6)
rail_run([(-38,7.3),(-30,7.6),(-20,7.8),(-10,7.8),(0,7.8),(10,7.8),(14,7.8),(22,7.6),(30,7.0),(36,5.6),(40,4.4),(44,2.2),(46,.6)])
rail_run([(-38,-7.3),(-30,-7.6),(-20,-7.8),(-10,-7.8),(0,-7.8),(10,-7.8),(14,-7.8),(19,-7.75),(25,-7.5),(30,-7.0),(36,-5.6),(40,-4.4),(44,-2.2),(46,-.6)],gap=(19,25))
rail_run([(-38,-7.3),(-38,-5.4),(-40,-5.4),(-40,5.4),(-38,5.4),(-38,7.3)])
# Superstructure: main block, bridge deck with glazing and wings, stair on the starboard side.
box('Superstructure',(2,0,6.4),(22,10,6),grey,.05)
box('Deckhouse',(-14,0,5.2),(8,8,3.6),grey,.05)
box('Bridge floor',(8,0,9.45),(12.4,10.4,.3),deckgrey,.02)
box('Bridge back wall',(2.2,0,10.9),(.4,10,2.6),grey,.02)
box('Bridge port wall',(8,5,10.9),(12,.4,2.6),grey,.02)
box('Bridge starboard wall',(6,-5,10.9),(8,.4,2.6),grey,.02)
box('Bridge sill',(13.9,0,10.25),(.4,10,1.3),grey,.02)
box('Bridge glazing',(13.95,0,11.5),(.1,9.4,1.4),glass,.004)
for y in [-3.9,-2.3,-.8,.8,2.3,3.9]:
    box('Window mullion',(13.95,y,11.5),(.14,.1,1.4),grey,.004)
box('Bridge roof',(8,0,12.35),(12.6,10.6,.3),grey,.02)
box('Bridge door frame',(11.85,-5,12),(3.7,.4,.3),grey,.01)
for side in [-1,1]:
    box('Bridge wing',(12,side*6.6,9.5),(4,3.2,.25),deckgrey,.01)
    rail_run([(10,side*8.1),(14,side*8.1)],z=9.6)
    rod('Wing post',(10,side*8.1,8.2),(10,side*8.1,9.5),.08,grey)
    rod('Wing post',(14,side*8.1,8.2),(14,side*8.1,9.5),.08,grey)
box('Side deck',(8,-6.2,9.45),(12,2.4,.3),deckgrey,.01)
stair=box('Bridge stair',(-5,-6.2,6.4),(9,2.4,.2),deckgrey,.01);stair.rotation_euler=(0,-math.atan2(6.2,9),0)
for k in range(10):
    box('Stair tread',(-9.2+k*.9,-6.2,3.6+k*.62),(.9,2.3,.08),wood,.004)
rod('Stair rail',(-9.5,-7.4,4.5),(-.5,-7.4,10.7),.04,darkgrey,vertices=6)
rod('Stair rail',(-9.5,-5.0,4.5),(-.5,-5.0,10.7),.04,darkgrey,vertices=6)
# Mast, yards, radar (its own part so it spins) and the funnel.
rod('Mast',(-2,0,12.5),(-2,0,21),.25,grey)
rod('Mast yard',(-2,-3,17),(-2,3,17),.08,grey)
rod('Mast yard',(-2,-2,19),(-2,2,19),.07,grey)
box('Crow nest',(-2,0,18.6),(1.6,1.6,.8),grey,.02)
radar=part('radar',(-2,0,21.3))
box('Radar bar',(0,0,0),(.3,3.8,.6),darkgrey,.01,parent=radar)
box('Radar mesh',(.12,0,.1),(.08,3.4,.4),white,.004,parent=radar)
funnel=box('Funnel',(-9,0,11.5),(3.2,4.4,6.4),grey,.05);funnel.rotation_euler=(0,.12,0)
box('Funnel cap',(-9.4,0,14.9),(3.6,4.8,.5),darkgrey,.02)
rod('Funnel pipe',(-9.4,0,14.9),(-9.4,0,15.3),1.3,darkgrey,vertices=16)
# Lifeboats on davits, the ensign, anchors and a bell.
for i in range(2):
    for side in [-1,1]:
        y=side*6.9;x=-26+i*8
        sphere('Lifeboat',(x,y,5.0),(2.6,.9,.6),white)
        box('Lifeboat gunwale',(x,y,5.4),(5,1.7,.2),grey,.01)
        rod('Davit',(x-1.8,y*.85,3.4),(x-1.8,y,6.2),.06,grey)
        rod('Davit',(x+1.8,y*.85,3.4),(x+1.8,y,6.2),.06,grey)
rod('Flag pole',(-39,0,3.4),(-39,0,8.4),.05,darkgrey)
ensign=part('ensign',(-39,0,7.6))
box('Ensign',(.9,0,0),(1.8,.03,1.1),flagred,.004,parent=ensign)
box('Ensign bone',(.9,0,0),(.9,.04,.25),white,.004,parent=ensign)
for side in [-1,1]:
    box('Anchor shank',(43.5,side*3.0,2.2),(.3,.3,1.8),darkgrey,.01)
    box('Anchor flukes',(43.5,side*3.0,1.3),(1.4,.3,.4),darkgrey,.01)
    sphere('Hawse',(44.6,side*3.3,2.6),(.3,.3,.3),darkgrey)
rod('Bell bracket',(1.5,-5.1,9.9),(1.5,-5.6,9.9),.05,darkgrey)
sphere('Ship bell',(1.5,-5.6,9.6),(.22,.22,.28),material('Brass bell',(.8,.6,.2),.3,.8))
# Bridge fittings: helm console, wheel, chart table and the captain's chair.
box('Helm console',(10,0,10.1),(1.2,.6,1.0),darkgrey,.02)
torus('Helm wheel',(10,0,10.9),.5,.06,wood,rotation=(0,math.pi/2,0))
box('Chart table',(5,3,10.1),(2,1.2,.9),wood,.02)
box('Chart',(5,3,10.58),(1.6,.9,.04),white,.004)
box('Captain chair',(6.5,-2.5,10.2),(.7,.7,.5),darkgrey,.02)
box('Chair back',(6.15,-2.5,10.75),(.1,.7,.7),darkgrey,.02)
# Turrets A, B (forward) and X (aft): each traverses as a part; its guns elevate as a child part.
for name,x in [('a',26),('b',16),('x',-24)]:
    rod('Barbette',(x,0,3.4),(x,0,5),3.4,grey,vertices=24)
    t=part('turret_'+name,(x,0,5))
    box('Turret',(-.4,0,1.1),(4.6,5.4,2.2),grey,.08,parent=t)
    face=box('Turret face',(2.4,0,1),(2.2,5.2,2.3),grey,.08,parent=t);face.rotation_euler=(0,-.35,0)
    box('Turret top',(0,0,2.25),(5,5,.3),deckgrey,.02,parent=t)
    box('Rangefinder',(-1.5,0,2.5),(.4,4,.5),darkgrey,.01,parent=t)
    box('Turret hatch',(-1.2,1.4,2.45),(.8,.8,.12),darkgrey,.01,parent=t)
    g=part('guns_'+name,(2.2,0,1.2),parent=t)
    for side in [-1,1]:
        rod('Gun barrel',(0,side*1.1,0),(8,side*1.1,0),.25,darkgrey,parent=g,vertices=14)
        rod('Barrel collar',(1.2,side*1.1,0),(2.0,side*1.1,0),.34,darkgrey,parent=g,vertices=14)
        rod('Muzzle',(7.6,side*1.1,0),(8.1,side*1.1,0),.3,grey,parent=g,vertices=14)
    g.rotation_euler=(0,-.12,0)
text('Hull number','DDS PEBBLE',(28,-8.05,2.2),.7,white,(math.pi/2,0,0))
text('Hull number','DDS PEBBLE',(28,8.05,2.2),.7,white,(math.pi/2,0,math.pi))
text('Pennant number','71',(-20,-8.05,2.0),1.1,white,(math.pi/2,0,0))
text('Pennant number','71',(-20,8.05,2.0),1.1,white,(math.pi/2,0,math.pi))

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Battleship').replace('DOGDASH_BUGGY','DOGDASH_BATTLESHIP').replace("'trail-buggy.glb'","'battleship.glb'").replace("'trail-buggy.blend'","'battleship.blend'").replace('buggy','battleship')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('resolution_x=1400','resolution_x=1400').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace("area('Large warm softbox',(3,-4,7),900,5","area('Large warm softbox',(40,-60,90),600000,60").replace("area('Cool fill',(1,5,4),700,4","area('Cool fill',(10,70,50),400000,50").replace("area('Canopy rim',(-4,-1,5),1100,3","area('Canopy rim',(-60,-10,60),500000,40")
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(70,-90,40),(0,0,4),90')
tail=tail.replace('(-5,6,4.6),(-.2,0,1),6.3','(-80,70,36),(-2,0,5),90')
exec(compile(tail,str(SOURCE),'exec'))

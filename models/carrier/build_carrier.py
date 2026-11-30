"""Build one of the three aircraft carriers in Blender and export its moving parts.

Run with MODEL=carrier1 | carrier2 | carrier3 (names and hull numbers differ). A
120 m haze-grey carrier modelled as realistically as the pipeline allows: a
lofted hull with a bulbous bow and flared sides, an angled flight deck with
sponsons and two deck-edge elevators, catapult tracks and jet-blast deflectors,
arrestor wires, foul lines, landing stripes and a centreline, a starboard
island with bridge levels, windows, a lattice mast, rotating radars (parts
radar_a, radar_b), a funnel and antenna whips, CIWS mounts on the corner
sponsons, liferaft canisters and safety nets along the deck edge, hangar
openings, anchors and hull numbers. Flight deck top at z 11.5 (the game's deck
platform); island on the starboard (−Y) side. +X forward, +Y left, +Z up.
"""
import os, math
from pathlib import Path
MODEL = os.environ.get('MODEL', 'carrier1')
NAMES = {'carrier1': ('DDS PEBBLE BAY', '76'), 'carrier2': ('DDS BRAMBLE', '77'), 'carrier3': ('DDS VERDANT', '78')}
NAME, NUMBER = NAMES[MODEL]
SOURCE = Path(__file__).resolve().parents[1] / 'buggy' / 'build_buggy.py'
shared = SOURCE.read_text()
helpers = shared.split('# Low central tub;')[0]
helpers = helpers.replace("OUT = ROOT / 'assets' / 'buggy'", "OUT = ROOT / 'assets' / 'carrier'")
helpers = helpers.replace('DogDash_Trail_Buggy', 'DogDash_Carrier_' + MODEL)
exec(compile(helpers, str(SOURCE), 'exec'))
vehicle['description'] = NAME + ' (' + NUMBER + '): a 120 m aircraft carrier with an angled flight deck, island, catapults and arrestor wires.'

def part(name, loc=(0,0,0), parent=body):
    obj=empty(name,loc,parent);obj['web_part']=name;return obj

def loft(name, sections, mat, bevel=.0, parent=body, smooth=True):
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

grey = material('Haze grey', (.40,.45,.49), .55, .3)
deck = material('Flight deck', (.14,.15,.16), .9, .05)
dark = material('Dark steel', (.08,.09,.1), .5, .4)
hullred = material('Antifouling red', (.45,.09,.07), .65, .1)
white = material('Marking white', (.92,.92,.9), .5, .02)
yellow = material('Marking yellow', (.95,.78,.15), .5, .02)
glass = material('Bridge glass', (.2,.4,.55), .08, .2)
black = material('Radar black', (.05,.05,.06), .5, .3)
navred = material('Nav red', (1,.1,.08), .3, .1, 3)
navgreen = material('Nav green', (.1,1,.2), .3, .1, 3)
orange = material('Liferaft orange', (.9,.45,.1), .5, .05)

def ring(w, zt=11.0, depth=5.0, flare=1.0):
    """Hull cross-section: flared topsides, vertical mid, rounded bilge, flat keel."""
    return [(w*flare,zt),(w,zt-3),(w,1.0),(w*.98,-1.0),(w*.85,-3.0),(w*.5,-depth*.92),(0,-depth),(-w*.5,-depth*.92),(-w*.85,-3.0),(-w*.98,-1.0),(-w,1.0),(-w,zt-3),(-w*flare,zt),(0,zt+.05)]

# ── Hull with bulbous bow, antifouling band, hangar openings and anchors ──
loft('Hull',[(-60.5,ring(3.5,10.6,2.6,1.1)),(-57,ring(9.5,10.8,4,1.08)),(-45,ring(13.2,11,5,1.06)),(-20,ring(14,11,5.2,1.04)),(15,ring(14,11,5.2,1.04)),(36,ring(12.8,11,5,1.06)),(48,ring(9.5,11.2,4.4,1.1)),(56,ring(4.5,11.4,3,1.2)),(60,ring(.6,11.6,1.6,1.3))],grey,.0)
loft('Antifouling',[(-58,ring(9.0,-.4,2.4)),(-45,ring(13.3,-.4,2.6)),(-20,ring(14.1,-.4,2.6)),(15,ring(14.1,-.4,2.6)),(36,ring(12.9,-.4,2.5)),(48,ring(9.6,-.4,2.2)),(55,ring(4.6,-.4,1.6))],hullred,.0)
sphere('Bulbous bow',(61.5,0,-3.4),(4.2,1.8,1.8),hullred)
for x in [-30,0,30]:
    box('Hangar opening',(x,-14.1,6.5),(12,.3,5),dark,.02)
    box('Hangar door track',(x,-14.3,9.2),(12.4,.2,.3),grey,.01)
for side in [-1,1]:
    box('Anchor shank',(54,side*4.4,4.4),(.35,.35,2.2),dark,.01);box('Anchor flukes',(54,side*4.4,3.2),(1.6,.35,.5),dark,.01);sphere('Hawse pipe',(55.2,side*4.8,5.4),(.4,.4,.4),dark)

# ── Flight deck: angled landing area to port, bow, sponsons; elevators on the starboard edge ──
DECK=11.5
plate('Flight deck',[(-58,-14.5),(-58,21.5),(-30,21.5),(10,18.2),(30,18),(50,16),(58,8),(60.5,0),(58,-8),(50,-15),(30,-18),(-5,-18),(-30,-15.5)],.6,deck,bevel=.03,z0=DECK-.3)
for x,y,w,d in [(20,-19.5,16,4),(-30,-17.5,14,4)]:
    plate('Elevator',[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)],.5,deck,bevel=.02,z0=DECK-.25)
    box('Elevator rail',(x,y-d/2+.1,DECK+.3),(w,.1,.6),dark,.004)
    box('Elevator mark',(x,y,DECK+.01),(w-.6,.2,.02),yellow,.002);box('Elevator mark',(x,y,DECK+.01),(.2,d-.6,.02),yellow,.002)
# markings: centreline of the angled deck (9°), foul lines, landing area stripes, bow centreline, spots
ang=math.radians(9)
for k in range(0,23):
    x=-55+k*4.5;y=(x+30)*math.tan(ang)+4
    if y>19 or x>46:continue
    m=box('Angled centreline',(x,y,DECK+.01),(2.4,.3,.02),white,.002);m.rotation_euler=(0,0,ang)
for k in range(14):
    x=-54+k*4
    for off in [-10.5,10.5]:
        m=box('Foul line',(x,(x+30)*math.tan(ang)+4+off,DECK+.01),(3.2,.22,.02),yellow,.002);m.rotation_euler=(0,0,ang)
for k in range(6):
    m=box('Landing stripe',(-52+k*1.6,(-52+k*1.6+30)*math.tan(ang)+4,DECK+.012),(.8,9,.02),white,.002);m.rotation_euler=(0,0,ang)
for k in range(12):
    box('Bow centreline',(8+k*4,0,DECK+.01),(2.4,.3,.02),white,.002)
torus('Helo spot',(40,-8,DECK+.01),3.2,.14,white,rotation=(0,0,0))
box('Deck number',(44,6,DECK+.01),(6,4,.02),white,.002)  # painted number panel
text('Deck number',NUMBER,(41.5,3.4,DECK+.03),4.4,black,(0,0,0))
# catapults, jet-blast deflectors, arrestor wires
for y in [3.5,-6]:
    box('Catapult track',(32,y,DECK+.012),(44,.5,.02),dark,.002);box('Catapult shuttle',(50,y,DECK+.1),(1.2,.9,.15),dark,.01)
    jbd=box('Jet blast deflector',(10,y,DECK+.8),(.5,8,1.7),grey,.02);jbd.rotation_euler=(0,-.5,0)
for k in range(4):
    rod('Arrestor wire',(-34+k*6,(-34+k*6+30)*math.tan(ang)-7,DECK+.03),(-34+k*6,(-34+k*6+30)*math.tan(ang)+15,DECK+.03),.06,dark,vertices=6)
# safety nets and liferafts along the edges, CIWS sponsons on the corners
for x in range(-56,58,6):
    for yy,s in [(21.9,1),(-18.4,-1)]:
        if abs(yy)>19 and x>-30 and s>0:continue
        net=box('Safety net',(x,yy+s*1.0,DECK-.4),(5.4,2.0,.08),dark,.004);net.rotation_euler=(s*.35,0,0)
for x in range(-50,50,10):
    rod('Liferaft canister',(x,-17.6,DECK-1.2),(x+1.4,-17.6,DECK-1.2),.35,orange,vertices=10)
for x,y in [(50,-13),(50,13),(-54,-12),(-54,18)]:
    box('Sponson',(x,y,DECK-2.6),(5,4,2.2),grey,.03);sphere('CIWS dome',(x,y,DECK-.6),(.9,.9,1.1),white);rod('CIWS barrel',(x,y,DECK-.6),(x+2.2,y,DECK-.3),.14,dark)
sphere('Nav light port',(20,21.4,DECK+.3),(.12,.12,.12),navred);sphere('Nav light starboard',(20,-18,DECK+.3),(.12,.12,.12),navgreen)

# ── The island: stacked levels, bridge glazing, walkways, mast with radars (parts), funnel, whips ──
IX,IY=6,-13.2
box('Island base',(IX,IY,DECK+3.2),(16,6.4,6.4),grey,.06)
box('Island level 2',(IX+1,IY,DECK+8.6),(13,6.0,4.4),grey,.06)
box('Flag bridge',(IX+2,IY-.2,DECK+12.2),(10,5.6,2.8),grey,.05)
box('Navigation bridge',(IX+3,IY+.3,DECK+15.0),(8,5.2,2.6),grey,.05)
box('Bridge roof',(IX+3,IY+.3,DECK+16.5),(8.6,5.8,.4),dark,.02)
for lvl,z,w in [(0,DECK+13.2,10),(1,DECK+16.0,8)]:
    for side in [-1,1]:
        box('Bridge glazing',(IX+2+lvl,IY+side*(2.9-lvl*.1),z),(w-.8,.1,1.0),glass,.004)
    box('Bridge glazing front',(IX+2+lvl+w/2,IY,z),(.1,5,1.0),glass,.004)
for lvl,z in [(0,DECK+5.2),(1,DECK+9.4)]:
    for k in range(5):
        box('Island window',(IX-5+k*3,IY-3.25,z),(1.2,.1,.8),dark,.004)
for z in [DECK+6.5,DECK+10.9]:
    box('Walkway',(IX,IY,z),(17,7.6,.2),dark,.01)
    for x in range(-8,9,2):
        rod('Walkway rail',(IX+x,IY-3.8,z),(IX+x,IY-3.8,z+1),.03,dark,vertices=6);rod('Walkway rail',(IX+x,IY+3.8,z),(IX+x,IY+3.8,z+1),.03,dark,vertices=6)
    rod('Walkway rail top',(IX-8.5,IY-3.8,z+1),(IX+8.5,IY-3.8,z+1),.03,dark,vertices=6);rod('Walkway rail top',(IX-8.5,IY+3.8,z+1),(IX+8.5,IY+3.8,z+1),.03,dark,vertices=6)
funnel=box('Funnel',(IX-6,IY,DECK+13.8),(3.4,4,5),grey,.06)
box('Funnel cap',(IX-6,IY,DECK+16.4),(3.8,4.4,.4),dark,.02)
for k in range(3):
    rod('Funnel pipe',(IX-6.8+k*.8,IY,DECK+16.5),(IX-6.8+k*.8,IY,DECK+17.4),.3,dark,vertices=12)
# lattice mast
for dx,dy in [(-.8,-.8),(.8,-.8),(-.8,.8),(.8,.8)]:
    rod('Mast leg',(IX+dx,IY+dy,DECK+16.6),(IX+dx*.4,IY+dy*.4,DECK+27),.1,grey,vertices=6)
for z in [DECK+19,DECK+22,DECK+25]:
    box('Mast platform',(IX,IY,z),(2.2,2.2,.15),dark,.01)
rod('Mast yard',(IX,IY-3,DECK+24),(IX,IY+3,DECK+24),.07,grey);rod('Mast yard',(IX,IY-2,DECK+26),(IX,IY+2,DECK+26),.06,grey)
radar_a=part('radar_a',(IX,IY,DECK+27.4))
box('Air search radar',(0,0,.6),(.4,6.5,1.4),black,.01,parent=radar_a);box('Radar feed',(.9,0,.6),(1.4,.2,.2),dark,.004,parent=radar_a)
radar_b=part('radar_b',(IX-6,IY,DECK+17.8))
box('Surface radar',(0,0,.3),(.3,3.2,.6),black,.01,parent=radar_b)
sphere('Satcom dome',(IX+4,IY-2.6,DECK+17.3),(.9,.9,.9),white);sphere('Satcom dome',(IX+4,IY+2.6,DECK+17.3),(.7,.7,.7),white)
for k in range(5):
    rod('Antenna whip',(IX-7+k*3.5,IY+3.3,DECK+6.6),(IX-7+k*3.5,IY+3.3,DECK+12.6),.03,dark,vertices=6)
box('Island door',(IX-7.9,IY,DECK+1.3),(.1,1.2,2.2),dark,.004)
text('Island number',NUMBER,(IX+7.3,IY-3.3,DECK+1.8),3.0,white,(math.pi/2,0,0))
text('Island number',NUMBER,(IX-7.3,IY+3.3,DECK+1.8),3.0,white,(math.pi/2,0,math.pi))
text('Name',NAME,(-56,-13.6,8.6),1.3,white,(math.pi/2,0,0))
text('Name',NAME,(-44,13.6,8.6),1.3,white,(math.pi/2,0,math.pi))
# helm on the navigation bridge for the game's first-person view
box('Helm console',(IX+6,IY,DECK+14.0),(.8,2.2,.9),dark,.02)
torus('Helm wheel',(IX+6.2,IY,DECK+14.8),.4,.05,dark,rotation=(0,math.pi/2,0))

tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Carrier '+MODEL).replace('DOGDASH_BUGGY','DOGDASH_'+MODEL.upper()).replace("'trail-buggy.glb'","'"+MODEL+".glb'").replace("'trail-buggy.blend'","'"+MODEL+".blend'").replace("'buggy-model.js'","'"+MODEL+"-model.js'").replace("'buggy-preview.png'","'"+MODEL+"-preview.png'").replace("'buggy-rear.png'","'"+MODEL+"-rear.png'").replace("'models'/'buggy'","'models'/'carrier'")
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=40').replace('resolution_x=1400','resolution_x=1400').replace('resolution_y=1050','resolution_y=900')
tail=tail.replace("area('Large warm softbox',(3,-4,7),900,5","area('Large warm softbox',(60,-90,120),1400000,80").replace("area('Cool fill',(1,5,4),700,4","area('Cool fill',(15,100,70),900000,70").replace("area('Canopy rim',(-4,-1,5),1100,3","area('Canopy rim',(-90,-15,90),1100000,60")
tail=tail.replace('(6,-7,4.4),(0,0,1.05),6.6','(100,-120,70),(0,0,10),140').replace('(-5,6,4.6),(-.2,0,1),6.3','(-110,100,60),(-4,0,10),140')
exec(compile(tail,str(SOURCE),'exec'))

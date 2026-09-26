"""Cove rescue helicopter: editable Blender model, web meshes, GLB, Cycles renders."""
from pathlib import Path
SOURCE=Path(__file__).resolve().parents[1]/'buggy'/'build_buggy.py'
shared=SOURCE.read_text()
exec(compile(shared.split('# Low central tub;')[0].replace("OUT = ROOT / 'assets' / 'buggy'","OUT = ROOT / 'assets' / 'helicopter'").replace('DogDash_Trail_Buggy','DogDash_Sky_Scout'),str(SOURCE),'exec'))
glass=material('Cockpit glass',(.08,.25,.3),.12,.35)
glass.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.5
sphere('Ivory cabin',(-.3,0,1.24),(2.05,1.03,.52),cream)
sphere('Rear cabin',(-1.25,0,1.8),(.8,1,.85),cream)
sphere('Panoramic blue windscreen',(1.03,0,1.95),(1.15,1.045,.83),glass)
box('Orange cabin belly',(-.15,0,.97),(2.9,1.7,.3),orange,.14)
for s in [-1,1]:
    sphere('Side window',(-.65,s*.97,1.96),(.72,.075,.64),glass)
    tube('Door seam',[(-1.45,s*.95,1.1),(-1.45,s*1.035,2.2),(-.02,s*1.035,2.3),(.08,s*.95,1.1)],.02,silver)
    box('Door handle',(-.9,s*1.07,1.45),(.3,.05,.055),silver,.02)
    tube('Landing skid',[(-2.1,s*1.3,.25),(1.8,s*1.3,.25),(2.1,s*1.3,.5)],.095,metal)
    for x in [-1.05,.9]:tube('Skid strut',[(x,s*.6,.95),(x,s*1.3,.3)],.085,silver)
    box('Entry step',(.05,s*1.2,.65),(.8,.35,.07),metal,.035)
    sphere('Navigation lamp',(-.5,s*1.08,1.55),(.11,.06,.07),red if s<0 else lamp)
    for x in [-1.3,-1.1,-.9,-.7]:box('Engine cooling slots',(x,s*.54,2.68),(.09,.07,.25),dark,.02)
    for x in [-1.6,-1.3,-1,-.7,-.4,-.1,.2,.5]:sphere('Belt rivet',(x,s*1.005,1.22),(.022,.017,.022),silver)
sphere('Engine nacelle',(-.65,0,2.7),(1.1,.65,.45),orange)
rod('Exhaust',(-1.35,0,2.7),(-1.95,0,2.75),.21,metal)
rod('Rotor mast',(-.2,0,2.75),(-.2,0,3.65),.11,silver)
rotor=empty('Main rotor',(-.2,0,3.65),body);rotor['web_part']='rotor'
sphere('Rotor hub',(0,0,0),(.33,.33,.14),metal,rotor)
for i in range(4):
    a=i*math.pi/2
    blade=box('Composite rotor blade',(2.5*math.cos(a),2.5*math.sin(a),0),(4.7,.26,.055),dark,.025,rotor);blade.rotation_euler.z=a
    tip=box('Rotor safety tip',(4.65*math.cos(a),4.65*math.sin(a),.002),(.35,.27,.058),orange,.02,rotor);tip.rotation_euler.z=a
rod('Tapered tail boom',(-1.5,0,1.65),(-6.1,0,2.4),.23,cream)
box('Tail stabilizer',(-5.3,0,2.36),(.65,2.4,.1),orange,.05)
fin=box('Vertical tail fin',(-5.9,0,2.8),(.8,.12,1.8),teal,.08);fin.rotation_euler.y=-.24
tr=empty('Tail rotor',(-6,-.3,2.8),body);tr['web_part']='tail_rotor'
for a in [0,math.pi/2]:
    b=box('Tail rotor blade',(0,0,0),(1.8,.07,.14),dark,.03,tr);b.rotation_euler.y=a
sphere('Nose searchlight',(1.85,0,1.23),(.15,.22,.18),lamp)
rod('Roof antenna',(-1.5,0,2.75),(-1.75,0,3.35),.018,metal)
for y in [-.43,.43]:
    box('Seat cushion',(.25,y,1.3),(.6,.55,.15),teal,.07)
    box('Seat back',(-.05,y,1.65),(.15,.57,.65),teal,.08)
box('Instrument console',(1.15,0,1.65),(.2,1.3,.35),dark,.06)
for y in [-.4,0,.4]:rod('Instrument bezel',(1.035,y,1.73),(1.02,y,1.73),.1,silver)
tail='# Web export'+shared.split('# Web export',1)[1]
tail=tail.replace('DogDash Trail Buggy','DogDash Sky Scout').replace('DOGDASH_BUGGY','DOGDASH_HELICOPTER').replace('buggy','helicopter').replace('trail-helicopter','sky-scout')
tail=tail.replace('scene.cycles.samples=48','scene.cycles.samples=32').replace('(6,-7,4.4),(0,0,1.05),6.6','(11,-15,9),(-1,0,1.6),13.5').replace('(-5,6,4.6),(-.2,0,1),6.3','(-12,12,7),(-1,0,1.5),13.5')
exec(compile(tail,str(SOURCE),'exec'))

"""blender -b -P halls.py [-- preview]"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rooms import *
from mathutils import Euler
leaf='568338';sky='70eeff'
def wheel(x,y,z,r):
 arch('b56938',x,y,z,r*.84,.26,r*.16,24,2*pi)
 for i in range(8):
  a=i*pi/4
  p=V((x,y,z));q=p+V((sin(a),0,cos(a)))*r*.92
  beam('c48145',p,q,.13*r,.23)
  tube(gold,q+Y*.13,q+Y*.19,.052,n=6)
 for j,c in enumerate([dark,oak,gold]):tube(c,(x,y,z),(x,y+.2+j*.065,z),r*(.25-.06*j),n=8)
def lamp(x,y,z):
 for h,r,c in [(-.37,.08,gold),(-.29,.24,wood),(-.23,.21,'ffed93'),(.22,.24,wood),(.29,.12,gold)]:
  drum(c,z+h,.45 if h==-.23 else .08,r,n=6,x=x,y=y)
 for i in range(6):drum(wood,z-.24,.49,.022,n=5,x=x+.21*sin(i*pi/3+pi/6),y=y+.21*cos(i*pi/3+pi/6))
def flag(x,y,z,c):
 box(gold,x,y,z,.82,.052,1.84);box(c,x,y+.03,z,.75,.053,1.77)
 for i in [-1,0,1]:
  for s in [-1,1]:
   for t in [-1,1]:beam(gold,(x+s*.18,y+.07,z+i*.49),(x,y+.07,z+i*.49+t*.21),.041)
 beam(oak,(x-.54,y,z+.97),(x+.54,y,z+.97),.09)
def tray(x,y,z,r):
 for h,c,w in [(0,oak,1),(.06,pale,1.02),(.11,leaf,.92)]:drum(c,z+h,.07,r*w,n=16,x=x,y=y)
 for i in range(24):
  a=i*2.4;u=r*R.uniform(.1,.83)
  tube(alt(sage),(x+u*sin(a),y+u*cos(a),z+.17),(x+u*sin(a)+.055,y+u*cos(a),z+R.uniform(.19,.31)),.065,.01,4)
def crop(x,y,z,k,h):
 for j in range(7):
  a=j*2.4;v=V((sin(a),cos(a),0));p=V((x,y,z))+v*.13
  q=p+h*(Z*R.uniform(.68,1.12)+v*.17)
  if k==0:
   tube(alt(leaf),p,q,.074,n=7)
   for f in [.25,.5,.75]:
    b=p.lerp(q,f);tube(sage,b,b+Z*.065,.084,n=6)
    tube(leaf,b,b+v*.44+Z*.21,.1,.006,4)
  elif k==1:
   tube(amber,p,q,.028,n=5)
   for f in [-1,1]:tube(alt(gold),q-Z*.21,q+Z*.19+f*X*.095,.084,.012,5)
  else:
   tube(alt('477bfd'),p,q,.145,.105,5);tube(sky,q,q+Z*.24,.105,.001,5)
def scope(x,y,z):
 p=V((x,y,z+1.35));v=V((1,0,.45))
 for a in [0,2.094,4.189]:tube(wood,p,(x+.65*sin(a),y+.65*cos(a),z),.085,.046,7)
 for f,l,r,c in [(-.9,1.7,.088,gold),(-.53,1.24,.16,navy),(-.55,.11,.18,gold),(.52,.23,.2,gold),(.75,.02,.163,glass)]:
  tube(c,p+v*f,p+v*(f+l),r,n=12)
def desk(k,s,x,y):
 table(x,y,1.48,1,.83)
 box([wine,navy,jade,leaf,wine,navy][k],x,y,.85,.7,1.03,.024)
 if s<0:
  if k==0:
   drum(dark,.87,.37,.29,.4,12,x,y);drum(clay,1.24,.016,.36,n=16,x=x,y=y)
   for i in range(9):box(sage,x+.23*sin(i*5),y+.19*cos(i),1.16,.08,.05,.03)
  elif k in (1,5):
   drum(gold,.86,.23,.25,.07,10,x,y);orb(blue,V((x,y,1.43)),.37,n=16)
   arch(gold,x,y,1.43,.412,.052,.04,24,2*pi)
  elif k==3:tray(x,y,.87,.46)
  elif k==4:crop(x,y,.87,1,.77)
  else:
   for i in range(3):vase(x+.45*(i-1),y,.87,.78+.23*i,jade)
 else:
  for j in range(2):
   u=x+.36*(j-.5)
   box(wood,u,y,.9,.36,.64,.07);box(plaster,u,y,.95,.34,.61,.052)
   for l in range(6):box(dark,u,y+.069*l-.18,.979,.24,.009,.005)
  for i,c in enumerate([jade,clay,wine,gold,blue]):box(c,x+.19*(i-2),y+.39,.9,.15,.12,.065)
  vase(x+.53,y-.23,.86,.7,blue)
for k in range(3):
 for s in [-1,1]:desk(k,s,2.44*s,1.1)
 done('Desk'+str(k))
for k,name in enumerate(['Tea','Mill','Stars']):
 c=[leaf,wine,'243c87'][k];wall=['94a467','be864d',navy][k]
 for j in range(24):box(alt(oak),0,(j-11.5)*.45,-.093,12,.445,.18)
 rug(c,gold)
 box(wood,0,0,5.49,12,11,.19)
 for j in range(4):
  side(j*pi/2)
  d=5.38 if j%2==0 else 6
  box(wall,0,-d,2.7,12,.14,5.5)
  for h in [.35,3.93,5.17]:box(wood,0,-d+.1,h,12,.2,.19)
  for x in [-5.25,-3.11,3.11,5.25]:
   box(wood,x,-d+.19,2.7,.24,.28,5.4)
   for h in [.25,3.82]:box(gold,x,-d+.19,h,.31,.33,.14)
   beam(oak,(x,-d+.19,3.75),(x-(1 if x>0 else -1),-d+.19,5.06),.17)
  if j%2:
   for x in [-1.59,1.59]:
    box(light if k!=2 else glass,x,-d+.1,2,2.6,.05,1.63)
    for l in range(-4,5):box(wood,x+l*.31,-d+.15,2,.06,.08,1.7)
    for l in [-1,0,1]:box(wood,x,-d+.16,2+l*.81,2.68,.08,.082)
 side(0)
 box(dark,0,5.24,1.45,2,.16,2.9)
 for s in [-1,1]:
  desk(k+3,s,s*3.5,1.1)
  lamp(s*3.04,-1.4,2.81);drum(wood,3.12,2.29,.034,x=s*3.04,y=-1.4)
  for h in [.31,.92,1.53,2.14]:
   box(oak,s*5.48,0,h,.82,3,.105)
   for i in range(7):
    if k==2:box(alt([wine,c,oak][i%3]),s*5.47,-1.22+.39*i,h+.28,.51,.31,.44)
    else:vase(s*5.48,-1.22+.39*i,h+.06,.84,alt(wall))
  for y in [-1.48,1.48]:box(wood,s*5.43,y,1.25,.11,.12,2.5)
  x=s*3.95
  if k==0:
   crop(s*2.54,-4.74,0,k,3.71)
   for i in range(3):tray(x,-4.23,.44+i*.68,.83)
   for u in [-.79,.79]:beam(pale,(x+u,-4.23,.45),(x,-4.23,3.94),.034)
  elif k==1:
   flag(s*2.53,-4.94,2.35,c)
   table(x,-4.35,1.55,1.4,.82)
   drum(oak,.82,1,.82,n=8,x=x,y=-4.35)
   for h in [.85,1.76]:drum(amber,h,.085,.86,n=8,x=x,y=-4.35)
   drum(gold,1.83,.36,.75,.11,10,x,-4.35)
   crop(s*4.8,-2.71,0,1,1.4)
  else:
   flag(x,-4.88,2.37,c)
   if s>0:scope(x,-3.13,0)
 if k==0:
  tube('dbffc4',(0,-5.23,1.98),(0,-5.15,1.98),1.7,n=48)
  arch(leaf,0,-5.11,1.98,1.68,.2,.23,32,2*pi)
  for i in range(-4,5):
   t=i*.36;w=2*sqrt(1.7**2-t*t)
   box('39573b',t,-5,1.98,.057,.07,w);box('39573b',0,-5,1.98+t,w,.07,.057)
 elif k==1:wheel(0,-4.84,1.94,1.81)
 else:
  # A relief of icy peaks under a rippled ribbon of light.
  for j in range(54):
   x=j*.188-5
   for n,col in enumerate(['485cc3','4286ce','31d3c6']):
    h=2.23+.39*sin(x*1.78)+.24*sin(x*2.88)+n*.17
    box(alt(col),x,-5.24,h,.187,.03,.18)
  for j in range(19):
   x=j*.56-5
   h=R.uniform(.7,1.69)
   tube(alt('819bea'),(x,-4.99,.4),(x,-4.99,h),.53,.005,5)
   tube('def1ff',(x,-4.99,h-(h-.4)*.34),(x,-4.99,h+.02),.195,.005,5)
  for i in range(126):orb(light,V((R.uniform(-5,5),-5.16,R.uniform(.4,4.6))),R.uniform(.012,.044),n=4)
  armillary(0,-3.92,2.15,1.56);orb(sky,V((0,-3.92,2.15)),.48,n=16)
  drum(navy,0,.46,1.47,1.18,16,0,-3.92);drum(gold,.43,.09,1.22,n=16,y=-3.92)
 done(name)
 roof=[leaf,clay,navy][k]
 box([plaster,oak,'555477'][k],0,0,1.75,5.6,4.6,4.2)
 bricks(stone,0,0,-.62,5.84,4.81,1.03,3,8)
 for s in [-1,1]:
  for x in [1.12,2.71]:
   box(wood,s*x,2.38,2.05,.22,.28,3.78)
   for h in [.44,2.67]:box(gold,s*x,2.38,h,.28,.3,.12)
  box(amber,s*1.91,2.34,1.63,.91,.12,1.29)
  for l in range(-2,3):
   box(wood,s*1.91+l*.22,2.42,1.63,.054,.085,1.32)
   box(wood,s*1.91,2.42,1.63+l*.31,.91,.09,.056)
  lamp(1.11*s,2.71,2.11)
  beam(wood,(0,3.04,3.41),(s*1.62,3.04,2.61),.19)
  beam(roof,(0,2.76,3.54),(s*1.71,2.76,2.68),.15,.96)
  flag(s*2.97,2.52,2.95,c)
  crop(s*2.35,3.12,-.23,k,1.33)
  for j in range(5):box(alt(wood),s*2.83,-2+j,1.85,.11,.14,3.94)
 box('2e1922',0,2.36,1.31,2,.13,2.57)
 box(wood,0,2.43,3.79,5.99,.22,.27)
 if k<2:
  for j in range(12):box(alt(wood),0,0,3.97+.17*j,5.62-.46*j,4.62,.18)
  for s in [-1,1]:
   for j in range(8):
    def end(i):return (s*.44*i,6.28-.355*i+(.012*i*i if not k else 0))
    a,b=end(j);u,v=end(j+1)
    for l in range(13):beam(alt(roof),(a,l*.439-2.64,b),(u,l*.439-2.64,v),.23,.432)
    beam(oak,(a,2.91,b-.16),(u,2.91,v-.16),.19)
  tube(amber,(0,2.32,4.55),(0,2.41,4.55),.53,n=16)
  arch(oak,0,2.44,4.55,.5,.14,.12,16,2*pi)
  for j in [-1,0,1]:box(wood,j*.29,2.48,4.55,.059,.09,.94)
  if k:wheel(2.72,2.89,1.7,1.42);bricks(stone,-1.83,-1.3,4,.8,.75,2.2,7,2)
  else:
   for s in [-1,1]:crop(s*3.25,-1,-.38,k,4.63)
 else:
  for j in range(10):
   a=j*pi/20;b=a+pi/20
   drum(alt('30569f'),3.83+2.8*sin(a),2.8*(sin(b)-sin(a)),2.89*cos(a),max(.03,2.89*cos(b)),32)
   for i in range(8):
    def rim(t):return (2.92*sin(i*pi/4)*cos(t),2.92*cos(i*pi/4)*cos(t),3.83+2.8*sin(t))
    tube(gold,rim(a),rim(b),.072,n=6)
  drum(gold,3.8,.16,3,n=32);armillary(0,0,7.12,.46)
 for j in range(3):
  bricks(stone,0,2.6+.33*j,-.38,2.28+j*.13,.36,.71-.11*j,1,3)
 if k<2:
  beam(roof,(0,-3,6.29),(0,3,6.29),.26)
  for s in [-1,1]:
   box(gold,s*3.46,2.83,end(8)[1],.23,.28,.26)
   beam(wood,(s*2.66,2.36,3.84),(s*.69,2.36,5.35),.14)
  box(gold,0,3.02,6.27,.32,.25,.32)
 done(name+'Gate')
 for s in [-1,1]:
  drum(oak,-.4,3.7,.079,x=s*2.11);flag(s*2.11,0,2.23,c)
  lamp(s*2.11,.21,1.09)
 if k==0:
  for s in [-1,1]:drum(oak,-.35,2.63,.081,x=s*.86)
  for j in range(3):tray(0,0,.24+.67*j,.87)
 elif k==1:
  for s in [-1,1]:box(wood,s*.98,0,1,.16,.21,2.88)
  box(oak,0,0,2.43,2.52,.3,.18);drum(gold,1.68,.69,.42,.14)
  drum(gold,1.63,.1,.46);orb(dark,V((0,0,1.6)),.12)
  table(0,0,1.7,1,.55)
  for s in [-1,1]:wheel(.62*s,.54,.35,.41);vase(s*.38,0,.56,1.16,pale)
 else:
  drum(stone,-.47,.53,1.46,n=24);drum(gold,.06,.043,1.31,n=24);drum(navy,.101,.021,1.22,n=24)
  for i in range(8):
   a=i*pi/4;beam(gold,(0,0,.126),(sin(a)*1.17,cos(a)*1.17,.126),.063)
  scope(0,0,.15)
 done(name+'Site')
 for i in range(5):
  if k==0:
   orb(alt(leaf),V((0,i*.45-.9,.19)),.56,.9)
   for j in range(7):tube(alt(sage),(0,i*.45-.9,.52),(R.uniform(-.47,.47),i*.45-.93,.83),.14,.01,4)
  else:crop(R.uniform(-.24,.24),i*.45-.9,-.31,k,R.uniform(.65,1.38))
 done(name+'Bed')
bpy.ops.export_scene.gltf(filepath=root+'/dist/halls.glb',export_format='GLB',export_vertex_color='ACTIVE',export_animations=False)
if 'preview' in sys.argv:
 scene=bpy.context.scene
 scene.render.engine='CYCLES';scene.cycles.samples=20;scene.cycles.use_denoising=False
 scene.world=bpy.data.worlds.new('Day');scene.world.color=(.65,.71,.82)
 bpy.ops.object.camera_add()
 cam=bpy.context.object;scene.camera=cam
 scene.view_settings.view_transform='AgX'
 scene.view_settings.look='AgX - Medium High Contrast'
 objects=list(o for o in scene.objects if o.type=='MESH')
 for k,n in enumerate(['Tea','Mill','Stars']):
  for suffix in ['','Gate','Site','Desk']:
   name=n+suffix if suffix!='Desk' else suffix+str(k)
   for obj in objects:obj.hide_render=obj.name!=name
   inside=not suffix
   scene.render.resolution_x=1000 if inside else 520
   scene.render.resolution_y=189 if inside else 660 if suffix=='Gate' else 360
   cam.location={'':(0,-4.96,1.92),'Gate':(0,-17,5.4),'Site':(2,-10,4),'Desk':(0,-8,3.6)}[suffix]
   target=V((0,4 if inside else -1,{'':1.73,'Gate':3.45,'Site':1.44,'Desk':.88}[suffix]))
   cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
   cam.data.lens=15.8 if inside else 55 if suffix=='Gate' else 49 if suffix=='Site' else 33
   lights=[]
   for x,y,z,p,size in ([(-2,1,4.6,380,3),(3,2,3.4,225,2),(0,-2,4,280,3)] if inside else [(-4,-6,8,1550,4),(4,1,7,770,3)]):
    bpy.ops.object.light_add(type='POINT',location=(x,y,z));l=bpy.context.object;lights.append(l)
    l.data.energy=p*(1.68 if inside else 1.23);l.data.color=(1,.78,.51);l.data.shadow_soft_size=size*.4
   scene.render.filepath=root+'/../'+name+'.png'
   bpy.ops.render.render(write_still=True)
   for l in lights:bpy.data.objects.remove(l,do_unlink=True)
 # Arrange the editable groups in rows, with a useful overview camera.
 for i,o in enumerate(objects):
  o.hide_render=False;o.location=((i%4)*16,(i//4)*16,0)
 cam.location=(58,-42,42)
 cam.rotation_euler=(V((23,23,0))-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=25
 bpy.ops.object.light_add(type='SUN',rotation=(.5,-.4,-.8))
 bpy.context.object.data.energy=2
 bpy.ops.wm.save_as_mainfile(filepath=root+'/../SixHalls.blend',compress=True)

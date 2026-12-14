"""blender -b -P voyage.py. Run from the repository root."""
import sys,os,gzip,shutil
sys.path.insert(0,os.path.dirname(os.path.realpath(__file__)))
from rooms import *
from facades import facade
from salons import salon
from curios import curios,station,annex
names=['Bells','Solstice','Lotus','Kites','Glaze','Chimes','Sails','Shells']
colors=['286390','157680','ca5d88','bc222d','cf4519','8542bb','3b629d','26a699']
flowers=['91cdff','fe439b','ff99af','ffaa30','ff4c23','cb80fa','ffffdb','ff876e']
def garden(i):
 R.seed(527+i)
 c=colors[i];fl=flowers[i]
 paving=['becfe4','dfa971',oak,'b5a293','947d76','a79abd','c3af8a','af8062'][i]
 for j in range(11):
  for l in [-1,0,1]:
   box(alt(paving),.81*l+.095*sin(j),3.66+.55*j,-.081,.802,.543,.208)
 for s in [-1,1]:
  # Paired gate lanterns, capped plinths and silk streamers.
  x=s*2.02;y=7.86
  for z,h,r,col in [(-.18,.54,.22,stone),(.34,.06,.23,gold),(.40,1.61,.084,wood),(2,.34,.17,light),(2.34,.07,.22,wood),(2.41,.07,.1,gold)]:
   drum(col,z,h,r,n=8,x=x,y=y)
  for n in range(4):drum(wood,1.98,.36,.018,x=x+.15*cos(n*pi/2),y=y+.15*sin(n*pi/2),n=4)
  beam(wood,(x,y,1.92),(x+s*.85,y,1.92),.067)
  for j in range(7):
   xx=x+s*(.14+j*.092)
   h=.91+.059*(3-abs(3-j))
   box(c,xx,y+.05*sin(j),1.9-h/2,.096,.05,h)
   box(gold,xx,y+.05*sin(j),1.9-h,.096,.058,.056)
  for j in [-1,1]:
   for t in [-1,1]:beam(gold,(x+s*.412,y+.095,1.42+j*.24),(x+s*.412+.181*t,y+.095,1.42),.036)
  # Tropical palm fronds, snow firs, maple canopies or amethyst outcrops.
  for n in [-1,1]:
   a=s*5;b=1.93*n
   h=R.uniform(3.4,5.18)
   drum(wood,-.26,h+.26,.21,.096,9,a,b)
   if i==0:
    for j in range(5):
     for dz,col in [(0,'226267'),(.21,'e5f3ff')]:drum(col,h-3+j*.65+dz,1.57,1.32-j*.19,.01,9,a,b)
   elif i in (1,7):
    for l in range(12):
     d=V((sin(l*2.4),cos(l*2.4),0))
     p=V((a,b,h))
     for j in range(6):
      def pt(k):return p+d*k*.36+Z*(sin(k*.68)*.66+k*.035*(l%3))
      tube(alt('80aa42'),pt(j),pt(j+1),.17,.21 if j<5 else .004,4)
   elif i==5:
    for l in range(7):
     p=V((a,b,-.25))+V((cos(l*2.4),sin(l*2.4),0))*.49
     v=(p-V((a,b,-.25)))*.94+Z*(h if l==0 else R.uniform(1.42,3.69))
     tube(alt(c),p,p+v,.32,.29,6);tube(fl,p+v,p+v+v.normalized()*.62,.29,.003,6)
   else:
    for l in range(9):
     d=V((sin(l*2.4),cos(l*2.4),0))
     p=V((a,b,h-1.6));q=p+d*R.uniform(.38,1.47)+Z*R.uniform(.53,2)
     tube(wood,p,q,.105,.045,6)
     orb(alt(R.choice([fl,c,'de5426']) if i in (3,4) else R.choice(['407a4e','6f9d3e',fl])),q,1,.61,7)
 # Right-hand rock garden and low flowering verge.
 for j in range(9):
  p=V((4+.68*sin(j*2.4),6+.66*cos(j*2.4),.14))
  orb(alt(paving),p,.49,1.14,6)
 for j in range(50):
  x=R.choice([-1,1])*R.uniform(1.38,1.98)
  y=R.uniform(3.8,7.36);h=R.uniform(.22,.62)
  p=V((x,y,-.12));q=p+Z*h
  tube('658133',p,q,.038,.016,4)
  for k in range(4):
   d=V((cos(k*1.57),sin(k*1.57),0))
   tube(alt('78a747'),p,q+d*.24-Z*.07,.078,.006,4)
   if j%2:tube(alt(fl),q,q+d*.104+Z*.043,.057,.019,4)
  if j%2:drum(amber,h-.1,.04,.043,n=6,x=x,y=y)
def build():
 for i in range(6):
  annex(i);done('Annex'+str(i))
 for i,name in enumerate(names):
  facade(i);done('Front'+str(i))
  station(i);done('Station'+str(i))
  garden(i);done('Garden'+str(i))
  salon(i);curios(i);done(name)
 for o in bpy.context.scene.objects:
  assert not o.data.validate(),o.name
 target=root+'/dist/voyage.glb'
 bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',export_vertex_color='ACTIVE',export_animations=False)
 with open(target,'rb') as src,open(target+'.gz','wb') as out:
  with gzip.GzipFile(filename='',fileobj=out,mode='wb',mtime=0,compresslevel=6) as z:shutil.copyfileobj(src,z)
 os.remove(target)
 bpy.ops.wm.save_as_mainfile(filepath=root+'/../VoyageSources.blend',compress=True)
if __name__=='__main__':build()

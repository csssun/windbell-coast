"""Azure coastal village modular environment. Run with blender -b -t 4 -P town.py"""
import bpy, os, sys, random as R, math
from math import sin,cos,pi,sqrt
from mathutils import Vector as V
R.seed(18)
lite=False
root=os.path.dirname(os.path.realpath(__file__))
os.makedirs(root+'/dist',exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new('Coastal palette')
mat.use_nodes=True
mat.use_backface_culling=True
nodes=mat.node_tree.nodes
color=nodes.new('ShaderNodeVertexColor')
color.layer_name='Paint'
bs=nodes.get("Principled BSDF")
mat.node_tree.links.new(color.outputs[0],bs.inputs[0])
bs.inputs['Roughness'].default_value=.75
verts=[];faces=[];colors=[]
wood='804333';dark='502f31';red='ca4730';gold='f5ac46';stone='b4ada0';pale='f5d495';glass='26506b';blue='258eae';jade='239590';plaster='ffe5bd'
def tint(c,l=1):
 if isinstance(c,str): c=[(v/255)**2.2 for v in bytes.fromhex(c)]
 return [min(1,v*l) for v in c]
def alt(c):return tint(c,R.uniform(.76,1.16))
X=V((1,0,0));Y=V((0,1,0));Z=V((0,0,1))
offset=V((0,0,0))
ax=X;ay=Y
def side(a,x=0,y=0,z=0):
 global ax,ay,offset
 ax=V((cos(a),-sin(a),0));ay=V((sin(a),cos(a),0))
 offset=V((x,y,z))
def polygon(c,pts,normal):
 if (pts[1]-pts[0]).cross(pts[2]-pts[0]).dot(normal)>0:pts=pts[::-1]
 i=len(verts)
 faces.append(tuple(range(i,i+len(pts))))
 colors.append(tint(c))
 for u,v,w in pts:
  x,y,z=offset+ax*u+ay*v+Z*w
  verts.append((x,-y,z))
def shell(c,a,b):
 ma=sum(a,V())/len(a);mb=sum(b,V())/len(b)
 polygon(c,a,ma-mb);polygon(c,b,mb-ma)
 for i in range(len(a)):polygon(c,[a[i-1],a[i],b[i],b[i-1]],a[i-1]+a[i]-2*ma)
def box(c,x,y,z,w,d,h):
 a=[V((x+i*w*.5,y+j*d*.5,z-h*.5)) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
 shell(c,a,[p+Z*h for p in a])
def beam(c,p,q,w,d=None):
 p,q=V(p),V(q);v=(q-p).normalized()
 u=v.cross(Y if abs(v.y)<.95 else X).normalized();h=u.cross(v)
 a=[p+i*w*.5*u+j*(d or w)*.5*h for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
 shell(c,a,[f+q-p for f in a])
def ring(n,r,phase=0):
 return [V((sin(i*2*pi/n+phase),cos(i*2*pi/n+phase),0))*r for i in range(n)]
def tube(c,p,q,r,s=None,n=12):
 p,q=V(p),V(q);s=s if s!=None else r
 rot=Z.rotation_difference(q-p);vecs=[rot@v for v in ring(n,1,pi/n)]
 shell(c,[p+v*r for v in vecs],[q+v*s for v in vecs])
def drum(c,z,h,r,s=None,n=12,x=0,y=0):tube(c,(x,y,z),(x,y,z+h),r,s,n)
def arch(c,x,y,z,r,d,w,n=12,span=pi,rand=True):
 for i in range(n):
  a=(i/n-.5)*span;b=((i+1)/n-.5)*span
  vs=[V((x+sin(t)*rr,y-d/2,z+cos(t)*rr)) for t,rr in [(a+.002,r),(b-.002,r),(b-.002,r+w),(a+.002,r+w)]]
  shell(alt(c) if rand else c,vs,[v+Y*d for v in vs])
def bricks(c,x,y,z,w,d,h,n,m):
 if lite:
  box(c,x,y,z+h*.5,w,d,h)
  return
 for j in range(n):
  r=w/m
  ends=[0]+[(i+.5*(j%2))*r for i in range(1-j%2,m)]+[w]
  for a,b in zip(ends,ends[1:]):box(alt(c),x-w/2+(a+b)/2,y,z+(j+.5)*h/n,b-a-.012,d+R.uniform(.01,.05),h/n-.011)
def done(name,parent=None,loc=(0,0,0)):
 side(0)
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces);mesh.update()
 attr=mesh.color_attributes.new(name="Paint",type='BYTE_COLOR',domain='CORNER')
 arr=[]
 for f,c in zip(faces,colors):arr.extend((c+[1])*len(f))
 attr.data.foreach_set('color',arr)
 mesh.materials.append(mat)
 obj=bpy.data.objects.new(name,mesh)
 bpy.context.collection.objects.link(obj)
 if parent:obj.parent=parent
 obj.location=loc
 print(name,len(mesh.loop_triangles),'triangles',flush=True)
 verts.clear();faces.clear();colors.clear()
 return obj
def window(x,y,z,flowers=False,shutter=False):
 box(dark,x,y+.06,z,1.19,.16,1.61)
 box(glass,x,y+.14,z,.99,.09,1.39)
 for i in [-1,1]:
  box(wood,x+.54*i,y+.19,z,.095,.14,1.58)
  box(wood,x,y+.18,z+.77*i,1.25,.3,.1)
  if shutter:
   box('17446a',x+.85*i,y+.095,z,.47,.12,1.48)
   for j in range(0 if lite else 9):box(alt(blue),x+.85*i,y+.17,z-.64+j*.16,.46,.065,.14)
 box(pale,x,y+.2,z,.046,.06,1.43)
 for j in [-1,1]:box(pale,x,y+.2,z+.22*j,.99,.06,.047)
 if flowers and not lite:
  box(wood,x,y+.35,z-.84,1.42,.39,.33)
  for i in range(6):box(alt(wood),x-.58+i*.23,y+.55,z-.84,.216,.06,.33)
  box(dark,x,y+.56,z-.75,1.47,.08,.04)
  for _ in range(23):
   p=V((x+R.uniform(-.67,.67),y+R.uniform(.2,.55),z-.7))
   q=p+V((R.uniform(-.17,.17),R.uniform(.08,.22),R.uniform(.06,.4)))
   tube(alt('639936'),p,q,.115,.012,5)
   if R.random()<.65:tube(R.choice(['fff3b0','f75068','ff9055','fef9df']),q,q+Z*.105,.075,.034,5)
def dial(x,y,z,r,n=12,hands=False):
 # Inlaid enamel + hammered brass. Positive Y is the street-facing side.
 def disk(col,d,rr,N=20):
  tube(col,(x,y+d-.032,z),(x,y+d,z),rr*r,n=N)
 disk(dark,.02,1.06);disk(gold,.04,1);disk('10405a',.055,.93)
 if not lite:disk('278390',.065,.72);disk('125169',.07,.61)
 def arm(a,t,off=.083):return V((x+r*t*sin(a),y+off,z+r*t*cos(a)))
 if lite:n//=2
 for j in range(n):
  a=2*pi*j/n
  if not lite:beam(pale,arm(a,.78),arm(a,.89),.036*r)
  u=arm(a,.69);v=arm(a+.37*pi/n,.23);w=arm(a-.37*pi/n,.23)
  pts=[u,v,arm(a,.07),w]
  polygon(gold if j%2==0 else pale,pts,Y)
  polygon('ef9126',[arm(a,.69,.084),arm(a+.37*pi/n,.23,.084),arm(a,.07,.084)],Y)
 if hands:
  for a,l in [(-.93,.53),(1.14,.82)]:
   beam('fff9ce',arm(a,-.15,.12),arm(a,l,.12),.063*r)
 disk(gold,.16,.118,8)
def balcony(y,w,z):
 box(dark,0,y+.365,z,w,.72,.135)
 box('bf734a',0,y+.365,z+.071,w+.04,.77,.058)
 box(gold,0,y+.719,z+.02,w,.03,.022)
 for s in [-1,1]:
  x=s*(w/2-.085)
  beam(wood,(x,y,z-.56),(x,y+.65,z-.035),.116)
  box(wood,x,y+.38,z+.45,.086,.69,.077)
  box(dark,x,y+.693,z+.284,.098,.094,.564)
  drum(gold,z+.55,.123,.094,.01,6,x,y+.693)
 for h in [.17,.51]:box('423641',0,y+.696,z+h,w,.057,.043)
 box(wood,0,y+.696,z+.536,w+.1,.095,.045)
 if not lite:
  k=round(w/.335);d=(w-.17)/k
  for j in range(k):
   x=-w*.5+.085+(j+.5)*d
   for s in [-1,1]:
    for h in [.165,.51]:beam('343141',(x,y+.697,z+h),(x+d*.49*s,y+.697,z+.335),.024)
   tube(gold,(x,y+.68,z+.335),(x,y+.74,z+.335),.05,n=6)
def lantern(x,y,z):
 beam(dark,(x,y,z),(x,y+.52,z),.065)
 beam('9e6147',(x,y,z-.29),(x,y+.35,z),.055)
 y+=.45
 drum(dark,z-.18,.21,.031,n=6,x=x,y=y)
 drum('165660',z-.275,.145,.22,.042,6,x,y)
 drum('ffd16b',z-.61,.34,.134,.183,6,x,y)
 drum(dark,z-.64,.055,.165,.165,6,x,y)
 drum(gold,z-.75,.12,.024,.075,6,x,y)
 if not lite:
  for v in ring(6,1,pi/6):
   c=V((x,y,z))
   tube(dark,c+v*.134-Z*.61,c+v*.184-Z*.27,.014,n=4)
def facade():
 # Timber corbels, leaded fanlights, rainwater pipes and eave trims
 for i in range(4):
  side(i*pi/2)
  y=3.5 if i%2 else 3
  w=6 if i%2 else 7
  if i%2==0:
   dial(0,y+.345,8.42,.438,8)
   for s in [-1,1]:
    beam('b36b48',(0,y+.295,8.12),(s*.83,y+.295,7.79),.082)
    beam(wood,(s*1.04,y+.21,6.17),(s*2.12,y+.21,6.9),.073)
    lantern(s*1.086,y+.12,2.84)
   balcony(y+.14,1.76,3.26)
  elif not lite:balcony(y+.14,1.82,3.26)
  for s in [-1,1]:
   for x in [w*.5-.09,1.02]:
    box('a05d42',s*x,y+.118,2.81,.264,.207,.117)
    box('af6949',s*x,y+.194,5.45,.29,.244,.173)
    if not lite:
     for z in [2.735,2.894,5.353,5.54]:box('d89c60',s*x,y+(.118 if z<4 else .194),z,.309,.267,.043)
     for z in [.64,2.42]:tube('d3914a',(s*x,y+.145,z),(s*x,y+.177,z),.042,n=6)
   if i%2:
    x=s*2.69
    tube('3c635d',(x,y+.168,.26),(x,y+.168,4.86),.058,n=8)
    tube('3c635d',(x,y+.168,4.86),(x,y+.59,5.265),.062,n=8)
    for z in [.31,2.84,4.748]:drum('be8454',z,.064,.084,n=8,x=x,y=y+.168)
    drum('3c635d',5.16,.14,.088,.147,8,x,y+.566)
   if i==0:
    for x in [.18,.52]:
     for z in [.49,1.81]:tube(gold,(s*x,y+.234,z),(s*x,y+.249,z),.032,n=6)
    for z in [.79,1.513]:
     for m in [-1,1]:
      beam('b2784b',(s*.36,y+.211,z+m*.22),(s*.12,y+.211,z),.035)
      beam('b2784b',(s*.36,y+.211,z+m*.22),(s*.60,y+.211,z),.035)
    for h in [2.25,2.39]:beam(wood,(s*.962,y+.09,h),(s*.962,y+.98,2.41),.059)
  if not lite:
   for j in range(14):
    x=(j-6.5)*(w-.09)/13
    box('9b5438',x,y+.236,5.624,.115,.244,.136)
    box(pale,x,y+.35,5.629,.06,.027,.06)
 side(0)
 for s in [-1,1]:
  tube('385350',(s*4.09,-3.725,5.29),(s*4.09,3.725,5.29),.073,n=8)
  for j in range(9):
   y=(j-4)*.91
   tube('926346',(s*4.09,y-.028,5.29),(s*4.09,y+.028,5.29),.087,n=8)
  y=s*3.672
  drum('235769',9.53,.25,.116,.082,8,0,y)
  drum(gold,9.78,.159,.055,.14,8,0,y)
  drum(gold,9.939,.35,.14,.003,8,0,y)
  if not lite:
   for j in range(11):
    p=j*.35+.24
    for sign in [-1,1]:
     x=sign*p
     beam('ab6244',(x,y,9.317-p),(x,y,9.137-p),.074)
     drum('f2c47c',9.055-p,.102,.026,.07,5,x,y)
def tower_detail():
 for j in range(8):
  side(j*pi/4)
  if j%2==0:dial(0,3.94,17.525,1.154,12,True)
  else:
   lantern(0,4.025,19.067)
   for s in [-1,1]:beam('f3d89f',(s*1.4,3.91,18.88),(s*.99,3.91,19.275),.097)
  for s in [-1,1]:
   for z in [7.965,13.913,14.192]:
    box('dbc39c',s*1.036,3.618+(z<8)*.155,z,.284,.407,.166)
  if not lite:
   for z,y in [(8.915,3.365),(2.455,3.617)]:
    if j==0 and z<3:continue
    for k in [-1,1]:
     for m in range(4):
      h=z+.48+m*.98
      for s in [-1,1]:
       for u in [-1,1]:
        beam('c49460',(k*.53,y+.323,h+.46*u),(k*.53+.34*s,y+.323,h),.027)
   for x in [-1.26,-.86,-.43,0,.43,.86,1.26]:
    box('bd8656',x,4.044,19.714,.196,.3,.225)
 side(0)
 for s in [-1,1]:lantern(s*1.161,4.5,2.479)
def mill_detail():
 for i in range(16):
  side(i*pi/8)
  for h in [5.54,6.31]:beam('622f23',(0,3.026,h),(1.162,2.8,h),.082)
  for j in [1,2,3]:
   f=j*.25
   x=f*1.162;y=3.03-f*.226
   box('a15d43',x,y,5.87,.053,.063,.774)
  drum(gold,6.353,.158,.084,.015,6,0,3.032)
  if not lite:
   for k in range(10):
    r=2.849-k*.277;z=10.736+k*.37
    tube('ffa664',(0,r,z),(0,r-.365,z+.375),.032,n=5)
 side(0)
def gate_detail():
 for j in [0,pi]:
  side(j)
  dial(0,1.92,5.939,.453,8)
  for s in [-1,1]:
   lantern(s*2.941,1.98,4.92)
   for i in range(5):
    box('9d765c',s*(.75+i*.36),1.724,6.19,.152,.244,.23)
   for z in [1.71,5.038]:
    box('edba74',s*4.25,1.99,z,1.49,.046,.061)
 side(0)

def house():
 box('827069',0,0,-.58,7.08,6.08,1.7)
 box(plaster,0,0,2.92,7,6,5.5)
 box('ffedca',0,0,4.38,7.26,6.22,2.69)
 for z,w,d,h,c in [(.48,7.22,6.23,.13,stone),(2.93,7.26,6.24,.26,dark),(3.15,7.46,6.44,.19,wood),(5.69,7.41,6.38,.19,dark)]:box(c,0,0,z,w,d,h)
 for i in range(4):
  side(i*pi/2)
  w,y=(7.,3.) if i%2==0 else (6.,3.5)
  bricks(stone,0,y,.01,w+.1,.12,.45,2,9)
  for s in (-1,1):
   for xx in [w/2-.08,1.02]:
    box(wood,s*xx,y+.07,1.7,.18,.14,2.61)
    box(wood,s*(xx+.12),y+.18,4.42,.17,.15,2.55)
    beam(wood,(s*xx,y+.05,2.45),(s*xx,y+.185,2.94),.115)
   beam(wood,(s*(w/2-.08),y+.07,2.05),(s*(w/2-.89),y+.07,2.88),.13)
   beam(wood,(s*(w/2+.04),y+.19,3.78),(s*(w/2-.47),y+.19,3.23),.12)
   xx=s*(w/2+1)/2
   window(xx,y,1.64,False)
   window(xx,y+.115,4.38,i<3,i%2==0)
  window(0,y+.115,4.38,i%2==0)
  if i==0:
   box(dark,0,y+.08,1.17,1.64,.14,2.34)
   for j in range(8):box(alt(wood),-.61+.174*j,y+.16,1.16,.164,.06,2.18)
   for s in [-1,1]:
    box('663734',.775*s,y+.2,1.24,.134,.25,2.48)
    for z in [.49,1.81]:box(dark,.41*s,y+.2,z,.57,.07,.09)
    tube(gold,(.105*s,y+.22,1.08),(.105*s,y+.29,1.08),.055)
   box(wood,0,y+.18,2.35,1.76,.24,.21)
   box(stone,0,y+.23,.061,1.87,.57,.122)
   for j in range(9):
    x=(j-4)*.235
    beam(red if j%2==0 else pale,(x,y,2.9),(x,y+.96,2.44),.06,.233)
    box(red if j%2==0 else pale,x,y+.96,2.4,.235,.06,.15)
  if i%2==0:
   a=[V((x,y+.14,z)) for x,z in ((-3.61,5.78),(0,9.38),(3.61,5.78))]
   shell(plaster,a,[v-Y*.3 for v in a])
   for s in [-1,1]:
    beam(wood,(0,y+.23,9.33),(s*3.6,y+.23,5.81),.2)
    for j in [1.03,2.17]:box(wood,s*j,y+.2,5.88+(3.38-j)*.5,.16,.15,3.38-j)
    beam(wood,(s*1.08,y+.19,5.86),(s*2.21,y+.19,6.95),.16)
   window(0,y+.14,6.93,True)
   box(wood,0,y+.19,8.52,.17,.15,1.32)
 side(0)
 for s in [-1,1]:
  beam(dark,(0,0,9.36),(s*4.04,0,5.32),.18,7.39)
  for k in [-1,1]:
   beam(wood,(0,k*3.7,9.4),(s*4.06,k*3.7,5.34),.24,.18)
   beam(pale,(0,k*3.8,9.45),(s*4.06,k*3.8,5.39),.056,.05)
  for j in range(15):
   y=-3.5+j*.5
   beam(wood,(s*3.31,y,5.91),(s*4.02,y,5.2),.12)
  if lite:
   for j in range(16):beam(alt(red),(j*.25*s,0,9.48-.25*j),((j+.99)*.25*s,0,9.48-.25*j-.24),.18,7.44)
   continue
  for j in range(16):
   for k in range(28):
    p=V((j*.25*s,-3.69+k*.265,9.52-.25*j))
    v=V((.28*s,0,-.23))
    c=alt(R.choice(['d65535','cc4330','e45c31']))
    shell(c,[p,p+.265*Y,p+.265*Y+v,p+v],[p-Z*.06,p+.265*Y-Z*.06,p+.265*Y+v-Z*.06,p+v-Z*.06])
    tube(alt('e3633f'),p,p+v,.052,.069,6)
 tube(red,(0,-3.83,9.57),(0,3.83,9.57),.137,n=8)
 box('8c5f50',2,-1.74,8.03,.79,.83,2.09)
 for i in range(4):
  side(i*pi/2,2,-1.74)
  bricks('b16a54',0,.412,7.07,.82,.077,2.1,8,2)
 side(0)
 box(stone,2,-1.74,9.19,1.05,1.05,.19)
 for i in [-1,1]:drum(red,9.23,.38,.21,.16,10,2+.23*i,-1.74)
 facade()
 done('House')
def spire(z,r,h,n=12):
 last=r;zz=z
 for count in range(8):
  f=(count+1)/8;rr=max(.038,r*(1-f)**1.42);z1=z+h*f
  drum(alt('21768b'),zz,z1-zz,last,rr,n)
  drum('43b5a6',zz,.065,last+.055,last,n)
  zz=z1;last=rr+.024
 for u in ([] if lite else ring(n,r,pi/n)):
  p=u+Z*z
  for j in range(1,9):
   f=j/8;v=u*(1-f)**1.42+Z*(z+h*f)
   tube('b09551',p,v,.04,.035,5);p=v
 drum(gold,z+h-.4,.98,.09,.02,8)
 drum(gold,z+h-.29,.24,.03,.18,8)
 drum(gold,z+h-.05,.24,.18,.03,8)
def tower():
 drum(stone,-2,4,4.22,3.91,8)
 drum('f6dcb8',1.9,13.5,3.9,3.44,8)
 drum('ffebc1',15.38,4.29,4.05,4.05,8)
 for z,r in [(1.16,4.24),(2.04,4.05),(8.44,3.88),(14.37,3.78),(15.32,4.29),(19.45,4.34)]:
  drum(stone,z-.29,.28,r-.31,r,8)
  drum('ddc392',z,.29,r,r,8)
  drum('806352',z+.29,.083,r+.07,n=8)
 for i in range(8):
  side(i*pi/4)
  for z,y,h in [(2.41,3.63,4.74),(8.85,3.38,4.41),(15.74,3.82,2.76)]:
   if i==0 and z<3:z,h=4.19,2.96
   for s in [-1,1]:
    x=.53*s
    box('9b7970',x,y-.02,z+h/2,.99,.49,h+.2)
    box(glass,x,y+.2,z+h/2,.73,.11,h)
    tube(glass,(x,y+.17,z+h),(x,y+.28,z+h),.367,n=12)
    if not lite:arch('b69674',x,y+.14,z+h,.37,.26,.15,9)
    for zz in range(1,int(h*2),4 if lite else 1):box(pale,x,y+.261,z+zz*.49,.75,.08,.04)
    box(gold,x,y+.26,z+h/2,.047,.06,h+.56)
   box('dac095',0,y+.16,z,2.37,.46,.19)
  side(i*pi/4+pi/8)
  beam('b99572',(0,4.05,1.84),(0,3.63,14.6),.53)
  beam('f9d198',(0,4.33,1.84),(0,3.91,14.6),.28)
  box('cab196',0,4.01,17.43,.53,.53,4.8)
  box('f0d294',0,4,19.83,.77,.75,.46)
  drum('f3ce94',19.9,1,.35,n=8,y=4)
  drum(jade,20.9,2.03,.57,.02,8,y=4)
  drum(gold,22.79,.39,.09,.02,6,y=4)
 side(0)
 # Stone-framed entrance, with brass bosses and paneled oak doors
 box(dark,0,3.92,1.31,2.19,.89,2.73)
 tubo=10 if not lite else 5
 tube(wood,(0,3.58,2.51),(0,4.35,2.51),1.02,n=2*tubo)
 arch('ddc499',0,4.05,2.51,1.02,.92,.32,tubo+1)
 for j in range(10):box(alt(wood),(j-4.5)*.198,4.4,1.26,.189,.09,2.52)
 for sign in [-1,1]:
  box('ddc499',sign*1.18,4.05,1.23,.33,.92,2.56)
  for z in [.43,2.14]:box(dark,sign*.55,4.45,z,.74,.075,.11)
  tube(gold,(sign*.17,4.43,1.18),(sign*.17,4.56,1.18),.075,n=6)
 tube(gold,(0,4.33,2.78),(0,4.45,2.78),.27,n=8)
 drum('8d5841',19.72,.54,4.1,4.39,8)
 spire(20.26,4.58,8.25,8)
 tower_detail()
 done('Tower')
def mill():
 drum(stone,-1,2.44,3.11,2.96,24)
 drum(plaster,1.43,9.01,2.93,2.17,24)
 for z,r in [(1.33,3.04),(5.1,2.74),(10.22,2.46)]:
  drum(wood,z,.24,r,n=24)
  drum(dark,z+.24,.05,r+.03,n=24)
 for i in range(16):
  side(i*pi/8)
  beam(wood,(0,2.97,1.4),(0,2.19,10.33),.125)
  beam(wood,(0,2.59,4.43),(0,3.1,5.15),.142)
  box(wood,0,3.03,5.7,.097,.108,1.21)
  beam(wood,(0,3.03,6.26),(1.162,2.8,6.26),.091)
  if i%4==2:window(0,2.38,7.86)
  if i%4==0:window(0,2.765,3.49)
 side(0)
 drum(wood,5.15,.16,3.26,n=16)
 box(dark,0,2.94,1.16,1.48,.22,2.36)
 for i in range(7):box(alt(wood),(i-3)*.175,3.071,1.11,.165,.067,2.11)
 for sign in [-1,1]:
  for z in [.41,1.81]:box(dark,sign*.33,3.13,z,.49,.06,.08)
  tube(gold,(sign*.12,3.12,1.14),(sign*.12,3.22,1.14),.058,n=6)
 tube(wood,(0,2,9),(0,3.6,9),.31)
 drum('793b2a',10.43,.27,2.3,2.79,24)
 for j in range(10):
  drum(alt(red),10.7+j*.37,.39,2.86-j*.277,2.49-j*.277,24)
 drum(gold,14.2,.61,.16,.02)
 mill_detail()
 obj=done('Windmill')
 for i in range(4):
  # Define the rotor in local X-Z. Blender Y corresponds to the turbine shaft.
  a=i*pi/2+.45
  u=V((sin(a),0,cos(a)));v=V((cos(a),0,-sin(a)))
  beam(wood,V(),6.39*u,.18)
  beam(wood,1.7*u+.63*v,6.19*u+1.39*v,.088)
  for j in range(10):
   d=1.7+j*.5;f=.63+(d-1.7)*.17
   beam(wood,u*d-v*.35,u*d+v*f,.085)
   if j==9:break
   p=u*d+Y*.078
   for k in range(4):
    pts=[]
    for t,b in ((k,0),(k+1,0),(k+1,.5),(k,.5)):
     pts.append(p+u*b+(f+.17*b)*t/4*v+Y*sin(t*pi/4)*.16)
    col='e3482f' if j in [0,7] or k==3 else 'fff2cd'
    polygon(col,pts,Y);polygon(col,pts,-Y)
 tube(dark,(0,-.26,0),(0,.26,0),.55,.43)
 tube(gold,(0,.26,0),(0,.37,0),.32,.185)
 done('Blades',obj,(0,-3.6,9))
def gate():
 for s in [-1,1]:
  side(0)
  x=s*4.25
  box(stone,x,0,2.25,3.49,3.5,7.72)
  for i in range(4):
   side(i*pi/2,x)
   bricks('d1b796',0,1.727,-.87,3.48,.085,6.99,15,3)
   box(wood,0,1.866,5.38,2.14,.23,.16)
   box(blue,0,1.923,3.59,1.54,.078,3.51)
   for k in [-1,1]:
    box(gold,.71*k,1.97,3.59,.051,.042,3.5)
    beam(gold,(0,1.988,4.61),(.48*k,1.988,3.73),.094)
    beam(gold,(0,1.988,2.83),(.48*k,1.988,3.73),.094)
   box(pale,0,2,3.73,.16,.08,.44)
  side(0,x)
  for z,w in [(0,3.78),(1,3.69),(5.95,3.75),(6.36,4.12)]:box('ab907a',0,0,z,w,w,.42)
  spire(6.56,3.13,3.6,4)
 side(0)
 for k in range(17):
  a=(k/17-.5)*pi;b=((k+1)/17-.5)*pi
  pts=[V((2.5*sin(a),-1.49,3.07+2.5*cos(a))),V((2.5*sin(b),-1.49,3.07+2.5*cos(b))),V((2.5*sin(b),-1.49,6.4)),V((2.5*sin(a),-1.49,6.4))]
  shell(alt(stone),pts,[p+Y*2.98 for p in pts])
 for k in [-1,1]:
  arch('ecd09f',0,k*1.51,3.07,2.49,.32,.48,17)
  box('aa7c53',0,1.6*k,5.92,.69,.33,.98)
  tube(gold,(0,1.73*k,5.92),(0,1.88*k,5.92),.34,n=5)
 box('b19178',0,0,6.45,5.1,3.42,.33)
 for k in range(8):box('d8bd9e',0,(k-3.5)*.484,6.98-abs(k-3.5)*.11,5.26,.51,.23)
 gate_detail()
 done('Gate')
def props():
 drum(stone,-.63,1.13,.3,.24,8)
 drum(dark,.45,2.27,.147,.092,8)
 for z in [.53,2.44,2.69,3.24]:drum(gold,z,.09,.18,n=8)
 drum('ffe585',2.66,.6,.21,.33,6)
 for v in ring(6,1,pi/6):tube(dark,v*.21+Z*2.66,v*.33+Z*3.26,.023,n=5)
 drum('24575f',3.26,.29,.458,.054,6)
 drum(gold,3.55,.15,.078,.02,6)
 done('Lantern')
 for x in [-1.4,1.4]:
  box(wood,x,0,.24,.18,.18,1.67)
  box('ae7654',x,0,1.08,.23,.23,.08)
 for z in [.35,.88]:box(alt(wood),0,0,z,2.73,.107,.16)
 beam('a56845',(-1.28,-.086,.23),(1.28,-.086,1.02),.08)
 done('Fence')
for lite in (True,False):
 for obj in list(bpy.data.objects):bpy.data.objects.remove(obj,do_unlink=True)
 for mesh in list(bpy.data.meshes):bpy.data.meshes.remove(mesh)
 R.seed(18)
 house();tower();mill();gate();props()
 bpy.ops.export_scene.gltf(filepath=root+'/dist/'+('town-lite.glb' if lite else 'town.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_animations=False)
for obj in bpy.context.scene.objects:
 if not obj.parent:
  obj.location.x={'House':0,'Tower':-12,'Windmill':13,'Gate':28,'Fence':-4,'Lantern':6}[obj.name]
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active
   v.shading.color_type='VERTEX'
   v.region_3d.view_distance=34
   v.region_3d.view_location=V((7,0,9))
   v.region_3d.view_rotation=V((-12,50,-12)).to_track_quat('-Z','Y')
   v.overlay.show_overlays=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.environ.get('TOWN_BLEND',root+'/Town.blend'),compress=True)

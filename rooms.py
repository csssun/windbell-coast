"""Three interiors. Run from Blender with blender -b -P rooms.py"""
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
amber='ffbd53';light='fff0b9';oak='995638';clay='c55736';aqua='3db3ae';wine='a33039';sage='87a93e';navy='283356'
def orb(c,p,r,s=1,n=8):
 for j in range(4):
  a=pi*(j/4-.5);b=a+pi/4
  tube(c,p+Z*r*s*sin(a),p+Z*r*s*sin(b),r*max(.02,cos(a)),r*max(.02,cos(b)),n)
def diamond(x,y,z,w,h,c):
 a=V((x,y,z))
 polygon(c,[a-X*w,a+Y*h,a+X*w,a-Y*h],Z)
def rug(c,d):
 box(dark,0,0,.003,3.77,6.71,.009)
 box(c,0,0,.009,3.71,6.66,.011)
 for s in [-1,1]:
  for j in [0,.24]:
   box(pale,s*(1.8-j),0,.016,.025,6.49-j*2,.004)
   box(pale,0,s*(3.24-j),.016,3.61-j*2,.026,.004)
  for i in range(-10,11):diamond(1.68*s,i*.29,.021,.081,.113,pale if i%2 else d)
  for i in range(-5,6):diamond(i*.29,3.12*s,.021,.106,.08,d if i%2 else pale)
  for i in range(-24,25):box(alt(pale),i*.076,3.39*s,.009,.057,.15+R.random()*.07,.015)
 for j in [-1,0,1]:
  for k,(r,col) in enumerate([(1,pale),(.92,d),(.72,gold),(.62,c),(.47,pale),(.4,d)]):
   diamond(0,j*1.93,.022+.001*k,r*.94,r*.96,col)
   diamond(0,j*1.93,.0224+.001*k,r*.26,r*1.1,col)
   diamond(0,j*1.93,.0226+.001*k,r*1.22,r*.21,col)
  for i in [-1,1]:
   for k in [-1,1]:
    diamond(1.05*i,j*1.93+.57*k,.024,.29,.28,d)
    diamond(1.05*i,j*1.93+.57*k,.025,.15,.15,gold)
def archwin(x,width,shade):
 y=-width
 tube('b5ebfa',(x,y,2.82),(x,y+.083,2.82),.88,n=24)
 box('c9f6fc',x,y+.045,1.99,1.76,.1,1.71)
 arch(wood,x,y+.125,2.82,.88,.15,.127,18)
 for k in range(-3,4):
  h=1.72+sqrt(.88**2-(k*.223)**2)
  box(pale,x+k*.223,y+.121,1.11+h*.5,.037,.061,h)
 for k in range(5):box(wood,x,y+.162,1.11+.427*k,1.79,.054,.045)
 for s in [-1,1]:
  box(wood,x+s*.936,y+.099,1.99,.127,.17,1.77)
  for j in range(7):
   v=s*(.017+j*.114)
   q=V((x+v,y+.23+(j%2)*.11,3.92))
   m=V((x+s*.79+v*.36,y+.31+(j%2)*.059,1.83))
   p=V((x+s*.62+v*.77,y+.35+(j%2)*.095,.82+R.random()*.09))
   col=tint(shade,1.05 if j%2 else .75)
   beam(col,q,m,.152,.061);beam(col,m,p,.116,.055)
  box(gold,x+s*.932,y+.38,1.83,.39,.17,.117)
  orb(gold,V((x+s*1.27,y+.31,3.96)),.095)
 box(oak,x,y+.19,1.08,2.27,.38,.129)
 tube(wood,(x-1.26,y+.31,3.96),(x+1.26,y+.31,3.96),.047)
def lightfixture(x,y,z,scale):
 side(0,x,y,z)
 tube(dark,(0,0,4.9-z),(0,0,.41*scale),.024,n=6)
 for q,h,r,t,c in [(-.45,.13,.065,.33,gold),(-.32,.62,.31,.31,'fff4aa'),(.3,.19,.36,.086,'b27837')]:
  drum(c,q*scale,h*scale,r*scale,t*scale,8)
 for a in ring(8,.31*scale,pi/8):
  tube(dark,a-Z*.32*scale,a+Z*.32*scale,.022,n=5)
 orb(amber,V((0,0,-.5*scale)),.073*scale,1.44,6)
 side(0)
def basket(x,y,z):
 drum('aa633b',z,.143,.17,.264,14,x,y)
 for j in range(4):
  r=.201+j*.023
  drum(alt('ecac55'),z+.037*j,.022,r,r,14,x,y)
 for j in range(13):
  angle=2.4*j;r=.18-.011*j
  p=V((x+sin(angle)*r,y+cos(angle)*r,z+.152+.013*j))
  orb(alt([wine,'79ab34','ffa521'][j%3]),p,.072,1,6)
  tube('569f2c',p+Z*.051,p+Z*.083+X*.043,.017,.003,5)
def common(k,shade,base,wall):
 side(0)
 box(dark,0,0,-.09,8.32,10.31,.11)
 box(oak,0,0,4.97,8.32,10.31,.14)
 for j in range(32):
  x=(j-15.5)*.25
  for i in range(5):
   box(alt('b9744b' if k!=1 else '986142'),x,(i-2)*2,-.038,.246,1.995,.076)
   for _ in range(4):
    yy=(i-2)*2+R.uniform(-.54,.54);xx=x+R.uniform(-.11,.11)
    polygon(alt('945533'),[V((xx,yy-.28,.001)),V((xx+.007,yy,.001)),V((xx,yy+.35,.001))],Z)
  box(alt(wood),x,0,4.87,.238,10.1,.1)
 for i in range(4):
  side(i*pi/2)
  w,y=(4,5) if i%2==0 else (5,4)
  box(wall,0,-y-.11,2.37,w*2+.28,.21,5)
  for j in range(4*w):box(alt(wood),j*.5-w+.25,-y+.021,.424,.493,.06,.85)
  for z,d,c in [(.11,.156,dark),(.84,.128,oak),(.926,.032,gold),(4.11,.172,wood),(4.42,.26,dark)]:box(c,0,-y+.067,z,w*2,.166,d)
  for j in [-1,1]:
   x=j*(w-.098)
   box(wood,x,-y+.08,2.37,.23,.23,4.77)
   beam(wood,(x,-y+.11,3.29),(x-j*1.11,-y+.11,4.38),.165)
  if i%2:
   for x in ([-2.37,2.37] if k==1 else [-1.73,1.73]):archwin(x,y,shade)
   for x in [-3.35,0,3.35]:box(wood,x,-y+.108,2.32,.24,.25,4.7)
  if i==2:
   archwin(-2.41,y,shade);archwin(2.41,y,shade)
   box(dark,0,-4.88,1.35,2.28,.22,2.8)
   arch(wood,0,-4.81,2.56,1.02,.25,.16)
   tube('a9e6f5',(0,-5,2.56),(0,-4.74,2.56),1.01,n=24)
   for j in range(10):box(alt(oak),(j-4.5)*.204,-4.72,1.26,.198,.143,2.54)
   for s in [-1,1]:
    for h in [.4,2.07]:box(dark,s*.617,-4.64,h,.8,.07,.131)
    orb(gold,V((s*.12,-4.57,1.11)),.093)
    box(wood,s*1.112,-4.76,1.31,.188,.25,2.65)
   for a in range(-3,4):beam(gold,(0,-4.68,2.55),(sin(a*.423),-4.68,2.55+cos(a*.423)),.048)
 side(0)
 for j in range(-2,3):
  box(wood,0,j*2.29,4.67,8,.241,.377)
  for s in [-1,1]:beam(wood,(s*3.89,j*2.29,3.71),(s*3.01,j*2.29,4.58),.176)
 lightfixture(0,0,3.79,1.14)
 for x in [-2.6,2.6]:
  for y in [-1.7,1.7]:lightfixture(x,y,3.24,.81)
 rug(shade,base)
 for j in [-1,1]:
  for i in range(32):
   xx=j*1.681;yy=(i-15.5)*.2
   tube(gold,(xx-.079,yy-.031,.022),(xx+.079,yy+.032,.022),.009,n=5)
   tube(pale,(xx-.079,yy+.031,.022),(xx+.079,yy-.032,.022),.009,n=5)
 for x in [-2.6,2.6]:
  for y in [-1.7,1.7]:
   for j in range(8):
    a=pi*j/4;xx=x+sin(a)*.217;yy=y+cos(a)*.217
    tube(amber,(xx,yy,2.994),(xx,yy,2.87),.009,n=4)
    orb(gold,V((xx,yy,2.86)),.031,1.68,5)
def table(x,y,w,d,h):
 box(dark,x,y,h-.13,w-.05,d-.054,.17)
 for i in range(5):box(alt(oak),x,y+(i-2)*d*.2,h-.043,w,d*.2-.009,.088)
 for s in [-1,1]:
  for t in [-1,1]:
   xx=x+s*(w*.5-.146);yy=y+t*(d*.5-.119)
   box(wood,xx,yy,h*.5,.123,.13,h-.07)
   box(dark,xx,yy,.109,.151,.161,.102)
def bottle(x,y,z,s,c):
 r=.086*s
 for a,b,u,v,col in [(0,.27,.95,1,c),(.27,.34,1,.39,c),(.34,.47,.39,.39,c),(.47,.515,.49,.49,pale),(.09,.185,1.02,1.02,light)]:
  drum(col,z+a*s,(b-a)*s,r*u,r*v,7,x,y)
def bread(x,y,z,s):
 drum(light,z,.04,.19*s,.266*s,14,x,y)
 orb('e18532',V((x,y,z+.094)),.192*s,.64)
 for i in [-1,0,1]:box('ffd688',x+i*.081*s,y,z+.094+.113*s-abs(i)*.017,.034,.137*s,.021)
def tavern():
 common(0,wine,'135369','f7d9a0')
 for x in [-2.72,2.72]:
  box(dark,x,-4.71,1.81,2.16,.34,3.46)
  for a in [-1,1]:box(wood,x+1.06*a,-4.58,1.81,.14,.51,3.56)
  for j in range(4):
   z=1.3+.66*j
   box(oak,x,-4.52,z,2.18,.47,.11)
   if j<3:
    for i in range(9):bottle(x+(i-4)*.216,-4.47,z+.061,R.uniform(.72,1.05),R.choice(['278662','ae4445','3a83a0']))
 # Wrought copper rising sun over an arched brick hearth
 bricks('ab533c',0,-4.72,0,3.13,.39,4.33,18,7)
 box(dark,0,-4.34,1.14,2.33,.121,2.4)
 tube(dark,(0,-4.51,2.27),(0,-4.27,2.27),1.12,n=24)
 arch('d69b65',0,-4.286,2.27,1.14,.25,.258,15)
 for s in [-1,1]:bricks('d69b65',s*1.264,-4.286,0,.283,.23,2.29,9,1)
 for j in range(19):
  x=R.uniform(-.9,.9)
  tube(R.choice(['ffba28','ff622b','ffea64']),(x,-4.12,.87),(x+.22,-4.18,R.uniform(1.48,2.19)),.201,.011,7)
 table(0,-3.567,7.48,.88,1.12)
 for i in range(34):box(alt(oak),(i-16.5)*.21,-3.202,.53,.2,.127,1.06)
 for h in [.17,.927]:box(wood,0,-3.092,h,7.43,.1,.132)
 for i in [-3,-2,-1,1,2,3]:
  bread(i,-3.51,1.12,1.31);bottle(i+.36,-3.72,1.12,1.12,'28876f')
 for s in [-1,1]:
  side(s*pi*.5)
  for x in [-1.71,1.71]:
   table(x,-3.05,1.53,1.22,.83)
   for a in [-1,1]:
    bread(x+.392*a,-3.02,.83,1.01)
    drum(wood,0,.44,.148,.11,8,x+1.11*a,-3)
    drum(oak,.44,.09,.31,.31,10,x+1.11*a,-3)
   bottle(x,-3.33,.83,1,'23868e')
   basket(x,-2.78,.83)
  for x in [-.35,.35]:
   drum(wood,0,.48,.29,.366,12,x,-3.39)
   drum(oak,.48,.48,.366,.29,12,x,-3.39)
   for h in [.16,.77]:drum(dark,h,.061,.34,.34,12,x,-3.39)
  basket(-.35,-3.39,.966)
  basket(.35,-3.39,.966)
 side(0)
 for x in [-.29,.29]:basket(x,-3.41,1.12)
 for x in [-.34,.34]:
  tube(dark,(x,-4.17,3.64),(x,-4.17,2.53),.024)
 drum('484353',1.96,.34,.31,.47,20,0,-4.161)
 drum('a15937',2.3,.083,.51,.51,20,0,-4.161)
 arch('7f5943',0,-4.161,2.33,.443,.05,.04,14)
 done('Inn')
def library(x,y,n):
 box(dark,x,y,1.88,2,.39,3.75)
 for s in [-1,1]:box(oak,x+s*1.047,y+.07,1.87,.133,.58,3.75)
 for i in range(7):
  h=.44+.514*i
  box(wood,x,y+.14,h,2.11,.57,.087)
  box(gold,x,y+.43,h,2.091,.023,.028)
  if i==6:break
  for j in range(n):
   p=x+(j-(n-1)*.5)*1.93/n
   c=alt(R.choice([wine,'286b65',clay,'346590','ae7143','6e4386','5e3937']))
   hh=R.uniform(.28,.43)
   box(c,p,y+.312,h+.043+hh*.5,1.87/n,.26,hh)
   for z in [.109,hh-.018]:box(pale,p,y+.445,h+z,1.74/n,.018,.021)
def armillary(x,y,z,r):
 v=V((x,y,z))
 orb(amber,v,r*.206,n=12)
 for j in range(4):
  u=(X*cos(j*1.03)+Z*sin(j*1.03))
  w=Y*cos(j*.81)+Z*sin(j*.81)
  w=u.cross(w).normalized()
  def at(a):return v+(u*cos(a)+w*sin(a))*r*(.54+.16*j)
  for i in range(30):tube(gold,at(i*pi/15),at((i+1)*pi/15),.022,n=6)
  orb([jade,'6f9aff',wine,light][j],at(j*2.14),r*.093)
 drum(oak,z-r*1.32,r*.31,r*.6,r*.29,16,x,y)
 tube(gold,v-Z*r*1.07,v,.051,n=10)
def archive():
 common(1,'2c517e',wine,'9e959b')
 for s in [-1,1]:library(s*2.654,-4.61,13)
 box(navy,0,-4.83,2.27,3,.232,3.56)
 for j in range(90):
  x=R.uniform(-1.44,1.44);z=R.uniform(.66,3.91)
  tube(alt(light),(x,-4.73,z),(x,-4.676,z),R.uniform(.008,.035),n=5)
 table(0,-3.95,3.17,1.6,.86)
 armillary(0,-3.932,1.954,.828)
 for s in [-1,1]:
  side(s*pi/2)
  library(0,-3.63,12)
  table(-1.97,-3,1.41,1.23,.9)
  armillary(-1.97,-3,1.61,.54)
  table(2.04,-3,1.61,1.28,.89)
  for j in range(6):
   box(alt(R.choice([wine,blue,wood])),2.37,-3.13,.931+.089*j,.43,.51,.088)
   box(pale,2.37,-2.876,.931+.089*j,.399,.02,.061)
  for j in range(6):tube(light,(1.59,-3.39,.96+.12*j),(1.59,-2.74,.96+.12*j),.06,n=9)
 side(0)
 for sign in [-1,1]:
  for i in range(2):
   x=sign*(1.16+.17*i);y=-3.77-.33*i
   drum(gold,.873,.053,.11,.145,12,x,y)
   drum(light,.926,.33+.14*i,.06,.06,12,x,y)
   orb(amber,V((x,y,1.316+.14*i)),.036,2)
  for i in range(27):
   x=sign*R.uniform(.81,1.41);z=R.uniform(2.04,3.67)
   orb(alt(pale),V((x,-4.622,z)),R.uniform(.021,.037),1.53)
 done('Archive')
def vase(x,y,z,s,c):
 for a,b,u,v,col in [(0,.17,.126,.204,c),(.17,.31,.204,.199,c),(.31,.46,.199,.09,c),(.46,.572,.09,.114,c),(.55,.59,.14,.14,gold),(.171,.207,.21,.21,pale)]:
  drum(col,z+a*s,(b-a)*s,u*s,v*s,10,x,y)
def bouquet(x,y,z,s):
 vase(x,y,z,s,R.choice([blue,wine,'d67b3a']))
 for j in range(10):
  p=V((x,y,z+.51*s));a=j*2.39
  q=p+s*V((sin(a)*.25,cos(a)*.25,R.uniform(.34,.69)))
  tube(sage,p,q,.018,n=5)
  tube(alt('53873e'),p.lerp(q,.44),q-Z*.21*s+V((sin(a),cos(a),0))*.19*s,.064*s,.005,5)
  for k in range(5):
   u=V((sin(k*1.256),cos(k*1.256),0))
   tube(['fc6063','ffcc65','fcf0e1'][j%3],q,q+u*.089*s+Z*.031*s,.031*s,.05*s,5)
  drum(gold,q.z,.05,.032,n=5,x=q.x,y=q.y)
def workshop():
 common(2,'168787',wine,'f5d2a2')
 for s in [-1,1]:
  box(oak,s*1.59,-3.82,1.74,.196,.212,3.46)
  beam(wood,(s*1.59,-3.84,1.33),(s*1.59,-3.18,0),.106)
  box(wood,s*1.59,-3.92,.111,.29,1.47,.19)
  orb(gold,V((s*1.59,-3.82,3.55)),.16)
  for z in [.5,1.27,2.04,2.81]:
   box(oak,s*2.71,-4.51,z,1.82,.71,.105)
   for j in [-1,0,1]:vase(s*2.71+.54*j,-4.44,z+.06,R.uniform(.72,1.14),R.choice([blue,clay,sage,wine,pale]))
 for z in [.64,3.25,1.31]:
  tube(oak,(-1.86,-3.82,z),(1.86,-3.82,z),.09,n=12)
 for x in range(-36,37):tube(pale,(x*.039,-3.82,3.25),(x*.039,-3.82,.65),.009,n=4)
 for row in range(18):
  for j in range(-13,14):
   k=abs(abs(j)-abs(row-9))
   c=[amber,wine,'277c77','539f96','fcdb8d','256c80'][min(5,k)]
   box(alt(c),j*.103,-3.74,.714+row*.107,.102,.035,.104)
 for s in [-1,1]:
  side(s*pi/2)
  for x in [-2.2,2.2,0]:
   table(x,-3.13,1.85,1.3,.856)
   bouquet(x-.28,-3.17,.86,1.24)
   for j in range(4):
    xx=x+.42+.21*(j%2);y=-2.93-.29*(j//2)
    drum(oak,.86,.44,.067,n=8,x=xx,y=y)
    for k in range(9):drum(alt([clay,blue,sage,wine][j]),.886+k*.038,.037,.098,n=9,x=xx,y=y)
  for x in [-3.74,3.74]:
   vase(x,-3.35,0,2.35,clay)
   for i in range(9):
    xx=x+R.uniform(-.151,.151)
    tube(alt([wine,blue,sage,gold][i%4]),(x,-3.35,1.24),(xx,-3.23+.03*i,2.11+R.uniform(-.31,.31)),.052,n=10)
 done('Workshop')
if __name__=="__main__":
 tavern();archive();workshop()
 bpy.ops.export_scene.gltf(filepath=root+'/dist/rooms.glb',export_format='GLB',export_vertex_color='ACTIVE',export_animations=False)

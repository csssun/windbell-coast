"""Walk-around guild facades. Call facade(region) followed by rooms.done()."""
from rooms import *
snow='f2faff'
bronze='b57436'
brass='fcd16b'
ink='352336'
teal='16677d'
N=(-1,1)
def panel(c,points,d=.04):
 a=list(map(V,points))
 shell(c,a,[v-Y*d for v in a])

def rosette(x,y,z,r,n=8,c=brass):
 for j in range(n):
  a=2*pi*j/n;u=V((sin(a),0,cos(a)))*r;v=V((u.z,0,-u.x))*.122;p=V((x,y,z))
  panel(c,[p,p+u*.32-v,p+u*(1 if not j%2 else .78),p+u*.32+v])
 tube(bronze,(x,y,z),(x,y+.05,z),r*.17,n=8)

def opening(x,y,z,r,h,door=False,frame=dark,lit='ffdd8a'):
 t=z+h
 fill=ink if door else lit
 box(fill,x,y+.026,z+h/2,2*r,.072,h)
 tube(fill,(x,y,t),(x,y+.071,t),r,n=20)
 arch(frame,x,y+.08,t,r,.154,.102)
 arch(bronze,x,y+.164,t,r,.037,.023)
 for s in N:box(frame,x+s*(r+.052),y+.087,z+h/2,.105,.151,h)
 box(frame,x,y+.106,z-.025,r*2+.34,.255,.09)
 if door:
  for j in range(-4,5):
   u=j*r*.22;l=h+sqrt(r*r-u*u)-.06
   box(alt('493038'),x+u,y+.079,z+l/2,.22*r-.009,.033,l)
  for s in N:
   for H in [.16,.78]:
    box(wood,x+s*r*.5,y+.12,z+H*h,r*.92,.064,.09)
   arch(brass,x+s*.13,y+.18,z+.55*h,.059,.037,.02,10,2*pi)
 else:
  for j in [-1,0,1]:
   u=j*r*.5;l=h+sqrt(r*r-u*u)
   box(frame,x+u,y+.1,z+l/2,.04,.046,l)
  for H in [.45,1]:box(frame,x,y+.116,z+H*h,2*r,.048,.041)
  for s in N:beam(frame,(x,y+.12,t),(x+s*r*.707,y+.12,t+r*.707),.033)

def pier(x,y,h,c=wood,r=.11):
 drum(c,-.16,h+.16,r,n=8,x=x,y=y)
 for z,Rd,l,k in [(.27,1.64,.29,stone),(.55,1.26,.074,bronze),(.63,1.12,.05,brass),(h-.28,1.22,.06,brass),(h-.21,1.47,.18,bronze)]:
  drum(k,z,l,Rd*r,n=8,x=x,y=y)

def lightbox(x,y,z,c=light):
 box(bronze,x,y-.17,z+.42,.062,.43,.072)
 drum(bronze,z+.2,.23,.02,n=5,x=x,y=y)
 for h,a,b,d,k in [(-.29,.031,.18,.11,bronze),(-.18,.159,.16,.35,c),(.17,.208,.052,.16,bronze)]:
  drum(k,z+h,d,a,b,6,x,y)
 for j in range(6):drum(dark,z-.19,.39,.013,n=4,x=x+.155*cos(j*pi/3),y=y+.155*sin(j*pi/3))

def banner(x,y,z,c,r=.26):
 beam(bronze,(x-r-.09,y,z),(x+r+.09,y,z),.052)
 for l,k in [(1,brass),(.87,c)]:
  b=r*l
  panel(k,[(x-b,y,z),(x+b,y,z),(x+b,y,z-3*b),(x,y,z-4*b),(x-b,y,z-3*b)],.021)
  y+=.025
 rosette(x,y,z-r*1.76,r*.8)

def core(c,trim,eave=2.83,w=3.36,d=2.21,rock=stone):
 bricks(rock,0,0,-.36,w*2+.17,d*2+.1,.9,3,13)
 box(c,0,0,.5*eave+.24,w*2,d*2,eave-.48)
 for h,k in [(.57,trim),(eave-.21,trim),(eave-.11,bronze)]:
  box(k,0,0,h,w*2+.18,d*2+.18,.117)
 for j in range(4):
  side(j*pi/2)
  a,b=(d,w) if j%2 else (w,d)
  for s in N:
   pier(s*(a-.035),b,eave,trim)
   if j:opening(a*.46*s,b,.89,.39,.83,frame=trim)
  if j:rosette(0,b+.13,1.82,.43)
 side(0)
 opening(0,d,.49,.702,1.38,True,trim)
 for s in N:
  pier(s*.93,d+.2,2.91,trim,.118)
  lightbox(s*1.07,d+.536,2.04)
 for j in range(4):
  y=d+.144+.31*j
  bricks(rock,0,y,-.21,2.31+.18*j,.31,.68-j*.116,1,5)
  box(trim,0,y,.475-j*.116,1.23,.337,.021)
  for s in N:box(brass,s*.532,y,.489-j*.116,.027,.339,.012)

def gable(x,y,w,d,eave,rise,c,trim,rows=8,cols=14,bend=.0,cap=None,face=None):
 # Overlapping tiles and exposed rafters on both sides.
 if face:
  panel(face,[(x-w,y+d,eave),(x+w,y+d,eave),(x,y+d,eave+rise)],d*2)
 for s in N:
  def roof(t,b):return V((x+w*s*t,b,eave+rise*(1-t-bend*t*(1-t))))
  for i in range(rows):
   p=roof(i/rows,y);q=roof((i+1)/rows,y)
   beam(trim,p-Z*.065,q-Z*.065,.119,d*2)
   for j in range(cols):
    off=Y*(d*((j+.5)*2/cols-1))
    beam(alt(c),p+off,q+off-Z*.035,.096,d*2/cols-.007)
   for t in N:
    u=Y*(d+.044)*t
    beam(trim,p+u-Z*.052,q+u-Z*.052,.16,.14)
    beam(cap or bronze,p+u+Z*.047,q+u+Z*.047,.075,.16)
  box(trim,x+s*w,y,eave-.105,.126,2*d+.17,.17)
  if cap:box(cap,x+s*w,y,eave,.181,2*d+.21,.09)
 box(cap or trim,x,y,eave+rise,.155,2*d+.28,.14)

def alpine():
 core('eadad1',wood)
 side(pi/2)
 gable(0,0,2.48,3.64,2.72,1.89,teal,wood,9,24,cap=snow,face=teal)
 side(0)
 for s in N:
  x=s*1.98
  gable(x,1.11,1.38,1.46,2.73,2.03,teal,wood,9,10,.16,snow,'426885')
  opening(x,2.57,2.83,.387,.32)
  rosette(x,2.72,3.97,.251,6)
  opening(x,2.21,.89,.497,.83)
  box(wood,x,2.746,2.75,1.05,.24,.16)
  for j in range(9):
   u=x+.114*(j-4)
   orb(alt(snow),V((u,2.76,2.84)),.089,.83,5)
   drum('acdeff',2.31+R.uniform(-.18,.16),.26,.002,.051,5,u,2.622)
  banner(s*1.43,2.43,2.48,teal,.231)
  box(wood,s*.46,2.23,4.02,.15,.2,1.25)
 gable(0,2.13,.774,.45,4.55,.45,teal,wood,3,4,cap=snow,face=wood)
 for h,r,t,l,c in [(3.62,.34,.316,.056,brass),(3.67,.293,.17,.356,bronze),(4,.213,.12,.084,brass),(4.08,.038,.038,.53,bronze)]:
  drum(c,h,l,r,t,16,0,2.32)
 orb(gold,V((0,2.32,3.601)),.065)
 gable(0,2.31,1.343,.54,2.68,.864,teal,wood,5,5,cap=snow,face=wood)
 rosette(0,2.923,3.01,.297,6)
 bricks('9c8c8c',-2.61,-.81,3.27,.51,.51,1.46,7,2)
 box(snow,-2.61,-.81,4.747,.6,.6,.12)

def dome(x,y,z,r,c):
 profile=[(0,.95),(.09,1),(.22,1.02),(.41,.974),(.59,.855),(.72,.66),(.81,.39),(.94,.16),(1,.072)]
 for (a,u),(b,v) in zip(profile,profile[1:]):
  drum(alt(c),z+r*a,(b-a)*r,r*u,r*v,24,x,y)
  for j in range(12):
   h=j*pi/6
   def p(t,w):return V((x,y,z))+r*V((w*sin(h),w*cos(h),t))
   beam(brass,p(a,u),p(b,v),.029*r)
 drum(gold,z+r,.296*r,.08*r,.002,8,x,y)
 for j in range(12):
  a=j*pi/6
  def edge(t,b):return V((x+r*1.025*sin(t),y+r*1.025*cos(t),z+r*b))
  for s in N:beam(brass,edge(a,.34),edge(a+s*pi/12,.05),.04*r)

def sun():
 sand='deab7b';lime='ffdaa1'
 core(sand,bronze,3,rock='d1a58a')
 box(lime,0,0,2.91,6.98,4.72,.21)
 box(teal,0,0,3.06,6.77,4.56,.094)
 box(lime,0,0,3.16,6.85,4.64,.1)
 dome(0,0,3.23,1.34,'158790')
 tube(gold,(-.74,-1.66,4.06),(-.74,-1.52,4.06),.886,n=32)
 arch(bronze,-.74,-1.48,4.06,.93,.12,.07,32,2*pi)
 for i in range(28):
  p=V((-.74,-1.58,4.06));a=i*pi/14;d=V((sin(a),0,cos(a)))
  tube(amber,p+d*.834,p+d*(1.31 if i%2 else 1.58),.086,.003,5)
 for s in N:
  for t in N:
   x=3.09*s;y=1.93*t
   drum(lime,3.21,.52,.156,n=8,x=x,y=y)
   for h in [3.7,4.1]:drum(sand,h,.09,.254,n=8,x=x,y=y)
   for j in range(6):drum(bronze,3.79,.32,.029,n=5,x=x+.136*cos(j*pi/3),y=y+.136*sin(j*pi/3))
   dome(x,y,4.18,.247,teal)
  for h in [.35,2.77,3.19]:box(lime,s*1.17,2.456,h,.656,.59,.194)
  bricks(sand,s*1.17,2.39,.41,.421,.378,2.36,8,1)
  opening(2.387*s,2.21,.82,.437,1,frame=bronze,lit='5ab4bb')
  banner(s*1.716,2.56,3.24,teal,.36)
  for k in range(8):
   a=k*pi/16;b=(k+1)*pi/16
   def loc(t):return V((s*(.9*cos(t)),2.512,1.88+.917*sin(t)+.315*(1-cos(t))))
   beam(lime,loc(a),loc(b),.127)
  for j in range(6):
   def p(k):return V((s*(1.886+.311*k),2.47,2.72-.446*sin(k*pi/6)-.156*k/6))
   beam(alt(plaster),p(j),p(j+1),.05,.796)
   if j in (1,3,5):drum(brass,p(j).z-.162,.163,.038,n=6,x=p(j).x,y=2.828)
  pier(s*3.681,2.68,2.71)
 rosette(0,2.652,2.59,.256)

def petal(phi,base,start,width,length,h,lift,c,steps=9):
 """Curled, cupped petals whose longitudinal veins follow the arc."""
 axis=V((sin(phi),cos(phi),0));cross=V((cos(phi),-sin(phi),0))
 def f(j,k):
  t=j/steps;u=k/3;w=width*(.032+sin(t*pi)**.72)
  return axis*(start+t*length)+cross*u*w+Z*(base+h*sin(t*pi*.91)+lift*t**3+.21*u*u*w)
 for j in range(steps):
  for k in range(-3,3):
   a=[f(j,k),f(j+1,k),f(j+1,k+1),f(j,k+1)]
   shell(tint(c,1-.067*abs(k+.5)+.13*j/steps),a,[v-Z*.034 for v in a])
  for k in [-3,0,3]:
   beam(brass if k else pale,f(j,k),f(j+1,k),.027 if k else .017)

def lotus():
 rose='db6e9c'
 core('804550',teal,2.72,w=3.21)
 box(teal,0,0,2.73,6.94,4.71,.26)
 box(brass,0,0,2.88,6.93,4.69,.053)
 for s in N:
  banner(1.914*s,2.56,2.684,'af4165',.329)
  for j in [1.49,2.44,2.911]:
   box(light,j*s,2.253,1.648,.34,.036,1.668)
   for d in [-.16,.16]:box(wood,j*s+d,2.295,1.648,.034,.06,1.668)
   for h in [.9,1.19,2.031,2.41]:box(wood,j*s,2.309,h,.36,.059,.033)
  for j in [1.31,3.18]:
   pier(j*s,2.397,2.79,teal,.101)
  orb('ffb98e',V((s*1.07,2.744,2.051)),.217,1.17,12)
  for i in range(7):
   def p(t):return V((s*(1.37+t),2.562,2.905-.24*sin(t*pi/2.461)+.362*(t/2.461)**4))
   a=p(i*.35);b=p((i+1)*.35)
   beam(rose,a-Y*.539,b-Y*.539,.129,1.112)
   beam(teal,a-Z*.07,b-Z*.07,.112)
   beam(brass,a+Z*.072,b+Z*.072,.036)
  pier(s*3.685,2.333,3,teal)
  banner(s*3.632,2.556,2.879,rose,.173)
 for j in range(8):
  a=pi/4*j+pi/8
  petal(a,2.836,.169,1.037,2.349+.99*sin(a)**2,.518,.567,rose,6)
 for j in range(6):petal(j*pi/3+pi/6,2.894,.019,.84,1.876,.61,1.142,'f394bd',6)
 for j in range(4):petal(j*pi/2+pi/4,2.888,.25,1.036,2.02,.62,.964,'fba3cd',6)
 dome(0,0,2.999,1.196,'bf4972')
 gable(0,2.47,1.557,.307,2.738,.508,rose,teal,7,4,.64,brass,teal)
 rosette(0,2.887,2.796,.222)

def tiled(x,w,c):
 side(pi/2,x,0)
 gable(0,0,2.536,w,2.62,1.47,c,wood,8,16,.56,bronze,wood)
 for s in N:
  for j in range(17):
   def row(t):return V((t*s*2.536,(j/8-1)*w,2.684+1.47*(1-t-.56*t*(1-t))))
   for k in range(4):beam(alt(c),row(k/4),row((k+1)/4),.075)
 side(0)
 gable(0,1.17,1.445,1.52,2.751,1.766,c,wood,7,9,.63,bronze,wood)
 for s in N:
  for j in range(4):
   a=j*pi/6;b=(j+1)*pi/6
   def up(t):return V((s*(1.438+.165*sin(t)),2.711,2.72+.211*(1-cos(t))))
   beam(bronze,up(a),up(b),.082)
  banner(s*1.721,2.469,2.529,c,.333)
 rosette(0,2.77,3.346,.369)
 rosette(0,2.857,4.471,.175,4)

def kiln():
 coal='534458'
 core('6c3d32',dark,2.684,2.189)
 tiled(-.139,2.449,'df5925')
 beam(wood,(-3.722,2.63,2.597),(-2.057,2.63,3.013),.154,.411)
 beam(clay,(-3.722,.23,2.641),(-2.057,.23,3.064),.135,4.789)
 for a in [-1.92,.64,2.49]:pier(-3.563,a,2.66)
 for xx in [-3.514,-2.288]:box(wood,xx,1.889,1.11,.108,.121,2.391)
 for k in range(4):
  h=.415+k*.506
  box(oak,-2.909,2.088,h,1.319,.567,.088)
  for l in range(3):
   vase(-2.909+.39*(l-1),2.118,h+.041,.69,alt([jade,glaze,clay][(k+l)%3]))
 x=2.874
 for j in range(15):
  z=.301*j-.135
  r=1.024-.68*max(0,(j-4)/10)
  drum(alt(coal),z,.294,r,n=12,x=x,y=1.47)
 for h in [4.327,4.564]:drum(coal,h,.141,.44,n=12,x=x,y=1.47)
 drum(ink,4.44,.121,.37,n=12,x=x,y=1.47)
 box(coal,x,2.308,1.13,1.654,.433,1.87)
 for c,r,y in [('b6381f',.617,2.62),('ff7b09',.48,2.682),('ffe390',.302,2.718)]:
  box(c,x,y,.933,r*2,.043,.831)
  tube(c,(x,y,1.342),(x,y+.028,1.342),r,n=18)
 arch('93605a',x,2.736,1.342,.628,.256,.245)
 for s in N:bricks('93605a',x+s*.744,2.736,.542,.244,.226,.807,4,1)
 bricks(coal,x,2.731,-.169,1.877,.526,.846,4,5)
 for j in range(13):
  p=V((x+.076*(j-6),2.789,.702))
  tube(alt([red,gold,light][j%3]),p,p+Z*R.uniform(.188,.81)+X*.066,.106,.003,5)
 rosette(x,2.442,2.33,.211,6)

glaze='4279a3'
def gem(p,h,r):
 q=p+V((.114,.01,h*.72));apex=q+Z*h*.28
 for j in range(6):
  def v(k):return V((r*cos(k*pi/3),r*sin(k*pi/3),0))
  u=v(j);w=v(j+1)
  polygon(alt(['6934de','9141ed','ba6cff'][j%3]),[p+u*.75,p+w*.75,q+w,q+u],u+w)
  polygon(alt('d693ff'),[q+u,q+w,apex],u+w+Z*.222)
 for k in range(3):
  def loc(a):return p+V((.06+(r+.127)*sin(a),(r+.127)*cos(a),h*.579+.176*sin(a)+.052*k))
  for i in range(18):beam(brass,loc(i*pi/9),loc((i+1)*pi/9),.014)

def crystal():
 violet='674298'
 core('544474',navy,2.724)
 for x in [-2.132,0,2.132]:
  gem(V((x,-.47,2.388)),3.56 if not x else 2.902,.74 if not x else .48)
 for j in range(3):
  for s in N:
   for k in range(5):
    def p(t):return V((s*(1.61+.432*t),1.713-j*1.721,2.751+.282*(j==0)-.117*t+.042*t*t))
    beam(violet,p(k),p(k+1),.107,1.733)
    beam(brass,p(k)+Y*.873,p(k+1)+Y*.873,.054)
 dome(0,0,2.542,1.827,violet)
 for s in N:
  for y in [-2.298,2.481]:
   pier(s*3.531,y,3.381,bronze,.094)
   for j,r in enumerate([.19,.131,.071]):drum(gold,3.132+j*.082,.082,r,n=8,x=s*3.531,y=y)
   for k in range(4):
    a=k*pi/2
    gemlet=V((s*3.531+.135*cos(a),y+.135*sin(a),.343))
    tube(alt('d498ff'),gemlet,gemlet+Z*.42,.077,.001,5)
  opening(2.557*s,2.21,.787,.51,1,frame=bronze,lit='c480ff')
  banner(1.52*s,2.477,2.834,violet,.337)
  for k in range(5):
   def archpoint(t):return V((s*(1.193-.036*t*t-.058*t),2.683,1.97+.481*t-.03*t*t))
   beam(bronze,archpoint(k),archpoint(k+1),.176,.22)
   beam(gold,archpoint(k)+Y*.126,archpoint(k+1)+Y*.126,.054)
   h=archpoint(k);t=archpoint(k+1)
   panel('674594',[h,t,V((t.x,2.683,t.z-.15)),V((h.x,2.683,h.z-.15))],1.422)
 rosette(0,2.824,3.025,.364)

def kite():
 core('ffcd9b',wood)
 tiled(0,3.707,'c82728')
 for s in N:
  opening(2.51*s,2.21,.813,.512,.943,frame=wood)
  for j in range(3):
   def f(k):return V(((3.117+.189*k)*s,0,2.852+.044*k*k))
   beam(red,f(j),f(j+1),.086,5.194)
   beam(bronze,f(j)+Y*2.6,f(j+1)+Y*2.6,.106)
  beam(wood,(s*3.384,2.332,1.881),(3.644*s,2.296,2.948),.112)
  for k in range(6):
   u=s*(1.9+k*.219)
   box(alt(red),u,2.419,2.321,.185,.339,.099)
  banner(s*.609,2.689,2.694,wine,.227)
 for k in range(3):
   z=1.006+.481*k
   tube(wood,(-3.348,2.765,z),(-2.087,2.765,z),.039,n=8)
   for x in [-3.187,-2.797,-2.407]:
    tube(alt([gold,red,wine][k]),(x-.127,2.765,z),(x+.127,2.765,z),.159,n=12)
    for t in N:tube(oak,(x+.136*t,2.765,z),(x+.176*t,2.765,z),.192,n=10)
 for x in [-3.36,-2.045]:
  box(wood,x,2.765,1.117,.076,.131,2.28)
  box(wood,x,2.765,.137,.134,.407,.117)
 panel(wine,[(0,2.839,4.134),(.473,2.839,3.631),(0,2.839,3.031),(-.473,2.839,3.631)])
 for s in N:
  for t in [4.134,3.031]:beam(brass,(0,2.869,t),(.473*s,2.869,3.631),.033)
 rosette(0,2.889,3.622,.364)
 beam(brass,(0,2.888,3.031),(0,2.888,2.868),.023)
 drum(red,2.707,.174,.059,.021,6,0,2.888)

def coral():
 sea='247e77'
 core('b67461',oak,2.552,w=2.996,d=2.033)
 for s in N:
  opening(2.115*s,2.033,.846,.481,.74,frame=wood,lit='4da9a6')
  banner(s*1.392,2.287,2.288,'ca6469',.254)
  for t in N:
   x=2.279*s;y=t*.79
   p=V((x,y,2.748))
   for j in range(5):
    q=p+V((R.uniform(-.104,.116),0,.39))
    tube(alt('e65359'),p,q,.117-.014*j,.107-.014*j,6)
    if j>0:
     k=(-1)**j*s;u=q+V((.228*k,.039,.144));v=u+V((.166*k,.053,.361))
     tube('ff7268',q,u,.064,.057,6);tube('ff7364',u,v,.059,.029,6)
     orb('ff908f',v,.044,n=5)
    p=q
 # Two courses of bundled reeds on an elliptical cone.
 for h,r,t,H in [(2.435,3.746,1.376,1.152),(3.377,1.914,.116,1.383)]:
  for j in range(64):
   def v(a,u,b):return V((u*sin(a*pi/32),u*.744*cos(a*pi/32),b))
   l=h+R.uniform(-.086,.075)
   a=[v(j,r,l),v(j+1.04,r,l),v(j+1.04,t,h+H),v(j,t,h+H)]
   shell(alt(sea),a,[q-Z*.127 for q in a])
   for k in range(3):
    p=v(j+k/3,r,l-.071)
    tube(alt('43977e'),p,v(j+k/3,r*.87,l+.309),.041,.045,4)
 for j in range(21):
  a=(j-10)*pi/20
  orb('fff2d6',V((2.17*sin(a),1.651*cos(a),3.393-.153*abs(sin(2*a)))),.114 if not j%5 else .057,n=6)
 for j in range(-6,7):
  p=V((0,2.755,2.635))
  q=p+V((sin(j*.231),-.132,cos(j*.231)))*.759
  tube(alt('ffa19e'),p,q,.029,.113,7)
  orb(plaster,q,.118,n=6)
 orb('ffebde',V((0,2.912,2.723)),.224,n=12)

def sails():
 sail='385197'
 core('ecd4b8',wood,2.664,w=3.205)
 side(pi/2)
 gable(0,0,2.483,3.491,2.641,1.481,sail,wood,9,18,-.269,pale,wood)
 side(0)
 outline=[(0,4.975),(.816,4.653),(1.311,4.011),(1.652,2.772),(1.81,2.604)]
 for s in N:
  for k in range(4):
   def p(j):return V((s*outline[j][0],2.552,outline[j][1]))
   u=p(k);v=p(k+1)
   panel(alt(plaster),[u,v,V((v.x,2.552,2.554)),V((u.x,2.552,2.554))],1.843)
   beam(sail,u-Y*.771,v-Y*.771,.102,1.94)
   beam(wood,u+Y*.204,v+Y*.204,.146)
   beam(pale,u+Y*.281+Z*.056,v+Y*.281+Z*.056,.044)
  opening(2.183*s,2.205,.821,.471,.85,frame=wood)
  opening(.421*s,2.552,3.057,.312,.582,lit=glass)
  banner(1.336*s,2.753,2.633,sail,.29)
  for j in range(6):
   def edge(t):return V((s*(1.789+.313*t),2.516,2.636-.416*sin(t*pi/6)-.312*t/6))
   beam(alt(plaster),edge(j),edge(j+1),.04,.844)
  pier(3.639*s,2.746,2.398)
  for x in [1.073,1.227]:box(wood,s*x,2.59,3.312,.108,.133,1.432)
 box(wood,0,2.62,2.81,2.744,.32,.327)
 box(sail,0,2.631,2.76,1.896,.347,.216)
 for j in range(27):
  p=V(((j-13)*.084,2.795,3.03))
  orb(alt(leafgreen),p,.109,1,5)
  orb(alt(light),p+V((0,.057,R.uniform(-.051,.113))),.069,1,5)
 rosette(0,2.757,4.288,.337)
 arch(gold,0,2.756,4.288,.234,.047,.032,20,2*pi)
 # A timber tower and four independently framed fabric vanes.
 x=-2.552;y=.59
 drum('e8c9ac',2.991,2.328,.842,.473,12,x,y)
 for h,r in [(3.94,.904),(4.386,.711),(5.189,.588)]:drum(wood,h,.108,r,n=12,x=x,y=y)
 for j in range(8):
  a=j*pi/4
  beam(wood,(x+.712*sin(a),y+.712*cos(a),3.648),(x+.495*sin(a),y+.495*cos(a),5.32),.066)
 drum(sail,5.265,.707,.723,.028,12,x,y)
 center=V((x,1.629,5.039))
 tube(wood,center,center-Y,.135,n=10)
 for j in range(4):
  t=(j+.5)*pi/2
  d=V((cos(t),0,sin(t)))
  q=V((-sin(t),0,cos(t)))
  u=center+d*.369
  v=center+d*1.423
  panel('fff9d8',[u-q*.063,v-q*.229,v+q*.229,u+q*.063],.027)
  beam(oak,center,v,.054)
  for s in N:beam(wood,u+q*.063*s,v+q*.229*s,.037)
  for k in range(5):
   p=u.lerp(v,k/4)+Y*.018
   beam(bronze,p-q*(.068+.041*k),p+q*(.068+.041*k),.019)
 tube(brass,center,center+Y*.17,.133,.078,10)
leafgreen='799b4d'

def facade(i):
 """Append the region's exterior to the current room mesh."""
 state=R.getstate()
 try:
  R.seed(2061+i)
  side(0)
  (alpine,sun,lotus,kite,kiln,crystal,sails,coral)[i]()
 finally:
  side(0)
  R.setstate(state)

"""Blender gallery interiors. Coordinates follow rooms.py, with the exit on +Y."""
from rooms import *

# Primary enamel, shadow, accent, plaster, timber, floor and stained glass.
schemes = [
 ('217396','163955','95deff','d8c9b3','7b4e39','b48462','b8e3ff'),
 ('168877','164957','f8df87','edb674','a05635','e3af73','fff6ca'),
 ('147773','193959','ff9acc','6aa797','764643','926851','6de9c7'),
 ('c1392b','652834','fdb941','ffe6b7','863533','bc6940','ffbf64'),
 ('b34324','463137','ffad37','674e4e','673933','90584d','ff6b27'),
 ('664494','262452','ce98ff','52568f','53406c','736290','c69bff'),
 ('4385a4','234169','fff8cd','e6dbbd','84513f','c69066','97ddff'),
 ('129997','225676','ff8b70','f4d9b1','88644a','e3b87c','6de6ec')
]
brass='edb959'
ivory='fff6d6'

def motif(x,y,z,r,c,sides=8,slender=.29):
    # Radially ridged rosette with real facets, viewed from +Y.
    p=V((x,y,z))
    q=p+Y*r*.17
    def point(j):
        a=pi*j/sides
        return p+(X*sin(a)+Z*cos(a))*r*(slender if j%2 else 1)
    for j in range(2*sides):
        polygon(tint(c,1 if j%2 else .69),[point(j),point(j+1),q],Y)

def fringe(x,y,z,w,h,c,b,n):
    box(b,x,y,z,w,.044,h)
    box(c,x,y+.025,z,w-.07,.03,h-.085)
    for t in [-1,1]:
        box(b,x+t*(w*.5-.104),y+.049,z,.016,.016,h-.21)
    motif(x,y+.055,z,w*.35,b,n)
    for d in [-.37,0,.37]:
        drum(b,z-h*.5-.15,.16,.04,.01,5,x+d*w,y)

def counter(i,s,t):
    c,d,a,_,timber,_,_=schemes[i]
    x=s*3.55;y=t*1.6
    box(timber,x,y,.44,1.52,1.15,.72)
    box(d,x,y,.14,1.62,1.21,.14)
    box(brass,x,y,.766,1.67,1.255,.033)
    for j in range(5):
        box(alt(timber),x,y+(j-2)*.256,.83,1.7,.254,.1)
    for r in [-1,1]:
        for u in [-1,1]:
            xx=x+r*.729;yy=y+u*.524
            box(d,xx,yy,.385,.132,.131,.77)
            box(brass,xx,yy,.128,.155,.15,.042)
    for k in [0,1]:
        for h in [.315,.577]:
            yy=y+.48*(k-.5)
            box(d,x-s*.774,yy,h,.08,.44,.235)
            box(c,x-s*.819,yy,h,.02,.365,.18)
            tube(brass,(x-s*.821,yy,h),(x-s*.875,yy,h),.036,.049,7)
    fringe(x,y+.594,.45,.76,.51,c,brass,6 if not i else 4)
    box(brass,x,y-.59,.46,1.29,.053,.423)
    box(d,x,y-.625,.46,1.26,.026,.38)

def lantern(i,x,y,z,r):
    c,d,a,_,w,_,_=schemes[i]
    drum(d,z+.29,5.5-z-.29,.022,n=6,x=x,y=y)
    if i in (2,3,7):
        orb(a,V((x,y,z)),r,1.33,10)
        for h in [-1,1]:
            drum(brass,z+h*r*1.15,.065,.126,n=8,x=x,y=y)
        drum(brass,z-r*1.21-.23,.23,.046,.017,6,x,y)
    else:
        for h,l,r0,r1,col in [(-.335,.085,.09,.236,brass),(-.25,.49,.212,.228,'ffe893'),(.24,.12,.284,.107,brass)]:
            drum(col,z+h,l,r0,r1,6,x,y)
        for p in ring(6,.221,pi/6):
            tube(d,V((x,y,z-.25))+p,V((x,y,z+.24))+p,.022,n=4)
        drum(brass,z-.49,.16,.046,.015,6,x,y)

def bay(i,x,y):
    c,d,a,_,w,_,l=schemes[i]
    tube(l,(x,y,2.74),(x,y+.076,2.74),.89,n=20)
    box(l,x,y+.039,1.93,1.78,.08,1.65)
    arch(w,x,y+.13,2.74,.89,.192,.148,12)
    arch(brass,x,y+.209,2.74,.859,.068,.042,12)
    for j in range(-2,3):
        box(w,x+.29*j,y+.115,1.93,.045,.07,1.64)
    for h in [1.11,1.65,2.19,2.74]:
        box(w,x,y+.138,h,1.84,.111,.047)
    for j in range(-2,3):
        ang=j*pi/6
        beam(w,(x,y+.154,2.74),(x+sin(ang)*.88,y+.154,2.74+cos(ang)*.88),.044)
    for t in [-1,1]:
        box(w,x+t*.96,y+.13,1.93,.155,.19,1.7)
    box(w,x,y+.18,1.065,2.2,.39,.127)
    motif(x,y+.217,2.74,.226,brass,6)

def shelves(i,x,y):
    c,d,a,_,w,_,l=schemes[i]
    for j in [-1,1]:
        box(w,x+j*.94,y+.27,1.72,.1,.5,3.4)
    for j in range(5):
        h=.37+.717*j
        box(w,x,y+.32,h,1.92,.61,.09)
        box(brass,x,y+.635,h,1.91,.022,.019)
        if j==4:break
        if (i+j)%3:
            for m in range(9):
                height=R.uniform(.39,.62)
                xx=x+.193*(m-4)
                box(alt([a,w,c,d][(j+m)%4]),xx,y+.335,h+.045+height/2,.182,.406,height)
                box(brass,xx,y+.548,h+.147,.177,.029,.022)
        else:
            for m in [-1,0,1]:
                xx=x+.54*m
                for dz,dh,r,u,col in [(0,.29,.116,.22,c),(.29,.14,.22,.09,a),(.43,.09,.09,.113,brass)]:
                    drum(col,h+.045+dz,dh,r,u,7,xx,y+.325)

def envelope(i):
    c,d,a,wall,w,floor,lit=schemes[i]
    box(w,0,0,-.116,12.3,11,.16)
    box(d,0,0,5.6,12.3,11,.22)
    tile=i in (1,4,5)
    rows,cols=(13,14) if tile else (5,32)
    for j in range(rows):
        for k in range(cols):
            x=12*((k+.5)/cols-.5);y=10.8*((j+.5)/rows-.5)
            box(alt(floor),x,y,-.037,12/cols-.008,10.8/rows-.008,.074)
            if tile and (j+k)%2==0:diamond(x,y,.001,.076,.079,d)
    if i in (2,5,7):
        for j,(r,col) in enumerate([(2.4,brass),(2.31,d),(2.24,c),(1.92,brass),(1.84,d)]):
            drum(col,.002+j*.003,.003,r,n=48)
        for m in range([0,0,10,0,0,12,0,8][i]):
            angle=m*2*pi/[1,1,10,1,1,12,1,8][i]
            side(angle)
            diamond(0,.897,.018,.251,.779,brass)
            diamond(0,.897,.019,.194,.626,a)
            diamond(0,2.075,.021,.127,.132,light)
        side(0)
    elif i in (1,6):
        box(c if i==6 else '73346a',0,.61,.006,2.43,8.91,.012)
        for j in [-1,1]:
            for u in [1.067,1.14]:
                box(brass,j*u,.61,.014,.024,8.91,.005)
        for t in [-2,0,2,4]:
            for k in range(8):
                side(k*pi/4,0,t)
                diamond(0,.45,.018,.133,.451,brass)
                diamond(0,.45,.019,.064,.304,ivory)
        side(0)
    else:
        rug(c,d)
    for j in range(4):
        side(j*pi/2)
        width=5.4 if j%2 else 6
        y=-6 if j%2 else -5.4
        box(wall,0,y-.073,2.74,width*2+.11,.146,5.54)
        box(d,0,y+.037,.44,width*2,.09,.85)
        for z,h,col in [(.093,.184,w),(.835,.109,w),(.92,.039,brass),(4.11,.194,w),(4.264,.044,brass),(5.12,.28,w)]:
            box(col,0,y+.112,z,width*2,.211,h)
        for s in [-1,1]:
            for u in [width-.24,2.57]:
                x=u*s
                box(w,x,y+.164,2.73,.31,.32,5.46)
                for h,r,col in [(.31,.46,d),(.56,.402,brass),(3.99,.384,brass),(4.28,.414,w)]:
                    box(col,x,y+.164,h,r,r,.145)
                beam(w,(x,y+.149,3.65),(x-s*1.32,y+.149,5.16),.175,.308)
            if j%2:
                shelves(i,s*3.99,y)
                bay(i,s*1.28,y)
            else:
                bay(i,s*4.16,y)
                fringe(s*2.533,y+.344,2.702,1.01,2.355,c,brass,[6,12,5,4,4,6,8,5][i])
        if j==2:
            box(d,0,y+.149,1.72,2.44,.26,3.44)
            for m in range(10):box(alt(w),(m-4.5)*.211,y+.315,1.63,.199,.122,3.22)
            for s in [-1,1]:
                for h in [.53,2.71]:box(d,s*.54,y+.402,h,.997,.064,.141)
                tube(brass,(s*.166,y+.39,1.42),(s*.166,y+.532,1.42),.078,n=8)
            motif(0,y+.425,2.33,.451,brass,8)
    side(0)
    for y in [-4.1,-1.8,1.8,4.1]:
        box(w,0,y,5.188,12,.233,.363)
        for s in [-1,1]:
            beam(w,(s*5.89,y,3.59),(s*4.05,y,5.18),.266)
            box(brass,s*4.07,y,5.18,.12,.29,.435)
    for s in [-1,1]:
        for t in [-1,1]:
            counter(i,s,t)
            lantern(i,s*3.55,t*1.8,3.24,.28)

def ellipse(x,y,z,w,d,h,colour,n=28):
    pts=[V((x+p.x*w,y+p.y*d,z)) for p in ring(n,1)]
    shell(colour,pts,[p+Z*h for p in pts])

def spark(p,r,h,col):
    marks=[p+q+Z*h*.681 for q in ring(6,r)]
    for i in range(6):
        polygon(tint(col,.66+(i%3)*.22),[p+(marks[i-1]-p-Z*h*.681)*.48,p+(marks[i]-p-Z*h*.681)*.48,marks[i],marks[i-1]],marks[i]-p-Z*h*.681)
        polygon(alt(col),[marks[i-1],marks[i],p+Z*h],marks[i]-p)

def pedestal(x,y,z,r,h,c):
    for lo,dh,a,b,col in [(0,.11,1,1,brass),(.11,.13,.99,.73,c),(.24,.5,.73,.65,c),(.74,.13,.65,.91,brass),(.87,.13,.99,.99,c)]:
        drum(col,z+h*lo,dh*h,a*r,b*r,12,x,y)

def exhibit(i):
    c,d,a,wall,w,floor,lit=schemes[i]
    y=-3.89
    for r,depth,h,height,col in [(2.42,1.057,.026,.185,w),(2.38,1.04,.211,.049,brass),
                              (2.31,1.013,.26,.084,d),(2.04,.887,.344,.016,brass),
                              (1.94,.849,.36,.019,c)]:
        ellipse(0,y,h,r,depth,height,col)
    for s in [-1,1]:
        for t in [0,1]:
            x=s*(1.07+1.04*t);yy=y-.87+.42*t
            drum(brass,.258,.844,.063,.043,8,x,yy)
            for h,rad in [(.34,.122),(.47,.091),(1,.083)]:
                drum(w,h,.074,rad,n=8,x=x,y=yy)
            orb(brass,V((x,yy,1.119)),.092,n=6)
        for j in range(10):
            def cord(f):
                return (s*(1.07+1.04*f),y-.87+.42*f,1.025-.274*sin(f*pi))
            tube(c,cord(j*.1),cord((j+1)*.1),.043,n=5)
    fringe(0,y-1.07,.327,.953,.402,c,brass,6)

def chime(x,y,z,r):
    for level,d,a,b,col in [(0,.1,.94,.94,brass),(.1,.27,.89,.671,'b8742d'),(.37,.89,.669,.55,brass),(1.26,.23,.55,.17,'b8742d')]:
        drum(col,z+r*level,r*d,r*a,r*b,12,x,y)
    orb(brass,V((x,y,z-.034)),r*.191,n=6)

def frost():
    exhibit(0);swags(0)
    # Raised enamel escutcheon and timber reliquary.
    y=-3.82
    for j in range(3):
        cx=V((0,y+.06*j,1.91));r=1.08-.079*j
        pts=[cx+X*r*x+Z*r*z for x,z in [(0,1.21),(.98,.84),(.84,-.29),(.58,-.79),(0,-1.31),(-.58,-.79),(-.84,-.29),(-.98,.84)]]
        shell([navy,brass,'245576'][j],pts,[p+Y*.059 for p in pts])
    motif(0,y+.2,1.91,.815,brass,12,.245)
    motif(0,y+.332,1.91,.532,'9adcff',6,.414)
    orb(light,V((0,y+.413,1.91)),.094)
    for j in range(19):
        x=(j-9)*.18
        spark(V((x,-3.43,.384)),.115+.071*(j%2),.52+abs(x)**2*.452+.29*sin(j*2.33),'9ce4ff')
    for j in range(3):
        ellipse(0,y,3.51+j*.143,1.96-.198*j,.611,.05,brass)
    for j in range(9):
        x=(j-4)*.439
        beam(brass,(x,y,3.562),(x*.213,y,4.563),.04)
        drum(brass,3.139,.412,.014,n=5,x=x,y=y+.46)
        chime(x,y+.46,2.945,.132)
    for s in [-1,1]:
        box(wood,s*4.18,-4.11,1.047,1.959,.872,.175)
        for t in [-1,1]:
            box(dark,s*4.18+t*.808,-4.11,.51,.138,.62,1.029)
            box(oak,s*4.18+t*.808,-4.11,1.893,.11,.119,1.68)
        box(oak,s*4.18,-4.11,2.717,1.971,.181,.147)
        for j in range(3):
            x=s*4.18+(j-1)*.503
            drum(brass,2.232,.483,.019,n=6,x=x,y=-4.11)
            chime(x,-4.11,1.932,.213)

def desert():
    exhibit(1)
    # Inclined solar dial, equatorial braces and upright gnomon.
    y=-3.862;p=V((0,y,1.302))
    pedestal(0,y,.385,.659,.708,oak)
    u=Z*.463-Y*.886;v=X.cross(-u).normalized()
    for j,r in enumerate([1.155,1.091,1.01,.886,.854,.29]):
        tube([oak,brass,plaster,brass,'b8773f',brass][j],p-v*.088,p+v*(.06+j*.012),r,n=32)
    for j in range(24):
        a=pi*j/12;vec=X*sin(a)+u*cos(a)
        beam(dark,p+v*.119+vec*.432,p+v*.119+vec*(.983 if j%3==0 else .846),.018)
    pts=[p+v*.12,p+v*.12+X*.51,p+v*1.27+X*.946]
    shell(brass,pts,[q+u*.067 for q in pts])
    for s in [-1,1]:
        x=s*1.69
        pedestal(x,y,.37,.37,.883,oak)
        if s==1:
            for h,r,q in [(1.266,.314,.022),(1.86,.022,.314)]:
                drum('b8dcec',h,.596,r,q,10,x,y)
            for h in [1.214,2.457]:drum(brass,h,.099,.389,n=14,x=x,y=y)
            for t in [-1,1]:
                drum(brass,1.229,1.245,.032,n=6,x=x+.343*t,y=y)
        else:
            orb('39688a',V((x,y,1.792)),.468,n=12)
            arch(brass,x,y,1.785,.545,.071,.049,24,pi*2)
            beam(brass,(x-.563,y+.475,1.622),(x+.563,y+.475,1.962),.061)
    tube('9fdaff',(0,-5.38,2.657),(0,-5.24,2.657),1.993,n=40)
    arch(oak,0,-5.185,2.657,1.996,.138,.173,28,pi*2)
    for j in range(16):
        a=j*pi/8
        beam(wood,(0,-5.09,2.657),(1.99*cos(a),-5.09,2.657+1.99*sin(a)),.048)
    motif(0,-5,2.79,1.306,brass,12)
    tube(brass,(0,-5.04,2.79),(0,-4.892,2.79),.52,n=24)

def garland(i,x,y,z,r):
    # A bowl of blossoms on curved stems.
    c,d,a,wall,w,floor,l=schemes[i]
    p=V((x,y,z))
    vase(x,y,z,r,c)
    for j in range(11):
        u=V((cos(2.4*j),sin(2.4*j),0))
        m=p+r*(Z*.552+u*.041);q=p+r*(Z*(.646+.49*R.random())+u*.401)
        tube('568542',m,q,.018,.009,4)
        tube('72934a',m.lerp(q,.7),q+u*.155,.07,.002,4)
        for k in range(4):
            v=X*cos(k*pi/2)+Z*sin(k*pi/2)
            tube(alt(a if k%2 else l),q,q+v*.135,.057,.017,4)
        tube(brass,q,q+Y*.071,.043,.018,5)

def swags(i):
    c,d,a,_,_,_,_=schemes[i]
    for s in [-1,1]:
        def hem(t):
            return V((s*(.06+5.84*t),-2.84+.27*sin(t*4.7),5.27-1.602*sin(t*pi*.953)))
        for k in range(16):
            p=hem(k/16);q=hem((k+1)/16)
            for n,col in enumerate([brass,c if i!=2 else a,brass]):
                h=[-.235,-.208,.206,.234]
                v=[p+Z*h[n],q+Z*h[n],q+Z*h[n+1],p+Z*h[n+1]]
                polygon(tint(col,1.18 if k%5<2 else .891),v,Y)
                polygon(tint(col,.82),[b-Y*.014 for b in v],-Y)
            if not k%3:
                drum(brass,p.z-.42,.18,.041,.013,5,p.x,p.y)

def lotusflower(p,r):
    for j in range(2):
        for k in range(9):
            a=(k+j*.5)*pi*2/9;u=X*cos(a)+Y*sin(a);v=X*sin(a)-Y*cos(a)
            tip=p+r*(u*(1-.47*j)+Z*(.588+.476*j))
            middle=p.lerp(tip,.5)+.16*r*u-.06*r*Z
            lateral=v*r*.296
            ridge=middle+Z*.211*r
            for s in [-1,1]:
                for lo in [p,tip]:
                    polygon(['fb7fb4','fff2da'][j],[lo,ridge,middle+lateral*s],Z)
                    polygon(['ac3474','eb68b6'][j],[lo,middle+lateral*s,ridge],-Z)
    orb(brass,p+Z*.31*r,.279*r)

def lotus():
    exhibit(2);swags(2)
    y=-3.909
    for s in [-1,1]:
        garland(2,s*4.48,-4.26,.016,2.052)
        for m in range(3):
            lotusflower(V((s*(1.22+.333*m),y-.182,.423)),.294+.246*(m%2))
        beam(brass,(s*1.8,y,.348),(s*1.8,y,3.37),.077)
    for j in [0,1]:
        arch(brass,0,y,3.24,1.77+j*.086,.082,.042,26)
    pedestal(0,y,.359,.82,.57,jade)
    lotusflower(V((0,y,1)),.88)
    beam(brass,(0,y,.914),(.28,y,2.99),.067)
    lotusflower(V((.28,y,2.849)),.69)
    for j in range(30):
        p=V((R.uniform(-1.7,1.7),-4.211,R.uniform(.53,4.37)))
        spark(p,.036,.137,light)

def kites():
    exhibit(3);swags(3)
    y=-3.927
    for j in range(-2,3):
        x=j*.931;r=[1.024,.501,.294][abs(j)];z=2.897-abs(j)*.379
        if not j:pedestal(x,y,.384,.765,.417,wine)
        beam(brass,(x,y,.381),(x,y,z+r),.039)
        p=V((x,y,z))
        points=[p+Z*r,p+X*1.215*r,p-Z*r*1.151,p-X*1.215*r]
        center=p+Y*r*.235
        for k in range(4):
            polygon([wine,'da4329'][k%2],[center,points[k-1],points[k]],Y)
            beam(brass,points[k-1],points[k],.035)
            beam(brass,points[k],center,.026)
        motif(x,y+.247*r,z,.486*r,light,8)
        for s in [-1,1]:
            drum(brass,z-.71*r,.71*r,.013,n=5,x=x+s*r*1.215,y=y)
            drum(red,z-.824*r,.155*r,.061,.021,5,x+s*r*1.215,y)
            if not j:
                for k in range(15):
                    def path(f):return V((s*(.119+1.584*f),y+.13*sin(f*5),z-.302-1.824*sin(f*pi*.48)))
                    u=path(k/15);v=path((k+1)/15)
                    beam(red,u,v,.151,.034)
                    beam(brass,u-Z*.071,v-Z*.071,.023)
    for s in [-1,1]:
        for j in range(5):
            x=s*(3.21+.451*j)
            box(oak,x,-4.32,.54,.434,.62,1.078)
            for k in range(3):
                drum([red,gold,pale][(k+j)%3],1.08+.334*k,.284,.184,n=10,x=x,y=-4.31)
                drum(wood,1.369+.334*k,.047,.206,n=10,x=x,y=-4.31)

def porcelain(x,y,z,r,c):
    shape=[(.19,0),(.18,.116),(.344,.241),(.421,.559),(.359,.734),(.17,.848),(.136,.983),(.22,1.106)]
    for k,((u,h),(v,l)) in enumerate(zip(shape,shape[1:])):
        drum(c if k not in (0,6) else brass,z+r*h,r*(l-h),u*r,v*r,18,x,y)
    drum(dark,z+r*1.106,.008,.182*r,n=16,x=x,y=y)
    for j in range(8):
        def point(k):
            a=(j+.18*sin(k*pi/4))*pi/4
            u,h=shape[k]
            return V((x+cos(a)*u*r,y+sin(a)*u*r,z+h*r))
        for k in range(1,5):
            beam(brass,point(k),point(k+1),.029*r)
    motif(x,y+.412*r,z+.532*r,.191*r,brass,6)

def ceramics():
    exhibit(4)
    for j in range(-2,3):
        x=j*.829;y=-3.87-.11*(j%2)
        h=[.861,.573,.287][abs(j)]
        pedestal(x,y,.383,.579,h,'724440')
        porcelain(x,y,.389+h,[1.692,.978,.614][abs(j)],['2a56af','c14123','316f75','85311d','5a99af'][j])
    tube('422e4a',(0,-5.343,2.194),(0,-5.239,2.194),2.033,n=32)
    arch(brass,0,-5.198,2.194,2.012,.082,.206,26,pi*2)
    motif(0,-5.132,3.63,.425,gold,4)
    # Low side kilns with an inset fire chamber.
    for s in [-1,1]:
        x=s*4.144
        bricks('724644',x,-4.471,.002,2.163,.895,1.238,5,4)
        tube('f36327',(x,-4.061,1.061),(x,-3.957,1.061),.774,n=18)
        box('f87d27',x,-3.984,.56,1.563,.047,1.053)
        arch('754335',x,-3.937,1.072,.755,.311,.341,13)
        for t in [-1,1]:
            box('773839',x+t*.931,-3.924,.548,.349,.346,1.1)
        for k in range(8):
            tube([amber,light,red][k%3],(x+(k-3.5)*.155,-3.823,.119),(x+(k-3.5)*.141,-3.823,.629+.632*R.random()),.134,.004,6)

def amethyst():
    exhibit(5);swags(5)
    y=-3.769
    arch(brass,0,-5.211,2.331,2.273,.11,.093,23)
    tube('795ead',(0,-5.376,2.327),(0,-5.266,2.327),2.293,n=30)
    pedestal(0,y,.379,.766,.343,navy)
    beam(brass,(-.632,y,.774),(-.861,y,3.432),.147)
    beam(brass,(.991,y,2.866),(-.119,y,.824),.118)
    beam(brass,(-.711,y,.818),(-.133,y,.818),.199)
    def string_top(t):
        return V((-.861+1.856*t,y,3.432-.568*t+.134*sin(t*pi*2)))
    for j in range(18):
        p=string_top(j/18)
        beam(brass,p,string_top((j+1)/18),.117)
        if j>1:
            beam(pale,p,(p.x,y,.826+max(0,p.x+.119)*1.839),.017)
    for s in [-1,1]:
        x=s*1.801
        pedestal(x,y,.374,.361,.927,navy)
        tube('442451',(x,y-.295,1.811),(x,y,1.811),.738,n=14)
        arch('ad68dc',x,y+.023,1.811,.602,.128,.152,14,2*pi)
        for j in range(17):
            a=j*2.4;r=j*.032
            u=x+r*cos(a);h=1.778+r*sin(a)
            tube(alt('eeabff'),(u,y,h),(u+.087,y+.327,h+.167),.145,.003,5)
        for j in range(8):
            spark(V((x*(j+1)*.139,-3.39,.389)),.111,.49+R.random()*.28,'b787ff')
        garland(5,s*4.188,-4.339,0,2.011)

def loft():
    exhibit(6);swags(6)
    y=-3.868
    tube('9cc9f9',(0,-5.347,2.649),(0,-5.287,2.649),2.144,n=38)
    arch(wood,0,-5.223,2.649,2.144,.166,.142,24,pi*2)
    for j in range(-4,5):
        t=j*.45;r=2*sqrt(2.144**2-t*t)
        box(wood,t,-5.173,2.649,.066,.097,r)
        box(wood,0,-5.173,2.649+t,r,.097,.066)
    pedestal(0,y,.379,1.012,.438,oak)
    for j in range(4):
        ellipse(0,y,.827+j*.119,1.043+j*.168,.344+j*.068,.118,brass if j==3 else navy)
    for j in range(18):
        x=(j-8.5)*.143
        tube(brass,(x,y+.364,1.115),(x,y+.494,1.115),.039,n=6)
    for j in [-1,0,1]:
        x=j*.931
        h=3.913-.414*abs(j)
        tube(oak,(x,y,1.297),(x,y,h),.053,.026,8)
        for k in range(3 if not j else 2):
            b=h-.361-k*.709
            beam(wood,(x-.484,y,b),(x+.484,y,b+.119),.059)
            for m in range(8):
                def panel(f,v):
                    return V((x+(f-.5)*(.696+.185*v)+.138*v*v,y+.204*sin(pi*v)+.067*sin(pi*f),b+.106*f-.68*v+.11*v*sin(pi*f)))
                for n in range(4):
                    quad=[panel((m+u)/8,(n+v)/4) for u,v in [(0,0),(1,0),(1,1),(0,1)]]
                    polygon(alt(ivory) if m%3 else plaster,quad,Y)
                    polygon(plaster,[q-Y*.01 for q in quad],-Y)
            if not j and k==1:motif(x,y+.299,b-.302,.305,brass,8)
        for s in [-1,1]:
            beam(wood,(x,y,h),(x+s*.642,y+.228,1.312),.017)
        polygon(navy,[V((x,y,h)),V((x+.446,y,h-.124)),V((x,y,h-.253))],Y)
    for s in [-1,1]:
        garland(6,s*4.257,-4.244,.016,2.049)

def reef():
    exhibit(7);swags(7)
    tube('234450',(0,-5.39,2.362),(0,-5.28,2.362),2.114,n=32)
    arch(brass,0,-5.21,2.362,2.11,.063,.066,24,2*pi)
    y=-3.924
    v=V((1,0,.703)).normalized();q=Y.cross(v);p=V((-.13,y,1.867))
    for j in range(9):
        h=j*.194;r=.776*.746**j
        for t in range(13):
            u=p+v*h+(.751*r)*(Y*sin(t*pi/6)+q*cos(t*pi/6))
            orb(tint(['febc9c','f8d5bf','ffc89a'][t%3],1.06),u,r*.362,1,5)
        tube(ivory,p+h*v,p+(h+.219)*v,r*.924,r*.743,14)
        tube('f6baa2',p+h*v,p+(h+.07)*v,r*1.056,r*.974,14)
    tube(plaster,p-v*1.339,p,.03,.806,16)
    for j in range(11):
        a=(j-5)*.241
        tube(['efa489','ffc890'][j%2],(0,-3.126,.538),(.811*sin(a),-3.524,.324+.577*cos(a)),.026,.194,6)
    orb(ivory,V((0,-3.126,1.057)),.326,n=16)
    for s in [-1,1]:
        def coral(p,vec,w,depth):
            a=p+vec
            tube('ff795f',p,a,w,.684*w,6)
            if depth>0:
                for t in [-1,1]:
                    u=.81*vec+X*t*R.uniform(.163,.324)+Y*R.uniform(-.125,.125)
                    coral(a,u,.718*w,depth-1)
            else:orb('ffdaba',a,w*.933,n=5)
        coral(V((s*1.554,y,.376)),V((s*.136,0,.76 if s<0 else .551)),.164,4)
        for j in range(22):
            t=j/21
            orb(ivory,V((s*(.15+5.53*t),-3.221,5.097-.893*sin(t*pi))),.085,n=5)
    for j in [-1,0,1]:
        lantern(7,j*.749,-3.509,4.36+.28*abs(j),.23)

def salon(i):
    """Build one room, leaving the batched vertex data for rooms.done()."""
    state=R.getstate()
    try:
        R.seed(3471+i)
        side(0)
        envelope(i)
        [frost,desert,lotus,kites,ceramics,amethyst,loft,reef][i]()
    finally:
        side(0)
        R.setstate(state)

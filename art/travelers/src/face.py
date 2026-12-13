"""Windbell portrait sculpt. Facial coordinates in millimetres, Z up."""
from core import *

def build(c):
    i=c.slot
    male=c.male
    tone=[0x813458,0x99283c,0x6841aa,0x126395,0xba6715,0x24805e,0xaf3268,0x2b4288,0x28876f,0xb54719,0x406aca,0xa96732,0x5333a3,0x884536,0xc03327,0x793d85][i]
    sep=[59,62,61,57,62,59,63,60,58,63,56,61,58,65,61,59][i]
    rise=[6,9,-3,5,10,-2,-4,2,1,7,-3,0,11,4,8,-1][i]
    wide=[43,43,40,41,42,42,41,44,40,42,40,41,41,41,43,42][i]
    op=[20,17,26,16,21,20,24,16,26,20,22,20,18,16,22,18][i]
    ez=1590+[0,-1,-3,4,1,0,-5,5,-5,-3,2,-4,4,0,-2,4][i]
    brow=[4,16,-8,5,12,-7,-6,-1,-4,10,-8,-4,17,7,11,-6][i]
    smile=[.5,3,5,-2,4,3,7,-1,4,6,1,4,-2,3,6,2][i]
    lip=[19,25,18,19,24,21,23,21,17,27,18,24,21,27,24,22][i]
    mz=1505+[0,-6,4,-4,-2,1,3,-6,5,-2,1,-3,-4,-7,0,-4][i]
    # Chin height, gonial width, cheek breadth, cheek projection, nasal
    # bridge, tip projection, nose length. One row per traveller.
    length,jaw,cheek,apple,bridge,tip,nose=[
        (0,0,0,4,5,7.5,32), (-6,10,1,2,9,12,35),
        (9,2,6,7,3,6,31), (-5,-4,-4,2,8,9,34),
        (-4,1,3,5,7,9,36), (3,-3,1,5,5,7,31),
        (8,4,7,7,4,6,29), (-9,8,-3,1,9,11,35),
        (10,-4,4,6,3,6,30), (-2,1,-2,4,7,9,33),
        (-3,-6,-4,3,4,8,34), (5,6,3,6,6,8,32),
        (-6,-4,-3,2,8,10,35), (-7,17,5,2,10,13,36),
        (1,-1,2,5,6,8,32), (-7,-5,-5,2,7,9,35)
    ][i]
    # Individual profiles in mm: chin level, three jaw stations, cheek/high cheek,
    # eye half span, separation, centre, tilt, aperture, nose, lip, half width, arc and cant.
    chin,j1,j2,j3,cheek,temple,wide,sep,ez,rise,op,nz,mz,lip,smile,cant=[
      (1456,36,63,94,119,127,30,58,1593,3,23,1546,1512,21,2,0),
      (1443,49,78,106,127,131,33,60,1597,8,16,1540,1500,30,3,3.8),
      (1469,43,76,105,129,133,29,58,1590,-3,28,1547,1520,17,5,0),
      (1442,32,57,87,113,123,28,55,1599,1,15,1536,1502,22,-2,0),
      (1450,32,61,94,125,130,32,60,1598,9,19,1545,1505,27,3,-1.8),
      (1458,38,67,94,118,124,28,54,1587,-6,22,1541,1509,23,4,.5),
      (1462,42,74,104,130,132,32,62,1594,-2,24,1549,1516,29,9,1),
      (1447,43,70,99,117,125,31,58,1593,-2,14,1537,1501,25,0,0),
      (1465,34,62,98,125,130,27,56,1587,3,26,1544,1518,16,1,-.6),
      (1452,41,70,99,123,129,31,56,1591,6,19,1541,1507,33,7,-3.5),
      (1451,32,59,89,114,122,29,57,1591,-6,23,1541,1508,18,-1,0),
      (1460,48,79,109,129,134,29,60,1592,-4,20,1546,1512,27,4,-.8),
      (1445,31,56,88,118,126,32,59,1598,10,15,1538,1501,24,-3,-1),
      (1440,56,87,113,132,135,30,61,1596,2,14,1532,1494,31,-1,1),
      (1458,34,65,97,122,126,29,54,1590,7,22,1543,1510,25,6,2.4),
      (1449,37,65,95,119,124,30,57,1586,-4,17,1534,1502,26,2,-2)
    ][i]
    op*=.83 if male else .86
    ez+=5
    upper=(1786+chin)/2
    unit=(upper-chin)/3
    length=chin-1454
    c.landmarks=(chin,upper,unit,nz,mz)

    # Upper and lower lid curvature, peak offset, iris width,
    # number and reach of lashes, eyebrow arch and line weight.
    up,lo,peak,iris,lashes,reach,arch,weight=[
        (.61,.85,.15,1,4,16,7,2.4),(.91,1.24,.22,.88,1,9,12,5.6),
        (.48,.61,.01,1.04,4,12,12,2.3),(.75,1.2,.05,.90,2,12,2,3.2),
        (.52,1.08,.33,.94,5,19,14,2.8),(.58,.79,.08,1.04,2,11,7,3.6),
        (.51,.66,.17,1.06,5,16,9,2.1),(.99,1.10,.01,1,1,8,2,5.2),
        (.43,.56,.08,.96,3,10,13,2.5),(.67,.89,.36,.91,3,14,12,4.3),
        (.61,.78,-.09,1.05,4,17,5,1.8),(.57,.67,.02,1.08,2,10,9,4.6),
        (.92,1.29,.31,.89,3,20,5,3.2),(.85,1.08,.08,1.03,1,8,5,6.1),
        (.54,.97,.23,.96,5,19,10,2.2),(.66,.92,-.12,.97,2,13,8,2.9)
    ][i]
    ink=mix(0x170f20,c.dark,.22)
    rose=mix(c.skin,0xbf445c,.45)
    # Let the upper lid take more or less of the opening. Flatten the brow ridge
    # of sleepy faces, sharpen the outer notch on angular profiles.
    balance=[.52,.38,.55,.40,.44,.58,.60,.32,.54,.50,.59,.51,.37,.33,.60,.29][i]
    up=[.65,1.21,.47,.79,.61,.53,.49,.66,.46,.73,.58,.69,1.10,.51,.54,.41][i]
    lo=[.92,.69,.59,1.15,1.26,.74,1.40,.81,.57,1.46,.71,.65,1.32,.56,1.04,.92][i]
    chinD=[0,6,-5,1,1,-3,-3,4,-4,2,-1,-2,2,8,-2,0][i]
    key=[
    (chin,2,-92-chinD,-88-chinD),(chin+3,j1*.43,-103-chinD,-71),(chin+11,j1,-110-chinD,-29),
    (chin+26,j2,-114-chinD*.87,19),(mz,j3,-122-chinD*.4,69),
    (mz+21,j3*.47+cheek*.53,-127,99),(1557+length*.37,cheek,-131,123),
    (1576,temple,-133,137),(1594,temple+2,-134,144),(1625,temple*.54+62,-139,146),
    (1655,136,-139,143),(1690,132,-130,136),(1725,117,-111,118),
    (1756,84,-80,88),(1778,46,-40,48),(1786,2,1,5)]
    def section(z):
        k=next((j for j in range(len(key)-1) if key[j+1][0]>=z),len(key)-2)
        a,b,d,e=key[max(0,k-1)],key[k],key[k+1],key[min(len(key)-1,k+2)]
        dz=d[0]-b[0]; t=(z-b[0])/dz
        return tuple(b[j]+(d[j]-b[j])*t*t*(3-2*t)+dz*t*(1-t)*((1-t)*(d[j]-a[j])/(d[0]-a[0])-t*(e[j]-b[j])/(e[0]-b[0])) for j in range(1,4))
    def relief(x,z):
        def bell(x0,z0,w,h):return exp(-((x-x0)/w)**2-((z-z0)/h)**2)
        return (apple*.59*bell(65,nz+13,41,31)-1.35*bell(sep,ez,35,25)
                +bridge*.83*bell(0,nz+17,12+bridge*.56,26+bridge)+tip*.75*bell(0,nz,9+tip*.42,9+tip*.32)
                +.65*bell(8,nz-4,7,7)+2.2*bell(0,mz-3,lip,6)+2.2*bell(5,mz+3,lip*.72,5)+2*bell(0,chin+22,23,12))
    def surface(x,z):
        r,f,b=section(z)
        u=min(1,abs(x)/r)
        q=sqrt(1-u*u)
        return .5*(f+b)-.5*(b-f)*q*(1+.275*u*u)-relief(abs(x),z)*q
    def mm(x,y,z):return (x*.001,y*.001,z*.001)
    V=[];F=[];N=176
    zs=sorted(set([chin+j*2.25 for j in range(125) if chin+j*2.25<1700]+[1700,1712,1725,1736,1746,1756,1765,1772,1778,1782,1786,nz,nz+2,nz-2,mz,mz-2,mz+2]))
    for j,z in enumerate(zs):
        r,f,b=section(z)
        for k in range(N):
            a=(k/N-.5)*2*pi
            a-=.38*sin(a)
            x=r*sin(a)
            y=surface(x,z) if cos(a)>=0 else (f+b)*.5-(b-f)*.5*cos(a)
            p=len(V)
            V.append(mm(x,y,z))
            if j:
                l=p+1 if k<N-1 else p-k
                F.append((p-N,l-N,l,p))
    F.extend([tuple(range(N-1,-1,-1)),tuple(range(len(V)-N,len(V)))])
    import loops
    V,F=loops.sculpt(V,F,N,zs,surface,sep,wide,ez,op,rise,mz,lip)
    mesh("Portrait",V,F,c.skin,"head")
    def patch(name,col,fn,n=24,m=3,side=1):
        vs=[fn(j/n,k/m) for k in range(m+1) for j in range(n+1)]
        fs=[]
        for p in range((n+1)*m):
            if p%(n+1)==n: continue
            f=(p,p+1,p+n+2,p+n+1)
            fs.append(f if side>0 else f[::-1])
        # Merge coincident cap rows at the tips of eyelids and iris disks.
        unique={}
        order=[unique.setdefault(tuple(round(e,8) for e in v),len(unique)) for v in vs]
        polys=[tuple(dict.fromkeys(order[k] for k in f)) for f in fs]
        mesh(name,list(unique),[p for p in polys if len(p)>=3],col,"head")
    def point(x,z,d):return mm(x,surface(x,z)-d,z)
    def mouth(t):
        return mz+smile*abs(t)**(1.6 if i in (2,6,9,11) else 2.65)+cant*t+(.95 if i in (4,8,12,14) else .25)*cos(2*pi*t)
    for depth,col,h in [(.75,mix(c.skin,rose,.83 if i in (4,10,12,15) else .42),3.4),(1.26,0x6f3547,1.08)]:
        patch("Smile",col,lambda u,v:point(lip*(2*u-1),mouth(2*u-1)+h*(2*v-1)*sin(pi*u)**.53,depth),32,2)
    patch("Lower lip",mix(c.skin,0xfff7e9,.63),lambda u,v:point(15*u-10,mz-3.6+1.5*v*sin(pi*u),1.28),10,1)
    for s in [-1,1]:
        def stroke(name,col,xz,rad,d=.9,n=10):
            pts=[point(s*x,z,d) for x,z in xz]
            tube(name,pts,[r*.001 for r in rad],col,'head',n=6)
        stroke('Nose',mix(rose,c.skin,.35),[(4,nz-5),(7,nz-6),(9,nz-5)],[.06,.52,.06])
        # Painted ornaments, freckles and scars conform to the sculpt.
        def spot(x,z,r,col,h=1):
            patch('Beauty mark',col,lambda u,v:point(s*(x+r*sin(pi*(u-.5))),z+h*r*(2*v-1)*sin(pi*u),.89),12,2,s)
        def mark(x,z,w,h,col,a=0,kind=1):
            def painted(u,v):
                dx=w*(2*u-1)
                dz=h*(2*v-1)*(1-abs(2*u-1))**kind
                return point(s*(x+cos(a)*dx-sin(a)*dz),z+sin(a)*dx+cos(a)*dz,1.1)
            patch("Face paint",col,painted,12,2,s)
        def rule(path,w,col):
            stroke('Inscription',col,path,w,1.2)
        gold=0xffcd71
        if i==0 and s==1:
            spot(80,1556,1.8,0x61304a)
        elif i==1 and s==-1:
            rule([(65,1518),(77,1537),(86,1547),(96,1566)],[.08,2.4,1.3,.06],0xb96359)
            rule([(67,1519),(79,1537),(88,1547),(97,1566)],[.07,1.2,.75,.06],0xfff0dc)
            rule([(70,1540),(77,1537),(82,1534)],[.06,.9,.07],0xb96359)
        elif i==2 and s==-1:
            rule([(66,1553),(80,1546),(91,1557)],[.34,.5,.43],0x9c77c9)
            for x,z,r in [(66,1553,1.5),(80,1546,3.4),(91,1557,1.6)]:
                mark(x,z,r,r*1.57,0x8c61c0,0,1.68)
                spot(x,z,.94,0xfffded)
        elif i==3 and s==1:
            for k in range(3):
                mark(79+6*k,1559+k*3,1.67,7-k,0x80b9da,-.31)
        elif i==4:
            for k in range(3):
                mark(76+8*k,1557+k*3,2.5,8-1.8*k,0xffd67b,.18+.28*k)
            if s==1:mark(0,1604,4,8,0xfada81)
        elif i in (5,8,11):
            for k in range([7,11,5][[5,8,11].index(i)]):
                t=k*7.71+s*.91+i*1.51
                x=62+24*sin(t)+8*sin(3*t)
                z=1551+7*cos(t*1.61)+.14*(x-60)
                spot(x,z,1.08+.53*cos(t),mix(c.skin,0x963f20,.42 if i==8 else .57))
            if i==5 and s==1:
                mark(93,1563,7,2.5,0x589471,.48,.77)
                mark(88,1566,4,1.8,0x72ad69,-.48,.75)
            elif i==11 and s<0:
                spot(30,1496,2,0x784735)
        elif i==6 and s==1:
            for k in range(5):
                a=k*tau/5+.35
                mark(83+5*cos(a),1547+5*sin(a),4.6,3.2,0xdf608a,a,.62)
            spot(83,1547,2.25,0xffda86)
        elif i==7 and s==-1:
            rule([(78,1565),(89,1566),(101,1570)],[.14,1.2,.16],0xb6796b)
            spot(90,1558,2,0x341e30)
        elif i==9:
            rule([(72,1550),(88,1555),(104,1567)],[.06,2.2,.12],0xa83b25)
            mark(78,1543,4,2,0xffd287,.31)
        elif i==10:
            for k in range(3):
                mark(78+k*7,1556+k*3,3.1,4+k,0x5598c5,-.26)
                mark(78+k*7,1557+k*3,2.2,2.9+k,0xb5f5ff,-.26)
        elif i==12 and s==1:
            rule([(97,1573),(78,1550),(88,1553),(71,1531)],[.21,2.64,2.64,.19],0x9ffbff)
        elif i==13:
            mark(82,1553,4,4,0x73462d)
            mark(94,1557,5,5,0x73462d)
            if s==-1:
                rule([(28,1463),(39,1480),(46,1493)],[.1,2.14,.1],0xad5842)
        elif i==14:
            for k in range(2):
                rule([(69+12*k,1549-3*k),(87+9*k,1556-4*k),(104+4*k,1567-5*k)],[.11,2.14-.53*k,.08],0xc72c41)
        elif i==15 and s==-1:
            def lunar(u,v):
                a=(u-.5)*pi*1.16-.43
                q=7-3.21*v*sin(pi*u)
                return point(s*(80-q*cos(a)),1553+q*sin(a),.93)
            patch('Crescent',0x784288,lunar,22,2,s)
            mark(86,1557,2.5,4,0xac78ba,0,2.1)
        def lid(t):
            z=ez+rise*t
            e=max(0,1-t*t)
            return z-2*op*(1-balance)*e**lo,z+2*op*balance*e**up*(1+peak*t)
        def eye(x,z,d):
            t=(x-sep)/wide
            return point(s*x,z,.68*d+1.45*max(0,1-t*t-((z-ez-rise*t)/(op*1.13))**2))
        def sclera(u,v,shadow=False):
            t=2*u-1; a,b=lid(t)
            if shadow:v=.73+.27*v
            return eye(sep+t*wide,a+(b-a)*v,1.7 if shadow else 1.08)
        patch("Sclera",0xfff9f5,sclera,32,7,s)
        patch("Upper shadow",0xd4cfdf,lambda u,v:sclera(u,v,True),32,2,s)
        # Concentric limbus and enamel bands are clipped to the receding eyelids.
        X=sep-2;Z=ez+op*(2*balance-1)+.65;R=min(wide*.69*iris,op*.68+6.6);H=op*1.12
        dark=mix(tone,ink,.61)
        glow=mix(c.gem,0xfff1c5,.28)
        if i==0:
            tone=0x514598
            dark=0x382040
            glow=0x8cddff
        def oval(name,x,z,rx,rz,d,col,lo=0,hi=1,n=24,m=4):
            def disc(u,v):
                a=pi*(u-.5); xx=x+rx*sin(a)
                low,high=lid((xx-sep)/wide)
                h=rz*cos(a)
                if name=="Pupil":
                    if i in (4,12,14):h=rz*(1-abs(sin(a)))**.82
                    if i in (3,7,13,15):h=rz*max(0,1-abs(sin(a))**3)**.4
                bot=max(low,z-h+lo*(2*h))
                top=min(high,z-h+hi*(2*h))
                return eye(xx,bot+max(0,top-bot)*v,d)
            patch(name,col,disc,n,m,s)
        oval('Limbus',X,Z,R,H,2.25,ink,n=36,m=9)
        shades=[glow,mix(tone,glow,.77),mix(tone,glow,.51),mix(tone,glow,.25),tone,mix(dark,tone,.58),dark,mix(dark,ink,.39)]
        for j,col in enumerate(shades):
            def band(u,v):
                f=(j+v)/8
                a=(2*u-1)*pi/2
                x=X+(R-1.9)*sin(a)
                h=(H-1.7)*cos(a)
                z=Z+h*(2*f-1)+1.5*cos(a)**2*sin(pi*f)
                low,high=lid((x-sep)/wide)
                return eye(x,max(low,min(high,z)),2.87)
            patch('Iris',col,band,32,2,s)
        oval('Pupil',X,Z+1,R*(.31 if i in [1,4,12,14] else .5 if i in [2,6,8] else .44),H*.59,3.44,ink)
        oval('Core',X,Z-H*.25,R*.32,H*.18,3.92,dark,n=16,m=3)
        # Delicate broken caustic and radial facets in the lower crescent.
        def arc(u,v):
            a=(u-.5)*2.87
            q=.69+.083*v*sin(pi*u)**.48
            return eye(X+sin(a)*R*q,Z-cos(a)*H*q,3.92)
        patch('Caustic',mix(glow,0xfff4f1,.27),arc,32,1,-s)
        for k in range(11):
            a=(k-5)*.254
            def spoke(u,v):
                q=.685+(v-.49)*(.16+.085*sin(2.31*k+i))
                an=a+.092*(u-.5)*sin(pi*v)
                return eye(X+sin(an)*R*q,Z-cos(an)*H*q,4.15)
            patch('Glint',glow if k%2 else mix(0xfffce1,glow,.48),spoke,1,3,-s)
        oval('Refraction',X-s*R*.54,Z+H*.24,R*.31,H*.17,4.24,mix(0xc3e5ff,tone,.28),n=14,m=2)
        oval('Catchlight',X-s*R*.48,Z+H*.32,R*.18,H*.15,4.61,0xffffff,n=14,m=2)
        oval('Pinlight',X-s*R*.19,Z+H*.45,R*.07,H*.068,4.61,0xfffefe,n=10,m=2)
        oval('Sparkle',X+s*R*.62,Z-H*.11,1.52,1.56,4.45,0xfff9ec,n=10,m=2)
        def star(u,v):
            return eye(X+s*R*.41+(u-.5)*7.3,Z-H*.44+((1-abs(2*u-1))**3)*(v-.5)*9.3,4.65)
        if i in (0,2,6,8,10,14):patch('Star',0xfff9dd,star,10,1,s)
        if i in (1,3,7,9,11,13,15):oval('Sparkle',X+s*R*.33,Z-H*.45,R*.15,H*.055,4.65,glow,n=12,m=2)
        def line(u,v):
            t=2*u-1
            return eye(sep+t*wide,lid(t)[1]+(v-.41)*(4.7 if male else 6.4)*sin(pi*u*.72)**.78*(.87+.29*u),3.27)
        patch('Eyeliner',ink,line,48,3,s)
        stroke('Waterline',mix(ink,rose,.38),[(sep+t*wide,lid(t)[0]) for t in [.07,.32,.54,.75,.88,.99]],[.15,.54,.83,1,1.4,1.5],1.8)
        for k in range(lashes):
            t=.973-.105*k
            x=sep+t*wide;z=lid(t)[1]
            def wing(u,v):
                h=(8.8-k*1.04 if not male else 6.5-k*1.7)*(1-u)**1.56
                return eye(x+u*(reach*.87*(1-.17*k)),z+(v-.45)*h+u*(7+k*1.7)+4.2*u*u,3.57)
            patch('Lashes',ink,wing,10,2,s)
        if not male:
            for t in [.72,.83]:
                x=sep+t*wide;z=lid(t)[0]
                stroke("Lower lash",mix(ink,rose,.25),[(x,z),(x+2,z-.9),(x+4,z-2.4)],[.83,.56,.08],2.22)
        vals=[j/16 for j in range(17)]
        stroke("Crease",mix(c.skin,rose,.79),[(sep+t*wide,lid(t)[1]+9) for t in [1.45*u-.8 for u in vals]],[.1+.69*sin(pi*u) for u in vals])
        stroke("Brow",mix(c.hair,ink,.55),[(sep-4+wide*1.12*(2*u-1),ez+2*op*balance+[14,12,15,12,17,13,12,16,15,10,16,14,10,11,13,16][i]+arch*.76*sin(pi*u**(1.42 if i in [1,4,9,12] else .97))+(brow*1.25-(1 if male else 5))*(u-.5)) for u in vals],[(.12+weight*(1.05 if male else 1.05)*sin(pi*(.1+.9*u))**.7) for u in vals],1.21)
        import ears
        ears.build(c,s,upper,unit,rose)
        # Earrings: open wire halos, baguette studs, layered stones and tassels.
        if not male or (s==(-1 if i in (3,7,11) else 1)):
            metal=0xd3e6fa if i in (0,2,3,7,10,12,15) else c.gold
            chainLength=[27,9,31,23,39,18,24,15,11,27,35,20,20,8,38,36][i]
            z0=1530-chainLength
            ball('Stud',mm(s*141,-15,1546),(.0055,)*3,metal,'head',12,8)
            tube('Chain',[mm(s*141,-15,1546),mm(s*144,-15,z0)],.0013,metal,'head',n=6)
            if i in (2,4,7,9,11,15):
                radius=[13,15,10,16,12,14][[2,4,7,9,11,15].index(i)]
                hoop=[mm(s*(144+radius*sin(a)), -16,z0+radius*cos(a)) for a in [tau*j/32 for j in range(33)]]
                tube('Halo',hoop,.00165,metal,'head',n=7)
                if i in (2,11,15):
                    ball('Satellite',mm(s*(144+radius),-16,z0),(.0036,)*3,c.gem,'head',10,6)
                if i==9: continue
            span=[5,7,6,5,7,5,7,5,7,6,6,8,7,9,6,5][i]
            height=[14,7,9,21,11,14,6,7,9,6,13,8,15,9,18,10][i]
            for y,b,col in [(-15,1,metal),(-17.5,.76,c.gem)]:
                ball('Drop',mm(s*144,y,z0),(.001*span*b,.004,.001*height*b),col,'head',4+i%4,2 if i in (0,3,4,5,7,12,13,14) else 6)
            if i in (0,4,6,10,14):
                for j in range(1+i%3):
                    x=144+7*(j-i%3/2)
                    tipz=z0-height-10-6*sin(j*2+i)
                    tube('Tassel',[mm(s*144,-15,z0-height*.64),mm(s*x,-15,tipz)],.00083,metal,'head',n=6)
                    ball('Pearl',mm(s*x,-15,tipz),(.0028,.0028,.0045),c.white,'head',8,6)
    # Deformation targets in the original sculpt coordinates.
    c.faceinfo=(sep,wide,ez,rise,op,lid,mouth,lip,surface)

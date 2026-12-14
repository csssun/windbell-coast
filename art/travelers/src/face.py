"""Windbell portrait sculpt. Facial coordinates in millimetres, Z up."""
from core import *

def build(c):
    i=c.slot
    male=c.male
    tone=[0x6c6bb1,0x932e32,0x9149ad,0x335794,0xd58a19,0x60813b,0xb92f54,0x2b5288,0x39744c,0xba641e,0x305db9,0x994332,0x7547a7,0x8f5034,0xbf4a1a,0x82449c][i]
    brow=[6,16,1,7,12,4,6,5,2,10,-2,5,17,9,11,3][i]
    apple,bridge,tip=[
        (4,5,7.5),
        (2,9,12),
        (7,3,6),
        (2,8,9),
        (5,7,9),
        (5,5,7),
        (7,4,6),
        (1,9,11),
        (6,3,6),
        (4,7,9),
        (3,4,8),
        (6,6,8),
        (2,8,10),
        (2,10,13),
        (5,6,8),
        (2,7,9),
    ][i]
    j1,j2,j3,cheek,temple,cant=[
        (36,63,94,119,127,0),
        (49,78,106,127,131,3.8),
        (43,76,105,129,133,0),
        (32,57,87,113,123,0),
        (32,61,94,125,130,-1.8),
        (38,67,94,118,124,0.5),
        (42,74,104,130,132,1),
        (43,70,99,117,125,0),
        (34,62,98,125,130,-0.6),
        (41,70,99,123,129,-3.5),
        (32,59,89,114,122,0),
        (48,79,109,129,134,-0.8),
        (31,56,88,118,126,-1),
        (56,87,113,132,135,1),
        (34,65,97,122,126,2.4),
        (37,65,95,119,124,-2),
    ][i]
    # Eye-line coordinates were measured on the four front sheets. Individual
    # changes shorten the lower face without altering the skull or neck scale.
    chin,ez,nz,mz,sep,wide,op,rise,lip,smile=[
        (1474,1593,1545,1518,56,32,13,4,23,0.8),
        (1464,1596,1541,1514,58,33,10,6,27,1.4),
        (1479,1592,1548,1522,53,32,15,3,23,2.0),
        (1472,1596,1545,1520,54,30,10,4,22,-0.5),
        (1471,1597,1545,1516,58,31,12,6,24,2.2),
        (1465,1589,1539,1511,57,30,11,3,25,2.4),
        (1477,1594,1551,1521,55,31,15,2,25,3.4),
        (1463,1591,1536,1507,57,32,10,4,25,1.4),
        (1477,1589,1546,1520,48,28,12,2,21,1.5),
        (1468,1590,1539,1511,55,31,11,5,26,1.0),
        (1472,1594,1548,1519,54,30,13,0,21,0.3),
        (1479,1592,1552,1524,55,30,12,2,23,1.6),
        (1475,1598,1544,1517,55,30,10,7,23,-0.8),
        (1455,1595,1535,1506,56,32,10,4,28,0.2),
        (1471,1591,1540,1514,54,31,12,5,25,2.6),
        (1461,1588,1536,1507,57,31,9,2,24,0.6),
    ][i]
    # Front sheet measurements at the eye line. Corrections in sculpt mm.
    sep+=[0,-1,-1,0,0,-1,-2,0,-1,-1,-1,-1,-1,-2,-1,0][i]
    wide+=[0,1,-1,1,1,0,-1,1,0,1,-1,0,0,0,0,-1][i]
    op+=[-.5,0,-1,-.5,-1,0,-1,0,1,0,1,0,-1,-1,0,-.5][i]
    chin+=[0,1,1,0,-2,-2,-3,-4,3,-3,-1,2,-3,1,-4,-2][i]
    smile+=[-.3,.25,-.3,.5,-.2,.7,.8,.7,-.5,-.2,.5,-1,.4,-.5,-.8,-.55][i]
    lip+=[1,1,1,2,2,2,1,2,-1,0,-1,-1,3,3,1,3][i]
    j1=j1*.29+9
    j2=j2*.32+16
    j3=j3*.26+28+.83*(mz-chin-41)
    cheek*=.807
    temple*=.877
    cant*=.28
    bridge+=1.1
    tip+=1.4
    # A shallower nasal plane for the softer profiles. Keep the change local
    # to the tip so the projected eyebrow shadow is preserved.
    softness={5:.24,7:.42,8:.78,10:.63,11:.57,14:.23,15:.39}.get(i,0)
    c.softness=softness
    bridge*=1-.36*softness
    tip*=1-.59*softness
    if i in (5,7,8,10,11,14,15):
        j2*=.96
        j3*=.93 if i!=8 else .84
        cheek*=.915 if i in (8,11,14) else .965
        temple*=.94 if i in (8,11,14) else .982
    if i in (7,8,10,11):
        apple*=.83
        bridge*=.91
        tip*=.93
    # Smooth out the turn from chin to cheek without broadening the temples.
    jaw=[3,-1,0,3,1,1,-2,4,1,1,4,-2,1,3,3,4][i]
    j1+=jaw*.7
    j2+=jaw
    j3+=jaw*.8
    cheek*=[1,.97,.96,1,.97,1,.97,.98,.95,.98,1,.97,1,1,1,1][i]
    upper=(1786+chin)/2
    unit=(upper-chin)/3
    length=chin-1454
    c.landmarks=(chin,upper,unit,nz,mz)

    # Upper and lower lid curvature, peak offset, iris width,
    # number and reach of lashes, eyebrow arch and line weight.
    _,_,peak,iris,lashes,reach,arch,weight=[
        (.61,.85,.15,1,4,16,7,2.4),(.91,1.24,.22,.88,1,9,12,5.6),
        (.48,.61,.01,1.04,4,12,12,2.3),(.75,1.2,.05,.90,2,12,2,3.2),
        (.52,1.08,.33,.94,5,19,14,2.8),(.58,.79,.08,1.04,2,11,7,3.6),
        (.51,.66,.17,1.06,5,16,9,2.1),(.99,1.10,.01,1,1,8,2,5.2),
        (.43,.56,.08,.96,3,10,13,2.5),(.67,.89,.36,.91,3,14,12,4.3),
        (.61,.78,-.09,1.05,4,17,5,1.8),(.57,.67,.02,1.08,2,10,9,4.6),
        (.92,1.29,.31,.89,3,20,5,3.2),(.85,1.08,.08,1.03,1,8,5,6.1),
        (.54,.97,.23,.96,5,19,10,2.2),(.66,.92,-.12,.97,2,13,8,2.9)
    ][i]
    # Keep each eye's line color related to its local hair and reflected light.
    ink=mix(0x20152a,c.dark,.26)
    lash_ink=mix(ink,c.hair,[.18,.15,.15,.25,.04,.12,.14,.12,.1,.15,.18,.14,.15,.21,.21,.31][i])
    rim=[0x88d5ff,0xff9878,0xf2a2ff,0x87c7ff,0xffdb3b,0xc5eb74,0xff849c,0x71d3ff,
         0xb2d990,0xffb664,0x6bb6ff,0xff9e91,0xf8c0ff,0xffbc72,0xffb055,0xf8bfeb][i]
    catch=[.60,.53,.68,.62,.38,.6,.62,.61,.43,.45,.39,.67,.61,.54,.47,.55][i]
    rose=mix(c.skin,0xbf445c,.45)
    # Let the upper lid take more or less of the opening. Flatten the brow ridge
    # of sleepy faces, sharpen the outer notch on angular profiles.
    balance=[.52,.38,.55,.40,.44,.58,.60,.32,.54,.50,.59,.51,.37,.33,.60,.29][i]
    up=[.65,1.21,.47,.79,.61,.53,.49,.66,.46,.73,.58,.69,1.10,.51,.54,.41][i]
    lo=[.92,.69,.59,1.15,1.26,.74,1.40,.81,.57,1.46,.71,.65,1.32,.56,1.04,.92][i]
    rise*=[.48,.76,.54,.6,.56,.57,.64,.57,.61,.89,.55,.45,.64,.67,.66,.3][i]
    balance=.46+.30*(balance-.5)+[0,.01,.04,.005,.03,.05,.05,.07,-.025,-.03,-.035,.05,-.02,.04,-.02,.02][i]
    up=.76+.47*(up-.7)
    lo=.74+.43*(lo-.8)
    chinD=[0,6,-5,1,1,-3,-3,4,-4,2,-1,-2,2,8,-2,0][i]
    key=[
    (chin,2,-92-chinD,-88-chinD),(chin+3,j1*.43,-103-chinD,-71),(chin+11,j1,-110-chinD,-29),
    (chin+26,j2,-114-chinD*.87,19),(mz,j3,-122-chinD*.4,69),
    (mz+18,j3*.50+cheek*.50,-127,99),(1556+length*.18,cheek,-131,123),
    (1576,temple,-133,137),(1594,temple+2,-134,144),(1625,temple*.51+59,-139,146),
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
                +bridge*.86*bell(0,nz+17,12+bridge*.56,26+bridge)+tip*.79*bell(0,nz,9+tip*.42,9+tip*.32)
                +1.65*bell(8,nz-4,6,5)-1.12*bell(0,nz-9,8,4)
                +2.8*bell(0,mz-4,lip*.69,4)+2.65*bell(5,mz+3,lip*.60,3.7)-.96*bell(0,mz,lip,1.4)+2*bell(0,chin+22,23,12))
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
        return mz+smile*abs(t)**(1.6 if i in (2,6,9,11) else 2.65)+cant*t+(.65 if i in (4,8,12,14) else .46)*cos(2*pi*t)
    # Retain the two speech bands and the neutral seam heights for all shape keys.
    tint=[0xbd414c,0x9b4f42,0xc74c60,0xae5354,0xad4327,0xbe5431,0xf45e5a,0xbc5736,
          0xe76d4a,0xa05235,0xe37853,0xbc6549,0x492350,0xa14a2f,0xec5830,0xbf5c53][i]
    for depth,col,h in [(.84,mix(c.skin,tint,(.26 if male else .4)-softness*.15),3.4),
                        (1.49,mix(tint,0x421b2f,.48 if male else .30),1.08)]:
        patch("Smile",col,lambda u,v:point(lip*(2*u-1),mouth(2*u-1)+h*(2*v-1)*sin(pi*u)**.53,depth),32,2)
    patch("Lower lip",mix(c.skin,0xfff7e9,.63),lambda u,v:point(18*u-11,mz-5.1+1.85*v*sin(pi*u),1.28),10,1)
    for s in [-1,1]:
        def stroke(name,col,xz,rad,d=.9,n=10):
            pts=[point(s*x,z,d) for x,z in xz]
            tube(name,pts,[r*.001 for r in rad],col,'head',n=6)
        # Soft alar crease and a single off-axis ridge highlight.
        stroke('Nose',mix(c.skin,tint,.40-softness*.19),[(1,nz-5),(4,nz-6),(7,nz-6),(10,nz-4)],[.09,.78,.98,.06])
        if s==-1:
            patch('Nose gleam',mix(c.skin,0xfffcef,.56),lambda u,v:point(-2.3+2.25*(2*v-1)*sin(pi*u),nz+10*u-1,1.04),12,3,-1)
        def lid(t):
            z=ez+rise*t
            e=max(0,1-t*t)
            return z-2*op*(1-balance)*e**lo,z+2*op*balance*e**up*(1+peak*t)
        def eye(x,z,d):
            t=(x-sep)/wide
            return point(s*x,z,.68*d+1.45*max(0,1-t*t-((z-ez-rise*t)/(op*1.13))**2))
        def sclera(u,v,shadow=False):
            t=2*u-1; a,b=lid(t)
            if shadow:v=.66+.34*v
            return eye(sep+t*wide,a+(b-a)*v,1.7 if shadow else 1.08)
        patch("Sclera",mix(0xfff9f5,c.skin,.28),sclera,32,7,s)
        patch("Upper shadow",mix(0xd4cfdf,lash_ink,.13),lambda u,v:sclera(u,v,True),32,2,s)
        # Concentric limbus and enamel bands are clipped to the receding eyelids.
        X=sep-1.3;Z=ez+op*(2*balance-1)+1.75;R=wide*.605*iris;H=op*1.33
        dark=mix(tone,ink,.51)
        glow=rim
        if i==0:
            tone=0x514598
            dark=0x382040
            glow=rim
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
        shades=[glow,mix(tone,glow,.92),mix(tone,glow,.78),mix(tone,glow,catch),mix(tone,glow,catch*.36),mix(dark,tone,.83),dark,mix(dark,ink,.39)]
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
        oval('Pupil',X,Z+1,R*(.25 if i in [1,4,12,14] else .41 if i in [2,6,8] else .36),H*.43,3.44,mix(ink,tone,.22))
        oval('Core',X,Z-H*.18,R*.23,H*.13,3.92,mix(dark,tone,.44),n=16,m=3)
        # Delicate broken caustic and radial facets in the lower crescent.
        def arc(u,v):
            a=(u-.5)*2.87
            q=.56+.076*v*sin(pi*u)**.48
            return eye(X+sin(a)*R*q,Z-cos(a)*H*q,3.92)
        patch('Caustic',mix(glow,0xfff4f1,.27),arc,32,1,-s)
        for k in range(11):
            a=(k-5)*.254
            def spoke(u,v):
                q=.545+(v-.49)*(.16+.085*sin(2.31*k+i))
                an=a+.092*(u-.5)*sin(pi*v)
                return eye(X+sin(an)*R*q,Z-cos(an)*H*q,4.15)
            patch('Glint',glow if k%2 else mix(0xfffce1,glow,.48),spoke,1,3,-s)
        oval('Refraction',X-s*R*.54,Z+H*.24,R*.25,H*.13,4.24,mix(0xc3e5ff,tone,.28),n=14,m=2)
        oval('Catchlight',X-s*R*.45,Z+H*.22,R*.142,H*.125,4.61,0xffffff,n=14,m=2)
        oval('Pinlight',X-s*R*.19,Z+H*.45,R*.07,H*.068,4.61,0xfffefe,n=10,m=2)
        oval('Sparkle',X+s*R*.62,Z-H*.11,1.52,1.56,4.45,0xfff9ec,n=10,m=2)
        def star(u,v):
            return eye(X+s*R*.41+(u-.5)*7.3,Z-H*.44+((1-abs(2*u-1))**3)*(v-.5)*9.3,4.65)
        if i in (0,2,6,8,10,14):patch('Star',0xfff9dd,star,10,1,s)
        if i in (1,3,7,9,11,13,15):oval('Sparkle',X+s*R*.33,Z-H*.45,R*.15,H*.055,4.65,glow,n=12,m=2)
        def line(u,v):
            t=2*u-1
            return eye(sep+t*wide,lid(t)[1]+(v-.41)*(6.75 if male else 7.6)*sin(pi*u*.72)**.78*(.87+.29*u),3.27)
        patch('Eyeliner',lash_ink,line,48,3,s)
        stroke('Waterline',mix(ink,rose,.38),[(sep+t*wide,lid(t)[0]) for t in [.07,.32,.54,.75,.88,.99]],[.15,.54,.83,1,1.4,1.5],1.8)
        for k in range(lashes):
            t=.973-.105*k
            x=sep+t*wide;z=lid(t)[1]
            def wing(u,v):
                h=(8.8-k*1.04 if not male else 6.5-k*1.7)*(1-u)**1.56
                return eye(x+u*(reach*.87*(1-.17*k)),z+(v-.45)*h+u*(7+k*1.7)+4.2*u*u,3.57)
            patch('Lashes',lash_ink,wing,10,2,s)
        if not male:
            for t in [.72,.83]:
                x=sep+t*wide;z=lid(t)[0]
                stroke("Lower lash",mix(ink,rose,.25),[(x,z),(x+2,z-.9),(x+4,z-2.4)],[.83,.56,.08],2.22)
        vals=[j/16 for j in range(17)]
        stroke("Crease",mix(c.skin,lash_ink,.43),[(sep+t*wide,lid(t)[1]+7.8) for t in [1.64*u-.8 for u in vals]],[.1+1.0*sin(pi*u) for u in vals])
        stroke("Brow",mix(c.hair,ink,.45),[(sep-4+wide*1.12*(2*u-1),ez+2*op*balance+[12,8,11,10,12,10,11,10,10,9,11,11,9,8,9,11][i]+arch*.76*sin(pi*u**(1.42 if i in [1,4,9,12] else .97))+(brow*1.25-(1 if male else 5))*(u-.5)) for u in vals],[(.12+weight*(.81 if male else 1.08)*sin(pi*(.1+.9*u))**.7) for u in vals],1.21)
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

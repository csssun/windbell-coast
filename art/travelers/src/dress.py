"""Windbell couture. Angles run from the centre front towards character left."""
from core import *

# Bodice style, pleat count, front and back falls, fullness, asymmetry, base dye
CUTS=[
(0,8,.295,.364,.243,.015,0),(1,6,.176,.505,.202,-.035,0),
(2,12,.331,.445,.278,.014,1),(3,6,.199,.543,.228,.019,2),
(4,8,.282,.539,.25,-.050,2),(5,8,.165,.349,.198,.024,2),
(3,10,.317,.448,.278,.013,2),(0,6,.185,.594,.215,-.012,0),
(4,10,.301,.421,.248,.033,2),(2,6,.164,.333,.202,.025,1),
(1,8,.305,.519,.261,-.028,0),(5,6,.185,.475,.222,.024,2),
(5,12,.323,.431,.27,.017,1),(4,6,.168,.351,.22,-.01,2),
(2,8,.27,.488,.227,-.058,0),(3,8,.193,.57,.23,.041,0)]

def patch(label,fn,nu,nv,color,bone):
    verts=[fn(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]
    faces=[]
    for j in range(nv):
        for i in range(nu):
            k=j*(nu+1)+i
            faces.append((k,k+1,k+nu+2,k+nu+1))
    o=mesh(label,verts,faces,color,bone)
    o['nu']=nu
    o['nv']=nv
    return o

def build(c):
    i=c.slot
    style,N,F,B,R,A,dy=CUTS[i]
    # Front falls on the reference expose the legs at different heights.
    # Preserve the back fall and the waist so the rig stays seated.
    F*=[.72,.8,.65,.78,.82,.93,.81,.86,.79,.94,.76,.79,.71,.88,.73,.9][i]
    m=c.male
    w=1.09 if m else 1
    ink,cloth,acc=c.dark,c.cloth,c.accent
    gold=0xc7def4 if i in (3,7,10,12,15) else c.gold
    lite=mix(c.white,c.gem,.15)
    silk=mix(cloth,c.gem,.36)
    base=(ink,acc,cloth)[dy]
    trim=(acc,cloth,acc)[dy]
    hips='hips'
    chest='chest'
    # A continuous shoulder line. Dressmaking offsets use the same curved
    # panels as the body, including the relief at the princess seams.
    # In portrait space these are the two exposed radii of the neck.
    # Shoulder and throat rings meet above the clavicles. The throat widens
    # again below the jaw to stay seated during head rotation.
    nr=.044 if i==13 else (.038 if m else .032)
    nd=nr*(1.04 if m else 1.12)
    pattern=[(1.007,.108,.079,0),(1.042,.101,.073,0),(1.081,.103,.074,0),
    (1.126,.113,.081,0),(1.158,.127,.088,0),(1.188,.137,.091,-.002),
    (1.215,.147,.099,-.005),(1.24,.151,.105,-.006),(1.257,.154,.104,-.005),
    (1.278,.156,.098,-.003),(1.302,.162,.091,0),(1.321,.173,.085,0),
    (1.330,.175,.081,0),(1.338,.171,.078,.0005),(1.346,.158,.074,.001),
    (1.351,.144,.071,.0015),(1.357,.119,.067,.002),
    (1.363,.095,.063,.002),(1.369,.079,.059,.0025),
    (1.376,(nr+.020)/w,nd+.010,.003),(1.381,(nr+.010)/w,nd+.005,.003),
    (1.386,(nr+.003)/w,nd+.002,.003)]
    def body(t,z,d=0):
        for (a,x,y,q),(b,h,k,r) in zip(pattern,pattern[1:]):
            if z<=b:break
        f=(z-a)/(b-a)
        bias=0 if m else .017*exp(-((z-1.239)/.051)**2-((abs(sin(t))-.42)/.32)**2)*max(cos(t),0)
        # Mild clavicular ridge and a shallow suprasternal notch. The draped
        # garment coordinates are evaluated on this same relief.
        if z>1.30:
            lateral=abs(sin(t))
            lift=.0032*exp(-((z-1.336-.014*lateral)/.009)**2)
            notch=.0038*exp(-((z-1.357)/.012)**2-(lateral/.18)**2)
            bias+=(lift*min(1,lateral*5)-notch)*max(0,cos(t))
        return ((w*(x+(h-x)*f)+d)*sin(t),q+(r-q)*f-(y+(k-y)*f+d)*cos(t)-bias,z)
    loft('Throat',[
        (1.354,0,.002,nr+.041,nd+.012),(1.367,0,.003,nr+.028,nd+.010),
        (1.378,0,.003,nr+.014,nd+.007),(1.386,0,.003,nr+.007,nd+.004),
        (1.395,0,.003,nr+.0035,nd+.002),(1.407,0,.003,nr+.0015,nd+.0005),
        (1.420,0,.003,nr,nd),(1.435,0,.004,nr-.001,nd),
        (1.449,0,.005,nr-.0006,nd+.0008),(1.465,0,.006,nr+.002,nd+.002),
        (1.482,0,.007,nr+.004,nd+.003),(1.500,0,.006,nr+.005,nd+.003),
        (1.527,0,.003,nr+.004,nd+.002)],c.skin,'neck',48)
    edge=[gold,0xbd7450,0xd5ddff,0x86b4db,gold,0xcea963,0xffedce,0xd0e7ff,0xffeca7,0xffcc68,0xd3f9ff,0xd89647,0x9af6ff,0xcfab71,0xffce63,0xcfc6ff][i]
    base=[ink,0x312127,0x2c1944,0xeff6ff,0xffe9b5,0x174834,0xf19dad,0x162342,0xfffadd,0x6a2821,0x22478c,0xffefc4,0x282043,0x795039,0x931021,0x2d153e][i]
    lining=c.skin if (not m and i!=6) or i==9 else base
    patch('Shoulders',lambda u,v:body(tau*u,1.192+.194*v),72,52,lining,chest)
    def neck(t):
        if lining!=c.skin:return 1.381
        f=max(0,cos(t))
        return [1.244+.041*f+.021*f*sin(t*3)**2,0,1.281+.061*sin(t+.5),0,
        1.247+.027*f+.028*abs(sin(t*2)),0,0,0,1.265+.024*cos(4*t),1.217+.02*cos(2*t),
        1.256+.017*sin(t*5)**2,0,1.282-.042*sin(t),0,1.25+.046*abs(sin(t*2)),0][i]
    patch('Velvet bodice',lambda u,v:body(tau*u,1.007+(neck(tau*u)-1.007)*v,.0035),72,34,base,chest)
    def line(fn,col,r=.002,n=24,bone=chest):
        tube('Embroidery',[fn(k/n) for k in range(n+1)],[r(k/n) if callable(r) else r for k in range(n+1)],col,bone,6)
    if lining==c.skin:
        line(lambda u:body(tau*u,neck(tau*u),.005),edge,.0024,96)
        line(lambda u:body(tau*u,neck(tau*u)-.012,.005),acc,.004,96)
    def bead(t,z,r,col,d=.011):
        ball('Clasp',body(t,z,d),(r,.72*r,r),col,chest,12,7)
    def strip(name,t0,z0,t1,z1,width,col,bend=0,d=.009,border=edge):
        def panel(u,v):
            t=t0+(t1-t0)*v+bend*sin(pi*v)
            w0=width(v) if callable(width) else width
            return body(t+(u-.5)*w0,z0+(z1-z0)*v,d+.003*sin(u*pi))
        patch(name,panel,8,34,col,chest)
        if border:
            for u in [0,1]:line(lambda v:panel(u,v),border,.0018,32)
        return panel
    def arc(t,z,rx,ry,col,width=.002,a=0,b=tau,d=.013):
        line(lambda u:body(t+rx*cos(a+(b-a)*u),z+ry*sin(a+(b-a)*u),d),col,width,40)
    def rosette(t,z,n,r,col,sharp=.7,d=.013,spin=0):
        for j in range(n):
            def bloom(u,v):
                a=tau*j/n+(u-.5)*tau/n*pow(max(0,sin(pi*v)),sharp)+spin*v
                return body(t+r*6.7*v*sin(a),z+r*v*cos(a),d+.006*sin(pi*v))
            patch('Petal',bloom,4,8,col,chest)
        bead(t,z,r*.22,edge,d+.006)
    def necklace(z,r,n=9):
        def chain(u):return body((u-.5)*2.46,z+r*(2*u-1)**2,.011)
        line(chain,edge,.0018,36)
        for j in range(1,n):
            rr=.004+.002*sin(j*pi/n)
            ball('Porcelain bead',chain(j/n),(rr,)*3,lite,chest,8,5)
    def fan(t,z,end,high,spread,n,col1,col2,sweep=0,depth=.012):
        for j in range(n):
            f=j/(n-1)
            def plume(u,v):
                x=t+(end-t)*v*(.7+.3*sin(f*pi))+sweep*sin(v*pi)
                y=z+(high-z)*v+spread*(f-.5)*v
                q=(u-.5)*sin(v*pi)**.76
                return body(x+q*.093,y+q*spread*1.72/n,depth+.008*sin(v*pi)+.002*f)
            patch('Fan blade',plume,5,13,mix(col1,col2,f),chest)
            line(lambda v:plume(.5,v),edge,.0011,15)
    def collar(h,r,col):
        # Roll the opening towards the neck with an actual inside edge.
        # A capped loft here would leave a flat disc cutting into the throat.
        r=max(nr+.009,r)
        rows=[(1.351,.121,.064),(1.358,.121,.071),(1.362,.105,.072),(1.369,.089,.068),
              (1.378,nr+.028,nd+.018),(1.387,nr+.016,nd+.012),
              (1.395,nr+.011,nd+.009),(h-.005,r-.001,r-.001),
              (h,r,r),(h+.001,r-.002,r-.002),
              (h-.002,r-.004,r-.004),(1.389,nr+.01,nd+.008)]
        n=48
        verts=[(x*sin(t*tau/n),.002-y*cos(t*tau/n),z) for z,x,y in rows for t in range(n)]
        faces=[(j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k)
               for j in range(len(rows)-1) for k in range(n)]
        mesh('Standing collar',verts,faces,col,chest)
        line(lambda u:(r*sin(u*tau),.002-r*cos(u*tau),h-.002),edge,.0018,56)
    def mantle(name,r,depth,col,tilt=0,points=0,high=1.411):
        def panel(u,v):
            t=tau*u
            k=1-v
            a=.061+(r-.061)*k**.73+.007*cos(7*t)*k
            z=high-depth*k+tilt*k*sin(t)-k**3*(.03*cos(t)**2+.026*cos(points*t) if points else .042*cos(t)**2)
            return a*sin(t),-(.06+.49*(a-.06)+.043*k)*cos(t),z
        patch(name,panel,88,19,col,chest)
        for v in [.015,.087,.95]:line(lambda u:panel(u,v),edge if v!=.087 else acc,.0025,94)
        return panel
    def strap_plate(t,z,w,h,col,d,cut=0):
        def plate(u,v):
            return body(t+(u-.5)*w,z+(v-.5)*h+cut*abs(u-.5),d+.004*sin(u*pi)+.003*(1-v))
        patch('Scale',plate,8,6,col,chest)
        line(lambda u:plate(u,0),edge,.002,10)
        for u in [.14,.86]:
            ball('Stud',plate(u,.65),(.0036,)*3,edge,chest,7,4)
    if i==0:
        # Folded crane and wind-chime clasp
        collar(1.431,.044,ink)
        for b in [0,pi]:
            strip('Halter',b,1.19,b,1.38,lambda v:1.02+.52*v**3,ink)
            strip('Damask',b,1.018,b,1.186,lambda v:.95-.44*sin(pi*v)+.19*v,mix(ink,acc,.51))
            for s in [-1,1]:
                fan(b,1.29,b+s*.67,1.34,.071,4,acc,0x99d9f7,s*.063,.014)
                line(lambda t:body(b+s*(.05+1.04*t),1.179+.063*t+.018*sin(pi*t),.014),edge,lambda t:.001+.004*sin(t*pi))
                for j in range(4):
                    x=.145+.223*j
                    z=1.179+.063*x+.018*sin(x*pi)-.02
                    def spiral(t):
                        a=t*8.7+.72
                        return body(b+s*(x+.089*t*sin(a)),z-.022*t*cos(a),.013)
                    line(spiral,edge,lambda t:.0006+.0016*t,20)
                    ball('Pearl',spiral(0),(.0037,)*3,lite,chest,8,4)
                for j in range(2):
                    line(lambda t:body(b+s*(.06+.41*t+.102*sin(t*2*pi)+j*.35),1.04+.137*t,.011),edge,.002)
                for j in range(3):
                    line(lambda t:body(b+s*(.19+.047*j+.1*sin(5.6*t)),1.069+j*.024+.027*t,.014),edge,lambda t:.001+.0023*sin(pi*t),15)
            bead(b,1.307,.019,edge,.015)
            bead(b,1.307,.014,c.gem,.024)
            line(lambda t:body(b,1.303-.067*t,.02),edge)
            bead(b,1.238,.007,lite,.02)
            for j in range(3):bead(b,1.096+j*.04,.005,lite)
    elif i==1:
        collar(1.42,.053,acc)
        strip('Buff leather apron',0,1.012,0,1.256,lambda v:2.72-1.49*v**3,0x61332a)
        for j in range(3):
            strap_plate(-.66,1.218+j*.046,1.04,.065,mix(0x281e2b,0x747188,j*.27),.016+.004*j,.031)
        for j in range(4):line(lambda t:body(.12+.48*t,1.059+.033*j+.04*t,.016),0xf06036,.003,12)
        strip('Harness',-.91,1.018,.77,1.369,.31,0x2a2025,.08,.032)
        for j in range(7):bead(-.89+.23*j,1.022+j*.048,.005,edge,.034)
        for j in range(2):strap_plate(.48,1.246+j*.044,.48,.043,acc,.035,.011)
    elif i==2:
        mantle('Celestial stole',.216,.11,0x47316c,.047,5)
        strip('Midnight binding',-.61,1.025,.76,1.326,lambda v:.65+.4*v,acc,-.18)
        for j in range(3):arc(-.13,1.161,.45+.19*j,.057+.022*j,edge,.00155,0,tau,.016)
        for j in range(7):
            a=tau*j/7
            rosette(-.13+.64*cos(a),1.161+.079*sin(a),4,.016 if j%2 else .011,lite,2,.019)
        rosette(-.13,1.161,8,.045,edge,2,.019)
        bead(-.13,1.161,.012,acc,.026)
    elif i==3:
        collar(1.432,.078,0x3463a8)
        for j in range(5):strap_plate(0,1.061+j*.044,2.26,.048,mix(0xcadff7,lite,j/5),.008,.019)
        strip('Frost placket',-.43,1.021,-.52,1.329,.17,acc)
        for j in range(4):bead(-.46,1.072+j*.05,.009,0x203c65,.015)
        p=mantle('Polar hood',.218,.115,0x5d86b5,-.018,0,1.426)
        for j in range(39):
            r=.021+.007*sin(j*7)
            ball('Ruff',p(j/39,.09),(r,.024,.032+.01*cos(j*3.7)),mix(lite,0xaccae8,.34+.32*cos(j*11)),chest,10,7)
        rosette(.21,1.149,6,.041,acc,1.6,.019)
    elif i==4:
        collar(1.406,.061,0xb66c24)
        for s in [-1,1]:
            strip('Sun stole',s*.5,1.083,s*.84,1.368,.37,0xeaa543,-s*.34)
            fan(0,1.216,s*1.43,1.291,.117,8,0xdc8123,lite,s*.24)
            for j in range(5):
                line(lambda t:body(s*(.14+j*.184)*t,1.189-.14*t+.02*j*t,.009),edge,.003)
        necklace(1.277,.05,13)
        rosette(0,1.221,14,.069,0xffc652,1.3,.019)
        bead(0,1.221,.037,0xa74a27,.024)
        bead(0,1.221,.029,0xffeb79,.036)
    elif i==5:
        collar(1.417,.052,0x275331)
        strip('Placket',0,1.01,0,1.37,.26,ink)
        for j in range(4):ball('Toggle',body(0,1.064+.042*j,.015),(.032,.007,.006),0xffd488,chest,10,7)
        p=mantle('Leaf cape',.231,.139,0x215336,.05,9)
        for j in range(12):
            def leaf(u,v):
                x,y,z=p((j+.44*v)/12+.064*(u-.5)*sin(pi*v),.024+.8*v)
                return x*1.057,y*1.057,z
            patch('Felt leaf',leaf,7,20,[0x99c66b,0x51914f,0x7eb457][j%3],chest)
            line(lambda t:leaf(.5,t),0xf1cc6c,.0017)
        strip('Satchel strap',.91,1.032,-.77,1.255,.24,0x5b3924,0,.023)
    elif i==6:
        for s in [1,-1]:
            strip('Kimono wrap',s*.88,1.108,-s*.78,1.367,.61,0x95224c,0,.01 if s==1 else .017)
            strip('Lapel lining',s*.8,1.108,-s*.91,1.367,.19,lite,0,.014 if s==1 else .022,None)
        patch('Cherry obi',lambda u,v:body(tau*u,1.012+.134*v,.023+.006*sin(pi*v)),56,14,0xaf2a55,chest)
        for z in [1.03,1.087,1.131]:line(lambda t:body(t*tau,z,.031),edge,.003,64)
        for j in range(5):rosette(.54-.236*j,1.083+.026*cos(3*j),5,.031-.002*j,lite,.42,.034)
    elif i==7:
        collar(1.43,.054,0x18223f)
        strip('Double breasted jacket',0,1.016,0,1.325,lambda v:.87+.68*v,0x283c67)
        for s in [-1,1]:
            strip('Peak lapel',s*.13,1.173,s*.82,1.373,lambda v:.024+.59*sin(v*pi*.8),0x0f1932,s*.1,.015)
            for j in range(4):bead(s*(.29+.043*j),1.064+.046*j,.0075,edge,.015)
            for j in range(3):line(lambda v:body(s*(.59+.51*v),1.273+.011*j-.024*sin(pi*v),.022),edge,.0024)
        arc(0,1.318,.069,.009,edge,.003,d=.02)
        arc(0,1.278,.19,.02,edge,.003,pi,tau,.02)
        line(lambda t:body(0,1.316-.059*t,.02),edge,.003)
        line(lambda t:body(.24*(t-.5),1.296,.02),edge,.003)
    elif i==8:
        # Herbarium apron with princess sleeves, leaf tabs and glass ampoules.
        for s in [-1,1]:
            strip('Mint straps',s*.61,1.14,s*1.12,1.358,.281,acc,s*.065)
            line(lambda v:body(s*(.44+.22*sin(v*6)),1.029+.185*v,.013),0x539654,.003)
            for j in range(5):
                a=s*(.44+.22*sin(j*.963))
                def leaf(u,v):
                    return body(a+s*(.29*v+.112*(2*u-1)*sin(v*pi)),1.042+j*.03+.028*v,.014+.004*sin(pi*u))
                patch('Verbena',leaf,5,9,[0x338958,0x90ca66][j%2],chest)
        strip('Apron bib',0,1.012,0,1.217,lambda v:1.162-.45*v,0x23665b)
        for j in range(3):
            x,y,z=body(.232*(j-1),1.108,.023)
            loft('Ampoule',[(z-.032,x,y,.009,.009),(z-.027,x,y,.013,.013),(z+.009,x,y,.013,.013),(z+.014,x,y,.007,.007),(z+.025,x,y,.007,.007)],[0x66ded0,0xffb474,0xa2dd7d][j],chest,14)
            ball('Stopper',(x,y,z+.026),(.008,.008,.005),0x815845,chest,9,6)
        line(lambda t:body((t-.5)*.7,1.095,.039),0x995f32,.006)
        necklace(1.265,.048)
        rosette(-.67,1.267,6,.036,0xffdb88,.5,.016)
    elif i==9:
        # Desert dancer: diagonal soft sash and a long bias scarf.
        strip('Desert sash',.883,1.013,-.82,1.356,.984,0xcc4f20,-.013,.012)
        for j in range(5):
            line(lambda v:body(1.29-1.73*v-.195*j,1.015+.34*v,.019),0xfbac36 if j%2 else 0x953a21,.003)
        for j in range(2):
            line(lambda t:body(-1.04+2.22*t,1.22-.109*sin(t*pi)+.021*j,.022),edge,.0026,40)
        for j in range(9):
            t=.09+.103*j
            bead(-1.04+2.22*t,1.211-.109*sin(t*pi),.01,edge,.022)
        collar(1.427,.076,0xd56521)
        for j in range(2):
            def wave(u,v):
                f=1-v
                return (-.051-.078*f+.058*sin(4*f+j)+(u-.5)*(.07+.045*f),.061+.163*f+.02*cos(u*tau)+.022*j,1.396-f*(.49-.153*j)+.063*f*(u-.5))
            patch('Wind scarf',wave,14,27,[acc,0xff9c27][j],chest)
            for u in [.05,.95]:line(lambda v:wave(u,v),edge)
    elif i==10:
        # Radial scallop shell with a pearl net and layered scale corsage.
        necklace(1.262,.066,16)
        for s in [-1,1]:
            strip('Ocean halter',s*.63,1.239,s*.68,1.381,.142,0x82dff0,-s*.24)
            fan(0,1.183,s*.993,1.246,.083,8,0x38afa9,0xd1edff,s*.092,.017)
        bead(0,1.201,.026,lite,.022)
        bead(0,1.201,.019,0x7ad0e5,.034)
        for j in range(4):
            for k in range(6):
                t=(k-2.5)*.355+.085*(-1)**j
                def scale(u,v):
                    return body(t+.35*(u-.5),1.038+.035*j+.043*v-.015*sin(u*pi),.008+.005*(1-v))
                patch('Pearl scale',scale,8,6,mix(0x192569,0x52dfec,(j+.12*k)/4),chest)
                line(lambda u:scale(u,0),0xa7fbeb,.0015,10)
    elif i==11:
        # Tailored watchmaker waistcoat, gears, floating chain and ribbon tie.
        collar(1.412,.054,lite)
        for s in [-1,1]:
            strip('Waistcoat',s*.928,1.005,s*1.214,1.367,lambda v:1.923-.87*v**3,0x724330,-s*.12,.011)
            strip('Notched welt',s*.03,1.17,s*.85,1.361,lambda v:.036+.418*sin(v*pi),0x9a5840,-s*.167,.018)
            ball('Bowtie wing',(s*.025,-.094,1.346),(.031,.018,.019),acc,chest,14,8)
        bead(0,1.346,.015,ink,.024)
        for j in range(3):bead(0,1.062+.044*j,.009,edge,.016)
        line(lambda t:body(-.76+.92*t,1.184-.062*sin(pi*t),.022),edge,.0026)
        for t,z,r in [(-.686,1.189,.035),(-.374,1.211,.019),(.546,1.121,.024)]:
            arc(t,z,7*r,r,edge,.006,d=.022)
            arc(t,z,3*r,.45*r,edge,.003,d=.022)
            for j in range(10):
                th=tau*j/10
                line(lambda v:body(t+r*(6+3*v)*cos(th),z+r*(.86+.4*v)*sin(th),.022),edge,.0037,4)
            for j in range(4):
                line(lambda v:body(t+7*r*v*cos(j*pi/2),z+r*v*sin(j*pi/2),.022),edge,.0019,6)
    elif i==12:
        # Stormbird breastplate. The forked bolt links overlapping chevrons.
        collar(1.422,.064,0x201747)
        strip('Black storm halter',0,1.151,0,1.381,lambda v:2.2-1.036*v,0x3b2c69)
        for j in range(4):
            strap_plate(0,1.057+.039*j,1.98+.095*j,.049,mix(0x1f1c48,0x6852a3,j/4),.012+j*.003,.094)
        for s in [-1,1]:
            for j in range(3):
                strip('Flight chevron',0,1.145+j*.046,s*(1.61-.143*j),1.284+.032*j,lambda t:.03+.77*sin(pi*t),[0x564993,0x8274bf,0x35296b][j],s*.258,.022+j*.004)
        bolt=[(.174,1.362),(-.137,1.26),(.077,1.262),(-.142,1.173)]
        for (a,b),(x,z) in zip(bolt,bolt[1:]):
            line(lambda v:body(a+(x-a)*v,b+(z-b)*v,.038),0xa4f5ff,.007)
    elif i==13:
        # Slate lamellar vest and ochre bindings over a high padded gorget.
        collar(1.42,.074,0x8f624a)
        mantle('Gorget',.157,.086,0x73503d,0,6,1.396)
        for j in range(5):
            for k in range(7):
                t=(k-3)*.381
                strap_plate(t,1.045+.049*j+.04*abs(t),.37,.06,[0x9c7252,0x795348,0xaa845f][(k+j)%3],.009+.003*j,.017)
        for s in [-1,1]:
            strip('Padded baldric',s*.71,1.027,s*1.064,1.353,.22,ink,0,.032)
            for j in range(5):bead(s*(.736+.061*j),1.068+.057*j,.007,edge,.037)
        for j in range(3):
            t=.024+j*.041
            line(lambda u:body(t*7*sin(tau*u)**3,1.198+t*cos(tau*u)**3,.029),edge,.003)
    elif i==14:
        # Vermilion firebird with one rising shoulder and curved red feathers.
        strip('Flame sash',-.679,1.036,.748,1.365,lambda v:.914-.32*v,0xc02b18,-.11)
        for s in [-1,1]:
            for j in range(2):
                fan(0,1.114+.062*j,s*(1.36-.22*j),1.266+.024*s,.126-.029*j,6,0xcd2a19,0xffb72e,s*.33,.013+j*.009)
            for j in range(5):
                line(lambda v:body(s*(.712-.112*j)*v,1.026+.156*v+.036*sin(v*pi),.011),0xff8429,.0021)
        for j in range(3):
            strip('Phoenix crest',0,1.177,.303*(j-1),1.34-.037*abs(1-j),lambda v:.021+.18*sin(pi*v),[0xba2114,0xff9824,0xb72d28][j],.14,.029)
        bead(0,1.168,.021,edge,.026)
        bead(0,1.168,.015,0x9c1328,.037)
    else:
        # Layered moon-seer robes. Crescent inlay and three orbit chains.
        collar(1.439,.082,0x311443)
        for s in [-1,1]:
            strip('Ritual stole',s*.46,1.016,s*.83,1.362,lambda v:.88-.393*sin(pi*v),0x5a277a,s*.21)
            for j in range(4):
                bead(s*(.47+.067*j),1.056+.039*j,.0055,lite,.014)
        mantle('Eclipse mantle',.237,.133,0x32193f,.013,4,1.42)
        for j in range(3):
            line(lambda t:body((t-.5)*2.31,1.218-(.117-.031*j)*sin(t*pi),.019),0xb794cf,.0018)
        def crescent(u,v):
            t=-.27*pi+v*1.48*pi
            return body(-.37*sin(t)+.237*u*sin(v*pi),1.189+.061*cos(t),.023+.005*sin(pi*u))
        patch('Crescent',crescent,10,32,0xf3e6b8,chest)
        rosette(.104,1.16,4,.026,lite,1.69,.026)
    if i==0:
        for s in (-1,1):
            line(lambda u:body(s*(.14+.48*u),1.298+.066*u,.022),edge,.0023)
        bead(0,1.305,.013,edge,.025)
        bead(0,1.305,.009,0x83c5ff,.031)
    if i==4:
        for j in range(16):
            a=tau*j/16
            line(lambda t:body((.234+.149*t)*sin(a),1.221+(.032+.026*t)*cos(a),.039),
                 0xffd676,lambda t:.0036-.003*t,9)
        bead(0,1.221,.018,0xfff4ae,.049)
    if i==10:
        for s in (-1,1):
            line(lambda t:body(s*(.02+.79*t),1.212+.04*t*t,.032),0xc6edff,.0022,24)
            for j in range(4):
                t=.13+.2*j
                bead(s*(.02+.79*t),1.212+.04*t*t,.0058,0xe2f8ff,.033)
    # The collar brooch has a recessed bezel, opposing arches and a hanging
    # drop. Size and location follow the individual collar or cravat.
    if i in (0,4,5,7,11,15):
        h=[1.385,0,0,0,1.385,1.38,0,1.393,0,0,0,1.386,0,0,0,1.39][i]
        r=.022 if i in (4,5,11) else .015
        y=-[.065,0,0,0,.067,.074,0,.069,0,0,0,.069,0,0,0,.071][i]
        def bezel(t):
            return (1.29*r*cos(t*tau),y-.004,h+r*sin(t*tau))
        line(bezel,edge,.0026,36)
        ball('Collar pin',(0,y,h),(r*1.22,.006,r*.94),ink,chest,16,8)
        ball('Cut glass',(0,y-.006,h),(r*.87,.008,r*.74),c.gem,chest,10,6)
        ball('Cabochon light',(-.003,y-.014,h+.003),(.0025,)*3,lite,chest,8,4)
    if i in (0,4,8,10,14):
        # Curved princess seams following the bust and converging at the waist.
        for side in (-1,1):
            for j in range(2):
                def curve(u):
                    t=.085+j*.19+(.88-j*.27)*u+.09*sin(u*tau)
                    return body(side*t,1.026+(.213+.016*j)*u,.018+.009*sin(pi*u))
                line(curve,edge,lambda t:.0011+.0014*sin(pi*t),32)
            for j in range(4):
                t=.26+.16*j
                bead(side*t,1.078+.032*j,.004,edge,.023)
    if i in (1,5,7,11,13):
        for side in (-1,1):
            line(lambda t:body(side*(.26+.63*t),1.037+.252*t,.013),mix(base,edge,.61),.00145,28)
    if i==6:
        for j in range(2):
            for side in (-1,1):
                rosette(side*(.52+.19*j),1.202+.05*j,5,.016,lite,.62,.013,side*.32)
    if i not in (0,6,9):
        for s in [-1,1]:
            strip('Back seam',pi+s*.87,1.031,pi+s*.42,1.34,.163,trim,s*.19)
        if i in (2,4,8,10,12,14):
            strip('Back tie',pi,1.219,pi,1.379,lambda v:.07+.895*v,acc)
    loft('Undercoat',[(.845 if not m else .801,0,0,.155*w,.101),(.865 if not m else .824,0,0,.165*w,.112),(.89,0,0,.157*w,.115),(.986,0,0,.118*w,.094)],ink,hips)
    # Pleated hem. Pleat ridges follow through borders and inset motifs.
    def skirt(t,v,d=0):
        f=1-v
        h=(F+(B-F)*(.5-.5*cos(t))**(1.7 if m else .95)+A*sin(t))
        h+=(.008 if style in (0,1) else .018)*cos(t*N)
        h=h*(.86+.14*(1-cos(t))*.5) if not m else h
        z=1.012-f*h
        fac=min(1,(1.012-z)/.155)
        rx=(.114+.055*fac)*w+(R*(.84 if not m else .93)-.169*w)*f*f
        ry=.086+.04*fac+(R*.685-.126)*f*f
        fold=(.011*cos(N*t)-.004*cos(2*N*t))*f**1.3
        return ((rx+fold+d)*sin(t),-(ry+fold+d)*cos(t),z)
    import silk as silkmod; silkmod.couture(c,skirt,patch,gold,base,trim)
    for j in range(N):
        def leaf(u,v,d=0):
            return skirt((j+u-.5)*tau/N,v,d)
        hue=(trim if j%2 else base) if style in (2,4) else (base if j in (0,N//2) else mix(trim,ink,.32 if j%2 else .12))
        for a,b,col in [(0,.021,gold),(.021,.082,ink),(.082,.103,silk),(.103,1,hue)]:
            patch('Fan pleat',lambda u,v:leaf(u,a+v*(b-a)),12,10 if b==1 else 1,col,hips)
        if i in (0,2,7,12,15) and (j%2==0 or N<=8):
            for s in [-1,1]:
                tube('Hem tracery',[leaf(.5+s*u,.12+v,.002) for u,v in [(0,0),(.08,.043),(.136,.084),(.08,.131),(0,.231)]],.0019,gold,hips,5)
            patch('Inlay',lambda u,v:leaf(.5+(u-.5)*.117*sin(v*pi),.165+.104*v,.003),3,5,c.gem,hips)
    gold=edge
    # Diagonal sash. The raised tip wraps over a contrasting girdle.
    def sash(t,v,d=0):
        z=.952+.077*v+(.016*sin(t+.4*i)+.024*abs(sin(t))-.009*cos(4*t) if i in (0,2,4,8,10,14) else .018*sin(t)*(i%2))
        return (((.123+(.996-z)*.33)*w+d)*sin(t),-(.097+(.996-z)*.18+d)*cos(t),z)
    patch('Satin sash',lambda u,v:sash(u*tau,v,.005),72,9,mix(ink,acc,.31),hips)
    for v in [0,1]:
        patch('Turned lining',lambda u,r:sash(tau*u,v,.005-.025*(r if v==1 else 1-r)),72,1,ink,hips)
    patch('Oblique binding',lambda u,v:sash(u*tau,.27+.18*sin(u*tau)+v*.26,.009),72,3,acc,hips)
    for v in [.02,.92]:
        line(lambda u:sash(u*tau,v,.008),gold,.00215,90,hips)
    for s in ([-1,1] if i in (0,4,6,8,10,14) else []):
        for j in range(2):
            line(lambda u:sash(s*u*1.11,.5+(.22+.06*j)*sin(tau*u+j*pi),.011),gold,.0018,28,hips)
    if i in (0,2,4,7,8,10,12,14,15):
        # Circlets traced over the actual curvature of the sash. In frontal
        # projection the clasp was previously too narrow and detached.
        for s in (-1,1):
            def loop(t):
                x=.15+.92*t
                return sash(s*x,.51+.27*sin(pi*t)-.10*t,.017)
            line(loop,gold,.0022,27,hips)
            for j in range(3):
                ball('Belt stud',loop(.23+.23*j),(.004,)*3,gold,hips,8,5)
    for y in ([-.112,.111] if i in (0,2,4,7,8,10,12,14,15) else [.111]):
        ball('Buckle',(0,y,1),(.035,.016,.023),gold,hips,8,6)
        ball('Enamel',(0,1.092*y,1),(.028,.011,.019),ink,hips,8,6)
        ball('Jewel',(0,1.17*y,1),(.017,.01,.014),c.gem,hips,8,6)

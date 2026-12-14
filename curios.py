"""Quest exhibits. Geometry is appended to rooms' current mesh, in local metres."""
from rooms import *

_brass='c77c34'
_ice='a6efff'
_pink='fb7aa8'
_ivory='fff0ce'
_leaf='407e52'
_violet='9152d3'
_ruby='df4449'
_lapis='334794'

def _lathe(x,y,rows,n=12):
    """Join profile rings, leaving their interiors free of hidden cap faces."""
    prev=None
    for h,r,c in rows:
        row=[V((x,y,h))+p for p in ring(n,r,pi/n)]
        if prev is None:
            polygon(c,row,-Z)
        else:
            for j in range(n):
                a,b=prev[j-1],prev[j]
                polygon(c,[a,b,row[j],row[j-1]],((a+b)*.5-V((x,y,a.z))).normalized()*(h-a.z)+Z*(r0-r))
        prev=row
        r0=r
    polygon(c,prev,Z)

def _round(p,r,c,n=10,h=1):
    _lathe(p.x,p.y,[(p.z+r*h*sin(j*pi/6),r*max(.045,cos(j*pi/6)),c) for j in range(-3,4)],n)

def _torus(p,u,v,r,w,c,n=18):
    pts=[p+(u*cos(i*pi*2/n)+v*sin(i*pi*2/n))*r for i in range(n)]
    for j,b in enumerate(pts):
        tube(c,pts[j-1],b,w,n=5)

def _star(p,u,v,r,c,N=8):
    for i in range(N):
        a=i*2*pi/N
        axis=u*cos(a)+v*sin(a)
        wing=u*sin(a)-v*cos(a)
        tip=p+axis*r*(.72 if i%2 else 1)
        normal=u.cross(v)
        polygon(c,[p,tip,p+wing*r*.1],normal)
        polygon(_brass,[p,tip,p-wing*r*.1],normal)

def _bell(x,y,z,r):
    _lathe(x,y,[(z+r*h,r*d,c) for h,d,c in [
        (0,1,dark),(.11,1,gold),(.18,.84,_brass),(.26,.8,amber),
        (1,.59,_brass),(1.08,.61,pale),(1.27,.37,gold),(1.31,.18,_brass)]],14)
    _round(V((x,y,z-.035)),r*.19,gold,6)
    _torus(V((x,y,z+r*1.46)),X,Z,r*.21,r*.063,gold,10)
    _star(V((x,y+.72*r,z+.61*r)),X,Z,r*.31,light,6)

def _bells(s):
    for k in (-1,1):
        x=k*.62*s
        box(wood,x,0,s*.54,s*.085,s*.1,s*1.08)
        box(oak,x,0,.04*s,s*.18,s*.61,s*.08)
        for h in (.12,.98):
            box(gold,x,0,h*s,s*.115,s*.13,s*.052)
        beam(wood,(x,0,.72*s),(x*.68,0,1.03*s),.062*s)
    beam(oak,(-.78*s,0,1.05*s),(.78*s,0,1.05*s),.084*s)
    for j in (-1,0,1):
        x=j*.39*s
        r=s*(.205-.052*abs(j))
        b=.99*s-r*1.58
        _bell(x,0,b,r)
        if s>1:
            for k in (-1,0,1):
                a=V((x+k*.08,0,b-.13));q=V((x+k*.11,.015*k,b-.59+.09*k))
                tube(_ice,a,q,.025,n=6)
                tube(gold,a+Z*.17,a,.012,n=5)
                tube(_ice,q,q-Z*.095,.054,.003,5)
                tube(gold,q+Z*.058,q,.015,.054,5)

def _crystals(s,c,tip):
    drum(navy,0,.108*s,.476*s,.405*s)
    drum(gold,.091*s,.037*s,.424*s)
    for j in range(7):
        a=j*2.4
        u=V((sin(a),cos(a),0))
        p=Z*.114*s+u*.237*s*(j>0)
        q=p+s*((.103 if j else 0)*u+(.94 if not j else .31+.18*sin(a+1.2))*Z)
        r=s*(.092 if j else .155)
        tube(tint(c,.82+.14*(j%4)),p,q,r*.71,r,n=6)
        tube(tip,q,q+(q-p).normalized()*1.65*r,r,.002,6)

def _lamp():
    _lathe(0,0,[(0,.28,dark),(.08,.35,_brass),(.12,.3,gold),(.21,.23,navy),(.66,.23,light),(.696,.31,gold),(.9,.066,glass),(.962,.048,gold)],8)
    for p in ring(8,.235,pi/8):
        tube(gold,p+Z*.19,p+Z*.67,.019,n=5)
        tube(_brass,p*1.33+Z*.689,p*.2+Z*.91,.02,n=5)
    _torus(Z*1.029,X,Z,.1,.016,_brass,12)
    _star(V((0,.219,.43)),X,Z,.193,amber,6)

def _score(chart=False):
    """Tilted lectern and inlaid chart or notes, facing the front door."""
    p=V((0,.011,.64))
    rise=(Z-Y*.54).normalized()
    f=X.cross(rise)*-1
    drum(_brass,0,.072,.32,.25)
    drum(wood,.072,.56,.054)
    for i in (-1,1):
        tube(gold,(0,0,.26),p+i*.37*X-rise*.27,.027,n=7)
    def panel(c,o,w,h,d):
        a=[o+X*(k*w*.5)+rise*(b*h*.5) for k,b in ((1,1),(1,-1),(-1,-1),(-1,1))]
        shell(c,a,[v+f*d for v in a])
    panel(wood,p,1.14,.792,.052)
    if chart:
        panel({2:navy,3:wood}.get(chart,plaster),p+f*.052,1.017,.68,.01)
        if chart==2:
            for j in range(5):
                panel(jade,p+f*.064+rise*(j*.033-.199),.71-j*.099,.014,.005)
            _star(p+f*.065+rise*.101,X,rise,.143,gold)
            for j in range(15):
                tube(light,p+f*.066+X*.39*cos(j*2)+rise*.247*sin(j*3),p+f*.081+X*.39*cos(j*2)+rise*.247*sin(j*3),.009,n=5)
        elif chart==3:
            _star(p+f*.064,X,rise,.26,amber,5)
            for j in (-1,1):
                _star(p+f*.064+X*j*.288,X,rise,.097,_ruby,5)
        else:
            _star(p+f*.064,X,rise,.21,_brass)
            if chart==4:
                for i in range(8):
                    panel(blue,p+f*.066+X*.329*sin(i*1.3)+rise*.237*cos(i*1.3),.071,.036,.007)
            else:
                for j in (-1,1):
                    beam(_leaf,p+f*.068+X*j*.32-rise*.132,p+f*.068+X*j*.281+rise*.11,.039)
        for j in (-1,1):
            a=p+X*j*.51+f*.08
            tube(pale,a-rise*.39,a+rise*.39,.04,n=8)
            for b in (-1,1):
                tube(gold,a+rise*b*.39,a+rise*b*.43,.055,n=8)
                _star(p+X*j*.35+rise*b*.23+f*.065,X,rise,.061,glass,6)
        return
    for j in (-1,1):
        a=p+X*j*.248+f*.052
        panel(_ivory,a,.48,.677,.03)
        for row in (-1,0,1):
            b=a+rise*.201*row+f*.031
            for i in range(5):
                panel(_brass,b+rise*(i-2)*.023,.421,.006,.003)
            if chart is None:
                if row:
                    tube(_brass,b+f*.008,b+f*.011,.027,n=7)
                continue
            for i in range(5):
                m=b+X*(i-2)*.073+rise*(.019*((i*row+j)%4)-.041)
                tube(navy,m+f*.004,m+f*.013,.016,n=6)
                beam(navy,m+X*.011+f*.01,m+X*.011+rise*.064+f*.01,.009)

def _hourglass(scale=1):
    s=scale
    for z in (0,.84):
        drum(_brass,z*s,.079*s,.31*s)
        drum(gold,(z+.029)*s,.023*s,.331*s)
    for p in ring(4,.266,pi/4):
        tube(oak,(p+Z*.07)*s,(p+Z*.85)*s,.025*s,n=7)
    _lathe(0,0,[(s*h,s*r,c) for h,r,c in [(.077,.151,_ice),(.16,.217,gold),(.22,.206,pale),(.45,.024,_ice),(.64,.164,pale),(.67,.178,amber),(.762,.21,_ice),(.842,.162,_ice)]])

def _pot(c):
    _lathe(0,0,[(0,.15,c),(.05,.198,gold),(.29,.262,c),(.344,.258,gold),(.42,.172,c),(.446,.201,_brass),(.49,.104,c)],16)
    _round(Z*.532,.059,gold)
    tube(c,(-.17,0,.232),(-.37,0,.28),.098,.06)
    tube(c,(-.37,0,.28),(-.438,0,.43),.063,.049)
    tube(gold,(-.438,0,.43),(-.449,0,.46),.064,.068)
    if c==jade:
        tube(c,(.17,0,.232),(.37,0,.28),.098,.06)
        tube(c,(.37,0,.28),(.438,0,.43),.063,.049)
        tube(gold,(.438,0,.43),(.449,0,.46),.064,.068)
        arch(wood,0,0,.31,.287,.041,.039)
    else:
        _torus(V((.274,0,.252)),X,Z,.154,.034,_brass,16)
    for j in range(10):
        a=j*pi/5
        _round(V((.238*sin(a),.238*cos(a),.209)),.024,light,5,1.61)

def _telescope():
    o=Z*.501
    v=V((1,0,.38))
    for p in ring(3,.32):
        tube(oak,p+Z*.02,o,.036,.022,6)
        tube(gold,p,p+Z*.069,.04,n=6)
    _round(o,.087,gold,8)
    for l,d,r,c in [(-.464,.23,.047,_brass),(-.267,.687,.088,navy),(-.291,.084,.101,gold),(.074,.041,.096,_brass),(.324,.112,.118,gold),(.436,.009,.101,blue)]:
        tube(c,o+l*v,o+(l+d)*v,r,n=12)

def _annex_item(i,j):
    if i==0 and not j:
        _lathe(0,0,[(k*.034,.239+k*.013,oak if k%2 else amber) for k in range(7)])
        for a in range(6):
            x=.206*sin(a*pi/3);y=.206*cos(a*pi/3)
            _round(V((x,y,.257)),.101,'d2813f' if a%2 else 'f0aa54',10,1)
            for b in (-1,0,1):
                box(pale,x+.037*b,y,.36-.011*abs(b),.012,.08,.01)
        arch(oak,0,0,.2,.308,.041,.034)
    elif (i==0 and j) or (i==3 and not j):
        _pot(_brass if not i else jade)
    elif i==1 and not j:
        for k,c in enumerate((wine,blue,wood,navy)):
            x=sin(k*4)*.052
            box(c,x,0,.061+k*.12,.594,.41,.12)
            box(_ivory,x,.024,.061+k*.12,.579,.372,.072)
            box(gold,x-.23,.217,.061+k*.12,.023,.02,.103)
        diamond(0,0,.483,.148,.1,gold)
    elif i==1:
        _lathe(0,0,[(0,.13,navy),(.136,.16,glass),(.18,.082,navy),(.212,.092,gold)])
        p=Z*.153
        v=V((.308,0,.78))
        tube(gold,p,p+v,.015,.004,5)
        for k in range(12):
            q=p+v*(.19+k*.058)
            for sign in (-1,1):
                tube(_ivory if k%3 else pale,q,q+v*.14+X*sign*.118*sin((k+.6)*pi/12),.031,.008,5)
    elif i==2 and not j:
        _lathe(0,0,[(0,.131,jade),(.046,.16,pale),(.22,.295,jade),(.25,.31,light),(.25,.287,pale),(.1,.14,_ivory)])
        for p in ring(12,.24):
            _round(p+Z*.163,.041,_ivory,6,.94)
    elif i==2:
        drum(jade,0,.32,.128,.16)
        drum(pale,.301,.035,.169)
        for k,p in enumerate(ring(7,.19)):
            q=p+Z*(.61+.103*cos(4*k))
            tube(oak,p*.33+Z*.2,q,.022,n=5)
            tube(gold,q,q+Z*.061,.028,.036,6)
            tube((wine,navy,sage)[k%3],q+Z*.061,q+Z*.192,.039,.001,6)
    elif i==3:
        for k,x in enumerate((-.192,0,.192)):
            h=.55+.18*cos(k+1.94)
            drum(_leaf,0,h,.089,x=x)
            for j2 in (h*.33,h*.66,h):
                drum(sage,j2,.029,.098,x=x)
            drum(wood,h+.029,.006,.069,x=x)
    elif i==4 and not j:
        _lathe(0,0,[(0,.2,oak),(.121,.29,pale),(.36,.277,'e7b775'),(.51,.102,pale),(.561,.096,wine),(.664,.172,pale)])
        _star(V((0,.285,.237)),X,Z,.082,wine)
    elif i==4:
        box(oak,0,0,.028,.526,.49,.056)
        for a in (-1,1):
            box(oak,0,.214*a,.156,.53,.047,.263)
            box(wood,.236*a,0,.156,.061,.411,.263)
        box(gold,0,0,.222,.41,.372,.066)
        for k in range(-3,4):
            box(pale,k*.06,.24,.208,.012,.011,.045+.051*(k%2))
    elif i==5 and not j:
        _telescope()
    else:
        _hourglass(.82)

def annex(i):
    """Additional stations against the entrance wall of each original room."""
    for j in range(2):
        x=2*j-1
        side(0,x*(2.1 if i<3 else 3.5),3.11 if i<3 else 3.45)
        # Chamfer the corner beside the old sideboard, keeping the aisle clear.
        edge=[(-.575,-.4),(.16,-.4),(.575,.065),(.575,.4),(-.575,.4)]
        if i>=3:
            edge=[(-.575,-.4),(.575,-.4),(.575,.4),(-.575,.4)]
        for h,c,k,d in ((0,wood,.82,.079),(.079,dark,.69,.592),(.671,gold,.895,.033),(.704,oak,1,.093),(.797,[wine,navy,jade,_leaf,clay,_lapis][i],.945,.015)):
            a=[V((x*u*k,v*k,h)) for u,v in edge]
            shell(c,a,[p+Z*d for p in a])
        for t in (-1,1):
            _star(V((0,t*.277,.38)),X*t,Z,.141,gold,6)
        side(-x*1.06,x*(2.1 if i<3 else 3.5),3.11 if i<3 else 3.45,.812)
        _annex_item(i,j)
    side(0)

def _dial(outside=False):
    s=1 if outside else .43
    h=1.16 if outside else .447
    _lathe(0,0,[(z*h,r*s,c) for z,r,c in [(0,.8,stone),(.13,.84,pale),(.2,.62,gold),(.34,.39,oak),(.78,.24,glass),(.9,.36,gold),(1,.45,_brass)]],16)
    o=Z*h
    rise=Y*.814-Z*.581
    f=X.cross(rise)
    tube(_brass,o-f*.09*s,o,s,.958*s,32)
    tube(gold,o,o+f*.04*s,.91*s,n=32)
    o+=f*.042*s
    _star(o,X,rise,s*.69,_brass,16)
    for j in range(36):
        a=j*pi/18
        v=X*sin(a)+rise*cos(a)
        beam(red if j==18 else dark,o+v*s*(.701 if j%3==0 else .779),o+v*.882*s,.022*s)
    if outside:
        p=[o+f*.5*s-X*.016,o-X*.016,o+rise*.69-X*.016]
        shell(wood,p,[q+X*.032 for q in p])
        beam(pale,p[0],p[2],.054)
    else:
        tube(wine,o+f*.022+rise*.31,o+f*.022-rise*.31,.014,.025,5)
        _round(o,.042,light,6)

def _lotus(s):
    _lathe(0,0,[(s*h,s*r,c) for h,r,c in [(0,.46,glass),(.092,.54,gold),(.133,.465,_leaf),(.23,.36,jade)]])
    for k in range(3):
        for i in range(8):
            a=i*pi/4+k*pi/8
            d=X*cos(a)+Y*sin(a)
            u=Y*cos(a)-X*sin(a)
            p=Z*.202*s+d*.08*s
            q=Z*(.373+.12*k)*s+d*(.63-.138*k)*s
            v=Z*(.51+.24*k)*s+d*(.94-.265*k)*s
            l=q+u*.31*s;r=q-u*.31*s;m=q+Z*.118*s
            base=(_leaf,'e8589a',_pink)[k];tip=(sage,'ffa0be',_ivory)[k]
            for w in (l,r):
                polygon(base,[p,m,w],Z)
                polygon(tip,[v,m,w],Z)
                polygon(base,[p,m-Z*.16*s,w],-Z)
                polygon(tip,[v,m-Z*.16*s,w],-Z)
            if k==2 and i in [0,3,6]:
                _round(m+.033*Z*s,.031*s,blue,6)
    _round(Z*.704*s,.207*s,light,8,1.76)

def _palette(glaze):
    box(wood,0,0,.043,1.16,.73,.086)
    for i,c in enumerate((red,amber,sage,jade,blue,_violet,wine,navy)):
        x=(i%4-1.5)*.272
        y=(i//4-.5)*.317
        if glaze:
            box(_ivory,x,y,.113,.244,.281,.054)
            box(c,x,y,.144,.201,.245,.012)
        else:
            drum(clay,.086,.099,.081,.127,10,x,y)
            drum(c if i else dark,.185,.012,.109,n=10,x=x,y=y)
    for j in (-1,1):
        box(_brass,j*.55,0,.131,.045,.72,.091)
        box(oak,0,j*.349,.131,1.12,.044,.091)

def _brazier(s=1,h=0):
    _lathe(0,0,[(h+z*s,r*s,c) for z,r,c in [(0,.32,wood),(.062,.35,gold),(.15,.18,navy),(.313,.37,dark),(.374,.403,_brass),(.383,.354,red)]])
    for j in range(9):
        a=j*pi*2/9;p=Z*(h+.372*s)+(X*cos(a)+Y*sin(a))*.219*s
        tube(clay,p,p+Z*(.279+.117*sin(j*4))*s,.112*s,.004,5)
        tube(gold,p,p+Z*(.18+.066*sin(j*4))*s,.085*s,.005,5)
    tube(amber,(0,0,h+.381*s),(0,0,h+.896*s),.197*s,.011,8)

def _kiln():
    _lathe(0,0,[(-.25,1.1,stone),(.185,1.16,'6e5e5e'),(.261,1.047,_brass),(1.1,1.04,'85412d'),(1.539,.68,clay),(1.594,.68,oak),(1.767,.385,stone),(2.24,.331,'524958'),(2.394,.448,'63545a')],16)
    for j in range(3):
        drum('714231',.4+j*.31,.035,1.052,n=16)
    arch(stone,0,.987,.595,.466,.16,.126)
    tube(dark,(0,.997,.595),(0,1.074,.595),.471,n=18)
    box(dark,0,1.047,.443,.949,.083,.341)
    for j in range(-3,4):
        tube(amber,(.105*j,1.106,.296),(.104*j+.053,1.104,.837-abs(j*.112)),.085,.004,6)
    for s in (-1,1):
        box(stone,.526*s,.963,.442,.121,.198,.318)

def _harp():
    drum(_brass,0,.131,.353,.311,10)
    points=[(-.361,1.121),(-.206,1.174),(.026,1.004),(.204,.932),(.349,.986)]
    beam(gold,(-.334,0,.142),(-.396,0,1.191),.087)
    beam(_brass,(-.317,0,.097),(.386,0,1.018),.118)
    beam(wood,(-.332,0,.11),(-.149,0,.11),.152)
    for (x,z),(u,v) in zip(points,points[1:]):
        beam(gold,(x,0,z),(u,0,v),.074)
    for i in range(7):
        x=-.258+i*.081
        for (a,b),(c,d) in zip(points,points[1:]):
            if a<=x<c:
                y=b+(d-b)*(x-a)/(c-a)
                tube(pale if i%3 else _pink,(x,0,.132+1.31*(x+.287)),(x,0,y),.008,n=5)
                _round(V((x,.037,y)),.026,amber,6)
    for x,z in points[::4]:
        _round(V((x,0,z)),.064,gold,8)
        _round(V((x,.041,z)),.046,_violet,6)

def _fork():
    drum(navy,0,.102,.33,.241)
    drum(gold,.099,.055,.242,.22)
    drum(_ice,.146,.44,.046)
    for j in (-1,1):
        beam(_ice,(0,0,.508),(.14*j,0,.652),.056)
        beam(_ice,(.14*j,0,.638),(.14*j,0,1.187),.052)
        box(gold,.14*j,0,1.102,.069,.069,.037)

def _kite(s):
    o=Z*.788*s
    for a in (-1,1):
        l=o+X*(a*.608*s)
        for b in (-1,1):
            p=o+Z*(b*.493*s)
            triangle=[o,l,p]
            shell(wine if a*b<0 else _ruby,triangle,[q+.023*s*Y for q in triangle])
            beam(gold,l,p,.017*s)
        for j in range(4):
            _round(l-X*a*(.086+.061*j)*s+.035*Y*s,.02*s,gold,6)
        beam(amber,(0,0,.323*s),(a*.294*s,0,.042*s),.036*s)
        box(_ruby,a*.294*s,0,.04*s,.119*s,.071*s,.08*s)
    _star(o+.027*s*Y,X,Z,.293*s,gold)
    drum(wood,0,1.31*s,.024*s,n=6)
    beam(oak,o-.651*s*X,o+.651*s*X,.022*s)
    box(wood,0,0,.028*s,.754*s,.291*s,.056*s)

def _coral(s):
    _lathe(0,0,[(0,.58*s,stone),(.106*s,.541*s,glass),(.166*s,.433*s,blue)])
    def twig(p,d,r,count):
        q=p+d
        tube(_ruby if count>=3 else _pink,p,q,r,.8*r,7)
        _round(q,r*.88,'ffac87' if count==0 else _pink,6)
        if count:
            for i in (-1,1):
                v=V((d.x*.56+i*.119*s,d.y*.21+i*.031*s*(count-1.3),d.z*.79*(1+i*.116)))
                twig(q,v,r*.725,count-1)
    for j in (-1,0,1):
        twig(V((.123*j,-abs(j)*.136,.138))*s,V((j*.173,0,.317-.081*abs(j)))*s,.075*s,3)
    for j in range(8):
        _round(V((.348*cos(j*.411),.312*sin(j*.411),.164))*s,.062*s,plaster if j%3 else amber,6)

def _shell():
    # A ridged spiral tapers around the up-tilted central axis.
    center=Z*.707
    u=(X+.32*Z).normalized()
    v=Y.cross(u)
    for i in range(40):
        t=i/40
        def point(a):
            return center+u*(a-.5)*1.1+(.29-.28*a)*(v*cos(a*18)+Y*sin(a*18))
        p=point(t);q=point(t+.025)
        d=.16*(1-t)+.012
        tube(_ivory if i%3 else 'ffb795',p,q,d,d*.94,8)
        if i%3==0:
            tube(_ivory,p,p-v*(.1*(1-t)),d*.49,.006,5)
    tube('ffb795',center-.33*u,center-.55*u,.21,.325,14)
    tube('ad5650',center-.551*u,center-.559*u,.26,.268,14)
    drum(gold,0,.093,.35,.323)
    drum(_brass,.093,.426,.131,.069)

def _pearls():
    box(wood,0,0,.106,.985,.49,.212)
    box(navy,0,0,.217,.959,.456,.022)
    box(_brass,0,-.22,.475,.984,.076,.58)
    box(glass,0,-.171,.472,.875,.03,.502)
    _star(V((0,-.151,.534)),X,Z,.173,pale)
    for i in (-1,0,1):
        _round(V((i*.304,.038,.369)),.15,_ivory if i<=0 else amber,14)

def _scallop():
    drum(jade,0,.106,.296,.367,n=16)
    for j in range(-6,7):
        a=j*.189
        p=V((0,.13,.117));q=V((.49*sin(a),.13-.565*cos(a),.27))
        tube('f9beac' if j%2 else _ivory,p,q,.014,.074,8)
        _round(q,.072,_ivory,7)
    _round(V((0,-.074,.303)),.133,light,12)

def _ore():
    for j in range(8):
        drum(oak if j%2 else amber,j*.039,.04,.34+j*.013,.352+j*.013)
    for j in range(11):
        a=j*2*pi/11
        p=V((.298*sin(a),.298*cos(a),.31))
        _round(p,.114,[stone,'714943',clay][j%3],6,.83+.31*sin(a*3))
    arch(wood,0,0,.28,.423,.049,.043)

def _ceramic():
    _lathe(0,0,[(0,.19,wood),(.063,.247,gold),(.34,.374,_lapis),(.513,.33,blue),(.693,.156,_lapis),(.742,.237,gold),(.77,.217,plaster)],16)
    for j in (-1,1):
        _torus(V((j*.328,0,.54)),X,Z,.143,.041,_brass if j==1 else gold,12)
    for j in range(8):
        a=j*pi/4
        v=X*cos(a)+Y*sin(a)
        _star(v*.364+Z*.366,Y*cos(a)-X*sin(a),Z,.097,pale,6)

def _spools():
    for k,c in enumerate((wine,gold)):
        x=.263*(2*k-1)
        for h in (.002,.593):
            drum(wood,h,.046,.239,n=12,x=x)
        for j in range(14):
            drum(c if j%2 else tint(c,.87),.048+j*.039,.039,.193,n=12,x=x)
        drum(_brass,.633,.064,.051,x=x)

def _windmill():
    _lathe(0,0,[(-.22,.581,stone),(.173,.584,wood),(1.68,.342,plaster),(1.76,.471,oak),(2.16,.04,_lapis)])
    o=V((0,.518,1.381))
    tube(oak,o-Y*.49,o+Y*.173,.092,n=10)
    for j in range(4):
        a=j*pi/2+.71
        u=X*sin(a)+Z*cos(a)
        v=Z*sin(a)-X*cos(a)
        beam(wood,o,o+u*1.072,.053)
        p=[o+u*d+v*w for d,w in ((.242,.0),(.242,.151),(1.021,.309),(1.021,0))]
        shell(_ivory,p,[q+.035*Y for q in p])
        beam(oak,p[1],p[2],.027)
        for k in range(4):
            q=o+u*(.302+.219*k)+Y*.037
            beam(gold,q,q+v*(.169+k*.044),.014)
    _round(o+.17*Y,.127,gold,9)

def _ship():
    box(dark,0,0,.039,.813,.349,.078)
    for j in (-1,1):
        drum(_brass,.078,.087,.043,x=.229*j)
    for z,d,w,c in ((.158,.081,.344,wood),(.239,.115,.458,navy),(.354,.027,.507,gold)):
        a=[V((w*u,v,z)) for u,v in ((-1,0),(-.71,.136),(.66,.136),(1.08,0),(.66,-.136),(-.71,-.136))]
        shell(c,a,[V((p.x*1.19,p.y*1.15,p.z+d)) for p in a])
    for k,x in enumerate((-.236,.134)):
        h=.902+k*.157
        drum(oak,.36,h-.22,.016,n=6,x=x)
        for j in (0,1):
            p=V((x,0,h-.245*j))
            beam(gold,p-X*.187,p+X*.187,.021)
            for l in range(4):
                def sail(t,a):
                    return p+X*(a*.153)-Z*t*.223+Y*.059*sin(t*pi)
                a=[sail(t,b) for t,b in ((l/4,-1),(l/4,1),((l+1)/4,1),((l+1)/4,-1))]
                shell(_ivory,a,[v+Y*.009 for v in a])
        polygon(wine,[V((x,0,h+.142)),V((x,0,h+.047)),V((x-.19,0,h+.107))],Y)
    for k in range(7):
        _round(V(((k-3)*.104,.149,.305)),.022,amber,6)

def _rope():
    for j in range(5):
        _torus(Z*(.044+.071*j),X,Y,.326+.011*cos(j*4),.042,pale if j%2 else 'cf9951',16)
    tube(oak,(-.02,.31,.35),(.392,.15,.042),.038,n=6)
    _torus(V((.474,.098,.041)),X,Y,.111,.035,pale,10)

def _medicine():
    _lathe(0,0,[(0,.19,stone),(.051,.23,jade),(.296,.393,glass),(.322,.399,pale),(.322,.336,jade),(.106,.131,glass)])
    tube(pale,(-.127,0,.151),(.422,0,.691),.103,.067)
    _round(V((.422,0,.691)),.079,wood)

def _phials():
    for x,h,c in ((-.32,.91,_violet),(0,1.5,aqua),(.301,.84,_pink)):
        bottle(x,0,.0,h,c)
        for k in range(3):
            _round(V((x+.032*cos(k*4),h*.078,.061+h*.116*k)),.021,light,6)

def _triple():
    for i in range(3):
        h=.413*i
        drum(wood,h,.051,.201)
        drum(gold,h+.011,.014,.213)
        drum(amber if i==0 else _ice,h+.051,.177,.147,.021)
        drum(_ice if i==2 else pale,h+.228,.176,.021,.147)
    drum(_brass,1.23,.072,.216)
    for p in ring(4,.179):
        tube(gold,p,p+Z*1.23,.017,n=6)

def _twins():
    drum(_brass,0,.084,.498,n=12)
    for j in (-1,1):
        p=X*j*.162+Z*.084
        q=p+X*j*.094+Z*(.727+j*.105)
        tube(_violet,p,q,.123,.191,6)
        tube('da96fc',q,q+Z*.246,.191,.001,6)

def _block():
    _score(3)
    for i in (-1,1):
        box(oak,i*.397,.24,.061,.324,.183,.122)
        _star(V((i*.397,.24,.124)),X,Y,.088,wine,6)

def curios(i):
    """Lobby exhibits in journal order, left/right at the front and back."""
    items=(
        (lambda:_bells(.937),lambda:_crystals(.92,blue,_ice),_lamp,_score),
        (_triple,_dial,lambda:vase(0,0,0,1.614,clay),lambda:_score(True)),
        (lambda:_lotus(.568),_medicine,_phials,lambda:_score(2)),
        (lambda:_kite(.946),_spools,lambda:_palette(False),_block),
        (_ceramic,lambda:_palette(True),_ore,_brazier),
        (_twins,_harp,_fork,lambda:_score(None)),
        (_ship,_dial,_rope,lambda:_score(4)),
        (_shell,_pearls,lambda:_coral(.775),_scallop)
    )
    for j,make in enumerate(items[i]):
        sx=2*(j%2)-1
        side(-sx*.538,sx*3.55,1.6 if j<2 else -1.6,.88)
        make()
    side(0)

def station(i):
    """Outdoor interactive landmarks, centered at grade."""
    side(0)
    if i!=4:
        drum(stone,-.289,.29,1.134,1.082,n=16)
        drum(_brass,-.061,.03,1.106,n=16)
    outdoor=(lambda:_bells(1.531),lambda:_dial(True),lambda:_lotus(1.213),
             lambda:_kite(1.689),_kiln,lambda:_crystals(1.89,_violet,'df9fff'),
             _windmill,lambda:_coral(1.148))
    outdoor[i]()
    side(0)

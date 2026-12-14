"""Windbell coiffures: tapered swept sections and inlaid specular facets."""
from core import *

def build(c):
    k=c.slot
    H='head'
    # Mid-tone sampled on each silhouette, excluding the specular band.
    base=[0xb6c8f6,0xc22f31,0x9a4be4,0xc6dafe,0xf7b852,0x1e6041,0xf67ea1,0x1a2543,
          0x66b393,0xc04823,0x1646a7,0xffdfbd,0x9262d9,0x673a30,0xe32323,0xd894eb][k]
    ink=mix(base,0x131024,.46)
    sun=mix(base,0xfff7ef,.45)
    light=mix(base,c.white,.17)
    night=mix(base,c.dark,.32)
    tone=[base,mix(base,night,.28),night,mix(base,light,.6),mix(base,night,.11)]
    # Part position in mm, fringe sweep, nape length, temple length, style.
    part,sweep,nape,side,style=[
        (30,-12,283,263,'wind'),
        (-42,36,183,92,'flame'),
        (0,0,263,187,'stars'),
        (-26,-28,245,98,'wolf'),
        (55,-28,443,299,'halo'),
        (0,16,202,120,'knot'),
        (5,0,223,156,'twins'),
        (40,28,185,84,'crop'),
        (-21,-10,245,249,'braid'),
        (-57,36,155,74,'flame'),
        (-78,28,615,340,'wave'),
        (9,-25,235,121,'knot'),
        (48,-24,205,162,'bolt'),
        (-30,18,147,71,'crest'),
        (24,-38,212,169,'wing'),
        (0,-12,207,121,'moon')][k]
    def section(name,path,direction,width,depth,col,bone=H,n=14,shine=True,end=.0):
        # Cubic spine in millimeters. Local coordinate v points toward the light-facing surface.
        # Shape the secondary waves in the same coordinate system as their
        # outline hairs. A narrower nape leaves the upper collar exposed.
        if name in ('Mantle','Cascade','Edge curl','Plume ponytail','Temple','Ripple'):
            adjusted=[]
            for X,Y,Z in path:
                u=min(1,max(0,(1612-Z)/175))
                if k in (2,5,6,7,11,12,13,15) and name in ('Mantle','Cascade') and Z>1380 and len(path)<10:
                    Z+=u*{2:86,5:48,6:99,7:22,11:62,12:43,13:20,15:63}[k]
                    Y*=1-.12*u
                if k in (2,5,7,11,15) and name in ('Temple','Ripple'):
                    Z+=u*(66 if k==11 else 36)
                if k in (3,5,12) and name in ('Temple','Ripple'):
                    X*=1-.17*exp(-((Z-1595)/42)**2)
                if k in (0,3,4,6,8,10,12,14) and Z<1525 and Y>15:
                    t=(1525-Z)/100
                    phase=path[-1][0]*.034
                    X+=u*(15 if k in (0,3,4,10,12) else 24)*sin(2.5*t+phase)
                    Y+=u*13*cos(2.3*t+phase)
                    if k in (4,10):Y-=u*min(42,max(0,Y-138)*.34)
                    if k==12:X-=u*52
                adjusted.append((X,Y,Z))
            path=adjusted
        if k in (0,2,3,4,10):
            # At the side elevation comb the temples behind the cheekbone.
            if name in ('Temple','Ripple','Silhouette wisp'):
                path=[(x,y+39*exp(-((z-1570)/75)**2),z) for x,y,z in path]
                width*=.76
                depth*=.77
            if name in ('Gossamer','Fringe'):
                # The shortest floating tips formerly crossed the profile.
                path=[(x,y+(18 if name=='Gossamer' else 9)*exp(-((z-1595)/48)**2),
                       z+(13 if abs(x)<24 else 4)*exp(-((z-1595)/40)**2)) for x,y,z in path]
            if name in ('Mantle','Cascade','Root','Edge curl'):
                path=[(x*(1-.095*exp(-((z-1608)/126)**2)),
                       y*(1-.089*exp(-((z-1608)/128)**2)),z) for x,y,z in path]
        if k==3 and name in ('Cascade','Mantle','Edge curl'):
            # Flare the hair just above the fur collar and expose the pointed ears.
            path=[(x*(1-.12*exp(-((z-1580)/55)**2)),y+24*exp(-((z-1580)/74)**2),
                   z-17*exp(-((z-1400)/62)**2)) for x,y,z in path]
        if k==14 and name in ('Mantle','Cascade') and len(path)<10:
            # Gather the short hair inward under the high tie.
            path=[(x*(1-.23*max(0,min(1,(1650-z)/147))),y,z+max(0,1550-z)*.45)
                  for x,y,z in path]
        ctrl=[Vector(t)*.001 for t in path]
        lock=name in ('Cascade','Mantle','Fringe','Gossamer','Temple','Ripple','Edge curl','Plume ponytail','Swirl','Crest','French twist','Root')
        if lock and len(ctrl)>4:
            # Corner cutting turns the sketched silhouettes into smooth C1 strands.
            ctrl=[ctrl[0]]+[a.lerp(b,t) for a,b in zip(ctrl,ctrl[1:]) for t in (.22,.78)]+[ctrl[-1]]
            n=max(n,len(ctrl)*2)
        p,q,r,s=ctrl[:4]
        def curve(t):
            if len(ctrl)>4:
                i=min(len(ctrl)-2,max(0,floor(t*(len(ctrl)-1))))
                u=t*(len(ctrl)-1)-i
                A,B,C,D=ctrl[max(i-1,0)],ctrl[i],ctrl[i+1],ctrl[min(i+2,len(ctrl)-1)]
                return B+(C-B)*u*u*(3-2*u)+.5*u*(1-u)*((C-A)*(1-u)-(D-B)*u)
            h=1-t
            return p*h**3+3*q*t*h*h+3*r*t*t*h+s*t**3
        verts=[]; faces=[]; rib=[]
        phase=path[-1][0]*.068+path[1][2]*.053
        prev=None
        for a in range(n+1):
            t=a/n
            tangent=(curve(t+.001)-curve(t-.001)).normalized()
            u=tangent.cross(Vector(direction)).normalized()
            if prev is not None:
                stable=prev-tangent*prev.dot(tangent)
                if stable.dot(u)<0:u.negate()
                u=u.lerp(stable,.46).normalized()
            prev=u
            v=u.cross(tangent).normalized()
            point=curve(t)
            w=width*.001*(.52+.64*sin(pi*t)**.8)*(1-t**3.8)**.78+(.00025+end*.001*t**5)
            if lock:
                w*=1-.38*t**2
            d=depth*w/width
            rib.append((point,u*w,v*d,v))
            for j in range(10):
                theta=j*pi/5
                verts.append(tuple(point+u*(w*sin(theta))+v*(d*cos(theta))))
                if a<n:
                    b=a*10+j; f=a*10+(j+1)%10
                    faces.append((b,f,f+10,b+10))
        faces.extend([tuple(reversed(range(10))),tuple(range(n*10,n*10+10))])
        mesh(name,verts,faces,col,bone)
        if lock and width>=18 and n>18 and name not in ('Root','French twist','Swirl'):
            # Two individual contour hairs detach from each lock, then converge near the tip.
            for sign in (-1,1):
                points=[];radii=[]
                for idx,(p0,dx,dy,nm) in enumerate(rib):
                    t=idx/n
                    bow=sin(pi*t)
                    a=.65+.50*bow+.18*sin(t*9+phase*sign)
                    d=.3+.34*sin(phase+t*4)
                    points.append(p0+sign*a*dx+d*dy+nm*(.003*bow))
                    radii.append(.00012+.00076*bow**.54)
                for _ in range(3):
                    points=[points[0]]+[(A+2*B+C)*.25 for A,B,C in zip(points,points[1:],points[2:])]+[points[-1]]
                tube('Contour silk',points,radii,mix(col,sun,.39) if sign>0 else mix(col,ink,.44),bone,5)
        if not shine:return
        strokes=[
            (0,2,n-1,-.586,.028,mix(ink,col,.22)),
            (1,2,n-2,.0,.047,mix(col,sun,.49)),
            (2,n//3,n//3+3,.19,.23,sun)]
        if lock:
            start=max(3,round(n*(.36+.048*sin(phase))))
            strokes[2]=(2,start,start+3,.23,.18,sun)
            strokes+=[(0,3,n-2,.77,.018,ink),(1,3,n-3,-.37,.022,mix(col,sun,.65)),
                (2,start-1,start+1,-.22,.10,mix(sun,c.white,.28)),
                (1,n//2,n-1,.43,.019,mix(col,sun,.56))]
        for kind,st,fn,shift,radius,color in strokes:
            strip=[];quads=[]
            for j in range(st,fn+1):
                p0,u,v,normal=rib[j]
                for sign in (-1,1):
                    x=shift+.077*sin(phase+j*5.1/n)+radius*sign*(sin((j-st)/(fn-st)*pi)**.7+.01)
                    # Match the angular section between the two neighboring meridians.
                    ang=asin(x)/(pi/5); i=floor(ang)
                    l=i*pi/5; h=(i+1)*pi/5
                    y=cos(l)+(cos(h)-cos(l))*(x-sin(l))/(sin(h)-sin(l))
                    strip.append(tuple(p0+u*x+v*y+normal*.00047))
                if j<fn:
                    b=(j-st)*2;quads.append((b,b+1,b+3,b+2))
            mesh(name+(' line',' silk',' glint')[kind],strip,quads,color,bone)
    # Shaped hairline with greater nape coverage behind the ears.
    v=[]; f=[]; N=48; M=18
    for i in range(M+1):
        for j in range(N):
            a=j*2*pi/N
            t=.003+(1.105+1.390*((1-cos(a))*.5)**.83)*i/M
            v.append((.16*sin(t)*sin(a),.01-.158*sin(t)*cos(a),1.62+.184*cos(t)))
            if i<M:
                x=N*i+j;y=N*i+(j+1)%N
                f.append((x,x+N,y+N,y))
    mesh('Velvet underlayer',v,f,night,H)
    # Deliberate crown part and swept return wave, with curved root inlays.
    for b in (-1,1):
        for j in range(6):
            a=(j-2.55)*.54
            xx=b*cos(a)
            yy=sin(a)
            r=part*.51
            path=[(r+b*4,6*j-21,1802),(r+xx*38,yy*46,1812-6*abs(a)),
                  (xx*92+r*.6,yy*101,1792),(xx*146,yy*151+5,1737),
                  (xx*175,yy*172+9,1686),(xx*169+b*12,yy*175,1648+13*cos(j+k))]
            section('Root',path,(xx,yy,.9),18+4*cos(j),10,tone[(k+j)%5],n=18)
    # Curvature controlled independently near crown, ear and hem.
    for i in range(-7,8):
        a=pi*i/14
        x,y=sin(a),cos(a)
        h=cos(i*1.69+k)
        depth=30+30*(1-y)
        L=nape*(.67+.33*y)+38*h+22*cos(i*3.14)
        if k==0:L=156+26*h
        if k==10:L+=69*sin(i*1.21)+50
        if k==4:L+=135*y+67
        if k in (13,1,9):L*=.72
        if k in (2,6,11,15):L=min(176,L)
        z=1620-L
        bend=33*sin(k+i*1.5)
        reach=160+min(105,max(0,L-154)*.4)
        tail=[(part*.52,5,1796),(103*x,111*y+10,1769),(166*x,165*y+17,1672),
              (x*167+10*h,y*162+depth,1612-L*.32),
              (x*159+bend,y*reach+depth,1617-L*.68),
              (x*182+bend*.45,y*reach+depth+20*h,z+L*.16),
              (x*(146+36*h)-bend*.76,y*reach+depth+19,z)]
        if k==0:
            tail[4:]=[(x*141,y*170+45,1507+23*h),(95*x,164+12*y,1509+12*h),(54*x,197,1532+14*h)]
        if k!=0 and L<255:
            tail=tail[:4]+[(x*171+bend*.45,y*reach+depth,1615-L*.7),(x*(152+32*h)-bend*.5,y*reach+depth+12,z)]
        if k in (4,10,15):
            tail=[(X+(33 if k==10 else 14)*sin(.8*j+i*.6+k)*max(0,j-2),Y,Z) for j,(X,Y,Z) in enumerate(tail)]
        if k in (1,3,9,12,13):
            X,Y,Z=tail[-1]
            tail[-1]=(X+47*x,Y+17*y,Z+32*cos(i+k))
        bone='hair' if L>255 else H
        section('Cascade',tail,(x,y,0),38,26,tone[(i+k)%5],bone,24)
        if i%2:
            section('Edge curl',[(X+15*sin(j+k),Y+16*y,Z+18*sin(i+j)) for j,(X,Y,Z) in enumerate(tail)],
                    (x,y,0),7,5,light,bone,18,False)
    for i in range(-5,6):
        a=i*.30
        x,y=sin(a),cos(a)
        v=31*cos(i*2.4+k)
        end=1480+v+(45 if c.male else -23)
        section('Mantle',[(part*.73,13,1798),(93*x,105*y+5,1790),(164*x,172*y+21,1723),
            (x*178+v*.33,y*191+18,1610),(x*148+v*.5,y*163+39,end+55),
            (x*158+v,y*165+46,end+19),(x*189+v,y*175+36,end+7)] if k!=0 else
            [(part*.73,13,1798),(93*x,105*y+5,1790),(164*x,172*y+21,1723),
             (x*171,y*185+53,1620+v),(x*132,y*165+93,1546+v),(x*22,201,1585)],
            (x,y,0),34,18,tone[(i+2*k)%5],n=20)
    # Broad swept fringe, split contour locks and fine strands.
    # Front elevation, in sculpt millimetres. Each central lock is drawn
    # through the brow bend, the tip and the tip height relative to the eyes.
    # Outer locks can break the silhouette. The long inner tips travel between
    # the sockets, with the eyelash clearance derived from each portrait.
    inner=[
        ((-51,-69,35), (  9,  2,  4), ( 43, 62,40)), # wind
        ((-44,-56,31), ( 12,  2, -6), ( 53, 73,37)), # flame
        ((-40,-33,40), (  6, -7,  8), ( 39, 25,29)), # stars
        ((-42,-63,34), ( -7,  9, 16), ( 40, 71,36)), # wolf
        ((-35,-15,19), ( -4,  7, -3), ( 37, 19,24)), # halo
        ((-35,-59,25), (  8, -4, -7), ( 44, 65,29)), # knot
        ((-29,-12,25), (  0,  6,  4), ( 30, 18,23)), # twins
        ((-39,-62,33), ( 11, -6, -9), ( 45, 79,28)), # crop
        ((-27,-46,31), ( -5,  6, -3), ( 36, 56,31)), # braid
        ((-76,-89,34), (-52,-10,  7), ( 50, 19,18)), # parted flame
        ((-43,-68,29), (  8,-12,  3), ( 45, 62,28)), # wave
        ((-52,-80,32), ( 14,-10,  4), ( 48, 73,38)), # sun
        ((-58,-92,30), ( 22,-10, -3), ( 64, 90,39)), # bolt
        ((-31,-17,20), (  4,  6, -7), ( 35, 19,17)), # crest
        ((-36,-57,32), ( -5, 10, -5), ( 43, 61,28)), # wing
        ((-48,-65,32), (  8,-20,-14), ( 56, 74,36))  # moon
    ][k]
    sep,wide,ez,rise,op=c.faceinfo[:5]
    limit=sep+wide+9
    for j in [0,6,1,5,2,4,3]:
        a=j-3
        w=abs(a)/3
        top=part*.71+a*9
        b=1 if a>0 else -1
        if abs(a)<=1:
            u,x,height=inner[j-2]
            z=ez+height
            if 21<abs(x)<limit:z=max(z,ez+op+abs(rise)+10)
        elif abs(a)==2:
            u=b*(94+8*cos(j+k))
            x=b*(limit+8+7*sin(j+k))
            z=ez+7+14*sin(k+2*j)
        else:
            u=b*(119+10*sin(k+j))
            x=b*(126+10*cos(k+j))
            z=ez-52+19*sin(k+j)
        if j==3 and k==9:top=-39
        if k in (0,2,4,6,8,10,11,15) and abs(a)==1:
            u*=.85
            z=max(ez+op+abs(rise)+7,z-7)
        if k in (1,3,5,7,9,12,13,14,15) and j==3:
            x={1:13,3:14,5:-7,7:-17,9:-12,12:-19,13:3,14:15,15:-20}[k]
            u+=19 if k in (1,5,7,12,15) else -11
        dy=40*w*w
        h=cos(k+j*2.3)
        path=[(top,-26,1798),(top*.78+u*.41,-98+dy*.51,1782+6*h),
              (u*.74+top*.48+16*h,-148+dy,1732+9*h),
              (u,-165+dy,1665+11*h),(u*.77+x*.23,-162+dy,z+(1665-z)*.32),
              (x,-155+dy,z)]
        if j in (0,6):path=[(X,Y+60*min(1,max(0,(1680-Z)/90)),Z) for X,Y,Z in path]
        normal=(x*.004,-1,.12)
        width=(32 if k in (0,4,6,8,10,15) else 26) if j==3 else 24+6*w
        section('Fringe',path,normal,width,14,tone[(j+k)%5],n=23,end=1 if k in (2,6) else 0)
        for i in (0,1):
            phi=(-1 if j%2 else 1)*(1-2*i)
            pl=[(X+phi*(t*(1.3 if abs(x)<22 else 2.8)+4*sin(t+j)),Y-10-11*sin(t*.72),Z-2*t) for t,(X,Y,Z) in enumerate(path)]
            X,Y,Z=pl[-1]
            if abs(x)<=21:
                pl[-1]=(max(-20,min(20,X)),Y,Z)
            elif abs(X)<limit:
                pl[-1]=(X,Y,max(ez+op+abs(rise)+5,Z))
            section('Gossamer',pl,normal,4.2 if i==0 else 1.6,3 if i==0 else 1.6,base if i==0 else light,n=19,shine=False)
    for b in (-1,1):
        # Face-framing strand and a finer split tip above the cheek. The
        # hook falls below the outer canthus before turning in towards the jaw.
        fall=[58,36,68,47,96,42,63,53,77,32,109,45,47,31,59,78][k]+b*7*sin(k)
        tip=[70,80,88,73,92,77,82,72,84,72,90,73,87,76,80,69][k]
        for f in range(2):
            z=ez-fall+f*14
            xs=[80,104,112,107,97,tip]
            if k in (7,8,10,11,14):
                xs=[80,102,101,94,88,tip-4]
            ys=[-93,-124,-125,-116,-112,-110]
            zs=[1720,1665,ez+20,ez-15,z+11,z]
            curl=[(b*(x+f*(5-j*2.4)),y-f*6,h) for j,(x,y,h) in enumerate(zip(xs,ys,zs))]
            section('Gossamer',curl,(b*.42,-1,.1),10.6 if f==0 else 1.9,6.4 if f==0 else 1.4,
                    base if f==0 else light,n=22,shine=False)
        for i in range(3):
            temple='temple.L' if b>0 else 'temple.R'
            L=side*(1-.22*i)+32*sin(k+b)+21*i
            v=13*cos(k+i*2+b)
            if k==0:L=238-34*i+18*b
            if k==10:L=420-64*i+70*b
            if k==12:L=202+67*b-29*i
            if k==4:L=352-62*i
            if k in (7,9,11):L+=16*b
            if k==2:L=189-25*i
            z=1620-L
            path=[(b*(30+23*i),-29+i*17,1793),
                  (b*(115+14*i),-95+i*22,1744),(b*(153+13*i),-104+i*39,1644),
                  (b*(139+16*i+v),-117+i*37,1620-L*.34),
                  (b*(123+25*i),-130+i*41,1620-L*.63),
                  (b*(154+19*i+v),-139+i*39,z+L*.16),
                  (b*(145+27*i),-157+i*41,z),(b*(102+30*i),-152+i*44,z+L*.08)]
            if L<192:path[-3:]=[(b*(119+34*i+v),-117+38*i,z)]
            if k in (2,4,6,15):
                path=path[:4]+[(b*(140+19*i),-131+i*42,1620-L*.77),(b*(119+30*i),-154+i*44,z)]
            if k in (12,14,3):
                path=path[:4]+[(b*(127+25*i),-123+i*40,z+36),(b*(150+35*i),-124+i*40,z+7)]
            path=[(X,Y+(62-11*i)*min(1,max(0,(1730-Z)/119)),Z) for X,Y,Z in path]
            if k==8:
                # The two face-framing curls arc away from the cheek, then turn
                # ahead of the shoulder. Leave negative space between the locks.
                path=path[:3]+[(b*(139+22*i),-72+14*i,1560),
                    (b*(174+18*i),-88+19*i,1518),
                    (b*(178+34*i),-109+11*i,1452+17*i),
                    (b*(132+41*i),-122+19*i,1416+11*i),
                    (b*(116+37*i),-115+21*i,1370+25*i),
                    (b*(159+34*i),-100+20*i,1342+24*i)]
            section('Temple',path,(b*.77,-1,.13),15 if k==8 else 20,13,tone[(i+k)%5],temple,n=34)
            for q in (1,-1):
                section('Ripple',[(X+b*q*(12*sin(j*.94+i)+12),Y-11,Z-4*j*sin(q+j*.16)) for j,(X,Y,Z) in enumerate(path)],
                    (b*.77,-1,.12),5 if q>0 else 2,3 if q>0 else 1.4,light if q>0 else base,temple,n=25,shine=False)
        section('Silhouette wisp',[(139*b,-33,1700),(209*b,-81,1643),(155*b,-73,1604-side*.5),
                (b*(211+16*cos(k)),-89,1600-side*.81)],(b*.57,-1,0),4,3,light,temple,n=18,shine=False)
    def pebble(title,x,y,z,rx,ry,rz,color,bone=H):
        ball(title,(x*.001,y*.001,z*.001),(rx*.001,ry*.001,rz*.001),color,bone,n=14,m=9)
    if style in ('twins','knot','bolt','lotus','wing','stars'):
        for b in ((-1,1) if style in ('twins','stars') else (1,)):
            x,y,z={'stars':(131,68,1753),'twins':(144,53,1730),'knot':(0,133,1750 if k==5 else 1666),
                   'bolt':(-87,132,1737),'lotus':(0,165,1648),'wing':(41,157,1771)}[style]
            x*=b
            pebble('Silk chignon',x,y,z,61,56,58,night)
            for i in range(6):
                t=i*pi/3
                u=sin(t);v=cos(t)
                section('Coil',[(x-u*15,y-v*15,z-48),(x+u*94,y+v*94,z-70),
                    (x+u*71+v*42,y+v*71-u*42,z+75),(x+v*7,y-u*7,z+53)],(u,v,0),32,15,tone[i%5],n=10)
            if style in ('twins','bolt','wing','lotus'):
                for i in range(6):
                    t=i*pi/3
                    L={'twins':638,'bolt':487,'lotus':320,'wing':724}[style]+55*sin(t+k)
                    dx=43*sin(t)+(-23 if style=='bolt' else 65 if x else 0)
                    path=[(x,y,z),(x+dx*b*.7,y+61+34*cos(t),z+31),
                        (x+dx*1.32*b,y+102+47*cos(t),z-L*.18),
                        (x+dx*.78*b,y+118+55*cos(t),z-L*.47),
                        (x+dx*b+32*b*sin(t),y+111+65*cos(t),z-L*.81),
                        (x+dx*1.3*b+56*cos(t),y+135,z-L)]
                    if k==14:
                        # Continuous crest, receding bend and hooked tip around
                        # the same tie. Stagger the waves to avoid a solid roll.
                        path=[]
                        for j in range(21):
                            u=j/20
                            w=sin(pi*u*.5)
                            X=x+w*(58+63*sin(t)+47*sin(11*u+t*.72))
                            Y=y+102*sin(min(1,u*3.4)*pi*.5)+w*(41*cos(t)+36*sin(13*u+t*.78))-83*u
                            Z=z+59*sin(min(1,u*3.6)*pi)-u*(647+52*sin(t+k))
                            path.append((X,Y,Z))
                    section('Plume ponytail',path,(sin(t),cos(t),0),36,22,tone[i%5],'hair',31)
                    section('Edge curl',[(X+9*sin(j+t),Y+17,Z+17*sin(j+k)) for j,(X,Y,Z) in enumerate(path)],
                            (sin(t),cos(t),0),7,5,light,'hair',25,False)
    if style=='braid':
        # The concept has two loose falls around a central wave, not plaits.
        for b in (-1,1):
            for j in range(5):
                pl=[]
                for q in range(18):
                    u=q/17
                    X=b*(135+52*sin(u*pi)+24*sin(11*u+j*.65)+(j-2)*14)
                    Y=22+j*19+98*sin(u*pi*.60)+31*sin(u*10+j)
                    Z=1687-(589+51*sin(j+b))*u
                    pl.append((X,Y,Z))
                section('Cascade',pl,(b*.7,.52,.0),23,17,tone[j],'hair',42)
                section('Edge curl',[(x+b*16,y-16,z+5) for x,y,z in pl],(b,-1,0),3,2,light,'hair',38,False)
    if style in ('flame','wolf','crest','bolt'):
        for j in range({1:5,3:2,9:4,12:1,13:3}.get(k,2)):
            b=(1 if (j+k)%2 else -1) if k not in (3,9) else (-1 if k==3 else 1)
            section('Crest',[(part,5*j,1775),(part+42*b,-10,1822+j*3),
                ((55+j*11)*b,-36,1863+14*sin(k)-j*19),((93+j*14)*b,-47,1806+(29 if c.male else -5)-j*10)],
                (0,-1,0),({1:18,3:7,9:23,13:14}.get(k,6)),6,tone[j%5],n=13)
    if style=='halo':
        tube('Diadem',[(.204*cos(i*pi/24),.033+.194*sin(i*pi/24),1.853+.007*sin(i*pi/24)) for i in range(49)],.004,c.gold,H)
    # Secondary falls follow the back-view shoulder and waist landmarks.
    if k in (0,3,4,6,8,10,12,14):
        stop={0:1094,3:1290,4:702,6:1030,8:1012,10:940,12:1208,14:1071}[k]
        for a in range(-5,6):
            t=a/5
            side=1 if a>=0 else -1
            span=147 if k in (4,8,10) else 68 if k==6 else 87
            offset=153*side if k==6 else 0 if k!=14 else 42
            path=[]
            steps=24 if k==4 else 16
            for j in range(steps):
                f=j/(steps-1)
                z=1704-(1704-stop-81*abs(t)**2-34*sin(a*8))*f
                X=offset+t*span*(.39+.61*sin(f*pi*.71))+20*sin(13*f+2*t+k)*f
                if k in (0,3,4,8,10,12,14):
                    X+=f*22*sin(15*f+t*3.4+k)
                if k==6:X+=side*sin(f*pi)*41
                Y=115+51*sin(pi*f)+19*cos(t*2)+f*26*sin(10*f+t)
                if k==0:
                    X+=t*22*sin(f*pi)
                    Y+=28+25*cos(t*4+f*9)
                if k==4:
                    X+=f*(36*sin(20*f+a*.91)+18*sin(35*f+a*.52))
                    Y+=31+16*sin(f*17+t*3)
                if k==14:
                    X+=f*(48*sin(11*f+t*.8)-27*t)
                    Y+=f*(28*sin(10*f+t*.72)+18)
                if k==3:
                    X+=t*35*sin(f*pi*.82)
                    Y+=14*cos(f*8+t*.6)
                if k==10:
                    Y+=22+f*13*cos(f*21+t*5)
                path.append((X,Y,z))
            section('Cascade',path,(t*.38,1,0),34 if k in (0,4) else 27,20,tone[(a+k)%5],'hair',36)
            section('Edge curl',[(x+7,y+12,z) for x,y,z in path],(t*.38,1,0),3,2,light,'hair',33,False)
    if k==0:
        # Raised gathered knot with paired chain swags on the rear elevation.
        pebble('Chignon',0,87,1798,54,49,46,night)
        for j in range(8):
            t=j*pi/4
            loop=[(57*sin(t+u),92+50*sin(u*1.7),1796+50*cos(t+u)) for u in (0,.22,.54,.84,1.25,1.62)]
            section('French twist',loop,(0,1,0),18,14,tone[j%5],n=17)
        for b in (-1,1):
            for i in range(2):
                chain=[]
                for j in range(25):
                    f=j/24
                    x=b*(10+145*f)
                    y=219-108*f*f
                    z=1751-(99+35*i)*sin(f*pi*.82)-49*f
                    if j%5==0:pebble('Pearl',x,y+3,z,3,3,4,c.white)
                    chain.append((.001*x,.001*y,.001*z))
                tube('Chasing',chain,.002,c.gold,H,n=6)
        for j in range(6):
            a=j*pi/3
            section('Jasmine',[(0,211,1742),(sin(a)*10,222,1742+cos(a)*10),(sin(a)*21,221,1742+cos(a)*21),(sin(a)*27,216,1742+cos(a)*27)],(0,1,0),8,5,c.white,n=11,shine=False)
        pebble('Honey',0,222,1742,9,7,9,c.gold)
        for b in (-1,1):
            loop=[(b*7,197,1760),(b*30,220,1650),(b*18,223,1540),(b*16,227,1464)]
            section('Gilt',loop,(0,1,0),3,2,c.gold,n=21,shine=False,end=1)
            pebble('Pendant',b*16,227,1464,6,5,14,c.gem)
        for i in range(2):
            section('Crown sweep' ,[(10,0,1786),(-21,1,1811),(-17,-8,1842),(35,-22,1858),
                (91,-31,1836-i*13),(110,-33,1801-i*19)],(0,-1,0),10-6*i,6-3*i,light,n=20)
        for b in [-1,1]:
            path=[(74*b,-45,1782),(129*b,-39,1820),(166*b,-21,1815),(193*b,3,1764),(234*b,1,1740),(253*b,-14,1754)]
            section('Tide fin',path,(0,-1,0),21,17,c.dark,n=26)
            section('Enamel',[(X,Y-13,Z+6) for X,Y,Z in path[:-1]],(0,-1,0),6,4,c.accent,n=21)
            section('Gilt',[(X,Y-16,Z+2) for X,Y,Z in path[:-1]],(0,-1,0),2,2,c.gold,n=21)
        for tx,ty,tz,size in [(151,-100,1692,.79),(178,-68,1656,.68),(116,-132,1723,.58)]:
            for i in range(6):
                a=i*pi/3+.34
                x,y=sin(a)*size,cos(a)*size
                section('Bellflower',[(tx,ty,tz),(tx+x*12,ty-18,tz+y*12),
                        (tx+x*37,ty-17,tz+y*37),(tx+x*45,ty-5,tz+y*45)],(0,-1,.04),13*size,6*size,c.white,n=13,shine=False)
                tube('Stamen',[(tx*.001,(ty-15)*.001,tz*.001),((tx+x*24)*.001,(ty-17)*.001,(tz+y*24)*.001)],.0015,c.gold,H,n=6)
            pebble('Bell heart',tx,ty-16,tz,12*size,9,12*size,c.gold)
            pebble('Opal',tx,ty-23,tz,7*size,6,7*size,c.gem)
        return
    # Two draped pearl chains around the occipital curve.
    if k in (2,8,10):
        for row in range(2):
            pts=[]
            for j in range(41):
                u=j/20-1
                X=142*u
                Y=84+141*sqrt(1-.98*u*u)+row*3
                Z=1691-20*row-(82+29*row)*(1-u*u)
                pts.append((X*.001,Y*.001,Z*.001))
                if j%4==0:
                    pebble('Pearl',X,Y+2,Z,3,3,4,c.white)
            tube('Chasing',pts,.0017,c.gold,H,n=6)
    # Individual ornaments on the temples.
    if k in (3,13):return
    for b in ((-1,1) if style in ('twins','halo','stars','braid') else (-1,) if k in (1,4,7,9,12,14) else (1,)):
        x=b*150
        y=-132
        if k in (2,4,10):
            x=b*158
            y=-96
        z=1668+11*sin(k)
        if k in (4,10):
            for j in range(4):
                path=[(x,y,z),(b*(155+17*j),-67,1651+14*j),
                      (b*(178+10*j),26,1680+14*j),(b*154,81,1700+20*j)]
                section('Feather',path,(b,-.15,.1),10,6,c.gold if k==4 else c.white,n=17)
        if k in (6,7,8,10):
            petals={6:0xffb6cd,7:0xf7ffff,8:0xfffcdf,10:0xe1f3ff}[k]
            for tx,tz,scale in [(0,0,1),(-19,26,.61),(21,-19,.56)]:
                if k==10 and tx:continue
                for j in range(6 if k!=10 else 10):
                    a=j*tau/(6 if k!=10 else 10)+.22+k
                    dx,dz=cos(a)*scale,sin(a)*scale
                    r=47 if k==10 else 32
                    petal=[(x+b*(tx+dx*l),y-d,tz+z+dz*l) for l,d in [(0,10),(r*.52,22),(r*.87,19),(r,13)]]
                    section('Corolla',petal,(0,-1,0),11*scale,4*scale,mix(petals,c.white,.35*(j%2)),n=11,shine=False,end=3)
                if k!=10:pebble('Honey',x+b*tx,y-22,z+tz,8*scale,6,8*scale,c.gold)
            if k==7:continue
        if k in (5,12):
            # Botanical brooch, scallop fan or lightning quills.
            for j in range(5):
                theta=[.18,.52,.93,1.31,1.70][j]
                size={5:64,8:47,10:68,12:89}[k]*(1-.11*(j%2))
                dx=size*cos(theta)*b
                dz=size*sin(theta)
                if k==12:dz-=28
                co=[c.white,c.gem,c.white,c.gem,c.accent][j]
                if k==5:co=mix(0xffdc52,0xe3fc78,j*.22)
                path=[(x,y,z),(x+dx*.48,y-10,z+dz*.26),(x+dx*.76,y-16,z+dz*.78),(x+dx,y+1,z+dz)]
                section('Crest pin',path,(0,-1,0),12 if k!=12 else 8,5,co,n=13,shine=False,end=5 if k==10 else 0)
                section('Filigree',[(X,Y-6,Z) for X,Y,Z in path],(0,-1,0),1.5,1,c.gold,n=13,shine=False)
        if k==11:
            for j in range(12):
                t=j*pi/6
                pts=[((x+r*cos(t))* .001,-.154,(z+r*sin(t))*.001) for r in [23,34]]
                tube('Escapement',pts,.004,c.gold,H,n=6)
            tube('Gear rim',[((x+24*cos(t*pi/18))*.001,-.154,(z+24*sin(t*pi/18))*.001) for t in range(37)],.004,c.gold,H)
        if k==15:
            tube('Lunar sickle',[((x+b*43*cos(t*.14))*.001,-.157,(z+48*sin(t*.14))*.001) for t in range(-16,17)],
                 [.009*cos(t*pi/32)+.0004 for t in range(-16,17)],c.gold,H)
            continue
        if k in (9,10):
            if k==9:
                for j in range(10):
                    a=j*pi/5
                    ray=[(x+b*r*cos(a),y-15,z+r*sin(a)) for r in (19,31,41,51 if j%2==0 else 39)]
                    section('Chasing',ray,(0,-1,0),8,4,c.gold,n=9,shine=False)
            for h,r in enumerate((.030,.023)):
                tube('Lunar arc',[(.001*x+r*cos(i*pi/18),(y-17)*.001,.001*z+r*sin(i*pi/18)) for i in range(37)],.0028,c.gold if h==0 else c.gem,H,n=6)
        if style in ('wing','wind','halo') or k==1:
            for j in range(5 if style=='wing' else 3):
                dx=(122-j*17)*(1 if style=='wing' else .68)
                dz=(21+j*35)*(1 if style=='wing' else .73)
                section('Feather',[(x,y,z),(x+dx*b*.44,y-9,z+dz*.32),(x+dx*b*.92,y+30,z+dz*.61),
                        (x+dx*b,y+43,z+dz)],(0,-1,.01),16,5,[c.gold,c.white,c.gem,c.gold,c.dark][j],n=10)
        if style=='stars':
            for j in range(5):
                t=j*pi*.4+k
                dx=(59 if k==2 else 44)*sin(t); dz=(59 if k==2 else 44)*cos(t)
                section('Corolla',[(x,y-4,z),(x+dx*.44,y-6,z+dz*.44),(x+dx*.78,y-14,z+dz*.78),
                        (x+dx,y-11,z+dz)],(0,-1,0),13,5,c.white if j%2 else c.gem,n=9,shine=False)
        radius=17 if k in (9,10,11) else 8
        pebble('Brooch',x,y-18,z,radius+3,8,radius+4,c.gold)
        pebble('Cabochon',x,y-25,z,radius,6,radius,c.gem if k not in (1,6,8,9,11,14) else 0xffe6a7)
        pebble('Dew',x-5,y-31,z+5,3,2,4,c.white)
        if k in (2,6,8,10,12,14):
            for i in range(2):
                a=x+(19+i*12)*b
                h=z-76-i*35
                if k in (2,10):a=x+(5+i*8)*b
                tube('Chain',[(x*.001,(y-12)*.001,z*.001),(a*.001,(y-15)*.001,(z-23)*.001),(a*.001,(y-15)*.001,h*.001)],.0016,c.gold,H,n=6)
                pebble('Pendant',a,y-15,h,7,6,15,c.gem if i else c.gold)

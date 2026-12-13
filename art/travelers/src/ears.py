"""Auricles in portrait space. The earring anchor remains at (±141,-15,1546)."""
from core import *

# The upper ear is continuous with the helix, even on the longer ears. These
# entries run from the outer ear edge towards the upper attachment on the head.
POINTS = {
    3: [(158,1580),(172,1594),(197,1627),(198,1631),(174,1617),(151,1606)],
    5: [(157,1581),(166,1596),(175,1621),(174,1626),(159,1613),(144,1608)],
    10:[(161,1582),(175,1598),(186,1637),(186,1644),(164,1620),(146,1610)],
    12:[(162,1577),(179,1589),(204,1603),(208,1607),(177,1608),(151,1605)]
}

def build(c,s,upper,unit,rose):
    i=c.slot
    top=upper-.75*unit
    rise=top-1578
    breadth=[0,2,-1,1,1,0,-1,2,-1,1,0,1,0,3,1,-1][i]
    cap=POINTS.get(c.id,[(157,1580),(156,1591),(151,1602),
                          (145,1608),(139,1610),(132,1608)])
    outline=[(135,1535),(143,1536),(149,1544),(151,1555),
             (155,1566)]+cap+[(121,1599),(115,1580),(116,1556),(125,1540)]
    anchor=(136,1573)
    def ring(u):
        k=floor(u)
        t=u-k
        a,b,p,d=[outline[j%len(outline)] for j in range(k-1,k+3)]
        return tuple(b[h]+.5*t*(p[h]-a[h]+t*(2*a[h]-5*b[h]+4*p[h]-d[h]
                +t*(3*(b[h]-p[h])+d[h]-a[h]))) for h in (0,1))

    def point(u,r,depth):
        a,b=ring(u)
        x=anchor[0]+(a-anchor[0])*r*(1+breadth/24)
        z=anchor[1]+(b-anchor[1])*r
        # The lobe is rounded and projects forward to meet the stud.
        shade=exp(-((z-1546)/13)**2-((x-140)/13)**2)
        z+=rise*min(1,max(0,(z-1548)/35))
        y=-7+.465*(x-137)+.065*(z-1574)-depth-1.6*shade
        return (s*x*.001,y*.001,z*.001)

    # Closed cartilage shell. Its raised rim folds in towards the scapha,
    # while the central hollow recedes below the tragus.
    rings=[(.12,0),(.3,.7),(.48,1.7),(.59,3),(.68,5),
           (.735,7.5),(.796,9.1),(.868,9.36),(.937,7.8),(.982,4.8),
           (1,1.4),(.988,-2),(.93,-5.6),(.805,-9),(.56,-12),(.29,-13.5)]
    n=len(outline)*5
    verts=[point(0,0,0)]
    faces=[]
    for j,(r,d) in enumerate(rings):
        for k in range(n):
            verts.append(point(k/5,r,d))
            x=1+n*j+k
            y=1+n*j+(k+1)%n
            faces.append((0,x,y) if not j else (x-n,x,y,y-n))
    verts.append(point(0,0,-14))
    tail=len(verts)-1-n
    faces.extend((len(verts)-1,tail+(k+1)%n,tail+k) for k in range(n))
    mesh('Pinna',verts,[f if s>0 else f[::-1] for f in faces],c.skin,'head')

    # The flush of the concha is a conforming shallow disk; contour and bowl
    # share the same profile so its boundary follows the elf tip naturally.
    def hollow(u,r):
        j=next(j for j,(a,b) in enumerate(rings) if a>=r)
        a,b=rings[j-1] if j else (0,0)
        h,k=rings[j]
        return b+(r-a)/(h-a)*(k-b)
    vs=[point(0,0,.3)]
    fs=[]
    for j in range(1,7):
        for k in range(n):
            u=k/5
            r=j/6*(.61-.22*cos(tau*(u-1)/len(outline)))
            r=min(r,.717)
            vs.append(point(u,r,hollow(u,r)+.32))
            x=1+(j-1)*n+k
            y=1+(j-1)*n+(k+1)%n
            fs.append((0,x,y) if j==1 else (x-n,x,y,y-n))
    mesh('Concha',vs,[f if s>0 else f[::-1] for f in fs],mix(c.skin,rose,.57),'head')

    def fold(name,ctrl,color):
        pts=[]; radii=[]
        for j in range(len(ctrl)-1):
            for k in range(5):
                t=k/5
                u,r,w=[a+(b-a)*t for a,b in zip(ctrl[j],ctrl[j+1])]
                pts.append(point(u,r,hollow(u,r)+.65))
                radii.append(.001*w)
        tube(name,pts,radii,color,'head',n=9)
    fold('Antihelix',[(1.6,.68,.3),(2.3,.56,1.6),(3.6,.51,2.35),
         (4.9,.52,2.1),(5.75,.49,2.35),(6.65,.49,1.4),(7.72,.63,.3)],c.skin)
    fold('Inferior crus',[(5.25,.5,1.8),(6.4,.31,2.1),(8.65,.28,1.6),
         (10.15,.48,1.2),(11,.63,.25)],mix(c.skin,rose,.12))
    fold('Tragus',[(12,.45,.4),(12.65,.31,2.7),(13.25,.4,2.8),
         (13.75,.58,.5)],c.skin)
    fold('Helix highlight',[(3,.83,.1),(5,.84,.64),(7,.84,.82),
         (9.2,.84,.48),(10.6,.84,.12)],mix(c.skin,0xfff5e2,.43))

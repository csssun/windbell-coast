"""Windbell Coast. Anatomical sleeves, articulated boots and relaxed hands."""
from core import *

# Stocking, boot top, heel, shoulder, wrist, glove. In game order.
cuts = [
 (0,145,43,0,3,1),(3,373,8,2,2,2),(1,138,48,1,1,0),(2,404,15,3,0,1),
 (0,200,42,4,4,0),(2,347,13,1,0,2),(2,141,35,1,3,0),(3,418,15,2,1,1),
 (0,261,29,4,0,2),(2,289,8,0,2,2),(1,157,47,3,4,1),(2,385,12,2,3,0),
 (1,221,46,0,4,1),(3,399,6,2,2,2),(0,349,40,4,2,1),(3,309,18,3,1,1)]

def build(c):
    h,top,lift,cap,cuff,mitt=cuts[c.slot]
    gold=0xddeaff if c.slot in (3,10,12) else c.gold
    dark,cloth,accent,gem=c.dark,c.cloth,c.accent,c.gem
    hose=[c.skin,mix(0x151428,dark,.58),mix(c.white,cloth,.17),dark][h]
    boot=mix(dark,accent,.25) if c.slot!=11 else mix(c.white,cloth,.63)
    glove=[c.skin,dark,mix(accent,dark,.49)][mitt]
    width=1.077 if c.male else 1.
    lining=mix(dark,accent,.55)
    if not c.male:
        width=.92
        lift=[54,46,51,42,44,53,46,49][c.slot//2]
        hose=[mix(c.skin,c.white,.51),mix(dark,cloth,.18),mix(c.skin,c.white,.26),mix(cloth,c.white,.41),mix(c.skin,c.white,.33),mix(dark,accent,.32),mix(dark,cloth,.21),mix(c.skin,c.white,.4)][c.slot//2]
        glove=[dark,dark,mix(cloth,dark,.34),mix(c.white,cloth,.4),lining,dark,cloth,dark][c.slot//2]
    k=c.slot
    gold={2:0xd9d4ff,3:0xc2eeff,5:0xb8d967,11:0xbb7935,13:0xd2ab81}.get(k,gold)
    boot={3:0x628bb3,5:0x543625,6:0x9a233d,7:0x152031,8:0x65503d,9:0x462223,10:0x204273,11:0x602e1d,12:0x24233d,13:0x34282b,14:0x932820}.get(k,boot)
    hose={4:c.skin,6:0xfffaf6,8:c.skin,9:c.skin,11:0x573029,14:mix(c.skin,c.white,.06)}.get(k,hose)
    width={1:1.21,3:1.08,6:1.,7:1.04,9:.98,12:.96,13:1.28,15:.97}.get(k,width)
    lift={6:17,8:22,12:26,13:13,14:39}.get(k,lift)
    for side,suffix in ((1,'.L'),(-1,'.R')):
        def point(x,y,z):return (side*x*.001,y*.001,z*.001)
        def drop(name,bone,x,y,z,a,b,d,col,n=12,m=8):
            ball(name,point(x,y,z),(a*.001,b*.001,d*.001),col,bone+suffix,n,m)
        def shape(name,bone,rows,col,n=24):
            loft(name,[(z*.001,x*side*.001,y*.001,w*.001,d*.001) for z,x,y,w,d in rows],col,bone+suffix,n)
        def sample(rows,z):
            for a,b in zip(rows,rows[1:]):
                if z<=b[0]:
                    t=max(0,(z-a[0])/(b[0]-a[0]))
                    return tuple(x+t*(y-x) for x,y in zip(a[1:],b[1:]))
            return rows[-1][1:]
        def panel(name,bone,rows,z0,z1,col,offset):
            def cross(z,r):
                x,y,w,d=sample(rows,z)
                return (z,x,y,w+r,d+r)
            bevel=min((z1-z0)*.2,1)
            cuts=[z0+bevel]+[r[0] for r in rows if z0+bevel<r[0]<z1-bevel]+[z1-bevel]
            shape(name,bone,[cross(z0,offset-1)]+[cross(z,offset) for z in cuts]+[cross(z1,offset-1)],col,20)
        def curve(name,bone,rows,angles,radius,col,offset=1):
            coords=[]
            for z,a in angles:
                x,y,w,d=sample(rows,z)
                coords.append(point(x+(w+offset)*sin(a),y-(d+offset)*cos(a),z))
            tube(name,coords,radius*.001,col,bone+suffix,6)
        def jewel(bone,rows,z,size,angle=0,offset=2):
            x,y,w,d=sample(rows,z)
            for k,(co,r,n) in enumerate(((gold,1,4),(gem,.72,8))):
                px=x+(w+offset+k*3)*sin(angle)
                py=y-(d+offset+k*3)*cos(angle)
                drop('Crest',bone,px,py,z,size*r,5,size*r*1.52,co,n,4)
            drop('Gleam',bone,px-size*.18,py-4,z+size*.33,size*.14,1.5,size*.23,c.white,6,4)

        # Continuous profile follows the forward knee, gastrocnemius and ankle.
        thigh=[(451,94,-18,15,18),(460,94,-19,35,34),(477,93,-19,46,49),(492,93,-19,48,52),
            (510,92,-17,50,51),(536,91,-16,50,52),(585,90,-15,55,61),(642,89,-11,63,72),
            (710,86,-6,70,80),(768,84,1,75,86),(810,83,7,76,87),(858,82,9,74,84),
            (890,82,7,62,77),(909,81,5,48,61)]
        calf=[(62,104,0,25,29),(83,104,0,33,34),(112,104,0,32,36),(147,103,1,30,32),
            (194,102,3,30,33),(239,101,6,35,38),(287,100,7,43,47),(335,98,5,51,57),
            (369,96,0,53,57),(407,95,-8,48,51),(444,94,-14,43,45),(467,94,-18,44,47),
            (484,93,-19,47,50),(497,93,-19,45,48),(510,93,-18,35,41),(523,93,-17,13,16)]
        if c.male:
            thigh=[(z,x,y,min(x-2,w*width),d*width) for z,x,y,w,d in thigh]
            calf=[(z,x,y,w*width,d*width) for z,x,y,w,d in calf]
        def flounce(bone,rows,base,spread,drop,scallops,depth,col):
            # A bias-cut edge dips to a sequence of points, each bound separately.
            n=48
            def rim(t,a):
                wave=.5+.5*cos(a*scallops-.66)
                z=base-t*(drop+depth*wave)+4*sin(a*2)
                x,y,w,d=sample(rows,z)
                r=1.8+spread*t*(.48+.52*wave)
                return point(x+(w+r)*sin(side*a),y-(d+r)*cos(side*a),z)
            v=[rim(j/4,i*tau/n) for j in range(5) for i in range(n)]
            faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(4) for i in range(n)]
            mesh('Petal edging',v,[f[::-1] for f in faces],col,bone+suffix)
            tube('Edge thread',[rim(1,i*tau/n) for i in range(n+1)],.0015,gold,bone+suffix,5)
        if not c.male:
            thigh=[(z,x,y,w*.965,d*.96) for z,x,y,w,d in thigh]
            calf=[(z,x,y,w*(.88+.10*min(1,z/380)),d*(.88+.10*min(1,z/380))) for z,x,y,w,d in calf]
            calf=calf[2:]
            calf.insert(0,(94,104,-3,26,29))
            calf.insert(0,(80,104,-4,19,20))
        def plume(bone,origin,dx,dy,dz,r,col):
            # A raised central vein follows a tapered and curved blade.
            x,y,z=origin
            rows=[]
            for i in range(9):
                t=i/8
                shape_w=r*(.04+sin(pi*t)**.72*(1.26-.67*t))
                rows.append((z+dz*t,x+dx*(.62*t+.38*t*t),y+dy*t,shape_w,.39*shape_w))
            if dz<0:rows.reverse()
            shape('Pinion',bone,rows,col,8)
            tube('Vein',[point(x,y-d,z) for z,x,y,w,d in rows],.0014,gold,bone+suffix,5)
        def winter(bone,rows,z,size):
            x,y,w,d=sample(rows,z)
            for i in range(12):
                a=tau*i/12
                drop('Shearling',bone,x+(w+5)*sin(a),y-(d+5)*cos(a),z+5*cos(a*5),size,size,size*(1.12+.19*sin(a*4)),mix(c.white,gem,.026*(i%4)),10,7)
        def puff(bone,rows,z0,z1,r,col):
            layers=[]
            for i in range(13):
                t=i/12
                z=z0+(z1-z0)*t
                x,y,w,d=sample(rows,z)
                f=2+r*sin(pi*t)**.48
                layers.append((z,x,y,w+f,d+f))
            shape('Gathered silk',bone,layers,col,28)
            for i in range(8):
                curve('Braid',bone,layers,[(p[0],i*pi/4+.19*sin(j*pi/12)) for j,p in enumerate(layers)],1.25,gold,1)
        glove={1:dark if side<0 else c.skin,2:0xece6ff,3:0x364267,4:c.skin,5:0x57372b,6:c.skin,7:c.white,8:c.skin,9:c.skin,10:mix(accent,cloth,.5),11:0x53301f,12:dark,13:dark,14:lining if side<0 else c.skin,15:dark}.get(k,glove)
        shape('Hose','thigh' ,thigh,hose)
        shape('Hose','shin',calf,hose)
        hem=(613 if c.male else 776)+(c.slot%3)*9
        if k==3:
            hem=711
            panel('Ice cuff','thigh',thigh,hem-6,hem+8,0x517194,5)
            panel('Ice binding','thigh',thigh,hem+6,hem+10,gold,6)
        panel('Breeches','thigh',thigh,hem,898,dark,3)
        if k in (1,2,3,5,7,8,11,12,13,14,15):
            top={1:292,2:419 if side==1 else 193,3:328,5:192,7:454,8:210,11:258,12:458,13:395,14:331,15:374}[k]
            if c.male and k not in (3,7,11,13):
                panel('Thigh welt','thigh',thigh,hem-8,hem+15,lining,4)
                panel('Braid','thigh',thigh,hem+12,hem+15,gold,5)
            if k in (1,3,5,11):
                puff('shin',calf,top-12,472,{1:12,3:16,5:10,11:9}[k],hose)
            panel('Boot shaft','shin',calf,74,top,boot,4)
            if k==3:
                winter('shin',calf,top,24)
                panel('Snow gaiter','shin',calf,75,162,0x384468,11)
            elif k in (1,13):
                for j in range(3 if k==1 else 5):
                    z=top-j*52
                    panel('Sabaton','shin',calf,z-49,z,[lining,dark,boot][j%3],10+(j%2)*5)
                    panel('Studded rim','shin',calf,z-49,z-44,gold,14+(j%2)*5)
                    jewel('shin',calf,z-20,8,.4,18)
                if k==13:
                    drop('Knee stone','shin',93,-65,448,57,26,72,lining,6,5)
                    drop('Knee stone','shin',93,-89,448,25,8,42,gold,4,4)
            elif k==12:
                panel('Thigh-high','thigh',thigh,464,596,boot,4)
                panel('Knee joint','shin',calf,437,499,boot,6)
                for j in range(3):
                    plume('shin',(126,-53,378-j*39),63,-3,144-j*16,23,[cloth,accent,gem][j])
                for j in range(2):
                    curve('Flash','shin',calf,[(414-j*79,.42),(326-j*79,-.47),(339-j*79,.21),(236-j*79,-.65)],4,gem,9)
                panel('Charged band','thigh',thigh,581,599,gem,7)
            elif k in (2,7,15):
                flounce('shin',calf,top,18,32,2 if k==7 else 5,16 if k==7 else 39,lining)
                for a in (-.61,.61):
                    curve('Boot piping','shin',calf,[(r[0],a) for r in calf if 78<r[0]<top],1.9,gold,5)
                if k==7:
                    for z in (143,159,175,395):
                        panel('Officer stripe','shin',calf,z,z+7,gold,6)
                if k==2 and side==1:
                    for z,a in [(242,.56),(330,-.31),(382,.1)]:
                        jewel('shin',calf,z,8,a,6)
                    curve('Constellation','shin',calf,[(242,.56),(330,-.31),(382,.1)],1.2,gold,8)
            elif k==14:
                for i in range(4):
                    plume('shin',(134,-14,138+i*35),58-i*8,42,117+i*13,17,[gold,accent,boot,accent][i])
                flounce('shin',calf,top,12,35,5,42,accent)
            else:
                panel('Shoe collar','shin',calf,top-45,top,lining,9)
                for z in range(top-55,117,-25):
                    for p in (-1,1):
                        curve('Reed tie','shin',calf,[(z-t*3.4,p*(t-3)*.16) for t in range(7)],2.1,gold,6)
                if k in (5,8):
                    for j in range(4):
                        plume('shin',(113+7*j,-31,top-40),22*(-1)**j,1,72-8*j,12,[accent,gem][j%2])
                if k==8:
                    curve('Vine','shin',calf,[(top+5*i,i*.29) for i in range(44)],3,accent,2)
                    for j in (4,13,23,34):
                        z=top+j*5
                        x,y,w,d=sample(calf,z)
                        plume('shin',(x+w*sin(j*.29),y-d*cos(j*.29),z),31*sin(j*.29),-3,52,11,accent)
            if k!=3:
                panel('Piping','shin',calf,top-5,top,gold,9)
                jewel('shin',calf,top-19,11,.21,12)
        elif k in (4,6,9):
            if k==9:
                puff('thigh',thigh,520,794,25,cloth)
                puff('shin',calf,181,524,26,cloth)
                for z in (154,178,198):
                    panel('Dancer anklet','shin',calf,z,z+12,gold,8)
            if k==6:
                panel('Tabi cuff','shin',calf,224,237,accent,4)
                for j in (-1,1):
                    curve('Sandal ribbons','shin',calf,[(102+t*4,j*(.41+t*.2)) for t in range(33)],4.5,boot,2)
                jewel('shin',calf,230,8,.2,5)
            else:
                high=394 if k==4 else 163
                for j in (-1,1):
                    curve('Sun straps','shin',calf,[(101+(high-101)*t/39,j*(.1+t*.17)) for t in range(40)],4.5,gold,2)
                panel('Upper strap','shin',calf,high,high+14,boot,4)
                jewel('shin',calf,high,13,.21,9)
                if k==4:
                    for i in range(4):plume('shin',(139,0,120+i*13),60-9*i,34,70+i*16,11,[gold,cloth][i%2])
        else:
            lace=mix(0xffffff,accent,.39) if c.slot in (0,2,10,12) else mix(boot,gold,.42)
            border=654+(c.slot%5)*11
            if side==(-1 if c.slot%4==0 else 1):
                panel('Garter','thigh',thigh,border,border+9,lace,2)
                for n in (-1,1):
                    curve('Lace trim','thigh',thigh,[(border-7+n*(4+10*(.5+.5*cos(t*pi/4))),t*tau/64) for t in range(65)],2.4,lace,2)
                for i in range(-2,3):
                    a=i*pi/4
                    x,y,w,d=sample(thigh,border)
                    drop('Pearl','thigh',x+(w+4)*sin(a),y-(d+4)*cos(a),border-8,4,3.8,5,c.white,8,5)
                jewel('thigh',thigh,border-7,12,0,6)
            else:
                for s in (-1,1):
                    curve('Damask','thigh',thigh,[(border-20+3.3*t+12*cos(t*.38),.68+s*(.48*sin(t*.29)+t*.026)) for t in range(24)],2.1,lace,1.3)
                jewel('thigh',thigh,border+9,8,.68,3)
            # Fine contrasting ankle straps, tapered tails and a folded rosette.
            panel('Ankle strap','shin',calf,127,139,boot,2)
            panel('Satin binding','shin',calf,136,139,gold,3)
            jewel('shin',calf,133,7,.21,3)
            for s in (-1,1):
                shape('Bow tail','shin',[(63+s*9,104+24*s,43,2,2),(85,104+21*s,41,11,4),(112,104+13*s,37,9,5),(133,104,32,4,4)],lining,12)
                shape('Folded bow','shin',[(114,104+32*s,38,3,4),(121,104+25*s,37,18,8),(131,104+22*s,39,22,10),(145,104+33*s,41,12,7),(151,104+38*s,41,2,3)],accent,12)
            drop('Knot','shin',104,38,132,11,11,12,gold)
        # The stocking, pointed toe, heel counter, lining and shoe sole share a last.
        last=[(40,12,0,49),(37,25,0,61),(26,31,0,69),(1,33,.07,76),(-25,31,.28,76),(-49,29,.57,67),(-79,35,.86,56),(-100,39,1,49),(-115,40,1,44),(-132,36,1,39),(-147,29,1,34),(-158,20,1,29),(-167,10,1,24),(-169,2,1,20)]
        def shoe(name,band,col,sections=last,extra=0):
            v=[]
            for y,w,z,u in sections:
                base=1+lift*(1-z)+max(0,-y-132)*.22
                for r,b in band:
                    v.append(point(104+side*(w+extra)*r*width,y,base+(u*(-b)+extra if b<0 else b)))
            rings(name,v,len(band),col,'foot'+suffix)
        shoe('Outsole',[(1,1),(1.02,6),(.98,9),(-.98,9),(-1.02,6),(-1,1),(-.93,0),(.93,0)],0x19182a)
        shoe('Welt',[(1,7),(1.04,9),(1,10),(-1,10),(-1.04,9),(-1,7)],gold)
        contour=[(1,9),(.99,-.49),(.88,-.73),(.68,-.89),(.39,-.97),(0,-1),(-.39,-.97),(-.68,-.89),(-.88,-.73),(-.99,-.49),(-1,9)]
        sandal=k in (0,4,6,9,10)
        shoe('Instep',contour,hose if sandal else boot,last[1:9] if k in (0,10) else last)
        if k in (4,6,9):
            for j in (5,7):
                shoe('Cross strap',contour,boot if k!=4 else gold,last[j:j+2],3)
            if k==6:
                for y in (-106,9):
                    shape('Geta','foot',[(0,104,y,30,10),(12,104,y,32,12),(22,104,y,34,13)],boot,8)
        else:
            shoe('Toe cap',contour,{1:lining,3:0x374467,11:0xbc743a,13:lining}.get(k,boot),last[7:],2.5)
            shoe('Decorative seam',contour,gold,[last[7],(-103,39,1,48)],3)
        if k in (0,4,10,14):
            if k in (0,10):
                shoe('Heel counter',[(1,9),(.99,-.48),(.88,-.73),(.48,-.8),(-.48,-.8),(-.88,-.73),(-.99,-.48),(-1,9)],boot,last[:4],2)
            shape('Heel','foot',[(0,104,16,9,9),(4,104,16,10,10),(lift*.48,104,17,9,10),(lift*.74,104,15,14,14),(lift,104,10,25,24),(lift+6,104,9,29,27)],boot)
            shape('Heel ferrule','foot',[(4,104,16,10,10),(8,104,16,10,10)],gold,16)
            for s in (-1,1):
                tube('Slingback',[point(104+s*x,y,z) for x,y,z in [(24,16,lift+23),(29,8,lift+42),(29,1,116),(28,0,132)]],.0046,boot,'foot'+suffix,8)
            if k==10:
                for j in range(4):
                    plume('shin',(131,16,127),67-j*14,40,37+j*29,16,[gem,accent,lining,cloth][j])
        elif k!=6:
            shape('Heel','foot',[(0,104,10,26,25),(3,104,10,28,26),(lift+5,104,9,29,28)],boot)
        if k in (0,2,4,6,7,8,10,11,15):
            drop('Shoe clasp','foot',104,-106,50,15,11,6,gold,6,5)
            drop('Shoe jewel','foot',104,-107,54,10,7,5,gem,8,6)
        if k in (1,3,13):
            shoe('Tread',[(1,0),(1.06,12),(1,14),(-1,14),(-1.06,12),(-1,0)],0x221e24,last,3)

        # Deltoid and biceps narrow into a softly flexed elbow.
        upper=[(1024,269,0,16,18),(1035,269,0,31,33),(1052,269,0,37,39),
          (1083,261,1,37,39),(1127,247,2,39,43),(1178,230,1,44,49),(1224,213,1,45,50),
          (1270,198,0,47,50),(1305,186,0,53,55),(1327,177,0,51,53),(1348,171,0,42,44),(1360,166,0,28,31),(1367,163,0,10,14)]
        lower=[(798,323,-24,19,21),(809,323,-24,26,28),(826,322,-23,27,29),(866,313,-19,26,30),
          (921,300,-13,32,36),(973,288,-8,40,43),(1006,280,-5,42,44),(1034,274,-2,40,43),
          (1054,269,0,36,39),(1071,266,0,32,35),(1083,264,0,19,22),(1088,263,0,10,12)]
        if c.male:
            upper=[(z,x,y,w*1.115,d*1.115) for z,x,y,w,d in upper]
            lower=[(z,x,y,w*1.09,d*1.09) for z,x,y,w,d in lower]
        if not c.male:
            upper=[(z,x,y,w*.925,d*.93) for z,x,y,w,d in upper]
            lower=[(z,x,y,w*.864,d*.885) for z,x,y,w,d in lower]
        skin=c.skin
        shirt={1:dark if side<0 else skin,3:cloth,5:cloth,6:cloth,7:boot,9:skin,11:cloth,13:dark,15:dark}.get(k,skin)
        sleeve={0:mix(dark,skin,.22),2:dark,4:skin,5:skin,8:skin,10:cloth,12:dark,14:glove}.get(k,shirt)
        end=[1222,1179,1173,1135,1215,1270,1190,1135,1156,1140,1234,1153,1202,1178,1181,1157][k]
        shape('Shoulder','upperarm',[(end-2,*sample(upper,end-2))]+[r for r in upper if end<r[0]<1348]+[(1344,171,0,42,44),(1353,164,0,36,37),(1358,154,0,29,30),(1360,147,0,14,19)],shirt)
        shape('Upper sleeve','upperarm',[r for r in upper if r[0]<end]+[(end,*sample(upper,end))],sleeve)
        shape('Lower sleeve','elbow',lower,sleeve)
        if k in (1,13):
            # Layered mantle shells follow the shoulder bone.
            if side<0 or k==13:
                for layer in range(3):
                    width2=[21,16,10][layer]
                    z0=1284-32*layer
                    cols=[lining,accent,cloth if c.slot!=1 else dark]
                    def scale_point(u,v,d=0):
                        a=-1.56+3.12*u
                        z=z0+(82-layer*5)*v-20*cos(a)**2+7*sin(3*a)
                        x,y,w,dep=sample(upper,z)
                        off=d+width2+11*sin(v*pi)+8*cos(a)-18*v**3
                        return point(x+(w+off)*cos(a),y+(dep+off)*sin(a),z)
                    verts=[scale_point(u/24,v/9) for v in range(10) for u in range(25)]
                    mesh('Mantle plate',verts,[(j,j+1,j+26,j+25) for j in range(225) if j%25!=24],cols[layer],'upperarm'+suffix)
                    for v,col in [(0,gold),(.14,lining)]:
                        tube('Cloisonne rim',[scale_point(u/32,v,1) for u in range(33)],.0024,col,'upperarm'+suffix,7)
                    ball('Stud',scale_point(.5,.28,4),(.006,.007,.007),gem,'upperarm'+suffix,10,6)
            if k==13 or side<0:
                for j in range(4):
                    z=830+j*54
                    panel('Armour','elbow',lower,z,z+51,[boot,lining][j%2],11+j*3)
                    panel('Edging','elbow',lower,z+43,z+51,gold,13+j*3)
                    jewel('elbow',lower,z+22,7,.2,16+j*3)
            else:
                for j in range(5):
                    panel('Wrap','elbow',lower,841+j*19,859+j*19,[dark,boot][j%2],3)
        if k==0:
            flounce('upperarm',upper,end-6,18,9,5,23,lining)
            for s in (-1,1):
                curve('Filigree','elbow',lower,[(839+t*5.8,.42+s*(.53*sin(t*.28)+.21)) for t in range(22)],1.25,glove,1.2)
            flounce('elbow',lower,866,13,11,6,17,glove)
            jewel('elbow',lower,862,7,.31,5)
        if k==2:
            puff('upperarm',upper,1136,1260,29,accent)
            flounce('elbow',lower,968,31,89,7,32,cloth)
            for z,a in [(1132,.6),(1089,-.14),(1019,.71),(990,-.23)]:
                jewel('upperarm' if z>1055 else 'elbow',upper if z>1055 else lower,z,7,a,4)
        if k==3:
            puff('upperarm',upper,1078,1349,24,0xf3effb)
            for a in [-1.12,-.58,0,.58,1.12]:
                curve('Snow tuck','upperarm',upper,[(1078+t*271,a+.095*sin(t*pi)) for t in [v/22 for v in range(23)]],1.55,0xb1bdda,3)
            panel('Ice bracelet','elbow',lower,1029,1047,0x49548c,7)
            puff('elbow',lower,842,1048,15,accent)
            winter('upperarm',upper,1195,21)
            winter('elbow',lower,862,20)
        if k==4:
            for j in range(6):
                plume('upperarm',(250,12,1193),103-j*15,29,45+j*26,17,[gold,cloth][j%2])
            for z in (832,852,959,990):
                panel('Armlet','elbow',lower,z,z+12,gold,6)
            jewel('elbow',lower,955,13,.22,8)
        if k in (5,8):
            if k==5:
                puff('upperarm',upper,1133,1348,16,cloth)
                panel('Leather guard','elbow',lower,824,976,boot,7)
                for z in (849,902,943):panel('Leather tie','elbow',lower,z,z+8,gold,10)
            else:
                puff('elbow',lower,851,1022,36,0xeae6c8)
                for h in [849,1020]:
                    panel('Leaf band','elbow',lower,h-9,h+7,0x508461,7)
                    panel('Fine wire','elbow',lower,h-2,h+2,gold,8)
                for p in (-1,1):
                    curve('Leaf tendril','upperarm',upper,[(1118+t*139,p*(.45+sin(5*t))) for t in [v/23 for v in range(24)]],3.5,0x378060,3.7)
            for j in range(5):
                plume('upperarm',(225+j*5,-37+j*8,1237),16+j*8,10,-123+13*j,16,[accent,lining,gem][j%3])
        if k in (6,15):
            # A falling sleeve unfolds into a squared kimono or a crescent fan.
            n=40
            def cape(a,t):
                sweep=(.5+.5*sin(a))**1.4
                z=1214-360*t-(218 if k==6 else 154)*sweep*t**3
                x,y,w,d=sample(lower if z<1055 else upper,z)
                x+=12*t
                return point(x+side*(w+7+26*t+5*cos(a*7))*cos(a),y+(d+5+90*t)*sin(a)+75*t,z)
            vs=[cape(a*tau/n,i/18) for i in range(19) for a in range(n)]
            fs=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(18) for j in range(n)]
            mesh('Falling sleeve',vs,[f[::-1] for f in fs],cloth if k==6 else lining,'elbow'+suffix)
            for t,col in [(1,gold),(.97,accent),(.89,gold),(.78,accent)]:
                tube('Sleeve piping',[cape(a*tau/n,t) for a in range(n+1)],.003 if col==gold else .006,col,'elbow'+suffix,6)
            for j in range(6):
                a=side*j*.47-pi/2
                ball('Petal stud',cape(a,.845),(.008,.007,.012),gem,'elbow'+suffix,8,6)
            if k==15:flounce('upperarm',upper,1302,39,61,4,76,accent)
        if k==7:
            panel('Epaulette','upperarm',upper,1281,1332,gold,17)
            for i in range(11):
                a=i*pi/10
                drop('Fringe','upperarm',202+75*sin(a),-74*cos(a),1253,6,6,36,gold,8,6)
            for z in (839,863,887,934):
                panel('Admiral stripe','elbow',lower,z,z+11,gold,5)
        if k==9:
            if side<0:puff('upperarm',upper,1100,1309,28,accent)
            for z in (835,853,912,1003):
                panel('Bangle','elbow',lower,z,z+12,gold,9)
                jewel('elbow',lower,z,7,.32,10)
        if k==10:
            for j in range(3):
                flounce('elbow',lower,1033-j*53,22+12*j,48,5,55,[accent,lining,gem][j])
            for j in range(6):
                drop('Pearl','upperarm',213+49*sin(j*.45),-53*cos(j*.45),1215-18*sin(j*.57),8,8,8,c.white)
        if k==11:
            puff('upperarm',upper,1098,1325,27,cloth)
            panel('Leather cuff','elbow',lower,852,992,boot,8)
            drop('Dial','elbow',310,-55,919,36,9,36,gold)
            drop('Enamel','elbow',310,-63,919,28,7,28,dark)
            for j in range(12):
                a=j*tau/12
                drop('Hour','elbow',310+27*sin(a),-71,919+27*cos(a),4,4,4,gold,6,4)
            tube('Hands',[point(296,-72,933),point(310,-72,919),point(325,-72,942)],.0023,gold,'elbow'+suffix,6)
        if k==14:
            for z in (835,852,916):
                panel('Phoenix band','elbow',lower,z,z+9,gold,4)
            for offset in [-.6,.6]:
                curve('Phoenix border','shin',calf,[(113+t*206,offset+.27*sin(pi*t)) for t in [v/24 for v in range(25)]],2.4,gold,7)
        if k in (12,14):
            for j in range(5):
                plume('upperarm',(239,-11,1170+j*14),57+j*11,28,154-j*28,17,[accent,gem,lining,accent,gold][j])
            for j in range(4):
                plume('elbow',(331,-22,847+15*j),19+j*16,9,182-35*j,15,[lining,gem,accent,gold][j])
        if k in (0,4,8,9,10,12,14):
            panel('Arm band','upperarm',upper,end-11,end+4,lining,3)
            panel('Ribbon edge','upperarm',upper,end,end+3,gold,4)
            jewel('upperarm',upper,end-12,8,.6,6)
        panel('Wristband','elbow',lower,814,832,glove if glove!=skin else gold,2)
        # Palm, thenar pad, opposed thumb and curled phalanges.
        palm=[(735,334,-23,11,26),(742,334,-23,16,36),(760,333,-24,21,41),(780,330,-24,23,40),
              (801,325,-24,24,33),(819,323,-24,24,26),(830,321,-23,21,24)]
        if not c.male: palm=[(z,x,y,w*.86,d*.87) for z,x,y,w,d in palm]
        shape('Palm','hand',palm,glove)
        shape('Thumb','hand',[(710,312,-71,3,3),(713,312,-71,8,8),(721,312,-71,10,10),
              (737,311,-69,10,11),(752,312,-64,12,12),(768,315,-54,14,17),(784,319,-47,15,17),(801,321,-39,11,13)],glove,14)
        for j in range(4):
            length=[80,86,78,61][j]
            y=(-52+19*j) if c.male else (-49+16.8*j)
            r=[9.5,10,9.2,8][j]*(1 if c.male else .86)
            segments=[]
            for t,a in ((0,1.12),(.18,1),(.4,.9),(.48,.96),(.64,.82),(.73,.87),(.89,.78),(.95,.68),(1,.25)):
                x=334+14*t-(15+j*4+(k%3)*3)*t**2
                segments.append((749-t*length,x,y+(j-1.5)*t*4,r*a,r*a))
            tip=skin if k in (5,11,12) or (k==1 and side<0) else glove
            shape('Finger','hand',segments[::-1],tip,12)
            if tip!=glove:
                shape('Half glove','hand',segments[:4][::-1],glove,12)
            if j==2 and c.slot%3!=2:
                panel('Ring','hand',segments[::-1],725,731,gold,1.5)
            if tip==skin:
                z=749-.87*length
                x,y,_,_=sample(segments[::-1],z)
                drop('Nail','hand',x+r*.69,y,z,2.2,5,6,mix(c.skin,c.white,.52),8,5)

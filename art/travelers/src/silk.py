"""Back trains, layered hip panels and applique for Windbell Coast."""
from core import *

def couture(c,skirt,patch,gold,base,trim):
    k=c.slot
    light=mix(c.gem,c.white,.77)
    gem=c.gem
    dark=mix(c.dark,c.accent,.15)
    mid=mix(c.accent,c.cloth,.23)
    deep=mix(c.accent,c.dark,.5)
    hip='hips'
    if k in (2,3,10,12,15):gold=0xbee6ff
    if k in (1,11,13):gold=0xe6ad68
    if k==14:mid=0xda2922
    if k==9:mid=0xf07e21
    def seam(label,fn,col,bone,r=.002,n=26):
        tube(label,[fn(i/n) for i in range(n+1)],r,col,bone,6)
    def stitch(label,pts,col,bone,r=.002):
        tube(label,pts,r,col,bone,6)
    def stone(p,col,bone,r=.009):
        ball('Brilliant',p,(r,.71*r,r*1.25),col,bone,10,5)

    # Coordinates on each panel run from left edge to right and waist to tip.
    # Each motif is draped in that panel's frame so its veins follow the folds.
    def embroider(P,b,motif):
        def path(uv,col=gold,r=.0021):
            pts=[]
            for (u,v),(x,y) in zip(uv,uv[1:]):
                for j in range(5):
                    pts.append(P(u+(x-u)*j/5,v+(y-v)*j/5,.0031))
            pts.append(P(*uv[-1],.0031))
            stitch('Chasing',pts,col,b,r)
        def curve(fn,col=gold,r=.002,n=22):
            seam('Embroidery',lambda f:P(*fn(f),.0033),col,b,r,n)
        def jewel(x,y,color=gem,r=.008):
            stone(P(x,y,.005),color,b,r)
        if motif in ('leaf','plume','wing','grain'):
            curve(lambda t:(.5+.074*sin(t*tau),.09+.84*t),gold,.0026)
            n=4 if motif=='leaf' else 7
            for j in range(n):
                for s in (-1,1):
                    if motif=='wing' and s<0: continue
                    h=.13+.59*j/n
                    def barb(t):
                        a=h+.17*t
                        x=.5+.074*sin(a*tau)
                        ext=.32*sin(pi*t)**.86 if motif=='leaf' else .35*t
                        return x+s*ext,a+.021*s
                    curve(barb,light if j%2 else gold,.00185 if motif=='leaf' else .0023,11)
            jewel(.5,.85)
        elif motif=='stars':
            pts=[(.31,.16),(.69,.29),(.34,.38),(.53,.53),(.22,.66),(.71,.71),(.49,.88)]
            path(pts,gold,.00135)
            for j,(x,y) in enumerate(pts):
                jewel(x,y,light,.004 if j%2 else .007)
                if j%2==0:
                    path([(x-.1,y),(x+.1,y)],light,.0017)
                    path([(x,y-.04),(x,y+.04)],light,.0016)
        elif motif in ('gear','eclipse','ice','sun','helm'):
            h=.59
            def ring(y,w,r,col=gold,shift=0):
                curve(lambda t:(.5+shift+w*cos(t*tau),y+r*sin(t*tau)),col,.0025,36)
            ring(h,.315,.098)
            if motif=='eclipse':
                ring(h,.21,.069,light,.111)
                for j in range(4):jewel(.5,.72+j*.05,gold,.004+j*.001)
                curve(lambda t:(.5+.38*cos(t*4.1+1),.21+.17*sin(t*4.1+1)),light,.0016)
            elif motif=='helm':
                curve(lambda t:(.5,.18+.68*t),gold,.004)
                ring(.32,.105,.035)
                path([(.2,.407),(.8,.407)],gold,.0036)
                curve(lambda t:(.5+.36*cos(pi*t),.73+.107*sin(t*pi)),light,.0038)
                for s in (-1,1):path([(.5+.26*s,.763),(.5+.36*s,.73),(.5+.37*s,.78)])
            else:
                steps={'gear':12,'sun':9,'ice':6}[motif]
                for j in range(steps):
                    a=tau*j/steps
                    d=.31 if motif=='gear' else .025
                    path([(.5+d*cos(a),h+d*.31*sin(a)),(.5+.411*cos(a),h+.144*sin(a))],light if motif=='ice' else gold,.005 if motif=='gear' else .0021)
                ring(h,.15,.047,light)
                jewel(.5,h)
                path([(.5,.12),(.5,.46)],gold,.0021)
                jewel(.5,.35,gold)
        elif motif=='sakura':
            for x,y,r in [(.34,.3,.207),(.58,.59,.246),(.31,.78,.177)]:
                for j in range(5):
                    def petal(u,v):
                        a=tau*j/5+.55*(2*u-1)*sin(v*pi)**.55
                        f=r*(.08+.92*v)
                        return P(x+f*cos(a),y+.384*f*sin(a),.004+.004*sin(pi*v))
                    patch('Peach bloom',petal,5,8,light,b)
                jewel(x,y,gold)
        elif motif in ('wave','flame','fern'):
            for j in range(3):
                def wave(t):
                    a=t*7.51
                    r=.31*t
                    return .5+(-1)**j*r*cos(a),.21+j*.25+.39*r*sin(a)
                curve(wave,light if j==1 else gold,.0028,30)
                jewel(.5,.21+j*.25,light,.005)
            if motif=='wave':
                for j in range(3):curve(lambda t:(.16+t*.68,.827+.034*j+.033*cos(tau*t)),light,.002,18)
        elif motif=='bolt':
            for j in range(2):
                path([(.73-j*.14,.12),(.41-j*.14,.39),(.76-j*.14,.385),(.32-j*.14,.653),(.65-j*.14,.64),(.35-j*.14,.91)],gem if j else light,.004 if not j else .0017)
        elif motif=='plate':
            for j in range(4):
                h=.29+j*.169
                path([(.1,h-.073),(.5,h),(.9,h-.073)],gold,.0032)
                for u in (.17,.83):jewel(u,h-.025,gold,.005)
            path([(.16,.82),(.49,.895),(.84,.82),(.5,.738),(.16,.82)],light)
        elif motif=='chime':
            for j in range(3):
                u=.29+.21*j
                v=.55+.17*(j%2)
                curve(lambda t:(u+.037*sin(t*tau),.07+t*(v-.07)),gold,.0017)
                jewel(u,v,gold,.01)
                path([(u,v+.02),(u-.055,v+.119),(u+.054,v+.117),(u,v+.02)],light,.0024)
                jewel(u,v+.143,gem,.005)
        else:
            path([(.5,.2),(.21,.54),(.5,.88),(.79,.54),(.5,.2)])
            jewel(.5,.54)

    # Each train has an independent cut. L denotes the vertical fall, x the
    # final lateral centre, w the cloth width at the hem before shaping.
    def train(s,L,x,w,col,motif,cut='point',layer=0,wave=0):
        L*=[.958,.88,1.08,1.03,.92,.58,1.05,.89,1.31,1.03,1.07,.94,1.06,.49,.84,.97][k]
        b='tail.'+('L' if s==1 else 'R')
        def P(u,v,d=0):
            a=2*u-1
            bulge=sin(pi*v)
            center=.052+v*(x-.052)+wave*sin(v*pi*1.65)+.042*bulge
            width=(.088*(1-v)+w*v)
            shorten=0
            if cut=='blade':
                width*=1.11-.95*v**3
                shorten=.026*v**4*abs(a)
            if cut=='point':
                width+=.046*bulge
                shorten=.108*v**4*abs(a)**1.24
            if cut=='swallow':
                shorten=.13*v**4*(1-abs(a))
            if cut=='round':
                width+=.051*bulge
                shorten=.08*v**4*a*a
            if cut=='slant':
                shorten=.144*v**3*u
            if cut=='fin':
                width+=.05*sin(v*tau)
                shorten=.094*v**4*(1-u)+.038*v**3*sin(u*pi*3)
            if cut=='flare':
                width*=1-.5*sin(v*pi)
                shorten=.074*v**4*sin(u*pi)
            if cut=='storm':
                center+=.056*(abs(v-.47)-.47)
                shorten=.116*v**4*(.5+.5*cos(u*tau*2))+.044*u*v**3
            if cut=='coat':
                center=width*.49+.026*v*v
                shorten=.08*v**4*u*u
            if cut=='band':
                width*=.62
                shorten=.047*v**3*u
            y=.112+.073*v+.023*bulge+.012*v*cos(3*pi*u+.42*layer)+layer*(.003+.023*v)+d
            if k in (0,2,4,6,7,9,10,11,12,14,15):
                width*=1+.24*bulge+.15*v
                center-=.024*v
            return s*(center+width*a/2),y,1.002-L*v+shorten
        # Reserve the outermost visible panel for the painted heraldic device.
        crest=s==(-1 if k in (3,9,11) else 1) and layer==(1,0,1,0,3,1,1,1,1,1,1,0,1,0,3,1)[k]
        patch('Train Crest' if crest else 'Train '+motif,lambda u,v:P(u if s>0 else 1-u,v),24,31,col,b)
        for a in (.033,.967):seam('Braid',lambda v:P(a,v,.002),gold,b,.002,30)
        for a in (.983,.944):seam('Facing',lambda u:P(u,a,.002),gold if a>.97 else light,b,.00225,27)
        if motif and not crest:embroider(P,b,motif)
        if cut in ('band','round','slant','coat'):
            for u in ((.5,) if cut=='band' else (.08,.91)):
                X,Y,Z=P(u,.983,.003)
                stitch('Fringe',[(X,Y,Z),(X,Y,Z-.021),(X,Y+.005,Z-.056)],light,b,.0019)
                stone((X,Y,Z-.013),gold,b,.006)
                stone((X,Y+.005,Z-.053),gem,b,.007)
    for s in (-1,1):
        if k==0:
            train(s,.656,.099,.208,mid,'chime','point',0,.025)
            train(s,.54,.196,.132,light,'plume','blade',1,.016)
        elif k==1:
            if s==1:train(s,.588,.068,.182,dark,'plate','slant')
            else:train(s,.412,.144,.064,mid,'','band')
        elif k==2:
            train(s,.684,.12,.22,deep,'stars','coat')
            train(s,.43,.175,.125,mid,'eclipse','round',1)
        elif k==3:
            train(s,.464,.092,.171,0x8bb7e3,'ice','coat')
            if s==1:train(s,.518,.122,.106,0x638bc5,'ice','point',1,.014)
        elif k==4:
            for j in range(4):
                train(s,.791-j*.071,.048+j*.075,.109,(dark,mid,light,mid)[j],'wing' if j else 'sun','blade',j)
        elif k==5:
            train(s,.408+s*.068,.107,.129,deep,'leaf','point',0,.029)
            train(s,.343,.168,.092,mid,'leaf','blade',1)
        elif k==6:
            train(s,.54+.041*s,.082,.192,deep,'sakura','slant',0,.019)
            train(s,.396,.177,.104,mid,'sakura','round',1)
        elif k==7:
            train(s,.784,.135,.275,dark,'helm','coat')
            train(s,.533,.187,.138,mid,'plate','slant',1)
        elif k==8:
            train(s,.502,.151,.161,0x8dd6a6,'fern','point',0,-.017)
            train(s,.451,.127,.121,0xc6e8ae,'leaf','blade',1)
        elif k==9:
            train(s,.59-.172*s,.17,.11,mid if s<0 else deep,'flame','band',0,-.063)
            if s==-1:train(s,.552,.118,.192,deep,'flame','swallow',1,.032)
        elif k==10:
            train(s,.765,.124,.277,deep,'wave','fin',0,.027)
            train(s,.57,.141,.159,mid,'wave','flare',1,.031)
        elif k==11:
            train(s,.645,.093,.17,dark,'gear','coat')
            if s==1:train(s,.552,.176,.066,mid,'','band',1)
        elif k==12:
            train(s,.675,.112,.186,deep,'bolt','storm')
            train(s,.505,.213,.112,mid,'bolt','blade',1)
        elif k==13:
            train(s,.38,.135,.145,mid,'plate','slant')
        elif k==14:
            for j in range(4):
                train(s,.729-.060*j+.022*s,.058+.065*j,.113,(0x9c1c19,mid,0xf64817,0xff972e)[j],'plume','blade',j,-.021)
        elif k==15:
            train(s,.765,.117,.208,deep,'eclipse','coat')
            train(s,.49,.18,.144,mid,'stars','round',1,-.052)

    # Overlapping pointed layers over the continuous back train. Each
    # paired row is folded toward the centre spine and bound to the train.
    # Length and taper are independent of the short apron at the front.
    if k in (0,2,3,4,6,8,10,12,14,15):
        span={3:.448,0:.602,2:.655,4:.655,6:.505,8:.541,10:.762,12:.595,14:.548,15:.64}[k]
        tint={3:0x4773b1,0:0x345998,2:0x783f9e,4:0xf7b643,6:0xdb486d,8:0x50916a,
              10:0x265fba,12:0x674997,14:0xc9281b,15:0x63277b}[k]
        count=4 if k in (0,4,10,14) else 3
        for s in (-1,1):
            bone='tail.'+('L' if s>0 else 'R')
            for j in range(count):
                q=j/(count-1)
                fall=span*(1-.53*q)
                width=(.219+.028*sin(pi*q))*(.90 if k in (8,14) else 1)
                def shingle(u,v,d=0):
                    a=abs(u-.33)
                    x=(.004+.095*u)*(1-v)+width*u*v+.009*sin(pi*v)*sin(tau*u)
                    z=1.002-fall*v+v**3*(.135*u**1.13+.004*sin(u*pi*3))
                    y=.112+(.193+.016*q)*v+.035*sin(pi*v)+.014*v*sin(3*pi*u)+d
                    if k in (3,8,14):
                        y=.102+(.098+.007*q)*v+.019*sin(pi*v)+.010*v*sin(3*pi*u)+d
                    if k==3:
                        z+=.037*v**2*u
                        x*=.87
                    if k==8:
                        z+=.045*v**3*sin(pi*u)**2
                    if k==14:
                        z+=.058*u*v**2-.027*v**4*sin(3*pi*u)
                    return s*x,y,z
                color=mix(tint,light,.05+.12*(1-q))
                if k==3:color=mix(0x3862a1,0xb3d7f5,.76-.63*q)
                if k==8:color=mix(0x156949,0xb3edbd,.80-.60*q)
                if k==14:color=mix(0x94151b,0xfa5d18,.91-.77*q)
                patch('Layered train',lambda u,v:shingle(u if s>0 else 1-u,v),20,24,color,bone)
                for h,col in ((.991,gold),(.967,mix(tint,light,.64))):
                    seam('Scalloped piping',lambda u:shingle(u,h,.002),col,bone,.0019,30)
                seam('Feather rib',lambda v:shingle(.33+.12*sin(pi*v),.48+.51*v,.003),gold,bone,.0016,20)
                stone(shingle(.33,.95,.005),gem,bone,.006)
    # Continuous quarter-circle gores connecting the back train to the hip.
    # The inner edge folds forward as the fabric drops toward the ankles.
    if k in (0,3,4,8,10,14):
        fall={3:.435,8:.562,14:.551,0:.559,4:.658,10:.801}[k]
        shell={3:0x537cbc,8:0x75c695,14:0xc42a16,0:0x4067ac,4:0xea9a2f,10:0x244db3}[k]
        for s in (-1,1):
            bone='tail.'+('L' if s>0 else 'R')
            for j in range(3):
                def gore(u,v,d=0):
                    r=v**.82
                    angle=.39+.99*u+.16*sin(2.5*pi*v)*(1-u)
                    width=.128+.089*sin(v*pi*.89)+.006*j
                    depth=.102+.092*r+.008*j
                    ripple=sin(pi*(3*u+1.62*v))*(.003+.016*v)
                    if k in (3,8,14):
                        angle=.51+.93*u+.09*sin(2*pi*v)*(1-u)
                        width=.126+(.052 if k==3 else .088)*sin(v*pi*.86)+.007*j
                        depth=.085+.057*r+.004*j
                    x=(width+ripple+d)*cos(angle)+v*.043
                    y=(depth+ripple+d)*sin(angle)+v*(.02-.064*(1-u))
                    z=1.003-v*fall*(1-.237*j)+v**2*(.15*(1-u)**2+.024*sin(3*pi*u))
                    return s*x,y,z
                dye=mix(shell,light,.17-.054*j)
                if k==14:dye=(0xff8a12,0xef491b,0xbe201c)[j]
                if k==8:dye=(0x9ddfa8,0x6bc8a0,0x388659)[j]
                patch('Waterfall gore',lambda u,v:gore(u if s>0 else 1-u,v),22,27,dye,bone)
                for v,col in ((.991,gold),(.969,mix(shell,light,.78))):
                    seam('Gore hem',lambda t:gore(t,v,.003),col,bone,.0022,30)
                seam('Bias piping',lambda t:gore(.008,t,.002),gold,bone,.002,30)
                if not j:
                    x,y,z=gore(.51,.997)
                    stitch('Pendant cord',[(x,y,z),(x,y,z-.047)],gold,bone,.0017)
                    stone((x,y,z-.048),gem,bone,.009)
    # Fitted secondary apron shapes. The hem follows the pleated base cut.
    def apron(t,width,length,col,motif,shape='kite',layer=0):
        def P(u,v,d=0):
            a=2*u-1
            f=.915-v*length
            if shape=='kite':f+=.169*v**3*abs(a)
            if shape=='petal':f+=.19*v**3*a*a
            if shape=='bias':f+=.131*v**2*a
            q=t+width*a*(.43+.07*sin(pi*v))
            if shape=='bias':q+=.68*v
            return skirt(q,f,.011+.011*layer+.008*v*v+d)
        crest=(k not in (2,4,5,7,8,10,12,13,14) or abs(t)<.0001 or (k in (2,7,12) and t>0))
        patch('Overskirt Crest' if crest else 'Overskirt '+motif,lambda u,v:P(1-u,v),27,19,col,hip)
        for a in (.02,.98):seam('Rolled side',lambda v:P(a,v,.0025),gold,hip,.0018,23)
        for v in (.92,.985):seam('Raised border',lambda u:P(u,v,.002),gold if v>.94 else mix(col,light,.54),hip,.0022,30)
        if motif and not crest:embroider(P,hip,motif)
    if k==0:apron(-.75,1.76,.79,mid,'chime','bias')
    if k==1:apron(-.23,1.62,.776,0x90362f,'plate','flat')
    if k==2:
        for s in (-1,1):apron(s*.83,1.36,.75,deep,'stars','kite')
    if k==3:apron(-.42,1.63,.76,deep,'ice','bias')
    if k==4:
        for j in range(-2,3):
            apron(j*.67,.772,.85-.123*abs(j),deep if j==0 else mid if j%2 else light,'wing' if j else 'sun')
    if k==5:
        for j in range(-1,2):apron(j*.93,.941,.76+.059*j,mid if j else deep,'leaf','petal')
    if k==6:apron(-.446,2.014,.80,mid,'sakura','bias')
    if k==7:
        for s in (-1,1):apron(s*1.02,.872,.797,dark,'helm')
    if k==8:
        for j in range(-2,3):apron(j*.744,.831,.685+.078*cos(j*2),light if j%2 else mid,'leaf' if j%2 else 'fern','petal')
    if k==9:apron(.056,1.27,.692,mid,'flame','bias')
    if k==10:
        for j in range(-1,2):apron(j*1.06,1.24,.837-.178*abs(j),mid if j else deep,'wave','petal')
    if k==11:apron(-.66,1.212,.774,deep,'gear','bias')
    if k==12:
        for s in (-1,1):apron(s*.698,1.224,.834,mid if s>0 else deep,'bolt')
    if k==13:
        for j in range(-2,3):apron(j*.69,.738,.8-.062*abs(j),dark if j%2 else deep,'plate','flat')
    if k==14:
        for j in range(-2,3):apron(j*.676,.732,.727+.075*j,mid if j%2 else deep,'plume')
    if k==15:apron(.07,1.58,.813,deep,'eclipse')
    if k==6:
        for s in (-1,1):
            def obi(u,v):
                a=2*u-1
                return s*(.014+.121*sin(pi*.84*v)),.145+.058*v-.019*a*a,1+.046*v+a*(.02+.047*sin(v*pi))
            patch('Obi fold',obi,10,19,mid,hip)
            for u in (.08,.93):seam('Silk hem',lambda v:obi(u,v),gold,hip)
        ball('Obi knot',(0,.153,1),(.048,.042,.052),deep,hip,16,9)
        stone((0,.194,1),light,hip,.025)
    if k in (0,2,5,8,9,11,15):
        for s in (-1,1):
            def loop(t):
                return .118*t*s,.148-.055*t*t,1-.054*sin(pi*t)-.029*t
            seam('Swag',loop,gold,hip,.0022)
            for j in range(1,6):stone(loop(j/6),light,hip,.0042)

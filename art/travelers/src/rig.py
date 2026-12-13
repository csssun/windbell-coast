"""Windbell Coast • deform rig, skinning and optional in-editor motion review."""
import bpy
from mathutils import Vector, Euler
from math import pi, sin, cos
from collections import defaultdict
import numpy as np

SIDES = [(1, '.L'), (-1, '.R')]

def skeleton():
    joints = [
        ('hips', None, (0,0,.88), (0,0,1.0)),
        ('spine', 'hips', (0,0,1.0), (0,0,1.15)),
        ('chest', 'spine', (0,0,1.15), (0,0,1.39)),
        ('neck', 'chest', (0,0,1.39), (0,0,1.46)),
        ('head', 'neck', (0,0,1.46), (0,0,1.64)),
        ('hair', 'head', (0,.11,1.55), (0,.17,1.30))]
    for s, suffix in SIDES:
        def limb(name,parent,a,b):
            joints.append((name+suffix,parent, (s*a[0],*a[1:]),(s*b[0],*b[1:])))
        shoulder, elbow, wrist, tips = (.18,0,1.325),(.269,0,1.055),(.323,-.024,.819),(.366,-.038,.65)
        hip,knee,heel,toe = (.083,0,.875),(.093,-.019,.487),(.104,0,.097),(.104,-.144,.042)
        limb('upperarm','chest',shoulder,elbow)
        limb('elbow','upperarm'+suffix,elbow,wrist)
        limb('hand','elbow'+suffix,wrist,tips)
        limb('thigh','hips',hip,knee)
        limb('shin','thigh'+suffix,knee,heel)
        limb('foot','shin'+suffix,heel,toe)
        limb('tail','hips',(.062,.101,1.002),(.103,.17,.81))
        limb('tailMid','tail'+suffix,(.103,.17,.81),(.132,.211,.61))
        limb('tailTip','tailMid'+suffix,(.132,.211,.61),(.155,.249,.265))
        limb('hairMid','hair',(.083,.165,1.412),(.115,.204,1.246))
        limb('hairTip','hairMid'+suffix,(.115,.204,1.246),(.135,.237,.982))
        limb('temple','head',(.144,-.105,1.575),(.163,-.131,1.36))
        limb('hem','thigh'+suffix,(.108,0,.825),(.163,0,.58))
    return joints

def _weights(b, x,y,z):
    def ease(lo,hi,t=z):
        v=np.clip((t-lo)/(hi-lo),0,1)
        return v*v*(3-2*v)
    if b in ('chest','spine'):
        low=ease(1.045,1.133)
        high=ease(1.108,1.22)
        return {'hips':1-low,'spine':low-high,'chest':high}
    if b=='neck':
        lo=ease(1.365,1.416)
        hi=ease(1.423,1.485)
        return {'chest':1-lo,'neck':lo-hi,'head':hi}
    # Adjacent levels never overlap a third level. At the centre seam the
    # same left/right fade is used by every layer, including embroidered trim.
    if b=='hair':
        a=ease(1.575,1.465)
        m=ease(1.462,1.325)
        t=ease(1.321,1.166)
        l=ease(-.063,.063,x)
        return {'head':1-a,'hair':a-m,'hairMid.L':(m-t)*l,'hairMid.R':(m-t)*(1-l),
                'hairTip.L':t*l,'hairTip.R':t*(1-l)}
    if b.startswith('temple.'):
        k=ease(1.58,1.437)
        return {'head':1-k,b:k}
    if b=='hips':
        bend=ease(.873,.77)
        hem=ease(.769,.589)
        l=ease(-.065,.065,x)
        return {'hips':1-bend,'thigh.L':(bend-hem)*l,'thigh.R':(bend-hem)*(1-l),
                'hem.L':hem*l,'hem.R':hem*(1-l)}
    if b.startswith('tail.'):
        a=ease(.997,.899)
        m=ease(.898,.716)
        t=ease(.714,.511)
        l=ease(-.073,.073,x)
        return {'hips':1-a,'tail.L':(a-m)*l,'tail.R':(a-m)*(1-l),
                'tailMid.L':(m-t)*l,'tailMid.R':(m-t)*(1-l),
                'tailTip.L':t*l,'tailTip.R':t*(1-l)}
    side=b[-2:]
    if side in ('.L','.R'):
        base=b[:-2]
        if base in ('upperarm','elbow','hand'):
            up=ease(1.266,1.383,z-.37*(abs(x)-.18))
            fore=ease(1.007,1.102,z-.25*(abs(x)-.269))
            wrist=ease(.791,.848)
            return {'chest':up,'upperarm'+side:fore-up,'elbow'+side:wrist-fore,'hand'+side:1-wrist}
        if base in ('thigh','shin','foot'):
            hip=ease(.803,.953)
            knee=ease(.425,.555)
            ankle=ease(.070,.136)*(1-ease(.178,.142)*ease(-.024,-.047,y))
            return {'hips':hip,'thigh'+side:knee-hip,'shin'+side:ankle-knee,'foot'+side:1-ankle}
    return None

def skin(obj,rig):
    b=obj['bone']
    if b not in rig.data.bones:
        raise ValueError(f'Unrecognized bone {b} on {obj.name}')
    n=len(obj.data.vertices)
    co=np.empty(n*3,dtype=np.float32)
    obj.data.vertices.foreach_get('co',co)
    weights=_weights(b,*co.reshape(-1,3).T)
    if weights is None:
        obj.vertex_groups.new(name=b).add(list(range(n)),1.,'REPLACE')
    else:
        # Quantize cumulative sums to group identical assignments without weight drift.
        accr=np.zeros(n)
        prev=np.zeros(n,dtype=int)
        for name,weights_for_name in weights.items():
            accr+=weights_for_name
            total=np.rint(accr*256).astype(int)
            q=total-prev
            prev=total
            if not np.any(q):continue
            bins=defaultdict(list)
            for i,w in enumerate(q.tolist()):
                if w>0:bins[w].append(i)
            group=obj.vertex_groups.new(name=name)
            for w,indices in bins.items():
                group.add(indices,w/256.,'REPLACE')
    obj.parent=rig
    obj.modifiers.new('Windbell','ARMATURE').object=rig

def bind(c,objects):
    objects=list(objects)
    data=bpy.data.armatures.new('TravelerRig')
    rig=bpy.data.objects.new('Traveler_%02d'%c.slot,data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for name,parent,head,tail in skeleton():
        b=data.edit_bones.new(name)
        b.head,b.tail=head,tail
        if parent:
            b.parent=data.edit_bones[parent]
            b.use_connect=(b.parent.tail-b.head).length<1e-5
    bpy.ops.object.mode_set(mode='OBJECT')
    data.display_type='STICK'
    rig.show_in_front=False
    for obj in objects:
        if obj.type=='MESH':skin(obj,rig)
    return rig

def demo(rig):
    """Frame 1 rest, then breath, two running strides, cast and return."""
    scene=bpy.context.scene
    scene.frame_start=1
    scene.frame_end=120
    scene.render.fps=24
    for frame,name in [(1,'Rest'),(12,'Idle'),(33,'Run'),(81,'Cast'),(96,'Release')]:
        if not any(m.frame==frame and m.name==name for m in scene.timeline_markers):
            scene.timeline_markers.new(name,frame=frame)
    bones=rig.pose.bones
    basis={b.name:b.bone.matrix_local.to_quaternion() for b in bones}
    for f in [1,12,24]+list(range(33,82,3))+[88,93,96,102,110,120]:
        phase=(f-33)*pi/12
        run=1 if 33<=f<=78 else 0
        prep={81:.22,88:1,93:.56}.get(f,0)
        cast={93:.26,96:1,102:.87,110:.44}.get(f,0)
        idle=sin(pi*(f-1)/23) if f<=24 else 0
        step=sin(phase)*run
        pos={b.name:(0,0,0) for b in bones}
        pos['spine']=(.128*run+.07*prep,0,.057*step-.16*prep+.14*cast)
        pos['chest']=(.04*run-.035*idle-.10*prep+.08*cast, .09*cast,.094*step-.31*prep+.27*cast)
        pos['head']=(-.141*run-.033*idle, .047*idle, -.11*step+.35*prep-.31*cast+.13*idle)

        for s,d in SIDES:
            k=s*step
            pos['thigh'+d]=(-.10*run-.55*k-.19*cast*s-.20*prep,-.065*s*(prep+cast),0)
            pos['shin'+d]=(.39*run-.34*run*s*cos(phase)+.40*prep+.12*cast,0,0)
            pos['foot'+d]=(-.20*run+.13*k-.20*prep,0,0)
            pos['upperarm'+d]=(.56*k+.18*run+.4*prep-cast*(.53+.62*s),-s*(.06*idle+.26*prep+.38*cast),s*.18*cast)
            pos['elbow'+d]=(-.67*run-.8*prep-.28*cast-.12*idle,0,0)
            pos['hand'+d]=(.15*cast,0,.09*idle*s)

        for name,angles in pos.items():
            if name.startswith(('tail','hair','hem','temple')):continue
            b=bones[name]
            q=basis[name]
            b.rotation_mode='QUATERNION'
            b.rotation_quaternion=q.inverted()@Euler(angles).to_quaternion()@q
            b.keyframe_insert(data_path='rotation_quaternion',frame=f,group=name)
        bob=run*(.005-.005*cos(phase*2))-.014*prep+.012*cast
        bones['hips'].location=basis['hips'].inverted()@Vector((0,0,bob))
        bones['hips'].keyframe_insert(data_path='location',frame=f,group='hips')
    # Bake flexible chains at scene rate, independently of the sparser gait
    # keys. Use five integration steps per frame to keep even the roots stable.
    states={}
    def solve(name,pitch,roll,freq,drag=.69):
        p,r,v,w=states.get(name,(0,0,0,0))
        v+=(freq*freq*(pitch-p)-2*drag*freq*v)/120
        w+=(freq*freq*(roll-r)-2*drag*freq*w)/120
        p+=v/120
        r+=w/120
        states[name]=(p,r,v,w)
        return p,r,0
    def pose(name,angles):
        b=bones[name]
        q=basis[name]
        b.rotation_mode='QUATERNION'
        b.rotation_quaternion=q.inverted()@Euler(angles).to_quaternion()@q
        b.keyframe_insert(data_path='rotation_quaternion',frame=f,group=name)
    for f in range(1,121):
        t=(f-1)/24
        phase=(f-33)*pi/12
        run=np.interp(f,[24,33,78,82],[0,1,1,0])
        cast=np.interp(f,[81,88,93,96,102,110,120],[0,-.26,.26,1,.87,.44,0])
        breeze=min(1,t*2,(120-f)/10)
        wind=(.036*sin(3*t)+.098*run*sin(phase)+.19*cast)*breeze
        for _ in range(0 if f==1 else 5):
            mane=solve('hair',.03*breeze+.277*run+.13*cast+.024*sin(3*t),.47*wind,19)
            for s,d in SIDES:
                flutter=sin(4*t+s)*.022*breeze
                back=solve('tail'+d,.06*breeze+.4*run+.26*cast+.07*run*sin(phase+s)+flutter,
                           wind-.046*s*breeze,20)
                mid=solve('tailMid'+d,.52*back[0]+flutter,.5*back[1]+flutter,15)
                solve('tailTip'+d,.49*mid[0]+.07*run*cos(phase+s)+flutter,.57*mid[1]-flutter,11,.54)
                lock=solve('hairMid'+d,.51*mane[0]+flutter,.52*mane[1]-.056*s*run,16)
                solve('hairTip'+d,.44*lock[0]+flutter,.53*lock[1]+flutter,12,.57)
                solve('temple'+d,.04*run+flutter,.38*wind-s*(.103*run+.086*cast),21)
                solve('hem'+d,.08*run+.051*cast+flutter,.27*wind-s*(.08*run+.05*cast),18)
        for name in bones.keys():
            if name.startswith(('tail','hair','hem','temple')):
                pose(name,(*states.get(name,(0,0))[:2],0))
    rig.animation_data.action.name=rig.name+' • Review'
    scene.frame_set(1)

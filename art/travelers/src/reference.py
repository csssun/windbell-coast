import bpy,os,math,json,numpy as np
from mathutils import Vector
def fit(c,objects,rig):
    d=json.load(open('fit/%02d.json'%c.slot));c.guide=d
    h=d['stations']
    import lattice
    conform=lattice.load(c.slot)
    # Fit limbs to joint stations. Local changes in skirt or hair width must
    # not bend the forearm or introduce a kink halfway down a shin.
    arm=('upperarm','elbow','hand')
    leg=('foot','shin','thigh')
    def warp(v,bone):
        x,y,z=v.T
        limb=bone.split('.')[0]
        if limb in arm+leg:
            nodes=[.0,.12,.49,.89] if limb in leg else [.64,.82,1.055,1.325]
            def stations(label):
                values=np.interp(nodes,h,d[label])
                if limb in arm:
                    values=np.linspace(values[1],values[-1],len(nodes))
                return np.interp(z,nodes,values)
            x*=stations('width')
            y[:]=y*stations('depth')+stations('offset')
        else:
            x*=np.interp(z,h,d['width'])
            y[:]=y*np.interp(z,h,d['depth'])+np.interp(z,h,d['offset'])
        if limb in ('upperarm','elbow','hand'):
            u=np.clip((1.29-z)/.54,0,1)
            x-=np.sign(x)*u*[.012,.009,.005,.015,.019,.015,.003,.013,.019,.014,.014,.005,.018,.013,.018,.009][c.slot]
            z+=u*(.043 if c.slot not in [2,5,10] else .018)
        if limb in ('foot','shin','thigh'):
            u=np.clip((.79-z)/.65,0,1)
            x-=np.sign(x)*u*(.008 if c.male else .012)
        if limb in ('upperarm','elbow','hand'):
            x*=1-np.clip((1.35-z)/.24,0,1)*[.025,.014,.015,.024,.012,0,.003,.032,.021,0,0,.014,.012,.002,.022,0][c.slot]
        if limb in ('tail','tailMid','tailTip'):
            u=np.clip((1-z)/.39,0,1)
            y-=u*np.maximum(0,y-.089)*(.695 if c.slot in (0,4,10) else .76)
            x*=1-u*[.11,.035,.085,.085,.06,.04,.06,.16,.14,.13,.12,.05,.08,.03,.06,.08][c.slot]
        if limb=='hair':
            y-=np.clip((1.52-z)/.24,0,1)*np.maximum(0,y-.14)*.56
        z[:]=np.interp(z,d['level'],d['warped'])+np.maximum(0,z-h[-1])
        if limb in arm+leg:
            orig=v[:,:2].copy()
            conform(v,True)
            influence=np.clip((1.31-z)/.105,0,1) if limb in arm else np.clip((.878-z)/.145,0,1)
            amount=influence[:,None]*([.60,.27] if limb in arm else [.35,.44])
            if limb in leg and c.slot in (3,8,14):
                # Limit the skirt-derived offsets across the knee and retain the existing ankle fit.
                keep=np.interp(z,[0,.26,.41,.53,.66,.78,.9],[0,0,.60,.94,.80,.25,0])
                amount+=(1-amount)*keep[:,None]
            v[:,:2]+=(orig-v[:,:2])*amount
            return v
        if limb in ("tail","tailMid","tailTip") and c.slot in (3,8,14):
            depth=y.copy()
            conform(v)
            y[:]=depth+(.52 if c.slot==8 else .41)*(y-depth)
            if c.slot in (3,14):
                y[:]-=np.maximum(y-.112,0)*.53
                x[:]*=1-.067*np.exp(-((z-.58)/.135)**2)
            return v
        return conform(v)
    for o in objects:
        me=o.data
        p=np.empty(len(me.vertices)*3,'f')
        for arr in [me.vertices]+([b.data for b in me.shape_keys.key_blocks] if me.shape_keys else []):
            arr.foreach_get('co',p)
            warp(p.reshape(-1,3),o["bone"])
            arr.foreach_set('co',p)
        me.update()
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    ed=rig.data.edit_bones
    old={b.name:np.array([list(b.head),list(b.tail)]) for b in ed}
    for b in ed:b.head,b.tail=warp(old[b.name],b.name)
    bpy.ops.object.mode_set(mode='OBJECT')
def install(c):
    scene=bpy.context.scene
    g=bpy.data.collections.new('Guides • 0 · 90 · 180')
    scene.collection.children.link(g)
    obs=[]
    for j,(file,l,r,t,b,x) in enumerate(c.guide['ref']):
        im=bpy.data.images.load(os.path.abspath('refs/'+file+'.png'),check_existing=True)
        if not im.packed_file:im.pack()
        obj=bpy.data.objects.new(['Front','Right','Back'][j]+' %02d'%c.slot,None)
        g.objects.link(obj);obs.append(obj)
        obj.empty_display_type='IMAGE'
        obj.data=im
        w,h=im.size
        m=c.guide['level'][-1]/(b-t)
        obj.empty_display_size=w*m
        a=j*math.pi/2
        obj.location=((w/2-x)*m*math.cos(a)-.6*math.sin(a),(w/2-x)*m*math.sin(a)+.6*math.cos(a),(b-h/2)*m)
        obj.rotation_euler=(math.pi/2,0,a)
        obj.empty_image_depth='BACK'
        obj.use_empty_image_alpha=True
        obj.color[3]=.6
        obj.hide_render=True
        obj.hide_select=True
        obj.show_empty_image_perspective=False
        obj.hide_set(True)
    # Store the calibrated orthographic tracing guides as packed, non-rendering
    # image empties. Retain the untouched image sources next to them.
    layer=bpy.data.collections.new("Registered • side and back")
    scene.collection.children.link(layer)
    with np.load("cal/%02d.npz"%c.slot) as cal:
        for j,tag in [(1,"Right"),(2,"Back")]:
            srgb=cal["ref"][j,::-1].astype("f")/255
            img=bpy.data.images.new("Registered "+tag+" %02d"%c.slot,width=480,height=960,alpha=False,float_buffer=True)
            buf=np.ones((960,480,4),"f")
            buf[:,:,:3]=np.where(srgb<=.04045,srgb/12.92,((srgb+.055)/1.055)**2.4)
            img.pixels.foreach_set(buf.ravel())
            img.update()
            img.pack()
            ob=obs[j].copy()
            layer.objects.link(ob)
            ob.name=img.name
            ob.data=img
            a=j*math.pi/2
            unit=c.guide['level'][-1]/899
            ob.empty_display_size=960*unit
            ob.location=(-.6*math.sin(a)-.5*unit*math.cos(a),.6*math.cos(a)-.5*unit*math.sin(a),449.5*unit)
            ob.hide_set(True)
            obs.append(ob)
    return obs

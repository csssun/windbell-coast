import bpy,os,math,json,numpy as np
from mathutils import Vector
def fit(c,objects,rig):
    d=json.load(open('fit/%02d.json'%c.slot));c.guide=d
    h=d['stations']
    def warp(v,bone):
        x,y,z=v.T
        x*=np.interp(z,h,d['width'])
        y[:]=y*np.interp(z,h,d['depth'])+np.interp(z,h,d['offset'])
        limb=bone.split('.')[0]
        if limb in ('upperarm','elbow','hand'):
            u=np.clip((1.29-z)/.54,0,1)
            x-=np.sign(x)*u*[.012,.009,.005,.015,.019,.015,.003,.013,.019,.014,.014,.005,.018,.013,.018,.009][c.slot]
            z+=u*(.043 if c.slot not in [2,5,10] else .018)
        if limb in ('foot','shin','thigh'):
            u=np.clip((.79-z)/.65,0,1)
            x-=np.sign(x)*u*(.008 if c.male else .012)
        if limb in ('upperarm','elbow','hand'):
            x*=1-np.clip((1.35-z)/.24,0,1)*[.025,.014,.015,.024,.012,0,.003,.032,.021,0,0,.014,.012,.002,.022,0][c.slot]
        if limb=='tail':
            u=np.clip((1-z)/.39,0,1)
            y-=u*np.maximum(0,y-.089)*.77
            x*=1-u*[.11,.035,.085,.085,.06,.04,.06,.16,.14,.13,.12,.05,.08,.03,.06,.08][c.slot]
        if limb=='hair':
            y-=np.clip((1.52-z)/.24,0,1)*np.maximum(0,y-.14)*.56
        z[:]=np.interp(z,d['level'],d['warped'])+np.maximum(0,z-h[-1])
        return v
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
    return obs

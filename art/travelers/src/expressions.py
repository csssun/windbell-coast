from core import *
def build(c,chunks):
    sep,wide,ez,rise,op,lid,mouth,lip,surface=c.faceinfo
    scale=c.headscale
    # In sculpt space preserve the distance to the curved cheek or socket
    # at each point. This keeps eyeliner and inlaid highlights in layer order.
    unit=.001*scale
    def move(key,index,x,z,depth):
        key.data[index].co=(x*c.width*.001,(surface(x,z)-depth)*c.depth*.001,c.pivot+(z-1460)*unit)
    marked=[]
    for obj in chunks['face']:
        name=obj.name.split('.')[0]
        if name not in ('Smile','Lower lip','Sclera','Upper shadow','Limbus','Iris','Pupil','Core','Glint','Caustic','Sparkle','Star','Pinlight','Catchlight','Refraction','Eyeliner','Waterline','Lower lash','Lashes','Crease','Brow'):continue
        marked.append(obj)
        obj.shape_key_add(name='Basis',from_mix=False)
        blink=obj.shape_key_add(name='Blink',from_mix=False)
        speech=obj.shape_key_add(name='Talk',from_mix=False)
        joy=obj.shape_key_add(name='Joy',from_mix=False)
        focus=obj.shape_key_add(name='Focus',from_mix=False)
        for j,vert in enumerate(obj.data.vertices):
            X,Y,Z=vert.co
            x=X*1000/c.width
            z=1460+(Z*1000-c.pivot*1000)/scale
            depth=surface(x,z)-Y*1000/c.depth
            if name in ('Lower lip','Smile'):
                t=x/lip
                mid=mouth(t)
                if name=='Lower lip':
                    dz=-7.8
                else:
                    h=3.4 if obj.name=='Smile' else 1.08
                    dz=(z-mid)/h*6.9-1.7*max(0,1-t*t)
                if name=='Lower lip':
                    move(joy,j,x*1.13,z-2.9+6*t*t,depth+.17)
                    move(focus,j,x*.88,z+.58-1.1*t*t,depth+.12)
                else:
                    # Keep the character's asymmetry while lifting both corners.
                    centre=mouth(0)
                    smiling=.37*mid+.63*centre+8.5*t*t-1.3
                    intent=.21*mid+.79*centre-2.5*t*t+.32
                    move(joy,j,x*1.16,smiling+(z-mid)*(1.29 if h>2 else 2.58),depth+.21)
                    move(focus,j,x*.89,intent+(z-mid)*.84,depth+.14)
                speech.data[j].co=(X,Y+c.depth*.001*(surface(x,z+dz)-surface(x,z)-.32),Z+dz*scale*.001)
                continue
            t=(abs(x)-sep)/wide
            a,b=lid(t)
            line=ez+rise*t-6.8*max(0,1-t*t)
            span=max(-1,min(1,t))
            bow=1-span*span
            if name=='Brow':
                move(joy,j,x,z+3.4+4.6*bow-2.2*span,depth+.18)
                move(focus,j,x-(1 if x>0 else -1)*2,z-5.2+8.1*span,depth+.19)
            else:
                # Warp iris, sclera, liner and lashes through the same lid
                # aperture. Keep the thickness beyond the lid rim constant.
                v=max(0,min(1,(z-a)/max(.001,b-a)))
                cheerful=op*bow*(.54-.59*v)+1.35*span
                sharp=op*bow*(.056-.405*v)+3.7*span
                move(joy,j,x,z+cheerful,depth+.16)
                move(focus,j,x,z+sharp,depth+.16)
            if name=='Brow':
                goal=z-3
            elif name in ('Eyeliner','Lashes','Crease'):
                goal=line+(z-b)*(.74 if name!='Lashes' else .42)
                depth=3.8 if name!='Crease' else 1.3
            elif name in ('Waterline','Lower lash'):
                goal=line+(z-a)*.55
            else:
                goal=line+(z-line)*.015
                depth=.28
            blink.data[j].co=(X,(surface(x,goal)-depth)*c.depth*.001,c.pivot+(goal-1460)*scale*.001)
    bpy.ops.object.select_all(action='DESELECT')
    for o in marked:o.select_set(True)
    base=marked[0]
    bpy.context.view_layer.objects.active=base
    chunks['face']=[o for o in chunks['face'] if o not in marked]
    objects[:]=[o for o in objects if o not in marked]+[base]
    bpy.ops.object.join()
    base.name='Expression'
    base.data.name='Expression'
    chunks['expression']=[base]
    keys=base.data.shape_keys
    for name,samples in [('Blink',[(1,0),(12,0),(14,1),(17,0),(77,0),(79,1),(82,0),(120,0)]),('Talk',[(1,0),(16,0),(19,.8),(22,.14),(25,.53),(28,0),(90,0),(96,.86),(103,0),(120,0)])]:
        k=keys.key_blocks[name]
        for frame,v in samples:
            k.value=v
            k.keyframe_insert('value',frame=frame)
    return base

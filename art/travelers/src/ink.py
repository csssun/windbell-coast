import bpy, numpy as np, os
def grid(n,nu,nv):
    i=np.arange(n)
    return i%(nu+1)/nu,i//(nu+1)/nv
def assign(c,chunks):
    atlas=bpy.data.images.load(os.path.abspath('paint/%02d.png'%c.slot))
    atlas.pack()
    c.paint=atlas
    done=set()
    for group,obs in chunks.items():
        for ob in obs:
            d=ob.data
            name=ob.name.split('.')[0]
            n=len(d.vertices)
            uv=np.full((n,2),.96,'f');uv[:,1]=.044
            if group=='face' and name=='Portrait':
                pts=np.empty((n,3),'f')
                d.vertices.foreach_get('co',pts.ravel())
                u=np.clip(.5+pts[:,0]/(.314*c.width),0,1)
                v=np.clip((pts[:,2]-c.pivot)/(.36*c.headscale)+.09,0,1)
                mask=pts[:,1]<-.054*c.depth
                uv[mask,0]=.51+.48*u[mask]
                uv[mask,1]=.01+.48*v[mask]
            elif group=='hair' and n>=110 and n%10==0 and len(d.polygons)==n-8 and name not in ('Stamen','Feather'):
                k=np.arange(n)
                # Continuous strands flow along the local lock, folding around the back.
                uv[:,0]=.02+.46*(.5+.5*np.sin(k*np.pi/5))
                uv[:,1]=.492-.48*(k//10)/(n//10-1)
            elif group=='dress':
                nu,nv=ob.get('nu',0),ob.get('nv',0)
                if name.startswith('Overskirt '):nu,nv=27,19
                if name.startswith('Train '):nu,nv=24,31
                if nu and nv and n==(nu+1)*(nv+1) and nu*nv>=48 and name not in ['Shoulders','Gilded petals','Peach bloom']:
                    u,v=grid(n,nu,nv)
                    if name.startswith(('Overskirt Crest','Train Crest')):
                        uv[:,0]=.004+.492*(1-u)
                        uv[:,1]=.504+.492*(1-v)
                        rgba=np.ones((n,4),'f')
                        rgba[:,:3]*=(.85+.15*np.sin(np.pi*v))[:,None]
                        d.color_attributes['Color'].data.foreach_set('color_srgb',rgba.ravel())
                    else:
                        uv[:,0]=.505+.49*u
                        uv[:,1]=.505+.49*v
            elif group=='limbs' and name in ['Gauntlet','Sleeve','Opera glove','Boot shaft','Breeches','Cuff','Folded cuff','Facing'] and n>40:
                width=n+2-len(d.polygons)
                if width>=8 and n%width==0:
                    k=np.arange(n)
                    uv[:,0]=.51+.48*(.5+.5*np.cos(k*2*np.pi/width))
                    uv[:,1]=.505+.49*(k//width)/(n//width-1)
            a=d.uv_layers.new(name='BrushUV')
            ids=np.empty(len(d.loops),'i')
            d.loops.foreach_get('vertex_index',ids)
            a.data.foreach_set('uv',uv[ids].ravel())
            mat=d.materials[0]
            if mat in done: continue
            done.add(mat)
            t=mat.node_tree
            target=t.nodes.get('Principled BSDF').inputs['Base Color']
            color=target.links[0].from_socket
            m=t.nodes.new('ShaderNodeMixRGB');m.blend_type='MULTIPLY';m.inputs[0].default_value=1
            m.location=(-400,160);color.node.location=(-720,290)
            tex=t.nodes.new('ShaderNodeTexImage');tex.image=atlas;tex.location=(-720,70)
            t.links.new(color,m.inputs[1]);t.links.new(tex.outputs['Color'],m.inputs[2]);t.links.new(m.outputs[0],target)
def export_material(c,mat):
    mat.use_nodes=True
    t=mat.node_tree
    tex=t.nodes.new('ShaderNodeTexImage');tex.image=c.paint;tex.location=(-600,160)
    t.links.new(tex.outputs['Color'],t.nodes.get('Principled BSDF').inputs['Base Color'])

from core import *
import numpy as np,subprocess
def draw(obs,key,dep=None):
    uv=[];v=[]; f=[];offset=0
    for obj in obs:
        o=obj.evaluated_get(dep) if dep else obj
        d=o.data
        p=np.empty((len(d.vertices),3),np.float32); n=np.empty_like(p)
        d.vertices.foreach_get('co',p.ravel());d.vertices.foreach_get('normal',n.ravel())
        if d.uv_layers.get('BrushUV'):
            coords=np.empty((len(d.loops),2),'f')
            d.uv_layers['BrushUV'].data.foreach_get('uv',coords.ravel())
            ids=np.empty(len(d.loops),'i')
            d.loops.foreach_get('vertex_index',ids)
            tex=np.zeros((len(p),2),'f')
            tex[ids]=coords
            uv.append(tex)
        a=np.array(o.matrix_world)
        p=p@a[:3,:3].T+a[:3,3];n=n@a[:3,:3].T
        col=int(d.materials[0].name[:6],16)
        colors=np.full(len(p),col)
        if d.color_attributes.get('Color'):
            buf=np.empty((len(p),4),'f')
            d.color_attributes['Color'].data.foreach_get('color_srgb',buf.ravel())
            colors=np.rint(buf[:,:3]*255).astype('i')@np.array([65536,256,1])
        v.append(np.column_stack([p,n,colors]))
        tr=np.empty((len(d.loop_triangles),3),np.int32)
        d.loop_triangles.foreach_get('vertices',tr.ravel())
        f.append(tr+offset);offset+=len(p)
    with open('out/'+key+'.bin','wb') as fp:
        np.array([offset],np.int32).tofile(fp)
        np.vstack(v).astype('f').tofile(fp)
        np.vstack(f).tofile(fp)
    if uv:np.vstack(uv).tofile("out/"+key+".uv")
    if __import__("os").getenv("PROOFS"):subprocess.run(['/usr/bin/env','-u','PYTHONPATH','python','src/proof.py',key],check=True)

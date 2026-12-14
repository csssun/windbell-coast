"""Bake a restrained three-view color correction on the existing garment topology."""
import numpy as np,os,bpy
def apply(c,chunks):
    d=c.guide
    with np.load('cal/%02d.npz'%c.slot) as cal:
        registered=cal['ref'].astype('f')/255
        mask=cal['mask']
    for ob in chunks['dress']+chunks['limbs']+chunks['hair']:
        me=ob.data
        count=len(me.vertices)
        if count<44 or me.materials[0].name[:6].lower()==('%06x'%c.skin):continue
        if ob.name.startswith(('Chain','Crest','Braid','Embroidery','Chasing','Facing','Stud','Brilliant','Cloisonne','Gold','Pearl','Jasmine','Tide fin','Gilt')):continue
        p=np.empty((count,3),'f');me.vertices.foreach_get('co',p.ravel())
        n=np.empty_like(p);me.vertices.foreach_get('normal',n.ravel())
        col=me.color_attributes.get('Color')
        if not col: continue
        val=np.empty((count,4),'f');col.data.foreach_get('color_srgb',val.ravel())
        rgb=val[:,:3]
        x,y,z=p.T
        colors=np.zeros_like(rgb);weights=np.zeros((count,1),'f')
        for j in range(3):
            cx=np.rint(240+899*[x,y,-x][j]/d['level'][-1]).astype(int).clip(0,479)
            cy=np.rint(929-899*z/d['level'][-1]).astype(int).clip(0,959)
            sample=registered[j,cy,cx]
            axis=[-n[:,1],n[:,0],n[:,1]][j]
            factor=np.maximum(0,axis)**2
            if c.slot==14 and j==2:
                factor=np.maximum(0,axis)**1.35
            valid=mask[j,cy,cx] & (sample.min(1)<.90)
            # Reject the background, skin and unrelated embroidery spilling across seams.
            dist=np.linalg.norm(sample-rgb,axis=1)
            valid &= (dist<(.88 if c.slot==14 and j==2 else .75))&~((sample[:,0]>.83)&(sample[:,1]>.62)&(sample[:,0]-sample[:,2]>.095))
            wt=(factor*valid*.93*np.clip(1.4-dist*.91,0,1))[:,None]
            colors+=wt*sample;weights+=wt
        rgb[:]=rgb*(1-weights)+colors
        col.data.foreach_set('color_srgb',val.ravel())

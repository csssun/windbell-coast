"""Bake a restrained three-view color correction on the existing garment topology."""
import numpy as np,os,bpy
def apply(c,chunks):
    d=c.guide
    images=[]
    for name,l,r,t,b,x in d['ref']:
        im=bpy.data.images.load(os.path.abspath('refs/'+name+'.png'),check_existing=True)
        w,h=im.size
        a=np.empty(w*h*4,'f');im.pixels.foreach_get(a)
        a=a.reshape(h,w,4)[::-1,:,:3]
        images.append(np.where(a<=.0031308,12.92*a,1.055*a**(1/2.4)-.055))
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
        for j,im in enumerate(images):
            file,l,r,t,b,center=d['ref'][j]
            scale=(b-t)/d['level'][-1]
            u=np.rint(center+scale*[x,y,-x][j]).astype(int)
            v=np.rint(b-scale*z).astype(int)
            sample=im[v.clip(t,b),u.clip(l,r-1)]
            axis=[-n[:,1],n[:,0],n[:,1]][j]
            factor=np.maximum(0,axis)**3
            valid=(u>l+2)&(u<r-2)&(v>=t)&(v<=b)&(sample.min(1)<.87)
            # Reject the background, skin and unrelated embroidery spilling across seams.
            dist=np.linalg.norm(sample-rgb,axis=1)
            valid &= (dist<.59)&~((sample[:,0]>.83)&(sample[:,1]>.62)&(sample[:,0]-sample[:,2]>.095))
            wt=(factor*valid*.62*np.clip(1.25-dist,0,1))[:,None]
            colors+=wt*sample;weights+=wt
        rgb[:]=rgb*(1-weights)+colors
        col.data.foreach_set('color_srgb',val.ravel())

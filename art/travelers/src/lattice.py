"""One continuous rest-space mapping shared by geometry, keys and rig."""
from pathlib import Path
import numpy as np
def load(slot):
    fields=[]
    for path in sorted(Path('cages').glob('%02d_*.npz'%slot)):
        data=np.load(path)
        fields.append((float(data['z0']),float(data['scale']),data['vertical'],data['field']))
    def warp(v,limb=False):
        for j,(origin,d,vertical,field) in enumerate(fields):
            strength=[1,.61,.81,.91,.94,1.03,.87][j]
            if limb and j==3:strength=1.12
            if limb and j==4: strength=1.24
            line=929-(v[:,2]-origin)*d
            sample=np.arange(960)
            face=np.clip((v[:,2]-1.368)/.08,0,1)
            # Only the peripheral locks may follow contour error at head height.
            if j>=4:
                rim=np.clip((np.abs(v[:,0])-.044)/.038,0,1)
                rim=np.maximum(rim,np.clip((v[:,1]-.025)/.053,0,1))
                face*=1-.68*rim
            v[:,2]-=(1-face)*np.interp(line,sample-vertical*d,vertical)*strength
            t=np.clip((929-(v[:,2]-origin)*d)/6,0,158.999)
            a=t.astype(int);f=t-a
            for axis,img in enumerate(field):
                x=np.clip((240+v[:,axis]*d)/4,0,118.999)
                b=x.astype(int);g=x-b
                v[:,axis]+=(1-face)*strength*((1-f)*((1-g)*img[a,b]+g*img[a,b+1])+f*((1-g)*img[a+1,b]+g*img[a+1,b+1]))
        return v
    return warp

"""Replace rectangular windows in the front meridians with concentric quad flow."""
from math import *
def sculpt(V,F,N,zs,surface,sep,wide,ez,op,rise,mz,lip):
    holes=set()
    strips=[]
    def window(k0,k1,z0,z1,X,Z,rx,rz,slope,inset):
        a=min(range(len(zs)),key=lambda j:abs(zs[j]-z0))
        b=min(range(len(zs)),key=lambda j:abs(zs[j]-z1))
        for j in range(a,b):
            for k in range(k0,k1):holes.add(j*N+k)
        ring=([a*N+k for k in range(k0,k1)]+[j*N+k1 for j in range(a,b)]
             +[b*N+k for k in range(k1,k0,-1)]+[j*N+k0 for j in range(b,a,-1)])
        border=[(V[idx][0]*1000,V[idx][2]*1000) for idx in ring]
        for g in range(1,21):
            inner=[]
            for x,z in border:
                u=(x-X)/rx
                v=(z-Z-slope*(x-X))/rz
                r=hypot(u,v)
                # Map the boundary rays to the rim, then turn into the socket.
                q=1+(r-1)*(1-g/10) if g<=10 else 1-(g-10)*.093
                h=X+rx*u*q/r;l=Z+rz*v*q/r+slope*(h-X)
                depth=inset*max(0,1-q*q)**2
                inner.append(len(V))
                V.append((h*.001,(surface(h,l)+depth)*.001,l*.001))
            for j in range(len(ring)):strips.append((ring[j-1],ring[j],inner[j],inner[j-1]))
            ring=inner
        strips.append(tuple(ring))
    mid=N//2
    for side in (-1,1):
        k0,k1=sorted([mid+side*4,mid+side*37])
        window(k0,k1,ez-op-13,ez+op+13,side*sep,ez,wide*.91,op*.87,side*rise/wide,1.65)
    window(mid-20,mid+20,mz-14,mz+13,0,mz,lip*.88,3.4,0,1.0)
    faces=[f for f in F if f[0] not in holes]+strips
    ids=sorted(set(i for f in faces for i in f))
    remap={v:i for i,v in enumerate(ids)}
    return [V[i] for i in ids],[tuple(remap[i] for i in f) for f in faces]

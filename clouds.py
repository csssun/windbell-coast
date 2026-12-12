"""Bake a seamless 3D cloud field. RG8 stores density and sunlight transmittance."""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from pathlib import Path
rng=np.random.default_rng(73264)
N,H=144,36
shape=H,N,N
y,z,x=np.indices(shape,dtype=np.float32)
def noise(scale):
    a=gaussian_filter(rng.normal(size=shape).astype(np.float32),scale,mode='wrap')
    return (a-a.mean())/a.std()
u=(y+.5)/H
def sat(a):return np.clip(a,0.,1.)
mass= .88*noise(10)+.5*noise(4)+.31*noise(1.85)+.17*noise(.84)+.08*noise(.28)
mass+=.22*noise(4)[0]+.27*noise(11)[0]
d=sat(1.62*(mass-.32-1.3*u-2.65*u*u-5*sat(1-u/.14)-2*sat((u-.9)*10)))
d[0]=d[-1]=0
tau=d*.22
for i in range(1,23):
    tau+=map_coordinates(d,[np.minimum(y+i,H-1),z+i*32/70,x-i*45/70],order=1,mode='grid-wrap')*.26
vis=np.exp(-tau)
out=np.stack((d,vis),axis=-1)
(Path(__file__).parent/'dist/clouds.bin').write_bytes(np.uint8(out*255+.5).tobytes())

# The CPU renderer samples a spherical bake of the same 3D cloud field.
from PIL import Image
def band(top):
    w,h=3072,1536
    py,px=np.indices((64,w),dtype=np.float32)
    yaw=(px+.5)*(2*np.pi/w)
    pitch=np.pi*(.5-(py+top+.5)/h)
    dx=-np.sin(yaw)*np.cos(pitch)
    dy=np.sin(pitch)
    dz=np.cos(yaw)*np.cos(pitch)
    y0=np.maximum(.001,dy)
    cosSun=sat((-45*dx+70*dy+32*dz)/np.sqrt(45**2+70**2+32**2))[...,None]
    sky=np.array([.47,.73,.88])+(np.array([.006,.21,.67]) - np.array([.47,.73,.88]))*sat(1.-np.exp(-6*y0))[...,None]
    sky+=np.array([1.,.86,.61])*(.29*cosSun**12+.8*cosSun**220+2*cosSun**1400)
    col=np.zeros_like(sky)
    rem=np.ones((64,w,1))
    if top<h*.5:
      for j in range(74):
        s=((j+.5)/74.)**1.22 * np.clip((535*y0-39)/108,.001,1.)
        dist=(s*108+39)/y0
        p=[s*H-.5,dz*dist/3-.5,dx*dist/3-.5]
        a=map_coordinates(d,p,mode='grid-wrap',order=1)
        b=map_coordinates(vis,p,mode='grid-wrap',order=1)
        opacity=sat(a**1.55*.58*sat(1-(dist-265)/270))[...,None]
        c=np.array([.28,.44,.74])+np.array([.88,.74,.45])*(b+.4*s)[...,None]
        col+=rem*c*opacity
        rem*=1-opacity
    col+=rem*sky
    return np.uint8(255*sat(col)**.4545)
Image.fromarray(np.concatenate([band(i) for i in range(0,1536,64)])).save(Path(__file__).parent/'dist/dome.jpg',quality=93,subsampling=0)

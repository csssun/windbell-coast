import numpy as np,ctypes as ct,sys
from PIL import Image
r=ct.CDLL('./raster.so').render
key=sys.argv[1]
file='out/'+key
with open(file+'.bin','rb') as fp:
 n=np.fromfile(fp,'i',1)[0];p=np.fromfile(fp,'f',7*n).reshape(-1,7);f=np.fromfile(fp,'i')
import os
uv=tex=None
if os.path.exists(file+'.uv'):
 uv=np.fromfile(file+'.uv','f')
 tex=np.ascontiguousarray(Image.open('paint/'+key[:2]+'.png').convert('RGB'))
 assert len(uv)==2*n
def view(w,h,height,center,ang):
 a=np.deg2rad(ang);s,c=np.sin(a),np.cos(a)
 q=p.copy()
 q[:,0]=w/2+(p[:,0]*c+p[:,1]*s)*h/height
 q[:,1]=h/2+(center-p[:,2])*h/height
 q[:,2]=p[:,0]*s-p[:,1]*c
 q[:,3]=p[:,3]*c+p[:,4]*s;q[:,4]=p[:,3]*s-p[:,4]*c
 d=np.full((h,w),-10,'f');rgb=np.full((h,w,3),[222,229,236],np.uint8)
 r(ct.c_void_p(q.ctypes.data),ct.c_void_p(f.ctypes.data),len(f)//3,w,h,ct.c_void_p(d.ctypes.data),ct.c_void_p(rgb.ctypes.data),None if uv is None else ct.c_void_p(uv.ctypes.data),None if tex is None else ct.c_void_p(tex.ctypes.data))
 view.depth=d
 return Image.fromarray(rgb).resize((w//2,h//2),Image.Resampling.LANCZOS)
if __name__=='__main__':
 sheet=Image.new('RGB',(1920,1000))
 for i,a in enumerate([0,90,180]):sheet.paste(view(940,2000,2.03,.966,a),(470*i,0))
 for i,a in enumerate([0,48]):sheet.paste(view(1020,1000,.53,1.59,a),(1410,i*500))
 sheet.save(file+'.png')

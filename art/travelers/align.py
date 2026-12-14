import numpy as np,scipy.ndimage as nd,sys,json
from PIL import Image
from faces import get
front=['61f28','101ea','8027f','d0ce5']
alt=['52f2','4585','8524','c335']
edges=[[0,219,451,613,874,1076,1334,1531,1774],[0,220,459,630,882,1060,1316,1520,1774],[0,211,454,615,864,1052,1310,1492,1774],[0,219,452,628,885,1101,1332,1534,1774]]
centers=[[220,573,936,1303],[219,576,943,1325],[196,566,944,1314],[212,577,957,1330]]
seams=[[0,393,749,1125,1536],[0,396,750,1128,1536],[0,383,757,1134,1536],[0,393,771,1144,1536]]
def guide(i,a):
 g,n=divmod(i,4)
 j=n if not a else 2*n+a-1
 file=(front if not a else alt)[g]
 im=Image.open('refs/'+file+'.png').convert('RGB')
 l,r=(seams if not a else edges)[g][j:j+2]
 crop=np.asarray(im)[:,l:r]
 mask=crop.min(2)<229
 lab,m=nd.label(mask,np.ones((3,3)))
 count=np.bincount(lab.ravel());count[0]=0
 mask=(count[lab]>max(count)*.006)
 for j2 in np.unique(lab[mask]):
  if abs(np.where(lab==j2)[1].mean()-mask.shape[1]*.5)>mask.shape[1]*.445:mask[lab==j2]=0
 mask=nd.binary_closing(mask,iterations=2)
 yy,xx=np.where(mask); top,bot=map(int,(yy.min(),yy.max()))
 cx=centers[g][n] if not a else int(np.median(xx[yy>bot-(bot-top)*.085])+l)
 if a==1:cx=int(np.median(xx[(yy>bot-(bot-top)*.2)&(yy<bot-(bot-top)*.08)])+l)
 return [file,l,r,top,bot,cx],mask
def standard(mask,xc,y0,y1):
 y,x=np.mgrid[:960,:480]
 return nd.map_coordinates(mask.astype('u1'),[y0+(y-30)*(y1-y0)/899,xc+(x-240)*(y1-y0)/899],order=0).astype(bool)
def ref(i,a):
 info,m=guide(i,a);_,l,r,t,b,x=info
 return standard(m,x-l,t,b),info
def render(k,old):
 v=get(k,old);p=v.__globals__['p'];z0,z1=map(float,(p[:,2].min(),p[:,2].max()))
 imgs=[];ms=[]
 for a in [0,90,180]:
  imgs.append(v(960,1920,(z1-z0)*960/899,(z1+z0)/2,a))
  ms.append(v.depth[::2,::2]>-5)
 return np.array(ms),imgs,z0,z1
def iou(x,y):return (x&y).sum()/(x|y).sum()
if __name__=='__main__':
 i=int(sys.argv[1]);k='%02d'%i
 refs,info=zip(*[ref(i,a) for a in range(3)])
 R=np.array(refs)
 A,imgs,z0,z1=render(k,True)
 np.savez_compressed('out/'+k+'prep',R=R,A=A)
 json.dump([info,z0,z1],open('out/'+k+'g.json','w'))
 for a in range(3):
  out=np.full((960,480,3),249,'u1');out[A[a]]=[222,102,75];out[R[a]]=[52,161,166];out[A[a]&R[a]]=[35,47,65]
  Image.fromarray(out).resize((165,330)).save('out/'+k+'m%d.png'%a)

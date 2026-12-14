"""Compute guide-UV calibration from source contours only, no model inputs."""
from align import *
from cage import elastic
k=sys.argv[1]
d=json.load(open('fit/'+k+'.json'))
y,x=np.mgrid[:960,:480]
def sample(j,U,V):
    file,l,r,t,b,c=d['ref'][j]
    a=np.array(Image.open('refs/'+file+'.png').convert('RGB'))[:,l:r]
    yy=np.rint(t+(V-30)*(b-t)/899).astype(int)
    xx=np.rint(c-l+(U-240)*(b-t)/899).astype(int)
    valid=(xx>=0)&(xx<r-l)&(yy>=0)&(yy<len(a))
    img=a[yy.clip(0,len(a)-1),xx.clip(0,r-l-1)]
    img[~valid]=255
    return img
R=np.load('out/'+k+'prep.npz')['R']
front=R[0]; back=R[2][:,(480-np.arange(480)).clip(0,479)]
q=np.arange(960)
# Move vertical landmarks in the paired right/back drawings by the same amount.
def extent(m):
    return np.maximum(240-m.argmax(1),239-m[:,::-1].argmax(1))*m.any(1)
af,ab=map(extent,[front,back])
def profile(a,m):
    v=np.column_stack((a,m.sum(1)/2)).astype(float)
    s=nd.gaussian_filter1d(v,5,axis=0)
    return np.column_stack((s*.32,np.gradient(s,axis=0)*8))
f,b=profile(af,front),profile(ab,back)
off=np.arange(-38,39)
err=np.abs(f[:,None]-b[(q[:,None]+off).clip(0,959)]).mean(2)
loss=err.reshape(160,6,-1).mean(1)+off**2*.006
loss[[0,1,2,3,4,-1,-2,-3,-4,-5]]+=off**2
dv=elastic(loss.astype('f')[:,None],2,.48)[:,0]
V=q+nd.gaussian_filter1d(np.interp(q,np.arange(3,960,6),dv),9)*np.clip(np.minimum(q-30,929-q)/45,0,1)
B=back[np.rint(V).astype(int)]
# Solve relative distances in each half, pinning the spine and keeping order.
U=np.zeros_like(x,dtype=float)
for s in [-1,1]:
    cols=(240+s*np.arange(240)).clip(0,479)
    a,b=[nd.gaussian_filter(m[:,cols].astype('f'),(2.5,.9))[::4] for m in (front,B)]
    offsets=np.arange(-66,67)
    cost=[]
    for h in offsets:
        diff=np.abs(a-b[:,(np.arange(240)+h).clip(0,239)])
        cost.append(diff.reshape(240,60,4).mean(2).T)
    loss=np.stack(cost,axis=2)+.000014*offsets**2
    loss[0]+=offsets**2
    v=elastic(loss.astype('f'),2,.006)
    v=nd.gaussian_filter(v.T.astype(float),(1.28,.82))
    u=nd.map_coordinates(v,[y[:,:240]/4,x[:,:240]/4],order=1,mode='nearest')
    U[:,cols]=240+s*(np.arange(240)+u)
U=480-U[:,(480-np.arange(480)).clip(0,479)]
U[:,0]=0
U[:,240]=240
U[:,:240]=np.minimum(U[:,:240],240-.1*(240-x[:,:240]))
U=np.maximum.accumulate(U-.1*x,axis=1)+.1*x
U=U.astype("f").astype(float)
V=V.astype("f").astype(float)
V2=np.broadcast_to(V[:,None],y.shape)
views=np.array([sample(0,x,y),sample(1,x,V2),sample(2,U,V2)])
masks=np.stack([front,R[1,np.rint(V).astype(int)],nd.map_coordinates(R[2],[V2,U],order=0)])
np.savez_compressed('cal/'+k,ref=views,mask=masks,U=U.astype('f'),V=V.astype('f'))
print(k,round(iou(front,back),4),round(iou(front,masks[2][:,(480-np.arange(480)).clip(0,479)]),4),round(abs(V-q).max(),2),round(np.diff(V).min(),3))

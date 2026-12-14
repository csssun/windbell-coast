"""Compare evaluated models against the unchanged native-size reference views.

Run python check.py v8 then python check.py v9 from this directory.
No resizing/warping of the target. The same V8 software renderer is used
for all candidates. RGB is tested exactly (all three 8-bit channels).
"""
from pathlib import Path
import argparse,csv,json,ctypes as ct,hashlib,subprocess
from functools import lru_cache
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd

here=Path(__file__).resolve().parent
root=here.parent.parent
guides=root/'v9'/'refs'
frozen=root/'v8'/'fit'
S=2
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()

@lru_cache(maxsize=2)
def reference(name):
    return np.array(Image.open(guides/(name+'.png')).convert('RGB'))

def mask(rgb):
    # Recover near-white embroidered patches while avoiding broad background.
    raw=rgb.min(2)<236
    comp,count=nd.label(raw,np.ones((3,3),np.uint8))
    counts=np.bincount(comp.ravel())
    counts[0]=0
    valid=counts[comp]>=6
    return nd.binary_closing(valid,iterations=2)

@lru_cache(maxsize=1)
def raster():
    fn=ct.CDLL(str(here/'fixed.so')).render
    fn.argtypes=[ct.c_void_p,ct.c_void_p,ct.c_int,ct.c_int,ct.c_int,ct.c_void_p,ct.c_void_p,ct.c_void_p,ct.c_void_p]
    fn.restype=None
    return fn

def evaluate(args):
    version,k=args
    base=root/version
    fmesh=base/'out'/(k+'.bin')
    fuv=base/'out'/(k+'.uv')
    ftex=base/'paint'/(k+'.png')
    with fmesh.open('rb') as fh:
        n=int(np.fromfile(fh,'i4',1)[0])
        p=np.fromfile(fh,'f4',7*n).reshape(-1,7)
        f=np.fromfile(fh,'i4')
    uv=np.fromfile(fuv,'f4')
    tex=np.ascontiguousarray(Image.open(ftex).convert('RGB'))
    assert p.shape==(n,7) and np.isfinite(p).all() and np.isfinite(uv).all()
    assert len(f)%3==0 and 0<=f.min()<=f.max()<n and uv.size==2*n and tex.shape==(2048,2048,3)
    zmin,zmax=p[:,2].min(),p[:,2].max()
    info=json.loads((frozen/(k+'.json')).read_text())['ref']
    rows=[]
    for j,((name,left,right,top,bot,center),(c,s)) in enumerate(zip(info,[(1,0),(0,1),(-1,0)])):
        # Correct an incomplete V8 crop and two pixels from the neighbor's ornament.
        if k=='10' and j==2:right=1310
        if k=='15' and j==1:right=1530
        if k=='15' and j==2:left=1530
        image=reference(name)[:,left:right]
        H,W=image.shape[:2]
        scale=(bot-top)/(zmax-zmin)
        X=center-left+(p[:,0]*c+p[:,1]*s)*scale
        Y=bot-(p[:,2]-zmin)*scale
        # Expand rather than clip any protruding model parts outside the cell.
        dx=int(max(0,-X.min(),X.max()-W+1))+3
        dy=int(max(0,-Y.min(),Y.max()-H+1))+3
        ref=np.pad(image,((dy,dy),(dx,dx),(0,0)),constant_values=255)
        R=mask(ref)
        h,w=ref.shape[:2]
        q=p.copy()
        q[:,0]=(X+dx+.5)*S-.5
        q[:,1]=(Y+dy+.5)*S-.5
        q[:,2]=p[:,0]*s-p[:,1]*c
        q[:,3]=p[:,3]*c+p[:,4]*s
        q[:,4]=p[:,3]*s-p[:,4]*c
        depth=np.full((h*S,w*S),-10,np.float32)
        color=np.full((h*S,w*S,3),255,np.uint8)
        raster()(q.ctypes.data,f.ctypes.data,len(f)//3,w*S,h*S,depth.ctypes.data,color.ctypes.data,uv.ctypes.data,tex.ctypes.data)
        M=(depth>-5).reshape(h,S,w,S).any((1,3))
        model=np.array(Image.fromarray(color).resize((w,h),Image.Resampling.BOX))
        union=R|M
        overlap=R&M
        delta=np.abs(ref.astype(np.int16)-model)
        rgb_diff=delta.max(2)>0
        failed=(M^R)|(overlap&rgb_diff)
        assert failed.sum()+np.count_nonzero(overlap&~rgb_diff)==union.sum()
        assert R.sum()>10000 and M.sum()>10000
        rows.append(dict(id=k,angle=j*90,union=int(union.sum()),ref_only=int((R&~M).sum()),model_only=int((M&~R).sum()),overlap_rgb_diff=int((overlap&rgb_diff).sum()),rgb_diff_union=int((union&rgb_diff).sum()),exact=int((overlap&~rgb_diff).sum()),failed=int(failed.sum()),passed=int(not failed.any()),iou=round(overlap.sum()/union.sum(),6),mae=round(delta[union].mean(),6)))
    return rows,{str(f.relative_to(root)):digest(f) for f in [fmesh,fuv,ftex]}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('version',choices=['v8','v9'])
    parser.add_argument('--label',default='')
    parser.add_argument('--workers',type=int,default=3)
    a=parser.parse_args()
    if a.label:assert a.label.isalnum()
    key=a.version+a.label
    cpp=root/'v8'/'src'/'raster.cpp'
    lib=here/'fixed.so'
    if not lib.exists() or cpp.stat().st_mtime>lib.stat().st_mtime:
        subprocess.run(['g++','-O3','-fPIC','-shared',str(cpp),'-o',str(lib)],check=True)
    rows=[]
    hashes={str(f.relative_to(root)):digest(f) for f in [cpp,Path(__file__).resolve(),*sorted(frozen.glob('??.json')),*sorted(guides.glob('*.png'))]}
    with ProcessPoolExecutor(max_workers=a.workers) as pool:
        for block,files in pool.map(evaluate,[(a.version,'%02d'%i) for i in range(16)]):
            rows.extend(block)
            hashes.update(files)
    assert len(rows)==48
    with (here/(key+'.csv')).open('w') as f:
        out=csv.DictWriter(f,fieldnames=list(rows[0]))
        out.writeheader()
        out.writerows(rows)
    with (here/(key+'.sha256')).open('w') as f:
        for path,h in sorted(hashes.items()):print(h,path,sep='  ',file=f)
    for angle in [0,90,180,None]:
        subset=[r for r in rows if angle is None or r['angle']==angle]
        summary={k:sum(r[k] for r in subset) for k in ['passed','union','ref_only','model_only','overlap_rgb_diff','rgb_diff_union','exact','failed']}
        summary.update({k:np.mean([r[k] for r in subset]).item() for k in ['iou','mae']})
        print(key,angle,summary)
    if not all(r['passed'] for r in rows):raise SystemExit(1)
if __name__=='__main__':main()

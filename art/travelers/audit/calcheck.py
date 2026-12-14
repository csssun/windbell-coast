"""Calibrated orthographic audit, independent of model generation.
python calcheck.py C --frozen
python calcheck.py D
Exit 1 means the zero-tolerance foreground and color test failed.
"""
import argparse,csv,subprocess
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from check import raster, S, digest, here, root

def counts(R,M,ref,model):
    union=R|M
    overlap=R&M
    delta=np.abs(ref.astype(np.int16)-model)
    rgb_diff=delta.max(2)>0
    failed=(M^R)|(overlap&rgb_diff)
    num=int(union.sum())
    exact=int((overlap&~rgb_diff).sum())
    assert failed.sum()+exact==num
    assert num and overlap.any()
    return dict(union=num,ref_only=int((R&~M).sum()),model_only=int((M&~R).sum()),
                overlap_rgb_diff=int((overlap&rgb_diff).sum()),rgb_diff_union=int((union&rgb_diff).sum()),
                exact=exact,failed=int(failed.sum()),passed=int(not failed.any()),
                iou=round(overlap.sum()/num,8),mae=round(delta[union].mean(),8),
                overlap_mae=round(delta[overlap].mean(),8))

def evaluate(job):
    base,k=job
    src=root/'v9'/'cal'/(k+'.npz')
    geom=base/'out'/(k+'.bin')
    uvfile=base/'out'/(k+'.uv')
    texfile=base/'paint'/(k+'.png')
    paths=[src,geom,uvfile,texfile]
    hashes={p:digest(p) for p in paths}
    with np.load(src,allow_pickle=False) as obj:
        targets=obj['ref'];masks=obj['mask']
    assert targets.shape==(3,960,480,3) and targets.dtype==np.uint8
    assert masks.shape==(3,960,480) and masks.dtype==bool
    with geom.open('rb') as stream:
        n=int(np.fromfile(stream,'i4',1)[0])
        p=np.fromfile(stream,'f4',7*n).reshape(-1,7)
        f=np.fromfile(stream,'i4')
    uv=np.fromfile(uvfile,'f4')
    texture=np.ascontiguousarray(Image.open(texfile).convert('RGB'))
    assert p.shape==(n,7) and np.isfinite(p).all() and np.isfinite(uv).all()
    assert len(f)%3==0 and 0<=f.min()<=f.max()<n and uv.size==2*n and texture.shape==(2048,2048,3)
    low,high=p[:,2].min(),p[:,2].max()
    assert high>low
    scale=899/(high-low)
    y=929-(p[:,2]-low)*scale
    assert np.allclose([y.min(),y.max()],[30,929],atol=.001)
    rows=[]
    for a,(c,s) in enumerate([(1,0),(0,1),(-1,0)]):
        x=240+(p[:,0]*c+p[:,1]*s)*scale
        dx=max(0,int(np.ceil(max(-x.min(),x.max()-479))))+2
        ref=np.pad(targets[a],((0,0),(dx,dx),(0,0)),constant_values=255)
        R=np.pad(masks[a],((0,0),(dx,dx)),constant_values=False)
        h,w=R.shape
        q=p.copy()
        q[:,0]=(x+dx+.5)*S-.5
        q[:,1]=(y+.5)*S-.5
        q[:,2]=p[:,0]*s-p[:,1]*c
        q[:,3]=p[:,3]*c+p[:,4]*s
        q[:,4]=p[:,3]*s-p[:,4]*c
        depth=np.full((h*S,w*S),-10,np.float32)
        color=np.full((h*S,w*S,3),255,np.uint8)
        raster()(q.ctypes.data,f.ctypes.data,len(f)//3,w*S,h*S,depth.ctypes.data,color.ctypes.data,uv.ctypes.data,texture.ctypes.data)
        M=(depth>-5).reshape(h,S,w,S).any((1,3))
        model=np.array(Image.fromarray(color).resize((w,h),Image.Resampling.BOX))
        assert R.sum()>10000 and M.sum()>10000
        rows.append(dict(id=k,angle=a*90,**counts(R,M,ref,model)))
    assert all(digest(p)==hashes[p] for p in paths),'inputs changed during rendering'
    return rows,hashes

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('label')
    parser.add_argument('--frozen',action='store_true')
    parser.add_argument('--workers',type=int,default=3)
    a=parser.parse_args()
    assert a.label.isalnum()
    key='cal'+a.label
    base=here/('frozen'+a.label) if a.frozen else root/'v9'
    cpp=root/'v8'/'src'/'raster.cpp'
    lib=here/'fixed.so'
    if not lib.exists() or cpp.stat().st_mtime>lib.stat().st_mtime:
        subprocess.run(['g++','-O3','-fPIC','-shared',str(cpp),'-o',str(lib)],check=True)
    hashes={p:digest(p) for p in [cpp,lib,Path(__file__).resolve(),here/'check.py']}
    rows=[]
    with ProcessPoolExecutor(max_workers=a.workers) as pool:
        for block,files in pool.map(evaluate,[(base,'%02d'%i) for i in range(16)]):
            rows.extend(block)
            hashes.update(files)
    assert len({(r['id'],r['angle']) for r in rows})==48
    with (here/(key+'.csv')).open('w') as file:
        out=csv.DictWriter(file,fieldnames=list(rows[0]),lineterminator='\n')
        out.writeheader()
        out.writerows(rows)
    with (here/(key+'.sha256')).open('w') as file:
        for path,h in sorted(hashes.items()):print(h,path.relative_to(root),sep='  ',file=file)
    for angle in [0,90,180,None]:
        subset=[r for r in rows if angle is None or r['angle']==angle]
        summary={k:sum(r[k] for r in subset) for k in ['passed','union','ref_only','model_only','overlap_rgb_diff','rgb_diff_union','exact','failed']}
        summary.update({k:np.mean([r[k] for r in subset]).item() for k in ['iou','mae','overlap_mae']})
        print(key,angle,summary)
    if not all(r['passed'] for r in rows):raise SystemExit(1)
if __name__=='__main__':main()

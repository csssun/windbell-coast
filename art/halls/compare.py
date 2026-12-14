"""python compare.py interior-reference.png exterior-reference.png"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
root=Path(__file__).parent
for path,ext in zip(sys.argv[1:3],['','Gate']):
 ref=Image.open(path).convert('RGB')
 w,h=ref.size
 for i,key in enumerate(['Tea','Mill','Stars']):
  bounds=(0,round(i*h/3),w,round((i+1)*h/3)) if not ext else (round(i*w/3),0,round((i+1)*w/3),h)
  render=Image.open(root/(key+ext+'.png')).convert('RGB')
  sample=ref.crop(bounds).resize(render.size,Image.Resampling.LANCZOS)
  delta=np.abs(np.asarray(render,dtype=float)-np.asarray(sample))
  print(key+ext,'MAE %.2f   exact %.5f%%'%(delta.mean(),100*(delta.max(axis=2)==0).mean()))

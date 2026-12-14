"""python measure.py ref0.png ... ref11.png (in the gallery order)."""
import hashlib,json,sys
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).parent
names='霜钟驿 日晷庭 莲灯舫 千鸢舍 熔釉窑 鸣晶厅 云帆社 潮音屋 风笛旅店 竹露茶寮 赤轮粮坊 夜航星馆'.split()
assert len(sys.argv)==13
rows=[]
for i,src in enumerate(sys.argv[1:]):
 im=Image.open(src).convert('RGB')
 w,h=im.size
 for n,view in enumerate(['far','mid','near','cycles'] if i<8 else ['far','mid','near']):
  file=f'game/r{i}-{view}.jpg' if n<3 else f'hall{i}.jpg'
  dst=Image.open(root/file).convert('RGB')
  j=min(n,2)
  ref=im.crop((0,round(j*h/3),w,round((j+1)*h/3))).resize(dst.size,Image.Resampling.LANCZOS)
  delta=np.abs(np.asarray(dst,dtype=float)-np.asarray(ref))
  rows.append(dict(name=names[i],view=view,file=file,reference=hashlib.sha256(Path(src).read_bytes()).hexdigest(),pixels=dst.width*dst.height,exact=int((delta.max(axis=2)==0).sum()),mae=round(float(delta.mean()),3)))
(root/'metrics.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
for k in ['far','mid','near','cycles']:
 v=[r for r in rows if r['view']==k]
 print(k, round(np.mean([r['mae'] for r in v]),2),sum(r['exact'] for r in v),sum(r['pixels'] for r in v))

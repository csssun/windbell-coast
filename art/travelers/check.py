import glob,zipfile,struct,json,numpy as np,os
g=sorted(glob.glob('patch/dist/travelers/*.glb'))
assert len(g)==len(glob.glob('blend/*.blend'))==16
counts=[]
with open('geometry.csv','w') as fp:
 print('slot,triangles,bones,vertices,expressions,bytes',file=fp)
 for i,f in enumerate(g):
  b=open(f,'rb').read()
  assert len(b)==struct.unpack_from('<I',b,8)[0]
  end=20+struct.unpack_from('<I',b,12)[0]
  j=json.loads(b[20:end])
  assert len(j['skins'][0]['joints'])==32
  assert [m['name'] for m in j['meshes']]==['Body','Expression','Hair']
  import io
  from PIL import Image
  assert len(j["images"])==1
  im=j["bufferViews"][j["images"][0]["bufferView"]]
  start=end+8+im.get('byteOffset',0)
  img=Image.open(io.BytesIO(b[start:start+im['byteLength']]))
  assert img.size==(2048,2048)
  img.verify()
  def extract(index):
   a=j['accessors'][index]
   if 'sparse' in a:
    sparse=a['sparse'];idx=sparse['values'];v=j['bufferViews'][idx['bufferView']]
    return np.frombuffer(b,dtype='f',offset=end+8+v.get('byteOffset',0)+idx.get('byteOffset',0),count=sparse['count']*3).reshape(-1,3)
   v=j['bufferViews'][a['bufferView']]
   start=end+8+v.get('byteOffset',0)+a.get('byteOffset',0)
   return np.frombuffer(b,dtype={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']],offset=start,count=a['count']*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]).reshape(a['count'],-1)
  ts=vs=0
  for m in j['meshes']:
   if m['name']=='Expression':assert m['extras']['targetNames']==['Blink','Talk','Joy','Focus']
   for p in m['primitives']:
    a=p['attributes']
    w=extract(a['WEIGHTS_0'])
    assert np.allclose(w.sum(1),1) and w.min()>=0
    assert extract(a['JOINTS_0']).max()<32
    assert np.isfinite(extract(a['POSITION'])).all()
    assert extract(a['COLOR_0']).std()>0
    assert np.isfinite(extract(a["TEXCOORD_0"])).all()
    ind=extract(p['indices'])
    assert ind.max()<len(w)
    ts+=len(ind)//3
    vs+=len(w)
    if m['name']=='Expression':assert len(p['targets'])==4
    for target in p.get('targets',[]):
     arr=extract(target['POSITION'])
     assert np.isfinite(arr).all() and np.abs(arr).max()>.003
  counts.append(ts)
  print(i,ts,32,vs,4,len(b),sep=',',file=fp)
print(min(counts),max(counts),sum(counts))

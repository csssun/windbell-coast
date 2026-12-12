"""Blender background script. Regenerate the head sections used by the renderer.
Run from project root with blender -b -t 6 -P scripts/portrait.py.
The handles are local, monotone Hermite tangents to avoid folds under the chin.
"""
import bpy, json, os
from mathutils import Vector
from mathutils.geometry import interpolate_bezier
names='汐羽 烬川 星弥 凛夜 曜姬 森织 绯樱 玄汀 青萝 流焰 澜歌 晨央 霆霄 砾山 赤翎 幽衡'.split()
# chin height, widths at chin/mandible/gonion/cheekbone/temple, mental projection, lip plane, cheek depth
specs=[
 (14, 19,44,73,112,139,148,112,150,159),
 ( 4, 24,54,87,122,142,149,124,154,160),
 (21, 26,55,88,123,145,146,106,145,160),
 ( 7, 17,43,77,108,132,143,120,151,159),
 (11, 18,40,68,110,141,149,119,154,162),
 (18, 25,48,78,114,134,145,108,147,154),
 (23, 30,61,96,129,148,149,103,146,161),
 ( 5, 25,54,84,116,138,146,128,152,158),
 (19, 16,40,72,115,143,150,106,144,156),
 (13, 29,62,91,125,142,146,122,156,162),
 (16, 19,43,75,106,127,141,105,144,155),
 (10, 32,66,100,128,139,143,115,152,156),
 ( 9, 15,36,66,104,137,146,123,152,159),
 ( 3, 33,68,104,132,145,151,128,158,161),
 (16, 22,50,80,118,145,151,118,153,162),
 ( 8, 21,47,81,114,130,142,113,148,155)]
def sections(spec):
 h,c,a,b,d,e,f,g,p,q=spec
 keys=[(0,h,g-14),(c,h+5,g),(a,h+15,g+12),(b,h+37,p-6),(d,92,p+3),(e,128,q),(f,175,164),(147,248,160),(133,312,139),(103,360,116),(54,380,84),(0,390,16)]
 keys=[Vector((x,y,-z)) for x,y,z in keys]
 def slope(i):
  if i==0:return Vector((c,0,-14))
  if i==len(keys)-1:return keys[i]-keys[i-1]
  a,b=keys[i]-keys[i-1],keys[i+1]-keys[i]
  return Vector([2*l*r/(l+r) if l*r>0 else 0 for l,r in zip(a,b)])
 points=[]
 for i,k in enumerate([7,7,9,11,16,21,13,9,7,6,6]):
  curve=interpolate_bezier(keys[i],keys[i]+slope(i)/3,keys[i+1]-slope(i+1)/3,keys[i+1],k+1)
  points.extend(curve[:-1])
 points.append(keys[-1])
 assert len(points)==113 and all(p.y<q.y for p,q in zip(points,points[1:]))
 return [[round(x,3) for x in p] for p in points]
dest='dist/profiles.js' if os.path.isdir('dist') else 'profiles.js'
with open(dest,'w') as f:
 f.write('// Generated in Blender by scripts/portrait.py. Horizontal face sections, in millimetres.\nexport const profilesMM=[\n')
 for name,spec in zip(names,specs):
  f.write(' // '+name+'\n '+json.dumps(sections(spec),separators=(',',':'))+',\n')
 f.write(']\n')

import bpy,os,sys,numpy as np
def show():
 scene=bpy.context.scene
 atlas=next(a for a in bpy.data.images if a.packed_file and a.size[0]==2048)
 buf=np.zeros(2048*2048*4,'f')
 atlas.pixels.foreach_get(buf);buf=buf.reshape(2048,2048,4)
 for ob in scene.objects:
  if not ob.name.startswith(('Train Crest','Overskirt Crest')):continue
  d=ob.data
  uv=np.zeros((len(d.vertices),2),'f')
  for l in d.loops:uv[l.vertex_index]=d.uv_layers['BrushUV'].data[l.index].uv
  x,y=np.clip(uv*2048,0,2047).astype(int).T
  a=d.color_attributes.get('Studio') or d.color_attributes.new('Studio','BYTE_COLOR','POINT')
  a.data.foreach_set('color',(buf[y,x]).ravel())
  d.color_attributes.active_color=a
  d.color_attributes.render_color_index=0
if __name__=='__main__':
 for k in sys.argv[sys.argv.index('--')+1:]:
  p=os.path.abspath('blend/'+k+'.blend')
  bpy.ops.wm.open_mainfile(filepath=p)
  bpy.context.preferences.filepaths.save_version=0
  show()
  bpy.ops.wm.save_as_mainfile(filepath=p,compress=True)
  bpy.ops.wm.open_mainfile(filepath=p)
  s=bpy.context.scene
  assert len(s.objects['Traveler_'+k].pose.bones)==32
  assert all(n in s.objects["Expression"].data.shape_keys.key_blocks for n in ("Joy","Focus"))
  assert len([o for o in s.objects if o.type=='CAMERA'])==2
  assert s.objects['Train Crest'].data.color_attributes.active_color.name=='Studio'
  assert any(a.packed_file and a.size[0]==2048 for a in bpy.data.images)
  for f,n in [(14,'Blink'),(19,'Talk')]:
   s.frame_set(f)
   assert s.objects['Expression'].data.shape_keys.key_blocks[n].value>.75
  print('OK',k)

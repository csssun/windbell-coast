import bpy,sys,os
for k in sys.argv[sys.argv.index('--')+1:]:
 bpy.ops.wm.open_mainfile(filepath=os.path.abspath('blend/'+k+'.blend'))
 s=bpy.context.scene
 for name in ('Front','Right','Back'):
  ob=s.objects[name+' '+k];assert ob.data.packed_file and ob.hide_render and ob.hide_get()
 assert len(s.objects['Traveler_'+k].data.bones)==32
 for f in [1,14,39,96]:
  s.frame_set(f)
  dg=bpy.context.evaluated_depsgraph_get()
  p=s.objects["Portrait"].evaluated_get(dg)
  assert min(v.co.z for v in p.data.vertices)>1
 assert set(s.objects['Expression'].data.shape_keys.key_blocks.keys())=={'Basis','Blink','Talk','Joy','Focus'}
 print('OK',k)

import bpy,os,sys
from mathutils import Vector
for k in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath('blend/'+k+'.blend'))
    s=bpy.context.scene
    s.frame_set(1)
    s.camera=s.objects['Full']
    s.camera.data.ortho_scale=.367
    s.render.resolution_x=512;s.render.resolution_y=512
    s.cycles.samples=48;s.cycles.max_bounces=3
    s.camera.location=(1.09,-4,1.531)
    s.camera.rotation_euler=(Vector((0,0,1.531))-s.camera.location).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=os.path.abspath('out/actual'+k+'.png')
    bpy.ops.render.render(write_still=True)

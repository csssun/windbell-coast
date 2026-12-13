import bpy,math
from mathutils import Vector
def setup():
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.cycles.samples=48
    s.cycles.use_denoising=False
    s.render.resolution_x=1080
    s.render.resolution_y=1440
    s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'
    s.world.color=(.71,.77,.86)
    group=bpy.data.collections.new('Studio')
    s.collection.children.link(group)
    def make(data,loc,target):
        ob=bpy.data.objects.new(data.name,data)
        group.objects.link(ob)
        ob.location=loc
        ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
        return ob
    for name,loc,power,col in [('Sunset',(-2,-3,4),120,(1,.89,.8)),('Edge',(1,2,3),110,(.75,.85,1))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy=power
        l.color=col
        l.size=3
        make(l,loc,(0,0,1))
    for name,loc,z,width in [('Portrait',(-1,-4,1.68),1.515,.58),('Full',(0,-5,.99),.97,2.14)]:
        cam=bpy.data.cameras.new(name)
        cam.type='ORTHO'
        cam.ortho_scale=width
        s.camera=make(cam,loc,(0,0,z))

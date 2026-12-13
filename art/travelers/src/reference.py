"""Orthographic reference sheets and measured subject anchors (pixels, top left origin)."""
import bpy,os,math
# centre, crown (hair shell excluding ornaments), chin, boots
marks=[(220,44,151,967),(573,22,130,966),(936,45,150,966),(1303,28,134,966),
       (219,35,142,949),(576,25,139,950),(943,43,150,951),(1325,26,138,950),
       (196,51,154,967),(566,36,143,966),(944,45,149,966),(1314,38,145,966),
       (212,36,148,967),(577,27,135,966),(957,42,150,966),(1330,31,138,967)]
def install(c):
    scene=bpy.context.scene
    g=bpy.data.collections.new('Reference • FRONT')
    scene.collection.children.link(g)
    file=['61f28','101ea','8027f','d0ce5'][c.slot//4]
    im=bpy.data.images.load(os.path.abspath('refs/'+file+'.png'))
    im.pack()
    obj=bpy.data.objects.new('Guide %02d • front'%c.slot,None)
    g.objects.link(obj)
    obj.empty_display_type='IMAGE'
    obj.data=im
    x,top,chin,foot=marks[c.slot]
    m=(c.pivot+(c.landmarks[0]-1460)*c.headscale/1000)/(foot-chin)
    obj.empty_display_size=1536*m
    obj.location=((768-x)*m,.56,(foot-512)*m)
    obj.rotation_euler[0]=math.pi/2
    obj.empty_image_depth='BACK'
    obj.use_empty_image_alpha=True
    obj.color[3]=.53
    obj.hide_render=True
    obj.hide_select=True
    obj.show_empty_image_perspective=False
    obj['guide_px']=list(marks[c.slot])
    obj.hide_set(True)
    return obj

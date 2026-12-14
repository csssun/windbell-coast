import sys,os,importlib
for folder in ["blend","out","patch/dist/travelers"]:os.makedirs(folder,exist_ok=True)
sys.path.insert(0,os.path.abspath('src'))
from core import *
import rig,render,numpy as np
from pathlib import Path
def build(i):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    objects.clear()
    c=profile(i)
    key='%02d'%i
    scene=bpy.context.scene
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Sky')
    scene.world.color=(.6,.64,.72)
    chunks={}
    for m in ['face','dress','limbs','hair']:
        first=len(objects)
        importlib.import_module(m).build(c)
        chunks[m]=objects[first:]
    import pigment; pigment.color(c,chunks)
    import ink; ink.assign(c,chunks)
    render.draw([o for o in chunks["face"] if o.name.split(".")[0] not in ("Chain","Stud","Drop","Halo","Pearl","Satellite","Tassel")],key+"_sculpt")
    with open("out/"+key+".txt","w") as fp:print(*c.landmarks,*c.faceinfo[:5],c.headscale,file=fp)
    import expressions; expression=expressions.build(c,chunks)
    arm=rig.bind(c,objects)
    import reference; reference.fit(c,objects,arm)
    import enamel; enamel.apply(c,chunks)
    rig.demo(arm)
    scene.frame_set(1)
    for label in ("Joy","Focus"):
        block=expression.data.shape_keys.key_blocks[label]
        block.value=1
        render.draw(chunks['face']+[expression]+chunks['hair']+chunks['dress'],key+"_"+label,bpy.context.evaluated_depsgraph_get())
        block.value=0
    for frame in (([1,14,39,96]) if os.path.exists("raster.so") else []):
        scene.frame_set(frame)
        render.draw(objects,key+('_'+str(frame) if frame!=1 else ''),bpy.context.evaluated_depsgraph_get())
    scene.frame_set(1)
    for m,obs in chunks.items():
        group=bpy.data.collections.new(m.title())
        scene.collection.children.link(group)
        for ob in obs:
            group.objects.link(ob)
            scene.collection.objects.unlink(ob)
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            sp=a.spaces.active
            sp.overlay.show_overlays=False
            sp.shading.color_type='VERTEX'
            sp.shading.light='STUDIO'
            sp.region_3d.view_location=(0,0,.95)
            sp.region_3d.view_distance=3.05
            sp.region_3d.view_rotation=(.707107,.707107,0,0)
            sp.region_3d.view_perspective='ORTHO'
    bpy.context.preferences.filepaths.save_version=0
    import studio;studio.setup()
    import reference; guide=reference.install(c)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('blend/'+key+'.blend'),compress=True)
    for o in guide:bpy.data.objects.remove(o,do_unlink=True)
    arm.animation_data_clear()
    expression.data.shape_keys.animation_data_clear()
    for block in expression.data.shape_keys.key_blocks:block.value=0
    mat=bpy.data.materials.new('Satin')
    mat.diffuse_color=(1,1,1,1)
    mat.roughness=.76
    ink.export_material(c,mat)
    expression.data.materials.clear()
    expression.data.materials.append(mat)
    for p in expression.data.polygons:p.material_index=0
    for title,obs in [('Hair',chunks['hair']),('Body',chunks['face']+chunks['dress']+chunks['limbs'])]:
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs:
            o.select_set(True)
            d=o.data
            d.materials[0]=mat
        base=obs[0]
        bpy.context.view_layer.objects.active=base
        bpy.ops.object.join()
        base.name=title
        base.data.name=title
    bpy.ops.export_scene.gltf(filepath=os.path.abspath('patch/dist/travelers/'+key+'.glb'),export_animations=False,export_image_format="AUTO",export_vertex_color='ACTIVE',export_attributes=False)
for i in sys.argv[sys.argv.index('--')+1:]:build(int(i))

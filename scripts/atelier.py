"""From project root: node scripts/cast.mjs && blender -b -t 6 -P scripts/atelier.py
The same sampled Blender sections drive the editable meshes and the game's rest pose.
"""
import bpy, json, numpy as np, math, os
from mathutils import Matrix, Vector
from mathutils.geometry import interpolate_bezier
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
names='汐羽 烬川 星弥 凛夜 曜姬 森织 绯樱 玄汀 青萝 流焰 澜歌 晨央 霆霄 砾山 赤翎 幽衡'.split()
# Local height (mm), lateral and sagittal change (%) at each section.
controls={
 'face':[(10,-8,0),(35,-6,0),(80,-3,0),(116,1,0),(162,0,0),(210,-1,0),(300,0,0)],
 'lips':[(-12,-9,-3),(0,0,1),(12,-6,-2)],
 'head':[(-950,5,4),(-200,3,2),(70,2,1),(160,1,0),(310,2,2),(420,0,0)],
 'coat':[(963,0,0),(1040,1,1),(1100,-5,-3),(1170,-2,1),(1240,2,2),(1310,1,0),(1370,3,0),(1410,0,0)],
 'skirt':[(200,7,6),(690,4,4),(810,2,3),(915,0,0),(1010,0,0)],
 'tails':[(0,8,3),(540,4,2),(900,2,1),(1100,0,0),(1400,0,0)],
 'sleeve':[(-299,0,0),(-235,-3,-2),(-159,3,5),(-92,1,2),(-30,5,4),(35,3,2),(56,0,0)],
 'gauntlet':[(-270,0,0),(-224,-5,-4),(-154,0,1),(-81,5,4),(-30,1,2),(10,0,0)],
 'palm':[(-105,-6,-2),(-72,0,1),(-50,-3,1),(-18,-4,-3),(10,0,0)],
 'fingers':[(-84,-6,-2),(-60,-4,-1),(-33,2,0),(-15,-2,0),(0,0,0)],
 'thigh':[(-420,0,0),(-360,-3,-2),(-305,1,3),(-220,3,5),(-120,2,2),(-40,0,0),(40,0,0)],
 'calf':[(-385,0,0),(-315,-5,-3),(-235,-4,-1),(-151,2,4),(-105,4,5),(-48,-2,-1),(0,0,0)],
 'boot':[(-93,1,1),(-69,3,2),(-42,-2,0),(-20,-4,-1),(0,0,0)]}
guides=bpy.data.collections.new('Section guides • mm / %')
scene.collection.children.link(guides)
guides.hide_render=guides.hide_viewport=True
samples={}
for tag,rows in controls.items():
    curve=bpy.data.curves.new(tag,'CURVE')
    curve.dimensions='3D'
    ob=bpy.data.objects.new(tag+' • profile',curve)
    guides.objects.link(ob)
    spline=curve.splines.new('BEZIER')
    spline.bezier_points.add(len(rows)-1)
    pts=spline.bezier_points
    for i,(h,x,z) in enumerate(rows):
        p=pts[i]
        p.co=(h,x,z)
        p.handle_left_type=p.handle_right_type='FREE'
        p.handle_left=(h-(h-rows[max(i-1,0)][0])/3,x,z)
        p.handle_right=(h+(rows[min(i+1,len(rows)-1)][0]-h)/3,x,z)
    data=[]
    for a,b in zip(pts,list(pts)[1:]):
        data.extend(interpolate_bezier(a.co,a.handle_right,b.handle_left,b.co,13)[:-1])
    data.append(pts[-1].co)
    samples[tag]=np.round(np.array(data),4).tolist()
strength=[.92,1.17,.79,1.04,1.12,.82,.88,1.19,.77,1.02,.95,.87,1.14,1.24,.97,1.06]
with open('dist/atelier.js','w') as out:
    out.write('// Blender section bake. Regenerate with scripts/atelier.py.\nconst sections='+json.dumps(samples,separators=(',',':'))+'\n')
    out.write('const strength='+json.dumps(strength)+'''
export function refine(points,tag,slot){
 const rows=sections[['iris','eyelid','features'].includes(tag)?'face':tag]
 const gain=strength[slot]*.01
 for(let i=0;i<points.length;i+=3){
   const y=points[i+1]*1000
   let lo=0,hi=rows.length-1
   while(hi-lo>1){
     const mid=(lo+hi)>>1
     if(rows[mid][0]<y)lo=mid
     else hi=mid
   }
   const a=rows[lo],b=rows[hi],f=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])))
   points[i]*=1+gain*(a[1]+f*(b[1]-a[1]))
   points[i+2]*=1+gain*(a[2]+f*(b[2]-a[2]))
 }
}
''')
mat=bpy.data.materials.new('Silk • vertex pigment')
mat.use_nodes=True
nodes=mat.node_tree.nodes
v=nodes.new('ShaderNodeVertexColor')
v.layer_name='Pigment'
v.location=(-540,200)
shader=nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.63
mat.node_tree.links.new(v.outputs[0],shader.inputs['Base Color'])
for slot,name in enumerate(names):
    prefix='%02d '%(slot+1)+name
    coll=bpy.data.collections.new(prefix)
    scene.collection.children.link(coll)
    objects=[]
    for item in json.load(open('cast/%d.json'%slot)):
        tag=item['name']
        me=None
        if 'path' in item:
            n=item['count']
            data=np.fromfile(item['path'],dtype=np.float32)
            p=data[:n].reshape(-1,3)
            col=data[n:2*n].reshape(-1,3)
            idx=data[2*n:].view(np.int32)
            h,x,z=np.array(samples.get(tag,samples['face'])).T
            for axis,scale in [(0,x),(2,z)]:
                p[:,axis]*=1+strength[slot]*.01*np.interp(p[:,1]*1000,h,scale)
            me=bpy.data.meshes.new(prefix+' '+tag)
            me.vertices.add(len(p))
            me.vertices.foreach_set('co',p.ravel())
            me.loops.add(len(idx))
            me.loops.foreach_set('vertex_index',idx)
            me.polygons.add(len(idx)//3)
            me.polygons.foreach_set('loop_start',np.arange(0,len(idx),3,dtype=np.int32))
            me.polygons.foreach_set('use_smooth',np.ones(len(idx)//3,dtype=bool))
            me.update(calc_edges=True)
            pigment=me.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
            pigment.data.foreach_set('color',np.column_stack((col,np.ones(len(p),np.float32))).ravel())
            me.materials.append(mat)
        obj=bpy.data.objects.new(prefix+' '+tag,me)
        coll.objects.link(obj)
        objects.append(obj)
        # Mouth interior only appears while speaking in the game.
        if tag=='lips':
            obj.hide_render=obj.hide_viewport=True
        if me is None:
            obj.empty_display_type='PLAIN_AXES'
            obj.empty_display_size=.025
            obj.hide_render=True
        M=Matrix(np.array(item['matrix']).reshape(4,4).T)
        if item['parent']>=0:
            obj.parent=objects[item['parent']]
        else:
            M=Matrix.Translation(((slot%4-1.5)*1.22,-(slot//4)*1.4,0)) @ Matrix.Rotation(math.pi/2,4,'X') @ Matrix.Rotation(math.pi,4,'Y') @ M
        obj.matrix_local=M
    print(prefix,flush=True)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='VERTEX'
        area.spaces.active.overlay.show_overlays=False
        area.spaces.active.region_3d.view_location=(0,-2.1,1)
        area.spaces.active.region_3d.view_distance=7
scene.world=bpy.data.worlds.new('Daylight')
scene.world.color=(.45,.5,.63)
shader.inputs['Emission Strength'].default_value=.28
mat.node_tree.links.new(v.outputs[0],shader.inputs['Emission Color'])
scene.view_settings.view_transform='Standard'
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Windbell-16.blend'),compress=True)

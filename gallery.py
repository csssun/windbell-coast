"""blender -b ../VoyageSources.blend -P gallery.py -- 24 1104"""
import bpy,os,sys,math
from mathutils import Vector
root=os.path.dirname(os.path.realpath(__file__))
out=root+'/art/voyage'
os.makedirs(out,exist_ok=True)
args=sys.argv[sys.argv.index('--')+1:]
samples,width=map(int,args[:2])
scene=bpy.context.scene
scene.render.use_stamp_filename=False
scene.render.engine='CYCLES'
scene.cycles.samples=samples
scene.cycles.use_denoising=False
scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=1
scene.cycles.sample_clamp_indirect=1.65
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.037
scene.render.resolution_x=width
scene.render.resolution_y=width//3
scene.view_settings.view_transform='AgX';scene.view_settings.exposure=-.23
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('Frost blue')
scene.world.color=(.61,.75,.99)
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=95
objects=bpy.data.objects
names=['Bells','Solstice','Lotus','Kites','Glaze','Chimes','Sails','Shells']
mat=objects['Kites'].data.materials[0]
mat.cycles.emission_sampling="NONE"
scene.cycles.use_light_tree=False
tree=mat.node_tree
def node(t):return tree.nodes.new('ShaderNode'+t)
def link(a,b):tree.links.new(a,b)
base=tree.nodes.get('Principled BSDF')
color=base.inputs['Base Color'].links[0].from_socket
noise=node('TexNoise');noise.inputs['Scale'].default_value=7;noise.inputs['Detail'].default_value=5
coord=node('TexCoord')
link(coord.outputs['Object'],noise.inputs[0])
bump=node('Bump');bump.inputs['Strength'].default_value=.31;bump.inputs['Distance'].default_value=.042
link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],base.inputs['Normal'])
mix=node('MixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.43
link(color,mix.inputs[1]);link(noise.outputs[0],mix.inputs[2]);link(mix.outputs[0],base.inputs['Base Color'])
def mask(rgb,radius):
 d=node('VectorMath');d.operation='DISTANCE';link(color,d.inputs[0]);d.inputs[1].default_value=rgb
 q=node('Math');q.operation='LESS_THAN';link(d.outputs[1],q.inputs[0]);q.inputs[1].default_value=radius
 return q.outputs[0]
def op(kind,a,b):
 n=node('Math');n.operation=kind;link(a,n.inputs[0])
 if isinstance(b,float):n.inputs[1].default_value=b
 else:link(b,n.inputs[1])
 return n.outputs[0]
metal=mask((.855,.49,.105),.146)
link(op('MULTIPLY',metal,.83),base.inputs['Metallic'])
link(op('ADD',op('MULTIPLY',metal,-.19),.47),base.inputs['Roughness'])
link(color,base.inputs['Emission Color'])
link(op('ADD',op('MULTIPLY',mask((1,.82,.3),.084),3.6),op('MULTIPLY',mask((.48,.79,1),.31),1.55)),base.inputs['Emission Strength'])
scene.use_nodes=True
ct=scene.node_tree
ct.nodes.clear()
r=ct.nodes.new('CompositorNodeRLayers');g=ct.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.size=7;g.threshold=1.5
comp=ct.nodes.new('CompositorNodeComposite')
blur=ct.nodes.new("CompositorNodeBilateralblur");blur.iterations=3;blur.sigma_color=.31;blur.sigma_space=2.5;ct.links.new(r.outputs[0],blur.inputs[0]);ct.links.new(r.outputs[0],blur.inputs[1]);ct.links.new(blur.outputs[0],g.inputs[0]);ct.links.new(g.outputs[0],comp.inputs[0])
def aim(obj,at):
 obj.rotation_euler=(Vector(at)-obj.location).to_track_quat('-Z','Y').to_euler()
def point(pos,power,rgb,size,target=None):
 bpy.ops.object.light_add(type='AREA' if target else 'POINT',location=pos)
 obj=bpy.context.object;obj.data.energy=power;obj.data.color=rgb
 if target:obj.data.shape='DISK';obj.data.size=size;aim(obj,target)
 else:obj.data.shadow_soft_size=size
 return obj
# Space out the editable assets. Front structures, forecourts and exhibit
# stations retain their spatial relationship in the master file.
for j in range(6):objects['Annex'+str(j)].location=(17*j,36,0)
for i,n in enumerate(names):
 objects[n].location=(17*i,0,0)
 for part in ['Front','Garden','Station']:
  objects[part+str(i)].location=(17*i-(4 if part=='Station' else 0),18-(6 if part=='Station' else 0),0)
bpy.ops.object.camera_add()
cam=bpy.context.object;scene.camera=cam
lights=[]
for i,name in enumerate(names):
 if len(args)>2 and str(i) not in args[2:]:continue
 for l in lights:bpy.data.objects.remove(l,do_unlink=True)
 x=i*17
 cam.location=(x,-4.96,1.52);aim(cam,(x,3.15,1.68));cam.data.lens=18.8
 for o in scene.objects:
  if o.type=='MESH':o.hide_render=o.name!=name
 lights=[point((x-2.8,-.7,4.9),420,(1,.73,.41),3.2,(x,2,0)),point((x+3.8,1,3.8),345,(.52,.78,1),2.16,(x,3,1.2)),point((x,1.96,4.8),425,(1,.84,.57),1.65,(x,3.87,1.3)),point((x,-2.7,3.1),210,(1,.84,.73),3.3,(x,2,1))]
 for s in [-1,1]:
  lights.append(point((x+2.45*s,3.5,1.5),86,(1,.5,.13),.45))
  lights.append(point((x+3.65*s,-1.72,2.26),85,(1,.61,.29),.51))
 scene.render.filepath=out+'/hall%d.jpg'%i
 bpy.ops.render.render(write_still=True)
if len(args)==2:
 scene.render.filepath='//renders/hall7.jpg'
 for o in scene.objects:
  if o.type=='MESH':o.hide_render=False
 bpy.ops.wm.save_as_mainfile(filepath=out+'/Voyage.blend',compress=True)

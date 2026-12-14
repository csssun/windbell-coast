import bpy,os,sys,numpy as np
for k in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath('blend/'+k+'.blend'))
    scene=bpy.context.scene
    for frame in [1,14,39,96]:
        scene.frame_set(frame)
        dg=bpy.context.evaluated_depsgraph_get()
        low,high=np.ones(3)*np.inf,np.ones(3)*-np.inf
        for obj in scene.objects:
            if obj.type!='MESH':continue
            data=obj.evaluated_get(dg).data
            p=np.empty((len(data.vertices),3),'f')
            data.vertices.foreach_get('co',p.ravel())
            assert np.isfinite(p).all(),(k,frame,obj.name)
            low=np.minimum(low,p.min(0));high=np.maximum(high,p.max(0))
        assert np.all(high-low<3),(k,frame)
        print('POSE',k,frame,low.round(3),high.round(3))

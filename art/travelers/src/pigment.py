from core import *
import numpy as np
def rgb(c):return np.array([(c>>s)&255 for s in [16,8,0]],'f')
def color(c,chunks):
    for group,obs in chunks.items():
        for o in obs:
            data=o.data
            p=np.empty((len(data.vertices),3),'f')
            data.vertices.foreach_get('co',p.ravel())
            x,y,z=p.T
            mat=data.materials[0]
            base=int(mat.name[:6],16)
            name=o.name.split('.')[0]
            tone=rgb(base)
            val=np.tile(tone,(len(x),1))
            def blend(color,w):
                val[:]+=(rgb(color)-val)*np.clip(w,0,1)[:,None]
            def hit(t,w):return np.exp(-np.square(t/w))
            if group=='face':
                if name=='Portrait':
                    front=np.clip(-y*15,0,1)
                    # Soft contours in sculpt coordinates, anchored to each traveller.
                    chin,_,_,nz,mz=np.array(c.landmarks)*.001
                    sep,wide,ez,rise,op=np.array(c.faceinfo[:5])*.001
                    a=abs(x)
                    shade=0x532463 if c.slot==12 else (0x8d4434 if c.male else 0xb14653)
                    blend(shade,.235*hit(a-sep,.045)*hit(z-ez-.005,.025)*front)
                    if c.softness:
                        blend(0xffefd9,.44*c.softness*hit(x,.034)*hit(z-nz,.055)*front)
                    blend(shade,(1-c.softness*.63)*(.104*hit(a-.011,.008)*hit(z-nz-.009,.018)
                            +.19*hit(x-.003,.012)*hit(z-nz+.006,.005))*front)
                    blend(0xfff4dd,.31*hit(x+.003,.004)*hit(z-nz-.008,.015)*front)
                    blend(shade,(1-c.softness*.64)*(.16*hit(x,.023)*hit(z-mz,.007)
                            +.084*hit(x,.015)*hit(z-mz+.010,.004))*front)
                    if c.slot in (7,8,10,11):
                        # Warm bounce light down the plane of the muzzle.
                        blend(0xfff3e0,.54*hit(x,.03)*hit(z-(nz+mz)*.5,.036)*front)
                    blend(shade,.22*hit(z-chin,.013))
                    blend(shade,(.25*hit(a-.090,.023)*hit(z-1.571,.068)+.18*hit(z-1.632,.027))*front)
                if name in ['Iris','Limbus']:
                    blend(0x291328,.24*hit(z-z.max(),.012))
            if group=='hair':
                blend(c.dark,.3*hit(z-1.545,.095)+.17*hit(z-1.79,.031))
                blend(mix(c.gem,0xffffff,.58),.23*hit(z-1.711+.026*np.sin(x*14),.026))
                blend(c.gem,.4*np.clip((1.48-z)*2.6,0,1))
            if group in ['face','hair']:
                # Width and depth independent of the vertical anchor. Long locks
                # return to their original garment clearance as they reach the chest.
                scale=[.572,.548,.602,.563,.554,.586,.590,.550,.587,.556,.551,.572,.563,.551,.574,.565][c.slot]
                c.headscale=scale
                c.width=1.055*scale*[.946,.940,.94,.948,.935,.953,.938,.940,.935,.951,.948,.938,.935,.969,.94,.947][c.slot]
                c.depth=scale*1.07
                c.pivot=1.449 if c.male else 1.445
                lower=np.clip((1.49-z)/.22,0,1) if group=='hair' else 0
                lower=lower*lower*(3-2*lower)
                x*=c.width+(.89-c.width)*lower
                y*=c.depth+(1.06-c.depth)*lower
                z[:]=c.pivot+(z-1.46)*(scale+(.93-scale)*lower)
            elif group=='dress' and name=='Throat':
                edge=1.423+.51*abs(x)-.21*y
                shade=0x422766 if c.slot==12 else 0x934642
                blend(shade,.17*hit(z-1.426,.049)+.36*np.clip((z-edge+.014)/.011,0,1))
            elif base==c.skin:
                blend(0xd47576,.19*(hit(z-.484,.045)+hit(z-1.05,.047)+hit(z-.74,.035)))
            elif base in [c.gold,0xc7def4,0xddeaff] or 'gold' in name.lower():
                blend(0xfff1ce,.43*(.5+.5*np.sin(35*z+21*x+13*y)))
                blend(0x71404c,.29*(.5+.5*np.cos(32*z-7*x+21*y)))
            elif group in ('dress','limbs'):
                blend(c.dark,.29*hit(z-.94,.105)+.17*hit(z-1.135,.064)+.15*hit(z-.5,.1))
                blend(c.gem,.32*hit(z-.45,.18)*np.clip(y*6,0,1)+.11*hit(z-1.29,.042)+.14*hit(z-.723,.082))
                if name in ['Iridescent train','Fan pleat','Bias silk','Petal flounce','Trailing silk']:
                    blend(c.gem,.20*(.5+.5*np.cos(np.arctan2(x,-y)*9+z*5)))
                    blend(c.dark,.25*hit(z-.87,.073))
            if group=='dress' and not c.male:
                x*=1-.064*hit(z-1.027,.15)
                y*=1-.055*hit(z-1.024,.12)
            if group=='limbs' and not c.male:
                x*=1-.07*hit(z-.49,.39)
            data.vertices.foreach_set('co',p.ravel())
            attr=data.color_attributes.new('Color','BYTE_COLOR','POINT')
            rgba=np.ones((len(p),4),'f')
            rgba[:,:3]=val/255
            attr.data.foreach_set('color_srgb',rgba.ravel())
            if not mat.use_nodes:
                mat.use_nodes=True
                tree=mat.node_tree
                a=tree.nodes.new('ShaderNodeVertexColor')
                a.layer_name='Color'
                a.location=(-500,150)
                bs=tree.nodes.get('Principled BSDF')
                tree.links.new(a.outputs[0],bs.inputs['Base Color'])
                bs.inputs['Roughness'].default_value=.34 if base==c.gold else .69
                bs.inputs['Metallic'].default_value=.51 if base==c.gold else 0
                bs.inputs['Specular IOR Level'].default_value=.16
            data.update()

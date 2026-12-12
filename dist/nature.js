import * as T from 'three'

// All plant parts are modeled in solid world space, with a common wind field.
export function flora(scene,height,trees,rocks,grass){
    let seed = 90817
    function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
    const clock={value:0},ta=Math.PI*2,V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c)
    const up=V(0,1,0),polar=(a,r=1,y=0)=>V(r*Math.cos(a),y,r*Math.sin(a))
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    mat.onBeforeCompile=s=>{
        s.uniforms.uWindTime=clock
        s.vertexShader='uniform float uWindTime; attribute float bend;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            vec3 transformed=position;
            if (bend>0.) {
                vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
                float phase=.69*p.x+.48*p.z-2.42*uWindTime;
                float wind=0.43+0.48*sin(phase)+.18*sin(phase*2.5+p.y*4.)+.1*sin(phase*4.+p.z*2.1);
                vec3 delta=vec3(wind, -wind*wind*.13,.25*wind+.17*cos(phase-.65*uWindTime));
                transformed+=(delta*mat3(instanceMatrix)) * bend;
                vColor.rgb*=1.+.055*wind;
            }
        `)
        s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
    }
    const tmp=new T.Object3D()
    let pos=[],norm=[],col=[],flex=[],idx=[]
    function vert(p,c,n=up,w=0){
        pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);col.push(c.r,c.g,c.b);return flex.push(w)-1
    }
    function tri(a,b,c){idx.push(a,b,c)}
    function quad(a,b,c,d){idx.push(a,b,c,c,d,a)}
    function batch(rows,name,shadow,variation=.15){
        if(rows.length){
            const g=new T.BufferGeometry()
            for(const [key,data] of [['position',pos],['normal',norm],['color',col],['bend',flex]])
                g.setAttribute(key,new T.Float32BufferAttribute(data,key==='bend'?1:3))
            g.setIndex(idx)
            const mesh=new T.InstancedMesh(g,mat,rows.length)
            mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true
            mesh.userData.cpuDistance=({Stone:84,Wildflower:30,Brush:44,Grass:22,Wind:75})[name.split(" ")[0]];mesh.userData.cpuShadow=shadow
            rows.forEach(([x,z,size],i)=>{
                tmp.position.set(x,height(x,z),z)
                tmp.scale.set(size,size*rnd(1-variation,1+variation),size)
                tmp.rotation.y=rnd(0,ta);tmp.updateMatrix()
                mesh.setMatrixAt(i,tmp.matrix)
                mesh.setColorAt(i,C(0xffffff).setRGB(rnd(.8,1.14),rnd(.86,1.05),rnd(.78,1.18)))
            })
            scene.add(mesh)
        }
        pos=[];norm=[];col=[];flex=[];idx=[]
    }
    // Branched trunks flare into the soil. Bark highlights run from root to crown.
    function branch(pts,radii,colors,n=7){
        const offset=flex.length, bands=Array.from({length:n},()=>rnd(.6,1.2))
        let axis=V(1,0,0)
        pts.forEach((p,j)=>{
            const d=pts[Math.min(pts.length-1,j+1)].clone().sub(pts[Math.max(j-1,0)]).normalize()
            const o=d.clone().cross(axis).normalize();axis=o.clone().cross(d)
            for(let i=0;i<n;i++){
                const a=ta*i/n,normal=axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(o,Math.sin(a))
                const c=C(colors[j]).multiplyScalar(bands[i])
                const k=vert(p.clone().addScaledVector(normal,radii[j]),c,normal)
                if(j){const l=offset+j*n+(i+1)%n;quad(k,l,l-n,k-n)}
            }
        })
    }
    const orb=new T.IcosahedronGeometry(1,1).attributes.position
    const palettes=[
        [0x236752,0x75b63c,0xdef56b],[0x9f4827,0xf99a30,0xffdf57],
        [0x183e42,0x2c8060,0xa9d465],[0x994567,0xf48ab1,0xffdaca],
        [0x155849,0x56a538,0xbadb4a]]
    function crown(origin,rx,ry,type,tint,leaves){
        const [lo,mid,hi]=palettes[type].map(C),breeze=type===4?.038:.105
        function shade(d){
            const h=T.MathUtils.clamp(.43+d.y*.38+origin.y*(type===4?.2:.02),0,1)
            return (h<.55?lo.clone().lerp(mid,h/.55):mid.clone().lerp(hi,(h-.55)/.45)).multiplyScalar(tint)
        }
        function point(d){
            const p=V(rx*d.x,ry*d.y,rx*d.z)
            return p.multiplyScalar(1+.096*Math.cos(7*d.x+5*d.z+12*d.y)+.1*Math.sin(5*d.z-13*d.x)).add(origin)
        }
        const ids=new Map()
        for(let i=0;i<orb.count;i++){
            const d=V().fromBufferAttribute(orb,i),key=d.toArray().join()
            if(!ids.has(key))ids.set(key,vert(point(d),shade(d).multiplyScalar(rnd(.72,1.13)),d.clone().addScaledVector(up,.72).normalize(),breeze))
            idx.push(ids.get(key))
        }
        // Little sprays at the edges break up the silhouette.
        for(let i=0;i<leaves;i++){
            const a=rnd(0,ta),y=rnd(-.93,1),r=Math.sqrt(1-y*y),d=polar(a,r,y)
            const p=point(d).lerp(origin,.121),normal=d.clone().addScaledVector(up,1.48).normalize()
            for(let j=-1;j<=1;j++){
                const ang=a+j*.82,size=rx*rnd(.24,.455),s=polar(ang+1.57,.44*size)
                const q=polar(ang,size,size*rnd(-.51,.38)+d.y*ry*.26).add(p),m=q.clone().lerp(p,.6)
                const c=shade(d).multiplyScalar(rnd(.71,1.58))
                quad(vert(p,c.clone().multiplyScalar(.72),normal,breeze),vert(m.clone().add(s),c,normal,breeze),vert(q,c.clone().lerp(hi,.34),normal,breeze*1.45),vert(m.sub(s),c,normal,breeze))
            }
        }
    }
    for(let type=0;type<4;type++){
        const pine=type===2, bark=pine?0x745244:0x89543b
        const base=V(.16,1.25,-.06),fork=V(-.05,2.65,.14)
        branch([V(0,-.6,0),V(),base,fork,V(.24,4.2,.35),V(.14,pine?7:6,0)],[.59,.49,.305,.24,.17,.04],[0x392c30,0x583e32,bark,bark,0x654032,bark],13)
        for(let i=0;i<6;i++){
            const a=i*ta/6
            branch([polar(a,1,-.27),polar(a,.44,.12),base],[.075,.19,.14],[0x3e3029,0x583e32,bark],5)
        }
        if(pine){
            for(let i=0;i<8;i++){
                const rad=1.67-i*.165,y=2.18+i*.68
                const start=flex.length
                for(let j=0;j<25;j++){
                    const a=ta*j/25,r=rad*rnd(.78,1.16),n=polar(a,.75,.68)
                    vert(polar(a,r*(i===7?0:.22),y+1.23),C(0x27745c),n,.061)
                    vert(polar(a,r*.76,y+.33),C(0x429564),n,.085)
                    vert(polar(a,r,y+rnd(-.55,.12)),C(0x65ac65),n,.129)
                    vert(polar(a,.13,y),C(0x123936),n,.018)
                    const k=start+j*13,l=start+(j+1)%25*13
                    for(let s=0;s<3;s++)quad(k+s,l+s,l+s+1,k+s+1)
                    for(let h=0;h<3;h++){
                        const az=a+h*.09,p=polar(az,r*.69,y+.53),q=polar(az,r*1.15,y-rnd(.1,.77))
                        const e=polar(az+1.57,.1)
                        tri(vert(p.clone().add(e),C(0x236747),n,.061),vert(q,C(0x9cca64),n,.16),vert(p.sub(e),C(0x419864),n,.061))
                    }
                }
            }
        }else{
            for(let i=0;i<8;i++){
                const a=i*2.4,r=rnd(1.35,2.08),y=3.62+i*.28+rnd(-.17,.22),p=polar(a,r,y)
                const elbow=polar(a+.31,r*.64,y-1.06)
                branch([i<3?base:fork,elbow,p],[.158,.104,.033],[bark,0x603c37,bark])
                const q=elbow.clone().add(polar(a+.96,.94,.92))
                branch([elbow,q],[.078,.025],[0x603c37,bark],5)
                crown(p,rnd(.97,1.38),rnd(.76,1.1),type,.58+i*.044,34)
                if(i%2===0)crown(q,.89,.71,type,.70+i*.037,23)
            }
            crown(V(.23,6,0),1.6,1.14,type,.93,54)
        }
        batch(trees.filter(t=>(t[3]??0)===type),'Wind canopy '+type,true,.093)
    }
    function stone(origin,r,h){
        const pts=[],off=rnd(-.17,.17)
        for(let j=0;j<9;j++){
            const a=j*ta/9,rad=r*rnd(.78,1.05)
            pts.push([polar(a,rad*.86,-h*.55),polar(a,rad,h*rnd(.04,.22)),polar(a,rad*rnd(.63,.87),h*rnd(.58,.86)),polar(a,rad*.51,h*(1+off*Math.cos(a)))].map(v=>v.add(origin)))
        }
        const colors=[0x4b4e55,0x86858a,0xb4a997,off>.01?0x91a350:0xd3c8b3].map(C)
        for(let j=0;j<pts.length;j++){
            const p=pts[j],q=pts[(j+1)%pts.length]
            for(let k=0;k<3;k++){
                const n=p[k+1].clone().sub(p[k]).cross(q[k].clone().sub(p[k])).normalize()
                const shade=rnd(.8,1.08),b=colors[k].clone().multiplyScalar(shade),c=colors[k+1].clone().multiplyScalar(shade)
                quad(vert(p[k],b,n),vert(q[k],b,n),vert(q[k+1],c,n),vert(p[k+1],c,n))
            }
            tri(vert(p[3],colors[3]),vert(q[3],colors[3]),vert(origin.clone().addScaledVector(up,h),colors[3]))
        }
    }
    for(let i=0;i<3;i++){
        stone(V(),1,.71+i*.29)
        stone(V(.47,0,.6),.42,.44)
        stone(V(-.31,0,.89),.18,.164)
        batch(rocks.filter((_,j)=>j%3===i),'Stone '+i,true,.26)
    }
    for(let i=0;i<3;i++)crown(polar(2.1*i,.24,.27+i*.08),rnd(.36,.52),rnd(.32,.51),4,.92,28)
    batch(grass.filter(([x,z])=>rnd()<.013&&Math.hypot(x-2.1,z-32.6)>2.35),'Brush',true,.34)
    for(let i=0;i<10;i++){
        const a=i*2.4,p=polar(a,rnd(.04,.32),-.063),len=rnd(.19,.395)
        const q=p.clone().add(polar(a,len*rnd(.16,.73),len))
        const m=q.clone().lerp(p,.42).addScaledVector(up,.049),w=polar(a+1.57,rnd(.019,.037)),n=polar(a,.44,.9)
        const c=C(0x82bd41).lerp(C(0xabc953),rnd()),tip=C(0xe2ef63).lerp(C(0x9bda5b),rnd())
        const b=vert(m.clone().add(w),c,n,.034),d=vert(m.clone().sub(w),c,n,.034)
        quad(vert(p.clone().add(w),C(0x448836),n),b,d,vert(p.clone().sub(w),C(0x488c34),n))
        tri(b,vert(q,tip,n,.125),d)
    }
    batch(grass,'Grass',false,.35)
    // Meadows are seeded in bands, so species appear in irregular drifts.
    const flowers=[[],[],[],[]]
    for(const [x,z,s] of grass){
        const wave=Math.sin(x*.69+Math.cos(z))+Math.cos(z*.8)+Math.sin(z*.3+x*.3)
        if(rnd()<(wave>1.12?.43:.062)){
            const species=Math.floor(2+1.16*Math.cos(x*.45)+.8*Math.sin(.71*z))
            flowers[species].push([x,z,s*rnd(.9,1.38)])
        }
    }
    for(let i=0;i<4;i++){
        const col=C([0xffcf1c,0xfffcef,0x9175ff,0xff7a77][i])
        for(let j=0;j<3;j++){
            const a=2.4*j,p=polar(a,rnd(.02,.23),-.06),h=rnd(.33,.54)
            const q=p.clone().add(polar(a,.085,h)),w=polar(a+1.57,.012)
            const stem=C(0x588d2b),base=C(0x98bd33)
            quad(vert(p.clone().add(w),stem),vert(q.clone().add(w),base,up,.079),vert(q.clone().sub(w),base,up,.079),vert(p.clone().sub(w),stem))
            const n=polar(a,.55,.84),b=V().crossVectors(n,w).normalize()
            w.normalize()
            function rad(r,t,y){
                return q.clone().addScaledVector(w,r*Math.sin(t)).addScaledVector(b,r*Math.cos(t)).addScaledVector(n,y)
            }
            for(let k=0;k<6;k++){
                const t=ta*k/6,l=rnd(.057,.082),gold=C(0xffad11)
                quad(vert(q,gold,n,.079),vert(rad(l*.87,t-.47,.015),col,n,.079),vert(rad(l,t,.02),col,n,.079),vert(rad(l*.87,t+.47,.015),col,n,.079))
                tri(vert(rad(.023,t,.01),gold,n,.079),vert(rad(.023,t+ta/6,.01),gold,n,.079),vert(rad(0,t,.018),C(0xffee50),n,.079))
            }
        }
        batch(flowers[i],'Wildflower '+i,false,.14)
    }
    return t=>{clock.value=t}
}

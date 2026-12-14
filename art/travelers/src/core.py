import bpy
from math import *
from mathutils import Vector
from types import SimpleNamespace
colors=[
 [0x9abdea,0x315695,0x151934,0x83c9f0,0x273957,0,0],
 [0xc52826,0xbf1c29,0x211725,0xff6731,0x493447,1,1],
 [0xffc050,0xf4ac30,0x2a152e,0xffef91,0xffeec3,2,0],
 [0x163f36,0x165535,0x0c2323,0xd4fc5b,0xf3f3ce,1,1],
 [0xbb7cec,0x9139d7,0x240a61,0xf9b2ff,0xe2cffa,4,0],
 [0xcfe3ff,0x3962b8,0x192452,0x51e5ff,0xffffff,0,1],
 [0xf58aaa,0xe74375,0x951346,0xffe5c5,0xffdce6,3,0],
 [0x131a32,0x294471,0x0c1034,0x50c9ff,0x122851,0,1],
 [0x69ba97,0x30ae83,0x115437,0x9bffe6,0xf9f8e9,1,0],
 [0xbc421e,0xae2621,0x371929,0xffae29,0x803323,1,1],
 [0xaaa6ff,0x4641a3,0x1e165b,0x8f99ff,0x827cd0,0,0],
 [0x5f352e,0x881e2a,0x211d25,0xf8ab57,0x463338,1,1],
 [0x1a4aaf,0x2145dc,0x122061,0x9af2ff,0xdfefff,0,0],
 [0xffedc7,0xf6ce73,0x7b543e,0xfffbda,0xfffafa,2,1],
 [0xe32127,0xee271b,0x85161f,0xffa20a,0xffd036,0,0],
 [0xc19cd8,0x5c278d,0x231333,0xe386ff,0x844b91,4,1]
]

def profile(slot):
    id=[0,1,4,5,2,3,6,7,8,9,12,13,10,11,14,15][slot]
    hair,accent,dark,gem,cloth,style,cut=colors[id]
    name='汐羽 烬川 星弥 凛夜 曜姬 森织 绯樱 玄汀 青萝 流焰 澜歌 晨央 霆霄 砾山 赤翎 幽衡'.split()[slot]
    skin=[0xffebe4,0xffe4d6,0xffe9e0,0xffebe6,0xd98453,0xffe3ce,0xffe4d1,0xffe9d2,
          0xffe8d2,0xf3ae86,0xffe9d9,0xffefdf,0x946ec5,0xedb08d,0xffdfcf,0xffe9de][slot]
    return SimpleNamespace(**locals(),male=bool(cut),gold=0xf4bd63,white=0xfffaf5)
def mix(a,b,t):
    return sum(max(0,min(255,round(((a>>i)&255)*(1-t)+((b>>i)&255)*t)))<<i for i in (0,8,16))
objects=[]
def mesh(name,verts,faces,color,bone):
    data=bpy.data.meshes.new(name)
    data.from_pydata(list(verts),[],list(faces),shade_flat=False)
    matname='%06x'%color
    mat=bpy.data.materials.get(matname)
    if not mat:
        mat=bpy.data.materials.new(matname)
        rgb=[((color>>i)&255)/255 for i in (16,8,0)]
        mat.diffuse_color=tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in rgb)+(1,)
        mat.roughness=.62
    data.materials.append(mat)
    o=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(o)
    o['bone']=bone
    objects.append(o)
    return o
def rings(name,v,n,color,bone):
    f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(v)//n-1) for j in range(n)]
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    return mesh(name,v,f,color,bone)
def loft(name,rows,color,bone,n=48):
    return rings(name,[(x+a*cos(t*tau/n),y+b*sin(t*tau/n),z) for z,x,y,a,b in rows for t in range(n)],n,color,bone)
def ball(name,center,radii,color,bone,n=24,m=16):
    x,y,z=center
    a,b,d=radii
    return loft(name,[(z+d*sin(t),x,y,a*cos(t),b*cos(t)) for t in [pi*(.998*i/m-.499) for i in range(m+1)]],color,bone,n)
def tube(name,points,radii,color,bone,n=10):
    p=list(map(Vector,points))
    v=[]
    for i,x in enumerate(p):
        d=(p[min(len(p)-1,i+1)]-p[max(0,i-1)]).normalized()
        if i==0 or abs(d.dot(u))>.999:u=d.orthogonal().normalized()
        w=d.cross(u).normalized()
        u=w.cross(d)
        r=radii if isinstance(radii,(int,float)) else radii[i]
        v.extend(tuple(x+max(r,.00001)*(u*cos(j*tau/n)+w*sin(j*tau/n))) for j in range(n))
    return rings(name,v,n,color,bone)

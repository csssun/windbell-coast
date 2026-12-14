// Region order follows errands.regions. The entrance faces increasing Z.
export const districts=[
 ['霜钟驿','Bells',-12,-251,0,1,'霜冠雪原',0x497e9e],
 ['日晷庭','Solstice',-234,-4,0,1,'赤砂王庭',0x258483],
 ['莲灯舫','Lotus',-3,259,0,1,'萤梦泽',0xa43670],
 ['千鸢舍','Kites',-269,238,0,1,'丹枫谷',0xc84921],
 ['熔釉窑','Glaze',-234,-234,0,1,'烬石岭',0xa13936],
 ['鸣晶厅','Chimes',188,-257,0,1,'紫晶峡',0x7046a9],
 ['云帆社','Sails',188,-12,0,1,'白羽原',0x2469ad],
 ['潮音屋','Shells',186,260,0,1,'珊瑚屿',0x19a3a1]
]
export const residents=[
 ...Array.from({length:6},(_,i)=>[37+i,i<3?-.99:0,i<3?-.85:-1.94,i]),
 ...districts.flatMap((_,i)=>[[-1.85,.08],[1.85,.08],[0,-1.87]].map(([x,z],j)=>[43+3*i+j,x,z,6+i]))
]

# 风铃海岸 · 当前 V9 H 版

16 人 Blender 网格、32 骨骼和四种表情已更新。正面原画保持不变，侧背使用经批准的配准参考。平均三视图轮廓 IoU 89.18%，严格逐像素验收 0/48。数据见 audit/calH.csv，尚未达到像素级复刻。

在本目录运行 python design.py，再执行 blender -b -P build.py -- 0 可重建汐羽，编号 0 至 15。需要 Blender 4.3.2、NumPy、Pillow、Inkscape。cages 与 cal 为重建必需数据。

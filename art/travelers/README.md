# 风铃海岸 · 旅人建模 08

[Cycles 肖像](Windbell-V8-Cycles.jpg) · [正面原画与两版网格](Windbell-V8-Faces.jpg) · [转面和表情](Windbell-V8-Expressions.jpg)

16 人按游戏编号排列。前视图沿用第六版概念图，侧视和背视图是按同组角色另绘的参考，不同角度存在局部差异。建模脚本用 fit 里的分段参数对齐网格、骨架和形态键。参考图只在编辑时显示，不进入导出的游戏模型。

| 编号 | 角色 | 正面 | 侧面与背面 |
| --- | --- | --- | --- |
| 00–03 | 汐羽、烬川、星弥、凛夜 | [第一组](refs/61f28.png) | [第一组](refs/52f2.png) |
| 04–07 | 曜姬、森织、绯樱、玄汀 | [第二组](refs/101ea.png) | [第二组](refs/4585.png) |
| 08–11 | 青萝、流焰、澜歌、晨央 | [第三组](refs/8027f.png) | [第三组](refs/8524.png) |
| 12–15 | 霆霄、砾山、赤翎、幽衡 | [第四组](refs/d0ce5.png) | [第四组](refs/c335.png) |

## 对照结果

[面部数据](face.csv) 以眼线中点定位，等权平均 16 张正脸。原画截取 126 像素见方，模型正交画幅高 0.211 米，都采样至 252 像素见方。按原画尺度，在眼线下方 9 像素处取水平半径 31、竖直半径 27 的椭圆。眼区取该椭圆中距眼线上下 6 像素以内、离中线超过 6 像素的部分。鼻唇区取眼线下 10 到 30 像素且距中线不足 11 像素的部分。RGB 平均绝对误差范围为 0 到 255，越低越好。

| 区域 | V7 工作文件 | V8 |
| --- | ---: | ---: |
| 正脸 | 42.35 | 32.93 |
| 眼周 | 66.33 | 52.06 |
| 鼻唇 | 16.31 | 12.31 |

[全身三视图](audit.csv) 按可见高度 900 像素对齐，48 个视角的平均轮廓交并比由 76.13% 变为 76.11%。玄汀的鼻唇区误差由 13.92 升至 14.17。轮廓、光照、发饰及衣纹仍与原画有差异。原画参与了建模与复核，结果只反映这些视角。数值来自统一光照下的正交网格预览，Cycles 肖像用于检查实物材质和投影。

## 查看与编辑

在仓库根目录执行 npm start 后进入 /atelier.html。点击面部可切换近景，拖动可转身。角色按需加载，运行环境需支持 DecompressionStream。dist/travelers 中每个 .glb.gz 均可单独解压并导入 Blender。32 根骨骼和 Blink、Talk、Joy、Focus 四个形态键包含在 GLB 中。120 帧示范动作保存在重建的 .blend 文件中。游戏通过脚本驱动动作。表情使用贴面结构，口腔和发音没有完整解剖模拟。发束、衣摆采用骨骼驱动，极端姿势可能发生穿插。

## 重建可编辑工程

在本目录下运行，需 Blender 4.3.2、Python 3、Inkscape、NumPy 和 Pillow。重建会替换同名输出。只需单个角色时，将各条 Blender 命令末尾的编号换成对应的单个编号。检查脚本针对完整 16 人。

```sh
python design.py
blender -b --python-exit-code 1 -P build.py -- 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15
blender -b --python-exit-code 1 -P preview.py -- 00 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15
blender -b --python-exit-code 1 -P testblend.py -- 00 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15
python check.py
```

打开 blend 中的工程，切换到正交前视图，打开叠加显示，在 Guides • 0 · 90 · 180 集合中显示 Front、Right 或 Back。形象图不会渲染或进入游戏。src/loops.py 构建眼眶与嘴周环线，src/dress.py 定义颈根与肩部，src/pigment.py 调整每人的比例。geometry.csv 记录本轮游戏网格统计。

可用 `blender -b --python-exit-code 1 -P portrait_cycles.py -- 00` 渲染汐羽的近景。

确认重建模型后可以用以下命令将一个角色更新到游戏目录，再在仓库根目录运行 npm run build 与 npm test。

```sh
gzip -nc -6 patch/dist/travelers/00.glb > ../../dist/travelers/00.glb.gz
```

# 风铃海岸 · 旅人建模 06

下列四组正视形象图按游戏编号排列。它们是基于原角色生成的设计参考。Blender 使用每人的下巴、脚底与横向中心定位参考图，网格由脚本构建。衣饰、头发和细节保留部分原有设计。

| 编号 | 角色 | 参考 |
| --- | --- | --- |
| 00–03 | 汐羽、烬川、星弥、凛夜 | [第一组](refs/61f28.png) |
| 04–07 | 曜姬、森织、绯樱、玄汀 | [第二组](refs/101ea.png) |
| 08–11 | 青萝、流焰、澜歌、晨央 | [第三组](refs/8027f.png) |
| 12–15 | 霆霄、砾山、赤翎、幽衡 | [第四组](refs/d0ce5.png) |

## 查看与编辑

在仓库根目录执行 npm start 后进入 /atelier.html。点击面部可切换近景，拖动可转身。角色按需加载，运行环境需支持 DecompressionStream。dist/travelers 中每个 .glb.gz 均可单独解压并导入 Blender。32 根骨骼和 Blink、Talk、Joy、Focus 四个形态键包含在 GLB 中。120 帧示范动作保存在重建的 .blend 文件中。游戏通过脚本驱动动作。表情使用贴面结构，口腔和发音没有完整解剖模拟。发束、衣摆采用骨骼驱动，极端姿势可能发生穿插。

## 重建可编辑工程

在本目录下运行，需 Blender 4.3.2、Python 3、Inkscape、NumPy 和 Pillow。重建会替换同名输出。只需单个角色时，将前两条 Blender 命令末尾的编号换成对应的单个编号。检查脚本针对完整 16 人。

```sh
python design.py
blender -b --python-exit-code 1 -P build.py -- 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15
blender -b --python-exit-code 1 -P preview.py -- 00 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15
python check.py
```

打开 blend 中的工程，切换到正交前视图，打开叠加显示，在 Reference • FRONT 集合中显示 Guide。形象图不会渲染或进入游戏。src/loops.py 构建眼眶与嘴周环线，src/dress.py 定义颈根与肩部，src/pigment.py 调整每人的比例。geometry.csv 记录本轮游戏网格统计。

确认重建模型后可以用以下命令将一个角色更新到游戏目录，再在仓库根目录运行 npm run build 与 npm test。

```sh
gzip -nc -6 patch/dist/travelers/00.glb > ../../dist/travelers/00.glb.gz
```

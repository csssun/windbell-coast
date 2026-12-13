# 旅人全身造型

在项目根目录使用 Node 22+ 和 Blender 4.3.2。

```sh
node scripts/cast.mjs
blender -b -t 6 -P scripts/atelier.py
node check-atelier.mjs
```

第一步将游戏的原始静置网格和关节层级导出到 cast/。第二步在 Blender 中生成贝塞尔截面并对全身网格塑形，写出 Windbell-16.blend 和网页运行时所需的 dist/atelier.js。最后一步验证每人 26 个网格的索引、坐标、顶点属性与动作矩阵。cast/ 是临时数据，编辑器工程无需部署。

每个角色一个集合。空物体对应游戏关节，采用局部父子变换，未做 Blender 蒙皮或动画片段。头发与头饰位于 head 网格中。进入编辑模式后，可将鼠标指向一束头发按 L 选取相连的顶点。Pigment 存储顶点色。口腔内部 lips 默认隐藏，游戏对话和施法时才显示。

修改 scripts/atelier.py 中的 controls 和 strength 后重新生成即可同步网页端。修改底模时先编辑 dist/hero.js 并重新运行全部步骤。直接编辑生成后的 .blend 不会自动回写网页，可另存副本保留手工修改。网页端使用烘焙曲线和同一份底模，避免下载整套编辑器工程。

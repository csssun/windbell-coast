# 晴岚纪 · 风铃海岸

可在浏览器中游玩的原创二次元 3D 探索游戏。包含 16 位角色、48 个技能、16 种魔物（30 处遭遇，Lv.1–28）、抽卡、宝箱、养成、6 位交互 NPC、3 个建筑室内场景，以及主线和支线任务。

## 在 Render 部署

项目根目录提供 `render.yaml`，采用 Render Static Site。模型与贴图均已包含，无需 Blender、数据库、API 密钥或额外下载资源。

1. 将完整项目推送至自己的 GitHub 仓库。
2. 登录 Render，选择 **New → Blueprint**，连接该仓库。
3. 使用根目录的 `render.yaml`，确认创建服务。
4. 部署完成后打开 Render 提供的 HTTPS 地址。

也可选择 **New → Static Site** 并连接仓库，手工设置如下。

| 设置 | 值 |
| --- | --- |
| Root Directory | 留空 |
| Build Command | `npm run build` |
| Publish Directory | `dist` |
| Node.js | 22 或更新版本 |

不需要 Start Command。`dist` 必须连同所有 GLB、BIN、图片和 JavaScript 文件一起提交。缺失资源会在构建校验时失败。部署由 Render 管理，费用与访问权限以 Render 控制台显示为准。

## 本地运行

安装 Node.js 22 或更新版本后，在项目根目录运行。

```sh
npm run build
npm test
npm start
```

打开 http://localhost:3000。无需执行 `npm install`，项目没有 npm 依赖。`PORT` 环境变量可以覆盖默认端口。

## 操作

WASD 移动，Shift 疾跑，空格跳跃，移动鼠标即可转动镜头，滚轮缩放。单击场景锁定鼠标以连续转向，Esc 释放鼠标，单击场景恢复。菜单和对话自动释放鼠标。触屏拖动转向。F 对话、开箱及进出建筑。E / R 使用小技能，Q 大招，J 普攻，1–4 切换队员。L 查看任务，M 地图，C 角色，G 抽卡。找到风铃坡的信使桃音即可接取主线。

按 V 打开魔物图鉴或旅人试演。拖动旋转模型，滚轮缩放，方向键切换。可用 E、R、Q 试放所有角色的技能，试演不会解锁角色或消耗资源。魔物图鉴列出分布、等级和生命值，可慢放攻击范围。霜冠鹿王和赤曜翼龙另有半血阶段演示。普通魔物为 1–6 级，精英为 7–12 级，首领为 13 级及以上。

推荐使用开启硬件加速的桌面浏览器。存档保存在当前浏览器的 localStorage 中，切换域名、设备或浏览器时不会自动迁移。游戏会按设备性能选择不同精度的城镇模型。

## 文件

- `dist/` 包含可以直接发布的游戏文件及自带的 Three.js。
- `scripts/verify.mjs` 校验脚本、资源引用及 GLB 文件完整性。
- `scripts/serve.mjs` 提供本地 HTTP 预览。
- `check.mjs` 验证任务状态、存档恢复、前置条件和一次性奖励。
- `check-battle.mjs` 验证魔物预警与命中、首领阶段变化、技能伤害及特效清理。
- `town.py`、`rooms.py`、`clouds.py` 是 Blender 资源生成脚本，运行游戏无需执行。

编辑器用的完整 `.blend` 工程单独交付，运行游戏使用的是仓库中已导出的 GLB 模型。游戏采用原创角色与美术。Three.js 及其附属模块的 MIT 许可见 `dist/LICENSE-three.txt`。

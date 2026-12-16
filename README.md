# 圣诞树 Christmas Tree

一个可互动的金色粒子圣诞树 + 圣诞小屋网页，送给朋友的礼物，也分享给所有人。

> To 看到的人都能好运

![预览](preview.png)

## 功能

- **粒子树模式（默认）**：金色粒子逐层由下向上叠成大树，自动缓慢旋转，极光、星空、雪山、冰面涟漪，花体 `Merry Christmas` 与祝福语淡入。
- **圣诞小屋模式**：Blender 建模的圣诞小屋（满灯圣诞树、壁炉火焰、拱形夜窗外极光、礼物、茶几旋转木马），先全景铺满再缓慢推近，多处可点击互动。
- **照片 / 音乐上传**：可上传自己的照片与音乐文件，只在本地浏览器处理，不上传服务器。
- **手势互动**：摄像头手势控制粒子——张手散开、握拳聚合成树、左右移动旋转（需联网加载识别模型并允许摄像头权限）。
- **送给谁**：可填写发送者与接收者名字。
- **全屏 / 录屏 / 动画**：可隐藏界面全屏录屏，也可播放自动动画。
- **圣诞游乐场**：点亮后从底部「游戏」进入。两款游戏的最佳成绩分别保存在当前浏览器。

### 祺祺的平安夜

三关共六条路线。手机用左手控制方向，右手跳跃。电脑用方向键或 A、D 移动，按空格键或 ↑ 跳跃。空中可以再跳一次。

- 姜饼小径的裂纹饼干踩上 0.75 秒就会碎，3 秒后恢复。薄荷雪谷里可以踩雪球反弹，接近最高处时再跳上高台。星光小镇的紫色饼干会先闪烁再消失，出现虚线时不能落脚。
- 每半程有 4 颗红果，摘到 3 颗即可点亮中途旗帜或进入姜饼屋。缺果时会回到本段起点补摘，保留已摘的果实。
- 每关有 3 颗心。掉下去或侧面撞到雪球会扣一颗心，回到起点或旗帜，果实和机关恢复到存档时的状态。整关重开会切换另一条路线。
- 通关、摘到高处的金苹果、全程无伤各得一星。每关记录单次通关的最高星数，合计最多 9 星。

### 祺小猪过雪崖

按住屏幕、鼠标左键或空格键伸长糖杖，松开搭桥。杖尖落在对岸的白色台面就能过关，太长或太短都会掉下去。每关的间距和雪台宽度都会明显变化，越往后雪台整体越窄，糖杖伸得越快。最佳成绩保存在当前浏览器。

## 如何运行

这是拆分资源版（`index.html` + `assets/`），小屋模型、音乐和游戏插画按需加载。要单独发送一个网页文件，可以在「玩法」里下载单文件版。

本地预览（推荐起一个静态服务器，避免浏览器拦截本地文件请求）：

```bash
cd christmas-tree-open-source
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

部署到 GitHub Pages / Vercel / 任意静态托管：把整个文件夹（`index.html` 与 `assets/` 保持相对路径）一起上传即可。

## 文件说明

| 文件 | 说明 |
|---|---|
| `index.html` | 页面、游戏界面与场景绘制 |
| `assets/chef-run.js` | 「祺祺的平安夜」的六条路线、机关物理和存档点逻辑 |
| `tests/chef-run.test.cjs` | 用 `node --test tests/chef-run.test.cjs` 验证六条路线和各项机关 |
| `assets/cabin.glb` | 圣诞小屋 3D 模型（glTF 2.0，Blender 建模） |
| `assets/music.mp3` | 内置背景音乐（来源与许可见下） |
| `assets/three.js` | Three.js 3D 渲染库（MIT） |
| `assets/great-vibes.woff2` | Great Vibes 花体字体（SIL Open Font License） |
| `assets/snow-pig.webp` | 过雪崖的小猪角色动作图集，详见[游戏素材说明](assets/game-art.md) |
| `assets/chef-fail.webp` | 两款游戏共用的失败举叉牌图，可用同名竖版 WebP 替换，替换后重新导出单文件版即可生效 |
| `preview.png` | 小屋模式预览图 |
| `LICENSE` | MIT 许可证（本项目自有代码与模型） |

## 音乐来源与许可

内置音乐 `assets/music.mp3`：《平安夜》幻想曲（Fantasia on "Silent Night, Holy Night"，Heinrich Lichner 作曲），演奏/录制：Bernd Krueger（piano-midi.de），许可证：**CC BY-SA 2.0 Germany**，来源：Wikimedia Commons
https://commons.wikimedia.org/wiki/File:Lichner_Fantasia_Silent_Night_Holy_Night.ogg

该录音文件按 CC BY-SA 2.0 Germany 授权，**不**包含在下方的 MIT 授权范围内；再分发时请保留上述署名，并以相同许可分享该文件（或其改编版本）。

## 第三方库与许可

- **Three.js**：MIT 许可证，版权归 Three.js 作者所有。
- **Great Vibes 字体**：SIL Open Font License。
- **MediaPipe**（Tasks Vision / Hand Landmarker，手势识别）：Apache License 2.0，运行时从网络加载，未打包在本仓库内。

## 参考灵感说明

本项目为原创实现，灵感参考了公开的圣诞主题互动作品所展示的效果概念（纯代码粒子圣诞树、互动圣诞小屋等公开视频/项目）。代码、模型与美术均为本项目自行编写与建模，未复制任何原作的代码、模型或素材。

## 许可证

本项目自有代码与模型采用 MIT License，见 `LICENSE` 文件。第三方库、字体与音乐文件仍受其各自许可证约束（见上）。

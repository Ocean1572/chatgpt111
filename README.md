# 西博造物 · 长安游记

这是一个可继续扩展的网页小游戏原型。当前版本以 Aseprite 绘制的唐长安像素街景作为底景，再叠加 Canvas 的像素角色与互动标记。页面包含键盘与点击移动、四个可互动地点、文物与文创对话、夜色切换、收藏手札和品牌色展示。

## 本地运行

在项目目录启动内置静态服务器

```powershell
node server.mjs
```

然后打开 `http://localhost:4173/`。

直接双击 `index.html` 也能打开页面，但部分浏览器会限制本地字体和模块脚本，建议使用静态服务器预览。

## 操作方式

- `WASD` 或方向键移动主角
- `E` 或空格与附近的发光印记互动
- 点击地图可以让主角走向目标点
- 点击地标索引可以快速前往对应地点
- 右上角“月灯”可以切换夜色
- “手札”会记录已经遇见的文物和文创

## 继续扩展

地图绘制集中在 `app.js` 的 `drawScene` 及各个绘制函数中。当前场景资源位于 `public/assets/scenes/`。`changan-street-aseprite.aseprite` 是当前网页使用的 Aseprite 像素场景，SVG 是便于继续修改的底稿。`changan-street-blender.blend` 和 `changan-street-blender.png` 作为 Blender 2.5D 版本保留，方便继续做建筑块面和镜头迭代。互动人物与物件集中在 `interactables` 数组中。后续可继续增加 Aseprite 精灵图、碰撞区域、任务状态、对话分支、商店购买和更多街区路线。

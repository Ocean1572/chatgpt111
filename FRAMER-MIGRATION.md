# 西博造物 Framer 实现说明

## 可直接使用的方案

将 `XiboFramerEmbed.tsx` 粘贴到 Framer 的 Code Component 中，然后把组件拖到页面。组件默认加载：

`https://xibo-changan-journey.abalone-value.workers.dev/`

这个方案会保留当前页面的布局、文案、滚动效果、画作选项、随机画作、上传画作、产品切换和藏品筛选。

## 需要提前知道的限制

- Embed 方案依赖当前 `workers.dev` 地址。该地址不可用时，Framer 页面里的内容也会不可用。
- Framer 画布只能看到一个嵌入组件，不能直接编辑内部的每个文字和图层。
- “上传你的画”只在浏览器当前会话内预览，刷新页面后不会保存，也不会上传到服务器。
- 如果需要在 Framer 里逐层编辑内容，需要把页面重建成 Framer 图层，并用 Code Component 实现画作工坊。
- Framer 发布后的地址通常会是 Framer 子域名或你绑定的自有域名，不能继续使用当前 `workers.dev` 地址作为 Framer 的站点地址。

## 原生 Framer 重建建议

将页面拆成导航、Hero、品牌理念、造物工坊、藏品列表、品牌故事和页脚七个区块。造物工坊使用 React Code Component，负责画作选择、随机选择、图片上传和三种文创产品切换。图片与字体需要重新上传到 Framer Assets。

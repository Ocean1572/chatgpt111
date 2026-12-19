# 西博造物国内静态部署说明

当前网站是纯静态页面，不依赖 Node、数据库、外部字体 CDN 或第三方接口。

## 发布包

`xibo-zaowu-mainland-deploy.zip` 内是完整的 `dist` 内容。把压缩包内的文件直接上传到国内对象存储或静态网站托管的根目录，确保 `index.html` 位于根目录。

## 发布后检查

1. 使用平台提供的临时域名打开首页。
2. 检查 `/public/assets/products/hero.png` 能正常显示。
3. 检查 `/public/assets/little-figures-v2/rowing-boat.png` 能正常显示。
4. 绑定自己的域名并开启 HTTPS。

页面内的图片、字体和画作均已放在 `public/assets` 下，使用相对路径，不需要访问境外 CDN。


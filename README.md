# 红楼漫游 · 荣宁二府与大观园

跟黛玉从宁荣街进贾府，陪宝玉入园题额，或等到月上中天，再去凹晶溪馆听联诗。这是一张可以旋转、缩放和俯瞰的《红楼梦》三维文学地图。

[打开地图](https://wangsquirrel.github.io/honglou-map/) · [潇湘馆](https://wangsquirrel.github.io/honglou-map/#place=xiao) · [怡红院](https://wangsquirrel.github.io/honglou-map/#place=yi) · [荣禧堂](https://wangsquirrel.github.io/honglou-map/#place=rongxi)

![荣宁二府与大观园三维全景](media/map.jpg)

地图收录荣国府 10 处、宁国府 10 处、大观园 18 处。可在「故事导览」中选择黛玉初进贾府、宝玉试才题额、刘姥姥游大观园和中秋夜赏月四条路线。

## 游览方式

- 点深色地名进入分区，点浅色地名读故事。在地点卡片中切换全貌、近看和俯视。近看时会临时隐去挡住视线的部分建筑和树木。
- 桌面拖动旋转，右键或按住 Shift 拖动平移，滚轮缩放。手机单指旋转、双指移动或缩放。俯视时直接拖动平移。
- 按斜线搜索。试着输入「黛玉」「有凤来仪」或「第十七回」。按 Esc 返回。导览每 9 秒前进一站，可暂停或用左右方向键切换站点。
- 从网址片段 `#place=xiao` 可直达潇湘馆。收藏保存在当前浏览器，清理网站数据后会丢失。浏览器禁止本地存储时，收藏仅保留到本次页面关闭。

地图、建筑、标记、图标和讲解均在一个 HTML 文件中，无需外部库、字体、底图或登录即可运行。原文和图源链接需要网络。默认用 WebGL 2 绘制。在硬件加速不可用的浏览器上，使用同一批模型进行软件渲染，旋转时会降低分辨率以保持响应。低性能设备上可能较慢。

## 布局和校读

先对照已有复原图，再按原著复核了部分关键站点、居所与导览情节。几份底图对方位和尺度的理解有差异。这里采用西荣东宁、大观园向西偏、东留会芳园的布局。园内以正门、山石、沁芳亭、大观楼为主要参照，潇湘馆居西，怡红院居东。为适应屏幕，压缩了院落纵深，放宽了桥面与通行空间。梨香院、会芳园等在不同时间的情景并置，路线省去部分回折。院墙、形制、花木与尺寸均为艺术示意。

| 参考材料 | 主要用途 |
| --- | --- |
| [黄云皓《梦舆图》相关图文](https://ny.zdline.cn/h5/article/detail.do?artId=75616) | 两府分路、大观园平面、水系 |
| [王朝阳《宁荣府大观园图》](https://www.sohu.com/a/741823724_121730754) | 夹道、门和前后院的组织 |
| [《光明日报》对曾保泉图的解读](https://epaper.neamco.com/gmrb/html/2021-09/15/nw.D110000gmrb_20210915_1-16.htm) | 居所关系与复原分歧 |
| [维基文库《红楼梦》](https://zh.wikisource.org/wiki/紅樓夢) | 黛玉入府、试题匾额、分配住处、刘姥姥游园、宁府祭祖及中秋联诗等情节 |

地点卡片链接到相关回目，供继续逐条校读。地点解说是概述，少数内容涉及其他回目。不同版本的文字、回次可能有差异。图源和原文网址均保存在网页中，未打包第三方图稿。

## 本地运行

浏览器可直接打开 `docs/index.html`。要在本机启动静态服务器，在仓库根目录运行以下命令，然后访问 [本机预览](http://127.0.0.1:3000/)。

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory docs
```

## 修改与发布

编辑 `src/` 中的文件，运行 `python3 build.py` 重新生成 `docs/index.html`。构建只依赖 Python 3 标准库。请将修改后的源文件和更新后的网页一起提交。

[线上地图](https://wangsquirrel.github.io/honglou-map/) 使用 GitHub Pages 的 **Deploy from a branch** 模式。源码保存在 `main` 分支，发布源是 `gh-pages` 分支的根目录。更新时，先把源码和构建结果提交到 `main`，再把同一版本的 `docs/index.html` 和 `docs/.nojekyll` 放到 `gh-pages` 根目录并推送。只更新 `main` 不会触发线上发布。可以到 [Actions](https://github.com/wangsquirrel/honglou-map/actions) 查看部署进度。

这是一个独立的项目站点，无需创建个人主页仓库。其他静态托管服务也可直接部署 `docs/` 目录。

| 文件 | 内容 |
| --- | --- |
| `src/atlas.js` | 地点、三维锚点、人物、回目、搜索词、路线和分站讲解 |
| `src/estate.js`、`src/garden.js` | 府园排布、路径、水面、山石和植被 |
| `src/architecture.js` | 屋顶、廊柱、桥和院墙等部件 |
| `src/render.js`、`src/software.js` | 三维几何、相机、光影与软件渲染 |
| `src/ui.js`、`src/app.js` | 地名避让、检索、导览、交互和视角 |
| `src/page.html`、`src/style.css` | 页面和响应式样式 |

## 浏览器测试

先启动上面的静态服务器，再在另一个终端执行以下命令。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/check.cjs
```

用 `CHROME_PATH` 可指定已有的 Chromium 程序，用 `TEST_URL` 可指定预览地址。检查覆盖地点和路线、按人物和回目检索、收藏、视角切换、手机触控、地点直达链接以及无 WebGL 的兼容模式。

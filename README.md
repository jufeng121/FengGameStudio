# FengGameStudio

[YizFFeng](https://github.com/YizFFeng)　/　[浏览器互动作品](https://github.com/YizFFeng#浏览器互动作品) · [仅限非商业使用](LICENSE)

带小鸭回家、跟猫咪出海钓鱼，或者看一只鹈鹕沿海岸骑行。三部作品都可以离线打开。

[下载离线合集](https://github.com/YizFFeng/FengGameStudio/releases/latest) · [开发说明](#开发) · [更多场景：圣诞雪夜](https://github.com/YizFFeng/FengChristmas)

解压 `FengGameStudio.zip`，用 Edge 或 Chrome 打开喜欢的 HTML。只想下载一部时，点下方作品标题，在文件页选择 **Download raw file**。

## [猫咪钓鱼日记](games/cat-fishing/index.html)

![猫咪钓鱼日记的海岛钓台与开始画面](games/cat-fishing/preview.png)

- 用 WASD 走动，在钓台长按空格蓄力，松开抛竿。触屏可拖动走动，用右下角按钮抛竿。
- 鱼漂下沉并出现「咬钩啦」时点一下提竿。收线时交替按住和松开，让指针留在绿色区域。

## [小鸭归队](games/duckling-parade/index.html)

带着鸭宝宝穿过三座池塘，游回小屋码头。每关集齐三颗星星再回家，就能解锁一顶帽子。

- 用方向键、WASD 或按住鼠标游动，按空格冲刺。
- 按 M 打开地图，按 Esc 暂停。触屏设备可拖动水面游动。
- 建议使用支持 WebGL 的 Edge 或 Chrome。浏览器在本机保存通关记录和换装选择。

![小鸭归队](games/duckling-parade/preview.png)

## [鹈鹕的海岸骑行](games/pelican/index.html)

一段沿海岸骑行的 SVG 动画。用底部按钮调整播放速度，或按空格暂停和继续。

## 开发

小鸭的页面模板、游戏逻辑、音效和 Three.js 位于 [src](games/duckling-parade/src)。猫咪钓鱼日记的文件位于 [钓鱼游戏源码目录](games/cat-fishing/src)。在仓库根目录用 Python 3 运行对应命令重新打包离线版，无需安装第三方 Python 包。

```sh
python games/duckling-parade/build.py
python games/cat-fishing/build.py
```

Three.js 使用 [MIT 许可证](games/duckling-parade/src/three.license)。鹈鹕动画的源码和素材都在自己的 HTML 文件里，可直接编辑。

## 许可与第三方组件

**© 2026 [jufeng121](https://github.com/YizFFeng) · [Personal NC-SA 1.0](LICENSE) · 未经书面许可禁止商用**

原创部分可免费用于非商业用途，允许学习、修改和免费分享。分发改版须保留署名、标明修改、公开完整对应源码并沿用相同许可。商业授权可通过本仓库联系作者。

Non-commercial use only. Credit the author, identify changes and publish corresponding source under the same terms when sharing modifications.

Three.js 适用 MIT，详见 games 下两款游戏各自的 src/three.license。音效、图片等素材未单独确权前，请勿单独提取再授权。

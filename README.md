# FengGameStudio

**© 2026 [jufeng121](https://github.com/jufeng121) · [Personal NC-SA 1.0](LICENSE) · 未经书面许可禁止商用**

原创部分可免费用于非商业用途，允许学习、修改和免费分享。分发改版须保留署名、标明修改、公开完整对应源码并沿用相同许可。商业授权可通过本仓库联系作者。

Non-commercial use only. Credit the author, identify changes and publish corresponding source under the same terms when sharing modifications.

Three.js 适用 MIT，详见 games 下两款游戏各自的 src/three.license。音效、图片等素材未单独确权前，请勿单独提取再授权。

## [下载发行版](https://github.com/jufeng121/FengGameStudio/releases/latest)

选择 **FengGameStudio.zip**。解压后用 Edge 或 Chrome 打开喜欢的 HTML 文件。内含小鸭归队、猫咪钓鱼日记和鹈鹕动画，均可离线运行。

收录能离线运行的小游戏和交互动画。下载并解压整个仓库，或在 GitHub 打开下方对应的 HTML 文件，选择 **Download raw file**。双击下载好的文件即可运行。

## [小鸭归队](games/duckling-parade/index.html)

带着鸭宝宝穿过三座池塘，游回小屋码头。每关集齐三颗星星再回家，就能解锁一顶帽子。

- 用方向键、WASD 或按住鼠标游动，按空格冲刺。
- 按 M 打开地图，按 Esc 暂停。触屏设备可拖动水面游动。
- 建议使用支持 WebGL 的 Edge 或 Chrome。浏览器在本机保存通关记录和换装选择。

![小鸭归队](games/duckling-parade/preview.png)

## [鹈鹕的海岸骑行](games/pelican/index.html)

一段沿海岸骑行的 SVG 动画。用底部按钮调整播放速度，或按空格暂停和继续。

## 开发

小鸭的页面模板、游戏逻辑、音效和 Three.js 位于 [src](games/duckling-parade/src)。在仓库根目录用 Python 3 运行以下命令重新打包离线版，无需安装第三方 Python 包。

```sh
python games/duckling-parade/build.py
```

Three.js 使用 [MIT 许可证](games/duckling-parade/src/three.license)。鹈鹕动画的源码和素材都在自己的 HTML 文件里，可直接编辑。

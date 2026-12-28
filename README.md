# HTML5视频播放工具

**固定安装链接（以后更新也走这个链接）：**

```
https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js
```

装一次即可：脚本头部的 `@downloadURL` / `@updateURL` 都指向上面这个地址，之后本仓库一更新，Tampermonkey / Violentmonkey 会自动从这个链接拉到新版本，不用重新安装、不用换链接。

> 如果 `raw.githubusercontent.com` 打不开（部分网络环境会被墙），可改用 jsDelivr 镜像（内容相同，缓存可能延迟几小时）：
> `https://cdn.jsdelivr.net/gh/vc68/html5-video-tools@main/html5-video-tools.user.js`

仓库主页：<https://github.com/vc68/html5-video-tools>

## 来源与改动

本仓库是 Greasy Fork 上油猴脚本 **HTML5视频播放工具** 的源码副本，版权归原作者所有，按 MIT 许可证分发。

- 原作者：xinggsf（Greasy Fork 用户 7036）
- 原页面：<https://greasyfork.org/zh-CN/scripts/30545-html5视频播放工具>
- 讨论帖：<https://bbs.kafan.cn/thread-2093014-1-1.html>
- 版本：2.0.2（对应 Greasy Fork 2025-08-06 版）
- 许可证：MIT（见 `LICENSE`）

相对 Greasy Fork 原版的改动（仅两处，代码逻辑未动）：

1. 文件名改为 ASCII：`html5-video-tools.user.js`（固定链接不依赖中文 URL 编码）
2. 头部 `@downloadURL` / `@updateURL` 由 Greasy Fork 地址改为本仓库 raw 地址，使更新源变为本仓库

## 发布新版本

1. 修改 `html5-video-tools.user.js`，并把头部的 `@version` 递增（例如 `2.0.2` → `2.0.3`，管理器靠版本号判断是否有更新）
2. `git commit` 并 `git push origin main`
3. 管理器默认每 24 小时检查一次更新，也可在 Tampermonkey 管理面板点「检查更新」立即拉取

## 文件

| 文件 | 说明 |
| --- | --- |
| `html5-video-tools.user.js` | 脚本源码（固定链接指向它） |
| `LICENSE` | MIT 许可证全文 |
| `video-diag/` | 配套的视频缓冲诊断书签（安装页 `install.html`、源码 `diag-src.js`） |

SHA-256（`html5-video-tools.user.js`）：`e6aa9f96d19594be2b3bc547448bb9fd6744cc08ac1a15b2940f0402126cbd3f`

## 功能简介

视频截图、切换画中画、缓存视频、万能网页全屏，以及快捷键：快进/快退、暂停/播放、音量、下一集、网页全屏、上下帧、播放速度。支持 YouTube、TED、优酷、腾讯视频、B站、西瓜、爱奇艺、A站、PPTV、芒果TV、咪咕、新浪、微博、网易、搜狐、风行、百度云视频等站点，以及 Twitch、斗鱼、YY、虎牙、龙珠、战旗等直播平台，可自定义站点。

## 许可

MIT，详见 `LICENSE`。二次分发请保留原始版权声明与许可声明。

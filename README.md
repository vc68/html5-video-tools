# HTML5视频播放工具

**固定安装链接（以后更新也走这个链接）：**

```
https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js
```

装一次即可：脚本头部的 `@downloadURL` / `@updateURL` 都指向上面这个地址，之后本仓库一更新，Tampermonkey / Violentmonkey 会自动从这个链接拉到新版本，不用重新安装、不用换链接。

> 如果 `raw.githubusercontent.com` 打不开（部分网络环境会被墙），可改用 jsDelivr 镜像（内容相同，缓存可能延迟几小时）：
> `https://cdn.jsdelivr.net/gh/vc68/html5-video-tools@main/html5-video-tools.user.js`

仓库主页：<https://github.com/vc68/html5-video-tools>

## 配套脚本：视频预加载加速（直链 MP4 / KVS）

固定安装链接：

```
https://raw.githubusercontent.com/vc68/html5-video-tools/main/video-preload.user.js
```

- 适用：`www.whoreshub.com` 等 KVS（`kt_player.js`）直链 MP4 页面
- 原理：视频出现后自动用 `GM_xmlhttpRequest`（不受 CORS 限制）以 4 并发、8MB 分片把整段视频预载到本地 Blob；右下角显示进度/速度；完成后无缝切换到本地 `blob:` 源（保留当前进度、倍速、音量、播放状态），之后任意拖动进度条都不卡
- 操作：点击右下角 HUD 可取消预载；Tampermonkey 菜单提供「重新预载当前视频 / 取消预载 / 切回原始视频地址 / 开关自动预载」
- 限制：2.5 小时 480p 整段约 1GB 量级，需要下载几分钟并占用等量磁盘缓存；超过 2.2GB 自动跳过；下载期间与在线播放共用带宽；链接过期（HTTP 403）会提示刷新页面重试

## 更新记录

- 主脚本 2.0.3：新增 `@match` 规则 `https://www.whoreshub.com/*`、`https://whoreshub.com/*`（此前在该站不生效，是因为页面 URL 不匹配任何 `@match` / `@include`，脚本根本没被注入）
- 主脚本 2.0.2+ 仓库改动：文件名改为 ASCII、`@downloadURL` / `@updateURL` 指向本仓库
- 新增 `video-preload.user.js` 1.0.0
- 诊断书签 v3：输出改为「【任务】+ 分段结构化数据」，新增源探测（CORS/大小/码率）、3 秒缓冲观测、自动拖动测速（跳到 +300s 再恢复）、@match/路径模式建议、事件等待统计，可直接粘贴给 AI 生成适配脚本

## 来源与改动

主脚本是 Greasy Fork 上油猴脚本 **HTML5视频播放工具** 的源码副本，版权归原作者所有，按 MIT 许可证分发。

- 原作者：xinggsf（Greasy Fork 用户 7036）
- 原页面：<https://greasyfork.org/zh-CN/scripts/30545-html5视频播放工具>
- 讨论帖：<https://bbs.kafan.cn/thread-2093014-1-1.html>
- 许可证：MIT（见 `LICENSE`）

相对 Greasy Fork 原版（2.0.2）的改动：文件名 ASCII 化、更新地址改到本仓库、新增 whoreshub 站点的 `@match`；脚本功能逻辑未改。

## 发布新版本

1. 修改对应 `.user.js`，并把头部的 `@version` 递增（管理器靠版本号判断是否有更新）
2. `git commit` 并 `git push origin main`
3. 管理器默认每 24 小时检查一次更新，也可在 Tampermonkey 管理面板点「检查更新」立即拉取

## 文件

| 文件 | 说明 |
| --- | --- |
| `html5-video-tools.user.js` | 主脚本：快捷键 / 截图 / 画中画 / 网页全屏 / 缓存视频等（固定链接指向它） |
| `video-preload.user.js` | 配套脚本：直链 MP4 并行预载 → 本地 Blob 源，任意拖动不卡 |
| `video-diag/` | 配套的视频诊断书签 v3：采集站点/播放器/视频源/CORS 探测/3 秒缓冲观测/自动拖动测速/媒体请求，输出「可直接粘贴给 AI」的适配优化报告（安装页 `install.html`、源码 `diag-src.js`） |
| `LICENSE` | MIT 许可证全文 |

## 功能简介（主脚本）

视频截图、切换画中画、缓存视频、万能网页全屏，以及快捷键：快进/快退、暂停/播放、音量、下一集、网页全屏、上下帧、播放速度。支持 YouTube、TED、优酷、腾讯视频、B站、西瓜、爱奇艺、A站、PPTV、芒果TV、咪咕、新浪、微博、网易、搜狐、风行、百度云视频等站点，以及 Twitch、斗鱼、YY、虎牙、龙珠、战旗等直播平台，可自定义站点。

## 许可

MIT，详见 `LICENSE`。二次分发请保留原始版权声明与许可声明。

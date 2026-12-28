# HTML5视频播放工具

**固定安装链接（以后更新也走这个链接）：**

```
https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js
```

装一次即可：脚本头部的 `@downloadURL` / `@updateURL` 都指向上面这个地址，之后本仓库一更新，Tampermonkey / Violentmonkey 会自动从这个链接拉到新版本，不用重新安装、不用换链接。

> 如果 `raw.githubusercontent.com` 打不开（部分网络环境会被墙），可改用 jsDelivr 镜像（内容相同，缓存可能延迟几小时）：
> `https://cdn.jsdelivr.net/gh/vc68/html5-video-tools@main/html5-video-tools.user.js`

仓库主页：<https://github.com/vc68/html5-video-tools>

> **关于更新延迟**：`raw.githubusercontent.com` 是 CDN 托管，响应头 `Cache-Control: max-age=300`，push 后最多约 5 分钟才会更新（浏览器自身也会缓存 5 分钟，加 `?v=xxx` 也绕不过去）。Tampermonkey 的「检查更新」会主动重新拉取，一般不受影响；想立刻确认仓库里是不是最新版，看这个页面（不缓存）：<https://github.com/vc68/html5-video-tools/blob/main/html5-video-tools.user.js>

## 2.1.0 起：全站通用 + 自动多线程预载

**核心行为**

- **全站注入**：`@match *://*/*`，任何网站都生效；已去掉 Vue / jQuery 的 `@require`，脚本自包含，不再依赖 jsdelivr
- **通用模式**（非内置适配站点）：页面出现 `<video>` 才激活，没视频的页面零副作用；热键**仅在播放中**接管（暂停时不抢空格/方向键）；双击只有落在视频区域内才切网页全屏
- **自动缓存（默认全站开启）**：页面一出现直链视频地址（http/https 的 mp4/webm 等），立刻用 `GM_xmlhttpRequest` 以 **6 并发、8MB 分片**把整段视频下载到本地 Blob（不受 CORS 限制）；右下角 HUD 显示 `预载中 45% · 已下/总大小 · 速度`，点击 HUD 可取消
- **不自动播放**：预载过程不改播放状态；预载完成后自动把 `video.src` 换成本地 `blob:` 源（保留进度、倍速、音量、暂停/播放状态）——你点播放时立刻从本地播，之后**任意往后拖 60 秒、拖到任意位置都不卡**
- **不适用**：MSE 分片流（`blob:` 源，如 YouTube、B站等）不做整段预载，脚本对其自动跳过；超过 2.2GB 的文件跳过；直播跳过
- **按站点关闭**：Tampermonkey 菜单里可单独关某个站点的自动预载，或全局关闭

**Tampermonkey 菜单项**

| 菜单 | 作用 |
| --- | --- |
| 脚本功能快捷键表 | 原有快捷键说明 |
| 记忆播放速度 | 原有功能开关 |
| 重新预载当前视频 / 取消预载 / 切回原始视频地址 | 预载控制与回退 |
| 本网站自动预载：开/关 | 按站点记忆（`preloadHosts[host]`），刷新后生效 |
| 所有网站默认自动预载：开/关 | 全局默认（`autoPreload`，2.1.0 起默认开），刷新后生效 |
| **复制诊断报告给 AI** | 一键把「完整提示词 + 自诊断快照（版本/适配/视频/预载/事件时间线/错误日志）+ URL 规则比对 + 页面侧证据」复制到剪贴板，粘贴给任何 AI 即可直接改脚本 |

**遇到问题怎么办**：Tampermonkey 图标 → 「复制诊断报告给 AI」→ 整段粘贴给任意 AI（或本对话）。报告里自带仓库地址、固定链接、脚本结构、硬性更新规则和排障顺序，新对话也能直接动手；复制失败会弹出已全选的文本框，Ctrl+C 即可。

## 更新记录

- **2.2.3**：HLS 缓冲增强追加 `testBandwidth: false`（跳过 hls.js 首片带宽探测，起播略快）
- **2.2.2**：通用模式选 video 改为「正在播放优先 + 面积最大 + 已有地址」，并每 1.5s 重新评估跟随主视频（修掉绑到广告/预览小窗的问题）；诊断报告媒体请求增加 `sized` 计数，跨域未暴露大小时明确标注无法估算吞吐
- **2.2.1**：README 说明 raw.githubusercontent.com 的 ~5 分钟缓存机制与立即查看最新版的方法；提示词同步说明（2.2.0 的 HLS 缓冲增强 + 通用模式选 video 修正）
- **2.2.0**：新增「HLS 缓冲增强」模块（document-start 包装 `window.Hls`，给 hls.js 实例注入 `maxBufferLength=120 / maxMaxBufferLength=600 / maxBufferSize=200MB / startFragPrefetch=true`，直播自动压回 30s；菜单可开关）→ 对 DPlayer/Artplayer/Video.js 等使用 hls.js 的 MSE 站点生效；通用模式选 video 改为要求有 src/srcObject，避免绑定到占位空 video；预载 pickVideo 同步要求有地址；诊断报告新增 `HLS缓冲增强` 行与相关提示词
- **2.1.1**：诊断报告增强——新增 `preload.state`（预载状态/跳过原因，写在 `<html data-gm-preload>`）、`页面播放器库`（Hls/dashjs/videojs/DPlayer/xgplayer/shaka…）、`媒体请求(ResourceTiming)`（条数/总量/耗时/平均 KB/s/最近 8 条）、`video-2`（缓冲区间/掉帧/preloaded 标记，区分「直链→已换本地 blob」与原始「MSE(blob)」）；资源失败区分「第三方资源失败(非脚本依赖)」与「本站资源加载失败」；提示词排障顺序同步更新
- **2.1.0**
  - `@match *://*/*` 全站注入；非 router 站点走通用模式（出现 video 才激活，热键仅播放中接管，双击仅视频区域生效）
  - 去掉 Vue / jQuery `@require`（改用内置事件总线与原生 DOM 操作），脚本自包含
  - 预载默认全站自动开启；并发从 4 提到 6；跳过播放列表类 URL；探测 Content-Type 非视频则静默放弃；只预载足够大的视频（≥200×100）
  - 预载完成后给 video 打 `data-gm-preloaded` 标记，快照可区分「原始 MSE」与「已换本地 blob」
  - 新增菜单「复制诊断报告给 AI」与 `@grant GM_setClipboard`；移除书签工具（`video-diag/`，功能已内置）
- **2.0.6**：预载开关三级：`preloadHosts[host]` > `autoPreload` > 内置默认；菜单新增「本网站自动预载」「所有网站默认自动预载」
- **2.0.5**：主脚本尾部追加「自诊断模块」（事件时间线 + 错误日志 + 状态快照）
- **2.0.4**：预加载模块合并进主脚本（`@grant GM_xmlhttpRequest`、`@connect *`），删除独立脚本
- **2.0.3**：新增 whoreshub `@match`（该站此前因 URL 不匹配任何规则而未被注入）
- **2.0.2+**：文件名 ASCII 化、`@downloadURL` / `@updateURL` 指向本仓库

## 来源与改动

基于 Greasy Fork 上油猴脚本 **HTML5视频播放工具**，版权归原作者所有，按 MIT 许可证分发。

- 原作者：xinggsf（Greasy Fork 用户 7036）
- 原页面：<https://greasyfork.org/zh-CN/scripts/30545-html5视频播放工具>
- 讨论帖：<https://bbs.kafan.cn/thread-2093014-1-1.html>
- 许可证：MIT（见 `LICENSE`）

相对 Greasy Fork 原版（2.0.2）的改动：文件名 ASCII 化、更新地址改到本仓库、全站注入、去外部库依赖、追加「预加载模块」与「自诊断模块」；原有快捷键/截图/画中画/网页全屏等功能保留。

## 发布新版本

1. 修改 `html5-video-tools.user.js`，并把头部的 `@version` 递增（管理器靠版本号判断是否有更新）
2. `git commit` 并 `git push origin main`
3. 管理器默认每 24 小时检查一次更新，也可在 Tampermonkey 管理面板点「检查更新」立即拉取

## 文件

| 文件 | 说明 |
| --- | --- |
| `html5-video-tools.user.js` | 唯一主脚本：全站通用、自动多线程预载、快捷键/截图/画中画/网页全屏/缓存视频、内置诊断报告（固定链接指向它） |
| `LICENSE` | MIT 许可证全文 |

## 快捷键（播放中生效）

`P` 截图 · `I` 画中画 · `M` 缓存视频 · `←/→` 快退/快进 5 秒（`Shift` 20 秒）· `↑/↓` 音量 · `空格` 播放/暂停 · `回车` 全屏（`Shift+回车` 网页全屏）· `N` 下一集 · `D/F` 上/下一帧 · `C/X` 加速/减速 0.1 · `Z` 1.3 倍速开关 · 双击视频区域 网页全屏 · 鼠标中键 快进 5 秒

## 许可

MIT，详见 `LICENSE`。二次分发请保留原始版权声明与许可声明。

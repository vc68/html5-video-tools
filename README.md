# HTML5视频播放工具

**固定安装链接（以后更新也走这个链接）：**

```
https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js
```

装一次即可：脚本头部的 `@downloadURL` / `@updateURL` 都指向上面这个地址，之后本仓库一更新，Tampermonkey / Violentmonkey 会自动从这个链接拉到新版本，不用重新安装、不用换链接。

> 如果 `raw.githubusercontent.com` 打不开（部分网络环境会被墙），可改用 jsDelivr 镜像（内容相同，缓存可能延迟几小时）：
> `https://cdn.jsdelivr.net/gh/vc68/html5-video-tools@main/html5-video-tools.user.js`

仓库主页：<https://github.com/vc68/html5-video-tools>

## 2.0.4 新增：视频预加载加速（已合并进主脚本）

预加载功能是主脚本的一部分，**不再有单独的脚本**（早期短暂存在过的 `video-preload.user.js` 已删除，如装过请卸载）。

- 适用：`www.whoreshub.com` 等 KVS（`kt_player.js`）直链 MP4 页面
- 原理：页面出现直链 MP4 地址后，自动用 `GM_xmlhttpRequest`（不受 CORS 限制）以 4 并发、8MB 分片把整段视频预载到本地 Blob；右下角 HUD 显示 `预载中 45% · 已下/总大小 · 速度`；完成后无缝切换到本地 `blob:` 源（保留当前进度、倍速、音量、播放状态），之后任意拖动进度条都不卡
- 默认行为：**仅 whoreshub.com 自动开启**；其他站点可在 Tampermonkey 菜单里点「本网站自动预载」（按站点记忆）或「所有网站默认自动预载」，也可手动「重新预载当前视频」
- 菜单项：重新预载当前视频 / 取消预载 / 切回原始视频地址 / 本网站自动预载（开·关）/ 所有网站默认自动预载（开·关）；点击右下角 HUD 可取消预载
- 限制：2.5 小时 480p 整段约 1GB 量级，需要下载几分钟并占用等量磁盘缓存（Blob 落盘，不占内存）；超过 2.2GB 自动跳过；下载期间与在线播放共用带宽；链接过期（HTTP 403）会提示刷新页面重试

## 配套书签（`video-diag/`）

安装页：打开 `video-diag/install.html`，把两个按钮拖到书签栏。两个书签点一下都会把「给 AI 的完整提示词 + 诊断数据」复制到剪贴板，发给任何 AI、任何新对话都能直接改主脚本。

- **📋 视频诊断**（站点没适配 / 缓冲慢 / 拖动卡）：采集站点、建议 `@match`、播放器、源类型、CORS 探测、3 秒缓冲观测、自动拖动测速（跳到 +300s 再恢复）、媒体请求
- **🩺 脚本诊断**（脚本没生效 / 功能失效 / 报错）：比对当前 URL 与主脚本 `@match/@include/@exclude` 规则 + 读取脚本沙箱内「自诊断模块」（2.0.5 起内置）的状态快照（版本、router 适配、app 状态、video 状态、预载状态、事件时间线、JS 错误/Promise 拒绝/资源加载失败日志）+ 页面侧痕迹
- 重新生成书签：`python video-diag/build.py`（会从主脚本头部提取最新 `@match` 规则注入脚本诊断书签）

## 未适配的网站怎么办

1. **让 AI 适配（推荐）**：在目标站点点 📋 视频诊断，整段贴给 AI。报告里有 `建议@match`、`路径模式`、播放器/源类型/CORS 情况，AI 会给主脚本补 `@match`（必要时加 `router` 选择器）并推仓库；Tampermonkey 里点「检查更新」即可。
2. **想立刻用、不等更新**：Tampermonkey 管理面板 → 「HTML5视频播放工具」→ 设置 → 「用户匹配」添加 `https://站点域名/*` → 刷新页面。脚本核心功能（快捷键/截图/画中画/网页全屏/逐帧/调速）对任意带 `<video>` 的站点走通用逻辑，不需要 router；预载加速在 Tampermonkey 菜单点「本网站自动预载」开一下即可（2.0.6 起按站点记忆）。
3. 只有全屏/下一集按钮选择器不匹配时才需要 `router` 特化，把 📋 视频诊断的结果交给 AI 补即可。

> 为什么不做成浏览器扩展：油猴脚本一个文件 + 固定链接就能自动更新，AI 改完 push 即生效；扩展需要打包/重载或商店审核，还要维护 Chrome/Firefox 两套。等确实需要摆脱 Tampermonkey、离线打包 Vue/jQuery（避免 jsdelivr 被墙）、请求拦截或独立弹窗 UI 时，再把现有代码迁成 MV3 内容脚本更合适。

## 更新记录

- **2.0.6**：预载自动开关改为三级：本网站单独设置（`preloadHosts[host]`）> 全局默认（`autoPreload`）> 内置默认（仅 whoreshub）；菜单新增「本网站自动预载」「所有网站默认自动预载」
- **2.0.5**：主脚本尾部追加「自诊断模块」（事件时间线 + 错误日志 + 状态快照，供「脚本诊断」书签查询）；新增「脚本诊断」书签，安装页改为双书签
- **2.0.4**：把预加载模块合并进主脚本（新增 `@grant GM_xmlhttpRequest`、`@connect *`），whoreshub 默认自动预载；删除独立的 `video-preload.user.js`
- 2.0.3：新增 `@match` 规则 `https://www.whoreshub.com/*`、`https://whoreshub.com/*`（此前在该站不生效，是因为页面 URL 不匹配任何 `@match` / `@include`，脚本根本没被注入）
- 2.0.2+ 仓库改动：文件名改为 ASCII、`@downloadURL` / `@updateURL` 指向本仓库
- 诊断书签 v3（`video-diag/`）：输出「【任务】+ 分段结构化数据」，含源探测（CORS/大小/码率）、3 秒缓冲观测、自动拖动测速（跳到 +300s 再恢复）、@match/路径模式建议，可直接粘贴给 AI 生成适配脚本

## 来源与改动

主脚本基于 Greasy Fork 上油猴脚本 **HTML5视频播放工具**，版权归原作者所有，按 MIT 许可证分发。

- 原作者：xinggsf（Greasy Fork 用户 7036）
- 原页面：<https://greasyfork.org/zh-CN/scripts/30545-html5视频播放工具>
- 讨论帖：<https://bbs.kafan.cn/thread-2093014-1-1.html>
- 许可证：MIT（见 `LICENSE`）

相对 Greasy Fork 原版（2.0.2）的改动：文件名 ASCII 化、更新地址改到本仓库、新增 whoreshub 的 `@match`、脚本尾部追加「预加载模块」（原版功能逻辑未改）。

## 发布新版本

1. 修改 `html5-video-tools.user.js`，并把头部的 `@version` 递增（管理器靠版本号判断是否有更新）
2. `git commit` 并 `git push origin main`
3. 管理器默认每 24 小时检查一次更新，也可在 Tampermonkey 管理面板点「检查更新」立即拉取

## 文件

| 文件 | 说明 |
| --- | --- |
| `html5-video-tools.user.js` | 主脚本：快捷键 / 截图 / 画中画 / 网页全屏 / 缓存视频 + 预加载加速（固定链接指向它） |
| `video-diag/` | 配套书签安装页 `install.html` + 两个书签源码（`diag-src.js` 视频诊断、`script-diag.tpl.js` 脚本诊断）+ 构建脚本 `build.py` |
| `LICENSE` | MIT 许可证全文 |

## 功能简介（主脚本）

视频截图、切换画中画、缓存视频、万能网页全屏、直链视频整段预载（预加载加速），以及快捷键：快进/快退、暂停/播放、音量、下一集、网页全屏、上下帧、播放速度。支持 YouTube、TED、优酷、腾讯视频、B站、西瓜、爱奇艺、A站、PPTV、芒果TV、咪咕、新浪、微博、网易、搜狐、风行、百度云视频等站点，以及 Twitch、斗鱼、YY、虎牙、龙珠、战旗等直播平台，可自定义站点。

## 许可

MIT，详见 `LICENSE`。二次分发请保留原始版权声明与许可声明。

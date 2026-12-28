(function () {
  var RULES = {"match": ["https://*.qq.com/*", "https://www.weiyun.com/video_*", "https://v.youku.com/v*", "https://m.youku.com/*", "https://vku.youku.com/live/*", "https://video.tudou.com/v/*", "https://www.iqiyi.com/*", "https://live.bilibili.com/*", "https://www.bilibili.com/*", "https://www.ixigua.com/*", "https://www.toutiao.com/video/*", "https://www.acfun.cn/*", "https://live.acfun.cn/live/*", "http://v.pptv.com/show/*", "https://v.pptv.com/show/*", "https://www.miguvideo.com/*", "https://tv.sohu.com/*", "https://film.sohu.com/album/*", "https://www.mgtv.com/*", "https://movie.douban.com/subject/*", "https://www.whoreshub.com/*", "https://whoreshub.com/*", "https://pan.baidu.com/*", "https://yun.baidu.com/*", "https://*.163.com/*", "https://*.icourse163.org/*", "http://video.sina.*/*", "https://video.sina.*/*", "http://k.sina.*/*", "https://k.sina.*/*", "https://weibo.com/*", "https://*.weibo.com/*", "https://pan.baidu.com/*", "https://yun.baidu.com/*", "http://v.ifeng.com/*", "https://v.ifeng.com/*", "http://news.mtime.com/*", "http://video.mtime.com/*", "https://www.youtube.com/*", "https://www.ted.com/talks/*", "https://www.twitch.tv/*", "https://www.yy.com/*", "https://www.huya.com/*", "https://v.douyu.com/*", "https://www.douyu.com/*", "https://live.douyin.com/*", "https://www.douyin.com/*", "https://www.longzhu.com/*", "https://www.zhanqi.tv/*", "https://lemonlive*/*"], "include": ["*/play*", "*play/*"], "exclude": ["https://user.qzone.qq.com/*", "https://www.dj92cc.net/dance/play/id/*"]};
  var W = window, D = document;
  var out = [];
  function L(k, v) { out.push(k + ': ' + v); }
  function short(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) + '…' : s; }
  function mask(u) { return String(u || '').replace(/([?&][^=&#]+)=[^&#]*/g, '$1=***'); }

  // ---------- URL 与 @match/@include/@exclude 比对 ----------
  function esc(s) { return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }
  function globRe(p) { return new RegExp('^' + esc(p).replace(/\*/g, '.*') + '$'); }
  function matchPattern(pat, href) {
    var m = String(pat).match(/^(\*|https?|file|ftp):\/\/([^\/]*)(\/.*)$/);
    if (!m) return false;
    var u; try { u = new URL(href); } catch (e) { return false; }
    var us = u.protocol.slice(0, -1);
    if (m[1] !== '*' && m[1] !== us) return false;
    if (m[2] !== '*' && !new RegExp('^' + esc(m[2]).replace(/\*/g, '.*') + '$', 'i').test(u.hostname)) return false;
    return globRe(m[3]).test(u.pathname + u.search);
  }
  function ruleMatch() {
    var href = location.href, res = { excluded: [], matched: [], included: [] };
    RULES.exclude.forEach(function (p) { if (matchPattern(p, href)) res.excluded.push(p); });
    RULES.match.forEach(function (p) { if (matchPattern(p, href)) res.matched.push(p); });
    RULES.include.forEach(function (p) { if (globRe(p).test(href)) res.included.push(p); });
    return res;
  }

  // ---------- 复制 ----------
  var box = null;
  function ui() {
    if (box && box.parentNode) return box;
    box = D.createElement('div');
    box.style.cssText = 'all:initial;position:fixed;z-index:2147483647;left:50%;top:24px;transform:translateX(-50%);max-width:92vw;background:#1b1f24;color:#e6edf3;font:13px/1.6 Consolas,Menlo,monospace;padding:14px 16px;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.45);box-sizing:border-box;text-align:left;';
    (D.body || D.documentElement).appendChild(box);
    return box;
  }
  function toast(msg, err) {
    var el = ui();
    el.setAttribute('data-kind', 'toast');
    el.style.width = 'auto';
    el.textContent = msg;
    el.style.color = err ? '#ffb4b4' : '#e6edf3';
    setTimeout(function () { if (el.parentNode && el.getAttribute('data-kind') === 'toast') el.parentNode.removeChild(el); }, 5000);
  }
  function fallback(text) {
    var el = ui();
    el.setAttribute('data-kind', 'fallback');
    el.style.width = '640px';
    el.textContent = '';
    var t = D.createElement('div');
    t.textContent = '自动复制失败，内容已全选，请按 Ctrl+C 复制后粘贴给 AI：';
    t.style.cssText = 'margin-bottom:8px;font:13px/1.6 sans-serif;';
    var ta = D.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'width:100%;height:260px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:6px;padding:8px;font:12px/1.5 monospace;box-sizing:border-box;';
    el.appendChild(t); el.appendChild(ta);
    ta.focus(); ta.select();
    el.addEventListener('click', function (e) { if (e.target === el && el.parentNode) el.parentNode.removeChild(el); });
  }
  function tryExec(text) {
    try {
      var ta = D.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      (D.body || D.documentElement).appendChild(ta);
      ta.focus(); ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      var ok = D.execCommand('copy');
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function copy(text) {
    return new Promise(function (resolve) {
      var done = false;
      function fin(ok) { if (!done) { done = true; resolve(ok); } }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { fin(true); }, function () { fin(tryExec(text)); });
          setTimeout(function () { if (!done) fin(tryExec(text)); }, 600);
          return;
        }
      } catch (e) {}
      fin(tryExec(text));
    });
  }

  // ---------- 页面侧证据 ----------
  function evidence() {
    var ev = [];
    try {
      var vs = D.querySelectorAll('video');
      ev.push('video元素数: ' + vs.length);
      for (var i = 0; i < vs.length && i < 3; i++) {
        var v = vs[i], src = v.currentSrc || v.src || '';
        ev.push('video#' + i + ': ' + (v.clientWidth || 0) + 'x' + (v.clientHeight || 0) + ' src=' + short(mask(src), 110) + ' rs=' + v.readyState + ' ns=' + v.networkState + ' paused=' + v.paused + (v.error ? ' err=' + v.error.code + '(' + v.error.message + ')' : '') + ' preload=' + v.preload);
      }
      var st = D.querySelectorAll('style'), fp = false;
      for (var s = 0; s < st.length; s++) { if ((st[s].textContent || '').indexOf('.gm-fp-wrapper') >= 0) { fp = true; break; } }
      ev.push('页面侧痕迹: HUD(#gm-vp-hud)=' + (D.getElementById('gm-vp-hud') ? '存在' : '无') + ' | .gm-fp-wrapper样式=' + (fp ? '有' : '无') + ' | body.gm-fp-body=' + (D.body && D.body.classList.contains('gm-fp-body') ? '有' : '无') + ' | 自诊断节点=' + (D.getElementById('gm-h5-diag-out') ? '存在' : '无') + ' | window.__gmH5DiagPing=' + (typeof W.__gmH5DiagPing) + ' | window.onurlchange=' + (typeof W.onurlchange));
    } catch (e) { ev.push('页面侧证据采集异常: ' + e.message); }
    return ev;
  }

  // ---------- 组装报告 ----------
  function build(raw, mode, rule) {
    out.push('=== 脚本运行诊断报告 v1（可直接粘贴给 AI） ===');
    var PROMPT = [
      '===== 给 AI 的提示词（脚本失效诊断；把整段发给任意 AI 即可）=====',
      '你是一名油猴脚本（Tampermonkey）开发/排障助手。用户的油猴脚本「HTML5视频播放工具」（他个人 GitHub 仓库的副本）疑似失效或行为异常。下面是从浏览器采集的诊断数据：URL 与脚本匹配规则的比对、脚本沙箱内的自诊断快照（版本/适配/视频/预加载/事件时间线/错误日志）、页面侧证据。请定位原因，并直接给出主脚本的更新，不要只给泛泛建议。',
      '',
      '【项目背景】',
      '- 仓库：https://github.com/vc68/html5-video-tools （public，可用 gh / curl 访问）',
      '- 唯一主脚本：html5-video-tools.user.js；固定安装/更新链接：https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js 。能联网就先读取该文件全文和 README.md，在最新版基础上改；不能联网就明确说明，并给出可直接落地的补丁代码。',
      '- 脚本来源：Greasy Fork「HTML5视频播放工具」（原作者 xinggsf，MIT）的副本 + 用户改动：ASCII 文件名、@updateURL/@downloadURL 指向本仓库、追加若干 @match、尾部追加「预加载模块」（标记 // ===== 预加载模块 ... start/end =====）和「自诊断模块」（标记 // ===== 自诊断模块 ... start/end =====，通过 document 事件 gm-h5-diag-req + 隐藏节点 #gm-h5-diag-out 响应书签查询；2.0.5 起才有）。',
      '- 结构：顶部元数据块 → MSG/i18n 文案 → router 站点适配表（按主域名配按钮选择器/shellCSS）→ app 对象（init/hotKey/checkUI 等）→ actList 快捷键表 → 预加载模块 → 自诊断模块。',
      '',
      '【排障顺序（先对号入座）】',
      '1. [URL 规则匹配] 显示「不匹配任何 @match/@include」或被 @exclude 排除 → 脚本根本没被注入 → 新增/修正 @match 或 @exclude。',
      '2. 匹配但「自诊断响应: 无」→ 已注入但启动即失败：@require 的 CDN（jsdelivr 的 vue/jquery）加载失败、语法错误、被站点 CSP 拦截、早期异常；若用户版本低于 2.0.5 则只是还没有自诊断模块，先让用户更新再测。',
      '3. 有响应但 video 为 null / 尺寸 0x0 / inShadow=true / err 非空 → 找 video 或 Shadow DOM 处理逻辑问题。',
      '4. app.inited=false、hasRouter=false、mvShell 为空或已脱离 DOM、hotkeys.count=0 → 初始化或站点适配（router 选择器）问题。',
      '5. 时间线/JS错误/Promise拒绝/资源加载失败 里有异常 → 直接修对应代码。',
      '',
      '【硬性规则】',
      '1. 所有修复/适配一律并入 html5-video-tools.user.js，禁止新建独立 .user.js，禁止改文件名（固定链接依赖它）。',
      '2. @name 与 @namespace 保持不变（否则管理器会识别成新脚本）；改完必须递增 @version（如 2.0.6 → 2.0.7）。',
      '3. 保留原作者版权与 MIT 许可声明；不要删已有站点的 @match / router 适配。',
      '4. 需要跨域请求用 GM_xmlhttpRequest（脚本已 @grant GM_xmlhttpRequest、@connect *）。',
      '',
      '【你要输出】',
      '1) 原因判断（对应上面第几类）2) 关键证据 3) 改动点 4) 修改后的完整 html5-video-tools.user.js 或精确 patch 5) 用户侧更新步骤（Tampermonkey 检查更新；需要提交时给出 commit message 与 git push 命令）',
      '',
      '【诊断数据】（由「脚本诊断」书签采集）'
    ];
    for (var pi = 0; pi < PROMPT.length; pi++) out.push(PROMPT[pi]);
    out.push('');
    out.push('[页面]');
    L('URL', short(location.href, 200));
    L('主机', location.hostname);
    L('标题', short(D.title, 80));
    L('时间', new Date().toLocaleString('zh-CN'));
    L('UA', navigator.userAgent);
    L('视口', W.innerWidth + 'x' + W.innerHeight + ' dpr=' + (W.devicePixelRatio || 1));

    out.push('');
    out.push('[URL 规则匹配]（对照主脚本头部的 @match/@include/@exclude，规则表为书签内置快照）');
    if (rule.excluded.length) L('被 @exclude 排除', rule.excluded.join(' | ') + ' → 脚本不会注入');
    else L('@exclude', '未被排除');
    L('匹配 @match', rule.matched.length ? rule.matched.join(' | ') : '无');
    L('匹配 @include', rule.included.length ? rule.included.join(' | ') : '无');
    if (!rule.matched.length && !rule.included.length) L('结论', '不匹配任何规则 → Tampermonkey 不会注入脚本，需要新增 @match');

    out.push('');
    out.push('[脚本自诊断响应]');
    if (!raw) {
      L('状态', '无响应（等了约 0.9 秒）→ 可能：脚本未注入 / 注入即失败（@require CDN 加载失败、语法错误、CSP、早期异常）/ 已装版本 < 2.0.5 还没有自诊断模块');
    } else {
      L('获取方式', mode);
      var snap = null;
      try { snap = JSON.parse(raw); } catch (e) { L('解析', '失败: ' + e.message); }
      if (snap) {
        if (snap.error) L('快照错误', snap.error);
        var sc = snap.script || {};
        L('脚本', (sc.name || '?') + ' v' + (sc.version || '?') + ' · GM API: ' + JSON.stringify(sc.api || {}));
        var pg = snap.page || {};
        L('路由', 'u=' + pg.routerKey + ' hasRouter=' + pg.hasRouter + ' isLive=' + pg.isLive + ' path=' + short(pg.path, 60));
        var ap = snap.app || {};
        L('app', 'inited=' + ap.inited + ' vCount=' + ap.vCount + ' findMV=' + ap.findMV + ' mvShell=' + (ap.mvShell || 'null') + ' rawProps=' + ap.rawProps + ' bodyReady=' + ap.bodyReady);
        var vd = snap.video;
        if (vd) L('video', 'connected=' + vd.connected + ' ' + vd.size + ' ' + vd.srcType + ' src=' + short(vd.src, 110) + ' rs=' + vd.readyState + ' ns=' + vd.networkState + ' paused=' + vd.paused + ' err=' + vd.error + ' current=' + vd.currentTime + '/' + vd.duration + ' rate=' + vd.rate + ' res=' + vd.res + ' ahead=' + vd.ahead + 's preload=' + vd.preload + ' inShadow=' + vd.inShadow);
        else L('video', 'null（脚本还没找到 video 元素）');
        var hk = snap.hotkeys || {};
        L('热键', 'count=' + hk.count + ' keys=' + short(hk.keys, 200));
        var pl = snap.preload || {};
        L('预载', 'auto=' + pl.auto + ' hud=' + (pl.hud || 'null'));
        L('cfg', JSON.stringify(snap.cfg || {}));
        L('页面播放器脚本', (snap.playerScripts || []).join(' | ') || '无');
        out.push('--- 事件时间线与日志（最近 ' + ((snap.logs || []).length) + ' 条）---');
        (snap.logs || []).forEach(function (ln) { out.push(ln); });
      } else if (raw) {
        out.push('原始响应: ' + short(raw, 1500));
      }
    }

    out.push('');
    out.push('[页面侧证据]（书签在页面上下文能看到的东西）');
    evidence().forEach(function (ln) { out.push(ln); });
    out.push('');
    out.push('[书签内置规则快照] @match ' + RULES.match.length + ' 条 / @include ' + RULES.include.length + ' 条 / @exclude ' + RULES.exclude.length + ' 条（可能落后于最新脚本，以仓库文件为准）');

    var text = out.join('\n');
    if (text.length > 9500) text = text.slice(0, 9500) + '\n…(已截断)';
    copy(text).then(function (ok) {
      if (ok) toast('脚本诊断完成，已复制 ' + text.length + ' 字符，直接粘贴给 AI 即可 ✓');
      else fallback(text);
    });
  }

  // ---------- 执行 ----------
  try {
    var rule = ruleMatch();
    var id = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    W.__gmH5DiagReq = id;
    var raw = '', mode = '';
    try {
      if (typeof W.__gmH5DiagPing === 'function') { raw = W.__gmH5DiagPing(id) || ''; if (raw) mode = '同步调用 window.__gmH5DiagPing'; }
    } catch (e) {}
    if (raw) { build(raw, mode, rule); return; }
    toast('正在查询脚本自诊断…');
    try { D.dispatchEvent(new CustomEvent('gm-h5-diag-req')); } catch (e) {}
    var t0 = Date.now();
    var iv = setInterval(function () {
      var el = D.getElementById('gm-h5-diag-out');
      var got = '';
      if (el && el.getAttribute('data-id') === id) got = el.textContent || '';
      if (got || Date.now() - t0 > 900) {
        clearInterval(iv);
        build(got, got ? 'document 事件 + #gm-h5-diag-out' : '', rule);
      }
    }, 60);
  } catch (e) {
    toast('脚本诊断出错: ' + e.message, true);
  }
})();

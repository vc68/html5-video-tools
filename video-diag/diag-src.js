(function () {
  var W = window, D = document;
  var out = [];
  function L(k, v) { out.push(k + ': ' + v); }
  function fmt(n, d) { d = d === undefined ? 1 : d; var p = Math.pow(10, d); return (Math.round(n * p) / p).toFixed(d); }
  function short(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) + '…' : s; }
  function ms(n) { return n >= 1048576 ? fmt(n / 1048576, 1) + 'MB' : n >= 1024 ? fmt(n / 1024, 1) + 'KB' : (n | 0) + 'B'; }
  function stripQuery(u) { return String(u || '').replace(/([?&][^=&#]+)=[^&#]*/g, '$1=***'); }

  var vids = [];
  (function collect(doc, tag) {
    try {
      var list = doc.querySelectorAll('video');
      for (var i = 0; i < list.length; i++) vids.push({ v: list[i], tag: tag + '#' + i });
      var fr = doc.querySelectorAll('iframe');
      for (var j = 0; j < fr.length; j++) {
        try {
          var cd = fr[j].contentDocument;
          if (cd && cd.querySelectorAll) collect(cd, tag + '>iframe' + j);
        } catch (e) {}
      }
    } catch (e) {}
  })(D, 'doc');

  function area(x) { return (x.v.clientWidth || 0) * (x.v.clientHeight || 0); }
  vids.sort(function (a, b) { return area(b) - area(a); });
  var main = vids[0] ? vids[0].v : null;

  // ---------- 基础信息 ----------
  out.push('=== 视频诊断报告 v3（可直接粘贴给 AI） ===');
  var PROMPT = [
    '===== 给 AI 的提示词（把整段发给任意 AI 即可，它会据此直接更新脚本）=====',
    '你是一名油猴脚本（Tampermonkey）开发助手。用户遇到了视频站点未被适配、或缓冲/拖动慢的问题，下面是从浏览器采集的诊断数据。请直接帮用户更新他的脚本，不要只给泛泛建议。',
    '',
    '【项目背景】',
    '- 仓库：https://github.com/vc68/html5-video-tools （public，可用 gh / curl 访问）',
    '- 唯一主脚本：html5-video-tools.user.js；固定安装/更新链接：https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js 。能联网就先读取该文件全文和 README.md，在最新版基础上改；不能联网就明确说明，并给出可直接落地的补丁代码。',
    '- 脚本来源：Greasy Fork「HTML5视频播放工具」（原作者 xinggsf，MIT）的副本 + 用户改动：ASCII 文件名、@updateURL/@downloadURL 指向本仓库、追加若干 @match、尾部追加「预加载模块」（标记 // ===== 预加载模块 ... start/end =====；GM_xmlhttpRequest 4 并发 8MB 分片整段预载直链 MP4 → Blob → 无缝替换 video.src；右下角 HUD；自动预载开关 autoPreloadOn()：preloadHosts[host] > 全局 autoPreload > 内置默认仅 whoreshub）。',
    '- 结构：顶部元数据块 → MSG/i18n 文案 → router 站点适配表（按主域名配按钮选择器/shellCSS）→ app 对象（init/hotKey/checkUI 等）→ actList 快捷键表 → 预加载模块 → 自诊断模块（// ===== 自诊断模块 ... start/end =====，2.0.5 起；document 事件 gm-h5-diag-req + #gm-h5-diag-out 响应书签查询）。',
    '',
    '【硬性规则】',
    '1. 所有新功能/站点适配一律并入 html5-video-tools.user.js，禁止新建独立 .user.js，禁止改文件名（固定链接依赖它）。',
    '2. @name 与 @namespace 保持不变（否则管理器会识别成新脚本）；改完必须递增 @version（如 2.0.6 → 2.0.7）。',
    '3. 保留原作者版权与 MIT 许可声明；不要删已有站点的 @match / router 适配。',
    '4. 需要跨域请求用 GM_xmlhttpRequest（脚本已 @grant GM_xmlhttpRequest、@connect *）。',
    '5. 直链 MP4 慢/拖动卡 → 优先复用或扩展现有预加载模块（加 @match，并在预载模块 autoPreloadOn 里让该域名返回 true，或让用户在菜单里开「本网站自动预载」）；MSE/分片流 → 改播放器参数或 hook 构造函数；先看 [源探测] 是否 CORS 被拦、[缓冲观测]/[拖动测速] 的瓶颈线索再决定方案。',
    '',
    '【你要输出】',
    '1) 诊断结论（引用关键数字：源类型、CORS、缓冲提前量、下载/消耗倍速、seek 耗时）',
    '2) 具体改动点（@match / router / 预加载模块参数 / 版本号）',
    '3) 修改后的完整 html5-video-tools.user.js，或精确到行的 patch',
    '4) 用户侧更新步骤（Tampermonkey 检查更新；需要提交时给出 commit message 与 git push 命令）',
    '',
    '【诊断数据】（由视频诊断书签 v3 采集）'
  ];
  for (var pi = 0; pi < PROMPT.length; pi++) out.push(PROMPT[pi]);
  out.push('');
  out.push('[站点]');
  L('页面', short(location.href, 200));
  L('主机', location.hostname);
  L('建议@match', 'https://' + location.hostname + '/*');
  L('路径模式', location.pathname.replace(/[0-9a-f]{8,}/gi, '{hash}').replace(/\d+/g, '{n}'));
  L('标题', short(D.title, 80));
  L('时间', new Date().toLocaleString('zh-CN'));
  L('UA', navigator.userAgent);
  L('视口', W.innerWidth + 'x' + W.innerHeight + ' dpr=' + (W.devicePixelRatio || 1));

  var names = ['Hls', 'dashjs', 'videojs', 'DPlayer', 'Artplayer', 'xgplayer', 'Plyr', 'flvjs', 'mpegts', 'shaka', 'Aliplayer', 'TcPlayer', 'PolyvPlayer', 'Chimee', 'jessibuca', 'WasmPlayer', 'H265Player', 'YPlayer', 'Player', 'player', 'videoPlayer'];
  var libs = [];
  for (var i = 0; i < names.length; i++) {
    var val = null;
    try { val = W[names[i]]; } catch (e) {}
    if (val) libs.push(names[i] + '(' + (val.version || val.VERSION || typeof val) + ')');
  }
  var scripts = [];
  try {
    var ss = D.querySelectorAll('script[src]');
    for (var s = 0; s < ss.length; s++) {
      var u = ss[s].src;
      if (/hls|dash|video|player|plyr|xgplayer|dplayer|artplayer|flv|mpegts|shaka|aliplayer|tcplayer|chimee|jessibuca|wasm|webrtc/i.test(u) && !/jquery|vue|react|analytics|gtag|baidu|cnzz|polyfill/i.test(u)) scripts.push(short(u.replace(/^https?:\/\//, ''), 90));
    }
  } catch (e) {}
  out.push('');
  out.push('[播放器]');
  L('全局对象', libs.join(', ') || '未发现');
  L('播放器脚本', scripts.slice(0, 8).join(' | ') || '未发现');
  L('video数', vids.length);
  if (main) {
    var src0 = main.currentSrc || main.src || '';
    L('源类型', /^blob:/.test(src0) ? 'MSE(blob: 分片流)' : /^https?:/.test(src0) ? '直链(progressive)' : src0 ? '其他' : '无');
    L('源模式', short(stripQuery(src0), 160));
  }

  // ---------- video 元素 ----------
  var show = vids.slice(0, 3);
  for (var n = 0; n < show.length; n++) {
    var v = show[n].v;
    out.push('');
    out.push('[VIDEO ' + show[n].tag + ' ' + (v.clientWidth || 0) + 'x' + (v.clientHeight || 0) + (v === main ? ' 主' : '') + ']');
    L('src', short(stripQuery(v.currentSrc || v.src || ''), 140));
    L('状态', 'readyState=' + v.readyState + ' networkState=' + v.networkState + ' paused=' + v.paused + ' ended=' + v.ended + ' seeking=' + v.seeking + ' err=' + (v.error ? v.error.code + '(' + v.error.message + ')' : '无'));
    L('属性', 'preload=' + v.preload + ' autoplay=' + v.autoplay + ' muted=' + v.muted + ' controls=' + v.controls + ' loop=' + v.loop + ' crossOrigin=' + (v.crossOrigin || 'null'));
    L('时间', 'current=' + fmt(v.currentTime) + 's duration=' + (isFinite(v.duration) ? fmt(v.duration) + 's' : String(v.duration)) + ' rate=' + v.playbackRate);
    L('分辨率', (v.videoWidth || 0) + 'x' + (v.videoHeight || 0));
    var b = v.buffered, rs = [];
    for (var r = 0; r < b.length; r++) rs.push(fmt(b.start(r)) + '~' + fmt(b.end(r)));
    var end0 = b.length ? b.end(b.length - 1) : 0;
    L('已缓冲区间', rs.join(', ') || '空');
    L('缓冲提前量', fmt(Math.max(0, end0 - v.currentTime)) + 's');
    try {
      if (v.getVideoPlaybackQuality) {
        var q = v.getVideoPlaybackQuality();
        L('帧', 'total=' + q.totalVideoFrames + ' dropped=' + q.droppedVideoFrames + (q.totalVideoFrames ? ' (' + fmt(q.droppedVideoFrames / q.totalVideoFrames * 100, 1) + '%)' : ''));
      }
    } catch (e) {}
  }

  // 容器线索
  try {
    if (main) {
      var chain = [], e = main.parentElement, k = 0;
      while (e && e !== D.body && k < 4) {
        var d = e.tagName.toLowerCase();
        if (e.id) d += '#' + e.id;
        if (e.className && typeof e.className === 'string') d += '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.');
        chain.push(d);
        e = e.parentElement; k++;
      }
      if (chain.length) { out.push(''); out.push('[页面线索]'); L('video 祖先链', chain.join(' < ')); }
    }
  } catch (e) {}

  // ---------- 事件计数（等待/卡顿） ----------
  var ev = { waiting: 0, stalled: 0, waitingMs: 0, waitStart: 0 };
  if (main) {
    try {
      main.addEventListener('waiting', function () { ev.waiting++; if (!ev.waitStart) ev.waitStart = performance.now(); });
      main.addEventListener('stalled', function () { ev.stalled++; });
      main.addEventListener('playing', function () { if (ev.waitStart) { ev.waitingMs += performance.now() - ev.waitStart; ev.waitStart = 0; } });
    } catch (e) {}
  }

  // ---------- HUD ----------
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

  function snap(v, t0) {
    var b = v.buffered, end = b.length ? b.end(b.length - 1) : 0;
    return { ms: Math.round(performance.now() - t0), t: v.currentTime, ahead: Math.max(0, end - v.currentTime), paused: v.paused, rs: v.readyState, ns: v.networkState };
  }

  // ---------- 1. 源探测（CORS / 大小 / 码率） ----------
  function probe(done) {
    out.push('');
    out.push('[源探测]');
    var src = main ? (main.currentSrc || main.src || '') : '';
    if (!main) { L('结果', '无 video'); done(); return; }
    if (!/^https?:/.test(src)) { L('结果', 'blob:/MSE 流，跳过直链探测'); done(); return; }
    var t0 = performance.now(), finished = false;
    function fin() { if (!finished) { finished = true; done(); } }
    var tm = setTimeout(function () { if (!finished) { L('fetch Range', '超时(>4s)'); fin(); } }, 4000);
    fetch(src, { headers: { Range: 'bytes=0-0' }, cache: 'no-store', credentials: 'include' }).then(function (resp) {
      if (finished) return;
      var cr = resp.headers.get('Content-Range') || '';
      var ar = resp.headers.get('Accept-Ranges') || '?';
      var ct = resp.headers.get('Content-Type') || '?';
      var total = 0, m = cr.match(/\/(\d+)/);
      if (m) total = +m[1];
      L('fetch Range', 'HTTP ' + resp.status + ' · ' + Math.round(performance.now() - t0) + 'ms · Accept-Ranges=' + ar + ' · Content-Type=' + ct);
      if (total) {
        L('文件大小', ms(total));
        if (main.duration && isFinite(main.duration) && main.duration > 0) {
          var bps = total / main.duration;
          L('平均码率', fmt(bps * 8 / 1000, 0) + ' kbps ≈ ' + fmt(bps / 1024, 0) + ' KB/s（整段大小÷时长，估算）');
        }
      } else if (resp.status === 200) {
        L('说明', '服务端忽略 Range，返回 200');
      } else {
        L('文件大小', '未知（未返回 Content-Range）');
      }
      try { resp.body && resp.body.cancel && resp.body.cancel(); } catch (e) {}
      clearTimeout(tm); fin();
    }, function (err) {
      if (finished) return;
      L('fetch Range', '失败（' + (err && err.message || 'TypeError') + '）→ 页面内 fetch 被 CORS/网络拦截，需 GM_xmlhttpRequest 或 Service Worker 等绕过手段');
      clearTimeout(tm); fin();
    });
  }

  // ---------- 2. 缓冲观测 3 秒 ----------
  function sampleSeries(done) {
    out.push('');
    out.push('[缓冲观测 3.0s，每 0.5s 采样]');
    if (!main) { L('结果', '无 video'); done(); return; }
    var t0 = performance.now(), arr = [snap(main, t0)];
    var w0 = ev.waiting, wm0 = ev.waitingMs;
    var iv = setInterval(function () {
      arr.push(snap(main, t0));
      if (performance.now() - t0 >= 3000) {
        clearInterval(iv);
        for (var k = 0; k < arr.length; k++) {
          var x = arr[k];
          out.push('+' + fmt(x.ms / 1000, 1) + 's cur=' + fmt(x.t) + ' ahead=' + fmt(x.ahead) + ' rs=' + x.rs + ' ns=' + x.ns + (x.paused ? ' paused' : ''));
        }
        var a = arr[0], z = arr[arr.length - 1];
        var wall = (z.ms - a.ms) / 1000, dT = z.t - a.t, dA = z.ahead - a.ahead;
        if (wall > 0) {
          L('汇总', '墙钟 ' + fmt(wall) + 's：currentTime Δ' + fmt(dT) + 's（均速 ' + fmt(dT / wall, 2) + 'x，设定 rate=' + main.playbackRate + '）；缓冲末尾 Δ' + fmt(dA) + 's（下载速率 ' + fmt(dA / wall, 2) + ' 倍实时）；等待事件 waiting +' + (ev.waiting - w0) + ' 次 共 ' + Math.round((ev.waitingMs - wm0) + (ev.waitStart ? performance.now() - ev.waitStart : 0)) + 'ms');
          if (a.paused && z.paused) L('注', '采样期间视频处于暂停，数据只反映预取/空转');
          else if (dT / wall < main.playbackRate * 0.85) L('线索', '实际推进速度低于设定倍速 → 采样期间存在卡顿/等缓冲');
          else if (dA <= 0.05 * wall) L('线索', '缓冲末尾基本没涨 → 浏览器已停止下载（缓冲充足被节流，或网络停滞）');
          else if (dA / wall < main.playbackRate) L('线索', '下载速度低于当前消耗速度 → 长播必卡');
          else L('线索', '下载快于消耗，当前余量充足');
        }
        done();
      }
    }, 500);
  }

  // ---------- 3. 拖动测速（跳到 +300s 未缓冲处再恢复） ----------
  function seekTest(done) {
    out.push('');
    out.push('[拖动测速]（自动跳到未缓冲处再恢复原进度）');
    if (!main) { L('结果', '无 video'); done(); return; }
    if (!isFinite(main.duration) || main.duration < 120) { L('结果', '时长过短或直播流，跳过'); done(); return; }
    var origT = main.currentTime, wasPaused = main.paused, rate = main.playbackRate;
    var target = origT + 300;
    if (target > main.duration - 10) target = Math.max(10, main.duration - Math.max(60, main.duration * 0.1));
    if (target <= origT + 30) target = Math.min(main.duration - 5, origT + Math.max(60, (main.duration - origT) / 2));
    var res = { target: target, from: origT };
    var t0 = performance.now(), tSeeked = 0, tReady = 0, finished = false;
    var wBefore = ev.waiting, wmBefore = ev.waitingMs;
    var pollIv = 0;
    function finish() {
      if (finished) return; finished = true;
      clearInterval(pollIv);
      try { main.removeEventListener('seeked', onSeeked); main.removeEventListener('canplay', onReady); main.removeEventListener('playing', onReady); } catch (e) {}
      res.seekedMs = tSeeked ? Math.round(tSeeked - t0) : -1;
      res.readyMs = tReady ? Math.round(tReady - t0) : -1;
      res.waiting = ev.waiting - wBefore;
      res.waitingMs = Math.round((ev.waitingMs - wmBefore) + (ev.waitStart ? performance.now() - ev.waitStart : 0));
      L('跳转', '从 ' + fmt(origT) + 's → ' + fmt(target) + 's（' + (wasPaused ? '原为暂停' : '原为播放') + '）');
      L('seeked 事件', res.seekedMs >= 0 ? res.seekedMs + 'ms' : '超时(>5s)');
      L('到可播状态', res.readyMs >= 0 ? res.readyMs + 'ms（readyState≥3/canplay）' : '超时(>5s)');
      L('期间等待', 'waiting ' + res.waiting + ' 次 共 ' + res.waitingMs + 'ms');
      var t1 = performance.now(), restored = false;
      function onRestored() {
        if (restored) return; restored = true;
        try { main.removeEventListener('seeked', onRestored); } catch (e) {}
        L('恢复原进度', Math.round(performance.now() - t1) + 'ms');
        try { main.playbackRate = rate; } catch (e) {}
        if (!wasPaused) { var p = main.play(); if (p && p.catch) p.catch(function () {}); } else { try { main.pause(); } catch (e) {} }
        done();
      }
      try { main.addEventListener('seeked', onRestored); main.currentTime = origT; } catch (e) { onRestored(); }
      setTimeout(function () { if (!restored) { restored = true; try { main.removeEventListener('seeked', onRestored); } catch (e) {} L('恢复原进度', '超时'); if (!wasPaused) { try { var p2 = main.play(); } catch (e) {} } done(); } }, 3000);
    }
    function onSeeked() { if (!tSeeked) tSeeked = performance.now(); }
    function onReady() { if (!tReady) { tReady = performance.now(); } finish(); }
    try {
      main.addEventListener('seeked', onSeeked);
      main.addEventListener('canplay', onReady);
      main.addEventListener('playing', onReady);
    } catch (e) {}
    pollIv = setInterval(function () {
      if (finished) return;
      if (tSeeked && main.readyState >= 3 && !tReady) { tReady = performance.now(); finish(); }
    }, 100);
    setTimeout(function () { if (!finished) finish(); }, 5000);
    try { main.currentTime = target; } catch (e) { finish(); }
  }

  // ---------- 4. 媒体请求 ----------
  function listRequests() {
    var res = [];
    try { res = performance.getEntriesByType('resource') || []; } catch (e) {}
    function isMedia(e) {
      var t = e.initiatorType, nm = e.name || '';
      return t === 'video' || t === 'audio' || /\.(m3u8|mpd|ts|m4s|mp4|flv|m4a|aac|webm|mkv|key|mp3)(\?|$|#|\/)/i.test(nm) || /(segment|frag|chunk|mime|hls|dash|mediasegment|remote_control)/i.test(nm);
    }
    var mr = [];
    for (var a = 0; a < res.length; a++) if (isMedia(res[a])) mr.push(res[a]);
    out.push('');
    out.push('[媒体请求] ResourceTiming 共 ' + mr.length + ' 条（进行中的请求不会出现；跨域大小可能为 ?）');
    var tail = mr.slice(-14);
    for (var c = 0; c < tail.length; c++) {
      var e2 = tail[c], sz2 = e2.transferSize || e2.encodedBodySize || 0;
      out.push('REQ ' + Math.round(e2.duration) + 'ms ' + (sz2 ? ms(sz2) : '?') + ' ' + (e2.initiatorType || '?') + ' ' + short(stripQuery((e2.name || '').replace(/^https?:\/\//, '')), 110));
    }
  }

  // ---------- 汇总 ----------
  function finish() {
    listRequests();
    var text = out.join('\n');
    if (text.length > 8500) text = text.slice(0, 8500) + '\n…(已截断)';
    copy(text).then(function (ok) {
      if (ok) toast('诊断完成，已复制 ' + text.length + ' 字符，直接粘贴给 AI 即可 ✓');
      else fallback(text);
    });
  }

  (async function () {
    try {
      if (!main) { L('提示', '页面未找到 video 元素（可能在跨域 iframe 内，或还没加载出播放器）'); finish(); return; }
      toast('诊断中：源探测…');
      await new Promise(function (r) { probe(r); });
      toast('诊断中：缓冲观测 3 秒…');
      await new Promise(function (r) { sampleSeries(r); });
      toast('诊断中：拖动测速（会短暂跳进度并恢复）…');
      await new Promise(function (r) { seekTest(r); });
      finish();
    } catch (e) {
      L('诊断异常', e && e.message ? e.message : String(e));
      try { finish(); } catch (e2) { toast('诊断出错: ' + e.message, true); }
    }
  })();
})();

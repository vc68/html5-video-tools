(function () {
  var W = window, D = document;
  var out = [];
  function L(k, v) { out.push(k + ': ' + v); }
  function fmt(n, d) { d = d === undefined ? 1 : d; var p = Math.pow(10, d); return (Math.round(n * p) / p).toFixed(d); }
  function short(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) + '…' : s; }
  function ms(n) { return n >= 1048576 ? fmt(n / 1048576, 2) + 'MB' : n >= 1024 ? fmt(n / 1024, 1) + 'KB' : (n | 0) + 'B'; }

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

  out.push('=== 视频诊断报告 v2 ===');
  L('时间', new Date().toLocaleString('zh-CN'));
  L('页面', short(location.href, 200));
  L('标题', short(D.title, 80));
  L('UA', navigator.userAgent);
  L('视口', W.innerWidth + 'x' + W.innerHeight + ' dpr=' + (W.devicePixelRatio || 1));

  var names = ['Hls', 'dashjs', 'videojs', 'DPlayer', 'Artplayer', 'xgplayer', 'Plyr', 'flvjs', 'mpegts', 'shaka', 'Aliplayer', 'TcPlayer', 'PolyvPlayer', 'Chimee', 'jessibuca', 'WasmPlayer', 'H265Player', 'YPlayer', 'Player', 'player', 'videoPlayer'];
  var libs = [];
  for (var i = 0; i < names.length; i++) {
    var val = null;
    try { val = W[names[i]]; } catch (e) {}
    if (val) libs.push(names[i] + '(' + (val.version || val.VERSION || typeof val) + ')');
  }
  L('播放器全局对象', libs.join(', ') || '未发现');

  var scripts = [];
  try {
    var ss = D.querySelectorAll('script[src]');
    for (var s = 0; s < ss.length; s++) {
      var u = ss[s].src;
      if (/hls|dash|video|player|plyr|xgplayer|dplayer|artplayer|flv|mpegts|shaka|aliplayer|tcplayer|chimee|jessibuca|wasm|webrtc/i.test(u) && !/jquery|vue|react|analytics|gtag|baidu|cnzz|polyfill/i.test(u)) scripts.push(short(u.replace(/^https?:\/\//, ''), 90));
    }
  } catch (e) {}
  L('播放器脚本', scripts.slice(0, 8).join(' | ') || '未发现');

  L('video 元素数', vids.length);
  var show = vids.slice(0, 3);
  for (var n = 0; n < show.length; n++) {
    var v = show[n].v;
    out.push('--- VIDEO ' + show[n].tag + ' ' + (v.clientWidth || 0) + 'x' + (v.clientHeight || 0) + (v === main ? ' [主]' : '') + ' ---');
    var src = v.currentSrc || v.src || '';
    L('src', short(src, 150));
    L('类型', /^blob:/.test(src) ? 'MSE(blob:)' : /^https?:/.test(src) ? '直链' : src ? '其他' : '无');
    L('状态', 'readyState=' + v.readyState + ' networkState=' + v.networkState + ' paused=' + v.paused + ' ended=' + v.ended + ' seeking=' + v.seeking + ' err=' + (v.error ? v.error.code + '(' + v.error.message + ')' : '无'));
    L('属性', 'preload=' + v.preload + ' autoplay=' + v.autoplay + ' muted=' + v.muted + ' controls=' + v.controls + ' loop=' + v.loop + ' crossOrigin=' + (v.crossOrigin || 'null'));
    L('时间', 'current=' + fmt(v.currentTime) + 's duration=' + (isFinite(v.duration) ? fmt(v.duration) + 's' : String(v.duration)) + ' rate=' + v.playbackRate);
    L('分辨率', (v.videoWidth || 0) + 'x' + (v.videoHeight || 0));
    var b = v.buffered, rs = [];
    for (var r = 0; r < b.length; r++) rs.push(fmt(b.start(r)) + '~' + fmt(b.end(r)));
    var end = b.length ? b.end(b.length - 1) : 0;
    L('已缓冲区间', rs.join(', ') || '空');
    L('缓冲提前量', fmt(Math.max(0, end - v.currentTime)) + 's');
    try {
      if (v.getVideoPlaybackQuality) {
        var q = v.getVideoPlaybackQuality();
        L('帧质量', 'total=' + q.totalVideoFrames + ' dropped=' + q.droppedVideoFrames);
      }
    } catch (e) {}
  }

  var res = [];
  try { res = performance.getEntriesByType('resource') || []; } catch (e) {}
  function isMedia(e) {
    var t = e.initiatorType, nm = e.name || '';
    return t === 'video' || t === 'audio' || /\.(m3u8|mpd|ts|m4s|mp4|flv|m4a|aac|webm|mkv|key|mp3)(\?|$|#)/i.test(nm) || /(segment|frag|chunk|mime|hls|dash|mediasegment)/i.test(nm);
  }
  var mr = [];
  for (var a = 0; a < res.length; a++) if (isMedia(res[a])) mr.push(res[a]);
  L('媒体请求数(ResourceTiming)', mr.length);
  var tail = mr.slice(-12);
  for (var c = 0; c < tail.length; c++) {
    var e2 = tail[c], sz2 = e2.transferSize || e2.encodedBodySize || 0;
    out.push('REQ ' + Math.round(e2.duration) + 'ms ' + (sz2 ? ms(sz2) : '?') + ' ' + (e2.initiatorType || '?') + ' ' + short((e2.name || '').replace(/^https?:\/\//, ''), 110));
  }

  function snap(v) {
    var b = v.buffered, end = b.length ? b.end(b.length - 1) : 0;
    return { t: v.currentTime, ahead: Math.max(0, end - v.currentTime), paused: v.paused, rs: v.readyState, ns: v.networkState };
  }
  var s0 = main ? snap(main) : null;
  var tStart = performance.now();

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
    setTimeout(function () { if (el.parentNode && el.getAttribute('data-kind') === 'toast') el.parentNode.removeChild(el); }, 4500);
  }
  function fallback(text) {
    var el = ui();
    el.setAttribute('data-kind', 'fallback');
    el.style.width = '640px';
    el.textContent = '';
    var t = D.createElement('div');
    t.textContent = '自动复制失败，内容已全选，请按 Ctrl+C 复制：';
    t.style.cssText = 'margin-bottom:8px;font:13px/1.6 sans-serif;';
    var ta = D.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'width:100%;height:260px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:6px;padding:8px;font:12px/1.5 monospace;box-sizing:border-box;';
    el.appendChild(t); el.appendChild(ta);
    ta.focus(); ta.select();
    el.addEventListener('click', function (ev) { if (ev.target === el && el.parentNode) el.parentNode.removeChild(el); });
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

  var fileTotal = 0;

  function measure(src, offsets, msMax) {
    return new Promise(function (resolve) {
      var ac = null;
      try { ac = new AbortController(); } catch (e) {}
      var total = 0, t0 = performance.now(), err = '', finished = 0;
      var timer = setTimeout(function () { try { ac && ac.abort(); } catch (e) {} }, msMax);
      function done() { clearTimeout(timer); resolve({ bytes: total, sec: (performance.now() - t0) / 1000, err: err }); }
      var left = offsets.length;
      if (!left) { clearTimeout(timer); resolve({ bytes: 0, sec: 0, err: 'no range' }); return; }
      offsets.forEach(function (off) {
        var endB = off + 16 * 1048576 - 1;
        if (fileTotal && endB > fileTotal - 1) endB = fileTotal - 1;
        var opt = { headers: { Range: 'bytes=' + off + '-' + endB }, cache: 'no-store', credentials: 'include' };
        if (ac) opt.signal = ac.signal;
        fetch(src, opt).then(function (resp) {
          if (!resp.ok) { err = 'HTTP ' + resp.status; left--; if (!left) done(); return; }
          if (!resp.body || !resp.body.getReader) { left--; if (!left) done(); return; }
          var rd = resp.body.getReader();
          (function pump() {
            rd.read().then(function (x) {
              if (x.done) { left--; if (!left) done(); return; }
              total += x.value.length;
              pump();
            }, function (e) {
              left--; if (e && e.name !== 'AbortError') err = err || (e.message || 'aborted');
              if (!left) done();
            });
          })();
        }, function (e) {
          if (e && e.name !== 'AbortError') err = err || (e.message || 'fetch failed');
          left--; if (!left) done();
        });
      });
    });
  }

  async function speedRun() {
    out.push('--- 带宽实测 ---');
    if (!main) { L('带宽实测', '未找到 video 元素'); return; }
    var src = main.currentSrc || main.src || '';
    if (!/^https?:/.test(src)) { L('带宽实测', '当前是 blob:/MSE 分片流，不做直链测速'); return; }
    var dur = main.duration;
    try {
      var r0 = await fetch(src, { headers: { Range: 'bytes=0-0' }, cache: 'no-store', credentials: 'include' });
      var cr = (r0.headers.get('Content-Range') || '') + ' | status=' + r0.status + ' | accept-ranges=' + (r0.headers.get('Accept-Ranges') || '?');
      var m = cr.match(/\/(\d+)/);
      if (m) fileTotal = +m[1];
      try { r0.body && r0.body.cancel && r0.body.cancel(); } catch (e) {}
    } catch (e) {
      L('带宽实测', '无法 fetch 当前 src（可能跨域被 CORS 拦截）: ' + (e.message || e));
      return;
    }
    L('文件大小', (fileTotal ? ms(fileTotal) : '未知') + (fileTotal ? '（Content-Range 探测成功）' : '（Content-Range 未返回，可能不支持 Range）'));
    var bps = 0;
    if (fileTotal && isFinite(dur) && dur > 0) {
      bps = fileTotal / dur;
      L('平均码率', fmt(bps * 8 / 1000, 0) + ' kbps ≈ ' + fmt(bps / 1024, 0) + ' KB/s（整段大小÷时长，估算值）');
    }
    var off1 = fileTotal ? Math.floor(fileTotal * 0.5) : 0;
    var r1 = await measure(src, [off1], 2000);
    var k1 = r1.bytes / 1024 / Math.max(0.05, r1.sec);
    var line1 = '单连接: ' + fmt(r1.sec, 2) + 's 下载 ' + ms(r1.bytes) + ' → ' + fmt(k1, 0) + ' KB/s (' + fmt(k1 * 8 / 1000, 1) + ' Mbps)';
    if (bps) line1 += ' → 可支撑 ' + fmt((k1 * 1024) / bps, 2) + ' 倍实时播放';
    if (r1.err) line1 += ' [' + r1.err + ']';
    L('测速1', line1);
    var offs = fileTotal ? [Math.floor(fileTotal * 0.55), Math.floor(fileTotal * 0.65), Math.floor(fileTotal * 0.75)] : [0, 16 * 1048576, 32 * 1048576];
    var r3 = await measure(src, offs, 1500);
    var k3 = r3.bytes / 1024 / Math.max(0.05, r3.sec);
    var line3 = '3并发: ' + fmt(r3.sec, 2) + 's 合计 ' + ms(r3.bytes) + ' → ' + fmt(k3, 0) + ' KB/s (' + fmt(k3 * 8 / 1000, 1) + ' Mbps)';
    if (k1 > 0) line3 += '，是单连接的 ' + fmt(k3 / k1, 1) + ' 倍';
    if (r3.err) line3 += ' [' + r3.err + ']';
    L('测速2', line3);
    L('说明', '测速与视频播放共用带宽、互相抢占，结果偏保守；若单连接≈多并发，说明瓶颈在出口带宽；若并发明显更快，说明单连接被限速');
  }

  function finish() {
    if (main && s0) {
      var s1 = snap(main);
      out.push('--- 测试窗口采样（约 ' + fmt((performance.now() - tStart) / 1000, 1) + 's，测速期间抢带宽，仅供参考） ---');
      L('当前时间', fmt(s0.t) + 's → ' + fmt(s1.t) + 's (Δ' + fmt(s1.t - s0.t) + 's)');
      L('缓冲提前量', fmt(s0.ahead) + 's → ' + fmt(s1.ahead) + 's (Δ' + (s1.ahead - s0.ahead >= 0 ? '+' : '') + fmt(s1.ahead - s0.ahead) + 's)');
      L('采样末状态', 'paused=' + s1.paused + ' readyState=' + s1.rs + ' networkState=' + s1.ns);
    }
    var text = out.join('\n');
    if (text.length > 7500) text = text.slice(0, 7500) + '\n…(已截断)';
    copy(text).then(function (ok) {
      if (ok) toast('诊断完成，已复制 ' + text.length + ' 字符到剪贴板，直接粘贴给 AI ✓');
      else fallback(text);
    });
  }

  (async function () {
    try {
      toast('正在测速（约 4 秒）…');
      await speedRun();
    } catch (e) { L('带宽实测', '出错: ' + (e && e.message ? e.message : e)); }
    try { finish(); } catch (e) { toast('诊断出错: ' + e.message, true); }
  })();
})();

(function () {
  var W = window, D = document;
  var out = [];
  function L(k, v) { out.push(k + ': ' + v); }
  function fmt(n, d) { d = d === undefined ? 1 : d; var p = Math.pow(10, d); return (Math.round(n * p) / p).toFixed(d); }
  function short(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) + '…' : s; }
  function ms(n) { return n >= 1048576 ? fmt(n / 1048576, 1) + 'MB' : n >= 1024 ? fmt(n / 1024, 1) + 'KB' : (n | 0) + 'B'; }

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

  out.push('=== 视频诊断报告 v1 ===');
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
    L('src', short(src, 180));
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
  var tb = 0, tt = 0, sized = 0;
  for (var a2 = 0; a2 < mr.length; a2++) {
    var e = mr[a2], sz = e.transferSize || e.encodedBodySize || 0;
    if (e.duration > 0) { tt += e.duration; tb += sz; if (sz > 0) sized++; }
  }
  if (sized > 0 && tt >= 300 && tb >= 51200) {
    L('媒体平均吞吐(估算)', fmt(tb / 1024 / (tt / 1000), 0) + ' KB/s（' + sized + '/' + mr.length + ' 条可见大小，合计 ' + ms(tb) + ' / ' + fmt(tt / 1000, 1) + 's；仅统计已完成的请求，进行中的不算）');
  } else if (mr.length) {
    L('媒体平均吞吐(估算)', '数据不足/跨域未暴露大小（完成的分片太少，或缺少 Timing-Allow-Origin）');
  } else {
    L('媒体平均吞吐(估算)', '无可见媒体请求（请求未完成、来自 Worker/跨域 iframe 或被浏览器隐藏）');
  }
  var tail = mr.slice(-20);
  for (var c = 0; c < tail.length; c++) {
    var e2 = tail[c], sz2 = e2.transferSize || e2.encodedBodySize || 0;
    out.push('REQ ' + Math.round(e2.duration) + 'ms ' + (sz2 ? ms(sz2) : '?') + ' ' + (e2.initiatorType || '?') + ' ' + short((e2.name || '').replace(/^https?:\/\//, ''), 130));
  }

  function snap(v) {
    var b = v.buffered, end = b.length ? b.end(b.length - 1) : 0;
    return { t: v.currentTime, ahead: Math.max(0, end - v.currentTime), paused: v.paused, rs: v.readyState, ns: v.networkState };
  }
  var s0 = main ? snap(main) : null;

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
    el.style.width = 'auto';
    el.textContent = msg;
    el.style.color = err ? '#ffb4b4' : '#e6edf3';
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4500);
  }
  function fallback(text) {
    var el = ui();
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

  function finish() {
    if (main && s0) {
      var s1 = snap(main);
      out.push('--- 2.2 秒采样 ---');
      L('当前时间', fmt(s0.t) + 's → ' + fmt(s1.t) + 's (Δ' + fmt(s1.t - s0.t) + 's)');
      L('缓冲提前量', fmt(s0.ahead) + 's → ' + fmt(s1.ahead) + 's (Δ' + (s1.ahead - s0.ahead >= 0 ? '+' : '') + fmt(s1.ahead - s0.ahead) + 's)');
      L('采样末状态', 'paused=' + s1.paused + ' readyState=' + s1.rs + ' networkState=' + s1.ns);
      if (!s1.paused && s1.t - s0.t > 0.2) {
        var dAhead = s1.ahead - s0.ahead, dT = s1.t - s0.t, rate = dAhead / dT;
        var desc = dAhead <= -0.8 * dT ? '当前没有在下载（播放器认为缓冲已够/已下完/被节流）' : rate < 1 ? '下载追不上播放（会卡）' : '下载快于播放（健康）';
        L('缓冲增速', fmt(rate, 2) + ' 倍实时 — ' + desc);
      }
    }
    var text = out.join('\n');
    if (text.length > 7500) text = text.slice(0, 7500) + '\n…(已截断)';
    copy(text).then(function (ok) {
      if (ok) toast('诊断完成，已复制 ' + text.length + ' 字符到剪贴板，直接粘贴给 AI ✓');
      else fallback(text);
    });
  }

  try {
    toast('正在采样 2.2 秒…');
    setTimeout(function () {
      try { finish(); } catch (e) { toast('诊断出错: ' + e.message, true); }
    }, 2200);
  } catch (e) { toast('诊断出错: ' + e.message, true); }
})();

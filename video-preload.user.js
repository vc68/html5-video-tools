// ==UserScript==
// @name         视频预加载加速（直链 MP4 / KVS）
// @name:en      Video Preload Booster (direct MP4 / KVS)
// @namespace    https://github.com/vc68
// @version      1.0.0
// @description  对 KVS(kt_player) 等直链 MP4 站点并行整段预载视频，完成后无缝切换到本地 Blob 源，任意拖动进度条不卡顿
// @author       vc68
// @license      MIT
// @homepageURL  https://github.com/vc68/html5-video-tools
// @supportURL   https://github.com/vc68/html5-video-tools/issues
// @downloadURL  https://raw.githubusercontent.com/vc68/html5-video-tools/main/video-preload.user.js
// @updateURL    https://raw.githubusercontent.com/vc68/html5-video-tools/main/video-preload.user.js
// @match        https://www.whoreshub.com/*
// @match        https://whoreshub.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      *
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  var CHUNK = 8 * 1024 * 1024;   // 每个分片 8MB
  var CONNS = 4;                 // 并发连接数
  var MAX_SIZE = 2.2e9;          // 超过约 2.2GB 不整段预载（Blob 太大）
  var MP4_RE = /\.(mp4|m4v|webm|mov)(\/|\?|#|$)/i;

  var S = {
    src: '', total: 0, parts: null, received: 0, remaining: 0,
    active: false, blobUrl: '', origSrc: '', video: null,
    startedAt: 0, lastBytes: 0, lastTime: 0, speed: 0, swapped: false
  };

  // ---------- HUD ----------
  var hudEl = null, hudTimer = null, hudText = '';
  function hud(text, hideAfter) {
    if (!document.body) return;
    if (!hudEl) {
      hudEl = document.createElement('div');
      hudEl.id = 'gm-vp-hud';
      hudEl.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;max-width:46vw;padding:8px 12px;border-radius:8px;' +
        'background:rgba(18,20,24,.88);color:#e6edf3;font:12px/1.5 Consolas,Menlo,"Microsoft YaHei",monospace;' +
        'box-shadow:0 4px 16px rgba(0,0,0,.4);cursor:pointer;user-select:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      hudEl.title = '点击取消预载';
      hudEl.addEventListener('click', function () {
        if (S.active) { cancel('已取消预载'); }
        else { removeHud(); }
      });
      document.body.appendChild(hudEl);
    }
    clearTimeout(hudTimer);
    if (text) { hudText = text; hudEl.textContent = text; }
    if (hideAfter) hudTimer = setTimeout(removeHud, hideAfter);
  }
  function removeHud() {
    clearTimeout(hudTimer);
    if (hudEl && hudEl.parentNode) hudEl.parentNode.removeChild(hudEl);
    hudEl = null;
  }
  function fmtSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : n >= 1024 ? (n / 1024).toFixed(0) + 'KB' : (n | 0) + 'B'; }

  // ---------- 网络 ----------
  function gmGet(url, range, cb, err) {
    var headers = {};
    if (range) headers.Range = 'bytes=' + range;
    var finished = false;
    function ok(r) { if (!finished) { finished = true; cb(r); } }
    function bad(e) { if (!finished) { finished = true; err(e); } }
    try {
      GM_xmlhttpRequest({
        method: 'GET', url: url, headers: headers, responseType: 'arraybuffer', timeout: 120000,
        onload: ok,
        onerror: function (e) { bad(e || { err: 'network' }); },
        ontimeout: function () { bad({ err: 'timeout' }); }
      });
    } catch (e) { bad(e); }
  }
  function headerTotal(r) {
    var hs = '';
    try {
      if (r.responseHeaders) hs = String(r.responseHeaders);
      if (!hs && r.responseHeadersArray) {
        for (var i = 0; i < r.responseHeadersArray.length; i++) hs += r.responseHeadersArray[i].name + ': ' + r.responseHeadersArray[i].value + '\r\n';
      }
    } catch (e) {}
    var m = hs.match(/content-range:\s*bytes\s+\d+-\d+\/(\d+)/i);
    if (m) return +m[1];
    var m2 = hs.match(/content-length:\s*(\d+)/i);
    return m2 ? +m2[1] : 0;
  }

  // ---------- 主流程 ----------
  function reset() {
    S.active = false;
    if (S.blobUrl) { try { URL.revokeObjectURL(S.blobUrl); } catch (e) {} }
    S.blobUrl = ''; S.parts = null; S.total = 0; S.received = 0; S.remaining = 0;
    S.src = ''; S.swapped = false; S.speed = 0; S.lastBytes = 0; S.lastTime = 0;
  }
  function cancel(msg) {
    reset();
    hud(msg || '已取消预载', 3000);
  }

  function startPreload(v, src) {
    reset();
    S.video = v; S.origSrc = src; S.src = src; S.active = true;
    S.startedAt = Date.now(); S.lastTime = Date.now();
    hud('预载探测中…');
    gmGet(src, '0-0', function (r) {
      if (!S.active) return;
      var total = headerTotal(r);
      if (r.status !== 206 && r.status !== 200) { cancel('预载失败: HTTP ' + r.status); return; }
      if (r.status === 206 && !total) { cancel('预载失败: 读不到文件大小'); return; }
      if (r.status === 200) {
        // 服务端忽略 Range：直接整段一次拉
        var buf = r.response;
        if (!buf || !buf.byteLength) { cancel('预载失败: 空响应'); return; }
        S.total = buf.byteLength; S.parts = [new Blob([buf], { type: 'video/mp4' })];
        finish();
        return;
      }
      if (total > MAX_SIZE) { cancel('文件过大（' + fmtSize(total) + '），跳过整段预载'); return; }
      S.total = total;
      var n = Math.ceil(total / CHUNK);
      S.parts = new Array(n);
      S.remaining = n;
      var next = 0;

      function pull() {
        if (!S.active) return;
        var i = next++;
        if (i >= n) return;
        fetchChunk(i);
      }
      function fetchChunk(i, attempt) {
        attempt = attempt || 1;
        if (!S.active) return;
        var s = i * CHUNK, e = Math.min(total - 1, s + CHUNK - 1);
        gmGet(src, s + '-' + e, function (res) {
          if (!S.active) return;
          if (res.status === 200 && res.response && res.response.byteLength === total) {
            // 重定向后 Range 丢失，服务端回整段
            S.active = false; S.parts = [new Blob([res.response], { type: 'video/mp4' })];
            S.received = total; S.remaining = 0; finish(); return;
          }
          var buf = res.response;
          if ((res.status !== 206 && res.status !== 200) || !buf || buf.byteLength !== (e - s + 1)) {
            if (res.status === 403 || res.status === 401 || res.status === 404 || res.status === 410) { cancel('预载失败: HTTP ' + res.status + '（链接可能过期，刷新页面重试）'); return; }
            if (attempt < 3) { setTimeout(function () { fetchChunk(i, attempt + 1); }, 700 * attempt); return; }
            cancel('预载失败: 分片 ' + (i + 1) + '/' + n + ' 下载异常');
            return;
          }
          S.parts[i] = new Blob([buf], { type: 'video/mp4' });
          S.received += buf.byteLength;
          S.remaining--;
          if (S.remaining <= 0) { finish(); return; }
          pull();
        }, function () {
          if (!S.active) return;
          if (attempt < 3) { setTimeout(function () { fetchChunk(i, attempt + 1); }, 700 * attempt); }
          else cancel('预载失败: 分片 ' + (i + 1) + '/' + n + ' 网络错误');
        });
      }
      for (var w = 0; w < Math.min(CONNS, n); w++) pull();
    }, function (e) {
      cancel('预载失败: ' + (e && (e.error || e.err) ? (e.error || e.err) : '网络错误'));
    });
  }

  function tickHud() {
    if (!S.active || !S.total) return;
    var now = Date.now();
    if (now - S.lastTime >= 500) {
      S.speed = (S.received - S.lastBytes) / ((now - S.lastTime) / 1000);
      S.lastBytes = S.received; S.lastTime = now;
    }
    var pct = Math.floor(S.received / S.total * 100);
    hud('预载中 ' + pct + '% · ' + fmtSize(S.received) + '/' + fmtSize(S.total) + ' · ' + fmtSize(S.speed) + '/s（点击取消）');
  }

  function finish() {
    if (!S.active && S.remaining > 0) return;
    S.active = false;
    var blob;
    try { blob = new Blob(S.parts, { type: 'video/mp4' }); } catch (e) { cancel('生成 Blob 失败: ' + e.message); return; }
    S.parts = null;
    if (blob.size !== S.total) { cancel('预载校验失败: 大小 ' + blob.size + ' ≠ ' + S.total); return; }
    S.blobUrl = URL.createObjectURL(blob);
    swapToBlob();
  }

  function swapToBlob() {
    var v = S.video;
    if (!v || !v.isConnected) { cancel('预载完成，但 video 元素已不存在'); return; }
    var t = v.currentTime, rate = v.playbackRate, vol = v.volume, muted = v.muted;
    var playing = !v.paused && !v.ended;
    var done = false;
    function onMeta() {
      if (done) return; done = true;
      v.removeEventListener('loadedmetadata', onMeta);
      try { v.currentTime = t; } catch (e) {}
      v.playbackRate = rate; v.volume = vol; v.muted = muted;
      if (playing) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      S.swapped = true;
      hud('预载完成 ' + fmtSize(S.total) + '，已切换本地源 · 任意拖动不卡 ✓（点击关闭）', 8000);
    }
    v.addEventListener('loadedmetadata', onMeta);
    setTimeout(function () { if (!done) { done = true; v.removeEventListener('loadedmetadata', onMeta); cancel('切换超时，保留原始源'); } }, 15000);
    try { v.src = S.blobUrl; v.load(); } catch (e) { cancel('切换失败: ' + e.message); }
  }

  function restoreOriginal() {
    var v = S.video || pickVideo();
    if (!v || !S.origSrc) return;
    var t = v.currentTime, playing = !v.paused;
    v.src = S.origSrc;
    v.load();
    v.addEventListener('loadedmetadata', function once() {
      v.removeEventListener('loadedmetadata', once);
      try { v.currentTime = t; } catch (e) {}
      if (playing) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    hud('已切回原始地址', 3000);
  }

  // ---------- 发现视频 ----------
  function pickVideo() {
    var vs = document.querySelectorAll('video');
    var best = null, ba = 0;
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i], a = (v.clientWidth || 0) * (v.clientHeight || 0);
      if (a >= ba) { ba = a; best = v; }
    }
    return best;
  }

  var lastChecked = '';
  setInterval(function () {
    try {
      var v = pickVideo();
      if (!v) return;
      var src = v.currentSrc || v.src || '';
      if (!/^https?:\/\//.test(src)) return;          // blob:/MSE 流不处理
      if (!MP4_RE.test(src)) return;
      if (src === S.src && (S.active || S.swapped)) return;
      if (src === lastChecked && !S.active) return;
      if (GM_getValue('autoPreload', true) === false) return;
      lastChecked = src;
      if (document.visibilityState === 'hidden') return;
      startPreload(v, src);
    } catch (e) {}
  }, 600);

  setInterval(tickHud, 400);

  // ---------- 菜单 ----------
  try {
    GM_registerMenuCommand('重新预载当前视频', function () {
      var v = pickVideo();
      if (!v) return alert('未找到 video');
      var src = v.currentSrc || v.src;
      if (!/^https?:/.test(src)) return alert('当前不是直链源: ' + src.slice(0, 40));
      startPreload(v, src);
    });
    GM_registerMenuCommand('取消预载', function () { if (S.active) cancel('已取消预载'); });
    GM_registerMenuCommand('切回原始视频地址', restoreOriginal);
    GM_registerMenuCommand((GM_getValue('autoPreload', true) ? '关闭' : '开启') + '自动预载', function () {
      var cur = GM_getValue('autoPreload', true);
      GM_setValue('autoPreload', !cur);
      alert('自动预载已' + (!cur ? '开启' : '关闭') + '，刷新页面生效');
    });
  } catch (e) {}
})();

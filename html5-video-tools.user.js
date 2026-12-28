// ==UserScript==
// @name       HTML5视频播放工具
// @name:en	   HTML5 Video Playing Tools
// @name:it    Strumenti di riproduzione video HTML5
// @description 视频截图；切换画中画；缓存视频；万能网页全屏；添加快捷键：快进、快退、暂停/播放、音量、下一集、切换(网页)全屏、上下帧、播放速度。支持视频站点：油管、TED、优.土、QQ、B站、西瓜视频、爱奇艺、A站、PPTV、芒果TV、咪咕视频、新浪、微博、网易[娱乐、云课堂、新闻]、搜狐、风行、百度云视频等；直播：twitch、斗鱼、YY、虎牙、龙珠、战旗。可增加自定义站点；直链MP4站点支持整段并行预载（whoreshub 默认开启），拖动进度不卡；2.1.0 起全站通用注入（任意带 video 的站点自动启用），直链视频自动多线程整段预载
// @description:en Enable hotkeys for HTML5 playback: video screenshot; enable/disable picture-in-picture; copy cached video; send any video to full screen or browser window size; fast forward, rewind, pause/play, volume, skip to next video, skip to previous or next frame, set playback speed. Video sites supported: YouTube, TED, Youku, QQ.com, bilibili, ixigua, iQiyi, support mainstream video sites in mainland China; Live broadcasts: Twitch, Douyu.com, YY.com, Huya.com. Custom sites can be added
// @description:it Abilita tasti di scelta rapida per riproduzione HTML5: screenshot del video; abilita/disabilita picture-in-picture; copia il video nella cache; manda qualsiasi video a schermo intero o a dimensione finestra del browser; avanzamento veloce, riavvolgimento, pausa/riproduzione, imposta velocità di riproduzione. Siti video supportati: YouTube, TED, Supporto dei siti video mainstream nella Cina continentale. È possibile aggiungere siti personalizzati
// @homepage https://bbs.kafan.cn/thread-2093014-1-1.html
// @match    https://*.qq.com/*
// @exclude  https://user.qzone.qq.com/*
// @match    https://www.weiyun.com/video_*
// @match    https://v.youku.com/v*
// @match    https://m.youku.com/*
// @match    https://vku.youku.com/live/*
// @match    https://video.tudou.com/v/*
// @match    https://www.iqiyi.com/*
// @match    https://live.bilibili.com/*
// @match    https://www.bilibili.com/*
// @match    https://www.ixigua.com/*
// @match    https://www.toutiao.com/video/*
// @match    https://www.acfun.cn/*
// @match    https://live.acfun.cn/live/*
// @match    http://v.pptv.com/show/*
// @match    https://v.pptv.com/show/*
// @match    https://www.miguvideo.com/*
// @match    https://tv.sohu.com/*
// @match    https://film.sohu.com/album/*
// @match    https://www.mgtv.com/*
// @match    https://movie.douban.com/subject/*
// @version    2.2.3
// @match      https://www.whoreshub.com/*
// @match      https://whoreshub.com/*
// @match    https://pan.baidu.com/*
// @match    https://yun.baidu.com/*
// @match    https://*.163.com/*
// @match    https://*.icourse163.org/*
// @match    http://video.sina.*/*
// @match    https://video.sina.*/*
// @match    http://k.sina.*/*
// @match    https://k.sina.*/*
// @match    https://weibo.com/*
// @match    https://*.weibo.com/*
// @match    https://pan.baidu.com/*
// @match    https://yun.baidu.com/*
// @match    http://v.ifeng.com/*
// @match    https://v.ifeng.com/*
// @match    http://news.mtime.com/*
// @match    http://video.mtime.com/*
// @GM_info
// @match    https://www.youtube.com/*
// @match    https://www.ted.com/talks/*
// @match    https://www.twitch.tv/*
// @inject-into content
// @match    https://www.yy.com/*
// @match    https://www.huya.com/*
// @match    https://v.douyu.com/*
// @match    https://www.douyu.com/*
// @match    https://live.douyin.com/*
// @match    https://www.douyin.com/*

// @match    https://www.longzhu.com/*
// @match    https://www.zhanqi.tv/*
// @match    https://lemonlive*/*
// @match      *://*/*
// @run-at     document-start
// @grant      GM_addStyle
// @include    */play*
// @include    *play/*
// @exclude    https://www.dj92cc.net/dance/play/id/*
// @grant      window.onurlchange
// @grant      unsafeWindow
// @grant      GM_registerMenuCommand
// @grant      GM_setValue
// @grant      GM_getValue
// @grant      GM_xmlhttpRequest
// @grant      GM_setClipboard
// @connect    *
// @namespace  https://greasyfork.org/users/7036
// @license    MIT
// @downloadURL https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js
// @updateURL https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js
// ==/UserScript==

'use strict';

const curLang = navigator.language.slice(0, 2);
//感谢 Dario Costa 提供的英语和意大利语翻译
const i18n = {
	'zh': {
		'console': '%c脚本[%s] 反馈：%s\n%s',
		'cacheStoringError': '直接媒体类型（如MP4格式）缓存无效果！',
		'cacheStoringConfirm': '缓冲模式二选一，确认则全部缓冲，取消则按默认缓冲区大小进行缓冲。视频缓存的有效性检测，再看已观看视频片段不产生网络流量则可缓存。缓冲时再按M键则取消缓冲！',
		'cantOpenPIP': '无法进入画中画模式!错误:\n',
		'cantExitPIP': '无法退出画中画模式!错误：\n',
		'rememberRateMenuOption': '记忆播放速度',
		'speedRate': '播放速度 ',
		'ready': '准备就绪！ 待命中.',
		'mainPageOnly': '只处理主页面',
		'download': '下载: ',
		'videoLag': '视频卡顿',
		'fullScreen': '全屏',
		'helpMenuOption': '脚本功能快捷键表',
		'helpBody': `双击(控制栏)：切换（网页）全屏         鼠标中键：快进5秒
P：视频截图    i：切换画中画   M：(停止)缓存视频
chrome类浏览器加启动参数设置媒体缓存为840MB： --media-cache-size=880008000

← →方向键：快退、快进5秒;   方向键 + shift: 20秒
↑ ↓方向键：音量调节   ESC：退出（网页）全屏
空格键：暂停/播放      N：播放下一集
回车键：切换全屏;      回车键 + shift: 切换网页全屏
C(抖音、youtube用V键)：加速0.1倍  X(抖音S)：减速0.1倍  Z(抖音A)：切换加速状态
D：上一帧     F：下一帧(youtube.com用E键)`
	},
	'en': {
		'console': '%cScript[%s] Feedback：%s\n%s',
		'cacheStoringError': 'Trying to cache direct media types (such as MP4 format) has no effect!',
		'cacheStoringConfirm': 'Do you want all segments of the video to be cached? The detection method used is as follows: when the page is refreshed, the watched video clips will be cached so that no additional network traffic is generated. If you want all segments of the videos to be cached, select OK; or select Cancel to buffer a portion of the video based on the default buffer size (which is the default browser behavior). When buffering, press M key again to cancel buffering.',
		'cantOpenPIP': 'Unable to access picture-in-picture mode! Error：\n',
		'cantExitPIP': 'Unable to exit picture-in-picture mode! Error：\n',
		'rememberRateMenuOption': 'Remember video playback speed',
		'speedRate': 'Speed rate ',
		'ready': ' ready！ Waiting for you commands.',
		'mainPageOnly': 'Process the main page only',
		'download': 'Download: ',
		'videoLag': 'Video lag',
		'fullScreen': 'Full screen',
		'helpMenuOption': 'Hotkeys list:',
		'helpBody': `Double-click: activate full screen.
Middle mouse button: fast forward 5 seconds

P key： Take a screenshot
I key： Enter/Exit picture-in-picture mode
M key： Enable/disable caching of video
Chrome browsers add startup parameters to set the media cache to 840MB： --media-cache-size=880008000

Arrow keys ← and →： Fast forward or rewind by 5 seconds
Shift + Arrow keys ← and →： Fast forward or rewind 20 seconds
Arrow keys ↑ and ↓： Raise or lower the volume

ESC： Exit full screen (or exit video enlarged to window size)
Spacebar： Stop/Play
Enter： Enable/disable full screen video
Shift + Enter: Set/unset video enlarged to window size

N key： Play the next video (if any)
C key(YouTube:V key)： Speed up video playback by 0.1
X key: Slow down video playback by 0.1
Z key, Set video playback speed: 1.0 ←→ X
D key: Previous frame
F key: Next frame (except on YouTube)
E key: Next frame (YouTube only)`
	},
	'it': {
		'console': '%cScript[%s] Feedback：%s\n%s',
		'cacheStoringError': 'Cercare di memorizzazione nella cache tipi di media diretti (come ad esempio il formato MP4) non ha alcuna efficacia!',
		'cacheStoringConfirm': 'Vuoi che tutti i segmenti del video siano memorizzati nella cache? Il metodo di rilevamento utilizzato è il seguente: all\'aggiornamento della pagina, i video clip guardati saranno memorizzati nella cache in modo da non generare ulteriore traffico di rete. Se vuoi che tutti i segmenti dei video siano memorizzati nella cache, seleziona OK; seleziona invece Annulla per bufferizzare una parte del video in base alla dimensione predefinita del buffer (come da comportamento predefinito del browser).Durante il buffering, premere nuovamente il tasto M per annullare il buffering.',
		'cantOpenPIP': 'Impossibile accedere alla modalità picture-in-picture! Errore：\n',
		'cantExitPIP': 'Impossibile uscire dalla modalità picture-in-picture! Errore：\n',
		'rememberRateMenuOption': 'Memorizza la velocità di riproduzione dei video',
		'speedRate': 'Velocità di riproduzione ',
		'ready': "Pronto！ In attesa dei comandi dell'utente.",
		'mainPageOnly': 'Elaborazione della sola pagina principale',
		'download': 'Scarica: ',
		'videoLag': 'Ritardo del video',
		'fullScreen': 'Schermo intero',
		'helpMenuOption': 'Elenco dei tasti di scelta rapida',
		'helpBody': `Doppio clic: attiva lo schermo intero
Pulsante centrale del mouse: avanzamento rapido di 5 secondi

Tasto P: Esegui uno screenshot
Tasto I： Attiva modalità picture-in-picture
Tasto M： Attiva/disattiva memorizzazione del video nella cache
I browser Chrome aggiungono parametri di avvio per impostare la cache multimediale a 840MB： --media-cache-size=880008000

Tasti freccia ← e →： Avanza o riavvolgi di 5 secondi
Shift + Tasti freccia ← e →: Avanza o riavvolgi di 20 secondi
Tasti freccia ↑ e ↓： Alza o abbassa il volume
ESC： Esci da schermo intero
Barra spaziatrice: Ferma/Riproduci
Invio： Attiva/disattiva ingrandimento del video a schermo intero
Shift + Invio: Attiva/disattiva ingrandimento del video a dimensione della finestra

Tasto N： Riproduzione del video successivo (se presente)
Tasto C(YouTube: Tasto V): Velocizza riproduzione video di 0,1
Tasto X: Rallenta riproduzione video di 0,1
Tasto Z, Impostare la velocità di riproduzione video: 1,0 ←→ X
Tasto D: Vai al frame precedente
Tasto F: Vai al frame successivo (escluso YouTube)
Tasto E: Vai al frame successivo (solo su YouTube)`
	}
};
const MSG = i18n[curLang] || i18n.en;

const w = unsafeWindow || window;
const { host, pathname: path } = location;
const d = document, find = [].find;
let $msg, v, _fp, _fs, by; // document.body
const observeOpt = {childList : true, subtree : true};
const noopFn = function(){};
const validEl = e => e && e.offsetWidth > 1;
const q = (css, p = d) => p.querySelector(css);
const r1 = (regp, s) => regp.test(s) && RegExp.$1;
const log = console.log.bind(
	console,
	MSG.console,
	'color:#c3c;font-size:1.2em',
	GM_info.script.name,
	GM_info.script.homepage
);
const gmFuncOfCheckMenu = (title, saveName, defaultVal = true) => {
	const r = GM_getValue(saveName, defaultVal);
	if (r) title = '√  '+ title;
	GM_registerMenuCommand(title, () => {
		GM_setValue(saveName, !r);
		location.reload();
	});
	return r;
};
const sleep = ms => new Promise(resolve => { setTimeout(resolve, ms) });
/* 画中画
<svg viewBox="0 0 22 22"><g fill="#E6E6E6" fill-rule="evenodd"><path d="M17 4a2 2 0 012 2v6h-2V6.8a.8.8 0 00-.8-.8H4.8a.8.8 0 00-.794.7L4 6.8v8.4a.8.8 0 00.7.794l.1.006H11v2H4a2 2 0 01-2-2V6a2 2 0 012-2h13z"></path><rect x="13" y="14" width="8" height="6" rx="1"></rect></g></svg>
设置
<svg viewBox="0 0 22 22">
<circle cx="11" cy="11" r="2"></circle>
<path d="M19.164 8.861L17.6 8.6a6.978 6.978 0 00-1.186-2.099l.574-1.533a1 1 0 00-.436-1.217l-1.997-1.153a1.001 1.001 0 00-1.272.23l-1.008 1.225a7.04 7.04 0 00-2.55.001L8.716 2.829a1 1 0 00-1.272-.23L5.447 3.751a1 1 0 00-.436 1.217l.574 1.533A6.997 6.997 0 004.4 8.6l-1.564.261A.999.999 0 002 9.847v2.306c0 .489.353.906.836.986l1.613.269a7 7 0 001.228 2.075l-.558 1.487a1 1 0 00.436 1.217l1.997 1.153c.423.244.961.147 1.272-.23l1.04-1.263a7.089 7.089 0 002.272 0l1.04 1.263a1 1 0 001.272.23l1.997-1.153a1 1 0 00.436-1.217l-.557-1.487c.521-.61.94-1.31 1.228-2.075l1.613-.269a.999.999 0 00.835-.986V9.847a.999.999 0 00-.836-.986zM11 15a4 4 0 110-8 4 4 0 010 8z"></path>
</svg>
next
<svg viewBox="0 0 22 22"><path d="M16 5a1 1 0 00-1 1v4.615a1.431 1.431 0 00-.615-.829L7.21 5.23A1.439 1.439 0 005 6.445v9.11a1.44 1.44 0 002.21 1.215l7.175-4.555a1.436 1.436 0 00.616-.828V16a1 1 0 002 0V6C17 5.448 16.552 5 16 5z"></path></svg>
截图
<svg version="1.1" viewBox="0 0 32 32"><path d="M16 23c-3.309 0-6-2.691-6-6s2.691-6 6-6 6 2.691 6 6-2.691 6-6 6zM16 13c-2.206 0-4 1.794-4 4s1.794 4 4 4c2.206 0 4-1.794 4-4s-1.794-4-4-4zM27 28h-22c-1.654 0-3-1.346-3-3v-16c0-1.654 1.346-3 3-3h3c0.552 0 1 0.448 1 1s-0.448 1-1 1h-3c-0.551 0-1 0.449-1 1v16c0 0.552 0.449 1 1 1h22c0.552 0 1-0.448 1-1v-16c0-0.551-0.448-1-1-1h-11c-0.552 0-1-0.448-1-1s0.448-1 1-1h11c1.654 0 3 1.346 3 3v16c0 1.654-1.346 3-3 3zM24 10.5c0 0.828 0.672 1.5 1.5 1.5s1.5-0.672 1.5-1.5c0-0.828-0.672-1.5-1.5-1.5s-1.5 0.672-1.5 1.5zM15 4c0 0.552-0.448 1-1 1h-4c-0.552 0-1-0.448-1-1v0c0-0.552 0.448-1 1-1h4c0.552 0 1 0.448 1 1v0z"></path></svg>
const cookie = new Proxy(noopFn, {
	apply(target, ctx, args) { //清理cookie
		const keys = document.cookie.match(/[^ =;]+(?=\=)/g);
		if (keys) {
			const val = '=; expires=' + new Date(0).toUTCString() +'; domain=.; path=/';
			for (const k of keys) document.cookie = k + val;
		}
		// return Reflect.apply(target, ctx, args);
	},
	get(target, name) { // 读取cookie
		const r = r1(new RegExp(name +'=([^;]*)'), document.cookie);
		if (r) return decodeURIComponent(r);
	},
	set(target, name, value, receiver) { // 写入cookie
		let s, v, expires,
		oneParam = typeof value == 'string';
		if (oneParam) {
			expires = 6;
			v = value;
		} else {
			v = value.val;
			expires = value.expires || 6;
			delete value.expires;
		}
		s = name + '=' + encodeURIComponent(v);

		if (expires && (typeof expires == 'number' || expires.toUTCString)) {
			let date;
			if (typeof expires == 'number') {
				date = new Date();
				date.setTime(expires * 24 * 3600000 + date.getTime());
			} else {
				date = expires;
			}
			s += '; expires=' + date.toUTCString();
		}
		if (!oneParam) for (const k in value) s += '; ' + k + '=' + value[k];
		document.cookie = s;
		return true;
	},
	deleteProperty(target, name, descriptor) {// 删除cookie
		document.cookie = name + '=; path=/; expires='+ new Date(0).toUTCString();
		return true;
	}
});
const onceEvent = (ctx, eName) => new Promise(resolve => ctx.addEventListener(eName, resolve, {once: true}));
const promisify = (fn) => (...args) => new Promise((resolve, reject) => {
    args.push(resolve);
	fn.apply(this, args);
}); */
const hookAttachShadow = (cb) => {
	try {
		const _attachShadow = Element.prototype.attachShadow;
		Element.prototype.attachShadow = function(opt) {
			opt.mode = 'open';
			const shadowRoot = _attachShadow.call(this, opt);
			cb(shadowRoot);
			return shadowRoot;
		};
	} catch (e) {
		console.error('Hack attachShadow error', e);
	}
};
const getStyle = (o, s) => {
	if (o.style[s]) return o.style[s];
	if (getComputedStyle) {
		const x = getComputedStyle(o, '');
		s = s.replace(/([A-Z])/g,'-$1').toLowerCase();
		return x && x.getPropertyValue(s);
	}
};
const doClick = e => {
	if (typeof e === 'string') e = q(e);
	if (e) { e.click ? e.click() : e.dispatchEvent(new MouseEvent('click')) };
};
const clickDualButton = btn => { // 2合1 按钮 Element.previousElementSibling
	!btn.nextElementSibling || getStyle(btn, 'display') !== 'none' ? doClick(btn) : doClick(btn.nextElementSibling);
};
const polling = (cb, condition, stop = true) => {
	const fn = typeof condition === 'string' ? q.bind(null, condition) : condition;
	const t = setInterval(() => {
		if (fn()) {
			stop && clearInterval(t);
			cb();
		}
	}, 300);
	return t;
};
const goNextMV = () => {
	const s = location.pathname;
	const m = s.match(/(\d+)(\D*)$/);
	const d = +m[1] + 1;
	location.assign(s.slice(0, m.index) + d + m[2]);
};
const firefoxVer = r1(/Firefox\/(\d+)/, navigator.userAgent);
const isEdge = / Edge?\//.test(navigator.userAgent);
const fakeUA = ua => Object.defineProperty(navigator, 'userAgent', {
	value: ua,
	writable: false,
	configurable: false,
	enumerable: true
});
const getMainDomain = host => {
	const a = host.split('.');
	let i = a.length - 2;
	if (/^(com?|cc|tv|net|org|gov|edu)$/.test(a[i])) i--;
	return a[i];
};
const inRange = (n, min, max) => Math.max(min, n) == Math.min(n, max);
const adjustRate = n => {
	n += v.playbackRate;
	if (n < 0.1) v.playbackRate = .1;
	else if (n > 16) v.playbackRate = 16;
	else v.playbackRate = +n.toFixed(2);
};
const adjustVolume = n => {
	n += v.volume;
	if (inRange(n, 0, 1)) v.volume = +n.toFixed(2);
};
let tipTimer;
const tip = (msg) => {
	if (!$msg || !$msg.offsetHeight) {
		$msg = d.createElement('div');
		$msg.style.cssText = 'max-width:455px;min-width:333px;background:#EEE;color:#111;height:22px;top:-30px;left:50%;transform:translate(-50%,0);border-radius:8px;border:1px solid orange;text-align:center;font-size:15px;position:fixed;z-index:2147483647;transition:top .18s ease,opacity .4s;';
		(by || d.body || d.documentElement).appendChild($msg);
	}
	if (!msg?.length) return;
	clearTimeout(tipTimer);
	$msg.textContent = msg;
	$msg.style.width = (msg.length * 15) + 'px';
	$msg.style.opacity = '1';
	$msg.style.top = '-30px';
	void $msg.offsetHeight;
	$msg.style.top = '190px';
	tipTimer = setTimeout(() => {
		$msg.style.top = '199px';
		tipTimer = setTimeout(() => { $msg.style.top = '-30px'; }, 1900);
	}, 200);
};
const u = getMainDomain(host);
const cfg = {
	isLive: !1,
	disableDBLClick: !1,
	isClickOnVideo: !1,
	multipleV: !1, //多视频页面
	isNumURL: !1, //网址数字分集
	generic: !1 //通用模式（非已知站点，全站注入）
};
const bus = (() => {
	const m = new Map();
	const on = (k, fn, once) => { (m.get(k) || m.set(k, []).get(k)).push({ fn, once }); };
	return {
		$on(k, fn) { on(k, fn, false); },
		$once(k, fn) { on(k, fn, true); },
		$emit(k, ...a) {
			const l = m.get(k);
			if (!l) return;
			m.set(k, l.filter(x => !x.once));
			l.forEach(x => { try { x.fn(...a); } catch (e) { console.error(e); } });
		}
	};
})();
function installUrlHook() {
if (window.onurlchange !== void 0) return;
	history.pushState = ( f => function pushState(){
		const ret = f.apply(this, arguments);
		window.dispatchEvent(new Event('pushstate'));
		window.dispatchEvent(new Event('urlchange'));
		return ret;
	})(history.pushState);

	history.replaceState = ( f => function replaceState(){
		const ret = f.apply(this, arguments);
		window.dispatchEvent(new Event('replacestate'));
		window.dispatchEvent(new Event('urlchange'));
		return ret;
	})(history.replaceState);

	window.addEventListener('popstate',()=>{
		window.dispatchEvent(new Event('urlchange'))
	});
}

class FullScreen {
	constructor(e) {
		let fn = d.exitFullscreen || d.webkitExitFullscreen || d.mozCancelFullScreen || d.msExitFullscreen || noopFn;
		this.exit = fn.bind(d);
		fn = e.requestFullscreen || e.webkitRequestFullScreen || e.mozRequestFullScreen || e.msRequestFullScreen || noopFn;
		this.enter = fn.bind(e);
	}
	static isFull() {
		return !!(d.fullscreen || d.webkitIsFullScreen || d.mozFullScreen ||
		d.fullscreenElement || d.webkitFullscreenElement || d.mozFullScreenElement);
	}
	toggle() {
		FullScreen.isFull() ? this.exit() : this.enter();
	}
}

//万能网页全屏, 参考了：https://github.com/gooyie/ykh5p
class FullPage {
	constructor(container) {
		this._isFull = !1;
		this.container = container || FullPage.getPlayerContainer(v);
		GM_addStyle(
			`.gm-fp-body .gm-fp-zTop {
				position: relative !important;
				z-index: 2147483646 !important;
			}
			.gm-fp-wrapper, .gm-fp-body{ overflow:hidden !important; }
			.gm-fp-wrapper .gm-fp-innerBox {
				width: 100% !important;
				height: 100% !important;
			}
			.gm-fp-wrapper {
				display: block !important;
				position: fixed !important;
				width: 100% !important;
				height: 100% !important;
				padding: 0 !important;
				margin: 0 !important;
				top: 0 !important;
				left: 0 !important;
				background: #000 !important;
				z-index: 2147483646 !important;
			}`
		);
	}
	static getPlayerContainer(video) {
		let e = video, p = e.parentNode;
		const { clientWidth: wid, clientHeight: h } = e;
		do {
			e = p;
			p = e.parentNode;
		} while (p && p !== by && p.clientWidth-wid < 5 && p.clientHeight-h < 5);
		//e 为返回值，在此之后不能变了
		// while (p !== by) p = p.parentNode || p.host;
		return e;
	}
	static isFull(e) {
		return w.innerWidth - e.clientWidth < 5 && w.innerHeight - e.clientHeight < 5;
	}
	toggle() {
		// assert(this.container);
		if (!this.container.contains(v)) this.container = FullPage.getPlayerContainer(v);
		if (this.container === by) this.container = (v.parentElement && v.parentElement !== by) ? v.parentElement : v;
		bus.$emit('switchFP', !this._isFull);
		by.classList.toggle('gm-fp-body');
		let e = v;
		while (e != this.container) {
			e.classList.toggle('gm-fp-innerBox');
			e = e.parentNode;
		}
		e.classList.toggle('gm-fp-wrapper');
		e = e.parentNode;
		while (e != by) {
			e.classList.toggle('gm-fp-zTop');
			e = e.parentNode;
		}
		this._isFull = !this._isFull;
	}
}

const cacheMV = {
	check() {
		const buf = v.buffered;
		const i = buf.length - 1;
		this.iEnd = buf.end(i);
		return this.mode ? this.iEnd > v.duration -55 : buf.start(0) >= this.playPos || this.iEnd > v.duration -55;
	},
	finish() {
		v.removeEventListener('canplaythrough', this.onChache);
		v.currentTime = this.playPos;
		this.cached = !1;
		setTimeout(_ => v.pause(), 33);
		HTMLMediaElement.prototype.play = this.rawPlay;
	},
	onChache() {
		if (!this.cached) return;
		if (this.check()) this.finish();
		else {
			v.currentTime = this.iEnd;
			v.pause();
		}
	},
	exec() {
		if (cfg.isLive || !v) return;
		this.mode = confirm(MSG.cacheStoringConfirm);
		//开始缓存
		this.cached = true;
		v.pause();
		this.rawPlay = HTMLMediaElement.prototype.play;
		HTMLMediaElement.prototype.play = () => new Promise(noopFn);
		this.playPos = v.currentTime;
		v.addEventListener('canplaythrough', this.onChache);
		this.check();
		v.currentTime = this.iEnd;
	}
};
cacheMV.onChache = cacheMV.onChache.bind(cacheMV);

const actList = new Map();
actList.set(90, _ => { //按键Z: 切换加速状态
	if (v.playbackRate == 1 || v.playbackRate == 0) {
		v.playbackRate = +localStorage.mvPlayRate || 1.3;
	} else {
		// localStorage.mvPlayRate = v.playbackRate;
		v.playbackRate = 1;
	}
})
.set(88, adjustRate.bind(null, -0.1)) //按键X
.set(67, adjustRate.bind(null, 0.1)) //按键C
.set(40, adjustVolume.bind(null, -0.1)) //↓　降音量
.set(38, adjustVolume.bind(null, 0.1)) //↑　加音量
.set(37, _ => {v.currentTime -= 5}) //按键←
.set(37+1024, _ => {v.currentTime -= 20}) //按键shift+←
.set(39, _ => {v.currentTime += 5}) //按键→
.set(39+1024, _ => {v.currentTime += 20}) //按键shift+→
.set(68, _ => {v.currentTime -= 0.03;v.pause()}) //按键D：上一帧
.set(70, _ => {v.currentTime += 0.03;v.pause()}) //按键F：下一帧
.set(32, _ => {	//按键space
	if (cfg.btnPlay) clickDualButton(cfg.btnPlay);
	else v.paused ? v.play() : v.pause();
})
.set(13, _ => {	//回车键。 全屏
	_fs ? _fs.toggle() : clickDualButton(cfg.btnFS);
})
.set(13+1024, _ => {//web全屏
	self != top ? top.postMessage({id: 'gm-h5-toggle-iframeWebFull'}, '*')
	: _fp ? _fp.toggle() : clickDualButton(cfg.btnFP);
})
.set(27+1024, noopFn)	//忽略按键shift + esc
.set(27, ev => {	//按键esc
	if (FullScreen.isFull()) {
		_fs ? _fs.exit() : clickDualButton(cfg.btnFS);
	} else if (self != top) {
		top.postMessage({id: 'gm-h5-is-iframeWebFull'}, '*');
	} else if (FullPage.isFull(v)) {
		_fp ? _fp.toggle() : clickDualButton(cfg.btnFP);
	}
})
.set(73, _ => { //按键I：画中画模式
	if (!d.pictureInPictureElement) {
		v.requestPictureInPicture().catch(err => {
			alert(MSG.cantOpenPIP + err)
		});
	} else {
		d.exitPictureInPicture().catch(err => {
			alert(MSG.cantExitPIP + err)
		});
	}
})
.set(80, _ => { //按键P：截图
	const canvas = d.createElement('canvas');
	canvas.width = v.videoWidth;
	canvas.height = v.videoHeight;
	canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);

	canvas.toBlob(async(blob) => {
		const dataURL = URL.createObjectURL(blob);
		const link = d.createElement('a');
		link.onclick = ev => {ev.stopPropagation()};
		link.href = dataURL;
		link.download = Date.now().toString(36) +'.png';
		link.style.display = 'none';
		d.body.appendChild(link);
		link.click();
		link.remove();
		await sleep(500);
		URL.revokeObjectURL(dataURL);
	});
})
.set(77, _ => {// M 缓存视频
	cacheMV.cached ? cacheMV.finish() : cacheMV.exec();
})
.set(78, _ => {// N 下一集
	if (self != top) top.postMessage({id: 'gm-h5-play-next'}, '*');
	else if (cfg.btnNext) doClick(cfg.btnNext);
	else if (cfg.isNumURL) goNextMV();
});

const app = {
	rawProps: new Map(),
	shellEvent() {
		const fn = ev => {
			if (ev.target.closest('svg,img,button')) return;
			if (cfg.generic) { // 通用站点：只有双击落在视频区域内才切换网页全屏，避免误伤普通页面
				const rc = v.getBoundingClientRect();
				if (!(ev.clientX >= rc.left && ev.clientX <= rc.right && ev.clientY >= rc.top && ev.clientY <= rc.bottom)) return;
			}
			ev.stopPropagation(); // preventDefault
			ev.stopImmediatePropagation();
			this.checkUI();
			actList.get(1037)(); //web全屏
		};
		const e = cfg.isClickOnVideo ? v : cfg.mvShell;
		e.addEventListener('mousedown', ev => {
			if (1 == ev.button) {
				ev.preventDefault();
				ev.stopPropagation();
				ev.stopImmediatePropagation();
				if (!cfg.isLive) {
					actList.has(39) ? actList.get(39)() : v.currentTime += 5;
				}
			}
		});
		!cfg.disableDBLClick && e.addEventListener('dblclick', fn);
	},
	setShell() {
		const e = this.getDPlayer() || this.getArtplayer() || this.getVjsPlayer() ||
			(cfg.shellCSS && q(cfg.shellCSS)) ||
			(top != self ? by : FullPage.getPlayerContainer(v));
		if (e && cfg.mvShell !== e) {
			cfg.mvShell = e;
			this.shellEvent();
		}
	},
	checkMV() {
		if (this.vList) {
			const e = this.findMV();
			if (e && e != v) {
				v = e;
				cfg.btnPlay = cfg.btnNext = cfg.btnFP = cfg.btnFS = _fs = _fp = null;
				if (!cfg.isLive && GM_getValue('remberRate', true)) {
					v.playbackRate = +localStorage.mvPlayRate || 1;
					v.addEventListener('ratechange', ev => {
						if (v.playbackRate && v.playbackRate != 1) localStorage.mvPlayRate = v.playbackRate;
					});
				}
				this.setShell();
			}
		}
		if (!validEl(cfg.mvShell)) {
			cfg.mvShell = null;
			this.setShell();
		}
		this.checkUI();
		return v;
	},
	getArtplayer() {
		const e = v.parentNode;
		if (!v.matches('.art-video') || !e.matches('.art-video-player')) return !1;
		cfg.btnFP = q('.art-control-fullscreenWeb', e);
		cfg.btnFS = q('.art-control-fullscreen', e);
		e.closest('body > *')?.classList.add('gm-dp-zTop');
		return e;
	},
	getDPlayer() {
		if (!v.matches('.dplayer-video')) return !1;
		const e = v.closest('.dplayer');
		if (e) {
			cfg.btnFP = q('.dplayer-full-in-icon > span', e);
			cfg.btnFS = q('.dplayer-full-icon', e);
			e.closest('body > *').classList.add('gm-dp-zTop');
		}
		return e;
	},
	getVjsPlayer() {
		const e = v.closest('.video-js');
		if (e) {
			cfg.btnFS = q('.vjs-control-bar > button.vjs-button:nth-last-of-type(1)');
			cfg.webfullCSS = '.vjs-control-bar > button.vjs-button[title$="全屏"]:nth-last-of-type(2)';
		}
		return e;
	},
	hotKey(e) {
		const t = e.target;
		if (e.ctrlKey || e.metaKey || e.altKey || t.contentEditable=='true' || // e.isComposing
			/INPUT|TEXTAREA|SELECT/.test(t.nodeName)) return;
		if (cfg.generic && v && v.paused) return; // 通用站点：仅在播放中接管按键，避免影响普通网页
		if (e.shiftKey && ![13,37,39].includes(e.keyCode)) return;
		if (e.shiftKey && e.keyCode == 27) return;
		if (!this.checkMV()) return;
		if (!e.shiftKey && cfg.mvShell && cfg.mvShell.contains(t) && [32,37,39].includes(e.keyCode)) return;
		const key = e.shiftKey ? e.keyCode + 1024 : e.keyCode;
		if (actList.has(key)) {
			e.stopImmediatePropagation();
			e.stopPropagation();
			e.preventDefault();
			actList.get(key)(e);
			if ([67,88,90].includes(e.keyCode)) tip(MSG.speedRate + v.playbackRate);
		}
	},
	checkUI() {
		if (cfg.webfullCSS && !validEl(cfg.btnFP)) cfg.btnFP = q(cfg.webfullCSS);
		if (cfg.btnFP) _fp = null;
		else if (!_fp && self == top) _fp = new FullPage(cfg.mvShell);

		if (cfg.fullCSS && !validEl(cfg.btnFS)) cfg.btnFS = q(cfg.fullCSS);
		if (cfg.btnFS) _fs = null;
		else if (!_fs) _fs = new FullScreen(v);

		if (cfg.nextCSS && (!validEl(cfg.btnNext) || !cfg.btnNext.matches(cfg.nextCSS))) cfg.btnNext = q(cfg.nextCSS);
		if (cfg.playCSS && !validEl(cfg.btnPlay)) cfg.btnPlay = q(cfg.playCSS);
	},
	onGrowVList() {
		if (this.vList.length == this.vCount) return;
		if (this.viewObserver) {
			for (let e of this.vList) {
				if (!this.vSet.has(e)) this.viewObserver.observe(e);
			}
		} else {
			const config = {
				rootMargin: '0px',
				threshold: 0.9
			};
			this.viewObserver = new IntersectionObserver(this.onIntersection.bind(this), config);
			for (let e of this.vList) this.viewObserver.observe(e);
		}
		this.vSet = new Set(this.vList);
		this.vCount = this.vList.length;
	},
	onIntersection(entries) {
		if (this.vList.length < 2) return;
		const entry = find.call(entries, k => k.isIntersecting);
		if (!entry || v == entry.target) return;
		v = entry.target;
		_fs = new FullScreen(v);
		_fp = new FullPage(v);
		bus.$on('switchFP', async (toFull) => {
			// const c = toFull ? this.vSet : this.vList;
			// for (const e of c) this.viewObserver.unobserve(e);
			sleep(200);
			if (!toFull) v.scrollIntoView();
		});
		bus.$emit('switchMV');
	},
	bindEvent() {
		clearInterval(this.timer);
		for (const [i,k] of this.rawProps) Reflect.defineProperty(HTMLVideoElement.prototype, i, k);
		this.rawProps.clear();
		this.rawProps = void 0;
		by = d.body;
		v = v || this.findMV();
		log('bind event\n', v);
		bus.$emit('foundMV');
		const bRate = gmFuncOfCheckMenu(MSG.rememberRateMenuOption,'remberRate');
		window.addEventListener('urlchange', async (info) => { //TM event: info.url
			await sleep(990);
			this.checkMV();
			if (bRate) v.playbackRate = +localStorage.mvPlayRate || 1;
			bus.$emit('urlchange');
		});
		if (top != self) {
			top.postMessage({id: 'gm-h5-init-MVframe'}, '*');
			window.addEventListener("message", ev => {
				if (!ev.source || !ev.data || !ev.data.id) return;
				switch (ev.data.id) {
				case 'gm-h5-toggle-fullScreen':
					_fs ? _fs.toggle() : clickDualButton(cfg.btnFS);
					break;
				}
			}, false);
		}
		v.addEventListener('canplay', ev => {
			cfg.isLive = cfg.isLive || v.duration == Infinity;
			if (cfg.isLive) for(const k of [37,1061,39,1063,67,77,78,88,90]) actList.delete(k);
			else {
				if (bRate) v.playbackRate = +localStorage.mvPlayRate || 1;
				v.addEventListener('ratechange', ev => {
					if (bRate && v.playbackRate && v.playbackRate != 1) localStorage.mvPlayRate = v.playbackRate;
				});
			}

			this.checkMV();
			bus.$emit('canplay');
		}, { once: true });
		by.addEventListener('keydown', this.hotKey.bind(this));
		if (cfg.generic && !this.genTimer) this.genTimer = setInterval(() => { try { this.checkMV(); } catch (e) {} }, 1500);

		cfg.mvShell ? this.shellEvent() : this.setShell();
		this.checkUI();
		if (cfg.multipleV) {
			new MutationObserver(this.onGrowVList.bind(this)).observe(by, observeOpt);
			this.vCount = 0;
			this.onGrowVList();
		}
		// tip((GM_info.script.name_i18n?.[curLang] || GM_info.script.name) + MSG.ready);
	},
	init() {
		const rawAel = EventTarget.prototype.addEventListener;
		EventTarget.prototype.addEventListener = function(...args) {
			const inMV = this instanceof HTMLMediaElement;
			const block = inMV && (args[0] == 'dblclick' && !args[1].toString().includes('actList.get(1037)'))
				|| (args[0] == 'ratechange' && 'baidu'== u && !args[1].toString().includes('localStorage.mvPlayRate'));
			if (!block) return rawAel.apply(this, args);
		};
		for (const i of this.rawProps.keys()) this.rawProps.set(i,
			Reflect.getOwnPropertyDescriptor(HTMLMediaElement.prototype, i));
		this.vList = d.getElementsByTagName('video');
		const fn = e => cfg.cssMV ? e.matches(cfg.cssMV) : (cfg.generic ? (e.offsetWidth > 9 && !!(e.currentSrc || e.src || e.srcObject)) : e.offsetWidth > 9);
		if (cfg.generic) {
			// 通用模式：在"有地址的可见 video"里挑 正在播放优先、面积最大 的那个（避免绑到广告/预览小窗）
			this.findMV = () => {
				let best = null, ba = -1;
				for (const e of this.vList) {
					if (!fn(e)) continue;
					const a = e.clientWidth * e.clientHeight + (e.paused ? 0 : 1e9);
					if (a > ba) { ba = a; best = e; }
				}
				return best;
			};
		} else this.findMV = find.bind(this.vList, fn);
		this.timer = polling(e => {
			v = e;
			this.bindEvent();
		}, this.findMV);

		hookAttachShadow(async shadowRoot => {
			bus.$emit('addShadowRoot', shadowRoot);
			await sleep(600);
			if (v) return;
			if (v = q('video', shadowRoot)) { // v.getRootNode() == shadowRoot
				log('Found MV in ShadowRoot\n', v, shadowRoot);
				if (!cfg.shellCSS) cfg.mvShell = shadowRoot.host;
				this.bindEvent();

				this.vList = shadowRoot.getElementsByTagName('video');
				this.findMV = find.bind(this.vList, fn);
			}
		});
	}
};

const router = {
	ted() {
		cfg.fullCSS = 'button[title=Fullscreen]';
	},
	youtube() {
		GM_addStyle(
			`.gm-fp-body #player-container-inner{padding-top:0!important}
			.gm-fp-body #player-container-outer{
				max-width:100%!important;
				margin:0!important;
			}`
		);
		cfg.shellCSS = '#player';
		cfg.playCSS = 'button.ytp-play-button';
		cfg.nextCSS = 'a.ytp-next-button';
		cfg.fullCSS = 'button.ytp-fullscreen-button';
		cfg.isClickOnVideo = true;
		actList.delete(32);
		actList.set(69, actList.get(70)).delete(70); //F键 >> E键
		actList.set(86, actList.get(67)).delete(67); //C键 >> V键
	},
	douyin() {
		cfg.isLive = host.startsWith('live.');
		cfg.fullCSS = '.xgplayer-fullscreen';
		// cfg.webfullCSS = cfg.isLive ? '.xgplayer-fullscreen + xg-icon' : '.xgplayer-page-full-screen';
		if (!cfg.isLive) {
			GM_addStyle('.xgplayer-progress-cache{background-color:green!important}');
			actList.set(65, actList.get(90)).delete(90); //Z键 >> A键
			actList.set(83, actList.get(88)).delete(88); //X键 >> S键
			actList.set(86, actList.get(67)).delete(67); //C键 >> V键
		}
	},
	qq() {
		if (self != top &&(host == 'v.qq.com' || host == 'video.qq.com') ) throw MSG.mainPageOnly;
		actList.delete(32);
		cfg.shellCSS = '#player';
		cfg.nextCSS = '.txp_btn_next_u';
		cfg.webfullCSS = '.txp_btn_fake';
		cfg.fullCSS = '.txp_btn_fullscreen';
		// w.__PLAYER__ || w.PLAYER
		app.rawProps.set('playbackRate', 1);
		for(let i = 37; i<=40; i++) actList.delete(i); //已有方向键
	},
	youku() {
		actList.delete(37);
		actList.delete(39);
		if (host.startsWith('vku.')) {
			bus.$on('canplay', () => {
				cfg.isLive = !q('.spv_progress');
			});
			cfg.fullCSS = '.live_icon_full';
		} else {
			bus.$on('foundMV', () => { /* 原 jQuery $(document).unbind('keyup')，去 jQuery 后省略 */ });
			cfg.shellCSS = '#ykPlayer';
			cfg.webfullCSS = '.kui-webfullscreen-icon-0';
			cfg.fullCSS = '.kui-fullscreen-icon-0';
			cfg.nextCSS = '.kui-next-icon-0';
		}
	},
	bilibili() {
		cfg.isLive = host.startsWith('live.');
		if (cfg.isLive) return;
		actList.delete(32);

		bus.$on('addShadowRoot', r => {
			if (r.host.nodeName === 'BWP-VIDEO') {
				app.vList = d.getElementsByTagName('bwp-video');
				app.findMV = find.bind(app.vList, e => e.offsetWidth > 9);
				v = r.host;
				app.bindEvent();
			}
		});
		cfg.shellCSS = '#bilibili-player';
		cfg.nextCSS = '.bpx-player-ctrl-next';
		cfg.webfullCSS = '.bpx-player-ctrl-web';
		cfg.fullCSS = '.bpx-player-ctrl-full';
		/*
		const seek = function(step) {
			const p = this.player;
			p.seek(p.getCurrentTime()+ step, p.getState() === "PAUSED");
		};
		actList.set(38, _ => w.player.volume(w.player.volume()+0.1)) //加音量
		.set(40, _ => w.player.volume(w.player.volume()-0.1))
		.set(37, seek.bind(w, -5))
		.set(37+1024, seek.bind(w, -20)) //shift+left  快退20秒
		.set(39, seek.bind(w, 5))
		.set(39+1024, seek.bind(w, 20)) //shift+→  快进20秒
		.set(70, seek.bind(w, 0.03)) //按键F：下一帧
		.set(68, seek.bind(w, -0.03)); //按键D：上一帧
		*/
	},
	iqiyi() {
		cfg.fullCSS = '.iqp-btn-fullscreen:not(.fake__click)';
		cfg.nextCSS = '.iqp-btn-next';
	},
	pptv() {
		cfg.fullCSS = '.w-zoom-container > div';
		cfg.webfullCSS = '.w-expand-container > div';
		cfg.nextCSS = '.w-next';
	},
	mgtv() {
		cfg.fullCSS = 'mango-screen';
		cfg.webfullCSS = 'mango-webscreen > a';
		cfg.nextCSS = 'mango-control-playnext-btn';
	},
	ixigua() {
		cfg.fullCSS = 'div[aria-label="全屏"]';
		cfg.nextCSS = '.xgplayer-control-item.control_playnext';
		GM_addStyle('.gm-fp-body .xgplayer{padding-top:0!important} .gm-fp-wrapper #player_default{max-height: 100%!important} h1.title~a, .videoTitle h1~a{ padding-left:12px; color:blue; }');
	},
	miguvideo() {
		cfg.nextCSS = '.next-btn';
		cfg.fullCSS = '.zoom-btn';
		cfg.shellCSS = '.mod-player';
	},
	baidu() {
		app.rawProps.set('playbackRate', 1);
	},
	weibo() {
		cfg.multipleV = path.startsWith('/u/');
	},
	acfun() {
		cfg.nextCSS = '.btn-next-part .control-btn';
		cfg.webfullCSS = '.fullscreen-web';
		cfg.fullCSS = '.fullscreen-screen';
	},
	['163']() {
		cfg.multipleV = host.startsWith('news.');
		GM_addStyle('div.video,video{max-height: 100% !important;}');
		return host.split('.').length > 3;
	},
	sohu() {
		cfg.nextCSS = 'li.on[data-vid]+li a';
		cfg.fullCSS = '.x-fullscreen-btn';
		cfg.webfullCSS = '.x-pagefs-btn';
	},
	fun() {
		cfg.nextCSS = '.btn-item.btn-next';
	},
	le() {
		GM_addStyle('.gm-fp-body .le_head{display:none!important}');
		cfg.cssMV = '#video video';
		cfg.shellCSS = '#video';
		cfg.nextCSS = '.hv_ico_next';
		const delHiddenProp = _ => {
			if (!v.offsetWidth) Object.values(v.attributes).reverse().some(k => {
				if (v.getAttribute(k.name) == '') {
					v.removeAttribute(k.name);
					return true;
				}
			});
		};
		bus.$on('urlchange',delHiddenProp);
		bus.$once('canplay',delHiddenProp);
	},
	nnyy() {
		GM_registerMenuCommand(MSG.videoLag, () => {
			'use strict';
			v.pause();
			const pos = v.currentTime;
			const buf = v.buffered;
			v.currentTime = buf.end(buf.length - 1) + 1;
			v.addEventListener('progress', ev => {
				v.currentTime = pos;
				v.play();
			}, { once: true });
		});
		cfg.nextCSS = '.playlist .on + li a';
	},
	douban() {
		cfg.nextCSS = 'a.next-series';
	},
	douyu() {
		cfg.isLive = !host.startsWith('v.');
		if (cfg.isLive) {
			cfg.cssMV = '.layout-Player video';
			cfg.shellCSS = '#js-player-video';
			cfg.webfullCSS = '.wfs-2a8e83';
			cfg.fullCSS = '.fs-781153';
			cfg.playCSS = 'div[class|=play]';
			if (path != '/') {
				const setState = () => { const el = q('.u-specialStateInput'); if (el) el.checked = true; };
				d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', setState) : setState();
			}
		} else bus.$on('addShadowRoot', async function(r) {
			if (r.host.matches('#demandcontroller-bar')) {
				await sleep(600);
				cfg.shellCSS = 'div[fullscreen].video';
				cfg.btnFP = q('.ControllerBar-PageFull', r);
				cfg.btnFS = q('.ControllerBar-WindowFull', r);
			}
		});
	},
	yy() {
		cfg.isLive = !path.startsWith('/x/');
		if (cfg.isLive) {
			cfg.fullCSS = '.yc__fullscreen-btn';
			cfg.webfullCSS = '.yc__cinema-mode-btn';
			cfg.playCSS = '.yc__play-btn';
		}
	},
	huya() {
		if (firefoxVer && firefoxVer < 57) return true;
		cfg.disableDBLClick = !0;
		cfg.webfullCSS = '.player-fullpage-btn';
		cfg.fullCSS = '.player-fullscreen-btn';
		cfg.playCSS = '#player-btn';
		polling(doClick, '.login-tips-close');
		localStorage['sidebar/ads'] = '{}';
		localStorage['sidebar/state'] = 0;
		// localStorage.TT_ROOM_SHIELD_CFG_0_ = '{"10000":1,"20001":1,"20002":1,"20003":1,"30000":1}';
	},
	twitch() {
		cfg.isLive = !path.startsWith('/videos/');
		cfg.fullCSS = 'button[data-a-target=player-fullscreen-button]';
		cfg.webfullCSS = '.player-controls__right-control-group > div:nth-child(4) > button';
		cfg.playCSS = 'button[data-a-target=player-play-pause-button]';
	},
	longzhu() {
		cfg.fullCSS = 'a.ya-screen-btn';
	},
	deno() {
		cfg.webfullCSS = '.i-mdi-fit-to-screen';
		cfg.fullCSS = '.i-ri-fullscreen-fill';
	},
	zhanqi() {
		localStorage.lastPlayer = 'h5';
		cfg.fullCSS = '.video-fullscreen';
	}
};
if (host.startsWith('lemonlive') && !router[u]) router[u] = router.deno;

let activated = false;
function activate() {
	if (activated) return;
	activated = true;
	try { Reflect.defineProperty(navigator, 'plugins', { get() { return { length: 0 } } }); } catch (e) {}
	installUrlHook();
	app.init();
}
// 通用模式（非已知站点）：等页面出现 <video> 再激活，无视频页面不产生副作用
function watchGenericSite() {
	if (activated) return;
	let iv = 0;
	const check = () => {
		if (activated) { clearInterval(iv); return; }
		try {
			if (d.getElementsByTagName('video').length) { clearInterval(iv); activate(); }
		} catch (e) {}
	};
	iv = setInterval(check, 700);
	check();
}
GM_registerMenuCommand(MSG.helpMenuOption, alert.bind(w, MSG.helpBody));
if (router[u]) {
	if (!router[u]()) activate();
} else {
	cfg.generic = true;
	watchGenericSite();
}
if (!router[u] && !cfg.isNumURL) cfg.isNumURL = /[_\W]\d+(\/|\.[a-z]{3,8})?$/.test(path);

// ===== HLS 缓冲增强（document-start 包装 window.Hls，调大 hls.js 前向缓冲） start =====
(function () {
  var pw = (typeof unsafeWindow !== 'undefined' && unsafeWindow) || window;
  var CFG = { maxBufferLength: 120, maxMaxBufferLength: 600, maxBufferSize: 200 * 1000 * 1000, startFragPrefetch: true, testBandwidth: false };
  var raw = null, instances = [];
  function enabled() { try { return GM_getValue('hlsBoost', true) !== false; } catch (e) { return true; } }
  function mergeCfg(cfg) {
    var c = {};
    try { if (cfg && typeof cfg === 'object') for (var k in cfg) c[k] = cfg[k]; } catch (e) {}
    if (enabled()) for (var k2 in CFG) c[k2] = CFG[k2];
    return c;
  }
  function patchDefault(Hls) {
    try {
      var d = Hls.DefaultConfig;
      if (d && typeof d === 'object' && enabled()) for (var k in CFG) d[k] = CFG[k];
    } catch (e) {}
  }
  function wrap(Hls) {
    if (typeof Hls !== 'function' || Hls.__gmHlsWrapped) return Hls;
    patchDefault(Hls);
    function W(cfg) {
      var inst = new Hls(mergeCfg(cfg));
      try {
        instances.push(inst);
        if (instances.length > 20) instances.shift();
        if (Hls.Events && inst.on) {
          inst.on(Hls.Events.MANIFEST_PARSED, function (e, data) {
            if (data && data.details && data.details.live) {
              try { inst.config.maxBufferLength = Math.min(inst.config.maxBufferLength || 30, 30); } catch (x) {}
            }
          });
        }
      } catch (e) {}
      return inst;
    }
    W.__gmHlsWrapped = true;
    try { W.prototype = Hls.prototype; } catch (e) {}
    try {
      Object.getOwnPropertyNames(Hls).forEach(function (k) {
        if (k === 'prototype' || k === 'length' || k === 'name') return;
        try { Object.defineProperty(W, k, Object.getOwnPropertyDescriptor(Hls, k)); } catch (e) { try { W[k] = Hls[k]; } catch (x) {} }
      });
    } catch (e) {}
    return W;
  }
  function install() {
    try {
      var cur = pw.Hls;
      if (cur) { raw = wrap(cur); if (raw !== cur) pw.Hls = raw; return; }
      Object.defineProperty(pw, 'Hls', {
        configurable: true,
        enumerable: true,
        get: function () { return raw; },
        set: function (val) { raw = wrap(val); }
      });
    } catch (e) {}
  }
  install();
  try { pw.__gmHlsBoost = function () { return { enabled: enabled(), wrapped: !!(raw && raw.__gmHlsWrapped), instances: instances.length, cfg: CFG, version: raw && raw.version || null }; }; } catch (e) {}
  try {
    GM_registerMenuCommand('HLS 缓冲增强(hls.js)：' + (enabled() ? '开' : '关') + '（点击切换）', function () {
      var on = enabled();
      GM_setValue('hlsBoost', !on);
      alert('HLS 缓冲增强已' + (on ? '关闭' : '开启') + '，刷新页面生效');
    });
  } catch (e) {}
})();
// ===== HLS 缓冲增强 end =====

// ===== 预加载模块（整段并行预载 → 本地 Blob 源） start =====
(function () {
  'use strict';

  var CHUNK = 8 * 1024 * 1024;   // 每个分片 8MB
  var CONNS = 6;                 // 并发连接数
  var MAX_SIZE = 2.2e9;          // 超过约 2.2GB 不整段预载（Blob 太大）
  // 自动预载开关：本网站单独设置(preloadHosts[host]) 优先；否则看全局 autoPreload（2.1.0 起默认开启）
  function autoPreloadOn() {
    try {
      var map = GM_getValue('preloadHosts', {});
      if (map && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, location.hostname)) return !!map[location.hostname];
      return GM_getValue('autoPreload', true) !== false;   // 2.1.0 起：默认全站自动预载（可在菜单里按站点或全局关闭）
    } catch (e) { return false; }
  }

  var S = {
    src: '', total: 0, parts: null, received: 0, remaining: 0,
    active: false, blobUrl: '', origSrc: '', video: null,
    startedAt: 0, lastBytes: 0, lastTime: 0, speed: 0, swapped: false
  };

  function note(s) { try { document.documentElement.setAttribute('data-gm-preload', String(s).slice(0, 140)); } catch (e) {} }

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
    note(msg || '已取消预载');
    hud(msg || '已取消预载', 3000);
  }

  function startPreload(v, src) {
    reset();
    S.video = v; S.origSrc = src; S.src = src; S.active = true;
    S.startedAt = Date.now(); S.lastTime = Date.now();
    hud('预载探测中…');
    note('预载中');
    gmGet(src, '0-0', function (r) {
      if (!S.active) return;
      var ctM = String(r.responseHeaders || '').match(/content-type:\s*([^\r\n;]+)/i);
      var ct = ctM ? ctM[1].trim().toLowerCase() : '';
      if (ct && !/^(video\/|audio\/|application\/octet-stream|binary\/octet-stream|application\/mp4)/.test(ct)) { S.active = false; reset(); removeHud(); note('跳过: Content-Type 非视频(' + ct + ')'); return; }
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
    note('已完成，已切换本地 blob 源');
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
      try { v.setAttribute('data-gm-preloaded', '1'); } catch (e) {}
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
      if (a < 200 * 100) continue;                  // 跳过缩略图/广告小窗
      if (!(v.currentSrc || v.src || v.srcObject)) continue; // 跳过还没地址的占位 video
      if (a > ba) { ba = a; best = v; }
    }
    return best;
  }

  var lastChecked = '', lastNote = '';
  function noteOnce(s) { if (s !== lastNote) { lastNote = s; note(s); } }
  setInterval(function () {
    try {
      var v = pickVideo();
      if (!v) {
        if (!S.active && !S.swapped) {
          var vs = document.getElementsByTagName('video'), big = false;
          for (var vi = 0; vi < vs.length; vi++) { if ((vs[vi].clientWidth || 0) * (vs[vi].clientHeight || 0) >= 200 * 100) { big = true; break; } }
          if (big) noteOnce('等待: 视频还没有地址(src)'); else if (vs.length) noteOnce('跳过: 没有足够大的视频(需≥200x100)');
        }
        return;
      }
      var src = v.currentSrc || v.src || '';
      if (!/^https?:\/\//.test(src)) {
        if (S.active || S.swapped) return;
        if (/^blob:/.test(src)) noteOnce('跳过: MSE(blob) 分片流不支持整段预载');
        else noteOnce('跳过: 暂无直链地址');
        return;
      }
      if (/\.(m3u8|mpd|ts|m4s)(\?|#|$)/i.test(src)) { if (!S.active) noteOnce('跳过: 播放列表类 URL(m3u8/mpd)'); return; }
      if (src === S.src && (S.active || S.swapped)) return;
      if (src === lastChecked && !S.active) return;
      if (!autoPreloadOn()) { noteOnce('关闭: 自动预载已关(本网站或全局)'); return; }
      lastChecked = src;
      if (document.visibilityState === 'hidden') { noteOnce('等待: 页面在后台，可见后开始'); return; }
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
    GM_registerMenuCommand('本网站自动预载：' + (autoPreloadOn() ? '开' : '关') + '（点击切换）', function () {
      var cur = autoPreloadOn();
      var map = GM_getValue('preloadHosts', {});
      if (!map || typeof map !== 'object') map = {};
      map[location.hostname] = !cur;
      GM_setValue('preloadHosts', map);
      alert('已设置：' + location.hostname + ' 自动预载 ' + (!cur ? '开启' : '关闭') + '，刷新页面生效');
    });
    GM_registerMenuCommand('所有网站默认自动预载：' + (GM_getValue('autoPreload', true) !== false ? '开' : '关') + '（点击切换）', function () {
      var on = GM_getValue('autoPreload', true) !== false;
      GM_setValue('autoPreload', !on);
      alert('全局默认自动预载已' + (on ? '关闭' : '开启') + '（单独设置过的网站不受影响），刷新页面生效');
    });
  } catch (e) {}
})();
// ===== 预加载模块 end =====

// ===== 自诊断模块（供「脚本诊断」书签查询：状态快照 + 事件时间线 + 错误日志） start =====
(function () {
  var ring = [];
  function ts() { var d = new Date(); return d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0'); }
  function push(kind, msg) {
    try {
      ring.push(ts() + ' [' + kind + '] ' + String(msg == null ? '' : msg).replace(/\s+/g, ' ').slice(0, 280));
      if (ring.length > 60) ring.shift();
    } catch (e) {}
  }
  try {
    var uw = (typeof unsafeWindow !== 'undefined' && unsafeWindow) || window;
    uw.addEventListener('error', function (e) {
      try {
        var tg = e && e.target;
        if (tg && tg !== uw && tg !== window && tg.tagName && /^(SCRIPT|LINK|IMG)$/.test(tg.tagName)) {
          var ru = String(tg.src || tg.href || '');
          var third = false;
          try { third = /^https?:\/\//.test(ru) && new URL(ru).hostname !== location.hostname; } catch (x) {}
          push(third ? '第三方资源失败(非脚本依赖)' : '本站资源加载失败', tg.tagName + ' ' + ru.slice(0, 130));
          return;
        }
        push('JS错误', (e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno);
      } catch (x) {}
    }, true);
    uw.addEventListener('unhandledrejection', function (e) {
      var r = e && e.reason;
      push('Promise拒绝', r && (r.stack || r.message) || r);
    });
  } catch (e) {}

  push('自诊断', '模块加载，脚本 v' + ((typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || '?'));

  var lastSig = '';
  function sig() {
    try {
      var vv = (typeof v !== 'undefined' && v) ? v : null;
      var hud = document.getElementById('gm-vp-hud');
      var sh = (typeof cfg !== 'undefined' && cfg) ? cfg.mvShell : null;
      return [
        vv && vv.isConnected ? 'V' : 'v-',
        vv ? (vv.currentSrc || vv.src || '').split('?')[0].slice(-42) : '',
        vv ? vv.readyState : '',
        sh ? 'shell' : 'no-shell',
        hud ? 'HUD:' + hud.textContent.slice(0, 20) : ''
      ].join('|');
    } catch (e) { return 'ERR'; }
  }
  setInterval(function () {
    try { var s = sig(); if (s !== lastSig) { lastSig = s; push('状态', s); } } catch (e) {}
  }, 1000);

  function snapshot(id) {
    var vv = null;
    try { vv = (typeof v !== 'undefined') ? v : null; } catch (e) {}
    var videoInfo = null;
    if (vv) {
      var src = vv.currentSrc || vv.src || '';
      var b = vv.buffered, end = b.length ? b.end(b.length - 1) : 0;
      videoInfo = {
        connected: !!vv.isConnected, size: (vv.clientWidth || 0) + 'x' + (vv.clientHeight || 0),
        srcType: /^blob:/.test(src) ? ((vv.getAttribute && vv.getAttribute('data-gm-preloaded')) ? '直链→已换本地blob(预载完成)' : 'MSE(blob)') : /^https?:/.test(src) ? '直链' : src ? '其他' : '无',
        preloaded: !!(vv.getAttribute && vv.getAttribute('data-gm-preloaded')),
        src: src.replace(/([?&][^=&#]+)=[^&#]*/g, '$1=***').slice(0, 150),
        readyState: vv.readyState, networkState: vv.networkState, paused: vv.paused, ended: vv.ended,
        error: vv.error ? vv.error.code + '(' + vv.error.message + ')' : null,
        currentTime: +vv.currentTime.toFixed(1),
        duration: isFinite(vv.duration) ? +vv.duration.toFixed(1) : String(vv.duration),
        rate: vv.playbackRate, res: (vv.videoWidth || 0) + 'x' + (vv.videoHeight || 0),
        ahead: +Math.max(0, end - vv.currentTime).toFixed(1),
        buffered: (function () { var rs = []; for (var bi = 0; bi < b.length; bi++) rs.push(b.start(bi).toFixed(1) + '~' + b.end(bi).toFixed(1)); return rs.join(', ') || '空'; })(),
        dropped: (function () { try { var q = vv.getVideoPlaybackQuality && vv.getVideoPlaybackQuality(); return q ? q.droppedVideoFrames + '/' + q.totalVideoFrames : '?'; } catch (e) { return '?'; } })(),
        preload: vv.preload, inShadow: !!(vv.getRootNode && vv.getRootNode() instanceof ShadowRoot)
      };
    }
    var cfgSafe = {};
    try { for (var k in cfg) { var x = cfg[k]; cfgSafe[k] = x === null ? null : (typeof x === 'string') ? x.slice(0, 70) : (typeof x === 'boolean' || typeof x === 'number') ? x : typeof x; } } catch (e) {}
    var shell = null;
    try {
      var sh = cfg && cfg.mvShell;
      if (sh && sh.tagName) shell = sh.tagName.toLowerCase() + (sh.id ? '#' + sh.id : '') + (sh.className && typeof sh.className === 'string' ? '.' + sh.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (sh.isConnected ? '' : ' (已脱离DOM)');
      else if (sh) shell = String(sh).slice(0, 80);
    } catch (e) {}
    var hud = document.getElementById('gm-vp-hud');
    var pscripts = [];
    try { var ss = document.querySelectorAll('script[src]'); for (var i = 0; i < ss.length && pscripts.length < 6; i++) { if (/player|video|hls|dash|kt_/i.test(ss[i].src)) pscripts.push(ss[i].src.replace(/^https?:\/\//, '').slice(0, 80)); } } catch (e) {}
    var keys = '?';
    try { keys = []; actList.forEach(function (_, kk) { keys.push(kk); }); keys = keys.join(','); } catch (e) {}
    return {
      id: id, time: new Date().toLocaleString('zh-CN'),
      script: { name: (GM_info.script && GM_info.script.name) || '', version: (GM_info.script && GM_info.script.version) || '', api: { xhr: typeof GM_xmlhttpRequest, menu: typeof GM_registerMenuCommand, get: typeof GM_getValue } },
      page: { url: location.href.slice(0, 200), host: host, path: String(path || '').slice(0, 120), title: (document.title || '').slice(0, 60), routerKey: u, hasRouter: !!(typeof router !== 'undefined' && router[u]), isLive: !!(cfg && cfg.isLive) },
      app: { inited: !!(typeof app !== 'undefined' && app.timer), vCount: (app && app.vList && app.vList.length) || 0, findMV: !!(app && app.findMV), mvShell: shell, rawProps: (app && app.rawProps && app.rawProps.size) || 0, bodyReady: !!by },
      video: videoInfo,
      hotkeys: { count: (typeof actList !== 'undefined' && actList.size) || 0, keys: keys },
      preload: { auto: (function () { try { var map = GM_getValue('preloadHosts', {}); if (map && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, location.hostname)) return !!map[location.hostname]; return GM_getValue('autoPreload', true) !== false; } catch (e) { return '?'; } })(), state: (function () { try { return document.documentElement.getAttribute('data-gm-preload') || '无'; } catch (e) { return '?'; } })(), hud: hud ? hud.textContent.slice(0, 80) : null },
      hlsBoost: (function () { try { var pw2 = (typeof unsafeWindow !== 'undefined' && unsafeWindow) || window; return pw2.__gmHlsBoost ? pw2.__gmHlsBoost() : null; } catch (e) { return null; } })(),
      playerLibs: (function () {
        var pw = (typeof unsafeWindow !== 'undefined' && unsafeWindow) || window, r = {};
        ['Hls', 'dashjs', 'videojs', 'DPlayer', 'Artplayer', 'xgplayer', 'Plyr', 'flvjs', 'mpegts', 'shaka'].forEach(function (k) {
          try { var x = pw[k]; if (x) r[k] = (x.version || x.VERSION || 'object'); } catch (e) {}
        });
        return r;
      })(),
      mediaRequests: (function () {
        try {
          var es = performance.getEntriesByType('resource') || [], m = [], tb = 0, tt = 0;
          for (var i = 0; i < es.length; i++) {
            var e = es[i], nm = e.name || '';
            if (e.initiatorType === 'video' || e.initiatorType === 'audio' || /\.(m3u8|mpd|ts|m4s|mp4|flv|m4a|aac|webm|key)(\?|$|#)/i.test(nm) || /(segment|frag|chunk|hls|dash)/i.test(nm)) { m.push(e); tb += (e.transferSize || e.encodedBodySize || 0); tt += e.duration || 0; }
          }
          var sized = 0;
          for (var si = 0; si < m.length; si++) { if ((m[si].transferSize || m[si].encodedBodySize || 0) > 0) sized++; }
          return { count: m.length, sized: sized, totalKB: Math.round(tb / 1024), totalMs: Math.round(tt), avgKBps: (sized > 0 && tt > 0 && tb > 0) ? Math.round(tb / 1024 / (tt / 1000)) : 0, tail: m.slice(-8).map(function (e) { return Math.round(e.duration) + 'ms ' + Math.round((e.transferSize || e.encodedBodySize || 0) / 1024) + 'KB ' + e.name.replace(/^https?:\/\//, '').replace(/([?&][^=&#]+)=[^&#]*/g, '$1=***').slice(0, 90); }) };
        } catch (e) { return { error: e.message }; }
      })(),
      cfg: cfgSafe, playerScripts: pscripts, logs: ring.slice(-45)
    };
  }
  function respond(id) {
    var el = document.getElementById('gm-h5-diag-out');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gm-h5-diag-out';
      el.style.display = 'none';
      (document.documentElement || document.body).appendChild(el);
    }
    var json;
    try { json = JSON.stringify(snapshot(id)); } catch (e) { json = JSON.stringify({ id: id, error: 'snapshot失败: ' + e.message }); }
    el.setAttribute('data-id', String(id));
    el.textContent = json;
    return json;
  }
  // ---------- 内置「复制诊断报告给 AI」（Tampermonkey 菜单触发，不再需要书签） ----------
  var diagUi = null;
  function diagToast(msg, ms) {
    try {
      if (!diagUi || !diagUi.parentNode) {
        diagUi = document.createElement('div');
        diagUi.style.cssText = 'position:fixed;z-index:2147483647;left:50%;top:24px;transform:translateX(-50%);max-width:92vw;background:#1b1f24;color:#e6edf3;font:13px/1.6 Consolas,Menlo,monospace;padding:12px 16px;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.45);text-align:left;';
        (document.body || document.documentElement).appendChild(diagUi);
      }
      diagUi.style.width = 'auto';
      diagUi.textContent = msg;
      setTimeout(function () { if (diagUi && diagUi.parentNode && diagUi.textContent === msg) diagUi.parentNode.removeChild(diagUi); }, ms || 3500);
    } catch (e) {}
  }
  function diagShowText(text) {
    try {
      var box = document.createElement('div');
      box.style.cssText = 'position:fixed;z-index:2147483647;left:50%;top:24px;transform:translateX(-50%);width:640px;max-width:92vw;background:#1b1f24;color:#e6edf3;font:13px/1.6 Consolas,Menlo,monospace;padding:14px 16px;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.45);text-align:left;';
      var tipEl = document.createElement('div');
      tipEl.textContent = '自动复制失败，内容已全选，请按 Ctrl+C 复制后粘贴给 AI：';
      tipEl.style.cssText = 'margin-bottom:8px;';
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'width:100%;height:260px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:6px;padding:8px;font:12px/1.5 monospace;box-sizing:border-box;';
      box.appendChild(tipEl); box.appendChild(ta);
      (document.body || document.documentElement).appendChild(box);
      ta.focus(); ta.select();
      box.addEventListener('click', function (ev) { if (ev.target === box && box.parentNode) box.parentNode.removeChild(box); });
    } catch (e) {}
  }
  function parseRules() {
    var r = { match: [], include: [], exclude: [], ok: false };
    try {
      var meta = (typeof GM_info !== 'undefined' && GM_info.scriptMetaStr) || '';
      if (meta) {
        r.ok = true;
        meta.split(/\r?\n/).forEach(function (ln) {
          var m = ln.match(/^\s*\/\/\s*@(match|include|exclude)\s+(\S+)/);
          if (m) r[m[1]].push(m[2]);
        });
      }
    } catch (e) {}
    return r;
  }
  function escRe(s) { return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }
  function globRe(p) { return new RegExp('^' + escRe(p).replace(/\*/g, '.*') + '$'); }
  function matchPattern(pat, href) {
    var m = String(pat).match(/^(\*|https?|file|ftp):\/\/([^\/]*)(\/.*)$/);
    if (!m) return false;
    var uu; try { uu = new URL(href); } catch (e) { return false; }
    var us = uu.protocol.slice(0, -1);
    if (m[1] !== '*' && m[1] !== us) return false;
    if (m[2] !== '*' && !new RegExp('^' + escRe(m[2]).replace(/\*/g, '.*') + '$', 'i').test(uu.hostname)) return false;
    return globRe(m[3]).test(uu.pathname + uu.search);
  }
  function ruleText() {
    var r = parseRules(), href = location.href, lines = [];
    if (!r.ok) return ['（GM_info.scriptMetaStr 不可用，跳过规则比对）'];
    var ex = r.exclude.filter(function (p) { return matchPattern(p, href); });
    var ma = r.match.filter(function (p) { return matchPattern(p, href); });
    var inc = r.include.filter(function (p) { return globRe(p).test(href); });
    lines.push('@exclude: ' + (ex.length ? ex.join(' | ') + ' → 被排除，脚本不会注入' : '未被排除'));
    lines.push('匹配 @match: ' + (ma.length ? ma.join(' | ') : '无'));
    lines.push('匹配 @include: ' + (inc.length ? inc.join(' | ') : '无'));
    if (!ma.length && !inc.length) lines.push('结论: 不匹配任何规则 → 脚本不会被注入，需要新增 @match');
    return lines;
  }
  function evidenceLines() {
    var ev = [];
    try {
      var vs = document.querySelectorAll('video');
      ev.push('video元素数: ' + vs.length);
      for (var i = 0; i < vs.length && i < 3; i++) {
        var vv = vs[i], src = vv.currentSrc || vv.src || '';
        ev.push('video#' + i + ': ' + (vv.clientWidth || 0) + 'x' + (vv.clientHeight || 0) + ' src=' + src.replace(/([?&][^=&#]+)=[^&#]*/g, '$1=***').slice(0, 110) + ' rs=' + vv.readyState + ' paused=' + vv.paused + (vv.error ? ' err=' + vv.error.code : ''));
      }
      var st = document.querySelectorAll('style'), fp = false;
      for (var s = 0; s < st.length; s++) { if ((st[s].textContent || '').indexOf('.gm-fp-wrapper') >= 0) { fp = true; break; } }
      var hud = document.getElementById('gm-vp-hud');
      ev.push('页面侧痕迹: HUD=' + (hud ? '存在(' + hud.textContent.slice(0, 40) + ')' : '无') + ' | .gm-fp-wrapper样式=' + (fp ? '有' : '无') + ' | body.gm-fp-body=' + (document.body && document.body.classList.contains('gm-fp-body') ? '有' : '无'));
    } catch (e) { ev.push('证据采集异常: ' + e.message); }
    return ev;
  }
  function buildReport() {
    var out = [];
    function L(k, v) { out.push(k + ': ' + v); }
    function short(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) + '…' : s; }
    out.push('=== 脚本运行诊断报告 v2（脚本内置生成，可直接粘贴给 AI） ===');
    var PROMPT = [
      '===== 给 AI 的提示词（脚本失效/适配/缓冲问题诊断；把整段发给任意 AI 即可）=====',
      '你是一名油猴脚本（Tampermonkey）开发/排障助手。用户的油猴脚本「HTML5视频播放工具」（他个人 GitHub 仓库的副本）疑似失效、行为异常，或需要适配/优化。下面是脚本内部生成的自诊断报告（版本/适配/视频/预载/事件时间线/错误日志 + URL 规则比对 + 页面侧证据）。请定位原因并直接给出主脚本的更新，不要只给泛泛建议。',
      '',
      '【项目背景】',
      '- 仓库：https://github.com/vc68/html5-video-tools （public，可用 gh / curl 访问）',
      '- 唯一主脚本：html5-video-tools.user.js；固定安装/更新链接：https://raw.githubusercontent.com/vc68/html5-video-tools/main/html5-video-tools.user.js 。能联网就先读取该文件全文和 README.md，在最新版基础上改；不能联网就明确说明，并给出可直接落地的补丁代码。',
      '- 脚本来源：Greasy Fork「HTML5视频播放工具」（原作者 xinggsf，MIT）的副本 + 用户改动：ASCII 文件名、@updateURL/@downloadURL 指向本仓库、2.1.0 起 @match *://*/* 全站注入且已去掉 Vue/jQuery @require（脚本自包含）、非 router 站点走「通用模式」（页面出现 video 才激活，热键仅在播放中接管）、尾部「预加载模块」（// ===== 预加载模块 start/end =====：GM_xmlhttpRequest 6 并发 8MB 分片整段预载直链视频 → Blob → 无缝替换 video.src，默认全站自动开启，preloadHosts[host] / autoPreload 可关，MSE blob 流不支持）、「自诊断模块」（// ===== 自诊断模块 start/end =====，本报告即由它生成）。',
      '- 2.2.0 起另有「HLS 缓冲增强」模块（// ===== HLS 缓冲增强 start/end =====）：document-start 拦截 window.Hls 赋值并包装构造函数，给 hls.js 实例注入 maxBufferLength=120 / maxMaxBufferLength=600 / maxBufferSize=200MB / startFragPrefetch=true（直播自动压回 30s），对 DPlayer/Artplayer/Video.js 等使用 hls.js 的 MSE 站点生效。',
      '- 结构：元数据块 → MSG/i18n → router 站点适配表（按主域名配按钮选择器/shellCSS）→ app 对象 → actList 快捷键表 → HLS 缓冲增强 → 预加载模块 → 自诊断模块。',
      '',
      '【排障顺序（先对号入座）】',
      '1. [URL 规则匹配] 不匹配或被排除 → 脚本未注入 → 修 @match/@exclude（2.1.0 起有 *://*/*，一般不会发生）。',
      '2. app.inited=false / video=null / 尺寸 0x0 / inShadow=true / err 非空 → 找 video 查找或激活逻辑问题。',
      '3. 预载问题：先看 preload.state（跳过/关闭原因：MSE blob 分片流不支持整段预载 / 等待视频地址 / 自动预载已关 / Content-Type 非视频 / HTTP 403 / 文件过大 / 视频太小 等）、preload.auto、HUD 是否出现。MSE 分片流站点（blob: 源，如 DPlayer+hls.js、YouTube、B站）不能整段预载，改由 HLS 缓冲增强处理：看 HLS缓冲增强 行（wrapped=true 表示已包装 hls.js、instances 为已创建实例数）、页面播放器库 是否有 Hls、mediaRequests 的分片大小/耗时估算吞吐。若 hlsBoost.wrapped=false 或 Hls 未被页面暴露/不是 hls.js（如自研 wasm 播放器），说明该站不能靠 hls.js 参数提速。',
      '4. 通用站点热键无效/绑定错视频 → 通用模式仅在播放中接管按键（v.paused 时不拦截），且会每 1.5s 重新挑选「正在播放优先、面积最大且已有地址」的 video（2.2.2 起；video 行显示的是脚本当前绑定的 v，[页面侧证据] 列出页面上的 video 供比对），确认是否符合预期。',
      '5. 时间线/JS错误/Promise拒绝/本站资源加载失败 有异常栈 → 修对应代码；「第三方资源失败(非脚本依赖)」是站点自己的统计/分享脚本被拦，与主脚本无关。',
      '',
      '【硬性规则】',
      '1. 所有修复/适配一律并入 html5-video-tools.user.js，禁止新建独立 .user.js，禁止改文件名（固定链接依赖它）。',
      '2. @name 与 @namespace 保持不变（否则管理器会识别成新脚本）；改完必须递增 @version（当前 2.2.3，例如 2.2.3 → 2.2.4）。注意 raw.githubusercontent.com 有约 5 分钟 CDN 缓存，push 后立刻打开链接可能还是旧文件，属正常现象。',
      '3. 保留原作者版权与 MIT 许可声明；不要删已有站点 @match / router 适配；保持脚本自包含（不要重新引入 @require 外部库）。',
      '4. 需要跨域请求用 GM_xmlhttpRequest（脚本已 @grant GM_xmlhttpRequest、@connect *）。',
      '',
      '【你要输出】',
      '1) 原因判断（对应上面第几类）2) 关键证据 3) 改动点 4) 修改后的完整 html5-video-tools.user.js 或精确 patch 5) 用户侧更新步骤（Tampermonkey 检查更新；需要提交时给出 commit message 与 git push 命令）',
      '',
      '【诊断数据】（由脚本内置「复制诊断报告给 AI」生成，v' + ((typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || '?') + '）'
    ];
    for (var pi = 0; pi < PROMPT.length; pi++) out.push(PROMPT[pi]);
    out.push('');
    out.push('[页面]');
    L('URL', short(location.href, 200));
    L('主机', location.hostname);
    L('标题', short(document.title, 80));
    L('时间', new Date().toLocaleString('zh-CN'));
    L('UA', navigator.userAgent);
    L('视口', innerWidth + 'x' + innerHeight + ' dpr=' + (devicePixelRatio || 1));
    out.push('');
    out.push('[URL 规则匹配]');
    ruleText().forEach(function (ln) { out.push(ln); });
    out.push('');
    out.push('[脚本自诊断]');
    var snap;
    try { snap = snapshot('builtin'); } catch (e) { snap = { error: e.message }; }
    if (snap.error) L('快照错误', snap.error);
    var sc = snap.script || {};
    L('脚本', (sc.name || '?') + ' v' + (sc.version || '?') + ' · GM API: ' + JSON.stringify(sc.api || {}));
    var pg = snap.page || {};
    L('路由', 'u=' + pg.routerKey + ' hasRouter=' + pg.hasRouter + ' isLive=' + pg.isLive + ' path=' + short(pg.path, 60));
    var ap = snap.app || {};
    L('app', 'inited=' + ap.inited + ' vCount=' + ap.vCount + ' findMV=' + ap.findMV + ' mvShell=' + (ap.mvShell || 'null') + ' rawProps=' + ap.rawProps + ' bodyReady=' + ap.bodyReady);
    var vd = snap.video;
    if (vd) {
      L('video', 'connected=' + vd.connected + ' ' + vd.size + ' ' + vd.srcType + ' src=' + short(vd.src, 110) + ' rs=' + vd.readyState + ' ns=' + vd.networkState + ' paused=' + vd.paused + ' err=' + vd.error + ' current=' + vd.currentTime + '/' + vd.duration + ' rate=' + vd.rate + ' res=' + vd.res + ' ahead=' + vd.ahead + 's preload=' + vd.preload + ' inShadow=' + vd.inShadow);
      L('video-2', 'buffered=' + vd.buffered + ' | dropped=' + vd.dropped + ' | preloaded=' + vd.preloaded);
    }
    else L('video', 'null（脚本还没找到 video 元素）');
    var hk = snap.hotkeys || {};
    L('热键', 'count=' + hk.count + ' keys=' + short(hk.keys, 200));
    var pl = snap.preload || {};
    L('预载', 'auto=' + pl.auto + ' state=' + (pl.state || '无') + ' hud=' + (pl.hud || 'null'));
    L('页面播放器库', JSON.stringify(snap.playerLibs || {}));
    L('HLS缓冲增强', JSON.stringify(snap.hlsBoost || null));
    var mr = snap.mediaRequests || {};
    if (mr.error) L('媒体请求', '采集失败: ' + mr.error);
    else {
      L('媒体请求(ResourceTiming)', 'count=' + mr.count + ' sized=' + mr.sized + ' total=' + mr.totalKB + 'KB/' + mr.totalMs + 'ms' + (mr.avgKBps ? ' avg≈' + mr.avgKBps + 'KB/s' : '') + (mr.count > 0 && !mr.sized ? ' ⚠ 跨域未暴露大小，total/avg 仅含同源请求，无法估算分片吞吐' : '（进行中的请求不计；跨域大小可能为 0）'));
      (mr.tail || []).forEach(function (ln) { out.push('  REQ ' + ln); });
    }
    L('cfg', JSON.stringify(snap.cfg || {}));
    L('页面播放器脚本', (snap.playerScripts || []).join(' | ') || '无');
    out.push('--- 事件时间线与日志（最近 ' + ((snap.logs || []).length) + ' 条）---');
    (snap.logs || []).forEach(function (ln) { out.push(ln); });
    out.push('');
    out.push('[页面侧证据]');
    evidenceLines().forEach(function (ln) { out.push(ln); });
    return out.join('\n');
  }
  function copyDiagReport() {
    var text = '';
    try { text = buildReport(); } catch (e) { diagToast('生成报告失败: ' + e.message, 4000); return; }
    if (text.length > 9500) text = text.slice(0, 9500) + '\n…(已截断)';
    var ok = false;
    try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); ok = true; } } catch (e) {}
    if (ok) diagToast('诊断报告已复制（' + text.length + ' 字符），直接粘贴给 AI 即可 ✓');
    else diagShowText(text);
  }
  try { GM_registerMenuCommand('复制诊断报告给 AI（排查问题时点我）', copyDiagReport); } catch (e) {}
  try { document.addEventListener('gm-h5-diag-req', function () { var id = ''; try { id = (typeof unsafeWindow !== 'undefined' && unsafeWindow.__gmH5DiagReq) || ''; } catch (e) {} respond(id); }, false); } catch (e) {}
  try { if (typeof unsafeWindow !== 'undefined') unsafeWindow.__gmH5DiagPing = function (id) { return respond(id); }; } catch (e) {}
})();
// ===== 自诊断模块 end =====

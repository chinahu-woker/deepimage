import { t as e } from "./rolldown-runtime-DArdT4gl.js";
import { Ht as t, g as n } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { i as r, n as i, o as a, s as o, t as s } from "./vue-3IWJ3Axe.js";
import { Q as c, m as l } from "./settings-Ci12Jcpo.js";
import { t as u } from "./dayjs.min-Dofh5i6N.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dayjs@1.11.23/node_modules/dayjs/locale/zh-cn.js
var d = /* @__PURE__ */ e(((e, t) => {
	(function(n, r) {
		typeof e == "object" && t !== void 0 ? t.exports = r(u()) : typeof define == "function" && define.amd ? define(["dayjs"], r) : (n = typeof globalThis < "u" ? globalThis : n || self).dayjs_locale_zh_cn = r(n.dayjs);
	})(e, (function(e) {
		function t(e) {
			return e && typeof e == "object" && "default" in e ? e : { default: e };
		}
		var n = t(e), r = {
			name: "zh-cn",
			weekdays: "星期日_星期一_星期二_星期三_星期四_星期五_星期六".split("_"),
			weekdaysShort: "周日_周一_周二_周三_周四_周五_周六".split("_"),
			weekdaysMin: "日_一_二_三_四_五_六".split("_"),
			months: "一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月".split("_"),
			monthsShort: "1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月".split("_"),
			ordinal: function(e, t) {
				return t === "W" ? e + "周" : e + "日";
			},
			weekStart: 1,
			yearStart: 4,
			formats: {
				LT: "HH:mm",
				LTS: "HH:mm:ss",
				L: "YYYY/MM/DD",
				LL: "YYYY年M月D日",
				LLL: "YYYY年M月D日Ah点mm分",
				LLLL: "YYYY年M月D日ddddAh点mm分",
				l: "YYYY/M/D",
				ll: "YYYY年M月D日",
				lll: "YYYY年M月D日 HH:mm",
				llll: "YYYY年M月D日dddd HH:mm"
			},
			relativeTime: {
				future: "%s内",
				past: "%s前",
				s: "几秒",
				m: "1 分钟",
				mm: "%d 分钟",
				h: "1 小时",
				hh: "%d 小时",
				d: "1 天",
				dd: "%d 天",
				M: "1 个月",
				MM: "%d 个月",
				y: "1 年",
				yy: "%d 年"
			},
			meridiem: function(e, t) {
				var n = 100 * e + t;
				return n < 600 ? "凌晨" : n < 900 ? "早上" : n < 1100 ? "上午" : n < 1300 ? "中午" : n < 1800 ? "下午" : "晚上";
			}
		};
		return n.default.locale(r, null, !0), r;
	}));
}));
d();
function f(e) {
	let t = e.interceptors.request.use((t) => {
		let n = new URL(e.getUri(t), window.location.href);
		return n.origin === window.location.origin && n.pathname.startsWith("/api/") && t.headers.set("Accept-Language", s.value), t;
	});
	return () => e.interceptors.request.eject(t);
}
function p() {
	let e = () => i(l.value.language === "system" ? a(navigator.languages) : l.value.language), n = t(() => l.value.language, e, {
		immediate: !0,
		flush: "sync"
	}), r = t(s, (e) => {
		document.documentElement.lang = e, document.documentElement.dir = o(e) ? "rtl" : "ltr";
	}, { immediate: !0 }), u = f(c);
	return window.addEventListener("languagechange", e), () => {
		n(), r(), u(), window.removeEventListener("languagechange", e);
	};
}
var m = n(() => ({
	button: {
		zoomIn: r("放大"),
		zoomOut: r("缩小"),
		resetZoom: r("重置缩放"),
		preview: r("预览"),
		source: r("代码"),
		collapse: r("折叠"),
		copy: r("复制"),
		copied: r("已复制"),
		download: r("下载"),
		minimize: r("最小化"),
		maximize: r("最大化"),
		flipY: r("垂直翻转"),
		flipX: r("水平翻转"),
		rotateLeft: r("向左旋转"),
		rotateRight: r("向右旋转"),
		previous: r("上一个"),
		next: r("下一个"),
		back: r("返回"),
		confirm: r("确认"),
		cancel: r("取消")
	},
	error: {
		vanilla: r("错误"),
		image: r("图片加载失败"),
		mermaid: r("Mermaid 渲染失败"),
		katex: r("KaTeX 渲染失败"),
		harden: r("已拦截")
	},
	link: {
		title: r("打开外部链接？"),
		description: r("你即将访问外部网站"),
		copy: r("复制链接"),
		open: r("打开链接")
	},
	dialog: {
		fullscreen: r("全屏预览"),
		imagePreview: r("图片预览")
	}
}));
n(() => ({
	placeholder: r("请输入消息..."),
	stopBtnText: r("中止"),
	refreshTipText: r("重新生成"),
	copyTipText: r("复制"),
	likeTipText: r("点赞"),
	dislikeTipText: r("点踩"),
	copyCodeBtnText: r("复制代码"),
	copyCodeSuccessText: r("已复制"),
	clearHistoryBtnText: r("清空历史记录"),
	copyTextSuccess: r("已成功复制到剪贴板"),
	copyTextFail: r("复制到剪贴板失败"),
	confirmClearHistory: r("确定要清空所有的消息吗？"),
	loadingText: r("思考中..."),
	loadingEndText: r("已深度思考"),
	uploadImageText: r("上传图片"),
	uploadAttachmentText: r("上传附件"),
	shareTipText: r("分享")
}));
//#endregion
export { d as i, f as n, p as r, m as t };

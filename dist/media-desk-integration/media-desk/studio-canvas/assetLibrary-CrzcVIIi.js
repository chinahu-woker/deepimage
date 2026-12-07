import { $ as e, $n as t, D as n, E as r, En as i, Ft as a, Ht as o, J as s, On as c, Yt as l, _ as u, b as d, bt as f, ct as p, g as m, it as h, k as g, mt as _, o as v, qt as y, rr as b, tt as x, v as S, vn as C, wt as ee, xn as w, xt as T, y as E } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { C as D, w as O } from "./runtime-dom.esm-bundler-DJlltg8e.js";
import { f as k, i as A, r as j } from "./vue-B3FCoqtS.js";
import { $ as M } from "./settings-Dz-6QU9j.js";
import { _ as N, v as P } from "./vue-flow-core-C_3azl8V.js";
import { t as F } from "./css-DjHiXeba.js";
import "./css-D1xJ0yp_.js";
import { c as te, g as I, i as ne, l as re } from "./css-Dwu54KmF.js";
import { r as ie, t as ae, u as oe } from "./css-gk8bBvJ-.js";
import { t as L } from "./css-hQGl0DEX.js";
import { _ as R, d as se, g as ce, i as le, n as ue, r as de, t as fe, v as z } from "./IconFolder-u1qdIpwL.js";
import { t as B } from "./message-box-CovKZwoB.js";
import { t as pe } from "./css-sf-AKV94.js";
import { t as me } from "./card-CGretIaF.js";
import { t as he } from "./dialog-Cztd05O6.js";
import { t as ge } from "./popover-BfSGS0zi.js";
import "./css-O--6hr_h.js";
import { t as _e } from "./createVueComponent-BCT9JSh2.js";
import { i as ve, n as ye, r as be, t as xe } from "./IconVideo-DKNtcPNj.js";
import { n as Se, r as Ce } from "./IconLoader2-BT7NLweZ.js";
import { t as we } from "./IconSearch-BsAErW6j.js";
import { n as Te, r as Ee, t as V } from "./saveFile-LVKSDkCJ.js";
import { t as De } from "./IconX-BUEfb2-A.js";
import { t as Oe } from "./workspaceFiles-CqNRt0Mq.js";
import "./css-ESOFUFUS.js";
import "./css-Dn2_TRWE.js";
import "./css-UfwlbOsx.js";
import "./css-BH885wfS.js";
import "./css-D4N6de2i.js";
import "./css-DUXISzZK.js";
import "./css-rxw2rI88.js";
//#region ../toonflow-integration/node_modules/.bun/@tabler+icons-vue@3.46.0+7ef784a486a7875f/node_modules/@tabler/icons-vue/dist/esm/icons/IconDots.mjs
var ke = _e("outline", "dots", "Dots", [
	["path", {
		d: "M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",
		key: "svg-0"
	}],
	["path", {
		d: "M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",
		key: "svg-1"
	}],
	["path", {
		d: "M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",
		key: "svg-2"
	}]
]), Ae = _e("outline", "layout-grid", "LayoutGrid", [
	["path", {
		d: "M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
		key: "svg-0"
	}],
	["path", {
		d: "M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
		key: "svg-1"
	}],
	["path", {
		d: "M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
		key: "svg-2"
	}],
	["path", {
		d: "M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4",
		key: "svg-3"
	}]
]), je = _e("outline", "player-play", "PlayerPlay", [["path", {
	d: "M7 4v16l13 -8l-13 -8",
	key: "svg-0"
}]]), H = Symbol.for("toonflow.nodePreviewObserver");
function U() {
	let e = P(), t = s("nodeDocument", void 0), n = C(!e || typeof IntersectionObserver > "u");
	if (n.value) return n;
	o(() => t?.targets.has(e), (e) => {
		e && (n.value = !0);
	}, {
		immediate: !0,
		flush: "sync"
	});
	let { nodeEl: r } = N(), i = globalThis;
	if (!i[H]) {
		let e = /* @__PURE__ */ new Map(), t = new IntersectionObserver((n) => {
			for (let r of n) r.isIntersecting && (e.get(r.target)?.forEach((e) => {
				e.value = !0;
			}), e.delete(r.target), t.unobserve(r.target));
		}, { rootMargin: "240px" });
		i[H] = {
			observer: t,
			targets: e
		};
	}
	let { observer: a, targets: c } = i[H];
	return o(r, (e, t, r) => {
		if (!e || n.value) return;
		let i = c.get(e) ?? /* @__PURE__ */ new Set();
		i.add(n), c.set(e, i), a.observe(e), r(() => {
			i.delete(n), c.get(e) === i && !i.size && (c.delete(e), a.unobserve(e));
		});
	}, {
		immediate: !0,
		flush: "post"
	}), n;
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/workspaceFiles.ts
function W(e) {
	if (!e || /[\\/]/.test(e) || e === "." || e === "..") throw Error("节点 ID 不能作为文件夹名称");
	return `assets/${e}`;
}
async function Me(e, t, n) {
	let r = W(t);
	for (let t of ["assets", r]) await e.mkdir(t).catch((e) => {
		if (e.response?.data?.data?.code !== "EEXIST") throw e;
	});
	let i = n.name.match(/\.[a-zA-Z0-9]{1,10}$/)?.[0].toLowerCase() ?? "", a = `${r}/${crypto.randomUUID()}${i}`;
	return await e.write(a, n, !0), a;
}
function G() {
	let e = s("workspaceFiles", void 0), t = s("retainNodeFiles", !1);
	function n() {
		if (!e) throw Error("当前画布未提供工作区文件能力");
		return e();
	}
	function r(e, t) {
		return Me(n(), e, t);
	}
	async function a(e) {
		let r = W(e);
		t || await n().remove(r, !0).catch((e) => {
			if (e.response?.data?.data?.code !== "ENOENT") throw e;
		});
	}
	function c(e, t) {
		let r = C(""), a = U();
		return o([() => i(e), a], async ([e, i], a, o) => {
			let s = !1, c = "", l;
			if (o(() => {
				s = !0, l?.release(), c && URL.revokeObjectURL(c);
			}), r.value = "", e && i) try {
				let t = n();
				if (l = t.acquireUrl?.(e.url, e.mimeType), l) {
					let e = await l.url;
					s || (r.value = e);
					return;
				}
				let i = await t.read(e.url);
				if (s) return;
				r.value = c = URL.createObjectURL(new Blob([i], { type: e.mimeType }));
			} catch (e) {
				s || t(e);
			}
		}, { immediate: !0 }), r;
	}
	return {
		getWorkspaceFiles: n,
		uploadFile: r,
		removeNodeFiles: a,
		useFileUrl: c
	};
}
//#endregion
//#region ../toonflow-integration/apps/server/src/lib/documentFormats.ts
var K = {
	doc: "application/msword",
	docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	docm: "application/vnd.ms-word.document.macroenabled.12",
	xls: "application/vnd.ms-excel",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	xlsm: "application/vnd.ms-excel.sheet.macroenabled.12",
	xlsb: "application/vnd.ms-excel.sheet.binary.macroenabled.12",
	ppt: "application/vnd.ms-powerpoint",
	pps: "application/vnd.ms-powerpoint",
	pot: "application/vnd.ms-powerpoint",
	pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
	pptm: "application/vnd.ms-powerpoint.presentation.macroenabled.12",
	ppsx: "application/vnd.openxmlformats-officedocument.presentationml.slideshow",
	ppsm: "application/vnd.ms-powerpoint.slideshow.macroenabled.12",
	odt: "application/vnd.oasis.opendocument.text",
	ods: "application/vnd.oasis.opendocument.spreadsheet",
	odp: "application/vnd.oasis.opendocument.presentation",
	rtf: "application/rtf",
	epub: "application/epub+zip",
	csv: "text/csv",
	pdf: "application/pdf"
}, Ne = Object.keys(K).map((e) => `.${e}`).join(",");
function q(e, t = "") {
	let n = e.split(/[\\/]/).pop()?.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? "";
	if (Object.hasOwn(K, n)) return n;
	let r = t.split(";")[0].trim().toLowerCase();
	return r === "text/rtf" ? "rtf" : r === "application/csv" ? "csv" : Object.keys(K).find((e) => K[e] === r);
}
function J(e, t = "") {
	let n = q(e, t);
	return n ? K[n] : void 0;
}
var Y = {
	txt: "text/plain",
	text: "text/plain",
	log: "text/x-log",
	html: "text/html",
	htm: "text/html",
	xhtml: "application/xhtml+xml",
	md: "text/markdown",
	markdown: "text/markdown",
	mdx: "text/mdx",
	rst: "text/x-rst",
	adoc: "text/asciidoc",
	json: "application/json",
	jsonc: "application/jsonc",
	json5: "application/json5",
	jsonl: "application/x-ndjson",
	ndjson: "application/x-ndjson",
	xml: "application/xml",
	xsl: "application/xslt+xml",
	xslt: "application/xslt+xml",
	xsd: "application/xml",
	yaml: "application/yaml",
	yml: "application/yaml",
	toml: "application/toml",
	ini: "text/x-ini",
	cfg: "text/x-ini",
	conf: "text/x-config",
	env: "text/x-env",
	properties: "text/x-properties",
	js: "text/javascript",
	mjs: "text/javascript",
	cjs: "text/javascript",
	jsx: "text/jsx",
	ts: "text/typescript",
	mts: "text/typescript",
	cts: "text/typescript",
	tsx: "text/tsx",
	vue: "text/x-vue",
	svelte: "text/x-svelte",
	astro: "text/x-astro",
	css: "text/css",
	scss: "text/x-scss",
	sass: "text/x-sass",
	less: "text/x-less",
	py: "text/x-python",
	pyw: "text/x-python",
	java: "text/x-java",
	kt: "text/x-kotlin",
	kts: "text/x-kotlin",
	cs: "text/x-csharp",
	c: "text/x-c",
	h: "text/x-c",
	cpp: "text/x-c++",
	cxx: "text/x-c++",
	cc: "text/x-c++",
	hpp: "text/x-c++",
	go: "text/x-go",
	rs: "text/x-rust",
	rb: "text/x-ruby",
	php: "text/x-php",
	swift: "text/x-swift",
	m: "text/x-objectivec",
	mm: "text/x-objectivec",
	sh: "text/x-shellscript",
	bash: "text/x-shellscript",
	zsh: "text/x-shellscript",
	ps1: "text/x-powershell",
	psm1: "text/x-powershell",
	bat: "text/x-bat",
	cmd: "text/x-bat",
	sql: "application/sql",
	graphql: "application/graphql",
	gql: "application/graphql",
	proto: "text/x-protobuf",
	lua: "text/x-lua",
	r: "text/x-r",
	dart: "text/x-dart",
	ipynb: "application/json",
	tex: "text/x-tex",
	bib: "text/x-bibtex",
	srt: "application/x-subrip",
	vtt: "text/vtt",
	tsv: "text/tab-separated-values",
	diff: "text/x-diff",
	patch: "text/x-diff"
}, X = {
	"application/javascript": "text/javascript",
	"application/x-javascript": "text/javascript",
	"application/typescript": "text/typescript",
	"application/x-typescript": "text/typescript",
	"application/python": "text/x-python",
	"application/x-python": "text/x-python",
	"application/sh": "text/x-shellscript",
	"application/x-sh": "text/x-shellscript",
	"application/shellscript": "text/x-shellscript",
	"application/x-shellscript": "text/x-shellscript",
	"application/php": "text/x-php",
	"application/x-php": "text/x-php",
	"application/x-httpd-php": "text/x-php",
	"text/xml": "application/xml",
	"text/yaml": "application/yaml",
	"text/x-yaml": "application/yaml",
	"application/x-yaml": "application/yaml"
};
function Pe(e, t = "") {
	let n = e.split(/[\\/]/).pop()?.toLowerCase() ?? "";
	if (/^(?:readme|license|licence|notice|changelog|authors|copying)$/.test(n)) return "text/plain";
	if (/^(?:dockerfile|makefile|gemfile|\.gitignore|\.gitattributes|\.editorconfig|\.npmrc|\.env(?:\..+)?)$/.test(n)) return "text/x-config";
	let r = n.match(/\.([^.]+)$/)?.[1] ?? "";
	if (Object.hasOwn(Y, r)) return Y[r];
	let i = t.split(";")[0].trim().toLowerCase(), a = Object.hasOwn(X, i) ? X[i] : i;
	if (/^text\/[\w.+-]+$/.test(a) || /^application\/(?:[\w.-]+\+(?:json|xml)|(?:x-)?(?:json|jsonc|json5|ndjson|xml|yaml|toml|javascript|typescript|sql|graphql|sh|shellscript|python|php|subrip))$/.test(a)) return a;
}
function Fe(e, t = "") {
	return J(e) ?? Pe(e) ?? J("", t) ?? Pe("", t);
}
function Ie(e, t = "") {
	let n = q(e);
	if (n) return n;
	let r = Pe(e), i = e.split(/[\\/]/).pop()?.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? "";
	if (r && Object.hasOwn(Y, i)) return i;
	let a = r ? void 0 : q("", t);
	if (a) return a;
	let o = r ?? Pe("", t);
	return o ? Object.keys(Y).find((e) => Y[e] === o) ?? "txt" : void 0;
}
var Le = `${Ne},${Object.keys(Y).map((e) => `.${e}`).join(",")},text/*,application/json,application/xml,application/yaml`;
function Re(e) {
	let t = e[0] === 255 && e[1] === 254 ? "utf-16le" : e[0] === 254 && e[1] === 255 ? "utf-16be" : "utf-8";
	try {
		let n = new TextDecoder(t, { fatal: !0 }).decode(e);
		if (n.includes("\0")) throw Error("binary");
		return n;
	} catch {
		throw Error("无法读取文本：仅支持 UTF-8 或带 BOM 的 UTF-16 编码，请转换编码后重试。");
	}
}
//#endregion
//#region ../toonflow-integration/apps/server/src/agent/mentionSources.ts
function Z(e) {
	return !!e && typeof e == "object" && !Array.isArray(e);
}
function ze(e) {
	return Z(e.data) ? e.data : {};
}
function Be(e) {
	let t = ze(e).label ?? e.label;
	return (typeof t == "string" && t.trim() ? t : e.id).slice(0, 255);
}
function Ve(e, t) {
	let n = ze(e), r = (Z(n.outputs) ? n.outputs : {})[t];
	if (Z(r)) {
		let { dataType: e, value: t } = r;
		if (e === "STRING" && typeof t == "string" || e === "BOOLEAN" && typeof t == "boolean" || e === "INT" && typeof t == "number" && Number.isSafeInteger(t) || e === "FLOAT" && typeof t == "number" && Number.isFinite(t)) return {
			dataType: e,
			value: t
		};
		if ([
			"IMAGE",
			"MASK",
			"VIDEO",
			"AUDIO",
			"FILE"
		].includes(String(e)) && Z(t) && typeof t.url == "string" && t.url.trim() && typeof t.mimeType == "string") return {
			dataType: String(e),
			value: {
				url: t.url,
				mimeType: t.mimeType
			}
		};
	}
	let i = (Array.isArray(n.handles) ? n.handles : []).find((e) => Z(e) && e.id === t && e.type === "source");
	if (Z(i) && (Array.isArray(i.dataType) ? i.dataType : [i.dataType]).includes("STRING") || e.type === "remote-textNode" && t === "text") {
		if (typeof n.textSnapshot == "string") return {
			dataType: "STRING",
			value: n.textSnapshot
		};
		if (typeof n.textPath == "string" && n.textPath) return {
			dataType: "STRING",
			textPath: n.textPath
		};
	}
}
function He(e) {
	let t = ze(e), n = Array.isArray(t.handles) ? t.handles : [], r = /* @__PURE__ */ new Map();
	for (let e of n) Z(e) && e.type === "source" && typeof e.id == "string" && r.set(e.id, {
		name: typeof e.label == "string" ? e.label.slice(0, 160) : e.id,
		dataType: String(Array.isArray(e.dataType) ? e.dataType[0] : e.dataType ?? "")
	});
	if (Z(t.outputs)) for (let e in t.outputs) {
		if (!Object.hasOwn(t.outputs, e) || e === "toJSON" || r.has(e)) continue;
		let n = t.outputs[e];
		Z(n) && r.set(e, {
			name: e,
			dataType: String(n.dataType ?? "")
		});
	}
	return !r.size && e.type === "remote-textNode" && (t.textPath || t.textSnapshot) && r.set("text", {
		name: "文本输出",
		dataType: "STRING"
	}), [...r].map(([t, n]) => {
		let r = Ve(e, t), i = !!r && (r.textPath !== void 0 || (typeof r.value == "string" ? !!r.value.trim() : r.value !== void 0)), a = r?.textPath ? "文本内容" : Z(r?.value) ? String(r.value.url).slice(-160).split(/[\\/]/).pop() ?? "" : r?.value === void 0 ? "暂无输出" : String(r.value).slice(0, 160), o = r?.value, s = r && [
			"IMAGE",
			"MASK",
			"VIDEO"
		].includes(r.dataType) && Z(o) && typeof o.url == "string" && o.url.length <= 4096 && typeof o.mimeType == "string" && o.mimeType.length <= 128 ? {
			url: o.url,
			mimeType: o.mimeType
		} : void 0;
		return {
			id: t,
			...n,
			dataType: r?.dataType ?? n.dataType,
			preview: a,
			available: i,
			...s ? { thumbnail: s } : {}
		};
	});
}
async function Ue(e, t, n = {}) {
	let r = n.query?.trim().toLocaleLowerCase() ?? "", i = Math.max(1, Math.min(50, n.limit ?? 20)), a = 0;
	if (n.cursor) {
		let e;
		try {
			e = JSON.parse(n.cursor);
		} catch {
			throw Error("分页已失效，请重新搜索");
		}
		if (!Array.isArray(e) || e[0] !== t || e[1] !== r || !Number.isSafeInteger(e[2]) || e[2] < 0) throw Error("分页已失效，请重新搜索");
		a = e[2];
	}
	let o = [], s = Math.min(e.length, a + 2e3);
	for (; a < s && o.length < i; a++) {
		n.signal?.throwIfAborted();
		let t = e[a];
		if (!t || typeof t.id != "string") continue;
		let i = Be(t);
		if (r && !`${t.id} ${i}`.toLocaleLowerCase().includes(r)) continue;
		let s = He(t), c = s.find((e) => e.available), l = s.find((e) => e.thumbnail), u = l?.thumbnail;
		o.push({
			id: t.id,
			name: i,
			outputCount: s.length,
			hasOutput: !!c,
			dataType: (l ?? c ?? s[0])?.dataType,
			...u ? { thumbnail: u } : {}
		});
	}
	return {
		items: o,
		...a < e.length ? { nextCursor: JSON.stringify([
			t,
			r,
			a
		]) } : {}
	};
}
async function We(e, t, n, r) {
	let i = t.replace(/\.json$/i, "").slice(0, 255), a = Be(e), o = {
		kind: "canvas",
		canvasId: t,
		canvasName: i,
		nodeId: e.id,
		nodeName: a
	}, s = {
		id: crypto.randomUUID(),
		label: a,
		source: o,
		dataType: "NODE",
		value: null
	};
	if (n === void 0) return s;
	let c = He(e).find((e) => e.id === n), l = Ve(e, n);
	if (!c?.available || !l) throw Error("这个输出暂无内容，请重新选择");
	let u = l.textPath === void 0 ? l.value : await r(l.textPath);
	if (typeof u == "string" && u.length > 1e5) throw Error("文本引用最多支持 100000 个字符，请缩小内容后重试");
	return typeof u == "string" && !u.trim() ? s : {
		...s,
		label: `${a} · ${c.name}`.slice(0, 500),
		source: {
			...o,
			outputId: n,
			outputName: c.name
		},
		dataType: l.dataType,
		value: u
	};
}
function Ge(e) {
	let t = J(e);
	if (t) return {
		mimeType: t,
		dataType: "FILE"
	};
	let n = Pe(e);
	if (n) return {
		mimeType: n,
		dataType: "STRING"
	};
	let r = e.split(".").pop()?.toLowerCase() ?? "", i = {
		png: "image/png",
		jpg: "image/jpeg",
		jpeg: "image/jpeg",
		webp: "image/webp",
		gif: "image/gif",
		avif: "image/avif",
		apng: "image/apng",
		bmp: "image/bmp",
		svg: "image/svg+xml",
		ico: "image/x-icon",
		mp4: "video/mp4",
		m4v: "video/mp4",
		webm: "video/webm",
		mov: "video/quicktime",
		mkv: "video/x-matroska",
		avi: "video/x-msvideo",
		ogv: "video/ogg",
		mp3: "audio/mpeg",
		wav: "audio/wav",
		ogg: "audio/ogg",
		opus: "audio/ogg",
		flac: "audio/flac",
		m4a: "audio/mp4",
		aac: "audio/aac"
	}, a = i[r] ?? "application/octet-stream";
	return {
		mimeType: a,
		dataType: i[r] ? a.startsWith("image/") ? "IMAGE" : a.startsWith("video/") ? "VIDEO" : a.startsWith("audio/") ? "AUDIO" : "STRING" : "FILE"
	};
}
//#endregion
//#region ../toonflow-integration/apps/web/src/components/agent/mentionThumbnail.vue?vue&type=script&setup=true&lang.ts
var Ke = ["aria-busy", "title"], qe = ["src"], Je = ["src"], Ye = /*#__PURE__*/ k(/* @__PURE__ */ g({
	__name: "mentionThumbnail",
	props: {
		thumbnail: {},
		directory: {},
		globalAsset: { type: Boolean }
	},
	setup(e) {
		let t = e, n = C(), r = C(!1), i = C(""), { src: a, preparing: s, error: l, handleError: u, handleLoaded: f } = Te(i, () => t.thumbnail?.mimeType.startsWith("video/") ? "video" : "image"), m = C(!1), g;
		return p(() => {
			g = new IntersectionObserver(([e]) => {
				r.value = !!e?.isIntersecting;
			}), n.value && g.observe(n.value);
		}), h(() => g?.disconnect()), o([
			r,
			() => t.thumbnail?.url,
			() => t.thumbnail?.mimeType,
			() => t.directory,
			() => t.globalAsset
		], async ([e, t, n, r, a], o, s) => {
			if (i.value = "", m.value = !1, !e || !t) return;
			if (a) {
				i.value = window.__deepOperationCanvasApi(`/api/assets/read?path=${encodeURIComponent(t)}`);
				return;
			}
			if (!r) return;
			let c = !1, l = Oe(r).acquireUrl(t, n);
			s(() => {
				c = !0, l.release();
			});
			try {
				let e = await l.url;
				c || (i.value = e);
			} catch {
				c || (m.value = !0);
			}
		}), (t, r) => (_(), d("span", {
			ref_key: "element",
			ref: n,
			class: "mentionThumbnail",
			"aria-hidden": "true",
			"aria-busy": c(s),
			title: c(s) ? c(A)("正在生成兼容预览…") : c(l) || void 0
		}, [c(a) && !m.value && !c(s) && !c(l) ? (_(), d(v, { key: 0 }, [e.thumbnail?.mimeType.startsWith("video/") ? (_(), d("video", {
			key: 0,
			src: c(a),
			preload: "auto",
			muted: "",
			playsinline: "",
			onLoadeddata: r[0] ||= (...e) => c(f) && c(f)(...e),
			onError: r[1] ||= (...e) => c(u) && c(u)(...e)
		}, null, 40, qe)) : (_(), d("img", {
			key: 1,
			src: c(a),
			alt: "",
			draggable: "false",
			onLoad: r[2] ||= (...e) => c(f) && c(f)(...e),
			onError: r[3] ||= (...e) => c(u) && c(u)(...e)
		}, null, 40, Je))], 64)) : T(t.$slots, "default", {}, void 0, !0, 1)], 8, Ke));
	}
}), [["__scopeId", "data-v-7adb2af1"]]), Xe = {
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	webp: "image/webp",
	gif: "image/gif",
	avif: "image/avif",
	apng: "image/apng",
	bmp: "image/bmp",
	svg: "image/svg+xml",
	ico: "image/x-icon",
	tif: "image/tiff",
	tiff: "image/tiff",
	heic: "image/heic",
	heif: "image/heif",
	mp4: "video/mp4",
	m4v: "video/mp4",
	webm: "video/webm",
	mov: "video/quicktime",
	mkv: "video/x-matroska",
	avi: "video/x-msvideo",
	ts: "video/mp2t",
	ogv: "video/ogg",
	mp3: "audio/mpeg",
	wav: "audio/wav",
	ogg: "audio/ogg",
	opus: "audio/ogg",
	flac: "audio/flac",
	m4a: "audio/mp4",
	aac: "audio/aac",
	pcm: "audio/pcm"
};
function Ze(e) {
	let t = e.type.split(";")[0]?.trim().toLowerCase() ?? "";
	return !t || t === "application/octet-stream" ? Xe[e.name.split(".").at(-1)?.toLowerCase() ?? ""] ?? t : t;
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/canvasDrop.ts
var Q = "application/toonflow-asset", $ = {
	...Xe,
	txt: "text/plain",
	md: "text/markdown",
	markdown: "text/markdown",
	csv: "text/csv",
	log: "text/plain",
	json: "application/json",
	xml: "application/xml",
	html: "text/html",
	css: "text/css",
	js: "text/javascript",
	ndjson: "application/x-ndjson"
}, Qe = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp",
	"image/gif": "gif",
	"image/avif": "avif",
	"image/apng": "apng",
	"image/bmp": "bmp",
	"image/svg+xml": "svg",
	"image/x-icon": "ico",
	"audio/mpeg": "mp3",
	"audio/wav": "wav",
	"audio/ogg": "ogg",
	"audio/mp4": "m4a",
	"audio/aac": "aac",
	"audio/flac": "flac",
	"video/mp4": "mp4",
	"video/webm": "webm",
	"video/quicktime": "mov",
	"video/x-matroska": "mkv",
	"video/x-msvideo": "avi"
};
function $e(e) {
	let t = e.type.split(";")[0]?.trim().toLowerCase() ?? "";
	return /^(image|audio|video)\//.test(t) ? t : $[e.name.split(".").pop()?.toLowerCase() ?? ""] ?? "";
}
function et(e) {
	let t = Ze(e), n = e.name.split(".").pop().toLowerCase(), r = !t || t === "application/octet-stream" ? $[n] ?? t : t, i = r.startsWith("image/") ? "image" : r.startsWith("audio/") ? "audio" : r.startsWith("video/") ? "video" : r.startsWith("text/") || /^application\/(json|xml|javascript|x-ndjson)$/.test(r) ? "text" : void 0;
	return {
		mimeType: r,
		kind: i,
		type: i ? `remote-${i}Node` : void 0
	};
}
function tt(e, t) {
	let n = Qe[e] ?? (e.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "bin");
	return "pasted-media-" + Date.now() + "-" + (t + 1) + "." + n;
}
function nt(e, t = 0) {
	let n = e instanceof File ? e : void 0, r = n && $e(n) || (/^(image|audio|video)\//.test(e.type) ? e.type : "application/octet-stream");
	return new File([e], tt(r, t), { type: r });
}
function rt(e) {
	let t = e.clipboardData;
	if (!t) return [];
	let n = [];
	for (let e of t.items) {
		if (e.kind !== "file") continue;
		let t = e.getAsFile();
		t && $e(t) && n.push(t);
	}
	return n.length || n.push(...Array.from(t.files).filter((e) => !!$e(e))), n.map((e, t) => nt(e, t));
}
function it(e, t) {
	t.type === "file" && e.dataTransfer && (e.dataTransfer.effectAllowed = "copy", e.dataTransfer.setData(Q, t.path));
}
function at(e) {
	return e.dataTransfer?.types.some((e) => e === Q || e === "Files") ?? !1;
}
async function ot(e, t) {
	let n = e.dataTransfer;
	if (!n) return;
	let r = n.getData(Q), i = Array.from(n.files), { signal: a, flow: o } = t, s = o.screenToFlowCoordinate({
		x: e.clientX,
		y: e.clientY
	});
	try {
		if (a.throwIfAborted(), r) {
			let { data: e } = await M.get("/api/assets/read", {
				params: { path: r },
				responseType: "blob",
				signal: a
			});
			i = [new File([e], r.split("/").pop(), { type: e.type })];
		}
		await st(i, s, t);
	} catch (e) {
		a.aborted || ct(e);
	}
}
async function st(e, t, n) {
	let { signal: r, flow: i, availableNodes: a } = n, o = Oe(n.directory), s = [];
	return await Promise.all(e.map(async (e, n) => {
		if (r.aborted) return;
		let c = crypto.randomUUID(), l, u = !1;
		try {
			let { mimeType: d, kind: f, type: p } = et(e);
			if (!f || !p) throw Error(A("{0}：该文件类型暂不支持导入画布", { 0: e.name }));
			if (!a.some((e) => e.type === p)) throw Error(A("{0}：请先安装并启用对应的基础节点", { 0: e.name }));
			let m, h;
			f === "text" ? h = await e.text() : (f === "video" && (i.addNodes({
				id: c,
				type: p,
				position: {
					x: t.x + n * 32,
					y: t.y + n * 32
				},
				data: {
					label: e.name,
					outputs: {}
				}
			}), u = !0), l = await Me(o, c, e), m = {
				dataType: f === "image" ? "IMAGE" : f === "audio" ? "AUDIO" : "VIDEO",
				value: {
					url: l,
					mimeType: d
				}
			}), r.throwIfAborted();
			let g = u && i.findNode(c);
			if (u) {
				if (!g) throw Error("原节点已删除，视频已保存在本地素材库。");
				if (g.data.outputs?.[f]?.value?.url && g.data.outputs[f].value.url !== l) throw Error("节点已换用其他素材，已保留该修改；本次原片可在素材库找到。");
				g.data.outputs ||= {}, g.data.outputs[f] = m;
			} else i.addNodes({
				id: c,
				type: p,
				position: {
					x: t.x + n * 32,
					y: t.y + n * 32
				},
				data: f === "text" ? {
					label: e.name,
					textSnapshot: h
				} : {
					label: e.name,
					outputs: { [f]: m }
				}
			});
			s.push(c);
		} catch (e) {
			l && await o.remove(l).catch(ct), r.aborted || ct(e);
		}
	})), s;
}
function ct(e) {
	F.error(M.isAxiosError(e) ? e.response?.data.message || e.message : e instanceof Error ? e.message : A("文件导入失败"));
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/components/assetMenu.vue?vue&type=script&setup=true&lang.ts
var lt = { class: "moveTrigger" }, ut = { class: "moveLabel" }, dt = ["aria-label"], ft = /*#__PURE__*/ k(/* @__PURE__ */ g({
	__name: "assetMenu",
	props: { entries: {} },
	emits: ["changed"],
	setup(e, { expose: t, emit: i }) {
		let a = e, o = i, s = C(), l = w({ getBoundingClientRect: () => new DOMRect() }), p = w(), h = C(!1), g = C(!1), ee = m(() => p.value?.path.split("/").slice(0, -1).join("/") || "."), T = m(() => {
			function e(t) {
				return t.filter((e) => e.type === "directory").flatMap((t) => [{
					label: t.path,
					path: t.path
				}, ...e(t.children ?? [])]);
			}
			return [{
				label: A("素材库根目录"),
				path: "."
			}, ...e(a.entries)];
		});
		function D(e) {
			let t = p.value;
			return e === ee.value || t?.type === "directory" && (e === t.path || e.startsWith(t.path + "/"));
		}
		async function k(e, t) {
			s.value?.handleClose(), h.value = !1, p.value = t;
			let n = e.currentTarget, r = e.type === "contextmenu" ? new DOMRect(e.clientX, e.clientY, 0, 0) : n.getBoundingClientRect();
			l.value = { getBoundingClientRect: () => r }, await x(), s.value?.handleOpen();
		}
		function j() {
			h.value = !1, s.value?.handleClose();
		}
		function N(e) {
			e !== "cancel" && e !== "close" && F.error(M.isAxiosError(e) && e.response?.data.message || e.message);
		}
		async function P(e, t) {
			g.value = !0;
			try {
				await M.post("/api/assets/rename", {
					path: e.path,
					target: t
				}), o("changed", e.path, t);
			} finally {
				g.value = !1;
			}
		}
		async function te(e) {
			let t = p.value;
			j();
			try {
				await P(t, e === "." ? t.name : e + "/" + t.name);
			} catch (e) {
				N(e);
			}
		}
		async function I() {
			let e = p.value;
			j();
			try {
				let { value: t } = await B.prompt(A("新文件夹将创建在素材库根目录"), A("新建文件夹"), {
					inputValue: "新建文件夹",
					inputPattern: /^[^\\/]+$/,
					inputValidator: (e) => !!e?.trim() || A("请输入文件夹名称"),
					get inputErrorMessage() {
						return A("名称不能包含斜杠");
					},
					get confirmButtonText() {
						return A("创建并移动");
					},
					get cancelButtonText() {
						return A("取消");
					}
				}), n = t.trim();
				await M.post("/api/assets/mkdir", { path: n }), await P(e, n + "/" + e.name);
			} catch (e) {
				N(e), o("changed");
			}
		}
		async function ne(e) {
			if (e === "move") {
				h.value = !0;
				return;
			}
			let t = p.value, n = ee.value;
			j();
			try {
				if (e === "download" && await V(() => M.get("/api/assets/read", {
					params: {
						path: t.path,
						download: !0
					},
					responseType: "blob"
				}).then(({ data: e }) => e), t.name), e === "rename") {
					let { value: e } = await B.prompt(A("名称"), A("重命名"), {
						inputValue: t.name,
						inputPattern: /^[^\\/]+$/,
						inputValidator: (e) => !!e?.trim() || A("请输入名称"),
						get inputErrorMessage() {
							return A("名称不能包含斜杠");
						},
						get confirmButtonText() {
							return A("保存");
						},
						get cancelButtonText() {
							return A("取消");
						}
					});
					await P(t, n === "." ? e.trim() : n + "/" + e.trim());
				}
				if (e === "delete") {
					await B.confirm(A("确定删除“{0}”？", { 0: t.name }), A("删除素材"), {
						type: "warning",
						get confirmButtonText() {
							return A("删除");
						},
						get cancelButtonText() {
							return A("取消");
						}
					}), g.value = !0;
					try {
						await M.delete("/api/assets/remove", { data: { path: t.path } }), o("changed", t.path);
					} finally {
						g.value = !1;
					}
				}
			} catch (e) {
				N(e);
			}
		}
		return t({ openMenu: k }), (e, t) => {
			let i = pe, a = oe, o = ge, m = R, x = z, C = ce;
			return _(), S(C, {
				ref_key: "menu",
				ref: s,
				trigger: "contextmenu",
				virtualTriggering: "",
				virtualRef: l.value,
				placement: "bottom-start",
				showArrow: !1,
				hideOnClick: !1,
				popperClass: "assetActionMenu",
				onCommand: ne,
				onVisibleChange: t[3] ||= (e) => {
					e || (h.value = !1);
				}
			}, {
				dropdown: y(() => [p.value ? (_(), S(x, { key: 0 }, {
					default: y(() => [
						n(m, {
							command: "move",
							disabled: g.value
						}, {
							default: y(() => [n(o, {
								visible: h.value,
								"onUpdate:visible": t[2] ||= (e) => h.value = e,
								trigger: "hover",
								placement: "right-start",
								width: 220,
								offset: 0,
								showArrow: !1,
								showAfter: 0,
								hideAfter: 150,
								appendTo: ".assetActionMenu"
							}, {
								reference: y(() => [u("span", lt, [u("span", ut, b(c(A)("移动到")), 1), n(c(de), { size: 14 })])]),
								default: y(() => [u("div", {
									class: "moveDestinations",
									role: "menu",
									"aria-label": c(A)("移动到目录"),
									onClick: t[0] ||= O(() => {}, ["stop"]),
									onKeydown: t[1] ||= O(() => {}, ["stop"])
								}, [n(i, {
									text: "",
									icon: c(Se),
									disabled: g.value,
									role: "menuitem",
									onClick: I
								}, {
									default: y(() => [r(b(c(A)("新建文件夹")), 1)]),
									_: 1
								}, 8, ["icon", "disabled"]), n(a, { maxHeight: "260px" }, {
									default: y(() => [(_(!0), d(v, null, f(T.value, (e) => (_(), S(i, {
										key: e.path,
										text: "",
										icon: c(fe),
										disabled: g.value || D(e.path),
										role: "menuitem",
										title: e.label,
										onClick: (t) => te(e.path)
									}, {
										default: y(() => [r(b(e.label), 1)]),
										_: 2
									}, 1032, [
										"icon",
										"disabled",
										"title",
										"onClick"
									]))), 128))]),
									_: 1
								})], 40, dt)]),
								_: 1
							}, 8, ["visible"])]),
							_: 1
						}, 8, ["disabled"]),
						p.value.type === "file" ? (_(), S(m, {
							key: 0,
							command: "download",
							divided: ""
						}, {
							default: y(() => [r(b(c(A)("下载")), 1)]),
							_: 1
						})) : E("v-if", !0),
						n(m, {
							command: "rename",
							disabled: g.value
						}, {
							default: y(() => [r(b(c(A)("重命名")), 1)]),
							_: 1
						}, 8, ["disabled"]),
						n(m, {
							class: "deleteAction",
							command: "delete",
							disabled: g.value || !!p.value.children?.length,
							title: p.value.children?.length ? c(A)("请先删除文件夹内的素材") : void 0
						}, {
							default: y(() => [r(b(c(A)("删除")), 1)]),
							_: 1
						}, 8, ["disabled", "title"])
					]),
					_: 1
				})) : E("v-if", !0)]),
				_: 1
			}, 8, ["virtualRef"]);
		};
	}
}), [["__scopeId", "data-v-289a31bf"]]), pt = ["aria-label"], mt = ["aria-label"], ht = ["disabled"], gt = { class: "assetCount" }, _t = { class: "directoryHeading" }, vt = [
	"title",
	"aria-disabled",
	"onContextmenu"
], yt = { class: "browserMain" }, bt = { class: "browserHeader" }, xt = ["aria-label"], St = ["disabled"], Ct = [
	"disabled",
	"aria-current",
	"onClick"
], wt = { class: "headingRow" }, Tt = { class: "directoryTitle" }, Et = { class: "titleLine" }, Dt = { key: 0 }, Ot = { class: "headerActions" }, kt = ["aria-label"], At = ["aria-pressed", "onClick"], jt = {
	key: 0,
	class: "assetGrid"
}, Mt = [
	"draggable",
	"onDragstart",
	"onContextmenu"
], Nt = { class: "imageError" }, Pt = { class: "playButton" }, Ft = {
	key: 5,
	class: "mediaBadge"
}, It = ["title"], Lt = { class: "cardFooter" }, Rt = ["title"], zt = {
	key: 1,
	class: "emptyState"
}, Bt = /*#__PURE__*/ k(/* @__PURE__ */ g({
	__name: "assetBrowser",
	props: /*@__PURE__*/ e({
		entries: {},
		loading: { type: Boolean },
		uploading: { type: Boolean },
		newFolderParent: {},
		folderSaving: { type: Boolean },
		mediaKind: { type: Function },
		assetUrl: { type: Function },
		canSelect: { type: Function },
		selecting: { type: Boolean }
	}, {
		folder: { default: "." },
		folderModifiers: {},
		searchQuery: { default: "" },
		searchQueryModifiers: {},
		newFolderName: { default: "" },
		newFolderNameModifiers: {}
	}),
	emits: /*@__PURE__*/ e([
		"upload",
		"startFolder",
		"saveFolder",
		"cancelFolder",
		"preview",
		"menu",
		"drag",
		"select"
	], [
		"update:folder",
		"update:searchQuery",
		"update:newFolderName"
	]),
	setup(e, { emit: i }) {
		let s = e, p = a(e, "folder"), h = a(e, "searchQuery"), g = a(e, "newFolderName"), w = i, T = C(), k = C("all"), M = m(() => s.folderSaving || s.newFolderParent !== void 0), N = m(() => {
			let e = [];
			function t(n) {
				for (let r of n) r.draft || (e.push(r), r.children && t(r.children));
			}
			return t(s.entries), e;
		}), P = m(() => N.value.filter((e) => e.type === "file")), F = m(() => N.value.find((e) => e.path === p.value && e.type === "directory")), te = m(() => p.value === "." ? P.value : (F.value?.children ?? []).filter((e) => !e.draft)), I = m(() => te.value.filter((e) => e.type === "file")), re = m(() => te.value.filter((e) => e.type === "directory")), ie = m(() => {
			function e(t) {
				return t.filter((e) => e.type === "directory" && !e.draft).map((t) => ({
					name: t.name,
					path: t.path,
					children: e(t.children ?? []),
					source: t
				}));
			}
			return e(s.entries);
		}), ae = m(() => p.value === "." ? [] : p.value.split("/").map((e, t, n) => ({
			name: e,
			path: n.slice(0, t + 1).join("/")
		}))), R = m(() => [
			{
				value: "all",
				label: A("全部"),
				count: I.value.length
			},
			{
				value: "image",
				label: A("图片"),
				count: I.value.filter((e) => s.mediaKind(e) === "image").length
			},
			{
				value: "video",
				label: A("视频"),
				count: I.value.filter((e) => s.mediaKind(e) === "video").length
			},
			{
				value: "audio",
				label: A("音频"),
				count: I.value.filter((e) => s.mediaKind(e) === "audio").length
			},
			{
				value: "other",
				label: A("其他"),
				count: I.value.filter((e) => !s.mediaKind(e)).length
			}
		]), se = m(() => {
			let e = h.value.trim().toLocaleLowerCase();
			return te.value.filter((t) => e && !t.name.toLocaleLowerCase().includes(e) ? !1 : k.value === "all" || t.type === "file" && (s.mediaKind(t) ?? "other") === k.value).toSorted((e, t) => Number(t.type === "directory") - Number(e.type === "directory") || e.name.localeCompare(t.name, "zh-CN", { numeric: !0 }));
		});
		function ce(e) {
			z(e.path);
		}
		function z(e) {
			M.value || (p.value = e, k.value = "all");
		}
		function B(e) {
			e.type === "directory" ? z(e.path) : s.canSelect ? !s.selecting && s.canSelect(e) && w("select", e) : s.mediaKind(e) && w("preview", e);
		}
		function me(e) {
			if (e.type === "directory") return A("文件夹");
			let t = s.mediaKind(e);
			return t === "image" ? A("图片") : t === "video" ? A("视频") : t === "audio" ? A("音频") : e.name.split(".").length > 1 ? j`${e.name.split(".").at(-1)?.toLocaleUpperCase()} 文件` : A("文件");
		}
		return o(() => s.newFolderParent, async (e) => {
			e !== void 0 && (await x(), T.value?.select());
		}, { immediate: !0 }), o(N, () => {
			p.value !== "." && !F.value && (p.value = ".");
		}), (i, a) => {
			let o = le, s = oe, m = pe, x = ne, C = L;
			return _(), d("div", {
				class: "assetBrowser",
				role: "region",
				"aria-label": c(A)("素材库")
			}, [u("aside", {
				class: "browserSidebar",
				"aria-label": c(A)("素材目录")
			}, [
				u("button", {
					class: t(["allAssets", { active: p.value === "." }]),
					type: "button",
					disabled: M.value,
					onClick: a[0] ||= (e) => z(".")
				}, [
					n(c(Ae), {
						size: 19,
						"aria-hidden": "true"
					}),
					u("span", null, b(c(A)("全部素材")), 1),
					u("span", gt, b(P.value.length), 1)
				], 10, ht),
				u("div", _t, [u("span", null, b(c(A)("文件夹")), 1), u("span", null, b(N.value.length - P.value.length), 1)]),
				n(s, { class: "directoryScroll" }, {
					default: y(() => [n(o, {
						class: "directoryTree",
						data: ie.value,
						nodeKey: "path",
						props: { label: "name" },
						icon: c(de),
						currentNodeKey: p.value === "." ? void 0 : p.value,
						expandOnClickNode: !1,
						defaultExpandAll: "",
						highlightCurrent: "",
						emptyText: "",
						onNodeClick: ce
					}, {
						default: y(({ data: e, node: t }) => [u("span", {
							class: "directoryEntry",
							title: e.name,
							"aria-disabled": M.value,
							onContextmenu: O((t) => w("menu", t, e.source), ["prevent", "stop"])
						}, [(_(), S(ee(t.expanded && !t.isLeaf ? c(ue) : c(fe)), {
							size: 17,
							"aria-hidden": "true"
						})), u("span", null, b(e.name), 1)], 40, vt)]),
						_: 1
					}, 8, [
						"data",
						"icon",
						"currentNodeKey"
					])]),
					_: 1
				})
			], 8, mt), u("section", yt, [
				u("header", bt, [
					u("nav", {
						class: "breadcrumb",
						"aria-label": c(A)("当前目录")
					}, [u("button", {
						type: "button",
						disabled: M.value,
						onClick: a[1] ||= (e) => z(".")
					}, b(c(A)("素材库")), 9, St), (_(!0), d(v, null, f(ae.value, (e) => (_(), d(v, { key: e.path }, [n(c(de), {
						size: 13,
						"aria-hidden": "true"
					}), u("button", {
						type: "button",
						disabled: M.value,
						"aria-current": e.path === p.value ? "page" : void 0,
						onClick: (t) => z(e.path)
					}, b(e.name), 9, Ct)], 64))), 128))], 8, xt),
					u("div", wt, [u("div", Tt, [u("div", Et, [u("h2", null, b(F.value?.name ?? c(A)("全部素材")), 1), F.value ? (_(), S(m, {
						key: 0,
						class: "directoryMore",
						text: "",
						icon: c(ke),
						"aria-label": c(A)("更多 {0}", { 0: F.value.name }),
						title: c(A)("目录操作"),
						onClick: a[2] ||= (e) => w("menu", e, F.value)
					}, null, 8, [
						"icon",
						"aria-label",
						"title"
					])) : E("v-if", !0)]), u("p", null, [r(b(c(A)("{0} 个素材", { 0: I.value.length })), 1), re.value.length ? (_(), d("span", Dt, b(c(A)("· {0} 个文件夹", { 0: re.value.length })), 1)) : E("v-if", !0)])]), u("div", Ot, [
						n(x, {
							modelValue: h.value,
							"onUpdate:modelValue": a[3] ||= (e) => h.value = e,
							class: "searchInput",
							prefixIcon: c(we),
							placeholder: p.value === "." ? c(A)("搜索全部素材") : c(A)("搜索当前文件夹"),
							"aria-label": c(A)("搜索素材"),
							clearable: "",
							onKeydown: a[4] ||= D(O((e) => h.value = "", ["stop"]), ["esc"])
						}, null, 8, [
							"modelValue",
							"prefixIcon",
							"placeholder",
							"aria-label"
						]),
						n(m, {
							class: "createButton",
							icon: c(Se),
							disabled: e.newFolderParent !== void 0 || e.loading,
							onClick: a[5] ||= (e) => w("startFolder")
						}, {
							default: y(() => [r(b(c(A)("新建文件夹")), 1)]),
							_: 1
						}, 8, ["icon", "disabled"]),
						n(m, {
							class: "uploadButton",
							type: "primary",
							icon: c(Ee),
							loading: e.uploading,
							disabled: e.newFolderParent !== void 0 || e.loading || e.selecting,
							onClick: a[6] ||= (e) => w("upload")
						}, {
							default: y(() => [r(b(c(A)("本地上传")), 1)]),
							_: 1
						}, 8, [
							"icon",
							"loading",
							"disabled"
						])
					])]),
					u("div", {
						class: "filterRow",
						role: "group",
						"aria-label": c(A)("素材类型")
					}, [(_(!0), d(v, null, f(R.value, (e) => (_(), d("button", {
						key: e.value,
						class: t(["filterButton", { active: k.value === e.value }]),
						type: "button",
						"aria-pressed": k.value === e.value,
						onClick: (t) => k.value = e.value
					}, [r(b(e.label), 1), u("span", null, b(e.count), 1)], 10, At))), 128))], 8, kt)
				]),
				e.newFolderParent === void 0 ? E("v-if", !0) : (_(), d("form", {
					key: 0,
					class: "newFolderRow",
					onSubmit: a[10] ||= O((e) => w("saveFolder"), ["prevent"])
				}, [
					n(c(Se), {
						size: 20,
						"aria-hidden": "true"
					}),
					n(x, {
						ref_key: "folderInput",
						ref: T,
						modelValue: g.value,
						"onUpdate:modelValue": a[7] ||= (e) => g.value = e,
						class: "folderNameInput",
						"aria-label": c(A)("新文件夹名称"),
						disabled: e.folderSaving,
						onKeydown: a[8] ||= D(O((e) => w("cancelFolder"), ["prevent", "stop"]), ["esc"])
					}, null, 8, [
						"modelValue",
						"aria-label",
						"disabled"
					]),
					n(m, {
						type: "primary",
						nativeType: "submit",
						loading: e.folderSaving,
						disabled: !g.value.trim()
					}, {
						default: y(() => [r(b(c(A)("创建")), 1)]),
						_: 1
					}, 8, ["loading", "disabled"]),
					n(m, {
						text: "",
						disabled: e.folderSaving,
						onClick: a[9] ||= (e) => w("cancelFolder")
					}, {
						default: y(() => [r(b(c(A)("取消")), 1)]),
						_: 1
					}, 8, ["disabled"])
				], 32)),
				l((_(), S(s, {
					class: "assetScroll",
					"aria-label": c(A)("素材列表")
				}, {
					default: y(() => [se.value.length ? (_(), d("div", jt, [(_(!0), d(v, null, f(se.value, (r) => (_(), d("article", {
						key: r.path,
						class: "assetCard",
						draggable: !e.canSelect && r.type === "file",
						onDragstart: (e) => w("drag", e, r),
						onContextmenu: O((e) => w("menu", e, r), ["prevent", "stop"])
					}, [(_(), S(ee(e.canSelect || r.type === "directory" || e.mediaKind(r) ? "button" : "div"), {
						class: "assetOpen",
						type: e.canSelect || r.type === "directory" || e.mediaKind(r) ? "button" : void 0,
						disabled: r.type === "directory" ? M.value : e.canSelect && (e.selecting || !e.canSelect(r)),
						"aria-label": r.type === "directory" ? c(A)("打开文件夹 {0}", { 0: r.name }) : e.canSelect ? c(A)("引用素材 {0}", { 0: r.name }) : e.mediaKind(r) ? c(A)("预览素材 {0}", { 0: r.name }) : void 0,
						onClick: (e) => B(r)
					}, {
						default: y(() => [u("span", { class: t(["assetVisual", r.type === "directory" ? "folderVisual" : e.mediaKind(r) + "Visual"]) }, [e.mediaKind(r) === "image" ? (_(), S(Ye, {
							key: 0,
							class: "assetImage",
							thumbnail: {
								url: r.path,
								mimeType: c(Ze)({
									name: r.path,
									type: ""
								})
							},
							globalAsset: ""
						}, {
							default: y(() => [u("span", Nt, [n(c(ye), {
								size: 38,
								"aria-hidden": "true"
							})])]),
							_: 1
						}, 8, ["thumbnail"])) : r.type === "directory" ? (_(), S(c(fe), {
							key: 1,
							size: 58,
							stroke: "1.25",
							"aria-hidden": "true"
						})) : e.mediaKind(r) === "video" ? (_(), d(v, { key: 2 }, [n(Ye, {
							class: "assetVideo",
							thumbnail: {
								url: r.path,
								mimeType: c(Ge)(r.path).mimeType
							},
							globalAsset: ""
						}, {
							default: y(() => [n(c(xe), {
								class: "mediaBackdrop",
								size: 76,
								stroke: "1",
								"aria-hidden": "true"
							})]),
							_: 1
						}, 8, ["thumbnail"]), u("span", Pt, [n(c(je), {
							size: 22,
							fill: "currentColor",
							"aria-hidden": "true"
						})])], 64)) : e.mediaKind(r) === "audio" ? (_(), S(c(be), {
							key: 3,
							size: 52,
							stroke: "1.25",
							"aria-hidden": "true"
						})) : (_(), S(c(Ce), {
							key: 4,
							size: 52,
							stroke: "1.25",
							"aria-hidden": "true"
						})), e.mediaKind(r) ? (_(), d("span", Ft, b(me(r)), 1)) : E("v-if", !0)], 2), u("span", {
							class: "assetName",
							title: r.name
						}, b(r.name), 9, It)]),
						_: 2
					}, 1032, [
						"type",
						"disabled",
						"aria-label",
						"onClick"
					])), u("div", Lt, [u("span", {
						class: "assetDetails",
						title: r.path
					}, b(r.type === "directory" ? c(A)("{0} 个项目", { 0: r.children?.length ?? 0 }) : p.value === "." && r.path.includes("/") ? r.path.slice(0, r.path.lastIndexOf("/")) : me(r)), 9, Rt), n(m, {
						class: "moreButton",
						text: "",
						icon: c(ke),
						"aria-label": c(A)("更多 {0}", { 0: r.name }),
						title: c(A)("更多操作"),
						onClick: (e) => w("menu", e, r)
					}, null, 8, [
						"icon",
						"aria-label",
						"title",
						"onClick"
					])])], 40, Mt))), 128))])) : e.loading ? E("v-if", !0) : (_(), d("div", zt, [h.value.trim() ? (_(), S(c(we), {
						key: 0,
						size: 40,
						stroke: "1.25",
						"aria-hidden": "true"
					})) : (_(), S(c(fe), {
						key: 1,
						size: 44,
						stroke: "1.25",
						"aria-hidden": "true"
					})), u("span", null, b(h.value.trim() ? c(A)("没有找到匹配的素材") : c(A)("暂无素材")), 1)]))]),
					_: 1
				}, 8, ["aria-label"])), [[C, e.loading]])
			])], 8, pt);
		};
	}
}), [["__scopeId", "data-v-e672dff7"]]), Vt = { class: "libraryToolbar" }, Ht = [
	"title",
	"draggable",
	"onDragstart",
	"onDblclick",
	"onContextmenu"
], Ut = {
	key: 0,
	class: "fileIcon"
}, Wt = {
	key: 3,
	class: "fileIcon"
}, Gt = {
	key: 5,
	class: "assetName"
}, Kt = {
	key: 0,
	class: "audioPreview"
}, qt = { class: "audioHeader" }, Jt = ["title"], Yt = ["src", "aria-label"], Xt = {
	key: 2,
	role: "status"
}, Zt = ["aria-label", "disabled"], Qt = {
	key: 0,
	class: "assetPreview"
}, $t = ["src", "aria-label"], en = {
	key: 2,
	role: "status"
}, tn = {
	key: 0,
	class: "assetPreview"
}, nn = ["src", "aria-label"], rn = {
	key: 2,
	role: "status"
}, an = { class: "saveLocation" }, on = { class: "locationHeader" }, sn = ["title"], cn = { class: "saveFolderEntry" }, ln = {
	key: 0,
	class: "createFolderRow"
}, un = /*#__PURE__*/ k(/* @__PURE__ */ g({
	__name: "assetLibrary",
	props: /*@__PURE__*/ e({
		directory: {},
		expanded: { type: Boolean },
		canSelect: { type: Function },
		selecting: { type: Boolean }
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ e(["select"], ["update:modelValue"]),
	setup(e, { expose: t, emit: i }) {
		let s = e, l = i, p = a(e, "modelValue"), g = C(!1), w = C(!1), T = C([]), k = C(!1), N = C(!1), P = C(), L = C("."), R = C(""), ce = C(), z = C("."), B = C(), ge = C(), _e = m(() => z.value === "." ? A("素材库") : A("素材库 / {0}", { 0: z.value.split("/").join(" / ") })), V = C(""), Ae = C(), je = C(), H = C(), U = C(""), W = C(!1), Me = C(), G = C(), { src: K, preparing: Ne, error: q, handleError: J, handleLoaded: Y } = Te(() => G.value?.url, () => G.value?.kind ?? "image");
		o(q, (e) => {
			e && G.value?.kind === "image" && F.error(e);
		});
		let X = 0;
		h(() => {
			X++;
		});
		function Pe(e) {
			return window.__deepOperationCanvasApi(`/api/assets/read?path=${encodeURIComponent(e)}`);
		}
		function Fe(e) {
			if (e.type !== "file" || e.draft) return;
			let t = Ze({
				name: e.name,
				type: ""
			});
			if (t === "audio/pcm") return;
			let n = t.split("/")[0];
			if (n === "image" || n === "video" || n === "audio") return n;
		}
		function Ie(e) {
			let t = Fe(e);
			t && (q.value = "", G.value = {
				name: e.name,
				url: Pe(e.path),
				kind: t
			});
		}
		function Le(e, t) {
			t.draft || (e.preventDefault(), e.stopPropagation(), Me.value?.openMenu(e, t));
		}
		async function Re(e, t) {
			e && (L.value === e || L.value.startsWith(e + "/")) && (L.value = t ? t + L.value.slice(e.length) : ".");
			try {
				await Q();
			} catch (e) {
				$(e);
			}
		}
		let Z = m(() => {
			function e(t, n) {
				let r = t.map((t) => t.children ? {
					...t,
					children: e(t.children, t.path)
				} : t);
				return H.value === n && r.push({
					name: "新建文件夹",
					path: `${n}/:newFolder`,
					type: "directory",
					draft: !0
				}), r;
			}
			return H.value === void 0 ? T.value : e(T.value, ".");
		});
		function ze(e, t) {
			return !!t.draft || t.name.toLocaleLowerCase().includes(e.trim().toLocaleLowerCase());
		}
		o(V, (e) => Ae.value?.filter(e));
		async function Be() {
			V.value = "", H.value = L.value, U.value = "新建文件夹", await x(), Ae.value?.getNode(L.value)?.expand(), await x(), je.value?.select();
		}
		function Ve() {
			H.value = void 0;
		}
		async function He() {
			if (H.value === void 0 || W.value) return;
			let e = U.value.trim();
			if (!e) return Ve();
			let t = H.value;
			W.value = !0;
			try {
				await nt(t, e), Ve(), await Q();
			} catch (e) {
				$(e), await x(), je.value?.focus();
			} finally {
				W.value = !1;
			}
		}
		let Ue = C([]), We = C(0), Ke, qe = m(() => Xe(T.value)), Je = m(() => {
			let e = Ue.value[We.value]?.output;
			return e ? typeof e.value == "object" ? e.value.url.match(/\.[^./\\]+$/)?.[0] ?? "" : e.dataType === "STRING" ? ".txt" : ".json" : "";
		});
		function Xe(e) {
			return e.filter((e) => e.type === "directory").map((e) => ({
				...e,
				children: Xe(e.children ?? [])
			}));
		}
		async function Q() {
			let e = ++X;
			k.value = !0;
			try {
				let { data: t } = await M.get("/api/assets/list");
				if (e !== X) return;
				T.value = t.data.entries, await x(), e === X && Ae.value?.filter(V.value);
			} catch (t) {
				if (e === X) throw t;
			} finally {
				e === X && (k.value = !1);
			}
		}
		function $(e, t) {
			let n = M.isAxiosError(e) && e.response?.data.message || e.message;
			F.error(t ? `${t}：${n}` : n);
		}
		async function Qe(e) {
			let t = e.target, n = Array.from(t.files ?? []);
			if (t.value = "", !n.length || N.value) return;
			let r = L.value, i = 0;
			N.value = !0;
			try {
				for (let e of n) try {
					if (e.size > 104857600) throw Error(A("素材文件不能超过 100 MB"));
					let t = r === "." ? e.name : `${r}/${e.name}`;
					await M.put("/api/assets/save", e, {
						params: { path: t },
						headers: { "Content-Type": "application/octet-stream" }
					}), i++;
				} catch (t) {
					$(t, e.name);
				}
				i && (F.success(j`已上传 ${i} 个素材`), await Re());
			} finally {
				N.value = !1;
			}
		}
		o(p, (e) => {
			e ? Q().catch($) : (Ve(), G.value = void 0);
		}, { immediate: !0 });
		function $e(e) {
			if (e.draft) return;
			let t = e.type === "directory" ? e.path : e.path.split("/").slice(0, -1).join("/") || ".";
			L.value = L.value === t ? "." : t;
		}
		async function et() {
			B.value = "新建文件夹", await x(), ge.value?.select();
		}
		async function tt() {
			let e = B.value?.trim();
			if (e && !W.value) {
				W.value = !0;
				try {
					let t = await nt(z.value, e);
					await Q(), z.value = t, B.value = void 0;
				} catch (e) {
					$(e);
				} finally {
					W.value = !1;
				}
			}
		}
		async function nt(e, t) {
			if (/[\\/]/.test(t)) throw Error(A("文件夹名称不能包含斜杠"));
			let n = e === "." ? t : `${e}/${t}`;
			return await M.post("/api/assets/mkdir", { path: n }), n;
		}
		async function rt(e, t) {
			Ue.value = t, We.value = 0, R.value = e.endsWith(Je.value) ? e : `${e}${Je.value}`, z.value = L.value, B.value = void 0, Ke = s.directory, g.value = !0;
			try {
				await Q();
			} catch (e) {
				$(e);
			}
		}
		async function at() {
			let e = Ue.value[We.value]?.output, t = R.value.trim();
			if (!e || !t || /[\\/]/.test(t) || w.value || B.value !== void 0) return;
			let n = z.value === "." ? t : `${z.value}/${t}`;
			w.value = !0;
			try {
				let t = typeof e.value == "object" ? await Oe(() => Ke).read(e.value.url) : new Blob([String(e.value)]);
				await M.put("/api/assets/save", t, {
					params: { path: n },
					headers: { "Content-Type": "application/octet-stream" }
				}), g.value = !1, F.success(A("已保存到素材库")), await Q();
			} catch (e) {
				$(e);
			} finally {
				w.value = !1;
			}
		}
		return t({ openSave: rt }), (t, i) => {
			let a = ne, o = pe, s = oe, m = I, h = me, x = se, C = he, j = re, M = ae, F = ie, Te = te;
			return _(), d(v, null, [
				p.value && e.expanded ? (_(), S(Bt, {
					key: 0,
					folder: L.value,
					"onUpdate:folder": i[0] ||= (e) => L.value = e,
					searchQuery: V.value,
					"onUpdate:searchQuery": i[1] ||= (e) => V.value = e,
					newFolderName: U.value,
					"onUpdate:newFolderName": i[2] ||= (e) => U.value = e,
					entries: T.value,
					loading: k.value,
					uploading: N.value,
					newFolderParent: H.value,
					folderSaving: W.value,
					mediaKind: Fe,
					assetUrl: Pe,
					canSelect: e.canSelect,
					selecting: e.selecting,
					onSelect: i[3] ||= (e) => l("select", e),
					onUpload: i[4] ||= (e) => P.value?.click(),
					onStartFolder: Be,
					onSaveFolder: He,
					onCancelFolder: Ve,
					onPreview: Ie,
					onMenu: Le,
					onDrag: c(it)
				}, null, 8, [
					"folder",
					"searchQuery",
					"newFolderName",
					"entries",
					"loading",
					"uploading",
					"newFolderParent",
					"folderSaving",
					"canSelect",
					"selecting",
					"onDrag"
				])) : p.value ? (_(), S(h, {
					key: 1,
					class: "assetLibrary",
					shadow: "never",
					bodyStyle: { padding: "8px" },
					role: "region",
					"aria-label": c(A)("素材库"),
					onDblclick: i[15] ||= O(() => {}, ["stop"])
				}, {
					default: y(() => [
						u("div", Vt, [
							n(a, {
								modelValue: V.value,
								"onUpdate:modelValue": i[5] ||= (e) => V.value = e,
								class: "searchInput",
								prefixIcon: c(we),
								placeholder: c(A)("搜索素材"),
								"aria-label": c(A)("搜索素材"),
								clearable: "",
								onKeydown: i[6] ||= D(O((e) => V.value = "", ["stop"]), ["esc"])
							}, null, 8, [
								"modelValue",
								"prefixIcon",
								"placeholder",
								"aria-label"
							]),
							n(o, {
								class: "toolbarButton",
								text: "",
								icon: c(Ee),
								title: c(A)("本地上传"),
								"aria-label": c(A)("本地上传"),
								loading: N.value,
								disabled: k.value || H.value !== void 0,
								onClick: i[7] ||= (e) => P.value?.click()
							}, null, 8, [
								"icon",
								"title",
								"aria-label",
								"loading",
								"disabled"
							]),
							n(o, {
								class: "toolbarButton",
								text: "",
								icon: c(Se),
								title: c(A)("新建文件夹"),
								"aria-label": c(A)("新建文件夹"),
								disabled: H.value !== void 0,
								onClick: Be
							}, null, 8, [
								"icon",
								"title",
								"aria-label",
								"disabled"
							]),
							n(o, {
								class: "toolbarButton",
								text: "",
								icon: c(De),
								title: c(A)("关闭素材库"),
								"aria-label": c(A)("关闭素材库"),
								onClick: i[8] ||= (e) => p.value = !1
							}, null, 8, [
								"icon",
								"title",
								"aria-label"
							])
						]),
						n(s, {
							class: "libraryScroll",
							maxHeight: "min(440px, calc(100dvh - 198px))"
						}, {
							default: y(() => [n(c(le), {
								ref_key: "assetTree",
								ref: Ae,
								class: "assetTree",
								data: Z.value,
								nodeKey: "path",
								props: { label: "name" },
								icon: c(de),
								currentNodeKey: L.value === "." ? void 0 : L.value,
								filterNodeMethod: ze,
								defaultExpandAll: "",
								highlightCurrent: "",
								emptyText: "",
								onNodeClick: $e
							}, {
								default: y(({ data: e, node: t }) => [u("div", {
									class: "assetEntry",
									title: e.name,
									draggable: e.type === "file",
									onDragstart: O((t) => c(it)(t, e), ["stop"]),
									onDblclick: O((t) => Ie(e), ["stop"]),
									onContextmenu: (t) => Le(t, e)
								}, [
									e.type === "directory" ? (_(), d("span", Ut, [(_(), S(ee(t.expanded && !t.isLeaf ? c(ue) : c(fe)), {
										size: 18,
										"aria-hidden": "true"
									}))])) : Fe(e) === "image" ? (_(), S(Ye, {
										key: 1,
										class: "assetThumbnail",
										thumbnail: {
											url: e.path,
											mimeType: c(Ze)({
												name: e.path,
												type: ""
											})
										},
										globalAsset: "",
										onClick: O((t) => Ie(e), ["stop"])
									}, {
										default: y(() => [n(c(ye), { size: 18 })]),
										_: 1
									}, 8, ["thumbnail", "onClick"])) : Fe(e) === "video" ? (_(), S(Ye, {
										key: 2,
										class: "assetThumbnail",
										thumbnail: {
											url: e.path,
											mimeType: c(Ge)(e.path).mimeType
										},
										globalAsset: "",
										onClick: O((t) => Ie(e), ["stop"])
									}, {
										default: y(() => [n(c(xe), { size: 18 })]),
										_: 1
									}, 8, ["thumbnail", "onClick"])) : (_(), d("span", Wt, [Fe(e) === "audio" ? (_(), S(c(be), {
										key: 0,
										size: 18
									})) : (_(), S(c(Ce), {
										key: 1,
										size: 18
									}))])),
									e.draft ? (_(), S(a, {
										key: 4,
										ref_key: "folderInput",
										ref: je,
										modelValue: U.value,
										"onUpdate:modelValue": i[9] ||= (e) => U.value = e,
										class: "folderNameInput",
										size: "small",
										"aria-label": c(A)("文件夹名称"),
										disabled: W.value,
										onClick: i[10] ||= O(() => {}, ["stop"]),
										onKeydown: [
											i[11] ||= O(() => {}, ["stop"]),
											D(O(He, ["prevent"]), ["enter"]),
											D(O(Ve, ["prevent"]), ["esc"])
										],
										onBlur: He
									}, null, 8, [
										"modelValue",
										"aria-label",
										"disabled",
										"onKeydown"
									])) : (_(), d("span", Gt, b(e.name), 1)),
									Fe(e) ? (_(), S(o, {
										key: 6,
										class: "moreButton",
										text: "",
										icon: c(ve),
										"aria-label": c(A)("预览 {0}", { 0: e.name }),
										title: c(A)("预览（也可双击素材）"),
										onClick: O((t) => Ie(e), ["stop"])
									}, null, 8, [
										"icon",
										"aria-label",
										"title",
										"onClick"
									])) : E("v-if", !0),
									e.draft ? E("v-if", !0) : (_(), S(o, {
										key: 7,
										class: "moreButton",
										text: "",
										icon: c(ke),
										"aria-label": c(A)("更多 {0}", { 0: e.name }),
										title: c(A)("更多"),
										onClick: O((t) => Le(t, e), ["stop"])
									}, null, 8, [
										"icon",
										"aria-label",
										"title",
										"onClick"
									]))
								], 40, Ht)]),
								_: 1
							}, 8, [
								"data",
								"icon",
								"currentNodeKey"
							])]),
							_: 1
						}),
						G.value?.kind === "audio" ? (_(), d("div", Kt, [
							u("div", qt, [u("span", { title: G.value.name }, b(G.value.name), 9, Jt), n(o, {
								text: "",
								icon: c(De),
								"aria-label": c(A)("关闭音频预览"),
								onClick: i[12] ||= (e) => G.value = void 0
							}, null, 8, ["icon", "aria-label"])]),
							c(q) ? (_(), S(m, {
								key: 0,
								title: c(q),
								type: "error",
								closable: !1,
								showIcon: ""
							}, null, 8, ["title"])) : (_(), d("audio", {
								key: 1,
								src: c(K),
								"aria-label": G.value.name,
								controls: "",
								preload: "auto",
								onLoadeddata: i[13] ||= (...e) => c(Y) && c(Y)(...e),
								onError: i[14] ||= (...e) => c(J) && c(J)(...e)
							}, null, 40, Yt)),
							c(Ne) ? (_(), d("p", Xt, b(c(A)("正在生成兼容预览…")), 1)) : E("v-if", !0)
						])) : E("v-if", !0)
					]),
					_: 1
				}, 8, ["aria-label"])) : E("v-if", !0),
				u("input", {
					ref_key: "fileInput",
					ref: P,
					type: "file",
					multiple: "",
					hidden: "",
					"aria-label": c(A)("选择本地素材"),
					disabled: N.value,
					onChange: Qe
				}, null, 40, Zt),
				p.value ? (_(), S(ft, {
					key: 2,
					ref_key: "assetMenuRef",
					ref: Me,
					entries: T.value,
					onChanged: Re
				}, null, 8, ["entries"])) : E("v-if", !0),
				G.value?.kind === "image" ? (_(), S(x, {
					key: 3,
					urlList: [c(K)],
					teleported: "",
					onError: c(J),
					onClose: i[16] ||= (e) => G.value = void 0
				}, null, 8, ["urlList", "onError"])) : E("v-if", !0),
				n(C, {
					modelValue: G.value?.kind === "video",
					title: G.value?.name,
					width: "min(800px, calc(100vw - 32px))",
					alignCenter: "",
					appendToBody: "",
					destroyOnClose: "",
					"onUpdate:modelValue": i[19] ||= (e) => G.value = void 0
				}, {
					default: y(() => [G.value?.kind === "video" ? (_(), d("div", Qt, [c(q) ? (_(), S(m, {
						key: 0,
						title: c(q),
						type: "error",
						closable: !1,
						showIcon: ""
					}, null, 8, ["title"])) : (_(), d("video", {
						key: 1,
						class: "previewVideo",
						src: c(K),
						"aria-label": G.value.name,
						controls: "",
						playsinline: "",
						preload: "auto",
						onLoadeddata: i[17] ||= (...e) => c(Y) && c(Y)(...e),
						onError: i[18] ||= (...e) => c(J) && c(J)(...e)
					}, null, 40, $t)), c(Ne) ? (_(), d("p", en, b(c(A)("正在生成兼容预览…")), 1)) : E("v-if", !0)])) : E("v-if", !0)]),
					_: 1
				}, 8, ["modelValue", "title"]),
				e.expanded ? (_(), S(C, {
					key: 4,
					modelValue: G.value?.kind === "audio",
					title: G.value?.name,
					width: "min(560px, calc(100vw - 32px))",
					alignCenter: "",
					appendToBody: "",
					destroyOnClose: "",
					"onUpdate:modelValue": i[22] ||= (e) => G.value = void 0
				}, {
					default: y(() => [G.value?.kind === "audio" ? (_(), d("div", tn, [c(q) ? (_(), S(m, {
						key: 0,
						title: c(q),
						type: "error",
						closable: !1,
						showIcon: ""
					}, null, 8, ["title"])) : (_(), d("audio", {
						key: 1,
						class: "previewAudio",
						src: c(K),
						"aria-label": G.value.name,
						controls: "",
						preload: "auto",
						onLoadeddata: i[20] ||= (...e) => c(Y) && c(Y)(...e),
						onError: i[21] ||= (...e) => c(J) && c(J)(...e)
					}, null, 40, nn)), c(Ne) ? (_(), d("p", rn, b(c(A)("正在生成兼容预览…")), 1)) : E("v-if", !0)])) : E("v-if", !0)]),
					_: 1
				}, 8, ["modelValue", "title"])) : E("v-if", !0),
				n(C, {
					modelValue: g.value,
					"onUpdate:modelValue": i[30] ||= (e) => g.value = e,
					title: c(A)("保存到素材库"),
					width: "460px",
					alignCenter: "",
					appendToBody: "",
					closeOnClickModal: !1,
					onOpened: i[31] ||= (e) => ce.value?.select()
				}, {
					footer: y(() => [n(o, {
						disabled: w.value,
						onClick: i[29] ||= (e) => g.value = !1
					}, {
						default: y(() => [r(b(c(A)("取消")), 1)]),
						_: 1
					}, 8, ["disabled"]), n(o, {
						type: "primary",
						loading: w.value,
						disabled: !R.value.trim() || /[\\/]/.test(R.value) || B.value !== void 0,
						onClick: at
					}, {
						default: y(() => [r(b(c(A)("保存")), 1)]),
						_: 1
					}, 8, ["loading", "disabled"])]),
					default: y(() => [n(Te, {
						class: "saveForm",
						labelPosition: "top",
						onSubmit: O(at, ["prevent"])
					}, {
						default: y(() => [
							n(j, { label: c(A)("素材名称") }, {
								default: y(() => [n(a, {
									ref_key: "assetNameInput",
									ref: ce,
									modelValue: R.value,
									"onUpdate:modelValue": i[23] ||= (e) => R.value = e,
									"aria-label": c(A)("素材名称"),
									placeholder: c(A)("输入完整文件名"),
									disabled: w.value,
									onKeydown: D(O(at, ["prevent"]), ["enter"])
								}, null, 8, [
									"modelValue",
									"aria-label",
									"placeholder",
									"disabled",
									"onKeydown"
								])]),
								_: 1
							}, 8, ["label"]),
							Ue.value.length > 1 ? (_(), S(j, {
								key: 0,
								label: c(A)("节点输出")
							}, {
								default: y(() => [n(F, {
									modelValue: We.value,
									"onUpdate:modelValue": i[24] ||= (e) => We.value = e,
									"aria-label": c(A)("节点输出"),
									disabled: w.value
								}, {
									default: y(() => [(_(!0), d(v, null, f(Ue.value, (e, t) => (_(), S(M, {
										key: t,
										label: e.label,
										value: t
									}, null, 8, ["label", "value"]))), 128))]),
									_: 1
								}, 8, [
									"modelValue",
									"aria-label",
									"disabled"
								])]),
								_: 1
							}, 8, ["label"])) : E("v-if", !0),
							u("div", an, [
								u("div", on, [u("span", null, b(c(A)("保存位置")), 1), n(o, {
									text: "",
									icon: c(Se),
									disabled: w.value || B.value !== void 0,
									onClick: et
								}, {
									default: y(() => [r(b(c(A)("新建文件夹")), 1)]),
									_: 1
								}, 8, ["icon", "disabled"])]),
								u("div", {
									class: "locationPath",
									title: _e.value
								}, b(_e.value), 9, sn),
								n(s, {
									class: "saveFolderScroll",
									maxHeight: "220px"
								}, {
									default: y(() => [n(c(le), {
										class: "saveFolderTree",
										data: qe.value,
										nodeKey: "path",
										props: { label: "name" },
										icon: c(de),
										currentNodeKey: z.value,
										expandOnClickNode: !1,
										defaultExpandAll: "",
										highlightCurrent: "",
										onNodeClick: i[25] ||= (e) => {
											!w.value && B.value === void 0 && (z.value = e.path);
										}
									}, {
										default: y(({ data: e, node: t }) => [u("span", cn, [(_(), S(ee(t.expanded && !t.isLeaf ? c(ue) : c(fe)), {
											size: 18,
											"aria-hidden": "true"
										})), u("span", null, b(e.name), 1)])]),
										_: 1
									}, 8, [
										"data",
										"icon",
										"currentNodeKey"
									])]),
									_: 1
								}),
								B.value === void 0 ? E("v-if", !0) : (_(), d("div", ln, [
									n(a, {
										ref_key: "saveFolderInput",
										ref: ge,
										modelValue: B.value,
										"onUpdate:modelValue": i[26] ||= (e) => B.value = e,
										"aria-label": c(A)("新文件夹名称"),
										disabled: W.value,
										onKeydown: [D(O(tt, ["prevent"]), ["enter"]), i[27] ||= D(O((e) => B.value = void 0, ["stop"]), ["esc"])]
									}, null, 8, [
										"modelValue",
										"aria-label",
										"disabled",
										"onKeydown"
									]),
									n(o, {
										loading: W.value,
										disabled: !B.value.trim(),
										onClick: tt
									}, {
										default: y(() => [r(b(c(A)("创建")), 1)]),
										_: 1
									}, 8, ["loading", "disabled"]),
									n(o, {
										text: "",
										disabled: W.value,
										onClick: i[28] ||= (e) => B.value = void 0
									}, {
										default: y(() => [r(b(c(A)("取消")), 1)]),
										_: 1
									}, 8, ["disabled"])
								]))
							])
						]),
						_: 1
					})]),
					_: 1
				}, 8, ["modelValue", "title"])
			], 64);
		};
	}
}), [["__scopeId", "data-v-c83b78d7"]]);
//#endregion
export { U as _, st as a, We as c, Ue as d, Re as f, G as g, Le as h, rt as i, Ge as l, Fe as m, ot as n, at as o, Ie as p, et as r, Ye as s, un as t, He as u, Ae as v, ke as y };

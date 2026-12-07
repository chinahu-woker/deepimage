import { $ as e, $n as t, B as n, Cn as r, D as i, E as a, Ft as o, Ht as s, J as c, L as l, Lt as u, Nt as d, On as f, St as p, Ut as m, Yt as h, _ as g, _n as _, an as v, b as y, bt as b, ct as x, et as S, fn as C, g as w, gt as T, it as E, k as D, mt as O, nr as k, o as A, pn as j, qt as M, rr as N, st as P, tr as F, tt as I, u as L, un as ee, v as R, vn as z, w as B, wn as V, wt as H, xn as te, xt as U, y as W, yn as ne } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { C as G, S as re, f as ie, t as ae, w as K, x as oe } from "./runtime-dom.esm-bundler-DJlltg8e.js";
import { _ as se, f as ce, n as le, t as ue } from "./IconBox-BJhf5ShG.js";
import { i as de, t as fe } from "./workspace-C-hsa5Bc.js";
import { n as pe, t as me } from "./viewport-size-jgJgJXpB.js";
import { f as he, i as q, r as ge } from "./vue-B3FCoqtS.js";
import { $ as _e, A as ve, F as ye, I as be, J as xe, K as Se, M as Ce, P as J, Q as we, R as Te, T as Ee, U as De, V as Oe, W as ke, Z as Ae, _ as je, a as Me, et as Y, j as Ne, q as Pe, t as Fe, z as Ie } from "./settings-Dz-6QU9j.js";
import { C as Le, _ as Re, a as ze, b as Be, c as X, d as Ve, f as Z, g as He, h as Ue, i as We, l as Ge, m as Ke, n as qe, o as Je, p as Ye, r as Xe, s as Ze, t as Qe, u as $e, v as et, x as tt, y as nt } from "./vue-flow-core-C_3azl8V.js";
import { t as Q } from "./css-DjHiXeba.js";
import "./css-D1xJ0yp_.js";
import { i as rt } from "./css-Dwu54KmF.js";
import { d as it } from "./checkbox-B2dERtou.js";
import { u as at } from "./css-gk8bBvJ-.js";
import { t as ot } from "./css-hQGl0DEX.js";
import { _ as st, g as $, i as ct, n as lt, r as ut, t as dt, v as ft } from "./IconFolder-u1qdIpwL.js";
import { t as pt } from "./input-number-jenesQf8.js";
import { t as mt } from "./message-box-CovKZwoB.js";
import { t as ht } from "./css-sf-AKV94.js";
import { t as gt } from "./css-CCPfFNp9.js";
import { t as _t } from "./card-CGretIaF.js";
import { t as vt } from "./dialog-Cztd05O6.js";
import { t as yt } from "./divider-Dy8DbaH6.js";
import { t as bt } from "./popover-BfSGS0zi.js";
import { t as xt } from "./text-Cy6eabCK.js";
import "./css-O--6hr_h.js";
import { t as St } from "./createVueComponent-BCT9JSh2.js";
import { t as Ct } from "./IconArrowLeft-BlexM0uO.js";
import { t as wt } from "./IconCheck-CbjwokNV.js";
import { t as Tt } from "./IconChevronDown-ByPse9gf.js";
import { t as Et } from "./IconChevronUp-jphMi0mK.js";
import { t as Dt } from "./IconCopy-a2SCIOww.js";
import { _ as Ot, a as kt, c as At, d as jt, g as Mt, i as Nt, n as Pt, o as Ft, r as It, t as Lt, u as Rt, v as zt, y as Bt } from "./assetLibrary-CrzcVIIi.js";
import { t as Vt } from "./IconDownload-M4gQXgBF.js";
import { r as Ht, t as Ut } from "./IconVideo-DKNtcPNj.js";
import { n as Wt, t as Gt } from "./IconLoader2-BT7NLweZ.js";
import { t as Kt } from "./IconPlus-MkEki7WK.js";
import { t as qt } from "./IconRefresh-DGl81Bau.js";
import { t as Jt } from "./IconSearch-BsAErW6j.js";
import { t as Yt } from "./IconTrash-Bd1-ypCL.js";
import { r as Xt } from "./saveFile-LVKSDkCJ.js";
import { a as Zt, i as Qt, n as $t, o as en, r as tn, t as nn } from "./canvasFile-CWPh2eOl.js";
import { t as rn } from "./IconX-BUEfb2-A.js";
import { d as an, f as on, m as sn, p as cn, r as ln, s as un, t as dn, u as fn, y as pn } from "./schemas-UNls66sV.js";
import { t as mn } from "./src-BZg0UxqQ.js";
import { n as hn, r as gn } from "./appearance-CNsKHgvp.js";
import { t as _n } from "./workspaceFiles-CqNRt0Mq.js";
import { t as vn } from "./http-V_-CmVKl.js";
import { i as yn, n as bn, r as xn, t as Sn } from "./clipboard-Cmzi5Q_z.js";
import "./css-ESOFUFUS.js";
import "./css-BhhdnR2Z.js";
import "./css-Dn2_TRWE.js";
import "./css-UfwlbOsx.js";
import "./css-XLUFQPvu.js";
import "./css-BtEE79Yj.js";
import "./css-DjMCV7wK.js";
import { t as Cn } from "./anonymousData-CbR4dxgT.js";
//#region media-desk/src/studio/canvas-revision.js
var wn = /* @__PURE__ */ new Set([
	"loading",
	"progress",
	"selected",
	"mediaTask",
	"error",
	"status",
	"studioPreview",
	"studioRevision",
	"studioPages",
	"studioMembers",
	"studioBoundNodeId"
]);
function Tn(e = {}) {
	return Object.fromEntries(Object.entries(e).filter(([e]) => !wn.has(e)));
}
function En(e, t) {
	for (let t of Object.keys(e)) wn.has(t) || delete e[t];
	return Object.assign(e, t), e;
}
function Dn(e) {
	let t = (e) => Array.isArray(e) ? e.map(t) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().filter((t) => e[t] !== void 0).map((n) => [n, t(e[n])])) : e, n = /* @__PURE__ */ new Set([
		"computedPosition",
		"handleBounds",
		"selected",
		"dimensions",
		"isParent",
		"resizing",
		"dragging",
		"events",
		"initialized",
		"sourceNode",
		"targetNode",
		"sourceX",
		"sourceY",
		"targetX",
		"targetY"
	]), r = (e) => Object.fromEntries(Object.entries(e).filter(([e, t]) => !n.has(e) && typeof t != "function"));
	return JSON.stringify(t({
		nodes: (e.nodes || []).map(({ data: e, ...t }) => ({
			...r(t),
			data: Tn(e)
		})),
		edges: (e.edges || []).map(r)
	}));
}
function On(e) {
	let t = Dn(e), n = [
		2166136261,
		3339675911,
		2654435761,
		2246822519
	];
	for (let e = 0; e < t.length; e++) for (let r = 0; r < 4; r++) n[r] = Math.imul(n[r] ^ t.charCodeAt(e), 16777619 + r * 2) >>> 0;
	return "content-v2:" + n.map((e) => e.toString(16).padStart(8, "0")).join("");
}
var kn = (e, t) => typeof e == "string" && e.split(":").at(-1) === t.split(":").at(-1), An = [
	"src",
	"srcdoc",
	"tabindex",
	"inert",
	"title"
], jn = { key: 1 }, Mn = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "WebPreview",
	props: {
		preview: {},
		html: {},
		interactive: { type: Boolean },
		title: {},
		viewport: {}
	},
	setup(e) {
		let n = e, r = w(() => n.viewport && pe(n.viewport) ? n.viewport : me), i = z(), a = z(!1), o = z({
			width: 0,
			height: 0
		}), c = w(() => Math.min(o.value.width / r.value.width, o.value.height / r.value.height)), l = w(() => ({
			width: r.value.width + "px",
			height: r.value.height + "px",
			left: (o.value.width - r.value.width * c.value) / 2 + "px",
			top: (o.value.height - r.value.height * c.value) / 2 + "px",
			transform: "scale(" + c.value + ")"
		}));
		return s(i, (e, t, n) => {
			if (a.value = !1, !e) return;
			let r = new IntersectionObserver(([e]) => {
				a.value = e.isIntersecting;
			}, {
				root: e.closest(".vue-flow"),
				rootMargin: "150px"
			}), i = new ResizeObserver(([e]) => {
				o.value = {
					width: e.contentRect.width,
					height: e.contentRect.height
				};
			});
			r.observe(e), i.observe(e), n(() => {
				r.disconnect(), i.disconnect();
			});
		}, { flush: "post" }), (n, o) => (O(), y("div", {
			ref_key: "root",
			ref: i,
			class: "studioWebNode",
			style: k({ aspectRatio: r.value.width + "/" + r.value.height })
		}, [(e.preview || e.html) && a.value && c.value > 0 ? (O(), y("div", {
			key: 0,
			class: t(["viewport", { interactive: e.interactive }]),
			style: k(l.value)
		}, [(O(), y("iframe", {
			key: e.preview,
			src: e.preview,
			srcdoc: e.html,
			sandbox: "allow-scripts",
			tabindex: e.interactive ? 0 : -1,
			inert: !e.interactive,
			title: e.title || "网页预览"
		}, null, 8, An))], 6)) : !e.preview && !e.html ? (O(), y("span", jn, "空白网页")) : W("v-if", !0)], 4));
	}
}), [["__scopeId", "data-v-c7727c8c"]]), Nn = ["value"], Pn = { value: "auto" }, Fn = ["value"], In = { value: "custom" }, Ln = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "WebViewportPicker",
	props: {
		modelValue: {},
		natural: {}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = [
			{
				label: "手机 · 390 × 844",
				width: 390,
				height: 844
			},
			{
				label: "竖屏 9:16",
				width: 360,
				height: 640
			},
			{
				label: "竖屏 3:4",
				width: 768,
				height: 1024
			},
			{
				label: "方形 1:1",
				width: 720,
				height: 720
			},
			{
				label: "横屏 4:3",
				width: 1024,
				height: 768
			},
			{
				label: "横屏 16:9",
				width: 1280,
				height: 720
			},
			{
				label: "超宽 21:9",
				width: 1680,
				height: 720
			}
		], a = w(() => n.modelValue ? i.find((e) => e.width === n.modelValue?.width && e.height === n.modelValue?.height)?.label || "custom" : "auto"), o = z(!1), s = z(0), c = z(0), l = z();
		function u() {
			let e = n.modelValue || n.natural;
			s.value = e.width, c.value = e.height, o.value = !0, I(() => l.value?.select());
		}
		function d(e) {
			let t = e.target.value;
			if (t === "custom") {
				u();
				return;
			}
			o.value = !1;
			let n = i.find((e) => e.label === t);
			r("update:modelValue", n && {
				width: n.width,
				height: n.height
			});
		}
		function f() {
			let e = {
				width: s.value,
				height: c.value
			};
			pe(e) && (r("update:modelValue", e), o.value = !1);
		}
		return (t, n) => (O(), y(A, null, [g("select", {
			class: "nodrag nopan",
			"aria-label": "预览比例",
			title: "预览比例",
			value: o.value ? "custom" : a.value,
			onChange: d
		}, [
			g("option", Pn, "自动 · " + N(e.natural.width) + " × " + N(e.natural.height), 1),
			(O(), y(A, null, b(i, (e) => g("option", {
				key: e.label,
				value: e.label
			}, N(e.label), 9, Fn)), 64)),
			g("option", In, N(a.value === "custom" && !o.value ? e.modelValue.width + " × " + e.modelValue.height : "自定义尺寸…"), 1)
		], 40, Nn), o.value ? (O(), y("form", {
			key: 0,
			class: "sizeFields nodrag nopan",
			onSubmit: K(f, ["prevent"]),
			onKeydown: n[3] ||= K(() => {}, ["stop"]),
			onPointerdown: n[4] ||= K(() => {}, ["stop"])
		}, [
			h(g("input", {
				ref_key: "first",
				ref: l,
				"onUpdate:modelValue": n[0] ||= (e) => s.value = e,
				type: "number",
				"aria-label": "视口宽度",
				min: "64",
				max: "8192",
				required: ""
			}, null, 512), [[
				oe,
				s.value,
				void 0,
				{ number: !0 }
			]]),
			n[5] ||= g("span", null, "×", -1),
			h(g("input", {
				"onUpdate:modelValue": n[1] ||= (e) => c.value = e,
				type: "number",
				"aria-label": "视口高度",
				min: "64",
				max: "8192",
				required: ""
			}, null, 512), [[
				oe,
				c.value,
				void 0,
				{ number: !0 }
			]]),
			n[6] ||= g("button", { type: "submit" }, "应用", -1),
			g("button", {
				type: "button",
				onClick: n[2] ||= (e) => o.value = !1
			}, "取消")
		], 32)) : a.value === "custom" ? (O(), y("button", {
			key: 1,
			type: "button",
			class: "nodrag nopan",
			onClick: u
		}, "调整尺寸")) : W("v-if", !0)], 64));
	}
}), [["__scopeId", "data-v-9d432f82"]]), Rn = ["disabled"], zn = ["disabled"], Bn = ["disabled"], Vn = {
	key: 4,
	role: "status"
}, Hn = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "ArtifactToolbar",
	props: {
		bound: { type: Boolean },
		documentId: {},
		collection: {},
		nodeId: {},
		inline: {},
		disabled: { type: Boolean }
	},
	emits: ["edit"],
	setup(e) {
		let n = e, r = [
			"localhost",
			"127.0.0.1",
			"[::1]"
		].includes(location.hostname), i = c("studioArtworkContext"), a = w(() => n.inline ? "canvas-artworks" : n.collection), o = w(() => "deepoperation:external-edit:" + JSON.stringify([
			i.projectId,
			i.canvasId(),
			n.nodeId,
			a.value
		])), l = z(""), u = z(!1), d = z(""), p = !1;
		E(() => {
			p = !0;
		}), s(o, (e) => {
			l.value = e && localStorage.getItem(e) || "", d.value = "";
		}, { immediate: !0 });
		async function m(e, t) {
			if (u.value) return;
			let r = i.projectId, s = "/media-desk/v2/projects/" + encodeURIComponent(r) + "/" + a.value, c = o.value;
			u.value = !0, d.value = e === "open" ? "正在选择应用…" : "正在载入…";
			try {
				let r = i.canvasId(), a = n.inline?.read();
				if ((n.inline || !n.bound) && await i.flush(), p || o.value !== c) throw Error("请在原画布中继续。");
				let u = n.inline ? n.nodeId : n.documentId;
				if (!n.inline && (!n.bound || !u)) {
					let e = await fetch(s, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ binding: {
							canvasId: r,
							savedCanvas: !0,
							connectionId: i.connectionId,
							nodeId: n.nodeId
						} })
					}), t = await e.json();
					if (!e.ok) throw Error(t.error || "无法创建作品");
					u = t.document.id;
				}
				let f = s + "/" + encodeURIComponent(u) + "/local-editor", m = await fetch(f, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: e,
						format: t,
						session: l.value || void 0,
						...n.inline && {
							canvasId: r,
							savedCanvas: !0,
							connectionId: i.connectionId
						}
					})
				}), h = await m.json();
				if (!m.ok) throw Error(h.error || "本机编辑失败");
				if (h.session && localStorage.setItem(c, h.session), h.applied && n.inline) {
					if (p || c !== o.value || a !== n.inline.read() || n.disabled) throw Error("节点内容已经变化，本机修改仍保留。");
					let e = h.mimeType ? new File([Uint8Array.from(atob(h.content), (e) => e.charCodeAt(0))], h.fileName, { type: h.mimeType }) : h.content;
					await n.inline.apply(e);
				}
				if (o.value && o.value !== c) return;
				l.value = localStorage.getItem(c) || "", d.value = h.cancelled ? "" : e === "open" ? h.format === "png" ? "载入后该页将作为单个图层，可撤销" : "保存后点「载入修改」" : h.applied ? "已更新画布" : "文件尚无修改";
			} catch (e) {
				o.value === c && (d.value = e.message);
			} finally {
				u.value = !1;
			}
		}
		return (n, i) => (O(), y("div", {
			class: t(["artifactToolbar", { inline: e.inline }]),
			role: "toolbar",
			"aria-label": "作品编辑工具"
		}, [
			e.inline ? W("v-if", !0) : (O(), y("button", {
				key: 0,
				type: "button",
				onClick: i[0] ||= K((e) => n.$emit("edit"), ["stop"])
			}, "编辑")),
			f(r) ? (O(), y("button", {
				key: 1,
				type: "button",
				disabled: u.value || e.disabled,
				onClick: i[1] ||= K((e) => m("open", "source"), ["stop"])
			}, N(a.value === "documents" ? "图层源文件…" : "本机应用…"), 9, Rn)) : W("v-if", !0),
			f(r) && a.value === "documents" ? (O(), y("button", {
				key: 2,
				type: "button",
				disabled: u.value || e.disabled,
				title: "用本机应用编辑首页 PNG，载入后该页成为一个图像图层，可撤销",
				onClick: i[2] ||= K((e) => m("open", "png"), ["stop"])
			}, "编辑图片…", 8, zn)) : W("v-if", !0),
			l.value && f(r) ? (O(), y("button", {
				key: 3,
				type: "button",
				disabled: u.value || e.disabled,
				onClick: i[3] ||= K((e) => m("apply"), ["stop"])
			}, "载入修改", 8, Bn)) : W("v-if", !0),
			U(n.$slots, "default", {}, void 0, !0),
			d.value ? (O(), y("span", Vn, N(d.value), 1)) : W("v-if", !0)
		], 2));
	}
}), [["__scopeId", "data-v-6795937c"]]), Un = St("outline", "arrow-back-up", "ArrowBackUp", [["path", {
	d: "M9 14l-4 -4l4 -4",
	key: "svg-0"
}], ["path", {
	d: "M5 10h11a4 4 0 1 1 0 8h-1",
	key: "svg-1"
}]]), Wn = St("outline", "arrow-forward-up", "ArrowForwardUp", [["path", {
	d: "M15 14l4 -4l-4 -4",
	key: "svg-0"
}], ["path", {
	d: "M19 10h-11a4 4 0 1 0 0 8h1",
	key: "svg-1"
}]]), Gn = St("outline", "arrow-guide", "ArrowGuide", [
	["path", {
		d: "M3 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
		key: "svg-0"
	}],
	["path", {
		d: "M7 19h3a2 2 0 0 0 2 -2v-8a2 2 0 0 1 2 -2h7",
		key: "svg-1"
	}],
	["path", {
		d: "M18 4l3 3l-3 3",
		key: "svg-2"
	}]
]), Kn = St("outline", "box-multiple", "BoxMultiple", [["path", {
	d: "M7 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -10",
	key: "svg-0"
}], ["path", {
	d: "M17 17v2a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h2",
	key: "svg-1"
}]]), qn = St("outline", "chevron-left", "ChevronLeft", [["path", {
	d: "M15 6l-6 6l6 6",
	key: "svg-0"
}]]), Jn = St("outline", "circle-dashed", "CircleDashed", [
	["path", {
		d: "M8.56 3.69a9 9 0 0 0 -2.92 1.95",
		key: "svg-0"
	}],
	["path", {
		d: "M3.69 8.56a9 9 0 0 0 -.69 3.44",
		key: "svg-1"
	}],
	["path", {
		d: "M3.69 15.44a9 9 0 0 0 1.95 2.92",
		key: "svg-2"
	}],
	["path", {
		d: "M8.56 20.31a9 9 0 0 0 3.44 .69",
		key: "svg-3"
	}],
	["path", {
		d: "M15.44 20.31a9 9 0 0 0 2.92 -1.95",
		key: "svg-4"
	}],
	["path", {
		d: "M20.31 15.44a9 9 0 0 0 .69 -3.44",
		key: "svg-5"
	}],
	["path", {
		d: "M20.31 8.56a9 9 0 0 0 -1.95 -2.92",
		key: "svg-6"
	}],
	["path", {
		d: "M15.44 3.69a9 9 0 0 0 -3.44 -.69",
		key: "svg-7"
	}]
]), Yn = St("outline", "circle-dot", "CircleDot", [["path", {
	d: "M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",
	key: "svg-0"
}], ["path", {
	d: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0",
	key: "svg-1"
}]]), Xn = St("outline", "click", "Click", [
	["path", {
		d: "M3 12l3 0",
		key: "svg-0"
	}],
	["path", {
		d: "M12 3l0 3",
		key: "svg-1"
	}],
	["path", {
		d: "M7.8 7.8l-2.2 -2.2",
		key: "svg-2"
	}],
	["path", {
		d: "M16.2 7.8l2.2 -2.2",
		key: "svg-3"
	}],
	["path", {
		d: "M7.8 16.2l-2.2 2.2",
		key: "svg-4"
	}],
	["path", {
		d: "M12 12l9 3l-4 2l-2 4l-3 -9",
		key: "svg-5"
	}]
]), Zn = St("outline", "clipboard", "Clipboard", [["path", {
	d: "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2",
	key: "svg-0"
}], ["path", {
	d: "M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2",
	key: "svg-1"
}]]), Qn = St("outline", "copy-plus", "CopyPlus", [
	["path", {
		d: "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666",
		key: "svg-0"
	}],
	["path", {
		d: "M4.012 16.737a2 2 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1",
		key: "svg-1"
	}],
	["path", {
		d: "M11 14h6",
		key: "svg-2"
	}],
	["path", {
		d: "M14 11v6",
		key: "svg-3"
	}]
]), $n = St("outline", "cut", "Cut", [
	["path", {
		d: "M4 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
		key: "svg-0"
	}],
	["path", {
		d: "M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
		key: "svg-1"
	}],
	["path", {
		d: "M9.15 14.85l8.85 -10.85",
		key: "svg-2"
	}],
	["path", {
		d: "M6 4l8.85 10.85",
		key: "svg-3"
	}]
]), er = St("outline", "deselect", "Deselect", [
	["path", {
		d: "M12 8h3a1 1 0 0 1 1 1v3",
		key: "svg-0"
	}],
	["path", {
		d: "M16 16h-7a1 1 0 0 1 -1 -1v-7",
		key: "svg-1"
	}],
	["path", {
		d: "M12 20v.01",
		key: "svg-2"
	}],
	["path", {
		d: "M16 20v.01",
		key: "svg-3"
	}],
	["path", {
		d: "M8 20v.01",
		key: "svg-4"
	}],
	["path", {
		d: "M4 20v.01",
		key: "svg-5"
	}],
	["path", {
		d: "M4 16v.01",
		key: "svg-6"
	}],
	["path", {
		d: "M4 12v.01",
		key: "svg-7"
	}],
	["path", {
		d: "M4 8v.01",
		key: "svg-8"
	}],
	["path", {
		d: "M8 4v.01",
		key: "svg-9"
	}],
	["path", {
		d: "M12 4v.01",
		key: "svg-10"
	}],
	["path", {
		d: "M16 4v.01",
		key: "svg-11"
	}],
	["path", {
		d: "M20 4v.01",
		key: "svg-12"
	}],
	["path", {
		d: "M20 8v.01",
		key: "svg-13"
	}],
	["path", {
		d: "M20 12v.01",
		key: "svg-14"
	}],
	["path", {
		d: "M20 16v.01",
		key: "svg-15"
	}],
	["path", {
		d: "M3 3l18 18",
		key: "svg-16"
	}]
]), tr = St("outline", "focus-centered", "FocusCentered", [
	["path", {
		d: "M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",
		key: "svg-0"
	}],
	["path", {
		d: "M4 8v-2a2 2 0 0 1 2 -2h2",
		key: "svg-1"
	}],
	["path", {
		d: "M4 16v2a2 2 0 0 0 2 2h2",
		key: "svg-2"
	}],
	["path", {
		d: "M16 4h2a2 2 0 0 1 2 2v2",
		key: "svg-3"
	}],
	["path", {
		d: "M16 20h2a2 2 0 0 0 2 -2v-2",
		key: "svg-4"
	}]
]), nr = St("outline", "folders", "Folders", [["path", {
	d: "M9 3h3l2 2h5a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2",
	key: "svg-0"
}], ["path", {
	d: "M17 16v2a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2h2",
	key: "svg-1"
}]]), rr = St("outline", "layout-columns", "LayoutColumns", [["path", {
	d: "M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12",
	key: "svg-0"
}], ["path", {
	d: "M12 4l0 16",
	key: "svg-1"
}]]), ir = St("outline", "layout-rows", "LayoutRows", [["path", {
	d: "M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12",
	key: "svg-0"
}], ["path", {
	d: "M4 12l16 0",
	key: "svg-1"
}]]), ar = St("outline", "magnet", "Magnet", [
	["path", {
		d: "M4 13v-8a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v8a2 2 0 0 0 6 0v-8a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v8a8 8 0 0 1 -16 0",
		key: "svg-0"
	}],
	["path", {
		d: "M4 8l5 0",
		key: "svg-1"
	}],
	["path", {
		d: "M15 8l4 0",
		key: "svg-2"
	}]
]), or = St("outline", "map", "Map", [
	["path", {
		d: "M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13",
		key: "svg-0"
	}],
	["path", {
		d: "M9 4v13",
		key: "svg-1"
	}],
	["path", {
		d: "M15 7v13",
		key: "svg-2"
	}]
]), sr = St("outline", "maximize", "Maximize", [
	["path", {
		d: "M4 8v-2a2 2 0 0 1 2 -2h2",
		key: "svg-0"
	}],
	["path", {
		d: "M4 16v2a2 2 0 0 0 2 2h2",
		key: "svg-1"
	}],
	["path", {
		d: "M16 4h2a2 2 0 0 1 2 2v2",
		key: "svg-2"
	}],
	["path", {
		d: "M16 20h2a2 2 0 0 0 2 -2v-2",
		key: "svg-3"
	}]
]), cr = St("outline", "scissors", "Scissors", [
	["path", {
		d: "M3 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
		key: "svg-0"
	}],
	["path", {
		d: "M3 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
		key: "svg-1"
	}],
	["path", {
		d: "M8.6 8.6l10.4 10.4",
		key: "svg-2"
	}],
	["path", {
		d: "M8.6 15.4l10.4 -10.4",
		key: "svg-3"
	}]
]), lr = St("outline", "sitemap", "Sitemap", [
	["path", {
		d: "M3 17a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2",
		key: "svg-0"
	}],
	["path", {
		d: "M15 17a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2",
		key: "svg-1"
	}],
	["path", {
		d: "M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2l0 -2",
		key: "svg-2"
	}],
	["path", {
		d: "M6 15v-1a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v1",
		key: "svg-3"
	}],
	["path", {
		d: "M12 9l0 3",
		key: "svg-4"
	}]
]), ur = St("outline", "subtitles", "Subtitles", [
	["path", {
		d: "M18 5a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3l12 0",
		key: "svg-0"
	}],
	["path", {
		d: "M7 15h5",
		key: "svg-1"
	}],
	["path", {
		d: "M15 15h2",
		key: "svg-2"
	}],
	["path", {
		d: "M17 12h-3",
		key: "svg-3"
	}],
	["path", {
		d: "M11 12h-1",
		key: "svg-4"
	}]
]), dr = St("outline", "unlink", "Unlink", [
	["path", {
		d: "M17 22v-2",
		key: "svg-0"
	}],
	["path", {
		d: "M9 15l6 -6",
		key: "svg-1"
	}],
	["path", {
		d: "M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464",
		key: "svg-2"
	}],
	["path", {
		d: "M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463",
		key: "svg-3"
	}],
	["path", {
		d: "M20 17h2",
		key: "svg-4"
	}],
	["path", {
		d: "M2 7h2",
		key: "svg-5"
	}],
	["path", {
		d: "M7 2v2",
		key: "svg-6"
	}]
]);
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/connection.ts
function fr(e) {
	let t = Array.isArray(e) ? e : [e];
	return t.every((e) => typeof e == "string") ? t.flatMap((e) => e.split(",")).map((e) => e.trim()).filter(Boolean) : [];
}
function pr(e, t) {
	let n = fr(e), r = fr(t);
	return n.length > 0 && r.length > 0 && (n.includes("*") || r.includes("*") || n.some((e) => r.includes(e)));
}
var mr = (e, t) => {
	if (e.source === e.target) return !1;
	let { sourceNode: n, targetNode: r } = t, i = Array.isArray(n?.data.handles) ? n.data.handles : [], a = Array.isArray(r?.data.handles) ? r.data.handles : [], o = i.find((t) => t?.id === e.sourceHandle && t.type === "source"), s = a.find((t) => t?.id === e.targetHandle && t.type === "target");
	if (!o || !s || !pr(o.dataType, s.dataType)) return !1;
	try {
		return !r.isValidTargetPos || r.isValidTargetPos(e, t) === !0;
	} catch (e) {
		return console.error("节点连接校验失败", e), !1;
	}
};
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/values.ts
function hr(e) {
	if (!e || typeof e != "object" || !("dataType" in e) || !("value" in e)) return !1;
	let { dataType: t, value: n } = e;
	switch (t) {
		case "STRING": return typeof n == "string";
		case "BOOLEAN": return typeof n == "boolean";
		case "INT": return typeof n == "number" && Number.isSafeInteger(n);
		case "FLOAT": return typeof n == "number" && Number.isFinite(n);
		case "IMAGE":
		case "MASK":
		case "VIDEO":
		case "AUDIO":
		case "FILE": {
			let e = t === "MASK" ? "image" : t.toLowerCase();
			return !!n && typeof n == "object" && "url" in n && typeof n.url == "string" && !!n.url.trim() && "mimeType" in n && typeof n.mimeType == "string" && (t === "FILE" ? /^[^/\s]+\/[^/\s]+$/.test(n.mimeType) : n.mimeType.startsWith(`${e}/`) && n.mimeType.length > e.length + 1);
		}
		default: return !1;
	}
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/nodeInputs.ts
function gr(e, t) {
	return Array.isArray(e) ? e.find((e) => e.id === t) : e.get(t);
}
function _r(e, t, n, r) {
	let i = gr(n, e)?.data?.handles?.find((e) => e.type === "target" && e.id === t);
	return i ? r.filter((n) => n.target === e && n.targetHandle === t).flatMap((e) => {
		let t = gr(n, e.source), r = t?.data?.handles?.find((t) => t.type === "source" && t.id === e.sourceHandle);
		return t && r && pr(r.dataType, i.dataType) ? [{
			node: t,
			handle: r
		}] : [];
	}) : [];
}
function vr(e, t) {
	let n = e.data?.outputs;
	if (!n) return;
	let r = n[t.id];
	if (r !== void 0 && Object.hasOwn(n, t.id)) {
		if (!hr(r) || !pr(r.dataType, t.dataType)) throw Error(`节点 ${e.id} 的输出端口 ${t.id} 值不符合类型声明`);
		return r;
	}
}
function yr(e, t, n) {
	let r = gr(n, e), i = r?.data?.handles?.find((e) => e.type === "source" && e.id === t);
	return r && i ? vr(r, i) : void 0;
}
function br(e, t, n, r) {
	let i = gr(n, e)?.data?.handles?.find((e) => e.type === "target" && e.id === t);
	return i ? _r(e, t, n, r).flatMap(({ node: e, handle: t }) => {
		let n = vr(e, t);
		return n ? pr(n.dataType, i.dataType) ? [{
			...n,
			source: e.id,
			sourceHandle: t.id
		}] : [] : [{
			source: e.id,
			sourceHandle: t.id,
			dataType: t.dataType,
			value: void 0
		}];
	}) : [];
}
var xr = Symbol.for("toonflow.targetEdges");
function Sr(e = nt()) {
	let t = e, { nodeLookup: n } = e, r = t[xr] ?? w(() => Map.groupBy(e.getEdges.value, (e) => e.target));
	return t[xr] || Object.defineProperty(t, xr, { value: r }), {
		getTargetSources: (e, t) => _r(e, t, n.value, r.value.get(e) ?? []),
		getTargetValues: (e, t) => br(e, t, n.value, r.value.get(e) ?? []),
		getSourceValue: (e, t) => yr(e, t, n.value)
	};
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/nodeEvent.ts
var Cr = Symbol.for("toonflow.nodeEvents");
function wr(e = et(), t = nt()) {
	if (!e) throw Error("请在节点组件中使用 useNodeEvent()，或传入节点 ID");
	let { getSourceValue: n, getTargetValues: r } = Sr(t), i = t, a = i[Cr] ?? /* @__PURE__ */ new Map();
	i[Cr] || Object.defineProperty(i, Cr, { value: a });
	function o(t, i) {
		if (t.startsWith("input:")) return s(() => r(e, t.slice(6)), (e) => i(e), {
			deep: !0,
			immediate: !0
		});
		if (t.startsWith("output:")) return s(() => n(e, t.slice(7)), (e) => i(e), {
			deep: !0,
			immediate: !0
		});
		if (t !== "delete" && t !== "save" && t !== "copy" && t !== "canConnect") throw Error(`未知节点事件：${t}`);
		let o = a.get(e);
		o || (o = {
			delete: /* @__PURE__ */ new Set(),
			save: /* @__PURE__ */ new Set(),
			copy: /* @__PURE__ */ new Set(),
			canConnect: /* @__PURE__ */ new Set()
		}, a.set(e, o));
		let c = o[t];
		c.add(i);
		let l = () => {
			c.delete(i) && !o.delete.size && !o.save.size && !o.copy.size && !o.canConnect.size && a.delete(e);
		};
		return j(l), l;
	}
	function c(...n) {
		let r = a.get(e);
		return n[0] === "canConnect" ? [...r?.canConnect ?? []].every((e) => e(n[1], n[2]) === !0) : n[0] === "copy" ? (async () => {
			let n = t.findNode(e), i = {};
			for (let e of [...r?.copy ?? []]) Object.assign(i, await e());
			if (t.findNode(e) !== n || a.get(e) !== r) throw Error("节点已切换，请重新复制");
			return i;
		})() : (async () => {
			if (n[0] === "delete") {
				let n = t.findNode(e);
				for (let e of [...r?.save ?? []]) await e();
				if (t.findNode(e) !== n || a.get(e) !== r) throw Error("节点已切换，请重新操作");
			}
			for (let e of [...r?.[n[0]] ?? []]) n[0] === "save" && n[1] ? await e(n[1]) : await e();
		})();
	}
	return {
		on: o,
		emit: c
	};
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/nodeSkeleton.vue?vue&type=script&setup=true&lang.ts
var Tr = { class: "titleBar" }, Er = [
	"tabindex",
	"title",
	"onKeydown"
], Dr = { class: "cardContainer" }, Or = {
	key: 0,
	class: "loadingContent",
	role: "status",
	"aria-label": "节点加载中"
}, kr = /*#__PURE__*/ he(/* @__PURE__ */ D({
	inheritAttrs: !1,
	__name: "nodeSkeleton",
	props: /*@__PURE__*/ e({
		deskShotSource: {},
		projectCard: {},
		label: { default: "未命名节点" },
		handles: { default: () => [] },
		outputs: { default: () => ({}) },
		icon: {},
		loading: { type: Boolean },
		readOnly: {
			type: Boolean,
			default: !1
		},
		previewReady: {
			type: Boolean,
			default: !0
		},
		topWidth: { default: "20vw" },
		bottomWidth: { default: "20vw" },
		downloadUrl: {},
		downloadName: {},
		fullscreenVisible: {
			type: Boolean,
			default: !0
		}
	}, {
		topVisible: {
			type: Boolean,
			default: !1
		},
		topVisibleModifiers: {},
		bottomVisible: {
			type: Boolean,
			default: !1
		},
		bottomVisibleModifiers: {}
	}),
	emits: /*@__PURE__*/ e(["fullscreen"], ["update:topVisible", "update:bottomVisible"]),
	setup(e, { emit: n }) {
		let r = o(e, "topVisible"), l = o(e, "bottomVisible"), u = n, d = z(!1), p = e, _ = w(() => [{
			type: "target",
			position: Xe.Left,
			items: p.handles.filter((e) => e.type === "target")
		}, {
			type: "source",
			position: Xe.Right,
			items: p.handles.filter((e) => e.type === "source")
		}]), v = w(() => Math.max(100, ..._.value.map((e) => (e.items.length + 1) * 44))), { id: x, node: C } = Re(), T = c("nodeDocument", void 0), E = w(() => p.readOnly ? void 0 : T?.targets.get(x)), D = z(), P = te(), F;
		function ee(e) {
			if (p.readOnly) throw Error("只读节点不能挂载到工作区文档");
			let t = D.value;
			if (!T || !t || !e.isConnected) throw Error("节点视图尚未就绪");
			E.value || (P.value = {
				width: `${t.offsetWidth || C.dimensions.width || 220}px`,
				height: `${t.offsetHeight || C.dimensions.height || 128}px`
			});
			let n = Symbol();
			return F = n, T.targets.set(x, e), () => {
				F === n && (F = void 0, T.targets.delete(x), I(() => {
					E.value || Ce([x]);
				}));
			};
		}
		s(() => p.loading, (e) => {
			p.readOnly || (e ? T?.mounts.get(x) === ee && T.mounts.delete(x) : T?.mounts.set(x, ee));
		}, { immediate: !0 }), j(() => {
			F = void 0, T?.mounts.get(x) === ee && (T.mounts.delete(x), T.targets.delete(x));
		});
		let B = c("selectionConnection", void 0), V = wr();
		p.readOnly || (C.isValidTargetPos = (...e) => !p.readOnly && V.emit("canConnect", ...e));
		let { d3Zoom: ne, d3Selection: ie, zoomActivationKeyCode: ae, zoomOnPinch: se, setViewport: ce, minZoom: le, maxZoom: de, viewport: fe, vueFlowRef: pe, addNodes: me, addEdges: he, toObject: q, getNodes: ge, getSelectedNodes: _e, findNode: ve, addSelectedNodes: ye, removeSelectedElements: be, removeNodes: xe, removeEdges: Se, updateNodeInternals: Ce, screenToFlowCoordinate: J, connectionLookup: we, connectionStartHandle: Te, connectionEndHandle: Ee, connectionStatus: De, onPaneClick: Oe, onPaneContextMenu: ke, onSelectionContextMenu: Ae, onConnectStart: je, onMoveStart: Me, onNodeContextMenu: Y, onNodeDragStart: Ne, onNodeClick: Pe, onSelectionStart: Fe } = nt(), Ie = c("batchCanvasHistory", void 0), Le = w(() => {
			let e = typeof C.style == "function" ? C.style(C) : C.style;
			return p.readOnly || E.value ? {} : {
				...e?.width ? { width: e.width } : {},
				...e?.height ? { height: e.height } : {}
			};
		}), ze = te();
		function Be(e) {
			if (p.readOnly || p.loading || E.value || e.button !== 0 || ze.value) return;
			let t = e.currentTarget, n = D.value;
			if (!n) return;
			let r = () => new Promise((r) => {
				ze.value = {
					element: t,
					pointerId: e.pointerId,
					point: J({
						x: e.clientX,
						y: e.clientY
					}),
					width: n.offsetWidth,
					height: n.offsetHeight,
					resolve: r
				}, C.resizing = !0, t.setPointerCapture(e.pointerId);
			});
			(Ie ? Ie(r) : r()).catch((e) => {
				Z(), Q.error(e instanceof Error ? e.message : "节点缩放失败");
			});
		}
		function X(e, t) {
			let n = D.value?.querySelector(".titleBar")?.offsetHeight ?? 32, r = typeof C.style == "function" ? C.style(C) : C.style;
			C.style = {
				...r,
				width: `${Math.max(160, e)}px`,
				height: `${Math.max(v.value + n, t)}px`
			};
		}
		function Ve(e) {
			let t = ze.value;
			if (!t || e.pointerId !== t.pointerId) return;
			if (p.readOnly || p.loading || E.value || ve(x) !== C) return Z();
			let n = J({
				x: e.clientX,
				y: e.clientY
			});
			X(t.width + n.x - t.point.x, t.height + n.y - t.point.y);
		}
		function Z(e) {
			let t = ze.value;
			!t || e && e.pointerId !== t.pointerId || (ze.value = void 0, C.resizing = !1, t.element.hasPointerCapture(t.pointerId) && t.element.releasePointerCapture(t.pointerId), t.resolve());
		}
		function Ue(e) {
			if (p.readOnly || p.loading || E.value || ze.value) return;
			let t = D.value;
			if (!t || ![
				"ArrowLeft",
				"ArrowRight",
				"ArrowUp",
				"ArrowDown"
			].includes(e.key)) return;
			e.preventDefault();
			let n = e.key === "ArrowLeft" ? -10 : e.key === "ArrowRight" ? 10 : 0, r = e.key === "ArrowUp" ? -10 : e.key === "ArrowDown" ? 10 : 0;
			X(t.offsetWidth + n, t.offsetHeight + r);
		}
		j(() => Z()), s(() => [
			p.readOnly,
			p.loading,
			E.value
		], () => Z());
		let We = w(() => Te.value?.nodeId === x ? Te.value : void 0), Ge = w(() => Ee.value?.nodeId === x ? Ee.value : void 0), Ke = w(() => B?.value?.nodeId === x ? B.value : void 0), qe = w((e) => {
			let t = new Set(p.handles.filter((e) => we.value.get(`${x}-${e.type}-${e.id}`)?.size).map((e) => `${e.type}-${e.id}`));
			return e?.size === t.size && [...t].every((t) => e.has(t)) ? e : t;
		});
		async function Je(e) {
			if (E.value) return;
			let t = e.currentTarget;
			await I();
			let n = pe.value;
			if (!n || !t.isConnected) return;
			let r = n.getBoundingClientRect();
			if (r.width <= 0 || r.height <= 0) return;
			let i = [t, ...t.querySelectorAll(":scope > .floatingSlot")].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect()), a = Math.min(...i.map((e) => e.left)), o = Math.min(...i.map((e) => e.top)), s = He({
				x: a - r.left,
				y: o - r.top
			}, fe.value), c = Ye({
				...s,
				width: (Math.max(...i.map((e) => e.right)) - a) / fe.value.zoom,
				height: (Math.max(...i.map((e) => e.bottom)) - o) / fe.value.zoom
			}, r.width, r.height, le.value, de.value, .2);
			await ce(c, { duration: 300 });
		}
		function Qe(e) {
			if (E.value || document.fullscreenElement || !(ae.value === !0 || e.ctrlKey && se.value) || !ne.value || !ie.value) return;
			let t = ie.value.node()?.getBoundingClientRect();
			t && (e.preventDefault(), e.stopPropagation(), ne.value.scaleBy(ie.value, 2 ** tt(e), [e.clientX - t.left, e.clientY - t.top]));
		}
		let $e = z(!1), et = w(() => !$e.value && (!C.selected || _e.value.length <= 1));
		Fe(() => {
			$e.value = !0;
		}), Ne(({ nodes: e }) => {
			e.some((e) => e.id === x) && ($e.value = !0);
		}), Pe(({ node: e }) => {
			e.id === x && ($e.value = !1);
		});
		let rt = z(!1), it = z(""), at = z(), ot = c("reloadRemoteNode", void 0), ct = z(!1), lt = z(!1), ut = z(), dt = te({ getBoundingClientRect: () => new DOMRect() });
		Oe(() => ut.value?.handleClose()), ke(() => ut.value?.handleClose()), Ae(() => ut.value?.handleClose()), je(() => ut.value?.handleClose()), Me(() => ut.value?.handleClose()), Y(({ event: e, node: t }) => {
			t.id === x ? mt(e) : ut.value?.handleClose();
		});
		async function pt() {
			if (!(p.readOnly || !ot || ct.value)) {
				ct.value = !0;
				try {
					await ot(C.type);
				} catch (e) {
					Q.error(e instanceof Error ? e.message : "节点刷新失败");
				} finally {
					ct.value = !1;
				}
			}
		}
		async function mt(e) {
			if (p.readOnly) return;
			e.preventDefault(), E.value && e.stopPropagation(), ut.value?.handleClose();
			let t = "changedTouches" in e ? e.changedTouches[0] : e;
			t && (dt.value = { getBoundingClientRect: () => new DOMRect(t.clientX, t.clientY, 0, 0) }, await I(), ut.value?.handleOpen());
		}
		async function gt() {
			if (!(p.readOnly || lt.value)) {
				lt.value = !0;
				try {
					await V.emit("delete"), xe(x);
				} catch (e) {
					let t = e?.response?.data?.message;
					Q.error(t || (e instanceof Error ? e.message : "节点删除失败"));
				} finally {
					lt.value = !1;
				}
			}
		}
		let vt = c("copyNodeToClipboard", void 0), bt = z(!1), xt = c("saveNodeToAssets", void 0), St = w(() => p.handles.flatMap((e) => {
			let t = p.outputs[e.id];
			return e.type !== "source" || !t || t.dataType === "STRING" && !t.value.trim() ? [] : [{
				label: e.label ?? e.id,
				output: t
			}];
		}));
		async function Ct(e) {
			if (!p.readOnly) {
				if (e === "saveAsset" && xt?.(p.label, St.value), e === "clipboard" && vt && !bt.value) {
					bt.value = !0;
					try {
						let e = await V.emit("copy"), t = {
							...C.data,
							...e
						};
						await vt({
							type: C.type,
							data: t
						}), Q.success("已复制到剪贴板");
					} catch (e) {
						Q.error(e instanceof Error ? e.message : "节点复制失败");
					} finally {
						bt.value = !1;
					}
				}
				if (e === "delete" && gt(), e === "copy" || e === "duplicate") {
					let t;
					try {
						let e = await V.emit("copy");
						t = JSON.parse(JSON.stringify({
							...C.data,
							...e
						}));
					} catch (e) {
						Q.error(e instanceof Error ? e.message : "节点复制失败");
						return;
					}
					if (ve(x) !== C) return;
					let n = crypto.randomUUID(), r = e === "duplicate" ? q().edges.filter((e) => e.target === x) : [], i = {
						x: C.position.x,
						y: C.position.y + C.dimensions.height + 32
					}, a = ge.value.filter((e) => e.parentNode === C.parentNode && e.position.x < i.x + C.dimensions.width && e.position.x + e.dimensions.width > i.x).sort((e, t) => e.position.y - t.position.y);
					for (let e of a) i.y < e.position.y + e.dimensions.height + 32 && i.y + C.dimensions.height + 32 > e.position.y && (i.y = e.position.y + e.dimensions.height + 32);
					be(), me({
						id: n,
						zIndex: C.zIndex,
						type: C.type,
						position: i,
						data: {
							...t,
							label: `${p.label} - 副本`
						},
						parentNode: C.parentNode
					}), await I(), ye([ve(n)]), he(r.map((e) => ({
						...JSON.parse(JSON.stringify(e)),
						id: crypto.randomUUID(),
						target: n,
						selected: !1
					})));
				}
			}
		}
		async function wt() {
			p.readOnly || (it.value = p.label, rt.value = !0, await I(), at.value?.select());
		}
		function Tt() {
			if (p.readOnly || !rt.value) return;
			let e = it.value.trim();
			e && (C.data.label = e), rt.value = !1;
		}
		function Et(e) {
			p.readOnly || e.isComposing || (e.preventDefault(), Tt());
		}
		function Ot(e) {
			if (e.pointerType === "touch") return;
			let t = e.currentTarget, n = t.getBoundingClientRect();
			if (!n.width || !n.height) return;
			let r = (e.clientX - n.left - n.width / 2) / n.width * 18, i = (e.clientY - n.top - n.height / 2) / n.height * 18, a = Math.min(.3, 6 / (Math.hypot(r, i) || 1));
			t.style.setProperty("--handleX", `${r * a}px`), t.style.setProperty("--handleY", `${i * a}px`);
		}
		function kt(e) {
			let t = e.currentTarget;
			t.style.removeProperty("--handleX"), t.style.removeProperty("--handleY");
		}
		function At(e) {
			return qe.value.has(`${e.type}-${e.id}`);
		}
		function jt(e) {
			let t = we.value.get(`${x}-${e.type}-${e.id}`);
			if (!t?.size) return !1;
			if (C.selected || C.dragging) return !0;
			for (let n of t.values()) {
				let t = ve(e.type === "source" ? n.target : n.source);
				if (t?.selected || t?.dragging) return !0;
			}
			return !1;
		}
		function Mt(e) {
			let t = Ke.value;
			if (t?.handles.some((t) => t.id === e.id && t.type === e.type)) return t.status;
			let n = Ge.value;
			return n?.id === e.id && n.type === e.type ? De.value : null;
		}
		return m(() => {
			p.readOnly || p.loading || JSON.stringify(C.data.handles) !== JSON.stringify(p.handles) && (C.data.handles = p.handles.map((e) => ({ ...e })));
		}), m(() => {
			p.readOnly || p.loading || (C.data.outputs = p.outputs);
		}), s(() => JSON.stringify([
			p.label,
			p.handles,
			p.readOnly
		]), () => {
			p.readOnly || p.loading || (Se((e) => e.filter((e) => e.source === x && !p.handles.some((t) => t.type === "source" && t.id === e.sourceHandle) || e.target === x && !p.handles.some((t) => t.type === "target" && t.id === e.targetHandle))), E.value || Ce([x]));
		}, { flush: "post" }), (n, o) => (O(), y(A, null, [E.value ? (O(), y("div", {
			key: 0,
			class: "nodeDocumentPlaceholder",
			style: k(P.value),
			"aria-hidden": "true"
		}, null, 4)) : W("v-if", !0), (O(), R(L, {
			to: E.value ?? "body",
			disabled: !E.value
		}, [g("div", S({
			ref_key: "skeletonElement",
			ref: D
		}, n.$attrs, {
			class: ["nodeSkeleton", {
				documentNode: E.value,
				resized: !!Le.value.height,
				resizing: !!ze.value
			}],
			style: Le.value,
			onWheelCapture: Qe,
			onDblclick: K(Je, ["stop"]),
			onContextmenu: o[27] ||= (e) => E.value && mt(e)
		}), [
			e.readOnly ? W("v-if", !0) : (O(), R(f($), {
				key: 0,
				ref_key: "menu",
				ref: ut,
				trigger: "contextmenu",
				virtualTriggering: "",
				virtualRef: dt.value,
				placement: "bottom-start",
				showArrow: !1,
				showTimeout: 0,
				hideTimeout: 0,
				onCommand: Ct
			}, {
				dropdown: M(() => [i(f(ft), null, {
					default: M(() => [
						St.value.length && f(xt) ? (O(), R(f(st), {
							key: 0,
							command: "saveAsset",
							icon: f(Wt)
						}, {
							default: M(() => [...o[28] ||= [a("保存到素材库", -1)]]),
							_: 1
						}, 8, ["icon"])) : W("v-if", !0),
						i(f(st), {
							divided: !!(St.value.length && f(xt)),
							command: "copy",
							icon: f(Dt)
						}, {
							default: M(() => [...o[29] ||= [a("复制节点", -1)]]),
							_: 1
						}, 8, ["divided", "icon"]),
						i(f(st), {
							command: "duplicate",
							icon: f(Qn)
						}, {
							default: M(() => [...o[30] ||= [a("创建副本", -1)]]),
							_: 1
						}, 8, ["icon"]),
						i(f(st), {
							command: "delete",
							icon: f(Yt)
						}, {
							default: M(() => [...o[31] ||= [a("删除节点", -1)]]),
							_: 1
						}, 8, ["icon"]),
						i(f(st), {
							divided: "",
							command: "clipboard",
							icon: f(Dt),
							disabled: !f(vt) || bt.value
						}, {
							default: M(() => [...o[32] ||= [a(" 复制到剪贴板 ", -1)]]),
							_: 1
						}, 8, ["icon", "disabled"])
					]),
					_: 1
				})]),
				_: 1
			}, 8, ["virtualRef"])),
			!e.readOnly && (E.value || r.value && et.value) ? (O(), y("div", {
				key: 1,
				class: "floatingSlot topSlot nodrag nopan nowheel",
				style: k({ width: typeof e.topWidth == "number" ? `${e.topWidth}px` : e.topWidth }),
				onPointerdown: o[4] ||= K(() => {}, ["stop"]),
				onMousedown: o[5] ||= K(() => {}, ["stop"]),
				onDblclick: o[6] ||= K(() => {}, ["stop"]),
				onKeydown: o[7] ||= K(() => {}, ["stop"]),
				onContextmenu: o[8] ||= K(() => {}, ["stop"])
			}, [U(n.$slots, "top", {}, () => [i(f(_t), {
				class: "mediaToolbar",
				shadow: "never",
				bodyStyle: { padding: "6px" }
			}, {
				default: M(() => [
					i(f(ht), {
						icon: f(Wt),
						disabled: !St.value.length || !f(xt),
						text: "",
						title: "添加到素材库",
						"aria-label": "添加到素材库",
						onClick: o[0] ||= K((e) => Ct("saveAsset"), ["stop"])
					}, {
						default: M(() => [...o[33] ||= [a("添加到素材库", -1)]]),
						_: 1
					}, 8, ["icon", "disabled"]),
					U(n.$slots, "topActions", {}, void 0, !0),
					i(f(yt), { direction: "vertical" }),
					U(n.$slots, "topRightActions", {}, void 0, !0),
					i(f(ht), {
						tag: e.downloadUrl ? "a" : "button",
						href: e.downloadUrl || void 0,
						download: e.downloadName,
						icon: f(Vt),
						disabled: !e.downloadUrl,
						loading: d.value,
						"aria-busy": d.value,
						text: "",
						title: d.value ? "正在保存…" : "下载",
						"aria-label": "下载",
						onDownloadstate: o[1] ||= (e) => d.value = e.detail,
						onClick: o[2] ||= K(() => {}, ["stop"])
					}, null, 8, [
						"tag",
						"href",
						"download",
						"icon",
						"disabled",
						"loading",
						"aria-busy",
						"title"
					]),
					e.fullscreenVisible ? (O(), R(f(ht), {
						key: 0,
						icon: f(sr),
						disabled: !e.downloadUrl,
						text: "",
						title: "全屏",
						"aria-label": "全屏",
						onClick: o[3] ||= K((e) => u("fullscreen"), ["stop"])
					}, null, 8, ["icon", "disabled"])) : W("v-if", !0)
				]),
				_: 3
			})], !0)], 36)) : W("v-if", !0),
			!e.readOnly && n.$slots.bottom && (E.value || l.value && et.value) ? (O(), y("div", {
				key: 2,
				class: "floatingSlot bottomSlot nodrag nopan nowheel",
				style: k({ width: typeof e.bottomWidth == "number" ? `${e.bottomWidth}px` : e.bottomWidth }),
				onPointerdown: o[9] ||= K(() => {}, ["stop"]),
				onMousedown: o[10] ||= K(() => {}, ["stop"]),
				onDblclick: o[11] ||= K(() => {}, ["stop"]),
				onKeydown: o[12] ||= K(() => {}, ["stop"]),
				onContextmenu: o[13] ||= K(() => {}, ["stop"])
			}, [U(n.$slots, "bottom", {}, void 0, !0)], 36)) : W("v-if", !0),
			h(g("div", Tr, [
				(O(), R(H(e.icon ?? f(ue)), {
					class: "titleIcon",
					size: 16,
					"aria-hidden": "true"
				})),
				rt.value && !e.readOnly ? h((O(), y("input", {
					key: 0,
					ref_key: "labelInput",
					ref: at,
					"onUpdate:modelValue": o[14] ||= (e) => it.value = e,
					class: "labelInput nodrag nopan",
					"aria-label": "节点名称",
					onPointerdown: o[15] ||= K(() => {}, ["stop"]),
					onMousedown: o[16] ||= K(() => {}, ["stop"]),
					onDblclick: o[17] ||= K(() => {}, ["stop"]),
					onKeydown: [
						o[18] ||= K(() => {}, ["stop"]),
						G(Et, ["enter"]),
						o[19] ||= G(K((e) => rt.value = !1, ["prevent"]), ["esc"])
					],
					onBlur: Tt
				}, null, 544)), [[oe, it.value]]) : (O(), y("span", {
					key: 1,
					class: "labelText",
					tabindex: e.readOnly ? void 0 : 0,
					title: e.readOnly ? e.label : `${e.label}（双击编辑名称）`,
					onDblclick: o[20] ||= (t) => !e.readOnly && (t.stopPropagation(), wt()),
					onKeydown: G(K(wt, ["stop", "prevent"]), ["enter"])
				}, N(e.label), 41, Er)),
				e.readOnly ? W("v-if", !0) : U(n.$slots, "titleActions", {}, void 0, !0, 2),
				e.readOnly ? W("v-if", !0) : (O(), y("div", {
					key: 3,
					class: "nodeActions nodrag nopan",
					onPointerdown: o[21] ||= K(() => {}, ["stop"]),
					onMousedown: o[22] ||= K(() => {}, ["stop"]),
					onDblclick: o[23] ||= K(() => {}, ["stop"])
				}, [i(f(ht), {
					icon: f(qt),
					loading: e.loading || ct.value,
					disabled: e.loading || !f(ot),
					text: "",
					title: "刷新节点",
					"aria-label": "刷新节点",
					onClick: K(pt, ["stop"])
				}, null, 8, [
					"icon",
					"loading",
					"disabled"
				]), i(f(ht), {
					icon: f(Yt),
					text: "",
					title: "移除节点",
					"aria-label": "移除节点",
					onClick: K(gt, ["stop"]),
					loading: lt.value
				}, null, 8, ["icon", "loading"])], 32))
			], 512), [[re, !E.value]]),
			g("div", Dr, [
				i(f(_t), {
					class: t(["contentCard", { selected: f(C).selected }]),
					shadow: "never",
					bodyStyle: { padding: "8px" },
					style: k({ minHeight: `${v.value}px` })
				}, {
					default: M(() => [e.loading ? (O(), y("div", Or, [i(f(Gt), {
						class: "loadingIcon",
						size: 24,
						"aria-hidden": "true"
					}), o[34] ||= g("span", null, "加载中...", -1)])) : e.previewReady || E.value ? U(n.$slots, "default", {}, void 0, !0, 1) : W("v-if", !0)]),
					_: 3
				}, 8, ["class", "style"]),
				(O(!0), y(A, null, b(_.value, (n) => (O(), y(A, { key: n.type }, [(O(!0), y(A, null, b(n.items, (r, i) => h((O(), R(f(Ze), {
					id: r.id,
					key: r.id,
					class: t(["nodeHandle", {
						connected: At(r),
						connectedNodeActive: jt(r),
						linking: We.value?.id === r.id && We.value.type === n.type
					}]),
					type: n.type,
					connectable: !e.readOnly && !e.loading && r.userConnectable !== !1,
					position: n.position,
					isValidConnection: f(mr),
					"data-connection-status": Mt(r),
					style: k({ top: `${(i + 1) / (n.items.length + 1) * 100}%` }),
					title: `${r.label ?? r.id} · ${Array.isArray(r.dataType) ? r.dataType.join(" / ") : r.dataType}`,
					"aria-label": `${r.label ?? r.id} · ${Array.isArray(r.dataType) ? r.dataType.join(" / ") : r.dataType}`,
					onPointermove: Ot,
					onPointerleave: kt,
					onPointercancel: kt
				}, {
					default: M(() => [(O(), R(H(At(r) ? f(Yn) : f(Jn)), {
						class: "handleIcon",
						size: 18,
						"aria-hidden": "true"
					}))]),
					_: 2
				}, 1032, [
					"id",
					"class",
					"type",
					"connectable",
					"position",
					"isValidConnection",
					"data-connection-status",
					"style",
					"title",
					"aria-label"
				])), [[re, !E.value]])), 128))], 64))), 128)),
				!e.readOnly && !e.loading && !E.value ? (O(), y("button", {
					key: 0,
					class: "resizeCorner nodrag nopan",
					type: "button",
					"aria-label": "调整节点大小（方向键微调）",
					onPointerdown: K(Be, ["stop", "prevent"]),
					onPointermove: K(Ve, ["stop"]),
					onPointerup: K(Z, ["stop"]),
					onPointercancel: Z,
					onLostpointercapture: Z,
					onKeydown: K(Ue, ["stop"]),
					onMousedown: o[24] ||= K(() => {}, ["stop"]),
					onClick: o[25] ||= K(() => {}, ["stop"]),
					onDblclick: o[26] ||= K(() => {}, ["stop"])
				}, null, 32)) : W("v-if", !0)
			])
		], 16)], 8, ["to", "disabled"]))], 64));
	}
}), [["__scopeId", "data-v-62a0b6a1"]]), Ar = Symbol.for("toonflow.nodeTools"), jr = Symbol.for("toonflow.nodeToolsIndex");
function Mr(e) {
	let t = e;
	t[Ar] || Object.defineProperty(t, Ar, { value: /* @__PURE__ */ new Map() });
	let n = t[Ar];
	if (!t[jr]) {
		let e = {
			nodes: /* @__PURE__ */ new Map(),
			version: 0
		}, r = (t) => {
			let n = e.nodes.get(t.nodeId);
			n || e.nodes.set(t.nodeId, n = /* @__PURE__ */ new Map()), n.set(t.name, t);
		}, i = (t) => {
			let n = e.nodes.get(t.nodeId);
			n?.get(t.name) === t && (n.delete(t.name), n.size || e.nodes.delete(t.nodeId));
		};
		for (let e of n.values()) r(e);
		Object.defineProperties(n, {
			set: { value(t, a) {
				let o = this.get(t);
				return Map.prototype.set.call(this, t, a), this === n && o !== a && (o && i(o), r(a), e.version++), this;
			} },
			delete: { value(t) {
				let r = this.get(t), a = Map.prototype.delete.call(this, t);
				return this === n && a && (i(r), e.version++), a;
			} },
			clear: { value() {
				let t = this.size;
				Map.prototype.clear.call(this), this === n && t && (e.nodes.clear(), e.version++);
			} }
		}), Object.defineProperty(t, jr, { value: e });
	}
	return {
		registry: n,
		index: t[jr]
	};
}
var Nr = { register(e) {
	if (!v()) throw Error("请在节点 setup 中注册 nodeTools");
	let t = et();
	if (!t) throw Error("当前组件不属于画布节点");
	if (!/^[a-z][a-zA-Z0-9]{0,63}$/.test(e.name)) throw Error("节点函数名必须使用小驼峰，最多 64 个字符");
	let n = pn(e.parameters, {
		io: "input",
		target: "draft-07"
	});
	if (!e.description.trim() || n.type !== "object" || typeof e.execute != "function") throw Error("节点函数需要描述、Zod 对象参数和 execute 方法");
	let { registry: r } = Mr(nt()), i = `node:${e.name}`, a = `${t}:${i}`, o = {
		nodeId: t,
		name: i,
		description: e.description.trim(),
		parameters: n,
		async execute(r, a) {
			let s = await e.parameters.safeParseAsync(r);
			if (!s.success) throw Error(`节点函数 ${i} 参数校验失败，未执行。请按以下 parameters 修正 args；需要其他操作时，用 getNodeTools 查询此节点的函数后分别调用，不要原样重试。${JSON.stringify({
				nodeId: t,
				name: i,
				description: o.description,
				parameters: n,
				issues: s.error.issues
			})}`);
			return a.signal?.throwIfAborted(), e.execute(s.data, a);
		}
	};
	r.set(a, o);
	let s = () => {
		r.get(a) === o && r.delete(a);
	};
	return j(s), s;
} };
function Pr() {
	let e = nt(), { registry: t, index: n } = Mr(e);
	function* r(t, r) {
		let i = r ? new Set(r) : void 0;
		for (let r of new Set(t)) {
			let t = e.findNode(r);
			if (t) for (let e of n.nodes.get(r)?.values() ?? []) {
				if (i && !i.has(e.name)) continue;
				let { execute: n, ...a } = e;
				yield {
					...a,
					nodeLabel: String(t.data.label ?? t.label ?? r)
				};
			}
		}
	}
	return () => ({
		get tools() {
			return [...r([...n.nodes.keys()])];
		},
		get version() {
			return n.version;
		},
		list: r,
		async call({ nodeId: n, name: r, args: i }, a) {
			let o = AbortSignal.timeout(12e4), s = a ? AbortSignal.any([a, o]) : o;
			s.throwIfAborted();
			let c = `${n}:${r}`, l = t.get(c);
			if (!l) throw Error(`节点未注册函数 ${r}，请先通过 getNodeTools 查询可用节点函数`);
			if (!e.findNode(n)) throw Error("节点函数已卸载或不属于本轮画布");
			let u = () => {};
			try {
				let r = await Promise.race([Promise.resolve().then(() => {
					if (s.throwIfAborted(), t.get(c) !== l || !e.findNode(n)) throw Error("节点函数已卸载或不属于本轮画布");
					return l.execute(i, { signal: s });
				}), new Promise((e, t) => {
					u = () => t(s.reason), s.addEventListener("abort", u, { once: !0 });
				})]);
				return s.throwIfAborted(), r ?? null;
			} finally {
				s.removeEventListener("abort", u);
			}
		}
	});
}
//#endregion
//#region ../toonflow-integration/packages/ffmpeg/src/browserTypes.ts
var Fr = /* @__PURE__ */ "input.addInput.mergeAdd.withInputFormat.inputFormat.fromFormat.withInputFps.withInputFPS.withFpsInput.withFPSInput.inputFPS.inputFps.fpsInput.FPSInput.nativeFramerate.withNativeFramerate.native.setStartTime.seekInput.loop.withNoAudio.noAudio.withAudioCodec.audioCodec.withAudioBitrate.audioBitrate.withAudioChannels.audioChannels.withAudioFrequency.audioFrequency.withAudioQuality.audioQuality.withAudioFilter.withAudioFilters.audioFilter.audioFilters.withNoVideo.noVideo.withVideoCodec.videoCodec.withVideoBitrate.videoBitrate.withVideoFilter.withVideoFilters.videoFilter.videoFilters.withOutputFps.withOutputFPS.withFpsOutput.withFPSOutput.withFps.withFPS.outputFPS.outputFps.fpsOutput.FPSOutput.fps.FPS.takeFrames.withFrames.frames.keepPixelAspect.keepDisplayAspect.keepDisplayAspectRatio.keepDAR.withSize.setSize.size.withAspect.withAspectRatio.setAspect.setAspectRatio.aspect.aspectRatio.applyAutopadding.applyAutoPadding.applyAutopad.applyAutoPad.withAutopadding.withAutoPadding.withAutopad.withAutoPad.autoPad.autopad.addOutput.output.seekOutput.seek.withDuration.setDuration.duration.toFormat.withOutputFormat.outputFormat.format.map.addInputOption.addInputOptions.withInputOption.withInputOptions.inputOption.inputOptions.addOutputOption.addOutputOptions.addOption.addOptions.withOutputOption.withOutputOptions.withOption.withOptions.outputOption.outputOptions.filterGraph.complexFilter.clone.renice".split("."), Ir = [
	"run",
	"save",
	"saveToFile",
	"takeScreenshots",
	"thumbnail",
	"thumbnails",
	"screenshot",
	"screenshots",
	"mergeToFile",
	"concatenate",
	"concat"
], Lr = [
	"ffprobe",
	"availableFilters",
	"getAvailableFilters",
	"availableCodecs",
	"getAvailableCodecs",
	"availableEncoders",
	"getAvailableEncoders",
	"availableFormats",
	"getAvailableFormats"
], Rr = new Set(Fr), zr = new Set(Ir), Br = new Set(Lr);
function Vr(e) {
	return JSON.parse(JSON.stringify(e, (e, t) => {
		if ([
			"function",
			"symbol",
			"bigint"
		].includes(typeof t) || typeof t == "number" && !Number.isFinite(t)) throw Error("浏览器 FFmpeg 参数必须可序列化；请传入工作区文件路径");
		return t;
	}));
}
function Hr(e, t) {
	return Vr({
		method: e,
		args: t,
		undefinedArgs: t.flatMap((e, t) => e === void 0 ? [t] : [])
	});
}
function Ur(e) {
	let t = e;
	return Object.assign(Error(t.message || "FFmpeg 执行失败"), t);
}
async function Wr(e, t) {
	let n = await fetch("/api/ffmpeg/execute", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"x-toonflow-workspace": "1"
		},
		body: JSON.stringify(e),
		signal: t
	});
	if (!n.ok) throw Ur(await n.json());
	return n;
}
async function Gr(e, t) {
	t?.throwIfAborted();
	let n = await (await Wr({
		directory: e,
		requestId: crypto.randomUUID(),
		options: {},
		calls: [],
		operation: {
			method: "prepare",
			args: []
		}
	}, t)).json();
	if (n.code !== 200) throw Ur(n);
	function r(n, i = []) {
		let a = /* @__PURE__ */ new Map(), o;
		function s(e, t) {
			let n = [...a.get(e) ?? []];
			e === "error" && !n.length && queueMicrotask(() => {
				throw t[0];
			});
			for (let r of n) r.once && a.set(e, (a.get(e) ?? []).filter((e) => e !== r)), r.callback(...t);
		}
		function c(r, a) {
			if (o) throw Error("当前 FFmpeg 命令正在执行；并行处理请使用 clone()");
			let c = Vr({
				directory: e,
				requestId: crypto.randomUUID(),
				options: n,
				calls: i,
				operation: r
			}), l = o = new AbortController(), u = t ? AbortSignal.any([t, l.signal]) : l.signal, d = new AbortController(), f = !1, p = !1, m, h = () => {
				!p || f || m || (m = Wr({
					...c,
					options: {},
					calls: [],
					operation: {
						method: "cancel",
						args: []
					}
				}).then(() => {}).catch((e) => console.error("FFmpeg 取消请求失败", e)).finally(() => d.abort(u.reason)));
			};
			u.addEventListener("abort", h, { once: !0 }), (async () => {
				u.throwIfAborted();
				let e = await Wr(c, d.signal);
				if (p = !0, u.aborted && h(), !e.body || !e.headers.get("content-type")?.includes("text/event-stream")) throw Error("FFmpeg 响应不是事件流");
				let t = e.body.pipeThrough(new TextDecoderStream()).pipeThrough(new Se()).getReader();
				try {
					for (;;) {
						let { value: e, done: n } = await t.read();
						if (u.throwIfAborted(), n) break;
						if (!e.data) continue;
						let { event: r, args: i } = JSON.parse(e.data);
						if ([
							"error",
							"end",
							"result"
						].includes(r) && (f = !0, o = void 0), r === "error") {
							let e = Ur(i[0]);
							a ? a(e) : s("error", [e, ...i.slice(1)]);
						} else r === "result" ? a?.(null, i[0]) : s(r, i);
						if (f) break;
					}
					if (!f) throw Error("FFmpeg 连接已断开，未收到完成结果");
				} finally {
					await t.cancel().catch(() => {}), t.releaseLock();
				}
			})().catch(async (e) => {
				u.aborted && await m, o === l && (o = void 0), f ? queueMicrotask(() => {
					throw e;
				}) : a ? a(e) : s("error", [e]);
			}).finally(() => u.removeEventListener("abort", h));
		}
		let l = new Proxy({}, { get(e, t) {
			if ([
				"on",
				"once",
				"addListener"
			].includes(t)) return (e, n) => {
				if (typeof n != "function") throw Error("FFmpeg 事件监听器必须是函数");
				return a.set(e, [...a.get(e) ?? [], {
					callback: n,
					once: t === "once"
				}]), l;
			};
			if (["off", "removeListener"].includes(t)) return (e, t) => {
				let n = a.get(e) ?? [], r = n.findLastIndex((e) => e.callback === t);
				return r >= 0 && n.splice(r, 1), l;
			};
			if (t === "removeAllListeners") return (e) => (e ? a.delete(e) : a.clear(), l);
			if (t === "kill") return (e = "SIGKILL") => {
				if (!["SIGKILL", "SIGTERM"].includes(e)) throw Error("浏览器 FFmpeg 仅支持取消任务");
				return o?.abort(new DOMException("FFmpeg 任务已取消", "AbortError")), l;
			};
			if (["preset", "usingPreset"].includes(t)) return (e) => {
				if (typeof e != "function") throw Error("浏览器 FFmpeg 预设请使用本地函数");
				return e(l), l;
			};
			if (t === "clone") return () => r(Vr(n), [...Vr(i), {
				method: "clone",
				args: []
			}]);
			if (Br.has(t)) return (...e) => {
				let n = e.pop();
				if (typeof n != "function") throw Error("FFmpeg 查询需要回调函数");
				c(Hr(t, e), n);
			};
			if (zr.has(t) || Rr.has(t)) return (...e) => {
				let n = Hr(t, e);
				if (zr.has(t)) c(n);
				else {
					if (o) throw Error("FFmpeg 执行期间不能修改配置");
					i.push(n);
				}
				return t === "run" ? void 0 : l;
			};
		} });
		return l;
	}
	let i = ((e, t) => r(Vr(typeof e == "object" ? e : {
		...t,
		source: e
	})));
	for (let e of Lr) Object.assign(i, { [e]: (...t) => {
		let n = e === "ffprobe" ? i(t.shift()) : i();
		Reflect.apply(n[e], n, t);
	} });
	return i;
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/nodeFfmpeg.ts
function Kr() {
	let e = c("workspaceDirectory", void 0), t = new AbortController();
	return j(() => t.abort()), (n) => {
		if (!e) throw Error("当前画布未提供工作区目录");
		return Gr(e(), n ? AbortSignal.any([t.signal, n]) : t.signal);
	};
}
//#endregion
//#region ../toonflow-integration/packages/asr/src/index.ts
function qr() {
	if (typeof window > "u") return;
	let e = window;
	return e.SpeechRecognition ?? e.webkitSpeechRecognition;
}
function Jr() {
	return typeof qr() == "function";
}
function Yr() {
	if (!Jr() || typeof window.AudioContext != "function") return !1;
	let e = window.navigator.userAgent;
	if (/Android|iPhone|iPad|iPod|Mobile/i.test(e)) return !1;
	let t = e.match(/(?:Chrome|Chromium)\/(\d+)/)?.[1];
	return !!t && Number(t) >= 135;
}
function Xr(e = {}) {
	let t = qr();
	if (!t) throw new DOMException("当前浏览器或 WebView 不支持原生语音识别", "NotSupportedError");
	let n = new t(), r = "idle", i = !1;
	n.lang = e.lang ?? "zh-CN", n.continuous = e.continuous ?? !1, n.interimResults = e.interimResults ?? !0, n.maxAlternatives = 1;
	function a(t) {
		r = t, e.onStateChange?.(r);
	}
	return n.onstart = () => {
		r === "starting" && a("listening");
	}, n.onend = () => a("idle"), n.onerror = (t) => {
		i || e.onError?.({
			code: t.error,
			message: t.message || t.error
		});
	}, n.onresult = (t) => {
		if (i) return;
		let n = "", r = "";
		for (let e = 0; e < t.results.length; e++) {
			let i = t.results[e];
			i.isFinal ? n += i[0].transcript : r += i[0].transcript;
		}
		e.onResult?.({
			text: n + r,
			finalText: n,
			interimText: r
		});
	}, {
		get state() {
			return r;
		},
		start(e) {
			if (r !== "idle") throw new DOMException("语音识别尚未结束或实例已销毁", "InvalidStateError");
			if (e && !Yr()) throw new DOMException("当前浏览器或 WebView 不支持音频轨道识别", "NotSupportedError");
			if (e && (e.kind !== "audio" || e.readyState !== "live")) throw new DOMException("识别需要有效的音频轨道", "InvalidStateError");
			i = !1, e ? n.start(e) : n.start(), a("starting");
		},
		stop() {
			(r === "starting" || r === "listening") && (n.stop(), a("stopping"));
		},
		cancel() {
			r === "idle" || r === "destroyed" || i || (i = !0, n.abort(), a("stopping"));
		},
		destroy() {
			if (r === "destroyed") return;
			let t = r !== "idle";
			n.onstart = null, n.onend = null, n.onresult = null, n.onerror = null, r = "destroyed", t && n.abort(), e.onStateChange?.(r);
		}
	};
}
function Zr(e, t = {}) {
	return typeof e != "string" || !e.trim() ? Promise.reject(/* @__PURE__ */ TypeError("请提供有效的音频地址")) : t.signal?.aborted ? Promise.reject(new DOMException("音频转文字已取消", "AbortError")) : Yr() ? new Promise((n, r) => {
		let i, a, o, s, c, l, u = !1, d = !1, f = -1, p = "";
		function m(e) {
			if (!u) {
				u = !0, clearTimeout(l), t.signal?.removeEventListener("abort", h), window.removeEventListener("pagehide", h);
				try {
					c?.destroy();
				} catch {}
				i && (i.onended = null, i.onerror = null, i.onplaying = null, i.ontimeupdate = null, i.pause(), i.removeAttribute("src"), i.load()), o?.disconnect(), s?.disconnect(), s?.stream.getTracks().forEach((e) => e.stop()), a && a.state !== "closed" && a.close().catch(() => {}), e ? r(e) : n(p.trim());
			}
		}
		function h() {
			m(new DOMException("音频转文字已取消", "AbortError"));
		}
		function g(e, t = 3e4) {
			clearTimeout(l), l = setTimeout(() => m(Error(e)), t);
		}
		try {
			i = new Audio(), i.crossOrigin = "anonymous", i.preload = "auto", a = new AudioContext(), o = a.createMediaElementSource(i), s = a.createMediaStreamDestination(), o.connect(s);
			let n = s.stream.getAudioTracks()[0];
			if (!n) throw Error("无法创建音频识别轨道");
			c = Xr({
				lang: t.lang,
				continuous: !0,
				interimResults: !1,
				onResult: (e) => {
					p = e.finalText;
				},
				onError: (e) => {
					m(Error({
						network: "语音识别服务暂时连接不上，请稍后再试。原音频不受影响。",
						"not-allowed": "浏览器暂未允许本次语音识别，可以检查站点权限后再试。",
						"service-not-allowed": "当前浏览器暂时无法使用语音识别服务，可以稍后再试或换个浏览器。",
						"audio-capture": "暂时无法读取音频，请重新选择音频后再试。",
						"no-speech": "这段音频中没有识别到清晰的人声，可以换一段试试。",
						"language-not-supported": "当前浏览器的识别服务暂不支持所选语言，可以换个浏览器再试。",
						aborted: "本次识别已中断，可以重新试一次。"
					}[e.code] ?? "这次没能完成识别，请稍后再试。原音频不受影响。", { cause: e }));
				},
				onStateChange: (e) => {
					u || (e === "listening" && i.play().catch((e) => m(Error("音频暂时无法播放，请再点击一次“转文本”试试。", { cause: e }))), e === "idle" && (d ? p.trim() ? m() : m(/* @__PURE__ */ Error("这段音频中没有识别到文字，可以换一段人声清晰的音频试试。")) : m(/* @__PURE__ */ Error("这次识别提前结束了，可以重新试一次。原音频不受影响。"))));
				}
			}), i.onended = () => {
				if (!u) {
					d = !0, g("识别结果等得有点久，请稍后再试。原音频不受影响。", 15e3);
					try {
						c.stop();
					} catch (e) {
						m(e);
					}
				}
			}, i.onerror = () => m(Error("暂时无法读取这段音频，请检查文件是否能正常播放，或换一段音频再试。", { cause: i?.error })), i.onplaying = i.ontimeupdate = () => {
				u || d || i.currentTime <= f || (f = i.currentTime, g("音频读取等得有点久，请稍后再试。原音频不受影响。"));
			}, t.signal?.addEventListener("abort", h, { once: !0 }), window.addEventListener("pagehide", h, { once: !0 }), i.src = e, g("语音识别暂时没有响应，请稍后再试。原音频不受影响。"), a.resume().then(() => {
				u || c.start(n);
			}).catch(m);
		} catch (e) {
			m(e);
		}
	}) : Promise.reject(new DOMException("当前浏览器暂不支持音频转文本，可以换个浏览器再试。", "NotSupportedError"));
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/nodeAsr.ts
function Qr() {
	let e = Mt(), t = new AbortController();
	return j(() => t.abort()), { async transcribe(n, r = {}) {
		let i = r.signal ? AbortSignal.any([t.signal, r.signal]) : t.signal;
		if (i.throwIfAborted(), !Yr()) throw new DOMException("当前浏览器暂不支持音频转文本，可以换个浏览器再试。", "NotSupportedError");
		let a = await e.getWorkspaceFiles().read(n);
		if (i.throwIfAborted(), !a.byteLength || a.byteLength > 104857600) throw Error("音频不能为空且不能超过 100 MB");
		let o = URL.createObjectURL(new Blob([a]));
		try {
			return await Zr(o, {
				...r,
				signal: i
			});
		} finally {
			URL.revokeObjectURL(o);
		}
	} };
}
//#endregion
//#region ../toonflow-integration/packages/nodeScaffold/src/useNode.ts
function $r(e = {}) {
	let { id: t, node: n } = Re(), r = c("nodeDocument", void 0), i = c("nodeConfig", void 0), a = w(() => _(i?.(n.type ?? "") ?? {})), o = Ot(), { updateNodeInternals: s } = nt(), u = l()?.type, d = z(e.handles ?? structuredClone(u?.handles ?? [])), f = Object.fromEntries(Object.entries(n.data.outputs ?? {}).filter(([t, n]) => {
		let r = d.value.find((e) => e.type === "source" && e.id === t), i = e.outputs?.[t];
		return r && hr(n) && pr(n.dataType, r.dataType) && (!i || i.dataType === n.dataType);
	})), p = z({
		...e.outputs,
		...f
	}), m = w(() => ({
		previewReady: o.value,
		label: n.data.label ?? e.label,
		icon: e.icon ?? u?.icon,
		handles: d.value,
		outputs: p.value
	})), h = wr(), { getWorkspaceFiles: g, uploadFile: v, removeNodeFiles: y, useFileUrl: b } = Mt();
	return {
		id: t,
		node: n,
		config: a,
		previewReady: o,
		nodeProps: m,
		handles: d,
		outputs: p,
		nodeEvent: h,
		nodeTools: Nr,
		ai: ke({ onModelsChanged: e.onModelsChanged }),
		ffmpeg: Kr(),
		asr: Qr(),
		files: {
			getWorkspaceFiles: g,
			useFileUrl: b,
			uploadFile: (e) => v(t, e),
			removeNodeFiles: () => y(t)
		},
		updateNodeInternals: () => {
			r?.targets.has(t) || s([t]);
		}
	};
}
//#endregion
//#region media-desk/canvas/DocumentNode.vue?vue&type=script&setup=true&lang.ts
var ei = { class: "studioDocumentNode" }, ti = ["src", "alt"], ni = { key: 1 }, ri = /*#__PURE__*/ he(/* @__PURE__ */ D({
	inheritAttrs: !1,
	handles: [],
	__name: "DocumentNode",
	setup(e) {
		let { node: t, nodeProps: n } = $r({ label: "海报 / PPT" }), r = c("studioArtworkContext"), a = r.projectId, o = w(() => t.data.studioProjectId === a && t.data.studioDocumentId ? "/media-desk/v2/projects/" + encodeURIComponent(t.data.studioProjectId) + "/documents/" + encodeURIComponent(t.data.studioDocumentId) + "/frame?v=" + encodeURIComponent(t.data.studioRevision || 1) : t.data.studioPreview ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t.data.studioPreview) : ""), s = z(300);
		function l(e) {
			let t = e.currentTarget;
			t.naturalWidth && t.naturalHeight && (s.value = Math.min(300, 460 * t.naturalWidth / t.naturalHeight));
		}
		let u = w(() => t.data.studioProjectId === a && t.data.studioBoundNodeId === t.id);
		function d() {
			window.dispatchEvent(new CustomEvent("studio:open-document", { detail: {
				projectId: a,
				nodeId: t.id,
				flush: r.flush,
				canvasId: r.canvasId(),
				connectionId: r.connectionId,
				documentId: u.value ? t.data.studioDocumentId : void 0
			} }));
		}
		return Nr.register({
			name: "bindDocument",
			description: "关联项目中的海报或 PPT 文档及其预览。",
			parameters: cn({
				documentId: sn(),
				projectId: sn(),
				preview: sn(),
				pages: fn(),
				revision: fn()
			}),
			async execute(e) {
				return t.data.studioDocumentId = e.documentId, t.data.studioProjectId = e.projectId, t.data.studioPreview = e.preview, t.data.studioPages = e.pages, t.data.studioRevision = e.revision, {
					saved: !0,
					documentId: e.documentId
				};
			}
		}), (e, r) => (O(), R(f(kr), S(f(n), {
			class: "studioArtifactShell studioPosterShell",
			style: { "--poster-node-width": s.value + "px" },
			topVisible: f(t).selected,
			topWidth: "max-content"
		}), {
			top: M(() => [i(Hn, {
				nodeId: f(t).id,
				collection: "documents",
				documentId: f(t).data.studioDocumentId,
				bound: u.value,
				onEdit: d
			}, null, 8, [
				"nodeId",
				"documentId",
				"bound"
			])]),
			default: M(() => [g("div", ei, [o.value ? (O(), y("img", {
				key: 0,
				src: o.value,
				alt: f(t).data.label || "作品预览",
				draggable: "false",
				onLoad: l
			}, null, 40, ti)) : (O(), y("span", ni, "空白海报"))])]),
			_: 1
		}, 16, ["style", "topVisible"]));
	}
}), [["__scopeId", "data-v-62587aaa"]]), ii = { class: "memberTools nodrag nopan" }, ai = ["value"], oi = ["value"], si = { class: "caption" }, ci = ["src"], li = ["src"], ui = {
	key: 1,
	class: "media"
}, di = {
	key: 0,
	class: "empty"
}, fi = ["src", "alt"], pi = ["src", "aria-label"], mi = ["src", "aria-label"], hi = {
	key: 2,
	role: "alert",
	class: "empty"
}, gi = {
	key: 1,
	class: "empty"
}, _i = /*#__PURE__*/ he(/* @__PURE__ */ D({
	inheritAttrs: !1,
	handles: [],
	__name: "CompositionNode",
	setup(e) {
		let { node: n, nodeProps: r } = $r({ label: "创作作品" }), i = c("studioArtworkContext"), a = c("studioFindNode"), o = z(""), l = z(""), u = z(""), d = w(() => n.data.studioMembers || []), p = (e) => JSON.stringify([
			e.resourceId,
			e.versionId,
			e.role
		]);
		function m(e) {
			return e.sources?.find((e) => {
				if (e.canvasId !== i.canvasId()) return !1;
				let t = a(e.nodeId);
				return !t || t.hidden || t.id === n.id ? !1 : e.path ? Object.values(t.data.outputs || {}).some((t) => t?.value?.url === e.path) : t.data.studioRevision === e.revision ? e.documentId ? t.data.studioDocumentId === e.documentId : e.webDocumentId ? t.data.studioWebId === e.webDocumentId : !1 : !1;
			});
		}
		let h = w(() => d.value.find((e) => p(e) === o.value) || d.value.find((e) => !m(e) && [
			"video",
			"poster",
			"presentation",
			"web",
			"image",
			"audio"
		].includes(e.kind)) || d.value.find((e) => e.kind === "video") || d.value[0]), _ = w(() => h.value && m(h.value)), v = w(() => {
			let e = h.value;
			if (!e) return "";
			let t = [
				"poster",
				"presentation",
				"web"
			].includes(e.kind);
			return "/media-desk/v2/projects/" + encodeURIComponent(i.projectId) + "/resources/" + encodeURIComponent(e.resourceId) + "/versions/" + encodeURIComponent(e.versionId) + (t ? "/frame" : "/media");
		});
		s(v, () => {
			l.value = "", u.value = "";
		});
		async function x(e) {
			u.value = "";
			try {
				await i.focusNode(e.canvasId, e.nodeId);
			} catch (e) {
				u.value = e instanceof Error ? e.message : "暂时无法定位原件";
			}
		}
		function C(e, t = !1) {
			window.dispatchEvent(new CustomEvent(t ? "studio:edit-resource" : "studio:open-resource", { detail: {
				...e,
				projectId: i.projectId
			} }));
		}
		return (e, i) => (O(), R(f(kr), S(f(r), {
			topVisible: f(n).selected,
			class: "studioArtifactShell",
			topWidth: "max-content"
		}), B({
			default: M(() => [g("div", { class: t(["compositionPreview", { visual: h.value && [
				"image",
				"poster",
				"presentation",
				"video"
			].includes(h.value.kind) }]) }, [h.value ? (O(), y(A, { key: 0 }, [
				g("div", si, N(h.value.role) + " · " + N(h.value.versionId !== h.value.currentVersionId && h.value.currentVersionId ? "作品采用版本" : h.value.title), 1),
				_.value ? (O(), y("button", {
					key: 0,
					type: "button",
					class: "sourceLink nodrag nopan",
					onClick: i[5] ||= K((e) => x(_.value), ["stop"])
				}, [[
					"image",
					"poster",
					"presentation"
				].includes(h.value.kind) && l.value !== v.value ? (O(), y("img", {
					key: 0,
					src: v.value,
					alt: "",
					loading: "lazy",
					onError: i[3] ||= (e) => l.value = v.value
				}, null, 40, ci)) : h.value.kind === "video" && l.value !== v.value ? (O(), y("video", {
					key: 1,
					src: v.value + "#t=0.15",
					muted: "",
					playsinline: "",
					preload: "metadata",
					"aria-hidden": "true",
					onError: i[4] ||= (e) => l.value = v.value
				}, null, 40, li)) : W("v-if", !0), i[10] ||= g("span", null, "定位画布预览 ↗", -1)])) : (O(), y("div", ui, [l.value === v.value ? (O(), y("span", di, "此版本的预览暂不可用")) : h.value.kind === "web" ? (O(), R(Mn, {
					key: 1,
					preview: v.value,
					title: h.value.title,
					viewport: h.value.viewport
				}, null, 8, [
					"preview",
					"title",
					"viewport"
				])) : [
					"poster",
					"presentation",
					"image"
				].includes(h.value.kind) ? (O(), y("img", {
					key: 2,
					src: v.value,
					alt: h.value.title,
					draggable: "false",
					onError: i[6] ||= (e) => l.value = v.value
				}, null, 40, fi)) : h.value.kind === "video" ? (O(), y("video", {
					key: 3,
					class: "nodrag nopan",
					src: v.value,
					"aria-label": h.value.title,
					playsinline: "",
					controls: "",
					preload: "metadata",
					onError: i[7] ||= (e) => l.value = v.value
				}, null, 40, pi)) : h.value.kind === "audio" ? (O(), y("audio", {
					key: 4,
					class: "nodrag nopan",
					src: v.value,
					"aria-label": h.value.title,
					controls: "",
					preload: "none",
					onError: i[8] ||= (e) => l.value = v.value
				}, null, 40, mi)) : (O(), y("button", {
					key: 5,
					type: "button",
					class: "nodrag nopan",
					onClick: i[9] ||= K((e) => C(h.value), ["stop"])
				}, "查看" + N(h.value.role || "内容") + " ↗", 1))])),
				u.value ? (O(), y("span", hi, N(u.value), 1)) : W("v-if", !0)
			], 64)) : (O(), y("div", gi, "等待添加作品内容"))], 2)]),
			_: 2
		}, [h.value ? {
			name: "top",
			fn: M(() => [g("div", ii, [
				d.value.length > 1 ? (O(), y("select", {
					key: 0,
					value: p(h.value),
					"aria-label": "作品成员",
					onChange: i[0] ||= (e) => o.value = e.target.value
				}, [(O(!0), y(A, null, b(d.value, (e) => (O(), y("option", {
					key: p(e),
					value: p(e)
				}, N(e.role) + " · " + N(e.title), 9, oi))), 128))], 40, ai)) : W("v-if", !0),
				g("button", {
					type: "button",
					onClick: i[1] ||= K((e) => C(h.value), ["stop"])
				}, "查看采用版本"),
				g("button", {
					type: "button",
					onClick: i[2] ||= K((e) => C(h.value, !0), ["stop"])
				}, "打开原件")
			])]),
			key: "0"
		} : void 0]), 1040, ["topVisible"]));
	}
}), [["__scopeId", "data-v-2efa5f52"]]), vi = /* @__PURE__ */ D({
	inheritAttrs: !1,
	handles: [],
	__name: "WebNode",
	setup(e) {
		let { node: t, nodeProps: n } = $r({ label: "网页 / UI" }), r = c("studioArtworkContext"), a = r.projectId, o = w(() => pe(t.data.studioWebViewport) ? t.data.studioWebViewport : me), s = w(() => pe(t.data.studioPreviewViewport) ? t.data.studioPreviewViewport : void 0), l = w(() => s.value || o.value);
		function u(e) {
			e ? t.data.studioPreviewViewport = e : delete t.data.studioPreviewViewport;
		}
		let d = w(() => {
			let e = t.data;
			if (e.studioWebId && e.studioProjectId === a) return "/media-desk/v2/projects/" + encodeURIComponent(e.studioProjectId) + "/web-documents/" + encodeURIComponent(e.studioWebId) + "/frame?v=" + encodeURIComponent(e.studioRevision || 1);
		}), p = w(() => t.data.studioProjectId === a && t.data.studioBoundNodeId === t.id);
		function m() {
			window.dispatchEvent(new CustomEvent("studio:open-web", { detail: {
				projectId: a,
				nodeId: t.id,
				viewport: l.value,
				flush: r.flush,
				canvasId: r.canvasId(),
				connectionId: r.connectionId,
				documentId: p.value ? t.data.studioWebId : void 0
			} }));
		}
		return (e, r) => (O(), R(f(kr), S(f(n), {
			class: "studioArtifactShell studioWebShell",
			style: { "--web-node-width": Math.min(360, 460 * l.value.width / l.value.height) + "px" },
			topVisible: f(t).selected,
			topWidth: "max-content"
		}), {
			top: M(() => [i(Hn, {
				nodeId: f(t).id,
				collection: "web-documents",
				documentId: f(t).data.studioWebId,
				bound: p.value,
				onEdit: m
			}, {
				default: M(() => [i(Ln, {
					"model-value": s.value,
					natural: o.value,
					"onUpdate:modelValue": u
				}, null, 8, ["model-value", "natural"])]),
				_: 1
			}, 8, [
				"nodeId",
				"documentId",
				"bound"
			])]),
			default: M(() => [i(Mn, {
				preview: d.value,
				title: f(t).data.label,
				viewport: l.value
			}, null, 8, [
				"preview",
				"title",
				"viewport"
			])]),
			_: 1
		}, 16, ["style", "topVisible"]));
	}
});
//#endregion
//#region media-desk/canvas/flow-workflows.ts
function yi(e, t) {
	let n = new Map(e.map((e) => [e.id, e])), r = e.filter((e) => !e.parentNode && !e.hidden && e.type !== "canvasGroup"), i = new Map(r.map((e) => [e.id, /* @__PURE__ */ new Set()])), a = (e) => {
		let t = /* @__PURE__ */ new Set(), r = n.get(e);
		for (; r?.parentNode && !t.has(r.id);) t.add(r.id), r = n.get(r.parentNode);
		return r && !r.parentNode ? r.id : void 0;
	};
	for (let e of t) {
		let t = a(e.source), n = a(e.target);
		t && n && t !== n && i.has(t) && i.has(n) && (i.get(t).add(n), i.get(n).add(t));
	}
	let o = /* @__PURE__ */ new Set(), s = [];
	for (let e of r) {
		if (o.has(e.id)) continue;
		let t = [e.id];
		o.add(e.id);
		for (let e = 0; e < t.length; e++) for (let n of i.get(t[e]) || []) o.has(n) || (o.add(n), t.push(n));
		let r = t.map((e) => n.get(e));
		r.length > 1 && s.push(r);
	}
	return s;
}
//#endregion
//#region ../toonflow-integration/node_modules/.bun/@dagrejs+dagre@3.1.1/node_modules/@dagrejs/dagre/dist/dagre.esm.js
var bi = Object.defineProperty, xi = (e, t, n) => t in e ? bi(e, t, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: n
}) : e[t] = n, Si = (e, t) => {
	for (var n in t) bi(e, n, {
		get: t[n],
		enumerable: !0
	});
}, Ci = (e, t, n) => xi(e, typeof t == "symbol" ? t : t + "", n), wi = {};
Si(wi, {
	Graph: () => la,
	alg: () => Li
});
var Ti = Object.defineProperty, Ei = (e, t) => {
	for (var n in t) Ti(e, n, {
		get: t[n],
		enumerable: !0
	});
}, Di = class {
	constructor(e) {
		this._isDirected = !0, this._isMultigraph = !1, this._isCompound = !1, this._nodes = {}, this._in = {}, this._preds = {}, this._out = {}, this._sucs = {}, this._edgeObjs = {}, this._edgeLabels = {}, this._nodeCount = 0, this._edgeCount = 0, this._defaultNodeLabelFn = () => {}, this._defaultEdgeLabelFn = () => {}, e && (this._isDirected = "directed" in e ? e.directed : !0, this._isMultigraph = "multigraph" in e && e.multigraph, this._isCompound = "compound" in e && e.compound), this._isCompound && (this._parent = {}, this._children = {}, this._children["\0"] = {});
	}
	isDirected() {
		return this._isDirected;
	}
	isMultigraph() {
		return this._isMultigraph;
	}
	isCompound() {
		return this._isCompound;
	}
	setGraph(e) {
		return this._label = e, this;
	}
	graph() {
		return this._label;
	}
	setDefaultNodeLabel(e) {
		return this._defaultNodeLabelFn = typeof e == "function" ? e : () => e, this;
	}
	nodeCount() {
		return this._nodeCount;
	}
	nodes() {
		return Object.keys(this._nodes);
	}
	sources() {
		return this.nodes().filter((e) => Object.keys(this._in[e]).length === 0);
	}
	sinks() {
		return this.nodes().filter((e) => Object.keys(this._out[e]).length === 0);
	}
	setNodes(e, t) {
		return e.forEach((e) => {
			t === void 0 ? this.setNode(e) : this.setNode(e, t);
		}), this;
	}
	setNode(e, t) {
		return e in this._nodes ? (arguments.length > 1 && (this._nodes[e] = t), this) : (this._nodes[e] = arguments.length > 1 ? t : this._defaultNodeLabelFn(e), this._isCompound && (this._parent[e] = "\0", this._children[e] = {}, this._children["\0"][e] = !0), this._in[e] = {}, this._preds[e] = {}, this._out[e] = {}, this._sucs[e] = {}, ++this._nodeCount, this);
	}
	node(e) {
		return this._nodes[e];
	}
	hasNode(e) {
		return e in this._nodes;
	}
	removeNode(e) {
		if (e in this._nodes) {
			let t = (e) => this.removeEdge(this._edgeObjs[e]);
			delete this._nodes[e], this._isCompound && (this._removeFromParentsChildList(e), delete this._parent[e], this.children(e).forEach((e) => {
				this.setParent(e);
			}), delete this._children[e]), Object.keys(this._in[e]).forEach(t), delete this._in[e], delete this._preds[e], Object.keys(this._out[e]).forEach(t), delete this._out[e], delete this._sucs[e], --this._nodeCount;
		}
		return this;
	}
	setParent(e, t) {
		if (!this._isCompound) throw Error("Cannot set parent in a non-compound graph");
		if (t === void 0) t = "\0";
		else {
			t += "";
			for (let n = t; n !== void 0; n = this.parent(n)) if (n === e) throw Error("Setting " + t + " as parent of " + e + " would create a cycle");
			this.setNode(t);
		}
		return this.setNode(e), this._removeFromParentsChildList(e), this._parent[e] = t, this._children[t][e] = !0, this;
	}
	parent(e) {
		if (this._isCompound) {
			let t = this._parent[e];
			if (t !== "\0") return t;
		}
	}
	children(e = "\0") {
		if (this._isCompound) {
			let t = this._children[e];
			if (t) return Object.keys(t);
		} else {
			if (e === "\0") return this.nodes();
			if (this.hasNode(e)) return [];
		}
		return [];
	}
	predecessors(e) {
		let t = this._preds[e];
		if (t) return Object.keys(t);
	}
	successors(e) {
		let t = this._sucs[e];
		if (t) return Object.keys(t);
	}
	neighbors(e) {
		let t = this.predecessors(e);
		if (t) {
			let n = new Set(t), r = this.successors(e);
			if (r) for (let e of r) n.add(e);
			return Array.from(n.values());
		}
	}
	isLeaf(e) {
		let t;
		return t = this.isDirected() ? this.successors(e) : this.neighbors(e), (t?.length ?? 0) === 0;
	}
	filterNodes(e) {
		let t = new this.constructor({
			directed: this._isDirected,
			multigraph: this._isMultigraph,
			compound: this._isCompound
		});
		t.setGraph(this.graph()), Object.entries(this._nodes).forEach(([n, r]) => {
			e(n) && t.setNode(n, r);
		}), Object.values(this._edgeObjs).forEach((e) => {
			t.hasNode(e.v) && t.hasNode(e.w) && t.setEdge(e, this.edge(e));
		});
		let n = {}, r = (e) => {
			let i = this.parent(e);
			return !i || t.hasNode(i) ? (n[e] = i, i) : i in n ? n[i] : r(i);
		};
		return this._isCompound && t.nodes().forEach((e) => t.setParent(e, r(e))), t;
	}
	setDefaultEdgeLabel(e) {
		return this._defaultEdgeLabelFn = typeof e == "function" ? e : () => e, this;
	}
	edgeCount() {
		return this._edgeCount;
	}
	edges() {
		return Object.values(this._edgeObjs);
	}
	setPath(e, t) {
		return e.reduce((e, n) => (t === void 0 ? this.setEdge(e, n) : this.setEdge(e, n, t), n)), this;
	}
	setEdge(e, t, n, r) {
		let i, a, o, s, c = !1;
		typeof e == "object" && e && "v" in e ? (i = e.v, a = e.w, o = e.name, arguments.length === 2 && (s = t, c = !0)) : (i = e, a = t, o = r, arguments.length > 2 && (s = n, c = !0)), i = "" + i, a = "" + a, o !== void 0 && (o = "" + o);
		let l = Ai(this._isDirected, i, a, o);
		if (l in this._edgeLabels) return c && (this._edgeLabels[l] = s), this;
		if (o !== void 0 && !this._isMultigraph) throw Error("Cannot set a named edge when isMultigraph = false");
		this.setNode(i), this.setNode(a), this._edgeLabels[l] = c ? s : this._defaultEdgeLabelFn(i, a, o);
		let u = ji(this._isDirected, i, a, o);
		return i = u.v, a = u.w, Object.freeze(u), this._edgeObjs[l] = u, Oi(this._preds[a], i), Oi(this._sucs[i], a), this._in[a][l] = u, this._out[i][l] = u, this._edgeCount++, this;
	}
	edge(e, t, n) {
		let r = arguments.length === 1 ? Mi(this._isDirected, e) : Ai(this._isDirected, e, t, n);
		return this._edgeLabels[r];
	}
	edgeAsObj(e, t, n) {
		let r = arguments.length === 1 ? this.edge(e) : this.edge(e, t, n);
		return typeof r != "object" || !r ? { label: r } : r;
	}
	hasEdge(e, t, n) {
		return (arguments.length === 1 ? Mi(this._isDirected, e) : Ai(this._isDirected, e, t, n)) in this._edgeLabels;
	}
	removeEdge(e, t, n) {
		let r = arguments.length === 1 ? Mi(this._isDirected, e) : Ai(this._isDirected, e, t, n), i = this._edgeObjs[r];
		if (i) {
			let e = i.v, t = i.w;
			delete this._edgeLabels[r], delete this._edgeObjs[r], ki(this._preds[t], e), ki(this._sucs[e], t), delete this._in[t][r], delete this._out[e][r], this._edgeCount--;
		}
		return this;
	}
	inEdges(e, t) {
		return this.isDirected() ? this.filterEdges(this._in[e], e, t) : this.nodeEdges(e, t);
	}
	outEdges(e, t) {
		return this.isDirected() ? this.filterEdges(this._out[e], e, t) : this.nodeEdges(e, t);
	}
	nodeEdges(e, t) {
		if (e in this._nodes) return this.filterEdges({
			...this._in[e],
			...this._out[e]
		}, e, t);
	}
	_removeFromParentsChildList(e) {
		delete this._children[this._parent[e]][e];
	}
	filterEdges(e, t, n) {
		if (!e) return;
		let r = Object.values(e);
		return n ? r.filter((e) => e.v === t && e.w === n || e.v === n && e.w === t) : r;
	}
};
function Oi(e, t) {
	e[t] ? e[t]++ : e[t] = 1;
}
function ki(e, t) {
	e[t] !== void 0 && !--e[t] && delete e[t];
}
function Ai(e, t, n, r) {
	let i = "" + t, a = "" + n;
	if (!e && i > a) {
		let e = i;
		i = a, a = e;
	}
	return i + "" + a + "" + (r === void 0 ? "\0" : r);
}
function ji(e, t, n, r) {
	let i = "" + t, a = "" + n;
	if (!e && i > a) {
		let e = i;
		i = a, a = e;
	}
	let o = {
		v: i,
		w: a
	};
	return r && (o.name = r), o;
}
function Mi(e, t) {
	return Ai(e, t.v, t.w, t.name);
}
Ei({}, {
	read: () => Ii,
	write: () => Ni
});
function Ni(e) {
	let t = {
		options: {
			directed: e.isDirected(),
			multigraph: e.isMultigraph(),
			compound: e.isCompound()
		},
		nodes: Pi(e),
		edges: Fi(e)
	}, n = e.graph();
	return n !== void 0 && (t.value = structuredClone(n)), t;
}
function Pi(e) {
	return e.nodes().map((t) => {
		let n = e.node(t), r = e.parent(t), i = { v: t };
		return n !== void 0 && (i.value = n), r !== void 0 && (i.parent = r), i;
	});
}
function Fi(e) {
	return e.edges().map((t) => {
		let n = e.edge(t), r = {
			v: t.v,
			w: t.w
		};
		return t.name !== void 0 && (r.name = t.name), n !== void 0 && (r.value = n), r;
	});
}
function Ii(e) {
	let t = new Di(e.options);
	return e.value !== void 0 && t.setGraph(e.value), e.nodes.forEach((e) => {
		t.setNode(e.v, e.value), e.parent && t.setParent(e.v, e.parent);
	}), e.edges.forEach((e) => {
		t.setEdge({
			v: e.v,
			w: e.w,
			name: e.name
		}, e.value);
	}), t;
}
var Li = {};
Ei(Li, {
	CycleException: () => Qi,
	bellmanFord: () => zi,
	components: () => Vi,
	dijkstra: () => Wi,
	dijkstraAll: () => Ki,
	findCycles: () => Ji,
	floydWarshall: () => Xi,
	isAcyclic: () => ea,
	postorder: () => ia,
	preorder: () => aa,
	prim: () => oa,
	shortestPaths: () => sa,
	tarjan: () => qi,
	topsort: () => $i
});
var Ri = () => 1;
function zi(e, t, n, r) {
	return Bi(e, String(t), n || Ri, r || function(t) {
		return e.outEdges(t) ?? [];
	});
}
function Bi(e, t, n, r) {
	let i = {}, a, o = 0, s = e.nodes(), c = function(e) {
		let t = i[e.v], r = i[e.w];
		if (!t || !r) return;
		let o = n(e);
		t.distance + o < r.distance && (i[e.w] = {
			distance: t.distance + o,
			predecessor: e.v
		}, a = !0);
	}, l = function() {
		s.forEach(function(e) {
			r(e).forEach(function(t) {
				let n = t.v === e ? t.v : t.w, r = n === t.v ? t.w : t.v;
				c({
					v: n,
					w: r
				});
			});
		});
	};
	s.forEach(function(e) {
		i[e] = {
			distance: e === t ? 0 : Infinity,
			predecessor: ""
		};
	});
	let u = s.length;
	for (let e = 1; e < u && (a = !1, o++, l(), a); e++);
	if (o === u - 1 && (a = !1, l(), a)) throw Error("The graph contains a negative weight cycle");
	return i;
}
function Vi(e) {
	let t = {}, n = [], r;
	function i(n) {
		var a, o;
		n in t || (t[n] = !0, r.push(n), (a = e.successors(n)) == null || a.forEach(i), (o = e.predecessors(n)) == null || o.forEach(i));
	}
	return e.nodes().forEach(function(e) {
		r = [], i(e), r.length && n.push(r);
	}), n;
}
var Hi = class {
	constructor() {
		this._arr = [], this._keyIndices = {};
	}
	size() {
		return this._arr.length;
	}
	keys() {
		return this._arr.map((e) => e.key);
	}
	has(e) {
		return e in this._keyIndices;
	}
	priority(e) {
		let t = this._keyIndices[e];
		if (t !== void 0) return this._arr[t].priority;
	}
	min() {
		if (this.size() === 0) throw Error("Queue underflow");
		return this._arr[0].key;
	}
	add(e, t) {
		let n = this._keyIndices, r = String(e);
		if (!(r in n)) {
			let e = this._arr, i = e.length;
			return n[r] = i, e.push({
				key: r,
				priority: t
			}), this._decrease(i), !0;
		}
		return !1;
	}
	removeMin() {
		if (this.size() === 0) throw Error("Queue underflow");
		this._swap(0, this._arr.length - 1);
		let e = this._arr.pop();
		return delete this._keyIndices[e.key], this._heapify(0), e.key;
	}
	decrease(e, t) {
		let n = this._keyIndices[e];
		if (n === void 0) throw Error(`Key not found: ${e}`);
		let r = this._arr[n].priority;
		if (t > r) throw Error(`New priority is greater than current priority. Key: ${e} Old: ${r} New: ${t}`);
		this._arr[n].priority = t, this._decrease(n);
	}
	_heapify(e) {
		let t = this._arr, n = 2 * e, r = n + 1, i = e;
		n < t.length && (i = t[n].priority < t[i].priority ? n : i, r < t.length && (i = t[r].priority < t[i].priority ? r : i), i !== e && (this._swap(e, i), this._heapify(i)));
	}
	_decrease(e) {
		let t = this._arr, n = t[e].priority, r;
		for (; e !== 0 && (r = e >> 1, !(t[r].priority < n));) this._swap(e, r), e = r;
	}
	_swap(e, t) {
		let n = this._arr, r = this._keyIndices, i = n[e], a = n[t];
		n[e] = a, n[t] = i, r[a.key] = e, r[i.key] = t;
	}
}, Ui = () => 1;
function Wi(e, t, n, r) {
	return Gi(e, String(t), n || Ui, r || function(t) {
		return e.outEdges(t) ?? [];
	});
}
function Gi(e, t, n, r) {
	let i = {}, a = new Hi(), o, s, c = function(e) {
		let t = e.v === o ? e.w : e.v, r = i[t];
		if (!r) return;
		let c = n(e), l = s.distance + c;
		if (c < 0) throw Error("dijkstra does not allow negative edge weights. Bad edge: " + e + " Weight: " + c);
		l < r.distance && (r.distance = l, r.predecessor = o, a.decrease(t, l));
	};
	for (e.nodes().forEach(function(e) {
		let n = e === t ? 0 : Infinity;
		i[e] = {
			distance: n,
			predecessor: ""
		}, a.add(e, n);
	}); a.size() > 0;) {
		o = a.removeMin();
		let e = i[o];
		if (!e || e.distance === Infinity) break;
		s = e, r(o).forEach(c);
	}
	return i;
}
function Ki(e, t, n) {
	return e.nodes().reduce(function(r, i) {
		return r[i] = Wi(e, i, t, n), r;
	}, {});
}
function qi(e) {
	let t = 0, n = [], r = {}, i = [];
	function a(o) {
		var s;
		let c = r[o] = {
			onStack: !0,
			lowlink: t,
			index: t++
		};
		if (n.push(o), (s = e.successors(o)) == null || s.forEach(function(e) {
			if (e in r) {
				let t = r[e];
				t != null && t.onStack && (c.lowlink = Math.min(c.lowlink, t.index));
			} else {
				a(e);
				let t = r[e];
				t && (c.lowlink = Math.min(c.lowlink, t.lowlink));
			}
		}), c.lowlink === c.index) {
			let e = [], t;
			do {
				t = n.pop();
				let i = r[t];
				i && (i.onStack = !1), e.push(t);
			} while (o !== t);
			i.push(e);
		}
	}
	return e.nodes().forEach(function(e) {
		e in r || a(e);
	}), i;
}
function Ji(e) {
	return qi(e).filter(function(t) {
		let n = t[0];
		return n ? t.length > 1 || t.length === 1 && (e.outEdges(n, n) ?? []).length > 0 : !1;
	});
}
var Yi = () => 1;
function Xi(e, t, n) {
	return Zi(e, t || Yi, n || function(t) {
		return e.outEdges(t) ?? [];
	});
}
function Zi(e, t, n) {
	let r = {}, i = e.nodes();
	return i.forEach(function(e) {
		let a = {};
		r[e] = a, a[e] = {
			distance: 0,
			predecessor: ""
		}, i.forEach(function(t) {
			e !== t && (a[t] = {
				distance: Infinity,
				predecessor: ""
			});
		}), n(e).forEach(function(n) {
			let r = n.v === e ? n.w : n.v, i = t(n);
			a[r] = {
				distance: i,
				predecessor: e
			};
		});
	}), i.forEach(function(e) {
		let t = r[e];
		t && i.forEach(function(n) {
			let a = r[n];
			a && i.forEach(function(n) {
				let r = a[e], i = t[n], o = a[n];
				if (r && i && o) {
					let e = r.distance + i.distance;
					e < o.distance && (o.distance = e, o.predecessor = i.predecessor);
				}
			});
		});
	}), r;
}
var Qi = class extends Error {
	constructor(e) {
		super(e), this.name = "CycleException";
	}
};
function $i(e) {
	let t = {}, n = {}, r = [];
	function i(a) {
		var o;
		if (a in n) throw new Qi();
		a in t || (n[a] = !0, t[a] = !0, (o = e.predecessors(a)) == null || o.forEach(i), delete n[a], r.push(a));
	}
	if (e.sinks().forEach(i), Object.keys(t).length !== e.nodeCount()) throw new Qi();
	return r;
}
function ea(e) {
	try {
		$i(e);
	} catch (e) {
		if (e instanceof Qi) return !1;
		throw e;
	}
	return !0;
}
function ta(e, t, n, r, i) {
	Array.isArray(t) || (t = [t]);
	let a = ((t) => (e.isDirected() ? e.successors(t) : e.neighbors(t)) ?? []), o = {};
	return t.forEach(function(t) {
		if (!e.hasNode(t)) throw Error("Graph does not have node: " + t);
		i = na(e, t, n === "post", o, a, r, i);
	}), i;
}
function na(e, t, n, r, i, a, o) {
	return t in r || (r[t] = !0, n || (o = a(o, t)), i(t).forEach(function(t) {
		o = na(e, t, n, r, i, a, o);
	}), n && (o = a(o, t))), o;
}
function ra(e, t, n) {
	return ta(e, t, n, function(e, t) {
		return e.push(t), e;
	}, []);
}
function ia(e, t) {
	return ra(e, t, "post");
}
function aa(e, t) {
	return ra(e, t, "pre");
}
function oa(e, t) {
	var n;
	let r = new Di(), i = {}, a = new Hi(), o;
	function s(e) {
		let n = e.v === o ? e.w : e.v, r = a.priority(n);
		if (r !== void 0) {
			let s = t(e);
			s < r && (i[n] = o, a.decrease(n, s));
		}
	}
	if (e.nodeCount() === 0) return r;
	e.nodes().forEach(function(e) {
		a.add(e, Infinity), r.setNode(e);
	});
	let c = e.nodes()[0];
	c !== void 0 && a.decrease(c, 0);
	let l = !1;
	for (; a.size() > 0;) {
		if (o = a.removeMin(), o in i) r.setEdge(o, i[o]);
		else {
			if (l) throw Error("Input graph is not connected: " + e);
			l = !0;
		}
		(n = e.nodeEdges(o)) == null || n.forEach(s);
	}
	return r;
}
function sa(e, t, n, r) {
	return ca(e, t, n, r ?? ((t) => e.outEdges(t) ?? []));
}
function ca(e, t, n, r) {
	if (n === void 0) return Wi(e, t, n, r);
	let i = !1, a = e.nodes();
	for (let o = 0; o < a.length; o++) {
		let s = a[o];
		if (s === void 0) continue;
		let c = r(s);
		for (let e = 0; e < c.length; e++) {
			let t = c[e];
			if (!t) continue;
			let r = t.v === s ? t.v : t.w;
			n({
				v: r,
				w: r === t.v ? t.w : t.v
			}) < 0 && (i = !0);
		}
		if (i) return zi(e, t, n, r);
	}
	return Wi(e, t, n, r);
}
var la = Di;
function ua(e, t, n, r) {
	let i = r;
	for (; e.hasNode(i);) i = Ta(r);
	return n.dummy = t, e.setNode(i, n), i;
}
function da(e) {
	let t = new la().setGraph(e.graph());
	return e.nodes().forEach((n) => t.setNode(n, e.node(n))), e.edges().forEach((n) => {
		let r = t.edge(n.v, n.w) || {
			weight: 0,
			minlen: 1
		}, i = e.edge(n);
		t.setEdge(n.v, n.w, {
			weight: r.weight + i.weight,
			minlen: Math.max(r.minlen, i.minlen)
		});
	}), t;
}
function fa(e) {
	let t = new la({ multigraph: e.isMultigraph() }).setGraph(e.graph());
	return e.nodes().forEach((n) => {
		e.children(n).length || t.setNode(n, e.node(n));
	}), e.edges().forEach((n) => {
		t.setEdge(n, e.edge(n));
	}), t;
}
function pa(e, t) {
	let n = e.x, r = e.y, i = t.x - n, a = t.y - r, o = e.width / 2, s = e.height / 2;
	if (!i && !a) throw Error("Not possible to find intersection inside of the rectangle");
	let c, l;
	return Math.abs(a) * o > Math.abs(i) * s ? (a < 0 && (s = -s), c = s * i / a, l = s) : (i < 0 && (o = -o), c = o, l = o * a / i), {
		x: n + c,
		y: r + l
	};
}
function ma(e) {
	let t = Ea(xa(e) + 1).map(() => []);
	return e.nodes().forEach((n) => {
		let r = e.node(n), i = r.rank;
		i !== void 0 && (t[i] || (t[i] = []), t[i][r.order] = n);
	}), t;
}
function ha(e) {
	let t = e.nodes().map((t) => {
		let n = e.node(t).rank;
		return n === void 0 ? Number.MAX_VALUE : n;
	}), n = ba(Math.min, t);
	e.nodes().forEach((t) => {
		let r = e.node(t);
		Object.hasOwn(r, "rank") && (r.rank -= n);
	});
}
function ga(e) {
	let t = e.nodes().map((t) => e.node(t).rank).filter((e) => e !== void 0), n = ba(Math.min, t), r = [];
	e.nodes().forEach((t) => {
		let i = e.node(t).rank - n;
		r[i] || (r[i] = []), r[i].push(t);
	});
	let i = 0, a = e.graph().nodeRankFactor;
	Array.from(r).forEach((t, n) => {
		t === void 0 && n % a !== 0 ? --i : t !== void 0 && i && t.forEach((t) => e.node(t).rank += i);
	});
}
function _a(e, t, n, r) {
	let i = {
		width: 0,
		height: 0
	};
	return arguments.length >= 4 && (i.rank = n, i.order = r), ua(e, "border", i, t);
}
function va(e, t = ya) {
	let n = [];
	for (let r = 0; r < e.length; r += t) {
		let i = e.slice(r, r + t);
		n.push(i);
	}
	return n;
}
var ya = 65535;
function ba(e, t) {
	return t.length > ya ? e(...va(t).map((t) => e(...t))) : e(...t);
}
function xa(e) {
	let t = e.nodes().map((t) => {
		let n = e.node(t).rank;
		return n === void 0 ? Number.MIN_VALUE : n;
	});
	return ba(Math.max, t);
}
function Sa(e, t) {
	let n = {
		lhs: [],
		rhs: []
	};
	return e.forEach((e) => {
		t(e) ? n.lhs.push(e) : n.rhs.push(e);
	}), n;
}
function Ca(e, t) {
	return t();
}
var wa = 0;
function Ta(e) {
	return e + ("" + ++wa);
}
function Ea(e, t, n = 1) {
	t ?? (t = e, e = 0);
	let r = (e) => e < t;
	n < 0 && (r = (e) => t < e);
	let i = [];
	for (let t = e; r(t); t += n) i.push(t);
	return i;
}
function Da(e, t) {
	let n = {};
	for (let r of t) e[r] !== void 0 && (n[r] = e[r]);
	return n;
}
function Oa(e, t) {
	let n;
	return n = typeof t == "string" ? (e) => e[t] : t, Object.entries(e).reduce((e, [t, r]) => (e[t] = n(r, t), e), {});
}
function ka(e, t) {
	return e.reduce((e, n, r) => (e[n] = t[r], e), {});
}
var Aa = "\0";
function ja(e, t, n) {
	if (!(e && t && n && t.dummy === "edge" && n.dummy === "edge" && t.edgeObj && n.edgeObj && e[t.edgeObj.v] && e[n.edgeObj.v] && e[t.edgeObj.w] && e[n.edgeObj.w])) return 0;
	let r = !0;
	t.edgeObj.w === n.edgeObj.w && (r = !1);
	let i = r ? e[t.edgeObj.v]?.rank ?? NaN : e[t.edgeObj.w]?.rank ?? NaN, a = Object.entries(e).find((e) => e[1].edgeObj?.v === t.edgeObj.v && e[1].edgeObj?.w === t.edgeObj.w && e[1].rank === i), o = Object.entries(e).find((e) => e[1].edgeObj?.v === n.edgeObj.v && e[1].edgeObj?.w === n.edgeObj.w && e[1].rank === i);
	if (!a || !o) return 0;
	let s = a[1].order ?? NaN, c = o[1].order ?? NaN;
	return isNaN(s - c) ? 0 : s - c;
}
var Ma = class {
	constructor() {
		Ci(this, "_sentinel");
		let e = {};
		e._next = e._prev = e, this._sentinel = e;
	}
	dequeue() {
		let e = this._sentinel, t = e._prev;
		if (t !== e) return Na(t), t;
	}
	enqueue(e) {
		let t = this._sentinel;
		e._prev && e._next && Na(e), e._next = t._next, t._next._prev = e, t._next = e, e._prev = t;
	}
	toString() {
		let e = [], t = this._sentinel, n = t._prev;
		for (; n !== t;) e.push(JSON.stringify(n, Pa)), n = n._prev;
		return "[" + e.join(", ") + "]";
	}
};
function Na(e) {
	e._prev._next = e._next, e._next._prev = e._prev, delete e._next, delete e._prev;
}
function Pa(e, t) {
	if (e !== "_next" && e !== "_prev") return t;
}
var Fa = Ma, Ia = () => 1;
function La(e, t) {
	if (e.nodeCount() <= 1) return [];
	let n = Ba(e, t || Ia);
	return Ra(n.graph, n.buckets, n.zeroIdx).flatMap((t) => e.outEdges(t.v, t.w) || []);
}
function Ra(e, t, n) {
	let r = [], i = t[t.length - 1], a = t[0], o;
	for (; e.nodeCount();) {
		for (; o = a.dequeue();) za(e, t, n, o);
		for (; o = i.dequeue();) za(e, t, n, o);
		if (e.nodeCount()) {
			for (let i = t.length - 2; i > 0; --i) if (o = t[i]?.dequeue(), o) {
				r = r.concat(za(e, t, n, o, !0) || []);
				break;
			}
		}
	}
	return r;
}
function za(e, t, n, r, i) {
	let a = [], o = i ? a : void 0;
	return (e.inEdges(r.v) || []).forEach((r) => {
		let o = e.edge(r), s = e.node(r.v);
		i && a.push({
			v: r.v,
			w: r.w
		}), s.out -= o, Va(t, n, s);
	}), (e.outEdges(r.v) || []).forEach((r) => {
		let i = e.edge(r), a = r.w, o = e.node(a);
		o.in -= i, Va(t, n, o);
	}), e.removeNode(r.v), o;
}
function Ba(e, t) {
	let n = new la(), r = 0, i = 0;
	e.nodes().forEach((e) => {
		n.setNode(e, {
			v: e,
			in: 0,
			out: 0
		});
	}), e.edges().forEach((e) => {
		let a = n.edge(e.v, e.w) || 0, o = t(e), s = a + o;
		n.setEdge(e.v, e.w, s);
		let c = n.node(e.v), l = n.node(e.w);
		i = Math.max(i, c.out += o), r = Math.max(r, l.in += o);
	});
	let a = Ha(i + r + 3).map(() => new Fa()), o = r + 1;
	return n.nodes().forEach((e) => {
		Va(a, o, n.node(e));
	}), {
		graph: n,
		buckets: a,
		zeroIdx: o
	};
}
function Va(e, t, n) {
	var r, i, a;
	n.out ? n.in ? (a = e[n.out - n.in + t]) == null || a.enqueue(n) : (i = e[e.length - 1]) == null || i.enqueue(n) : (r = e[0]) == null || r.enqueue(n);
}
function Ha(e) {
	let t = [];
	for (let n = 0; n < e; n++) t.push(n);
	return t;
}
function Ua(e, t) {
	(e.graph().acyclicer === "greedy" ? La(e, n(e)) : Wa(e, t ?? null)).forEach((t) => {
		let n = e.edge(t);
		e.removeEdge(t), n.forwardName = t.name, n.reversed = !0, e.setEdge(t.w, t.v, n, Ta("rev"));
	});
	function n(e) {
		return (t) => e.edge(t).weight;
	}
}
function Wa(e, t) {
	let n = [], r = {}, i = {};
	function a(t) {
		Object.hasOwn(i, t) || (i[t] = !0, r[t] = !0, e.outEdges(t).forEach((e) => {
			Object.hasOwn(r, e.w) ? n.push(e) : a(e.w);
		}), delete r[t]);
	}
	function o(a) {
		var s;
		Object.hasOwn(i, a) || (i[a] = !0, r[a] = !0, (s = e.outEdges(a)) == null || s.forEach((i) => {
			Object.hasOwn(r, i.w) || t.node(a)?.rank > t.node(i.w)?.rank && Ka(e, i.w, i) ? n.push(i) : o(i.w);
		}), delete r[a]);
	}
	let s = a;
	return t && typeof t.node == "function" && (s = o), e.sources().forEach(s), e.nodes().forEach(s), n;
}
function Ga(e) {
	e.edges().forEach((t) => {
		let n = e.edge(t);
		if (n.reversed) {
			e.removeEdge(t);
			let r = n.forwardName;
			delete n.reversed, delete n.forwardName, e.setEdge(t.w, t.v, n, r);
		}
	});
}
function Ka(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	function i(t) {
		if (e.sources().includes(t)) return !0;
		r.add(t);
		for (let a of e.inEdges(t) ?? []) if ((a.v !== n.v || a.w !== n.w) && !r.has(a.v) && i(a.v)) return !0;
		return !1;
	}
	return i(t);
}
function qa(e) {
	e.graph().dummyChains = [], e.edges().forEach((t) => Ja(e, t));
}
function Ja(e, t) {
	let n = t.v, r = e.node(n).rank, i = t.w, a = e.node(i).rank, o = t.name, s = e.edge(t), c = s.labelRank;
	if (a === r + 1) return;
	e.removeEdge(t);
	let l, u, d = 0;
	for (++r; r < a; ++d, ++r) s.points = [], u = {
		width: 0,
		height: 0,
		edgeLabel: s,
		edgeObj: t,
		rank: r
	}, l = ua(e, "edge", u, "_d"), r === c && (u.width = s.width, u.height = s.height, u.dummy = "edge-label", u.labelpos = s.labelpos), e.setEdge(n, l, { weight: s.weight }, o), d === 0 && e.graph().dummyChains.push(l), n = l;
	e.setEdge(n, i, { weight: s.weight }, o);
}
function Ya(e) {
	e.graph().dummyChains.forEach((t) => {
		let n = e.node(t), r = n.edgeLabel, i;
		for (e.setEdge(n.edgeObj, r); n.dummy;) i = e.successors(t)[0], e.removeNode(t), r.points.push({
			x: n.x,
			y: n.y
		}), n.dummy === "edge-label" && (r.x = n.x, r.y = n.y, r.width = n.width, r.height = n.height), t = i, n = e.node(t);
	});
}
function Xa(e) {
	let t = {};
	function n(r) {
		let i = e.node(r);
		if (Object.hasOwn(t, r)) return i.rank;
		t[r] = !0;
		let a = e.outEdges(r), o = a ? a.map((t) => t == null ? Infinity : n(t.w) - e.edge(t).minlen) : [], s = ba(Math.min, o);
		return s === Infinity && (s = 0), i.rank = s;
	}
	e.sources().forEach(n);
}
function Za(e, t) {
	return e.node(t.w).rank - e.node(t.v).rank - e.edge(t).minlen;
}
var Qa = $a;
function $a(e) {
	let t = new la({ directed: !1 }), n = e.nodes();
	if (n.length === 0) throw Error("Graph must have at least one node");
	let r = n[0], i = e.nodeCount();
	t.setNode(r, {});
	let a, o;
	for (; eo(t, e) < i && (a = to(t, e), a);) o = t.hasNode(a.v) ? Za(e, a) : -Za(e, a), no(t, e, o);
	return t;
}
function eo(e, t) {
	function n(r) {
		let i = t.nodeEdges(r);
		i && i.forEach((i) => {
			let a = i.v, o = r === a ? i.w : a;
			!e.hasNode(o) && !Za(t, i) && (e.setNode(o, {}), e.setEdge(r, o, {}), n(o));
		});
	}
	return e.nodes().forEach(n), e.nodeCount();
}
function to(e, t) {
	return t.edges().reduce((n, r) => {
		let i = Infinity;
		return e.hasNode(r.v) !== e.hasNode(r.w) && (i = Za(t, r)), i < n[0] ? [i, r] : n;
	}, [Infinity, null])[1];
}
function no(e, t, n) {
	e.nodes().forEach((e) => t.node(e).rank += n);
}
var { preorder: ro, postorder: io } = Li, ao = oo;
oo.initLowLimValues = uo, oo.initCutValues = so, oo.calcCutValue = lo, oo.leaveEdge = po, oo.enterEdge = mo, oo.exchangeEdges = ho;
function oo(e) {
	e = da(e), Xa(e);
	let t = Qa(e);
	uo(t), so(t, e);
	let n, r;
	for (; n = po(t);) r = mo(t, e, n), ho(t, e, n, r);
}
function so(e, t) {
	let n = io(e, e.nodes());
	n = n.slice(0, n.length - 1), n.forEach((n) => co(e, t, n));
}
function co(e, t, n) {
	let r = e.node(n).parent, i = e.edge(n, r);
	i.cutvalue = lo(e, t, n);
}
function lo(e, t, n) {
	let r = e.node(n).parent, i = !0, a = t.edge(n, r), o = 0;
	a ||= (i = !1, t.edge(r, n)), o = a.weight;
	let s = t.nodeEdges(n);
	return s && s.forEach((a) => {
		let s = a.v === n, c = s ? a.w : a.v;
		if (c !== r) {
			let r = s === i, l = t.edge(a).weight;
			if (o += r ? l : -l, _o(e, n, c)) {
				let t = e.edge(n, c).cutvalue;
				o += r ? -t : t;
			}
		}
	}), o;
}
function uo(e, t) {
	arguments.length < 2 && (t = e.nodes()[0]), fo(e, {}, 1, t);
}
function fo(e, t, n, r, i) {
	let a = n, o = e.node(r);
	t[r] = !0;
	let s = e.neighbors(r);
	return s && s.forEach((i) => {
		Object.hasOwn(t, i) || (n = fo(e, t, n, i, r));
	}), o.low = a, o.lim = n++, i ? o.parent = i : delete o.parent, n;
}
function po(e) {
	return e.edges().find((t) => e.edge(t).cutvalue < 0);
}
function mo(e, t, n) {
	let r = n.v, i = n.w;
	t.hasEdge(r, i) || (r = n.w, i = n.v);
	let a = e.node(r), o = e.node(i), s = a, c = !1;
	return a.lim > o.lim && (s = o, c = !0), t.edges().filter((t) => c === vo(e, e.node(t.v), s) && c !== vo(e, e.node(t.w), s)).reduce((e, n) => Za(t, n) < Za(t, e) ? n : e);
}
function ho(e, t, n, r) {
	let i = n.v, a = n.w;
	e.removeEdge(i, a), e.setEdge(r.v, r.w, {}), uo(e), so(e, t), go(e, t);
}
function go(e, t) {
	let n = e.nodes().find((t) => !e.node(t).parent);
	if (!n) return;
	let r = ro(e, [n]);
	r = r.slice(1), r.forEach((n) => {
		let r = e.node(n).parent, i = t.edge(n, r), a = !1;
		i || (i = t.edge(r, n), a = !0), t.node(n).rank = t.node(r).rank + (a ? i.minlen : -i.minlen);
	});
}
function _o(e, t, n) {
	return e.hasEdge(t, n);
}
function vo(e, t, n) {
	return n.low <= t.lim && t.lim <= n.lim;
}
var yo = bo;
function bo(e) {
	let t = e.graph().ranker;
	if (typeof t == "function") return t(e);
	switch (t) {
		case "network-simplex":
			Co(e);
			break;
		case "tight-tree":
			So(e);
			break;
		case "longest-path":
			xo(e);
			break;
		case "none": break;
		default: Co(e);
	}
}
var xo = Xa;
function So(e) {
	Xa(e), Qa(e);
}
function Co(e) {
	ao(e);
}
var wo = To;
function To(e) {
	let t = Do(e), n = e.graph();
	Array.isArray(n.dummyChains) && n.dummyChains.forEach((n) => {
		let r = e.node(n), i = r.edgeObj, a = Eo(e, t, i.v, i.w), o = a.path, s = a.lca, c = 0, l = o[c], u = !0;
		for (; n !== i.w;) {
			if (r = e.node(n), u) {
				for (; (l = o[c]) !== s && e.node(l).maxRank < r.rank;) c++;
				l === s && (u = !1);
			}
			if (!u) {
				for (; c < o.length - 1 && e.node(o[c + 1]).minRank <= r.rank;) c++;
				l = o[c];
			}
			l !== void 0 && e.setParent(n, l), n = e.successors(n)[0];
		}
	});
}
function Eo(e, t, n, r) {
	let i = [], a = [], o = Math.min(t[n].low, t[r].low), s = Math.max(t[n].lim, t[r].lim), c;
	c = n;
	do
		c = e.parent(c), i.push(c);
	while (c && (t[c].low > o || s > t[c].lim));
	let l = c, u = r;
	for (; (u = e.parent(u)) !== l;) a.push(u);
	return {
		path: i.concat(a.reverse()),
		lca: l
	};
}
function Do(e) {
	let t = {}, n = 0;
	function r(i) {
		let a = n;
		e.children(i).forEach(r), t[i] = {
			low: a,
			lim: n++
		};
	}
	return e.children(Aa).forEach(r), t;
}
function Oo(e) {
	let t = ua(e, "root", {}, "_root"), n = Ao(e), r = Object.values(n), i = ba(Math.max, r) - 1, a = 2 * i + 1;
	e.graph().nestingRoot = t, e.edges().forEach((t) => e.edge(t).minlen *= a);
	let o = jo(e) + 1;
	e.children(Aa).forEach((r) => {
		ko(e, t, a, o, i, n, r);
	}), e.graph().nodeRankFactor = a;
}
function ko(e, t, n, r, i, a, o) {
	let s = e.children(o);
	if (!s.length) {
		o !== t && e.setEdge(t, o, {
			weight: 0,
			minlen: n
		});
		return;
	}
	let c = _a(e, "_bt"), l = _a(e, "_bb"), u = e.node(o);
	e.setParent(c, o), u.borderTop = c, e.setParent(l, o), u.borderBottom = l, s.forEach((s) => {
		ko(e, t, n, r, i, a, s);
		let u = e.node(s), d = u.borderTop ? u.borderTop : s, f = u.borderBottom ? u.borderBottom : s, p = u.borderTop ? r : 2 * r, m = d === f ? i - (a[o] ?? 0) + 1 : 1;
		e.setEdge(c, d, {
			weight: p,
			minlen: m,
			nestingEdge: !0
		}), e.setEdge(f, l, {
			weight: p,
			minlen: m,
			nestingEdge: !0
		});
	}), e.parent(o) || e.setEdge(t, c, {
		weight: 0,
		minlen: i + (a[o] ?? 0)
	});
}
function Ao(e) {
	let t = {};
	function n(r, i) {
		let a = e.children(r);
		a && a.length && a.forEach((e) => n(e, i + 1)), t[r] = i;
	}
	return e.children(Aa).forEach((e) => n(e, 1)), t;
}
function jo(e) {
	return e.edges().reduce((t, n) => t + e.edge(n).weight, 0);
}
function Mo(e) {
	let t = e.graph();
	e.removeNode(t.nestingRoot), delete t.nestingRoot, e.edges().forEach((t) => {
		e.edge(t).nestingEdge && e.removeEdge(t);
	});
}
var No = Po;
function Po(e) {
	function t(n) {
		let r = e.children(n), i = e.node(n);
		if (r.length && r.forEach(t), i && Object.hasOwn(i, "minRank")) {
			i.borderLeft = [], i.borderRight = [];
			for (let t = i.minRank, r = i.maxRank + 1; t < r; ++t) Fo(e, "borderLeft", "_bl", n, i, t), Fo(e, "borderRight", "_br", n, i, t);
		}
	}
	e.children(Aa).forEach(t);
}
function Fo(e, t, n, r, i, a) {
	let o = {
		width: 0,
		height: 0,
		rank: a,
		borderType: t
	}, s = i[t][a - 1], c = ua(e, "border", o, n);
	i[t][a] = c, e.setParent(c, r), s && e.setEdge(s, c, { weight: 1 });
}
function Io(e) {
	let t = e.graph().rankdir?.toLowerCase();
	(t === "lr" || t === "rl") && Ro(e);
}
function Lo(e) {
	let t = e.graph().rankdir?.toLowerCase();
	(t === "bt" || t === "rl") && Bo(e), (t === "lr" || t === "rl") && (Ho(e), Ro(e));
}
function Ro(e) {
	e.nodes().forEach((t) => zo(e.node(t))), e.edges().forEach((t) => zo(e.edge(t)));
}
function zo(e) {
	let t = e.width;
	e.width = e.height, e.height = t;
}
function Bo(e) {
	e.nodes().forEach((t) => Vo(e.node(t))), e.edges().forEach((t) => {
		var n;
		let r = e.edge(t);
		(n = r.points) == null || n.forEach(Vo), Object.hasOwn(r, "y") && Vo(r);
	});
}
function Vo(e) {
	e.y = -e.y;
}
function Ho(e) {
	e.nodes().forEach((t) => Uo(e.node(t))), e.edges().forEach((t) => {
		var n;
		let r = e.edge(t);
		(n = r.points) == null || n.forEach(Uo), Object.hasOwn(r, "x") && Uo(r);
	});
}
function Uo(e) {
	let t = e.x;
	e.x = e.y, e.y = t;
}
function Wo(e, t = null) {
	let n = {}, r = e.nodes().filter((t) => !e.children(t).length), i = r.map((t) => e.node(t).rank), a = Ea(ba(Math.max, i) + 1).map(() => []);
	function o(t) {
		if (n[t]) return;
		n[t] = !0;
		let r = e.node(t);
		a[r.rank].push(t);
		let i = e.successors(t);
		i && [...i].sort((e, t) => s(e, t)).forEach(o);
	}
	r.sort((t, n) => e.node(t).rank - e.node(n).rank).forEach(o);
	function s(n, r) {
		return ja(t, e.node(n), e.node(r));
	}
	return a;
}
function Go(e, t) {
	let n = 0;
	for (let r = 1; r < t.length; ++r) n += Ko(e, t[r - 1], t[r]);
	return n;
}
function Ko(e, t, n) {
	let r = ka(n, n.map((e, t) => t)), i = t.flatMap((t) => {
		let n = e.outEdges(t);
		return n ? n.map((t) => ({
			pos: r[t.w],
			weight: e.edge(t).weight
		})).sort((e, t) => e.pos - t.pos) : [];
	}), a = 1;
	for (; a < n.length;) a <<= 1;
	let o = 2 * a - 1;
	--a;
	let s = Array(o).fill(0), c = 0;
	return i.forEach((e) => {
		let t = e.pos + a;
		s[t] += e.weight;
		let n = 0;
		for (; t > 0;) t % 2 && (n += s[t + 1]), t = t - 1 >> 1, s[t] += e.weight;
		c += e.weight * n;
	}), c;
}
function qo(e, t = []) {
	return t.map((t) => {
		let n = e.inEdges(t);
		if (!n || !n.length) return { v: t };
		{
			let r = n.reduce((t, n) => {
				let r = e.edge(n), i = e.node(n.v);
				return {
					sum: t.sum + r.weight * i.order,
					weight: t.weight + r.weight
				};
			}, {
				sum: 0,
				weight: 0
			});
			return {
				v: t,
				barycenter: r.sum / r.weight,
				weight: r.weight
			};
		}
	});
}
function Jo(e, t) {
	let n = {};
	return e.forEach((e, t) => {
		let r = {
			indegree: 0,
			in: [],
			out: [],
			vs: [e.v],
			i: t
		};
		e.barycenter !== void 0 && (r.barycenter = e.barycenter, r.weight = e.weight), n[e.v] = r;
	}), t.edges().forEach((e) => {
		let t = n[e.v], r = n[e.w];
		t !== void 0 && r !== void 0 && (r.indegree++, t.out.push(r));
	}), Yo(Object.values(n).filter((e) => !e.indegree));
}
function Yo(e) {
	let t = [];
	function n(e) {
		return (t) => {
			t.merged || (t.barycenter === void 0 || e.barycenter === void 0 || t.barycenter >= e.barycenter) && Xo(e, t);
		};
	}
	function r(t) {
		return (n) => {
			n.in.push(t), --n.indegree === 0 && e.push(n);
		};
	}
	for (; e.length;) {
		let i = e.pop();
		t.push(i), i.in.reverse().forEach(n(i)), i.out.forEach(r(i));
	}
	return t.filter((e) => !e.merged).map((e) => Da(e, [
		"vs",
		"i",
		"barycenter",
		"weight"
	]));
}
function Xo(e, t) {
	let n = 0, r = 0;
	e.weight && (n += e.barycenter * e.weight, r += e.weight), t.weight && (n += t.barycenter * t.weight, r += t.weight), e.vs = t.vs.concat(e.vs), e.barycenter = n / r, e.weight = r, e.i = Math.min(t.i, e.i), t.merged = !0;
}
function Zo(e, t, n, r, i) {
	let a = {}, o = null, s = null, c = i;
	typeof t == "boolean" ? (c = t, a = {}) : t && (a = t, o = n ?? null, s = r ?? null);
	let l = Sa(e, (e) => Object.hasOwn(e, "barycenter")), u = l.lhs, d = l.rhs.sort((e, t) => t.i - e.i), f = [], p = 0, m = 0, h = 0;
	u.sort($o(s, o, !!c));
	for (let [e, t] of Object.entries(a)) {
		let n = u.findIndex((t) => t.vs[0] === e);
		u.splice(n + 1, 0, t);
	}
	h = Qo(f, d, h), u.forEach((e) => {
		h += e.vs.length, f.push(e.vs), p += e.barycenter * e.weight, m += e.weight, h = Qo(f, d, h);
	});
	let g = { vs: f.flat(1) };
	return m && (g.barycenter = p / m, g.weight = m), g;
}
function Qo(e, t, n) {
	let r;
	for (; t.length && (r = t[t.length - 1]).i <= n;) t.pop(), e.push(r.vs), n++;
	return n;
}
function $o(e, t, n) {
	return (r, i) => {
		if (r.barycenter < i.barycenter) return -1;
		if (r.barycenter > i.barycenter) return 1;
		if (e && (typeof r.vs[0] == "string" || typeof i.vs[0] == "string")) {
			let n = ja(t, e.node(r.vs[0]), e.node(i.vs[0]));
			if (n !== 0) return n;
		}
		return n ? i.i - r.i : r.i - i.i;
	};
}
function es(e, t, n, r, i) {
	var a, o;
	let s = null, c = i;
	typeof r == "boolean" ? (c = r, s = null) : r !== void 0 && (s = r);
	let l = e.children(t), u = e.node(t), d = u ? u.borderLeft : void 0, f = u ? u.borderRight : void 0, p = {};
	d && (l = l.filter((e) => e !== d && e !== f));
	let m = qo(e, l);
	m.forEach((t) => {
		if (e.children(t.v).length) {
			let { result: r } = es(e, t.v, n, s, c);
			p[t.v] = r, Object.hasOwn(r, "barycenter") && ns(t, r);
		}
	});
	let h = Jo(m, n);
	ts(h, p);
	let g = {}, _ = !1;
	for (let t = 0; t < h.length; t++) for (let n = t + 1; n < h.length; n++) if (h[t] && h[n] && (a = h[t]) != null && a.barycenter && (o = h[n]) != null && o.barycenter && h[t]?.barycenter === h[n].barycenter) {
		let r = h[t]?.vs[0] ?? "", i = h[n]?.vs[0] ?? "", a = e.node(r), o = e.node(i);
		if (a.dummy === "edge" && o.dummy === "edge" && a.edgeObj?.v === o.edgeObj?.v && a.edgeObj?.w === o.edgeObj?.w) {
			if (a.edgeLabel.reversed) {
				g[i] = h[t], h.splice(t, 1), t--;
				break;
			}
			g[r] = h[n], h.splice(n, 1), n--;
		} else _ = !0;
	}
	let v = Zo(h, g, s, e, c);
	if (d && f) {
		v.vs = [
			d,
			v.vs,
			f
		].flat(1);
		let t = e.predecessors(d);
		if (t && t.length) {
			let n = e.node(t[0]), r = e.predecessors(f), i = e.node(r[0]);
			Object.hasOwn(v, "barycenter") || (v.barycenter = 0, v.weight = 0), v.barycenter = (v.barycenter * v.weight + n.order + i.order) / (v.weight + 2), v.weight += 2;
		}
	}
	return Object.defineProperty(v, "result", {
		value: v,
		enumerable: !1,
		configurable: !0,
		writable: !0
	}), Object.defineProperty(v, "usedBias", {
		value: _,
		enumerable: !1,
		configurable: !0,
		writable: !0
	}), v;
}
function ts(e, t) {
	e.forEach((e) => {
		e.vs = e.vs.flatMap((e) => t[e] ? t[e].vs : e);
	});
}
function ns(e, t) {
	e.barycenter === void 0 ? (e.barycenter = t.barycenter, e.weight = t.weight) : (e.barycenter = (e.barycenter * e.weight + t.barycenter * t.weight) / (e.weight + t.weight), e.weight += t.weight);
}
function rs(e, t, n, r) {
	r ||= e.nodes();
	let i = is(e), a = new la({ compound: !0 }).setGraph({ root: i }).setDefaultNodeLabel((t) => e.node(t));
	return r.forEach((r) => {
		let o = e.node(r), s = e.parent(r);
		if (o.rank === t || o.minRank <= t && t <= o.maxRank) {
			a.setNode(r), a.setParent(r, s || i);
			let c = e[n](r);
			c && c.forEach((t) => {
				let n = t.v === r ? t.w : t.v, i = a.edge(n, r), o = i === void 0 ? 0 : i.weight;
				a.setEdge(n, r, { weight: e.edge(t).weight + o });
			}), Object.hasOwn(o, "minRank") && a.setNode(r, {
				borderLeft: o.borderLeft[t],
				borderRight: o.borderRight[t]
			});
		}
	}), a;
}
function is(e) {
	let t;
	for (; e.hasNode(t = Ta("_root")););
	return t;
}
function as(e, t, n) {
	let r = {}, i;
	n.forEach((n) => {
		let a = e.parent(n), o, s;
		for (; a;) {
			if (o = e.parent(a), o ? (s = r[o], r[o] = a) : (s = i, i = a), s && s !== a) {
				t.setEdge(s, a);
				return;
			}
			a = o;
		}
	});
}
function os(e, t = {}, n = null) {
	if (typeof t.customOrder == "function") {
		t.customOrder(e, os);
		return;
	}
	let r = xa(e), i = ss(e, Ea(1, r + 1), "inEdges"), a = ss(e, Ea(r - 1, -1, -1), "outEdges"), o = Wo(e, n);
	if (ls(e, o), t.disableOptimalOrderHeuristic) return;
	let s = Infinity, c, l = t.constraints || [];
	for (let t = 0, r = 0; r < 4; ++t, ++r) {
		cs(t % 2 ? i : a, t % 4 >= 2, l, n), o = ma(e);
		let u = Go(e, o);
		u < s ? (r = 0, c = Object.assign({}, o), s = u) : u === s && (c = structuredClone(o));
	}
	ls(e, c);
}
function ss(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = (e, t) => {
		r.has(e) || r.set(e, []), r.get(e).push(t);
	};
	for (let t of e.nodes()) {
		let n = e.node(t);
		if (typeof n.rank == "number" && i(n.rank, t), typeof n.minRank == "number" && typeof n.maxRank == "number") for (let e = n.minRank; e <= n.maxRank; e++) e !== n.rank && i(e, t);
	}
	return t.map(function(t) {
		return rs(e, t, n, r.get(t) || []);
	});
}
function cs(e, t, n, r) {
	let i = !0, a = new la();
	e.forEach(function(e) {
		n.forEach((e) => a.setEdge(e.left, e.right));
		let o = e.graph().root, { result: s, usedBias: c } = es(e, o, a, r, i);
		t && c && (i = !i), s.vs.forEach((t, n) => e.node(t).order = n), as(e, a, s.vs);
	});
}
function ls(e, t) {
	Object.values(t).forEach((t) => t.forEach((t, n) => e.node(t).order = n));
}
function us(e, t) {
	let n = {};
	function r(t, r) {
		let i = 0, a = 0, o = t.length, s = r[r.length - 1];
		return r.forEach((t, c) => {
			let l = fs(e, t), u = l ? e.node(l).order : o;
			(l || t === s) && (r.slice(a, c + 1).forEach((t) => {
				let r = e.predecessors(t);
				r && r.forEach((r) => {
					let a = e.node(r), o = a.order;
					(o < i || u < o) && !(a.dummy && e.node(t).dummy) && ps(n, r, t);
				});
			}), a = c + 1, i = u);
		}), r;
	}
	return t.length && t.reduce(r), n;
}
function ds(e, t) {
	let n = {};
	function r(t, r, i, a, o) {
		Ea(r, i).forEach((r) => {
			let i = t[r];
			if (i !== void 0 && e.node(i).dummy) {
				let t = e.predecessors(i);
				t && t.forEach((t) => {
					if (t === void 0) return;
					let r = e.node(t);
					r.dummy && (r.order < a || r.order > o) && ps(n, t, i);
				});
			}
		});
	}
	function i(t, n) {
		let i = -1, a = -1, o = 0;
		return n.forEach((s, c) => {
			if (e.node(s).dummy === "border") {
				let t = e.predecessors(s);
				if (t && t.length) {
					let s = t[0];
					if (s === void 0) return;
					a = e.node(s).order, r(n, o, c, i, a), o = c, i = a;
				}
			}
			r(n, o, n.length, a, t.length);
		}), n;
	}
	return t.length && t.reduce(i), n;
}
function fs(e, t) {
	if (e.node(t).dummy) {
		let n = e.predecessors(t);
		if (n) return n.find((t) => e.node(t).dummy);
	}
}
function ps(e, t, n) {
	if (t > n) {
		let e = t;
		t = n, n = e;
	}
	let r = e[t];
	r || (e[t] = r = {}), r[n] = !0;
}
function ms(e, t, n) {
	if (t > n) {
		let e = t;
		t = n, n = e;
	}
	let r = e[t];
	return r !== void 0 && Object.hasOwn(r, n);
}
function hs(e, t, n, r, i) {
	let a = {}, o = {}, s = {};
	return t.forEach((e) => {
		e.forEach((e, t) => {
			a[e] = e, o[e] = e, s[e] = t;
		});
	}), t.forEach((t) => {
		let c = -1, l = -1, u = !1, d = t, f = t.findIndex((t) => i?.includes(t) || ws(t, e, i));
		f > 0 && (d = [
			t[f],
			...t.slice(0, f),
			...t.slice(f + 1)
		], u = !0), d.forEach((t) => {
			let d = r(t);
			if (d && d.length) {
				i != null && i.includes(t) && (d = d.filter((t) => ws(t, e, i)));
				let r = d.sort((e, t) => {
					let n = s[e], r = s[t];
					return (n === void 0 ? 0 : n) - (r === void 0 ? 0 : r);
				}), f = (r.length - 1) / 2;
				for (let e = Math.floor(f), i = Math.ceil(f); e <= i; ++e) {
					let i = r[e];
					if (i === void 0) continue;
					let d = s[i];
					if (d !== void 0 && o[t] === t && c < d && s[i] !== l && !ms(n, t, i)) {
						let e = a[i];
						e !== void 0 && (o[i] = t, o[t] = a[t] = e, c = d, u &&= (c = -1, l = s[i] ?? -1, !1));
					}
				}
			}
		});
	}), {
		root: a,
		align: o
	};
}
function gs(e, t, n, r, i = !1) {
	let a = {}, o = _s(e, t, n, i), s = i ? "borderLeft" : "borderRight";
	function c(e, t) {
		let n = o.nodes().slice(), r = {}, i = n.pop();
		for (; i;) {
			if (r[i]) e(i);
			else {
				r[i] = !0, n.push(i);
				for (let e of t(i)) n.push(e);
			}
			i = n.pop();
		}
	}
	function l(e) {
		let t = o.inEdges(e);
		t ? a[e] = t.reduce((e, t) => {
			let n = a[t.v] ?? 0, r = o.edge(t);
			return Math.max(e, n + (r === void 0 ? 0 : r));
		}, 0) : a[e] = 0;
	}
	function u(t) {
		let n = o.outEdges(t), r = Infinity;
		n && (r = n.reduce((e, t) => {
			let n = a[t.w], r = o.edge(t);
			return Math.min(e, (n === void 0 ? 0 : n) - (r === void 0 ? 0 : r));
		}, Infinity));
		let i = e.node(t);
		r !== Infinity && i.borderType !== s && (a[t] = Math.max(a[t] === void 0 ? 0 : a[t], r));
	}
	function d(e) {
		return o.predecessors(e) || [];
	}
	function f(e) {
		return o.successors(e) || [];
	}
	return c(l, d), c(u, f), Object.keys(r).forEach((e) => {
		let t = n[e];
		t !== void 0 && (a[e] = a[t] ?? 0);
	}), a;
}
function _s(e, t, n, r) {
	let i = new la(), a = e.graph(), o = Ss(a.nodesep, a.edgesep, r);
	return t.forEach((t) => {
		let r;
		t.forEach((t) => {
			let a = n[t];
			if (a !== void 0) {
				if (i.setNode(a), r !== void 0) {
					let s = n[r];
					if (s !== void 0) {
						let n = i.edge(s, a);
						i.setEdge(s, a, Math.max(o(e, t, r), n || 0));
					}
				}
				r = t;
			}
		});
	}), i;
}
function vs(e, t) {
	return Object.values(t).reduce((t, n) => {
		let r = -Infinity, i = Infinity;
		Object.entries(n).forEach(([t, n]) => {
			let a = Cs(e, t) / 2;
			r = Math.max(n + a, r), i = Math.min(n - a, i);
		});
		let a = r - i;
		return a < t[0] && (t = [a, n]), t;
	}, [Infinity, null])[1];
}
function ys(e, t) {
	let n = Object.values(t), r = ba(Math.min, n), i = ba(Math.max, n);
	["u", "d"].forEach((n) => {
		["l", "r"].forEach((a) => {
			let o = n + a, s = e[o];
			if (!s || s === t) return;
			let c = Object.values(s), l = r - ba(Math.min, c);
			a !== "l" && (l = i - ba(Math.max, c)), l && (e[o] = Oa(s, (e) => e + l));
		});
	});
}
function bs(e, t = void 0) {
	let n = e.ul;
	return n ? Oa(n, (n, r) => {
		if (t) {
			let n = e[t.toLowerCase()];
			if (n && n[r] !== void 0) return n[r];
		}
		let i = Object.values(e).map((e) => {
			let t = e[r];
			return t === void 0 ? 0 : t;
		}).sort((e, t) => e - t);
		return ((i[1] ?? 0) + (i[2] ?? 0)) / 2;
	}) : {};
}
function xs(e, t) {
	let n = ma(e), r = Object.assign(us(e, n), ds(e, n)), i = {}, a;
	return ["u", "d"].forEach((o) => {
		a = o === "u" ? n : Object.values(n).reverse(), ["l", "r"].forEach((n) => {
			n === "r" && (a = a.map((e) => Object.values(e).reverse()));
			let s = hs(e, a, r, (t) => (o === "u" ? e.predecessors(t) : e.successors(t)) || [], t), c = gs(e, a, s.root, s.align, n === "r");
			n === "r" && (c = Oa(c, (e) => -e)), i[o + n] = c;
		});
	}), ys(i, vs(e, i)), bs(i, e.graph().align);
}
function Ss(e, t, n) {
	return (r, i, a) => {
		let o = r.node(i), s = r.node(a), c = 0, l;
		if (c += o.width / 2, Object.hasOwn(o, "labelpos")) switch (o.labelpos.toLowerCase()) {
			case "l":
				l = -o.width / 2;
				break;
			case "r": l = o.width / 2;
		}
		if (l && (c += n ? l : -l), l = void 0, c += (o.dummy ? t : e) / 2, c += (s.dummy ? t : e) / 2, c += s.width / 2, Object.hasOwn(s, "labelpos")) switch (s.labelpos.toLowerCase()) {
			case "l":
				l = s.width / 2;
				break;
			case "r": l = -s.width / 2;
		}
		return l && (c += n ? l : -l), c;
	};
}
function Cs(e, t) {
	return e.node(t).width;
}
function ws(e, t, n) {
	if (!n) return !1;
	let r = t.node(e)?.edgeObj;
	if (!r || t.node(e).edgeLabel.reversed) return !1;
	let i = n.indexOf(r?.v), a = n.indexOf(r?.w);
	return i !== -1 && a !== -1 && i === (a + 1) % n.length || i === (a - 1) % n.length;
}
function Ts(e, t) {
	e = fa(e), Es(e), Object.entries(xs(e, t)).forEach(([t, n]) => e.node(t).x = n);
}
function Es(e) {
	let t = ma(e), n = e.graph(), r = n.ranksep, i = n.rankalign, a = 0;
	t.forEach((t) => {
		let n = t.reduce((t, n) => {
			let r = e.node(n).height ?? 0;
			return t > r ? t : r;
		}, 0);
		t.forEach((t) => {
			let r = e.node(t);
			r.y = i === "top" ? a + r.height / 2 : i === "bottom" ? a + n - r.height / 2 : a + n / 2;
		}), a += n + r;
	});
}
var Ds = /* @__PURE__ */ new WeakMap();
function Os(e, t = {}) {
	return As(e, Ca, t), e;
}
function ks(e, t, n) {
	let r = t;
	for (; r !== void 0;) {
		let t = e.parent(r);
		if (t === n) return r;
		r = t;
	}
}
function As(e, t, n) {
	let r = e.nodes().filter((t) => e.children(t).length), i = {};
	r.forEach((r) => {
		let a = e.node(r);
		if (a && a.rankdir) {
			let o = new la({
				multigraph: !0,
				compound: !0
			});
			o.setGraph({ rankdir: a.rankdir });
			let s = e.children(r);
			s.forEach((t) => {
				let n = { ...e.node(t) };
				o.setNode(t, n);
				let i = e.parent(t);
				i && i !== r && s.includes(i) && o.setParent(t, i);
			});
			let c = /* @__PURE__ */ new Set();
			e.edges().forEach((t) => {
				let n = ks(e, t.v, r), i = ks(e, t.w, r);
				if (n && i && n !== i) {
					let r = `${n}\0${i}`;
					c.has(r) || (c.add(r), o.setEdge(n, i, { ...e.edge(t) }));
				}
			}), As(o, t, n);
			let l = Vs(o);
			js(l, t, n, null), Ms(o, l);
			let u = 1 / 0, d = 1 / 0, f = -1 / 0, p = -1 / 0;
			o.nodes().forEach((e) => {
				if (e === r) return;
				let t = o.node(e);
				t && typeof t.x == "number" && typeof t.y == "number" && typeof t.width == "number" && typeof t.height == "number" && (u = Math.min(u, t.x - t.width / 2), f = Math.max(f, t.x + t.width / 2), d = Math.min(d, t.y - t.height / 2), p = Math.max(p, t.y + t.height / 2));
			}), (!isFinite(u) || !isFinite(d) || !isFinite(f) || !isFinite(p)) && (u = d = 0, f = p = 0);
			let m = f - u, h = p - d;
			i[r] = {
				minX: u,
				minY: d,
				maxX: f,
				maxY: p,
				width: m,
				height: h,
				offsetX: u,
				offsetY: d
			}, a._dagreClusterSubgraph = o;
		}
	});
	let a = [], o = (t) => {
		let n = [], r = (e.children(t) || []).filter((e) => e !== t);
		for (; r.length > 0;) {
			let t = r.shift();
			n.push(t), (e.children(t) || []).filter((e) => e !== t).forEach((e) => r.push(e));
		}
		return n;
	}, s = /* @__PURE__ */ new Map();
	r.forEach((t) => {
		let n = e.node(t);
		n && n.rankdir && i[t] && s.set(t, (e.children(t) || []).filter((e) => e !== t));
	});
	let c = new Set([...s.values()].flat()), l = /* @__PURE__ */ new Map();
	s.forEach((e, t) => {
		c.has(t) || l.set(t, o(t));
	});
	let u = new Set([...l.values()].flat()), d = (e) => {
		for (let [t, n] of l) if (n.includes(e)) return t;
		return e;
	}, f = [];
	e.edges().forEach((t) => {
		(u.has(t.v) || u.has(t.w)) && f.push({
			edge: t,
			label: e.edge(t)
		});
	});
	let p = /* @__PURE__ */ new Map();
	u.forEach((t) => {
		let n = e.parent(t);
		p.set(t, typeof n == "string" ? n : void 0);
	}), l.forEach((t, n) => {
		let r = e.node(n), o = [];
		t.forEach((t) => {
			let n = e.node(t);
			n && (o.push({
				id: t,
				node: n,
				parent: p.get(t)
			}), e.removeNode(t));
		});
		let s = f.filter(({ edge: e }) => t.includes(e.v) || t.includes(e.w)), c = i[n];
		r && (a.push({
			clusterId: n,
			subgraph: r._dagreClusterSubgraph,
			bounds: c,
			children: t,
			removedNodes: o,
			removedEdges: s
		}), r.width = c.width, r.height = c.height);
	});
	let m = /* @__PURE__ */ new Set();
	f.forEach(({ edge: t, label: n }) => {
		let r = d(t.v), i = d(t.w);
		if (r !== i && e.hasNode(r) && e.hasNode(i)) {
			let t = `${r}\0${i}`;
			m.has(t) || (m.add(t), e.setEdge(r, i, {
				...n,
				width: 0,
				height: 0
			}));
		}
	});
	let h = Vs(e), g = js(h, t, n, Ds.get(e) ?? null);
	Ds.set(e, g), Ms(e, h), m.forEach((t) => {
		let n = t.indexOf("\0"), r = t.slice(0, n), i = t.slice(n + 1);
		e.hasEdge(r, i) && e.removeEdge(r, i);
	}), a.forEach(({ clusterId: t, subgraph: n, bounds: r, removedNodes: i, removedEdges: a }) => {
		let o = e.node(t), s = o?.x ?? 0, c = o?.y ?? 0, l = (r.minX + r.maxX) / 2, u = (r.minY + r.maxY) / 2;
		i.forEach(({ id: t, node: n, parent: r }) => {
			e.setNode(t, n), r !== void 0 && e.setParent(t, r);
		}), a.forEach(({ edge: t, label: n }) => {
			e.setEdge(t, n);
		}), n.nodes().forEach((r) => {
			if (r === t) return;
			let i = n.node(r), a = e.node(r);
			a && i && typeof i.x == "number" && typeof i.y == "number" && (a.x = s + (i.x - l), a.y = c + (i.y - u));
		}), delete o._dagreClusterSubgraph;
	}), r.forEach((t) => {
		let n = e.node(t), r = i[t];
		if (n && n.rankdir && n._dagreClusterSubgraph && r) {
			let i = n._dagreClusterSubgraph, a = n.x ?? 0, o = n.y ?? 0, s = (r.minX + r.maxX) / 2, c = (r.minY + r.maxY) / 2;
			i.nodes().forEach((n) => {
				if (n === t) return;
				let r = i.node(n), l = e.node(n);
				if (l && r && typeof r.x == "number" && typeof r.y == "number") {
					let e = r.x - s, t = r.y - c;
					l.x = a + e, l.y = o + t;
				}
			}), delete n._dagreClusterSubgraph;
		}
	});
}
function js(e, t, n, r = null) {
	var i, a;
	let o = n?.useDynamic !== !1, s = o && (i = r?.graph) != null ? i : null, c = o && (a = r?.rawNodes) != null ? a : null;
	t("    makeSpaceForEdgeLabels", () => Hs(e)), t("    removeSelfEdges", () => Zs(e)), t("    acyclic", () => Ua(e, s)), t("    nestingGraph.run", () => Oo(e)), t("    rank", () => yo(fa(e))), t("    injectEdgeLabelProxies", () => Us(e)), t("    removeEmptyRanks", () => ga(e)), t("    nestingGraph.cleanup", () => Mo(e)), t("    normalizeRanks", () => ha(e)), t("    assignRankMinMax", () => Ws(e)), t("    removeEdgeLabelProxies", () => Gs(e)), t("    normalize.run", () => qa(e)), t("    parentDummyChains", () => wo(e)), t("    addBorderSegments", () => No(e)), t("    order", () => os(e, n, c)), t("    insertSelfEdges", () => Qs(e)), t("    adjustCoordinateSystem", () => Io(e)), t("    position", () => Ts(e, n.corePath)), t("    positionSelfEdges", () => $s(e));
	let l = JSON.parse(JSON.stringify(e._nodes));
	return t("    removeBorderNodes", () => Xs(e)), t("    normalize.undo", () => Ya(e)), t("    fixupEdgeLabelCoords", () => Js(e)), t("    undoCoordinateSystem", () => Lo(e)), t("    translateGraph", () => Ks(e)), t("    assignNodeIntersects", () => qs(e)), t("    reversePoints", () => Ys(e)), t("    acyclic.undo", () => Ga(e)), {
		graph: e,
		rawNodes: l
	};
}
function Ms(e, t) {
	e.nodes().forEach((n) => {
		let r = e.node(n), i = t.node(n);
		r && (r.x = i.x, r.y = i.y, r.order = i.order, r.rank = i.rank, t.children(n).length && (r.width = i.width, r.height = i.height));
	}), e.edges().forEach((n) => {
		let r = e.edge(n), i = t.edge(n);
		r.points = i.points, Object.hasOwn(i, "x") && (r.x = i.x, r.y = i.y);
	}), e.graph().width = t.graph().width, e.graph().height = t.graph().height;
}
var Ns = [
	"nodesep",
	"edgesep",
	"ranksep",
	"marginx",
	"marginy"
], Ps = {
	ranksep: 50,
	edgesep: 20,
	nodesep: 50,
	rankdir: "TB",
	rankalign: "center"
}, Fs = [
	"acyclicer",
	"ranker",
	"rankdir",
	"align",
	"rankalign"
], Is = [
	"width",
	"height",
	"rank"
], Ls = {
	width: 0,
	height: 0
}, Rs = [
	"minlen",
	"weight",
	"width",
	"height",
	"labeloffset"
], zs = {
	minlen: 1,
	weight: 1,
	width: 0,
	height: 0,
	labeloffset: 10,
	labelpos: "r"
}, Bs = ["labelpos"];
function Vs(e) {
	let t = new la({
		multigraph: !0,
		compound: !0
	}), n = tc(e.graph());
	return t.setGraph(Object.assign({}, Ps, ec(n, Ns), Da(n, Fs))), e.nodes().forEach((n) => {
		let r = ec(tc(e.node(n)), Is);
		Object.keys(Ls).forEach((e) => {
			r[e] === void 0 && (r[e] = Ls[e]);
		}), t.setNode(n, r);
		let i = e.parent(n);
		i !== void 0 && t.setParent(n, i);
	}), e.edges().forEach((n) => {
		let r = tc(e.edge(n));
		t.setEdge(n, Object.assign({}, zs, ec(r, Rs), Da(r, Bs)));
	}), t;
}
function Hs(e) {
	let t = e.graph();
	t.ranksep /= 2, e.edges().forEach((n) => {
		let r = e.edge(n);
		r.minlen *= 2, (r.labelpos ?? "r").toLowerCase() !== "c" && (t.rankdir === "TB" || t.rankdir === "BT" ? r.width += r.labeloffset : r.height += r.labeloffset);
	});
}
function Us(e) {
	e.edges().forEach((t) => {
		let n = e.edge(t);
		if (n.width && n.height) {
			let n = e.node(t.v);
			ua(e, "edge-proxy", {
				rank: (e.node(t.w).rank - n.rank) / 2 + n.rank,
				e: t
			}, "_ep");
		}
	});
}
function Ws(e) {
	let t = 0;
	e.nodes().forEach((n) => {
		let r = e.node(n);
		r.borderTop && (r.minRank = e.node(r.borderTop).rank, r.maxRank = e.node(r.borderBottom).rank, t = Math.max(t, r.maxRank));
	}), e.graph().maxRank = t;
}
function Gs(e) {
	e.nodes().forEach((t) => {
		let n = e.node(t);
		if (n.dummy === "edge-proxy") {
			let r = n;
			e.edge(r.e).labelRank = n.rank, e.removeNode(t);
		}
	});
}
function Ks(e) {
	let t = Infinity, n = 0, r = Infinity, i = 0, a = e.graph(), o = a.marginx || 0, s = a.marginy || 0;
	function c(e) {
		let a = e.x, o = e.y, s = e.width, c = e.height;
		t = Math.min(t, a - s / 2), n = Math.max(n, a + s / 2), r = Math.min(r, o - c / 2), i = Math.max(i, o + c / 2);
	}
	e.nodes().forEach((t) => c(e.node(t))), e.edges().forEach((t) => {
		let n = e.edge(t);
		Object.hasOwn(n, "x") && c(n);
	}), t -= o, r -= s, e.nodes().forEach((n) => {
		let i = e.node(n);
		i.x -= t, i.y -= r;
	}), e.edges().forEach((n) => {
		let i = e.edge(n);
		i.points.forEach((e) => {
			e.x -= t, e.y -= r;
		}), Object.hasOwn(i, "x") && (i.x -= t), Object.hasOwn(i, "y") && (i.y -= r);
	}), a.width = n - t + o, a.height = i - r + s;
}
function qs(e) {
	e.edges().forEach((t) => {
		if (t.v === t.w) return;
		let n = e.edge(t), r = e.node(t.v), i = e.node(t.w), a, o;
		n.points ? (a = n.points[0], o = n.points[n.points.length - 1]) : (n.points = [], a = i, o = r), n.points.unshift(pa(r, a)), n.points.push(pa(i, o));
	});
}
function Js(e) {
	e.edges().forEach((t) => {
		let n = e.edge(t);
		if (Object.hasOwn(n, "x")) switch ((n.labelpos === "l" || n.labelpos === "r") && (n.width -= n.labeloffset), n.labelpos) {
			case "l":
				n.x -= n.width / 2 + n.labeloffset;
				break;
			case "r": n.x += n.width / 2 + n.labeloffset;
		}
	});
}
function Ys(e) {
	e.edges().forEach((t) => {
		let n = e.edge(t);
		n.reversed && n.points.reverse();
	});
}
function Xs(e) {
	e.nodes().forEach((t) => {
		if (e.children(t).length) {
			let n = e.node(t), r = e.node(n.borderTop), i = e.node(n.borderBottom), a = e.node(n.borderLeft[n.borderLeft.length - 1]), o = e.node(n.borderRight[n.borderRight.length - 1]);
			n.width = Math.abs(o.x - a.x), n.height = Math.abs(i.y - r.y), n.x = a.x + n.width / 2, n.y = r.y + n.height / 2;
		}
	}), e.nodes().forEach((t) => {
		e.node(t).dummy === "border" && e.removeNode(t);
	});
}
function Zs(e) {
	e.edges().forEach((t) => {
		if (t.v === t.w) {
			let n = e.node(t.v);
			n.selfEdges ||= [], n.selfEdges.push({
				e: t,
				label: e.edge(t)
			}), e.removeEdge(t);
		}
	});
}
function Qs(e) {
	ma(e).forEach((t) => {
		let n = 0;
		t.forEach((t, r) => {
			let i = e.node(t);
			typeof i.rank != "number" && (i.rank = 0), i.order = r + n, (i.selfEdges || []).forEach((t) => {
				ua(e, "selfedge", {
					width: t.label.width,
					height: t.label.height,
					rank: i.rank,
					order: r + ++n,
					e: t.e,
					edgeLabel: t.label
				}, "_se"), (!Array.isArray(t.label.points) || t.label.points.length !== 7) && (t.label.points = [
					{
						x: 0,
						y: -10
					},
					{
						x: 0,
						y: -10
					},
					{
						x: 0,
						y: 0
					},
					{
						x: 0,
						y: 10
					},
					{
						x: 0,
						y: 10
					},
					{
						x: 0,
						y: 0
					},
					{
						x: 0,
						y: 0
					}
				]);
			}), delete i.selfEdges;
		});
	});
}
function $s(e) {
	e.nodes().forEach((t) => {
		let n = e.node(t), r = (e) => typeof e == "number" && isFinite(e);
		if (n.dummy === "selfedge") {
			let i = n, a = e.node(i.e.v), o = r(a?.x) ? a.x : 0, s = r(a?.y) ? a.y : 0, c = r(a?.width) ? a.width : 0, l = r(a?.height) ? a.height : 0, u = r(n.x) ? n.x : o, d = r(n.y) ? n.y : s, f = c / 2, p = l / 2;
			i.edgeLabel.points = [
				{
					x: u + f,
					y: d - p
				},
				{
					x: u + f,
					y: d - p
				},
				{
					x: u,
					y: d
				},
				{
					x: u - f,
					y: d + p
				},
				{
					x: u - f,
					y: d + p
				},
				{
					x: u,
					y: d
				},
				{
					x: u,
					y: d
				}
			], i.edgeLabel.x = u, i.edgeLabel.y = d, e.setEdge(i.e, i.edgeLabel), e.removeNode(t);
		} else n && Array.isArray(n.selfEdges) && n.selfEdges.forEach((e) => {
			if (!Array.isArray(e.label.points) || e.label.points.length !== 7) {
				let t = r(n.x) ? n.x : 0, i = r(n.y) ? n.y : 0, a = r(n.width) ? n.width : 0, o = r(n.height) ? n.height : 0, s = a / 2, c = o / 2;
				e.label.points = [
					{
						x: t + s,
						y: i - c
					},
					{
						x: t + s,
						y: i - c
					},
					{
						x: t,
						y: i
					},
					{
						x: t - s,
						y: i + c
					},
					{
						x: t - s,
						y: i + c
					},
					{
						x: t,
						y: i
					},
					{
						x: t,
						y: i
					}
				];
			}
		});
	});
}
function ec(e, t) {
	return Oa(Da(e, t), Number);
}
function tc(e) {
	let t = {};
	return e && Object.entries(e).forEach(([e, n]) => {
		typeof e == "string" && (e = e.toLowerCase()), t[e] = n;
	}), t;
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/selectionNodes.ts
function nc(e, t) {
	let n = new Map(e.map((e) => [e.id, e])), r = new Map(t.map((e) => [e.id, e]));
	return [...n.values()].filter((e) => {
		let t = /* @__PURE__ */ new Set([e.id]), i = e.parentNode;
		for (; i && !t.has(i);) {
			if (n.has(i)) return !1;
			t.add(i), i = r.get(i)?.parentNode;
		}
		return !0;
	});
}
function rc(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (!e.parentNode) continue;
		let t = n.get(e.parentNode) ?? [];
		t.push(e), n.set(e.parentNode, t);
	}
	let r = [], i = /* @__PURE__ */ new Set();
	function a(e) {
		i.has(e.id) || (i.add(e.id), r.push(e), n.get(e.id)?.forEach(a));
	}
	return nc(e, t).forEach(a), e.forEach(a), r;
}
function ic(e, t) {
	for (let n of rc([...t], e).reverse()) {
		if (!t.has(n)) continue;
		let r = e.filter((e) => e.parentNode === n.id);
		if (!r.length || r.some((e) => !e.dimensions.width || !e.dimensions.height)) continue;
		let i = Math.min(...r.map((e) => e.position.x)) - 24, a = Math.min(...r.map((e) => e.position.y)) - 40, o = Math.max(...r.map((e) => e.position.x + e.dimensions.width)) - i + 24, s = Math.max(...r.map((e) => e.position.y + e.dimensions.height)) - a + 24;
		if (!(!i && !a && Math.abs(n.dimensions.width - o) < 1 && Math.abs(n.dimensions.height - s) < 1)) {
			if (i || a) {
				n.position = {
					x: n.position.x + i,
					y: n.position.y + a
				};
				for (let e of r) e.position = {
					x: e.position.x - i,
					y: e.position.y - a
				};
			}
			n.style = {
				...typeof n.style == "function" ? n.style(n) : n.style,
				width: `${o}px`,
				height: `${s}px`
			}, n.dimensions = {
				width: o,
				height: s
			};
		}
	}
}
function ac(e, t) {
	let n = new Map(e.map((e) => [e.id, e])), r = /* @__PURE__ */ new Set();
	function i(e) {
		let t = [], r = /* @__PURE__ */ new Set([e.id]), i = n.get(e.parentNode ?? "");
		for (; i && !r.has(i.id);) r.add(i.id), t.push(i), i = n.get(i.parentNode ?? "");
		return t;
	}
	let a = new Map(e.map((e) => {
		let t = i(e), n = t.reduce((e, t) => ({
			x: e.x + t.position.x,
			y: e.y + t.position.y
		}), { ...e.position });
		return [e.id, {
			...n,
			...e.dimensions,
			depth: t.length
		}];
	})), o = e.filter((e) => e.type === "canvasGroup" && !e.hidden).sort((e, t) => {
		let n = a.get(e.id), r = a.get(t.id);
		return r.depth - n.depth || n.width * n.height - r.width * r.height;
	});
	function s(e, t) {
		let n = a.get(e.id), r = a.get(t.id);
		return n.width > 0 && n.height > 0 && r.width > 0 && r.height > 0 && n.x < r.x + r.width && n.x + n.width > r.x && n.y < r.y + r.height && n.y + n.height > r.y;
	}
	let c = !1;
	for (let l of nc(t.filter((e) => n.get(e.id) === e), e)) {
		let e = n.get(l.parentNode ?? "");
		if (i(l).filter((e) => e.type === "canvasGroup").forEach((e) => r.add(e)), !l.dimensions.width || !l.dimensions.height) continue;
		let t = e?.type === "canvasGroup" && s(l, e), u = o.find((n) => {
			let r = i(n);
			return n !== l && s(l, n) && !r.includes(l) && (!t || r.includes(e));
		}) ?? (t ? e : void 0);
		if (u === e || !u && e?.type !== "canvasGroup") continue;
		let d = a.get(l.id), f = u ? a.get(u.id) : {
			x: 0,
			y: 0
		};
		l.parentNode = u?.id, l.position = {
			x: d.x - f.x,
			y: d.y - f.y
		}, l.extent = void 0, l.expandParent = !1, c = !0, i(l).filter((e) => e.type === "canvasGroup").forEach((e) => r.add(e));
	}
	ic(e, r), c && e.splice(0, e.length, ...rc(e, e));
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/arrangeCanvas.ts
async function oc(e, t) {
	t?.throwIfAborted(), await I(), t?.throwIfAborted(), e.updateNodeInternals(e.getNodes.value.map((e) => e.id)), await I(), t?.throwIfAborted();
	let n = e.getNodes.value.filter((e) => !e.parentNode), r = n.map((e) => ({
		id: e.id,
		position: { ...e.position }
	}));
	if (!n.length) return {
		snapshot: r,
		viewport: { ...e.viewport.value },
		arrangedNodeIds: []
	};
	for (let e of n) {
		if (e.draggable === !1) throw Error(q("节点 {0} 不允许移动", { 0: e.id }));
		let { width: t, height: n } = e.dimensions;
		if (!Number.isFinite(t) || !Number.isFinite(n) || t <= 0 || n <= 0) throw Error(q("节点 {0} 尚未完成尺寸测量，请等待节点显示后重试", { 0: e.id }));
		if (!Number.isFinite(e.position.x) || !Number.isFinite(e.position.y)) throw Error(q("节点 {0} 的位置无效", { 0: e.id }));
	}
	let i = new wi.Graph();
	i.setGraph({
		rankdir: "LR",
		rankalign: "top",
		nodesep: 40,
		ranksep: 64,
		edgesep: 32
	}), i.setDefaultEdgeLabel(() => ({})), n.forEach((e) => i.setNode(e.id, {
		width: e.dimensions.width,
		height: e.dimensions.height
	}));
	let a = /* @__PURE__ */ new Map();
	for (let t of rc(e.getNodes.value, e.getNodes.value)) {
		let e = t.parentNode ? a.get(t.parentNode) : t.id;
		e && a.set(t.id, e);
	}
	e.getEdges.value.forEach((e) => {
		let t = a.get(e.source), n = a.get(e.target);
		t && n && t !== n && i.setEdge(t, n);
	});
	let o = wi.alg.components(i).map((e) => {
		let t = new Set(e), n = i.filterNodes((e) => t.has(e));
		return n.setGraph({ ...i.graph() }), Os(n), {
			ids: e,
			graph: n,
			width: n.graph().width,
			height: n.graph().height
		};
	});
	o.sort((e, t) => t.height - e.height || t.width - e.width);
	let { width: s, height: c } = e.dimensions.value, l = s > 0 && c > 0 ? Math.max(.75, Math.min(2, s / c)) : 1.6, u = o.reduce((e, t) => e + (t.width + 72) * (t.height + 72), 0), d = Math.max(...o.map((e) => e.width), Math.sqrt(u * l)), f = {
		x: Math.min(...n.map((e) => e.position.x)),
		y: Math.min(...n.map((e) => e.position.y))
	}, p = 0, m = 0, h = 0;
	return o.flatMap((e) => {
		p > 0 && p + e.width > d && (p = 0, m += h + 72, h = 0);
		let t = e.ids.map((t) => {
			let n = e.graph.node(t), r = {
				x: f.x + p + n.x - n.width / 2,
				y: f.y + m + n.y - n.height / 2
			};
			if (!Number.isFinite(r.x) || !Number.isFinite(r.y)) throw Error(q("节点 {0} 的排列位置无效", { 0: t }));
			return {
				id: t,
				position: r
			};
		});
		return p += e.width + 72, h = Math.max(h, e.height), t;
	}).forEach(({ id: t, position: n }) => e.updateNode(t, { position: n })), await I(), t?.throwIfAborted(), await e.fitView({ duration: 0 }), t?.throwIfAborted(), {
		snapshot: r,
		viewport: { ...e.viewport.value },
		arrangedNodeIds: n.map((e) => e.id)
	};
}
//#endregion
//#region media-desk/canvas/project-operations.ts
var sc = {
	text: "remote-textNode",
	media: "remote-imageNode",
	imageGen: "remote-imageGenerationNode",
	videoGen: "remote-videoGenerationNode",
	audioGen: "remote-audioGenerationNode",
	group: "canvasGroup"
};
function cc(e, t) {
	let n = e.findNode(t.id)?.dimensions;
	return {
		width: n?.width || Number(t.width) || 400,
		height: n?.height || Number(t.height) || 400
	};
}
function lc(e) {
	if (e.position !== void 0 && (!e.position || !Number.isFinite(e.position.x) || !Number.isFinite(e.position.y))) throw Error("INVALID_GEOMETRY: position 必须包含有效的 x、y 坐标。");
	if (e.position && (e.x !== void 0 || e.y !== void 0)) throw Error("INVALID_GEOMETRY: 请使用 position 或 x、y 中的一种坐标格式。");
	return e.position || {
		x: e.x,
		y: e.y
	};
}
function uc(e, t, n = {
	width: 420,
	height: 440
}) {
	let r = e.viewport?.value || {
		x: 0,
		y: 0,
		zoom: 1
	}, i = r.zoom || 1, a = {
		x: (64 - r.x) / i,
		y: (100 - r.y) / i
	};
	for (let r = 0; r < 1e3; r++) {
		let i = {
			x: a.x + r % 3 * (n.width + 80),
			y: a.y + Math.floor(r / 3) * (n.height + 100)
		};
		if (t.filter((e) => !e.parentNode).every((t) => {
			let r = cc(e, t);
			return i.x + n.width + 48 < t.position.x || t.position.x + r.width + 48 < i.x || i.y + n.height + 48 < t.position.y || t.position.y + r.height + 48 < i.y;
		})) return i;
	}
	return {
		x: a.x + 1400,
		y: a.y
	};
}
function dc(e, t) {
	for (let n of e.getNodes?.value || []) n.selected = t.includes(n.id);
	if (typeof window > "u") return;
	let n = 0, r = () => {
		let i = t.map((t) => e.findNode(t)).filter(Boolean);
		if (!(i.length !== t.length || i.some((e) => e.selected === !1))) {
			if (i.every((e) => e.dimensions?.width > 0 && e.dimensions?.height > 0)) {
				e.fitView?.({
					nodes: t,
					padding: .18,
					maxZoom: 1,
					duration: 200
				});
				return;
			}
			++n < 180 && window.requestAnimationFrame(r);
		}
	};
	window.requestAnimationFrame(r);
}
function fc(e, t, n) {
	if (!Array.isArray(t) || t.length > 500) throw Error("一次画布修改应在 500 步以内。");
	let r = e.toObject(), i = JSON.parse(JSON.stringify(r.nodes)), a = JSON.parse(JSON.stringify(r.edges)), o = [], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = (e) => e?.startsWith("$") && s.get(e.slice(1)) || e, u = (e) => {
		let t = i.find((t) => t.id === l(e));
		if (!t) throw Error("NODE_NOT_FOUND: 节点已变化，请重新读取。");
		return t;
	};
	for (let r of t) if (r.op === "add_node") {
		let t = sc[r.type] || r.type || "remote-textNode";
		if (t !== "canvasGroup" && !n.includes(t)) throw Error("INVALID_NODE_TYPE: 请读取当前画布的节点类型。");
		let a = r.id || crypto.randomUUID();
		if (i.some((e) => e.id === a)) throw Error("NODE_EXISTS: 节点编号已存在。");
		let c = lc(r), l = uc(e, i);
		i.push({
			id: a,
			type: t,
			position: {
				x: c.x === void 0 ? l.x : Number(c.x),
				y: c.y === void 0 ? l.y : Number(c.y)
			},
			data: {
				...r.data,
				label: r.label || "新节点"
			}
		}), r.as && s.set(r.as, a), o.push({
			op: r.op,
			nodeId: a
		});
	} else if (r.op === "update_node") {
		let e = u(r.nodeId || r.id), t = lc(r);
		t.x !== void 0 && (e.position.x = Number(t.x)), t.y !== void 0 && (e.position.y = Number(t.y)), e.data = {
			...e.data,
			...r.data,
			...r.label !== void 0 && { label: r.label }
		}, c.set(e.id, {
			...c.get(e.id),
			...r.data,
			...r.label !== void 0 && { label: r.label }
		}), o.push({
			op: r.op,
			nodeId: e.id
		});
	} else if (r.op === "delete_node" || r.op === "delete_nodes") {
		let e = (r.nodeIds || [r.nodeId || r.id]).map((e) => u(e).id);
		if (i.some((t) => e.includes(t.parentNode) && !e.includes(t.id))) throw Error("GROUP_HAS_CHILDREN: 请保留或明确处理组内节点。");
		for (let t = i.length - 1; t >= 0; t--) e.includes(i[t].id) && i.splice(t, 1);
		for (let t = a.length - 1; t >= 0; t--) (e.includes(a[t].source) || e.includes(a[t].target)) && a.splice(t, 1);
		o.push({
			op: r.op,
			nodeIds: e
		});
	} else if (r.op === "connect") {
		let e = u(r.sourceNodeId || r.source), t = u(r.targetNodeId || r.target);
		if (e.id === t.id) throw Error("INVALID_EDGE: 不能连接到自身。");
		let n = {
			id: r.id || crypto.randomUUID(),
			source: e.id,
			target: t.id,
			sourceHandle: r.sourceHandle || "text",
			targetHandle: r.targetHandle || "in"
		};
		a.push(n), o.push({
			op: r.op,
			edgeId: n.id
		});
	} else if (r.op === "disconnect") {
		let e = a.findIndex((e) => e.id === r.edgeId);
		if (e < 0) throw Error("EDGE_NOT_FOUND: 连线已变化。");
		a.splice(e, 1), o.push({
			op: r.op,
			edgeId: r.edgeId
		});
	} else if (r.op === "auto_layout") {
		let t = r.nodeIds?.length ? r.nodeIds.map((e) => u(e)) : i.filter((e) => !e.parentNode);
		if (t.some((e) => e.draggable === !1 || e.parentNode)) throw Error("INVALID_LAYOUT: 自动排布只支持可移动的顶层节点。");
		let n = new Set(t.map((e) => e.id)), a = i.filter((e) => !e.parentNode && !n.has(e.id)), s = Math.max(100, ...a.map((t) => t.position.x + cc(e, t).width + 96)), c = s, l = 100, d = 0;
		t.forEach((t, n) => {
			n && n % 4 == 0 && (c = s, l += d + 96, d = 0);
			let r = cc(e, t);
			t.position = {
				x: c,
				y: l
			}, c += r.width + 96, d = Math.max(d, r.height);
		}), o.push({
			op: r.op,
			nodeIds: t.map((e) => e.id)
		});
	} else throw Error(`INVALID_OPERATION: 不支持 ${r.op}`);
	for (let e of i) if (!Number.isFinite(e.position.x) || !Number.isFinite(e.position.y)) throw Error("INVALID_GEOMETRY: 节点坐标无效。");
	e.setNodes(i.map((t) => {
		let n = e.findNode(t.id);
		return n ? (n.position = t.position, c.has(t.id) && (n.data = {
			...n.data,
			...c.get(t.id)
		}), n) : t;
	})), e.setEdges(a.map((t) => e.findEdge(t.id) || t));
	let d = o.filter((e) => e.op === "add_node").map((e) => e.nodeId);
	return d.length && dc(e, d), {
		receipts: o,
		createdNodeIds: d
	};
}
//#endregion
//#region ../toonflow-integration/node_modules/.bun/@vue-flow+background@1.3.2+5663249ef093d0eb/node_modules/@vue-flow/background/dist/vue-flow-background.mjs
var pc = /* @__PURE__ */ ((e) => (e.Lines = "lines", e.Dots = "dots", e))(pc || {}), mc = function({ dimensions: e, size: t, color: r }) {
	return n("path", {
		stroke: r,
		"stroke-width": t,
		d: `M${e[0] / 2} 0 V${e[1]} M0 ${e[1] / 2} H${e[0]}`
	});
}, hc = function({ radius: e, color: t }) {
	return n("circle", {
		cx: e,
		cy: e,
		r: e,
		fill: t
	});
};
pc.Lines, pc.Dots;
var gc = {
	[pc.Dots]: "#81818a",
	[pc.Lines]: "#eee"
}, _c = [
	"id",
	"x",
	"y",
	"width",
	"height",
	"patternTransform"
], vc = {
	key: 2,
	height: "100",
	width: "100"
}, yc = ["fill"], bc = [
	"x",
	"y",
	"fill"
], xc = /* @__PURE__ */ D({
	name: "Background",
	compatConfig: { MODE: 3 },
	props: {
		id: {},
		variant: { default: () => pc.Dots },
		gap: { default: 20 },
		size: { default: 1 },
		lineWidth: { default: 1 },
		patternColor: {},
		color: {},
		bgColor: {},
		height: { default: 100 },
		width: { default: 100 },
		x: { default: 0 },
		y: { default: 0 },
		offset: { default: 0 }
	},
	setup(e) {
		let { id: t, viewport: n } = nt(), r = w(() => {
			let t = n.value.zoom, [r, i] = Array.isArray(e.gap) ? e.gap : [e.gap, e.gap], a = [r * t || 1, i * t || 1], o = e.size * t, [s, c] = Array.isArray(e.offset) ? e.offset : [e.offset, e.offset];
			return {
				scaledGap: a,
				offset: [s * t || 1 + a[0] / 2, c * t || 1 + a[1] / 2],
				size: o
			};
		}), i = V(() => `pattern-${t}${e.id ? `-${e.id}` : ""}`), a = V(() => e.color || e.patternColor || gc[e.variant || pc.Dots]);
		return (e, t) => (O(), y("svg", {
			class: "vue-flow__background vue-flow__container",
			style: k({
				height: `${e.height > 100 ? 100 : e.height}%`,
				width: `${e.width > 100 ? 100 : e.width}%`
			})
		}, [
			U(e.$slots, "pattern-container", { id: i.value }, () => [g("pattern", {
				id: i.value,
				x: f(n).x % r.value.scaledGap[0],
				y: f(n).y % r.value.scaledGap[1],
				width: r.value.scaledGap[0],
				height: r.value.scaledGap[1],
				patternTransform: `translate(-${r.value.offset[0]},-${r.value.offset[1]})`,
				patternUnits: "userSpaceOnUse"
			}, [U(e.$slots, "pattern", {}, () => [e.variant === f(pc).Lines ? (O(), R(f(mc), {
				key: 0,
				size: e.lineWidth,
				color: a.value,
				dimensions: r.value.scaledGap
			}, null, 8, [
				"size",
				"color",
				"dimensions"
			])) : e.variant === f(pc).Dots ? (O(), R(f(hc), {
				key: 1,
				color: a.value,
				radius: r.value.size / 2
			}, null, 8, ["color", "radius"])) : W("", !0), e.bgColor ? (O(), y("svg", vc, [g("rect", {
				width: "100%",
				height: "100%",
				fill: e.bgColor
			}, null, 8, yc)])) : W("", !0)])], 8, _c)]),
			g("rect", {
				x: e.x,
				y: e.y,
				width: "100%",
				height: "100%",
				fill: `url(#${i.value})`
			}, null, 8, bc),
			U(e.$slots, "default", { id: i.value })
		], 4));
	}
}), Sc = cn({
	path: sn().min(1).max(4096).refine((e) => !/^(?:[\\/]|[a-z][a-z\d+.-]*:)/i.test(e) && !e.replaceAll("\\", "/").split("/").includes(".."), "音频路径必须位于工作区内"),
	lang: sn().min(1).max(100).optional()
}), Cc = sn().max(96).regex(/^[a-z][a-zA-Z0-9]*$/);
an({
	name: Cc,
	version: sn().trim().min(1).max(100).default(""),
	displayName: sn().trim().min(1).max(100),
	description: sn().max(2e3),
	prompt: sn().max(2e4).default(""),
	readme: sn().max(2e5).default(""),
	components: ln(sn().max(96).regex(/^[a-z][a-zA-Z0-9_]*$/)).max(100).refine((e) => new Set(e).size === e.length, "工具组件名称不能重复").default([]),
	author: sn().max(100),
	github: sn().refine((e) => !e || URL.canParse(e) && new URL(e).origin === "https://github.com" && !new URL(e).username && !new URL(e).password),
	configRules: ln(on(sn(), un())).max(100)
});
//#endregion
//#region ../toonflow-integration/apps/server/src/lib/pluginDevelopment.ts
var wc = sn().min(1).max(1024).refine((e) => !/^(?:[\\/]|[a-z][a-z\d+.-]*:)/i.test(e) && !e.split(/[\\/]/).some((e) => e === ".." || /[<>:"|?*\x00-\x1f]/.test(e)), "项目路径必须位于当前工作区内"), Tc = cn({
	action: dn([
		"guide",
		"build",
		"install",
		"upload"
	]),
	type: dn(["node", "tool"]).optional().describe("guide 必填：SDK 类型"),
	path: wc.optional().describe("build、install、upload 必填：同一个工作区相对项目目录，如 plugins/myNode")
}).refine((e) => e.action === "guide" ? !!e.type && !e.path : !!e.path && !e.type, "guide 只需 type，其他操作只需项目目录 path"), Ec = {
	get node() {
		return q("节点");
	},
	get ext() {
		return q("文件扩展");
	},
	get tool() {
		return q("工具");
	},
	get skill() {
		return q("技能");
	},
	get provider() {
		return q("供应商");
	},
	agent: "Agent"
}, Dc = !1;
async function Oc(e, t) {
	if (t?.throwIfAborted(), Dc) throw Error(q("此页面正在执行另一条控制命令，请等待完成"));
	Dc = !0;
	let r, i = () => r?.();
	t?.addEventListener("abort", i, { once: !0 });
	try {
		return await mt.confirm(({ cancel: i }) => {
			r = i, t?.aborted && queueMicrotask(i);
			let a = e.type && Object.hasOwn(Ec, e.type) ? Ec[e.type] : "插件名称";
			return n("div", { style: { overflowWrap: "anywhere" } }, [
				n("p", `${q(a)} · ${e.name}${e.version ? ` · v${e.version}` : ""}`),
				e.source && n("p", { style: {
					maxHeight: "120px",
					overflow: "auto",
					color: "var(--el-text-color-secondary)"
				} }, e.source),
				e.overwrite && n("p", q("强制安装（允许覆盖同版本或降级）")),
				n("p", q("插件可能执行代码并访问本地文件，请仅安装信任来源的插件。"))
			]);
		}, q("安装插件"), {
			confirmButtonText: q("确认安装"),
			cancelButtonText: q("取消"),
			closeOnClickModal: !1,
			autofocus: !1
		}) === "confirm" && !t?.aborted;
	} catch (e) {
		if (e === "cancel" || e === "close") return !1;
		throw e;
	} finally {
		Dc = !1, t?.removeEventListener("abort", i);
	}
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/canvasQueries.ts
var kc = new TextEncoder(), Ac = 65536, jc = 53248, Mc = 2e3, Nc = /* @__PURE__ */ new Set([
	"getCanvas",
	"findCanvasNodes",
	"getCanvasNodes",
	"getCanvasEdges",
	"getNodeTools"
]);
function Pc(e) {
	return Nc.has(e);
}
function Fc(e, t = Ac) {
	let n = t, r = /* @__PURE__ */ new Set();
	function i(e, t) {
		if (!(n < 0)) {
			if (typeof e == "string") {
				if (e.length > n) {
					n = -1;
					return;
				}
				n -= kc.encode(JSON.stringify(e)).length;
			} else if (typeof e != "object" || !e) n -= (JSON.stringify(e) ?? "null").length;
			else {
				let a = Object.getPrototypeOf(e);
				if (t > 64 || r.has(e) || typeof Reflect.get(e, "toJSON") == "function" || !Array.isArray(e) && a !== Object.prototype && a !== null) {
					n = -1;
					return;
				}
				r.add(e), n -= 2;
				let o = 0;
				if (Array.isArray(e)) {
					if (e.length > n) n = -1;
					else for (let r = 0; r < e.length && n >= 0; r++) r && n--, i(e[r], t + 1);
				} else for (let r in e) {
					if (!Object.hasOwn(e, r)) continue;
					let a = Reflect.get(e, r);
					if (a !== void 0 && typeof a != "function" && (o++ && n--, i(r, t + 1), n--, i(a, t + 1), n < 0)) break;
				}
				r.delete(e);
			}
		}
	}
	return i(e, 0), t - n;
}
function Ic(e, t, n = []) {
	let r = [], i = 36864, a = 0, o = /* @__PURE__ */ new Set();
	function s(e, t, n = {}) {
		let a = {
			path: e,
			reason: t,
			...n
		};
		return r.push(a), i -= Fc(a) + 1, null;
	}
	function c(e, n, l) {
		if (Fc(n, 2048) > 2048) return s(n.slice(0, -1), "pathBytesLimit");
		let u = Fc(n) + 1024;
		if (i < u || ++a > 256) return s(n, "budget");
		if (typeof e == "string") {
			let r = t.textOffset, a = Math.min(e.length, r + t.textLimit, r + Math.floor((i - u) / 6)), o = e.slice(r, a);
			return i -= Fc(o), (r > 0 || a < e.length) && s(n, "text", {
				total: e.length,
				...a < e.length ? { nextOffset: a } : {}
			}), o;
		}
		if (e === null || typeof e == "number" || typeof e == "boolean") return i -= 32, e;
		if (typeof e != "object") return null;
		if (n.length >= 64) return s(n, "pathDepthLimit");
		if (l >= 6) return s(n, "depth");
		if (o.has(e)) return s(n, "circular");
		o.add(e);
		let d = l === 0 ? t.valueOffset : 0, f = Array.isArray(e) ? [] : Object.create(null), p = 0;
		if (Array.isArray(e)) {
			for (let r = d; r < e.length; r++) {
				if (p >= t.valueLimit || i < u || a >= 256) {
					s(n, "entries", {
						total: e.length,
						nextOffset: r
					});
					break;
				}
				f.push(c(e[r], [...n, String(r)], l + 1)), p++;
			}
			d > 0 && d + p >= e.length && s(n, "entries", { total: e.length });
		} else {
			let o = 0;
			for (let r in e) if (Object.hasOwn(e, r) && !(o++ < d)) {
				if (p >= t.valueLimit || i < u || a >= 256) {
					s(n, "entries", { nextOffset: o - 1 });
					break;
				}
				if (r.length > 256) {
					s(n, "keyTooLong", { nextOffset: o });
					break;
				}
				i -= Fc(r) + 2, f[r] = c(Reflect.get(e, r), [...n, r], l + 1), p++;
			}
			d > 0 && !r.some((e) => e.path === n) && s(n, "entries");
		}
		return o.delete(e), f;
	}
	return {
		value: c(e, n, 0),
		truncated: r
	};
}
function Lc(e) {
	let t = typeof e.data.label == "string" ? e.data.label : typeof e.label == "string" ? e.label : e.id;
	return {
		id: e.id,
		type: e.type,
		label: t.slice(0, 512),
		...t.length > 512 ? { labelTruncated: !0 } : {},
		selected: !!e.selected
	};
}
function Rc(e) {
	return {
		id: e.id,
		source: e.source,
		target: e.target,
		sourceHandle: e.sourceHandle,
		targetHandle: e.targetHandle
	};
}
function zc(e) {
	let t = crypto.randomUUID();
	function n(t) {
		let n = e.findNode(t);
		if (!n) throw Error(q("节点不存在：{0}", { 0: t }));
		return n;
	}
	return async function(r, i, a) {
		if (!Pc(r.name)) throw Error(q("未知画布查询"));
		let o = r.name, s = J[o].parse(r.args);
		if (s.canvasId !== void 0 && s.canvasId !== i) throw Error(q("目标画布已切换，请重新查询画布"));
		let { cursor: c, ...l } = s, u = o === "getCanvas" ? {
			canvases: s.include?.includes("canvases") ? await e.canvases(a) : [],
			types: s.include?.includes("nodeTypes") ? e.nodeTypes() : []
		} : void 0, d = o === "getNodeTools" ? e.nodeToolPermissions() : void 0, f = await crypto.subtle.digest("SHA-256", kc.encode(JSON.stringify([
			o,
			l,
			u,
			d
		])));
		a.throwIfAborted();
		let p = Array.from(new Uint8Array(f), (e) => e.toString(16).padStart(2, "0")).join(""), m = o === "getCanvasEdges" ? e.edgeRevision() : o === "getNodeTools" ? `${e.nodeRevision()}:${e.nodeTools().version}` : e.nodeRevision(), h = 0;
		if (c) {
			let e;
			try {
				e = JSON.parse(c);
			} catch {
				throw Error(q("分页游标无效，请重新查询"));
			}
			if (!Array.isArray(e) || e.length !== 6 || e[0] !== t || e[1] !== i || e[2] !== m || e[3] !== p || !Number.isSafeInteger(e[4]) || e[4] < 0 || e[5] !== o) throw Error(q("画布结构或查询参数已变化，分页游标失效，请重新查询"));
			h = e[4];
		}
		let g = [], _ = 0;
		function v(e) {
			let t = Fc(e) + 1;
			if (_ + t > jc) {
				if (!g.length) throw Error(q("单项结果超过读取预算，请缩小 fields、dataKeys、names 或 textLimit；函数参数定义不会截断"));
				return !1;
			}
			return _ += t, g.push(e), !0;
		}
		function y(e, n, r = {}) {
			let a = {
				canvasId: i,
				...e ? { [e]: g } : {},
				...r,
				hasMore: n,
				nextCursor: n ? JSON.stringify([
					t,
					i,
					m,
					p,
					h,
					o
				]) : null
			};
			if (Fc(a) > Ac) throw Error(q("读取结果超过 64 KiB，请缩小查询范围"));
			return a;
		}
		switch (o) {
			case "getCanvas": {
				let t = J.getCanvas.parse(r.args), n = u.canvases, a = u.types, o = Math.max(n.length, a.length), s = [], c = [];
				for (; h < o && g.length < t.limit;) {
					let e = n[h], t = a[h];
					if (!v({
						...e ? { canvas: e } : {},
						...t ? { type: t } : {}
					})) break;
					e && s.push(e), t && c.push(t), h++;
				}
				return y("", h < o, {
					id: i,
					nodeCount: e.nodes().length,
					edgeCount: e.edges().length,
					selectedCount: e.selectedCount(),
					viewport: { ...e.viewport() },
					...t.include?.includes("canvases") ? {
						canvases: s,
						canvasCount: n.length
					} : {},
					...t.include?.includes("nodeTypes") ? {
						availableNodeTypes: c,
						nodeTypeCount: a.length
					} : {}
				});
			}
			case "findCanvasNodes": {
				let t = J.findCanvasNodes.parse(r.args), n = e.nodes(), i = t.query?.trim().toLocaleLowerCase(), a = t.types?.length ? new Set(t.types) : void 0, o = h;
				for (; h < n.length && h - o < Mc && g.length < t.limit;) {
					let e = n[h], r = Lc(e), o = typeof e.data.label == "string" ? e.data.label : typeof e.label == "string" ? e.label : e.id;
					if ((!a || a.has(e.type ?? "")) && (!t.selectedOnly || e.selected) && (!i || `${e.id} ${o}`.toLocaleLowerCase().includes(i)) && !v(r)) break;
					h++;
				}
				return y("nodes", h < n.length, {
					scanned: h - o,
					totalNodes: n.length
				});
			}
			case "getCanvasNodes": {
				let e = J.getCanvasNodes.parse(r.args), t = [...new Set(e.nodeIds)];
				for (; h < t.length;) {
					let r = n(t[h]), i = Lc(r), a = {
						label: typeof r.data.label == "string" ? r.data.label : r.label ?? r.id,
						type: r.type,
						position: {
							x: r.position.x,
							y: r.position.y
						},
						ports: r.data.handles ?? [],
						outputs: r.data.outputs ?? {},
						data: r.data
					}, o, s = [];
					if (e.path) {
						s = e.path, o = a;
						for (let e of s) {
							if (!o || typeof o != "object" || !Object.hasOwn(o, e)) throw Error(q("节点 {0} 不存在路径 {1}", {
								0: r.id,
								1: s.join(".")
							}));
							o = Reflect.get(o, e);
						}
						if (e.textOffset > 0 && typeof o != "string") throw Error(q("textOffset 仅用于字符串路径"));
						if (e.valueOffset > 0 && (!o || typeof o != "object")) throw Error(q("valueOffset 仅用于数组或对象路径"));
					} else {
						o = Object.create(null);
						for (let t of e.fields) o[t] = t === "data" && e.dataKeys ? Object.fromEntries(e.dataKeys.filter((e) => Object.hasOwn(r.data, e)).map((e) => [e, r.data[e]])) : a[t];
					}
					let c = Ic(o, e, s);
					if (e.path || (c.truncated = c.truncated.flatMap((t) => t.path.length ? [t] : e.fields.slice(t.nextOffset ?? 0).map((e) => ({
						path: [e],
						reason: "budget"
					})))), !v(e.path ? {
						id: r.id,
						path: s,
						value: c.value,
						truncated: c.truncated
					} : {
						id: r.id,
						...c.value,
						selected: i.selected,
						truncated: c.truncated
					})) break;
					h++;
				}
				return y("nodes", h < t.length);
			}
			case "getCanvasEdges": {
				let t = J.getCanvasEdges.parse(r.args), i = t.nodeIds ? new Set(t.nodeIds) : void 0;
				i?.forEach(n);
				let a = e.edges(), o = h;
				for (; h < a.length && h - o < Mc && g.length < t.limit;) {
					let e = a[h];
					if ((!i || t.direction !== "incoming" && i.has(e.source) || t.direction !== "outgoing" && i.has(e.target)) && !v(Rc(e))) break;
					h++;
				}
				return y("edges", h < a.length, {
					scanned: h - o,
					totalEdges: a.length
				});
			}
			case "getNodeTools": {
				let t = J.getNodeTools.parse(r.args);
				t.nodeIds.forEach(n);
				let i = 0;
				for (let n of e.nodeTools().list(t.nodeIds, t.names)) if (be(n.name, d) && !(i++ < h)) {
					if (g.length >= t.limit || !v(n)) return y("nodeTools", !0);
					h++;
				}
				return y("nodeTools", !1);
			}
		}
	};
}
//#endregion
//#region ../toonflow-integration/packages/nodeShared/src/promptText.ts
function Bc(e, t) {
	return e.map((e) => e.map((e) => {
		if (e.type === "Write") return e.text;
		if (e.type === "Input") return e.text || e.placeholder;
		if (e.type !== "Custom") return (e.type === "Mention" ? "@" : e.type === "Trigger" ? e.key : "") + e.name;
		let n = document.createElement("template");
		n.innerHTML = e.html;
		for (let e of n.content.querySelectorAll(".imageReference[data-value]")) {
			let n = e.dataset.referenceId;
			e.replaceWith(n && t ? t(n) : e.dataset.value ?? "");
		}
		return n.content.textContent ?? "";
	}).join("")).join("\n");
}
//#endregion
//#region ../toonflow-integration/packages/nodeShared/src/useNodeReferences.ts
var Vc = document.createElement("div");
ie(n(Ht, { color: "#409eff" }), Vc), `${encodeURIComponent(Vc.innerHTML)}`, ie(null, Vc);
function Hc(e) {
	return encodeURIComponent(JSON.stringify([e.source, e.sourceHandle]));
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/workflowTemplates.ts
var Uc = "remote-comfyuiWorkflowNode", Wc = {
	image: "remote-imageNode",
	video: "remote-videoNode",
	audio: "remote-audioNode",
	text: "remote-textNode"
}, Gc = /* @__PURE__ */ new Map([
	["IMAGE", "image"],
	["VIDEO", "video"],
	["AUDIO", "audio"],
	["STRING", "text"]
]), Kc = (e) => String(e.data?.label || e.label || "工作流").trim().slice(0, 160) || "工作流";
function qc(e, t) {
	let n = e.data?.outputs?.[t]?.dataType ?? e.data?.handles?.find((e) => e.id === t)?.dataType;
	if (typeof n == "string") return Gc.get(n);
	if (t === "image" || t === "video" || t === "audio" || t === "text") return t;
}
function Jc(e, t, n) {
	let r = new Set(t);
	if (t.some((t) => !e.findNode(t))) throw Error(q("选中的画布节点已变化，请重新选择。"));
	let i = (t) => {
		let n = /* @__PURE__ */ new Set();
		for (let i = t; i && !n.has(i.id); i = i.parentNode ? e.findNode(i.parentNode) : void 0) {
			if (r.has(i.id)) return !0;
			n.add(i.id);
		}
		return !1;
	}, a = e.getNodes.value.filter((e) => e.type === Uc && i(e));
	if (!a.length || a.length > 12) throw Error(q("请选中 1 到 12 个已配置的 ComfyUI 节点，或选中包含这些节点的分组。"));
	let o = /* @__PURE__ */ new Set();
	for (let t of a) {
		let n = t.parentNode ? e.findNode(t.parentNode) : void 0;
		for (; n?.type === "canvasGroup" && i(n) && !o.has(n.id);) o.add(n.id), n = n.parentNode ? e.findNode(n.parentNode) : void 0;
	}
	let s = e.getNodes.value.filter((e) => o.has(e.id)), c = [...s, ...a], l = new Map(c.map((e, t) => [e.id, "n" + (t + 1)])), u = c.filter((e) => !e.parentNode || !l.has(e.parentNode)), d = Math.min(...u.map((e) => e.computedPosition.x)), f = Math.min(...u.map((e) => e.computedPosition.y)), p = (e) => {
		let t = e.parentNode && l.get(e.parentNode) || void 0;
		return {
			parent: t,
			position: t ? {
				x: e.position.x,
				y: e.position.y
			} : {
				x: e.computedPosition.x - d,
				y: e.computedPosition.y - f
			}
		};
	}, m = /* @__PURE__ */ new Map(), h = {};
	if (n) for (let e of s) h[l.get(e.id)] = { nodeId: e.id };
	let g = [], _ = a.map((t) => {
		let r = t.data?.workflowDraft;
		if (!r?.workflowId) throw Error(q("请为「{0}」先选择工作流。", { 0: Kc(t) }));
		let i = e.getEdges.value.filter((e) => e.target === t.id && e.targetHandle === "in"), a = (e) => Hc({
			source: e.source,
			sourceHandle: e.sourceHandle || ""
		}), o = new Map((t.data.referenceOrder?.in || []).map((e, t) => [e, t]));
		i.sort((e, t) => (o.get(a(e)) ?? o.size) - (o.get(a(t)) ?? o.size));
		let s = new Map(i.map((e, t) => [a(e), t + 1])), u = Array.isArray(r.promptModel) && r.promptModel.length ? Bc(r.promptModel, (e) => {
			let n = s.get(e);
			if (!n) throw Error(`「${Kc(t)}」的提示词有已断开的参考，请先修正。`);
			return `{{ref ${n}}}`;
		}) : String(r.prompt || "");
		if ([...u.matchAll(/\{\{ref (\d+)\}\}/g)].some((e) => Number(e[1]) < 1 || Number(e[1]) > i.length)) throw Error(q("「{0}」的提示词有已断开的参考，请先修正。", { 0: Kc(t) }));
		let d = l.get(t.id);
		if (n) {
			h[d] = { nodeId: t.id };
			for (let e of Object.keys(r.mediaSlotPaths || {})) if (!s.has(r.mediaSlots?.[e])) throw Error(q("「{0}」有已断开的固定素材，请重新指定输入。", { 0: Kc(t) }));
		}
		for (let o of i) {
			let i = e.findNode(o.source), s = i && o.sourceHandle && qc(i, o.sourceHandle);
			if (!i || !s) throw Error(q("「{0}」有类型无法确认的输入，请先在原画布核对连线。", { 0: Kc(t) }));
			let u = a(o), f = l.get(i.id);
			if (!f) {
				let e = m.get(u);
				if (!e) {
					let t = m.size;
					e = {
						key: "n" + (c.length + t + 1),
						kind: s,
						title: Kc(i),
						position: {
							x: -360 - Math.floor(t / 5) * 280,
							y: t % 5 * 245
						}
					}, m.set(u, e);
				}
				if (f = e.key, n) {
					let e = i.data?.outputs?.[o.sourceHandle]?.value, n = s === "text" ? e : e?.url;
					if (typeof n != "string" || !n.trim() || n.length > (s === "text" ? 8e3 : 2048)) throw Error(q("「{0}」没有可用的{1}。", {
						0: Kc(i),
						1: q(s === "text" ? "文本" : "素材输出")
					}));
					if (Object.entries(r.mediaSlotPaths || {}).some(([e, t]) => r.mediaSlots?.[e] === u && t !== n)) throw Error(q("「{0}」的素材版本已变化，请在「{1}」重新指定输入。", {
						0: Kc(i),
						1: Kc(t)
					}));
					h[f] = {
						nodeId: i.id,
						outputId: o.sourceHandle,
						value: n
					};
				}
			}
			g.push({
				source: f,
				port: s,
				target: d,
				fields: Object.entries(r.mediaSlots || {}).filter(([, e]) => e === u).map(([e]) => e)
			});
		}
		return {
			key: d,
			kind: "workflow",
			title: Kc(t),
			workflowId: r.workflowId,
			workflowName: String(r.workflowName || "").slice(0, 160),
			prompt: u,
			values: r.values || {},
			...p(t)
		};
	});
	return {
		graph: Te.parse({
			nodes: [
				...s.map((e) => ({
					key: l.get(e.id),
					kind: "group",
					title: Kc(e),
					width: e.dimensions.width || 600,
					height: e.dimensions.height || 340,
					...p(e)
				})),
				..._,
				...m.values()
			],
			edges: g
		}),
		bindings: h
	};
}
function Yc(e, t) {
	return Jc(e, t, !1).graph;
}
function Xc(e, t) {
	return Jc(e, t, !0);
}
function Zc(e, t) {
	return e.split("\n").map((e) => e.split(/(\{\{ref \d+\}\})/g).flatMap((e) => {
		let n = /^\{\{ref (\d+)\}\}$/.exec(e), r = n && t[Number(n[1]) - 1];
		if (!r) return [{
			type: "Write",
			text: e
		}];
		let i = document.createElement("span");
		return i.className = "imageReference", i.dataset.referenceId = r.reference, i.dataset.value = e, i.dataset.workflowTemplateReference = "true", i.textContent = r.label, [{
			type: "Custom",
			html: `<span style="display: inline-block;">${i.outerHTML}</span>`
		}];
	}));
}
async function Qc(e, t, n, r, i) {
	let { graph: a, requestId: o, templateId: s } = n, c = new Map((n.externalInputs || []).map((e) => [e.key, e])), l = new Map(a.nodes.map((e) => [e.key, e]));
	if (c.size !== (n.externalInputs?.length || 0) || [...c].some(([e]) => {
		let t = l.get(e);
		return !t || ![
			"image",
			"video",
			"audio"
		].includes(t.kind);
	})) throw Error(q("工作流引用的素材位置无效。"));
	let u = a.nodes.filter((e) => !c.has(e.key)), d = new Map(a.nodes.map((e) => [e.key, c.get(e.key)?.nodeId || "workbench-workflow-" + o + "-" + e.key])), f = a.nodes.find((e) => e.kind === "workflow"), p = d.get(f.key), m = u.map((e) => d.get(e.key)), h = u.find((e) => e.kind === "group" && !e.parent), g = h && d.get(h.key), _ = m.map((t) => e.findNode(t));
	function v() {
		for (let [t, n] of c) {
			let r = e.findNode(n.nodeId)?.data?.outputs?.[n.outputId];
			if (!r || r.value?.url !== n.expectedPath || Gc.get(r.dataType) !== l.get(t)?.kind) throw Error(q("「{0}」的参考素材版本已变化，请重新选中后发送。", { 0: l.get(t)?.title }));
		}
	}
	if (v(), _.some(Boolean)) {
		if (!_.every((e) => e?.data?.workbenchWorkflowTemplate?.requestId === o && e.data.workbenchWorkflowTemplate.templateId === s)) throw Error(q("这次模板载入涉及的节点已变化，请从模板列表重新发起。"));
		return {
			nodeId: p,
			nodeIds: m,
			groupId: g
		};
	}
	let y = (e) => e.kind === "workflow" ? Uc : e.kind === "group" ? "canvasGroup" : Wc[e.kind];
	if (u.some((e) => e.kind !== "group" && !t.some((t) => t.type === y(e)))) throw Error(q("画布缺少此模板所需的节点，请启用节点插件后重试。"));
	let b = e.viewport.value, x = {
		x: (96 - b.x) / b.zoom,
		y: (162 - b.y) / b.zoom
	}, S = u.filter((e) => !("parent" in e) || !e.parent), C = Math.min(...S.map((e) => e.position.x)), w = Math.min(...S.map((e) => e.position.y)), T = u.map((e) => {
		let t = a.edges.filter((t) => t.target === e.key).map((e) => ({
			...e,
			reference: Hc({
				source: d.get(e.source),
				sourceHandle: c.get(e.source)?.outputId || e.port
			}),
			label: l.get(e.source).title,
			expectedPath: c.get(e.source)?.expectedPath
		})), r = {
			label: e.title,
			workbenchWorkflowTemplate: {
				requestId: o,
				templateId: s
			},
			...e.kind === "workflow" && {
				referenceOrder: { in: t.map((e) => e.reference) },
				workflowDraft: {
					workflowId: e.workflowId,
					workflowName: e.workflowName,
					prompt: e.prompt,
					promptModel: Zc(e.prompt, t),
					values: e.values,
					mediaSlots: Object.fromEntries(t.flatMap((e) => e.fields.map((t) => [t, e.reference]))),
					...c.size > 0 && { mediaSlotPaths: Object.fromEntries(t.flatMap((e) => e.expectedPath ? e.fields.map((t) => [t, e.expectedPath]) : [])) }
				}
			}
		}, i = "parent" in e && e.parent ? d.get(e.parent) : void 0;
		return {
			id: d.get(e.key),
			type: y(e),
			parentNode: i,
			expandParent: !1,
			position: i ? e.position : {
				x: x.x + e.position.x - C,
				y: x.y + e.position.y - w
			},
			...e.kind === "group" && {
				style: {
					width: e.width + "px",
					height: e.height + "px"
				},
				connectable: !1
			},
			data: r,
			selected: n.externalInputs !== void 0 && h ? e.key === h.key : e.key === f.key
		};
	}), E = a.edges.map((e, t) => ({
		id: "workbench-workflow-" + o + "-e" + (t + 1),
		source: d.get(e.source),
		sourceHandle: c.get(e.source)?.outputId || e.port,
		target: d.get(e.target),
		targetHandle: "in"
	}));
	if (E.some((t) => e.findEdge(t.id))) throw Error(q("模板连线标识已被占用，请重新载入。"));
	return await r(async () => {
		i.throwIfAborted(), v(), e.removeSelectedElements(), e.addNodes(T), e.addEdges(E), await I();
	}), {
		nodeId: p,
		nodeIds: m,
		groupId: g
	};
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/useCanvasTools.ts
function $c(e) {
	let t = nt(), n = fe(), r = Pr(), i = 0, a = 0;
	s(t.nodes, () => i++, { deep: 1 }), s(t.edges, () => a++, { deep: 1 });
	let o = zc({
		nodes: () => t.nodes.value,
		edges: () => t.edges.value,
		findNode: t.findNode,
		viewport: () => t.viewport.value,
		selectedCount: () => t.getSelectedNodes.value.length,
		nodeRevision: () => i,
		edgeRevision: () => a,
		canvases: (t) => e.menu().getCanvases(t),
		nodeTypes: () => e.availableNodes.value,
		nodeTools: r,
		nodeToolPermissions: () => Fe.value
	});
	function c(e) {
		let n = t.findNode(e);
		if (!n) throw Error(q("节点不存在：{0}", { 0: e }));
		return n;
	}
	function l(e) {
		let t = c(e);
		return { node: {
			...Lc(t),
			position: {
				x: t.position.x,
				y: t.position.y
			}
		} };
	}
	function u(e) {
		if (!t.snapToGrid.value) return e;
		let [n, r] = t.snapGrid.value;
		return {
			x: Math.round(e.x / n) * n,
			y: Math.round(e.y / r) * r
		};
	}
	return {
		createCanvasContext: d,
		getNodeRevision: () => i
	};
	function d(n, r, i) {
		let a;
		return {
			get id() {
				return a?.id ?? e.getCanvasBinding().id;
			},
			tools: [],
			getNodeLabel(e) {
				if (a) return a.getNodeLabel?.(e);
				let n = t.findNode(e), r = n?.data.label ?? n?.label;
				return typeof r == "string" && r.trim() ? r : void 0;
			},
			async call(t, o) {
				if (a) return a.call(t, o);
				let s = t.name === "addCanvas" || t.name === "switchCanvas" || t.name === "renameCanvas", c = AbortSignal.any([
					i,
					...s ? [] : [r],
					...t.name === "transcribeAudio" ? [] : [AbortSignal.timeout(t.name === "developPlugin" ? 36e4 : 12e4)],
					...o ? [o] : []
				]), l = () => {};
				try {
					return r.throwIfAborted(), n = e.getCanvasBinding().id, c.throwIfAborted(), await Promise.race([Promise.resolve().then(async () => {
						r.throwIfAborted();
						let i = await f(t, c, n);
						if (c.throwIfAborted(), s) {
							let t = e.resolveCanvasContext?.(String(i));
							if (t) return a = t, t.call({
								name: "getCanvas",
								args: {}
							}, c);
							let o = e.getCanvasBinding();
							if (o.id !== i) throw Object.assign(Error(q("画布已再次切换，请重新发送消息")), { code: "CANVAS_UNAVAILABLE" });
							n = o.id, r = o.signal, r.throwIfAborted(), i = await f({
								name: "getCanvas",
								args: {}
							}, c, n);
						}
						return !(t.name === "groupTimeline" && typeof t.args.action == "string" && [
							"inspectTimeline",
							"readCaptionText",
							"readFrameSamples",
							"readMusicBeats",
							"readStickerAsset",
							"readClipAssets",
							"readVideoEditSource",
							"importVideoEditResult",
							"importProjectAudio",
							"previewTimeline",
							"editTimeline",
							"prepareExport",
							"readDeliverySequences",
							"captureProjectHandoff",
							"startAgentExport",
							"agentExportStatus",
							"prepareCaptions"
						].includes(t.args.action)) && !ye(t.name, t.args) && !Pc(t.name) && ![
							"selectNodes",
							"transcribeAudio",
							"developPlugin",
							"workflowTemplateSnapshot",
							"workflowChainSnapshot"
						].includes(t.name) && await e.flushSave(), c.throwIfAborted(), r.throwIfAborted(), i;
					}), new Promise((e, t) => {
						l = () => t(c.reason), c.addEventListener("abort", l, { once: !0 });
					})]);
				} catch (e) {
					throw o?.aborted ? o.reason : r.aborted || i.aborted || c.aborted ? Object.assign(Error(e instanceof Error ? e.message : q("画布已不可用，请重新发送消息")), { code: "CANVAS_UNAVAILABLE" }) : e;
				} finally {
					c.removeEventListener("abort", l);
				}
			}
		};
	}
	async function f(i, a, s) {
		if (a.throwIfAborted(), !s && ![
			"getCanvas",
			"addCanvas",
			"switchCanvas",
			"developPlugin"
		].includes(i.name)) throw Error(q("请先选择画布"));
		if (Pc(i.name)) return await I(), a.throwIfAborted(), o(i, s, a);
		switch (i.name) {
			case "workflowTemplateSnapshot": return Yc(t, J.workflowTemplateSnapshot.parse(i.args).nodeIds);
			case "workflowChainSnapshot": return Xc(t, J.workflowChainSnapshot.parse(i.args).nodeIds);
			case "insertWorkflowTemplate": return Qc(t, e.availableNodes.value, J.insertWorkflowTemplate.parse(i.args), e.batchCanvas, a);
			case "developPlugin": {
				let t = Tc.parse(i.args), r = n.project?.directory;
				if (!r) throw Error(q("请先选择工作目录"));
				let o = (e = t.action, n) => vn({
					method: "POST",
					url: "/api/plugins/develop",
					data: {
						directory: r,
						...t,
						action: e,
						installDigest: n
					},
					signal: a,
					timeout: 36e4
				});
				if (t.action === "upload") throw Error(q("当前工作台不提供插件市场上传。"));
				if (t.action !== "install") return o();
				let s = await o("previewInstall");
				if (!s || s.type !== "node" && s.type !== "tool" || !s.fileName || !/^[a-f0-9]{64}$/.test(s.digest)) throw Error(q("安装接口未返回有效的插件名称"));
				let c = await Oc({
					type: s.type,
					name: s.fileName,
					source: `${r}/${t.path}`
				}, a);
				if (a.throwIfAborted(), !c) return {
					installed: !1,
					status: "declined"
				};
				let l = await o("install", s.digest);
				try {
					a.throwIfAborted();
					let { type: t, name: n } = l;
					if (t !== "node" && t !== "tool" || typeof n != "string" || !/^[a-z][a-zA-Z0-9]*$/.test(n)) throw Error(q("安装接口未返回有效的插件名称"));
					return await e.reloadPlugin(t, n), {
						...l,
						installed: !0,
						refreshed: !0,
						...t === "tool" ? { nextTurn: !0 } : {}
					};
				} catch (e) {
					return {
						...l,
						installed: !0,
						refreshed: !1,
						refreshError: e instanceof Error ? e.message : String(e)
					};
				}
			}
			case "transcribeAudio": {
				let { path: e, lang: t } = Sc.parse(i.args);
				if (!Yr()) throw Error(q("当前浏览器或 WebView 不支持音频文件语音识别"));
				let r = n.project?.directory;
				if (!r) throw Error(q("请先选择工作目录"));
				let o = await _n(r).read(e);
				if (a.throwIfAborted(), !o.byteLength || o.byteLength > 104857600) throw Error(q("音频不能为空且不能超过 100 MB"));
				let s = URL.createObjectURL(new Blob([o]));
				try {
					return await Zr(s, {
						lang: t,
						signal: a
					});
				} finally {
					URL.revokeObjectURL(s);
				}
			}
			case "addCanvas": {
				let { name: t } = J.addCanvas.parse(i.args);
				return e.menu().addCanvas(t, a);
			}
			case "switchCanvas": {
				let { canvasId: t } = J.switchCanvas.parse(i.args);
				return await e.menu().switchCanvas(t, a), t;
			}
			case "renameCanvas": {
				let { canvasId: t = s, name: n } = J.renameCanvas.parse(i.args), r = n.trim(), o = e.menu().peekCanvases().find((e) => e.id === t)?.name === r ? t : `${t.slice(0, t.lastIndexOf("/") + 1)}${r}.json`;
				return await e.menu().renameCanvas(t, r, a), t === s ? o : s;
			}
			case "addNode": {
				let n = J.addNode.parse(i.args), r = e.availableNodes.value.find((e) => e.type === n.type);
				if (!r) throw Error(q("节点类型未启用或尚未加载，请先查询 getCanvas"));
				let o = crypto.randomUUID(), s = n.position ?? uc(t, t.getNodes.value);
				return t.addNodes({
					id: o,
					type: r.type,
					position: u(s),
					data: { label: n.label ?? r.label }
				}), await I(), a.throwIfAborted(), dc(t, [o]), l(o);
			}
			case "deleteNodes": {
				let { nodeIds: e } = J.deleteNodes.parse(i.args), n = new Set(e), r = e.map(c);
				r.forEach((e) => {
					if (e.deletable === !1) throw Error(q("节点不允许删除：{0}", { 0: e.id }));
					if (t.getNodes.value.some((t) => t.parentNode === e.id && !n.has(t.id))) throw Error(q("请先删除此节点的子节点：{0}", { 0: e.id }));
					if (t.getConnectedEdges(e.id).some((e) => e.deletable === !1)) throw Error(q("节点存在不可删除的连接：{0}", { 0: e.id }));
				});
				for (let e of r) if (await wr(e.id, t).emit("delete"), a.throwIfAborted(), t.findNode(e.id) !== e) throw Error(q("节点已被替换，请重新查询画布"));
				let o = t.getEdges.value.filter((e) => n.has(e.source) || n.has(e.target)).map((e) => e.id);
				return t.removeNodes(e, !0), await I(), {
					nodeIds: e,
					removedEdgeIds: o.slice(0, 100),
					removedEdgeCount: o.length,
					truncated: o.length > 100
				};
			}
			case "moveNodes": {
				let { moves: e } = J.moveNodes.parse(i.args);
				return e.forEach((e) => {
					if (c(e.nodeId).draggable === !1) throw Error(q("节点不允许移动：{0}", { 0: e.nodeId }));
				}), e.forEach((e) => t.updateNode(e.nodeId, { position: u(e.position) })), await I(), { nodes: e.map((e) => l(e.nodeId)) };
			}
			case "renameNodes": {
				let { renames: e } = J.renameNodes.parse(i.args);
				return e.forEach((e) => c(e.nodeId)), e.forEach((e) => t.updateNodeData(e.nodeId, { label: e.label })), await I(), { nodes: e.map((e) => l(e.nodeId)) };
			}
			case "connectNodes": {
				let { connections: e, replaceEdgeIds: n } = J.connectNodes.parse(i.args), r = new Set(n), o = new Set(e.map((e) => e.target));
				for (let e of r) {
					let n = t.findEdge(e);
					if (!n || !o.has(n.target) || n.deletable === !1) throw Error(q("当前批次无法替换连线：{0}", { 0: e }));
				}
				let s = t.getEdges.value.filter((e) => !r.has(e.id)), l = e.map(({ edgeId: e, ...n }) => {
					let i = c(n.source), a = c(n.target);
					if (!t.nodesConnectable.value || i.connectable === !1 || a.connectable === !1) throw Error(q("节点不允许连接：{0} -> {1}", {
						0: n.source,
						1: n.target
					}));
					let o = s.find((e) => e.source === n.source && e.target === n.target && e.sourceHandle === n.sourceHandle && e.targetHandle === n.targetHandle);
					if (o) return {
						id: o.id,
						connection: n,
						isNew: !1
					};
					if (e && (r.has(e) || s.some((t) => t.id === e))) throw Error(q("连线编号已被占用：{0}", { 0: e }));
					if (!mr(n, {
						sourceNode: i,
						targetNode: a,
						nodes: t.getNodes.value,
						edges: s
					})) throw Error(q("连接无效：{0} -> {1}，请检查端口方向、数据类型以及目标节点的连接规则", {
						0: n.source,
						1: n.target
					}));
					let l = e ?? crypto.randomUUID();
					return s.push({
						...n,
						id: l,
						type: "default",
						selected: !1,
						data: {},
						events: {},
						sourceNode: i,
						targetNode: a,
						sourceX: i.computedPosition.x,
						sourceY: i.computedPosition.y,
						targetX: a.computedPosition.x,
						targetY: a.computedPosition.y
					}), {
						id: l,
						connection: n,
						isNew: !0
					};
				});
				return a.throwIfAborted(), r.size ? t.setEdges(s) : t.addEdges(l.filter((e) => e.isNew).map((e) => ({
					id: e.id,
					...e.connection
				}))), await I(), { edges: l.map((e) => Rc(t.findEdge(e.id))) };
			}
			case "deleteEdges": {
				let { edgeIds: e } = J.deleteEdges.parse(i.args);
				e.forEach((e) => {
					let n = t.findEdge(e);
					if (!n) throw Error(q("连线不存在：{0}", { 0: e }));
					if (n.deletable === !1) throw Error(q("连线不允许删除：{0}", { 0: e }));
				});
				let n = [...new Set(e.flatMap((e) => {
					let n = t.findEdge(e);
					return [n.source, n.target];
				}))];
				return t.removeEdges(e), await I(), {
					edgeIds: e,
					nodes: n.map((e) => l(e))
				};
			}
			case "selectNodes": {
				let { nodeIds: e } = J.selectNodes.parse(i.args), n = e.map(c);
				if (n.some((e) => e.selectable === !1)) throw Error(q("节点不允许选择"));
				t.removeSelectedElements(), t.addSelectedNodes(n), await I();
				let r = t.getSelectedNodes.value;
				return {
					selectedNodeIds: r.slice(0, 100).map((e) => e.id),
					selectedCount: r.length,
					truncated: r.length > 100
				};
			}
			case "canvasHistory": return e.canvasHistory(J.canvasHistory.parse(i.args).direction);
			case "groupTimeline": return e.groupTimeline(J.groupTimeline.parse(i.args), a);
			case "selectionAction": return e.selectionAction(J.selectionAction.parse(i.args));
			case "arrangeCanvas": {
				J.arrangeCanvas.parse(i.args);
				let { arrangedNodeIds: e, viewport: n } = await oc(t, a);
				return {
					arrangedNodeIds: e.slice(0, 100),
					arrangedCount: e.length,
					truncated: e.length > 100,
					viewport: n
				};
			}
			case "fitCanvas": {
				let { nodeIds: e } = J.fitCanvas.parse(i.args);
				e?.forEach(c), await I(), a.throwIfAborted(), t.updateNodeInternals(e ?? t.getNodes.value.map((e) => e.id));
				let n = await t.fitView({
					nodes: e,
					padding: .2,
					duration: 0
				});
				return a.throwIfAborted(), {
					fitted: n,
					nodeIds: e?.slice(0, 100),
					nodeCount: e?.length ?? t.nodes.value.length,
					truncated: (e?.length ?? 0) > 100,
					viewport: { ...t.viewport.value }
				};
			}
			case "nodeTools": {
				let e = J.nodeTools.parse(i.args);
				if (!be(e.name, Fe.value)) throw Error(q("Agent 已禁止调用节点函数 {0}，请在顶部节点工具控制中调整权限", { 0: e.name }));
				return r().call(e, a);
			}
			default: throw Error(q("未知画布操作：{0}", { 0: i.name }));
		}
	}
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/useCanvasHistory.ts
function el(e, t) {
	let n = te([]), r = z(-1), i = z(!1), a = z(0), o = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set([
		"data",
		"computedPosition",
		"handleBounds",
		"selected",
		"dimensions",
		"isParent",
		"resizing",
		"dragging",
		"events",
		"initialized"
	]), u = /* @__PURE__ */ new Set([
		"data",
		"selected",
		"sourceNode",
		"targetNode",
		"sourceX",
		"sourceY",
		"targetX",
		"targetY",
		"events",
		"initialized"
	]), d = 0, f = !1, p = w(() => !!t() && !i.value && !a.value && r.value > 0), m = w(() => !!t() && !i.value && !a.value && r.value < n.value.length - 1);
	function h() {
		e.getNodes.value.forEach((e) => o.set(e.id, e)), e.getEdges.value.forEach((e) => c.set(e.id, e));
		let t = (e, t) => Object.fromEntries(Object.entries(e).filter(([e]) => !t.has(e))), n = JSON.stringify({
			nodes: e.getNodes.value.map((e) => ({
				...t(e, l),
				data: Tn(e.data)
			})),
			edges: e.getEdges.value.map((e) => t(e, u))
		});
		return {
			...JSON.parse(n),
			key: n
		};
	}
	function g() {
		if (!t() || i.value || a.value) return;
		let e = h();
		if (e.key === n.value[r.value]?.key) return;
		n.value = [...n.value.slice(0, r.value + 1), e].slice(-101), r.value = n.value.length - 1;
		let s = new Set(n.value.flatMap((e) => e.nodes.map((e) => e.id))), l = new Set(n.value.flatMap((e) => e.edges.map((e) => e.id)));
		for (let e of o.keys()) s.has(e) || o.delete(e);
		for (let e of c.keys()) l.has(e) || c.delete(e);
	}
	let _ = it(g, 0);
	function v(e, t, n) {
		for (let r of Object.keys(e)) !n.has(r) && !Object.hasOwn(t, r) && typeof Reflect.get(e, r) != "function" && Reflect.deleteProperty(e, r);
		for (let [r, i] of Object.entries(t)) n.has(r) || Reflect.set(e, r, i);
	}
	async function y(o) {
		let s = n.value[o];
		if (!s || !t() || i.value || a.value) return;
		let f = JSON.parse(JSON.stringify(s)), p = d, m = h(), y = new Set(f.nodes.map((e) => e.id)), b = e.getNodes.value.filter((e) => !y.has(e.id));
		i.value = !0, _.cancel();
		try {
			for (let t of b) if (await wr(t.id, e).emit("save"), p !== d || (await wr(t.id, e).emit("delete"), p !== d)) return;
			if (h().key !== m.key || b.some((t) => e.findNode(t.id) !== t)) throw Error(q("画布已发生变化，请重新撤销或重做"));
			if (e.setNodes(f.nodes.map((t) => {
				let n = e.findNode(t.id);
				if (n) return v(n, t, l), En(n.data, t.data || {}), n;
				let r = JSON.parse(JSON.stringify(t.data ?? {}));
				Object.hasOwn(t.data ?? {}, "label") ? r.label = t.data.label : delete r.label;
				let i = {
					...t,
					data: r
				};
				return Reflect.deleteProperty(i, "initialized"), i;
			})), e.setEdges(f.edges.map((t) => {
				let n = e.findEdge(t.id);
				return n ? (v(n, t, u), n) : {
					...t,
					data: JSON.parse(JSON.stringify(c.get(t.id)?.data ?? t.data ?? {}))
				};
			})), await I(), p !== d) return;
			n.value[o] = h(), r.value = o;
		} finally {
			p === d && (_.cancel(), i.value = !1, g());
		}
	}
	async function b() {
		_.cancel(), g(), p.value && await y(r.value - 1);
	}
	async function x() {
		_.cancel(), g(), m.value && await y(r.value + 1);
	}
	async function S(e) {
		if (!t() || i.value) throw Error(q("画布尚未就绪"));
		_.cancel(), g();
		let n = d;
		a.value++;
		try {
			await e();
		} finally {
			await I(), n === d && (a.value--, _.cancel(), g());
		}
	}
	return e.onNodeDragStart(() => {
		!t() || i.value || f || (_.cancel(), g(), f = !0, a.value++);
	}), e.onNodeDragStop(async () => {
		if (!f) return;
		let e = d;
		f = !1, await I(), e === d && (a.value--, _.cancel(), g());
	}), s(t, (e) => {
		d++, _.cancel(), n.value = [], r.value = -1, o.clear(), c.clear(), i.value = !1, a.value = 0, f = !1, e && g();
	}, {
		immediate: !0,
		flush: "sync"
	}), j(() => {
		d++, _.cancel();
	}), {
		canUndo: p,
		canRedo: m,
		record: _,
		commit: g,
		undo: b,
		redo: x,
		batch: S,
		getRetainedNodes: () => [...o.values(), ...e.getNodes.value]
	};
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/groupMedia.ts
function tl(e) {
	return Object.entries(e.data?.outputs ?? {}).flatMap(([t, n]) => {
		if (!hr(n) || n.dataType !== "IMAGE" && n.dataType !== "VIDEO" && n.dataType !== "AUDIO") return [];
		let { url: r, mimeType: i } = n.value;
		return /^[\\/]|^[a-z][a-z\d+.-]*:|[\x00-\x1f]/i.test(r) || r.split(/[\\/]/).includes("..") ? [] : [{
			key: JSON.stringify([
				e.id,
				t,
				r
			]),
			name: e.data?.label || r.split(/[\\/]/).at(-1) || r,
			kind: n.dataType,
			path: r,
			mimeType: i
		}];
	});
}
function nl(e) {
	if (Array.isArray(e)) return e.filter((e) => typeof e?.key == "string" && typeof e.name == "string" && typeof e.path == "string" && (e.kind === "VIDEO" && /^deepoperation\/[\w.-]+\.(mp4|webm|mov|m4v)$/i.test(e.path) && [
		"video/mp4",
		"video/webm",
		"video/quicktime"
	].includes(e.mimeType) || e.kind === "AUDIO" && (typeof e.anchor == "string" || e.soundtrack === !0 || e.voiceTrack === !0) && /^deepoperation\/[\w.-]+\.(mp3|mp4|wav|aac|flac|m4a|ogg|opus)$/i.test(e.path) && [
		"audio/mpeg",
		"audio/wav",
		"audio/aac",
		"audio/flac",
		"audio/mp4",
		"audio/ogg"
	].includes(e.mimeType)));
}
function rl(e, t) {
	let n = nl(e.data?.agentEditSources);
	if (n) return n;
	let r = rc([e], t).filter((t) => t.id !== e.id);
	return r.sort((e, t) => e.computedPosition.y - t.computedPosition.y || e.computedPosition.x - t.computedPosition.x), r.flatMap(tl);
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/nodeClipboard.ts
var il = /^toonflow:paste-node:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
async function al() {
	return new Promise((e, t) => {
		let n = indexedDB.open("toonflow.nodeClipboard", 1);
		n.onupgradeneeded = () => n.result.createObjectStore("nodes"), n.onsuccess = () => e(n.result), n.onerror = () => t(n.error);
	});
}
async function ol(e) {
	let t = await al();
	try {
		return await new Promise((n, r) => {
			let i = t.transaction("nodes", e ? "readwrite" : "readonly"), a = i.objectStore("nodes"), o = e ? a.put(e, "latest") : a.get("latest");
			i.oncomplete = () => n(e ?? o.result), i.onabort = () => r(i.error ?? Error(q("节点剪贴数据读写失败")));
		});
	} finally {
		t.close();
	}
}
function sl(e, t) {
	return cl([{
		...e,
		id: crypto.randomUUID(),
		position: {
			x: 0,
			y: 0
		}
	}], [], t);
}
async function cl(e, t, n) {
	if (!n) throw Error(q("请先打开项目"));
	if (!e.length || e.some((e) => !e.type)) throw Error(q("节点类型无效"));
	let r = `toonflow:paste-node:${crypto.randomUUID()}`, i = new Set(e.map((e) => e.id));
	await ol({
		command: r,
		directory: n,
		...JSON.parse(JSON.stringify({
			nodes: e.map((e) => {
				let { computedPosition: t, handleBounds: n, selected: r, dimensions: i, isParent: a, resizing: o, dragging: s, events: c, initialized: l, ...u } = e, { mediaTask: d, ...f } = u.data ?? {};
				return {
					...u,
					data: f
				};
			}),
			edges: t.filter((e) => i.has(e.source) && i.has(e.target)).map((e) => {
				let { selected: t, sourceNode: n, targetNode: r, sourceX: i, sourceY: a, targetX: o, targetY: s, events: c, ...l } = e;
				return l;
			})
		}))
	}), await yn(r);
}
async function ll(e, t) {
	if (!il.test(e)) return;
	let n = await ol();
	if (!n || n.command !== e) throw Error(q("节点剪贴数据已失效，请重新复制"));
	let r = n.nodes ?? (n.node ? [{
		...n.node,
		id: "clipboardNode",
		position: {
			x: 0,
			y: 0
		}
	}] : void 0), i = n.edges ?? [];
	if (!Array.isArray(r) || !r.length || !Array.isArray(i) || r.some((e) => !e || typeof e.id != "string" || !e.id || typeof e.type != "string" || !e.type || !e.data || typeof e.data != "object" || Array.isArray(e.data) || !e.position || !Number.isFinite(e.position.x) || !Number.isFinite(e.position.y) || e.parentNode !== void 0 && (typeof e.parentNode != "string" || e.parentNode === e.id))) throw Error(q("节点剪贴数据格式错误，请重新复制"));
	let a = new Set(r.map((e) => e.id));
	if (a.size !== r.length || r.some((e) => e.parentNode !== void 0 && !a.has(e.parentNode)) || i.some((e) => !e || typeof e.id != "string" || !e.id || !a.has(e.source) || !a.has(e.target) || e.sourceHandle != null && typeof e.sourceHandle != "string" || e.targetHandle != null && typeof e.targetHandle != "string") || new Set(i.map((e) => e.id)).size !== i.length) throw Error(q("节点剪贴数据格式错误，请重新复制"));
	let o = new Map(r.map((e) => [e.id, e.parentNode])), s = /* @__PURE__ */ new Set();
	for (let e of r) {
		let t = /* @__PURE__ */ new Set(), n = e.id;
		for (; n && !s.has(n);) {
			if (t.has(n)) throw Error(q("节点剪贴数据格式错误，请重新复制"));
			t.add(n), n = o.get(n);
		}
		t.forEach((e) => s.add(e));
	}
	if (r.some((e) => e.data.studioDocumentId || e.data.studioWebId || nl(e.data.agentEditSources)?.length || Object.values(e.data.outputs ?? {}).some((e) => hr(e) && typeof e.value == "object" && !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(e.value.url))) && n.directory !== t) throw Error(n.directory ? q("此节点引用工作区文件，不能跨项目粘贴") : q("节点剪贴数据缺少工作目录，请重新复制"));
	return {
		nodes: r,
		edges: i
	};
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/canvasFiles.ts
function ul(e, t, n = (e) => e) {
	if (e.data && delete e.data.mediaTask, e.data) {
		if (e.data.workflowDraft && delete e.data.workflowDraft.pending, e.data.workflow?.status === "completed" ? delete e.data.workflow.requestId : delete e.data.workflow, typeof e.data.projectCard?.text == "string" && (e.data.textSnapshot = e.data.projectCard.text, delete e.data.textPath), e.data.deskOwner && (delete e.data.projectCard, delete e.data.deskOwner, delete e.data.deskOriginal, delete e.data.deskPosition, delete e.data.deskLabel, delete e.data.deskPrompt), e.data.other?.itemId) {
			e.data.other = { ...e.data.other };
			for (let t of [
				"itemId",
				"index",
				"sourceText",
				"expectedPrompt",
				"expectedDuration",
				"expectedShotKey"
			]) delete e.data.other[t];
		}
		if (delete e.data.videoHistoryLink, delete e.data.videoHistoryActiveId, e.data.deskShotSource) {
			let n = t.get(e.data.deskShotSource);
			n ? e.data.deskShotSource = n : delete e.data.deskShotSource;
		}
	}
	dl(e, t, n);
}
function dl(e, t, n = (e) => e) {
	let r = (e) => {
		try {
			let n = JSON.parse(decodeURIComponent(e));
			if (Array.isArray(n) && n.length === 2 && t.has(n[0])) return encodeURIComponent(JSON.stringify([t.get(n[0]), n[1]]));
		} catch {}
		return e;
	};
	if (e.data?.referenceOrder && typeof e.data.referenceOrder == "object") for (let [t, n] of Object.entries(e.data.referenceOrder)) Array.isArray(n) && (e.data.referenceOrder[t] = n.map((e) => typeof e == "string" ? r(e) : e));
	for (let t of [e.data?.promptModel, e.data?.workflowDraft?.promptModel]) if (Array.isArray(t)) {
		for (let e of t) if (Array.isArray(e)) for (let t of e) t?.type === "Custom" && typeof t.html == "string" && (t.html = t.html.replace(/(data-reference-id=["'])([^"']+)(["'])/g, (e, t, n, i) => t + r(n) + i));
	}
	let i = e.data?.workflowDraft?.mediaSlots;
	if (i) for (let [e, t] of Object.entries(i)) typeof t == "string" && (i[e] = r(t));
	if (Array.isArray(e.data?.groupEdits)) {
		for (let r of e.data.groupEdits) if (typeof r?.key == "string") try {
			let e = JSON.parse(r.key);
			Array.isArray(e) && e.length === 3 && e.every((e) => typeof e == "string") && t.has(e[0]) && (r.key = JSON.stringify([
				t.get(e[0]),
				e[1],
				n(e[2])
			]));
		} catch {}
	}
	if (Array.isArray(e.data?.agentEditSources)) for (let n of e.data.agentEditSources) {
		let e = t.get(n?.originNodeId);
		e && (n.originNodeId = e);
	}
}
async function fl(e, t, n) {
	let r = [""];
	for (let i of r) {
		let { entries: a } = await e.list(i, n);
		for (let i of a) if (n?.throwIfAborted(), !(i.path === t || i.path.startsWith(`${t}/`))) {
			if (i.type === "directory") ["assets", ".agent"].includes(i.name.toLowerCase()) || r.push(i.path);
			else if (/\.json$/i.test(i.name) && await $t(e, i.path, n)) return {
				id: i.path,
				name: i.name.slice(0, -5)
			};
		}
	}
}
async function pl(e, t = "", n = {}) {
	let { signal: r, onError: i } = n;
	r?.throwIfAborted();
	let a = t ? (await e.list(t.slice(0, t.lastIndexOf("/") + 1), r)).entries.filter((e) => e.path === t) : (await e.list("", r)).entries;
	if (r?.throwIfAborted(), t && !a.length) throw Error(q("文件或目录不存在"));
	let o = [];
	for (let t = 0; t < a.length; t++) {
		r?.throwIfAborted();
		let n = a[t];
		try {
			if (n.type === "directory") {
				n.name.toLowerCase() !== "assets" && a.push(...(await e.list(n.path, r)).entries);
				continue;
			}
			if (!/\.json$/i.test(n.name) || !await $t(e, n.path, r)) continue;
			let t = await e.readJson(n.path, r);
			if (r?.throwIfAborted(), t?.toonflowCanvas !== !0 || !Array.isArray(t.nodes) || !Array.isArray(t.edges) || !t.viewport || ![
				t.viewport.x,
				t.viewport.y,
				t.viewport.zoom
			].every(Number.isFinite) || t.viewport.zoom <= 0 || t.nodes.some((e) => !e || typeof e.id != "string" || !e.id || /[\\/\0]/.test(e.id) || [".", ".."].includes(e.id))) throw Error(q("画布文件格式无效：{0}", { 0: n.path }));
			let i = new Set(t.nodes.map((e) => e.id));
			if (i.size !== t.nodes.length || t.edges.some((e) => !e || !i.has(e.source) || !i.has(e.target))) throw Error(q("画布节点或连线无效：{0}", { 0: n.path }));
			o.push({
				id: n.path,
				name: n.name.slice(0, -5),
				data: t
			});
		} catch (e) {
			if (r?.throwIfAborted(), !i || _e.isCancel(e) || e instanceof Error && e.name === "AbortError") throw e;
			i(n.path, e);
		}
	}
	return o;
}
async function ml(e, t, n) {
	let r = await pl(e, t);
	if (!r.length) return await e.copy(t, n), [];
	let i = `.toonflowCopy${crypto.randomUUID()}`, a = r.length ? (await e.list()).entries : [], o = a.some((e) => e.type === "directory" && e.path === "assets") ? (await e.list("assets")).entries : [], s = new Set(o.filter((e) => e.type === "directory").map((e) => e.name)), c = [], l = !1, u = !1;
	try {
		await e.copy(t, i), u = !0;
		for (let o of r) {
			let r = new Map(o.data.nodes.map((e) => [e.id, crypto.randomUUID()])), u = /* @__PURE__ */ new Map();
			for (let [t, n] of r) {
				if (!s.has(t)) continue;
				let r = `assets/${n}`;
				await e.copy(`assets/${t}`, r), c.push(r), u.set(`assets/${t}`, r);
			}
			let d = (e) => {
				let t = e.replaceAll("\\", "/");
				for (let [e, n] of u) if (t === e || t.startsWith(`${e}/`)) return n + t.slice(e.length);
				return e;
			}, f = (e) => typeof e == "string" ? d(e) : Array.isArray(e) ? e.map(f) : e && typeof e == "object" ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, f(t)])) : e;
			for (let t of o.data.nodes) {
				let n = t.id, i = t.data?.textPath;
				if (t.id = r.get(n), t.parentNode &&= r.get(t.parentNode) ?? t.parentNode, Object.assign(t, { selected: !1 }), Reflect.deleteProperty(t, "initialized"), t.data = f(t.data), typeof i == "string") {
					let n = `assets/${t.id}/content.md`;
					d(i) !== n && (!a.some((e) => e.path === "assets") && !l && (l = await e.mkdir("assets").then(() => !0, (e) => {
						if (e.response?.data?.data?.code !== "EEXIST") throw e;
						return !1;
					}), a.push({
						name: "assets",
						path: "assets",
						type: "directory"
					})), c.includes(`assets/${t.id}`) || (await e.mkdir(`assets/${t.id}`), c.push(`assets/${t.id}`)), await e.copy(i, n)), t.data.textPath = n;
				}
				ul(t, r, d);
			}
			for (let e of o.data.edges) Object.assign(e, {
				id: crypto.randomUUID(),
				source: r.get(e.source),
				target: r.get(e.target),
				selected: !1
			});
			let p = o.id.slice(t.length);
			await e.writeJson(i + p, o.data), o.id = n + p, o.name = o.id.split("/").at(-1).slice(0, -5);
		}
		return await e.rename(i, n), u = !1, r.map(({ id: e, name: t }) => ({
			id: e,
			name: t
		}));
	} catch (t) {
		let r = await Promise.allSettled([...c, ...u ? [i] : []].map((t) => e.remove(t, !0)));
		throw l && r.push(...await Promise.allSettled([e.remove("assets")])), r.some((e) => e.status === "rejected") ? Error(q("复制失败且部分副本未能清理，请检查“{0}”：{1}", {
			0: n,
			1: t instanceof Error ? t.message : q("文件操作失败")
		})) : t;
	}
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/selectionConnections.ts
function hl(e, t, n, r, i) {
	if (!e.length || !n.includes(t) || t.connectable === !1 || e.some((e) => !n.includes(e) || e.id === t.id || e.connectable === !1)) return;
	let a = t.data.handles?.filter((e) => e.type === "target" && e.userConnectable !== !1 && (i === void 0 || e.id === i)) ?? [], o = [...r], s = [];
	function c(r) {
		if (r === e.length) return !0;
		let i = e[r], l = (i.data.handles ?? []).filter((e) => e.type === "source" && e.userConnectable !== !1).flatMap((e) => a.filter((t) => pr(e.dataType, t.dataType)).map((n) => ({
			source: i.id,
			sourceHandle: e.id,
			target: t.id,
			targetHandle: n.id
		})));
		if (l.some((e) => o.some((t) => t.source === e.source && t.target === e.target && t.sourceHandle === e.sourceHandle && t.targetHandle === e.targetHandle))) return c(r + 1);
		for (let e of l) if (mr(e, {
			sourceNode: i,
			targetNode: t,
			nodes: n,
			edges: o
		})) {
			if (s.push(e), o.push({
				...e,
				id: crypto.randomUUID(),
				type: "default",
				selected: !1,
				data: {},
				events: {},
				sourceNode: i,
				targetNode: t,
				sourceX: i.computedPosition.x,
				sourceY: i.computedPosition.y,
				targetX: t.computedPosition.x,
				targetY: t.computedPosition.y
			}), c(r + 1)) return !0;
			s.pop(), o.pop();
		}
		return !1;
	}
	return c(0) ? s : void 0;
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/components/selectionHandle.vue?vue&type=script&setup=true&lang.ts
var gl = {
	key: 0,
	class: "selectionConnection",
	"aria-hidden": "true"
}, _l = ["d"], vl = ["aria-label", "onKeydown"], yl = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "selectionHandle",
	props: { nodes: {} },
	emits: ["start", "release"],
	setup(e, { expose: n, emit: r }) {
		let a = e, o = r, s = nt(), { getSelectedNodes: l, nodesSelectionActive: u, userSelectionActive: d, viewport: p } = s, h = c("selectionConnection"), _ = w(() => a.nodes ?? l.value), v = te([]), b = w(() => rc(v.value.length ? v.value : _.value, s.getNodes.value).filter((e) => e.type !== "canvasGroup")), x = z(), S = te(), C = z(!1), T = w(() => {
			let e = Z(v.value.length ? v.value : _.value), { x: t, y: n, zoom: r } = p.value;
			return {
				x: t + (e.x + e.width + 8) * r,
				y: n + (e.y + e.height / 2) * r
			};
		}), D = w(() => ({
			left: `${T.value.x}px`,
			top: `${T.value.y}px`,
			transform: `translate(-50%, -50%) scale(${p.value.zoom})`
		})), j = w(() => S.value && S.value.handleType !== "source" && s.nodesConnectable.value ? hl(b.value, S.value.node, s.getNodes.value, s.getEdges.value, S.value.handleId) : void 0), M = w(() => x.value ? X({
			sourceX: T.value.x,
			sourceY: T.value.y,
			sourcePosition: Xe.Right,
			targetX: x.value.x,
			targetY: x.value.y,
			targetPosition: Xe.Left
		})[0] : ""), N;
		function P() {
			N && h.value === N && (h.value = void 0), N = void 0;
		}
		m(() => {
			let e = S.value;
			if (!C.value || !e) {
				P();
				return;
			}
			let t = new Set([...j.value ?? [], ...s.getEdges.value.filter((t) => t.target === e.node.id && b.value.some((e) => e.id === t.source))].map((e) => e.targetHandle)), n = (e.node.data.handles ?? []).filter((n) => e.handleType ? n.id === e.handleId && n.type === e.handleType : n.type === "target" && (!j.value || t.has(n.id)));
			N = {
				nodeId: e.node.id,
				handles: n,
				status: j.value ? "valid" : "invalid"
			}, h.value = N;
		});
		function F() {
			C.value = !1, P(), v.value = [], x.value = void 0, S.value = void 0;
		}
		function I(e) {
			e.button === 0 && s.nodesConnectable.value && b.value.length && (o("start"), v.value = [..._.value], C.value = !0, e.currentTarget.focus({ preventScroll: !0 }), e.currentTarget.setPointerCapture(e.pointerId), L(e));
		}
		function L(e) {
			if (!C.value) return;
			let t = s.vueFlowRef.value.getBoundingClientRect();
			x.value = {
				x: e.clientX - t.left,
				y: e.clientY - t.top
			};
			let n = document.elementFromPoint(e.clientX, e.clientY), r = n?.closest(".vue-flow__handle"), i = n?.closest(".vue-flow__node"), a = i && s.vueFlowRef.value?.contains(i) ? s.findNode(i.getAttribute("data-id")) : void 0, o = r?.getAttribute("data-handleid") ?? void 0, c = r ? r.classList.contains("target") ? "target" : "source" : void 0;
			(S.value?.node !== a || S.value?.handleId !== o || S.value?.handleType !== c) && (S.value = a ? {
				node: a,
				handleId: o,
				handleType: c
			} : void 0);
		}
		function ee(e) {
			C.value && (L(e), C.value = !1, P(), e.currentTarget.releasePointerCapture(e.pointerId), j.value ? (s.addEdges(j.value), s.removeSelectedElements(), u.value = !1, F()) : (S.value = void 0, o("release", e, [...b.value])));
		}
		return s.onConnectStart(F), E(F), n({ clear: F }), (n, r) => (O(), y(A, null, [v.value.length && x.value ? (O(), y("svg", gl, [g("path", {
			class: t(["vue-flow__connection-path", {
				valid: !!j.value,
				invalid: !!S.value && !j.value
			}]),
			d: M.value
		}, null, 10, _l)])) : W("v-if", !0), b.value.length && (e.nodes !== void 0 || f(u) && !f(d) && f(l).length || v.value.length) ? (O(), y("button", {
			key: 1,
			class: "selectionHandle nodrag nopan",
			style: k(D.value),
			type: "button",
			"aria-label": e.nodes === void 0 ? f(q)("连接选中节点") : f(q)("连接分组节点"),
			onPointerdown: K(I, ["stop", "prevent"]),
			onPointermove: L,
			onPointerup: K(ee, ["stop"]),
			onPointercancel: F,
			onMousedown: r[0] ||= K(() => {}, ["stop"]),
			onClick: r[1] ||= K(() => {}, ["stop"]),
			onKeydown: G(K(F, ["stop"]), ["esc"])
		}, [i(f(Jn), { size: 18 })], 44, vl)) : W("v-if", !0)], 64));
	}
}), [["__scopeId", "data-v-499f95c8"]]), bl = {
	class: "nodeMenuItems",
	role: "none"
}, xl = [
	"title",
	"onMouseenter",
	"onClick"
], Sl = { class: "menuLabel" }, Cl = [
	"aria-expanded",
	"title",
	"onMouseenter",
	"onClick"
], wl = { class: "menuLabel" }, Tl = {
	class: "childMenu",
	role: "none"
}, El = ["disabled"], Dl = { class: "menuLabel" }, Ol = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "nodeMenuItems",
	props: {
		items: {},
		nodes: {},
		appendTo: {},
		uploadDisabled: {
			type: Boolean,
			default: void 0
		}
	},
	emits: [
		"select",
		"upload",
		"close"
	],
	setup(e, { expose: n, emit: r }) {
		let a = e, o = r, s = z(), c = te(), l = z(), u = /* @__PURE__ */ new Map(), d = !1, m = w(() => new Map(a.nodes.map((e) => [e.type, e])));
		x(() => {
			c.value = s.value?.closest(".el-popper") ?? a.appendTo;
		});
		function h() {
			return Array.from(s.value?.querySelectorAll(":scope > button:not(:disabled)") ?? []);
		}
		function _(e) {
			e?.focus({ preventScroll: !0 });
			let t = s.value;
			if (!e || !t) return;
			let n = e.getBoundingClientRect(), r = t.getBoundingClientRect();
			n.top < r.top ? t.scrollTop += n.top - r.top : n.bottom > r.bottom && (t.scrollTop += n.bottom - r.bottom);
		}
		function v(e = !1) {
			d = e, _(h()[0]);
		}
		function S(e, t) {
			t ? u.set(e, t) : u.delete(e);
		}
		function C(e, t) {
			t ? l.value = e : l.value === e && !u.get(e)?.hasKeyboardFocus() && (l.value = void 0);
		}
		function T() {
			return s.value?.contains(document.activeElement) ? d : [...u.values()].some((e) => e.hasKeyboardFocus());
		}
		async function E(e, t) {
			let n = e.currentTarget;
			d = !1, l.value = t && !t.type ? t.id : void 0, await I(), _(n);
		}
		async function D(e, t = !1) {
			l.value = e, await I(), u.get(e)?.focusFirst(t);
		}
		async function k(e) {
			d = !0, l.value = void 0, await I(), _(h()[a.items.findIndex((t) => t.id === e)]);
		}
		function j(e) {
			d = !0;
			let t = h(), n = t.indexOf(e.target), r = a.items[n];
			if ([
				"ArrowDown",
				"ArrowUp",
				"Home",
				"End"
			].includes(e.key)) {
				e.preventDefault(), l.value = void 0, _(t[e.key === "Home" ? 0 : e.key === "End" ? t.length - 1 : e.key === "ArrowDown" ? (n + 1) % t.length : (n + t.length - 1) % t.length]);
				return;
			}
			if (e.key === "ArrowRight" && r && !r.type) {
				e.preventDefault(), D(r.id, !0);
				return;
			}
			if (e.key === "ArrowLeft" || e.key === "Escape") {
				e.preventDefault(), l.value ? k(l.value) : o("close");
				return;
			}
			e.key === "Tab" && o("close");
		}
		return n({
			focusFirst: v,
			hasKeyboardFocus: T
		}), (n, r) => {
			let a = p("nodeMenuItems", !0), u = bt, d = yt;
			return O(), y("li", bl, [g("div", {
				ref_key: "menuList",
				ref: s,
				class: "menuEntries",
				role: "menu",
				onKeydown: K(j, ["stop"]),
				onClick: r[3] ||= K(() => {}, ["stop"])
			}, [(O(!0), y(A, null, b(e.items, (n) => (O(), y(A, { key: n.id }, [n.type ? (O(), y("button", {
				key: 0,
				type: "button",
				class: "menuButton",
				role: "menuitem",
				title: n.label,
				onMouseenter: (e) => E(e, n),
				onClick: (e) => o("select", n.type)
			}, [(O(), R(H(m.value.get(n.type)?.icon ?? f(ue)), {
				class: "menuIcon",
				size: 14
			})), g("span", Sl, N(n.label), 1)], 40, xl)) : (O(), R(u, {
				key: 1,
				visible: l.value === n.id,
				trigger: "hover",
				role: "menu",
				placement: "right-start",
				fallbackPlacements: [
					"left-start",
					"right-end",
					"left-end"
				],
				width: 220,
				offset: 8,
				popperClass: "nodeChildMenu",
				showArrow: !1,
				showAfter: 0,
				hideAfter: 150,
				persistent: !1,
				triggerKeys: [],
				appendTo: c.value ?? e.appendTo,
				popperStyle: {
					padding: "5px 0",
					maxWidth: "calc(100vw - 16px)"
				},
				"onUpdate:visible": (e) => C(n.id, e)
			}, {
				reference: M(() => [g("button", {
					type: "button",
					class: t(["menuButton", { expanded: l.value === n.id }]),
					role: "menuitem",
					"aria-haspopup": "menu",
					"aria-expanded": l.value === n.id,
					title: n.label,
					onMouseenter: (e) => E(e, n),
					onClick: (e) => D(n.id)
				}, [
					(O(), R(H(l.value === n.id ? f(lt) : f(dt)), {
						class: "menuIcon",
						size: 14,
						"aria-hidden": "true"
					})),
					g("span", wl, N(n.label), 1),
					i(f(ut), {
						class: "nextIcon",
						size: 14
					})
				], 42, Cl)]),
				default: M(() => [g("ul", Tl, [l.value === n.id ? (O(), R(a, {
					key: 0,
					ref_for: !0,
					ref: (e) => S(n.id, e),
					items: n.children ?? [],
					nodes: e.nodes,
					onSelect: r[0] ||= (e) => o("select", e),
					onClose: (e) => k(n.id)
				}, null, 8, [
					"items",
					"nodes",
					"onClose"
				])) : W("v-if", !0)])]),
				_: 2
			}, 1032, [
				"visible",
				"appendTo",
				"onUpdate:visible"
			]))], 64))), 128)), e.uploadDisabled === void 0 ? W("v-if", !0) : (O(), y(A, { key: 0 }, [i(d), g("button", {
				type: "button",
				class: "menuButton",
				role: "menuitem",
				disabled: e.uploadDisabled,
				onMouseenter: r[1] ||= (e) => E(e),
				onClick: r[2] ||= (e) => o("upload")
			}, [i(f(Xt), {
				class: "menuIcon",
				size: 14
			}), g("span", Dl, N(f(q)("上传")), 1)], 40, El)], 64))], 544)]);
		};
	}
}), [["__scopeId", "data-v-43a49797"]]);
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/arrangeSelection.ts
function kl(e, t, n) {
	let r = e.getNodes.value, i = nc(t, r);
	if (i.length < 2) return;
	let a = new Map(r.map((e) => [e.id, e])), o = /* @__PURE__ */ new Set(), s = i.map((e) => {
		if (a.get(e.id) !== e) throw Error(q("节点已变化，请重新选择后整理"));
		if (e.draggable === !1) throw Error(q("节点 {0} 不允许移动", { 0: e.id }));
		let { width: t, height: n } = e.dimensions;
		if (!Number.isFinite(t) || !Number.isFinite(n) || t <= 0 || n <= 0) throw Error(q("节点 {0} 尚未完成尺寸测量，请等待节点显示后重试", { 0: e.id }));
		let r = { ...e.position }, i = {
			x: 0,
			y: 0
		}, s = /* @__PURE__ */ new Set([e.id]), c = e.parentNode;
		for (; c;) {
			let t = a.get(c);
			if (!t || s.has(c)) throw Error(q("节点 {0} 的分组关系无效", { 0: e.id }));
			s.add(c), i.x += t.position.x, i.y += t.position.y, t.type === "canvasGroup" && o.add(t), c = t.parentNode;
		}
		if (r.x += i.x, r.y += i.y, !Number.isFinite(r.x) || !Number.isFinite(r.y)) throw Error(q("节点 {0} 的位置无效", { 0: e.id }));
		return {
			node: e,
			position: r,
			parentPosition: i
		};
	});
	s.sort((e, t) => n === "horizontal" ? e.position.x - t.position.x || e.position.y - t.position.y : e.position.y - t.position.y || e.position.x - t.position.x);
	let c = {
		x: Math.min(...s.map((e) => e.position.x)),
		y: Math.min(...s.map((e) => e.position.y))
	}, l = n === "horizontal" ? s.length : n === "vertical" ? 1 : Math.ceil(Math.sqrt(s.length)), u = Array(l).fill(0), d = Array(Math.ceil(s.length / l)).fill(0);
	s.forEach(({ node: e }, t) => {
		let n = t % l, r = Math.floor(t / l);
		u[n] = Math.max(u[n], e.dimensions.width), d[r] = Math.max(d[r], e.dimensions.height);
	});
	let f = c.x, p = u.map((e) => {
		let t = f;
		return f += e + 80, t;
	}), m = c.y, h = d.map((e) => {
		let t = m;
		return m += e + 80, t;
	});
	s.map(({ node: e, parentPosition: t }, r) => {
		let i = r % l, a = Math.floor(r / l), o = {
			x: p[i] + (n === "vertical" ? (u[i] - e.dimensions.width) / 2 : 0) - t.x,
			y: h[a] + (n === "horizontal" ? (d[a] - e.dimensions.height) / 2 : 0) - t.y
		};
		if (!Number.isFinite(o.x) || !Number.isFinite(o.y)) throw Error(q("节点 {0} 的排列位置无效", { 0: e.id }));
		return {
			node: e,
			position: o
		};
	}).forEach(({ node: e, position: t }) => {
		e.position = t;
	}), ic(r, o);
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/components/nodeMenu.vue
var Al = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "nodeMenu",
	props: {
		remoteNodes: { default: () => [] },
		disabled: {
			type: Boolean,
			default: !1
		},
		pasteNode: { type: Function },
		uploadFiles: { type: Function },
		canUndo: {
			type: Boolean,
			default: !1
		},
		canRedo: {
			type: Boolean,
			default: !1
		},
		selectionBusy: {
			type: Boolean,
			default: !1
		},
		batchHistory: { type: Function }
	},
	emits: [
		"history",
		"undo",
		"redo",
		"duplicateSelection"
	],
	setup(e, { expose: t, emit: n }) {
		let r = n, o = z(), c = z(), l = z(!1), u = z(), d = w(() => c.value?.$el.closest(".el-dropdown__popper") ?? void 0), p = z("actions"), m = te([]), h = z(!1), _ = z(!1), v = z(!1), x = te({ getBoundingClientRect: () => new DOMRect() }), S = nt(), { addNodes: C, screenToFlowCoordinate: T, onPaneContextMenu: D, onSelectionContextMenu: k, onPaneClick: j, onMoveStart: P } = S, F = {
			x: 0,
			y: 0
		}, L = te(), ee = te([]), B = z(), V = z([]), H = w(() => S.getNodes.value.filter((e) => e.type === "canvasGroup" && !e.hidden)), U = w(() => S.getSelectedNodes.value.length === 1 && S.getSelectedNodes.value[0]?.type === "canvasGroup"), ne = w(() => {
			let t = nc(m.value, S.getNodes.value);
			return !e.selectionBusy && !h.value && t.length > 1 && t.every((e) => S.findNode(e.id) === e && e.draggable !== !1 && Number.isFinite(e.dimensions.width) && e.dimensions.width > 0 && Number.isFinite(e.dimensions.height) && e.dimensions.height > 0);
		}), G = w(() => {
			let t = e.remoteNodes.map((e) => ({
				...e,
				icon: S.nodeTypes?.value?.[e.type]?.icon ?? ue
			}));
			if (ee.value.length) return !S.nodesConnectable.value || ee.value.some((e) => S.findNode(e.id) !== e || e.connectable === !1) ? [] : t.filter((e) => {
				let t = (S.nodeTypes?.value?.[e.type])?.handles?.filter((e) => e.type === "target") ?? [];
				return ee.value.every((e) => e.data.handles?.some((e) => e.type === "source" && t.some((t) => pr(e.dataType, t.dataType))));
			});
			let n = L.value;
			if (!n) return t;
			if (S.findNode(n.node.id) !== n.node || !S.nodesConnectable.value || n.node.connectable === !1) return [];
			let r = n.node.data.handles?.find((e) => e.id === n.id && e.type === n.type);
			return r ? t.filter((e) => (S.nodeTypes?.value?.[e.type]?.handles)?.some((e) => e.type !== r.type && pr(r.dataType, e.dataType))) : [];
		}), re = [
			{
				type: "studio-web",
				label: "网页 / UI"
			},
			{
				type: "remote-textNode",
				label: "文档"
			},
			{
				type: "remote-imageGenerationNode",
				label: "图片"
			},
			{
				type: "remote-videoGenerationNode",
				label: "视频"
			},
			{
				type: "remote-audioGenerationNode",
				label: "音频"
			},
			{
				type: "remote-comfyuiWorkflowNode",
				label: "ComfyUI 工作流"
			}
		].map((e) => ({
			...e,
			id: e.type,
			hidden: !1
		})), ie = w(() => re.filter((e) => G.value.some((t) => t.type === e.type)));
		async function ae(e) {
			if (l.value = e, !e) return se();
			await I(), p.value === "nodes" && u.value?.focusFirst();
		}
		function oe() {
			B.value?.clear(), V.value.forEach((e) => e.clear());
		}
		function se() {
			L.value && (L.value = void 0, S.endConnection()), ee.value.length && (ee.value = [], oe());
		}
		function ce() {
			se(), oe(), o.value?.handleClose();
		}
		E(se), s(() => e.disabled, (e) => {
			e && (o.value?.handleClose(), se());
		}), S.onConnectStart(() => {
			L.value = void 0, se(), o.value?.handleClose();
		}), S.onConnectEnd((e) => {
			let t = S.connectionStartHandle.value;
			if (!t || S.connectionStatus.value === "valid" || !e || e.type === "touchcancel") return;
			let n = S.findNode(t.nodeId);
			if (!n || t.id == null) return;
			let r = "changedTouches" in e ? e.changedTouches[0] : e;
			if (!r) return;
			let i = document.elementFromPoint(r.clientX, r.clientY);
			i?.classList.contains("vue-flow__pane") && S.vueFlowRef.value?.contains(i) && le(e, !0, [], {
				node: n,
				id: t.id,
				type: t.type,
				start: { ...t }
			});
		});
		async function le(t, n = !1, i = [], a, s = []) {
			if (t.preventDefault(), t.stopPropagation(), e.disabled || (r("history"), o.value?.handleClose(), se(), await I(), e.disabled || !o.value || a && S.findNode(a.node.id) !== a.node)) return;
			L.value = a, ee.value = s, v.value = n, m.value = [...i], p.value = i.length ? "selection" : n ? "nodes" : "actions";
			let c = "changedTouches" in t ? t.changedTouches[0] : t;
			if (!c) return;
			let { clientX: l, clientY: u } = c;
			if (F = T({
				x: l,
				y: u
			}), x.value = { getBoundingClientRect: () => new DOMRect(l, u, 0, 0) }, a) {
				let e = S.vueFlowRef.value.getBoundingClientRect();
				S.startConnection(a.start, {
					x: l - e.left,
					y: u - e.top
				});
			}
			await I(), e.disabled || o.value?.handleOpen();
		}
		D(le), k(({ event: e, nodes: t }) => le(e, !1, t)), j(() => o.value?.handleClose()), P(() => o.value?.handleClose()), S.onNodeContextMenu(() => {
			se(), o.value?.handleClose();
		}), t({
			openMenu: le,
			deleteSelection: me,
			addNode: de
		});
		async function de(e, t) {
			se(), r("history"), F = { ...t }, await fe(e);
		}
		async function fe(t) {
			if (!e.disabled) {
				if (t === "nodes" || t === "actions" || t === "selection" || t === "arrange") {
					if (t === "arrange" && !ne.value) return;
					p.value = t, await I(), t === "nodes" ? u.value?.focusFirst() : c.value?.$el.focus();
					return;
				}
				if (t === "duplicateSelection") {
					if (e.selectionBusy || h.value || !m.value.length) return;
					o.value?.handleClose(), r("duplicateSelection");
					return;
				}
				if (t === "upload") {
					o.value?.handleClose(), e.uploadFiles?.({ ...F });
					return;
				}
				if (t === "undo" || t === "redo") {
					if (t === "undo" ? !e.canUndo : !e.canRedo) return;
					o.value?.handleClose(), r(t === "undo" ? "undo" : "redo");
					return;
				}
				if (e.batchHistory) {
					try {
						await e.batchHistory(() => pe(t));
					} catch (e) {
						Q.error(e instanceof Error ? e.message : q("画布操作失败"));
					}
					return;
				}
				await pe(t);
			}
		}
		async function pe(t) {
			if (t === "horizontal" || t === "vertical" || t === "grid") {
				if (!ne.value) return;
				kl(S, m.value, t), o.value?.handleClose();
				return;
			}
			if (t === "paste") {
				if (!e.pasteNode || _.value) return;
				_.value = !0;
				try {
					await e.pasteNode({ ...F }) && o.value?.handleClose();
				} finally {
					_.value = !1;
				}
				return;
			}
			if (t === "deleteSelection") {
				await me();
				return;
			}
			let n = G.value.find((e) => e.type === t);
			if (!n) return;
			let r = L.value, i = ee.value;
			if (r && S.findNode(r.node.id) !== r.node || i.some((e) => S.findNode(e.id) !== e)) return;
			let a = crypto.randomUUID();
			if (C({
				id: a,
				type: n.type,
				position: { ...F },
				data: { label: n.label }
			}), !r && !i.length) {
				S.removeSelectedElements(), S.nodesSelectionActive.value = !1;
				let e = S.findNode(a);
				return e && S.addSelectedNodes([e]), o.value?.handleClose();
			}
			await I();
			let s = S.findNode(a);
			if (i.length) {
				if (!s) return;
				let e = S.nodesConnectable.value ? hl(i, s, S.getNodes.value, S.getEdges.value) : void 0;
				e ? (S.addEdges(e), S.removeSelectedElements(), S.nodesSelectionActive.value = !1, se(), o.value?.handleClose()) : (S.removeNodes(a, !0), S.removeSelectedElements(), S.addSelectedNodes(i), S.nodesSelectionActive.value = !0, Q.warning(q("目标节点的接收规则不允许整组连接，请尝试分别连接。")));
				return;
			}
			if (!r) return;
			if (!s || S.findNode(r.node.id) !== r.node) return se(), o.value?.handleClose();
			let c = r.type === "source" ? r.node : s, l = r.type === "target" ? r.node : s, u = s.data.handles?.filter((e) => e.type !== r.type).map((e) => ({
				source: c.id,
				target: l.id,
				sourceHandle: r.type === "source" ? r.id : e.id,
				targetHandle: r.type === "target" ? r.id : e.id
			})).find((e) => S.nodesConnectable.value && c.connectable !== !1 && l.connectable !== !1 && mr(e, {
				sourceNode: c,
				targetNode: l,
				nodes: S.getNodes.value,
				edges: S.getEdges.value
			}));
			u ? S.addEdges(u) : Q.warning(q("节点已创建，但没有兼容的端口可连接。")), se(), o.value?.handleClose();
		}
		async function me(t = m.value) {
			if (e.selectionBusy || h.value) return;
			let n = rc(t.filter((e) => e.deletable !== !1), S.getNodes.value).reverse(), r = new Set(n.filter((e) => e.deletable !== !1).map((e) => e.id));
			h.value = !0;
			try {
				for (let e of n) if (e.deletable !== !1 && S.findNode(e.id) === e) {
					if (S.getNodes.value.some((t) => t.parentNode === e.id && !r.has(t.id))) throw Error(q("分组中存在不可删除的节点"));
					if (S.getConnectedEdges(e.id).some((e) => e.deletable === !1)) throw Error(q("节点存在不可删除的连接"));
				}
				for (let e of n) if (e.deletable !== !1 && S.findNode(e.id) === e) {
					if (await wr(e.id, S).emit("delete"), S.getNodes.value.some((t) => t.parentNode === e.id)) throw Error(q("分组内容已变化，请重新删除"));
					S.findNode(e.id) === e && S.removeNodes(e.id, !0);
				}
				o.value?.handleClose();
			} catch (e) {
				let t = e?.response?.data?.message;
				Q.error(t || (e instanceof Error ? e.message : q("删除选中节点失败")));
			} finally {
				m.value = m.value.filter((e) => S.findNode(e.id) === e), h.value = !1;
			}
		}
		return (t, n) => {
			let r = st, s = yt, S = ft, C = $;
			return O(), y(A, null, [
				U.value ? W("v-if", !0) : (O(), R(yl, {
					key: 0,
					ref_key: "selectionHandleRef",
					ref: B,
					onStart: ce,
					onRelease: n[0] ||= (e, t) => le(e, !0, [], void 0, t)
				}, null, 512)),
				(O(!0), y(A, null, b(H.value, (e) => (O(), R(yl, {
					key: e.id,
					ref_for: !0,
					ref_key: "groupHandleRefs",
					ref: V,
					nodes: [e],
					onStart: ce,
					onRelease: n[1] ||= (e, t) => le(e, !0, [], void 0, t)
				}, null, 8, ["nodes"]))), 128)),
				i(C, {
					ref_key: "menu",
					ref: o,
					trigger: "contextmenu",
					virtualTriggering: "",
					virtualRef: x.value,
					placement: "bottom-start",
					popperOptions: {
						strategy: "fixed",
						modifiers: [{
							name: "preventOverflow",
							options: {
								altAxis: !0,
								padding: 8
							}
						}]
					},
					showArrow: !1,
					showTimeout: 0,
					hideTimeout: 0,
					hideOnClick: !1,
					onCommand: fe,
					onVisibleChange: ae
				}, {
					dropdown: M(() => [i(S, {
						ref_key: "menuList",
						ref: c,
						class: "nodeMenu",
						onFocus: n[4] ||= K((e) => p.value === "nodes" && u.value?.focusFirst(), ["self"]),
						"aria-label": p.value === "selection" ? f(q)("选区操作") : p.value === "arrange" ? f(q)("整理选中节点") : p.value === "actions" ? f(q)("操作菜单") : f(q)("添加节点")
					}, {
						default: M(() => [p.value === "selection" ? (O(), y(A, { key: 0 }, [
							i(r, {
								command: "duplicateSelection",
								icon: f(Qn),
								disabled: e.selectionBusy || h.value || !m.value.length
							}, {
								default: M(() => [a(N(f(q)("创建副本")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(r, {
								command: "arrange",
								icon: f(zt),
								disabled: !ne.value
							}, {
								default: M(() => [g("span", null, N(f(q)("整理选中节点")), 1), i(f(ut), {
									class: "nextIcon",
									size: 14
								})]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(r, {
								command: "deleteSelection",
								icon: f(Yt),
								disabled: e.selectionBusy || h.value || !m.value.some((e) => e.deletable !== !1)
							}, {
								default: M(() => [a(N(h.value ? f(q)("删除中…") : f(q)("删除选中节点（{0}）", { 0: m.value.length })), 1)]),
								_: 1
							}, 8, ["icon", "disabled"])
						], 64)) : p.value === "arrange" ? (O(), y(A, { key: 1 }, [
							i(r, {
								command: "selection",
								icon: f(qn)
							}, {
								default: M(() => [a(N(f(q)("返回选区操作")), 1)]),
								_: 1
							}, 8, ["icon"]),
							i(s),
							i(r, {
								command: "horizontal",
								icon: f(rr),
								disabled: !ne.value
							}, {
								default: M(() => [a(N(f(q)("水平排列")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(r, {
								command: "vertical",
								icon: f(ir),
								disabled: !ne.value
							}, {
								default: M(() => [a(N(f(q)("垂直排列")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(r, {
								command: "grid",
								icon: f(zt),
								disabled: !ne.value
							}, {
								default: M(() => [a(N(f(q)("宫格排列")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"])
						], 64)) : p.value === "actions" ? (O(), y(A, { key: 2 }, [
							i(r, {
								command: "upload",
								icon: f(Xt),
								disabled: !e.uploadFiles
							}, {
								default: M(() => [a(N(f(q)("上传")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(r, {
								command: "nodes",
								icon: f(Kt)
							}, {
								default: M(() => [g("span", null, N(f(q)("添加节点")), 1), i(f(ut), {
									class: "nextIcon",
									size: 14
								})]),
								_: 1
							}, 8, ["icon"]),
							i(s),
							i(r, {
								command: "undo",
								icon: f(Un),
								disabled: !e.canUndo
							}, {
								default: M(() => [a(N(f(q)("撤销")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(r, {
								command: "redo",
								icon: f(Wn),
								disabled: !e.canRedo
							}, {
								default: M(() => [a(N(f(q)("重做")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"]),
							i(s),
							i(r, {
								command: "paste",
								icon: f(Zn),
								disabled: !e.pasteNode || _.value
							}, {
								default: M(() => [a(N(_.value ? f(q)("粘贴中…") : f(q)("粘贴")), 1)]),
								_: 1
							}, 8, ["icon", "disabled"])
						], 64)) : (O(), y(A, { key: 3 }, [
							v.value ? (O(), R(r, {
								key: 1,
								disabled: ""
							}, {
								default: M(() => [a(N(f(q)("添加节点")), 1)]),
								_: 1
							})) : (O(), R(r, {
								key: 0,
								command: "actions",
								icon: f(qn)
							}, {
								default: M(() => [a(N(f(q)("返回操作菜单")), 1)]),
								_: 1
							}, 8, ["icon"])),
							ie.value.length ? W("v-if", !0) : (O(), R(r, {
								key: 2,
								disabled: ""
							}, {
								default: M(() => [a(N(L.value || ee.value.length ? f(q)("没有可连接的节点") : f(q)("没有可显示的节点")), 1)]),
								_: 1
							})),
							l.value ? (O(), R(Ol, {
								key: 3,
								ref_key: "nodeMenuItemsRef",
								ref: u,
								items: ie.value,
								nodes: G.value,
								appendTo: d.value,
								uploadDisabled: !e.uploadFiles,
								onSelect: fe,
								onUpload: n[2] ||= (e) => fe("upload"),
								onClose: n[3] ||= (e) => o.value?.handleClose()
							}, null, 8, [
								"items",
								"nodes",
								"appendTo",
								"uploadDisabled"
							])) : W("v-if", !0)
						], 64))]),
						_: 1
					}, 8, ["aria-label"])]),
					_: 1
				}, 8, ["virtualRef"])
			], 64);
		};
	}
}), [["__scopeId", "data-v-10580116"]]), jl = { class: "stateHeader" }, Ml = /*#__PURE__*/ he(/* @__PURE__ */ D({
	inheritAttrs: !1,
	__name: "remoteNode",
	props: {
		component: {},
		error: {},
		loading: { type: Boolean }
	},
	setup(e) {
		let t = e, { node: n } = Re(), { removeNodes: r } = nt(), a = c("reloadRemoteNode"), o = z(""), l = z(!1);
		P((e) => (o.value = e instanceof Error ? e.message : String(e), console.error(`远程节点 ${n.type} (${n.id}) 运行失败`, e), !1)), s(() => t.component, () => {
			o.value = "";
		});
		async function u() {
			if (a && !l.value) {
				l.value = !0;
				try {
					await a(n.type);
				} catch (e) {
					o.value = e instanceof Error ? e.message : String(e);
				} finally {
					l.value = !1;
				}
			}
		}
		return (t, a) => e.loading ? (O(), R(f(kr), {
			key: 0,
			loading: "",
			label: f(n).data.label || f(n).type,
			handles: f(n).data.handles,
			outputs: f(n).data.outputs
		}, null, 8, [
			"label",
			"handles",
			"outputs"
		])) : e.component && !e.error && !o.value ? (O(), R(H(e.component), F(S({ key: 1 }, t.$attrs)), null, 16)) : (O(), R(f(_t), {
			key: 2,
			class: "remoteNodeState failed",
			shadow: "never",
			role: "alert"
		}, {
			default: M(() => [g("div", jl, [
				g("strong", null, N(f(n).data.label || f(n).type), 1),
				a[4] ||= g("span", { class: "stateLabel" }, "error", -1),
				g("div", {
					class: "stateActions nodrag nopan",
					onPointerdown: a[1] ||= K(() => {}, ["stop"]),
					onMousedown: a[2] ||= K(() => {}, ["stop"]),
					onDblclick: a[3] ||= K(() => {}, ["stop"])
				}, [i(f(ht), {
					icon: f(qt),
					text: "",
					loading: l.value,
					title: f(q)("重新加载节点"),
					"aria-label": f(q)("重新加载节点"),
					onClick: K(u, ["stop"])
				}, null, 8, [
					"icon",
					"loading",
					"title",
					"aria-label"
				]), i(f(ht), {
					icon: f(Yt),
					text: "",
					title: f(q)("移除节点"),
					"aria-label": f(q)("移除节点"),
					onClick: a[0] ||= K((e) => f(r)(f(n).id), ["stop"])
				}, null, 8, [
					"icon",
					"title",
					"aria-label"
				])], 32)
			]), g("p", null, N(e.error || o.value || f(q)("远程节点未加载，请确认插件已安装并启用")), 1)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-c4a4eab6"]]), Nl = (e, t) => !!e && !!t && e.x === t.x && e.y === t.y;
function Pl(e) {
	if (e.type === "projectCard" && e.data?.projectCard) {
		let t = e.data.projectCard, n = [
			t.meta,
			t.body || t.href,
			t.voice,
			t.range
		].filter(Boolean).join("\n\n");
		e.type = "remote-textNode", e.connectable = !0, e.data.projectCard = {
			...t,
			kind: "document",
			text: n
		}, e.data.deskOriginal !== e.id && (e.data.textSnapshot = n, delete e.data.projectCard);
	}
	e.type !== "canvasGroup" && !([
		"studio-document",
		"studio-composition",
		"studio-web"
	].includes(e.type || "") || e.type?.startsWith("remote-")) && !e.hidden ? (e.hidden = !0, e.data = {
		...e.data,
		deskHidden: !0
	}) : e.data?.deskHidden && (e.hidden = !1, delete e.data.deskHidden);
}
function Fl(e, t) {
	let n = /* @__PURE__ */ new Map(), r = e.getEdges.value.slice();
	for (let [i, a] of Object.entries(t.legacyVideoOutputs || {})) {
		let o = e.findNode(i), s = e.findNode(a);
		if (o?.type !== "remote-videoNode" || s?.type !== "remote-videoGenerationNode") continue;
		let c = s.data.videoHistoryLink, l = o.data.videoHistoryLink;
		if (l === null || c?.itemId !== t.itemId || l && (l.itemId !== c.itemId || l.index !== c.index)) continue;
		let u = new Set(s.data.videoHistory?.map((e) => e.url)), d = o.data.outputs?.video?.value?.url, f = r.filter((e) => e.source === i), p = JSON.stringify([
			i,
			"video",
			d
		]), m = JSON.stringify([
			a,
			"video",
			d
		]), h = o.parentNode && e.getNodes.value.some((e) => {
			let t = e.data.groupEdits;
			return Array.isArray(t) && t.some((e) => e.key === p) && t.some((e) => e.key === m);
		}), g = d && !u.has(d) || o.data.videoHistory?.some((e) => e.url && !u.has(e.url)) || (o.parentNode || f.length) && d !== s.data.outputs?.video?.value?.url || o.parentNode && s.parentNode && o.parentNode !== s.parentNode || h || r.some((e) => e.target === i), _ = !1;
		if (f.length) {
			let e = /* @__PURE__ */ new Set([a]);
			for (let t of e) for (let n of r) n.target === t && e.add(n.source);
			_ = e.has(i) || f.some((e) => r.some((t) => t.source === a && t.target === e.target && t.targetHandle === e.targetHandle));
		}
		if (g || _) {
			o.data.videoHistoryLink = null, delete o.data.videoHistoryActiveId, delete o.data.projectCard, delete o.data.deskOwner, delete o.data.deskOriginal, delete o.data.deskPosition, delete o.data.deskLabel;
			continue;
		}
		o.parentNode && !s.parentNode && e.updateNode(a, {
			parentNode: o.parentNode,
			position: { ...o.position }
		}), f.length && (r = r.map((e) => e.source === i ? {
			...e,
			source: a,
			sourceNode: s
		} : e)), n.set(i, a);
	}
	if (n.size) {
		for (let t of e.getNodes.value) {
			let e = t.data;
			(e?.groupEdits || e?.agentEditSources || e?.promptModel || e?.referenceOrder) && dl(t, n);
		}
		e.setEdges(r), e.removeNodes([...n.keys()]);
	}
}
function Il(e, t) {
	let n;
	function r(e) {
		n && t(n) && window.parent.postMessage({
			type: "deepoperation:open-card",
			itemId: n.itemId,
			canvasId: n.canvasId,
			action: e
		}, gn);
	}
	T("openProjectCard", r);
	function i(t) {
		t.legacyVideoOutputs && Fl(e, t);
		let n = e.getNodes.value, r = new Set(n.filter((e) => e.type === "canvasGroup" && !e.data.groupEdits && !e.data.manualBounds && (e.data.deskSection === t.itemId && e.data.label === e.data.deskLabel || e.id.startsWith("desk-art-" + t.itemId + "-") && /^分镜图 · \d+ 起$/.test(e.data.label))).map((e) => e.id)), i = new Map(n.filter((e) => e.type === "remote-imageGenerationNode" && e.data.deskShotSource).map((e) => [e.data.deskShotSource, e])), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), c = !n.some((e) => e.data.deskOwner === t.itemId && !e.parentNode);
		for (let n of t.cards) {
			let c = e.findNode(n.id) || n.source && i.get(n.source) || void 0;
			if (n.native && !c) continue;
			let l = c?.id || n.id;
			o.add(l), s.set(n.id, l);
			let u = n.native ? c.type : n.kind === "image" && n.prompt !== void 0 ? "remote-imageGenerationNode" : "remote-textNode", d = {
				x: n.x,
				y: n.y
			}, f = { ...c?.data }, p = {
				kind: n.kind,
				action: n.action,
				seconds: n.seconds,
				ratio: n.ratio,
				...u === "remote-textNode" && !n.native ? {
					text: n.body || n.href || "",
					href: n.href
				} : {}
			}, m = c?.parentNode && r.has(c.parentNode) ? e.findNode(c.parentNode) : void 0, h = !c || (m ? Nl(c.position, f.deskPosition) || n.source && !f.deskPosition : !c.parentNode && (Nl(c.position, f.deskPosition) || Nl(c.position, n.legacy))) ? d : m ? {
				x: m.computedPosition.x + c.position.x,
				y: m.computedPosition.y + c.position.y
			} : c.position;
			(!c || !f.label || f.label === f.deskLabel || f.label === f.projectCard?.title || f.label === n.title.replace(/ · 视频$/, "")) && (f.label = n.title), u === "remote-imageGenerationNode" && n.prompt !== void 0 && ((!c || c.type === "projectCard" || !f.prompt || f.prompt === f.deskPrompt && n.prompt !== f.deskPrompt) && (f.prompt = n.prompt, f.promptModel = n.prompt.split("\n").map((e) => [{
				type: "Write",
				text: e
			}])), f.deskPrompt = n.prompt, f.model ||= De({
				providerId: "deepoperation",
				modelId: "image-default"
			}), n.source && (f.deskShotSource = n.source)), !(c && !m && u === c.type && c.data.label === f.label && c.data.deskLabel === n.title && c.data.deskOwner === t.itemId && Nl(c.data.deskPosition, d) && c.data.deskPrompt === f.deskPrompt && JSON.stringify(c.data.projectCard) === JSON.stringify(p)) && (Object.assign(f, {
				deskOwner: t.itemId,
				deskOriginal: l,
				deskPosition: d,
				deskLabel: n.title,
				projectCard: p
			}), a.set(l, {
				...c,
				id: l,
				type: u,
				data: f,
				position: h,
				parentNode: m ? void 0 : c?.parentNode,
				connectable: !0
			}));
		}
		let l = n.flatMap((n) => {
			if (a.has(n.id)) return [a.get(n.id)];
			if (r.has(n.id) || n.data.deskOriginal === n.id && n.data.deskOwner === t.itemId && !o.has(n.id) && (n.type === "projectCard" || n.data.projectCard?.text !== void 0)) return [];
			if (n.parentNode && r.has(n.parentNode)) {
				let t = e.findNode(n.parentNode);
				return [{
					...n,
					parentNode: void 0,
					position: {
						x: t.computedPosition.x + n.position.x,
						y: t.computedPosition.y + n.position.y
					}
				}];
			}
			return [n];
		}), u = [...l, ...[...a.values()].filter((t) => !e.findNode(t.id))], d = new Map(u.map((e) => [e.id, e])), f = [];
		for (let n of t.groups || []) {
			let t = n.members.map((e) => d.get(s.get(e) || e));
			if (!t.length || t.some((e) => !e || e.parentNode || e.data?.deskGroupingApplied)) continue;
			let r = t.filter((e) => !!e), i = Math.min(...r.map((e) => e.position.x)) - 24, a = Math.min(...r.map((e) => e.position.y)) - 40, o = Math.max(...r.map((t) => t.position.x + (e.findNode(t.id)?.dimensions.width || 300))), c = Math.max(...r.map((t) => t.position.y + (e.findNode(t.id)?.dimensions.height || 280))), l = crypto.randomUUID();
			f.push({
				id: l,
				type: "canvasGroup",
				position: {
					x: i,
					y: a
				},
				connectable: !1,
				style: {
					width: o - i + 24 + "px",
					height: c - a + 24 + "px"
				},
				data: { label: n.label }
			});
			for (let e of r) d.set(e.id, {
				...e,
				parentNode: l,
				position: {
					x: e.position.x - i,
					y: e.position.y - a
				},
				data: {
					...e.data,
					deskGroupingApplied: !0
				}
			});
		}
		return (f.length || a.size || l.length !== n.length || l.some((e, t) => e !== n[t])) && e.setNodes([...f, ...u.map((e) => d.get(e.id))]), c;
	}
	async function a(r) {
		if (r.origin !== gn || r.source !== window.parent || r.data?.type !== "deepoperation:project-board") return;
		let a = r.data.board;
		if (!Array.isArray(a?.cards) || !t(a)) return;
		n = a;
		let o = i(a);
		if (await I(), n === a && t(a)) {
			if (o) {
				let r = a.targets.video;
				for (let t = 0; t < 40 && !e.findNode(r)?.dimensions.width; t++) await new Promise((e) => requestAnimationFrame(() => e()));
				if (n !== a || !t(a)) return;
				e.findNode(r) && await e.fitView({
					nodes: [r],
					padding: .2,
					maxZoom: 1,
					duration: 0
				});
			}
			window.parent.postMessage({
				type: "deepoperation:board-ready",
				itemId: a.itemId,
				canvasId: a.canvasId
			}, gn);
		}
	}
	return window.addEventListener("message", a), j(() => window.removeEventListener("message", a)), r;
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/components/canvasMenu.vue?vue&type=script&setup=true&lang.ts
var Ll = { class: "menuContent" }, Rl = { class: "pickerToolbar" }, zl = ["title", "onContextmenu"], Bl = {
	key: 4,
	class: "entryName"
}, Vl = { class: "menuExtension" }, Hl = { class: "moveTrigger" }, Ul = { class: "moveLabel" }, Wl = ["aria-label"], Gl = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "canvasMenu",
	props: /*@__PURE__*/ e({
		directory: {},
		initialCanvasId: {},
		activateCanvas: { type: Function },
		flushSave: { type: Function }
	}, {
		canvasId: { default: "" },
		canvasIdModifiers: {}
	}),
	emits: ["update:canvasId"],
	setup(e, { expose: n }) {
		let r = e, l = fe(), u = w(() => l.project?.name || q("未命名工作区")), d = z("");
		s([() => l.project?.directory, u], () => {
			d.value = u.value;
		}, { immediate: !0 });
		function p(e) {
			if (e instanceof KeyboardEvent && e.isComposing) return;
			let t = l.project;
			t && l.renameProject(t.directory, d.value), d.value = u.value;
		}
		let m = c("canvasList", te([])), _ = c("canvasAssetNodes", () => []), v = c("performWorkspaceFileAction"), x = te(), S = o(e, "canvasId");
		s(m, () => {
			x.value && (S.value = m.value.includes(x.value) ? x.value.id : "");
		}, { flush: "sync" });
		let C = z(!1), T = w(() => m.value.find((e) => e.id === S.value)?.name || q("选择画布")), D = z(!1), j = z(!1), P = z(""), F = z(null), L = z(null), ee = z(), B = z(""), V = z(""), { toObject: ne, setNodes: re, setEdges: ie, setViewport: ae } = nt(), oe = c("canvasFolders", te([])), se = c("canvasLoadedDirectories", te([])), ce = z([]), le = /* @__PURE__ */ new Map(), ue = new AbortController(), de = z(), pe = z(), me = z(""), he = z(!1), ge = w(() => D.value || he.value), ve = z(null), ye = z(), be = crypto.randomUUID(), xe = z(), Se = te({ getBoundingClientRect: () => new DOMRect() }), Ce = te(), J = z(!1), we = 0, Te = w(() => {
			let e = [], t = m.value.filter((e) => !e.id.split("/").slice(0, -1).some((e) => ["assets", ".agent"].includes(e.toLowerCase()))), n = /* @__PURE__ */ new Map();
			for (let e of oe.value) n.set(e.path, {
				...e,
				children: []
			});
			for (let e of t) {
				let t = e.id.split("/").slice(0, -1);
				t.forEach((e, r) => {
					let i = t.slice(0, r + 1).join("/");
					n.has(i) || n.set(i, {
						path: i,
						name: e,
						type: "directory",
						children: [],
						empty: !1
					});
				});
			}
			for (let r of [...n.values(), ...t.map((e) => ({
				path: e.id,
				name: e.name,
				type: "file"
			}))].sort((e, t) => Number(e.type !== "directory") - Number(t.type !== "directory") || e.name.localeCompare(t.name, "zh-CN", { numeric: !0 }))) (n.get(De(r.path))?.children ?? e).push(r);
			return ve.value !== null && e.unshift({
				path: be,
				name: ve.value,
				type: "directory",
				draft: !0
			}), e;
		}), Ee = w(() => [{
			path: "",
			label: q("画布根目录")
		}, ...oe.value.map((e) => ({
			path: e.path,
			label: e.path
		}))]);
		function De(e) {
			return e.slice(0, e.lastIndexOf("/") + 1).replace(/\/$/, "");
		}
		let Oe = (e, t) => !!t.draft || String(t.path).toLocaleLowerCase().includes(e.trim().toLocaleLowerCase());
		s([me, Te], async () => {
			await I(), de.value?.filter(me.value);
		}), s(C, (e) => {
			e || (we++, he.value = !1, xe.value?.handleClose(), Ze());
		}), E(() => ue.abort());
		function ke(e) {
			let t = Te.value;
			if (!e) return t;
			let n = "";
			for (let r of e.split("/")) n = n ? `${n}/${r}` : r, t = t.find((e) => e.path === n)?.children ?? [];
			return t;
		}
		function Ae(e) {
			let t = new Set(m.value.map((e) => e.id)), n = e.filter((e) => !t.has(e.id));
			n.length && (m.value = [...m.value, ...n]);
		}
		async function je(e) {
			if (se.value.includes(e)) return;
			let t = le.get(e);
			if (t) return t;
			let n = r.directory;
			if (!n) return;
			let i = ue.signal, a = (async () => {
				let t = await Ke(n, e, !1, i);
				X(n, i);
				let r = new Set(t.folders.map((e) => e.path)), a = oe.value.filter((t) => De(t.path) === e && !r.has(t.path)).map((e) => e.path);
				se.value = [...se.value.filter((e) => !a.some((t) => e === t || e.startsWith(`${t}/`))), e], oe.value = [...oe.value.filter((t) => De(t.path) !== e && !a.some((e) => t.path.startsWith(`${e}/`))).map((n) => n.path === e ? {
					...n,
					empty: t.empty
				} : n), ...t.folders], Ae(t.canvases);
			})();
			le.set(e, a);
			try {
				await a;
			} finally {
				le.get(e) === a && le.delete(e);
			}
		}
		let Me = (e, t, n) => {
			let r = e.level === 0 ? "" : String(e.data.path);
			if (e.level === 0) {
				t(ke(r));
				return;
			}
			if (ce.value.includes(r) || ce.value.push(r), se.value.includes(r)) {
				t(ke(r));
				return;
			}
			je(r).then(() => t(ke(r))).catch((e) => {
				n(), ce.value = ce.value.filter((e) => e !== r), !_e.isCancel(e) && !(e instanceof Error && e.name === "AbortError") && (V.value = Ie(e, q("读取文件夹失败")));
			});
		};
		function Y(e) {
			ce.value = ce.value.filter((t) => t !== e.path && !t.startsWith(`${e.path}/`));
		}
		function Ne(e) {
			ce.value.includes(e.path) || ce.value.push(e.path);
		}
		s(me, (e, t, n) => {
			if (!e.trim()) return;
			let r = new AbortController(), i = setTimeout(() => {
				Re(r.signal).catch((e) => {
					r.signal.aborted || (V.value = Ie(e, q("搜索画布失败")));
				});
			}, 250);
			n(() => {
				clearTimeout(i), r.abort();
			});
		}), s(J, (e, t, n) => {
			if (!e || !r.directory) return;
			let i = r.directory, a = new AbortController();
			n(() => a.abort()), Ge(i, "", !0, a.signal).then((e) => {
				X(i, a.signal), oe.value = e.folders;
			}).catch((e) => {
				a.signal.aborted || (V.value = Ie(e, q("读取移动目录失败")));
			});
		});
		async function Pe() {
			let e = r.directory;
			if (!e) return;
			let t = ++we;
			he.value = !0;
			try {
				ue.abort(), ue = new AbortController(), le.clear(), se.value = [], await je("");
			} catch (n) {
				if (t !== we || e !== r.directory) return;
				throw n;
			} finally {
				t === we && (he.value = !1);
			}
		}
		function Fe(e) {
			e.type === "file" && !ge.value && F.value === null && ve.value === null && He(e.path);
		}
		s(() => r.directory, async (e, t, n) => {
			let i = !1;
			ue.abort(), ue = new AbortController();
			let a = ue;
			n(() => {
				i = !0, a.abort();
			}), le.clear(), ce.value = [], j.value = !1, D.value = !0, P.value = "", we++, r.initialCanvasId === void 0 && (oe.value = [], se.value = []), ve.value = null, me.value = "", x.value = void 0, S.value = "";
			try {
				if (r.initialCanvasId === void 0 && (m.value = []), L.value = null, F.value = null, V.value = "", !e) return;
				if (r.initialCanvasId) {
					await Ve(r.initialCanvasId, e);
					return;
				}
				await je("");
				for (let e = 0; !m.value.length && e < oe.value.length; e++) await je(oe.value[e].path);
				if (i) return;
				if (!m.value.length) try {
					let t = await We(e, "画布1", a.signal);
					X(e, a.signal), Ae([t]);
				} catch (t) {
					if (!_e.isAxiosError(t) || t.response?.status !== 409 || t.response.data.data?.code !== "EEXIST") throw t;
					if (se.value = se.value.filter((e) => e !== ""), await je(""), !m.value.length) {
						let t = await We(e, void 0, a.signal);
						X(e, a.signal), Ae([t]);
					}
				}
				if (i) return;
				m.value[0] && await Ve(m.value[0].id, e, a.signal);
			} catch (e) {
				i || (P.value = Ie(e, q("读取画布失败")), r.initialCanvasId || Q.error(P.value));
			} finally {
				i || (D.value = !1, j.value = !0);
			}
		}, { immediate: !0 });
		function Ie(e, t) {
			return _e.isAxiosError(e) ? e.response?.data.message || t : e instanceof Error ? e.message : t;
		}
		function Le() {
			return m.value.map(({ id: e, name: t }) => ({
				id: e,
				name: t
			}));
		}
		async function Re(e) {
			let t = Be(e), n = AbortSignal.any([ue.signal, ...e ? [e] : []]), r = await Ke(t, "", !0, n);
			return X(t, n), se.value = ["", ...r.folders.map((e) => e.path)], oe.value = r.folders, Ae(r.canvases), r.canvases.map(({ id: e, name: t }) => ({
				id: e,
				name: t
			}));
		}
		function Be(e) {
			if (e?.throwIfAborted(), !r.directory) throw Error(q("请先选择工作目录"));
			if (D.value || F.value !== null) throw Error(q("画布正在加载或编辑，请稍后重试"));
			return r.directory;
		}
		function X(e, t) {
			if (t?.throwIfAborted(), r.directory !== e) throw Error(q("工作目录已切换，本次画布操作已停止"));
		}
		async function Ve(e, t, n) {
			X(t, n);
			let i = m.value.find((t) => t.id === e), a = m.value.find((e) => e.id === S.value);
			if (!i) throw Error(q("画布不存在，请重新获取画布列表"));
			if (i !== a) {
				if (a && r.activateCanvas) {
					await r.activateCanvas(e, n), X(t, n);
					return;
				}
				if (!i.flow) {
					let e = await _n(t).readJson(i.id);
					if (X(t, n), e?.toonflowCanvas !== !0 || !Array.isArray(e.nodes) || !Array.isArray(e.edges) || !e.viewport || ![
						e.viewport.x,
						e.viewport.y,
						e.viewport.zoom
					].every(Number.isFinite) || e.viewport.zoom <= 0) throw Error(q("画布文件格式无效"));
					for (let t of e.nodes) t.type === "remote-videoNode" && t.data && delete t.data.exportProgress;
					i.flow = {
						nodes: e.nodes,
						edges: e.edges,
						viewport: e.viewport
					};
				}
				await r.flushSave(), X(t, n), a && (a.flow = ne()), S.value = "";
				for (let e of i.flow.nodes) Pl(e);
				re(i.flow.nodes), ie(i.flow.edges.map(({ interactionWidth: e, ...t }) => t)), await ae(i.flow.viewport), await I(), X(t), x.value = i, S.value = i.id, n?.throwIfAborted();
			}
		}
		async function Z(e, t) {
			let n = Be(t);
			C.value = !1, D.value = !0;
			try {
				r.activateCanvas ? await r.activateCanvas(e, t) : await Ve(e, n, t), X(n, t);
			} finally {
				r.directory === n && (D.value = !1);
			}
		}
		async function He(e) {
			let t = r.directory;
			try {
				await Z(e);
			} catch (e) {
				r.directory === t && Q.error(Ie(e, q("切换画布失败")));
			}
		}
		async function Ue(e) {
			if (D.value || F.value !== null || !r.directory) return;
			let t = r.directory, n = e.id;
			D.value = !0, C.value = !1;
			try {
				let i = _n(t), a = await fl(i, n, ue.signal);
				if (X(t, ue.signal), !a) {
					Q.warning(q("项目里需要保留至少一个画布。你可以先新建一个，再删除这个画布。"));
					return;
				}
				if (Ae([a]), !await mt.confirm(q("确定删除画布“{0}”吗？对应的“{1}”文件及仅由这个画布使用的素材也会删除，其他画布共用的素材会保留。删除后无法恢复。", {
					0: e.name,
					1: n
				}), q("删除画布"), {
					type: "warning",
					get confirmButtonText() {
						return q("删除");
					},
					get cancelButtonText() {
						return q("取消");
					},
					closeOnClickModal: !1
				}).then(() => !0, () => !1)) return;
				X(t), S.value === n && await Ve(a.id, t);
				let o = async (e) => {
					let t = await i.readJson(e);
					if (t?.toonflowCanvas !== !0 || !Array.isArray(t.nodes) || t.nodes.some((e) => !e || typeof e.id != "string")) throw Error(q("无法确认画布“{0}”的素材引用，已停止后续删除操作。", { 0: e }));
					return [...t.nodes, ..._(e)];
				}, s = [];
				await r.flushSave(async () => {
					if (X(t), e.id !== n || !m.value.includes(e)) throw Error(q("画布已变更，请重新选择"));
					s = await o(n), v || (await i.remove(n), X(t), m.value = m.value.filter((t) => t !== e), await I());
				}), v && await v(t, "delete", n), await r.flushSave(async () => {
					X(t);
					let e = (await Promise.all((await Ke(t, "", !0)).canvases.map((e) => o(e.id)))).flat(), n = nn(s, e);
					X(t);
					let r = (await Promise.allSettled(n.map((e) => i.remove(e, !0).catch((e) => {
						if (!_e.isAxiosError(e) || e.response?.data.data?.code !== "ENOENT") throw e;
					})))).flatMap((e, t) => e.status === "rejected" ? [n[t]] : []);
					if (r.length) throw Error(q("画布已删除，但 {0} 个素材目录清理失败：{1}", {
						0: r.length,
						1: r.join("、")
					}));
				}), r.directory === t && Q.success(q("画布已删除"));
			} catch (e) {
				r.directory === t && Q.error(Ie(e, q("删除画布失败")));
			} finally {
				r.directory === t && (D.value = !1);
			}
		}
		async function We(e, t, n) {
			t !== void 0 && (t = Ct(t));
			let r = _n(e), i = {
				nodes: [],
				edges: [],
				viewport: {
					x: 0,
					y: 0,
					zoom: 1
				}
			};
			for (let a = 1;; a++) {
				X(e, n);
				let o = t ?? `画布${a}`, s = `${o}.json`;
				try {
					return await r.writeJson(s, {
						toonflowCanvas: !0,
						...i
					}, !0), {
						id: s,
						name: o,
						flow: i
					};
				} catch (e) {
					if (t !== void 0 || !_e.isAxiosError(e) || e.response?.status !== 409 || e.response.data.data?.code !== "EEXIST") throw e;
				}
			}
		}
		async function Ge(e, t = "", n = !1, r) {
			let i = _n(e), { entries: a, empty: o } = await i.list(t, r), s = [];
			for (let t = 0; t < a.length; t++) {
				X(e, r);
				let o = a[t];
				if (o.type !== "directory" || ["assets", ".agent"].includes(o.name.toLowerCase())) continue;
				let c = { ...o };
				if (s.push(c), n) {
					let e = await i.list(o.path, r);
					c.empty = e.empty, a.push(...e.entries);
				}
			}
			return {
				entries: a,
				empty: o,
				folders: s.sort((e, t) => e.path.localeCompare(t.path, "zh-CN", { numeric: !0 }))
			};
		}
		async function Ke(e, t = "", n = !1, r) {
			let i = _n(e), { entries: a, folders: o, empty: s } = await Ge(e, t, n, r);
			return {
				canvases: (await Promise.all(a.filter((e) => e.type === "file" && /\.json$/i.test(e.name)).map(async (e) => await $t(i, e.path, r) ? {
					id: e.path,
					name: e.name.slice(0, -5)
				} : null))).filter((e) => e !== null).sort((e, t) => e.name.localeCompare(t.name, "zh-CN", { numeric: !0 })),
				folders: o,
				empty: s
			};
		}
		async function qe(e, t) {
			let n = Be(t);
			D.value = !0;
			try {
				let r = await We(n, e, t);
				return X(n), m.value = [...m.value, r], t?.throwIfAborted(), await Ve(r.id, n, t), C.value = !1, r.id;
			} finally {
				r.directory === n && (D.value = !1);
			}
		}
		async function Je() {
			if (ge.value || F.value !== null || ve.value !== null || !r.directory) return;
			let e = r.directory;
			D.value = !0;
			try {
				let t = await We(e);
				X(e), m.value = [...m.value, t], me.value = "", L.value = t.id, D.value = !1, await Ye(t);
			} catch (t) {
				r.directory === e && Q.error(Ie(t, q("新增画布失败")));
			} finally {
				r.directory === e && (D.value = !1);
			}
		}
		async function Ye(e) {
			D.value || F.value !== null || (F.value = e.id, B.value = e.name, V.value = "", await I(), ee.value?.focus(), ee.value?.select());
		}
		async function Xe() {
			ge.value || F.value !== null || ve.value !== null || (me.value = "", V.value = "", ve.value = "新建文件夹", await I(), ye.value?.focus(), ye.value?.select());
		}
		function Ze() {
			D.value || (ve.value = null);
		}
		function Qe(e) {
			if (e = Ct(e, "文件夹"), e.toLowerCase() === "assets") throw Error(q("“assets”是保留的节点素材目录名称，请使用其他文件夹名称。"));
			if (e.toLowerCase() === ".agent") throw Error(q("“.agent”是保留的 Agent 数据目录名称，请使用其他文件夹名称。"));
			return e;
		}
		async function $e(e) {
			if (e instanceof KeyboardEvent && e.isComposing || ve.value === null || D.value || !r.directory) return;
			if (!ve.value.trim()) {
				Ze();
				return;
			}
			let t = r.directory;
			D.value = !0, V.value = "";
			try {
				let e = Qe(ve.value);
				await _n(t).mkdir(e), X(t), ve.value = null, await Pe();
			} catch (e) {
				t === r.directory && (V.value = Ie(e, q("创建文件夹失败")));
			} finally {
				t === r.directory && (D.value = !1);
			}
		}
		function et(e, t) {
			if (e.preventDefault(), ge.value || F.value !== null || ve.value !== null || t.draft) return;
			xe.value?.handleClose(), Ce.value = t, J.value = !1;
			let n = e.currentTarget, r = e.type === "contextmenu" ? new DOMRect(e.clientX, e.clientY, 0, 0) : n.getBoundingClientRect();
			Se.value = { getBoundingClientRect: () => r }, I(() => xe.value?.handleOpen());
		}
		function tt(e) {
			let t = Ce.value;
			return !t || e === De(t.path) || t.type === "directory" && (e === t.path || e.startsWith(`${t.path}/`));
		}
		async function it(e, t, n) {
			if (X(n), !v) throw Error(q("工作区文件管理尚未就绪"));
			await v(n, "move", e.path, t, e.type === "directory" ? "directory" : "canvas"), X(n), await Pe();
		}
		async function pt(e, t = !1) {
			let n = Ce.value, i = r.directory;
			if (n && i && !ge.value && !tt(e)) {
				xe.value?.handleClose(), D.value = !0, V.value = "";
				try {
					t && (await _n(i).mkdir(e), X(i)), await it(n, `${e ? `${e}/` : ""}${n.path.split("/").at(-1)}`, i);
				} catch (e) {
					i === r.directory && (V.value = Ie(e, q("移动失败")));
				} finally {
					i === r.directory && (D.value = !1);
				}
			}
		}
		async function gt() {
			let e = r.directory;
			xe.value?.handleClose();
			try {
				let { value: t } = await mt.prompt(q("新文件夹将创建在画布根目录"), q("新建文件夹"), {
					inputValue: "新建文件夹",
					get confirmButtonText() {
						return q("创建并移动");
					},
					get cancelButtonText() {
						return q("取消");
					},
					inputValidator: (e) => {
						try {
							return Qe(e), !0;
						} catch (e) {
							return e.message;
						}
					}
				});
				if (e !== r.directory) return;
				await pt(Qe(t), !0);
			} catch (e) {
				e !== "cancel" && e !== "close" && Q.error(Ie(e, q("创建文件夹失败")));
			}
		}
		async function vt(e) {
			let t = Ce.value, n = r.directory;
			if (t && n && !ge.value) {
				if (e === "move") {
					J.value = !0;
					return;
				}
				if (xe.value?.handleClose(), t.type === "file") {
					let n = m.value.find((e) => e.id === t.path);
					n && (e === "rename" ? await Ye(n) : e === "delete" && await Ue(n));
					return;
				}
				D.value = !0, V.value = "";
				try {
					if (e === "rename") {
						let { value: e } = await mt.prompt(q("文件夹名称"), q("重命名"), {
							inputValue: t.name,
							get confirmButtonText() {
								return q("保存");
							},
							get cancelButtonText() {
								return q("取消");
							},
							inputValidator: (e) => {
								try {
									return Qe(e), !0;
								} catch (e) {
									return e.message;
								}
							}
						}), r = Qe(e);
						r !== t.name && await it(t, `${De(t.path) ? `${De(t.path)}/` : ""}${r}`, n);
					} else e === "delete" && (await mt.confirm(q("确定删除文件夹“{0}”？", { 0: t.name }), q("删除文件夹"), {
						type: "warning",
						get confirmButtonText() {
							return q("删除");
						},
						get cancelButtonText() {
							return q("取消");
						}
					}), X(n), await _n(n).remove(t.path), X(n), await Pe());
				} catch (e) {
					n === r.directory && e !== "cancel" && e !== "close" && (V.value = Ie(e, q("文件夹操作失败")));
				} finally {
					n === r.directory && (D.value = !1);
				}
			}
		}
		async function St() {
			if (D.value) return;
			F.value = null, V.value = "";
			let e = L.value;
			L.value = null, e && await He(e);
		}
		function Ct(e, t = "画布") {
			if (e = e.trim(), !e || e.length > 120 || /[<>:"/\\|?*\x00-\x1f]/.test(e) || /[. ]$/.test(e) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e)) throw Error(q(t === "文件夹" ? "文件夹名称不是有效文件名" : "画布名称不是有效文件名"));
			return e;
		}
		async function Dt(e, t, n, i) {
			X(n, i);
			let a = m.value.find((t) => t.id === e);
			if (!a) throw Error(q("画布不存在，请重新获取画布列表"));
			if (t = Ct(t), t === a.name) return;
			let o = `${e.slice(0, e.lastIndexOf("/") + 1)}${t}.json`;
			if (v) {
				await v(n, "rename", e, o), X(n, i);
				return;
			}
			await r.flushSave(async () => {
				X(n, i), await _n(n).rename(e, o), X(n), S.value === e && (S.value = o), L.value === e && (L.value = o), F.value === e && (F.value = o), Object.assign(a, {
					id: o,
					name: t
				}), m.value = [...m.value], i?.throwIfAborted();
			}), X(n, i);
		}
		function Ot(e, t) {
			S.value === e && (S.value = t), L.value === e && (L.value = t), F.value === e && (F.value = t);
		}
		async function kt(e, t, n) {
			let i = Be(n);
			D.value = !0;
			try {
				await Dt(e, t, i, n);
			} finally {
				r.directory === i && (D.value = !1);
			}
		}
		async function At(e) {
			if (e instanceof KeyboardEvent && e.isComposing) return;
			let t = F.value;
			if (D.value || !r.directory || t === null) return;
			let n = r.directory, i = m.value.find((e) => e.id === t);
			if (!B.value.trim() || B.value.trim() === i?.name) {
				await St();
				return;
			}
			D.value = !0, V.value = "";
			try {
				await Dt(t, B.value, n), D.value = !1, await St();
			} catch (e) {
				r.directory === n && (V.value = Ie(e, q("重命名画布失败")), C.value = !0);
			} finally {
				r.directory === n && (D.value = !1);
			}
		}
		function jt(e, t, n, r, i) {
			let a = m.value.find((t) => t.id === e)?.flow?.nodes.find((e) => e.id === t);
			if (!a) return;
			let o = a.data ??= {}, s = o.outputs?.[n];
			s?.dataType === "STRING" ? s.value = r : i && ((o.outputs ??= {})[n] = {
				dataType: "STRING",
				value: r
			});
		}
		return n({
			getCanvases: Re,
			peekCanvases: Le,
			initialized: j,
			addCanvas: qe,
			switchCanvas: Z,
			renameCanvas: kt,
			syncCanvasPath: Ot,
			syncDocumentNode: jt,
			loadError: P
		}), (n, r) => {
			let o = rt, s = yt, c = ht, m = ct, _ = at, v = xt, x = bt, w = _t, E = st, j = ft, P = $, I = ot;
			return O(), y(A, null, [i(f(ze), {
				class: t(["canvasMenuPanel", { workbenchCanvasMenu: f(!0) }]),
				position: "top-left"
			}, {
				default: M(() => [i(w, {
					class: "canvasMenu",
					shadow: "never",
					bodyStyle: { padding: "2px 4px" }
				}, {
					default: M(() => [g("div", Ll, [
						f(!0) ? W("v-if", !0) : (O(), R(o, {
							key: 0,
							modelValue: d.value,
							"onUpdate:modelValue": r[0] ||= (e) => d.value = e,
							class: "workspaceNameInput",
							style: k({ "--workspaceName": JSON.stringify(d.value || " ") }),
							size: "small",
							title: e.directory,
							disabled: !f(l).project,
							"aria-label": f(q)("项目名称"),
							onKeydown: [
								r[1] ||= K(() => {}, ["stop"]),
								G(p, ["enter"]),
								r[2] ||= G(K((e) => d.value = u.value, ["prevent"]), ["esc"])
							],
							onBlur: p
						}, null, 8, [
							"modelValue",
							"style",
							"title",
							"disabled",
							"aria-label"
						])),
						f(!0) ? W("v-if", !0) : (O(), R(s, {
							key: 1,
							direction: "vertical"
						})),
						i(x, {
							visible: C.value,
							"onUpdate:visible": r[12] ||= (e) => C.value = e,
							trigger: "click",
							placement: "bottom-start",
							width: f(!0) ? "min(320px, calc(100vw - 24px))" : 320,
							showArrow: !1,
							disabled: !e.directory
						}, {
							reference: M(() => [i(c, {
								class: "canvasTrigger",
								text: "",
								loading: D.value,
								disabled: D.value || !e.directory,
								"aria-label": f(q)("切换画布"),
								"aria-expanded": C.value
							}, {
								default: M(() => [g("span", null, N(T.value), 1), (O(), R(H(C.value ? f(Et) : f(Tt)), {
									size: 14,
									"aria-hidden": "true"
								}))]),
								_: 1
							}, 8, [
								"loading",
								"disabled",
								"aria-label",
								"aria-expanded"
							])]),
							default: M(() => [g("div", {
								ref_key: "canvasPicker",
								ref: pe,
								class: "canvasPicker",
								onKeydown: r[11] ||= G((e) => C.value = !1, ["esc"])
							}, [
								g("div", Rl, [
									i(o, {
										modelValue: me.value,
										"onUpdate:modelValue": r[3] ||= (e) => me.value = e,
										prefixIcon: f(Jt),
										placeholder: f(q)("搜索画布"),
										"aria-label": f(q)("搜索画布"),
										clearable: "",
										onKeydown: r[4] ||= G(K((e) => me.value = "", ["stop"]), ["esc"])
									}, null, 8, [
										"modelValue",
										"prefixIcon",
										"placeholder",
										"aria-label"
									]),
									i(c, {
										class: "iconButton",
										text: "",
										icon: f(Wt),
										disabled: ge.value || F.value !== null || ve.value !== null,
										title: f(q)("新建文件夹"),
										"aria-label": f(q)("新建画布文件夹"),
										onClick: Xe
									}, null, 8, [
										"icon",
										"disabled",
										"title",
										"aria-label"
									]),
									i(c, {
										class: "iconButton",
										text: "",
										icon: f(Kt),
										disabled: ge.value || F.value !== null || ve.value !== null,
										title: f(q)("新增画布"),
										"aria-label": f(q)("新增画布"),
										onClick: Je
									}, null, 8, [
										"icon",
										"disabled",
										"title",
										"aria-label"
									])
								]),
								h((O(), R(_, { maxHeight: "min(440px, calc(100dvh - 198px))" }, {
									default: M(() => [C.value ? (O(), R(m, {
										key: 0,
										ref_key: "canvasTree",
										ref: de,
										class: "canvasTree",
										data: Te.value,
										nodeKey: "path",
										props: {
											label: "name",
											isLeaf: (e) => e.type === "file" || e.draft || e.empty === !0
										},
										lazy: "",
										load: Me,
										defaultExpandedKeys: ce.value,
										autoExpandParent: !1,
										icon: f(ut),
										currentNodeKey: S.value,
										filterNodeMethod: Oe,
										highlightCurrent: "",
										emptyText: "",
										onNodeClick: Fe,
										onNodeExpand: Ne,
										onNodeCollapse: Y
									}, {
										default: M(({ data: e, node: t }) => [g("div", {
											class: "canvasEntry",
											title: e.path,
											onContextmenu: (t) => et(t, e)
										}, [
											e.type === "directory" ? (O(), R(H(t.expanded && !t.isLeaf ? f(lt) : f(dt)), {
												key: 0,
												class: "folderIcon",
												size: 18,
												"aria-hidden": "true"
											})) : (O(), R(f(en), {
												key: 1,
												class: "canvasIcon",
												size: 18
											})),
											e.draft ? (O(), R(o, {
												key: 2,
												ref_key: "folderInput",
												ref: ye,
												modelValue: ve.value,
												"onUpdate:modelValue": r[5] ||= (e) => ve.value = e,
												class: "nameEditor",
												size: "small",
												"aria-label": f(q)("文件夹名称"),
												disabled: D.value,
												maxlength: 120,
												onClick: r[6] ||= K(() => {}, ["stop"]),
												onKeydown: [
													r[7] ||= K(() => {}, ["stop"]),
													G(K($e, ["prevent"]), ["enter"]),
													G(K(Ze, ["prevent"]), ["esc"])
												],
												onBlur: $e
											}, null, 8, [
												"modelValue",
												"aria-label",
												"disabled",
												"onKeydown"
											])) : F.value === e.path ? (O(), R(o, {
												key: 3,
												ref_key: "nameInput",
												ref: ee,
												modelValue: B.value,
												"onUpdate:modelValue": r[8] ||= (e) => B.value = e,
												class: "nameEditor",
												size: "small",
												disabled: D.value,
												maxlength: 120,
												"aria-label": L.value === e.path ? f(q)("新画布名称") : f(q)("画布名称"),
												onClick: r[9] ||= K(() => {}, ["stop"]),
												onKeydown: [
													r[10] ||= K(() => {}, ["stop"]),
													G(At, ["enter"]),
													G(K(St, ["prevent"]), ["esc"])
												],
												onBlur: At
											}, null, 8, [
												"modelValue",
												"disabled",
												"aria-label",
												"onKeydown"
											])) : (O(), y("span", Bl, N(e.name), 1)),
											S.value === e.path ? (O(), R(f(wt), {
												key: 5,
												class: "selectedIcon",
												size: 16,
												"aria-hidden": "true"
											})) : W("v-if", !0),
											!e.draft && F.value !== e.path ? (O(), R(c, {
												key: 6,
												class: "moreButton",
												text: "",
												icon: f(Bt),
												disabled: ge.value || F.value !== null || ve.value !== null,
												"aria-label": f(q)("更多 {0}", { 0: e.name }),
												title: f(q)("更多"),
												onClick: K((t) => et(t, e), ["stop"])
											}, null, 8, [
												"icon",
												"disabled",
												"aria-label",
												"title",
												"onClick"
											])) : W("v-if", !0)
										], 40, zl)]),
										_: 1
									}, 8, [
										"data",
										"props",
										"defaultExpandedKeys",
										"icon",
										"currentNodeKey"
									])) : W("v-if", !0)]),
									_: 1
								})), [[I, he.value]]),
								V.value ? (O(), R(v, {
									key: 0,
									type: "danger",
									role: "alert"
								}, {
									default: M(() => [a(N(V.value), 1)]),
									_: 1
								})) : W("v-if", !0)
							], 544)]),
							_: 1
						}, 8, [
							"visible",
							"width",
							"disabled"
						]),
						U(n.$slots, "actions", {}, void 0, !0)
					])]),
					_: 3
				}), g("div", Vl, [U(n.$slots, "default", {}, void 0, !0)])]),
				_: 3
			}, 8, ["class"]), i(P, {
				ref_key: "itemMenu",
				ref: xe,
				trigger: "contextmenu",
				virtualTriggering: "",
				virtualRef: Se.value,
				placement: "bottom-start",
				showArrow: !1,
				hideOnClick: !1,
				appendTo: pe.value,
				popperClass: "canvasActionMenu",
				onCommand: vt,
				onVisibleChange: r[16] ||= (e) => {
					e || (J.value = !1);
				}
			}, {
				dropdown: M(() => [Ce.value ? (O(), R(j, { key: 0 }, {
					default: M(() => [
						i(E, {
							command: "move",
							disabled: ge.value
						}, {
							default: M(() => [i(x, {
								visible: J.value,
								"onUpdate:visible": r[15] ||= (e) => J.value = e,
								trigger: "hover",
								placement: "right-start",
								width: 220,
								offset: 0,
								showArrow: !1,
								showAfter: 0,
								hideAfter: 150,
								appendTo: pe.value
							}, {
								reference: M(() => [g("span", Hl, [g("span", Ul, N(f(q)("移动到")), 1), i(f(ut), { size: 14 })])]),
								default: M(() => [g("div", {
									class: "moveDestinations",
									role: "menu",
									"aria-label": f(q)("移动到目录"),
									onClick: r[13] ||= K(() => {}, ["stop"]),
									onKeydown: r[14] ||= K(() => {}, ["stop"])
								}, [i(c, {
									text: "",
									icon: f(Wt),
									disabled: ge.value,
									role: "menuitem",
									onClick: gt
								}, {
									default: M(() => [a(N(f(q)("新建文件夹")), 1)]),
									_: 1
								}, 8, ["icon", "disabled"]), i(_, { maxHeight: "260px" }, {
									default: M(() => [(O(!0), y(A, null, b(Ee.value, (e) => (O(), R(c, {
										key: e.path,
										text: "",
										icon: f(dt),
										disabled: ge.value || tt(e.path),
										role: "menuitem",
										title: e.label,
										onClick: (t) => pt(e.path)
									}, {
										default: M(() => [a(N(e.label), 1)]),
										_: 2
									}, 1032, [
										"icon",
										"disabled",
										"title",
										"onClick"
									]))), 128))]),
									_: 1
								})], 40, Wl)]),
								_: 1
							}, 8, ["visible", "appendTo"])]),
							_: 1
						}, 8, ["disabled"]),
						i(E, {
							command: "rename",
							disabled: ge.value
						}, {
							default: M(() => [a(N(f(q)("重命名")), 1)]),
							_: 1
						}, 8, ["disabled"]),
						i(E, {
							class: "deleteAction",
							command: "delete",
							disabled: ge.value || Ce.value.type === "directory" && !Ce.value.empty,
							title: Ce.value.type === "directory" && !Ce.value.empty ? f(q)("请先移出或删除文件夹内的内容") : void 0
						}, {
							default: M(() => [a(N(f(q)("删除")), 1)]),
							_: 1
						}, 8, ["disabled", "title"])
					]),
					_: 1
				})) : W("v-if", !0)]),
				_: 1
			}, 8, ["virtualRef", "appendTo"])], 64);
		};
	}
}), [["__scopeId", "data-v-9af22b12"]]), Kl = { value: () => {} };
function ql() {
	for (var e = 0, t = arguments.length, n = {}, r; e < t; ++e) {
		if (!(r = arguments[e] + "") || r in n || /[\s.]/.test(r)) throw Error("illegal type: " + r);
		n[r] = [];
	}
	return new Jl(n);
}
function Jl(e) {
	this._ = e;
}
function Yl(e, t) {
	return e.trim().split(/^|\s+/).map(function(e) {
		var n = "", r = e.indexOf(".");
		if (r >= 0 && (n = e.slice(r + 1), e = e.slice(0, r)), e && !t.hasOwnProperty(e)) throw Error("unknown type: " + e);
		return {
			type: e,
			name: n
		};
	});
}
Jl.prototype = ql.prototype = {
	constructor: Jl,
	on: function(e, t) {
		var n = this._, r = Yl(e + "", n), i, a = -1, o = r.length;
		if (arguments.length < 2) {
			for (; ++a < o;) if ((i = (e = r[a]).type) && (i = Xl(n[i], e.name))) return i;
			return;
		}
		if (t != null && typeof t != "function") throw Error("invalid callback: " + t);
		for (; ++a < o;) if (i = (e = r[a]).type) n[i] = Zl(n[i], e.name, t);
		else if (t == null) for (i in n) n[i] = Zl(n[i], e.name, null);
		return this;
	},
	copy: function() {
		var e = {}, t = this._;
		for (var n in t) e[n] = t[n].slice();
		return new Jl(e);
	},
	call: function(e, t) {
		if ((i = arguments.length - 2) > 0) for (var n = Array(i), r = 0, i, a; r < i; ++r) n[r] = arguments[r + 2];
		if (!this._.hasOwnProperty(e)) throw Error("unknown type: " + e);
		for (a = this._[e], r = 0, i = a.length; r < i; ++r) a[r].value.apply(t, n);
	},
	apply: function(e, t, n) {
		if (!this._.hasOwnProperty(e)) throw Error("unknown type: " + e);
		for (var r = this._[e], i = 0, a = r.length; i < a; ++i) r[i].value.apply(t, n);
	}
};
function Xl(e, t) {
	for (var n = 0, r = e.length, i; n < r; ++n) if ((i = e[n]).name === t) return i.value;
}
function Zl(e, t, n) {
	for (var r = 0, i = e.length; r < i; ++r) if (e[r].name === t) {
		e[r] = Kl, e = e.slice(0, r).concat(e.slice(r + 1));
		break;
	}
	return n != null && e.push({
		name: t,
		value: n
	}), e;
}
var Ql = "http://www.w3.org/1999/xhtml", $l = {
	svg: "http://www.w3.org/2000/svg",
	xhtml: Ql,
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace",
	xmlns: "http://www.w3.org/2000/xmlns/"
};
function eu(e) {
	var t = e += "", n = t.indexOf(":");
	return n >= 0 && (t = e.slice(0, n)) !== "xmlns" && (e = e.slice(n + 1)), $l.hasOwnProperty(t) ? {
		space: $l[t],
		local: e
	} : e;
}
function tu(e) {
	return function() {
		var t = this.ownerDocument, n = this.namespaceURI;
		return n === Ql && t.documentElement.namespaceURI === Ql ? t.createElement(e) : t.createElementNS(n, e);
	};
}
function nu(e) {
	return function() {
		return this.ownerDocument.createElementNS(e.space, e.local);
	};
}
function ru(e) {
	var t = eu(e);
	return (t.local ? nu : tu)(t);
}
function iu() {}
function au(e) {
	return e == null ? iu : function() {
		return this.querySelector(e);
	};
}
function ou(e) {
	typeof e != "function" && (e = au(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = Array(o), c, l, u = 0; u < o; ++u) (c = a[u]) && (l = e.call(c, c.__data__, u, a)) && ("__data__" in c && (l.__data__ = c.__data__), s[u] = l);
	return new Jd(r, this._parents);
}
function su(e) {
	return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function cu() {
	return [];
}
function lu(e) {
	return e == null ? cu : function() {
		return this.querySelectorAll(e);
	};
}
function uu(e) {
	return function() {
		return su(e.apply(this, arguments));
	};
}
function du(e) {
	e = typeof e == "function" ? uu(e) : lu(e);
	for (var t = this._groups, n = t.length, r = [], i = [], a = 0; a < n; ++a) for (var o = t[a], s = o.length, c, l = 0; l < s; ++l) (c = o[l]) && (r.push(e.call(c, c.__data__, l, o)), i.push(c));
	return new Jd(r, i);
}
function fu(e) {
	return function() {
		return this.matches(e);
	};
}
function pu(e) {
	return function(t) {
		return t.matches(e);
	};
}
var mu = Array.prototype.find;
function hu(e) {
	return function() {
		return mu.call(this.children, e);
	};
}
function gu() {
	return this.firstElementChild;
}
function _u(e) {
	return this.select(e == null ? gu : hu(typeof e == "function" ? e : pu(e)));
}
var vu = Array.prototype.filter;
function yu() {
	return Array.from(this.children);
}
function bu(e) {
	return function() {
		return vu.call(this.children, e);
	};
}
function xu(e) {
	return this.selectAll(e == null ? yu : bu(typeof e == "function" ? e : pu(e)));
}
function Su(e) {
	typeof e != "function" && (e = fu(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = [], c, l = 0; l < o; ++l) (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
	return new Jd(r, this._parents);
}
function Cu(e) {
	return Array(e.length);
}
function wu() {
	return new Jd(this._enter || this._groups.map(Cu), this._parents);
}
function Tu(e, t) {
	this.ownerDocument = e.ownerDocument, this.namespaceURI = e.namespaceURI, this._next = null, this._parent = e, this.__data__ = t;
}
Tu.prototype = {
	constructor: Tu,
	appendChild: function(e) {
		return this._parent.insertBefore(e, this._next);
	},
	insertBefore: function(e, t) {
		return this._parent.insertBefore(e, t);
	},
	querySelector: function(e) {
		return this._parent.querySelector(e);
	},
	querySelectorAll: function(e) {
		return this._parent.querySelectorAll(e);
	}
};
function Eu(e) {
	return function() {
		return e;
	};
}
function Du(e, t, n, r, i, a) {
	for (var o = 0, s, c = t.length, l = a.length; o < l; ++o) (s = t[o]) ? (s.__data__ = a[o], r[o] = s) : n[o] = new Tu(e, a[o]);
	for (; o < c; ++o) (s = t[o]) && (i[o] = s);
}
function Ou(e, t, n, r, i, a, o) {
	var s, c, l = /* @__PURE__ */ new Map(), u = t.length, d = a.length, f = Array(u), p;
	for (s = 0; s < u; ++s) (c = t[s]) && (f[s] = p = o.call(c, c.__data__, s, t) + "", l.has(p) ? i[s] = c : l.set(p, c));
	for (s = 0; s < d; ++s) p = o.call(e, a[s], s, a) + "", (c = l.get(p)) ? (r[s] = c, c.__data__ = a[s], l.delete(p)) : n[s] = new Tu(e, a[s]);
	for (s = 0; s < u; ++s) (c = t[s]) && l.get(f[s]) === c && (i[s] = c);
}
function ku(e) {
	return e.__data__;
}
function Au(e, t) {
	if (!arguments.length) return Array.from(this, ku);
	var n = t ? Ou : Du, r = this._parents, i = this._groups;
	typeof e != "function" && (e = Eu(e));
	for (var a = i.length, o = Array(a), s = Array(a), c = Array(a), l = 0; l < a; ++l) {
		var u = r[l], d = i[l], f = d.length, p = ju(e.call(u, u && u.__data__, l, r)), m = p.length, h = s[l] = Array(m), g = o[l] = Array(m);
		n(u, d, h, g, c[l] = Array(f), p, t);
		for (var _ = 0, v = 0, y, b; _ < m; ++_) if (y = h[_]) {
			for (_ >= v && (v = _ + 1); !(b = g[v]) && ++v < m;);
			y._next = b || null;
		}
	}
	return o = new Jd(o, r), o._enter = s, o._exit = c, o;
}
function ju(e) {
	return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function Mu() {
	return new Jd(this._exit || this._groups.map(Cu), this._parents);
}
function Nu(e, t, n) {
	var r = this.enter(), i = this, a = this.exit();
	return typeof e == "function" ? (r = e(r), r &&= r.selection()) : r = r.append(e + ""), t != null && (i = t(i), i &&= i.selection()), n == null ? a.remove() : n(a), r && i ? r.merge(i).order() : i;
}
function Pu(e) {
	for (var t = e.selection ? e.selection() : e, n = this._groups, r = t._groups, i = n.length, a = r.length, o = Math.min(i, a), s = Array(i), c = 0; c < o; ++c) for (var l = n[c], u = r[c], d = l.length, f = s[c] = Array(d), p, m = 0; m < d; ++m) (p = l[m] || u[m]) && (f[m] = p);
	for (; c < i; ++c) s[c] = n[c];
	return new Jd(s, this._parents);
}
function Fu() {
	for (var e = this._groups, t = -1, n = e.length; ++t < n;) for (var r = e[t], i = r.length - 1, a = r[i], o; --i >= 0;) (o = r[i]) && (a && o.compareDocumentPosition(a) ^ 4 && a.parentNode.insertBefore(o, a), a = o);
	return this;
}
function Iu(e) {
	e ||= Lu;
	function t(t, n) {
		return t && n ? e(t.__data__, n.__data__) : !t - !n;
	}
	for (var n = this._groups, r = n.length, i = Array(r), a = 0; a < r; ++a) {
		for (var o = n[a], s = o.length, c = i[a] = Array(s), l, u = 0; u < s; ++u) (l = o[u]) && (c[u] = l);
		c.sort(t);
	}
	return new Jd(i, this._parents).order();
}
function Lu(e, t) {
	return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function Ru() {
	var e = arguments[0];
	return arguments[0] = this, e.apply(null, arguments), this;
}
function zu() {
	return Array.from(this);
}
function Bu() {
	for (var e = this._groups, t = 0, n = e.length; t < n; ++t) for (var r = e[t], i = 0, a = r.length; i < a; ++i) {
		var o = r[i];
		if (o) return o;
	}
	return null;
}
function Vu() {
	let e = 0;
	for (let t of this) ++e;
	return e;
}
function Hu() {
	return !this.node();
}
function Uu(e) {
	for (var t = this._groups, n = 0, r = t.length; n < r; ++n) for (var i = t[n], a = 0, o = i.length, s; a < o; ++a) (s = i[a]) && e.call(s, s.__data__, a, i);
	return this;
}
function Wu(e) {
	return function() {
		this.removeAttribute(e);
	};
}
function Gu(e) {
	return function() {
		this.removeAttributeNS(e.space, e.local);
	};
}
function Ku(e, t) {
	return function() {
		this.setAttribute(e, t);
	};
}
function qu(e, t) {
	return function() {
		this.setAttributeNS(e.space, e.local, t);
	};
}
function Ju(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? this.removeAttribute(e) : this.setAttribute(e, n);
	};
}
function Yu(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, n);
	};
}
function Xu(e, t) {
	var n = eu(e);
	if (arguments.length < 2) {
		var r = this.node();
		return n.local ? r.getAttributeNS(n.space, n.local) : r.getAttribute(n);
	}
	return this.each((t == null ? n.local ? Gu : Wu : typeof t == "function" ? n.local ? Yu : Ju : n.local ? qu : Ku)(n, t));
}
function Zu(e) {
	return e.ownerDocument && e.ownerDocument.defaultView || e.document && e || e.defaultView;
}
function Qu(e) {
	return function() {
		this.style.removeProperty(e);
	};
}
function $u(e, t, n) {
	return function() {
		this.style.setProperty(e, t, n);
	};
}
function ed(e, t, n) {
	return function() {
		var r = t.apply(this, arguments);
		r == null ? this.style.removeProperty(e) : this.style.setProperty(e, r, n);
	};
}
function td(e, t, n) {
	return arguments.length > 1 ? this.each((t == null ? Qu : typeof t == "function" ? ed : $u)(e, t, n ?? "")) : nd(this.node(), e);
}
function nd(e, t) {
	return e.style.getPropertyValue(t) || Zu(e).getComputedStyle(e, null).getPropertyValue(t);
}
function rd(e) {
	return function() {
		delete this[e];
	};
}
function id(e, t) {
	return function() {
		this[e] = t;
	};
}
function ad(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? delete this[e] : this[e] = n;
	};
}
function od(e, t) {
	return arguments.length > 1 ? this.each((t == null ? rd : typeof t == "function" ? ad : id)(e, t)) : this.node()[e];
}
function sd(e) {
	return e.trim().split(/^|\s+/);
}
function cd(e) {
	return e.classList || new ld(e);
}
function ld(e) {
	this._node = e, this._names = sd(e.getAttribute("class") || "");
}
ld.prototype = {
	add: function(e) {
		this._names.indexOf(e) < 0 && (this._names.push(e), this._node.setAttribute("class", this._names.join(" ")));
	},
	remove: function(e) {
		var t = this._names.indexOf(e);
		t >= 0 && (this._names.splice(t, 1), this._node.setAttribute("class", this._names.join(" ")));
	},
	contains: function(e) {
		return this._names.indexOf(e) >= 0;
	}
};
function ud(e, t) {
	for (var n = cd(e), r = -1, i = t.length; ++r < i;) n.add(t[r]);
}
function dd(e, t) {
	for (var n = cd(e), r = -1, i = t.length; ++r < i;) n.remove(t[r]);
}
function fd(e) {
	return function() {
		ud(this, e);
	};
}
function pd(e) {
	return function() {
		dd(this, e);
	};
}
function md(e, t) {
	return function() {
		(t.apply(this, arguments) ? ud : dd)(this, e);
	};
}
function hd(e, t) {
	var n = sd(e + "");
	if (arguments.length < 2) {
		for (var r = cd(this.node()), i = -1, a = n.length; ++i < a;) if (!r.contains(n[i])) return !1;
		return !0;
	}
	return this.each((typeof t == "function" ? md : t ? fd : pd)(n, t));
}
function gd() {
	this.textContent = "";
}
function _d(e) {
	return function() {
		this.textContent = e;
	};
}
function vd(e) {
	return function() {
		var t = e.apply(this, arguments);
		this.textContent = t ?? "";
	};
}
function yd(e) {
	return arguments.length ? this.each(e == null ? gd : (typeof e == "function" ? vd : _d)(e)) : this.node().textContent;
}
function bd() {
	this.innerHTML = "";
}
function xd(e) {
	return function() {
		this.innerHTML = e;
	};
}
function Sd(e) {
	return function() {
		var t = e.apply(this, arguments);
		this.innerHTML = t ?? "";
	};
}
function Cd(e) {
	return arguments.length ? this.each(e == null ? bd : (typeof e == "function" ? Sd : xd)(e)) : this.node().innerHTML;
}
function wd() {
	this.nextSibling && this.parentNode.appendChild(this);
}
function Td() {
	return this.each(wd);
}
function Ed() {
	this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function Dd() {
	return this.each(Ed);
}
function Od(e) {
	var t = typeof e == "function" ? e : ru(e);
	return this.select(function() {
		return this.appendChild(t.apply(this, arguments));
	});
}
function kd() {
	return null;
}
function Ad(e, t) {
	var n = typeof e == "function" ? e : ru(e), r = t == null ? kd : typeof t == "function" ? t : au(t);
	return this.select(function() {
		return this.insertBefore(n.apply(this, arguments), r.apply(this, arguments) || null);
	});
}
function jd() {
	var e = this.parentNode;
	e && e.removeChild(this);
}
function Md() {
	return this.each(jd);
}
function Nd() {
	var e = this.cloneNode(!1), t = this.parentNode;
	return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Pd() {
	var e = this.cloneNode(!0), t = this.parentNode;
	return t ? t.insertBefore(e, this.nextSibling) : e;
}
function Fd(e) {
	return this.select(e ? Pd : Nd);
}
function Id(e) {
	return arguments.length ? this.property("__data__", e) : this.node().__data__;
}
function Ld(e) {
	return function(t) {
		e.call(this, t, this.__data__);
	};
}
function Rd(e) {
	return e.trim().split(/^|\s+/).map(function(e) {
		var t = "", n = e.indexOf(".");
		return n >= 0 && (t = e.slice(n + 1), e = e.slice(0, n)), {
			type: e,
			name: t
		};
	});
}
function zd(e) {
	return function() {
		var t = this.__on;
		if (t) {
			for (var n = 0, r = -1, i = t.length, a; n < i; ++n) a = t[n], (!e.type || a.type === e.type) && a.name === e.name ? this.removeEventListener(a.type, a.listener, a.options) : t[++r] = a;
			++r ? t.length = r : delete this.__on;
		}
	};
}
function Bd(e, t, n) {
	return function() {
		var r = this.__on, i, a = Ld(t);
		if (r) {
			for (var o = 0, s = r.length; o < s; ++o) if ((i = r[o]).type === e.type && i.name === e.name) {
				this.removeEventListener(i.type, i.listener, i.options), this.addEventListener(i.type, i.listener = a, i.options = n), i.value = t;
				return;
			}
		}
		this.addEventListener(e.type, a, n), i = {
			type: e.type,
			name: e.name,
			value: t,
			listener: a,
			options: n
		}, r ? r.push(i) : this.__on = [i];
	};
}
function Vd(e, t, n) {
	var r = Rd(e + ""), i, a = r.length, o;
	if (arguments.length < 2) {
		var s = this.node().__on;
		if (s) {
			for (var c = 0, l = s.length, u; c < l; ++c) for (i = 0, u = s[c]; i < a; ++i) if ((o = r[i]).type === u.type && o.name === u.name) return u.value;
		}
		return;
	}
	for (s = t ? Bd : zd, i = 0; i < a; ++i) this.each(s(r[i], t, n));
	return this;
}
function Hd(e, t, n) {
	var r = Zu(e), i = r.CustomEvent;
	typeof i == "function" ? i = new i(t, n) : (i = r.document.createEvent("Event"), n ? (i.initEvent(t, n.bubbles, n.cancelable), i.detail = n.detail) : i.initEvent(t, !1, !1)), e.dispatchEvent(i);
}
function Ud(e, t) {
	return function() {
		return Hd(this, e, t);
	};
}
function Wd(e, t) {
	return function() {
		return Hd(this, e, t.apply(this, arguments));
	};
}
function Gd(e, t) {
	return this.each((typeof t == "function" ? Wd : Ud)(e, t));
}
function* Kd() {
	for (var e = this._groups, t = 0, n = e.length; t < n; ++t) for (var r = e[t], i = 0, a = r.length, o; i < a; ++i) (o = r[i]) && (yield o);
}
var qd = [null];
function Jd(e, t) {
	this._groups = e, this._parents = t;
}
function Yd() {
	return new Jd([[document.documentElement]], qd);
}
function Xd() {
	return this;
}
Jd.prototype = Yd.prototype = {
	constructor: Jd,
	select: ou,
	selectAll: du,
	selectChild: _u,
	selectChildren: xu,
	filter: Su,
	data: Au,
	enter: wu,
	exit: Mu,
	join: Nu,
	merge: Pu,
	selection: Xd,
	order: Fu,
	sort: Iu,
	call: Ru,
	nodes: zu,
	node: Bu,
	size: Vu,
	empty: Hu,
	each: Uu,
	attr: Xu,
	style: td,
	property: od,
	classed: hd,
	text: yd,
	html: Cd,
	raise: Td,
	lower: Dd,
	append: Od,
	insert: Ad,
	remove: Md,
	clone: Fd,
	datum: Id,
	on: Vd,
	dispatch: Gd,
	[Symbol.iterator]: Kd
};
function Zd(e) {
	return typeof e == "string" ? new Jd([[document.querySelector(e)]], [document.documentElement]) : new Jd([[e]], qd);
}
function Qd(e) {
	let t;
	for (; t = e.sourceEvent;) e = t;
	return e;
}
function $d(e, t) {
	if (e = Qd(e), t === void 0 && (t = e.currentTarget), t) {
		var n = t.ownerSVGElement || t;
		if (n.createSVGPoint) {
			var r = n.createSVGPoint();
			return r.x = e.clientX, r.y = e.clientY, r = r.matrixTransform(t.getScreenCTM().inverse()), [r.x, r.y];
		}
		if (t.getBoundingClientRect) {
			var i = t.getBoundingClientRect();
			return [e.clientX - i.left - t.clientLeft, e.clientY - i.top - t.clientTop];
		}
	}
	return [e.pageX, e.pageY];
}
var ef = {
	capture: !0,
	passive: !1
};
function tf(e) {
	e.preventDefault(), e.stopImmediatePropagation();
}
function nf(e) {
	var t = e.document.documentElement, n = Zd(e).on("dragstart.drag", tf, ef);
	"onselectstart" in t ? n.on("selectstart.drag", tf, ef) : (t.__noselect = t.style.MozUserSelect, t.style.MozUserSelect = "none");
}
function rf(e, t) {
	var n = e.document.documentElement, r = Zd(e).on("dragstart.drag", null);
	t && (r.on("click.drag", tf, ef), setTimeout(function() {
		r.on("click.drag", null);
	}, 0)), "onselectstart" in n ? r.on("selectstart.drag", null) : (n.style.MozUserSelect = n.__noselect, delete n.__noselect);
}
function af(e, t, n) {
	e.prototype = t.prototype = n, n.constructor = e;
}
function of(e, t) {
	var n = Object.create(e.prototype);
	for (var r in t) n[r] = t[r];
	return n;
}
function sf() {}
var cf = .7, lf = 1 / cf, uf = "\\s*([+-]?\\d+)\\s*", df = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", ff = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", pf = /^#([0-9a-f]{3,8})$/, mf = RegExp(`^rgb\\(${uf},${uf},${uf}\\)$`), hf = RegExp(`^rgb\\(${ff},${ff},${ff}\\)$`), gf = RegExp(`^rgba\\(${uf},${uf},${uf},${df}\\)$`), _f = RegExp(`^rgba\\(${ff},${ff},${ff},${df}\\)$`), vf = RegExp(`^hsl\\(${df},${ff},${ff}\\)$`), yf = RegExp(`^hsla\\(${df},${ff},${ff},${df}\\)$`), bf = {
	aliceblue: 15792383,
	antiquewhite: 16444375,
	aqua: 65535,
	aquamarine: 8388564,
	azure: 15794175,
	beige: 16119260,
	bisque: 16770244,
	black: 0,
	blanchedalmond: 16772045,
	blue: 255,
	blueviolet: 9055202,
	brown: 10824234,
	burlywood: 14596231,
	cadetblue: 6266528,
	chartreuse: 8388352,
	chocolate: 13789470,
	coral: 16744272,
	cornflowerblue: 6591981,
	cornsilk: 16775388,
	crimson: 14423100,
	cyan: 65535,
	darkblue: 139,
	darkcyan: 35723,
	darkgoldenrod: 12092939,
	darkgray: 11119017,
	darkgreen: 25600,
	darkgrey: 11119017,
	darkkhaki: 12433259,
	darkmagenta: 9109643,
	darkolivegreen: 5597999,
	darkorange: 16747520,
	darkorchid: 10040012,
	darkred: 9109504,
	darksalmon: 15308410,
	darkseagreen: 9419919,
	darkslateblue: 4734347,
	darkslategray: 3100495,
	darkslategrey: 3100495,
	darkturquoise: 52945,
	darkviolet: 9699539,
	deeppink: 16716947,
	deepskyblue: 49151,
	dimgray: 6908265,
	dimgrey: 6908265,
	dodgerblue: 2003199,
	firebrick: 11674146,
	floralwhite: 16775920,
	forestgreen: 2263842,
	fuchsia: 16711935,
	gainsboro: 14474460,
	ghostwhite: 16316671,
	gold: 16766720,
	goldenrod: 14329120,
	gray: 8421504,
	green: 32768,
	greenyellow: 11403055,
	grey: 8421504,
	honeydew: 15794160,
	hotpink: 16738740,
	indianred: 13458524,
	indigo: 4915330,
	ivory: 16777200,
	khaki: 15787660,
	lavender: 15132410,
	lavenderblush: 16773365,
	lawngreen: 8190976,
	lemonchiffon: 16775885,
	lightblue: 11393254,
	lightcoral: 15761536,
	lightcyan: 14745599,
	lightgoldenrodyellow: 16448210,
	lightgray: 13882323,
	lightgreen: 9498256,
	lightgrey: 13882323,
	lightpink: 16758465,
	lightsalmon: 16752762,
	lightseagreen: 2142890,
	lightskyblue: 8900346,
	lightslategray: 7833753,
	lightslategrey: 7833753,
	lightsteelblue: 11584734,
	lightyellow: 16777184,
	lime: 65280,
	limegreen: 3329330,
	linen: 16445670,
	magenta: 16711935,
	maroon: 8388608,
	mediumaquamarine: 6737322,
	mediumblue: 205,
	mediumorchid: 12211667,
	mediumpurple: 9662683,
	mediumseagreen: 3978097,
	mediumslateblue: 8087790,
	mediumspringgreen: 64154,
	mediumturquoise: 4772300,
	mediumvioletred: 13047173,
	midnightblue: 1644912,
	mintcream: 16121850,
	mistyrose: 16770273,
	moccasin: 16770229,
	navajowhite: 16768685,
	navy: 128,
	oldlace: 16643558,
	olive: 8421376,
	olivedrab: 7048739,
	orange: 16753920,
	orangered: 16729344,
	orchid: 14315734,
	palegoldenrod: 15657130,
	palegreen: 10025880,
	paleturquoise: 11529966,
	palevioletred: 14381203,
	papayawhip: 16773077,
	peachpuff: 16767673,
	peru: 13468991,
	pink: 16761035,
	plum: 14524637,
	powderblue: 11591910,
	purple: 8388736,
	rebeccapurple: 6697881,
	red: 16711680,
	rosybrown: 12357519,
	royalblue: 4286945,
	saddlebrown: 9127187,
	salmon: 16416882,
	sandybrown: 16032864,
	seagreen: 3050327,
	seashell: 16774638,
	sienna: 10506797,
	silver: 12632256,
	skyblue: 8900331,
	slateblue: 6970061,
	slategray: 7372944,
	slategrey: 7372944,
	snow: 16775930,
	springgreen: 65407,
	steelblue: 4620980,
	tan: 13808780,
	teal: 32896,
	thistle: 14204888,
	tomato: 16737095,
	turquoise: 4251856,
	violet: 15631086,
	wheat: 16113331,
	white: 16777215,
	whitesmoke: 16119285,
	yellow: 16776960,
	yellowgreen: 10145074
};
af(sf, Tf, {
	copy(e) {
		return Object.assign(new this.constructor(), this, e);
	},
	displayable() {
		return this.rgb().displayable();
	},
	hex: xf,
	formatHex: xf,
	formatHex8: Sf,
	formatHsl: Cf,
	formatRgb: wf,
	toString: wf
});
function xf() {
	return this.rgb().formatHex();
}
function Sf() {
	return this.rgb().formatHex8();
}
function Cf() {
	return Rf(this).formatHsl();
}
function wf() {
	return this.rgb().formatRgb();
}
function Tf(e) {
	var t, n;
	return e = (e + "").trim().toLowerCase(), (t = pf.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? Ef(t) : n === 3 ? new Af(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? Df(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? Df(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = mf.exec(e)) ? new Af(t[1], t[2], t[3], 1) : (t = hf.exec(e)) ? new Af(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = gf.exec(e)) ? Df(t[1], t[2], t[3], t[4]) : (t = _f.exec(e)) ? Df(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = vf.exec(e)) ? Lf(t[1], t[2] / 100, t[3] / 100, 1) : (t = yf.exec(e)) ? Lf(t[1], t[2] / 100, t[3] / 100, t[4]) : bf.hasOwnProperty(e) ? Ef(bf[e]) : e === "transparent" ? new Af(NaN, NaN, NaN, 0) : null;
}
function Ef(e) {
	return new Af(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function Df(e, t, n, r) {
	return r <= 0 && (e = t = n = NaN), new Af(e, t, n, r);
}
function Of(e) {
	return e instanceof sf || (e = Tf(e)), e ? (e = e.rgb(), new Af(e.r, e.g, e.b, e.opacity)) : new Af();
}
function kf(e, t, n, r) {
	return arguments.length === 1 ? Of(e) : new Af(e, t, n, r ?? 1);
}
function Af(e, t, n, r) {
	this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
af(Af, kf, of(sf, {
	brighter(e) {
		return e = e == null ? lf : lf ** +e, new Af(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? cf : cf ** +e, new Af(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	rgb() {
		return this;
	},
	clamp() {
		return new Af(Ff(this.r), Ff(this.g), Ff(this.b), Pf(this.opacity));
	},
	displayable() {
		return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
	},
	hex: jf,
	formatHex: jf,
	formatHex8: Mf,
	formatRgb: Nf,
	toString: Nf
}));
function jf() {
	return `#${If(this.r)}${If(this.g)}${If(this.b)}`;
}
function Mf() {
	return `#${If(this.r)}${If(this.g)}${If(this.b)}${If((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function Nf() {
	let e = Pf(this.opacity);
	return `${e === 1 ? "rgb(" : "rgba("}${Ff(this.r)}, ${Ff(this.g)}, ${Ff(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Pf(e) {
	return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Ff(e) {
	return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function If(e) {
	return e = Ff(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Lf(e, t, n, r) {
	return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new Bf(e, t, n, r);
}
function Rf(e) {
	if (e instanceof Bf) return new Bf(e.h, e.s, e.l, e.opacity);
	if (e instanceof sf || (e = Tf(e)), !e) return new Bf();
	if (e instanceof Bf) return e;
	e = e.rgb();
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = NaN, s = a - i, c = (a + i) / 2;
	return s ? (o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4, s /= c < .5 ? a + i : 2 - a - i, o *= 60) : s = c > 0 && c < 1 ? 0 : o, new Bf(o, s, c, e.opacity);
}
function zf(e, t, n, r) {
	return arguments.length === 1 ? Rf(e) : new Bf(e, t, n, r ?? 1);
}
function Bf(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
af(Bf, zf, of(sf, {
	brighter(e) {
		return e = e == null ? lf : lf ** +e, new Bf(this.h, this.s, this.l * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? cf : cf ** +e, new Bf(this.h, this.s, this.l * e, this.opacity);
	},
	rgb() {
		var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < .5 ? n : 1 - n) * t, i = 2 * n - r;
		return new Af(Uf(e >= 240 ? e - 240 : e + 120, i, r), Uf(e, i, r), Uf(e < 120 ? e + 240 : e - 120, i, r), this.opacity);
	},
	clamp() {
		return new Bf(Vf(this.h), Hf(this.s), Hf(this.l), Pf(this.opacity));
	},
	displayable() {
		return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
	},
	formatHsl() {
		let e = Pf(this.opacity);
		return `${e === 1 ? "hsl(" : "hsla("}${Vf(this.h)}, ${Hf(this.s) * 100}%, ${Hf(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
	}
}));
function Vf(e) {
	return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Hf(e) {
	return Math.max(0, Math.min(1, e || 0));
}
function Uf(e, t, n) {
	return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
var Wf = (e) => () => e;
function Gf(e, t) {
	return function(n) {
		return e + n * t;
	};
}
function Kf(e, t, n) {
	return e **= +n, t = t ** +n - e, n = 1 / n, function(r) {
		return (e + r * t) ** +n;
	};
}
function qf(e) {
	return (e = +e) == 1 ? Jf : function(t, n) {
		return n - t ? Kf(t, n, e) : Wf(isNaN(t) ? n : t);
	};
}
function Jf(e, t) {
	var n = t - e;
	return n ? Gf(e, n) : Wf(isNaN(e) ? t : e);
}
var Yf = function e(t) {
	var n = qf(t);
	function r(e, t) {
		var r = n((e = kf(e)).r, (t = kf(t)).r), i = n(e.g, t.g), a = n(e.b, t.b), o = Jf(e.opacity, t.opacity);
		return function(t) {
			return e.r = r(t), e.g = i(t), e.b = a(t), e.opacity = o(t), e + "";
		};
	}
	return r.gamma = e, r;
}(1);
function Xf(e, t) {
	return e = +e, t = +t, function(n) {
		return e * (1 - n) + t * n;
	};
}
var Zf = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, Qf = new RegExp(Zf.source, "g");
function $f(e) {
	return function() {
		return e;
	};
}
function ep(e) {
	return function(t) {
		return e(t) + "";
	};
}
function tp(e, t) {
	var n = Zf.lastIndex = Qf.lastIndex = 0, r, i, a, o = -1, s = [], c = [];
	for (e += "", t += ""; (r = Zf.exec(e)) && (i = Qf.exec(t));) (a = i.index) > n && (a = t.slice(n, a), s[o] ? s[o] += a : s[++o] = a), (r = r[0]) === (i = i[0]) ? s[o] ? s[o] += i : s[++o] = i : (s[++o] = null, c.push({
		i: o,
		x: Xf(r, i)
	})), n = Qf.lastIndex;
	return n < t.length && (a = t.slice(n), s[o] ? s[o] += a : s[++o] = a), s.length < 2 ? c[0] ? ep(c[0].x) : $f(t) : (t = c.length, function(e) {
		for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
		return s.join("");
	});
}
var np = 180 / Math.PI, rp = {
	translateX: 0,
	translateY: 0,
	rotate: 0,
	skewX: 0,
	scaleX: 1,
	scaleY: 1
};
function ip(e, t, n, r, i, a) {
	var o, s, c;
	return (o = Math.sqrt(e * e + t * t)) && (e /= o, t /= o), (c = e * n + t * r) && (n -= e * c, r -= t * c), (s = Math.sqrt(n * n + r * r)) && (n /= s, r /= s, c /= s), e * r < t * n && (e = -e, t = -t, c = -c, o = -o), {
		translateX: i,
		translateY: a,
		rotate: Math.atan2(t, e) * np,
		skewX: Math.atan(c) * np,
		scaleX: o,
		scaleY: s
	};
}
var ap;
function op(e) {
	let t = new (typeof DOMMatrix == "function" ? DOMMatrix : WebKitCSSMatrix)(e + "");
	return t.isIdentity ? rp : ip(t.a, t.b, t.c, t.d, t.e, t.f);
}
function sp(e) {
	return e == null || (ap ||= document.createElementNS("http://www.w3.org/2000/svg", "g"), ap.setAttribute("transform", e), !(e = ap.transform.baseVal.consolidate())) ? rp : (e = e.matrix, ip(e.a, e.b, e.c, e.d, e.e, e.f));
}
function cp(e, t, n, r) {
	function i(e) {
		return e.length ? e.pop() + " " : "";
	}
	function a(e, r, i, a, o, s) {
		if (e !== i || r !== a) {
			var c = o.push("translate(", null, t, null, n);
			s.push({
				i: c - 4,
				x: Xf(e, i)
			}, {
				i: c - 2,
				x: Xf(r, a)
			});
		} else (i || a) && o.push("translate(" + i + t + a + n);
	}
	function o(e, t, n, a) {
		e === t ? t && n.push(i(n) + "rotate(" + t + r) : (e - t > 180 ? t += 360 : t - e > 180 && (e += 360), a.push({
			i: n.push(i(n) + "rotate(", null, r) - 2,
			x: Xf(e, t)
		}));
	}
	function s(e, t, n, a) {
		e === t ? t && n.push(i(n) + "skewX(" + t + r) : a.push({
			i: n.push(i(n) + "skewX(", null, r) - 2,
			x: Xf(e, t)
		});
	}
	function c(e, t, n, r, a, o) {
		if (e !== n || t !== r) {
			var s = a.push(i(a) + "scale(", null, ",", null, ")");
			o.push({
				i: s - 4,
				x: Xf(e, n)
			}, {
				i: s - 2,
				x: Xf(t, r)
			});
		} else (n !== 1 || r !== 1) && a.push(i(a) + "scale(" + n + "," + r + ")");
	}
	return function(t, n) {
		var r = [], i = [];
		return t = e(t), n = e(n), a(t.translateX, t.translateY, n.translateX, n.translateY, r, i), o(t.rotate, n.rotate, r, i), s(t.skewX, n.skewX, r, i), c(t.scaleX, t.scaleY, n.scaleX, n.scaleY, r, i), t = n = null, function(e) {
			for (var t = -1, n = i.length, a; ++t < n;) r[(a = i[t]).i] = a.x(e);
			return r.join("");
		};
	};
}
var lp = cp(op, "px, ", "px)", "deg)"), up = cp(sp, ", ", ")", ")"), dp = 1e-12;
function fp(e) {
	return ((e = Math.exp(e)) + 1 / e) / 2;
}
function pp(e) {
	return ((e = Math.exp(e)) - 1 / e) / 2;
}
function mp(e) {
	return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
var hp = function e(t, n, r) {
	function i(e, i) {
		var a = e[0], o = e[1], s = e[2], c = i[0], l = i[1], u = i[2], d = c - a, f = l - o, p = d * d + f * f, m, h;
		if (p < dp) h = Math.log(u / s) / t, m = function(e) {
			return [
				a + e * d,
				o + e * f,
				s * Math.exp(t * e * h)
			];
		};
		else {
			var g = Math.sqrt(p), _ = (u * u - s * s + r * p) / (2 * s * n * g), v = (u * u - s * s - r * p) / (2 * u * n * g), y = Math.log(Math.sqrt(_ * _ + 1) - _);
			h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t, m = function(e) {
				var r = e * h, i = fp(y), c = s / (n * g) * (i * mp(t * r + y) - pp(y));
				return [
					a + c * d,
					o + c * f,
					s * i / fp(t * r + y)
				];
			};
		}
		return m.duration = h * 1e3 * t / Math.SQRT2, m;
	}
	return i.rho = function(t) {
		var n = Math.max(.001, +t), r = n * n;
		return e(n, r, r * r);
	}, i;
}(Math.SQRT2, 2, 4), gp = 0, _p = 0, vp = 0, yp = 1e3, bp, xp, Sp = 0, Cp = 0, wp = 0, Tp = typeof performance == "object" && performance.now ? performance : Date, Ep = typeof window == "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(e) {
	setTimeout(e, 17);
};
function Dp() {
	return Cp ||= (Ep(Op), Tp.now() + wp);
}
function Op() {
	Cp = 0;
}
function kp() {
	this._call = this._time = this._next = null;
}
kp.prototype = Ap.prototype = {
	constructor: kp,
	restart: function(e, t, n) {
		if (typeof e != "function") throw TypeError("callback is not a function");
		n = (n == null ? Dp() : +n) + (t == null ? 0 : +t), !this._next && xp !== this && (xp ? xp._next = this : bp = this, xp = this), this._call = e, this._time = n, Fp();
	},
	stop: function() {
		this._call && (this._call = null, this._time = Infinity, Fp());
	}
};
function Ap(e, t, n) {
	var r = new kp();
	return r.restart(e, t, n), r;
}
function jp() {
	Dp(), ++gp;
	for (var e = bp, t; e;) (t = Cp - e._time) >= 0 && e._call.call(void 0, t), e = e._next;
	--gp;
}
function Mp() {
	Cp = (Sp = Tp.now()) + wp, gp = _p = 0;
	try {
		jp();
	} finally {
		gp = 0, Pp(), Cp = 0;
	}
}
function Np() {
	var e = Tp.now(), t = e - Sp;
	t > yp && (wp -= t, Sp = e);
}
function Pp() {
	for (var e, t = bp, n, r = Infinity; t;) t._call ? (r > t._time && (r = t._time), e = t, t = t._next) : (n = t._next, t._next = null, t = e ? e._next = n : bp = n);
	xp = e, Fp(r);
}
function Fp(e) {
	gp || (_p &&= clearTimeout(_p), e - Cp > 24 ? (e < Infinity && (_p = setTimeout(Mp, e - Tp.now() - wp)), vp &&= clearInterval(vp)) : (vp ||= (Sp = Tp.now(), setInterval(Np, yp)), gp = 1, Ep(Mp)));
}
function Ip(e, t, n) {
	var r = new kp();
	return t = t == null ? 0 : +t, r.restart((n) => {
		r.stop(), e(n + t);
	}, t, n), r;
}
var Lp = ql("start", "end", "cancel", "interrupt"), Rp = [], zp = 0, Bp = 1, Vp = 2, Hp = 3, Up = 4, Wp = 5, Gp = 6;
function Kp(e, t, n, r, i, a) {
	var o = e.__transition;
	if (!o) e.__transition = {};
	else if (n in o) return;
	Xp(e, n, {
		name: t,
		index: r,
		group: i,
		on: Lp,
		tween: Rp,
		time: a.time,
		delay: a.delay,
		duration: a.duration,
		ease: a.ease,
		timer: null,
		state: zp
	});
}
function qp(e, t) {
	var n = Yp(e, t);
	if (n.state > zp) throw Error("too late; already scheduled");
	return n;
}
function Jp(e, t) {
	var n = Yp(e, t);
	if (n.state > Hp) throw Error("too late; already running");
	return n;
}
function Yp(e, t) {
	var n = e.__transition;
	if (!n || !(n = n[t])) throw Error("transition not found");
	return n;
}
function Xp(e, t, n) {
	var r = e.__transition, i;
	r[t] = n, n.timer = Ap(a, 0, n.time);
	function a(e) {
		n.state = Bp, n.timer.restart(o, n.delay, n.time), n.delay <= e && o(e - n.delay);
	}
	function o(a) {
		var l, u, d, f;
		if (n.state !== Bp) return c();
		for (l in r) if (f = r[l], f.name === n.name) {
			if (f.state === Hp) return Ip(o);
			f.state === Up ? (f.state = Gp, f.timer.stop(), f.on.call("interrupt", e, e.__data__, f.index, f.group), delete r[l]) : +l < t && (f.state = Gp, f.timer.stop(), f.on.call("cancel", e, e.__data__, f.index, f.group), delete r[l]);
		}
		if (Ip(function() {
			n.state === Hp && (n.state = Up, n.timer.restart(s, n.delay, n.time), s(a));
		}), n.state = Vp, n.on.call("start", e, e.__data__, n.index, n.group), n.state === Vp) {
			for (n.state = Hp, i = Array(d = n.tween.length), l = 0, u = -1; l < d; ++l) (f = n.tween[l].value.call(e, e.__data__, n.index, n.group)) && (i[++u] = f);
			i.length = u + 1;
		}
	}
	function s(t) {
		for (var r = t < n.duration ? n.ease.call(null, t / n.duration) : (n.timer.restart(c), n.state = Wp, 1), a = -1, o = i.length; ++a < o;) i[a].call(e, r);
		n.state === Wp && (n.on.call("end", e, e.__data__, n.index, n.group), c());
	}
	function c() {
		for (var i in n.state = Gp, n.timer.stop(), delete r[t], r) return;
		delete e.__transition;
	}
}
function Zp(e, t) {
	var n = e.__transition, r, i, a = !0, o;
	if (n) {
		for (o in t = t == null ? null : t + "", n) {
			if ((r = n[o]).name !== t) {
				a = !1;
				continue;
			}
			i = r.state > Vp && r.state < Wp, r.state = Gp, r.timer.stop(), r.on.call(i ? "interrupt" : "cancel", e, e.__data__, r.index, r.group), delete n[o];
		}
		a && delete e.__transition;
	}
}
function Qp(e) {
	return this.each(function() {
		Zp(this, e);
	});
}
function $p(e, t) {
	var n, r;
	return function() {
		var i = Jp(this, e), a = i.tween;
		if (a !== n) {
			r = n = a;
			for (var o = 0, s = r.length; o < s; ++o) if (r[o].name === t) {
				r = r.slice(), r.splice(o, 1);
				break;
			}
		}
		i.tween = r;
	};
}
function em(e, t, n) {
	var r, i;
	if (typeof n != "function") throw Error();
	return function() {
		var a = Jp(this, e), o = a.tween;
		if (o !== r) {
			i = (r = o).slice();
			for (var s = {
				name: t,
				value: n
			}, c = 0, l = i.length; c < l; ++c) if (i[c].name === t) {
				i[c] = s;
				break;
			}
			c === l && i.push(s);
		}
		a.tween = i;
	};
}
function tm(e, t) {
	var n = this._id;
	if (e += "", arguments.length < 2) {
		for (var r = Yp(this.node(), n).tween, i = 0, a = r.length, o; i < a; ++i) if ((o = r[i]).name === e) return o.value;
		return null;
	}
	return this.each((t == null ? $p : em)(n, e, t));
}
function nm(e, t, n) {
	var r = e._id;
	return e.each(function() {
		var e = Jp(this, r);
		(e.value ||= {})[t] = n.apply(this, arguments);
	}), function(e) {
		return Yp(e, r).value[t];
	};
}
function rm(e, t) {
	var n;
	return (typeof t == "number" ? Xf : t instanceof Tf ? Yf : (n = Tf(t)) ? (t = n, Yf) : tp)(e, t);
}
function im(e) {
	return function() {
		this.removeAttribute(e);
	};
}
function am(e) {
	return function() {
		this.removeAttributeNS(e.space, e.local);
	};
}
function om(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = this.getAttribute(e);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function sm(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = this.getAttributeNS(e.space, e.local);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function cm(e, t, n) {
	var r, i, a;
	return function() {
		var o, s = n(this), c;
		return s == null ? void this.removeAttribute(e) : (o = this.getAttribute(e), c = s + "", o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s)));
	};
}
function lm(e, t, n) {
	var r, i, a;
	return function() {
		var o, s = n(this), c;
		return s == null ? void this.removeAttributeNS(e.space, e.local) : (o = this.getAttributeNS(e.space, e.local), c = s + "", o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s)));
	};
}
function um(e, t) {
	var n = eu(e), r = n === "transform" ? up : rm;
	return this.attrTween(e, typeof t == "function" ? (n.local ? lm : cm)(n, r, nm(this, "attr." + e, t)) : t == null ? (n.local ? am : im)(n) : (n.local ? sm : om)(n, r, t));
}
function dm(e, t) {
	return function(n) {
		this.setAttribute(e, t.call(this, n));
	};
}
function fm(e, t) {
	return function(n) {
		this.setAttributeNS(e.space, e.local, t.call(this, n));
	};
}
function pm(e, t) {
	var n, r;
	function i() {
		var i = t.apply(this, arguments);
		return i !== r && (n = (r = i) && fm(e, i)), n;
	}
	return i._value = t, i;
}
function mm(e, t) {
	var n, r;
	function i() {
		var i = t.apply(this, arguments);
		return i !== r && (n = (r = i) && dm(e, i)), n;
	}
	return i._value = t, i;
}
function hm(e, t) {
	var n = "attr." + e;
	if (arguments.length < 2) return (n = this.tween(n)) && n._value;
	if (t == null) return this.tween(n, null);
	if (typeof t != "function") throw Error();
	var r = eu(e);
	return this.tween(n, (r.local ? pm : mm)(r, t));
}
function gm(e, t) {
	return function() {
		qp(this, e).delay = +t.apply(this, arguments);
	};
}
function _m(e, t) {
	return t = +t, function() {
		qp(this, e).delay = t;
	};
}
function vm(e) {
	var t = this._id;
	return arguments.length ? this.each((typeof e == "function" ? gm : _m)(t, e)) : Yp(this.node(), t).delay;
}
function ym(e, t) {
	return function() {
		Jp(this, e).duration = +t.apply(this, arguments);
	};
}
function bm(e, t) {
	return t = +t, function() {
		Jp(this, e).duration = t;
	};
}
function xm(e) {
	var t = this._id;
	return arguments.length ? this.each((typeof e == "function" ? ym : bm)(t, e)) : Yp(this.node(), t).duration;
}
function Sm(e, t) {
	if (typeof t != "function") throw Error();
	return function() {
		Jp(this, e).ease = t;
	};
}
function Cm(e) {
	var t = this._id;
	return arguments.length ? this.each(Sm(t, e)) : Yp(this.node(), t).ease;
}
function wm(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		if (typeof n != "function") throw Error();
		Jp(this, e).ease = n;
	};
}
function Tm(e) {
	if (typeof e != "function") throw Error();
	return this.each(wm(this._id, e));
}
function Em(e) {
	typeof e != "function" && (e = fu(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = [], c, l = 0; l < o; ++l) (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
	return new th(r, this._parents, this._name, this._id);
}
function Dm(e) {
	if (e._id !== this._id) throw Error();
	for (var t = this._groups, n = e._groups, r = t.length, i = n.length, a = Math.min(r, i), o = Array(r), s = 0; s < a; ++s) for (var c = t[s], l = n[s], u = c.length, d = o[s] = Array(u), f, p = 0; p < u; ++p) (f = c[p] || l[p]) && (d[p] = f);
	for (; s < r; ++s) o[s] = t[s];
	return new th(o, this._parents, this._name, this._id);
}
function Om(e) {
	return (e + "").trim().split(/^|\s+/).every(function(e) {
		var t = e.indexOf(".");
		return t >= 0 && (e = e.slice(0, t)), !e || e === "start";
	});
}
function km(e, t, n) {
	var r, i, a = Om(t) ? qp : Jp;
	return function() {
		var o = a(this, e), s = o.on;
		s !== r && (i = (r = s).copy()).on(t, n), o.on = i;
	};
}
function Am(e, t) {
	var n = this._id;
	return arguments.length < 2 ? Yp(this.node(), n).on.on(e) : this.each(km(n, e, t));
}
function jm(e) {
	return function() {
		var t = this.parentNode;
		for (var n in this.__transition) if (+n !== e) return;
		t && t.removeChild(this);
	};
}
function Mm() {
	return this.on("end.remove", jm(this._id));
}
function Nm(e) {
	var t = this._name, n = this._id;
	typeof e != "function" && (e = au(e));
	for (var r = this._groups, i = r.length, a = Array(i), o = 0; o < i; ++o) for (var s = r[o], c = s.length, l = a[o] = Array(c), u, d, f = 0; f < c; ++f) (u = s[f]) && (d = e.call(u, u.__data__, f, s)) && ("__data__" in u && (d.__data__ = u.__data__), l[f] = d, Kp(l[f], t, n, f, l, Yp(u, n)));
	return new th(a, this._parents, t, n);
}
function Pm(e) {
	var t = this._name, n = this._id;
	typeof e != "function" && (e = lu(e));
	for (var r = this._groups, i = r.length, a = [], o = [], s = 0; s < i; ++s) for (var c = r[s], l = c.length, u, d = 0; d < l; ++d) if (u = c[d]) {
		for (var f = e.call(u, u.__data__, d, c), p, m = Yp(u, n), h = 0, g = f.length; h < g; ++h) (p = f[h]) && Kp(p, t, n, h, f, m);
		a.push(f), o.push(u);
	}
	return new th(a, o, t, n);
}
var Fm = Yd.prototype.constructor;
function Im() {
	return new Fm(this._groups, this._parents);
}
function Lm(e, t) {
	var n, r, i;
	return function() {
		var a = nd(this, e), o = (this.style.removeProperty(e), nd(this, e));
		return a === o ? null : a === n && o === r ? i : i = t(n = a, r = o);
	};
}
function Rm(e) {
	return function() {
		this.style.removeProperty(e);
	};
}
function zm(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = nd(this, e);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function Bm(e, t, n) {
	var r, i, a;
	return function() {
		var o = nd(this, e), s = n(this), c = s + "";
		return s ?? (c = s = (this.style.removeProperty(e), nd(this, e))), o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s));
	};
}
function Vm(e, t) {
	var n, r, i, a = "style." + t, o = "end." + a, s;
	return function() {
		var c = Jp(this, e), l = c.on, u = c.value[a] == null ? s ||= Rm(t) : void 0;
		(l !== n || i !== u) && (r = (n = l).copy()).on(o, i = u), c.on = r;
	};
}
function Hm(e, t, n) {
	var r = (e += "") == "transform" ? lp : rm;
	return t == null ? this.styleTween(e, Lm(e, r)).on("end.style." + e, Rm(e)) : typeof t == "function" ? this.styleTween(e, Bm(e, r, nm(this, "style." + e, t))).each(Vm(this._id, e)) : this.styleTween(e, zm(e, r, t), n).on("end.style." + e, null);
}
function Um(e, t, n) {
	return function(r) {
		this.style.setProperty(e, t.call(this, r), n);
	};
}
function Wm(e, t, n) {
	var r, i;
	function a() {
		var a = t.apply(this, arguments);
		return a !== i && (r = (i = a) && Um(e, a, n)), r;
	}
	return a._value = t, a;
}
function Gm(e, t, n) {
	var r = "style." + (e += "");
	if (arguments.length < 2) return (r = this.tween(r)) && r._value;
	if (t == null) return this.tween(r, null);
	if (typeof t != "function") throw Error();
	return this.tween(r, Wm(e, t, n ?? ""));
}
function Km(e) {
	return function() {
		this.textContent = e;
	};
}
function qm(e) {
	return function() {
		var t = e(this);
		this.textContent = t ?? "";
	};
}
function Jm(e) {
	return this.tween("text", typeof e == "function" ? qm(nm(this, "text", e)) : Km(e == null ? "" : e + ""));
}
function Ym(e) {
	return function(t) {
		this.textContent = e.call(this, t);
	};
}
function Xm(e) {
	var t, n;
	function r() {
		var r = e.apply(this, arguments);
		return r !== n && (t = (n = r) && Ym(r)), t;
	}
	return r._value = e, r;
}
function Zm(e) {
	var t = "text";
	if (arguments.length < 1) return (t = this.tween(t)) && t._value;
	if (e == null) return this.tween(t, null);
	if (typeof e != "function") throw Error();
	return this.tween(t, Xm(e));
}
function Qm() {
	for (var e = this._name, t = this._id, n = nh(), r = this._groups, i = r.length, a = 0; a < i; ++a) for (var o = r[a], s = o.length, c, l = 0; l < s; ++l) if (c = o[l]) {
		var u = Yp(c, t);
		Kp(c, e, n, l, o, {
			time: u.time + u.delay + u.duration,
			delay: 0,
			duration: u.duration,
			ease: u.ease
		});
	}
	return new th(r, this._parents, e, n);
}
function $m() {
	var e, t, n = this, r = n._id, i = n.size();
	return new Promise(function(a, o) {
		var s = { value: o }, c = { value: function() {
			--i === 0 && a();
		} };
		n.each(function() {
			var n = Jp(this, r), i = n.on;
			i !== e && (t = (e = i).copy(), t._.cancel.push(s), t._.interrupt.push(s), t._.end.push(c)), n.on = t;
		}), i === 0 && a();
	});
}
var eh = 0;
function th(e, t, n, r) {
	this._groups = e, this._parents = t, this._name = n, this._id = r;
}
function nh() {
	return ++eh;
}
var rh = Yd.prototype;
th.prototype = {
	constructor: th,
	select: Nm,
	selectAll: Pm,
	selectChild: rh.selectChild,
	selectChildren: rh.selectChildren,
	filter: Em,
	merge: Dm,
	selection: Im,
	transition: Qm,
	call: rh.call,
	nodes: rh.nodes,
	node: rh.node,
	size: rh.size,
	empty: rh.empty,
	each: rh.each,
	on: Am,
	attr: um,
	attrTween: hm,
	style: Hm,
	styleTween: Gm,
	text: Jm,
	textTween: Zm,
	remove: Mm,
	tween: tm,
	delay: vm,
	duration: xm,
	ease: Cm,
	easeVarying: Tm,
	end: $m,
	[Symbol.iterator]: rh[Symbol.iterator]
};
function ih(e) {
	return ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
}
var ah = {
	time: null,
	delay: 0,
	duration: 250,
	ease: ih
};
function oh(e, t) {
	for (var n; !(n = e.__transition) || !(n = n[t]);) if (!(e = e.parentNode)) throw Error(`transition ${t} not found`);
	return n;
}
function sh(e) {
	var t, n;
	e instanceof th ? (t = e._id, e = e._name) : (t = nh(), (n = ah).time = Dp(), e = e == null ? null : e + "");
	for (var r = this._groups, i = r.length, a = 0; a < i; ++a) for (var o = r[a], s = o.length, c, l = 0; l < s; ++l) (c = o[l]) && Kp(c, e, t, l, o, n || oh(c, t));
	return new th(r, this._parents, e, t);
}
Yd.prototype.interrupt = Qp, Yd.prototype.transition = sh;
var ch = (e) => () => e;
function lh(e, { sourceEvent: t, target: n, transform: r, dispatch: i }) {
	Object.defineProperties(this, {
		type: {
			value: e,
			enumerable: !0,
			configurable: !0
		},
		sourceEvent: {
			value: t,
			enumerable: !0,
			configurable: !0
		},
		target: {
			value: n,
			enumerable: !0,
			configurable: !0
		},
		transform: {
			value: r,
			enumerable: !0,
			configurable: !0
		},
		_: { value: i }
	});
}
function uh(e, t, n) {
	this.k = e, this.x = t, this.y = n;
}
uh.prototype = {
	constructor: uh,
	scale: function(e) {
		return e === 1 ? this : new uh(this.k * e, this.x, this.y);
	},
	translate: function(e, t) {
		return e === 0 & t === 0 ? this : new uh(this.k, this.x + this.k * e, this.y + this.k * t);
	},
	apply: function(e) {
		return [e[0] * this.k + this.x, e[1] * this.k + this.y];
	},
	applyX: function(e) {
		return e * this.k + this.x;
	},
	applyY: function(e) {
		return e * this.k + this.y;
	},
	invert: function(e) {
		return [(e[0] - this.x) / this.k, (e[1] - this.y) / this.k];
	},
	invertX: function(e) {
		return (e - this.x) / this.k;
	},
	invertY: function(e) {
		return (e - this.y) / this.k;
	},
	rescaleX: function(e) {
		return e.copy().domain(e.range().map(this.invertX, this).map(e.invert, e));
	},
	rescaleY: function(e) {
		return e.copy().domain(e.range().map(this.invertY, this).map(e.invert, e));
	},
	toString: function() {
		return "translate(" + this.x + "," + this.y + ") scale(" + this.k + ")";
	}
};
var dh = new uh(1, 0, 0);
uh.prototype;
function fh(e) {
	e.stopImmediatePropagation();
}
function ph(e) {
	e.preventDefault(), e.stopImmediatePropagation();
}
function mh(e) {
	return (!e.ctrlKey || e.type === "wheel") && !e.button;
}
function hh() {
	var e = this;
	return e instanceof SVGElement ? (e = e.ownerSVGElement || e, e.hasAttribute("viewBox") ? (e = e.viewBox.baseVal, [[e.x, e.y], [e.x + e.width, e.y + e.height]]) : [[0, 0], [e.width.baseVal.value, e.height.baseVal.value]]) : [[0, 0], [e.clientWidth, e.clientHeight]];
}
function gh() {
	return this.__zoom || dh;
}
function _h(e) {
	return -e.deltaY * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002) * (e.ctrlKey ? 10 : 1);
}
function vh() {
	return navigator.maxTouchPoints || "ontouchstart" in this;
}
function yh(e, t, n) {
	var r = e.invertX(t[0][0]) - n[0][0], i = e.invertX(t[1][0]) - n[1][0], a = e.invertY(t[0][1]) - n[0][1], o = e.invertY(t[1][1]) - n[1][1];
	return e.translate(i > r ? (r + i) / 2 : Math.min(0, r) || Math.max(0, i), o > a ? (a + o) / 2 : Math.min(0, a) || Math.max(0, o));
}
function bh() {
	var e = mh, t = hh, n = yh, r = _h, i = vh, a = [0, Infinity], o = [[-Infinity, -Infinity], [Infinity, Infinity]], s = 250, c = hp, l = ql("start", "zoom", "end"), u, d, f, p = 500, m = 150, h = 0, g = 10;
	function _(e) {
		e.property("__zoom", gh).on("wheel.zoom", w, { passive: !1 }).on("mousedown.zoom", T).on("dblclick.zoom", E).filter(i).on("touchstart.zoom", D).on("touchmove.zoom", O).on("touchend.zoom touchcancel.zoom", k).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
	}
	_.transform = function(e, t, n, r) {
		var i = e.selection ? e.selection() : e;
		i.property("__zoom", gh), e === i ? i.interrupt().each(function() {
			S(this, arguments).event(r).start().zoom(null, typeof t == "function" ? t.apply(this, arguments) : t).end();
		}) : x(e, t, n, r);
	}, _.scaleBy = function(e, t, n, r) {
		_.scaleTo(e, function() {
			return this.__zoom.k * (typeof t == "function" ? t.apply(this, arguments) : t);
		}, n, r);
	}, _.scaleTo = function(e, r, i, a) {
		_.transform(e, function() {
			var e = t.apply(this, arguments), a = this.__zoom, s = i == null ? b(e) : typeof i == "function" ? i.apply(this, arguments) : i, c = a.invert(s), l = typeof r == "function" ? r.apply(this, arguments) : r;
			return n(y(v(a, l), s, c), e, o);
		}, i, a);
	}, _.translateBy = function(e, r, i, a) {
		_.transform(e, function() {
			return n(this.__zoom.translate(typeof r == "function" ? r.apply(this, arguments) : r, typeof i == "function" ? i.apply(this, arguments) : i), t.apply(this, arguments), o);
		}, null, a);
	}, _.translateTo = function(e, r, i, a, s) {
		_.transform(e, function() {
			var e = t.apply(this, arguments), s = this.__zoom, c = a == null ? b(e) : typeof a == "function" ? a.apply(this, arguments) : a;
			return n(dh.translate(c[0], c[1]).scale(s.k).translate(typeof r == "function" ? -r.apply(this, arguments) : -r, typeof i == "function" ? -i.apply(this, arguments) : -i), e, o);
		}, a, s);
	};
	function v(e, t) {
		return t = Math.max(a[0], Math.min(a[1], t)), t === e.k ? e : new uh(t, e.x, e.y);
	}
	function y(e, t, n) {
		var r = t[0] - n[0] * e.k, i = t[1] - n[1] * e.k;
		return r === e.x && i === e.y ? e : new uh(e.k, r, i);
	}
	function b(e) {
		return [(+e[0][0] + +e[1][0]) / 2, (+e[0][1] + +e[1][1]) / 2];
	}
	function x(e, n, r, i) {
		e.on("start.zoom", function() {
			S(this, arguments).event(i).start();
		}).on("interrupt.zoom end.zoom", function() {
			S(this, arguments).event(i).end();
		}).tween("zoom", function() {
			var e = this, a = arguments, o = S(e, a).event(i), s = t.apply(e, a), l = r == null ? b(s) : typeof r == "function" ? r.apply(e, a) : r, u = Math.max(s[1][0] - s[0][0], s[1][1] - s[0][1]), d = e.__zoom, f = typeof n == "function" ? n.apply(e, a) : n, p = c(d.invert(l).concat(u / d.k), f.invert(l).concat(u / f.k));
			return function(e) {
				if (e === 1) e = f;
				else {
					var t = p(e), n = u / t[2];
					e = new uh(n, l[0] - t[0] * n, l[1] - t[1] * n);
				}
				o.zoom(null, e);
			};
		});
	}
	function S(e, t, n) {
		return !n && e.__zooming || new C(e, t);
	}
	function C(e, n) {
		this.that = e, this.args = n, this.active = 0, this.sourceEvent = null, this.extent = t.apply(e, n), this.taps = 0;
	}
	C.prototype = {
		event: function(e) {
			return e && (this.sourceEvent = e), this;
		},
		start: function() {
			return ++this.active === 1 && (this.that.__zooming = this, this.emit("start")), this;
		},
		zoom: function(e, t) {
			return this.mouse && e !== "mouse" && (this.mouse[1] = t.invert(this.mouse[0])), this.touch0 && e !== "touch" && (this.touch0[1] = t.invert(this.touch0[0])), this.touch1 && e !== "touch" && (this.touch1[1] = t.invert(this.touch1[0])), this.that.__zoom = t, this.emit("zoom"), this;
		},
		end: function() {
			return --this.active === 0 && (delete this.that.__zooming, this.emit("end")), this;
		},
		emit: function(e) {
			var t = Zd(this.that).datum();
			l.call(e, this.that, new lh(e, {
				sourceEvent: this.sourceEvent,
				target: _,
				type: e,
				transform: this.that.__zoom,
				dispatch: l
			}), t);
		}
	};
	function w(t, ...i) {
		if (!e.apply(this, arguments)) return;
		var s = S(this, i).event(t), c = this.__zoom, l = Math.max(a[0], Math.min(a[1], c.k * 2 ** r.apply(this, arguments))), u = $d(t);
		if (s.wheel) (s.mouse[0][0] !== u[0] || s.mouse[0][1] !== u[1]) && (s.mouse[1] = c.invert(s.mouse[0] = u)), clearTimeout(s.wheel);
		else if (c.k === l) return;
		else s.mouse = [u, c.invert(u)], Zp(this), s.start();
		ph(t), s.wheel = setTimeout(d, m), s.zoom("mouse", n(y(v(c, l), s.mouse[0], s.mouse[1]), s.extent, o));
		function d() {
			s.wheel = null, s.end();
		}
	}
	function T(t, ...r) {
		if (f || !e.apply(this, arguments)) return;
		var i = t.currentTarget, a = S(this, r, !0).event(t), s = Zd(t.view).on("mousemove.zoom", d, !0).on("mouseup.zoom", p, !0), c = $d(t, i), l = t.clientX, u = t.clientY;
		nf(t.view), fh(t), a.mouse = [c, this.__zoom.invert(c)], Zp(this), a.start();
		function d(e) {
			if (ph(e), !a.moved) {
				var t = e.clientX - l, r = e.clientY - u;
				a.moved = t * t + r * r > h;
			}
			a.event(e).zoom("mouse", n(y(a.that.__zoom, a.mouse[0] = $d(e, i), a.mouse[1]), a.extent, o));
		}
		function p(e) {
			s.on("mousemove.zoom mouseup.zoom", null), rf(e.view, a.moved), ph(e), a.event(e).end();
		}
	}
	function E(r, ...i) {
		if (e.apply(this, arguments)) {
			var a = this.__zoom, c = $d(r.changedTouches ? r.changedTouches[0] : r, this), l = a.invert(c), u = a.k * (r.shiftKey ? .5 : 2), d = n(y(v(a, u), c, l), t.apply(this, i), o);
			ph(r), s > 0 ? Zd(this).transition().duration(s).call(x, d, c, r) : Zd(this).call(_.transform, d, c, r);
		}
	}
	function D(t, ...n) {
		if (e.apply(this, arguments)) {
			var r = t.touches, i = r.length, a = S(this, n, t.changedTouches.length === i).event(t), o, s, c, l;
			for (fh(t), s = 0; s < i; ++s) c = r[s], l = $d(c, this), l = [
				l,
				this.__zoom.invert(l),
				c.identifier
			], a.touch0 ? !a.touch1 && a.touch0[2] !== l[2] && (a.touch1 = l, a.taps = 0) : (a.touch0 = l, o = !0, a.taps = 1 + !!u);
			u &&= clearTimeout(u), o && (a.taps < 2 && (d = l[0], u = setTimeout(function() {
				u = null;
			}, p)), Zp(this), a.start());
		}
	}
	function O(e, ...t) {
		if (this.__zooming) {
			var r = S(this, t).event(e), i = e.changedTouches, a = i.length, s, c, l, u;
			for (ph(e), s = 0; s < a; ++s) c = i[s], l = $d(c, this), r.touch0 && r.touch0[2] === c.identifier ? r.touch0[0] = l : r.touch1 && r.touch1[2] === c.identifier && (r.touch1[0] = l);
			if (c = r.that.__zoom, r.touch1) {
				var d = r.touch0[0], f = r.touch0[1], p = r.touch1[0], m = r.touch1[1], h = (h = p[0] - d[0]) * h + (h = p[1] - d[1]) * h, g = (g = m[0] - f[0]) * g + (g = m[1] - f[1]) * g;
				c = v(c, Math.sqrt(h / g)), l = [(d[0] + p[0]) / 2, (d[1] + p[1]) / 2], u = [(f[0] + m[0]) / 2, (f[1] + m[1]) / 2];
			} else if (r.touch0) l = r.touch0[0], u = r.touch0[1];
			else return;
			r.zoom("touch", n(y(c, l, u), r.extent, o));
		}
	}
	function k(e, ...t) {
		if (this.__zooming) {
			var n = S(this, t).event(e), r = e.changedTouches, i = r.length, a, o;
			for (fh(e), f && clearTimeout(f), f = setTimeout(function() {
				f = null;
			}, p), a = 0; a < i; ++a) o = r[a], n.touch0 && n.touch0[2] === o.identifier ? delete n.touch0 : n.touch1 && n.touch1[2] === o.identifier && delete n.touch1;
			if (n.touch1 && !n.touch0 && (n.touch0 = n.touch1, delete n.touch1), n.touch0) n.touch0[1] = this.__zoom.invert(n.touch0[0]);
			else if (n.end(), n.taps === 2 && (o = $d(o, this), Math.hypot(d[0] - o[0], d[1] - o[1]) < g)) {
				var s = Zd(this).on("dblclick.zoom");
				s && s.apply(this, arguments);
			}
		}
	}
	return _.wheelDelta = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : ch(+e), _) : r;
	}, _.filter = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : ch(!!t), _) : e;
	}, _.touchable = function(e) {
		return arguments.length ? (i = typeof e == "function" ? e : ch(!!e), _) : i;
	}, _.extent = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : ch([[+e[0][0], +e[0][1]], [+e[1][0], +e[1][1]]]), _) : t;
	}, _.scaleExtent = function(e) {
		return arguments.length ? (a[0] = +e[0], a[1] = +e[1], _) : [a[0], a[1]];
	}, _.translateExtent = function(e) {
		return arguments.length ? (o[0][0] = +e[0][0], o[1][0] = +e[1][0], o[0][1] = +e[0][1], o[1][1] = +e[1][1], _) : [[o[0][0], o[0][1]], [o[1][0], o[1][1]]];
	}, _.constrain = function(e) {
		return arguments.length ? (n = e, _) : n;
	}, _.duration = function(e) {
		return arguments.length ? (s = +e, _) : s;
	}, _.interpolate = function(e) {
		return arguments.length ? (c = e, _) : c;
	}, _.on = function() {
		var e = l.on.apply(l, arguments);
		return e === l ? _ : e;
	}, _.clickDistance = function(e) {
		return arguments.length ? (h = (e = +e) * e, _) : Math.sqrt(h);
	}, _.tapDistance = function(e) {
		return arguments.length ? (g = +e, _) : g;
	}, _;
}
var xh = Symbol("MiniMapSlots"), Sh = [
	"id",
	"x",
	"y",
	"rx",
	"ry",
	"width",
	"height",
	"fill",
	"stroke",
	"stroke-width",
	"shape-rendering"
], Ch = /* @__PURE__ */ D({
	name: "MiniMapNode",
	compatConfig: { MODE: 3 },
	inheritAttrs: !1,
	props: {
		id: {},
		type: {},
		selected: { type: Boolean },
		dragging: { type: Boolean },
		position: {},
		dimensions: {},
		borderRadius: {},
		color: {},
		shapeRendering: {},
		strokeColor: {},
		strokeWidth: {},
		hidden: { type: Boolean }
	},
	emits: [
		"click",
		"dblclick",
		"mouseenter",
		"mousemove",
		"mouseleave"
	],
	setup(e, { emit: t }) {
		let n = e, r = c(xh), i = d(), a = V(() => i.style ?? {});
		function o(e) {
			t("click", e);
		}
		function s(e) {
			t("dblclick", e);
		}
		function l(e) {
			t("mouseenter", e);
		}
		function u(e) {
			t("mousemove", e);
		}
		function p(e) {
			t("mouseleave", e);
		}
		return (e, t) => !e.hidden && e.dimensions.width !== 0 && e.dimensions.height !== 0 ? (O(), y(A, { key: 0 }, [f(r)[`node-${n.type}`] ? (O(), R(H(f(r)[`node-${n.type}`]), F(S({ key: 0 }, {
			...n,
			...e.$attrs
		})), null, 16)) : (O(), y("rect", S({
			key: 1,
			id: e.id
		}, e.$attrs, {
			class: ["vue-flow__minimap-node", {
				selected: e.selected,
				dragging: e.dragging
			}],
			x: e.position.x,
			y: e.position.y,
			rx: e.borderRadius,
			ry: e.borderRadius,
			width: e.dimensions.width,
			height: e.dimensions.height,
			fill: e.color || a.value.background || a.value.backgroundColor,
			stroke: e.strokeColor,
			"stroke-width": e.strokeWidth,
			"shape-rendering": e.shapeRendering,
			onClick: o,
			onDblclick: s,
			onMouseenter: l,
			onMousemove: u,
			onMouseleave: p
		}), null, 16, Sh))], 64)) : W("", !0);
	}
}), wh = [
	"width",
	"height",
	"viewBox",
	"aria-labelledby"
], Th = ["id"], Eh = [
	"d",
	"fill",
	"stroke",
	"stroke-width"
], Dh = /* @__PURE__ */ D({
	name: "MiniMap",
	compatConfig: { MODE: 3 },
	props: {
		nodeColor: {
			type: [String, Function],
			default: "#e2e2e2"
		},
		nodeStrokeColor: {
			type: [String, Function],
			default: "transparent"
		},
		nodeClassName: { type: [String, Function] },
		nodeBorderRadius: { default: 5 },
		nodeStrokeWidth: { default: 2 },
		maskColor: { default: "rgb(240, 240, 240, 0.6)" },
		maskStrokeColor: { default: "none" },
		maskStrokeWidth: { default: 1 },
		position: { default: "bottom-right" },
		pannable: {
			type: Boolean,
			default: !1
		},
		zoomable: {
			type: Boolean,
			default: !1
		},
		width: {},
		height: {},
		ariaLabel: { default: "Vue Flow mini map" },
		inversePan: {
			type: Boolean,
			default: !1
		},
		zoomStep: { default: 1 },
		offsetScale: { default: 5 },
		maskBorderRadius: { default: 0 }
	},
	emits: [
		"click",
		"nodeClick",
		"nodeDblclick",
		"nodeMouseenter",
		"nodeMousemove",
		"nodeMouseleave"
	],
	setup(e, { emit: n }) {
		let r = u(), i = d(), { id: a, edges: o, viewport: s, translateExtent: c, dimensions: l, emits: p, d3Selection: h, d3Zoom: _, getNodesInitialized: v } = nt(), x = z();
		T(xh, r);
		let S = V(() => e.width ?? i.style?.width ?? 200), C = V(() => e.height ?? i.style?.height ?? 150), E = typeof window > "u" || window.chrome ? "crispEdges" : "geometricPrecision", D = w(() => typeof e.nodeColor == "string" ? () => e.nodeColor : e.nodeColor), j = w(() => typeof e.nodeStrokeColor == "string" ? () => e.nodeStrokeColor : e.nodeStrokeColor), P = w(() => typeof e.nodeClassName == "string" ? () => e.nodeClassName : typeof e.nodeClassName == "function" ? e.nodeClassName : () => ""), F = w(() => Z(v.value.filter((e) => !e.hidden))), I = w(() => ({
			x: -s.value.x / s.value.zoom,
			y: -s.value.y / s.value.zoom,
			width: l.value.width / s.value.zoom,
			height: l.value.height / s.value.zoom
		})), L = w(() => v.value && v.value.length ? Ge(F.value, I.value) : I.value), ee = w(() => {
			let e = L.value.width / S.value, t = L.value.height / C.value;
			return Math.max(e, t);
		}), B = w(() => {
			let t = ee.value * S.value, n = ee.value * C.value, r = e.offsetScale * ee.value;
			return {
				offset: r,
				x: L.value.x - (t - L.value.width) / 2 - r,
				y: L.value.y - (n - L.value.height) / 2 - r,
				width: t + r * 2,
				height: n + r * 2
			};
		}), H = w(() => !B.value.x || !B.value.y ? "" : `
    M${B.value.x - B.value.offset},${B.value.y - B.value.offset}
    h${B.value.width + B.value.offset * 2}
    v${B.value.height + B.value.offset * 2}
    h${-B.value.width - B.value.offset * 2}z
    M${I.value.x + e.maskBorderRadius},${I.value.y}
    h${I.value.width - 2 * e.maskBorderRadius}
    a${e.maskBorderRadius},${e.maskBorderRadius} 0 0 1 ${e.maskBorderRadius},${e.maskBorderRadius}
    v${I.value.height - 2 * e.maskBorderRadius}
    a${e.maskBorderRadius},${e.maskBorderRadius} 0 0 1 -${e.maskBorderRadius},${e.maskBorderRadius}
    h${-(I.value.width - 2 * e.maskBorderRadius)}
    a${e.maskBorderRadius},${e.maskBorderRadius} 0 0 1 -${e.maskBorderRadius},-${e.maskBorderRadius}
    v${-(I.value.height - 2 * e.maskBorderRadius)}
    a${e.maskBorderRadius},${e.maskBorderRadius} 0 0 1 ${e.maskBorderRadius},-${e.maskBorderRadius}z`);
		m((t) => {
			if (x.value) {
				let n = Zd(x.value), r = bh().wheelDelta((t) => tt(t) * (e.zoomStep / 10)).on("zoom", e.pannable ? (t) => {
					if (t.sourceEvent.type !== "mousemove" || !h.value || !_.value) return;
					let n = ee.value * Math.max(1, s.value.zoom) * (e.inversePan ? -1 : 1), r = {
						x: s.value.x - t.sourceEvent.movementX * n,
						y: s.value.y - t.sourceEvent.movementY * n
					}, i = [[0, 0], [l.value.width, l.value.height]], a = dh.translate(r.x, r.y).scale(s.value.zoom), o = _.value.constrain()(a, i, c.value);
					_.value.transform(h.value, o);
				} : () => {}).on("zoom.wheel", e.zoomable ? (t) => {
					if (t.sourceEvent.type !== "wheel" || !h.value || !_.value) return;
					let n = t.sourceEvent.ctrlKey && Ke() ? 10 : 1, r = -t.sourceEvent.deltaY * (t.sourceEvent.deltaMode === 1 ? .05 : t.sourceEvent.deltaMode ? 1 : .002) * e.zoomStep, i = s.value.zoom * 2 ** (r * n);
					_.value.scaleTo(h.value, i);
				} : () => {});
				n.call(r), t(() => {
					n.on("zoom", null);
				});
			}
		}, { flush: "post" });
		function te(e) {
			let [t, r] = $d(e);
			n("click", {
				event: e,
				position: {
					x: t,
					y: r
				}
			});
		}
		function U(e, t) {
			let r = {
				event: e,
				node: t,
				connectedEdges: $e([t], o.value)
			};
			p.miniMapNodeClick(r), n("nodeClick", r);
		}
		function ne(e, t) {
			let r = {
				event: e,
				node: t,
				connectedEdges: $e([t], o.value)
			};
			p.miniMapNodeDoubleClick(r), n("nodeDblclick", r);
		}
		function G(e, t) {
			let r = {
				event: e,
				node: t,
				connectedEdges: $e([t], o.value)
			};
			p.miniMapNodeMouseEnter(r), n("nodeMouseenter", r);
		}
		function re(e, t) {
			let r = {
				event: e,
				node: t,
				connectedEdges: $e([t], o.value)
			};
			p.miniMapNodeMouseMove(r), n("nodeMousemove", r);
		}
		function ie(e, t) {
			let r = {
				event: e,
				node: t,
				connectedEdges: $e([t], o.value)
			};
			p.miniMapNodeMouseLeave(r), n("nodeMouseleave", r);
		}
		return (e, n) => (O(), R(f(ze), {
			position: e.position,
			class: t(["vue-flow__minimap", {
				pannable: e.pannable,
				zoomable: e.zoomable
			}])
		}, {
			default: M(() => [(O(), y("svg", {
				ref_key: "el",
				ref: x,
				width: S.value,
				height: C.value,
				viewBox: [
					B.value.x,
					B.value.y,
					B.value.width,
					B.value.height
				].join(" "),
				role: "img",
				"aria-labelledby": `vue-flow__minimap-${f(a)}`,
				onClick: te
			}, [
				e.ariaLabel ? (O(), y("title", {
					key: 0,
					id: `vue-flow__minimap-${f(a)}`
				}, N(e.ariaLabel), 9, Th)) : W("", !0),
				(O(!0), y(A, null, b(f(v), (n) => (O(), R(Ch, {
					id: n.id,
					key: n.id,
					f: "",
					position: n.computedPosition,
					dimensions: n.dimensions,
					selected: n.selected,
					dragging: n.dragging,
					style: k(n.style),
					class: t(P.value(n)),
					color: D.value(n),
					"border-radius": e.nodeBorderRadius,
					"stroke-color": j.value(n),
					"stroke-width": e.nodeStrokeWidth,
					"shape-rendering": f(E),
					type: n.type,
					hidden: n.hidden,
					onClick: (e) => U(e, n),
					onDblclick: (e) => ne(e, n),
					onMouseenter: (e) => G(e, n),
					onMousemove: (e) => re(e, n),
					onMouseleave: (e) => ie(e, n)
				}, null, 8, [
					"id",
					"position",
					"dimensions",
					"selected",
					"dragging",
					"style",
					"class",
					"color",
					"border-radius",
					"stroke-color",
					"stroke-width",
					"shape-rendering",
					"type",
					"hidden",
					"onClick",
					"onDblclick",
					"onMouseenter",
					"onMousemove",
					"onMouseleave"
				]))), 128)),
				g("path", {
					class: "vue-flow__minimap-mask",
					d: H.value,
					fill: e.maskColor,
					stroke: e.maskStrokeColor,
					"stroke-width": e.maskStrokeWidth,
					"fill-rule": "evenodd"
				}, null, 8, Eh)
			], 8, wh))]),
			_: 1
		}, 8, ["position", "class"]));
	}
}), Oh = { class: "canvasControls" }, kh = { class: "toolTrigger" }, Ah = { class: "zoomMenu" }, jh = { class: "toolTrigger" }, Mh = { class: "zoomMenu" }, Nh = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "canvasControls",
	props: /*@__PURE__*/ e({
		canvasId: {},
		directory: {},
		batchHistory: { type: Function }
	}, {
		snapEnabled: {
			type: Boolean,
			required: !0
		},
		snapEnabledModifiers: {},
		showEdges: {
			type: Boolean,
			required: !0
		},
		showEdgesModifiers: {},
		assetsVisible: {
			type: Boolean,
			default: !1
		},
		assetsVisibleModifiers: {}
	}),
	emits: [
		"update:snapEnabled",
		"update:showEdges",
		"update:assetsVisible"
	],
	setup(e, { expose: t }) {
		let n = e, r = o(e, "snapEnabled"), l = o(e, "showEdges"), u = o(e, "assetsVisible"), d = "top-right", p = z(window.matchMedia("(min-width: 560px)").matches), m = z(!1), h = nt(), { viewport: _, zoomTo: v, zoomIn: b, zoomOut: x, fitView: S, setCenter: C, getNodes: T, updateNode: D } = h, k = w(() => Math.round(_.value.zoom * 100)), j = z(), P = z(!1), F = z(!1), I = c("studioGroupWorkflows"), L = w(() => V.value && yi(h.getNodes.value, h.getEdges.value).length > 0);
		async function ee() {
			if (L.value && I) {
				F.value = !0;
				try {
					await I();
				} catch (e) {
					Q.error(e instanceof Error ? e.message : "按流程打组失败");
				} finally {
					F.value = !1;
				}
			}
		}
		let B, V = w(() => {
			let e = T.value.filter((e) => !e.parentNode);
			return !!n.canvasId && !!n.directory && !F.value && e.length > 0 && e.every((e) => e.dimensions.width > 0 && e.dimensions.height > 0);
		});
		t({ arrangeNodes: te }), s(() => [n.canvasId, n.directory], () => {
			B?.abort(), j.value = void 0, P.value = !1;
		}, { flush: "sync" }), E(() => B?.abort());
		function H(e) {
			e !== void 0 && Number.isFinite(e) && v(e / 100);
		}
		async function te() {
			if (!V.value) return;
			let e = new AbortController();
			B = e, F.value = !0;
			try {
				await n.batchHistory(async () => {
					let { snapshot: t, arrangedNodeIds: n } = await oc(h, e.signal);
					e.signal.throwIfAborted(), n.length && (j.value = t, P.value = !0);
				});
			} catch (t) {
				e.signal.aborted || Q.error(t instanceof Error ? t.message : q("整理画布失败"));
			} finally {
				B = void 0, F.value = !1;
			}
		}
		async function U() {
			let e = j.value;
			if (e) try {
				await n.batchHistory(async () => {
					let t = new Set(T.value.map((e) => e.id));
					e.forEach(({ id: e, position: n }) => {
						t.has(e) && D(e, { position: n });
					}), j.value = void 0, P.value = !1;
				});
			} catch (e) {
				Q.error(e instanceof Error ? e.message : q("撤销整理失败"));
			}
		}
		return (e, t) => {
			let n = nr, o = ht, s = gt, c = Kn, h = lr, v = bt, w = Gn, T = pt, E = _t;
			return O(), y(A, null, [p.value ? (O(), R(f(Dh), {
				key: 0,
				class: "canvasMiniMap",
				position: f(d),
				pannable: !0,
				zoomable: !0,
				bgColor: "var(--el-bg-color-overlay)",
				nodeColor: "var(--el-fill-color-dark)",
				maskColor: "var(--el-mask-color-extra-light)",
				onClick: t[0] ||= ({ position: e }) => f(C)(e.x, e.y, {
					zoom: f(_).zoom,
					duration: 250
				})
			}, null, 8, ["position"])) : W("v-if", !0), i(f(ze), {
				class: "canvasControlsPanel",
				position: f(d)
			}, {
				default: M(() => [i(E, {
					class: "canvasControlsCard",
					shadow: "never",
					bodyStyle: { padding: "2px 4px" }
				}, {
					default: M(() => [g("div", Oh, [
						f(je)?.role === "user" ? W("v-if", !0) : (O(), R(s, {
							key: 0,
							showArrow: !1,
							content: u.value ? f(q)("关闭素材库") : f(q)("打开素材库"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: []
						}, {
							default: M(() => [i(o, {
								class: "toolButton",
								text: "",
								type: u.value ? "primary" : "default",
								"aria-pressed": u.value,
								"aria-label": f(q)("素材库"),
								onClick: t[1] ||= (e) => u.value = !u.value
							}, {
								default: M(() => [i(n, { size: 18 })]),
								_: 1
							}, 8, [
								"type",
								"aria-pressed",
								"aria-label"
							])]),
							_: 1
						}, 8, ["content"])),
						i(s, {
							showArrow: !1,
							content: "按流程打组",
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: []
						}, {
							default: M(() => [i(o, {
								class: "toolButton",
								text: "",
								disabled: !L.value,
								"aria-label": "按流程打组",
								onClick: ee
							}, {
								default: M(() => [i(c, { size: 18 })]),
								_: 1
							}, 8, ["disabled"])]),
							_: 1
						}),
						W(" trigger 用 contextmenu 是为了让整理按钮只由 arrangeNodes 控制显隐，同时仍保留点击外部自动关闭 "),
						i(s, {
							showArrow: !1,
							content: f(q)("整理画布"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: [],
							disabled: P.value
						}, {
							default: M(() => [g("span", kh, [i(v, {
								trigger: "contextmenu",
								placement: "top-start",
								width: 180,
								visible: P.value,
								"onUpdate:visible": t[2] ||= (e) => P.value = e
							}, {
								reference: M(() => [i(o, {
									class: "toolButton",
									text: "",
									disabled: !V.value,
									"aria-label": f(q)("整理画布"),
									onClick: te
								}, {
									default: M(() => [i(h, { size: 18 })]),
									_: 1
								}, 8, ["disabled", "aria-label"])]),
								default: M(() => [g("div", Ah, [i(o, {
									class: "zoomAction",
									style: { width: "100%" },
									text: "",
									onClick: U
								}, {
									default: M(() => [a(N(f(q)("撤销整理")), 1)]),
									_: 1
								})])]),
								_: 1
							}, 8, ["visible"])])]),
							_: 1
						}, 8, ["content", "disabled"]),
						i(s, {
							showArrow: !1,
							content: p.value ? f(q)("隐藏地图") : f(q)("显示地图"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: []
						}, {
							default: M(() => [i(o, {
								class: "toolButton",
								text: "",
								type: p.value ? "primary" : "default",
								"aria-pressed": p.value,
								"aria-label": f(q)("显示或隐藏地图"),
								onClick: t[3] ||= (e) => p.value = !p.value
							}, {
								default: M(() => [i(f(or), { size: 18 })]),
								_: 1
							}, 8, [
								"type",
								"aria-pressed",
								"aria-label"
							])]),
							_: 1
						}, 8, ["content"]),
						i(s, {
							showArrow: !1,
							content: r.value ? f(q)("关闭网格吸附") : f(q)("开启网格吸附"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: []
						}, {
							default: M(() => [i(o, {
								class: "toolButton",
								text: "",
								type: r.value ? "primary" : "default",
								"aria-pressed": r.value,
								"aria-label": f(q)("网格吸附"),
								onClick: t[4] ||= (e) => r.value = !r.value
							}, {
								default: M(() => [i(f(ar), { size: 18 })]),
								_: 1
							}, 8, [
								"type",
								"aria-pressed",
								"aria-label"
							])]),
							_: 1
						}, 8, ["content"]),
						i(s, {
							showArrow: !1,
							content: l.value ? f(q)("隐藏连线") : f(q)("显示连线"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: []
						}, {
							default: M(() => [i(o, {
								class: "toolButton",
								text: "",
								type: l.value ? "primary" : "default",
								"aria-pressed": l.value,
								"aria-label": f(q)("显示或隐藏连线"),
								onClick: t[5] ||= (e) => l.value = !l.value
							}, {
								default: M(() => [i(w, { size: 18 })]),
								_: 1
							}, 8, [
								"type",
								"aria-pressed",
								"aria-label"
							])]),
							_: 1
						}, 8, ["content"]),
						i(s, {
							showArrow: !1,
							content: f(q)("适应视图"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: []
						}, {
							default: M(() => [i(o, {
								class: "toolButton",
								text: "",
								"aria-label": f(q)("适应视图"),
								onClick: t[6] ||= (e) => f(S)({ duration: 250 })
							}, {
								default: M(() => [i(f(tr), { size: 18 })]),
								_: 1
							}, 8, ["aria-label"])]),
							_: 1
						}, 8, ["content"]),
						i(s, {
							showArrow: !1,
							content: f(q)("缩放菜单（滚轮调整缩放）"),
							placement: "top",
							hideAfter: 0,
							enterable: !1,
							triggerKeys: [],
							disabled: m.value
						}, {
							default: M(() => [g("span", jh, [i(v, {
								visible: m.value,
								"onUpdate:visible": t[11] ||= (e) => m.value = e,
								trigger: "click",
								placement: "top-start",
								width: 216
							}, {
								reference: M(() => [i(o, {
									class: "toolButton",
									text: "",
									"aria-label": f(q)("缩放菜单"),
									onWheel: t[7] ||= K((e) => e.deltaY && H(Math.min(800, Math.max(20, k.value - Math.sign(e.deltaY)))), ["stop", "prevent"])
								}, {
									default: M(() => [a(N(k.value) + "% ", 1)]),
									_: 1
								}, 8, ["aria-label"])]),
								default: M(() => [g("div", Mh, [
									i(T, {
										class: "zoomInput",
										"model-value": k.value,
										min: 20,
										max: 800,
										controls: !1,
										"aria-label": f(q)("缩放百分比"),
										onChange: H
									}, {
										suffix: M(() => [...t[12] ||= [a("%", -1)]]),
										_: 1
									}, 8, ["model-value", "aria-label"]),
									i(o, {
										class: "zoomAction",
										text: "",
										onClick: t[8] ||= (e) => f(b)()
									}, {
										default: M(() => [a(N(f(q)("放大")), 1)]),
										_: 1
									}),
									i(o, {
										class: "zoomAction",
										text: "",
										onClick: t[9] ||= (e) => f(x)()
									}, {
										default: M(() => [a(N(f(q)("缩小")), 1)]),
										_: 1
									}),
									i(o, {
										class: "zoomAction",
										text: "",
										onClick: t[10] ||= (e) => f(S)({ duration: 250 })
									}, {
										default: M(() => [a(N(f(q)("适合屏幕")), 1)]),
										_: 1
									})
								])]),
								_: 1
							}, 8, ["visible"])])]),
							_: 1
						}, 8, ["content", "disabled"])
					])]),
					_: 1
				})]),
				_: 1
			}, 8, ["position"])], 64);
		};
	}
}), [["__scopeId", "data-v-5477ee43"]]), Ph = { class: "canvasEmpty" }, Fh = { class: "emptyHint" }, Ih = { class: "emptyActions" }, Lh = ["disabled", "onClick"], Rh = { class: "actionIcon" }, zh = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "canvasEmpty",
	props: { availableNodes: {} },
	emits: ["create"],
	setup(e, { emit: t }) {
		let n = t, r = [
			{
				type: "remote-textNode",
				get label() {
					return q("文档");
				}
			},
			{
				type: "remote-imageGenerationNode",
				get label() {
					return q("图片");
				}
			},
			{
				type: "remote-videoGenerationNode",
				get label() {
					return q("视频");
				}
			},
			{
				type: "remote-audioGenerationNode",
				get label() {
					return q("音频");
				}
			},
			{
				type: "remote-comfyuiWorkflowNode",
				get label() {
					return q("ComfyUI 工作流");
				}
			}
		];
		return (t, a) => (O(), y("div", Ph, [g("div", Fh, [i(f(Xn), {
			size: 24,
			"aria-hidden": "true"
		}), g("span", null, N(f(q)("双击画布 自由生成节点")), 1)]), g("div", Ih, [(O(), y(A, null, b(r, (t) => g("button", {
			key: t.type,
			class: "emptyAction",
			type: "button",
			disabled: !e.availableNodes.some((e) => e.type === t.type),
			onPointerdown: a[0] ||= K(() => {}, ["stop"]),
			onDblclick: a[1] ||= K(() => {}, ["stop"]),
			onClick: K((e) => n("create", t.type), ["stop"])
		}, [g("span", Rh, [(O(), R(H(f(tn)(t.type) ?? f(ue)), {
			size: 22,
			"aria-hidden": "true"
		}))]), g("span", null, N(t.label), 1)], 40, Lh)), 64))])]));
	}
}), [["__scopeId", "data-v-aab25880"]]), Bh = {
	class: "hintText",
	role: "status"
}, Vh = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "canvasViewportHint",
	setup(e) {
		let { nodes: t, dimensions: n, viewport: r, fitView: o } = nt(), c = z(!1), l = w(() => {
			let { width: e, height: i } = n.value;
			return e > 0 && i > 0 && t.value.some((e) => !e.hidden) && !Ve(t.value, {
				x: 0,
				y: 0,
				width: e,
				height: i
			}, r.value, !0).length;
		});
		return s(l, (e) => {
			e || (c.value = !1);
		}), (e, t) => {
			let n = ht;
			return l.value && !c.value ? (O(), y("div", {
				key: 0,
				class: "canvasViewportHint",
				onPointerdown: t[2] ||= K(() => {}, ["stop"]),
				onClick: t[3] ||= K(() => {}, ["stop"]),
				onDblclick: t[4] ||= K(() => {}, ["stop"]),
				onWheel: t[5] ||= K(() => {}, ["stop"])
			}, [
				g("span", Bh, N(f(q)("当前视窗没有节点")), 1),
				i(n, {
					class: "returnButton",
					type: "primary",
					text: "",
					onClick: t[0] ||= (e) => f(o)({ duration: 250 })
				}, {
					default: M(() => [a(N(f(q)("返回节点")), 1)]),
					_: 1
				}),
				i(n, {
					class: "closeButton",
					text: "",
					"aria-label": f(q)("关闭提示"),
					onClick: t[1] ||= (e) => c.value = !0
				}, {
					default: M(() => [i(f(rn), {
						size: 14,
						"aria-hidden": "true"
					})]),
					_: 1
				}, 8, ["aria-label"])
			], 32)) : W("v-if", !0);
		};
	}
}), [["__scopeId", "data-v-1423cbbd"]]), Hh = ["aria-label"], Uh = [
	"tabindex",
	"title",
	"onKeydown"
], Wh = { class: "deliveryContent" }, Gh = { class: "deliverySummary" }, Kh = { key: 0 }, qh = { key: 1 }, Jh = ["aria-label"], Yh = ["aria-label", "onClick"], Xh = ["aria-label", "onPointerdown"], Zh = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "groupNode",
	props: {
		id: {},
		type: {},
		selected: { type: Boolean },
		connectable: { type: [
			Boolean,
			Number,
			String,
			Function
		] },
		position: {},
		dimensions: {},
		label: {},
		isValidTargetPos: {},
		isValidSourcePos: {},
		parent: {},
		parentNodeId: {},
		dragging: { type: Boolean },
		resizing: { type: Boolean },
		zIndex: {},
		targetPosition: {},
		sourcePosition: {},
		dragHandle: {},
		data: {},
		events: {},
		readOnly: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let n = e, r = nt(), o = c("batchCanvasHistory", void 0), l = c("openDeliveryGroup"), u = c("focusDeliverySource"), d = w(() => nl(n.data.agentEditSources) ?? []), p = w(() => d.value.filter((e) => e.kind === "VIDEO")), m = w(() => p.value.flatMap((e) => {
			let t = e.originNodeId, n = t && r.findNode(t);
			return t && n && !n.hidden ? [{
				key: e.key,
				name: e.name,
				originNodeId: t
			}] : [];
		})), _ = w(() => d.value.filter((e) => e.kind === "AUDIO").length), v = w(() => p.value.some((e) => e.caption || e.dialogueCues?.length)), x = z(!1), S = z(""), C = z(), T = [
			{
				name: "topLeft",
				get label() {
					return q("左上角");
				},
				x: -1,
				y: -1
			},
			{
				name: "topRight",
				get label() {
					return q("右上角");
				},
				x: 1,
				y: -1
			},
			{
				name: "bottomLeft",
				get label() {
					return q("左下角");
				},
				x: -1,
				y: 1
			},
			{
				name: "bottomRight",
				get label() {
					return q("右下角");
				},
				x: 1,
				y: 1
			}
		], D = te();
		async function k() {
			n.readOnly || (S.value = n.data.label || "分组", x.value = !0, await I(), C.value?.select());
		}
		function j() {
			if (n.readOnly || !x.value) return;
			let e = S.value.trim();
			e && r.updateNodeData(n.id, { label: e }), x.value = !1;
		}
		function M(e) {
			n.readOnly || e.isComposing || (e.preventDefault(), j());
		}
		function P(e, t) {
			if (n.readOnly || e.button !== 0 || D.value) return;
			let i = r.findNode(n.id);
			if (!i) return;
			let a = () => new Promise((a) => {
				if (n.readOnly) return a();
				let o = e.currentTarget;
				D.value = {
					node: i,
					corner: t,
					element: o,
					pointerId: e.pointerId,
					point: r.screenToFlowCoordinate({
						x: e.clientX,
						y: e.clientY
					}),
					position: { ...i.position },
					width: i.dimensions.width,
					height: i.dimensions.height,
					resolve: a
				}, i.resizing = !0, o.setPointerCapture(e.pointerId);
			});
			(o ? o(a) : a()).catch((e) => {
				L(), Q.error(e instanceof Error ? e.message : q("分组缩放失败"));
			});
		}
		function F(e) {
			if (n.readOnly) return L();
			let t = D.value;
			if (!t || e.pointerId !== t.pointerId) return;
			if (r.findNode(n.id) !== t.node) return L();
			let i = r.screenToFlowCoordinate({
				x: e.clientX,
				y: e.clientY
			}), a = Math.max(120, t.width + (i.x - t.point.x) * t.corner.x), o = Math.max(80, t.height + (i.y - t.point.y) * t.corner.y), s = {
				x: t.position.x + (t.corner.x < 0 ? t.width - a : 0),
				y: t.position.y + (t.corner.y < 0 ? t.height - o : 0)
			}, c = s.x - t.node.position.x, l = s.y - t.node.position.y;
			for (let e of r.getNodes.value) e.parentNode === n.id && r.updateNode(e.id, { position: {
				x: e.position.x - c,
				y: e.position.y - l
			} });
			r.updateNode(n.id, {
				...t.node.data.deskSection ? { data: {
					...t.node.data,
					manualBounds: !0
				} } : {},
				position: s,
				style: {
					...typeof t.node.style == "object" ? t.node.style : {},
					width: `${a}px`,
					height: `${o}px`
				}
			}), t.node.dimensions = {
				width: a,
				height: o
			};
		}
		function L(e) {
			let t = D.value;
			!t || e && e.pointerId !== t.pointerId || (D.value = void 0, t.node.resizing = !1, t.element.hasPointerCapture(t.pointerId) && t.element.releasePointerCapture(t.pointerId), t.resolve());
		}
		return E(() => L()), s(() => n.readOnly, (e) => {
			e && (x.value = !1, L());
		}), s(() => n.readOnly ? [] : r.getNodes.value.filter((e) => e.parentNode === n.id), (e) => {
			n.readOnly || e.forEach((e) => {
				e.expandParent = !1;
			});
		}, { immediate: !0 }), (n, r) => (O(), y("div", { class: t(["groupNode", {
			selected: e.selected,
			resizing: !!D.value
		}]) }, [
			x.value && !e.readOnly ? h((O(), y("input", {
				key: 0,
				ref_key: "labelInput",
				ref: C,
				"onUpdate:modelValue": r[0] ||= (e) => S.value = e,
				class: "groupLabelInput nodrag nopan",
				"aria-label": f(q)("分组名称"),
				onPointerdown: r[1] ||= K(() => {}, ["stop"]),
				onMousedown: r[2] ||= K(() => {}, ["stop"]),
				onClick: r[3] ||= K(() => {}, ["stop"]),
				onDblclick: r[4] ||= K(() => {}, ["stop"]),
				onKeydown: [
					r[5] ||= K(() => {}, ["stop"]),
					G(M, ["enter"]),
					r[6] ||= G(K((e) => x.value = !1, ["prevent"]), ["esc"])
				],
				onBlur: j
			}, null, 40, Hh)), [[oe, S.value]]) : (O(), y("span", {
				key: 1,
				class: "groupLabel",
				tabindex: e.readOnly ? void 0 : 0,
				title: e.readOnly ? e.data.label || f(q)("分组") : f(q)("{0}（双击编辑名称）", { 0: e.data.label || f(q)("分组") }),
				onDblclick: K(k, ["stop"]),
				onKeydown: G(K(k, ["stop", "prevent"]), ["enter"])
			}, N(e.data.label || f(q)("分组")), 41, Uh)),
			p.value.length ? (O(), y(A, { key: 2 }, [i(f(Ze), {
				id: "deliveryInput",
				type: "target",
				position: f(Xe).Left,
				connectable: !1,
				class: "deliveryInput"
			}, null, 8, ["position"]), g("div", Wh, [
				f(l) && !e.readOnly ? (O(), y("button", {
					key: 0,
					type: "button",
					class: "editDelivery nodrag nopan",
					onMousedown: r[7] ||= K(() => {}, ["stop"]),
					onClick: r[8] ||= K((t) => f(l)(e.id), ["stop"])
				}, [i(f(cr), {
					size: 14,
					"aria-hidden": "true"
				}), a(N(f(q)("在 FreeCut 打开剪辑组")), 1)], 32)) : W("v-if", !0),
				g("div", Gh, [
					g("span", null, [i(f(Ut), {
						size: 14,
						"aria-hidden": "true"
					}), a(N(f(q)("{0} 个镜头", { 0: p.value.length })), 1)]),
					_.value ? (O(), y("span", Kh, [i(f(Ht), {
						size: 14,
						"aria-hidden": "true"
					}), a(N(f(q)("{0} 段音频", { 0: _.value })), 1)])) : W("v-if", !0),
					v.value ? (O(), y("span", qh, [i(f(ur), {
						size: 14,
						"aria-hidden": "true"
					}), a(N(f(q)("字幕")), 1)])) : W("v-if", !0)
				]),
				f(u) && !e.readOnly && m.value.length ? (O(), y("div", {
					key: 1,
					class: "deliveryOrigins nodrag nopan nowheel",
					"aria-label": f(q)("镜头来源")
				}, [(O(!0), y(A, null, b(m.value, ({ key: e, name: t, originNodeId: n }) => (O(), y("button", {
					key: e,
					class: "deliveryOrigin",
					type: "button",
					"aria-label": f(q)("定位{0}的原节点", { 0: t }),
					onMousedown: r[9] ||= K(() => {}, ["stop"]),
					onClick: K((e) => f(u)(n), ["stop"])
				}, N(t), 41, Yh))), 128))], 8, Jh)) : W("v-if", !0)
			])], 64)) : W("v-if", !0),
			(O(!0), y(A, null, b(e.readOnly ? [] : T, (e) => (O(), y("button", {
				key: e.name,
				class: t(["resizeCorner nodrag nopan", e.name]),
				type: "button",
				"aria-label": f(q)("调整分组{0}", { 0: e.label }),
				onPointerdown: K((t) => P(t, e), ["stop", "prevent"]),
				onPointermove: K(F, ["stop"]),
				onPointerup: K(L, ["stop"]),
				onPointercancel: L,
				onLostpointercapture: L,
				onMousedown: r[10] ||= K(() => {}, ["stop"]),
				onClick: r[11] ||= K(() => {}, ["stop"]),
				onDblclick: r[12] ||= K(() => {}, ["stop"])
			}, null, 42, Xh))), 128))
		], 2));
	}
}), [["__scopeId", "data-v-4ef5d6dc"]]);
//#endregion
//#region ../toonflow-integration/packages/nodeShared/src/gridReveal.ts
function Qh(e, t = {}) {
	let n = e.parentElement, r = 3200, i = "#202226", a, o = e.getContext("2d", { alpha: !1 }), s, c = 0, l = [
		S({
			x: 0,
			y: 0,
			width: .52,
			height: .47
		}),
		S({
			x: .52,
			y: 0,
			width: .48,
			height: .53
		}),
		S({
			x: 0,
			y: .47,
			width: .52,
			height: .53
		}),
		S({
			x: .52,
			y: .53,
			width: .48,
			height: .47
		})
	], u = window.matchMedia("(prefers-reduced-motion: reduce)"), d = !0, f = 0, p = performance.now(), m, h = 0, g = 0, _ = !1, v, y = (e) => Math.max(0, Math.min(1, e)), b = (e) => {
		let t = y(e);
		return t * t * (3 - 2 * t);
	};
	function x(e, t, n) {
		return [
			e[0] + (t[0] - e[0]) * n,
			e[1] + (t[1] - e[1]) * n,
			e[2] + (t[2] - e[2]) * n
		];
	}
	function S(e, t = 0, n) {
		let r = c++, i = 38 + r * 61 % 23, a = {
			...e,
			id: r,
			born: t,
			tone: i,
			previousTone: n ?? i,
			detail: 0
		};
		return C(a, s), a;
	}
	function C(e, t) {
		if (!t) return;
		let { width: n, height: r, data: i } = t, a = Math.floor(e.x * n), o = Math.floor(e.y * r), s = Math.min(n, Math.ceil((e.x + e.width) * n)), c = Math.min(r, Math.ceil((e.y + e.height) * r)), l = 0, u = 0, d = 0, f = 0, p = 0;
		for (let e = o; e < c; e++) for (let t = a; t < s; t++) {
			let r = (e * n + t) * 4, a = i[r], o = i[r + 1], s = i[r + 2], c = a * .21 + o * .72 + s * .07;
			l += a, u += o, d += s, f += c, p += c * c;
		}
		let m = (s - a) * (c - o);
		e.color = [
			l / m,
			u / m,
			d / m
		], e.detail = Math.sqrt(Math.max(0, p / m - (f / m) ** 2));
	}
	function w(e, t, n) {
		let r = 0, i = -1;
		l.forEach((e, t) => {
			let n = e.width * e.height * (1 + e.detail / 36);
			n <= i || (i = n, r = t);
		});
		let a = l[r], o = .45 + a.id % 6 * .02, s = {
			x: a.x,
			y: a.y,
			width: a.width,
			height: a.height
		}, c = { ...s };
		a.width * e > a.height * t ? (s.width *= o, c.x += s.width, c.width -= s.width) : (s.height *= o, c.y += s.height, c.height -= s.height), l.splice(r, 1, S(s, n, a.tone), S(c, n, a.tone));
	}
	function T(t) {
		if (!o) return;
		let { width: c, height: d } = e, f = t - p, g = m === void 0 ? 0 : t - m, _ = m === void 0 ? 4 + Math.floor(92 * (1 - Math.exp(-Math.max(0, f - 400) / 8700))) : h + Math.round((156 - h) * b(g / 980)), v = u.matches ? l.length : Math.min(_, l.length + (m === void 0 ? 1 : 12));
		for (; l.length < v;) w(c, d, t);
		let S = b(g / 620), C = 1 - b((g - 500) / 780), T = Math.min(c, d) * .009 * C, E = f % r / r * 2 * Math.PI;
		o.fillStyle = i, o.fillRect(0, 0, c, d);
		for (let e of l) {
			let n = e.born ? b((t - e.born) / 240) : 1, r = (e.x + e.y + (e.width + e.height) / 2) * Math.PI, i = u.matches ? 0 : 27 * (.5 + .5 * Math.cos(E - r)) ** 3, s = e.previousTone + (e.tone - e.previousTone) * n + i, l = a ? x(a.base, a.tint, y((s - 25) / 200)) : [
				s,
				s,
				s
			], f = e.color ? x(l, e.color, S) : l, p = T * (.3 + n * .7), m = e.x * c + p, h = e.y * d + p, g = Math.max(0, e.width * c - p * 2), _ = Math.max(0, e.height * d - p * 2);
			o.fillStyle = `rgb(${f.join(" ")})`, o.beginPath(), o.roundRect(m, h, g + +(C === 0), _ + +(C === 0), T * 1.65), o.fill();
		}
		let D = b(s ? (g - 1160) / 520 : g / 360);
		n.style.opacity = String(1 - D);
	}
	function E() {
		_ || (_ = !0, t.onFinished?.());
	}
	function D(e) {
		if (f = 0, m !== void 0 && e - m >= (s ? 1680 : 360)) return E();
		e - g >= 31 && (g = e, T(e)), f = requestAnimationFrame(D);
	}
	function O() {
		if (cancelAnimationFrame(f), f = 0, _) return;
		let e = !d || document.hidden || u.matches;
		if (v && (e || !o)) return E();
		!e && o && (f = requestAnimationFrame(D));
	}
	function k(t) {
		let n = "naturalWidth" in t ? t.naturalWidth : t.videoWidth, r = "naturalHeight" in t ? t.naturalHeight : t.videoHeight;
		if (!n || !r) return;
		let a = document.createElement("canvas"), o = (e.clientWidth || 1) / (e.clientHeight || 1);
		a.width = Math.max(1, Math.round(100 * Math.min(o, 1))), a.height = Math.max(1, Math.round(100 / Math.max(o, 1)));
		let s = a.getContext("2d");
		if (!s) return;
		let c = Math.min(a.width / n, a.height / r), l = n * c, u = r * c;
		s.fillStyle = i, s.fillRect(0, 0, a.width, a.height), t.parentElement && (s.fillStyle = getComputedStyle(t.parentElement).backgroundColor, s.fillRect(0, 0, a.width, a.height));
		try {
			return s.drawImage(t, (a.width - l) / 2, (a.height - u) / 2, l, u), s.getImageData(0, 0, a.width, a.height);
		} catch {}
	}
	function A(e) {
		if (v = e, v) {
			if (m = performance.now(), h = l.length, d && !document.hidden && !u.matches && o) {
				s = k(v);
				for (let e of l) C(e, s);
			}
			O();
		}
	}
	let j = () => {
		let t = Math.min(window.devicePixelRatio || 1, 1.5);
		e.width = Math.max(1, Math.round(e.clientWidth * t)), e.height = Math.max(1, Math.round(e.clientHeight * t)), T(performance.now());
	}, M = () => {
		let t = getComputedStyle(e);
		i = t.backgroundColor;
		let n = document.createElement("canvas");
		n.width = n.height = 1;
		let r = n.getContext("2d", { willReadFrequently: !0 });
		if (r) {
			let e = (e) => {
				r.clearRect(0, 0, 1, 1), r.fillStyle = e, r.fillRect(0, 0, 1, 1);
				let t = r.getImageData(0, 0, 1, 1).data;
				return [
					t[0],
					t[1],
					t[2]
				];
			};
			a = {
				base: e(i),
				tint: e(t.color)
			};
		}
		T(performance.now());
	};
	j();
	let N;
	t.themed && (M(), N = new MutationObserver(M), N.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["class", "style"]
	}));
	let P = new ResizeObserver(j);
	P.observe(e);
	let F = new IntersectionObserver(([e]) => {
		d = e?.isIntersecting ?? !1, O();
	});
	return F.observe(e), u.addEventListener("change", O), document.addEventListener("visibilitychange", O), O(), {
		showFrame: A,
		dispose() {
			cancelAnimationFrame(f), F.disconnect(), P.disconnect(), N?.disconnect(), u.removeEventListener("change", O), document.removeEventListener("visibilitychange", O);
		}
	};
}
//#endregion
//#region ../toonflow-integration/apps/web/src/pages/workspace/panels/canvas/components/groupEditorLoading.vue?vue&type=script&setup=true&lang.ts
var $h = { class: "editorSkeleton" }, eg = { class: "skeletonWorkspace" }, tg = {
	class: "skeletonMedia",
	"aria-hidden": "true"
}, ng = { class: "skeletonMonitor" }, rg = {
	class: "previewGlass",
	"aria-hidden": "true"
}, ig = {
	class: "loadingCaption",
	role: "status"
}, ag = {
	class: "skeletonProperties",
	"aria-hidden": "true"
}, og = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "groupEditorLoading",
	props: { label: {} },
	setup(e) {
		let t = z(), n;
		return x(() => {
			t.value && (n = Qh(t.value, { themed: !0 }));
		}), j(() => n?.dispose()), (n, r) => (O(), y("div", $h, [
			r[1] ||= g("div", {
				class: "skeletonToolbar",
				"aria-hidden": "true"
			}, [
				g("i"),
				g("i"),
				g("i")
			], -1),
			g("div", eg, [
				g("div", tg, [r[0] ||= g("i", null, null, -1), g("div", null, [(O(), y(A, null, b(4, (e) => g("b", { key: e })), 64))])]),
				g("div", ng, [g("div", rg, [g("canvas", {
					ref_key: "canvas",
					ref: t
				}, null, 512)]), g("p", ig, N(e.label), 1)]),
				g("div", ag, [(O(), y(A, null, b(5, (e) => g("i", { key: e })), 64))])
			]),
			r[2] ||= g("div", {
				class: "skeletonTimeline",
				"aria-hidden": "true"
			}, [
				g("i"),
				g("div", null, [g("b"), g("b")]),
				g("div", null, [g("b"), g("b")])
			], -1)
		]));
	}
}), [["__scopeId", "data-v-bd9b3887"]]), sg = [
	"inert",
	"aria-hidden",
	"role",
	"aria-modal",
	"aria-label"
], cg = { class: "editorHeader" }, lg = { class: "editorBody" }, ug = [
	"inert",
	"src",
	"title"
], dg = {
	key: 0,
	class: "editorStatus",
	role: "alert"
}, fg = {
	key: 0,
	class: "editorError",
	role: "alert"
}, pg = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "groupEditor",
	props: {
		directory: {},
		canvasId: {},
		editorId: {},
		sessionId: {},
		background: { type: Boolean },
		orderedBatch: { type: Boolean },
		name: {},
		sources: {},
		edits: {},
		hasSourceUpdate: { type: Boolean },
		loadSourceUpdate: { type: Function },
		saveExport: { type: Function }
	},
	emits: ["close"],
	setup(e, { expose: n, emit: o }) {
		let c = e, l = o, u = z(), d = z(0), p = z(!1), m = te(), h = w(() => !!m.value), _ = w(() => m.value?.loadSources === !0), v = z(!1), b = z("正在打开 FreeCut…"), S = z(!1), C = z(""), T = z(""), E = te(new AbortController()), D, k, A, P, F = !1, ee = c.directory, { canvasId: B, editorId: V } = c, H = _n(ee), U = "", ne = "", G, re = new Map(c.edits.map((e, t) => [e.key, {
			edit: e,
			index: t
		}])), ie = c.sources.map((e) => ({ ...r(e) })).sort((e, t) => (re.get(e.key)?.index ?? Infinity) - (re.get(t.key)?.index ?? Infinity));
		function K(e, t = {}) {
			u.value?.contentWindow?.postMessage({
				...t,
				type: "freecut:" + e,
				sessionId: c.sessionId
			}, window.location.origin);
		}
		function oe() {
			hn.value && K("appearance", { appearance: hn.value });
		}
		s(hn, oe);
		function se(e, t = 12e4) {
			window.clearTimeout(D), D = window.setTimeout(() => {
				m.value = void 0, C.value = e;
			}, t);
		}
		function ce(e) {
			c.background || window.parent.postMessage({
				type: "deepoperation:freecut",
				active: e,
				directory: ee,
				canvasId: B,
				editorId: V,
				sessionId: c.sessionId,
				name: c.name,
				revision: P,
				videoCount: ie.filter((e) => e.kind === "VIDEO").length
			}, gn);
		}
		x(() => {
			ce(!0), window.addEventListener("message", ge), se("FreeCut 剪辑页没有响应，请重试。", 3e4);
		}), j(() => {
			ce(!1), window.removeEventListener("message", ge), window.clearTimeout(D), k?.finish("剪辑面板已关闭。"), A?.finish("剪辑面板已关闭。"), E.value.abort();
		});
		function le() {
			A?.finish("剪辑面板已重新加载。"), p.value = !1, P = void 0, ce(!0), E.value.abort(), E.value = new AbortController(), d.value++, C.value = "", T.value = "", S.value = !1, b.value = "正在打开 FreeCut…", se("FreeCut 剪辑页没有响应，请重试。", 3e4);
		}
		function ue(e = !1) {
			if (v.value || h.value) return;
			if (!p.value) {
				e || l("close", c.sessionId);
				return;
			}
			if (e && (!(c.hasSourceUpdate || S.value) || !c.loadSourceUpdate)) return;
			if (e && A) {
				C.value = q("请等剪辑助手完成当前操作，再载入新素材。");
				return;
			}
			C.value = "";
			let t = crypto.randomUUID();
			m.value = {
				id: t,
				loadSources: e
			}, se("等待 FreeCut 保存超时，请重试。"), K("saveAndClose", { requestId: t });
		}
		function de() {
			if (!p.value) return Promise.resolve();
			if (k) return k.pending;
			let e = crypto.randomUUID(), t = () => {}, n = new Promise((e, n) => {
				let r = window.setTimeout(() => t("剪辑草稿保存超时，请重试。"), 7e3);
				t = (t) => {
					window.clearTimeout(r), k = void 0, t ? n(Error(t)) : e();
				};
			});
			return k = {
				id: e,
				finish: t,
				pending: n
			}, K("flush", { requestId: e }), n;
		}
		async function fe(e) {
			try {
				return await H.mkdir(e), !0;
			} catch (e) {
				if (!Y(e) || e.response?.data?.data?.code !== "EEXIST") throw e;
				return !1;
			}
		}
		async function pe(e, t) {
			let { operation: n, path: r } = e;
			if (!U || typeof r != "string" || r.length > 2048 || (r === "" ? n !== "list" : r.split("/").some((e) => !e || e === "." || e === ".." || /[\\\x00]/.test(e)))) throw Error(q("剪辑草稿路径无效。"));
			let i = r ? `${U}/${r}` : U;
			if (t.throwIfAborted(), n === "list") return (await H.list(i, t)).entries.map(({ name: e, type: t }) => ({
				name: e,
				type: t
			}));
			if (n === "read") return H.readBlob(i, t);
			if (n === "mkdir") return fe(i);
			if (n === "write" && e.blob instanceof Blob) {
				if (r !== ne) return H.writeEditorDraft(i, e.blob, e.exclusive === !0, t);
				let n = await e.blob.text();
				try {
					G ? G = await H.writeTextSnapshot(i, n, {
						revision: G,
						encoding: "utf-8"
					}, t) : (await H.writeEditorDraft(i, e.blob, !0, t), G = await me(await e.blob.arrayBuffer()));
				} catch (e) {
					t.throwIfAborted();
					let r = await H.readTextSnapshot(i, { signal: t }).catch(() => void 0);
					if (r?.encoding !== "utf-8" || r.text !== n) throw e;
					G = r.revision;
				}
				return;
			}
			if (n === "remove") return H.remove(i, e.recursive === !0);
			throw Error(q("剪辑草稿操作无效。"));
		}
		async function me(e) {
			let t = await crypto.subtle.digest("SHA-256", e instanceof ArrayBuffer ? e : new TextEncoder().encode(JSON.stringify(e)));
			return Array.from(new Uint8Array(t), (e) => e.toString(16).padStart(2, "0")).join("");
		}
		async function he(e) {
			let t = await me([ee, V]);
			U = `assets/freecut/${await me(V)}`, await fe("assets"), await fe("assets/freecut"), await fe(U);
			let n = `${U}/projectId.json`, r = await H.readJson(n, e).catch(async (r) => {
				if (!Y(r) || r.response?.status !== 404) throw r;
				try {
					await H.writeJson(n, { id: t }, !0);
				} catch (e) {
					if (!Y(e) || e.response?.data?.data?.code !== "EEXIST") throw e;
				}
				return H.readJson(n, e);
			});
			if (!/^[a-f0-9]{64}$/.test(r?.id)) throw Error(q("剪辑草稿记录无效。"));
			return ne = `projects/${r.id}/project.json`, G = (await H.readTextSnapshot(`${U}/${ne}`, { signal: e }).catch((e) => {
				if (!(Y(e) && e.response?.status === 404)) throw e;
			}))?.revision, {
				id: r.id,
				lockId: t
			};
		}
		async function ge(e) {
			if (e.source !== u.value?.contentWindow || e.origin !== window.location.origin) return;
			let t = e.data;
			if (t?.type === "freecut:appearance-ready") {
				oe();
				return;
			}
			if (t?.type === "freecut:ready") {
				window.clearTimeout(D), C.value = "", p.value = !0, c.background || I(() => u.value?.focus());
				return;
			}
			if (t?.type === "freecut:progress") {
				if (h.value) return;
				b.value = String(t.message), se("读取剪辑素材超时，请重试。");
				return;
			}
			if (t?.type === "freecut:close" || t?.type === "freecut:closeError") {
				let e = m.value;
				if (!e || t.requestId !== e.id) return;
				if (window.clearTimeout(D), t.type === "freecut:close") {
					if (!e.loadSources || !c.loadSourceUpdate) {
						l("close", c.sessionId);
						return;
					}
					let t = E.value.signal, n = () => m.value === e && !t.aborted;
					se("载入新素材超时，请重试。");
					try {
						await c.loadSourceUpdate(c.sessionId, n, S.value);
					} catch (e) {
						if (!n()) return;
						window.clearTimeout(D), m.value = void 0, C.value = e instanceof Error ? e.message : q("新素材暂时无法载入，请重试。");
					}
					return;
				}
				m.value = void 0, C.value = String(t.message);
				return;
			}
			if (t?.type === "freecut:error") {
				window.clearTimeout(D), m.value = void 0, C.value = String(t.message);
				return;
			}
			if (t?.type === "freecut:sourceError") {
				S.value = c.orderedBatch === !0;
				return;
			}
			if (t?.type === "freecut:warning") {
				T.value = String(t.message);
				return;
			}
			if (t?.type === "freecut:saveError") {
				C.value = String(t.message);
				return;
			}
			if (t?.type === "freecut:back") {
				ue();
				return;
			}
			if (t?.type === "freecut:flushed" && k && k.id === t.requestId) {
				k.finish(t.error);
				return;
			}
			if (t?.type === "freecut:timeline-context" && t.sessionId === c.sessionId && typeof t.revision == "string" && t.revision.length <= 256 && t.revision !== P) {
				P = t.revision, ce(!0);
				return;
			}
			if (t?.type === "freecut:timeline-result" && A && A.id === t.requestId) {
				A.finish(t.error, t.result);
				return;
			}
			if (![
				"freecut:open",
				"freecut:source",
				"freecut:draft",
				"freecut:export",
				"freecut:project-handoff",
				"freecut:video-edit-result",
				"freecut:project-audio"
			].includes(t?.type) || typeof t.requestId != "string") return;
			let n = E.value.signal;
			try {
				let e;
				if (t.type === "freecut:open") se("正在准备 FreeCut 工程，等待时间过长。请重试。"), e = {
					...await he(n),
					sessionId: c.sessionId,
					name: c.name,
					orderedBatch: c.orderedBatch,
					clips: ie.map(({ key: e, name: t, kind: n, path: r, caption: i, anchor: a, soundtrack: o, voiceTrack: s, voiceCues: c, musicTiming: l, hasNarration: u, dialogue: d, effect: f, dialogueCues: p }) => ({
						key: e,
						name: t,
						kind: n,
						fileName: r.split(/[\\/]/).at(-1),
						start: re.get(e)?.edit.start,
						end: re.get(e)?.edit.end,
						caption: i,
						anchor: a,
						soundtrack: o,
						voiceTrack: s,
						voiceCues: c,
						musicTiming: l,
						hasNarration: u,
						dialogue: d,
						effect: f,
						dialogueCues: p
					}))
				};
				else if (t.type === "freecut:source") {
					let r = ie.find((e) => e.key === t.key);
					if (!r) throw Error(q("画布素材已变更。"));
					e = await H.readBlob(r.path, n);
				} else if (t.type === "freecut:video-edit-result") {
					if (!A || typeof t.path != "string" || !/^deepoperation\/[\w.-]+\.(?:mp4|mov|webm)$/i.test(t.path)) throw Error(q("画面修改文件无效。"));
					e = await H.readBlob(t.path, n);
				} else if (t.type === "freecut:project-audio") {
					if (!A?.projectAudioPath || t.sessionId !== c.sessionId || t.path !== A.projectAudioPath) throw Error(q("项目音频与当前剪辑请求不匹配。"));
					let r = await H.readBlob(t.path, n);
					if (!r.size || r.size > 104857600) throw Error(q("音频文件为空或超过 100 MB。"));
					e = r;
				} else if (t.type === "freecut:draft") e = await pe(t, n);
				else if (t.type === "freecut:project-handoff") {
					let e = A?.handoff;
					if (!e || t.sessionId !== c.sessionId || t.handoffId !== e.requestId || t.revision !== e.revision || !U || !(t.blob instanceof Blob) || t.blob.type !== "application/zip" || !t.blob.size || t.blob.size > 2 ** 53 - 1 || t.sequenceId !== null && (typeof t.sequenceId != "string" || t.sequenceId.length > 160)) throw Error(q("剪辑工程回执无效或工程超过导出上限。"));
					let r = `${U}/handoffs`;
					await fe(r);
					let i = `${r}/${e.requestId}`;
					await H.writeEditorDraft(i + ".freecut.zip", t.blob, !0, n), await H.writeJson(i + ".json", {
						...e,
						canvasId: B,
						editorId: V,
						sessionId: c.sessionId,
						sequenceId: t.sequenceId,
						bytes: t.blob.size
					}, !0);
				} else {
					if (!p.value || v.value || h.value) throw Error(q("剪辑面板正忙，请重试。"));
					if (t.sessionId !== c.sessionId || typeof t.exportId != "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(t.exportId)) throw Error(q("导出记录已失效，请在原剪辑页重新导出。"));
					if (!(t.blob instanceof Blob) || t.blob.type.split(";", 1)[0] !== "video/mp4" || !t.blob.size) throw Error(q("请先在 FreeCut 中导出 MP4 成片。"));
					if (t.blob.size > 104857600) throw Error(q("超过画布的 100 MB 文件上限，可在 FreeCut 中下载成片。"));
					let e = typeof t.revision == "string" && t.revision.length <= 256 ? t.revision : void 0, r = typeof t.sequenceName == "string" && t.sequenceName.length <= 100 ? t.sequenceName : void 0, i = t.exportRange === "full" || t.exportRange === "marked" ? t.exportRange : void 0, a = t.subtitle;
					if (a != null && (typeof a != "string" || !a.trim() || a.length > 262144)) throw Error(q("SRT 字幕无效或超过 256 KB。"));
					await _e(t.blob, {
						id: t.exportId,
						revision: e,
						sequenceName: r,
						exportRange: i,
						subtitle: a
					}, n);
				}
				n.aborted || K("reply", {
					requestId: t.requestId,
					value: e
				});
			} catch (e) {
				let r = Y(e) && (e.response?.data?.data?.code || (e.response?.status === 404 ? "ENOENT" : void 0)), i = Y(e) && e.response?.data?.message, a = typeof i == "string" ? i : e instanceof Error ? e.message : "工作台请求失败。";
				n.aborted || K("reply", {
					requestId: t.requestId,
					code: r,
					error: a
				});
			}
		}
		async function _e(e, t, n) {
			let { id: r, revision: i, sequenceName: a, exportRange: o, subtitle: s } = t, l = `assets/${r}`, u = `${l}/成片.mp4`, d = typeof s == "string" ? new Blob([s], { type: "application/x-subrip" }) : void 0;
			if (d && d.size > 262144) throw Error(q("SRT 字幕超过 256 KB。"));
			let f = d ? {
				bytes: d.size,
				sha256: await me(await d.arrayBuffer())
			} : s === null ? null : void 0, p = !1;
			v.value = !0;
			try {
				await fe("assets"), n.throwIfAborted(), p = await fe(l), n.throwIfAborted();
				let t = async (e, t, r) => {
					try {
						await H.write(e, t, !0, n);
					} catch (r) {
						if (p || !Y(r) || r.response?.data?.data?.code !== "EEXIST") throw r;
						let i = await H.readBlob(e, n), a = i.size === t.size;
						for (let e = 0; a && e < t.size; e += 1048576) {
							n.throwIfAborted();
							let [r, o] = await Promise.all([i.slice(e, e + 1048576).arrayBuffer(), t.slice(e, e + 1048576).arrayBuffer()]), s = new Uint8Array(r), c = new Uint8Array(o);
							a = s.length === c.length && s.every((e, t) => e === c[t]);
						}
						if (!a) throw Error(q("导出文件编号已被使用，请重新导出。"));
					}
				};
				await t(u, e), d && await t(`${l}/subtitles.srt`, d, f?.sha256), p = !1, await c.saveExport({
					id: r,
					path: u,
					directory: ee,
					canvasId: B,
					editorId: V,
					sessionId: c.sessionId,
					revision: i,
					sequenceName: a,
					exportRange: o,
					subtitle: f,
					signal: n
				}), c.background || Q.success(q("成片已添加到画布。"));
			} finally {
				p && await H.remove(l, !0).catch((e) => {
					e?.response?.data?.data?.code !== "ENOENT" && Q.error(q("未能清理本次导出的临时文件。"));
				}), v.value = !1, F && (F = !1, ue());
			}
		}
		function ve(e) {
			if (e === "close" && (v.value ? F = !0 : ue()), e === "export" && !p.value) throw Error(q("FreeCut 剪辑面板尚未就绪"));
			return e === "export" && K("showExport"), {
				ready: p.value,
				closing: h.value,
				exporting: v.value,
				message: C.value || void 0,
				clips: ie.map(({ key: e, name: t, kind: n }) => ({
					key: e,
					name: t,
					kind: n,
					start: re.get(e)?.edit.start,
					end: re.get(e)?.edit.end
				}))
			};
		}
		function ye(e) {
			if (e.action === "prepareCaptions" && e.cancel) return K("timeline", {
				requestId: crypto.randomUUID(),
				args: e
			}), Promise.resolve({ status: "cancelled" });
			let t = !p.value || h.value || v.value && e.action !== "agentExportStatus" ? "FreeCut 剪辑面板尚未就绪，请稍后重试。" : A ? "剪辑助手正在处理上一个请求。" : void 0;
			if (t) {
				if (e.action === "editTimeline") return Promise.resolve({
					status: "rejected",
					message: t
				});
				throw Error(t);
			}
			let n = crypto.randomUUID();
			return new Promise((t, r) => {
				let i = (e, n) => {
					window.clearTimeout(s), A = void 0, e ? r(Error(e)) : t(n);
				}, a = e.action === "importVideoEditResult" || e.action === "importProjectAudio", o = e.action === "previewTimeline" ? 11e4 : e.action === "captureProjectHandoff" ? 95e3 : a ? 4e4 : 12e3, s = window.setTimeout(() => i("剪辑面板响应超时，请核对原时间线。"), o);
				A = {
					id: n,
					finish: i,
					...e.action === "importProjectAudio" && { projectAudioPath: e.filePath },
					...e.action === "captureProjectHandoff" && { handoff: {
						requestId: e.requestId,
						revision: e.revision,
						format: e.format
					} }
				};
				let c = e.action === "prepareExport" || e.action === "readDeliverySequences" || e.action === "startAgentExport" || e.action === "editTimeline" || e.action === "previewTimeline" || e.action === "captureProjectHandoff" || a || e.action === "readMusicBeats";
				K("timeline", {
					requestId: n,
					args: c ? {
						...e,
						deadline: Date.now() + o - 1e3
					} : e
				});
			});
		}
		return n({
			control: ve,
			exporting: v,
			flush: de,
			timeline: ye
		}), (n, r) => (O(), R(L, { to: f(Ae)(f(ee)) }, [g("section", {
			class: t(["groupEditor", { backgroundEditor: e.background }]),
			inert: e.background,
			"aria-hidden": e.background || void 0,
			role: e.background ? void 0 : "dialog",
			"aria-modal": !e.background || void 0,
			"aria-label": f(q)("FreeCut 剪辑")
		}, [
			g("header", cg, [
				i(f(ht), {
					text: "",
					icon: f(Ct),
					loading: h.value && !_.value,
					disabled: v.value || _.value,
					onClick: r[0] ||= (e) => ue()
				}, {
					default: M(() => [a(N(f(q)("返回画布")), 1)]),
					_: 1
				}, 8, [
					"icon",
					"loading",
					"disabled"
				]),
				g("strong", null, N(e.name), 1),
				!e.background && (e.hasSourceUpdate || S.value || _.value) ? (O(), R(f(ht), {
					key: 0,
					class: "sourceUpdate",
					type: "primary",
					plain: "",
					size: "small",
					loading: _.value,
					disabled: !p.value || v.value || h.value && !_.value,
					onClick: r[1] ||= (e) => ue(!0)
				}, {
					default: M(() => [a(N(S.value && !e.hasSourceUpdate ? f(q)("保存并重试载入") : f(q)("保存并载入新素材")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])) : W("v-if", !0)
			]),
			g("div", lg, [
				(O(), y("iframe", {
					key: d.value,
					ref_key: "frame",
					ref: u,
					class: "editorFrame",
					inert: !p.value || h.value,
					src: "/media-desk/freeCut/?projectId=" + encodeURIComponent(f(we)(f(ee)) || "") + "&groupId=" + encodeURIComponent(f(V)) + "&v=" + encodeURIComponent(c.sessionId),
					title: f(q)("FreeCut 剪辑时间线"),
					allow: "autoplay; fullscreen; microphone; cross-origin-isolated"
				}, null, 8, ug)),
				i(ae, { name: "editorLoading" }, {
					default: M(() => [!p.value && !C.value ? (O(), R(og, {
						key: 0,
						label: b.value
					}, null, 8, ["label"])) : W("v-if", !0)]),
					_: 1
				}),
				!p.value && C.value ? (O(), y("div", dg, [a(N(C.value) + " ", 1), i(f(ht), { onClick: le }, {
					default: M(() => [a(N(f(q)("重试")), 1)]),
					_: 1
				})])) : W("v-if", !0)
			]),
			p.value && (C.value || T.value) ? (O(), y("p", fg, N(C.value || T.value), 1)) : W("v-if", !0)
		], 10, sg)], 8, ["to"]));
	}
}), [["__scopeId", "data-v-1dd7bd67"]]), mg = { class: "toolbarActions" }, hg = ["aria-label"], gg = [
	"title",
	"aria-label",
	"aria-pressed",
	"disabled",
	"onClick"
], _g = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "selectionToolbar",
	props: {
		batchHistory: { type: Function },
		getSignal: { type: Function },
		disabled: { type: Boolean },
		editableGroup: { type: Boolean }
	},
	emits: ["editGroup"],
	setup(e, { expose: t, emit: n }) {
		let r = e, o = n, c = nt(), l = z(), u = z(!1), d = z(!1), p = [
			{
				get label() {
					return q("灰色");
				},
				value: "#808080"
			},
			{
				get label() {
					return q("红色");
				},
				value: "#ef4444"
			},
			{
				get label() {
					return q("橙色");
				},
				value: "#f98b28"
			},
			{
				get label() {
					return q("黄色");
				},
				value: "#f8bd3e"
			},
			{
				get label() {
					return q("绿色");
				},
				value: "#2acb70"
			},
			{
				get label() {
					return q("青色");
				},
				value: "#0db5d0"
			},
			{
				get label() {
					return q("蓝色");
				},
				value: "#3b82f6"
			},
			{
				get label() {
					return q("紫色");
				},
				value: "#8b5cf6"
			},
			{
				get label() {
					return q("粉色");
				},
				value: "#ec399d"
			},
			{
				get label() {
					return q("棕色");
				},
				value: "#b7794e"
			},
			{
				get label() {
					return q("白色");
				},
				value: "#e6e6e6"
			}
		], m = [
			{
				mode: "horizontal",
				get label() {
					return q("水平排列");
				},
				icon: rr
			},
			{
				mode: "vertical",
				get label() {
					return q("垂直排列");
				},
				icon: ir
			},
			{
				mode: "grid",
				get label() {
					return q("宫格排列");
				},
				icon: zt
			}
		], h = w(() => nc(c.getSelectedNodes.value, c.getNodes.value)), _ = w(() => !u.value && !r.disabled && h.value.length > 1 && h.value.every((e) => e.draggable !== !1 && Number.isFinite(e.dimensions.width) && e.dimensions.width > 0 && Number.isFinite(e.dimensions.height) && e.dimensions.height > 0)), v = w(() => c.getSelectedNodes.value.filter((e) => e.type === "canvasGroup")), x = w(() => v.value.length > 0), S = w(() => v.value.map((e) => {
			let t = typeof e.style == "function" ? e.style(e) : e.style;
			return {
				value: t?.["--groupColor"] ?? p[0].value,
				opacity: Number.parseFloat(String(t?.["--groupOpacity"] ?? "25%"))
			};
		})), C = w(() => {
			let e = S.value[0];
			return e ? `${e.value}${Math.round(e.opacity / 100 * 255).toString(16).padStart(2, "0")}` : void 0;
		}), T = w(() => !r.disabled && !c.userSelectionActive.value && c.getSelectedNodes.value.length > 0 && (c.nodesSelectionActive.value || x.value));
		s(() => T.value && x.value, (e) => {
			e || (d.value = !1);
		});
		let E = w(() => {
			let e = Z(c.getSelectedNodes.value), { x: t, y: n, zoom: r } = c.viewport.value, i = l.value?.$el.offsetWidth ?? 0, a = l.value?.$el.offsetHeight ?? 0, o = Math.max(i / 2 + 8, Math.min(t + (e.x + e.width / 2) * r, c.dimensions.value.width - i / 2 - 8)), s = Math.max(a + 64, Math.min(n + e.y * r - 12 - (x.value ? 30 * r : 0), c.dimensions.value.height - 8));
			return {
				left: `${o}px`,
				top: `${s}px`
			};
		});
		function D(e) {
			if (u.value || r.disabled || !e) return;
			let t = e.length === 9 ? Math.round(Number.parseInt(e.slice(7), 16) / 255 * 100) : 25;
			for (let n of v.value) {
				let r = typeof n.style == "function" ? n.style(n) : n.style;
				c.updateNode(n.id, { style: {
					...r,
					"--groupColor": e.slice(0, 7),
					"--groupOpacity": `${t}%`
				} });
			}
			d.value = !1;
		}
		async function j(e, t, n = !0, r) {
			let i = rc(e, c.getNodes.value), a = nc(i, c.getNodes.value), o = new Set(a.map((e) => e.id)), s = Z(i), l = new Map(i.map((e) => [e.id, crypto.randomUUID()])), u = c.toObject(), d = new Map(u.nodes.map((e) => [e.id, e])), f = n ? u.edges.filter((e) => l.has(e.target)) : [], p = await Promise.all(i.map(async (e) => {
				let n = await wr(e.id, c).emit("copy");
				t.throwIfAborted();
				let i = d.get(e.id), a = JSON.parse(JSON.stringify({
					...i,
					data: {
						...i.data,
						...n
					}
				}));
				return ul(a, l), Reflect.deleteProperty(a, "initialized"), a.id = l.get(e.id), a.parentNode = l.get(i.parentNode ?? "") ?? i.parentNode, a.position = r ? { ...r.get(e.id) } : {
					x: i.position.x + (o.has(e.id) ? s.width + 64 : 0),
					y: i.position.y
				}, a.data = {
					...a.data,
					label: `${a.data?.label || "未命名节点"} - 副本`
				}, a;
			}));
			if (t.throwIfAborted(), i.some((e) => c.findNode(e.id) !== e)) throw Error(q("节点已变化，请重新创建副本"));
			let m = f.filter((e) => l.has(e.source) || c.findNode(e.source)).map((e) => ({
				...JSON.parse(JSON.stringify(e)),
				id: crypto.randomUUID(),
				source: l.get(e.source) ?? e.source,
				target: l.get(e.target),
				selected: !1
			}));
			return c.addNodes(p), c.addEdges(m), {
				ids: l,
				rootIds: a.map((e) => l.get(e.id))
			};
		}
		function P(e) {
			let t = nc(e, c.getNodes.value);
			if (!t.length) return [];
			let n = new Set(t.map((e) => e.id)), r = Z(t), i = t.every((e) => e.parentNode === t[0].parentNode) ? t[0].parentNode : void 0, a = c.findNode(i)?.computedPosition ?? {
				x: 0,
				y: 0
			}, o = {
				x: r.x - 24,
				y: r.y - 40
			}, s = crypto.randomUUID(), l = {
				id: s,
				type: "canvasGroup",
				parentNode: i,
				position: {
					x: o.x - a.x,
					y: o.y - a.y
				},
				style: {
					width: `${r.width + 48}px`,
					height: `${r.height + 64}px`
				},
				connectable: !1,
				expandParent: !1,
				data: { label: "分组" }
			}, u = c.getNodes.value.map((e) => n.has(e.id) ? {
				...e,
				parentNode: s,
				position: {
					x: e.computedPosition.x - o.x,
					y: e.computedPosition.y - o.y
				},
				extent: void 0,
				expandParent: !1
			} : e);
			return u.splice(u.findIndex((e) => n.has(e.id)), 0, l), c.setNodes(u), [s];
		}
		function F(e) {
			let t = new Map(e.filter((e) => e.type === "canvasGroup").map((e) => [e.id, e])), n = [];
			for (let e of c.getNodes.value) {
				if (!e.parentNode || !t.has(e.parentNode) || t.has(e.id)) continue;
				let r = /* @__PURE__ */ new Set(), i = e.parentNode;
				for (; i && t.has(i) && !r.has(i);) r.add(i), i = t.get(i).parentNode;
				i && r.has(i) && (i = void 0);
				let a = c.findNode(i)?.computedPosition ?? {
					x: 0,
					y: 0
				};
				c.updateNode(e.id, {
					parentNode: i,
					position: {
						x: e.computedPosition.x - a.x,
						y: e.computedPosition.y - a.y
					},
					extent: void 0,
					expandParent: !1
				}), n.push(e.id);
			}
			return c.removeNodes([...t.keys()], !0, !1), [...e.filter((e) => !t.has(e.id)).map((e) => e.id), ...n];
		}
		function L(e) {
			let t = nc(e.filter((e) => e.type === "canvasGroup"), c.getNodes.value);
			if (t.length < 2) throw Error(q("请至少选择两个分组"));
			let n = t[0], r = new Set(t.map((e) => e.id)), i = Z(t), a = t.every((e) => e.parentNode === n.parentNode) ? n.parentNode : void 0, o = c.findNode(a)?.computedPosition ?? {
				x: 0,
				y: 0
			}, s = typeof n.style == "function" ? n.style(n) : n.style, l = {
				...n,
				parentNode: a,
				position: {
					x: i.x - o.x,
					y: i.y - o.y
				},
				dimensions: {
					width: i.width,
					height: i.height
				},
				style: {
					...s,
					width: `${i.width}px`,
					height: `${i.height}px`
				}
			}, u = c.getNodes.value.flatMap((e) => r.has(e.id) ? [] : e.parentNode && r.has(e.parentNode) ? [{
				...e,
				parentNode: n.id,
				position: {
					x: e.computedPosition.x - i.x,
					y: e.computedPosition.y - i.y
				},
				extent: void 0,
				expandParent: !1
			}] : [e]), d = u.findIndex((e) => e.parentNode === n.id);
			return u.splice(d < 0 ? u.length : d, 0, l), c.setNodes(u), [n.id];
		}
		async function ee(e, t) {
			await I(), t.throwIfAborted(), c.removeSelectedElements();
			let n = e.flatMap((e) => c.findNode(e) ?? []);
			c.addSelectedNodes(nc(n, c.getNodes.value)), c.nodesSelectionActive.value = !0, c.updateNodeInternals(e);
		}
		function B(e, t) {
			let n = rc(e, c.getNodes.value);
			if (u.value || r.disabled || !n.length) return;
			let i = nc(n, c.getNodes.value), a = new Map(n.map((e) => [e.id, { ...e.position }])), o = new Map(a), s = r.getSignal(), l = Promise.withResolvers(), d = () => l.resolve(), f, p = !1;
			function m() {
				for (let e of i) {
					let t = c.findNode(f?.get(e.id));
					t && (t.position = { ...o.get(e.id) }, t.dragging = !0);
				}
			}
			async function h() {
				u.value = !0, s.addEventListener("abort", d, { once: !0 });
				try {
					await r.batchHistory(async () => {
						s.throwIfAborted();
						let n = await j(e, s, t, o);
						f = n.ids, m(), await l.promise, s.throwIfAborted();
						let r = n.rootIds.flatMap((e) => c.findNode(e) ?? []);
						r.forEach((e) => {
							e.dragging = !1;
						}), await I(), s.throwIfAborted(), ac(c.getNodes.value, r);
					});
				} catch (e) {
					s.aborted || Q.error(e instanceof Error ? e.message : q("拖动复制失败"));
				} finally {
					s.removeEventListener("abort", d), u.value = !1;
				}
			}
			return {
				update() {
					if (!s.aborted) {
						for (let e of i) c.findNode(e.id) === e && (o.set(e.id, { ...e.position }), e.position = { ...a.get(e.id) }, e.dragging = !1);
						m(), p || (p = !0, h());
					}
				},
				finish: d
			};
		}
		async function V(e, t, n) {
			if (u.value || r.disabled) throw Error(q("画布正在处理其他操作"));
			if (!t.length) throw Error(q("请选择画布节点"));
			let i = r.getSignal(), a = t.map((e) => e.id);
			u.value = !0;
			try {
				return await r.batchHistory(async () => {
					i.throwIfAborted(), e === "duplicate" || e === "group" || e === "ungroup" || e === "mergeGroup" ? (a = e === "duplicate" ? (await j(t, i)).rootIds : e === "group" ? P(t) : e === "mergeGroup" ? L(t) : F(t), e === "group" && n && a[0] && c.updateNodeData(a[0], { label: n }), await ee(a, i)) : kl(c, t, e);
				}), { nodeIds: a };
			} finally {
				u.value = !1;
			}
		}
		async function H(e) {
			if (!(u.value || r.disabled || !c.getSelectedNodes.value.length)) try {
				await V(e, [...c.getSelectedNodes.value]);
			} catch (e) {
				r.getSignal().aborted || Q.error(e instanceof Error ? e.message : q("选区操作失败"));
			}
		}
		return t({
			operate: H,
			applySelection: V,
			startDragCopy: B,
			busy: u
		}), (t, n) => T.value ? (O(), R(f(_t), {
			key: 0,
			ref_key: "toolbar",
			ref: l,
			class: "selectionToolbar nodrag nopan nowheel",
			shadow: "never",
			bodyStyle: { padding: "4px" },
			style: k(E.value),
			onPointerdown: n[11] ||= K(() => {}, ["stop"]),
			onMousedown: n[12] ||= K(() => {}, ["stop"]),
			onClick: n[13] ||= K(() => {}, ["stop"]),
			onDblclick: n[14] ||= K(() => {}, ["stop"]),
			onContextmenu: n[15] ||= K(() => {}, ["stop"]),
			onKeydown: [n[16] ||= K(() => {}, ["stop"]), n[17] ||= G(K((e) => d.value = !1, ["prevent"]), ["esc"])]
		}, {
			default: M(() => [g("div", mg, [
				x.value ? (O(), R(f(bt), {
					key: 0,
					visible: d.value,
					"onUpdate:visible": n[6] ||= (e) => d.value = e,
					trigger: "click",
					placement: "bottom-start",
					width: 274,
					showArrow: !1,
					disabled: u.value || e.disabled
				}, {
					reference: M(() => [i(f(ht), {
						text: "",
						class: "colorButton",
						disabled: u.value || e.disabled,
						title: f(q)("分组背景颜色"),
						"aria-label": f(q)("分组背景颜色")
					}, {
						default: M(() => [g("span", {
							class: "colorPreview",
							style: k({ background: S.value[0]?.value })
						}, null, 4)]),
						_: 1
					}, 8, [
						"disabled",
						"title",
						"aria-label"
					])]),
					default: M(() => [g("div", {
						class: "groupColors nodrag nopan nowheel",
						role: "group",
						"aria-label": f(q)("分组背景颜色"),
						onPointerdown: n[0] ||= K(() => {}, ["stop"]),
						onMousedown: n[1] ||= K(() => {}, ["stop"]),
						onClick: n[2] ||= K(() => {}, ["stop"]),
						onDblclick: n[3] ||= K(() => {}, ["stop"]),
						onKeydown: [n[4] ||= K(() => {}, ["stop"]), n[5] ||= G(K((e) => d.value = !1, ["prevent"]), ["esc"])]
					}, [(O(), y(A, null, b(p, (t) => g("button", {
						key: t.value,
						type: "button",
						class: "colorSwatch",
						style: k({ background: t.value }),
						title: t.label,
						"aria-label": t.label,
						"aria-pressed": S.value.every((e) => e.value === t.value && e.opacity === 25),
						disabled: u.value || e.disabled,
						onClick: (e) => D(t.value)
					}, null, 12, gg)), 64)), i(f(ce), {
						class: "customColor",
						modelValue: C.value,
						showAlpha: "",
						colorFormat: "hex",
						clearable: !1,
						teleported: !1,
						disabled: u.value || e.disabled,
						title: f(q)("自定义颜色和透明度"),
						"aria-label": f(q)("自定义分组颜色和透明度"),
						onChange: D
					}, null, 8, [
						"modelValue",
						"disabled",
						"title",
						"aria-label"
					])], 40, hg)]),
					_: 1
				}, 8, ["visible", "disabled"])) : W("v-if", !0),
				(O(), y(A, null, b(m, (e) => i(f(ht), {
					key: e.mode,
					text: "",
					icon: e.icon,
					disabled: !_.value,
					onClick: (t) => H(e.mode)
				}, {
					default: M(() => [a(N(e.label), 1)]),
					_: 2
				}, 1032, [
					"icon",
					"disabled",
					"onClick"
				])), 64)),
				n[18] ||= g("span", {
					class: "toolbarDivider",
					"aria-hidden": "true"
				}, null, -1),
				i(f(ht), {
					text: "",
					icon: f(Qn),
					disabled: u.value || e.disabled,
					onClick: n[7] ||= (e) => H("duplicate")
				}, {
					default: M(() => [a(N(f(q)("创建副本")), 1)]),
					_: 1
				}, 8, ["icon", "disabled"]),
				i(f(ht), {
					text: "",
					icon: f(Kn),
					disabled: u.value || e.disabled,
					onClick: n[8] ||= (e) => H("group")
				}, {
					default: M(() => [a(N(f(q)("打组")), 1)]),
					_: 1
				}, 8, ["icon", "disabled"]),
				i(f(ht), {
					text: "",
					icon: f(er),
					disabled: u.value || e.disabled || !x.value,
					onClick: n[9] ||= (e) => H("ungroup")
				}, {
					default: M(() => [a(N(f(q)("解组")), 1)]),
					_: 1
				}, 8, ["icon", "disabled"]),
				e.editableGroup ? (O(), R(f(ht), {
					key: 1,
					text: "",
					icon: f($n),
					disabled: u.value || e.disabled,
					onClick: n[10] ||= (e) => o("editGroup")
				}, {
					default: M(() => [a(N(f(q)("剪辑此组")), 1)]),
					_: 1
				}, 8, ["icon", "disabled"])) : W("v-if", !0)
			])]),
			_: 1
		}, 8, ["style"])) : W("v-if", !0);
	}
}), [["__scopeId", "data-v-d7156cb4"]]), vg = { class: "nodeSearch" }, yg = ["aria-label"], bg = [
	"id",
	"aria-selected",
	"onMouseenter",
	"onClick"
], xg = { class: "nodeLabel" }, Sg = { class: "nodeType" }, Cg = {
	key: 0,
	class: "empty"
}, wg = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "nodeSearch",
	props: { disabled: { type: Boolean } },
	setup(e, { expose: t }) {
		let n = e, r = nt(), a = z(!1), o = z(""), c = z(0), l = z(), u = z(), d = w(() => {
			let e = o.value.trim().toLocaleLowerCase();
			return r.getNodes.value.filter((e) => !e.hidden).map((e) => ({
				node: e,
				label: String(e.data.label || e.type || q("未命名节点"))
			})).filter((t) => `${t.label} ${t.node.type} ${t.node.id}`.toLocaleLowerCase().includes(e));
		});
		s(o, () => {
			c.value = 0;
		}), s(c, async (e) => {
			await I(), u.value?.children[e]?.scrollIntoView({ block: "nearest" });
		}), s(() => n.disabled, (e) => {
			e && (a.value = !1);
		});
		function p() {
			n.disabled || (o.value = "", c.value = 0, a.value = !0);
		}
		function m(e) {
			e instanceof KeyboardEvent && !e.isComposing && [
				"ArrowDown",
				"ArrowUp",
				"Enter"
			].includes(e.key) && (e.preventDefault(), e.key === "ArrowDown" ? c.value = Math.min(c.value + 1, d.value.length - 1) : e.key === "ArrowUp" ? c.value = Math.max(c.value - 1, 0) : h(c.value));
		}
		async function h(e) {
			let t = d.value[e]?.node;
			t && !n.disabled && (a.value = !1, r.removeSelectedElements(), r.addSelectedNodes([t]), r.nodesSelectionActive.value = !1, await I(), await r.fitView({
				nodes: [t.id],
				padding: .4,
				maxZoom: 1.4,
				duration: 200
			}));
		}
		return t({ open: p }), (e, t) => {
			let n = rt, r = vt;
			return O(), R(r, {
				modelValue: a.value,
				"onUpdate:modelValue": t[1] ||= (e) => a.value = e,
				title: f(q)("画布节点搜索"),
				width: "min(480px, calc(100vw - 32px))",
				alignCenter: "",
				appendToBody: "",
				onOpened: t[2] ||= (e) => l.value?.focus()
			}, {
				default: M(() => [g("div", vg, [i(n, {
					ref_key: "searchInput",
					ref: l,
					modelValue: o.value,
					"onUpdate:modelValue": t[0] ||= (e) => o.value = e,
					prefixIcon: f(Jt),
					placeholder: f(q)("搜索节点名称或类型"),
					"aria-label": f(q)("搜索画布节点"),
					"aria-controls": "canvasSearchResults",
					"aria-activedescendant": d.value[c.value] ? `canvasSearchResult-${c.value}` : void 0,
					clearable: "",
					onKeydown: m
				}, null, 8, [
					"modelValue",
					"prefixIcon",
					"placeholder",
					"aria-label",
					"aria-activedescendant"
				]), g("div", {
					id: "canvasSearchResults",
					ref_key: "resultList",
					ref: u,
					class: "resultList",
					role: "listbox",
					"aria-label": f(q)("画布节点")
				}, [(O(!0), y(A, null, b(d.value, (e, t) => (O(), y("button", {
					id: `canvasSearchResult-${t}`,
					key: e.node.id,
					class: "nodeResult",
					type: "button",
					role: "option",
					tabindex: "-1",
					"aria-selected": c.value === t,
					onMouseenter: (e) => c.value = t,
					onClick: (e) => h(t)
				}, [g("span", xg, N(e.label), 1), g("span", Sg, N(e.node.type === "canvasGroup" ? f(q)("分组") : e.node.type?.replace(/^remote-/, "")), 1)], 40, bg))), 128)), d.value.length ? W("v-if", !0) : (O(), y("p", Cg, N(f(q)("没有匹配的节点")), 1))], 8, yg)])]),
				_: 1
			}, 8, ["modelValue", "title"]);
		};
	}
}), [["__scopeId", "data-v-8554d495"]]), Tg = ["onClick"], Eg = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "index",
	props: /*@__PURE__*/ e({
		active: {
			type: Boolean,
			default: !0
		},
		settingsVisible: {
			type: Boolean,
			default: !1
		},
		runtimeKey: {},
		initialCanvasId: {},
		activateCanvas: {},
		resolveCanvasContext: {},
		flushCanvases: {}
	}, {
		selectedTool: { default: "move" },
		selectedToolModifiers: {}
	}),
	emits: ["update:selectedTool"],
	setup(e, { expose: n }) {
		let r = e, { project: c } = de(fe()), l = z(), u = z([]), d = z(""), p = z(), m = z(), h = z(), g = z(), _ = z(), v = te({
			canvasGroup: C(Zh),
			"studio-document": C(ri),
			"studio-composition": C(_i),
			"studio-web": C(vi)
		}), D = te({}), A = z([]), P = ne(/* @__PURE__ */ new Map()), F = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new WeakSet(), H = z({}), U = w(() => [
			{
				type: "studio-document",
				label: "海报 / PPT"
			},
			{
				type: "studio-composition",
				label: "创作作品"
			},
			{
				type: "studio-web",
				label: "网页 / UI"
			},
			...A.value
		].filter((e) => !H.value[e.type])), G = z(!0), re = w(() => [...new Set(u.value.map((e) => e.type).filter((e) => [
			"studio-document",
			"studio-composition",
			"studio-web"
		].includes(e || "") || !!e?.startsWith("remote-")))]), ie = 0, ae = z(!1), oe = z(!1), ce = z(!1), ue = z(!1), pe = w(() => Ee(Me.value.canvasShortcuts.zoom).includes("None")), me = w(() => Ee(Me.value.canvasShortcuts.pan).includes("None")), he = o(e, "selectedTool"), ye = w(() => r.active && !r.settingsVisible && (he.value === "hand" || ce.value)), be, Se = /* @__PURE__ */ new Set(), J, we = !1, Te = z(!0), De = z(!1), ke = z(), Ae = z(), Y = nt(r.runtimeKey);
		{
			let e = (e = !1) => {
				let t = c.value?.directory, n = d.value;
				r.active && t && n && window.parent.postMessage({
					type: "deepoperation:agent-video-sources",
					directory: t,
					canvasId: n,
					workflowOnly: e
				}, gn);
			};
			T("notifyAgentVideoSources", e);
			let t = (e) => JSON.stringify(Y.edges.value.filter((t) => t.targetHandle === "agentSources" && Y.findNode(t.target)?.type === "remote-comfyuiWorkflowNode" === e).map((e) => [e.id, Y.findNode(e.source)?.data.outputs?.[e.sourceHandle || ""]?.value?.url]));
			s(() => t(!1), () => e(), { flush: "post" }), s(() => t(!0), () => e(!0), { flush: "post" });
		}
		s(() => [
			r.active,
			d.value,
			c.value?.directory,
			Y.getSelectedNodes.value.slice(0, 100).map((e) => ({
				nodeId: e.id,
				label: e.data?.label || e.id,
				type: e.type,
				versionId: e.type === "remote-comfyuiWorkflowNode" ? e.data.workflowHistoryActiveId ?? e.data.workflowOutputId : e.data.videoHistoryActiveId,
				outputs: Object.entries(e.data.outputs ?? {}).flatMap(([e, t]) => {
					if (!t || typeof t != "object" || !("dataType" in t) || !("value" in t)) return [];
					let { dataType: n, value: r } = t, i = r && typeof r == "object" && "url" in r ? r.url : void 0;
					return (n === "IMAGE" || n === "VIDEO" || n === "AUDIO") && typeof i == "string" && /^(assets|deepoperation)\//.test(i) && i.length <= 1024 ? [{
						id: e,
						dataType: n,
						path: i
					}] : [];
				}).slice(0, 13)
			}))
		], ([e, t, n, r]) => {
			e && t && n && window.parent.postMessage({
				type: "deepoperation:canvas-selection",
				canvasId: t,
				directory: n,
				nodeIds: r.map((e) => e.nodeId),
				mediaOutputs: r
			}, gn);
		}, { flush: "post" });
		let Fe = {
			targets: ne(/* @__PURE__ */ new Map()),
			mounts: /* @__PURE__ */ new Map(),
			states: ne(/* @__PURE__ */ new Map())
		};
		T("workbenchMediaOnly", !0), T("workbenchFrameAnalysis", !0);
		let Le = Il(Y, (e) => !!(r.active && Kt.value && d.value === e.canvasId && c.value?.directory === e.directory)), Re = z(!1), ze = z(""), X = /* @__PURE__ */ new Set();
		j(() => {
			for (let e of X) e();
		}), T("nodeDocument", Fe), j(Cn.observeCanvas(() => r.active && d.value ? {
			nodes: Y.nodes.value,
			edgeCount: Y.edges.value.length
		} : void 0));
		let Ve;
		Y.onNodeDragStart(({ event: e, nodes: t }) => {
			if (Ve = void 0, !r.active || r.settingsVisible) return;
			let n = Me.value.canvasShortcuts, i = Ce(e, n.duplicateOnDrag, Se);
			(i || Ce(e, n.copyOnDrag, Se)) && (Ve = g.value?.startDragCopy(t, i));
		}), Y.onNodeDrag(() => Ve?.update()), Y.onNodeDragStop(({ nodes: e }) => {
			let t = Ve;
			Ve = void 0, t ? t.finish() : ac(Y.getNodes.value, e);
		});
		let Z = el(Y, () => c.value?.directory && d.value ? JSON.stringify([c.value.directory, d.value]) : ""), { canUndo: He, canRedo: Ge } = Z;
		T("batchCanvasHistory", Z.batch), T("studioGroupWorkflows", async () => {
			let e = g.value;
			if (!e) throw Error("画布选区尚未就绪");
			let t = yi(Y.getNodes.value, Y.getEdges.value), n = [];
			if (!t.length) return n;
			let r = At.signal;
			return await Z.batch(async () => {
				await oc(Y, r);
				for (let i of t) {
					r.throwIfAborted();
					let t = i.find((e) => !Y.getEdges.value.some((t) => t.target === e.id && i.some((e) => e.id === t.source))) || i[0], a = await e.applySelection("group", i, "流程 · " + (t.data?.label || "创作流程"));
					n.push(...a.nodeIds);
				}
				await I(), await oc(Y, r);
			}), n;
		});
		let Ke = Pr(), { addNodes: Ye, addEdges: Xe, removeEdges: Ze, findEdge: $e, findNode: et, toObject: tt, viewport: rt, screenToFlowCoordinate: at } = Y, ot = z(), st = z(), $ = te(), ct = te(), lt, ut = w(() => {
			let e = nc(Y.getSelectedNodes.value, Y.getNodes.value);
			return e.length === 1 ? e[0] : void 0;
		}), dt = w(() => ut.value?.type === "canvasGroup" ? ut.value : void 0), ft = w(() => {
			let e = ut.value;
			if (!e || e.type === "canvasGroup") return;
			let t = tl(e).find((e) => e.kind === "VIDEO");
			return t && {
				node: e,
				source: t
			};
		});
		function pt(e, t, n, r, i = [], a = !1, o = !1) {
			let s = c.value?.directory, l = o ? ct : $;
			if ((o ? $ : ct).value?.editorId === e) {
				if (o) throw Error(q("此剪辑组正在编辑，返回画布后将继续自动导出。"));
				Q.info(q("正在后台导出此剪辑组，请完成后打开。"));
				return;
			}
			s && d.value && !l.value && (l.value = {
				editorId: e,
				sessionId: crypto.randomUUID(),
				nodeId: t,
				name: n,
				directory: s,
				canvasId: d.value,
				sources: r,
				edits: i,
				orderedBatch: a
			});
		}
		function mt(e, t = !1) {
			let n = rl(e, Y.getNodes.value), r = e.data.groupEdits, i = Array.isArray(r) ? r.filter((e) => typeof e?.key == "string") : [];
			pt(e.id, e.id, e.data.label || "剪辑组", n, i, Array.isArray(e.data.agentEditSources), t);
		}
		function gt(e) {
			if (!e.orderedBatch || !r.active || e.directory !== c.value?.directory || e.canvasId !== d.value) return;
			let t = Y.findNode(e.editorId);
			if (t?.type !== "canvasGroup") return;
			let n = nl(t.data.agentEditSources);
			if (n?.some((e) => e.kind === "VIDEO")) return n;
		}
		let _t = w(() => {
			let e = $.value;
			if (!e) return !1;
			let t = gt(e);
			return !!t && JSON.stringify(t) !== JSON.stringify(e.sources);
		});
		async function yt(e, t, n) {
			let r = $.value;
			if (r?.sessionId !== e) throw Error(q("剪辑页已切换，请回到原剪辑组。"));
			let i = gt(r), a = JSON.stringify(r.sources);
			for (; t();) {
				if (!i || !n && JSON.stringify(i) === a) throw Error(q("剪辑组已变化，请核对当前素材。"));
				let e = JSON.stringify(i);
				if (await Ln(), !t()) return;
				if ($.value !== r) throw Error(q("剪辑页已切换，请回到原剪辑组。"));
				let o = gt(r);
				if (o && JSON.stringify(o) === e) {
					$.value = {
						...r,
						sessionId: crypto.randomUUID(),
						sources: o
					};
					return;
				}
				i = o;
			}
		}
		function bt(e) {
			$.value?.sessionId === e && ($.value = void 0);
		}
		function xt() {
			window.clearTimeout(lt), ct.value = void 0;
		}
		function St() {
			window.clearTimeout(lt), lt = window.setTimeout(xt, 12e4);
		}
		j(xt), T("openDeliveryGroup", (e) => {
			let t = Y.findNode(e);
			r.active && t?.type === "canvasGroup" && Array.isArray(t.data.agentEditSources) && mt(t);
		}), T("focusDeliverySource", wt);
		function Ct(e, t) {
			let n = /* @__PURE__ */ new Map();
			for (let { originNodeId: e, kind: r } of t) {
				if (!e) continue;
				let t = Y.findNode(e), i = r.toLowerCase();
				t && !t.hidden && t.data.handles?.some((e) => e.type === "source" && e.id === i && e.dataType === r) && n.set(JSON.stringify([t.id, i]), {
					source: t.id,
					sourceHandle: i
				});
			}
			let r = [];
			for (let t of Y.getEdges.value.filter((t) => t.target === e && t.data?.agentDelivery === !0)) {
				let e = JSON.stringify([t.source, t.sourceHandle]);
				t.targetHandle === "deliveryInput" && n.delete(e) || r.push(t.id);
			}
			r.length && Ze(r), n.size && Xe([...n.values()].map((t) => ({
				...t,
				id: crypto.randomUUID(),
				target: e,
				targetHandle: "deliveryInput",
				class: "agentDeliveryEdge",
				data: { agentDelivery: !0 },
				selectable: !1,
				updatable: !1,
				interactionWidth: 0
			})));
		}
		s([
			d,
			() => c.value?.directory,
			() => r.active
		], () => {
			$.value && ot.value?.control("close");
		}), s([d, () => c.value?.directory], xt);
		async function wt(e) {
			await I();
			for (let t = 0; t < 40 && !Y.findNode(e)?.dimensions.width; t++) await new Promise((e) => requestAnimationFrame(() => e()));
			let t = Y.findNode(e);
			if (t?.type === "remote-videoGenerationNode") {
				Y.removeSelectedElements(), Y.addSelectedNodes([t]);
				let e = Y.dimensions.value;
				if (e.width && e.height && t.dimensions.width) {
					let n = Math.min(660, e.width - 32), r = t.dimensions.height + 430, i = Math.min(1, (e.width - 32) / Math.max(n, t.dimensions.width), (e.height - 96) / r);
					return Y.setCenter(t.computedPosition.x + t.dimensions.width / 2, t.computedPosition.y + r / 2, {
						zoom: i,
						duration: 0
					});
				}
			}
			return Y.fitView({
				nodes: [e],
				padding: .18,
				maxZoom: 1.15,
				duration: 0
			});
		}
		function Tt() {
			if (dt.value) Dt();
			else if (ft.value) {
				let { node: e, source: t } = ft.value;
				pt(JSON.stringify(["video", t.key]), e.id, t.name, [t]);
			}
		}
		function Et() {
			return ot.value?.flush();
		}
		function Dt() {
			dt.value && mt(dt.value);
		}
		async function Ot(e) {
			let t = "remote-videoNode", n = !1;
			await Z.batch(async () => {
				e.signal.throwIfAborted();
				let r = [$.value, ct.value].find((t) => t?.sessionId === e.sessionId), i = r && et(r.nodeId);
				if (!r || !i || r.editorId !== e.editorId || c.value?.directory !== e.directory || d.value !== e.canvasId) throw Error(q("画布或剪辑对象已切换。"));
				let a = et(e.id);
				if (a) {
					let n = a.data.freeCutExport;
					if (a.type !== t || n?.editorId !== r.editorId || a.data.outputs?.video?.value?.url !== e.path || n.revision !== e.revision || n.exportRange !== void 0 && n.exportRange !== e.exportRange || JSON.stringify(n.subtitle) !== JSON.stringify(e.subtitle)) throw Error(q("导出节点编号已被使用，请重新导出。"));
					return;
				}
				if (!U.value.some((e) => e.type === t)) throw Error(q("请先启用视频节点插件。"));
				let o = i.computedPosition.x + i.dimensions.width + 64, s = i.computedPosition.y, l = Math.max(450, i.dimensions.width), u = Math.max(300, i.dimensions.height);
				for (let e of [...Y.getNodes.value].sort((e, t) => e.computedPosition.y - t.computedPosition.y)) {
					let { x: t, y: n } = e.computedPosition, { width: r, height: i } = e.dimensions;
					t < o + l && t + r > o && n < s + u && n + i > s && (s = n + i + 40);
				}
				Ye({
					id: e.id,
					type: t,
					position: {
						x: o,
						y: s
					},
					data: {
						label: `${e.sequenceName || r.name} · 成片`,
						freeCutExport: {
							editorId: r.editorId,
							sourceCanvas: e.canvasId,
							revision: e.revision,
							sequenceName: e.sequenceName,
							exportRange: e.exportRange,
							subtitle: e.subtitle,
							exportedAt: Date.now()
						},
						outputs: { video: {
							dataType: "VIDEO",
							value: {
								url: e.path,
								mimeType: "video/mp4"
							}
						} }
					}
				}), n = !0;
			});
			try {
				await Ln();
			} catch (t) {
				throw n && c.value?.directory === e.directory && d.value === e.canvasId && Y.removeNodes(e.id, !0, !1), t;
			}
			/^creative-cut-[a-f0-9-]{36}$/.test(e.editorId) && window.parent.postMessage({
				type: "deepoperation:freecut-exported",
				directory: e.directory,
				canvasId: e.canvasId
			}, gn);
		}
		T("copyNodeToClipboard", async (e) => {
			let t = c.value?.directory;
			if (!t) throw Error(q("请先选择工作目录"));
			await Wn(t, e) || await sl(e, t);
		}), T("retainNodeFiles", !0), T("selectionConnection", te()), T("saveNodeToAssets", je.value?.role === "user" ? void 0 : (e, t) => ke.value?.openSave(e, t));
		let At = new AbortController(), jt = new AbortController(), Mt = te(), Rt = z(!1);
		T("selectNodeAsset", (e, t) => {
			zt();
			let n = et(e), i = c.value?.directory;
			return je.value?.role === "user" || !n || !i || !r.active || !d.value ? Promise.resolve(void 0) : new Promise((e) => {
				let r = new AbortController(), a = AbortSignal.any([
					r.signal,
					At.signal,
					jt.signal
				]);
				Mt.value = {
					target: n,
					targetHandleId: t,
					directory: i,
					sourceId: crypto.randomUUID(),
					controller: r,
					signal: a,
					resolve: e
				}, a.addEventListener("abort", () => {
					Mt.value?.signal === a && zt();
				}, { once: !0 });
			});
		});
		function zt(e) {
			let t = Mt.value;
			Mt.value = void 0, Rt.value = !1, t?.controller.abort(), t?.resolve(e);
		}
		s(() => Mt.value && (!r.active || r.settingsVisible || Mt.value.directory !== c.value?.directory || et(Mt.value.target.id) !== Mt.value.target), (e) => {
			e && zt();
		}), j(() => zt());
		function Bt(e, t, n) {
			let r = t.target;
			if (t.signal.aborted || et(r.id) !== r || !Y.nodesConnectable.value || r.connectable === !1) return;
			let i = n ?? {
				...r,
				id: t.sourceId,
				type: e,
				data: { handles: v.value[e]?.handles },
				connectable: !0
			}, a = n ? Y.getNodes.value : [...Y.getNodes.value, i];
			return i.data.handles?.filter((e) => e.type === "source").map((e) => ({
				source: i.id,
				sourceHandle: e.id,
				target: r.id,
				targetHandle: t.targetHandleId
			})).find((e) => i.connectable !== !1 && mr(e, {
				sourceNode: i,
				targetNode: r,
				nodes: a,
				edges: Y.getEdges.value
			}));
		}
		function Vt(e) {
			let t = Mt.value, { type: n } = It({
				name: e.name,
				type: ""
			});
			return !!t && e.type === "file" && !!n && U.value.some((e) => e.type === n) && !!Bt(n, t);
		}
		async function Ht(e) {
			let t = Mt.value;
			if (t && !Rt.value && Vt(e)) {
				Rt.value = !0;
				try {
					let { data: n } = await _e.get("/api/assets/read", {
						params: { path: e.path },
						responseType: "blob",
						signal: t.signal
					});
					t.signal.throwIfAborted(), await Z.batch(async () => {
						let r, i, a = !1, o = t.target, s = {
							x: o.computedPosition.x - 440,
							y: o.computedPosition.y
						};
						try {
							if ([r] = await kt([new File([n], e.name, { type: n.type })], s, {
								directory: t.directory,
								availableNodes: U.value,
								signal: t.signal,
								flow: Y
							}), !r) return;
							if (i = et(r), await I(), !i || et(r) !== i) throw Error(q("素材节点已移除，请重新选择"));
							await wr(r, Y).emit("save"), t.signal.throwIfAborted();
							let c = Bt(i.type ?? "", t, i);
							if (!c) throw Error(q("当前节点无法引用该素材"));
							let l = i.dimensions.width || 360;
							i.position.x = o.computedPosition.x - l - 80, Xe(c), a = !0, zt({
								source: r,
								sourceHandle: c.sourceHandle
							});
						} finally {
							r && !a && (i && et(r) === i && Y.removeNodes(r, !0), await _n(t.directory).remove(`assets/${r}`, !0).catch((e) => {
								e?.response?.data?.data?.code !== "ENOENT" && Q.error(e?.response?.data?.message || e.message);
							}));
						}
					});
				} catch (e) {
					t.signal.aborted || Q.error(_e.isAxiosError(e) && e.response?.data.message || e.message);
				} finally {
					Mt.value === t && (Rt.value = !1);
				}
			}
		}
		let { createCanvasContext: Ut, getNodeRevision: Wt } = $c({
			availableNodes: U,
			batchCanvas: Z.batch,
			flushSave: Ln,
			async canvasHistory(e) {
				if (!(e === "undo" ? He.value : Ge.value)) throw Error(q("当前没有可恢复的画布操作"));
				return await Z[e](), Ae.value = void 0, { direction: e };
			},
			async groupTimeline(e, t) {
				let { groupId: n, action: r } = e;
				if (r === "closeBackground") return ct.value?.editorId === n && ct.value.sessionId === e.sessionId && xt(), { groupId: n };
				if (r === "inspectTimeline" || r === "readCaptionText" || r === "readFrameSamples" || r === "readMusicBeats" || r === "readStickerAsset" || r === "readClipAssets" || r === "readVideoEditSource" || r === "importVideoEditResult" || r === "importProjectAudio" || r === "previewTimeline" || r === "editTimeline" || r === "prepareExport" || r === "readDeliverySequences" || r === "captureProjectHandoff" || r === "startAgentExport" || r === "agentExportStatus" || r === "prepareCaptions") {
					let t = "background" in e && e.background === !0, i = t ? ct.value : $.value;
					if (i?.editorId !== n || i.sessionId !== e.sessionId) {
						let e = "发消息时的剪辑页已关闭或切换，请在当前剪辑页重新发送。";
						if (r === "editTimeline") return {
							status: "rejected",
							message: e
						};
						throw Error(e);
					}
					let a = t ? st.value : ot.value;
					if (!a) {
						let e = "剪辑面板尚未就绪";
						if (r === "editTimeline") return {
							status: "rejected",
							message: e
						};
						throw Error(e);
					}
					return t && St(), a.timeline(e);
				}
				if (r === "assemble") {
					let r = Y.findNode(n);
					if (r && r.type !== "canvasGroup") throw Error(q("剪辑组编号已被使用"));
					if (e.open && $.value && $.value.editorId !== n) throw Error(q("请先保存并关闭当前剪辑"));
					if (e.open && ct.value?.editorId === n) throw Error(q("正在后台导出此剪辑组，请完成后打开。"));
					let i = e.sources.map((e) => ({
						...e,
						kind: "anchor" in e || "soundtrack" in e || "voiceTrack" in e ? "AUDIO" : "VIDEO"
					}));
					if (new Set(i.map((e) => e.key)).size !== i.length) throw Error(q("剪辑组存在重复的素材编号"));
					let a = new Set(i.filter((e) => e.kind === "VIDEO").map((e) => e.key));
					if (!a.size || i.some((e) => "anchor" in e && e.anchor && !a.has(e.anchor))) throw Error(q("音轨缺少对应的分镜视频"));
					if (i.filter((e) => "soundtrack" in e && e.soundtrack).length > 1) throw Error(q("每个剪辑组只能设置一份配乐"));
					if (i.filter((e) => "voiceTrack" in e && e.voiceTrack).length > 1) throw Error(q("每个剪辑组只能设置一份整片旁白"));
					if (r) JSON.stringify(r.data.agentEditSources) !== JSON.stringify(i) && Y.updateNodeData(n, { agentEditSources: i });
					else {
						let t = Y.getNodes.value.reduce((e, t) => Math.max(e, t.computedPosition.x + (t.dimensions.width || 240)), 0);
						Y.addNodes([{
							id: n,
							type: "canvasGroup",
							position: {
								x: t + 100,
								y: 80
							},
							style: {
								width: "280px",
								height: "150px"
							},
							connectable: !1,
							data: {
								label: e.title,
								agentEditSources: i
							}
						}]);
					}
					if (await I(), t.throwIfAborted(), Ct(n, i), await Ln(), t.throwIfAborted(), e.open && !$.value) {
						let e = Y.findNode(n);
						if (!e) throw Error(q("剪辑组尚未就绪"));
						mt(e);
					}
					return {
						groupId: n,
						count: i.length,
						open: $.value?.editorId === n
					};
				}
				let i = et(n);
				if (i?.type !== "canvasGroup") throw Error(q("请选择剪辑组"));
				if ("background" in e) {
					let r = i.data.agentEditSources, a = {
						sourceChanged: !0,
						message: "原剪辑组的素材已变化，请核对后重新导出。",
						sessionId: ct.value?.editorId === n ? ct.value.sessionId : void 0
					};
					if (!Array.isArray(r) || JSON.stringify(r.map((e) => e.key)) !== JSON.stringify(e.sourceKeys)) return a;
					if (e.sourceFingerprint) {
						let o = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(r.map(({ key: e, path: t, voiceCues: n }) => [
							e,
							t,
							...n ? [n] : []
						]))));
						if (t.throwIfAborted(), Array.from(new Uint8Array(o), (e) => e.toString(16).padStart(2, "0")).join("") !== e.sourceFingerprint || et(n) !== i || i.data.agentEditSources !== r) return a;
					}
					if (ct.value && ct.value.editorId !== n) throw Error(q("正在导出另一个剪辑组，请稍后重试。"));
					if (mt(i, !0), await I(), t.throwIfAborted(), !st.value || ct.value?.editorId !== n) throw Error(q("后台剪辑尚未就绪。"));
					return St(), {
						...st.value.control("read"),
						sessionId: ct.value.sessionId
					};
				}
				if (r === "close" && $.value?.editorId !== n) throw Error(q("剪辑组未打开"));
				if ($.value && $.value.editorId !== n) throw Error(q("请先保存并关闭当前剪辑"));
				if (ct.value?.editorId === n) throw Error(q("正在后台导出此剪辑组，请完成后打开。"));
				if (mt(i), await I(), !ot.value) throw Error(q("剪辑面板尚未就绪"));
				return {
					...ot.value.control(r),
					sessionId: $.value?.sessionId
				};
			},
			async selectionAction({ command: e, nodeIds: t, label: n }) {
				let r = g.value;
				if (!r) throw Error(q("画布选区尚未就绪"));
				let i = [...new Set(t)].map((e) => {
					let t = Y.findNode(e);
					if (!t) throw Error(q("节点不存在：{0}", { 0: e }));
					return t;
				});
				if (e === "ungroup" && i.some((e) => e.type !== "canvasGroup")) throw Error(q("解组需要指定分组"));
				return r.applySelection(e, i, n);
			},
			async reloadPlugin(e, t) {
				let n = new CustomEvent("toonflow:plugin-installed", { detail: {
					type: e,
					name: t
				} });
				V.add(n), window.dispatchEvent(n), e === "node" && await or(t, !0);
			},
			menu() {
				if (!m.value) throw Error(q("画布菜单尚未就绪"));
				return m.value;
			},
			getCanvasBinding: () => ({
				id: d.value,
				signal: At.signal
			}),
			resolveCanvasContext: (e) => r.resolveCanvasContext?.(e)
		});
		function Gt() {
			return d.value || m.value?.initialized ? Ut(d.value, At.signal, jt.signal) : void 0;
		}
		let Kt = w(() => !!d.value && !G.value && !re.value.some((e) => P.has(e)));
		T("canvas", Gt), T("studioFindNode", Y.findNode), T("studioCanvasToolsActive", () => r.active && !$.value && !!d.value), T("canvasActive", () => r.active), T("nodePersistence", () => {
			let e = c.value?.directory, t = d.value;
			if (e && t) return {
				directory: e,
				canvasPath: t,
				async save(n) {
					if (n?.throwIfAborted(), c.value?.directory !== e || d.value !== t) throw Error(q("画布已切换，无法保存节点任务"));
					let r = () => {};
					try {
						let e = Ln();
						await (n ? Promise.race([e, new Promise((e, t) => {
							r = () => t(n.reason), n.addEventListener("abort", r, { once: !0 });
						})]) : e);
					} finally {
						n?.removeEventListener("abort", r);
					}
					if (n?.throwIfAborted(), c.value?.directory !== e || d.value !== t) throw Error(q("画布已切换，无法确认节点任务保存结果"));
				}
			};
		});
		function qt() {
			let e = Y.toObject();
			return {
				canvasId: d.value,
				revision: On(e),
				...e
			};
		}
		async function Jt(e, t) {
			if (!kn(t, qt().revision)) throw Error("REVISION_CONFLICT: 画布已被修改，请重新读取后计算局部修改。");
			let n;
			return await Z.batch(async () => {
				n = await e();
			}), n;
		}
		async function Yt(e, t) {
			return Jt(async () => fc(Y, e, U.value.map((e) => e.type)), t);
		}
		n({
			studioRead: qt,
			studioApply: Yt,
			studioChecked: Jt,
			canvasId: d,
			canvasReady: Kt,
			focusProjectNode: wt,
			getCanvasContext: Gt,
			addNodeAtPointer: pn,
			readDocumentNode: an,
			saveDocumentNode: on,
			mountDocumentNode: tn,
			observeDocumentNode: en,
			prepareCanvasDelete: Xt,
			flushSave: Ln,
			flushGroupEditor: Et,
			cancelSave: zn,
			openNodeSearch: () => _.value?.open(),
			getCanvases: (e) => {
				if (!m.value) throw Error(q("画布菜单尚未就绪"));
				return m.value.getCanvases(e);
			},
			syncCanvasPath: (e, t) => m.value?.syncCanvasPath(e, t),
			getMentionNodes: () => Y.nodes.value,
			findMentionNode: Y.findNode,
			getMentionRevision: () => `${r.runtimeKey}:${Wt()}`,
			getRetainedNodes: Z.getRetainedNodes,
			get canvasListReady() {
				return m.value?.initialized ?? !1;
			},
			get saveBusy() {
				return Tn;
			},
			get loadError() {
				return m.value?.loadError ?? "";
			}
		});
		async function Xt() {
			let e = c.value?.directory, t = d.value, n = [...Y.getNodes.value], r = AbortSignal.any([jt.signal, At.signal]);
			function i() {
				if (r.throwIfAborted(), !e || e !== c.value?.directory || !t || t !== d.value) throw Error(q("工作区或画布已切换，请重新删除"));
			}
			i(), await I(), i();
			for (let e of n) if (Y.findNode(e.id) !== e || (await wr(e.id, Y).emit("delete"), i(), Y.findNode(e.id) !== e)) throw Error(q("画布节点已变化，请重新删除"));
			if (Y.getNodes.value.length !== n.length || n.some((e) => Y.findNode(e.id) !== e)) throw Error(q("画布节点已变化，请重新删除"));
		}
		function $t(e) {
			if (!e || e !== c.value?.directory) throw Error(q("工作目录已切换，请重新打开节点"));
		}
		function en(e, t, n, r) {
			if ($t(e), d.value !== t || !et(n)) throw Error(q("节点不存在，请刷新文件树"));
			let i = s(() => {
				let e = et(n), t = Fe.states.get(n);
				return {
					dirty: !!e && (Re.value || !!t?.dirty),
					error: t?.error || ze.value || e && H.value[e.type] || "",
					deleted: !e
				};
			}, r, {
				immediate: !0,
				flush: "sync"
			}), a = () => {
				i(), X.delete(o);
			}, o = () => {
				r({
					dirty: !1,
					error: "",
					deleted: !0
				}), a();
			};
			return X.add(o), {
				release: a,
				async flushSave() {
					if ($t(e), !et(n)) throw Error(q("节点已删除，请刷新文件树"));
					await Ln();
				}
			};
		}
		async function tn(e, t, n, r) {
			if ($t(e), d.value !== t) throw Error(q("画布已切换，请重新打开节点"));
			await I(), $t(e);
			let i = et(n);
			if (!i) throw Error(q("节点已删除，请刷新文件树"));
			if (H.value[i.type]) throw Error(H.value[i.type]);
			let a = Fe.mounts.get(n);
			if (!a) throw Error(q("当前节点未提供文档视图，请确认节点正常加载并更新节点插件"));
			let o = a(r);
			try {
				if (await I(), $t(e), !r.isConnected || !r.querySelector(".documentNode")) throw Error(q("节点文档视图加载失败，请重新打开节点"));
				return o;
			} catch (e) {
				throw o(), e;
			}
		}
		function nn(e) {
			let t = e.data?.handles;
			return Array.isArray(t) && t.length ? t.filter((e) => e && typeof e.id == "string" && e.type === "source" && (Array.isArray(e.dataType) ? e.dataType.includes("STRING") : e.dataType === "STRING")) : Object.entries(e.data?.outputs ?? {}).flatMap(([e, t]) => t?.dataType === "STRING" ? [{
				id: e,
				label: e
			}] : []);
		}
		async function rn(e, t, n) {
			$t(e);
			let r = _n(e), i = await r.readJson(t);
			if ($t(e), i?.toonflowCanvas !== !0 || !Array.isArray(i.nodes)) throw Error(q("文件不是有效画布"));
			let a = i.nodes.find((e) => e && e.id === n);
			if (!a) throw Error(q("节点已删除，请刷新文件树"));
			if (a.data !== void 0 && (!a.data || typeof a.data != "object" || Array.isArray(a.data))) throw Error(q("节点数据无效"));
			let o = d.value === t ? et(n) : void 0;
			if (d.value === t && !o) throw Error(q("节点已删除，请刷新文件树"));
			let s = a.data?.textPath;
			if (s !== void 0 && (typeof s != "string" || !s.trim() || /^(?:[a-z][a-z\d+.-]*:|[\\/])/i.test(s) || s.includes("\0") || s.split(/[\\/]/).includes(".."))) throw Error(q("文本文件路径必须位于工作区内"));
			return {
				files: r,
				canvas: i,
				node: a,
				liveNode: o,
				textPath: s
			};
		}
		async function an(e, t, n) {
			$t(e), await Ln();
			let { files: r, node: i, liveNode: a, textPath: o } = await rn(e, t, n), s = a ?? i, c = nn(s), l = o === void 0 ? void 0 : await r.readText(o);
			return $t(e), {
				label: typeof s.data?.label == "string" ? s.data.label : n,
				outputs: c.map((e) => {
					let t = s.data?.outputs?.[e.id];
					return {
						id: e.id,
						label: e.label || e.id,
						text: t?.dataType === "STRING" && typeof t.value == "string" ? t.value : l ?? ""
					};
				})
			};
		}
		async function on(e, t, n, r, i, a) {
			$t(e), await Ln(async () => {
				let { files: o, canvas: s, node: c, liveNode: l, textPath: u } = await rn(e, t, n);
				if (!nn(l ?? c).some((e) => e.id === r)) throw Error(q("文本输出已删除，请重新打开节点"));
				if (a !== void 0) {
					let e = (l ?? c).data?.outputs?.[r];
					if ((e?.dataType === "STRING" && typeof e.value == "string" ? e.value : u === void 0 ? "" : await o.readText(u)) !== a) throw Error(q("文档内容已变化，请重新读取后编辑"));
				}
				if (l?.type === "remote-textNode") {
					await Ke().call({
						nodeId: n,
						name: "node:setText",
						args: { text: i }
					}, At.signal), $t(e);
					return;
				}
				if (l && d.value === t && et(n) === l) {
					let e = l.data.outputs?.[r];
					e?.dataType === "STRING" ? e.value = i : u === void 0 && ((l.data.outputs ??= {})[r] = {
						dataType: "STRING",
						value: i
					});
				}
				if (m.value?.syncDocumentNode(t, n, r, i, u === void 0), u !== void 0) await o.write(u, i);
				else {
					let e = c.data ??= {}, n = e.outputs?.[r];
					n?.dataType === "STRING" ? n.value = i : (e.outputs ??= {})[r] = {
						dataType: "STRING",
						value: i
					}, await o.writeJson(t, s);
				}
				$t(e);
			});
		}
		function sn({ event: e, edge: t }) {
			e instanceof MouseEvent && t.data?.agentDelivery !== !0 && (e.stopPropagation(), Ae.value = {
				id: t.id,
				x: e.clientX,
				y: e.clientY
			});
		}
		function cn(e) {
			if (r.active && !r.settingsVisible && d.value && c.value?.directory && Ft(e) && e.target instanceof Element && e.target.closest(".vue-flow__pane")) return e.preventDefault(), e.dataTransfer.dropEffect = "copy", !0;
		}
		async function ln(e) {
			let t = c.value?.directory;
			if (t && cn(e)) try {
				await Z.batch(() => Pt(e, {
					directory: t,
					availableNodes: U.value,
					signal: At.signal,
					flow: Y
				}));
			} catch (e) {
				Q.error(e instanceof Error ? e.message : q("文件导入失败"));
			}
		}
		function un(e) {
			let t = c.value?.directory;
			if (!r.active || r.settingsVisible || !d.value || !t) return;
			let n = {
				directory: t,
				availableNodes: U.value,
				signal: At.signal,
				flow: Y
			}, i = document.createElement("input");
			i.type = "file", i.multiple = !0, i.onchange = async () => {
				let t = Array.from(i.files ?? []);
				if (t.length && !n.signal.aborted) try {
					await Z.batch(async () => {
						await kt(t, e, n);
					});
				} catch (e) {
					Q.error(e instanceof Error ? e.message : q("文件导入失败"));
				}
			}, i.click();
		}
		function dn(e) {
			e.target instanceof Element && e.target.classList.contains("vue-flow__pane") && p.value?.openMenu(e, !0);
		}
		function fn(e) {
			if (!r.active || r.settingsVisible || !c.value?.directory || !Kt.value || Y.getNodes.value.length) return;
			let t = l.value?.getBoundingClientRect();
			if (!t) return;
			let n = at({
				x: t.left + t.width / 2,
				y: t.top + t.height / 2
			});
			p.value?.addNode(e, {
				x: n.x - 200,
				y: n.y - 160
			});
		}
		function pn() {
			if (!r.active || r.settingsVisible || !c.value?.directory || !Kt.value) return;
			let e = l.value?.getBoundingClientRect();
			if (!e) return;
			let t = be ?? {
				x: e.left + e.width / 2,
				y: e.top + e.height / 2
			};
			p.value?.openMenu(new MouseEvent("contextmenu", {
				clientX: t.x,
				clientY: t.y
			}), !0);
		}
		async function hn(e) {
			try {
				await Z[e](), Ae.value = void 0;
			} catch (e) {
				Q.error(_e.isAxiosError(e) ? e.response?.data.message || q("恢复画布失败") : e instanceof Error ? e.message : q("恢复画布失败"));
			}
		}
		let vn = Promise.resolve(), yn = Promise.resolve(), wn, Tn = !1, En = !1, Dn = !1, An = 0, jn = it((e, t) => {
			let n = tt(), r = An;
			vn = vn.then(async () => {
				try {
					await _n(e).writeJson(t, {
						toonflowCanvas: !0,
						nodes: n.nodes,
						edges: n.edges,
						viewport: n.viewport
					}), wn = void 0, ze.value = "", r === An && (Re.value = !1);
				} catch (e) {
					wn = e, ze.value = _e.isAxiosError(e) ? e.response?.data.message || e.message : e instanceof Error ? e.message : q("画布保存失败"), Q.error(_e.isAxiosError(e) ? e.response?.data.message || q("画布保存失败") : e instanceof Error ? e.message : q("画布保存失败"));
				}
			});
		}, 500);
		function Mn() {
			if (En) return;
			if (Re.value = !0, An++, Tn) {
				Dn = !0;
				return;
			}
			let e = c.value?.directory;
			e && d.value && jn(e, d.value);
		}
		function Nn() {
			Mn(), Z.record();
		}
		let Pn = /* @__PURE__ */ new Map(), Fn = /* @__PURE__ */ new Set([
			"data",
			"computedPosition",
			"handleBounds",
			"selected",
			"dimensions",
			"isParent",
			"resizing",
			"dragging",
			"events"
		]), In = /* @__PURE__ */ new Set([
			"data",
			"selected",
			"sourceNode",
			"targetNode",
			"sourceX",
			"sourceY",
			"targetX",
			"targetY",
			"events"
		]);
		s(() => [...Y.nodes.value, ...Y.edges.value], (e) => {
			let t = new Set(e);
			for (let [e, n] of Pn) t.has(e) || (n(), Pn.delete(e));
			for (let t of e) {
				if (Pn.has(t)) continue;
				let e = Ue(t) ? Fn : In, n = s(() => Object.keys(t).filter((t) => !e.has(t)).map((e) => Reflect.get(t, e)), Nn, {
					deep: !0,
					flush: "post"
				}), r = s(() => t.data, Mn, {
					deep: !0,
					flush: "post"
				}), i = Ue(t) ? s(() => t.data?.label, () => Z.record(), { flush: "post" }) : () => {}, a = () => {};
				if (Ue(t)) {
					let e = w(() => {
						let e = [], n = /* @__PURE__ */ new Set([t.id]), r = et(t.parentNode);
						for (; r && !n.has(r.id);) n.add(r.id), e.push(r), r = et(r.parentNode);
						return e;
					}), n = !1;
					a = s([
						() => t.dimensions.width,
						() => t.dimensions.height,
						() => [t, ...e.value].some((e) => e.dragging || e.resizing)
					], ([t, r, i], [a, o]) => {
						if (n ||= t !== a || r !== o, !n || i) return;
						n = !1;
						let s = new Set(e.value.filter((e) => e.type === "canvasGroup"));
						s.size && ic(Y.getNodes.value, s);
					}, { flush: "post" });
				}
				Pn.set(t, () => {
					n(), r(), i(), a();
				});
			}
			Nn();
		}, {
			immediate: !0,
			flush: "post"
		}), j(() => Pn.forEach((e) => e())), s(() => [
			rt.value.x,
			rt.value.y,
			rt.value.zoom
		], Mn, { flush: "post" }), s([() => c.value?.directory, d], ([e, t], [n, r]) => {
			e !== n && (jt.abort(Error(q("工作区已切换，本轮画布操作已停止"))), jt = new AbortController()), Ae.value = void 0, Ve = void 0, be = void 0, tr(), (e !== n || !t || !r) && (At.abort(Error(q("画布已重新加载，本次画布调用已停止"))), At = new AbortController()), Tn || jn.flush();
		}, { flush: "sync" }), s(() => r.active, (e) => {
			e || (De.value = !1), Ae.value = void 0, Ve = void 0, be = void 0, tr();
		}, { flush: "sync" });
		function Ln(e) {
			let t = yn.then(() => Rn(e)).then(() => {
				ze.value = "";
			}, (e) => {
				throw ze.value = _e.isAxiosError(e) ? e.response?.data.message || e.message : e instanceof Error ? e.message : q("画布保存失败"), e;
			});
			return yn = t.catch(() => {}), t;
		}
		async function Rn(e) {
			if (En || (await Promise.all(Y.getNodes.value.map((e) => wr(e.id, Y).emit("save"))), await I(), En)) throw Error(q("画布保存已取消"));
			wn && c.value?.directory && d.value && jn(c.value.directory, d.value), e && (Tn = !0);
			try {
				let t;
				do {
					if (En) throw Error(q("画布保存已取消"));
					if (t = An, Dn && c.value?.directory && d.value && (jn(c.value.directory, d.value), Dn = !1), jn.flush(), await vn, wn) throw wn;
					await Promise.all(Y.getNodes.value.map((e) => wr(e.id, Y).emit("save"))), await I();
				} while (t !== An);
				if (En) throw Error(q("画布保存已取消"));
				await e?.();
			} finally {
				e && !En && (Tn = !1, Dn && c.value?.directory && d.value && jn(c.value.directory, d.value), Dn = !1);
			}
		}
		function zn() {
			En = !0, Tn = !0, Dn = !1, jn.cancel();
		}
		function Bn(e) {
			let t = e.target;
			return r.active && !e.defaultPrevented && !r.settingsVisible && !!d.value && !!c.value?.directory && t instanceof Element && !t.closest("input, textarea, select, button, [contenteditable]:not([contenteditable='false']), [role='textbox'], [role='slider'], [role='dialog'], #agentPanel") && (t === document.body || t === document.documentElement || l.value?.contains(t));
		}
		function Vn(e) {
			Bn(e) && (e.type !== "beforecopy" || Y.getSelectedNodes.value.length && !window.getSelection()?.toString()) && e.preventDefault();
		}
		function Hn(e) {
			Bn(e) && Y.getSelectedNodes.value.length && !window.getSelection()?.toString() && (e.preventDefault(), Gn());
		}
		function Un(e) {
			for (let t of Object.values(e?.outputs ?? {})) if (t?.dataType === "IMAGE" && t.value && typeof t.value == "object" && typeof t.value.url == "string" && t.value.url) return t.value;
		}
		async function Wn(e, t) {
			let n = Un(t.data);
			if (!n) return !1;
			let r = await _n(e).read(n.url);
			return await xn(new Blob([r], { type: n.mimeType || "image/png" })), !0;
		}
		async function Gn() {
			if (we || !c.value?.directory) return;
			let e = rc(Y.getSelectedNodes.value, Y.getNodes.value);
			if (!e.length) return;
			let t = c.value.directory, n = At.signal;
			we = !0;
			try {
				if (e.length === 1 && await Wn(t, { data: e[0].data ?? {} })) {
					Q.success(q("已复制图片"));
					return;
				}
				let r = new Set(e.map((e) => e.id)), i = tt(), a = new Map(i.nodes.map((e) => [e.id, e])), o = await Promise.all(e.map(async (e) => {
					let t = await wr(e.id, Y).emit("copy"), n = a.get(e.id), i = r.has(n.parentNode ?? "") ? n.parentNode : void 0;
					return {
						...n,
						data: {
							...n.data,
							...t
						},
						parentNode: i,
						...n.parentNode && !i ? {
							extent: void 0,
							expandParent: !1
						} : {},
						position: i ? { ...n.position } : {
							x: e.computedPosition.x,
							y: e.computedPosition.y
						}
					};
				}));
				if (n.throwIfAborted(), e.some((e) => et(e.id) !== e)) throw Error(q("节点已变化，请重新复制"));
				await cl(o, i.edges.filter((e) => r.has(e.source) && r.has(e.target)), t);
			} catch (e) {
				n.aborted || Q.error(e instanceof Error ? e.message : q("节点复制失败"));
			} finally {
				we = !1;
			}
		}
		async function Kn(e) {
			if (!Bn(e)) return;
			let t = e.clipboardData?.getData("text/plain") ?? "";
			if (il.test(t)) {
				e.preventDefault(), await Jn(t);
				return;
			}
			let n = At.signal, r = Nt(e);
			if ((r.length || t.trim()) && e.preventDefault(), !r.length && Ie.isDesktop && (r = await Sn().catch(() => [])), n.aborted || (!r.length && t.trim() && (r = [new File([t], "粘贴文本.txt", { type: "text/plain" })]), !r.length)) return;
			e.preventDefault();
			let i = qn();
			i && await Yn(r, i);
		}
		function qn() {
			let e = l.value?.getBoundingClientRect();
			if (!e) return;
			let t = be && be.x >= e.left && be.x <= e.right && be.y >= e.top && be.y <= e.bottom ? be : {
				x: e.left + e.width / 2,
				y: e.top + e.height / 2
			};
			return at(t);
		}
		async function Jn(e) {
			let t = qn();
			t && await Xn(t, e);
		}
		async function Yn(e, t) {
			let n = c.value?.directory;
			if (!n) return !1;
			let r = At.signal;
			try {
				return await Z.batch(async () => {
					await kt(e, t, {
						directory: n,
						availableNodes: U.value,
						signal: r,
						flow: Y
					});
				}), !0;
			} catch (e) {
				return r.aborted || Q.error(e instanceof Error ? e.message : q("剪贴板内容导入失败")), !1;
			}
		}
		async function Xn(e, t) {
			if (!r.active || !d.value || !c.value?.directory) return !1;
			let n = At.signal;
			try {
				let r = c.value.directory, i = t ?? await bn(), a = await ll(i, r);
				if (n.aborted) return !1;
				if (a) {
					for (let e of a.nodes) Pl(e);
					if (a.nodes.some((e) => e.type !== "canvasGroup" && !U.value.some((t) => t.type === e.type))) throw Error(q("请先安装并启用对应的节点插件"));
					let t = new Map(a.nodes.map((e) => [e.id, crypto.randomUUID()]));
					for (let e of a.nodes) ul(e, t);
					let r = a.nodes.filter((e) => !e.parentNode), i = Math.min(...r.map((e) => e.position.x)), o = Math.min(...r.map((e) => e.position.y));
					return await Z.batch(async () => {
						Y.removeSelectedElements(), Ye(a.nodes.map((n) => ({
							...n,
							id: t.get(n.id),
							parentNode: t.get(n.parentNode ?? ""),
							selected: !0,
							position: n.parentNode ? n.position : {
								x: e.x + n.position.x - i,
								y: e.y + n.position.y - o
							}
						}))), await I(), !n.aborted && Xe(a.edges.map((e) => ({
							...e,
							id: crypto.randomUUID(),
							source: t.get(e.source),
							target: t.get(e.target)
						})));
					}), !0;
				}
				let o = await Sn().catch((e) => {
					if (i.trim()) return [];
					throw e;
				});
				if (n.aborted) return !1;
				if (!o.length && i.trim() && o.push(new File([i], "粘贴文本.txt", { type: "text/plain" })), !o.length) throw Error(q("剪贴板中没有可粘贴的节点、文本、图片、视频或音频"));
				return await Yn(o, e);
			} catch (e) {
				let t = Me.value.canvasShortcuts.paste, r = Ee(t).some((e) => /^(Ctrl|Meta)\+KeyV$/.test(e)) ? ge`无法读取剪贴板，请在画布上按 ${ve(t)} 粘贴` : q("无法读取剪贴板，请允许浏览器访问剪贴板");
				return n.aborted || Q.error(e instanceof DOMException && e.name === "NotAllowedError" ? r : e instanceof Error ? e.message : q("剪贴板内容粘贴失败")), !1;
			}
		}
		function Zn(e) {
			if (e.type === "gestureend" && (J = void 0), !r.active || r.settingsVisible || document.fullscreenElement || Y.userSelectionActive.value || !(e.target instanceof Element) || !e.target.closest(".vue-flow__pane, .vue-flow__node, .vue-flow__edge, .vue-flow__nodesselection")) return;
			let t, n = be;
			if ("scale" in e) {
				if (!Number.isFinite(e.scale) || e.scale <= 0) return;
				t = e.type === "gesturechange" && J !== void 0 ? e.scale / J : 1, J = e.type === "gestureend" ? void 0 : e.scale;
			} else {
				let r = e.ctrlKey && !Se.has("ControlLeft") && !Se.has("ControlRight");
				if (pe.value && !r && !oe.value && e.target.closest(".nowheel, input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='slider']")) return;
				if (!r && !Ce(e, Me.value.canvasShortcuts.zoom, Se)) {
					if (!e.ctrlKey) return;
					t = 1;
				} else t = r && J !== void 0 ? 1 : r ? 2 ** (-e.deltaY * .02) : 2 ** (-e.deltaY * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002));
				n = {
					x: e.clientX,
					y: e.clientY
				};
			}
			let i = Y.d3Zoom.value, a = Y.d3Selection.value;
			if (!i || !a || (e.preventDefault(), e.stopPropagation(), t === 1)) return;
			let o = a.node()?.getBoundingClientRect();
			o && (n ??= {
				x: o.left + o.width / 2,
				y: o.top + o.height / 2
			}, a.call(i.scaleBy, t, [n.x - o.left, n.y - o.top], e));
		}
		function Qn(e) {
			e.button === 1 && e.preventDefault();
		}
		function $n(e) {
			e.type === "pointerdown" && e.target instanceof Element && e.target.closest(".vue-flow__nodesselection-rect") || (Y.multiSelectionActive.value = r.active && !r.settingsVisible && !ye.value && Ce(e, Me.value.canvasShortcuts.multiSelection, Se));
		}
		function er(e) {
			if (e.type === "keydown" ? Se.add(e.code) : Se.delete(e.code), !r.active || r.settingsVisible || $.value) return tr();
			let t = e.target, n = Me.value.canvasShortcuts, i = t instanceof Element && !t.closest("[role='dialog'], #agentPanel") && (t === document.body || t === document.documentElement || l.value?.contains(t));
			oe.value = !e.isComposing && Ce(e, Ee(n.zoom).filter((e) => e !== "None").join(" / "), Se), ue.value = !e.isComposing && Ce(e, n.selection, Se), !ue.value && !Y.userSelectionActive.value && (Y.userSelectionRect.value = null);
			let a = !(t instanceof Element) || !!t.closest("input, textarea, select, button, [contenteditable]:not([contenteditable='false']), [role='textbox'], [role='slider']");
			if (ce.value = !!i && !a && !e.isComposing && Ce(e, Ee(n.pan).filter((e) => e !== "None").join(" / "), Se), $n(e), e.type === "keyup" || e.defaultPrevented || e.isComposing || !i || a) return;
			let o = [
				"group",
				"mergeGroup",
				"ungroup",
				"addNode",
				"moveTool",
				"handTool",
				"arrange",
				"search",
				"delete",
				"copy",
				"paste",
				"undo",
				"redo",
				"zoomIn",
				"zoomOut",
				"fitView"
			].find((t) => Ne(e, n[t]));
			if (!o) {
				let t = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.code === "KeyV" || e.code === "KeyC" && Y.getSelectedNodes.value.length && !window.getSelection()?.toString());
				(ce.value || t) && e.preventDefault();
				return;
			}
			if (d.value && c.value?.directory && (o !== "copy" || Y.getSelectedNodes.value.length && !window.getSelection()?.toString()) && (Ie.isDesktop || o !== "paste" || e.code !== "KeyV" || !e.ctrlKey && !e.metaKey || e.altKey || e.shiftKey) && (e.preventDefault(), !e.repeat)) {
				if (o === "delete") {
					let e = [...Y.getSelectedNodes.value], t = p.value;
					if (!t || !e.some((e) => e.deletable !== !1)) return;
					Z.batch(() => t.deleteSelection(e)).catch((e) => {
						Q.error(e instanceof Error ? e.message : q("节点删除失败"));
					});
					return;
				}
				o === "copy" ? Gn() : o === "paste" ? Jn() : o === "undo" || o === "redo" ? hn(o) : o === "group" || o === "mergeGroup" || o === "ungroup" ? g.value?.operate(o) : o === "addNode" ? pn() : o === "moveTool" || o === "handTool" ? he.value = o === "handTool" ? "hand" : "move" : o === "arrange" ? h.value?.arrangeNodes() : o === "search" ? _.value?.open() : Y[o]();
			}
		}
		function tr() {
			Se.clear(), J = void 0, oe.value = !1, ce.value = !1, ue.value = Ee(Me.value.canvasShortcuts.selection).includes("None"), Y.multiSelectionActive.value = !1, Y.userSelectionActive.value || (Y.userSelectionRect.value = null);
		}
		s([
			() => r.active,
			() => r.settingsVisible,
			() => Me.value.canvasShortcuts
		], tr, {
			deep: !0,
			flush: "sync",
			immediate: !0
		});
		function nr(e) {
			e.detail.type === "node" && !V.has(e) && or(e.detail.name);
		}
		let rr = () => {
			or();
		};
		x(() => {
			window.addEventListener("keydown", er, !0), window.addEventListener("keyup", er, !0), window.addEventListener("blur", tr), window.addEventListener("toonflow:plugin-installed", nr), window.addEventListener("toonflow:node-config-updated", rr), document.addEventListener("paste", Kn), document.addEventListener("copy", Hn), document.addEventListener("beforecopy", Vn), document.addEventListener("beforepaste", Vn), or();
		}), E(() => {
			window.removeEventListener("keydown", er, !0), window.removeEventListener("keyup", er, !0), window.removeEventListener("blur", tr), window.removeEventListener("toonflow:plugin-installed", nr), window.removeEventListener("toonflow:node-config-updated", rr), document.removeEventListener("paste", Kn), document.removeEventListener("copy", Hn), document.removeEventListener("beforecopy", Vn), document.removeEventListener("beforepaste", Vn), jt.abort(Error(q("工作区已关闭"))), At.abort(Error(q("画布已关闭"))), jn.flush(), ie++;
		});
		let ir = window;
		ir.toonflowNodeHost = {
			vue: se,
			vueFlow: Be,
			elementPlus: le,
			three: Zt,
			modelIcons: mn,
			ai: {
				runAgentLoop: xe,
				createAssistantMessageEventStream: Pe
			}
		}, T("nodeConfig", (e) => D.value[e] ?? {}), T("workspaceFiles", () => {
			let e = c.value?.directory;
			if (!e) throw Error(q("请先选择工作目录"));
			return _n(e);
		}), T("workspaceDirectory", () => {
			let e = c.value?.directory;
			if (!e) throw Error(q("请先选择工作目录"));
			return e;
		}), T("reloadRemoteNode", (e) => {
			let t = e.replace(/^remote-/, "");
			if (!e.startsWith("remote-") || !/^[a-z][a-zA-Z0-9]*$/.test(t)) throw Error(q("节点类型无效"));
			return ar(t, `/api/nodes/files?name=${t}`, !0);
		});
		async function ar(e, t, n = !1) {
			let r = `remote-${e}`, i = At.signal, a = P.get(r);
			if (a) {
				if (!n) return a;
				await a.catch(() => {});
			}
			if (!n && v.value[r] && !H.value[r]) return;
			if (n) {
				i.throwIfAborted();
				let e;
				do
					e = An, await Promise.all(Y.getNodes.value.filter((e) => e.type === r).map((e) => wr(e.id, Y).emit("save", "reload"))), await I(), i.throwIfAborted();
				while (e !== An);
				let t = P.get(r);
				if (t) return t;
			}
			delete H.value[r];
			let o = Qt(e, t, n).then((e) => {
				v.value = {
					...v.value,
					[r]: C(e)
				};
			}).catch((e) => {
				throw H.value[r] = e instanceof Error ? e.message : String(e), e;
			}).finally(() => P.delete(r));
			return P.set(r, o), o;
		}
		s([
			re,
			A,
			Mt
		], ([e, t, n]) => {
			let r = new Set(e);
			if (n) for (let e of [
				"image",
				"audio",
				"video",
				"text"
			]) r.add("remote-" + e + "Node");
			for (let { type: e } of t) {
				if (!r.has(e) || v.value[e] || P.has(e) || H.value[e]) continue;
				let t = e.slice(7);
				ar(t, "/api/nodes/files?name=" + t).catch(() => {});
			}
		}, { flush: "pre" });
		async function or(e, t = !1) {
			e && F.add(e);
			let n = ++ie, r = At.signal;
			G.value = !0;
			try {
				let { data: i } = await _e.get("/api/nodes/get", { headers: {
					"Cache-Control": "no-cache",
					"x-toonflow-workspace": "1"
				} });
				if (n !== ie) {
					if (t) throw Error(q("画布正在加载或编辑，请稍后重试"));
					return;
				}
				if (i.code !== 200 || !Array.isArray(i.data)) throw Error(q("节点列表格式错误"));
				let a = i.data.filter((e) => !e || typeof e.name != "string" || !/^[a-z][a-zA-Z0-9]*$/.test(e.name) || e.url !== `/api/nodes/files?name=${e.name}` ? (console.error("节点地址无效", e), !1) : !0);
				D.value = Object.fromEntries(a.map((e) => [`remote-${e.name}`, e.config ?? {}]));
				let o = a.filter((e) => e.enabled !== !1 && !0);
				if (A.value = o.map((e) => ({
					type: `remote-${e.name}`,
					label: e.displayName
				})).sort((e, t) => e.type.localeCompare(t.type)), t && !o.some((t) => t.name === e)) throw Error(q("节点类型未启用或尚未加载，请先查询 getCanvas"));
				let s = new Set(F);
				if (F.clear(), await Promise.all(o.filter((e) => s.has(e.name)).map(async (n) => {
					let i = `remote-${n.name}`;
					try {
						if (v.value[i] && !H.value[i] && !s.has(n.name)) return;
						await ar(n.name, n.url, s.has(n.name));
					} catch (a) {
						if (t && n.name === e) throw a;
						console.error("加载远端节点失败", n, a), v.value[i] && !H.value[i] && s.has(n.name) && !r.aborted && Q.warning({
							message: q("{0}已安装，但当前节点无法刷新。请等待任务结束后，点击节点右上角的刷新按钮。", { 0: n.displayName }),
							grouping: !0
						});
					}
				})), t && !U.value.some((t) => t.type === `remote-${e}`)) throw Error(q("远程节点未加载，请确认插件已安装并启用"));
			} catch (e) {
				if (t) throw e;
				n === ie && console.error("获取远端节点列表失败", e);
			} finally {
				n === ie && (G.value = !1);
			}
		}
		let sr = C({
			type: "simplebezier",
			animated: !1,
			class: ({ sourceNode: e, targetNode: t }) => !e.selected && !e.dragging && !t.selected && !t.dragging ? e.data.projectCard?.action === "materials" && t.type === "remote-videoGenerationNode" && t.data.other?.itemId ? "projectBriefEdge" : "" : [
				"edgeNodeActive",
				Me.value.canvasEdgeColorMode !== "none" && "edgeActive",
				Me.value.canvasEdgeAnimationEnabled && "animated"
			].filter(Boolean).join(" "),
			focusable: !1,
			selectable: !1,
			updatable: !1,
			interactionWidth: 40
		});
		return (n, r) => {
			let o = vt;
			return O(), y("div", {
				ref_key: "canvasElement",
				ref: l,
				class: t(["canvas", {
					canvasUnselected: !d.value,
					edgesHidden: !Te.value,
					handMode: ye.value,
					multiSelectionMode: f(Y).multiSelectionActive.value,
					compositingEnabled: f(Me).canvasCompositingEnabled
				}]),
				style: k({ "--canvasEdgeColor": f(Me).canvasEdgeColorMode === "custom" ? f(Me).canvasEdgeColor : "var(--el-color-primary)" }),
				onDblclick: dn,
				onWheelCapture: Zn,
				onGesturestartCapture: Zn,
				onGesturechangeCapture: Zn,
				onGestureendCapture: Zn,
				onPointerdownCapture: $n,
				onClickCapture: $n,
				onAuxclickCapture: Qn,
				onPointermove: r[18] ||= (e) => {
					ee(be) ? be.value = {
						x: e.clientX,
						y: e.clientY
					} : be = {
						x: e.clientX,
						y: e.clientY
					}, e.buttons || $n(e);
				},
				onPointerleave: r[19] ||= (e) => ee(be) ? be.value = void 0 : be = void 0,
				onDragover: cn,
				onDrop: ln
			}, [
				i(f(Je), {
					class: "canvasFlow",
					inert: !!$.value,
					id: e.runtimeKey,
					"only-render-visible-elements": !1,
					"nodes-draggable": !0,
					"node-types": v.value,
					"snap-to-grid": ae.value,
					"snap-grid": [16, 16],
					"min-zoom": .2,
					"max-zoom": 8,
					"nodes-connectable": !0,
					"connection-mode": f(Qe).Strict,
					"nodes-focusable": !1,
					"edges-focusable": !1,
					"edges-updatable": !1,
					"elevate-nodes-on-select": !0,
					"elevate-edges-on-select": !1,
					"disable-keyboard-a11y": !0,
					selectNodesOnDrag: !1,
					"auto-pan-on-node-drag": !1,
					"auto-pan-on-connect": !1,
					"zoom-on-double-click": !1,
					zoomOnScroll: !1,
					zoomOnPinch: e.active && !e.settingsVisible,
					panOnScroll: e.active && !e.settingsVisible && !pe.value,
					panOnScrollSpeed: 1,
					panOnDrag: ye.value || f(Oe) ? !0 : me.value ? [0, 1] : [1],
					panOnScrollMode: f(qe).Free,
					"delete-key-code": null,
					selectionKeyCode: e.active && !e.settingsVisible && !ye.value && !f(Oe) && ue.value,
					selectionMode: f(We).Partial,
					"multi-selection-key-code": null,
					zoomActivationKeyCode: oe.value ? !0 : null,
					"pan-activation-key-code": null,
					modelValue: u.value,
					"onUpdate:modelValue": r[12] ||= (e) => u.value = e,
					onConnect: f(Xe),
					onEdgeClick: sn,
					onPaneClick: r[13] ||= (e) => Ae.value = void 0,
					onMoveStart: r[14] ||= (e) => Ae.value = void 0,
					"default-edge-options": f(sr)
				}, B({
					default: M(() => [
						d.value ? (O(), R(f(xc), {
							key: 0,
							gap: 20,
							size: 1.2,
							patternColor: "color-mix(in srgb, var(--el-text-color-secondary) 24%, transparent)"
						})) : W("v-if", !0),
						!d.value && (!f(!0) || n.canvasListReady) ? (O(), y("div", {
							key: 1,
							class: "canvasOverlay",
							role: "status",
							onContextmenu: r[0] ||= K(() => {}, ["prevent"]),
							onDragover: r[1] ||= K(() => {}, ["prevent"]),
							onDrop: r[2] ||= K(() => {}, ["prevent"])
						}, N(f(q)("从左上角打开一个画布，就可以开始创作啦")), 33)) : W("v-if", !0),
						e.active && !e.settingsVisible && f(c)?.directory && Kt.value && !f(Y).getNodes.value.length ? (O(), R(zh, {
							key: 2,
							availableNodes: U.value,
							onCreate: fn
						}, null, 8, ["availableNodes"])) : W("v-if", !0),
						e.active && !e.settingsVisible && f(c)?.directory && Kt.value ? (O(), R(Vh, { key: d.value })) : W("v-if", !0),
						i(Gl, {
							ref_key: "canvasMenuRef",
							ref: m,
							canvasId: d.value,
							"onUpdate:canvasId": r[4] ||= (e) => d.value = e,
							directory: f(c)?.directory,
							initialCanvasId: e.initialCanvasId,
							activateCanvas: e.activateCanvas,
							flushSave: e.flushCanvases ?? Ln
						}, {
							actions: M(() => [d.value ? (O(), R(f(ht), {
								key: 0,
								text: "",
								icon: f(cr),
								"aria-expanded": !!$.value,
								disabled: !dt.value && !ft.value,
								onClick: Tt
							}, {
								default: M(() => [a(N(f(q)("剪辑")), 1)]),
								_: 1
							}, 8, [
								"icon",
								"aria-expanded",
								"disabled"
							])) : W("v-if", !0)]),
							default: M(() => [f(je)?.role === "user" ? W("v-if", !0) : (O(), R(Lt, {
								key: 0,
								ref_key: "assetLibraryRef",
								ref: ke,
								modelValue: De.value,
								"onUpdate:modelValue": r[3] ||= (e) => De.value = e,
								directory: f(c)?.directory
							}, null, 8, ["modelValue", "directory"]))]),
							_: 1
						}, 8, [
							"canvasId",
							"directory",
							"initialCanvasId",
							"activateCanvas",
							"flushSave"
						]),
						d.value ? (O(), R(Nh, {
							key: 4,
							ref_key: "canvasControlsRef",
							ref: h,
							assetsVisible: De.value,
							"onUpdate:assetsVisible": r[5] ||= (e) => De.value = e,
							snapEnabled: ae.value,
							"onUpdate:snapEnabled": r[6] ||= (e) => ae.value = e,
							showEdges: Te.value,
							"onUpdate:showEdges": [r[7] ||= (e) => Te.value = e, r[8] ||= (e) => Ae.value = void 0],
							canvasId: d.value,
							directory: f(c)?.directory,
							batchHistory: f(Z).batch
						}, null, 8, [
							"assetsVisible",
							"snapEnabled",
							"showEdges",
							"canvasId",
							"directory",
							"batchHistory"
						])) : W("v-if", !0),
						(O(), R(Al, {
							key: JSON.stringify([
								"nodeMenu",
								f(c)?.directory,
								d.value
							]),
							ref_key: "nodeMenuRef",
							ref: p,
							remoteNodes: U.value,
							disabled: !e.active || e.settingsVisible || !f(c)?.directory || !Kt.value,
							pasteNode: Xn,
							uploadFiles: d.value && f(c)?.directory ? un : void 0,
							canUndo: f(He),
							canRedo: f(Ge),
							selectionBusy: g.value?.busy,
							batchHistory: f(Z).batch,
							onDuplicateSelection: r[9] ||= (e) => g.value?.operate("duplicate"),
							onHistory: f(Z).commit,
							onUndo: r[10] ||= (e) => hn("undo"),
							onRedo: r[11] ||= (e) => hn("redo")
						}, null, 8, [
							"remoteNodes",
							"disabled",
							"uploadFiles",
							"canUndo",
							"canRedo",
							"selectionBusy",
							"batchHistory",
							"onHistory"
						])),
						(O(), R(_g, {
							key: JSON.stringify([
								"selectionToolbar",
								f(c)?.directory,
								d.value
							]),
							ref_key: "selectionToolbarRef",
							ref: g,
							batchHistory: f(Z).batch,
							getSignal: () => f(At).signal,
							editableGroup: !!dt.value,
							onEditGroup: Dt,
							disabled: !d.value || !f(c)?.directory
						}, null, 8, [
							"batchHistory",
							"getSignal",
							"editableGroup",
							"disabled"
						])),
						i(wg, {
							ref_key: "nodeSearchRef",
							ref: _,
							disabled: !e.active || e.settingsVisible || !d.value || !f(c)?.directory
						}, null, 8, ["disabled"])
					]),
					_: 2
				}, [b(re.value, (e) => ({
					name: `node-${e}`,
					fn: M((t) => [i(Ml, S(t, {
						component: v.value[e],
						error: H.value[e],
						loading: f(P).has(e) || G.value && !v.value[e] && !H.value[e]
					}), null, 16, [
						"component",
						"error",
						"loading"
					]), t.selected && t.type !== "remote-textNode" && t.data.projectCard?.action?.startsWith("art:") ? (O(), y("button", {
						key: 0,
						type: "button",
						class: "canvasArtworkEdit nodrag nopan",
						onClick: K((e) => f(Le)(t.data.projectCard.action), ["stop"])
					}, N(f(q)("编辑画稿")), 9, Tg)) : W("v-if", !0)])
				}))]), 1032, [
					"inert",
					"id",
					"node-types",
					"snap-to-grid",
					"connection-mode",
					"zoomOnPinch",
					"panOnScroll",
					"panOnDrag",
					"panOnScrollMode",
					"selectionKeyCode",
					"selectionMode",
					"zoomActivationKeyCode",
					"modelValue",
					"onConnect",
					"default-edge-options"
				]),
				$.value ? (O(), R(pg, {
					ref_key: "groupEditorRef",
					ref: ot,
					key: $.value.sessionId,
					directory: $.value.directory,
					canvasId: $.value.canvasId,
					editorId: $.value.editorId,
					orderedBatch: $.value.orderedBatch,
					sessionId: $.value.sessionId,
					name: $.value.name,
					sources: $.value.sources,
					edits: $.value.edits,
					saveExport: Ot,
					hasSourceUpdate: _t.value,
					loadSourceUpdate: yt,
					onClose: bt
				}, null, 8, [
					"directory",
					"canvasId",
					"editorId",
					"orderedBatch",
					"sessionId",
					"name",
					"sources",
					"edits",
					"hasSourceUpdate"
				])) : W("v-if", !0),
				ct.value ? (O(), R(pg, {
					ref_key: "backgroundEditorRef",
					ref: st,
					key: ct.value.sessionId,
					directory: ct.value.directory,
					canvasId: ct.value.canvasId,
					editorId: ct.value.editorId,
					orderedBatch: ct.value.orderedBatch,
					sessionId: ct.value.sessionId,
					name: ct.value.name,
					sources: ct.value.sources,
					edits: ct.value.edits,
					saveExport: Ot,
					background: "",
					onClose: xt
				}, null, 8, [
					"directory",
					"canvasId",
					"editorId",
					"orderedBatch",
					"sessionId",
					"name",
					"sources",
					"edits"
				])) : W("v-if", !0),
				f(je)?.role === "user" ? W("v-if", !0) : (O(), R(o, {
					key: 2,
					modelValue: !!Mt.value,
					class: "referenceAssetDialog",
					title: f(q)("全局素材库"),
					width: "min(1200px, 88vw)",
					alignCenter: "",
					appendToBody: "",
					destroyOnClose: "",
					"onUpdate:modelValue": r[15] ||= (e) => zt()
				}, {
					default: M(() => [i(Lt, {
						modelValue: !!Mt.value,
						expanded: "",
						canSelect: Vt,
						selecting: Rt.value,
						onSelect: Ht
					}, null, 8, ["modelValue", "selecting"])]),
					_: 1
				}, 8, ["modelValue", "title"])),
				(O(), R(L, { to: "body" }, [Ae.value && f($e)(Ae.value.id) ? (O(), R(f(ht), {
					key: 0,
					class: "edgeDisconnect",
					type: "danger",
					circle: "",
					"aria-label": f(q)("断开连接"),
					title: f(q)("断开连接"),
					style: k({
						left: `${Ae.value.x}px`,
						top: `${Ae.value.y}px`
					}),
					onClick: r[16] ||= K((e) => {
						f(Ze)(Ae.value.id), Ae.value = void 0;
					}, ["stop"]),
					onMouseleave: r[17] ||= (e) => Ae.value = void 0
				}, {
					default: M(() => [i(f(dr), { size: 16 })]),
					_: 1
				}, 8, [
					"aria-label",
					"title",
					"style"
				])) : W("v-if", !0)]))
			], 38);
		};
	}
}), [["__scopeId", "data-v-05554085"]]), Dg = { class: "canvasHost" }, Og = /*#__PURE__*/ he(/* @__PURE__ */ D({
	__name: "canvasHost",
	props: /*@__PURE__*/ e({
		initialCanvasId: {},
		active: {
			type: Boolean,
			default: !0
		},
		settingsVisible: {
			type: Boolean,
			default: !1
		}
	}, {
		selectedTool: { default: "move" },
		selectedToolModifiers: {}
	}),
	emits: ["update:selectedTool"],
	setup(e, { expose: n }) {
		let r = e, i = o(e, "selectedTool"), a = te([{
			key: crypto.randomUUID(),
			fileName: r.initialCanvasId
		}]), c = z(a.value[0].key), l = ne(/* @__PURE__ */ new Map()), u = w(() => l.get(c.value)), d = w(() => u.value?.canvasId ?? ""), f = w(() => u.value?.canvasReady ?? !1), p = w(() => u.value?.canvasListReady ?? !1), m = new AbortController(), h = fe(), g = te(r.initialCanvasId ? [{
			id: r.initialCanvasId,
			name: W(r.initialCanvasId)
		}] : []), _ = !1, v;
		T("canvasList", g), T("canvasFolders", te([])), T("canvasLoadedDirectories", te([])), T("canvasAssetNodes", (e) => [...l.values()].find((t) => t.canvasId === e)?.getRetainedNodes() ?? []), s(g, (e, t) => {
			let n = new Set(t.filter((t) => !e.includes(t)).map((e) => e.id));
			n.size && (a.value = a.value.filter((e) => {
				let t = l.get(e.key);
				return !n.has(t?.canvasId || e.fileName || "") || (t?.cancelSave(), !1);
			}), a.value.some((e) => e.key === c.value) || (c.value = a.value[0]?.key ?? ""));
		}, { flush: "sync" }), j(() => m.abort(Error(q("工作区已关闭"))));
		function x(e, t) {
			t ? l.set(e, t) : l.delete(e);
		}
		function S(e) {
			return e = H(e), /^(?:[a-z]:[\\/]|\\\\|\/\/)/i.test(h.project?.directory ?? "") ? [...a.value.map((e) => l.get(e.key)?.canvasId || e.fileName), ...g.value.map((e) => e.id)].find((t) => t?.replaceAll("\\", "/").toLowerCase() === e.toLowerCase()) ?? e : e;
		}
		async function C(e, t, n = !1, r) {
			t?.throwIfAborted();
			let i = [
				m.signal,
				AbortSignal.timeout(12e4),
				...t ? [t] : []
			];
			n && (v?.abort(Error(q("画布选择已更新，本次定位已取消。"))), v = new AbortController(), i.push(v.signal));
			let o = AbortSignal.any(i);
			if (r && await r.beforeActivate(), o.throwIfAborted(), e = H(e), !g.value.length && a.value.some((e) => e.fileName === void 0) && await Le(() => u.value?.canvasListReady || u.value?.loadError || void 0, o), e = S(e), !g.value.some((t) => t.id === e)) {
				let t = h.project?.directory;
				if (!t) throw Error(q("请先选择工作目录"));
				let n = await _n(t).readJson(e, o);
				if (G(t), o.throwIfAborted(), n?.toonflowCanvas !== !0 || !Array.isArray(n.nodes) || !Array.isArray(n.edges) || !n.viewport || ![
					n.viewport.x,
					n.viewport.y,
					n.viewport.zoom
				].every(Number.isFinite) || n.viewport.zoom <= 0) throw Error(q("画布文件格式无效"));
				e = S(e), g.value.some((t) => t.id === e) || (g.value = [...g.value, {
					id: e,
					name: W(e)
				}]);
			} else if (r) {
				let t = h.project?.directory;
				if (!t) throw Error(q("请先选择工作目录"));
				await _n(t).readText(e, 1, o), G(t);
			}
			o.throwIfAborted();
			let s = a.value.find((t) => l.get(t.key)?.canvasId === e || !l.get(t.key)?.canvasId && t.fileName === e);
			s || (s = {
				key: crypto.randomUUID(),
				fileName: e
			}, a.value = [...a.value, s]);
			let d = s.key;
			try {
				let e = await Le(() => {
					let e = l.get(d);
					return e?.canvasReady || e?.loadError ? e : void 0;
				}, o);
				if (o.throwIfAborted(), e.loadError) throw Error(e.loadError);
				return n && (c.value = d), e;
			} catch (e) {
				throw !o.aborted && !l.get(d)?.canvasId && (a.value = a.value.filter((e) => e.key !== d)), e;
			}
		}
		async function E(e, t, n) {
			if (_) throw Error(q("工作区文件正在操作，请稍后重试"));
			await C(e, t, !0, n);
		}
		async function D(e, t, n, r = !0) {
			if (_) throw Error(q("工作区文件正在操作，请稍后重试"));
			G(e);
			let i = await C(t, void 0, !0);
			G(e), await I();
			let a = i.findMentionNode(n);
			if (!a) throw Error(q("节点已删除，请刷新文件树"));
			if (a.hidden) throw Error(q("节点已隐藏，无法在画布上聚焦"));
			let o = i.getCanvasContext();
			if (!o) throw Error(q("画布尚未就绪"));
			if (!r) {
				if (!await i.focusProjectNode(n)) throw Error(q("节点尚未就绪，请稍后再定位。"));
				return;
			}
			await o.call({
				name: "selectNodes",
				args: { nodeIds: [n] }
			}, m.signal);
			let s = await o.call({
				name: "fitCanvas",
				args: { nodeIds: [n] }
			}, m.signal);
			if (G(e), !s.fitted) throw Error(q("节点尚未完成尺寸测量，请稍后重试"));
		}
		async function k(e, t, n, r) {
			if (_) throw Error(q("工作区文件正在操作，请稍后重试"));
			if (!e || h.project?.directory !== e) throw Error(q("工作目录已切换，请重新打开节点"));
			let i = await C(t);
			if (h.project?.directory !== e) throw Error(q("工作目录已切换，请重新打开节点"));
			return i.mountDocumentNode(e, i.canvasId, n, r);
		}
		async function M(e, t, n, r) {
			if (_) throw Error(q("工作区文件正在操作，请稍后重试"));
			G(e);
			let i = await C(t);
			return G(e), i.observeDocumentNode(e, i.canvasId, n, r);
		}
		async function N(e, t) {
			if (G(e), t = H(t), !/^assets\/[^/]+\/content\.md$/i.test(t)) return;
			let n = /^(?:[a-z]:[\\/]|\\\\|\/\/)/i.test(e), r = (e) => n ? e.replaceAll("\\", "/").toLowerCase() : e.replaceAll("\\", "/"), i = [], a = await P(e);
			for (let e of a.values()) for (let n of e.nodes) {
				if (n.type !== "remote-textNode") continue;
				let a = n.data?.textPath ?? `assets/${n.id}/content.md`;
				typeof a == "string" && r(a) === r(t) && i.push({
					canvasPath: e.path,
					nodeId: n.id,
					label: n.data?.label || n.id
				});
			}
			if (i.length > 1) throw Error(q("多个画布共用此节点正文，请先创建独立画布副本，再从对应节点编辑"));
			return i[0];
		}
		async function P(e, t = {}) {
			G(e);
			let n = AbortSignal.any([m.signal, ...t.signal ? [t.signal] : []]);
			n.throwIfAborted();
			let r = /^(?:[a-z]:[\\/]|\\\\|\/\/)/i.test(e), i = (e) => r ? e.replaceAll("\\", "/").toLowerCase() : e.replaceAll("\\", "/"), a = t.canvasPath ? H(t.canvasPath) : "", o = [...l.values()].filter((e) => e.canvasId && (!a || i(e.canvasId) === i(a)));
			if (a && o.length) return new Map(o.map((e) => [i(e.canvasId), {
				path: e.canvasId,
				nodes: e.getMentionNodes()
			}]));
			let s = await pl(_n(e), a, {
				signal: n,
				onError: t.onError
			});
			G(e), n.throwIfAborted();
			let c = new Map(s.map((e) => [i(e.id), {
				path: e.id,
				nodes: e.data.nodes
			}]));
			for (let e of o) c.set(i(e.canvasId), {
				path: e.canvasId,
				nodes: e.getMentionNodes()
			});
			return c;
		}
		async function F(e, t = {}) {
			return [...(await P(e, t)).values()].flatMap((e) => e.nodes.filter((e) => t.includeGroups || e.type !== "canvasGroup").map((t) => ({
				canvasPath: e.path,
				nodeId: t.id,
				nodeType: t.type,
				parentNode: t.parentNode,
				label: typeof t.data?.label == "string" && t.data.label.trim() ? t.data.label : t.id
			})));
		}
		function L(e) {
			return e = S(e), [...l.values()].find((t) => t.canvasId === e)?.getCanvasContext();
		}
		function ee() {
			return r.active ? u.value?.getCanvasContext() : void 0;
		}
		async function B() {
			await Promise.all([...l.values()].map((e) => e.flushGroupEditor()));
		}
		async function V(e) {
			let t = a.value.map((e) => l.get(e.key)).filter((e) => !!e);
			if (!e) {
				await Promise.all(t.map((e) => e.flushSave()));
				return;
			}
			let n = (r) => r < t.length ? t[r].flushSave(() => n(r + 1)) : e();
			await n(0);
		}
		function H(e) {
			let t = e.replaceAll("\\", "/").split("/").filter((e) => e && e !== ".");
			if (!t.length || e.startsWith("/") || e.startsWith("\\") || /^[a-z][a-z\d+.-]*:/i.test(e) || t.includes("..")) throw Error(q("请选择工作区内的文件或目录"));
			return t.join("/");
		}
		function U(e, t) {
			return t === e || t.startsWith(`${e}/`);
		}
		function W(e) {
			return e.split("/").at(-1).replace(/\.json$/i, "");
		}
		function G(e) {
			if (m.signal.throwIfAborted(), !e || h.project?.directory !== e) throw Error(q("工作目录已切换，本次文件操作已停止"));
		}
		function re(e) {
			let t = e.toLowerCase();
			for (let n of l.values()) for (let r of n.getRetainedNodes()) {
				let i = r.data, a = [`assets/${r.id}`, i?.textPath];
				for (let e of Object.values(i?.outputs ?? {})) e?.value && typeof e.value == "object" && "url" in e.value && a.push(e.value.url);
				for (let r of a) {
					if (typeof r != "string" || !r || /^(?:[a-z][a-z\d+.-]*:|[\\/])/i.test(r)) continue;
					let i = r.replaceAll("\\", "/").split("/").filter((e) => e && e !== ".").join("/").toLowerCase();
					if (U(t, i) || U(i, t)) throw Error(q("“{0}”仍被画布“{1}”中的节点使用，无法重命名或移动", {
						0: e,
						1: n.canvasId
					}));
				}
			}
		}
		async function ie(e, t, n, r, i) {
			if (G(e), _) throw Error(q("工作区文件正在操作，请稍后重试"));
			if (n = H(n), ![
				"copy",
				"rename",
				"move",
				"mkdir",
				"delete"
			].includes(t)) throw Error(q("不支持的文件操作"));
			if (i && t !== "delete") throw Error(q("此操作不支持画布节点"));
			if (t !== "delete" && t !== "mkdir") {
				if (!r) throw Error(q("请提供目标文件名"));
				if (r = H(r), r === n) return;
			}
			r &&= H(r), _ = !0;
			try {
				if (i) {
					let t = await C(n);
					G(e);
					let r = t.getCanvasContext();
					if (!r) throw Error(q("画布尚未就绪"));
					await r.call({
						name: "deleteNodes",
						args: { nodeIds: [i] }
					}, m.signal), G(e);
					return;
				}
				(t === "rename" || t === "move") && re(n);
				let o = _n(e), s = /* @__PURE__ */ new Set();
				if (t === "delete") {
					let t = await pl(o, n);
					if (G(e), t.length) {
						let t = await fl(o, n, m.signal);
						if (G(e), !t) throw Error(q("项目里需要保留至少一个画布。你可以先新建一个，再删除这个画布。"));
						g.value.some((e) => e.id === t.id) || (g.value = [...g.value, t]);
					}
					for (let n of t) s.add(await C(n.id)), G(e);
					for (let e of l.values()) e.canvasId && U(n, e.canvasId) && s.add(e);
				}
				let c = t === "delete" ? g.value.filter((e) => U(n, e.id)) : [];
				if (c.length) {
					let e = g.value.find((e) => !c.includes(e));
					e && !a.value.some((e) => {
						let t = l.get(e.key)?.canvasId;
						return t && !U(n, t);
					}) && await C(e.id);
				}
				await V(async () => {
					G(e), (t === "rename" || t === "move") && re(n);
					let i = g.value.filter((e) => U(n, e.id));
					if (t === "mkdir") await o.mkdir(n);
					else if (t === "copy") {
						let t = await ml(o, n, r);
						G(e), t.length && (g.value = [...g.value, ...t]);
					} else if (t === "rename" || t === "move") {
						await o.rename(n, r), G(e);
						for (let e of i) {
							let t = e.id, i = `${r}${t.slice(n.length)}`;
							Object.assign(e, {
								id: i,
								name: W(i)
							});
							for (let e of l.values()) e.syncCanvasPath(t, i);
						}
						for (let e of a.value) e.fileName && U(n, e.fileName) && (e.fileName = `${r}${e.fileName.slice(n.length)}`);
						g.value = [...g.value];
					} else {
						for (let t of s) await t.prepareCanvasDelete(), G(e);
						await o.remove(n, !0), G(e), g.value = g.value.filter((e) => !i.includes(e)), await I();
					}
				});
			} finally {
				_ = !1;
			}
		}
		async function ae(...e) {
			if (_) throw Error(q("工作区文件正在操作，请稍后重试"));
			G(e[0]);
			let t = await C(e[1]);
			return G(e[0]), e[1] = t.canvasId, t.readDocumentNode(...e);
		}
		async function K(...e) {
			if (_) throw Error(q("工作区文件正在操作，请稍后重试"));
			G(e[0]);
			let t = await C(e[1]);
			return G(e[0]), e[1] = t.canvasId, t.saveDocumentNode(...e);
		}
		function oe() {
			for (let e of l.values()) e.cancelSave();
		}
		function se(e) {
			return e = S(e), [...l.values()].find((t) => t.canvasId === e);
		}
		return n({
			studioRead: () => u.value?.studioRead(),
			studioChecked: (e, t) => u.value?.studioChecked(e, t),
			studioApply: (e, t) => u.value?.studioApply(e, t),
			canvasId: d,
			canvasReady: f,
			canvasListReady: p,
			activateCanvas: E,
			getCanvasContext: ee,
			resolveCanvasContext: L,
			readDocumentNode: ae,
			readDocumentNodes: F,
			focusDocumentNode: D,
			saveDocumentNode: K,
			mountDocumentNode: k,
			observeDocumentNode: M,
			resolveDocumentNodeFile: N,
			performFileAction: ie,
			flushSave: V,
			flushGroupEditor: B,
			cancelSave: oe,
			addNodeAtPointer: () => u.value?.addNodeAtPointer(),
			openNodeSearch: () => u.value?.openNodeSearch(),
			mentionSource: {
				currentCanvasId: () => d.value,
				async canvases(e) {
					let t = h.project?.directory, n = u.value;
					if (!t || !n) return [];
					let r = AbortSignal.any([m.signal, ...e ? [e] : []]), i = await n.getCanvases(r);
					return G(t), r.throwIfAborted(), i.map((e) => ({
						id: e.id,
						name: e.id.replace(/\.json$/i, "")
					}));
				},
				nodes(e, t) {
					let n = se(e);
					if (n) return I().then(() => jt(n.getMentionNodes(), `${h.project?.directory}:${e}:${n.getMentionRevision()}`, t));
				},
				outputs(e, t) {
					let n = se(e);
					if (!n) return;
					let r = n.findMentionNode(t);
					if (!r) throw Error(q("节点已删除，请重新选择"));
					return Rt(r);
				},
				selectCanvas(e, t, n) {
					let r = se(e);
					if (!r) return;
					let i = r.findMentionNode(t);
					if (!i) throw Error(q("节点已删除，请重新选择"));
					let a = h.project?.directory;
					if (!a) throw Error(q("请先打开工作区"));
					return At(i, e, n, async (e) => {
						let t = await _n(a).readText(e, 400001);
						if (t.length > 1e5) throw Error(q("文本引用最多支持 100000 个字符，请缩小内容后重试"));
						return t;
					});
				}
			},
			get saveBusy() {
				return _ || [...l.values()].some((e) => e.saveBusy);
			}
		}), (n, r) => (O(), y("div", Dg, [(O(!0), y(A, null, b(a.value, (n) => (O(), R(Eg, {
			selectedTool: i.value,
			"onUpdate:selectedTool": r[0] ||= (e) => i.value = e,
			key: n.key,
			ref_for: !0,
			ref: (e) => x(n.key, e),
			class: t(["canvasRuntime", { backgroundCanvas: n.key !== c.value }]),
			"aria-hidden": n.key !== c.value,
			inert: n.key !== c.value,
			runtimeKey: n.key,
			initialCanvasId: n.fileName,
			active: e.active && n.key === c.value,
			settingsVisible: e.settingsVisible,
			activateCanvas: E,
			resolveCanvasContext: L,
			flushCanvases: V
		}, null, 8, [
			"selectedTool",
			"class",
			"aria-hidden",
			"inert",
			"runtimeKey",
			"initialCanvasId",
			"active",
			"settingsVisible"
		]))), 128))]));
	}
}), [["__scopeId", "data-v-4f5bd215"]]);
//#endregion
export { qn as a, Mn as c, sr as i, kn as l, Xr as n, Hn as o, Jr as r, Ln as s, Og as t };

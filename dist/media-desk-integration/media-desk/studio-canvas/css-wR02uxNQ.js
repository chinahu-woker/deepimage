import { $n as e, B as t, Bn as n, D as r, E as i, Fn as a, Hn as o, Ht as s, J as c, Jn as l, L as u, Lt as d, On as f, Pn as p, Rn as m, St as h, Tn as g, Ut as _, Yt as v, Z as y, _ as b, b as x, bt as S, ct as C, ft as w, g as T, gn as E, gt as D, it as O, k, mt as A, nr as j, o as M, pt as ee, qt as N, r as P, rr as F, rt as te, tt as I, un as L, v as R, vn as z, xt as B, y as ne } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as re, f as ie, i as ae, t as oe } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { D as se, N as V, d as ce, f as le } from "./css-CoqusTRR.js";
import { Dt as H, G as ue, J as U, Ot as de, T as fe, Tt as pe, Z as me, a as he, at as ge, ct as _e, it as W, kt as G, lt as ve, mt as ye, nt as K, o as be, ot as q, r as xe, t as Se, tt as J, wt as Ce } from "./css-CUtb0eh_.js";
import { o as we } from "./dist-CViz-tab.js";
import { f as Te, g as Ee } from "./dist-uNppaOZK.js";
import { t as De } from "./get-ChBXIpRl.js";
import { r as Y } from "./hasIn-DtCsKG9-.js";
import { n as Oe, t as ke } from "./merge-DioZ89Ha.js";
import { I as Ae, M as je } from "./css-Db6J0MvD.js";
import { d as Me, r as Ne, t as Pe } from "./checkbox-BqPWZ3qi.js";
import { d as Fe, u as Ie } from "./css-Bn5Ipzhv.js";
import { u as Le } from "./css-CFMUdYTC.js";
import { a as Re } from "./use-locale-QHB8SuIo.js";
import { t as ze, u as Be } from "./css-CodO6Lu6.js";
import { r as Ve } from "./use-form-common-props-E4JlmLGb.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/flatMap.js
function He(e, t) {
	return Y(Oe(e, t), 1);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/isNull.js
function Ue(e) {
	return e === null;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/normalize-wheel-es@1.2.0/node_modules/normalize-wheel-es/dist/index.mjs
var We = !1, Ge, Ke, qe, Je, Ye, Xe, Ze, Qe, $e, et, tt, nt, rt, it, at;
function X() {
	if (!We) {
		We = !0;
		var e = navigator.userAgent, t = /(?:MSIE.(\d+\.\d+))|(?:(?:Firefox|GranParadiso|Iceweasel).(\d+\.\d+))|(?:Opera(?:.+Version.|.)(\d+\.\d+))|(?:AppleWebKit.(\d+(?:\.\d+)?))|(?:Trident\/\d+\.\d+.*rv:(\d+\.\d+))/.exec(e), n = /(Mac OS X)|(Windows)|(Linux)/.exec(e);
		if (nt = /\b(iPhone|iP[ao]d)/.exec(e), rt = /\b(iP[ao]d)/.exec(e), et = /Android/i.exec(e), it = /FBAN\/\w+;/i.exec(e), at = /Mobile/i.exec(e), tt = !!/Win64/.exec(e), t) {
			Ge = t[1] ? parseFloat(t[1]) : t[5] ? parseFloat(t[5]) : NaN, Ge && document && document.documentMode && (Ge = document.documentMode);
			var r = /(?:Trident\/(\d+.\d+))/.exec(e);
			Xe = r ? parseFloat(r[1]) + 4 : Ge, Ke = t[2] ? parseFloat(t[2]) : NaN, qe = t[3] ? parseFloat(t[3]) : NaN, Je = t[4] ? parseFloat(t[4]) : NaN, Je ? (t = /(?:Chrome\/(\d+\.\d+))/.exec(e), Ye = t && t[1] ? parseFloat(t[1]) : NaN) : Ye = NaN;
		} else Ge = Ke = qe = Ye = Je = NaN;
		if (n) {
			if (n[1]) {
				var i = /(?:Mac OS X (\d+(?:[._]\d+)?))/.exec(e);
				Ze = !i || parseFloat(i[1].replace("_", "."));
			} else Ze = !1;
			Qe = !!n[2], $e = !!n[3];
		} else Ze = Qe = $e = !1;
	}
}
var ot = {
	ie: function() {
		return X() || Ge;
	},
	ieCompatibilityMode: function() {
		return X() || Xe > Ge;
	},
	ie64: function() {
		return ot.ie() && tt;
	},
	firefox: function() {
		return X() || Ke;
	},
	opera: function() {
		return X() || qe;
	},
	webkit: function() {
		return X() || Je;
	},
	safari: function() {
		return ot.webkit();
	},
	chrome: function() {
		return X() || Ye;
	},
	windows: function() {
		return X() || Qe;
	},
	osx: function() {
		return X() || Ze;
	},
	linux: function() {
		return X() || $e;
	},
	iphone: function() {
		return X() || nt;
	},
	mobile: function() {
		return X() || nt || rt || et || at;
	},
	nativeApp: function() {
		return X() || it;
	},
	android: function() {
		return X() || et;
	},
	ipad: function() {
		return X() || rt;
	}
}, st = ot, ct = !!(typeof window < "u" && window.document && window.document.createElement), lt = {
	canUseDOM: ct,
	canUseWorkers: typeof Worker < "u",
	canUseEventListeners: ct && !!(window.addEventListener || window.attachEvent),
	canUseViewport: ct && !!window.screen,
	isInWorker: !ct
}, ut;
lt.canUseDOM && (ut = document.implementation && document.implementation.hasFeature && document.implementation.hasFeature("", "") !== !0);
function dt(e, t) {
	if (!lt.canUseDOM || t && !("addEventListener" in document)) return !1;
	var n = "on" + e, r = n in document;
	if (!r) {
		var i = document.createElement("div");
		i.setAttribute(n, "return;"), r = typeof i[n] == "function";
	}
	return !r && ut && e === "wheel" && (r = document.implementation.hasFeature("Events.wheel", "3.0")), r;
}
var ft = dt, pt = 10, mt = 40, ht = 800;
function gt(e) {
	var t = 0, n = 0, r = 0, i = 0;
	return "detail" in e && (n = e.detail), "wheelDelta" in e && (n = -e.wheelDelta / 120), "wheelDeltaY" in e && (n = -e.wheelDeltaY / 120), "wheelDeltaX" in e && (t = -e.wheelDeltaX / 120), "axis" in e && e.axis === e.HORIZONTAL_AXIS && (t = n, n = 0), r = t * pt, i = n * pt, "deltaY" in e && (i = e.deltaY), "deltaX" in e && (r = e.deltaX), (r || i) && e.deltaMode && (e.deltaMode == 1 ? (r *= mt, i *= mt) : (r *= ht, i *= ht)), r && !t && (t = r < 1 ? -1 : 1), i && !n && (n = i < 1 ? -1 : 1), {
		spinX: t,
		spinY: n,
		pixelX: r,
		pixelY: i
	};
}
gt.getEventType = function() {
	return st.firefox() ? "DOMMouseScroll" : ft("wheel") ? "wheel" : "mousewheel";
};
var _t = gt, vt = "_Mousewheel", yt = function(e, t) {
	if (e && e.addEventListener) {
		bt(e);
		let n = function(e) {
			let n = _t(e);
			t && Reflect.apply(t, this, [e, n]);
		};
		e[vt] = { wheelHandler: n }, e.addEventListener("wheel", n, { passive: !0 });
	}
}, bt = (e) => {
	e._Mousewheel?.wheelHandler && (e.removeEventListener("wheel", e[vt].wheelHandler), e[vt] = null);
}, xt = {
	beforeMount(e, t) {
		yt(e, t.value);
	},
	unmounted(e) {
		bt(e);
	},
	updated(e, t) {
		t.value !== t.oldValue && yt(e, t.value);
	}
}, St = {
	data: {
		type: Array,
		default: () => []
	},
	size: me,
	width: [String, Number],
	height: [String, Number],
	maxHeight: [String, Number],
	fit: {
		type: Boolean,
		default: !0
	},
	stripe: Boolean,
	border: Boolean,
	rowKey: [String, Function],
	showHeader: {
		type: Boolean,
		default: !0
	},
	showSummary: Boolean,
	sumText: String,
	summaryMethod: Function,
	rowClassName: [String, Function],
	rowStyle: [Object, Function],
	cellClassName: [String, Function],
	cellStyle: [Object, Function],
	headerRowClassName: [String, Function],
	headerRowStyle: [Object, Function],
	headerCellClassName: [String, Function],
	headerCellStyle: [Object, Function],
	highlightCurrentRow: Boolean,
	currentRowKey: [String, Number],
	emptyText: String,
	expandRowKeys: Array,
	defaultExpandAll: Boolean,
	rowExpandable: { type: Function },
	defaultSort: Object,
	tooltipEffect: String,
	tooltipOptions: Object,
	spanMethod: Function,
	selectOnIndeterminate: {
		type: Boolean,
		default: !0
	},
	indent: {
		type: Number,
		default: 16
	},
	treeProps: {
		type: Object,
		default: () => ({
			hasChildren: "hasChildren",
			children: "children",
			checkStrictly: !1
		})
	},
	lazy: Boolean,
	load: Function,
	style: {
		type: [
			String,
			Object,
			Array,
			Boolean
		],
		default: () => ({})
	},
	className: {
		type: String,
		default: ""
	},
	tableLayout: {
		type: String,
		default: "fixed"
	},
	scrollbarAlwaysOn: Boolean,
	flexible: Boolean,
	showOverflowTooltip: {
		type: [Boolean, Object],
		default: void 0
	},
	tooltipFormatter: Function,
	appendFilterPanelTo: String,
	scrollbarTabindex: {
		type: [Number, String],
		default: void 0
	},
	allowDragLastColumn: {
		type: Boolean,
		default: !0
	},
	preserveExpandedContent: Boolean,
	nativeScrollbar: Boolean
}, Ct = 1, wt = 1, Tt = (e) => `${e}-table_${Ct++}`, Et = (e) => `${e}_column_${wt++}`, Dt = function(e) {
	return e.target?.closest("td");
}, Ot = function(e, t, n, r, i) {
	if (!t && !r && (!i || m(i) && !i.length)) return e;
	n = l(n) ? n === "descending" ? -1 : 1 : n && n < 0 ? -1 : 1;
	let a = r ? null : function(n, r) {
		return i ? He(Ae(i), (t) => l(t) ? De(n, t) : t(n, r, e)) : (t !== "$key" && o(n) && "$value" in n && (n = n.$value), [o(n) ? t ? De(n, t) : null : n]);
	}, s = function(e, t) {
		if (r) return r(e.value, t.value);
		for (let n = 0, r = e.key?.length ?? 0; n < r; n++) {
			if (e.key?.[n] < t.key?.[n]) return -1;
			if (e.key?.[n] > t.key?.[n]) return 1;
		}
		return 0;
	};
	return e.map((e, t) => ({
		value: e,
		index: t,
		key: a ? a(e, t) : null
	})).sort((e, t) => {
		let r = s(e, t);
		return r ||= e.index - t.index, r * +n;
	}).map((e) => e.value);
}, kt = function(e, t) {
	let n = null;
	return e.columns.forEach((e) => {
		e.id === t && (n = e);
	}), n;
}, At = function(e, t) {
	let n = null;
	for (let r = 0; r < e.columns.length; r++) {
		let i = e.columns[r];
		if (i.columnKey === t) {
			n = i;
			break;
		}
	}
	return n || ve("ElTable", `No column matching with column-key: ${t}`), n;
}, jt = function(e, t, n) {
	let r = (t.className || "").match(RegExp(`${n}-table_[^\\s]+`, "gm"));
	return r ? kt(e, r[0]) : null;
}, Z = (e, t) => {
	if (!e) throw Error("Row is required when get row identity");
	if (l(t)) {
		if (!t.includes(".")) return `${e[t]}`;
		let n = t.split("."), r = e;
		for (let e of n) r = r[e];
		return `${r}`;
	}
	return n(t) ? t.call(null, e) : "";
}, Mt = function(e, t, n = !1, r = "children") {
	let i = e || [], a = {};
	return i.forEach((e, i) => {
		if (a[Z(e, t)] = {
			row: e,
			index: i
		}, n) {
			let n = e[r];
			m(n) && Object.assign(a, Mt(n, t, !0, r));
		}
	}), a;
};
function Nt(e, t) {
	let n = {}, r;
	for (r in e) n[r] = e[r];
	for (r in t) if (p(t, r)) {
		let e = t[r];
		G(e) || (n[r] = e);
	}
	return n;
}
function Pt(e) {
	return e === "" || G(e) || (e = Number.parseInt(e, 10), Number.isNaN(e) && (e = "")), e;
}
function Ft(e) {
	return e === "" || G(e) || (e = Pt(e), Number.isNaN(e) && (e = 80)), e;
}
function It(e) {
	return H(e) ? e : l(e) ? /^\d+(?:px)?$/.test(e) ? Number.parseInt(e, 10) : e : null;
}
function Lt(...e) {
	return e.length === 0 ? (e) => e : e.length === 1 ? e[0] : e.reduce((e, t) => (...n) => e(t(...n)));
}
function Rt(e, t, n, r, i, a, o) {
	let s = a ?? 0, c = !1, l = (() => {
		if (!o) return e.indexOf(t);
		let n = Z(t, o);
		return e.findIndex((e) => Z(e, o) === n);
	})(), u = l !== -1, d = i?.call(null, t, s), f = (n) => {
		n === "add" ? e.push(t) : e.splice(l, 1), c = !0;
	}, p = (e) => {
		let t = 0, n = r?.children && e[r.children];
		return n && m(n) && (t += n.length, n.forEach((e) => {
			t += p(e);
		})), t;
	};
	return (!i || d) && (Ce(n) ? n && !u ? f("add") : !n && u && f("remove") : f(u ? "remove" : "add")), !r?.checkStrictly && r?.children && m(t[r.children]) && t[r.children].forEach((t) => {
		let a = Rt(e, t, n ?? !u, r, i, s + 1, o);
		s += p(t) + 1, a && (c = a);
	}), c;
}
function zt(e, t, n = "children", r = "hasChildren", i = !1) {
	let a = (e) => !(m(e) && e.length);
	function o(e, s, c) {
		t(e, s, c), s.forEach((e) => {
			if (e[r] && i) {
				t(e, null, c + 1);
				return;
			}
			let s = e[n];
			a(s) || o(e, s, c + 1);
		});
	}
	e.forEach((e) => {
		if (e[r] && i) {
			t(e, null, 0);
			return;
		}
		let s = e[n];
		a(s) || o(e, s, 0);
	});
}
var Bt = (e, t, r, i) => {
	let a = n(i?.tooltipFormatter) ? i.tooltipFormatter({
		row: r,
		column: i,
		cellValue: ye(r, i.property).value
	}) : void 0;
	return y(a) ? {
		slotContent: a,
		content: null,
		strategy: "fixed",
		...e
	} : {
		slotContent: null,
		content: a ?? t,
		strategy: "fixed",
		...e
	};
}, Q = null;
function Vt(e, t, n, i, a, o) {
	let s = Bt(e, t, n, i), c = {
		...s,
		slotContent: void 0
	};
	if (Q?.trigger === a) {
		let e = Q.vm?.component;
		ke(e?.props, c), e && s.slotContent && (e.slots.content = () => [s.slotContent]);
		return;
	}
	Q?.();
	let l = o?.refs.tableWrapper, u = l?.dataset.prefix, d = r(ze, {
		virtualTriggering: !0,
		virtualRef: a,
		appendTo: l,
		placement: "top",
		transition: "none",
		offset: 0,
		hideAfter: 0,
		...c
	}, s.slotContent ? { content: () => s.slotContent } : void 0);
	d.appContext = {
		...o.appContext,
		...o
	};
	let f = document.createElement("div");
	ie(d, f), d.component.exposed.onOpen();
	let p = l?.querySelector(`.${u}-scrollbar__wrap`);
	Q = () => {
		d.component?.exposed?.onClose && d.component.exposed.onClose(), ie(null, f);
		let e = Q;
		p?.removeEventListener("scroll", e), e.trigger = void 0, e.vm = void 0, Q = null;
	}, Q.trigger = a ?? void 0, Q.vm = d, p?.addEventListener("scroll", Q);
}
function Ht(e) {
	return e.children ? He(e.children, Ht) : [e];
}
function Ut(e, t) {
	return e + t.colSpan;
}
var Wt = (e, t, n, r) => {
	let i = 0, a = e, o = n.states.columns.value;
	if (r) {
		let t = Ht(r[e]);
		i = o.slice(0, o.indexOf(t[0])).reduce(Ut, 0), a = i + t.reduce(Ut, 0) - 1;
	} else i = e;
	let s;
	switch (t) {
		case "left":
			a < n.states.fixedLeafColumnsLength.value && (s = "left");
			break;
		case "right":
			i >= o.length - n.states.rightFixedLeafColumnsLength.value && (s = "right");
			break;
		default: a < n.states.fixedLeafColumnsLength.value ? s = "left" : i >= o.length - n.states.rightFixedLeafColumnsLength.value && (s = "right");
	}
	return s ? {
		direction: s,
		start: i,
		after: a
	} : {};
}, Gt = (e, t, n, r, i, a = 0) => {
	let o = [], { direction: s, start: c, after: l } = Wt(t, n, r, i);
	if (s) {
		let t = s === "left";
		o.push(`${e}-fixed-column--${s}`), t && l + a === r.states.fixedLeafColumnsLength.value - 1 ? o.push("is-last-column") : !t && c - a === r.states.columns.value.length - r.states.rightFixedLeafColumnsLength.value && o.push("is-first-column");
	}
	return o;
};
function Kt(e, t) {
	return e + (Ue(t.realWidth) || Number.isNaN(t.realWidth) ? Number(t.width) : t.realWidth);
}
var qt = (e, t, n, r) => {
	let { direction: i, start: a = 0, after: o = 0 } = Wt(e, t, n, r);
	if (!i) return;
	let s = {}, c = i === "left", l = n.states.columns.value;
	return c ? s.left = l.slice(0, a).reduce(Kt, 0) : s.right = l.slice(o + 1).reverse().reduce(Kt, 0), s;
}, Jt = (e, t) => {
	e && (Number.isNaN(e[t]) || (e[t] = `${e[t]}px`));
};
function Yt(e) {
	return e.some((e) => !y(e) || !(e.type === P || e.type === M && !Yt(e.children))) ? e : null;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/store/expand.mjs
function Xt(e) {
	let t = u(), n = z(!1), r = z([]), i = (e, n) => {
		let r = t.store.states.rowExpandable.value;
		return r?.(e, n) ?? !0;
	};
	return {
		updateExpandRows: () => {
			let a = e.data.value || [], o = e.rowKey.value;
			if (n.value) r.value = t.store.states.rowExpandable.value ? a.filter(i) : a.slice();
			else if (o) {
				let e = Mt(r.value, o);
				r.value = a.filter((t, n) => !!e[Z(t, o)] && i(t, n));
			} else r.value = [];
		},
		toggleRowExpansion: (n, a) => {
			let o = (e.data.value || []).indexOf(n);
			o > -1 && !i(n, o) || Rt(r.value, n, a, void 0, void 0, void 0, e.rowKey.value) && t.emit("expand-change", n, r.value.slice());
		},
		setExpandRowKeys: (n) => {
			t.store.assertRowKey();
			let a = e.data.value || [], o = e.rowKey.value, s = Mt(a, o);
			r.value = n.reduce((e, t) => {
				let n = s[t];
				return n && i(n.row, n.index) && e.push(n.row), e;
			}, []);
		},
		isRowExpanded: (t) => {
			let n = e.rowKey.value;
			return n ? !!Mt(r.value, n)[Z(t, n)] : r.value.includes(t);
		},
		states: {
			expandRows: r,
			defaultExpandAll: n
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/store/current.mjs
function Zt(e) {
	let t = u(), n = z(null), r = z(null), i = (e) => {
		t.store.assertRowKey(), n.value = e, o(e);
	}, a = () => {
		n.value = null;
	}, o = (n) => {
		let { data: i, rowKey: a } = e, o = r.value, s = null;
		a.value && (s = (f(i) || []).find((e) => Z(e, a.value) === n) ?? null), r.value = s ?? null, t.emit("current-change", r.value, o);
	};
	return {
		setCurrentRowKey: i,
		restoreCurrentRowKey: a,
		setCurrentRowByKey: o,
		updateCurrentRow: (e) => {
			let n = r.value;
			if (e && e !== n) {
				r.value = e, t.emit("current-change", r.value, n);
				return;
			}
			!e && n && (r.value = null, t.emit("current-change", null, n));
		},
		updateCurrentRowData: () => {
			let i = e.rowKey.value, s = e.data.value || [], c = r.value;
			c && !s.includes(c) ? i ? o(Z(c, i)) : (r.value = null, t.emit("current-change", null, c)) : n.value && (o(n.value), a());
		},
		states: {
			_currentRowKey: n,
			currentRow: r
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/store/tree.mjs
function Qt(e) {
	let t = z([]), n = z({}), r = z(16), i = z(!1), a = z({}), o = z("hasChildren"), c = z("children"), l = z(!1), d = u(), p = T(() => e.rowKey.value ? g(e.data.value || []) : {}), h = T(() => {
		let t = e.rowKey.value, n = Object.keys(a.value), r = {};
		return n.length && n.forEach((e) => {
			if (a.value[e].length) {
				let n = { children: [] };
				a.value[e].forEach((e) => {
					let i = Z(e, t);
					n.children.push(i), e[o.value] && !r[i] && (r[i] = { children: [] });
				}), r[e] = n;
			}
		}), r;
	}), g = (t) => {
		let n = e.rowKey.value, r = {};
		return zt(t, (e, t, a) => {
			let o = Z(e, n);
			m(t) ? r[o] = {
				children: t.map((e) => Z(e, n)),
				level: a
			} : i.value && (r[o] = {
				children: [],
				lazy: !0,
				level: a
			});
		}, c.value, o.value, i.value), r;
	}, _ = (e = !1, r) => {
		r ||= d.store?.states.defaultExpandAll.value;
		let a = p.value, o = h.value, s = Object.keys(a), c = {};
		if (s.length) {
			let l = f(n), u = [], d = (n, i) => {
				if (e) return t.value ? r || t.value.includes(i) : !!(r || n?.expanded);
				{
					let e = r || t.value && t.value.includes(i);
					return !!(n?.expanded || e);
				}
			};
			s.forEach((e) => {
				let t = l[e], n = { ...a[e] };
				if (n.expanded = d(t, e), n.lazy) {
					let { loaded: r = !1, loading: i = !1 } = t || {};
					n.loaded = !!r, n.loading = !!i, u.push(e);
				}
				c[e] = n;
			});
			let p = Object.keys(o);
			i.value && p.length && u.length && p.forEach((e) => {
				let t = l[e], n = o[e].children;
				if (u.includes(e)) {
					if (c[e].children?.length !== 0) throw Error("[ElTable]children must be an empty array.");
					c[e].children = n;
				} else {
					let { loaded: r = !1, loading: i = !1 } = t || {};
					c[e] = {
						lazy: !0,
						loaded: !!r,
						loading: !!i,
						expanded: d(t, e),
						children: n,
						level: void 0
					};
				}
			});
		}
		n.value = c, d.store?.updateTableScrollY();
	};
	s(() => t.value, () => {
		_(!0);
	}, { deep: !0 }), s(() => p.value, () => {
		_();
	}), s(() => h.value, () => {
		_();
	});
	let v = (e) => {
		t.value = e, _();
	}, y = (e) => i.value && e && "loaded" in e && !e.loaded, b = (t, r) => {
		d.store.assertRowKey();
		let i = e.rowKey.value, a = Z(t, i), o = a && n.value[a];
		if (a && o && "expanded" in o) {
			let e = o.expanded;
			r = G(r) ? !o.expanded : r, n.value[a].expanded = r, e !== r && d.emit("expand-change", t, r), r && y(o) && S(t, a, o), d.store.updateTableScrollY();
		}
	}, x = (t) => {
		d.store.assertRowKey();
		let r = e.rowKey.value, i = Z(t, r), a = n.value[i];
		y(a) ? S(t, i, a) : b(t, void 0);
	}, S = (e, t, r) => {
		let { load: i } = d.props;
		i && !n.value[t].loaded && (n.value[t].loading = !0, i(e, r, (r) => {
			if (!m(r)) throw TypeError("[ElTable] data must be an array");
			n.value[t].loading = !1, n.value[t].loaded = !0, n.value[t].expanded = !0, r.length && (a.value = {
				...a.value,
				[t]: r
			}), d.emit("expand-change", e, !0);
		}));
	};
	return {
		loadData: S,
		loadOrToggle: x,
		toggleTreeExpansion: b,
		updateTreeExpandKeys: v,
		updateTreeData: _,
		updateKeyChildren: (e, t) => {
			let { lazy: n, rowKey: r } = d.props;
			if (n) {
				if (!r) throw Error("[Table] rowKey is required in updateKeyChild");
				a.value[e] && (a.value = {
					...a.value,
					[e]: t
				});
			}
		},
		normalize: g,
		states: {
			expandRowKeys: t,
			treeData: n,
			indent: r,
			lazy: i,
			lazyTreeNodeMap: a,
			lazyColumnIdentifier: o,
			childrenColumnName: c,
			checkStrictly: l
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/store/watcher.mjs
var $t = (e, t) => {
	let n = t.sortingColumn;
	return !n || l(n.sortable) ? e : Ot(e, t.sortProp, t.sortOrder, n.sortMethod, n.sortBy);
}, en = (e) => {
	let t = [];
	return e.forEach((e) => {
		e.children && e.children.length > 0 ? t.push.apply(t, en(e.children)) : t.push(e);
	}), t;
};
function tn() {
	let e = u(), { size: t } = g(e.proxy?.$props), n = z(null), r = z([]), i = z([]), a = z(!1), o = z([]), c = z([]), d = z([]), h = z([]), _ = z([]), v = z([]), y = z([]), b = z([]), x = [], S = z(0), C = z(0), w = z(0), E = z(!1), D = z([]), O = z({}), k = z(!1), A = z(!1), j = z(null), M = z(null), ee = z({}), N = z(null), P = z(null), F = z(null), te = z(null), I = z(null), L = [], R = T(() => n.value ? Mt(D.value, n.value) : void 0), B = (t) => {
		let { childrenColumnName: r, lazyTreeNodeMap: i } = e.store.states, a = t[r.value] ?? [];
		if (!n.value) return a;
		let o = Z(t, n.value);
		return [...i.value?.[o] ?? [], ...a];
	};
	s(r, () => {
		e.state && (ae(!1), e.props.tableLayout === "auto" && e.refs.tableHeaderRef?.updateFixedColumnStyle());
	}, { deep: !0 });
	let ne = () => {
		if (!n.value) throw Error("[ElTable] prop row-key is required");
	}, re = (e) => {
		e.children?.forEach((t) => {
			t.fixed = e.fixed, re(t);
		});
	}, ie = () => {
		o.value.forEach((e) => {
			re(e);
		}), h.value = o.value.filter((e) => [!0, "left"].includes(e.fixed));
		let e = o.value.find((e) => e.type === "selection"), t;
		e && e.fixed !== "right" && !h.value.includes(e) && o.value.indexOf(e) === 0 && h.value.length && (h.value.unshift(e), t = !0), _.value = o.value.filter((e) => e.fixed === "right");
		let n = o.value.filter((e) => (!t || e.type !== "selection") && !e.fixed);
		c.value = Array.from(h.value).concat(n).concat(_.value);
		let r = en(n), i = en(h.value), s = en(_.value);
		S.value = r.length, C.value = i.length, w.value = s.length, d.value = Array.from(i).concat(r).concat(s), a.value = h.value.length > 0 || _.value.length > 0;
	}, ae = (t, n = !1) => {
		t && ie(), n ? e.state.doLayout() : e.state.debouncedUpdateLayout();
	}, oe = (e) => R.value ? !!R.value[Z(e, n.value)] : D.value.includes(e), se = T(() => {
		let e = /* @__PURE__ */ new Map();
		if (!n.value || !j.value) return e;
		let t = 0, i = (r) => {
			m(r) && r.forEach((r) => {
				let a = Z(r, n.value);
				e.set(a, t), t += 1;
				let o = B(r);
				o.length && i(o);
			});
		};
		return i(r.value || []), e;
	}), V = (t = {}) => {
		let { emitChange: i = !0 } = t;
		if (Y.checkStrictly.value || !n.value) {
			O.value = {}, L = [];
			return;
		}
		let a = n.value, o = t.rowIndexMap ?? se.value, s = j.value, c = /* @__PURE__ */ new WeakMap(), l = (e) => {
			let t = c.get(e);
			if (t) return t;
			let n = Z(e, a);
			return c.set(e, n), n;
		}, u = {}, d = [], f = new Set(D.value.map((e) => l(e))), p = [], h = !1, g = (e, t, n) => {
			let r = f.has(t);
			n && !r ? (p.push(e), f.add(t), h = !0) : !n && r && (f.delete(t), h = !0);
		}, _ = (e) => {
			let t = 0, n = 0;
			return m(e) && e.forEach((e) => {
				let r = l(e), i = B(e), a = 0, c = 0;
				if (i.length) {
					let e = _(i);
					a = e.selectedCount, c = e.selectableCount;
				}
				let p = !s || s.call(null, e, o.get(r) ?? 0);
				if (p && c > 0) {
					let t = a === c;
					!t && a !== 0 && (u[r] = !0, d.push(e)), g(e, r, t);
				}
				p && (n += 1, f.has(r) && (t += 1)), t += a, n += c;
			}), {
				selectedCount: t,
				selectableCount: n
			};
		};
		if (_(r.value || []), h) {
			let e = D.value.filter((e) => f.has(l(e)));
			p.forEach((t) => {
				f.has(l(t)) && e.push(t);
			}), D.value = e;
		}
		O.value = u, L = d, h && i && e.emit("selection-change", D.value ? D.value.slice() : []);
	}, ce = () => {
		E.value = !1;
		let t = D.value;
		D.value = [], O.value = {}, L = [], t.length && e.emit("selection-change", []);
	}, le = () => {
		let t;
		if (n.value) {
			t = [];
			let i = e?.store?.states?.childrenColumnName.value, a = Mt(r.value, n.value, !0, i), { lazyTreeNodeMap: o } = e.store.states;
			o.value && Object.entries(o.value).forEach(([e, t]) => {
				a[e] && t.forEach((e) => {
					let t = Z(e, n.value);
					a[t] || (a[t] = {
						row: e,
						index: -1
					});
				});
			});
			for (let e in R.value) p(R.value, e) && !a[e] && t.push(R.value[e].row);
		} else t = D.value.filter((e) => !r.value.includes(e));
		if (t.length) {
			let n = D.value.filter((e) => !t.includes(e));
			D.value = n, V({ emitChange: !1 }), e.emit("selection-change", [...n]);
		}
	}, H = () => (D.value || []).slice(), ue = () => L.slice(), U = (t, r, i) => {
		if (!n.value || Y.checkStrictly.value || !Y.lazy.value) return;
		let { lazyTreeNodeMap: a, childrenColumnName: o } = e.store.states, s = Z(t, n.value), c = a.value?.[s] ?? [], l = t[o.value] ?? [], u = {
			children: o.value,
			checkStrictly: !1
		};
		for (let e of c) {
			let t = i.get(Z(e, n.value)) ?? 0;
			Rt(D.value, e, r, u, j.value, t, n.value), U(e, r, i);
		}
		for (let e of l) U(e, r, i);
	}, de = (t, i, a = !0, o = !1) => {
		let s = {
			children: e?.store?.states?.childrenColumnName.value,
			checkStrictly: e?.store?.states?.checkStrictly.value
		};
		if (Rt(D.value, t, i, s, o ? void 0 : j.value, r.value.indexOf(t), n.value)) {
			Y.lazy.value && !Y.checkStrictly.value ? (U(t, i ?? oe(t), se.value), V({
				emitChange: !1,
				rowIndexMap: se.value
			})) : V({ emitChange: !1 });
			let n = (D.value || []).slice();
			a && e.emit("select", n, t), e.emit("selection-change", n);
		}
	}, fe = () => {
		let t = A.value ? !E.value : !(E.value || D.value.length);
		E.value = t;
		let n = !1, i = 0, a = e?.store?.states?.rowKey.value, { childrenColumnName: o } = e.store.states, s = {
			children: o.value,
			checkStrictly: !1
		};
		r.value.forEach((e, r) => {
			let o = r + i;
			Rt(D.value, e, t, s, j.value, o, a) && (n = !0), i += he(Z(e, a));
		});
		let c = se.value;
		if (Y.lazy.value && !Y.checkStrictly.value && a) for (let e of Object.values(Y.lazyTreeNodeMap.value)) for (let r of e) {
			let e = c.get(Z(r, a)) ?? 0;
			Rt(D.value, r, t, s, j.value, e, a) && (n = !0), U(r, t, c);
		}
		V({
			emitChange: !1,
			rowIndexMap: c
		}), n && e.emit("selection-change", D.value ? [...D.value] : []), e.emit("select-all", (D.value || []).slice());
	}, pe = () => {
		if (r.value?.length === 0) {
			E.value = !1;
			return;
		}
		let e = 0, t = 0, n = (r) => {
			for (let i of r) {
				let r = j.value && j.value.call(null, i, e);
				if (oe(i)) t++;
				else if (!j.value || r) return !1;
				e++;
				let a = B(i);
				if (a.length && !n(a)) return !1;
			}
			return !0;
		}, i = n(r.value || []);
		E.value = t !== 0 && i;
	}, me = (e) => {
		if (!n.value) return !1;
		let t = Z(e, n.value);
		return !!O.value[t];
	}, he = (t) => {
		if (!e || !e.store) return 0;
		let { treeData: n } = e.store.states, r = 0, i = n.value[t]?.children;
		return i && (r += i.length, i.forEach((e) => {
			r += he(e);
		})), r;
	}, ge = (e, t) => {
		let n = {};
		return Ae(e).forEach((e) => {
			ee.value[e.id] = t, n[e.columnKey || e.id] = t;
		}), n;
	}, _e = (e, t, n) => {
		P.value && P.value !== e && (P.value.order = null), P.value = e, F.value = t, te.value = n;
	}, W = () => {
		let e = f(i);
		Object.keys(ee.value).forEach((t) => {
			let n = ee.value[t];
			if (!n || n.length === 0) return;
			let r = kt({ columns: d.value }, t);
			r && r.filterMethod && (e = e.filter((e) => n.some((t) => r.filterMethod.call(null, t, e, r))));
		}), N.value = e;
	}, G = () => {
		r.value = $t(N.value ?? [], {
			sortingColumn: P.value,
			sortProp: F.value,
			sortOrder: te.value
		});
	}, ve = (e = void 0) => {
		e?.filter || W(), G();
	}, ye = (t) => {
		let { tableHeaderRef: n } = e.refs;
		if (!n) return;
		let r = Object.assign({}, n.filterPanels), i = Object.keys(r);
		if (i.length) {
			if (l(t) && (t = [t]), m(t)) {
				let n = t.map((e) => At({ columns: d.value }, e));
				i.forEach((e) => {
					let t = n.find((t) => t.id === e);
					t && (t.filteredValue = []);
				}), e.store.commit("filterChange", {
					column: n,
					values: [],
					silent: !0,
					multi: !0
				});
			} else i.forEach((e) => {
				let t = d.value.find((t) => t.id === e);
				t && (t.filteredValue = []);
			}), ee.value = {}, e.store.commit("filterChange", {
				column: {},
				values: [],
				silent: !0
			});
		}
	}, K = () => {
		P.value && (_e(null, null, null), e.store.commit("changeSortCondition", { silent: !0 }));
	}, { setExpandRowKeys: be, toggleRowExpansion: q, updateExpandRows: xe, states: Se, isRowExpanded: J } = Xt({
		data: r,
		rowKey: n
	}), { updateTreeExpandKeys: Ce, toggleTreeExpansion: we, updateTreeData: Te, updateKeyChildren: Ee, loadOrToggle: De, states: Y } = Qt({
		data: r,
		rowKey: n
	}), { updateCurrentRowData: Oe, updateCurrentRow: ke, setCurrentRowKey: je, states: Me } = Zt({
		data: r,
		rowKey: n
	});
	return s(() => Y.checkStrictly.value, (e) => {
		e ? (O.value = {}, L = []) : V({ emitChange: !1 }), pe();
	}), s(() => Y.lazyTreeNodeMap.value, () => {
		if (!Y.lazy.value || Y.checkStrictly.value || !n.value) return;
		let t = se.value, r = D.value.length;
		for (let e of Object.keys(Y.lazyTreeNodeMap.value)) R.value?.[e] && U(R.value[e].row, !0, t);
		let i = D.value.length !== r;
		V({
			emitChange: !i,
			rowIndexMap: t
		}), pe(), i && e.emit("selection-change", [...D.value]);
	}), {
		assertRowKey: ne,
		updateColumns: ie,
		scheduleLayout: ae,
		isSelected: oe,
		clearSelection: ce,
		cleanSelection: le,
		getSelectionRows: H,
		getHalfSelectionRows: ue,
		toggleRowSelection: de,
		_toggleAllSelection: fe,
		toggleAllSelection: null,
		updateAllSelected: pe,
		updateSelectionByChildren: V,
		getRowIndeterminate: me,
		updateFilters: ge,
		updateCurrentRow: ke,
		updateSort: _e,
		execFilter: W,
		execSort: G,
		execQuery: ve,
		clearFilter: ye,
		clearSort: K,
		toggleRowExpansion: q,
		setExpandRowKeysAdapter: (e) => {
			be(e), Ce(e);
		},
		setCurrentRowKey: je,
		toggleRowExpansionAdapter: (e, t) => {
			d.value.some(({ type: e }) => e === "expand") ? q(e, t) : we(e, t);
		},
		isRowExpanded: J,
		updateExpandRows: xe,
		updateCurrentRowData: Oe,
		loadOrToggle: De,
		updateTreeData: Te,
		updateKeyChildren: Ee,
		states: {
			tableSize: t,
			rowKey: n,
			data: r,
			_data: i,
			isComplex: a,
			_columns: o,
			originColumns: c,
			columns: d,
			fixedColumns: h,
			rightFixedColumns: _,
			leafColumns: v,
			fixedLeafColumns: y,
			rightFixedLeafColumns: b,
			updateOrderFns: x,
			leafColumnsLength: S,
			fixedLeafColumnsLength: C,
			rightFixedLeafColumnsLength: w,
			isAllSelected: E,
			selection: D,
			selectionIndeterminate: O,
			reserveSelection: k,
			selectOnIndeterminate: A,
			selectable: j,
			rowExpandable: M,
			filters: ee,
			filteredData: N,
			sortingColumn: P,
			sortProp: F,
			sortOrder: te,
			hoverRow: I,
			...Se,
			...Y,
			...Me
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/store/index.mjs
function nn(e, t) {
	return e.map((e) => e.id === t.id ? t : (e.children?.length && (e.children = nn(e.children, t)), e));
}
function rn(e) {
	e.forEach((e) => {
		e.no = e.getColumnIndex?.(), e.children?.length && rn(e.children);
	}), e.sort((e, t) => e.no - t.no);
}
function an() {
	let e = u(), t = tn(), n = J("table"), { t: r } = Re(), i = {
		setData(t, n) {
			let r = f(t._data) !== n;
			t.data.value = n, t._data.value = n, e.store.execQuery(), e.store.updateCurrentRowData(), e.store.updateExpandRows(), e.store.updateTreeData(e.store.states.defaultExpandAll.value), f(t.reserveSelection) ? e.store.assertRowKey() : r ? e.store.clearSelection() : e.store.cleanSelection(), e.store.updateSelectionByChildren({ emitChange: !1 }), e.store.updateAllSelected(), e.$ready && e.store.scheduleLayout();
		},
		insertColumn(t, n, r, i) {
			let a = f(t._columns), o = [];
			r ? (r && !r.children && (r.children = []), r.children?.push(n), o = nn(a, r)) : (a.push(n), o = a), rn(o), t._columns.value = o, t.updateOrderFns.push(i), n.type === "selection" && (t.selectable.value = n.selectable, t.reserveSelection.value = n.reserveSelection), e.$ready && (e.store.updateColumns(), e.store.scheduleLayout());
		},
		updateColumnOrder(t, n) {
			n.getColumnIndex?.() !== n.no && (rn(t._columns.value), e.$ready && e.store.updateColumns());
		},
		removeColumn(t, n, r, i) {
			let a = f(t._columns) || [];
			if (r) r.children?.splice(r.children.findIndex((e) => e.id === n.id), 1), I(() => {
				r.children?.length === 0 && delete r.children;
			}), t._columns.value = nn(a, r);
			else {
				let e = a.indexOf(n);
				e > -1 && (a.splice(e, 1), t._columns.value = a);
			}
			let o = t.updateOrderFns.indexOf(i);
			o > -1 && t.updateOrderFns.splice(o, 1), e.$ready && (e.store.updateColumns(), e.store.scheduleLayout());
		},
		sort(t, n) {
			let { prop: r, order: i, init: a } = n;
			if (r) {
				let n = f(t.columns).find((e) => e.property === r);
				n && (n.order = i, e.store.updateSort(n, r, i), e.store.commit("changeSortCondition", { init: a }));
			}
		},
		changeSortCondition(t, n) {
			let { sortingColumn: r, sortProp: i, sortOrder: a } = t, o = f(r), s = f(i), c = f(a);
			Ue(c) && (t.sortingColumn.value = null, t.sortProp.value = null), e.store.execQuery({ filter: !0 }), (!n || !(n.silent || n.init)) && e.emit("sort-change", {
				column: o,
				prop: s,
				order: c
			}), e.store.updateTableScrollY();
		},
		filterChange(t, n) {
			let { column: r, values: i, silent: a } = n, o = e.store.updateFilters(r, i);
			e.store.execQuery(), a || e.emit("filter-change", o), e.store.updateTableScrollY();
		},
		toggleAllSelection() {
			e.store.toggleAllSelection?.();
		},
		rowSelectedChanged(t, n) {
			e.store.toggleRowSelection(n), e.store.updateAllSelected();
		},
		setHoverRow(e, t) {
			e.hoverRow.value = t;
		},
		setCurrentRow(t, n) {
			e.store.updateCurrentRow(n);
		}
	}, a = function(t, ...n) {
		let r = e.store.mutations;
		if (r[t]) r[t].apply(e, [e.store.states, ...n]);
		else throw Error(`Action not found: ${t}`);
	}, o = function() {
		I(() => e.layout.updateScrollY.apply(e.layout));
	};
	return {
		ns: n,
		t: r,
		...t,
		mutations: i,
		commit: a,
		updateTableScrollY: o
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/store/helper.mjs
var on = {
	rowKey: "rowKey",
	defaultExpandAll: "defaultExpandAll",
	rowExpandable: "rowExpandable",
	selectOnIndeterminate: "selectOnIndeterminate",
	indent: "indent",
	lazy: "lazy",
	"treeProps.hasChildren": {
		key: "lazyColumnIdentifier",
		default: "hasChildren"
	},
	"treeProps.children": {
		key: "childrenColumnName",
		default: "children"
	},
	"treeProps.checkStrictly": {
		key: "checkStrictly",
		default: !1
	}
};
function sn(e, t) {
	if (!e) throw Error("Table is required.");
	let n = an();
	return n.toggleAllSelection = Me(n._toggleAllSelection, 10), Object.keys(on).forEach((e) => {
		ln(un(t, e), e, n);
	}), cn(n, t), n;
}
function cn(e, t) {
	Object.keys(on).forEach((n) => {
		s(() => un(t, n), (t) => {
			ln(t, n, e);
		});
	});
}
function ln(e, t, n) {
	let r = e, i = on[t];
	o(i) && (r ||= i.default, i = i.key), n.states[i].value = r;
}
function un(e, t) {
	if (t.includes(".")) {
		let n = t.split("."), r = e;
		return n.forEach((e) => {
			r = r[e];
		}), r;
	}
	return e[t];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-layout.mjs
var dn = class {
	constructor(e) {
		this.observers = [], this.table = null, this.store = null, this.columns = [], this.fit = !0, this.showHeader = !0, this.heightMap = {}, this.height = z(null), this.scrollX = z(!1), this.scrollY = z(!1), this.bodyWidth = z(null), this.fixedWidth = z(null), this.rightFixedWidth = z(null), this.gutterWidth = 0;
		for (let t in e) p(e, t) && (L(this[t]) ? this[t].value = e[t] : this[t] = e[t]);
		if (!this.table) throw Error("Table is required for Table Layout");
		if (!this.store) throw Error("Store is required for Table Layout");
	}
	updateScrollY() {
		let e = this.height.value;
		if (Ue(e)) return !1;
		let t = this.table.refs.scrollBarRef;
		if (this.table.vnode.el && t?.wrapRef) {
			let e = !0, n = this.scrollY.value;
			return e = t.wrapRef.scrollHeight > t.wrapRef.clientHeight, this.scrollY.value = e, n !== e;
		}
		return !1;
	}
	setHeight(e, t = "height") {
		if (!we) return;
		let n = this.table.vnode.el;
		if (e = It(e), this.height.value = Number(e), this.heightMap[t] = e, !n && (e || e === 0)) {
			I(() => {
				this.heightMap[t] === e && this.setHeight(e, t);
			});
			return;
		}
		n && H(e) ? (n.style[t] = `${e}px`, this.updateElsHeight()) : n && l(e) && (n.style[t] = e, this.updateElsHeight());
	}
	setMaxHeight(e) {
		this.setHeight(e, "max-height");
	}
	getFlattenColumns() {
		let e = [];
		return this.table.store.states.columns.value.forEach((t) => {
			t.isColumnGroup ? e.push.apply(e, t.columns) : e.push(t);
		}), e;
	}
	updateElsHeight() {
		this.updateScrollY(), this.notifyObservers("scrollable");
	}
	headerDisplayNone(e) {
		if (!e) return !0;
		let t = e;
		for (; t.tagName !== "DIV";) {
			if (getComputedStyle(t).display === "none") return !0;
			t = t.parentElement;
		}
		return !1;
	}
	updateColumnsWidth() {
		if (!we) return;
		let e = this.fit, t = this.table.vnode.el?.clientWidth, n = 0, r = this.getFlattenColumns(), i = r.filter((e) => !H(e.width));
		if (r.forEach((e) => {
			H(e.width) && e.realWidth && (e.realWidth = null);
		}), i.length > 0 && e) {
			if (r.forEach((e) => {
				n += Number(e.width || e.minWidth || 80);
			}), n <= t) {
				this.scrollX.value = !1;
				let e = t - n;
				if (i.length === 1) i[0].realWidth = Number(i[0].minWidth || 80) + e;
				else {
					let t = e / i.reduce((e, t) => e + Number(t.minWidth || 80), 0), n = 0;
					i.forEach((e, r) => {
						if (r === 0) return;
						let i = Math.floor(Number(e.minWidth || 80) * t);
						n += i, e.realWidth = Number(e.minWidth || 80) + i;
					}), i[0].realWidth = Number(i[0].minWidth || 80) + e - n;
				}
			} else this.scrollX.value = !0, i.forEach((e) => {
				e.realWidth = Number(e.minWidth);
			});
			this.bodyWidth.value = Math.max(n, t), this.table.state.resizeState.value.width = this.bodyWidth.value;
		} else r.forEach((e) => {
			e.realWidth = !e.width && !e.minWidth ? 80 : Number(e.width || e.minWidth), n += e.realWidth;
		}), this.scrollX.value = n > t, this.bodyWidth.value = n;
		let a = this.store.states.fixedColumns.value;
		if (a.length > 0) {
			let e = 0;
			a.forEach((t) => {
				e += Number(t.realWidth || t.width);
			}), this.fixedWidth.value = e;
		}
		let o = this.store.states.rightFixedColumns.value;
		if (o.length > 0) {
			let e = 0;
			o.forEach((t) => {
				e += Number(t.realWidth || t.width);
			}), this.rightFixedWidth.value = e;
		}
		this.notifyObservers("columns");
	}
	addObserver(e) {
		this.observers.push(e);
	}
	removeObserver(e) {
		let t = this.observers.indexOf(e);
		t !== -1 && this.observers.splice(t, 1);
	}
	notifyObservers(e) {
		this.observers.forEach((t) => {
			switch (e) {
				case "columns":
					t.state?.onColumnsChange(this);
					break;
				case "scrollable":
					t.state?.onScrollableChange(this);
					break;
				default: throw Error(`Table Layout don't have event ${e}.`);
			}
		});
	}
}, $ = Symbol("ElTable"), fn = (e) => {
	let t = [];
	return e.forEach((e) => {
		e.children ? (t.push(e), t.push.apply(t, fn(e.children))) : t.push(e);
	}), t;
}, pn = (e) => {
	let t = 1, n = (e, r) => {
		if (r && (e.level = r.level + 1, t < e.level && (t = e.level)), e.children) {
			let t = 0;
			e.children.forEach((r) => {
				n(r, e), t += r.colSpan;
			}), e.colSpan = t;
		} else e.colSpan = 1;
	};
	e.forEach((e) => {
		e.level = 1, n(e, void 0);
	});
	let r = [];
	for (let e = 0; e < t; e++) r.push([]);
	return fn(e).forEach((e) => {
		e.children ? (e.rowSpan = 1, e.children.forEach((e) => e.isSubColumn = !0)) : e.rowSpan = t - e.level + 1, r[e.level - 1].push(e);
	}), r;
};
function mn(e) {
	let t = c($), n = T(() => pn(e.store.states.originColumns.value));
	return {
		isGroup: T(() => {
			let e = n.value.length > 1;
			return e && t && (t.state.isGroup.value = !0), e;
		}),
		toggleAllSelection: (e) => {
			e.stopPropagation(), t?.store.commit("toggleAllSelection");
		},
		columnRows: n
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/filter-panel.vue_vue_type_script_lang.mjs
var hn = k({
	name: "ElTableFilterPanel",
	components: {
		ElCheckbox: Pe,
		ElCheckboxGroup: Ne,
		ElScrollbar: Ie,
		ElTooltip: ze,
		ElIcon: Se,
		ArrowDown: xe,
		ArrowUp: be
	},
	props: {
		placement: {
			type: String,
			default: "bottom-start"
		},
		store: { type: Object },
		column: { type: Object },
		upDataColumn: { type: Function },
		appendTo: Be.appendTo
	},
	setup(e) {
		let t = u(), { t: n } = Re(), r = J("table-filter"), i = t?.parent;
		e.column && !i.filterPanels.value[e.column.id] && (i.filterPanels.value[e.column.id] = t);
		let a = z(null), o = z(null), s = z(0), c = T(() => e.column && e.column.filters), l = T(() => e.column && e.column.filterClassName ? `${r.b()} ${e.column.filterClassName}` : r.b()), d = T({
			get: () => (e.column?.filteredValue || [])[0],
			set: (t) => {
				if (e.column) {
					let n = [...e.column.filteredValue ?? []];
					de(t) ? n.splice(0, 1) : n.splice(0, 1, t), e.upDataColumn?.("filteredValue", n);
				}
			}
		}), f = T({
			get() {
				return e.column && e.column.filteredValue || [];
			},
			set(t) {
				e.column && e.upDataColumn?.("filteredValue", t);
			}
		}), p = T(() => !e.column || e.column.filterMultiple), m = (e) => e.value === d.value, h = () => {
			a.value?.onClose();
		}, g = () => {
			y(f.value), h();
		}, _ = () => {
			f.value = [], y(f.value), h();
		}, v = (e, t) => {
			d.value = e, s.value = t, de(e) ? y([]) : y(f.value), h();
		}, y = (t) => {
			e.store?.commit("filterChange", {
				column: e.column,
				values: t
			}), e.store?.updateAllSelected();
		}, b = () => {
			o.value?.focus(), !p.value && S(), e.column && e.upDataColumn?.("filterOpened", !0);
		}, x = () => {
			e.column && e.upDataColumn?.("filterOpened", !1);
		}, S = () => {
			if (de(d)) {
				s.value = 0;
				return;
			}
			let e = (c.value || []).findIndex((e) => e.value === d.value);
			s.value = e >= 0 ? e + 1 : 0;
		};
		return {
			multiple: p,
			filterClassName: l,
			filteredValue: f,
			filterValue: d,
			filters: c,
			handleConfirm: g,
			handleReset: _,
			handleSelect: v,
			isPropAbsent: de,
			isActive: m,
			t: n,
			ns: r,
			tooltipRef: a,
			rootRef: o,
			checkedIndex: s,
			handleShowTooltip: b,
			handleHideTooltip: x,
			handleKeydown: (e) => {
				let t = se(e), n = (c.value ? c.value.length : 0) + 1, i = s.value, a = !0;
				switch (t) {
					case V.down:
					case V.right:
						i = (i + 1) % n;
						break;
					case V.up:
					case V.left:
						i = (i - 1 + n) % n;
						break;
					case V.tab:
						h(), a = !1;
						break;
					case V.enter:
					case V.space:
						if (i === 0) v(null, 0);
						else {
							let e = (c.value || [])[i - 1];
							e.value && v(e.value, i);
						}
						break;
					default: a = !1;
				}
				a && e.preventDefault(), s.value = i, o.value?.querySelector(`.${r.e("list-item")}:nth-child(${i + 1})`)?.focus();
			}
		};
	}
}), gn = ["disabled"], _n = ["tabindex", "aria-checked"], vn = [
	"tabindex",
	"aria-checked",
	"onClick"
], yn = ["aria-label"];
function bn(t, n, a, o, s, c) {
	let l = h("el-checkbox"), u = h("el-checkbox-group"), d = h("el-scrollbar"), f = h("arrow-up"), p = h("arrow-down"), m = h("el-icon"), g = h("el-tooltip");
	return A(), R(g, {
		ref: "tooltipRef",
		offset: 0,
		placement: t.placement,
		"show-arrow": !1,
		trigger: "click",
		role: "dialog",
		teleported: "",
		effect: "light",
		pure: "",
		loop: "",
		"popper-class": t.filterClassName,
		persistent: "",
		"append-to": t.appendTo,
		onShow: t.handleShowTooltip,
		onHide: t.handleHideTooltip
	}, {
		content: N(() => [t.multiple ? (A(), x("div", {
			key: 0,
			ref: "rootRef",
			tabindex: "-1",
			class: e(t.ns.e("multiple"))
		}, [b("div", { class: e(t.ns.e("content")) }, [r(d, { "wrap-class": t.ns.e("wrap") }, {
			default: N(() => [r(u, {
				modelValue: t.filteredValue,
				"onUpdate:modelValue": n[0] ||= (e) => t.filteredValue = e,
				class: e(t.ns.e("checkbox-group"))
			}, {
				default: N(() => [(A(!0), x(M, null, S(t.filters, (e) => (A(), R(l, {
					key: e.value,
					value: e.value
				}, {
					default: N(() => [i(F(e.text), 1)]),
					_: 2
				}, 1032, ["value"]))), 128))]),
				_: 1
			}, 8, ["modelValue", "class"])]),
			_: 1
		}, 8, ["wrap-class"])], 2), b("div", { class: e(t.ns.e("bottom")) }, [b("button", {
			class: e(t.ns.is("disabled", t.filteredValue.length === 0)),
			disabled: t.filteredValue.length === 0,
			type: "button",
			onClick: n[1] ||= (...e) => t.handleConfirm && t.handleConfirm(...e)
		}, F(t.t("el.table.confirmFilter")), 11, gn), b("button", {
			type: "button",
			onClick: n[2] ||= (...e) => t.handleReset && t.handleReset(...e)
		}, F(t.t("el.table.resetFilter")), 1)], 2)], 2)) : (A(), x("ul", {
			key: 1,
			ref: "rootRef",
			tabindex: "-1",
			role: "radiogroup",
			class: e(t.ns.e("list")),
			onKeydown: n[4] ||= (...e) => t.handleKeydown && t.handleKeydown(...e)
		}, [b("li", {
			role: "radio",
			class: e([t.ns.e("list-item"), t.ns.is("active", t.isPropAbsent(t.filterValue))]),
			tabindex: t.checkedIndex === 0 ? 0 : -1,
			"aria-checked": t.isPropAbsent(t.filterValue),
			onClick: n[3] ||= (e) => t.handleSelect(null, 0)
		}, F(t.t("el.table.clearFilter")), 11, _n), (A(!0), x(M, null, S(t.filters, (n, r) => (A(), x("li", {
			key: n.value,
			role: "radio",
			class: e([t.ns.e("list-item"), t.ns.is("active", t.isActive(n))]),
			tabindex: t.checkedIndex === r + 1 ? 0 : -1,
			"aria-checked": t.isActive(n),
			onClick: (e) => t.handleSelect(n.value, r + 1)
		}, F(n.text), 11, vn))), 128))], 34))]),
		default: N(() => [b("button", {
			type: "button",
			class: e(`${t.ns.namespace.value}-table__column-filter-trigger`),
			"aria-label": t.t("el.table.filterLabel", { column: t.column?.label || "" })
		}, [r(m, null, {
			default: N(() => [B(t.$slots, "filter-icon", {}, () => [t.column?.filterOpened ? (A(), R(f, { key: 0 })) : (A(), R(p, { key: 1 }))])]),
			_: 3
		})], 10, yn)]),
		_: 3
	}, 8, [
		"placement",
		"popper-class",
		"append-to",
		"onShow",
		"onHide"
	]);
}
var xn = /* @__PURE__ */ Le(hn, [["render", bn]]);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/layout-observer.mjs
function Sn(e) {
	let t = u();
	te(() => {
		n.value.addObserver(t);
	}), C(() => {
		r(n.value), i(n.value);
	}), ee(() => {
		r(n.value), i(n.value);
	}), w(() => {
		n.value.removeObserver(t);
	});
	let n = T(() => {
		let t = e.layout;
		if (!t) throw Error("Can not find table layout.");
		return t;
	}), r = (t) => {
		let n = e.vnode.el?.querySelectorAll("colgroup > col") || [];
		if (!n.length) return;
		let r = t.getFlattenColumns(), i = {};
		r.forEach((e) => {
			i[e.id] = e;
		});
		for (let e = 0, t = n.length; e < t; e++) {
			let t = n[e], r = i[t.getAttribute("name")];
			r && t.setAttribute("width", r.realWidth || r.width);
		}
	}, i = (t) => {
		let n = e.vnode.el?.querySelectorAll("colgroup > col[name=gutter]") || [];
		for (let e = 0, r = n.length; e < r; e++) n[e].setAttribute("width", t.scrollY.value ? t.gutterWidth : "0");
		let r = e.vnode.el?.querySelectorAll("th.gutter") || [];
		for (let e = 0, n = r.length; e < n; e++) {
			let n = r[e];
			n.style.width = t.scrollY.value ? `${t.gutterWidth}px` : "0", n.style.display = t.scrollY.value ? "" : "none";
		}
	};
	return {
		tableLayout: n.value,
		onColumnsChange: r,
		onScrollableChange: i
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-header/event-helper.mjs
function Cn(e, t) {
	let n = u(), r = c($), i = (e) => {
		e.stopPropagation();
	}, a = (e, t) => {
		!t.filters && t.sortable ? g(e, t, !1) : t.filterable && !t.sortable && i(e), r?.emit("header-click", t, e);
	}, o = (e, t) => {
		r?.emit("header-contextmenu", t, e);
	}, s = z(null), l = z(!1), d = z(), f = (i, a) => {
		if (we && !(a.children && a.children.length > 0) && s.value && e.border && s.value.id === a.id) {
			l.value = !0;
			let o = r;
			t("set-drag-visible", !0);
			let c = (o?.vnode.el)?.getBoundingClientRect().left, u = n?.vnode?.el?.querySelector(`th.${a.id}`), f = u.getBoundingClientRect(), p = f.left - c + 30;
			K(u, "noclick"), d.value = {
				startMouseLeft: i.clientX,
				startLeft: f.right - c,
				startColumnLeft: f.left - c,
				tableLeft: c
			};
			let m = o?.refs.resizeProxy;
			m.style.left = `${d.value.startLeft}px`, document.onselectstart = function() {
				return !1;
			}, document.ondragstart = function() {
				return !1;
			};
			let h = (e) => {
				let t = e.clientX - d.value.startMouseLeft, n = d.value.startLeft + t;
				m.style.left = `${Math.max(p, n)}px`;
			}, g = () => {
				if (l.value) {
					let { startColumnLeft: n, startLeft: r } = d.value;
					a.width = a.realWidth = Number.parseInt(m.style.left, 10) - n, o?.emit("header-dragend", a.width, r - n, a, i), requestAnimationFrame(() => {
						e.store.scheduleLayout(!1, !0);
					}), document.body.style.cursor = "", l.value = !1, s.value = null, d.value = void 0, t("set-drag-visible", !1);
				}
				document.removeEventListener("mousemove", h), document.removeEventListener("mouseup", g), document.onselectstart = null, document.ondragstart = null, setTimeout(() => {
					q(u, "noclick");
				}, 0);
			};
			document.addEventListener("mousemove", h), document.addEventListener("mouseup", g);
		}
	}, p = (t, n) => {
		if (!e.border || n.children && n.children.length > 0) return;
		let r = t.target, i = pe(r) ? r.closest("th") : null;
		if (!i) return;
		let a = ge(i, "is-sortable");
		if (a) {
			let e = l.value ? "col-resize" : "";
			i.style.cursor = e;
			let t = i.querySelector(".caret-wrapper");
			t && (t.style.cursor = e);
		}
		if (!n.resizable || l.value) {
			s.value = null;
			return;
		}
		let o = i.getBoundingClientRect(), c = i.parentNode?.lastElementChild === i, u = e.allowDragLastColumn || !c, d = o.width > 12 && o.right - t.clientX < 8 && u, f = d ? "col-resize" : "";
		document.body.style.cursor = f, s.value = d ? n : null, a && (i.style.cursor = f);
	}, m = () => {
		we && !l.value && (document.body.style.cursor = "");
	}, h = ({ order: e, sortOrders: t }) => {
		if (e === "") return t[0];
		let n = t.indexOf(e || null);
		return t[n > t.length - 2 ? 0 : n + 1];
	}, g = (t, n, i) => {
		t.stopPropagation();
		let a = n.order === i ? null : i || h(n), o = t.target?.closest("th");
		if (o && ge(o, "noclick")) {
			q(o, "noclick");
			return;
		}
		if (!n.sortable) return;
		let s = t.currentTarget;
		if (["ascending", "descending"].some((e) => ge(s, e) && !n.sortOrders.includes(e))) return;
		let c = e.store.states, l = c.sortProp.value, u, d = c.sortingColumn.value;
		(d !== n || d === n && Ue(d.order)) && (d && (d.order = null), c.sortingColumn.value = n, l = n.property ?? null), u = n.order = a || null, c.sortProp.value = l, c.sortOrder.value = u, r?.store.commit("changeSortCondition");
	};
	return {
		handleHeaderClick: a,
		handleHeaderContextMenu: o,
		handleMouseDown: f,
		handleMouseMove: p,
		handleMouseOut: m,
		handleSortClick: g,
		handleFilterClick: i
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-header/style.helper.mjs
function wn(e) {
	let t = c($), r = J("table");
	return {
		getHeaderRowStyle: (e) => {
			let r = t?.props.headerRowStyle;
			return n(r) ? r.call(null, { rowIndex: e }) : r;
		},
		getHeaderRowClass: (e) => {
			let r = [], i = t?.props.headerRowClassName;
			return l(i) ? r.push(i) : n(i) && r.push(i.call(null, { rowIndex: e })), r.join(" ");
		},
		getHeaderCellStyle: (r, i, a, o) => {
			let s = t?.props.headerCellStyle ?? {};
			n(s) && (s = s.call(null, {
				rowIndex: r,
				columnIndex: i,
				row: a,
				column: o
			}));
			let c = qt(i, o.fixed, e.store, a);
			return Jt(c, "left"), Jt(c, "right"), Object.assign({}, s, c);
		},
		getHeaderCellClass: (i, a, o, s) => {
			let c = Gt(r.b(), a, s.fixed, e.store, o), u = [
				s.id,
				s.order,
				s.headerAlign,
				s.className,
				s.labelClassName,
				...c
			];
			s.children || u.push("is-leaf"), s.sortable && u.push("is-sortable");
			let d = t?.props.headerCellClassName;
			return l(d) ? u.push(d) : n(d) && u.push(d.call(null, {
				rowIndex: i,
				columnIndex: a,
				row: o,
				column: s
			})), u.push(r.e("cell")), u.filter((e) => !!e).join(" ");
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-header/index.mjs
var Tn = k({
	name: "ElTableHeader",
	components: { ElCheckbox: Pe },
	props: {
		fixed: {
			type: String,
			default: ""
		},
		store: {
			required: !0,
			type: Object
		},
		border: Boolean,
		defaultSort: {
			type: Object,
			default: () => ({
				prop: "",
				order: ""
			})
		},
		appendFilterPanelTo: { type: String },
		allowDragLastColumn: { type: Boolean }
	},
	setup(e, { emit: t }) {
		let n = u(), r = c($), i = J("table"), a = z({}), { onColumnsChange: o, onScrollableChange: l } = Sn(r), d = r?.props.tableLayout === "auto", f = E(/* @__PURE__ */ new Map()), p = z(), m, h = () => {
			m &&= (clearTimeout(m), void 0), m = setTimeout(() => {
				m = void 0;
				let e = p.value;
				e && f.size > 0 && (f.forEach((t, n) => {
					let r = e.querySelector(`.${n.replace(/\s/g, ".")}`);
					r && (t.width = r.getBoundingClientRect().width || t.width);
				}), f.clear());
			});
		};
		s(f, h), O(() => {
			m &&= (clearTimeout(m), void 0);
		}), C(async () => {
			await I(), await I();
			let { prop: t, order: n } = e.defaultSort;
			r?.store.commit("sort", {
				prop: t,
				order: n,
				init: !0
			}), h();
		});
		let { handleHeaderClick: g, handleHeaderContextMenu: _, handleMouseDown: v, handleMouseMove: y, handleMouseOut: b, handleSortClick: x, handleFilterClick: S } = Cn(e, t), { getHeaderRowStyle: w, getHeaderRowClass: T, getHeaderCellStyle: D, getHeaderCellClass: k } = wn(e), { isGroup: A, toggleAllSelection: j, columnRows: M } = mn(e), { t: ee } = Re();
		return n.state = {
			onColumnsChange: o,
			onScrollableChange: l
		}, n.filterPanels = a, {
			ns: i,
			t: ee,
			filterPanels: a,
			onColumnsChange: o,
			onScrollableChange: l,
			columnRows: M,
			getHeaderRowClass: T,
			getHeaderRowStyle: w,
			getHeaderCellClass: k,
			getHeaderCellStyle: D,
			handleHeaderClick: g,
			handleHeaderContextMenu: _,
			handleMouseDown: v,
			handleMouseMove: y,
			handleMouseOut: b,
			handleSortClick: x,
			handleFilterClick: S,
			isGroup: A,
			toggleAllSelection: j,
			saveIndexSelection: f,
			isTableLayoutAuto: d,
			theadRef: p,
			updateFixedColumnStyle: h
		};
	},
	render() {
		let { ns: e, t: n, isGroup: r, columnRows: i, getHeaderCellStyle: a, getHeaderCellClass: o, getHeaderRowClass: s, getHeaderRowStyle: c, handleHeaderClick: l, handleHeaderContextMenu: u, handleMouseDown: d, handleMouseMove: f, handleSortClick: p, handleMouseOut: m, store: h, $parent: g, saveIndexSelection: _, isTableLayoutAuto: v } = this, y = 1;
		return t("thead", {
			ref: "theadRef",
			class: e.is("group", r)
		}, i.map((e, r) => t("tr", {
			class: s(r),
			key: r,
			style: c(r)
		}, e.map((i, s) => {
			i.rowSpan > y && (y = i.rowSpan);
			let c = o(r, s, e, i);
			return v && i.fixed && _.set(c, i), t("th", {
				class: c,
				colspan: i.colSpan,
				key: `${i.id}-thead`,
				rowspan: i.rowSpan,
				scope: i.colSpan > 1 ? "colgroup" : "col",
				ariaSort: i.sortable ? i.order : void 0,
				style: a(r, s, e, i),
				onClick: (e) => {
					e.currentTarget?.classList.contains("noclick") || l(e, i);
				},
				onContextmenu: (e) => u(e, i),
				onMousedown: (e) => d(e, i),
				onMousemove: (e) => f(e, i),
				onMouseout: m
			}, [t("div", { class: ["cell", i.filteredValue && i.filteredValue.length > 0 ? "highlight" : ""] }, [
				i.renderHeader ? i.renderHeader({
					column: i,
					$index: s,
					store: h,
					_self: g
				}) : i.label,
				i.sortable && t("button", {
					type: "button",
					class: "caret-wrapper",
					"aria-label": n("el.table.sortLabel", { column: i.label || "" }),
					onClick: (e) => p(e, i)
				}, [t("i", {
					onClick: (e) => p(e, i, "ascending"),
					class: "sort-caret ascending"
				}), t("i", {
					onClick: (e) => p(e, i, "descending"),
					class: "sort-caret descending"
				})]),
				i.filterable && t(xn, {
					store: h,
					placement: i.filterPlacement || "bottom-start",
					appendTo: g?.appendFilterPanelTo,
					column: i,
					upDataColumn: (e, t) => {
						i[e] = t;
					}
				}, { "filter-icon": () => i.renderFilterIcon ? i.renderFilterIcon({ filterOpened: i.filterOpened }) : null })
			])]);
		}))));
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-body/events-helper.mjs
function En(e) {
	let n = c($), r = z(""), i = z(t("div")), a = (t, r, i) => {
		let a = n, o = Dt(t), s = null, c = a?.vnode.el?.dataset.prefix;
		o && (s = jt({ columns: e.store?.states.columns.value ?? [] }, o, c), s && a?.emit(`cell-${i}`, r, s, o, t)), a?.emit(`row-${i}`, r, s, t);
	}, o = (e, t) => {
		a(e, t, "dblclick");
	}, s = (t, n) => {
		e.store?.commit("setCurrentRow", n), a(t, n, "click");
	}, l = (e, t) => {
		a(e, t, "contextmenu");
	}, u = Me((t) => {
		e.store?.commit("setHoverRow", t);
	}, 30), d = Me(() => {
		e.store?.commit("setHoverRow", null);
	}, 30), f = (e) => {
		let t = window.getComputedStyle(e, null);
		return {
			left: Number.parseInt(t.paddingLeft, 10) || 0,
			right: Number.parseInt(t.paddingRight, 10) || 0,
			top: Number.parseInt(t.paddingTop, 10) || 0,
			bottom: Number.parseInt(t.paddingBottom, 10) || 0
		};
	}, p = (e, t, n) => {
		let r = t?.target?.parentNode;
		for (; e > 1 && (r = r?.nextSibling, r && r.nodeName === "TR");) n(r, "hover-row hover-fixed-row"), e--;
	};
	return {
		handleDoubleClick: o,
		handleClick: s,
		handleContextMenu: l,
		handleMouseEnter: u,
		handleMouseLeave: d,
		handleCellMouseEnter: (t, r, i) => {
			if (!n) return;
			let a = n, o = Dt(t), s = a?.vnode.el?.dataset.prefix, c = null;
			if (o) {
				if (c = jt({ columns: e.store?.states.columns.value ?? [] }, o, s), !c) return;
				o.rowSpan > 1 && p(o.rowSpan, t, K);
				let n = a.hoverState = {
					cell: o,
					column: c,
					row: r
				};
				a?.emit("cell-mouse-enter", n.row, n.column, n.cell, t);
			}
			if (!i) {
				Q?.trigger === o && Q?.();
				return;
			}
			let l = t.target.querySelector(".cell");
			if (!(ge(l, `${s}-tooltip`) && l.childNodes.length && l.textContent?.trim())) return;
			let u = document.createRange();
			u.setStart(l, 0), u.setEnd(l, l.childNodes.length);
			let { width: d, height: m } = u.getBoundingClientRect(), { width: h, height: g } = l.getBoundingClientRect(), { top: _, left: v, right: y, bottom: b } = f(l), x = v + y, S = _ + b;
			Fe(d + x, h) || Fe(m + S, g) || Fe(l.scrollWidth, h) ? Vt(i, (o?.innerText || o?.textContent) ?? "", r, c, o, a) : Q?.trigger === o && Q?.();
		},
		handleCellMouseLeave: (e) => {
			let t = Dt(e);
			if (!t) return;
			t.rowSpan > 1 && p(t.rowSpan, e, q);
			let r = n?.hoverState;
			n?.emit("cell-mouse-leave", r?.row, r?.column, r?.cell, e);
		},
		tooltipContent: r,
		tooltipTrigger: i
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-body/styles-helper.mjs
function Dn(e) {
	let t = c($), r = J("table");
	return {
		getRowStyle: (e, r) => {
			let i = t?.props.rowStyle;
			return n(i) ? i.call(null, {
				row: e,
				rowIndex: r
			}) : i || null;
		},
		getRowClass: (i, a, o) => {
			let s = [r.e("row")];
			t?.props.highlightCurrentRow && i === e.store?.states.currentRow.value && s.push("current-row"), e.stripe && o % 2 == 1 && s.push(r.em("row", "striped"));
			let c = t?.props.rowClassName;
			return l(c) ? s.push(c) : n(c) && s.push(c.call(null, {
				row: i,
				rowIndex: a
			})), s;
		},
		getCellStyle: (r, i, a, o) => {
			let s = t?.props.cellStyle, c = s ?? {};
			n(s) && (c = s.call(null, {
				rowIndex: r,
				columnIndex: i,
				row: a,
				column: o
			}));
			let l = qt(i, e?.fixed, e.store);
			return Jt(l, "left"), Jt(l, "right"), Object.assign({}, c, l);
		},
		getCellClass: (i, a, o, s, c) => {
			let u = Gt(r.b(), a, e?.fixed, e.store, void 0, c), d = [
				s.id,
				s.align,
				s.className,
				...u
			], f = t?.props.cellClassName;
			return l(f) ? d.push(f) : n(f) && d.push(f.call(null, {
				rowIndex: i,
				columnIndex: a,
				row: o,
				column: s
			})), d.push(r.e("cell")), d.filter((e) => !!e).join(" ");
		},
		getSpan: (e, r, i, a) => {
			let s = 1, c = 1, l = t?.props.spanMethod;
			if (n(l)) {
				let t = l({
					row: e,
					column: r,
					rowIndex: i,
					columnIndex: a
				});
				m(t) ? (s = t[0], c = t[1]) : o(t) && (s = t.rowspan, c = t.colspan);
			}
			return {
				rowspan: s,
				colspan: c
			};
		},
		getColspanRealWidth: (e, t, n) => {
			if (t < 1) return e[n].realWidth;
			let r = e.map(({ realWidth: e, width: t }) => e || t).slice(n, n + t);
			return Number(r.reduce((e, t) => Number(e) + Number(t), -1));
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-body/td-wrapper.vue_vue_type_script_setup_true_lang.mjs
var On = ["colspan", "rowspan"], kn = /* @__PURE__ */ k({
	name: "TableTdWrapper",
	__name: "td-wrapper",
	props: {
		colspan: {
			type: Number,
			default: 1
		},
		rowspan: {
			type: Number,
			default: 1
		}
	},
	setup(e) {
		return (t, n) => (A(), x("td", {
			colspan: e.colspan,
			rowspan: e.rowspan
		}, [B(t.$slots, "default")], 8, On));
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-body/render-helper.mjs
function An(e) {
	let n = c($), r = J("table"), { handleDoubleClick: i, handleClick: a, handleContextMenu: o, handleMouseEnter: s, handleMouseLeave: l, handleCellMouseEnter: u, handleCellMouseLeave: d, tooltipContent: f, tooltipTrigger: p } = En(e), { getRowStyle: m, getRowClass: h, getCellStyle: g, getCellClass: _, getSpan: v, getColspanRealWidth: y } = Dn(e), b = -1, x = T(() => e.store?.states.columns.value.findIndex(({ type: e }) => e === "default")), S = (e, t) => {
		let r = n?.props?.rowKey;
		return r ? Z(e, r) : t;
	}, C = (c, f, p, C = !1) => {
		let { tooltipEffect: T, tooltipOptions: E, store: D } = e, { indent: O, columns: k } = D.states, A = [], j = !0;
		return p && (A.push(r.em("row", `level-${p.level}`)), j = !!p.display), f === 0 && (b = -1), e.stripe && j && b++, A.push(...h(c, f, b)), t("tr", {
			style: [j ? null : { display: "none" }, m(c, f)],
			class: A,
			key: S(c, f),
			onDblclick: (e) => i(e, c),
			onClick: (e) => a(e, c),
			onContextmenu: (e) => o(e, c),
			onMouseenter: () => s(f),
			onMouseleave: l
		}, k.value.map((r, i) => {
			let { rowspan: a, colspan: o } = v(c, r, f, i);
			if (!a || !o) return null;
			let s = Object.assign({}, r);
			s.realWidth = y(k.value, o, i);
			let l = {
				store: D,
				_self: e.context || n,
				column: s,
				row: c,
				$index: f,
				cellIndex: i,
				expanded: C
			};
			i === x.value && p && (l.treeNode = {
				indent: p.level && p.level * O.value,
				level: p.level
			}, Ce(p.expanded) && (l.treeNode.expanded = p.expanded, "loading" in p && (l.treeNode.loading = p.loading), "noLazyChildren" in p && (l.treeNode.noLazyChildren = p.noLazyChildren)));
			let m = `${S(c, f)},${i}`, h = s.columnKey || s.rawColumnKey || "", b = r.showOverflowTooltip && ke({ effect: T }, E, r.showOverflowTooltip);
			return t(kn, {
				style: g(f, i, c, r),
				class: _(f, i, c, r, o - 1),
				key: `${h}${m}`,
				rowspan: a,
				colspan: o,
				onMouseenter: (e) => u(e, c, b),
				onMouseleave: d
			}, { default: () => w(i, r, l) });
		}));
	}, w = (e, t, n) => t.renderCell(n);
	return {
		wrappedRowRender: (i, a) => {
			let o = e.store, { isRowExpanded: s, assertRowKey: c } = o, { treeData: l, lazyTreeNodeMap: u, childrenColumnName: d, rowKey: f } = o.states, p = o.states.columns.value;
			if (p.some(({ type: e }) => e === "expand")) {
				let e = s(i), c = C(i, a, void 0, e), l = n?.renderExpanded;
				if (!l) return console.error("[Element Error]renderExpanded is required."), c;
				let u = [[c]];
				return (n.props.preserveExpandedContent || e) && u[0].push(t("tr", {
					key: `expanded-row__${c.key}`,
					style: { display: e ? "" : "none" }
				}, [t("td", {
					colspan: p.length,
					class: `${r.e("cell")} ${r.e("expanded-cell")}`
				}, [l({
					row: i,
					$index: a,
					store: o,
					expanded: e
				})])])), u;
			}
			if (Object.keys(l.value).length) {
				c();
				let e = Z(i, f.value), t = l.value[e], n = null;
				t && (n = {
					expanded: t.expanded,
					level: t.level,
					display: !0,
					noLazyChildren: void 0,
					loading: void 0
				}, Ce(t.lazy) && (n && Ce(t.loaded) && t.loaded && (n.noLazyChildren = !(t.children && t.children.length)), n.loading = t.loading));
				let r = [C(i, a, n ?? void 0)];
				if (t) {
					let n = 0, o = (e, i) => {
						e && e.length && i && e.forEach((e) => {
							let s = {
								display: i.display && i.expanded,
								level: i.level + 1,
								expanded: !1,
								noLazyChildren: !1,
								loading: !1
							}, c = Z(e, f.value);
							if (de(c)) throw Error("For nested data item, row-key is required.");
							t = { ...l.value[c] }, t && (s.expanded = t.expanded, t.level = t.level || s.level, t.display = !!(t.expanded && s.display), Ce(t.lazy) && (Ce(t.loaded) && t.loaded && (s.noLazyChildren = !(t.children && t.children.length)), s.loading = t.loading)), n++, r.push(C(e, a + n, s)), t && o(u.value[c] || e[d.value], t);
						});
					};
					t.display = !0, o(u.value[e] || i[d.value], t);
				}
				return r;
			}
			return C(i, a, void 0);
		},
		tooltipContent: f,
		tooltipTrigger: p
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-body/index.mjs
var jn = k({
	name: "ElTableBody",
	props: {
		store: {
			required: !0,
			type: Object
		},
		stripe: Boolean,
		tooltipEffect: String,
		tooltipOptions: { type: Object },
		context: {
			default: () => ({}),
			type: Object
		},
		rowClassName: [String, Function],
		rowStyle: [Object, Function],
		fixed: {
			type: String,
			default: ""
		},
		highlight: Boolean
	},
	setup(e) {
		let t = u(), n = c($), r = J("table"), { wrappedRowRender: i, tooltipContent: a, tooltipTrigger: o } = An(e), { onColumnsChange: l, onScrollableChange: d } = Sn(n), f = [];
		return s(e.store?.states.hoverRow, (n, i) => {
			let a = t?.vnode.el, o = Array.from(a?.children || []).filter((e) => e?.classList.contains(`${r.e("row")}`)), s = n, c = o[s]?.childNodes;
			if (c?.length) {
				let e = 0;
				Array.from(c).reduce((t, n, r) => (c[r]?.colSpan > 1 && (e = c[r]?.colSpan), n.nodeName !== "TD" && e === 0 && t.push(r), e > 0 && e--, t), []).forEach((e) => {
					for (s = n; s > 0;) {
						let t = o[s - 1]?.childNodes;
						if (t[e] && t[e].nodeName === "TD" && t[e].rowSpan > 1) {
							K(t[e], "hover-cell"), f.push(t[e]);
							break;
						}
						s--;
					}
				});
			} else f.forEach((e) => q(e, "hover-cell")), f.length = 0;
			e.store?.states.isComplex.value && we && je(() => {
				let e = o[i], t = o[n];
				e && !e.classList.contains("hover-fixed-row") && q(e, "hover-row"), t && K(t, "hover-row");
			});
		}), w(() => {
			Q?.();
		}), {
			ns: r,
			onColumnsChange: l,
			onScrollableChange: d,
			wrappedRowRender: i,
			tooltipContent: a,
			tooltipTrigger: o
		};
	},
	render() {
		let { wrappedRowRender: e, store: n } = this;
		return t("tbody", { tabIndex: -1 }, [(n?.states.data.value || []).reduce((t, n) => t.concat(e(n, t.length)), [])]);
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-footer/mapState-helper.mjs
function Mn() {
	let e = c($)?.store;
	return {
		leftFixedLeafCount: T(() => e?.states.fixedLeafColumnsLength.value ?? 0),
		rightFixedLeafCount: T(() => e?.states.rightFixedColumns.value.length ?? 0),
		columnsCount: T(() => e?.states.columns.value.length ?? 0),
		leftFixedCount: T(() => e?.states.fixedColumns.value.length ?? 0),
		rightFixedCount: T(() => e?.states.rightFixedColumns.value.length ?? 0),
		columns: T(() => e?.states.columns.value ?? [])
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-footer/style-helper.mjs
function Nn(e) {
	let { columns: t } = Mn(), n = J("table");
	return {
		getCellClasses: (t, r) => {
			let i = t[r], a = [
				n.e("cell"),
				i.id,
				i.align,
				i.labelClassName,
				...Gt(n.b(), r, i.fixed, e.store)
			];
			return i.className && a.push(i.className), i.children || a.push(n.is("leaf")), a;
		},
		getCellStyles: (t, n) => {
			let r = qt(n, t.fixed, e.store);
			return Jt(r, "left"), Jt(r, "right"), r;
		},
		columns: t
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-footer/index.mjs
var Pn = k({
	name: "ElTableFooter",
	props: {
		fixed: {
			type: String,
			default: ""
		},
		store: {
			required: !0,
			type: Object
		},
		summaryMethod: Function,
		sumText: String,
		border: Boolean,
		defaultSort: {
			type: Object,
			default: () => ({
				prop: "",
				order: ""
			})
		}
	},
	setup(e) {
		let t = c($), n = J("table"), { getCellClasses: r, getCellStyles: i, columns: a } = Nn(e), { onScrollableChange: o, onColumnsChange: s } = Sn(t);
		return {
			ns: n,
			onScrollableChange: o,
			onColumnsChange: s,
			getCellClasses: r,
			getCellStyles: i,
			columns: a
		};
	},
	render() {
		let { columns: e, getCellStyles: n, getCellClasses: r, summaryMethod: i, sumText: a } = this, o = this.store.states.data.value, s = [];
		return i ? s = i({
			columns: e,
			data: o
		}) : e.forEach((e, t) => {
			if (t === 0) {
				s[t] = a;
				return;
			}
			let n = o.map((t) => Number(t[e.property])), r = [], i = !0;
			n.forEach((e) => {
				if (!Number.isNaN(+e)) {
					i = !1;
					let t = `${e}`.split(".")[1];
					r.push(t ? t.length : 0);
				}
			});
			let c = Math.max.apply(null, r);
			i ? s[t] = "" : s[t] = n.reduce((e, t) => {
				let n = Number(t);
				return Number.isNaN(+n) ? e : Number.parseFloat((e + t).toFixed(Math.min(c, 20)));
			}, 0);
		}), t(t("tfoot", [t("tr", {}, [...e.map((i, a) => t("td", {
			key: a,
			colspan: i.colSpan,
			rowspan: i.rowSpan,
			class: r(e, a),
			style: n(i, a)
		}, [t("div", { class: ["cell", i.labelClassName] }, [s[a]])]))])]));
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table/utils-helper.mjs
function Fn(e) {
	return {
		setCurrentRow: (t) => {
			e.commit("setCurrentRow", t);
		},
		getSelectionRows: () => e.getSelectionRows(),
		getHalfSelectionRows: () => e.getHalfSelectionRows(),
		toggleRowSelection: (t, n, r = !0) => {
			e.toggleRowSelection(t, n, !1, r), e.updateAllSelected();
		},
		clearSelection: () => {
			e.clearSelection();
		},
		clearFilter: (t) => {
			e.clearFilter(t);
		},
		toggleAllSelection: () => {
			e.commit("toggleAllSelection");
		},
		toggleRowExpansion: (t, n) => {
			e.toggleRowExpansionAdapter(t, n);
		},
		clearSort: () => {
			e.clearSort();
		},
		sort: (t, n) => {
			e.commit("sort", {
				prop: t,
				order: n
			});
		},
		updateKeyChildren: (t, n) => {
			e.updateKeyChildren(t, n);
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table/style-helper.mjs
function In(e, t, n, r) {
	let i = z(!1), a = z(null), o = z(!1), c = (e) => {
		o.value = e;
	}, l = z({
		width: null,
		height: null,
		headerHeight: null
	}), u = z(!1), d = {
		display: "inline-block",
		verticalAlign: "middle"
	}, p = z(), m = z(0), h = z(0), g = z(0), v = z(0), y = z(0);
	s(() => e.height, (e) => {
		t.setHeight(e ?? null);
	}, { immediate: !0 }), s(() => e.maxHeight, (e) => {
		t.setMaxHeight(e ?? null);
	}, { immediate: !0 }), s(() => [e.currentRowKey, n.states.rowKey], ([e, t]) => {
		f(t) && f(e) && n.setCurrentRowKey(`${e}`);
	}, { immediate: !0 }), s(() => e.data, (e) => {
		r.store.commit("setData", e);
	}, {
		immediate: !0,
		deep: !0
	}), _(() => {
		e.expandRowKeys && n.setExpandRowKeysAdapter(e.expandRowKeys);
	});
	let b = () => {
		r.store.commit("setHoverRow", null), r.hoverState &&= null;
	}, x = (e, t) => {
		let { pixelX: n, pixelY: i } = t;
		Math.abs(n) >= Math.abs(i) && (r.refs.bodyWrapper.scrollLeft += t.pixelX / 5);
	}, S = T(() => e.height || e.maxHeight || n.states.fixedColumns.value.length > 0 || n.states.rightFixedColumns.value.length > 0), w = T(() => ({ width: t.bodyWidth.value ? `${t.bodyWidth.value}px` : "" })), E = () => {
		S.value && t.updateElsHeight(), t.updateColumnsWidth(), !(typeof window > "u") && requestAnimationFrame(A);
	};
	C(async () => {
		await I(), n.updateColumns(), j(), requestAnimationFrame(E);
		let t = r.vnode.el, i = r.refs.headerWrapper;
		e.flexible && t && t.parentElement && (t.parentElement.style.minWidth = "0"), l.value = {
			width: p.value = t.offsetWidth,
			height: t.offsetHeight,
			headerHeight: e.showHeader && i ? i.offsetHeight : null
		}, n.states.columns.value.forEach((e) => {
			e.filteredValue && e.filteredValue.length && r.store.commit("filterChange", {
				column: e,
				values: e.filteredValue,
				silent: !0
			});
		}), r.$ready = !0;
	});
	let D = (e, n) => {
		if (!e) return;
		let r = Array.from(e.classList).filter((e) => !e.startsWith("is-scrolling-"));
		r.push(t.scrollX.value ? n : "is-scrolling-none"), e.className = r.join(" ");
	}, O = (e) => {
		let { tableWrapper: t } = r.refs;
		D(t, e);
	}, k = (e) => {
		let { tableWrapper: t } = r.refs;
		return !!(t && t.classList.contains(e));
	}, A = function() {
		if (!r.refs.scrollBarRef) return;
		if (!t.scrollX.value) {
			let e = "is-scrolling-none";
			k(e) || O(e);
			return;
		}
		let e = r.refs.scrollBarRef.wrapRef;
		if (!e) return;
		let { scrollLeft: n, offsetWidth: i, scrollWidth: a } = e, { headerWrapper: o, footerWrapper: s } = r.refs;
		o && (o.scrollLeft = n), s && (s.scrollLeft = n), n >= a - i - 1 ? O("is-scrolling-right") : O(n === 0 ? "is-scrolling-left" : "is-scrolling-middle");
	}, j = () => {
		r.refs.scrollBarRef && (r.refs.scrollBarRef.wrapRef && Te(r.refs.scrollBarRef.wrapRef, "scroll", A, { passive: !0 }), e.fit ? Ee(r.vnode.el, M) : Te(window, "resize", M), Ee(r.refs.tableInnerWrapper, () => {
			M(), r.refs?.scrollBarRef?.update();
		}));
	}, M = () => {
		let t = r.vnode.el;
		if (!r.$ready || !t) return;
		let n = !1, { width: i, height: a, headerHeight: o } = l.value, s = p.value = t.offsetWidth;
		i !== s && (n = !0);
		let c = t.offsetHeight;
		(e.height || S.value) && a !== c && (n = !0);
		let u = e.tableLayout === "fixed" ? r.refs.headerWrapper : r.refs.tableHeaderRef?.$el;
		e.showHeader && u?.offsetHeight !== o && (n = !0), m.value = r.refs.tableWrapper?.scrollHeight || 0, g.value = u?.scrollHeight || 0, v.value = r.refs.footerWrapper?.offsetHeight || 0, y.value = r.refs.appendWrapper?.offsetHeight || 0, h.value = m.value - g.value - v.value - y.value, n && (l.value = {
			width: s,
			height: c,
			headerHeight: e.showHeader && u?.offsetHeight || 0
		}, E());
	}, ee = Ve(), N = T(() => {
		let { bodyWidth: e, scrollY: n, gutterWidth: r } = t;
		return e.value ? `${e.value - (n.value ? r : 0)}px` : "";
	}), P = T(() => e.maxHeight ? "fixed" : e.tableLayout);
	return {
		isHidden: i,
		renderExpanded: a,
		setDragVisible: c,
		isGroup: u,
		handleMouseLeave: b,
		handleHeaderFooterMousewheel: x,
		tableSize: ee,
		emptyBlockStyle: T(() => {
			if (e.data && e.data.length) return;
			let t = "100%";
			e.height && h.value && (t = `${h.value}px`);
			let n = p.value;
			return {
				width: n ? `${n}px` : "",
				height: t
			};
		}),
		resizeProxyVisible: o,
		bodyWidth: N,
		resizeState: l,
		doLayout: E,
		tableBodyStyles: w,
		tableLayout: P,
		scrollbarViewStyle: d,
		scrollbarStyle: T(() => e.height ? { height: "100%" } : e.maxHeight ? Number.isNaN(Number(e.maxHeight)) ? { maxHeight: `calc(${e.maxHeight} - ${g.value + v.value}px)` } : { maxHeight: `${+e.maxHeight - g.value - v.value}px` } : {})
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table/key-render-helper.mjs
function Ln(e) {
	let t, n = () => {
		let n = e.vnode.el.querySelector(".hidden-columns"), r = {
			childList: !0,
			subtree: !0
		}, i = e.store.states.updateOrderFns;
		t = new MutationObserver(() => {
			i.forEach((e) => e());
		}), t.observe(n, r);
	};
	C(() => {
		n();
	}), w(() => {
		t?.disconnect();
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/h-helper.mjs
function Rn(e) {
	let n = e.tableLayout === "auto", r = e.columns || [];
	n && r.every(({ width: e }) => G(e)) && (r = []);
	let i = (t) => {
		let r = {
			key: `${e.tableLayout}_${t.id}`,
			style: {},
			name: void 0
		};
		return n ? r.style = { width: `${t.width}px` } : r.name = t.id, r;
	};
	return t("colgroup", {}, r.map((e) => t("col", i(e))));
}
Rn.props = ["columns", "tableLayout"];
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/composables/use-scrollbar.mjs
var zn = () => {
	let e = z(), t = (t, n) => {
		let r = e.value;
		r && r.scrollTo(t, n);
	}, n = (t, n) => {
		let r = e.value;
		r && H(n) && ["Top", "Left"].includes(t) && r[`setScroll${t}`](n);
	};
	return {
		scrollBarRef: e,
		scrollTo: t,
		setScrollTop: (e) => n("Top", e),
		setScrollLeft: (e) => n("Left", e)
	};
}, Bn = ["data-prefix"], Vn = {
	ref: "hiddenColumns",
	class: "hidden-columns"
}, Hn = /* @__PURE__ */ k({
	name: "ElTable",
	__name: "table",
	props: St,
	emits: [
		"select",
		"select-all",
		"selection-change",
		"cell-mouse-enter",
		"cell-mouse-leave",
		"cell-dblclick",
		"cell-contextmenu",
		"cell-click",
		"row-dblclick",
		"row-click",
		"row-contextmenu",
		"header-click",
		"header-contextmenu",
		"sort-change",
		"filter-change",
		"current-change",
		"header-dragend",
		"expand-change",
		"scroll"
	],
	setup(t, { expose: n }) {
		let a = t, { t: o } = Re(), s = J("table"), c = le("table"), l = u();
		D($, l);
		let d = sn(l, a);
		l.store = d;
		let p = new dn({
			store: l.store,
			table: l,
			fit: a.fit,
			showHeader: a.showHeader
		});
		l.layout = p;
		let m = T(() => (d.states.data.value || []).length === 0), { setCurrentRow: h, getSelectionRows: g, getHalfSelectionRows: _, toggleRowSelection: y, clearSelection: S, clearFilter: C, toggleAllSelection: w, toggleRowExpansion: E, clearSort: k, sort: M, updateKeyChildren: ee } = Fn(d), { isHidden: P, renderExpanded: te, setDragVisible: I, isGroup: L, handleMouseLeave: z, handleHeaderFooterMousewheel: ie, tableSize: ae, emptyBlockStyle: oe, resizeProxyVisible: se, bodyWidth: V, resizeState: ce, doLayout: H, tableBodyStyles: ue, tableLayout: U, scrollbarViewStyle: de, scrollbarStyle: fe } = In(a, p, d, l), { scrollBarRef: pe, scrollTo: me, setScrollLeft: he, setScrollTop: ge } = zn(), _e = Me(H, 50), W = Tt(s.namespace.value), G = l;
		l.tableId = W, l.state = {
			isGroup: L,
			resizeState: ce,
			doLayout: H,
			debouncedUpdateLayout: _e
		};
		let ve = T(() => a.sumText ?? o("el.table.sumText")), ye = T(() => a.emptyText ?? o("el.table.emptyText")), K = T(() => a.tooltipEffect ?? c.value?.tooltipEffect), be = T(() => a.tooltipOptions ?? c.value?.tooltipOptions), q = T(() => pn(d.states.originColumns.value)[0]);
		return Ln(l), O(() => {
			_e.cancel();
		}), n({
			ns: s,
			layout: p,
			store: d,
			columns: q,
			handleHeaderFooterMousewheel: ie,
			handleMouseLeave: z,
			tableId: W,
			tableSize: ae,
			isHidden: P,
			isEmpty: m,
			renderExpanded: te,
			resizeProxyVisible: se,
			resizeState: ce,
			isGroup: L,
			bodyWidth: V,
			tableBodyStyles: ue,
			emptyBlockStyle: oe,
			debouncedUpdateLayout: _e,
			setCurrentRow: h,
			getSelectionRows: g,
			getHalfSelectionRows: _,
			toggleRowSelection: y,
			clearSelection: S,
			clearFilter: C,
			toggleAllSelection: w,
			toggleRowExpansion: E,
			clearSort: k,
			doLayout: H,
			sort: M,
			updateKeyChildren: ee,
			t: o,
			setDragVisible: I,
			context: G,
			computedSumText: ve,
			computedEmptyText: ye,
			computedTooltipEffect: K,
			computedTooltipOptions: be,
			tableLayout: U,
			scrollbarViewStyle: de,
			scrollbarStyle: fe,
			scrollBarRef: pe,
			scrollTo: me,
			setScrollLeft: he,
			setScrollTop: ge,
			allowDragLastColumn: a.allowDragLastColumn
		}), (n, a) => (A(), x("div", {
			ref: "tableWrapper",
			class: e([
				{
					[f(s).m("fit")]: t.fit,
					[f(s).m("striped")]: t.stripe,
					[f(s).m("border")]: t.border || f(L),
					[f(s).m("hidden")]: f(P),
					[f(s).m("group")]: f(L),
					[f(s).m("fluid-height")]: t.maxHeight,
					[f(s).m("scrollable-x")]: f(p).scrollX.value,
					[f(s).m("scrollable-y")]: f(p).scrollY.value,
					[f(s).m("enable-row-hover")]: !f(d).states.isComplex.value,
					[f(s).m("enable-row-transition")]: (f(d).states.data.value || []).length !== 0 && (f(d).states.data.value || []).length < 100,
					"has-footer": t.showSummary
				},
				f(s).m(f(ae)),
				t.className,
				f(s).b(),
				f(s).m(`layout-${f(U)}`)
			]),
			style: j(t.style),
			"data-prefix": f(s).namespace.value,
			onMouseleave: a[1] ||= (...e) => f(z) && f(z)(...e)
		}, [b("div", {
			ref: "tableInnerWrapper",
			class: e(f(s).e("inner-wrapper"))
		}, [
			b("div", Vn, [B(n.$slots, "default")], 512),
			t.showHeader && f(U) === "fixed" ? v((A(), x("div", {
				key: 0,
				ref: "headerWrapper",
				class: e(f(s).e("header-wrapper"))
			}, [b("table", {
				ref: "tableHeader",
				class: e(f(s).e("header")),
				style: j(f(ue)),
				border: "0",
				cellpadding: "0",
				cellspacing: "0"
			}, [r(f(Rn), {
				columns: f(d).states.columns.value,
				"table-layout": f(U)
			}, null, 8, ["columns", "table-layout"]), r(f(Tn), {
				ref: "tableHeaderRef",
				border: t.border,
				"default-sort": t.defaultSort,
				store: f(d),
				"append-filter-panel-to": t.appendFilterPanelTo,
				"allow-drag-last-column": t.allowDragLastColumn,
				onSetDragVisible: f(I)
			}, null, 8, [
				"border",
				"default-sort",
				"store",
				"append-filter-panel-to",
				"allow-drag-last-column",
				"onSetDragVisible"
			])], 6)], 2)), [[f(xt), f(ie)]]) : ne("v-if", !0),
			b("div", {
				ref: "bodyWrapper",
				class: e(f(s).e("body-wrapper"))
			}, [r(f(Ie), {
				ref_key: "scrollBarRef",
				ref: pe,
				"view-style": f(de),
				"wrap-style": f(fe),
				always: t.scrollbarAlwaysOn,
				tabindex: t.scrollbarTabindex,
				native: t.nativeScrollbar,
				onScroll: a[0] ||= (e) => n.$emit("scroll", e)
			}, {
				default: N(() => [
					b("table", {
						ref: "tableBody",
						class: e(f(s).e("body")),
						cellspacing: "0",
						cellpadding: "0",
						border: "0",
						style: j({
							width: f(V),
							tableLayout: f(U)
						})
					}, [
						r(f(Rn), {
							columns: f(d).states.columns.value,
							"table-layout": f(U)
						}, null, 8, ["columns", "table-layout"]),
						t.showHeader && f(U) === "auto" ? (A(), R(f(Tn), {
							key: 0,
							ref: "tableHeaderRef",
							class: e(f(s).e("body-header")),
							border: t.border,
							"default-sort": t.defaultSort,
							store: f(d),
							"append-filter-panel-to": t.appendFilterPanelTo,
							onSetDragVisible: f(I)
						}, null, 8, [
							"class",
							"border",
							"default-sort",
							"store",
							"append-filter-panel-to",
							"onSetDragVisible"
						])) : ne("v-if", !0),
						r(f(jn), {
							context: f(G),
							highlight: t.highlightCurrentRow,
							"row-class-name": t.rowClassName,
							"tooltip-effect": K.value,
							"tooltip-options": be.value,
							"row-style": t.rowStyle,
							store: f(d),
							stripe: t.stripe
						}, null, 8, [
							"context",
							"highlight",
							"row-class-name",
							"tooltip-effect",
							"tooltip-options",
							"row-style",
							"store",
							"stripe"
						]),
						t.showSummary && f(U) === "auto" ? (A(), R(f(Pn), {
							key: 1,
							class: e(f(s).e("body-footer")),
							border: t.border,
							"default-sort": t.defaultSort,
							store: f(d),
							"sum-text": ve.value,
							"summary-method": t.summaryMethod
						}, null, 8, [
							"class",
							"border",
							"default-sort",
							"store",
							"sum-text",
							"summary-method"
						])) : ne("v-if", !0)
					], 6),
					m.value ? (A(), x("div", {
						key: 0,
						ref: "emptyBlock",
						style: j(f(oe)),
						class: e(f(s).e("empty-block"))
					}, [b("span", { class: e(f(s).e("empty-text")) }, [B(n.$slots, "empty", {}, () => [i(F(ye.value), 1)])], 2)], 6)) : ne("v-if", !0),
					n.$slots.append ? (A(), x("div", {
						key: 1,
						ref: "appendWrapper",
						class: e(f(s).e("append-wrapper"))
					}, [B(n.$slots, "append")], 2)) : ne("v-if", !0)
				]),
				_: 3
			}, 8, [
				"view-style",
				"wrap-style",
				"always",
				"tabindex",
				"native"
			])], 2),
			t.showSummary && f(U) === "fixed" ? v((A(), x("div", {
				key: 1,
				ref: "footerWrapper",
				class: e(f(s).e("footer-wrapper"))
			}, [b("table", {
				class: e(f(s).e("footer")),
				cellspacing: "0",
				cellpadding: "0",
				border: "0",
				style: j(f(ue))
			}, [r(f(Rn), {
				columns: f(d).states.columns.value,
				"table-layout": f(U)
			}, null, 8, ["columns", "table-layout"]), r(f(Pn), {
				border: t.border,
				"default-sort": t.defaultSort,
				store: f(d),
				"sum-text": ve.value,
				"summary-method": t.summaryMethod
			}, null, 8, [
				"border",
				"default-sort",
				"store",
				"sum-text",
				"summary-method"
			])], 6)], 2)), [[re, !m.value], [f(xt), f(ie)]]) : ne("v-if", !0),
			t.border || f(L) ? (A(), x("div", {
				key: 2,
				class: e(f(s).e("border-left-patch"))
			}, null, 2)) : ne("v-if", !0)
		], 2), v(b("div", {
			ref: "resizeProxy",
			class: e(f(s).e("column-resize-proxy"))
		}, null, 2), [[re, f(se)]])], 46, Bn));
	}
}), Un = {
	type: {
		type: String,
		default: "default"
	},
	label: String,
	className: String,
	labelClassName: String,
	property: String,
	prop: String,
	width: {
		type: [String, Number],
		default: ""
	},
	minWidth: {
		type: [String, Number],
		default: ""
	},
	renderHeader: Function,
	sortable: {
		type: [Boolean, String],
		default: !1
	},
	sortMethod: Function,
	sortBy: [
		String,
		Function,
		Array
	],
	resizable: {
		type: Boolean,
		default: !0
	},
	columnKey: String,
	align: String,
	headerAlign: String,
	showOverflowTooltip: {
		type: [Boolean, Object],
		default: void 0
	},
	tooltipFormatter: Function,
	fixed: [Boolean, String],
	formatter: Function,
	selectable: Function,
	reserveSelection: Boolean,
	filterMethod: Function,
	filteredValue: Array,
	filters: Array,
	filterPlacement: String,
	filterMultiple: {
		type: Boolean,
		default: !0
	},
	filterClassName: String,
	index: [Number, Function],
	sortOrders: {
		type: Array,
		default: () => [
			"ascending",
			"descending",
			null
		],
		validator: (e) => e.every((e) => [
			"ascending",
			"descending",
			null
		].includes(e))
	}
}, Wn = {
	selection: "table-column--selection",
	expand: "table__expand-column"
}, Gn = {
	default: { order: "" },
	selection: {
		width: 48,
		minWidth: 48,
		realWidth: 48,
		order: ""
	},
	expand: {
		width: 48,
		minWidth: 48,
		realWidth: 48,
		order: ""
	},
	index: {
		width: 48,
		minWidth: 48,
		realWidth: 48,
		order: ""
	}
}, Kn = (e) => Wn[e] || "", qn = {
	selection: {
		renderHeader({ store: e }) {
			function n() {
				return e.states.data.value && e.states.data.value.length === 0;
			}
			return t(Pe, {
				disabled: n(),
				size: e.states.tableSize.value,
				indeterminate: e.states.selection.value.length > 0 && !e.states.isAllSelected.value,
				"onUpdate:modelValue": e.toggleAllSelection ?? void 0,
				modelValue: e.states.isAllSelected.value,
				ariaLabel: e.t("el.table.selectAllLabel")
			});
		},
		renderCell({ row: e, column: n, store: r, $index: i }) {
			return t(Pe, {
				disabled: n.selectable ? !n.selectable.call(null, e, i) : !1,
				size: r.states.tableSize.value,
				onChange: () => {
					r.commit("rowSelectedChanged", e);
				},
				onClick: (e) => e.stopPropagation(),
				modelValue: r.isSelected(e),
				indeterminate: r.getRowIndeterminate(e),
				ariaLabel: r.t("el.table.selectRowLabel")
			});
		},
		sortable: !1,
		resizable: !1
	},
	index: {
		renderHeader({ column: e }) {
			return e.label || "#";
		},
		renderCell({ column: e, $index: r }) {
			let i = r + 1, a = e.index;
			return H(a) ? i = r + a : n(a) && (i = a(r)), t("div", {}, [i]);
		},
		sortable: !1
	},
	expand: {
		renderHeader({ column: e }) {
			return e.label || "";
		},
		renderCell({ column: e, row: n, store: r, expanded: i, $index: a }) {
			let { ns: o } = r, s = [o.e("expand-icon")];
			!e.renderExpand && i && s.push(o.em("expand-icon", "expanded"));
			let c = function(e) {
				e.stopPropagation(), r.toggleRowExpansion(n);
			}, l = r.states.rowExpandable.value?.(n, a) ?? !0;
			return l || s.push(o.is("disabled")), t("button", {
				type: "button",
				disabled: !l,
				"aria-label": r.t(i ? "el.table.collapseRowLabel" : "el.table.expandRowLabel"),
				"aria-expanded": i,
				class: s,
				onClick: c
			}, { default: () => e.renderExpand ? [e.renderExpand({
				expanded: i,
				expandable: l
			})] : [t(Se, null, { default: () => [t(he)] })] });
		},
		sortable: !1,
		resizable: !1
	}
};
function Jn({ row: e, column: t, $index: n }) {
	let r = t.property, i = r && ye(e, r).value;
	return t && t.formatter ? t.formatter(e, t, i, n) : i?.toString?.() || "";
}
function Yn({ row: e, treeNode: n, store: r }, i = !1) {
	let { ns: a } = r;
	if (!n) return i ? [t("span", { class: a.e("placeholder") })] : null;
	let o = [], s = function(t) {
		t.stopPropagation(), !n.loading && r.loadOrToggle(e);
	};
	if (n.indent && o.push(t("span", {
		class: a.e("indent"),
		style: { "padding-left": `${n.indent}px` }
	})), Ce(n.expanded) && !n.noLazyChildren) {
		let e = [a.e("expand-icon"), n.expanded ? a.em("expand-icon", "expanded") : ""], i = he;
		n.loading && (i = fe), o.push(t("button", {
			type: "button",
			"aria-label": r.t(n.expanded ? "el.table.collapseRowLabel" : "el.table.expandRowLabel"),
			"aria-expanded": n.expanded,
			class: e,
			onClick: s
		}, { default: () => [t(Se, { class: a.is("loading", n.loading) }, { default: () => [t(i)] })] }));
	} else o.push(t("span", { class: a.e("placeholder") }));
	return o;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-column/watcher-helper.mjs
function Xn(e, t) {
	return e.reduce((e, t) => (e[t] = t, e), t);
}
function Zn(e, t) {
	let n = u();
	return {
		registerComplexWatchers: () => {
			let r = ["fixed"], i = {
				realWidth: "width",
				realMinWidth: "minWidth"
			}, a = Xn(r, i);
			Object.keys(a).forEach((r) => {
				let a = i[r];
				p(t, a) && s(() => t[a], (t) => {
					let i = t;
					a === "width" && r === "realWidth" && (i = Pt(t)), a === "minWidth" && r === "realMinWidth" && (i = Ft(t)), n.columnConfig.value[a] = i, n.columnConfig.value[r] = i;
					let o = a === "fixed";
					e.value.store.scheduleLayout(o);
				});
			});
		},
		registerNormalWatchers: () => {
			let r = [
				"label",
				"filters",
				"filterMultiple",
				"filteredValue",
				"sortable",
				"index",
				"formatter",
				"className",
				"labelClassName",
				"filterClassName",
				"showOverflowTooltip",
				"tooltipFormatter",
				"resizable"
			], i = ["showOverflowTooltip"], a = {
				property: "prop",
				align: "realAlign",
				headerAlign: "realHeaderAlign"
			}, o = Xn(r, a);
			Object.keys(o).forEach((e) => {
				let r = a[e];
				p(t, r) && s(() => t[r], (t) => {
					n.columnConfig.value[e] = t, (e === "filters" || e === "filterMethod") && (n.columnConfig.value.filterable = !!(n.columnConfig.value.filters || n.columnConfig.value.filterMethod));
				});
			}), i.forEach((r) => {
				p(e.value.props, r) && s(() => e.value.props[r], (e) => {
					n.columnConfig.value.type !== "selection" && G(t[r]) && (n.columnConfig.value[r] = e);
				});
			});
			let c = le("table");
			c.value && p(c.value, "showOverflowTooltip") && s(() => c.value?.showOverflowTooltip, (r) => {
				n.columnConfig.value.type !== "selection" && G(t.showOverflowTooltip) && G(e.value.props.showOverflowTooltip) && (n.columnConfig.value.showOverflowTooltip = r);
			});
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/table-column/render-helper.mjs
function Qn(e, n, r) {
	let a = u(), o = z(""), s = z(!1), c = z(), l = z(), d = J("table");
	_(() => {
		c.value = e.align ? `is-${e.align}` : null, c.value;
	}), _(() => {
		l.value = e.headerAlign ? `is-${e.headerAlign}` : c.value, l.value;
	});
	let p = T(() => {
		let e = a.vnode.vParent || a.parent;
		for (; e && !e.tableId && !e.columnId;) e = e.vnode.vParent || e.parent;
		return e;
	}), h = T(() => {
		let { store: e } = a.parent;
		if (!e) return !1;
		let { treeData: t } = e.states, n = t.value;
		return n && Object.keys(n).length > 0;
	}), g = z(Pt(e.width)), v = z(Ft(e.minWidth)), y = (e) => (g.value && (e.width = g.value), v.value && (e.minWidth = v.value), !g.value && v.value && (e.width = void 0), e.minWidth ||= 80, e.realWidth = Number(G(e.width) ? e.minWidth : e.width), e), b = (e) => {
		let t = e.type, n = qn[t] || {};
		Object.keys(n).forEach((t) => {
			let r = n[t];
			t !== "className" && !G(r) && (e[t] = r);
		});
		let r = Kn(t);
		if (r) {
			let t = `${f(d.namespace)}-${r}`;
			e.className = e.className ? `${e.className} ${t}` : t;
		}
		return e;
	}, x = (e) => {
		m(e) ? e.forEach((e) => t(e)) : t(e);
		function t(e) {
			e?.type?.name === "ElTableColumn" && (e.vParent = a);
		}
	};
	return {
		columnId: o,
		realAlign: c,
		isSubColumn: s,
		realHeaderAlign: l,
		columnOrTableParent: p,
		setColumnWidth: y,
		setColumnForcedProps: b,
		setColumnRenders: (o) => {
			e.renderHeader ? _e("TableColumn", "Comparing to render-header, scoped-slot header is easier to use. We recommend users to use scoped-slot header.") : o.type !== "selection" && (o.renderHeader = (e) => {
				if (a.columnConfig.value.label, n.header) {
					let r = n.header(e);
					if (Yt(r)) return t(M, r);
				}
				return i(o.label);
			}), n["filter-icon"] && (o.renderFilterIcon = (e) => B(n, "filter-icon", e)), n.expand && (o.renderExpand = (e) => B(n, "expand", e));
			let s = o.renderCell;
			return o.type === "expand" ? (o.renderCell = (e) => t("div", { class: "cell" }, [s(e)]), r.value.renderExpanded = (e) => n.default ? n.default(e) : n.default) : (s ||= Jn, o.renderCell = (e) => {
				let i = null;
				if (n.default) {
					let t = n.default(e);
					i = t.some((e) => e.type !== P) ? t : s(e);
				} else i = s(e);
				let { columns: a } = r.value.store.states, c = a.value.findIndex((e) => e.type === "default"), l = Yn(e, h.value && e.cellIndex === c), u = {
					class: "cell",
					style: {}
				};
				return o.showOverflowTooltip && (u.class = `${u.class} ${f(d.namespace)}-tooltip`, u.style = { width: `${(e.column.realWidth || Number(e.column.width)) - 1}px` }), x(i), t("div", u, [l, i]);
			}), o;
		},
		getPropsData: (...t) => t.reduce((t, n) => (m(n) && n.forEach((n) => {
			t[n] = e[n];
		}), t), {}),
		getColumnElIndex: (e, t) => Array.prototype.indexOf.call(e, t),
		updateColumnOrder: () => {
			r.value.store.commit("updateColumnOrder", a.columnConfig.value);
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table/src/tableColumn.mjs
var $n = /* @__PURE__ */ k({
	name: "ElTableColumn",
	__name: "index",
	props: Un,
	setup(e) {
		let n = e, r = d(), i = u(), a = le("table"), o = z({}), s = T(() => {
			let e = i.parent;
			for (; e && !e.tableId;) e = e.parent;
			return e;
		}), { registerNormalWatchers: c, registerComplexWatchers: f } = Zn(s, n), { columnId: p, isSubColumn: h, realHeaderAlign: g, columnOrTableParent: _, setColumnWidth: v, setColumnForcedProps: y, setColumnRenders: b, getPropsData: x, getColumnElIndex: S, realAlign: w, updateColumnOrder: E } = Qn(n, r, s), D = _.value;
		p.value = Et("tableId" in D ? D.tableId : D.columnId), te(() => {
			h.value = s.value !== D;
			let e = n.type || "default", t = n.sortable === "" || n.sortable, r = e === "selection" ? !1 : G(n.showOverflowTooltip) ? D.props.showOverflowTooltip ?? a.value?.showOverflowTooltip : n.showOverflowTooltip, l = G(n.tooltipFormatter) ? D.props.tooltipFormatter ?? a.value?.tooltipFormatter : n.tooltipFormatter, u = {
				...Gn[e],
				id: p.value,
				type: e,
				property: n.prop || n.property,
				align: w,
				headerAlign: g,
				showOverflowTooltip: r,
				tooltipFormatter: l,
				filterable: n.filters || n.filterMethod,
				filteredValue: [],
				filterPlacement: "",
				filterClassName: "",
				isColumnGroup: !1,
				isSubColumn: !1,
				filterOpened: !1,
				sortable: t,
				index: n.index,
				rawColumnKey: i.vnode.key
			}, d = x([
				"columnKey",
				"label",
				"className",
				"labelClassName",
				"type",
				"renderHeader",
				"formatter",
				"fixed",
				"resizable"
			], [
				"sortMethod",
				"sortBy",
				"sortOrders"
			], ["selectable", "reserveSelection"], [
				"filterMethod",
				"filters",
				"filterMultiple",
				"filterOpened",
				"filteredValue",
				"filterPlacement",
				"filterClassName"
			]);
			d = Nt(u, d), d = Lt(b, v, y)(d), o.value = d, c(), f();
		}), C(() => {
			let e = _.value, t = h.value ? e.vnode.el?.children : e.refs.hiddenColumns?.children, n = () => S(t || [], i.vnode.el);
			o.value.getColumnIndex = n, n() > -1 && s.value.store.commit("insertColumn", o.value, h.value ? "columnConfig" in e && e.columnConfig.value : null, E);
		}), O(() => {
			let e = o.value.getColumnIndex;
			(e ? e() : -1) > -1 && s.value.store.commit("removeColumn", o.value, h.value ? "columnConfig" in D && D.columnConfig.value : null, E);
		}), i.columnId = p.value, i.columnConfig = o;
		let k = () => {
			try {
				let e = r.default?.({
					row: {},
					column: {},
					$index: -1
				}), n = [];
				if (m(e)) for (let t of e) t.type?.name === "ElTableColumn" || t.shapeFlag & 2 ? n.push(t) : t.type === M && m(t.children) && t.children.forEach((e) => {
					e?.patchFlag !== 1024 && !l(e?.children) && n.push(e);
				});
				return t("div", n);
			} catch {
				return t("div", []);
			}
		};
		return (e, t) => (A(), R(k));
	}
}), er = ue(Hn, { TableColumn: $n }), tr = U($n);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/loading/src/loading.mjs
function nr(e, n) {
	let i, a = z(!1), o = E({
		...e,
		originalPosition: "",
		originalOverflow: "",
		visible: !1
	});
	function s(e) {
		o.text = e;
	}
	function c() {
		let e = o.parent, t = p.ns;
		if (!e.vLoadingAddClassList) {
			let n = e.getAttribute("loading-number");
			n = Number.parseInt(n) - 1, n ? e.setAttribute("loading-number", n.toString()) : (q(e, t.bm("parent", "relative")), e.removeAttribute("loading-number")), q(e, t.bm("parent", "hidden"));
		}
		l(), f.unmount();
	}
	function l() {
		p.$el?.parentNode?.removeChild(p.$el);
	}
	function u() {
		(!e.beforeClose || e.beforeClose()) && (a.value = !0, clearTimeout(i), i = setTimeout(d, 400), o.visible = !1, e.closed?.());
	}
	function d() {
		if (!a.value) return;
		let e = o.parent;
		a.value = !1, e.vLoadingAddClassList = void 0, c();
	}
	let f = ae(k({
		name: "ElLoading",
		setup(e, { expose: n }) {
			let { ns: i, zIndex: a } = ce("loading");
			return n({
				ns: i,
				zIndex: a
			}), () => {
				let e = o.spinner || o.svg, n = t("svg", {
					class: "circular",
					viewBox: o.svgViewBox ? o.svgViewBox : "0 0 50 50",
					...e ? { innerHTML: e } : {}
				}, e ? void 0 : [t("circle", {
					class: "path",
					cx: "25",
					cy: "25",
					r: "20",
					fill: "none"
				})]), a = o.text ? t("p", { class: i.b("text") }, [o.text]) : void 0;
				return t(oe, {
					name: i.b("fade"),
					onAfterLeave: d
				}, { default: N(() => [v(r("div", {
					style: { backgroundColor: o.background || "" },
					class: [
						i.b("mask"),
						o.customClass,
						i.is("fullscreen", o.fullscreen)
					]
				}, [t("div", { class: i.b("spinner") }, [n, a])]), [[re, o.visible]])]) });
			};
		}
	}));
	Object.assign(f._context, n ?? {});
	let p = f.mount(document.createElement("div"));
	return {
		...g(o),
		setText: s,
		removeElLoadingChild: l,
		close: u,
		handleAfterLeave: d,
		vm: p,
		get $el() {
			return p.$el;
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/loading/src/service.mjs
var rr = void 0, ir = function(e = {}, t) {
	if (!we) return;
	let n = ar(e);
	if (n.fullscreen && rr) return rr;
	let r = nr({
		...n,
		closed: () => {
			n.closed?.(), n.fullscreen && (rr = void 0);
		}
	}, t ?? ir._context);
	or(n, n.parent, r), sr(n, n.parent, r), n.parent.vLoadingAddClassList = () => sr(n, n.parent, r);
	let i = n.parent.getAttribute("loading-number");
	return i = i ? `${Number.parseInt(i) + 1}` : "1", n.parent.setAttribute("loading-number", i), n.parent.appendChild(r.$el), I(() => r.visible.value = n.visible), n.fullscreen && (rr = r), r;
}, ar = (e) => {
	let t;
	return t = l(e.target) ? document.querySelector(e.target) ?? document.body : e.target || document.body, {
		parent: t === document.body || e.body ? document.body : t,
		background: e.background || "",
		svg: e.svg || "",
		svgViewBox: e.svgViewBox || "",
		spinner: e.spinner || !1,
		text: e.text || "",
		fullscreen: t === document.body && (e.fullscreen ?? !0),
		lock: e.lock ?? !1,
		customClass: e.customClass || "",
		visible: e.visible ?? !0,
		beforeClose: e.beforeClose,
		closed: e.closed,
		target: t
	};
}, or = async (e, t, n) => {
	let { nextZIndex: r } = n.vm.zIndex || n.vm._.exposed.zIndex, i = {};
	if (e.fullscreen) n.originalPosition.value = W(document.body, "position"), n.originalOverflow.value = W(document.body, "overflow"), i.zIndex = r();
	else if (e.parent === document.body) {
		n.originalPosition.value = W(document.body, "position"), await I();
		for (let t of ["top", "left"]) {
			let n = t === "top" ? "scrollTop" : "scrollLeft";
			i[t] = `${e.target.getBoundingClientRect()[t] + document.body[n] + document.documentElement[n] - Number.parseInt(W(document.body, `margin-${t}`), 10)}px`;
		}
		for (let t of ["height", "width"]) i[t] = `${e.target.getBoundingClientRect()[t]}px`;
	} else n.originalPosition.value = W(t, "position");
	for (let [e, t] of Object.entries(i)) n.$el.style[e] = t;
}, sr = (e, t, n) => {
	let r = n.vm.ns || n.vm._.exposed.ns;
	[
		"absolute",
		"fixed",
		"sticky"
	].includes(n.originalPosition.value) ? q(t, r.bm("parent", "relative")) : K(t, r.bm("parent", "relative")), e.fullscreen && e.lock ? K(t, r.bm("parent", "hidden")) : q(t, r.bm("parent", "hidden"));
};
ir._context = null;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/loading/src/directive.mjs
var cr = Symbol("ElLoading"), lr = (e) => `element-loading-${a(e)}`, ur = (e, t) => {
	let n = t.instance, r = (e) => o(t.value) ? t.value[e] : void 0, i = (e) => z(l(e) && n?.[e] || e), a = (t) => i(r(t) || e.getAttribute(lr(t))), s = r("fullscreen") ?? t.modifiers.fullscreen, c = {
		text: a("text"),
		svg: a("svg"),
		svgViewBox: a("svgViewBox"),
		spinner: a("spinner"),
		background: a("background"),
		customClass: a("customClass"),
		fullscreen: s,
		target: r("target") ?? (s ? void 0 : e),
		body: r("body") ?? t.modifiers.body,
		lock: r("lock") ?? t.modifiers.lock
	}, u = ir(c);
	u._context = fr._context, e[cr] = {
		options: c,
		instance: u
	};
}, dr = (e, t) => {
	for (let n of Object.keys(e)) L(e[n]) && (e[n].value = t[n]);
}, fr = {
	mounted(e, t) {
		t.value && ur(e, t);
	},
	updated(e, t) {
		let n = e[cr];
		if (!t.value) {
			n?.instance.close(), e[cr] = null;
			return;
		}
		n ? dr(n.options, o(t.value) ? t.value : {
			text: e.getAttribute(lr("text")),
			svg: e.getAttribute(lr("svg")),
			svgViewBox: e.getAttribute(lr("svgViewBox")),
			spinner: e.getAttribute(lr("spinner")),
			background: e.getAttribute(lr("background")),
			customClass: e.getAttribute(lr("customClass"))
		}) : ur(e, t);
	},
	unmounted(e) {
		e[cr]?.instance.close(), e[cr] = null;
	}
};
fr._context = null;
//#endregion
export { xt as a, He as c, tr as i, ir as n, _t as o, er as r, Ue as s, fr as t };

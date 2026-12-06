import { n as e } from "./rolldown-runtime-DArdT4gl.js";
import { $ as t, $n as n, B as r, D as i, E as a, En as o, Ft as s, Ht as c, J as l, L as u, Lt as d, Nt as f, On as p, S as m, St as h, Tn as g, Y as _, Yt as v, _ as y, _n as b, an as x, b as S, bt as C, ct as w, et as ee, fn as T, ft as E, g as D, gn as O, gt as k, in as A, it as j, k as M, mt as N, nn as P, nr as F, o as I, pn as L, qt as R, rr as z, rt as te, tt as B, u as V, un as H, v as U, vn as W, wn as G, wt as ne, xn as K, xt as q, y as J } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { C as re, w as Y } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { f as ie, i as X, r as ae } from "./vue-3IWJ3Axe.js";
import { Q as oe } from "./settings-Ci12Jcpo.js";
import { t as se } from "./css-CoqusTRR.js";
import "./css-CUtb0eh_.js";
import { c as ce, g as le, i as ue, l as de } from "./css-Db6J0MvD.js";
import { r as fe, t as pe, u as me } from "./css-Bn5Ipzhv.js";
import { t as he } from "./css-wR02uxNQ.js";
import { _ as ge, d as _e, g as ve, i as ye, n as be, r as xe, t as Se, v as Ce } from "./IconFolder-CQZ4czgk.js";
import { t as we } from "./message-box-CGz96cXi.js";
import { t as Te } from "./css-CFMUdYTC.js";
import { t as Ee } from "./card-CM7bNTsi.js";
import { t as De } from "./dialog-z2-XCXnh.js";
import { t as Oe } from "./popover-BDMlqW9m.js";
import "./css-CSUI_5et.js";
import { t as ke } from "./createVueComponent-DJrZFZ0M.js";
import { i as Ae, n as je, r as Me, t as Ne } from "./IconVideo-6tj8QqRP.js";
import { n as Pe, r as Fe } from "./IconLoader2-DDxZpshG.js";
import { t as Ie } from "./IconSearch-C37NMjtX.js";
import { n as Le, r as Re, t as ze } from "./saveFile-F6ZLKlON.js";
import { t as Be } from "./IconX-CH-sjIUg.js";
import { t as Ve } from "./workspaceFiles-gnsFdr2D.js";
import "./css-Dr3j5C__.js";
import "./css-lBAu91CM.js";
import "./css-DYc5nwMm.js";
import "./css-BQk4dQoO.js";
import "./css-C5lqwMPS.js";
import "./css-BryKHUrm.js";
import "./css-DNAbeYml.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@vue-flow+core@1.48.2+7ef784a486a7875f/node_modules/@vue-flow/core/dist/vue-flow-core.mjs
var He = /* @__PURE__ */ e({
	BaseEdge: () => au,
	BezierEdge: () => Cu,
	ConnectionLineType: () => as,
	ConnectionMode: () => os,
	EdgeLabelRenderer: () => td,
	EdgeText: () => nu,
	ErrorCode: () => jc,
	Handle: () => Kl,
	MarkerType: () => ss,
	NodeIdInjection: () => ml,
	PanOnScrollMode: () => cs,
	Panel: () => cd,
	PanelPosition: () => ls,
	Position: () => Z,
	SelectionMode: () => is,
	SimpleBezierEdge: () => wu,
	SmoothStepEdge: () => xu,
	StepEdge: () => Su,
	StraightEdge: () => bu,
	VueFlow: () => sd,
	VueFlowError: () => Nc,
	VueFlowInjection: () => pl,
	addEdge: () => Hs,
	applyChanges: () => uc,
	applyEdgeChanges: () => dc,
	applyNodeChanges: () => fc,
	clamp: () => Es,
	connectionExists: () => Vs,
	defaultEdgeTypes: () => Eu,
	defaultNodeTypes: () => Tu,
	getBezierEdgeCenter: () => su,
	getBezierPath: () => uu,
	getBoundsofRects: () => Ys,
	getConnectedEdges: () => Qs,
	getIncomers: () => zs,
	getMarkerId: () => ac,
	getNodesInside: () => Zs,
	getOutgoers: () => Rs,
	getRectOfNodes: () => Xs,
	getSimpleBezierPath: () => fu,
	getSimpleEdgeCenter: () => ou,
	getSmoothStepPath: () => vu,
	getStraightPath: () => yu,
	getTransformForBounds: () => nc,
	graphPosToZoomedPos: () => Ws,
	isEdge: () => ks,
	isErrorOfType: () => Pc,
	isGraphEdge: () => As,
	isGraphNode: () => Ms,
	isMacOs: () => Rc,
	isNode: () => js,
	pointToRendererPoint: () => Gs,
	rendererPointToPoint: () => Ws,
	updateEdge: () => Us,
	useConnection: () => ld,
	useEdge: () => bl,
	useEdgesData: () => pd,
	useGetPointerPosition: () => Cl,
	useHandle: () => Tl,
	useHandleConnections: () => ud,
	useKeyPress: () => _s,
	useNode: () => Dl,
	useNodeConnections: () => dd,
	useNodeId: () => El,
	useNodesData: () => fd,
	useNodesInitialized: () => nd,
	useVueFlow: () => $,
	useZoomPanHelper: () => Rl,
	wheelDelta: () => oc
});
function Ue(e) {
	return x() ? (L(e), !0) : !1;
}
function We(e) {
	return typeof e == "function" ? e() : p(e);
}
function Ge(e) {
	if (!H(e)) return O(e);
	let t = new Proxy({}, {
		get(t, n, r) {
			return p(Reflect.get(e.value, n, r));
		},
		set(t, n, r) {
			return H(e.value[n]) && !H(r) ? e.value[n].value = r : e.value[n] = r, !0;
		},
		deleteProperty(t, n) {
			return Reflect.deleteProperty(e.value, n);
		},
		has(t, n) {
			return Reflect.has(e.value, n);
		},
		ownKeys() {
			return Object.keys(e.value);
		},
		getOwnPropertyDescriptor() {
			return {
				enumerable: !0,
				configurable: !0
			};
		}
	});
	return O(t);
}
var Ke = typeof window < "u" && typeof document < "u", qe = (e) => e !== void 0, Je = Object.prototype.toString, Ye = (e) => Je.call(e) === "[object Object]", Xe = () => {};
function Ze(e, t) {
	function n(...n) {
		return new Promise((r, i) => {
			Promise.resolve(e(() => t.apply(this, n), {
				fn: t,
				thisArg: this,
				args: n
			})).then(r).catch(i);
		});
	}
	return n;
}
var Qe = (e) => e();
function $e(e = Qe) {
	let t = W(!0);
	function n() {
		t.value = !1;
	}
	function r() {
		t.value = !0;
	}
	return {
		isActive: b(t),
		pause: n,
		resume: r,
		eventFilter: (...n) => {
			t.value && e(...n);
		}
	};
}
function et(e, t = !1, n = "Timeout") {
	return new Promise((r, i) => {
		setTimeout(t ? () => i(n) : r, e);
	});
}
function tt(e, t, n = {}) {
	let { eventFilter: r = Qe, ...i } = n;
	return c(e, Ze(r, t), i);
}
function nt(e, t, n = {}) {
	let { eventFilter: r, ...i } = n, { eventFilter: a, pause: o, resume: s, isActive: c } = $e(r);
	return {
		stop: tt(e, t, {
			...i,
			eventFilter: a
		}),
		pause: o,
		resume: s,
		isActive: c
	};
}
function rt(e, t = {}) {
	if (!H(e)) return g(e);
	let n = Array.isArray(e.value) ? Array.from({ length: e.value.length }) : {};
	for (let r in e.value) n[r] = P(() => ({
		get() {
			return e.value[r];
		},
		set(n) {
			if (We(t.replaceRef) ?? !0) {
				if (Array.isArray(e.value)) {
					let t = [...e.value];
					t[r] = n, e.value = t;
				} else {
					let t = {
						...e.value,
						[r]: n
					};
					Object.setPrototypeOf(t, Object.getPrototypeOf(e.value)), e.value = t;
				}
			} else e.value[r] = n;
		}
	}));
	return n;
}
function it(e, t = !1) {
	function n(n, { flush: r = "sync", deep: i = !1, timeout: a, throwOnTimeout: o } = {}) {
		let s = null, l = [new Promise((a) => {
			s = c(e, (e) => {
				n(e) !== t && (s?.(), a(e));
			}, {
				flush: r,
				deep: i,
				immediate: !0
			});
		})];
		return a != null && l.push(et(a, o).then(() => We(e)).finally(() => s?.())), Promise.race(l);
	}
	function r(r, i) {
		if (!H(r)) return n((e) => e === r, i);
		let { flush: a = "sync", deep: o = !1, timeout: s, throwOnTimeout: l } = i ?? {}, u = null, d = [new Promise((n) => {
			u = c([e, r], ([e, r]) => {
				t !== (e === r) && (u?.(), n(e));
			}, {
				flush: a,
				deep: o,
				immediate: !0
			});
		})];
		return s != null && d.push(et(s, l).then(() => We(e)).finally(() => (u?.(), We(e)))), Promise.race(d);
	}
	function i(e) {
		return n((e) => !!e, e);
	}
	function a(e) {
		return r(null, e);
	}
	function o(e) {
		return r(void 0, e);
	}
	function s(e) {
		return n(Number.isNaN, e);
	}
	function l(e, t) {
		return n((t) => {
			let n = Array.from(t);
			return n.includes(e) || n.includes(We(e));
		}, t);
	}
	function u(e) {
		return d(1, e);
	}
	function d(e = 1, t) {
		let r = -1;
		return n(() => (r += 1, r >= e), t);
	}
	return Array.isArray(We(e)) ? {
		toMatch: n,
		toContains: l,
		changed: u,
		changedTimes: d,
		get not() {
			return it(e, !t);
		}
	} : {
		toMatch: n,
		toBe: r,
		toBeTruthy: i,
		toBeNull: a,
		toBeNaN: s,
		toBeUndefined: o,
		changed: u,
		changedTimes: d,
		get not() {
			return it(e, !t);
		}
	};
}
function at(e) {
	return it(e);
}
function ot(e) {
	let t = We(e);
	return t?.$el ?? t;
}
var st = Ke ? window : void 0;
function ct(...e) {
	let t, n, r, i;
	if (typeof e[0] == "string" || Array.isArray(e[0]) ? ([n, r, i] = e, t = st) : [t, n, r, i] = e, !t) return Xe;
	Array.isArray(n) || (n = [n]), Array.isArray(r) || (r = [r]);
	let a = [], o = () => {
		a.forEach((e) => e()), a.length = 0;
	}, s = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), l = c(() => [ot(t), We(i)], ([e, t]) => {
		if (o(), !e) return;
		let i = Ye(t) ? { ...t } : t;
		a.push(...n.flatMap((t) => r.map((n) => s(e, t, n, i))));
	}, {
		immediate: !0,
		flush: "post"
	}), u = () => {
		l(), o();
	};
	return Ue(u), u;
}
function lt(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function ut(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = st, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = lt(t);
	return ct(i, a, (e) => {
		e.repeat && We(s) || c(e) && n(e);
	}, o);
}
function dt(e) {
	return JSON.parse(JSON.stringify(e));
}
function ft(e, t, n, r = {}) {
	let { clone: i = !1, passive: a = !1, eventName: o, deep: s = !1, defaultValue: l, shouldEmit: d } = r, f = u(), p = n || f?.emit || (f?.$emit)?.bind(f) || (f?.proxy?.$emit)?.bind(f?.proxy), m = o;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => i ? typeof i == "function" ? i(e) : dt(e) : e, g = () => qe(e[t]) ? h(e[t]) : l, _ = (e) => {
		d ? d(e) && p(m, e) : p(m, e);
	};
	if (a) {
		let n = g(), r = W(n), i = !1;
		return c(() => e[t], (e) => {
			i || (i = !0, r.value = h(e), B(() => i = !1));
		}), c(r, (n) => {
			!i && (n !== e[t] || s) && _(n);
		}, { deep: s }), r;
	}
	return D({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var pt = { value: () => {} };
function mt() {
	for (var e = 0, t = arguments.length, n = {}, r; e < t; ++e) {
		if (!(r = arguments[e] + "") || r in n || /[\s.]/.test(r)) throw Error("illegal type: " + r);
		n[r] = [];
	}
	return new ht(n);
}
function ht(e) {
	this._ = e;
}
function gt(e, t) {
	return e.trim().split(/^|\s+/).map(function(e) {
		var n = "", r = e.indexOf(".");
		if (r >= 0 && (n = e.slice(r + 1), e = e.slice(0, r)), e && !t.hasOwnProperty(e)) throw Error("unknown type: " + e);
		return {
			type: e,
			name: n
		};
	});
}
ht.prototype = mt.prototype = {
	constructor: ht,
	on: function(e, t) {
		var n = this._, r = gt(e + "", n), i, a = -1, o = r.length;
		if (arguments.length < 2) {
			for (; ++a < o;) if ((i = (e = r[a]).type) && (i = _t(n[i], e.name))) return i;
			return;
		}
		if (t != null && typeof t != "function") throw Error("invalid callback: " + t);
		for (; ++a < o;) if (i = (e = r[a]).type) n[i] = vt(n[i], e.name, t);
		else if (t == null) for (i in n) n[i] = vt(n[i], e.name, null);
		return this;
	},
	copy: function() {
		var e = {}, t = this._;
		for (var n in t) e[n] = t[n].slice();
		return new ht(e);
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
function _t(e, t) {
	for (var n = 0, r = e.length, i; n < r; ++n) if ((i = e[n]).name === t) return i.value;
}
function vt(e, t, n) {
	for (var r = 0, i = e.length; r < i; ++r) if (e[r].name === t) {
		e[r] = pt, e = e.slice(0, r).concat(e.slice(r + 1));
		break;
	}
	return n != null && e.push({
		name: t,
		value: n
	}), e;
}
var yt = "http://www.w3.org/1999/xhtml", bt = {
	svg: "http://www.w3.org/2000/svg",
	xhtml: yt,
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace",
	xmlns: "http://www.w3.org/2000/xmlns/"
};
function xt(e) {
	var t = e += "", n = t.indexOf(":");
	return n >= 0 && (t = e.slice(0, n)) !== "xmlns" && (e = e.slice(n + 1)), bt.hasOwnProperty(t) ? {
		space: bt[t],
		local: e
	} : e;
}
function St(e) {
	return function() {
		var t = this.ownerDocument, n = this.namespaceURI;
		return n === yt && t.documentElement.namespaceURI === yt ? t.createElement(e) : t.createElementNS(n, e);
	};
}
function Ct(e) {
	return function() {
		return this.ownerDocument.createElementNS(e.space, e.local);
	};
}
function wt(e) {
	var t = xt(e);
	return (t.local ? Ct : St)(t);
}
function Tt() {}
function Et(e) {
	return e == null ? Tt : function() {
		return this.querySelector(e);
	};
}
function Dt(e) {
	typeof e != "function" && (e = Et(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = Array(o), c, l, u = 0; u < o; ++u) (c = a[u]) && (l = e.call(c, c.__data__, u, a)) && ("__data__" in c && (l.__data__ = c.__data__), s[u] = l);
	return new gr(r, this._parents);
}
function Ot(e) {
	return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function kt() {
	return [];
}
function At(e) {
	return e == null ? kt : function() {
		return this.querySelectorAll(e);
	};
}
function jt(e) {
	return function() {
		return Ot(e.apply(this, arguments));
	};
}
function Mt(e) {
	e = typeof e == "function" ? jt(e) : At(e);
	for (var t = this._groups, n = t.length, r = [], i = [], a = 0; a < n; ++a) for (var o = t[a], s = o.length, c, l = 0; l < s; ++l) (c = o[l]) && (r.push(e.call(c, c.__data__, l, o)), i.push(c));
	return new gr(r, i);
}
function Nt(e) {
	return function() {
		return this.matches(e);
	};
}
function Pt(e) {
	return function(t) {
		return t.matches(e);
	};
}
var Ft = Array.prototype.find;
function It(e) {
	return function() {
		return Ft.call(this.children, e);
	};
}
function Lt() {
	return this.firstElementChild;
}
function Rt(e) {
	return this.select(e == null ? Lt : It(typeof e == "function" ? e : Pt(e)));
}
var zt = Array.prototype.filter;
function Bt() {
	return Array.from(this.children);
}
function Vt(e) {
	return function() {
		return zt.call(this.children, e);
	};
}
function Ht(e) {
	return this.selectAll(e == null ? Bt : Vt(typeof e == "function" ? e : Pt(e)));
}
function Ut(e) {
	typeof e != "function" && (e = Nt(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = [], c, l = 0; l < o; ++l) (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
	return new gr(r, this._parents);
}
function Wt(e) {
	return Array(e.length);
}
function Gt() {
	return new gr(this._enter || this._groups.map(Wt), this._parents);
}
function Kt(e, t) {
	this.ownerDocument = e.ownerDocument, this.namespaceURI = e.namespaceURI, this._next = null, this._parent = e, this.__data__ = t;
}
Kt.prototype = {
	constructor: Kt,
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
function qt(e) {
	return function() {
		return e;
	};
}
function Jt(e, t, n, r, i, a) {
	for (var o = 0, s, c = t.length, l = a.length; o < l; ++o) (s = t[o]) ? (s.__data__ = a[o], r[o] = s) : n[o] = new Kt(e, a[o]);
	for (; o < c; ++o) (s = t[o]) && (i[o] = s);
}
function Yt(e, t, n, r, i, a, o) {
	var s, c, l = /* @__PURE__ */ new Map(), u = t.length, d = a.length, f = Array(u), p;
	for (s = 0; s < u; ++s) (c = t[s]) && (f[s] = p = o.call(c, c.__data__, s, t) + "", l.has(p) ? i[s] = c : l.set(p, c));
	for (s = 0; s < d; ++s) p = o.call(e, a[s], s, a) + "", (c = l.get(p)) ? (r[s] = c, c.__data__ = a[s], l.delete(p)) : n[s] = new Kt(e, a[s]);
	for (s = 0; s < u; ++s) (c = t[s]) && l.get(f[s]) === c && (i[s] = c);
}
function Xt(e) {
	return e.__data__;
}
function Zt(e, t) {
	if (!arguments.length) return Array.from(this, Xt);
	var n = t ? Yt : Jt, r = this._parents, i = this._groups;
	typeof e != "function" && (e = qt(e));
	for (var a = i.length, o = Array(a), s = Array(a), c = Array(a), l = 0; l < a; ++l) {
		var u = r[l], d = i[l], f = d.length, p = Qt(e.call(u, u && u.__data__, l, r)), m = p.length, h = s[l] = Array(m), g = o[l] = Array(m);
		n(u, d, h, g, c[l] = Array(f), p, t);
		for (var _ = 0, v = 0, y, b; _ < m; ++_) if (y = h[_]) {
			for (_ >= v && (v = _ + 1); !(b = g[v]) && ++v < m;);
			y._next = b || null;
		}
	}
	return o = new gr(o, r), o._enter = s, o._exit = c, o;
}
function Qt(e) {
	return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function $t() {
	return new gr(this._exit || this._groups.map(Wt), this._parents);
}
function en(e, t, n) {
	var r = this.enter(), i = this, a = this.exit();
	return typeof e == "function" ? (r = e(r), r &&= r.selection()) : r = r.append(e + ""), t != null && (i = t(i), i &&= i.selection()), n == null ? a.remove() : n(a), r && i ? r.merge(i).order() : i;
}
function tn(e) {
	for (var t = e.selection ? e.selection() : e, n = this._groups, r = t._groups, i = n.length, a = r.length, o = Math.min(i, a), s = Array(i), c = 0; c < o; ++c) for (var l = n[c], u = r[c], d = l.length, f = s[c] = Array(d), p, m = 0; m < d; ++m) (p = l[m] || u[m]) && (f[m] = p);
	for (; c < i; ++c) s[c] = n[c];
	return new gr(s, this._parents);
}
function nn() {
	for (var e = this._groups, t = -1, n = e.length; ++t < n;) for (var r = e[t], i = r.length - 1, a = r[i], o; --i >= 0;) (o = r[i]) && (a && o.compareDocumentPosition(a) ^ 4 && a.parentNode.insertBefore(o, a), a = o);
	return this;
}
function rn(e) {
	e ||= an;
	function t(t, n) {
		return t && n ? e(t.__data__, n.__data__) : !t - !n;
	}
	for (var n = this._groups, r = n.length, i = Array(r), a = 0; a < r; ++a) {
		for (var o = n[a], s = o.length, c = i[a] = Array(s), l, u = 0; u < s; ++u) (l = o[u]) && (c[u] = l);
		c.sort(t);
	}
	return new gr(i, this._parents).order();
}
function an(e, t) {
	return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function on() {
	var e = arguments[0];
	return arguments[0] = this, e.apply(null, arguments), this;
}
function sn() {
	return Array.from(this);
}
function cn() {
	for (var e = this._groups, t = 0, n = e.length; t < n; ++t) for (var r = e[t], i = 0, a = r.length; i < a; ++i) {
		var o = r[i];
		if (o) return o;
	}
	return null;
}
function ln() {
	let e = 0;
	for (let t of this) ++e;
	return e;
}
function un() {
	return !this.node();
}
function dn(e) {
	for (var t = this._groups, n = 0, r = t.length; n < r; ++n) for (var i = t[n], a = 0, o = i.length, s; a < o; ++a) (s = i[a]) && e.call(s, s.__data__, a, i);
	return this;
}
function fn(e) {
	return function() {
		this.removeAttribute(e);
	};
}
function pn(e) {
	return function() {
		this.removeAttributeNS(e.space, e.local);
	};
}
function mn(e, t) {
	return function() {
		this.setAttribute(e, t);
	};
}
function hn(e, t) {
	return function() {
		this.setAttributeNS(e.space, e.local, t);
	};
}
function gn(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? this.removeAttribute(e) : this.setAttribute(e, n);
	};
}
function _n(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, n);
	};
}
function vn(e, t) {
	var n = xt(e);
	if (arguments.length < 2) {
		var r = this.node();
		return n.local ? r.getAttributeNS(n.space, n.local) : r.getAttribute(n);
	}
	return this.each((t == null ? n.local ? pn : fn : typeof t == "function" ? n.local ? _n : gn : n.local ? hn : mn)(n, t));
}
function yn(e) {
	return e.ownerDocument && e.ownerDocument.defaultView || e.document && e || e.defaultView;
}
function bn(e) {
	return function() {
		this.style.removeProperty(e);
	};
}
function xn(e, t, n) {
	return function() {
		this.style.setProperty(e, t, n);
	};
}
function Sn(e, t, n) {
	return function() {
		var r = t.apply(this, arguments);
		r == null ? this.style.removeProperty(e) : this.style.setProperty(e, r, n);
	};
}
function Cn(e, t, n) {
	return arguments.length > 1 ? this.each((t == null ? bn : typeof t == "function" ? Sn : xn)(e, t, n ?? "")) : wn(this.node(), e);
}
function wn(e, t) {
	return e.style.getPropertyValue(t) || yn(e).getComputedStyle(e, null).getPropertyValue(t);
}
function Tn(e) {
	return function() {
		delete this[e];
	};
}
function En(e, t) {
	return function() {
		this[e] = t;
	};
}
function Dn(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? delete this[e] : this[e] = n;
	};
}
function On(e, t) {
	return arguments.length > 1 ? this.each((t == null ? Tn : typeof t == "function" ? Dn : En)(e, t)) : this.node()[e];
}
function kn(e) {
	return e.trim().split(/^|\s+/);
}
function An(e) {
	return e.classList || new jn(e);
}
function jn(e) {
	this._node = e, this._names = kn(e.getAttribute("class") || "");
}
jn.prototype = {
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
function Mn(e, t) {
	for (var n = An(e), r = -1, i = t.length; ++r < i;) n.add(t[r]);
}
function Nn(e, t) {
	for (var n = An(e), r = -1, i = t.length; ++r < i;) n.remove(t[r]);
}
function Pn(e) {
	return function() {
		Mn(this, e);
	};
}
function Fn(e) {
	return function() {
		Nn(this, e);
	};
}
function In(e, t) {
	return function() {
		(t.apply(this, arguments) ? Mn : Nn)(this, e);
	};
}
function Ln(e, t) {
	var n = kn(e + "");
	if (arguments.length < 2) {
		for (var r = An(this.node()), i = -1, a = n.length; ++i < a;) if (!r.contains(n[i])) return !1;
		return !0;
	}
	return this.each((typeof t == "function" ? In : t ? Pn : Fn)(n, t));
}
function Rn() {
	this.textContent = "";
}
function zn(e) {
	return function() {
		this.textContent = e;
	};
}
function Bn(e) {
	return function() {
		var t = e.apply(this, arguments);
		this.textContent = t ?? "";
	};
}
function Vn(e) {
	return arguments.length ? this.each(e == null ? Rn : (typeof e == "function" ? Bn : zn)(e)) : this.node().textContent;
}
function Hn() {
	this.innerHTML = "";
}
function Un(e) {
	return function() {
		this.innerHTML = e;
	};
}
function Wn(e) {
	return function() {
		var t = e.apply(this, arguments);
		this.innerHTML = t ?? "";
	};
}
function Gn(e) {
	return arguments.length ? this.each(e == null ? Hn : (typeof e == "function" ? Wn : Un)(e)) : this.node().innerHTML;
}
function Kn() {
	this.nextSibling && this.parentNode.appendChild(this);
}
function qn() {
	return this.each(Kn);
}
function Jn() {
	this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function Yn() {
	return this.each(Jn);
}
function Xn(e) {
	var t = typeof e == "function" ? e : wt(e);
	return this.select(function() {
		return this.appendChild(t.apply(this, arguments));
	});
}
function Zn() {
	return null;
}
function Qn(e, t) {
	var n = typeof e == "function" ? e : wt(e), r = t == null ? Zn : typeof t == "function" ? t : Et(t);
	return this.select(function() {
		return this.insertBefore(n.apply(this, arguments), r.apply(this, arguments) || null);
	});
}
function $n() {
	var e = this.parentNode;
	e && e.removeChild(this);
}
function er() {
	return this.each($n);
}
function tr() {
	var e = this.cloneNode(!1), t = this.parentNode;
	return t ? t.insertBefore(e, this.nextSibling) : e;
}
function nr() {
	var e = this.cloneNode(!0), t = this.parentNode;
	return t ? t.insertBefore(e, this.nextSibling) : e;
}
function rr(e) {
	return this.select(e ? nr : tr);
}
function ir(e) {
	return arguments.length ? this.property("__data__", e) : this.node().__data__;
}
function ar(e) {
	return function(t) {
		e.call(this, t, this.__data__);
	};
}
function or(e) {
	return e.trim().split(/^|\s+/).map(function(e) {
		var t = "", n = e.indexOf(".");
		return n >= 0 && (t = e.slice(n + 1), e = e.slice(0, n)), {
			type: e,
			name: t
		};
	});
}
function sr(e) {
	return function() {
		var t = this.__on;
		if (t) {
			for (var n = 0, r = -1, i = t.length, a; n < i; ++n) a = t[n], (!e.type || a.type === e.type) && a.name === e.name ? this.removeEventListener(a.type, a.listener, a.options) : t[++r] = a;
			++r ? t.length = r : delete this.__on;
		}
	};
}
function cr(e, t, n) {
	return function() {
		var r = this.__on, i, a = ar(t);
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
function lr(e, t, n) {
	var r = or(e + ""), i, a = r.length, o;
	if (arguments.length < 2) {
		var s = this.node().__on;
		if (s) {
			for (var c = 0, l = s.length, u; c < l; ++c) for (i = 0, u = s[c]; i < a; ++i) if ((o = r[i]).type === u.type && o.name === u.name) return u.value;
		}
		return;
	}
	for (s = t ? cr : sr, i = 0; i < a; ++i) this.each(s(r[i], t, n));
	return this;
}
function ur(e, t, n) {
	var r = yn(e), i = r.CustomEvent;
	typeof i == "function" ? i = new i(t, n) : (i = r.document.createEvent("Event"), n ? (i.initEvent(t, n.bubbles, n.cancelable), i.detail = n.detail) : i.initEvent(t, !1, !1)), e.dispatchEvent(i);
}
function dr(e, t) {
	return function() {
		return ur(this, e, t);
	};
}
function fr(e, t) {
	return function() {
		return ur(this, e, t.apply(this, arguments));
	};
}
function pr(e, t) {
	return this.each((typeof t == "function" ? fr : dr)(e, t));
}
function* mr() {
	for (var e = this._groups, t = 0, n = e.length; t < n; ++t) for (var r = e[t], i = 0, a = r.length, o; i < a; ++i) (o = r[i]) && (yield o);
}
var hr = [null];
function gr(e, t) {
	this._groups = e, this._parents = t;
}
function _r() {
	return new gr([[document.documentElement]], hr);
}
function vr() {
	return this;
}
gr.prototype = _r.prototype = {
	constructor: gr,
	select: Dt,
	selectAll: Mt,
	selectChild: Rt,
	selectChildren: Ht,
	filter: Ut,
	data: Zt,
	enter: Gt,
	exit: $t,
	join: en,
	merge: tn,
	selection: vr,
	order: nn,
	sort: rn,
	call: on,
	nodes: sn,
	node: cn,
	size: ln,
	empty: un,
	each: dn,
	attr: vn,
	style: Cn,
	property: On,
	classed: Ln,
	text: Vn,
	html: Gn,
	raise: qn,
	lower: Yn,
	append: Xn,
	insert: Qn,
	remove: er,
	clone: rr,
	datum: ir,
	on: lr,
	dispatch: pr,
	[Symbol.iterator]: mr
};
function yr(e) {
	return typeof e == "string" ? new gr([[document.querySelector(e)]], [document.documentElement]) : new gr([[e]], hr);
}
function br(e) {
	let t;
	for (; t = e.sourceEvent;) e = t;
	return e;
}
function xr(e, t) {
	if (e = br(e), t === void 0 && (t = e.currentTarget), t) {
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
var Sr = { passive: !1 }, Cr = {
	capture: !0,
	passive: !1
};
function wr(e) {
	e.stopImmediatePropagation();
}
function Tr(e) {
	e.preventDefault(), e.stopImmediatePropagation();
}
function Er(e) {
	var t = e.document.documentElement, n = yr(e).on("dragstart.drag", Tr, Cr);
	"onselectstart" in t ? n.on("selectstart.drag", Tr, Cr) : (t.__noselect = t.style.MozUserSelect, t.style.MozUserSelect = "none");
}
function Dr(e, t) {
	var n = e.document.documentElement, r = yr(e).on("dragstart.drag", null);
	t && (r.on("click.drag", Tr, Cr), setTimeout(function() {
		r.on("click.drag", null);
	}, 0)), "onselectstart" in n ? r.on("selectstart.drag", null) : (n.style.MozUserSelect = n.__noselect, delete n.__noselect);
}
var Or = (e) => () => e;
function kr(e, { sourceEvent: t, subject: n, target: r, identifier: i, active: a, x: o, y: s, dx: c, dy: l, dispatch: u }) {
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
		subject: {
			value: n,
			enumerable: !0,
			configurable: !0
		},
		target: {
			value: r,
			enumerable: !0,
			configurable: !0
		},
		identifier: {
			value: i,
			enumerable: !0,
			configurable: !0
		},
		active: {
			value: a,
			enumerable: !0,
			configurable: !0
		},
		x: {
			value: o,
			enumerable: !0,
			configurable: !0
		},
		y: {
			value: s,
			enumerable: !0,
			configurable: !0
		},
		dx: {
			value: c,
			enumerable: !0,
			configurable: !0
		},
		dy: {
			value: l,
			enumerable: !0,
			configurable: !0
		},
		_: { value: u }
	});
}
kr.prototype.on = function() {
	var e = this._.on.apply(this._, arguments);
	return e === this._ ? this : e;
};
function Ar(e) {
	return !e.ctrlKey && !e.button;
}
function jr() {
	return this.parentNode;
}
function Mr(e, t) {
	return t ?? {
		x: e.x,
		y: e.y
	};
}
function Nr() {
	return navigator.maxTouchPoints || "ontouchstart" in this;
}
function Pr() {
	var e = Ar, t = jr, n = Mr, r = Nr, i = {}, a = mt("start", "drag", "end"), o = 0, s, c, l, u, d = 0;
	function f(e) {
		e.on("mousedown.drag", p).filter(r).on("touchstart.drag", g).on("touchmove.drag", _, Sr).on("touchend.drag touchcancel.drag", v).style("touch-action", "none").style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
	}
	function p(n, r) {
		if (!u && e.call(this, n, r)) {
			var i = y(this, t.call(this, n, r), n, r, "mouse");
			i && (yr(n.view).on("mousemove.drag", m, Cr).on("mouseup.drag", h, Cr), Er(n.view), wr(n), l = !1, s = n.clientX, c = n.clientY, i("start", n));
		}
	}
	function m(e) {
		if (Tr(e), !l) {
			var t = e.clientX - s, n = e.clientY - c;
			l = t * t + n * n > d;
		}
		i.mouse("drag", e);
	}
	function h(e) {
		yr(e.view).on("mousemove.drag mouseup.drag", null), Dr(e.view, l), Tr(e), i.mouse("end", e);
	}
	function g(n, r) {
		if (e.call(this, n, r)) for (var i = n.changedTouches, a = t.call(this, n, r), o = i.length, s = 0, c; s < o; ++s) (c = y(this, a, n, r, i[s].identifier, i[s])) && (wr(n), c("start", n, i[s]));
	}
	function _(e) {
		for (var t = e.changedTouches, n = t.length, r = 0, a; r < n; ++r) (a = i[t[r].identifier]) && (Tr(e), a("drag", e, t[r]));
	}
	function v(e) {
		var t = e.changedTouches, n = t.length, r, a;
		for (u && clearTimeout(u), u = setTimeout(function() {
			u = null;
		}, 500), r = 0; r < n; ++r) (a = i[t[r].identifier]) && (wr(e), a("end", e, t[r]));
	}
	function y(e, t, r, s, c, l) {
		var u = a.copy(), d = xr(l || r, t), p, m, h;
		if ((h = n.call(e, new kr("beforestart", {
			sourceEvent: r,
			target: f,
			identifier: c,
			active: o,
			x: d[0],
			y: d[1],
			dx: 0,
			dy: 0,
			dispatch: u
		}), s)) != null) return p = h.x - d[0] || 0, m = h.y - d[1] || 0, function n(r, a, l) {
			var g = d, _;
			switch (r) {
				case "start":
					i[c] = n, _ = o++;
					break;
				case "end": delete i[c], --o;
				case "drag": d = xr(l || a, t), _ = o;
			}
			u.call(r, e, new kr(r, {
				sourceEvent: a,
				subject: h,
				target: f,
				identifier: c,
				active: _,
				x: d[0] + p,
				y: d[1] + m,
				dx: d[0] - g[0],
				dy: d[1] - g[1],
				dispatch: u
			}), s);
		};
	}
	return f.filter = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : Or(!!t), f) : e;
	}, f.container = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : Or(e), f) : t;
	}, f.subject = function(e) {
		return arguments.length ? (n = typeof e == "function" ? e : Or(e), f) : n;
	}, f.touchable = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : Or(!!e), f) : r;
	}, f.on = function() {
		var e = a.on.apply(a, arguments);
		return e === a ? f : e;
	}, f.clickDistance = function(e) {
		return arguments.length ? (d = (e = +e) * e, f) : Math.sqrt(d);
	}, f;
}
function Fr(e, t, n) {
	e.prototype = t.prototype = n, n.constructor = e;
}
function Ir(e, t) {
	var n = Object.create(e.prototype);
	for (var r in t) n[r] = t[r];
	return n;
}
function Lr() {}
var Rr = .7, zr = 1 / Rr, Br = "\\s*([+-]?\\d+)\\s*", Vr = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", Hr = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", Ur = /^#([0-9a-f]{3,8})$/, Wr = RegExp(`^rgb\\(${Br},${Br},${Br}\\)$`), Gr = RegExp(`^rgb\\(${Hr},${Hr},${Hr}\\)$`), Kr = RegExp(`^rgba\\(${Br},${Br},${Br},${Vr}\\)$`), qr = RegExp(`^rgba\\(${Hr},${Hr},${Hr},${Vr}\\)$`), Jr = RegExp(`^hsl\\(${Vr},${Hr},${Hr}\\)$`), Yr = RegExp(`^hsla\\(${Vr},${Hr},${Hr},${Vr}\\)$`), Xr = {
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
Fr(Lr, ti, {
	copy(e) {
		return Object.assign(new this.constructor(), this, e);
	},
	displayable() {
		return this.rgb().displayable();
	},
	hex: Zr,
	formatHex: Zr,
	formatHex8: Qr,
	formatHsl: $r,
	formatRgb: ei,
	toString: ei
});
function Zr() {
	return this.rgb().formatHex();
}
function Qr() {
	return this.rgb().formatHex8();
}
function $r() {
	return mi(this).formatHsl();
}
function ei() {
	return this.rgb().formatRgb();
}
function ti(e) {
	var t, n;
	return e = (e + "").trim().toLowerCase(), (t = Ur.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? ni(t) : n === 3 ? new oi(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? ri(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? ri(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = Wr.exec(e)) ? new oi(t[1], t[2], t[3], 1) : (t = Gr.exec(e)) ? new oi(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = Kr.exec(e)) ? ri(t[1], t[2], t[3], t[4]) : (t = qr.exec(e)) ? ri(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = Jr.exec(e)) ? pi(t[1], t[2] / 100, t[3] / 100, 1) : (t = Yr.exec(e)) ? pi(t[1], t[2] / 100, t[3] / 100, t[4]) : Xr.hasOwnProperty(e) ? ni(Xr[e]) : e === "transparent" ? new oi(NaN, NaN, NaN, 0) : null;
}
function ni(e) {
	return new oi(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function ri(e, t, n, r) {
	return r <= 0 && (e = t = n = NaN), new oi(e, t, n, r);
}
function ii(e) {
	return e instanceof Lr || (e = ti(e)), e ? (e = e.rgb(), new oi(e.r, e.g, e.b, e.opacity)) : new oi();
}
function ai(e, t, n, r) {
	return arguments.length === 1 ? ii(e) : new oi(e, t, n, r ?? 1);
}
function oi(e, t, n, r) {
	this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
Fr(oi, ai, Ir(Lr, {
	brighter(e) {
		return e = e == null ? zr : zr ** +e, new oi(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? Rr : Rr ** +e, new oi(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	rgb() {
		return this;
	},
	clamp() {
		return new oi(di(this.r), di(this.g), di(this.b), ui(this.opacity));
	},
	displayable() {
		return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
	},
	hex: si,
	formatHex: si,
	formatHex8: ci,
	formatRgb: li,
	toString: li
}));
function si() {
	return `#${fi(this.r)}${fi(this.g)}${fi(this.b)}`;
}
function ci() {
	return `#${fi(this.r)}${fi(this.g)}${fi(this.b)}${fi((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function li() {
	let e = ui(this.opacity);
	return `${e === 1 ? "rgb(" : "rgba("}${di(this.r)}, ${di(this.g)}, ${di(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function ui(e) {
	return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function di(e) {
	return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function fi(e) {
	return e = di(e), (e < 16 ? "0" : "") + e.toString(16);
}
function pi(e, t, n, r) {
	return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new gi(e, t, n, r);
}
function mi(e) {
	if (e instanceof gi) return new gi(e.h, e.s, e.l, e.opacity);
	if (e instanceof Lr || (e = ti(e)), !e) return new gi();
	if (e instanceof gi) return e;
	e = e.rgb();
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = NaN, s = a - i, c = (a + i) / 2;
	return s ? (o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4, s /= c < .5 ? a + i : 2 - a - i, o *= 60) : s = c > 0 && c < 1 ? 0 : o, new gi(o, s, c, e.opacity);
}
function hi(e, t, n, r) {
	return arguments.length === 1 ? mi(e) : new gi(e, t, n, r ?? 1);
}
function gi(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
Fr(gi, hi, Ir(Lr, {
	brighter(e) {
		return e = e == null ? zr : zr ** +e, new gi(this.h, this.s, this.l * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? Rr : Rr ** +e, new gi(this.h, this.s, this.l * e, this.opacity);
	},
	rgb() {
		var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < .5 ? n : 1 - n) * t, i = 2 * n - r;
		return new oi(yi(e >= 240 ? e - 240 : e + 120, i, r), yi(e, i, r), yi(e < 120 ? e + 240 : e - 120, i, r), this.opacity);
	},
	clamp() {
		return new gi(_i(this.h), vi(this.s), vi(this.l), ui(this.opacity));
	},
	displayable() {
		return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
	},
	formatHsl() {
		let e = ui(this.opacity);
		return `${e === 1 ? "hsl(" : "hsla("}${_i(this.h)}, ${vi(this.s) * 100}%, ${vi(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
	}
}));
function _i(e) {
	return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function vi(e) {
	return Math.max(0, Math.min(1, e || 0));
}
function yi(e, t, n) {
	return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
var bi = (e) => () => e;
function xi(e, t) {
	return function(n) {
		return e + n * t;
	};
}
function Si(e, t, n) {
	return e **= +n, t = t ** +n - e, n = 1 / n, function(r) {
		return (e + r * t) ** +n;
	};
}
function Ci(e) {
	return (e = +e) == 1 ? wi : function(t, n) {
		return n - t ? Si(t, n, e) : bi(isNaN(t) ? n : t);
	};
}
function wi(e, t) {
	var n = t - e;
	return n ? xi(e, n) : bi(isNaN(e) ? t : e);
}
var Ti = function e(t) {
	var n = Ci(t);
	function r(e, t) {
		var r = n((e = ai(e)).r, (t = ai(t)).r), i = n(e.g, t.g), a = n(e.b, t.b), o = wi(e.opacity, t.opacity);
		return function(t) {
			return e.r = r(t), e.g = i(t), e.b = a(t), e.opacity = o(t), e + "";
		};
	}
	return r.gamma = e, r;
}(1);
function Ei(e, t) {
	t ||= [];
	var n = e ? Math.min(t.length, e.length) : 0, r = t.slice(), i;
	return function(a) {
		for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
		return r;
	};
}
function Di(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function Oi(e, t) {
	for (var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = Array(r), a = Array(n), o = 0; o < r; ++o) i[o] = Li(e[o], t[o]);
	for (; o < n; ++o) a[o] = t[o];
	return function(e) {
		for (o = 0; o < r; ++o) a[o] = i[o](e);
		return a;
	};
}
function ki(e, t) {
	var n = /* @__PURE__ */ new Date();
	return e = +e, t = +t, function(r) {
		return n.setTime(e * (1 - r) + t * r), n;
	};
}
function Ai(e, t) {
	return e = +e, t = +t, function(n) {
		return e * (1 - n) + t * n;
	};
}
function ji(e, t) {
	var n = {}, r = {}, i;
	for (i in (typeof e != "object" || !e) && (e = {}), (typeof t != "object" || !t) && (t = {}), t) i in e ? n[i] = Li(e[i], t[i]) : r[i] = t[i];
	return function(e) {
		for (i in n) r[i] = n[i](e);
		return r;
	};
}
var Mi = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, Ni = new RegExp(Mi.source, "g");
function Pi(e) {
	return function() {
		return e;
	};
}
function Fi(e) {
	return function(t) {
		return e(t) + "";
	};
}
function Ii(e, t) {
	var n = Mi.lastIndex = Ni.lastIndex = 0, r, i, a, o = -1, s = [], c = [];
	for (e += "", t += ""; (r = Mi.exec(e)) && (i = Ni.exec(t));) (a = i.index) > n && (a = t.slice(n, a), s[o] ? s[o] += a : s[++o] = a), (r = r[0]) === (i = i[0]) ? s[o] ? s[o] += i : s[++o] = i : (s[++o] = null, c.push({
		i: o,
		x: Ai(r, i)
	})), n = Ni.lastIndex;
	return n < t.length && (a = t.slice(n), s[o] ? s[o] += a : s[++o] = a), s.length < 2 ? c[0] ? Fi(c[0].x) : Pi(t) : (t = c.length, function(e) {
		for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
		return s.join("");
	});
}
function Li(e, t) {
	var n = typeof t, r;
	return t == null || n === "boolean" ? bi(t) : (n === "number" ? Ai : n === "string" ? (r = ti(t)) ? (t = r, Ti) : Ii : t instanceof ti ? Ti : t instanceof Date ? ki : Di(t) ? Ei : Array.isArray(t) ? Oi : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? ji : Ai)(e, t);
}
var Ri = 180 / Math.PI, zi = {
	translateX: 0,
	translateY: 0,
	rotate: 0,
	skewX: 0,
	scaleX: 1,
	scaleY: 1
};
function Bi(e, t, n, r, i, a) {
	var o, s, c;
	return (o = Math.sqrt(e * e + t * t)) && (e /= o, t /= o), (c = e * n + t * r) && (n -= e * c, r -= t * c), (s = Math.sqrt(n * n + r * r)) && (n /= s, r /= s, c /= s), e * r < t * n && (e = -e, t = -t, c = -c, o = -o), {
		translateX: i,
		translateY: a,
		rotate: Math.atan2(t, e) * Ri,
		skewX: Math.atan(c) * Ri,
		scaleX: o,
		scaleY: s
	};
}
var Vi;
function Hi(e) {
	let t = new (typeof DOMMatrix == "function" ? DOMMatrix : WebKitCSSMatrix)(e + "");
	return t.isIdentity ? zi : Bi(t.a, t.b, t.c, t.d, t.e, t.f);
}
function Ui(e) {
	return e == null || (Vi ||= document.createElementNS("http://www.w3.org/2000/svg", "g"), Vi.setAttribute("transform", e), !(e = Vi.transform.baseVal.consolidate())) ? zi : (e = e.matrix, Bi(e.a, e.b, e.c, e.d, e.e, e.f));
}
function Wi(e, t, n, r) {
	function i(e) {
		return e.length ? e.pop() + " " : "";
	}
	function a(e, r, i, a, o, s) {
		if (e !== i || r !== a) {
			var c = o.push("translate(", null, t, null, n);
			s.push({
				i: c - 4,
				x: Ai(e, i)
			}, {
				i: c - 2,
				x: Ai(r, a)
			});
		} else (i || a) && o.push("translate(" + i + t + a + n);
	}
	function o(e, t, n, a) {
		e === t ? t && n.push(i(n) + "rotate(" + t + r) : (e - t > 180 ? t += 360 : t - e > 180 && (e += 360), a.push({
			i: n.push(i(n) + "rotate(", null, r) - 2,
			x: Ai(e, t)
		}));
	}
	function s(e, t, n, a) {
		e === t ? t && n.push(i(n) + "skewX(" + t + r) : a.push({
			i: n.push(i(n) + "skewX(", null, r) - 2,
			x: Ai(e, t)
		});
	}
	function c(e, t, n, r, a, o) {
		if (e !== n || t !== r) {
			var s = a.push(i(a) + "scale(", null, ",", null, ")");
			o.push({
				i: s - 4,
				x: Ai(e, n)
			}, {
				i: s - 2,
				x: Ai(t, r)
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
var Gi = Wi(Hi, "px, ", "px)", "deg)"), Ki = Wi(Ui, ", ", ")", ")"), qi = 1e-12;
function Ji(e) {
	return ((e = Math.exp(e)) + 1 / e) / 2;
}
function Yi(e) {
	return ((e = Math.exp(e)) - 1 / e) / 2;
}
function Xi(e) {
	return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
var Zi = function e(t, n, r) {
	function i(e, i) {
		var a = e[0], o = e[1], s = e[2], c = i[0], l = i[1], u = i[2], d = c - a, f = l - o, p = d * d + f * f, m, h;
		if (p < qi) h = Math.log(u / s) / t, m = function(e) {
			return [
				a + e * d,
				o + e * f,
				s * Math.exp(t * e * h)
			];
		};
		else {
			var g = Math.sqrt(p), _ = (u * u - s * s + r * p) / (2 * s * n * g), v = (u * u - s * s - r * p) / (2 * u * n * g), y = Math.log(Math.sqrt(_ * _ + 1) - _);
			h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t, m = function(e) {
				var r = e * h, i = Ji(y), c = s / (n * g) * (i * Xi(t * r + y) - Yi(y));
				return [
					a + c * d,
					o + c * f,
					s * i / Ji(t * r + y)
				];
			};
		}
		return m.duration = h * 1e3 * t / Math.SQRT2, m;
	}
	return i.rho = function(t) {
		var n = Math.max(.001, +t), r = n * n;
		return e(n, r, r * r);
	}, i;
}(Math.SQRT2, 2, 4), Qi = 0, $i = 0, ea = 0, ta = 1e3, na, ra, ia = 0, aa = 0, oa = 0, sa = typeof performance == "object" && performance.now ? performance : Date, ca = typeof window == "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(e) {
	setTimeout(e, 17);
};
function la() {
	return aa ||= (ca(ua), sa.now() + oa);
}
function ua() {
	aa = 0;
}
function da() {
	this._call = this._time = this._next = null;
}
da.prototype = fa.prototype = {
	constructor: da,
	restart: function(e, t, n) {
		if (typeof e != "function") throw TypeError("callback is not a function");
		n = (n == null ? la() : +n) + (t == null ? 0 : +t), !this._next && ra !== this && (ra ? ra._next = this : na = this, ra = this), this._call = e, this._time = n, _a();
	},
	stop: function() {
		this._call && (this._call = null, this._time = Infinity, _a());
	}
};
function fa(e, t, n) {
	var r = new da();
	return r.restart(e, t, n), r;
}
function pa() {
	la(), ++Qi;
	for (var e = na, t; e;) (t = aa - e._time) >= 0 && e._call.call(void 0, t), e = e._next;
	--Qi;
}
function ma() {
	aa = (ia = sa.now()) + oa, Qi = $i = 0;
	try {
		pa();
	} finally {
		Qi = 0, ga(), aa = 0;
	}
}
function ha() {
	var e = sa.now(), t = e - ia;
	t > ta && (oa -= t, ia = e);
}
function ga() {
	for (var e, t = na, n, r = Infinity; t;) t._call ? (r > t._time && (r = t._time), e = t, t = t._next) : (n = t._next, t._next = null, t = e ? e._next = n : na = n);
	ra = e, _a(r);
}
function _a(e) {
	Qi || ($i &&= clearTimeout($i), e - aa > 24 ? (e < Infinity && ($i = setTimeout(ma, e - sa.now() - oa)), ea &&= clearInterval(ea)) : (ea ||= (ia = sa.now(), setInterval(ha, ta)), Qi = 1, ca(ma)));
}
function va(e, t, n) {
	var r = new da();
	return t = t == null ? 0 : +t, r.restart((n) => {
		r.stop(), e(n + t);
	}, t, n), r;
}
var ya = mt("start", "end", "cancel", "interrupt"), ba = [], xa = 0, Sa = 1, Ca = 2, wa = 3, Ta = 4, Ea = 5, Da = 6;
function Oa(e, t, n, r, i, a) {
	var o = e.__transition;
	if (!o) e.__transition = {};
	else if (n in o) return;
	Ma(e, n, {
		name: t,
		index: r,
		group: i,
		on: ya,
		tween: ba,
		time: a.time,
		delay: a.delay,
		duration: a.duration,
		ease: a.ease,
		timer: null,
		state: xa
	});
}
function ka(e, t) {
	var n = ja(e, t);
	if (n.state > xa) throw Error("too late; already scheduled");
	return n;
}
function Aa(e, t) {
	var n = ja(e, t);
	if (n.state > wa) throw Error("too late; already running");
	return n;
}
function ja(e, t) {
	var n = e.__transition;
	if (!n || !(n = n[t])) throw Error("transition not found");
	return n;
}
function Ma(e, t, n) {
	var r = e.__transition, i;
	r[t] = n, n.timer = fa(a, 0, n.time);
	function a(e) {
		n.state = Sa, n.timer.restart(o, n.delay, n.time), n.delay <= e && o(e - n.delay);
	}
	function o(a) {
		var l, u, d, f;
		if (n.state !== Sa) return c();
		for (l in r) if (f = r[l], f.name === n.name) {
			if (f.state === wa) return va(o);
			f.state === Ta ? (f.state = Da, f.timer.stop(), f.on.call("interrupt", e, e.__data__, f.index, f.group), delete r[l]) : +l < t && (f.state = Da, f.timer.stop(), f.on.call("cancel", e, e.__data__, f.index, f.group), delete r[l]);
		}
		if (va(function() {
			n.state === wa && (n.state = Ta, n.timer.restart(s, n.delay, n.time), s(a));
		}), n.state = Ca, n.on.call("start", e, e.__data__, n.index, n.group), n.state === Ca) {
			for (n.state = wa, i = Array(d = n.tween.length), l = 0, u = -1; l < d; ++l) (f = n.tween[l].value.call(e, e.__data__, n.index, n.group)) && (i[++u] = f);
			i.length = u + 1;
		}
	}
	function s(t) {
		for (var r = t < n.duration ? n.ease.call(null, t / n.duration) : (n.timer.restart(c), n.state = Ea, 1), a = -1, o = i.length; ++a < o;) i[a].call(e, r);
		n.state === Ea && (n.on.call("end", e, e.__data__, n.index, n.group), c());
	}
	function c() {
		for (var i in n.state = Da, n.timer.stop(), delete r[t], r) return;
		delete e.__transition;
	}
}
function Na(e, t) {
	var n = e.__transition, r, i, a = !0, o;
	if (n) {
		for (o in t = t == null ? null : t + "", n) {
			if ((r = n[o]).name !== t) {
				a = !1;
				continue;
			}
			i = r.state > Ca && r.state < Ea, r.state = Da, r.timer.stop(), r.on.call(i ? "interrupt" : "cancel", e, e.__data__, r.index, r.group), delete n[o];
		}
		a && delete e.__transition;
	}
}
function Pa(e) {
	return this.each(function() {
		Na(this, e);
	});
}
function Fa(e, t) {
	var n, r;
	return function() {
		var i = Aa(this, e), a = i.tween;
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
function Ia(e, t, n) {
	var r, i;
	if (typeof n != "function") throw Error();
	return function() {
		var a = Aa(this, e), o = a.tween;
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
function La(e, t) {
	var n = this._id;
	if (e += "", arguments.length < 2) {
		for (var r = ja(this.node(), n).tween, i = 0, a = r.length, o; i < a; ++i) if ((o = r[i]).name === e) return o.value;
		return null;
	}
	return this.each((t == null ? Fa : Ia)(n, e, t));
}
function Ra(e, t, n) {
	var r = e._id;
	return e.each(function() {
		var e = Aa(this, r);
		(e.value ||= {})[t] = n.apply(this, arguments);
	}), function(e) {
		return ja(e, r).value[t];
	};
}
function za(e, t) {
	var n;
	return (typeof t == "number" ? Ai : t instanceof ti ? Ti : (n = ti(t)) ? (t = n, Ti) : Ii)(e, t);
}
function Ba(e) {
	return function() {
		this.removeAttribute(e);
	};
}
function Va(e) {
	return function() {
		this.removeAttributeNS(e.space, e.local);
	};
}
function Ha(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = this.getAttribute(e);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function Ua(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = this.getAttributeNS(e.space, e.local);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function Wa(e, t, n) {
	var r, i, a;
	return function() {
		var o, s = n(this), c;
		return s == null ? void this.removeAttribute(e) : (o = this.getAttribute(e), c = s + "", o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s)));
	};
}
function Ga(e, t, n) {
	var r, i, a;
	return function() {
		var o, s = n(this), c;
		return s == null ? void this.removeAttributeNS(e.space, e.local) : (o = this.getAttributeNS(e.space, e.local), c = s + "", o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s)));
	};
}
function Ka(e, t) {
	var n = xt(e), r = n === "transform" ? Ki : za;
	return this.attrTween(e, typeof t == "function" ? (n.local ? Ga : Wa)(n, r, Ra(this, "attr." + e, t)) : t == null ? (n.local ? Va : Ba)(n) : (n.local ? Ua : Ha)(n, r, t));
}
function qa(e, t) {
	return function(n) {
		this.setAttribute(e, t.call(this, n));
	};
}
function Ja(e, t) {
	return function(n) {
		this.setAttributeNS(e.space, e.local, t.call(this, n));
	};
}
function Ya(e, t) {
	var n, r;
	function i() {
		var i = t.apply(this, arguments);
		return i !== r && (n = (r = i) && Ja(e, i)), n;
	}
	return i._value = t, i;
}
function Xa(e, t) {
	var n, r;
	function i() {
		var i = t.apply(this, arguments);
		return i !== r && (n = (r = i) && qa(e, i)), n;
	}
	return i._value = t, i;
}
function Za(e, t) {
	var n = "attr." + e;
	if (arguments.length < 2) return (n = this.tween(n)) && n._value;
	if (t == null) return this.tween(n, null);
	if (typeof t != "function") throw Error();
	var r = xt(e);
	return this.tween(n, (r.local ? Ya : Xa)(r, t));
}
function Qa(e, t) {
	return function() {
		ka(this, e).delay = +t.apply(this, arguments);
	};
}
function $a(e, t) {
	return t = +t, function() {
		ka(this, e).delay = t;
	};
}
function eo(e) {
	var t = this._id;
	return arguments.length ? this.each((typeof e == "function" ? Qa : $a)(t, e)) : ja(this.node(), t).delay;
}
function to(e, t) {
	return function() {
		Aa(this, e).duration = +t.apply(this, arguments);
	};
}
function no(e, t) {
	return t = +t, function() {
		Aa(this, e).duration = t;
	};
}
function ro(e) {
	var t = this._id;
	return arguments.length ? this.each((typeof e == "function" ? to : no)(t, e)) : ja(this.node(), t).duration;
}
function io(e, t) {
	if (typeof t != "function") throw Error();
	return function() {
		Aa(this, e).ease = t;
	};
}
function ao(e) {
	var t = this._id;
	return arguments.length ? this.each(io(t, e)) : ja(this.node(), t).ease;
}
function oo(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		if (typeof n != "function") throw Error();
		Aa(this, e).ease = n;
	};
}
function so(e) {
	if (typeof e != "function") throw Error();
	return this.each(oo(this._id, e));
}
function co(e) {
	typeof e != "function" && (e = Nt(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = [], c, l = 0; l < o; ++l) (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
	return new Ro(r, this._parents, this._name, this._id);
}
function lo(e) {
	if (e._id !== this._id) throw Error();
	for (var t = this._groups, n = e._groups, r = t.length, i = n.length, a = Math.min(r, i), o = Array(r), s = 0; s < a; ++s) for (var c = t[s], l = n[s], u = c.length, d = o[s] = Array(u), f, p = 0; p < u; ++p) (f = c[p] || l[p]) && (d[p] = f);
	for (; s < r; ++s) o[s] = t[s];
	return new Ro(o, this._parents, this._name, this._id);
}
function uo(e) {
	return (e + "").trim().split(/^|\s+/).every(function(e) {
		var t = e.indexOf(".");
		return t >= 0 && (e = e.slice(0, t)), !e || e === "start";
	});
}
function fo(e, t, n) {
	var r, i, a = uo(t) ? ka : Aa;
	return function() {
		var o = a(this, e), s = o.on;
		s !== r && (i = (r = s).copy()).on(t, n), o.on = i;
	};
}
function po(e, t) {
	var n = this._id;
	return arguments.length < 2 ? ja(this.node(), n).on.on(e) : this.each(fo(n, e, t));
}
function mo(e) {
	return function() {
		var t = this.parentNode;
		for (var n in this.__transition) if (+n !== e) return;
		t && t.removeChild(this);
	};
}
function ho() {
	return this.on("end.remove", mo(this._id));
}
function go(e) {
	var t = this._name, n = this._id;
	typeof e != "function" && (e = Et(e));
	for (var r = this._groups, i = r.length, a = Array(i), o = 0; o < i; ++o) for (var s = r[o], c = s.length, l = a[o] = Array(c), u, d, f = 0; f < c; ++f) (u = s[f]) && (d = e.call(u, u.__data__, f, s)) && ("__data__" in u && (d.__data__ = u.__data__), l[f] = d, Oa(l[f], t, n, f, l, ja(u, n)));
	return new Ro(a, this._parents, t, n);
}
function _o(e) {
	var t = this._name, n = this._id;
	typeof e != "function" && (e = At(e));
	for (var r = this._groups, i = r.length, a = [], o = [], s = 0; s < i; ++s) for (var c = r[s], l = c.length, u, d = 0; d < l; ++d) if (u = c[d]) {
		for (var f = e.call(u, u.__data__, d, c), p, m = ja(u, n), h = 0, g = f.length; h < g; ++h) (p = f[h]) && Oa(p, t, n, h, f, m);
		a.push(f), o.push(u);
	}
	return new Ro(a, o, t, n);
}
var vo = _r.prototype.constructor;
function yo() {
	return new vo(this._groups, this._parents);
}
function bo(e, t) {
	var n, r, i;
	return function() {
		var a = wn(this, e), o = (this.style.removeProperty(e), wn(this, e));
		return a === o ? null : a === n && o === r ? i : i = t(n = a, r = o);
	};
}
function xo(e) {
	return function() {
		this.style.removeProperty(e);
	};
}
function So(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = wn(this, e);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function Co(e, t, n) {
	var r, i, a;
	return function() {
		var o = wn(this, e), s = n(this), c = s + "";
		return s ?? (c = s = (this.style.removeProperty(e), wn(this, e))), o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s));
	};
}
function wo(e, t) {
	var n, r, i, a = "style." + t, o = "end." + a, s;
	return function() {
		var c = Aa(this, e), l = c.on, u = c.value[a] == null ? s ||= xo(t) : void 0;
		(l !== n || i !== u) && (r = (n = l).copy()).on(o, i = u), c.on = r;
	};
}
function To(e, t, n) {
	var r = (e += "") == "transform" ? Gi : za;
	return t == null ? this.styleTween(e, bo(e, r)).on("end.style." + e, xo(e)) : typeof t == "function" ? this.styleTween(e, Co(e, r, Ra(this, "style." + e, t))).each(wo(this._id, e)) : this.styleTween(e, So(e, r, t), n).on("end.style." + e, null);
}
function Eo(e, t, n) {
	return function(r) {
		this.style.setProperty(e, t.call(this, r), n);
	};
}
function Do(e, t, n) {
	var r, i;
	function a() {
		var a = t.apply(this, arguments);
		return a !== i && (r = (i = a) && Eo(e, a, n)), r;
	}
	return a._value = t, a;
}
function Oo(e, t, n) {
	var r = "style." + (e += "");
	if (arguments.length < 2) return (r = this.tween(r)) && r._value;
	if (t == null) return this.tween(r, null);
	if (typeof t != "function") throw Error();
	return this.tween(r, Do(e, t, n ?? ""));
}
function ko(e) {
	return function() {
		this.textContent = e;
	};
}
function Ao(e) {
	return function() {
		var t = e(this);
		this.textContent = t ?? "";
	};
}
function jo(e) {
	return this.tween("text", typeof e == "function" ? Ao(Ra(this, "text", e)) : ko(e == null ? "" : e + ""));
}
function Mo(e) {
	return function(t) {
		this.textContent = e.call(this, t);
	};
}
function No(e) {
	var t, n;
	function r() {
		var r = e.apply(this, arguments);
		return r !== n && (t = (n = r) && Mo(r)), t;
	}
	return r._value = e, r;
}
function Po(e) {
	var t = "text";
	if (arguments.length < 1) return (t = this.tween(t)) && t._value;
	if (e == null) return this.tween(t, null);
	if (typeof e != "function") throw Error();
	return this.tween(t, No(e));
}
function Fo() {
	for (var e = this._name, t = this._id, n = zo(), r = this._groups, i = r.length, a = 0; a < i; ++a) for (var o = r[a], s = o.length, c, l = 0; l < s; ++l) if (c = o[l]) {
		var u = ja(c, t);
		Oa(c, e, n, l, o, {
			time: u.time + u.delay + u.duration,
			delay: 0,
			duration: u.duration,
			ease: u.ease
		});
	}
	return new Ro(r, this._parents, e, n);
}
function Io() {
	var e, t, n = this, r = n._id, i = n.size();
	return new Promise(function(a, o) {
		var s = { value: o }, c = { value: function() {
			--i === 0 && a();
		} };
		n.each(function() {
			var n = Aa(this, r), i = n.on;
			i !== e && (t = (e = i).copy(), t._.cancel.push(s), t._.interrupt.push(s), t._.end.push(c)), n.on = t;
		}), i === 0 && a();
	});
}
var Lo = 0;
function Ro(e, t, n, r) {
	this._groups = e, this._parents = t, this._name = n, this._id = r;
}
function zo() {
	return ++Lo;
}
var Bo = _r.prototype;
Ro.prototype = {
	constructor: Ro,
	select: go,
	selectAll: _o,
	selectChild: Bo.selectChild,
	selectChildren: Bo.selectChildren,
	filter: co,
	merge: lo,
	selection: yo,
	transition: Fo,
	call: Bo.call,
	nodes: Bo.nodes,
	node: Bo.node,
	size: Bo.size,
	empty: Bo.empty,
	each: Bo.each,
	on: po,
	attr: Ka,
	attrTween: Za,
	style: To,
	styleTween: Oo,
	text: jo,
	textTween: Po,
	remove: ho,
	tween: La,
	delay: eo,
	duration: ro,
	ease: ao,
	easeVarying: so,
	end: Io,
	[Symbol.iterator]: Bo[Symbol.iterator]
};
function Vo(e) {
	return ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
}
var Ho = {
	time: null,
	delay: 0,
	duration: 250,
	ease: Vo
};
function Uo(e, t) {
	for (var n; !(n = e.__transition) || !(n = n[t]);) if (!(e = e.parentNode)) throw Error(`transition ${t} not found`);
	return n;
}
function Wo(e) {
	var t, n;
	e instanceof Ro ? (t = e._id, e = e._name) : (t = zo(), (n = Ho).time = la(), e = e == null ? null : e + "");
	for (var r = this._groups, i = r.length, a = 0; a < i; ++a) for (var o = r[a], s = o.length, c, l = 0; l < s; ++l) (c = o[l]) && Oa(c, e, t, l, o, n || Uo(c, t));
	return new Ro(r, this._parents, e, t);
}
_r.prototype.interrupt = Pa, _r.prototype.transition = Wo;
var Go = (e) => () => e;
function Ko(e, { sourceEvent: t, target: n, transform: r, dispatch: i }) {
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
function qo(e, t, n) {
	this.k = e, this.x = t, this.y = n;
}
qo.prototype = {
	constructor: qo,
	scale: function(e) {
		return e === 1 ? this : new qo(this.k * e, this.x, this.y);
	},
	translate: function(e, t) {
		return e === 0 & t === 0 ? this : new qo(this.k, this.x + this.k * e, this.y + this.k * t);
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
var Jo = new qo(1, 0, 0);
qo.prototype;
function Yo(e) {
	e.stopImmediatePropagation();
}
function Xo(e) {
	e.preventDefault(), e.stopImmediatePropagation();
}
function Zo(e) {
	return (!e.ctrlKey || e.type === "wheel") && !e.button;
}
function Qo() {
	var e = this;
	return e instanceof SVGElement ? (e = e.ownerSVGElement || e, e.hasAttribute("viewBox") ? (e = e.viewBox.baseVal, [[e.x, e.y], [e.x + e.width, e.y + e.height]]) : [[0, 0], [e.width.baseVal.value, e.height.baseVal.value]]) : [[0, 0], [e.clientWidth, e.clientHeight]];
}
function $o() {
	return this.__zoom || Jo;
}
function es(e) {
	return -e.deltaY * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002) * (e.ctrlKey ? 10 : 1);
}
function ts() {
	return navigator.maxTouchPoints || "ontouchstart" in this;
}
function ns(e, t, n) {
	var r = e.invertX(t[0][0]) - n[0][0], i = e.invertX(t[1][0]) - n[1][0], a = e.invertY(t[0][1]) - n[0][1], o = e.invertY(t[1][1]) - n[1][1];
	return e.translate(i > r ? (r + i) / 2 : Math.min(0, r) || Math.max(0, i), o > a ? (a + o) / 2 : Math.min(0, a) || Math.max(0, o));
}
function rs() {
	var e = Zo, t = Qo, n = ns, r = es, i = ts, a = [0, Infinity], o = [[-Infinity, -Infinity], [Infinity, Infinity]], s = 250, c = Zi, l = mt("start", "zoom", "end"), u, d, f, p = 500, m = 150, h = 0, g = 10;
	function _(e) {
		e.property("__zoom", $o).on("wheel.zoom", w, { passive: !1 }).on("mousedown.zoom", ee).on("dblclick.zoom", T).filter(i).on("touchstart.zoom", E).on("touchmove.zoom", D).on("touchend.zoom touchcancel.zoom", O).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
	}
	_.transform = function(e, t, n, r) {
		var i = e.selection ? e.selection() : e;
		i.property("__zoom", $o), e === i ? i.interrupt().each(function() {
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
			return n(Jo.translate(c[0], c[1]).scale(s.k).translate(typeof r == "function" ? -r.apply(this, arguments) : -r, typeof i == "function" ? -i.apply(this, arguments) : -i), e, o);
		}, a, s);
	};
	function v(e, t) {
		return t = Math.max(a[0], Math.min(a[1], t)), t === e.k ? e : new qo(t, e.x, e.y);
	}
	function y(e, t, n) {
		var r = t[0] - n[0] * e.k, i = t[1] - n[1] * e.k;
		return r === e.x && i === e.y ? e : new qo(e.k, r, i);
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
					e = new qo(n, l[0] - t[0] * n, l[1] - t[1] * n);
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
			var t = yr(this.that).datum();
			l.call(e, this.that, new Ko(e, {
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
		var s = S(this, i).event(t), c = this.__zoom, l = Math.max(a[0], Math.min(a[1], c.k * 2 ** r.apply(this, arguments))), u = xr(t);
		if (s.wheel) (s.mouse[0][0] !== u[0] || s.mouse[0][1] !== u[1]) && (s.mouse[1] = c.invert(s.mouse[0] = u)), clearTimeout(s.wheel);
		else if (c.k === l) return;
		else s.mouse = [u, c.invert(u)], Na(this), s.start();
		Xo(t), s.wheel = setTimeout(d, m), s.zoom("mouse", n(y(v(c, l), s.mouse[0], s.mouse[1]), s.extent, o));
		function d() {
			s.wheel = null, s.end();
		}
	}
	function ee(t, ...r) {
		if (f || !e.apply(this, arguments)) return;
		var i = t.currentTarget, a = S(this, r, !0).event(t), s = yr(t.view).on("mousemove.zoom", d, !0).on("mouseup.zoom", p, !0), c = xr(t, i), l = t.clientX, u = t.clientY;
		Er(t.view), Yo(t), a.mouse = [c, this.__zoom.invert(c)], Na(this), a.start();
		function d(e) {
			if (Xo(e), !a.moved) {
				var t = e.clientX - l, r = e.clientY - u;
				a.moved = t * t + r * r > h;
			}
			a.event(e).zoom("mouse", n(y(a.that.__zoom, a.mouse[0] = xr(e, i), a.mouse[1]), a.extent, o));
		}
		function p(e) {
			s.on("mousemove.zoom mouseup.zoom", null), Dr(e.view, a.moved), Xo(e), a.event(e).end();
		}
	}
	function T(r, ...i) {
		if (e.apply(this, arguments)) {
			var a = this.__zoom, c = xr(r.changedTouches ? r.changedTouches[0] : r, this), l = a.invert(c), u = a.k * (r.shiftKey ? .5 : 2), d = n(y(v(a, u), c, l), t.apply(this, i), o);
			Xo(r), s > 0 ? yr(this).transition().duration(s).call(x, d, c, r) : yr(this).call(_.transform, d, c, r);
		}
	}
	function E(t, ...n) {
		if (e.apply(this, arguments)) {
			var r = t.touches, i = r.length, a = S(this, n, t.changedTouches.length === i).event(t), o, s, c, l;
			for (Yo(t), s = 0; s < i; ++s) c = r[s], l = xr(c, this), l = [
				l,
				this.__zoom.invert(l),
				c.identifier
			], a.touch0 ? !a.touch1 && a.touch0[2] !== l[2] && (a.touch1 = l, a.taps = 0) : (a.touch0 = l, o = !0, a.taps = 1 + !!u);
			u &&= clearTimeout(u), o && (a.taps < 2 && (d = l[0], u = setTimeout(function() {
				u = null;
			}, p)), Na(this), a.start());
		}
	}
	function D(e, ...t) {
		if (this.__zooming) {
			var r = S(this, t).event(e), i = e.changedTouches, a = i.length, s, c, l, u;
			for (Xo(e), s = 0; s < a; ++s) c = i[s], l = xr(c, this), r.touch0 && r.touch0[2] === c.identifier ? r.touch0[0] = l : r.touch1 && r.touch1[2] === c.identifier && (r.touch1[0] = l);
			if (c = r.that.__zoom, r.touch1) {
				var d = r.touch0[0], f = r.touch0[1], p = r.touch1[0], m = r.touch1[1], h = (h = p[0] - d[0]) * h + (h = p[1] - d[1]) * h, g = (g = m[0] - f[0]) * g + (g = m[1] - f[1]) * g;
				c = v(c, Math.sqrt(h / g)), l = [(d[0] + p[0]) / 2, (d[1] + p[1]) / 2], u = [(f[0] + m[0]) / 2, (f[1] + m[1]) / 2];
			} else if (r.touch0) l = r.touch0[0], u = r.touch0[1];
			else return;
			r.zoom("touch", n(y(c, l, u), r.extent, o));
		}
	}
	function O(e, ...t) {
		if (this.__zooming) {
			var n = S(this, t).event(e), r = e.changedTouches, i = r.length, a, o;
			for (Yo(e), f && clearTimeout(f), f = setTimeout(function() {
				f = null;
			}, p), a = 0; a < i; ++a) o = r[a], n.touch0 && n.touch0[2] === o.identifier ? delete n.touch0 : n.touch1 && n.touch1[2] === o.identifier && delete n.touch1;
			if (n.touch1 && !n.touch0 && (n.touch0 = n.touch1, delete n.touch1), n.touch0) n.touch0[1] = this.__zoom.invert(n.touch0[0]);
			else if (n.end(), n.taps === 2 && (o = xr(o, this), Math.hypot(d[0] - o[0], d[1] - o[1]) < g)) {
				var s = yr(this).on("dblclick.zoom");
				s && s.apply(this, arguments);
			}
		}
	}
	return _.wheelDelta = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : Go(+e), _) : r;
	}, _.filter = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : Go(!!t), _) : e;
	}, _.touchable = function(e) {
		return arguments.length ? (i = typeof e == "function" ? e : Go(!!e), _) : i;
	}, _.extent = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : Go([[+e[0][0], +e[0][1]], [+e[1][0], +e[1][1]]]), _) : t;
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
var Z = /* @__PURE__ */ ((e) => (e.Left = "left", e.Top = "top", e.Right = "right", e.Bottom = "bottom", e))(Z || {}), is = /* @__PURE__ */ ((e) => (e.Partial = "partial", e.Full = "full", e))(is || {}), as = /* @__PURE__ */ ((e) => (e.Bezier = "default", e.SimpleBezier = "simple-bezier", e.Straight = "straight", e.Step = "step", e.SmoothStep = "smoothstep", e))(as || {}), os = /* @__PURE__ */ ((e) => (e.Strict = "strict", e.Loose = "loose", e))(os || {}), ss = /* @__PURE__ */ ((e) => (e.Arrow = "arrow", e.ArrowClosed = "arrowclosed", e))(ss || {}), cs = /* @__PURE__ */ ((e) => (e.Free = "free", e.Vertical = "vertical", e.Horizontal = "horizontal", e))(cs || {}), ls = /* @__PURE__ */ ((e) => (e.TopLeft = "top-left", e.TopCenter = "top-center", e.TopRight = "top-right", e.BottomLeft = "bottom-left", e.BottomCenter = "bottom-center", e.BottomRight = "bottom-right", e))(ls || {}), us = [
	"INPUT",
	"SELECT",
	"TEXTAREA"
], ds = typeof document < "u" ? document : null;
function fs(e) {
	let t = e.composedPath?.call(e)?.[0] || e.target, n = typeof t?.hasAttribute == "function" && t.hasAttribute("contenteditable"), r = typeof t?.closest == "function" ? t.closest(".nokey") : null;
	return us.includes(t?.nodeName) || n || !!r;
}
function ps(e) {
	return e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
}
function ms(e, t, n, r) {
	let i = t.replace("+", "\n").replace("\n\n", "\n+").split("\n").map((e) => e.trim().toLowerCase());
	if (i.length === 1) return e.toLowerCase() === t.toLowerCase();
	r || n.add(e.toLowerCase());
	let a = i.every((e, t) => n.has(e) && Array.from(n.values())[t] === i[t]);
	return r && n.delete(e.toLowerCase()), a;
}
function hs(e, t) {
	return (n) => {
		if (!n.code && !n.key) return !1;
		let r = gs(n.code, e);
		return Array.isArray(e) ? e.some((e) => ms(n[r], e, t, n.type === "keyup")) : ms(n[r], e, t, n.type === "keyup");
	};
}
function gs(e, t) {
	return t.includes(e) ? "code" : "key";
}
function _s(e, t) {
	let n = D(() => o(t?.target) ?? ds), r = K(o(e) === !0), i = !1, a = /* @__PURE__ */ new Set(), s = u(o(e));
	c(() => o(e), (e, t) => {
		typeof t == "boolean" && typeof e != "boolean" && l(), s = u(e);
	}, { immediate: !0 }), ct(["blur", "contextmenu"], l), ut((...e) => s(...e), (e) => {
		let n = o(t?.actInsideInputWithModifier) ?? !0, a = o(t?.preventDefault) ?? !1;
		if (i = ps(e), (!i || i && !n) && fs(e)) return;
		let s = e.composedPath?.call(e)?.[0] || e.target, c = s?.nodeName === "BUTTON" || s?.nodeName === "A";
		!a && (i || !c) && e.preventDefault(), r.value = !0;
	}, {
		eventName: "keydown",
		target: n
	}), ut((...e) => s(...e), (e) => {
		let n = o(t?.actInsideInputWithModifier) ?? !0;
		if (r.value) {
			if ((!i || i && !n) && fs(e)) return;
			i = !1, r.value = !1;
		}
	}, {
		eventName: "keyup",
		target: n
	});
	function l() {
		i = !1, a.clear(), r.value = o(e) === !0;
	}
	function u(e) {
		return e === null ? (l(), () => !1) : typeof e == "boolean" ? (l(), r.value = e, () => !1) : Array.isArray(e) || typeof e == "string" ? hs(e, a) : e;
	}
	return r;
}
var vs = "vue-flow__node-desc", ys = "vue-flow__edge-desc", bs = "vue-flow__aria-live", xs = [
	"Enter",
	" ",
	"Escape"
], Ss = {
	ArrowUp: {
		x: 0,
		y: -1
	},
	ArrowDown: {
		x: 0,
		y: 1
	},
	ArrowLeft: {
		x: -1,
		y: 0
	},
	ArrowRight: {
		x: 1,
		y: 0
	}
};
function Cs(e) {
	return {
		...e.computedPosition || {
			x: 0,
			y: 0
		},
		width: e.dimensions.width || 0,
		height: e.dimensions.height || 0
	};
}
function ws(e, t) {
	let n = Math.max(0, Math.min(e.x + e.width, t.x + t.width) - Math.max(e.x, t.x)), r = Math.max(0, Math.min(e.y + e.height, t.y + t.height) - Math.max(e.y, t.y));
	return Math.ceil(n * r);
}
function Ts(e) {
	return {
		width: e.offsetWidth,
		height: e.offsetHeight
	};
}
function Es(e, t = 0, n = 1) {
	return Math.min(Math.max(e, t), n);
}
function Ds(e, t) {
	return {
		x: Es(e.x, t[0][0], t[1][0]),
		y: Es(e.y, t[0][1], t[1][1])
	};
}
function Os(e) {
	let t = e.getRootNode();
	return "elementFromPoint" in t ? t : window.document;
}
function ks(e) {
	return e && typeof e == "object" && "id" in e && "source" in e && "target" in e;
}
function As(e) {
	return ks(e) && "sourceNode" in e && "targetNode" in e;
}
function js(e) {
	return e && typeof e == "object" && "id" in e && "position" in e && !ks(e);
}
function Ms(e) {
	return js(e) && "computedPosition" in e;
}
function Ns(e) {
	return !Number.isNaN(e) && Number.isFinite(e);
}
function Ps(e) {
	return Ns(e.width) && Ns(e.height) && Ns(e.x) && Ns(e.y);
}
function Fs(e, t, n) {
	let r = {
		id: e.id.toString(),
		type: e.type ?? "default",
		dimensions: T({
			width: 0,
			height: 0
		}),
		computedPosition: T({
			z: 0,
			...e.position
		}),
		handleBounds: {
			source: [],
			target: []
		},
		draggable: void 0,
		selectable: void 0,
		connectable: void 0,
		focusable: void 0,
		selected: !1,
		dragging: !1,
		resizing: !1,
		initialized: !1,
		isParent: !1,
		position: {
			x: 0,
			y: 0
		},
		data: rl(e.data) ? e.data : {},
		events: T(rl(e.events) ? e.events : {})
	};
	return Object.assign(t ?? r, e, {
		id: e.id.toString(),
		parentNode: n
	});
}
function Is(e, t, n) {
	let r = {
		id: e.id.toString(),
		type: e.type ?? t?.type ?? "default",
		source: e.source.toString(),
		target: e.target.toString(),
		sourceHandle: e.sourceHandle?.toString(),
		targetHandle: e.targetHandle?.toString(),
		updatable: e.updatable ?? n?.updatable,
		selectable: e.selectable ?? n?.selectable,
		focusable: e.focusable ?? n?.focusable,
		data: rl(e.data) ? e.data : {},
		events: T(rl(e.events) ? e.events : {}),
		label: e.label ?? "",
		interactionWidth: e.interactionWidth ?? n?.interactionWidth,
		...n ?? {}
	};
	return Object.assign(t ?? r, e, { id: e.id.toString() });
}
function Ls(e, t, n, r) {
	let i = typeof e == "string" ? e : e.id, a = /* @__PURE__ */ new Set(), o = r === "source" ? "target" : "source";
	for (let e of n) e[o] === i && a.add(e[r]);
	return t.filter((e) => a.has(e.id));
}
function Rs(...e) {
	if (e.length === 3) {
		let [t, n, r] = e;
		return Ls(t, n, r, "target");
	}
	let [t, n] = e, r = typeof t == "string" ? t : t.id;
	return n.filter((e) => ks(e) && e.source === r).map((e) => n.find((t) => js(t) && t.id === e.target));
}
function zs(...e) {
	if (e.length === 3) {
		let [t, n, r] = e;
		return Ls(t, n, r, "source");
	}
	let [t, n] = e, r = typeof t == "string" ? t : t.id;
	return n.filter((e) => ks(e) && e.target === r).map((e) => n.find((t) => js(t) && t.id === e.source));
}
function Bs({ source: e, sourceHandle: t, target: n, targetHandle: r }) {
	return `vueflow__edge-${e}${t ?? ""}-${n}${r ?? ""}`;
}
function Vs(e, t) {
	return t.some((t) => ks(t) && t.source === e.source && t.target === e.target && (t.sourceHandle === e.sourceHandle || !t.sourceHandle && !e.sourceHandle) && (t.targetHandle === e.targetHandle || !t.targetHandle && !e.targetHandle));
}
function Hs(e, t, n) {
	if (!e.source || !e.target) return $c("Can't create edge. An edge needs a source and a target."), t;
	let r;
	return r = ks(e) ? { ...e } : {
		...e,
		id: Bs(e)
	}, r = Is(r, void 0, n), Vs(r, t) || t.push(r), t;
}
function Us(e, t, n) {
	if (!t.source || !t.target) return $c("Can't create new edge. An edge needs a source and a target."), n;
	let r = n.find((t) => ks(t) && t.id === e.id);
	if (!r) return $c(`The old edge with id=${e.id} does not exist.`), n;
	let i = {
		...e,
		id: Bs(t),
		source: t.source,
		target: t.target,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle
	};
	return n.splice(n.indexOf(r), 1, i), n.filter((t) => t.id !== e.id);
}
function Ws({ x: e, y: t }, { x: n, y: r, zoom: i }) {
	return {
		x: e * i + n,
		y: t * i + r
	};
}
function Gs({ x: e, y: t }, { x: n, y: r, zoom: i }, a = !1, o = [1, 1]) {
	let s = {
		x: (e - n) / i,
		y: (t - r) / i
	};
	return a ? Bc(s, o) : s;
}
function Ks(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		x2: Math.max(e.x2, t.x2),
		y2: Math.max(e.y2, t.y2)
	};
}
function qs({ x: e, y: t, width: n, height: r }) {
	return {
		x: e,
		y: t,
		x2: e + n,
		y2: t + r
	};
}
function Js({ x: e, y: t, x2: n, y2: r }) {
	return {
		x: e,
		y: t,
		width: n - e,
		height: r - t
	};
}
function Ys(e, t) {
	return Js(Ks(qs(e), qs(t)));
}
function Xs(e) {
	let t = {
		x: Infinity,
		y: Infinity,
		x2: -Infinity,
		y2: -Infinity
	};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t = Ks(t, qs({
			...r.computedPosition,
			...r.dimensions
		}));
	}
	return Js(t);
}
function Zs(e, t, n = {
	x: 0,
	y: 0,
	zoom: 1
}, r = !1, i = !1) {
	let a = {
		...Gs(t, n),
		width: t.width / n.zoom,
		height: t.height / n.zoom
	}, o = [];
	for (let t of e) {
		let { dimensions: e, selectable: n = !0, hidden: s = !1 } = t, c = e.width ?? t.width ?? null, l = e.height ?? t.height ?? null;
		if (i && !n || s) continue;
		let u = ws(a, Cs(t)), d = c === null || l === null, f = r && u > 0, p = (c ?? 0) * (l ?? 0);
		(d || f || u >= p || t.dragging) && o.push(t);
	}
	return o;
}
function Qs(e, t) {
	let n = /* @__PURE__ */ new Set();
	if (typeof e == "string") n.add(e);
	else if (e.length >= 1) for (let t of e) n.add(t.id);
	return t.filter((e) => n.has(e.source) || n.has(e.target));
}
function $s(e, t) {
	if (typeof e == "number") return Math.floor((t - t / (1 + e)) * .5);
	if (typeof e == "string" && e.endsWith("px")) {
		let t = Number.parseFloat(e);
		if (!Number.isNaN(t)) return Math.floor(t);
	}
	if (typeof e == "string" && e.endsWith("%")) {
		let n = Number.parseFloat(e);
		if (!Number.isNaN(n)) return Math.floor(t * n * .01);
	}
	return $c(`The padding value "${e}" is invalid. Please provide a number or a string with a valid unit (px or %).`), 0;
}
function ec(e, t, n) {
	if (typeof e == "string" || typeof e == "number") {
		let r = $s(e, n), i = $s(e, t);
		return {
			top: r,
			right: i,
			bottom: r,
			left: i,
			x: i * 2,
			y: r * 2
		};
	}
	if (typeof e == "object") {
		let r = $s(e.top ?? e.y ?? 0, n), i = $s(e.bottom ?? e.y ?? 0, n), a = $s(e.left ?? e.x ?? 0, t), o = $s(e.right ?? e.x ?? 0, t);
		return {
			top: r,
			right: o,
			bottom: i,
			left: a,
			x: a + o,
			y: r + i
		};
	}
	return {
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		x: 0,
		y: 0
	};
}
function tc(e, t, n, r, i, a) {
	let { x: o, y: s } = Ws(e, {
		x: t,
		y: n,
		zoom: r
	}), { x: c, y: l } = Ws({
		x: e.x + e.width,
		y: e.y + e.height
	}, {
		x: t,
		y: n,
		zoom: r
	}), u = i - c, d = a - l;
	return {
		left: Math.floor(o),
		top: Math.floor(s),
		right: Math.floor(u),
		bottom: Math.floor(d)
	};
}
function nc(e, t, n, r, i, a = .1) {
	let o = ec(a, t, n), s = (t - o.x) / e.width, c = (n - o.y) / e.height, l = Es(Math.min(s, c), r, i), u = e.x + e.width / 2, d = e.y + e.height / 2, f = t / 2 - u * l, p = n / 2 - d * l, m = tc(e, f, p, l, t, n), h = {
		left: Math.min(m.left - o.left, 0),
		top: Math.min(m.top - o.top, 0),
		right: Math.min(m.right - o.right, 0),
		bottom: Math.min(m.bottom - o.bottom, 0)
	};
	return {
		x: f - h.left + h.right,
		y: p - h.top + h.bottom,
		zoom: l
	};
}
function rc(e, t) {
	return {
		x: t.x + e.x,
		y: t.y + e.y,
		z: (e.z > t.z ? e.z : t.z) + 1
	};
}
function ic(e, t) {
	if (!e.parentNode) return !1;
	let n = t.get(e.parentNode);
	return n ? n.selected ? !0 : ic(n, t) : !1;
}
function ac(e, t) {
	return e === void 0 ? "" : typeof e == "string" ? e : `${t ? `${t}__` : ""}${Object.keys(e).sort().map((t) => `${t}=${e[t]}`).join("&")}`;
}
function oc(e) {
	let t = e.ctrlKey && Rc() ? 10 : 1;
	return -e.deltaY * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002) * t;
}
function sc(e, t, n) {
	return e < t ? Es(Math.abs(e - t), 1, t) / t : e > n ? -Es(Math.abs(e - n), 1, t) / t : 0;
}
function cc(e, t, n = 15, r = 40) {
	return [sc(e.x, r, t.width - r) * n, sc(e.y, r, t.height - r) * n];
}
function lc(e, t) {
	if (t) {
		let n = e.position.x + e.dimensions.width - t.dimensions.width, r = e.position.y + e.dimensions.height - t.dimensions.height;
		if (n > 0 || r > 0 || e.position.x < 0 || e.position.y < 0) {
			let i = {};
			if (typeof t.style == "function" ? i = { ...t.style(t) } : t.style && (i = { ...t.style }), i.width = i.width ?? `${t.dimensions.width}px`, i.height = i.height ?? `${t.dimensions.height}px`, n > 0) {
				if (typeof i.width == "string") {
					let e = Number(i.width.replace("px", ""));
					i.width = `${e + n}px`;
				} else i.width += n;
			}
			if (r > 0) {
				if (typeof i.height == "string") {
					let e = Number(i.height.replace("px", ""));
					i.height = `${e + r}px`;
				} else i.height += r;
			}
			if (e.position.x < 0) {
				let n = Math.abs(e.position.x);
				if (t.position.x = t.position.x - n, typeof i.width == "string") {
					let e = Number(i.width.replace("px", ""));
					i.width = `${e + n}px`;
				} else i.width += n;
				e.position.x = 0;
			}
			if (e.position.y < 0) {
				let n = Math.abs(e.position.y);
				if (t.position.y = t.position.y - n, typeof i.height == "string") {
					let e = Number(i.height.replace("px", ""));
					i.height = `${e + n}px`;
				} else i.height += n;
				e.position.y = 0;
			}
			t.dimensions.width = Number(i.width.toString().replace("px", "")), t.dimensions.height = Number(i.height.toString().replace("px", "")), t.style = typeof t.style == "function" ? (e) => {
				let n = t.style;
				return {
					...n(e),
					...i
				};
			} : {
				...t.style,
				...i
			};
		}
	}
}
function uc(e, t) {
	let n = e.filter((e) => e.type === "add" || e.type === "remove");
	for (let e of n) if (e.type === "add") t.findIndex((t) => t.id === e.item.id) === -1 && t.push(e.item);
	else if (e.type === "remove") {
		let n = t.findIndex((t) => t.id === e.id);
		n !== -1 && t.splice(n, 1);
	}
	let r = t.map((e) => e.id);
	for (let n of t) for (let i of e) if (i.id === n.id) switch (i.type) {
		case "select":
			n.selected = i.selected;
			break;
		case "position":
			if (Ms(n) && (i.position !== void 0 && (n.position = i.position), i.dragging !== void 0 && (n.dragging = i.dragging), n.expandParent && n.parentNode)) {
				let e = t[r.indexOf(n.parentNode)];
				e && Ms(e) && lc(n, e);
			}
			break;
		case "dimensions": if (Ms(n) && (i.dimensions !== void 0 && (n.dimensions = i.dimensions), i.updateStyle !== void 0 && i.updateStyle && (n.style = {
			...n.style || {},
			width: `${i.dimensions?.width}px`,
			height: `${i.dimensions?.height}px`
		}), i.resizing !== void 0 && (n.resizing = i.resizing), n.expandParent && n.parentNode)) {
			let e = t[r.indexOf(n.parentNode)];
			e && Ms(e) && (e.dimensions.width && e.dimensions.height ? lc(n, e) : B(() => {
				lc(n, e);
			}));
		}
	}
	return t;
}
function dc(e, t) {
	return uc(e, t);
}
function fc(e, t) {
	return uc(e, t);
}
function pc(e, t) {
	return {
		id: e,
		type: "select",
		selected: t
	};
}
function mc(e) {
	return {
		item: e,
		type: "add"
	};
}
function hc(e) {
	return {
		id: e,
		type: "remove"
	};
}
function gc(e, t, n, r, i) {
	return {
		id: e,
		source: t,
		target: n,
		sourceHandle: r || null,
		targetHandle: i || null,
		type: "remove"
	};
}
function _c(e, t = /* @__PURE__ */ new Set(), n = !1) {
	let r = [];
	for (let [i, a] of e) {
		let e = t.has(i);
		(a.selected !== void 0 || e) && a.selected !== e && (n && (a.selected = e), r.push(pc(a.id, e)));
	}
	return r;
}
var vc = () => {};
function Q(e) {
	let t = /* @__PURE__ */ new Set(), n = vc, r = () => !1, i = () => t.size > 0 || r(), a = (e) => {
		n = e;
	}, o = () => {
		n = vc;
	}, s = (e) => {
		r = e;
	}, c = () => {
		r = () => !1;
	}, l = (e) => {
		t.delete(e);
	};
	return {
		on: (e) => {
			t.add(e);
			let n = () => l(e);
			return Ue(n), { off: n };
		},
		off: l,
		trigger: (r) => {
			let a = [n];
			return i() ? a.push(...t) : e && a.push(e), Promise.allSettled(a.map((e) => e(r)));
		},
		hasListeners: i,
		listeners: t,
		setEmitter: a,
		removeEmitter: o,
		setHasEmitListeners: s,
		removeHasEmitListeners: c
	};
}
function yc(e, t, n) {
	let r = e;
	do {
		if (r && r.matches(t)) return !0;
		if (r === n) return !1;
		r = r.parentElement;
	} while (r);
	return !1;
}
function bc(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	for (let [a, o] of e) (o.selected || o.id === r) && (!o.parentNode || !ic(o, e)) && (o.draggable || t && o.draggable === void 0) && e.get(a) && i.set(a, {
		id: o.id,
		position: o.position || {
			x: 0,
			y: 0
		},
		distance: {
			x: n.x - o.computedPosition?.x || 0,
			y: n.y - o.computedPosition?.y || 0
		},
		from: {
			x: o.computedPosition.x,
			y: o.computedPosition.y
		},
		extent: o.extent,
		parentNode: o.parentNode,
		dimensions: { ...o.dimensions },
		expandParent: o.expandParent
	});
	return Array.from(i.values());
}
function xc({ id: e, dragItems: t, findNode: n }) {
	let r = [];
	for (let e of t) {
		let t = n(e.id);
		t && r.push(t);
	}
	return [e ? r.find((t) => t.id === e) : r[0], r];
}
function Sc(e) {
	if (Array.isArray(e)) switch (e.length) {
		case 1: return [
			e[0],
			e[0],
			e[0],
			e[0]
		];
		case 2: return [
			e[0],
			e[1],
			e[0],
			e[1]
		];
		case 3: return [
			e[0],
			e[1],
			e[2],
			e[1]
		];
		case 4: return e;
		default: return [
			0,
			0,
			0,
			0
		];
	}
	return [
		e,
		e,
		e,
		e
	];
}
function Cc(e, t, n) {
	let [r, i, a, o] = typeof e == "string" ? [
		0,
		0,
		0,
		0
	] : Sc(e.padding);
	return n && n.computedPosition.x !== void 0 && n.computedPosition.y !== void 0 && n.dimensions.width !== void 0 && n.dimensions.height !== void 0 ? [[n.computedPosition.x + o, n.computedPosition.y + r], [n.computedPosition.x + n.dimensions.width - i, n.computedPosition.y + n.dimensions.height - a]] : !1;
}
function wc(e, t, n, r) {
	let i = e.extent || n;
	if ((i === "parent" || !Array.isArray(i) && i?.range === "parent") && !e.expandParent) {
		if (e.parentNode && r && e.dimensions.width && e.dimensions.height) {
			let t = Cc(i, e, r);
			t && (i = t);
		} else t(new Nc(jc.NODE_EXTENT_INVALID, e.id)), i = n;
	} else if (Array.isArray(i)) {
		let e = r?.computedPosition.x || 0, t = r?.computedPosition.y || 0;
		i = [[i[0][0] + e, i[0][1] + t], [i[1][0] + e, i[1][1] + t]];
	} else if (i !== "parent" && i?.range && Array.isArray(i.range)) {
		let [e, t, n, a] = Sc(i.padding), o = r?.computedPosition.x || 0, s = r?.computedPosition.y || 0;
		i = [[i.range[0][0] + o + a, i.range[0][1] + s + e], [i.range[1][0] + o - t, i.range[1][1] + s - n]];
	}
	return i === "parent" ? [[-Infinity, -Infinity], [Infinity, Infinity]] : i;
}
function Tc({ width: e, height: t }, n) {
	return [n[0], [n[1][0] - (e || 0), n[1][1] - (t || 0)]];
}
function Ec(e, t, n, r, i) {
	let a = Ds(t, Tc(e.dimensions, wc(e, n, r, i)));
	return {
		position: {
			x: a.x - (i?.computedPosition.x || 0),
			y: a.y - (i?.computedPosition.y || 0)
		},
		computedPosition: a
	};
}
function Dc(e, t, n = Z.Left, r = !1) {
	let i = (t?.x ?? 0) + e.computedPosition.x, a = (t?.y ?? 0) + e.computedPosition.y, { width: o, height: s } = t ?? zc(e);
	if (r) return {
		x: i + o / 2,
		y: a + s / 2
	};
	switch (t?.position ?? n) {
		case Z.Top: return {
			x: i + o / 2,
			y: a
		};
		case Z.Right: return {
			x: i + o,
			y: a + s / 2
		};
		case Z.Bottom: return {
			x: i + o / 2,
			y: a + s
		};
		case Z.Left: return {
			x: i,
			y: a + s / 2
		};
	}
}
function Oc(e, t) {
	return e && (t ? e.find((e) => e.id === t) : e[0]) || null;
}
function kc({ sourcePos: e, targetPos: t, sourceWidth: n, sourceHeight: r, targetWidth: i, targetHeight: a, width: o, height: s, viewport: c }) {
	let l = {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		x2: Math.max(e.x + n, t.x + i),
		y2: Math.max(e.y + r, t.y + a)
	};
	l.x === l.x2 && (l.x2 += 1), l.y === l.y2 && (l.y2 += 1);
	let u = qs({
		x: (0 - c.x) / c.zoom,
		y: (0 - c.y) / c.zoom,
		width: o / c.zoom,
		height: s / c.zoom
	}), d = Math.max(0, Math.min(u.x2, l.x2) - Math.max(u.x, l.x)), f = Math.max(0, Math.min(u.y2, l.y2) - Math.max(u.y, l.y));
	return Math.ceil(d * f) > 0;
}
function Ac(e, t, n = !1) {
	let r = typeof e.zIndex == "number", i = r ? e.zIndex : 0, a = t(e.source), o = t(e.target);
	return !a || !o ? 0 : (n && (i = r ? e.zIndex : Math.max(a.computedPosition.z || 0, o.computedPosition.z || 0)), i);
}
var jc = /* @__PURE__ */ ((e) => (e.MISSING_STYLES = "MISSING_STYLES", e.MISSING_VIEWPORT_DIMENSIONS = "MISSING_VIEWPORT_DIMENSIONS", e.NODE_INVALID = "NODE_INVALID", e.NODE_NOT_FOUND = "NODE_NOT_FOUND", e.NODE_MISSING_PARENT = "NODE_MISSING_PARENT", e.NODE_TYPE_MISSING = "NODE_TYPE_MISSING", e.NODE_EXTENT_INVALID = "NODE_EXTENT_INVALID", e.EDGE_INVALID = "EDGE_INVALID", e.EDGE_NOT_FOUND = "EDGE_NOT_FOUND", e.EDGE_SOURCE_MISSING = "EDGE_SOURCE_MISSING", e.EDGE_TARGET_MISSING = "EDGE_TARGET_MISSING", e.EDGE_TYPE_MISSING = "EDGE_TYPE_MISSING", e.EDGE_SOURCE_TARGET_SAME = "EDGE_SOURCE_TARGET_SAME", e.EDGE_SOURCE_TARGET_MISSING = "EDGE_SOURCE_TARGET_MISSING", e.EDGE_ORPHANED = "EDGE_ORPHANED", e.USEVUEFLOW_OPTIONS = "USEVUEFLOW_OPTIONS", e))(jc || {}), Mc = {
	MISSING_STYLES: () => "It seems that you haven't loaded the necessary styles. Please import '@vue-flow/core/dist/style.css' to ensure that the graph is rendered correctly",
	MISSING_VIEWPORT_DIMENSIONS: () => "The Vue Flow parent container needs a width and a height to render the graph",
	NODE_INVALID: (e) => `Node is invalid
Node: ${e}`,
	NODE_NOT_FOUND: (e) => `Node not found
Node: ${e}`,
	NODE_MISSING_PARENT: (e, t) => `Node is missing a parent
Node: ${e}
Parent: ${t}`,
	NODE_TYPE_MISSING: (e) => `Node type is missing
Type: ${e}`,
	NODE_EXTENT_INVALID: (e) => `Only child nodes can use a parent extent
Node: ${e}`,
	EDGE_INVALID: (e) => `An edge needs a source and a target
Edge: ${e}`,
	EDGE_SOURCE_MISSING: (e, t) => `Edge source is missing
Edge: ${e} 
Source: ${t}`,
	EDGE_TARGET_MISSING: (e, t) => `Edge target is missing
Edge: ${e} 
Target: ${t}`,
	EDGE_TYPE_MISSING: (e) => `Edge type is missing
Type: ${e}`,
	EDGE_SOURCE_TARGET_SAME: (e, t, n) => `Edge source and target are the same
Edge: ${e} 
Source: ${t} 
Target: ${n}`,
	EDGE_SOURCE_TARGET_MISSING: (e, t, n) => `Edge source or target is missing
Edge: ${e} 
Source: ${t} 
Target: ${n}`,
	EDGE_ORPHANED: (e) => `Edge was orphaned (suddenly missing source or target) and has been removed
Edge: ${e}`,
	EDGE_NOT_FOUND: (e) => `Edge not found
Edge: ${e}`,
	USEVUEFLOW_OPTIONS: () => "The options parameter is deprecated and will be removed in the next major version. Please use the id parameter instead"
}, Nc = class extends Error {
	constructor(e, ...t) {
		super(Mc[e]?.call(Mc, ...t)), this.name = "VueFlowError", this.code = e, this.args = t;
	}
};
function Pc(e, t) {
	return e.code === t;
}
function Fc(e) {
	return "clientX" in e;
}
function Ic(e) {
	return "sourceEvent" in e;
}
function Lc(e, t) {
	let n = Fc(e), r, i;
	return n ? (r = e.clientX, i = e.clientY) : "touches" in e && e.touches.length > 0 ? (r = e.touches[0].clientX, i = e.touches[0].clientY) : "changedTouches" in e && e.changedTouches.length > 0 ? (r = e.changedTouches[0].clientX, i = e.changedTouches[0].clientY) : (r = 0, i = 0), {
		x: r - (t?.left ?? 0),
		y: i - (t?.top ?? 0)
	};
}
var Rc = () => typeof navigator < "u" && (navigator == null ? void 0 : navigator.userAgent)?.indexOf("Mac") >= 0;
function zc(e) {
	return {
		width: e.dimensions?.width ?? e.width ?? 0,
		height: e.dimensions?.height ?? e.height ?? 0
	};
}
function Bc(e, t = [1, 1]) {
	return {
		x: t[0] * Math.round(e.x / t[0]),
		y: t[1] * Math.round(e.y / t[1])
	};
}
var Vc = () => !0;
function Hc(e) {
	e?.classList.remove("valid", "connecting", "vue-flow__handle-valid", "vue-flow__handle-connecting");
}
function Uc(e, t, n) {
	let r = [], i = {
		x: e.x - n,
		y: e.y - n,
		width: n * 2,
		height: n * 2
	};
	for (let e of t.values()) ws(i, Cs(e)) > 0 && r.push(e);
	return r;
}
var Wc = 250;
function Gc(e, t, n, r) {
	let i = [], a = Infinity, o = Uc(e, n, t + Wc);
	for (let n of o) {
		let o = [...n.handleBounds?.source ?? [], ...n.handleBounds?.target ?? []];
		for (let s of o) {
			if (r.nodeId === s.nodeId && r.type === s.type && r.id === s.id) continue;
			let { x: o, y: c } = Dc(n, s, s.position, !0), l = Math.sqrt((o - e.x) ** 2 + (c - e.y) ** 2);
			l > t || (l < a ? (i = [{
				...s,
				x: o,
				y: c
			}], a = l) : l === a && i.push({
				...s,
				x: o,
				y: c
			}));
		}
	}
	if (!i.length) return null;
	if (i.length > 1) {
		let e = r.type === "source" ? "target" : "source";
		return i.find((t) => t.type === e) ?? i[0];
	}
	return i[0];
}
function Kc(e, { handle: t, connectionMode: n, fromNodeId: r, fromHandleId: i, fromType: a, doc: o, lib: s, flowId: c, isValidConnection: l = Vc }, u, d, f, p) {
	let m = a === "target", h = t ? o.querySelector(`.${s}-flow__handle[data-id="${c}-${t?.nodeId}-${t?.id}-${t?.type}"]`) : null, { x: g, y: _ } = Lc(e), v = o.elementFromPoint(g, _), y = v?.classList.contains(`${s}-flow__handle`) ? v : h, b = {
		handleDomNode: y,
		isValid: !1,
		connection: null,
		toHandle: null
	};
	if (y) {
		let e = qc(void 0, y), t = y.getAttribute("data-nodeid"), a = y.getAttribute("data-handleid"), o = y.classList.contains("connectable"), s = y.classList.contains("connectableend");
		if (!t || !e) return b;
		let c = {
			source: m ? t : r,
			sourceHandle: m ? a : i,
			target: m ? r : t,
			targetHandle: m ? i : a
		};
		b.connection = c, b.isValid = o && s && (n === os.Strict ? m && e === "source" || !m && e === "target" : t !== r || a !== i) && l(c, {
			nodes: d,
			edges: u,
			sourceNode: f(c.source),
			targetNode: f(c.target)
		}), b.toHandle = Xc(t, e, a, p, n, !0);
	}
	return b;
}
function qc(e, t) {
	return e || (t?.classList.contains("target") ? "target" : t?.classList.contains("source") ? "source" : null);
}
function Jc(e, t) {
	let n = null;
	return t ? n = "valid" : e && !t && (n = "invalid"), n;
}
function Yc(e, t) {
	let n = null;
	return t ? n = !0 : e && !t && (n = !1), n;
}
function Xc(e, t, n, r, i, a = !1) {
	let o = r.get(e);
	if (!o) return null;
	let s = i === os.Strict ? o.handleBounds?.[t] : [...o.handleBounds?.source ?? [], ...o.handleBounds?.target ?? []], c = (n ? s?.find((e) => e.id === n) : s?.[0]) ?? null;
	return c && a ? {
		...c,
		...Dc(o, c, c.position, !0)
	} : c;
}
var Zc = {
	[Z.Left]: Z.Right,
	[Z.Right]: Z.Left,
	[Z.Top]: Z.Bottom,
	[Z.Bottom]: Z.Top
}, Qc = ["production", "prod"];
function $c(e, ...t) {
	el() && console.warn(`[Vue Flow]: ${e}`, ...t);
}
function el() {
	return !Qc.includes("production");
}
function tl(e, t, n, r, i) {
	let a = t.querySelectorAll(`.vue-flow__handle.${e}`);
	return a?.length ? Array.from(a).map((t) => {
		let a = t.getBoundingClientRect();
		return {
			id: t.getAttribute("data-handleid"),
			type: e,
			nodeId: i,
			position: t.getAttribute("data-handlepos"),
			x: (a.left - n.left) / r,
			y: (a.top - n.top) / r,
			...Ts(t)
		};
	}) : null;
}
function nl(e, t, n, r, i, a = !1, o) {
	i.value = !1, e.selected ? (a || e.selected && t) && (r([e]), B(() => {
		o.blur();
	})) : n([e]);
}
function rl(e) {
	return p(e) !== void 0;
}
function il(e, t, n, r) {
	if (!e || !e.source || !e.target) return n(new Nc(jc.EDGE_INVALID, e?.id ?? "[ID UNKNOWN]")), !1;
	let i;
	return i = ks(e) ? e : {
		...e,
		id: Bs(e)
	}, i = Is(i, void 0, r), !Vs(i, t) && i;
}
function al(e, t, n, r, i) {
	if (!t.source || !t.target) return i(new Nc(jc.EDGE_INVALID, e.id)), !1;
	if (!n) return i(new Nc(jc.EDGE_NOT_FOUND, e.id)), !1;
	let { id: a, ...o } = e;
	return {
		...o,
		id: r ? Bs(t) : a,
		source: t.source,
		target: t.target,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle
	};
}
function ol(e, t, n) {
	let r = {}, i = [], a = /* @__PURE__ */ new Map();
	for (let o = 0; o < e.length; ++o) {
		let s = e[o];
		if (!js(s)) {
			n(new Nc(jc.NODE_INVALID, s?.id));
			continue;
		}
		let c = Fs(s, t(s.id), s.parentNode);
		s.parentNode && (r[s.parentNode] = !0), i[o] = c, a.has(c.id) || a.set(c.id, c);
	}
	for (let e of i) {
		let i = e.parentNode && (t(e.parentNode) || a.get(e.parentNode));
		e.parentNode && !i && n(new Nc(jc.NODE_MISSING_PARENT, e.id, e.parentNode)), (e.parentNode || r[e.id]) && (r[e.id] && (e.isParent = !0), i && (i.isParent = !0));
	}
	return i;
}
function sl(e, t, n, r, i, a) {
	let o = i, s = r.get(o) || /* @__PURE__ */ new Map();
	r.set(o, s.set(n, t)), o = `${i}-${e}`;
	let c = r.get(o) || /* @__PURE__ */ new Map();
	if (r.set(o, c.set(n, t)), a) {
		o = `${i}-${e}-${a}`;
		let s = r.get(o) || /* @__PURE__ */ new Map();
		r.set(o, s.set(n, t));
	}
}
function cl(e, t, n) {
	e.clear();
	for (let t of n) {
		let { source: n, target: r, sourceHandle: i = null, targetHandle: a = null } = t, o = {
			edgeId: t.id,
			source: n,
			target: r,
			sourceHandle: i,
			targetHandle: a
		}, s = `${n}-${i}--${r}-${a}`;
		sl("source", o, `${r}-${a}--${n}-${i}`, e, n, i), sl("target", o, s, e, r, a);
	}
}
function ll(e, t, n) {
	if (!n) return;
	let r = [];
	for (let n of e.keys()) t.has(n) || r.push(e.get(n));
	r.length && n(r);
}
function ul(e, t) {
	if (!e && !t) return !0;
	if (!e || !t || e.size !== t.size) return !1;
	if (!e.size && !t.size) return !0;
	for (let n of e.keys()) if (!t.has(n)) return !1;
	return !0;
}
function dl(e, t) {
	if (e.size !== t.size) return !1;
	for (let n of e) if (!t.has(n)) return !1;
	return !0;
}
function fl(e, t, n, r, i, a, o, s) {
	let c = [];
	for (let l of e) {
		let e = ks(l) ? l : il(l, s, i, a);
		if (!e) continue;
		let u = n(e.source), d = n(e.target);
		if (!u || !d) {
			i(new Nc(jc.EDGE_SOURCE_TARGET_MISSING, e.id, e.source, e.target));
			continue;
		}
		if (!u) {
			i(new Nc(jc.EDGE_SOURCE_MISSING, e.id, e.source));
			continue;
		}
		if (!d) {
			i(new Nc(jc.EDGE_TARGET_MISSING, e.id, e.target));
			continue;
		}
		if (t && !t(e, {
			edges: s,
			nodes: o,
			sourceNode: u,
			targetNode: d
		})) {
			i(new Nc(jc.EDGE_INVALID, e.id));
			continue;
		}
		let f = r(e.id);
		c.push({
			...Is(e, f, a),
			sourceNode: u,
			targetNode: d
		});
	}
	return c;
}
var pl = Symbol("vueFlow"), ml = Symbol("nodeId"), hl = Symbol("nodeRef"), gl = Symbol("edgeId"), _l = Symbol("edgeRef"), vl = Symbol("slots");
function yl(e) {
	let { vueFlowRef: t, snapToGrid: n, snapGrid: r, noDragClassName: i, nodeLookup: a, nodeExtent: s, nodeDragThreshold: l, viewport: u, autoPanOnNodeDrag: d, autoPanSpeed: f, nodesDraggable: p, panBy: m, findNode: h, multiSelectionActive: g, nodesSelectionActive: _, selectNodesOnDrag: v, removeSelectedElements: y, addSelectedNodes: b, updateNodePositions: x, emits: S } = $(), { onStart: C, onDrag: w, onStop: ee, onClick: T, el: E, disabled: D, id: O, selectable: k, dragHandle: A } = e, j = K(!1), M = [], N, P = null, F = {
		x: void 0,
		y: void 0
	}, I = {
		x: 0,
		y: 0
	}, L = null, R = !1, z = !1, te = 0, B = !1, V = Cl(), H = ({ x: e, y: t }) => {
		F = {
			x: e,
			y: t
		};
		let i = !1;
		if (M = M.map((a) => {
			let o = {
				x: e - a.distance.x,
				y: t - a.distance.y
			}, { computedPosition: c } = Ec(a, n.value ? Bc(o, r.value) : o, S.error, s.value, a.parentNode ? h(a.parentNode) : void 0);
			return i = i || a.position.x !== c.x || a.position.y !== c.y, a.position = c, a;
		}), z ||= i, i && (x(M, !0, !0), j.value = !0, L)) {
			let [e, t] = xc({
				id: O,
				dragItems: M,
				findNode: h
			});
			w({
				event: L,
				node: e,
				nodes: t
			});
		}
	}, U = () => {
		if (!P) return;
		let [e, t] = cc(I, P, f.value);
		if (e !== 0 || t !== 0) {
			let n = {
				x: (F.x ?? 0) - e / u.value.zoom,
				y: (F.y ?? 0) - t / u.value.zoom
			};
			m({
				x: e,
				y: t
			}) && H(n);
		}
		te = requestAnimationFrame(U);
	}, W = (e, t) => {
		R = !0;
		let n = h(O);
		!v.value && !g.value && n && (n.selected || y()), n && o(k) && v.value && nl(n, g.value, b, y, _, !1, t);
		let r = V(e.sourceEvent);
		if (F = r, M = bc(a.value, p.value, r, O), M.length) {
			let [t, n] = xc({
				id: O,
				dragItems: M,
				findNode: h
			});
			C({
				event: e.sourceEvent,
				node: t,
				nodes: n
			});
		}
	}, G = (e, n) => {
		e.sourceEvent.type === "touchmove" && e.sourceEvent.touches.length > 1 || (z = !1, l.value === 0 && W(e, n), F = V(e.sourceEvent), P = t.value?.getBoundingClientRect() || null, I = Lc(e.sourceEvent, P));
	}, ne = (e, t) => {
		let n = V(e.sourceEvent);
		if (!B && R && d.value && (B = !0, U()), !R) {
			let r = n.xSnapped - (F.x ?? 0), i = n.ySnapped - (F.y ?? 0);
			Math.sqrt(r * r + i * i) > l.value && W(e, t);
		}
		(F.x !== n.xSnapped || F.y !== n.ySnapped) && M.length && R && (L = e.sourceEvent, I = Lc(e.sourceEvent, P), H(n));
	}, q = (e) => {
		let t = !1;
		if (!R && !j.value && !g.value) {
			let n = e.sourceEvent, r = V(n), i = r.xSnapped - (F.x ?? 0), a = r.ySnapped - (F.y ?? 0), o = Math.sqrt(i * i + a * a);
			o !== 0 && o <= l.value && (T?.(n), t = !0);
		}
		if (M.length && !t) {
			z &&= (x(M, !1, !1), !1);
			let [t, n] = xc({
				id: O,
				dragItems: M,
				findNode: h
			});
			ee({
				event: e.sourceEvent,
				node: t,
				nodes: n
			});
		}
		M = [], j.value = !1, B = !1, R = !1, F = {
			x: void 0,
			y: void 0
		}, cancelAnimationFrame(te);
	};
	return c([() => o(D), E], ([e, t], n, r) => {
		if (t) {
			let n = yr(t);
			e || (N = Pr().on("start", (e) => G(e, t)).on("drag", (e) => ne(e, t)).on("end", (e) => q(e)).filter((e) => {
				let n = e.target, r = o(A);
				return !e.button && (!i.value || !yc(n, `.${i.value}`, t) && (!r || yc(n, r, t)));
			}), n.call(N)), r(() => {
				n.on(".drag", null), N && (N.on("start", null), N.on("drag", null), N.on("end", null));
			});
		}
	}), j;
}
function bl(e) {
	let t = e ?? l(gl, ""), n = l(_l, W(null)), { findEdge: r, emits: i } = $(), a = r(t);
	return a || i.error(new Nc(jc.EDGE_NOT_FOUND, t)), {
		id: t,
		edge: a,
		edgeEl: n
	};
}
function xl() {
	return {
		doubleClick: Q(),
		click: Q(),
		mouseEnter: Q(),
		mouseMove: Q(),
		mouseLeave: Q(),
		contextMenu: Q(),
		updateStart: Q(),
		update: Q(),
		updateEnd: Q()
	};
}
function Sl(e, t) {
	let n = xl();
	return n.doubleClick.on((n) => {
		var r, i;
		t.edgeDoubleClick(n), (i = (r = e.events)?.doubleClick) == null || i.call(r, n);
	}), n.click.on((n) => {
		var r, i;
		t.edgeClick(n), (i = (r = e.events)?.click) == null || i.call(r, n);
	}), n.mouseEnter.on((n) => {
		var r, i;
		t.edgeMouseEnter(n), (i = (r = e.events)?.mouseEnter) == null || i.call(r, n);
	}), n.mouseMove.on((n) => {
		var r, i;
		t.edgeMouseMove(n), (i = (r = e.events)?.mouseMove) == null || i.call(r, n);
	}), n.mouseLeave.on((n) => {
		var r, i;
		t.edgeMouseLeave(n), (i = (r = e.events)?.mouseLeave) == null || i.call(r, n);
	}), n.contextMenu.on((n) => {
		var r, i;
		t.edgeContextMenu(n), (i = (r = e.events)?.contextMenu) == null || i.call(r, n);
	}), n.updateStart.on((n) => {
		var r, i;
		t.edgeUpdateStart(n), (i = (r = e.events)?.updateStart) == null || i.call(r, n);
	}), n.update.on((n) => {
		var r, i;
		t.edgeUpdate(n), (i = (r = e.events)?.update) == null || i.call(r, n);
	}), n.updateEnd.on((n) => {
		var r, i;
		t.edgeUpdateEnd(n), (i = (r = e.events)?.updateEnd) == null || i.call(r, n);
	}), Object.entries(n).reduce((e, [t, n]) => (e.emit[t] = n.trigger, e.on[t] = n.on, e), {
		emit: {},
		on: {}
	});
}
function Cl() {
	let { viewport: e, snapGrid: t, snapToGrid: n, vueFlowRef: r } = $();
	return (i) => {
		let a = r.value?.getBoundingClientRect() ?? {
			left: 0,
			top: 0
		}, { x: o, y: s } = Lc(Ic(i) ? i.sourceEvent : i, a), c = Gs({
			x: o,
			y: s
		}, e.value), { x: l, y: u } = n.value ? Bc(c, t.value) : c;
		return {
			xSnapped: l,
			ySnapped: u,
			...c
		};
	};
}
function wl() {
	return !0;
}
function Tl({ handleId: e, nodeId: t, type: n, isValidConnection: r, edgeUpdaterType: i, onEdgeUpdate: a, onEdgeUpdateEnd: s }) {
	let { id: c, vueFlowRef: l, connectionMode: u, connectionRadius: d, connectOnClick: f, connectionClickStartHandle: p, nodesConnectable: m, autoPanOnConnect: h, autoPanSpeed: g, findNode: _, panBy: v, startConnection: y, updateConnection: b, endConnection: x, emits: S, viewport: C, edges: w, nodes: ee, isValidConnection: T, nodeLookup: E } = $(), D = null, O = !1, k = null;
	function A(f) {
		let p = o(n) === "target", m = Fc(f), A = Os(f.target), j = f.currentTarget;
		if (j && (m && f.button === 0 || !m)) {
			let n = function(n) {
				V = Lc(n, z), P = Gc(Gs(V, C.value, !1, [1, 1]), d.value, E.value, W), H ||= (U(), !0);
				let r = Kc(n, {
					handle: P,
					connectionMode: u.value,
					fromNodeId: o(t),
					fromHandleId: o(e),
					fromType: p ? "target" : "source",
					isValidConnection: N,
					doc: A,
					lib: "vue",
					flowId: c,
					nodeLookup: E.value
				}, w.value, ee.value, _, E.value);
				k = r.handleDomNode, D = r.connection, O = Yc(!!P, r.isValid);
				let i = {
					...K,
					isValid: O,
					to: r.toHandle && O ? Ws({
						x: r.toHandle.x,
						y: r.toHandle.y
					}, C.value) : V,
					toHandle: r.toHandle,
					toPosition: O && r.toHandle ? r.toHandle.position : Zc[W.position],
					toNode: r.toHandle ? E.value.get(r.toHandle.nodeId) : null
				};
				if (O && P && K?.toHandle && i.toHandle && K.toHandle.type === i.toHandle.type && K.toHandle.nodeId === i.toHandle.nodeId && K.toHandle.id === i.toHandle.id && K.to.x === i.to.x && K.to.y === i.to.y) return;
				let a = P ?? r.toHandle;
				if (b(a && O ? Ws({
					x: a.x,
					y: a.y
				}, C.value) : V, a, Jc(!!a, O)), K = i, !P && !O && !k) return Hc(B);
				D && D.source !== D.target && k && (Hc(B), B = k, k.classList.add("connecting", "vue-flow__handle-connecting"), k.classList.toggle("valid", !!O), k.classList.toggle("vue-flow__handle-valid", !!O));
			}, m = function(e) {
				"touches" in e && e.touches.length > 0 || ((P || k) && D && O && (a ? a(e, D) : S.connect(D)), S.connectEnd(e), i && s?.(e), Hc(B), cancelAnimationFrame(F), x(e), H = !1, O = !1, D = null, k = null, A.removeEventListener("mousemove", n), A.removeEventListener("mouseup", m), A.removeEventListener("touchmove", n), A.removeEventListener("touchend", m));
			}, M = _(o(t)), N = o(r) || T.value || wl;
			!N && M && (N = (p ? M.isValidSourcePos : M.isValidTargetPos) || wl);
			let P, F = 0, { x: I, y: L } = Lc(f), R = qc(o(i), j), z = l.value?.getBoundingClientRect();
			if (!z || !R) return;
			let te = Xc(o(t), R, o(e), E.value, u.value);
			if (!te) return;
			let B, V = Lc(f, z), H = !1, U = () => {
				if (!h.value) return;
				let [e, t] = cc(V, z, g.value);
				v({
					x: e,
					y: t
				}), F = requestAnimationFrame(U);
			}, W = {
				...te,
				nodeId: o(t),
				type: R,
				position: te.position
			}, G = E.value.get(o(t)), ne = {
				inProgress: !0,
				isValid: null,
				from: Dc(G, W, Z.Left, !0),
				fromHandle: W,
				fromPosition: W.position,
				fromNode: G,
				to: V,
				toHandle: null,
				toPosition: Zc[W.position],
				toNode: null
			};
			y({
				nodeId: o(t),
				id: o(e),
				type: R,
				position: j?.getAttribute("data-handlepos") || Z.Top,
				...V
			}, {
				x: I - z.left,
				y: L - z.top
			}), S.connectStart({
				event: f,
				nodeId: o(t),
				handleId: o(e),
				handleType: R
			});
			let K = ne;
			A.addEventListener("mousemove", n), A.addEventListener("mouseup", m), A.addEventListener("touchmove", n), A.addEventListener("touchend", m);
		}
	}
	function j(i) {
		if (!f.value) return;
		let a = o(n) === "target";
		if (!p.value) {
			S.clickConnectStart({
				event: i,
				nodeId: o(t),
				handleId: o(e)
			}), y({
				nodeId: o(t),
				type: o(n),
				id: o(e),
				position: Z.Top,
				...Lc(i)
			}, void 0, !0);
			return;
		}
		let s = o(r) || T.value || wl, l = _(o(t));
		if (!s && l && (s = (a ? l.isValidSourcePos : l.isValidTargetPos) || wl), l && (l.connectable === void 0 ? m.value : l.connectable) === !1) return;
		let d = Os(i.target), h = Kc(i, {
			handle: {
				nodeId: o(t),
				id: o(e),
				type: o(n),
				position: Z.Top,
				...Lc(i)
			},
			connectionMode: u.value,
			fromNodeId: p.value.nodeId,
			fromHandleId: p.value.id ?? null,
			fromType: p.value.type,
			isValidConnection: s,
			doc: d,
			lib: "vue",
			flowId: c,
			nodeLookup: E.value
		}, w.value, ee.value, _, E.value), g = h.connection?.source === h.connection?.target;
		h.isValid && h.connection && !g && S.connect(h.connection), S.clickConnectEnd(i), x(i, !0);
	}
	return {
		handlePointerDown: A,
		handleClick: j
	};
}
function El() {
	return l(ml, "");
}
function Dl(e) {
	let t = e ?? El() ?? "", n = l(hl, W(null)), { findNode: r, edges: i, emits: a } = $(), o = r(t);
	return o || a.error(new Nc(jc.NODE_NOT_FOUND, t)), {
		id: t,
		nodeEl: n,
		node: o,
		parentNode: D(() => r(o.parentNode)),
		connectedEdges: D(() => Qs([o], i.value))
	};
}
function Ol() {
	return {
		doubleClick: Q(),
		click: Q(),
		mouseEnter: Q(),
		mouseMove: Q(),
		mouseLeave: Q(),
		contextMenu: Q(),
		dragStart: Q(),
		drag: Q(),
		dragStop: Q()
	};
}
function kl(e, t) {
	let n = Ol();
	return n.doubleClick.on((n) => {
		var r, i;
		t.nodeDoubleClick(n), (i = (r = e.events)?.doubleClick) == null || i.call(r, n);
	}), n.click.on((n) => {
		var r, i;
		t.nodeClick(n), (i = (r = e.events)?.click) == null || i.call(r, n);
	}), n.mouseEnter.on((n) => {
		var r, i;
		t.nodeMouseEnter(n), (i = (r = e.events)?.mouseEnter) == null || i.call(r, n);
	}), n.mouseMove.on((n) => {
		var r, i;
		t.nodeMouseMove(n), (i = (r = e.events)?.mouseMove) == null || i.call(r, n);
	}), n.mouseLeave.on((n) => {
		var r, i;
		t.nodeMouseLeave(n), (i = (r = e.events)?.mouseLeave) == null || i.call(r, n);
	}), n.contextMenu.on((n) => {
		var r, i;
		t.nodeContextMenu(n), (i = (r = e.events)?.contextMenu) == null || i.call(r, n);
	}), n.dragStart.on((n) => {
		var r, i;
		t.nodeDragStart(n), (i = (r = e.events)?.dragStart) == null || i.call(r, n);
	}), n.drag.on((n) => {
		var r, i;
		t.nodeDrag(n), (i = (r = e.events)?.drag) == null || i.call(r, n);
	}), n.dragStop.on((n) => {
		var r, i;
		t.nodeDragStop(n), (i = (r = e.events)?.dragStop) == null || i.call(r, n);
	}), Object.entries(n).reduce((e, [t, n]) => (e.emit[t] = n.trigger, e.on[t] = n.on, e), {
		emit: {},
		on: {}
	});
}
function Al() {
	let { getSelectedNodes: e, nodeExtent: t, updateNodePositions: n, findNode: r, snapGrid: i, snapToGrid: a, nodesDraggable: o, emits: s } = $();
	return (c, l = !1) => {
		let u = a.value ? i.value[0] : 5, d = a.value ? i.value[1] : 5, f = l ? 4 : 1, p = c.x * u * f, m = c.y * d * f, h = [];
		for (let n of e.value) if (n.draggable || o && n.draggable === void 0) {
			let { position: e } = Ec(n, {
				x: n.computedPosition.x + p,
				y: n.computedPosition.y + m
			}, s.error, t.value, n.parentNode ? r(n.parentNode) : void 0);
			h.push({
				id: n.id,
				position: e,
				from: n.position,
				distance: {
					x: c.x,
					y: c.y
				},
				dimensions: n.dimensions
			});
		}
		n(h, !0, !1);
	};
}
var jl = .1, Ml = (e) => ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
function Nl() {
	return $c("Viewport not initialized yet."), Promise.resolve(!1);
}
var Pl = {
	zoomIn: Nl,
	zoomOut: Nl,
	zoomTo: Nl,
	fitView: Nl,
	setCenter: Nl,
	fitBounds: Nl,
	project: (e) => e,
	screenToFlowCoordinate: (e) => e,
	flowToScreenCoordinate: (e) => e,
	setViewport: Nl,
	setTransform: Nl,
	getViewport: () => ({
		x: 0,
		y: 0,
		zoom: 1
	}),
	getTransform: () => ({
		x: 0,
		y: 0,
		zoom: 1
	}),
	viewportInitialized: !1
};
function Fl(e) {
	function t(t, n) {
		return new Promise((r) => {
			e.d3Selection && e.d3Zoom ? e.d3Zoom.interpolate(n?.interpolate === "linear" ? Li : Zi).scaleBy(Il(e.d3Selection, n?.duration, n?.ease, () => {
				r(!0);
			}), t) : r(!1);
		});
	}
	function n(t, n, r, i) {
		return new Promise((a) => {
			var o;
			let { x: s, y: c } = Ds({
				x: -t,
				y: -n
			}, e.translateExtent), l = Jo.translate(-s, -c).scale(r);
			e.d3Selection && e.d3Zoom ? (o = e.d3Zoom) == null || o.interpolate(i?.interpolate === "linear" ? Li : Zi).transform(Il(e.d3Selection, i?.duration, i?.ease, () => {
				a(!0);
			}), l) : a(!1);
		});
	}
	return D(() => e.d3Zoom && e.d3Selection && e.dimensions.width && e.dimensions.height ? {
		viewportInitialized: !0,
		zoomIn: (e) => t(1.2, e),
		zoomOut: (e) => t(1 / 1.2, e),
		zoomTo: (t, n) => new Promise((r) => {
			e.d3Selection && e.d3Zoom ? e.d3Zoom.interpolate(n?.interpolate === "linear" ? Li : Zi).scaleTo(Il(e.d3Selection, n?.duration, n?.ease, () => {
				r(!0);
			}), t) : r(!1);
		}),
		setViewport: (e, t) => n(e.x, e.y, e.zoom, t),
		setTransform: (e, t) => n(e.x, e.y, e.zoom, t),
		getViewport: () => ({
			x: e.viewport.x,
			y: e.viewport.y,
			zoom: e.viewport.zoom
		}),
		getTransform: () => ({
			x: e.viewport.x,
			y: e.viewport.y,
			zoom: e.viewport.zoom
		}),
		fitView: (t = {
			padding: jl,
			includeHiddenNodes: !1,
			duration: 0
		}) => {
			let r = [];
			for (let n of e.nodes) n.dimensions.width && n.dimensions.height && (t?.includeHiddenNodes || !n.hidden) && (!t.nodes?.length || t.nodes?.length && t.nodes.includes(n.id)) && r.push(n);
			if (!r.length) return Promise.resolve(!1);
			let { x: i, y: a, zoom: o } = nc(Xs(r), e.dimensions.width, e.dimensions.height, t.minZoom ?? e.minZoom, t.maxZoom ?? e.maxZoom, t.padding ?? jl);
			return n(i, a, o, t);
		},
		setCenter: (t, r, i) => {
			let a = i?.zoom === void 0 ? e.maxZoom : i.zoom;
			return n(e.dimensions.width / 2 - t * a, e.dimensions.height / 2 - r * a, a, i);
		},
		fitBounds: (t, r = { padding: jl }) => {
			let { x: i, y: a, zoom: o } = nc(t, e.dimensions.width, e.dimensions.height, e.minZoom, e.maxZoom, r.padding ?? jl);
			return n(i, a, o, r);
		},
		project: (t) => Gs(t, e.viewport, e.snapToGrid, e.snapGrid),
		screenToFlowCoordinate: (t) => {
			if (e.vueFlowRef) {
				let { x: n, y: r } = e.vueFlowRef.getBoundingClientRect();
				return Gs({
					x: t.x - n,
					y: t.y - r
				}, e.viewport, e.snapToGrid, e.snapGrid);
			}
			return {
				x: 0,
				y: 0
			};
		},
		flowToScreenCoordinate: (t) => {
			if (e.vueFlowRef) {
				let { x: n, y: r } = e.vueFlowRef.getBoundingClientRect();
				return Ws({
					x: t.x + n,
					y: t.y + r
				}, e.viewport);
			}
			return {
				x: 0,
				y: 0
			};
		}
	} : Pl);
}
function Il(e, t = 0, n = Ml, r = () => {}) {
	let i = typeof t == "number" && t > 0;
	return i || r(), i ? e.transition().duration(t).ease(n).on("end", r) : e;
}
function Ll(e, t, n) {
	let r = A(!0);
	return r.run(() => {
		r.run(() => {
			let t, r, i = !!(n.nodes.value.length || n.edges.value.length);
			t = nt([e.modelValue, () => e.modelValue?.value?.length], ([e]) => {
				e && Array.isArray(e) && (r?.pause(), n.setElements(e), !r && !i && e.length ? i = !0 : r?.resume());
			}), r = nt([
				n.nodes,
				n.edges,
				() => n.edges.value.length,
				() => n.nodes.value.length
			], ([n, r]) => {
				e.modelValue?.value && Array.isArray(e.modelValue.value) && (t?.pause(), e.modelValue.value = [...n, ...r], B(() => {
					t?.resume();
				}));
			}, { immediate: i }), L(() => {
				t?.stop(), r?.stop();
			});
		}), r.run(() => {
			let t, r, i = !!n.nodes.value.length;
			t = nt([e.nodes, () => e.nodes?.value?.length], ([e]) => {
				e && Array.isArray(e) && (r?.pause(), n.setNodes(e), !r && !i && e.length ? i = !0 : r?.resume());
			}), r = nt([n.nodes, () => n.nodes.value.length], ([n]) => {
				e.nodes?.value && Array.isArray(e.nodes.value) && (t?.pause(), e.nodes.value = [...n], B(() => {
					t?.resume();
				}));
			}, { immediate: i }), L(() => {
				t?.stop(), r?.stop();
			});
		}), r.run(() => {
			let t, r, i = !!n.edges.value.length;
			t = nt([e.edges, () => e.edges?.value?.length], ([e]) => {
				e && Array.isArray(e) && (r?.pause(), n.setEdges(e), !r && !i && e.length ? i = !0 : r?.resume());
			}), r = nt([n.edges, () => n.edges.value.length], ([n]) => {
				e.edges?.value && Array.isArray(e.edges.value) && (t?.pause(), e.edges.value = [...n], B(() => {
					t?.resume();
				}));
			}, { immediate: i }), L(() => {
				t?.stop(), r?.stop();
			});
		}), r.run(() => {
			c(() => t.minZoom, () => {
				t.minZoom && rl(t.minZoom) && n.setMinZoom(t.minZoom);
			}, { immediate: !0 });
		}), r.run(() => {
			c(() => t.maxZoom, () => {
				t.maxZoom && rl(t.maxZoom) && n.setMaxZoom(t.maxZoom);
			}, { immediate: !0 });
		}), r.run(() => {
			c(() => t.translateExtent, () => {
				t.translateExtent && rl(t.translateExtent) && n.setTranslateExtent(t.translateExtent);
			}, { immediate: !0 });
		}), r.run(() => {
			c(() => t.nodeExtent, () => {
				t.nodeExtent && rl(t.nodeExtent) && n.setNodeExtent(t.nodeExtent);
			}, { immediate: !0 });
		}), r.run(() => {
			c(() => t.applyDefault, () => {
				rl(t.applyDefault) && (n.applyDefault.value = t.applyDefault);
			}, { immediate: !0 });
		}), r.run(() => {
			let e = async (e) => {
				let r = e;
				typeof t.autoConnect == "function" && (r = await t.autoConnect(e)), r !== !1 && n.addEdges([r]);
			};
			c(() => t.autoConnect, () => {
				rl(t.autoConnect) && (n.autoConnect.value = t.autoConnect);
			}, { immediate: !0 }), c(n.autoConnect, (t, r, i) => {
				t ? n.onConnect(e) : n.hooks.value.connect.off(e), i(() => {
					n.hooks.value.connect.off(e);
				});
			}, { immediate: !0 });
		}), (() => {
			let e = [
				"id",
				"modelValue",
				"translateExtent",
				"nodeExtent",
				"edges",
				"nodes",
				"maxZoom",
				"minZoom",
				"applyDefault",
				"autoConnect"
			];
			for (let i of Object.keys(t)) {
				let a = i;
				if (!e.includes(a)) {
					let e = G(() => t[a]), i = n[a];
					H(i) && r.run(() => {
						c(e, (e) => {
							rl(e) && (i.value = e);
						}, { immediate: !0 });
					});
				}
			}
		})();
	}), () => r.stop();
}
function Rl(e) {
	let t = Fl(Ge($({ id: e })));
	return {
		fitView: (e) => t.value.fitView(e),
		zoomIn: (e) => t.value.zoomIn(e),
		zoomOut: (e) => t.value.zoomOut(e),
		zoomTo: (e, n) => t.value.zoomTo(e, n),
		setViewport: (e, n) => t.value.setViewport(e, n),
		setTransform: (e, n) => t.value.setTransform(e, n),
		getViewport: () => t.value.getViewport(),
		getTransform: () => t.value.getTransform(),
		setCenter: (e, n, r) => t.value.setCenter(e, n, r),
		fitBounds: (e, n) => t.value.fitBounds(e, n),
		project: (e) => t.value.project(e)
	};
}
function zl() {
	return {
		edgesChange: Q(),
		nodesChange: Q(),
		nodeDoubleClick: Q(),
		nodeClick: Q(),
		nodeMouseEnter: Q(),
		nodeMouseMove: Q(),
		nodeMouseLeave: Q(),
		nodeContextMenu: Q(),
		nodeDragStart: Q(),
		nodeDrag: Q(),
		nodeDragStop: Q(),
		nodesInitialized: Q(),
		miniMapNodeClick: Q(),
		miniMapNodeDoubleClick: Q(),
		miniMapNodeMouseEnter: Q(),
		miniMapNodeMouseMove: Q(),
		miniMapNodeMouseLeave: Q(),
		connect: Q(),
		connectStart: Q(),
		connectEnd: Q(),
		clickConnectStart: Q(),
		clickConnectEnd: Q(),
		paneReady: Q(),
		init: Q(),
		move: Q(),
		moveStart: Q(),
		moveEnd: Q(),
		selectionDragStart: Q(),
		selectionDrag: Q(),
		selectionDragStop: Q(),
		selectionContextMenu: Q(),
		selectionStart: Q(),
		selectionEnd: Q(),
		viewportChangeStart: Q(),
		viewportChange: Q(),
		viewportChangeEnd: Q(),
		paneScroll: Q(),
		paneClick: Q(),
		paneContextMenu: Q(),
		paneMouseEnter: Q(),
		paneMouseMove: Q(),
		paneMouseLeave: Q(),
		edgeContextMenu: Q(),
		edgeMouseEnter: Q(),
		edgeMouseMove: Q(),
		edgeMouseLeave: Q(),
		edgeDoubleClick: Q(),
		edgeClick: Q(),
		edgeUpdateStart: Q(),
		edgeUpdate: Q(),
		edgeUpdateEnd: Q(),
		updateNodeInternals: Q(),
		error: Q((e) => $c(e.message))
	};
}
function Bl(e, t) {
	let n = u();
	te(() => {
		for (let [n, i] of Object.entries(t.value)) i.setEmitter((t) => {
			e(n, t);
		}), Ue(i.removeEmitter), i.setHasEmitListeners(() => r(n)), Ue(i.removeHasEmitListeners);
	});
	function r(e) {
		let t = Vl(e);
		return !!n?.vnode.props?.[t];
	}
}
function Vl(e) {
	let [t, ...n] = e.split(":");
	return `on${t.replace(/(?:^|-)(\w)/g, (e, t) => t.toUpperCase())}${n.length ? `:${n.join(":")}` : ""}`;
}
function Hl() {
	return {
		vueFlowRef: null,
		viewportRef: null,
		nodes: [],
		edges: [],
		connectionLookup: /* @__PURE__ */ new Map(),
		nodeTypes: {},
		edgeTypes: {},
		initialized: !1,
		dimensions: {
			width: 0,
			height: 0
		},
		viewport: {
			x: 0,
			y: 0,
			zoom: 1
		},
		d3Zoom: null,
		d3Selection: null,
		d3ZoomHandler: null,
		minZoom: .5,
		maxZoom: 2,
		translateExtent: [[-Infinity, -Infinity], [Infinity, Infinity]],
		nodeExtent: [[-Infinity, -Infinity], [Infinity, Infinity]],
		selectionMode: is.Full,
		paneDragging: !1,
		preventScrolling: !0,
		zoomOnScroll: !0,
		zoomOnPinch: !0,
		zoomOnDoubleClick: !0,
		panOnScroll: !1,
		panOnScrollSpeed: .5,
		panOnScrollMode: cs.Free,
		paneClickDistance: 0,
		panOnDrag: !0,
		edgeUpdaterRadius: 10,
		onlyRenderVisibleElements: !1,
		defaultViewport: {
			x: 0,
			y: 0,
			zoom: 1
		},
		nodesSelectionActive: !1,
		userSelectionActive: !1,
		userSelectionRect: null,
		defaultMarkerColor: "#b1b1b7",
		connectionLineStyle: {},
		connectionLineType: null,
		connectionLineOptions: {
			type: as.Bezier,
			style: {}
		},
		connectionMode: os.Loose,
		connectionStartHandle: null,
		connectionEndHandle: null,
		connectionClickStartHandle: null,
		connectionPosition: {
			x: NaN,
			y: NaN
		},
		connectionRadius: 20,
		connectOnClick: !0,
		connectionStatus: null,
		isValidConnection: null,
		snapGrid: [15, 15],
		snapToGrid: !1,
		edgesUpdatable: !1,
		edgesFocusable: !0,
		nodesFocusable: !0,
		nodesConnectable: !0,
		nodesDraggable: !0,
		nodeDragThreshold: 1,
		elementsSelectable: !0,
		selectNodesOnDrag: !0,
		multiSelectionActive: !1,
		selectionKeyCode: "Shift",
		multiSelectionKeyCode: Rc() ? "Meta" : "Control",
		zoomActivationKeyCode: Rc() ? "Meta" : "Control",
		deleteKeyCode: "Backspace",
		panActivationKeyCode: "Space",
		hooks: zl(),
		applyDefault: !0,
		autoConnect: !1,
		fitViewOnInit: !1,
		fitViewOnInitDone: !1,
		noDragClassName: "nodrag",
		noWheelClassName: "nowheel",
		noPanClassName: "nopan",
		defaultEdgeOptions: void 0,
		elevateEdgesOnSelect: !1,
		elevateNodesOnSelect: !0,
		autoPanOnNodeDrag: !0,
		autoPanOnConnect: !0,
		autoPanSpeed: 15,
		disableKeyboardA11y: !1,
		ariaLiveMessage: ""
	};
}
var Ul = [
	"id",
	"vueFlowRef",
	"viewportRef",
	"initialized",
	"modelValue",
	"nodes",
	"edges",
	"maxZoom",
	"minZoom",
	"translateExtent",
	"hooks",
	"defaultEdgeOptions"
];
function Wl(e, t, n) {
	let r = Fl(e), i = (t) => {
		let n = t ?? [];
		e.hooks.updateNodeInternals.trigger(n);
	}, a = (t) => zs(t, e.nodes, e.edges), o = (t) => Rs(t, e.nodes, e.edges), s = (t) => Qs(t, e.edges), c = ({ id: t, type: n, nodeId: r }) => {
		let i = t ? `-${n}-${t}` : `-${n}`;
		return Array.from(e.connectionLookup.get(`${r}${i}`)?.values() ?? []);
	}, l = (e) => {
		if (e) return t.value.get(e);
	}, u = (e) => {
		if (e) return n.value.get(e);
	}, d = (t, n, r) => {
		let i = [];
		for (let e of t) {
			let t = {
				id: e.id,
				type: "position",
				dragging: r,
				from: e.from
			};
			if (n && (t.position = e.position, e.parentNode)) {
				let n = l(e.parentNode);
				t.position = {
					x: t.position.x - (n?.computedPosition?.x ?? 0),
					y: t.position.y - (n?.computedPosition?.y ?? 0)
				};
			}
			i.push(t);
		}
		i?.length && e.hooks.nodesChange.trigger(i);
	}, f = (t) => {
		if (!e.vueFlowRef) return;
		let n = e.vueFlowRef.querySelector(".vue-flow__transformationpane");
		if (!n) return;
		let i = window.getComputedStyle(n), { m22: a } = new window.DOMMatrixReadOnly(i.transform), o = [];
		for (let e of t) {
			let t = e, n = l(t.id);
			if (n) {
				let e = Ts(t.nodeElement);
				if (e.width && e.height && (n.dimensions.width !== e.width || n.dimensions.height !== e.height || t.forceUpdate)) {
					let r = t.nodeElement.getBoundingClientRect();
					n.dimensions = e, n.handleBounds.source = tl("source", t.nodeElement, r, a, n.id), n.handleBounds.target = tl("target", t.nodeElement, r, a, n.id), o.push({
						id: n.id,
						type: "dimensions",
						dimensions: e
					});
				}
			}
		}
		!e.fitViewOnInitDone && e.fitViewOnInit && r.value.fitView().then(() => {
			e.fitViewOnInitDone = !0;
		}), o.length && e.hooks.nodesChange.trigger(o);
	}, p = (r, i) => {
		let a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
		for (let e of r) js(e) ? a.add(e.id) : ks(e) && o.add(e.id);
		let s = _c(t.value, a, !0), c = _c(n.value, o);
		if (e.multiSelectionActive) {
			for (let e of a) s.push(pc(e, i));
			for (let e of o) c.push(pc(e, i));
		}
		s.length && e.hooks.nodesChange.trigger(s), c.length && e.hooks.edgesChange.trigger(c);
	}, m = (r) => {
		if (e.multiSelectionActive) {
			let t = r.map((e) => pc(e.id, !0));
			e.hooks.nodesChange.trigger(t);
			return;
		}
		e.hooks.nodesChange.trigger(_c(t.value, new Set(r.map((e) => e.id)), !0)), e.hooks.edgesChange.trigger(_c(n.value));
	}, h = (r) => {
		if (e.multiSelectionActive) {
			let t = r.map((e) => pc(e.id, !0));
			e.hooks.edgesChange.trigger(t);
			return;
		}
		e.hooks.edgesChange.trigger(_c(n.value, new Set(r.map((e) => e.id)))), e.hooks.nodesChange.trigger(_c(t.value, /* @__PURE__ */ new Set(), !0));
	}, g = (e) => {
		p(e, !0);
	}, _ = (t) => {
		let n = (t || e.nodes).map((e) => (e.selected = !1, pc(e.id, !1)));
		e.hooks.nodesChange.trigger(n);
	}, v = (t) => {
		let n = (t || e.edges).map((e) => (e.selected = !1, pc(e.id, !1)));
		e.hooks.edgesChange.trigger(n);
	}, y = (t) => {
		if (!t || !t.length) return p([], !1);
		let n = t.reduce((e, t) => {
			let n = pc(t.id, !1);
			return js(t) ? e.nodes.push(n) : e.edges.push(n), e;
		}, {
			nodes: [],
			edges: []
		});
		n.nodes.length && e.hooks.nodesChange.trigger(n.nodes), n.edges.length && e.hooks.edgesChange.trigger(n.edges);
	}, b = (t) => {
		var n;
		(n = e.d3Zoom) == null || n.scaleExtent([t, e.maxZoom]), e.minZoom = t;
	}, x = (t) => {
		var n;
		(n = e.d3Zoom) == null || n.scaleExtent([e.minZoom, t]), e.maxZoom = t;
	}, S = (t) => {
		var n;
		(n = e.d3Zoom) == null || n.translateExtent(t), e.translateExtent = t;
	}, C = (t) => {
		e.nodeExtent = t, i();
	}, w = (t) => {
		var n;
		(n = e.d3Zoom) == null || n.clickDistance(t);
	}, ee = (t) => {
		e.nodesDraggable = t, e.nodesConnectable = t, e.elementsSelectable = t;
	}, T = (t) => {
		let n = t instanceof Function ? t(e.nodes) : t;
		(e.initialized || n.length) && (e.nodes = ol(n, l, e.hooks.error.trigger));
	}, E = (t) => {
		let r = t instanceof Function ? t(e.edges) : t;
		if (!e.initialized && !r.length) return;
		let i = fl(r, e.isValidConnection, l, u, e.hooks.error.trigger, e.defaultEdgeOptions, e.nodes, e.edges);
		cl(e.connectionLookup, n.value, i), e.edges = i;
	}, D = (t) => {
		let n = t instanceof Function ? t([...e.nodes, ...e.edges]) : t;
		(e.initialized || n.length) && (T(n.filter(js)), E(n.filter(ks)));
	}, O = (t) => {
		let n = t instanceof Function ? t(e.nodes) : t;
		n = Array.isArray(n) ? n : [n];
		let r = ol(n, l, e.hooks.error.trigger), i = [];
		for (let e of r) i.push(mc(e));
		i.length && e.hooks.nodesChange.trigger(i);
	}, k = (t) => {
		let n = t instanceof Function ? t(e.edges) : t;
		n = Array.isArray(n) ? n : [n];
		let r = fl(n, e.isValidConnection, l, u, e.hooks.error.trigger, e.defaultEdgeOptions, e.nodes, e.edges), i = [];
		for (let e of r) i.push(mc(e));
		i.length && e.hooks.edgesChange.trigger(i);
	}, A = (t, n = !0, r = !1) => {
		let i = t instanceof Function ? t(e.nodes) : t, a = Array.isArray(i) ? i : [i], o = [], c = [];
		function u(e) {
			let t = s(e);
			for (let e of t) (!rl(e.deletable) || e.deletable) && c.push(gc(e.id, e.source, e.target, e.sourceHandle, e.targetHandle));
		}
		function d(t) {
			let r = [];
			for (let n of e.nodes) n.parentNode === t && r.push(n);
			if (r.length) {
				for (let e of r) o.push(hc(e.id));
				n && u(r);
				for (let e of r) d(e.id);
			}
		}
		for (let e of a) {
			let t = typeof e == "string" ? l(e) : e;
			t && (!rl(t.deletable) || t.deletable) && (o.push(hc(t.id)), n && u([t]), r && d(t.id));
		}
		c.length && e.hooks.edgesChange.trigger(c), o.length && e.hooks.nodesChange.trigger(o);
	}, j = (t) => {
		let n = t instanceof Function ? t(e.edges) : t, r = Array.isArray(n) ? n : [n], i = [];
		for (let e of r) {
			let t = typeof e == "string" ? u(e) : e;
			t && (!rl(t.deletable) || t.deletable) && i.push(gc(typeof e == "string" ? e : e.id, t.source, t.target, t.sourceHandle, t.targetHandle));
		}
		e.hooks.edgesChange.trigger(i);
	}, M = (t, r, i = !0) => {
		let a = u(t.id);
		if (!a) return !1;
		let o = e.edges.indexOf(a), s = al(t, r, a, i, e.hooks.error.trigger);
		if (s) {
			let [t] = fl([s], e.isValidConnection, l, u, e.hooks.error.trigger, e.defaultEdgeOptions, e.nodes, e.edges);
			return e.edges = e.edges.map((e, n) => n === o ? t : e), cl(e.connectionLookup, n.value, [t]), t;
		}
		return !1;
	}, N = (e, t, n = { replace: !1 }) => {
		let r = u(e);
		if (!r) return;
		let i = typeof t == "function" ? t(r) : t;
		r.data = n.replace ? i : {
			...r.data,
			...i
		};
	}, P = (t) => uc(t, e.nodes), F = (t) => {
		let r = uc(t, e.edges);
		return cl(e.connectionLookup, n.value, r), r;
	}, I = (t, n, r = { replace: !1 }) => {
		let i = l(t);
		if (!i) return;
		let a = typeof n == "function" ? n(i) : n;
		r.replace ? e.nodes.splice(e.nodes.indexOf(i), 1, a) : Object.assign(i, a);
	}, L = (e, t, n = { replace: !1 }) => {
		let r = l(e);
		if (!r) return;
		let i = typeof t == "function" ? t(r) : t;
		r.data = n.replace ? i : {
			...r.data,
			...i
		};
	}, R = (t, n, r = !1) => {
		r ? e.connectionClickStartHandle = t : e.connectionStartHandle = t, e.connectionEndHandle = null, e.connectionStatus = null, n && (e.connectionPosition = n);
	}, z = (t, n = null, r = null) => {
		e.connectionStartHandle && (e.connectionPosition = t, e.connectionEndHandle = n, e.connectionStatus = r);
	}, te = (t, n) => {
		e.connectionPosition = {
			x: NaN,
			y: NaN
		}, e.connectionEndHandle = null, e.connectionStatus = null, n ? e.connectionClickStartHandle = null : e.connectionStartHandle = null;
	}, B = (e) => {
		let t = Ps(e), n = t ? null : Ms(e) ? e : l(e.id);
		return !t && !n ? [
			null,
			null,
			t
		] : [
			t ? e : Cs(n),
			n,
			t
		];
	}, V = (t, n = !0, r = e.nodes) => {
		let [i, a, o] = B(t);
		if (!i) return [];
		let s = [];
		for (let t of r || e.nodes) {
			if (!o && (t.id === a.id || !t.computedPosition)) continue;
			let e = Cs(t), r = ws(e, i);
			(n && r > 0 || r >= e.width * e.height || r >= Number(i.width) * Number(i.height)) && s.push(t);
		}
		return s;
	}, H = (e, t, n = !0) => {
		let [r] = B(e);
		if (!r) return !1;
		let i = ws(r, t);
		return n && i > 0 || i >= Number(r.width) * Number(r.height);
	}, U = (t) => {
		let { viewport: n, dimensions: r, d3Zoom: i, d3Selection: a, translateExtent: o } = e;
		if (!i || !a || !t.x && !t.y) return !1;
		let s = Jo.translate(n.x + t.x, n.y + t.y).scale(n.zoom), c = [[0, 0], [r.width, r.height]], l = i.constrain()(s, c, o), u = e.viewport.x !== l.x || e.viewport.y !== l.y || e.viewport.zoom !== l.k;
		return i.transform(a, l), u;
	}, W = (t) => {
		let n = t instanceof Function ? t(e) : t, r = [
			"d3Zoom",
			"d3Selection",
			"d3ZoomHandler",
			"viewportRef",
			"vueFlowRef",
			"dimensions",
			"hooks"
		];
		rl(n.defaultEdgeOptions) && (e.defaultEdgeOptions = n.defaultEdgeOptions);
		let i = n.modelValue || n.nodes || n.edges ? [] : void 0;
		i && (n.modelValue && i.push(...n.modelValue), n.nodes && i.push(...n.nodes), n.edges && i.push(...n.edges), D(i));
		let a = () => {
			rl(n.maxZoom) && x(n.maxZoom), rl(n.minZoom) && b(n.minZoom), rl(n.translateExtent) && S(n.translateExtent);
		};
		for (let t of Object.keys(n)) {
			let i = t, a = n[i];
			![...Ul, ...r].includes(i) && rl(a) && (e[i] = a);
		}
		at(() => e.d3Zoom).not.toBeNull().then(a), e.initialized ||= !0;
	};
	return {
		updateNodePositions: d,
		updateNodeDimensions: f,
		setElements: D,
		setNodes: T,
		setEdges: E,
		addNodes: O,
		addEdges: k,
		removeNodes: A,
		removeEdges: j,
		findNode: l,
		findEdge: u,
		updateEdge: M,
		updateEdgeData: N,
		updateNode: I,
		updateNodeData: L,
		applyEdgeChanges: F,
		applyNodeChanges: P,
		addSelectedElements: g,
		addSelectedNodes: m,
		addSelectedEdges: h,
		setMinZoom: b,
		setMaxZoom: x,
		setTranslateExtent: S,
		setNodeExtent: C,
		setPaneClickDistance: w,
		removeSelectedElements: y,
		removeSelectedNodes: _,
		removeSelectedEdges: v,
		startConnection: R,
		updateConnection: z,
		endConnection: te,
		setInteractive: ee,
		setState: W,
		getIntersectingNodes: V,
		getIncomers: a,
		getOutgoers: o,
		getConnectedEdges: s,
		getHandleConnections: c,
		isNodeIntersecting: H,
		panBy: U,
		fitView: (e) => r.value.fitView(e),
		zoomIn: (e) => r.value.zoomIn(e),
		zoomOut: (e) => r.value.zoomOut(e),
		zoomTo: (e, t) => r.value.zoomTo(e, t),
		setViewport: (e, t) => r.value.setViewport(e, t),
		setTransform: (e, t) => r.value.setTransform(e, t),
		getViewport: () => r.value.getViewport(),
		getTransform: () => r.value.getTransform(),
		setCenter: (e, t, n) => r.value.setCenter(e, t, n),
		fitBounds: (e, t) => r.value.fitBounds(e, t),
		project: (e) => r.value.project(e),
		screenToFlowCoordinate: (e) => r.value.screenToFlowCoordinate(e),
		flowToScreenCoordinate: (e) => r.value.flowToScreenCoordinate(e),
		toObject: () => {
			let t = [], n = [];
			for (let n of e.nodes) {
				let { computedPosition: e, handleBounds: r, selected: i, dimensions: a, isParent: o, resizing: s, dragging: c, events: l, ...u } = n;
				t.push(u);
			}
			for (let t of e.edges) {
				let { selected: e, sourceNode: r, targetNode: i, events: a, ...o } = t;
				n.push(o);
			}
			return JSON.parse(JSON.stringify({
				nodes: t,
				edges: n,
				position: [e.viewport.x, e.viewport.y],
				zoom: e.viewport.zoom,
				viewport: e.viewport
			}));
		},
		fromObject: (t) => new Promise((n) => {
			let { nodes: i, edges: a, position: o, zoom: s, viewport: c } = t;
			i && T(i), a && E(a);
			let [l, u] = c?.x && c?.y ? [c.x, c.y] : o ?? [null, null];
			if (l && u) {
				let t = c?.zoom || s || e.viewport.zoom;
				return at(() => r.value.viewportInitialized).toBe(!0).then(() => {
					r.value.setViewport({
						x: l,
						y: u,
						zoom: t
					}).then(() => {
						n(!0);
					});
				});
			}
			n(!0);
		}),
		updateNodeInternals: i,
		viewportHelper: r,
		$reset: () => {
			let t = Hl();
			if (e.edges = [], e.nodes = [], e.d3Zoom && e.d3Selection) {
				let n = Jo.translate(t.defaultViewport.x ?? 0, t.defaultViewport.y ?? 0).scale(Es(t.defaultViewport.zoom ?? 1, t.minZoom, t.maxZoom)), r = e.viewportRef.getBoundingClientRect(), i = [[0, 0], [r.width, r.height]], a = e.d3Zoom.constrain()(n, i, t.translateExtent);
				e.d3Zoom.transform(e.d3Selection, a);
			}
			W(t);
		},
		$destroy: () => {}
	};
}
var Gl = [
	"data-id",
	"data-handleid",
	"data-nodeid",
	"data-handlepos"
], Kl = /* @__PURE__ */ M({
	name: "Handle",
	compatConfig: { MODE: 3 },
	props: {
		id: { default: null },
		type: {},
		position: { default: () => Z.Top },
		isValidConnection: { type: Function },
		connectable: {
			type: [
				Boolean,
				Number,
				String,
				Function
			],
			default: void 0
		},
		connectableStart: {
			type: Boolean,
			default: !0
		},
		connectableEnd: {
			type: Boolean,
			default: !0
		}
	},
	setup(e, { expose: t }) {
		let r = m(e, [
			"position",
			"connectable",
			"connectableStart",
			"connectableEnd",
			"id"
		]), i = G(() => r.type ?? "source"), a = G(() => r.isValidConnection ?? null), { id: o, connectionStartHandle: s, connectionClickStartHandle: c, connectionEndHandle: l, vueFlowRef: u, nodesConnectable: d, noDragClassName: f, noPanClassName: h } = $(), { id: g, node: _, nodeEl: v, connectedEdges: y } = Dl(), b = W(), x = G(() => e.connectableStart === void 0 || e.connectableStart), C = G(() => e.connectableEnd === void 0 || e.connectableEnd), ee = G(() => s.value?.nodeId === g && s.value?.id === e.id && s.value?.type === i.value || l.value?.nodeId === g && l.value?.id === e.id && l.value?.type === i.value), T = G(() => c.value?.nodeId === g && c.value?.id === e.id && c.value?.type === i.value), { handlePointerDown: E, handleClick: O } = Tl({
			nodeId: g,
			handleId: e.id,
			isValidConnection: a,
			type: i
		}), k = D(() => typeof e.connectable == "string" && e.connectable === "single" ? !y.value.some((t) => {
			let n = t[`${i.value}Handle`];
			return t[i.value] === g ? !n || n === e.id : !1;
		}) : typeof e.connectable == "number" ? y.value.filter((t) => {
			let n = t[`${i.value}Handle`];
			return t[i.value] === g ? !n || n === e.id : !1;
		}).length < e.connectable : typeof e.connectable == "function" ? e.connectable(_, y.value) : rl(e.connectable) ? e.connectable : d.value);
		w(() => {
			if (!_.dimensions.width || !_.dimensions.height) return;
			let t = _.handleBounds[i.value]?.find((t) => t.id === e.id);
			if (!u.value || t) return;
			let n = u.value.querySelector(".vue-flow__transformationpane");
			if (!v.value || !b.value || !n || !e.id) return;
			let r = v.value.getBoundingClientRect(), a = b.value.getBoundingClientRect(), o = window.getComputedStyle(n), { m22: s } = new window.DOMMatrixReadOnly(o.transform), c = {
				id: e.id,
				position: e.position,
				x: (a.left - r.left) / s,
				y: (a.top - r.top) / s,
				type: i.value,
				nodeId: g,
				...Ts(b.value)
			};
			_.handleBounds[i.value] = [..._.handleBounds[i.value] ?? [], c];
		});
		function A(e) {
			let t = Fc(e);
			k.value && x.value && (t && e.button === 0 || !t) && E(e);
		}
		function j(e) {
			g && (c.value || x.value) && k.value && O(e);
		}
		return t({
			handleClick: O,
			handlePointerDown: E,
			onClick: j,
			onPointerDown: A
		}), (t, r) => (N(), S("div", {
			ref_key: "handle",
			ref: b,
			"data-id": `${p(o)}-${p(g)}-${e.id}-${i.value}`,
			"data-handleid": e.id,
			"data-nodeid": p(g),
			"data-handlepos": t.position,
			class: n(["vue-flow__handle", [
				`vue-flow__handle-${t.position}`,
				`vue-flow__handle-${e.id}`,
				p(f),
				p(h),
				i.value,
				{
					connectable: k.value,
					connecting: T.value,
					connectablestart: x.value,
					connectableend: C.value,
					connectionindicator: k.value && (x.value && !ee.value || C.value && ee.value)
				}
			]]),
			onMousedown: A,
			onTouchstartPassive: A,
			onClick: j
		}, [q(t.$slots, "default", { id: t.id })], 42, Gl));
	}
}), ql = function({ sourcePosition: e = Z.Bottom, targetPosition: t = Z.Top, label: n, connectable: i = !0, isValidTargetPos: a, isValidSourcePos: o, data: s }) {
	let c = s.label ?? n;
	return [
		r(Kl, {
			type: "target",
			position: t,
			connectable: i,
			isValidConnection: a
		}),
		typeof c != "string" && c ? r(c) : r(I, [c]),
		r(Kl, {
			type: "source",
			position: e,
			connectable: i,
			isValidConnection: o
		})
	];
};
ql.props = [
	"sourcePosition",
	"targetPosition",
	"label",
	"isValidTargetPos",
	"isValidSourcePos",
	"connectable",
	"data"
], ql.inheritAttrs = !1, ql.compatConfig = { MODE: 3 };
var Jl = ql, Yl = function({ targetPosition: e = Z.Top, label: t, connectable: n = !0, isValidTargetPos: i, data: a }) {
	let o = a.label ?? t;
	return [r(Kl, {
		type: "target",
		position: e,
		connectable: n,
		isValidConnection: i
	}), typeof o != "string" && o ? r(o) : r(I, [o])];
};
Yl.props = [
	"targetPosition",
	"label",
	"isValidTargetPos",
	"connectable",
	"data"
], Yl.inheritAttrs = !1, Yl.compatConfig = { MODE: 3 };
var Xl = Yl, Zl = function({ sourcePosition: e = Z.Bottom, label: t, connectable: n = !0, isValidSourcePos: i, data: a }) {
	let o = a.label ?? t;
	return [typeof o != "string" && o ? r(o) : r(I, [o]), r(Kl, {
		type: "source",
		position: e,
		connectable: n,
		isValidConnection: i
	})];
};
Zl.props = [
	"sourcePosition",
	"label",
	"isValidSourcePos",
	"connectable",
	"data"
], Zl.inheritAttrs = !1, Zl.compatConfig = { MODE: 3 };
var Ql = Zl, $l = ["transform"], eu = [
	"width",
	"height",
	"x",
	"y",
	"rx",
	"ry"
], tu = ["y"], nu = /* @__PURE__ */ M({
	name: "EdgeText",
	compatConfig: { MODE: 3 },
	props: {
		x: {},
		y: {},
		label: {},
		labelStyle: { default: () => ({}) },
		labelShowBg: {
			type: Boolean,
			default: !0
		},
		labelBgStyle: { default: () => ({}) },
		labelBgPadding: { default: () => [2, 4] },
		labelBgBorderRadius: { default: 2 }
	},
	setup(e) {
		let t = W({
			x: 0,
			y: 0,
			width: 0,
			height: 0
		}), n = W(null), r = D(() => `translate(${e.x - t.value.width / 2} ${e.y - t.value.height / 2})`);
		w(i), c([
			() => e.x,
			() => e.y,
			n,
			() => e.label
		], i);
		function i() {
			if (!n.value) return;
			let e = n.value.getBBox();
			(e.width !== t.value.width || e.height !== t.value.height) && (t.value = e);
		}
		return (e, i) => (N(), S("g", {
			transform: r.value,
			class: "vue-flow__edge-textwrapper"
		}, [e.labelShowBg ? (N(), S("rect", {
			key: 0,
			class: "vue-flow__edge-textbg",
			width: `${t.value.width + 2 * e.labelBgPadding[0]}px`,
			height: `${t.value.height + 2 * e.labelBgPadding[1]}px`,
			x: -e.labelBgPadding[0],
			y: -e.labelBgPadding[1],
			style: F(e.labelBgStyle),
			rx: e.labelBgBorderRadius,
			ry: e.labelBgBorderRadius
		}, null, 12, eu)) : J("", !0), y("text", ee(e.$attrs, {
			ref_key: "el",
			ref: n,
			class: "vue-flow__edge-text",
			y: t.value.height / 2,
			dy: "0.3em",
			style: e.labelStyle
		}), [q(e.$slots, "default", {}, () => [typeof e.label == "string" ? (N(), S(I, { key: 1 }, [a(z(e.label), 1)], 64)) : (N(), U(ne(e.label), { key: 0 }))])], 16, tu)], 8, $l));
	}
}), ru = [
	"id",
	"d",
	"marker-end",
	"marker-start"
], iu = ["d", "stroke-width"], au = /* @__PURE__ */ M({
	name: "BaseEdge",
	inheritAttrs: !1,
	compatConfig: { MODE: 3 },
	props: {
		id: {},
		labelX: {},
		labelY: {},
		path: {},
		label: {},
		markerStart: {},
		markerEnd: {},
		interactionWidth: { default: 20 },
		labelStyle: {},
		labelShowBg: { type: Boolean },
		labelBgStyle: {},
		labelBgPadding: {},
		labelBgBorderRadius: {}
	},
	setup(e, { expose: t }) {
		let n = W(null), r = W(null), i = W(null), a = f();
		return t({
			pathEl: n,
			interactionEl: r,
			labelEl: i
		}), (e, t) => (N(), S(I, null, [
			y("path", ee(p(a), {
				id: e.id,
				ref_key: "pathEl",
				ref: n,
				d: e.path,
				class: "vue-flow__edge-path",
				"marker-end": e.markerEnd,
				"marker-start": e.markerStart
			}), null, 16, ru),
			e.interactionWidth ? (N(), S("path", {
				key: 0,
				ref_key: "interactionEl",
				ref: r,
				fill: "none",
				d: e.path,
				"stroke-width": e.interactionWidth,
				"stroke-opacity": 0,
				class: "vue-flow__edge-interaction"
			}, null, 8, iu)) : J("", !0),
			e.label && e.labelX && e.labelY ? (N(), U(nu, {
				key: 1,
				ref_key: "labelEl",
				ref: i,
				x: e.labelX,
				y: e.labelY,
				label: e.label,
				"label-show-bg": e.labelShowBg,
				"label-bg-style": e.labelBgStyle,
				"label-bg-padding": e.labelBgPadding,
				"label-bg-border-radius": e.labelBgBorderRadius,
				"label-style": e.labelStyle
			}, null, 8, [
				"x",
				"y",
				"label",
				"label-show-bg",
				"label-bg-style",
				"label-bg-padding",
				"label-bg-border-radius",
				"label-style"
			])) : J("", !0)
		], 64));
	}
});
function ou({ sourceX: e, sourceY: t, targetX: n, targetY: r }) {
	let i = Math.abs(n - e) / 2, a = n < e ? n + i : n - i, o = Math.abs(r - t) / 2;
	return [
		a,
		r < t ? r + o : r - o,
		i,
		o
	];
}
function su({ sourceX: e, sourceY: t, targetX: n, targetY: r, sourceControlX: i, sourceControlY: a, targetControlX: o, targetControlY: s }) {
	let c = e * .125 + i * .375 + o * .375 + n * .125, l = t * .125 + a * .375 + s * .375 + r * .125;
	return [
		c,
		l,
		Math.abs(c - e),
		Math.abs(l - t)
	];
}
function cu(e, t) {
	return e >= 0 ? .5 * e : t * 25 * Math.sqrt(-e);
}
function lu({ pos: e, x1: t, y1: n, x2: r, y2: i, c: a }) {
	let o, s;
	switch (e) {
		case Z.Left:
			o = t - cu(t - r, a), s = n;
			break;
		case Z.Right:
			o = t + cu(r - t, a), s = n;
			break;
		case Z.Top:
			o = t, s = n - cu(n - i, a);
			break;
		case Z.Bottom: o = t, s = n + cu(i - n, a);
	}
	return [o, s];
}
function uu(e) {
	let { sourceX: t, sourceY: n, sourcePosition: r = Z.Bottom, targetX: i, targetY: a, targetPosition: o = Z.Top, curvature: s = .25 } = e, [c, l] = lu({
		pos: r,
		x1: t,
		y1: n,
		x2: i,
		y2: a,
		c: s
	}), [u, d] = lu({
		pos: o,
		x1: i,
		y1: a,
		x2: t,
		y2: n,
		c: s
	}), [f, p, m, h] = su({
		sourceX: t,
		sourceY: n,
		targetX: i,
		targetY: a,
		sourceControlX: c,
		sourceControlY: l,
		targetControlX: u,
		targetControlY: d
	});
	return [
		`M${t},${n} C${c},${l} ${u},${d} ${i},${a}`,
		f,
		p,
		m,
		h
	];
}
function du({ pos: e, x1: t, y1: n, x2: r, y2: i }) {
	let a, o;
	switch (e) {
		case Z.Left:
		case Z.Right:
			a = .5 * (t + r), o = n;
			break;
		case Z.Top:
		case Z.Bottom: a = t, o = .5 * (n + i);
	}
	return [a, o];
}
function fu(e) {
	let { sourceX: t, sourceY: n, sourcePosition: r = Z.Bottom, targetX: i, targetY: a, targetPosition: o = Z.Top } = e, [s, c] = du({
		pos: r,
		x1: t,
		y1: n,
		x2: i,
		y2: a
	}), [l, u] = du({
		pos: o,
		x1: i,
		y1: a,
		x2: t,
		y2: n
	}), [d, f, p, m] = su({
		sourceX: t,
		sourceY: n,
		targetX: i,
		targetY: a,
		sourceControlX: s,
		sourceControlY: c,
		targetControlX: l,
		targetControlY: u
	});
	return [
		`M${t},${n} C${s},${c} ${l},${u} ${i},${a}`,
		d,
		f,
		p,
		m
	];
}
var pu = {
	[Z.Left]: {
		x: -1,
		y: 0
	},
	[Z.Right]: {
		x: 1,
		y: 0
	},
	[Z.Top]: {
		x: 0,
		y: -1
	},
	[Z.Bottom]: {
		x: 0,
		y: 1
	}
};
function mu({ source: e, sourcePosition: t = Z.Bottom, target: n }) {
	return t === Z.Left || t === Z.Right ? e.x < n.x ? {
		x: 1,
		y: 0
	} : {
		x: -1,
		y: 0
	} : e.y < n.y ? {
		x: 0,
		y: 1
	} : {
		x: 0,
		y: -1
	};
}
function hu(e, t) {
	return Math.sqrt((t.x - e.x) ** 2 + (t.y - e.y) ** 2);
}
function gu({ source: e, sourcePosition: t = Z.Bottom, target: n, targetPosition: r = Z.Top, center: i, offset: a }) {
	let o = pu[t], s = pu[r], c = {
		x: e.x + o.x * a,
		y: e.y + o.y * a
	}, l = {
		x: n.x + s.x * a,
		y: n.y + s.y * a
	}, u = mu({
		source: c,
		sourcePosition: t,
		target: l
	}), d = u.x === 0 ? "y" : "x", f = u[d], p, m, h, g = {
		x: 0,
		y: 0
	}, _ = {
		x: 0,
		y: 0
	}, [v, y, b, x] = ou({
		sourceX: e.x,
		sourceY: e.y,
		targetX: n.x,
		targetY: n.y
	});
	if (o[d] * s[d] === -1) {
		m = i.x ?? v, h = i.y ?? y;
		let e = [{
			x: m,
			y: c.y
		}, {
			x: m,
			y: l.y
		}], t = [{
			x: c.x,
			y: h
		}, {
			x: l.x,
			y: h
		}];
		p = o[d] === f ? d === "x" ? e : t : d === "x" ? t : e;
	} else {
		let i = [{
			x: c.x,
			y: l.y
		}], u = [{
			x: l.x,
			y: c.y
		}];
		if (p = d === "x" ? o.x === f ? u : i : o.y === f ? i : u, t === r) {
			let t = Math.abs(e[d] - n[d]);
			if (t <= a) {
				let r = Math.min(a - 1, a - t);
				o[d] === f ? g[d] = (c[d] > e[d] ? -1 : 1) * r : _[d] = (l[d] > n[d] ? -1 : 1) * r;
			}
		}
		if (t !== r) {
			let e = d === "x" ? "y" : "x", t = o[d] === s[e], n = c[e] > l[e], r = c[e] < l[e];
			(o[d] === 1 && (!t && n || t && r) || o[d] !== 1 && (!t && r || t && n)) && (p = d === "x" ? i : u);
		}
		let v = {
			x: c.x + g.x,
			y: c.y + g.y
		}, y = {
			x: l.x + _.x,
			y: l.y + _.y
		};
		Math.max(Math.abs(v.x - p[0].x), Math.abs(y.x - p[0].x)) >= Math.max(Math.abs(v.y - p[0].y), Math.abs(y.y - p[0].y)) ? (m = (v.x + y.x) / 2, h = p[0].y) : (m = p[0].x, h = (v.y + y.y) / 2);
	}
	return [
		[
			e,
			{
				x: c.x + g.x,
				y: c.y + g.y
			},
			...p,
			{
				x: l.x + _.x,
				y: l.y + _.y
			},
			n
		],
		m,
		h,
		b,
		x
	];
}
function _u(e, t, n, r) {
	let i = Math.min(hu(e, t) / 2, hu(t, n) / 2, r), { x: a, y: o } = t;
	if (e.x === a && a === n.x || e.y === o && o === n.y) return `L${a} ${o}`;
	if (e.y === o) {
		let t = e.x < n.x ? -1 : 1, r = e.y < n.y ? 1 : -1;
		return `L ${a + i * t},${o}Q ${a},${o} ${a},${o + i * r}`;
	}
	let s = e.x < n.x ? 1 : -1;
	return `L ${a},${o + i * (e.y < n.y ? -1 : 1)}Q ${a},${o} ${a + i * s},${o}`;
}
function vu(e) {
	let { sourceX: t, sourceY: n, sourcePosition: r = Z.Bottom, targetX: i, targetY: a, targetPosition: o = Z.Top, borderRadius: s = 5, centerX: c, centerY: l, offset: u = 20 } = e, [d, f, p, m, h] = gu({
		source: {
			x: t,
			y: n
		},
		sourcePosition: r,
		target: {
			x: i,
			y: a
		},
		targetPosition: o,
		center: {
			x: c,
			y: l
		},
		offset: u
	});
	return [
		d.reduce((e, t, n) => {
			let r;
			return r = n > 0 && n < d.length - 1 ? _u(d[n - 1], t, d[n + 1], s) : `${n === 0 ? "M" : "L"}${t.x} ${t.y}`, e += r, e;
		}, ""),
		f,
		p,
		m,
		h
	];
}
function yu(e) {
	let { sourceX: t, sourceY: n, targetX: r, targetY: i } = e, [a, o, s, c] = ou({
		sourceX: t,
		sourceY: n,
		targetX: r,
		targetY: i
	});
	return [
		`M ${t},${n}L ${r},${i}`,
		a,
		o,
		s,
		c
	];
}
var bu = M({
	name: "StraightEdge",
	props: [
		"label",
		"labelStyle",
		"labelShowBg",
		"labelBgStyle",
		"labelBgPadding",
		"labelBgBorderRadius",
		"sourceY",
		"sourceX",
		"targetX",
		"targetY",
		"markerEnd",
		"markerStart",
		"interactionWidth"
	],
	compatConfig: { MODE: 3 },
	setup(e, { attrs: t }) {
		return () => {
			let [n, i, a] = yu(e);
			return r(au, {
				path: n,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), xu = M({
	name: "SmoothStepEdge",
	props: [
		"sourcePosition",
		"targetPosition",
		"label",
		"labelStyle",
		"labelShowBg",
		"labelBgStyle",
		"labelBgPadding",
		"labelBgBorderRadius",
		"sourceY",
		"sourceX",
		"targetX",
		"targetY",
		"borderRadius",
		"markerEnd",
		"markerStart",
		"interactionWidth",
		"offset"
	],
	compatConfig: { MODE: 3 },
	setup(e, { attrs: t }) {
		return () => {
			let [n, i, a] = vu({
				...e,
				sourcePosition: e.sourcePosition ?? Z.Bottom,
				targetPosition: e.targetPosition ?? Z.Top
			});
			return r(au, {
				path: n,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), Su = M({
	name: "StepEdge",
	props: [
		"sourcePosition",
		"targetPosition",
		"label",
		"labelStyle",
		"labelShowBg",
		"labelBgStyle",
		"labelBgPadding",
		"labelBgBorderRadius",
		"sourceY",
		"sourceX",
		"targetX",
		"targetY",
		"markerEnd",
		"markerStart",
		"interactionWidth"
	],
	setup(e, { attrs: t }) {
		return () => r(xu, {
			...e,
			...t,
			borderRadius: 0
		});
	}
}), Cu = M({
	name: "BezierEdge",
	props: [
		"sourcePosition",
		"targetPosition",
		"label",
		"labelStyle",
		"labelShowBg",
		"labelBgStyle",
		"labelBgPadding",
		"labelBgBorderRadius",
		"sourceY",
		"sourceX",
		"targetX",
		"targetY",
		"curvature",
		"markerEnd",
		"markerStart",
		"interactionWidth"
	],
	compatConfig: { MODE: 3 },
	setup(e, { attrs: t }) {
		return () => {
			let [n, i, a] = uu({
				...e,
				sourcePosition: e.sourcePosition ?? Z.Bottom,
				targetPosition: e.targetPosition ?? Z.Top
			});
			return r(au, {
				path: n,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), wu = M({
	name: "SimpleBezierEdge",
	props: [
		"sourcePosition",
		"targetPosition",
		"label",
		"labelStyle",
		"labelShowBg",
		"labelBgStyle",
		"labelBgPadding",
		"labelBgBorderRadius",
		"sourceY",
		"sourceX",
		"targetX",
		"targetY",
		"markerEnd",
		"markerStart",
		"interactionWidth"
	],
	compatConfig: { MODE: 3 },
	setup(e, { attrs: t }) {
		return () => {
			let [n, i, a] = fu({
				...e,
				sourcePosition: e.sourcePosition ?? Z.Bottom,
				targetPosition: e.targetPosition ?? Z.Top
			});
			return r(au, {
				path: n,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), Tu = {
	input: Ql,
	default: Jl,
	output: Xl
}, Eu = {
	default: Cu,
	straight: bu,
	step: Su,
	smoothstep: xu,
	simplebezier: wu
};
function Du(e, t, n) {
	let r = D(() => (e) => t.value.get(e)), i = D(() => (e) => n.value.get(e)), a = D(() => {
		let t = {
			...Eu,
			...e.edgeTypes
		}, n = Object.keys(t);
		for (let r of e.edges) r.type && !n.includes(r.type) && (t[r.type] = r.type);
		return t;
	}), o = D(() => {
		let t = {
			...Tu,
			...e.nodeTypes
		}, n = Object.keys(t);
		for (let r of e.nodes) r.type && !n.includes(r.type) && (t[r.type] = r.type);
		return t;
	}), s = D(() => e.onlyRenderVisibleElements ? Zs(e.nodes, {
		x: 0,
		y: 0,
		width: e.dimensions.width,
		height: e.dimensions.height
	}, e.viewport, !0) : e.nodes), c = D(() => {
		if (e.onlyRenderVisibleElements) {
			let n = [];
			for (let r of e.edges) {
				let i = t.value.get(r.source), a = t.value.get(r.target);
				kc({
					sourcePos: i.computedPosition || {
						x: 0,
						y: 0
					},
					targetPos: a.computedPosition || {
						x: 0,
						y: 0
					},
					sourceWidth: i.dimensions.width,
					sourceHeight: i.dimensions.height,
					targetWidth: a.dimensions.width,
					targetHeight: a.dimensions.height,
					width: e.dimensions.width,
					height: e.dimensions.height,
					viewport: e.viewport
				}) && n.push(r);
			}
			return n;
		}
		return e.edges;
	}), l = D(() => [...s.value, ...c.value]), u = D(() => {
		let t = [];
		for (let n of e.nodes) n.selected && t.push(n);
		return t;
	}), d = D(() => {
		let t = [];
		for (let n of e.edges) n.selected && t.push(n);
		return t;
	}), f = D(() => [...u.value, ...d.value]), p = D(() => {
		let t = [];
		for (let n of e.nodes) n.dimensions.width && n.dimensions.height && n.handleBounds !== void 0 && t.push(n);
		return t;
	});
	return {
		getNode: r,
		getEdge: i,
		getElements: l,
		getEdgeTypes: a,
		getNodeTypes: o,
		getEdges: c,
		getNodes: s,
		getSelectedElements: f,
		getSelectedNodes: u,
		getSelectedEdges: d,
		getNodesInitialized: p,
		areNodesInitialized: D(() => s.value.length > 0 && p.value.length === s.value.length)
	};
}
var Ou = class e {
	constructor() {
		this.currentId = 0, this.flows = /* @__PURE__ */ new Map();
	}
	static getInstance() {
		let t = u()?.appContext.app, n = t?.config.globalProperties.$vueFlowStorage ?? e.instance;
		return e.instance = n ?? new e(), t && (t.config.globalProperties.$vueFlowStorage = e.instance), e.instance;
	}
	set(e, t) {
		return this.flows.set(e, t);
	}
	get(e) {
		return this.flows.get(e);
	}
	remove(e) {
		return this.flows.delete(e);
	}
	create(e, t) {
		let n = Hl(), r = O(n), i = {};
		for (let [e, t] of Object.entries(r.hooks)) {
			let n = `on${e.charAt(0).toUpperCase() + e.slice(1)}`;
			i[n] = t.on;
		}
		let a = {};
		for (let [e, t] of Object.entries(r.hooks)) a[e] = t.trigger;
		let o = D(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of r.nodes) e.set(t.id, t);
			return e;
		}), s = D(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of r.edges) e.set(t.id, t);
			return e;
		}), c = Du(r, o, s), l = Wl(r, o, s);
		l.setState({
			...r,
			...t
		});
		let u = {
			...i,
			...c,
			...l,
			...rt(r),
			nodeLookup: o,
			edgeLookup: s,
			emits: a,
			id: e,
			vueFlowVersion: "1.48.2",
			$destroy: () => {
				this.remove(e);
			}
		};
		return this.set(e, u), u;
	}
	getId() {
		return `vue-flow-${this.currentId++}`;
	}
};
function $(e) {
	let t = Ou.getInstance(), n = x(), r = typeof e == "object", i = r ? e : { id: e }, a = i.id, o = a ?? n?.vueFlowId, s;
	if (n) {
		let e = l(pl, null);
		e != null && (!o || e.id === o) && (s = e);
	}
	if (s || o && (s = t.get(o)), !s || o && s.id !== o) {
		let e = a ?? t.getId(), r = t.create(e, i);
		s = r, (n ?? A(!0)).run(() => {
			c(r.applyDefault, (e, t, n) => {
				let i = (e) => {
					r.applyNodeChanges(e);
				}, a = (e) => {
					r.applyEdgeChanges(e);
				};
				e ? (r.onNodesChange(i), r.onEdgesChange(a)) : (r.hooks.value.nodesChange.off(i), r.hooks.value.edgesChange.off(a)), n(() => {
					r.hooks.value.nodesChange.off(i), r.hooks.value.edgesChange.off(a);
				});
			}, { immediate: !0 }), Ue(() => {
				if (s) {
					let e = t.get(s.id);
					e ? e.$destroy() : $c(`No store instance found for id ${s.id} in storage.`);
				}
			});
		});
	} else r && s.setState(i);
	return n && (k(pl, s), n.vueFlowId = s.id), r && u()?.type.name !== "VueFlow" && s.emits.error(new Nc(jc.USEVUEFLOW_OPTIONS)), s;
}
function ku(e) {
	let { emits: t, dimensions: n } = $(), r;
	w(() => {
		let i = () => {
			var r;
			if (!e.value || !((r = e.value).checkVisibility?.call(r) ?? !0)) return;
			let i = Ts(e.value);
			(i.width === 0 || i.height === 0) && t.error(new Nc(jc.MISSING_VIEWPORT_DIMENSIONS)), n.value = {
				width: i.width || 500,
				height: i.height || 500
			};
		};
		i(), window.addEventListener("resize", i), e.value && (r = new ResizeObserver(() => i()), r.observe(e.value)), j(() => {
			window.removeEventListener("resize", i), r && e.value && r.unobserve(e.value);
		});
	});
}
var Au = /* @__PURE__ */ M({
	name: "UserSelection",
	compatConfig: { MODE: 3 },
	props: { userSelectionRect: {} },
	setup(e) {
		return (e, t) => (N(), S("div", {
			class: "vue-flow__selection vue-flow__container",
			style: F({
				width: `${e.userSelectionRect.width}px`,
				height: `${e.userSelectionRect.height}px`,
				transform: `translate(${e.userSelectionRect.x}px, ${e.userSelectionRect.y}px)`
			})
		}, null, 4));
	}
}), ju = ["tabIndex"], Mu = /* @__PURE__ */ M({
	name: "NodesSelection",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { emits: t, viewport: r, getSelectedNodes: i, noPanClassName: a, disableKeyboardA11y: o, userSelectionActive: s } = $(), c = Al(), l = W(null), u = yl({
			el: l,
			onStart(e) {
				t.selectionDragStart(e), t.nodeDragStart(e);
			},
			onDrag(e) {
				t.selectionDrag(e), t.nodeDrag(e);
			},
			onStop(e) {
				t.selectionDragStop(e), t.nodeDragStop(e);
			}
		});
		w(() => {
			var e;
			o.value || (e = l.value) == null || e.focus({ preventScroll: !0 });
		});
		let d = D(() => Xs(i.value)), f = D(() => ({
			width: `${d.value.width}px`,
			height: `${d.value.height}px`,
			top: `${d.value.y}px`,
			left: `${d.value.x}px`
		}));
		function m(e) {
			t.selectionContextMenu({
				event: e,
				nodes: i.value
			});
		}
		function h(e) {
			o.value || Ss[e.key] && (e.preventDefault(), c({
				x: Ss[e.key].x,
				y: Ss[e.key].y
			}, e.shiftKey));
		}
		return (e, t) => !p(s) && d.value.width && d.value.height ? (N(), S("div", {
			key: 0,
			class: n(["vue-flow__nodesselection vue-flow__container", p(a)]),
			style: F({ transform: `translate(${p(r).x}px,${p(r).y}px) scale(${p(r).zoom})` })
		}, [y("div", {
			ref_key: "el",
			ref: l,
			class: n([{ dragging: p(u) }, "vue-flow__nodesselection-rect"]),
			style: F(f.value),
			tabIndex: p(o) ? void 0 : -1,
			onContextmenu: m,
			onKeydown: h
		}, null, 46, ju)], 6)) : J("", !0);
	}
});
function Nu(e, t) {
	return {
		x: e.clientX - t.left,
		y: e.clientY - t.top
	};
}
var Pu = /* @__PURE__ */ M({
	name: "Pane",
	compatConfig: { MODE: 3 },
	props: {
		isSelecting: { type: Boolean },
		selectionKeyPressed: { type: Boolean }
	},
	setup(e) {
		let { vueFlowRef: t, nodes: r, viewport: i, emits: a, userSelectionActive: o, removeSelectedElements: s, userSelectionRect: l, elementsSelectable: u, nodesSelectionActive: d, getSelectedEdges: f, getSelectedNodes: m, removeNodes: h, removeEdges: g, selectionMode: _, deleteKeyCode: v, multiSelectionKeyCode: y, multiSelectionActive: b, edgeLookup: x, nodeLookup: C, connectionLookup: w, defaultEdgeOptions: ee, connectionStartHandle: T, panOnDrag: E } = $(), D = K(null), O = K(/* @__PURE__ */ new Set()), k = K(/* @__PURE__ */ new Set()), A = K(null), j = G(() => u.value && (e.isSelecting || o.value)), M = G(() => T.value !== null), P = !1, F = !1, I = _s(v, { actInsideInputWithModifier: !1 }), L = _s(y);
		c(I, (e) => {
			e && (h(m.value), g(f.value), d.value = !1);
		}), c(L, (e) => {
			b.value = e;
		});
		function R(e, t) {
			return (n) => {
				n.target === t && e?.(n);
			};
		}
		function z(e) {
			if (P || M.value) {
				P = !1;
				return;
			}
			a.paneClick(e), s(), d.value = !1;
		}
		function te(e) {
			if (Array.isArray(E.value) && E.value?.includes(2)) {
				e.preventDefault();
				return;
			}
			a.paneContextMenu(e);
		}
		function B(e) {
			a.paneScroll(e);
		}
		function V(n) {
			var r, i;
			if (A.value = t.value?.getBoundingClientRect() ?? null, !u.value || !e.isSelecting || n.button !== 0 || n.target !== D.value || !A.value) return;
			(i = (r = n.target)?.setPointerCapture) == null || i.call(r, n.pointerId);
			let { x: o, y: c } = Nu(n, A.value);
			F = !0, P = !1, s(), O.value = /* @__PURE__ */ new Set(), k.value = /* @__PURE__ */ new Set(), l.value = {
				width: 0,
				height: 0,
				startX: o,
				startY: c,
				x: o,
				y: c
			}, a.selectionStart(n);
		}
		function H(e) {
			if (!A.value || !l.value) return;
			P = !0;
			let { x: t, y: n } = Lc(e, A.value), { startX: s = 0, startY: c = 0 } = l.value, u = {
				startX: s,
				startY: c,
				x: t < s ? t : s,
				y: n < c ? n : c,
				width: Math.abs(t - s),
				height: Math.abs(n - c)
			}, f = O.value, p = k.value;
			O.value = new Set(Zs(r.value, u, i.value, _.value === is.Partial, !0).map((e) => e.id)), k.value = /* @__PURE__ */ new Set();
			let m = ee.value?.selectable ?? !0;
			for (let e of O.value) {
				let t = w.value.get(e);
				if (t) for (let { edgeId: e } of t.values()) {
					let t = x.value.get(e);
					t && (t.selectable ?? m) && k.value.add(e);
				}
			}
			if (!dl(f, O.value)) {
				let e = _c(C.value, O.value, !0);
				a.nodesChange(e);
			}
			if (!dl(p, k.value)) {
				let e = _c(x.value, k.value);
				a.edgesChange(e);
			}
			l.value = u, o.value = !0, d.value = !1;
		}
		function W(t) {
			var n;
			t.button === 0 && F && ((n = t.target) == null || n.releasePointerCapture(t.pointerId), !o.value && l.value && t.target === D.value && z(t), o.value = !1, l.value = null, d.value = O.value.size > 0, a.selectionEnd(t), e.selectionKeyPressed && (P = !1), F = !1);
		}
		return (e, t) => (N(), S("div", {
			ref_key: "container",
			ref: D,
			class: n(["vue-flow__pane vue-flow__container", { selection: e.isSelecting }]),
			onClick: t[0] ||= (e) => j.value ? void 0 : R(z, D.value)(e),
			onContextmenu: t[1] ||= (e) => R(te, D.value)(e),
			onWheelPassive: t[2] ||= (e) => R(B, D.value)(e),
			onPointerenter: t[3] ||= (e) => j.value ? void 0 : p(a).paneMouseEnter(e),
			onPointerdown: t[4] ||= (e) => j.value ? V(e) : p(a).paneMouseMove(e),
			onPointermove: t[5] ||= (e) => j.value ? H(e) : p(a).paneMouseMove(e),
			onPointerup: t[6] ||= (e) => j.value ? W(e) : void 0,
			onPointerleave: t[7] ||= (e) => p(a).paneMouseLeave(e)
		}, [
			q(e.$slots, "default"),
			p(o) && p(l) ? (N(), U(Au, {
				key: 0,
				"user-selection-rect": p(l)
			}, null, 8, ["user-selection-rect"])) : J("", !0),
			p(d) && p(m).length ? (N(), U(Mu, { key: 1 })) : J("", !0)
		], 34));
	}
}), Fu = /* @__PURE__ */ M({
	name: "Transform",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { viewport: t, fitViewOnInit: n, fitViewOnInitDone: r } = $(), i = D(() => n.value ? !r.value : !1), a = D(() => `translate(${t.value.x}px,${t.value.y}px) scale(${t.value.zoom})`);
		return (e, t) => (N(), S("div", {
			class: "vue-flow__transformationpane vue-flow__container",
			style: F({
				transform: a.value,
				opacity: i.value ? 0 : void 0
			})
		}, [q(e.$slots, "default")], 4));
	}
}), Iu = /* @__PURE__ */ M({
	name: "Viewport",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { minZoom: t, maxZoom: r, defaultViewport: a, translateExtent: o, zoomActivationKeyCode: s, selectionKeyCode: l, panActivationKeyCode: u, panOnScroll: d, panOnScrollMode: f, panOnScrollSpeed: m, panOnDrag: h, zoomOnDoubleClick: g, zoomOnPinch: _, zoomOnScroll: v, preventScrolling: y, noWheelClassName: b, noPanClassName: x, emits: C, connectionStartHandle: ee, userSelectionActive: T, paneDragging: E, d3Zoom: D, d3Selection: O, d3ZoomHandler: k, viewport: A, viewportRef: j, paneClickDistance: M } = $();
		ku(j);
		let P = K(!1), F = K(!1), I = null, L = !1, z = 0, te = {
			x: 0,
			y: 0,
			zoom: 0
		}, B = _s(u), V = _s(l), H = _s(s), U = G(() => (!V.value || V.value && l.value === !0) && (B.value || h.value)), W = G(() => B.value || d.value), ne = G(() => l.value === !0 && U.value !== !0), J = G(() => V.value && l.value !== !0 || T.value || ne.value), re = G(() => ee.value !== null);
		w(() => {
			if (!j.value) {
				$c("Viewport element is missing");
				return;
			}
			let e = j.value, n = e.getBoundingClientRect(), i = rs().clickDistance(M.value).scaleExtent([t.value, r.value]).translateExtent(o.value), s = yr(e).call(i), u = s.on("wheel.zoom"), p = Jo.translate(a.value.x ?? 0, a.value.y ?? 0).scale(Es(a.value.zoom ?? 1, t.value, r.value)), S = [[0, 0], [n.width, n.height]], w = i.constrain()(p, S, o.value);
			i.transform(s, w), i.wheelDelta(oc), D.value = i, O.value = s, k.value = u, A.value = {
				x: w.x,
				y: w.y,
				zoom: w.k
			}, i.on("start", (e) => {
				if (!e.sourceEvent) return null;
				z = e.sourceEvent.button, P.value = !0;
				let t = X(e.transform);
				e.sourceEvent?.type === "mousedown" && (E.value = !0), te = t, C.viewportChangeStart(t), C.moveStart({
					event: e,
					flowTransform: t
				});
			}), i.on("end", (e) => {
				if (!e.sourceEvent) return null;
				if (P.value = !1, E.value = !1, Y(U.value, z ?? 0) && !L && C.paneContextMenu(e.sourceEvent), L = !1, ie(te, e.transform)) {
					let t = X(e.transform);
					te = t, C.viewportChangeEnd(t), C.moveEnd({
						event: e,
						flowTransform: t
					});
				}
			}), i.filter((e) => {
				let t = H.value || v.value, n = _.value && e.ctrlKey, r = e.button, i = e.type === "wheel";
				if (r === 1 && e.type === "mousedown" && (ae(e, "vue-flow__node") || ae(e, "vue-flow__edge"))) return !0;
				if (!U.value && !t && !W.value && !g.value && !_.value || T.value || re.value && !i || !g.value && e.type === "dblclick" || ae(e, b.value) && i || ae(e, x.value) && (!i || W.value && i && !H.value) || !_.value && e.ctrlKey && i || !t && !W.value && !n && i) return !1;
				if (!_ && e.type === "touchstart" && e.touches?.length > 1) return e.preventDefault(), !1;
				if (!U.value && (e.type === "mousedown" || e.type === "touchstart") || ne.value && Array.isArray(h.value) && h.value.includes(0) && r === 0 || Array.isArray(h.value) && !h.value.includes(r) && (e.type === "mousedown" || e.type === "touchstart")) return !1;
				let a = Array.isArray(h.value) && h.value.includes(r) || l.value === !0 && Array.isArray(h.value) && !h.value.includes(0) || !r || r <= 1;
				return (!e.ctrlKey || B.value || i) && a;
			}), c([T, U], () => {
				T.value && !P.value ? i.on("zoom", null) : T.value || i.on("zoom", (e) => {
					A.value = {
						x: e.transform.x,
						y: e.transform.y,
						zoom: e.transform.k
					};
					let t = X(e.transform);
					L = Y(U.value, z ?? 0), C.viewportChange(t), C.move({
						event: e,
						flowTransform: t
					});
				});
			}, { immediate: !0 }), c([
				T,
				W,
				f,
				H,
				_,
				y,
				b
			], () => {
				W.value && !H.value && !T.value ? s.on("wheel.zoom", (e) => {
					if (ae(e, b.value)) return !1;
					let t = H.value || v.value, n = _.value && e.ctrlKey;
					if (!(!y.value || W.value || t || n)) return !1;
					e.preventDefault(), e.stopImmediatePropagation();
					let r = s.property("__zoom").k || 1, a = Rc();
					if (!B.value && e.ctrlKey && _.value && a) {
						let t = xr(e), n = r * 2 ** oc(e);
						i.scaleTo(s, n, t, e);
						return;
					}
					let o = e.deltaMode === 1 ? 20 : 1, c = f.value === cs.Vertical ? 0 : e.deltaX * o, l = f.value === cs.Horizontal ? 0 : e.deltaY * o;
					!a && e.shiftKey && f.value !== cs.Vertical && !c && l && (c = l, l = 0), i.translateBy(s, -(c / r) * m.value, -(l / r) * m.value);
					let u = X(s.property("__zoom"));
					I && clearTimeout(I), F.value ? (C.move({
						event: e,
						flowTransform: u
					}), C.viewportChange(u), I = setTimeout(() => {
						C.moveEnd({
							event: e,
							flowTransform: u
						}), C.viewportChangeEnd(u), F.value = !1;
					}, 150)) : (F.value = !0, C.moveStart({
						event: e,
						flowTransform: u
					}), C.viewportChangeStart(u));
				}, { passive: !1 }) : u !== void 0 && s.on("wheel.zoom", function(e, t) {
					let n = !y.value && e.type === "wheel" && !e.ctrlKey, r = H.value || v.value, i = _.value && e.ctrlKey;
					if (!r && !d.value && !i && e.type === "wheel" || n || ae(e, b.value)) return null;
					e.preventDefault(), u.call(this, e, t);
				}, { passive: !1 });
			}, { immediate: !0 });
		});
		function Y(e, t) {
			return t === 2 && Array.isArray(e) && e.includes(2);
		}
		function ie(e, t) {
			return e.x !== t.x && !Number.isNaN(t.x) || e.y !== t.y && !Number.isNaN(t.y) || e.zoom !== t.k && !Number.isNaN(t.k);
		}
		function X(e) {
			return {
				x: e.x,
				y: e.y,
				zoom: e.k
			};
		}
		function ae(e, t) {
			return e.target.closest(`.${t}`);
		}
		return (e, t) => (N(), S("div", {
			ref_key: "viewportRef",
			ref: j,
			class: "vue-flow__viewport vue-flow__container"
		}, [i(Pu, {
			"is-selecting": J.value,
			"selection-key-pressed": p(V),
			class: n({
				connecting: re.value,
				dragging: p(E),
				draggable: p(h) === !0 || Array.isArray(p(h)) && p(h).includes(0)
			})
		}, {
			default: R(() => [i(Fu, null, {
				default: R(() => [q(e.$slots, "default")]),
				_: 3
			})]),
			_: 3
		}, 8, [
			"is-selecting",
			"selection-key-pressed",
			"class"
		])], 512));
	}
}), Lu = ["id"], Ru = ["id"], zu = ["id"], Bu = /* @__PURE__ */ M({
	name: "A11yDescriptions",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { id: t, disableKeyboardA11y: n, ariaLiveMessage: r } = $();
		return (e, i) => (N(), S(I, null, [
			y("div", {
				id: `${p(vs)}-${p(t)}`,
				style: { display: "none" }
			}, " Press enter or space to select a node. " + z(p(n) ? "" : "You can then use the arrow keys to move the node around.") + " You can then use the arrow keys to move the node around, press delete to remove it and press escape to cancel. ", 9, Lu),
			y("div", {
				id: `${p(ys)}-${p(t)}`,
				style: { display: "none" }
			}, " Press enter or space to select an edge. You can then press delete to remove it or press escape to cancel. ", 8, Ru),
			p(n) ? J("", !0) : (N(), S("div", {
				key: 0,
				id: `${p(bs)}-${p(t)}`,
				"aria-live": "assertive",
				"aria-atomic": "true",
				style: {
					position: "absolute",
					width: "1px",
					height: "1px",
					margin: "-1px",
					border: "0",
					padding: "0",
					overflow: "hidden",
					clip: "rect(0px, 0px, 0px, 0px)",
					"clip-path": "inset(100%)"
				}
			}, z(p(r)), 9, zu))
		], 64));
	}
});
function Vu() {
	let e = $();
	c(() => e.viewportHelper.value.viewportInitialized, (t) => {
		t && setTimeout(() => {
			e.emits.init(e), e.emits.paneReady(e);
		}, 1);
	});
}
function Hu(e, t, n) {
	return n === Z.Left ? e - t : n === Z.Right ? e + t : e;
}
function Uu(e, t, n) {
	return n === Z.Top ? e - t : n === Z.Bottom ? e + t : e;
}
var Wu = function({ radius: e = 10, centerX: t = 0, centerY: n = 0, position: i = Z.Top, type: a }) {
	return r("circle", {
		class: `vue-flow__edgeupdater vue-flow__edgeupdater-${a}`,
		cx: Hu(t, e, i),
		cy: Uu(n, e, i),
		r: e,
		stroke: "transparent",
		fill: "transparent"
	});
};
Wu.props = [
	"radius",
	"centerX",
	"centerY",
	"position",
	"type"
], Wu.compatConfig = { MODE: 3 };
var Gu = Wu, Ku = M({
	name: "Edge",
	compatConfig: { MODE: 3 },
	props: ["id"],
	setup(e) {
		let { id: t, addSelectedEdges: n, connectionMode: i, edgeUpdaterRadius: a, emits: o, nodesSelectionActive: s, noPanClassName: c, getEdgeTypes: d, removeSelectedEdges: f, findEdge: p, findNode: m, isValidConnection: g, multiSelectionActive: _, disableKeyboardA11y: v, elementsSelectable: y, edgesUpdatable: b, edgesFocusable: x, hooks: S } = $(), C = D(() => p(e.id)), { emit: w, on: ee } = Sl(C.value, o), T = l(vl), E = u(), O = W(!1), A = W(!1), j = W(""), M = W(null), N = W("source"), P = W(null), F = G(() => C.value.selectable === void 0 ? y.value : C.value.selectable), I = G(() => C.value.updatable === void 0 ? b.value : C.value.updatable), L = G(() => C.value.focusable === void 0 ? x.value : C.value.focusable);
		k(gl, e.id), k(_l, P);
		let R = D(() => C.value.class instanceof Function ? C.value.class(C.value) : C.value.class), z = D(() => C.value.style instanceof Function ? C.value.style(C.value) : C.value.style), te = D(() => {
			let e = C.value.type || "default", t = T?.[`edge-${e}`];
			if (t) return t;
			let n = C.value.template ?? d.value[e];
			if (typeof n == "string" && E) {
				let t = Object.keys(E.appContext.components);
				t && t.includes(e) && (n = h(e, !1));
			}
			return n && typeof n != "string" ? n : (o.error(new Nc(jc.EDGE_TYPE_MISSING, n)), !1);
		}), { handlePointerDown: B } = Tl({
			nodeId: j,
			handleId: M,
			type: N,
			isValidConnection: g,
			edgeUpdaterType: N,
			onEdgeUpdate: U,
			onEdgeUpdateEnd: ne
		});
		return () => {
			let n = m(C.value.source), s = m(C.value.target), l = "pathOptions" in C.value ? C.value.pathOptions : {};
			if (!n && !s) return o.error(new Nc(jc.EDGE_SOURCE_TARGET_MISSING, C.value.id, C.value.source, C.value.target)), null;
			if (!n) return o.error(new Nc(jc.EDGE_SOURCE_MISSING, C.value.id, C.value.source)), null;
			if (!s) return o.error(new Nc(jc.EDGE_TARGET_MISSING, C.value.id, C.value.target)), null;
			if (!C.value || C.value.hidden || n.hidden || s.hidden) return null;
			let u;
			u = i.value === os.Strict ? n.handleBounds.source : [...n.handleBounds.source || [], ...n.handleBounds.target || []];
			let f = Oc(u, C.value.sourceHandle), p;
			p = i.value === os.Strict ? s.handleBounds.target : [...s.handleBounds.target || [], ...s.handleBounds.source || []];
			let h = Oc(p, C.value.targetHandle), g = f?.position || Z.Bottom, _ = h?.position || Z.Top, { x: v, y } = Dc(n, f, g), { x: b, y: x } = Dc(s, h, _);
			return C.value.sourceX = v, C.value.sourceY = y, C.value.targetX = b, C.value.targetY = x, r("g", {
				ref: P,
				key: e.id,
				"data-id": e.id,
				class: [
					"vue-flow__edge",
					`vue-flow__edge-${te.value === !1 ? "default" : C.value.type || "default"}`,
					c.value,
					R.value,
					{
						updating: O.value,
						selected: C.value.selected,
						animated: C.value.animated,
						inactive: !F.value && !S.value.edgeClick.hasListeners()
					}
				],
				tabIndex: L.value ? 0 : void 0,
				"aria-label": C.value.ariaLabel === null ? void 0 : C.value.ariaLabel ?? `Edge from ${C.value.source} to ${C.value.target}`,
				"aria-describedby": L.value ? `${ys}-${t}` : void 0,
				"aria-roledescription": "edge",
				role: L.value ? "group" : "img",
				...C.value.domAttributes,
				onClick: q,
				onContextmenu: J,
				onDblclick: re,
				onMouseenter: Y,
				onMousemove: ie,
				onMouseleave: X,
				onKeyDown: L.value ? se : void 0
			}, [A.value ? null : r(te.value === !1 ? d.value.default : te.value, {
				id: e.id,
				sourceNode: n,
				targetNode: s,
				source: C.value.source,
				target: C.value.target,
				type: C.value.type,
				updatable: I.value,
				selected: C.value.selected,
				animated: C.value.animated,
				label: C.value.label,
				labelStyle: C.value.labelStyle,
				labelShowBg: C.value.labelShowBg,
				labelBgStyle: C.value.labelBgStyle,
				labelBgPadding: C.value.labelBgPadding,
				labelBgBorderRadius: C.value.labelBgBorderRadius,
				data: C.value.data,
				events: {
					...C.value.events,
					...ee
				},
				style: z.value,
				markerStart: `url('#${ac(C.value.markerStart, t)}')`,
				markerEnd: `url('#${ac(C.value.markerEnd, t)}')`,
				sourcePosition: g,
				targetPosition: _,
				sourceX: v,
				sourceY: y,
				targetX: b,
				targetY: x,
				sourceHandleId: C.value.sourceHandle,
				targetHandleId: C.value.targetHandle,
				interactionWidth: C.value.interactionWidth,
				...l
			}), [I.value === "source" || I.value === !0 ? [r("g", {
				onMousedown: ae,
				onMouseenter: V,
				onMouseout: H
			}, r(Gu, {
				position: g,
				centerX: v,
				centerY: y,
				radius: a.value,
				type: "source",
				"data-type": "source"
			}))] : null, I.value === "target" || I.value === !0 ? [r("g", {
				onMousedown: oe,
				onMouseenter: V,
				onMouseout: H
			}, r(Gu, {
				position: _,
				centerX: b,
				centerY: x,
				radius: a.value,
				type: "target",
				"data-type": "target"
			}))] : null]]);
		};
		function V() {
			O.value = !0;
		}
		function H() {
			O.value = !1;
		}
		function U(e, t) {
			w.update({
				event: e,
				edge: C.value,
				connection: t
			});
		}
		function ne(e) {
			w.updateEnd({
				event: e,
				edge: C.value
			}), A.value = !1;
		}
		function K(e, t) {
			e.button === 0 && (A.value = !0, j.value = t ? C.value.target : C.value.source, M.value = (t ? C.value.targetHandle : C.value.sourceHandle) ?? null, N.value = t ? "target" : "source", w.updateStart({
				event: e,
				edge: C.value
			}), B(e));
		}
		function q(e) {
			var t;
			let r = {
				event: e,
				edge: C.value
			};
			F.value && (s.value = !1, C.value.selected && _.value ? (f([C.value]), (t = P.value) == null || t.blur()) : n([C.value])), w.click(r);
		}
		function J(e) {
			w.contextMenu({
				event: e,
				edge: C.value
			});
		}
		function re(e) {
			w.doubleClick({
				event: e,
				edge: C.value
			});
		}
		function Y(e) {
			w.mouseEnter({
				event: e,
				edge: C.value
			});
		}
		function ie(e) {
			w.mouseMove({
				event: e,
				edge: C.value
			});
		}
		function X(e) {
			w.mouseLeave({
				event: e,
				edge: C.value
			});
		}
		function ae(e) {
			K(e, !0);
		}
		function oe(e) {
			K(e, !1);
		}
		function se(t) {
			var r;
			!v.value && xs.includes(t.key) && F.value && (t.key === "Escape" ? ((r = P.value) == null || r.blur(), f([p(e.id)])) : n([p(e.id)]));
		}
	}
}), qu = M({
	name: "ConnectionLine",
	compatConfig: { MODE: 3 },
	setup() {
		let { id: e, connectionMode: t, connectionStartHandle: n, connectionEndHandle: i, connectionPosition: a, connectionLineType: o, connectionLineStyle: s, connectionLineOptions: c, connectionStatus: u, viewport: d, findNode: f } = $(), p = l(vl)?.["connection-line"], m = D(() => f(n.value?.nodeId)), h = D(() => f(i.value?.nodeId) ?? null), g = D(() => ({
			x: (a.value.x - d.value.x) / d.value.zoom,
			y: (a.value.y - d.value.y) / d.value.zoom
		})), _ = D(() => c.value.markerStart ? `url(#${ac(c.value.markerStart, e)})` : ""), v = D(() => c.value.markerEnd ? `url(#${ac(c.value.markerEnd, e)})` : "");
		return () => {
			if (!m.value || !n.value) return null;
			let e = n.value.id, a = n.value.type, l = m.value.handleBounds, d = l?.[a] ?? [];
			if (t.value === os.Loose) {
				let e = l?.[a === "source" ? "target" : "source"] ?? [];
				d = [...d, ...e];
			}
			if (!d) return null;
			let f = (e ? d.find((t) => t.id === e) : d[0]) ?? null, y = f?.position ?? Z.Top, { x: b, y: x } = Dc(m.value, f, y), S = null;
			h.value && (S = t.value === os.Strict ? h.value.handleBounds[a === "source" ? "target" : "source"]?.find((e) => e.id === i.value?.id) || null : [...h.value.handleBounds.source ?? [], ...h.value.handleBounds.target ?? []].find((e) => e.id === i.value?.id) || null);
			let C = i.value?.position ?? (y ? Zc[y] : null);
			if (!y || !C) return null;
			let w = o.value ?? c.value.type ?? as.Bezier, ee = "", T = {
				sourceX: b,
				sourceY: x,
				sourcePosition: y,
				targetX: g.value.x,
				targetY: g.value.y,
				targetPosition: C
			};
			return w === as.Bezier ? [ee] = uu(T) : w === as.Step ? [ee] = vu({
				...T,
				borderRadius: 0
			}) : w === as.SmoothStep ? [ee] = vu(T) : w === as.SimpleBezier ? [ee] = fu(T) : ee = `M${b},${x} ${g.value.x},${g.value.y}`, r("svg", { class: "vue-flow__edges vue-flow__connectionline vue-flow__container" }, r("g", { class: "vue-flow__connection" }, p ? r(p, {
				sourceX: b,
				sourceY: x,
				sourcePosition: y,
				targetX: g.value.x,
				targetY: g.value.y,
				targetPosition: C,
				sourceNode: m.value,
				sourceHandle: f,
				targetNode: h.value,
				targetHandle: S,
				markerEnd: v.value,
				markerStart: _.value,
				connectionStatus: u.value
			}) : r("path", {
				d: ee,
				class: [
					c.value.class,
					u.value,
					"vue-flow__connection-path"
				],
				style: {
					...s.value,
					...c.value.style
				},
				"marker-end": v.value,
				"marker-start": _.value
			})));
		};
	}
}), Ju = [
	"id",
	"markerWidth",
	"markerHeight",
	"markerUnits",
	"orient"
], Yu = /* @__PURE__ */ M({
	name: "MarkerType",
	compatConfig: { MODE: 3 },
	props: {
		id: {},
		type: {},
		color: { default: "none" },
		width: { default: 12.5 },
		height: { default: 12.5 },
		markerUnits: { default: "strokeWidth" },
		orient: { default: "auto-start-reverse" },
		strokeWidth: { default: 1 }
	},
	setup(e) {
		return (e, t) => (N(), S("marker", {
			id: e.id,
			class: "vue-flow__arrowhead",
			viewBox: "-10 -10 20 20",
			refX: "0",
			refY: "0",
			markerWidth: `${e.width}`,
			markerHeight: `${e.height}`,
			markerUnits: e.markerUnits,
			orient: e.orient
		}, [e.type === p(ss).ArrowClosed ? (N(), S("polyline", {
			key: 0,
			style: F({
				stroke: e.color,
				fill: e.color,
				strokeWidth: e.strokeWidth
			}),
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			points: "-5,-4 0,0 -5,4 -5,-4"
		}, null, 4)) : J("", !0), e.type === p(ss).Arrow ? (N(), S("polyline", {
			key: 1,
			style: F({
				stroke: e.color,
				strokeWidth: e.strokeWidth
			}),
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			fill: "none",
			points: "-5,-4 0,0 -5,4"
		}, null, 4)) : J("", !0)], 8, Ju));
	}
}), Xu = {
	class: "vue-flow__marker vue-flow__container",
	"aria-hidden": "true"
}, Zu = /* @__PURE__ */ M({
	name: "MarkerDefinitions",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { id: t, edges: n, connectionLineOptions: r, defaultMarkerColor: i } = $(), a = D(() => {
			let e = /* @__PURE__ */ new Set(), a = [], o = (n) => {
				if (n) {
					let r = ac(n, t);
					e.has(r) || (typeof n == "object" ? a.push({
						...n,
						id: r,
						color: n.color || i.value
					}) : a.push({
						id: r,
						color: i.value,
						type: n
					}), e.add(r));
				}
			};
			for (let e of [r.value.markerEnd, r.value.markerStart]) o(e);
			for (let e of n.value) for (let t of [e.markerStart, e.markerEnd]) o(t);
			return a.sort((e, t) => e.id.localeCompare(t.id));
		});
		return (e, t) => (N(), S("svg", Xu, [y("defs", null, [(N(!0), S(I, null, C(a.value, (e) => (N(), U(Yu, {
			id: e.id,
			key: e.id,
			type: e.type,
			color: e.color,
			width: e.width,
			height: e.height,
			markerUnits: e.markerUnits,
			"stroke-width": e.strokeWidth,
			orient: e.orient
		}, null, 8, [
			"id",
			"type",
			"color",
			"width",
			"height",
			"markerUnits",
			"stroke-width",
			"orient"
		]))), 128))])]));
	}
}), Qu = /* @__PURE__ */ M({
	name: "Edges",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { findNode: t, getEdges: n, elevateEdgesOnSelect: r } = $();
		return (e, a) => (N(), S(I, null, [
			i(Zu),
			(N(!0), S(I, null, C(p(n), (e) => (N(), S("svg", {
				key: e.id,
				class: "vue-flow__edges vue-flow__container",
				style: F({ zIndex: p(Ac)(e, p(t), p(r)) })
			}, [i(p(Ku), { id: e.id }, null, 8, ["id"])], 4))), 128)),
			i(p(qu))
		], 64));
	}
}), $u = M({
	name: "Node",
	compatConfig: { MODE: 3 },
	props: ["id", "resizeObserver"],
	setup(e) {
		let { id: t, noPanClassName: n, selectNodesOnDrag: i, nodesSelectionActive: a, multiSelectionActive: o, emits: s, removeSelectedNodes: d, addSelectedNodes: f, updateNodeDimensions: p, onUpdateNodeInternals: m, getNodeTypes: g, nodeExtent: _, elevateNodesOnSelect: v, disableKeyboardA11y: y, ariaLiveMessage: b, snapToGrid: x, snapGrid: S, nodeDragThreshold: C, nodesDraggable: ee, elementsSelectable: T, nodesConnectable: E, nodesFocusable: O, hooks: A } = $(), j = W(null);
		k(hl, j), k(ml, e.id);
		let M = l(vl), N = u(), P = Al(), { node: F, parentNode: I } = Dl(e.id), { emit: L, on: R } = kl(F, s), z = G(() => F.draggable === void 0 ? ee.value : F.draggable), te = G(() => F.selectable === void 0 ? T.value : F.selectable), V = G(() => F.connectable === void 0 ? E.value : F.connectable), H = G(() => F.focusable === void 0 ? O.value : F.focusable), U = D(() => te.value || z.value || A.value.nodeClick.hasListeners() || A.value.nodeDoubleClick.hasListeners() || A.value.nodeMouseEnter.hasListeners() || A.value.nodeMouseMove.hasListeners() || A.value.nodeMouseLeave.hasListeners()), ne = G(() => !!F.dimensions.width && !!F.dimensions.height), K = D(() => {
			let e = F.type || "default", t = M?.[`node-${e}`];
			if (t) return t;
			let n = F.template || g.value[e];
			if (typeof n == "string" && N) {
				let t = Object.keys(N.appContext.components);
				t && t.includes(e) && (n = h(e, !1));
			}
			return n && typeof n != "string" ? n : (s.error(new Nc(jc.NODE_TYPE_MISSING, n)), !1);
		}), q = yl({
			id: e.id,
			el: j,
			disabled: () => !z.value,
			selectable: te,
			dragHandle: () => F.dragHandle,
			onStart(e) {
				L.dragStart(e);
			},
			onDrag(e) {
				L.drag(e);
			},
			onStop(e) {
				L.dragStop(e);
			},
			onClick(e) {
				ue(e);
			}
		}), J = D(() => F.class instanceof Function ? F.class(F) : F.class), re = D(() => {
			let e = (F.style instanceof Function ? F.style(F) : F.style) || {}, t = F.width instanceof Function ? F.width(F) : F.width, n = F.height instanceof Function ? F.height(F) : F.height;
			return !e.width && t && (e.width = typeof t == "string" ? t : `${t}px`), !e.height && n && (e.height = typeof n == "string" ? n : `${n}px`), e;
		}), Y = G(() => Number(F.zIndex ?? re.value.zIndex ?? 0));
		return m((t) => {
			(t.includes(e.id) || !t.length) && X();
		}), w(() => {
			c(() => F.hidden, (t = !1, n, r) => {
				!t && j.value && (e.resizeObserver.observe(j.value), r(() => {
					j.value && e.resizeObserver.unobserve(j.value);
				}));
			}, {
				immediate: !0,
				flush: "post"
			});
		}), c([
			() => F.type,
			() => F.sourcePosition,
			() => F.targetPosition
		], () => {
			B(() => {
				p([{
					id: e.id,
					nodeElement: j.value,
					forceUpdate: !0
				}]);
			});
		}), c([
			() => F.position.x,
			() => F.position.y,
			() => I.value?.computedPosition.x,
			() => I.value?.computedPosition.y,
			() => I.value?.computedPosition.z,
			Y,
			() => F.selected,
			() => F.dimensions.height,
			() => F.dimensions.width,
			() => I.value?.dimensions.height,
			() => I.value?.dimensions.width
		], ([e, t, n, r, i, a]) => {
			let o = {
				x: e,
				y: t,
				z: a + (v.value && F.selected ? 1e3 : 0)
			};
			n !== void 0 && r !== void 0 ? F.computedPosition = rc({
				x: n,
				y: r,
				z: i
			}, o) : F.computedPosition = o;
		}, {
			flush: "post",
			immediate: !0
		}), c([() => F.extent, _], ([e, t], [n, r]) => {
			(e !== n || t !== r) && ie();
		}), F.extent === "parent" || typeof F.extent == "object" && "range" in F.extent && F.extent.range === "parent" ? at(() => ne).toBe(!0).then(ie) : ie(), () => F.hidden ? null : r("div", {
			ref: j,
			"data-id": F.id,
			class: [
				"vue-flow__node",
				`vue-flow__node-${K.value === !1 ? "default" : F.type || "default"}`,
				{
					[n.value]: z.value,
					dragging: q?.value,
					draggable: z.value,
					selected: F.selected,
					selectable: te.value,
					parent: F.isParent
				},
				J.value
			],
			style: {
				visibility: ne.value ? "visible" : "hidden",
				zIndex: F.computedPosition.z ?? Y.value,
				transform: `translate(${F.computedPosition.x}px,${F.computedPosition.y}px)`,
				pointerEvents: U.value ? "all" : "none",
				...re.value
			},
			tabIndex: H.value ? 0 : void 0,
			role: H.value ? "group" : void 0,
			"aria-describedby": y.value ? void 0 : `${vs}-${t}`,
			"aria-label": F.ariaLabel,
			"aria-roledescription": "node",
			...F.domAttributes,
			onMouseenter: ae,
			onMousemove: oe,
			onMouseleave: se,
			onContextmenu: ce,
			onClick: ue,
			onDblclick: le,
			onKeydown: de
		}, [r(K.value === !1 ? g.value.default : K.value, {
			id: F.id,
			type: F.type,
			data: F.data,
			events: {
				...F.events,
				...R
			},
			selected: F.selected,
			resizing: F.resizing,
			dragging: q.value,
			connectable: V.value,
			position: F.computedPosition,
			dimensions: F.dimensions,
			isValidTargetPos: F.isValidTargetPos,
			isValidSourcePos: F.isValidSourcePos,
			parent: F.parentNode,
			parentNodeId: F.parentNode,
			zIndex: F.computedPosition.z ?? Y.value,
			targetPosition: F.targetPosition,
			sourcePosition: F.sourcePosition,
			label: F.label,
			dragHandle: F.dragHandle,
			onUpdateNodeInternals: X
		})]);
		function ie() {
			let e = F.computedPosition, { computedPosition: t, position: n } = Ec(F, x.value ? Bc(e, S.value) : e, s.error, _.value, I.value);
			(F.computedPosition.x !== t.x || F.computedPosition.y !== t.y) && (F.computedPosition = {
				...F.computedPosition,
				...t
			}), (F.position.x !== n.x || F.position.y !== n.y) && (F.position = n);
		}
		function X() {
			j.value && p([{
				id: e.id,
				nodeElement: j.value,
				forceUpdate: !0
			}]);
		}
		function ae(e) {
			q?.value || L.mouseEnter({
				event: e,
				node: F
			});
		}
		function oe(e) {
			q?.value || L.mouseMove({
				event: e,
				node: F
			});
		}
		function se(e) {
			q?.value || L.mouseLeave({
				event: e,
				node: F
			});
		}
		function ce(e) {
			return L.contextMenu({
				event: e,
				node: F
			});
		}
		function le(e) {
			return L.doubleClick({
				event: e,
				node: F
			});
		}
		function ue(e) {
			te.value && (!i.value || !z.value || C.value > 0) && nl(F, o.value, f, d, a, !1, j.value), L.click({
				event: e,
				node: F
			});
		}
		function de(e) {
			if (!(fs(e) || y.value)) {
				if (xs.includes(e.key) && te.value) {
					let t = e.key === "Escape";
					nl(F, o.value, f, d, a, t, j.value);
				} else z.value && F.selected && Ss[e.key] && (e.preventDefault(), b.value = `Moved selected node ${e.key.replace("Arrow", "").toLowerCase()}. New position, x: ${~~F.position.x}, y: ${~~F.position.y}`, P({
					x: Ss[e.key].x,
					y: Ss[e.key].y
				}, e.shiftKey));
			}
		}
	}
}), ed = {
	height: "0",
	width: "0"
}, td = /* @__PURE__ */ M({
	name: "EdgeLabelRenderer",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { viewportRef: t } = $(), n = G(() => t.value?.getElementsByClassName("vue-flow__edge-labels")[0]);
		return (e, t) => (N(), S("svg", null, [(N(), S("foreignObject", ed, [(N(), U(V, {
			to: n.value,
			disabled: !n.value
		}, [q(e.$slots, "default")], 8, ["to", "disabled"]))]))]));
	}
});
function nd(e = { includeHiddenNodes: !1 }) {
	let { nodes: t } = $();
	return D(() => {
		if (t.value.length === 0) return !1;
		for (let n of t.value) if ((e.includeHiddenNodes || !n.hidden) && (n?.handleBounds === void 0 || n.dimensions.width === 0 || n.dimensions.height === 0)) return !1;
		return !0;
	});
}
var rd = { class: "vue-flow__nodes vue-flow__container" }, id = /* @__PURE__ */ M({
	name: "Nodes",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { getNodes: t, updateNodeDimensions: n, emits: r } = $(), i = nd(), a = W();
		return c(i, (e) => {
			e && B(() => {
				r.nodesInitialized(t.value);
			});
		}, { immediate: !0 }), w(() => {
			a.value = new ResizeObserver((e) => {
				let t = e.map((e) => ({
					id: e.target.getAttribute("data-id"),
					nodeElement: e.target,
					forceUpdate: !0
				}));
				B(() => n(t));
			});
		}), j(() => a.value?.disconnect()), (e, n) => (N(), S("div", rd, [a.value ? (N(!0), S(I, { key: 0 }, C(p(t), (e, t, n, r) => {
			let i = [e.id];
			if (r && r.key === e.id && _(r, i)) return r;
			let o = (N(), U(p($u), {
				id: e.id,
				key: e.id,
				"resize-observer": a.value
			}, null, 8, ["id", "resize-observer"]));
			return o.memo = i, o;
		}, n, 0), 128)) : J("", !0)]));
	}
});
function ad() {
	let { emits: e } = $();
	w(() => {
		if (el()) {
			let t = document.querySelector(".vue-flow__pane");
			t && window.getComputedStyle(t).zIndex !== "1" && e.error(new Nc(jc.MISSING_STYLES));
		}
	});
}
var od = /* @__PURE__ */ y("div", { class: "vue-flow__edge-labels" }, null, -1), sd = /* @__PURE__ */ M({
	name: "VueFlow",
	compatConfig: { MODE: 3 },
	props: {
		id: {},
		modelValue: {},
		nodes: {},
		edges: {},
		edgeTypes: {},
		nodeTypes: {},
		connectionMode: {},
		connectionLineType: {},
		connectionLineStyle: { default: void 0 },
		connectionLineOptions: { default: void 0 },
		connectionRadius: {},
		isValidConnection: {
			type: [Function, null],
			default: void 0
		},
		deleteKeyCode: { default: void 0 },
		selectionKeyCode: {
			type: [Boolean, null],
			default: void 0
		},
		multiSelectionKeyCode: { default: void 0 },
		zoomActivationKeyCode: { default: void 0 },
		panActivationKeyCode: { default: void 0 },
		snapToGrid: {
			type: Boolean,
			default: void 0
		},
		snapGrid: {},
		onlyRenderVisibleElements: {
			type: Boolean,
			default: void 0
		},
		edgesUpdatable: {
			type: [Boolean, String],
			default: void 0
		},
		nodesDraggable: {
			type: Boolean,
			default: void 0
		},
		nodesConnectable: {
			type: Boolean,
			default: void 0
		},
		nodeDragThreshold: {},
		elementsSelectable: {
			type: Boolean,
			default: void 0
		},
		selectNodesOnDrag: {
			type: Boolean,
			default: void 0
		},
		panOnDrag: {
			type: [Boolean, Array],
			default: void 0
		},
		minZoom: {},
		maxZoom: {},
		defaultViewport: {},
		translateExtent: {},
		nodeExtent: {},
		defaultMarkerColor: {},
		zoomOnScroll: {
			type: Boolean,
			default: void 0
		},
		zoomOnPinch: {
			type: Boolean,
			default: void 0
		},
		panOnScroll: {
			type: Boolean,
			default: void 0
		},
		panOnScrollSpeed: {},
		panOnScrollMode: {},
		paneClickDistance: {},
		zoomOnDoubleClick: {
			type: Boolean,
			default: void 0
		},
		preventScrolling: {
			type: Boolean,
			default: void 0
		},
		selectionMode: {},
		edgeUpdaterRadius: {},
		fitViewOnInit: {
			type: Boolean,
			default: void 0
		},
		connectOnClick: {
			type: Boolean,
			default: void 0
		},
		applyDefault: {
			type: Boolean,
			default: void 0
		},
		autoConnect: {
			type: [Boolean, Function],
			default: void 0
		},
		noDragClassName: {},
		noWheelClassName: {},
		noPanClassName: {},
		defaultEdgeOptions: {},
		elevateEdgesOnSelect: {
			type: Boolean,
			default: void 0
		},
		elevateNodesOnSelect: {
			type: Boolean,
			default: void 0
		},
		disableKeyboardA11y: {
			type: Boolean,
			default: void 0
		},
		edgesFocusable: {
			type: Boolean,
			default: void 0
		},
		nodesFocusable: {
			type: Boolean,
			default: void 0
		},
		autoPanOnConnect: {
			type: Boolean,
			default: void 0
		},
		autoPanOnNodeDrag: {
			type: Boolean,
			default: void 0
		},
		autoPanSpeed: {}
	},
	emits: /* @__PURE__ */ "nodesChange.edgesChange.nodesInitialized.paneReady.init.updateNodeInternals.error.connect.connectStart.connectEnd.clickConnectStart.clickConnectEnd.moveStart.move.moveEnd.selectionDragStart.selectionDrag.selectionDragStop.selectionContextMenu.selectionStart.selectionEnd.viewportChangeStart.viewportChange.viewportChangeEnd.paneScroll.paneClick.paneContextMenu.paneMouseEnter.paneMouseMove.paneMouseLeave.edgeUpdate.edgeContextMenu.edgeMouseEnter.edgeMouseMove.edgeMouseLeave.edgeDoubleClick.edgeClick.edgeUpdateStart.edgeUpdateEnd.nodeContextMenu.nodeMouseEnter.nodeMouseMove.nodeMouseLeave.nodeDoubleClick.nodeClick.nodeDragStart.nodeDrag.nodeDragStop.miniMapNodeClick.miniMapNodeDoubleClick.miniMapNodeMouseEnter.miniMapNodeMouseMove.miniMapNodeMouseLeave.update:modelValue.update:nodes.update:edges".split("."),
	setup(e, { expose: t, emit: n }) {
		let r = e, a = d(), o = ft(r, "modelValue", n), s = ft(r, "nodes", n), c = ft(r, "edges", n), l = $(r), u = Ll({
			modelValue: o,
			nodes: s,
			edges: c
		}, r, l);
		return Bl(n, l.hooks), Vu(), ad(), k(vl, a), E(u), t(l), (e, t) => (N(), S("div", {
			ref: p(l).vueFlowRef,
			class: "vue-flow"
		}, [
			i(Iu, null, {
				default: R(() => [
					i(Qu),
					od,
					i(id),
					q(e.$slots, "zoom-pane")
				]),
				_: 3
			}),
			q(e.$slots, "default"),
			i(Bu)
		], 512));
	}
}), cd = /* @__PURE__ */ M({
	name: "Panel",
	compatConfig: { MODE: 3 },
	props: { position: {} },
	setup(e) {
		let t = e, { userSelectionActive: r } = $(), i = D(() => `${t.position}`.split("-"));
		return (e, t) => (N(), S("div", {
			class: n(["vue-flow__panel", i.value]),
			style: F({ pointerEvents: p(r) ? "none" : "all" })
		}, [q(e.$slots, "default")], 6));
	}
});
function ld() {
	let { connectionStartHandle: e, connectionEndHandle: t, connectionStatus: n, connectionPosition: r } = $();
	return {
		startHandle: e,
		endHandle: t,
		status: n,
		position: r
	};
}
function ud(e) {
	let { type: t, id: n, nodeId: r, onConnect: i, onDisconnect: a } = e, { connectionLookup: s } = $(), l = El(), u = G(() => o(r) ?? l), d = G(() => o(t)), f = G(() => o(n) ?? null), p = W(null), m = W();
	return c(() => s.value.get(`${u.value}-${d.value}-${f.value}`), (e) => {
		ul(m.value, e) || (m.value = e);
	}, { immediate: !0 }), c([
		m,
		() => i !== void 0,
		() => a !== void 0
	], ([e = /* @__PURE__ */ new Map()]) => {
		p.value && p.value !== e && (ll(p.value, e, a), ll(e, p.value, i)), p.value = e;
	}, { immediate: !0 }), D(() => m.value ? Array.from(m.value.values()) : []);
}
function dd(e = {}) {
	let { handleType: t, handleId: n, nodeId: r, onConnect: i, onDisconnect: a } = e, { connectionLookup: s } = $(), l = El(), u = W(null), d = W(), f = D(() => {
		let e = o(r) ?? l, i = o(t), a = o(n), s = "";
		return i && (s = a ? `-${i}-${a}` : `-${i}`), `${e}${s}`;
	});
	return c(() => s.value.get(f.value), (e) => {
		ul(d.value, e) || (d.value = e);
	}, { immediate: !0 }), c([
		d,
		() => i !== void 0,
		() => a !== void 0
	], ([e = /* @__PURE__ */ new Map()]) => {
		u.value && u.value !== e && (ll(u.value, e, a), ll(e, u.value, i)), u.value = e;
	}, { immediate: !0 }), D(() => d.value ? Array.from(d.value.values()) : []);
}
function fd(e) {
	let { findNode: t } = $();
	return D({
		get() {
			let n = o(e);
			if (!Array.isArray(n)) {
				let e = t(n);
				return e ? {
					id: e.id,
					type: e.type,
					data: e.data
				} : null;
			}
			let r = [];
			for (let e of n) {
				let n = t(e);
				n && r.push({
					id: n.id,
					type: n.type,
					data: n.data
				});
			}
			return r;
		},
		set() {
			$c("You are trying to set node data via useNodesData. This is not supported.");
		}
	});
}
function pd(e) {
	let { findEdge: t } = $();
	return D({
		get() {
			let n = o(e);
			if (!Array.isArray(n)) {
				let e = t(n);
				return e ? {
					id: e.id,
					type: e.type,
					data: e.data ?? null
				} : null;
			}
			let r = [];
			for (let e of n) {
				let n = t(e);
				n && r.push({
					id: n.id,
					type: n.type,
					data: n.data ?? null
				});
			}
			return r;
		},
		set() {
			$c("You are trying to set edge data via useEdgesData. This is not supported.");
		}
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tabler+icons-vue@3.46.0+7ef784a486a7875f/node_modules/@tabler/icons-vue/dist/esm/icons/IconDots.mjs
var md = ke("outline", "dots", "Dots", [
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
]), hd = ke("outline", "layout-grid", "LayoutGrid", [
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
]), gd = ke("outline", "player-play", "PlayerPlay", [["path", {
	d: "M7 4v16l13 -8l-13 -8",
	key: "svg-0"
}]]), _d = Symbol.for("toonflow.nodePreviewObserver");
function vd() {
	let e = El(), t = l("nodeDocument", void 0), n = W(!e || typeof IntersectionObserver > "u");
	if (n.value) return n;
	c(() => t?.targets.has(e), (e) => {
		e && (n.value = !0);
	}, {
		immediate: !0,
		flush: "sync"
	});
	let { nodeEl: r } = Dl(), i = globalThis;
	if (!i[_d]) {
		let e = /* @__PURE__ */ new Map(), t = new IntersectionObserver((n) => {
			for (let r of n) r.isIntersecting && (e.get(r.target)?.forEach((e) => {
				e.value = !0;
			}), e.delete(r.target), t.unobserve(r.target));
		}, { rootMargin: "240px" });
		i[_d] = {
			observer: t,
			targets: e
		};
	}
	let { observer: a, targets: o } = i[_d];
	return c(r, (e, t, r) => {
		if (!e || n.value) return;
		let i = o.get(e) ?? /* @__PURE__ */ new Set();
		i.add(n), o.set(e, i), a.observe(e), r(() => {
			i.delete(n), o.get(e) === i && !i.size && (o.delete(e), a.unobserve(e));
		});
	}, {
		immediate: !0,
		flush: "post"
	}), n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/nodeScaffold/src/workspaceFiles.ts
function yd(e) {
	if (!e || /[\\/]/.test(e) || e === "." || e === "..") throw Error("节点 ID 不能作为文件夹名称");
	return `assets/${e}`;
}
async function bd(e, t, n) {
	let r = yd(t);
	for (let t of ["assets", r]) await e.mkdir(t).catch((e) => {
		if (e.response?.data?.data?.code !== "EEXIST") throw e;
	});
	let i = n.name.match(/\.[a-zA-Z0-9]{1,10}$/)?.[0].toLowerCase() ?? "", a = `${r}/${crypto.randomUUID()}${i}`;
	return await e.write(a, n, !0), a;
}
function xd() {
	let e = l("workspaceFiles", void 0), t = l("retainNodeFiles", !1);
	function n() {
		if (!e) throw Error("当前画布未提供工作区文件能力");
		return e();
	}
	function r(e, t) {
		return bd(n(), e, t);
	}
	async function i(e) {
		let r = yd(e);
		t || await n().remove(r, !0).catch((e) => {
			if (e.response?.data?.data?.code !== "ENOENT") throw e;
		});
	}
	function a(e, t) {
		let r = W(""), i = vd();
		return c([() => o(e), i], async ([e, i], a, o) => {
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
		removeNodeFiles: i,
		useFileUrl: a
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/server/src/lib/documentFormats.ts
var Sd = {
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
}, Cd = Object.keys(Sd).map((e) => `.${e}`).join(",");
function wd(e, t = "") {
	let n = e.split(/[\\/]/).pop()?.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? "";
	if (Object.hasOwn(Sd, n)) return n;
	let r = t.split(";")[0].trim().toLowerCase();
	return r === "text/rtf" ? "rtf" : r === "application/csv" ? "csv" : Object.keys(Sd).find((e) => Sd[e] === r);
}
function Td(e, t = "") {
	let n = wd(e, t);
	return n ? Sd[n] : void 0;
}
var Ed = {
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
}, Dd = {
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
function Od(e, t = "") {
	let n = e.split(/[\\/]/).pop()?.toLowerCase() ?? "";
	if (/^(?:readme|license|licence|notice|changelog|authors|copying)$/.test(n)) return "text/plain";
	if (/^(?:dockerfile|makefile|gemfile|\.gitignore|\.gitattributes|\.editorconfig|\.npmrc|\.env(?:\..+)?)$/.test(n)) return "text/x-config";
	let r = n.match(/\.([^.]+)$/)?.[1] ?? "";
	if (Object.hasOwn(Ed, r)) return Ed[r];
	let i = t.split(";")[0].trim().toLowerCase(), a = Object.hasOwn(Dd, i) ? Dd[i] : i;
	if (/^text\/[\w.+-]+$/.test(a) || /^application\/(?:[\w.-]+\+(?:json|xml)|(?:x-)?(?:json|jsonc|json5|ndjson|xml|yaml|toml|javascript|typescript|sql|graphql|sh|shellscript|python|php|subrip))$/.test(a)) return a;
}
function kd(e, t = "") {
	return Td(e) ?? Od(e) ?? Td("", t) ?? Od("", t);
}
function Ad(e, t = "") {
	let n = wd(e);
	if (n) return n;
	let r = Od(e), i = e.split(/[\\/]/).pop()?.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? "";
	if (r && Object.hasOwn(Ed, i)) return i;
	let a = r ? void 0 : wd("", t);
	if (a) return a;
	let o = r ?? Od("", t);
	return o ? Object.keys(Ed).find((e) => Ed[e] === o) ?? "txt" : void 0;
}
var jd = `${Cd},${Object.keys(Ed).map((e) => `.${e}`).join(",")},text/*,application/json,application/xml,application/yaml`;
function Md(e) {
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
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/server/src/agent/mentionSources.ts
function Nd(e) {
	return !!e && typeof e == "object" && !Array.isArray(e);
}
function Pd(e) {
	return Nd(e.data) ? e.data : {};
}
function Fd(e) {
	let t = Pd(e).label ?? e.label;
	return (typeof t == "string" && t.trim() ? t : e.id).slice(0, 255);
}
function Id(e, t) {
	let n = Pd(e), r = (Nd(n.outputs) ? n.outputs : {})[t];
	if (Nd(r)) {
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
		].includes(String(e)) && Nd(t) && typeof t.url == "string" && t.url.trim() && typeof t.mimeType == "string") return {
			dataType: String(e),
			value: {
				url: t.url,
				mimeType: t.mimeType
			}
		};
	}
	let i = (Array.isArray(n.handles) ? n.handles : []).find((e) => Nd(e) && e.id === t && e.type === "source");
	if (Nd(i) && (Array.isArray(i.dataType) ? i.dataType : [i.dataType]).includes("STRING") || e.type === "remote-textNode" && t === "text") {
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
function Ld(e) {
	let t = Pd(e), n = Array.isArray(t.handles) ? t.handles : [], r = /* @__PURE__ */ new Map();
	for (let e of n) Nd(e) && e.type === "source" && typeof e.id == "string" && r.set(e.id, {
		name: typeof e.label == "string" ? e.label.slice(0, 160) : e.id,
		dataType: String(Array.isArray(e.dataType) ? e.dataType[0] : e.dataType ?? "")
	});
	if (Nd(t.outputs)) for (let e in t.outputs) {
		if (!Object.hasOwn(t.outputs, e) || e === "toJSON" || r.has(e)) continue;
		let n = t.outputs[e];
		Nd(n) && r.set(e, {
			name: e,
			dataType: String(n.dataType ?? "")
		});
	}
	return !r.size && e.type === "remote-textNode" && (t.textPath || t.textSnapshot) && r.set("text", {
		name: "文本输出",
		dataType: "STRING"
	}), [...r].map(([t, n]) => {
		let r = Id(e, t), i = !!r && (r.textPath !== void 0 || (typeof r.value == "string" ? !!r.value.trim() : r.value !== void 0)), a = r?.textPath ? "文本内容" : Nd(r?.value) ? String(r.value.url).slice(-160).split(/[\\/]/).pop() ?? "" : r?.value === void 0 ? "暂无输出" : String(r.value).slice(0, 160), o = r?.value, s = r && [
			"IMAGE",
			"MASK",
			"VIDEO"
		].includes(r.dataType) && Nd(o) && typeof o.url == "string" && o.url.length <= 4096 && typeof o.mimeType == "string" && o.mimeType.length <= 128 ? {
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
async function Rd(e, t, n = {}) {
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
		let i = Fd(t);
		if (r && !`${t.id} ${i}`.toLocaleLowerCase().includes(r)) continue;
		let s = Ld(t), c = s.find((e) => e.available), l = s.find((e) => e.thumbnail), u = l?.thumbnail;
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
async function zd(e, t, n, r) {
	let i = t.replace(/\.json$/i, "").slice(0, 255), a = Fd(e), o = {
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
	let c = Ld(e).find((e) => e.id === n), l = Id(e, n);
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
function Bd(e) {
	let t = Td(e);
	if (t) return {
		mimeType: t,
		dataType: "FILE"
	};
	let n = Od(e);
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
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/components/agent/mentionThumbnail.vue?vue&type=script&setup=true&lang.ts
var Vd = ["aria-busy", "title"], Hd = ["src"], Ud = ["src"], Wd = /*#__PURE__*/ ie(/* @__PURE__ */ M({
	__name: "mentionThumbnail",
	props: {
		thumbnail: {},
		directory: {},
		globalAsset: { type: Boolean }
	},
	setup(e) {
		let t = e, n = W(), r = W(!1), i = W(""), { src: a, preparing: o, error: s, handleError: l, handleLoaded: u } = Le(i, () => t.thumbnail?.mimeType.startsWith("video/") ? "video" : "image"), d = W(!1), f;
		return w(() => {
			f = new IntersectionObserver(([e]) => {
				r.value = !!e?.isIntersecting;
			}), n.value && f.observe(n.value);
		}), j(() => f?.disconnect()), c([
			r,
			() => t.thumbnail?.url,
			() => t.thumbnail?.mimeType,
			() => t.directory,
			() => t.globalAsset
		], async ([e, t, n, r, a], o, s) => {
			if (i.value = "", d.value = !1, !e || !t) return;
			if (a) {
				i.value = window.__deepOperationCanvasApi(`/api/assets/read?path=${encodeURIComponent(t)}`);
				return;
			}
			if (!r) return;
			let c = !1, l = Ve(r).acquireUrl(t, n);
			s(() => {
				c = !0, l.release();
			});
			try {
				let e = await l.url;
				c || (i.value = e);
			} catch {
				c || (d.value = !0);
			}
		}), (t, r) => (N(), S("span", {
			ref_key: "element",
			ref: n,
			class: "mentionThumbnail",
			"aria-hidden": "true",
			"aria-busy": p(o),
			title: p(o) ? p(X)("正在生成兼容预览…") : p(s) || void 0
		}, [p(a) && !d.value && !p(o) && !p(s) ? (N(), S(I, { key: 0 }, [e.thumbnail?.mimeType.startsWith("video/") ? (N(), S("video", {
			key: 0,
			src: p(a),
			preload: "auto",
			muted: "",
			playsinline: "",
			onLoadeddata: r[0] ||= (...e) => p(u) && p(u)(...e),
			onError: r[1] ||= (...e) => p(l) && p(l)(...e)
		}, null, 40, Hd)) : (N(), S("img", {
			key: 1,
			src: p(a),
			alt: "",
			draggable: "false",
			onLoad: r[2] ||= (...e) => p(u) && p(u)(...e),
			onError: r[3] ||= (...e) => p(l) && p(l)(...e)
		}, null, 40, Ud))], 64)) : q(t.$slots, "default", {}, void 0, !0, 1)], 8, Vd));
	}
}), [["__scopeId", "data-v-7adb2af1"]]), Gd = {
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
function Kd(e) {
	let t = e.type.split(";")[0]?.trim().toLowerCase() ?? "";
	return !t || t === "application/octet-stream" ? Gd[e.name.split(".").at(-1)?.toLowerCase() ?? ""] ?? t : t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/pages/workspace/panels/canvas/canvasDrop.ts
var qd = "application/toonflow-asset", Jd = {
	...Gd,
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
}, Yd = {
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
function Xd(e) {
	let t = e.type.split(";")[0]?.trim().toLowerCase() ?? "";
	return /^(image|audio|video)\//.test(t) ? t : Jd[e.name.split(".").pop()?.toLowerCase() ?? ""] ?? "";
}
function Zd(e) {
	let t = Kd(e), n = e.name.split(".").pop().toLowerCase(), r = !t || t === "application/octet-stream" ? Jd[n] ?? t : t, i = r.startsWith("image/") ? "image" : r.startsWith("audio/") ? "audio" : r.startsWith("video/") ? "video" : r.startsWith("text/") || /^application\/(json|xml|javascript|x-ndjson)$/.test(r) ? "text" : void 0;
	return {
		mimeType: r,
		kind: i,
		type: i ? `remote-${i}Node` : void 0
	};
}
function Qd(e, t) {
	let n = Yd[e] ?? (e.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "bin");
	return "pasted-media-" + Date.now() + "-" + (t + 1) + "." + n;
}
function $d(e, t = 0) {
	let n = e instanceof File ? e : void 0, r = n && Xd(n) || (/^(image|audio|video)\//.test(e.type) ? e.type : "application/octet-stream");
	return new File([e], Qd(r, t), { type: r });
}
function ef(e) {
	let t = e.clipboardData;
	if (!t) return [];
	let n = [];
	for (let e of t.items) {
		if (e.kind !== "file") continue;
		let t = e.getAsFile();
		t && Xd(t) && n.push(t);
	}
	return n.length || n.push(...Array.from(t.files).filter((e) => !!Xd(e))), n.map((e, t) => $d(e, t));
}
function tf(e, t) {
	t.type === "file" && e.dataTransfer && (e.dataTransfer.effectAllowed = "copy", e.dataTransfer.setData(qd, t.path));
}
function nf(e) {
	return e.dataTransfer?.types.some((e) => e === qd || e === "Files") ?? !1;
}
async function rf(e, t) {
	let n = e.dataTransfer;
	if (!n) return;
	let r = n.getData(qd), i = Array.from(n.files), { signal: a, flow: o } = t, s = o.screenToFlowCoordinate({
		x: e.clientX,
		y: e.clientY
	});
	try {
		if (a.throwIfAborted(), r) {
			let { data: e } = await oe.get("/api/assets/read", {
				params: { path: r },
				responseType: "blob",
				signal: a
			});
			i = [new File([e], r.split("/").pop(), { type: e.type })];
		}
		await af(i, s, t);
	} catch (e) {
		a.aborted || of(e);
	}
}
async function af(e, t, n) {
	let { signal: r, flow: i, availableNodes: a } = n, o = Ve(n.directory), s = [];
	for (let [n, c] of e.entries()) {
		if (r.aborted) break;
		let e = crypto.randomUUID(), l;
		try {
			let { mimeType: u, kind: d, type: f } = Zd(c);
			if (!d || !f) throw Error(X("{0}：该文件类型暂不支持导入画布", { 0: c.name }));
			if (!a.some((e) => e.type === f)) throw Error(X("{0}：请先安装并启用对应的基础节点", { 0: c.name }));
			let p, m;
			d === "text" ? m = await c.text() : (l = await bd(o, e, c), p = {
				dataType: d === "image" ? "IMAGE" : d === "audio" ? "AUDIO" : "VIDEO",
				value: {
					url: l,
					mimeType: u
				}
			}), r.throwIfAborted(), i.addNodes({
				id: e,
				type: f,
				position: {
					x: t.x + n * 32,
					y: t.y + n * 32
				},
				data: d === "text" ? {
					label: c.name,
					textSnapshot: m
				} : {
					label: c.name,
					outputs: { [d]: p }
				}
			}), s.push(e);
		} catch (e) {
			l && await o.remove(l).catch(of), r.aborted || of(e);
		}
	}
	return s;
}
function of(e) {
	se.error(oe.isAxiosError(e) ? e.response?.data.message || e.message : e instanceof Error ? e.message : X("文件导入失败"));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/pages/workspace/panels/canvas/components/assetMenu.vue?vue&type=script&setup=true&lang.ts
var sf = { class: "moveTrigger" }, cf = { class: "moveLabel" }, lf = ["aria-label"], uf = /*#__PURE__*/ ie(/* @__PURE__ */ M({
	__name: "assetMenu",
	props: { entries: {} },
	emits: ["changed"],
	setup(e, { expose: t, emit: n }) {
		let r = e, o = n, s = W(), c = K({ getBoundingClientRect: () => new DOMRect() }), l = K(), u = W(!1), d = W(!1), f = D(() => l.value?.path.split("/").slice(0, -1).join("/") || "."), m = D(() => {
			function e(t) {
				return t.filter((e) => e.type === "directory").flatMap((t) => [{
					label: t.path,
					path: t.path
				}, ...e(t.children ?? [])]);
			}
			return [{
				label: X("素材库根目录"),
				path: "."
			}, ...e(r.entries)];
		});
		function h(e) {
			let t = l.value;
			return e === f.value || t?.type === "directory" && (e === t.path || e.startsWith(t.path + "/"));
		}
		async function g(e, t) {
			s.value?.handleClose(), u.value = !1, l.value = t;
			let n = e.currentTarget, r = e.type === "contextmenu" ? new DOMRect(e.clientX, e.clientY, 0, 0) : n.getBoundingClientRect();
			c.value = { getBoundingClientRect: () => r }, await B(), s.value?.handleOpen();
		}
		function _() {
			u.value = !1, s.value?.handleClose();
		}
		function v(e) {
			e !== "cancel" && e !== "close" && se.error(oe.isAxiosError(e) && e.response?.data.message || e.message);
		}
		async function b(e, t) {
			d.value = !0;
			try {
				await oe.post("/api/assets/rename", {
					path: e.path,
					target: t
				}), o("changed", e.path, t);
			} finally {
				d.value = !1;
			}
		}
		async function x(e) {
			let t = l.value;
			_();
			try {
				await b(t, e === "." ? t.name : e + "/" + t.name);
			} catch (e) {
				v(e);
			}
		}
		async function w() {
			let e = l.value;
			_();
			try {
				let { value: t } = await we.prompt(X("新文件夹将创建在素材库根目录"), X("新建文件夹"), {
					inputValue: "新建文件夹",
					inputPattern: /^[^\\/]+$/,
					inputValidator: (e) => !!e?.trim() || X("请输入文件夹名称"),
					get inputErrorMessage() {
						return X("名称不能包含斜杠");
					},
					get confirmButtonText() {
						return X("创建并移动");
					},
					get cancelButtonText() {
						return X("取消");
					}
				}), n = t.trim();
				await oe.post("/api/assets/mkdir", { path: n }), await b(e, n + "/" + e.name);
			} catch (e) {
				v(e), o("changed");
			}
		}
		async function ee(e) {
			if (e === "move") {
				u.value = !0;
				return;
			}
			let t = l.value, n = f.value;
			_();
			try {
				if (e === "download" && await ze(() => oe.get("/api/assets/read", {
					params: {
						path: t.path,
						download: !0
					},
					responseType: "blob"
				}).then(({ data: e }) => e), t.name), e === "rename") {
					let { value: e } = await we.prompt(X("名称"), X("重命名"), {
						inputValue: t.name,
						inputPattern: /^[^\\/]+$/,
						inputValidator: (e) => !!e?.trim() || X("请输入名称"),
						get inputErrorMessage() {
							return X("名称不能包含斜杠");
						},
						get confirmButtonText() {
							return X("保存");
						},
						get cancelButtonText() {
							return X("取消");
						}
					});
					await b(t, n === "." ? e.trim() : n + "/" + e.trim());
				}
				if (e === "delete") {
					await we.confirm(X("确定删除“{0}”？", { 0: t.name }), X("删除素材"), {
						type: "warning",
						get confirmButtonText() {
							return X("删除");
						},
						get cancelButtonText() {
							return X("取消");
						}
					}), d.value = !0;
					try {
						await oe.delete("/api/assets/remove", { data: { path: t.path } }), o("changed", t.path);
					} finally {
						d.value = !1;
					}
				}
			} catch (e) {
				v(e);
			}
		}
		return t({ openMenu: g }), (e, t) => {
			let n = Te, r = me, o = Oe, f = ge, g = Ce, _ = ve;
			return N(), U(_, {
				ref_key: "menu",
				ref: s,
				trigger: "contextmenu",
				virtualTriggering: "",
				virtualRef: c.value,
				placement: "bottom-start",
				showArrow: !1,
				hideOnClick: !1,
				popperClass: "assetActionMenu",
				onCommand: ee,
				onVisibleChange: t[3] ||= (e) => {
					e || (u.value = !1);
				}
			}, {
				dropdown: R(() => [l.value ? (N(), U(g, { key: 0 }, {
					default: R(() => [
						i(f, {
							command: "move",
							disabled: d.value
						}, {
							default: R(() => [i(o, {
								visible: u.value,
								"onUpdate:visible": t[2] ||= (e) => u.value = e,
								trigger: "hover",
								placement: "right-start",
								width: 220,
								offset: 0,
								showArrow: !1,
								showAfter: 0,
								hideAfter: 150,
								appendTo: ".assetActionMenu"
							}, {
								reference: R(() => [y("span", sf, [y("span", cf, z(p(X)("移动到")), 1), i(p(xe), { size: 14 })])]),
								default: R(() => [y("div", {
									class: "moveDestinations",
									role: "menu",
									"aria-label": p(X)("移动到目录"),
									onClick: t[0] ||= Y(() => {}, ["stop"]),
									onKeydown: t[1] ||= Y(() => {}, ["stop"])
								}, [i(n, {
									text: "",
									icon: p(Pe),
									disabled: d.value,
									role: "menuitem",
									onClick: w
								}, {
									default: R(() => [a(z(p(X)("新建文件夹")), 1)]),
									_: 1
								}, 8, ["icon", "disabled"]), i(r, { maxHeight: "260px" }, {
									default: R(() => [(N(!0), S(I, null, C(m.value, (e) => (N(), U(n, {
										key: e.path,
										text: "",
										icon: p(Se),
										disabled: d.value || h(e.path),
										role: "menuitem",
										title: e.label,
										onClick: (t) => x(e.path)
									}, {
										default: R(() => [a(z(e.label), 1)]),
										_: 2
									}, 1032, [
										"icon",
										"disabled",
										"title",
										"onClick"
									]))), 128))]),
									_: 1
								})], 40, lf)]),
								_: 1
							}, 8, ["visible"])]),
							_: 1
						}, 8, ["disabled"]),
						l.value.type === "file" ? (N(), U(f, {
							key: 0,
							command: "download",
							divided: ""
						}, {
							default: R(() => [a(z(p(X)("下载")), 1)]),
							_: 1
						})) : J("v-if", !0),
						i(f, {
							command: "rename",
							disabled: d.value
						}, {
							default: R(() => [a(z(p(X)("重命名")), 1)]),
							_: 1
						}, 8, ["disabled"]),
						i(f, {
							class: "deleteAction",
							command: "delete",
							disabled: d.value || !!l.value.children?.length,
							title: l.value.children?.length ? p(X)("请先删除文件夹内的素材") : void 0
						}, {
							default: R(() => [a(z(p(X)("删除")), 1)]),
							_: 1
						}, 8, ["disabled", "title"])
					]),
					_: 1
				})) : J("v-if", !0)]),
				_: 1
			}, 8, ["virtualRef"]);
		};
	}
}), [["__scopeId", "data-v-289a31bf"]]), df = ["aria-label"], ff = ["aria-label"], pf = ["disabled"], mf = { class: "assetCount" }, hf = { class: "directoryHeading" }, gf = [
	"title",
	"aria-disabled",
	"onContextmenu"
], _f = { class: "browserMain" }, vf = { class: "browserHeader" }, yf = ["aria-label"], bf = ["disabled"], xf = [
	"disabled",
	"aria-current",
	"onClick"
], Sf = { class: "headingRow" }, Cf = { class: "directoryTitle" }, wf = { class: "titleLine" }, Tf = { key: 0 }, Ef = { class: "headerActions" }, Df = ["aria-label"], Of = ["aria-pressed", "onClick"], kf = {
	key: 0,
	class: "assetGrid"
}, Af = [
	"draggable",
	"onDragstart",
	"onContextmenu"
], jf = { class: "imageError" }, Mf = { class: "playButton" }, Nf = {
	key: 5,
	class: "mediaBadge"
}, Pf = ["title"], Ff = { class: "cardFooter" }, If = ["title"], Lf = {
	key: 1,
	class: "emptyState"
}, Rf = /*#__PURE__*/ ie(/* @__PURE__ */ M({
	__name: "assetBrowser",
	props: /*@__PURE__*/ t({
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
	emits: /*@__PURE__*/ t([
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
	setup(e, { emit: t }) {
		let r = e, o = s(e, "folder"), l = s(e, "searchQuery"), u = s(e, "newFolderName"), d = t, f = W(), m = W("all"), h = D(() => r.folderSaving || r.newFolderParent !== void 0), g = D(() => {
			let e = [];
			function t(n) {
				for (let r of n) r.draft || (e.push(r), r.children && t(r.children));
			}
			return t(r.entries), e;
		}), _ = D(() => g.value.filter((e) => e.type === "file")), b = D(() => g.value.find((e) => e.path === o.value && e.type === "directory")), x = D(() => o.value === "." ? _.value : (b.value?.children ?? []).filter((e) => !e.draft)), w = D(() => x.value.filter((e) => e.type === "file")), ee = D(() => x.value.filter((e) => e.type === "directory")), T = D(() => {
			function e(t) {
				return t.filter((e) => e.type === "directory" && !e.draft).map((t) => ({
					name: t.name,
					path: t.path,
					children: e(t.children ?? []),
					source: t
				}));
			}
			return e(r.entries);
		}), E = D(() => o.value === "." ? [] : o.value.split("/").map((e, t, n) => ({
			name: e,
			path: n.slice(0, t + 1).join("/")
		}))), O = D(() => [
			{
				value: "all",
				label: X("全部"),
				count: w.value.length
			},
			{
				value: "image",
				label: X("图片"),
				count: w.value.filter((e) => r.mediaKind(e) === "image").length
			},
			{
				value: "video",
				label: X("视频"),
				count: w.value.filter((e) => r.mediaKind(e) === "video").length
			},
			{
				value: "audio",
				label: X("音频"),
				count: w.value.filter((e) => r.mediaKind(e) === "audio").length
			},
			{
				value: "other",
				label: X("其他"),
				count: w.value.filter((e) => !r.mediaKind(e)).length
			}
		]), k = D(() => {
			let e = l.value.trim().toLocaleLowerCase();
			return x.value.filter((t) => e && !t.name.toLocaleLowerCase().includes(e) ? !1 : m.value === "all" || t.type === "file" && (r.mediaKind(t) ?? "other") === m.value).toSorted((e, t) => Number(t.type === "directory") - Number(e.type === "directory") || e.name.localeCompare(t.name, "zh-CN", { numeric: !0 }));
		});
		function A(e) {
			j(e.path);
		}
		function j(e) {
			h.value || (o.value = e, m.value = "all");
		}
		function M(e) {
			e.type === "directory" ? j(e.path) : r.canSelect ? !r.selecting && r.canSelect(e) && d("select", e) : r.mediaKind(e) && d("preview", e);
		}
		function P(e) {
			if (e.type === "directory") return X("文件夹");
			let t = r.mediaKind(e);
			return t === "image" ? X("图片") : t === "video" ? X("视频") : t === "audio" ? X("音频") : e.name.split(".").length > 1 ? ae`${e.name.split(".").at(-1)?.toLocaleUpperCase()} 文件` : X("文件");
		}
		return c(() => r.newFolderParent, async (e) => {
			e !== void 0 && (await B(), f.value?.select());
		}, { immediate: !0 }), c(g, () => {
			o.value !== "." && !b.value && (o.value = ".");
		}), (t, r) => {
			let s = ye, c = me, x = Te, D = ue, F = he;
			return N(), S("div", {
				class: "assetBrowser",
				role: "region",
				"aria-label": p(X)("素材库")
			}, [y("aside", {
				class: "browserSidebar",
				"aria-label": p(X)("素材目录")
			}, [
				y("button", {
					class: n(["allAssets", { active: o.value === "." }]),
					type: "button",
					disabled: h.value,
					onClick: r[0] ||= (e) => j(".")
				}, [
					i(p(hd), {
						size: 19,
						"aria-hidden": "true"
					}),
					y("span", null, z(p(X)("全部素材")), 1),
					y("span", mf, z(_.value.length), 1)
				], 10, pf),
				y("div", hf, [y("span", null, z(p(X)("文件夹")), 1), y("span", null, z(g.value.length - _.value.length), 1)]),
				i(c, { class: "directoryScroll" }, {
					default: R(() => [i(s, {
						class: "directoryTree",
						data: T.value,
						nodeKey: "path",
						props: { label: "name" },
						icon: p(xe),
						currentNodeKey: o.value === "." ? void 0 : o.value,
						expandOnClickNode: !1,
						defaultExpandAll: "",
						highlightCurrent: "",
						emptyText: "",
						onNodeClick: A
					}, {
						default: R(({ data: e, node: t }) => [y("span", {
							class: "directoryEntry",
							title: e.name,
							"aria-disabled": h.value,
							onContextmenu: Y((t) => d("menu", t, e.source), ["prevent", "stop"])
						}, [(N(), U(ne(t.expanded && !t.isLeaf ? p(be) : p(Se)), {
							size: 17,
							"aria-hidden": "true"
						})), y("span", null, z(e.name), 1)], 40, gf)]),
						_: 1
					}, 8, [
						"data",
						"icon",
						"currentNodeKey"
					])]),
					_: 1
				})
			], 8, ff), y("section", _f, [
				y("header", vf, [
					y("nav", {
						class: "breadcrumb",
						"aria-label": p(X)("当前目录")
					}, [y("button", {
						type: "button",
						disabled: h.value,
						onClick: r[1] ||= (e) => j(".")
					}, z(p(X)("素材库")), 9, bf), (N(!0), S(I, null, C(E.value, (e) => (N(), S(I, { key: e.path }, [i(p(xe), {
						size: 13,
						"aria-hidden": "true"
					}), y("button", {
						type: "button",
						disabled: h.value,
						"aria-current": e.path === o.value ? "page" : void 0,
						onClick: (t) => j(e.path)
					}, z(e.name), 9, xf)], 64))), 128))], 8, yf),
					y("div", Sf, [y("div", Cf, [y("div", wf, [y("h2", null, z(b.value?.name ?? p(X)("全部素材")), 1), b.value ? (N(), U(x, {
						key: 0,
						class: "directoryMore",
						text: "",
						icon: p(md),
						"aria-label": p(X)("更多 {0}", { 0: b.value.name }),
						title: p(X)("目录操作"),
						onClick: r[2] ||= (e) => d("menu", e, b.value)
					}, null, 8, [
						"icon",
						"aria-label",
						"title"
					])) : J("v-if", !0)]), y("p", null, [a(z(p(X)("{0} 个素材", { 0: w.value.length })), 1), ee.value.length ? (N(), S("span", Tf, z(p(X)("· {0} 个文件夹", { 0: ee.value.length })), 1)) : J("v-if", !0)])]), y("div", Ef, [
						i(D, {
							modelValue: l.value,
							"onUpdate:modelValue": r[3] ||= (e) => l.value = e,
							class: "searchInput",
							prefixIcon: p(Ie),
							placeholder: o.value === "." ? p(X)("搜索全部素材") : p(X)("搜索当前文件夹"),
							"aria-label": p(X)("搜索素材"),
							clearable: "",
							onKeydown: r[4] ||= re(Y((e) => l.value = "", ["stop"]), ["esc"])
						}, null, 8, [
							"modelValue",
							"prefixIcon",
							"placeholder",
							"aria-label"
						]),
						i(x, {
							class: "createButton",
							icon: p(Pe),
							disabled: e.newFolderParent !== void 0 || e.loading,
							onClick: r[5] ||= (e) => d("startFolder")
						}, {
							default: R(() => [a(z(p(X)("新建文件夹")), 1)]),
							_: 1
						}, 8, ["icon", "disabled"]),
						i(x, {
							class: "uploadButton",
							type: "primary",
							icon: p(Re),
							loading: e.uploading,
							disabled: e.newFolderParent !== void 0 || e.loading || e.selecting,
							onClick: r[6] ||= (e) => d("upload")
						}, {
							default: R(() => [a(z(p(X)("本地上传")), 1)]),
							_: 1
						}, 8, [
							"icon",
							"loading",
							"disabled"
						])
					])]),
					y("div", {
						class: "filterRow",
						role: "group",
						"aria-label": p(X)("素材类型")
					}, [(N(!0), S(I, null, C(O.value, (e) => (N(), S("button", {
						key: e.value,
						class: n(["filterButton", { active: m.value === e.value }]),
						type: "button",
						"aria-pressed": m.value === e.value,
						onClick: (t) => m.value = e.value
					}, [a(z(e.label), 1), y("span", null, z(e.count), 1)], 10, Of))), 128))], 8, Df)
				]),
				e.newFolderParent === void 0 ? J("v-if", !0) : (N(), S("form", {
					key: 0,
					class: "newFolderRow",
					onSubmit: r[10] ||= Y((e) => d("saveFolder"), ["prevent"])
				}, [
					i(p(Pe), {
						size: 20,
						"aria-hidden": "true"
					}),
					i(D, {
						ref_key: "folderInput",
						ref: f,
						modelValue: u.value,
						"onUpdate:modelValue": r[7] ||= (e) => u.value = e,
						class: "folderNameInput",
						"aria-label": p(X)("新文件夹名称"),
						disabled: e.folderSaving,
						onKeydown: r[8] ||= re(Y((e) => d("cancelFolder"), ["prevent", "stop"]), ["esc"])
					}, null, 8, [
						"modelValue",
						"aria-label",
						"disabled"
					]),
					i(x, {
						type: "primary",
						nativeType: "submit",
						loading: e.folderSaving,
						disabled: !u.value.trim()
					}, {
						default: R(() => [a(z(p(X)("创建")), 1)]),
						_: 1
					}, 8, ["loading", "disabled"]),
					i(x, {
						text: "",
						disabled: e.folderSaving,
						onClick: r[9] ||= (e) => d("cancelFolder")
					}, {
						default: R(() => [a(z(p(X)("取消")), 1)]),
						_: 1
					}, 8, ["disabled"])
				], 32)),
				v((N(), U(c, {
					class: "assetScroll",
					"aria-label": p(X)("素材列表")
				}, {
					default: R(() => [k.value.length ? (N(), S("div", kf, [(N(!0), S(I, null, C(k.value, (t) => (N(), S("article", {
						key: t.path,
						class: "assetCard",
						draggable: !e.canSelect && t.type === "file",
						onDragstart: (e) => d("drag", e, t),
						onContextmenu: Y((e) => d("menu", e, t), ["prevent", "stop"])
					}, [(N(), U(ne(e.canSelect || t.type === "directory" || e.mediaKind(t) ? "button" : "div"), {
						class: "assetOpen",
						type: e.canSelect || t.type === "directory" || e.mediaKind(t) ? "button" : void 0,
						disabled: t.type === "directory" ? h.value : e.canSelect && (e.selecting || !e.canSelect(t)),
						"aria-label": t.type === "directory" ? p(X)("打开文件夹 {0}", { 0: t.name }) : e.canSelect ? p(X)("引用素材 {0}", { 0: t.name }) : e.mediaKind(t) ? p(X)("预览素材 {0}", { 0: t.name }) : void 0,
						onClick: (e) => M(t)
					}, {
						default: R(() => [y("span", { class: n(["assetVisual", t.type === "directory" ? "folderVisual" : e.mediaKind(t) + "Visual"]) }, [e.mediaKind(t) === "image" ? (N(), U(Wd, {
							key: 0,
							class: "assetImage",
							thumbnail: {
								url: t.path,
								mimeType: p(Kd)({
									name: t.path,
									type: ""
								})
							},
							globalAsset: ""
						}, {
							default: R(() => [y("span", jf, [i(p(je), {
								size: 38,
								"aria-hidden": "true"
							})])]),
							_: 1
						}, 8, ["thumbnail"])) : t.type === "directory" ? (N(), U(p(Se), {
							key: 1,
							size: 58,
							stroke: "1.25",
							"aria-hidden": "true"
						})) : e.mediaKind(t) === "video" ? (N(), S(I, { key: 2 }, [i(Wd, {
							class: "assetVideo",
							thumbnail: {
								url: t.path,
								mimeType: p(Bd)(t.path).mimeType
							},
							globalAsset: ""
						}, {
							default: R(() => [i(p(Ne), {
								class: "mediaBackdrop",
								size: 76,
								stroke: "1",
								"aria-hidden": "true"
							})]),
							_: 1
						}, 8, ["thumbnail"]), y("span", Mf, [i(p(gd), {
							size: 22,
							fill: "currentColor",
							"aria-hidden": "true"
						})])], 64)) : e.mediaKind(t) === "audio" ? (N(), U(p(Me), {
							key: 3,
							size: 52,
							stroke: "1.25",
							"aria-hidden": "true"
						})) : (N(), U(p(Fe), {
							key: 4,
							size: 52,
							stroke: "1.25",
							"aria-hidden": "true"
						})), e.mediaKind(t) ? (N(), S("span", Nf, z(P(t)), 1)) : J("v-if", !0)], 2), y("span", {
							class: "assetName",
							title: t.name
						}, z(t.name), 9, Pf)]),
						_: 2
					}, 1032, [
						"type",
						"disabled",
						"aria-label",
						"onClick"
					])), y("div", Ff, [y("span", {
						class: "assetDetails",
						title: t.path
					}, z(t.type === "directory" ? p(X)("{0} 个项目", { 0: t.children?.length ?? 0 }) : o.value === "." && t.path.includes("/") ? t.path.slice(0, t.path.lastIndexOf("/")) : P(t)), 9, If), i(x, {
						class: "moreButton",
						text: "",
						icon: p(md),
						"aria-label": p(X)("更多 {0}", { 0: t.name }),
						title: p(X)("更多操作"),
						onClick: (e) => d("menu", e, t)
					}, null, 8, [
						"icon",
						"aria-label",
						"title",
						"onClick"
					])])], 40, Af))), 128))])) : e.loading ? J("v-if", !0) : (N(), S("div", Lf, [l.value.trim() ? (N(), U(p(Ie), {
						key: 0,
						size: 40,
						stroke: "1.25",
						"aria-hidden": "true"
					})) : (N(), U(p(Se), {
						key: 1,
						size: 44,
						stroke: "1.25",
						"aria-hidden": "true"
					})), y("span", null, z(l.value.trim() ? p(X)("没有找到匹配的素材") : p(X)("暂无素材")), 1)]))]),
					_: 1
				}, 8, ["aria-label"])), [[F, e.loading]])
			])], 8, df);
		};
	}
}), [["__scopeId", "data-v-e672dff7"]]), zf = { class: "libraryToolbar" }, Bf = [
	"title",
	"draggable",
	"onDragstart",
	"onDblclick",
	"onContextmenu"
], Vf = {
	key: 0,
	class: "fileIcon"
}, Hf = {
	key: 3,
	class: "fileIcon"
}, Uf = {
	key: 5,
	class: "assetName"
}, Wf = {
	key: 0,
	class: "audioPreview"
}, Gf = { class: "audioHeader" }, Kf = ["title"], qf = ["src", "aria-label"], Jf = {
	key: 2,
	role: "status"
}, Yf = ["aria-label", "disabled"], Xf = {
	key: 0,
	class: "assetPreview"
}, Zf = ["src", "aria-label"], Qf = {
	key: 2,
	role: "status"
}, $f = {
	key: 0,
	class: "assetPreview"
}, ep = ["src", "aria-label"], tp = {
	key: 2,
	role: "status"
}, np = { class: "saveLocation" }, rp = { class: "locationHeader" }, ip = ["title"], ap = { class: "saveFolderEntry" }, op = {
	key: 0,
	class: "createFolderRow"
}, sp = /*#__PURE__*/ ie(/* @__PURE__ */ M({
	__name: "assetLibrary",
	props: /*@__PURE__*/ t({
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
	emits: /*@__PURE__*/ t(["select"], ["update:modelValue"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, o = n, l = s(e, "modelValue"), u = W(!1), d = W(!1), f = W([]), m = W(!1), h = W(!1), g = W(), _ = W("."), v = W(""), b = W(), x = W("."), w = W(), ee = W(), T = D(() => x.value === "." ? X("素材库") : X("素材库 / {0}", { 0: x.value.split("/").join(" / ") })), E = W(""), O = W(), k = W(), A = W(), M = W(""), P = W(!1), F = W(), L = W(), { src: te, preparing: V, error: H, handleError: G, handleLoaded: K } = Le(() => L.value?.url, () => L.value?.kind ?? "image");
		c(H, (e) => {
			e && L.value?.kind === "image" && se.error(e);
		});
		let q = 0;
		j(() => {
			q++;
		});
		function ie(e) {
			return window.__deepOperationCanvasApi(`/api/assets/read?path=${encodeURIComponent(e)}`);
		}
		function he(e) {
			if (e.type !== "file" || e.draft) return;
			let t = Kd({
				name: e.name,
				type: ""
			});
			if (t === "audio/pcm") return;
			let n = t.split("/")[0];
			if (n === "image" || n === "video" || n === "audio") return n;
		}
		function ge(e) {
			let t = he(e);
			t && (H.value = "", L.value = {
				name: e.name,
				url: ie(e.path),
				kind: t
			});
		}
		function ve(e, t) {
			t.draft || (e.preventDefault(), e.stopPropagation(), F.value?.openMenu(e, t));
		}
		async function Ce(e, t) {
			e && (_.value === e || _.value.startsWith(e + "/")) && (_.value = t ? t + _.value.slice(e.length) : ".");
			try {
				await Ye();
			} catch (e) {
				Xe(e);
			}
		}
		let we = D(() => {
			function e(t, n) {
				let r = t.map((t) => t.children ? {
					...t,
					children: e(t.children, t.path)
				} : t);
				return A.value === n && r.push({
					name: "新建文件夹",
					path: `${n}/:newFolder`,
					type: "directory",
					draft: !0
				}), r;
			}
			return A.value === void 0 ? f.value : e(f.value, ".");
		});
		function Oe(e, t) {
			return !!t.draft || t.name.toLocaleLowerCase().includes(e.trim().toLocaleLowerCase());
		}
		c(E, (e) => O.value?.filter(e));
		async function ke() {
			E.value = "", A.value = _.value, M.value = "新建文件夹", await B(), O.value?.getNode(_.value)?.expand(), await B(), k.value?.select();
		}
		function ze() {
			A.value = void 0;
		}
		async function He() {
			if (A.value === void 0 || P.value) return;
			let e = M.value.trim();
			if (!e) return ze();
			let t = A.value;
			P.value = !0;
			try {
				await tt(t, e), ze(), await Ye();
			} catch (e) {
				Xe(e), await B(), k.value?.focus();
			} finally {
				P.value = !1;
			}
		}
		let Ue = W([]), We = W(0), Ge, Ke = D(() => Je(f.value)), qe = D(() => {
			let e = Ue.value[We.value]?.output;
			return e ? typeof e.value == "object" ? e.value.url.match(/\.[^./\\]+$/)?.[0] ?? "" : e.dataType === "STRING" ? ".txt" : ".json" : "";
		});
		function Je(e) {
			return e.filter((e) => e.type === "directory").map((e) => ({
				...e,
				children: Je(e.children ?? [])
			}));
		}
		async function Ye() {
			let e = ++q;
			m.value = !0;
			try {
				let { data: t } = await oe.get("/api/assets/list");
				if (e !== q) return;
				f.value = t.data.entries, await B(), e === q && O.value?.filter(E.value);
			} catch (t) {
				if (e === q) throw t;
			} finally {
				e === q && (m.value = !1);
			}
		}
		function Xe(e, t) {
			let n = oe.isAxiosError(e) && e.response?.data.message || e.message;
			se.error(t ? `${t}：${n}` : n);
		}
		async function Ze(e) {
			let t = e.target, n = Array.from(t.files ?? []);
			if (t.value = "", !n.length || h.value) return;
			let r = _.value, i = 0;
			h.value = !0;
			try {
				for (let e of n) try {
					if (e.size > 104857600) throw Error(X("素材文件不能超过 100 MB"));
					let t = r === "." ? e.name : `${r}/${e.name}`;
					await oe.put("/api/assets/save", e, {
						params: { path: t },
						headers: { "Content-Type": "application/octet-stream" }
					}), i++;
				} catch (t) {
					Xe(t, e.name);
				}
				i && (se.success(ae`已上传 ${i} 个素材`), await Ce());
			} finally {
				h.value = !1;
			}
		}
		c(l, (e) => {
			e ? Ye().catch(Xe) : (ze(), L.value = void 0);
		}, { immediate: !0 });
		function Qe(e) {
			if (e.draft) return;
			let t = e.type === "directory" ? e.path : e.path.split("/").slice(0, -1).join("/") || ".";
			_.value = _.value === t ? "." : t;
		}
		async function $e() {
			w.value = "新建文件夹", await B(), ee.value?.select();
		}
		async function et() {
			let e = w.value?.trim();
			if (e && !P.value) {
				P.value = !0;
				try {
					let t = await tt(x.value, e);
					await Ye(), x.value = t, w.value = void 0;
				} catch (e) {
					Xe(e);
				} finally {
					P.value = !1;
				}
			}
		}
		async function tt(e, t) {
			if (/[\\/]/.test(t)) throw Error(X("文件夹名称不能包含斜杠"));
			let n = e === "." ? t : `${e}/${t}`;
			return await oe.post("/api/assets/mkdir", { path: n }), n;
		}
		async function nt(e, t) {
			Ue.value = t, We.value = 0, v.value = e.endsWith(qe.value) ? e : `${e}${qe.value}`, x.value = _.value, w.value = void 0, Ge = r.directory, u.value = !0;
			try {
				await Ye();
			} catch (e) {
				Xe(e);
			}
		}
		async function rt() {
			let e = Ue.value[We.value]?.output, t = v.value.trim();
			if (!e || !t || /[\\/]/.test(t) || d.value || w.value !== void 0) return;
			let n = x.value === "." ? t : `${x.value}/${t}`;
			d.value = !0;
			try {
				let t = typeof e.value == "object" ? await Ve(() => Ge).read(e.value.url) : new Blob([String(e.value)]);
				await oe.put("/api/assets/save", t, {
					params: { path: n },
					headers: { "Content-Type": "application/octet-stream" }
				}), u.value = !1, se.success(X("已保存到素材库")), await Ye();
			} catch (e) {
				Xe(e);
			} finally {
				d.value = !1;
			}
		}
		return t({ openSave: nt }), (t, n) => {
			let r = ue, s = Te, c = me, D = le, j = Ee, B = _e, W = De, q = de, ae = pe, oe = fe, se = ce;
			return N(), S(I, null, [
				l.value && e.expanded ? (N(), U(Rf, {
					key: 0,
					folder: _.value,
					"onUpdate:folder": n[0] ||= (e) => _.value = e,
					searchQuery: E.value,
					"onUpdate:searchQuery": n[1] ||= (e) => E.value = e,
					newFolderName: M.value,
					"onUpdate:newFolderName": n[2] ||= (e) => M.value = e,
					entries: f.value,
					loading: m.value,
					uploading: h.value,
					newFolderParent: A.value,
					folderSaving: P.value,
					mediaKind: he,
					assetUrl: ie,
					canSelect: e.canSelect,
					selecting: e.selecting,
					onSelect: n[3] ||= (e) => o("select", e),
					onUpload: n[4] ||= (e) => g.value?.click(),
					onStartFolder: ke,
					onSaveFolder: He,
					onCancelFolder: ze,
					onPreview: ge,
					onMenu: ve,
					onDrag: p(tf)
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
				])) : l.value ? (N(), U(j, {
					key: 1,
					class: "assetLibrary",
					shadow: "never",
					bodyStyle: { padding: "8px" },
					role: "region",
					"aria-label": p(X)("素材库"),
					onDblclick: n[15] ||= Y(() => {}, ["stop"])
				}, {
					default: R(() => [
						y("div", zf, [
							i(r, {
								modelValue: E.value,
								"onUpdate:modelValue": n[5] ||= (e) => E.value = e,
								class: "searchInput",
								prefixIcon: p(Ie),
								placeholder: p(X)("搜索素材"),
								"aria-label": p(X)("搜索素材"),
								clearable: "",
								onKeydown: n[6] ||= re(Y((e) => E.value = "", ["stop"]), ["esc"])
							}, null, 8, [
								"modelValue",
								"prefixIcon",
								"placeholder",
								"aria-label"
							]),
							i(s, {
								class: "toolbarButton",
								text: "",
								icon: p(Re),
								title: p(X)("本地上传"),
								"aria-label": p(X)("本地上传"),
								loading: h.value,
								disabled: m.value || A.value !== void 0,
								onClick: n[7] ||= (e) => g.value?.click()
							}, null, 8, [
								"icon",
								"title",
								"aria-label",
								"loading",
								"disabled"
							]),
							i(s, {
								class: "toolbarButton",
								text: "",
								icon: p(Pe),
								title: p(X)("新建文件夹"),
								"aria-label": p(X)("新建文件夹"),
								disabled: A.value !== void 0,
								onClick: ke
							}, null, 8, [
								"icon",
								"title",
								"aria-label",
								"disabled"
							]),
							i(s, {
								class: "toolbarButton",
								text: "",
								icon: p(Be),
								title: p(X)("关闭素材库"),
								"aria-label": p(X)("关闭素材库"),
								onClick: n[8] ||= (e) => l.value = !1
							}, null, 8, [
								"icon",
								"title",
								"aria-label"
							])
						]),
						i(c, {
							class: "libraryScroll",
							maxHeight: "min(440px, calc(100dvh - 198px))"
						}, {
							default: R(() => [i(p(ye), {
								ref_key: "assetTree",
								ref: O,
								class: "assetTree",
								data: we.value,
								nodeKey: "path",
								props: { label: "name" },
								icon: p(xe),
								currentNodeKey: _.value === "." ? void 0 : _.value,
								filterNodeMethod: Oe,
								defaultExpandAll: "",
								highlightCurrent: "",
								emptyText: "",
								onNodeClick: Qe
							}, {
								default: R(({ data: e, node: t }) => [y("div", {
									class: "assetEntry",
									title: e.name,
									draggable: e.type === "file",
									onDragstart: Y((t) => p(tf)(t, e), ["stop"]),
									onDblclick: Y((t) => ge(e), ["stop"]),
									onContextmenu: (t) => ve(t, e)
								}, [
									e.type === "directory" ? (N(), S("span", Vf, [(N(), U(ne(t.expanded && !t.isLeaf ? p(be) : p(Se)), {
										size: 18,
										"aria-hidden": "true"
									}))])) : he(e) === "image" ? (N(), U(Wd, {
										key: 1,
										class: "assetThumbnail",
										thumbnail: {
											url: e.path,
											mimeType: p(Kd)({
												name: e.path,
												type: ""
											})
										},
										globalAsset: "",
										onClick: Y((t) => ge(e), ["stop"])
									}, {
										default: R(() => [i(p(je), { size: 18 })]),
										_: 1
									}, 8, ["thumbnail", "onClick"])) : he(e) === "video" ? (N(), U(Wd, {
										key: 2,
										class: "assetThumbnail",
										thumbnail: {
											url: e.path,
											mimeType: p(Bd)(e.path).mimeType
										},
										globalAsset: "",
										onClick: Y((t) => ge(e), ["stop"])
									}, {
										default: R(() => [i(p(Ne), { size: 18 })]),
										_: 1
									}, 8, ["thumbnail", "onClick"])) : (N(), S("span", Hf, [he(e) === "audio" ? (N(), U(p(Me), {
										key: 0,
										size: 18
									})) : (N(), U(p(Fe), {
										key: 1,
										size: 18
									}))])),
									e.draft ? (N(), U(r, {
										key: 4,
										ref_key: "folderInput",
										ref: k,
										modelValue: M.value,
										"onUpdate:modelValue": n[9] ||= (e) => M.value = e,
										class: "folderNameInput",
										size: "small",
										"aria-label": p(X)("文件夹名称"),
										disabled: P.value,
										onClick: n[10] ||= Y(() => {}, ["stop"]),
										onKeydown: [
											n[11] ||= Y(() => {}, ["stop"]),
											re(Y(He, ["prevent"]), ["enter"]),
											re(Y(ze, ["prevent"]), ["esc"])
										],
										onBlur: He
									}, null, 8, [
										"modelValue",
										"aria-label",
										"disabled",
										"onKeydown"
									])) : (N(), S("span", Uf, z(e.name), 1)),
									he(e) ? (N(), U(s, {
										key: 6,
										class: "moreButton",
										text: "",
										icon: p(Ae),
										"aria-label": p(X)("预览 {0}", { 0: e.name }),
										title: p(X)("预览（也可双击素材）"),
										onClick: Y((t) => ge(e), ["stop"])
									}, null, 8, [
										"icon",
										"aria-label",
										"title",
										"onClick"
									])) : J("v-if", !0),
									e.draft ? J("v-if", !0) : (N(), U(s, {
										key: 7,
										class: "moreButton",
										text: "",
										icon: p(md),
										"aria-label": p(X)("更多 {0}", { 0: e.name }),
										title: p(X)("更多"),
										onClick: Y((t) => ve(t, e), ["stop"])
									}, null, 8, [
										"icon",
										"aria-label",
										"title",
										"onClick"
									]))
								], 40, Bf)]),
								_: 1
							}, 8, [
								"data",
								"icon",
								"currentNodeKey"
							])]),
							_: 1
						}),
						L.value?.kind === "audio" ? (N(), S("div", Wf, [
							y("div", Gf, [y("span", { title: L.value.name }, z(L.value.name), 9, Kf), i(s, {
								text: "",
								icon: p(Be),
								"aria-label": p(X)("关闭音频预览"),
								onClick: n[12] ||= (e) => L.value = void 0
							}, null, 8, ["icon", "aria-label"])]),
							p(H) ? (N(), U(D, {
								key: 0,
								title: p(H),
								type: "error",
								closable: !1,
								showIcon: ""
							}, null, 8, ["title"])) : (N(), S("audio", {
								key: 1,
								src: p(te),
								"aria-label": L.value.name,
								controls: "",
								preload: "auto",
								onLoadeddata: n[13] ||= (...e) => p(K) && p(K)(...e),
								onError: n[14] ||= (...e) => p(G) && p(G)(...e)
							}, null, 40, qf)),
							p(V) ? (N(), S("p", Jf, z(p(X)("正在生成兼容预览…")), 1)) : J("v-if", !0)
						])) : J("v-if", !0)
					]),
					_: 1
				}, 8, ["aria-label"])) : J("v-if", !0),
				y("input", {
					ref_key: "fileInput",
					ref: g,
					type: "file",
					multiple: "",
					hidden: "",
					"aria-label": p(X)("选择本地素材"),
					disabled: h.value,
					onChange: Ze
				}, null, 40, Yf),
				l.value ? (N(), U(uf, {
					key: 2,
					ref_key: "assetMenuRef",
					ref: F,
					entries: f.value,
					onChanged: Ce
				}, null, 8, ["entries"])) : J("v-if", !0),
				L.value?.kind === "image" ? (N(), U(B, {
					key: 3,
					urlList: [p(te)],
					teleported: "",
					onError: p(G),
					onClose: n[16] ||= (e) => L.value = void 0
				}, null, 8, ["urlList", "onError"])) : J("v-if", !0),
				i(W, {
					modelValue: L.value?.kind === "video",
					title: L.value?.name,
					width: "min(800px, calc(100vw - 32px))",
					alignCenter: "",
					appendToBody: "",
					destroyOnClose: "",
					"onUpdate:modelValue": n[19] ||= (e) => L.value = void 0
				}, {
					default: R(() => [L.value?.kind === "video" ? (N(), S("div", Xf, [p(H) ? (N(), U(D, {
						key: 0,
						title: p(H),
						type: "error",
						closable: !1,
						showIcon: ""
					}, null, 8, ["title"])) : (N(), S("video", {
						key: 1,
						class: "previewVideo",
						src: p(te),
						"aria-label": L.value.name,
						controls: "",
						playsinline: "",
						preload: "auto",
						onLoadeddata: n[17] ||= (...e) => p(K) && p(K)(...e),
						onError: n[18] ||= (...e) => p(G) && p(G)(...e)
					}, null, 40, Zf)), p(V) ? (N(), S("p", Qf, z(p(X)("正在生成兼容预览…")), 1)) : J("v-if", !0)])) : J("v-if", !0)]),
					_: 1
				}, 8, ["modelValue", "title"]),
				e.expanded ? (N(), U(W, {
					key: 4,
					modelValue: L.value?.kind === "audio",
					title: L.value?.name,
					width: "min(560px, calc(100vw - 32px))",
					alignCenter: "",
					appendToBody: "",
					destroyOnClose: "",
					"onUpdate:modelValue": n[22] ||= (e) => L.value = void 0
				}, {
					default: R(() => [L.value?.kind === "audio" ? (N(), S("div", $f, [p(H) ? (N(), U(D, {
						key: 0,
						title: p(H),
						type: "error",
						closable: !1,
						showIcon: ""
					}, null, 8, ["title"])) : (N(), S("audio", {
						key: 1,
						class: "previewAudio",
						src: p(te),
						"aria-label": L.value.name,
						controls: "",
						preload: "auto",
						onLoadeddata: n[20] ||= (...e) => p(K) && p(K)(...e),
						onError: n[21] ||= (...e) => p(G) && p(G)(...e)
					}, null, 40, ep)), p(V) ? (N(), S("p", tp, z(p(X)("正在生成兼容预览…")), 1)) : J("v-if", !0)])) : J("v-if", !0)]),
					_: 1
				}, 8, ["modelValue", "title"])) : J("v-if", !0),
				i(W, {
					modelValue: u.value,
					"onUpdate:modelValue": n[30] ||= (e) => u.value = e,
					title: p(X)("保存到素材库"),
					width: "460px",
					alignCenter: "",
					appendToBody: "",
					closeOnClickModal: !1,
					onOpened: n[31] ||= (e) => b.value?.select()
				}, {
					footer: R(() => [i(s, {
						disabled: d.value,
						onClick: n[29] ||= (e) => u.value = !1
					}, {
						default: R(() => [a(z(p(X)("取消")), 1)]),
						_: 1
					}, 8, ["disabled"]), i(s, {
						type: "primary",
						loading: d.value,
						disabled: !v.value.trim() || /[\\/]/.test(v.value) || w.value !== void 0,
						onClick: rt
					}, {
						default: R(() => [a(z(p(X)("保存")), 1)]),
						_: 1
					}, 8, ["loading", "disabled"])]),
					default: R(() => [i(se, {
						class: "saveForm",
						labelPosition: "top",
						onSubmit: Y(rt, ["prevent"])
					}, {
						default: R(() => [
							i(q, { label: p(X)("素材名称") }, {
								default: R(() => [i(r, {
									ref_key: "assetNameInput",
									ref: b,
									modelValue: v.value,
									"onUpdate:modelValue": n[23] ||= (e) => v.value = e,
									"aria-label": p(X)("素材名称"),
									placeholder: p(X)("输入完整文件名"),
									disabled: d.value,
									onKeydown: re(Y(rt, ["prevent"]), ["enter"])
								}, null, 8, [
									"modelValue",
									"aria-label",
									"placeholder",
									"disabled",
									"onKeydown"
								])]),
								_: 1
							}, 8, ["label"]),
							Ue.value.length > 1 ? (N(), U(q, {
								key: 0,
								label: p(X)("节点输出")
							}, {
								default: R(() => [i(oe, {
									modelValue: We.value,
									"onUpdate:modelValue": n[24] ||= (e) => We.value = e,
									"aria-label": p(X)("节点输出"),
									disabled: d.value
								}, {
									default: R(() => [(N(!0), S(I, null, C(Ue.value, (e, t) => (N(), U(ae, {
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
							}, 8, ["label"])) : J("v-if", !0),
							y("div", np, [
								y("div", rp, [y("span", null, z(p(X)("保存位置")), 1), i(s, {
									text: "",
									icon: p(Pe),
									disabled: d.value || w.value !== void 0,
									onClick: $e
								}, {
									default: R(() => [a(z(p(X)("新建文件夹")), 1)]),
									_: 1
								}, 8, ["icon", "disabled"])]),
								y("div", {
									class: "locationPath",
									title: T.value
								}, z(T.value), 9, ip),
								i(c, {
									class: "saveFolderScroll",
									maxHeight: "220px"
								}, {
									default: R(() => [i(p(ye), {
										class: "saveFolderTree",
										data: Ke.value,
										nodeKey: "path",
										props: { label: "name" },
										icon: p(xe),
										currentNodeKey: x.value,
										expandOnClickNode: !1,
										defaultExpandAll: "",
										highlightCurrent: "",
										onNodeClick: n[25] ||= (e) => {
											!d.value && w.value === void 0 && (x.value = e.path);
										}
									}, {
										default: R(({ data: e, node: t }) => [y("span", ap, [(N(), U(ne(t.expanded && !t.isLeaf ? p(be) : p(Se)), {
											size: 18,
											"aria-hidden": "true"
										})), y("span", null, z(e.name), 1)])]),
										_: 1
									}, 8, [
										"data",
										"icon",
										"currentNodeKey"
									])]),
									_: 1
								}),
								w.value === void 0 ? J("v-if", !0) : (N(), S("div", op, [
									i(r, {
										ref_key: "saveFolderInput",
										ref: ee,
										modelValue: w.value,
										"onUpdate:modelValue": n[26] ||= (e) => w.value = e,
										"aria-label": p(X)("新文件夹名称"),
										disabled: P.value,
										onKeydown: [re(Y(et, ["prevent"]), ["enter"]), n[27] ||= re(Y((e) => w.value = void 0, ["stop"]), ["esc"])]
									}, null, 8, [
										"modelValue",
										"aria-label",
										"disabled",
										"onKeydown"
									]),
									i(s, {
										loading: P.value,
										disabled: !w.value.trim(),
										onClick: et
									}, {
										default: R(() => [a(z(p(X)("创建")), 1)]),
										_: 1
									}, 8, ["loading", "disabled"]),
									i(s, {
										text: "",
										disabled: P.value,
										onClick: n[28] ||= (e) => w.value = void 0
									}, {
										default: R(() => [a(z(p(X)("取消")), 1)]),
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
export { Zs as A, oc as B, is as C, uu as D, Kl as E, Gs as F, Dl as I, El as L, nc as M, Rc as N, Ys as O, js as P, $ as R, Z as S, sd as T, vd as _, af as a, os as b, zd as c, Rd as d, Md as f, xd as g, jd as h, ef as i, Xs as j, Qs as k, Bd as l, kd as m, rf as n, nf as o, Ad as p, Zd as r, Wd as s, sp as t, Ld as u, hd as v, cd as w, cs as x, md as y, He as z };

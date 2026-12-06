import { n as e } from "./rolldown-runtime-DArdT4gl.js";
import { $n as t, B as n, D as r, E as i, En as a, Ht as o, J as s, L as c, Lt as l, Nt as u, On as d, S as f, St as p, Tn as m, Y as h, _ as g, _n as _, an as v, b as y, bt as b, ct as x, et as S, fn as C, ft as w, g as T, gn as E, gt as D, in as O, it as k, k as A, mt as j, nn as M, nr as N, o as P, pn as F, qt as I, rr as L, rt as R, tt as z, u as B, un as V, v as H, vn as U, wn as W, wt as ee, xn as G, xt as te, y as K } from "./runtime-core.esm-bundler-BCpYRq0v.js";
//#region media-desk/canvas/control.ts
function q(e, t) {
	return t.throwIfAborted(), new Promise((n, r) => {
		let i = () => {}, a = () => {
			i(), r(t.reason);
		};
		t.addEventListener("abort", a, { once: !0 }), i = o(e, (e) => {
			e !== void 0 && (i(), t.removeEventListener("abort", a), n(e));
		}, { flush: "post" });
		let s = typeof e == "function" ? e() : e.value;
		s !== void 0 && (i(), t.removeEventListener("abort", a), n(s));
	});
}
function ne() {}
//#endregion
//#region ../toonflow-integration/node_modules/.bun/@vue-flow+core@1.48.2+7ef784a486a7875f/node_modules/@vue-flow/core/dist/vue-flow-core.mjs
var re = /* @__PURE__ */ e({
	BaseEdge: () => _l,
	BezierEdge: () => Fl,
	ConnectionLineType: () => bo,
	ConnectionMode: () => xo,
	EdgeLabelRenderer: () => pu,
	EdgeText: () => ml,
	ErrorCode: () => X,
	Handle: () => il,
	MarkerType: () => So,
	NodeIdInjection: () => Ec,
	PanOnScrollMode: () => Co,
	Panel: () => bu,
	PanelPosition: () => wo,
	Position: () => J,
	SelectionMode: () => yo,
	SimpleBezierEdge: () => Il,
	SmoothStepEdge: () => Nl,
	StepEdge: () => Pl,
	StraightEdge: () => Ml,
	VueFlow: () => yu,
	VueFlowError: () => Z,
	VueFlowInjection: () => Tc,
	addEdge: () => rs,
	applyChanges: () => Ts,
	applyEdgeChanges: () => Es,
	applyNodeChanges: () => Ds,
	clamp: () => Vo,
	connectionExists: () => ns,
	defaultEdgeTypes: () => Rl,
	defaultNodeTypes: () => Ll,
	getBezierEdgeCenter: () => yl,
	getBezierPath: () => Sl,
	getBoundsofRects: () => us,
	getConnectedEdges: () => ps,
	getIncomers: () => es,
	getMarkerId: () => bs,
	getNodesInside: () => fs,
	getOutgoers: () => $o,
	getRectOfNodes: () => ds,
	getSimpleBezierPath: () => wl,
	getSimpleEdgeCenter: () => vl,
	getSmoothStepPath: () => Al,
	getStraightPath: () => jl,
	getTransformForBounds: () => _s,
	graphPosToZoomedPos: () => as,
	isEdge: () => Wo,
	isErrorOfType: () => qs,
	isGraphEdge: () => Go,
	isGraphNode: () => qo,
	isMacOs: () => Zs,
	isNode: () => Ko,
	pointToRendererPoint: () => os,
	rendererPointToPoint: () => as,
	updateEdge: () => is,
	useConnection: () => xu,
	useEdge: () => Mc,
	useEdgesData: () => Tu,
	useGetPointerPosition: () => Fc,
	useHandle: () => Lc,
	useHandleConnections: () => Su,
	useKeyPress: () => Mo,
	useNode: () => zc,
	useNodeConnections: () => Cu,
	useNodeId: () => Rc,
	useNodesData: () => wu,
	useNodesInitialized: () => mu,
	useVueFlow: () => $,
	useZoomPanHelper: () => Xc,
	wheelDelta: () => xs
});
function ie(e) {
	return v() ? (F(e), !0) : !1;
}
function ae(e) {
	return typeof e == "function" ? e() : d(e);
}
function oe(e) {
	if (!V(e)) return E(e);
	let t = new Proxy({}, {
		get(t, n, r) {
			return d(Reflect.get(e.value, n, r));
		},
		set(t, n, r) {
			return V(e.value[n]) && !V(r) ? e.value[n].value = r : e.value[n] = r, !0;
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
	return E(t);
}
var se = typeof window < "u" && typeof document < "u", ce = (e) => e !== void 0, le = Object.prototype.toString, ue = (e) => le.call(e) === "[object Object]", de = () => {};
function fe(e, t) {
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
var pe = (e) => e();
function me(e = pe) {
	let t = U(!0);
	function n() {
		t.value = !1;
	}
	function r() {
		t.value = !0;
	}
	return {
		isActive: _(t),
		pause: n,
		resume: r,
		eventFilter: (...n) => {
			t.value && e(...n);
		}
	};
}
function he(e, t = !1, n = "Timeout") {
	return new Promise((r, i) => {
		setTimeout(t ? () => i(n) : r, e);
	});
}
function ge(e, t, n = {}) {
	let { eventFilter: r = pe, ...i } = n;
	return o(e, fe(r, t), i);
}
function _e(e, t, n = {}) {
	let { eventFilter: r, ...i } = n, { eventFilter: a, pause: o, resume: s, isActive: c } = me(r);
	return {
		stop: ge(e, t, {
			...i,
			eventFilter: a
		}),
		pause: o,
		resume: s,
		isActive: c
	};
}
function ve(e, t = {}) {
	if (!V(e)) return m(e);
	let n = Array.isArray(e.value) ? Array.from({ length: e.value.length }) : {};
	for (let r in e.value) n[r] = M(() => ({
		get() {
			return e.value[r];
		},
		set(n) {
			if (ae(t.replaceRef) ?? !0) {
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
function ye(e, t = !1) {
	function n(n, { flush: r = "sync", deep: i = !1, timeout: a, throwOnTimeout: s } = {}) {
		let c = null, l = [new Promise((a) => {
			c = o(e, (e) => {
				n(e) !== t && (c?.(), a(e));
			}, {
				flush: r,
				deep: i,
				immediate: !0
			});
		})];
		return a != null && l.push(he(a, s).then(() => ae(e)).finally(() => c?.())), Promise.race(l);
	}
	function r(r, i) {
		if (!V(r)) return n((e) => e === r, i);
		let { flush: a = "sync", deep: s = !1, timeout: c, throwOnTimeout: l } = i ?? {}, u = null, d = [new Promise((n) => {
			u = o([e, r], ([e, r]) => {
				t !== (e === r) && (u?.(), n(e));
			}, {
				flush: a,
				deep: s,
				immediate: !0
			});
		})];
		return c != null && d.push(he(c, l).then(() => ae(e)).finally(() => (u?.(), ae(e)))), Promise.race(d);
	}
	function i(e) {
		return n((e) => !!e, e);
	}
	function a(e) {
		return r(null, e);
	}
	function s(e) {
		return r(void 0, e);
	}
	function c(e) {
		return n(Number.isNaN, e);
	}
	function l(e, t) {
		return n((t) => {
			let n = Array.from(t);
			return n.includes(e) || n.includes(ae(e));
		}, t);
	}
	function u(e) {
		return d(1, e);
	}
	function d(e = 1, t) {
		let r = -1;
		return n(() => (r += 1, r >= e), t);
	}
	return Array.isArray(ae(e)) ? {
		toMatch: n,
		toContains: l,
		changed: u,
		changedTimes: d,
		get not() {
			return ye(e, !t);
		}
	} : {
		toMatch: n,
		toBe: r,
		toBeTruthy: i,
		toBeNull: a,
		toBeNaN: c,
		toBeUndefined: s,
		changed: u,
		changedTimes: d,
		get not() {
			return ye(e, !t);
		}
	};
}
function be(e) {
	return ye(e);
}
function xe(e) {
	let t = ae(e);
	return t?.$el ?? t;
}
var Se = se ? window : void 0;
function Ce(...e) {
	let t, n, r, i;
	if (typeof e[0] == "string" || Array.isArray(e[0]) ? ([n, r, i] = e, t = Se) : [t, n, r, i] = e, !t) return de;
	Array.isArray(n) || (n = [n]), Array.isArray(r) || (r = [r]);
	let a = [], s = () => {
		a.forEach((e) => e()), a.length = 0;
	}, c = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), l = o(() => [xe(t), ae(i)], ([e, t]) => {
		if (s(), !e) return;
		let i = ue(t) ? { ...t } : t;
		a.push(...n.flatMap((t) => r.map((n) => c(e, t, n, i))));
	}, {
		immediate: !0,
		flush: "post"
	}), u = () => {
		l(), s();
	};
	return ie(u), u;
}
function we(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function Te(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = Se, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = we(t);
	return Ce(i, a, (e) => {
		e.repeat && ae(s) || c(e) && n(e);
	}, o);
}
function Ee(e) {
	return JSON.parse(JSON.stringify(e));
}
function De(e, t, n, r = {}) {
	let { clone: i = !1, passive: a = !1, eventName: s, deep: l = !1, defaultValue: u, shouldEmit: d } = r, f = c(), p = n || f?.emit || (f?.$emit)?.bind(f) || (f?.proxy?.$emit)?.bind(f?.proxy), m = s;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => i ? typeof i == "function" ? i(e) : Ee(e) : e, g = () => ce(e[t]) ? h(e[t]) : u, _ = (e) => {
		d ? d(e) && p(m, e) : p(m, e);
	};
	if (a) {
		let n = g(), r = U(n), i = !1;
		return o(() => e[t], (e) => {
			i || (i = !0, r.value = h(e), z(() => i = !1));
		}), o(r, (n) => {
			!i && (n !== e[t] || l) && _(n);
		}, { deep: l }), r;
	}
	return T({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var Oe = { value: () => {} };
function ke() {
	for (var e = 0, t = arguments.length, n = {}, r; e < t; ++e) {
		if (!(r = arguments[e] + "") || r in n || /[\s.]/.test(r)) throw Error("illegal type: " + r);
		n[r] = [];
	}
	return new Ae(n);
}
function Ae(e) {
	this._ = e;
}
function je(e, t) {
	return e.trim().split(/^|\s+/).map(function(e) {
		var n = "", r = e.indexOf(".");
		if (r >= 0 && (n = e.slice(r + 1), e = e.slice(0, r)), e && !t.hasOwnProperty(e)) throw Error("unknown type: " + e);
		return {
			type: e,
			name: n
		};
	});
}
Ae.prototype = ke.prototype = {
	constructor: Ae,
	on: function(e, t) {
		var n = this._, r = je(e + "", n), i, a = -1, o = r.length;
		if (arguments.length < 2) {
			for (; ++a < o;) if ((i = (e = r[a]).type) && (i = Me(n[i], e.name))) return i;
			return;
		}
		if (t != null && typeof t != "function") throw Error("invalid callback: " + t);
		for (; ++a < o;) if (i = (e = r[a]).type) n[i] = Ne(n[i], e.name, t);
		else if (t == null) for (i in n) n[i] = Ne(n[i], e.name, null);
		return this;
	},
	copy: function() {
		var e = {}, t = this._;
		for (var n in t) e[n] = t[n].slice();
		return new Ae(e);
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
function Me(e, t) {
	for (var n = 0, r = e.length, i; n < r; ++n) if ((i = e[n]).name === t) return i.value;
}
function Ne(e, t, n) {
	for (var r = 0, i = e.length; r < i; ++r) if (e[r].name === t) {
		e[r] = Oe, e = e.slice(0, r).concat(e.slice(r + 1));
		break;
	}
	return n != null && e.push({
		name: t,
		value: n
	}), e;
}
var Pe = "http://www.w3.org/1999/xhtml", Fe = {
	svg: "http://www.w3.org/2000/svg",
	xhtml: Pe,
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace",
	xmlns: "http://www.w3.org/2000/xmlns/"
};
function Ie(e) {
	var t = e += "", n = t.indexOf(":");
	return n >= 0 && (t = e.slice(0, n)) !== "xmlns" && (e = e.slice(n + 1)), Fe.hasOwnProperty(t) ? {
		space: Fe[t],
		local: e
	} : e;
}
function Le(e) {
	return function() {
		var t = this.ownerDocument, n = this.namespaceURI;
		return n === Pe && t.documentElement.namespaceURI === Pe ? t.createElement(e) : t.createElementNS(n, e);
	};
}
function Re(e) {
	return function() {
		return this.ownerDocument.createElementNS(e.space, e.local);
	};
}
function ze(e) {
	var t = Ie(e);
	return (t.local ? Re : Le)(t);
}
function Be() {}
function Ve(e) {
	return e == null ? Be : function() {
		return this.querySelector(e);
	};
}
function He(e) {
	typeof e != "function" && (e = Ve(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = Array(o), c, l, u = 0; u < o; ++u) (c = a[u]) && (l = e.call(c, c.__data__, u, a)) && ("__data__" in c && (l.__data__ = c.__data__), s[u] = l);
	return new jn(r, this._parents);
}
function Ue(e) {
	return e == null ? [] : Array.isArray(e) ? e : Array.from(e);
}
function We() {
	return [];
}
function Ge(e) {
	return e == null ? We : function() {
		return this.querySelectorAll(e);
	};
}
function Ke(e) {
	return function() {
		return Ue(e.apply(this, arguments));
	};
}
function qe(e) {
	e = typeof e == "function" ? Ke(e) : Ge(e);
	for (var t = this._groups, n = t.length, r = [], i = [], a = 0; a < n; ++a) for (var o = t[a], s = o.length, c, l = 0; l < s; ++l) (c = o[l]) && (r.push(e.call(c, c.__data__, l, o)), i.push(c));
	return new jn(r, i);
}
function Je(e) {
	return function() {
		return this.matches(e);
	};
}
function Ye(e) {
	return function(t) {
		return t.matches(e);
	};
}
var Xe = Array.prototype.find;
function Ze(e) {
	return function() {
		return Xe.call(this.children, e);
	};
}
function Qe() {
	return this.firstElementChild;
}
function $e(e) {
	return this.select(e == null ? Qe : Ze(typeof e == "function" ? e : Ye(e)));
}
var et = Array.prototype.filter;
function tt() {
	return Array.from(this.children);
}
function nt(e) {
	return function() {
		return et.call(this.children, e);
	};
}
function rt(e) {
	return this.selectAll(e == null ? tt : nt(typeof e == "function" ? e : Ye(e)));
}
function it(e) {
	typeof e != "function" && (e = Je(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = [], c, l = 0; l < o; ++l) (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
	return new jn(r, this._parents);
}
function at(e) {
	return Array(e.length);
}
function ot() {
	return new jn(this._enter || this._groups.map(at), this._parents);
}
function st(e, t) {
	this.ownerDocument = e.ownerDocument, this.namespaceURI = e.namespaceURI, this._next = null, this._parent = e, this.__data__ = t;
}
st.prototype = {
	constructor: st,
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
function ct(e) {
	return function() {
		return e;
	};
}
function lt(e, t, n, r, i, a) {
	for (var o = 0, s, c = t.length, l = a.length; o < l; ++o) (s = t[o]) ? (s.__data__ = a[o], r[o] = s) : n[o] = new st(e, a[o]);
	for (; o < c; ++o) (s = t[o]) && (i[o] = s);
}
function ut(e, t, n, r, i, a, o) {
	var s, c, l = /* @__PURE__ */ new Map(), u = t.length, d = a.length, f = Array(u), p;
	for (s = 0; s < u; ++s) (c = t[s]) && (f[s] = p = o.call(c, c.__data__, s, t) + "", l.has(p) ? i[s] = c : l.set(p, c));
	for (s = 0; s < d; ++s) p = o.call(e, a[s], s, a) + "", (c = l.get(p)) ? (r[s] = c, c.__data__ = a[s], l.delete(p)) : n[s] = new st(e, a[s]);
	for (s = 0; s < u; ++s) (c = t[s]) && l.get(f[s]) === c && (i[s] = c);
}
function dt(e) {
	return e.__data__;
}
function ft(e, t) {
	if (!arguments.length) return Array.from(this, dt);
	var n = t ? ut : lt, r = this._parents, i = this._groups;
	typeof e != "function" && (e = ct(e));
	for (var a = i.length, o = Array(a), s = Array(a), c = Array(a), l = 0; l < a; ++l) {
		var u = r[l], d = i[l], f = d.length, p = pt(e.call(u, u && u.__data__, l, r)), m = p.length, h = s[l] = Array(m), g = o[l] = Array(m);
		n(u, d, h, g, c[l] = Array(f), p, t);
		for (var _ = 0, v = 0, y, b; _ < m; ++_) if (y = h[_]) {
			for (_ >= v && (v = _ + 1); !(b = g[v]) && ++v < m;);
			y._next = b || null;
		}
	}
	return o = new jn(o, r), o._enter = s, o._exit = c, o;
}
function pt(e) {
	return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function mt() {
	return new jn(this._exit || this._groups.map(at), this._parents);
}
function ht(e, t, n) {
	var r = this.enter(), i = this, a = this.exit();
	return typeof e == "function" ? (r = e(r), r &&= r.selection()) : r = r.append(e + ""), t != null && (i = t(i), i &&= i.selection()), n == null ? a.remove() : n(a), r && i ? r.merge(i).order() : i;
}
function gt(e) {
	for (var t = e.selection ? e.selection() : e, n = this._groups, r = t._groups, i = n.length, a = r.length, o = Math.min(i, a), s = Array(i), c = 0; c < o; ++c) for (var l = n[c], u = r[c], d = l.length, f = s[c] = Array(d), p, m = 0; m < d; ++m) (p = l[m] || u[m]) && (f[m] = p);
	for (; c < i; ++c) s[c] = n[c];
	return new jn(s, this._parents);
}
function _t() {
	for (var e = this._groups, t = -1, n = e.length; ++t < n;) for (var r = e[t], i = r.length - 1, a = r[i], o; --i >= 0;) (o = r[i]) && (a && o.compareDocumentPosition(a) ^ 4 && a.parentNode.insertBefore(o, a), a = o);
	return this;
}
function vt(e) {
	e ||= yt;
	function t(t, n) {
		return t && n ? e(t.__data__, n.__data__) : !t - !n;
	}
	for (var n = this._groups, r = n.length, i = Array(r), a = 0; a < r; ++a) {
		for (var o = n[a], s = o.length, c = i[a] = Array(s), l, u = 0; u < s; ++u) (l = o[u]) && (c[u] = l);
		c.sort(t);
	}
	return new jn(i, this._parents).order();
}
function yt(e, t) {
	return e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function bt() {
	var e = arguments[0];
	return arguments[0] = this, e.apply(null, arguments), this;
}
function xt() {
	return Array.from(this);
}
function St() {
	for (var e = this._groups, t = 0, n = e.length; t < n; ++t) for (var r = e[t], i = 0, a = r.length; i < a; ++i) {
		var o = r[i];
		if (o) return o;
	}
	return null;
}
function Ct() {
	let e = 0;
	for (let t of this) ++e;
	return e;
}
function wt() {
	return !this.node();
}
function Tt(e) {
	for (var t = this._groups, n = 0, r = t.length; n < r; ++n) for (var i = t[n], a = 0, o = i.length, s; a < o; ++a) (s = i[a]) && e.call(s, s.__data__, a, i);
	return this;
}
function Et(e) {
	return function() {
		this.removeAttribute(e);
	};
}
function Dt(e) {
	return function() {
		this.removeAttributeNS(e.space, e.local);
	};
}
function Ot(e, t) {
	return function() {
		this.setAttribute(e, t);
	};
}
function kt(e, t) {
	return function() {
		this.setAttributeNS(e.space, e.local, t);
	};
}
function At(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? this.removeAttribute(e) : this.setAttribute(e, n);
	};
}
function jt(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? this.removeAttributeNS(e.space, e.local) : this.setAttributeNS(e.space, e.local, n);
	};
}
function Mt(e, t) {
	var n = Ie(e);
	if (arguments.length < 2) {
		var r = this.node();
		return n.local ? r.getAttributeNS(n.space, n.local) : r.getAttribute(n);
	}
	return this.each((t == null ? n.local ? Dt : Et : typeof t == "function" ? n.local ? jt : At : n.local ? kt : Ot)(n, t));
}
function Nt(e) {
	return e.ownerDocument && e.ownerDocument.defaultView || e.document && e || e.defaultView;
}
function Pt(e) {
	return function() {
		this.style.removeProperty(e);
	};
}
function Ft(e, t, n) {
	return function() {
		this.style.setProperty(e, t, n);
	};
}
function It(e, t, n) {
	return function() {
		var r = t.apply(this, arguments);
		r == null ? this.style.removeProperty(e) : this.style.setProperty(e, r, n);
	};
}
function Lt(e, t, n) {
	return arguments.length > 1 ? this.each((t == null ? Pt : typeof t == "function" ? It : Ft)(e, t, n ?? "")) : Rt(this.node(), e);
}
function Rt(e, t) {
	return e.style.getPropertyValue(t) || Nt(e).getComputedStyle(e, null).getPropertyValue(t);
}
function zt(e) {
	return function() {
		delete this[e];
	};
}
function Bt(e, t) {
	return function() {
		this[e] = t;
	};
}
function Vt(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		n == null ? delete this[e] : this[e] = n;
	};
}
function Ht(e, t) {
	return arguments.length > 1 ? this.each((t == null ? zt : typeof t == "function" ? Vt : Bt)(e, t)) : this.node()[e];
}
function Ut(e) {
	return e.trim().split(/^|\s+/);
}
function Wt(e) {
	return e.classList || new Gt(e);
}
function Gt(e) {
	this._node = e, this._names = Ut(e.getAttribute("class") || "");
}
Gt.prototype = {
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
function Kt(e, t) {
	for (var n = Wt(e), r = -1, i = t.length; ++r < i;) n.add(t[r]);
}
function qt(e, t) {
	for (var n = Wt(e), r = -1, i = t.length; ++r < i;) n.remove(t[r]);
}
function Jt(e) {
	return function() {
		Kt(this, e);
	};
}
function Yt(e) {
	return function() {
		qt(this, e);
	};
}
function Xt(e, t) {
	return function() {
		(t.apply(this, arguments) ? Kt : qt)(this, e);
	};
}
function Zt(e, t) {
	var n = Ut(e + "");
	if (arguments.length < 2) {
		for (var r = Wt(this.node()), i = -1, a = n.length; ++i < a;) if (!r.contains(n[i])) return !1;
		return !0;
	}
	return this.each((typeof t == "function" ? Xt : t ? Jt : Yt)(n, t));
}
function Qt() {
	this.textContent = "";
}
function $t(e) {
	return function() {
		this.textContent = e;
	};
}
function en(e) {
	return function() {
		var t = e.apply(this, arguments);
		this.textContent = t ?? "";
	};
}
function tn(e) {
	return arguments.length ? this.each(e == null ? Qt : (typeof e == "function" ? en : $t)(e)) : this.node().textContent;
}
function nn() {
	this.innerHTML = "";
}
function rn(e) {
	return function() {
		this.innerHTML = e;
	};
}
function an(e) {
	return function() {
		var t = e.apply(this, arguments);
		this.innerHTML = t ?? "";
	};
}
function on(e) {
	return arguments.length ? this.each(e == null ? nn : (typeof e == "function" ? an : rn)(e)) : this.node().innerHTML;
}
function sn() {
	this.nextSibling && this.parentNode.appendChild(this);
}
function cn() {
	return this.each(sn);
}
function ln() {
	this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function un() {
	return this.each(ln);
}
function dn(e) {
	var t = typeof e == "function" ? e : ze(e);
	return this.select(function() {
		return this.appendChild(t.apply(this, arguments));
	});
}
function fn() {
	return null;
}
function pn(e, t) {
	var n = typeof e == "function" ? e : ze(e), r = t == null ? fn : typeof t == "function" ? t : Ve(t);
	return this.select(function() {
		return this.insertBefore(n.apply(this, arguments), r.apply(this, arguments) || null);
	});
}
function mn() {
	var e = this.parentNode;
	e && e.removeChild(this);
}
function hn() {
	return this.each(mn);
}
function gn() {
	var e = this.cloneNode(!1), t = this.parentNode;
	return t ? t.insertBefore(e, this.nextSibling) : e;
}
function _n() {
	var e = this.cloneNode(!0), t = this.parentNode;
	return t ? t.insertBefore(e, this.nextSibling) : e;
}
function vn(e) {
	return this.select(e ? _n : gn);
}
function yn(e) {
	return arguments.length ? this.property("__data__", e) : this.node().__data__;
}
function bn(e) {
	return function(t) {
		e.call(this, t, this.__data__);
	};
}
function xn(e) {
	return e.trim().split(/^|\s+/).map(function(e) {
		var t = "", n = e.indexOf(".");
		return n >= 0 && (t = e.slice(n + 1), e = e.slice(0, n)), {
			type: e,
			name: t
		};
	});
}
function Sn(e) {
	return function() {
		var t = this.__on;
		if (t) {
			for (var n = 0, r = -1, i = t.length, a; n < i; ++n) a = t[n], (!e.type || a.type === e.type) && a.name === e.name ? this.removeEventListener(a.type, a.listener, a.options) : t[++r] = a;
			++r ? t.length = r : delete this.__on;
		}
	};
}
function Cn(e, t, n) {
	return function() {
		var r = this.__on, i, a = bn(t);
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
function wn(e, t, n) {
	var r = xn(e + ""), i, a = r.length, o;
	if (arguments.length < 2) {
		var s = this.node().__on;
		if (s) {
			for (var c = 0, l = s.length, u; c < l; ++c) for (i = 0, u = s[c]; i < a; ++i) if ((o = r[i]).type === u.type && o.name === u.name) return u.value;
		}
		return;
	}
	for (s = t ? Cn : Sn, i = 0; i < a; ++i) this.each(s(r[i], t, n));
	return this;
}
function Tn(e, t, n) {
	var r = Nt(e), i = r.CustomEvent;
	typeof i == "function" ? i = new i(t, n) : (i = r.document.createEvent("Event"), n ? (i.initEvent(t, n.bubbles, n.cancelable), i.detail = n.detail) : i.initEvent(t, !1, !1)), e.dispatchEvent(i);
}
function En(e, t) {
	return function() {
		return Tn(this, e, t);
	};
}
function Dn(e, t) {
	return function() {
		return Tn(this, e, t.apply(this, arguments));
	};
}
function On(e, t) {
	return this.each((typeof t == "function" ? Dn : En)(e, t));
}
function* kn() {
	for (var e = this._groups, t = 0, n = e.length; t < n; ++t) for (var r = e[t], i = 0, a = r.length, o; i < a; ++i) (o = r[i]) && (yield o);
}
var An = [null];
function jn(e, t) {
	this._groups = e, this._parents = t;
}
function Mn() {
	return new jn([[document.documentElement]], An);
}
function Nn() {
	return this;
}
jn.prototype = Mn.prototype = {
	constructor: jn,
	select: He,
	selectAll: qe,
	selectChild: $e,
	selectChildren: rt,
	filter: it,
	data: ft,
	enter: ot,
	exit: mt,
	join: ht,
	merge: gt,
	selection: Nn,
	order: _t,
	sort: vt,
	call: bt,
	nodes: xt,
	node: St,
	size: Ct,
	empty: wt,
	each: Tt,
	attr: Mt,
	style: Lt,
	property: Ht,
	classed: Zt,
	text: tn,
	html: on,
	raise: cn,
	lower: un,
	append: dn,
	insert: pn,
	remove: hn,
	clone: vn,
	datum: yn,
	on: wn,
	dispatch: On,
	[Symbol.iterator]: kn
};
function Pn(e) {
	return typeof e == "string" ? new jn([[document.querySelector(e)]], [document.documentElement]) : new jn([[e]], An);
}
function Fn(e) {
	let t;
	for (; t = e.sourceEvent;) e = t;
	return e;
}
function In(e, t) {
	if (e = Fn(e), t === void 0 && (t = e.currentTarget), t) {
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
var Ln = { passive: !1 }, Rn = {
	capture: !0,
	passive: !1
};
function zn(e) {
	e.stopImmediatePropagation();
}
function Bn(e) {
	e.preventDefault(), e.stopImmediatePropagation();
}
function Vn(e) {
	var t = e.document.documentElement, n = Pn(e).on("dragstart.drag", Bn, Rn);
	"onselectstart" in t ? n.on("selectstart.drag", Bn, Rn) : (t.__noselect = t.style.MozUserSelect, t.style.MozUserSelect = "none");
}
function Hn(e, t) {
	var n = e.document.documentElement, r = Pn(e).on("dragstart.drag", null);
	t && (r.on("click.drag", Bn, Rn), setTimeout(function() {
		r.on("click.drag", null);
	}, 0)), "onselectstart" in n ? r.on("selectstart.drag", null) : (n.style.MozUserSelect = n.__noselect, delete n.__noselect);
}
var Un = (e) => () => e;
function Wn(e, { sourceEvent: t, subject: n, target: r, identifier: i, active: a, x: o, y: s, dx: c, dy: l, dispatch: u }) {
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
Wn.prototype.on = function() {
	var e = this._.on.apply(this._, arguments);
	return e === this._ ? this : e;
};
function Gn(e) {
	return !e.ctrlKey && !e.button;
}
function Kn() {
	return this.parentNode;
}
function qn(e, t) {
	return t ?? {
		x: e.x,
		y: e.y
	};
}
function Jn() {
	return navigator.maxTouchPoints || "ontouchstart" in this;
}
function Yn() {
	var e = Gn, t = Kn, n = qn, r = Jn, i = {}, a = ke("start", "drag", "end"), o = 0, s, c, l, u, d = 0;
	function f(e) {
		e.on("mousedown.drag", p).filter(r).on("touchstart.drag", g).on("touchmove.drag", _, Ln).on("touchend.drag touchcancel.drag", v).style("touch-action", "none").style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
	}
	function p(n, r) {
		if (!u && e.call(this, n, r)) {
			var i = y(this, t.call(this, n, r), n, r, "mouse");
			i && (Pn(n.view).on("mousemove.drag", m, Rn).on("mouseup.drag", h, Rn), Vn(n.view), zn(n), l = !1, s = n.clientX, c = n.clientY, i("start", n));
		}
	}
	function m(e) {
		if (Bn(e), !l) {
			var t = e.clientX - s, n = e.clientY - c;
			l = t * t + n * n > d;
		}
		i.mouse("drag", e);
	}
	function h(e) {
		Pn(e.view).on("mousemove.drag mouseup.drag", null), Hn(e.view, l), Bn(e), i.mouse("end", e);
	}
	function g(n, r) {
		if (e.call(this, n, r)) for (var i = n.changedTouches, a = t.call(this, n, r), o = i.length, s = 0, c; s < o; ++s) (c = y(this, a, n, r, i[s].identifier, i[s])) && (zn(n), c("start", n, i[s]));
	}
	function _(e) {
		for (var t = e.changedTouches, n = t.length, r = 0, a; r < n; ++r) (a = i[t[r].identifier]) && (Bn(e), a("drag", e, t[r]));
	}
	function v(e) {
		var t = e.changedTouches, n = t.length, r, a;
		for (u && clearTimeout(u), u = setTimeout(function() {
			u = null;
		}, 500), r = 0; r < n; ++r) (a = i[t[r].identifier]) && (zn(e), a("end", e, t[r]));
	}
	function y(e, t, r, s, c, l) {
		var u = a.copy(), d = In(l || r, t), p, m, h;
		if ((h = n.call(e, new Wn("beforestart", {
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
				case "drag": d = In(l || a, t), _ = o;
			}
			u.call(r, e, new Wn(r, {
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
		return arguments.length ? (e = typeof t == "function" ? t : Un(!!t), f) : e;
	}, f.container = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : Un(e), f) : t;
	}, f.subject = function(e) {
		return arguments.length ? (n = typeof e == "function" ? e : Un(e), f) : n;
	}, f.touchable = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : Un(!!e), f) : r;
	}, f.on = function() {
		var e = a.on.apply(a, arguments);
		return e === a ? f : e;
	}, f.clickDistance = function(e) {
		return arguments.length ? (d = (e = +e) * e, f) : Math.sqrt(d);
	}, f;
}
function Xn(e, t, n) {
	e.prototype = t.prototype = n, n.constructor = e;
}
function Zn(e, t) {
	var n = Object.create(e.prototype);
	for (var r in t) n[r] = t[r];
	return n;
}
function Qn() {}
var $n = .7, er = 1 / $n, tr = "\\s*([+-]?\\d+)\\s*", nr = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", rr = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", ir = /^#([0-9a-f]{3,8})$/, ar = RegExp(`^rgb\\(${tr},${tr},${tr}\\)$`), or = RegExp(`^rgb\\(${rr},${rr},${rr}\\)$`), sr = RegExp(`^rgba\\(${tr},${tr},${tr},${nr}\\)$`), cr = RegExp(`^rgba\\(${rr},${rr},${rr},${nr}\\)$`), lr = RegExp(`^hsl\\(${nr},${rr},${rr}\\)$`), ur = RegExp(`^hsla\\(${nr},${rr},${rr},${nr}\\)$`), dr = {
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
Xn(Qn, gr, {
	copy(e) {
		return Object.assign(new this.constructor(), this, e);
	},
	displayable() {
		return this.rgb().displayable();
	},
	hex: fr,
	formatHex: fr,
	formatHex8: pr,
	formatHsl: mr,
	formatRgb: hr,
	toString: hr
});
function fr() {
	return this.rgb().formatHex();
}
function pr() {
	return this.rgb().formatHex8();
}
function mr() {
	return kr(this).formatHsl();
}
function hr() {
	return this.rgb().formatRgb();
}
function gr(e) {
	var t, n;
	return e = (e + "").trim().toLowerCase(), (t = ir.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? _r(t) : n === 3 ? new xr(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? vr(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? vr(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = ar.exec(e)) ? new xr(t[1], t[2], t[3], 1) : (t = or.exec(e)) ? new xr(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = sr.exec(e)) ? vr(t[1], t[2], t[3], t[4]) : (t = cr.exec(e)) ? vr(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = lr.exec(e)) ? Or(t[1], t[2] / 100, t[3] / 100, 1) : (t = ur.exec(e)) ? Or(t[1], t[2] / 100, t[3] / 100, t[4]) : dr.hasOwnProperty(e) ? _r(dr[e]) : e === "transparent" ? new xr(NaN, NaN, NaN, 0) : null;
}
function _r(e) {
	return new xr(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function vr(e, t, n, r) {
	return r <= 0 && (e = t = n = NaN), new xr(e, t, n, r);
}
function yr(e) {
	return e instanceof Qn || (e = gr(e)), e ? (e = e.rgb(), new xr(e.r, e.g, e.b, e.opacity)) : new xr();
}
function br(e, t, n, r) {
	return arguments.length === 1 ? yr(e) : new xr(e, t, n, r ?? 1);
}
function xr(e, t, n, r) {
	this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
Xn(xr, br, Zn(Qn, {
	brighter(e) {
		return e = e == null ? er : er ** +e, new xr(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? $n : $n ** +e, new xr(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	rgb() {
		return this;
	},
	clamp() {
		return new xr(Er(this.r), Er(this.g), Er(this.b), Tr(this.opacity));
	},
	displayable() {
		return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
	},
	hex: Sr,
	formatHex: Sr,
	formatHex8: Cr,
	formatRgb: wr,
	toString: wr
}));
function Sr() {
	return `#${Dr(this.r)}${Dr(this.g)}${Dr(this.b)}`;
}
function Cr() {
	return `#${Dr(this.r)}${Dr(this.g)}${Dr(this.b)}${Dr((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function wr() {
	let e = Tr(this.opacity);
	return `${e === 1 ? "rgb(" : "rgba("}${Er(this.r)}, ${Er(this.g)}, ${Er(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Tr(e) {
	return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Er(e) {
	return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Dr(e) {
	return e = Er(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Or(e, t, n, r) {
	return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new jr(e, t, n, r);
}
function kr(e) {
	if (e instanceof jr) return new jr(e.h, e.s, e.l, e.opacity);
	if (e instanceof Qn || (e = gr(e)), !e) return new jr();
	if (e instanceof jr) return e;
	e = e.rgb();
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = NaN, s = a - i, c = (a + i) / 2;
	return s ? (o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4, s /= c < .5 ? a + i : 2 - a - i, o *= 60) : s = c > 0 && c < 1 ? 0 : o, new jr(o, s, c, e.opacity);
}
function Ar(e, t, n, r) {
	return arguments.length === 1 ? kr(e) : new jr(e, t, n, r ?? 1);
}
function jr(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
Xn(jr, Ar, Zn(Qn, {
	brighter(e) {
		return e = e == null ? er : er ** +e, new jr(this.h, this.s, this.l * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? $n : $n ** +e, new jr(this.h, this.s, this.l * e, this.opacity);
	},
	rgb() {
		var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < .5 ? n : 1 - n) * t, i = 2 * n - r;
		return new xr(Pr(e >= 240 ? e - 240 : e + 120, i, r), Pr(e, i, r), Pr(e < 120 ? e + 240 : e - 120, i, r), this.opacity);
	},
	clamp() {
		return new jr(Mr(this.h), Nr(this.s), Nr(this.l), Tr(this.opacity));
	},
	displayable() {
		return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
	},
	formatHsl() {
		let e = Tr(this.opacity);
		return `${e === 1 ? "hsl(" : "hsla("}${Mr(this.h)}, ${Nr(this.s) * 100}%, ${Nr(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
	}
}));
function Mr(e) {
	return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Nr(e) {
	return Math.max(0, Math.min(1, e || 0));
}
function Pr(e, t, n) {
	return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
var Fr = (e) => () => e;
function Ir(e, t) {
	return function(n) {
		return e + n * t;
	};
}
function Lr(e, t, n) {
	return e **= +n, t = t ** +n - e, n = 1 / n, function(r) {
		return (e + r * t) ** +n;
	};
}
function Rr(e) {
	return (e = +e) == 1 ? zr : function(t, n) {
		return n - t ? Lr(t, n, e) : Fr(isNaN(t) ? n : t);
	};
}
function zr(e, t) {
	var n = t - e;
	return n ? Ir(e, n) : Fr(isNaN(e) ? t : e);
}
var Br = function e(t) {
	var n = Rr(t);
	function r(e, t) {
		var r = n((e = br(e)).r, (t = br(t)).r), i = n(e.g, t.g), a = n(e.b, t.b), o = zr(e.opacity, t.opacity);
		return function(t) {
			return e.r = r(t), e.g = i(t), e.b = a(t), e.opacity = o(t), e + "";
		};
	}
	return r.gamma = e, r;
}(1);
function Vr(e, t) {
	t ||= [];
	var n = e ? Math.min(t.length, e.length) : 0, r = t.slice(), i;
	return function(a) {
		for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
		return r;
	};
}
function Hr(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function Ur(e, t) {
	for (var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = Array(r), a = Array(n), o = 0; o < r; ++o) i[o] = Qr(e[o], t[o]);
	for (; o < n; ++o) a[o] = t[o];
	return function(e) {
		for (o = 0; o < r; ++o) a[o] = i[o](e);
		return a;
	};
}
function Wr(e, t) {
	var n = /* @__PURE__ */ new Date();
	return e = +e, t = +t, function(r) {
		return n.setTime(e * (1 - r) + t * r), n;
	};
}
function Gr(e, t) {
	return e = +e, t = +t, function(n) {
		return e * (1 - n) + t * n;
	};
}
function Kr(e, t) {
	var n = {}, r = {}, i;
	for (i in (typeof e != "object" || !e) && (e = {}), (typeof t != "object" || !t) && (t = {}), t) i in e ? n[i] = Qr(e[i], t[i]) : r[i] = t[i];
	return function(e) {
		for (i in n) r[i] = n[i](e);
		return r;
	};
}
var qr = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, Jr = new RegExp(qr.source, "g");
function Yr(e) {
	return function() {
		return e;
	};
}
function Xr(e) {
	return function(t) {
		return e(t) + "";
	};
}
function Zr(e, t) {
	var n = qr.lastIndex = Jr.lastIndex = 0, r, i, a, o = -1, s = [], c = [];
	for (e += "", t += ""; (r = qr.exec(e)) && (i = Jr.exec(t));) (a = i.index) > n && (a = t.slice(n, a), s[o] ? s[o] += a : s[++o] = a), (r = r[0]) === (i = i[0]) ? s[o] ? s[o] += i : s[++o] = i : (s[++o] = null, c.push({
		i: o,
		x: Gr(r, i)
	})), n = Jr.lastIndex;
	return n < t.length && (a = t.slice(n), s[o] ? s[o] += a : s[++o] = a), s.length < 2 ? c[0] ? Xr(c[0].x) : Yr(t) : (t = c.length, function(e) {
		for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
		return s.join("");
	});
}
function Qr(e, t) {
	var n = typeof t, r;
	return t == null || n === "boolean" ? Fr(t) : (n === "number" ? Gr : n === "string" ? (r = gr(t)) ? (t = r, Br) : Zr : t instanceof gr ? Br : t instanceof Date ? Wr : Hr(t) ? Vr : Array.isArray(t) ? Ur : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? Kr : Gr)(e, t);
}
var $r = 180 / Math.PI, ei = {
	translateX: 0,
	translateY: 0,
	rotate: 0,
	skewX: 0,
	scaleX: 1,
	scaleY: 1
};
function ti(e, t, n, r, i, a) {
	var o, s, c;
	return (o = Math.sqrt(e * e + t * t)) && (e /= o, t /= o), (c = e * n + t * r) && (n -= e * c, r -= t * c), (s = Math.sqrt(n * n + r * r)) && (n /= s, r /= s, c /= s), e * r < t * n && (e = -e, t = -t, c = -c, o = -o), {
		translateX: i,
		translateY: a,
		rotate: Math.atan2(t, e) * $r,
		skewX: Math.atan(c) * $r,
		scaleX: o,
		scaleY: s
	};
}
var ni;
function ri(e) {
	let t = new (typeof DOMMatrix == "function" ? DOMMatrix : WebKitCSSMatrix)(e + "");
	return t.isIdentity ? ei : ti(t.a, t.b, t.c, t.d, t.e, t.f);
}
function ii(e) {
	return e == null || (ni ||= document.createElementNS("http://www.w3.org/2000/svg", "g"), ni.setAttribute("transform", e), !(e = ni.transform.baseVal.consolidate())) ? ei : (e = e.matrix, ti(e.a, e.b, e.c, e.d, e.e, e.f));
}
function ai(e, t, n, r) {
	function i(e) {
		return e.length ? e.pop() + " " : "";
	}
	function a(e, r, i, a, o, s) {
		if (e !== i || r !== a) {
			var c = o.push("translate(", null, t, null, n);
			s.push({
				i: c - 4,
				x: Gr(e, i)
			}, {
				i: c - 2,
				x: Gr(r, a)
			});
		} else (i || a) && o.push("translate(" + i + t + a + n);
	}
	function o(e, t, n, a) {
		e === t ? t && n.push(i(n) + "rotate(" + t + r) : (e - t > 180 ? t += 360 : t - e > 180 && (e += 360), a.push({
			i: n.push(i(n) + "rotate(", null, r) - 2,
			x: Gr(e, t)
		}));
	}
	function s(e, t, n, a) {
		e === t ? t && n.push(i(n) + "skewX(" + t + r) : a.push({
			i: n.push(i(n) + "skewX(", null, r) - 2,
			x: Gr(e, t)
		});
	}
	function c(e, t, n, r, a, o) {
		if (e !== n || t !== r) {
			var s = a.push(i(a) + "scale(", null, ",", null, ")");
			o.push({
				i: s - 4,
				x: Gr(e, n)
			}, {
				i: s - 2,
				x: Gr(t, r)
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
var oi = ai(ri, "px, ", "px)", "deg)"), si = ai(ii, ", ", ")", ")"), ci = 1e-12;
function li(e) {
	return ((e = Math.exp(e)) + 1 / e) / 2;
}
function ui(e) {
	return ((e = Math.exp(e)) - 1 / e) / 2;
}
function di(e) {
	return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
var fi = function e(t, n, r) {
	function i(e, i) {
		var a = e[0], o = e[1], s = e[2], c = i[0], l = i[1], u = i[2], d = c - a, f = l - o, p = d * d + f * f, m, h;
		if (p < ci) h = Math.log(u / s) / t, m = function(e) {
			return [
				a + e * d,
				o + e * f,
				s * Math.exp(t * e * h)
			];
		};
		else {
			var g = Math.sqrt(p), _ = (u * u - s * s + r * p) / (2 * s * n * g), v = (u * u - s * s - r * p) / (2 * u * n * g), y = Math.log(Math.sqrt(_ * _ + 1) - _);
			h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t, m = function(e) {
				var r = e * h, i = li(y), c = s / (n * g) * (i * di(t * r + y) - ui(y));
				return [
					a + c * d,
					o + c * f,
					s * i / li(t * r + y)
				];
			};
		}
		return m.duration = h * 1e3 * t / Math.SQRT2, m;
	}
	return i.rho = function(t) {
		var n = Math.max(.001, +t), r = n * n;
		return e(n, r, r * r);
	}, i;
}(Math.SQRT2, 2, 4), pi = 0, mi = 0, hi = 0, gi = 1e3, _i, vi, yi = 0, bi = 0, xi = 0, Si = typeof performance == "object" && performance.now ? performance : Date, Ci = typeof window == "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(e) {
	setTimeout(e, 17);
};
function wi() {
	return bi ||= (Ci(Ti), Si.now() + xi);
}
function Ti() {
	bi = 0;
}
function Ei() {
	this._call = this._time = this._next = null;
}
Ei.prototype = Di.prototype = {
	constructor: Ei,
	restart: function(e, t, n) {
		if (typeof e != "function") throw TypeError("callback is not a function");
		n = (n == null ? wi() : +n) + (t == null ? 0 : +t), !this._next && vi !== this && (vi ? vi._next = this : _i = this, vi = this), this._call = e, this._time = n, Mi();
	},
	stop: function() {
		this._call && (this._call = null, this._time = Infinity, Mi());
	}
};
function Di(e, t, n) {
	var r = new Ei();
	return r.restart(e, t, n), r;
}
function Oi() {
	wi(), ++pi;
	for (var e = _i, t; e;) (t = bi - e._time) >= 0 && e._call.call(void 0, t), e = e._next;
	--pi;
}
function ki() {
	bi = (yi = Si.now()) + xi, pi = mi = 0;
	try {
		Oi();
	} finally {
		pi = 0, ji(), bi = 0;
	}
}
function Ai() {
	var e = Si.now(), t = e - yi;
	t > gi && (xi -= t, yi = e);
}
function ji() {
	for (var e, t = _i, n, r = Infinity; t;) t._call ? (r > t._time && (r = t._time), e = t, t = t._next) : (n = t._next, t._next = null, t = e ? e._next = n : _i = n);
	vi = e, Mi(r);
}
function Mi(e) {
	pi || (mi &&= clearTimeout(mi), e - bi > 24 ? (e < Infinity && (mi = setTimeout(ki, e - Si.now() - xi)), hi &&= clearInterval(hi)) : (hi ||= (yi = Si.now(), setInterval(Ai, gi)), pi = 1, Ci(ki)));
}
function Ni(e, t, n) {
	var r = new Ei();
	return t = t == null ? 0 : +t, r.restart((n) => {
		r.stop(), e(n + t);
	}, t, n), r;
}
var Pi = ke("start", "end", "cancel", "interrupt"), Fi = [], Ii = 0, Li = 1, Ri = 2, zi = 3, Bi = 4, Vi = 5, Hi = 6;
function Ui(e, t, n, r, i, a) {
	var o = e.__transition;
	if (!o) e.__transition = {};
	else if (n in o) return;
	qi(e, n, {
		name: t,
		index: r,
		group: i,
		on: Pi,
		tween: Fi,
		time: a.time,
		delay: a.delay,
		duration: a.duration,
		ease: a.ease,
		timer: null,
		state: Ii
	});
}
function Wi(e, t) {
	var n = Ki(e, t);
	if (n.state > Ii) throw Error("too late; already scheduled");
	return n;
}
function Gi(e, t) {
	var n = Ki(e, t);
	if (n.state > zi) throw Error("too late; already running");
	return n;
}
function Ki(e, t) {
	var n = e.__transition;
	if (!n || !(n = n[t])) throw Error("transition not found");
	return n;
}
function qi(e, t, n) {
	var r = e.__transition, i;
	r[t] = n, n.timer = Di(a, 0, n.time);
	function a(e) {
		n.state = Li, n.timer.restart(o, n.delay, n.time), n.delay <= e && o(e - n.delay);
	}
	function o(a) {
		var l, u, d, f;
		if (n.state !== Li) return c();
		for (l in r) if (f = r[l], f.name === n.name) {
			if (f.state === zi) return Ni(o);
			f.state === Bi ? (f.state = Hi, f.timer.stop(), f.on.call("interrupt", e, e.__data__, f.index, f.group), delete r[l]) : +l < t && (f.state = Hi, f.timer.stop(), f.on.call("cancel", e, e.__data__, f.index, f.group), delete r[l]);
		}
		if (Ni(function() {
			n.state === zi && (n.state = Bi, n.timer.restart(s, n.delay, n.time), s(a));
		}), n.state = Ri, n.on.call("start", e, e.__data__, n.index, n.group), n.state === Ri) {
			for (n.state = zi, i = Array(d = n.tween.length), l = 0, u = -1; l < d; ++l) (f = n.tween[l].value.call(e, e.__data__, n.index, n.group)) && (i[++u] = f);
			i.length = u + 1;
		}
	}
	function s(t) {
		for (var r = t < n.duration ? n.ease.call(null, t / n.duration) : (n.timer.restart(c), n.state = Vi, 1), a = -1, o = i.length; ++a < o;) i[a].call(e, r);
		n.state === Vi && (n.on.call("end", e, e.__data__, n.index, n.group), c());
	}
	function c() {
		for (var i in n.state = Hi, n.timer.stop(), delete r[t], r) return;
		delete e.__transition;
	}
}
function Ji(e, t) {
	var n = e.__transition, r, i, a = !0, o;
	if (n) {
		for (o in t = t == null ? null : t + "", n) {
			if ((r = n[o]).name !== t) {
				a = !1;
				continue;
			}
			i = r.state > Ri && r.state < Vi, r.state = Hi, r.timer.stop(), r.on.call(i ? "interrupt" : "cancel", e, e.__data__, r.index, r.group), delete n[o];
		}
		a && delete e.__transition;
	}
}
function Yi(e) {
	return this.each(function() {
		Ji(this, e);
	});
}
function Xi(e, t) {
	var n, r;
	return function() {
		var i = Gi(this, e), a = i.tween;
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
function Zi(e, t, n) {
	var r, i;
	if (typeof n != "function") throw Error();
	return function() {
		var a = Gi(this, e), o = a.tween;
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
function Qi(e, t) {
	var n = this._id;
	if (e += "", arguments.length < 2) {
		for (var r = Ki(this.node(), n).tween, i = 0, a = r.length, o; i < a; ++i) if ((o = r[i]).name === e) return o.value;
		return null;
	}
	return this.each((t == null ? Xi : Zi)(n, e, t));
}
function $i(e, t, n) {
	var r = e._id;
	return e.each(function() {
		var e = Gi(this, r);
		(e.value ||= {})[t] = n.apply(this, arguments);
	}), function(e) {
		return Ki(e, r).value[t];
	};
}
function ea(e, t) {
	var n;
	return (typeof t == "number" ? Gr : t instanceof gr ? Br : (n = gr(t)) ? (t = n, Br) : Zr)(e, t);
}
function ta(e) {
	return function() {
		this.removeAttribute(e);
	};
}
function na(e) {
	return function() {
		this.removeAttributeNS(e.space, e.local);
	};
}
function ra(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = this.getAttribute(e);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function ia(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = this.getAttributeNS(e.space, e.local);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function aa(e, t, n) {
	var r, i, a;
	return function() {
		var o, s = n(this), c;
		return s == null ? void this.removeAttribute(e) : (o = this.getAttribute(e), c = s + "", o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s)));
	};
}
function oa(e, t, n) {
	var r, i, a;
	return function() {
		var o, s = n(this), c;
		return s == null ? void this.removeAttributeNS(e.space, e.local) : (o = this.getAttributeNS(e.space, e.local), c = s + "", o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s)));
	};
}
function sa(e, t) {
	var n = Ie(e), r = n === "transform" ? si : ea;
	return this.attrTween(e, typeof t == "function" ? (n.local ? oa : aa)(n, r, $i(this, "attr." + e, t)) : t == null ? (n.local ? na : ta)(n) : (n.local ? ia : ra)(n, r, t));
}
function ca(e, t) {
	return function(n) {
		this.setAttribute(e, t.call(this, n));
	};
}
function la(e, t) {
	return function(n) {
		this.setAttributeNS(e.space, e.local, t.call(this, n));
	};
}
function ua(e, t) {
	var n, r;
	function i() {
		var i = t.apply(this, arguments);
		return i !== r && (n = (r = i) && la(e, i)), n;
	}
	return i._value = t, i;
}
function da(e, t) {
	var n, r;
	function i() {
		var i = t.apply(this, arguments);
		return i !== r && (n = (r = i) && ca(e, i)), n;
	}
	return i._value = t, i;
}
function fa(e, t) {
	var n = "attr." + e;
	if (arguments.length < 2) return (n = this.tween(n)) && n._value;
	if (t == null) return this.tween(n, null);
	if (typeof t != "function") throw Error();
	var r = Ie(e);
	return this.tween(n, (r.local ? ua : da)(r, t));
}
function pa(e, t) {
	return function() {
		Wi(this, e).delay = +t.apply(this, arguments);
	};
}
function ma(e, t) {
	return t = +t, function() {
		Wi(this, e).delay = t;
	};
}
function ha(e) {
	var t = this._id;
	return arguments.length ? this.each((typeof e == "function" ? pa : ma)(t, e)) : Ki(this.node(), t).delay;
}
function ga(e, t) {
	return function() {
		Gi(this, e).duration = +t.apply(this, arguments);
	};
}
function _a(e, t) {
	return t = +t, function() {
		Gi(this, e).duration = t;
	};
}
function va(e) {
	var t = this._id;
	return arguments.length ? this.each((typeof e == "function" ? ga : _a)(t, e)) : Ki(this.node(), t).duration;
}
function ya(e, t) {
	if (typeof t != "function") throw Error();
	return function() {
		Gi(this, e).ease = t;
	};
}
function ba(e) {
	var t = this._id;
	return arguments.length ? this.each(ya(t, e)) : Ki(this.node(), t).ease;
}
function xa(e, t) {
	return function() {
		var n = t.apply(this, arguments);
		if (typeof n != "function") throw Error();
		Gi(this, e).ease = n;
	};
}
function Sa(e) {
	if (typeof e != "function") throw Error();
	return this.each(xa(this._id, e));
}
function Ca(e) {
	typeof e != "function" && (e = Je(e));
	for (var t = this._groups, n = t.length, r = Array(n), i = 0; i < n; ++i) for (var a = t[i], o = a.length, s = r[i] = [], c, l = 0; l < o; ++l) (c = a[l]) && e.call(c, c.__data__, l, a) && s.push(c);
	return new Qa(r, this._parents, this._name, this._id);
}
function wa(e) {
	if (e._id !== this._id) throw Error();
	for (var t = this._groups, n = e._groups, r = t.length, i = n.length, a = Math.min(r, i), o = Array(r), s = 0; s < a; ++s) for (var c = t[s], l = n[s], u = c.length, d = o[s] = Array(u), f, p = 0; p < u; ++p) (f = c[p] || l[p]) && (d[p] = f);
	for (; s < r; ++s) o[s] = t[s];
	return new Qa(o, this._parents, this._name, this._id);
}
function Ta(e) {
	return (e + "").trim().split(/^|\s+/).every(function(e) {
		var t = e.indexOf(".");
		return t >= 0 && (e = e.slice(0, t)), !e || e === "start";
	});
}
function Ea(e, t, n) {
	var r, i, a = Ta(t) ? Wi : Gi;
	return function() {
		var o = a(this, e), s = o.on;
		s !== r && (i = (r = s).copy()).on(t, n), o.on = i;
	};
}
function Da(e, t) {
	var n = this._id;
	return arguments.length < 2 ? Ki(this.node(), n).on.on(e) : this.each(Ea(n, e, t));
}
function Oa(e) {
	return function() {
		var t = this.parentNode;
		for (var n in this.__transition) if (+n !== e) return;
		t && t.removeChild(this);
	};
}
function ka() {
	return this.on("end.remove", Oa(this._id));
}
function Aa(e) {
	var t = this._name, n = this._id;
	typeof e != "function" && (e = Ve(e));
	for (var r = this._groups, i = r.length, a = Array(i), o = 0; o < i; ++o) for (var s = r[o], c = s.length, l = a[o] = Array(c), u, d, f = 0; f < c; ++f) (u = s[f]) && (d = e.call(u, u.__data__, f, s)) && ("__data__" in u && (d.__data__ = u.__data__), l[f] = d, Ui(l[f], t, n, f, l, Ki(u, n)));
	return new Qa(a, this._parents, t, n);
}
function ja(e) {
	var t = this._name, n = this._id;
	typeof e != "function" && (e = Ge(e));
	for (var r = this._groups, i = r.length, a = [], o = [], s = 0; s < i; ++s) for (var c = r[s], l = c.length, u, d = 0; d < l; ++d) if (u = c[d]) {
		for (var f = e.call(u, u.__data__, d, c), p, m = Ki(u, n), h = 0, g = f.length; h < g; ++h) (p = f[h]) && Ui(p, t, n, h, f, m);
		a.push(f), o.push(u);
	}
	return new Qa(a, o, t, n);
}
var Ma = Mn.prototype.constructor;
function Na() {
	return new Ma(this._groups, this._parents);
}
function Pa(e, t) {
	var n, r, i;
	return function() {
		var a = Rt(this, e), o = (this.style.removeProperty(e), Rt(this, e));
		return a === o ? null : a === n && o === r ? i : i = t(n = a, r = o);
	};
}
function Fa(e) {
	return function() {
		this.style.removeProperty(e);
	};
}
function Ia(e, t, n) {
	var r, i = n + "", a;
	return function() {
		var o = Rt(this, e);
		return o === i ? null : o === r ? a : a = t(r = o, n);
	};
}
function La(e, t, n) {
	var r, i, a;
	return function() {
		var o = Rt(this, e), s = n(this), c = s + "";
		return s ?? (c = s = (this.style.removeProperty(e), Rt(this, e))), o === c ? null : o === r && c === i ? a : (i = c, a = t(r = o, s));
	};
}
function Ra(e, t) {
	var n, r, i, a = "style." + t, o = "end." + a, s;
	return function() {
		var c = Gi(this, e), l = c.on, u = c.value[a] == null ? s ||= Fa(t) : void 0;
		(l !== n || i !== u) && (r = (n = l).copy()).on(o, i = u), c.on = r;
	};
}
function za(e, t, n) {
	var r = (e += "") == "transform" ? oi : ea;
	return t == null ? this.styleTween(e, Pa(e, r)).on("end.style." + e, Fa(e)) : typeof t == "function" ? this.styleTween(e, La(e, r, $i(this, "style." + e, t))).each(Ra(this._id, e)) : this.styleTween(e, Ia(e, r, t), n).on("end.style." + e, null);
}
function Ba(e, t, n) {
	return function(r) {
		this.style.setProperty(e, t.call(this, r), n);
	};
}
function Va(e, t, n) {
	var r, i;
	function a() {
		var a = t.apply(this, arguments);
		return a !== i && (r = (i = a) && Ba(e, a, n)), r;
	}
	return a._value = t, a;
}
function Ha(e, t, n) {
	var r = "style." + (e += "");
	if (arguments.length < 2) return (r = this.tween(r)) && r._value;
	if (t == null) return this.tween(r, null);
	if (typeof t != "function") throw Error();
	return this.tween(r, Va(e, t, n ?? ""));
}
function Ua(e) {
	return function() {
		this.textContent = e;
	};
}
function Wa(e) {
	return function() {
		var t = e(this);
		this.textContent = t ?? "";
	};
}
function Ga(e) {
	return this.tween("text", typeof e == "function" ? Wa($i(this, "text", e)) : Ua(e == null ? "" : e + ""));
}
function Ka(e) {
	return function(t) {
		this.textContent = e.call(this, t);
	};
}
function qa(e) {
	var t, n;
	function r() {
		var r = e.apply(this, arguments);
		return r !== n && (t = (n = r) && Ka(r)), t;
	}
	return r._value = e, r;
}
function Ja(e) {
	var t = "text";
	if (arguments.length < 1) return (t = this.tween(t)) && t._value;
	if (e == null) return this.tween(t, null);
	if (typeof e != "function") throw Error();
	return this.tween(t, qa(e));
}
function Ya() {
	for (var e = this._name, t = this._id, n = $a(), r = this._groups, i = r.length, a = 0; a < i; ++a) for (var o = r[a], s = o.length, c, l = 0; l < s; ++l) if (c = o[l]) {
		var u = Ki(c, t);
		Ui(c, e, n, l, o, {
			time: u.time + u.delay + u.duration,
			delay: 0,
			duration: u.duration,
			ease: u.ease
		});
	}
	return new Qa(r, this._parents, e, n);
}
function Xa() {
	var e, t, n = this, r = n._id, i = n.size();
	return new Promise(function(a, o) {
		var s = { value: o }, c = { value: function() {
			--i === 0 && a();
		} };
		n.each(function() {
			var n = Gi(this, r), i = n.on;
			i !== e && (t = (e = i).copy(), t._.cancel.push(s), t._.interrupt.push(s), t._.end.push(c)), n.on = t;
		}), i === 0 && a();
	});
}
var Za = 0;
function Qa(e, t, n, r) {
	this._groups = e, this._parents = t, this._name = n, this._id = r;
}
function $a() {
	return ++Za;
}
var eo = Mn.prototype;
Qa.prototype = {
	constructor: Qa,
	select: Aa,
	selectAll: ja,
	selectChild: eo.selectChild,
	selectChildren: eo.selectChildren,
	filter: Ca,
	merge: wa,
	selection: Na,
	transition: Ya,
	call: eo.call,
	nodes: eo.nodes,
	node: eo.node,
	size: eo.size,
	empty: eo.empty,
	each: eo.each,
	on: Da,
	attr: sa,
	attrTween: fa,
	style: za,
	styleTween: Ha,
	text: Ga,
	textTween: Ja,
	remove: ka,
	tween: Qi,
	delay: ha,
	duration: va,
	ease: ba,
	easeVarying: Sa,
	end: Xa,
	[Symbol.iterator]: eo[Symbol.iterator]
};
function to(e) {
	return ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
}
var no = {
	time: null,
	delay: 0,
	duration: 250,
	ease: to
};
function ro(e, t) {
	for (var n; !(n = e.__transition) || !(n = n[t]);) if (!(e = e.parentNode)) throw Error(`transition ${t} not found`);
	return n;
}
function io(e) {
	var t, n;
	e instanceof Qa ? (t = e._id, e = e._name) : (t = $a(), (n = no).time = wi(), e = e == null ? null : e + "");
	for (var r = this._groups, i = r.length, a = 0; a < i; ++a) for (var o = r[a], s = o.length, c, l = 0; l < s; ++l) (c = o[l]) && Ui(c, e, t, l, o, n || ro(c, t));
	return new Qa(r, this._parents, e, t);
}
Mn.prototype.interrupt = Yi, Mn.prototype.transition = io;
var ao = (e) => () => e;
function oo(e, { sourceEvent: t, target: n, transform: r, dispatch: i }) {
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
function so(e, t, n) {
	this.k = e, this.x = t, this.y = n;
}
so.prototype = {
	constructor: so,
	scale: function(e) {
		return e === 1 ? this : new so(this.k * e, this.x, this.y);
	},
	translate: function(e, t) {
		return e === 0 & t === 0 ? this : new so(this.k, this.x + this.k * e, this.y + this.k * t);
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
var co = new so(1, 0, 0);
so.prototype;
function lo(e) {
	e.stopImmediatePropagation();
}
function uo(e) {
	e.preventDefault(), e.stopImmediatePropagation();
}
function fo(e) {
	return (!e.ctrlKey || e.type === "wheel") && !e.button;
}
function po() {
	var e = this;
	return e instanceof SVGElement ? (e = e.ownerSVGElement || e, e.hasAttribute("viewBox") ? (e = e.viewBox.baseVal, [[e.x, e.y], [e.x + e.width, e.y + e.height]]) : [[0, 0], [e.width.baseVal.value, e.height.baseVal.value]]) : [[0, 0], [e.clientWidth, e.clientHeight]];
}
function mo() {
	return this.__zoom || co;
}
function ho(e) {
	return -e.deltaY * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002) * (e.ctrlKey ? 10 : 1);
}
function go() {
	return navigator.maxTouchPoints || "ontouchstart" in this;
}
function _o(e, t, n) {
	var r = e.invertX(t[0][0]) - n[0][0], i = e.invertX(t[1][0]) - n[1][0], a = e.invertY(t[0][1]) - n[0][1], o = e.invertY(t[1][1]) - n[1][1];
	return e.translate(i > r ? (r + i) / 2 : Math.min(0, r) || Math.max(0, i), o > a ? (a + o) / 2 : Math.min(0, a) || Math.max(0, o));
}
function vo() {
	var e = fo, t = po, n = _o, r = ho, i = go, a = [0, Infinity], o = [[-Infinity, -Infinity], [Infinity, Infinity]], s = 250, c = fi, l = ke("start", "zoom", "end"), u, d, f, p = 500, m = 150, h = 0, g = 10;
	function _(e) {
		e.property("__zoom", mo).on("wheel.zoom", w, { passive: !1 }).on("mousedown.zoom", T).on("dblclick.zoom", E).filter(i).on("touchstart.zoom", D).on("touchmove.zoom", O).on("touchend.zoom touchcancel.zoom", k).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
	}
	_.transform = function(e, t, n, r) {
		var i = e.selection ? e.selection() : e;
		i.property("__zoom", mo), e === i ? i.interrupt().each(function() {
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
			return n(co.translate(c[0], c[1]).scale(s.k).translate(typeof r == "function" ? -r.apply(this, arguments) : -r, typeof i == "function" ? -i.apply(this, arguments) : -i), e, o);
		}, a, s);
	};
	function v(e, t) {
		return t = Math.max(a[0], Math.min(a[1], t)), t === e.k ? e : new so(t, e.x, e.y);
	}
	function y(e, t, n) {
		var r = t[0] - n[0] * e.k, i = t[1] - n[1] * e.k;
		return r === e.x && i === e.y ? e : new so(e.k, r, i);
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
					e = new so(n, l[0] - t[0] * n, l[1] - t[1] * n);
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
			var t = Pn(this.that).datum();
			l.call(e, this.that, new oo(e, {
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
		var s = S(this, i).event(t), c = this.__zoom, l = Math.max(a[0], Math.min(a[1], c.k * 2 ** r.apply(this, arguments))), u = In(t);
		if (s.wheel) (s.mouse[0][0] !== u[0] || s.mouse[0][1] !== u[1]) && (s.mouse[1] = c.invert(s.mouse[0] = u)), clearTimeout(s.wheel);
		else if (c.k === l) return;
		else s.mouse = [u, c.invert(u)], Ji(this), s.start();
		uo(t), s.wheel = setTimeout(d, m), s.zoom("mouse", n(y(v(c, l), s.mouse[0], s.mouse[1]), s.extent, o));
		function d() {
			s.wheel = null, s.end();
		}
	}
	function T(t, ...r) {
		if (f || !e.apply(this, arguments)) return;
		var i = t.currentTarget, a = S(this, r, !0).event(t), s = Pn(t.view).on("mousemove.zoom", d, !0).on("mouseup.zoom", p, !0), c = In(t, i), l = t.clientX, u = t.clientY;
		Vn(t.view), lo(t), a.mouse = [c, this.__zoom.invert(c)], Ji(this), a.start();
		function d(e) {
			if (uo(e), !a.moved) {
				var t = e.clientX - l, r = e.clientY - u;
				a.moved = t * t + r * r > h;
			}
			a.event(e).zoom("mouse", n(y(a.that.__zoom, a.mouse[0] = In(e, i), a.mouse[1]), a.extent, o));
		}
		function p(e) {
			s.on("mousemove.zoom mouseup.zoom", null), Hn(e.view, a.moved), uo(e), a.event(e).end();
		}
	}
	function E(r, ...i) {
		if (e.apply(this, arguments)) {
			var a = this.__zoom, c = In(r.changedTouches ? r.changedTouches[0] : r, this), l = a.invert(c), u = a.k * (r.shiftKey ? .5 : 2), d = n(y(v(a, u), c, l), t.apply(this, i), o);
			uo(r), s > 0 ? Pn(this).transition().duration(s).call(x, d, c, r) : Pn(this).call(_.transform, d, c, r);
		}
	}
	function D(t, ...n) {
		if (e.apply(this, arguments)) {
			var r = t.touches, i = r.length, a = S(this, n, t.changedTouches.length === i).event(t), o, s, c, l;
			for (lo(t), s = 0; s < i; ++s) c = r[s], l = In(c, this), l = [
				l,
				this.__zoom.invert(l),
				c.identifier
			], a.touch0 ? !a.touch1 && a.touch0[2] !== l[2] && (a.touch1 = l, a.taps = 0) : (a.touch0 = l, o = !0, a.taps = 1 + !!u);
			u &&= clearTimeout(u), o && (a.taps < 2 && (d = l[0], u = setTimeout(function() {
				u = null;
			}, p)), Ji(this), a.start());
		}
	}
	function O(e, ...t) {
		if (this.__zooming) {
			var r = S(this, t).event(e), i = e.changedTouches, a = i.length, s, c, l, u;
			for (uo(e), s = 0; s < a; ++s) c = i[s], l = In(c, this), r.touch0 && r.touch0[2] === c.identifier ? r.touch0[0] = l : r.touch1 && r.touch1[2] === c.identifier && (r.touch1[0] = l);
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
			for (lo(e), f && clearTimeout(f), f = setTimeout(function() {
				f = null;
			}, p), a = 0; a < i; ++a) o = r[a], n.touch0 && n.touch0[2] === o.identifier ? delete n.touch0 : n.touch1 && n.touch1[2] === o.identifier && delete n.touch1;
			if (n.touch1 && !n.touch0 && (n.touch0 = n.touch1, delete n.touch1), n.touch0) n.touch0[1] = this.__zoom.invert(n.touch0[0]);
			else if (n.end(), n.taps === 2 && (o = In(o, this), Math.hypot(d[0] - o[0], d[1] - o[1]) < g)) {
				var s = Pn(this).on("dblclick.zoom");
				s && s.apply(this, arguments);
			}
		}
	}
	return _.wheelDelta = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : ao(+e), _) : r;
	}, _.filter = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : ao(!!t), _) : e;
	}, _.touchable = function(e) {
		return arguments.length ? (i = typeof e == "function" ? e : ao(!!e), _) : i;
	}, _.extent = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : ao([[+e[0][0], +e[0][1]], [+e[1][0], +e[1][1]]]), _) : t;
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
var J = /* @__PURE__ */ ((e) => (e.Left = "left", e.Top = "top", e.Right = "right", e.Bottom = "bottom", e))(J || {}), yo = /* @__PURE__ */ ((e) => (e.Partial = "partial", e.Full = "full", e))(yo || {}), bo = /* @__PURE__ */ ((e) => (e.Bezier = "default", e.SimpleBezier = "simple-bezier", e.Straight = "straight", e.Step = "step", e.SmoothStep = "smoothstep", e))(bo || {}), xo = /* @__PURE__ */ ((e) => (e.Strict = "strict", e.Loose = "loose", e))(xo || {}), So = /* @__PURE__ */ ((e) => (e.Arrow = "arrow", e.ArrowClosed = "arrowclosed", e))(So || {}), Co = /* @__PURE__ */ ((e) => (e.Free = "free", e.Vertical = "vertical", e.Horizontal = "horizontal", e))(Co || {}), wo = /* @__PURE__ */ ((e) => (e.TopLeft = "top-left", e.TopCenter = "top-center", e.TopRight = "top-right", e.BottomLeft = "bottom-left", e.BottomCenter = "bottom-center", e.BottomRight = "bottom-right", e))(wo || {}), To = [
	"INPUT",
	"SELECT",
	"TEXTAREA"
], Eo = typeof document < "u" ? document : null;
function Do(e) {
	let t = e.composedPath?.call(e)?.[0] || e.target, n = typeof t?.hasAttribute == "function" && t.hasAttribute("contenteditable"), r = typeof t?.closest == "function" ? t.closest(".nokey") : null;
	return To.includes(t?.nodeName) || n || !!r;
}
function Oo(e) {
	return e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
}
function ko(e, t, n, r) {
	let i = t.replace("+", "\n").replace("\n\n", "\n+").split("\n").map((e) => e.trim().toLowerCase());
	if (i.length === 1) return e.toLowerCase() === t.toLowerCase();
	r || n.add(e.toLowerCase());
	let a = i.every((e, t) => n.has(e) && Array.from(n.values())[t] === i[t]);
	return r && n.delete(e.toLowerCase()), a;
}
function Ao(e, t) {
	return (n) => {
		if (!n.code && !n.key) return !1;
		let r = jo(n.code, e);
		return Array.isArray(e) ? e.some((e) => ko(n[r], e, t, n.type === "keyup")) : ko(n[r], e, t, n.type === "keyup");
	};
}
function jo(e, t) {
	return t.includes(e) ? "code" : "key";
}
function Mo(e, t) {
	let n = T(() => a(t?.target) ?? Eo), r = G(a(e) === !0), i = !1, s = /* @__PURE__ */ new Set(), c = u(a(e));
	o(() => a(e), (e, t) => {
		typeof t == "boolean" && typeof e != "boolean" && l(), c = u(e);
	}, { immediate: !0 }), Ce(["blur", "contextmenu"], l), Te((...e) => c(...e), (e) => {
		let n = a(t?.actInsideInputWithModifier) ?? !0, o = a(t?.preventDefault) ?? !1;
		if (i = Oo(e), (!i || i && !n) && Do(e)) return;
		let s = e.composedPath?.call(e)?.[0] || e.target, c = s?.nodeName === "BUTTON" || s?.nodeName === "A";
		!o && (i || !c) && e.preventDefault(), r.value = !0;
	}, {
		eventName: "keydown",
		target: n
	}), Te((...e) => c(...e), (e) => {
		let n = a(t?.actInsideInputWithModifier) ?? !0;
		if (r.value) {
			if ((!i || i && !n) && Do(e)) return;
			i = !1, r.value = !1;
		}
	}, {
		eventName: "keyup",
		target: n
	});
	function l() {
		i = !1, s.clear(), r.value = a(e) === !0;
	}
	function u(e) {
		return e === null ? (l(), () => !1) : typeof e == "boolean" ? (l(), r.value = e, () => !1) : Array.isArray(e) || typeof e == "string" ? Ao(e, s) : e;
	}
	return r;
}
var No = "vue-flow__node-desc", Po = "vue-flow__edge-desc", Fo = "vue-flow__aria-live", Io = [
	"Enter",
	" ",
	"Escape"
], Lo = {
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
function Ro(e) {
	return {
		...e.computedPosition || {
			x: 0,
			y: 0
		},
		width: e.dimensions.width || 0,
		height: e.dimensions.height || 0
	};
}
function zo(e, t) {
	let n = Math.max(0, Math.min(e.x + e.width, t.x + t.width) - Math.max(e.x, t.x)), r = Math.max(0, Math.min(e.y + e.height, t.y + t.height) - Math.max(e.y, t.y));
	return Math.ceil(n * r);
}
function Bo(e) {
	return {
		width: e.offsetWidth,
		height: e.offsetHeight
	};
}
function Vo(e, t = 0, n = 1) {
	return Math.min(Math.max(e, t), n);
}
function Ho(e, t) {
	return {
		x: Vo(e.x, t[0][0], t[1][0]),
		y: Vo(e.y, t[0][1], t[1][1])
	};
}
function Uo(e) {
	let t = e.getRootNode();
	return "elementFromPoint" in t ? t : window.document;
}
function Wo(e) {
	return e && typeof e == "object" && "id" in e && "source" in e && "target" in e;
}
function Go(e) {
	return Wo(e) && "sourceNode" in e && "targetNode" in e;
}
function Ko(e) {
	return e && typeof e == "object" && "id" in e && "position" in e && !Wo(e);
}
function qo(e) {
	return Ko(e) && "computedPosition" in e;
}
function Jo(e) {
	return !Number.isNaN(e) && Number.isFinite(e);
}
function Yo(e) {
	return Jo(e.width) && Jo(e.height) && Jo(e.x) && Jo(e.y);
}
function Xo(e, t, n) {
	let r = {
		id: e.id.toString(),
		type: e.type ?? "default",
		dimensions: C({
			width: 0,
			height: 0
		}),
		computedPosition: C({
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
		data: Q(e.data) ? e.data : {},
		events: C(Q(e.events) ? e.events : {})
	};
	return Object.assign(t ?? r, e, {
		id: e.id.toString(),
		parentNode: n
	});
}
function Zo(e, t, n) {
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
		data: Q(e.data) ? e.data : {},
		events: C(Q(e.events) ? e.events : {}),
		label: e.label ?? "",
		interactionWidth: e.interactionWidth ?? n?.interactionWidth,
		...n ?? {}
	};
	return Object.assign(t ?? r, e, { id: e.id.toString() });
}
function Qo(e, t, n, r) {
	let i = typeof e == "string" ? e : e.id, a = /* @__PURE__ */ new Set(), o = r === "source" ? "target" : "source";
	for (let e of n) e[o] === i && a.add(e[r]);
	return t.filter((e) => a.has(e.id));
}
function $o(...e) {
	if (e.length === 3) {
		let [t, n, r] = e;
		return Qo(t, n, r, "target");
	}
	let [t, n] = e, r = typeof t == "string" ? t : t.id;
	return n.filter((e) => Wo(e) && e.source === r).map((e) => n.find((t) => Ko(t) && t.id === e.target));
}
function es(...e) {
	if (e.length === 3) {
		let [t, n, r] = e;
		return Qo(t, n, r, "source");
	}
	let [t, n] = e, r = typeof t == "string" ? t : t.id;
	return n.filter((e) => Wo(e) && e.target === r).map((e) => n.find((t) => Ko(t) && t.id === e.source));
}
function ts({ source: e, sourceHandle: t, target: n, targetHandle: r }) {
	return `vueflow__edge-${e}${t ?? ""}-${n}${r ?? ""}`;
}
function ns(e, t) {
	return t.some((t) => Wo(t) && t.source === e.source && t.target === e.target && (t.sourceHandle === e.sourceHandle || !t.sourceHandle && !e.sourceHandle) && (t.targetHandle === e.targetHandle || !t.targetHandle && !e.targetHandle));
}
function rs(e, t, n) {
	if (!e.source || !e.target) return fc("Can't create edge. An edge needs a source and a target."), t;
	let r;
	return r = Wo(e) ? { ...e } : {
		...e,
		id: ts(e)
	}, r = Zo(r, void 0, n), ns(r, t) || t.push(r), t;
}
function is(e, t, n) {
	if (!t.source || !t.target) return fc("Can't create new edge. An edge needs a source and a target."), n;
	let r = n.find((t) => Wo(t) && t.id === e.id);
	if (!r) return fc(`The old edge with id=${e.id} does not exist.`), n;
	let i = {
		...e,
		id: ts(t),
		source: t.source,
		target: t.target,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle
	};
	return n.splice(n.indexOf(r), 1, i), n.filter((t) => t.id !== e.id);
}
function as({ x: e, y: t }, { x: n, y: r, zoom: i }) {
	return {
		x: e * i + n,
		y: t * i + r
	};
}
function os({ x: e, y: t }, { x: n, y: r, zoom: i }, a = !1, o = [1, 1]) {
	let s = {
		x: (e - n) / i,
		y: (t - r) / i
	};
	return a ? $s(s, o) : s;
}
function ss(e, t) {
	return {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		x2: Math.max(e.x2, t.x2),
		y2: Math.max(e.y2, t.y2)
	};
}
function cs({ x: e, y: t, width: n, height: r }) {
	return {
		x: e,
		y: t,
		x2: e + n,
		y2: t + r
	};
}
function ls({ x: e, y: t, x2: n, y2: r }) {
	return {
		x: e,
		y: t,
		width: n - e,
		height: r - t
	};
}
function us(e, t) {
	return ls(ss(cs(e), cs(t)));
}
function ds(e) {
	let t = {
		x: Infinity,
		y: Infinity,
		x2: -Infinity,
		y2: -Infinity
	};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t = ss(t, cs({
			...r.computedPosition,
			...r.dimensions
		}));
	}
	return ls(t);
}
function fs(e, t, n = {
	x: 0,
	y: 0,
	zoom: 1
}, r = !1, i = !1) {
	let a = {
		...os(t, n),
		width: t.width / n.zoom,
		height: t.height / n.zoom
	}, o = [];
	for (let t of e) {
		let { dimensions: e, selectable: n = !0, hidden: s = !1 } = t, c = e.width ?? t.width ?? null, l = e.height ?? t.height ?? null;
		if (i && !n || s) continue;
		let u = zo(a, Ro(t)), d = c === null || l === null, f = r && u > 0, p = (c ?? 0) * (l ?? 0);
		(d || f || u >= p || t.dragging) && o.push(t);
	}
	return o;
}
function ps(e, t) {
	let n = /* @__PURE__ */ new Set();
	if (typeof e == "string") n.add(e);
	else if (e.length >= 1) for (let t of e) n.add(t.id);
	return t.filter((e) => n.has(e.source) || n.has(e.target));
}
function ms(e, t) {
	if (typeof e == "number") return Math.floor((t - t / (1 + e)) * .5);
	if (typeof e == "string" && e.endsWith("px")) {
		let t = Number.parseFloat(e);
		if (!Number.isNaN(t)) return Math.floor(t);
	}
	if (typeof e == "string" && e.endsWith("%")) {
		let n = Number.parseFloat(e);
		if (!Number.isNaN(n)) return Math.floor(t * n * .01);
	}
	return fc(`The padding value "${e}" is invalid. Please provide a number or a string with a valid unit (px or %).`), 0;
}
function hs(e, t, n) {
	if (typeof e == "string" || typeof e == "number") {
		let r = ms(e, n), i = ms(e, t);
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
		let r = ms(e.top ?? e.y ?? 0, n), i = ms(e.bottom ?? e.y ?? 0, n), a = ms(e.left ?? e.x ?? 0, t), o = ms(e.right ?? e.x ?? 0, t);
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
function gs(e, t, n, r, i, a) {
	let { x: o, y: s } = as(e, {
		x: t,
		y: n,
		zoom: r
	}), { x: c, y: l } = as({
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
function _s(e, t, n, r, i, a = .1) {
	let o = hs(a, t, n), s = (t - o.x) / e.width, c = (n - o.y) / e.height, l = Vo(Math.min(s, c), r, i), u = e.x + e.width / 2, d = e.y + e.height / 2, f = t / 2 - u * l, p = n / 2 - d * l, m = gs(e, f, p, l, t, n), h = {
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
function vs(e, t) {
	return {
		x: t.x + e.x,
		y: t.y + e.y,
		z: (e.z > t.z ? e.z : t.z) + 1
	};
}
function ys(e, t) {
	if (!e.parentNode) return !1;
	let n = t.get(e.parentNode);
	return n ? n.selected ? !0 : ys(n, t) : !1;
}
function bs(e, t) {
	return e === void 0 ? "" : typeof e == "string" ? e : `${t ? `${t}__` : ""}${Object.keys(e).sort().map((t) => `${t}=${e[t]}`).join("&")}`;
}
function xs(e) {
	let t = e.ctrlKey && Zs() ? 10 : 1;
	return -e.deltaY * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002) * t;
}
function Ss(e, t, n) {
	return e < t ? Vo(Math.abs(e - t), 1, t) / t : e > n ? -Vo(Math.abs(e - n), 1, t) / t : 0;
}
function Cs(e, t, n = 15, r = 40) {
	return [Ss(e.x, r, t.width - r) * n, Ss(e.y, r, t.height - r) * n];
}
function ws(e, t) {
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
function Ts(e, t) {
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
			if (qo(n) && (i.position !== void 0 && (n.position = i.position), i.dragging !== void 0 && (n.dragging = i.dragging), n.expandParent && n.parentNode)) {
				let e = t[r.indexOf(n.parentNode)];
				e && qo(e) && ws(n, e);
			}
			break;
		case "dimensions": if (qo(n) && (i.dimensions !== void 0 && (n.dimensions = i.dimensions), i.updateStyle !== void 0 && i.updateStyle && (n.style = {
			...n.style || {},
			width: `${i.dimensions?.width}px`,
			height: `${i.dimensions?.height}px`
		}), i.resizing !== void 0 && (n.resizing = i.resizing), n.expandParent && n.parentNode)) {
			let e = t[r.indexOf(n.parentNode)];
			e && qo(e) && (e.dimensions.width && e.dimensions.height ? ws(n, e) : z(() => {
				ws(n, e);
			}));
		}
	}
	return t;
}
function Es(e, t) {
	return Ts(e, t);
}
function Ds(e, t) {
	return Ts(e, t);
}
function Os(e, t) {
	return {
		id: e,
		type: "select",
		selected: t
	};
}
function ks(e) {
	return {
		item: e,
		type: "add"
	};
}
function As(e) {
	return {
		id: e,
		type: "remove"
	};
}
function js(e, t, n, r, i) {
	return {
		id: e,
		source: t,
		target: n,
		sourceHandle: r || null,
		targetHandle: i || null,
		type: "remove"
	};
}
function Ms(e, t = /* @__PURE__ */ new Set(), n = !1) {
	let r = [];
	for (let [i, a] of e) {
		let e = t.has(i);
		(a.selected !== void 0 || e) && a.selected !== e && (n && (a.selected = e), r.push(Os(a.id, e)));
	}
	return r;
}
var Ns = () => {};
function Y(e) {
	let t = /* @__PURE__ */ new Set(), n = Ns, r = () => !1, i = () => t.size > 0 || r(), a = (e) => {
		n = e;
	}, o = () => {
		n = Ns;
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
			return ie(n), { off: n };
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
function Ps(e, t, n) {
	let r = e;
	do {
		if (r && r.matches(t)) return !0;
		if (r === n) return !1;
		r = r.parentElement;
	} while (r);
	return !1;
}
function Fs(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	for (let [a, o] of e) (o.selected || o.id === r) && (!o.parentNode || !ys(o, e)) && (o.draggable || t && o.draggable === void 0) && e.get(a) && i.set(a, {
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
function Is({ id: e, dragItems: t, findNode: n }) {
	let r = [];
	for (let e of t) {
		let t = n(e.id);
		t && r.push(t);
	}
	return [e ? r.find((t) => t.id === e) : r[0], r];
}
function Ls(e) {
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
function Rs(e, t, n) {
	let [r, i, a, o] = typeof e == "string" ? [
		0,
		0,
		0,
		0
	] : Ls(e.padding);
	return n && n.computedPosition.x !== void 0 && n.computedPosition.y !== void 0 && n.dimensions.width !== void 0 && n.dimensions.height !== void 0 ? [[n.computedPosition.x + o, n.computedPosition.y + r], [n.computedPosition.x + n.dimensions.width - i, n.computedPosition.y + n.dimensions.height - a]] : !1;
}
function zs(e, t, n, r) {
	let i = e.extent || n;
	if ((i === "parent" || !Array.isArray(i) && i?.range === "parent") && !e.expandParent) {
		if (e.parentNode && r && e.dimensions.width && e.dimensions.height) {
			let t = Rs(i, e, r);
			t && (i = t);
		} else t(new Z(X.NODE_EXTENT_INVALID, e.id)), i = n;
	} else if (Array.isArray(i)) {
		let e = r?.computedPosition.x || 0, t = r?.computedPosition.y || 0;
		i = [[i[0][0] + e, i[0][1] + t], [i[1][0] + e, i[1][1] + t]];
	} else if (i !== "parent" && i?.range && Array.isArray(i.range)) {
		let [e, t, n, a] = Ls(i.padding), o = r?.computedPosition.x || 0, s = r?.computedPosition.y || 0;
		i = [[i.range[0][0] + o + a, i.range[0][1] + s + e], [i.range[1][0] + o - t, i.range[1][1] + s - n]];
	}
	return i === "parent" ? [[-Infinity, -Infinity], [Infinity, Infinity]] : i;
}
function Bs({ width: e, height: t }, n) {
	return [n[0], [n[1][0] - (e || 0), n[1][1] - (t || 0)]];
}
function Vs(e, t, n, r, i) {
	let a = Ho(t, Bs(e.dimensions, zs(e, n, r, i)));
	return {
		position: {
			x: a.x - (i?.computedPosition.x || 0),
			y: a.y - (i?.computedPosition.y || 0)
		},
		computedPosition: a
	};
}
function Hs(e, t, n = J.Left, r = !1) {
	let i = (t?.x ?? 0) + e.computedPosition.x, a = (t?.y ?? 0) + e.computedPosition.y, { width: o, height: s } = t ?? Qs(e);
	if (r) return {
		x: i + o / 2,
		y: a + s / 2
	};
	switch (t?.position ?? n) {
		case J.Top: return {
			x: i + o / 2,
			y: a
		};
		case J.Right: return {
			x: i + o,
			y: a + s / 2
		};
		case J.Bottom: return {
			x: i + o / 2,
			y: a + s
		};
		case J.Left: return {
			x: i,
			y: a + s / 2
		};
	}
}
function Us(e, t) {
	return e && (t ? e.find((e) => e.id === t) : e[0]) || null;
}
function Ws({ sourcePos: e, targetPos: t, sourceWidth: n, sourceHeight: r, targetWidth: i, targetHeight: a, width: o, height: s, viewport: c }) {
	let l = {
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		x2: Math.max(e.x + n, t.x + i),
		y2: Math.max(e.y + r, t.y + a)
	};
	l.x === l.x2 && (l.x2 += 1), l.y === l.y2 && (l.y2 += 1);
	let u = cs({
		x: (0 - c.x) / c.zoom,
		y: (0 - c.y) / c.zoom,
		width: o / c.zoom,
		height: s / c.zoom
	}), d = Math.max(0, Math.min(u.x2, l.x2) - Math.max(u.x, l.x)), f = Math.max(0, Math.min(u.y2, l.y2) - Math.max(u.y, l.y));
	return Math.ceil(d * f) > 0;
}
function Gs(e, t, n = !1) {
	let r = typeof e.zIndex == "number", i = r ? e.zIndex : 0, a = t(e.source), o = t(e.target);
	return !a || !o ? 0 : (n && (i = r ? e.zIndex : Math.max(a.computedPosition.z || 0, o.computedPosition.z || 0)), i);
}
var X = /* @__PURE__ */ ((e) => (e.MISSING_STYLES = "MISSING_STYLES", e.MISSING_VIEWPORT_DIMENSIONS = "MISSING_VIEWPORT_DIMENSIONS", e.NODE_INVALID = "NODE_INVALID", e.NODE_NOT_FOUND = "NODE_NOT_FOUND", e.NODE_MISSING_PARENT = "NODE_MISSING_PARENT", e.NODE_TYPE_MISSING = "NODE_TYPE_MISSING", e.NODE_EXTENT_INVALID = "NODE_EXTENT_INVALID", e.EDGE_INVALID = "EDGE_INVALID", e.EDGE_NOT_FOUND = "EDGE_NOT_FOUND", e.EDGE_SOURCE_MISSING = "EDGE_SOURCE_MISSING", e.EDGE_TARGET_MISSING = "EDGE_TARGET_MISSING", e.EDGE_TYPE_MISSING = "EDGE_TYPE_MISSING", e.EDGE_SOURCE_TARGET_SAME = "EDGE_SOURCE_TARGET_SAME", e.EDGE_SOURCE_TARGET_MISSING = "EDGE_SOURCE_TARGET_MISSING", e.EDGE_ORPHANED = "EDGE_ORPHANED", e.USEVUEFLOW_OPTIONS = "USEVUEFLOW_OPTIONS", e))(X || {}), Ks = {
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
}, Z = class extends Error {
	constructor(e, ...t) {
		super(Ks[e]?.call(Ks, ...t)), this.name = "VueFlowError", this.code = e, this.args = t;
	}
};
function qs(e, t) {
	return e.code === t;
}
function Js(e) {
	return "clientX" in e;
}
function Ys(e) {
	return "sourceEvent" in e;
}
function Xs(e, t) {
	let n = Js(e), r, i;
	return n ? (r = e.clientX, i = e.clientY) : "touches" in e && e.touches.length > 0 ? (r = e.touches[0].clientX, i = e.touches[0].clientY) : "changedTouches" in e && e.changedTouches.length > 0 ? (r = e.changedTouches[0].clientX, i = e.changedTouches[0].clientY) : (r = 0, i = 0), {
		x: r - (t?.left ?? 0),
		y: i - (t?.top ?? 0)
	};
}
var Zs = () => typeof navigator < "u" && (navigator == null ? void 0 : navigator.userAgent)?.indexOf("Mac") >= 0;
function Qs(e) {
	return {
		width: e.dimensions?.width ?? e.width ?? 0,
		height: e.dimensions?.height ?? e.height ?? 0
	};
}
function $s(e, t = [1, 1]) {
	return {
		x: t[0] * Math.round(e.x / t[0]),
		y: t[1] * Math.round(e.y / t[1])
	};
}
var ec = () => !0;
function tc(e) {
	e?.classList.remove("valid", "connecting", "vue-flow__handle-valid", "vue-flow__handle-connecting");
}
function nc(e, t, n) {
	let r = [], i = {
		x: e.x - n,
		y: e.y - n,
		width: n * 2,
		height: n * 2
	};
	for (let e of t.values()) zo(i, Ro(e)) > 0 && r.push(e);
	return r;
}
var rc = 250;
function ic(e, t, n, r) {
	let i = [], a = Infinity, o = nc(e, n, t + rc);
	for (let n of o) {
		let o = [...n.handleBounds?.source ?? [], ...n.handleBounds?.target ?? []];
		for (let s of o) {
			if (r.nodeId === s.nodeId && r.type === s.type && r.id === s.id) continue;
			let { x: o, y: c } = Hs(n, s, s.position, !0), l = Math.sqrt((o - e.x) ** 2 + (c - e.y) ** 2);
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
function ac(e, { handle: t, connectionMode: n, fromNodeId: r, fromHandleId: i, fromType: a, doc: o, lib: s, flowId: c, isValidConnection: l = ec }, u, d, f, p) {
	let m = a === "target", h = t ? o.querySelector(`.${s}-flow__handle[data-id="${c}-${t?.nodeId}-${t?.id}-${t?.type}"]`) : null, { x: g, y: _ } = Xs(e), v = o.elementFromPoint(g, _), y = v?.classList.contains(`${s}-flow__handle`) ? v : h, b = {
		handleDomNode: y,
		isValid: !1,
		connection: null,
		toHandle: null
	};
	if (y) {
		let e = oc(void 0, y), t = y.getAttribute("data-nodeid"), a = y.getAttribute("data-handleid"), o = y.classList.contains("connectable"), s = y.classList.contains("connectableend");
		if (!t || !e) return b;
		let c = {
			source: m ? t : r,
			sourceHandle: m ? a : i,
			target: m ? r : t,
			targetHandle: m ? i : a
		};
		b.connection = c, b.isValid = o && s && (n === xo.Strict ? m && e === "source" || !m && e === "target" : t !== r || a !== i) && l(c, {
			nodes: d,
			edges: u,
			sourceNode: f(c.source),
			targetNode: f(c.target)
		}), b.toHandle = lc(t, e, a, p, n, !0);
	}
	return b;
}
function oc(e, t) {
	return e || (t?.classList.contains("target") ? "target" : t?.classList.contains("source") ? "source" : null);
}
function sc(e, t) {
	let n = null;
	return t ? n = "valid" : e && !t && (n = "invalid"), n;
}
function cc(e, t) {
	let n = null;
	return t ? n = !0 : e && !t && (n = !1), n;
}
function lc(e, t, n, r, i, a = !1) {
	let o = r.get(e);
	if (!o) return null;
	let s = i === xo.Strict ? o.handleBounds?.[t] : [...o.handleBounds?.source ?? [], ...o.handleBounds?.target ?? []], c = (n ? s?.find((e) => e.id === n) : s?.[0]) ?? null;
	return c && a ? {
		...c,
		...Hs(o, c, c.position, !0)
	} : c;
}
var uc = {
	[J.Left]: J.Right,
	[J.Right]: J.Left,
	[J.Top]: J.Bottom,
	[J.Bottom]: J.Top
}, dc = ["production", "prod"];
function fc(e, ...t) {
	pc() && console.warn(`[Vue Flow]: ${e}`, ...t);
}
function pc() {
	return !dc.includes("production");
}
function mc(e, t, n, r, i) {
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
			...Bo(t)
		};
	}) : null;
}
function hc(e, t, n, r, i, a = !1, o) {
	i.value = !1, e.selected ? (a || e.selected && t) && (r([e]), z(() => {
		o.blur();
	})) : n([e]);
}
function Q(e) {
	return d(e) !== void 0;
}
function gc(e, t, n, r) {
	if (!e || !e.source || !e.target) return n(new Z(X.EDGE_INVALID, e?.id ?? "[ID UNKNOWN]")), !1;
	let i;
	return i = Wo(e) ? e : {
		...e,
		id: ts(e)
	}, i = Zo(i, void 0, r), !ns(i, t) && i;
}
function _c(e, t, n, r, i) {
	if (!t.source || !t.target) return i(new Z(X.EDGE_INVALID, e.id)), !1;
	if (!n) return i(new Z(X.EDGE_NOT_FOUND, e.id)), !1;
	let { id: a, ...o } = e;
	return {
		...o,
		id: r ? ts(t) : a,
		source: t.source,
		target: t.target,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle
	};
}
function vc(e, t, n) {
	let r = {}, i = [], a = /* @__PURE__ */ new Map();
	for (let o = 0; o < e.length; ++o) {
		let s = e[o];
		if (!Ko(s)) {
			n(new Z(X.NODE_INVALID, s?.id));
			continue;
		}
		let c = Xo(s, t(s.id), s.parentNode);
		s.parentNode && (r[s.parentNode] = !0), i[o] = c, a.has(c.id) || a.set(c.id, c);
	}
	for (let e of i) {
		let i = e.parentNode && (t(e.parentNode) || a.get(e.parentNode));
		e.parentNode && !i && n(new Z(X.NODE_MISSING_PARENT, e.id, e.parentNode)), (e.parentNode || r[e.id]) && (r[e.id] && (e.isParent = !0), i && (i.isParent = !0));
	}
	return i;
}
function yc(e, t, n, r, i, a) {
	let o = i, s = r.get(o) || /* @__PURE__ */ new Map();
	r.set(o, s.set(n, t)), o = `${i}-${e}`;
	let c = r.get(o) || /* @__PURE__ */ new Map();
	if (r.set(o, c.set(n, t)), a) {
		o = `${i}-${e}-${a}`;
		let s = r.get(o) || /* @__PURE__ */ new Map();
		r.set(o, s.set(n, t));
	}
}
function bc(e, t, n) {
	e.clear();
	for (let t of n) {
		let { source: n, target: r, sourceHandle: i = null, targetHandle: a = null } = t, o = {
			edgeId: t.id,
			source: n,
			target: r,
			sourceHandle: i,
			targetHandle: a
		}, s = `${n}-${i}--${r}-${a}`;
		yc("source", o, `${r}-${a}--${n}-${i}`, e, n, i), yc("target", o, s, e, r, a);
	}
}
function xc(e, t, n) {
	if (!n) return;
	let r = [];
	for (let n of e.keys()) t.has(n) || r.push(e.get(n));
	r.length && n(r);
}
function Sc(e, t) {
	if (!e && !t) return !0;
	if (!e || !t || e.size !== t.size) return !1;
	if (!e.size && !t.size) return !0;
	for (let n of e.keys()) if (!t.has(n)) return !1;
	return !0;
}
function Cc(e, t) {
	if (e.size !== t.size) return !1;
	for (let n of e) if (!t.has(n)) return !1;
	return !0;
}
function wc(e, t, n, r, i, a, o, s) {
	let c = [];
	for (let l of e) {
		let e = Wo(l) ? l : gc(l, s, i, a);
		if (!e) continue;
		let u = n(e.source), d = n(e.target);
		if (!u || !d) {
			i(new Z(X.EDGE_SOURCE_TARGET_MISSING, e.id, e.source, e.target));
			continue;
		}
		if (!u) {
			i(new Z(X.EDGE_SOURCE_MISSING, e.id, e.source));
			continue;
		}
		if (!d) {
			i(new Z(X.EDGE_TARGET_MISSING, e.id, e.target));
			continue;
		}
		if (t && !t(e, {
			edges: s,
			nodes: o,
			sourceNode: u,
			targetNode: d
		})) {
			i(new Z(X.EDGE_INVALID, e.id));
			continue;
		}
		let f = r(e.id);
		c.push({
			...Zo(e, f, a),
			sourceNode: u,
			targetNode: d
		});
	}
	return c;
}
var Tc = Symbol("vueFlow"), Ec = Symbol("nodeId"), Dc = Symbol("nodeRef"), Oc = Symbol("edgeId"), kc = Symbol("edgeRef"), Ac = Symbol("slots");
function jc(e) {
	let { vueFlowRef: t, snapToGrid: n, snapGrid: r, noDragClassName: i, nodeLookup: s, nodeExtent: c, nodeDragThreshold: l, viewport: u, autoPanOnNodeDrag: d, autoPanSpeed: f, nodesDraggable: p, panBy: m, findNode: h, multiSelectionActive: g, nodesSelectionActive: _, selectNodesOnDrag: v, removeSelectedElements: y, addSelectedNodes: b, updateNodePositions: x, emits: S } = $(), { onStart: C, onDrag: w, onStop: T, onClick: E, el: D, disabled: O, id: k, selectable: A, dragHandle: j } = e, M = G(!1), N = [], P, F = null, I = {
		x: void 0,
		y: void 0
	}, L = {
		x: 0,
		y: 0
	}, R = null, z = !1, B = !1, V = 0, H = !1, U = Fc(), W = ({ x: e, y: t }) => {
		I = {
			x: e,
			y: t
		};
		let i = !1;
		if (N = N.map((a) => {
			let o = {
				x: e - a.distance.x,
				y: t - a.distance.y
			}, { computedPosition: s } = Vs(a, n.value ? $s(o, r.value) : o, S.error, c.value, a.parentNode ? h(a.parentNode) : void 0);
			return i = i || a.position.x !== s.x || a.position.y !== s.y, a.position = s, a;
		}), B ||= i, i && (x(N, !0, !0), M.value = !0, R)) {
			let [e, t] = Is({
				id: k,
				dragItems: N,
				findNode: h
			});
			w({
				event: R,
				node: e,
				nodes: t
			});
		}
	}, ee = () => {
		if (!F) return;
		let [e, t] = Cs(L, F, f.value);
		if (e !== 0 || t !== 0) {
			let n = {
				x: (I.x ?? 0) - e / u.value.zoom,
				y: (I.y ?? 0) - t / u.value.zoom
			};
			m({
				x: e,
				y: t
			}) && W(n);
		}
		V = requestAnimationFrame(ee);
	}, te = (e, t) => {
		z = !0;
		let n = h(k);
		!v.value && !g.value && n && (n.selected || y()), n && a(A) && v.value && hc(n, g.value, b, y, _, !1, t);
		let r = U(e.sourceEvent);
		if (I = r, N = Fs(s.value, p.value, r, k), N.length) {
			let [t, n] = Is({
				id: k,
				dragItems: N,
				findNode: h
			});
			C({
				event: e.sourceEvent,
				node: t,
				nodes: n
			});
		}
	}, K = (e, n) => {
		e.sourceEvent.type === "touchmove" && e.sourceEvent.touches.length > 1 || (B = !1, l.value === 0 && te(e, n), I = U(e.sourceEvent), F = t.value?.getBoundingClientRect() || null, L = Xs(e.sourceEvent, F));
	}, q = (e, t) => {
		let n = U(e.sourceEvent);
		if (!H && z && d.value && (H = !0, ee()), !z) {
			let r = n.xSnapped - (I.x ?? 0), i = n.ySnapped - (I.y ?? 0);
			Math.sqrt(r * r + i * i) > l.value && te(e, t);
		}
		(I.x !== n.xSnapped || I.y !== n.ySnapped) && N.length && z && (R = e.sourceEvent, L = Xs(e.sourceEvent, F), W(n));
	}, ne = (e) => {
		let t = !1;
		if (!z && !M.value && !g.value) {
			let n = e.sourceEvent, r = U(n), i = r.xSnapped - (I.x ?? 0), a = r.ySnapped - (I.y ?? 0), o = Math.sqrt(i * i + a * a);
			o !== 0 && o <= l.value && (E?.(n), t = !0);
		}
		if (N.length && !t) {
			B &&= (x(N, !1, !1), !1);
			let [t, n] = Is({
				id: k,
				dragItems: N,
				findNode: h
			});
			T({
				event: e.sourceEvent,
				node: t,
				nodes: n
			});
		}
		N = [], M.value = !1, H = !1, z = !1, I = {
			x: void 0,
			y: void 0
		}, cancelAnimationFrame(V);
	};
	return o([() => a(O), D], ([e, t], n, r) => {
		if (t) {
			let n = Pn(t);
			e || (P = Yn().on("start", (e) => K(e, t)).on("drag", (e) => q(e, t)).on("end", (e) => ne(e)).filter((e) => {
				let n = e.target, r = a(j);
				return !e.button && (!i.value || !Ps(n, `.${i.value}`, t) && (!r || Ps(n, r, t)));
			}), n.call(P)), r(() => {
				n.on(".drag", null), P && (P.on("start", null), P.on("drag", null), P.on("end", null));
			});
		}
	}), M;
}
function Mc(e) {
	let t = e ?? s(Oc, ""), n = s(kc, U(null)), { findEdge: r, emits: i } = $(), a = r(t);
	return a || i.error(new Z(X.EDGE_NOT_FOUND, t)), {
		id: t,
		edge: a,
		edgeEl: n
	};
}
function Nc() {
	return {
		doubleClick: Y(),
		click: Y(),
		mouseEnter: Y(),
		mouseMove: Y(),
		mouseLeave: Y(),
		contextMenu: Y(),
		updateStart: Y(),
		update: Y(),
		updateEnd: Y()
	};
}
function Pc(e, t) {
	let n = Nc();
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
function Fc() {
	let { viewport: e, snapGrid: t, snapToGrid: n, vueFlowRef: r } = $();
	return (i) => {
		let a = r.value?.getBoundingClientRect() ?? {
			left: 0,
			top: 0
		}, { x: o, y: s } = Xs(Ys(i) ? i.sourceEvent : i, a), c = os({
			x: o,
			y: s
		}, e.value), { x: l, y: u } = n.value ? $s(c, t.value) : c;
		return {
			xSnapped: l,
			ySnapped: u,
			...c
		};
	};
}
function Ic() {
	return !0;
}
function Lc({ handleId: e, nodeId: t, type: n, isValidConnection: r, edgeUpdaterType: i, onEdgeUpdate: o, onEdgeUpdateEnd: s }) {
	let { id: c, vueFlowRef: l, connectionMode: u, connectionRadius: d, connectOnClick: f, connectionClickStartHandle: p, nodesConnectable: m, autoPanOnConnect: h, autoPanSpeed: g, findNode: _, panBy: v, startConnection: y, updateConnection: b, endConnection: x, emits: S, viewport: C, edges: w, nodes: T, isValidConnection: E, nodeLookup: D } = $(), O = null, k = !1, A = null;
	function j(f) {
		let p = a(n) === "target", m = Js(f), j = Uo(f.target), M = f.currentTarget;
		if (M && (m && f.button === 0 || !m)) {
			let n = function(n) {
				U = Xs(n, B), F = ic(os(U, C.value, !1, [1, 1]), d.value, D.value, G), W ||= (ee(), !0);
				let r = ac(n, {
					handle: F,
					connectionMode: u.value,
					fromNodeId: a(t),
					fromHandleId: a(e),
					fromType: p ? "target" : "source",
					isValidConnection: P,
					doc: j,
					lib: "vue",
					flowId: c,
					nodeLookup: D.value
				}, w.value, T.value, _, D.value);
				A = r.handleDomNode, O = r.connection, k = cc(!!F, r.isValid);
				let i = {
					...q,
					isValid: k,
					to: r.toHandle && k ? as({
						x: r.toHandle.x,
						y: r.toHandle.y
					}, C.value) : U,
					toHandle: r.toHandle,
					toPosition: k && r.toHandle ? r.toHandle.position : uc[G.position],
					toNode: r.toHandle ? D.value.get(r.toHandle.nodeId) : null
				};
				if (k && F && q?.toHandle && i.toHandle && q.toHandle.type === i.toHandle.type && q.toHandle.nodeId === i.toHandle.nodeId && q.toHandle.id === i.toHandle.id && q.to.x === i.to.x && q.to.y === i.to.y) return;
				let o = F ?? r.toHandle;
				if (b(o && k ? as({
					x: o.x,
					y: o.y
				}, C.value) : U, o, sc(!!o, k)), q = i, !F && !k && !A) return tc(H);
				O && O.source !== O.target && A && (tc(H), H = A, A.classList.add("connecting", "vue-flow__handle-connecting"), A.classList.toggle("valid", !!k), A.classList.toggle("vue-flow__handle-valid", !!k));
			}, m = function(e) {
				"touches" in e && e.touches.length > 0 || ((F || A) && O && k && (o ? o(e, O) : S.connect(O)), S.connectEnd(e), i && s?.(e), tc(H), cancelAnimationFrame(I), x(e), W = !1, k = !1, O = null, A = null, j.removeEventListener("mousemove", n), j.removeEventListener("mouseup", m), j.removeEventListener("touchmove", n), j.removeEventListener("touchend", m));
			}, N = _(a(t)), P = a(r) || E.value || Ic;
			!P && N && (P = (p ? N.isValidSourcePos : N.isValidTargetPos) || Ic);
			let F, I = 0, { x: L, y: R } = Xs(f), z = oc(a(i), M), B = l.value?.getBoundingClientRect();
			if (!B || !z) return;
			let V = lc(a(t), z, a(e), D.value, u.value);
			if (!V) return;
			let H, U = Xs(f, B), W = !1, ee = () => {
				if (!h.value) return;
				let [e, t] = Cs(U, B, g.value);
				v({
					x: e,
					y: t
				}), I = requestAnimationFrame(ee);
			}, G = {
				...V,
				nodeId: a(t),
				type: z,
				position: V.position
			}, te = D.value.get(a(t)), K = {
				inProgress: !0,
				isValid: null,
				from: Hs(te, G, J.Left, !0),
				fromHandle: G,
				fromPosition: G.position,
				fromNode: te,
				to: U,
				toHandle: null,
				toPosition: uc[G.position],
				toNode: null
			};
			y({
				nodeId: a(t),
				id: a(e),
				type: z,
				position: M?.getAttribute("data-handlepos") || J.Top,
				...U
			}, {
				x: L - B.left,
				y: R - B.top
			}), S.connectStart({
				event: f,
				nodeId: a(t),
				handleId: a(e),
				handleType: z
			});
			let q = K;
			j.addEventListener("mousemove", n), j.addEventListener("mouseup", m), j.addEventListener("touchmove", n), j.addEventListener("touchend", m);
		}
	}
	function M(i) {
		if (!f.value) return;
		let o = a(n) === "target";
		if (!p.value) {
			S.clickConnectStart({
				event: i,
				nodeId: a(t),
				handleId: a(e)
			}), y({
				nodeId: a(t),
				type: a(n),
				id: a(e),
				position: J.Top,
				...Xs(i)
			}, void 0, !0);
			return;
		}
		let s = a(r) || E.value || Ic, l = _(a(t));
		if (!s && l && (s = (o ? l.isValidSourcePos : l.isValidTargetPos) || Ic), l && (l.connectable === void 0 ? m.value : l.connectable) === !1) return;
		let d = Uo(i.target), h = ac(i, {
			handle: {
				nodeId: a(t),
				id: a(e),
				type: a(n),
				position: J.Top,
				...Xs(i)
			},
			connectionMode: u.value,
			fromNodeId: p.value.nodeId,
			fromHandleId: p.value.id ?? null,
			fromType: p.value.type,
			isValidConnection: s,
			doc: d,
			lib: "vue",
			flowId: c,
			nodeLookup: D.value
		}, w.value, T.value, _, D.value), g = h.connection?.source === h.connection?.target;
		h.isValid && h.connection && !g && S.connect(h.connection), S.clickConnectEnd(i), x(i, !0);
	}
	return {
		handlePointerDown: j,
		handleClick: M
	};
}
function Rc() {
	return s(Ec, "");
}
function zc(e) {
	let t = e ?? Rc() ?? "", n = s(Dc, U(null)), { findNode: r, edges: i, emits: a } = $(), o = r(t);
	return o || a.error(new Z(X.NODE_NOT_FOUND, t)), {
		id: t,
		nodeEl: n,
		node: o,
		parentNode: T(() => r(o.parentNode)),
		connectedEdges: T(() => ps([o], i.value))
	};
}
function Bc() {
	return {
		doubleClick: Y(),
		click: Y(),
		mouseEnter: Y(),
		mouseMove: Y(),
		mouseLeave: Y(),
		contextMenu: Y(),
		dragStart: Y(),
		drag: Y(),
		dragStop: Y()
	};
}
function Vc(e, t) {
	let n = Bc();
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
function Hc() {
	let { getSelectedNodes: e, nodeExtent: t, updateNodePositions: n, findNode: r, snapGrid: i, snapToGrid: a, nodesDraggable: o, emits: s } = $();
	return (c, l = !1) => {
		let u = a.value ? i.value[0] : 5, d = a.value ? i.value[1] : 5, f = l ? 4 : 1, p = c.x * u * f, m = c.y * d * f, h = [];
		for (let n of e.value) if (n.draggable || o && n.draggable === void 0) {
			let { position: e } = Vs(n, {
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
var Uc = .1, Wc = (e) => ((e *= 2) <= 1 ? e * e * e : (e -= 2) * e * e + 2) / 2;
function Gc() {
	return fc("Viewport not initialized yet."), Promise.resolve(!1);
}
var Kc = {
	zoomIn: Gc,
	zoomOut: Gc,
	zoomTo: Gc,
	fitView: Gc,
	setCenter: Gc,
	fitBounds: Gc,
	project: (e) => e,
	screenToFlowCoordinate: (e) => e,
	flowToScreenCoordinate: (e) => e,
	setViewport: Gc,
	setTransform: Gc,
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
function qc(e) {
	function t(t, n) {
		return new Promise((r) => {
			e.d3Selection && e.d3Zoom ? e.d3Zoom.interpolate(n?.interpolate === "linear" ? Qr : fi).scaleBy(Jc(e.d3Selection, n?.duration, n?.ease, () => {
				r(!0);
			}), t) : r(!1);
		});
	}
	function n(t, n, r, i) {
		return new Promise((a) => {
			var o;
			let { x: s, y: c } = Ho({
				x: -t,
				y: -n
			}, e.translateExtent), l = co.translate(-s, -c).scale(r);
			e.d3Selection && e.d3Zoom ? (o = e.d3Zoom) == null || o.interpolate(i?.interpolate === "linear" ? Qr : fi).transform(Jc(e.d3Selection, i?.duration, i?.ease, () => {
				a(!0);
			}), l) : a(!1);
		});
	}
	return T(() => e.d3Zoom && e.d3Selection && e.dimensions.width && e.dimensions.height ? {
		viewportInitialized: !0,
		zoomIn: (e) => t(1.2, e),
		zoomOut: (e) => t(1 / 1.2, e),
		zoomTo: (t, n) => new Promise((r) => {
			e.d3Selection && e.d3Zoom ? e.d3Zoom.interpolate(n?.interpolate === "linear" ? Qr : fi).scaleTo(Jc(e.d3Selection, n?.duration, n?.ease, () => {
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
			padding: Uc,
			includeHiddenNodes: !1,
			duration: 0
		}) => {
			let r = [];
			for (let n of e.nodes) n.dimensions.width && n.dimensions.height && (t?.includeHiddenNodes || !n.hidden) && (!t.nodes?.length || t.nodes?.length && t.nodes.includes(n.id)) && r.push(n);
			if (!r.length) return Promise.resolve(!1);
			let { x: i, y: a, zoom: o } = _s(ds(r), e.dimensions.width, e.dimensions.height, t.minZoom ?? e.minZoom, t.maxZoom ?? e.maxZoom, t.padding ?? Uc);
			return n(i, a, o, t);
		},
		setCenter: (t, r, i) => {
			let a = i?.zoom === void 0 ? e.maxZoom : i.zoom;
			return n(e.dimensions.width / 2 - t * a, e.dimensions.height / 2 - r * a, a, i);
		},
		fitBounds: (t, r = { padding: Uc }) => {
			let { x: i, y: a, zoom: o } = _s(t, e.dimensions.width, e.dimensions.height, e.minZoom, e.maxZoom, r.padding ?? Uc);
			return n(i, a, o, r);
		},
		project: (t) => os(t, e.viewport, e.snapToGrid, e.snapGrid),
		screenToFlowCoordinate: (t) => {
			if (e.vueFlowRef) {
				let { x: n, y: r } = e.vueFlowRef.getBoundingClientRect();
				return os({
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
				return as({
					x: t.x + n,
					y: t.y + r
				}, e.viewport);
			}
			return {
				x: 0,
				y: 0
			};
		}
	} : Kc);
}
function Jc(e, t = 0, n = Wc, r = () => {}) {
	let i = typeof t == "number" && t > 0;
	return i || r(), i ? e.transition().duration(t).ease(n).on("end", r) : e;
}
function Yc(e, t, n) {
	let r = O(!0);
	return r.run(() => {
		r.run(() => {
			let t, r, i = !!(n.nodes.value.length || n.edges.value.length);
			t = _e([e.modelValue, () => e.modelValue?.value?.length], ([e]) => {
				e && Array.isArray(e) && (r?.pause(), n.setElements(e), !r && !i && e.length ? i = !0 : r?.resume());
			}), r = _e([
				n.nodes,
				n.edges,
				() => n.edges.value.length,
				() => n.nodes.value.length
			], ([n, r]) => {
				e.modelValue?.value && Array.isArray(e.modelValue.value) && (t?.pause(), e.modelValue.value = [...n, ...r], z(() => {
					t?.resume();
				}));
			}, { immediate: i }), F(() => {
				t?.stop(), r?.stop();
			});
		}), r.run(() => {
			let t, r, i = !!n.nodes.value.length;
			t = _e([e.nodes, () => e.nodes?.value?.length], ([e]) => {
				e && Array.isArray(e) && (r?.pause(), n.setNodes(e), !r && !i && e.length ? i = !0 : r?.resume());
			}), r = _e([n.nodes, () => n.nodes.value.length], ([n]) => {
				e.nodes?.value && Array.isArray(e.nodes.value) && (t?.pause(), e.nodes.value = [...n], z(() => {
					t?.resume();
				}));
			}, { immediate: i }), F(() => {
				t?.stop(), r?.stop();
			});
		}), r.run(() => {
			let t, r, i = !!n.edges.value.length;
			t = _e([e.edges, () => e.edges?.value?.length], ([e]) => {
				e && Array.isArray(e) && (r?.pause(), n.setEdges(e), !r && !i && e.length ? i = !0 : r?.resume());
			}), r = _e([n.edges, () => n.edges.value.length], ([n]) => {
				e.edges?.value && Array.isArray(e.edges.value) && (t?.pause(), e.edges.value = [...n], z(() => {
					t?.resume();
				}));
			}, { immediate: i }), F(() => {
				t?.stop(), r?.stop();
			});
		}), r.run(() => {
			o(() => t.minZoom, () => {
				t.minZoom && Q(t.minZoom) && n.setMinZoom(t.minZoom);
			}, { immediate: !0 });
		}), r.run(() => {
			o(() => t.maxZoom, () => {
				t.maxZoom && Q(t.maxZoom) && n.setMaxZoom(t.maxZoom);
			}, { immediate: !0 });
		}), r.run(() => {
			o(() => t.translateExtent, () => {
				t.translateExtent && Q(t.translateExtent) && n.setTranslateExtent(t.translateExtent);
			}, { immediate: !0 });
		}), r.run(() => {
			o(() => t.nodeExtent, () => {
				t.nodeExtent && Q(t.nodeExtent) && n.setNodeExtent(t.nodeExtent);
			}, { immediate: !0 });
		}), r.run(() => {
			o(() => t.applyDefault, () => {
				Q(t.applyDefault) && (n.applyDefault.value = t.applyDefault);
			}, { immediate: !0 });
		}), r.run(() => {
			let e = async (e) => {
				let r = e;
				typeof t.autoConnect == "function" && (r = await t.autoConnect(e)), r !== !1 && n.addEdges([r]);
			};
			o(() => t.autoConnect, () => {
				Q(t.autoConnect) && (n.autoConnect.value = t.autoConnect);
			}, { immediate: !0 }), o(n.autoConnect, (t, r, i) => {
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
					let e = W(() => t[a]), i = n[a];
					V(i) && r.run(() => {
						o(e, (e) => {
							Q(e) && (i.value = e);
						}, { immediate: !0 });
					});
				}
			}
		})();
	}), () => r.stop();
}
function Xc(e) {
	let t = qc(oe($({ id: e })));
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
function Zc() {
	return {
		edgesChange: Y(),
		nodesChange: Y(),
		nodeDoubleClick: Y(),
		nodeClick: Y(),
		nodeMouseEnter: Y(),
		nodeMouseMove: Y(),
		nodeMouseLeave: Y(),
		nodeContextMenu: Y(),
		nodeDragStart: Y(),
		nodeDrag: Y(),
		nodeDragStop: Y(),
		nodesInitialized: Y(),
		miniMapNodeClick: Y(),
		miniMapNodeDoubleClick: Y(),
		miniMapNodeMouseEnter: Y(),
		miniMapNodeMouseMove: Y(),
		miniMapNodeMouseLeave: Y(),
		connect: Y(),
		connectStart: Y(),
		connectEnd: Y(),
		clickConnectStart: Y(),
		clickConnectEnd: Y(),
		paneReady: Y(),
		init: Y(),
		move: Y(),
		moveStart: Y(),
		moveEnd: Y(),
		selectionDragStart: Y(),
		selectionDrag: Y(),
		selectionDragStop: Y(),
		selectionContextMenu: Y(),
		selectionStart: Y(),
		selectionEnd: Y(),
		viewportChangeStart: Y(),
		viewportChange: Y(),
		viewportChangeEnd: Y(),
		paneScroll: Y(),
		paneClick: Y(),
		paneContextMenu: Y(),
		paneMouseEnter: Y(),
		paneMouseMove: Y(),
		paneMouseLeave: Y(),
		edgeContextMenu: Y(),
		edgeMouseEnter: Y(),
		edgeMouseMove: Y(),
		edgeMouseLeave: Y(),
		edgeDoubleClick: Y(),
		edgeClick: Y(),
		edgeUpdateStart: Y(),
		edgeUpdate: Y(),
		edgeUpdateEnd: Y(),
		updateNodeInternals: Y(),
		error: Y((e) => fc(e.message))
	};
}
function Qc(e, t) {
	let n = c();
	R(() => {
		for (let [n, i] of Object.entries(t.value)) i.setEmitter((t) => {
			e(n, t);
		}), ie(i.removeEmitter), i.setHasEmitListeners(() => r(n)), ie(i.removeHasEmitListeners);
	});
	function r(e) {
		let t = $c(e);
		return !!n?.vnode.props?.[t];
	}
}
function $c(e) {
	let [t, ...n] = e.split(":");
	return `on${t.replace(/(?:^|-)(\w)/g, (e, t) => t.toUpperCase())}${n.length ? `:${n.join(":")}` : ""}`;
}
function el() {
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
		selectionMode: yo.Full,
		paneDragging: !1,
		preventScrolling: !0,
		zoomOnScroll: !0,
		zoomOnPinch: !0,
		zoomOnDoubleClick: !0,
		panOnScroll: !1,
		panOnScrollSpeed: .5,
		panOnScrollMode: Co.Free,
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
			type: bo.Bezier,
			style: {}
		},
		connectionMode: xo.Loose,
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
		multiSelectionKeyCode: Zs() ? "Meta" : "Control",
		zoomActivationKeyCode: Zs() ? "Meta" : "Control",
		deleteKeyCode: "Backspace",
		panActivationKeyCode: "Space",
		hooks: Zc(),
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
var tl = [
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
function nl(e, t, n) {
	let r = qc(e), i = (t) => {
		let n = t ?? [];
		e.hooks.updateNodeInternals.trigger(n);
	}, a = (t) => es(t, e.nodes, e.edges), o = (t) => $o(t, e.nodes, e.edges), s = (t) => ps(t, e.edges), c = ({ id: t, type: n, nodeId: r }) => {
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
				let e = Bo(t.nodeElement);
				if (e.width && e.height && (n.dimensions.width !== e.width || n.dimensions.height !== e.height || t.forceUpdate)) {
					let r = t.nodeElement.getBoundingClientRect();
					n.dimensions = e, n.handleBounds.source = mc("source", t.nodeElement, r, a, n.id), n.handleBounds.target = mc("target", t.nodeElement, r, a, n.id), o.push({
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
		for (let e of r) Ko(e) ? a.add(e.id) : Wo(e) && o.add(e.id);
		let s = Ms(t.value, a, !0), c = Ms(n.value, o);
		if (e.multiSelectionActive) {
			for (let e of a) s.push(Os(e, i));
			for (let e of o) c.push(Os(e, i));
		}
		s.length && e.hooks.nodesChange.trigger(s), c.length && e.hooks.edgesChange.trigger(c);
	}, m = (r) => {
		if (e.multiSelectionActive) {
			let t = r.map((e) => Os(e.id, !0));
			e.hooks.nodesChange.trigger(t);
			return;
		}
		e.hooks.nodesChange.trigger(Ms(t.value, new Set(r.map((e) => e.id)), !0)), e.hooks.edgesChange.trigger(Ms(n.value));
	}, h = (r) => {
		if (e.multiSelectionActive) {
			let t = r.map((e) => Os(e.id, !0));
			e.hooks.edgesChange.trigger(t);
			return;
		}
		e.hooks.edgesChange.trigger(Ms(n.value, new Set(r.map((e) => e.id)))), e.hooks.nodesChange.trigger(Ms(t.value, /* @__PURE__ */ new Set(), !0));
	}, g = (e) => {
		p(e, !0);
	}, _ = (t) => {
		let n = (t || e.nodes).map((e) => (e.selected = !1, Os(e.id, !1)));
		e.hooks.nodesChange.trigger(n);
	}, v = (t) => {
		let n = (t || e.edges).map((e) => (e.selected = !1, Os(e.id, !1)));
		e.hooks.edgesChange.trigger(n);
	}, y = (t) => {
		if (!t || !t.length) return p([], !1);
		let n = t.reduce((e, t) => {
			let n = Os(t.id, !1);
			return Ko(t) ? e.nodes.push(n) : e.edges.push(n), e;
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
	}, T = (t) => {
		e.nodesDraggable = t, e.nodesConnectable = t, e.elementsSelectable = t;
	}, E = (t) => {
		let n = t instanceof Function ? t(e.nodes) : t;
		(e.initialized || n.length) && (e.nodes = vc(n, l, e.hooks.error.trigger));
	}, D = (t) => {
		let r = t instanceof Function ? t(e.edges) : t;
		if (!e.initialized && !r.length) return;
		let i = wc(r, e.isValidConnection, l, u, e.hooks.error.trigger, e.defaultEdgeOptions, e.nodes, e.edges);
		bc(e.connectionLookup, n.value, i), e.edges = i;
	}, O = (t) => {
		let n = t instanceof Function ? t([...e.nodes, ...e.edges]) : t;
		(e.initialized || n.length) && (E(n.filter(Ko)), D(n.filter(Wo)));
	}, k = (t) => {
		let n = t instanceof Function ? t(e.nodes) : t;
		n = Array.isArray(n) ? n : [n];
		let r = vc(n, l, e.hooks.error.trigger), i = [];
		for (let e of r) i.push(ks(e));
		i.length && e.hooks.nodesChange.trigger(i);
	}, A = (t) => {
		let n = t instanceof Function ? t(e.edges) : t;
		n = Array.isArray(n) ? n : [n];
		let r = wc(n, e.isValidConnection, l, u, e.hooks.error.trigger, e.defaultEdgeOptions, e.nodes, e.edges), i = [];
		for (let e of r) i.push(ks(e));
		i.length && e.hooks.edgesChange.trigger(i);
	}, j = (t, n = !0, r = !1) => {
		let i = t instanceof Function ? t(e.nodes) : t, a = Array.isArray(i) ? i : [i], o = [], c = [];
		function u(e) {
			let t = s(e);
			for (let e of t) (!Q(e.deletable) || e.deletable) && c.push(js(e.id, e.source, e.target, e.sourceHandle, e.targetHandle));
		}
		function d(t) {
			let r = [];
			for (let n of e.nodes) n.parentNode === t && r.push(n);
			if (r.length) {
				for (let e of r) o.push(As(e.id));
				n && u(r);
				for (let e of r) d(e.id);
			}
		}
		for (let e of a) {
			let t = typeof e == "string" ? l(e) : e;
			t && (!Q(t.deletable) || t.deletable) && (o.push(As(t.id)), n && u([t]), r && d(t.id));
		}
		c.length && e.hooks.edgesChange.trigger(c), o.length && e.hooks.nodesChange.trigger(o);
	}, M = (t) => {
		let n = t instanceof Function ? t(e.edges) : t, r = Array.isArray(n) ? n : [n], i = [];
		for (let e of r) {
			let t = typeof e == "string" ? u(e) : e;
			t && (!Q(t.deletable) || t.deletable) && i.push(js(typeof e == "string" ? e : e.id, t.source, t.target, t.sourceHandle, t.targetHandle));
		}
		e.hooks.edgesChange.trigger(i);
	}, N = (t, r, i = !0) => {
		let a = u(t.id);
		if (!a) return !1;
		let o = e.edges.indexOf(a), s = _c(t, r, a, i, e.hooks.error.trigger);
		if (s) {
			let [t] = wc([s], e.isValidConnection, l, u, e.hooks.error.trigger, e.defaultEdgeOptions, e.nodes, e.edges);
			return e.edges = e.edges.map((e, n) => n === o ? t : e), bc(e.connectionLookup, n.value, [t]), t;
		}
		return !1;
	}, P = (e, t, n = { replace: !1 }) => {
		let r = u(e);
		if (!r) return;
		let i = typeof t == "function" ? t(r) : t;
		r.data = n.replace ? i : {
			...r.data,
			...i
		};
	}, F = (t) => Ts(t, e.nodes), I = (t) => {
		let r = Ts(t, e.edges);
		return bc(e.connectionLookup, n.value, r), r;
	}, L = (t, n, r = { replace: !1 }) => {
		let i = l(t);
		if (!i) return;
		let a = typeof n == "function" ? n(i) : n;
		r.replace ? e.nodes.splice(e.nodes.indexOf(i), 1, a) : Object.assign(i, a);
	}, R = (e, t, n = { replace: !1 }) => {
		let r = l(e);
		if (!r) return;
		let i = typeof t == "function" ? t(r) : t;
		r.data = n.replace ? i : {
			...r.data,
			...i
		};
	}, z = (t, n, r = !1) => {
		r ? e.connectionClickStartHandle = t : e.connectionStartHandle = t, e.connectionEndHandle = null, e.connectionStatus = null, n && (e.connectionPosition = n);
	}, B = (t, n = null, r = null) => {
		e.connectionStartHandle && (e.connectionPosition = t, e.connectionEndHandle = n, e.connectionStatus = r);
	}, V = (t, n) => {
		e.connectionPosition = {
			x: NaN,
			y: NaN
		}, e.connectionEndHandle = null, e.connectionStatus = null, n ? e.connectionClickStartHandle = null : e.connectionStartHandle = null;
	}, H = (e) => {
		let t = Yo(e), n = t ? null : qo(e) ? e : l(e.id);
		return !t && !n ? [
			null,
			null,
			t
		] : [
			t ? e : Ro(n),
			n,
			t
		];
	}, U = (t, n = !0, r = e.nodes) => {
		let [i, a, o] = H(t);
		if (!i) return [];
		let s = [];
		for (let t of r || e.nodes) {
			if (!o && (t.id === a.id || !t.computedPosition)) continue;
			let e = Ro(t), r = zo(e, i);
			(n && r > 0 || r >= e.width * e.height || r >= Number(i.width) * Number(i.height)) && s.push(t);
		}
		return s;
	}, W = (e, t, n = !0) => {
		let [r] = H(e);
		if (!r) return !1;
		let i = zo(r, t);
		return n && i > 0 || i >= Number(r.width) * Number(r.height);
	}, ee = (t) => {
		let { viewport: n, dimensions: r, d3Zoom: i, d3Selection: a, translateExtent: o } = e;
		if (!i || !a || !t.x && !t.y) return !1;
		let s = co.translate(n.x + t.x, n.y + t.y).scale(n.zoom), c = [[0, 0], [r.width, r.height]], l = i.constrain()(s, c, o), u = e.viewport.x !== l.x || e.viewport.y !== l.y || e.viewport.zoom !== l.k;
		return i.transform(a, l), u;
	}, G = (t) => {
		let n = t instanceof Function ? t(e) : t, r = [
			"d3Zoom",
			"d3Selection",
			"d3ZoomHandler",
			"viewportRef",
			"vueFlowRef",
			"dimensions",
			"hooks"
		];
		Q(n.defaultEdgeOptions) && (e.defaultEdgeOptions = n.defaultEdgeOptions);
		let i = n.modelValue || n.nodes || n.edges ? [] : void 0;
		i && (n.modelValue && i.push(...n.modelValue), n.nodes && i.push(...n.nodes), n.edges && i.push(...n.edges), O(i));
		let a = () => {
			Q(n.maxZoom) && x(n.maxZoom), Q(n.minZoom) && b(n.minZoom), Q(n.translateExtent) && S(n.translateExtent);
		};
		for (let t of Object.keys(n)) {
			let i = t, a = n[i];
			![...tl, ...r].includes(i) && Q(a) && (e[i] = a);
		}
		be(() => e.d3Zoom).not.toBeNull().then(a), e.initialized ||= !0;
	};
	return {
		updateNodePositions: d,
		updateNodeDimensions: f,
		setElements: O,
		setNodes: E,
		setEdges: D,
		addNodes: k,
		addEdges: A,
		removeNodes: j,
		removeEdges: M,
		findNode: l,
		findEdge: u,
		updateEdge: N,
		updateEdgeData: P,
		updateNode: L,
		updateNodeData: R,
		applyEdgeChanges: I,
		applyNodeChanges: F,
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
		startConnection: z,
		updateConnection: B,
		endConnection: V,
		setInteractive: T,
		setState: G,
		getIntersectingNodes: U,
		getIncomers: a,
		getOutgoers: o,
		getConnectedEdges: s,
		getHandleConnections: c,
		isNodeIntersecting: W,
		panBy: ee,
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
			i && E(i), a && D(a);
			let [l, u] = c?.x && c?.y ? [c.x, c.y] : o ?? [null, null];
			if (l && u) {
				let t = c?.zoom || s || e.viewport.zoom;
				return be(() => r.value.viewportInitialized).toBe(!0).then(() => {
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
			let t = el();
			if (e.edges = [], e.nodes = [], e.d3Zoom && e.d3Selection) {
				let n = co.translate(t.defaultViewport.x ?? 0, t.defaultViewport.y ?? 0).scale(Vo(t.defaultViewport.zoom ?? 1, t.minZoom, t.maxZoom)), r = e.viewportRef.getBoundingClientRect(), i = [[0, 0], [r.width, r.height]], a = e.d3Zoom.constrain()(n, i, t.translateExtent);
				e.d3Zoom.transform(e.d3Selection, a);
			}
			G(t);
		},
		$destroy: () => {}
	};
}
var rl = [
	"data-id",
	"data-handleid",
	"data-nodeid",
	"data-handlepos"
], il = /* @__PURE__ */ A({
	name: "Handle",
	compatConfig: { MODE: 3 },
	props: {
		id: { default: null },
		type: {},
		position: { default: () => J.Top },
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
	setup(e, { expose: n }) {
		let r = f(e, [
			"position",
			"connectable",
			"connectableStart",
			"connectableEnd",
			"id"
		]), i = W(() => r.type ?? "source"), a = W(() => r.isValidConnection ?? null), { id: o, connectionStartHandle: s, connectionClickStartHandle: c, connectionEndHandle: l, vueFlowRef: u, nodesConnectable: p, noDragClassName: m, noPanClassName: h } = $(), { id: g, node: _, nodeEl: v, connectedEdges: b } = zc(), S = U(), C = W(() => e.connectableStart === void 0 || e.connectableStart), w = W(() => e.connectableEnd === void 0 || e.connectableEnd), E = W(() => s.value?.nodeId === g && s.value?.id === e.id && s.value?.type === i.value || l.value?.nodeId === g && l.value?.id === e.id && l.value?.type === i.value), D = W(() => c.value?.nodeId === g && c.value?.id === e.id && c.value?.type === i.value), { handlePointerDown: O, handleClick: k } = Lc({
			nodeId: g,
			handleId: e.id,
			isValidConnection: a,
			type: i
		}), A = T(() => typeof e.connectable == "string" && e.connectable === "single" ? !b.value.some((t) => {
			let n = t[`${i.value}Handle`];
			return t[i.value] === g ? !n || n === e.id : !1;
		}) : typeof e.connectable == "number" ? b.value.filter((t) => {
			let n = t[`${i.value}Handle`];
			return t[i.value] === g ? !n || n === e.id : !1;
		}).length < e.connectable : typeof e.connectable == "function" ? e.connectable(_, b.value) : Q(e.connectable) ? e.connectable : p.value);
		x(() => {
			if (!_.dimensions.width || !_.dimensions.height) return;
			let t = _.handleBounds[i.value]?.find((t) => t.id === e.id);
			if (!u.value || t) return;
			let n = u.value.querySelector(".vue-flow__transformationpane");
			if (!v.value || !S.value || !n || !e.id) return;
			let r = v.value.getBoundingClientRect(), a = S.value.getBoundingClientRect(), o = window.getComputedStyle(n), { m22: s } = new window.DOMMatrixReadOnly(o.transform), c = {
				id: e.id,
				position: e.position,
				x: (a.left - r.left) / s,
				y: (a.top - r.top) / s,
				type: i.value,
				nodeId: g,
				...Bo(S.value)
			};
			_.handleBounds[i.value] = [..._.handleBounds[i.value] ?? [], c];
		});
		function M(e) {
			let t = Js(e);
			A.value && C.value && (t && e.button === 0 || !t) && O(e);
		}
		function N(e) {
			g && (c.value || C.value) && A.value && k(e);
		}
		return n({
			handleClick: k,
			handlePointerDown: O,
			onClick: N,
			onPointerDown: M
		}), (n, r) => (j(), y("div", {
			ref_key: "handle",
			ref: S,
			"data-id": `${d(o)}-${d(g)}-${e.id}-${i.value}`,
			"data-handleid": e.id,
			"data-nodeid": d(g),
			"data-handlepos": n.position,
			class: t(["vue-flow__handle", [
				`vue-flow__handle-${n.position}`,
				`vue-flow__handle-${e.id}`,
				d(m),
				d(h),
				i.value,
				{
					connectable: A.value,
					connecting: D.value,
					connectablestart: C.value,
					connectableend: w.value,
					connectionindicator: A.value && (C.value && !E.value || w.value && E.value)
				}
			]]),
			onMousedown: M,
			onTouchstartPassive: M,
			onClick: N
		}, [te(n.$slots, "default", { id: n.id })], 42, rl));
	}
}), al = function({ sourcePosition: e = J.Bottom, targetPosition: t = J.Top, label: r, connectable: i = !0, isValidTargetPos: a, isValidSourcePos: o, data: s }) {
	let c = s.label ?? r;
	return [
		n(il, {
			type: "target",
			position: t,
			connectable: i,
			isValidConnection: a
		}),
		typeof c != "string" && c ? n(c) : n(P, [c]),
		n(il, {
			type: "source",
			position: e,
			connectable: i,
			isValidConnection: o
		})
	];
};
al.props = [
	"sourcePosition",
	"targetPosition",
	"label",
	"isValidTargetPos",
	"isValidSourcePos",
	"connectable",
	"data"
], al.inheritAttrs = !1, al.compatConfig = { MODE: 3 };
var ol = al, sl = function({ targetPosition: e = J.Top, label: t, connectable: r = !0, isValidTargetPos: i, data: a }) {
	let o = a.label ?? t;
	return [n(il, {
		type: "target",
		position: e,
		connectable: r,
		isValidConnection: i
	}), typeof o != "string" && o ? n(o) : n(P, [o])];
};
sl.props = [
	"targetPosition",
	"label",
	"isValidTargetPos",
	"connectable",
	"data"
], sl.inheritAttrs = !1, sl.compatConfig = { MODE: 3 };
var cl = sl, ll = function({ sourcePosition: e = J.Bottom, label: t, connectable: r = !0, isValidSourcePos: i, data: a }) {
	let o = a.label ?? t;
	return [typeof o != "string" && o ? n(o) : n(P, [o]), n(il, {
		type: "source",
		position: e,
		connectable: r,
		isValidConnection: i
	})];
};
ll.props = [
	"sourcePosition",
	"label",
	"isValidSourcePos",
	"connectable",
	"data"
], ll.inheritAttrs = !1, ll.compatConfig = { MODE: 3 };
var ul = ll, dl = ["transform"], fl = [
	"width",
	"height",
	"x",
	"y",
	"rx",
	"ry"
], pl = ["y"], ml = /* @__PURE__ */ A({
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
		let t = U({
			x: 0,
			y: 0,
			width: 0,
			height: 0
		}), n = U(null), r = T(() => `translate(${e.x - t.value.width / 2} ${e.y - t.value.height / 2})`);
		x(a), o([
			() => e.x,
			() => e.y,
			n,
			() => e.label
		], a);
		function a() {
			if (!n.value) return;
			let e = n.value.getBBox();
			(e.width !== t.value.width || e.height !== t.value.height) && (t.value = e);
		}
		return (e, a) => (j(), y("g", {
			transform: r.value,
			class: "vue-flow__edge-textwrapper"
		}, [e.labelShowBg ? (j(), y("rect", {
			key: 0,
			class: "vue-flow__edge-textbg",
			width: `${t.value.width + 2 * e.labelBgPadding[0]}px`,
			height: `${t.value.height + 2 * e.labelBgPadding[1]}px`,
			x: -e.labelBgPadding[0],
			y: -e.labelBgPadding[1],
			style: N(e.labelBgStyle),
			rx: e.labelBgBorderRadius,
			ry: e.labelBgBorderRadius
		}, null, 12, fl)) : K("", !0), g("text", S(e.$attrs, {
			ref_key: "el",
			ref: n,
			class: "vue-flow__edge-text",
			y: t.value.height / 2,
			dy: "0.3em",
			style: e.labelStyle
		}), [te(e.$slots, "default", {}, () => [typeof e.label == "string" ? (j(), y(P, { key: 1 }, [i(L(e.label), 1)], 64)) : (j(), H(ee(e.label), { key: 0 }))])], 16, pl)], 8, dl));
	}
}), hl = [
	"id",
	"d",
	"marker-end",
	"marker-start"
], gl = ["d", "stroke-width"], _l = /* @__PURE__ */ A({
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
		let n = U(null), r = U(null), i = U(null), a = u();
		return t({
			pathEl: n,
			interactionEl: r,
			labelEl: i
		}), (e, t) => (j(), y(P, null, [
			g("path", S(d(a), {
				id: e.id,
				ref_key: "pathEl",
				ref: n,
				d: e.path,
				class: "vue-flow__edge-path",
				"marker-end": e.markerEnd,
				"marker-start": e.markerStart
			}), null, 16, hl),
			e.interactionWidth ? (j(), y("path", {
				key: 0,
				ref_key: "interactionEl",
				ref: r,
				fill: "none",
				d: e.path,
				"stroke-width": e.interactionWidth,
				"stroke-opacity": 0,
				class: "vue-flow__edge-interaction"
			}, null, 8, gl)) : K("", !0),
			e.label && e.labelX && e.labelY ? (j(), H(ml, {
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
			])) : K("", !0)
		], 64));
	}
});
function vl({ sourceX: e, sourceY: t, targetX: n, targetY: r }) {
	let i = Math.abs(n - e) / 2, a = n < e ? n + i : n - i, o = Math.abs(r - t) / 2;
	return [
		a,
		r < t ? r + o : r - o,
		i,
		o
	];
}
function yl({ sourceX: e, sourceY: t, targetX: n, targetY: r, sourceControlX: i, sourceControlY: a, targetControlX: o, targetControlY: s }) {
	let c = e * .125 + i * .375 + o * .375 + n * .125, l = t * .125 + a * .375 + s * .375 + r * .125;
	return [
		c,
		l,
		Math.abs(c - e),
		Math.abs(l - t)
	];
}
function bl(e, t) {
	return e >= 0 ? .5 * e : t * 25 * Math.sqrt(-e);
}
function xl({ pos: e, x1: t, y1: n, x2: r, y2: i, c: a }) {
	let o, s;
	switch (e) {
		case J.Left:
			o = t - bl(t - r, a), s = n;
			break;
		case J.Right:
			o = t + bl(r - t, a), s = n;
			break;
		case J.Top:
			o = t, s = n - bl(n - i, a);
			break;
		case J.Bottom: o = t, s = n + bl(i - n, a);
	}
	return [o, s];
}
function Sl(e) {
	let { sourceX: t, sourceY: n, sourcePosition: r = J.Bottom, targetX: i, targetY: a, targetPosition: o = J.Top, curvature: s = .25 } = e, [c, l] = xl({
		pos: r,
		x1: t,
		y1: n,
		x2: i,
		y2: a,
		c: s
	}), [u, d] = xl({
		pos: o,
		x1: i,
		y1: a,
		x2: t,
		y2: n,
		c: s
	}), [f, p, m, h] = yl({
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
function Cl({ pos: e, x1: t, y1: n, x2: r, y2: i }) {
	let a, o;
	switch (e) {
		case J.Left:
		case J.Right:
			a = .5 * (t + r), o = n;
			break;
		case J.Top:
		case J.Bottom: a = t, o = .5 * (n + i);
	}
	return [a, o];
}
function wl(e) {
	let { sourceX: t, sourceY: n, sourcePosition: r = J.Bottom, targetX: i, targetY: a, targetPosition: o = J.Top } = e, [s, c] = Cl({
		pos: r,
		x1: t,
		y1: n,
		x2: i,
		y2: a
	}), [l, u] = Cl({
		pos: o,
		x1: i,
		y1: a,
		x2: t,
		y2: n
	}), [d, f, p, m] = yl({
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
var Tl = {
	[J.Left]: {
		x: -1,
		y: 0
	},
	[J.Right]: {
		x: 1,
		y: 0
	},
	[J.Top]: {
		x: 0,
		y: -1
	},
	[J.Bottom]: {
		x: 0,
		y: 1
	}
};
function El({ source: e, sourcePosition: t = J.Bottom, target: n }) {
	return t === J.Left || t === J.Right ? e.x < n.x ? {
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
function Dl(e, t) {
	return Math.sqrt((t.x - e.x) ** 2 + (t.y - e.y) ** 2);
}
function Ol({ source: e, sourcePosition: t = J.Bottom, target: n, targetPosition: r = J.Top, center: i, offset: a }) {
	let o = Tl[t], s = Tl[r], c = {
		x: e.x + o.x * a,
		y: e.y + o.y * a
	}, l = {
		x: n.x + s.x * a,
		y: n.y + s.y * a
	}, u = El({
		source: c,
		sourcePosition: t,
		target: l
	}), d = u.x === 0 ? "y" : "x", f = u[d], p, m, h, g = {
		x: 0,
		y: 0
	}, _ = {
		x: 0,
		y: 0
	}, [v, y, b, x] = vl({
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
function kl(e, t, n, r) {
	let i = Math.min(Dl(e, t) / 2, Dl(t, n) / 2, r), { x: a, y: o } = t;
	if (e.x === a && a === n.x || e.y === o && o === n.y) return `L${a} ${o}`;
	if (e.y === o) {
		let t = e.x < n.x ? -1 : 1, r = e.y < n.y ? 1 : -1;
		return `L ${a + i * t},${o}Q ${a},${o} ${a},${o + i * r}`;
	}
	let s = e.x < n.x ? 1 : -1;
	return `L ${a},${o + i * (e.y < n.y ? -1 : 1)}Q ${a},${o} ${a + i * s},${o}`;
}
function Al(e) {
	let { sourceX: t, sourceY: n, sourcePosition: r = J.Bottom, targetX: i, targetY: a, targetPosition: o = J.Top, borderRadius: s = 5, centerX: c, centerY: l, offset: u = 20 } = e, [d, f, p, m, h] = Ol({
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
			return r = n > 0 && n < d.length - 1 ? kl(d[n - 1], t, d[n + 1], s) : `${n === 0 ? "M" : "L"}${t.x} ${t.y}`, e += r, e;
		}, ""),
		f,
		p,
		m,
		h
	];
}
function jl(e) {
	let { sourceX: t, sourceY: n, targetX: r, targetY: i } = e, [a, o, s, c] = vl({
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
var Ml = A({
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
			let [r, i, a] = jl(e);
			return n(_l, {
				path: r,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), Nl = A({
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
			let [r, i, a] = Al({
				...e,
				sourcePosition: e.sourcePosition ?? J.Bottom,
				targetPosition: e.targetPosition ?? J.Top
			});
			return n(_l, {
				path: r,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), Pl = A({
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
		return () => n(Nl, {
			...e,
			...t,
			borderRadius: 0
		});
	}
}), Fl = A({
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
			let [r, i, a] = Sl({
				...e,
				sourcePosition: e.sourcePosition ?? J.Bottom,
				targetPosition: e.targetPosition ?? J.Top
			});
			return n(_l, {
				path: r,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), Il = A({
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
			let [r, i, a] = wl({
				...e,
				sourcePosition: e.sourcePosition ?? J.Bottom,
				targetPosition: e.targetPosition ?? J.Top
			});
			return n(_l, {
				path: r,
				labelX: i,
				labelY: a,
				...t,
				...e
			});
		};
	}
}), Ll = {
	input: ul,
	default: ol,
	output: cl
}, Rl = {
	default: Fl,
	straight: Ml,
	step: Pl,
	smoothstep: Nl,
	simplebezier: Il
};
function zl(e, t, n) {
	let r = T(() => (e) => t.value.get(e)), i = T(() => (e) => n.value.get(e)), a = T(() => {
		let t = {
			...Rl,
			...e.edgeTypes
		}, n = Object.keys(t);
		for (let r of e.edges) r.type && !n.includes(r.type) && (t[r.type] = r.type);
		return t;
	}), o = T(() => {
		let t = {
			...Ll,
			...e.nodeTypes
		}, n = Object.keys(t);
		for (let r of e.nodes) r.type && !n.includes(r.type) && (t[r.type] = r.type);
		return t;
	}), s = T(() => e.onlyRenderVisibleElements ? fs(e.nodes, {
		x: 0,
		y: 0,
		width: e.dimensions.width,
		height: e.dimensions.height
	}, e.viewport, !0) : e.nodes), c = T(() => {
		if (e.onlyRenderVisibleElements) {
			let n = [];
			for (let r of e.edges) {
				let i = t.value.get(r.source), a = t.value.get(r.target);
				Ws({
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
	}), l = T(() => [...s.value, ...c.value]), u = T(() => {
		let t = [];
		for (let n of e.nodes) n.selected && t.push(n);
		return t;
	}), d = T(() => {
		let t = [];
		for (let n of e.edges) n.selected && t.push(n);
		return t;
	}), f = T(() => [...u.value, ...d.value]), p = T(() => {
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
		areNodesInitialized: T(() => s.value.length > 0 && p.value.length === s.value.length)
	};
}
var Bl = class e {
	constructor() {
		this.currentId = 0, this.flows = /* @__PURE__ */ new Map();
	}
	static getInstance() {
		let t = c()?.appContext.app, n = t?.config.globalProperties.$vueFlowStorage ?? e.instance;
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
		let n = el(), r = E(n), i = {};
		for (let [e, t] of Object.entries(r.hooks)) {
			let n = `on${e.charAt(0).toUpperCase() + e.slice(1)}`;
			i[n] = t.on;
		}
		let a = {};
		for (let [e, t] of Object.entries(r.hooks)) a[e] = t.trigger;
		let o = T(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of r.nodes) e.set(t.id, t);
			return e;
		}), s = T(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of r.edges) e.set(t.id, t);
			return e;
		}), c = zl(r, o, s), l = nl(r, o, s);
		l.setState({
			...r,
			...t
		});
		let u = {
			...i,
			...c,
			...l,
			...ve(r),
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
	let t = Bl.getInstance(), n = v(), r = typeof e == "object", i = r ? e : { id: e }, a = i.id, l = a ?? n?.vueFlowId, u;
	if (n) {
		let e = s(Tc, null);
		e != null && (!l || e.id === l) && (u = e);
	}
	if (u || l && (u = t.get(l)), !u || l && u.id !== l) {
		let e = a ?? t.getId(), r = t.create(e, i);
		u = r, (n ?? O(!0)).run(() => {
			o(r.applyDefault, (e, t, n) => {
				let i = (e) => {
					r.applyNodeChanges(e);
				}, a = (e) => {
					r.applyEdgeChanges(e);
				};
				e ? (r.onNodesChange(i), r.onEdgesChange(a)) : (r.hooks.value.nodesChange.off(i), r.hooks.value.edgesChange.off(a)), n(() => {
					r.hooks.value.nodesChange.off(i), r.hooks.value.edgesChange.off(a);
				});
			}, { immediate: !0 }), ie(() => {
				if (u) {
					let e = t.get(u.id);
					e ? e.$destroy() : fc(`No store instance found for id ${u.id} in storage.`);
				}
			});
		});
	} else r && u.setState(i);
	return n && (D(Tc, u), n.vueFlowId = u.id), r && c()?.type.name !== "VueFlow" && u.emits.error(new Z(X.USEVUEFLOW_OPTIONS)), u;
}
function Vl(e) {
	let { emits: t, dimensions: n } = $(), r;
	x(() => {
		let i = () => {
			var r;
			if (!e.value || !((r = e.value).checkVisibility?.call(r) ?? !0)) return;
			let i = Bo(e.value);
			(i.width === 0 || i.height === 0) && t.error(new Z(X.MISSING_VIEWPORT_DIMENSIONS)), n.value = {
				width: i.width || 500,
				height: i.height || 500
			};
		};
		i(), window.addEventListener("resize", i), e.value && (r = new ResizeObserver(() => i()), r.observe(e.value)), k(() => {
			window.removeEventListener("resize", i), r && e.value && r.unobserve(e.value);
		});
	});
}
var Hl = /* @__PURE__ */ A({
	name: "UserSelection",
	compatConfig: { MODE: 3 },
	props: { userSelectionRect: {} },
	setup(e) {
		return (e, t) => (j(), y("div", {
			class: "vue-flow__selection vue-flow__container",
			style: N({
				width: `${e.userSelectionRect.width}px`,
				height: `${e.userSelectionRect.height}px`,
				transform: `translate(${e.userSelectionRect.x}px, ${e.userSelectionRect.y}px)`
			})
		}, null, 4));
	}
}), Ul = ["tabIndex"], Wl = /* @__PURE__ */ A({
	name: "NodesSelection",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { emits: n, viewport: r, getSelectedNodes: i, noPanClassName: a, disableKeyboardA11y: o, userSelectionActive: s } = $(), c = Hc(), l = U(null), u = jc({
			el: l,
			onStart(e) {
				n.selectionDragStart(e), n.nodeDragStart(e);
			},
			onDrag(e) {
				n.selectionDrag(e), n.nodeDrag(e);
			},
			onStop(e) {
				n.selectionDragStop(e), n.nodeDragStop(e);
			}
		});
		x(() => {
			var e;
			o.value || (e = l.value) == null || e.focus({ preventScroll: !0 });
		});
		let f = T(() => ds(i.value)), p = T(() => ({
			width: `${f.value.width}px`,
			height: `${f.value.height}px`,
			top: `${f.value.y}px`,
			left: `${f.value.x}px`
		}));
		function m(e) {
			n.selectionContextMenu({
				event: e,
				nodes: i.value
			});
		}
		function h(e) {
			o.value || Lo[e.key] && (e.preventDefault(), c({
				x: Lo[e.key].x,
				y: Lo[e.key].y
			}, e.shiftKey));
		}
		return (e, n) => !d(s) && f.value.width && f.value.height ? (j(), y("div", {
			key: 0,
			class: t(["vue-flow__nodesselection vue-flow__container", d(a)]),
			style: N({ transform: `translate(${d(r).x}px,${d(r).y}px) scale(${d(r).zoom})` })
		}, [g("div", {
			ref_key: "el",
			ref: l,
			class: t([{ dragging: d(u) }, "vue-flow__nodesselection-rect"]),
			style: N(p.value),
			tabIndex: d(o) ? void 0 : -1,
			onContextmenu: m,
			onKeydown: h
		}, null, 46, Ul)], 6)) : K("", !0);
	}
});
function Gl(e, t) {
	return {
		x: e.clientX - t.left,
		y: e.clientY - t.top
	};
}
var Kl = /* @__PURE__ */ A({
	name: "Pane",
	compatConfig: { MODE: 3 },
	props: {
		isSelecting: { type: Boolean },
		selectionKeyPressed: { type: Boolean }
	},
	setup(e) {
		let { vueFlowRef: n, nodes: r, viewport: i, emits: a, userSelectionActive: s, removeSelectedElements: c, userSelectionRect: l, elementsSelectable: u, nodesSelectionActive: f, getSelectedEdges: p, getSelectedNodes: m, removeNodes: h, removeEdges: g, selectionMode: _, deleteKeyCode: v, multiSelectionKeyCode: b, multiSelectionActive: x, edgeLookup: S, nodeLookup: C, connectionLookup: w, defaultEdgeOptions: T, connectionStartHandle: E, panOnDrag: D } = $(), O = G(null), k = G(/* @__PURE__ */ new Set()), A = G(/* @__PURE__ */ new Set()), M = G(null), N = W(() => u.value && (e.isSelecting || s.value)), P = W(() => E.value !== null), F = !1, I = !1, L = Mo(v, { actInsideInputWithModifier: !1 }), R = Mo(b);
		o(L, (e) => {
			e && (h(m.value), g(p.value), f.value = !1);
		}), o(R, (e) => {
			x.value = e;
		});
		function z(e, t) {
			return (n) => {
				n.target === t && e?.(n);
			};
		}
		function B(e) {
			if (F || P.value) {
				F = !1;
				return;
			}
			a.paneClick(e), c(), f.value = !1;
		}
		function V(e) {
			if (Array.isArray(D.value) && D.value?.includes(2)) {
				e.preventDefault();
				return;
			}
			a.paneContextMenu(e);
		}
		function U(e) {
			a.paneScroll(e);
		}
		function ee(t) {
			var r, i;
			if (M.value = n.value?.getBoundingClientRect() ?? null, !u.value || !e.isSelecting || t.button !== 0 || t.target !== O.value || !M.value) return;
			(i = (r = t.target)?.setPointerCapture) == null || i.call(r, t.pointerId);
			let { x: o, y: s } = Gl(t, M.value);
			I = !0, F = !1, c(), k.value = /* @__PURE__ */ new Set(), A.value = /* @__PURE__ */ new Set(), l.value = {
				width: 0,
				height: 0,
				startX: o,
				startY: s,
				x: o,
				y: s
			}, a.selectionStart(t);
		}
		function q(e) {
			if (!M.value || !l.value) return;
			F = !0;
			let { x: t, y: n } = Xs(e, M.value), { startX: o = 0, startY: c = 0 } = l.value, u = {
				startX: o,
				startY: c,
				x: t < o ? t : o,
				y: n < c ? n : c,
				width: Math.abs(t - o),
				height: Math.abs(n - c)
			}, d = k.value, p = A.value;
			k.value = new Set(fs(r.value, u, i.value, _.value === yo.Partial, !0).map((e) => e.id)), A.value = /* @__PURE__ */ new Set();
			let m = T.value?.selectable ?? !0;
			for (let e of k.value) {
				let t = w.value.get(e);
				if (t) for (let { edgeId: e } of t.values()) {
					let t = S.value.get(e);
					t && (t.selectable ?? m) && A.value.add(e);
				}
			}
			if (!Cc(d, k.value)) {
				let e = Ms(C.value, k.value, !0);
				a.nodesChange(e);
			}
			if (!Cc(p, A.value)) {
				let e = Ms(S.value, A.value);
				a.edgesChange(e);
			}
			l.value = u, s.value = !0, f.value = !1;
		}
		function ne(t) {
			var n;
			t.button === 0 && I && ((n = t.target) == null || n.releasePointerCapture(t.pointerId), !s.value && l.value && t.target === O.value && B(t), s.value = !1, l.value = null, f.value = k.value.size > 0, a.selectionEnd(t), e.selectionKeyPressed && (F = !1), I = !1);
		}
		return (e, n) => (j(), y("div", {
			ref_key: "container",
			ref: O,
			class: t(["vue-flow__pane vue-flow__container", { selection: e.isSelecting }]),
			onClick: n[0] ||= (e) => N.value ? void 0 : z(B, O.value)(e),
			onContextmenu: n[1] ||= (e) => z(V, O.value)(e),
			onWheelPassive: n[2] ||= (e) => z(U, O.value)(e),
			onPointerenter: n[3] ||= (e) => N.value ? void 0 : d(a).paneMouseEnter(e),
			onPointerdown: n[4] ||= (e) => N.value ? ee(e) : d(a).paneMouseMove(e),
			onPointermove: n[5] ||= (e) => N.value ? q(e) : d(a).paneMouseMove(e),
			onPointerup: n[6] ||= (e) => N.value ? ne(e) : void 0,
			onPointerleave: n[7] ||= (e) => d(a).paneMouseLeave(e)
		}, [
			te(e.$slots, "default"),
			d(s) && d(l) ? (j(), H(Hl, {
				key: 0,
				"user-selection-rect": d(l)
			}, null, 8, ["user-selection-rect"])) : K("", !0),
			d(f) && d(m).length ? (j(), H(Wl, { key: 1 })) : K("", !0)
		], 34));
	}
}), ql = /* @__PURE__ */ A({
	name: "Transform",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { viewport: t, fitViewOnInit: n, fitViewOnInitDone: r } = $(), i = T(() => n.value ? !r.value : !1), a = T(() => `translate(${t.value.x}px,${t.value.y}px) scale(${t.value.zoom})`);
		return (e, t) => (j(), y("div", {
			class: "vue-flow__transformationpane vue-flow__container",
			style: N({
				transform: a.value,
				opacity: i.value ? 0 : void 0
			})
		}, [te(e.$slots, "default")], 4));
	}
}), Jl = /* @__PURE__ */ A({
	name: "Viewport",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { minZoom: n, maxZoom: i, defaultViewport: a, translateExtent: s, zoomActivationKeyCode: c, selectionKeyCode: l, panActivationKeyCode: u, panOnScroll: f, panOnScrollMode: p, panOnScrollSpeed: m, panOnDrag: h, zoomOnDoubleClick: g, zoomOnPinch: _, zoomOnScroll: v, preventScrolling: b, noWheelClassName: S, noPanClassName: C, emits: w, connectionStartHandle: T, userSelectionActive: E, paneDragging: D, d3Zoom: O, d3Selection: k, d3ZoomHandler: A, viewport: M, viewportRef: N, paneClickDistance: P } = $();
		Vl(N);
		let F = G(!1), L = G(!1), R = null, z = !1, B = 0, V = {
			x: 0,
			y: 0,
			zoom: 0
		}, H = Mo(u), U = Mo(l), ee = Mo(c), K = W(() => (!U.value || U.value && l.value === !0) && (H.value || h.value)), q = W(() => H.value || f.value), ne = W(() => l.value === !0 && K.value !== !0), re = W(() => U.value && l.value !== !0 || E.value || ne.value), ie = W(() => T.value !== null);
		x(() => {
			if (!N.value) {
				fc("Viewport element is missing");
				return;
			}
			let e = N.value, t = e.getBoundingClientRect(), r = vo().clickDistance(P.value).scaleExtent([n.value, i.value]).translateExtent(s.value), c = Pn(e).call(r), u = c.on("wheel.zoom"), d = co.translate(a.value.x ?? 0, a.value.y ?? 0).scale(Vo(a.value.zoom ?? 1, n.value, i.value)), y = [[0, 0], [t.width, t.height]], x = r.constrain()(d, y, s.value);
			r.transform(c, x), r.wheelDelta(xs), O.value = r, k.value = c, A.value = u, M.value = {
				x: x.x,
				y: x.y,
				zoom: x.k
			}, r.on("start", (e) => {
				if (!e.sourceEvent) return null;
				B = e.sourceEvent.button, F.value = !0;
				let t = se(e.transform);
				e.sourceEvent?.type === "mousedown" && (D.value = !0), V = t, w.viewportChangeStart(t), w.moveStart({
					event: e,
					flowTransform: t
				});
			}), r.on("end", (e) => {
				if (!e.sourceEvent) return null;
				if (F.value = !1, D.value = !1, ae(K.value, B ?? 0) && !z && w.paneContextMenu(e.sourceEvent), z = !1, oe(V, e.transform)) {
					let t = se(e.transform);
					V = t, w.viewportChangeEnd(t), w.moveEnd({
						event: e,
						flowTransform: t
					});
				}
			}), r.filter((e) => {
				let t = ee.value || v.value, n = _.value && e.ctrlKey, r = e.button, i = e.type === "wheel";
				if (r === 1 && e.type === "mousedown" && (ce(e, "vue-flow__node") || ce(e, "vue-flow__edge"))) return !0;
				if (!K.value && !t && !q.value && !g.value && !_.value || E.value || ie.value && !i || !g.value && e.type === "dblclick" || ce(e, S.value) && i || ce(e, C.value) && (!i || q.value && i && !ee.value) || !_.value && e.ctrlKey && i || !t && !q.value && !n && i) return !1;
				if (!_ && e.type === "touchstart" && e.touches?.length > 1) return e.preventDefault(), !1;
				if (!K.value && (e.type === "mousedown" || e.type === "touchstart") || ne.value && Array.isArray(h.value) && h.value.includes(0) && r === 0 || Array.isArray(h.value) && !h.value.includes(r) && (e.type === "mousedown" || e.type === "touchstart")) return !1;
				let a = Array.isArray(h.value) && h.value.includes(r) || l.value === !0 && Array.isArray(h.value) && !h.value.includes(0) || !r || r <= 1;
				return (!e.ctrlKey || H.value || i) && a;
			}), o([E, K], () => {
				E.value && !F.value ? r.on("zoom", null) : E.value || r.on("zoom", (e) => {
					M.value = {
						x: e.transform.x,
						y: e.transform.y,
						zoom: e.transform.k
					};
					let t = se(e.transform);
					z = ae(K.value, B ?? 0), w.viewportChange(t), w.move({
						event: e,
						flowTransform: t
					});
				});
			}, { immediate: !0 }), o([
				E,
				q,
				p,
				ee,
				_,
				b,
				S
			], () => {
				q.value && !ee.value && !E.value ? c.on("wheel.zoom", (e) => {
					if (ce(e, S.value)) return !1;
					let t = ee.value || v.value, n = _.value && e.ctrlKey;
					if (!(!b.value || q.value || t || n)) return !1;
					e.preventDefault(), e.stopImmediatePropagation();
					let i = c.property("__zoom").k || 1, a = Zs();
					if (!H.value && e.ctrlKey && _.value && a) {
						let t = In(e), n = i * 2 ** xs(e);
						r.scaleTo(c, n, t, e);
						return;
					}
					let o = e.deltaMode === 1 ? 20 : 1, s = p.value === Co.Vertical ? 0 : e.deltaX * o, l = p.value === Co.Horizontal ? 0 : e.deltaY * o;
					!a && e.shiftKey && p.value !== Co.Vertical && !s && l && (s = l, l = 0), r.translateBy(c, -(s / i) * m.value, -(l / i) * m.value);
					let u = se(c.property("__zoom"));
					R && clearTimeout(R), L.value ? (w.move({
						event: e,
						flowTransform: u
					}), w.viewportChange(u), R = setTimeout(() => {
						w.moveEnd({
							event: e,
							flowTransform: u
						}), w.viewportChangeEnd(u), L.value = !1;
					}, 150)) : (L.value = !0, w.moveStart({
						event: e,
						flowTransform: u
					}), w.viewportChangeStart(u));
				}, { passive: !1 }) : u !== void 0 && c.on("wheel.zoom", function(e, t) {
					let n = !b.value && e.type === "wheel" && !e.ctrlKey, r = ee.value || v.value, i = _.value && e.ctrlKey;
					if (!r && !f.value && !i && e.type === "wheel" || n || ce(e, S.value)) return null;
					e.preventDefault(), u.call(this, e, t);
				}, { passive: !1 });
			}, { immediate: !0 });
		});
		function ae(e, t) {
			return t === 2 && Array.isArray(e) && e.includes(2);
		}
		function oe(e, t) {
			return e.x !== t.x && !Number.isNaN(t.x) || e.y !== t.y && !Number.isNaN(t.y) || e.zoom !== t.k && !Number.isNaN(t.k);
		}
		function se(e) {
			return {
				x: e.x,
				y: e.y,
				zoom: e.k
			};
		}
		function ce(e, t) {
			return e.target.closest(`.${t}`);
		}
		return (e, n) => (j(), y("div", {
			ref_key: "viewportRef",
			ref: N,
			class: "vue-flow__viewport vue-flow__container"
		}, [r(Kl, {
			"is-selecting": re.value,
			"selection-key-pressed": d(U),
			class: t({
				connecting: ie.value,
				dragging: d(D),
				draggable: d(h) === !0 || Array.isArray(d(h)) && d(h).includes(0)
			})
		}, {
			default: I(() => [r(ql, null, {
				default: I(() => [te(e.$slots, "default")]),
				_: 3
			})]),
			_: 3
		}, 8, [
			"is-selecting",
			"selection-key-pressed",
			"class"
		])], 512));
	}
}), Yl = ["id"], Xl = ["id"], Zl = ["id"], Ql = /* @__PURE__ */ A({
	name: "A11yDescriptions",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { id: t, disableKeyboardA11y: n, ariaLiveMessage: r } = $();
		return (e, i) => (j(), y(P, null, [
			g("div", {
				id: `${d(No)}-${d(t)}`,
				style: { display: "none" }
			}, " Press enter or space to select a node. " + L(d(n) ? "" : "You can then use the arrow keys to move the node around.") + " You can then use the arrow keys to move the node around, press delete to remove it and press escape to cancel. ", 9, Yl),
			g("div", {
				id: `${d(Po)}-${d(t)}`,
				style: { display: "none" }
			}, " Press enter or space to select an edge. You can then press delete to remove it or press escape to cancel. ", 8, Xl),
			d(n) ? K("", !0) : (j(), y("div", {
				key: 0,
				id: `${d(Fo)}-${d(t)}`,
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
			}, L(d(r)), 9, Zl))
		], 64));
	}
});
function $l() {
	let e = $();
	o(() => e.viewportHelper.value.viewportInitialized, (t) => {
		t && setTimeout(() => {
			e.emits.init(e), e.emits.paneReady(e);
		}, 1);
	});
}
function eu(e, t, n) {
	return n === J.Left ? e - t : n === J.Right ? e + t : e;
}
function tu(e, t, n) {
	return n === J.Top ? e - t : n === J.Bottom ? e + t : e;
}
var nu = function({ radius: e = 10, centerX: t = 0, centerY: r = 0, position: i = J.Top, type: a }) {
	return n("circle", {
		class: `vue-flow__edgeupdater vue-flow__edgeupdater-${a}`,
		cx: eu(t, e, i),
		cy: tu(r, e, i),
		r: e,
		stroke: "transparent",
		fill: "transparent"
	});
};
nu.props = [
	"radius",
	"centerX",
	"centerY",
	"position",
	"type"
], nu.compatConfig = { MODE: 3 };
var ru = nu, iu = A({
	name: "Edge",
	compatConfig: { MODE: 3 },
	props: ["id"],
	setup(e) {
		let { id: t, addSelectedEdges: r, connectionMode: i, edgeUpdaterRadius: a, emits: o, nodesSelectionActive: l, noPanClassName: u, getEdgeTypes: d, removeSelectedEdges: f, findEdge: m, findNode: h, isValidConnection: g, multiSelectionActive: _, disableKeyboardA11y: v, elementsSelectable: y, edgesUpdatable: b, edgesFocusable: x, hooks: S } = $(), C = T(() => m(e.id)), { emit: w, on: E } = Pc(C.value, o), O = s(Ac), k = c(), A = U(!1), j = U(!1), M = U(""), N = U(null), P = U("source"), F = U(null), I = W(() => C.value.selectable === void 0 ? y.value : C.value.selectable), L = W(() => C.value.updatable === void 0 ? b.value : C.value.updatable), R = W(() => C.value.focusable === void 0 ? x.value : C.value.focusable);
		D(Oc, e.id), D(kc, F);
		let z = T(() => C.value.class instanceof Function ? C.value.class(C.value) : C.value.class), B = T(() => C.value.style instanceof Function ? C.value.style(C.value) : C.value.style), V = T(() => {
			let e = C.value.type || "default", t = O?.[`edge-${e}`];
			if (t) return t;
			let n = C.value.template ?? d.value[e];
			if (typeof n == "string" && k) {
				let t = Object.keys(k.appContext.components);
				t && t.includes(e) && (n = p(e, !1));
			}
			return n && typeof n != "string" ? n : (o.error(new Z(X.EDGE_TYPE_MISSING, n)), !1);
		}), { handlePointerDown: H } = Lc({
			nodeId: M,
			handleId: N,
			type: P,
			isValidConnection: g,
			edgeUpdaterType: P,
			onEdgeUpdate: te,
			onEdgeUpdateEnd: K
		});
		return () => {
			let r = h(C.value.source), s = h(C.value.target), c = "pathOptions" in C.value ? C.value.pathOptions : {};
			if (!r && !s) return o.error(new Z(X.EDGE_SOURCE_TARGET_MISSING, C.value.id, C.value.source, C.value.target)), null;
			if (!r) return o.error(new Z(X.EDGE_SOURCE_MISSING, C.value.id, C.value.source)), null;
			if (!s) return o.error(new Z(X.EDGE_TARGET_MISSING, C.value.id, C.value.target)), null;
			if (!C.value || C.value.hidden || r.hidden || s.hidden) return null;
			let l;
			l = i.value === xo.Strict ? r.handleBounds.source : [...r.handleBounds.source || [], ...r.handleBounds.target || []];
			let f = Us(l, C.value.sourceHandle), p;
			p = i.value === xo.Strict ? s.handleBounds.target : [...s.handleBounds.target || [], ...s.handleBounds.source || []];
			let m = Us(p, C.value.targetHandle), g = f?.position || J.Bottom, _ = m?.position || J.Top, { x: v, y } = Hs(r, f, g), { x: b, y: x } = Hs(s, m, _);
			return C.value.sourceX = v, C.value.sourceY = y, C.value.targetX = b, C.value.targetY = x, n("g", {
				ref: F,
				key: e.id,
				"data-id": e.id,
				class: [
					"vue-flow__edge",
					`vue-flow__edge-${V.value === !1 ? "default" : C.value.type || "default"}`,
					u.value,
					z.value,
					{
						updating: A.value,
						selected: C.value.selected,
						animated: C.value.animated,
						inactive: !I.value && !S.value.edgeClick.hasListeners()
					}
				],
				tabIndex: R.value ? 0 : void 0,
				"aria-label": C.value.ariaLabel === null ? void 0 : C.value.ariaLabel ?? `Edge from ${C.value.source} to ${C.value.target}`,
				"aria-describedby": R.value ? `${Po}-${t}` : void 0,
				"aria-roledescription": "edge",
				role: R.value ? "group" : "img",
				...C.value.domAttributes,
				onClick: ne,
				onContextmenu: re,
				onDblclick: ie,
				onMouseenter: ae,
				onMousemove: oe,
				onMouseleave: se,
				onKeyDown: R.value ? ue : void 0
			}, [j.value ? null : n(V.value === !1 ? d.value.default : V.value, {
				id: e.id,
				sourceNode: r,
				targetNode: s,
				source: C.value.source,
				target: C.value.target,
				type: C.value.type,
				updatable: L.value,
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
					...E
				},
				style: B.value,
				markerStart: `url('#${bs(C.value.markerStart, t)}')`,
				markerEnd: `url('#${bs(C.value.markerEnd, t)}')`,
				sourcePosition: g,
				targetPosition: _,
				sourceX: v,
				sourceY: y,
				targetX: b,
				targetY: x,
				sourceHandleId: C.value.sourceHandle,
				targetHandleId: C.value.targetHandle,
				interactionWidth: C.value.interactionWidth,
				...c
			}), [L.value === "source" || L.value === !0 ? [n("g", {
				onMousedown: ce,
				onMouseenter: ee,
				onMouseout: G
			}, n(ru, {
				position: g,
				centerX: v,
				centerY: y,
				radius: a.value,
				type: "source",
				"data-type": "source"
			}))] : null, L.value === "target" || L.value === !0 ? [n("g", {
				onMousedown: le,
				onMouseenter: ee,
				onMouseout: G
			}, n(ru, {
				position: _,
				centerX: b,
				centerY: x,
				radius: a.value,
				type: "target",
				"data-type": "target"
			}))] : null]]);
		};
		function ee() {
			A.value = !0;
		}
		function G() {
			A.value = !1;
		}
		function te(e, t) {
			w.update({
				event: e,
				edge: C.value,
				connection: t
			});
		}
		function K(e) {
			w.updateEnd({
				event: e,
				edge: C.value
			}), j.value = !1;
		}
		function q(e, t) {
			e.button === 0 && (j.value = !0, M.value = t ? C.value.target : C.value.source, N.value = (t ? C.value.targetHandle : C.value.sourceHandle) ?? null, P.value = t ? "target" : "source", w.updateStart({
				event: e,
				edge: C.value
			}), H(e));
		}
		function ne(e) {
			var t;
			let n = {
				event: e,
				edge: C.value
			};
			I.value && (l.value = !1, C.value.selected && _.value ? (f([C.value]), (t = F.value) == null || t.blur()) : r([C.value])), w.click(n);
		}
		function re(e) {
			w.contextMenu({
				event: e,
				edge: C.value
			});
		}
		function ie(e) {
			w.doubleClick({
				event: e,
				edge: C.value
			});
		}
		function ae(e) {
			w.mouseEnter({
				event: e,
				edge: C.value
			});
		}
		function oe(e) {
			w.mouseMove({
				event: e,
				edge: C.value
			});
		}
		function se(e) {
			w.mouseLeave({
				event: e,
				edge: C.value
			});
		}
		function ce(e) {
			q(e, !0);
		}
		function le(e) {
			q(e, !1);
		}
		function ue(t) {
			var n;
			!v.value && Io.includes(t.key) && I.value && (t.key === "Escape" ? ((n = F.value) == null || n.blur(), f([m(e.id)])) : r([m(e.id)]));
		}
	}
}), au = A({
	name: "ConnectionLine",
	compatConfig: { MODE: 3 },
	setup() {
		let { id: e, connectionMode: t, connectionStartHandle: r, connectionEndHandle: i, connectionPosition: a, connectionLineType: o, connectionLineStyle: c, connectionLineOptions: l, connectionStatus: u, viewport: d, findNode: f } = $(), p = s(Ac)?.["connection-line"], m = T(() => f(r.value?.nodeId)), h = T(() => f(i.value?.nodeId) ?? null), g = T(() => ({
			x: (a.value.x - d.value.x) / d.value.zoom,
			y: (a.value.y - d.value.y) / d.value.zoom
		})), _ = T(() => l.value.markerStart ? `url(#${bs(l.value.markerStart, e)})` : ""), v = T(() => l.value.markerEnd ? `url(#${bs(l.value.markerEnd, e)})` : "");
		return () => {
			if (!m.value || !r.value) return null;
			let e = r.value.id, a = r.value.type, s = m.value.handleBounds, d = s?.[a] ?? [];
			if (t.value === xo.Loose) {
				let e = s?.[a === "source" ? "target" : "source"] ?? [];
				d = [...d, ...e];
			}
			if (!d) return null;
			let f = (e ? d.find((t) => t.id === e) : d[0]) ?? null, y = f?.position ?? J.Top, { x: b, y: x } = Hs(m.value, f, y), S = null;
			h.value && (S = t.value === xo.Strict ? h.value.handleBounds[a === "source" ? "target" : "source"]?.find((e) => e.id === i.value?.id) || null : [...h.value.handleBounds.source ?? [], ...h.value.handleBounds.target ?? []].find((e) => e.id === i.value?.id) || null);
			let C = i.value?.position ?? (y ? uc[y] : null);
			if (!y || !C) return null;
			let w = o.value ?? l.value.type ?? bo.Bezier, T = "", E = {
				sourceX: b,
				sourceY: x,
				sourcePosition: y,
				targetX: g.value.x,
				targetY: g.value.y,
				targetPosition: C
			};
			return w === bo.Bezier ? [T] = Sl(E) : w === bo.Step ? [T] = Al({
				...E,
				borderRadius: 0
			}) : w === bo.SmoothStep ? [T] = Al(E) : w === bo.SimpleBezier ? [T] = wl(E) : T = `M${b},${x} ${g.value.x},${g.value.y}`, n("svg", { class: "vue-flow__edges vue-flow__connectionline vue-flow__container" }, n("g", { class: "vue-flow__connection" }, p ? n(p, {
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
			}) : n("path", {
				d: T,
				class: [
					l.value.class,
					u.value,
					"vue-flow__connection-path"
				],
				style: {
					...c.value,
					...l.value.style
				},
				"marker-end": v.value,
				"marker-start": _.value
			})));
		};
	}
}), ou = [
	"id",
	"markerWidth",
	"markerHeight",
	"markerUnits",
	"orient"
], su = /* @__PURE__ */ A({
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
		return (e, t) => (j(), y("marker", {
			id: e.id,
			class: "vue-flow__arrowhead",
			viewBox: "-10 -10 20 20",
			refX: "0",
			refY: "0",
			markerWidth: `${e.width}`,
			markerHeight: `${e.height}`,
			markerUnits: e.markerUnits,
			orient: e.orient
		}, [e.type === d(So).ArrowClosed ? (j(), y("polyline", {
			key: 0,
			style: N({
				stroke: e.color,
				fill: e.color,
				strokeWidth: e.strokeWidth
			}),
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			points: "-5,-4 0,0 -5,4 -5,-4"
		}, null, 4)) : K("", !0), e.type === d(So).Arrow ? (j(), y("polyline", {
			key: 1,
			style: N({
				stroke: e.color,
				strokeWidth: e.strokeWidth
			}),
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			fill: "none",
			points: "-5,-4 0,0 -5,4"
		}, null, 4)) : K("", !0)], 8, ou));
	}
}), cu = {
	class: "vue-flow__marker vue-flow__container",
	"aria-hidden": "true"
}, lu = /* @__PURE__ */ A({
	name: "MarkerDefinitions",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { id: t, edges: n, connectionLineOptions: r, defaultMarkerColor: i } = $(), a = T(() => {
			let e = /* @__PURE__ */ new Set(), a = [], o = (n) => {
				if (n) {
					let r = bs(n, t);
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
		return (e, t) => (j(), y("svg", cu, [g("defs", null, [(j(!0), y(P, null, b(a.value, (e) => (j(), H(su, {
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
}), uu = /* @__PURE__ */ A({
	name: "Edges",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { findNode: t, getEdges: n, elevateEdgesOnSelect: i } = $();
		return (e, a) => (j(), y(P, null, [
			r(lu),
			(j(!0), y(P, null, b(d(n), (e) => (j(), y("svg", {
				key: e.id,
				class: "vue-flow__edges vue-flow__container",
				style: N({ zIndex: d(Gs)(e, d(t), d(i)) })
			}, [r(d(iu), { id: e.id }, null, 8, ["id"])], 4))), 128)),
			r(d(au))
		], 64));
	}
}), du = A({
	name: "Node",
	compatConfig: { MODE: 3 },
	props: ["id", "resizeObserver"],
	setup(e) {
		let { id: t, noPanClassName: r, selectNodesOnDrag: i, nodesSelectionActive: a, multiSelectionActive: l, emits: u, removeSelectedNodes: d, addSelectedNodes: f, updateNodeDimensions: m, onUpdateNodeInternals: h, getNodeTypes: g, nodeExtent: _, elevateNodesOnSelect: v, disableKeyboardA11y: y, ariaLiveMessage: b, snapToGrid: S, snapGrid: C, nodeDragThreshold: w, nodesDraggable: E, elementsSelectable: O, nodesConnectable: k, nodesFocusable: A, hooks: j } = $(), M = U(null);
		D(Dc, M), D(Ec, e.id);
		let N = s(Ac), P = c(), F = Hc(), { node: I, parentNode: L } = zc(e.id), { emit: R, on: B } = Vc(I, u), V = W(() => I.draggable === void 0 ? E.value : I.draggable), H = W(() => I.selectable === void 0 ? O.value : I.selectable), ee = W(() => I.connectable === void 0 ? k.value : I.connectable), G = W(() => I.focusable === void 0 ? A.value : I.focusable), te = T(() => H.value || V.value || j.value.nodeClick.hasListeners() || j.value.nodeDoubleClick.hasListeners() || j.value.nodeMouseEnter.hasListeners() || j.value.nodeMouseMove.hasListeners() || j.value.nodeMouseLeave.hasListeners()), K = W(() => !!I.dimensions.width && !!I.dimensions.height), q = T(() => {
			let e = I.type || "default", t = N?.[`node-${e}`];
			if (t) return t;
			let n = I.template || g.value[e];
			if (typeof n == "string" && P) {
				let t = Object.keys(P.appContext.components);
				t && t.includes(e) && (n = p(e, !1));
			}
			return n && typeof n != "string" ? n : (u.error(new Z(X.NODE_TYPE_MISSING, n)), !1);
		}), ne = jc({
			id: e.id,
			el: M,
			disabled: () => !V.value,
			selectable: H,
			dragHandle: () => I.dragHandle,
			onStart(e) {
				R.dragStart(e);
			},
			onDrag(e) {
				R.drag(e);
			},
			onStop(e) {
				R.dragStop(e);
			},
			onClick(e) {
				pe(e);
			}
		}), re = T(() => I.class instanceof Function ? I.class(I) : I.class), ie = T(() => {
			let e = (I.style instanceof Function ? I.style(I) : I.style) || {}, t = I.width instanceof Function ? I.width(I) : I.width, n = I.height instanceof Function ? I.height(I) : I.height;
			return !e.width && t && (e.width = typeof t == "string" ? t : `${t}px`), !e.height && n && (e.height = typeof n == "string" ? n : `${n}px`), e;
		}), ae = W(() => Number(I.zIndex ?? ie.value.zIndex ?? 0));
		return h((t) => {
			(t.includes(e.id) || !t.length) && se();
		}), x(() => {
			o(() => I.hidden, (t = !1, n, r) => {
				!t && M.value && (e.resizeObserver.observe(M.value), r(() => {
					M.value && e.resizeObserver.unobserve(M.value);
				}));
			}, {
				immediate: !0,
				flush: "post"
			});
		}), o([
			() => I.type,
			() => I.sourcePosition,
			() => I.targetPosition
		], () => {
			z(() => {
				m([{
					id: e.id,
					nodeElement: M.value,
					forceUpdate: !0
				}]);
			});
		}), o([
			() => I.position.x,
			() => I.position.y,
			() => L.value?.computedPosition.x,
			() => L.value?.computedPosition.y,
			() => L.value?.computedPosition.z,
			ae,
			() => I.selected,
			() => I.dimensions.height,
			() => I.dimensions.width,
			() => L.value?.dimensions.height,
			() => L.value?.dimensions.width
		], ([e, t, n, r, i, a]) => {
			let o = {
				x: e,
				y: t,
				z: a + (v.value && I.selected ? 1e3 : 0)
			};
			n !== void 0 && r !== void 0 ? I.computedPosition = vs({
				x: n,
				y: r,
				z: i
			}, o) : I.computedPosition = o;
		}, {
			flush: "post",
			immediate: !0
		}), o([() => I.extent, _], ([e, t], [n, r]) => {
			(e !== n || t !== r) && oe();
		}), I.extent === "parent" || typeof I.extent == "object" && "range" in I.extent && I.extent.range === "parent" ? be(() => K).toBe(!0).then(oe) : oe(), () => I.hidden ? null : n("div", {
			ref: M,
			"data-id": I.id,
			class: [
				"vue-flow__node",
				`vue-flow__node-${q.value === !1 ? "default" : I.type || "default"}`,
				{
					[r.value]: V.value,
					dragging: ne?.value,
					draggable: V.value,
					selected: I.selected,
					selectable: H.value,
					parent: I.isParent
				},
				re.value
			],
			style: {
				visibility: K.value ? "visible" : "hidden",
				zIndex: I.computedPosition.z ?? ae.value,
				transform: `translate(${I.computedPosition.x}px,${I.computedPosition.y}px)`,
				pointerEvents: te.value ? "all" : "none",
				...ie.value
			},
			tabIndex: G.value ? 0 : void 0,
			role: G.value ? "group" : void 0,
			"aria-describedby": y.value ? void 0 : `${No}-${t}`,
			"aria-label": I.ariaLabel,
			"aria-roledescription": "node",
			...I.domAttributes,
			onMouseenter: ce,
			onMousemove: le,
			onMouseleave: ue,
			onContextmenu: de,
			onClick: pe,
			onDblclick: fe,
			onKeydown: me
		}, [n(q.value === !1 ? g.value.default : q.value, {
			id: I.id,
			type: I.type,
			data: I.data,
			events: {
				...I.events,
				...B
			},
			selected: I.selected,
			resizing: I.resizing,
			dragging: ne.value,
			connectable: ee.value,
			position: I.computedPosition,
			dimensions: I.dimensions,
			isValidTargetPos: I.isValidTargetPos,
			isValidSourcePos: I.isValidSourcePos,
			parent: I.parentNode,
			parentNodeId: I.parentNode,
			zIndex: I.computedPosition.z ?? ae.value,
			targetPosition: I.targetPosition,
			sourcePosition: I.sourcePosition,
			label: I.label,
			dragHandle: I.dragHandle,
			onUpdateNodeInternals: se
		})]);
		function oe() {
			let e = I.computedPosition, { computedPosition: t, position: n } = Vs(I, S.value ? $s(e, C.value) : e, u.error, _.value, L.value);
			(I.computedPosition.x !== t.x || I.computedPosition.y !== t.y) && (I.computedPosition = {
				...I.computedPosition,
				...t
			}), (I.position.x !== n.x || I.position.y !== n.y) && (I.position = n);
		}
		function se() {
			M.value && m([{
				id: e.id,
				nodeElement: M.value,
				forceUpdate: !0
			}]);
		}
		function ce(e) {
			ne?.value || R.mouseEnter({
				event: e,
				node: I
			});
		}
		function le(e) {
			ne?.value || R.mouseMove({
				event: e,
				node: I
			});
		}
		function ue(e) {
			ne?.value || R.mouseLeave({
				event: e,
				node: I
			});
		}
		function de(e) {
			return R.contextMenu({
				event: e,
				node: I
			});
		}
		function fe(e) {
			return R.doubleClick({
				event: e,
				node: I
			});
		}
		function pe(e) {
			H.value && (!i.value || !V.value || w.value > 0) && hc(I, l.value, f, d, a, !1, M.value), R.click({
				event: e,
				node: I
			});
		}
		function me(e) {
			if (!(Do(e) || y.value)) {
				if (Io.includes(e.key) && H.value) {
					let t = e.key === "Escape";
					hc(I, l.value, f, d, a, t, M.value);
				} else V.value && I.selected && Lo[e.key] && (e.preventDefault(), b.value = `Moved selected node ${e.key.replace("Arrow", "").toLowerCase()}. New position, x: ${~~I.position.x}, y: ${~~I.position.y}`, F({
					x: Lo[e.key].x,
					y: Lo[e.key].y
				}, e.shiftKey));
			}
		}
	}
}), fu = {
	height: "0",
	width: "0"
}, pu = /* @__PURE__ */ A({
	name: "EdgeLabelRenderer",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { viewportRef: t } = $(), n = W(() => t.value?.getElementsByClassName("vue-flow__edge-labels")[0]);
		return (e, t) => (j(), y("svg", null, [(j(), y("foreignObject", fu, [(j(), H(B, {
			to: n.value,
			disabled: !n.value
		}, [te(e.$slots, "default")], 8, ["to", "disabled"]))]))]));
	}
});
function mu(e = { includeHiddenNodes: !1 }) {
	let { nodes: t } = $();
	return T(() => {
		if (t.value.length === 0) return !1;
		for (let n of t.value) if ((e.includeHiddenNodes || !n.hidden) && (n?.handleBounds === void 0 || n.dimensions.width === 0 || n.dimensions.height === 0)) return !1;
		return !0;
	});
}
var hu = { class: "vue-flow__nodes vue-flow__container" }, gu = /* @__PURE__ */ A({
	name: "Nodes",
	compatConfig: { MODE: 3 },
	setup(e) {
		let { getNodes: t, updateNodeDimensions: n, emits: r } = $(), i = mu(), a = U();
		return o(i, (e) => {
			e && z(() => {
				r.nodesInitialized(t.value);
			});
		}, { immediate: !0 }), x(() => {
			a.value = new ResizeObserver((e) => {
				let t = e.map((e) => ({
					id: e.target.getAttribute("data-id"),
					nodeElement: e.target,
					forceUpdate: !0
				}));
				z(() => n(t));
			});
		}), k(() => a.value?.disconnect()), (e, n) => (j(), y("div", hu, [a.value ? (j(!0), y(P, { key: 0 }, b(d(t), (e, t, n, r) => {
			let i = [e.id];
			if (r && r.key === e.id && h(r, i)) return r;
			let o = (j(), H(d(du), {
				id: e.id,
				key: e.id,
				"resize-observer": a.value
			}, null, 8, ["id", "resize-observer"]));
			return o.memo = i, o;
		}, n, 0), 128)) : K("", !0)]));
	}
});
function _u() {
	let { emits: e } = $();
	x(() => {
		if (pc()) {
			let t = document.querySelector(".vue-flow__pane");
			t && window.getComputedStyle(t).zIndex !== "1" && e.error(new Z(X.MISSING_STYLES));
		}
	});
}
var vu = /* @__PURE__ */ g("div", { class: "vue-flow__edge-labels" }, null, -1), yu = /* @__PURE__ */ A({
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
		let i = e, a = l(), o = De(i, "modelValue", n), s = De(i, "nodes", n), c = De(i, "edges", n), u = $(i), f = Yc({
			modelValue: o,
			nodes: s,
			edges: c
		}, i, u);
		return Qc(n, u.hooks), $l(), _u(), D(Ac, a), w(f), t(u), (e, t) => (j(), y("div", {
			ref: d(u).vueFlowRef,
			class: "vue-flow"
		}, [
			r(Jl, null, {
				default: I(() => [
					r(uu),
					vu,
					r(gu),
					te(e.$slots, "zoom-pane")
				]),
				_: 3
			}),
			te(e.$slots, "default"),
			r(Ql)
		], 512));
	}
}), bu = /* @__PURE__ */ A({
	name: "Panel",
	compatConfig: { MODE: 3 },
	props: { position: {} },
	setup(e) {
		let n = e, { userSelectionActive: r } = $(), i = T(() => `${n.position}`.split("-"));
		return (e, n) => (j(), y("div", {
			class: t(["vue-flow__panel", i.value]),
			style: N({ pointerEvents: d(r) ? "none" : "all" })
		}, [te(e.$slots, "default")], 6));
	}
});
function xu() {
	let { connectionStartHandle: e, connectionEndHandle: t, connectionStatus: n, connectionPosition: r } = $();
	return {
		startHandle: e,
		endHandle: t,
		status: n,
		position: r
	};
}
function Su(e) {
	let { type: t, id: n, nodeId: r, onConnect: i, onDisconnect: s } = e, { connectionLookup: c } = $(), l = Rc(), u = W(() => a(r) ?? l), d = W(() => a(t)), f = W(() => a(n) ?? null), p = U(null), m = U();
	return o(() => c.value.get(`${u.value}-${d.value}-${f.value}`), (e) => {
		Sc(m.value, e) || (m.value = e);
	}, { immediate: !0 }), o([
		m,
		() => i !== void 0,
		() => s !== void 0
	], ([e = /* @__PURE__ */ new Map()]) => {
		p.value && p.value !== e && (xc(p.value, e, s), xc(e, p.value, i)), p.value = e;
	}, { immediate: !0 }), T(() => m.value ? Array.from(m.value.values()) : []);
}
function Cu(e = {}) {
	let { handleType: t, handleId: n, nodeId: r, onConnect: i, onDisconnect: s } = e, { connectionLookup: c } = $(), l = Rc(), u = U(null), d = U(), f = T(() => {
		let e = a(r) ?? l, i = a(t), o = a(n), s = "";
		return i && (s = o ? `-${i}-${o}` : `-${i}`), `${e}${s}`;
	});
	return o(() => c.value.get(f.value), (e) => {
		Sc(d.value, e) || (d.value = e);
	}, { immediate: !0 }), o([
		d,
		() => i !== void 0,
		() => s !== void 0
	], ([e = /* @__PURE__ */ new Map()]) => {
		u.value && u.value !== e && (xc(u.value, e, s), xc(e, u.value, i)), u.value = e;
	}, { immediate: !0 }), T(() => d.value ? Array.from(d.value.values()) : []);
}
function wu(e) {
	let { findNode: t } = $();
	return T({
		get() {
			let n = a(e);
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
			fc("You are trying to set node data via useNodesData. This is not supported.");
		}
	});
}
function Tu(e) {
	let { findEdge: t } = $();
	return T({
		get() {
			let n = a(e);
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
			fc("You are trying to set edge data via useEdgesData. This is not supported.");
		}
	});
}
//#endregion
export { q as C, ne as S, zc as _, bu as a, re as b, Sl as c, fs as d, ds as f, os as g, Ko as h, yo as i, us as l, Zs as m, Co as n, yu as o, _s as p, J as r, il as s, xo as t, ps as u, Rc as v, xs as x, $ as y };

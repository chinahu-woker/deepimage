import { $n as e, An as t, Bn as n, D as r, Hn as i, Ht as a, J as o, L as s, On as c, Rn as l, Yt as u, _n as d, b as f, ct as p, d as m, et as h, g, gt as _, h as v, it as y, k as b, mt as x, nr as S, o as C, ot as w, qt as T, r as E, rr as D, rt as O, tt as k, u as ee, v as A, vn as j, wn as M, xn as N, xt as P, y as F } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as te, t as ne } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { D as I, E as L, N as R, w as re } from "./css-CoqusTRR.js";
import { Dt as z, G as ie, Mt as ae, Nt as oe, Tt as B, ct as se, dt as V, et as ce, ft as H, gt as le, tt as ue, ut as U, wt as W, yt as de } from "./css-CUtb0eh_.js";
import { o as fe, r as pe, y as me } from "./dist-CViz-tab.js";
import { g as he, n as ge, r as _e } from "./dist-uNppaOZK.js";
import { t as ve } from "./isUndefined-CbPpEX1g.js";
import { l as ye } from "./css-CFMUdYTC.js";
import { o as be } from "./use-form-common-props-E4JlmLGb.js";
import { i as xe, o as Se, s as Ce } from "./use-form-item-DKCwLwtX.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-model-toggle/index.mjs
var we = U({
	type: H(Boolean),
	default: null
}), Te = U({ type: H(Function) }), Ee = (e) => {
	let t = `update:${e}`, r = `onUpdate:${e}`, i = [t];
	return {
		useModelToggle: ({ indicator: i, toggleReason: o, shouldHideWhenRouteChanges: c, shouldProceed: l, onShow: u, onHide: d }) => {
			let f = s(), { emit: m } = f, h = f.props, _ = g(() => n(h[r])), v = g(() => h[e] === null), y = (e) => {
				i.value !== !0 && (i.value = !0, o && (o.value = e), n(u) && u(e));
			}, b = (e) => {
				i.value !== !1 && (i.value = !1, o && (o.value = e), n(d) && d(e));
			}, x = (e) => {
				if (h.disabled === !0 || n(l) && !l()) return;
				let r = _.value && fe;
				r && m(t, !0), (v.value || !r) && y(e);
			}, S = (e) => {
				if (h.disabled === !0 || !fe) return;
				let n = _.value && fe;
				n && m(t, !1), (v.value || !n) && b(e);
			}, C = (e) => {
				W(e) && (h.disabled && e ? _.value && m(t, !1) : i.value !== e && (e ? y() : b()));
			};
			return a(() => h[e], C), c && f.appContext.config.globalProperties.$route !== void 0 && a(() => ({ ...f.proxy.$route }), () => {
				c.value && i.value && S();
			}), p(() => {
				C(h[e]);
			}), {
				hide: S,
				show: x,
				toggle: () => {
					i.value ? S() : x();
				},
				hasUpdateHandler: _
			};
		},
		useModelToggleProps: {
			[e]: we,
			[r]: Te
		},
		useModelToggleEmits: i
	};
}, { useModelToggle: De, useModelToggleProps: Oe, useModelToggleEmits: ke } = Ee("modelValue"), G = "bottom", K = "right", q = "left", Ae = "auto", je = [
	"top",
	G,
	K,
	q
], Me = "start", Ne = "clippingParents", Pe = "viewport", Fe = "popper", Ie = "reference", Le = je.reduce(function(e, t) {
	return e.concat([t + "-" + Me, t + "-end"]);
}, []), Re = [].concat(je, [Ae]).reduce(function(e, t) {
	return e.concat([
		t,
		t + "-" + Me,
		t + "-end"
	]);
}, []), ze = [
	"beforeRead",
	"read",
	"afterRead",
	"beforeMain",
	"main",
	"afterMain",
	"beforeWrite",
	"write",
	"afterWrite"
];
function J(e) {
	return e ? (e.nodeName || "").toLowerCase() : null;
}
function Y(e) {
	if (e == null) return window;
	if (e.toString() !== "[object Window]") {
		var t = e.ownerDocument;
		return t && t.defaultView || window;
	}
	return e;
}
function Be(e) {
	return e instanceof Y(e).Element || e instanceof Element;
}
function X(e) {
	return e instanceof Y(e).HTMLElement || e instanceof HTMLElement;
}
function Ve(e) {
	return typeof ShadowRoot > "u" ? !1 : e instanceof Y(e).ShadowRoot || e instanceof ShadowRoot;
}
function He(e) {
	var t = e.state;
	Object.keys(t.elements).forEach(function(e) {
		var n = t.styles[e] || {}, r = t.attributes[e] || {}, i = t.elements[e];
		!X(i) || !J(i) || (Object.assign(i.style, n), Object.keys(r).forEach(function(e) {
			var t = r[e];
			t === !1 ? i.removeAttribute(e) : i.setAttribute(e, t === !0 ? "" : t);
		}));
	});
}
function Ue(e) {
	var t = e.state, n = {
		popper: {
			position: t.options.strategy,
			left: "0",
			top: "0",
			margin: "0"
		},
		arrow: { position: "absolute" },
		reference: {}
	};
	return Object.assign(t.elements.popper.style, n.popper), t.styles = n, t.elements.arrow && Object.assign(t.elements.arrow.style, n.arrow), function() {
		Object.keys(t.elements).forEach(function(e) {
			var r = t.elements[e], i = t.attributes[e] || {}, a = Object.keys(t.styles.hasOwnProperty(e) ? t.styles[e] : n[e]).reduce(function(e, t) {
				return e[t] = "", e;
			}, {});
			!X(r) || !J(r) || (Object.assign(r.style, a), Object.keys(i).forEach(function(e) {
				r.removeAttribute(e);
			}));
		});
	};
}
var We = {
	name: "applyStyles",
	enabled: !0,
	phase: "write",
	fn: He,
	effect: Ue,
	requires: ["computeStyles"]
};
function Z(e) {
	return e.split("-")[0];
}
var Ge = Math.max, Ke = Math.min, qe = Math.round;
function Je() {
	var e = navigator.userAgentData;
	return e != null && e.brands && Array.isArray(e.brands) ? e.brands.map(function(e) {
		return e.brand + "/" + e.version;
	}).join(" ") : navigator.userAgent;
}
function Ye() {
	return !/^((?!chrome|android).)*safari/i.test(Je());
}
function Xe(e, t, n) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	var r = e.getBoundingClientRect(), i = 1, a = 1;
	t && X(e) && (i = e.offsetWidth > 0 && qe(r.width) / e.offsetWidth || 1, a = e.offsetHeight > 0 && qe(r.height) / e.offsetHeight || 1);
	var o = (Be(e) ? Y(e) : window).visualViewport, s = !Ye() && n, c = (r.left + (s && o ? o.offsetLeft : 0)) / i, l = (r.top + (s && o ? o.offsetTop : 0)) / a, u = r.width / i, d = r.height / a;
	return {
		width: u,
		height: d,
		top: l,
		right: c + u,
		bottom: l + d,
		left: c,
		x: c,
		y: l
	};
}
function Ze(e) {
	var t = Xe(e), n = e.offsetWidth, r = e.offsetHeight;
	return Math.abs(t.width - n) <= 1 && (n = t.width), Math.abs(t.height - r) <= 1 && (r = t.height), {
		x: e.offsetLeft,
		y: e.offsetTop,
		width: n,
		height: r
	};
}
function Qe(e, t) {
	var n = t.getRootNode && t.getRootNode();
	if (e.contains(t)) return !0;
	if (n && Ve(n)) {
		var r = t;
		do {
			if (r && e.isSameNode(r)) return !0;
			r = r.parentNode || r.host;
		} while (r);
	}
	return !1;
}
function Q(e) {
	return Y(e).getComputedStyle(e);
}
function $e(e) {
	return [
		"table",
		"td",
		"th"
	].indexOf(J(e)) >= 0;
}
function $(e) {
	return ((Be(e) ? e.ownerDocument : e.document) || window.document).documentElement;
}
function et(e) {
	return J(e) === "html" ? e : e.assignedSlot || e.parentNode || (Ve(e) ? e.host : null) || $(e);
}
function tt(e) {
	return !X(e) || Q(e).position === "fixed" ? null : e.offsetParent;
}
function nt(e) {
	var t = /firefox/i.test(Je());
	if (/Trident/i.test(Je()) && X(e) && Q(e).position === "fixed") return null;
	var n = et(e);
	for (Ve(n) && (n = n.host); X(n) && ["html", "body"].indexOf(J(n)) < 0;) {
		var r = Q(n);
		if (r.transform !== "none" || r.perspective !== "none" || r.contain === "paint" || ["transform", "perspective"].indexOf(r.willChange) !== -1 || t && r.willChange === "filter" || t && r.filter && r.filter !== "none") return n;
		n = n.parentNode;
	}
	return null;
}
function rt(e) {
	for (var t = Y(e), n = tt(e); n && $e(n) && Q(n).position === "static";) n = tt(n);
	return n && (J(n) === "html" || J(n) === "body" && Q(n).position === "static") ? t : n || nt(e) || t;
}
function it(e) {
	return ["top", "bottom"].indexOf(e) >= 0 ? "x" : "y";
}
function at(e, t, n) {
	return Ge(e, Ke(t, n));
}
function ot(e, t, n) {
	var r = at(e, t, n);
	return r > n ? n : r;
}
function st() {
	return {
		top: 0,
		right: 0,
		bottom: 0,
		left: 0
	};
}
function ct(e) {
	return Object.assign({}, st(), e);
}
function lt(e, t) {
	return t.reduce(function(t, n) {
		return t[n] = e, t;
	}, {});
}
var ut = function(e, t) {
	return e = typeof e == "function" ? e(Object.assign({}, t.rects, { placement: t.placement })) : e, ct(typeof e == "number" ? lt(e, je) : e);
};
function dt(e) {
	var t, n = e.state, r = e.name, i = e.options, a = n.elements.arrow, o = n.modifiersData.popperOffsets, s = Z(n.placement), c = it(s), l = ["left", "right"].indexOf(s) >= 0 ? "height" : "width";
	if (a && o) {
		var u = ut(i.padding, n), d = Ze(a), f = c === "y" ? "top" : q, p = c === "y" ? G : K, m = n.rects.reference[l] + n.rects.reference[c] - o[c] - n.rects.popper[l], h = o[c] - n.rects.reference[c], g = rt(a), _ = g ? c === "y" ? g.clientHeight || 0 : g.clientWidth || 0 : 0, v = m / 2 - h / 2, y = u[f], b = _ - d[l] - u[p], x = _ / 2 - d[l] / 2 + v, S = at(y, x, b), C = c;
		n.modifiersData[r] = (t = {}, t[C] = S, t.centerOffset = S - x, t);
	}
}
function ft(e) {
	var t = e.state, n = e.options.element, r = n === void 0 ? "[data-popper-arrow]" : n;
	r != null && (typeof r == "string" && (r = t.elements.popper.querySelector(r), !r) || Qe(t.elements.popper, r) && (t.elements.arrow = r));
}
var pt = {
	name: "arrow",
	enabled: !0,
	phase: "main",
	fn: dt,
	effect: ft,
	requires: ["popperOffsets"],
	requiresIfExists: ["preventOverflow"]
};
function mt(e) {
	return e.split("-")[1];
}
var ht = {
	top: "auto",
	right: "auto",
	bottom: "auto",
	left: "auto"
};
function gt(e, t) {
	var n = e.x, r = e.y, i = t.devicePixelRatio || 1;
	return {
		x: qe(n * i) / i || 0,
		y: qe(r * i) / i || 0
	};
}
function _t(e) {
	var t, n = e.popper, r = e.popperRect, i = e.placement, a = e.variation, o = e.offsets, s = e.position, c = e.gpuAcceleration, l = e.adaptive, u = e.roundOffsets, d = e.isFixed, f = o.x, p = f === void 0 ? 0 : f, m = o.y, h = m === void 0 ? 0 : m, g = typeof u == "function" ? u({
		x: p,
		y: h
	}) : {
		x: p,
		y: h
	};
	p = g.x, h = g.y;
	var _ = o.hasOwnProperty("x"), v = o.hasOwnProperty("y"), y = q, b = "top", x = window;
	if (l) {
		var S = rt(n), C = "clientHeight", w = "clientWidth";
		if (S === Y(n) && (S = $(n), Q(S).position !== "static" && s === "absolute" && (C = "scrollHeight", w = "scrollWidth")), S = S, i === "top" || (i === "left" || i === "right") && a === "end") {
			b = G;
			var T = d && S === x && x.visualViewport ? x.visualViewport.height : S[C];
			h -= T - r.height, h *= c ? 1 : -1;
		}
		if (i === "left" || (i === "top" || i === "bottom") && a === "end") {
			y = K;
			var E = d && S === x && x.visualViewport ? x.visualViewport.width : S[w];
			p -= E - r.width, p *= c ? 1 : -1;
		}
	}
	var D = Object.assign({ position: s }, l && ht), O = u === !0 ? gt({
		x: p,
		y: h
	}, Y(n)) : {
		x: p,
		y: h
	};
	if (p = O.x, h = O.y, c) {
		var k;
		return Object.assign({}, D, (k = {}, k[b] = v ? "0" : "", k[y] = _ ? "0" : "", k.transform = (x.devicePixelRatio || 1) <= 1 ? "translate(" + p + "px, " + h + "px)" : "translate3d(" + p + "px, " + h + "px, 0)", k));
	}
	return Object.assign({}, D, (t = {}, t[b] = v ? h + "px" : "", t[y] = _ ? p + "px" : "", t.transform = "", t));
}
function vt(e) {
	var t = e.state, n = e.options, r = n.gpuAcceleration, i = r === void 0 || r, a = n.adaptive, o = a === void 0 || a, s = n.roundOffsets, c = s === void 0 || s, l = {
		placement: Z(t.placement),
		variation: mt(t.placement),
		popper: t.elements.popper,
		popperRect: t.rects.popper,
		gpuAcceleration: i,
		isFixed: t.options.strategy === "fixed"
	};
	t.modifiersData.popperOffsets != null && (t.styles.popper = Object.assign({}, t.styles.popper, _t(Object.assign({}, l, {
		offsets: t.modifiersData.popperOffsets,
		position: t.options.strategy,
		adaptive: o,
		roundOffsets: c
	})))), t.modifiersData.arrow != null && (t.styles.arrow = Object.assign({}, t.styles.arrow, _t(Object.assign({}, l, {
		offsets: t.modifiersData.arrow,
		position: "absolute",
		adaptive: !1,
		roundOffsets: c
	})))), t.attributes.popper = Object.assign({}, t.attributes.popper, { "data-popper-placement": t.placement });
}
var yt = {
	name: "computeStyles",
	enabled: !0,
	phase: "beforeWrite",
	fn: vt,
	data: {}
}, bt = { passive: !0 };
function xt(e) {
	var t = e.state, n = e.instance, r = e.options, i = r.scroll, a = i === void 0 || i, o = r.resize, s = o === void 0 || o, c = Y(t.elements.popper), l = [].concat(t.scrollParents.reference, t.scrollParents.popper);
	return a && l.forEach(function(e) {
		e.addEventListener("scroll", n.update, bt);
	}), s && c.addEventListener("resize", n.update, bt), function() {
		a && l.forEach(function(e) {
			e.removeEventListener("scroll", n.update, bt);
		}), s && c.removeEventListener("resize", n.update, bt);
	};
}
var St = {
	name: "eventListeners",
	enabled: !0,
	phase: "write",
	fn: function() {},
	effect: xt,
	data: {}
}, Ct = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function wt(e) {
	return e.replace(/left|right|bottom|top/g, function(e) {
		return Ct[e];
	});
}
var Tt = {
	start: "end",
	end: "start"
};
function Et(e) {
	return e.replace(/start|end/g, function(e) {
		return Tt[e];
	});
}
function Dt(e) {
	var t = Y(e);
	return {
		scrollLeft: t.pageXOffset,
		scrollTop: t.pageYOffset
	};
}
function Ot(e) {
	return Xe($(e)).left + Dt(e).scrollLeft;
}
function kt(e, t) {
	var n = Y(e), r = $(e), i = n.visualViewport, a = r.clientWidth, o = r.clientHeight, s = 0, c = 0;
	if (i) {
		a = i.width, o = i.height;
		var l = Ye();
		(l || !l && t === "fixed") && (s = i.offsetLeft, c = i.offsetTop);
	}
	return {
		width: a,
		height: o,
		x: s + Ot(e),
		y: c
	};
}
function At(e) {
	var t = $(e), n = Dt(e), r = e.ownerDocument?.body, i = Ge(t.scrollWidth, t.clientWidth, r ? r.scrollWidth : 0, r ? r.clientWidth : 0), a = Ge(t.scrollHeight, t.clientHeight, r ? r.scrollHeight : 0, r ? r.clientHeight : 0), o = -n.scrollLeft + Ot(e), s = -n.scrollTop;
	return Q(r || t).direction === "rtl" && (o += Ge(t.clientWidth, r ? r.clientWidth : 0) - i), {
		width: i,
		height: a,
		x: o,
		y: s
	};
}
function jt(e) {
	var t = Q(e), n = t.overflow, r = t.overflowX, i = t.overflowY;
	return /auto|scroll|overlay|hidden/.test(n + i + r);
}
function Mt(e) {
	return [
		"html",
		"body",
		"#document"
	].indexOf(J(e)) >= 0 ? e.ownerDocument.body : X(e) && jt(e) ? e : Mt(et(e));
}
function Nt(e, t) {
	t === void 0 && (t = []);
	var n = Mt(e), r = n === e.ownerDocument?.body, i = Y(n), a = r ? [i].concat(i.visualViewport || [], jt(n) ? n : []) : n, o = t.concat(a);
	return r ? o : o.concat(Nt(et(a)));
}
function Pt(e) {
	return Object.assign({}, e, {
		left: e.x,
		top: e.y,
		right: e.x + e.width,
		bottom: e.y + e.height
	});
}
function Ft(e, t) {
	var n = Xe(e, !1, t === "fixed");
	return n.top += e.clientTop, n.left += e.clientLeft, n.bottom = n.top + e.clientHeight, n.right = n.left + e.clientWidth, n.width = e.clientWidth, n.height = e.clientHeight, n.x = n.left, n.y = n.top, n;
}
function It(e, t, n) {
	return t === "viewport" ? Pt(kt(e, n)) : Be(t) ? Ft(t, n) : Pt(At($(e)));
}
function Lt(e) {
	var t = Nt(et(e)), n = ["absolute", "fixed"].indexOf(Q(e).position) >= 0 && X(e) ? rt(e) : e;
	return Be(n) ? t.filter(function(e) {
		return Be(e) && Qe(e, n) && J(e) !== "body";
	}) : [];
}
function Rt(e, t, n, r) {
	var i = t === "clippingParents" ? Lt(e) : [].concat(t), a = [].concat(i, [n]), o = a[0], s = a.reduce(function(t, n) {
		var i = It(e, n, r);
		return t.top = Ge(i.top, t.top), t.right = Ke(i.right, t.right), t.bottom = Ke(i.bottom, t.bottom), t.left = Ge(i.left, t.left), t;
	}, It(e, o, r));
	return s.width = s.right - s.left, s.height = s.bottom - s.top, s.x = s.left, s.y = s.top, s;
}
function zt(e) {
	var t = e.reference, n = e.element, r = e.placement, i = r ? Z(r) : null, a = r ? mt(r) : null, o = t.x + t.width / 2 - n.width / 2, s = t.y + t.height / 2 - n.height / 2, c;
	switch (i) {
		case "top":
			c = {
				x: o,
				y: t.y - n.height
			};
			break;
		case G:
			c = {
				x: o,
				y: t.y + t.height
			};
			break;
		case K:
			c = {
				x: t.x + t.width,
				y: s
			};
			break;
		case q:
			c = {
				x: t.x - n.width,
				y: s
			};
			break;
		default: c = {
			x: t.x,
			y: t.y
		};
	}
	var l = i ? it(i) : null;
	if (l != null) {
		var u = l === "y" ? "height" : "width";
		switch (a) {
			case Me:
				c[l] = c[l] - (t[u] / 2 - n[u] / 2);
				break;
			case "end": c[l] = c[l] + (t[u] / 2 - n[u] / 2);
		}
	}
	return c;
}
function Bt(e, t) {
	t === void 0 && (t = {});
	var n = t, r = n.placement, i = r === void 0 ? e.placement : r, a = n.strategy, o = a === void 0 ? e.strategy : a, s = n.boundary, c = s === void 0 ? Ne : s, l = n.rootBoundary, u = l === void 0 ? Pe : l, d = n.elementContext, f = d === void 0 ? Fe : d, p = n.altBoundary, m = p !== void 0 && p, h = n.padding, g = h === void 0 ? 0 : h, _ = ct(typeof g == "number" ? lt(g, je) : g), v = f === "popper" ? Ie : Fe, y = e.rects.popper, b = e.elements[m ? v : f], x = Rt(Be(b) ? b : b.contextElement || $(e.elements.popper), c, u, o), S = Xe(e.elements.reference), C = zt({
		reference: S,
		element: y,
		placement: i
	}), w = Pt(Object.assign({}, y, C)), T = f === "popper" ? w : S, E = {
		top: x.top - T.top + _.top,
		bottom: T.bottom - x.bottom + _.bottom,
		left: x.left - T.left + _.left,
		right: T.right - x.right + _.right
	}, D = e.modifiersData.offset;
	if (f === "popper" && D) {
		var O = D[i];
		Object.keys(E).forEach(function(e) {
			var t = ["right", "bottom"].indexOf(e) >= 0 ? 1 : -1, n = ["top", "bottom"].indexOf(e) >= 0 ? "y" : "x";
			E[e] += O[n] * t;
		});
	}
	return E;
}
function Vt(e, t) {
	t === void 0 && (t = {});
	var n = t, r = n.placement, i = n.boundary, a = n.rootBoundary, o = n.padding, s = n.flipVariations, c = n.allowedAutoPlacements, l = c === void 0 ? Re : c, u = mt(r), d = u ? s ? Le : Le.filter(function(e) {
		return mt(e) === u;
	}) : je, f = d.filter(function(e) {
		return l.indexOf(e) >= 0;
	});
	f.length === 0 && (f = d);
	var p = f.reduce(function(t, n) {
		return t[n] = Bt(e, {
			placement: n,
			boundary: i,
			rootBoundary: a,
			padding: o
		})[Z(n)], t;
	}, {});
	return Object.keys(p).sort(function(e, t) {
		return p[e] - p[t];
	});
}
function Ht(e) {
	if (Z(e) === "auto") return [];
	var t = wt(e);
	return [
		Et(e),
		t,
		Et(t)
	];
}
function Ut(e) {
	var t = e.state, n = e.options, r = e.name;
	if (!t.modifiersData[r]._skip) {
		for (var i = n.mainAxis, a = i === void 0 || i, o = n.altAxis, s = o === void 0 || o, c = n.fallbackPlacements, l = n.padding, u = n.boundary, d = n.rootBoundary, f = n.altBoundary, p = n.flipVariations, m = p === void 0 || p, h = n.allowedAutoPlacements, g = t.options.placement, _ = Z(g) === g, v = c || (_ || !m ? [wt(g)] : Ht(g)), y = [g].concat(v).reduce(function(e, n) {
			return e.concat(Z(n) === "auto" ? Vt(t, {
				placement: n,
				boundary: u,
				rootBoundary: d,
				padding: l,
				flipVariations: m,
				allowedAutoPlacements: h
			}) : n);
		}, []), b = t.rects.reference, x = t.rects.popper, S = /* @__PURE__ */ new Map(), C = !0, w = y[0], T = 0; T < y.length; T++) {
			var E = y[T], D = Z(E), O = mt(E) === Me, k = ["top", G].indexOf(D) >= 0, ee = k ? "width" : "height", A = Bt(t, {
				placement: E,
				boundary: u,
				rootBoundary: d,
				altBoundary: f,
				padding: l
			}), j = k ? O ? K : q : O ? G : "top";
			b[ee] > x[ee] && (j = wt(j));
			var M = wt(j), N = [];
			if (a && N.push(A[D] <= 0), s && N.push(A[j] <= 0, A[M] <= 0), N.every(function(e) {
				return e;
			})) {
				w = E, C = !1;
				break;
			}
			S.set(E, N);
		}
		if (C) for (var P = m ? 3 : 1, F = function(e) {
			var t = y.find(function(t) {
				var n = S.get(t);
				if (n) return n.slice(0, e).every(function(e) {
					return e;
				});
			});
			if (t) return w = t, "break";
		}, te = P; te > 0 && F(te) !== "break"; te--);
		t.placement !== w && (t.modifiersData[r]._skip = !0, t.placement = w, t.reset = !0);
	}
}
var Wt = {
	name: "flip",
	enabled: !0,
	phase: "main",
	fn: Ut,
	requiresIfExists: ["offset"],
	data: { _skip: !1 }
};
function Gt(e, t, n) {
	return n === void 0 && (n = {
		x: 0,
		y: 0
	}), {
		top: e.top - t.height - n.y,
		right: e.right - t.width + n.x,
		bottom: e.bottom - t.height + n.y,
		left: e.left - t.width - n.x
	};
}
function Kt(e) {
	return [
		"top",
		K,
		G,
		q
	].some(function(t) {
		return e[t] >= 0;
	});
}
function qt(e) {
	var t = e.state, n = e.name, r = t.rects.reference, i = t.rects.popper, a = t.modifiersData.preventOverflow, o = Bt(t, { elementContext: "reference" }), s = Bt(t, { altBoundary: !0 }), c = Gt(o, r), l = Gt(s, i, a), u = Kt(c), d = Kt(l);
	t.modifiersData[n] = {
		referenceClippingOffsets: c,
		popperEscapeOffsets: l,
		isReferenceHidden: u,
		hasPopperEscaped: d
	}, t.attributes.popper = Object.assign({}, t.attributes.popper, {
		"data-popper-reference-hidden": u,
		"data-popper-escaped": d
	});
}
var Jt = {
	name: "hide",
	enabled: !0,
	phase: "main",
	requiresIfExists: ["preventOverflow"],
	fn: qt
};
function Yt(e, t, n) {
	var r = Z(e), i = ["left", "top"].indexOf(r) >= 0 ? -1 : 1, a = typeof n == "function" ? n(Object.assign({}, t, { placement: e })) : n, o = a[0], s = a[1];
	return o ||= 0, s = (s || 0) * i, ["left", "right"].indexOf(r) >= 0 ? {
		x: s,
		y: o
	} : {
		x: o,
		y: s
	};
}
function Xt(e) {
	var t = e.state, n = e.options, r = e.name, i = n.offset, a = i === void 0 ? [0, 0] : i, o = Re.reduce(function(e, n) {
		return e[n] = Yt(n, t.rects, a), e;
	}, {}), s = o[t.placement], c = s.x, l = s.y;
	t.modifiersData.popperOffsets != null && (t.modifiersData.popperOffsets.x += c, t.modifiersData.popperOffsets.y += l), t.modifiersData[r] = o;
}
var Zt = {
	name: "offset",
	enabled: !0,
	phase: "main",
	requires: ["popperOffsets"],
	fn: Xt
};
function Qt(e) {
	var t = e.state, n = e.name;
	t.modifiersData[n] = zt({
		reference: t.rects.reference,
		element: t.rects.popper,
		placement: t.placement
	});
}
var $t = {
	name: "popperOffsets",
	enabled: !0,
	phase: "read",
	fn: Qt,
	data: {}
};
function en(e) {
	return e === "x" ? "y" : "x";
}
function tn(e) {
	var t = e.state, n = e.options, r = e.name, i = n.mainAxis, a = i === void 0 || i, o = n.altAxis, s = o !== void 0 && o, c = n.boundary, l = n.rootBoundary, u = n.altBoundary, d = n.padding, f = n.tether, p = f === void 0 || f, m = n.tetherOffset, h = m === void 0 ? 0 : m, g = Bt(t, {
		boundary: c,
		rootBoundary: l,
		padding: d,
		altBoundary: u
	}), _ = Z(t.placement), v = mt(t.placement), y = !v, b = it(_), x = en(b), S = t.modifiersData.popperOffsets, C = t.rects.reference, w = t.rects.popper, T = typeof h == "function" ? h(Object.assign({}, t.rects, { placement: t.placement })) : h, E = typeof T == "number" ? {
		mainAxis: T,
		altAxis: T
	} : Object.assign({
		mainAxis: 0,
		altAxis: 0
	}, T), D = t.modifiersData.offset ? t.modifiersData.offset[t.placement] : null, O = {
		x: 0,
		y: 0
	};
	if (S) {
		if (a) {
			var k = b === "y" ? "top" : q, ee = b === "y" ? G : K, A = b === "y" ? "height" : "width", j = S[b], M = j + g[k], N = j - g[ee], P = p ? -w[A] / 2 : 0, F = v === "start" ? C[A] : w[A], te = v === "start" ? -w[A] : -C[A], ne = t.elements.arrow, I = p && ne ? Ze(ne) : {
				width: 0,
				height: 0
			}, L = t.modifiersData["arrow#persistent"] ? t.modifiersData["arrow#persistent"].padding : st(), R = L[k], re = L[ee], z = at(0, C[A], I[A]), ie = y ? C[A] / 2 - P - z - R - E.mainAxis : F - z - R - E.mainAxis, ae = y ? -C[A] / 2 + P + z + re + E.mainAxis : te + z + re + E.mainAxis, oe = t.elements.arrow && rt(t.elements.arrow), B = oe ? b === "y" ? oe.clientTop || 0 : oe.clientLeft || 0 : 0, se = D?.[b] ?? 0, V = j + ie - se - B, ce = j + ae - se, H = at(p ? Ke(M, V) : M, j, p ? Ge(N, ce) : N);
			S[b] = H, O[b] = H - j;
		}
		if (s) {
			var le = b === "x" ? "top" : q, ue = b === "x" ? G : K, U = S[x], W = x === "y" ? "height" : "width", de = U + g[le], fe = U - g[ue], pe = ["top", q].indexOf(_) !== -1, me = D?.[x] ?? 0, he = pe ? de : U - C[W] - w[W] - me + E.altAxis, ge = pe ? U + C[W] + w[W] - me - E.altAxis : fe, _e = p && pe ? ot(he, U, ge) : at(p ? he : de, U, p ? ge : fe);
			S[x] = _e, O[x] = _e - U;
		}
		t.modifiersData[r] = O;
	}
}
var nn = {
	name: "preventOverflow",
	enabled: !0,
	phase: "main",
	fn: tn,
	requiresIfExists: ["offset"]
};
function rn(e) {
	return {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	};
}
function an(e) {
	return e === Y(e) || !X(e) ? Dt(e) : rn(e);
}
function on(e) {
	var t = e.getBoundingClientRect(), n = qe(t.width) / e.offsetWidth || 1, r = qe(t.height) / e.offsetHeight || 1;
	return n !== 1 || r !== 1;
}
function sn(e, t, n) {
	n === void 0 && (n = !1);
	var r = X(t), i = X(t) && on(t), a = $(t), o = Xe(e, i, n), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = {
		x: 0,
		y: 0
	};
	return (r || !r && !n) && ((J(t) !== "body" || jt(a)) && (s = an(t)), X(t) ? (c = Xe(t, !0), c.x += t.clientLeft, c.y += t.clientTop) : a && (c.x = Ot(a))), {
		x: o.left + s.scrollLeft - c.x,
		y: o.top + s.scrollTop - c.y,
		width: o.width,
		height: o.height
	};
}
function cn(e) {
	var t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), r = [];
	e.forEach(function(e) {
		t.set(e.name, e);
	});
	function i(e) {
		n.add(e.name), [].concat(e.requires || [], e.requiresIfExists || []).forEach(function(e) {
			if (!n.has(e)) {
				var r = t.get(e);
				r && i(r);
			}
		}), r.push(e);
	}
	return e.forEach(function(e) {
		n.has(e.name) || i(e);
	}), r;
}
function ln(e) {
	var t = cn(e);
	return ze.reduce(function(e, n) {
		return e.concat(t.filter(function(e) {
			return e.phase === n;
		}));
	}, []);
}
function un(e) {
	var t;
	return function() {
		return t ||= new Promise(function(n) {
			Promise.resolve().then(function() {
				t = void 0, n(e());
			});
		}), t;
	};
}
function dn(e) {
	var t = e.reduce(function(e, t) {
		var n = e[t.name];
		return e[t.name] = n ? Object.assign({}, n, t, {
			options: Object.assign({}, n.options, t.options),
			data: Object.assign({}, n.data, t.data)
		}) : t, e;
	}, {});
	return Object.keys(t).map(function(e) {
		return t[e];
	});
}
var fn = {
	placement: "bottom",
	modifiers: [],
	strategy: "absolute"
};
function pn() {
	return ![...arguments].some(function(e) {
		return !(e && typeof e.getBoundingClientRect == "function");
	});
}
function mn(e) {
	e === void 0 && (e = {});
	var t = e, n = t.defaultModifiers, r = n === void 0 ? [] : n, i = t.defaultOptions, a = i === void 0 ? fn : i;
	return function(e, t, n) {
		n === void 0 && (n = a);
		var i = {
			placement: "bottom",
			orderedModifiers: [],
			options: Object.assign({}, fn, a),
			modifiersData: {},
			elements: {
				reference: e,
				popper: t
			},
			attributes: {},
			styles: {}
		}, o = [], s = !1, c = {
			state: i,
			setOptions: function(n) {
				var o = typeof n == "function" ? n(i.options) : n;
				u(), i.options = Object.assign({}, a, i.options, o), i.scrollParents = {
					reference: Be(e) ? Nt(e) : e.contextElement ? Nt(e.contextElement) : [],
					popper: Nt(t)
				};
				var s = ln(dn([].concat(r, i.options.modifiers)));
				return i.orderedModifiers = s.filter(function(e) {
					return e.enabled;
				}), l(), c.update();
			},
			forceUpdate: function() {
				if (!s) {
					var e = i.elements, t = e.reference, n = e.popper;
					if (pn(t, n)) {
						i.rects = {
							reference: sn(t, rt(n), i.options.strategy === "fixed"),
							popper: Ze(n)
						}, i.reset = !1, i.placement = i.options.placement, i.orderedModifiers.forEach(function(e) {
							return i.modifiersData[e.name] = Object.assign({}, e.data);
						});
						for (var r = 0; r < i.orderedModifiers.length; r++) {
							if (i.reset === !0) {
								i.reset = !1, r = -1;
								continue;
							}
							var a = i.orderedModifiers[r], o = a.fn, l = a.options, u = l === void 0 ? {} : l, d = a.name;
							typeof o == "function" && (i = o({
								state: i,
								options: u,
								name: d,
								instance: c
							}) || i);
						}
					}
				}
			},
			update: un(function() {
				return new Promise(function(e) {
					c.forceUpdate(), e(i);
				});
			}),
			destroy: function() {
				u(), s = !0;
			}
		};
		if (!pn(e, t)) return c;
		c.setOptions(n).then(function(e) {
			!s && n.onFirstUpdate && n.onFirstUpdate(e);
		});
		function l() {
			i.orderedModifiers.forEach(function(e) {
				var t = e.name, n = e.options, r = n === void 0 ? {} : n, a = e.effect;
				if (typeof a == "function") {
					var s = a({
						state: i,
						name: t,
						instance: c,
						options: r
					});
					o.push(s || function() {});
				}
			});
		}
		function u() {
			o.forEach(function(e) {
				return e();
			}), o = [];
		}
		return c;
	};
}
mn(), mn({ defaultModifiers: [
	St,
	$t,
	yt,
	We
] });
var hn = mn({ defaultModifiers: [
	St,
	$t,
	yt,
	We,
	Zt,
	Wt,
	nn,
	pt,
	Jt
] }), gn = (e, t, n = {}) => {
	let r = {
		name: "updateState",
		enabled: !0,
		phase: "write",
		fn: ({ state: e }) => {
			let t = _n(e);
			Object.assign(s.value, t);
		},
		requires: ["computeStyles"]
	}, i = g(() => {
		let { onFirstUpdate: e, placement: t, strategy: i, modifiers: a } = c(n);
		return {
			onFirstUpdate: e,
			placement: t || "bottom",
			strategy: i || "absolute",
			modifiers: [
				...a || [],
				r,
				{
					name: "applyStyles",
					enabled: !1
				}
			]
		};
	}), o = N(), s = j({
		styles: {
			popper: {
				position: c(i).strategy,
				left: "0",
				top: "0"
			},
			arrow: { position: "absolute" }
		},
		attributes: {}
	}), l = () => {
		o.value &&= (o.value.destroy(), void 0);
	};
	return a(i, (e) => {
		let t = c(o);
		t && t.setOptions(e);
	}, { deep: !0 }), a([e, t], ([e, t]) => {
		l(), e && t && (o.value = hn(e, t, c(i)));
	}), y(() => {
		l();
	}), {
		state: g(() => ({ ...c(o)?.state || {} })),
		styles: g(() => c(s).styles),
		attributes: g(() => c(s).attributes),
		update: () => c(o)?.update(),
		forceUpdate: () => c(o)?.forceUpdate(),
		instanceRef: g(() => c(o))
	};
};
function _n(e) {
	let t = Object.keys(e.elements);
	return {
		styles: oe(t.map((t) => [t, e.styles[t] || {}])),
		attributes: oe(t.map((t) => [t, e.attributes[t]]))
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-timeout/index.mjs
function vn() {
	let e, t = (t, r) => {
		n(), e = globalThis.setTimeout(t, r);
	}, n = () => {
		e !== void 0 && (globalThis.clearTimeout(e), e = void 0);
	};
	return me(() => n()), {
		registerTimeout: t,
		cancelTimeout: n
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-popper-container/index.mjs
var yn = () => {
	let e = ce(), t = Ce(), n = g(() => `${e.value}-popper-container-${t.prefix}`);
	return {
		id: n,
		selector: g(() => `#${n.value}`)
	};
}, bn = (e) => {
	let t = document.createElement("div");
	return t.id = e, document.body.appendChild(t), t;
}, xn = () => {
	let { id: e, selector: t } = yn();
	return O(() => {
		fe && (document.body.querySelector(t.value) || bn(e.value));
	}), {
		id: e,
		selector: t
	};
}, Sn = V({
	showAfter: {
		type: Number,
		default: 0
	},
	hideAfter: {
		type: Number,
		default: 200
	},
	autoClose: {
		type: Number,
		default: 0
	}
}), Cn = {
	showAfter: 0,
	hideAfter: 200,
	autoClose: 0
}, wn = ({ showAfter: e, hideAfter: t, autoClose: n, open: r, close: i }) => {
	let { registerTimeout: a } = vn(), { registerTimeout: o, cancelTimeout: s } = vn();
	return {
		onOpen: (t, s = c(e)) => {
			a(() => {
				r(t);
				let e = c(n);
				z(e) && e > 0 && o(() => {
					i(t);
				}, e);
			}, s);
		},
		onClose: (e, n = c(t)) => {
			s(), a(() => {
				i(e);
			}, n);
		}
	};
}, Tn = Symbol("elForwardRef"), En = (e) => {
	_(Tn, { setForwardRef: ((t) => {
		e.value = t;
	}) });
}, Dn = (e) => ({
	mounted(t) {
		e(t);
	},
	updated(t) {
		e(t);
	},
	unmounted() {
		e(null);
	}
}), On = {
	LIGHT: "light",
	DARK: "dark"
}, kn = [
	"dialog",
	"grid",
	"group",
	"listbox",
	"menu",
	"navigation",
	"tooltip",
	"tree"
], An = V({ role: {
	type: String,
	values: kn,
	default: "tooltip"
} }), jn = An, Mn = Symbol("popper"), Nn = Symbol("popperContent"), Pn = /* @__PURE__ */ b({
	name: "ElPopperArrow",
	inheritAttrs: !1,
	__name: "arrow",
	setup(t, { expose: n }) {
		let r = ue("popper"), { arrowRef: i, arrowStyle: a } = o(Nn, void 0);
		return y(() => {
			i.value = void 0;
		}), n({ arrowRef: i }), (t, n) => (x(), f("span", {
			ref_key: "arrowRef",
			ref: i,
			class: e(c(r).e("arrow")),
			style: S(c(a)),
			"data-popper-arrow": ""
		}, null, 6));
	}
}), Fn = V({
	virtualRef: { type: H(Object) },
	virtualTriggering: Boolean,
	onMouseenter: { type: H(Function) },
	onMouseleave: { type: H(Function) },
	onClick: { type: H(Function) },
	onKeydown: { type: H(Function) },
	onFocus: { type: H(Function) },
	onBlur: { type: H(Function) },
	onContextmenu: { type: H(Function) },
	id: String,
	open: Boolean
}), In = Fn, Ln = "ElOnlyChild", Rn = /* @__PURE__ */ b({
	name: Ln,
	setup(e, { slots: n, attrs: r }) {
		let i = Dn(o(Tn)?.setForwardRef ?? t);
		return () => {
			let e = n.default?.(r);
			if (!e) return null;
			let [t, a] = zn(e);
			return t ? (a > 1 && se(Ln, "requires exact only one valid child."), u(v(t, r), [[i]])) : (se(Ln, "no valid child node found"), null);
		};
	}
});
function zn(e) {
	if (!e) return [null, 0];
	let t = e, n = t.filter((e) => e.type !== E).length;
	for (let e of t) {
		if (i(e)) switch (e.type) {
			case E: continue;
			case m:
			case "svg": return [Bn(e), n];
			case C: return zn(e.children);
			default: return [e, n];
		}
		return [Bn(e), n];
	}
	return [null, 0];
}
function Bn(e) {
	return r("span", { class: ue("only-child").e("content") }, [e]);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/popper/src/trigger2.mjs
var Vn = /* @__PURE__ */ b({
	name: "ElPopperTrigger",
	inheritAttrs: !1,
	__name: "trigger",
	props: Fn,
	setup(e, { expose: t }) {
		let n = e, { role: r, triggerRef: i } = o(Mn, void 0);
		En(i);
		let s = g(() => u.value ? n.id : void 0), l = g(() => {
			if (r && r.value === "tooltip") return n.open && n.id ? n.id : void 0;
		}), u = g(() => {
			if (r && r.value !== "tooltip") return r.value;
		}), d = g(() => u.value ? `${n.open}` : void 0), f, m = [
			"onMouseenter",
			"onMouseleave",
			"onClick",
			"onKeydown",
			"onFocus",
			"onBlur",
			"onContextmenu"
		];
		return p(() => {
			a(() => n.virtualRef, (e) => {
				e && (i.value = _e(e));
			}, { immediate: !0 }), a(i, (e, t) => {
				f?.(), f = void 0, B(t) && m.forEach((e) => {
					let r = n[e];
					r && t.removeEventListener(e.slice(2).toLowerCase(), r, ["onFocus", "onBlur"].includes(e));
				}), B(e) && (m.forEach((t) => {
					let r = n[t];
					r && e.addEventListener(t.slice(2).toLowerCase(), r, ["onFocus", "onBlur"].includes(t));
				}), de(e) && (f = a([
					s,
					l,
					u,
					d
				], (t) => {
					[
						"aria-controls",
						"aria-describedby",
						"aria-haspopup",
						"aria-expanded"
					].forEach((n, r) => {
						ae(t[r]) ? e.removeAttribute(n) : e.setAttribute(n, t[r]);
					});
				}, { immediate: !0 }))), B(t) && de(t) && [
					"aria-controls",
					"aria-describedby",
					"aria-haspopup",
					"aria-expanded"
				].forEach((e) => t.removeAttribute(e));
			}, { immediate: !0 });
		}), y(() => {
			if (f?.(), f = void 0, i.value && B(i.value)) {
				let e = i.value;
				m.forEach((t) => {
					let r = n[t];
					r && e.removeEventListener(t.slice(2).toLowerCase(), r, ["onFocus", "onBlur"].includes(t));
				}), i.value = void 0;
			}
		}), t({ triggerRef: i }), (t, n) => e.virtualTriggering ? F("v-if", !0) : (x(), A(c(Rn), h({ key: 0 }, t.$attrs, {
			"aria-controls": s.value,
			"aria-describedby": l.value,
			"aria-expanded": d.value,
			"aria-haspopup": u.value
		}), {
			default: T(() => [P(t.$slots, "default")]),
			_: 3
		}, 16, [
			"aria-controls",
			"aria-describedby",
			"aria-expanded",
			"aria-haspopup"
		]));
	}
}), Hn = V({ arrowOffset: {
	type: Number,
	default: 5
} }), Un = { arrowOffset: 5 }, Wn = Hn, Gn = V({
	boundariesPadding: {
		type: Number,
		default: 0
	},
	fallbackPlacements: {
		type: H(Array),
		default: void 0
	},
	gpuAcceleration: {
		type: Boolean,
		default: !0
	},
	offset: {
		type: Number,
		default: 12
	},
	placement: {
		type: String,
		values: Re,
		default: "bottom"
	},
	popperOptions: {
		type: H(Object),
		default: () => ({})
	},
	strategy: {
		type: String,
		values: ["fixed", "absolute"],
		default: "absolute"
	}
}), Kn = V({
	...Gn,
	...Hn,
	id: String,
	style: {
		type: H([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	className: { type: H([
		String,
		Array,
		Object,
		Boolean
	]) },
	effect: {
		type: H(String),
		default: "dark"
	},
	visible: Boolean,
	enterable: {
		type: Boolean,
		default: !0
	},
	pure: Boolean,
	focusOnShow: Boolean,
	trapping: Boolean,
	popperClass: {
		type: H([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	popperStyle: {
		type: H([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	referenceEl: { type: H(Object) },
	triggerTargetEl: { type: H(Object) },
	stopPopperMouseEvent: {
		type: Boolean,
		default: !0
	},
	virtualTriggering: Boolean,
	zIndex: Number,
	...xe(["ariaLabel"]),
	loop: Boolean
}), qn = {
	boundariesPadding: 0,
	gpuAcceleration: !0,
	offset: 12,
	placement: "bottom",
	popperOptions: () => ({}),
	strategy: "absolute"
}, Jn = {
	...qn,
	...Un,
	effect: "dark",
	enterable: !0,
	stopPopperMouseEvent: !0,
	visible: !1,
	pure: !1,
	focusOnShow: !1,
	trapping: !1,
	virtualTriggering: !1,
	loop: !1,
	style: void 0,
	popperStyle: void 0,
	popperClass: void 0
}, Yn = {
	mouseenter: (e) => e instanceof MouseEvent,
	mouseleave: (e) => e instanceof MouseEvent,
	focus: () => !0,
	blur: () => !0,
	close: () => !0
}, Xn = Gn, Zn = Kn, Qn = Yn, $n = (e) => [...new Set(e)], er = (e) => l(e) ? e[0] : e, tr = (e) => !e && e !== 0 ? [] : l(e) ? e : [e], nr = (e, t = []) => {
	let { placement: n, strategy: r, popperOptions: i } = e, a = {
		placement: n,
		strategy: r,
		...i,
		modifiers: [...ir(e), ...t]
	};
	return ar(a, i?.modifiers), a;
}, rr = (e) => {
	if (fe) return _e(e);
};
function ir(e) {
	let { offset: t, gpuAcceleration: n, fallbackPlacements: r } = e;
	return [
		{
			name: "offset",
			options: { offset: [0, t ?? 12] }
		},
		{
			name: "preventOverflow",
			options: { padding: {
				top: 0,
				bottom: 0,
				left: 0,
				right: 0
			} }
		},
		{
			name: "flip",
			options: {
				padding: 5,
				fallbackPlacements: r
			}
		},
		{
			name: "computeStyles",
			options: { gpuAcceleration: n }
		}
	];
}
function ar(e, t) {
	t && (e.modifiers = [...e.modifiers, ...t ?? []]);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/popper/src/composables/use-content.mjs
var or = 0, sr = (e) => {
	let { popperInstanceRef: t, contentRef: n, triggerRef: r, role: i } = o(Mn, void 0), s = j(), l = g(() => e.arrowOffset), u = g(() => ({
		name: "eventListeners",
		enabled: !!e.visible
	})), d = g(() => {
		let e = c(s), t = c(l) ?? or;
		return {
			name: "arrow",
			enabled: !ve(e),
			options: {
				element: e,
				padding: t
			}
		};
	}), f = g(() => ({
		onFirstUpdate: () => {
			b();
		},
		...nr(e, [c(d), c(u)])
	})), m = g(() => rr(e.referenceEl) || c(r)), { attributes: h, state: _, styles: v, update: b, forceUpdate: x, instanceRef: S } = gn(m, n, f);
	a(S, (e) => t.value = e, { flush: "sync" }), p(() => {
		a(() => c(m)?.getBoundingClientRect?.(), () => {
			b();
		});
	});
	let C;
	return a(() => e.visible, (e) => {
		C?.(), C = void 0, e && (C = he(n, b).stop);
	}), y(() => {
		t.value = void 0, C?.(), C = void 0;
	}), {
		attributes: h,
		arrowRef: s,
		contentRef: n,
		instanceRef: S,
		state: _,
		styles: v,
		role: i,
		forceUpdate: x,
		update: b
	};
}, cr = (e, { attributes: t, styles: n, role: r }) => {
	let { nextZIndex: i } = re(), a = ue("popper"), o = g(() => c(t).popper), s = j(z(e.zIndex) ? e.zIndex : i()), l = g(() => [
		a.b(),
		a.is("pure", e.pure),
		a.is(e.effect),
		e.popperClass
	]), u = g(() => [
		{ zIndex: c(s) },
		c(n).popper,
		e.popperStyle || {}
	]);
	return {
		ariaModal: g(() => r.value === "dialog" ? "false" : void 0),
		arrowStyle: g(() => c(n).arrow || {}),
		contentAttrs: o,
		contentClass: l,
		contentStyle: u,
		contentZIndex: s,
		updateZIndex: () => {
			s.value = z(e.zIndex) ? e.zIndex : i();
		}
	};
}, lr = (e, t) => {
	let n = j(!1), r = j();
	return y(() => {
		r.value = void 0;
	}), {
		focusStartRef: r,
		trapped: n,
		onFocusAfterReleased: (e) => {
			e.detail?.focusReason !== "pointer" && (r.value = "first", t("blur"));
		},
		onFocusAfterTrapped: () => {
			t("focus");
		},
		onFocusInTrap: (t) => {
			e.visible && !n.value && (t.target && (r.value = t.target), n.value = !0);
		},
		onFocusoutPrevented: (t) => {
			e.trapping || (t.detail.focusReason === "pointer" && t.preventDefault(), n.value = !1);
		},
		onReleaseRequested: () => {
			n.value = !1, t("close");
		}
	};
}, ur = /* @__PURE__ */ b({
	name: "ElPopperContent",
	__name: "content",
	props: Kn,
	emits: Yn,
	setup(e, { expose: n, emit: i }) {
		let s = i, l = e, { focusStartRef: u, trapped: d, onFocusAfterReleased: m, onFocusAfterTrapped: g, onFocusInTrap: v, onFocusoutPrevented: b, onReleaseRequested: S } = lr(l, s), { attributes: C, arrowRef: w, contentRef: E, styles: D, instanceRef: O, role: k, update: ee } = sr(l), { ariaModal: A, arrowStyle: j, contentAttrs: M, contentClass: N, contentStyle: F, updateZIndex: te } = cr(l, {
			styles: D,
			attributes: C,
			role: k
		}), ne = o(be, void 0);
		_(Nn, {
			arrowStyle: j,
			arrowRef: w
		}), ne && _(be, {
			...ne,
			addInputId: t,
			removeInputId: t
		});
		let I, L = (e = !0) => {
			ee(), e && te();
		}, R = () => {
			L(!1), l.visible && l.focusOnShow ? d.value = !0 : l.visible === !1 && (d.value = !1);
		};
		return p(() => {
			a(() => l.triggerTargetEl, (e, t) => {
				I?.(), I = void 0;
				let n = c(e || E.value), r = c(t || E.value);
				B(n) && (I = a([
					k,
					() => l.ariaLabel,
					A,
					() => l.id
				], (e) => {
					[
						"role",
						"aria-label",
						"aria-modal",
						"id"
					].forEach((t, r) => {
						ae(e[r]) ? n.removeAttribute(t) : n.setAttribute(t, e[r]);
					});
				}, { immediate: !0 })), r !== n && B(r) && [
					"role",
					"aria-label",
					"aria-modal",
					"id"
				].forEach((e) => {
					r.removeAttribute(e);
				});
			}, { immediate: !0 }), a(() => l.visible, R, { immediate: !0 });
		}), y(() => {
			I?.(), I = void 0, E.value = void 0;
		}), n({
			popperContentRef: E,
			popperInstanceRef: O,
			updatePopper: L,
			contentStyle: F
		}), (t, n) => (x(), f("div", h({
			ref_key: "contentRef",
			ref: E
		}, c(M), {
			style: c(F),
			class: c(N),
			tabindex: "-1",
			onMouseenter: n[0] ||= (e) => t.$emit("mouseenter", e),
			onMouseleave: n[1] ||= (e) => t.$emit("mouseleave", e)
		}), [r(c(ye), {
			loop: e.loop,
			trapped: c(d),
			"trap-on-focus-in": !0,
			"focus-trap-el": c(E),
			"focus-start-el": c(u),
			onFocusAfterTrapped: c(g),
			onFocusAfterReleased: c(m),
			onFocusin: c(v),
			onFocusoutPrevented: c(b),
			onReleaseRequested: c(S)
		}, {
			default: T(() => [P(t.$slots, "default")]),
			_: 3
		}, 8, [
			"loop",
			"trapped",
			"focus-trap-el",
			"focus-start-el",
			"onFocusAfterTrapped",
			"onFocusAfterReleased",
			"onFocusin",
			"onFocusoutPrevented",
			"onReleaseRequested"
		])], 16));
	}
}), dr = ie(/* @__PURE__ */ b({
	name: "ElPopper",
	inheritAttrs: !1,
	__name: "popper",
	props: An,
	setup(e, { expose: t }) {
		let n = e, r = {
			triggerRef: j(),
			popperInstanceRef: j(),
			contentRef: j(),
			referenceRef: j(),
			role: g(() => n.role)
		};
		return t(r), _(Mn, r), (e, t) => P(e.$slots, "default");
	}
})), fr = {
	...Cn,
	...Jn,
	content: "",
	visible: null,
	teleported: !0
}, pr = V({
	...Sn,
	...Kn,
	appendTo: { type: H([String, Object]) },
	content: {
		type: String,
		default: ""
	},
	rawContent: Boolean,
	persistent: Boolean,
	visible: {
		type: H(Boolean),
		default: null
	},
	transition: String,
	teleported: {
		type: Boolean,
		default: !0
	},
	disabled: Boolean,
	...xe(["ariaLabel"])
}), mr = {
	trigger: "hover",
	triggerKeys: () => [
		R.enter,
		R.numpadEnter,
		R.space
	]
}, hr = V({
	...Fn,
	disabled: Boolean,
	trigger: {
		type: H([String, Array]),
		default: "hover"
	},
	triggerKeys: {
		type: H(Array),
		default: () => [
			R.enter,
			R.numpadEnter,
			R.space
		]
	},
	focusOnTarget: Boolean
}), { useModelToggleProps: gr, useModelToggleEmits: _r, useModelToggle: vr } = Ee("visible"), yr = V({
	...An,
	...gr,
	...pr,
	...hr,
	...Hn,
	showArrow: {
		type: Boolean,
		default: !0
	}
}), br = [
	..._r,
	"before-show",
	"before-hide",
	"show",
	"hide",
	"open",
	"close"
], xr = Symbol("elTooltip"), Sr = (e, t) => l(e) ? e.includes(t) : e === t, Cr = (e, t, n) => (r) => {
	Sr(c(e), t) && n(r);
}, wr = /* @__PURE__ */ b({
	name: "ElTooltipTrigger",
	__name: "trigger",
	props: hr,
	setup(t, { expose: n }) {
		let r = t, i = ue("tooltip"), { controlled: a, id: s, open: l, onOpen: u, onClose: d, onToggle: f } = o(xr, void 0), p = j(null), m = () => {
			if (c(a) || r.disabled) return !0;
		}, h = M(r, "trigger"), g = L(m, Cr(h, "hover", (e) => {
			u(e), r.focusOnTarget && e.target && k(() => {
				le(e.target, { preventScroll: !0 });
			});
		})), _ = L(m, Cr(h, "hover", d)), v = L(m, Cr(h, "click", (e) => {
			e.button === 0 && f(e);
		})), y = L(m, Cr(h, "focus", u)), b = L(m, Cr(h, "focus", d)), S = L(m, Cr(h, "contextmenu", (e) => {
			e.preventDefault(), f(e);
		})), C = L(m, (e) => {
			let t = I(e);
			r.triggerKeys.includes(t) && (e.preventDefault(), f(e));
		});
		return n({ triggerRef: p }), (n, r) => (x(), A(c(Vn), {
			id: c(s),
			"virtual-ref": t.virtualRef,
			open: c(l),
			"virtual-triggering": t.virtualTriggering,
			class: e(c(i).e("trigger")),
			onBlur: c(b),
			onClick: c(v),
			onContextmenu: c(S),
			onFocus: c(y),
			onMouseenter: c(g),
			onMouseleave: c(_),
			onKeydown: c(C)
		}, {
			default: T(() => [P(n.$slots, "default")]),
			_: 3
		}, 8, [
			"id",
			"virtual-ref",
			"open",
			"virtual-triggering",
			"class",
			"onBlur",
			"onClick",
			"onContextmenu",
			"onFocus",
			"onMouseenter",
			"onMouseleave",
			"onKeydown"
		]));
	}
}), Tr = /* @__PURE__ */ b({
	name: "ElTooltipContent",
	inheritAttrs: !1,
	__name: "content",
	props: pr,
	setup(e, { expose: t }) {
		let n = e, { selector: i } = yn(), s = ue("tooltip"), l = j(), d = pe(() => l.value?.popperContentRef), f, { controlled: p, id: m, open: _, trigger: v, onClose: b, onOpen: S, onShow: C, onHide: w, onBeforeShow: E, onBeforeHide: D } = o(xr, void 0), O = g(() => n.transition || `${s.namespace.value}-fade-in-linear`), k = g(() => n.persistent);
		y(() => {
			f?.();
		});
		let M = g(() => c(k) ? !0 : c(_)), N = g(() => !n.disabled && c(_)), I = g(() => n.appendTo || i.value), R = g(() => n.style ?? {}), re = j(!0), z = () => {
			w(), H() && le(document.body, { preventScroll: !0 }), re.value = !0;
		}, ie = () => {
			if (c(p)) return !0;
		}, ae = L(ie, () => {
			n.enterable && Sr(c(v), "hover") && S();
		}), oe = L(ie, () => {
			Sr(c(v), "hover") && b();
		}), B = () => {
			l.value?.updatePopper?.(), E?.();
		}, se = () => {
			D?.();
		}, V = () => {
			C();
		}, ce = () => {
			n.virtualTriggering || b();
		}, H = (e) => {
			let t = l.value?.popperContentRef, n = e?.relatedTarget || document.activeElement;
			return t?.contains(n);
		};
		return a(() => c(_), (e) => {
			e ? (re.value = !1, f = ge(d, () => {
				c(p) || tr(c(v)).every((e) => e !== "hover" && e !== "focus") && b();
			}, { detectIframe: !0 })) : f?.();
		}, { flush: "post" }), t({
			contentRef: l,
			isFocusInsideContent: H
		}), (t, n) => (x(), A(ee, {
			disabled: !e.teleported,
			to: I.value
		}, [M.value || !re.value ? (x(), A(ne, {
			key: 0,
			name: O.value,
			appear: !k.value,
			onAfterLeave: z,
			onBeforeEnter: B,
			onAfterEnter: V,
			onBeforeLeave: se,
			persisted: ""
		}, {
			default: T(() => [u(r(c(ur), h({
				id: c(m),
				ref_key: "contentRef",
				ref: l
			}, t.$attrs, {
				"aria-label": e.ariaLabel,
				"aria-hidden": re.value,
				"boundaries-padding": e.boundariesPadding,
				"fallback-placements": e.fallbackPlacements,
				"gpu-acceleration": e.gpuAcceleration,
				offset: e.offset,
				placement: e.placement,
				"popper-options": e.popperOptions,
				"arrow-offset": e.arrowOffset,
				strategy: e.strategy,
				effect: e.effect,
				enterable: e.enterable,
				pure: e.pure,
				"popper-class": e.popperClass,
				"popper-style": [e.popperStyle, R.value],
				"reference-el": e.referenceEl,
				"trigger-target-el": e.triggerTargetEl,
				visible: N.value,
				"z-index": e.zIndex,
				loop: e.loop,
				onMouseenter: c(ae),
				onMouseleave: c(oe),
				onBlur: ce,
				onClose: c(b)
			}), {
				default: T(() => [P(t.$slots, "default")]),
				_: 3
			}, 16, [
				"id",
				"aria-label",
				"aria-hidden",
				"boundaries-padding",
				"fallback-placements",
				"gpu-acceleration",
				"offset",
				"placement",
				"popper-options",
				"arrow-offset",
				"strategy",
				"effect",
				"enterable",
				"pure",
				"popper-class",
				"popper-style",
				"reference-el",
				"trigger-target-el",
				"visible",
				"z-index",
				"loop",
				"onMouseenter",
				"onMouseleave",
				"onClose"
			]), [[te, N.value]])]),
			_: 3
		}, 8, ["name", "appear"])) : F("v-if", !0)], 8, ["disabled", "to"]));
	}
}), Er = ["innerHTML"], Dr = { key: 1 }, Or = ie(/* @__PURE__ */ b({
	name: "ElTooltip",
	__name: "tooltip",
	props: yr,
	emits: br,
	setup(e, { expose: t, emit: n }) {
		let i = e, o = n;
		xn();
		let s = ue("tooltip"), l = Se(), u = j(), p = j(), m = () => {
			let e = c(u);
			e && e.popperInstanceRef?.update();
		}, h = j(!1), v = j(), { show: b, hide: S, hasUpdateHandler: C } = vr({
			indicator: h,
			toggleReason: v
		}), { onOpen: E, onClose: O } = wn({
			showAfter: M(i, "showAfter"),
			hideAfter: M(i, "hideAfter"),
			autoClose: M(i, "autoClose"),
			open: b,
			close: S
		}), k = g(() => W(i.visible) && !C.value), ee = g(() => [s.b(), i.popperClass]);
		return _(xr, {
			controlled: k,
			id: l,
			open: d(h),
			trigger: M(i, "trigger"),
			onOpen: E,
			onClose: O,
			onToggle: (e) => {
				c(h) ? O(e) : E(e);
			},
			onShow: () => {
				o("show", v.value);
			},
			onHide: () => {
				o("hide", v.value);
			},
			onBeforeShow: () => {
				o("before-show", v.value);
			},
			onBeforeHide: () => {
				o("before-hide", v.value);
			},
			updatePopper: m
		}), a(() => i.disabled, (e) => {
			e && h.value && (h.value = !1), !e && W(i.visible) && (h.value = i.visible);
		}), w(() => h.value && S()), y(() => {
			v.value = void 0;
		}), t({
			popperRef: u,
			contentRef: p,
			isFocusInsideContent: (e) => p.value?.isFocusInsideContent(e),
			updatePopper: m,
			onOpen: E,
			onClose: O,
			hide: S
		}), (t, n) => (x(), A(c(dr), {
			ref_key: "popperRef",
			ref: u,
			role: e.role
		}, {
			default: T(() => [r(wr, {
				disabled: e.disabled,
				trigger: e.trigger,
				"trigger-keys": e.triggerKeys,
				"virtual-ref": e.virtualRef,
				"virtual-triggering": e.virtualTriggering,
				"focus-on-target": e.focusOnTarget
			}, {
				default: T(() => [t.$slots.default ? P(t.$slots, "default", { key: 0 }) : F("v-if", !0)]),
				_: 3
			}, 8, [
				"disabled",
				"trigger",
				"trigger-keys",
				"virtual-ref",
				"virtual-triggering",
				"focus-on-target"
			]), r(Tr, {
				ref_key: "contentRef",
				ref: p,
				"aria-label": e.ariaLabel,
				"boundaries-padding": e.boundariesPadding,
				content: e.content,
				disabled: e.disabled,
				effect: e.effect,
				enterable: e.enterable,
				"fallback-placements": e.fallbackPlacements,
				"hide-after": e.hideAfter,
				"gpu-acceleration": e.gpuAcceleration,
				offset: e.offset,
				persistent: e.persistent,
				"popper-class": ee.value,
				"popper-style": e.popperStyle,
				placement: e.placement,
				"popper-options": e.popperOptions,
				"arrow-offset": e.arrowOffset,
				pure: e.pure,
				"raw-content": e.rawContent,
				"reference-el": e.referenceEl,
				"trigger-target-el": e.triggerTargetEl,
				"show-after": e.showAfter,
				strategy: e.strategy,
				teleported: e.teleported,
				transition: e.transition,
				"virtual-triggering": e.virtualTriggering,
				"z-index": e.zIndex,
				"append-to": e.appendTo,
				loop: e.loop
			}, {
				default: T(() => [P(t.$slots, "content", {}, () => [e.rawContent ? (x(), f("span", {
					key: 0,
					innerHTML: e.content
				}, null, 8, Er)) : (x(), f("span", Dr, D(e.content), 1))]), e.showArrow ? (x(), A(c(Pn), { key: 0 })) : F("v-if", !0)]),
				_: 3
			}, 8, /* @__PURE__ */ "aria-label.boundaries-padding.content.disabled.effect.enterable.fallback-placements.hide-after.gpu-acceleration.offset.persistent.popper-class.popper-style.placement.popper-options.arrow-offset.pure.raw-content.reference-el.trigger-target-el.show-after.strategy.teleported.transition.virtual-triggering.z-index.append-to.loop".split("."))]),
			_: 3
		}, 8, ["role"]));
	}
}));
//#endregion
export { ke as $, Fn as A, En as B, Zn as C, Wn as D, Un as E, On as F, xn as G, wn as H, An as I, gn as J, yn as K, kn as L, Pn as M, Nn as N, Vn as O, Mn as P, De as Q, jn as R, Qn as S, Hn as T, Sn as U, Dn as V, Cn as W, hn as X, Re as Y, Ee as Z, Yn as _, _r as a, Gn as b, hr as c, fr as d, Oe as et, dr as f, $n as g, er as h, vr as i, In as j, Rn as k, mr as l, tr as m, xr as n, gr as o, ur as p, vn as q, br as r, yr as s, Or as t, pr as u, Kn as v, Xn as w, qn as x, Jn as y, Tn as z };

import { a as e, b as t, f as n, n as r, x as i, y as a } from "./get-ChBXIpRl.js";
import { t as o } from "./cloneDeep-BACei85C.js";
import { n as s, t as c } from "./toInteger-B-dyMe92.js";
import { n as l, o as u, r as d, s as f } from "./hasIn-DtCsKG9-.js";
import { C as p, b as m, g as ee, h as te, s as ne } from "./_baseIsEqual-B0iiA5es.js";
import { o as re } from "./_baseClone-D7ai0ivX.js";
import { n as ie, r as ae, t as h } from "./_baseIteratee-CobmiPKA.js";
import { a as oe, i as se } from "./_baseSet-CgzktXGJ.js";
import { a as ce, i as le, r as ue } from "./isArrayLikeObject-Dvi3cTZq.js";
import { i as g, n as _, r as de, t as v } from "./merge-DioZ89Ha.js";
import { r as y, t as b } from "./pick-CwQuV76X.js";
import { n as fe, t as pe } from "./isString-CcYYtB6e.js";
import { t as x } from "./values-DnmwWFiU.js";
import { t as me } from "./now-D8hHr4uj.js";
import { t as S } from "./last-BoLIvPc-.js";
import { a as he, i as C, n as w, r as T, t as E } from "./graphlib-C8DuLsPD.js";
import { t as D } from "./isUndefined-CbPpEX1g.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/defaults.js
var ge = Object.prototype, _e = ge.hasOwnProperty, ve = ce(function(e, t) {
	e = Object(e);
	var r = -1, i = t.length, a = i > 2 ? t[2] : void 0;
	for (a && g(t[0], t[1], a) && (i = 1); ++r < i;) for (var o = t[r], s = re(o), c = -1, l = s.length; ++c < l;) {
		var u = s[c], d = e[u];
		(d === void 0 || n(d, ge[u]) && !_e.call(e, u)) && (e[u] = o[u]);
	}
	return e;
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_createFind.js
function ye(e) {
	return function(t, n, r) {
		var i = Object(t);
		if (!p(t)) {
			var a = h(n, 3);
			t = te(t), n = function(e) {
				return a(i[e], e, i);
			};
		}
		var o = e(t, n, r);
		return o > -1 ? i[a ? t[o] : o] : void 0;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/findIndex.js
var be = Math.max;
function xe(e, t, n) {
	var r = e == null ? 0 : e.length;
	if (!r) return -1;
	var i = n == null ? 0 : c(n);
	return i < 0 && (i = be(r + i, 0)), ae(e, h(t, 3), i);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/find.js
var O = ye(xe);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/forIn.js
function Se(e, t) {
	return e == null ? e : le(e, he(t), re);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/forOwn.js
function Ce(e, t) {
	return e && ue(e, he(t));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseGt.js
function we(e, t) {
	return e > t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseHas.js
var Te = Object.prototype.hasOwnProperty;
function Ee(e, t) {
	return e != null && Te.call(e, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/has.js
function De(e, t) {
	return e != null && l(e, t, Ee);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseLt.js
function Oe(e, t) {
	return e < t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/mapValues.js
function k(e, t) {
	var n = {};
	return t = h(t, 3), ue(e, function(e, r, i) {
		oe(n, r, t(e, r, i));
	}), n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseExtremum.js
function A(e, t, n) {
	for (var r = -1, a = e.length; ++r < a;) {
		var o = e[r], s = t(o);
		if (s != null && (c === void 0 ? s === s && !i(s) : n(s, c))) var c = s, l = o;
	}
	return l;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/max.js
function j(e) {
	return e && e.length ? A(e, f, we) : void 0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/min.js
function M(e) {
	return e && e.length ? A(e, f, Oe) : void 0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/minBy.js
function N(e, t) {
	return e && e.length ? A(e, h(t, 2), Oe) : void 0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseSortBy.js
function ke(e, t) {
	var n = e.length;
	for (e.sort(t); n--;) e[n] = e[n].value;
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_compareAscending.js
function Ae(e, t) {
	if (e !== t) {
		var n = e !== void 0, r = e === null, a = e === e, o = i(e), s = t !== void 0, c = t === null, l = t === t, u = i(t);
		if (!c && !u && !o && e > t || o && s && l && !c && !u || r && s && l || !n && l || !a) return 1;
		if (!r && !o && !u && e < t || u && n && a && !r && !o || c && n && a || !s && a || !l) return -1;
	}
	return 0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_compareMultiple.js
function je(e, t, n) {
	for (var r = -1, i = e.criteria, a = t.criteria, o = i.length, s = n.length; ++r < o;) {
		var c = Ae(i[r], a[r]);
		if (c) return r >= s ? c : c * (n[r] == "desc" ? -1 : 1);
	}
	return e.index - t.index;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseOrderBy.js
function Me(e, n, i) {
	n = n.length ? t(n, function(e) {
		return a(e) ? function(t) {
			return r(t, e.length === 1 ? e[0] : e);
		} : e;
	}) : [f];
	var o = -1;
	return n = t(n, m(h)), ke(de(e, function(e, r, i) {
		return {
			criteria: t(n, function(t) {
				return t(e);
			}),
			index: ++o,
			value: e
		};
	}), function(e, t) {
		return je(e, t, i);
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_asciiSize.js
var Ne = ie("length"), Pe = "\\ud800-\\udfff", Fe = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", Ie = "\\ufe0e\\ufe0f", Le = "[" + Pe + "]", P = "[" + Fe + "]", F = "\\ud83c[\\udffb-\\udfff]", Re = "(?:" + P + "|" + F + ")", ze = "[^" + Pe + "]", Be = "(?:\\ud83c[\\udde6-\\uddff]){2}", Ve = "[\\ud800-\\udbff][\\udc00-\\udfff]", He = "\\u200d", Ue = Re + "?", We = "[" + Ie + "]?", Ge = "(?:" + He + "(?:" + [
	ze,
	Be,
	Ve
].join("|") + ")" + We + Ue + ")*", Ke = We + Ue + Ge, qe = "(?:" + [
	ze + P + "?",
	P,
	Be,
	Ve,
	Le
].join("|") + ")", Je = RegExp(F + "(?=" + F + ")|" + qe + Ke, "g");
function Ye(e) {
	for (var t = Je.lastIndex = 0; Je.test(e);) ++t;
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_stringSize.js
function Xe(e) {
	return fe(e) ? Ye(e) : Ne(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseRange.js
var Ze = Math.ceil, Qe = Math.max;
function $e(e, t, n, r) {
	for (var i = -1, a = Qe(Ze((t - e) / (n || 1)), 0), o = Array(a); a--;) o[r ? a : ++i] = e, e += n;
	return o;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_createRange.js
function et(e) {
	return function(t, n, r) {
		return r && typeof r != "number" && g(t, n, r) && (n = r = void 0), t = s(t), n === void 0 ? (n = t, t = 0) : n = s(n), r = r === void 0 ? t < n ? 1 : -1 : s(r), $e(t, n, r, e);
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/range.js
var I = et(), tt = "[object Map]", nt = "[object Set]";
function rt(e) {
	if (e == null) return 0;
	if (p(e)) return pe(e) ? Xe(e) : e.length;
	var t = ne(e);
	return t == tt || t == nt ? e.size : ee(e).length;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/sortBy.js
var L = ce(function(e, t) {
	if (e == null) return [];
	var n = t.length;
	return n > 1 && g(e, t[0], t[1]) ? t = [] : n > 2 && g(t[0], t[1], t[2]) && (t = [t[0]]), Me(e, d(t, 1), []);
}), it = 0;
function R(t) {
	var n = ++it;
	return e(t) + n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseZipObject.js
function at(e, t, n) {
	for (var r = -1, i = e.length, a = t.length, o = {}; ++r < i;) {
		var s = r < a ? t[r] : void 0;
		n(o, e[r], s);
	}
	return o;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/zipObject.js
function ot(e, t) {
	return at(e || [], t || [], se);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/data/list.js
var st = class {
	constructor() {
		var e = {};
		e._next = e._prev = e, this._sentinel = e;
	}
	dequeue() {
		var e = this._sentinel, t = e._prev;
		if (t !== e) return ct(t), t;
	}
	enqueue(e) {
		var t = this._sentinel;
		e._prev && e._next && ct(e), e._next = t._next, t._next._prev = e, t._next = e, e._prev = t;
	}
	toString() {
		for (var e = [], t = this._sentinel, n = t._prev; n !== t;) e.push(JSON.stringify(n, lt)), n = n._prev;
		return "[" + e.join(", ") + "]";
	}
};
function ct(e) {
	e._prev._next = e._next, e._next._prev = e._prev, delete e._next, delete e._prev;
}
function lt(e, t) {
	if (e !== "_next" && e !== "_prev") return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/greedy-fas.js
var ut = u(1);
function dt(e, t) {
	if (e.nodeCount() <= 1) return [];
	var n = pt(e, t || ut), r = ft(n.graph, n.buckets, n.zeroIdx);
	return y(_(r, function(t) {
		return e.outEdges(t.v, t.w);
	}));
}
function ft(e, t, n) {
	for (var r = [], i = t[t.length - 1], a = t[0], o; e.nodeCount();) {
		for (; o = a.dequeue();) z(e, t, n, o);
		for (; o = i.dequeue();) z(e, t, n, o);
		if (e.nodeCount()) {
			for (var s = t.length - 2; s > 0; --s) if (o = t[s].dequeue(), o) {
				r = r.concat(z(e, t, n, o, !0));
				break;
			}
		}
	}
	return r;
}
function z(e, t, n, r, i) {
	var a = i ? [] : void 0;
	return C(e.inEdges(r.v), function(r) {
		var o = e.edge(r), s = e.node(r.v);
		i && a.push({
			v: r.v,
			w: r.w
		}), s.out -= o, B(t, n, s);
	}), C(e.outEdges(r.v), function(r) {
		var i = e.edge(r), a = r.w, o = e.node(a);
		o.in -= i, B(t, n, o);
	}), e.removeNode(r.v), a;
}
function pt(e, t) {
	var n = new E(), r = 0, i = 0;
	C(e.nodes(), function(e) {
		n.setNode(e, {
			v: e,
			in: 0,
			out: 0
		});
	}), C(e.edges(), function(e) {
		var a = n.edge(e.v, e.w) || 0, o = t(e), s = a + o;
		n.setEdge(e.v, e.w, s), i = Math.max(i, n.node(e.v).out += o), r = Math.max(r, n.node(e.w).in += o);
	});
	var a = I(i + r + 3).map(function() {
		return new st();
	}), o = r + 1;
	return C(n.nodes(), function(e) {
		B(a, o, n.node(e));
	}), {
		graph: n,
		buckets: a,
		zeroIdx: o
	};
}
function B(e, t, n) {
	n.out ? n.in ? e[n.out - n.in + t].enqueue(n) : e[e.length - 1].enqueue(n) : e[0].enqueue(n);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/acyclic.js
function mt(e) {
	var t = e.graph().acyclicer === "greedy" ? dt(e, n(e)) : ht(e);
	C(t, function(t) {
		var n = e.edge(t);
		e.removeEdge(t), n.forwardName = t.name, n.reversed = !0, e.setEdge(t.w, t.v, n, R("rev"));
	});
	function n(e) {
		return function(t) {
			return e.edge(t).weight;
		};
	}
}
function ht(e) {
	var t = [], n = {}, r = {};
	function i(a) {
		Object.prototype.hasOwnProperty.call(r, a) || (r[a] = !0, n[a] = !0, C(e.outEdges(a), function(e) {
			Object.prototype.hasOwnProperty.call(n, e.w) ? t.push(e) : i(e.w);
		}), delete n[a]);
	}
	return C(e.nodes(), i), t;
}
function gt(e) {
	C(e.edges(), function(t) {
		var n = e.edge(t);
		if (n.reversed) {
			e.removeEdge(t);
			var r = n.forwardName;
			delete n.reversed, delete n.forwardName, e.setEdge(t.w, t.v, n, r);
		}
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/util.js
function V(e, t, n, r) {
	var i;
	do
		i = R(r);
	while (e.hasNode(i));
	return n.dummy = t, e.setNode(i, n), i;
}
function _t(e) {
	var t = new E().setGraph(e.graph());
	return C(e.nodes(), function(n) {
		t.setNode(n, e.node(n));
	}), C(e.edges(), function(n) {
		var r = t.edge(n.v, n.w) || {
			weight: 0,
			minlen: 1
		}, i = e.edge(n);
		t.setEdge(n.v, n.w, {
			weight: r.weight + i.weight,
			minlen: Math.max(r.minlen, i.minlen)
		});
	}), t;
}
function H(e) {
	var t = new E({ multigraph: e.isMultigraph() }).setGraph(e.graph());
	return C(e.nodes(), function(n) {
		e.children(n).length || t.setNode(n, e.node(n));
	}), C(e.edges(), function(n) {
		t.setEdge(n, e.edge(n));
	}), t;
}
function vt(e, t) {
	var n = e.x, r = e.y, i = t.x - n, a = t.y - r, o = e.width / 2, s = e.height / 2;
	if (!i && !a) throw Error("Not possible to find intersection inside of the rectangle");
	var c, l;
	return Math.abs(a) * o > Math.abs(i) * s ? (a < 0 && (s = -s), c = s * i / a, l = s) : (i < 0 && (o = -o), c = o, l = o * a / i), {
		x: n + c,
		y: r + l
	};
}
function U(e) {
	var t = _(I(St(e) + 1), function() {
		return [];
	});
	return C(e.nodes(), function(n) {
		var r = e.node(n), i = r.rank;
		D(i) || (t[i][r.order] = n);
	}), t;
}
function yt(e) {
	var t = M(_(e.nodes(), function(t) {
		return e.node(t).rank;
	}));
	C(e.nodes(), function(n) {
		var r = e.node(n);
		De(r, "rank") && (r.rank -= t);
	});
}
function bt(e) {
	var t = M(_(e.nodes(), function(t) {
		return e.node(t).rank;
	})), n = [];
	C(e.nodes(), function(r) {
		var i = e.node(r).rank - t;
		n[i] || (n[i] = []), n[i].push(r);
	});
	var r = 0, i = e.graph().nodeRankFactor;
	C(n, function(t, n) {
		D(t) && n % i !== 0 ? --r : r && C(t, function(t) {
			e.node(t).rank += r;
		});
	});
}
function xt(e, t, n, r) {
	var i = {
		width: 0,
		height: 0
	};
	return arguments.length >= 4 && (i.rank = n, i.order = r), V(e, "border", i, t);
}
function St(e) {
	return j(_(e.nodes(), function(t) {
		var n = e.node(t).rank;
		if (!D(n)) return n;
	}));
}
function Ct(e, t) {
	var n = {
		lhs: [],
		rhs: []
	};
	return C(e, function(e) {
		t(e) ? n.lhs.push(e) : n.rhs.push(e);
	}), n;
}
function wt(e, t) {
	var n = me();
	try {
		return t();
	} finally {
		console.log(e + " time: " + (me() - n) + "ms");
	}
}
function Tt(e, t) {
	return t();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/add-border-segments.js
function Et(e) {
	function t(n) {
		var r = e.children(n), i = e.node(n);
		if (r.length && C(r, t), Object.prototype.hasOwnProperty.call(i, "minRank")) {
			i.borderLeft = [], i.borderRight = [];
			for (var a = i.minRank, o = i.maxRank + 1; a < o; ++a) Dt(e, "borderLeft", "_bl", n, i, a), Dt(e, "borderRight", "_br", n, i, a);
		}
	}
	C(e.children(), t);
}
function Dt(e, t, n, r, i, a) {
	var o = {
		width: 0,
		height: 0,
		rank: a,
		borderType: t
	}, s = i[t][a - 1], c = V(e, "border", o, n);
	i[t][a] = c, e.setParent(c, r), s && e.setEdge(s, c, { weight: 1 });
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/coordinate-system.js
function Ot(e) {
	var t = e.graph().rankdir.toLowerCase();
	(t === "lr" || t === "rl") && At(e);
}
function kt(e) {
	var t = e.graph().rankdir.toLowerCase();
	(t === "bt" || t === "rl") && Mt(e), (t === "lr" || t === "rl") && (Nt(e), At(e));
}
function At(e) {
	C(e.nodes(), function(t) {
		jt(e.node(t));
	}), C(e.edges(), function(t) {
		jt(e.edge(t));
	});
}
function jt(e) {
	var t = e.width;
	e.width = e.height, e.height = t;
}
function Mt(e) {
	C(e.nodes(), function(t) {
		W(e.node(t));
	}), C(e.edges(), function(t) {
		var n = e.edge(t);
		C(n.points, W), Object.prototype.hasOwnProperty.call(n, "y") && W(n);
	});
}
function W(e) {
	e.y = -e.y;
}
function Nt(e) {
	C(e.nodes(), function(t) {
		G(e.node(t));
	}), C(e.edges(), function(t) {
		var n = e.edge(t);
		C(n.points, G), Object.prototype.hasOwnProperty.call(n, "x") && G(n);
	});
}
function G(e) {
	var t = e.x;
	e.x = e.y, e.y = t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/normalize.js
function Pt(e) {
	e.graph().dummyChains = [], C(e.edges(), function(t) {
		Ft(e, t);
	});
}
function Ft(e, t) {
	var n = t.v, r = e.node(n).rank, i = t.w, a = e.node(i).rank, o = t.name, s = e.edge(t), c = s.labelRank;
	if (a !== r + 1) {
		e.removeEdge(t);
		var l = void 0, u, d = 0;
		for (++r; r < a; ++d, ++r) s.points = [], l = {
			width: 0,
			height: 0,
			edgeLabel: s,
			edgeObj: t,
			rank: r
		}, u = V(e, "edge", l, "_d"), r === c && (l.width = s.width, l.height = s.height, l.dummy = "edge-label", l.labelpos = s.labelpos), e.setEdge(n, u, { weight: s.weight }, o), d === 0 && e.graph().dummyChains.push(u), n = u;
		e.setEdge(n, i, { weight: s.weight }, o);
	}
}
function It(e) {
	C(e.graph().dummyChains, function(t) {
		var n = e.node(t), r = n.edgeLabel, i;
		for (e.setEdge(n.edgeObj, r); n.dummy;) i = e.successors(t)[0], e.removeNode(t), r.points.push({
			x: n.x,
			y: n.y
		}), n.dummy === "edge-label" && (r.x = n.x, r.y = n.y, r.width = n.width, r.height = n.height), t = i, n = e.node(t);
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/rank/util.js
function K(e) {
	var t = {};
	function n(r) {
		var i = e.node(r);
		if (Object.prototype.hasOwnProperty.call(t, r)) return i.rank;
		t[r] = !0;
		var a = M(_(e.outEdges(r), function(t) {
			return n(t.w) - e.edge(t).minlen;
		}));
		return (a === Infinity || a == null) && (a = 0), i.rank = a;
	}
	C(e.sources(), n);
}
function q(e, t) {
	return e.node(t.w).rank - e.node(t.v).rank - e.edge(t).minlen;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/rank/feasible-tree.js
function Lt(e) {
	var t = new E({ directed: !1 }), n = e.nodes()[0], r = e.nodeCount();
	t.setNode(n, {});
	for (var i, a; Rt(t, e) < r;) i = zt(t, e), a = t.hasNode(i.v) ? q(e, i) : -q(e, i), Bt(t, e, a);
	return t;
}
function Rt(e, t) {
	function n(r) {
		C(t.nodeEdges(r), function(i) {
			var a = i.v, o = r === a ? i.w : a;
			!e.hasNode(o) && !q(t, i) && (e.setNode(o, {}), e.setEdge(r, o, {}), n(o));
		});
	}
	return C(e.nodes(), n), e.nodeCount();
}
function zt(e, t) {
	return N(t.edges(), function(n) {
		if (e.hasNode(n.v) !== e.hasNode(n.w)) return q(t, n);
	});
}
function Bt(e, t, n) {
	C(e.nodes(), function(e) {
		t.node(e).rank += n;
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/graphlib/alg/topsort.js
u(1), u(1), Vt.CycleException = J;
function Vt(e) {
	var t = {}, n = {}, r = [];
	function i(a) {
		if (Object.prototype.hasOwnProperty.call(n, a)) throw new J();
		Object.prototype.hasOwnProperty.call(t, a) || (n[a] = !0, t[a] = !0, C(e.predecessors(a), i), delete n[a], r.push(a));
	}
	if (C(e.sinks(), i), rt(t) !== e.nodeCount()) throw new J();
	return r;
}
function J() {}
J.prototype = /* @__PURE__ */ Error();
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/graphlib/alg/dfs.js
function Ht(e, t, n) {
	a(t) || (t = [t]);
	var r = (e.isDirected() ? e.successors : e.neighbors).bind(e), i = [], o = {};
	return C(t, function(t) {
		if (!e.hasNode(t)) throw Error("Graph does not have node: " + t);
		Ut(e, t, n === "post", o, r, i);
	}), i;
}
function Ut(e, t, n, r, i, a) {
	Object.prototype.hasOwnProperty.call(r, t) || (r[t] = !0, n || a.push(t), C(i(t), function(t) {
		Ut(e, t, n, r, i, a);
	}), n && a.push(t));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/graphlib/alg/postorder.js
function Wt(e, t) {
	return Ht(e, t, "post");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/graphlib/alg/preorder.js
function Gt(e, t) {
	return Ht(e, t, "pre");
}
Y.initLowLimValues = Z, Y.initCutValues = X, Y.calcCutValue = qt, Y.leaveEdge = Yt, Y.enterEdge = Xt, Y.exchangeEdges = Zt;
function Y(e) {
	e = _t(e), K(e);
	var t = Lt(e);
	Z(t), X(t, e);
	for (var n, r; n = Yt(t);) r = Xt(t, e, n), Zt(t, e, n, r);
}
function X(e, t) {
	var n = Wt(e, e.nodes());
	n = n.slice(0, n.length - 1), C(n, function(n) {
		Kt(e, t, n);
	});
}
function Kt(e, t, n) {
	var r = e.node(n).parent;
	e.edge(n, r).cutvalue = qt(e, t, n);
}
function qt(e, t, n) {
	var r = e.node(n).parent, i = !0, a = t.edge(n, r), o = 0;
	return a ||= (i = !1, t.edge(r, n)), o = a.weight, C(t.nodeEdges(n), function(a) {
		var s = a.v === n, c = s ? a.w : a.v;
		if (c !== r) {
			var l = s === i, u = t.edge(a).weight;
			if (o += l ? u : -u, $t(e, n, c)) {
				var d = e.edge(n, c).cutvalue;
				o += l ? -d : d;
			}
		}
	}), o;
}
function Z(e, t) {
	arguments.length < 2 && (t = e.nodes()[0]), Jt(e, {}, 1, t);
}
function Jt(e, t, n, r, i) {
	var a = n, o = e.node(r);
	return t[r] = !0, C(e.neighbors(r), function(i) {
		Object.prototype.hasOwnProperty.call(t, i) || (n = Jt(e, t, n, i, r));
	}), o.low = a, o.lim = n++, i ? o.parent = i : delete o.parent, n;
}
function Yt(e) {
	return O(e.edges(), function(t) {
		return e.edge(t).cutvalue < 0;
	});
}
function Xt(e, t, n) {
	var r = n.v, i = n.w;
	t.hasEdge(r, i) || (r = n.w, i = n.v);
	var a = e.node(r), o = e.node(i), s = a, c = !1;
	return a.lim > o.lim && (s = o, c = !0), N(T(t.edges(), function(t) {
		return c === en(e, e.node(t.v), s) && c !== en(e, e.node(t.w), s);
	}), function(e) {
		return q(t, e);
	});
}
function Zt(e, t, n, r) {
	var i = n.v, a = n.w;
	e.removeEdge(i, a), e.setEdge(r.v, r.w, {}), Z(e), X(e, t), Qt(e, t);
}
function Qt(e, t) {
	var n = Gt(e, O(e.nodes(), function(e) {
		return !t.node(e).parent;
	}));
	n = n.slice(1), C(n, function(n) {
		var r = e.node(n).parent, i = t.edge(n, r), a = !1;
		i || (i = t.edge(r, n), a = !0), t.node(n).rank = t.node(r).rank + (a ? i.minlen : -i.minlen);
	});
}
function $t(e, t, n) {
	return e.hasEdge(t, n);
}
function en(e, t, n) {
	return n.low <= t.lim && t.lim <= n.lim;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/rank/index.js
function tn(e) {
	switch (e.graph().ranker) {
		case "network-simplex":
			an(e);
			break;
		case "tight-tree":
			rn(e);
			break;
		case "longest-path":
			nn(e);
			break;
		default: an(e);
	}
}
var nn = K;
function rn(e) {
	K(e), Lt(e);
}
function an(e) {
	Y(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/nesting-graph.js
function on(e) {
	var t = V(e, "root", {}, "_root"), n = cn(e), r = j(x(n)) - 1, i = 2 * r + 1;
	e.graph().nestingRoot = t, C(e.edges(), function(t) {
		e.edge(t).minlen *= i;
	});
	var a = ln(e) + 1;
	C(e.children(), function(o) {
		sn(e, t, i, a, r, n, o);
	}), e.graph().nodeRankFactor = i;
}
function sn(e, t, n, r, i, a, o) {
	var s = e.children(o);
	if (!s.length) {
		o !== t && e.setEdge(t, o, {
			weight: 0,
			minlen: n
		});
		return;
	}
	var c = xt(e, "_bt"), l = xt(e, "_bb"), u = e.node(o);
	e.setParent(c, o), u.borderTop = c, e.setParent(l, o), u.borderBottom = l, C(s, function(s) {
		sn(e, t, n, r, i, a, s);
		var u = e.node(s), d = u.borderTop ? u.borderTop : s, f = u.borderBottom ? u.borderBottom : s, p = u.borderTop ? r : 2 * r, m = d === f ? i - a[o] + 1 : 1;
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
		minlen: i + a[o]
	});
}
function cn(e) {
	var t = {};
	function n(r, i) {
		var a = e.children(r);
		a && a.length && C(a, function(e) {
			n(e, i + 1);
		}), t[r] = i;
	}
	return C(e.children(), function(e) {
		n(e, 1);
	}), t;
}
function ln(e) {
	return w(e.edges(), function(t, n) {
		return t + e.edge(n).weight;
	}, 0);
}
function un(e) {
	var t = e.graph();
	e.removeNode(t.nestingRoot), delete t.nestingRoot, C(e.edges(), function(t) {
		e.edge(t).nestingEdge && e.removeEdge(t);
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/add-subgraph-constraints.js
function dn(e, t, n) {
	var r = {}, i;
	C(n, function(n) {
		for (var a = e.parent(n), o, s; a;) {
			if (o = e.parent(a), o ? (s = r[o], r[o] = a) : (s = i, i = a), s && s !== a) {
				t.setEdge(s, a);
				return;
			}
			a = o;
		}
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/build-layer-graph.js
function fn(e, t, n) {
	var r = pn(e), i = new E({ compound: !0 }).setGraph({ root: r }).setDefaultNodeLabel(function(t) {
		return e.node(t);
	});
	return C(e.nodes(), function(a) {
		var o = e.node(a), s = e.parent(a);
		(o.rank === t || o.minRank <= t && t <= o.maxRank) && (i.setNode(a), i.setParent(a, s || r), C(e[n](a), function(t) {
			var n = t.v === a ? t.w : t.v, r = i.edge(n, a), o = D(r) ? 0 : r.weight;
			i.setEdge(n, a, { weight: e.edge(t).weight + o });
		}), Object.prototype.hasOwnProperty.call(o, "minRank") && i.setNode(a, {
			borderLeft: o.borderLeft[t],
			borderRight: o.borderRight[t]
		}));
	}), i;
}
function pn(e) {
	for (var t; e.hasNode(t = R("_root")););
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/cross-count.js
function mn(e, t) {
	for (var n = 0, r = 1; r < t.length; ++r) n += hn(e, t[r - 1], t[r]);
	return n;
}
function hn(e, t, n) {
	for (var r = ot(n, _(n, function(e, t) {
		return t;
	})), i = y(_(t, function(t) {
		return L(_(e.outEdges(t), function(t) {
			return {
				pos: r[t.w],
				weight: e.edge(t).weight
			};
		}), "pos");
	})), a = 1; a < n.length;) a <<= 1;
	var o = 2 * a - 1;
	--a;
	var s = _(Array(o), function() {
		return 0;
	}), c = 0;
	return C(i.forEach(function(e) {
		var t = e.pos + a;
		s[t] += e.weight;
		for (var n = 0; t > 0;) t % 2 && (n += s[t + 1]), t = t - 1 >> 1, s[t] += e.weight;
		c += e.weight * n;
	})), c;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/init-order.js
function gn(e) {
	var t = {}, n = T(e.nodes(), function(t) {
		return !e.children(t).length;
	}), r = j(_(n, function(t) {
		return e.node(t).rank;
	})), i = _(I(r + 1), function() {
		return [];
	});
	function a(n) {
		De(t, n) || (t[n] = !0, i[e.node(n).rank].push(n), C(e.successors(n), a));
	}
	var o = L(n, function(t) {
		return e.node(t).rank;
	});
	return C(o, a), i;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/barycenter.js
function _n(e, t) {
	return _(t, function(t) {
		var n = e.inEdges(t);
		if (n.length) {
			var r = w(n, function(t, n) {
				var r = e.edge(n), i = e.node(n.v);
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
		return { v: t };
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/resolve-conflicts.js
function vn(e, t) {
	var n = {};
	return C(e, function(e, t) {
		var r = n[e.v] = {
			indegree: 0,
			in: [],
			out: [],
			vs: [e.v],
			i: t
		};
		D(e.barycenter) || (r.barycenter = e.barycenter, r.weight = e.weight);
	}), C(t.edges(), function(e) {
		var t = n[e.v], r = n[e.w];
		!D(t) && !D(r) && (r.indegree++, t.out.push(n[e.w]));
	}), yn(T(n, function(e) {
		return !e.indegree;
	}));
}
function yn(e) {
	var t = [];
	function n(e) {
		return function(t) {
			t.merged || (D(t.barycenter) || D(e.barycenter) || t.barycenter >= e.barycenter) && bn(e, t);
		};
	}
	function r(t) {
		return function(n) {
			n.in.push(t), --n.indegree === 0 && e.push(n);
		};
	}
	for (; e.length;) {
		var i = e.pop();
		t.push(i), C(i.in.reverse(), n(i)), C(i.out, r(i));
	}
	return _(T(t, function(e) {
		return !e.merged;
	}), function(e) {
		return b(e, [
			"vs",
			"i",
			"barycenter",
			"weight"
		]);
	});
}
function bn(e, t) {
	var n = 0, r = 0;
	e.weight && (n += e.barycenter * e.weight, r += e.weight), t.weight && (n += t.barycenter * t.weight, r += t.weight), e.vs = t.vs.concat(e.vs), e.barycenter = n / r, e.weight = r, e.i = Math.min(t.i, e.i), t.merged = !0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/sort.js
function xn(e, t) {
	var n = Ct(e, function(e) {
		return Object.prototype.hasOwnProperty.call(e, "barycenter");
	}), r = n.lhs, i = L(n.rhs, function(e) {
		return -e.i;
	}), a = [], o = 0, s = 0, c = 0;
	r.sort(Cn(!!t)), c = Sn(a, i, c), C(r, function(e) {
		c += e.vs.length, a.push(e.vs), o += e.barycenter * e.weight, s += e.weight, c = Sn(a, i, c);
	});
	var l = { vs: y(a) };
	return s && (l.barycenter = o / s, l.weight = s), l;
}
function Sn(e, t, n) {
	for (var r; t.length && (r = S(t)).i <= n;) t.pop(), e.push(r.vs), n++;
	return n;
}
function Cn(e) {
	return function(t, n) {
		return t.barycenter < n.barycenter ? -1 : t.barycenter > n.barycenter ? 1 : e ? n.i - t.i : t.i - n.i;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/sort-subgraph.js
function wn(e, t, n, r) {
	var i = e.children(t), a = e.node(t), o = a ? a.borderLeft : void 0, s = a ? a.borderRight : void 0, c = {};
	o && (i = T(i, function(e) {
		return e !== o && e !== s;
	}));
	var l = _n(e, i);
	C(l, function(t) {
		if (e.children(t.v).length) {
			var i = wn(e, t.v, n, r);
			c[t.v] = i, Object.prototype.hasOwnProperty.call(i, "barycenter") && En(t, i);
		}
	});
	var u = vn(l, n);
	Tn(u, c);
	var d = xn(u, r);
	if (o && (d.vs = y([
		o,
		d.vs,
		s
	]), e.predecessors(o).length)) {
		var f = e.node(e.predecessors(o)[0]), p = e.node(e.predecessors(s)[0]);
		Object.prototype.hasOwnProperty.call(d, "barycenter") || (d.barycenter = 0, d.weight = 0), d.barycenter = (d.barycenter * d.weight + f.order + p.order) / (d.weight + 2), d.weight += 2;
	}
	return d;
}
function Tn(e, t) {
	C(e, function(e) {
		e.vs = y(e.vs.map(function(e) {
			return t[e] ? t[e].vs : e;
		}));
	});
}
function En(e, t) {
	D(e.barycenter) ? (e.barycenter = t.barycenter, e.weight = t.weight) : (e.barycenter = (e.barycenter * e.weight + t.barycenter * t.weight) / (e.weight + t.weight), e.weight += t.weight);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/order/index.js
function Dn(e) {
	var t = St(e), n = On(e, I(1, t + 1), "inEdges"), r = On(e, I(t - 1, -1, -1), "outEdges"), i = gn(e);
	An(e, i);
	for (var a = Infinity, s, c = 0, l = 0; l < 4; ++c, ++l) {
		kn(c % 2 ? n : r, c % 4 >= 2), i = U(e);
		var u = mn(e, i);
		u < a && (l = 0, s = o(i), a = u);
	}
	An(e, s);
}
function On(e, t, n) {
	return _(t, function(t) {
		return fn(e, t, n);
	});
}
function kn(e, t) {
	var n = new E();
	C(e, function(e) {
		var r = e.graph().root, i = wn(e, r, n, t);
		C(i.vs, function(t, n) {
			e.node(t).order = n;
		}), dn(e, n, i.vs);
	});
}
function An(e, t) {
	C(t, function(t) {
		C(t, function(t, n) {
			e.node(t).order = n;
		});
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/parent-dummy-chains.js
function jn(e) {
	var t = Nn(e);
	C(e.graph().dummyChains, function(n) {
		for (var r = e.node(n), i = r.edgeObj, a = Mn(e, t, i.v, i.w), o = a.path, s = a.lca, c = 0, l = o[c], u = !0; n !== i.w;) {
			if (r = e.node(n), u) {
				for (; (l = o[c]) !== s && e.node(l).maxRank < r.rank;) c++;
				l === s && (u = !1);
			}
			if (!u) {
				for (; c < o.length - 1 && e.node(l = o[c + 1]).minRank <= r.rank;) c++;
				l = o[c];
			}
			e.setParent(n, l), n = e.successors(n)[0];
		}
	});
}
function Mn(e, t, n, r) {
	var i = [], a = [], o = Math.min(t[n].low, t[r].low), s = Math.max(t[n].lim, t[r].lim), c = n, l;
	do
		c = e.parent(c), i.push(c);
	while (c && (t[c].low > o || s > t[c].lim));
	for (l = c, c = r; (c = e.parent(c)) !== l;) a.push(c);
	return {
		path: i.concat(a.reverse()),
		lca: l
	};
}
function Nn(e) {
	var t = {}, n = 0;
	function r(i) {
		var a = n;
		C(e.children(i), r), t[i] = {
			low: a,
			lim: n++
		};
	}
	return C(e.children(), r), t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/position/bk.js
function Pn(e, t) {
	var n = {};
	function r(t, r) {
		var i = 0, a = 0, o = t.length, s = S(r);
		return C(r, function(t, c) {
			var l = In(e, t), u = l ? e.node(l).order : o;
			(l || t === s) && (C(r.slice(a, c + 1), function(t) {
				C(e.predecessors(t), function(r) {
					var a = e.node(r), o = a.order;
					(o < i || u < o) && !(a.dummy && e.node(t).dummy) && Ln(n, r, t);
				});
			}), a = c + 1, i = u);
		}), r;
	}
	return w(t, r), n;
}
function Fn(e, t) {
	var n = {};
	function r(t, r, i, a, o) {
		var s;
		C(I(r, i), function(r) {
			s = t[r], e.node(s).dummy && C(e.predecessors(s), function(t) {
				var r = e.node(t);
				r.dummy && (r.order < a || r.order > o) && Ln(n, t, s);
			});
		});
	}
	function i(t, n) {
		var i = -1, a, o = 0;
		return C(n, function(s, c) {
			if (e.node(s).dummy === "border") {
				var l = e.predecessors(s);
				l.length && (a = e.node(l[0]).order, r(n, o, c, i, a), o = c, i = a);
			}
			r(n, o, n.length, a, t.length);
		}), n;
	}
	return w(t, i), n;
}
function In(e, t) {
	if (e.node(t).dummy) return O(e.predecessors(t), function(t) {
		return e.node(t).dummy;
	});
}
function Ln(e, t, n) {
	if (t > n) {
		var r = t;
		t = n, n = r;
	}
	Object.prototype.hasOwnProperty.call(e, t) || Object.defineProperty(e, t, {
		enumerable: !0,
		configurable: !0,
		value: {},
		writable: !0
	});
	var i = e[t];
	Object.defineProperty(i, n, {
		enumerable: !0,
		configurable: !0,
		value: !0,
		writable: !0
	});
}
function Rn(e, t, n) {
	if (t > n) {
		var r = t;
		t = n, n = r;
	}
	return !!e[t] && Object.prototype.hasOwnProperty.call(e[t], n);
}
function zn(e, t, n, r) {
	var i = {}, a = {}, o = {};
	return C(t, function(e) {
		C(e, function(e, t) {
			i[e] = e, a[e] = e, o[e] = t;
		});
	}), C(t, function(e) {
		var t = -1;
		C(e, function(e) {
			var s = r(e);
			if (s.length) {
				s = L(s, function(e) {
					return o[e];
				});
				for (var c = (s.length - 1) / 2, l = Math.floor(c), u = Math.ceil(c); l <= u; ++l) {
					var d = s[l];
					a[e] === e && t < o[d] && !Rn(n, e, d) && (a[d] = e, a[e] = i[e] = i[d], t = o[d]);
				}
			}
		});
	}), {
		root: i,
		align: a
	};
}
function Bn(e, t, n, r, i) {
	var a = {}, o = Vn(e, t, n, i), s = i ? "borderLeft" : "borderRight";
	function c(e, t) {
		for (var n = o.nodes(), r = n.pop(), i = {}; r;) i[r] ? e(r) : (i[r] = !0, n.push(r), n = n.concat(t(r))), r = n.pop();
	}
	function l(e) {
		a[e] = o.inEdges(e).reduce(function(e, t) {
			return Math.max(e, a[t.v] + o.edge(t));
		}, 0);
	}
	function u(t) {
		var n = o.outEdges(t).reduce(function(e, t) {
			return Math.min(e, a[t.w] - o.edge(t));
		}, Infinity), r = e.node(t);
		n !== Infinity && r.borderType !== s && (a[t] = Math.max(a[t], n));
	}
	return c(l, o.predecessors.bind(o)), c(u, o.successors.bind(o)), C(r, function(e) {
		a[e] = a[n[e]];
	}), a;
}
function Vn(e, t, n, r) {
	var i = new E(), a = e.graph(), o = Kn(a.nodesep, a.edgesep, r);
	return C(t, function(t) {
		var r;
		C(t, function(t) {
			var a = n[t];
			if (i.setNode(a), r) {
				var s = n[r], c = i.edge(s, a);
				i.setEdge(s, a, Math.max(o(e, t, r), c || 0));
			}
			r = t;
		});
	}), i;
}
function Hn(e, t) {
	return N(x(t), function(t) {
		var n = -Infinity, r = Infinity;
		return Se(t, function(t, i) {
			var a = qn(e, i) / 2;
			n = Math.max(t + a, n), r = Math.min(t - a, r);
		}), n - r;
	});
}
function Un(e, t) {
	var n = x(t), r = M(n), i = j(n);
	C(["u", "d"], function(n) {
		C(["l", "r"], function(a) {
			var o = n + a, s = e[o], c;
			if (s !== t) {
				var l = x(s);
				c = a === "l" ? r - M(l) : i - j(l), c && (e[o] = k(s, function(e) {
					return e + c;
				}));
			}
		});
	});
}
function Wn(e, t) {
	return k(e.ul, function(n, r) {
		if (t) return e[t.toLowerCase()][r];
		var i = L(_(e, r));
		return (i[1] + i[2]) / 2;
	});
}
function Gn(e) {
	var t = U(e), n = v(Pn(e, t), Fn(e, t)), r = {}, i;
	return C(["u", "d"], function(a) {
		i = a === "u" ? t : x(t).reverse(), C(["l", "r"], function(t) {
			t === "r" && (i = _(i, function(e) {
				return x(e).reverse();
			}));
			var o = (a === "u" ? e.predecessors : e.successors).bind(e), s = zn(e, i, n, o), c = Bn(e, i, s.root, s.align, t === "r");
			t === "r" && (c = k(c, function(e) {
				return -e;
			})), r[a + t] = c;
		});
	}), Un(r, Hn(e, r)), Wn(r, e.graph().align);
}
function Kn(e, t, n) {
	return function(r, i, a) {
		var o = r.node(i), s = r.node(a), c = 0, l;
		if (c += o.width / 2, Object.prototype.hasOwnProperty.call(o, "labelpos")) switch (o.labelpos.toLowerCase()) {
			case "l":
				l = -o.width / 2;
				break;
			case "r": l = o.width / 2;
		}
		if (l && (c += n ? l : -l), l = 0, c += (o.dummy ? t : e) / 2, c += (s.dummy ? t : e) / 2, c += s.width / 2, Object.prototype.hasOwnProperty.call(s, "labelpos")) switch (s.labelpos.toLowerCase()) {
			case "l":
				l = s.width / 2;
				break;
			case "r": l = -s.width / 2;
		}
		return l && (c += n ? l : -l), l = 0, c;
	};
}
function qn(e, t) {
	return e.node(t).width;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/position/index.js
function Jn(e) {
	e = H(e), Yn(e), Ce(Gn(e), function(t, n) {
		e.node(n).x = t;
	});
}
function Yn(e) {
	var t = U(e), n = e.graph().ranksep, r = 0;
	C(t, function(t) {
		var i = j(_(t, function(t) {
			return e.node(t).height;
		}));
		C(t, function(t) {
			e.node(t).y = r + i / 2;
		}), r += i + n;
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dagre-d3-es@7.0.14/node_modules/dagre-d3-es/src/dagre/layout.js
function Xn(e, t) {
	var n = t && t.debugTiming ? wt : Tt;
	n("layout", () => {
		var t = n("  buildLayoutGraph", () => sr(e));
		n("  runLayout", () => Zn(t, n)), n("  updateInputGraph", () => Qn(e, t));
	});
}
function Zn(e, t) {
	t("    makeSpaceForEdgeLabels", () => cr(e)), t("    removeSelfEdges", () => _r(e)), t("    acyclic", () => mt(e)), t("    nestingGraph.run", () => on(e)), t("    rank", () => tn(H(e))), t("    injectEdgeLabelProxies", () => lr(e)), t("    removeEmptyRanks", () => bt(e)), t("    nestingGraph.cleanup", () => un(e)), t("    normalizeRanks", () => yt(e)), t("    assignRankMinMax", () => ur(e)), t("    removeEdgeLabelProxies", () => dr(e)), t("    normalize.run", () => Pt(e)), t("    parentDummyChains", () => jn(e)), t("    addBorderSegments", () => Et(e)), t("    order", () => Dn(e)), t("    insertSelfEdges", () => vr(e)), t("    adjustCoordinateSystem", () => Ot(e)), t("    position", () => Jn(e)), t("    positionSelfEdges", () => yr(e)), t("    removeBorderNodes", () => gr(e)), t("    normalize.undo", () => It(e)), t("    fixupEdgeLabelCoords", () => mr(e)), t("    undoCoordinateSystem", () => kt(e)), t("    translateGraph", () => fr(e)), t("    assignNodeIntersects", () => pr(e)), t("    reversePoints", () => hr(e)), t("    acyclic.undo", () => gt(e));
}
function Qn(e, t) {
	C(e.nodes(), function(n) {
		var r = e.node(n), i = t.node(n);
		r && (r.x = i.x, r.y = i.y, t.children(n).length && (r.width = i.width, r.height = i.height));
	}), C(e.edges(), function(n) {
		var r = e.edge(n), i = t.edge(n);
		r.points = i.points, Object.prototype.hasOwnProperty.call(i, "x") && (r.x = i.x, r.y = i.y);
	}), e.graph().width = t.graph().width, e.graph().height = t.graph().height;
}
var $n = [
	"nodesep",
	"edgesep",
	"ranksep",
	"marginx",
	"marginy"
], er = {
	ranksep: 50,
	edgesep: 20,
	nodesep: 50,
	rankdir: "tb"
}, tr = [
	"acyclicer",
	"ranker",
	"rankdir",
	"align"
], nr = ["width", "height"], rr = {
	width: 0,
	height: 0
}, ir = [
	"minlen",
	"weight",
	"width",
	"height",
	"labeloffset"
], ar = {
	minlen: 1,
	weight: 1,
	width: 0,
	height: 0,
	labeloffset: 10,
	labelpos: "r"
}, or = ["labelpos"];
function sr(e) {
	var t = new E({
		multigraph: !0,
		compound: !0
	}), n = $(e.graph());
	return t.setGraph(v({}, er, Q(n, $n), b(n, tr))), C(e.nodes(), function(n) {
		var r = $(e.node(n));
		t.setNode(n, ve(Q(r, nr), rr)), t.setParent(n, e.parent(n));
	}), C(e.edges(), function(n) {
		var r = $(e.edge(n));
		t.setEdge(n, v({}, ar, Q(r, ir), b(r, or)));
	}), t;
}
function cr(e) {
	var t = e.graph();
	t.ranksep /= 2, C(e.edges(), function(n) {
		var r = e.edge(n);
		r.minlen *= 2, r.labelpos.toLowerCase() !== "c" && (t.rankdir === "TB" || t.rankdir === "BT" ? r.width += r.labeloffset : r.height += r.labeloffset);
	});
}
function lr(e) {
	C(e.edges(), function(t) {
		var n = e.edge(t);
		if (n.width && n.height) {
			var r = e.node(t.v);
			V(e, "edge-proxy", {
				rank: (e.node(t.w).rank - r.rank) / 2 + r.rank,
				e: t
			}, "_ep");
		}
	});
}
function ur(e) {
	var t = 0;
	C(e.nodes(), function(n) {
		var r = e.node(n);
		r.borderTop && (r.minRank = e.node(r.borderTop).rank, r.maxRank = e.node(r.borderBottom).rank, t = j(t, r.maxRank));
	}), e.graph().maxRank = t;
}
function dr(e) {
	C(e.nodes(), function(t) {
		var n = e.node(t);
		n.dummy === "edge-proxy" && (e.edge(n.e).labelRank = n.rank, e.removeNode(t));
	});
}
function fr(e) {
	var t = Infinity, n = 0, r = Infinity, i = 0, a = e.graph(), o = a.marginx || 0, s = a.marginy || 0;
	function c(e) {
		var a = e.x, o = e.y, s = e.width, c = e.height;
		t = Math.min(t, a - s / 2), n = Math.max(n, a + s / 2), r = Math.min(r, o - c / 2), i = Math.max(i, o + c / 2);
	}
	C(e.nodes(), function(t) {
		c(e.node(t));
	}), C(e.edges(), function(t) {
		var n = e.edge(t);
		Object.prototype.hasOwnProperty.call(n, "x") && c(n);
	}), t -= o, r -= s, C(e.nodes(), function(n) {
		var i = e.node(n);
		i.x -= t, i.y -= r;
	}), C(e.edges(), function(n) {
		var i = e.edge(n);
		C(i.points, function(e) {
			e.x -= t, e.y -= r;
		}), Object.prototype.hasOwnProperty.call(i, "x") && (i.x -= t), Object.prototype.hasOwnProperty.call(i, "y") && (i.y -= r);
	}), a.width = n - t + o, a.height = i - r + s;
}
function pr(e) {
	C(e.edges(), function(t) {
		var n = e.edge(t), r = e.node(t.v), i = e.node(t.w), a, o;
		n.points ? (a = n.points[0], o = n.points[n.points.length - 1]) : (n.points = [], a = i, o = r), n.points.unshift(vt(r, a)), n.points.push(vt(i, o));
	});
}
function mr(e) {
	C(e.edges(), function(t) {
		var n = e.edge(t);
		if (Object.prototype.hasOwnProperty.call(n, "x")) switch ((n.labelpos === "l" || n.labelpos === "r") && (n.width -= n.labeloffset), n.labelpos) {
			case "l":
				n.x -= n.width / 2 + n.labeloffset;
				break;
			case "r": n.x += n.width / 2 + n.labeloffset;
		}
	});
}
function hr(e) {
	C(e.edges(), function(t) {
		var n = e.edge(t);
		n.reversed && n.points.reverse();
	});
}
function gr(e) {
	C(e.nodes(), function(t) {
		if (e.children(t).length) {
			var n = e.node(t), r = e.node(n.borderTop), i = e.node(n.borderBottom), a = e.node(S(n.borderLeft)), o = e.node(S(n.borderRight));
			n.width = Math.abs(o.x - a.x), n.height = Math.abs(i.y - r.y), n.x = a.x + n.width / 2, n.y = r.y + n.height / 2;
		}
	}), C(e.nodes(), function(t) {
		e.node(t).dummy === "border" && e.removeNode(t);
	});
}
function _r(e) {
	C(e.edges(), function(t) {
		if (t.v === t.w) {
			var n = e.node(t.v);
			n.selfEdges ||= [], n.selfEdges.push({
				e: t,
				label: e.edge(t)
			}), e.removeEdge(t);
		}
	});
}
function vr(e) {
	var t = U(e);
	C(t, function(t) {
		var n = 0;
		C(t, function(t, r) {
			var i = e.node(t);
			i.order = r + n, C(i.selfEdges, function(t) {
				V(e, "selfedge", {
					width: t.label.width,
					height: t.label.height,
					rank: i.rank,
					order: r + ++n,
					e: t.e,
					label: t.label
				}, "_se");
			}), delete i.selfEdges;
		});
	});
}
function yr(e) {
	C(e.nodes(), function(t) {
		var n = e.node(t);
		if (n.dummy === "selfedge") {
			var r = e.node(n.e.v), i = r.x + r.width / 2, a = r.y, o = n.x - i, s = r.height / 2;
			e.setEdge(n.e, n.label), e.removeNode(t), n.label.points = [
				{
					x: i + 2 * o / 3,
					y: a - s
				},
				{
					x: i + 5 * o / 6,
					y: a - s
				},
				{
					x: i + o,
					y: a
				},
				{
					x: i + 5 * o / 6,
					y: a + s
				},
				{
					x: i + 2 * o / 3,
					y: a + s
				}
			], n.label.x = n.x, n.label.y = n.y;
		}
	});
}
function Q(e, t) {
	return k(b(e, t), Number);
}
function $(e) {
	var t = {};
	return C(e, function(e, n) {
		t[n.toLowerCase()] = e;
	}), t;
}
//#endregion
export { Xn as t };

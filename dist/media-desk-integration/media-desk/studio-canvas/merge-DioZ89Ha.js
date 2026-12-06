import { _ as e, b as t, f as n, p as r, v as i, y as a } from "./get-ChBXIpRl.js";
import { C as o, m as s, v as c, x as l } from "./_baseIsEqual-B0iiA5es.js";
import { a as u, c as d, n as f, o as p, r as m, s as h } from "./_baseClone-D7ai0ivX.js";
import { t as g } from "./_baseIteratee-CobmiPKA.js";
import { a as _, n as v } from "./_baseSet-CgzktXGJ.js";
import { a as y, i as b, n as x, t as S } from "./isArrayLikeObject-Dvi3cTZq.js";
import { n as C } from "./_arrayPush-BwV6lNoX.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_isIterateeCall.js
function w(e, t, a) {
	if (!i(a)) return !1;
	var s = typeof t;
	return (s == "number" ? o(a) && r(t, a.length) : s == "string" && t in a) ? n(a[t], e) : !1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_createAssigner.js
function T(e) {
	return y(function(t, n) {
		var r = -1, i = n.length, a = i > 1 ? n[i - 1] : void 0, o = i > 2 ? n[2] : void 0;
		for (a = e.length > 3 && typeof a == "function" ? (i--, a) : void 0, o && w(n[0], n[1], o) && (a = i < 3 ? void 0 : a, i = 1), t = Object(t); ++r < i;) {
			var s = n[r];
			s && e(t, s, r, a);
		}
		return t;
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_assignMergeValue.js
function E(e, t, r) {
	(r !== void 0 && !n(e[t], r) || r === void 0 && !(t in e)) && _(e, t, r);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_safeGet.js
function D(e, t) {
	if ((t !== "constructor" || typeof e[t] != "function") && t != "__proto__") return e[t];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/toPlainObject.js
function O(e) {
	return h(e, p(e));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseMergeDeep.js
function k(t, n, r, o, s, p, h) {
	var g = D(t, r), _ = D(n, r), y = h.get(_);
	if (y) {
		E(t, r, y);
		return;
	}
	var b = p ? p(g, _, r + "", t, n, h) : void 0, x = b === void 0;
	if (x) {
		var w = a(_), T = !w && l(_), k = !w && !T && c(_);
		b = _, w || T || k ? a(g) ? b = g : S(g) ? b = d(g) : T ? (x = !1, b = u(_, !0)) : k ? (x = !1, b = m(_, !0)) : b = [] : v(_) || C(_) ? (b = g, C(g) ? b = O(g) : (!i(g) || e(g)) && (b = f(_))) : x = !1;
	}
	x && (h.set(_, b), s(b, _, o, p, h), h.delete(_)), E(t, r, b);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseMerge.js
function A(e, t, n, r, a) {
	e !== t && b(t, function(o, c) {
		if (a ||= new s(), i(o)) k(e, t, c, n, A, r, a);
		else {
			var l = r ? r(D(e, c), o, c + "", e, t, a) : void 0;
			l === void 0 && (l = o), E(e, c, l);
		}
	}, p);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseMap.js
function j(e, t) {
	var n = -1, r = o(e) ? Array(e.length) : [];
	return x(e, function(e, i, a) {
		r[++n] = t(e, i, a);
	}), r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/map.js
function M(e, n) {
	return (a(e) ? t : j)(e, g(n, 3));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/merge.js
var N = T(function(e, t, n) {
	A(e, t, n);
});
//#endregion
export { w as i, M as n, j as r, N as t };

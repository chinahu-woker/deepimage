import { n as e, r as t, t as n, u as r, v as i, y as a } from "./get-ChBXIpRl.js";
import { s as o, t as s } from "./hasIn-DtCsKG9-.js";
import { h as c, m as l, t as u } from "./_baseIsEqual-B0iiA5es.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseFindIndex.js
function d(e, t, n, r) {
	for (var i = e.length, a = n + (r ? 1 : -1); r ? a-- : ++a < i;) if (t(e[a], a, e)) return a;
	return -1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseIsMatch.js
var f = 1, p = 2;
function m(e, t, n, r) {
	var i = n.length, a = i, o = !r;
	if (e == null) return !a;
	for (e = Object(e); i--;) {
		var s = n[i];
		if (o && s[2] ? s[1] !== e[s[0]] : !(s[0] in e)) return !1;
	}
	for (; ++i < a;) {
		s = n[i];
		var c = s[0], d = e[c], m = s[1];
		if (o && s[2]) {
			if (d === void 0 && !(c in e)) return !1;
		} else {
			var h = new l();
			if (r) var g = r(d, m, c, e, t, h);
			if (!(g === void 0 ? u(m, d, f | p, r, h) : g)) return !1;
		}
	}
	return !0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_isStrictComparable.js
function h(e) {
	return e === e && !i(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_getMatchData.js
function g(e) {
	for (var t = c(e), n = t.length; n--;) {
		var r = t[n], i = e[r];
		t[n] = [
			r,
			i,
			h(i)
		];
	}
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_matchesStrictComparable.js
function _(e, t) {
	return function(n) {
		return n != null && n[e] === t && (t !== void 0 || e in Object(n));
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseMatches.js
function v(e) {
	var t = g(e);
	return t.length == 1 && t[0][2] ? _(t[0][0], t[0][1]) : function(n) {
		return n === e || m(n, e, t);
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseMatchesProperty.js
var y = 1, b = 2;
function x(e, i) {
	return r(e) && h(i) ? _(t(e), i) : function(t) {
		var r = n(t, e);
		return r === void 0 && r === i ? s(t, e) : u(i, r, y | b);
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseProperty.js
function S(e) {
	return function(t) {
		return t?.[e];
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_basePropertyDeep.js
function C(t) {
	return function(n) {
		return e(n, t);
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/property.js
function w(e) {
	return r(e) ? S(t(e)) : C(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseIteratee.js
function T(e) {
	return typeof e == "function" ? e : e == null ? o : typeof e == "object" ? a(e) ? x(e[0], e[1]) : v(e) : w(e);
}
//#endregion
export { S as n, d as r, T as t };

import { r as e } from "./hasIn-DtCsKG9-.js";
import { a as t, c as n, i as r, n as i } from "./_baseIsEqual-B0iiA5es.js";
import { r as a } from "./_baseIteratee-CobmiPKA.js";
import { a as o, t as s } from "./isArrayLikeObject-Dvi3cTZq.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/noop.js
function c() {}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseIsNaN.js
function l(e) {
	return e !== e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_strictIndexOf.js
function u(e, t, n) {
	for (var r = n - 1, i = e.length; ++r < i;) if (e[r] === t) return r;
	return -1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseIndexOf.js
function d(e, t, n) {
	return t === t ? u(e, t, n) : a(e, l, n);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_arrayIncludes.js
function f(e, t) {
	return !!(e != null && e.length) && d(e, t, 0) > -1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_arrayIncludesWith.js
function p(e, t, n) {
	for (var r = -1, i = e == null ? 0 : e.length; ++r < i;) if (n(t, e[r])) return !0;
	return !1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_createSet.js
var m = n && 1 / i(new n([, -0]))[1] == 1 / 0 ? function(e) {
	return new n(e);
} : c, h = 200;
function g(e, n, a) {
	var o = -1, s = f, c = e.length, l = !0, u = [], d = u;
	if (a) l = !1, s = p;
	else if (c >= h) {
		var g = n ? null : m(e);
		if (g) return i(g);
		l = !1, s = r, d = new t();
	} else d = n ? [] : u;
	outer: for (; ++o < c;) {
		var _ = e[o], v = n ? n(_) : _;
		if (_ = a || _ !== 0 ? _ : 0, l && v === v) {
			for (var y = d.length; y--;) if (d[y] === v) continue outer;
			n && d.push(v), u.push(_);
		} else s(d, v, a) || (d !== u && d.push(v), u.push(_));
	}
	return u;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/union.js
var _ = o(function(t) {
	return g(e(t, 1, s, !0));
});
//#endregion
export { c as i, p as n, f as r, _ as t };

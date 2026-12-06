import { C as e, S as t, d as n, f as r, i, m as a, p as o, r as s, v as c } from "./get-ChBXIpRl.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseAssignValue.js
function l(e, t, n) {
	t == "__proto__" && a ? a(e, t, {
		configurable: !0,
		enumerable: !0,
		value: n,
		writable: !0
	}) : e[t] = n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_assignValue.js
var u = Object.prototype.hasOwnProperty;
function d(e, t, n) {
	var i = e[t];
	(!(u.call(e, t) && r(i, n)) || n === void 0 && !(t in e)) && l(e, t, n);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_getPrototype.js
var f = n(Object.getPrototypeOf, Object), p = "[object Object]", m = Function.prototype, h = Object.prototype, g = m.toString, _ = h.hasOwnProperty, v = g.call(Object);
function y(n) {
	if (!t(n) || e(n) != p) return !1;
	var r = f(n);
	if (r === null) return !0;
	var i = _.call(r, "constructor") && r.constructor;
	return typeof i == "function" && i instanceof i && g.call(i) == v;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseSet.js
function b(e, t, n, r) {
	if (!c(e)) return e;
	t = i(t, e);
	for (var a = -1, l = t.length, u = l - 1, f = e; f != null && ++a < l;) {
		var p = s(t[a]), m = n;
		if (p === "__proto__" || p === "constructor" || p === "prototype") return e;
		if (a != u) {
			var h = f[p];
			m = r ? r(h, p, f) : void 0, m === void 0 && (m = c(h) ? h : o(t[a + 1]) ? [] : {});
		}
		d(f, p, m), f = f[p];
	}
	return e;
}
//#endregion
export { l as a, d as i, y as n, f as r, b as t };

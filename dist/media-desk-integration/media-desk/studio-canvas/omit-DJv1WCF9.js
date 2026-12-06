import { b as e, i as t, n, r } from "./get-ChBXIpRl.js";
import { i, s as a, t as o } from "./_baseClone-D7ai0ivX.js";
import { n as s } from "./_baseSet-CgzktXGJ.js";
import { n as c } from "./pick-CwQuV76X.js";
import { t as l } from "./last-BoLIvPc-.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseSlice.js
function u(e, t, n) {
	var r = -1, i = e.length;
	t < 0 && (t = -t > i ? 0 : i + t), n = n > i ? i : n, n < 0 && (n += i), i = t > n ? 0 : n - t >>> 0, t >>>= 0;
	for (var a = Array(i); ++r < i;) a[r] = e[r + t];
	return a;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_parent.js
function d(e, t) {
	return t.length < 2 ? e : n(e, u(t, 0, -1));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseUnset.js
var f = Object.prototype.hasOwnProperty;
function p(e, n) {
	n = t(n, e);
	var i = -1, a = n.length;
	if (!a) return !0;
	for (; ++i < a;) {
		var o = r(n[i]);
		if (o === "__proto__" && !f.call(e, "__proto__") || (o === "constructor" || o === "prototype") && i < a - 1) return !1;
	}
	var s = d(e, n);
	return s == null || delete s[r(l(n))];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_customOmitClone.js
function m(e) {
	return s(e) ? void 0 : e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/omit.js
var h = 1, g = 2, _ = 4, v = c(function(n, r) {
	var s = {};
	if (n == null) return s;
	var c = !1;
	r = e(r, function(e) {
		return e = t(e, n), c ||= e.length > 1, e;
	}), a(n, i(n), s), c && (s = o(s, h | g | _, m));
	for (var l = r.length; l--;) p(s, r[l]);
	return s;
});
//#endregion
export { u as n, v as t };

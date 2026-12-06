import { S as e } from "./get-ChBXIpRl.js";
import { a as t, i as n, s as r } from "./hasIn-DtCsKG9-.js";
import { C as i, h as a } from "./_baseIsEqual-B0iiA5es.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseRest.js
function o(e, i) {
	return t(n(e, i, r), e + "");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_createBaseFor.js
function s(e) {
	return function(t, n, r) {
		for (var i = -1, a = Object(t), o = r(t), s = o.length; s--;) {
			var c = o[e ? s : ++i];
			if (n(a[c], c, a) === !1) break;
		}
		return t;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseFor.js
var c = s();
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseForOwn.js
function l(e, t) {
	return e && c(e, t, a);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_createBaseEach.js
function u(e, t) {
	return function(n, r) {
		if (n == null) return n;
		if (!i(n)) return e(n, r);
		for (var a = n.length, o = t ? a : -1, s = Object(n); (t ? o-- : ++o < a) && r(s[o], o, s) !== !1;);
		return n;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseEach.js
var d = u(l);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/isArrayLikeObject.js
function f(t) {
	return e(t) && i(t);
}
//#endregion
export { o as a, c as i, d as n, l as r, f as t };

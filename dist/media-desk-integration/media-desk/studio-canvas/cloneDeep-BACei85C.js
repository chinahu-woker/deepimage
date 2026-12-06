import { v as e, x as t } from "./get-ChBXIpRl.js";
import { t as n } from "./_baseClone-D7ai0ivX.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_trimmedEndIndex.js
var r = /\s/;
function i(e) {
	for (var t = e.length; t-- && r.test(e.charAt(t)););
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseTrim.js
var a = /^\s+/;
function o(e) {
	return e && e.slice(0, i(e) + 1).replace(a, "");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/toNumber.js
var s = NaN, c = /^[-+]0x[0-9a-f]+$/i, l = /^0b[01]+$/i, u = /^0o[0-7]+$/i, d = parseInt;
function f(n) {
	if (typeof n == "number") return n;
	if (t(n)) return s;
	if (e(n)) {
		var r = typeof n.valueOf == "function" ? n.valueOf() : n;
		n = e(r) ? r + "" : r;
	}
	if (typeof n != "string") return n === 0 ? n : +n;
	n = o(n);
	var i = l.test(n);
	return i || u.test(n) ? d(n.slice(2), i ? 2 : 8) : c.test(n) ? s : +n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/cloneDeep.js
var p = 1, m = 4;
function h(e) {
	return n(e, p | m);
}
//#endregion
export { f as n, h as t };

import { i as e, n as t } from "./get-ChBXIpRl.js";
import { a as n, i as r, r as i, t as a } from "./hasIn-DtCsKG9-.js";
import { t as o } from "./_baseSet-CgzktXGJ.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/flatten.js
function s(e) {
	return e != null && e.length ? i(e, 1) : [];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_flatRest.js
function c(e) {
	return n(r(e, void 0, s), e + "");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_basePickBy.js
function l(n, r, i) {
	for (var a = -1, s = r.length, c = {}; ++a < s;) {
		var l = r[a], u = t(n, l);
		i(u, l) && o(c, e(l, n), u);
	}
	return c;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_basePick.js
function u(e, t) {
	return l(e, t, function(t, n) {
		return a(e, n);
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/pick.js
var d = c(function(e, t) {
	return e == null ? {} : u(e, t);
});
//#endregion
export { c as n, s as r, d as t };

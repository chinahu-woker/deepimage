import { b as e } from "./get-DyGCGdCt.js";
import { h as t } from "./_baseIsEqual-C9IpylMx.js";
//#region ../toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_arrayReduce.js
function n(e, t, n, r) {
	var i = -1, a = e == null ? 0 : e.length;
	for (r && a && (n = e[++i]); ++i < a;) n = t(n, e[i], i, e);
	return n;
}
//#endregion
//#region ../toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseValues.js
function r(t, n) {
	return e(n, function(e) {
		return t[e];
	});
}
//#endregion
//#region ../toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/values.js
function i(e) {
	return e == null ? [] : r(e, t(e));
}
//#endregion
export { n, i as t };

import { n as e } from "./cloneDeep-DDI77nZt.js";
//#region dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/toFinite.js
var t = 1 / 0, n = 17976931348623157e292;
function r(r) {
	return r ? (r = e(r), r === t || r === -t ? (r < 0 ? -1 : 1) * n : r === r ? r : 0) : r === 0 ? r : 0;
}
//#endregion
//#region dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/toInteger.js
function i(e) {
	var t = r(e), n = t % 1;
	return t === t ? n ? t - n : t : 0;
}
//#endregion
export { r as n, i as t };

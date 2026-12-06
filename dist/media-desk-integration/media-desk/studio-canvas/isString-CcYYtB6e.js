import { C as e, S as t, y as n } from "./get-ChBXIpRl.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_hasUnicode.js
var r = RegExp("[\\u200d\\ud800-\\udfff\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff\\ufe0e\\ufe0f]");
function i(e) {
	return r.test(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/isString.js
var a = "[object String]";
function o(r) {
	return typeof r == "string" || !n(r) && t(r) && e(r) == a;
}
//#endregion
export { i as n, o as t };

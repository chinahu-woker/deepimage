import { Pn as e, Rn as t, Z as n, jn as r, o as i, r as a } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { ct as o } from "./css-CUtb0eh_.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/utils/vue/vnode.mjs
var s = "utils/vue/vnode";
function c(e) {
	return n(e) && e.type === i;
}
function l(e) {
	return n(e) && e.type === a;
}
function u(e) {
	return n(e) && !c(e) && !l(e);
}
var d = (t) => {
	if (!n(t)) return o(s, "[getNormalizedProps] must be a VNode"), {};
	let i = t.props || {}, a = (n(t.type) ? t.type.props : void 0) || {}, c = {};
	return Object.keys(a).forEach((t) => {
		e(a[t], "default") && (c[t] = a[t].default);
	}), Object.keys(i).forEach((e) => {
		c[r(e)] = i[e];
	}), c;
}, f = (e) => {
	let r = t(e) ? e : [e], i = [];
	return r.forEach((e) => {
		t(e) ? i.push(...f(e)) : n(e) && e.component?.subTree ? i.push(e, ...f(e.component.subTree)) : n(e) && t(e.children) ? i.push(...f(e.children)) : n(e) && e.shapeFlag === 2 ? i.push(...f(e.type())) : i.push(e);
	}), i;
};
//#endregion
export { u as a, c as i, d as n, l as r, f as t };

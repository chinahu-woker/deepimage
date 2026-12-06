import { Ht as e, J as t, L as n, On as r, ct as i, ft as a, g as o, vn as s, wn as c } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { ct as l, dt as u, et as d } from "./css-CUtb0eh_.js";
import { o as f, r as p } from "./dist-CViz-tab.js";
import { t as m } from "./pick-CwQuV76X.js";
import { a as h, o as g } from "./use-form-common-props-E4JlmLGb.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-id/index.mjs
var _ = {
	prefix: Math.floor(Math.random() * 1e4),
	current: 0
}, v = Symbol("elIdInjection"), y = () => n() ? t(v, _) : _, b = (e) => {
	let t = y();
	!f && t === _ && l("IdInjection", "Looks like you are using server rendering, you must provide a id provider to ensure the hydration process to be succeed\nusage: app.provide(ID_INJECTION_KEY, {\n  prefix: number,\n  current: number,\n})");
	let n = d();
	return p(() => r(e) || `${n.value}-id-${t.prefix}-${t.current++}`);
}, x = u({
	ariaLabel: String,
	ariaOrientation: {
		type: String,
		values: [
			"horizontal",
			"vertical",
			"undefined"
		]
	},
	ariaControls: String
}), S = (e) => m(x, e), C = () => ({
	form: t(h, void 0),
	formItem: t(g, void 0)
}), w = (t, { formItemContext: r, disableIdGeneration: l, disableIdManagement: u }) => {
	l ||= s(!1), u ||= s(!1);
	let d = n(), f = () => {
		let e = d?.parent;
		for (; e;) {
			if (e.type.name === "ElFormItem") return !1;
			if (e.type.name === "ElLabelWrap") return !0;
			e = e.parent;
		}
		return !1;
	}, p = s(), m, h = o(() => !!(!(t.label || t.ariaLabel) && r && r.inputIds && r.inputIds?.length <= 1));
	return i(() => {
		m = e([c(t, "id"), l], ([e, t]) => {
			let n = e ?? (t ? void 0 : b().value);
			n !== p.value && (r?.removeInputId && !f() && (p.value && r.removeInputId(p.value), !u?.value && !t && n && r.addInputId(n)), p.value = n);
		}, { immediate: !0 });
	}), a(() => {
		m && m(), r?.removeInputId && p.value && r.removeInputId(p.value);
	}), {
		isLabeledByFormItem: h,
		inputId: p
	};
};
//#endregion
export { v as a, S as i, w as n, b as o, x as r, y as s, C as t };

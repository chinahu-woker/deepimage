import { $n as e, Nt as t, ct as n, g as r, k as i, mt as a, nr as o, pt as s, qt as c, tt as l, v as u, vn as d, wt as f, xt as p } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { Ft as m, G as h, dt as g, kt as _, tt as v } from "./css-CUtb0eh_.js";
import { r as y } from "./use-form-common-props-E4JlmLGb.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/text/src/text.mjs
var b = g({
	type: {
		type: String,
		values: [
			"primary",
			"success",
			"info",
			"warning",
			"danger",
			""
		],
		default: ""
	},
	size: {
		type: String,
		values: m,
		default: ""
	},
	truncated: Boolean,
	lineClamp: { type: [String, Number] },
	tag: {
		type: String,
		default: "span"
	}
}), x = h(/* @__PURE__ */ i({
	name: "ElText",
	__name: "text",
	props: b,
	setup(i) {
		let m = i, h = t(), g = d(), b = y(), x = v("text"), S = r(() => [
			x.b(),
			x.m(m.type),
			x.m(b.value),
			x.is("truncated", m.truncated),
			x.is("line-clamp", !_(m.lineClamp))
		]), C = async () => {
			if (await l(), h.title) return;
			let e = !1, t = g.value?.textContent || "";
			if (m.truncated) {
				let t = g.value?.offsetWidth, n = g.value?.scrollWidth;
				t && n && n > t && (e = !0);
			} else if (!_(m.lineClamp)) {
				let t = g.value?.offsetHeight, n = g.value?.scrollHeight;
				t && n && n > t && (e = !0);
			}
			e ? g.value?.setAttribute("title", t) : g.value?.removeAttribute("title");
		};
		return n(C), s(C), (t, n) => (a(), u(f(i.tag), {
			ref_key: "textRef",
			ref: g,
			class: e(S.value),
			style: o({ "-webkit-line-clamp": i.lineClamp })
		}, {
			default: c(() => [p(t.$slots, "default")]),
			_: 3
		}, 8, ["class", "style"]));
	}
}));
//#endregion
export { b as n, x as t };

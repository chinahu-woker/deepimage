import { $n as e, E as t, On as n, _ as r, b as i, k as a, mt as o, nr as s, rr as c, xt as l, y as u } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as d } from "./css-CoqusTRR.js";
import { G as f, dt as p, ft as m, tt as h } from "./css-CUtb0eh_.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/card/src/card.mjs
var g = p({
	header: {
		type: String,
		default: ""
	},
	footer: {
		type: String,
		default: ""
	},
	bodyStyle: {
		type: m([
			String,
			Object,
			Array,
			Boolean
		]),
		default: ""
	},
	headerClass: {
		type: m([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	bodyClass: {
		type: m([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	footerClass: {
		type: m([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	shadow: {
		type: String,
		values: [
			"always",
			"hover",
			"never"
		],
		default: void 0
	}
}), _ = Symbol("cardContextKey"), v = f(/* @__PURE__ */ a({
	name: "ElCard",
	__name: "card",
	props: g,
	setup(a) {
		let f = d("card"), p = h("card");
		return (d, m) => (o(), i("div", { class: e([n(p).b(), n(p).is(`${a.shadow || n(f)?.shadow || "always"}-shadow`)]) }, [
			d.$slots.header || a.header ? (o(), i("div", {
				key: 0,
				class: e([n(p).e("header"), a.headerClass])
			}, [l(d.$slots, "header", {}, () => [t(c(a.header), 1)])], 2)) : u("v-if", !0),
			r("div", {
				class: e([n(p).e("body"), a.bodyClass]),
				style: s(a.bodyStyle)
			}, [l(d.$slots, "default")], 6),
			d.$slots.footer || a.footer ? (o(), i("div", {
				key: 1,
				class: e([n(p).e("footer"), a.footerClass])
			}, [l(d.$slots, "footer", {}, () => [t(c(a.footer), 1)])], 2)) : u("v-if", !0)
		], 2));
	}
}));
//#endregion
export { _ as n, g as r, v as t };

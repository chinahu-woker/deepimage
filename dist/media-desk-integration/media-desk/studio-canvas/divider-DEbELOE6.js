import { $n as e, On as t, b as n, g as r, k as i, mt as a, nr as o, xt as s, y as c } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { G as l, dt as u, ft as d, tt as f } from "./css-CUtb0eh_.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/divider/src/divider.mjs
var p = u({
	direction: {
		type: String,
		values: ["horizontal", "vertical"],
		default: "horizontal"
	},
	contentPosition: {
		type: String,
		values: [
			"left",
			"center",
			"right"
		],
		default: "center"
	},
	borderStyle: {
		type: d(String),
		default: "solid"
	}
}), m = l(/* @__PURE__ */ i({
	name: "ElDivider",
	__name: "divider",
	props: p,
	setup(i) {
		let l = i, u = f("divider"), d = r(() => u.cssVar({ "border-style": l.borderStyle }));
		return (r, l) => (a(), n("div", {
			class: e([t(u).b(), t(u).m(i.direction)]),
			style: o(d.value),
			role: "separator"
		}, [r.$slots.default && i.direction !== "vertical" ? (a(), n("div", {
			key: 0,
			class: e([t(u).e("text"), t(u).is(i.contentPosition)])
		}, [s(r.$slots, "default")], 2)) : c("v-if", !0)], 6));
	}
}));
//#endregion
export { p as n, m as t };

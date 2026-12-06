import { B as e } from "./runtime-core.esm-bundler-B_mzugyA.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tabler+icons-vue@3.46.0+7ef784a486a7875f/node_modules/@tabler/icons-vue/dist/esm/defaultAttributes.mjs
var t = {
	outline: {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		"stroke-width": 2,
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	},
	filled: {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		fill: "currentColor",
		stroke: "none"
	}
}, n = (n, r, i, a) => ({ color: i = "currentColor", size: o = 24, stroke: s = 2, title: c, class: l, ...u }, { attrs: d, slots: f }) => {
	let p = [...a.map((t) => e(...t)), ...f.default ? [f.default()] : []];
	return c && (p = [e("title", c), ...p]), e("svg", {
		...t[n],
		width: o,
		height: o,
		...d,
		class: ["tabler-icon", `tabler-icon-${r}`],
		...n === "filled" ? { fill: i } : {
			"stroke-width": s ?? t[n]["stroke-width"],
			stroke: i
		},
		...u
	}, p);
};
//#endregion
export { n as t };

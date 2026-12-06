import { $n as e, D as t, On as n, _ as r, b as i, g as a, k as o, mt as s, nr as c, qt as l, v as u, xt as d, y as f } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { t as p, w as m } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { Ft as h, G as g, _, dt as v, t as y, tt as b } from "./css-CUtb0eh_.js";
import { a as x } from "./use-locale-QHB8SuIo.js";
import { r as S } from "./use-form-common-props-E4JlmLGb.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tag/src/tag.mjs
var C = v({
	type: {
		type: String,
		values: [
			"primary",
			"success",
			"info",
			"warning",
			"danger"
		],
		default: "primary"
	},
	closable: Boolean,
	disableTransitions: Boolean,
	hit: Boolean,
	color: String,
	size: {
		type: String,
		values: h
	},
	effect: {
		type: String,
		values: [
			"dark",
			"light",
			"plain"
		],
		default: "light"
	},
	round: Boolean
}), w = {
	close: (e) => e instanceof MouseEvent,
	click: (e) => e instanceof MouseEvent
}, T = ["aria-label"], E = ["aria-label"], D = g(/* @__PURE__ */ o({
	name: "ElTag",
	__name: "tag",
	props: C,
	emits: w,
	setup(o, { emit: h }) {
		let g = o, v = h, C = S(), { t: w } = x(), D = b("tag"), O = a(() => {
			let { type: e, hit: t, effect: n, closable: r, round: i } = g;
			return [
				D.b(),
				D.is("closable", r),
				D.m(e || "primary"),
				D.m(C.value),
				D.m(n),
				D.is("hit", t),
				D.is("round", i)
			];
		}), k = (e) => {
			v("close", e);
		}, A = (e) => {
			v("click", e);
		}, j = (e) => {
			e?.component?.subTree?.component?.bum && (e.component.subTree.component.bum = null);
		};
		return (a, h) => o.disableTransitions ? (s(), i("span", {
			key: 0,
			class: e(O.value),
			style: c({ backgroundColor: o.color }),
			onClick: A
		}, [r("span", { class: e(n(D).e("content")) }, [d(a.$slots, "default")], 2), o.closable ? (s(), i("button", {
			key: 0,
			"aria-label": n(w)("el.tag.close"),
			class: e(n(D).e("close")),
			type: "button",
			onClick: m(k, ["stop"])
		}, [t(n(y), null, {
			default: l(() => [t(n(_))]),
			_: 1
		})], 10, T)) : f("v-if", !0)], 6)) : (s(), u(p, {
			key: 1,
			name: `${n(D).namespace.value}-zoom-in-center`,
			appear: "",
			onVnodeMounted: j
		}, {
			default: l(() => [r("span", {
				class: e(O.value),
				style: c({ backgroundColor: o.color }),
				onClick: A
			}, [r("span", { class: e(n(D).e("content")) }, [d(a.$slots, "default")], 2), o.closable ? (s(), i("button", {
				key: 0,
				"aria-label": n(w)("el.tag.close"),
				class: e(n(D).e("close")),
				type: "button",
				onClick: m(k, ["stop"])
			}, [t(n(y), null, {
				default: l(() => [t(n(_))]),
				_: 1
			})], 10, E)) : f("v-if", !0)], 6)]),
			_: 3
		}, 8, ["name"]));
	}
}));
//#endregion
export { w as n, C as r, D as t };

import { $n as e, An as t, D as n, Gn as r, Ht as i, Jn as a, On as o, _ as s, b as c, ct as ee, g as l, k as u, mt as d, nr as f, qt as p, rr as m, tt as h, v as g, vn as te, wt as _, xn as v, xt as y, y as b } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { C as ne, w as x } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { n as S, r as C, t as w } from "./event-Da5h3Aj4.js";
import { Dt as T, G as E, T as D, ct as O, dt as k, ft as A, lt as j, rt as M, t as N, tt as re, wt as P } from "./css-CUtb0eh_.js";
import { n as ie, r as F } from "./use-form-common-props-E4JlmLGb.js";
import { i as I, n as L, t as R } from "./use-form-item-DKCwLwtX.js";
import { a as z } from "./icon-vPhpJWBP.js";
import { t as B } from "./validator-PDp_iVs9.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/switch/src/switch.mjs
var V = k({
	modelValue: {
		type: [
			Boolean,
			String,
			Number
		],
		default: !1
	},
	disabled: {
		type: Boolean,
		default: void 0
	},
	loading: Boolean,
	size: {
		type: String,
		validator: B
	},
	width: {
		type: [String, Number],
		default: ""
	},
	inlinePrompt: Boolean,
	inactiveActionIcon: { type: z },
	activeActionIcon: { type: z },
	activeIcon: { type: z },
	inactiveIcon: { type: z },
	activeText: {
		type: String,
		default: ""
	},
	inactiveText: {
		type: String,
		default: ""
	},
	activeValue: {
		type: [
			Boolean,
			String,
			Number
		],
		default: !0
	},
	inactiveValue: {
		type: [
			Boolean,
			String,
			Number
		],
		default: !1
	},
	name: {
		type: String,
		default: ""
	},
	validateEvent: {
		type: Boolean,
		default: !0
	},
	beforeChange: { type: A(Function) },
	id: String,
	tabindex: { type: [String, Number] },
	...I(["ariaLabel"])
}), H = {
	[C]: (e) => P(e) || a(e) || T(e),
	[w]: (e) => P(e) || a(e) || T(e),
	[S]: (e) => P(e) || a(e) || T(e)
}, U = [
	"id",
	"aria-checked",
	"aria-disabled",
	"aria-label",
	"name",
	"true-value",
	"false-value",
	"disabled",
	"tabindex"
], W = ["aria-hidden"], G = { key: 1 }, K = { key: 1 }, q = ["aria-hidden"], J = "ElSwitch", Y = E(/* @__PURE__ */ u({
	name: J,
	__name: "switch",
	props: V,
	emits: H,
	setup(a, { expose: u, emit: T }) {
		let E = a, k = T, { formItem: A } = R(), I = F(), z = re("switch"), { inputId: B } = L(E, { formItemContext: A }), V = ie(l(() => {
			if (E.loading) return !0;
		})), H = te(E.modelValue !== !1), Y = v(), ae = l(() => [
			z.b(),
			z.m(I.value),
			z.is("disabled", V.value),
			z.is("checked", Z.value)
		]), oe = l(() => [
			z.e("label"),
			z.em("label", "left"),
			z.is("active", !Z.value)
		]), se = l(() => [
			z.e("label"),
			z.em("label", "right"),
			z.is("active", Z.value)
		]), ce = l(() => ({ width: M(E.width) }));
		i(() => E.modelValue, () => {
			H.value = !0;
		});
		let X = l(() => H.value ? E.modelValue : !1), Z = l(() => X.value === E.activeValue);
		[E.activeValue, E.inactiveValue].includes(X.value) || (O(J, "model-value must be active-value or inactive-value"), k(C, E.inactiveValue), k(w, E.inactiveValue), k(S, E.inactiveValue)), i(Z, (e) => {
			Y.value.checked = e, E.validateEvent && A?.validate?.("change").catch(t);
		});
		let Q = () => {
			let e = Z.value ? E.inactiveValue : E.activeValue;
			k(C, e), k(w, e), k(S, e), h(() => {
				Y.value.checked = Z.value;
			});
		}, $ = () => {
			if (V.value) return;
			let { beforeChange: e } = E;
			if (!e) {
				Q();
				return;
			}
			let t = e();
			[r(t), P(t)].includes(!0) || j(J, "beforeChange must return type `Promise<boolean>` or `boolean`"), r(t) ? t.then((e) => {
				e && Q();
			}).catch((e) => {
				O(J, `some error occurred: ${e}`);
			}) : t && Q();
		};
		return ee(() => {
			Y.value.checked = Z.value;
		}), u({
			focus: () => {
				Y.value?.focus?.();
			},
			checked: Z
		}), (t, r) => (d(), c("div", {
			class: e(ae.value),
			onClick: x($, ["prevent"])
		}, [
			s("input", {
				id: o(B),
				ref_key: "input",
				ref: Y,
				class: e(o(z).e("input")),
				type: "checkbox",
				role: "switch",
				"aria-checked": Z.value,
				"aria-disabled": o(V),
				"aria-label": a.ariaLabel,
				name: a.name,
				"true-value": a.activeValue,
				"false-value": a.inactiveValue,
				disabled: o(V),
				tabindex: a.tabindex,
				onChange: Q,
				onKeydown: ne($, ["enter"])
			}, null, 42, U),
			!a.inlinePrompt && (a.inactiveIcon || a.inactiveText || t.$slots.inactive) ? (d(), c("span", {
				key: 0,
				class: e(oe.value)
			}, [y(t.$slots, "inactive", {}, () => [a.inactiveIcon ? (d(), g(o(N), { key: 0 }, {
				default: p(() => [(d(), g(_(a.inactiveIcon)))]),
				_: 1
			})) : b("v-if", !0), !a.inactiveIcon && a.inactiveText ? (d(), c("span", {
				key: 1,
				"aria-hidden": Z.value
			}, m(a.inactiveText), 9, W)) : b("v-if", !0)])], 2)) : b("v-if", !0),
			s("span", {
				class: e(o(z).e("core")),
				style: f(ce.value)
			}, [a.inlinePrompt ? (d(), c("div", {
				key: 0,
				class: e(o(z).e("inner"))
			}, [Z.value ? (d(), c("div", {
				key: 1,
				class: e(o(z).e("inner-wrapper"))
			}, [y(t.$slots, "active", {}, () => [a.activeIcon ? (d(), g(o(N), { key: 0 }, {
				default: p(() => [(d(), g(_(a.activeIcon)))]),
				_: 1
			})) : b("v-if", !0), !a.activeIcon && a.activeText ? (d(), c("span", K, m(a.activeText), 1)) : b("v-if", !0)])], 2)) : (d(), c("div", {
				key: 0,
				class: e(o(z).e("inner-wrapper"))
			}, [y(t.$slots, "inactive", {}, () => [a.inactiveIcon ? (d(), g(o(N), { key: 0 }, {
				default: p(() => [(d(), g(_(a.inactiveIcon)))]),
				_: 1
			})) : b("v-if", !0), !a.inactiveIcon && a.inactiveText ? (d(), c("span", G, m(a.inactiveText), 1)) : b("v-if", !0)])], 2))], 2)) : b("v-if", !0), s("div", { class: e(o(z).e("action")) }, [a.loading ? (d(), g(o(N), {
				key: 0,
				class: e(o(z).is("loading"))
			}, {
				default: p(() => [n(o(D))]),
				_: 1
			}, 8, ["class"])) : Z.value ? y(t.$slots, "active-action", { key: 1 }, () => [a.activeActionIcon ? (d(), g(o(N), { key: 0 }, {
				default: p(() => [(d(), g(_(a.activeActionIcon)))]),
				_: 1
			})) : b("v-if", !0)]) : Z.value ? b("v-if", !0) : y(t.$slots, "inactive-action", { key: 2 }, () => [a.inactiveActionIcon ? (d(), g(o(N), { key: 0 }, {
				default: p(() => [(d(), g(_(a.inactiveActionIcon)))]),
				_: 1
			})) : b("v-if", !0)])], 2)], 6),
			!a.inlinePrompt && (a.activeIcon || a.activeText || t.$slots.active) ? (d(), c("span", {
				key: 1,
				class: e(se.value)
			}, [y(t.$slots, "active", {}, () => [a.activeIcon ? (d(), g(o(N), { key: 0 }, {
				default: p(() => [(d(), g(_(a.activeIcon)))]),
				_: 1
			})) : b("v-if", !0), !a.activeIcon && a.activeText ? (d(), c("span", {
				key: 1,
				"aria-hidden": !Z.value
			}, m(a.activeText), 9, q)) : b("v-if", !0)])], 2)) : b("v-if", !0)
		], 2));
	}
}));
//#endregion
export { H as n, V as r, Y as t };

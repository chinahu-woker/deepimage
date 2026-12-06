import { $n as e, E as t, On as n, Rn as r, b as i, et as a, g as o, k as s, mt as c, qt as l, rr as u, v as d, vn as f, xt as p, y as m } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { N as h } from "./css-CoqusTRR.js";
import { G as g, K as _, dt as v, ft as y, rt as b, tt as x, wt as S } from "./css-CUtb0eh_.js";
import { t as C } from "./pick-CwQuV76X.js";
import { t as w } from "./omit-DJv1WCF9.js";
import { E as T, L as E, c as D, d as O, l as k, s as A, t as j, u as M } from "./css-CodO6Lu6.js";
import { a as N } from "./icon-vPhpJWBP.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/dropdown/src/dropdown.mjs
var P = v({
	trigger: {
		...D.trigger,
		type: y([String, Array])
	},
	triggerKeys: {
		type: y(Array),
		default: () => [
			h.enter,
			h.numpadEnter,
			h.space,
			h.down
		]
	},
	virtualTriggering: D.virtualTriggering,
	virtualRef: D.virtualRef,
	effect: {
		...M.effect,
		default: "light"
	},
	type: { type: y(String) },
	placement: {
		type: y(String),
		default: "bottom"
	},
	popperOptions: {
		type: y(Object),
		default: () => ({})
	},
	id: String,
	size: {
		type: String,
		default: ""
	},
	splitButton: Boolean,
	hideOnClick: {
		type: Boolean,
		default: !0
	},
	loop: {
		type: Boolean,
		default: !0
	},
	showArrow: {
		type: Boolean,
		default: !0
	},
	showTimeout: {
		type: Number,
		default: 150
	},
	hideTimeout: {
		type: Number,
		default: 150
	},
	tabindex: {
		type: y([Number, String]),
		default: 0
	},
	maxHeight: {
		type: y([Number, String]),
		default: ""
	},
	popperClass: M.popperClass,
	popperStyle: M.popperStyle,
	disabled: Boolean,
	role: {
		type: String,
		values: E,
		default: "menu"
	},
	buttonProps: { type: y(Object) },
	teleported: M.teleported,
	appendTo: M.appendTo,
	persistent: {
		type: Boolean,
		default: !0
	}
}), F = v({
	command: {
		type: [
			Object,
			String,
			Number
		],
		default: () => ({})
	},
	disabled: Boolean,
	divided: Boolean,
	textValue: String,
	icon: { type: N }
}), I = v({ onKeydown: { type: y(Function) } }), L = [
	h.down,
	h.pageDown,
	h.home
], R = [
	h.up,
	h.pageUp,
	h.end
], z = [...L, ...R], B = v({
	...w(A, [
		"ariaLabel",
		"gpuAcceleration",
		"rawContent"
	]),
	placement: P.placement,
	tabindex: P.tabindex,
	effect: {
		...A.effect,
		default: "light"
	},
	title: String,
	width: {
		type: [String, Number],
		default: 150
	},
	offset: {
		...A.offset,
		default: void 0
	},
	persistent: {
		...A.persistent,
		default: !0
	}
}), V = {
	"update:visible": (e) => S(e),
	"before-enter": () => !0,
	"before-leave": () => !0,
	"after-enter": () => !0,
	"after-leave": () => !0
}, H = {
	...w(O, ["gpuAcceleration"]),
	...k,
	...T,
	title: void 0,
	tabindex: 0,
	effect: "light",
	width: 150,
	offset: void 0,
	showArrow: !0,
	persistent: !0
}, U = /* @__PURE__ */ s({
	name: "ElPopover",
	__name: "popover",
	props: B,
	emits: V,
	setup(s, { expose: h, emit: g }) {
		let _ = s, v = g, y = o(() => {
			let e = j.props;
			return C(_, r(e) ? e : Object.keys(e));
		}), S = x("popover"), w = f(), T = o(() => n(w)?.popperRef), E = o(() => [{ width: b(_.width) }, _.popperStyle]), D = o(() => [
			S.b(),
			_.popperClass,
			{ [S.m("plain")]: !!_.content }
		]), O = o(() => _.transition === `${S.namespace.value}-fade-in-linear`), k = () => {
			w.value?.hide();
		}, A = () => {
			v("before-enter");
		}, M = () => {
			v("before-leave");
		}, N = () => {
			v("after-enter");
		}, P = () => {
			v("update:visible", !1), v("after-leave");
		};
		return h({
			popperRef: T,
			hide: k
		}), (r, o) => (c(), d(n(j), a({
			ref_key: "tooltipRef",
			ref: w
		}, y.value, {
			"aria-label": s.title,
			"popper-class": D.value,
			"popper-style": E.value,
			"gpu-acceleration": O.value,
			onBeforeShow: A,
			onBeforeHide: M,
			onShow: N,
			onHide: P
		}), {
			content: l(() => [s.title ? (c(), i("div", {
				key: 0,
				class: e(n(S).e("title")),
				role: "title"
			}, u(s.title), 3)) : m("v-if", !0), p(r.$slots, "default", { hide: k }, () => [t(u(s.content), 1)])]),
			default: l(() => [r.$slots.reference ? p(r.$slots, "reference", { key: 0 }) : m("v-if", !0)]),
			_: 3
		}, 16, [
			"aria-label",
			"popper-class",
			"popper-style",
			"gpu-acceleration"
		]));
	}
}), W = (e, t) => {
	let n = (t.arg || t.value)?.popperRef;
	n && (n.triggerRef = e);
}, G = _({
	mounted(e, t) {
		W(e, t);
	},
	updated(e, t) {
		W(e, t);
	}
}, "popover"), K = g(U, { directive: G });
//#endregion
export { H as a, R as c, P as d, B as i, F as l, G as n, L as o, V as r, z as s, K as t, I as u };

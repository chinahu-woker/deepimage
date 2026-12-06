import { $n as e, B as t, D as n, E as r, Jn as i, On as a, Rn as o, Ut as s, Z as c, _ as l, et as u, g as d, h as f, k as p, mt as m, nr as h, qt as g, r as _, rr as v, v as y, vn as b, wt as x, xt as S, y as C } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { Dt as w, Ft as T, G as E, dt as D, ft as O, j as k, rt as A, t as j, tt as M } from "./css-CUtb0eh_.js";
import { c as N, t as P } from "./css-CFMUdYTC.js";
import { a as F } from "./use-locale-QHB8SuIo.js";
import { c as I, t as L, u as R } from "./css-CodO6Lu6.js";
import { a as z, i as B } from "./vnode-6JppdobP.js";
import { a as V } from "./icon-vPhpJWBP.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/popconfirm/src/popconfirm.mjs
var H = D({
	title: String,
	confirmButtonText: String,
	cancelButtonText: String,
	confirmButtonType: {
		type: String,
		values: N,
		default: "primary"
	},
	cancelButtonType: {
		type: String,
		values: N,
		default: "text"
	},
	icon: {
		type: V,
		default: () => k
	},
	iconColor: {
		type: String,
		default: "#f90"
	},
	hideIcon: Boolean,
	hideAfter: {
		type: Number,
		default: 200
	},
	effect: {
		...R.effect,
		default: "light"
	},
	teleported: R.teleported,
	persistent: R.persistent,
	width: {
		type: [String, Number],
		default: 150
	},
	virtualTriggering: I.virtualTriggering,
	virtualRef: I.virtualRef
}), U = {
	confirm: (e) => e instanceof MouseEvent,
	cancel: (e) => e instanceof MouseEvent
}, W = E(/* @__PURE__ */ p({
	name: "ElPopconfirm",
	__name: "popconfirm",
	props: H,
	emits: U,
	setup(t, { expose: i, emit: o }) {
		let s = t, c = o, { t: f } = F(), p = M("popconfirm"), _ = b(), w = b(), T = d(() => a(_)?.popperRef), E = () => {
			w.value?.focus?.();
		}, D = () => {
			_.value?.onClose?.();
		}, O = d(() => ({ width: A(s.width) })), k = (e) => {
			c("confirm", e), D();
		}, N = (e) => {
			c("cancel", e), D();
		}, I = d(() => s.confirmButtonText || f("el.popconfirm.confirmButtonText")), R = d(() => s.cancelButtonText || f("el.popconfirm.cancelButtonText"));
		return i({
			popperRef: T,
			hide: D
		}), (i, o) => (m(), y(a(L), u({
			ref_key: "tooltipRef",
			ref: _,
			trigger: "click",
			effect: t.effect
		}, i.$attrs, {
			"virtual-triggering": t.virtualTriggering,
			"virtual-ref": t.virtualRef,
			"popper-class": `${a(p).namespace.value}-popover`,
			"popper-style": O.value,
			teleported: t.teleported,
			"fallback-placements": [
				"bottom",
				"top",
				"right",
				"left"
			],
			"hide-after": t.hideAfter,
			persistent: t.persistent,
			loop: "",
			onShow: E
		}), {
			content: g(() => [l("div", {
				ref_key: "rootRef",
				ref: w,
				tabindex: "-1",
				class: e(a(p).b())
			}, [l("div", { class: e(a(p).e("main")) }, [!t.hideIcon && t.icon ? (m(), y(a(j), {
				key: 0,
				class: e(a(p).e("icon")),
				style: h({ color: t.iconColor })
			}, {
				default: g(() => [(m(), y(x(t.icon)))]),
				_: 1
			}, 8, ["class", "style"])) : C("v-if", !0), r(" " + v(t.title), 1)], 2), l("div", { class: e(a(p).e("action")) }, [S(i.$slots, "actions", {
				confirm: k,
				cancel: N
			}, () => [n(a(P), {
				size: "small",
				type: t.cancelButtonType === "text" ? "" : t.cancelButtonType,
				text: t.cancelButtonType === "text",
				onClick: N
			}, {
				default: g(() => [r(v(R.value), 1)]),
				_: 1
			}, 8, ["type", "text"]), n(a(P), {
				size: "small",
				type: t.confirmButtonType === "text" ? "" : t.confirmButtonType,
				text: t.confirmButtonType === "text",
				onClick: k
			}, {
				default: g(() => [r(v(I.value), 1)]),
				_: 1
			}, 8, ["type", "text"])])], 2)], 2)]),
			default: g(() => [i.$slots.reference ? S(i.$slots, "reference", { key: 0 }) : C("v-if", !0)]),
			_: 3
		}, 16, [
			"effect",
			"virtual-triggering",
			"virtual-ref",
			"popper-class",
			"popper-style",
			"teleported",
			"hide-after",
			"persistent"
		]));
	}
})), G = D({ prefixCls: { type: String } }), K = p({
	name: "ElSpaceItem",
	props: G,
	setup(e, { slots: n }) {
		let r = M("space"), i = d(() => `${e.prefixCls || r.b()}__item`);
		return () => t("div", { class: i.value }, S(n, "default"));
	}
}), q = {
	small: 8,
	default: 12,
	large: 16
};
function J(e) {
	let t = M("space"), n = d(() => [
		t.b(),
		t.m(e.direction),
		e.class
	]), r = b(0), i = b(0), a = d(() => [
		e.wrap || e.fill ? { flexWrap: "wrap" } : {},
		{ alignItems: e.alignment },
		{
			rowGap: `${i.value}px`,
			columnGap: `${r.value}px`
		},
		e.style
	]), c = d(() => e.fill ? {
		flexGrow: 1,
		minWidth: `${e.fillRatio}%`
	} : {});
	return s(() => {
		let { size: t = "small", wrap: n, direction: a, fill: s } = e;
		if (o(t)) {
			let [e = 0, n = 0] = t;
			r.value = e, i.value = n;
		} else {
			let e;
			e = w(t) ? t : q[t || "small"] || q.small, (n || s) && a === "horizontal" ? r.value = i.value = e : a === "horizontal" ? (r.value = e, i.value = 0) : (i.value = e, r.value = 0);
		}
	}), {
		classes: n,
		containerStyle: a,
		itemStyle: c
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/space/src/space.mjs
var Y = D({
	direction: {
		type: String,
		values: ["horizontal", "vertical"],
		default: "horizontal"
	},
	class: {
		type: O([
			String,
			Object,
			Array,
			Boolean
		]),
		default: ""
	},
	style: {
		type: O([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	alignment: {
		type: O(String),
		default: "center"
	},
	prefixCls: { type: String },
	spacer: {
		type: O([
			Object,
			String,
			Number,
			Array
		]),
		default: null,
		validator: (e) => c(e) || w(e) || i(e)
	},
	wrap: Boolean,
	fill: Boolean,
	fillRatio: {
		type: Number,
		default: 100
	},
	size: {
		type: [
			String,
			Array,
			Number
		],
		values: T,
		validator: (e) => w(e) || o(e) && e.length === 2 && e.every(w)
	}
}), X = p({
	name: "ElSpace",
	props: Y,
	setup(e, { slots: t }) {
		let { classes: i, containerStyle: a, itemStyle: s } = J(e);
		function l(t, r = "", i = []) {
			let { prefixCls: a } = e;
			return t.forEach((e, t) => {
				B(e) ? o(e.children) && e.children.forEach((e, t) => {
					B(e) && o(e.children) ? l(e.children, `${r + t}-`, i) : c(e) && e?.type === _ ? i.push(e) : i.push(n(K, {
						style: s.value,
						prefixCls: a,
						key: `nested-${r + t}`
					}, { default: () => [e] }, 12, ["style", "prefixCls"]));
				}) : z(e) && i.push(n(K, {
					style: s.value,
					prefixCls: a,
					key: `LoopKey${r + t}`
				}, { default: () => [e] }, 12, ["style", "prefixCls"]));
			}), i;
		}
		return () => {
			let { spacer: u, direction: d } = e, p = S(t, "default", { key: 0 }, () => []);
			if ((p.children ?? []).length === 0) return null;
			if (o(p.children)) {
				let e = l(p.children);
				if (u) {
					let t = e.length - 1;
					e = e.reduce((e, i, a) => {
						let o = [...e, i];
						return a !== t && o.push(n("span", {
							style: [s.value, d === "vertical" ? "width: 100%" : null],
							key: a
						}, [c(u) ? f(u) : r(u, 1)], 4)), o;
					}, []);
				}
				return n("div", {
					class: i.value,
					style: a.value
				}, e, 6);
			}
			return p.children;
		};
	}
}), Z = E(X);
//#endregion
export { W as a, G as i, Y as n, U as o, J as r, H as s, Z as t };

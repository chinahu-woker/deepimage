import { $n as e, An as t, B as n, Bn as r, D as i, E as a, Hn as o, Ht as s, J as c, Jn as l, L as u, Lt as d, Nt as f, On as p, Pn as m, Rn as h, St as g, Yt as _, _ as v, _n as y, b, bt as x, ct as S, et as C, fn as w, g as T, gn as E, gt as D, in as ee, it as O, jt as k, k as A, mt as j, nr as M, o as N, pt as te, qt as P, rr as ne, tr as re, tt as ie, u as ae, v as F, vn as I, w as oe, wn as L, wt as se, xn as ce, xt as R, y as z, z as le } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as ue, t as de, w as B } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { A as fe, D as V, E as H, N as U, g as W, k as pe, w as me } from "./css-CoqusTRR.js";
import { At as he, Dt as ge, G, J as K, M as _e, Mt as ve, N as ye, Nt as be, Ot as xe, P as Se, S as Ce, T as we, Tt as Te, U as Ee, W as De, _ as Oe, a as ke, ct as Ae, dt as q, ft as J, ht as je, i as Me, kt as Y, l as Ne, nt as Pe, ot as Fe, r as Ie, rt as Le, t as X, tt as Z, wt as Re } from "./css-CUtb0eh_.js";
import { S as ze, n as Be, o as Ve } from "./dist-CViz-tab.js";
import { f as Q, p as He } from "./dist-uNppaOZK.js";
import { v as Ue } from "./get-ChBXIpRl.js";
import { D as We, I as Ge, P as Ke, w as qe } from "./css-Db6J0MvD.js";
import { d as Je, t as Ye } from "./checkbox-BqPWZ3qi.js";
import { u as Xe } from "./css-Bn5Ipzhv.js";
import { l as Ze, t as Qe, u as $ } from "./css-CFMUdYTC.js";
import { a as $e } from "./use-locale-QHB8SuIo.js";
import { k as et, t as tt } from "./css-CodO6Lu6.js";
import { o as nt, r as rt } from "./use-form-common-props-E4JlmLGb.js";
import { o as it } from "./use-form-item-DKCwLwtX.js";
import { a as at } from "./icon-vPhpJWBP.js";
import { n as ot } from "./dialog-z2-XCXnh.js";
import { d as st, l as ct, u as lt } from "./popover-BDMlqW9m.js";
import { t as ut } from "./text-BxEyDY5s.js";
import { t as dt } from "./createVueComponent-DJrZFZ0M.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/throttle.js
var ft = "Expected a function";
function pt(e, t, n) {
	var r = !0, i = !0;
	if (typeof e != "function") throw TypeError(ft);
	return Ue(n) && (r = "leading" in n ? !!n.leading : r, i = "trailing" in n ? !!n.trailing : i), Je(e, t, {
		leading: r,
		maxWait: t,
		trailing: i
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/collapse-transition/index.mjs
var mt = G(/* @__PURE__ */ A({
	name: "ElCollapseTransition",
	__name: "collapse-transition",
	setup(e) {
		let t = Z("collapse-transition"), n = (e) => {
			e.style.maxHeight = "", e.style.overflow = e.dataset.oldOverflow, e.style.paddingTop = e.dataset.oldPaddingTop, e.style.paddingBottom = e.dataset.oldPaddingBottom;
		}, r = {
			beforeEnter(e) {
				e.dataset ||= {}, e.dataset.oldPaddingTop = e.style.paddingTop, e.dataset.oldPaddingBottom = e.style.paddingBottom, e.style.height && (e.dataset.elExistsHeight = e.style.height), e.style.maxHeight = 0, e.style.paddingTop = 0, e.style.paddingBottom = 0;
			},
			enter(e) {
				requestAnimationFrame(() => {
					e.dataset.oldOverflow = e.style.overflow, e.dataset.elExistsHeight ? e.style.maxHeight = e.dataset.elExistsHeight : e.scrollHeight === 0 ? e.style.maxHeight = 0 : e.style.maxHeight = `${e.scrollHeight}px`, e.style.paddingTop = e.dataset.oldPaddingTop, e.style.paddingBottom = e.dataset.oldPaddingBottom, e.style.overflow = "hidden";
				});
			},
			afterEnter(e) {
				e.style.maxHeight = "", e.style.overflow = e.dataset.oldOverflow;
			},
			enterCancelled(e) {
				n(e);
			},
			beforeLeave(e) {
				e.dataset ||= {}, e.dataset.oldPaddingTop = e.style.paddingTop, e.dataset.oldPaddingBottom = e.style.paddingBottom, e.dataset.oldOverflow = e.style.overflow, e.style.maxHeight = `${e.scrollHeight}px`, e.style.overflow = "hidden";
			},
			leave(e) {
				e.scrollHeight !== 0 && (e.style.maxHeight = 0, e.style.paddingTop = 0, e.style.paddingBottom = 0);
			},
			afterLeave(e) {
				n(e);
			},
			leaveCancelled(e) {
				n(e);
			}
		};
		return (e, n) => (j(), F(de, C({ name: p(t).b() }, k(r)), {
			default: P(() => [R(e.$slots, "default")]),
			_: 3
		}, 16, ["name"]));
	}
})), ht = /* @__PURE__ */ A({
	name: "ElContainer",
	__name: "container",
	props: { direction: {
		type: String,
		required: !1
	} },
	setup(t) {
		let n = t, r = d(), i = Z("container"), a = T(() => n.direction === "vertical" ? !0 : n.direction === "horizontal" ? !1 : r && r.default ? r.default().some((e) => {
			let t = e.type.name;
			return t === "ElHeader" || t === "ElFooter";
		}) : !1);
		return (t, n) => (j(), b("section", { class: e([p(i).b(), p(i).is("vertical", a.value)]) }, [R(t.$slots, "default")], 2));
	}
}), gt = /* @__PURE__ */ A({
	name: "ElAside",
	__name: "aside",
	props: { width: {
		type: [String, null],
		required: !1,
		default: null
	} },
	setup(t) {
		let n = t, r = Z("aside"), i = T(() => n.width ? r.cssVarBlock({ width: n.width }) : {});
		return (t, n) => (j(), b("aside", {
			class: e(p(r).b()),
			style: M(i.value)
		}, [R(t.$slots, "default")], 6));
	}
}), _t = /* @__PURE__ */ A({
	name: "ElFooter",
	__name: "footer",
	props: { height: {
		type: [String, null],
		required: !1,
		default: null
	} },
	setup(t) {
		let n = t, r = Z("footer"), i = T(() => n.height ? r.cssVarBlock({ height: n.height }) : {});
		return (t, n) => (j(), b("footer", {
			class: e(p(r).b()),
			style: M(i.value)
		}, [R(t.$slots, "default")], 6));
	}
}), vt = /* @__PURE__ */ A({
	name: "ElHeader",
	__name: "header",
	props: { height: {
		type: [String, null],
		required: !1,
		default: null
	} },
	setup(t) {
		let n = t, r = Z("header"), i = T(() => n.height ? r.cssVarBlock({ height: n.height }) : {});
		return (t, n) => (j(), b("header", {
			class: e(p(r).b()),
			style: M(i.value)
		}, [R(t.$slots, "default")], 6));
	}
}), yt = /* @__PURE__ */ A({
	name: "ElMain",
	__name: "main",
	setup(t) {
		let n = Z("main");
		return (t, r) => (j(), b("main", { class: e(p(n).b()) }, [R(t.$slots, "default")], 2));
	}
}), bt = G(ht, {
	Aside: gt,
	Footer: _t,
	Header: vt,
	Main: yt
}), xt = K(gt), St = K(_t), Ct = K(vt), wt = K(yt), Tt = Symbol("elDropdown"), Et = "elDropdown", Dt = A({ inheritAttrs: !1 });
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/collection/src/collection2.mjs
function Ot(e, t, n, r, i, a) {
	return R(e.$slots, "default");
}
var kt = /* @__PURE__ */ $(Dt, [["render", Ot]]), At = A({
	name: "ElCollectionItem",
	inheritAttrs: !1
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/collection/src/collection-item.mjs
function jt(e, t, n, r, i, a) {
	return R(e.$slots, "default");
}
var Mt = /* @__PURE__ */ $(At, [["render", jt]]), Nt = "data-el-collection-item", Pt = (e) => {
	let t = `El${e}Collection`, n = `${t}Item`, r = Symbol(t), i = Symbol(n);
	return {
		COLLECTION_INJECTION_KEY: r,
		COLLECTION_ITEM_INJECTION_KEY: i,
		ElCollection: Object.assign({}, kt, {
			name: t,
			setup() {
				let e = I(), t = /* @__PURE__ */ new Map();
				D(r, {
					itemMap: t,
					getItems: (() => {
						let n = p(e);
						if (!n) return [];
						let r = Array.from(n.querySelectorAll(`[${Nt}]`));
						return [...t.values()].sort((e, t) => r.indexOf(e.ref) - r.indexOf(t.ref));
					}),
					collectionRef: e
				});
			}
		}),
		ElCollectionItem: Object.assign({}, Mt, {
			name: n,
			setup(e, { attrs: t }) {
				let n = I(), a = c(r, void 0);
				D(i, { collectionItemRef: n }), S(() => {
					let e = p(n);
					e && a.itemMap.set(e, {
						ref: e,
						...t
					});
				}), O(() => {
					let e = p(n);
					a.itemMap.delete(e);
				});
			}
		})
	};
}, Ft = q({
	style: {
		type: J([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	currentTabId: { type: J(String) },
	defaultCurrentTabId: String,
	loop: Boolean,
	dir: {
		type: String,
		values: ["ltr", "rtl"],
		default: "ltr"
	},
	orientation: { type: J(String) },
	onBlur: Function,
	onFocus: Function,
	onMousedown: Function
}), { ElCollection: It, ElCollectionItem: Lt, COLLECTION_INJECTION_KEY: Rt, COLLECTION_ITEM_INJECTION_KEY: zt } = Pt("RovingFocusGroup"), Bt = Symbol("elRovingFocusGroup"), Vt = Symbol("elRovingFocusGroupItem"), Ht = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
}, Ut = (e, t) => {
	if (t !== "rtl") return e;
	switch (e) {
		case U.right: return U.left;
		case U.left: return U.right;
		default: return e;
	}
}, Wt = (e, t, n) => {
	let r = Ut(V(e), n);
	if (!(t === "vertical" && [U.left, U.right].includes(r)) && !(t === "horizontal" && [U.up, U.down].includes(r))) return Ht[r];
}, Gt = (e, t) => e.map((n, r) => e[(r + t) % e.length]), Kt = (e) => {
	let { activeElement: t } = document;
	for (let n of e) if (n === t || (n.focus(), t !== document.activeElement)) return;
}, qt = "currentTabIdChange", Jt = "rovingFocusGroup.entryFocus", Yt = {
	bubbles: !1,
	cancelable: !0
}, Xt = A({
	name: "ElRovingFocusGroupImpl",
	inheritAttrs: !1,
	props: Ft,
	emits: [qt, "entryFocus"],
	setup(e, { emit: t }) {
		let n = I((e.currentTabId || e.defaultCurrentTabId) ?? null), r = I(!1), i = I(!1), a = I(), { getItems: o } = c(Rt, void 0), l = T(() => [{ outline: "none" }, e.style]), u = (e) => {
			t(qt, e);
		}, d = () => {
			r.value = !0;
		}, f = H((t) => {
			e.onMousedown?.(t);
		}, () => {
			i.value = !0;
		}), m = H((t) => {
			e.onFocus?.(t);
		}, (e) => {
			let t = !p(i), { target: a, currentTarget: s } = e;
			if (a === s && t && !p(r)) {
				let e = new Event(Jt, Yt);
				if (s?.dispatchEvent(e), !e.defaultPrevented) {
					let e = o().filter((e) => e.focusable);
					Kt([
						e.find((e) => e.active),
						e.find((e) => e.id === p(n)),
						...e
					].filter(Boolean).map((e) => e.ref));
				}
			}
			i.value = !1;
		}), h = H((t) => {
			e.onBlur?.(t);
		}, () => {
			r.value = !1;
		});
		D(Bt, {
			currentTabbedId: y(n),
			loop: L(e, "loop"),
			tabIndex: T(() => p(r) ? -1 : 0),
			rovingFocusGroupRef: a,
			rovingFocusGroupRootStyle: l,
			orientation: L(e, "orientation"),
			dir: L(e, "dir"),
			onItemFocus: u,
			onItemShiftTab: d,
			onBlur: h,
			onFocus: m,
			onMousedown: f,
			onKeydown: (t) => {
				let n = Wt(t);
				if (n) {
					t.preventDefault();
					let r = o().filter((e) => e.focusable).map((e) => e.ref);
					switch (n) {
						case "last":
							r.reverse();
							break;
						case "prev":
						case "next": {
							n === "prev" && r.reverse();
							let i = r.indexOf(t.currentTarget);
							r = e.loop ? Gt(r, i + 1) : r.slice(i + 1);
							break;
						}
					}
					ie(() => {
						Kt(r);
					});
				}
			}
		}), s(() => e.currentTabId, (e) => {
			n.value = e ?? null;
		}), Q(a, Jt, (...e) => {
			t("entryFocus", ...e);
		});
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/roving-focus-group/src/roving-focus-group-impl.mjs
function Zt(e, t, n, r, i, a) {
	return R(e.$slots, "default");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/roving-focus-group/src/roving-focus-group.vue_vue_type_script_lang.mjs
var Qt = A({
	name: "ElRovingFocusGroup",
	components: {
		ElFocusGroupCollection: It,
		ElRovingFocusGroupImpl: /* @__PURE__ */ $(Xt, [["render", Zt]])
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/roving-focus-group/src/roving-focus-group2.mjs
function $t(e, t, n, r, a, o) {
	let s = g("el-roving-focus-group-impl"), c = g("el-focus-group-collection");
	return j(), F(c, null, {
		default: P(() => [i(s, re(le(e.$attrs)), {
			default: P(() => [R(e.$slots, "default")]),
			_: 3
		}, 16)]),
		_: 3
	});
}
var en = /* @__PURE__ */ $(Qt, [["render", $t]]), tn = A({
	components: { ElRovingFocusCollectionItem: Lt },
	props: {
		focusable: {
			type: Boolean,
			default: !0
		},
		active: Boolean
	},
	emits: [
		"mousedown",
		"focus",
		"keydown"
	],
	setup(e, { emit: t }) {
		let { currentTabbedId: n, onItemFocus: r, onItemShiftTab: i, onKeydown: a } = c(Bt, void 0), o = it(), s = I(), l = H((e) => {
			t("mousedown", e);
		}, (t) => {
			e.focusable ? r(p(o)) : t.preventDefault();
		}), u = H((e) => {
			t("focus", e);
		}, () => {
			r(p(o));
		}), d = H((e) => {
			t("keydown", e);
		}, (e) => {
			let { shiftKey: t, target: n, currentTarget: r } = e;
			if (V(e) === U.tab && t) {
				i();
				return;
			}
			n === r && a(e);
		}), f = T(() => n.value === p(o));
		return D(Vt, {
			rovingFocusGroupItemRef: s,
			tabIndex: T(() => p(f) ? 0 : -1),
			handleMousedown: l,
			handleFocus: u,
			handleKeydown: d
		}), {
			id: o,
			handleKeydown: d,
			handleFocus: u,
			handleMousedown: l
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/roving-focus-group/src/roving-focus-item.mjs
function nn(e, t, n, r, i, a) {
	let o = g("el-roving-focus-collection-item");
	return j(), F(o, {
		id: e.id,
		focusable: e.focusable,
		active: e.active
	}, {
		default: P(() => [R(e.$slots, "default")]),
		_: 3
	}, 8, [
		"id",
		"focusable",
		"active"
	]);
}
var rn = /* @__PURE__ */ $(tn, [["render", nn]]), an = en, { ButtonGroup: on } = Qe, sn = A({
	name: "ElDropdown",
	components: {
		ElButton: Qe,
		ElButtonGroup: on,
		ElScrollbar: Xe,
		ElTooltip: tt,
		ElRovingFocusGroup: an,
		ElOnlyChild: et,
		ElIcon: X,
		ArrowDown: Ie
	},
	props: st,
	emits: [
		"visible-change",
		"click",
		"command"
	],
	setup(e, { emit: t }) {
		let n = u(), r = Z("dropdown"), { t: i } = $e(), a = I(), o = I(), s = I(), c = I(), l = I(null), d = I(null), f = I(!1), m = T(() => ({ maxHeight: Le(e.maxHeight) })), h = T(() => [r.m(S.value)]), g = T(() => Ge(e.trigger)), _ = it().value, v = T(() => e.id || _);
		function y() {
			s.value?.onClose(void 0, 0);
		}
		function b() {
			s.value?.onClose();
		}
		function x() {
			s.value?.onOpen();
		}
		let S = rt();
		function C(...e) {
			t("command", ...e);
		}
		function w() {}
		function E() {
			let e = p(c);
			g.value.includes("hover") && e?.focus({ preventScroll: !0 }), d.value = null;
		}
		function ee(e) {
			d.value = e;
		}
		function O() {
			t("visible-change", !0);
		}
		function k(e) {
			f.value = e?.type === "keydown", c.value?.focus();
		}
		function A() {
			t("visible-change", !1);
		}
		return D(Tt, {
			contentRef: c,
			role: T(() => e.role),
			triggerId: v,
			isUsingKeyboard: f,
			onItemEnter: w,
			onItemLeave: E,
			handleClose: b
		}), D(Et, {
			instance: n,
			dropdownSize: S,
			handleClick: y,
			commandHandler: C,
			trigger: L(e, "trigger"),
			hideOnClick: L(e, "hideOnClick")
		}), {
			t: i,
			ns: r,
			scrollbar: l,
			wrapStyle: m,
			dropdownTriggerKls: h,
			dropdownSize: S,
			triggerId: v,
			currentTabId: d,
			handleCurrentTabIdChange: ee,
			handlerMainButtonClick: (e) => {
				t("click", e);
			},
			handleClose: b,
			handleOpen: x,
			handleBeforeShowTooltip: O,
			handleShowTooltip: k,
			handleBeforeHideTooltip: A,
			popperRef: s,
			contentRef: c,
			triggeringElementRef: a,
			referenceElementRef: o
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/dropdown/src/dropdown2.mjs
function cn(t, n, r, a, o, s) {
	let c = g("el-roving-focus-group"), l = g("el-scrollbar"), u = g("el-only-child"), d = g("el-tooltip"), f = g("el-button"), p = g("arrow-down"), m = g("el-icon"), h = g("el-button-group");
	return j(), b("div", { class: e([t.ns.b(), t.ns.is("disabled", t.disabled)]) }, [i(d, {
		ref: "popperRef",
		role: t.role,
		effect: t.effect,
		"fallback-placements": ["bottom", "top"],
		"popper-options": t.popperOptions,
		"gpu-acceleration": !1,
		placement: t.placement,
		"popper-class": [t.ns.e("popper"), t.popperClass],
		"popper-style": t.popperStyle,
		trigger: t.trigger,
		"trigger-keys": t.triggerKeys,
		"trigger-target-el": t.contentRef,
		"show-arrow": t.showArrow,
		"show-after": t.trigger === "hover" ? t.showTimeout : 0,
		"hide-after": t.trigger === "hover" ? t.hideTimeout : 0,
		"virtual-ref": t.virtualRef ?? t.triggeringElementRef,
		"virtual-triggering": t.virtualTriggering || t.splitButton,
		disabled: t.disabled,
		transition: `${t.ns.namespace.value}-zoom-in-top`,
		teleported: t.teleported,
		"append-to": t.appendTo,
		pure: "",
		"focus-on-target": "",
		persistent: t.persistent,
		onBeforeShow: t.handleBeforeShowTooltip,
		onShow: t.handleShowTooltip,
		onBeforeHide: t.handleBeforeHideTooltip
	}, oe({
		content: P(() => [i(l, {
			ref: "scrollbar",
			"wrap-style": t.wrapStyle,
			tag: "div",
			"view-class": t.ns.e("list")
		}, {
			default: P(() => [i(c, {
				loop: t.loop,
				"current-tab-id": t.currentTabId,
				orientation: "horizontal",
				onCurrentTabIdChange: t.handleCurrentTabIdChange
			}, {
				default: P(() => [R(t.$slots, "dropdown")]),
				_: 3
			}, 8, [
				"loop",
				"current-tab-id",
				"onCurrentTabIdChange"
			])]),
			_: 3
		}, 8, ["wrap-style", "view-class"])]),
		_: 2
	}, [t.splitButton ? void 0 : {
		name: "default",
		fn: P(() => [i(u, {
			id: t.triggerId,
			ref: "triggeringElementRef",
			role: "button",
			tabindex: t.tabindex
		}, {
			default: P(() => [R(t.$slots, "default")]),
			_: 3
		}, 8, ["id", "tabindex"])]),
		key: "0"
	}]), 1032, [
		"role",
		"effect",
		"popper-options",
		"placement",
		"popper-class",
		"popper-style",
		"trigger",
		"trigger-keys",
		"trigger-target-el",
		"show-arrow",
		"show-after",
		"hide-after",
		"virtual-ref",
		"virtual-triggering",
		"disabled",
		"transition",
		"teleported",
		"append-to",
		"persistent",
		"onBeforeShow",
		"onShow",
		"onBeforeHide"
	]), t.splitButton ? (j(), F(h, { key: 0 }, {
		default: P(() => [i(f, C({ ref: "referenceElementRef" }, t.buttonProps, {
			size: t.dropdownSize,
			type: t.type,
			disabled: t.disabled,
			tabindex: t.tabindex,
			onClick: t.handlerMainButtonClick
		}), {
			default: P(() => [R(t.$slots, "default")]),
			_: 3
		}, 16, [
			"size",
			"type",
			"disabled",
			"tabindex",
			"onClick"
		]), i(f, C({
			id: t.triggerId,
			ref: "triggeringElementRef"
		}, t.buttonProps, {
			role: "button",
			size: t.dropdownSize,
			type: t.type,
			class: t.ns.e("caret-button"),
			disabled: t.disabled,
			tabindex: t.tabindex,
			"aria-label": t.t("el.dropdown.toggleDropdown")
		}), {
			default: P(() => [i(m, { class: e(t.ns.e("icon")) }, {
				default: P(() => [i(p)]),
				_: 1
			}, 8, ["class"])]),
			_: 1
		}, 16, [
			"id",
			"size",
			"type",
			"class",
			"disabled",
			"tabindex",
			"aria-label"
		])]),
		_: 3
	})) : z("v-if", !0)], 2);
}
var ln = /* @__PURE__ */ $(sn, [["render", cn]]), un = A({
	name: "DropdownItemImpl",
	components: { ElIcon: X },
	props: ct,
	emits: [
		"pointermove",
		"pointerleave",
		"click",
		"clickimpl"
	],
	setup(e, { emit: t }) {
		let n = Z("dropdown"), { role: r } = c(Tt, void 0), { collectionItemRef: i } = c(zt, void 0), { rovingFocusGroupItemRef: a, tabIndex: o, handleFocus: s, handleKeydown: l, handleMousedown: u } = c(Vt, void 0), d = ot(i, a), f = T(() => r.value === "menu" ? "menuitem" : r.value === "navigation" ? "link" : "button"), p = H((e) => {
			let n = V(e);
			if ([
				U.enter,
				U.numpadEnter,
				U.space
			].includes(n)) return e.preventDefault(), e.stopImmediatePropagation(), t("clickimpl", e), !0;
		}, l);
		return {
			ns: n,
			itemRef: d,
			dataset: { [Nt]: "" },
			role: f,
			tabIndex: o,
			handleFocus: s,
			handleKeydown: p,
			handleMousedown: u
		};
	}
}), dn = [
	"aria-disabled",
	"tabindex",
	"role"
];
function fn(t, n, r, i, a, o) {
	let s = g("el-icon");
	return j(), b(N, null, [t.divided ? (j(), b("li", {
		key: 0,
		role: "separator",
		class: e(t.ns.bem("menu", "item", "divided"))
	}, null, 2)) : z("v-if", !0), v("li", C({ ref: t.itemRef }, {
		...t.dataset,
		...t.$attrs
	}, {
		"aria-disabled": t.disabled,
		class: [t.ns.be("menu", "item"), t.ns.is("disabled", t.disabled)],
		tabindex: t.tabIndex,
		role: t.role,
		onClick: n[0] ||= (e) => t.$emit("clickimpl", e),
		onFocus: n[1] ||= (...e) => t.handleFocus && t.handleFocus(...e),
		onKeydown: n[2] ||= B((...e) => t.handleKeydown && t.handleKeydown(...e), ["self"]),
		onMousedown: n[3] ||= (...e) => t.handleMousedown && t.handleMousedown(...e),
		onPointermove: n[4] ||= (e) => t.$emit("pointermove", e),
		onPointerleave: n[5] ||= (e) => t.$emit("pointerleave", e)
	}), [t.icon || t.$slots.icon ? (j(), F(s, { key: 0 }, {
		default: P(() => [R(t.$slots, "icon", {}, () => [(j(), F(se(t.icon)))])]),
		_: 3
	})) : z("v-if", !0), R(t.$slots, "default")], 16, dn)], 64);
}
var pn = /* @__PURE__ */ $(un, [["render", fn]]), mn = () => {
	let e = c(Et, {});
	return {
		elDropdown: e,
		_elDropdownSize: T(() => e?.dropdownSize)
	};
}, hn = A({
	name: "ElDropdownItem",
	components: {
		ElRovingFocusItem: rn,
		ElDropdownItemImpl: pn
	},
	inheritAttrs: !1,
	props: ct,
	emits: [
		"pointermove",
		"pointerleave",
		"click"
	],
	setup(e, { emit: t, attrs: n }) {
		let { elDropdown: r } = mn(), i = u(), { onItemEnter: a, onItemLeave: o } = c(Tt, void 0), s = H((e) => (t("pointermove", e), e.defaultPrevented), pe((t) => {
			if (e.disabled) {
				o(t);
				return;
			}
			let n = t.currentTarget;
			n === document.activeElement || n.contains(document.activeElement) || (a(t), t.defaultPrevented || n?.focus({ preventScroll: !0 }));
		})), l = H((e) => (t("pointerleave", e), e.defaultPrevented), pe(o));
		return {
			handleClick: H((n) => {
				if (!e.disabled) return t("click", n), n.type !== "keydown" && n.defaultPrevented;
			}, (t) => {
				if (e.disabled) {
					t.stopImmediatePropagation();
					return;
				}
				r?.hideOnClick?.value && r.handleClick?.(), r.commandHandler?.(e.command, i, t);
			}),
			handlePointerMove: s,
			handlePointerLeave: l,
			propsAndAttrs: T(() => ({
				...e,
				...n
			}))
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/dropdown/src/dropdown-item.mjs
function gn(e, t, n, r, a, o) {
	let s = g("el-dropdown-item-impl"), c = g("el-roving-focus-item");
	return j(), F(c, { focusable: !e.disabled }, {
		default: P(() => [i(s, C(e.propsAndAttrs, {
			onPointerleave: e.handlePointerLeave,
			onPointermove: e.handlePointerMove,
			onClickimpl: e.handleClick
		}), oe({
			default: P(() => [R(e.$slots, "default")]),
			_: 2
		}, [e.$slots.icon ? {
			name: "icon",
			fn: P(() => [R(e.$slots, "icon")]),
			key: "0"
		} : void 0]), 1040, [
			"onPointerleave",
			"onPointermove",
			"onClickimpl"
		])]),
		_: 3
	}, 8, ["focusable"]);
}
var _n = /* @__PURE__ */ $(hn, [["render", gn]]), vn = A({
	name: "ElDropdownMenu",
	props: lt,
	setup(e) {
		let t = Z("dropdown"), { _elDropdownSize: n } = mn(), r = n.value, { contentRef: i, role: a, triggerId: o, isUsingKeyboard: s, handleClose: l } = c(Tt, void 0), { rovingFocusGroupRef: u, rovingFocusGroupRootStyle: d, onBlur: f, onFocus: p, onKeydown: m, onMousedown: h } = c(Bt, void 0), { collectionRef: g } = c(Rt, void 0), _ = T(() => [t.b("menu"), t.bm("menu", r?.value)]), v = ot(i, u, g), y = H((t) => {
			e.onKeydown?.(t);
		}, (e) => {
			let { currentTarget: t, target: n } = e, r = V(e);
			if (t.contains(n), U.tab === r) return l();
			m(e);
		});
		function b(e) {
			s.value && p(e);
		}
		return {
			size: r,
			rovingFocusGroupRootStyle: d,
			dropdownKls: _,
			role: a,
			triggerId: o,
			dropdownListWrapperRef: v,
			handleKeydown: y,
			onBlur: f,
			handleFocus: b,
			onMousedown: h
		};
	}
}), yn = ["role", "aria-labelledby"];
function bn(t, n, r, i, a, o) {
	return j(), b("ul", {
		ref: t.dropdownListWrapperRef,
		class: e(t.dropdownKls),
		style: M(t.rovingFocusGroupRootStyle),
		tabindex: -1,
		role: t.role,
		"aria-labelledby": t.triggerId,
		onFocusin: n[0] ||= (...e) => t.handleFocus && t.handleFocus(...e),
		onFocusout: n[1] ||= (...e) => t.onBlur && t.onBlur(...e),
		onKeydown: n[2] ||= B((...e) => t.handleKeydown && t.handleKeydown(...e), ["self"]),
		onMousedown: n[3] ||= B((...e) => t.onMousedown && t.onMousedown(...e), ["self"])
	}, [R(t.$slots, "default")], 46, yn);
}
var xn = /* @__PURE__ */ $(vn, [["render", bn]]), Sn = G(ln, {
	DropdownItem: _n,
	DropdownMenu: xn
}), Cn = K(_n), wn = K(xn), Tn = q({
	hideOnClickModal: Boolean,
	src: {
		type: String,
		default: ""
	},
	fit: {
		type: String,
		values: [
			"",
			"contain",
			"cover",
			"fill",
			"none",
			"scale-down"
		],
		default: ""
	},
	loading: {
		type: String,
		values: ["eager", "lazy"]
	},
	lazy: Boolean,
	scrollContainer: { type: J([String, Object]) },
	previewSrcList: {
		type: J(Array),
		default: () => W([])
	},
	previewTeleported: Boolean,
	zIndex: { type: Number },
	initialIndex: {
		type: Number,
		default: 0
	},
	infinite: {
		type: Boolean,
		default: !0
	},
	closeOnPressEscape: {
		type: Boolean,
		default: !0
	},
	zoomRate: {
		type: Number,
		default: 1.2
	},
	scale: {
		type: Number,
		default: 1
	},
	minScale: {
		type: Number,
		default: .2
	},
	maxScale: {
		type: Number,
		default: 7
	},
	showProgress: Boolean,
	crossorigin: { type: J(String) }
}), En = {
	load: (e) => e instanceof Event,
	error: (e) => e instanceof Event,
	switch: (e) => ge(e),
	close: () => !0,
	show: () => !0
}, Dn = q({
	urlList: {
		type: J(Array),
		default: () => W([])
	},
	zIndex: { type: Number },
	initialIndex: {
		type: Number,
		default: 0
	},
	infinite: {
		type: Boolean,
		default: !0
	},
	hideOnClickModal: Boolean,
	teleported: Boolean,
	closeOnPressEscape: {
		type: Boolean,
		default: !0
	},
	zoomRate: {
		type: Number,
		default: 1.2
	},
	scale: {
		type: Number,
		default: 1
	},
	minScale: {
		type: Number,
		default: .2
	},
	maxScale: {
		type: Number,
		default: 7
	},
	showProgress: Boolean,
	crossorigin: { type: J(String) }
}), On = {
	close: () => !0,
	error: (e) => e instanceof Event,
	switch: (e) => ge(e),
	rotate: (e) => ge(e)
}, kn = ["src", "crossorigin"], An = G(/* @__PURE__ */ A({
	name: "ElImageViewer",
	__name: "image-viewer",
	props: Dn,
	emits: On,
	setup(t, { expose: n, emit: r }) {
		let o = {
			CONTAIN: {
				name: "contain",
				icon: w(Ce)
			},
			ORIGINAL: {
				name: "original",
				icon: w(Se)
			}
		}, c = t, l = r, u, { t: d } = $e(), f = Z("image-viewer"), { nextZIndex: m } = me(), h = I(), g = I(), _ = ee(), y = T(() => {
			let { scale: e, minScale: t, maxScale: n } = c;
			return Be(e, t, n);
		}), x = I(!0), C = I(!1), E = I(!1), D = I(c.initialIndex), O = ce(o.CONTAIN), k = I({
			scale: y.value,
			deg: 0,
			offsetX: 0,
			offsetY: 0,
			enableTransition: !1
		}), A = I(c.zIndex ?? m());
		qe(E, { ns: f });
		let te = T(() => {
			let { urlList: e } = c;
			return e.length <= 1;
		}), re = T(() => D.value === 0), oe = T(() => D.value === c.urlList.length - 1), L = T(() => c.urlList[D.value]), le = T(() => [
			f.e("btn"),
			f.e("prev"),
			f.is("disabled", !c.infinite && re.value)
		]), ue = T(() => [
			f.e("btn"),
			f.e("next"),
			f.is("disabled", !c.infinite && oe.value)
		]), fe = T(() => {
			let { scale: e, deg: t, offsetX: n, offsetY: r, enableTransition: i } = k.value, a = n / e, s = r / e, c = t * Math.PI / 180, l = Math.cos(c), u = Math.sin(c);
			a = a * l + s * u, s = s * l - n / e * u;
			let d = {
				transform: `scale(${e}) rotate(${t}deg) translate(${a}px, ${s}px)`,
				transition: i ? "transform .3s" : ""
			};
			return O.value.name === o.CONTAIN.name && (d.maxWidth = d.maxHeight = "100%"), d;
		}), H = T(() => `${D.value + 1} / ${c.urlList.length}`);
		function W() {
			he(), u?.(), E.value = !1, l("close");
		}
		function pe() {
			let e = pt((e) => {
				switch (V(e)) {
					case U.esc:
						c.closeOnPressEscape && W();
						break;
					case U.space:
						xe();
						break;
					case U.left:
						Te();
						break;
					case U.up:
						q("zoomIn");
						break;
					case U.right:
						Ae();
						break;
					case U.down: q("zoomOut");
				}
			}), t = pt((e) => {
				q((e.deltaY || e.deltaX) < 0 ? "zoomIn" : "zoomOut", {
					zoomRate: c.zoomRate,
					enableTransition: !1
				});
			});
			_.run(() => {
				Q(document, "keydown", e), Q(h, "wheel", t);
			});
		}
		function he() {
			_.stop();
		}
		function ge() {
			x.value = !1;
		}
		function G(e) {
			C.value = !0, x.value = !1, l("error", e), e.target.alt = d("el.image.error");
		}
		function K(e) {
			if (x.value || e.button !== 0 || !h.value) return;
			k.value.enableTransition = !1;
			let { offsetX: t, offsetY: n } = k.value, r = e.pageX, i = e.pageY, a = pt((e) => {
				k.value = {
					...k.value,
					offsetX: t + e.pageX - r,
					offsetY: n + e.pageY - i
				};
			}), o = Q(document, "mousemove", a), s = Q(document, "mouseup", () => {
				o(), s();
			});
			e.preventDefault();
		}
		function ve(e) {
			if (x.value || !h.value || e.touches.length !== 1) return;
			k.value.enableTransition = !1;
			let { offsetX: t, offsetY: n } = k.value, { pageX: r, pageY: i } = e.touches[0], a = pt((e) => {
				let a = e.touches[0];
				k.value = {
					...k.value,
					offsetX: t + a.pageX - r,
					offsetY: n + a.pageY - i
				};
			}), o = Q(document, "touchmove", a), s = Q(document, "touchend", () => {
				o(), s();
			});
			e.preventDefault();
		}
		function be() {
			k.value = {
				scale: y.value,
				deg: 0,
				offsetX: 0,
				offsetY: 0,
				enableTransition: !1
			};
		}
		function xe() {
			if (x.value || C.value) return;
			let e = je(o), t = Object.values(o), n = O.value.name;
			O.value = o[e[(t.findIndex((e) => e.name === n) + 1) % e.length]], be();
		}
		function we(e) {
			C.value = !1;
			let t = c.urlList.length;
			D.value = (e + t) % t;
		}
		function Te() {
			(!re.value || c.infinite) && we(D.value - 1);
		}
		function Ae() {
			(!oe.value || c.infinite) && we(D.value + 1);
		}
		function q(e, t = {}) {
			if (x.value || C.value) return;
			let { minScale: n, maxScale: r } = c, { zoomRate: i, rotateDeg: a, enableTransition: o } = {
				zoomRate: c.zoomRate,
				rotateDeg: 90,
				enableTransition: !0,
				...t
			};
			switch (e) {
				case "zoomOut":
					k.value.scale > n && (k.value.scale = Number.parseFloat((k.value.scale / i).toFixed(3)));
					break;
				case "zoomIn":
					k.value.scale < r && (k.value.scale = Number.parseFloat((k.value.scale * i).toFixed(3)));
					break;
				case "clockwise":
					k.value.deg += a, l("rotate", k.value.deg);
					break;
				case "anticlockwise": k.value.deg -= a, l("rotate", k.value.deg);
			}
			k.value.enableTransition = o;
		}
		function J(e) {
			e.detail?.focusReason === "pointer" && e.preventDefault();
		}
		function Y() {
			c.closeOnPressEscape && W();
		}
		function Ne(e) {
			if (e.ctrlKey && (e.deltaY < 0 || e.deltaY > 0)) return e.preventDefault(), !1;
		}
		return s(() => y.value, (e) => {
			k.value.scale = e;
		}), s(L, () => {
			ie(() => {
				g.value?.complete || (x.value = !0);
			});
		}), s(D, (e) => {
			be(), l("switch", e);
		}), S(() => {
			E.value = !0, pe(), u = Q("wheel", Ne, { passive: !1 });
		}), n({ setActiveItem: we }), (n, r) => (j(), F(ae, {
			to: "body",
			disabled: !t.teleported
		}, [i(de, {
			name: "viewer-fade",
			appear: ""
		}, {
			default: P(() => [v("div", {
				ref_key: "wrapper",
				ref: h,
				tabindex: -1,
				class: e(p(f).e("wrapper")),
				style: M({ zIndex: A.value })
			}, [i(p(Ze), {
				loop: "",
				trapped: "",
				"focus-trap-el": h.value,
				"focus-start-el": "container",
				onFocusoutPrevented: J,
				onReleaseRequested: Y
			}, {
				default: P(() => [
					v("div", {
						class: e(p(f).e("mask")),
						onClick: r[0] ||= B((e) => t.hideOnClickModal && W(), ["self"])
					}, null, 2),
					z(" CLOSE "),
					v("span", {
						class: e([p(f).e("btn"), p(f).e("close")]),
						onClick: W
					}, [i(p(X), null, {
						default: P(() => [i(p(Oe))]),
						_: 1
					})], 2),
					z(" ARROW "),
					te.value ? z("v-if", !0) : (j(), b(N, { key: 0 }, [v("span", {
						class: e(le.value),
						onClick: Te
					}, [i(p(X), null, {
						default: P(() => [i(p(Me))]),
						_: 1
					})], 2), v("span", {
						class: e(ue.value),
						onClick: Ae
					}, [i(p(X), null, {
						default: P(() => [i(p(ke))]),
						_: 1
					})], 2)], 64)),
					n.$slots.progress || t.showProgress ? (j(), b("div", {
						key: 1,
						class: e([p(f).e("btn"), p(f).e("progress")])
					}, [R(n.$slots, "progress", {
						activeIndex: D.value,
						total: t.urlList.length
					}, () => [a(ne(H.value), 1)])], 2)) : z("v-if", !0),
					z(" ACTIONS "),
					v("div", { class: e([p(f).e("btn"), p(f).e("actions")]) }, [v("div", { class: e(p(f).e("actions__inner")) }, [R(n.$slots, "toolbar", {
						actions: q,
						prev: Te,
						next: Ae,
						reset: xe,
						activeIndex: D.value,
						setActiveItem: we
					}, () => [
						i(p(X), { onClick: r[1] ||= (e) => q("zoomOut") }, {
							default: P(() => [i(p(De))]),
							_: 1
						}),
						i(p(X), { onClick: r[2] ||= (e) => q("zoomIn") }, {
							default: P(() => [i(p(Ee))]),
							_: 1
						}),
						v("i", { class: e(p(f).e("actions__divider")) }, null, 2),
						i(p(X), { onClick: xe }, {
							default: P(() => [(j(), F(se(O.value.icon)))]),
							_: 1
						}),
						v("i", { class: e(p(f).e("actions__divider")) }, null, 2),
						i(p(X), { onClick: r[3] ||= (e) => q("anticlockwise") }, {
							default: P(() => [i(p(_e))]),
							_: 1
						}),
						i(p(X), { onClick: r[4] ||= (e) => q("clockwise") }, {
							default: P(() => [i(p(ye))]),
							_: 1
						})
					])], 2)], 2),
					z(" CANVAS "),
					v("div", { class: e(p(f).e("canvas")) }, [C.value && n.$slots["viewer-error"] ? R(n.$slots, "viewer-error", {
						key: 0,
						activeIndex: D.value,
						src: L.value
					}) : (j(), b("img", {
						ref_key: "imgRef",
						ref: g,
						key: L.value,
						src: L.value,
						style: M(fe.value),
						class: e(p(f).e("img")),
						crossorigin: t.crossorigin,
						onLoad: ge,
						onError: G,
						onMousedown: K,
						onTouchstart: ve
					}, null, 46, kn))], 2),
					R(n.$slots, "default")
				]),
				_: 3
			}, 8, ["focus-trap-el"])], 6)]),
			_: 3
		})], 8, ["disabled"]));
	}
})), jn = [
	"src",
	"loading",
	"crossorigin"
], Mn = { key: 0 }, Nn = G(/* @__PURE__ */ A({
	name: "ElImage",
	inheritAttrs: !1,
	__name: "image",
	props: Tn,
	emits: En,
	setup(t, { expose: n, emit: r }) {
		let i = t, a = r, { t: o } = $e(), c = Z("image"), u = f(), d = T(() => be(Object.entries(u).filter(([e]) => /^(data-|on[A-Z])/i.test(e) || ["id", "style"].includes(e)))), m = Ke({
			excludeListeners: !0,
			excludeKeys: T(() => Object.keys(d.value))
		}), g = I(), _ = I(!1), y = I(!0), x = I(!1), w = I(), E = I(), D = Ve && "loading" in HTMLImageElement.prototype, ee, O = T(() => [
			c.e("inner"),
			A.value && c.e("preview"),
			y.value && c.is("loading")
		]), k = T(() => {
			let { fit: e } = i;
			return Ve && e ? { objectFit: e } : {};
		}), A = T(() => {
			let { previewSrcList: e } = i;
			return h(e) && e.length > 0;
		}), M = T(() => {
			let { previewSrcList: e, initialIndex: t } = i, n = t;
			return t > e.length - 1 && (n = 0), n;
		}), te = T(() => i.loading === "eager" ? !1 : !D && i.loading === "lazy" || i.lazy), ae = () => {
			Ve && (y.value = !0, _.value = !1, g.value = i.src);
		};
		function L(e) {
			y.value = !1, _.value = !1, a("load", e);
		}
		function se(e) {
			y.value = !1, _.value = !0, a("error", e);
		}
		function ce(e) {
			e && (ae(), B());
		}
		let ue = ze(ce, 200, !0);
		async function de() {
			if (!Ve) return;
			await ie();
			let { scrollContainer: e } = i;
			if (Te(e)) E.value = e;
			else if (l(e) && e !== "") E.value = document.querySelector(e) ?? void 0;
			else if (w.value) {
				let e = We(w.value);
				E.value = he(e) ? void 0 : e;
			}
			let { stop: t } = He(w, ([e]) => {
				ue(e.isIntersecting);
			}, { root: E });
			ee = t;
		}
		function B() {
			Ve && ue && (ee?.(), E.value = void 0, ee = void 0);
		}
		function fe() {
			A.value && (x.value = !0, a("show"));
		}
		function V() {
			x.value = !1, a("close");
		}
		function H(e) {
			a("switch", e);
		}
		return s(() => i.src, () => {
			te.value ? (y.value = !0, _.value = !1, B(), de()) : ae();
		}), S(() => {
			te.value ? de() : ae();
		}), n({ showPreview: fe }), (n, r) => (j(), b("div", C({
			ref_key: "container",
			ref: w
		}, d.value, { class: [p(c).b(), n.$attrs.class] }), [_.value ? R(n.$slots, "error", { key: 0 }, () => [v("div", { class: e(p(c).e("error")) }, ne(p(o)("el.image.error")), 3)]) : (j(), b(N, { key: 1 }, [g.value === void 0 ? z("v-if", !0) : (j(), b("img", C({ key: 0 }, p(m), {
			src: g.value,
			loading: t.loading,
			style: k.value,
			class: O.value,
			crossorigin: t.crossorigin,
			onClick: fe,
			onLoad: L,
			onError: se
		}), null, 16, jn)), y.value ? (j(), b("div", {
			key: 1,
			class: e(p(c).e("wrapper"))
		}, [R(n.$slots, "placeholder", {}, () => [v("div", { class: e(p(c).e("placeholder")) }, null, 2)])], 2)) : z("v-if", !0)], 64)), A.value ? (j(), b(N, { key: 2 }, [x.value ? (j(), F(p(An), {
			key: 0,
			"z-index": t.zIndex,
			"initial-index": M.value,
			infinite: t.infinite,
			"zoom-rate": t.zoomRate,
			"min-scale": t.minScale,
			"max-scale": t.maxScale,
			"show-progress": t.showProgress,
			"url-list": t.previewSrcList,
			scale: t.scale,
			crossorigin: t.crossorigin,
			"hide-on-click-modal": t.hideOnClickModal,
			teleported: t.previewTeleported,
			"close-on-press-escape": t.closeOnPressEscape,
			onClose: V,
			onSwitch: H
		}, oe({
			toolbar: P((e) => [R(n.$slots, "toolbar", re(le(e)))]),
			default: P(() => [n.$slots.viewer ? (j(), b("div", Mn, [R(n.$slots, "viewer")])) : z("v-if", !0)]),
			_: 2
		}, [n.$slots.progress ? {
			name: "progress",
			fn: P((e) => [R(n.$slots, "progress", re(le(e)))]),
			key: "0"
		} : void 0, n.$slots["viewer-error"] ? {
			name: "viewer-error",
			fn: P((e) => [R(n.$slots, "viewer-error", re(le(e)))]),
			key: "1"
		} : void 0]), 1032, [
			"z-index",
			"initial-index",
			"infinite",
			"zoom-rate",
			"min-scale",
			"max-scale",
			"show-progress",
			"url-list",
			"scale",
			"crossorigin",
			"hide-on-click-modal",
			"teleported",
			"close-on-press-escape"
		])) : z("v-if", !0)], 64)) : z("v-if", !0)], 16));
	}
})), Pn = "RootTree", Fn = "NodeInstance", In = "TreeNodeMap", Ln = q({
	data: {
		type: J(Array),
		default: () => []
	},
	emptyText: { type: String },
	renderAfterExpand: {
		type: Boolean,
		default: !0
	},
	nodeKey: String,
	checkStrictly: Boolean,
	defaultExpandAll: Boolean,
	expandOnClickNode: {
		type: Boolean,
		default: !0
	},
	checkOnClickNode: Boolean,
	checkOnClickLeaf: {
		type: Boolean,
		default: !0
	},
	checkDescendants: Boolean,
	autoExpandParent: {
		type: Boolean,
		default: !0
	},
	defaultCheckedKeys: { type: Array },
	defaultExpandedKeys: { type: Array },
	currentNodeKey: { type: [String, Number] },
	renderContent: { type: J(Function) },
	showCheckbox: Boolean,
	draggable: Boolean,
	allowDrag: { type: J(Function) },
	allowDrop: { type: J(Function) },
	props: {
		type: Object,
		default: () => ({
			children: "children",
			label: "label",
			disabled: "disabled"
		})
	},
	lazy: Boolean,
	highlightCurrent: Boolean,
	load: { type: Function },
	filterNodeMethod: { type: Function },
	accordion: Boolean,
	indent: {
		type: Number,
		default: 18
	},
	icon: { type: at }
}), Rn = {
	"check-change": (e, t, n) => e && Re(t) && Re(n),
	"current-change": (e, t) => !0,
	"node-click": (e, t, n, r) => e && t && r instanceof Event,
	"node-contextmenu": (e, t, n, r) => e instanceof Event && t && n,
	"node-collapse": (e, t, n) => e && t,
	"node-expand": (e, t, n) => e && t,
	check: (e, t) => e && t,
	"node-drag-start": (e, t) => e && t,
	"node-drag-end": (e, t, n, r) => e && r,
	"node-drop": (e, t, n, r) => e && t && r,
	"node-drag-leave": (e, t, n) => e && t && n,
	"node-drag-enter": (e, t, n) => e && t && n,
	"node-drag-over": (e, t, n) => e && t && n
}, zn = "$treeNodeId", Bn = function(e, t) {
	t && !t.$treeNodeId && Object.defineProperty(t, zn, {
		value: e.id,
		enumerable: !1,
		configurable: !1,
		writable: !1
	});
}, Vn = (e, t) => t?.[e || "$treeNodeId"], Hn = (e, t, n) => {
	let r = e.value.currentNode;
	n();
	let i = e.value.currentNode;
	r !== i && t("current-change", i ? i.data : null, i);
}, Un = (e) => {
	let t = !0, n = !0, r = !0, i = !0;
	for (let a = 0, o = e.length; a < o; a++) {
		let o = e[a];
		(o.checked !== !0 || o.indeterminate) && (t = !1, o.disabled || (r = !1)), (o.checked !== !1 || o.indeterminate) && (n = !1), o.isEffectivelyChecked || (i = !1);
	}
	return {
		all: t,
		none: n,
		allWithoutDisable: r,
		half: !t && !n,
		isEffectivelyChecked: i
	};
}, Wn = function(e) {
	if (e.childNodes.length === 0 || e.loading) {
		e.isEffectivelyChecked = e.disabled || e.checked;
		return;
	}
	let { all: t, none: n, half: r, isEffectivelyChecked: i } = Un(e.childNodes);
	e.isEffectivelyChecked = i, t ? (e.checked = !0, e.indeterminate = !1) : r ? (e.checked = !1, e.indeterminate = !0) : n && (e.checked = !1, e.indeterminate = !1);
	let a = e.parent;
	a && a.level !== 0 && (e.store.checkStrictly || Wn(a));
}, Gn = function(e, t) {
	let n = e.store.props, i = e.data || {}, a = n[t];
	if (r(a)) return a(i, e);
	if (l(a)) return i[a];
	if (Y(a)) {
		let e = i[t];
		return Y(e) ? "" : e;
	}
}, Kn = function(e, t) {
	e.forEach((e) => {
		e.canFocus = t, Kn(e.childNodes, t);
	});
}, qn = 0, Jn = class e {
	constructor(e) {
		this.isLeafByUser = void 0, this.isLeaf = void 0, this.isEffectivelyChecked = !1, this.id = qn++, this.text = null, this.checked = !1, this.indeterminate = !1, this.data = null, this.expanded = !1, this.parent = null, this.visible = !0, this.isCurrent = !1, this.canFocus = !1;
		for (let t in e) m(e, t) && (this[t] = e[t]);
		this.level = 0, this.loaded = !1, this.childNodes = [], this.loading = !1, this.parent && (this.level = this.parent.level + 1);
	}
	initialize() {
		let e = this.store;
		if (!e) throw Error("[Node]store is required!");
		e.registerNode(this);
		let t = e.props;
		if (t && t.isLeaf !== void 0) {
			let e = Gn(this, "isLeaf");
			Re(e) && (this.isLeafByUser = e);
		}
		if (e.lazy !== !0 && this.data ? (this.setData(this.data), e.defaultExpandAll && (this.expanded = !0, this.canFocus = !0)) : this.level > 0 && e.lazy && e.defaultExpandAll && !this.isLeafByUser && this.expand(), h(this.data) || Bn(this, this.data), !this.data) return;
		let n = e.defaultExpandedKeys, r = e.key;
		r && !ve(this.key) && n && n.includes(this.key) && this.expand(null, e.autoExpandParent), r && e.currentNodeKey !== void 0 && this.key === e.currentNodeKey && (e.currentNode && (e.currentNode.isCurrent = !1), e.currentNode = this, e.currentNode.isCurrent = !0), e.lazy && e._initDefaultCheckedNode(this), this.updateLeafState(), (this.level === 1 || this.parent?.expanded === !0) && (this.canFocus = !0);
	}
	setData(e) {
		h(e) || Bn(this, e), this.data = e, this.childNodes = [];
		let t;
		t = this.level === 0 && h(this.data) ? this.data : Gn(this, "children") || [];
		for (let e = 0, n = t.length; e < n; e++) this.insertChild({ data: t[e] });
	}
	get label() {
		return Gn(this, "label");
	}
	get key() {
		let e = this.store.key;
		return this.data ? this.data[e] : null;
	}
	get disabled() {
		return Gn(this, "disabled");
	}
	get nextSibling() {
		let e = this.parent;
		if (e) {
			let t = e.childNodes.indexOf(this);
			if (t > -1) return e.childNodes[t + 1];
		}
		return null;
	}
	get previousSibling() {
		let e = this.parent;
		if (e) {
			let t = e.childNodes.indexOf(this);
			if (t > -1) return t > 0 ? e.childNodes[t - 1] : null;
		}
		return null;
	}
	contains(e, t = !0) {
		return (this.childNodes || []).some((n) => n === e || t && n.contains(e));
	}
	remove() {
		let e = this.parent;
		e && e.removeChild(this);
	}
	insertChild(t, n, r) {
		if (!t) throw Error("InsertChild error: child is required.");
		if (!(t instanceof e)) {
			if (!r) {
				let e = this.getChildren(!0);
				e?.includes(t.data) || (Y(n) || n < 0 ? e?.push(t.data) : e?.splice(n, 0, t.data));
			}
			Object.assign(t, {
				parent: this,
				store: this.store
			}), t = E(new e(t)), t instanceof e && t.initialize();
		}
		t.level = this.level + 1, Y(n) || n < 0 ? this.childNodes.push(t) : this.childNodes.splice(n, 0, t), this.updateLeafState();
	}
	insertBefore(e, t) {
		let n;
		t && (n = this.childNodes.indexOf(t)), this.insertChild(e, n);
	}
	insertAfter(e, t) {
		let n;
		t && (n = this.childNodes.indexOf(t), n !== -1 && (n += 1)), this.insertChild(e, n);
	}
	removeChild(e) {
		let t = this.getChildren() || [], n = t.indexOf(e.data);
		n > -1 && t.splice(n, 1);
		let r = this.childNodes.indexOf(e);
		r > -1 && (this.store && this.store.deregisterNode(e), e.parent = null, this.childNodes.splice(r, 1)), this.updateLeafState();
	}
	removeChildByData(e) {
		let t = this.childNodes.find((t) => t.data === e);
		t && this.removeChild(t);
	}
	expand(e, t) {
		let n = () => {
			if (t) {
				let e = this.parent;
				for (; e && e.level > 0;) e.expanded = !0, e = e.parent;
			}
			this.expanded = !0, e && e(), Kn(this.childNodes, !0);
		};
		this.shouldLoadData() ? this.loadData((e) => {
			h(e) && (this.store.checkStrictly || (this.checked ? this.setChecked(!0, !0) : Wn(this)), n());
		}) : n();
	}
	doCreateChildren(e, t = {}) {
		e.forEach((e) => {
			this.insertChild(Object.assign({ data: e }, t), void 0, !0);
		});
	}
	collapse() {
		this.expanded = !1, Kn(this.childNodes, !1);
	}
	shouldLoadData() {
		return !(this.store.lazy !== !0 || !this.store.load || this.loaded);
	}
	updateLeafState() {
		if (this.store.lazy === !0 && this.loaded !== !0 && this.isLeafByUser !== void 0) {
			this.isLeaf = this.isLeafByUser, this.isEffectivelyChecked = this.isLeaf && this.disabled;
			return;
		}
		let e = this.childNodes;
		if (!this.store.lazy || this.store.lazy === !0 && this.loaded === !0) {
			this.isLeaf = !e || e.length === 0, this.isEffectivelyChecked = this.isLeaf && this.disabled;
			return;
		}
		this.isLeaf = !1;
	}
	setChecked(e, t, n, r) {
		if (this.indeterminate = e === "half", this.checked = e === !0, this.isEffectivelyChecked = !this.childNodes.length && (this.disabled || this.checked), this.store.checkStrictly && !t) return;
		if (!this.shouldLoadData() || this.store.checkDescendants) {
			let n = () => {
				if (t) {
					let n = this.childNodes;
					for (let i = 0, a = n.length; i < a; i++) {
						let a = n[i];
						r ||= e !== !1;
						let o = a.disabled && a.isLeaf ? a.checked : r;
						a.setChecked(o, t, !0, r);
					}
					let { half: i, all: a, isEffectivelyChecked: o } = Un(n);
					a || (this.checked = a, this.indeterminate = i), this.isEffectivelyChecked = this.childNodes.length ? o : this.disabled || this.checked;
				}
			};
			if (this.shouldLoadData()) {
				this.loadData(() => {
					n(), Wn(this);
				}, { checked: e !== !1 });
				return;
			}
			n();
		}
		let i = this.parent;
		i && i.level !== 0 && !n && !this.store.checkStrictly && Wn(i);
	}
	getChildren(e = !1) {
		if (this.level === 0) return this.data;
		let t = this.data;
		if (!t) return null;
		let n = this.store.props, r = "children";
		return n && (r = n.children || "children"), Y(t[r]) && (t[r] = null), e && !t[r] && (t[r] = []), t[r];
	}
	updateChildren() {
		let e = this.getChildren() || [], t = this.childNodes.map((e) => e.data), n = {}, r = [];
		e.forEach((e, i) => {
			let a = e[zn];
			a && t.some((e) => e?.$treeNodeId === a) ? n[a] = {
				index: i,
				data: e
			} : r.push({
				index: i,
				data: e
			});
		}), this.store.lazy || t.forEach((e) => {
			n[e?.$treeNodeId] || this.removeChildByData(e);
		}), r.forEach(({ index: e, data: t }) => {
			this.insertChild({ data: t }, e);
		}), this.updateLeafState();
	}
	loadData(e, t = {}) {
		this.store.lazy === !0 && this.store.load && !this.loaded && (!this.loading || Object.keys(t).length) ? (this.loading = !0, this.store.load(this, (n) => {
			this.childNodes = [], this.doCreateChildren(n, t), this.loaded = !0, this.loading = !1, this.updateLeafState(), e && e.call(this, n);
		}, () => {
			this.loading = !1;
		})) : e && e.call(this);
	}
	eachNode(e) {
		let t = [this];
		for (; t.length;) {
			let n = t.shift();
			t.unshift(...n.childNodes), e(n);
		}
	}
	reInitChecked() {
		this.store.checkStrictly || Wn(this);
	}
}, Yn = class {
	constructor(e) {
		this.lazy = !1, this.checkStrictly = !1, this.autoExpandParent = !1, this.defaultExpandAll = !1, this.checkDescendants = !1, this.currentNode = null, this.currentNodeKey = null;
		for (let t in e) m(e, t) && (this[t] = e[t]);
		this.nodesMap = {};
	}
	initialize() {
		if (this.root = new Jn({
			data: this.data,
			store: this
		}), this.root.initialize(), this.lazy && this.load) {
			let e = this.load;
			e(this.root, (e) => {
				this.root.doCreateChildren(e), this._initDefaultCheckedNodes();
			}, t);
		} else this._initDefaultCheckedNodes();
	}
	filter(e) {
		let t = this.filterNodeMethod, n = this.lazy, r = async function(i) {
			let a = i.root ? i.root.childNodes : i.childNodes;
			for (let [n, i] of a.entries()) i.visible = !!t?.call(i, e, i.data, i), n % 80 == 0 && n > 0 && await ie(), await r(i);
			if (!i.visible && a.length) {
				let e = !0;
				e = !a.some((e) => e.visible), i.root ? i.root.visible = e === !1 : i.visible = e === !1;
			}
			e && i.visible && !i.isLeaf && (!n || i.loaded) && i.expand();
		};
		r(this);
	}
	setData(e) {
		e === this.root.data ? this.root.updateChildren() : (this.nodesMap = {}, this.root.setData(e), this._initDefaultCheckedNodes(), this.setCurrentNodeKey(this.currentNodeKey));
	}
	getNode(e) {
		if (e instanceof Jn) return e;
		let t = o(e) ? Vn(this.key, e) : e;
		return this.nodesMap[t] || null;
	}
	insertBefore(e, t) {
		let n = this.getNode(t);
		n.parent?.insertBefore({ data: e }, n);
	}
	insertAfter(e, t) {
		let n = this.getNode(t);
		n.parent?.insertAfter({ data: e }, n);
	}
	remove(e) {
		let t = this.getNode(e);
		t && t.parent && (t === this.currentNode && (this.currentNode = null), t.parent.removeChild(t));
	}
	append(e, t) {
		let n = xe(t) ? this.root : this.getNode(t);
		n && n.insertChild({ data: e });
	}
	_initDefaultCheckedNodes() {
		let e = this.defaultCheckedKeys || [], t = this.nodesMap;
		e.forEach((e) => {
			let n = t[e];
			n && n.setChecked(!0, !this.checkStrictly);
		});
	}
	_initDefaultCheckedNode(e) {
		let t = this.defaultCheckedKeys || [];
		!ve(e.key) && t.includes(e.key) && e.setChecked(!0, !this.checkStrictly);
	}
	setDefaultCheckedKey(e) {
		e !== this.defaultCheckedKeys && (this.defaultCheckedKeys = e, this._initDefaultCheckedNodes());
	}
	registerNode(e) {
		let t = this.key;
		if (e && e.data) {
			if (!t) this.nodesMap[e.id] = e;
			else {
				let t = e.key;
				ve(t) || (this.nodesMap[t] = e);
			}
		}
	}
	deregisterNode(e) {
		this.key && e && e.data && (e.childNodes.forEach((e) => {
			this.deregisterNode(e);
		}), delete this.nodesMap[e.key]);
	}
	getCheckedNodes(e = !1, t = !1) {
		let n = [], r = function(i) {
			(i.root ? i.root.childNodes : i.childNodes).forEach((i) => {
				(i.checked || t && i.indeterminate) && (!e || e && i.isLeaf) && n.push(i.data), r(i);
			});
		};
		return r(this), n;
	}
	getCheckedKeys(e = !1) {
		return this.getCheckedNodes(e).map((e) => (e || {})[this.key]);
	}
	getHalfCheckedNodes() {
		let e = [], t = function(n) {
			(n.root ? n.root.childNodes : n.childNodes).forEach((n) => {
				n.indeterminate && e.push(n.data), t(n);
			});
		};
		return t(this), e;
	}
	getHalfCheckedKeys() {
		return this.getHalfCheckedNodes().map((e) => (e || {})[this.key]);
	}
	_getAllNodes() {
		let e = [], t = this.nodesMap;
		for (let n in t) m(t, n) && e.push(t[n]);
		return e;
	}
	updateChildren(e, t) {
		let n = this.nodesMap[e];
		if (!n) return;
		let r = n.childNodes;
		for (let e = r.length - 1; e >= 0; e--) {
			let t = r[e];
			this.remove(t.data);
		}
		for (let e = 0, r = t.length; e < r; e++) {
			let r = t[e];
			this.append(r, n.data);
		}
	}
	_setCheckedKeys(e, t = !1, n) {
		let r = this._getAllNodes().sort((e, t) => e.level - t.level), i = Object.create(null), a = Object.keys(n);
		r.forEach((e) => e.setChecked(!1, !1));
		let o = (t) => {
			t.childNodes.forEach((t) => {
				i[t.data[e]] = !0, t.childNodes?.length && o(t);
			});
		};
		for (let n = 0, s = r.length; n < s; n++) {
			let s = r[n], c = s.data[e].toString();
			if (!a.includes(c)) {
				s.checked && !i[c] && s.setChecked(!1, !1);
				continue;
			}
			if (s.childNodes.length && o(s), s.isLeaf || this.checkStrictly) {
				s.setChecked(!0, !1);
				continue;
			}
			if (s.setChecked(!0, !0), t) {
				s.setChecked(!1, !1, !0);
				let e = function(t) {
					t.childNodes.forEach((t) => {
						t.isLeaf || t.setChecked(!1, !1, !0), e(t);
					}), t.reInitChecked();
				};
				e(s);
			}
		}
	}
	setCheckedNodes(e, t = !1) {
		let n = this.key, r = {};
		e.forEach((e) => {
			r[(e || {})[n]] = !0;
		}), this._setCheckedKeys(n, t, r);
	}
	setCheckedKeys(e, t = !1) {
		this.defaultCheckedKeys = e;
		let n = this.key, r = {};
		e.forEach((e) => {
			r[e] = !0;
		}), this._setCheckedKeys(n, t, r);
	}
	setDefaultExpandedKeys(e) {
		e ||= [], this.defaultExpandedKeys = e, e.forEach((e) => {
			let t = this.getNode(e);
			t && t.expand(null, this.autoExpandParent);
		});
	}
	setChecked(e, t, n) {
		let r = this.getNode(e);
		r && r.setChecked(!!t, n);
	}
	getCurrentNode() {
		return this.currentNode;
	}
	setCurrentNode(e) {
		let t = this.currentNode;
		t && (t.isCurrent = !1), this.currentNode = e, this.currentNode.isCurrent = !0;
	}
	setUserCurrentNode(e, t = !0) {
		let n = e[this.key], r = this.nodesMap[n];
		this.setCurrentNode(r), t && this.currentNode && this.currentNode.level > 1 && this.currentNode.parent?.expand(null, !0);
	}
	setCurrentNodeKey(e, t = !0) {
		if (this.currentNodeKey = e, xe(e)) {
			this.currentNode && (this.currentNode.isCurrent = !1), this.currentNode = null;
			return;
		}
		let n = this.getNode(e);
		n && (this.setCurrentNode(n), t && this.currentNode && this.currentNode.level > 1 && this.currentNode.parent?.expand(null, !0));
	}
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/src/model/useNodeExpandEventBroadcast.mjs
function Xn(e) {
	let t = c(In, null), n = {
		treeNodeExpand: (t) => {
			e.node !== t && e.node?.collapse();
		},
		children: /* @__PURE__ */ new Set()
	};
	return t && t.children.add(n), O(() => {
		t && t.children.delete(n), n = null;
	}), D(In, n), { broadcastExpanded: (t) => {
		if (e.accordion) for (let e of n.children) e.treeNodeExpand(t);
	} };
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/src/model/useDragNode.mjs
var Zn = Symbol("dragEvents");
function Qn({ props: e, ctx: t, el$: n, dropIndicator$: i, store: a }) {
	let o = Z("tree"), s = I({
		showDropIndicator: !1,
		draggingNode: null,
		dropNode: null,
		allowDrop: !0,
		dropType: null
	});
	return D(Zn, {
		treeNodeDragStart: ({ event: n, treeNode: i }) => {
			if (n.dataTransfer) {
				if (r(e.allowDrag) && !e.allowDrag(i.node)) return n.preventDefault(), !1;
				n.dataTransfer.effectAllowed = "move";
				try {
					n.dataTransfer.setData("text/plain", "");
				} catch {}
				s.value.draggingNode = i, t.emit("node-drag-start", i.node, n);
			}
		},
		treeNodeDragOver: ({ event: a, treeNode: c }) => {
			if (!a.dataTransfer) return;
			let l = c, u = s.value.dropNode;
			u && u.node.id !== l.node.id && Fe(u.$el, o.is("drop-inner"));
			let d = s.value.draggingNode;
			if (!d || !l) return;
			let f = !0, p = !0, m = !0, h = !0;
			r(e.allowDrop) && (f = e.allowDrop(d.node, l.node, "prev"), h = p = e.allowDrop(d.node, l.node, "inner"), m = e.allowDrop(d.node, l.node, "next")), a.dataTransfer.dropEffect = p || f || m ? "move" : "none", (f || p || m) && u?.node.id !== l.node.id && (u && t.emit("node-drag-leave", d.node, u.node, a), t.emit("node-drag-enter", d.node, l.node, a)), f || p || m ? s.value.dropNode = l : s.value.dropNode = null, l.node.nextSibling === d.node && (m = !1), l.node.previousSibling === d.node && (f = !1), l.node.contains(d.node, !1) && (p = !1), (d.node === l.node || d.node.contains(l.node)) && (f = !1, p = !1, m = !1);
			let g = l.$el, _ = g.querySelector(`.${o.be("node", "content")}`).getBoundingClientRect(), v = n.value.getBoundingClientRect(), y = n.value.scrollTop, b, x = f ? p ? .25 : m ? .45 : 1 : -Infinity, S = m ? p ? .75 : f ? .55 : 0 : Infinity, C = -9999, w = a.clientY - _.top;
			b = w < _.height * x ? "before" : w > _.height * S ? "after" : p ? "inner" : "none";
			let T = g.querySelector(`.${o.be("node", "expand-icon")}`).getBoundingClientRect(), E = i.value;
			b === "before" ? C = T.top - v.top + y : b === "after" && (C = T.bottom - v.top + y), E.style.top = `${C}px`, E.style.left = `${T.right - v.left}px`, b === "inner" ? Pe(g, o.is("drop-inner")) : Fe(g, o.is("drop-inner")), s.value.showDropIndicator = b === "before" || b === "after", s.value.allowDrop = s.value.showDropIndicator || h, s.value.dropType = b, t.emit("node-drag-over", d.node, l.node, a);
		},
		treeNodeDragEnd: (e) => {
			let { draggingNode: n, dropType: r, dropNode: i } = s.value;
			if (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = "move"), n?.node.data && i) {
				let s = { data: n.node.data };
				r !== "none" && n.node.remove(), r === "before" ? i.node.parent?.insertBefore(s, i.node) : r === "after" ? i.node.parent?.insertAfter(s, i.node) : r === "inner" && i.node.insertChild(s), r !== "none" && (a.value.registerNode(s), a.value.key && n.node.eachNode((e) => {
					a.value.nodesMap[e.data[a.value.key]]?.setChecked(e.checked, !a.value.checkStrictly);
				})), Fe(i.$el, o.is("drop-inner")), t.emit("node-drag-end", n.node, i.node, r, e), r !== "none" && t.emit("node-drop", n.node, i.node, r, e);
			}
			n && !i && t.emit("node-drag-end", n.node, null, r, e), s.value.showDropIndicator = !1, s.value.draggingNode = null, s.value.dropNode = null, s.value.allowDrop = !0;
		}
	}), { dragState: s };
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/src/tree-node-content.mjs
var $n = A({
	name: "ElTreeNodeContent",
	props: {
		node: {
			type: Object,
			required: !0
		},
		renderContent: Function
	},
	setup(e) {
		let t = Z("tree"), r = c(Fn), i = c(Pn);
		return () => {
			let a = e.node, { data: o, store: s } = a;
			return e.renderContent ? e.renderContent(n, {
				_self: r,
				node: a,
				data: o,
				store: s
			}) : R(i.ctx.slots, "default", {
				node: a,
				data: o
			}, () => [n(ut, {
				tag: "span",
				truncated: !0,
				class: t.be("node", "label")
			}, () => [a.label])]);
		};
	}
}), er = A({
	name: "ElTreeNode",
	components: {
		ElCollapseTransition: mt,
		ElCheckbox: Ye,
		NodeContent: $n,
		ElIcon: X,
		Loading: we
	},
	props: {
		node: {
			type: Jn,
			default: () => ({})
		},
		props: {
			type: Object,
			default: () => ({})
		},
		accordion: Boolean,
		renderContent: Function,
		renderAfterExpand: Boolean,
		showCheckbox: Boolean
	},
	emits: ["node-expand"],
	setup(e, t) {
		let n = Z("tree"), { broadcastExpanded: i } = Xn(e), a = c(Pn), o = I(!1), d = I(!1), f = I(), p = I(), m = I(), h = c(Zn), g = u();
		D(Fn, g), a || Ae("Tree", "Can not find node's tree."), e.node.expanded && (o.value = !0, d.value = !0);
		let _ = a.props.props.children || "children";
		s(() => {
			let t = e.node.data?.[_];
			return t && [...t];
		}, () => {
			e.node.updateChildren();
		}), s(() => e.node.indeterminate, (t) => {
			b(e.node.checked, t);
		}), s(() => e.node.checked, (t) => {
			b(t, e.node.indeterminate);
		}), s(() => e.node.childNodes.length, () => e.node.reInitChecked()), s(() => e.node.expanded, (e) => {
			ie(() => o.value = e), e && (d.value = !0);
		});
		let v = (e) => a.props.nodeKey ? Vn(a.props.nodeKey, e.data) : e.id, y = (t) => {
			let n = e.props.class;
			if (!n) return {};
			let i;
			if (r(n)) {
				let { data: e } = t;
				i = n(e, t);
			} else i = n;
			return l(i) ? { [i]: !0 } : i;
		}, b = (t, n) => {
			(f.value !== t || p.value !== n) && a.ctx.emit("check-change", e.node.data, t, n), f.value = t, p.value = n;
		}, x = (t) => {
			Hn(a.store, a.ctx.emit, () => {
				if (a?.props?.nodeKey) {
					let t = v(e.node);
					a.store.value.setCurrentNodeKey(t);
				} else a.store.value.setCurrentNode(e.node);
			}), a.currentNode.value = e.node, a.props.expandOnClickNode && C(), (a.props.checkOnClickNode || e.node.isLeaf && a.props.checkOnClickLeaf && e.showCheckbox) && !e.node.disabled && w(!e.node.checked), a.ctx.emit("node-click", e.node.data, e.node, g, t);
		}, S = (t) => {
			a.instance.vnode.props?.onNodeContextmenu && (t.stopPropagation(), t.preventDefault()), a.ctx.emit("node-contextmenu", t, e.node.data, e.node, g);
		}, C = () => {
			e.node.isLeaf || (o.value ? (a.ctx.emit("node-collapse", e.node.data, e.node, g), e.node.collapse()) : e.node.expand(() => {
				t.emit("node-expand", e.node.data, e.node, g);
			}));
		}, w = (t) => {
			let n = a?.props.checkStrictly, r = e.node.childNodes;
			!n && r.length && (t = r.some((e) => !e.isEffectivelyChecked)), e.node.setChecked(t, !n), ie(() => {
				let t = a.store.value;
				a.ctx.emit("check", e.node.data, {
					checkedNodes: t.getCheckedNodes(),
					checkedKeys: t.getCheckedKeys(),
					halfCheckedNodes: t.getHalfCheckedNodes(),
					halfCheckedKeys: t.getHalfCheckedKeys()
				});
			});
		};
		return {
			ns: n,
			node$: m,
			tree: a,
			expanded: o,
			childNodeRendered: d,
			oldChecked: f,
			oldIndeterminate: p,
			getNodeKey: v,
			getNodeClass: y,
			handleSelectChange: b,
			handleClick: x,
			handleContextMenu: S,
			handleExpandIconClick: C,
			handleCheckChange: w,
			handleChildNodeExpand: (e, t, n) => {
				i(t), a.ctx.emit("node-expand", e, t, n);
			},
			handleDragStart: (t) => {
				a.props.draggable && h.treeNodeDragStart({
					event: t,
					treeNode: e
				});
			},
			handleDragOver: (t) => {
				t.preventDefault(), a.props.draggable && h.treeNodeDragOver({
					event: t,
					treeNode: {
						$el: m.value,
						node: e.node
					}
				});
			},
			handleDrop: (e) => {
				e.preventDefault();
			},
			handleDragEnd: (e) => {
				a.props.draggable && h.treeNodeDragEnd(e);
			},
			CaretRight: Ne
		};
	}
}), tr = [
	"aria-expanded",
	"aria-disabled",
	"aria-checked",
	"draggable",
	"data-key"
], nr = ["aria-expanded"];
function rr(t, n, r, a, o, s) {
	let c = g("el-icon"), l = g("el-checkbox"), u = g("loading"), d = g("node-content"), f = g("el-tree-node"), p = g("el-collapse-transition");
	return _((j(), b("div", {
		ref: "node$",
		class: e([
			t.ns.b("node"),
			t.ns.is("expanded", t.expanded),
			t.ns.is("current", t.node.isCurrent),
			t.ns.is("hidden", !t.node.visible),
			t.ns.is("focusable", !t.node.disabled),
			t.ns.is("checked", !t.node.disabled && t.node.checked),
			t.getNodeClass(t.node)
		]),
		role: "treeitem",
		tabindex: "-1",
		"aria-expanded": t.expanded,
		"aria-disabled": t.node.disabled,
		"aria-checked": t.node.checked,
		draggable: t.tree.props.draggable,
		"data-key": t.getNodeKey(t.node),
		onClick: n[2] ||= B((...e) => t.handleClick && t.handleClick(...e), ["stop"]),
		onContextmenu: n[3] ||= (...e) => t.handleContextMenu && t.handleContextMenu(...e),
		onDragstart: n[4] ||= B((...e) => t.handleDragStart && t.handleDragStart(...e), ["stop"]),
		onDragover: n[5] ||= B((...e) => t.handleDragOver && t.handleDragOver(...e), ["stop"]),
		onDragend: n[6] ||= B((...e) => t.handleDragEnd && t.handleDragEnd(...e), ["stop"]),
		onDrop: n[7] ||= B((...e) => t.handleDrop && t.handleDrop(...e), ["stop"])
	}, [v("div", {
		class: e(t.ns.be("node", "content")),
		style: M({ paddingLeft: (t.node.level - 1) * t.tree.props.indent + "px" })
	}, [
		t.tree.props.icon || t.CaretRight ? (j(), F(c, {
			key: 0,
			class: e([
				t.ns.be("node", "expand-icon"),
				t.ns.is("leaf", t.node.isLeaf),
				{ expanded: !t.node.isLeaf && t.expanded }
			]),
			onClick: B(t.handleExpandIconClick, ["stop"])
		}, {
			default: P(() => [(j(), F(se(t.tree.props.icon || t.CaretRight)))]),
			_: 1
		}, 8, ["class", "onClick"])) : z("v-if", !0),
		t.showCheckbox ? (j(), F(l, {
			key: 1,
			"model-value": t.node.checked,
			indeterminate: t.node.indeterminate,
			disabled: !!t.node.disabled,
			onClick: n[0] ||= B(() => {}, ["stop"]),
			onChange: t.handleCheckChange
		}, null, 8, [
			"model-value",
			"indeterminate",
			"disabled",
			"onChange"
		])) : z("v-if", !0),
		t.node.loading ? (j(), F(c, {
			key: 2,
			class: e([t.ns.be("node", "loading-icon"), t.ns.is("loading")])
		}, {
			default: P(() => [i(u)]),
			_: 1
		}, 8, ["class"])) : z("v-if", !0),
		i(d, {
			node: t.node,
			"render-content": t.renderContent
		}, null, 8, ["node", "render-content"])
	], 6), i(p, null, {
		default: P(() => [!t.renderAfterExpand || t.childNodeRendered ? _((j(), b("div", {
			key: 0,
			class: e(t.ns.be("node", "children")),
			role: "group",
			"aria-expanded": t.expanded,
			onClick: n[1] ||= B(() => {}, ["stop"])
		}, [(j(!0), b(N, null, x(t.node.childNodes, (e) => (j(), F(f, {
			key: t.getNodeKey(e),
			"render-content": t.renderContent,
			"render-after-expand": t.renderAfterExpand,
			"show-checkbox": t.showCheckbox,
			node: e,
			accordion: t.accordion,
			props: t.props,
			onNodeExpand: t.handleChildNodeExpand
		}, null, 8, [
			"render-content",
			"render-after-expand",
			"show-checkbox",
			"node",
			"accordion",
			"props",
			"onNodeExpand"
		]))), 128))], 10, nr)), [[ue, t.expanded]]) : z("v-if", !0)]),
		_: 1
	})], 42, tr)), [[ue, t.node.visible]]);
}
var ir = /* @__PURE__ */ $(er, [["render", rr]]);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/src/model/useKeydown.mjs
function ar({ el$: e }, t) {
	let n = Z("tree");
	S(() => {
		i();
	}), te(() => {
		e.value?.querySelectorAll("input[type=checkbox]").forEach((e) => {
			e.setAttribute("tabindex", "-1");
		});
	});
	function r(e, n) {
		let r = t.value.getNode(e[n].dataset.key);
		return r.canFocus && r.visible && (r.parent?.expanded || r.parent?.level === 0);
	}
	Q(e, "keydown", (t) => {
		let i = t.target;
		if (!i.className.includes(n.b("node"))) return;
		let a = V(t), o = Array.from(e.value.querySelectorAll(`.${n.is("focusable")}[role=treeitem]`)), s = o.indexOf(i), c;
		if ([U.up, U.down].includes(a)) {
			if (t.preventDefault(), a === U.up) {
				c = s === -1 ? 0 : s === 0 ? o.length - 1 : s - 1;
				let e = c;
				for (; !r(o, c);) {
					if (c--, c === e) {
						c = -1;
						break;
					}
					c < 0 && (c = o.length - 1);
				}
			} else {
				c = s === -1 ? 0 : s < o.length - 1 ? s + 1 : 0;
				let e = c;
				for (; !r(o, c);) {
					if (c++, c === e) {
						c = -1;
						break;
					}
					c >= o.length && (c = 0);
				}
			}
			c !== -1 && o[c].focus();
		}
		[U.left, U.right].includes(a) && (t.preventDefault(), i.click());
		let l = i.querySelector("[type=\"checkbox\"]");
		[
			U.enter,
			U.numpadEnter,
			U.space
		].includes(a) && l && (t.preventDefault(), l.click());
	});
	let i = () => {
		if (!e.value) return;
		let t = Array.from(e.value.querySelectorAll(`.${n.is("focusable")}[role=treeitem]`));
		Array.from(e.value.querySelectorAll("input[type=checkbox]")).forEach((e) => {
			e.setAttribute("tabindex", "-1");
		});
		let r = e.value.querySelectorAll(`.${n.is("checked")}[role=treeitem]`);
		if (r.length) {
			r[0].setAttribute("tabindex", "0");
			return;
		}
		t[0]?.setAttribute("tabindex", "0");
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/src/tree.vue_vue_type_script_lang.mjs
var or = A({
	name: "ElTree",
	components: { ElTreeNode: ir },
	props: Ln,
	emits: Rn,
	setup(e, t) {
		let { t: n } = $e(), r = Z("tree"), i = I(new Yn({
			key: e.nodeKey,
			data: e.data,
			lazy: e.lazy,
			props: e.props,
			load: e.load,
			currentNodeKey: e.currentNodeKey,
			checkStrictly: e.checkStrictly,
			checkDescendants: e.checkDescendants,
			defaultCheckedKeys: e.defaultCheckedKeys,
			defaultExpandedKeys: e.defaultExpandedKeys,
			autoExpandParent: e.autoExpandParent,
			defaultExpandAll: e.defaultExpandAll,
			filterNodeMethod: e.filterNodeMethod
		}));
		i.value.initialize();
		let a = I(i.value.root), o = I(null), c = I(null), l = I(null), { broadcastExpanded: d } = Xn(e), { dragState: f } = Qn({
			props: e,
			ctx: t,
			el$: c,
			dropIndicator$: l,
			store: i
		});
		ar({ el$: c }, i);
		let p = u(), m = T(() => {
			let e = p?.parent;
			for (; e;) {
				if (e.type.name === "ElTreeSelect") return !0;
				e = e.parent;
			}
			return !1;
		}), h = T(() => {
			let { childNodes: e } = a.value;
			return (!e || e.length === 0 || e.every(({ visible: e }) => !e)) && !m.value;
		});
		s(() => e.currentNodeKey, (e) => {
			i.value.setCurrentNodeKey(e ?? null);
		}), s(() => e.defaultCheckedKeys, (e, t) => {
			fe(e, t) || i.value.setDefaultCheckedKey(e ?? []);
		}), s(() => e.defaultExpandedKeys, (e) => {
			i.value.setDefaultExpandedKeys(e ?? []);
		}), s(() => e.data, (e) => {
			i.value.setData(e);
		}, { deep: !0 }), s(() => e.checkStrictly, (e) => {
			i.value.checkStrictly = e;
		});
		let g = (t) => {
			if (!e.filterNodeMethod) throw Error("[Tree] filterNodeMethod is required when filter");
			i.value.filter(t);
		}, _ = (t) => e.nodeKey ? Vn(e.nodeKey, t.data) : t.id, v = (t) => {
			if (!e.nodeKey) throw Error(`[Tree] nodeKey is required in ${t}`);
		}, y = (e) => {
			v("getNodePath");
			let t = i.value.getNode(e);
			if (!t) return [];
			let n = [t.data], r = t.parent;
			for (; r && r !== a.value;) n.push(r.data), r = r.parent;
			return n.reverse();
		}, b = (e, t) => i.value.getCheckedNodes(e, t), x = (e) => i.value.getCheckedKeys(e), S = () => {
			let e = i.value.getCurrentNode();
			return e ? e.data : null;
		};
		return D(Pn, {
			ctx: t,
			props: e,
			store: i,
			root: a,
			currentNode: o,
			instance: p
		}), D(nt, void 0), {
			ns: r,
			store: i,
			root: a,
			currentNode: o,
			dragState: f,
			el$: c,
			dropIndicator$: l,
			isEmpty: h,
			filter: g,
			getNodeKey: _,
			getNodePath: y,
			getCheckedNodes: b,
			getCheckedKeys: x,
			getCurrentNode: S,
			getCurrentKey: () => {
				v("getCurrentKey");
				let t = S();
				return t ? t[e.nodeKey] : null;
			},
			setCheckedNodes: (e, t) => {
				v("setCheckedNodes"), i.value.setCheckedNodes(e, t);
			},
			setCheckedKeys: (e, t) => {
				v("setCheckedKeys"), i.value.setCheckedKeys(e, t);
			},
			setChecked: (e, t, n = !1) => {
				i.value.setChecked(e, t, n);
			},
			getHalfCheckedNodes: () => i.value.getHalfCheckedNodes(),
			getHalfCheckedKeys: () => i.value.getHalfCheckedKeys(),
			setCurrentNode: (e, n = !0) => {
				v("setCurrentNode"), Hn(i, t.emit, () => {
					d(e), i.value.setUserCurrentNode(e, n);
				});
			},
			setCurrentKey: (e = null, n = !0) => {
				v("setCurrentKey"), Hn(i, t.emit, () => {
					d(), i.value.setCurrentNodeKey(e, n);
				});
			},
			t: n,
			getNode: (e) => i.value.getNode(e),
			remove: (e) => {
				i.value.remove(e);
			},
			append: (e, t) => {
				i.value.append(e, t);
			},
			insertBefore: (e, t) => {
				i.value.insertBefore(e, t);
			},
			insertAfter: (e, t) => {
				i.value.insertAfter(e, t);
			},
			handleNodeExpand: (e, n, r) => {
				d(n), t.emit("node-expand", e, n, r);
			},
			updateKeyChildren: (e, t) => {
				v("updateKeyChildren"), i.value.updateChildren(e, t);
			}
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/src/tree2.mjs
function sr(t, n, r, i, a, o) {
	let s = g("el-tree-node");
	return j(), b("div", {
		ref: "el$",
		class: e([
			t.ns.b(),
			t.ns.is("dragging", !!t.dragState.draggingNode),
			t.ns.is("drop-not-allow", !t.dragState.allowDrop),
			t.ns.is("drop-inner", t.dragState.dropType === "inner"),
			{ [t.ns.m("highlight-current")]: t.highlightCurrent }
		]),
		role: "tree"
	}, [
		(j(!0), b(N, null, x(t.root.childNodes, (e) => (j(), F(s, {
			key: t.getNodeKey(e),
			node: e,
			props: t.props,
			accordion: t.accordion,
			"render-after-expand": t.renderAfterExpand,
			"show-checkbox": t.showCheckbox,
			"render-content": t.renderContent,
			onNodeExpand: t.handleNodeExpand
		}, null, 8, [
			"node",
			"props",
			"accordion",
			"render-after-expand",
			"show-checkbox",
			"render-content",
			"onNodeExpand"
		]))), 128)),
		t.isEmpty ? (j(), b("div", {
			key: 0,
			class: e(t.ns.e("empty-block"))
		}, [R(t.$slots, "empty", {}, () => [v("span", { class: e(t.ns.e("empty-text")) }, ne(t.emptyText ?? t.t("el.tree.emptyText")), 3)])], 2)) : z("v-if", !0),
		_(v("div", {
			ref: "dropIndicator$",
			class: e(t.ns.e("drop-indicator"))
		}, null, 2), [[ue, t.dragState.showDropIndicator]])
	], 2);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/tree/index.mjs
var cr = G(/* @__PURE__ */ $(or, [["render", sr]])), lr = dt("outline", "chevron-right", "ChevronRight", [["path", {
	d: "M9 6l6 6l-6 6",
	key: "svg-0"
}]]), ur = dt("outline", "folder-open", "FolderOpen", [["path", {
	d: "M5 19l2.757 -7.351a1 1 0 0 1 .936 -.649h12.307a1 1 0 0 1 .986 1.164l-.996 5.211a2 2 0 0 1 -1.964 1.625h-14.026a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2",
	key: "svg-0"
}]]), dr = dt("outline", "folder", "Folder", [["path", {
	d: "M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2",
	key: "svg-0"
}]]);
//#endregion
export { St as C, pt as D, mt as E, bt as S, wt as T, Cn as _, Rn as a, Et as b, Pn as c, An as d, On as f, Sn as g, Tn as h, cr as i, In as l, En as m, ur as n, Ln as o, Dn as p, lr as r, Fn as s, dr as t, Nn as u, wn as v, Ct as w, xt as x, Tt as y };

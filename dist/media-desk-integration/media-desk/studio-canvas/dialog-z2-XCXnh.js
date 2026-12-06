import { $n as e, Bn as t, D as n, Hn as r, Ht as i, J as a, L as o, Lt as s, On as c, Rn as l, Yt as u, _ as d, b as f, ct as p, et as m, g as h, gt as g, k as _, mt as v, nr as y, qt as b, rr as x, tt as S, u as C, v as w, vn as T, w as E, wt as D, xt as O, y as k } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as A, t as j } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { f as ee, w as M } from "./css-CoqusTRR.js";
import { r as N } from "./event-Da5h3Aj4.js";
import { G as P, ct as F, dt as I, ft as L, rt as R, t as z, tt as B, wt as V } from "./css-CUtb0eh_.js";
import { C as H, o as U } from "./dist-CViz-tab.js";
import { C as W, N as G, t as K, w as te } from "./css-Db6J0MvD.js";
import { d as q, l as J, p as Y } from "./css-CFMUdYTC.js";
import { a as X } from "./use-locale-QHB8SuIo.js";
import { o as Z } from "./use-form-item-DKCwLwtX.js";
import { a as ne, t as re } from "./icon-vPhpJWBP.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/dialog/src/dialog-content.mjs
var ie = I({
	center: Boolean,
	alignCenter: {
		type: Boolean,
		default: void 0
	},
	closeIcon: { type: ne },
	draggable: {
		type: Boolean,
		default: void 0
	},
	overflow: {
		type: Boolean,
		default: void 0
	},
	fullscreen: Boolean,
	headerClass: {
		type: L([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	bodyClass: {
		type: L([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	footerClass: {
		type: L([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	showClose: {
		type: Boolean,
		default: !0
	},
	title: {
		type: String,
		default: ""
	},
	ariaLevel: {
		type: String,
		default: "2"
	}
}), ae = { close: () => !0 }, oe = {
	alignCenter: void 0,
	draggable: void 0,
	overflow: void 0,
	showClose: !0,
	title: "",
	ariaLevel: "2",
	headerClass: void 0,
	bodyClass: void 0,
	footerClass: void 0
}, se = I({
	...ie,
	appendToBody: Boolean,
	appendTo: {
		type: L([String, Object]),
		default: "body"
	},
	beforeClose: { type: L(Function) },
	destroyOnClose: Boolean,
	closeOnClickModal: {
		type: Boolean,
		default: !0
	},
	closeOnPressEscape: {
		type: Boolean,
		default: !0
	},
	lockScroll: {
		type: Boolean,
		default: !0
	},
	modal: {
		type: Boolean,
		default: !0
	},
	modalPenetrable: Boolean,
	openDelay: {
		type: Number,
		default: 0
	},
	closeDelay: {
		type: Number,
		default: 0
	},
	top: { type: String },
	modelValue: Boolean,
	modalClass: {
		type: L([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	width: { type: [String, Number] },
	zIndex: { type: Number },
	trapFocus: Boolean,
	headerAriaLevel: {
		type: String,
		default: "2"
	},
	transition: {
		type: L([String, Object]),
		default: void 0
	}
}), ce = {
	open: () => !0,
	opened: () => !0,
	close: () => !0,
	closed: () => !0,
	[N]: (e) => V(e),
	openAutoFocus: () => !0,
	closeAutoFocus: () => !0
}, le = Symbol("dialogContextKey"), ue = {
	...oe,
	appendTo: "body",
	closeOnClickModal: !0,
	closeOnPressEscape: !0,
	lockScroll: !0,
	modal: !0,
	openDelay: 0,
	closeDelay: 0,
	headerAriaLevel: "2",
	transition: void 0,
	modalClass: void 0
}, Q = Symbol("dialogInjectionKey"), $ = "dialog-fade", de = "ElDialog", fe = (e, n) => {
	let a = o().emit, { nextZIndex: s } = M(), c = "", u = Z(), d = Z(), f = T(!1), m = T(!1), g = T(!1), _ = T(e.zIndex ?? s()), v = T(!1), y, b, x = ee(), C = h(() => x.value?.namespace ?? "el"), w = h(() => x.value?.dialog), E = h(() => {
		let t = {}, n = `--${C.value}-dialog`;
		if (!e.fullscreen) {
			e.top && (t[`${n}-margin-top`] = e.top);
			let r = R(e.width);
			r && (t[`${n}-width`] = r);
		}
		return t;
	}), D = h(() => (e.draggable ?? w.value?.draggable ?? !1) && !e.fullscreen), O = h(() => e.alignCenter ?? w.value?.alignCenter ?? !1), k = h(() => e.overflow ?? w.value?.overflow ?? !1), A = h(() => e.modalPenetrable && !e.modal && !e.fullscreen), j = h(() => O.value ? { display: "flex" } : {}), P = h(() => {
		let n = e.transition ?? w.value?.transition ?? "dialog-fade", i = {
			name: n,
			onAfterEnter: I,
			onBeforeLeave: z,
			onAfterLeave: L
		};
		if (r(n)) {
			let e = { ...n }, r = (e, n) => (r) => {
				l(e) ? e.forEach((e) => {
					t(e) && e(r);
				}) : t(e) && e(r), n();
			};
			return e.onAfterEnter = r(e.onAfterEnter, I), e.onBeforeLeave = r(e.onBeforeLeave, z), e.onAfterLeave = r(e.onAfterLeave, L), e.name || (e.name = $, F(de, `transition.name is missing when using object syntax, fallback to '${$}'`)), e;
		}
		return i;
	});
	function I() {
		a("opened");
	}
	function L() {
		a("closed"), a(N, !1), e.destroyOnClose && (g.value = !1), v.value = !1;
	}
	function z() {
		v.value = !0, a("close");
	}
	function B() {
		b?.(), y?.(), e.openDelay && e.openDelay > 0 ? {stop: y} = H(() => K(), e.openDelay) : K();
	}
	function V() {
		y?.(), b?.(), e.closeDelay && e.closeDelay > 0 ? {stop: b} = H(() => q(), e.closeDelay) : q();
	}
	function W() {
		function t(e) {
			e || (m.value = !0, f.value = !1);
		}
		e.beforeClose ? e.beforeClose(t) : V();
	}
	function G() {
		e.closeOnClickModal && W();
	}
	function K() {
		U && (f.value = !0);
	}
	function q() {
		f.value = !1;
	}
	function J() {
		a("openAutoFocus");
	}
	function Y() {
		a("closeAutoFocus");
	}
	function X(e) {
		e.detail?.focusReason === "pointer" && e.preventDefault();
	}
	e.lockScroll && te(f);
	function ne() {
		e.closeOnPressEscape && W();
	}
	function re() {
		f.value && A.value && e.zIndex === void 0 && (_.value = s());
	}
	return i(() => e.zIndex, () => {
		_.value = e.zIndex ?? s();
	}), i(() => e.modelValue, (t) => {
		t ? (m.value = !1, v.value = !1, B(), g.value = !0, _.value = e.zIndex ?? s(), S(() => {
			a("open"), n.value && (n.value.parentElement.scrollTop = 0, n.value.parentElement.scrollLeft = 0, n.value.scrollTop = 0);
		})) : f.value && V();
	}), i(() => e.fullscreen, (e) => {
		n.value && (e ? (c = n.value.style.transform, n.value.style.transform = "") : n.value.style.transform = c);
	}), p(() => {
		e.modelValue && (f.value = !0, g.value = !0, B());
	}), {
		afterEnter: I,
		afterLeave: L,
		beforeLeave: z,
		handleClose: W,
		onModalClick: G,
		close: V,
		doClose: q,
		onOpenAutoFocus: J,
		onCloseAutoFocus: Y,
		onCloseRequested: ne,
		onFocusoutPrevented: X,
		bringToFront: re,
		titleId: u,
		bodyId: d,
		closed: m,
		style: E,
		overlayDialogStyle: j,
		rendered: g,
		visible: f,
		zIndex: _,
		transitionConfig: P,
		_draggable: D,
		_alignCenter: O,
		_overflow: k,
		closing: v,
		penetrable: A
	};
}, pe = (...e) => (t) => {
	e.forEach((e) => {
		e.value = t;
	});
}, me = ["aria-level"], he = ["aria-label"], ge = ["id"], _e = /* @__PURE__ */ _({
	name: "ElDialogContent",
	__name: "dialog-content",
	props: ie,
	emits: ae,
	setup(t, { expose: r }) {
		let { t: i } = X(), { Close: o } = re, s = t, { dialogRef: l, headerRef: u, bodyId: p, ns: m, style: g } = a(Q), { focusTrapRef: _ } = a(q), S = pe(_, l), C = h(() => !!s.draggable), { resetPosition: T, updatePosition: E, isDragging: A } = G(l, u, C, h(() => !!s.overflow)), j = h(() => [
			m.b(),
			m.is("fullscreen", s.fullscreen),
			m.is("draggable", C.value),
			m.is("dragging", A.value),
			m.is("align-center", !!s.alignCenter),
			{ [m.m("center")]: s.center }
		]);
		return r({
			resetPosition: T,
			updatePosition: E
		}), (r, a) => (v(), f("div", {
			ref: c(S),
			class: e(j.value),
			style: y(c(g)),
			tabindex: "-1"
		}, [
			d("header", {
				ref_key: "headerRef",
				ref: u,
				class: e([
					c(m).e("header"),
					t.headerClass,
					{ "show-close": t.showClose }
				])
			}, [O(r.$slots, "header", {}, () => [d("span", {
				role: "heading",
				"aria-level": t.ariaLevel,
				class: e(c(m).e("title"))
			}, x(t.title), 11, me)]), t.showClose ? (v(), f("button", {
				key: 0,
				"aria-label": c(i)("el.dialog.close"),
				class: e(c(m).e("headerbtn")),
				type: "button",
				onClick: a[0] ||= (e) => r.$emit("close")
			}, [n(c(z), { class: e(c(m).e("close")) }, {
				default: b(() => [(v(), w(D(t.closeIcon || c(o))))]),
				_: 1
			}, 8, ["class"])], 10, he)) : k("v-if", !0)], 2),
			d("div", {
				id: c(p),
				class: e([c(m).e("body"), t.bodyClass])
			}, [O(r.$slots, "default")], 10, ge),
			r.$slots.footer ? (v(), f("footer", {
				key: 0,
				class: e([c(m).e("footer"), t.footerClass])
			}, [O(r.$slots, "footer")], 2)) : k("v-if", !0)
		], 6));
	}
}), ve = [
	"aria-label",
	"aria-labelledby",
	"aria-describedby"
], ye = P(/* @__PURE__ */ _({
	name: "ElDialog",
	inheritAttrs: !1,
	__name: "dialog",
	props: se,
	emits: ce,
	setup(t, { expose: r }) {
		let i = t, a = s();
		Y({
			scope: "el-dialog",
			from: "the title slot",
			replacement: "the header slot",
			version: "3.0.0",
			ref: "https://element-plus.org/en-US/component/dialog.html#slots"
		}, h(() => !!a.title));
		let o = B("dialog"), l = T(), f = T(), p = T(), { visible: _, titleId: x, bodyId: S, style: D, overlayDialogStyle: ee, rendered: M, transitionConfig: N, zIndex: P, _draggable: F, _alignCenter: I, _overflow: L, penetrable: R, handleClose: z, onModalClick: V, onOpenAutoFocus: H, onCloseAutoFocus: U, onCloseRequested: G, onFocusoutPrevented: te, bringToFront: q, closing: X } = fe(i, l);
		g(Q, {
			dialogRef: l,
			headerRef: f,
			bodyId: S,
			ns: o,
			rendered: M,
			style: D
		});
		let Z = W(V);
		return r({
			visible: _,
			dialogContentRef: p,
			resetPosition: () => {
				p.value?.resetPosition();
			},
			handleClose: z
		}), (r, i) => (v(), w(C, {
			to: t.appendTo,
			disabled: t.appendTo === "body" && !t.appendToBody
		}, [n(j, m(c(N), { persisted: "" }), {
			default: b(() => [u(n(c(K), {
				"custom-mask-event": "",
				mask: t.modal,
				"overlay-class": [
					t.modalClass ?? "",
					`${c(o).namespace.value}-modal-dialog`,
					c(o).is("penetrable", c(R))
				],
				"z-index": c(P)
			}, {
				default: b(() => [d("div", {
					role: "dialog",
					"aria-modal": "true",
					"aria-label": t.title || void 0,
					"aria-labelledby": t.title ? void 0 : c(x),
					"aria-describedby": c(S),
					class: e([`${c(o).namespace.value}-overlay-dialog`, c(o).is("closing", c(X))]),
					style: y(c(ee)),
					onClick: i[0] ||= (...e) => c(Z).onClick && c(Z).onClick(...e),
					onMousedown: i[1] ||= (...e) => c(Z).onMousedown && c(Z).onMousedown(...e),
					onMouseup: i[2] ||= (...e) => c(Z).onMouseup && c(Z).onMouseup(...e)
				}, [n(c(J), {
					loop: "",
					trapped: c(_),
					"focus-start-el": "container",
					onFocusAfterTrapped: c(H),
					onFocusAfterReleased: c(U),
					onFocusoutPrevented: c(te),
					onReleaseRequested: c(G)
				}, {
					default: b(() => [c(M) ? (v(), w(_e, m({
						key: 0,
						ref_key: "dialogContentRef",
						ref: p
					}, r.$attrs, {
						center: t.center,
						"align-center": c(I),
						"close-icon": t.closeIcon,
						draggable: c(F),
						overflow: c(L),
						fullscreen: t.fullscreen,
						"header-class": t.headerClass,
						"body-class": t.bodyClass,
						"footer-class": t.footerClass,
						"show-close": t.showClose,
						title: t.title,
						"aria-level": t.headerAriaLevel,
						onClose: c(z),
						onMousedown: c(q)
					}), E({
						header: b(() => [r.$slots.title ? O(r.$slots, "title", { key: 1 }) : O(r.$slots, "header", {
							key: 0,
							close: c(z),
							titleId: c(x),
							titleClass: c(o).e("title")
						})]),
						default: b(() => [O(r.$slots, "default")]),
						_: 2
					}, [r.$slots.footer ? {
						name: "footer",
						fn: b(() => [O(r.$slots, "footer")]),
						key: "0"
					} : void 0]), 1040, [
						"center",
						"align-center",
						"close-icon",
						"draggable",
						"overflow",
						"fullscreen",
						"header-class",
						"body-class",
						"footer-class",
						"show-close",
						"title",
						"aria-level",
						"onClose",
						"onMousedown"
					])) : k("v-if", !0)]),
					_: 3
				}, 8, [
					"trapped",
					"onFocusAfterTrapped",
					"onFocusAfterReleased",
					"onFocusoutPrevented",
					"onReleaseRequested"
				])], 46, ve)]),
				_: 3
			}, 8, [
				"mask",
				"overlay-class",
				"z-index"
			]), [[A, c(_)]])]),
			_: 3
		}, 16)], 8, ["to", "disabled"]));
	}
}));
//#endregion
export { Q as a, se as c, $ as i, ue as l, pe as n, le as o, fe as r, ce as s, ye as t };

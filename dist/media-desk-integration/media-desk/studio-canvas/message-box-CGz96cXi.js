import { $n as e, Bn as t, D as n, E as r, Hn as i, Ht as a, Jn as o, Pn as s, St as c, Tn as ee, Yt as l, Z as u, _ as d, b as f, ct as p, fn as m, g as h, gn as g, it as _, k as v, mt as y, nr as b, qt as x, rr as S, tt as C, v as w, vn as T, wt as E, xt as D, y as O } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { C as k, S as A, f as j, t as M, w as N } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { D as P, N as F, d as te } from "./css-CoqusTRR.js";
import { St as I, T as L, Tt as R, ct as z, kt as B, t as V } from "./css-CUtb0eh_.js";
import { o as ne } from "./dist-CViz-tab.js";
import { C as re, N as ie, i as ae, t as oe, w as se } from "./css-Db6J0MvD.js";
import { l as ce, t as le, u as H } from "./css-CFMUdYTC.js";
import { o as U } from "./use-form-item-DKCwLwtX.js";
import { n as ue, r as W } from "./icon-vPhpJWBP.js";
import { t as de } from "./validator-PDp_iVs9.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/directives/trap-focus/index.mjs
var G = "_trap-focus-children", K = [], q = (e) => {
	if (K.length === 0) return;
	let t = P(e), n = K[K.length - 1][G];
	if (n.length > 0 && t === F.tab) {
		if (n.length === 1) {
			e.preventDefault(), document.activeElement !== n[0] && n[0].focus();
			return;
		}
		let t = e.shiftKey, r = e.target === n[0], i = e.target === n[n.length - 1];
		r && t && (e.preventDefault(), n[n.length - 1].focus()), i && !t && (e.preventDefault(), n[0].focus());
	}
}, J = {
	beforeMount(e) {
		e[G] = I(e), K.push(e), K.length <= 1 && document.addEventListener("keydown", q);
	},
	updated(e) {
		C(() => {
			e[G] = I(e);
		});
	},
	unmounted() {
		K.shift(), K.length === 0 && document.removeEventListener("keydown", q);
	}
}, fe = v({
	name: "ElMessageBox",
	directives: { TrapFocus: J },
	components: {
		ElButton: le,
		ElFocusTrap: ce,
		ElInput: ae,
		ElOverlay: oe,
		ElIcon: V,
		...ue
	},
	inheritAttrs: !1,
	props: {
		buttonSize: {
			type: String,
			validator: de
		},
		modal: {
			type: Boolean,
			default: !0
		},
		lockScroll: {
			type: Boolean,
			default: !0
		},
		showClose: {
			type: Boolean,
			default: !0
		},
		closeOnClickModal: {
			type: Boolean,
			default: !0
		},
		closeOnPressEscape: {
			type: Boolean,
			default: !0
		},
		closeOnHashChange: {
			type: Boolean,
			default: !0
		},
		center: Boolean,
		draggable: Boolean,
		overflow: Boolean,
		roundButton: Boolean,
		container: {
			type: String,
			default: "body"
		},
		boxType: {
			type: String,
			default: ""
		}
	},
	emits: ["vanish", "action"],
	setup(e, { emit: n }) {
		let { locale: r, zIndex: i, ns: s, size: c } = te("message-box", h(() => e.buttonSize)), { t: l } = r, { nextZIndex: u } = i, d = T(!1), f = g({
			autofocus: !0,
			beforeClose: null,
			callback: null,
			cancelButtonText: "",
			cancelButtonClass: "",
			confirmButtonText: "",
			confirmButtonClass: "",
			cancelButtonType: "",
			confirmButtonType: "primary",
			customClass: "",
			customStyle: {},
			dangerouslyUseHTMLString: !1,
			distinguishCancelAndClose: !1,
			icon: "",
			closeIcon: "",
			inputPattern: null,
			inputPlaceholder: "",
			inputType: "text",
			inputValue: "",
			inputValidator: void 0,
			inputErrorMessage: "",
			message: "",
			modalFade: !0,
			modalClass: "",
			showCancelButton: !1,
			showConfirmButton: !0,
			type: "",
			title: void 0,
			showInput: !1,
			action: "",
			confirmButtonLoading: !1,
			cancelButtonLoading: !1,
			confirmButtonLoadingIcon: m(L),
			cancelButtonLoadingIcon: m(L),
			confirmButtonDisabled: !1,
			editorErrorMessage: "",
			validateError: !1,
			zIndex: u()
		}), v = h(() => {
			let e = f.type;
			return { [s.bm("icon", e)]: e && W[e] };
		}), y = U(), b = U(), x = h(() => {
			let e = f.type;
			return f.icon || e && W[e] || "";
		}), S = h(() => !!f.message), w = T(), E = T(), D = T(), O = T(), k = T(), A = h(() => f.confirmButtonClass);
		a(() => f.inputValue, async (t) => {
			await C(), e.boxType === "prompt" && t && R();
		}, { immediate: !0 }), a(() => d.value, (t) => {
			t && (e.boxType !== "prompt" && (f.autofocus ? D.value = k.value?.$el ?? w.value : D.value = w.value), f.zIndex = u()), e.boxType === "prompt" && (t ? C().then(() => {
				O.value && O.value.$el && (f.autofocus ? D.value = z() ?? w.value : D.value = w.value);
			}) : (f.editorErrorMessage = "", f.validateError = !1));
		});
		let { isDragging: j } = ie(w, E, h(() => e.draggable), h(() => e.overflow));
		p(async () => {
			await C(), e.closeOnHashChange && window.addEventListener("hashchange", M);
		}), _(() => {
			e.closeOnHashChange && window.removeEventListener("hashchange", M);
		});
		function M() {
			d.value && (d.value = !1, C(() => {
				f.action && n("action", f.action);
			}));
		}
		let N = () => {
			e.closeOnClickModal && I(f.distinguishCancelAndClose ? "close" : "cancel");
		}, P = re(N), F = (e) => {
			if (f.inputType !== "textarea" && !O.value?.isComposing) return e.preventDefault(), I("confirm");
		}, I = (t) => {
			(e.boxType !== "prompt" || t !== "confirm" || R()) && (f.action = t, f.beforeClose ? f.beforeClose?.(t, f, M) : M());
		}, R = () => {
			if (e.boxType === "prompt") {
				let e = f.inputPattern;
				if (e && !e.test(f.inputValue || "")) return f.editorErrorMessage = f.inputErrorMessage || l("el.messagebox.error"), f.validateError = !0, !1;
				let n = f.inputValidator;
				if (t(n)) {
					let e = n(f.inputValue);
					if (e === !1) return f.editorErrorMessage = f.inputErrorMessage || l("el.messagebox.error"), f.validateError = !0, !1;
					if (o(e)) return f.editorErrorMessage = e, f.validateError = !0, !1;
				}
			}
			return f.editorErrorMessage = "", f.validateError = !1, !0;
		}, z = () => {
			let e = O.value?.$refs;
			return e?.input ?? e?.textarea;
		}, B = () => {
			I("close");
		}, V = () => {
			e.closeOnPressEscape && B();
		};
		return e.lockScroll && se(d, { ns: s }), {
			...ee(f),
			ns: s,
			overlayEvent: P,
			visible: d,
			hasMessage: S,
			typeClass: v,
			contentId: y,
			inputId: b,
			btnSize: c,
			iconComponent: x,
			confirmButtonClasses: A,
			rootRef: w,
			focusStartRef: D,
			headerRef: E,
			inputRef: O,
			isDragging: j,
			confirmRef: k,
			doClose: M,
			handleClose: B,
			onCloseRequested: V,
			handleWrapperClick: N,
			handleInputEnter: F,
			handleAction: I,
			t: l
		};
	}
}), pe = ["aria-label", "aria-describedby"], me = ["aria-label"], he = ["id"];
function ge(t, i, a, o, s, ee) {
	let u = c("el-icon"), p = c("el-input"), m = c("el-button"), h = c("el-focus-trap"), g = c("el-overlay");
	return y(), w(M, {
		name: "fade-in-linear",
		onAfterLeave: i[11] ||= (e) => t.$emit("vanish"),
		persisted: ""
	}, {
		default: x(() => [l(n(g, {
			"z-index": t.zIndex,
			"overlay-class": [t.ns.is("message-box"), t.modalClass],
			mask: t.modal
		}, {
			default: x(() => [d("div", {
				role: "dialog",
				"aria-label": t.title,
				"aria-modal": "true",
				"aria-describedby": t.showInput ? void 0 : t.contentId,
				class: e(`${t.ns.namespace.value}-overlay-message-box`),
				onClick: i[8] ||= (...e) => t.overlayEvent.onClick && t.overlayEvent.onClick(...e),
				onMousedown: i[9] ||= (...e) => t.overlayEvent.onMousedown && t.overlayEvent.onMousedown(...e),
				onMouseup: i[10] ||= (...e) => t.overlayEvent.onMouseup && t.overlayEvent.onMouseup(...e)
			}, [n(h, {
				loop: "",
				trapped: t.visible,
				"focus-trap-el": t.rootRef,
				"focus-start-el": t.focusStartRef,
				onReleaseRequested: t.onCloseRequested
			}, {
				default: x(() => [d("div", {
					ref: "rootRef",
					class: e([
						t.ns.b(),
						t.customClass,
						t.ns.is("draggable", t.draggable),
						t.ns.is("dragging", t.isDragging),
						{ [t.ns.m("center")]: t.center }
					]),
					style: b(t.customStyle),
					tabindex: "-1",
					onClick: i[7] ||= N(() => {}, ["stop"])
				}, [
					t.title !== null && t.title !== void 0 ? (y(), f("div", {
						key: 0,
						ref: "headerRef",
						class: e([t.ns.e("header"), { "show-close": t.showClose }])
					}, [d("div", { class: e(t.ns.e("title")) }, [t.iconComponent && t.center ? (y(), w(u, {
						key: 0,
						class: e([t.ns.e("status"), t.typeClass])
					}, {
						default: x(() => [(y(), w(E(t.iconComponent)))]),
						_: 1
					}, 8, ["class"])) : O("v-if", !0), d("span", null, S(t.title), 1)], 2), t.showClose ? (y(), f("button", {
						key: 0,
						type: "button",
						class: e(t.ns.e("headerbtn")),
						"aria-label": t.t("el.messagebox.close"),
						onClick: i[0] ||= (e) => t.handleAction(t.distinguishCancelAndClose ? "close" : "cancel"),
						onKeydown: i[1] ||= k(N((e) => t.handleAction(t.distinguishCancelAndClose ? "close" : "cancel"), ["prevent"]), ["enter"])
					}, [n(u, { class: e(t.ns.e("close")) }, {
						default: x(() => [(y(), w(E(t.closeIcon || "close")))]),
						_: 1
					}, 8, ["class"])], 42, me)) : O("v-if", !0)], 2)) : O("v-if", !0),
					d("div", {
						id: t.contentId,
						class: e(t.ns.e("content"))
					}, [d("div", { class: e(t.ns.e("container")) }, [t.iconComponent && !t.center && t.hasMessage ? (y(), w(u, {
						key: 0,
						class: e([t.ns.e("status"), t.typeClass])
					}, {
						default: x(() => [(y(), w(E(t.iconComponent)))]),
						_: 1
					}, 8, ["class"])) : O("v-if", !0), t.hasMessage ? (y(), f("div", {
						key: 1,
						class: e(t.ns.e("message"))
					}, [D(t.$slots, "default", {}, () => [t.dangerouslyUseHTMLString ? (y(), w(E(t.showInput ? "label" : "p"), {
						key: 1,
						for: t.showInput ? t.inputId : void 0,
						innerHTML: t.message
					}, null, 8, ["for", "innerHTML"])) : (y(), w(E(t.showInput ? "label" : "p"), {
						key: 0,
						for: t.showInput ? t.inputId : void 0,
						textContent: S(t.message)
					}, null, 8, ["for", "textContent"]))])], 2)) : O("v-if", !0)], 2), l(d("div", { class: e(t.ns.e("input")) }, [n(p, {
						id: t.inputId,
						ref: "inputRef",
						modelValue: t.inputValue,
						"onUpdate:modelValue": i[2] ||= (e) => t.inputValue = e,
						type: t.inputType,
						placeholder: t.inputPlaceholder,
						"aria-invalid": t.validateError,
						class: e({ invalid: t.validateError }),
						onKeydown: k(t.handleInputEnter, ["enter"])
					}, null, 8, [
						"id",
						"modelValue",
						"type",
						"placeholder",
						"aria-invalid",
						"class",
						"onKeydown"
					]), d("div", {
						class: e(t.ns.e("errormsg")),
						style: b({ visibility: t.editorErrorMessage ? "visible" : "hidden" })
					}, S(t.editorErrorMessage), 7)], 2), [[A, t.showInput]])], 10, he),
					t.showCancelButton || t.showConfirmButton ? (y(), f("div", {
						key: 1,
						class: e(t.ns.e("btns"))
					}, [t.showCancelButton ? (y(), w(m, {
						key: 0,
						type: t.cancelButtonType === "text" ? "" : t.cancelButtonType,
						text: t.cancelButtonType === "text",
						loading: t.cancelButtonLoading,
						"loading-icon": t.cancelButtonLoadingIcon,
						class: e([t.cancelButtonClass]),
						round: t.roundButton,
						size: t.btnSize,
						onClick: i[3] ||= (e) => t.handleAction("cancel"),
						onKeydown: i[4] ||= k(N((e) => t.handleAction("cancel"), ["prevent"]), ["enter"])
					}, {
						default: x(() => [r(S(t.cancelButtonText || t.t("el.messagebox.cancel")), 1)]),
						_: 1
					}, 8, [
						"type",
						"text",
						"loading",
						"loading-icon",
						"class",
						"round",
						"size"
					])) : O("v-if", !0), l(n(m, {
						ref: "confirmRef",
						type: t.confirmButtonType === "text" ? "" : t.confirmButtonType,
						text: t.confirmButtonType === "text",
						loading: t.confirmButtonLoading,
						"loading-icon": t.confirmButtonLoadingIcon,
						class: e([t.confirmButtonClasses]),
						round: t.roundButton,
						disabled: t.confirmButtonDisabled,
						size: t.btnSize,
						onClick: i[5] ||= (e) => t.handleAction("confirm"),
						onKeydown: i[6] ||= k(N((e) => t.handleAction("confirm"), ["prevent"]), ["enter"])
					}, {
						default: x(() => [r(S(t.confirmButtonText || t.t("el.messagebox.confirm")), 1)]),
						_: 1
					}, 8, [
						"type",
						"text",
						"loading",
						"loading-icon",
						"class",
						"round",
						"disabled",
						"size"
					]), [[A, t.showConfirmButton]])], 2)) : O("v-if", !0)
				], 6)]),
				_: 3
			}, 8, [
				"trapped",
				"focus-trap-el",
				"focus-start-el",
				"onReleaseRequested"
			])], 42, pe)]),
			_: 3
		}, 8, [
			"z-index",
			"overlay-class",
			"mask"
		]), [[A, t.visible]])]),
		_: 3
	});
}
var _e = /* @__PURE__ */ H(fe, [["render", ge]]), Y = /* @__PURE__ */ new Map(), X = (e) => {
	let t = document.body;
	return e.appendTo && (o(e.appendTo) && (t = document.querySelector(e.appendTo)), R(e.appendTo) && (t = e.appendTo), R(t) || (z("ElMessageBox", "the appendTo option is not an HTMLElement. Falling back to document.body."), t = document.body)), t;
}, Z = (e, t) => {
	let n = e.component?.proxy;
	return () => n.handleAction(t);
}, ve = (e, r, i = null) => {
	let a = n(_e, e, t(e.message) || u(e.message) ? { default: t(e.message) ? () => e.message({
		confirm: Z(a, "confirm"),
		cancel: Z(a, "cancel"),
		close: Z(a, "close")
	}) : () => e.message } : null);
	return a.appContext = i, j(a, r), X(e).appendChild(r.firstElementChild), a.component;
}, ye = () => document.createElement("div"), be = (e, t) => {
	let n = ye();
	e.onVanish = () => {
		j(null, n), Y.delete(a);
	}, e.onAction = (t) => {
		let n = Y.get(a), i;
		i = e.showInput ? {
			value: a.inputValue,
			action: t
		} : t, e.callback ? e.callback(i, r.proxy) : t === "cancel" || t === "close" ? e.distinguishCancelAndClose && t !== "cancel" ? n.reject("close") : n.reject("cancel") : n.resolve(i);
	};
	let r = ve(e, n, t), a = r.proxy;
	for (let t in e) s(e, t) && !s(a.$props, t) && (a[t] = t === "closeIcon" && i(e[t]) ? m(e[t]) : e[t]);
	return a.visible = !0, a;
};
function Q(e, t = null) {
	if (!ne) return Promise.reject();
	let n;
	return o(e) || u(e) ? e = { message: e } : n = e.callback, new Promise((r, i) => {
		let a = be(e, t ?? Q._context);
		Y.set(a, {
			options: e,
			callback: n,
			resolve: r,
			reject: i
		});
	});
}
var xe = [
	"alert",
	"confirm",
	"prompt"
], Se = {
	alert: {
		closeOnPressEscape: !1,
		closeOnClickModal: !1
	},
	confirm: { showCancelButton: !0 },
	prompt: {
		showCancelButton: !0,
		showInput: !0
	}
};
xe.forEach((e) => {
	Q[e] = Ce(e);
});
function Ce(e) {
	return (t, n, r, a) => {
		let o = "";
		return i(n) ? (r = n, o = "") : o = B(n) ? "" : n, Q(Object.assign({
			title: o,
			message: t,
			type: "",
			...Se[e]
		}, r, { boxType: e }), a);
	};
}
Q.close = () => {
	Y.forEach((e, t) => {
		t.doClose();
	}), Y.clear();
}, Q._context = null;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/message-box/index.mjs
var $ = Q;
$.install = (e) => {
	$._context = e._context, e.config.globalProperties.$msgbox = $, e.config.globalProperties.$messageBox = $, e.config.globalProperties.$alert = $.alert, e.config.globalProperties.$confirm = $.confirm, e.config.globalProperties.$prompt = $.prompt;
};
var we = $;
//#endregion
export { J as n, we as t };

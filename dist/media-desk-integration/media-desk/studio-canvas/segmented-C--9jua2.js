import { $n as e, An as t, B as n, D as r, Dn as i, E as a, Hn as o, Ht as s, J as c, Jn as l, L as u, Lt as d, Nt as f, On as p, Rn as m, Yt as h, Z as g, _, at as v, b as y, bt as b, ct as x, et as S, g as C, gn as w, gt as T, it as E, k as D, mt as O, nr as k, o as ee, pt as A, qt as j, rr as M, tt as N, un as te, v as P, vn as F, wt as I, xn as L, xt as R, y as z } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as ne, w as re, x as ie } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { D as B, M as V, N as H, g as U, j as ae } from "./css-CoqusTRR.js";
import { n as oe, r as W, t as G } from "./event-Da5h3Aj4.js";
import { A as se, Dt as K, G as ce, J as le, Z as ue, _ as de, a as fe, dt as q, ft as J, i as pe, it as me, kt as Y, lt as he, m as ge, st as _e, t as X, tt as Z, wt as ve } from "./css-CUtb0eh_.js";
import { d as ye, g as Q, i as $, l as be, v as xe } from "./dist-uNppaOZK.js";
import { t as Se } from "./omit-DJv1WCF9.js";
import { F as Ce, I as we, M as Te, P as Ee, b as De, j as Oe, x as ke } from "./css-Db6J0MvD.js";
import { b as Ae, d as je, v as Me } from "./css-Bn5Ipzhv.js";
import { t as Ne } from "./isUndefined-CbPpEX1g.js";
import { t as Pe } from "./css-CodO6Lu6.js";
import { n as Fe, r as Ie } from "./use-form-common-props-E4JlmLGb.js";
import { i as Le, n as Re, o as ze, t as Be } from "./use-form-item-DKCwLwtX.js";
import { t as Ve } from "./vnode-6JppdobP.js";
import { a as He, i as Ue } from "./icon-vPhpJWBP.js";
import { r as We, t as Ge } from "./tag-Br_HbsG5.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-ordered-children/index.mjs
var Ke = (e, t, n) => Ve(e.subTree).filter((e) => g(e) && e.type?.name === t && !!e.component).map((e) => e.component.uid).map((e) => n[e]).filter((e) => !!e), qe = (e, t) => {
	let r = L({}), a = L([]), o = /* @__PURE__ */ new WeakMap(), s = (e) => {
		r.value[e.uid] = e, i(r), x(() => {
			let t = e.getVnode().el, n = t.parentNode;
			if (!o.has(n)) {
				o.set(n, []);
				let e = n.insertBefore.bind(n);
				n.insertBefore = (t, a) => (o.get(n).some((e) => t === e || a === e) && i(r), e(t, a));
			}
			o.get(n).push(t);
		});
	}, c = (e) => {
		delete r.value[e.uid], i(r);
		let t = e.getVnode().el, n = t.parentNode, a = o.get(n), s = a.indexOf(t);
		a.splice(s, 1);
	}, l = () => {
		a.value = Ke(e, t, r.value);
	}, u = (e) => e.render();
	return {
		children: a,
		addChild: s,
		removeChild: c,
		ChildrenSorter: D({ setup(e, { slots: t }) {
			return () => (l(), t.default ? n(u, { render: t.default }) : null);
		} })
	};
}, Je = ({ atEndEdge: e, atStartEdge: t, layout: n }, r) => {
	let i, a = 0, o = (n) => n < 0 && t.value || n > 0 && e.value;
	return {
		hasReachedEdge: o,
		onWheel: (e) => {
			Oe(i);
			let { deltaX: t, deltaY: s } = e;
			e.shiftKey && s !== 0 && (t = s, s = 0);
			let c = n.value === "horizontal" ? t : s;
			o(c) || (a += c, !V() && c !== 0 && e.preventDefault(), i = Te(() => {
				r(a), a = 0;
			}));
		}
	};
}, Ye = (e) => {
	let t = 0, n = e;
	for (; n;) t += n.offsetTop, n = n.offsetParent;
	return t;
}, Xe = (e, t) => Math.abs(Ye(e) - Ye(t)), Ze = (e) => {
	let t, n;
	return e.type === "touchend" ? (n = e.changedTouches[0].clientY, t = e.changedTouches[0].clientX) : e.type.startsWith("touch") ? (n = e.touches[0].clientY, t = e.touches[0].clientX) : (n = e.clientY, t = e.clientX), {
		clientX: t,
		clientY: n
	};
}, Qe = q({
	modelValue: { type: J(Array) },
	max: Number,
	tagType: {
		...We.type,
		default: "info"
	},
	tagEffect: We.effect,
	effect: {
		type: J(String),
		default: "light"
	},
	trigger: {
		type: J(String),
		default: H.enter
	},
	draggable: Boolean,
	delimiter: {
		type: [String, RegExp],
		default: ""
	},
	size: ue,
	clearable: Boolean,
	clearIcon: {
		type: He,
		default: ge
	},
	disabled: {
		type: Boolean,
		default: void 0
	},
	validateEvent: {
		type: Boolean,
		default: !0
	},
	readonly: Boolean,
	autofocus: Boolean,
	id: {
		type: String,
		default: void 0
	},
	tabindex: {
		type: [String, Number],
		default: 0
	},
	maxlength: { type: [String, Number] },
	minlength: { type: [String, Number] },
	placeholder: String,
	autocomplete: {
		type: J(String),
		default: "off"
	},
	saveOnBlur: {
		type: Boolean,
		default: !0
	},
	collapseTags: Boolean,
	collapseTagsTooltip: Boolean,
	maxCollapseTags: {
		type: Number,
		default: 1
	},
	ariaLabel: String
}), $e = {
	[W]: (e) => m(e) || Y(e),
	[G]: (e) => m(e) || Y(e),
	[oe]: (e) => l(e),
	"add-tag": (e) => l(e) || m(e),
	"remove-tag": (e, t) => l(e) && K(t),
	"drag-tag": (e, t, n) => K(e) && K(t) && l(n),
	focus: (e) => e instanceof FocusEvent,
	blur: (e) => e instanceof FocusEvent,
	clear: () => !0
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/input-tag/src/composables/use-drag-tag.mjs
function et({ wrapperRef: e, handleDragged: t, afterDragged: n }) {
	let r = Z("input-tag"), i = L(), a = F(!1), o, s, c, l;
	function u(e) {
		return `.${r.e("inner")} .${r.namespace.value}-tag:nth-child(${e + 1})`;
	}
	function d(t, n) {
		o = n, s = e.value.querySelector(u(n)), s && (s.style.opacity = "0.5"), t.dataTransfer.effectAllowed = "move";
	}
	function f(t, n) {
		if (c = n, t.preventDefault(), t.dataTransfer.dropEffect = "move", Y(o) || o === n) {
			a.value = !1;
			return;
		}
		let s = e.value.querySelector(u(n)).getBoundingClientRect(), d = o + 1 !== n, f = o - 1 !== n, p = t.clientX - s.left, m = d ? f ? .5 : 1 : -1, h = f ? d ? .5 : 0 : 1;
		l = p <= s.width * m ? "before" : p > s.width * h ? "after" : void 0;
		let g = e.value.querySelector(`.${r.e("inner")}`), _ = g.getBoundingClientRect(), v = Number.parseFloat(me(g, "gap")) / 2, y = s.top - _.top, b = -9999;
		if (l === "before") b = Math.max(s.left - _.left - v, Math.floor(-v / 2));
		else if (l === "after") {
			let e = s.right - _.left;
			b = e + (_.width === e ? Math.floor(v / 2) : v);
		}
		_e(i.value, {
			top: `${y}px`,
			left: `${b}px`
		}), a.value = !!l;
	}
	function p(e) {
		e.preventDefault(), s && (s.style.opacity = ""), l && !Y(o) && !Y(c) && o !== c && t(o, c, l), a.value = !1, o = void 0, s = null, c = void 0, l = void 0, n?.();
	}
	return {
		dropIndicatorRef: i,
		showDropIndicator: a,
		handleDragStart: d,
		handleDragOver: f,
		handleDragEnd: p
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/input-tag/src/composables/use-hovering.mjs
function tt() {
	let e = F(!1);
	return {
		hovering: e,
		handleMouseEnter: () => {
			e.value = !0;
		},
		handleMouseLeave: () => {
			e.value = !1;
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/input-tag/src/composables/use-input-tag.mjs
function nt({ props: e, emit: n, formItem: r }) {
	let i = Fe(), a = Ie(), o = L(), c = F(), l = F(), u = C(() => ["small"].includes(a.value) ? "small" : "default"), d = C(() => e.modelValue?.length ? void 0 : e.placeholder), f = C(() => !(e.readonly || i.value)), p = C(() => !Y(e.max) && (e.modelValue?.length ?? 0) >= e.max), m = C(() => e.collapseTags ? e.modelValue?.slice(0, e.maxCollapseTags) : e.modelValue), h = C(() => e.collapseTags ? e.modelValue?.slice(e.maxCollapseTags) : []), g = (t) => {
		let r = [...e.modelValue ?? [], ...we(t)];
		n(W, r), n(G, r), n("add-tag", t), c.value = void 0;
	}, _ = (t) => {
		let n = t.split(e.delimiter), r = n.length > 1 ? n.map((e) => e.trim()).filter(Boolean) : [];
		if (e.max) {
			let t = e.max - (e.modelValue?.length ?? 0);
			r.splice(t);
		}
		return r.length === 1 ? r[0] : r;
	}, v = (t) => {
		let r = t.clipboardData?.getData("text");
		if (e.readonly || p.value || !e.delimiter || !r) return;
		let { selectionStart: i = 0, selectionEnd: a = 0, value: o } = t.target, s = o.slice(0, i) + r + o.slice(a), c = _(s);
		c.length && (g(c), n(oe, s), t.preventDefault());
	}, y = (t) => {
		if (p.value) {
			c.value = void 0;
			return;
		}
		if (!A.value) {
			if (e.delimiter && c.value) {
				let e = _(c.value);
				e.length && g(e);
			}
			n(oe, t.target.value);
		}
	}, b = (t) => {
		if (!A.value) switch (B(t)) {
			case e.trigger:
				t.preventDefault(), t.stopPropagation(), S();
				break;
			case H.numpadEnter:
				e.trigger === H.enter && (t.preventDefault(), t.stopPropagation(), S());
				break;
			case H.backspace: !c.value && e.modelValue?.length && (t.preventDefault(), t.stopPropagation(), w(e.modelValue.length - 1));
		}
	}, x = (t) => {
		if (!A.value && ae()) switch (B(t)) {
			case H.space: e.trigger === H.space && (t.preventDefault(), t.stopPropagation(), S());
		}
	}, S = () => {
		let e = c.value?.trim();
		e && !p.value && g(e);
	}, w = (t) => {
		let r = (e.modelValue ?? []).slice(), [i] = r.splice(t, 1);
		n(W, r), n(G, r), n("remove-tag", i, t);
	}, T = () => {
		c.value = void 0, n(W, void 0), n(G, void 0), n("clear");
	}, E = (t, r, i) => {
		let a = (e.modelValue ?? []).slice(), [o] = a.splice(t, 1), s = r > t && i === "before" ? -1 : +(r < t && i === "after");
		a.splice(r + s, 0, o), n(W, a), n(G, a), n("drag-tag", t, r + s, o);
	}, D = () => {
		o.value?.focus();
	}, O = () => {
		o.value?.blur();
	}, { wrapperRef: k, isFocused: ee } = ke(o, {
		disabled: i,
		beforeBlur(e) {
			return l.value?.isFocusInsideContent(e);
		},
		afterBlur() {
			e.saveOnBlur ? S() : c.value = void 0, e.validateEvent && r?.validate?.("blur").catch(t);
		}
	}), { isComposing: A, handleCompositionStart: j, handleCompositionUpdate: M, handleCompositionEnd: N } = De({ afterComposition: y });
	return s(() => e.modelValue, () => {
		e.validateEvent && r?.validate?.(G).catch(t);
	}), {
		inputRef: o,
		wrapperRef: k,
		tagTooltipRef: l,
		isFocused: ee,
		isComposing: A,
		inputValue: c,
		size: a,
		tagSize: u,
		placeholder: d,
		closable: f,
		disabled: i,
		inputLimit: p,
		showTagList: m,
		collapseTagList: h,
		handleDragged: E,
		handlePaste: v,
		handleInput: y,
		handleKeydown: b,
		handleKeyup: x,
		handleAddTag: S,
		handleRemoveTag: w,
		handleClear: T,
		handleCompositionStart: j,
		handleCompositionUpdate: M,
		handleCompositionEnd: N,
		focus: D,
		blur: O
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/input-tag/src/composables/use-input-tag-dom.mjs
function rt({ props: e, isFocused: t, hovering: n, disabled: r, inputValue: i, size: a, validateState: o, validateIcon: s, needStatusIcon: c }) {
	let l = f(), u = d(), p = Z("input-tag"), m = Z("input"), h = F(), g = F(), _ = C(() => [
		p.b(),
		p.is("focused", t.value),
		p.is("hovering", n.value),
		p.is("disabled", r.value),
		p.m(a.value),
		p.e("wrapper"),
		l.class
	]), v = C(() => [l.style]), y = C(() => [
		p.e("inner"),
		p.is("draggable", e.draggable),
		p.is("left-space", !e.modelValue?.length && !u.prefix),
		p.is("right-space", !e.modelValue?.length && !x.value)
	]), b = C(() => e.clearable && !r.value && !e.readonly && (e.modelValue?.length || i.value) && (t.value || n.value)), x = C(() => u.suffix || b.value || o.value && s.value && c.value), S = w({
		innerWidth: 0,
		collapseItemWidth: 0
	}), T = () => {
		if (!g.value) return 0;
		let e = window.getComputedStyle(g.value);
		return Number.parseFloat(e.gap || "6px");
	}, E = () => {
		S.innerWidth = Number.parseFloat(window.getComputedStyle(g.value).width);
	}, D = () => {
		S.collapseItemWidth = h.value.getBoundingClientRect().width;
	}, O = C(() => {
		if (!e.collapseTags) return {};
		let t = T(), n = t + 11, r = h.value && e.maxCollapseTags === 1 ? S.innerWidth - S.collapseItemWidth - t - n : S.innerWidth - n;
		return { maxWidth: `${Math.max(r, 0)}px` };
	});
	return Q(g, E), Q(h, D), {
		ns: p,
		nsInput: m,
		containerKls: _,
		containerStyle: v,
		innerKls: y,
		showClear: b,
		showSuffix: x,
		tagStyle: O,
		collapseItemRef: h,
		innerRef: g
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/input-tag/src/input-tag.vue_vue_type_script_setup_true_lang.mjs
var it = [
	"id",
	"minlength",
	"maxlength",
	"disabled",
	"readonly",
	"autocomplete",
	"tabindex",
	"placeholder",
	"autofocus",
	"ariaLabel"
], at = ["textContent"], ot = ce(/* @__PURE__ */ D({
	name: "ElInputTag",
	inheritAttrs: !1,
	__name: "input-tag",
	props: Qe,
	emits: $e,
	setup(n, { expose: i, emit: o }) {
		let s = n, c = o, l = Ee(), u = d(), { form: f, formItem: m } = Be(), { inputId: g } = Re(s, { formItemContext: m }), v = C(() => f?.statusIcon ?? !1), x = C(() => m?.validateState || ""), w = C(() => x.value && Ue[x.value]), { inputRef: T, wrapperRef: E, tagTooltipRef: D, isFocused: A, inputValue: N, size: F, tagSize: L, placeholder: B, closable: V, disabled: H, showTagList: U, collapseTagList: ae, handleDragged: oe, handlePaste: W, handleInput: G, handleKeydown: se, handleKeyup: K, handleRemoveTag: ce, handleClear: le, handleCompositionStart: ue, handleCompositionUpdate: de, handleCompositionEnd: fe, focus: q, blur: J } = nt({
			props: s,
			emit: c,
			formItem: m
		}), { hovering: pe, handleMouseEnter: me, handleMouseLeave: Y } = tt(), { calculatorRef: he, inputStyle: ge } = Ae(), { dropIndicatorRef: _e, showDropIndicator: Z, handleDragStart: ve, handleDragOver: ye, handleDragEnd: Q } = et({
			wrapperRef: E,
			handleDragged: oe,
			afterDragged: q
		}), { ns: $, nsInput: be, containerKls: xe, containerStyle: Se, innerKls: Ce, showClear: we, showSuffix: Te, tagStyle: De, collapseItemRef: Oe, innerRef: ke } = rt({
			props: s,
			hovering: pe,
			isFocused: A,
			inputValue: N,
			disabled: H,
			size: F,
			validateState: x,
			validateIcon: w,
			needStatusIcon: v
		});
		return i({
			focus: q,
			blur: J
		}), (i, o) => (O(), y("div", {
			ref_key: "wrapperRef",
			ref: E,
			class: e(p(xe)),
			style: k(p(Se)),
			onMouseenter: o[9] ||= (...e) => p(me) && p(me)(...e),
			onMouseleave: o[10] ||= (...e) => p(Y) && p(Y)(...e)
		}, [
			p(u).prefix ? (O(), y("div", {
				key: 0,
				class: e(p($).e("prefix"))
			}, [R(i.$slots, "prefix")], 2)) : z("v-if", !0),
			_("div", {
				ref_key: "innerRef",
				ref: ke,
				class: e(p(Ce))
			}, [
				(O(!0), y(ee, null, b(p(U), (e, t) => (O(), P(p(Ge), {
					key: t,
					size: p(L),
					closable: p(V),
					type: n.tagType,
					effect: n.tagEffect,
					draggable: p(V) && n.draggable,
					style: k(p(De)),
					"disable-transitions": "",
					onClose: (e) => p(ce)(t),
					onDragstart: (e) => p(ve)(e, t),
					onDragover: (e) => p(ye)(e, t),
					onDragend: p(Q),
					onDrop: o[0] ||= re(() => {}, ["stop"])
				}, {
					default: j(() => [R(i.$slots, "tag", {
						value: e,
						index: t
					}, () => [a(M(e), 1)])]),
					_: 2
				}, 1032, [
					"size",
					"closable",
					"type",
					"effect",
					"draggable",
					"style",
					"onClose",
					"onDragstart",
					"onDragover",
					"onDragend"
				]))), 128)),
				n.collapseTags && n.modelValue && n.modelValue.length > n.maxCollapseTags ? (O(), P(p(Pe), {
					key: 0,
					ref_key: "tagTooltipRef",
					ref: D,
					disabled: !n.collapseTagsTooltip,
					"fallback-placements": [
						"bottom",
						"top",
						"right",
						"left"
					],
					effect: n.effect,
					placement: "bottom"
				}, {
					default: j(() => [_("div", {
						ref_key: "collapseItemRef",
						ref: Oe,
						class: e(p($).e("collapse-tag"))
					}, [r(p(Ge), {
						closable: !1,
						size: p(L),
						type: n.tagType,
						effect: n.tagEffect,
						"disable-transitions": ""
					}, {
						default: j(() => [a(" + " + M(n.modelValue.length - n.maxCollapseTags), 1)]),
						_: 1
					}, 8, [
						"size",
						"type",
						"effect"
					])], 2)]),
					content: j(() => [_("div", { class: e(p($).e("input-tag-list")) }, [(O(!0), y(ee, null, b(p(ae), (e, t) => (O(), P(p(Ge), {
						key: t,
						size: p(L),
						closable: p(V),
						type: n.tagType,
						effect: n.tagEffect,
						"disable-transitions": "",
						onClose: (e) => p(ce)(t + n.maxCollapseTags)
					}, {
						default: j(() => [R(i.$slots, "tag", {
							value: e,
							index: t + n.maxCollapseTags
						}, () => [a(M(e), 1)])]),
						_: 2
					}, 1032, [
						"size",
						"closable",
						"type",
						"effect",
						"onClose"
					]))), 128))], 2)]),
					_: 3
				}, 8, ["disabled", "effect"])) : z("v-if", !0),
				_("div", { class: e(p($).e("input-wrapper")) }, [h(_("input", S({
					id: p(g),
					ref_key: "inputRef",
					ref: T,
					"onUpdate:modelValue": o[1] ||= (e) => te(N) ? N.value = e : null
				}, p(l), {
					type: "text",
					minlength: n.minlength,
					maxlength: n.maxlength,
					disabled: p(H),
					readonly: n.readonly,
					autocomplete: n.autocomplete,
					tabindex: n.tabindex,
					placeholder: p(B),
					autofocus: n.autofocus,
					ariaLabel: n.ariaLabel,
					class: p($).e("input"),
					style: p(ge),
					onCompositionstart: o[2] ||= (...e) => p(ue) && p(ue)(...e),
					onCompositionupdate: o[3] ||= (...e) => p(de) && p(de)(...e),
					onCompositionend: o[4] ||= (...e) => p(fe) && p(fe)(...e),
					onPaste: o[5] ||= (...e) => p(W) && p(W)(...e),
					onInput: o[6] ||= (...e) => p(G) && p(G)(...e),
					onKeydown: o[7] ||= (...e) => p(se) && p(se)(...e),
					onKeyup: o[8] ||= (...e) => p(K) && p(K)(...e)
				}), null, 16, it), [[ie, p(N)]]), _("span", {
					ref_key: "calculatorRef",
					ref: he,
					"aria-hidden": "true",
					class: e(p($).e("input-calculator")),
					textContent: M(p(N))
				}, null, 10, at)], 2),
				h(_("div", {
					ref_key: "dropIndicatorRef",
					ref: _e,
					class: e(p($).e("drop-indicator"))
				}, null, 2), [[ne, p(Z)]])
			], 2),
			p(Te) ? (O(), y("div", {
				key: 1,
				class: e(p($).e("suffix"))
			}, [
				R(i.$slots, "suffix"),
				p(we) ? (O(), P(p(X), {
					key: 0,
					class: e([p($).e("icon"), p($).e("clear")]),
					onMousedown: re(p(t), ["prevent"]),
					onClick: p(le)
				}, {
					default: j(() => [(O(), P(I(n.clearIcon)))]),
					_: 1
				}, 8, [
					"class",
					"onMousedown",
					"onClick"
				])) : z("v-if", !0),
				x.value && w.value && v.value ? (O(), P(p(X), {
					key: 1,
					class: e([
						p(be).e("icon"),
						p(be).e("validateIcon"),
						p(be).is("loading", x.value === "validating")
					])
				}, {
					default: j(() => [(O(), P(I(w.value)))]),
					_: 1
				}, 8, ["class"])) : z("v-if", !0)
			], 2)) : z("v-if", !0)
		], 38));
	}
})), st = Symbol("tabsRootContextKey"), ct = q({
	tabs: {
		type: J(Array),
		default: () => U([])
	},
	tabRefs: {
		type: J(Object),
		default: () => U({})
	}
}), lt = "ElTabBar", ut = /* @__PURE__ */ D({
	name: lt,
	__name: "tab-bar",
	props: ct,
	setup(t, { expose: n }) {
		let r = t, i = c(st);
		i || he(lt, "<el-tabs><el-tab-bar /></el-tabs>");
		let a = Z("tabs"), o = F(), l = F(), u = F(!1), d = C(() => u.value ? l.value : {
			...l.value,
			transition: "none"
		}), f = C(() => Y(i.props.defaultValue) || !!l.value?.transform), m = () => {
			let e = 0, t = 0, n = ["top", "bottom"].includes(i.props.tabPosition) ? "width" : "height", a = n === "width" ? "x" : "y", o = a === "x" ? "left" : "top";
			return r.tabs.every((i) => {
				if (Y(i.paneName)) return !1;
				let a = r.tabRefs[i.paneName];
				if (!a) return !1;
				if (!i.active) return !0;
				e = a[`offset${Me(o)}`], t = a[`client${Me(n)}`];
				let s = window.getComputedStyle(a);
				return n === "width" && (t -= Number.parseFloat(s.paddingLeft) + Number.parseFloat(s.paddingRight), e += Number.parseFloat(s.paddingLeft)), !1;
			}), {
				[n]: `${t}px`,
				transform: `translate${Me(a)}(${e}px)`
			};
		}, h = () => {
			l.value = m(), u.value || Te(() => Te(() => {
				u.value = !0;
			}));
		}, g = [], _ = () => {
			g.forEach((e) => e.stop()), g.length = 0, Object.values(r.tabRefs).forEach((e) => {
				g.push(Q(e, h));
			});
		};
		s(() => r.tabs, async () => {
			await N(), h(), _();
		}, { immediate: !0 });
		let v = Q(o, () => h());
		return E(() => {
			g.forEach((e) => e.stop()), g.length = 0, v.stop();
		}), n({
			ref: o,
			update: h
		}), (t, n) => (O(), y("div", {
			ref_key: "barRef",
			ref: o,
			class: e([
				p(a).e("active-bar"),
				p(a).is(p(i).props.tabPosition),
				p(a).is("hidden", !f.value)
			]),
			style: k(d.value)
		}, null, 6));
	}
}), dt = 5, ft = ({ scrollable: e, navOffset: t, navSize: n, navContainerSize: r, isHorizontal: i }) => {
	let a = F(!1), o = C(() => Math.max(n.value - r.value, 0)), s, c, l = (n) => {
		if (!e.value || n.touches.length !== 1) return;
		let { clientX: r, clientY: i } = Ze(n);
		s = {
			startX: r,
			startY: i,
			startOffset: t.value
		}, c = void 0;
	}, u = (n) => {
		if (!s || !e.value) return;
		if (n.touches.length !== 1) {
			d();
			return;
		}
		let { clientX: r, clientY: l } = Ze(n), u = s.startX - r, f = s.startY - l, p = i.value ? u : f, m = i.value ? f : u, h = Math.abs(p), g = Math.abs(m);
		if (Ne(c)) {
			if (Math.max(h, g) <= dt) return;
			c = h > g;
		}
		if (!c) return;
		let _ = Ce(s.startOffset + p, 0, o.value);
		o.value <= 0 || _ === t.value || !n.cancelable || (n.preventDefault(), a.value = !0, t.value = _);
	}, d = () => {
		s = void 0, c = void 0, a.value = !1;
	};
	return {
		isTouchScrolling: a,
		handleTouchStart: l,
		handleTouchMove: u,
		handleTouchEnd: d
	};
}, pt = q({
	panes: {
		type: J(Array),
		default: () => U([])
	},
	currentName: {
		type: [String, Number],
		default: ""
	},
	editable: Boolean,
	type: {
		type: String,
		values: [
			"card",
			"border-card",
			""
		],
		default: ""
	},
	stretch: Boolean,
	tabindex: {
		type: [String, Number],
		default: void 0
	}
}), mt = {
	tabClick: (e, t, n) => n instanceof Event,
	tabRemove: (e, t) => t instanceof Event
}, ht = "ElTabNav", gt = /* @__PURE__ */ D({
	name: ht,
	props: pt,
	emits: mt,
	setup(e, { expose: t, emit: n }) {
		let a = c(st);
		a || he(ht, "<el-tabs><tab-nav /></el-tabs>");
		let o = Z("tabs"), l = be(), u = xe(), d = F(), f = F(), p = F(), m = F({}), h = F(), g = F(!1), _ = F(0), v = F(!1), y = F(!0), b = F(!1), S = L(), w = C(() => ["top", "bottom"].includes(a.props.tabPosition)), T = C(() => w.value ? "width" : "height"), E = C(() => {
			let e = T.value === "width" ? "X" : "Y";
			return {
				transition: b.value || I.value ? "none" : void 0,
				transform: `translate${e}(-${_.value}px)`
			};
		}), { width: D, height: O } = ye(d), { width: k, height: ee } = ye(f, {
			width: 0,
			height: 0
		}, { box: "border-box" }), j = C(() => w.value ? D.value : O.value), M = C(() => w.value ? k.value : ee.value), { onWheel: te } = Je({
			atStartEdge: C(() => _.value <= 0),
			atEndEdge: C(() => M.value - _.value <= j.value),
			layout: C(() => w.value ? "horizontal" : "vertical")
		}, (e) => {
			_.value = Ce(_.value + e, 0, M.value - j.value);
		}), P = (e) => {
			b.value = !0, te(e), Te(() => {
				b.value = !1;
			});
		}, { isTouchScrolling: I, handleTouchStart: R, handleTouchMove: z, handleTouchEnd: ne } = ft({
			scrollable: g,
			navOffset: _,
			navSize: M,
			navContainerSize: j,
			isHorizontal: w
		}), re = () => {
			if (!d.value) return;
			let e = d.value.getBoundingClientRect()[T.value], t = _.value;
			t && (_.value = t > e ? t - e : 0);
		}, ie = () => {
			if (!d.value || !f.value) return;
			let e = f.value.getBoundingClientRect()[T.value], t = d.value.getBoundingClientRect()[T.value], n = _.value;
			je(e - n, t) && (_.value = e - n > t * 2 ? n + t : e - t);
		}, V = async () => {
			let t = f.value;
			if (!g.value || !p.value || !d.value || !t) return;
			await N();
			let n = m.value[e.currentName];
			if (!n) return;
			let r = d.value, i = n.getBoundingClientRect(), a = r.getBoundingClientRect(), o = a.left + 1, s = a.right - 1, c = t.getBoundingClientRect(), l = w.value ? c.width - a.width : c.height - a.height, u = _.value, h = u;
			w.value ? (i.left < o && (h = u - (o - i.left)), i.right > s && (h = u + i.right - s)) : (i.top < a.top && (h = u - (a.top - i.top)), i.bottom > a.bottom && (h = u + (i.bottom - a.bottom))), h = Math.max(h, 0), _.value = Math.min(h, l);
		}, U = () => {
			if (!f.value || !d.value) return;
			e.stretch && h.value?.update();
			let t = f.value.getBoundingClientRect()[T.value], n = d.value.getBoundingClientRect()[T.value], r = _.value;
			n < t ? (g.value = g.value || {}, g.value.prev = r, g.value.next = je(t, r + n), je(n, t - r) && (_.value = t - n)) : (g.value = !1, r > 0 && (_.value = 0));
		}, ae = (e) => {
			let t = B(e), n = 0;
			switch (t) {
				case H.left:
				case H.up:
					n = -1;
					break;
				case H.right:
				case H.down:
					n = 1;
					break;
				default: return;
			}
			let r = Array.from(e.currentTarget.querySelectorAll("[role=tab]:not(.is-disabled)")), i = r.indexOf(e.target) + n;
			i < 0 ? i = r.length - 1 : i >= r.length && (i = 0), r[i].focus({ preventScroll: !0 }), r[i].click(), oe();
		}, oe = () => {
			y.value && (v.value = !0);
		}, W = () => v.value = !1, G = (e, t) => {
			m.value[t] = e;
		};
		return s(l, (e) => {
			e === "hidden" ? y.value = !1 : e === "visible" && setTimeout(() => y.value = !0, 50);
		}), s(u, (e) => {
			e ? setTimeout(() => y.value = !0, 50) : y.value = !1;
		}), Q(p, () => {
			Te(U);
		}), x(() => setTimeout(() => V(), 0)), A(() => U()), t({
			scrollToActiveTab: V,
			removeFocus: W,
			focusActiveTab: async () => {
				await N(), m.value[e.currentName]?.focus({ preventScroll: !0 });
			},
			tabListRef: f,
			tabBarRef: h,
			scheduleRender: () => i(S)
		}), () => {
			let t = g.value ? [r("span", {
				class: [o.e("nav-prev"), o.is("disabled", !g.value.prev)],
				onClick: re
			}, [r(X, null, { default: () => [r(pe, null, null)] })]), r("span", {
				class: [o.e("nav-next"), o.is("disabled", !g.value.next)],
				onClick: ie
			}, [r(X, null, { default: () => [r(fe, null, null)] })])] : null, i = e.panes.map((t, i) => {
				let s = t.uid, c = t.props.disabled, l = t.props.name ?? t.index ?? `${i}`, u = !c && (t.isClosable || t.props.closable !== !1 && e.editable);
				t.index = `${i}`;
				let d = u ? r(X, {
					class: "is-icon-close",
					onClick: (e) => n("tabRemove", t, e)
				}, { default: () => [r(de, null, null)] }) : null, f = t.slots.label?.() || t.props.label, p = !c && t.active ? e.tabindex ?? a.props.tabindex : -1;
				return r("div", {
					ref: (e) => G(e, l),
					class: [
						o.e("item"),
						o.is(a.props.tabPosition),
						o.is("active", t.active),
						o.is("disabled", c),
						o.is("closable", u),
						o.is("focus", v.value)
					],
					id: `tab-${l}`,
					key: `tab-${s}`,
					"aria-controls": `pane-${l}`,
					role: "tab",
					"aria-selected": t.active,
					tabindex: p,
					onFocus: () => oe(),
					onBlur: () => W(),
					onClick: (e) => {
						W(), n("tabClick", t, l, e);
					},
					onKeydown: (e) => {
						let r = B(e);
						u && (r === H.delete || r === H.backspace) && n("tabRemove", t, e);
					}
				}, [f, d]);
			});
			return S.value, r("div", {
				ref: p,
				class: [
					o.e("nav-wrap"),
					o.is("scrollable", !!g.value),
					o.is(a.props.tabPosition)
				]
			}, [t, r("div", {
				class: o.e("nav-scroll"),
				ref: d
			}, [e.panes.length > 0 ? r("div", {
				class: [
					o.e("nav"),
					o.is(a.props.tabPosition),
					o.is("stretch", e.stretch && ["top", "bottom"].includes(a.props.tabPosition))
				],
				ref: f,
				style: E.value,
				role: "tablist",
				onKeydown: ae,
				onWheel: P,
				onTouchstart: R,
				onTouchmove: z,
				onTouchend: ne,
				onTouchcancel: ne
			}, [e.type ? null : r(ut, {
				ref: h,
				tabs: [...e.panes],
				tabRefs: m.value
			}, null), i]) : null])]);
		};
	}
}), _t = q({
	type: {
		type: String,
		values: [
			"card",
			"border-card",
			""
		],
		default: ""
	},
	closable: Boolean,
	addable: Boolean,
	modelValue: { type: [String, Number] },
	defaultValue: { type: [String, Number] },
	editable: Boolean,
	tabPosition: {
		type: String,
		values: [
			"top",
			"right",
			"bottom",
			"left"
		],
		default: "top"
	},
	beforeLeave: {
		type: J(Function),
		default: () => !0
	},
	stretch: Boolean,
	tabindex: {
		type: [String, Number],
		default: 0
	}
}), vt = (e) => l(e) || K(e), yt = {
	[W]: (e) => vt(e),
	tabClick: (e, t) => t instanceof Event,
	tabChange: (e) => vt(e),
	edit: (e, t) => ["remove", "add"].includes(t),
	tabRemove: (e) => vt(e),
	tabAdd: () => !0
}, bt = /* @__PURE__ */ D({
	name: "ElTabs",
	props: _t,
	emits: yt,
	setup(e, { emit: t, slots: n, expose: i }) {
		let a = Z("tabs"), o = C(() => ["left", "right"].includes(e.tabPosition)), { children: c, addChild: l, removeChild: d, ChildrenSorter: f } = qe(u(), "ElTabPane"), p = F(), m = F((Y(e.modelValue) ? e.defaultValue : e.modelValue) ?? "0"), h = async (n, r = !1) => {
			if (!(m.value === n || Y(n))) try {
				let i;
				if (e.beforeLeave) {
					let t = e.beforeLeave(n, m.value);
					i = t instanceof Promise ? await t : t;
				} else i = !0;
				if (i !== !1) {
					let e = c.value.find((e) => e.paneName === m.value)?.isFocusInsidePane();
					m.value = n, r && (t(W, n), t("tabChange", n)), p.value?.removeFocus?.(), e && p.value?.focusActiveTab();
				}
			} catch {}
		}, g = (e, n, r) => {
			e.props.disabled || (t("tabClick", e, r), h(n, !0));
		}, _ = (e, n) => {
			e.props.disabled || Y(e.props.name) || (n.stopPropagation(), t("edit", e.props.name, "remove"), t("tabRemove", e.props.name));
		}, v = () => {
			t("edit", void 0, "add"), t("tabAdd");
		}, y = (e) => {
			let t = B(e);
			[H.enter, H.numpadEnter].includes(t) && v();
		}, b = (t) => {
			let n = t.el.firstChild, r = ["bottom", "right"].includes(e.tabPosition) ? t.children[0].el : t.children[1].el;
			n !== r && n.before(r);
		};
		return s(() => e.modelValue, (e) => h(e)), s(m, async () => {
			await N(), p.value?.scrollToActiveTab();
		}), T(st, {
			props: e,
			currentName: m,
			registerPane: l,
			unregisterPane: d,
			nav$: p
		}), i({
			currentName: m,
			get tabNavRef() {
				return Se(p.value, ["scheduleRender"]);
			}
		}), () => {
			let t = n["add-icon"], i = e.editable || e.addable ? r("div", {
				class: [a.e("new-tab"), o.value && a.e("new-tab-vertical")],
				tabindex: e.tabindex,
				onClick: v,
				onKeydown: y
			}, [t ? R(n, "add-icon") : r(X, { class: a.is("icon-plus") }, { default: () => [r(se, null, null)] })]) : null, s = r("div", { class: [
				a.e("header"),
				o.value && a.e("header-vertical"),
				a.is(e.tabPosition)
			] }, [r(f, null, {
				default: () => r(gt, {
					ref: p,
					currentName: m.value,
					editable: e.editable,
					type: e.type,
					panes: c.value,
					stretch: e.stretch,
					onTabClick: g,
					onTabRemove: _
				}, null),
				$stable: !0
			}), i]), l = r("div", { class: a.e("content") }, [R(n, "default")]);
			return r("div", {
				class: [
					a.b(),
					a.m(e.tabPosition),
					{
						[a.m("card")]: e.type === "card",
						[a.m("border-card")]: e.type === "border-card"
					}
				],
				onVnodeMounted: b,
				onVnodeUpdated: b
			}, [l, s]);
		};
	}
}), xt = q({
	label: {
		type: String,
		default: ""
	},
	name: { type: [String, Number] },
	closable: {
		type: Boolean,
		default: void 0
	},
	disabled: Boolean,
	lazy: Boolean
}), St = [
	"id",
	"aria-hidden",
	"aria-labelledby"
], Ct = "ElTabPane", wt = /* @__PURE__ */ D({
	name: Ct,
	__name: "tab-pane",
	props: xt,
	setup(t) {
		let n = t, r = u(), i = d(), a = c(st);
		a || he(Ct, "usage: <el-tabs><el-tab-pane /></el-tabs/>");
		let o = Z("tab-pane"), l = F(), f = F(), m = C(() => n.closable ?? a.props.closable), g = C(() => a.currentName.value === (n.name ?? f.value)), _ = F(g.value), b = C(() => n.name ?? f.value), x = C(() => !n.lazy || _.value || g.value), S = () => l.value?.contains(document.activeElement);
		s(g, (e) => {
			e && (_.value = !0);
		});
		let T = w({
			uid: r.uid,
			getVnode: () => r.vnode,
			slots: i,
			props: n,
			paneName: b,
			active: g,
			index: f,
			isClosable: m,
			isFocusInsidePane: S
		});
		return a.registerPane(T), E(() => {
			a.unregisterPane(T);
		}), v(() => {
			i.label && a.nav$.value?.scheduleRender();
		}), (t, n) => x.value ? h((O(), y("div", {
			key: 0,
			id: `pane-${b.value}`,
			ref_key: "paneRef",
			ref: l,
			class: e(p(o).b()),
			role: "tabpanel",
			"aria-hidden": !g.value,
			"aria-labelledby": `tab-${b.value}`
		}, [R(t.$slots, "default")], 10, St)), [[ne, g.value]]) : z("v-if", !0);
	}
}), Tt = ce(bt, { TabPane: wt }), Et = le(wt), Dt = {
	label: "label",
	value: "value",
	disabled: "disabled"
}, Ot = q({
	direction: {
		type: J(String),
		default: "horizontal"
	},
	options: {
		type: J(Array),
		default: () => []
	},
	modelValue: {
		type: [
			String,
			Number,
			Boolean
		],
		default: void 0
	},
	props: {
		type: J(Object),
		default: () => Dt
	},
	block: Boolean,
	size: ue,
	disabled: {
		type: Boolean,
		default: void 0
	},
	validateEvent: {
		type: Boolean,
		default: !0
	},
	id: String,
	name: String,
	...Le(["ariaLabel"])
}), kt = {
	[W]: (e) => l(e) || K(e) || ve(e),
	[G]: (e) => l(e) || K(e) || ve(e)
}, At = [
	"id",
	"aria-label",
	"aria-labelledby"
], jt = [
	"name",
	"disabled",
	"checked",
	"onChange"
], Mt = ce(/* @__PURE__ */ D({
	name: "ElSegmented",
	__name: "segmented",
	props: Ot,
	emits: kt,
	setup(n, { emit: r }) {
		let i = n, c = r, l = Z("segmented"), u = ze(), d = Ie(), f = Fe(), { formItem: m } = Be(), { inputId: h, isLabeledByFormItem: g } = Re(i, { formItemContext: m }), v = F(null), x = $(), S = w({
			isInit: !1,
			width: 0,
			height: 0,
			translateX: 0,
			translateY: 0,
			focusVisible: !1
		}), T = (e, t) => {
			let n = D(t);
			c(W, n), c(G, n), e.target.checked = n === i.modelValue;
		}, E = C(() => ({
			...Dt,
			...i.props
		})), D = (e) => o(e) ? e[E.value.value] : e, A = (e) => o(e) ? e[E.value.label] : e, j = (e) => !!(f.value || o(e) && e[E.value.disabled]), N = (e) => i.modelValue === D(e), te = (e) => i.options.find((t) => D(t) === e), P = (e) => [
			l.e("item"),
			l.is("selected", N(e)),
			l.is("disabled", j(e))
		], I = () => {
			if (!v.value) return;
			let e = v.value.querySelector(".is-selected"), t = v.value.querySelector(".is-selected input");
			if (!e || !t) {
				S.width = 0, S.height = 0, S.translateX = 0, S.translateY = 0, S.focusVisible = !1;
				return;
			}
			S.isInit = !0, i.direction === "vertical" ? (S.height = e.offsetHeight, S.translateY = e.offsetTop) : (S.width = e.offsetWidth, S.translateX = e.offsetLeft);
			try {
				S.focusVisible = t.matches(":focus-visible");
			} catch {}
		}, L = C(() => [
			l.b(),
			l.m(d.value),
			l.is("block", i.block)
		]), ne = C(() => ({
			width: i.direction === "vertical" ? "100%" : `${S.width}px`,
			height: i.direction === "vertical" ? `${S.height}px` : "100%",
			transform: i.direction === "vertical" ? `translateY(${S.translateY}px)` : `translateX(${S.translateX}px)`,
			display: S.isInit ? "block" : "none"
		})), re = C(() => [
			l.e("item-selected"),
			l.is("disabled", j(te(i.modelValue))),
			l.is("focus-visible", S.focusVisible)
		]), ie = C(() => i.name || u.value);
		return Q(v, I), s(x, I), s(() => i.options, I, {
			deep: !0,
			flush: "post"
		}), s(() => i.modelValue, () => {
			I(), i.validateEvent && m?.validate?.("change").catch(t);
		}, { flush: "post" }), (t, r) => n.options.length ? (O(), y("div", {
			key: 0,
			id: p(h),
			ref_key: "segmentedRef",
			ref: v,
			class: e(L.value),
			role: "radiogroup",
			"aria-label": p(g) ? void 0 : n.ariaLabel || "segmented",
			"aria-labelledby": p(g) ? p(m).labelId : void 0
		}, [_("div", { class: e([p(l).e("group"), p(l).m(n.direction)]) }, [_("div", {
			style: k(ne.value),
			class: e(re.value)
		}, null, 6), (O(!0), y(ee, null, b(n.options, (n, r) => (O(), y("label", {
			key: r,
			class: e(P(n))
		}, [_("input", {
			class: e(p(l).e("item-input")),
			type: "radio",
			name: ie.value,
			disabled: j(n),
			checked: N(n),
			onChange: (e) => T(e, n)
		}, null, 42, jt), _("div", { class: e(p(l).e("item-label")) }, [R(t.$slots, "default", { item: n }, () => [a(M(A(n)), 1)])], 2)], 2))), 128))], 2)], 10, At)) : z("v-if", !0);
	}
}));
//#endregion
export { Ze as _, Et as a, qe as b, yt as c, pt as d, ct as f, Qe as g, $e as h, Ot as i, _t as l, ot as m, Dt as n, Tt as o, st as p, kt as r, xt as s, Mt as t, mt as u, Xe as v, Je as y };

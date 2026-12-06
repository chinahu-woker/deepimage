import { $n as e, An as t, Bn as n, Cn as r, Ct as i, D as a, E as o, Hn as s, Ht as c, J as l, Jn as u, L as d, Lt as f, Mn as p, On as m, Rn as h, St as g, Tn as _, Ut as v, Wn as y, Yt as b, Z as x, _ as S, b as C, bt as w, ct as ee, et as T, g as E, gn as te, gt as D, ir as O, it as k, k as A, mt as j, nr as M, nt as ne, o as N, pt as re, qt as P, rr as F, tt as I, v as L, vn as R, wn as ie, wt as z, xn as ae, xt as B, y as V } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as H, t as U, w as W } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { A as oe, D as se, N as G, b as ce, x as le } from "./css-CoqusTRR.js";
import { r as ue, t as de } from "./event-Da5h3Aj4.js";
import { Dt as fe, Et as pe, G as me, J as he, Mt as ge, Tt as _e, Z as ve, ct as ye, dt as be, ft as K, kt as xe, lt as q, m as Se, r as Ce, rt as we, t as Te, tt as J, yt as Ee } from "./css-CUtb0eh_.js";
import { b as De, c as Oe, o as ke } from "./dist-CViz-tab.js";
import { f as Ae, g as Y, m as je } from "./dist-uNppaOZK.js";
import { t as X } from "./get-ChBXIpRl.js";
import { t as Me } from "./toInteger-B-dyMe92.js";
import { r as Ne, t as Pe } from "./_baseIteratee-CobmiPKA.js";
import { A as Fe, F as Ie, I as Z, b as Le, x as Re } from "./css-Db6J0MvD.js";
import { u as ze } from "./css-CFMUdYTC.js";
import { a as Be } from "./use-locale-QHB8SuIo.js";
import { Y as Ve, t as He, u as Ue } from "./css-CodO6Lu6.js";
import { n as We, r as Ge } from "./use-form-common-props-E4JlmLGb.js";
import { i as Ke, n as qe, o as Je, t as Ye } from "./use-form-item-DKCwLwtX.js";
import { t as Xe } from "./vnode-6JppdobP.js";
import { a as Ze, i as Qe } from "./icon-vPhpJWBP.js";
import { r as $e, t as et } from "./tag-Br_HbsG5.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/findLastIndex.js
var tt = Math.max, nt = Math.min;
function rt(e, t, n) {
	var r = e == null ? 0 : e.length;
	if (!r) return -1;
	var i = r - 1;
	return n !== void 0 && (i = Me(n), i = n < 0 ? tt(r + i, 0) : nt(i, r - 1)), Ne(e, Pe(t, 3), i, !0);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/directives/click-outside/index.mjs
var Q = /* @__PURE__ */ new Map();
if (ke) {
	let e;
	document.addEventListener("mousedown", (t) => e = t), document.addEventListener("mouseup", (t) => {
		if (e) {
			for (let n of Q.values()) for (let { documentHandler: r } of n) r(t, e);
			e = void 0;
		}
	});
}
function it(e, t) {
	let n = [];
	return h(t.arg) ? n = t.arg : _e(t.arg) && n.push(t.arg), function(r, i) {
		let a = t.instance.popperRef, o = r.target, s = i?.target, c = !t || !t.instance, l = !o || !s, u = e.contains(o) || e.contains(s), d = e === o, f = n.length && n.some((e) => e?.contains(o)) || n.length && n.includes(s), p = a && (a.contains(o) || a.contains(s));
		c || l || u || d || f || p || t.value(r, i);
	};
}
var at = {
	beforeMount(e, t) {
		Q.has(e) || Q.set(e, []), Q.get(e).push({
			documentHandler: it(e, t),
			bindingFn: t.value
		});
	},
	updated(e, t) {
		Q.has(e) || Q.set(e, []);
		let n = Q.get(e), r = n.findIndex((e) => e.bindingFn === t.oldValue), i = {
			documentHandler: it(e, t),
			bindingFn: t.value
		};
		r >= 0 ? n.splice(r, 1, i) : n.push(i);
	},
	unmounted(e) {
		Q.delete(e);
	}
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-calc-input-width/index.mjs
function ot() {
	let e = ae(), t = R(0), n = E(() => ({ minWidth: `${Math.max(t.value, 11)}px` }));
	return Y(e, () => {
		t.value = e.value?.getBoundingClientRect().width ?? 0;
	}), {
		calculatorRef: e,
		calculatorWidth: t,
		inputStyle: n
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/utils/strings.mjs
var st = (e = "") => e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d"), ct = (e) => p(e), lt = be({
	distance: {
		type: Number,
		default: 0
	},
	height: {
		type: [String, Number],
		default: ""
	},
	maxHeight: {
		type: [String, Number],
		default: ""
	},
	native: Boolean,
	wrapStyle: {
		type: K([
			String,
			Object,
			Array,
			Boolean
		]),
		default: ""
	},
	wrapClass: {
		type: K([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	viewClass: {
		type: K([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	viewStyle: {
		type: K([
			String,
			Object,
			Array,
			Boolean
		]),
		default: ""
	},
	noresize: Boolean,
	tag: {
		type: String,
		default: "div"
	},
	always: Boolean,
	minSize: {
		type: Number,
		default: 20
	},
	tabindex: {
		type: [String, Number],
		default: void 0
	},
	id: String,
	role: String,
	...Ke(["ariaLabel", "ariaOrientation"])
}), $ = {
	"end-reached": (e) => [
		"left",
		"right",
		"top",
		"bottom"
	].includes(e),
	scroll: ({ scrollTop: e, scrollLeft: t }) => [e, t].every(fe)
}, ut = {
	vertical: {
		offset: "offsetHeight",
		scroll: "scrollTop",
		scrollSize: "scrollHeight",
		size: "height",
		key: "vertical",
		axis: "Y",
		client: "clientY",
		direction: "top"
	},
	horizontal: {
		offset: "offsetWidth",
		scroll: "scrollLeft",
		scrollSize: "scrollWidth",
		size: "width",
		key: "horizontal",
		axis: "X",
		client: "clientX",
		direction: "left"
	}
}, dt = ({ move: e, size: t, bar: n }) => ({
	[n.size]: t,
	transform: `translate${n.axis}(${e}%)`
}), ft = be({
	vertical: Boolean,
	size: String,
	move: Number,
	ratio: {
		type: Number,
		required: !0
	},
	always: Boolean
}), pt = Symbol("scrollbarContextKey");
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/utils/numbers.mjs
function mt(e, t, n = .03) {
	return e - t > n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/scrollbar/src/bar.mjs
var ht = be({
	always: {
		type: Boolean,
		default: !0
	},
	minSize: {
		type: Number,
		required: !0
	}
}), gt = "Thumb", _t = /* @__PURE__ */ A({
	__name: "thumb",
	props: ft,
	setup(t) {
		let n = t, r = l(pt), i = J("scrollbar");
		r || q(gt, "can not inject scrollbar context");
		let a = R(), o = R(), s = R({}), c = R(!1), u = !1, d = !1, f = 0, p = 0, h = ke ? document.onselectstart : null, g = E(() => ut[n.vertical ? "vertical" : "horizontal"]), _ = E(() => dt({
			size: n.size,
			move: n.move,
			bar: g.value
		})), v = E(() => a.value[g.value.offset] ** 2 / r.wrapElement[g.value.scrollSize] / n.ratio / o.value[g.value.offset]), y = (e) => {
			if (e.stopPropagation(), e.ctrlKey || [1, 2].includes(e.button)) return;
			window.getSelection()?.removeAllRanges(), C(e);
			let t = e.currentTarget;
			t && (s.value[g.value.axis] = t[g.value.offset] - (e[g.value.client] - t.getBoundingClientRect()[g.value.direction]));
		}, x = (e) => {
			if (!o.value || !a.value || !r.wrapElement) return;
			let t = (Math.abs(e.target.getBoundingClientRect()[g.value.direction] - e[g.value.client]) - o.value[g.value.offset] / 2) * 100 * v.value / a.value[g.value.offset];
			r.wrapElement[g.value.scroll] = t * r.wrapElement[g.value.scrollSize] / 100;
		}, C = (e) => {
			e.stopImmediatePropagation(), u = !0, f = r.wrapElement.scrollHeight, p = r.wrapElement.scrollWidth, document.addEventListener("mousemove", w), document.addEventListener("mouseup", ee), h = document.onselectstart, document.onselectstart = () => !1;
		}, w = (e) => {
			if (!a.value || !o.value || u === !1) return;
			let t = s.value[g.value.axis];
			if (!t) return;
			let n = ((a.value.getBoundingClientRect()[g.value.direction] - e[g.value.client]) * -1 - (o.value[g.value.offset] - t)) * 100 * v.value / a.value[g.value.offset];
			g.value.scroll === "scrollLeft" ? r.wrapElement[g.value.scroll] = n * p / 100 : r.wrapElement[g.value.scroll] = n * f / 100;
		}, ee = () => {
			u = !1, s.value[g.value.axis] = 0, document.removeEventListener("mousemove", w), document.removeEventListener("mouseup", ee), D(), d && (c.value = !1);
		}, T = () => {
			d = !1, c.value = !!n.size;
		}, te = () => {
			d = !0, c.value = u;
		};
		k(() => {
			D(), document.removeEventListener("mouseup", ee);
		});
		let D = () => {
			document.onselectstart !== h && (document.onselectstart = h);
		};
		return Ae(ie(r, "scrollbarElement"), "mousemove", T), Ae(ie(r, "scrollbarElement"), "mouseleave", te), (n, r) => (j(), L(U, {
			name: m(i).b("fade"),
			persisted: ""
		}, {
			default: P(() => [b(S("div", {
				ref_key: "instance",
				ref: a,
				class: e([m(i).e("bar"), m(i).is(g.value.key)]),
				onMousedown: x,
				onClick: r[0] ||= W(() => {}, ["stop"])
			}, [S("div", {
				ref_key: "thumb",
				ref: o,
				class: e(m(i).e("thumb")),
				style: M(_.value),
				onMousedown: y
			}, null, 38)], 34), [[H, t.always || c.value]])]),
			_: 1
		}, 8, ["name"]));
	}
}), vt = /* @__PURE__ */ A({
	__name: "bar",
	props: ht,
	setup(e, { expose: t }) {
		let n = e, r = l(pt), i = R(0), o = R(0), s = R(""), c = R(""), u = R(1), d = R(1);
		return t({
			handleScroll: (e) => {
				if (e) {
					let t = e.offsetHeight - 4, n = e.offsetWidth - 4;
					o.value = e.scrollTop * 100 / t * u.value, i.value = e.scrollLeft * 100 / n * d.value;
				}
			},
			update: () => {
				let e = r?.wrapElement;
				if (!e) return;
				let t = e.offsetHeight - 4, i = e.offsetWidth - 4, a = t ** 2 / e.scrollHeight, o = i ** 2 / e.scrollWidth, l = Math.max(a, n.minSize), f = Math.max(o, n.minSize);
				u.value = a / (t - a) / (l / (t - l)), d.value = o / (i - o) / (f / (i - f)), c.value = l + 4 < t ? `${l}px` : "", s.value = f + 4 < i ? `${f}px` : "";
			}
		}), (t, n) => (j(), C(N, null, [a(_t, {
			move: i.value,
			ratio: d.value,
			size: s.value,
			always: e.always
		}, null, 8, [
			"move",
			"ratio",
			"size",
			"always"
		]), a(_t, {
			move: o.value,
			ratio: u.value,
			size: c.value,
			vertical: "",
			always: e.always
		}, null, 8, [
			"move",
			"ratio",
			"size",
			"always"
		])], 64));
	}
}), yt = ["tabindex"], bt = "ElScrollbar", xt = me(/* @__PURE__ */ A({
	name: bt,
	__name: "scrollbar",
	props: lt,
	emits: $,
	setup(t, { expose: n, emit: r }) {
		let i = t, a = r, o = J("scrollbar"), l, u, d, f = 0, p = 0, h = 0, g = "", _ = {
			bottom: !1,
			top: !1,
			right: !1,
			left: !1
		}, v = R(), y = R(), b = R(), x = R(), w = E(() => {
			let e = {}, t = we(i.height), n = we(i.maxHeight);
			return t && (e.height = t), n && (e.maxHeight = n), [i.wrapStyle, e];
		}), T = E(() => [
			i.wrapClass,
			o.e("wrap"),
			{ [o.em("wrap", "hidden-default")]: !i.native }
		]), O = E(() => [o.e("view"), i.viewClass]), k = (e) => _[e] ?? !1, A = {
			top: "bottom",
			bottom: "top",
			left: "right",
			right: "left"
		}, N = (e) => {
			let t = A[g];
			if (!t) return;
			let n = e[g], r = e[t];
			n && !_[g] && (_[g] = !0), !r && _[t] && (_[t] = !1);
		}, F = () => {
			if (y.value) {
				x.value?.handleScroll(y.value);
				let e = p, t = h;
				p = y.value.scrollTop, h = y.value.scrollLeft;
				let n = {
					bottom: !mt(y.value.scrollHeight - i.distance, y.value.clientHeight + p),
					top: p <= i.distance && e !== 0,
					right: !mt(y.value.scrollWidth - i.distance, y.value.clientWidth + h) && t !== h,
					left: h <= i.distance && t !== 0
				};
				if (a("scroll", {
					scrollTop: p,
					scrollLeft: h
				}), e !== p && (g = p > e ? "bottom" : "top"), t !== h && (g = h > t ? "right" : "left"), i.distance > 0) {
					if (k(g)) return;
					N(n);
				}
				n[g] && a("end-reached", g);
			}
		};
		function ie(e, t) {
			s(e) ? y.value.scrollTo(e) : fe(e) && fe(t) && y.value.scrollTo(e, t);
		}
		let ae = (e) => {
			if (!fe(e)) {
				ye(bt, "value must be a number");
				return;
			}
			y.value.scrollTop = e;
		}, H = (e) => {
			if (!fe(e)) {
				ye(bt, "value must be a number");
				return;
			}
			y.value.scrollLeft = e;
		}, U = () => {
			x.value?.update(), _[g] = !1, y.value && x.value?.handleScroll(y.value);
		}, W = () => {
			f ||= requestAnimationFrame(() => {
				f = 0, y.value && (x.value?.update(), x.value?.handleScroll(y.value));
			});
		};
		return c(() => i.noresize, (e) => {
			e ? (l?.(), u?.(), d?.()) : ({stop: l} = Y(b, U), {stop: u} = Y(y, U), d = Ae("resize", U));
		}, { immediate: !0 }), c(() => [i.maxHeight, i.height], () => {
			i.native || I(() => {
				U();
			});
		}), D(pt, te({
			scrollbarElement: v,
			wrapElement: y
		})), ne(() => {
			y.value && (y.value.scrollTop = p, y.value.scrollLeft = h);
		}), ee(() => {
			i.native || I(() => {
				U();
			});
		}), re(() => U()), n({
			wrapRef: y,
			update: U,
			scrollTo: ie,
			setScrollTop: ae,
			setScrollLeft: H,
			handleScroll: F
		}), (n, r) => (j(), C("div", {
			ref_key: "scrollbarRef",
			ref: v,
			class: e(m(o).b())
		}, [S("div", {
			ref_key: "wrapRef",
			ref: y,
			class: e(T.value),
			style: M(w.value),
			tabindex: t.tabindex,
			onScroll: F,
			onTransitionend: W,
			onAnimationend: W
		}, [(j(), L(z(t.tag), {
			id: t.id,
			ref_key: "resizeRef",
			ref: b,
			class: e(O.value),
			style: M(t.viewStyle),
			role: t.role,
			"aria-label": t.ariaLabel,
			"aria-orientation": t.ariaOrientation
		}, {
			default: P(() => [B(n.$slots, "default")]),
			_: 3
		}, 8, [
			"id",
			"class",
			"style",
			"role",
			"aria-label",
			"aria-orientation"
		]))], 46, yt), t.native ? V("v-if", !0) : (j(), L(vt, {
			key: 0,
			ref_key: "barRef",
			ref: x,
			always: t.always,
			"min-size": t.minSize
		}, null, 8, ["always", "min-size"]))], 2));
	}
})), St = Symbol("ElSelectGroup"), Ct = Symbol("ElSelect"), wt = {
	label: "label",
	value: "value",
	disabled: "disabled",
	options: "options"
};
function Tt(e) {
	let t = R({
		...wt,
		...e.props
	}), n = { ...e.props };
	return c(() => e.props, (e) => {
		oe(e, n) || (t.value = {
			...wt,
			...e
		}, n = { ...e });
	}, { deep: !0 }), {
		aliasProps: t,
		getLabel: (e) => X(e, t.value.label),
		getValue: (e) => X(e, t.value.value),
		getDisabled: (e) => X(e, t.value.disabled),
		getOptions: (e) => X(e, t.value.options)
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/select/src/select.mjs
var Et = be({
	name: String,
	id: String,
	modelValue: {
		type: K([
			Array,
			String,
			Number,
			Boolean,
			Object
		]),
		default: void 0
	},
	autocomplete: {
		type: String,
		default: "off"
	},
	automaticDropdown: Boolean,
	size: ve,
	effect: {
		type: K(String),
		default: "light"
	},
	disabled: {
		type: Boolean,
		default: void 0
	},
	clearable: Boolean,
	filterable: Boolean,
	allowCreate: Boolean,
	loading: Boolean,
	popperClass: {
		type: K([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	popperStyle: {
		type: K([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	popperOptions: {
		type: K(Object),
		default: () => ({})
	},
	remote: Boolean,
	debounce: {
		type: Number,
		default: 300
	},
	loadingText: String,
	noMatchText: String,
	noDataText: String,
	remoteMethod: { type: K(Function) },
	filterMethod: { type: K(Function) },
	multiple: Boolean,
	multipleLimit: {
		type: Number,
		default: 0
	},
	placeholder: { type: String },
	defaultFirstOption: Boolean,
	reserveKeyword: {
		type: Boolean,
		default: !0
	},
	valueKey: {
		type: String,
		default: "value"
	},
	collapseTags: Boolean,
	collapseTagsTooltip: Boolean,
	tagTooltip: {
		type: K(Object),
		default: () => ({})
	},
	maxCollapseTags: {
		type: Number,
		default: 1
	},
	teleported: Ue.teleported,
	persistent: {
		type: Boolean,
		default: !0
	},
	clearIcon: {
		type: Ze,
		default: Se
	},
	fitInputWidth: Boolean,
	suffixIcon: {
		type: Ze,
		default: Ce
	},
	tagType: {
		...$e.type,
		default: "info"
	},
	tagEffect: {
		...$e.effect,
		default: "light"
	},
	validateEvent: {
		type: Boolean,
		default: !0
	},
	remoteShowSuffix: Boolean,
	showArrow: {
		type: Boolean,
		default: !0
	},
	offset: {
		type: Number,
		default: 12
	},
	placement: {
		type: K(String),
		values: Ve,
		default: "bottom-start"
	},
	fallbackPlacements: {
		type: K(Array),
		default: [
			"bottom-start",
			"top-start",
			"right",
			"left"
		]
	},
	tabindex: {
		type: [String, Number],
		default: 0
	},
	appendTo: Ue.appendTo,
	options: { type: K(Array) },
	props: {
		type: K(Object),
		default: () => wt
	},
	...le,
	...Ke(["ariaLabel"])
}), Dt = {
	[ue]: (e) => !0,
	[de]: (e) => !0,
	"popup-scroll": $.scroll,
	"end-reached": $["end-reached"],
	"remove-tag": (e) => !0,
	"visible-change": (e) => !0,
	focus: (e) => e instanceof FocusEvent,
	blur: (e) => e instanceof FocusEvent,
	clear: () => !0
}, Ot = "ElOption", kt = be({
	value: {
		type: [
			String,
			Number,
			Boolean,
			Object
		],
		required: !0
	},
	label: { type: [String, Number] },
	created: Boolean,
	disabled: Boolean
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/select/src/useOption.mjs
function At(e, t) {
	let n = l(Ct);
	n || q(Ot, "usage: <el-select><el-option /></el-select/>");
	let i = l(St, { disabled: !1 }), a = E(() => h(Z(n.props.modelValue), e.value)), o = E(() => {
		if (n.props.multiple) {
			let e = Z(n.props.modelValue ?? []);
			return !a.value && e.length >= n.props.multipleLimit && n.props.multipleLimit > 0;
		}
		return !1;
	}), u = E(() => e.label ?? (s(e.value) ? "" : e.value)), f = E(() => e.value || e.label || ""), p = E(() => e.disabled || t.groupDisabled || o.value), m = d(), h = (t = [], i) => {
		if (s(e.value)) {
			let e = n.props.valueKey;
			return t && t.some((t) => r(X(t, e)) === X(i, e));
		}
		return t && t.includes(i);
	};
	return c(() => u.value, () => {
		!e.created && !n.props.remote && n.setSelected();
	}), c(() => e.value, (t, r) => {
		let { remote: i, valueKey: a } = n.props;
		if ((i ? t !== r : !oe(t, r)) && (n.onOptionDestroy(r, m.proxy), n.onOptionCreate(m.proxy)), !e.created && !i) {
			if (a && s(t) && s(r) && t[a] === r[a]) return;
			n.setSelected();
		}
	}), c(() => i.disabled, () => {
		t.groupDisabled = i.disabled;
	}, { immediate: !0 }), {
		select: n,
		currentLabel: u,
		currentValue: f,
		itemSelected: a,
		isDisabled: p,
		hoverItem: () => {
			p.value || (n.states.hoveringIndex = n.optionsArray.indexOf(m.proxy));
		},
		updateOption: (n) => {
			t.visible = new RegExp(st(n), "i").test(String(u.value)) || e.created;
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/select/src/option.vue_vue_type_script_lang.mjs
var jt = A({
	name: Ot,
	componentName: Ot,
	props: kt,
	setup(e) {
		let t = J("select"), n = Je(), r = E(() => [
			t.be("dropdown", "item"),
			t.is("disabled", m(c)),
			t.is("selected", m(s)),
			t.is("hovering", m(h))
		]), i = te({
			index: -1,
			groupDisabled: !1,
			visible: !0,
			hover: !1
		}), a = Oe ? null : "mousemove", { currentLabel: o, itemSelected: s, isDisabled: c, select: l, hoverItem: u, updateOption: f } = At(e, i), { visible: p, hover: h } = _(i), g = d().proxy;
		l.onOptionCreate(g), k(() => {
			let e = g.value;
			I(() => {
				let { selected: t } = l.states, n = t.some((e) => e.value === g.value);
				l.states.cachedOptions.get(e) === g && !n && l.states.cachedOptions.delete(e);
			}), l.onOptionDestroy(e, g);
		});
		function v() {
			c.value || l.handleOptionSelect(g);
		}
		return {
			ns: t,
			id: n,
			containerKls: r,
			currentLabel: o,
			itemSelected: s,
			isDisabled: c,
			select: l,
			visible: p,
			hover: h,
			states: i,
			mouseMoveEventName: a,
			hoverItem: u,
			handleMousedown: (e) => {
				let t = e.target, n = e.currentTarget;
				for (; t && t !== n;) {
					if (Ee(t)) return;
					t = t.parentElement;
				}
				e.preventDefault();
			},
			updateOption: f,
			selectOptionClick: v
		};
	}
}), Mt = [
	"id",
	"aria-disabled",
	"aria-selected"
];
function Nt(e, t, n, r, i, a) {
	return b((j(), C("li", T({
		id: e.id,
		class: e.containerKls,
		role: "option",
		"aria-disabled": e.isDisabled || void 0,
		"aria-selected": e.itemSelected
	}, { [O(e.mouseMoveEventName)]: t[0] ||= (...t) => e.hoverItem && e.hoverItem(...t) }, {
		onMousedown: t[1] ||= (...t) => e.handleMousedown && e.handleMousedown(...t),
		onClick: t[2] ||= W((...t) => e.selectOptionClick && e.selectOptionClick(...t), ["stop"])
	}), [B(e.$slots, "default", {}, () => [S("span", null, F(e.currentLabel), 1)])], 16, Mt)), [[H, e.visible]]);
}
var Pt = /* @__PURE__ */ ze(jt, [["render", Nt]]), Ft = A({
	name: "ElOptionGroup",
	componentName: "ElOptionGroup",
	props: {
		label: String,
		disabled: Boolean
	},
	setup(e) {
		let t = J("select"), n = R(), r = d(), i = R([]);
		D(St, te({ ..._(e) }));
		let a = E(() => i.value.some((e) => e.visible === !0)), o = (e) => e.type.name === "ElOption" && !!e.component?.proxy, s = (e) => {
			let t = Z(e), n = [];
			return t.forEach((e) => {
				x(e) && (o(e) ? n.push(e.component.proxy) : h(e.children) && e.children.length ? n.push(...s(e.children)) : e.component?.subTree && n.push(...s(e.component.subTree)));
			}), n;
		}, c = () => {
			i.value = s(r.subTree);
		};
		return ee(() => {
			c();
		}), je(n, c, {
			attributes: !0,
			subtree: !0,
			childList: !0
		}), {
			groupRef: n,
			visible: a,
			ns: t
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/select/src/option-group.mjs
function It(t, n, r, i, a, o) {
	return b((j(), C("ul", {
		ref: "groupRef",
		class: e(t.ns.be("group", "wrap"))
	}, [S("li", { class: e(t.ns.be("group", "title")) }, F(t.label), 3), S("li", null, [S("ul", { class: e(t.ns.b("group")) }, [B(t.$slots, "default")], 2)])], 2)), [[H, t.visible]]);
}
var Lt = /* @__PURE__ */ ze(Ft, [["render", It]]), Rt = A({
	name: "ElSelectDropdown",
	componentName: "ElSelectDropdown",
	setup() {
		let e = l(Ct), t = J("select"), n = E(() => e.props.popperClass), r = E(() => e.props.multiple), i = E(() => e.props.fitInputWidth), a = R("");
		function o() {
			let t = e.selectRef?.offsetWidth;
			t ? a.value = `${t - 2}px` : a.value = "";
		}
		return ee(() => {
			o(), Y(e.selectRef, o);
		}), {
			ns: t,
			minWidth: a,
			popperClass: n,
			isMultiple: r,
			isFitInputWidth: i
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/select/src/select-dropdown.mjs
function zt(t, n, r, i, a, o) {
	return j(), C("div", {
		class: e([
			t.ns.b("dropdown"),
			t.ns.is("multiple", t.isMultiple),
			t.popperClass
		]),
		style: M({ [t.isFitInputWidth ? "width" : "minWidth"]: t.minWidth })
	}, [
		t.$slots.header ? (j(), C("div", {
			key: 0,
			class: e(t.ns.be("dropdown", "header"))
		}, [B(t.$slots, "header")], 2)) : V("v-if", !0),
		B(t.$slots, "default"),
		t.$slots.footer ? (j(), C("div", {
			key: 1,
			class: e(t.ns.be("dropdown", "footer"))
		}, [B(t.$slots, "footer")], 2)) : V("v-if", !0)
	], 6);
}
var Bt = /* @__PURE__ */ ze(Rt, [["render", zt]]), Vt = (e, r) => {
	let { t: i } = Be(), a = f(), o = Je(), l = J("select"), u = J("input"), d = te({
		inputValue: "",
		options: /* @__PURE__ */ new Map(),
		cachedOptions: /* @__PURE__ */ new Map(),
		optionValues: [],
		selected: [],
		selectionWidth: 0,
		collapseItemWidth: 0,
		selectedLabel: "",
		hoveringIndex: -1,
		previousQuery: null,
		inputHovering: !1,
		menuVisibleOnFocus: !1,
		isBeforeHide: !1
	}), p = R(), m = R(), g = R(), _ = R(), b = R(), x = R(), S = R(), C = R(), w = R(), T = R(), D = R(), O = R(!1), k = R(), A = R(!1), { form: j, formItem: M } = Ye(), { inputId: ne } = qe(e, { formItemContext: M }), { valueOnClear: N, isEmptyValue: re } = ce(e), { isComposing: P, handleCompositionStart: F, handleCompositionUpdate: L, handleCompositionEnd: ie } = Le({ afterComposition: (e) => tt(e) }), z = We(), { wrapperRef: ae, isFocused: B, handleBlur: V } = Re(b, {
		disabled: z,
		afterFocus() {
			e.automaticDropdown && !O.value && (O.value = !0, d.menuVisibleOnFocus = !0);
		},
		beforeBlur(e) {
			return g.value?.isFocusInsideContent(e) || _.value?.isFocusInsideContent(e);
		},
		afterBlur() {
			O.value = !1, d.menuVisibleOnFocus = !1, e.validateEvent && M?.validate?.("blur").catch(t);
		}
	}), H = E(() => h(e.modelValue) ? e.modelValue.length > 0 : !re(e.modelValue)), U = E(() => j?.statusIcon ?? !1), W = E(() => e.clearable && !z.value && H.value && (B.value || d.inputHovering)), le = E(() => e.remote && e.filterable && !e.remoteShowSuffix ? "" : e.suffixIcon), me = E(() => l.is("reverse", !!(le.value && O.value))), he = E(() => M?.validateState || ""), _e = E(() => he.value && Qe[he.value]), ve = E(() => e.remote ? e.debounce : 0), ye = E(() => e.remote && !d.inputValue && d.options.size === 0), be = E(() => e.loading ? e.loadingText || i("el.select.loading") : e.filterable && d.inputValue && d.options.size > 0 && K.value === 0 ? e.noMatchText || i("el.select.noMatch") : d.options.size === 0 ? e.noDataText || i("el.select.noData") : null), K = E(() => q.value.filter((e) => e.visible).length), q = E(() => {
		let e = Array.from(d.options.values()), t = [];
		return d.optionValues.forEach((n) => {
			let r = e.findIndex((e) => e.value === n);
			r > -1 && t.push(e[r]);
		}), t.length >= e.length ? t : e;
	}), Se = E(() => Array.from(d.cachedOptions.values())), Ce = E(() => {
		let t = q.value.filter((e) => !e.created).some((e) => e.currentLabel === d.inputValue);
		return e.filterable && e.allowCreate && d.inputValue !== "" && !t;
	}), we = () => {
		e.filterable && n(e.filterMethod) || e.filterable && e.remote && n(e.remoteMethod) || q.value.forEach((e) => {
			e.updateOption?.(d.inputValue);
		});
	}, Te = Ge(), Ee = E(() => ["small"].includes(Te.value) ? "small" : "default"), Ae = E({
		get() {
			return O.value && (e.loading || !ye.value || e.remote && !!a.empty) && (!A.value || !pe(d.previousQuery) || d.options.size > 0);
		},
		set(e) {
			O.value = e;
		}
	}), je = E(() => {
		if (e.multiple && !xe(e.modelValue)) return Z(e.modelValue).length === 0 && !d.inputValue;
		let t = h(e.modelValue) ? e.modelValue[0] : e.modelValue;
		return e.filterable || xe(t) ? !d.inputValue : !0;
	}), Me = E(() => {
		let t = e.placeholder ?? i("el.select.placeholder");
		return e.multiple || !H.value ? t : d.selectedLabel;
	}), Ne = Oe ? null : "mouseenter";
	c(() => e.modelValue, (n, r) => {
		e.multiple && e.filterable && !e.reserveKeyword && (d.inputValue = "", Pe("")), Ve(), !oe(n, r) && e.validateEvent && M?.validate("change").catch(t);
	}, {
		flush: "post",
		deep: !0
	}), c(() => O.value, (e) => {
		e ? Pe(d.inputValue) : (d.inputValue = "", d.previousQuery = null, d.isBeforeHide = !0, d.menuVisibleOnFocus = !1);
	}), c(() => d.options.entries(), () => {
		ke && (Ve(), e.defaultFirstOption && (e.filterable || e.remote) && K.value && ze());
	}, { flush: "post" }), c([() => d.hoveringIndex, q], ([e]) => {
		fe(e) && e > -1 ? k.value = q.value[e] || {} : k.value = {}, q.value.forEach((e) => {
			e.hover = k.value === e;
		});
	}), v(() => {
		d.isBeforeHide || we();
	});
	let Pe = (t) => {
		d.previousQuery === t || P.value || (d.previousQuery = t, e.filterable && n(e.filterMethod) ? e.filterMethod(t) : e.filterable && e.remote && n(e.remoteMethod) && e.remoteMethod(t), e.defaultFirstOption && (e.filterable || e.remote) && K.value ? I(ze) : I(Ue));
	}, ze = () => {
		let e = q.value.filter((e) => e.visible && !e.disabled && !e.states.groupDisabled), t = e.find((e) => e.created), n = e[0];
		d.hoveringIndex = lt(q.value.map((e) => e.value), t || n);
	}, Ve = () => {
		if (e.multiple) d.selectedLabel = "";
		else {
			let t = He(h(e.modelValue) ? e.modelValue[0] : e.modelValue);
			d.selectedLabel = t.currentLabel, d.selected = [t];
			return;
		}
		let t = [];
		xe(e.modelValue) || Z(e.modelValue).forEach((e) => {
			t.push(He(e));
		}), d.selected = t;
	}, He = (t) => {
		let n, r = y(t);
		for (let i = d.cachedOptions.size - 1; i >= 0; i--) {
			let a = Se.value[i];
			if (r ? X(a.value, e.valueKey) === X(t, e.valueKey) : a.value === t) {
				n = {
					index: q.value.filter((e) => !e.created).indexOf(a),
					value: t,
					currentLabel: a.currentLabel,
					get isDisabled() {
						return a.isDisabled;
					}
				};
				break;
			}
		}
		if (n) return n;
		let i = d.selected.find((n) => r ? X(n.value, e.valueKey) === X(t, e.valueKey) : n.value === t);
		return {
			index: -1,
			value: t,
			currentLabel: r ? t.label : i ? i.currentLabel : t ?? ""
		};
	}, Ue = () => {
		let e = d.selected.length;
		if (e > 0) {
			let t = d.selected[e - 1];
			d.hoveringIndex = q.value.findIndex((e) => xt(t) === xt(e));
		} else d.hoveringIndex = -1;
	}, Ke = () => {
		d.selectionWidth = Number.parseFloat(window.getComputedStyle(m.value).width);
	}, Xe = () => {
		d.collapseItemWidth = T.value.getBoundingClientRect().width;
	}, Ze = () => {
		g.value?.updatePopper?.();
	}, $e = () => {
		_.value?.updatePopper?.();
	}, et = () => {
		d.inputValue.length > 0 && !O.value && (O.value = !0), Pe(d.inputValue);
	}, tt = (t) => {
		if (d.inputValue = t.target.value, e.remote) A.value = !0, nt();
		else return et();
	}, nt = De(() => {
		et(), A.value = !1;
	}, ve), Q = (t) => {
		oe(e.modelValue, t) || r(de, t);
	}, it = (e) => rt(e, (e) => {
		let t = d.cachedOptions.get(e);
		return !t?.disabled && !t?.states.groupDisabled;
	}), at = (t) => {
		let n = se(t);
		if (e.multiple && n !== G.delete && t.target.value.length <= 0) {
			let t = Z(e.modelValue).slice(), n = it(t);
			if (n < 0) return;
			let i = t[n];
			t.splice(n, 1), r(ue, t), Q(t), r("remove-tag", i);
		}
	}, ot = (t, n) => {
		let i = d.selected.indexOf(n);
		if (i > -1 && !z.value) {
			let t = Z(e.modelValue).slice();
			t.splice(i, 1), r(ue, t), Q(t), r("remove-tag", n.value);
		}
		t.stopPropagation(), mt();
	}, st = (t) => {
		t.stopPropagation();
		let n = e.multiple ? [] : N.value;
		if (e.multiple) for (let e of d.selected) e.isDisabled && n.push(e.value);
		r(ue, n), Q(n), d.hoveringIndex = -1, O.value = !1, r("clear"), mt();
	}, ct = (t) => {
		if (e.multiple) {
			let n = Z(e.modelValue ?? []).slice(), i = lt(n, t);
			i > -1 ? n.splice(i, 1) : (e.multipleLimit <= 0 || n.length < e.multipleLimit) && n.push(t.value), r(ue, n), Q(n), t.created && Pe(""), e.filterable && (t.created || !e.reserveKeyword) && (d.inputValue = "");
		} else !oe(e.modelValue, t.value) && r("update:modelValue", t.value), Q(t.value), O.value = !1;
		mt(), !O.value && I(() => {
			$(t);
		});
	}, lt = (t, n) => xe(n) ? -1 : s(n.value) ? t.findIndex((t) => oe(X(t, e.valueKey), xt(n))) : t.indexOf(n.value), $ = (e) => {
		let t = h(e) ? e[e.length - 1] : e, n = null;
		if (!ge(t?.value)) {
			let e = q.value.filter((e) => e.value === t.value);
			e.length > 0 && (n = e[0].$el);
		}
		if (g.value && n) {
			let e = g.value?.popperRef?.contentRef?.querySelector?.(`.${l.be("dropdown", "wrap")}`);
			e && Fe(e, n);
		}
		D.value?.handleScroll();
	}, ut = (e) => {
		d.options.set(e.value, e), d.cachedOptions.set(e.value, e);
	}, dt = (e, t) => {
		d.options.get(e) === t && d.options.delete(e);
	}, ft = E(() => g.value?.popperRef?.contentRef), pt = () => {
		d.isBeforeHide = !1, I(() => {
			D.value?.update(), $(d.selected);
		});
	}, mt = () => {
		b.value?.focus();
	}, ht = () => {
		if (O.value) {
			O.value = !1, I(() => b.value?.blur());
			return;
		}
		b.value?.blur();
	}, gt = (e) => {
		st(e);
	}, _t = (e) => {
		if (O.value = !1, B.value) {
			let t = new FocusEvent("blur", e);
			I(() => V(t));
		}
	}, vt = () => {
		d.inputValue.length > 0 ? d.inputValue = "" : O.value = !1;
	}, yt = (t) => {
		z.value || e.filterable && O.value && t && !S.value?.contains(t.target) || (Oe && (d.inputHovering = !0), d.menuVisibleOnFocus ? d.menuVisibleOnFocus = !1 : O.value = !O.value);
	}, bt = () => {
		if (!O.value) yt();
		else {
			let e = q.value[d.hoveringIndex];
			e && !e.isDisabled && ct(e);
		}
	}, xt = (t) => s(t.value) ? X(t.value, e.valueKey) : t.value, St = E(() => q.value.filter((e) => e.visible).every((e) => e.isDisabled)), Ct = E(() => e.multiple ? e.collapseTags ? d.selected.slice(0, e.maxCollapseTags) : d.selected : []), wt = E(() => e.multiple && e.collapseTags ? d.selected.slice(e.maxCollapseTags) : []), Tt = (e) => {
		if (!O.value) {
			O.value = !0;
			return;
		}
		if (!(d.options.size === 0 || K.value === 0 || P.value) && !St.value) {
			e === "next" ? (d.hoveringIndex++, d.hoveringIndex === d.options.size && (d.hoveringIndex = 0)) : e === "prev" && (d.hoveringIndex--, d.hoveringIndex < 0 && (d.hoveringIndex = d.options.size - 1));
			let t = q.value[d.hoveringIndex];
			(t.isDisabled || !t.visible) && Tt(e), I(() => $(k.value));
		}
	}, Et = (e, t, n, r) => {
		for (let i = t; i >= 0 && i < r; i += n) {
			let t = e[i];
			if (!t?.isDisabled && t?.visible) return i;
		}
		return null;
	}, Dt = (e, t) => {
		let n = d.options.size;
		if (n === 0) return;
		let r = Ie(e, 0, n - 1), i = q.value, a = t === "up" ? -1 : 1, o = Et(i, r, a, n) ?? Et(i, r - a, -a, n);
		o != null && (d.hoveringIndex = o, I(() => $(k.value)));
	}, Ot = (e) => {
		let t = se(e), n = !0;
		switch (t) {
			case G.up:
				Tt("prev");
				break;
			case G.down:
				Tt("next");
				break;
			case G.enter:
			case G.numpadEnter:
				P.value || bt();
				break;
			case G.esc:
				vt();
				break;
			case G.backspace:
				n = !1, at(e);
				return;
			case G.home:
				if (!O.value) return;
				Dt(0, "down");
				break;
			case G.end:
				if (!O.value) return;
				Dt(d.options.size - 1, "up");
				break;
			case G.pageUp:
				if (!O.value) return;
				Dt(d.hoveringIndex - 10, "up");
				break;
			case G.pageDown:
				if (!O.value) return;
				Dt(d.hoveringIndex + 10, "down");
				break;
			default: n = !1;
		}
		n && (e.preventDefault(), e.stopPropagation());
	}, kt = () => {
		if (!m.value) return 0;
		let e = window.getComputedStyle(m.value);
		return Number.parseFloat(e.gap || "6px");
	}, At = E(() => {
		let t = kt(), n = e.filterable ? t + 11 : 0;
		return { maxWidth: `${T.value && e.maxCollapseTags === 1 ? d.selectionWidth - d.collapseItemWidth - t - n : d.selectionWidth - n}px` };
	}), jt = E(() => ({ maxWidth: `${d.selectionWidth}px` })), Mt = (e) => {
		r("popup-scroll", e);
	}, Nt = (e) => {
		r("end-reached", e);
	};
	Y(m, Ke), Y(ae, Ze), Y(w, $e), Y(T, Xe);
	let Pt;
	return c(() => Ae.value, (e) => {
		e ? Pt = Y(C, Ze).stop : (Pt?.(), Pt = void 0), r("visible-change", e);
	}), ee(() => {
		Ve();
	}), {
		inputId: ne,
		contentId: o,
		nsSelect: l,
		nsInput: u,
		states: d,
		isFocused: B,
		expanded: O,
		optionsArray: q,
		hoverOption: k,
		selectSize: Te,
		filteredOptionsCount: K,
		updateTooltip: Ze,
		updateTagTooltip: $e,
		debouncedOnInputChange: nt,
		onInput: tt,
		deletePrevTag: at,
		deleteTag: ot,
		deleteSelected: st,
		handleOptionSelect: ct,
		scrollToOption: $,
		hasModelValue: H,
		shouldShowPlaceholder: je,
		currentPlaceholder: Me,
		mouseEnterEventName: Ne,
		needStatusIcon: U,
		showClearBtn: W,
		iconComponent: le,
		iconReverse: me,
		validateState: he,
		validateIcon: _e,
		showNewOption: Ce,
		updateOptions: we,
		collapseTagSize: Ee,
		setSelected: Ve,
		selectDisabled: z,
		emptyText: be,
		handleCompositionStart: F,
		handleCompositionUpdate: L,
		handleCompositionEnd: ie,
		handleKeydown: Ot,
		onOptionCreate: ut,
		onOptionDestroy: dt,
		handleMenuEnter: pt,
		focus: mt,
		blur: ht,
		handleClearClick: gt,
		handleClickOutside: _t,
		handleEsc: vt,
		toggleMenu: yt,
		selectOption: bt,
		getValueKey: xt,
		navigateOptions: Tt,
		dropdownMenuVisible: Ae,
		showTagList: Ct,
		collapseTagList: wt,
		popupScroll: Mt,
		getOption: He,
		endReached: Nt,
		tagStyle: At,
		collapseTagStyle: jt,
		popperRef: ft,
		inputRef: b,
		tooltipRef: g,
		tagTooltipRef: _,
		prefixRef: x,
		suffixRef: S,
		selectRef: p,
		wrapperRef: ae,
		selectionRef: m,
		scrollbarRef: D,
		menuRef: C,
		tagMenuRef: w,
		collapseItemRef: T
	};
}, Ht = A({
	name: "ElOptions",
	setup(e, { slots: t }) {
		let r = l(Ct), i = [];
		return () => {
			let e = t.default?.(), a = [];
			function o(e) {
				h(e) && e.forEach((e) => {
					let t = (e?.type || {})?.name;
					t === "ElOptionGroup" ? o(!u(e.children) && !h(e.children) && n(e.children?.default) ? e.children?.default() : e.children) : t === "ElOption" ? a.push(e.props?.value) : h(e.children) && o(e.children);
				});
			}
			return e.length && o(e[0]?.children), oe(a, i) || (i = a, r && (r.states.optionValues = a)), e;
		};
	}
}), Ut = "ElSelect", Wt = /* @__PURE__ */ new WeakMap(), Gt = (e) => (...t) => {
	let n = t[0];
	if (!n || n.includes("Slot \"default\" invoked outside of the render function") && t[2]?.includes("ElTreeSelect")) return;
	let r = Wt.get(e)?.originalWarnHandler;
	if (r) {
		r(...t);
		return;
	}
	console.warn(...t);
}, Kt = (e) => {
	let t = Wt.get(e);
	return t || (t = {
		originalWarnHandler: e.config.warnHandler,
		handler: Gt(e),
		count: 0
	}, Wt.set(e, t)), t;
}, qt = A({
	name: Ut,
	componentName: Ut,
	components: {
		ElSelectMenu: Bt,
		ElOption: Pt,
		ElOptions: Ht,
		ElOptionGroup: Lt,
		ElTag: et,
		ElScrollbar: xt,
		ElTooltip: He,
		ElIcon: Te
	},
	directives: { ClickOutside: at },
	props: Et,
	emits: Dt,
	setup(e, { emit: t, slots: n }) {
		let r = d(), i = Kt(r.appContext);
		i.count += 1, r.appContext.config.warnHandler = i.handler;
		let a = E(() => {
			let { modelValue: t, multiple: n } = e, r = n ? [] : void 0;
			return h(t) ? n ? t : r : n ? r : t;
		}), o = te({
			..._(e),
			modelValue: a
		}), l = Vt(o, t), { calculatorRef: u, inputStyle: f } = ot(), { getLabel: p, getValue: m, getOptions: g, getDisabled: v } = Tt(e), y = (e) => ({
			label: p(e),
			value: m(e),
			disabled: v(e)
		}), b = (e) => e.reduce((e, t) => (e.push(t), t.children && t.children.length > 0 && e.push(...b(t.children)), e), []), x = (e) => {
			Xe(e || []).forEach((e) => {
				if (s(e) && (e.type.name === "ElOption" || e.type.name === "ElTree")) {
					let t = e.type.name;
					if (t === "ElTree") b(e.props?.data || []).forEach((e) => {
						e.currentLabel = e.label ?? (s(e.value) ? "" : e.value), l.onOptionCreate(e);
					});
					else if (t === "ElOption") {
						let t = { ...e.props };
						t.currentLabel = t.label ?? (s(t.value) ? "" : t.value), l.onOptionCreate(t);
					}
				}
			});
		};
		c(() => [e.persistent || l.expanded.value || !n.default ? void 0 : n.default?.(), a.value], () => {
			e.persistent || l.expanded.value || n.default && (l.states.options.clear(), x(n.default?.()));
		}, { immediate: !0 }), D(Ct, te({
			props: o,
			states: l.states,
			selectRef: l.selectRef,
			optionsArray: l.optionsArray,
			setSelected: l.setSelected,
			handleOptionSelect: l.handleOptionSelect,
			onOptionCreate: l.onOptionCreate,
			onOptionDestroy: l.onOptionDestroy
		}));
		let S = E(() => e.multiple ? l.states.selected.map((e) => e.currentLabel) : l.states.selectedLabel);
		return k(() => {
			let e = Wt.get(r.appContext);
			e && (--e.count, e.count <= 0 && (r.appContext.config.warnHandler = e.originalWarnHandler, Wt.delete(r.appContext)));
		}), {
			...l,
			modelValue: a,
			selectedLabel: S,
			calculatorRef: u,
			inputStyle: f,
			getLabel: p,
			getValue: m,
			getOptions: g,
			getDisabled: v,
			getOptionProps: y
		};
	}
}), Jt = [
	"id",
	"value",
	"name",
	"disabled",
	"autocomplete",
	"tabindex",
	"readonly",
	"aria-activedescendant",
	"aria-controls",
	"aria-expanded",
	"aria-label"
], Yt = ["textContent"], Xt = { key: 1 };
function Zt(t, n, r, s, c, l) {
	let u = g("el-tag"), d = g("el-tooltip"), f = g("el-icon"), p = g("el-option"), m = g("el-option-group"), h = g("el-options"), _ = g("el-scrollbar"), v = g("el-select-menu"), y = i("click-outside");
	return b((j(), C("div", T({
		ref: "selectRef",
		class: [t.nsSelect.b(), t.nsSelect.m(t.selectSize)]
	}, { [O(t.mouseEnterEventName)]: n[11] ||= (e) => t.states.inputHovering = !0 }, { onMouseleave: n[12] ||= (e) => t.states.inputHovering = !1 }), [a(d, {
		ref: "tooltipRef",
		visible: t.dropdownMenuVisible,
		placement: t.placement,
		teleported: t.teleported,
		"popper-class": [t.nsSelect.e("popper"), t.popperClass],
		"popper-style": t.popperStyle,
		"popper-options": t.popperOptions,
		"fallback-placements": t.fallbackPlacements,
		effect: t.effect,
		pure: "",
		trigger: "click",
		transition: `${t.nsSelect.namespace.value}-zoom-in-top`,
		"stop-popper-mouse-event": !1,
		"gpu-acceleration": !1,
		persistent: t.persistent,
		"append-to": t.appendTo,
		"show-arrow": t.showArrow,
		offset: t.offset,
		onBeforeShow: t.handleMenuEnter,
		onHide: n[10] ||= (e) => t.states.isBeforeHide = !1
	}, {
		default: P(() => [S("div", {
			ref: "wrapperRef",
			class: e([
				t.nsSelect.e("wrapper"),
				t.nsSelect.is("focused", t.isFocused),
				t.nsSelect.is("hovering", t.states.inputHovering),
				t.nsSelect.is("filterable", t.filterable),
				t.nsSelect.is("disabled", t.selectDisabled)
			]),
			onClick: n[7] ||= W((...e) => t.toggleMenu && t.toggleMenu(...e), ["prevent"])
		}, [
			t.$slots.prefix ? (j(), C("div", {
				key: 0,
				ref: "prefixRef",
				class: e(t.nsSelect.e("prefix"))
			}, [B(t.$slots, "prefix")], 2)) : V("v-if", !0),
			S("div", {
				ref: "selectionRef",
				class: e([t.nsSelect.e("selection"), t.nsSelect.is("near", t.multiple && !t.$slots.prefix && !!t.states.selected.length)])
			}, [
				t.multiple ? B(t.$slots, "tag", {
					key: 0,
					data: t.states.selected,
					deleteTag: t.deleteTag,
					selectDisabled: t.selectDisabled
				}, () => [(j(!0), C(N, null, w(t.showTagList, (n) => (j(), C("div", {
					key: t.getValueKey(n),
					class: e(t.nsSelect.e("selected-item"))
				}, [a(u, {
					closable: !t.selectDisabled && !n.isDisabled,
					size: t.collapseTagSize,
					type: t.tagType,
					effect: t.tagEffect,
					"disable-transitions": "",
					style: M(t.tagStyle),
					onClose: (e) => t.deleteTag(e, n)
				}, {
					default: P(() => [S("span", { class: e(t.nsSelect.e("tags-text")) }, [B(t.$slots, "label", {
						index: n.index,
						label: n.currentLabel,
						value: n.value
					}, () => [o(F(n.currentLabel), 1)])], 2)]),
					_: 2
				}, 1032, [
					"closable",
					"size",
					"type",
					"effect",
					"style",
					"onClose"
				])], 2))), 128)), t.collapseTags && t.states.selected.length > t.maxCollapseTags ? (j(), L(d, {
					key: 0,
					ref: "tagTooltipRef",
					disabled: t.dropdownMenuVisible || !t.collapseTagsTooltip,
					"fallback-placements": t.tagTooltip?.fallbackPlacements ?? [
						"bottom",
						"top",
						"right",
						"left"
					],
					effect: t.tagTooltip?.effect ?? t.effect,
					placement: t.tagTooltip?.placement ?? "bottom",
					"popper-class": t.tagTooltip?.popperClass ?? t.popperClass,
					"popper-style": t.tagTooltip?.popperStyle ?? t.popperStyle,
					teleported: t.tagTooltip?.teleported ?? t.teleported,
					"append-to": t.tagTooltip?.appendTo ?? t.appendTo,
					"popper-options": t.tagTooltip?.popperOptions ?? t.popperOptions,
					transition: t.tagTooltip?.transition,
					"show-after": t.tagTooltip?.showAfter,
					"hide-after": t.tagTooltip?.hideAfter,
					"auto-close": t.tagTooltip?.autoClose,
					offset: t.tagTooltip?.offset
				}, {
					default: P(() => [S("div", {
						ref: "collapseItemRef",
						class: e(t.nsSelect.e("selected-item"))
					}, [a(u, {
						closable: !1,
						size: t.collapseTagSize,
						type: t.tagType,
						effect: t.tagEffect,
						"disable-transitions": "",
						style: M(t.collapseTagStyle)
					}, {
						default: P(() => [S("span", { class: e(t.nsSelect.e("tags-text")) }, " + " + F(t.states.selected.length - t.maxCollapseTags), 3)]),
						_: 1
					}, 8, [
						"size",
						"type",
						"effect",
						"style"
					])], 2)]),
					content: P(() => [S("div", {
						ref: "tagMenuRef",
						class: e(t.nsSelect.e("selection"))
					}, [(j(!0), C(N, null, w(t.collapseTagList, (n) => (j(), C("div", {
						key: t.getValueKey(n),
						class: e(t.nsSelect.e("selected-item"))
					}, [a(u, {
						class: "in-tooltip",
						closable: !t.selectDisabled && !n.isDisabled,
						size: t.collapseTagSize,
						type: t.tagType,
						effect: t.tagEffect,
						"disable-transitions": "",
						onClose: (e) => t.deleteTag(e, n)
					}, {
						default: P(() => [S("span", { class: e(t.nsSelect.e("tags-text")) }, [B(t.$slots, "label", {
							index: n.index,
							label: n.currentLabel,
							value: n.value
						}, () => [o(F(n.currentLabel), 1)])], 2)]),
						_: 2
					}, 1032, [
						"closable",
						"size",
						"type",
						"effect",
						"onClose"
					])], 2))), 128))], 2)]),
					_: 3
				}, 8, [
					"disabled",
					"fallback-placements",
					"effect",
					"placement",
					"popper-class",
					"popper-style",
					"teleported",
					"append-to",
					"popper-options",
					"transition",
					"show-after",
					"hide-after",
					"auto-close",
					"offset"
				])) : V("v-if", !0)]) : V("v-if", !0),
				S("div", { class: e([
					t.nsSelect.e("selected-item"),
					t.nsSelect.e("input-wrapper"),
					t.nsSelect.is("hidden", !t.filterable || t.selectDisabled || t.multiple && !t.states.inputValue && !t.isFocused)
				]) }, [S("input", {
					id: t.inputId,
					ref: "inputRef",
					value: t.states.inputValue,
					type: "text",
					name: t.name,
					class: e([t.nsSelect.e("input"), t.nsSelect.is(t.selectSize)]),
					disabled: t.selectDisabled,
					autocomplete: t.autocomplete,
					style: M(t.inputStyle),
					tabindex: t.tabindex,
					role: "combobox",
					readonly: !t.filterable,
					spellcheck: "false",
					"aria-activedescendant": t.hoverOption?.id || "",
					"aria-controls": t.contentId,
					"aria-expanded": t.dropdownMenuVisible,
					"aria-label": t.ariaLabel,
					"aria-autocomplete": "none",
					"aria-haspopup": "listbox",
					onKeydown: n[0] ||= (...e) => t.handleKeydown && t.handleKeydown(...e),
					onCompositionstart: n[1] ||= (...e) => t.handleCompositionStart && t.handleCompositionStart(...e),
					onCompositionupdate: n[2] ||= (...e) => t.handleCompositionUpdate && t.handleCompositionUpdate(...e),
					onCompositionend: n[3] ||= (...e) => t.handleCompositionEnd && t.handleCompositionEnd(...e),
					onInput: n[4] ||= (...e) => t.onInput && t.onInput(...e),
					onChange: n[5] ||= W(() => {}, ["stop"]),
					onClick: n[6] ||= W((...e) => t.toggleMenu && t.toggleMenu(...e), ["stop"])
				}, null, 46, Jt), t.filterable ? (j(), C("span", {
					key: 0,
					ref: "calculatorRef",
					"aria-hidden": "true",
					class: e(t.nsSelect.e("input-calculator")),
					textContent: F(t.states.inputValue)
				}, null, 10, Yt)) : V("v-if", !0)], 2),
				t.shouldShowPlaceholder ? (j(), C("div", {
					key: 1,
					class: e([
						t.nsSelect.e("selected-item"),
						t.nsSelect.e("placeholder"),
						t.nsSelect.is("transparent", !t.hasModelValue || t.expanded && !t.states.inputValue)
					])
				}, [t.hasModelValue ? B(t.$slots, "label", {
					key: 0,
					index: t.getOption(t.modelValue).index,
					label: t.currentPlaceholder,
					value: t.modelValue
				}, () => [S("span", null, F(t.currentPlaceholder), 1)]) : (j(), C("span", Xt, F(t.currentPlaceholder), 1))], 2)) : V("v-if", !0)
			], 2),
			S("div", {
				ref: "suffixRef",
				class: e(t.nsSelect.e("suffix"))
			}, [
				t.iconComponent && !t.showClearBtn ? (j(), L(f, {
					key: 0,
					class: e([
						t.nsSelect.e("caret"),
						t.nsSelect.e("icon"),
						t.iconReverse
					])
				}, {
					default: P(() => [(j(), L(z(t.iconComponent)))]),
					_: 1
				}, 8, ["class"])) : V("v-if", !0),
				t.showClearBtn && t.clearIcon ? (j(), L(f, {
					key: 1,
					class: e([
						t.nsSelect.e("caret"),
						t.nsSelect.e("icon"),
						t.nsSelect.e("clear")
					]),
					onClick: t.handleClearClick
				}, {
					default: P(() => [(j(), L(z(t.clearIcon)))]),
					_: 1
				}, 8, ["class", "onClick"])) : V("v-if", !0),
				t.validateState && t.validateIcon && t.needStatusIcon ? (j(), L(f, {
					key: 2,
					class: e([
						t.nsInput.e("icon"),
						t.nsInput.e("validateIcon"),
						t.nsInput.is("loading", t.validateState === "validating")
					])
				}, {
					default: P(() => [(j(), L(z(t.validateIcon)))]),
					_: 1
				}, 8, ["class"])) : V("v-if", !0)
			], 2)
		], 2)]),
		content: P(() => [a(v, { ref: "menuRef" }, {
			default: P(() => [
				t.$slots.header ? (j(), C("div", {
					key: 0,
					class: e(t.nsSelect.be("dropdown", "header")),
					onClick: n[8] ||= W(() => {}, ["stop"])
				}, [B(t.$slots, "header")], 2)) : V("v-if", !0),
				b(a(_, {
					id: t.contentId,
					ref: "scrollbarRef",
					tag: "ul",
					"wrap-class": t.nsSelect.be("dropdown", "wrap"),
					"view-class": t.nsSelect.be("dropdown", "list"),
					class: e([t.nsSelect.is("empty", t.filteredOptionsCount === 0)]),
					role: "listbox",
					"aria-label": t.ariaLabel,
					"aria-orientation": "vertical",
					onScroll: t.popupScroll,
					onEndReached: t.endReached
				}, {
					default: P(() => [t.showNewOption ? (j(), L(p, {
						key: 0,
						value: t.states.inputValue,
						created: !0
					}, null, 8, ["value"])) : V("v-if", !0), a(h, null, {
						default: P(() => [B(t.$slots, "default", {}, () => [(j(!0), C(N, null, w(t.options, (e, n) => (j(), C(N, { key: n }, [t.getOptions(e)?.length ? (j(), L(m, {
							key: 0,
							label: t.getLabel(e),
							disabled: t.getDisabled(e)
						}, {
							default: P(() => [(j(!0), C(N, null, w(t.getOptions(e), (e) => (j(), L(p, T({ key: t.getValue(e) }, { ref_for: !0 }, t.getOptionProps(e)), null, 16))), 128))]),
							_: 2
						}, 1032, ["label", "disabled"])) : (j(), L(p, T({
							key: 1,
							ref_for: !0
						}, t.getOptionProps(e)), null, 16))], 64))), 128))])]),
						_: 3
					})]),
					_: 3
				}, 8, [
					"id",
					"wrap-class",
					"view-class",
					"class",
					"aria-label",
					"onScroll",
					"onEndReached"
				]), [[H, t.states.options.size > 0 && !t.loading]]),
				t.$slots.loading && t.loading ? (j(), C("div", {
					key: 1,
					class: e(t.nsSelect.be("dropdown", "loading"))
				}, [B(t.$slots, "loading")], 2)) : t.loading || t.filteredOptionsCount === 0 ? (j(), C("div", {
					key: 2,
					class: e(t.nsSelect.be("dropdown", "empty"))
				}, [B(t.$slots, "empty", {}, () => [S("span", null, F(t.emptyText), 1)])], 2)) : V("v-if", !0),
				t.$slots.footer ? (j(), C("div", {
					key: 3,
					class: e(t.nsSelect.be("dropdown", "footer")),
					onClick: n[9] ||= W(() => {}, ["stop"])
				}, [B(t.$slots, "footer")], 2)) : V("v-if", !0)
			]),
			_: 3
		}, 512)]),
		_: 3
	}, 8, [
		"visible",
		"placement",
		"teleported",
		"popper-class",
		"popper-style",
		"popper-options",
		"fallback-placements",
		"effect",
		"transition",
		"persistent",
		"append-to",
		"show-arrow",
		"offset",
		"onBeforeShow"
	])], 16)), [[
		y,
		t.handleClickOutside,
		t.popperRef
	]]);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/select/index.mjs
var Qt = me(/* @__PURE__ */ ze(qt, [["render", Zt]]), {
	Option: Pt,
	OptionGroup: Lt
}), $t = he(Pt), en = he(Lt);
//#endregion
export { rt as S, lt as _, Et as a, ot as b, St as c, mt as d, pt as f, $ as g, dt as h, Dt as i, Ct as l, ut as m, en as n, wt as o, ft as p, Qt as r, Tt as s, $t as t, xt as u, ct as v, at as x, st as y };

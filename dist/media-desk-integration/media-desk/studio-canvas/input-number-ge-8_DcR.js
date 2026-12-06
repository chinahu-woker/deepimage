import { $n as e, An as t, Bn as n, D as r, Ht as i, Jn as a, On as o, Yt as s, b as c, ct as l, g as u, gn as d, k as f, mt as p, pt as ee, qt as m, v as h, vn as te, w as g, xt as _, y as v } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { C as y, w as ne } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { D as re, N as b, O as ie } from "./css-CoqusTRR.js";
import { n as x, r as S, t as C } from "./event-Da5h3Aj4.js";
import { A as ae, Dt as w, E as oe, G as T, Mt as E, Z as D, ct as O, dt as k, ft as A, kt as j, lt as se, o as M, r as ce, t as N, tt as le } from "./css-CUtb0eh_.js";
import { i as ue } from "./css-Db6J0MvD.js";
import { a as de } from "./use-locale-QHB8SuIo.js";
import { n as fe, r as pe } from "./use-form-common-props-E4JlmLGb.js";
import { i as P, t as me } from "./use-form-item-DKCwLwtX.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/directives/repeat-click/index.mjs
var F = "_RepeatClick", I = {
	beforeMount(e, t) {
		let r = t.value, { interval: i = 100, delay: a = 600 } = n(r) ? {} : r, o, s, c = () => n(r) ? r() : r.handler(), l = () => {
			s &&= (clearTimeout(s), void 0), o &&= (clearInterval(o), void 0);
		}, u = (e) => {
			e.button === 0 && (l(), c(), document.addEventListener("mouseup", l, {
				once: !0,
				capture: !0
			}), s = setTimeout(() => {
				o = setInterval(() => {
					c();
				}, i);
			}, a));
		};
		e[F] = {
			start: u,
			clear: l
		}, e.addEventListener("mousedown", u);
	},
	unmounted(e) {
		if (!e[F]) return;
		let { start: t, clear: n } = e[F];
		t && e.removeEventListener("mousedown", t), n && (n(), document.removeEventListener("mouseup", n, !0)), e[F] = null;
	}
}, L = k({
	id: {
		type: String,
		default: void 0
	},
	step: {
		type: Number,
		default: 1
	},
	stepStrictly: Boolean,
	max: {
		type: Number,
		default: 2 ** 53 - 1
	},
	min: {
		type: Number,
		default: -(2 ** 53 - 1)
	},
	modelValue: { type: [Number, null] },
	readonly: Boolean,
	disabled: {
		type: Boolean,
		default: void 0
	},
	size: D,
	controls: {
		type: Boolean,
		default: !0
	},
	controlsPosition: {
		type: String,
		default: "",
		values: ["", "right"]
	},
	valueOnClear: {
		type: A([
			String,
			Number,
			null
		]),
		validator: (e) => e === null || w(e) || ["min", "max"].includes(e),
		default: null
	},
	name: String,
	placeholder: String,
	precision: {
		type: Number,
		validator: (e) => e >= 0 && e === Number.parseInt(`${e}`, 10)
	},
	validateEvent: {
		type: Boolean,
		default: !0
	},
	...P(["ariaLabel"]),
	inputmode: {
		type: A(String),
		default: void 0
	},
	align: {
		type: A(String),
		default: "center"
	},
	disabledScientific: Boolean,
	formatter: { type: Function },
	parser: { type: Function },
	tabindex: {
		type: [String, Number],
		default: 0
	}
}), R = {
	[C]: (e, t) => t !== e,
	blur: (e) => e instanceof FocusEvent,
	focus: (e) => e instanceof FocusEvent,
	[x]: (e) => w(e) || E(e),
	[S]: (e) => w(e) || E(e)
}, he = ["aria-label"], ge = ["aria-label"], z = T(/* @__PURE__ */ f({
	name: "ElInputNumber",
	__name: "input-number",
	props: L,
	emits: R,
	setup(n, { expose: f, emit: T }) {
		let D = n, k = T, { t: A } = de(), P = le("input-number"), F = te(), L = d({
			currentValue: D.modelValue,
			userInput: null
		}), { formItem: R } = me(), z = u(() => w(D.modelValue) && D.modelValue <= D.min), B = u(() => w(D.modelValue) && D.modelValue >= D.max), _e = u(() => {
			let e = K(D.step);
			return j(D.precision) ? Math.max(K(D.modelValue), e) : (e > D.precision && O("InputNumber", "precision should not be less than the decimal places of step"), D.precision);
		}), V = u(() => D.controls && D.controlsPosition === "right"), H = pe(), U = fe(), W = u(() => {
			if (L.userInput !== null) return L.userInput;
			let e = L.currentValue;
			if (E(e)) return "";
			if (w(e)) {
				if (Number.isNaN(e)) return "";
				j(D.precision) || (e = e.toFixed(D.precision));
			}
			return e;
		}), G = (e, t) => {
			if (j(t) && (t = _e.value), t === 0) return Math.round(e);
			let n = String(e), r = n.indexOf(".");
			if (r === -1 || !n.replace(".", "").split("")[r + t]) return e;
			let i = n.length;
			return n.charAt(i - 1) === "5" && (n = `${n.slice(0, Math.max(0, i - 1))}6`), Number.parseFloat(Number(n).toFixed(t));
		}, K = (e) => {
			if (E(e)) return 0;
			let t = e.toString(), n = t.indexOf("."), r = 0;
			return n !== -1 && (r = t.length - n - 1), r;
		}, q = (e, t = 1) => w(e) ? e >= 2 ** 53 - 1 && t === 1 ? (O("InputNumber", "The value has reached the maximum safe integer limit."), e) : e <= -(2 ** 53 - 1) && t === -1 ? (O("InputNumber", "The value has reached the minimum safe integer limit."), e) : G(e + D.step * t) : L.currentValue, ve = (e) => {
			let t = re(e), n = ie(e);
			if (D.disabledScientific && ["e", "E"].includes(n)) {
				e.preventDefault();
				return;
			}
			switch (t) {
				case b.up:
					e.preventDefault(), J();
					break;
				case b.down: e.preventDefault(), Y();
			}
		}, J = () => {
			D.readonly || U.value || B.value || (Z(q(Number(W.value) || 0)), k(x, L.currentValue), $());
		}, Y = () => {
			D.readonly || U.value || z.value || (Z(q(Number(W.value) || 0, -1)), k(x, L.currentValue), $());
		}, X = (e, t) => {
			let { max: n, min: r, step: i, precision: o, stepStrictly: s, valueOnClear: c } = D;
			n < r && se("InputNumber", "min should not be greater than max.");
			let l = e ? Number.parseFloat(String(e)) : Number(e);
			if (E(e) || Number.isNaN(l)) return null;
			if (e === "") {
				if (c === null) return null;
				l = a(c) ? {
					min: r,
					max: n
				}[c] : c;
			}
			return s && (l = G(Math.round(G(l / i)) * i, o), l !== e && t && k("update:modelValue", l)), j(o) || (l = G(l, o)), (l > n || l < r) && (l = l > n ? n : r, t && k("update:modelValue", l)), l;
		}, Z = (e, n = !0) => {
			let r = L.currentValue, i = X(e);
			if (!n) {
				k(S, i);
				return;
			}
			L.userInput = null, !(r === i && e) && (k(S, i), r !== i && k(C, i, r), D.validateEvent && R?.validate?.("change").catch(t), L.currentValue = i);
		}, ye = (e) => {
			L.userInput = e;
			let t = e === "" ? null : Number.parseFloat(e);
			Number.isNaN(t) && (t = null), k(x, t), Z(t, !1);
		}, be = (e) => {
			let t = e === "" ? "" : Number.parseFloat(e);
			(w(t) && !Number.isNaN(t) || D.formatter && Number.isNaN(t) || t === "") && Z(t), $(), L.userInput = null;
		}, xe = () => {
			F.value?.focus?.();
		}, Q = () => {
			F.value?.blur?.();
		}, Se = (e) => {
			k("focus", e);
		}, Ce = (e) => {
			L.userInput = null, L.currentValue === null && F.value?.input && (F.value.input.value = D.formatter?.("") ?? ""), k("blur", e), D.validateEvent && R?.validate?.("blur").catch(t);
		}, $ = () => {
			L.currentValue !== D.modelValue && (L.currentValue = D.modelValue);
		}, we = (e) => {
			document.activeElement === e.target && e.preventDefault();
		};
		return i(() => D.modelValue, (e, t) => {
			let n = X(e, !0);
			L.userInput === null && n !== t && (L.currentValue = n);
		}, { immediate: !0 }), i(() => D.precision, () => {
			L.currentValue = X(D.modelValue);
		}), l(() => {
			let { min: e, max: t, modelValue: n } = D, r = F.value?.input;
			if (r.setAttribute("role", "spinbutton"), Number.isFinite(t) ? r.setAttribute("aria-valuemax", String(t)) : r.removeAttribute("aria-valuemax"), Number.isFinite(e) ? r.setAttribute("aria-valuemin", String(e)) : r.removeAttribute("aria-valuemin"), r.setAttribute("aria-valuenow", L.currentValue || L.currentValue === 0 ? String(L.currentValue) : ""), r.setAttribute("aria-disabled", String(U.value)), !w(n) && n != null) {
				let e = Number(n);
				Number.isNaN(e) && (e = null), k(S, e);
			}
			r.addEventListener("wheel", we, { passive: !1 });
		}), ee(() => {
			(F.value?.input)?.setAttribute("aria-valuenow", `${L.currentValue ?? ""}`);
		}), f({
			focus: xe,
			blur: Q
		}), (t, i) => (p(), c("div", {
			class: e([
				o(P).b(),
				o(P).m(o(H)),
				o(P).is("disabled", o(U)),
				o(P).is("without-controls", !n.controls),
				o(P).is("controls-right", V.value),
				o(P).is(n.align, !!n.align)
			]),
			onDragstart: i[0] ||= ne(() => {}, ["prevent"])
		}, [
			n.controls ? s((p(), c("span", {
				key: 0,
				role: "button",
				"aria-label": o(A)("el.inputNumber.decrease"),
				class: e([o(P).e("decrease"), o(P).is("disabled", z.value)]),
				onKeydown: y(Y, ["enter"])
			}, [_(t.$slots, "decrease-icon", {}, () => [r(o(N), null, {
				default: m(() => [V.value ? (p(), h(o(ce), { key: 0 })) : (p(), h(o(oe), { key: 1 }))]),
				_: 1
			})])], 42, he)), [[o(I), Y]]) : v("v-if", !0),
			n.controls ? s((p(), c("span", {
				key: 1,
				role: "button",
				"aria-label": o(A)("el.inputNumber.increase"),
				class: e([o(P).e("increase"), o(P).is("disabled", B.value)]),
				onKeydown: y(J, ["enter"])
			}, [_(t.$slots, "increase-icon", {}, () => [r(o(N), null, {
				default: m(() => [V.value ? (p(), h(o(M), { key: 0 })) : (p(), h(o(ae), { key: 1 }))]),
				_: 1
			})])], 42, ge)), [[o(I), J]]) : v("v-if", !0),
			r(o(ue), {
				id: n.id,
				ref_key: "input",
				ref: F,
				type: n.formatter ? "text" : "number",
				step: n.step,
				"model-value": W.value,
				placeholder: n.placeholder,
				readonly: n.readonly,
				disabled: o(U),
				size: o(H),
				max: n.max,
				min: n.min,
				name: n.name,
				"aria-label": n.ariaLabel,
				"validate-event": !1,
				inputmode: n.inputmode,
				formatter: n.formatter,
				parser: n.parser,
				tabindex: n.tabindex,
				onKeydown: ve,
				onBlur: Ce,
				onFocus: Se,
				onInput: ye,
				onChange: be
			}, g({ _: 2 }, [t.$slots.prefix ? {
				name: "prefix",
				fn: m(() => [_(t.$slots, "prefix")]),
				key: "0"
			} : void 0, t.$slots.suffix ? {
				name: "suffix",
				fn: m(() => [_(t.$slots, "suffix")]),
				key: "1"
			} : void 0]), 1032, [
				"id",
				"type",
				"step",
				"model-value",
				"placeholder",
				"readonly",
				"disabled",
				"size",
				"max",
				"min",
				"name",
				"aria-label",
				"inputmode",
				"formatter",
				"parser",
				"tabindex"
			])
		], 34));
	}
}));
//#endregion
export { I as i, R as n, L as r, z as t };

import { $n as e, Bn as t, D as n, E as r, Ht as i, J as a, Jn as o, L as s, On as c, Pn as l, Rn as u, Yt as d, Z as f, _ as ee, b as p, ct as te, g as m, gt as h, k as g, mt as _, nr as ne, o as re, qt as v, rr as ie, tt as ae, v as y, vn as b, wt as oe, xt as x, y as S, yn as C } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S as se, f as w, t as ce, w as le } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { $ as T, Dt as E, G as D, Mt as O, Tt as ue, Y as de, Z as k, ct as A, dt as j, ft as M, ht as N, q as fe, rt as P, t as pe, tt as F, wt as I } from "./css-CUtb0eh_.js";
import { C as me, o as L } from "./dist-CViz-tab.js";
import { f as he, g as ge } from "./dist-uNppaOZK.js";
import { t as R } from "./_baseIsEqual-B0iiA5es.js";
import { a as _e, r as ve } from "./use-locale-QHB8SuIo.js";
import { a as ye, n as be, r as xe } from "./icon-vPhpJWBP.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/constants/aria.mjs
var z = {
	tab: "Tab",
	enter: "Enter",
	space: "Space",
	left: "ArrowLeft",
	up: "ArrowUp",
	right: "ArrowRight",
	down: "ArrowDown",
	esc: "Escape",
	delete: "Delete",
	backspace: "Backspace",
	numpadEnter: "NumpadEnter",
	pageUp: "PageUp",
	pageDown: "PageDown",
	home: "Home",
	end: "End"
}, Se = () => L && /firefox/i.test(window.navigator.userAgent), Ce = () => L && /android/i.test(window.navigator.userAgent);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/isEqual.js
function we(e, t) {
	return R(e, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/utils/dom/event.mjs
var Te = (e, t, { checkForDefaultPrevented: n = !0 } = {}) => (r) => {
	let i = e?.(r);
	if (n === !1 || !i) return t?.(r);
}, Ee = (e) => (t) => t.pointerType === "mouse" ? e(t) : void 0, De = (e) => {
	if (e.code && e.code !== "Unidentified") return e.code;
	let t = Oe(e);
	if (t) {
		if (Object.values(z).includes(t)) return t;
		switch (t) {
			case " ": return z.space;
			default: return "";
		}
	}
	return "";
}, Oe = (e) => {
	let t = e.key && e.key !== "Unidentified" ? e.key : "";
	if (!t && e.type === "keyup" && Ce()) {
		let n = e.target;
		t = n.value.charAt(n.selectionStart - 1);
	}
	return t;
}, ke = { current: 0 }, Ae = b(0), B = 2e3, V = Symbol("elZIndexContextKey"), H = Symbol("zIndexContextKey"), je = (e) => {
	let t = s() ? a(V, ke) : ke, n = e || (s() ? a(H, void 0) : void 0), r = m(() => {
		let e = c(n);
		return E(e) ? e : B;
	}), i = m(() => r.value + Ae.value);
	return !L && !a(V) && A("ZIndexInjection", "Looks like you are using server rendering, you must provide a z-index provider to ensure the hydration process to be succeed\nusage: app.provide(ZINDEX_INJECTION_KEY, { current: 0 })"), {
		initialZIndex: r,
		currentZIndex: i,
		nextZIndex: () => (t.current++, Ae.value = t.current, i.value)
	};
}, U = Symbol("emptyValuesContextKey"), Me = "use-empty-values", Ne = [
	"",
	void 0,
	null
], Pe = j({
	emptyValues: Array,
	valueOnClear: {
		type: M([
			String,
			Number,
			Boolean,
			Function
		]),
		default: void 0,
		validator: (e) => (e = t(e) ? e() : e, u(e) ? e.every((e) => !e) : !e)
	}
}), Fe = (e, n) => {
	let r = s() ? a(U, b({})) : b({}), i = m(() => e.emptyValues || r.value.emptyValues || Ne), o = m(() => t(e.valueOnClear) ? e.valueOnClear() : e.valueOnClear === void 0 ? t(r.value.valueOnClear) ? r.value.valueOnClear() : r.value.valueOnClear === void 0 ? n === void 0 ? void 0 : n : r.value.valueOnClear : e.valueOnClear), c = (e) => {
		let t = !0;
		return t = u(e) ? i.value.some((t) => we(e, t)) : i.value.includes(e), t;
	};
	return c(o.value) || A(Me, "value-on-clear should be a value of empty-values"), {
		emptyValues: i,
		valueOnClear: o,
		isEmptyValue: c
	};
}, Ie = (e) => e, Le = j({
	value: {
		type: [String, Number],
		default: ""
	},
	max: {
		type: Number,
		default: 99
	},
	isDot: Boolean,
	hidden: Boolean,
	type: {
		type: String,
		values: [
			"primary",
			"success",
			"warning",
			"info",
			"danger"
		],
		default: "danger"
	},
	showZero: {
		type: Boolean,
		default: !0
	},
	color: String,
	badgeStyle: {
		type: M([
			String,
			Object,
			Array,
			Boolean
		]),
		default: void 0
	},
	offset: {
		type: M(Array),
		default: () => [0, 0]
	},
	badgeClass: {
		type: M([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	}
}), Re = D(/* @__PURE__ */ g({
	name: "ElBadge",
	__name: "badge",
	props: Le,
	setup(t, { expose: i }) {
		let a = t, o = F("badge"), s = m(() => a.isDot ? "" : E(a.value) && E(a.max) && a.max < a.value ? `${a.max}+` : `${a.value}`), l = m(() => [{
			backgroundColor: a.color,
			marginRight: P(-a.offset[0]),
			marginTop: P(a.offset[1])
		}, a.badgeStyle ?? {}]);
		return i({ content: s }), (i, a) => (_(), p("div", { class: e(c(o).b()) }, [x(i.$slots, "default"), n(ce, { name: `${c(o).namespace.value}-zoom-in-center` }, {
			default: v(() => [!t.hidden && (s.value || t.isDot || i.$slots.content) ? (_(), p("sup", {
				key: 0,
				class: e([
					c(o).e("content"),
					c(o).em("content", t.type),
					c(o).is("fixed", !!i.$slots.default),
					c(o).is("dot", t.isDot),
					c(o).is("hide-zero", !t.showZero && t.value === 0),
					t.badgeClass
				]),
				style: ne(l.value)
			}, [x(i.$slots, "content", { value: s.value }, () => [r(ie(s.value), 1)])], 6)) : S("v-if", !0)]),
			_: 3
		}, 8, ["name"])], 2));
	}
})), W = Symbol(), G = b();
function K(e, t = void 0) {
	let n = s() ? a(W, G) : G;
	return e ? m(() => n.value?.[e] ?? t) : n;
}
function ze(e, t) {
	let n = K(), r = F(e, m(() => n.value?.namespace || "el")), i = _e(m(() => n.value?.locale)), a = je(m(() => {
		let e = n.value?.zIndex;
		return O(e) || Number.isNaN(e) ? B : e;
	})), o = m(() => c(t) || n.value?.size || "");
	return q(m(() => c(n) || {})), {
		ns: r,
		locale: i,
		zIndex: a,
		size: o
	};
}
var q = (e, t, n = !1) => {
	let r = !!s(), i = r ? K() : void 0, a = t?.provide ?? (r ? h : void 0);
	if (!a) {
		A("provideGlobalConfig", "provideGlobalConfig() can only be used inside setup().");
		return;
	}
	let o = m(() => {
		let t = c(e);
		return i?.value ? Be(i.value, t) : t;
	});
	return a(W, o), a(ve, m(() => o.value.locale)), a(T, m(() => o.value.namespace)), a(H, m(() => o.value.zIndex)), a(de, { size: m(() => o.value.size || "") }), a(U, m(() => ({
		emptyValues: o.value.emptyValues,
		valueOnClear: o.value.valueOnClear
	}))), (n || !G.value) && (G.value = o.value), o;
}, Be = (e, t) => {
	let n = [.../* @__PURE__ */ new Set([...N(e), ...N(t)])], r = {};
	for (let i of n) r[i] = t[i] === void 0 ? e[i] : t[i];
	return r;
}, Ve = j({
	a11y: {
		type: Boolean,
		default: !0
	},
	locale: { type: M(Object) },
	size: k,
	button: { type: M(Object) },
	card: { type: M(Object) },
	dialog: { type: M(Object) },
	link: { type: M(Object) },
	experimentalFeatures: { type: M(Object) },
	keyboardNavigation: {
		type: Boolean,
		default: !0
	},
	message: { type: M(Object) },
	zIndex: Number,
	namespace: {
		type: String,
		default: "el"
	},
	table: { type: M(Object) },
	...Pe
}), J = { placement: "top" }, He = g({
	name: "ElConfigProvider",
	props: Ve,
	setup(e, { slots: t }) {
		let n = q(e);
		return i(() => e.message, (e) => {
			Object.assign(J, n?.value?.message ?? {}, e ?? {});
		}, {
			immediate: !0,
			deep: !0
		}), () => x(t, "default", { config: n?.value });
	}
}), Y = [
	"primary",
	"success",
	"info",
	"warning",
	"error"
], X = [
	"top",
	"top-left",
	"top-right",
	"bottom",
	"bottom-left",
	"bottom-right"
], Z = Ie({
	customClass: "",
	dangerouslyUseHTMLString: !1,
	duration: 3e3,
	icon: void 0,
	id: "",
	message: "",
	onClose: void 0,
	showClose: !1,
	type: "info",
	plain: !1,
	offset: 16,
	placement: void 0,
	zIndex: 0,
	grouping: !1,
	repeatNum: 1,
	appendTo: L ? document.body : void 0
}), Ue = j({
	customClass: {
		type: M([
			String,
			Array,
			Object,
			Boolean
		]),
		default: Z.customClass
	},
	dangerouslyUseHTMLString: {
		type: Boolean,
		default: Z.dangerouslyUseHTMLString
	},
	duration: {
		type: Number,
		default: Z.duration
	},
	icon: {
		type: ye,
		default: Z.icon
	},
	id: {
		type: String,
		default: Z.id
	},
	message: {
		type: M([
			String,
			Object,
			Function
		]),
		default: Z.message
	},
	onClose: {
		type: M(Function),
		default: Z.onClose
	},
	showClose: {
		type: Boolean,
		default: Z.showClose
	},
	type: {
		type: String,
		values: Y,
		default: Z.type
	},
	plain: {
		type: Boolean,
		default: Z.plain
	},
	offset: {
		type: Number,
		default: Z.offset
	},
	placement: {
		type: String,
		values: X,
		default: Z.placement
	},
	zIndex: {
		type: Number,
		default: Z.zIndex
	},
	grouping: {
		type: Boolean,
		default: Z.grouping
	},
	repeatNum: {
		type: Number,
		default: Z.repeatNum
	}
}), We = { destroy: () => !0 }, Q = C({}), Ge = (e) => (Q[e] || (Q[e] = C([])), Q[e]), Ke = (e, t) => {
	let n = Q[t] || [], r = n.findIndex((t) => t.id === e), i = n[r], a;
	return r > 0 && (a = n[r - 1]), {
		current: i,
		prev: a
	};
}, qe = (e, t) => {
	let { prev: n } = Ke(e, t);
	return n ? n.vm.exposed.bottom.value : 0;
}, Je = (e, t, n) => (Q[n] || []).findIndex((t) => t.id === e) > 0 ? 16 : t, Ye = ["id"], Xe = ["innerHTML"], Ze = /* @__PURE__ */ g({
	name: "ElMessage",
	__name: "message",
	props: Ue,
	emits: We,
	setup(t, { expose: a, emit: o }) {
		let { Close: s } = be, l = t, u = o, f = b(!1), { ns: h, zIndex: g } = ze("message"), { currentZIndex: C, nextZIndex: w } = g, T = b(), E = b(!1), D = b(0), O, ue = m(() => l.type ? l.type === "error" ? "danger" : l.type : "info"), de = m(() => {
			let e = l.type;
			return { [h.bm("icon", e)]: e && xe[e] };
		}), k = m(() => l.icon || xe[l.type] || ""), A = m(() => l.placement || "top"), j = m(() => qe(l.id, A.value)), M = m(() => Math.max(Je(l.id, l.offset, A.value) + j.value, l.offset)), N = m(() => D.value + M.value), fe = m(() => A.value.includes("left") ? h.is("left") : A.value.includes("right") ? h.is("right") : h.is("center")), P = m(() => A.value.startsWith("top") ? "top" : "bottom"), F = m(() => ({
			[P.value]: `${M.value}px`,
			zIndex: C.value
		}));
		function I() {
			l.duration !== 0 && ({stop: O} = me(() => {
				R();
			}, l.duration));
		}
		function L() {
			O?.();
		}
		function R() {
			E.value = !1, ae(() => {
				f.value || (l.onClose?.(), u("destroy"));
			});
		}
		function _e(e) {
			De(e) === z.esc && R();
		}
		return te(() => {
			I(), w(), E.value = !0;
		}), i(() => l.repeatNum, () => {
			L(), I();
		}), he(document, "keydown", _e), ge(T, () => {
			D.value = T.value.getBoundingClientRect().height;
		}), a({
			visible: E,
			bottom: N,
			close: R
		}), (i, a) => (_(), y(ce, {
			name: c(h).b("fade"),
			onBeforeEnter: a[0] ||= (e) => f.value = !0,
			onBeforeLeave: t.onClose,
			onAfterLeave: a[1] ||= (e) => i.$emit("destroy"),
			persisted: ""
		}, {
			default: v(() => [d(ee("div", {
				id: t.id,
				ref_key: "messageRef",
				ref: T,
				class: e([
					c(h).b(),
					{ [c(h).m(t.type)]: t.type },
					c(h).is("closable", t.showClose),
					c(h).is("plain", t.plain),
					c(h).is("bottom", P.value === "bottom"),
					fe.value,
					t.customClass
				]),
				style: ne(F.value),
				role: "alert",
				onMouseenter: L,
				onMouseleave: I
			}, [
				t.repeatNum > 1 ? (_(), y(c(Re), {
					key: 0,
					value: t.repeatNum,
					type: ue.value,
					class: e(c(h).e("badge"))
				}, null, 8, [
					"value",
					"type",
					"class"
				])) : S("v-if", !0),
				k.value ? (_(), y(c(pe), {
					key: 1,
					class: e([c(h).e("icon"), de.value])
				}, {
					default: v(() => [(_(), y(oe(k.value)))]),
					_: 1
				}, 8, ["class"])) : S("v-if", !0),
				!t.dangerouslyUseHTMLString || i.$slots.default ? (_(), p("p", {
					key: 2,
					class: e(c(h).e("content"))
				}, [x(i.$slots, "default", {}, () => [r(ie(t.message), 1)])], 2)) : (_(), p(re, { key: 3 }, [S(" Caution here, message could've been compromised, never use user's input as message "), ee("p", {
					class: e(c(h).e("content")),
					innerHTML: t.message
				}, null, 10, Xe)], 2112)),
				t.showClose ? (_(), y(c(pe), {
					key: 4,
					class: e(c(h).e("closeBtn")),
					onClick: le(R, ["stop"])
				}, {
					default: v(() => [n(c(s))]),
					_: 1
				}, 8, ["class"])) : S("v-if", !0)
			], 46, Ye), [[se, E.value]])]),
			_: 3
		}, 8, ["name", "onBeforeLeave"]));
	}
}), Qe = 1, $e = (e) => {
	if (!e.appendTo) e.appendTo = document.body;
	else if (o(e.appendTo)) {
		let t = document.querySelector(e.appendTo);
		ue(t) || (A("ElMessage", "the appendTo option is not an HTMLElement. Falling back to document.body."), t = document.body), e.appendTo = t;
	}
}, et = (e) => {
	!e.placement && o(J.placement) && J.placement && (e.placement = J.placement), e.placement ||= "top", X.includes(e.placement) || (A("ElMessage", `Invalid placement: ${e.placement}. Falling back to 'top'.`), e.placement = "top");
}, tt = (e) => {
	let n = !e || o(e) || f(e) || t(e) ? { message: e } : e, r = {
		...Z,
		...n
	};
	return $e(r), et(r), I(J.grouping) && !r.grouping && (r.grouping = J.grouping), E(J.duration) && r.duration === 3e3 && (r.duration = J.duration), E(J.offset) && r.offset === 16 && (r.offset = J.offset), I(J.showClose) && !r.showClose && (r.showClose = J.showClose), I(J.plain) && !r.plain && (r.plain = J.plain), r;
}, nt = (e) => {
	let t = Q[e.props.placement || "top"], n = t.indexOf(e);
	if (n === -1) return;
	t.splice(n, 1);
	let { handler: r } = e;
	r.close();
}, rt = ({ appendTo: e, ...r }, i) => {
	let a = `message_${Qe++}`, o = r.onClose, s = document.createElement("div"), c = {
		...r,
		id: a,
		onClose: () => {
			o?.(), nt(d);
		},
		onDestroy: () => {
			w(null, s);
		}
	}, l = n(Ze, c, t(c.message) || f(c.message) ? { default: t(c.message) ? c.message : () => c.message } : null);
	l.appContext = i || $._context, w(l, s), e.appendChild(s.firstElementChild);
	let u = l.component, d = {
		id: a,
		vnode: l,
		vm: u,
		handler: { close: () => {
			u.exposed.close();
		} },
		props: l.component.props
	};
	return d;
}, $ = (e = {}, t) => {
	if (!L) return { close: () => void 0 };
	let n = tt(e), r = Ge(n.placement || "top");
	if (n.grouping && r.length) {
		let e = r.find(({ vnode: e }) => e.props?.message === n.message);
		if (e) return e.props.repeatNum += 1, e.props.type = n.type, e.handler;
	}
	if (E(J.max) && r.length >= J.max) return { close: () => void 0 };
	let i = rt(n, t);
	return r.push(i), i.handler;
};
Y.forEach((e) => {
	$[e] = (t = {}, n) => $({
		...tt(t),
		type: e
	}, n);
});
function it(e) {
	for (let t in Q) if (l(Q, t)) {
		let n = [...Q[t]];
		for (let t of n) (!e || e === t.props.type) && t.handler.close();
	}
}
function at(e) {
	Q[e] && [...Q[e]].forEach((e) => e.handler.close());
}
$.closeAll = it, $.closeAllByPlacement = at, $._context = null;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/message/index.mjs
var ot = fe($, "$message");
//#endregion
export { we as A, B as C, De as D, Te as E, Se as M, z as N, Oe as O, V as S, H as T, Ne as _, Ue as a, Fe as b, J as c, ze as d, K as f, Ie as g, Le as h, X as i, Ce as j, Ee as k, Ve as l, Re as m, Z as n, Y as o, W as p, We as r, He as s, ot as t, q as u, Me as v, je as w, Pe as x, U as y };

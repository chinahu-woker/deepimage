import { $n as e, B as t, D as n, Ht as r, J as i, L as a, On as o, Rn as s, _ as c, b as l, bt as u, g as d, gt as f, k as p, mt as m, o as h, qt as g, rr as _, v, vn as y, wt as b, y as x } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { C as S } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { A as C, g as w } from "./css-CoqusTRR.js";
import { t as T } from "./event-Da5h3Aj4.js";
import { Dt as E, Ft as D, G as O, O as k, X as A, Z as j, a as M, ct as N, dt as P, ft as F, i as ee, t as I, tt as L, v as te, y as R } from "./css-CUtb0eh_.js";
import { i as ne } from "./css-Db6J0MvD.js";
import { r as re, t as ie } from "./css-Bn5Ipzhv.js";
import { p as ae } from "./css-CFMUdYTC.js";
import { a as z } from "./use-locale-QHB8SuIo.js";
import { a as B } from "./icon-vPhpJWBP.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/pagination/src/constants.mjs
var V = Symbol("elPaginationKey"), H = P({
	disabled: Boolean,
	currentPage: {
		type: Number,
		default: 1
	},
	prevText: { type: String },
	prevIcon: { type: B }
}), U = { click: (e) => e instanceof MouseEvent }, W = [
	"disabled",
	"aria-label",
	"aria-disabled"
], G = { key: 0 }, K = /* @__PURE__ */ p({
	name: "ElPaginationPrev",
	__name: "prev",
	props: H,
	emits: U,
	setup(e) {
		let t = e, { t: n } = z(), r = d(() => t.disabled || t.currentPage <= 1);
		return (e, t) => (m(), l("button", {
			type: "button",
			class: "btn-prev",
			disabled: r.value,
			"aria-label": e.prevText || o(n)("el.pagination.prev"),
			"aria-disabled": r.value,
			onClick: t[0] ||= (t) => e.$emit("click", t)
		}, [e.prevText ? (m(), l("span", G, _(e.prevText), 1)) : (m(), v(o(I), { key: 1 }, {
			default: g(() => [(m(), v(b(e.prevIcon)))]),
			_: 1
		}))], 8, W));
	}
}), q = P({
	disabled: Boolean,
	currentPage: {
		type: Number,
		default: 1
	},
	pageCount: {
		type: Number,
		default: 50
	},
	nextText: { type: String },
	nextIcon: { type: B }
}), oe = [
	"disabled",
	"aria-label",
	"aria-disabled"
], se = { key: 0 }, ce = /* @__PURE__ */ p({
	name: "ElPaginationNext",
	__name: "next",
	props: q,
	emits: ["click"],
	setup(e) {
		let t = e, { t: n } = z(), r = d(() => t.disabled || t.currentPage === t.pageCount || t.pageCount === 0);
		return (e, t) => (m(), l("button", {
			type: "button",
			class: "btn-next",
			disabled: r.value,
			"aria-label": e.nextText || o(n)("el.pagination.next"),
			"aria-disabled": r.value,
			onClick: t[0] ||= (t) => e.$emit("click", t)
		}, [e.nextText ? (m(), l("span", se, _(e.nextText), 1)) : (m(), v(o(I), { key: 1 }, {
			default: g(() => [(m(), v(b(e.nextIcon)))]),
			_: 1
		}))], 8, oe));
	}
}), J = () => i(V, {}), le = P({
	pageSize: {
		type: Number,
		required: !0
	},
	pageSizes: {
		type: F(Array),
		default: () => w([
			10,
			20,
			30,
			40,
			50,
			100
		])
	},
	popperClass: {
		type: F([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	popperStyle: {
		type: F([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	disabled: Boolean,
	teleported: Boolean,
	size: {
		type: String,
		values: D
	},
	appendSizeTo: String
}), ue = /* @__PURE__ */ p({
	name: "ElPaginationSizes",
	__name: "sizes",
	props: le,
	emits: ["page-size-change"],
	setup(t, { emit: i }) {
		let a = t, c = i, { t: f } = z(), p = L("pagination"), _ = J(), b = y(a.pageSize);
		r(() => a.pageSizes, (e, t) => {
			C(e, t) || s(e) && c("page-size-change", e.includes(a.pageSize) ? a.pageSize : a.pageSizes[0]);
		}), r(() => a.pageSize, (e) => {
			b.value = e;
		});
		let x = d(() => a.pageSizes);
		function S(e) {
			e !== b.value && (b.value = e, _.handleSizeChange?.(Number(e)));
		}
		return (t, r) => (m(), l("span", { class: e(o(p).e("sizes")) }, [n(o(re), {
			"model-value": b.value,
			disabled: t.disabled,
			"popper-class": t.popperClass,
			"popper-style": t.popperStyle,
			size: t.size,
			teleported: t.teleported,
			"validate-event": !1,
			"append-to": t.appendSizeTo,
			onChange: S
		}, {
			default: g(() => [(m(!0), l(h, null, u(x.value, (e) => (m(), v(o(ie), {
				key: e,
				value: e,
				label: e + o(f)("el.pagination.pagesize")
			}, null, 8, ["value", "label"]))), 128))]),
			_: 1
		}, 8, [
			"model-value",
			"disabled",
			"popper-class",
			"popper-style",
			"size",
			"teleported",
			"append-to"
		])], 2));
	}
}), de = P({ size: {
	type: String,
	values: D
} }), fe = ["disabled"], pe = /* @__PURE__ */ p({
	name: "ElPaginationJumper",
	__name: "jumper",
	props: de,
	setup(t) {
		let { t: r } = z(), i = L("pagination"), { pageCount: a, disabled: s, currentPage: u, changeEvent: f } = J(), p = y(), h = d(() => p.value ?? u?.value);
		function g(e) {
			p.value = e ? +e : "";
		}
		function v(e) {
			e = Math.trunc(+e), f?.(e), p.value = void 0;
		}
		return (t, u) => (m(), l("span", {
			class: e(o(i).e("jump")),
			disabled: o(s)
		}, [
			c("span", { class: e([o(i).e("goto")]) }, _(o(r)("el.pagination.goto")), 3),
			n(o(ne), {
				size: t.size,
				class: e([o(i).e("editor"), o(i).is("in-pagination")]),
				min: 1,
				max: o(a),
				disabled: o(s),
				"model-value": h.value,
				"validate-event": !1,
				"aria-label": o(r)("el.pagination.page"),
				type: "number",
				"onUpdate:modelValue": g,
				onChange: v
			}, null, 8, [
				"size",
				"class",
				"max",
				"disabled",
				"model-value",
				"aria-label"
			]),
			c("span", { class: e([o(i).e("classifier")]) }, _(o(r)("el.pagination.pageClassifier")), 3)
		], 10, fe));
	}
}), me = P({ total: {
	type: Number,
	default: 1e3
} }), he = ["disabled"], ge = /* @__PURE__ */ p({
	name: "ElPaginationTotal",
	__name: "total",
	props: me,
	setup(t) {
		let { t: n } = z(), r = L("pagination"), { disabled: i } = J();
		return (t, a) => (m(), l("span", {
			class: e(o(r).e("total")),
			disabled: o(i)
		}, _(o(n)("el.pagination.total", { total: t.total })), 11, he));
	}
}), _e = P({
	currentPage: {
		type: Number,
		default: 1
	},
	pageCount: {
		type: Number,
		required: !0
	},
	pagerCount: {
		type: Number,
		default: 7
	},
	disabled: Boolean
}), Y = [
	"aria-current",
	"aria-label",
	"tabindex"
], ve = ["tabindex", "aria-label"], ye = [
	"aria-current",
	"aria-label",
	"tabindex"
], be = ["tabindex", "aria-label"], xe = [
	"aria-current",
	"aria-label",
	"tabindex"
], Se = /* @__PURE__ */ p({
	name: "ElPaginationPager",
	__name: "pager",
	props: _e,
	emits: [T],
	setup(t, { emit: n }) {
		let i = t, a = n, s = L("pager"), c = L("icon"), { t: f } = z(), p = y(!1), g = y(!1), b = y(!1), C = y(!1), w = y(!1), E = y(!1), D = d(() => {
			let e = i.pagerCount, t = (e - 1) / 2, n = Number(i.currentPage), r = Number(i.pageCount), a = !1, o = !1;
			r > e && (n > e - t && (a = !0), n < r - t && (o = !0));
			let s = [];
			if (a && !o) {
				let t = r - (e - 2);
				for (let e = t; e < r; e++) s.push(e);
			} else if (!a && o) for (let t = 2; t < e; t++) s.push(t);
			else if (a && o) {
				let t = Math.floor(e / 2) - 1;
				for (let e = n - t; e <= n + t; e++) s.push(e);
			} else for (let e = 2; e < r; e++) s.push(e);
			return s;
		}), O = d(() => [
			"more",
			"btn-quickprev",
			c.b(),
			s.is("disabled", i.disabled)
		]), A = d(() => [
			"more",
			"btn-quicknext",
			c.b(),
			s.is("disabled", i.disabled)
		]), j = d(() => i.disabled ? -1 : 0);
		r(() => [
			i.pageCount,
			i.pagerCount,
			i.currentPage
		], ([e, t, n]) => {
			let r = (t - 1) / 2, i = !1, a = !1;
			e > t && (i = n > t - r, a = n < e - r), b.value &&= i, C.value &&= a, p.value = i, g.value = a;
		}, { immediate: !0 });
		function M(e = !1) {
			i.disabled || (e ? b.value = !0 : C.value = !0);
		}
		function N(e = !1) {
			e ? w.value = !0 : E.value = !0;
		}
		function P(e) {
			let t = e.target;
			if (t.tagName.toLowerCase() === "li" && Array.from(t.classList).includes("number")) {
				let e = Number(t.textContent);
				e !== i.currentPage && a(T, e);
			} else t.tagName.toLowerCase() === "li" && Array.from(t.classList).includes("more") && F(e);
		}
		function F(e) {
			let t = e.target;
			if (t.tagName.toLowerCase() === "ul" || i.disabled) return;
			let n = Number(t.textContent), r = i.pageCount, o = i.currentPage, s = i.pagerCount - 2;
			t.className.includes("more") && (t.className.includes("quickprev") ? n = o - s : t.className.includes("quicknext") && (n = o + s)), Number.isNaN(+n) || (n < 1 && (n = 1), n > r && (n = r)), n !== o && a(T, n);
		}
		return (t, n) => (m(), l("ul", {
			class: e(o(s).b()),
			onClick: F,
			onKeyup: S(P, ["enter"])
		}, [
			t.pageCount > 0 ? (m(), l("li", {
				key: 0,
				class: e([[o(s).is("active", t.currentPage === 1), o(s).is("disabled", t.disabled)], "number"]),
				"aria-current": t.currentPage === 1,
				"aria-label": o(f)("el.pagination.currentPage", { pager: 1 }),
				tabindex: j.value
			}, " 1 ", 10, Y)) : x("v-if", !0),
			p.value ? (m(), l("li", {
				key: 1,
				class: e(O.value),
				tabindex: j.value,
				"aria-label": o(f)("el.pagination.prevPages", { pager: t.pagerCount - 2 }),
				onMouseenter: n[0] ||= (e) => M(!0),
				onMouseleave: n[1] ||= (e) => b.value = !1,
				onFocus: n[2] ||= (e) => N(!0),
				onBlur: n[3] ||= (e) => w.value = !1
			}, [(b.value || w.value) && !t.disabled ? (m(), v(o(te), { key: 0 })) : (m(), v(o(k), { key: 1 }))], 42, ve)) : x("v-if", !0),
			(m(!0), l(h, null, u(D.value, (n) => (m(), l("li", {
				key: n,
				class: e([[o(s).is("active", t.currentPage === n), o(s).is("disabled", t.disabled)], "number"]),
				"aria-current": t.currentPage === n,
				"aria-label": o(f)("el.pagination.currentPage", { pager: n }),
				tabindex: j.value
			}, _(n), 11, ye))), 128)),
			g.value ? (m(), l("li", {
				key: 2,
				class: e(A.value),
				tabindex: j.value,
				"aria-label": o(f)("el.pagination.nextPages", { pager: t.pagerCount - 2 }),
				onMouseenter: n[4] ||= (e) => M(),
				onMouseleave: n[5] ||= (e) => C.value = !1,
				onFocus: n[6] ||= (e) => N(),
				onBlur: n[7] ||= (e) => E.value = !1
			}, [(C.value || E.value) && !t.disabled ? (m(), v(o(R), { key: 0 })) : (m(), v(o(k), { key: 1 }))], 42, be)) : x("v-if", !0),
			t.pageCount > 1 ? (m(), l("li", {
				key: 3,
				class: e([[o(s).is("active", t.currentPage === t.pageCount), o(s).is("disabled", t.disabled)], "number"]),
				"aria-current": t.currentPage === t.pageCount,
				"aria-label": o(f)("el.pagination.currentPage", { pager: t.pageCount }),
				tabindex: j.value
			}, _(t.pageCount), 11, xe)) : x("v-if", !0)
		], 34));
	}
}), X = (e) => typeof e != "number", Z = P({
	pageSize: Number,
	defaultPageSize: Number,
	total: Number,
	pageCount: Number,
	pagerCount: {
		type: Number,
		validator: (e) => E(e) && Math.trunc(e) === e && e > 4 && e < 22 && e % 2 == 1,
		default: 7
	},
	currentPage: Number,
	defaultCurrentPage: Number,
	layout: {
		type: String,
		default: [
			"prev",
			"pager",
			"next",
			"jumper",
			"->",
			"total"
		].join(", ")
	},
	pageSizes: {
		type: F(Array),
		default: () => w([
			10,
			20,
			30,
			40,
			50,
			100
		])
	},
	popperClass: {
		type: F([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	popperStyle: {
		type: F([
			String,
			Array,
			Object,
			Boolean
		]),
		default: void 0
	},
	prevText: {
		type: String,
		default: ""
	},
	prevIcon: {
		type: B,
		default: () => ee
	},
	nextText: {
		type: String,
		default: ""
	},
	nextIcon: {
		type: B,
		default: () => M
	},
	teleported: {
		type: Boolean,
		default: !0
	},
	small: Boolean,
	size: j,
	background: Boolean,
	disabled: Boolean,
	hideOnSinglePage: Boolean,
	appendSizeTo: String
}), Q = {
	"update:current-page": (e) => E(e),
	"update:page-size": (e) => E(e),
	"size-change": (e) => E(e),
	change: (e, t) => E(e) && E(t),
	"current-change": (e) => E(e),
	"prev-click": (e) => E(e),
	"next-click": (e) => E(e)
}, $ = "ElPagination", Ce = p({
	name: $,
	props: Z,
	emits: Q,
	setup(e, { emit: n, slots: i }) {
		let { t: o } = z(), s = L("pagination"), c = a().vnode.props || {}, l = A(), u = d(() => e.small ? "small" : e.size ?? l.value);
		ae({
			from: "small",
			replacement: "size",
			version: "3.0.0",
			scope: "el-pagination",
			ref: "https://element-plus.org/zh-CN/component/pagination.html"
		}, d(() => !!e.small));
		let p = "onUpdate:currentPage" in c || "onUpdate:current-page" in c || "onCurrentChange" in c, m = "onUpdate:pageSize" in c || "onUpdate:page-size" in c || "onSizeChange" in c, h = d(() => {
			if (X(e.total) && X(e.pageCount) || !X(e.currentPage) && !p) return !1;
			if (e.layout.includes("sizes")) {
				if (!X(e.pageCount)) {
					if (!m) return !1;
				} else if (!X(e.total) && !X(e.pageSize) && !m) return !1;
			}
			return !0;
		}), g = y(X(e.defaultPageSize) ? 10 : e.defaultPageSize), _ = y(X(e.defaultCurrentPage) ? 1 : e.defaultCurrentPage), v = d({
			get() {
				return X(e.pageSize) ? g.value : e.pageSize;
			},
			set(t) {
				X(e.pageSize) && (g.value = t), m && (n("update:page-size", t), n("size-change", t));
			}
		}), b = d(() => {
			let t = 0;
			return X(e.pageCount) ? X(e.total) || (t = Math.max(1, Math.ceil(e.total / v.value))) : t = e.pageCount, t;
		}), x = d({
			get() {
				return X(e.currentPage) ? _.value : e.currentPage;
			},
			set(t) {
				let r = t;
				t < 1 ? r = 1 : t > b.value && (r = b.value), X(e.currentPage) && (_.value = r), p && (n("update:current-page", r), n("current-change", r));
			}
		});
		r(b, (e) => {
			x.value > e && (x.value = e);
		}), r([x, v], (e) => {
			n(T, ...e);
		}, { flush: "post" });
		function S(e) {
			x.value = e;
		}
		function C(e) {
			v.value = e;
			let t = b.value;
			x.value > t && (x.value = t);
		}
		function w() {
			e.disabled || (--x.value, n("prev-click", x.value));
		}
		function E() {
			e.disabled || (x.value += 1, n("next-click", x.value));
		}
		function D(e, t) {
			e && (e.props ||= {}, e.props.class = [e.props.class, t].join(" "));
		}
		return f(V, {
			pageCount: b,
			disabled: d(() => e.disabled),
			currentPage: x,
			changeEvent: S,
			handleSizeChange: C
		}), () => {
			if (!h.value) return N($, o("el.pagination.deprecationWarning")), null;
			if (!e.layout || e.hideOnSinglePage && b.value <= 1) return null;
			let n = [], r = [], a = t("div", { class: s.e("rightwrapper") }, r), c = {
				prev: t(K, {
					disabled: e.disabled,
					currentPage: x.value,
					prevText: e.prevText,
					prevIcon: e.prevIcon,
					onClick: w
				}),
				jumper: t(pe, { size: u.value }),
				pager: t(Se, {
					currentPage: x.value,
					pageCount: b.value,
					pagerCount: e.pagerCount,
					onChange: S,
					disabled: e.disabled
				}),
				next: t(ce, {
					disabled: e.disabled,
					currentPage: x.value,
					pageCount: b.value,
					nextText: e.nextText,
					nextIcon: e.nextIcon,
					onClick: E
				}),
				sizes: t(ue, {
					pageSize: v.value,
					pageSizes: e.pageSizes,
					popperClass: e.popperClass,
					popperStyle: e.popperStyle,
					disabled: e.disabled,
					teleported: e.teleported,
					size: u.value,
					appendSizeTo: e.appendSizeTo
				}),
				slot: i?.default?.() ?? null,
				total: t(ge, { total: X(e.total) ? 0 : e.total })
			}, l = e.layout.split(",").map((e) => e.trim()), d = !1;
			return l.forEach((e) => {
				if (e === "->") {
					d = !0;
					return;
				}
				d ? r.push(c[e]) : n.push(c[e]);
			}), D(n[0], s.is("first")), D(n[n.length - 1], s.is("last")), d && r.length > 0 && (D(r[0], s.is("first")), D(r[r.length - 1], s.is("last")), n.push(a)), t("div", { class: [
				s.b(),
				s.is("background", e.background),
				s.m(u.value)
			] }, n);
		};
	}
}), we = O(Ce);
//#endregion
export { V as i, Q as n, Z as r, we as t };

import { $n as e, B as t, Bn as n, D as r, Hn as i, Ht as a, J as o, Jn as s, L as c, On as l, Pn as u, Rn as d, Z as f, _ as p, b as m, ct as h, et as g, g as _, gn as v, gt as y, it as b, k as x, mt as S, nr as C, nt as w, o as T, pt as E, rr as D, tt as O, vn as k, wn as A, wt as j, xn as M, xt as N, y as P } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { w as ee } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { g as F } from "./css-CoqusTRR.js";
import { Dt as I, G as L, I as te, L as R, a as z, dt as B, ft as V, kt as H, lt as U, rt as W, t as ne, tt as G, ut as K } from "./css-CUtb0eh_.js";
import { o as re } from "./dist-CViz-tab.js";
import { f as ie, g as ae } from "./dist-uNppaOZK.js";
import { o as oe, t as se } from "./get-ChBXIpRl.js";
import { E as ce, I as le, M as q, j as J } from "./css-Db6J0MvD.js";
import { d as ue } from "./checkbox-BqPWZ3qi.js";
import { m as de } from "./css-Bn5Ipzhv.js";
import { a as fe } from "./use-locale-QHB8SuIo.js";
import { o as pe } from "./use-form-item-DKCwLwtX.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/virtual-list/src/defaults.mjs
var me = "itemRendered", he = "scroll", Y = "end-reached", ge = "forward", _e = "backward", X = "auto", Z = "start", Q = "center", ve = "horizontal", ye = "vertical", be = "negative", xe = "positive-ascending", Se = "positive-descending", Ce = {
	[ve]: "left",
	[ye]: "top"
}, we = K({
	type: V([Number, Function]),
	required: !0
}), Te = K({ type: Number }), Ee = K({
	type: Number,
	default: 2
}), De = K({
	type: String,
	values: ["ltr", "rtl"],
	default: "ltr"
}), Oe = K({
	type: Number,
	default: 0
}), ke = K({
	type: Number,
	required: !0
}), Ae = K({
	type: String,
	values: ["horizontal", "vertical"],
	default: ye
}), je = B({
	className: {
		type: V([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	containerElement: {
		type: V([String, Object]),
		default: "div"
	},
	data: {
		type: V(Array),
		default: () => F([])
	},
	direction: De,
	height: {
		type: [String, Number],
		required: !0
	},
	innerElement: {
		type: [String, Object],
		default: "div"
	},
	innerProps: {
		type: V(Object),
		default: () => ({})
	},
	style: {
		type: V([
			Object,
			String,
			Array,
			Boolean
		]),
		default: void 0
	},
	useIsScrolling: Boolean,
	width: {
		type: [Number, String],
		required: !1
	},
	innerWidth: {
		type: [Number, String],
		required: !1
	},
	perfMode: {
		type: Boolean,
		default: !0
	},
	scrollbarAlwaysOn: Boolean
}), Me = B({
	cache: Ee,
	estimatedItemSize: Te,
	layout: Ae,
	initScrollOffset: Oe,
	total: ke,
	itemSize: we,
	...je
}), Ne = {
	type: Number,
	default: 6
}, Pe = {
	type: Number,
	default: 0
}, Fe = {
	type: Number,
	default: 2
}, Ie = B({
	columnCache: Ee,
	columnWidth: we,
	estimatedColumnWidth: Te,
	estimatedRowHeight: Te,
	initScrollLeft: Oe,
	initScrollTop: Oe,
	itemKey: {
		type: V(Function),
		default: ({ columnIndex: e, rowIndex: t }) => `${t}:${e}`
	},
	rowCache: Ee,
	rowHeight: we,
	totalColumn: ke,
	totalRow: ke,
	hScrollbarSize: Ne,
	vScrollbarSize: Ne,
	scrollbarStartGap: Pe,
	scrollbarEndGap: Fe,
	role: String,
	...je
}), Le = B({
	alwaysOn: Boolean,
	class: {
		type: V([
			String,
			Array,
			Object,
			Boolean
		]),
		default: ""
	},
	layout: Ae,
	total: ke,
	ratio: {
		type: Number,
		required: !0
	},
	clientSize: {
		type: Number,
		required: !0
	},
	scrollFrom: {
		type: Number,
		required: !0
	},
	scrollbarSize: Ne,
	startGap: Pe,
	endGap: Fe,
	visible: Boolean
}), Re = (e, t) => e < t ? ge : _e, ze = (e) => e === "ltr" || e === "rtl" || e === "horizontal", Be = (e) => e === "rtl", Ve = null;
function He(e = !1) {
	if (Ve === null || e) {
		let e = document.createElement("div"), t = e.style;
		t.width = "50px", t.height = "50px", t.overflow = "scroll", t.direction = "rtl";
		let n = document.createElement("div"), r = n.style;
		return r.width = "100px", r.height = "100px", e.appendChild(n), document.body.appendChild(e), e.scrollLeft > 0 ? Ve = Se : (e.scrollLeft = 1, Ve = e.scrollLeft === 0 ? be : xe), document.body.removeChild(e), Ve;
	}
	return Ve;
}
function Ue({ move: e, size: t, bar: n }, r) {
	let i = {}, a = `translate${n.axis}(${e}px)`;
	return i[n.size] = t, i.transform = a, r === "horizontal" ? i.height = "100%" : i.width = "100%", i;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/memoize-one@6.0.0/node_modules/memoize-one/dist/memoize-one.esm.js
var We = Number.isNaN || function(e) {
	return typeof e == "number" && e !== e;
};
function Ge(e, t) {
	return !!(e === t || We(e) && We(t));
}
function Ke(e, t) {
	if (e.length !== t.length) return !1;
	for (var n = 0; n < e.length; n++) if (!Ge(e[n], t[n])) return !1;
	return !0;
}
function qe(e, t) {
	t === void 0 && (t = Ke);
	var n = null;
	function r() {
		var r = [...arguments];
		if (n && n.lastThis === this && t(r, n.lastArgs)) return n.lastResult;
		var i = e.apply(this, r);
		return n = {
			lastResult: i,
			lastArgs: r,
			lastThis: this
		}, i;
	}
	return r.clear = function() {
		n = null;
	}, r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/virtual-list/src/hooks/use-cache.mjs
var Je = () => {
	let e = c().proxy.$props;
	return _(() => {
		let t = (e, t, n) => ({});
		return e.perfMode ? oe(t) : qe(t);
	});
}, Ye = x({
	name: "ElVirtualScrollBar",
	props: Le,
	emits: [
		"scroll",
		"start-move",
		"stop-move"
	],
	setup(e, { emit: n }) {
		let r = _(() => e.startGap + e.endGap), i = G("virtual-scrollbar"), o = G("scrollbar"), s = k(), c = k(), u = null, d = null, f = v({
			isDragging: !1,
			traveled: 0
		}), p = _(() => de[e.layout]), m = _(() => e.clientSize - l(r)), h = _(() => ({
			position: "absolute",
			width: `${e.layout === "horizontal" ? m.value : e.scrollbarSize}px`,
			height: `${e.layout === "horizontal" ? e.scrollbarSize : m.value}px`,
			[Ce[e.layout]]: "2px",
			right: "2px",
			bottom: "2px",
			borderRadius: "4px"
		})), g = _(() => {
			let t = e.ratio;
			if (t >= 100) return Infinity;
			if (t >= 50) return t * m.value / 100;
			let n = m.value / 3;
			return Math.floor(Math.min(Math.max(t * m.value / 100, 20), n));
		}), y = _(() => {
			if (!Number.isFinite(g.value)) return { display: "none" };
			let t = `${g.value}px`;
			return Ue({
				bar: p.value,
				size: t,
				move: f.traveled
			}, e.layout);
		}), x = _(() => Math.ceil(e.clientSize - g.value - l(r))), S = () => {
			window.addEventListener("mousemove", E), window.addEventListener("mouseup", T);
			let e = l(c);
			e && (d = document.onselectstart, document.onselectstart = () => !1, e.addEventListener("touchmove", E, { passive: !0 }), e.addEventListener("touchend", T));
		}, C = () => {
			window.removeEventListener("mousemove", E), window.removeEventListener("mouseup", T), document.onselectstart = d, d = null;
			let e = l(c);
			e && (e.removeEventListener("touchmove", E), e.removeEventListener("touchend", T));
		}, w = (e) => {
			e.stopImmediatePropagation(), !(e.ctrlKey || [1, 2].includes(e.button)) && (f.isDragging = !0, f[p.value.axis] = e.currentTarget[p.value.offset] - (e[p.value.client] - e.currentTarget.getBoundingClientRect()[p.value.direction]), n("start-move"), S());
		}, T = () => {
			f.isDragging = !1, f[p.value.axis] = 0, n("stop-move"), C();
		}, E = (e) => {
			let { isDragging: t } = f;
			if (!t || !c.value || !s.value) return;
			let r = f[p.value.axis];
			if (!r) return;
			J(u);
			let i = (s.value.getBoundingClientRect()[p.value.direction] - e[p.value.client]) * -1 - (c.value[p.value.offset] - r);
			u = q(() => {
				f.traveled = Math.max(0, Math.min(i, x.value)), n("scroll", i, x.value);
			});
		}, D = (e) => {
			let t = Math.abs(e.target.getBoundingClientRect()[p.value.direction] - e[p.value.client]) - c.value[p.value.offset] / 2;
			f.traveled = Math.max(0, Math.min(t, x.value)), n("scroll", t, x.value);
		};
		return a(() => e.scrollFrom, (e) => {
			f.isDragging || (f.traveled = Math.ceil(e * x.value));
		}), b(() => {
			C();
		}), () => t("div", {
			role: "presentation",
			ref: s,
			class: [
				i.b(),
				e.class,
				(e.alwaysOn || f.isDragging) && "always-on"
			],
			style: h.value,
			onMousedown: ee(D, ["stop", "prevent"]),
			onTouchstartPrevent: w
		}, t("div", {
			ref: c,
			class: o.e("thumb"),
			style: y.value,
			onMousedown: w
		}, []));
	}
}), Xe = ({ atXEndEdge: e, atXStartEdge: t, atYEndEdge: n, atYStartEdge: r }, i) => {
	let a = null, o = 0, s = 0, c = (i, a) => {
		let o = i < 0 && t.value || i > 0 && e.value, s = a < 0 && r.value || a > 0 && n.value;
		return o || s;
	};
	return {
		hasReachedEdge: c,
		onWheel: (e) => {
			J(a);
			let t = e.deltaX, n = e.deltaY;
			if (Math.abs(t) > Math.abs(n) ? n = 0 : t = 0, e.shiftKey && n !== 0 && (t = n, n = 0), c(t, n)) {
				e.deltaX !== 0 && t === 0 && e.preventDefault();
				return;
			}
			o += t, s += n, e.preventDefault(), a = q(() => {
				i(o, s), o = 0, s = 0;
			});
		}
	};
}, Ze = (e, t, n, r, i, a, o) => {
	let s = k(0), c = k(0), u, d = 0, f = 0, p = (e) => {
		J(u), s.value = e.touches[0].clientX, c.value = e.touches[0].clientY, d = 0, f = 0;
	}, m = (e) => {
		e.preventDefault(), J(u), d += s.value - e.touches[0].clientX, f += c.value - e.touches[0].clientY, s.value = e.touches[0].clientX, c.value = e.touches[0].clientY, u = q(() => {
			let e = r.value - l(a), s = i.value - l(o);
			n({
				scrollLeft: Math.min(t.value.scrollLeft + d, e),
				scrollTop: Math.min(t.value.scrollTop + f, s)
			}), d = 0, f = 0;
		});
	};
	return ie(e, "touchstart", p, { passive: !0 }), ie(e, "touchmove", m, { passive: !1 }), {
		touchStartX: s,
		touchStartY: c,
		handleTouchStart: p,
		handleTouchMove: m
	};
}, Qe = ({ name: e, clearCache: n, getColumnPosition: r, getColumnStartIndexForOffset: i, getColumnStopIndexForStartIndex: a, getEstimatedTotalHeight: o, getEstimatedTotalWidth: d, getColumnOffset: f, getRowOffset: p, getRowPosition: m, getRowStartIndexForOffset: v, getRowStopIndexForStartIndex: y, initCache: b, injectToInstance: S, validateProps: C }) => x({
	name: e ?? "ElVirtualList",
	props: Ie,
	emits: [me, he],
	setup(e, { emit: x, expose: w, slots: E }) {
		let D = G("vl");
		C(e);
		let A = c(), M = k(b(e, A));
		S?.(A, M);
		let N = k(), P = k(), ee = k(), F = k(), L = k({
			isScrolling: !1,
			scrollLeft: I(e.initScrollLeft) ? e.initScrollLeft : 0,
			scrollTop: I(e.initScrollTop) ? e.initScrollTop : 0,
			updateRequested: !1,
			xAxisScrollDir: ge,
			yAxisScrollDir: ge
		}), te = Je(), R = _(() => Number.parseInt(`${e.height}`, 10)), z = _(() => Number.parseInt(`${e.width}`, 10)), B = _(() => {
			let { totalColumn: t, totalRow: n, columnCache: r } = e, { isScrolling: o, xAxisScrollDir: s, scrollLeft: c } = l(L);
			if (t === 0 || n === 0) return [
				0,
				0,
				0,
				0
			];
			let u = i(e, c, l(M)), d = a(e, u, c, l(M)), f = !o || s === "backward" ? Math.max(1, r) : 1, p = !o || s === "forward" ? Math.max(1, r) : 1;
			return [
				Math.max(0, u - f),
				Math.max(0, Math.min(t - 1, d + p)),
				u,
				d
			];
		}), V = _(() => {
			let { totalColumn: t, totalRow: n, rowCache: r } = e, { isScrolling: i, yAxisScrollDir: a, scrollTop: o } = l(L);
			if (t === 0 || n === 0) return [
				0,
				0,
				0,
				0
			];
			let s = v(e, o, l(M)), c = y(e, s, o, l(M)), u = !i || a === "backward" ? Math.max(1, r) : 1, d = !i || a === "forward" ? Math.max(1, r) : 1;
			return [
				Math.max(0, s - u),
				Math.max(0, Math.min(n - 1, c + d)),
				s,
				c
			];
		}), H = _(() => o(e, l(M))), U = _(() => d(e, l(M))), W = _(() => [
			{
				position: "relative",
				overflow: "hidden",
				WebkitOverflowScrolling: "touch",
				willChange: "transform"
			},
			{
				direction: e.direction,
				height: I(e.height) ? `${e.height}px` : e.height,
				width: I(e.width) ? `${e.width}px` : e.width
			},
			e.style ?? {}
		]), ne = _(() => {
			let e = `${l(U)}px`;
			return {
				height: `${l(H)}px`,
				pointerEvents: l(L).isScrolling ? "none" : void 0,
				width: e,
				margin: 0,
				boxSizing: "border-box"
			};
		}), K = () => {
			let { totalColumn: t, totalRow: n } = e;
			if (t > 0 && n > 0) {
				let [e, t, n, r] = l(B), [i, a, o, s] = l(V);
				x(me, {
					columnCacheStart: e,
					columnCacheEnd: t,
					rowCacheStart: i,
					rowCacheEnd: a,
					columnVisibleStart: n,
					columnVisibleEnd: r,
					rowVisibleStart: o,
					rowVisibleEnd: s
				});
			}
			let { scrollLeft: r, scrollTop: i, updateRequested: a, xAxisScrollDir: o, yAxisScrollDir: s } = l(L);
			x(he, {
				xAxisScrollDir: o,
				scrollLeft: r,
				yAxisScrollDir: s,
				scrollTop: i,
				updateRequested: a
			});
		}, ae = (t) => {
			let { clientHeight: n, clientWidth: r, scrollHeight: i, scrollLeft: a, scrollTop: o, scrollWidth: s } = t.currentTarget, c = l(L);
			if (c.scrollTop === o && c.scrollLeft === a) return;
			let u = a;
			if (Be(e.direction)) switch (He()) {
				case be:
					u = -a;
					break;
				case Se: u = s - r - a;
			}
			L.value = {
				...c,
				isScrolling: !0,
				scrollLeft: u,
				scrollTop: Math.max(0, Math.min(o, i - n)),
				updateRequested: !0,
				xAxisScrollDir: Re(c.scrollLeft, u),
				yAxisScrollDir: Re(c.scrollTop, o)
			}, O(() => _e()), Z(), K();
		}, oe = (e, t) => {
			let n = l(R), r = (H.value - n) / t * e;
			q({ scrollTop: Math.min(H.value - n, r) });
		}, se = (e, t) => {
			let n = l(z), r = (U.value - n) / t * e;
			q({ scrollLeft: Math.min(U.value - n, r) });
		}, { onWheel: le } = Xe({
			atXStartEdge: _(() => L.value.scrollLeft <= 0),
			atXEndEdge: _(() => L.value.scrollLeft >= U.value - l(z)),
			atYStartEdge: _(() => L.value.scrollTop <= 0),
			atYEndEdge: _(() => L.value.scrollTop >= H.value - l(R))
		}, (e, t) => {
			P.value?.onMouseUp?.(), ee.value?.onMouseUp?.();
			let n = l(z), r = l(R);
			q({
				scrollLeft: Math.min(L.value.scrollLeft + e, U.value - n),
				scrollTop: Math.min(L.value.scrollTop + t, H.value - r)
			});
		});
		ie(N, "wheel", le, { passive: !1 });
		let q = ({ scrollLeft: e = L.value.scrollLeft, scrollTop: t = L.value.scrollTop }) => {
			e = Math.max(e, 0), t = Math.max(t, 0);
			let n = l(L);
			(t !== n.scrollTop || e !== n.scrollLeft) && (L.value = {
				...n,
				xAxisScrollDir: Re(n.scrollLeft, e),
				yAxisScrollDir: Re(n.scrollTop, t),
				scrollLeft: e,
				scrollTop: t,
				updateRequested: !0
			}, O(() => _e()), Z(), K());
		}, { touchStartX: J, touchStartY: ue, handleTouchStart: de, handleTouchMove: fe } = Ze(N, L, q, U, H, z, R), pe = (t = 0, n = 0, r = X) => {
			let i = l(L);
			n = Math.max(0, Math.min(n, e.totalColumn - 1)), t = Math.max(0, Math.min(t, e.totalRow - 1));
			let a = ce(D.namespace.value), s = l(M), c = o(e, s), u = d(e, s);
			q({
				scrollLeft: f(e, n, r, i.scrollLeft, s, u > e.width ? a : 0),
				scrollTop: p(e, t, r, i.scrollTop, s, c > e.height ? a : 0)
			});
		}, Y = (t, i) => {
			let { columnWidth: a, direction: o, rowHeight: s } = e, c = te.value(n && a, n && s, n && o), d = `${t},${i}`;
			if (u(c, d)) return c[d];
			{
				let [, n] = r(e, i, l(M)), a = l(M), s = Be(o), [u, f] = m(e, t, a), [p] = r(e, i, a);
				return c[d] = {
					position: "absolute",
					left: s ? void 0 : `${n}px`,
					right: s ? `${n}px` : void 0,
					top: `${f}px`,
					height: `${u}px`,
					width: `${p}px`
				}, c[d];
			}
		}, _e = () => {
			L.value.isScrolling = !1, O(() => {
				te.value(-1, null, null);
			});
		};
		h(() => {
			if (!re) return;
			let { initScrollLeft: t, initScrollTop: n } = e, r = l(N);
			r && (I(t) && (r.scrollLeft = t), I(n) && (r.scrollTop = n)), K();
		});
		let Z = () => {
			let { direction: t } = e, { scrollLeft: n, scrollTop: r, updateRequested: i } = l(L), a = l(N);
			if (i && a) {
				if (t === "rtl") switch (He()) {
					case be:
						a.scrollLeft = -n;
						break;
					case xe:
						a.scrollLeft = n;
						break;
					default: {
						let { clientWidth: e, scrollWidth: t } = a;
						a.scrollLeft = t - e - n;
						break;
					}
				}
				else a.scrollLeft = Math.max(0, n);
				a.scrollTop = Math.max(0, r);
			}
		}, { resetAfterColumnIndex: Q, resetAfterRowIndex: ve, resetAfter: ye } = A.proxy;
		w({
			windowRef: N,
			innerRef: F,
			getItemStyleCache: te,
			touchStartX: J,
			touchStartY: ue,
			handleTouchStart: de,
			handleTouchMove: fe,
			scrollTo: q,
			scrollToItem: pe,
			states: L,
			resetAfterColumnIndex: Q,
			resetAfterRowIndex: ve,
			resetAfter: ye
		});
		let Ce = () => {
			let { scrollbarAlwaysOn: n, scrollbarStartGap: r, scrollbarEndGap: i, totalColumn: a, totalRow: o } = e, s = l(z), c = l(R), u = l(U), d = l(H), { scrollLeft: f, scrollTop: p } = l(L);
			return {
				horizontalScrollbar: t(Ye, {
					ref: P,
					alwaysOn: n,
					startGap: r,
					endGap: i,
					class: D.e("horizontal"),
					clientSize: s,
					layout: "horizontal",
					onScroll: se,
					ratio: s * 100 / u,
					scrollFrom: f / (u - s),
					total: o,
					visible: !0
				}),
				verticalScrollbar: t(Ye, {
					ref: ee,
					alwaysOn: n,
					startGap: r,
					endGap: i,
					class: D.e("vertical"),
					clientSize: c,
					layout: "vertical",
					onScroll: oe,
					ratio: c * 100 / d,
					scrollFrom: p / (d - c),
					total: a,
					visible: !0
				})
			};
		}, we = () => {
			let [n, r] = l(B), [i, a] = l(V), { data: o, totalColumn: s, totalRow: c, useIsScrolling: u, itemKey: d } = e, f = [];
			if (c > 0 && s > 0) for (let e = i; e <= a; e++) for (let i = n; i <= r; i++) {
				let n = d({
					columnIndex: i,
					data: o,
					rowIndex: e
				});
				f.push(t(T, { key: n }, E.default?.({
					columnIndex: i,
					data: o,
					isScrolling: u ? l(L).isScrolling : void 0,
					style: Y(e, i),
					rowIndex: e
				})));
			}
			return f;
		}, Te = () => {
			let n = j(e.innerElement), r = we();
			return [t(n, g(e.innerProps, {
				style: l(ne),
				ref: F
			}), s(n) ? r : { default: () => r })];
		};
		return () => {
			let n = j(e.containerElement), { horizontalScrollbar: r, verticalScrollbar: i } = Ce(), a = Te();
			return t("div", {
				key: 0,
				class: D.e("wrapper"),
				role: e.role
			}, [
				t(n, {
					class: e.className,
					style: l(W),
					onScroll: ae,
					ref: N
				}, s(n) ? a : { default: () => a }),
				r,
				i
			]);
		};
	}
}), $e = "ElFixedSizeGrid", et = Qe({
	name: "ElFixedSizeGrid",
	getColumnPosition: ({ columnWidth: e }, t) => [e, t * e],
	getRowPosition: ({ rowHeight: e }, t) => [e, t * e],
	getEstimatedTotalHeight: ({ totalRow: e, rowHeight: t }) => t * e,
	getEstimatedTotalWidth: ({ totalColumn: e, columnWidth: t }) => t * e,
	getColumnOffset: ({ totalColumn: e, columnWidth: t, width: n }, r, i, a, o, s) => {
		n = Number(n);
		let c = Math.max(0, e * t - n), l = Math.min(c, r * t), u = Math.max(0, r * t - n + s + t);
		switch (i === "smart" && (i = a >= u - n && a <= l + n ? X : Q), i) {
			case Z: return l;
			case "end": return u;
			case Q: {
				let e = Math.round(u + (l - u) / 2);
				return e < Math.ceil(n / 2) ? 0 : e > c + Math.floor(n / 2) ? c : e;
			}
			case X:
			default: return a >= u && a <= l ? a : u > l || a < u ? u : l;
		}
	},
	getRowOffset: ({ rowHeight: e, height: t, totalRow: n }, r, i, a, o, s) => {
		t = Number(t);
		let c = Math.max(0, n * e - t), l = Math.min(c, r * e), u = Math.max(0, r * e - t + s + e);
		switch (i === "smart" && (i = a >= u - t && a <= l + t ? X : Q), i) {
			case Z: return l;
			case "end": return u;
			case Q: {
				let e = Math.round(u + (l - u) / 2);
				return e < Math.ceil(t / 2) ? 0 : e > c + Math.floor(t / 2) ? c : e;
			}
			case X:
			default: return a >= u && a <= l ? a : u > l || a < u ? u : l;
		}
	},
	getColumnStartIndexForOffset: ({ columnWidth: e, totalColumn: t }, n) => Math.max(0, Math.min(t - 1, Math.floor(n / e))),
	getColumnStopIndexForStartIndex: ({ columnWidth: e, totalColumn: t, width: n }, r, i) => {
		let a = r * e, o = Math.ceil((n + i - a) / e);
		return Math.max(0, Math.min(t - 1, r + o - 1));
	},
	getRowStartIndexForOffset: ({ rowHeight: e, totalRow: t }, n) => Math.max(0, Math.min(t - 1, Math.floor(n / e))),
	getRowStopIndexForStartIndex: ({ rowHeight: e, totalRow: t, height: n }, r, i) => {
		let a = r * e, o = Math.ceil((n + i - a) / e);
		return Math.max(0, Math.min(t - 1, r + o - 1));
	},
	initCache: () => void 0,
	clearCache: !0,
	validateProps: ({ columnWidth: e, rowHeight: t }) => {
		I(e) || U($e, `
          "columnWidth" must be passed as number,
            instead ${typeof e} was given.
        `), I(t) || U($e, `
          "columnWidth" must be passed as number,
            instead ${typeof t} was given.
        `);
	}
}), { max: tt, min: nt, floor: rt } = Math, it = "ElDynamicSizeGrid", at = {
	column: "columnWidth",
	row: "rowHeight"
}, ot = {
	column: "lastVisitedColumnIndex",
	row: "lastVisitedRowIndex"
}, $ = (e, t, n, r) => {
	let [i, a, o] = [
		n[r],
		e[at[r]],
		n[ot[r]]
	];
	if (t > o) {
		let e = 0;
		if (o >= 0) {
			let t = i[o];
			e = t.offset + t.size;
		}
		for (let n = o + 1; n <= t; n++) {
			let t = a(n);
			i[n] = {
				offset: e,
				size: t
			}, e += t;
		}
		n[ot[r]] = t;
	}
	return i[t];
}, st = (e, t, n, r, i, a) => {
	for (; n <= r;) {
		let o = n + rt((r - n) / 2), s = $(e, o, t, a).offset;
		if (s === i) return o;
		s < i ? n = o + 1 : r = o - 1;
	}
	return tt(0, n - 1);
}, ct = (e, t, n, r, i) => {
	let a = i === "column" ? e.totalColumn : e.totalRow, o = 1;
	for (; n < a && $(e, n, t, i).offset < r;) n += o, o *= 2;
	return st(e, t, rt(n / 2), nt(n, a - 1), r, i);
}, lt = (e, t, n, r) => {
	let [i, a] = [t[r], t[ot[r]]];
	return (a > 0 ? i[a].offset : 0) >= n ? st(e, t, 0, a, n, r) : ct(e, t, tt(0, a), n, r);
}, ut = ({ totalRow: e }, { estimatedRowHeight: t, lastVisitedRowIndex: n, row: r }) => {
	let i = 0;
	if (n >= e && (n = e - 1), n >= 0) {
		let e = r[n];
		i = e.offset + e.size;
	}
	let a = (e - n - 1) * t;
	return i + a;
}, dt = ({ totalColumn: e }, { column: t, estimatedColumnWidth: n, lastVisitedColumnIndex: r }) => {
	let i = 0;
	if (r > e && (r = e - 1), r >= 0) {
		let e = t[r];
		i = e.offset + e.size;
	}
	let a = (e - r - 1) * n;
	return i + a;
}, ft = {
	column: dt,
	row: ut
}, pt = (e, t, n, r, i, a, o) => {
	let [s, c] = [a === "row" ? e.height : e.width, ft[a]], l = $(e, t, i, a), u = tt(0, nt(c(e, i) - s, l.offset)), d = tt(0, l.offset - s + o + l.size);
	switch (n === "smart" && (n = r >= d - s && r <= u + s ? X : Q), n) {
		case Z: return u;
		case "end": return d;
		case Q: return Math.round(d + (u - d) / 2);
		case X:
		default: return r >= d && r <= u ? r : d > u || r < d ? d : u;
	}
}, mt = Qe({
	name: "ElDynamicSizeGrid",
	getColumnPosition: (e, t, n) => {
		let r = $(e, t, n, "column");
		return [r.size, r.offset];
	},
	getRowPosition: (e, t, n) => {
		let r = $(e, t, n, "row");
		return [r.size, r.offset];
	},
	getColumnOffset: (e, t, n, r, i, a) => pt(e, t, n, r, i, "column", a),
	getRowOffset: (e, t, n, r, i, a) => pt(e, t, n, r, i, "row", a),
	getColumnStartIndexForOffset: (e, t, n) => lt(e, n, t, "column"),
	getColumnStopIndexForStartIndex: (e, t, n, r) => {
		let i = $(e, t, r, "column"), a = n + e.width, o = i.offset + i.size, s = t;
		for (; s < e.totalColumn - 1 && o < a;) s++, o += $(e, t, r, "column").size;
		return s;
	},
	getEstimatedTotalHeight: ut,
	getEstimatedTotalWidth: dt,
	getRowStartIndexForOffset: (e, t, n) => lt(e, n, t, "row"),
	getRowStopIndexForStartIndex: (e, t, n, r) => {
		let { totalRow: i, height: a } = e, o = $(e, t, r, "row"), s = n + a, c = o.size + o.offset, l = t;
		for (; l < i - 1 && c < s;) l++, c += $(e, l, r, "row").size;
		return l;
	},
	injectToInstance: (e, t) => {
		let n = ({ columnIndex: n, rowIndex: r }, i) => {
			i = H(i) ? !0 : i, I(n) && (t.value.lastVisitedColumnIndex = Math.min(t.value.lastVisitedColumnIndex, n - 1)), I(r) && (t.value.lastVisitedRowIndex = Math.min(t.value.lastVisitedRowIndex, r - 1)), e.exposed?.getItemStyleCache.value(-1, null, null), i && e.proxy?.$forceUpdate();
		};
		Object.assign(e.proxy, {
			resetAfterColumnIndex: (e, t) => {
				n({ columnIndex: e }, t);
			},
			resetAfterRowIndex: (e, t) => {
				n({ rowIndex: e }, t);
			},
			resetAfter: n
		});
	},
	initCache: ({ estimatedColumnWidth: e = 50, estimatedRowHeight: t = 50 }) => ({
		column: {},
		estimatedColumnWidth: e,
		estimatedRowHeight: t,
		lastVisitedColumnIndex: -1,
		lastVisitedRowIndex: -1,
		row: {}
	}),
	clearCache: !1,
	validateProps: ({ columnWidth: e, rowHeight: t }) => {
		n(e) || U(it, `
          "columnWidth" must be passed as function,
            instead ${typeof e} was given.
        `), n(t) || U(it, `
          "rowHeight" must be passed as function,
            instead ${typeof t} was given.
        `);
	}
}), ht = B({
	image: {
		type: String,
		default: ""
	},
	imageSize: Number,
	description: {
		type: String,
		default: ""
	}
}), gt = {
	viewBox: "0 0 79 86",
	version: "1.1",
	xmlns: "http://www.w3.org/2000/svg",
	"xmlns:xlink": "http://www.w3.org/1999/xlink"
}, _t = ["id"], vt = ["stop-color"], yt = ["stop-color"], bt = ["id"], xt = ["stop-color"], St = ["stop-color"], Ct = ["id"], wt = {
	stroke: "none",
	"stroke-width": "1",
	fill: "none",
	"fill-rule": "evenodd"
}, Tt = { transform: "translate(-1268.000000, -535.000000)" }, Et = { transform: "translate(1268.000000, 535.000000)" }, Dt = ["fill"], Ot = ["fill"], kt = { transform: "translate(34.500000, 31.500000) scale(-1, 1) rotate(-25.000000) translate(-34.500000, -31.500000) translate(7.000000, 10.000000)" }, At = ["fill"], jt = ["fill"], Mt = ["fill"], Nt = ["fill"], Pt = ["fill"], Ft = { transform: "translate(53.000000, 45.000000)" }, It = ["fill", "xlink:href"], Lt = ["fill", "mask"], Rt = ["fill"], zt = /* @__PURE__ */ x({
	name: "ImgEmpty",
	__name: "img-empty",
	setup(e) {
		let t = G("empty"), n = pe();
		return (e, r) => (S(), m("svg", gt, [p("defs", null, [
			p("linearGradient", {
				id: `linearGradient-1-${l(n)}`,
				x1: "38.8503086%",
				y1: "0%",
				x2: "61.1496914%",
				y2: "100%"
			}, [p("stop", {
				"stop-color": `var(${l(t).cssVarBlockName("fill-color-1")})`,
				offset: "0%"
			}, null, 8, vt), p("stop", {
				"stop-color": `var(${l(t).cssVarBlockName("fill-color-4")})`,
				offset: "100%"
			}, null, 8, yt)], 8, _t),
			p("linearGradient", {
				id: `linearGradient-2-${l(n)}`,
				x1: "0%",
				y1: "9.5%",
				x2: "100%",
				y2: "90.5%"
			}, [p("stop", {
				"stop-color": `var(${l(t).cssVarBlockName("fill-color-1")})`,
				offset: "0%"
			}, null, 8, xt), p("stop", {
				"stop-color": `var(${l(t).cssVarBlockName("fill-color-6")})`,
				offset: "100%"
			}, null, 8, St)], 8, bt),
			p("rect", {
				id: `path-3-${l(n)}`,
				x: "0",
				y: "0",
				width: "17",
				height: "36"
			}, null, 8, Ct)
		]), p("g", wt, [p("g", Tt, [p("g", Et, [
			p("path", {
				d: "M39.5,86 C61.3152476,86 79,83.9106622 79,81.3333333 C79,78.7560045 57.3152476,78 35.5,78 C13.6847524,78 0,78.7560045 0,81.3333333 C0,83.9106622 17.6847524,86 39.5,86 Z",
				fill: `var(${l(t).cssVarBlockName("fill-color-3")})`
			}, null, 8, Dt),
			p("polygon", {
				fill: `var(${l(t).cssVarBlockName("fill-color-7")})`,
				transform: "translate(27.500000, 51.500000) scale(1, -1) translate(-27.500000, -51.500000) ",
				points: "13 58 53 58 42 45 2 45"
			}, null, 8, Ot),
			p("g", kt, [
				p("polygon", {
					fill: `var(${l(t).cssVarBlockName("fill-color-7")})`,
					transform: "translate(11.500000, 5.000000) scale(1, -1) translate(-11.500000, -5.000000) ",
					points: "2.84078316e-14 3 18 3 23 7 5 7"
				}, null, 8, At),
				p("polygon", {
					fill: `var(${l(t).cssVarBlockName("fill-color-5")})`,
					points: "-3.69149156e-15 7 38 7 38 43 -3.69149156e-15 43"
				}, null, 8, jt),
				p("rect", {
					fill: `url(#linearGradient-1-${l(n)})`,
					transform: "translate(46.500000, 25.000000) scale(-1, 1) translate(-46.500000, -25.000000) ",
					x: "38",
					y: "7",
					width: "17",
					height: "36"
				}, null, 8, Mt),
				p("polygon", {
					fill: `var(${l(t).cssVarBlockName("fill-color-2")})`,
					transform: "translate(39.500000, 3.500000) scale(-1, 1) translate(-39.500000, -3.500000) ",
					points: "24 7 41 7 55 -3.63806207e-12 38 -3.63806207e-12"
				}, null, 8, Nt)
			]),
			p("rect", {
				fill: `url(#linearGradient-2-${l(n)})`,
				x: "13",
				y: "45",
				width: "40",
				height: "36"
			}, null, 8, Pt),
			p("g", Ft, [p("use", {
				fill: `var(${l(t).cssVarBlockName("fill-color-8")})`,
				transform: "translate(8.500000, 18.000000) scale(-1, 1) translate(-8.500000, -18.000000) ",
				"xlink:href": `#path-3-${l(n)}`
			}, null, 8, It), p("polygon", {
				fill: `var(${l(t).cssVarBlockName("fill-color-9")})`,
				mask: `url(#mask-4-${l(n)})`,
				transform: "translate(12.000000, 9.000000) scale(-1, 1) translate(-12.000000, -9.000000) ",
				points: "7 0 24 0 20 18 7 16.5"
			}, null, 8, Lt)]),
			p("polygon", {
				fill: `var(${l(t).cssVarBlockName("fill-color-2")})`,
				transform: "translate(66.000000, 51.500000) scale(-1, 1) translate(-66.000000, -51.500000) ",
				points: "62 45 79 45 70 58 53 58"
			}, null, 8, Rt)
		])])])]));
	}
}), Bt = ["src"], Vt = { key: 1 }, Ht = L(/* @__PURE__ */ x({
	name: "ElEmpty",
	__name: "empty",
	props: ht,
	setup(t) {
		let n = t, { t: i } = fe(), a = G("empty"), o = _(() => n.description || i("el.table.emptyText")), s = _(() => ({ width: W(n.imageSize) }));
		return (n, i) => (S(), m("div", { class: e(l(a).b()) }, [
			p("div", {
				class: e(l(a).e("image")),
				style: C(s.value)
			}, [t.image ? (S(), m("img", {
				key: 0,
				src: t.image,
				ondragstart: "return false"
			}, null, 8, Bt)) : N(n.$slots, "image", { key: 1 }, () => [r(zt)])], 6),
			p("div", { class: e(l(a).e("description")) }, [n.$slots.description ? N(n.$slots, "description", { key: 0 }) : (S(), m("p", Vt, D(o.value), 1))], 2),
			n.$slots.default ? (S(), m("div", {
				key: 0,
				class: e(l(a).e("bottom"))
			}, [N(n.$slots, "default")], 2)) : P("v-if", !0)
		], 2));
	}
})), Ut = /* @__PURE__ */ function(e) {
	return e.ASC = "asc", e.DESC = "desc", e;
}({}), Wt = /* @__PURE__ */ function(e) {
	return e.LEFT = "left", e.CENTER = "center", e.RIGHT = "right", e;
}({}), Gt = /* @__PURE__ */ function(e) {
	return e.LEFT = "left", e.RIGHT = "right", e;
}({}), Kt = {
	asc: "desc",
	desc: "asc"
}, qt = Symbol("placeholder"), Jt = String, Yt = {
	type: V(Array),
	required: !0
};
V(Object);
var Xt = { type: V(Array) }, Zt = {
	...Xt,
	required: !0
}, Qt = String, $t = {
	type: V(Array),
	default: () => F([])
}, en = {
	type: Number,
	required: !0
}, tn = {
	type: V([
		String,
		Number,
		Symbol
	]),
	default: "id"
}, nn = { type: V(Object) }, rn = B({
	class: String,
	columns: Yt,
	columnsStyles: {
		type: V(Object),
		required: !0
	},
	depth: Number,
	expandColumnKey: Qt,
	estimatedRowHeight: {
		...Ie.estimatedRowHeight,
		default: void 0
	},
	isScrolling: Boolean,
	onRowExpand: { type: V(Function) },
	onRowHover: { type: V(Function) },
	onRowHeightChange: { type: V(Function) },
	rowData: {
		type: V(Object),
		required: !0
	},
	rowEventHandlers: { type: V(Object) },
	rowIndex: {
		type: Number,
		required: !0
	},
	rowKey: tn,
	style: { type: V(Object) }
}), an = {
	type: Number,
	required: !0
}, on = B({
	class: String,
	columns: Yt,
	fixedHeaderData: { type: V(Array) },
	headerData: {
		type: V(Array),
		required: !0
	},
	headerHeight: {
		type: V([Number, Array]),
		default: 50
	},
	rowWidth: an,
	rowHeight: {
		type: Number,
		default: 50
	},
	height: an,
	width: an
}), sn = B({
	columns: Yt,
	data: Zt,
	fixedData: Xt,
	estimatedRowHeight: rn.estimatedRowHeight,
	width: en,
	height: en,
	headerWidth: en,
	headerHeight: on.headerHeight,
	bodyWidth: en,
	rowHeight: en,
	cache: Me.cache,
	useIsScrolling: Boolean,
	scrollbarAlwaysOn: Ie.scrollbarAlwaysOn,
	scrollbarStartGap: Ie.scrollbarStartGap,
	scrollbarEndGap: Ie.scrollbarEndGap,
	class: Jt,
	style: nn,
	containerStyle: nn,
	getRowHeight: {
		type: V(Function),
		required: !0
	},
	rowKey: rn.rowKey,
	onRowsRendered: { type: V(Function) },
	onScroll: { type: V(Function) }
}), cn = B({
	cache: sn.cache,
	estimatedRowHeight: rn.estimatedRowHeight,
	rowKey: tn,
	headerClass: { type: V([String, Function]) },
	headerProps: { type: V([Object, Function]) },
	headerCellProps: { type: V([Object, Function]) },
	headerHeight: on.headerHeight,
	footerHeight: {
		type: Number,
		default: 0
	},
	rowClass: { type: V([String, Function]) },
	rowProps: { type: V([Object, Function]) },
	rowHeight: {
		type: Number,
		default: 50
	},
	cellProps: { type: V([Object, Function]) },
	columns: Yt,
	data: Zt,
	dataGetter: { type: V(Function) },
	fixedData: Xt,
	expandColumnKey: rn.expandColumnKey,
	expandedRowKeys: $t,
	defaultExpandedRowKeys: $t,
	class: Jt,
	fixed: Boolean,
	style: { type: V(Object) },
	width: en,
	height: en,
	maxHeight: Number,
	useIsScrolling: Boolean,
	indentSize: {
		type: Number,
		default: 12
	},
	iconSize: {
		type: Number,
		default: 12
	},
	hScrollbarSize: Ie.hScrollbarSize,
	vScrollbarSize: Ie.vScrollbarSize,
	scrollbarAlwaysOn: Le.alwaysOn,
	sortBy: {
		type: V(Object),
		default: () => ({})
	},
	sortState: {
		type: V(Object),
		default: void 0
	},
	onColumnSort: { type: V(Function) },
	onExpandedRowsChange: { type: V(Function) },
	onEndReached: { type: V(Function) },
	onRowExpand: rn.onRowExpand,
	onScroll: sn.onScroll,
	onRowsRendered: sn.onRowsRendered,
	rowEventHandlers: rn.rowEventHandlers
}), ln = (e, t, n) => {
	let r = {
		flexGrow: 0,
		flexShrink: 0,
		...n ? {} : {
			flexGrow: e.flexGrow ?? 0,
			flexShrink: e.flexShrink ?? 1
		}
	}, i = {
		...e.style ?? {},
		...r,
		flexBasis: "auto",
		width: e.width
	};
	return t || (e.maxWidth && (i.maxWidth = e.maxWidth), e.minWidth && (i.minWidth = e.minWidth)), i;
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/composables/use-columns.mjs
function un(e, t, n) {
	let r = _(() => l(t).map((e, t) => ({
		...e,
		key: e.key ?? e.dataKey ?? t
	}))), a = _(() => l(r).filter((e) => !e.hidden)), o = _(() => l(a).filter((e) => e.fixed === "left" || e.fixed === !0)), s = _(() => l(a).filter((e) => e.fixed === "right")), c = _(() => l(a).filter((e) => !e.fixed)), u = _(() => {
		let e = [];
		return l(o).forEach((t) => {
			e.push({
				...t,
				placeholderSign: qt
			});
		}), l(c).forEach((t) => {
			e.push(t);
		}), l(s).forEach((t) => {
			e.push({
				...t,
				placeholderSign: qt
			});
		}), e;
	}), d = _(() => l(o).length || l(s).length), f = _(() => l(r).reduce((t, r) => (t[r.key] = ln(r, l(n), e.fixed), t), {})), p = _(() => l(a).reduce((e, t) => e + t.width, 0)), m = (e) => l(r).find((t) => t.key === e), h = (e) => l(f)[e], g = (e, t) => {
		e.width = t;
	};
	function v(t) {
		let { key: n } = t.currentTarget.dataset;
		if (!n) return;
		let { sortState: r, sortBy: a } = e, o = "asc";
		o = i(r) ? Kt[r[n]] : Kt[a.order], e.onColumnSort?.({
			column: m(n),
			key: n,
			order: o
		});
	}
	return {
		columns: r,
		columnsStyles: f,
		columnsTotalWidth: p,
		fixedColumnsOnLeft: o,
		fixedColumnsOnRight: s,
		hasFixedColumns: d,
		mainColumns: u,
		normalColumns: c,
		visibleColumns: a,
		getColumn: m,
		getColumnStyle: h,
		updateColumnWidth: g,
		onColumnSorted: v
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/composables/use-scrollbar.mjs
var dn = (e, { mainTableRef: t, leftTableRef: n, rightTableRef: r, onMaybeEndReached: i }) => {
	let o = k({
		scrollLeft: 0,
		scrollTop: 0
	});
	function s(e) {
		let { scrollTop: i } = e;
		t.value?.scrollTo(e), n.value?.scrollToTop(i), r.value?.scrollToTop(i);
	}
	function c(e) {
		o.value = e, s(e);
	}
	function u(e) {
		o.value.scrollTop = e, s(l(o));
	}
	function d(e) {
		o.value.scrollLeft = e, t.value?.scrollTo?.(l(o));
	}
	function f(t) {
		c(t), e.onScroll?.(t);
	}
	function p({ scrollTop: e }) {
		let { scrollTop: t } = l(o);
		e !== t && u(e);
	}
	function m(e, n = "auto") {
		t.value?.scrollToRow(e, n);
	}
	return a(() => l(o).scrollTop, (e, t) => {
		e > t && i();
	}), {
		scrollPos: o,
		scrollTo: c,
		scrollToLeft: d,
		scrollToTop: u,
		scrollToRow: m,
		onScroll: f,
		onVerticalScroll: p
	};
}, fn = (e, { mainTableRef: t, leftTableRef: n, rightTableRef: r, tableInstance: i, ns: a, isScrolling: o }) => {
	let s = c(), { emit: u } = s, d = M(!1), f = k(e.defaultExpandedRowKeys || []), p = k(-1), m = M(null), h = k({}), g = k({}), v = M({}), y = M({}), b = M({}), x = _(() => I(e.estimatedRowHeight));
	function S(t) {
		e.onRowsRendered?.(t), t.rowCacheEnd > l(p) && (p.value = t.rowCacheEnd);
	}
	function C({ hovered: e, rowKey: t }) {
		o.value || i.vnode.el.querySelectorAll(`[rowkey="${String(t)}"]`).forEach((t) => {
			e ? t.classList.add(a.is("hovered")) : t.classList.remove(a.is("hovered"));
		});
	}
	function w({ expanded: t, rowData: n, rowIndex: r, rowKey: o }) {
		let s = [...l(f)], c = s.indexOf(o);
		t ? c === -1 && s.push(o) : c > -1 && s.splice(c, 1), f.value = s, u("update:expandedRowKeys", s), e.onRowExpand?.({
			expanded: t,
			rowData: n,
			rowIndex: r,
			rowKey: o
		}), e.onExpandedRowsChange?.(s), i.vnode.el.querySelector(`.${a.is("hovered")}[rowkey="${String(o)}"]`) && O(() => C({
			hovered: !0,
			rowKey: o
		}));
	}
	let T = ue(() => {
		d.value = !0, h.value = {
			...l(h),
			...l(g)
		}, E(l(m), !1), g.value = {}, m.value = null, t.value?.forceUpdate(), n.value?.forceUpdate(), r.value?.forceUpdate(), s.proxy?.$forceUpdate(), d.value = !1;
	}, 0);
	function E(e, i = !1) {
		l(x) && [
			t,
			n,
			r
		].forEach((t) => {
			let n = l(t);
			n && n.resetAfterRowIndex(e, i);
		});
	}
	function D(e, t, n) {
		let r = l(m);
		(r === null || r > n) && (m.value = n), g.value[e] = t;
	}
	function A({ rowKey: e, height: t, rowIndex: n }, r) {
		r ? r === "right" ? b.value[e] = t : v.value[e] = t : y.value[e] = t;
		let i = Math.max(...[
			v,
			b,
			y
		].map((t) => t.value[e] || 0));
		l(h)[e] !== i && (D(e, i, n), T());
	}
	return {
		expandedRowKeys: f,
		lastRenderedRowIndex: p,
		isDynamic: x,
		isResetting: d,
		rowHeights: h,
		resetAfterIndex: E,
		onRowExpanded: w,
		onRowHovered: C,
		onRowsRendered: S,
		onRowHeightChange: A
	};
}, pn = (e, { expandedRowKeys: t, lastRenderedRowIndex: n, resetAfterIndex: r }) => {
	let i = k({}), o = _(() => {
		let n = {}, { data: r, rowKey: a } = e, o = l(t);
		if (!o || !o.length) return r;
		let s = [], c = /* @__PURE__ */ new Set();
		o.forEach((e) => c.add(e));
		let u = r.slice();
		for (u.forEach((e) => n[e[a]] = 0); u.length > 0;) {
			let e = u.shift();
			s.push(e), c.has(e[a]) && d(e.children) && e.children.length > 0 && (u = [...e.children, ...u], e.children.forEach((t) => n[t[a]] = n[e[a]] + 1));
		}
		return i.value = n, s;
	}), s = _(() => {
		let { data: t, expandColumnKey: n } = e;
		return n ? l(o) : t;
	});
	return a(s, (e, t) => {
		e !== t && (n.value = -1, r(0, !0));
	}), {
		data: s,
		depthMap: i
	};
}, mn = (e, t) => e + t, hn = (e) => d(e) ? e.reduce(mn, 0) : e, gn = (e, t, r = {}) => n(e) ? e(t) : e ?? r, _n = (e) => ([
	"width",
	"maxWidth",
	"minWidth",
	"height"
].forEach((t) => {
	e[t] = W(e[t]);
}), e), vn = (e) => f(e) ? (n) => t(e, n) : e, yn = (e, { columnsTotalWidth: t, rowsHeight: n, fixedColumnsOnLeft: r, fixedColumnsOnRight: i }) => {
	let a = _(() => {
		let { fixed: n, width: r, vScrollbarSize: i } = e, a = r - i;
		return n ? Math.max(Math.round(l(t)), a) : a;
	}), o = _(() => {
		let { height: t = 0, maxHeight: r = 0, footerHeight: i, hScrollbarSize: a } = e;
		if (r > 0) {
			let e = l(p), t = l(n), o = l(f) + e + t + a;
			return Math.min(o, r - i);
		}
		return t - i;
	}), s = _(() => {
		let { maxHeight: t } = e, r = l(o);
		if (I(t) && t > 0) return r;
		let i = l(n) + l(f) + l(p);
		return Math.min(r, i);
	}), c = (e) => e.width, u = _(() => hn(l(r).map(c))), d = _(() => hn(l(i).map(c))), f = _(() => hn(e.headerHeight)), p = _(() => (e.fixedData?.length || 0) * e.rowHeight), m = _(() => l(o) - l(f) - l(p)), h = _(() => {
		let { style: t = {}, height: n, width: r } = e;
		return _n({
			...t,
			height: n,
			width: r
		});
	});
	return {
		bodyWidth: a,
		fixedTableHeight: s,
		mainTableHeight: o,
		leftTableWidth: u,
		rightTableWidth: d,
		windowHeight: m,
		footerHeight: _(() => _n({ height: e.footerHeight })),
		emptyStyle: _(() => ({
			top: W(l(f)),
			bottom: W(e.footerHeight),
			width: W(e.width)
		})),
		rootStyle: h,
		headerHeight: f
	};
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/use-table.mjs
function bn(e) {
	let t = k(), n = k(), r = k(), { columns: i, columnsStyles: o, columnsTotalWidth: s, fixedColumnsOnLeft: u, fixedColumnsOnRight: f, hasFixedColumns: p, mainColumns: m, onColumnSorted: h } = un(e, A(e, "columns"), A(e, "fixed")), { scrollTo: g, scrollToLeft: v, scrollToTop: y, scrollToRow: b, onScroll: x, onVerticalScroll: S, scrollPos: C } = dn(e, {
		mainTableRef: t,
		leftTableRef: n,
		rightTableRef: r,
		onMaybeEndReached: ue
	}), w = G("table-v2"), T = c(), E = M(!1), { expandedRowKeys: D, lastRenderedRowIndex: O, isDynamic: j, isResetting: N, rowHeights: P, resetAfterIndex: ee, onRowExpanded: F, onRowHeightChange: L, onRowHovered: te, onRowsRendered: R } = fn(e, {
		mainTableRef: t,
		leftTableRef: n,
		rightTableRef: r,
		tableInstance: T,
		ns: w,
		isScrolling: E
	}), { data: z, depthMap: B } = pn(e, {
		expandedRowKeys: D,
		lastRenderedRowIndex: O,
		resetAfterIndex: ee
	}), V = _(() => {
		let { estimatedRowHeight: t, rowHeight: n } = e, r = l(z);
		return I(t) ? Object.values(l(P)).reduce((e, t) => e + t, 0) : r.length * n;
	}), { bodyWidth: H, fixedTableHeight: U, mainTableHeight: W, leftTableWidth: ne, rightTableWidth: K, windowHeight: re, footerHeight: ie, emptyStyle: ae, rootStyle: oe, headerHeight: se } = yn(e, {
		columnsTotalWidth: s,
		fixedColumnsOnLeft: u,
		fixedColumnsOnRight: f,
		rowsHeight: V
	}), ce = k(), le = _(() => {
		let t = l(z).length === 0;
		return d(e.fixedData) ? e.fixedData.length === 0 && t : t;
	});
	function q(t) {
		let { estimatedRowHeight: n, rowHeight: r, rowKey: i } = e;
		return n ? l(P)[l(z)[t][i]] || n : r;
	}
	let J = k(!1);
	function ue() {
		let { onEndReached: t } = e;
		if (!t) return;
		let { scrollTop: n } = l(C), r = l(V), i = r - (n + l(re)) + e.hScrollbarSize;
		!J.value && l(O) >= 0 && r <= n + l(W) - l(se) ? (J.value = !0, t(i)) : J.value = !1;
	}
	return a(() => l(V), () => J.value = !1), a(() => e.expandedRowKeys, (e) => D.value = e, { deep: !0 }), {
		columns: i,
		containerRef: ce,
		mainTableRef: t,
		leftTableRef: n,
		rightTableRef: r,
		isDynamic: j,
		isResetting: N,
		isScrolling: E,
		hasFixedColumns: p,
		columnsStyles: o,
		columnsTotalWidth: s,
		data: z,
		expandedRowKeys: D,
		depthMap: B,
		fixedColumnsOnLeft: u,
		fixedColumnsOnRight: f,
		mainColumns: m,
		bodyWidth: H,
		emptyStyle: ae,
		rootStyle: oe,
		footerHeight: ie,
		mainTableHeight: W,
		fixedTableHeight: U,
		leftTableWidth: ne,
		rightTableWidth: K,
		showEmpty: le,
		getRowHeight: q,
		onColumnSorted: h,
		onRowHovered: te,
		onRowExpanded: F,
		onRowsRendered: R,
		onRowHeightChange: L,
		scrollTo: g,
		scrollToLeft: v,
		scrollToTop: y,
		scrollToRow: b,
		onScroll: x,
		onVerticalScroll: S
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/tokens.mjs
var xn = Symbol("tableV2"), Sn = "tableV2GridScrollLeft", Cn = /* @__PURE__ */ x({
	name: "ElTableV2Header",
	props: on,
	setup(e, { slots: t, expose: n }) {
		let i = G("table-v2"), a = o(Sn), s = k(), c = _(() => _n({
			width: e.width,
			height: e.height
		})), u = _(() => _n({
			width: e.rowWidth,
			height: e.height
		})), d = _(() => le(l(e.headerHeight))), f = (e) => {
			let t = l(s);
			O(() => {
				t?.scroll && t.scroll({ left: e });
			});
		}, p = () => {
			let n = i.e("fixed-header-row"), { columns: r, fixedHeaderData: a, rowHeight: o } = e;
			return a?.map((e, i) => {
				let a = _n({
					height: o,
					width: "100%"
				});
				return t.fixed?.({
					class: n,
					columns: r,
					rowData: e,
					rowIndex: -(i + 1),
					style: a
				});
			});
		}, m = () => {
			let n = i.e("dynamic-header-row"), { columns: r } = e;
			return l(d).map((e, i) => {
				let a = _n({
					width: "100%",
					height: e
				});
				return t.dynamic?.({
					class: n,
					columns: r,
					headerIndex: i,
					style: a
				});
			});
		};
		return E(() => {
			a?.value && f(a.value);
		}), n({ scrollToLeft: f }), () => {
			if (!(e.height <= 0)) return r("div", {
				ref: s,
				class: e.class,
				style: l(c),
				role: "rowgroup"
			}, [r("div", {
				style: l(u),
				class: i.e("header")
			}, [m(), p()])]);
		};
	}
}), wn = "ElTableV2Grid", Tn = (e) => {
	let t = k(), n = k(), r = k(0), o = _(() => {
		let { data: t, rowHeight: n, estimatedRowHeight: r } = e;
		if (!r) return t.length * n;
	}), s = _(() => {
		let { fixedData: t, rowHeight: n } = e;
		return (t?.length || 0) * n;
	}), c = _(() => hn(e.headerHeight)), u = _(() => {
		let { height: t } = e;
		return Math.max(0, t - l(c) - l(s));
	}), d = _(() => l(c) + l(s) > 0), f = ({ data: t, rowIndex: n }) => t[n][e.rowKey];
	function p({ rowCacheStart: t, rowCacheEnd: n, rowVisibleStart: r, rowVisibleEnd: i }) {
		e.onRowsRendered?.({
			rowCacheStart: t,
			rowCacheEnd: n,
			rowVisibleStart: r,
			rowVisibleEnd: i
		});
	}
	function m(e, t) {
		n.value?.resetAfterRowIndex(e, t);
	}
	function h(e, a) {
		let o = l(t), s = l(n);
		i(e) ? (o?.scrollToLeft(e.scrollLeft), r.value = e.scrollLeft, s?.scrollTo(e)) : (o?.scrollToLeft(e), r.value = e, s?.scrollTo({
			scrollLeft: e,
			scrollTop: a
		}));
	}
	function g(e) {
		l(n)?.scrollTo({ scrollTop: e });
	}
	function v(e, t) {
		let i = l(n);
		if (!i) return;
		let a = r.value;
		i.scrollToItem(e, 0, t), a && h({ scrollLeft: a });
	}
	function y() {
		l(n)?.$forceUpdate(), l(t)?.$forceUpdate();
	}
	return a(() => e.bodyWidth, () => {
		I(e.estimatedRowHeight) && n.value?.resetAfter({ columnIndex: 0 }, !1);
	}), {
		bodyRef: n,
		forceUpdate: y,
		fixedRowHeight: s,
		gridHeight: u,
		hasHeader: d,
		headerHeight: c,
		headerRef: t,
		totalHeight: o,
		itemKey: f,
		onItemRendered: p,
		resetAfterRowIndex: m,
		scrollTo: h,
		scrollToTop: g,
		scrollToRow: v,
		scrollLeft: r
	};
}, En = /* @__PURE__ */ x({
	name: wn,
	props: sn,
	setup(e, { slots: t, expose: n }) {
		let { ns: i } = o(xn), { bodyRef: a, fixedRowHeight: s, gridHeight: c, hasHeader: u, headerRef: d, headerHeight: f, totalHeight: p, forceUpdate: m, itemKey: h, onItemRendered: g, resetAfterRowIndex: _, scrollTo: v, scrollToTop: b, scrollToRow: x, scrollLeft: S } = Tn(e);
		y(Sn, S), w(async () => {
			await O();
			let e = a.value?.states.scrollTop;
			e && b(Math.round(e) + 1);
		}), n({
			forceUpdate: m,
			totalHeight: p,
			scrollTo: v,
			scrollToTop: b,
			scrollToRow: x,
			resetAfterRowIndex: _
		});
		let C = () => e.bodyWidth;
		return () => {
			let { cache: n, columns: o, data: p, fixedData: m, useIsScrolling: _, scrollbarAlwaysOn: v, scrollbarEndGap: y, scrollbarStartGap: b, style: x, rowHeight: S, bodyWidth: w, estimatedRowHeight: T, headerWidth: E, height: D, width: O, getRowHeight: k, onScroll: A } = e, j = I(T), M = j ? mt : et, N = l(f);
			return r("div", {
				role: "table",
				class: [i.e("table"), e.class],
				style: x
			}, [r(M, {
				ref: a,
				data: p,
				useIsScrolling: _,
				itemKey: h,
				columnCache: 0,
				columnWidth: j ? C : w,
				totalColumn: 1,
				totalRow: p.length,
				rowCache: n,
				rowHeight: j ? k : S,
				width: O,
				height: l(c),
				class: i.e("body"),
				role: "rowgroup",
				scrollbarStartGap: b,
				scrollbarEndGap: y,
				scrollbarAlwaysOn: v,
				onScroll: A,
				onItemRendered: g,
				perfMode: !1
			}, { default: (e) => {
				let n = p[e.rowIndex];
				return t.row?.({
					...e,
					columns: o,
					rowData: n
				});
			} }), l(u) && r(Cn, {
				ref: d,
				class: i.e("header-wrapper"),
				columns: o,
				headerData: p,
				headerHeight: e.headerHeight,
				fixedHeaderData: m,
				rowWidth: E,
				rowHeight: S,
				width: O,
				height: Math.min(N + l(s), D)
			}, {
				dynamic: t.header,
				fixed: t.row
			})]);
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/main-table.mjs
function Dn(e) {
	return typeof e == "function" || Object.prototype.toString.call(e) === "[object Object]" && !f(e);
}
var On = (e, { slots: t }) => {
	let { mainTableRef: n, ...i } = e;
	return r(En, g({ ref: n }, i), Dn(t) ? t : { default: () => [t] });
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/left-table.mjs
function kn(e) {
	return typeof e == "function" || Object.prototype.toString.call(e) === "[object Object]" && !f(e);
}
var An = (e, { slots: t }) => {
	if (!e.columns.length) return;
	let { leftTableRef: n, ...i } = e;
	return r(En, g({ ref: n }, i), kn(t) ? t : { default: () => [t] });
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/right-table.mjs
function jn(e) {
	return typeof e == "function" || Object.prototype.toString.call(e) === "[object Object]" && !f(e);
}
var Mn = (e, { slots: t }) => {
	if (!e.columns.length) return;
	let { rightTableRef: n, ...i } = e;
	return r(En, g({ ref: n }, i), jn(t) ? t : { default: () => [t] });
}, Nn = (e) => {
	let { isScrolling: t } = o(xn), r = k(!1), i = k(), a = _(() => I(e.estimatedRowHeight) && e.rowIndex >= 0), s = (t = !1) => {
		let n = l(i);
		if (!n) return;
		let { columns: a, onRowHeightChange: o, rowKey: s, rowIndex: c, style: u } = e, { height: d } = n.getBoundingClientRect();
		r.value = !0, O(() => {
			if (t || d !== Number.parseInt(u.height)) {
				let e = a[0], t = e?.placeholderSign === qt;
				o?.({
					rowKey: s,
					height: d,
					rowIndex: c
				}, e && !t && e.fixed);
			}
		});
	}, c = _(() => {
		let { rowData: t, rowIndex: r, rowKey: i, onRowHover: a } = e, o = e.rowEventHandlers || {}, s = {};
		return Object.entries(o).forEach(([e, a]) => {
			n(a) && (s[e] = (e) => {
				a({
					event: e,
					rowData: t,
					rowIndex: r,
					rowKey: i
				});
			});
		}), a && [{
			name: "onMouseleave",
			hovered: !1
		}, {
			name: "onMouseenter",
			hovered: !0
		}].forEach(({ name: e, hovered: n }) => {
			let o = s[e];
			s[e] = (e) => {
				a({
					event: e,
					hovered: n,
					rowData: t,
					rowIndex: r,
					rowKey: i
				}), o?.(e);
			};
		}), s;
	});
	return h(() => {
		l(a) && s(!0);
	}), {
		isScrolling: t,
		measurable: a,
		measured: r,
		rowRef: i,
		eventHandlers: c,
		onExpand: (t) => {
			let { onRowExpand: n, rowData: r, rowIndex: i, rowKey: a } = e;
			n?.({
				expanded: t,
				rowData: r,
				rowIndex: i,
				rowKey: a
			});
		}
	};
}, Pn = /* @__PURE__ */ x({
	name: "ElTableV2TableRow",
	props: rn,
	setup(e, { expose: t, slots: n, attrs: i }) {
		let { eventHandlers: a, isScrolling: o, measurable: s, measured: c, rowRef: u, onExpand: f } = Nn(e);
		return t({ onExpand: f }), () => {
			let { columns: t, columnsStyles: p, expandColumnKey: m, depth: h, rowData: _, rowIndex: v, style: y } = e, b = t.map((e, r) => {
				let i = d(_.children) && _.children.length > 0 && e.key === m;
				return n.cell({
					column: e,
					columns: t,
					columnIndex: r,
					depth: h,
					style: p[e.key],
					rowData: _,
					rowIndex: v,
					isScrolling: l(o),
					expandIconProps: i ? {
						rowData: _,
						rowIndex: v,
						onExpand: f
					} : void 0
				});
			});
			if (n.row && (b = n.row({
				cells: b.map((e) => d(e) && e.length === 1 ? e[0] : e),
				style: y,
				columns: t,
				depth: h,
				rowData: _,
				rowIndex: v,
				isScrolling: l(o)
			})), l(s)) {
				let { height: t, ...n } = y || {}, o = l(c);
				return r("div", g({
					ref: u,
					class: e.class,
					style: o ? y : n,
					role: "row"
				}, i, l(a)), [b]);
			}
			return r("div", g(i, {
				ref: u,
				class: e.class,
				style: y,
				role: "row"
			}, l(a)), [b]);
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/row.mjs
function Fn(e) {
	return typeof e == "function" || Object.prototype.toString.call(e) === "[object Object]" && !f(e);
}
var In = (e, { slots: t }) => {
	let { columns: n, columnsStyles: i, depthMap: a, expandColumnKey: o, expandedRowKeys: s, estimatedRowHeight: c, hasFixedColumns: l, rowData: u, rowIndex: d, style: f, isScrolling: p, rowProps: m, rowClass: h, rowKey: _, rowEventHandlers: v, ns: y, onRowHovered: b, onRowExpanded: x } = e, S = gn(h, {
		columns: n,
		rowData: u,
		rowIndex: d
	}, ""), C = gn(m, {
		columns: n,
		rowData: u,
		rowIndex: d
	}), w = u[_], T = a[w] || 0, E = !!o, D = d < 0, O = [
		y.e("row"),
		S,
		y.is("expanded", E && s.includes(w)),
		y.is("fixed", !T && D),
		y.is("customized", !!t.row),
		{ [y.e(`row-depth-${T}`)]: E && d >= 0 }
	], k = l ? b : void 0, A = {
		...C,
		columns: n,
		columnsStyles: i,
		class: O,
		depth: T,
		expandColumnKey: o,
		estimatedRowHeight: D ? void 0 : c,
		isScrolling: p,
		rowIndex: d,
		rowData: u,
		rowKey: w,
		rowEventHandlers: v,
		style: f
	};
	return r(Pn, g(A, {
		onRowExpand: x,
		onMouseenter: (e) => {
			k?.({
				hovered: !0,
				rowKey: w,
				event: e,
				rowData: u,
				rowIndex: d
			});
		},
		onMouseleave: (e) => {
			k?.({
				hovered: !1,
				rowKey: w,
				event: e,
				rowData: u,
				rowIndex: d
			});
		},
		rowkey: w
	}), Fn(t) ? t : { default: () => [t] });
}, Ln = (e, { slots: t }) => {
	let { cellData: n, style: i } = e, a = n?.toString?.() || "", o = N(t, "default", e, () => [a]);
	return r("div", {
		class: e.class,
		title: a,
		style: i
	}, [o]);
};
Ln.displayName = "ElTableV2Cell", Ln.inheritAttrs = !1;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/components/expand-icon.mjs
var Rn = (e) => {
	let { expanded: t, expandable: n, onExpand: i, style: a, size: o, ariaLabel: s } = e;
	return r("button", g({
		onClick: n ? () => i(!t) : void 0,
		ariaLabel: s,
		ariaExpanded: t,
		class: e.class
	}, { type: "button" }), [r(ne, {
		size: o,
		style: a
	}, { default: () => [r(z, null, null)] })]);
};
Rn.inheritAttrs = !1;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/cell.mjs
var zn = ({ columns: e, column: t, columnIndex: a, depth: o, expandIconProps: s, isScrolling: c, rowData: l, rowIndex: u, style: d, expandedRowKeys: f, ns: p, t: m, cellProps: h, expandColumnKey: _, indentSize: v, iconSize: y, rowKey: b }, { slots: x }) => {
	let S = _n(d);
	if (t.placeholderSign === qt) return r("div", {
		class: p.em("row-cell", "placeholder"),
		style: S
	}, null);
	let { cellRenderer: C, dataKey: w, dataGetter: T } = t, E = n(T) ? T({
		columns: e,
		column: t,
		columnIndex: a,
		rowData: l,
		rowIndex: u
	}) : se(l, w ?? ""), D = gn(h, {
		cellData: E,
		columns: e,
		column: t,
		columnIndex: a,
		rowIndex: u,
		rowData: l
	}), O = {
		class: p.e("cell-text"),
		columns: e,
		column: t,
		columnIndex: a,
		cellData: E,
		isScrolling: c,
		rowData: l,
		rowIndex: u
	}, k = vn(C), A = k ? k(O) : N(x, "default", O, () => [r(Ln, O, null)]), j = [
		p.e("row-cell"),
		t.class,
		t.align === "center" && p.is("align-center"),
		t.align === "right" && p.is("align-right")
	], M = u >= 0 && _ && t.key === _, P = u >= 0 && f.includes(l[b]), ee, F = `margin-inline-start: ${o * v}px;`;
	return M && (ee = i(s) ? r(Rn, g(s, {
		class: [p.e("expand-icon"), p.is("expanded", P)],
		size: y,
		expanded: P,
		ariaLabel: m(P ? "el.table.collapseRowLabel" : "el.table.expandRowLabel"),
		style: F,
		expandable: !0
	}), null) : r("div", { style: [F, `width: ${y}px; height: ${y}px;`].join(" ") }, null)), r("div", g({
		class: j,
		style: S
	}, D, { role: "cell" }), [ee, A]);
};
zn.inheritAttrs = !1;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/header-row.mjs
var Bn = B({
	class: String,
	columns: Yt,
	columnsStyles: {
		type: V(Object),
		required: !0
	},
	headerIndex: Number,
	style: { type: V(Object) }
}), Vn = /* @__PURE__ */ x({
	name: "ElTableV2HeaderRow",
	props: Bn,
	setup(e, { slots: t }) {
		return () => {
			let { columns: n, columnsStyles: i, headerIndex: a, style: o } = e, s = n.map((e, r) => t.cell({
				columns: n,
				column: e,
				columnIndex: r,
				headerIndex: a,
				style: i[e.key]
			}));
			return t.header && (s = t.header({
				cells: s.map((e) => d(e) && e.length === 1 ? e[0] : e),
				columns: n,
				headerIndex: a
			})), r("div", {
				class: e.class,
				style: o,
				role: "row"
			}, [s]);
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/header.mjs
function Hn(e) {
	return typeof e == "function" || Object.prototype.toString.call(e) === "[object Object]" && !f(e);
}
var Un = ({ columns: e, columnsStyles: t, headerIndex: n, style: i, headerClass: a, headerProps: o, ns: s }, { slots: c }) => {
	let l = {
		columns: e,
		headerIndex: n
	}, u = [
		s.e("header-row"),
		gn(a, l, ""),
		s.is("customized", !!c.header)
	];
	return r(Vn, {
		...gn(o, l),
		columnsStyles: t,
		class: u,
		columns: e,
		headerIndex: n,
		style: i
	}, Hn(c) ? c : { default: () => [c] });
}, Wn = (e, { slots: t }) => N(t, "default", e, () => [r("div", {
	class: e.class,
	title: e.column?.title
}, [e.column?.title])]);
Wn.displayName = "ElTableV2HeaderCell", Wn.inheritAttrs = !1;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/components/sort-icon.mjs
var Gn = (e) => {
	let { sortOrder: t } = e;
	return r("button", {
		type: "button",
		"aria-label": e.ariaLabel,
		class: e.class
	}, [r(ne, { size: 14 }, { default: () => [r(t === "asc" ? R : te, null, null)] })]);
}, Kn = (e, { slots: t }) => {
	let { column: n, ns: i, t: a, style: o, onColumnSorted: s } = e, c = _n(o);
	if (n.placeholderSign === qt) return r("div", {
		class: i.em("header-row-cell", "placeholder"),
		style: c
	}, null);
	let { headerCellRenderer: l, headerClass: u, sortable: d } = n, f = {
		...e,
		class: i.e("header-cell-text")
	}, p = vn(l), m = p ? p(f) : N(t, "default", f, () => [r(Wn, f, null)]), { sortBy: h, sortState: _, headerCellProps: v } = e, y, b, x;
	if (_) {
		let e = _[n.key];
		y = !!Kt[e], b = y ? e : "asc";
	} else y = n.key === h.key, b = y ? h.order : "asc";
	x = b === "asc" ? "ascending" : b === "desc" ? "descending" : void 0;
	let S = [
		i.e("header-cell"),
		gn(u, e, ""),
		n.align === "center" && i.is("align-center"),
		n.align === "right" && i.is("align-right"),
		d && i.is("sortable")
	];
	return r("div", g({
		...gn(v, e),
		onClick: n.sortable ? s : void 0,
		ariaSort: d ? x : void 0,
		class: S,
		style: c,
		"data-key": n.key
	}, { role: "columnheader" }), [m, d && r(Gn, {
		class: [i.e("sort-icon"), y && i.is("sorting")],
		sortOrder: b,
		ariaLabel: a("el.table.sortLabel", { column: n.title || "" })
	}, null)]);
}, qn = (e, { slots: t }) => r("div", {
	class: e.class,
	style: e.style
}, [t.default?.()]);
qn.displayName = "ElTableV2Footer";
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/empty.mjs
var Jn = (e, { slots: t }) => {
	let n = N(t, "default", {}, () => [r(Ht, null, null)]);
	return r("div", {
		class: e.class,
		style: e.style
	}, [n]);
};
Jn.displayName = "ElTableV2Empty";
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/renderers/overlay.mjs
var Yn = (e, { slots: t }) => r("div", {
	class: e.class,
	style: e.style
}, [t.default?.()]);
Yn.displayName = "ElTableV2Overlay";
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/table-v2/src/table-v2.mjs
function Xn(e) {
	return typeof e == "function" || Object.prototype.toString.call(e) === "[object Object]" && !f(e);
}
var Zn = /* @__PURE__ */ x({
	name: "ElTableV2",
	props: cn,
	slots: Object,
	setup(e, { slots: t, expose: n }) {
		let i = G("table-v2"), { t: a } = fe(), { columnsStyles: o, fixedColumnsOnLeft: s, fixedColumnsOnRight: c, mainColumns: u, mainTableHeight: d, fixedTableHeight: f, leftTableWidth: p, rightTableWidth: m, data: h, depthMap: _, expandedRowKeys: v, hasFixedColumns: b, mainTableRef: x, leftTableRef: S, rightTableRef: C, isDynamic: w, isResetting: T, isScrolling: E, bodyWidth: D, emptyStyle: O, rootStyle: k, footerHeight: A, showEmpty: j, scrollTo: M, scrollToLeft: N, scrollToTop: P, scrollToRow: ee, getRowHeight: F, onColumnSorted: I, onRowHeightChange: L, onRowHovered: te, onRowExpanded: R, onRowsRendered: z, onScroll: B, onVerticalScroll: V } = bn(e);
		return n({
			scrollTo: M,
			scrollToLeft: N,
			scrollToTop: P,
			scrollToRow: ee
		}), y(xn, {
			ns: i,
			isResetting: T,
			isScrolling: E
		}), () => {
			let { cache: n, cellProps: y, estimatedRowHeight: T, expandColumnKey: E, fixedData: M, headerHeight: N, headerClass: P, headerProps: ee, headerCellProps: H, sortBy: U, sortState: W, rowHeight: ne, rowClass: G, rowEventHandlers: K, rowKey: re, rowProps: ie, scrollbarAlwaysOn: ae, indentSize: oe, iconSize: se, useIsScrolling: ce, vScrollbarSize: le, width: q } = e, J = l(h), ue = {
				cache: n,
				class: i.e("main"),
				columns: l(u),
				data: J,
				fixedData: M,
				estimatedRowHeight: T,
				bodyWidth: l(D),
				headerHeight: N,
				headerWidth: l(D),
				height: l(d),
				mainTableRef: x,
				rowKey: re,
				rowHeight: ne,
				scrollbarAlwaysOn: ae,
				scrollbarStartGap: 2,
				scrollbarEndGap: le,
				useIsScrolling: ce,
				width: q,
				getRowHeight: F,
				onRowsRendered: z,
				onScroll: B
			}, de = l(p), fe = l(f), pe = {
				cache: n,
				class: i.e("left"),
				columns: l(s),
				data: J,
				fixedData: M,
				estimatedRowHeight: T,
				leftTableRef: S,
				rowHeight: ne,
				bodyWidth: de,
				headerWidth: de,
				headerHeight: N,
				height: fe,
				rowKey: re,
				scrollbarAlwaysOn: ae,
				scrollbarStartGap: 2,
				scrollbarEndGap: le,
				useIsScrolling: ce,
				width: de,
				getRowHeight: F,
				onScroll: V
			}, me = l(m), he = {
				cache: n,
				class: i.e("right"),
				columns: l(c),
				data: J,
				fixedData: M,
				estimatedRowHeight: T,
				rightTableRef: C,
				rowHeight: ne,
				bodyWidth: me,
				headerWidth: me,
				headerHeight: N,
				height: fe,
				rowKey: re,
				scrollbarAlwaysOn: ae,
				scrollbarStartGap: 2,
				scrollbarEndGap: le,
				width: me,
				style: `${i.cssVarName("table-scrollbar-size")}: ${le}px`,
				useIsScrolling: ce,
				getRowHeight: F,
				onScroll: V
			}, Y = l(o), ge = {
				ns: i,
				depthMap: l(_),
				columnsStyles: Y,
				expandColumnKey: E,
				expandedRowKeys: l(v),
				estimatedRowHeight: T,
				hasFixedColumns: l(b),
				rowProps: ie,
				rowClass: G,
				rowKey: re,
				rowEventHandlers: K,
				onRowHovered: te,
				onRowExpanded: R,
				onRowHeightChange: L
			}, _e = {
				cellProps: y,
				expandColumnKey: E,
				indentSize: oe,
				iconSize: se,
				rowKey: re,
				expandedRowKeys: l(v),
				ns: i,
				t: a
			}, X = {
				ns: i,
				headerClass: P,
				headerProps: ee,
				columnsStyles: Y
			}, Z = {
				ns: i,
				t: a,
				sortBy: U,
				sortState: W,
				headerCellProps: H,
				onColumnSorted: I
			}, Q = {
				row: (e) => r(In, g(e, ge), {
					row: t.row,
					cell: (e) => {
						let n;
						return t.cell ? r(zn, g(e, _e, { style: Y[e.column.key] }), Xn(n = t.cell(e)) ? n : { default: () => [n] }) : r(zn, g(e, _e, { style: Y[e.column.key] }), null);
					}
				}),
				header: (e) => r(Un, g(e, X), {
					header: t.header,
					cell: (e) => {
						let n;
						return t["header-cell"] ? r(Kn, g(e, Z, { style: Y[e.column.key] }), Xn(n = t["header-cell"](e)) ? n : { default: () => [n] }) : r(Kn, g(e, Z, { style: Y[e.column.key] }), null);
					}
				})
			}, ve = [
				e.class,
				i.b(),
				i.e("root"),
				i.is("dynamic", l(w))
			], ye = {
				class: i.e("footer"),
				style: l(A)
			};
			return r("div", {
				class: ve,
				style: l(k)
			}, [
				r(On, ue, Xn(Q) ? Q : { default: () => [Q] }),
				r(An, pe, Xn(Q) ? Q : { default: () => [Q] }),
				r(Mn, he, Xn(Q) ? Q : { default: () => [Q] }),
				t.footer && r(qn, ye, { default: t.footer }),
				l(j) && r(Jn, {
					class: i.e("empty"),
					style: l(O)
				}, { default: t.empty }),
				t.overlay && r(Yn, { class: i.e("overlay") }, { default: t.overlay })
			]);
		};
	}
}), Qn = B({
	disableWidth: Boolean,
	disableHeight: Boolean,
	onResize: { type: V(Function) }
}), $n = (e) => {
	let t = k(), n = k(0), r = k(0), i;
	return h(() => {
		i = ae(t, ([e]) => {
			let { width: t, height: i } = e.contentRect, { paddingLeft: a, paddingRight: o, paddingTop: s, paddingBottom: c } = getComputedStyle(e.target), l = Number.parseInt(a) || 0, u = Number.parseInt(o) || 0, d = Number.parseInt(s) || 0, f = Number.parseInt(c) || 0;
			n.value = t - l - u, r.value = i - d - f;
		}).stop;
	}), b(() => {
		i?.();
	}), a([n, r], ([t, n]) => {
		e.onResize?.({
			width: t,
			height: n
		});
	}), {
		sizer: t,
		width: n,
		height: r
	};
}, er = /* @__PURE__ */ x({
	name: "ElAutoResizer",
	props: Qn,
	setup(e, { slots: t }) {
		let n = G("auto-resizer"), { height: i, width: a, sizer: o } = $n(e), s = {
			width: "100%",
			height: "100%"
		};
		return () => r("div", {
			ref: o,
			class: n.b(),
			style: s
		}, [t.default?.({
			height: i.value,
			width: a.value
		})]);
	}
}), tr = L(Zn), nr = L(er);
//#endregion
export { be as A, je as C, Y as D, Q as E, Se as M, he as N, ge as O, Z as P, Me as S, X as T, qe as _, cn as a, ze as b, Wt as c, Ht as d, ht as f, Je as g, Ye as h, Zn as i, xe as j, me as k, Gt as l, et as m, tr as n, rn as o, mt as p, Qn as r, qt as s, nr as t, Ut as u, He as v, Le as w, Ie as x, Re as y };

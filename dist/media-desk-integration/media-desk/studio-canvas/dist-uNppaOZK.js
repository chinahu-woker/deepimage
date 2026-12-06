import { Cn as e, En as t, H as n, Ht as r, L as i, On as a, Ut as o, bn as s, ct as c, g as l, k as u, tt as d, vn as f, xn as p } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { C as m, _ as h, a as g, c as _, d as v, f as y, g as b, i as x, l as S, o as C, p as w, s as T, t as E, u as D, v as O, w as k, y as A } from "./dist-CViz-tab.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@vueuse+core@14.4.0+7ef784a486a7875f/node_modules/@vueuse/core/dist/index.js
function j(e = {}) {
	let { inheritAttrs: t = !0, name: n = "ReusableTemplate" } = e, r = p(), i = u({
		name: `${n}.define`,
		setup(e, { slots: t }) {
			return () => {
				r.value = t.default;
			};
		}
	}), a = u({
		inheritAttrs: t,
		name: `${n}.reuse`,
		props: e.props,
		setup(n, { attrs: i, slots: a }) {
			return () => {
				if (!r.value) throw Error("[VueUse] Failed to find the definition of reusable template");
				let o = r.value?.call(r, {
					...e.props == null ? M(i) : n,
					$slots: a
				});
				return t && o?.length === 1 ? o[0] : o;
			};
		}
	});
	return D({
		define: i,
		reuse: a
	}, [i, a]);
}
function M(e) {
	let t = {};
	for (let n in e) t[E(n)] = e[n];
	return t;
}
var N = C ? window : void 0, P = C ? window.document : void 0, F = C ? window.navigator : void 0;
C && window.location;
function I(e) {
	let n = t(e);
	return n?.$el ?? n;
}
function L(...e) {
	let n = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), r = l(() => {
		let n = b(t(e[0])).filter((e) => e != null);
		return n.every((e) => typeof e != "string") ? n : void 0;
	});
	return k(() => [
		r.value?.map((e) => I(e)) ?? [N].filter((e) => e != null),
		b(t(r.value ? e[1] : e[0])),
		b(a(r.value ? e[2] : e[1])),
		t(r.value ? e[3] : e[2])
	], ([e, t, r, i], a, o) => {
		if (!e?.length || !t?.length || !r?.length) return;
		let s = S(i) ? { ...i } : i, c = e.flatMap((e) => t.flatMap((t) => r.map((r) => n(e, t, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
var R = !1;
function z(e, n, r = {}) {
	let { window: i = N, ignore: a = [], capture: o = !0, detectIframe: s = !1, controls: c = !1 } = r;
	if (!i) return c ? {
		stop: v,
		cancel: v,
		trigger: v
	} : v;
	if (_ && !R) {
		R = !0;
		let e = { passive: !0 };
		Array.from(i.document.body.children).forEach((t) => t.addEventListener("click", v, e)), i.document.documentElement.addEventListener("click", v, e);
	}
	let l = !0, u = (e) => t(a).some((t) => {
		if (typeof t == "string") return Array.from(i.document.querySelectorAll(t)).some((t) => t === e.target || e.composedPath().includes(t));
		{
			let n = I(t);
			return n && (e.target === n || e.composedPath().includes(n));
		}
	});
	function d(e) {
		let n = t(e);
		return n && n.$.subTree.shapeFlag === 16;
	}
	function f(e, n) {
		let r = t(e), i = r.$.subTree && r.$.subTree.children;
		return i == null || !Array.isArray(i) ? !1 : i.some((e) => e.el === n.target || n.composedPath().includes(e.el));
	}
	let p = (t) => {
		let r = I(e);
		if (t.target != null && !(!(r instanceof Element) && d(e) && f(e, t)) && r && r !== t.target && !t.composedPath().includes(r)) {
			if ("detail" in t && t.detail === 0 && (l = !u(t)), !l) {
				l = !0;
				return;
			}
			n(t);
		}
	}, m = !1, h = [
		L(i, "click", (e) => {
			m || (m = !0, setTimeout(() => {
				m = !1;
			}, 0), p(e));
		}, {
			passive: !0,
			capture: o
		}),
		L(i, "pointerdown", (t) => {
			let n = I(e);
			l = !u(t) && !(!n || t.composedPath().includes(n));
		}, { passive: !0 }),
		s && L(i, "blur", (t) => {
			setTimeout(() => {
				let r = I(e), a = i.document.activeElement;
				for (; a?.shadowRoot;) a = a.shadowRoot.activeElement;
				a?.tagName === "IFRAME" && !r?.contains(i.document.activeElement) && n(t);
			}, 0);
		}, { passive: !0 })
	].filter(Boolean), g = () => h.forEach((e) => e());
	return c ? {
		stop: g,
		cancel: () => {
			l = !1;
		},
		trigger: (e) => {
			l = !0, p(e), l = !1;
		}
	} : g;
}
function B() {
	let e = p(!1), t = i();
	return t && c(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function V(e) {
	let t = B();
	return l(() => (t.value, !!e()));
}
function H(e, n, i = {}) {
	let { window: a = N, ...o } = i, s, c = /* @__PURE__ */ V(() => a && "MutationObserver" in a), u = () => {
		s &&= (s.disconnect(), void 0);
	}, d = r(l(() => {
		let n = b(t(e)).map(I).filter(y);
		return new Set(n);
	}), (e) => {
		u(), c.value && e.size && (s = new MutationObserver(n), e.forEach((e) => s.observe(e, o)));
	}, {
		immediate: !0,
		flush: "post"
	}), f = () => s?.takeRecords(), p = () => {
		d(), u();
	};
	return A(p), {
		isSupported: c,
		stop: p,
		takeRecords: f
	};
}
function U(e, t, n = {}) {
	let { window: r = N, document: i = r?.document, flush: a = "sync" } = n;
	if (!r || !i) return v;
	let s, c = (e) => {
		s?.(), s = e;
	}, l = o(() => {
		let n = I(e);
		if (n) {
			let { stop: e } = H(i, (e) => {
				e.map((e) => [...e.removedNodes]).flat().some((e) => e === n || e.contains(n)) && t(e);
			}, {
				window: r,
				childList: !0,
				subtree: !0
			});
			c(e);
		}
	}, { flush: a }), u = () => {
		l(), c();
	};
	return A(u), u;
}
function W(e = {}) {
	let { window: t = N, deep: n = !0, triggerOnRemoval: r = !1 } = e, i = e.document ?? t?.document, a = () => {
		let e = i?.activeElement;
		if (n) for (var t; e?.shadowRoot;) e = e == null || (t = e.shadowRoot) == null ? void 0 : t.activeElement;
		return e;
	}, o = p(), s = () => {
		o.value = a();
	};
	if (t) {
		let e = {
			capture: !0,
			passive: !0
		};
		L(t, "blur", (e) => {
			e.relatedTarget === null && s();
		}, e), L(t, "focus", s, e);
	}
	return r && U(o, s, { document: i }), s(), o;
}
var G = Symbol("vueuse-ssr-width");
/* @__NO_SIDE_EFFECTS__ */
function K() {
	let e = n() ? g(G, null) : null;
	return typeof e == "number" ? e : void 0;
}
function q(e, n = {}) {
	let { window: r = N, ssrWidth: i = /* @__PURE__ */ K() } = n, a = /* @__PURE__ */ V(() => r && "matchMedia" in r && typeof r.matchMedia == "function"), s = p(typeof i == "number"), c = p(), u = p(!1);
	return o(() => {
		if (s.value) {
			s.value = !a.value;
			let n = t(e).split(",");
			u.value = n.some((e) => {
				let t = e.includes("not all"), n = e.match(/\(\s*min-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), r = e.match(/\(\s*max-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), a = !!(n || r);
				return n && a && (a = i >= w(n[1])), r && a && (a = i <= w(r[1])), t ? !a : a;
			});
			return;
		}
		a.value && (c.value = r.matchMedia(t(e)), u.value = c.value.matches);
	}), L(c, "change", (e) => {
		u.value = e.matches;
	}, { passive: !0 }), l(() => u.value);
}
function J(t, n = {}) {
	let { controls: r = !1, navigator: i = F } = n, a = /* @__PURE__ */ V(() => i && "permissions" in i), o = p(), s = typeof t == "string" ? { name: t } : t, c = p(), l = () => {
		c.value = o.value?.state ?? "prompt";
	};
	L(o, "change", l, { passive: !0 });
	let u = x(async () => {
		if (a.value) {
			if (!o.value) try {
				o.value = await i.permissions.query(s);
			} catch {
				o.value = void 0;
			} finally {
				l();
			}
			if (r) return e(o.value);
		}
	});
	return u(), r ? {
		state: c,
		isSupported: a,
		query: u
	} : c;
}
function Y(e = {}) {
	let { navigator: n = F, read: r = !1, source: i, copiedDuring: a = 1500, legacy: o = !1 } = e, c = /* @__PURE__ */ V(() => n && "clipboard" in n), u = J("clipboard-read"), d = J("clipboard-write"), f = l(() => c.value || o), h = p(""), g = p(!1), _ = p(!1), v = m(() => g.value = !1, a, { immediate: !1 }), y = 0;
	async function b() {
		let e = !(c.value && T(u.value));
		if (!e) try {
			h.value = await n.clipboard.readText();
		} catch {
			e = !0;
		}
		e && (h.value = w());
	}
	f.value && r && L(["copy", "cut"], b, { passive: !0 });
	async function x(e) {
		let r = e ?? t(i);
		if (f.value && r != null) {
			_.value = !0;
			let e = !(c.value && T(d.value));
			if (!e) try {
				let e = S(r);
				await n.clipboard.write([e]);
			} catch {
				e = !0;
			}
			if (e) {
				if (typeof r == "string") h.value = r, C(r);
				else {
					let e = ++y, t = await r();
					t != null && e === y && (h.value = t, C(t));
				}
			}
			g.value = !0, v.start(), _.value = !1;
		}
	}
	function S(e) {
		return typeof e == "string" ? (h.value = e, new ClipboardItem({ "text/plain": e })) : new ClipboardItem({ "text/plain": e().then((e = "") => (h.value = e, new Blob([e], { type: "text/plain" }))) });
	}
	function C(e) {
		let t = document.createElement("textarea");
		t.value = e, t.style.position = "absolute", t.style.opacity = "0", t.setAttribute("readonly", ""), document.body.appendChild(t), t.select(), document.execCommand("copy"), t.remove();
	}
	function w() {
		var e, t;
		return ((e = document) == null || (t = e.getSelection) == null || (t = t.call(e)) == null ? void 0 : t.toString()) ?? "";
	}
	function T(e) {
		return e === "granted" || e === "prompt";
	}
	return {
		copyPending: s(_),
		isSupported: f,
		text: s(h),
		copied: s(g),
		copy: x
	};
}
function X(e = {}) {
	let { navigator: n = F, read: r = !1, source: i, copiedDuring: a = 1500 } = e, o = /* @__PURE__ */ V(() => n && "clipboard" in n), c = p([]), l = p(!1), u = m(() => l.value = !1, a, { immediate: !1 });
	function d() {
		o.value && n.clipboard.read().then((e) => {
			c.value = e;
		});
	}
	o.value && r && L(["copy", "cut"], d, { passive: !0 });
	async function f(e = t(i)) {
		o.value && e != null && (await n.clipboard.write(e), c.value = e, l.value = !0, u.start());
	}
	return {
		isSupported: o,
		content: s(c),
		copied: s(l),
		copy: f,
		read: d
	};
}
function Z(e) {
	return JSON.parse(JSON.stringify(e));
}
function Q(e, n, i = {}) {
	let { window: a = N, initialValue: o, observe: s = !1 } = i, c = p(o), u = l(() => {
		var e;
		return I(n) || (a == null || (e = a.document) == null ? void 0 : e.documentElement);
	});
	function d() {
		let n = t(e), r = t(u);
		if (r && a && n) {
			let e = a.getComputedStyle(r).getPropertyValue(n)?.trim();
			c.value = e || c.value || o;
		}
	}
	return s && H(u, d, {
		attributeFilter: ["style", "class"],
		window: a
	}), r([u, () => t(e)], (e, t) => {
		t[0] && t[1] && t[0].style.removeProperty(t[1]), d();
	}, { immediate: !0 }), r([c, u], ([n, r]) => {
		let i = t(e);
		r?.style && i && (n == null ? r.style.removeProperty(i) : r.style.setProperty(i, n));
	}, { immediate: !0 }), c;
}
function ee(e, n) {
	let i = p(f()), a = h(e), o = l({
		get() {
			let e = a.value, t = n?.getIndexOf ? n.getIndexOf(i.value, e) : e.indexOf(i.value);
			return t < 0 && (t = n?.fallbackIndex ?? 0), t;
		},
		set(e) {
			s(e);
		}
	});
	function s(e) {
		let t = a.value, n = t.length, r = t[(e % n + n) % n];
		return i.value = r, r;
	}
	function c(e = 1) {
		return s(o.value + e);
	}
	function u(e = 1) {
		return c(e);
	}
	function d(e = 1) {
		return c(-e);
	}
	function f() {
		return t(n?.initialValue ?? t(e)[0]) ?? void 0;
	}
	return r(a, () => s(o.value)), {
		state: i,
		index: o,
		next: u,
		prev: d,
		go: s
	};
}
function te(e = {}) {
	let { document: t = P } = e;
	if (!t) return p("visible");
	let n = p(t.visibilityState);
	return L(t, "visibilitychange", () => {
		n.value = t.visibilityState;
	}, { passive: !0 }), n;
}
function $(e, n, i = {}) {
	let { window: a = N, ...o } = i, s, c = /* @__PURE__ */ V(() => a && "ResizeObserver" in a), u = () => {
		s &&= (s.disconnect(), void 0);
	}, d = r(l(() => {
		let n = t(e);
		return Array.isArray(n) ? n.map((e) => I(e)) : [I(n)];
	}), (e) => {
		if (u(), c.value && a) {
			s = new ResizeObserver(n);
			for (let t of e) t && s.observe(t, o);
		}
	}, {
		immediate: !0,
		flush: "post"
	}), f = () => {
		u(), d();
	};
	return A(f), {
		isSupported: c,
		stop: f
	};
}
function ne(e, t = {}) {
	let { reset: n = !0, windowResize: i = !0, windowScroll: a = !0, immediate: o = !0, updateTiming: s = "sync" } = t, c = p(0), l = p(0), u = p(0), d = p(0), f = p(0), m = p(0), h = p(0), g = p(0);
	function _() {
		let t = I(e);
		if (!t) {
			n && (c.value = 0, l.value = 0, u.value = 0, d.value = 0, f.value = 0, m.value = 0, h.value = 0, g.value = 0);
			return;
		}
		let r = t.getBoundingClientRect();
		c.value = r.height, l.value = r.bottom, u.value = r.left, d.value = r.right, f.value = r.top, m.value = r.width, h.value = r.x, g.value = r.y;
	}
	function v() {
		s === "sync" ? _() : s === "next-frame" && requestAnimationFrame(() => _());
	}
	return $(e, v), r(() => I(e), (e) => !e && v()), H(e, v, { attributeFilter: ["style", "class"] }), a && L("scroll", v, {
		capture: !0,
		passive: !0
	}), i && L("resize", v, { passive: !0 }), O(() => {
		o && v();
	}), {
		height: c,
		bottom: l,
		left: u,
		right: d,
		top: f,
		width: m,
		x: h,
		y: g,
		update: v
	};
}
function re(e, t = {
	width: 0,
	height: 0
}, n = {}) {
	let { window: i = N, box: a = "content-box" } = n, o = l(() => {
		var t;
		return (t = I(e)) == null || (t = t.namespaceURI) == null ? void 0 : t.includes("svg");
	}), s = p(t.width), c = p(t.height), { stop: u } = $(e, ([t]) => {
		let n = a === "border-box" ? t.borderBoxSize : a === "content-box" ? t.contentBoxSize : t.devicePixelContentBoxSize;
		if (i && o.value) {
			let t = I(e);
			if (t) {
				let e = t.getBoundingClientRect();
				s.value = e.width, c.value = e.height;
			}
		} else if (n) {
			let e = b(n);
			s.value = e.reduce((e, { inlineSize: t }) => e + t, 0), c.value = e.reduce((e, { blockSize: t }) => e + t, 0);
		} else s.value = t.contentRect.width, c.value = t.contentRect.height;
	}, n);
	O(() => {
		let n = I(e);
		if (n && "offsetWidth" in n) {
			if (a === "content-box" && i) {
				let e = i.getComputedStyle(n), t = Number.parseFloat(e.paddingLeft) + Number.parseFloat(e.paddingRight), r = Number.parseFloat(e.paddingTop) + Number.parseFloat(e.paddingBottom), a = Number.parseFloat(e.borderLeftWidth) + Number.parseFloat(e.borderRightWidth), o = Number.parseFloat(e.borderTopWidth) + Number.parseFloat(e.borderBottomWidth);
				s.value = n.offsetWidth - t - a, c.value = n.offsetHeight - r - o;
			} else s.value = n.offsetWidth, c.value = n.offsetHeight;
		} else n && (s.value = t.width, c.value = t.height);
	});
	let d = r(() => I(e), (e) => {
		s.value = e ? t.width : 0, c.value = e ? t.height : 0;
	});
	function f() {
		u(), d();
	}
	return {
		width: s,
		height: c,
		stop: f
	};
}
function ie(e, n, i = {}) {
	let { root: a, rootMargin: o, threshold: s = 0, window: c = N, immediate: u = !0 } = i, d = /* @__PURE__ */ V(() => c && "IntersectionObserver" in c), f = l(() => b(t(e)).map(I).filter(y)), m = v, h = p(u), g = d.value ? r(() => [
		f.value,
		I(a),
		t(o),
		h.value
	], ([e, t, r]) => {
		if (m(), !h.value || !e.length) return;
		let i = new IntersectionObserver(n, {
			root: I(t),
			rootMargin: r,
			threshold: s
		});
		e.forEach((e) => e && i.observe(e)), m = () => {
			i.disconnect(), m = v;
		};
	}, {
		immediate: u,
		flush: "post"
	}) : v, _ = () => {
		m(), g(), h.value = !1;
	};
	return A(_), {
		isSupported: d,
		isActive: h,
		pause() {
			m(), h.value = !1;
		},
		resume() {
			h.value = !0;
		},
		stop: _
	};
}
function ae(e = {}) {
	let { window: t = N } = e, n = t?.navigator, r = /* @__PURE__ */ V(() => n && "language" in n), i = p(n?.language);
	return L(t, "languagechange", () => {
		n && (i.value = n.language);
	}, { passive: !0 }), {
		isSupported: r,
		language: i
	};
}
function oe(e, t, n, a = {}) {
	var o, s;
	let { clone: c = !1, passive: u = !1, eventName: p, deep: m = !1, defaultValue: h, shouldEmit: g } = a, _ = i(), v = n || _?.emit || (_ == null || (o = _.$emit) == null ? void 0 : o.bind(_)) || (_ == null || (s = _.proxy) == null || (s = s.$emit) == null ? void 0 : s.bind(_?.proxy)), y = p;
	t ||= "modelValue", y ||= `update:${t.toString()}`;
	let b = (e) => c ? typeof c == "function" ? c(e) : Z(e) : e, x = () => T(e[t]) ? b(e[t]) : h, S = (e) => {
		g ? g(e) && v(y, e) : v(y, e);
	};
	if (u) {
		let n = f(x()), i = !1;
		return r(() => e[t], (e) => {
			i || (i = !0, n.value = b(e), d(() => i = !1));
		}), r(n, (n) => {
			!i && (n !== e[t] || m) && S(n);
		}, { deep: m }), n;
	}
	return l({
		get() {
			return x();
		},
		set(e) {
			S(e);
		}
	});
}
function se(e = {}) {
	let { window: t = N } = e;
	if (!t) return p(!1);
	let n = p(t.document.hasFocus()), r = { passive: !0 };
	return L(t, "blur", () => {
		n.value = !1;
	}, r), L(t, "focus", () => {
		n.value = !0;
	}, r), n;
}
function ce(e = {}) {
	let { window: t = N, initialWidth: n = Infinity, initialHeight: i = Infinity, listenOrientation: a = !0, includeScrollbar: o = !0, type: s = "inner" } = e, c = p(n), l = p(i), u = () => {
		if (t) {
			if (s === "outer") c.value = t.outerWidth, l.value = t.outerHeight;
			else if (s === "visual" && t.visualViewport) {
				let { width: e, height: n, scale: r } = t.visualViewport;
				c.value = Math.round(e * r), l.value = Math.round(n * r);
			} else o ? (c.value = t.innerWidth, l.value = t.innerHeight) : (c.value = t.document.documentElement.clientWidth, l.value = t.document.documentElement.clientHeight);
		}
	};
	u(), O(u);
	let d = { passive: !0 };
	return L("resize", u, d), t && s === "visual" && t.visualViewport && L(t.visualViewport, "resize", u, d), a && r(q("(orientation: portrait)"), () => u()), {
		width: c,
		height: l
	};
}
//#endregion
export { oe as _, Y as a, ee as c, re as d, L as f, $ as g, ae as h, W as i, te as l, H as m, z as n, X as o, ie as p, I as r, Q as s, j as t, ne as u, se as v, ce as y };

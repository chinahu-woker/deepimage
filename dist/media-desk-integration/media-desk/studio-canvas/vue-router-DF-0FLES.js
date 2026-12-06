import { B as e, Ht as t, J as n, On as r, ft as i, g as a, gn as o, gt as s, k as c, nt as l, ot as u, tt as d, vn as f, xn as p, yn as m } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { _ as ee, a as h, c as g, d as _, f as te, i as v, l as y, m as b, n as x, o as ne, p as S, r as C, s as w, t as re, u as ie } from "./useApi-BPuI6ZR9-BTry8n2k.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/vue-router@5.3.1+142b590cc79a3597/node_modules/vue-router/dist/devtools-CN5uWJaH.js
var T = typeof document < "u", ae = /#/g, oe = /&/g, E = /\//g, D = /=/g, O = /\?/g, k = /\+/g, se = /%5B/g, A = /%5D/g, j = /%5E/g, ce = /%60/g, M = /%7B/g, N = /%7C/g, P = /%7D/g, le = /%20/g;
function F(e) {
	return e == null ? "" : encodeURI("" + e).replace(N, "|").replace(se, "[").replace(A, "]");
}
function ue(e) {
	return F(e).replace(M, "{").replace(P, "}").replace(j, "^");
}
function I(e) {
	return F(e).replace(k, "%2B").replace(le, "+").replace(ae, "%23").replace(oe, "%26").replace(ce, "`").replace(M, "{").replace(P, "}").replace(j, "^");
}
function L(e) {
	return I(e).replace(D, "%3D");
}
function R(e) {
	return F(e).replace(ae, "%23").replace(O, "%3F");
}
function de(e) {
	return R(e).replace(E, "%2F");
}
function z(e) {
	if (e == null) return null;
	try {
		return decodeURIComponent("" + e);
	} catch {}
	return "" + e;
}
var B = /\/$/, V = (e) => e.replace(B, "");
function H(e, t, n = "/") {
	let r, i = {}, a = "", o = "", s = t.indexOf("#"), c = t.indexOf("?");
	return c = s >= 0 && c > s ? -1 : c, c >= 0 && (r = t.slice(0, c), a = t.slice(c, s > 0 ? s : t.length), i = e(a.slice(1))), s >= 0 && (r ||= t.slice(0, s), o = t.slice(s, t.length)), r = J(r ?? t, n), {
		fullPath: r + a + o,
		path: r,
		query: i,
		hash: z(o)
	};
}
function fe(e, t) {
	let n = t.query ? e(t.query) : "";
	return t.path + (n && "?") + n + (t.hash || "");
}
function U(e, t) {
	return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function pe(e, t, n) {
	let r = t.matched.length - 1, i = n.matched.length - 1;
	return r > -1 && r === i && W(t.matched[r], n.matched[i]) && G(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function W(e, t) {
	return (e.aliasOf || e) === (t.aliasOf || t);
}
function G(e, t) {
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (var n in e) if (!K(e[n], t[n])) return !1;
	return !0;
}
function K(e, t) {
	return h(e) ? q(e, t) : h(t) ? q(t, e) : (e && e.valueOf()) === (t && t.valueOf());
}
function q(e, t) {
	return h(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e.length === 1 && e[0] === t;
}
function J(e, t) {
	if (v(e)) return e;
	if (!e) return t;
	let n = t.split("/"), r = e.split("/"), i = r[r.length - 1];
	(i === ".." || i === ".") && r.push("");
	let a = n.length - 1, o, s;
	for (o = 0; o < r.length; o++) if (s = r[o], s !== ".") {
		if (s === "..") a > 1 && a--;
		else break;
	}
	return n.slice(0, a).join("/") + "/" + r.slice(o).join("/");
}
var Y = {
	path: "/",
	name: void 0,
	params: {},
	query: {},
	hash: "",
	fullPath: "/",
	matched: [],
	meta: {},
	redirectedFrom: void 0
};
function X(e) {
	if (!e) {
		if (T) {
			let t = document.querySelector("base");
			e = t && t.getAttribute("href") || "/", e = e.replace(/^\w+:\/\/[^/]+/, "");
		} else e = "/";
	}
	return e[0] !== "/" && e[0] !== "#" && (e = "/" + e), V(e);
}
var Z = /^[^#]+#/;
function me(e, t) {
	return e.replace(Z, "#") + t;
}
function he(e, t) {
	let n = document.documentElement.getBoundingClientRect(), r = e.getBoundingClientRect();
	return {
		behavior: t.behavior,
		left: r.left - n.left - (t.left || 0),
		top: r.top - n.top - (t.top || 0)
	};
}
var ge = () => history.scrollRestoration === "manual" ? {
	left: window.scrollX,
	top: window.scrollY
} : null;
function _e(e) {
	let t;
	if ("el" in e) {
		let n = e.el, r = typeof n == "string" && n.startsWith("#"), i = typeof n == "string" ? r ? document.getElementById(n.slice(1)) : document.querySelector(n) : n;
		if (!i) return;
		t = he(i, e);
	} else t = e;
	"scrollBehavior" in document.documentElement.style ? window.scrollTo(t) : window.scrollTo(t.left == null ? window.scrollX : t.left, t.top == null ? window.scrollY : t.top);
}
function ve(e, t) {
	return (history.state ? history.state.position - t : -1) + e;
}
var ye = /* @__PURE__ */ new Map();
function be(e) {
	ye.set(e, ge());
}
function xe(e) {
	let t = ye.get(e);
	return ye.delete(e), t;
}
function Se(e) {
	return typeof e == "string" || e && typeof e == "object";
}
function Ce(e) {
	return typeof e == "string" || typeof e == "symbol";
}
function we(e) {
	let t = {};
	if (e === "" || e === "?") return t;
	let n = (e[0] === "?" ? e.slice(1) : e).split("&");
	for (let e = 0; e < n.length; ++e) {
		let r = n[e].replace(k, " "), i = r.indexOf("="), a = z(i < 0 ? r : r.slice(0, i)), o = i < 0 ? null : z(r.slice(i + 1));
		if (a in t) {
			let e = t[a];
			h(e) || (e = t[a] = [e]), e.push(o);
		} else t[a] = o;
	}
	return t;
}
function Te(e) {
	let t = "";
	for (let n in e) {
		let r = e[n];
		if (n = L(n), r == null) {
			r !== void 0 && (t += (t.length ? "&" : "") + n);
			continue;
		}
		(h(r) ? r.map((e) => e && I(e)) : [r && I(r)]).forEach((e) => {
			e !== void 0 && (t += (t.length ? "&" : "") + n, e != null && (t += "=" + e));
		});
	}
	return t;
}
function Ee(e) {
	let t = {};
	for (let n in e) {
		let r = e[n];
		r !== void 0 && (t[n] = h(r) ? r.map((e) => e == null ? null : "" + e) : r == null ? r : "" + r);
	}
	return t;
}
function Q() {
	let e = [];
	function t(t) {
		return e.push(t), () => {
			let n = e.indexOf(t);
			n > -1 && e.splice(n, 1);
		};
	}
	function n() {
		e = [];
	}
	return {
		add: t,
		list: () => e.slice(),
		reset: n
	};
}
function De(e, t, n) {
	let r = e.value;
	if (!r) return;
	let a = r, o = () => {
		a[t].delete(n);
	};
	i(o), u(o), l(() => {
		let r = e.value;
		r && (a = r), a[t].add(n);
	}), a[t].add(n);
}
function Oe(e) {
	De(n(y, {}), "leaveGuards", e);
}
function $(e, t, n, r, i, a = (e) => e()) {
	let o = r && (r.enterCallbacks[i] = r.enterCallbacks[i] || []);
	return () => new Promise((s, c) => {
		let l = (e) => {
			e === !1 ? c(C(4, {
				from: n,
				to: t
			})) : e instanceof Error ? c(e) : Se(e) ? c(C(2, {
				from: t,
				to: e
			})) : (o && r.enterCallbacks[i] === o && typeof e == "function" && o.push(e), s());
		}, u = a(() => e.call(r && r.instances[i], t, n, l)), d = Promise.resolve(u);
		e.length < 3 && (d = d.then(l)), d.catch((e) => c(e));
	});
}
function ke(e, t, n, r, i = (e) => e()) {
	let a = [];
	for (let o of e) for (let e in o.components) {
		let s = o.components[e];
		if (t === "beforeRouteEnter" || o.instances[e]) {
			if (g(s)) {
				let c = (s.__vccOpts || s)[t];
				c && a.push($(c, n, r, o, e, i));
			} else {
				let c = s();
				a.push(() => c.then((a) => {
					if (!a) throw Error(`Couldn't resolve component "${e}" at "${o.path}"`);
					let s = ne(a) ? a.default : a;
					o.mods[e] = a, o.components[e] = s;
					let c = (s.__vccOpts || s)[t];
					return c && $(c, n, r, o, e, i)();
				}));
			}
		}
	}
	return a;
}
function Ae(e, t) {
	let n = [], r = [], i = [], a = Math.max(t.matched.length, e.matched.length);
	for (let o = 0; o < a; o++) {
		let a = t.matched[o];
		a && (e.matched.find((e) => W(e, a)) ? r.push(a) : n.push(a));
		let s = e.matched[o];
		s && (t.matched.find((e) => W(e, s)) || i.push(s));
	}
	return [
		n,
		r,
		i
	];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/vue-router@5.3.1+142b590cc79a3597/node_modules/vue-router/dist/vue-router.js
var je = () => location.protocol + "//" + location.host;
function Me(e, t) {
	let { pathname: n, search: r, hash: i } = t, a = e.indexOf("#");
	if (a > -1) {
		let t = i.includes(e.slice(a)) ? e.slice(a).length : 1, n = i.slice(t);
		return n[0] !== "/" && (n = "/" + n), U(n, "");
	}
	return U(n, e) + r + i;
}
function Ne(e, t, n, r) {
	let i = [], a = [], o = null, s = ({ state: a }) => {
		let s = Me(e, location), c = n.value, l = t.value, u = 0;
		if (a) {
			if (n.value = s, t.value = a, o && o === c) {
				o = null;
				return;
			}
			u = l ? a.position - l.position : 0;
		} else r(s);
		i.forEach((e) => {
			e(n.value, c, {
				delta: u,
				type: "pop",
				direction: u ? u > 0 ? "forward" : "back" : ""
			});
		});
	};
	function c() {
		o = n.value;
	}
	function l(e) {
		i.push(e);
		let t = () => {
			let t = i.indexOf(e);
			t > -1 && i.splice(t, 1);
		};
		return a.push(t), t;
	}
	function u() {
		let { history: e } = window;
		e.state && e.replaceState(x({}, e.state, { scroll: ge() }), "");
	}
	function d() {
		for (let e of a) e();
		a = [], window.removeEventListener("popstate", s), window.removeEventListener("pagehide", u);
	}
	return window.addEventListener("popstate", s), window.addEventListener("pagehide", u), {
		pauseListeners: c,
		listen: l,
		destroy: d
	};
}
function Pe(e, t, n, r = !1) {
	return {
		back: e,
		current: t,
		forward: n,
		replaced: r,
		position: window.history.length,
		scroll: null
	};
}
function Fe(e) {
	let { history: t, location: n } = window, r = { value: Me(e, n) }, i = { value: t.state };
	i.value || a(r.value, {
		back: null,
		current: r.value,
		forward: null,
		position: t.length - 1,
		replaced: !0,
		scroll: null
	}, !0);
	function a(r, a, o) {
		let s = e.indexOf("#"), c = s > -1 ? (n.host && document.querySelector("base") ? e : e.slice(s)) + r : je() + e + r;
		try {
			t[o ? "replaceState" : "pushState"](a, "", c), i.value = a;
		} catch (e) {
			console.error(e), n[o ? "replace" : "assign"](c);
		}
	}
	function o(e, n) {
		a(e, x({}, t.state, Pe(i.value.back, e, i.value.forward, !0), n, { position: i.value.position }), !0), r.value = e;
	}
	function s(e, n) {
		let o = x({}, i.value, t.state, {
			forward: e,
			scroll: ge()
		});
		a(o.current, o, !0), a(e, x({}, Pe(r.value, e, null), { position: o.position + 1 }, n), !1), r.value = e;
	}
	return {
		location: r,
		state: i,
		push: s,
		replace: o
	};
}
function Ie(e) {
	e = X(e);
	let t = Fe(e), n = Ne(e, t.state, t.location, t.replace);
	function r(e, t = !0) {
		t || n.pauseListeners(), history.go(e);
	}
	let i = x({
		location: "",
		base: e,
		go: r,
		createHref: me.bind(null, e)
	}, t, n);
	return Object.defineProperty(i, "location", {
		enumerable: !0,
		get: () => t.location.value
	}), Object.defineProperty(i, "state", {
		enumerable: !0,
		get: () => t.state.value
	}), i;
}
function Le(e) {
	return e = location.host ? e || location.pathname + location.search : "", e.includes("#") || (e += "#"), Ie(e);
}
var Re = {
	type: 0,
	value: ""
}, ze = /[a-zA-Z0-9_]/;
function Be(e) {
	if (!e) return [[]];
	if (e === "/") return [[Re]];
	if (!v(e)) throw Error(`Invalid path "${e}"`);
	function t(e) {
		throw Error(`ERR (${n})/"${l}": ${e}`);
	}
	let n = 0, r = n, i = [], a;
	function o() {
		a && i.push(a), a = [];
	}
	let s = 0, c, l = "", u = "";
	function d() {
		l &&= (n === 0 ? a.push({
			type: 0,
			value: l
		}) : n === 1 || n === 2 || n === 3 ? (a.length > 1 && (c === "*" || c === "+") && t(`A repeatable param (${l}) must be alone in its segment. eg: '/:ids+.`), a.push({
			type: 1,
			value: l,
			regexp: u,
			repeatable: c === "*" || c === "+",
			optional: c === "*" || c === "?"
		})) : t("Invalid state to consume buffer"), "");
	}
	function f() {
		l += c;
	}
	for (; s < e.length;) switch (c = e[s++], n) {
		case 0:
			c === "\\" ? (r = n, n = 4) : c === "/" ? (l && d(), o()) : c === ":" ? (d(), n = 1) : f();
			break;
		case 4:
			f(), n = r;
			break;
		case 1:
			c === "(" ? n = 2 : ze.test(c) ? f() : (d(), n = 0, c !== "*" && c !== "?" && c !== "+" && s--);
			break;
		case 2:
			c === ")" ? u[u.length - 1] == "\\" ? u = u.slice(0, -1) + c : n = 3 : u += c;
			break;
		case 3:
			d(), n = 0, c !== "*" && c !== "?" && c !== "+" && s--, u = "";
			break;
		default: t("Unknown state");
	}
	return n === 2 && t(`Unfinished custom RegExp for param "${l}"`), d(), o(), i;
}
var Ve = "[^/]+?", He = {
	sensitive: !1,
	strict: !1,
	start: !0,
	end: !0
}, Ue = /[.+*?^${}()[\]/\\]/g;
function We(e, t) {
	let n = x({}, He, t), r = [], i = n.start ? "^" : "", a = [];
	for (let t of e) {
		let e = t.length ? [] : [90];
		n.strict && !t.length && (i += "/");
		for (let r = 0; r < t.length; r++) {
			let o = t[r], s = 40 + (n.sensitive ? .25 : 0);
			if (o.type === 0) r || (i += "/"), i += o.value.replace(Ue, "\\$&"), s += 40;
			else if (o.type === 1) {
				let { value: e, repeatable: n, optional: c, regexp: l } = o;
				a.push({
					name: e,
					repeatable: n,
					optional: c
				});
				let u = l || Ve;
				if (u !== Ve) {
					s += 10;
					try {
						RegExp(`(${u})`);
					} catch (t) {
						throw Error(`Invalid custom RegExp for param "${e}" (${u}): ` + t.message);
					}
				}
				let d = n ? `((?:${u})(?:/(?:${u}))*)` : `(${u})`;
				r || (d = c && t.length < 2 ? `(?:/${d})` : "/" + d), c && (d += "?"), i += d, s += 20, c && (s += -8), n && (s += -20), u === ".*" && (s += -50);
			}
			e.push(s);
		}
		r.push(e);
	}
	if (n.strict && n.end) {
		let e = r.length - 1;
		r[e][r[e].length - 1] += .7000000000000001;
	}
	n.strict || (i += "/?"), n.end ? i += "$" : n.strict && !i.endsWith("/") && (i += "(?:/|$)");
	let o = new RegExp(i, n.sensitive ? "" : "i");
	function s(e) {
		let t = e.match(o), n = {};
		if (!t) return null;
		for (let e = 1; e < t.length; e++) {
			let r = t[e] || "", i = a[e - 1];
			n[i.name] = r && i.repeatable ? r.split("/") : r;
		}
		return n;
	}
	function c(t) {
		let n = "", r = !1;
		for (let i of e) {
			(!r || !n.endsWith("/")) && (n += "/"), r = !1;
			for (let e of i) if (e.type === 0) n += e.value;
			else if (e.type === 1) {
				let { value: a, repeatable: o, optional: s } = e, c = a in t ? t[a] : "";
				if (h(c) && !o) throw Error(`Provided param "${a}" is an array but it is not repeatable (* or + modifiers)`);
				let l = h(c) ? c.join("/") : c;
				if (!l) {
					if (s) i.length < 2 && (n.endsWith("/") ? n = n.slice(0, -1) : r = !0);
					else throw Error(`Missing required param "${a}"`);
				}
				n += l;
			}
		}
		return n || "/";
	}
	return {
		re: o,
		score: r,
		keys: a,
		parse: s,
		stringify: c
	};
}
function Ge(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length;) {
		let r = t[n] - e[n];
		if (r) return r;
		n++;
	}
	return e.length < t.length ? e.length === 1 && e[0] === 80 ? -1 : 1 : e.length > t.length ? t.length === 1 && t[0] === 80 ? 1 : -1 : 0;
}
function Ke(e, t) {
	let n = 0, r = e.score, i = t.score;
	for (; n < r.length && n < i.length;) {
		let e = Ge(r[n], i[n]);
		if (e) return e;
		n++;
	}
	if (Math.abs(i.length - r.length) === 1) {
		if (qe(r)) return 1;
		if (qe(i)) return -1;
	}
	return i.length - r.length;
}
function qe(e) {
	let t = e[e.length - 1];
	return e.length > 0 && t[t.length - 1] < 0;
}
var Je = {
	strict: !1,
	end: !0,
	sensitive: !1
};
function Ye(e, t, n) {
	let r = We(Be(e.path), n), i = x(r, {
		record: e,
		parent: t,
		children: [],
		alias: []
	});
	return t && !i.record.aliasOf == !t.record.aliasOf && t.children.push(i), i;
}
function Xe(e, t) {
	let n = [], r = /* @__PURE__ */ new Map();
	t = ie(Je, t);
	function i(e) {
		return r.get(e);
	}
	function a(e, n, r) {
		let i = !r, s = Qe(e);
		s.aliasOf = r && r.record;
		let l = ie(t, e), u = [s];
		if ("alias" in e) {
			let t = typeof e.alias == "string" ? [e.alias] : e.alias;
			for (let e of t) u.push(Qe(x({}, s, {
				components: r ? r.record.components : s.components,
				path: e,
				aliasOf: r ? r.record : s
			})));
		}
		let d, f;
		for (let t of u) {
			let { path: u } = t;
			if (n && !v(u)) {
				let e = n.record.path, r = e[e.length - 1] === "/" ? "" : "/";
				t.path = n.record.path + (u && r + u);
			}
			if (d = Ye(t, n, l), r ? r.alias.push(d) : (f ||= d, f !== d && f.alias.push(d), i && e.name && !et(d) && o(e.name)), it(d) && c(d), s.children) {
				let e = s.children;
				for (let t = 0; t < e.length; t++) a(e[t], d, r && r.children[t]);
			}
			r ||= d;
		}
		return f ? () => {
			o(f);
		} : _;
	}
	function o(e) {
		if (Ce(e)) {
			let t = r.get(e);
			t && (r.delete(e), n.splice(n.indexOf(t), 1), t.children.forEach(o), t.alias.forEach(o));
		} else {
			let t = n.indexOf(e);
			t > -1 && (n.splice(t, 1), e.record.name && r.delete(e.record.name), e.children.forEach(o), e.alias.forEach(o));
		}
	}
	function s() {
		return n;
	}
	function c(e) {
		let t = nt(e, n);
		n.splice(t, 0, e), e.record.name && !et(e) && r.set(e.record.name, e);
	}
	function l(e, t) {
		let i, a = {}, o, s;
		if ("name" in e && e.name) {
			if (i = r.get(e.name), !i) throw C(1, { location: e });
			s = i.record.name, a = x(Ze(t.params, i.keys.filter((e) => !e.optional).concat(i.parent ? i.parent.keys.filter((e) => e.optional) : []).map((e) => e.name)), e.params && Ze(e.params, i.keys.map((e) => e.name))), o = i.stringify(a);
		} else if (e.path != null) o = e.path, i = n.find((e) => e.re.test(o)), i && (a = i.parse(o), s = i.record.name, i.keys.forEach((e) => {
			e.optional && !a[e.name] && delete a[e.name];
		}));
		else {
			if (i = t.name ? r.get(t.name) : n.find((e) => e.re.test(t.path)), !i) throw C(1, {
				location: e,
				currentLocation: t
			});
			s = i.record.name, a = x({}, t.params, e.params), o = i.stringify(a);
		}
		let c = [], l = i;
		for (; l;) c.unshift(l.record), l = l.parent;
		return {
			name: s,
			path: o,
			params: a,
			matched: c,
			meta: tt(c)
		};
	}
	e.forEach((e) => a(e));
	function u() {
		n.length = 0, r.clear();
	}
	return {
		addRoute: a,
		resolve: l,
		removeRoute: o,
		clearRoutes: u,
		getRoutes: s,
		getRecordMatcher: i
	};
}
function Ze(e, t) {
	let n = {};
	for (let r of t) r in e && (n[r] = e[r]);
	return n;
}
function Qe(e) {
	let t = {
		path: e.path,
		redirect: e.redirect,
		name: e.name,
		meta: e.meta || {},
		aliasOf: e.aliasOf,
		beforeEnter: e.beforeEnter,
		props: $e(e),
		children: e.children || [],
		instances: {},
		leaveGuards: /* @__PURE__ */ new Set(),
		updateGuards: /* @__PURE__ */ new Set(),
		enterCallbacks: {},
		components: "components" in e ? e.components || null : e.component && { default: e.component }
	};
	return Object.defineProperty(t, "mods", { value: {} }), t;
}
function $e(e) {
	let t = {}, n = e.props || !1;
	if ("component" in e) t.default = n;
	else for (let r in e.components) t[r] = typeof n == "object" ? n[r] : n;
	return t;
}
function et(e) {
	for (; e;) {
		if (e.record.aliasOf) return !0;
		e = e.parent;
	}
	return !1;
}
function tt(e) {
	return e.reduce((e, t) => x(e, t.meta), {});
}
function nt(e, t) {
	let n = 0, r = t.length;
	for (; n !== r;) {
		let i = n + r >> 1;
		Ke(e, t[i]) < 0 ? r = i : n = i + 1;
	}
	let i = rt(e);
	return i && (r = t.lastIndexOf(i, r - 1)), r;
}
function rt(e) {
	let t = e;
	for (; t = t.parent;) if (it(t) && Ke(e, t) === 0) return t;
}
function it({ record: e }) {
	return !!(e.name || e.components && Object.keys(e.components).length || e.redirect);
}
function at(e) {
	let t = n(S), i = n(te), o = a(() => {
		let n = r(e.to);
		return t.resolve(n);
	}), s = a(() => {
		let { matched: e } = o.value, { length: t } = e, n = e[t - 1], r = i.matched;
		if (!n || !r.length) return -1;
		let a = r.findIndex(W.bind(null, n));
		if (a > -1) return a;
		let s = ut(e[t - 2]);
		return t > 1 && ut(n) === s && r[r.length - 1].path !== s ? r.findIndex(W.bind(null, e[t - 2])) : a;
	}), c = a(() => s.value > -1 && lt(i.params, o.value.params)), l = a(() => s.value > -1 && s.value === i.matched.length - 1 && G(i.params, o.value.params));
	function u(n = {}) {
		if (ct(n)) {
			let n = t[r(e.replace) ? "replace" : "push"](r(e.to)).catch(_);
			return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => n), n;
		}
		return Promise.resolve();
	}
	return {
		route: o,
		href: a(() => o.value.href),
		isActive: c,
		isExactActive: l,
		navigate: u
	};
}
function ot(e) {
	return e.length === 1 ? e[0] : e;
}
var st = /* @__PURE__ */ c({
	name: "RouterLink",
	compatConfig: { MODE: 3 },
	props: {
		to: {
			type: [String, Object],
			required: !0
		},
		replace: Boolean,
		activeClass: String,
		exactActiveClass: String,
		custom: Boolean,
		ariaCurrentValue: {
			type: String,
			default: "page"
		},
		viewTransition: Boolean
	},
	useLink: at,
	setup(t, { slots: r }) {
		let i = o(at(t)), { options: s } = n(S), c = a(() => ({
			[dt(t.activeClass, s.linkActiveClass, "router-link-active")]: i.isActive,
			[dt(t.exactActiveClass, s.linkExactActiveClass, "router-link-exact-active")]: i.isExactActive
		}));
		return () => {
			let n = r.default && ot(r.default(i));
			return t.custom ? n : e("a", {
				"aria-current": i.isExactActive ? t.ariaCurrentValue : null,
				href: i.href,
				onClick: i.navigate,
				class: c.value
			}, n);
		};
	}
});
function ct(e) {
	if (!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) && !e.defaultPrevented && (e.button === void 0 || e.button === 0)) {
		if (e.currentTarget && e.currentTarget.getAttribute) {
			let t = e.currentTarget.getAttribute("target");
			if (/\b_blank\b/i.test(t)) return;
		}
		return e.preventDefault && e.preventDefault(), !0;
	}
}
function lt(e, t) {
	for (let n in t) {
		let r = t[n], i = e[n];
		if (h(r)) {
			if (!h(i) || i.length !== r.length || r.some((e, t) => e.valueOf() !== i[t].valueOf())) return !1;
		} else if (r !== i) return !1;
	}
	return !0;
}
function ut(e) {
	return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
var dt = (e, t, n) => e ?? t ?? n, ft = /*#__PURE__*/ c({
	name: "RouterView",
	inheritAttrs: !1,
	props: {
		name: {
			type: String,
			default: "default"
		},
		route: Object
	},
	compatConfig: { MODE: 3 },
	setup(i, { attrs: o, slots: c }) {
		let l = n(b), u = a(() => i.route || l.value), d = n(ee, 0), p = a(() => {
			let e = r(d), { matched: t } = u.value, n;
			for (; (n = t[e]) && !n.components;) e++;
			return e;
		}), m = a(() => u.value.matched[p.value]);
		s(ee, a(() => p.value + 1)), s(y, m), s(b, u);
		let h = f();
		return t(() => [
			h.value,
			m.value,
			i.name
		], ([e, t, n], [r, i, a]) => {
			t && (t.instances[n] = e, i && i !== t && e && e === r && (t.leaveGuards.size || (t.leaveGuards = i.leaveGuards), t.updateGuards.size || (t.updateGuards = i.updateGuards))), e && t && (!i || !W(t, i) || !r) && (t.enterCallbacks[n] || []).forEach((t) => t(e));
		}, { flush: "post" }), () => {
			let t = u.value, n = i.name, r = m.value, a = r && r.components[n];
			if (!a) return pt(c.default, {
				Component: a,
				route: t
			});
			let s = r.props[n], l = s ? s === !0 ? t.params : typeof s == "function" ? s(t) : s : null, d = e(a, x({}, l, o, {
				onVnodeUnmounted: (e) => {
					e.component.isUnmounted && (r.instances[n] = null);
				},
				ref: h
			}));
			return pt(c.default, {
				Component: d,
				route: t
			}) || d;
		};
	}
});
function pt(e, t) {
	if (!e) return null;
	let n = e(t);
	return n.length === 1 ? n[0] : n;
}
var mt = ft;
function ht(e) {
	let t = Xe(e.routes, e), n = e.parseQuery || we, i = e.stringifyQuery || Te, a = e.history, o = Q(), s = Q(), c = Q(), l = p(Y), u = p(0), f = Y;
	T && e.scrollBehavior && "scrollRestoration" in history && (history.scrollRestoration = "manual");
	let ee = re.bind(null, (e) => "" + e), g = re.bind(null, de), v = re.bind(null, z);
	function y(e, n) {
		let r, i;
		Ce(e) ? (r = t.getRecordMatcher(e), i = n) : i = e;
		let a = t.addRoute(i, r);
		return u.value++, () => {
			a(), u.value++;
		};
	}
	function ne(e) {
		let n = t.getRecordMatcher(e);
		n && (t.removeRoute(n), u.value++);
	}
	function ie() {
		t.clearRoutes(), u.value++;
	}
	function ae() {
		return t.getRoutes().map((e) => e.record);
	}
	function oe(e) {
		return !!t.getRecordMatcher(e);
	}
	function E(e, r) {
		if (u.value, typeof e == "string") {
			r ||= e.startsWith("/") ? Y : l.value;
			let i = H(n, e, r.path), o = t.resolve({ path: i.path }, r), s = a.createHref(i.fullPath);
			return x(i, o, {
				params: v(o.params),
				redirectedFrom: void 0,
				href: s
			});
		}
		r = x({}, r || (e.path != null && e.path.startsWith("/") && !("name" in e && e.name) ? Y : l.value));
		let o;
		if (e.path != null) o = x({}, e, { path: H(n, e.path, r.path).path });
		else {
			let t = x({}, e.params);
			for (let e in t) t[e] ?? delete t[e];
			o = x({}, e, { params: g(t) }), r.params = g(r.params);
		}
		let s = t.resolve(o, r), c = e.hash || "";
		s.params = ee(v(s.params));
		let d = fe(i, x({}, e, {
			hash: ue(c),
			path: s.path
		})), f = a.createHref(d);
		return x({
			fullPath: d,
			hash: c,
			query: i === Te ? Ee(e.query) : e.query || {}
		}, s, {
			redirectedFrom: void 0,
			href: f
		});
	}
	function D(e) {
		return typeof e == "string" ? H(n, e, l.value.path) : x({}, e);
	}
	function O(e, t) {
		if (f !== e) return C(8, {
			from: t,
			to: e
		});
	}
	function k(e) {
		return j(e);
	}
	function se(e) {
		return k(x(D(e), { replace: !0 }));
	}
	function A(e, t) {
		let n = e.matched[e.matched.length - 1];
		if (n && n.redirect) {
			let { redirect: r } = n, i = typeof r == "function" ? r(e, t) : r;
			return typeof i == "string" && (i = i.includes("?") || i.includes("#") ? i = D(i) : { path: i }, i.params = {}), x({
				query: e.query,
				hash: e.hash,
				params: i.path == null ? e.params : {}
			}, i);
		}
	}
	function j(e, t) {
		let n = f = E(e), r = l.value, a = e.state, o = e.force, s = e.replace === !0, c = A(n, r);
		if (c) return j(x(D(c), {
			state: typeof c == "object" ? x({}, a, c.state) : a,
			force: o,
			replace: s
		}), t || n);
		let u = n;
		u.redirectedFrom = t;
		let d;
		return !o && pe(i, r, n) && (d = C(16, {
			to: u,
			from: r
		}), G(r, r, !0, !1)), (d ? Promise.resolve(d) : N(u, r)).catch((e) => w(e) ? w(e, 2) ? e : W(e) : V(e, u, r)).then((e) => {
			if (e) {
				if (w(e, 2)) return j(x({ replace: s }, D(e.to), {
					state: typeof e.to == "object" ? x({}, a, e.to.state) : a,
					force: o
				}), t || u);
			} else e = le(u, r, !0, s, a);
			return P(u, r, e), e;
		});
	}
	function ce(e, t) {
		let n = O(e, t);
		return n ? Promise.reject(n) : Promise.resolve();
	}
	function M(e) {
		let t = J.values().next().value;
		return t && typeof t.runWithContext == "function" ? t.runWithContext(e) : e();
	}
	function N(e, t) {
		let n, [r, i, a] = Ae(e, t);
		n = ke(r.reverse(), "beforeRouteLeave", e, t);
		for (let i of r) i.leaveGuards.forEach((r) => {
			n.push($(r, e, t));
		});
		let c = ce.bind(null, e, t);
		return n.push(c), Z(n).then(() => {
			n = [];
			for (let r of o.list()) n.push($(r, e, t));
			return n.push(c), Z(n);
		}).then(() => {
			n = ke(i, "beforeRouteUpdate", e, t);
			for (let r of i) r.updateGuards.forEach((r) => {
				n.push($(r, e, t));
			});
			return n.push(c), Z(n);
		}).then(() => {
			n = [];
			for (let r of a) if (r.beforeEnter) {
				if (h(r.beforeEnter)) for (let i of r.beforeEnter) n.push($(i, e, t));
				else n.push($(r.beforeEnter, e, t));
			}
			return n.push(c), Z(n);
		}).then(() => (e.matched.forEach((e) => e.enterCallbacks = {}), n = ke(a, "beforeRouteEnter", e, t, M), n.push(c), Z(n))).then(() => {
			n = [];
			for (let r of s.list()) n.push($(r, e, t));
			return n.push(c), Z(n);
		}).catch((e) => w(e, 8) ? e : Promise.reject(e));
	}
	function P(e, t, n) {
		c.list().forEach((r) => M(() => r(e, t, n)));
	}
	function le(e, t, n, r, i) {
		let o = O(e, t);
		if (o) return o;
		let s = t === Y, c = T ? history.state : {};
		n && (r || s ? a.replace(e.fullPath, x({ scroll: s && c && c.scroll }, i)) : a.push(e.fullPath, i)), l.value = e, G(e, t, n, s), W();
	}
	let F;
	function I() {
		F ||= a.listen((e, t, n) => {
			if (!X.listening) return;
			let r = E(e), i = A(r, X.currentRoute.value);
			if (i) {
				j(x(i, {
					replace: !0,
					force: !0
				}), r).catch(_);
				return;
			}
			f = r;
			let o = l.value;
			T && n.delta && be(ve(o.fullPath, n.delta)), N(r, o).catch((e) => w(e, 12) ? e : w(e, 2) ? (j(x(D(e.to), { force: !0 }), r).then((e) => {
				w(e, 20) && !n.delta && n.type === "pop" && a.go(-1, !1);
			}).catch(_), Promise.reject()) : (n.delta && a.go(-n.delta, !1), V(e, r, o))).then((e) => {
				e ||= le(r, o, !1), e && (n.delta && !w(e, 8) ? a.go(-n.delta, !1) : n.type === "pop" && w(e, 20) && a.go(-1, !1)), P(r, o, e);
			}).catch(_);
		});
	}
	let L = Q(), R = Q(), B;
	function V(e, t, n) {
		W(e);
		let r = R.list();
		return r.length ? r.forEach((r) => r(e, t, n)) : console.error(e), Promise.reject(e);
	}
	function U() {
		return B && l.value !== Y ? Promise.resolve() : new Promise((e, t) => {
			L.add([e, t]);
		});
	}
	function W(e) {
		return B || (B = !e, I(), L.list().forEach(([t, n]) => e ? n(e) : t()), L.reset()), e;
	}
	function G(t, n, r, i) {
		let { scrollBehavior: a } = e;
		if (!T || !a) return Promise.resolve();
		let o = !r && xe(ve(t.fullPath, 0)) || (i || !r) && history.state && history.state.scroll || null;
		return d().then(() => a(t, n, o)).then((e) => t === l.value && e && _e(e)).catch((e) => t === l.value && V(e, t, n));
	}
	let K = (e) => a.go(e), q, J = /* @__PURE__ */ new Set(), X = {
		currentRoute: l,
		listening: !0,
		addRoute: y,
		removeRoute: ne,
		clearRoutes: ie,
		hasRoute: oe,
		getRoutes: ae,
		resolve: E,
		options: e,
		push: k,
		replace: se,
		go: K,
		back: () => K(-1),
		forward: () => K(1),
		beforeEach: o.add,
		beforeResolve: s.add,
		afterEach: c.add,
		onError: R.add,
		isReady: U,
		install(e) {
			e.component("RouterLink", st), e.component("RouterView", mt), e.config.globalProperties.$router = X, Object.defineProperty(e.config.globalProperties, "$route", {
				enumerable: !0,
				get: () => r(l)
			}), T && !q && l.value === Y && (q = !0, k(a.location).catch((e) => {}));
			let t = {};
			for (let e in Y) Object.defineProperty(t, e, {
				get: () => l.value[e],
				enumerable: !0
			});
			e.provide(S, X), e.provide(te, m(t)), e.provide(b, l);
			let n = e.unmount;
			J.add(e), e.unmount = function() {
				J.delete(e), J.size < 1 && (f = Y, F && F(), F = null, l.value = Y, q = !1, B = !1), n();
			};
		}
	};
	function Z(e) {
		return e.reduce((e, t) => e.then(() => M(t)), Promise.resolve());
	}
	return X;
}
//#endregion
export { Oe as a, Le as i, mt as n, ht as r, st as t };

import { Cn as e, H as t, Ht as n, J as r, L as i, On as a, Tn as o, an as s, cn as c, fn as l, g as u, gn as d, in as f, ln as ee, pn as p, tt as te, un as m, vn as h, wn as g } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { i as _ } from "./vue-3IWJ3Axe.js";
import { Q as v } from "./settings-Ci12Jcpo.js";
import "./appearance-Bl1pg8Gq.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/nostics@1.2.0/node_modules/nostics/dist/index.mjs
function y(e) {
	let t = `[${e.name}] ${e.message}`, n = [];
	return e.fix && n.push(`fix: ${e.fix}`), e.sources?.length && n.push(`sources: ${e.sources.join(", ")}`), e.docs && n.push(`see: ${e.docs}`), n.length === 0 ? t : [t, ...n.map((e, t) => `${t < n.length - 1 ? "├▶" : "╰▶"} ${e}`)].join("\n");
}
function b(e, ...t) {
	return typeof e == "function" ? e(...t) : e;
}
/* @__NO_SIDE_EFFECTS__ */
function x({ method: e = "warn", formatter: t = y } = {}) {
	return (n, { method: r = e } = {}) => {
		console[r](t(n));
	};
}
var S = Error.captureStackTrace, C = class e extends Error {
	name;
	code;
	docs;
	fix;
	sources;
	get why() {
		return this.message;
	}
	constructor(t, n = e) {
		super(t.why, { cause: t.cause }), this.code = this.name = t.code, this.fix = t.fix, this.docs = t.docs, this.sources = t.sources, S?.(this, n);
	}
	toJSON() {
		return {
			name: this.name,
			why: this.why,
			fix: this.fix,
			docs: this.docs,
			sources: this.sources,
			cause: this.cause,
			stack: this.stack
		};
	}
};
function w(e, t) {
	return typeof e == "string" ? `${e}/${t.toLowerCase()}` : e?.(t);
}
/* @__NO_SIDE_EFFECTS__ */
function T(e) {
	let t = e.reporters ?? [], n = {}, { docsBase: r } = e;
	for (let i of Object.keys(e.codes)) {
		let a = e.codes[i], o = a.docs === !1 ? void 0 : a.docs || w(r, i), s = (e = {}, n = {}) => {
			let r = new C({
				code: i,
				why: b(a.why, e),
				fix: b(a.fix, e),
				docs: o,
				cause: e.cause,
				sources: e.sources
			}, s);
			for (let e of t) e(r, n);
			return r;
		};
		n[i] = s;
	}
	return n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@vue+devtools-shared@8.2.1/node_modules/@vue/devtools-shared/dist/index.js
var E = Object.create, D = Object.defineProperty, O = Object.getOwnPropertyDescriptor, k = Object.getOwnPropertyNames, ne = Object.getPrototypeOf, re = Object.prototype.hasOwnProperty, A = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports), j = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (var i = k(t), a = 0, o = i.length, s; a < o; a++) s = i[a], !re.call(e, s) && s !== n && D(e, s, {
		get: ((e) => t[e]).bind(null, s),
		enumerable: !(r = O(t, s)) || r.enumerable
	});
	return e;
}, ie = (e, t, n) => (n = e == null ? {} : E(ne(e)), j(t || !e || !e.__esModule ? D(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), ae = typeof navigator < "u", M = typeof window < "u" ? window : typeof globalThis < "u" ? globalThis : typeof global < "u" ? global : {};
M.chrome !== void 0 && M.chrome.devtools, ae && (M.self, M.top), typeof navigator < "u" && navigator.userAgent?.toLowerCase().includes("electron"), typeof window < "u" && window.__NUXT__;
var oe = /* @__PURE__ */ ie((/* @__PURE__ */ A(((e, t) => {
	t.exports = r;
	function n(e) {
		return e instanceof Buffer ? Buffer.from(e) : new e.constructor(e.buffer.slice(), e.byteOffset, e.length);
	}
	function r(e) {
		if (e ||= {}, e.circles) return i(e);
		let t = /* @__PURE__ */ new Map();
		if (t.set(Date, (e) => new Date(e)), t.set(Map, (e, t) => new Map(a(Array.from(e), t))), t.set(Set, (e, t) => new Set(a(Array.from(e), t))), e.constructorHandlers) for (let n of e.constructorHandlers) t.set(n[0], n[1]);
		let r = null;
		return e.proto ? s : o;
		function a(e, i) {
			let a = Object.keys(e), o = Array(a.length);
			for (let s = 0; s < a.length; s++) {
				let c = a[s], l = e[c];
				o[c] = typeof l != "object" || !l ? l : l.constructor !== Object && (r = t.get(l.constructor)) ? r(l, i) : ArrayBuffer.isView(l) ? n(l) : i(l);
			}
			return o;
		}
		function o(e) {
			if (typeof e != "object" || !e) return e;
			if (Array.isArray(e)) return a(e, o);
			if (e.constructor !== Object && (r = t.get(e.constructor))) return r(e, o);
			let i = {};
			for (let a in e) {
				if (Object.hasOwnProperty.call(e, a) === !1) continue;
				let s = e[a];
				i[a] = typeof s != "object" || !s ? s : s.constructor !== Object && (r = t.get(s.constructor)) ? r(s, o) : ArrayBuffer.isView(s) ? n(s) : o(s);
			}
			return i;
		}
		function s(e) {
			if (typeof e != "object" || !e) return e;
			if (Array.isArray(e)) return a(e, s);
			if (e.constructor !== Object && (r = t.get(e.constructor))) return r(e, s);
			let i = {};
			for (let a in e) {
				let o = e[a];
				i[a] = typeof o != "object" || !o ? o : o.constructor !== Object && (r = t.get(o.constructor)) ? r(o, s) : ArrayBuffer.isView(o) ? n(o) : s(o);
			}
			return i;
		}
	}
	function i(e) {
		let t = [], r = [], i = /* @__PURE__ */ new Map();
		if (i.set(Date, (e) => new Date(e)), i.set(Map, (e, t) => new Map(o(Array.from(e), t))), i.set(Set, (e, t) => new Set(o(Array.from(e), t))), e.constructorHandlers) for (let t of e.constructorHandlers) i.set(t[0], t[1]);
		let a = null;
		return e.proto ? c : s;
		function o(e, o) {
			let s = Object.keys(e), c = Array(s.length);
			for (let l = 0; l < s.length; l++) {
				let u = s[l], d = e[u];
				if (typeof d != "object" || !d) c[u] = d;
				else if (d.constructor !== Object && (a = i.get(d.constructor))) c[u] = a(d, o);
				else if (ArrayBuffer.isView(d)) c[u] = n(d);
				else {
					let e = t.indexOf(d);
					c[u] = e === -1 ? o(d) : r[e];
				}
			}
			return c;
		}
		function s(e) {
			if (typeof e != "object" || !e) return e;
			if (Array.isArray(e)) return o(e, s);
			if (e.constructor !== Object && (a = i.get(e.constructor))) return a(e, s);
			let c = {};
			t.push(e), r.push(c);
			for (let o in e) {
				if (Object.hasOwnProperty.call(e, o) === !1) continue;
				let l = e[o];
				if (typeof l != "object" || !l) c[o] = l;
				else if (l.constructor !== Object && (a = i.get(l.constructor))) c[o] = a(l, s);
				else if (ArrayBuffer.isView(l)) c[o] = n(l);
				else {
					let e = t.indexOf(l);
					c[o] = e === -1 ? s(l) : r[e];
				}
			}
			return t.pop(), r.pop(), c;
		}
		function c(e) {
			if (typeof e != "object" || !e) return e;
			if (Array.isArray(e)) return o(e, c);
			if (e.constructor !== Object && (a = i.get(e.constructor))) return a(e, c);
			let s = {};
			t.push(e), r.push(s);
			for (let o in e) {
				let l = e[o];
				if (typeof l != "object" || !l) s[o] = l;
				else if (l.constructor !== Object && (a = i.get(l.constructor))) s[o] = a(l, c);
				else if (ArrayBuffer.isView(l)) s[o] = n(l);
				else {
					let e = t.indexOf(l);
					s[o] = e === -1 ? c(l) : r[e];
				}
			}
			return t.pop(), r.pop(), s;
		}
	}
})))(), 1), se = /(?:^|[-_/])(\w)/g;
function ce(e, t) {
	return t ? t.toUpperCase() : "";
}
function le(e) {
	return e && `${e}`.replace(se, ce);
}
function ue(e, t) {
	let n = e.replace(/^[a-z]:/i, "").replace(/\\/g, "/");
	n.endsWith(`index${t}`) && (n = n.replace(`/index${t}`, t));
	let r = n.lastIndexOf("/"), i = n.substring(r + 1);
	if (t) {
		let e = i.lastIndexOf(t);
		return i.substring(0, e);
	}
	return "";
}
var de = (0, oe.default)({ circles: !0 }), fe = { trailing: !0 };
function pe(e, t = 25, n = {}) {
	if (n = {
		...fe,
		...n
	}, !Number.isFinite(t)) throw TypeError("Expected `wait` to be a finite number");
	let r, i, a = [], o, s, c = (t, r) => (o = me(e, t, r), o.finally(() => {
		if (o = null, n.trailing && s && !i) {
			let e = c(t, s);
			return s = null, e;
		}
	}), o), l = function(...e) {
		return n.trailing && (s = e), o || new Promise((o) => {
			let l = !i && n.leading;
			clearTimeout(i), i = setTimeout(() => {
				i = null;
				let t = n.leading ? r : c(this, e);
				s = null;
				for (let e of a) e(t);
				a = [];
			}, t), l ? (r = c(this, e), o(r)) : a.push(o);
		});
	}, u = (e) => {
		e && (clearTimeout(e), i = null);
	};
	return l.isPending = () => !!i, l.cancel = () => {
		u(i), a = [], s = null;
	}, l.flush = () => {
		if (u(i), !s || o) return;
		let e = s;
		return s = null, c(this, e);
	}, l;
}
async function me(e, t, n) {
	return await e.apply(t, n);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hookable@5.5.3/node_modules/hookable/dist/index.mjs
function he(e, t = {}, n) {
	for (let r in e) {
		let i = e[r], a = n ? `${n}:${r}` : r;
		typeof i == "object" && i ? he(i, t, a) : typeof i == "function" && (t[a] = i);
	}
	return t;
}
var ge = { run: (e) => e() }, _e = console.createTask === void 0 ? () => ge : console.createTask;
function ve(e, t) {
	let n = _e(t.shift());
	return e.reduce((e, r) => e.then(() => n.run(() => r(...t))), Promise.resolve());
}
function ye(e, t) {
	let n = _e(t.shift());
	return Promise.all(e.map((e) => n.run(() => e(...t))));
}
function be(e, t) {
	for (let n of [...e]) n(t);
}
var xe = class {
	constructor() {
		this._hooks = {}, this._before = void 0, this._after = void 0, this._deprecatedMessages = void 0, this._deprecatedHooks = {}, this.hook = this.hook.bind(this), this.callHook = this.callHook.bind(this), this.callHookWith = this.callHookWith.bind(this);
	}
	hook(e, t, n = {}) {
		if (!e || typeof t != "function") return () => {};
		let r = e, i;
		for (; this._deprecatedHooks[e];) i = this._deprecatedHooks[e], e = i.to;
		if (i && !n.allowDeprecated) {
			let e = i.message;
			e ||= `${r} hook has been deprecated` + (i.to ? `, please use ${i.to}` : ""), this._deprecatedMessages ||= /* @__PURE__ */ new Set(), this._deprecatedMessages.has(e) || (console.warn(e), this._deprecatedMessages.add(e));
		}
		if (!t.name) try {
			Object.defineProperty(t, "name", {
				get: () => "_" + e.replace(/\W+/g, "_") + "_hook_cb",
				configurable: !0
			});
		} catch {}
		return this._hooks[e] = this._hooks[e] || [], this._hooks[e].push(t), () => {
			t &&= (this.removeHook(e, t), void 0);
		};
	}
	hookOnce(e, t) {
		let n, r = (...e) => (typeof n == "function" && n(), n = void 0, r = void 0, t(...e));
		return n = this.hook(e, r), n;
	}
	removeHook(e, t) {
		if (this._hooks[e]) {
			let n = this._hooks[e].indexOf(t);
			n !== -1 && this._hooks[e].splice(n, 1), this._hooks[e].length === 0 && delete this._hooks[e];
		}
	}
	deprecateHook(e, t) {
		this._deprecatedHooks[e] = typeof t == "string" ? { to: t } : t;
		let n = this._hooks[e] || [];
		delete this._hooks[e];
		for (let t of n) this.hook(e, t);
	}
	deprecateHooks(e) {
		Object.assign(this._deprecatedHooks, e);
		for (let t in e) this.deprecateHook(t, e[t]);
	}
	addHooks(e) {
		let t = he(e), n = Object.keys(t).map((e) => this.hook(e, t[e]));
		return () => {
			for (let e of n.splice(0, n.length)) e();
		};
	}
	removeHooks(e) {
		let t = he(e);
		for (let e in t) this.removeHook(e, t[e]);
	}
	removeAllHooks() {
		for (let e in this._hooks) delete this._hooks[e];
	}
	callHook(e, ...t) {
		return t.unshift(e), this.callHookWith(ve, e, ...t);
	}
	callHookParallel(e, ...t) {
		return t.unshift(e), this.callHookWith(ye, e, ...t);
	}
	callHookWith(e, t, ...n) {
		let r = this._before || this._after ? {
			name: t,
			args: n,
			context: {}
		} : void 0;
		this._before && be(this._before, r);
		let i = e(t in this._hooks ? [...this._hooks[t]] : [], n);
		return i instanceof Promise ? i.finally(() => {
			this._after && r && be(this._after, r);
		}) : (this._after && r && be(this._after, r), i);
	}
	beforeEach(e) {
		return this._before = this._before || [], this._before.push(e), () => {
			if (this._before !== void 0) {
				let t = this._before.indexOf(e);
				t !== -1 && this._before.splice(t, 1);
			}
		};
	}
	afterEach(e) {
		return this._after = this._after || [], this._after.push(e), () => {
			if (this._after !== void 0) {
				let t = this._after.indexOf(e);
				t !== -1 && this._after.splice(t, 1);
			}
		};
	}
};
function Se() {
	return new xe();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@vue+devtools-kit@8.2.1/node_modules/@vue/devtools-kit/dist/index.js
var Ce = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports);
function we(e) {
	if (typeof e == "function") return e.displayName || e.name || e.__VUE_DEVTOOLS_COMPONENT_GUSSED_NAME__ || "";
	let t = e.name || e._componentTag || e.__VUE_DEVTOOLS_COMPONENT_GUSSED_NAME__ || e.__name;
	return t === "index" && e.__file?.endsWith("index.vue") ? "" : t;
}
function Te(e) {
	let t = e.__file;
	if (t) return le(ue(t, ".vue"));
}
function Ee(e, t) {
	return e.type.__VUE_DEVTOOLS_COMPONENT_GUSSED_NAME__ = t, t;
}
function De(e) {
	if (e.__VUE_DEVTOOLS_NEXT_APP_RECORD__) return e.__VUE_DEVTOOLS_NEXT_APP_RECORD__;
	if (e.root) return e.appContext.app.__VUE_DEVTOOLS_NEXT_APP_RECORD__;
}
function Oe(e) {
	let t = e.subTree?.type, n = De(e);
	return n ? n?.types?.Fragment === t : !1;
}
function ke(e) {
	let t = we(e?.type || {});
	if (t) return t;
	if (e?.root === e) return "Root";
	for (let t in e.parent?.type?.components) if (e.parent.type.components[t] === e?.type) return Ee(e, t);
	for (let t in e.appContext?.components) if (e.appContext.components[t] === e?.type) return Ee(e, t);
	return Te(e?.type || {}) || "Anonymous Component";
}
function Ae(e) {
	return `${e?.appContext?.app?.__VUE_DEVTOOLS_NEXT_APP_RECORD_ID__ ?? 0}:${e === e?.root ? "root" : e.uid}`;
}
function je(e, t) {
	return t ||= `${e.id}:root`, e.instanceMap.get(t) || e.instanceMap.get(":root");
}
function Me() {
	let e = {
		top: 0,
		bottom: 0,
		left: 0,
		right: 0,
		get width() {
			return e.right - e.left;
		},
		get height() {
			return e.bottom - e.top;
		}
	};
	return e;
}
var Ne;
function Pe(e) {
	return Ne ||= document.createRange(), Ne.selectNode(e), Ne.getBoundingClientRect();
}
function Fe(e) {
	let t = Me();
	if (!e.children) return t;
	for (let n = 0, r = e.children.length; n < r; n++) {
		let r = e.children[n], i;
		if (r.component) i = N(r.component);
		else if (r.el) {
			let e = r.el;
			e.nodeType === 1 || e.getBoundingClientRect ? i = e.getBoundingClientRect() : e.nodeType === 3 && e.data.trim() && (i = Pe(e));
		}
		i && Ie(t, i);
	}
	return t;
}
function Ie(e, t) {
	return (!e.top || t.top < e.top) && (e.top = t.top), (!e.bottom || t.bottom > e.bottom) && (e.bottom = t.bottom), (!e.left || t.left < e.left) && (e.left = t.left), (!e.right || t.right > e.right) && (e.right = t.right), e;
}
var Le = {
	top: 0,
	left: 0,
	right: 0,
	bottom: 0,
	width: 0,
	height: 0
};
function N(e) {
	let t = e.subTree.el;
	return typeof window > "u" ? Le : Oe(e) ? Fe(e.subTree) : t?.nodeType === 1 ? t?.getBoundingClientRect() : e.subTree.component ? N(e.subTree.component) : Le;
}
function Re(e) {
	return Oe(e) ? ze(e.subTree) : e.subTree ? [e.subTree.el] : [];
}
function ze(e) {
	if (!e.children) return [];
	let t = [];
	return e.children.forEach((e) => {
		e.component ? t.push(...Re(e.component)) : e?.el && t.push(e.el);
	}), t;
}
var Be = "__vue-devtools-component-inspector__", Ve = "__vue-devtools-component-inspector__card__", He = "__vue-devtools-component-inspector__name__", Ue = "__vue-devtools-component-inspector__indicator__", We = {
	display: "block",
	zIndex: 2147483640,
	position: "fixed",
	backgroundColor: "#42b88325",
	border: "1px solid #42b88350",
	borderRadius: "5px",
	transition: "all 0.1s ease-in",
	pointerEvents: "none"
}, Ge = {
	fontFamily: "Arial, Helvetica, sans-serif",
	padding: "5px 8px",
	borderRadius: "4px",
	textAlign: "left",
	position: "absolute",
	left: 0,
	color: "#e9e9e9",
	fontSize: "14px",
	fontWeight: 600,
	lineHeight: "24px",
	backgroundColor: "#42b883",
	boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)"
}, Ke = {
	display: "inline-block",
	fontWeight: 400,
	fontStyle: "normal",
	fontSize: "12px",
	opacity: .7
};
function qe() {
	return document.getElementById(Be);
}
function Je() {
	return document.getElementById(Ve);
}
function Ye() {
	return document.getElementById(Ue);
}
function Xe() {
	return document.getElementById(He);
}
function Ze(e) {
	return {
		left: `${Math.round(e.left * 100) / 100}px`,
		top: `${Math.round(e.top * 100) / 100}px`,
		width: `${Math.round(e.width * 100) / 100}px`,
		height: `${Math.round(e.height * 100) / 100}px`
	};
}
function Qe(e) {
	let t = document.createElement("div");
	t.id = e.elementId ?? Be, Object.assign(t.style, {
		...We,
		...Ze(e.bounds),
		...e.style
	});
	let n = document.createElement("span");
	n.id = Ve, Object.assign(n.style, {
		...Ge,
		top: e.bounds.top < 35 ? 0 : "-35px"
	});
	let r = document.createElement("span");
	r.id = He, r.innerHTML = `&lt;${e.name}&gt;&nbsp;&nbsp;`;
	let i = document.createElement("i");
	return i.id = Ue, i.innerHTML = `${Math.round(e.bounds.width * 100) / 100} x ${Math.round(e.bounds.height * 100) / 100}`, Object.assign(i.style, Ke), n.appendChild(r), n.appendChild(i), t.appendChild(n), document.body.appendChild(t), t;
}
function $e(e) {
	let t = qe(), n = Je(), r = Xe(), i = Ye();
	t && (Object.assign(t.style, {
		...We,
		...Ze(e.bounds)
	}), Object.assign(n.style, { top: e.bounds.top < 35 ? 0 : "-35px" }), r.innerHTML = `&lt;${e.name}&gt;&nbsp;&nbsp;`, i.innerHTML = `${Math.round(e.bounds.width * 100) / 100} x ${Math.round(e.bounds.height * 100) / 100}`);
}
function et(e) {
	let t = N(e);
	if (!t.width && !t.height) return;
	let n = ke(e);
	qe() ? $e({
		bounds: t,
		name: n
	}) : Qe({
		bounds: t,
		name: n
	});
}
function tt() {
	let e = qe();
	e && (e.style.display = "none");
}
var nt = null;
function rt(e) {
	let t = e.target;
	if (t) {
		let e = t.__vueParentComponent;
		if (e && (nt = e, e.vnode.el)) {
			let t = N(e), n = ke(e);
			qe() ? $e({
				bounds: t,
				name: n
			}) : Qe({
				bounds: t,
				name: n
			});
		}
	}
}
function it(e, t) {
	e.preventDefault(), e.stopPropagation(), nt && t(Ae(nt));
}
var at = null;
function ot() {
	tt(), window.removeEventListener("mouseover", rt), window.removeEventListener("click", at, !0), at = null;
}
function st() {
	return window.addEventListener("mouseover", rt), new Promise((e) => {
		function t(n) {
			n.preventDefault(), n.stopPropagation(), it(n, (n) => {
				window.removeEventListener("click", t, !0), at = null, window.removeEventListener("mouseover", rt);
				let r = qe();
				r && (r.style.display = "none"), e(JSON.stringify({ id: n }));
			});
		}
		at = t, window.addEventListener("click", t, !0);
	});
}
function ct(e) {
	let t = je(L.value, e.id);
	if (t) {
		let [n] = Re(t);
		if (typeof n.scrollIntoView == "function") n.scrollIntoView({ behavior: "smooth" });
		else {
			let e = N(t), n = document.createElement("div"), r = {
				...Ze(e),
				position: "absolute"
			};
			Object.assign(n.style, r), document.body.appendChild(n), n.scrollIntoView({ behavior: "smooth" }), setTimeout(() => {
				document.body.removeChild(n);
			}, 2e3);
		}
		setTimeout(() => {
			let n = N(t);
			if (n.width || n.height) {
				let r = ke(t), i = qe();
				i ? $e({
					...e,
					name: r,
					bounds: n
				}) : Qe({
					...e,
					name: r,
					bounds: n
				}), setTimeout(() => {
					i && (i.style.display = "none");
				}, 1500);
			}
		}, 1200);
	}
}
M.__VUE_DEVTOOLS_COMPONENT_INSPECTOR_ENABLED__ ??= !0;
function lt(e) {
	let t = 0, n = setInterval(() => {
		M.__VUE_INSPECTOR__ && (clearInterval(n), t += 30, e()), t >= 5e3 && clearInterval(n);
	}, 30);
}
function ut() {
	let e = M.__VUE_INSPECTOR__, t = e.openInEditor;
	e.openInEditor = async (...n) => {
		e.disable(), t(...n);
	};
}
function dt() {
	return new Promise((e) => {
		function t() {
			ut(), e(M.__VUE_INSPECTOR__);
		}
		M.__VUE_INSPECTOR__ ? t() : lt(() => {
			t();
		});
	});
}
var ft = /* @__PURE__ */ function(e) {
	return e.SKIP = "__v_skip", e.IS_REACTIVE = "__v_isReactive", e.IS_READONLY = "__v_isReadonly", e.IS_SHALLOW = "__v_isShallow", e.RAW = "__v_raw", e;
}({});
function pt(e) {
	return !!(e && e[ft.IS_READONLY]);
}
function mt(e) {
	return pt(e) ? mt(e[ft.RAW]) : !!(e && e[ft.IS_REACTIVE]);
}
function ht(e) {
	return !!(e && e.__v_isRef === !0);
}
function gt(e) {
	let t = e && e[ft.RAW];
	return t ? gt(t) : e;
}
var _t = class {
	constructor() {
		this.refEditor = new vt();
	}
	set(e, t, n, r) {
		let i = Array.isArray(t) ? t : t.split(".");
		for (; i.length > 1;) {
			let t = i.shift();
			e = e instanceof Map ? e.get(t) : e instanceof Set ? Array.from(e.values())[t] : e[t], this.refEditor.isRef(e) && (e = this.refEditor.get(e));
		}
		let a = i[0], o = this.refEditor.get(e)[a];
		r ? r(e, a, n) : this.refEditor.isRef(o) ? this.refEditor.set(o, n) : e[a] = n;
	}
	get(e, t) {
		let n = Array.isArray(t) ? t : t.split(".");
		for (let t = 0; t < n.length; t++) if (e = e instanceof Map ? e.get(n[t]) : e[n[t]], this.refEditor.isRef(e) && (e = this.refEditor.get(e)), !e) return;
		return e;
	}
	has(e, t, n = !1) {
		if (e === void 0) return !1;
		let r = Array.isArray(t) ? t.slice() : t.split("."), i = n ? 2 : 1;
		for (; e && r.length > i;) {
			let t = r.shift();
			e = e[t], this.refEditor.isRef(e) && (e = this.refEditor.get(e));
		}
		return e != null && Object.prototype.hasOwnProperty.call(e, r[0]);
	}
	createDefaultSetCallback(e) {
		return (t, n, r) => {
			if ((e.remove || e.newKey) && (Array.isArray(t) ? t.splice(n, 1) : gt(t) instanceof Map ? t.delete(n) : gt(t) instanceof Set ? t.delete(Array.from(t.values())[n]) : Reflect.deleteProperty(t, n)), !e.remove) {
				let i = t[e.newKey || n];
				this.refEditor.isRef(i) ? this.refEditor.set(i, r) : gt(t) instanceof Map ? t.set(e.newKey || n, r) : gt(t) instanceof Set ? t.add(r) : t[e.newKey || n] = r;
			}
		};
	}
}, vt = class {
	set(e, t) {
		if (ht(e)) e.value = t;
		else {
			if (e instanceof Set && Array.isArray(t)) {
				e.clear(), t.forEach((t) => e.add(t));
				return;
			}
			let n = Object.keys(t);
			if (e instanceof Map) {
				let r = new Set(e.keys());
				n.forEach((n) => {
					e.set(n, Reflect.get(t, n)), r.delete(n);
				}), r.forEach((t) => e.delete(t));
				return;
			}
			let r = new Set(Object.keys(e));
			n.forEach((n) => {
				Reflect.set(e, n, Reflect.get(t, n)), r.delete(n);
			}), r.forEach((t) => Reflect.deleteProperty(e, t));
		}
	}
	get(e) {
		return ht(e) ? e.value : e;
	}
	isRef(e) {
		return ht(e) || mt(e);
	}
};
new _t();
var yt = "__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS_STATE__";
function bt() {
	if (typeof window > "u" || !ae || typeof localStorage > "u" || localStorage === null) return {
		recordingState: !1,
		mouseEventEnabled: !1,
		keyboardEventEnabled: !1,
		componentEventEnabled: !1,
		performanceEventEnabled: !1,
		selected: ""
	};
	let e = localStorage.getItem === void 0 ? null : localStorage.getItem(yt);
	return e ? JSON.parse(e) : {
		recordingState: !1,
		mouseEventEnabled: !1,
		keyboardEventEnabled: !1,
		componentEventEnabled: !1,
		performanceEventEnabled: !1,
		selected: ""
	};
}
M.__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS ??= [];
var xt = new Proxy(M.__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS, { get(e, t, n) {
	return Reflect.get(e, t, n);
} });
function St(e, t) {
	R.timelineLayersState[t.id] = !1, xt.push({
		...e,
		descriptorId: t.id,
		appRecord: De(t.app)
	});
}
M.__VUE_DEVTOOLS_KIT_INSPECTOR__ ??= [];
var Ct = new Proxy(M.__VUE_DEVTOOLS_KIT_INSPECTOR__, { get(e, t, n) {
	return Reflect.get(e, t, n);
} }), wt = pe(() => {
	V.hooks.callHook(I.SEND_INSPECTOR_TO_CLIENT, Et());
});
function Tt(e, t) {
	Ct.push({
		options: e,
		descriptor: t,
		treeFilterPlaceholder: e.treeFilterPlaceholder ?? "Search tree...",
		stateFilterPlaceholder: e.stateFilterPlaceholder ?? "Search state...",
		treeFilter: "",
		selectedNodeId: "",
		appRecord: De(t.app)
	}), wt();
}
function Et() {
	return Ct.filter((e) => e.descriptor.app === L.value.app).filter((e) => e.descriptor.id !== "components").map((e) => {
		let t = e.descriptor, n = e.options;
		return {
			id: n.id,
			label: n.label,
			logo: t.logo,
			icon: `custom-ic-baseline-${n?.icon?.replace(/_/g, "-")}`,
			packageName: t.packageName,
			homepage: t.homepage,
			pluginId: t.id
		};
	});
}
function Dt(e, t) {
	return Ct.find((n) => n.options.id === e && (!t || n.descriptor.app === t));
}
var P = /* @__PURE__ */ function(e) {
	return e.VISIT_COMPONENT_TREE = "visitComponentTree", e.INSPECT_COMPONENT = "inspectComponent", e.EDIT_COMPONENT_STATE = "editComponentState", e.GET_INSPECTOR_TREE = "getInspectorTree", e.GET_INSPECTOR_STATE = "getInspectorState", e.EDIT_INSPECTOR_STATE = "editInspectorState", e.INSPECT_TIMELINE_EVENT = "inspectTimelineEvent", e.TIMELINE_CLEARED = "timelineCleared", e.SET_PLUGIN_SETTINGS = "setPluginSettings", e;
}({}), F = /* @__PURE__ */ function(e) {
	return e.ADD_INSPECTOR = "addInspector", e.SEND_INSPECTOR_TREE = "sendInspectorTree", e.SEND_INSPECTOR_STATE = "sendInspectorState", e.CUSTOM_INSPECTOR_SELECT_NODE = "customInspectorSelectNode", e.TIMELINE_LAYER_ADDED = "timelineLayerAdded", e.TIMELINE_EVENT_ADDED = "timelineEventAdded", e.GET_COMPONENT_INSTANCES = "getComponentInstances", e.GET_COMPONENT_BOUNDS = "getComponentBounds", e.GET_COMPONENT_NAME = "getComponentName", e.COMPONENT_HIGHLIGHT = "componentHighlight", e.COMPONENT_UNHIGHLIGHT = "componentUnhighlight", e;
}({}), I = /* @__PURE__ */ function(e) {
	return e.SEND_INSPECTOR_TREE_TO_CLIENT = "sendInspectorTreeToClient", e.SEND_INSPECTOR_STATE_TO_CLIENT = "sendInspectorStateToClient", e.SEND_TIMELINE_EVENT_TO_CLIENT = "sendTimelineEventToClient", e.SEND_INSPECTOR_TO_CLIENT = "sendInspectorToClient", e.SEND_ACTIVE_APP_UNMOUNTED_TO_CLIENT = "sendActiveAppUpdatedToClient", e.DEVTOOLS_STATE_UPDATED = "devtoolsStateUpdated", e.DEVTOOLS_CONNECTED_UPDATED = "devtoolsConnectedUpdated", e.ROUTER_INFO_UPDATED = "routerInfoUpdated", e;
}({});
function Ot() {
	let e = Se();
	e.hook(F.ADD_INSPECTOR, ({ inspector: e, plugin: t }) => {
		Tt(e, t.descriptor);
	});
	let t = pe(async ({ inspectorId: t, plugin: n }) => {
		if (!t || !n?.descriptor?.app || R.highPerfModeEnabled) return;
		let r = Dt(t, n.descriptor.app), i = {
			app: n.descriptor.app,
			inspectorId: t,
			filter: r?.treeFilter || "",
			rootNodes: []
		};
		await new Promise((t) => {
			e.callHookWith(async (e) => {
				await Promise.all(e.map((e) => e(i))), t();
			}, P.GET_INSPECTOR_TREE);
		}), e.callHookWith(async (e) => {
			await Promise.all(e.map((e) => e({
				inspectorId: t,
				rootNodes: i.rootNodes
			})));
		}, I.SEND_INSPECTOR_TREE_TO_CLIENT);
	}, 120);
	e.hook(F.SEND_INSPECTOR_TREE, t);
	let n = pe(async ({ inspectorId: t, plugin: n }) => {
		if (!t || !n?.descriptor?.app || R.highPerfModeEnabled) return;
		let r = Dt(t, n.descriptor.app), i = {
			app: n.descriptor.app,
			inspectorId: t,
			nodeId: r?.selectedNodeId || "",
			state: null
		}, a = { currentTab: `custom-inspector:${t}` };
		i.nodeId && await new Promise((t) => {
			e.callHookWith(async (e) => {
				await Promise.all(e.map((e) => e(i, a))), t();
			}, P.GET_INSPECTOR_STATE);
		}), e.callHookWith(async (e) => {
			await Promise.all(e.map((e) => e({
				inspectorId: t,
				nodeId: i.nodeId,
				state: i.state
			})));
		}, I.SEND_INSPECTOR_STATE_TO_CLIENT);
	}, 120);
	return e.hook(F.SEND_INSPECTOR_STATE, n), e.hook(F.CUSTOM_INSPECTOR_SELECT_NODE, ({ inspectorId: e, nodeId: t, plugin: n }) => {
		let r = Dt(e, n.descriptor.app);
		r && (r.selectedNodeId = t);
	}), e.hook(F.TIMELINE_LAYER_ADDED, ({ options: e, plugin: t }) => {
		St(e, t.descriptor);
	}), e.hook(F.TIMELINE_EVENT_ADDED, ({ options: t, plugin: n }) => {
		R.highPerfModeEnabled || !R.timelineLayersState?.[n.descriptor.id] && ![
			"performance",
			"component-event",
			"keyboard",
			"mouse"
		].includes(t.layerId) || e.callHookWith(async (e) => {
			await Promise.all(e.map((e) => e(t)));
		}, I.SEND_TIMELINE_EVENT_TO_CLIENT);
	}), e.hook(F.GET_COMPONENT_INSTANCES, async ({ app: e }) => {
		let t = e.__VUE_DEVTOOLS_NEXT_APP_RECORD__;
		if (!t) return null;
		let n = t.id.toString();
		return [...t.instanceMap].filter(([e]) => e.split(":")[0] === n).map(([, e]) => e);
	}), e.hook(F.GET_COMPONENT_BOUNDS, async ({ instance: e }) => N(e)), e.hook(F.GET_COMPONENT_NAME, ({ instance: e }) => ke(e)), e.hook(F.COMPONENT_HIGHLIGHT, ({ uid: e }) => {
		let t = L.value.instanceMap.get(e);
		t && et(t);
	}), e.hook(F.COMPONENT_UNHIGHLIGHT, () => {
		tt();
	}), e;
}
M.__VUE_DEVTOOLS_KIT_APP_RECORDS__ ??= [], M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__ ??= {}, M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD_ID__ ??= "", M.__VUE_DEVTOOLS_KIT_CUSTOM_TABS__ ??= [], M.__VUE_DEVTOOLS_KIT_CUSTOM_COMMANDS__ ??= [];
var kt = "__VUE_DEVTOOLS_KIT_GLOBAL_STATE__";
function At() {
	return {
		connected: !1,
		clientConnected: !1,
		vitePluginDetected: !0,
		appRecords: [],
		activeAppRecordId: "",
		tabs: [],
		commands: [],
		highPerfModeEnabled: !0,
		devtoolsClientDetected: {},
		perfUniqueGroupId: 0,
		timelineLayersState: bt()
	};
}
M[kt] ??= At();
var jt = pe((e) => {
	V.hooks.callHook(I.DEVTOOLS_STATE_UPDATED, { state: e });
});
pe((e, t) => {
	V.hooks.callHook(I.DEVTOOLS_CONNECTED_UPDATED, {
		state: e,
		oldState: t
	});
});
var Mt = new Proxy(M.__VUE_DEVTOOLS_KIT_APP_RECORDS__, { get(e, t, n) {
	return t === "value" ? M.__VUE_DEVTOOLS_KIT_APP_RECORDS__ : M.__VUE_DEVTOOLS_KIT_APP_RECORDS__[t];
} }), L = new Proxy(M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__, { get(e, t, n) {
	return t === "value" ? M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__ : t === "id" ? M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD_ID__ : M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__[t];
} });
function Nt() {
	jt({
		...M[kt],
		appRecords: Mt.value,
		activeAppRecordId: L.id,
		tabs: M.__VUE_DEVTOOLS_KIT_CUSTOM_TABS__,
		commands: M.__VUE_DEVTOOLS_KIT_CUSTOM_COMMANDS__
	});
}
function Pt(e) {
	M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__ = e, Nt();
}
function Ft(e) {
	M.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD_ID__ = e, Nt();
}
var R = new Proxy(M[kt], {
	get(e, t) {
		return t === "appRecords" ? Mt : t === "activeAppRecordId" ? L.id : t === "tabs" ? M.__VUE_DEVTOOLS_KIT_CUSTOM_TABS__ : t === "commands" ? M.__VUE_DEVTOOLS_KIT_CUSTOM_COMMANDS__ : M[kt][t];
	},
	deleteProperty(e, t) {
		return delete e[t], !0;
	},
	set(e, t, n) {
		return e[t] = n, M[kt][t] = n, !0;
	}
});
function It(e = {}) {
	let { file: t, host: n, baseUrl: r = window.location.origin, line: i = 0, column: a = 0 } = e;
	if (t) {
		if (n === "chrome-extension") {
			let e = t.replace(/\\/g, "\\\\"), n = window.VUE_DEVTOOLS_CONFIG?.openInEditorHost ?? "/";
			fetch(`${n}__open-in-editor?file=${encodeURI(t)}`).then((t) => {
				if (!t.ok) {
					let t = `Opening component ${e} failed`;
					console.log(`%c${t}`, "color:red");
				}
			});
		} else if (R.vitePluginDetected) {
			let e = M.__VUE_DEVTOOLS_OPEN_IN_EDITOR_BASE_URL__ ?? r;
			M.__VUE_INSPECTOR__.openInEditor(e, t, i, a);
		}
	}
}
M.__VUE_DEVTOOLS_KIT_PLUGIN_BUFFER__ ??= [];
var Lt = new Proxy(M.__VUE_DEVTOOLS_KIT_PLUGIN_BUFFER__, { get(e, t, n) {
	return Reflect.get(e, t, n);
} });
function Rt(e) {
	let t = {};
	return Object.keys(e).forEach((n) => {
		t[n] = e[n].defaultValue;
	}), t;
}
function zt(e) {
	return `__VUE_DEVTOOLS_NEXT_PLUGIN_SETTINGS__${e}__`;
}
function Bt(e) {
	return (Lt.find((t) => t[0].id === e && !!t[0]?.settings)?.[0] ?? null)?.settings ?? null;
}
function Vt(e, t) {
	let n = zt(e);
	if (n) {
		let e = localStorage.getItem(n);
		if (e) return JSON.parse(e);
	}
	return Rt(e ? (Lt.find((t) => t[0].id === e)?.[0] ?? null)?.settings ?? {} : t);
}
function Ht(e, t) {
	let n = zt(e);
	localStorage.getItem(n) || localStorage.setItem(n, JSON.stringify(Rt(t)));
}
function Ut(e, t, n) {
	let r = zt(e), i = localStorage.getItem(r), a = JSON.parse(i || "{}"), o = {
		...a,
		[t]: n
	};
	localStorage.setItem(r, JSON.stringify(o)), V.hooks.callHookWith((r) => {
		r.forEach((r) => r({
			pluginId: e,
			key: t,
			oldValue: a[t],
			newValue: n,
			settings: o
		}));
	}, P.SET_PLUGIN_SETTINGS);
}
var z = /* @__PURE__ */ function(e) {
	return e.APP_INIT = "app:init", e.APP_UNMOUNT = "app:unmount", e.COMPONENT_UPDATED = "component:updated", e.COMPONENT_ADDED = "component:added", e.COMPONENT_REMOVED = "component:removed", e.COMPONENT_EMIT = "component:emit", e.PERFORMANCE_START = "perf:start", e.PERFORMANCE_END = "perf:end", e.ADD_ROUTE = "router:add-route", e.REMOVE_ROUTE = "router:remove-route", e.RENDER_TRACKED = "render:tracked", e.RENDER_TRIGGERED = "render:triggered", e.APP_CONNECTED = "app:connected", e.SETUP_DEVTOOLS_PLUGIN = "devtools-plugin:setup", e;
}({}), B = M.__VUE_DEVTOOLS_HOOK ??= Se(), Wt = {
	on: {
		vueAppInit(e) {
			B.hook(z.APP_INIT, e);
		},
		vueAppUnmount(e) {
			B.hook(z.APP_UNMOUNT, e);
		},
		vueAppConnected(e) {
			B.hook(z.APP_CONNECTED, e);
		},
		componentAdded(e) {
			return B.hook(z.COMPONENT_ADDED, e);
		},
		componentEmit(e) {
			return B.hook(z.COMPONENT_EMIT, e);
		},
		componentUpdated(e) {
			return B.hook(z.COMPONENT_UPDATED, e);
		},
		componentRemoved(e) {
			return B.hook(z.COMPONENT_REMOVED, e);
		},
		setupDevtoolsPlugin(e) {
			B.hook(z.SETUP_DEVTOOLS_PLUGIN, e);
		},
		perfStart(e) {
			return B.hook(z.PERFORMANCE_START, e);
		},
		perfEnd(e) {
			return B.hook(z.PERFORMANCE_END, e);
		}
	},
	setupDevToolsPlugin(e, t) {
		return B.callHook(z.SETUP_DEVTOOLS_PLUGIN, e, t);
	}
}, Gt = class {
	constructor({ plugin: e, ctx: t }) {
		this.hooks = t.hooks, this.plugin = e;
	}
	get on() {
		return {
			visitComponentTree: (e) => {
				this.hooks.hook(P.VISIT_COMPONENT_TREE, e);
			},
			inspectComponent: (e) => {
				this.hooks.hook(P.INSPECT_COMPONENT, e);
			},
			editComponentState: (e) => {
				this.hooks.hook(P.EDIT_COMPONENT_STATE, e);
			},
			getInspectorTree: (e) => {
				this.hooks.hook(P.GET_INSPECTOR_TREE, e);
			},
			getInspectorState: (e) => {
				this.hooks.hook(P.GET_INSPECTOR_STATE, e);
			},
			editInspectorState: (e) => {
				this.hooks.hook(P.EDIT_INSPECTOR_STATE, e);
			},
			inspectTimelineEvent: (e) => {
				this.hooks.hook(P.INSPECT_TIMELINE_EVENT, e);
			},
			timelineCleared: (e) => {
				this.hooks.hook(P.TIMELINE_CLEARED, e);
			},
			setPluginSettings: (e) => {
				this.hooks.hook(P.SET_PLUGIN_SETTINGS, e);
			}
		};
	}
	notifyComponentUpdate(e) {
		if (R.highPerfModeEnabled) return;
		let t = Et().find((e) => e.packageName === this.plugin.descriptor.packageName);
		if (t?.id) {
			if (e) {
				let t = [
					e.appContext.app,
					e.uid,
					e.parent?.uid,
					e
				];
				B.callHook(z.COMPONENT_UPDATED, ...t);
			} else B.callHook(z.COMPONENT_UPDATED);
			this.hooks.callHook(F.SEND_INSPECTOR_STATE, {
				inspectorId: t.id,
				plugin: this.plugin
			});
		}
	}
	addInspector(e) {
		this.hooks.callHook(F.ADD_INSPECTOR, {
			inspector: e,
			plugin: this.plugin
		}), this.plugin.descriptor.settings && Ht(e.id, this.plugin.descriptor.settings);
	}
	sendInspectorTree(e) {
		R.highPerfModeEnabled || this.hooks.callHook(F.SEND_INSPECTOR_TREE, {
			inspectorId: e,
			plugin: this.plugin
		});
	}
	sendInspectorState(e) {
		R.highPerfModeEnabled || this.hooks.callHook(F.SEND_INSPECTOR_STATE, {
			inspectorId: e,
			plugin: this.plugin
		});
	}
	selectInspectorNode(e, t) {
		this.hooks.callHook(F.CUSTOM_INSPECTOR_SELECT_NODE, {
			inspectorId: e,
			nodeId: t,
			plugin: this.plugin
		});
	}
	visitComponentTree(e) {
		return this.hooks.callHook(P.VISIT_COMPONENT_TREE, e);
	}
	now() {
		return R.highPerfModeEnabled ? 0 : Date.now();
	}
	addTimelineLayer(e) {
		this.hooks.callHook(F.TIMELINE_LAYER_ADDED, {
			options: e,
			plugin: this.plugin
		});
	}
	addTimelineEvent(e) {
		R.highPerfModeEnabled || this.hooks.callHook(F.TIMELINE_EVENT_ADDED, {
			options: e,
			plugin: this.plugin
		});
	}
	getSettings(e) {
		return Vt(e ?? this.plugin.descriptor.id, this.plugin.descriptor.settings);
	}
	getComponentInstances(e) {
		return this.hooks.callHook(F.GET_COMPONENT_INSTANCES, { app: e });
	}
	getComponentBounds(e) {
		return this.hooks.callHook(F.GET_COMPONENT_BOUNDS, { instance: e });
	}
	getComponentName(e) {
		return this.hooks.callHook(F.GET_COMPONENT_NAME, { instance: e });
	}
	highlightElement(e) {
		let t = e.__VUE_DEVTOOLS_NEXT_UID__;
		return this.hooks.callHook(F.COMPONENT_HIGHLIGHT, { uid: t });
	}
	unhighlightElement() {
		return this.hooks.callHook(F.COMPONENT_UNHIGHLIGHT);
	}
}, Kt = "__vue_devtool_undefined__", qt = "__vue_devtool_infinity__", Jt = "__vue_devtool_negative_infinity__", Yt = "__vue_devtool_nan__";
Object.entries({
	[Kt]: "undefined",
	[Yt]: "NaN",
	[qt]: "Infinity",
	[Jt]: "-Infinity"
}).reduce((e, [t, n]) => (e[n] = t, e), {}), M.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__ ??= /* @__PURE__ */ new Set();
function Xt(e, t) {
	return Wt.setupDevToolsPlugin(e, t);
}
function Zt(e, t) {
	let [n, r] = e;
	if (n.app !== t) return;
	let i = new Gt({
		plugin: {
			setupFn: r,
			descriptor: n
		},
		ctx: V
	});
	n.packageName === "vuex" && i.on.editInspectorState((e) => {
		i.sendInspectorState(e.inspectorId);
	}), r(i);
}
function Qt(e, t) {
	M.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__.has(e) || (!R.highPerfModeEnabled || t?.inspectingComponent) && (M.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__.add(e), Lt.forEach((t) => {
		Zt(t, e);
	}));
}
var $t = "__VUE_DEVTOOLS_ROUTER__", en = "__VUE_DEVTOOLS_ROUTER_INFO__";
M[en] ??= {
	currentRoute: null,
	routes: []
}, M[$t] ??= {}, new Proxy(M[en], { get(e, t) {
	return M[en][t];
} }), new Proxy(M[$t], { get(e, t) {
	if (t === "value") return M[$t];
} });
function tn(e) {
	let t = /* @__PURE__ */ new Map();
	return (e?.getRoutes() || []).filter((e) => !t.has(e.path) && t.set(e.path, 1));
}
function nn(e) {
	return e.map((e) => {
		let { path: t, name: n, children: r, meta: i } = e;
		return r?.length && (r = nn(r)), {
			path: t,
			name: n,
			children: r,
			meta: i
		};
	});
}
function rn(e) {
	if (e) {
		let { fullPath: t, hash: n, href: r, path: i, name: a, matched: o, params: s, query: c } = e;
		return {
			fullPath: t,
			hash: n,
			href: r,
			path: i,
			name: a,
			params: s,
			query: c,
			matched: nn(o)
		};
	}
	return e;
}
function an(e, t) {
	function n() {
		let t = e.app?.config.globalProperties.$router, n = rn(t?.currentRoute.value), r = nn(tn(t)), i = console.warn;
		console.warn = () => {}, M[en] = {
			currentRoute: n ? de(n) : {},
			routes: de(r)
		}, M[$t] = t, console.warn = i;
	}
	n(), Wt.on.componentUpdated(pe(() => {
		t.value?.app === e.app && (n(), !R.highPerfModeEnabled && V.hooks.callHook(I.ROUTER_INFO_UPDATED, { state: M[en] }));
	}, 200));
}
function on(e) {
	return {
		async getInspectorTree(t) {
			let n = {
				...t,
				app: L.value.app,
				rootNodes: []
			};
			return await new Promise((t) => {
				e.callHookWith(async (e) => {
					await Promise.all(e.map((e) => e(n))), t();
				}, P.GET_INSPECTOR_TREE);
			}), n.rootNodes;
		},
		async getInspectorState(t) {
			let n = {
				...t,
				app: L.value.app,
				state: null
			}, r = { currentTab: `custom-inspector:${t.inspectorId}` };
			return await new Promise((t) => {
				e.callHookWith(async (e) => {
					await Promise.all(e.map((e) => e(n, r))), t();
				}, P.GET_INSPECTOR_STATE);
			}), n.state;
		},
		editInspectorState(t) {
			let n = new _t(), r = {
				...t,
				app: L.value.app,
				set: (e, r = t.path, i = t.state.value, a) => {
					n.set(e, r, i, a || n.createDefaultSetCallback(t.state));
				}
			};
			e.callHookWith((e) => {
				e.forEach((e) => e(r));
			}, P.EDIT_INSPECTOR_STATE);
		},
		sendInspectorState(t) {
			let n = Dt(t);
			e.callHook(F.SEND_INSPECTOR_STATE, {
				inspectorId: t,
				plugin: {
					descriptor: n.descriptor,
					setupFn: () => ({})
				}
			});
		},
		inspectComponentInspector() {
			return st();
		},
		cancelInspectComponentInspector() {
			return ot();
		},
		getComponentRenderCode(e) {
			let t = je(L.value, e);
			if (t) return typeof t?.type == "function" ? t.type.toString() : t.render.toString();
		},
		scrollToComponent(e) {
			return ct({ id: e });
		},
		openInEditor: It,
		getVueInspector: dt,
		toggleApp(e, t) {
			let n = Mt.value.find((t) => t.id === e);
			n && (Ft(e), Pt(n), an(n, L), wt(), Qt(n.app, t));
		},
		inspectDOM(e) {
			let t = je(L.value, e);
			if (t) {
				let [e] = Re(t);
				e && (M.__VUE_DEVTOOLS_INSPECT_DOM_TARGET__ = e);
			}
		},
		updatePluginSettings(e, t, n) {
			Ut(e, t, n);
		},
		getPluginSettings(e) {
			return {
				options: Bt(e),
				values: Vt(e)
			};
		}
	};
}
M.__VUE_DEVTOOLS_ENV__ ??= { vitePluginDetected: !1 };
var sn = Ot();
M.__VUE_DEVTOOLS_KIT_CONTEXT__ ??= {
	hooks: sn,
	get state() {
		return {
			...R,
			activeAppRecordId: L.id,
			activeAppRecord: L.value,
			appRecords: Mt.value
		};
	},
	api: on(sn)
};
var V = M.__VUE_DEVTOOLS_KIT_CONTEXT__, cn = /* @__PURE__ */ Ce(((e, t) => {
	(function(e) {
		var n = {
			À: "A",
			Á: "A",
			Â: "A",
			Ã: "A",
			Ä: "Ae",
			Å: "A",
			Æ: "AE",
			Ç: "C",
			È: "E",
			É: "E",
			Ê: "E",
			Ë: "E",
			Ì: "I",
			Í: "I",
			Î: "I",
			Ï: "I",
			Ð: "D",
			Ñ: "N",
			Ò: "O",
			Ó: "O",
			Ô: "O",
			Õ: "O",
			Ö: "Oe",
			Ő: "O",
			Ø: "O",
			Ù: "U",
			Ú: "U",
			Û: "U",
			Ü: "Ue",
			Ű: "U",
			Ý: "Y",
			Þ: "TH",
			ß: "ss",
			à: "a",
			á: "a",
			â: "a",
			ã: "a",
			ä: "ae",
			å: "a",
			æ: "ae",
			ç: "c",
			è: "e",
			é: "e",
			ê: "e",
			ë: "e",
			ì: "i",
			í: "i",
			î: "i",
			ï: "i",
			ð: "d",
			ñ: "n",
			ò: "o",
			ó: "o",
			ô: "o",
			õ: "o",
			ö: "oe",
			ő: "o",
			ø: "o",
			ù: "u",
			ú: "u",
			û: "u",
			ü: "ue",
			ű: "u",
			ý: "y",
			þ: "th",
			ÿ: "y",
			ẞ: "SS",
			ا: "a",
			أ: "a",
			إ: "i",
			آ: "aa",
			ؤ: "u",
			ئ: "e",
			ء: "a",
			ب: "b",
			ت: "t",
			ث: "th",
			ج: "j",
			ح: "h",
			خ: "kh",
			د: "d",
			ذ: "th",
			ر: "r",
			ز: "z",
			س: "s",
			ش: "sh",
			ص: "s",
			ض: "dh",
			ط: "t",
			ظ: "z",
			ع: "a",
			غ: "gh",
			ف: "f",
			ق: "q",
			ك: "k",
			ل: "l",
			م: "m",
			ن: "n",
			ه: "h",
			و: "w",
			ي: "y",
			ى: "a",
			ة: "h",
			ﻻ: "la",
			ﻷ: "laa",
			ﻹ: "lai",
			ﻵ: "laa",
			گ: "g",
			چ: "ch",
			پ: "p",
			ژ: "zh",
			ک: "k",
			ی: "y",
			"َ": "a",
			"ً": "an",
			"ِ": "e",
			"ٍ": "en",
			"ُ": "u",
			"ٌ": "on",
			"ْ": "",
			"٠": "0",
			"١": "1",
			"٢": "2",
			"٣": "3",
			"٤": "4",
			"٥": "5",
			"٦": "6",
			"٧": "7",
			"٨": "8",
			"٩": "9",
			"۰": "0",
			"۱": "1",
			"۲": "2",
			"۳": "3",
			"۴": "4",
			"۵": "5",
			"۶": "6",
			"۷": "7",
			"۸": "8",
			"۹": "9",
			က: "k",
			ခ: "kh",
			ဂ: "g",
			ဃ: "ga",
			င: "ng",
			စ: "s",
			ဆ: "sa",
			ဇ: "z",
			စျ: "za",
			ည: "ny",
			ဋ: "t",
			ဌ: "ta",
			ဍ: "d",
			ဎ: "da",
			ဏ: "na",
			တ: "t",
			ထ: "ta",
			ဒ: "d",
			ဓ: "da",
			န: "n",
			ပ: "p",
			ဖ: "pa",
			ဗ: "b",
			ဘ: "ba",
			မ: "m",
			ယ: "y",
			ရ: "ya",
			လ: "l",
			ဝ: "w",
			သ: "th",
			ဟ: "h",
			ဠ: "la",
			အ: "a",
			"ြ": "y",
			"ျ": "ya",
			"ွ": "w",
			"ြွ": "yw",
			"ျွ": "ywa",
			"ှ": "h",
			ဧ: "e",
			"၏": "-e",
			ဣ: "i",
			ဤ: "-i",
			ဉ: "u",
			ဦ: "-u",
			ဩ: "aw",
			သြော: "aw",
			ဪ: "aw",
			"၀": "0",
			"၁": "1",
			"၂": "2",
			"၃": "3",
			"၄": "4",
			"၅": "5",
			"၆": "6",
			"၇": "7",
			"၈": "8",
			"၉": "9",
			"္": "",
			"့": "",
			"း": "",
			č: "c",
			ď: "d",
			ě: "e",
			ň: "n",
			ř: "r",
			š: "s",
			ť: "t",
			ů: "u",
			ž: "z",
			Č: "C",
			Ď: "D",
			Ě: "E",
			Ň: "N",
			Ř: "R",
			Š: "S",
			Ť: "T",
			Ů: "U",
			Ž: "Z",
			ހ: "h",
			ށ: "sh",
			ނ: "n",
			ރ: "r",
			ބ: "b",
			ޅ: "lh",
			ކ: "k",
			އ: "a",
			ވ: "v",
			މ: "m",
			ފ: "f",
			ދ: "dh",
			ތ: "th",
			ލ: "l",
			ގ: "g",
			ޏ: "gn",
			ސ: "s",
			ޑ: "d",
			ޒ: "z",
			ޓ: "t",
			ޔ: "y",
			ޕ: "p",
			ޖ: "j",
			ޗ: "ch",
			ޘ: "tt",
			ޙ: "hh",
			ޚ: "kh",
			ޛ: "th",
			ޜ: "z",
			ޝ: "sh",
			ޞ: "s",
			ޟ: "d",
			ޠ: "t",
			ޡ: "z",
			ޢ: "a",
			ޣ: "gh",
			ޤ: "q",
			ޥ: "w",
			"ަ": "a",
			"ާ": "aa",
			"ި": "i",
			"ީ": "ee",
			"ު": "u",
			"ޫ": "oo",
			"ެ": "e",
			"ޭ": "ey",
			"ޮ": "o",
			"ޯ": "oa",
			"ް": "",
			ა: "a",
			ბ: "b",
			გ: "g",
			დ: "d",
			ე: "e",
			ვ: "v",
			ზ: "z",
			თ: "t",
			ი: "i",
			კ: "k",
			ლ: "l",
			მ: "m",
			ნ: "n",
			ო: "o",
			პ: "p",
			ჟ: "zh",
			რ: "r",
			ს: "s",
			ტ: "t",
			უ: "u",
			ფ: "p",
			ქ: "k",
			ღ: "gh",
			ყ: "q",
			შ: "sh",
			ჩ: "ch",
			ც: "ts",
			ძ: "dz",
			წ: "ts",
			ჭ: "ch",
			ხ: "kh",
			ჯ: "j",
			ჰ: "h",
			α: "a",
			β: "v",
			γ: "g",
			δ: "d",
			ε: "e",
			ζ: "z",
			η: "i",
			θ: "th",
			ι: "i",
			κ: "k",
			λ: "l",
			μ: "m",
			ν: "n",
			ξ: "ks",
			ο: "o",
			π: "p",
			ρ: "r",
			σ: "s",
			τ: "t",
			υ: "y",
			φ: "f",
			χ: "x",
			ψ: "ps",
			ω: "o",
			ά: "a",
			έ: "e",
			ί: "i",
			ό: "o",
			ύ: "y",
			ή: "i",
			ώ: "o",
			ς: "s",
			ϊ: "i",
			ΰ: "y",
			ϋ: "y",
			ΐ: "i",
			Α: "A",
			Β: "B",
			Γ: "G",
			Δ: "D",
			Ε: "E",
			Ζ: "Z",
			Η: "I",
			Θ: "TH",
			Ι: "I",
			Κ: "K",
			Λ: "L",
			Μ: "M",
			Ν: "N",
			Ξ: "KS",
			Ο: "O",
			Π: "P",
			Ρ: "R",
			Σ: "S",
			Τ: "T",
			Υ: "Y",
			Φ: "F",
			Χ: "X",
			Ψ: "PS",
			Ω: "O",
			Ά: "A",
			Έ: "E",
			Ί: "I",
			Ό: "O",
			Ύ: "Y",
			Ή: "I",
			Ώ: "O",
			Ϊ: "I",
			Ϋ: "Y",
			ā: "a",
			ē: "e",
			ģ: "g",
			ī: "i",
			ķ: "k",
			ļ: "l",
			ņ: "n",
			ū: "u",
			Ā: "A",
			Ē: "E",
			Ģ: "G",
			Ī: "I",
			Ķ: "k",
			Ļ: "L",
			Ņ: "N",
			Ū: "U",
			Ќ: "Kj",
			ќ: "kj",
			Љ: "Lj",
			љ: "lj",
			Њ: "Nj",
			њ: "nj",
			Тс: "Ts",
			тс: "ts",
			ą: "a",
			ć: "c",
			ę: "e",
			ł: "l",
			ń: "n",
			ś: "s",
			ź: "z",
			ż: "z",
			Ą: "A",
			Ć: "C",
			Ę: "E",
			Ł: "L",
			Ń: "N",
			Ś: "S",
			Ź: "Z",
			Ż: "Z",
			Є: "Ye",
			І: "I",
			Ї: "Yi",
			Ґ: "G",
			є: "ye",
			і: "i",
			ї: "yi",
			ґ: "g",
			ă: "a",
			Ă: "A",
			ș: "s",
			Ș: "S",
			ț: "t",
			Ț: "T",
			ţ: "t",
			Ţ: "T",
			а: "a",
			б: "b",
			в: "v",
			г: "g",
			д: "d",
			е: "e",
			ё: "yo",
			ж: "zh",
			з: "z",
			и: "i",
			й: "i",
			к: "k",
			л: "l",
			м: "m",
			н: "n",
			о: "o",
			п: "p",
			р: "r",
			с: "s",
			т: "t",
			у: "u",
			ф: "f",
			х: "kh",
			ц: "c",
			ч: "ch",
			ш: "sh",
			щ: "sh",
			ъ: "",
			ы: "y",
			ь: "",
			э: "e",
			ю: "yu",
			я: "ya",
			А: "A",
			Б: "B",
			В: "V",
			Г: "G",
			Д: "D",
			Е: "E",
			Ё: "Yo",
			Ж: "Zh",
			З: "Z",
			И: "I",
			Й: "I",
			К: "K",
			Л: "L",
			М: "M",
			Н: "N",
			О: "O",
			П: "P",
			Р: "R",
			С: "S",
			Т: "T",
			У: "U",
			Ф: "F",
			Х: "Kh",
			Ц: "C",
			Ч: "Ch",
			Ш: "Sh",
			Щ: "Sh",
			Ъ: "",
			Ы: "Y",
			Ь: "",
			Э: "E",
			Ю: "Yu",
			Я: "Ya",
			ђ: "dj",
			ј: "j",
			ћ: "c",
			џ: "dz",
			Ђ: "Dj",
			Ј: "j",
			Ћ: "C",
			Џ: "Dz",
			ľ: "l",
			ĺ: "l",
			ŕ: "r",
			Ľ: "L",
			Ĺ: "L",
			Ŕ: "R",
			ş: "s",
			Ş: "S",
			ı: "i",
			İ: "I",
			ğ: "g",
			Ğ: "G",
			ả: "a",
			Ả: "A",
			ẳ: "a",
			Ẳ: "A",
			ẩ: "a",
			Ẩ: "A",
			đ: "d",
			Đ: "D",
			ẹ: "e",
			Ẹ: "E",
			ẽ: "e",
			Ẽ: "E",
			ẻ: "e",
			Ẻ: "E",
			ế: "e",
			Ế: "E",
			ề: "e",
			Ề: "E",
			ệ: "e",
			Ệ: "E",
			ễ: "e",
			Ễ: "E",
			ể: "e",
			Ể: "E",
			ỏ: "o",
			ọ: "o",
			Ọ: "o",
			ố: "o",
			Ố: "O",
			ồ: "o",
			Ồ: "O",
			ổ: "o",
			Ổ: "O",
			ộ: "o",
			Ộ: "O",
			ỗ: "o",
			Ỗ: "O",
			ơ: "o",
			Ơ: "O",
			ớ: "o",
			Ớ: "O",
			ờ: "o",
			Ờ: "O",
			ợ: "o",
			Ợ: "O",
			ỡ: "o",
			Ỡ: "O",
			Ở: "o",
			ở: "o",
			ị: "i",
			Ị: "I",
			ĩ: "i",
			Ĩ: "I",
			ỉ: "i",
			Ỉ: "i",
			ủ: "u",
			Ủ: "U",
			ụ: "u",
			Ụ: "U",
			ũ: "u",
			Ũ: "U",
			ư: "u",
			Ư: "U",
			ứ: "u",
			Ứ: "U",
			ừ: "u",
			Ừ: "U",
			ự: "u",
			Ự: "U",
			ữ: "u",
			Ữ: "U",
			ử: "u",
			Ử: "ư",
			ỷ: "y",
			Ỷ: "y",
			ỳ: "y",
			Ỳ: "Y",
			ỵ: "y",
			Ỵ: "Y",
			ỹ: "y",
			Ỹ: "Y",
			ạ: "a",
			Ạ: "A",
			ấ: "a",
			Ấ: "A",
			ầ: "a",
			Ầ: "A",
			ậ: "a",
			Ậ: "A",
			ẫ: "a",
			Ẫ: "A",
			ắ: "a",
			Ắ: "A",
			ằ: "a",
			Ằ: "A",
			ặ: "a",
			Ặ: "A",
			ẵ: "a",
			Ẵ: "A",
			"⓪": "0",
			"①": "1",
			"②": "2",
			"③": "3",
			"④": "4",
			"⑤": "5",
			"⑥": "6",
			"⑦": "7",
			"⑧": "8",
			"⑨": "9",
			"⑩": "10",
			"⑪": "11",
			"⑫": "12",
			"⑬": "13",
			"⑭": "14",
			"⑮": "15",
			"⑯": "16",
			"⑰": "17",
			"⑱": "18",
			"⑲": "18",
			"⑳": "18",
			"⓵": "1",
			"⓶": "2",
			"⓷": "3",
			"⓸": "4",
			"⓹": "5",
			"⓺": "6",
			"⓻": "7",
			"⓼": "8",
			"⓽": "9",
			"⓾": "10",
			"⓿": "0",
			"⓫": "11",
			"⓬": "12",
			"⓭": "13",
			"⓮": "14",
			"⓯": "15",
			"⓰": "16",
			"⓱": "17",
			"⓲": "18",
			"⓳": "19",
			"⓴": "20",
			"Ⓐ": "A",
			"Ⓑ": "B",
			"Ⓒ": "C",
			"Ⓓ": "D",
			"Ⓔ": "E",
			"Ⓕ": "F",
			"Ⓖ": "G",
			"Ⓗ": "H",
			"Ⓘ": "I",
			"Ⓙ": "J",
			"Ⓚ": "K",
			"Ⓛ": "L",
			"Ⓜ": "M",
			"Ⓝ": "N",
			"Ⓞ": "O",
			"Ⓟ": "P",
			"Ⓠ": "Q",
			"Ⓡ": "R",
			"Ⓢ": "S",
			"Ⓣ": "T",
			"Ⓤ": "U",
			"Ⓥ": "V",
			"Ⓦ": "W",
			"Ⓧ": "X",
			"Ⓨ": "Y",
			"Ⓩ": "Z",
			"ⓐ": "a",
			"ⓑ": "b",
			"ⓒ": "c",
			"ⓓ": "d",
			"ⓔ": "e",
			"ⓕ": "f",
			"ⓖ": "g",
			"ⓗ": "h",
			"ⓘ": "i",
			"ⓙ": "j",
			"ⓚ": "k",
			"ⓛ": "l",
			"ⓜ": "m",
			"ⓝ": "n",
			"ⓞ": "o",
			"ⓟ": "p",
			"ⓠ": "q",
			"ⓡ": "r",
			"ⓢ": "s",
			"ⓣ": "t",
			"ⓤ": "u",
			"ⓦ": "v",
			"ⓥ": "w",
			"ⓧ": "x",
			"ⓨ": "y",
			"ⓩ": "z",
			"“": "\"",
			"”": "\"",
			"‘": "'",
			"’": "'",
			"∂": "d",
			ƒ: "f",
			"™": "(TM)",
			"©": "(C)",
			œ: "oe",
			Œ: "OE",
			"®": "(R)",
			"†": "+",
			"℠": "(SM)",
			"…": "...",
			"˚": "o",
			º: "o",
			ª: "a",
			"•": "*",
			"၊": ",",
			"။": ".",
			$: "USD",
			"€": "EUR",
			"₢": "BRN",
			"₣": "FRF",
			"£": "GBP",
			"₤": "ITL",
			"₦": "NGN",
			"₧": "ESP",
			"₩": "KRW",
			"₪": "ILS",
			"₫": "VND",
			"₭": "LAK",
			"₮": "MNT",
			"₯": "GRD",
			"₱": "ARS",
			"₲": "PYG",
			"₳": "ARA",
			"₴": "UAH",
			"₵": "GHS",
			"¢": "cent",
			"¥": "CNY",
			元: "CNY",
			円: "YEN",
			"﷼": "IRR",
			"₠": "EWE",
			"฿": "THB",
			"₨": "INR",
			"₹": "INR",
			"₰": "PF",
			"₺": "TRY",
			"؋": "AFN",
			"₼": "AZN",
			лв: "BGN",
			"៛": "KHR",
			"₡": "CRC",
			"₸": "KZT",
			ден: "MKD",
			zł: "PLN",
			"₽": "RUB",
			"₾": "GEL"
		}, r = ["်", "ް"], i = {
			"ာ": "a",
			"ါ": "a",
			"ေ": "e",
			"ဲ": "e",
			"ိ": "i",
			"ီ": "i",
			"ို": "o",
			"ု": "u",
			"ူ": "u",
			"ေါင်": "aung",
			"ော": "aw",
			"ော်": "aw",
			"ေါ": "aw",
			"ေါ်": "aw",
			"်": "်",
			က်: "et",
			"ိုက်": "aik",
			"ောက်": "auk",
			င်: "in",
			"ိုင်": "aing",
			"ောင်": "aung",
			စ်: "it",
			ည်: "i",
			တ်: "at",
			"ိတ်": "eik",
			"ုတ်": "ok",
			"ွတ်": "ut",
			"ေတ်": "it",
			ဒ်: "d",
			"ိုဒ်": "ok",
			"ုဒ်": "ait",
			န်: "an",
			"ာန်": "an",
			"ိန်": "ein",
			"ုန်": "on",
			"ွန်": "un",
			ပ်: "at",
			"ိပ်": "eik",
			"ုပ်": "ok",
			"ွပ်": "ut",
			န်ုပ်: "nub",
			မ်: "an",
			"ိမ်": "ein",
			"ုမ်": "on",
			"ွမ်": "un",
			ယ်: "e",
			"ိုလ်": "ol",
			ဉ်: "in",
			"ံ": "an",
			"ိံ": "ein",
			"ုံ": "on",
			"ައް": "ah",
			"ަށް": "ah"
		}, a = {
			en: {},
			az: {
				ç: "c",
				ə: "e",
				ğ: "g",
				ı: "i",
				ö: "o",
				ş: "s",
				ü: "u",
				Ç: "C",
				Ə: "E",
				Ğ: "G",
				İ: "I",
				Ö: "O",
				Ş: "S",
				Ü: "U"
			},
			cs: {
				č: "c",
				ď: "d",
				ě: "e",
				ň: "n",
				ř: "r",
				š: "s",
				ť: "t",
				ů: "u",
				ž: "z",
				Č: "C",
				Ď: "D",
				Ě: "E",
				Ň: "N",
				Ř: "R",
				Š: "S",
				Ť: "T",
				Ů: "U",
				Ž: "Z"
			},
			fi: {
				ä: "a",
				Ä: "A",
				ö: "o",
				Ö: "O"
			},
			hu: {
				ä: "a",
				Ä: "A",
				ö: "o",
				Ö: "O",
				ü: "u",
				Ü: "U",
				ű: "u",
				Ű: "U"
			},
			lt: {
				ą: "a",
				č: "c",
				ę: "e",
				ė: "e",
				į: "i",
				š: "s",
				ų: "u",
				ū: "u",
				ž: "z",
				Ą: "A",
				Č: "C",
				Ę: "E",
				Ė: "E",
				Į: "I",
				Š: "S",
				Ų: "U",
				Ū: "U"
			},
			lv: {
				ā: "a",
				č: "c",
				ē: "e",
				ģ: "g",
				ī: "i",
				ķ: "k",
				ļ: "l",
				ņ: "n",
				š: "s",
				ū: "u",
				ž: "z",
				Ā: "A",
				Č: "C",
				Ē: "E",
				Ģ: "G",
				Ī: "i",
				Ķ: "k",
				Ļ: "L",
				Ņ: "N",
				Š: "S",
				Ū: "u",
				Ž: "Z"
			},
			pl: {
				ą: "a",
				ć: "c",
				ę: "e",
				ł: "l",
				ń: "n",
				ó: "o",
				ś: "s",
				ź: "z",
				ż: "z",
				Ą: "A",
				Ć: "C",
				Ę: "e",
				Ł: "L",
				Ń: "N",
				Ó: "O",
				Ś: "S",
				Ź: "Z",
				Ż: "Z"
			},
			sv: {
				ä: "a",
				Ä: "A",
				ö: "o",
				Ö: "O"
			},
			sk: {
				ä: "a",
				Ä: "A"
			},
			sr: {
				љ: "lj",
				њ: "nj",
				Љ: "Lj",
				Њ: "Nj",
				đ: "dj",
				Đ: "Dj"
			},
			tr: {
				Ü: "U",
				Ö: "O",
				ü: "u",
				ö: "o"
			}
		}, o = {
			ar: {
				"∆": "delta",
				"∞": "la-nihaya",
				"♥": "hob",
				"&": "wa",
				"|": "aw",
				"<": "aqal-men",
				">": "akbar-men",
				"∑": "majmou",
				"¤": "omla"
			},
			az: {},
			ca: {
				"∆": "delta",
				"∞": "infinit",
				"♥": "amor",
				"&": "i",
				"|": "o",
				"<": "menys que",
				">": "mes que",
				"∑": "suma dels",
				"¤": "moneda"
			},
			cs: {
				"∆": "delta",
				"∞": "nekonecno",
				"♥": "laska",
				"&": "a",
				"|": "nebo",
				"<": "mensi nez",
				">": "vetsi nez",
				"∑": "soucet",
				"¤": "mena"
			},
			de: {
				"∆": "delta",
				"∞": "unendlich",
				"♥": "Liebe",
				"&": "und",
				"|": "oder",
				"<": "kleiner als",
				">": "groesser als",
				"∑": "Summe von",
				"¤": "Waehrung"
			},
			dv: {
				"∆": "delta",
				"∞": "kolunulaa",
				"♥": "loabi",
				"&": "aai",
				"|": "noonee",
				"<": "ah vure kuda",
				">": "ah vure bodu",
				"∑": "jumula",
				"¤": "faisaa"
			},
			en: {
				"∆": "delta",
				"∞": "infinity",
				"♥": "love",
				"&": "and",
				"|": "or",
				"<": "less than",
				">": "greater than",
				"∑": "sum",
				"¤": "currency"
			},
			es: {
				"∆": "delta",
				"∞": "infinito",
				"♥": "amor",
				"&": "y",
				"|": "u",
				"<": "menos que",
				">": "mas que",
				"∑": "suma de los",
				"¤": "moneda"
			},
			fa: {
				"∆": "delta",
				"∞": "bi-nahayat",
				"♥": "eshgh",
				"&": "va",
				"|": "ya",
				"<": "kamtar-az",
				">": "bishtar-az",
				"∑": "majmooe",
				"¤": "vahed"
			},
			fi: {
				"∆": "delta",
				"∞": "aarettomyys",
				"♥": "rakkaus",
				"&": "ja",
				"|": "tai",
				"<": "pienempi kuin",
				">": "suurempi kuin",
				"∑": "summa",
				"¤": "valuutta"
			},
			fr: {
				"∆": "delta",
				"∞": "infiniment",
				"♥": "Amour",
				"&": "et",
				"|": "ou",
				"<": "moins que",
				">": "superieure a",
				"∑": "somme des",
				"¤": "monnaie"
			},
			ge: {
				"∆": "delta",
				"∞": "usasruloba",
				"♥": "siqvaruli",
				"&": "da",
				"|": "an",
				"<": "naklebi",
				">": "meti",
				"∑": "jami",
				"¤": "valuta"
			},
			gr: {},
			hu: {
				"∆": "delta",
				"∞": "vegtelen",
				"♥": "szerelem",
				"&": "es",
				"|": "vagy",
				"<": "kisebb mint",
				">": "nagyobb mint",
				"∑": "szumma",
				"¤": "penznem"
			},
			it: {
				"∆": "delta",
				"∞": "infinito",
				"♥": "amore",
				"&": "e",
				"|": "o",
				"<": "minore di",
				">": "maggiore di",
				"∑": "somma",
				"¤": "moneta"
			},
			lt: {
				"∆": "delta",
				"∞": "begalybe",
				"♥": "meile",
				"&": "ir",
				"|": "ar",
				"<": "maziau nei",
				">": "daugiau nei",
				"∑": "suma",
				"¤": "valiuta"
			},
			lv: {
				"∆": "delta",
				"∞": "bezgaliba",
				"♥": "milestiba",
				"&": "un",
				"|": "vai",
				"<": "mazak neka",
				">": "lielaks neka",
				"∑": "summa",
				"¤": "valuta"
			},
			my: {
				"∆": "kwahkhyaet",
				"∞": "asaonasme",
				"♥": "akhyait",
				"&": "nhin",
				"|": "tho",
				"<": "ngethaw",
				">": "kyithaw",
				"∑": "paungld",
				"¤": "ngwekye"
			},
			mk: {},
			nl: {
				"∆": "delta",
				"∞": "oneindig",
				"♥": "liefde",
				"&": "en",
				"|": "of",
				"<": "kleiner dan",
				">": "groter dan",
				"∑": "som",
				"¤": "valuta"
			},
			pl: {
				"∆": "delta",
				"∞": "nieskonczonosc",
				"♥": "milosc",
				"&": "i",
				"|": "lub",
				"<": "mniejsze niz",
				">": "wieksze niz",
				"∑": "suma",
				"¤": "waluta"
			},
			pt: {
				"∆": "delta",
				"∞": "infinito",
				"♥": "amor",
				"&": "e",
				"|": "ou",
				"<": "menor que",
				">": "maior que",
				"∑": "soma",
				"¤": "moeda"
			},
			ro: {
				"∆": "delta",
				"∞": "infinit",
				"♥": "dragoste",
				"&": "si",
				"|": "sau",
				"<": "mai mic ca",
				">": "mai mare ca",
				"∑": "suma",
				"¤": "valuta"
			},
			ru: {
				"∆": "delta",
				"∞": "beskonechno",
				"♥": "lubov",
				"&": "i",
				"|": "ili",
				"<": "menshe",
				">": "bolshe",
				"∑": "summa",
				"¤": "valjuta"
			},
			sk: {
				"∆": "delta",
				"∞": "nekonecno",
				"♥": "laska",
				"&": "a",
				"|": "alebo",
				"<": "menej ako",
				">": "viac ako",
				"∑": "sucet",
				"¤": "mena"
			},
			sr: {},
			tr: {
				"∆": "delta",
				"∞": "sonsuzluk",
				"♥": "ask",
				"&": "ve",
				"|": "veya",
				"<": "kucuktur",
				">": "buyuktur",
				"∑": "toplam",
				"¤": "para birimi"
			},
			uk: {
				"∆": "delta",
				"∞": "bezkinechnist",
				"♥": "lubov",
				"&": "i",
				"|": "abo",
				"<": "menshe",
				">": "bilshe",
				"∑": "suma",
				"¤": "valjuta"
			},
			vn: {
				"∆": "delta",
				"∞": "vo cuc",
				"♥": "yeu",
				"&": "va",
				"|": "hoac",
				"<": "nho hon",
				">": "lon hon",
				"∑": "tong",
				"¤": "tien te"
			}
		}, s = [
			";",
			"?",
			":",
			"@",
			"&",
			"=",
			"+",
			"$",
			",",
			"/"
		].join(""), c = [
			";",
			"?",
			":",
			"@",
			"&",
			"=",
			"+",
			"$",
			","
		].join(""), l = [
			".",
			"!",
			"~",
			"*",
			"'",
			"(",
			")"
		].join(""), u = function(e, t) {
			var u = "-", d = "", p = "", te = !0, m = {}, h, g, _, v, y, b, x, S, C, w, T, E, D, O, k = "";
			if (typeof e != "string") return "";
			if (typeof t == "string" && (u = t), x = o.en, S = a.en, typeof t == "object") for (T in h = t.maintainCase || !1, m = t.custom && typeof t.custom == "object" ? t.custom : m, _ = +t.truncate > 1 && t.truncate || !1, v = t.uric || !1, y = t.uricNoSlash || !1, b = t.mark || !1, te = t.symbols !== !1 && t.lang !== !1, u = t.separator || u, v && (k += s), y && (k += c), b && (k += l), x = t.lang && o[t.lang] && te ? o[t.lang] : te ? o.en : {}, S = t.lang && a[t.lang] ? a[t.lang] : t.lang === !1 || t.lang === !0 ? {} : a.en, t.titleCase && typeof t.titleCase.length == "number" && Array.prototype.toString.call(t.titleCase) ? (t.titleCase.forEach(function(e) {
				m[e + ""] = e + "";
			}), g = !0) : g = !!t.titleCase, t.custom && typeof t.custom.length == "number" && Array.prototype.toString.call(t.custom) && t.custom.forEach(function(e) {
				m[e + ""] = e + "";
			}), Object.keys(m).forEach(function(t) {
				var n = t.length > 1 ? RegExp("\\b" + f(t) + "\\b", "gi") : new RegExp(f(t), "gi");
				e = e.replace(n, m[t]);
			}), m) k += T;
			for (k += u, k = f(k), e = e.replace(/(^\s+|\s+$)/g, ""), D = !1, O = !1, w = 0, E = e.length; w < E; w++) T = e[w], ee(T, m) ? D = !1 : S[T] ? (T = D && S[T].match(/[A-Za-z0-9]/) ? " " + S[T] : S[T], D = !1) : T in n ? (w + 1 < E && r.indexOf(e[w + 1]) >= 0 ? (p += T, T = "") : O === !0 ? (T = i[p] + n[T], p = "") : T = D && n[T].match(/[A-Za-z0-9]/) ? " " + n[T] : n[T], D = !1, O = !1) : T in i ? (p += T, T = "", w === E - 1 && (T = i[p]), O = !0) : x[T] && !(v && s.indexOf(T) !== -1) && !(y && c.indexOf(T) !== -1) ? (T = D || d.substr(-1).match(/[A-Za-z0-9]/) ? u + x[T] : x[T], T += e[w + 1] !== void 0 && e[w + 1].match(/[A-Za-z0-9]/) ? u : "", D = !0) : (O === !0 ? (T = i[p] + T, p = "", O = !1) : D && (/[A-Za-z0-9]/.test(T) || d.substr(-1).match(/A-Za-z0-9]/)) && (T = " " + T), D = !1), d += T.replace(RegExp("[^\\w\\s" + k + "_-]", "g"), u);
			return g && (d = d.replace(/(\w)(\S*)/g, function(e, t, n) {
				var r = t.toUpperCase() + (n === null ? "" : n);
				return Object.keys(m).indexOf(r.toLowerCase()) < 0 ? r : r.toLowerCase();
			})), d = d.replace(/\s+/g, u).replace(RegExp("\\" + u + "+", "g"), u).replace(RegExp("(^\\" + u + "+|\\" + u + "+$)", "g"), ""), _ && d.length > _ && (C = d.charAt(_) === u, d = d.slice(0, _), C || (d = d.slice(0, d.lastIndexOf(u)))), !h && !g && (d = d.toLowerCase()), d;
		}, d = function(e) {
			return function(t) {
				return u(t, e);
			};
		}, f = function(e) {
			return e.replace(/[-\\^$*+?.()|[\]{}\/]/g, "\\$&");
		}, ee = function(e, t) {
			for (var n in t) if (t[n] === e) return !0;
		};
		if (t !== void 0 && t.exports) t.exports = u, t.exports.createSlug = d;
		else if (typeof define < "u" && define.amd) define([], function() {
			return u;
		});
		else try {
			if (e.getSlug || e.createSlug) throw "speakingurl: globals exists /(getSlug|createSlug)/";
			e.getSlug = u, e.createSlug = d;
		} catch {}
	})(e);
}));
(/* @__PURE__ */ Ce(((e, t) => {
	t.exports = cn();
})))(), M.__VUE_DEVTOOLS_NEXT_APP_RECORD_INFO__ ??= {
	id: 0,
	appIds: /* @__PURE__ */ new Set()
};
function ln(e) {
	R.highPerfModeEnabled = e ?? !R.highPerfModeEnabled, !e && L.value && Qt(L.value.app);
}
function un(e) {
	R.devtoolsClientDetected = {
		...R.devtoolsClientDetected,
		...e
	}, ln(!Object.values(R.devtoolsClientDetected).some(Boolean));
}
M.__VUE_DEVTOOLS_UPDATE_CLIENT_DETECTED__ ??= un;
var dn = class {
	constructor() {
		this.keyToValue = /* @__PURE__ */ new Map(), this.valueToKey = /* @__PURE__ */ new Map();
	}
	set(e, t) {
		this.keyToValue.set(e, t), this.valueToKey.set(t, e);
	}
	getByKey(e) {
		return this.keyToValue.get(e);
	}
	getByValue(e) {
		return this.valueToKey.get(e);
	}
	clear() {
		this.keyToValue.clear(), this.valueToKey.clear();
	}
}, fn = class {
	constructor(e) {
		this.generateIdentifier = e, this.kv = new dn();
	}
	register(e, t) {
		this.kv.getByValue(e) || (t ||= this.generateIdentifier(e), this.kv.set(t, e));
	}
	clear() {
		this.kv.clear();
	}
	getIdentifier(e) {
		return this.kv.getByValue(e);
	}
	getValue(e) {
		return this.kv.getByKey(e);
	}
}, pn = class extends fn {
	constructor() {
		super((e) => e.name), this.classToAllowedProps = /* @__PURE__ */ new Map();
	}
	register(e, t) {
		typeof t == "object" ? (t.allowProps && this.classToAllowedProps.set(e, t.allowProps), super.register(e, t.identifier)) : super.register(e, t);
	}
	getAllowedProps(e) {
		return this.classToAllowedProps.get(e);
	}
};
function mn(e) {
	if ("values" in Object) return Object.values(e);
	let t = [];
	for (let n in e) e.hasOwnProperty(n) && t.push(e[n]);
	return t;
}
function hn(e, t) {
	let n = mn(e);
	if ("find" in n) return n.find(t);
	let r = n;
	for (let e = 0; e < r.length; e++) {
		let n = r[e];
		if (t(n)) return n;
	}
}
function gn(e, t) {
	Object.entries(e).forEach(([e, n]) => t(n, e));
}
function _n(e, t) {
	return e.indexOf(t) !== -1;
}
function vn(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (t(r)) return r;
	}
}
var yn = class {
	constructor() {
		this.transfomers = {};
	}
	register(e) {
		this.transfomers[e.name] = e;
	}
	findApplicable(e) {
		return hn(this.transfomers, (t) => t.isApplicable(e));
	}
	findByName(e) {
		return this.transfomers[e];
	}
}, bn = (e) => Object.prototype.toString.call(e).slice(8, -1), xn = (e) => e === void 0, Sn = (e) => e === null, Cn = (e) => typeof e != "object" || !e || e === Object.prototype ? !1 : Object.getPrototypeOf(e) === null || Object.getPrototypeOf(e) === Object.prototype, wn = (e) => Cn(e) && Object.keys(e).length === 0, H = (e) => Array.isArray(e), Tn = (e) => typeof e == "string", En = (e) => typeof e == "number" && !isNaN(e), Dn = (e) => typeof e == "boolean", On = (e) => e instanceof RegExp, kn = (e) => e instanceof Map, An = (e) => e instanceof Set, jn = (e) => bn(e) === "Symbol", Mn = (e) => e instanceof Date && !isNaN(e.valueOf()), Nn = (e) => e instanceof Error, Pn = (e) => typeof e == "number" && isNaN(e), Fn = (e) => Dn(e) || Sn(e) || xn(e) || En(e) || Tn(e) || jn(e), In = (e) => typeof e == "bigint", Ln = (e) => e === Infinity || e === -Infinity, Rn = (e) => ArrayBuffer.isView(e) && !(e instanceof DataView), zn = (e) => e instanceof URL, Bn = (e) => e.replace(/\./g, "\\."), Vn = (e) => e.map(String).map(Bn).join("."), Hn = (e) => {
	let t = [], n = "";
	for (let r = 0; r < e.length; r++) {
		let i = e.charAt(r);
		if (i === "\\" && e.charAt(r + 1) === ".") {
			n += ".", r++;
			continue;
		}
		if (i === ".") {
			t.push(n), n = "";
			continue;
		}
		n += i;
	}
	let r = n;
	return t.push(r), t;
};
function U(e, t, n, r) {
	return {
		isApplicable: e,
		annotation: t,
		transform: n,
		untransform: r
	};
}
var Un = [
	U(xn, "undefined", () => null, () => void 0),
	U(In, "bigint", (e) => e.toString(), (e) => typeof BigInt < "u" ? BigInt(e) : (console.error("Please add a BigInt polyfill."), e)),
	U(Mn, "Date", (e) => e.toISOString(), (e) => new Date(e)),
	U(Nn, "Error", (e, t) => {
		let n = {
			name: e.name,
			message: e.message
		};
		return t.allowedErrorProps.forEach((t) => {
			n[t] = e[t];
		}), n;
	}, (e, t) => {
		let n = Error(e.message);
		return n.name = e.name, n.stack = e.stack, t.allowedErrorProps.forEach((t) => {
			n[t] = e[t];
		}), n;
	}),
	U(On, "regexp", (e) => "" + e, (e) => {
		let t = e.slice(1, e.lastIndexOf("/")), n = e.slice(e.lastIndexOf("/") + 1);
		return new RegExp(t, n);
	}),
	U(An, "set", (e) => [...e.values()], (e) => new Set(e)),
	U(kn, "map", (e) => [...e.entries()], (e) => new Map(e)),
	U((e) => Pn(e) || Ln(e), "number", (e) => Pn(e) ? "NaN" : e > 0 ? "Infinity" : "-Infinity", Number),
	U((e) => e === 0 && 1 / e == -Infinity, "number", () => "-0", Number),
	U(zn, "URL", (e) => e.toString(), (e) => new URL(e))
];
function Wn(e, t, n, r) {
	return {
		isApplicable: e,
		annotation: t,
		transform: n,
		untransform: r
	};
}
var Gn = Wn((e, t) => jn(e) ? !!t.symbolRegistry.getIdentifier(e) : !1, (e, t) => ["symbol", t.symbolRegistry.getIdentifier(e)], (e) => e.description, (e, t, n) => {
	let r = n.symbolRegistry.getValue(t[1]);
	if (!r) throw Error("Trying to deserialize unknown symbol");
	return r;
}), Kn = [
	Int8Array,
	Uint8Array,
	Int16Array,
	Uint16Array,
	Int32Array,
	Uint32Array,
	Float32Array,
	Float64Array,
	Uint8ClampedArray
].reduce((e, t) => (e[t.name] = t, e), {}), qn = Wn(Rn, (e) => ["typed-array", e.constructor.name], (e) => [...e], (e, t) => {
	let n = Kn[t[1]];
	if (!n) throw Error("Trying to deserialize unknown typed array");
	return new n(e);
});
function Jn(e, t) {
	return e?.constructor ? !!t.classRegistry.getIdentifier(e.constructor) : !1;
}
var Yn = Wn(Jn, (e, t) => ["class", t.classRegistry.getIdentifier(e.constructor)], (e, t) => {
	let n = t.classRegistry.getAllowedProps(e.constructor);
	if (!n) return { ...e };
	let r = {};
	return n.forEach((t) => {
		r[t] = e[t];
	}), r;
}, (e, t, n) => {
	let r = n.classRegistry.getValue(t[1]);
	if (!r) throw Error(`Trying to deserialize unknown class '${t[1]}' - check https://github.com/blitz-js/superjson/issues/116#issuecomment-773996564`);
	return Object.assign(Object.create(r.prototype), e);
}), Xn = Wn((e, t) => !!t.customTransformerRegistry.findApplicable(e), (e, t) => ["custom", t.customTransformerRegistry.findApplicable(e).name], (e, t) => t.customTransformerRegistry.findApplicable(e).serialize(e), (e, t, n) => {
	let r = n.customTransformerRegistry.findByName(t[1]);
	if (!r) throw Error("Trying to deserialize unknown custom value");
	return r.deserialize(e);
}), Zn = [
	Yn,
	Gn,
	Xn,
	qn
], Qn = (e, t) => {
	let n = vn(Zn, (n) => n.isApplicable(e, t));
	if (n) return {
		value: n.transform(e, t),
		type: n.annotation(e, t)
	};
	let r = vn(Un, (n) => n.isApplicable(e, t));
	if (r) return {
		value: r.transform(e, t),
		type: r.annotation
	};
}, $n = {};
Un.forEach((e) => {
	$n[e.annotation] = e;
});
var er = (e, t, n) => {
	if (H(t)) switch (t[0]) {
		case "symbol": return Gn.untransform(e, t, n);
		case "class": return Yn.untransform(e, t, n);
		case "custom": return Xn.untransform(e, t, n);
		case "typed-array": return qn.untransform(e, t, n);
		default: throw Error("Unknown transformation: " + t);
	}
	else {
		let r = $n[t];
		if (!r) throw Error("Unknown transformation: " + t);
		return r.untransform(e, n);
	}
}, tr = (e, t) => {
	if (t > e.size) throw Error("index out of bounds");
	let n = e.keys();
	for (; t > 0;) n.next(), t--;
	return n.next().value;
};
function nr(e) {
	if (_n(e, "__proto__")) throw Error("__proto__ is not allowed as a property");
	if (_n(e, "prototype")) throw Error("prototype is not allowed as a property");
	if (_n(e, "constructor")) throw Error("constructor is not allowed as a property");
}
var rr = (e, t) => {
	nr(t);
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (An(e)) e = tr(e, +r);
		else if (kn(e)) {
			let i = +r, a = +t[++n] == 0 ? "key" : "value", o = tr(e, i);
			switch (a) {
				case "key":
					e = o;
					break;
				case "value": e = e.get(o);
			}
		} else e = e[r];
	}
	return e;
}, ir = (e, t, n) => {
	if (nr(t), t.length === 0) return n(e);
	let r = e;
	for (let e = 0; e < t.length - 1; e++) {
		let n = t[e];
		if (H(r)) {
			let e = +n;
			r = r[e];
		} else if (Cn(r)) r = r[n];
		else if (An(r)) {
			let e = +n;
			r = tr(r, e);
		} else if (kn(r)) {
			if (e === t.length - 2) break;
			let i = +n, a = +t[++e] == 0 ? "key" : "value", o = tr(r, i);
			switch (a) {
				case "key":
					r = o;
					break;
				case "value": r = r.get(o);
			}
		}
	}
	let i = t[t.length - 1];
	if (H(r) ? r[+i] = n(r[+i]) : Cn(r) && (r[i] = n(r[i])), An(r)) {
		let e = tr(r, +i), t = n(e);
		e !== t && (r.delete(e), r.add(t));
	}
	if (kn(r)) {
		let e = +t[t.length - 2], a = tr(r, e);
		switch (+i == 0 ? "key" : "value") {
			case "key": {
				let e = n(a);
				r.set(e, r.get(a)), e !== a && r.delete(a);
				break;
			}
			case "value": r.set(a, n(r.get(a)));
		}
	}
	return e;
};
function ar(e, t, n = []) {
	if (!e) return;
	if (!H(e)) {
		gn(e, (e, r) => ar(e, t, [...n, ...Hn(r)]));
		return;
	}
	let [r, i] = e;
	i && gn(i, (e, r) => {
		ar(e, t, [...n, ...Hn(r)]);
	}), t(r, n);
}
function or(e, t, n) {
	return ar(t, (t, r) => {
		e = ir(e, r, (e) => er(e, t, n));
	}), e;
}
function sr(e, t) {
	function n(t, n) {
		let r = rr(e, Hn(n));
		t.map(Hn).forEach((t) => {
			e = ir(e, t, () => r);
		});
	}
	if (H(t)) {
		let [r, i] = t;
		r.forEach((t) => {
			e = ir(e, Hn(t), () => e);
		}), i && gn(i, n);
	} else gn(t, n);
	return e;
}
var cr = (e, t) => Cn(e) || H(e) || kn(e) || An(e) || Jn(e, t);
function lr(e, t, n) {
	let r = n.get(e);
	r ? r.push(t) : n.set(e, [t]);
}
function ur(e, t) {
	let n = {}, r;
	return e.forEach((e) => {
		if (e.length <= 1) return;
		t || (e = e.map((e) => e.map(String)).sort((e, t) => e.length - t.length));
		let [i, ...a] = e;
		i.length === 0 ? r = a.map(Vn) : n[Vn(i)] = a.map(Vn);
	}), r ? wn(n) ? [r] : [r, n] : wn(n) ? void 0 : n;
}
var dr = (e, t, n, r, i = [], a = [], o = /* @__PURE__ */ new Map()) => {
	let s = Fn(e);
	if (!s) {
		lr(e, i, t);
		let n = o.get(e);
		if (n) return r ? { transformedValue: null } : n;
	}
	if (!cr(e, n)) {
		let t = Qn(e, n), r = t ? {
			transformedValue: t.value,
			annotations: [t.type]
		} : { transformedValue: e };
		return s || o.set(e, r), r;
	}
	if (_n(a, e)) return { transformedValue: null };
	let c = Qn(e, n), l = c?.value ?? e, u = H(l) ? [] : {}, d = {};
	gn(l, (s, c) => {
		if (c === "__proto__" || c === "constructor" || c === "prototype") throw Error(`Detected property ${c}. This is a prototype pollution risk, please remove it from your object.`);
		let l = dr(s, t, n, r, [...i, c], [...a, e], o);
		u[c] = l.transformedValue, H(l.annotations) ? d[c] = l.annotations : Cn(l.annotations) && gn(l.annotations, (e, t) => {
			d[Bn(c) + "." + t] = e;
		});
	});
	let f = wn(d) ? {
		transformedValue: u,
		annotations: c ? [c.type] : void 0
	} : {
		transformedValue: u,
		annotations: c ? [c.type, d] : d
	};
	return s || o.set(e, f), f;
};
function fr(e) {
	return Object.prototype.toString.call(e).slice(8, -1);
}
function pr(e) {
	return fr(e) === "Array";
}
function mr(e) {
	if (fr(e) !== "Object") return !1;
	let t = Object.getPrototypeOf(e);
	return !!t && t.constructor === Object && t === Object.prototype;
}
function hr(e, t, n, r, i) {
	let a = {}.propertyIsEnumerable.call(r, t) ? "enumerable" : "nonenumerable";
	a === "enumerable" && (e[t] = n), i && a === "nonenumerable" && Object.defineProperty(e, t, {
		value: n,
		enumerable: !1,
		writable: !0,
		configurable: !0
	});
}
function gr(e, t = {}) {
	if (pr(e)) return e.map((e) => gr(e, t));
	if (!mr(e)) return e;
	let n = Object.getOwnPropertyNames(e), r = Object.getOwnPropertySymbols(e);
	return [...n, ...r].reduce((n, r) => {
		if (pr(t.props) && !t.props.includes(r)) return n;
		let i = e[r];
		return hr(n, r, gr(i, t), e, t.nonenumerable), n;
	}, {});
}
var W = class {
	constructor({ dedupe: e = !1 } = {}) {
		this.classRegistry = new pn(), this.symbolRegistry = new fn((e) => e.description ?? ""), this.customTransformerRegistry = new yn(), this.allowedErrorProps = [], this.dedupe = e;
	}
	serialize(e) {
		let t = /* @__PURE__ */ new Map(), n = dr(e, t, this, this.dedupe), r = { json: n.transformedValue };
		n.annotations && (r.meta = {
			...r.meta,
			values: n.annotations
		});
		let i = ur(t, this.dedupe);
		return i && (r.meta = {
			...r.meta,
			referentialEqualities: i
		}), r;
	}
	deserialize(e) {
		let { json: t, meta: n } = e, r = gr(t);
		return n?.values && (r = or(r, n.values, this)), n?.referentialEqualities && (r = sr(r, n.referentialEqualities)), r;
	}
	stringify(e) {
		return JSON.stringify(this.serialize(e));
	}
	parse(e) {
		return this.deserialize(JSON.parse(e));
	}
	registerClass(e, t) {
		this.classRegistry.register(e, t);
	}
	registerSymbol(e, t) {
		this.symbolRegistry.register(e, t);
	}
	registerCustom(e, t) {
		this.customTransformerRegistry.register({
			name: t,
			...e
		});
	}
	allowErrorProps(...e) {
		this.allowedErrorProps.push(...e);
	}
};
W.defaultInstance = new W(), W.serialize = W.defaultInstance.serialize.bind(W.defaultInstance), W.deserialize = W.defaultInstance.deserialize.bind(W.defaultInstance), W.stringify = W.defaultInstance.stringify.bind(W.defaultInstance), W.parse = W.defaultInstance.parse.bind(W.defaultInstance), W.registerClass = W.defaultInstance.registerClass.bind(W.defaultInstance), W.registerSymbol = W.defaultInstance.registerSymbol.bind(W.defaultInstance), W.registerCustom = W.defaultInstance.registerCustom.bind(W.defaultInstance), W.allowErrorProps = W.defaultInstance.allowErrorProps.bind(W.defaultInstance), W.serialize, W.deserialize, W.stringify, W.parse, W.registerClass, W.registerCustom, W.registerSymbol, W.allowErrorProps, M.__VUE_DEVTOOLS_KIT_MESSAGE_CHANNELS__ ??= [], M.__VUE_DEVTOOLS_KIT_RPC_CLIENT__ ??= null, M.__VUE_DEVTOOLS_KIT_RPC_SERVER__ ??= null, M.__VUE_DEVTOOLS_KIT_VITE_RPC_CLIENT__ ??= null, M.__VUE_DEVTOOLS_KIT_VITE_RPC_SERVER__ ??= null, M.__VUE_DEVTOOLS_KIT_BROADCAST_RPC_SERVER__ ??= null;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/pinia@4.0.3+42eef49b95ed40b0/node_modules/pinia/dist/pinia.esm-browser.js
var G = typeof window < "u", _r = /*#__PURE__*/ T({
	reporters: [/*#__PURE__*/ x()],
	codes: {
		PINIA_R1001: {
			why: "Directly pass all stores to \"mapStores()\" without putting them in an array. This will fail in production.",
			fix: "Replace mapStores([useAuthStore, useCartStore]) with mapStores(useAuthStore, useCartStore).",
			docs: "https://pinia.vuejs.org/cookbook/options-api.html#Giving-access-to-the-whole-store"
		},
		PINIA_R1002: {
			why: (e) => `A getter cannot have the same name as another state property. Found "${e.name}" in store "${e.id}".`,
			fix: "Rename either the getter or the state property.",
			docs: "https://pinia.vuejs.org/core-concepts/getters.html#Accessing-other-getters"
		},
		PINIA_R1003: {
			why: (e) => `The "state" must be a plain object. Found in store "${e.id}".`,
			fix: "Return a plain object, e.g. avoid state: () => new MyClass().",
			docs: "https://pinia.vuejs.org/core-concepts/state.html#State"
		},
		PINIA_R1004: {
			why: "Pinia instance not found in context. This falls back to the global activePinia, which exposes you to cross-request pollution on the server.",
			fix: "\"useStore()\" is a composable and follows the same rules: call it at the top of setup() (or another composable), or pass the pinia instance explicitly when used outside of a component.",
			docs: "https://pinia.vuejs.org/ssr/#Using-the-store-outside-of-setup-"
		},
		PINIA_R1005: {
			why: (e) => `The store id changed from "${e.from}" to "${e.to}", forcing a reload.`,
			docs: "https://pinia.vuejs.org/cookbook/hot-module-replacement.html#HMR-Hot-Module-Replacement-"
		},
		PINIA_R1006: {
			why: (e) => `Property "${e.key}" of store "${e.id}" is not reactive (not a ref, reactive object, or shallowRef), so storeToRefs() ignores it.`,
			fix: "If it should be reactive state, wrap it with ref(), reactive(), or shallowRef(). If it is an intentional non-reactive property, wrap it with markRaw() so storeToRefs() skips it explicitly.",
			docs: "https://pinia.vuejs.org/core-concepts/plugins.html#Adding-new-external-properties"
		},
		PINIA_R1007: {
			why: (e) => `The same callback was passed to "$subscribe()" of store "${e.id}" more than once. Subscriptions are deduplicated, so the duplicate is ignored.`,
			fix: "Subscribe each callback only once. If you need to resubscribe, call the returned function to remove the previous subscription first, or create a new function.",
			docs: "https://pinia.vuejs.org/core-concepts/state.html#Subscribing-to-the-state"
		}
	}
}), vr, yr = (e) => vr = e, br = Symbol("pinia");
function xr(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var Sr = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function Cr(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function wr(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		kr(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function Tr(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function Er(e) {
	try {
		e.dispatchEvent(new MouseEvent("click"));
	} catch {
		let t = new MouseEvent("click", {
			bubbles: !0,
			cancelable: !0,
			view: window,
			detail: 0,
			screenX: 80,
			screenY: 20,
			clientX: 80,
			clientY: 20,
			ctrlKey: !1,
			altKey: !1,
			shiftKey: !1,
			metaKey: !1,
			button: 0,
			relatedTarget: null
		});
		e.dispatchEvent(t);
	}
}
var Dr = typeof navigator == "object" ? navigator : { userAgent: "" }, Or = /Macintosh/.test(Dr.userAgent) && /AppleWebKit/.test(Dr.userAgent) && !/Safari/.test(Dr.userAgent), kr = G ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !Or ? Ar : "msSaveOrOpenBlob" in Dr ? jr : Mr : () => {};
function Ar(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? Er(r) : Tr(r.href) ? wr(e, t, n) : (r.target = "_blank", Er(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		Er(r);
	}, 0));
}
function jr(e, t = "download", n) {
	if (typeof e == "string") {
		if (Tr(e)) wr(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				Er(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(Cr(e, n), t);
}
function Mr(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return wr(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(Sr.HTMLElement)) || "safari" in Sr, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || Or) && typeof FileReader < "u") {
		let t = new FileReader();
		t.onloadend = function() {
			let e = t.result;
			if (typeof e != "string") throw r = null, Error("Wrong reader.result type");
			e = o ? e : e.replace(/^data:[^;]*;/, "data:attachment/file;"), r ? r.location.href = e : location.assign(e), r = null;
		}, t.readAsDataURL(e);
	} else {
		let t = URL.createObjectURL(e);
		r ? r.location.assign(t) : location.href = t, r = null, setTimeout(function() {
			URL.revokeObjectURL(t);
		}, 4e4);
	}
}
function K(e, t) {
	let n = "🍍 " + e;
	t === "error" ? console.error(n) : t === "warn" ? console.warn(n) : console.debug(n);
}
function Nr(e) {
	return "_a" in e && "install" in e;
}
function Pr(t, n) {
	let r = e(t)[n];
	return m(r) && !ee(r);
}
function Fr() {
	if (!("clipboard" in navigator)) return K("Your browser doesn't support the Clipboard API", "error"), !0;
}
function Ir(e) {
	return e instanceof Error && e.message.toLowerCase().includes("document is not focused") ? (K("You need to activate the \"Emulate a focused page\" setting in the \"Rendering\" panel of devtools.", "warn"), !0) : !1;
}
async function Lr(e) {
	if (!Fr()) try {
		await navigator.clipboard.writeText(JSON.stringify(e.state.value)), K("Global state copied to clipboard.");
	} catch (e) {
		if (Ir(e)) return;
		K("Failed to serialize the state. Check the console for more details.", "error"), console.error(e);
	}
}
async function Rr(e) {
	if (!Fr()) try {
		Hr(e, JSON.parse(await navigator.clipboard.readText())), K("Global state pasted from clipboard.");
	} catch (e) {
		if (Ir(e)) return;
		K("Failed to deserialize the state from clipboard. Check the console for more details.", "error"), console.error(e);
	}
}
async function zr(e) {
	try {
		kr(new Blob([JSON.stringify(e.state.value)], { type: "text/plain;charset=utf-8" }), "pinia-state.json");
	} catch (e) {
		K("Failed to export the state as JSON. Check the console for more details.", "error"), console.error(e);
	}
}
var q;
function Br() {
	q || (q = document.createElement("input"), q.type = "file", q.accept = ".json");
	function e() {
		return new Promise((e, t) => {
			q.onchange = async () => {
				let t = q.files;
				if (!t) return e(null);
				let n = t.item(0);
				return e(n ? {
					text: await n.text(),
					file: n
				} : null);
			}, q.oncancel = () => e(null), q.onerror = t, q.click();
		});
	}
	return e;
}
async function Vr(e) {
	try {
		let t = await Br()();
		if (!t) return;
		let { text: n, file: r } = t;
		Hr(e, JSON.parse(n)), K(`Global state imported from "${r.name}".`);
	} catch (e) {
		K("Failed to import the state from JSON. Check the console for more details.", "error"), console.error(e);
	}
}
function Hr(e, t) {
	for (let n in t) {
		let r = e.state.value[n];
		r ? Object.assign(r, t[n]) : e.state.value[n] = t[n];
	}
}
function J(e) {
	return { _custom: { display: e } };
}
var Ur = "🍍 Pinia (root)", Wr = "_root";
function Gr(e) {
	return Nr(e) ? {
		id: Wr,
		label: Ur
	} : {
		id: e.$id,
		label: e.$id
	};
}
function Kr(e) {
	if (Nr(e)) {
		let t = Array.from(e._s.keys()), n = e._s;
		return {
			state: t.map((t) => ({
				editable: !0,
				key: t,
				value: e.state.value[t]
			})),
			getters: t.filter((e) => n.get(e)._getters).map((e) => {
				let t = n.get(e);
				return {
					editable: !1,
					key: e,
					value: t._getters.reduce((e, n) => (e[n] = t[n], e), {})
				};
			})
		};
	}
	let t = { state: Object.keys(e.$state).map((t) => ({
		editable: !0,
		key: t,
		value: e.$state[t]
	})) };
	return e._getters && e._getters.length && (t.getters = e._getters.map((t) => ({
		editable: Pr(e, t),
		key: t,
		value: e[t]
	}))), e._customProperties.size && (t.customProperties = Array.from(e._customProperties).map((t) => ({
		editable: !0,
		key: t,
		value: e[t]
	}))), t;
}
function qr(e) {
	return e ? Array.isArray(e) ? e.reduce((e, t) => (e.keys.push(t.key), e.operations.push(t.type), e.oldValue[t.key] = t.oldValue, e.newValue[t.key] = t.newValue, e), {
		oldValue: {},
		keys: [],
		operations: [],
		newValue: {}
	}) : {
		operation: J(e.type),
		key: J(e.key),
		oldValue: e.oldValue,
		newValue: e.newValue
	} : {};
}
function Jr(e) {
	switch (e) {
		case "direct": return "mutation";
		case "patch function": return "$patch";
		case "patch object": return "$patch";
		default: return "unknown";
	}
}
var Yr = !0, Xr = [], Y = "pinia:mutations", X = "pinia", { assign: Zr } = Object, Qr = (e) => "🍍 " + e;
function $r(t, n) {
	Xt({
		id: "dev.esm.pinia",
		label: "Pinia 🍍",
		logo: "https://pinia.vuejs.org/logo.svg",
		packageName: "pinia",
		homepage: "https://pinia.vuejs.org",
		componentStateTypes: Xr,
		app: t
	}, (r) => {
		typeof r.now != "function" && K("You seem to be using an outdated version of Vue Devtools. Are you still using the Beta release instead of the stable one? You can find the links at https://devtools.vuejs.org/guide/installation.html."), r.addTimelineLayer({
			id: Y,
			label: "Pinia 🍍",
			color: 15064968
		}), r.addInspector({
			id: X,
			label: "Pinia 🍍",
			icon: "storage",
			treeFilterPlaceholder: "Search stores",
			actions: [
				{
					icon: "content_copy",
					action: () => {
						Lr(n);
					},
					tooltip: "Serialize and copy the state"
				},
				{
					icon: "content_paste",
					action: async () => {
						await Rr(n), r.sendInspectorTree(X), r.sendInspectorState(X);
					},
					tooltip: "Replace the state with the content of your clipboard"
				},
				{
					icon: "save",
					action: () => {
						zr(n);
					},
					tooltip: "Save the state as a JSON file"
				},
				{
					icon: "folder_open",
					action: async () => {
						await Vr(n), r.sendInspectorTree(X), r.sendInspectorState(X);
					},
					tooltip: "Import the state from a JSON file"
				}
			],
			nodeActions: [{
				icon: "restore",
				tooltip: "Reset the state (with \"$reset\")",
				action: (e) => {
					let t = n._s.get(e);
					t ? typeof t.$reset == "function" ? (t.$reset(), K(`Store "${e}" reset.`)) : K(`Cannot reset "${e}" store because it doesn't have a "$reset" method implemented.`, "warn") : K(`Cannot reset "${e}" store because it wasn't found.`, "warn");
				}
			}]
		}), r.on.inspectComponent((t) => {
			let n = t.componentInstance && t.componentInstance.proxy;
			if (n && n._pStores) {
				let n = t.componentInstance.proxy._pStores;
				Object.values(n).forEach((n) => {
					t.instanceData.state.push({
						type: Qr(n.$id),
						key: "state",
						editable: !0,
						value: n._isOptionsAPI ? { _custom: {
							value: e(n.$state),
							actions: [{
								icon: "restore",
								tooltip: "Reset the state of this store",
								action: () => n.$reset()
							}]
						} } : Object.keys(n.$state).reduce((e, t) => (e[t] = n.$state[t], e), {})
					}), n._getters && n._getters.length && t.instanceData.state.push({
						type: Qr(n.$id),
						key: "getters",
						editable: !1,
						value: n._getters.reduce((e, t) => {
							try {
								e[t] = n[t];
							} catch (n) {
								e[t] = n;
							}
							return e;
						}, {})
					});
				});
			}
		}), r.on.getInspectorTree((e) => {
			if (e.app === t && e.inspectorId === X) {
				let t = [n];
				t = t.concat(Array.from(n._s.values())), e.rootNodes = (e.filter ? t.filter((t) => "$id" in t ? t.$id.toLowerCase().includes(e.filter.toLowerCase()) : Ur.toLowerCase().includes(e.filter.toLowerCase())) : t).map(Gr);
			}
		}), globalThis.$pinia = n, r.on.getInspectorState((r) => {
			if (r.app === t && r.inspectorId === X) {
				let t = r.nodeId === "_root" ? n : n._s.get(r.nodeId);
				if (!t) return;
				t && (r.nodeId !== "_root" && (globalThis.$store = e(t)), r.state = Kr(t));
			}
		}), r.on.editInspectorState((e) => {
			if (e.app === t && e.inspectorId === X) {
				let t = e.nodeId === "_root" ? n : n._s.get(e.nodeId);
				if (!t) return K(`store "${e.nodeId}" not found`, "error");
				let { path: r } = e;
				Nr(t) ? r.unshift("state") : (r.length !== 1 || !t._customProperties.has(r[0]) && !Pr(t, r[0]) || r[0] in t.$state) && r.unshift("$state"), Yr = !1, e.set(t, r, e.state.value), Yr = !0;
			}
		}), r.on.editComponentState((e) => {
			if (e.type.startsWith("🍍")) {
				let t = e.type.replace(/^🍍\s*/, ""), r = n._s.get(t);
				if (!r) return K(`store "${t}" not found`, "error");
				let { path: i } = e;
				if (i[0] !== "state") return K(`Invalid path for store "${t}":\n${i}\nOnly state can be modified.`);
				i[0] = "$state", Yr = !1, e.set(r, i, e.state.value), Yr = !0;
			}
		});
	});
}
function ei(e, t) {
	Xr.includes(Qr(t.$id)) || Xr.push(Qr(t.$id)), Xt({
		id: "dev.esm.pinia",
		label: "Pinia 🍍",
		logo: "https://pinia.vuejs.org/logo.svg",
		packageName: "pinia",
		homepage: "https://pinia.vuejs.org",
		componentStateTypes: Xr,
		app: e,
		settings: { logStoreChanges: {
			label: "Notify about new/deleted stores",
			type: "boolean",
			defaultValue: !0
		} }
	}, (e) => {
		let r = typeof e.now == "function" ? e.now.bind(e) : Date.now;
		t.$onAction(({ after: n, onError: i, name: a, args: o }) => {
			let s = ti++;
			e.addTimelineEvent({
				layerId: Y,
				event: {
					time: r(),
					title: "🛫 " + a,
					subtitle: "start",
					data: {
						store: J(t.$id),
						action: J(a),
						args: o
					},
					groupId: s
				}
			}), n((n) => {
				Z = void 0, e.addTimelineEvent({
					layerId: Y,
					event: {
						time: r(),
						title: "🛬 " + a,
						subtitle: "end",
						data: {
							store: J(t.$id),
							action: J(a),
							args: o,
							result: n
						},
						groupId: s
					}
				});
			}), i((n) => {
				Z = void 0, e.addTimelineEvent({
					layerId: Y,
					event: {
						time: r(),
						logType: "error",
						title: "💥 " + a,
						subtitle: "end",
						data: {
							store: J(t.$id),
							action: J(a),
							args: o,
							error: n
						},
						groupId: s
					}
				});
			});
		}, !0), t._customProperties.forEach((i) => {
			n(() => a(t[i]), (t, n) => {
				e.notifyComponentUpdate(), e.sendInspectorState(X), Yr && e.addTimelineEvent({
					layerId: Y,
					event: {
						time: r(),
						title: "Change",
						subtitle: i,
						data: {
							newValue: t,
							oldValue: n
						},
						groupId: Z
					}
				});
			}, { deep: !0 });
		}), t.$subscribe(({ events: n, type: i }, a) => {
			if (e.notifyComponentUpdate(), e.sendInspectorState(X), !Yr) return;
			let o = {
				time: r(),
				title: Jr(i),
				data: Zr({ store: J(t.$id) }, qr(n)),
				groupId: Z
			};
			i === "patch function" ? o.subtitle = "⤵️" : i === "patch object" ? o.subtitle = "🧩" : n && !Array.isArray(n) && (o.subtitle = n.type), n && (o.data["rawEvent(s)"] = { _custom: {
				display: "DebuggerEvent",
				type: "object",
				tooltip: "raw DebuggerEvent[]",
				value: n
			} }), e.addTimelineEvent({
				layerId: Y,
				event: o
			});
		}, {
			detached: !0,
			flush: "sync"
		});
		let i = t._hotUpdate;
		t._hotUpdate = l((n) => {
			i(n), e.addTimelineEvent({
				layerId: Y,
				event: {
					time: r(),
					title: "🔥 " + t.$id,
					subtitle: "HMR update",
					data: {
						store: J(t.$id),
						info: J("HMR update")
					}
				}
			}), e.notifyComponentUpdate(), e.sendInspectorTree(X), e.sendInspectorState(X);
		});
		let { $dispose: o } = t;
		t.$dispose = () => {
			o(), e.notifyComponentUpdate(), e.sendInspectorTree(X), e.sendInspectorState(X), e.getSettings().logStoreChanges && K(`Disposed "${t.$id}" store 🗑`);
		}, e.notifyComponentUpdate(), e.sendInspectorTree(X), e.sendInspectorState(X), e.getSettings().logStoreChanges && K(`"${t.$id}" store installed 🆕`);
	});
}
var ti = 0, Z;
function ni(t, n, r) {
	let i = n.reduce((n, r) => (n[r] = e(t)[r], n), {});
	for (let e in i) t[e] = function() {
		let n = ti, a = r ? new Proxy(t, {
			get(...e) {
				return Z = n, Reflect.get(...e);
			},
			set(...e) {
				return Z = n, Reflect.set(...e);
			}
		}) : t;
		Z = n;
		let o = i[e].apply(a, arguments);
		return Z = void 0, o;
	};
}
function ri({ app: t, store: n, options: r }) {
	if (!n.$id.startsWith("__hot:")) {
		if (n._isOptionsAPI = !!r.state, !n._p._testing) {
			ni(n, Object.keys(r.actions), n._isOptionsAPI);
			let t = n._hotUpdate;
			e(n)._hotUpdate = function(e) {
				t.apply(this, arguments), ni(n, Object.keys(e._hmrPayload.actions), !!n._isOptionsAPI);
			};
		}
		ei(t, n);
	}
}
function ii() {
	let e = f(!0), t = e.run(() => h({})), n = [], r = [], i = l({
		install(e) {
			yr(i), i._a = e, e.provide(br, i), e.config.globalProperties.$pinia = i, G && $r(e, i), r.forEach((e) => n.push(e)), r = [];
		},
		use(e) {
			return this._a ? n.push(e) : r.push(e), this;
		},
		_p: n,
		_a: null,
		_e: e,
		_s: /* @__PURE__ */ new Map(),
		state: t
	});
	return G && typeof Proxy < "u" && i.use(ri), i;
}
function ai(e, t) {
	for (let n in t) {
		let r = t[n];
		if (!(n in e)) continue;
		let i = e[n];
		e[n] = xr(i) && xr(r) && !m(r) && !c(r) ? ai(i, r) : r;
	}
	return e;
}
var oi = () => {};
function si(e, t, n, r = oi) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && s() && p(i), i;
}
function Q(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var ci = (e) => e(), li = Symbol(), ui = Symbol();
function di(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		e[n] = xr(i) && xr(r) && Object.hasOwn(e, n) && !m(r) && !c(r) ? di(i, r) : r;
	}
	return e;
}
var fi = Symbol("pinia:skipHydration");
function pi(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, fi);
}
var { assign: $ } = Object;
function mi(e) {
	return !!(m(e) && e.effect);
}
function hi(e, t, n, r) {
	let { state: i, actions: a, getters: s } = t, c = n.state.value[e], d;
	function f() {
		!c && !r && 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {});
		let t = o(r ? h(i ? i() : {}).value : n.state.value[e]);
		return $(t, a, Object.keys(s || {}).reduce((r, i) => (i in t && _r.PINIA_R1002({
			name: i,
			id: e
		}), r[i] = l(u(() => {
			yr(n);
			let t = n._s.get(e);
			return s[i].call(t, t);
		})), r), {}));
	}
	return d = gi(e, f, t, n, r, !0), d;
}
function gi(t, r, i = {}, a, o, s) {
	let ee, p = $({ actions: {} }, i);
	/* istanbul ignore if */
	if (!a._e.active) throw Error("Pinia destroyed");
	let _ = { deep: !0 };
	_.onTrigger = (e) => {
		/* istanbul ignore else */
		v ? S = e : v === !1 && !A._hotUpdating && 
		/* istanbul ignore else */
		(Array.isArray(S) ? S.push(e) : console.error("🍍 debuggerEvents should be an array. This is most likely an internal Pinia bug."));
	};
	let v, y, b = /* @__PURE__ */ new Set(), x = /* @__PURE__ */ new Set(), S, C = a.state.value[t];
	!s && !C && !o && 
	/* istanbul ignore if */
	(a.state.value[t] = {});
	let w = /*#__PURE__*/ h({}), T;
	function E(e) {
		let n;
		v = y = !1, S = [], typeof e == "function" ? (e(a.state.value[t]), n = {
			type: "patch function",
			storeId: t,
			events: S
		}) : (di(a.state.value[t], e), n = {
			type: "patch object",
			payload: e,
			storeId: t,
			events: S
		});
		let r = T = Symbol();
		te().then(() => {
			T === r && (v = !0);
		}), y = !0, Q(b, n, a.state.value[t]);
	}
	let D = s ? function() {
		let { state: e } = i, t = e ? e() : {};
		this.$patch((e) => {
			$(e, t);
		});
	} : () => {
		throw Error(`🍍: Store "${t}" is built using the setup syntax and does not implement $reset().`);
	};
	function O() {
		ee.stop(), b.clear(), x.clear(), a._s.delete(t);
	}
	let k = (e, n = "") => {
		if (li in e) return e[ui] = n, e;
		let r = function() {
			yr(a);
			let n = Array.from(arguments), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				i.add(e);
			}
			function c(e) {
				o.add(e);
			}
			Q(x, {
				args: n,
				name: r[ui],
				store: A,
				after: s,
				onError: c
			});
			let l;
			try {
				l = e.apply(this && this.$id === t ? this : A, n);
			} catch (e) {
				throw Q(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (Q(i, e), e)).catch((e) => (Q(o, e), Promise.reject(e))) : (Q(i, l), l);
		};
		return r[li] = !0, r[ui] = n, r;
	}, ne = /*#__PURE__*/ l({
		actions: {},
		getters: {},
		state: [],
		hotState: w
	}), re = {
		_p: a,
		$id: t,
		$onAction: si.bind(null, x),
		$patch: E,
		$reset: D,
		$subscribe(e, r = {}) {
			if (b.has(e)) return _r.PINIA_R1007({ id: t }), oi;
			let i = si(b, e, r.detached, () => o()), o = ee.run(() => n(() => a.state.value[t], (n) => {
				(r.flush === "sync" ? y : v) && e({
					storeId: t,
					type: "direct",
					events: S
				}, n);
			}, $({}, _, r)));
			return i;
		},
		$dispose: O
	}, A = d($({
		_hmrPayload: ne,
		_customProperties: l(/* @__PURE__ */ new Set())
	}, re));
	a._s.set(t, A);
	let j = (a._a && a._a.runWithContext || ci)(() => a._e.run(() => (ee = f()).run(() => r({ action: k }))));
	for (let e in j) {
		let n = j[e];
		m(n) && !mi(n) || c(n) ? (o ? w.value[e] = g(j, e) : s || (C && pi(n) && (m(n) ? n.value = C[e] : ((n instanceof Set || n instanceof Map) && n.clear(), di(n, C[e]))), a.state.value[t][e] = n), ne.state.push(e)) : typeof n == "function" ? (j[e] = o ? n : k(n, e), ne.actions[e] = n, p.actions[e] = n) : mi(n) && (ne.getters[e] = s ? i.getters[e] : n, G && (j._getters ||= l([])).push(e));
	}
	if ($(A, j), $(e(A), j), Object.defineProperty(A, "$state", {
		get: () => o ? w.value : a.state.value[t],
		set: (e) => {
			/* istanbul ignore if */
			if (o) throw Error("cannot set hotState");
			E((t) => {
				$(t, e);
			});
		}
	}), A._hotUpdate = l((e) => {
		A._hotUpdating = !0, e._hmrPayload.state.forEach((t) => {
			if (t in A.$state) {
				let n = e.$state[t], r = A.$state[t];
				s && typeof n == "object" && xr(n) && xr(r) ? ai(n, r) : e.$state[t] = r;
			}
			A[t] = g(e.$state, t);
		}), Object.keys(A.$state).forEach((t) => {
			t in e.$state || delete A[t];
		}), v = !1, y = !1, a.state.value[t] = g(e._hmrPayload, "hotState"), y = !0, te().then(() => {
			v = !0;
		});
		for (let t in e._hmrPayload.actions) {
			let n = e[t];
			A[t] = k(n, t);
		}
		for (let t in e._hmrPayload.getters) {
			let n = e._hmrPayload.getters[t], r = s ? u(() => (yr(a), n.call(A, A))) : n;
			A[t] = r;
		}
		Object.keys(A._hmrPayload.getters).forEach((t) => {
			t in e._hmrPayload.getters || delete A[t];
		}), Object.keys(A._hmrPayload.actions).forEach((t) => {
			t in e._hmrPayload.actions || delete A[t];
		}), A._hmrPayload = e._hmrPayload, A._getters = e._getters, A._hotUpdating = !1;
	}), G) {
		let e = {
			writable: !0,
			configurable: !0,
			enumerable: !1
		};
		[
			"_p",
			"_hmrPayload",
			"_getters",
			"_customProperties"
		].forEach((t) => {
			Object.defineProperty(A, t, $({ value: A[t] }, e));
		});
	}
	return a._p.forEach((e) => {
		let n = ee.run(() => e({
			store: A,
			app: a._a,
			pinia: a,
			options: p
		}));
		/* istanbul ignore else */
		G && Object.keys(n || {}).forEach((e) => A._customProperties.add(e));
		for (let e in n) {
			let r = n[e];
			typeof r == "object" && !m(r) && !c(r) && !r?.__v_skip && _r.PINIA_R1006({
				key: e,
				id: t
			});
		}
		$(A, n);
	}), A.$state && typeof A.$state == "object" && typeof A.$state.constructor == "function" && !A.$state.constructor.toString().includes("[native code]") && _r.PINIA_R1003({ id: A.$id }), C && s && i.hydrate && i.hydrate(A.$state, C), v = !0, y = !0, A;
}
function _i(e, n, a) {
	let o, s = typeof n == "function";
	o = s ? a : n;
	function c(a, l) {
		let u = t();
		if (a ||= u ? r(br, null) : null, a && yr(a), !vr) throw Error("[🍍]: \"getActivePinia()\" was called but there was no active Pinia. Are you trying to use a store before calling \"app.use(pinia)\"?\nSee https://pinia.vuejs.org/core-concepts/outside-component-usage.html for help.\nThis will fail in production.");
		a = vr, a._s.has(e) || (s ? gi(e, n, o, a) : hi(e, o, a), c._pinia = a);
		let d = a._s.get(e);
		if (l) {
			let t = "__hot:" + e, r = s ? gi(t, n, o, a, !0) : hi(t, $({}, o), a, !0);
			l._hotUpdate(r), delete a.state.value[t], a._s.delete(t);
		}
		if (G) {
			let t = i();
			if (t && t.proxy && !l) {
				let n = t.proxy, r = "_pStores" in n ? n._pStores : n._pStores = {};
				r[e] = d;
			}
		}
		return d;
	}
	return c.$id = e, c;
}
function vi(t) {
	let n = e(t), r = {};
	for (let e in n) {
		let i = n[e];
		i?.effect ? r[e] = u({
			get: () => t[e],
			set(n) {
				t[e] = n;
			}
		}) : (m(i) || c(i)) && (r[e] = g(t, e));
	}
	return r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/stores/workspace.ts
var yi = _i("workspace", () => {
	let e = h(null), t = h([]), n = h(!1), r = h(!1), i = h(!1), a = h(null);
	async function o(e, t, n, r = e) {
		let { data: i } = await v.get("/api/workspaces/check", {
			params: { directory: e },
			headers: { "x-toonflow-workspace": "1" },
			signal: n
		});
		if (n?.throwIfAborted(), i.code !== 200 || !i.data?.directory) throw Error(i.message || _("工作目录校验失败"));
		let a = i.data.directory;
		return {
			directory: a,
			name: a.split(/[\\/]/).filter(Boolean).at(-1) || a,
			lastOpenedAt: Date.now()
		};
	}
	async function s(t, n = t, r) {
		e.value = await o(t, void 0, r, n), a.value = null;
	}
	function c(n, r) {
		let i = t.value.find((e) => e.directory === n);
		i && r.trim() && (i.name = r.trim(), e.value?.directory === n && (e.value = i));
	}
	function l(n) {
		t.value = t.value.filter((e) => e.directory !== n), e.value?.directory === n && (e.value = null);
	}
	return {
		project: e,
		projectList: t,
		projectLoading: n,
		projectLoadingDrawn: r,
		projectLoadingVisible: i,
		pendingAgentMessage: a,
		addProject: o,
		openProject: s,
		renameProject: c,
		removeProject: l
	};
}, { persist: !1 });
//#endregion
export { vi as i, ii as n, _i as r, yi as t };

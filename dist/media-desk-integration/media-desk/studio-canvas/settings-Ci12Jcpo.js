import { En as e, Ht as t, g as n, pn as r, tt as i, vn as a, xn as o } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { i as s, l as c, r as l } from "./vue-3IWJ3Axe.js";
import { t as u } from "./css-CoqusTRR.js";
import { f as d, g as f, h as p, i as m, l as h, m as g, o as _, p as v, r as y, s as b, t as x, u as S } from "./schemas-CkbhCQ-T.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/axios@1.20.0+4e139b56dad1b80a/node_modules/axios/dist/esm/axios.js
function ee(e, t) {
	return function() {
		return e.apply(t, arguments);
	};
}
var { toString: C } = Object.prototype, { getPrototypeOf: w } = Object, { iterator: te, toStringTag: T } = Symbol, E = (({ hasOwnProperty: e }) => (t, n) => e.call(t, n))(Object.prototype), ne = (e) => typeof e == "string" && (e === "__proto__" || e === "constructor" || e === "prototype"), re = (e, t, n) => e === Object.prototype || !n && t === null, D = (e) => {
	if (!Object.isExtensible(e)) return !1;
	let t = Object.getOwnPropertyNames(e);
	return Object.getOwnPropertySymbols && t.push(...Object.getOwnPropertySymbols(e)), t.every((t) => {
		if (ne(t)) return !1;
		let n = Object.getOwnPropertyDescriptor(e, t);
		return !!n && n.configurable && n.writable === !0;
	});
}, O = (e, t) => {
	let n = e, r = [];
	for (; n != null;) {
		if (r.indexOf(n) !== -1) return !1;
		r.push(n);
		let i = w(n);
		if (re(n, i, n === e)) return !1;
		if (E(n, t)) return !0;
		n = i;
	}
	return !1;
}, k = (e, t) => e != null && O(e, t) ? e[t] : void 0, ie = (e) => {
	if (e == null || typeof e != "object" && typeof e != "function") return e;
	let t = w(e);
	if (t === null && D(e)) return e;
	let n = Object.create(null), r = Object.create(null), i = [], a = e;
	for (; a != null && i.indexOf(a) === -1;) {
		i.push(a);
		let o = a === e ? t : w(a);
		if (re(a, o, a === e)) break;
		let s = Object.getOwnPropertyNames(a);
		Object.getOwnPropertySymbols && s.push(...Object.getOwnPropertySymbols(a));
		for (let t of s) ne(t) || E(r, t) || (n[t] = e[t], r[t] = !0);
		a = o;
	}
	return n;
}, A = ((e) => (t) => {
	let n = C.call(t);
	return e[n] || (e[n] = n.slice(8, -1).toLowerCase());
})(Object.create(null)), j = (e) => (e = e.toLowerCase(), (t) => A(t) === e), ae = (e) => (t) => typeof t === e, { isArray: M } = Array, N = ae("undefined");
function P(e) {
	return e !== null && !N(e) && e.constructor !== null && !N(e.constructor) && I(e.constructor.isBuffer) && e.constructor.isBuffer(e);
}
var oe = j("ArrayBuffer");
function se(e) {
	let t;
	return t = typeof ArrayBuffer < "u" && ArrayBuffer.isView ? ArrayBuffer.isView(e) : e && e.buffer && oe(e.buffer), t;
}
var F = ae("string"), I = ae("function"), ce = ae("number"), le = (e) => typeof e == "object" && !!e, ue = (e) => e === !0 || e === !1, de = (e) => {
	if (!le(e)) return !1;
	let t = w(e);
	return (t === null || t === Object.prototype || w(t) === null) && !O(e, T) && !O(e, te);
}, fe = (e) => {
	if (!le(e) || P(e)) return !1;
	try {
		return Object.keys(e).length === 0 && Object.getPrototypeOf(e) === Object.prototype;
	} catch {
		return !1;
	}
}, pe = j("Date"), me = j("File"), he = (e) => !!(e && e.uri !== void 0), ge = (e) => e && e.getParts !== void 0, _e = j("Blob"), ve = j("FileList"), ye = j("Set"), be = (e) => le(e) && I(e.pipe);
function xe() {
	return typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
}
var Se = xe(), Ce = Se.FormData === void 0 ? void 0 : Se.FormData, we = (e) => {
	if (!e) return !1;
	if (Ce && e instanceof Ce) return !0;
	let t = w(e);
	if (!t || t === Object.prototype || !I(e.append)) return !1;
	let n = A(e);
	return n === "formdata" || n === "object" && I(e.toString) && e.toString() === "[object FormData]";
}, Te = j("URLSearchParams"), [Ee, De, Oe, ke] = [
	"ReadableStream",
	"Request",
	"Response",
	"Headers"
].map(j), Ae = (e) => e.trim ? e.trim() : e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, "");
function je(e, t, { allOwnKeys: n = !1 } = {}) {
	if (e == null) return;
	let r, i;
	if (typeof e != "object" && (e = [e]), M(e)) for (r = 0, i = e.length; r < i; r++) t.call(null, e[r], r, e);
	else {
		if (P(e)) return;
		let i = n ? Object.getOwnPropertyNames(e) : Object.keys(e), a = i.length, o;
		for (r = 0; r < a; r++) o = i[r], t.call(null, e[o], o, e);
	}
}
function Me(e, t) {
	if (P(e)) return null;
	t = t.toLowerCase();
	let n = Object.keys(e), r = n.length, i;
	for (; r-- > 0;) if (i = n[r], t === i.toLowerCase()) return i;
	return null;
}
var L = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : global, Ne = (e) => !N(e) && e !== L;
function Pe(...e) {
	let { caseless: t, skipUndefined: n } = Ne(this) && this || {}, r = {}, i = (e, i) => {
		if (i === "__proto__" || i === "constructor" || i === "prototype") return;
		let a = t && typeof i == "string" && Me(r, i) || i, o = E(r, a) ? r[a] : void 0;
		de(o) && de(e) ? r[a] = Pe(o, e) : de(e) ? r[a] = Pe({}, e) : M(e) ? r[a] = e.slice() : (!n || !N(e)) && (r[a] = e);
	};
	for (let t = 0, n = e.length; t < n; t++) {
		let n = e[t];
		if (!n || P(n) || (je(n, i), typeof n != "object" || M(n))) continue;
		let r = Object.getOwnPropertySymbols(n);
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			Ke.call(n, t) && i(n[t], t);
		}
	}
	return r;
}
var Fe = (e, t, n, { allOwnKeys: r } = {}) => (je(t, (t, r) => {
	n && I(t) ? Object.defineProperty(e, r, {
		__proto__: null,
		value: ee(t, n),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : Object.defineProperty(e, r, {
		__proto__: null,
		value: t,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}, { allOwnKeys: r }), e), Ie = (e) => (e.charCodeAt(0) === 65279 && (e = e.slice(1)), e), Le = (e, t, n, r) => {
	e.prototype = Object.create(t.prototype, r), Object.defineProperty(e.prototype, "constructor", {
		__proto__: null,
		value: e,
		writable: !0,
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "super", {
		__proto__: null,
		value: t.prototype
	}), n && Object.assign(e.prototype, n);
}, Re = (e, t, n, r) => {
	let i, a, o, s = {};
	if (t ||= {}, e == null) return t;
	do {
		for (i = Object.getOwnPropertyNames(e), a = i.length; a-- > 0;) o = i[a], (!r || r(o, e, t)) && !s[o] && (t[o] = e[o], s[o] = !0);
		e = n !== !1 && w(e);
	} while (e && (!n || n(e, t)) && e !== Object.prototype);
	return t;
}, ze = (e, t, n) => {
	e = String(e), (n === void 0 || n > e.length) && (n = e.length), n -= t.length;
	let r = e.indexOf(t, n);
	return r !== -1 && r === n;
}, Be = (e) => {
	if (!e) return null;
	if (M(e)) return e;
	let t = e.length;
	if (!ce(t)) return null;
	let n = Array(t);
	for (; t-- > 0;) n[t] = e[t];
	return n;
}, Ve = ((e) => (t) => e && t instanceof e)(typeof Uint8Array < "u" && w(Uint8Array)), He = (e, t) => {
	let n = (e && e[te]).call(e), r;
	for (; (r = n.next()) && !r.done;) {
		let n = r.value;
		t.call(e, n[0], n[1]);
	}
}, Ue = (e, t) => {
	let n, r = [];
	for (; (n = e.exec(t)) !== null;) r.push(n);
	return r;
}, We = j("HTMLFormElement"), Ge = (e) => e.toLowerCase().replace(/[-_\s]([a-z\d])(\w*)/g, function(e, t, n) {
	return t.toUpperCase() + n;
}), { propertyIsEnumerable: Ke } = Object.prototype, qe = j("RegExp"), Je = (e, t) => {
	let n = Object.getOwnPropertyDescriptors(e), r = {};
	je(n, (n, i) => {
		let a;
		(a = t(n, i, e)) !== !1 && (r[i] = a || n);
	}), Object.defineProperties(e, r);
}, Ye = (e) => {
	Je(e, (t, n) => {
		if (I(e) && [
			"arguments",
			"caller",
			"callee"
		].includes(n)) return !1;
		let r = e[n];
		if (I(r)) {
			if (t.enumerable = !1, "writable" in t) {
				t.writable = !1;
				return;
			}
			t.set ||= () => {
				throw Error("Can not rewrite read-only method '" + n + "'");
			};
		}
	});
}, Xe = (e, t) => {
	let n = {}, r = (e) => {
		e.forEach((e) => {
			n[e] = !0;
		});
	};
	return M(e) ? r(e) : r(String(e).split(t)), n;
}, Ze = () => {}, Qe = (e, t) => e != null && Number.isFinite(e = +e) ? e : t;
function $e(e) {
	return !!(e && I(e.append) && e[T] === "FormData" && e[te]);
}
var et = (e) => {
	let t = /* @__PURE__ */ new WeakSet(), n = (e) => {
		if (le(e)) {
			if (t.has(e)) return;
			if (P(e)) return e;
			if (!("toJSON" in e)) {
				t.add(e);
				let r;
				if (ye(e)) {
					r = [];
					for (let t of e) {
						let e = n(t);
						!N(e) && r.push(e);
					}
				} else r = M(e) ? [] : {}, je(e, (e, t) => {
					let i = n(e);
					!N(i) && (r[t] = i);
				});
				return t.delete(e), r;
			}
		}
		return e;
	};
	return n(e);
}, tt = j("AsyncFunction"), nt = (e) => e && (le(e) || I(e)) && I(e.then) && I(e.catch), rt = ((e, t) => e ? setImmediate : t ? ((e, t) => (L.addEventListener("message", ({ source: n, data: r }) => {
	n === L && r === e && t.length && t.shift()();
}, !1), (n) => {
	t.push(n), L.postMessage(e, "*");
}))(`axios@${Math.random()}`, []) : (e) => setTimeout(e))(typeof setImmediate == "function", I(L.postMessage)), it = typeof queueMicrotask < "u" ? queueMicrotask.bind(L) : typeof process < "u" && process.nextTick || rt, at = (e) => e != null && I(e[te]), R = {
	isArray: M,
	isArrayBuffer: oe,
	isBuffer: P,
	isFormData: we,
	isArrayBufferView: se,
	isString: F,
	isNumber: ce,
	isBoolean: ue,
	isObject: le,
	isPlainObject: de,
	isEmptyObject: fe,
	isReadableStream: Ee,
	isRequest: De,
	isResponse: Oe,
	isHeaders: ke,
	isUndefined: N,
	isDate: pe,
	isFile: me,
	isReactNativeBlob: he,
	isReactNative: ge,
	isBlob: _e,
	isRegExp: qe,
	isFunction: I,
	isStream: be,
	isURLSearchParams: Te,
	isTypedArray: Ve,
	isFileList: ve,
	forEach: je,
	merge: Pe,
	extend: Fe,
	trim: Ae,
	stripBOM: Ie,
	inherits: Le,
	toFlatObject: Re,
	kindOf: A,
	kindOfTest: j,
	endsWith: ze,
	toArray: Be,
	forEachEntry: He,
	matchAll: Ue,
	isHTMLForm: We,
	hasOwnProperty: E,
	hasOwnProp: E,
	hasOwnInPrototypeChain: O,
	getSafeProp: k,
	toSafeFlatObject: ie,
	reduceDescriptors: Je,
	freezeMethods: Ye,
	toObjectSet: Xe,
	toCamelCase: Ge,
	noop: Ze,
	toFiniteNumber: Qe,
	findKey: Me,
	global: L,
	isContextDefined: Ne,
	isSpecCompliantForm: $e,
	toJSONObject: et,
	isAsyncFn: tt,
	isThenable: nt,
	setImmediate: rt,
	asap: it,
	isIterable: at,
	isSafeIterable: (e) => e != null && O(e, te) && at(e)
}, ot = R.toObjectSet([
	"age",
	"authorization",
	"content-length",
	"content-type",
	"etag",
	"expires",
	"from",
	"host",
	"if-modified-since",
	"if-unmodified-since",
	"last-modified",
	"location",
	"max-forwards",
	"proxy-authorization",
	"referer",
	"retry-after",
	"user-agent"
]), st = (e) => {
	let t = {}, n, r, i;
	return e && e.split("\n").forEach(function(e) {
		i = e.indexOf(":"), n = e.substring(0, i).trim().toLowerCase(), r = e.substring(i + 1).trim();
		let a = R.hasOwnProp(t, n);
		!n || a && R.hasOwnProp(ot, n) || (n === "set-cookie" ? a ? t[n].push(r) : t[n] = [r] : t[n] = a ? t[n] + ", " + r : r);
	}), t;
};
function ct(e) {
	let t = 0, n = e.length;
	for (; t < n;) {
		let n = e.charCodeAt(t);
		if (n !== 9 && n !== 32) break;
		t += 1;
	}
	for (; n > t;) {
		let t = e.charCodeAt(n - 1);
		if (t !== 9 && t !== 32) break;
		--n;
	}
	return t === 0 && n === e.length ? e : e.slice(t, n);
}
var lt = /* @__PURE__ */ RegExp("[\\u0000-\\u0008\\u000a-\\u001f\\u007f]+", "g"), ut = /* @__PURE__ */ RegExp("[^\\u0009\\u0020-\\u007e\\u0080-\\u00ff]+", "g");
function dt(e, t) {
	return R.isArray(e) ? e.map((e) => dt(e, t)) : ct(String(e).replace(t, ""));
}
var ft = (e) => dt(e, lt), pt = (e) => dt(e, ut);
function mt(e) {
	let t = Object.create(null);
	return R.forEach(e.toJSON(), (e, n) => {
		t[n] = pt(e);
	}), t;
}
var ht = Symbol("internals");
function gt(e) {
	return e && String(e).trim().toLowerCase();
}
function _t(e) {
	return e === !1 || e == null ? e : R.isArray(e) ? e.map(_t) : ft(String(e));
}
function vt(e) {
	let t = Object.create(null), n = /([^\s,;=]+)\s*(?:=\s*([^,;]+))?/g, r;
	for (; r = n.exec(e);) t[r[1]] = r[2];
	return t;
}
var yt = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
function bt(e) {
	let t = 0, n = e.length;
	for (; t < n;) {
		let n = e.charCodeAt(t);
		if (n !== 9 && n !== 32) break;
		t += 1;
	}
	for (; n > t;) {
		let t = e.charCodeAt(n - 1);
		if (t !== 9 && t !== 32) break;
		--n;
	}
	return t === 0 && n === e.length ? e : e.slice(t, n);
}
function xt(e) {
	let t = e.length - 1;
	if (t < 1 || e.charCodeAt(0) !== 34 || e.charCodeAt(t) !== 34) return e;
	let n = "";
	for (let r = 1; r < t; r++) {
		let i = e.charCodeAt(r);
		if (i === 34 || i === 92 && (r += 1, r >= t)) return e;
		n += e[r];
	}
	return n;
}
function St(e) {
	let t = Object.create(null), n = String(e), r = 0, i = !1, a = !1;
	function o(e) {
		let i = bt(n.slice(r, e)), a = i.indexOf("=");
		if (a < 1) return;
		let o = bt(i.slice(0, a));
		if (!yt.test(o)) return;
		let s = o.toLowerCase();
		if (s === "__proto__" || s === "constructor" || s === "prototype") return;
		let c = bt(i.slice(a + 1));
		t[s] = xt(c);
	}
	for (let e = 0; e < n.length; e++) {
		let t = n.charCodeAt(e);
		i ? a ? a = !1 : t === 92 ? a = !0 : t === 34 && (i = !1) : t === 34 ? i = !0 : (t === 44 || t === 59) && (o(e), r = e + 1);
	}
	return o(n.length), t;
}
var Ct = (e) => /^[-_a-zA-Z0-9^`|~,!#$%&'*+.]+$/.test(e.trim());
function wt(e, t, n, r, i) {
	if (R.isFunction(r)) return r.call(this, t, n);
	if (i && (t = n), R.isString(t)) {
		if (R.isString(r)) return t.indexOf(r) !== -1;
		if (R.isRegExp(r)) return r.test(t);
	}
}
function Tt(e) {
	return e.trim().toLowerCase().replace(/([a-z\d])(\w*)/g, (e, t, n) => t.toUpperCase() + n);
}
function Et(e, t) {
	let n = R.toCamelCase(" " + t);
	[
		"get",
		"set",
		"has"
	].forEach((r) => {
		Object.defineProperty(e, r + n, {
			__proto__: null,
			value: function(e, n, i) {
				return this[r].call(this, t, e, n, i);
			},
			configurable: !0
		});
	});
}
var z = class {
	constructor(e) {
		e && this.set(e);
	}
	set(e, t, n) {
		let r = this;
		function i(e, t, n) {
			let i = gt(t);
			if (!i) return;
			let a = R.findKey(r, i);
			(!a || r[a] === void 0 || n === !0 || n === void 0 && r[a] !== !1) && (r[a || t] = _t(e));
		}
		let a = (e, t) => R.forEach(e, (e, n) => i(e, n, t));
		if (R.isPlainObject(e) || e instanceof this.constructor) a(e, t);
		else if (R.isString(e) && (e = e.trim()) && !Ct(e)) a(st(e), t);
		else if (R.isObject(e) && R.isSafeIterable(e)) {
			let n = Object.create(null), r, i;
			for (let t of e) {
				if (!R.isArray(t)) throw TypeError("Object iterator must return a key-value pair");
				i = t[0], R.hasOwnProp(n, i) ? (r = n[i], n[i] = R.isArray(r) ? [...r, t[1]] : [r, t[1]]) : n[i] = t[1];
			}
			a(n, t);
		} else e != null && i(t, e, n);
		return this;
	}
	get(e, t) {
		if (e = gt(e), e) {
			let n = R.findKey(this, e);
			if (n) {
				let e = this[n];
				if (!t) return e;
				if (t === !0) return vt(e);
				if (R.isFunction(t)) return t.call(this, e, n);
				if (R.isRegExp(t)) return t.exec(e);
				throw TypeError("parser must be boolean|regexp|function");
			}
		}
	}
	has(e, t) {
		if (e = gt(e), e) {
			let n = R.findKey(this, e);
			return !(!n || this[n] === void 0 || t && !wt(this, this[n], n, t));
		}
		return !1;
	}
	delete(e, t) {
		let n = this, r = !1;
		function i(e) {
			if (e = gt(e), e) {
				let i = R.findKey(n, e);
				i && (!t || wt(n, n[i], i, t)) && (delete n[i], r = !0);
			}
		}
		return R.isArray(e) ? e.forEach(i) : i(e), r;
	}
	clear(e) {
		let t = Object.keys(this), n = t.length, r = !1;
		for (; n--;) {
			let i = t[n];
			(!e || wt(this, this[i], i, e, !0)) && (delete this[i], r = !0);
		}
		return r;
	}
	normalize(e) {
		let t = this, n = {};
		return R.forEach(this, (r, i) => {
			let a = R.findKey(n, i);
			if (a) {
				t[a] = _t(r), delete t[i];
				return;
			}
			let o = e ? Tt(i) : String(i).trim();
			o !== i && delete t[i], t[o] = _t(r), n[o] = !0;
		}), this;
	}
	concat(...e) {
		return this.constructor.concat(this, ...e);
	}
	toJSON(e) {
		let t = Object.create(null);
		return R.forEach(this, (n, r) => {
			n != null && n !== !1 && (t[r] = e && R.isArray(n) ? n.join(", ") : n);
		}), t;
	}
	[Symbol.iterator]() {
		return Object.entries(this.toJSON())[Symbol.iterator]();
	}
	toString() {
		return Object.entries(this.toJSON()).map(([e, t]) => e + ": " + t).join("\n");
	}
	getSetCookie() {
		let e = this.get("set-cookie");
		return R.isArray(e) ? e : e == null || e === !1 ? [] : [e];
	}
	get [Symbol.toStringTag]() {
		return "AxiosHeaders";
	}
	static from(e) {
		return e instanceof this ? e : new this(e);
	}
	static parseParameters(e) {
		return St(e);
	}
	static concat(e, ...t) {
		let n = new this(e);
		return t.forEach((e) => n.set(e)), n;
	}
	static accessor(e) {
		let t = (this[ht] = this[ht] = { accessors: {} }).accessors, n = this.prototype;
		function r(e) {
			let r = gt(e);
			t[r] || (Et(n, e), t[r] = !0);
		}
		return R.isArray(e) ? e.forEach(r) : r(e), this;
	}
};
z.accessor([
	"Content-Type",
	"Content-Length",
	"Accept",
	"Accept-Encoding",
	"User-Agent",
	"Authorization"
]), R.reduceDescriptors(z.prototype, ({ value: e }, t) => {
	let n = t[0].toUpperCase() + t.slice(1);
	return {
		get: () => e,
		set(e) {
			this[n] = e;
		}
	};
}), R.freezeMethods(z);
var Dt = "[REDACTED ****]";
function Ot(e) {
	if (R.hasOwnProp(e, "toJSON")) return !0;
	let t = Object.getPrototypeOf(e);
	for (; t && t !== Object.prototype;) {
		if (R.hasOwnProp(t, "toJSON")) return !0;
		t = Object.getPrototypeOf(t);
	}
	return !1;
}
function kt(e, t) {
	let n = new Set(t.map((e) => String(e).toLowerCase())), r = [], i = (e) => {
		if (typeof e != "object" || !e || R.isBuffer(e)) return e;
		if (r.indexOf(e) !== -1) return;
		e instanceof z && (e = e.toJSON()), r.push(e);
		let t;
		if (R.isArray(e)) t = [], e.forEach((e, n) => {
			let r = i(e);
			R.isUndefined(r) || (t[n] = r);
		});
		else {
			if (!R.isPlainObject(e) && Ot(e)) return r.pop(), e;
			t = Object.create(null);
			for (let [r, a] of Object.entries(e)) {
				let e = n.has(r.toLowerCase()) ? Dt : i(a);
				R.isUndefined(e) || (t[r] = e);
			}
		}
		return r.pop(), t;
	};
	return i(e);
}
function At(e) {
	try {
		return String(e);
	} catch {
		return "";
	}
}
function jt(e) {
	return e.errors.map((e) => {
		try {
			return e && e.message ? At(e.message) : At(e);
		} catch {
			return "";
		}
	}).filter(Boolean).join("; ") || e.name || "AggregateError";
}
var B = class e extends Error {
	static from(t, n, r, i, a, o) {
		let s = t.message;
		!s && R.isArray(t.errors) && t.errors.length && (s = jt(t));
		let c = new e(s, n || t.code, r, i, a);
		return Object.defineProperty(c, "cause", {
			__proto__: null,
			value: t,
			writable: !0,
			enumerable: !1,
			configurable: !0
		}), c.name = t.name, t.status != null && c.status == null && (c.status = t.status), o && Object.assign(c, o), c;
	}
	constructor(e, t, n, r, i) {
		super(e), Object.defineProperty(this, "message", {
			__proto__: null,
			value: e,
			enumerable: !0,
			writable: !0,
			configurable: !0
		}), this.name = "AxiosError", this.isAxiosError = !0, t && (this.code = t), n && (this.config = n), r && (this.request = r), i && (this.response = i, this.status = i.status);
	}
	toJSON() {
		let e = this.config, t = e && R.hasOwnProp(e, "redact") ? e.redact : void 0, n = R.isArray(t) && t.length > 0 ? kt(e, t) : R.toJSONObject(e);
		return {
			message: this.message,
			name: this.name,
			description: this.description,
			number: this.number,
			fileName: this.fileName,
			lineNumber: this.lineNumber,
			columnNumber: this.columnNumber,
			stack: this.stack,
			config: n,
			code: this.code,
			status: this.status
		};
	}
};
B.ERR_BAD_OPTION_VALUE = "ERR_BAD_OPTION_VALUE", B.ERR_BAD_OPTION = "ERR_BAD_OPTION", B.ECONNABORTED = "ECONNABORTED", B.ETIMEDOUT = "ETIMEDOUT", B.ECONNREFUSED = "ECONNREFUSED", B.ERR_NETWORK = "ERR_NETWORK", B.ERR_FR_TOO_MANY_REDIRECTS = "ERR_FR_TOO_MANY_REDIRECTS", B.ERR_DEPRECATED = "ERR_DEPRECATED", B.ERR_BAD_RESPONSE = "ERR_BAD_RESPONSE", B.ERR_BAD_REQUEST = "ERR_BAD_REQUEST", B.ERR_CANCELED = "ERR_CANCELED", B.ERR_NOT_SUPPORT = "ERR_NOT_SUPPORT", B.ERR_INVALID_URL = "ERR_INVALID_URL", B.ERR_FORM_DATA_DEPTH_EXCEEDED = "ERR_FORM_DATA_DEPTH_EXCEEDED";
var Mt = null, Nt = 100;
function Pt(e) {
	return R.isPlainObject(e) || R.isArray(e);
}
function Ft(e) {
	return R.endsWith(e, "[]") ? e.slice(0, -2) : e;
}
function It(e, t, n) {
	return e ? e.concat(t).map(function(e, t) {
		return e = Ft(e), !n && t ? "[" + e + "]" : e;
	}).join(n ? "." : "") : t;
}
function Lt(e) {
	return R.isArray(e) && !e.some(Pt);
}
var Rt = R.toFlatObject(R, {}, null, function(e) {
	return /^is[A-Z]/.test(e);
});
function zt(e, t, n) {
	if (!R.isObject(e)) throw TypeError("target must be an object");
	t ||= new FormData();
	let r = (e, t) => {
		let r = R.getSafeProp(n, e);
		return R.isUndefined(r) ? t : r;
	}, i = r("metaTokens", !0), a = r("visitor") || h, o = r("dots", !1), s = r("indexes", !1), c = r("Blob") || typeof Blob < "u" && Blob, l = r("maxDepth", Nt), u = c && R.isSpecCompliantForm(t), d = [];
	if (!R.isFunction(a)) throw TypeError("visitor must be a function");
	function f(e) {
		if (e === null) return "";
		if (R.isDate(e)) return e.toISOString();
		if (R.isBoolean(e)) return e.toString();
		if (!u && R.isBlob(e)) throw new B("Blob is not supported. Use a Buffer instead.");
		if (R.isArrayBuffer(e) || R.isTypedArray(e)) {
			if (u && typeof c == "function") return new c([e]);
			throw new B("Blob is not supported. Use a Buffer instead.", B.ERR_NOT_SUPPORT);
		}
		return e;
	}
	function p(e) {
		if (e > l) throw new B("Object is too deeply nested (" + e + " levels). Max depth: " + l, B.ERR_FORM_DATA_DEPTH_EXCEEDED);
	}
	function m(e, t) {
		if (l === Infinity) return JSON.stringify(e);
		let n = [];
		return JSON.stringify(e, function(e, r) {
			if (!R.isObject(r)) return r;
			for (; n.length && n[n.length - 1] !== this;) n.pop();
			return n.push(r), p(t + n.length - 1), r;
		});
	}
	function h(e, n, r) {
		let a = e;
		if (R.isReactNative(t) && R.isReactNativeBlob(e)) return t.append(It(r, n, o), f(e)), !1;
		if (e && !r && typeof e == "object") {
			if (R.endsWith(n, "{}")) n = i ? n : n.slice(0, -2), e = m(e, 1);
			else if (R.isArray(e) && Lt(e) || (R.isFileList(e) || R.endsWith(n, "[]")) && (a = R.toArray(e))) return n = Ft(n), a.forEach(function(e, r) {
				!(R.isUndefined(e) || e === null) && t.append(s === !0 ? It([n], r, o) : s === null ? n : n + "[]", f(e));
			}), !1;
		}
		return Pt(e) ? !0 : (t.append(It(r, n, o), f(e)), !1);
	}
	let g = Object.assign(Rt, {
		defaultVisitor: h,
		convertValue: f,
		isVisitable: Pt
	});
	function _(e, n, r = 0) {
		if (!R.isUndefined(e)) {
			if (p(r), d.indexOf(e) !== -1) throw Error("Circular reference detected in " + n.join("."));
			d.push(e), R.forEach(e, function(e, i) {
				(!(R.isUndefined(e) || e === null) && a.call(t, e, R.isString(i) ? i.trim() : i, n, g)) === !0 && _(e, n ? n.concat(i) : [i], r + 1);
			}), d.pop();
		}
	}
	if (!R.isObject(e)) throw TypeError("data must be an object");
	return _(e), t;
}
function Bt(e) {
	let t = {
		"!": "%21",
		"'": "%27",
		"(": "%28",
		")": "%29",
		"~": "%7E",
		"%20": "+"
	};
	return encodeURIComponent(e).replace(/[!'()~]|%20/g, function(e) {
		return t[e];
	});
}
function Vt(e, t) {
	this._pairs = [], e && zt(e, this, t);
}
var Ht = Vt.prototype;
Ht.append = function(e, t) {
	this._pairs.push([e, t]);
}, Ht.toString = function(e) {
	let t = e ? (t) => e.call(this, t, Bt) : Bt;
	return this._pairs.map(function(e) {
		return t(e[0]) + "=" + t(e[1]);
	}, "").join("&");
};
function Ut(e) {
	return encodeURIComponent(e).replace(/%3A/gi, ":").replace(/%24/g, "$").replace(/%2C/gi, ",").replace(/%20/g, "+");
}
function Wt(e, t, n) {
	if (!t) return e;
	e ||= "";
	let r = R.isFunction(n) ? { serialize: n } : n, i = R.getSafeProp(r, "encode") || Ut, a = R.getSafeProp(r, "serialize"), o;
	if (o = a ? a(t, r) : R.isURLSearchParams(t) ? t.toString() : new Vt(t, r).toString(i), o) {
		let t = e.indexOf("#");
		t !== -1 && (e = e.slice(0, t)), e += (e.indexOf("?") === -1 ? "?" : "&") + o;
	}
	return e;
}
var Gt = Symbol("internals");
function Kt(e) {
	return e ? e.length : 0;
}
function qt(e) {
	if (e) for (; e.length && e[e.length - 1] === null;) e.pop();
}
function Jt(e, t) {
	let n = e.handlers, r = Kt(n);
	n === t.handlersRef ? r !== t.handlersLength && (r ? t.handlerEntries.forEach(function(e, r) {
		n[e.index] !== e.handler && t.handlerEntries.delete(r);
	}) : t.handlerEntries.clear()) : (t.handlersRef = n, t.handlerEntries.clear()), t.handlersLength = r;
}
var Yt = class {
	constructor() {
		this.handlers = [], this[Gt] = {
			handlersRef: this.handlers,
			handlersLength: this.handlers.length,
			handlerEntries: /* @__PURE__ */ new Map(),
			iterationDepth: 0,
			nextId: 0
		};
	}
	use(e, t, n) {
		let r = {
			fulfilled: e,
			rejected: t,
			synchronous: n ? n.synchronous : !1,
			runWhen: n ? n.runWhen : null
		}, i = this[Gt];
		this.handlers ??= [], Jt(this, i);
		let a = i.nextId++;
		return this.handlers.push(r), i.handlerEntries.set(a, {
			handler: r,
			index: this.handlers.length - 1
		}), i.handlersLength = this.handlers.length, a;
	}
	eject(e) {
		let t = this[Gt];
		Jt(this, t);
		let n = t.handlerEntries.get(e);
		if (n) {
			if (t.handlerEntries.delete(e), this.handlers[n.index] !== n.handler) return;
			this.handlers[n.index] = null, t.iterationDepth || (qt(this.handlers), t.handlersLength = this.handlers.length);
		}
	}
	clear() {
		this.handlers && (this.handlers = [], Jt(this, this[Gt]));
	}
	forEach(e) {
		let t = this[Gt];
		Jt(this, t), t.iterationDepth++;
		try {
			R.forEach(this.handlers, function(t) {
				t !== null && e(t);
			});
		} finally {
			--t.iterationDepth || (Jt(this, t), qt(this.handlers), t.handlersLength = Kt(this.handlers));
		}
	}
}, Xt = {
	silentJSONParsing: !0,
	forcedJSONParsing: !0,
	clarifyTimeoutError: !1,
	legacyInterceptorReqResOrdering: !0,
	advertiseZstdAcceptEncoding: !1,
	validateStatusUndefinedResolves: !0
}, Zt = {
	isBrowser: !0,
	classes: {
		URLSearchParams: typeof URLSearchParams < "u" ? URLSearchParams : Vt,
		FormData: typeof FormData < "u" ? FormData : null,
		Blob: typeof Blob < "u" ? Blob : null
	},
	protocols: [
		"http",
		"https",
		"file",
		"blob",
		"url",
		"data"
	]
}, Qt = typeof window < "u" && typeof document < "u", $t = typeof navigator == "object" && navigator || void 0, en = Qt && (!$t || [
	"ReactNative",
	"NativeScript",
	"NS"
].indexOf($t.product) < 0), tn = typeof WorkerGlobalScope < "u" && self instanceof WorkerGlobalScope && typeof self.importScripts == "function", nn = Qt && window.location.href || "http://localhost", V = {
	.../* @__PURE__ */ Object.freeze({
		__proto__: null,
		hasBrowserEnv: Qt,
		hasStandardBrowserEnv: en,
		hasStandardBrowserWebWorkerEnv: tn,
		navigator: $t,
		origin: nn
	}),
	...Zt
};
function rn(e, t) {
	return zt(e, new V.classes.URLSearchParams(), {
		visitor: function(e, t, n, r) {
			return V.isNode && R.isBuffer(e) ? (this.append(t, e.toString("base64")), !1) : r.defaultVisitor.apply(this, arguments);
		},
		...t
	});
}
var an = Nt;
function on(e) {
	if (e > an) throw new B("FormData field is too deeply nested (" + e + " levels). Max depth: 100", B.ERR_FORM_DATA_DEPTH_EXCEEDED);
}
function sn(e) {
	let t = [], n = /[^.[\]]+|\[([^.[\]]*)]/g, r;
	for (; (r = n.exec(e)) !== null;) on(t.length), t.push(r[0] === "[]" ? "" : r[1] || r[0]);
	return t;
}
function cn(e) {
	let t = {}, n = Object.keys(e), r, i = n.length, a;
	for (r = 0; r < i; r++) a = n[r], t[a] = e[a];
	return t;
}
function ln(e) {
	function t(e, n, r, i) {
		on(i);
		let a = e[i++];
		if (a === "__proto__") return !0;
		let o = Number.isFinite(+a), s = i >= e.length;
		return a = !a && R.isArray(r) ? r.length : a, s ? (R.hasOwnProp(r, a) ? r[a] = R.isArray(r[a]) ? r[a].concat(n) : [r[a], n] : r[a] = n, !o) : ((!R.hasOwnProp(r, a) || !R.isObject(r[a])) && (r[a] = []), t(e, n, r[a], i) && R.isArray(r[a]) && (r[a] = cn(r[a])), !o);
	}
	if (R.isFormData(e) && R.isFunction(e.entries)) {
		let n = {};
		return R.forEachEntry(e, (e, r) => {
			t(sn(e), r, n, 0);
		}), n;
	}
	return null;
}
var un = Object.freeze([
	"get",
	"delete",
	"head",
	"options",
	"post",
	"put",
	"patch",
	"purge",
	"link",
	"unlink",
	"query"
]), dn = (e, t) => e != null && R.hasOwnProp(e, t) ? e[t] : void 0;
function fn(e, t, n) {
	if (R.isString(e)) try {
		return (t || JSON.parse)(e), R.trim(e);
	} catch (e) {
		if (e.name !== "SyntaxError") throw e;
	}
	return (n || JSON.stringify)(e);
}
var pn = {
	transitional: Xt,
	adapter: [
		"xhr",
		"http",
		"fetch"
	],
	transformRequest: [function(e, t) {
		let n = t.getContentType() || "", r = n.indexOf("application/json") > -1, i = R.isObject(e);
		if (i && R.isHTMLForm(e) && (e = new FormData(e)), R.isFormData(e)) return r ? JSON.stringify(ln(e)) : e;
		if (R.isArrayBuffer(e) || R.isBuffer(e) || R.isStream(e) || R.isFile(e) || R.isBlob(e) || R.isReadableStream(e)) return e;
		if (R.isArrayBufferView(e)) return e.buffer;
		if (R.isURLSearchParams(e)) return t.setContentType("application/x-www-form-urlencoded;charset=utf-8", !1), e.toString();
		let a;
		if (i) {
			let t = dn(this, "formSerializer");
			if (n.indexOf("application/x-www-form-urlencoded") > -1) return rn(e, t).toString();
			if ((a = R.isFileList(e)) || n.indexOf("multipart/form-data") > -1) {
				let n = dn(this, "env"), r = n && n.FormData;
				return zt(a ? { "files[]": e } : e, r && new r(), t);
			}
		}
		return i || r ? (t.setContentType("application/json", !1), fn(e)) : e;
	}],
	transformResponse: [function(e) {
		let t = dn(this, "transitional") || pn.transitional, n = t && t.forcedJSONParsing, r = dn(this, "responseType"), i = r === "json";
		if (R.isResponse(e) || R.isReadableStream(e)) return e;
		if (e && R.isString(e) && (n && !r || i)) {
			let n = !(t && t.silentJSONParsing) && i;
			try {
				return JSON.parse(e, dn(this, "parseReviver"));
			} catch (e) {
				if (n) throw e.name === "SyntaxError" ? B.from(e, B.ERR_BAD_RESPONSE, this, null, dn(this, "response")) : e;
			}
		}
		return e;
	}],
	timeout: 0,
	xsrfCookieName: "XSRF-TOKEN",
	xsrfHeaderName: "X-XSRF-TOKEN",
	maxContentLength: -1,
	maxBodyLength: -1,
	env: {
		FormData: V.classes.FormData,
		Blob: V.classes.Blob
	},
	validateStatus: function(e) {
		return e >= 200 && e < 300;
	},
	headers: { common: {
		Accept: "application/json, text/plain, */*",
		"Content-Type": void 0
	} }
};
R.forEach(un, (e) => {
	pn.headers[e] = {};
});
function mn(e, t) {
	let n = this || pn, r = t || n, i = z.from(r.headers), a = r.data;
	return R.forEach(e, function(e) {
		a = e.call(n, a, i.normalize(), t ? t.status : void 0);
	}), i.normalize(), a;
}
function hn(e) {
	return !!(e && e.__CANCEL__);
}
var gn = class extends B {
	constructor(e, t, n) {
		super(e ?? "canceled", B.ERR_CANCELED, t, n), this.name = "CanceledError", this.__CANCEL__ = !0;
	}
};
function _n(e, t, n) {
	let r = n.config.validateStatus;
	!n.status || !r || r(n.status) ? e(n) : t(new B("Request failed with status code " + n.status, n.status >= 400 && n.status < 500 ? B.ERR_BAD_REQUEST : B.ERR_BAD_RESPONSE, n.config, n.request, n));
}
var vn = /[\t\n\r]/g;
function yn(e) {
	if (typeof e != "string") return e;
	let t = 0;
	for (; t < e.length && e.charCodeAt(t) <= 32;) t++;
	return e.slice(t).replace(vn, "");
}
function bn(e) {
	let t = /^([-+\w]{1,25}):(?:\/\/)?/.exec(e);
	return t && t[1] || "";
}
function xn(e, t) {
	e ||= 10;
	let n = Array(e), r = Array(e), i = 0, a = 0, o;
	return t = t === void 0 ? 1e3 : t, function(s) {
		let c = Date.now(), l = r[a];
		o ||= c, n[i] = s, r[i] = c;
		let u = a, d = 0;
		for (; u !== i;) d += n[u++], u %= e;
		if (i = (i + 1) % e, i === a && (a = (a + 1) % e), c - o < t) return;
		let f = l && c - l;
		return f ? Math.round(d * 1e3 / f) : void 0;
	};
}
function Sn(e, t) {
	let n = 0, r = 1e3 / t, i, a, o = (t, r = Date.now()) => {
		n = r, i = null, a &&= (clearTimeout(a), null), e(...t);
	};
	return [
		(...e) => {
			let t = Date.now(), s = t - n;
			s >= r ? o(e, t) : (i = e, a ||= setTimeout(() => {
				a = null, o(i);
			}, r - s));
		},
		() => i && o(i),
		(...e) => o(e)
	];
}
var Cn = (e, t, n = 3) => {
	let r = 0, i = xn(50, 250);
	return Sn((n) => {
		if (!n || !R.isNumber(n.loaded)) return;
		let a = n.loaded, o = n.lengthComputable ? n.total : void 0, s = Math.max(0, o == null ? a : Math.min(a, o)), c = Math.max(0, s - r), l = i(c);
		r = Math.max(r, s), e({
			loaded: s,
			total: o,
			progress: o ? s / o : void 0,
			bytes: c,
			rate: l || void 0,
			estimated: l && o ? (o - s) / l : void 0,
			event: n,
			lengthComputable: o != null,
			[t ? "download" : "upload"]: !0
		});
	}, n);
}, wn = (e, t) => {
	let n = e != null;
	return [(r) => t[0]({
		lengthComputable: n,
		total: e,
		loaded: r
	}), t[1]];
}, Tn = (e, t = R.asap) => (...n) => t(() => e(...n)), En = V.hasStandardBrowserEnv ? ((e, t) => (n) => (n = new URL(n, V.origin), e.protocol === n.protocol && e.host === n.host && (t || e.port === n.port)))(new URL(V.origin), V.navigator && /(msie|trident)/i.test(V.navigator.userAgent)) : () => !0, Dn = V.hasStandardBrowserEnv ? {
	write(e, t, n, r, i, a, o) {
		if (typeof document > "u") return;
		let s = [`${e}=${encodeURIComponent(t)}`];
		R.isNumber(n) && s.push(`expires=${new Date(n).toUTCString()}`), R.isString(r) && s.push(`path=${r}`), R.isString(i) && s.push(`domain=${i}`), a === !0 && s.push("secure"), R.isString(o) && s.push(`SameSite=${o}`), document.cookie = s.join("; ");
	},
	read(e) {
		if (typeof document > "u") return null;
		let t = document.cookie.split(";");
		for (let n = 0; n < t.length; n++) {
			let r = t[n].replace(/^\s+/, ""), i = r.indexOf("=");
			if (i !== -1 && r.slice(0, i) === e) try {
				return decodeURIComponent(r.slice(i + 1));
			} catch {
				return r.slice(i + 1);
			}
		}
		return null;
	},
	remove(e) {
		this.write(e, "", Date.now() - 864e5, "/");
	}
} : {
	write() {},
	read() {
		return null;
	},
	remove() {}
};
function On(e) {
	return typeof e == "string" && /^([a-z][a-z\d+\-.]*:)?\/\//i.test(e);
}
function kn(e, t) {
	if (!t) return e;
	let n = e.length;
	for (; n > 0 && e.charCodeAt(n - 1) === 47;) n--;
	return e.slice(0, n) + "/" + t.replace(/^\/+/, "");
}
var An = /^https?:(?!\/\/)/i;
function jn(e) {
	return e && e.replace(/(^|&)([^=&]*=)?[^&]+/g, (e, t, n = "") => `${t}${n}${Dt}`);
}
function Mn(e) {
	let t = e.replace(/^(https?:\/{0,2})[^/?#]*@/i, `$1${Dt}@`), n = t.indexOf("#"), r = (n === -1 ? t : t.slice(0, n)).replace(/([?&][^=&#]*=)[^&#]*/g, `$1${Dt}`);
	return n === -1 ? r : `${r}#${jn(t.slice(n + 1))}`;
}
function Nn(e, t) {
	if (typeof e == "string") {
		let n = yn(e);
		if (An.test(n)) throw new B(`Invalid URL ${JSON.stringify(Mn(n))}: missing "//" after protocol`, B.ERR_INVALID_URL, t);
	}
}
function Pn(e, t, n, r) {
	Nn(t, r);
	let i = !On(t);
	return e && (i || n === !1) ? (Nn(e, r), kn(e, t)) : t;
}
var Fn = (e) => e instanceof z ? { ...e } : e, In = (e) => Object.getOwnPropertySymbols && Object.getOwnPropertyDescriptor ? Object.keys(e).concat(Object.getOwnPropertySymbols(e).filter((t) => Object.getOwnPropertyDescriptor(e, t).enumerable)) : Object.keys(e);
function Ln(e, t) {
	e ||= {}, t ||= {};
	let n = Object.create(null);
	Object.defineProperty(n, "hasOwnProperty", {
		__proto__: null,
		value: Object.prototype.hasOwnProperty,
		enumerable: !1,
		writable: !0,
		configurable: !0
	});
	function r(e, t, n, r) {
		return R.isPlainObject(e) && R.isPlainObject(t) ? R.merge.call({ caseless: r }, e, t) : R.isPlainObject(t) ? R.merge({}, t) : R.isArray(t) ? t.slice() : t;
	}
	function i(e, t, n, i) {
		if (!R.isUndefined(t)) return r(e, t, n, i);
		if (!R.isUndefined(e)) return r(void 0, e, n, i);
	}
	function a(e, t) {
		if (!R.isUndefined(t)) return r(void 0, t);
	}
	function o(e, t) {
		if (!R.isUndefined(t)) return r(void 0, t);
		if (!R.isUndefined(e)) return r(void 0, e);
	}
	function s(n) {
		let r = R.hasOwnProp(t, "transitional") ? t.transitional : void 0;
		if (!R.isUndefined(r)) {
			if (R.isPlainObject(r)) {
				if (R.hasOwnProp(r, n)) return r[n];
			} else return;
		}
		let i = R.hasOwnProp(e, "transitional") ? e.transitional : void 0;
		if (R.isPlainObject(i) && R.hasOwnProp(i, n)) return i[n];
	}
	function c(n, i, a) {
		if (R.hasOwnProp(t, a)) return r(n, i);
		if (R.hasOwnProp(e, a)) return r(void 0, n);
	}
	let l = {
		url: a,
		method: a,
		data: a,
		baseURL: o,
		transformRequest: o,
		transformResponse: o,
		paramsSerializer: o,
		timeout: o,
		timeoutErrorMessage: o,
		withCredentials: o,
		withXSRFToken: o,
		adapter: o,
		responseType: o,
		xsrfCookieName: o,
		xsrfHeaderName: o,
		onUploadProgress: o,
		onDownloadProgress: o,
		decompress: o,
		maxContentLength: o,
		maxBodyLength: o,
		beforeRedirect: o,
		transport: o,
		httpAgent: o,
		httpsAgent: o,
		cancelToken: o,
		socketPath: o,
		allowedSocketPaths: o,
		responseEncoding: o,
		validateStatus: c,
		headers: (e, t, n) => i(Fn(e), Fn(t), n, !0)
	};
	return R.forEach(In({
		...e,
		...t
	}), function(r) {
		if (r === "__proto__" || r === "constructor" || r === "prototype") return;
		let a = R.hasOwnProp(l, r) ? l[r] : i, o = a(R.hasOwnProp(e, r) ? e[r] : void 0, R.hasOwnProp(t, r) ? t[r] : void 0, r);
		R.isUndefined(o) && a !== c || (n[r] = o);
	}), R.hasOwnProp(t, "validateStatus") && R.isUndefined(t.validateStatus) && s("validateStatusUndefinedResolves") === !1 && (R.hasOwnProp(e, "validateStatus") ? n.validateStatus = r(void 0, e.validateStatus) : delete n.validateStatus), n;
}
var Rn = ["content-type", "content-length"];
function zn(e, t, n) {
	if (n !== "content-only") {
		e.set(t);
		return;
	}
	Object.entries(t || {}).forEach(([t, n]) => {
		Rn.includes(t.toLowerCase()) && e.set(t, n);
	});
}
var Bn = (e) => encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi, (e, t) => String.fromCharCode(parseInt(t, 16)));
function Vn(e) {
	let t = Ln({}, e), n = (e) => R.hasOwnProp(t, e) ? t[e] : void 0, r = n("data"), i = n("withXSRFToken"), a = n("xsrfHeaderName"), o = n("xsrfCookieName"), s = n("headers"), c = n("auth"), l = n("baseURL"), u = n("allowAbsoluteUrls"), d = n("url");
	if (t.headers = s = z.from(s), t.url = Wt(Pn(l, d, u, t), n("params"), n("paramsSerializer")), c) {
		let t = R.getSafeProp(c, "username") || "", n = R.getSafeProp(c, "password") || "";
		try {
			s.set("Authorization", "Basic " + btoa(t + ":" + (n ? Bn(n) : "")));
		} catch (t) {
			throw B.from(t, B.ERR_BAD_OPTION_VALUE, e);
		}
	}
	if (R.isFormData(r)) {
		let e = R.getSafeProp(r, "getHeaders");
		V.hasStandardBrowserEnv || V.hasStandardBrowserWebWorkerEnv || R.isReactNative(r) ? s.setContentType(void 0) : R.isFunction(e) && zn(s, e.call(r), n("formDataHeaderPolicy"));
	}
	if (V.hasStandardBrowserEnv && (R.isFunction(i) && (i = i(t)), i === !0 || i == null && En(t.url))) {
		let e = a && o && Dn.read(o);
		e && s.set(a, e);
	}
	return t;
}
var Hn = typeof XMLHttpRequest < "u" && function(e) {
	return new Promise(function(t, n) {
		let r = Vn(e), i = r.data, a = z.from(r.headers).normalize(), { responseType: o, onUploadProgress: s, onDownloadProgress: c } = r, l, u, d, f, p, m;
		function h() {
			f && f(), p && p(), r.cancelToken && r.cancelToken.unsubscribe(l), r.signal && r.signal.removeEventListener("abort", l);
		}
		let g = new XMLHttpRequest();
		g.open(r.method.toUpperCase(), r.url, !0), g.timeout = r.timeout;
		function _(i) {
			if (!g) return;
			if (g.status === 0 && (bn(yn(r.url)) || bn(V.origin)) !== "file" && !(g.responseURL && g.responseURL.startsWith("file:"))) {
				n(new B("Request aborted", B.ECONNABORTED, e, g)), h(), g = null;
				return;
			}
			try {
				i ? m && m(i) : p && p();
			} catch (e) {
				setTimeout(() => {
					throw e;
				});
			}
			if (!g) return;
			let a = z.from("getAllResponseHeaders" in g && g.getAllResponseHeaders());
			_n(function(e) {
				t(e), h();
			}, function(e) {
				n(e), h();
			}, {
				data: !o || o === "text" || o === "json" ? g.responseText : g.response,
				status: g.status,
				statusText: g.statusText,
				headers: a,
				config: e,
				request: g
			}), g = null;
		}
		"onloadend" in g ? g.onloadend = _ : g.onreadystatechange = function() {
			g && g.readyState === 4 && (g.status !== 0 || g.responseURL && g.responseURL.startsWith("file:")) && setTimeout(_);
		}, g.onabort = function() {
			g &&= (n(new B("Request aborted", B.ECONNABORTED, e, g)), h(), null);
		}, g.onerror = function(t) {
			let r = new B(t && t.message ? t.message : "Network Error", B.ERR_NETWORK, e, g);
			r.event = t || null, n(r), h(), g = null;
		}, g.ontimeout = function() {
			let t = r.timeout ? "timeout of " + r.timeout + "ms exceeded" : "timeout exceeded", i = r.transitional || Xt;
			r.timeoutErrorMessage && (t = r.timeoutErrorMessage), n(new B(t, i.clarifyTimeoutError ? B.ETIMEDOUT : B.ECONNABORTED, e, g)), h(), g = null;
		}, i === void 0 && a.setContentType(null), "setRequestHeader" in g && R.forEach(mt(a), function(e, t) {
			g.setRequestHeader(t, e);
		}), R.isUndefined(r.withCredentials) || (g.withCredentials = !!r.withCredentials), o && o !== "json" && (g.responseType = r.responseType), c && ([d, p, m] = Cn(c, !0), g.addEventListener("progress", d)), s && g.upload && ([u, f] = Cn(s), g.upload.addEventListener("progress", u), g.upload.addEventListener("loadend", f)), (r.cancelToken || r.signal) && (l = (t) => {
			g &&= (n(!t || t.type ? new gn(null, e, g) : t), g.abort(), h(), null);
		}, r.cancelToken && r.cancelToken.subscribe(l), r.signal && (r.signal.aborted ? l() : r.signal.addEventListener("abort", l)));
		let v = bn(r.url);
		if (v && !V.protocols.includes(v)) {
			n(new B("Unsupported protocol " + v + ":", B.ERR_BAD_REQUEST, e)), h();
			return;
		}
		g.send(i || null);
	});
}, Un = (e, t) => {
	if (e = e ? e.filter(Boolean) : [], !t && !e.length) return;
	let n = new AbortController(), r = !1, i = function(e) {
		if (!r) {
			r = !0, o();
			let t = e instanceof Error ? e : this.reason;
			n.abort(t instanceof B ? t : new gn(t instanceof Error ? t.message : t));
		}
	}, a = t && setTimeout(() => {
		a = null, i(new B(`timeout of ${t}ms exceeded`, B.ETIMEDOUT));
	}, t), o = () => {
		e &&= (a && clearTimeout(a), a = null, e.forEach((e) => {
			e.unsubscribe ? e.unsubscribe(i) : e.removeEventListener("abort", i);
		}), null);
	};
	e.forEach((e) => {
		if (!r) {
			if (e.aborted) {
				i.call(e);
				return;
			}
			e.addEventListener("abort", i, { once: !0 });
		}
	});
	let { signal: s } = n;
	return s.unsubscribe = () => R.asap(o), s;
}, Wn = function* (e, t) {
	let n = e.byteLength;
	if (n < t) {
		yield e;
		return;
	}
	let r = 0, i;
	for (; r < n;) i = r + t, yield e.slice(r, i), r = i;
}, Gn = async function* (e, t) {
	for await (let n of Kn(e)) yield* Wn(n, t);
}, Kn = async function* (e) {
	if (e[Symbol.asyncIterator]) {
		yield* e;
		return;
	}
	let t = e.getReader();
	try {
		for (;;) {
			let { done: e, value: n } = await t.read();
			if (e) break;
			yield n;
		}
	} finally {
		await t.cancel();
	}
}, qn = (e, t, n, r) => {
	let i = Gn(e, t), a = 0, o, s = (e) => {
		o || (o = !0, r && r(e));
	};
	return new ReadableStream({
		async pull(e) {
			try {
				let { done: t, value: r } = await i.next();
				if (t) {
					s(), e.close();
					return;
				}
				let o = r.byteLength;
				n && n(a += o), e.enqueue(new Uint8Array(r));
			} catch (e) {
				throw s(e), e;
			}
		},
		cancel(e) {
			return s(e), i.return();
		}
	}, { highWaterMark: 2 });
}, Jn = (e) => e >= 48 && e <= 57 || e >= 65 && e <= 70 || e >= 97 && e <= 102, Yn = (e, t, n) => t + 2 < n && Jn(e.charCodeAt(t + 1)) && Jn(e.charCodeAt(t + 2)), Xn = (e) => e <= 57 ? e - 48 : (e & 223) - 55, Zn = (e) => e >= 65 && e <= 90 || e >= 97 && e <= 122 || e >= 48 && e <= 57 || e === 43 || e === 47 || e === 45 || e === 95, Qn = (e) => e === 9 || e === 10 || e === 12 || e === 13 || e === 32, $n = (e) => {
	let t = Math.floor(e / 4), n = e % 4;
	return t * 3 + (n === 2 ? 1 : n === 3 ? 2 : 0);
}, er = (e) => {
	let t = e.length, n = 0;
	return t > 0 && e.charCodeAt(t - 1) === 61 && (n++, t > 1 && e.charCodeAt(t - 2) === 61 && n++), Math.floor((t - n) * 3 / 4);
}, tr = (e) => {
	let t = e.length, n = 0, r = 0, i = !1;
	for (let a = 0; a < t; a++) {
		let o = e.charCodeAt(a);
		if (o === 37 && Yn(e, a, t) && (o = Xn(e.charCodeAt(a + 1)) * 16 + Xn(e.charCodeAt(a + 2)), a += 2), !Qn(o)) {
			if (o === 61) {
				r++;
				continue;
			}
			if (!Zn(o) || r > 0) {
				i = !0;
				continue;
			}
			n++;
		}
	}
	return i || r > 2 || r > 0 && (n + r) % 4 != 0 || n % 4 == 1 ? er(e) : $n(n);
}, nr = (e, t) => {
	if (!e || typeof e != "string" || !e.startsWith("data:")) return 0;
	let n = e.indexOf(",");
	if (n < 0) return 0;
	let r = e.slice(5, n), i = e.slice(n + 1);
	if (/;base64/i.test(r)) return t(i);
	let a = 0;
	for (let e = 0, t = i.length; e < t; e++) {
		let n = i.charCodeAt(e);
		if (n === 37 && Yn(i, e, t)) a += 1, e += 2;
		else if (n < 128) a += 1;
		else if (n < 2048) a += 2;
		else if (n >= 55296 && n <= 56319 && e + 1 < t) {
			let t = i.charCodeAt(e + 1);
			t >= 56320 && t <= 57343 ? (a += 4, e++) : a += 3;
		} else a += 3;
	}
	return a;
};
function rr(e) {
	let t = typeof e == "string" ? e.indexOf("#") : -1;
	return nr(t === -1 ? e : e.slice(0, t), tr);
}
var ir = "1.20.0", ar = 65536, or = {
	cache: "default",
	redirect: "follow",
	referrer: "about:client",
	referrerPolicy: "",
	mode: "cors",
	integrity: "",
	keepalive: !1,
	priority: "auto",
	window: null
}, { isFunction: sr } = R, cr = (e) => encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi, (e, t) => String.fromCharCode(parseInt(t, 16))), lr = (e) => {
	if (!R.isString(e)) return e;
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}, ur = (e, ...t) => {
	try {
		return !!e(...t);
	} catch {
		return !1;
	}
}, dr = (e) => {
	let t = e.indexOf("://"), n = e;
	return t !== -1 && (n = n.slice(t + 3)), n.includes("@") || n.includes(":");
}, fr = (e) => {
	let t = R.global !== void 0 && R.global !== null ? R.global : globalThis, { ReadableStream: n, TextEncoder: r } = t;
	e = R.merge.call({ skipUndefined: !0 }, {
		Request: t.Request,
		Response: t.Response
	}, e);
	let { fetch: i, Request: a, Response: o } = e, s = i ? sr(i) : typeof fetch == "function", c = sr(a), l = sr(o);
	if (!s) return !1;
	let u = s && sr(n), d = s && (typeof r == "function" ? ((e) => (t) => e.encode(t))(new r()) : async (e) => new Uint8Array(await new a(e).arrayBuffer())), f = c && u && ur(() => {
		let e = !1, t = new a(V.origin, {
			body: new n(),
			method: "POST",
			get duplex() {
				return e = !0, "half";
			}
		}), r = t.headers.has("Content-Type");
		return t.body != null && t.body.cancel(), e && !r;
	}), p = l && u && ur(() => R.isReadableStream(new o("").body)), m = { stream: p && ((e) => e.body) };
	s && [
		"text",
		"arrayBuffer",
		"blob",
		"formData",
		"stream"
	].forEach((e) => {
		!m[e] && (m[e] = (t, n) => {
			let r = t && t[e];
			if (r) return r.call(t);
			throw new B(`Response type '${e}' is not supported`, B.ERR_NOT_SUPPORT, n);
		});
	});
	let h = async (e) => {
		if (e == null) return 0;
		if (R.isBlob(e)) return e.size;
		if (R.isSpecCompliantForm(e)) return (await new a(V.origin, {
			method: "POST",
			body: e
		}).arrayBuffer()).byteLength;
		if (R.isArrayBufferView(e) || R.isArrayBuffer(e)) return e.byteLength;
		if (R.isURLSearchParams(e) && (e += ""), R.isString(e)) return (await d(e)).byteLength;
	}, g = async (e, t) => R.toFiniteNumber(e.getContentLength()) ?? h(t);
	return async (e) => {
		let { url: t, method: n, data: s, signal: l, cancelToken: d, timeout: _, onDownloadProgress: v, onUploadProgress: y, responseType: b, headers: x, withCredentials: S = "same-origin", fetchOptions: ee, maxContentLength: C, maxBodyLength: w, maxRedirects: te } = Vn(e), T = R.isNumber(C) && C > -1, E = R.isNumber(w) && w > -1, ne = (t) => R.hasOwnProp(e, t) ? e[t] : void 0, re = i || fetch;
		b = b ? (b + "").toLowerCase() : "text";
		let D = Un([l, d && d.toAbortSignal()], _), O = null, k = D && D.unsubscribe && (() => {
			D.unsubscribe();
		}), ie, A = null, j = () => new B("Request body larger than maxBodyLength limit", B.ERR_BAD_REQUEST, e, O);
		try {
			let i, l = ne("auth");
			if (l && (i = {
				username: R.getSafeProp(l, "username") || "",
				password: R.getSafeProp(l, "password") || ""
			}), dr(t)) {
				let e = new URL(t, V.origin);
				!i && (e.username || e.password) && (i = {
					username: lr(e.username),
					password: lr(e.password)
				}), (e.username || e.password) && (e.username = "", e.password = "", t = e.href);
			}
			if (i && (x.delete("authorization"), x.set("Authorization", "Basic " + btoa(cr((i.username || "") + ":" + (i.password || ""))))), T && typeof t == "string" && t.startsWith("data:") && rr(t) > C) throw new B("maxContentLength size of " + C + " exceeded", B.ERR_BAD_RESPONSE, e, O);
			if (E && n !== "get" && n !== "head") {
				let e = await h(s);
				if (typeof e == "number" && isFinite(e) && (ie = e, e > w)) throw j();
			}
			let d = E && (R.isReadableStream(s) || R.isStream(s)), _ = (e, t, n) => qn(e, ar, (e) => {
				if (E && e > w) throw A = j();
				t && t(e);
			}, n);
			if (f && n !== "get" && n !== "head" && (y || d)) {
				if (ie ??= await g(x, s), ie !== 0 || d) {
					let e = new a(t, {
						method: "POST",
						body: s,
						duplex: "half"
					}), n;
					if (R.isFormData(s) && (n = e.headers.get("content-type")) && x.setContentType(n), e.body) {
						let [t, n] = y && wn(ie, Cn(Tn(y))) || [];
						s = _(e.body, t, n);
					}
				}
			} else if (d && !c && u && n !== "get" && n !== "head") s = _(s);
			else if (d && c && !f && n !== "get" && n !== "head") throw new B("Stream request bodies are not supported by the current fetch implementation", B.ERR_NOT_SUPPORT, e, O);
			R.isString(S) || (S = S ? "include" : "omit");
			let ae = c && "credentials" in a.prototype;
			if (R.isFormData(s)) {
				let e = x.getContentType();
				e && /^multipart\/form-data/i.test(e) && !/boundary=/i.test(e) && x.delete("content-type");
			}
			x.set("User-Agent", "axios/1.20.0", !1);
			let M = ee == null ? ee : Object.assign(Object.create(null), ee);
			M && (delete M.body, delete M.headers, delete M.method, delete M.signal, delete M.duplex, delete M.credentials);
			let N = Object.assign(Object.create(null), M, {
				signal: D,
				method: n.toUpperCase(),
				headers: mt(x.normalize()),
				body: s,
				duplex: "half",
				credentials: ae ? S : void 0
			});
			c && (R.forEach(or, (e, t) => {
				N[t] === void 0 && (N[t] = e);
			}), N.signal === void 0 && (N.signal = null), N.body === void 0 && (N.body = null)), te === 0 && (N.redirect = "manual", M && (M.redirect = "manual")), O = c && new a(t, N);
			let P = await (c ? re(O, M) : re(t, N)), oe = z.from(P.headers);
			if (T) {
				let t = R.toFiniteNumber(oe.getContentLength());
				if (t != null && t > C) throw new B("maxContentLength size of " + C + " exceeded", B.ERR_BAD_RESPONSE, e, O);
			}
			let se = p && (b === "stream" || b === "response");
			if (p && P.body && (v || T || se && k)) {
				let t = {};
				[
					"status",
					"statusText",
					"headers"
				].forEach((e) => {
					t[e] = P[e];
				});
				let n = R.toFiniteNumber(oe.getContentLength()), [r, i] = v && wn(n, Cn(Tn(v), !0)) || [], a = 0;
				P = new o(qn(P.body, ar, (t) => {
					if (T && (a = t, a > C)) throw new B("maxContentLength size of " + C + " exceeded", B.ERR_BAD_RESPONSE, e, O);
					r && r(t);
				}, () => {
					i && i(), k && k();
				}), t);
			}
			b ||= "text";
			let F = await m[R.findKey(m, b) || "text"](P, e);
			if (T && !p && !se) {
				let t;
				if (F != null && (typeof F.byteLength == "number" ? t = F.byteLength : typeof F.size == "number" ? t = F.size : typeof F == "string" && (t = typeof r == "function" ? new r().encode(F).byteLength : F.length)), typeof t == "number" && t > C) throw new B("maxContentLength size of " + C + " exceeded", B.ERR_BAD_RESPONSE, e, O);
			}
			return !se && k && k(), await new Promise((t, n) => {
				_n(t, n, {
					data: F,
					headers: z.from(P.headers),
					status: P.status,
					statusText: P.statusText,
					config: e,
					request: O
				});
			});
		} catch (t) {
			if (k && k(), D && D.aborted && D.reason instanceof B) {
				let n = D.reason;
				throw n.config = e, O && (n.request = O), t !== n && Object.defineProperty(n, "cause", {
					__proto__: null,
					value: t,
					writable: !0,
					enumerable: !1,
					configurable: !0
				}), n;
			}
			if (A) throw O && !A.request && (A.request = O), A;
			if (t instanceof B) throw O && !t.request && (t.request = O), t;
			if (t && t.name === "TypeError" && /Load failed|fetch/i.test(t.message)) {
				let n = new B("Network Error", B.ERR_NETWORK, e, O, t && t.response);
				throw Object.defineProperty(n, "cause", {
					__proto__: null,
					value: t.cause || t,
					writable: !0,
					enumerable: !1,
					configurable: !0
				}), n;
			}
			throw B.from(t, t && t.code, e, O, t && t.response);
		}
	};
}, pr = /* @__PURE__ */ new Map(), mr = (e) => {
	let t = e && e.env || {}, { fetch: n, Request: r, Response: i } = t, a = [
		r,
		i,
		n
	], o = a.length, s, c, l = pr;
	for (; o--;) s = a[o], c = l.get(s), c === void 0 && l.set(s, c = o ? /* @__PURE__ */ new Map() : fr(t)), l = c;
	return c;
};
mr();
var hr = {
	http: Mt,
	xhr: Hn,
	fetch: { get: mr }
};
R.forEach(hr, (e, t) => {
	if (e) {
		try {
			Object.defineProperty(e, "name", {
				__proto__: null,
				value: t
			});
		} catch {}
		Object.defineProperty(e, "adapterName", {
			__proto__: null,
			value: t
		});
	}
});
var gr = (e) => `- ${e}`, _r = (e) => R.isFunction(e) || e === null || e === !1;
function vr(e, t) {
	e = R.isArray(e) ? e : [e];
	let { length: n } = e, r, i, a = {};
	for (let o = 0; o < n; o++) {
		r = e[o];
		let n;
		if (i = r, !_r(r) && (i = hr[(n = String(r)).toLowerCase()], i === void 0)) throw new B(`Unknown adapter '${n}'`);
		if (i && (R.isFunction(i) || (i = i.get(t)))) break;
		a[n || "#" + o] = i;
	}
	if (!i) {
		let e = Object.entries(a).map(([e, t]) => `adapter ${e} ` + (t === !1 ? "is not supported by the environment" : "is not available in the build"));
		throw new B("There is no suitable adapter to dispatch the request " + (n ? e.length > 1 ? "since :\n" + e.map(gr).join("\n") : " " + gr(e[0]) : "as no adapter specified"), B.ERR_NOT_SUPPORT);
	}
	return i;
}
var yr = {
	getAdapter: vr,
	adapters: hr
};
function br(e) {
	if (e.cancelToken && e.cancelToken.throwIfRequested(), e.signal && e.signal.aborted) throw new gn(null, e);
}
function xr(e) {
	let t = R.toSafeFlatObject(e);
	return br(t), t.headers = z.from(R.getSafeProp(t, "headers")), t.data = mn.call(t, t.transformRequest), [
		"post",
		"put",
		"patch"
	].indexOf(t.method) !== -1 && t.headers.setContentType("application/x-www-form-urlencoded", !1), yr.getAdapter(t.adapter || pn.adapter, t)(t).then(function(e) {
		br(t), t.response = e;
		try {
			e.data = mn.call(t, t.transformResponse, e);
		} finally {
			delete t.response;
		}
		return e.headers = z.from(e.headers), e;
	}, function(e) {
		if (!hn(e) && (br(t), e && e.response)) {
			t.response = e.response;
			try {
				e.response.data = mn.call(t, t.transformResponse, e.response);
			} finally {
				delete t.response;
			}
			e.response.headers = z.from(e.response.headers);
		}
		return Promise.reject(e);
	});
}
var Sr = {};
[
	"object",
	"boolean",
	"number",
	"function",
	"string",
	"symbol"
].forEach((e, t) => {
	Sr[e] = function(n) {
		return typeof n === e || "a" + (t < 1 ? "n " : " ") + e;
	};
});
var Cr = {};
Sr.transitional = function(e, t, n) {
	function r(e, t) {
		return "[Axios v1.20.0] Transitional option '" + e + "'" + t + (n ? ". " + n : "");
	}
	return (n, i, a) => {
		if (e === !1) throw new B(r(i, " has been removed" + (t ? " in " + t : "")), B.ERR_DEPRECATED);
		return t && !Cr[i] && (Cr[i] = !0, console.warn(r(i, " has been deprecated since v" + t + " and will be removed in the near future"))), !e || e(n, i, a);
	};
}, Sr.spelling = function(e) {
	return (t, n) => (console.warn(`${n} is likely a misspelling of ${e}`), !0);
};
function wr(e, t, n) {
	if (typeof e != "object" || !e) throw new B("options must be an object", B.ERR_BAD_OPTION_VALUE);
	let r = Object.keys(e), i = r.length;
	for (; i-- > 0;) {
		let a = r[i], o = Object.prototype.hasOwnProperty.call(t, a) ? t[a] : void 0;
		if (o) {
			let t = e[a], n = t === void 0 || o(t, a, e);
			if (n !== !0) throw new B("option " + a + " must be " + n, B.ERR_BAD_OPTION_VALUE);
			continue;
		}
		if (n !== !0) throw new B("Unknown option " + a, B.ERR_BAD_OPTION);
	}
}
var Tr = {
	assertOptions: wr,
	validators: Sr
}, H = Tr.validators, U = class {
	constructor(e) {
		this.defaults = e || {}, this.interceptors = {
			request: new Yt(),
			response: new Yt()
		};
	}
	async request(e, t) {
		try {
			return await this._request(e, t);
		} catch (e) {
			if (e instanceof Error) try {
				let t = {};
				Error.captureStackTrace ? Error.captureStackTrace(t) : t = /* @__PURE__ */ Error();
				let n = t.stack, r = "";
				if (typeof n == "string") {
					let e = n.indexOf("\n");
					r = e === -1 ? "" : n.slice(e + 1);
				}
				if (!e.stack) e.stack = r;
				else if (r) {
					let t = r.indexOf("\n"), n = t === -1 ? -1 : r.indexOf("\n", t + 1), i = n === -1 ? "" : r.slice(n + 1);
					String(e.stack).endsWith(i) || (e.stack += "\n" + r);
				}
			} catch {}
			throw e;
		}
	}
	_request(e, t) {
		typeof e == "string" ? (t ||= {}, t.url = e) : t = e || {}, t = Ln(this.defaults, t);
		let { transitional: n, paramsSerializer: r, headers: i } = t;
		n !== void 0 && Tr.assertOptions(n, {
			silentJSONParsing: H.transitional(H.boolean),
			forcedJSONParsing: H.transitional(H.boolean),
			clarifyTimeoutError: H.transitional(H.boolean),
			legacyInterceptorReqResOrdering: H.transitional(H.boolean),
			advertiseZstdAcceptEncoding: H.transitional(H.boolean),
			validateStatusUndefinedResolves: H.transitional(H.boolean)
		}, !1), r != null && (R.isFunction(r) ? t.paramsSerializer = { serialize: r } : Tr.assertOptions(r, {
			encode: H.function,
			serialize: H.function
		}, !0)), t.allowAbsoluteUrls !== void 0 || (this.defaults.allowAbsoluteUrls === void 0 ? t.allowAbsoluteUrls = !0 : t.allowAbsoluteUrls = this.defaults.allowAbsoluteUrls), Tr.assertOptions(t, {
			baseUrl: H.spelling("baseURL"),
			withXsrfToken: H.spelling("withXSRFToken")
		}, !0), t.method = (R.getSafeProp(t, "method") || R.getSafeProp(this.defaults, "method") || "get").toLowerCase();
		let a = i && R.merge(i.common, i[t.method]);
		i && R.forEach(un.concat("common"), (e) => {
			delete i[e];
		}), t.headers = z.concat(a, i);
		let o = [], s = !0;
		this.interceptors.request.forEach(function(e) {
			if (typeof e.runWhen == "function" && e.runWhen(t) === !1) return;
			s &&= e.synchronous;
			let n = t.transitional || Xt;
			n && n.legacyInterceptorReqResOrdering ? o.unshift(e.fulfilled, e.rejected) : o.push(e.fulfilled, e.rejected);
		});
		let c = [];
		this.interceptors.response.forEach(function(e) {
			c.push(e.fulfilled, e.rejected);
		});
		let l, u = 0, d;
		if (!s) {
			let e = [xr.bind(this), void 0];
			for (e.unshift(...o), e.push(...c), d = e.length, l = Promise.resolve(t); u < d;) l = l.then(e[u++], e[u++]);
			return l;
		}
		d = o.length;
		let f = t;
		for (; u < d;) {
			let e = o[u++], t = o[u++];
			try {
				f = e ? e(f) : f;
			} catch (e) {
				if (!t) {
					l = Promise.reject(e);
					break;
				}
				try {
					let n = t.call(this, e);
					R.isThenable(n) && (l = Promise.resolve(n).then(() => xr.call(this, f)));
				} catch (e) {
					l = Promise.reject(e);
				}
				break;
			}
		}
		if (!l) try {
			l = xr.call(this, f);
		} catch (e) {
			l = Promise.reject(e);
		}
		for (u = 0, d = c.length; u < d;) l = l.then(c[u++], c[u++]);
		return l;
	}
	getUri(e) {
		return e = Ln(this.defaults, e), Wt(Pn(e.baseURL, e.url, e.allowAbsoluteUrls, e), e.params, e.paramsSerializer);
	}
};
R.forEach([
	"delete",
	"get",
	"head",
	"options"
], function(e) {
	U.prototype[e] = function(t, n) {
		return this.request(Ln(n || {}, {
			method: e,
			url: t,
			data: n && R.hasOwnProp(n, "data") ? n.data : void 0
		}));
	};
}), R.forEach([
	"post",
	"put",
	"patch",
	"query"
], function(e) {
	function t(t) {
		return function(n, r, i) {
			return this.request(Ln(i || {}, {
				method: e,
				headers: t ? { "Content-Type": "multipart/form-data" } : {},
				url: n,
				data: r
			}));
		};
	}
	U.prototype[e] = t(), e !== "query" && (U.prototype[e + "Form"] = t(!0));
});
var Er = class e {
	constructor(e) {
		if (typeof e != "function") throw TypeError("executor must be a function.");
		let t;
		this.promise = new Promise(function(e) {
			t = e;
		});
		let n = this;
		this.promise.then((e) => {
			if (!n._listeners) return;
			let t = n._listeners.length;
			for (; t-- > 0;) n._listeners[t](e);
			n._listeners = null;
		}), this.promise.then = (e) => {
			let t, r = new Promise((e) => {
				n.subscribe(e), t = e;
			}).then(e);
			return r.cancel = function() {
				n.unsubscribe(t);
			}, r;
		}, e(function(e, r, i) {
			n.reason || (n.reason = new gn(e, r, i), t(n.reason));
		});
	}
	throwIfRequested() {
		if (this.reason) throw this.reason;
	}
	subscribe(e) {
		if (this.reason) {
			e(this.reason);
			return;
		}
		this._listeners ? this._listeners.push(e) : this._listeners = [e];
	}
	unsubscribe(e) {
		if (!this._listeners) return;
		let t = this._listeners.indexOf(e);
		t !== -1 && this._listeners.splice(t, 1);
	}
	toAbortSignal() {
		let e = new AbortController(), t = (t) => {
			e.abort(t);
		};
		return this.subscribe(t), e.signal.unsubscribe = () => this.unsubscribe(t), e.signal;
	}
	static source() {
		let t;
		return {
			token: new e(function(e) {
				t = e;
			}),
			cancel: t
		};
	}
};
function Dr(e) {
	return function(t) {
		return e.apply(null, t);
	};
}
function Or(e) {
	return R.isObject(e) && e.isAxiosError === !0;
}
var kr = {
	Continue: 100,
	SwitchingProtocols: 101,
	Processing: 102,
	EarlyHints: 103,
	Ok: 200,
	Created: 201,
	Accepted: 202,
	NonAuthoritativeInformation: 203,
	NoContent: 204,
	ResetContent: 205,
	PartialContent: 206,
	MultiStatus: 207,
	AlreadyReported: 208,
	ImUsed: 226,
	MultipleChoices: 300,
	MovedPermanently: 301,
	Found: 302,
	SeeOther: 303,
	NotModified: 304,
	UseProxy: 305,
	Unused: 306,
	TemporaryRedirect: 307,
	PermanentRedirect: 308,
	BadRequest: 400,
	Unauthorized: 401,
	PaymentRequired: 402,
	Forbidden: 403,
	NotFound: 404,
	MethodNotAllowed: 405,
	NotAcceptable: 406,
	ProxyAuthenticationRequired: 407,
	RequestTimeout: 408,
	Conflict: 409,
	Gone: 410,
	LengthRequired: 411,
	PreconditionFailed: 412,
	PayloadTooLarge: 413,
	ContentTooLarge: 413,
	UriTooLong: 414,
	UnsupportedMediaType: 415,
	RangeNotSatisfiable: 416,
	ExpectationFailed: 417,
	ImATeapot: 418,
	MisdirectedRequest: 421,
	UnprocessableEntity: 422,
	UnprocessableContent: 422,
	Locked: 423,
	FailedDependency: 424,
	TooEarly: 425,
	UpgradeRequired: 426,
	PreconditionRequired: 428,
	TooManyRequests: 429,
	RequestHeaderFieldsTooLarge: 431,
	UnavailableForLegalReasons: 451,
	InternalServerError: 500,
	NotImplemented: 501,
	BadGateway: 502,
	ServiceUnavailable: 503,
	GatewayTimeout: 504,
	HttpVersionNotSupported: 505,
	VariantAlsoNegotiates: 506,
	InsufficientStorage: 507,
	LoopDetected: 508,
	NotExtended: 510,
	NetworkAuthenticationRequired: 511,
	WebServerReturnsAnUnknownError: 520,
	WebServerIsDown: 521,
	ConnectionTimedOut: 522,
	OriginIsUnreachable: 523,
	TimeoutOccurred: 524,
	SslHandshakeFailed: 525,
	InvalidSslCertificate: 526
};
Object.entries(kr).forEach(([e, t]) => {
	kr[t] === void 0 && (kr[t] = e);
});
function Ar(e) {
	let t = new U(e), n = ee(U.prototype.request, t);
	return R.extend(n, U.prototype, t, { allOwnKeys: !0 }), R.extend(n, t, null, { allOwnKeys: !0 }), n.create = function(t) {
		return Ar(Ln(e, t));
	}, n;
}
var W = Ar(pn);
W.Axios = U, W.CanceledError = gn, W.CancelToken = Er, W.isCancel = hn, W.VERSION = ir, W.toFormData = zt, W.AxiosError = B, W.Cancel = W.CanceledError, W.all = function(e) {
	return Promise.all(e);
}, W.spread = Dr, W.isAxiosError = Or, W.mergeConfig = Ln, W.AxiosHeaders = z, W.formToJSON = (e) => ln(R.isHTMLForm(e) ? new FormData(e) : e), W.getAdapter = yr.getAdapter, W.HttpStatusCode = kr, W.default = W;
var { Axios: jr, AxiosError: Mr, CanceledError: Nr, isCancel: Pr, CancelToken: Fr, VERSION: Ir, all: Lr, Cancel: Rr, isAxiosError: zr, spread: Br, toFormData: Vr, AxiosHeaders: Hr, HttpStatusCode: Ur, formToJSON: Wr, getAdapter: Gr, mergeConfig: Kr, create: qr } = W, Jr;
function Yr(e, t) {
	Jr = e, t && Xr.set(t, e);
}
var Xr = /* @__PURE__ */ new Map(), Zr = (e) => Xr.get(e), Qr = (e) => [...document.querySelectorAll("[data-native-canvas]")].find((t) => t.dataset.directory === e)?.closest(".md-workspace-canvas") || document.body, $r = /* @__PURE__ */ new Map(), ei = (e, t = Jr) => `/media-desk/v2/projects/${encodeURIComponent(t)}/canvas-api${e.replace(/^\/api/, "")}`;
window.__deepOperationCanvasApi = ei;
var ti = W.create.bind(W);
function ni(e) {
	return e.interceptors.request.use((e) => {
		let t = (e.baseURL || "") + (e.url || "");
		if (t.startsWith("/api/")) {
			let n = e.data;
			if (typeof n == "string") try {
				n = JSON.parse(n);
			} catch {}
			let r = e.params?.directory || n?.directory, i = r ? Xr.get(r) : Jr;
			if (!i) throw Error("请求没有有效的项目作用域。");
			e.baseURL = "", e.url = ei(t, i);
			let a = `${i}:${e.params?.path || ""}`;
			t.endsWith("/write") && $r.has(a) && !e.params?.exclusive && e.params?.expectedRevision === void 0 && (e.params = {
				...e.params,
				expectedRevision: $r.get(a)
			});
		}
		return e;
	}), e.interceptors.response.use((e) => {
		let t = /\/projects\/([^/]+)\//.exec(e.config.url || "")?.[1];
		if (t && e.config.url?.endsWith("/workspaces/files/rename")) {
			let n = typeof e.config.data == "string" ? JSON.parse(e.config.data) : e.config.data, r = decodeURIComponent(t) + ":", i = r + n.path;
			for (let [e, t] of [...$r]) (e === i || e.startsWith(i + "/")) && ($r.delete(e), $r.set(r + n.target + e.slice(i.length), t));
		}
		let n = e.headers["x-studio-revision"] || e.data?.data?.revision;
		return t && n && e.config.params?.path && $r.set(`${decodeURIComponent(t)}:${e.config.params.path}`, n), t && e.data?.data?.deliveryMerged && window.dispatchEvent(new CustomEvent("studio:recover-generations", { detail: { projectId: decodeURIComponent(t) } })), e;
	}, (e) => {
		let t = e.response?.data;
		return (t?.message || t?.error) && (e.message = t.message || t.error), (t?.code || t?.data?.code) && (e.code = t.code || t.data.code), Promise.reject(e);
	}), e;
}
ni(W), W.create = ((e) => ni(ti(e)));
var ri = window.fetch.bind(window);
window.fetch = ((e, t) => {
	if (typeof e == "string" && e.startsWith("/api/")) {
		let n = new URL(e, window.location.origin), r;
		if (typeof t?.body == "string") try {
			r = JSON.parse(t.body);
		} catch {}
		let i = n.searchParams.get("directory") || r?.directory, a = i ? Xr.get(i) : Jr;
		return a ? ri(ei(e, a), t) : Promise.reject(/* @__PURE__ */ Error("请求没有有效的项目作用域。"));
	}
	return ri(e, t);
});
var ii = W;
//#endregion
//#region media-desk/canvas/agent.ts
async function ai(e, t, n, r, i, a) {
	if (t.tools?.length) throw Error("包含工具调用的创作任务请交给当前项目的 Harness 助手。");
	i.throwIfAborted();
	let o = await (await a(n.model, {
		systemPrompt: t.systemPrompt,
		messages: [...t.messages || [], ...e],
		tools: []
	})).result();
	if (i.throwIfAborted(), o.content?.some((e) => e.type === "toolCall")) throw Error("节点模型请求不能执行工具，请使用项目创作助手。");
	return [...e, o];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@earendil-works+pi-ai@0.85.1+231a9f27722a98d1/node_modules/@earendil-works/pi-ai/dist/utils/event-stream.js
var oi = class {
	queue = [];
	waiting = [];
	done = !1;
	finalResultPromise;
	resolveFinalResult;
	isComplete;
	extractResult;
	constructor(e, t) {
		this.isComplete = e, this.extractResult = t, this.finalResultPromise = new Promise((e) => {
			this.resolveFinalResult = e;
		});
	}
	push(e) {
		if (this.done) return;
		this.isComplete(e) && (this.done = !0, this.resolveFinalResult(this.extractResult(e)));
		let t = this.waiting.shift();
		t ? t({
			value: e,
			done: !1
		}) : this.queue.push(e);
	}
	end(e) {
		for (this.done = !0, e !== void 0 && this.resolveFinalResult(e); this.waiting.length > 0;) this.waiting.shift()({
			value: void 0,
			done: !0
		});
	}
	async *[Symbol.asyncIterator]() {
		for (;;) if (this.queue.length > 0) yield this.queue.shift();
		else if (this.done) return;
		else {
			let e = await new Promise((e) => this.waiting.push(e));
			if (e.done) return;
			yield e.value;
		}
	}
	result() {
		return this.finalResultPromise;
	}
}, si = class extends oi {
	constructor() {
		super((e) => e.type === "done" || e.type === "error", (e) => {
			if (e.type === "done") return e.message;
			if (e.type === "error") return e.error;
			throw Error("Unexpected event type for final result");
		});
	}
};
function ci() {
	return new si();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/eventsource-parser@3.1.1/node_modules/eventsource-parser/dist/index.js
var li = class extends Error {
	constructor(e, t) {
		super(e), this.name = "ParseError", this.type = t.type, this.field = t.field, this.value = t.value, this.line = t.line;
	}
}, ui = 10, di = 13, G = 32;
function fi(e) {}
function pi(e) {
	if (typeof e == "function") throw TypeError("`config` must be an object, got a function instead. Did you mean `createParser({onEvent: fn})`?");
	let { onEvent: t = fi, onError: n = fi, onRetry: r = fi, onComment: i, maxBufferSize: a } = e, o = [], s = 0, c = !0, l, u = "", d = 0, f, p = !1;
	function m(e) {
		if (p) throw Error("Cannot feed parser: it was terminated after exceeding the configured max buffer size. Call `reset()` to resume parsing.");
		if (c && (c = !1, e.charCodeAt(0) === 239 && e.charCodeAt(1) === 187 && e.charCodeAt(2) === 191 && (e = e.slice(3))), o.length === 0) {
			let t = g(e);
			t !== "" && (o.push(t), s = t.length), h();
			return;
		}
		if (e.indexOf("\n") === -1 && e.indexOf("\r") === -1) {
			o.push(e), s += e.length, h();
			return;
		}
		o.push(e);
		let t = o.join("");
		o.length = 0, s = 0;
		let n = g(t);
		n !== "" && (o.push(n), s = n.length), h();
	}
	function h() {
		a !== void 0 && (s + u.length <= a || (p = !0, o.length = 0, s = 0, l = void 0, u = "", d = 0, f = void 0, n(new li(`Buffered data exceeded max buffer size of ${a} characters`, { type: "max-buffer-size-exceeded" }))));
	}
	function g(e) {
		let n = 0;
		if (e.indexOf("\r") === -1) {
			let r = e.indexOf("\n", n);
			for (; r !== -1;) {
				if (n === r) {
					d > 0 && t({
						id: l,
						event: f,
						data: u
					}), l = void 0, u = "", d = 0, f = void 0, n = r + 1, r = e.indexOf("\n", n);
					continue;
				}
				let i = e.charCodeAt(n);
				if (mi(e, n, i)) {
					let i = e.charCodeAt(n + 5) === G ? n + 6 : n + 5, a = e.slice(i, r);
					if (d === 0 && e.charCodeAt(r + 1) === ui) {
						t({
							id: l,
							event: f,
							data: a
						}), l = void 0, u = "", f = void 0, n = r + 2, r = e.indexOf("\n", n);
						continue;
					}
					u = d === 0 ? a : `${u}
${a}`, d++;
				} else hi(e, n, i) ? f = e.slice(e.charCodeAt(n + 6) === G ? n + 7 : n + 6, r) || void 0 : _(e, n, r);
				n = r + 1, r = e.indexOf("\n", n);
			}
			return e.slice(n);
		}
		for (; n < e.length;) {
			let t = e.indexOf("\r", n), r = e.indexOf("\n", n), i = -1;
			if (t !== -1 && r !== -1 ? i = t < r ? t : r : t === -1 ? r !== -1 && (i = r) : i = t === e.length - 1 ? -1 : t, i === -1) break;
			_(e, n, i), n = i + 1, e.charCodeAt(n - 1) === di && e.charCodeAt(n) === ui && n++;
		}
		return e.slice(n);
	}
	function _(e, t, n) {
		if (t === n) {
			y();
			return;
		}
		let r = e.charCodeAt(t);
		if (mi(e, t, r)) {
			let r = e.charCodeAt(t + 5) === G ? t + 6 : t + 5, i = e.slice(r, n);
			u = d === 0 ? i : `${u}
${i}`, d++;
			return;
		}
		if (hi(e, t, r)) {
			f = e.slice(e.charCodeAt(t + 6) === G ? t + 7 : t + 6, n) || void 0;
			return;
		}
		if (r === 105 && e.charCodeAt(t + 1) === 100 && e.charCodeAt(t + 2) === 58) {
			let r = e.slice(e.charCodeAt(t + 3) === G ? t + 4 : t + 3, n);
			r.includes("\0") || (l = r);
			return;
		}
		if (r === 58) {
			if (i) {
				let r = e.slice(t, n);
				i(r.slice(e.charCodeAt(t + 1) === G ? 2 : 1));
			}
			return;
		}
		let a = e.slice(t, n), o = a.indexOf(":");
		if (o === -1) {
			v(a, "", a);
			return;
		}
		let s = a.slice(0, o), c = a.charCodeAt(o + 1) === G ? 2 : 1;
		v(s, a.slice(o + c), a);
	}
	function v(e, t, i) {
		switch (e) {
			case "event":
				f = t || void 0;
				break;
			case "data":
				u = d === 0 ? t : `${u}
${t}`, d++;
				break;
			case "id":
				t.includes("\0") || (l = t);
				break;
			case "retry":
				/^\d+$/.test(t) ? r(parseInt(t, 10)) : n(new li(`Invalid \`retry\` value: "${t}"`, {
					type: "invalid-retry",
					value: t,
					line: i
				}));
				break;
			default: n(new li(`Unknown field "${e.length > 20 ? `${e.slice(0, 20)}\u2026` : e}"`, {
				type: "unknown-field",
				field: e,
				value: t,
				line: i
			}));
		}
	}
	function y() {
		d > 0 && t({
			id: l,
			event: f,
			data: u
		}), l = void 0, u = "", d = 0, f = void 0;
	}
	function b(e = {}) {
		if (e.consume && o.length > 0) {
			let e = o.join("");
			_(e, 0, e.length);
		}
		c = !0, l = void 0, u = "", d = 0, f = void 0, o.length = 0, s = 0, p = !1;
	}
	return {
		feed: m,
		reset: b
	};
}
function mi(e, t, n) {
	return n === 100 && e.charCodeAt(t + 1) === 97 && e.charCodeAt(t + 2) === 116 && e.charCodeAt(t + 3) === 97 && e.charCodeAt(t + 4) === 58;
}
function hi(e, t, n) {
	return n === 101 && e.charCodeAt(t + 1) === 118 && e.charCodeAt(t + 2) === 101 && e.charCodeAt(t + 3) === 110 && e.charCodeAt(t + 4) === 116 && e.charCodeAt(t + 5) === 58;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/eventsource-parser@3.1.1/node_modules/eventsource-parser/dist/stream.js
var gi = class extends TransformStream {
	constructor({ onError: e, onRetry: t, onComment: n, maxBufferSize: r } = {}) {
		let i;
		super({
			start(a) {
				i = pi({
					onEvent: (e) => {
						a.enqueue(e);
					},
					onError(t) {
						typeof e == "function" && e(t), (e === "terminate" || t.type === "max-buffer-size-exceeded") && a.error(t);
					},
					onRetry: t,
					onComment: n,
					maxBufferSize: r
				});
			},
			transform(e) {
				i.feed(e);
			}
		});
	}
}, _i = Symbol.for("toonflow.modelCatalog.v1"), vi = globalThis, yi = 3e4, K = vi[_i] ??= bi();
function bi() {
	let e = {
		entries: /* @__PURE__ */ new Map(),
		listeners: /* @__PURE__ */ new Set()
	};
	if (typeof window < "u") {
		let t = () => {
			if (document.visibilityState !== "hidden") for (let [t, n] of e.entries) !n.pending && n.expires <= Date.now() && wi(t).catch(() => {});
		}, n = (e) => {
			(e.type !== "toonflow:plugin-installed" || e.detail?.type === "provider") && (Ci("language"), Ci("media"));
		};
		window.addEventListener("focus", t), document.addEventListener("visibilitychange", t), window.addEventListener("toonflow:provider-config-changed", n), window.addEventListener("toonflow:plugin-installed", n);
	}
	return e;
}
function xi(e) {
	for (let t of K.listeners) t(e);
}
function Si(e) {
	return K.listeners.add(e), () => {
		K.listeners.delete(e);
	};
}
function Ci(e) {
	K.entries.delete(e), xi(e);
}
async function wi(e, t, n = !1) {
	t?.throwIfAborted();
	let r = K.entries.get(e);
	if (!r || !r.pending && (n || r.expires <= Date.now())) {
		let t = r?.models, n = !!r && r.expires <= Date.now(), i = {
			models: t,
			expires: Infinity
		};
		K.entries.set(e, i), i.pending = fetch(e === "language" ? "/api/ai/models" : "/api/ai/media/models", {
			cache: "no-store",
			headers: { "x-toonflow-workspace": "1" },
			signal: AbortSignal.timeout(15e3)
		}).then(async (e) => {
			let t = await e.json();
			if (!e.ok || t.code !== 200 || !Array.isArray(t.data)) throw Error(t.message || "读取模型失败，请稍后重试");
			return t.data;
		}).then((r) => (i.models = r, i.pending = void 0, i.expires = Date.now() + yi, K.entries.get(e) === i && t && (n || JSON.stringify(t) !== JSON.stringify(r)) && xi(e), r)).catch((n) => {
			throw K.entries.get(e) === i && (t ? (i.pending = void 0, i.expires = 0) : K.entries.delete(e)), n;
		}), r = i;
	}
	let i = r, a = () => {};
	try {
		let r = i.pending ?? Promise.resolve(i.models ?? []), o = t ? await Promise.race([r, new Promise((e, n) => {
			a = () => n(t.reason), t.addEventListener("abort", a, { once: !0 });
		})]) : await r;
		return t?.throwIfAborted(), K.entries.get(e) === i ? o : wi(e, t, n);
	} finally {
		t?.removeEventListener("abort", a);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/nodeScaffold/src/nodeAi.ts
function Ti(e) {
	return {
		providerId: e.providerId,
		modelId: e.providerId === "multiTenant" ? e.routeId ?? e.modelId : e.modelId
	};
}
function Ei(e) {
	let t = Ti(e);
	return JSON.stringify([t.providerId, t.modelId]);
}
function Di(e, t) {
	let n;
	if (typeof t == "string") {
		let e;
		try {
			e = JSON.parse(t);
		} catch {
			return;
		}
		if (!Array.isArray(e) || e.length !== 2 || !e.every((e) => typeof e == "string")) return;
		n = {
			providerId: e[0],
			modelId: e[1]
		};
	} else n = t;
	if (n && typeof n.providerId == "string" && n.providerId && typeof n.modelId == "string" && n.modelId) return e.find((e) => e.providerId === n.providerId && (e.modelId === n.modelId || e.aliases?.includes(n.modelId) || n.providerId === "multiTenant" && e.routeId === n.modelId));
}
function Oi(r, i) {
	let a = n(() => Di(e(r), i.value));
	return t(a, (e) => {
		if (!e || e.providerId !== "multiTenant" && !e.aliases?.length) return;
		let t = Ei(e);
		i.value !== t && (i.value = t);
	}, {
		immediate: !0,
		flush: "sync"
	}), a;
}
async function ki(e) {
	let t = await e.json();
	if (!e.ok || t.code !== 200) throw Object.assign(Error(t.message || `AI 请求失败（HTTP ${e.status}），请稍后重试。`), { status: e.status });
	return t.data;
}
var Ai = Symbol.for("toonflow.nodeMediaPrices"), ji = globalThis, Mi = ji[Ai] ??= (() => {
	let e = {
		prices: /* @__PURE__ */ new Map(),
		requestedAt: /* @__PURE__ */ new Map()
	};
	return typeof window < "u" && Si((t) => {
		t === "media" && e.prices.clear();
	}), e;
})(), Ni = Symbol.for("toonflow.nodeMediaTasks.v2"), Pi = globalThis, Fi = Pi[Ni] ??= Ii();
function Ii() {
	let e = /* @__PURE__ */ new Map(), t, n = !1;
	function r(r = 1e3) {
		!n && t === void 0 && e.size && (t = setTimeout(i, r));
	}
	async function i() {
		t = void 0, n = !0;
		try {
			let t = new Map([...e.values()].map((e) => [JSON.stringify([e.directory, !!e.resume]), {
				directory: e.directory,
				resume: !!e.resume
			}]));
			for (let { directory: n, resume: r } of t.values()) {
				let t = [...e].filter(([, e]) => e.directory === n && !!e.resume === r).map(([e]) => e);
				for (let i = 0; i < t.length; i += 100) {
					let a = t.slice(i, i + 100).filter((t) => e.has(t));
					if (!a.length) continue;
					let o = new Map(a.map((t) => [t, e.get(t)]));
					try {
						let t = await fetch("/api/ai/media/tasks/status", {
							method: "POST",
							headers: {
								"Content-Type": "application/json",
								"x-toonflow-workspace": "1"
							},
							body: JSON.stringify({
								directory: n,
								taskIds: a,
								...r ? { resume: !0 } : {}
							}),
							signal: AbortSignal.timeout(1e4)
						}).then(ki), i = new Map(t.map((e) => [e.taskId, e]));
						for (let t of a) {
							let n = e.get(t);
							if (!n || n !== o.get(t)) continue;
							let r = i.get(t);
							if (!r) throw Error("生成任务响应不完整，请重试");
							n.resume = !1, n.failedAt = void 0;
							try {
								await n.onStatus?.(r);
							} catch (e) {
								n.fail(e);
								continue;
							}
							r.result && n.finish(r.result);
						}
					} catch (t) {
						for (let n of a) {
							let r = e.get(n);
							r && r === o.get(n) && (r.failedAt ??= Date.now(), r.failedAt + 9e4 <= Date.now() && r.fail(Object.assign(t instanceof Error ? t : /* @__PURE__ */ Error("生成状态查询中断"), { mediaTaskDisconnected: !0 })));
						}
					}
				}
			}
		} finally {
			n = !1, r();
		}
	}
	function a(n, i, a, o = {}, s = !1) {
		if (a.throwIfAborted(), e.has(i)) throw Error("生成任务已在当前窗口查询，请等待查询结束");
		return new Promise((c, l) => {
			let u = () => {
				e.get(i) === f && e.delete(i), a.removeEventListener("abort", d), e.size || (clearTimeout(t), t = void 0);
			}, d = () => {
				u(), l(a.reason);
			}, f = {
				directory: n,
				resume: s,
				onStatus: o.onStatus,
				finish(e) {
					u(), e.code === 200 && e.data ? c(e.data) : l(Object.assign(Error(e.message || "媒体生成失败"), { credentialRejected: e.credentialRejected }));
				},
				fail(e) {
					u(), l(e);
				}
			};
			e.set(i, f), a.addEventListener("abort", d, { once: !0 }), r();
		});
	}
	return { wait: a };
}
async function Li(e, t, n, r) {
	let { providerId: i, modelId: a, references: o, directory: s, onEvent: c } = e, l = ci();
	try {
		r.throwIfAborted();
		let e = await fetch("/api/ai/generate", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-toonflow-workspace": "1"
			},
			body: JSON.stringify({
				providerId: i,
				modelId: a,
				context: t,
				directory: s,
				references: o,
				requestId: crypto.randomUUID()
			}),
			signal: r
		});
		if (e.ok || await ki(e), !e.body || !e.headers.get("content-type")?.includes("text/event-stream")) throw Error("AI 未返回预期的 SSE 数据流，无法接收生成内容。");
		let n = e.body.pipeThrough(new TextDecoderStream()).pipeThrough(new gi()).getReader();
		try {
			for (;;) {
				let { value: e, done: t } = await n.read();
				if (r.throwIfAborted(), t) throw Error("AI 数据流提前结束，生成内容可能不完整，请重试。");
				let i = JSON.parse(e.data);
				if (i.type === "error") throw Error(i.message || "AI 生成失败");
				if ((i.type === "text" || i.type === "reasoning") && c?.(i), i.type !== "done") continue;
				let a = i.message;
				if (a?.role !== "assistant" || !Array.isArray(a.content)) throw Error("AI 返回的消息不完整，请确认 Toonflow 服务端已更新后重试。");
				if (a.stopReason === "deferred" || a.stopReason === "pending") throw Error("AI 返回的任务尚未完成，本次生成未能正常结束。");
				if (a.stopReason === "error" || a.stopReason === "aborted") throw Error(a.errorMessage || "AI 请求失败");
				l.push({
					type: "start",
					partial: {
						...a,
						content: [],
						stopReason: "pending"
					}
				}), l.push({
					type: "done",
					reason: a.stopReason,
					message: a
				});
				break;
			}
		} finally {
			await n.cancel().catch(() => {}), n.releaseLock();
		}
	} catch (e) {
		let t = r.aborted ? "aborted" : "error";
		l.push({
			type: "error",
			reason: t,
			error: {
				role: "assistant",
				content: [],
				api: n.api,
				provider: n.provider,
				model: n.id,
				timestamp: Date.now(),
				stopReason: t,
				errorMessage: e instanceof Error ? e.message : "AI 请求失败",
				usage: {
					input: 0,
					output: 0,
					cacheRead: 0,
					cacheWrite: 0,
					totalTokens: 0,
					cost: {
						input: 0,
						output: 0,
						cacheRead: 0,
						cacheWrite: 0,
						total: 0
					}
				}
			}
		});
	}
	return l;
}
function Ri(e = {}) {
	let t = new AbortController();
	r(() => t.abort());
	let n = (e) => e ? AbortSignal.any([t.signal, e]) : t.signal, i = /* @__PURE__ */ new Set(), a = Si((n) => {
		i.has(n) && !t.signal.aborted && e.onModelsChanged && Promise.resolve().then(() => {
			if (!t.signal.aborted) return e.onModelsChanged?.();
		}).catch(() => {});
	});
	r(a);
	async function o(e, t = !1) {
		return i.add("language"), wi("language", n(e), t);
	}
	async function s(e, t = !1) {
		return i.add("media"), wi("media", n(e), t);
	}
	async function c(e, t) {
		let r = n(t);
		r.throwIfAborted();
		let i = e;
		if (e.providerId === "multiTenant") {
			let t = Di(await s(r, !0), e);
			if (!t) throw Error("所选模型不存在，请重新选择");
			e = {
				...e,
				modelId: t.modelId
			};
		}
		let a = Date.now(), { prices: o, requestedAt: l } = Mi;
		for (let [e, t] of o) t.expires <= a && o.delete(e);
		for (let [e, t] of l) t + 2e3 <= a && l.delete(e);
		let u = JSON.stringify({
			...e,
			outputDirectory: void 0
		}), d = o.get(u);
		if (!d) {
			let n = JSON.stringify([
				e.directory,
				e.outputDirectory,
				e.providerId
			]), s = (l.get(n) ?? 0) + 2e3 - a;
			if (s > 0) {
				let e, n = () => {};
				try {
					return await new Promise((t, i) => {
						e = setTimeout(t, s), n = () => i(r.reason), r.addEventListener("abort", n, { once: !0 });
					}), await c(i, t);
				} finally {
					clearTimeout(e), r.removeEventListener("abort", n);
				}
			}
			l.set(n, a), l.size > 500 && l.delete(l.keys().next().value), o.size >= 500 && o.delete(o.keys().next().value);
			let f = !!(e.images?.length || "videos" in e && e.videos?.length || "audios" in e && e.audios?.length || "firstFrame" in e && e.firstFrame || "lastFrame" in e && e.lastFrame), p = {
				expires: Infinity,
				value: Promise.resolve(null)
			};
			p.value = fetch("/api/ai/media/price", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-toonflow-workspace": "1"
				},
				body: JSON.stringify(e),
				signal: AbortSignal.timeout(15e3)
			}).then(ki).then((e) => {
				if (e !== null && (!e || typeof e.price != "string" || !e.price.trim() || typeof e.tips != "string")) throw Error("价格响应格式不正确");
				return p.expires = f ? 0 : Date.now() + 3e4, e;
			}).catch((e) => {
				throw p.expires = Date.now() + 5e3, e;
			}), o.set(u, p), d = p;
		}
		let f = () => {};
		try {
			let e = await Promise.race([d.value, new Promise((e, t) => {
				f = () => t(r.reason), r.addEventListener("abort", f, { once: !0 });
			})]);
			return r.throwIfAborted(), o.get(u) === d ? e : c(i, t);
		} finally {
			r.removeEventListener("abort", f);
		}
	}
	async function l(e, t, r, i = {}) {
		let a = n(r);
		if (a.throwIfAborted(), t.providerId === "multiTenant") {
			let e = Di(await s(a, !0), t);
			if (!e) throw Error("所选模型不存在，请重新选择");
			t = {
				...t,
				modelId: e.modelId
			}, a.throwIfAborted();
		}
		let o = i.taskId ?? crypto.randomUUID(), c = fetch("/api/ai/media/generate", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-toonflow-workspace": "1"
			},
			body: JSON.stringify({
				...t,
				mediaType: e,
				taskId: o,
				nodeId: i.nodeId,
				canvasPath: i.canvasPath
			}),
			signal: AbortSignal.timeout(3e4)
		}).then((e) => ki(e).catch((t) => {
			throw !a.aborted && t instanceof Error && [
				400,
				401,
				403,
				404,
				405,
				413,
				415,
				422,
				429
			].includes(e.status) && Object.assign(t, { mediaTaskRejected: !0 }), t;
		})).then(async (e) => (i.isCancelled?.() && await m(t.directory, o), e)), l = () => {
			i.taskId || c.then(() => m(t.directory, o), () => m(t.directory, o)).catch(() => {});
		};
		a.addEventListener("abort", l, { once: !0 });
		let u = () => {};
		try {
			let e = await Promise.race([c, new Promise((e, t) => {
				u = () => t(a.reason), a.addEventListener("abort", u, { once: !0 });
			})]);
			if (a.throwIfAborted(), e.taskId !== o) throw Error("生成任务响应无效，无法确认任务状态，请确认 Toonflow 服务端已更新后重试。");
		} catch (e) {
			throw a.aborted || l(), a.removeEventListener("abort", l), e;
		} finally {
			a.removeEventListener("abort", u);
		}
		try {
			return await Fi.wait(t.directory, o, a, i);
		} catch (e) {
			throw !i.taskId && e?.mediaTaskDisconnected && m(t.directory, o).catch(() => {}), e;
		} finally {
			a.removeEventListener("abort", l);
		}
	}
	function u(e, t, n) {
		return l("image", e, t, n);
	}
	function d(e, t, n) {
		return l("video", e, t, n);
	}
	function f(e, t, n) {
		return l("audio", e, t, n);
	}
	function p(e, t, r, i) {
		return Fi.wait(e, t, n(r), i, !0);
	}
	async function m(e, t) {
		await fetch("/api/ai/media/tasks/cancel", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-toonflow-workspace": "1"
			},
			body: JSON.stringify({
				directory: e,
				taskIds: [t]
			}),
			signal: AbortSignal.timeout(1e4)
		}).then(ki);
	}
	async function h(e) {
		let t = n(e.signal), r = e.tools?.length ? AbortSignal.any([t, AbortSignal.timeout(6e5)]) : t, { providerId: i, modelId: a, prompt: s, systemPrompt: c, onEvent: l } = e;
		if (!s.trim()) throw Error("请输入提示词");
		let u = e.tools ?? [];
		if (new Set(u.map((e) => e.name)).size !== u.length) throw Error("工具名称不能重复");
		let d = Di(await o(r, i === "multiTenant"), {
			providerId: i,
			modelId: a
		});
		if (!d) throw Error("所选模型不存在，请重新选择");
		let f = {
			id: d.modelId,
			name: d.label,
			provider: d.providerId,
			api: d.protocol,
			baseUrl: "",
			reasoning: !1,
			input: ["text", "image"],
			cost: {
				input: 0,
				output: 0,
				cacheRead: 0,
				cacheWrite: 0
			},
			contextWindow: d.contextWindow ?? 262144,
			maxTokens: d.maxOutputTokens ?? 32768
		}, p = u.map((e) => ({
			name: e.name,
			label: e.name,
			description: e.description,
			parameters: e.parameters,
			async execute(t, n, i) {
				if (r.throwIfAborted(), !n || typeof n != "object" || Array.isArray(n)) throw Error("工具参数格式错误：必须是对象。");
				let a = await e.execute(n, i) ?? null;
				return r.throwIfAborted(), {
					content: [{
						type: "text",
						text: JSON.stringify(a) ?? "null"
					}],
					details: void 0
				};
			}
		})), m = 0, h = 0, g = Ti(d), _ = await ai([{
			role: "user",
			content: s,
			timestamp: Date.now()
		}], {
			systemPrompt: c ?? "",
			messages: [],
			tools: p
		}, {
			model: f,
			convertToLlm: (e) => e,
			toolExecution: "sequential",
			shouldStopAfterTurn: ({ message: e }) => ++m >= 40 || e.stopReason === "length"
		}, (e) => {
			if (r.throwIfAborted(), e.type === "tool_execution_start" && l?.({
				type: "toolStart",
				id: e.toolCallId,
				name: e.toolName,
				args: e.args
			}), e.type === "tool_execution_end" && l) {
				let t = e.result.content.filter((e) => e.type === "text").map((e) => e.text).join("\n");
				l({
					type: "toolEnd",
					id: e.toolCallId,
					name: e.toolName,
					result: e.isError ? t : JSON.parse(t),
					isError: e.isError
				});
			}
		}, r, async (t, n) => {
			let i = h++ === 0 || d.providerId !== "multiTenant" ? d : Di(await o(r, !0), g);
			if (!i) throw Error("所选模型不存在，请重新选择");
			return Li({
				...e,
				providerId: i.providerId,
				modelId: i.modelId
			}, n, f, r);
		});
		r.throwIfAborted();
		let v = _.findLast((e) => e.role === "assistant");
		if (!v) throw Error("AI 未返回结果");
		if (v.stopReason === "error" || v.stopReason === "aborted") throw Error(v.errorMessage || "AI 请求失败");
		if (u.length && v.stopReason === "length") throw Error("模型输出达到上限，请精简任务后重试");
		if (v.content.some((e) => e.type === "toolCall")) throw Error("AI 已达到 40 轮调用上限，请缩小任务后重试");
		let y = v.content.filter((e) => e.type === "text").map((e) => e.text).join(""), b = v.content.filter((e) => e.type === "thinking").map((e) => e.thinking).join("");
		return {
			text: y,
			...b ? { reasoning: b } : {}
		};
	}
	return {
		getModels: o,
		getMediaModels: s,
		getMediaPrice: c,
		generateImage: u,
		generateVideo: d,
		generateAudio: f,
		resumeMedia: p,
		cancelMedia: m,
		generate: h
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/platform.ts
var zi = new URLSearchParams(window.location.search), Bi = zi.get("desktop") === "1", Vi = zi.get("mobile") === "1", Hi = (Vi || Bi) && zi.get("remote") === "1", Ui = [
	"actual",
	"browser",
	"windowsDesktop",
	"macDesktop",
	"mobile"
], Wi = {
	isDesktop: Bi,
	isMobile: Vi,
	isRemoteConnection: Hi,
	isLocalDesktop: Bi && !Hi,
	isLocalMobile: Vi && !Hi,
	isWindows: /Windows/i.test(navigator.userAgent),
	isMac: navigator.platform.includes("Mac")
}, q = Ui.find((e) => e === zi.get("simulatePlatform")) ?? "actual", Gi = q === "actual" ? Wi.isMobile : q === "mobile";
q === "actual" && Wi.isDesktop;
var Ki = Wi.isRemoteConnection, qi = Gi && !Ki;
(q === "actual" || q === "browser") && Wi.isWindows;
var J = q === "actual" || q === "browser" ? Wi.isMac : q === "macDesktop", Ji = y(g().regex(/^[a-z][a-zA-Z0-9]{0,63}$/, "名称需以小写字母开头，只能包含字母和数字，最多 64 个字符")).max(100, "每类最多追加 100 个工具名称").default([]), Yi = v({
	allowImage: m().default(!0),
	allowVideo: m().default(!0),
	allowAudio: m().default(!0),
	imageToolNames: Ji,
	videoToolNames: Ji,
	audioToolNames: Ji
});
function Xi(e, t) {
	let n = e.startsWith("node:") ? e.slice(5) : e;
	return (t.allowImage || n !== "generateImage" && !t.imageToolNames.includes(n)) && (t.allowVideo || n !== "generateVideo" && !t.videoToolNames.includes(n)) && (t.allowAudio || n !== "generateAudio" && !t.audioToolNames.includes(n));
}
var Y = g().min(1).max(256), Zi = v({
	x: S().finite(),
	y: S().finite()
}), Qi = Y.optional(), $i = g().min(1).max(4096).optional(), ea = y(Y).min(1).max(20), ta = g().regex(/^n[1-9]\d?$/), na = x([
	"image",
	"video",
	"audio",
	"text"
]), ra = g().regex(/^[a-zA-Z0-9_-]{1,80}$/).refine((e) => ![
	"__proto__",
	"constructor",
	"prototype"
].includes(e)), ia = {
	key: ta,
	title: g().trim().min(1).max(160),
	position: v({
		x: S().min(-5e4).max(5e4),
		y: S().min(-5e4).max(5e4)
	})
}, aa = v({
	nodes: y(_("kind", [
		v({
			...ia,
			kind: h("workflow"),
			workflowId: g().regex(/^[a-zA-Z0-9_.-]{1,128}$/),
			workflowName: g().max(160),
			prompt: g().max(12e3),
			parent: ta.optional(),
			values: d(ra, f([
				g().max(12e3),
				S().finite(),
				m()
			]))
		}),
		v({
			...ia,
			kind: h("group"),
			parent: ta.optional(),
			width: S().min(1).max(2e4),
			height: S().min(1).max(2e4)
		}),
		v({
			...ia,
			kind: na
		})
	])).min(1).max(48),
	edges: y(v({
		source: ta,
		port: na,
		target: ta,
		fields: y(ra).max(32)
	})).max(64)
}).refine((e) => {
	let t = new Map(e.nodes.map((e) => [e.key, e.kind])), n = new Set(e.edges.map((e) => [
		e.source,
		e.port,
		e.target
	].join("/"))), r = new Set(e.edges.flatMap((e) => e.fields.map((t) => e.target + "/" + t))), i = new Map(e.nodes.flatMap((e) => "parent" in e && e.parent ? [[e.key, e.parent]] : [])), a = /* @__PURE__ */ new Map();
	for (let t of e.edges) a.set(t.source, [...a.get(t.source) || [], t.target]);
	function o(e, t) {
		let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
		function i(e) {
			return r.has(e) ? !1 : n.has(e) ? !0 : (r.add(e), t(e).every(i) ? (r.delete(e), n.add(e), !0) : !1);
		}
		return e.every(i);
	}
	return t.size === e.nodes.length && n.size === e.edges.length && r.size === e.edges.reduce((e, t) => e + t.fields.length, 0) && e.nodes.some((e) => e.kind === "workflow") && [...i.values()].every((e) => t.get(e) === "group") && e.edges.every((e) => t.has(e.source) && t.get(e.target) === "workflow" && e.source !== e.target && (t.get(e.source) === "workflow" ? e.port !== "text" : t.get(e.source) === e.port)) && o([...t.keys()], (e) => a.get(e) || []) && o([...t.keys()], (e) => i.has(e) ? [i.get(e)] : []);
}, "工作流模板的节点、连线或参数位置无效"), oa = v({
	container: x([
		"mp4",
		"mov",
		"webm",
		"mkv"
	]).optional(),
	shortEdge: S().int().min(360).max(2160).optional(),
	fps: S().min(1).max(120).optional(),
	range: x(["full", "marked"]).optional(),
	subtitleMode: h("sidecar").optional()
}), sa = g().regex(/^[a-z0-9_-]{1,180}$/i), ca = g().min(1).max(128), la = S().positive().max(10), ua = {
	type: x([
		"text",
		"subtitle",
		"transcript"
	]),
	id: Y,
	cueId: Y.optional()
}, da = x([
	"16:9",
	"9:16",
	"1:1",
	"4:5",
	"5:4",
	"4:3",
	"3:4",
	"21:9",
	"9:21"
]), fa = {
	mode: x([
		"fit",
		"cover",
		"subject"
	]),
	anchor: x([
		"center",
		"left",
		"right",
		"top",
		"bottom"
	]),
	subjects: y(v({
		id: Y,
		box: y(S().min(0).max(1)).length(4).nullable()
	})).min(1).max(60).optional()
}, pa = {
	position: x([
		"top-left",
		"top-right",
		"bottom-left",
		"bottom-right",
		"center"
	]).optional(),
	size: x([
		"small",
		"medium",
		"large"
	]).optional(),
	range: v({
		start: S().nonnegative(),
		end: S().positive()
	}).refine((e) => e.end > e.start).optional()
}, ma = v({
	mediaId: Y,
	sourceRevision: S().int().nonnegative()
}), ha = _("op", [
	v({
		op: h("trim"),
		id: Y,
		edge: x(["start", "end"]),
		seconds: S().positive().max(600)
	}),
	v({
		op: h("splitClip"),
		id: Y,
		clock: x(["clip", "timeline"]),
		points: y(S().min(0).max(86400)).min(1).max(8)
	}),
	v({
		op: h("move"),
		id: Y,
		anchor: Y,
		placement: x(["before", "after"])
	}),
	v({
		op: h("caption"),
		id: Y,
		cue: S().int().min(1).max(1e4).optional(),
		text: g().max(500).refine((e) => !!e.trim())
	}),
	v({
		op: h("addCaption"),
		id: Y,
		text: g().max(500).refine((e) => !!e.trim()),
		start: S().nonnegative().optional(),
		end: S().positive().optional()
	}),
	v({
		op: h("speechCaptions"),
		clips: y(v({
			id: Y,
			mediaId: Y,
			sourceFps: S().positive(),
			cues: y(v({
				start: S().nonnegative(),
				end: S().positive(),
				text: g().min(1).max(3e3),
				sourceText: g().min(1).max(500).optional()
			})).min(1).max(1500)
		})).min(1).max(60)
	}),
	v({
		op: h("translatedCaptions"),
		rows: y(v({
			...ua,
			expected: g().min(1).max(3e3),
			source: g().min(1).max(2e3),
			text: g().min(1).max(3e3)
		})).min(1).max(1500)
	}),
	v({
		op: h("captionLayout"),
		rows: y(v({
			...ua,
			clipId: Y.optional()
		})).min(1).max(1500),
		vertical: x([
			"top",
			"middle",
			"bottom"
		]).optional(),
		timing: _("kind", [v({
			kind: h("shift"),
			seconds: S().min(-600).max(600).refine((e) => e !== 0)
		}), v({
			kind: h("range"),
			start: S().nonnegative(),
			end: S().positive(),
			clipId: Y.optional()
		})]).optional()
	}).refine((e) => e.vertical !== void 0 || e.timing !== void 0),
	v({
		op: h("reframe"),
		ratio: da.optional(),
		...fa,
		keepCaptions: h(!0).optional(),
		clipIds: y(Y).min(1).max(60).optional()
	}).refine((e) => e.mode === "subject" == !!e.subjects),
	v({
		op: h("deliveryVariants"),
		...fa,
		variants: y(v({
			name: g().trim().min(1).max(80),
			ratio: da
		})).min(1).max(4)
	}).refine((e) => e.mode === "subject" == !!e.subjects && new Set(e.variants.map((e) => e.name)).size === e.variants.length),
	v({
		op: h("addSticker"),
		clipId: Y.optional(),
		...pa,
		asset: f([v({ preset: x([
			"star",
			"heart",
			"sparkle",
			"arrow",
			"check"
		]) }), ma])
	}),
	v({
		op: h("updateSticker"),
		id: Y,
		clipId: Y.optional(),
		sequenceTime: h(!0).optional(),
		...pa
	}).refine((e) => !!(e.position || e.size || e.range) && (!e.sequenceTime || !!e.range && !e.clipId)),
	v({
		op: h("removeSticker"),
		id: Y,
		clipId: Y.optional()
	}),
	v({
		op: h("insertClips"),
		placement: x([
			"start",
			"end",
			"before",
			"after"
		]),
		anchorId: Y.optional(),
		assets: y(ma).min(1).max(8)
	}).refine((e) => ["before", "after"].includes(e.placement) === !!e.anchorId),
	v({
		op: h("insertContinuation"),
		id: Y,
		edge: x(["before", "after"]),
		seconds: S().int().min(1).max(60),
		asset: ma
	}),
	v({
		op: h("replaceClip"),
		id: Y,
		asset: ma,
		sourceStart: S().nonnegative().max(86400).optional()
	}),
	v({
		op: h("removeClip"),
		id: Y,
		closeGap: h(!0).optional()
	}),
	v({
		op: h("addMusic"),
		asset: ma.extend({ sha256: g().regex(/^[a-f\d]{64}$/).optional() }),
		from: S().min(0).lt(86400),
		to: S().max(86400).optional(),
		db: S().min(-60).max(12),
		role: h("narration").optional()
	}).refine((e) => e.to === void 0 || e.to > e.from),
	v({
		op: h("audioFades"),
		id: Y,
		trackId: Y,
		fadeIn: S().min(0).max(86400).optional(),
		fadeOut: S().min(0).max(86400).optional()
	}).refine((e) => e.fadeIn !== void 0 || e.fadeOut !== void 0),
	v({
		op: h("audioMute"),
		id: Y,
		muted: m()
	}),
	v({
		op: h("syncMusicCuts"),
		audioId: Y,
		asset: ma,
		beats: y(S().int().nonnegative()).min(1).max(1500),
		tolerance: S().min(.05).max(1),
		cut: v({
			left: Y,
			right: Y
		}).optional()
	}),
	v({
		op: h("effect"),
		id: Y,
		effect: x([
			"brightness",
			"contrast",
			"saturation",
			"temperature",
			"blur"
		]),
		value: S().finite()
	}),
	v({
		op: h("speed"),
		id: Y,
		rate: S().finite().min(.1).max(16)
	}),
	v({
		op: h("transition"),
		left: Y,
		right: Y,
		style: ca,
		seconds: la.optional()
	}),
	v({
		op: h("updateTransition"),
		left: Y,
		right: Y,
		style: ca.optional(),
		seconds: la.optional()
	}).refine((e) => e.style !== void 0 || e.seconds !== void 0, "请指定转场样式或时长"),
	v({
		op: h("removeTransition"),
		left: Y,
		right: Y
	}),
	v({
		op: h("gain"),
		id: Y,
		db: S().min(-60).max(12)
	})
]), X = {
	getCanvas: v({
		canvasId: Qi,
		include: y(x(["canvases", "nodeTypes"])).max(2).optional(),
		cursor: $i,
		limit: S().int().min(1).max(100).default(30)
	}),
	findCanvasNodes: v({
		canvasId: Qi,
		query: g().max(200).optional(),
		types: y(Y).max(20).optional(),
		selectedOnly: m().optional(),
		cursor: $i,
		limit: S().int().min(1).max(100).default(30)
	}),
	getCanvasNodes: v({
		canvasId: Qi,
		nodeIds: ea.refine((e) => new Set(e).size === e.length, "nodeIds 不能重复，请先去重"),
		fields: y(x([
			"label",
			"type",
			"position",
			"ports",
			"data",
			"outputs"
		])).max(6).default([
			"label",
			"type",
			"position"
		]),
		dataKeys: y(Y).min(1).max(20).optional(),
		path: y(g().max(256)).min(1).max(64).refine((e) => [
			"label",
			"type",
			"position",
			"ports",
			"data",
			"outputs"
		].includes(e[0]), "path 必须从节点投影字段开始").refine((e) => new TextEncoder().encode(JSON.stringify(e)).byteLength <= 2048, "path 的 JSON UTF-8 长度不能超过 2048 字节").optional(),
		valueOffset: S().int().min(0).default(0),
		valueLimit: S().int().min(1).max(100).default(30),
		textOffset: S().int().min(0).default(0),
		textLimit: S().int().min(1).max(4e3).default(1e3),
		cursor: $i
	}).refine((e) => !!e.path || e.textOffset === 0 && e.valueOffset === 0, "textOffset 或 valueOffset 大于 0 时必须提供 path"),
	getCanvasEdges: v({
		canvasId: Qi,
		nodeIds: ea.optional(),
		direction: x([
			"incoming",
			"outgoing",
			"both"
		]).default("both"),
		cursor: $i,
		limit: S().int().min(1).max(200).default(100)
	}),
	getNodeTools: v({
		canvasId: Qi,
		nodeIds: ea.refine((e) => new Set(e).size === e.length, "nodeIds 不能重复，请先去重"),
		names: y(Y).min(1).max(20).optional(),
		cursor: $i,
		limit: S().int().min(1).max(50).default(20)
	}),
	addCanvas: v({ name: g().trim().min(1).max(120).optional() }),
	switchCanvas: v({ canvasId: g().min(1).max(256) }),
	renameCanvas: v({
		canvasId: g().min(1).max(256).optional(),
		name: g().trim().min(1).max(120)
	}),
	addNode: v({
		type: g().min(1),
		position: Zi.optional(),
		label: g().trim().min(1).max(200).optional()
	}),
	deleteNodes: v({ nodeIds: y(Y).min(1).max(64) }),
	moveNodes: v({ moves: y(v({
		nodeId: Y,
		position: Zi
	})).min(1).max(64) }),
	renameNodes: v({ renames: y(v({
		nodeId: Y,
		label: g().trim().min(1).max(200)
	})).min(1).max(64) }),
	connectNodes: v({
		connections: y(v({
			source: Y,
			sourceHandle: g().min(1),
			target: Y,
			targetHandle: g().min(1),
			edgeId: g().uuid().optional()
		})).min(1).max(64),
		replaceEdgeIds: y(g().min(1).max(256)).max(64).optional()
	}),
	deleteEdges: v({ edgeIds: y(g().min(1).max(256)).min(1).max(64) }),
	selectNodes: v({ nodeIds: y(Y) }),
	workflowTemplateSnapshot: v({ nodeIds: ea }),
	workflowChainSnapshot: v({ nodeIds: ea }),
	insertWorkflowTemplate: v({
		requestId: g().uuid(),
		templateId: g().uuid(),
		graph: aa,
		externalInputs: y(v({
			key: ta,
			nodeId: Y,
			outputId: Y,
			expectedPath: g().min(1).max(2048).regex(/^(assets|deepoperation)\//)
		})).max(12).optional()
	}),
	canvasHistory: v({ direction: x(["undo", "redo"]) }),
	groupTimeline: f([
		v({
			groupId: Y,
			action: x([
				"read",
				"export",
				"close"
			])
		}),
		v({
			groupId: Y,
			action: h("read"),
			background: h(!0),
			sourceKeys: y(g().min(1).max(240)).min(1).max(1021),
			sourceFingerprint: g().regex(/^[a-f0-9]{64}$/).optional()
		}),
		v({
			groupId: Y,
			action: h("closeBackground"),
			sessionId: g().uuid()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("inspectTimeline")
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("readCaptionText"),
			revision: g().min(1).max(256),
			clipIds: y(Y).min(1).max(60).optional(),
			purpose: h("layout").optional()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: x(["readFrameSamples", "readMusicBeats"]),
			revision: g().min(1).max(256),
			clipId: Y
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("readStickerAsset"),
			revision: g().min(1).max(256),
			name: g().min(1).max(255)
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("readClipAssets"),
			revision: g().min(1).max(256),
			names: y(g().min(1).max(255)).min(1).max(8),
			purpose: h("audio").optional()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("readVideoEditSource"),
			revision: g().min(1).max(256),
			clipId: Y,
			extension: v({
				edge: x(["before", "after"]),
				seconds: S().int().min(1).max(60)
			}).optional()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("importVideoEditResult"),
			revision: g().min(1).max(256),
			requestId: g().uuid(),
			filePath: g().regex(/^deepoperation\/[\w.-]+\.(?:mp4|mov|webm)$/i),
			mimeType: x([
				"video/mp4",
				"video/webm",
				"video/quicktime"
			])
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("importProjectAudio"),
			revision: g().min(1).max(256),
			filePath: g().regex(/^deepoperation\/checked-[a-f\d]{64}\.(?:mp3|wav|opus|m4a|aac|flac|ogg)$/i),
			mimeType: x([
				"audio/mpeg",
				"audio/wav",
				"audio/ogg",
				"audio/mp4",
				"audio/aac",
				"audio/flac"
			]),
			sha256: g().regex(/^[a-f\d]{64}$/),
			displayName: g().trim().min(1).max(160)
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("prepareExport"),
			revision: g().min(1).max(256),
			exportOptions: oa.optional()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("readDeliverySequences"),
			background: h(!0).optional(),
			sequenceIds: y(sa).min(1).max(4),
			revision: g().min(1).max(256).optional(),
			exportOptions: oa
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("captureProjectHandoff"),
			requestId: g().uuid(),
			revision: g().min(1).max(256),
			format: x(["freecut", "otioz"])
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("startAgentExport"),
			requestId: g().uuid(),
			background: h(!0).optional(),
			revision: g().min(1).max(256),
			sequenceId: sa.optional(),
			exportOptions: oa
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("agentExportStatus"),
			requestId: g().uuid(),
			background: h(!0).optional(),
			revision: g().min(1).max(256)
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("prepareCaptions"),
			requestId: g().uuid(),
			revision: g().min(1).max(256),
			clipIds: y(Y).min(1).max(60),
			language: g().regex(/^[a-z]{2,3}$/).optional(),
			deadline: S().int().positive(),
			cancel: h(!0).optional()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("previewTimeline"),
			requestId: g().uuid(),
			revision: g().min(1).max(256),
			edits: y(ha).min(1).max(12),
			playback: x(["open", "close"]).optional()
		}),
		v({
			groupId: Y,
			sessionId: g().uuid(),
			action: h("editTimeline"),
			requestId: g().uuid(),
			revision: g().min(1).max(256),
			edits: y(ha).min(1).max(12)
		}),
		v({
			groupId: g().regex(/^creative-cut-[a-f0-9-]{36}$/),
			action: h("assemble"),
			title: g().min(1).max(180),
			sources: y(f([v({
				key: g().min(1).max(240),
				name: g().min(1).max(180),
				path: g().regex(/^deepoperation\/[\w.-]+\.(mp4|webm|mov|m4v)$/i),
				mimeType: x([
					"video/mp4",
					"video/webm",
					"video/quicktime"
				]),
				originNodeId: Y.optional(),
				caption: g().min(1).max(2e3).optional(),
				musicTiming: v({
					from: S().min(0).lt(180),
					to: S().positive().max(180)
				}).refine((e) => e.to > e.from && e.to - e.from <= 60.001).optional(),
				hasNarration: m().optional(),
				dialogueCues: y(v({
					offset: S().min(0).lt(60),
					limit: S().positive().max(60),
					text: g().min(1).max(2e3)
				})).min(1).max(12).optional()
			}), v({
				key: g().min(1).max(240),
				name: g().min(1).max(180),
				path: g().regex(/^deepoperation\/[\w.-]+\.(mp3|mp4|wav|flac|aac|ogg|opus|m4a)$/i),
				mimeType: x([
					"audio/mpeg",
					"audio/wav",
					"audio/flac",
					"audio/aac",
					"audio/ogg",
					"audio/mp4"
				]),
				originNodeId: Y.optional(),
				anchor: g().min(1).max(240).optional(),
				soundtrack: h(!0).optional(),
				voiceTrack: h(!0).optional(),
				voiceCues: y(v({
					startMs: S().int().nonnegative().max(36e5),
					endMs: S().int().positive().max(36e5),
					text: g().min(1).max(1e3)
				}).refine((e) => e.endMs > e.startMs)).min(1).max(300).optional(),
				musicTiming: v({
					from: S().min(0).max(86400),
					to: S().min(2).max(86580)
				}).refine((e) => e.to - e.from >= 1.999 && e.to - e.from <= 180.001).optional(),
				dialogue: v({
					offset: S().min(0).lt(60),
					limit: S().positive().max(60)
				}).optional(),
				effect: v({
					offset: S().min(0).lt(60),
					limit: S().min(.1).max(6),
					gain: S().min(-36).max(0)
				}).optional()
			}).refine((e) => e.voiceTrack ? !e.anchor && !e.soundtrack && !e.musicTiming && !e.dialogue && !e.effect : !e.voiceCues && (e.soundtrack ? !e.anchor && !e.dialogue && !e.effect : !!e.anchor && !e.musicTiming && !(e.dialogue && e.effect)))])).min(1).max(1021),
			open: m()
		})
	]),
	selectionAction: v({
		command: x([
			"group",
			"ungroup",
			"mergeGroup",
			"duplicate",
			"horizontal",
			"vertical",
			"grid"
		]),
		nodeIds: y(Y).min(1).max(256),
		label: g().trim().min(1).max(200).optional()
	}),
	arrangeCanvas: v({}),
	fitCanvas: v({ nodeIds: y(Y).optional() }),
	nodeTools: v({
		nodeId: Y,
		name: p(["node:", g().regex(/^[a-z][a-zA-Z0-9]{0,63}$/)]),
		args: d(g(), b())
	})
};
function ga(e, t) {
	return e === "groupTimeline" && (t.background === !0 || t.action === "closeBackground");
}
var _a = [
	{
		name: "getCanvas",
		label: "画布概览",
		description: "读取激活画布的 ID、节点数、连线数、选中数量和视口，不返回全部节点、连线或函数。include 按需选择 canvases（画布列表）或 nodeTypes（availableNodeTypes），二者共用 cursor/limit 分页。已知节点 ID 时可直接读取节点。所有读取工具每次最多 64 KiB，返回 hasMore/nextCursor；继续分页须保留原参数，仅替换 cursor。cursor 失效时重新查询。canvasId 可选，用于校验目标仍是当前激活画布。不要直接修改画布 JSON。",
		parameters: X.getCanvas
	},
	{
		name: "findCanvasNodes",
		label: "查找画布节点",
		description: "按 query（节点 ID 或完整名称）、types 和 selectedOnly 筛选节点，省略筛选时分页列举；返回 nodes 简要信息，其中名称预览最多 512 字符，不返回正文和函数定义。limit 默认 30、最多 100，每次最多扫描 2000 个节点。totalNodes 是画布节点总数而非命中数；selectedOnly 按各页读取时的选择状态筛选，并非冻结快照。即使 nodes 为空，hasMore 为 true 仍须使用 nextCursor 继续扫描。处理全部节点时逐批完成并保留摘要和游标，避免将各页详情不断堆进上下文。",
		parameters: X.findCanvasNodes
	},
	{
		name: "getCanvasNodes",
		label: "读取节点详情",
		description: "按已知且不重复的 nodeIds 读取最多 20 个节点，fields 默认 label/type/position；按需指定 ports、data、outputs。dataKeys 仅选择 data 的自身属性。path 可读取投影字段下的嵌套值，如 ['data','promptModel']，仅访问自身属性，ports 对应 data.handles。path 返回 value，数组/对象按 valueOffset/valueLimit 分页（默认 30、最多 100），字符串按 textOffset/textLimit 分段（默认 1000、最多 4000 字符）。textOffset 或 valueOffset 大于 0 时必须提供 path。检查每节点 truncated 的路径、total、nextOffset，沿该路径继续读取，不能把截断当完整。已有文本文件路径应交给文件读取工具。响应受 64 KiB 限制，hasMore 时保留参数用 nextCursor 继续。",
		parameters: X.getCanvasNodes
	},
	{
		name: "getCanvasEdges",
		label: "读取画布连线",
		description: "分页读取 nodeIds 相关的局部连线；direction 为 incoming/outgoing/both，默认 both。省略 nodeIds 时分页遍历全图连线，limit 默认 100、最多 200，每次最多扫描 2000 条边。totalEdges 是画布连线总数而非命中数。返回 edges 与分页信息，空 edges 但 hasMore 为 true 时继续 nextCursor。查询上游时逐层限制范围，不一次展开整张图。",
		parameters: X.getCanvasEdges
	},
	{
		name: "getNodeTools",
		label: "查询节点函数",
		description: "按最多 20 个不重复的 nodeIds 查询实际注册的函数；names 可筛选完整 node:函数名，limit 默认 20、最多 50。返回 nodeTools，每项含 nodeId/name/description/parameters；函数 schema 保持完整，单项过大时明确报错。根据查询到的 schema 构造参数再调用 nodeTools，不猜测函数名或参数。hasMore 时用 nextCursor 继续。",
		parameters: X.getNodeTools
	},
	{
		name: "addCanvas",
		label: "新增画布",
		description: "在当前工作区创建空白画布 JSON 并切换到新画布。name 可选且不含 .json 扩展名；省略时自动使用未占用的画布N，同名文件不会被覆盖。返回新画布状态，本轮后续调用可继续新增节点。",
		parameters: X.addCanvas
	},
	{
		name: "switchCanvas",
		label: "切换画布",
		description: "先从 getCanvas({include:['canvases']}) 分页获取 canvasId，再切换激活画布。等待当前修改保存，返回新画布概览，本轮后续操作继续作用于新画布。",
		parameters: X.switchCanvas
	},
	{
		name: "renameCanvas",
		label: "重命名画布",
		description: "重命名当前工作区画布，同时修改对应 JSON 文件名。省略 canvasId 时重命名激活画布；name 不含 .json 扩展名。不会覆盖已有文件，返回操作后的激活画布概览。",
		parameters: X.renameCanvas
	},
	{
		name: "addNode",
		label: "新增节点",
		description: "在激活画布的画布坐标 position 新增节点，type 必须来自 getCanvas({include:['nodeTypes']}) 的 availableNodeTypes。返回新增节点信息；节点函数通过 getNodeTools 按需查询。",
		parameters: X.addNode
	},
	{
		name: "deleteNodes",
		label: "删除节点",
		description: "从激活画布批量删除指定 nodeIds 的节点及其连接边；同一批次内的父子节点可以一起删除，任一节点校验失败则整体不执行。返回 removedEdgeCount、最多 100 项 removedEdgeIds 及 truncated；截断只影响删除回执，不代表仅删除了部分连线。",
		parameters: X.deleteNodes
	},
	{
		name: "moveNodes",
		label: "移动节点",
		description: "将激活画布指定节点批量移动到各自的画布坐标 position，一次可传入多个节点，任一项校验失败则整体不执行。",
		parameters: X.moveNodes
	},
	{
		name: "renameNodes",
		label: "重命名节点",
		description: "批量修改激活画布指定节点的显示名称，一次可传入多个节点，任一项校验失败则整体不执行。",
		parameters: X.renameNodes
	},
	{
		name: "connectNodes",
		label: "连接节点",
		description: "批量连接激活画布的输出端口 sourceHandle 和输入端口 targetHandle。先用 getCanvasNodes 的 ports 字段确认端口。可指定同批目标节点的 replaceEdgeIds 来同时替换旧连线，也可用 edgeId 跟踪重复提交。任一项校验失败则整体不执行。",
		parameters: X.connectNodes
	},
	{
		name: "deleteEdges",
		label: "删除连线",
		description: "从激活画布批量删除指定 edgeIds 的连线，任一项校验失败则整体不执行。",
		parameters: X.deleteEdges
	},
	{
		name: "selectNodes",
		label: "选择节点",
		description: "选择激活画布中指定 nodeIds 的节点；传空数组取消节点选择。",
		parameters: X.selectNodes
	},
	{
		name: "canvasHistory",
		label: "撤销或重做",
		description: "撤销或重做当前画布的一步编辑。",
		parameters: X.canvasHistory
	},
	{
		name: "groupTimeline",
		label: "分组剪辑",
		description: "打开 FreeCut 并读取分组素材。当前剪辑页可用 inspectTimeline 读时间线快照、editTimeline 执行一次原生剪辑。export 打开导出对话框，close 保存并关闭。",
		parameters: X.groupTimeline
	},
	{
		name: "workflowTemplateSnapshot",
		label: "读取工作流模板配置",
		description: "读取指定分组或 ComfyUI 节点的可移植配置与连线。",
		parameters: X.workflowTemplateSnapshot
	},
	{
		name: "workflowChainSnapshot",
		label: "读取待运行工作流",
		description: "读取指定 ComfyUI 节点的配置、依赖和参考素材版本。",
		parameters: X.workflowChainSnapshot
	},
	{
		name: "insertWorkflowTemplate",
		label: "插入工作流模板",
		description: "把已选工作流模板插入指定画布，创建可编辑节点及素材输入位置。",
		parameters: X.insertWorkflowTemplate
	},
	{
		name: "selectionAction",
		label: "编组与排列",
		description: "对指定节点执行编组、解组、合并组、复制或局部排列。group 可指定组名 label。返回操作后的 nodeIds。",
		parameters: X.selectionAction
	},
	{
		name: "arrangeCanvas",
		label: "整理画布",
		description: "根据节点实际尺寸和连线，将激活画布的全部顶层节点从左到右自动排列，并适应视图。子节点保持相对位置，不修改内容、连线或选择，不触发生成。返回 arrangedCount、最多 100 项 arrangedNodeIds、truncated 和 viewport；truncated 仅指 ID 回执缩略，不代表仅整理了部分节点。节点尺寸未就绪或存在不可移动节点时拒绝整理。仅在需要整理整幅画布时调用；局部调整使用 moveNodes，单纯查看使用 fitCanvas。",
		parameters: X.arrangeCanvas
	},
	{
		name: "fitCanvas",
		label: "适应画布",
		description: "调整激活画布视口以展示 nodeIds 指定的节点；省略 nodeIds 则展示全部节点。返回 fitted、viewport、nodeCount，传入 nodeIds 时另返回最多 100 项 nodeIds 和 truncated；截断只影响回执。",
		parameters: X.fitCanvas
	},
	{
		name: "nodeTools",
		label: "调用节点函数",
		description: "调用激活画布节点注册的 node:functionName。先通过 getNodeTools 读取该节点实际函数的完整 parameters，再按 schema 填写 args。新建节点可在同轮查询和调用；不要通过修改画布 JSON 代替节点函数。返回值由具体业务函数决定，五个画布读取工具的 64 KiB 限制不适用于此执行入口。",
		parameters: X.nodeTools
	}
], Z = J ? "Meta" : "Ctrl", va = [
	"Ctrl",
	"Alt",
	"Shift",
	"Meta"
], ya = {
	group: `${Z}+KeyG / Alt+KeyG`,
	mergeGroup: J ? "Alt+Meta+KeyG" : "Ctrl+Alt+KeyG",
	ungroup: J ? "Shift+Meta+KeyG / Alt+Shift+KeyG" : "Ctrl+Shift+KeyG / Alt+Shift+KeyG",
	addNode: "Tab",
	copyOnDrag: "Alt",
	duplicateOnDrag: J ? "Alt+Meta" : "Ctrl+Alt",
	pan: "Space",
	zoom: "Ctrl",
	selection: "None",
	multiSelection: "",
	moveTool: "KeyV",
	handTool: "KeyH",
	arrange: "Alt+Shift+KeyF",
	search: `${Z}+KeyF`,
	delete: "Backspace",
	copy: `${Z}+KeyC`,
	paste: `${Z}+KeyV`,
	undo: `${Z}+KeyZ`,
	redo: J ? "Shift+Meta+KeyZ" : "Ctrl+Shift+KeyZ",
	zoomIn: J ? "Meta+Equal / Shift+Meta+Equal" : "Ctrl+Equal / Ctrl+Shift+Equal",
	zoomOut: `${Z}+Minus`,
	fitView: `${Z}+Digit0`
}, ba = [
	{
		id: "group",
		get label() {
			return s("成组");
		}
	},
	{
		id: "mergeGroup",
		get label() {
			return s("合并分组");
		}
	},
	{
		id: "ungroup",
		get label() {
			return s("解组");
		}
	},
	{
		id: "addNode",
		get label() {
			return s("新建节点");
		}
	},
	{
		id: "copyOnDrag",
		get label() {
			return s("节点复制");
		},
		hold: !0,
		gesture: "drag"
	},
	{
		id: "duplicateOnDrag",
		get label() {
			return s("创建副本");
		},
		hold: !0,
		gesture: "drag"
	},
	{
		id: "zoomIn",
		get label() {
			return s("放大");
		}
	},
	{
		id: "zoomOut",
		get label() {
			return s("缩小");
		}
	},
	{
		id: "fitView",
		get label() {
			return s("适应画布");
		}
	},
	{
		id: "zoom",
		get label() {
			return s("滚轮缩放");
		},
		hold: !0,
		gesture: "wheel",
		allowNone: !0
	},
	{
		id: "pan",
		get label() {
			return s("画布平移");
		},
		hold: !0,
		allowNone: !0
	},
	{
		id: "selection",
		get label() {
			return s("框选节点");
		},
		hold: !0,
		allowNone: !0
	},
	{
		id: "multiSelection",
		get label() {
			return s("追加选择");
		},
		hold: !0,
		gesture: "click"
	},
	{
		id: "moveTool",
		get label() {
			return s("移动");
		}
	},
	{
		id: "handTool",
		get label() {
			return s("抓手工具");
		}
	},
	{
		id: "arrange",
		get label() {
			return s("整理画布");
		}
	},
	{
		id: "undo",
		get label() {
			return s("撤销");
		}
	},
	{
		id: "redo",
		get label() {
			return s("重做");
		}
	},
	{
		id: "search",
		get label() {
			return s("画布节点搜索");
		}
	},
	{
		id: "delete",
		get label() {
			return s("删除");
		}
	},
	{
		id: "copy",
		get label() {
			return s("复制到剪贴板");
		}
	},
	{
		id: "paste",
		get label() {
			return s("粘贴");
		}
	}
], xa = {
	get None() {
		return s("无需按键");
	},
	Ctrl: "Ctrl",
	Alt: "Alt",
	Shift: "Shift",
	Meta: J ? "⌘" : "Win",
	Space: "Space",
	Escape: "Esc",
	Enter: "Enter",
	Tab: "Tab",
	Backspace: "⌫",
	Delete: "Delete",
	ArrowLeft: "←",
	ArrowRight: "→",
	ArrowUp: "↑",
	ArrowDown: "↓",
	Home: "Home",
	End: "End",
	PageUp: "PageUp",
	PageDown: "PageDown",
	Insert: "Insert",
	Minus: "−",
	Equal: "+",
	BracketLeft: "[",
	BracketRight: "]",
	Backslash: "\\",
	Semicolon: ";",
	Quote: "'",
	Comma: ",",
	Period: ".",
	Slash: "/",
	Backquote: "`",
	CapsLock: "CapsLock",
	NumLock: "NumLock",
	ScrollLock: "ScrollLock",
	Pause: "Pause",
	PrintScreen: "PrintScreen",
	get NumpadAdd() {
		return s("小键盘 +");
	},
	get NumpadSubtract() {
		return s("小键盘 -");
	},
	get NumpadMultiply() {
		return s("小键盘 *");
	},
	get NumpadDivide() {
		return s("小键盘 /");
	},
	get NumpadDecimal() {
		return s("小键盘 .");
	},
	get NumpadEnter() {
		return s("小键盘 Enter");
	},
	get NumpadEqual() {
		return s("小键盘 =");
	}
};
function Sa(e) {
	if (!e.trim()) return "";
	let t = e.split("/").map(Ca);
	if (!t.some((e) => e === void 0)) return [...new Set(t)].join(" / ");
}
function Ca(e) {
	if (e.trim() === "None") return "None";
	let t = e.split("+").map((e) => e.trim());
	if (t.includes("None") || new Set(t).size !== t.length) return;
	let n = t.filter((e) => !va.includes(e));
	if (!(n.length > 1 || n.some((e) => !Object.hasOwn(xa, e) && !/^(?:Key[A-Z]|Digit\d|Numpad\d|F(?:[1-9]|1\d|2[0-4]))$/.test(e)))) return [...va.filter((e) => t.includes(e)), ...n].join("+");
}
function wa(e) {
	return e.split("/").map((e) => e.trim()).filter(Boolean);
}
function Ta(e) {
	return !!e && e.split("+").every((e) => va.includes(e));
}
function Ea(e, t) {
	return wa(t).every((t) => t === "None" ? e.allowNone === !0 : e.gesture === "drag" || e.gesture === "click" ? Ta(t) : e.hold || !Ta(t));
}
function Da(e) {
	let t = [
		"Control",
		"Alt",
		"Shift",
		"Meta"
	].includes(e.key);
	return [
		e.ctrlKey && "Ctrl",
		e.altKey && "Alt",
		e.shiftKey && "Shift",
		e.metaKey && "Meta",
		!t && e.code
	].filter(Boolean).join("+");
}
function Oa(e, t) {
	return !!t && e.type !== "keyup" && wa(t).includes(Da(e));
}
function ka(e, t, n) {
	return wa(t).some((t) => {
		if (t === "None") return !0;
		let r = t.split("+");
		if (e.ctrlKey !== r.includes("Ctrl") || e.altKey !== r.includes("Alt") || e.shiftKey !== r.includes("Shift") || e.metaKey !== r.includes("Meta")) return !1;
		let i = r.find((e) => !va.includes(e));
		return !i || n.has(i);
	});
}
function Aa(e) {
	return wa(e).map((e) => e.split("+").map((e) => xa[e] ?? (e.startsWith("Numpad") ? l`小键盘 ${e.slice(6)}` : e.replace(/^(?:Key|Digit)/, ""))).join(" + ")).join(" / ");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/server/src/lib/nodeMenu.ts
function ja(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = e.map((e) => ({
		value: e,
		depth: 1,
		hidden: !1,
		output: t
	})).reverse();
	for (; i.length;) {
		let { value: e, depth: t, hidden: a, output: o } = i.pop(), s = typeof e == "string" ? { type: e } : e;
		if (!s || typeof s != "object" || Array.isArray(s) || r.has(s)) continue;
		r.add(s);
		let c = s, l = typeof c.label == "string" ? c.label.trim() : "";
		if (typeof c.type == "string" && c.type.trim()) {
			let e = c.type.trim(), t = `node:${e}`;
			if (n.has(t)) continue;
			n.add(t);
			let r = typeof c.alias == "string" ? c.alias.trim() : "";
			o.push({
				id: t,
				type: e,
				label: l || e,
				hidden: a || c.hidden === !0,
				...r ? { alias: r } : {}
			});
			continue;
		}
		if (typeof c.id != "string" || !c.id.startsWith("group:") || c.id.length <= 6 || !l || !Array.isArray(c.children)) continue;
		let u = t >= 3 || n.has(c.id), d = u ? o : [];
		u || (n.add(c.id), o.push({
			id: c.id,
			label: l,
			hidden: a || c.hidden === !0,
			children: d
		}));
		for (let e = c.children.length - 1; e >= 0; e--) i.push({
			value: c.children[e],
			depth: u ? t : t + 1,
			hidden: u && (a || c.hidden === !0),
			output: d
		});
	}
	return t;
}
function Ma(e, t) {
	let n = ja(e), r = new Map(t.map((e) => [e.type, e.label])), i = /* @__PURE__ */ new Set();
	function a(e) {
		for (let t of e) t.type ? (i.add(t.type), t.label = t.alias || r.get(t.type) || t.label) : t.children && a(t.children);
	}
	a(n);
	let o = {
		"remote-textNode": 0,
		"remote-imageNode": 1,
		"remote-videoNode": 2,
		"remote-audioNode": 3
	};
	for (let e of [...t].sort((e, t) => (o[e.type] ?? 4) - (o[t.type] ?? 4) || e.type.localeCompare(t.type))) i.has(e.type) || (i.add(e.type), n.push({
		id: `node:${e.type}`,
		type: e.type,
		label: e.label,
		hidden: !1
	}));
	return n;
}
function Na(e, t) {
	return e.flatMap((e) => {
		if (e.hidden) return [];
		if (e.type) return t.has(e.type) ? [{ ...e }] : [];
		let n = Na(e.children ?? [], t);
		return n.length ? [{
			...e,
			children: n
		}] : [];
	});
}
function Pa(e, t) {
	function n(e) {
		return e.flatMap((e) => e.type ? t && !t.has(e.type) ? [] : [e.alias || e.hidden ? {
			type: e.type,
			...e.alias ? { alias: e.alias } : {},
			...e.hidden ? { hidden: !0 } : {}
		} : e.type] : [{
			id: e.id,
			label: e.label,
			children: n(e.children ?? []),
			...e.hidden ? { hidden: !0 } : {}
		}]);
	}
	return n(ja(e));
}
//#endregion
//#region media-desk/canvas/session.ts
var Fa = o(null), Ia = a(!1);
a(!0);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/stores/settings.ts
var Q = a({}), La = n(() => Yi.parse(Q.value.agentNodeTools ?? {})), Ra = !1, za = Promise.resolve(), $ = !1, Ba = 0, Va, Ha = n(() => Q.value.multiTenantEnabled === !0);
function Ua(e) {
	if (Ba++, Q.value.multiTenantEnabled === e) return;
	let t = $;
	$ = !0;
	try {
		Q.value = {
			...Q.value,
			multiTenantEnabled: e
		};
	} finally {
		$ = t;
	}
}
var Wa = {
	getItem(e) {
		let t = Q.value.stores;
		if (t && Object.hasOwn(t, e)) return JSON.stringify(t[e]);
		if (Ia.value) return null;
		let n = localStorage.getItem(e);
		return n !== null && Wa.setItem(e, n), n;
	},
	setItem(e, t) {
		Q.value.stores = {
			...Q.value.stores,
			[e]: JSON.parse(t)
		};
	}
}, Ga = {
	theme: "dark",
	language: "system",
	primaryColor: "#409eff",
	fontScale: 100,
	mobileScale: 75,
	radius: 8,
	startupAnimation: !0
}, Ka = n(() => {
	let e = Q.value.ui, t = e && typeof e == "object" && !Array.isArray(e) ? e : {};
	return {
		language: c(t.language) ?? "system",
		theme: t.theme === "light" || t.theme === "dark" || t.theme === "system" ? t.theme : Ga.theme,
		primaryColor: typeof t.primaryColor == "string" && /^#[\da-f]{6}$/i.test(t.primaryColor) ? t.primaryColor : Ga.primaryColor,
		fontScale: typeof t.fontScale == "number" && Number.isFinite(t.fontScale) ? Math.min(125, Math.max(85, t.fontScale)) : Ga.fontScale,
		mobileScale: typeof t.mobileScale == "number" && Number.isFinite(t.mobileScale) ? Math.min(100, Math.max(50, t.mobileScale)) : Ga.mobileScale,
		radius: typeof t.radius == "number" && Number.isFinite(t.radius) ? Math.min(16, Math.max(0, t.radius)) : Ga.radius,
		startupAnimation: t.startupAnimation !== !1
	};
});
function qa(e) {
	let t = Q.value.ui;
	Q.value = {
		...Q.value,
		ui: {
			...t && typeof t == "object" && !Array.isArray(t) ? t : {},
			...e
		}
	};
}
var Ja = n(() => {
	let e = Q.value.general, t = e && typeof e == "object" && !Array.isArray(e) ? e : {}, n = t.canvasShortcuts && typeof t.canvasShortcuts == "object" && !Array.isArray(t.canvasShortcuts) ? t.canvasShortcuts : {}, r = new Map(ba.flatMap((e) => {
		let t = n[e.id], r = typeof t == "string" ? Sa(t) : void 0;
		return r !== void 0 && Ea(e, r) ? [[e.id, r]] : [];
	}));
	return {
		nodeMenu: ja(t.nodeMenu),
		agentNotificationsEnabled: t.agentNotificationsEnabled !== !1,
		canvasCompositingEnabled: t.canvasCompositingEnabled === !0,
		canvasEdgeAnimationEnabled: t.canvasEdgeAnimationEnabled !== !1,
		canvasEdgeColorMode: t.canvasEdgeColorMode === "none" || t.canvasEdgeColorMode === "custom" ? t.canvasEdgeColorMode : "theme",
		canvasEdgeColor: typeof t.canvasEdgeColor == "string" && /^#[\da-f]{6}$/i.test(t.canvasEdgeColor) ? t.canvasEdgeColor : Ga.primaryColor,
		canvasShortcuts: Object.fromEntries(ba.map((e) => {
			if (r.has(e.id)) return [e.id, r.get(e.id)];
			let t = ya[e.id], n = ba.some((n) => n.gesture === e.gesture && wa(r.get(n.id) ?? "").some((e) => wa(t).includes(e)));
			return [e.id, n ? "" : t];
		}))
	};
});
function Ya(e) {
	let t = Q.value.general;
	Q.value = {
		...Q.value,
		general: {
			...t && typeof t == "object" && !Array.isArray(t) ? t : {},
			...e
		}
	};
}
n(() => {
	let e = Q.value.privacy, t = e && typeof e == "object" && !Array.isArray(e) ? e : {};
	return {
		dataCollectionEnabled: t.dataCollectionEnabled !== !1,
		anonymousId: typeof t.anonymousId == "string" ? t.anonymousId : ""
	};
});
var Xa = n(() => ""), Za = n(() => (Array.isArray(Q.value.customProviders) ? [...Q.value.customProviders] : []).filter((e) => !!e && typeof e.id == "string" && typeof e.label == "string" && Array.isArray(e.models) && e.models.every((e) => !!e && typeof e.id == "string" && typeof e.label == "string"))), Qa = a([]), $a = n(() => Qa.value.map((e) => ({
	...e,
	value: Ei(e)
})));
function eo(e) {
	Qa.value = e;
}
async function to(e = !1, t) {
	let n = Ba, r = await wi("language", t, e);
	n === Ba && eo(r);
}
Si((e) => {
	e === "language" && Ra && to().catch((e) => {
		u.error(e instanceof Error ? e.message : s("读取模型推理等级失败"));
	});
});
async function no() {
	if (Ra) return;
	let { data: e, headers: t } = await ii.get("/api/settings/get", { headers: {
		"Cache-Control": "no-cache",
		"x-toonflow-workspace": "1"
	} });
	if (!Ra) {
		if (e.code !== 200 || !e.data || typeof e.data != "object" || Array.isArray(e.data)) throw Error(s("读取设置失败"));
		Q.value = e.data, Va = t["x-toonflow-settings-revision"] === void 0 ? void 0 : Number(t["x-toonflow-settings-revision"]), to().catch((e) => console.warn("读取模型目录失败", e)), await i(), Ra = !0;
	}
}
function ro(e, t) {
	let n = za.then(async () => {
		t?.throwIfAborted();
		let n = e?.(Q.value);
		if (e && !n) return !1;
		let r = {
			...Q.value,
			...n
		}, i = Ba, a = [
			"customProviders",
			"mediaProviderConfigs",
			"toonflowProvider"
		], o = a.map((e) => JSON.stringify(r[e])), c = JSON.stringify((n?.general ?? Q.value.general)?.nodeMenu), { data: l, headers: u } = await ii.put("/api/settings/save", {
			settings: r,
			...Va === void 0 ? {} : { expectedRevision: Va }
		}, {
			signal: t,
			headers: { "x-toonflow-workspace": "1" }
		});
		if (t?.throwIfAborted(), l.code !== 200) throw Error(s("保存设置失败"));
		u["x-toonflow-settings-revision"] !== void 0 && (Va = Number(u["x-toonflow-settings-revision"])), typeof l.data?.multiTenantEnabled == "boolean" && i === Ba && Ua(l.data.multiTenantEnabled);
		let d = { ...n };
		if (delete d.multiTenantEnabled, a.forEach((e, t) => {
			let n = l.data?.[e], r = JSON.stringify(Q.value[e]), i = Object.hasOwn(d, e);
			n !== void 0 && (i || r === o[t]) && JSON.stringify(i ? d[e] : Q.value[e]) !== JSON.stringify(n) && (d[e] = n);
		}), Object.keys(d).length) {
			$ = !0;
			try {
				Q.value = {
					...Q.value,
					...d
				};
			} finally {
				$ = !1;
			}
		}
		if (l.data && Object.hasOwn(l.data, "nodeMenu") && c === JSON.stringify(Q.value.general?.nodeMenu) && c !== JSON.stringify(l.data.nodeMenu ?? void 0)) {
			$ = !0;
			try {
				let e = { ...Q.value.general };
				l.data.nodeMenu?.length ? e.nodeMenu = l.data.nodeMenu : delete e.nodeMenu, Q.value = {
					...Q.value,
					general: e
				};
			} finally {
				$ = !1;
			}
		}
		let f = Object.hasOwn(d, "toonflowProvider") || Object.hasOwn(d, "toonflowAccount");
		return (f || Object.hasOwn(d, "customProviders")) && Ci("language"), f && Ci("media"), (f || Object.hasOwn(d, "mediaProviderConfigs")) && window.dispatchEvent(new Event("toonflow:provider-config-changed")), !0;
	});
	return za = n.then(() => {}, () => {}), n;
}
t(Q, () => {
	Ra && !$ && ro().catch((e) => {
		u.error(ii.isAxiosError(e) && e.response?.status === 409 ? s("设置已更新，请重新读取后保存") : s("设置保存失败，请稍后重试"));
	});
}, {
	deep: !0,
	flush: "sync"
});
//#endregion
export { zr as $, Aa as A, qi as B, ba as C, Ea as D, Ta as E, ga as F, Oi as G, Ki as H, Xi as I, ai as J, gi as K, Yi as L, ka as M, _a as N, Sa as O, X as P, ii as Q, aa as R, Pa as S, wa as T, Ei as U, Gi as V, Ri as W, Qr as X, Yr as Y, Zr as Z, Fa as _, Ja as a, ja as b, Ha as c, Q as d, Wa as f, qa as g, Ya as h, Ga as i, Oa as j, Da as k, to as l, Ka as m, Ua as n, no as o, Xa as p, ci as q, Za as r, $a as s, La as t, ro as u, Ia as v, ya as w, Ma as x, Na as y, Wi as z };

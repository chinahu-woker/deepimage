import { S as e, T as t, v as n, w as r, y as i } from "./get-ChBXIpRl.js";
import { C as a, S as o, _ as s, b as c, d as l, f as u, h as d, l as f, m as ee, o as p, s as m, u as h, x as te, y as g } from "./_baseIsEqual-B0iiA5es.js";
import { t as _ } from "./_arrayEach-Cz8dcwoA.js";
import { a as v, i as y, r as b } from "./_baseSet-CgzktXGJ.js";
import { t as x } from "./_arrayPush-BwV6lNoX.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseCreate.js
var S = Object.create, ne = function() {
	function e() {}
	return function(t) {
		if (!n(t)) return {};
		if (S) return S(t);
		e.prototype = t;
		var r = new e();
		return e.prototype = void 0, r;
	};
}();
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_copyArray.js
function C(e, t) {
	var n = -1, r = e.length;
	for (t ||= Array(r); ++n < r;) t[n] = e[n];
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_copyObject.js
function w(e, t, n, r) {
	var i = !n;
	n ||= {};
	for (var a = -1, o = t.length; ++a < o;) {
		var s = t[a], c = r ? r(n[s], e[s], s, n, e) : void 0;
		c === void 0 && (c = e[s]), i ? v(n, s, c) : y(n, s, c);
	}
	return n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_nativeKeysIn.js
function re(e) {
	var t = [];
	if (e != null) for (var n in Object(e)) t.push(n);
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseKeysIn.js
var ie = Object.prototype.hasOwnProperty;
function ae(e) {
	if (!n(e)) return re(e);
	var t = o(e), r = [];
	for (var i in e) (i != "constructor" || !t && ie.call(e, i)) && r.push(i);
	return r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/keysIn.js
function T(e) {
	return a(e) ? s(e, !0) : ae(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseAssign.js
function E(e, t) {
	return e && w(t, d(t), e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseAssignIn.js
function D(e, t) {
	return e && w(t, T(t), e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_cloneBuffer.js
var O = typeof exports == "object" && exports && !exports.nodeType && exports, k = O && typeof module == "object" && module && !module.nodeType && module, A = k && k.exports === O ? t.Buffer : void 0, j = A ? A.allocUnsafe : void 0;
function M(e, t) {
	if (t) return e.slice();
	var n = e.length, r = j ? j(n) : new e.constructor(n);
	return e.copy(r), r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_copySymbols.js
function oe(e, t) {
	return w(e, l(e), t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_getSymbolsIn.js
var N = Object.getOwnPropertySymbols ? function(e) {
	for (var t = []; e;) x(t, l(e)), e = b(e);
	return t;
} : u;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_copySymbolsIn.js
function se(e, t) {
	return w(e, N(e), t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_getAllKeysIn.js
function P(e) {
	return h(e, T, N);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_initCloneArray.js
var ce = Object.prototype.hasOwnProperty;
function le(e) {
	var t = e.length, n = new e.constructor(t);
	return t && typeof e[0] == "string" && ce.call(e, "index") && (n.index = e.index, n.input = e.input), n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_cloneArrayBuffer.js
function F(e) {
	var t = new e.constructor(e.byteLength);
	return new p(t).set(new p(e)), t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_cloneDataView.js
function I(e, t) {
	var n = t ? F(e.buffer) : e.buffer;
	return new e.constructor(n, e.byteOffset, e.byteLength);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_cloneRegExp.js
var L = /\w*$/;
function R(e) {
	var t = new e.constructor(e.source, L.exec(e));
	return t.lastIndex = e.lastIndex, t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_cloneSymbol.js
var z = r ? r.prototype : void 0, B = z ? z.valueOf : void 0;
function V(e) {
	return B ? Object(B.call(e)) : {};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_cloneTypedArray.js
function H(e, t) {
	var n = t ? F(e.buffer) : e.buffer;
	return new e.constructor(n, e.byteOffset, e.length);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_initCloneByTag.js
var U = "[object Boolean]", W = "[object Date]", ue = "[object Map]", de = "[object Number]", fe = "[object RegExp]", pe = "[object Set]", me = "[object String]", he = "[object Symbol]", ge = "[object ArrayBuffer]", _e = "[object DataView]", ve = "[object Float32Array]", ye = "[object Float64Array]", be = "[object Int8Array]", xe = "[object Int16Array]", Se = "[object Int32Array]", Ce = "[object Uint8Array]", we = "[object Uint8ClampedArray]", Te = "[object Uint16Array]", Ee = "[object Uint32Array]";
function De(e, t, n) {
	var r = e.constructor;
	switch (t) {
		case ge: return F(e);
		case U:
		case W: return new r(+e);
		case _e: return I(e, n);
		case ve:
		case ye:
		case be:
		case xe:
		case Se:
		case Ce:
		case we:
		case Te:
		case Ee: return H(e, n);
		case ue: return new r();
		case de:
		case me: return new r(e);
		case fe: return R(e);
		case pe: return new r();
		case he: return V(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_initCloneObject.js
function G(e) {
	return typeof e.constructor == "function" && !o(e) ? ne(b(e)) : {};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/_baseIsMap.js
var Oe = "[object Map]";
function ke(t) {
	return e(t) && m(t) == Oe;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/isMap.js
var K = g && g.isMap, Ae = K ? c(K) : ke, je = "[object Set]";
function Me(t) {
	return e(t) && m(t) == je;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/lodash-es@4.18.1/node_modules/lodash-es/isSet.js
var q = g && g.isSet, Ne = q ? c(q) : Me, Pe = 1, Fe = 2, Ie = 4, J = "[object Arguments]", Le = "[object Array]", Re = "[object Boolean]", ze = "[object Date]", Be = "[object Error]", Y = "[object Function]", Ve = "[object GeneratorFunction]", He = "[object Map]", Ue = "[object Number]", X = "[object Object]", We = "[object RegExp]", Ge = "[object Set]", Ke = "[object String]", qe = "[object Symbol]", Je = "[object WeakMap]", Ye = "[object ArrayBuffer]", Xe = "[object DataView]", Z = "[object Float32Array]", Ze = "[object Float64Array]", Qe = "[object Int8Array]", $e = "[object Int16Array]", et = "[object Int32Array]", tt = "[object Uint8Array]", nt = "[object Uint8ClampedArray]", rt = "[object Uint16Array]", it = "[object Uint32Array]", Q = {};
Q[J] = Q[Le] = Q[Ye] = Q[Xe] = Q[Re] = Q[ze] = Q[Z] = Q[Ze] = Q[Qe] = Q[$e] = Q[et] = Q[He] = Q[Ue] = Q[X] = Q[We] = Q[Ge] = Q[Ke] = Q[qe] = Q[tt] = Q[nt] = Q[rt] = Q[it] = !0, Q[Be] = Q[Y] = Q[Je] = !1;
function $(e, t, r, a, o, s) {
	var c, l = t & Pe, u = t & Fe, p = t & Ie;
	if (r && (c = o ? r(e, a, o, s) : r(e)), c !== void 0) return c;
	if (!n(e)) return e;
	var h = i(e);
	if (h) {
		if (c = le(e), !l) return C(e, c);
	} else {
		var g = m(e), v = g == Y || g == Ve;
		if (te(e)) return M(e, l);
		if (g == X || g == J || v && !o) {
			if (c = u || v ? {} : G(e), !l) return u ? se(e, D(c, e)) : oe(e, E(c, e));
		} else {
			if (!Q[g]) return o ? e : {};
			c = De(e, g, l);
		}
	}
	s ||= new ee();
	var b = s.get(e);
	if (b) return b;
	s.set(e, c), Ne(e) ? e.forEach(function(n) {
		c.add($(n, t, r, n, e, s));
	}) : Ae(e) && e.forEach(function(n, i) {
		c.set(i, $(n, t, r, i, e, s));
	});
	var x = h ? void 0 : (p ? u ? P : f : u ? T : d)(e);
	return _(x || e, function(n, i) {
		x && (i = n, n = e[i]), y(c, i, $(n, t, r, i, e, s));
	}), c;
}
//#endregion
export { M as a, C as c, P as i, G as n, T as o, H as r, w as s, $ as t };
